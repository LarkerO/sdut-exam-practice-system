import { dbPromise, scopedKey, studyScope } from './idb'
export interface ProgressData {
  pid: string
  course: number
  subject: number
  type: number
  time: string
}
export async function getUserProgress(
  owner = studyScope(),
): Promise<ProgressData[]> {
  const key = scopedKey('progress', owner)
  return (await (await dbPromise).get('user_progress', key)) || []
}
export async function setUserProgress(
  progress: ProgressData[],
  owner = studyScope(),
) {
  const key = scopedKey('progress', owner)
  await (await dbPromise).put('user_progress', progress, key)
}
export async function deleteUserProgress(pid: string) {
  await setUserProgress(
    (await getUserProgress()).filter((item) => item.pid !== pid),
  )
}
export async function checkQuestionExists(pid: string) {
  return (await getUserProgress()).some((item) => item.pid === pid)
}
export async function getProgressCount() {
  return (await getUserProgress()).length
}
export async function isProgressEmpty() {
  return !(await getUserProgress()).length
}
