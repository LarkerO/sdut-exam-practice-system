import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createRequire } from 'node:module'

// Package the existing artwork at install-icon sizes, without changing its design.
const require = createRequire(
  new URL('../frontend/package.json', import.meta.url),
)
const sharp = require('sharp')
const root = resolve(import.meta.dirname, '..')
const source = await readFile(
  resolve(root, 'frontend/src/assets/images/favicon.png'),
)
const output = resolve(root, 'frontend/public/pwa')
await mkdir(output, { recursive: true })
for (const size of [180, 192, 512]) {
  const filename = size === 180 ? 'apple-touch-icon.png' : `icon-${size}.png`
  await writeFile(
    resolve(output, filename),
    await sharp(source).resize(size, size).png().toBuffer(),
  )
}
