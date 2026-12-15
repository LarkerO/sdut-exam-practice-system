// Native spacing preserves the text offsets used by selections and annotations.
const nativeSpacing =
  globalThis.CSS?.supports?.('text-autospace', 'normal') ?? false
const han = /\p{Script=Han}/u
// A PID may contain Han characters and ASCII colons. Also preserve IDs in
// error messages, where they don't have a dedicated wrapping element.
// Bound the email prefix so long unbroken strings cannot trigger quadratic scans.
const protectedText =
  /(sdut:[^\s，。！？；、]+|(?:https?:\/\/|www\.)[^\s，。！？；、“”《》]+|[\w.+-]{1,64}@[\w.-]+\.\w+|`[^`\n]+`|\$[^$\n]+\$)/gi
const fullWidthPunctuation = /[，。；：？！、]/
const punctuation: Record<string, string> = {
  ',': '，',
  ':': '：',
  ';': '；',
  '?': '？',
  '!': '！',
  '.': '。',
}
const products: Record<string, string> = {
  github: 'GitHub',
  ios: 'iOS',
  iphone: 'iPhone',
  android: 'Android',
  chrome: 'Chrome',
  safari: 'Safari',
  javascript: 'JavaScript',
}

function formatInterface(text: string) {
  return text
    .replace(/[０-９]/g, (digit) =>
      String.fromCharCode(digit.charCodeAt(0) - 0xfee0),
    )
    .replace(
      /(^|[^\w./@-])(github|ios|iphone|android|chrome|safari|javascript)(?![\w/-]|\.\w)/gi,
      (_, prefix, name) => prefix + products[name.toLowerCase()],
    )
    .replace(
      /(\d) +(?=(?:%|°|[KMGT]B\b|[KMGT]bps\b|MHz\b|GHz\b|ms\b|px\b))/g,
      '$1',
    )
    .replace(
      /(\p{Script=Han})([,;:!?]|[.](?![.\w]))/gu,
      (_, before, mark) => before + punctuation[mark],
    )
    .replace(/[,;:!?](?= *\p{Script=Han})/gu, (mark) => punctuation[mark])
    .replace(/ +/g, (spaces, index, value) =>
      fullWidthPunctuation.test(value[index - 1]) ||
      fullWidthPunctuation.test(value[index + spaces.length])
        ? ''
        : spaces,
    )
    .replace(/[!！]{2,}/g, (marks) => (marks.includes('！') ? '！' : marks))
    .replace(/[?？]{2,}/g, (marks) => (marks.includes('？') ? '？' : marks))
}

function formatText(text: string, question: boolean, native: boolean) {
  if (!han.test(text)) return text
  if (question && native && !/[ %°]/.test(text)) return text
  return text
    .split(protectedText)
    .map((part, index) => {
      if (index % 2 || !han.test(part)) return part
      // Keep exam spelling, punctuation, literal blanks and scientific notation.
      let value = question
        ? part
            .replace(/([\p{Script=Han}a-zA-Z0-9]) ([，。；：？！、])/gu, '$1$2')
            .replace(/([，。；：？！、]) (?=[\p{Script=Han}a-zA-Z0-9])/gu, '$1')
        : formatInterface(part)
      value = value.replace(/(\d[%°])(?=\p{Script=Han})/gu, '$1 ')
      if (!native) {
        value = value
          .replace(/(\p{Script=Han})(?=[a-zA-Z0-9])/gu, '$1 ')
          .replace(/([a-zA-Z0-9])(?=\p{Script=Han})/gu, '$1 ')
      }
      return value
    })
    .join('')
}

const preserve = [
  'script',
  'style',
  'noscript',
  'svg',
  'math',
  '.katex',
  'code',
  'pre',
  'samp',
  'kbd',
  'input',
  'textarea',
  'select',
  '[contenteditable]',
  '.material-icons',
  '.question-render-info__id',
  '.question-tools-info__pid',
  '.question-pid',
  '.result-pid',
  '.annotated-text',
  '.admin-table tbody',
  '.container-panel-profile__greeting',
  '.container-panel-profile__account',
  '.page-advanced-user__name',
  '.page-advanced-basic__wrapper',
  '[data-typography="preserve"]',
  '[data-typography="off"]',
].join(',')
const questionContent = [
  '.question-content',
  '.question-option-content',
  '.question-sub-option__content',
  '.question-answer-infos',
  '.result-content',
  '.bank-markdown',
  '[data-typography="question"]',
].join(',')

// Both legacy HTML and imported Markdown arrive as rendered nodes. Never
// reserialize HTML or replace elements with Vue refs and event handlers.
function typeset(node: Node, question: boolean) {
  if (node instanceof Text) {
    const formatted = formatText(node.data, question, nativeSpacing)
    if (formatted !== node.data) node.data = formatted
  } else if (node instanceof HTMLElement && !node.matches(preserve)) {
    const inQuestion = question || node.matches(questionContent)
    for (const child of node.childNodes) typeset(child, inQuestion)
  }
}

export function installTypography() {
  document.title = formatText(document.title, false, false)
  // Observe before mount so teleported dialogs and toasts are covered too.
  // Only visit new subtrees and changed text, ignoring attribute and removal churn.
  const observer = new MutationObserver((records) => {
    const pending = new Set<Node>()
    for (const record of records) {
      if (record.type === 'characterData') pending.add(record.target)
      else for (const node of record.addedNodes) pending.add(node)
    }
    for (const node of pending) {
      if (!(node instanceof Text || node instanceof HTMLElement)) continue
      const parent = node.parentElement
      if (!parent || !node.isConnected || parent.closest(preserve)) continue
      let ancestor: Element | null = parent
      while (ancestor && !pending.has(ancestor))
        ancestor = ancestor.parentElement
      if (!ancestor) typeset(node, !!parent.closest(questionContent))
    }
    // The synchronous pass above only writes Text.data.
    observer.takeRecords()
  })
  observer.observe(document.body, {
    childList: true,
    characterData: true,
    subtree: true,
  })
  return () => observer.disconnect()
}
