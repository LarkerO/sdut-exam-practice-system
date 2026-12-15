<script lang="ts">
import { computed, defineComponent, h, type VNodeChild } from 'vue'
import ProseBlockquote from '@nuxt/ui/components/prose/Blockquote.vue'
import ProseCode from '@nuxt/ui/components/prose/Code.vue'
import ProsePre from '@nuxt/ui/components/prose/Pre.vue'

// Build VNodes from importer HTML, never compile question content as a template.
export default defineComponent({
  props: {
    html: { type: String, default: '' },
    as: { type: String, default: 'div' },
    copyCode: { type: Boolean, default: true },
  },
  setup(props) {
    const content = computed(() => {
      if (!props.html.startsWith('<div class="bank-markdown">')) return null
      const document = new DOMParser().parseFromString(props.html, 'text/html')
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
        if (tag === 'blockquote')
          return h(ProseBlockquote, attributes, { default: children })
        if (tag === 'pre') {
          const code = node.querySelector('code')
          const language = code?.className.match(
            /(?:^|\s)language-([^\s]+)/,
          )?.[1]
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
      return [...document.body.childNodes].map(renderNode)
    })
    return () =>
      content.value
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
                  event.currentTarget.contains(button)
                )
                  event.stopPropagation()
              },
            },
            content.value,
          )
        : h(props.as, { innerHTML: props.html })
  },
})
</script>
