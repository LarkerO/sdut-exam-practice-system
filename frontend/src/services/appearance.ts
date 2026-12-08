import { ref, watch } from 'vue'
const stored = Number(localStorage.getItem('study_font_size'))
export const studyFontSize = ref(stored >= 12 && stored <= 28 ? stored : 16)
watch(
  studyFontSize,
  (value) => {
    document.documentElement.style.setProperty(
      '--study-font-size',
      value + 'px',
    )
    localStorage.setItem('study_font_size', String(value))
  },
  { immediate: true },
)
