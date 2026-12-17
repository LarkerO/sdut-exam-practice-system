import type { SubmissionDetail } from '@sdut/oj-contracts'
import type { MemoryQuestion } from '@/services/memory'

interface ShareOption {
  id: number
  txt: string
  xx?: string
  tg?: string
  list?: ShareOption[]
}

export interface ShareQuestion extends Omit<
  MemoryQuestion,
  'options' | 'answer'
> {
  options?: ShareOption[] | null
  sub_options?: ShareOption[] | null
  answer?: string[] | string[][] | null
}

export interface OjSnapshot {
  code: string
  result: SubmissionDetail | null
  error: string
}

export interface ShareSheet {
  question: ShareQuestion
  url: string
  oj?: OjSnapshot
  choice?: string[] | string[][]
  hideAnswer?: boolean
}
