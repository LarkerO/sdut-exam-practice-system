import {
  cp,
  lstat,
  mkdir,
  readFile,
  realpath,
  rename,
  symlink,
  open,
  unlink,
} from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { isAbsolute, join, relative, resolve } from 'node:path'

// Linux/OpenResty publisher. No deletion: retain releases for deliberate rollback.
if (process.platform !== 'linux')
  throw new Error('Run this publisher on the Linux deployment host')
const [sourceArgument, rootArgument] = process.argv.slice(2)
if (!sourceArgument || !rootArgument)
  throw new Error(
    'Usage: node scripts/publish-public.mjs <artifact/public> <deployment-root>',
  )
const source = await realpath(sourceArgument)
await mkdir(resolve(rootArgument), { recursive: true })
const root = await realpath(rootArgument)
const within = (parent, child) => {
  const path = relative(parent, child)
  return path === '' || (!path.startsWith('..') && !isAbsolute(path))
}
if (within(source, root) || within(root, source))
  throw new Error(
    'Artifact and deployment directories must not contain one another',
  )
for (const file of ['index.html', 'sw.js', 'manifest.webmanifest']) {
  if (!(await lstat(join(source, file))).isFile())
    throw new Error(`Missing PWA artifact: ${file}`)
}
const manifest = JSON.parse(
  await readFile(join(source, 'manifest.webmanifest'), 'utf8'),
)
if (!manifest.icons?.length) throw new Error('PWA icons are missing')
for (const icon of manifest.icons) {
  if (typeof icon.src !== 'string' || !icon.src.startsWith('/pwa/'))
    throw new Error('Invalid local PWA icon path')
  const path = resolve(source, '.' + icon.src)
  if (!within(source, path) || !(await lstat(path)).isFile())
    throw new Error('Missing PWA icon artifact')
}
const html = await readFile(join(source, 'index.html'), 'utf8')
for (const [, asset] of html.matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g)) {
  const path = resolve(source, '.' + asset)
  if (!within(source, path) || !(await lstat(path)).isFile())
    throw new Error('Missing HTML entry asset')
}
const lockPath = join(root, '.publish.lock')
const lock = await open(lockPath, 'wx')
try {
  const current = join(root, 'public')
  const releases = join(root, 'releases')
  let previous
  try {
    const stat = await lstat(current)
    if (!stat.isSymbolicLink())
      throw new Error(
        'Existing public must be a symlink; migrate it to a release directory first',
      )
    previous = await realpath(current)
    if (!within(releases, previous))
      throw new Error('Current release is outside deployment releases')
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
  const release = join(
    releases,
    new Date().toISOString().replaceAll(/[:.]/g, '-') + '-' + randomUUID(),
  )
  const output = join(release, 'public')
  await mkdir(output, { recursive: true })
  if (previous) {
    try {
      // Old lazy chunks remain reachable after switching the HTML/SW entry points.
      await cp(join(previous, 'assets'), join(output, 'assets'), {
        recursive: true,
        errorOnExist: true,
      })
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
  }
  await cp(source, output, { recursive: true, force: true })
  const nextLink = join(root, `.public-${process.pid}-${Date.now()}`)
  await symlink(relative(root, output), nextLink)
  await rename(nextLink, current)
  console.log(`Published ${output}`)
  console.log(
    'Previous releases and hashed assets retained; remove only after the client compatibility window.',
  )
} finally {
  await lock.close()
  await unlink(lockPath)
}
