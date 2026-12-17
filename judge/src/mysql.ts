import mysql, {
  type Connection,
  type FieldPacket,
  type RowDataPacket,
} from 'mysql2';
import { createConnection } from 'node:net';
import { randomBytes } from 'node:crypto';
import type { CaseResult, SqlTable, Verdict } from '@sdut/oj-contracts';
import type { JudgeTask } from '@sdut/oj-contracts/worker';
import { matches, type MysqlConfig } from './checker';
import { accepts, operation } from './policy';

export interface Server {
  socketPath: string;
  password: string;
  publicKey?: Buffer;
}
const db = 'ojcase';
const seed = 'oj_init';
const runner = 'oj_sql';
const random = () => randomBytes(24).toString('hex');

async function connect(server: Server, user: string, password: string) {
  const transport = createConnection(server.socketPath);
  const c = mysql.createConnection({
    stream: transport,
    disableEval: true,
    authPlugins: server.publicKey
      ? {
          caching_sha2_password: mysql.authPlugins.caching_sha2_password({
            overrideIsSecure: false,
            serverPublicKey: server.publicKey,
          }),
        }
      : undefined,
    socketPath: server.socketPath,
    user,
    password,
    database: user === 'root' ? undefined : db,
    charset: 'UTF8MB4_0900_AI_CI',
    multipleStatements: false,
    flags: ['-LOCAL_FILES'],
    dateStrings: true,
    supportBigNumbers: true,
    bigNumberStrings: true,
    connectTimeout: 4000,
  });
  // A lost idle socket is detected by the next operation. Never log SQL or credentials.
  c.on('error', () => transport.destroy());
  await new Promise<void>((resolve, reject) =>
    c.connect((e) => (e ? reject(e) : resolve())),
  ).catch((e) => {
    transport.destroy();
    throw e;
  });
  return Object.assign(c, {
    dispose: () => {
      c.destroy();
      transport.destroy();
    },
  });
}
async function command(c: Connection, sql: string) {
  const [rows] = await c
    .promise()
    .query<RowDataPacket[]>({ sql, timeout: 5000 });
  return rows;
}

async function clearSlot(admin: Connection) {
  // Only the holder of the instance lock may recycle these reserved names.
  const old = await command(
    admin,
    "SELECT ID FROM information_schema.processlist WHERE USER IN ('oj_sql','oj_init')",
  );
  for (const { ID } of old) await kill(admin, Number(ID));
  await command(
    admin,
    "DROP USER IF EXISTS 'oj_sql'@'localhost','oj_init'@'localhost'",
  );
  await command(admin, 'DROP DATABASE IF EXISTS ojcase');
}

async function kill(admin: Connection, id: number) {
  if (!Number.isSafeInteger(id)) throw new Error('Invalid thread');
  try {
    await command(admin, 'KILL CONNECTION ' + id);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ER_NO_SUCH_THREAD') throw e;
  }
}

async function initialize(
  admin: Connection,
  server: Server,
  config: MysqlConfig,
  input: string,
) {
  if (!/^[\p{L}_][\p{L}\p{N}_]*$/u.test(config.table))
    throw new Error('Invalid table');
  const initPassword = random(),
    password = random();
  await command(
    admin,
    'CREATE DATABASE ojcase CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci',
  );
  await command(
    admin,
    `CREATE USER 'oj_init'@'localhost' IDENTIFIED BY '${initPassword}', 'oj_sql'@'localhost' IDENTIFIED BY '${password}' WITH MAX_USER_CONNECTIONS 1`,
  );
  await command(
    admin,
    "GRANT CREATE,INSERT ON ojcase.* TO 'oj_init'@'localhost'",
  );
  const init = await connect(server, seed, initPassword);
  try {
    await command(init, config.schema);
    for (const line of input.split(/\r?\n/)) {
      if (!line.trim() || line.trimStart().startsWith('--')) continue;
      if (!/^\s*INSERT\s+INTO\s/i.test(line)) throw new Error('Invalid seed');
      await command(init, line);
    }
  } finally {
    init.dispose();
  }
  const op = operation(config);
  await command(
    admin,
    `GRANT ${op === 'SELECT' ? 'SELECT' : 'SELECT,' + op} ON ojcase.${mysql.escapeId(config.table)} TO 'oj_sql'@'localhost'`,
  );
  return connect(server, runner, password);
}

class Judgement extends Error {
  constructor(readonly verdict: Verdict) {
    super(verdict);
  }
}

// Read by position, including the field metadata of empty result sets.
function execute(c: Connection, sql: string): Promise<SqlTable> {
  return new Promise((resolve, reject) => {
    const table: SqlTable = { columns: [], rows: [] };
    let bytes = 0;
    const q = c.query({ sql, rowsAsArray: true });
    q.on('fields', (fields: FieldPacket[] | undefined) => {
      if (fields) table.columns = fields.map((f) => f.name);
    });
    q.on('result', (row: unknown) => {
      if (!Array.isArray(row) || bytes > 1048576) return;
      const cells = row.map((v) => (v === null ? null : String(v)));
      bytes += Buffer.byteLength(JSON.stringify(cells));
      if (bytes > 1048576 || table.rows.length >= 1000) {
        bytes = 1048577;
        c.pause();
        reject(new Judgement('OLE'));
      } else table.rows.push(cells);
    });
    q.once('error', reject);
    q.once('end', () => resolve(table));
  });
}

async function evaluate(
  admin: Connection,
  c: Connection,
  config: MysqlConfig,
  sql: string,
  expected: SqlTable,
  signal: AbortSignal,
): Promise<Verdict> {
  const ms = config.timeMs;
  if (!Number.isInteger(ms) || ms < 1 || ms > 10000)
    throw new Error('Invalid time limit');
  await command(
    c,
    `SET SESSION max_execution_time=${ms}, sql_select_limit=1001, innodb_lock_wait_timeout=1, lock_wait_timeout=1`,
  );
  signal.throwIfAborted();
  const deadline = AbortSignal.any([signal, AbortSignal.timeout(ms)]);
  let abort: () => void;
  const stop = new Promise<never>((_, reject) => {
    abort = () => reject(new Judgement('TLE'));
    deadline.addEventListener('abort', abort, { once: true });
  });
  try {
    let actual = await Promise.race([execute(c, sql), stop]);
    if (config.kind === 'modify') {
      actual = await Promise.race([
        execute(c, 'SELECT * FROM ' + mysql.escapeId(config.table)),
        stop,
      ]);
    }
    return matches(config, expected, actual) ? 'AC' : 'WA';
  } catch (e) {
    if (e instanceof Judgement) {
      await kill(admin, c.threadId);
      signal.throwIfAborted();
      return e.verdict;
    }
    const err = e as { code?: string; errno?: number; fatal?: boolean };
    if (err.fatal || !err.errno) throw e;
    if (err.errno === 3024 || err.errno === 1205) return 'TLE';
    if (err.errno === 1064) return 'CE';
    return 'RE';
  } finally {
    deadline.removeEventListener('abort', abort!);
  }
}

export async function judge(
  server: Server,
  task: JudgeTask,
  signal: AbortSignal,
): Promise<CaseResult[]> {
  const config = task.config;
  if (config.language !== 'mysql') throw new Error('Wrong language');
  if (!accepts(task.sourceCode, config))
    return task.cases.map(({ index }) => ({ index, verdict: 'CE', timeMs: 0 }));
  const admin = await connect(server, 'root', server.password);
  try {
    const [check] = await command(
      admin,
      "SELECT @@skip_networking AS isolated,@@local_infile AS infile_enabled,@@secure_file_priv AS files,GET_LOCK('sdut_oj_slot',0) AS acquired",
    );
    if (
      Number(check.isolated) !== 1 ||
      Number(check.infile_enabled) !== 0 ||
      (check.files !== null && check.files !== 'NULL') ||
      Number(check.acquired) !== 1
    )
      throw new Error('Unsafe or busy MySQL instance');
    const other = await command(
      admin,
      "SELECT schema_name FROM information_schema.schemata WHERE schema_name NOT IN ('mysql','sys','information_schema','performance_schema','ojcase')",
    );
    if (other.length) throw new Error('Dedicated instance required');
    await clearSlot(admin);
    const results: CaseResult[] = [];
    for (const { index, input, expected } of task.cases) {
      signal.throwIfAborted();
      if (typeof expected === 'string') throw new Error('Invalid MySQL result');
      let c: Awaited<ReturnType<typeof connect>> | undefined;
      try {
        c = await initialize(admin, server, config, input);
        const start = performance.now();
        const verdict = await evaluate(
          admin,
          c,
          config,
          task.sourceCode,
          expected,
          signal,
        );
        results.push({
          index,
          verdict,
          timeMs: Math.ceil(performance.now() - start),
        });
      } finally {
        c?.dispose();
        await clearSlot(admin);
      }
    }
    return results;
  } finally {
    try {
      await command(admin, "SELECT RELEASE_LOCK('sdut_oj_slot')");
    } finally {
      admin.dispose();
    }
  }
}
