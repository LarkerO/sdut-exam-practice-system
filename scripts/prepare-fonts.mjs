import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, readdirSync } from 'node:fs'
import { resolve, dirname, relative } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const frontend = resolve(root, 'frontend')
const output = resolve(frontend, 'src/assets/font-styles')
const licenses = resolve(frontend, 'public/font-licenses')
mkdirSync(output, { recursive: true })
mkdirSync(licenses, { recursive: true })
const latinRange = 'U+0000-2E7F,U+A000-A4CF,U+AB30-AB6F,U+E000-F8FF,U+FB00-FB4F,U+FE00-FE0F,U+FF00-FFEF,U+1D400-1D7FF,U+F0000-FFFFD'
function ranges(value) {
  return value.split(',').map(part => {
    const [a, b = a] = part.trim().replace(/^U\+/i, '').split('-')
    return [parseInt(a.replace(/\?/g, '0'), 16), parseInt(b.replace(/\?/g, 'F'), 16)]
  })
}
function intersection(value) {
  const result = []
  for (const [a,b] of ranges(value)) for (const [c,d] of ranges(latinRange)) {
    const start = Math.max(a,c), end = Math.min(b,d)
    if (start <= end) result.push(`U+${start.toString(16)}-${end.toString(16)}`)
  }
  return result.join(',')
}
function emit(id, sources, chinese = false, variable = false) {
  const rules = []
  for (const source of sources) {
    const file = resolve(frontend, 'node_modules', source)
    const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    for (const match of css.matchAll(/@font-face\s*\{([^}]+)\}/g)) {
      const body = match[1]
      const fontUrl = body.match(/url\(\s*["']?([^\s"')]+\.woff2)["']?\s*\)/)?.[1]
      if (!fontUrl) continue
      const asset = resolve(dirname(file), fontUrl)
      if (!existsSync(asset)) throw new Error(`Missing compressed font: ${asset}`)
      const url = relative(output, asset).replaceAll('\\', '/')
      const range = body.match(/unicode-range\s*:\s*([^;]+)/i)?.[1] || 'U+0-10FFFF'
      const weight = variable ? (id === 'source-serif' ? '250 900' : '100 900') : body.match(/font-weight\s*:\s*([^;]+)/i)?.[1] || '400'
      if (id === 'alibaba' && weight !== '400') continue
      const latin = intersection(range)
      if (latin) rules.push(`@font-face{font-family:"Study-${id}-Latin";font-style:normal;font-weight:${weight};font-display:swap;src:url("${url}") format("woff2");unicode-range:${latin}}`)
      if (chinese) rules.push(`@font-face{font-family:"Study-${id}-CJK";font-style:normal;font-weight:${weight};font-display:swap;src:url("${url}") format("woff2");unicode-range:${range}}`)
    }
  }
  if (!rules.length) throw new Error(`No WOFF2 faces found: ${id}`)
  writeFileSync(resolve(output, id + '.css'), rules.join('\n'))
}
emit('source-serif', ['cn-fontsource-source-han-serif-sc-vf/font.css'], true, true)
emit('wenkai', ['lxgw-wenkai-webfont/lxgwwenkai-regular.css', 'lxgw-wenkai-webfont/lxgwwenkai-bold.css'], true)
emit('misans', ['misans-vf/lib/MiSans.min.css'], true, true)
emit('harmony', ['harmonyos-sans-sc-webfont-splitted/dist/Regular.css'], true)
emit('alibaba', ['@alleyway-boop/fonts/css/index.css'], true)
for (const [id, pkg] of Object.entries({ jetbrains: 'jetbrains-mono', maple: 'maple-mono', fira: 'fira-code', source: 'source-code-pro', iosevka: 'iosevka', ubuntu: 'ubuntu-mono', radon: 'monaspace-radon', krypton: 'monaspace-krypton' })) {
  emit(id, [`@fontsource/${pkg}/latin-400.css`, `@fontsource/${pkg}/latin-${id === 'ubuntu' ? '700' : '600'}.css`])
}
for (const [id, files] of Object.entries({ din: ['D-DIN.woff2', 'D-DIN-Bold.woff2'], nerd: ['JetBrainsMonoNerdFont-Regular.woff2'] })) {
  writeFileSync(resolve(output, id + '.css'), files.map((file, i) => `@font-face{font-family:"Study-${id}-Latin";font-style:normal;font-weight:${i ? 700 : 400};font-display:swap;src:url("../fonts/vendor/${file}") format("woff2");unicode-range:${latinRange}}`).join('\n'))
}
for (const pkg of ['cn-fontsource-source-han-serif-sc-vf', 'lxgw-wenkai-webfont', 'misans-vf', 'harmonyos-sans-sc-webfont-splitted', '@alleyway-boop/fonts', ...['jetbrains-mono','maple-mono','fira-code','source-code-pro','iosevka','ubuntu-mono','monaspace-radon','monaspace-krypton'].map(name => '@fontsource/' + name)]) {
  for (const name of ['LICENSE', 'LICENSE.txt', 'LICENSE.md', 'OFL.txt', 'README.md', 'package.json']) {
    const source = resolve(frontend, 'node_modules', pkg, name)
    if (existsSync(source)) copyFileSync(source, resolve(licenses, pkg.replaceAll('/', '_') + '-' + name))
  }
}
for (const name of readdirSync(resolve(frontend, 'src/assets/fonts/vendor'))) if (name.endsWith('.txt') || name.endsWith('.md')) copyFileSync(resolve(frontend, 'src/assets/fonts/vendor', name), resolve(licenses, name))
console.log('Prepared 15 lazy font stylesheets (WOFF2 only).')
