<script lang="ts" setup>
import { RouterLink } from 'vue-router'

import { useCardStore } from '@/stores/card'

const cardStore = useCardStore()

const openLoginCard = () => {
  cardStore.showLoginCard = true
}

const openEmail = (email: string) => {
  window.location.href = `mailto:${email}`
}
</script>

<template>
  <div class="page-container-slide page-guide">
    <div class="page-guide-header">
      <div class="page-guide-text">
        <div class="page-guide-title">
          非官方的、一个能<span
            class="emphasized"
            v-tippy="{ content: '主要功能哦宝宝' }"
            >自己刷题看题</span
          >、有<span class="emphasized" v-tippy="{ content: '爬虫+数据去重' }"
            >题库</span
          >的第三方刷题系统
        </div>
        <div class="page-guide-subtitle">
          纯粹 · 简洁 · 干净 · 易用 · 高效 · 轻量
        </div>
      </div>
      <div class="page-guide-poster">
        <img
          src="@/assets/images/favicon.png"
          v-tippy="{ content: '哦梨梨......' }"
        />
      </div>
    </div>
    <div class="page-guide-content">
      <div class="page-guide-content__subtitle">
        本项目所有题目及解析均来源于喝茶部群内收集而来，部分内容由 AI 生成
      </div>
      <div class="page-guide-content__title">
        <b>本项目题库信息仅供参考</b>，切莫考前一两天才速成啊。
      </div>
    </div>
    <div class="page-guide-desc">
      <div class="page-guide-desc__block">
        <div class="page-guide-desc__icon material-icons">developer_board</div>
        <div class="page-guide-desc__text">
          <div class="page-guide-desc__title">谁弄得这个网站？</div>
          <div class="page-guide-desc__subtitle">
            臭大一小凳 🌶，具体可以看关于页或者 GitHub
            主页查成分。做这个顺带避免服务器闲置，顺带耗点
            Token，让空闲的自己多找点事干 —— 如果能帮到你那可太太太好了！😊
          </div>
        </div>
      </div>
      <div class="page-guide-desc__block">
        <div class="page-guide-desc__icon material-icons">security</div>
        <div class="page-guide-desc__text">
          <div class="page-guide-desc__title">你这安全吗？</div>
          <div class="page-guide-desc__subtitle">
            账号系统由外部 Authing
            管理，你们设置的密码我都看不着😁，怎么刷怎么抹数据都很安全哦。学习记录按账号独立保存。
          </div>
        </div>
      </div>
      <div class="page-guide-desc__block">
        <div class="page-guide-desc__icon material-icons">animation</div>
        <div class="page-guide-desc__text">
          <div class="page-guide-desc__title">这里和大红炉卖的题什么区别？</div>
          <div class="page-guide-desc__subtitle">
            大红炉二楼（学生服务圈）卖纸质资料/PDF为主，题目也会更全一些😶‍🌫️；我们作为小站，内容还会拼接一些老师给的资料，有些题目和解析内容还会额外用AI生成，比你查豆包省心。喜欢那个就去用哪个，我不介意🤝。
          </div>
        </div>
      </div>
      <div class="page-guide-desc__block">
        <div class="page-guide-desc__icon material-icons">login</div>
        <div class="page-guide-desc__text">
          <div class="page-guide-desc__title">需要登录才能刷题吗？</div>
          <div class="page-guide-desc__subtitle">
            不登录也能做题，访客记录保存在当前浏览器。通过磨磨号登录后，可在多台设备间同步账号的学习记录。磨磨号用邮箱注册登录，但是用
            Gmail/Outlook 收不到验证码 (@stumail.sdut.edu.cn
            被大厂拉黑了神了🤯)，用 QQ 邮箱去吧😂。
          </div>
        </div>
      </div>
      <div class="page-guide-desc__block">
        <div class="page-guide-desc__icon material-icons">widgets</div>
        <div class="page-guide-desc__text">
          <div class="page-guide-desc__title">专业课没有我们专业学的？</div>
          <div class="page-guide-desc__subtitle">
            这套刷题系统在设计上给每个专业留好空间了，如果你实在感兴趣可以私信轰炸站长，给你加进来🤔。
          </div>
        </div>
      </div>
      <div class="page-guide-desc__block">
        <div class="page-guide-desc__icon material-icons">code</div>
        <div class="page-guide-desc__text">
          <div class="page-guide-desc__title">站点怎么弄得？</div>
          <div class="page-guide-desc__subtitle">
            自购服务器 + 腾讯云 EdgeOne 加速 + 个人域名 (看到下面的广西备案了吗)
            + 个人项目（前端 Vue，后端
            Nest），本来考虑云函数的但是懒得再搬了，以后其他项目再弄吧😘。
          </div>
        </div>
      </div>
    </div>
    <div class="page-guide-statement">
      <div class="material-icons">warning</div>
      <div class="context">
        站长尊重广大内容创作者的权益，如您发现本项目存在没有获得您的许可或违规使用作品的情况存在，烦请联系开发者邮箱
        <span class="email" @click="openEmail('33577753408@qq.com')"
          >33577753408@qq.com</span
        >
        或
        <span
          class="email"
          @click="openEmail('26112412017@stumail.sdut.edu.cn')"
          >26112412017@stumail.sdut.edu.cn</span
        >，给您第一时间处理并联系您。
      </div>
    </div>
    <div class="page-guide-guide">
      <div class="page-guide-login">
        <div class="page-guide-guide__title">
          登录同步学习记录，电脑上没刷完的题，手机继续刷！
        </div>
        <div class="page-guide-guide__container">
          <UButton
            class="page-guide-login-button"
            color="primary"
            variant="solid"
            @click="openLoginCard"
          >
            打开登录面板
          </UButton>
        </div>
      </div>
      <div class="page-guide-links">
        <div class="page-guide-guide__title">没账号也能做，四处看看？</div>
        <div class="page-guide-guide__container">
          <router-link to="/practice" class="page-guide-link"
            >去刷题</router-link
          >
          <router-link to="/view" class="page-guide-link">去看题</router-link>
          <router-link to="/about" class="page-guide-link"
            >看小作文</router-link
          >
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '@/assets/styles/media_screen.scss' as screen;

.page-guide {
  display: flex;
  flex-direction: column;
  background:
    radial-gradient(ellipse at 5% 0%, rgb(57 157 191 / 6%) 0, transparent 75%),
    radial-gradient(ellipse at 60% 0%, rgb(15 121 145 / 6%) 0, transparent 75%);
  background-size: auto 35%;
  background-repeat: no-repeat;
  overflow-y: auto;
  min-height: 0;

  // Keep sections intact when the card is shorter than the guide content.
  > * {
    flex-shrink: 0;
  }

  .page-guide-header {
    display: flex;
    justify-content: space-between;
    position: relative;
    padding-top: 4.5rem;
    margin: 0 1.25rem;
    margin-bottom: 4rem;

    @include screen.media-screen(phone) {
      padding-top: 0;
      margin: 0;
      flex-direction: column-reverse;
    }

    .page-guide-text {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      max-width: 460px;

      .page-guide-title {
        font-size: 26px;
        font-weight: 400;
      }

      .page-guide-subtitle {
        color: var(--color-base--subtle);
        font-size: 14px;
      }

      .emphasized {
        color: transparent;
        font-weight: 800;
        margin: 0 6px;
        background-clip: text;
        background-image: linear-gradient(
          240deg,
          var(--color-primary) 30%,
          var(--color-base--subtle) 150%
        );
      }
    }

    @keyframes rotate {
      from {
        transform: rotate(0deg);
      }

      to {
        transform: rotate(360deg);
      }
    }

    .page-guide-poster {
      position: absolute;
      top: 0;
      right: 0;
      height: 160px;
      padding: 0.5rem;
      border-radius: 50%;
      overflow: hidden;
      filter: brightness(1.05)
        drop-shadow(0 1px 4px var(--border-color-base--darker));
      user-select: none;
      cursor: pointer;
      transition: 250ms ease;

      @include screen.media-screen(phone) {
        width: 160px;
        position: static;
      }

      img {
        display: block;
        width: 100%;
        height: 100%;
        border-radius: 50%;
      }

      &:hover {
        transform: scale(1.05);
        background: var(--border-color-base);
      }

      &:active {
        transform: scale(0.98);
        transition-duration: 150ms;
      }
    }
  }

  .page-guide-content {
    text-align: center;
    border: 1px solid var(--border-color-base);
    border-radius: 12px;
    padding: 1rem;

    .page-guide-content__subtitle {
      font-size: 14px;
      color: var(--color-base--subtle);
    }

    .page-guide-content__title {
      color: var(--color-base--emphasized);
      font-size: 1.25rem;
    }

    .tips {
      color: var(--color-base--subtle);
      font-size: 12px;
      margin-top: 4px;
      text-decoration: line-through;
    }
  }

  .page-guide-desc {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    grid-gap: 1rem;
    margin: 2rem 1rem;

    @include screen.media-screen(phone) {
      grid-template-columns: repeat(1, 1fr);
    }

    .page-guide-desc__block {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .page-guide-desc__icon {
      color: var(--color-base--subtle);
      font-size: 42px;
      user-select: none;
    }

    .page-guide-desc__text {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      height: 100%;
    }

    .page-guide-desc__title {
      color: var(--color-base--emphasized);
      font-size: 16px;
    }

    .page-guide-desc__subtitle {
      color: var(--color-base--subtle);
      font-size: 12px;
    }
  }

  .page-guide-statement {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 0.25rem;
    color: var(--color-base--subtle);
    font-size: 12px;
    margin-bottom: 1rem;

    .material-icons {
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 16px;
    }

    .email {
      font-weight: 600;
      margin: 0 2px;
      word-break: break-all;
    }
  }

  .page-guide-guide {
    display: flex;
    flex-wrap: wrap;
    gap: 1.25rem;
    padding: 0.75rem 1.5rem;
    margin: 0 0.75rem;
    margin-top: auto;
    border-radius: 12px;
    background: var(--color-surface-2);

    .page-guide-guide__title {
      color: var(--color-base--subtle);
      font-size: 12px;
    }

    .page-guide-guide__container {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }

    .page-guide-links,
    .page-guide-login {
      display: flex;
      flex-direction: column;
      row-gap: 6px;
    }

    .page-guide-link,
    :deep(.page-guide-login-button) {
      color: var(--color-surface-0);
      font-size: 14px;
      text-decoration: none;
      padding: 2px 10px;
      margin: 0;
      border-radius: 16px;
      transition: 250ms ease;

      &:active {
        transform: scale(0.95);
      }
    }

    .page-guide-link {
      font-weight: 500;
      border: 1px solid var(--border-color-base);
      background: var(--color-primary);
      cursor: pointer;

      &:hover {
        background: var(--color-base--subtle);
      }
    }

    :deep(.page-guide-login-button:hover) {
      filter: brightness(1.05);
    }
  }
}
</style>
