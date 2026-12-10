import { PDFDocument, PDFName, PDFString, StandardFonts, rgb } from 'pdf-lib'
import {
  inventoryIntroduction,
  calendarDay,
  sharingItems,
  type InformationSnapshot,
} from './personal-information'

// Render Chinese with the browser's installed fonts. Embed each table row at
// 2x resolution, keeping pagination predictable without fetching a remote font.
// Link annotations are native PDF URI links and remain clickable after saving.
export async function createPersonalInformationPdf(
  snapshot: InformationSnapshot,
) {
  await document.fonts.ready
  const pdf = await PDFDocument.create()
  pdf.setTitle('磨磨刷题系统个人信息清单')
  pdf.setCreationDate(new Date(snapshot.generatedAt))
  let page = pdf.addPage([595.28, 841.89])
  let cursor = 800
  const width = 515
  const font = '"Microsoft YaHei", "PingFang SC", sans-serif'
  const linkColor = '#087f9b'
  function wrap(
    context: CanvasRenderingContext2D,
    value: string,
    limit: number,
  ) {
    const lines: string[] = []
    let line = ''
    for (const char of value) {
      if (
        char === '\n' ||
        (line && context.measureText(line + char).width > limit)
      ) {
        lines.push(line)
        line = char === '\n' ? '' : char
      } else line += char
    }
    lines.push(line)
    return lines
  }
  function reserveRows(title: string, rows: string[][], section?: string) {
    const context = document.createElement('canvas').getContext('2d')
    if (!context) throw new Error('当前浏览器无法生成 PDF')
    context.font = `28px ${font}`
    let height = (wrap(context, title, 990).length * 42 + 28) / 2
    if (section) height += (wrap(context, section, 990).length * 42 + 28) / 2
    context.font = `22px ${font}`
    for (const [label, value] of rows)
      height +=
        (Math.max(
          wrap(context, label, 173).length,
          wrap(context, value, 785).length,
        ) *
          34 +
          28) /
        2
    if (height <= 758 && cursor - height < 42) {
      page = pdf.addPage([595.28, 841.89])
      cursor = 800
    }
  }
  async function row(
    label: string,
    value = '',
    href?: string,
    heading = false,
  ) {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')
    if (!context) throw new Error('当前浏览器无法生成 PDF')
    const logicalWidth = 1030
    const split = value ? 205 : 0
    context.font = `${heading ? 28 : 22}px ${font}`
    const left = value ? wrap(context, label, split - 32) : []
    const lines = wrap(context, value || label, logicalWidth - split - 40)
    const lineHeight = heading ? 42 : 34
    const height = Math.max(lines.length, left.length) * lineHeight + 28
    canvas.width = logicalWidth * 2
    canvas.height = height * 2
    context.scale(2, 2)
    context.fillStyle = heading ? '#edf3f6' : '#ffffff'
    context.fillRect(0, 0, logicalWidth, height)
    context.strokeStyle = '#d8e1e7'
    context.strokeRect(0.5, 0.5, logicalWidth - 1, height - 1)
    if (split) {
      context.beginPath()
      context.moveTo(split, 0)
      context.lineTo(split, height)
      context.stroke()
    }
    context.font = `${heading ? 28 : 22}px ${font}`
    context.textBaseline = 'top'
    context.fillStyle = '#485c6c'
    left.forEach((line, index) =>
      context.fillText(line, 16, 14 + index * lineHeight),
    )
    context.fillStyle = href ? linkColor : '#243746'
    lines.forEach((line, index) =>
      context.fillText(line, split + 20, 14 + index * lineHeight),
    )
    const image = await pdf.embedPng(canvas.toDataURL('image/png'))
    const pdfHeight = height / 2
    if (cursor - pdfHeight < 42) {
      page = pdf.addPage([595.28, 841.89])
      cursor = 800
    }
    page.drawImage(image, {
      x: 40,
      y: cursor - pdfHeight,
      width,
      height: pdfHeight,
    })
    if (href) {
      const annotation = pdf.context.register(
        pdf.context.obj({
          Type: 'Annot',
          Subtype: 'Link',
          Rect: [40 + split / 2, cursor - pdfHeight, 40 + width, cursor],
          Border: [0, 0, 0],
          A: {
            Type: 'Action',
            S: 'URI',
            URI: PDFString.of(new URL(href, location.origin).href),
          },
        }),
      )
      page.node.addAnnot(annotation)
    }
    cursor -= pdfHeight
  }
  await row('磨磨刷题系统个人信息清单', '', undefined, true)
  await row(inventoryIntroduction)
  await row(`个人信息收集更新时间：${calendarDay(snapshot.generatedAt)}`)
  await row(snapshot.cloudStatus)
  await row(
    '统计说明：本机与云端分别统计，不能相加作为操作次数。新版本记录成功新增或变更的记录次数（阅读为保存次数、分析为 SDK 初始化次数），不统计查看、忽略的重复同步及删除。历史次数未知；清单仅覆盖当前账号和当前浏览器，不展示安全凭据。链接需登录对应账号查看。',
  )
  await row('已收集个人信息清单', '', undefined, true)
  let module = ''
  for (const item of snapshot.items) {
    const rows = [
      ['使用目的', item.purpose],
      ['使用场景', item.scenario],
      ['收集次数', item.count],
      ['收集内容', item.content],
      ['最近收集时间', item.lastCollected],
    ]
    reserveRows(
      `分类：${item.name}`,
      rows,
      module !== item.module ? item.module : undefined,
    )
    if (module !== item.module) {
      module = item.module
      await row(module, '', undefined, true)
    }
    await row(`分类：${item.name}`, '', undefined, true)
    for (const [label, value] of rows) {
      await row(label, value, label === '收集内容' ? item.href : undefined)
    }
  }
  for (const [index, item] of sharingItems.entries()) {
    const rows = [
      ['第三方主体名称', item.entity],
      ['共享类型', item.type],
      ['共享信息', item.information],
      ['使用目的', item.purpose],
      ['使用场景', item.scenario],
      ['共享方式', item.method],
      ['涉及权限', item.permissions],
      ['第三方个人信息处理规则', item.rules],
    ]
    reserveRows(
      item.name,
      rows,
      index === 0 ? '第三方共享个人信息清单' : undefined,
    )
    if (index === 0) await row('第三方共享个人信息清单', '', undefined, true)
    await row(item.name, '', undefined, true)
    for (const [label, value] of rows) {
      await row(
        label,
        value,
        label === '第三方个人信息处理规则' ? item.rules : undefined,
      )
    }
  }
  await row(
    `生成时间：${new Date(snapshot.generatedAt).toLocaleString('zh-CN', { hour12: false })}（${Intl.DateTimeFormat().resolvedOptions().timeZone}）`,
  )
  const footerFont = await pdf.embedFont(StandardFonts.Helvetica)
  pdf.getPages().forEach((item, index, pages) =>
    item.drawText(`${index + 1} / ${pages.length}`, {
      x: 280,
      y: 22,
      size: 9,
      font: footerFont,
      color: rgb(0.3, 0.36, 0.42),
    }),
  )
  pdf.catalog.set(PDFName.of('Lang'), PDFString.of('zh-CN'))
  return new Blob([new Uint8Array(await pdf.save())], {
    type: 'application/pdf',
  })
}
