import { dbPromise, scopedKey, studyScope } from './idb'
export interface StarItem {
  pid: string
  course: number
  subject: number
  time: string
  type: number
}
export interface StarProgressData {
  folderName: string
  items: StarItem[]
}
export async function getStarProgressFolders(): Promise<string[]> {
  const keys = (await (
    await dbPromise
  ).getAllKeys('star_questions')) as string[]
  const prefix = studyScope() === 'guest' ? '' : studyScope() + ':'
  return keys
    .filter((key) => (prefix ? key.startsWith(prefix) : !key.includes(':')))
    .map((key) => key.slice(prefix.length))
}
export async function getFolderContent(
  folderName = 'wrong',
  owner = studyScope(),
): Promise<StarItem[]> {
  const key = scopedKey(folderName, owner)
  return (await (await dbPromise).get('star_questions', key))?.items || []
}
export async function setStarProgress(
  data: StarProgressData,
  owner = studyScope(),
) {
  const folderName = scopedKey(data.folderName, owner)
  await (await dbPromise).put('star_questions', { ...data, folderName })
}
export async function addFolder(folderName = 'wrong') {
  await setStarProgress({ folderName, items: [] })
}
export async function deleteFolder(folderName = 'wrong') {
  const key = scopedKey(folderName)
  await (await dbPromise).delete('star_questions', key)
}
export async function renameFolder(oldName: string, newName: string) {
  await setStarProgress({
    folderName: newName,
    items: await getFolderContent(oldName),
  })
  await deleteFolder(oldName)
}
export async function addItemToFolder(item: StarItem, folderName = 'wrong') {
  const items = await getFolderContent(folderName)
  if (!items.some((current) => current.pid === item.pid))
    await setStarProgress({ folderName, items: [...items, item] })
}
export async function removeItemFromFolder(pid: string, folderName = 'wrong') {
  await setStarProgress({
    folderName,
    items: (await getFolderContent(folderName)).filter(
      (item) => item.pid !== pid,
    ),
  })
}
export async function checkStarExists(pid: string, folderName = 'wrong') {
  return (await getFolderContent(folderName)).some((item) => item.pid === pid)
}
