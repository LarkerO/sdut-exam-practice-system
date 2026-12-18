import { spawn, type ChildProcess } from 'node:child_process';
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export type PythonSandboxMode = 'bwrap' | 'docker' | 'local-unsafe';

export interface PythonSandboxConfig {
  mode: PythonSandboxMode;
  pythonBin: string;
  workRoot?: string;
  bwrapBin?: string;
  dockerImage?: string;
  dockerRuntime?: string;
}

export interface PythonRunOptions {
  sourceCode: string;
  stdin: string;
  cpuSeconds: number;
  wallMs: number;
  memoryMb: number;
  maxOutputBytes: number;
  maxProcesses: number;
  signal: AbortSignal;
}

export interface PythonRunResult {
  memoryKb?: number;
  sandboxStarted?: boolean;
  exitCode: number | null;
  exitSignal: NodeJS.Signals | null;
  stdout: string;
  stderr: string;
  timeMs: number;
  timedOut: boolean;
  outputExceeded: boolean;
  memoryExceeded: boolean;
}

// Applied inside the isolated child right before compiling and running main.py.
// Keeps limits enforced even when invoking python directly under bubblewrap.
const LINUX_WRAPPER = `
import os, sys, resource

cpu = int(sys.argv[1])
mem_mb = int(sys.argv[2])
nproc = int(sys.argv[3])
fsize = int(sys.argv[4])
target = sys.argv[5]

def cap(kind, limit):
    try:
        _, hard = resource.getrlimit(kind)
        if hard != resource.RLIM_INFINITY and limit > hard:
            limit = hard
        resource.setrlimit(kind, (limit, limit))
    except (ValueError, OSError):
        pass

cap(resource.RLIMIT_CPU, max(1, cpu))
cap(resource.RLIMIT_AS, max(64, mem_mb) * 1024 * 1024)
cap(resource.RLIMIT_FSIZE, max(1024, fsize))
cap(resource.RLIMIT_NOFILE, 32)
if hasattr(resource, 'RLIMIT_NPROC'):
    cap(resource.RLIMIT_NPROC, max(4, nproc))

if len(sys.argv) > 6:
    ready_fd = int(sys.argv[6])
    try:
        os.write(ready_fd, b'1')
    except OSError:
        pass
    try:
        os.close(ready_fd)
    except OSError:
        pass

with open(target, 'r', encoding='utf-8') as fh:
    source = fh.read()
code = compile(source, 'main.py', 'exec')
sys.argv = ['main.py']
exec(code, {'__name__': '__main__', '__file__': 'main.py'})
`.trim();

function killTree(child: ChildProcess) {
  if (!child.pid) return;
  try {
    if (process.platform !== 'win32') {
      process.kill(-child.pid, 'SIGKILL');
    } else {
      child.kill('SIGKILL');
    }
  } catch {
    try {
      child.kill('SIGKILL');
    } catch {
      /* Process already exited. */
    }
  }
}

function buildCommand(
  config: PythonSandboxConfig,
  workDir: string,
  options: PythonRunOptions,
): { cmd: string; args: string[]; env: NodeJS.ProcessEnv; detached: boolean } {
  const hostMain = join(workDir, 'main.py');
  const limitArgs = [
    String(Math.max(1, options.cpuSeconds)),
    String(Math.max(64, options.memoryMb)),
    String(Math.max(4, options.maxProcesses)),
    String(Math.max(1024, options.maxOutputBytes)),
  ];

  if (config.mode === 'bwrap') {
    const bwrap = config.bwrapBin || 'bwrap';
    return {
      cmd: bwrap,
      args: [
        '--unshare-net',
        '--unshare-ipc',
        '--unshare-pid',
        '--unshare-uts',
        '--unshare-cgroup-try',
        '--die-with-parent',
        '--new-session',
        '--ro-bind',
        '/usr',
        '/usr',
        '--ro-bind-try',
        '/lib',
        '/lib',
        '--ro-bind-try',
        '/lib64',
        '/lib64',
        '--ro-bind-try',
        '/bin',
        '/bin',
        '--ro-bind-try',
        '/etc/alternatives',
        '/etc/alternatives',
        '--dir',
        '/proc',
        '--dev',
        '/dev',
        '--tmpfs',
        '/tmp',
        '--ro-bind',
        workDir,
        '/work',
        '--chdir',
        '/work',
        '--clearenv',
        '--setenv',
        'PATH',
        '/usr/bin:/bin',
        '--setenv',
        'LANG',
        'C.UTF-8',
        '--setenv',
        'LC_ALL',
        'C.UTF-8',
        '--setenv',
        'PYTHONIOENCODING',
        'utf-8',
        '--setenv',
        'PYTHONDONTWRITEBYTECODE',
        '1',
        config.pythonBin,
        '-I',
        '-X',
        'utf8',
        '-u',
        '-B',
        '-c',
        LINUX_WRAPPER,
        ...limitArgs,
        '/work/main.py',
        '3',
      ],
      env: { PATH: process.env.PATH || '/usr/bin:/bin' },
      detached: true,
    };
  }

  if (config.mode === 'docker') {
    const image = config.dockerImage || 'python:3.11-slim';
    const args = [
      'run',
      '--rm',
      '-i',
      '--network=none',
      '--read-only',
      '--cap-drop=ALL',
      '--security-opt=no-new-privileges:true',
      '--user=65534:65534',
      '--cpus=1',
      `--memory=${Math.max(64, options.memoryMb)}m`,
      `--memory-swap=${Math.max(64, options.memoryMb)}m`,
      `--pids-limit=${Math.max(4, options.maxProcesses)}`,
      '--tmpfs',
      '/tmp:rw,noexec,nosuid,nodev,size=16m',
      '-v',
      `${workDir}:/work:ro`,
      '-w',
      '/work',
      '-e',
      'PYTHONIOENCODING=utf-8',
      '-e',
      'PYTHONDONTWRITEBYTECODE=1',
      '-e',
      'HOME=/tmp',
    ];
    if (config.dockerRuntime) {
      args.push(`--runtime=${config.dockerRuntime}`);
    }
    args.push(
      image,
      'python3',
      '-I',
      '-X',
      'utf8',
      '-u',
      '-B',
      '-c',
      LINUX_WRAPPER,
      ...limitArgs,
      '/work/main.py',
    );
    return {
      cmd: 'docker',
      args,
      env: { PATH: process.env.PATH || '/usr/bin:/bin' },
      detached: false,
    };
  }

  // local-unsafe: strictly for local development/verification without containers.
  const minimalEnv: NodeJS.ProcessEnv = {
    PYTHONIOENCODING: 'utf-8',
    PYTHONDONTWRITEBYTECODE: '1',
    PYTHONUTF8: '1',
    LANG: 'C.UTF-8',
  };
  if (process.platform === 'win32') {
    if (process.env.SystemRoot) minimalEnv.SystemRoot = process.env.SystemRoot;
    if (process.env.TEMP) minimalEnv.TEMP = workDir;
    if (process.env.TMP) minimalEnv.TMP = workDir;
    return {
      cmd: config.pythonBin,
      args: ['-I', '-X', 'utf8', '-u', '-B', hostMain],
      env: minimalEnv,
      detached: false,
    };
  }
  return {
    cmd: config.pythonBin,
    args: [
      '-I',
      '-X',
      'utf8',
      '-u',
      '-B',
      '-c',
      LINUX_WRAPPER,
      ...limitArgs,
      hostMain,
    ],
    env: minimalEnv,
    detached: true,
  };
}

export async function runInPythonSandbox(
  config: PythonSandboxConfig,
  options: PythonRunOptions,
): Promise<PythonRunResult> {
  options.signal.throwIfAborted();
  const root = config.workRoot || tmpdir();
  const workDir = mkdtempSync(join(root, 'sdut-oj-py-'));
  try {
    const mainPath = join(workDir, 'main.py');
    writeFileSync(mainPath, options.sourceCode, { encoding: 'utf8', mode: 0o444 });
    try {
      chmodSync(workDir, 0o555);
    } catch {
      /* chmod may be a no-op on Windows. */
    }

    const { cmd, args, env, detached } = buildCommand(config, workDir, options);
    const useReadyFd = config.mode === 'bwrap';
    const start = performance.now();

    return await new Promise<PythonRunResult>((resolve, reject) => {
      const child = spawn(cmd, args, {
        cwd: workDir,
        env,
        detached,
        stdio: useReadyFd
          ? ['pipe', 'pipe', 'pipe', 'pipe']
          : ['pipe', 'pipe', 'pipe'],
        windowsHide: true,
      });

      const outChunks: Buffer[] = [];
      const errChunks: Buffer[] = [];
      let totalBytes = 0;
      let timedOut = false;
      let outputExceeded = false;
      let sandboxStarted = false;
      let settled = false;

      if (useReadyFd) {
        const ready = child.stdio[3];
        if (ready && 'on' in ready) {
          ready.on('data', () => {
            sandboxStarted = true;
          });
          ready.on('error', () => {});
        }
      }

      const finish = (fn: () => void) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        options.signal.removeEventListener('abort', onAbort);
        fn();
      };

      const onAbort = () => {
        killTree(child);
        finish(() => reject(new Error('Aborted')));
      };
      options.signal.addEventListener('abort', onAbort, { once: true });

      const timer = setTimeout(() => {
        timedOut = true;
        killTree(child);
      }, options.wallMs);

      const append = (bucket: Buffer[], chunk: Buffer) => {
        if (outputExceeded) return;
        totalBytes += chunk.length;
        if (totalBytes > options.maxOutputBytes) {
          outputExceeded = true;
          killTree(child);
          return;
        }
        bucket.push(chunk);
      };

      child.stdout?.on('data', (chunk: Buffer) => append(outChunks, chunk));
      child.stderr?.on('data', (chunk: Buffer) => append(errChunks, chunk));

      child.once('error', (err) => {
        finish(() => reject(err));
      });

      child.once('close', (exitCode, exitSignal) => {
        const timeMs = Math.ceil(performance.now() - start);
        const stdout = Buffer.concat(outChunks).toString('utf8');
        const stderr = Buffer.concat(errChunks).toString('utf8');
        const memoryExceeded =
          !timedOut &&
          !outputExceeded &&
          (stderr.includes('MemoryError') ||
            exitCode === 137 ||
            exitSignal === 'SIGKILL' ||
            exitSignal === 'SIGSEGV');
        const effectiveTimeout =
          timedOut || exitSignal === 'SIGXCPU' || exitCode === 152;
        finish(() =>
          resolve({
            ...(useReadyFd ? { sandboxStarted } : {}),
            exitCode,
            exitSignal,
            stdout,
            stderr,
            timeMs,
            timedOut: effectiveTimeout,
            outputExceeded,
            memoryExceeded: !effectiveTimeout && memoryExceeded,
          }),
        );
      });

      child.stdin?.on('error', () => {
        /* Child may exit before consuming all stdin. */
      });
      child.stdin?.end(options.stdin, 'utf8');
    });
  } finally {
    try {
      chmodSync(workDir, 0o700);
    } catch {
      /* Ignore on Windows or if already removed. */
    }
    rmSync(workDir, { recursive: true, force: true });
  }
}
