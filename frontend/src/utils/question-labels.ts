const collator = new Intl.Collator('zh-CN', { numeric: true })
const roman = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII',
]
// These banks omit chapter numbers from their knowledge labels.
const topics = [
  '物质的聚集状态',
  '化学反应的一般原理',
  '物质结构基础',
  '溶液中的化学平衡',
  '定量分析基础',
  '行列式',
  '矩阵运算',
  '向量组',
  '线性方程组',
  '特征值与相似',
  '二次型',
  '线代综合',
  '计算与计算机',
  '信息与计算机基础',
  '计算思维',
  '算法',
  '程序设计',
  'Python 程序设计',
  '数据思维',
  '数据库与 SQL',
  '人工智能基础',
  '智能感知',
  '知识表示与知识图谱',
  '自然语言处理',
  '计算机视觉',
  '机器学习',
  '深度学习',
  '大数据与云计算',
  'AI 应用与伦理',
  '其他',
]

function chapterNumber(value: string) {
  if (/^\d+$/.test(value)) return Number(value)
  const digits = '零一二三四五六七八九'
  const [tens, ones] = value.split('十')
  if (ones === undefined) return digits.indexOf(tens)
  return (tens ? digits.indexOf(tens) : 1) * 10 + digits.indexOf(ones)
}

function order(label: string) {
  const text = label
    .normalize('NFKC')
    .replace(/^.*·\s*/, '')
    .trim()
  if (text.startsWith('绪论')) return 0
  const chapter = text.match(/^第(\d+|[一二三四五六七八九十]+)章/)
  if (chapter) return chapterNumber(chapter[1])
  const topic = topics.indexOf(text)
  if (topic >= 0) return 100 + topic
  if (text.startsWith('期中')) return 200
  if (text.startsWith('期末')) return 201
  const review = text.match(/^综合复习题\s*([IVX]+|\d+)/i)
  if (review)
    return (
      300 + (Number(review[1]) || roman.indexOf(review[1].toUpperCase()) + 1)
    )
  return 400
}

// Sort only distinct display labels. Keep the original strings as filter values.
export function questionLabels(values: (string | null | undefined)[]) {
  return [
    ...new Set(values.filter((value): value is string => Boolean(value))),
  ].sort((a, b) => order(a) - order(b) || collator.compare(a, b))
}
