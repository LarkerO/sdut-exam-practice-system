export interface ChoiceOption {
  id: number
  txt: string
  xx?: string
}

export interface ChoiceFeedback {
  choice: string[]
  answer: string[]
  showAnswer?: boolean
  correcting?: boolean
  incorrectChoice?: string[]
}

export function questionOptionState(id: number, feedback: ChoiceFeedback) {
  const value = String(id)
  const selected = feedback.choice.includes(value)
  if (!feedback.answer.length)
    return { selected, answer: false, 'answer-hint': false, error: false }
  const correct = feedback.answer.includes(value)
  return {
    selected,
    answer: Boolean(
      feedback.showAnswer && correct && (!feedback.correcting || selected),
    ),
    'answer-hint': Boolean(
      feedback.showAnswer && feedback.correcting && correct && !selected,
    ),
    error: Boolean(
      feedback.showAnswer &&
      !correct &&
      (selected || feedback.incorrectChoice?.includes(value)),
    ),
  }
}

export function toggleQuestionChoice(
  choice: string[],
  id: number,
  type: number,
) {
  const value = String(id)
  if (type !== 1) return [value]
  return choice.includes(value)
    ? choice.filter((item) => item !== value)
    : [...choice, value]
}

export function shuffleQuestionOptions(options: ChoiceOption[], type: number) {
  const displayed = options.map((option) => ({ ...option }))
  if (type !== 2) {
    for (let i = displayed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[displayed[i], displayed[j]] = [displayed[j], displayed[i]]
    }
  }
  return displayed.map((option, index) => ({
    ...option,
    xx:
      type === 2
        ? optionLabel(option, index, type)
        : String.fromCharCode(65 + index),
  }))
}

export function optionLabel(option: ChoiceOption, index: number, type: number) {
  return type === 2
    ? option.txt.replace(/<[^>]*>/g, '').trim() === '对'
      ? 'T'
      : 'F'
    : option.xx || String.fromCharCode(65 + index)
}

// Labels belong to the displayed order; answers always contain stable option IDs.
export function renderOptionAnswer(
  options: ChoiceOption[],
  answer: string[],
  type: number,
) {
  return (
    options
      .flatMap((option, index) =>
        answer.includes(String(option.id))
          ? [optionLabel(option, index, type)]
          : [],
      )
      .join('') || '—'
  )
}

export function isOptionAnswerCorrect(choice: string[], answer: string[]) {
  const normalize = (values: string[]) =>
    JSON.stringify([...new Set(values)].sort())
  return normalize(choice) === normalize(answer)
}
