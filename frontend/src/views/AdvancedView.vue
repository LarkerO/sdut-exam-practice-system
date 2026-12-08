<script lang="ts" setup>
import { ref } from 'vue'
import { studyScope } from '@/idb/idb'
import dayjs from 'dayjs'

import { post } from '@/api/api'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import { useQuestionStore } from '@/stores/question'
import { useCardStore } from '@/stores/card'
import { useNotifyStore } from '@/stores/notify'

const confirmClear = ref(false)
const clearing = ref(false)
async function clearLocalRecords() {
  clearing.value = true
  try {
    await userStore.clearLocalRecords()
    location.reload()
  } catch {
    notifyStore.addMessage('failed', '清除未完成，请重试')
  } finally {
    clearing.value = false
  }
}
const authStore = useAuthStore()
const userStore = useUserStore()
const questionStore = useQuestionStore()
const cardStore = useCardStore()
const notifyStore = useNotifyStore()

const userSettingMap: Record<number, string> = {
  0: 'user_main_profession_subject', // 专业课科目
  1: 'auto_sync_data', // 自动同步数据
  2: 'auto_save_progress', // 自动更新进度
  3: 'auto_star_question', // 自动保存错题
}

const changeMainSubject = async (mainSubject: number): Promise<void> => {
  if (userStore.setting.user_main_profession_subject === mainSubject) return
  await authStore.saveUserSetting({ user_main_profession_subject: mainSubject })
}

const changeSetting = async (mapIndex: number, value: boolean) => {
  try {
    const key = userSettingMap[mapIndex]
    if (mapIndex === 1 && value)
      localStorage.removeItem('study_sync_paused:' + studyScope())
    if (userStore.login.isLogged)
      await authStore.saveUserSetting({ [key]: value })
    else {
      userStore.setting[key] = value
      authStore.setUserSetting()
    }
    if (mapIndex === 1 && value) await userStore.syncAll()
  } catch {
    notifyStore.addMessage('failed', '设置或同步暂未完成，请稍后重试')
  }
}

const formatTimestamp = (timestamp: string): string => {
  return dayjs(Number(timestamp)).format('YYYY-MM-DD HH:mm:ss')
}

const isEditNick = ref<boolean>(false)
const nickInput = ref<string>(userStore.profile.nick || '')

const toggleEdit = () => {
  isEditNick.value = true
  nickInput.value = userStore.profile.nick || ''
}

const cancelEdit = () => {
  isEditNick.value = false
  nickInput.value = userStore.profile.nick || ''
}

const saveNick = async () => {
  if (!nickInput.value.trim()) {
    notifyStore.addMessage('error', '昵称不能为空')
    return
  }

  try {
    const response: any = await post(
      '/user/nick',
      {
        nick: nickInput.value,
      },
      {
        headers: {
          Authorization: `Bearer ${authStore.readToken()}`,
        },
      },
    )

    if (response.data.code === 200) {
      notifyStore.addMessage('success', '昵称修改成功')
      await authStore.getUserProfile()
    } else {
      notifyStore.addMessage(
        'failed',
        `修改失败：${response.data.data.message || '未知错误'}`,
      )
    }
  } catch (error) {
    notifyStore.addMessage('failed', '网络错误，请重试')
  } finally {
    isEditNick.value = false
    nickInput.value = ''
  }
}
</script>

<template>
  <div class="page-container-slide page-advanced">
    <div class="page-container-title">设置</div>
    <div
      class="page-advanced-user"
      v-if="userStore.login.isLogged && !userStore.login.refreshing"
    >
      <div class="page-advanced-user__info">
        <div class="page-advanced-user__wrapper nick">
          <div class="page-advanced-user__name">
            {{ userStore.profile.nick }}
          </div>
        </div>
        <div class="page-advanced-user__uuid">{{ userStore.profile.uuid }}</div>
      </div>
      <div class="page-advanced-user__tags">
        <div class="page-advanced-user__regdate page-advanced-user__tag">
          注册时间
          <span class="data">{{
            formatTimestamp(userStore.profile.reg_date)
          }}</span>
        </div>
        <div class="page-advanced-user__lastlogin page-advanced-user__tag">
          上次登录
          <span class="data">{{
            formatTimestamp(userStore.profile.last_login)
          }}</span>
        </div>
      </div>
    </div>
    <div class="page-advanced-basic">
      <div class="mb-6 space-y-3">
        <div class="page-advanced-basic__name">本地学习记录</div>
        <p class="text-sm text-(--color-base--subtle)">
          清除本浏览器所有账号与游客的进度、收藏、作答和背诵标记，并关闭当前账号自动同步。云端记录保留，重新开启同步会恢复云端记录。
        </p>
        <UButton
          v-if="!confirmClear"
          color="neutral"
          variant="outline"
          @click="confirmClear = true"
          >清除本地记录</UButton
        >
        <div v-else class="flex flex-wrap items-center gap-2">
          <span class="text-sm text-(--color-base--subtle)"
            >未同步记录清除后无法恢复，确认清除？</span
          >
          <UButton
            color="error"
            variant="soft"
            :loading="clearing"
            @click="clearLocalRecords"
            >确认清除</UButton
          >
          <UButton
            color="neutral"
            variant="ghost"
            :disabled="clearing"
            @click="confirmClear = false"
            >取消</UButton
          >
        </div>
      </div>
      <div
        class="page-advanced-basic__mainsubject"
        v-if="questionStore.questionInfo.profession_lesson.length"
      >
        <div class="page-advanced-basic__name">切换主专业课</div>
        <div
          class="page-advanced-basic__subject"
          v-for="subject in questionStore.questionInfo.profession_lesson"
          :key="subject.subject"
          :class="{
            active:
              userStore.setting.user_main_profession_subject ===
              subject.subject,
          }"
          @click="changeMainSubject(subject.subject)"
        >
          <div class="id">{{ subject.subject }}</div>
          {{ subject.name }}
        </div>
      </div>
      <div class="page-advanced-basic__nick" v-if="userStore.login.isLogged">
        <div class="page-advanced-basic__name">
          昵称
          <div class="page-advanced-basic__tags" v-if="!isEditNick">
            <div class="page-advanced-basic__tag edit" @click="toggleEdit">
              编辑
            </div>
          </div>
          <div class="page-advanced-basic__tags" v-else>
            <div class="page-advanced-basic__tag cancel" @click="cancelEdit">
              取消
            </div>
            <div class="page-advanced-basic__tag save" @click="saveNick">
              保存
            </div>
          </div>
        </div>
        <div class="page-advanced-basic__wrapper" v-if="!isEditNick">
          {{ userStore.profile.nick || '无' }}
        </div>
        <div class="page-advanced-basic__wrapper" v-else>
          <UInput
            v-model="nickInput"
            type="text"
            placeholder="请输入新昵称"
            class="page-advanced-basic__input"
            max-length="20"
          />
        </div>
      </div>
      <div class="page-advanced-basic__setting">
        <div class="page-advanced-basic__desc">
          账号认证由统一登录管理，学习记录仅在当前账号内同步。
        </div>
      </div>
      <div class="page-advanced-basic__setting">
        <div
          class="page-advanced-basic__button material-icons"
          @click="changeSetting(1, !userStore.setting.auto_sync_data)"
        >
          {{
            userStore.setting.auto_sync_data
              ? 'check_circle'
              : 'check_circle_outline'
          }}
        </div>
        <div class="page-advanced-basic__title">自动对齐数据</div>
        <div class="page-advanced-basic__desc">
          如果勾选，当本地的做题进度比服务器数据多的时候，会合并同步本地和远程的数据到服务器。
        </div>
      </div>
      <div class="page-advanced-basic__setting">
        <div
          class="page-advanced-basic__button material-icons"
          @click="changeSetting(2, !userStore.setting.auto_save_progress)"
        >
          {{
            userStore.setting.auto_save_progress
              ? 'check_circle'
              : 'check_circle_outline'
          }}
        </div>
        <div class="page-advanced-basic__title">自动保存进度</div>
        <div class="page-advanced-basic__desc">
          如果勾选，做完一题后，这题会自动标记已完成。
        </div>
      </div>
      <div class="page-advanced-basic__setting">
        <div
          class="page-advanced-basic__button material-icons"
          @click="changeSetting(3, !userStore.setting.auto_star_question)"
        >
          {{
            userStore.setting.auto_star_question
              ? 'check_circle'
              : 'check_circle_outline'
          }}
        </div>
        <div class="page-advanced-basic__title">自动收藏错题</div>
        <div class="page-advanced-basic__desc">
          如果勾选，做错一题后，这题会自动收藏至错题集。
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.page-advanced {
  $value-page-gap: 3rem;
  overflow-y: auto;

  .page-advanced-user {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: $value-page-gap;

    .page-advanced-user__info {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin: 0.75rem 0 1.5rem 0;
      width: 100%;

      .page-advanced-user__wrapper {
        font-size: 24px;
        display: flex;
        align-items: center;
        gap: 1rem;

        &.nick {
          width: 100%;
        }
      }

      .page-advanced-user__name {
        width: 100%;
        font-weight: 600;
        text-align: center;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .page-advanced-user__id {
        font-size: 20px;
      }

      .page-advanced-user__uuid {
        color: var(--color-surface-4);
        font-size: 14px;
        font-family: 'JetBrains Mono';
        text-align: center;
        word-break: break-all;
      }
    }

    .page-advanced-user__tags {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 0.5rem;
      color: var(--color-base--subtle);
      font-size: 12px;

      .page-advanced-user__tag {
        background: var(--background-color-primary--hover);
        padding: 2px 10px;
        border-radius: 16px;

        .data {
          font-weight: 600;
        }
      }

      .page-advanced-user__resetpw {
        background: var(--border-color-base);
        transition: 150ms;
        user-select: none;
        cursor: pointer;

        &:hover {
          color: var(--color-surface-0);
          background: var(--color-primary);
        }

        &:active {
          transform: scale(0.85);
        }
      }
    }
  }

  .page-advanced-basic {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-bottom: $value-page-gap * 1.75;

    .page-advanced-basic__mainsubject,
    .page-advanced-basic__idnumber,
    .page-advanced-basic__nick {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      padding: 1.25rem;
      border-radius: 8px;
      background: var(--color-surface-2);
      margin-bottom: 0.5rem;

      .page-advanced-basic__name {
        flex: 0 0 100%;
        color: var(--color-base--subtle);
        font-size: 12px;
      }

      .page-advanced-basic__subject {
        display: flex;
        align-items: center;
        flex-direction: column;
        gap: 2px;
        color: var(--color-base--subtle);
        font-size: 12px;
        text-align: center;
        width: 70px;
        height: 100%;
        padding: 0.5rem;
        background: var(--background-color-primary--active);
        border-radius: 8px;
        transition: 150ms;
        user-select: none;
        cursor: pointer;

        &.active {
          color: var(--color-surface-0);
          background: var(--color-primary);
        }

        .id {
          display: flex;
          justify-content: center;
          align-items: center;
          color: var(--color-primary);
          font-size: 8px;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: var(--color-surface-0);
        }

        &:hover {
          background: var(--color-base--subtle);
        }
      }

      .page-advanced-basic__tags {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 0.5rem;
        color: var(--color-base--subtle);

        .page-advanced-basic__tag {
          background: var(--border-color-input);
          padding: 1px 10px;
          border-radius: 16px;
          transition: 300ms;

          &:hover {
            color: var(--color-surface-0);
            background: var(--color-primary);
            cursor: pointer;
          }

          &.sync {
            color: var(--color-surface-0);
            background: var(--success-color);
          }
        }
      }
    }

    .page-advanced-basic__idnumber,
    .page-advanced-basic__nick {
      .page-advanced-basic__name {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .page-advanced-basic__wrapper {
        width: 100%;
        font-weight: 600;
        font-size: 18px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;

        input {
          width: 100%;
          font-weight: 600;
          font-size: 1.0625rem;
        }
      }
    }

    .page-advanced-basic__setting {
      display: grid;
      grid-template-columns: 24px auto;
      column-gap: 0.25rem;

      .page-advanced-basic__button {
        display: flex;
        justify-content: center;
        align-items: center;
        color: var(--color-primary);
        font-size: 20px;
        padding: 3px;
        border-radius: 50%;
        transition: 150ms;
        user-select: none;
        cursor: pointer;

        &:hover {
          background: var(--border-color-base);
        }

        &:active {
          transform: scale(0.85);
        }
      }

      .page-advanced-basic__title {
        display: flex;
        align-items: center;
        color: var(--color-base--subtle);
        letter-spacing: 0.75px;
      }

      .page-advanced-basic__desc {
        grid-column: 2;
        color: var(--color-surface-4);
        font-size: 12px;
        line-height: 1;
      }
    }
  }

  .page-advanced-server {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding: 0.75rem;
    border: 1px solid var(--border-color-base--darker);
    border-radius: 16px;
    margin-bottom: 1.5rem;

    .page-advanced-server__title {
      color: var(--color-base--subtle);
      font-size: 12px;
      text-align: center;
      margin-bottom: 0.5rem;
    }

    .page-advanced-server__form {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .page-advanced-server__input {
      flex: 1;
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem;

      input {
        margin: 0;
        border-color: var(--border-color-base);
      }

      label {
        display: flex;
        align-items: center;
        gap: 2px;
        color: var(--color-base--subtle);
        font-size: 12px;
      }
    }

    button {
      flex: 0 0 80px;
      height: fit-content;
      border-color: transparent;
      background: var(--background-color-primary--active);
      transition: 150ms;
      user-select: none;
      cursor: pointer;

      &:hover {
        color: var(--color-surface-0);
        background: var(--color-primary);
      }
    }

    .page-advanced-server__info {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--color-base);
      font-size: 12px;
      margin: 2px 0.25rem;

      .material-icons {
        color: var(--color-base);
        font-size: 16px;
      }
    }

    .page-advanced-server__crawl {
      .page-advanced-server__input {
        display: flex;
        align-items: center;
        gap: 1.5rem;

        .course-selection,
        .subject-selection {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }
      }
    }
  }
}
</style>
