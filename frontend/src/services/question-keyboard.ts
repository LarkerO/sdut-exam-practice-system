import { onBeforeUnmount, onMounted } from 'vue'
import { useCardStore } from '@/stores/card'

interface QuestionKeyboardActions {
  disabled: () => boolean
  options: () => { id: number }[]
  canChoose: () => boolean
  choose: (id: number) => void
  enter: () => void
  previous?: () => void
  next?: () => void
  unknown?: () => void
}

export function useQuestionKeyboard(actions: QuestionKeyboardActions) {
  const cards = useCardStore()
  function handleKeydown(event: KeyboardEvent) {
    if (
      actions.disabled() ||
      cards.isViewContainerOn() ||
      cards.showQrScanner ||
      event.repeat ||
      event.isComposing ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return
    const target = event.target as HTMLElement | null
    if (
      target?.closest(
        'input, textarea, select, [role=combobox], [role=dialog], [role=menu], [role=listbox], [contenteditable]:not([contenteditable="false"])',
      )
    )
      return
    const optionButton = target?.closest('[data-question-option]')
    // Ordinary focused buttons retain native Enter/Space behavior.
    if (
      (event.key === 'Enter' || event.code === 'Space') &&
      target?.closest('button, a') &&
      !optionButton
    )
      return
    const index = /^[1-9]$/.test(event.key) ? Number(event.key) - 1 : -1
    if (index >= 0) {
      const option = actions.options()[index]
      if (option && actions.canChoose()) {
        event.preventDefault()
        actions.choose(option.id)
      }
      return
    }
    const action =
      event.key === 'Enter'
        ? actions.enter
        : event.key === 'ArrowLeft'
          ? actions.previous
          : event.key === 'ArrowRight'
            ? actions.next
            : event.code === 'Space'
              ? actions.unknown
              : undefined
    if (action) {
      event.preventDefault()
      action()
    }
  }
  onMounted(() => window.addEventListener('keydown', handleKeydown))
  onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
}
