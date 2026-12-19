<script lang="ts">
import { computed, defineComponent, h, type VNodeChild } from 'vue'
import HeadingIcon from './HeadingIcon.vue'
import ProseBlockquote from '@nuxt/ui/components/prose/Blockquote.vue'
import ProseCode from '@nuxt/ui/components/prose/Code.vue'
import ProsePre from '@nuxt/ui/components/prose/Pre.vue'

const headingIcons = new Map([
  ['解析', 'i-lucide-book-open'],
  ['做题方法', 'i-lucide-lightbulb'],
  ['做题思路', 'i-lucide-lightbulb'],
  ['易错点', 'i-lucide-triangle-alert'],
  ['易错点分析', 'i-lucide-triangle-alert'],
  ['参考代码', 'i-lucide-code'],
  ['参考解答', 'i-lucide-code'],
])

// Build VNodes from importer HTML, never compile question content as a template.
export default defineComponent({
  props: {
    html: { type: String, default: '' },
    as: { type: String, default: 'div' },
    copyCode: { type: Boolean, default: true },
  },
  setup(props) {
    const parsed = computed(() => {
      if (!props.html.startsWith('<div class="bank-markdown">')) return null
      const document = new DOMParser().parseFromString(props.html, 'text/html')
      return [...document.body.childNodes]
    })
    function renderNode(node: Node): VNodeChild {
      if (node.nodeType === Node.TEXT_NODE) return node.textContent
      if (!(node instanceof Element)) return null
      const tag = node.tagName.toLowerCase()
      const attributes = Object.fromEntries(
        [...node.attributes].map((attribute) => [
          attribute.name,
          attribute.value,
        ]),
      )
      const children = () => [...node.childNodes].map(renderNode)
      if (/^h[1-6]$/.test(tag)) {
        const title = node.textContent?.trim().replace(/[：:]$/, '').trim()
        const name = title && headingIcons.get(title)
        if (name)
          return h(tag, attributes, [
            h(HeadingIcon, {
              name,
              class: 'mr-2 size-4 align-middle text-(--color-base--subtle)',
              'aria-hidden': true,
            }),
            ...children(),
          ])
      }
      if (tag === 'blockquote')
        return h(ProseBlockquote, attributes, { default: children })
      if (tag === 'pre') {
        const code = node.querySelector('code')
        const language = code?.className.match(/(?:^|\s)language-([^\s]+)/)?.[1]
        return h(
          ProsePre,
          {
            ...attributes,
            code: node.textContent || '',
            language,
            copy: props.copyCode,
            class: 'bank-code-block',
            ui: {
              root: 'my-3',
              base: 'm-0 rounded-[10px] bg-(--color-surface-2) p-4 pr-12 text-(--color-base)',
            },
          },
          { default: children },
        )
      }
      if (tag === 'code' && node.parentElement?.tagName !== 'PRE')
        return h(ProseCode, attributes, { default: children })
      return h(tag, attributes, children())
    }
    return () =>
      parsed.value
        ? h(
            props.as,
            {
              onClick: (event: MouseEvent) => {
                // Only isolate embedded controls, never the enclosing option button.
                if (!(event.target instanceof Element)) return
                const button = event.target.closest('button')
                if (
                  button &&
                  event.currentTarget instanceof Element &&
                  button !== event.currentTarget &&
                  event.currentTarget.contains(button)
                )
                  event.stopPropagation()
              },
            },
            parsed.value.map(renderNode),
          )
        : h(props.as, { innerHTML: props.html })
  },
})
</script>
