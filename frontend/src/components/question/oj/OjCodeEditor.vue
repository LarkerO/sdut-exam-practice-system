<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Language } from '@sdut/oj-contracts'

const props = defineProps<{
  modelValue: string
  language: Language
  sqlSchema?: Record<string, string[]>
  placeholder?: string
  readonly?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  ready: []
  run: []
  submit: []
}>()

const host = ref<HTMLElement | null>(null)
const loading = ref(true)
const loadError = ref('')

let view: import('@codemirror/view').EditorView | null = null
let themeCompartment: import('@codemirror/state').Compartment | null = null
let langCompartment: import('@codemirror/state').Compartment | null = null
let readOnlyCompartment: import('@codemirror/state').Compartment | null = null
let cmModules: {
  EditorView: typeof import('@codemirror/view').EditorView
  EditorState: typeof import('@codemirror/state').EditorState
  oneDark: typeof import('@codemirror/theme-one-dark').oneDark
  defaultHighlightStyle: typeof import('@codemirror/language').defaultHighlightStyle
  syntaxHighlighting: typeof import('@codemirror/language').syntaxHighlighting
  MySQL: typeof import('@codemirror/lang-sql').MySQL
  sql: typeof import('@codemirror/lang-sql').sql
  python: typeof import('@codemirror/lang-python').python | null
} | null = null

let themeObserver: MutationObserver | null = null
let applyingExternal = false
let disposed = false

const shortcuts = computed(() =>
  props.language === 'mysql'
    ? [
        { label: 'Tab', insert: '  ' },
        { label: 'SELECT', insert: 'SELECT ' },
        { label: 'FROM', insert: 'FROM ' },
        { label: 'WHERE', insert: 'WHERE ' },
        { label: 'ORDER BY', insert: 'ORDER BY ' },
        { label: 'GROUP BY', insert: 'GROUP BY ' },
        { label: '*', insert: '*' },
        { label: '=', insert: ' = ' },
        { label: "'", insert: "'" },
        { label: '(', insert: '(' },
        { label: ')', insert: ')' },
        { label: ',', insert: ', ' },
        { label: ';', insert: ';' },
      ]
    : [
        { label: 'Tab', insert: '    ' },
        { label: ':', insert: ':' },
        { label: '(', insert: '(' },
        { label: ')', insert: ')' },
        { label: '[', insert: '[' },
        { label: ']', insert: ']' },
        { label: '=', insert: ' = ' },
        { label: "'", insert: "'" },
        { label: ',', insert: ', ' },
      ],
)

function isDarkTheme(): boolean {
  const root = document.documentElement
  return (
    root.getAttribute('data-theme') === 'dark' ||
    root.classList.contains('dark')
  )
}

function buildThemeExtension() {
  if (!cmModules) return []
  const { EditorView, oneDark, defaultHighlightStyle, syntaxHighlighting } =
    cmModules
  const base = EditorView.theme({
    '&': {
      height: '100%',
      fontSize: '14px',
      backgroundColor: 'var(--color-surface-0)',
      color: 'var(--color-base)',
      fontFamily:
        "'JetBrains Mono', 'Fira Code', 'Source Code Pro', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    },
    '.cm-scroller': {
      overflow: 'auto',
      lineHeight: '1.6',
      fontFamily: 'inherit',
    },
    '.cm-content': {
      padding: '12px 0',
      caretColor: 'var(--color-primary)',
    },
    '.cm-gutters': {
      backgroundColor: 'var(--color-surface-1)',
      color: 'var(--color-surface-4)',
      borderRight: '1px solid var(--border-color-base)',
      minWidth: '38px',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'var(--color-surface-2)',
      color: 'var(--color-base)',
    },
    '.cm-activeLine': {
      backgroundColor:
        'color-mix(in srgb, var(--color-primary) 7%, transparent)',
    },
    '&.cm-focused': {
      outline: 'none',
    },
    '.cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection':
      {
        backgroundColor:
          'color-mix(in srgb, var(--color-primary) 24%, transparent)',
      },
    '.cm-tooltip.cm-tooltip-autocomplete': {
      backgroundColor: 'var(--color-surface-0)',
      border: '1px solid var(--border-color-base--darker)',
      borderRadius: '8px',
      overflow: 'hidden',
    },
  })
  return isDarkTheme()
    ? [oneDark, base]
    : [syntaxHighlighting(defaultHighlightStyle, { fallback: true }), base]
}

function buildLanguageExtension() {
  if (!cmModules) return []
  if (props.language === 'mysql') {
    const schema = props.sqlSchema ?? {}
    const tables = Object.keys(schema)
    return cmModules.sql({
      dialect: cmModules.MySQL,
      upperCaseKeywords: true,
      schema: tables.length ? schema : undefined,
      defaultTable: tables.length === 1 ? tables[0] : undefined,
    })
  }
  if (props.language === 'python' && cmModules.python) {
    return cmModules.python()
  }
  return []
}

function insertText(text: string) {
  if (!view || props.readonly) return
  const selection = view.state.selection.main
  view.dispatch({
    changes: { from: selection.from, to: selection.to, insert: text },
    selection: { anchor: selection.from + text.length },
  })
  view.focus()
}

function handleFallbackInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLTextAreaElement).value)
}

onMounted(async () => {
  try {
    const [
      viewMod,
      stateMod,
      commandsMod,
      langMod,
      autocompleteMod,
      sqlMod,
      oneDarkMod,
    ] = await Promise.all([
      import('@codemirror/view'),
      import('@codemirror/state'),
      import('@codemirror/commands'),
      import('@codemirror/language'),
      import('@codemirror/autocomplete'),
      import('@codemirror/lang-sql'),
      import('@codemirror/theme-one-dark'),
    ])
    const pythonMod =
      props.language === 'python'
        ? await import('@codemirror/lang-python')
        : null
    if (disposed || !host.value) return

    cmModules = {
      EditorView: viewMod.EditorView,
      EditorState: stateMod.EditorState,
      oneDark: oneDarkMod.oneDark,
      defaultHighlightStyle: langMod.defaultHighlightStyle,
      syntaxHighlighting: langMod.syntaxHighlighting,
      MySQL: sqlMod.MySQL,
      sql: sqlMod.sql,
      python: pythonMod?.python ?? null,
    }
    themeCompartment = new stateMod.Compartment()
    langCompartment = new stateMod.Compartment()
    readOnlyCompartment = new stateMod.Compartment()

    const state = stateMod.EditorState.create({
      doc: props.modelValue,
      extensions: [
        viewMod.lineNumbers(),
        viewMod.highlightActiveLineGutter(),
        viewMod.highlightSpecialChars(),
        commandsMod.history(),
        viewMod.drawSelection(),
        langMod.indentOnInput(),
        langMod.bracketMatching(),
        autocompleteMod.closeBrackets(),
        autocompleteMod.autocompletion({ activateOnTyping: true }),
        viewMod.highlightActiveLine(),
        viewMod.EditorView.lineWrapping,
        viewMod.placeholder(
          props.placeholder ||
            (props.language === 'mysql'
              ? '在此编写 SQL 语句（Ctrl/Cmd + Enter 运行样例）'
              : '在此编写代码（Ctrl/Cmd + Enter 运行样例）'),
        ),
        viewMod.keymap.of([
          {
            key: 'Mod-Enter',
            run: () => {
              if (!props.readonly) emit('run')
              return true
            },
          },
          {
            key: 'Mod-Shift-Enter',
            run: () => {
              if (!props.readonly) emit('submit')
              return true
            },
          },
          commandsMod.indentWithTab,
          ...autocompleteMod.closeBracketsKeymap,
          ...commandsMod.defaultKeymap,
          ...commandsMod.historyKeymap,
          ...autocompleteMod.completionKeymap,
        ]),
        themeCompartment.of(buildThemeExtension()),
        langCompartment.of(buildLanguageExtension()),
        readOnlyCompartment.of(
          stateMod.EditorState.readOnly.of(Boolean(props.readonly)),
        ),
        viewMod.EditorView.updateListener.of((update) => {
          if (update.docChanged && !applyingExternal) {
            emit('update:modelValue', update.state.doc.toString())
          }
        }),
      ],
    })

    view = new viewMod.EditorView({ state, parent: host.value })
    themeObserver = new MutationObserver(() => {
      if (!view || !themeCompartment) return
      view.dispatch({
        effects: themeCompartment.reconfigure(buildThemeExtension()),
      })
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    })
  } catch {
    if (!disposed) loadError.value = '代码编辑器加载失败，已切换为纯文本输入。'
  } finally {
    if (!disposed) {
      loading.value = false
      emit('ready')
    }
  }
})

watch(
  () => props.modelValue,
  (next) => {
    if (!view) return
    const current = view.state.doc.toString()
    if (next === current) return
    applyingExternal = true
    view.dispatch({
      changes: { from: 0, to: current.length, insert: next },
    })
    applyingExternal = false
  },
)

watch(
  [() => props.language, () => props.sqlSchema],
  async () => {
    if (!view || !langCompartment || !cmModules) return
    if (props.language === 'python' && !cmModules.python) {
      const mod = await import('@codemirror/lang-python')
      if (disposed || !view || !langCompartment || !cmModules) return
      cmModules.python = mod.python
    }
    view.dispatch({
      effects: langCompartment.reconfigure(buildLanguageExtension()),
    })
  },
  { deep: true },
)

watch(
  () => props.readonly,
  (readonly) => {
    if (!view || !readOnlyCompartment || !cmModules) return
    view.dispatch({
      effects: readOnlyCompartment.reconfigure(
        cmModules.EditorState.readOnly.of(Boolean(readonly)),
      ),
    })
  },
)

onBeforeUnmount(() => {
  disposed = true
  themeObserver?.disconnect()
  themeObserver = null
  view?.destroy()
  view = null
})
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col bg-(--color-surface-0)">
    <div v-if="loadError" class="flex min-h-0 flex-1 flex-col">
      <div
        class="border-b border-(--border-color-base) bg-(--color-surface-1) px-3 py-1.5 text-xs text-(--color-base--subtle)"
      >
        {{ loadError }}
      </div>
      <textarea
        :value="modelValue"
        :readonly="readonly"
        :placeholder="placeholder"
        spellcheck="false"
        class="min-h-0 flex-1 resize-none bg-transparent p-3 font-mono text-sm leading-relaxed text-(--color-base) outline-none"
        @input="handleFallbackInput"
        @keydown.ctrl.enter.prevent="!readonly && emit('run')"
        @keydown.meta.enter.prevent="!readonly && emit('run')"
      />
    </div>
    <div v-else class="relative min-h-0 flex-1">
      <div
        v-if="loading"
        class="flex h-full items-center justify-center text-xs text-(--color-base--subtle)"
      >
        正在加载编辑器…
      </div>
      <div ref="host" class="h-full w-full" :class="{ hidden: loading }" />
    </div>

    <div
      v-if="!readonly"
      class="flex items-center gap-1 overflow-x-auto border-t border-(--border-color-base) bg-(--color-surface-1) px-2 py-1.5 lg:hidden"
      aria-label="快捷输入栏"
    >
      <button
        v-for="item in shortcuts"
        :key="item.label"
        type="button"
        class="shrink-0 rounded-md border border-(--border-color-base--darker) bg-(--color-surface-0) px-2 py-1 font-mono text-xs text-(--color-base) active:bg-(--color-surface-2)"
        @mousedown.prevent
        @click="insertText(item.insert)"
      >
        {{ item.label }}
      </button>
    </div>
  </div>
</template>
