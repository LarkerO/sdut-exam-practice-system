export interface RecitationEntry {
  title: string
  content: string
}
export interface RecitationUnit {
  id: string
  subject: string
  title: string
  entries: RecitationEntry[]
}
