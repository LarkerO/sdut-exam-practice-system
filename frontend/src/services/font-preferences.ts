import { ref } from 'vue'

export const chineseFonts = [
  { label: '阿里巴巴普惠体（默认）', value: 'alibaba' },
  { label: 'MiSans', value: 'misans' },
  { label: 'HarmonyOS Sans', value: 'harmony' },
  { label: '思源宋体', value: 'source-serif' },
  { label: '霞鹜文楷', value: 'wenkai' },
]
export const latinFonts = [
  ...chineseFonts,
  { label: 'D DIN', value: 'din' },
  { label: 'JetBrains Mono', value: 'jetbrains' },
  { label: 'Maple Mono', value: 'maple' },
  { label: 'JetBrains Mono Nerd Font', value: 'nerd' },
  { label: 'FiraCode', value: 'fira' },
  { label: 'SourceCodePro', value: 'source' },
  { label: 'Iosevka', value: 'iosevka' },
  { label: 'UbuntuMono', value: 'ubuntu' },
  { label: 'GitHub Monaspace Radon', value: 'radon' },
  { label: 'GitHub Monaspace Krypton', value: 'krypton' },
]
interface FontPreferences {
  latin: string
  chinese: string
}
const defaults = { latin: 'alibaba', chinese: 'alibaba' }
function read(): FontPreferences {
  try {
    const saved = JSON.parse(localStorage.getItem('study_fonts_v1') || '{}')
    // Older clients automatically persisted the default pair on every launch.
    if (
      saved.latin === 'misans' &&
      saved.chinese === 'misans' &&
      !saved.explicit
    )
      return { ...defaults }
    return {
      latin: latinFonts.some((font) => font.value === saved.latin)
        ? saved.latin
        : defaults.latin,
      chinese: chineseFonts.some((font) => font.value === saved.chinese)
        ? saved.chinese
        : defaults.chinese,
    }
  } catch {
    return { ...defaults }
  }
}
export const fontPreferences = ref(read())
const sheets = import.meta.glob<string>('../assets/font-styles/*.css', {
  query: '?inline',
  import: 'default',
})
const loaded = new Map<string, Promise<void>>()
let version = 0
async function load(id: string) {
  if (loaded.has(id)) return loaded.get(id)
  const source = sheets[`../assets/font-styles/${id}.css`]
  if (!source) throw new Error('字体资源尚未准备好')
  const task = source()
    .then((css) => {
      const style = document.createElement('style')
      style.dataset.studyFont = id
      style.textContent = css
      document.head.append(style)
    })
    .catch((error) => {
      loaded.delete(id)
      throw error
    })
  loaded.set(id, task)
  return task
}
export async function applyFonts(preferences = fontPreferences.value) {
  const current = ++version
  await Promise.all([load(preferences.latin), load(preferences.chinese)])
  if (current !== version) return
  document.documentElement.style.setProperty(
    '--font-family-base',
    `"Study-${preferences.latin}-Latin", "Study-${preferences.chinese}-CJK", "PingFang SC", "Microsoft YaHei", sans-serif`,
  )
  fontPreferences.value = { ...preferences }
  localStorage.setItem(
    'study_fonts_v1',
    JSON.stringify({ ...preferences, explicit: true }),
  )
}
