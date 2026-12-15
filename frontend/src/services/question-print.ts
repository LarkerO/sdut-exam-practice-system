import qrcode from 'qrcode-generator'
import mathCss from 'katex/dist/katex.min.css?inline'
import printCss from './question-print.css?inline'

interface Option {
  id: string | number
  xx: string
  txt: string
}
export interface PrintQuestion {
  type: number
  content: string
  options?: Option[]
  sub_options?: { tg: string; list: Option[] }[]
  answer?: string[] | string[][]
  explanation?: string
  method?: string
  pitfall?: string
  solution_code?: string
}

interface PrintSettings {
  practiceUrl: string
  viewUrl: string
  title: string
  includeAnswers: boolean
  includeExplanations: boolean
  typeLabel: (type: number) => string | undefined
}

function append(parent: HTMLElement, tag: string, text = '', className = '') {
  const node = parent.ownerDocument.createElement(tag)
  node.className = className
  node.textContent = text
  parent.append(node)
  return node
}

// Preserve the importer's Markdown and KaTeX markup, including SVG and formula metrics.
function richText(parent: HTMLElement, html: string) {
  const template = parent.ownerDocument.createElement('template')
  template.innerHTML = html
  template.content
    .querySelectorAll('script,style,link,base,meta,iframe,object,embed,form')
    .forEach((node) => node.remove())
  for (const image of template.content.querySelectorAll('img')) {
    image.loading = 'eager'
    image.referrerPolicy = 'no-referrer'
  }
  parent.append(template.content)
}

function heading(
  parent: HTMLElement,
  title: string,
  url: string,
  caption: string,
) {
  const header = append(parent, 'header')
  const qr = qrcode(0, 'M')
  qr.addData(url)
  qr.make()
  header.innerHTML = qr.createSvgTag(2, 8)
  const text = append(header, 'div')
  append(text, 'h1', title)
  append(text, 'small', caption)
  parent.prepend(header)
}

function options(parent: HTMLElement, items: Option[] = []) {
  if (!items.length) return
  const list = append(parent, 'div', '', 'choices')
  for (const item of items) {
    const row = append(list, 'div', '', 'option')
    append(row, 'b', item.xx + '.')
    richText(append(row, 'div'), item.txt)
  }
  if (
    [...list.children].every(
      (row) =>
        row.textContent!.trim().length <= 11 &&
        !row.querySelector('img,table,pre,br,.katex-display,p + p'),
    )
  )
    list.classList.add('pairs')
}

function answerText(q: PrintQuestion) {
  const answer = q.answer ?? []
  if (q.type === 2) {
    // Older banks label the two choices A/B, but the printed sheet uses T/F.
    const id = answer.flat()[0]
    const option = q.options?.find((item) => String(item.id) === String(id))
    if (option?.txt === '对' || option?.txt === '正确') return 'T'
    if (option?.txt === '错' || option?.txt === '错误') return 'F'
    return option?.xx === 'T' || option?.xx === 'F' ? option.xx : ''
  }
  const labels = (ids: string[], items: Option[] = []) =>
    ids
      .map(
        (id) =>
          items.find((item) => String(item.id) === String(id))?.xx || '待核对',
      )
      .join('、')
  if (q.type === 8)
    return q.sub_options
      ?.map((sub, i) => {
        const ids = answer[i]
        return (
          '（' +
          (i + 1) +
          '）' +
          (labels(Array.isArray(ids) ? ids : [ids], sub.list) || '待核对')
        )
      })
      .join(' ')
  if (q.type === 3 || q.type === 4)
    return answer.flat().join(' / ') || q.solution_code
  return labels(answer.flat(), q.options ?? [])
}

function renderSheet(
  doc: Document,
  questions: PrintQuestion[],
  settings: PrintSettings,
) {
  doc.title = settings.title
  append(doc.body, 'div', '', 'frame')
  const sheet = append(doc.body, 'section')
  heading(
    sheet,
    settings.title,
    settings.practiceUrl,
    '共 ' + questions.length + ' 题 · 扫码刷题',
  )
  const answers = doc.createElement('section')
  questions.forEach((q, i) => {
    const number = String(i + 1).padStart(2, '0')
    const item = append(sheet, 'article')
    append(item, 'strong', number)
    append(item, 'span', settings.typeLabel(q.type) || '', 'type')
    richText(item, q.content)
    if (q.type === 2) {
      const row = append(item, 'div', '', 'pairs')
      for (const [label, text] of [
        ['T.', '对'],
        ['F.', '错'],
      ]) {
        const cell = append(row, 'div', '', 'option')
        append(cell, 'b', label)
        append(cell, 'div', text)
      }
    } else if (q.type === 8) {
      for (const [index, sub] of (q.sub_options ?? []).entries()) {
        const group = append(item, 'div', '', 'group')
        append(group, 'b', '（' + (index + 1) + '）')
        richText(group, sub.tg)
        options(group, sub.list ?? [])
      }
    } else options(item, q.options ?? [])

    const result = doc.createElement('article')
    const answer = settings.includeAnswers ? answerText(q) : ''
    const hasReference =
      settings.includeExplanations &&
      q.explanation?.startsWith('<div class="bank-markdown"><h4>参考答案</h4>')
    if (settings.includeAnswers && !hasReference)
      append(result, 'div', answer || '待核对', 'plain')
    if (settings.includeExplanations) {
      if (q.explanation?.startsWith('<div class="bank-markdown">'))
        richText(result, q.explanation)
      else if (q.explanation) append(result, 'div', q.explanation, 'plain')
      for (const [label, value] of [
        ['做题方法', q.method],
        ['易错点', q.pitfall],
        ['参考解答', q.solution_code],
      ]) {
        if (!value || value === answer) continue
        append(result, 'h4', label)
        append(result, 'div', value, 'plain')
      }
    }
    if (result.childElementCount) {
      result.prepend(append(result, 'strong', number))
      if (
        answer &&
        answer.length <= 9 &&
        result.childElementCount === 2 &&
        !hasReference
      ) {
        const last = answers.lastElementChild
        const pair =
          last?.classList.contains('pairs') && last.childElementCount === 1
            ? last
            : append(answers, 'div', '', 'pairs')
        pair.append(result)
      } else answers.append(result)
    }
  })
  if (answers.childElementCount) {
    const title = settings.includeAnswers
      ? settings.includeExplanations
        ? '答案与解析'
        : '参考答案'
      : '题目解析'
    heading(answers, title, settings.viewUrl, '扫码看题')
    doc.body.append(answers)
  }
}

export async function printQuestions(
  questions: PrintQuestion[],
  settings: PrintSettings,
  signal: AbortSignal,
) {
  const frame = document.createElement('iframe')
  frame.setAttribute('sandbox', 'allow-same-origin allow-modals')
  frame.setAttribute('aria-hidden', 'true')
  frame.style.cssText =
    'position:fixed;left:-220mm;top:0;width:188mm;height:271mm;border:none'
  document.body.append(frame)
  const cleanup = () => {
    frame.remove()
    signal.removeEventListener('abort', cleanup)
  }
  signal.addEventListener('abort', cleanup)
  try {
    const win = frame.contentWindow!
    const doc = win.document
    doc.documentElement.lang = 'zh-CN'
    for (const font of document.querySelectorAll('style[data-study-font]'))
      doc.head.append(font.cloneNode(true))
    const style = doc.createElement('style')
    style.textContent = mathCss + '\n' + printCss
    doc.head.append(style)
    const theme = getComputedStyle(document.body)
    doc.body.style.fontFamily = theme.fontFamily
    doc.body.style.setProperty(
      '--accent',
      theme.getPropertyValue('--color-primary'),
    )
    renderSheet(doc, questions, settings)
    await Promise.all(
      Array.from(doc.images, (image) =>
        image.decode().catch(() => image.replaceWith('［图片加载失败］')),
      ),
    )
    if (signal.aborted) return
    doc.body.getBoundingClientRect()
    await doc.fonts.ready
    if (signal.aborted) return
    const oversized: [HTMLElement, number][] = []
    for (const math of doc.querySelectorAll<HTMLElement>('.katex')) {
      const width =
        math.parentElement!.clientWidth || math.closest('article')!.clientWidth
      if (width && math.scrollWidth > width)
        oversized.push([math, width / math.scrollWidth])
    }
    for (const [math, scale] of oversized) math.style.zoom = String(scale)
    win.addEventListener('afterprint', cleanup, { once: true })
    win.print()
  } catch (error) {
    cleanup()
    throw error
  }
}
