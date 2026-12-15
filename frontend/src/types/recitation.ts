export interface RecitationEntry {
  title: string
  content: string
  markdown?: boolean
}
export interface RecitationUnit {
  id: string
  subject: string
  title: string
  entries: RecitationEntry[]
}
