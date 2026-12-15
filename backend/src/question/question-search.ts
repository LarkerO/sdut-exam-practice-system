import { escape, unescape } from 'lodash';
import type { Question } from '../database/entities/question.entity';

interface Option {
  xx?: string;
  txt?: string;
}

interface SearchField {
  label: string;
  text: string;
  key: string;
}

export interface SearchDocument extends Pick<
  Question,
  'pid' | 'course' | 'subject' | 'type'
> {
  fields: SearchField[];
}

function plainText(html: string) {
  // Decode after removing markup so escaped code such as &lt;div&gt; stays searchable.
  return unescape(
    html
      .replace(/<\/?(?:br|p|li|div|tr|td|th|h[1-6])\b[^>]*>/gi, ' ')
      .replace(/<\/?[a-zA-Z][^<>]*>/g, '')
      .replace(/&(?:nbsp|ensp|emsp|thinsp);/gi, ' ')
      .replace(/&apos;/g, "'")
      .replace(/&#(x[\da-f]+|\d+);/gi, (entity, digits: string) => {
        const point = /^x/i.test(digits)
          ? parseInt(digits.slice(1), 16)
          : Number(digits);
        return point <= 0x10ffff ? String.fromCodePoint(point) : entity;
      }),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

// Only fold display differences. Keep operators, accents, subscripts and powers distinct.
export function searchKey(text: string) {
  return text
    .replace(/[\s\u200b\u2060]/gu, '')
    .replace(/[！-～]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/。/g, '.')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .toLowerCase();
}

export function indexQuestion(question: Question): SearchDocument {
  const { pid, course, subject, type } = question;
  const fields: SearchField[] = [];
  function add(label: string, html?: string) {
    if (typeof html !== 'string') return;
    const text = plainText(html);
    const key = searchKey(text);
    if (key) fields.push({ label, text, key });
  }
  function options(list: Option[], prefix = '') {
    if (Array.isArray(list)) {
      for (const option of list)
        add(prefix + (option?.xx || '选项'), option?.txt);
    }
  }
  add('', question.content);
  options(question.options);
  if (Array.isArray(question.sub_options)) {
    question.sub_options.forEach((sub, index) => {
      const label = '小题 ' + (index + 1);
      add(label, sub?.tg);
      options(sub?.list, label + ' 选项');
    });
  }
  return { pid, course, subject, type, fields };
}

function highlight(field: SearchField, term: string) {
  // Map folded UTF-16 positions back only for the current page, never store
  // character offsets for the entire bank.
  const offsets: number[] = [];
  const ends: number[] = [];
  let position = 0;
  for (const char of field.text) {
    const length = searchKey(char).length;
    for (let i = 0; i < length; i++) {
      offsets.push(position);
      ends.push(position + char.length);
    }
    position += char.length;
  }
  const hit = field.key.indexOf(term);
  const start = offsets[hit];
  const end = ends[hit + term.length - 1];
  const left = Math.max(0, start - 50);
  const right = end + 50;
  return (
    (field.label ? escape(field.label) + '：' : '') +
    (left ? '…' : '') +
    escape(field.text.slice(left, start)) +
    '<mark>' +
    escape(field.text.slice(start, end)) +
    '</mark>' +
    escape(field.text.slice(end, right)) +
    (right < field.text.length ? '…' : '')
  );
}

export function searchBank(
  documents: SearchDocument[],
  keyword: string,
  course: number,
  subject: number,
  type: number,
  page: number,
  pageSize: number,
) {
  const term = searchKey(keyword);
  const matches = documents.filter(
    (doc) =>
      (course === -1 || doc.course === course) &&
      (subject === -1 || doc.subject === subject) &&
      (type === -1 || doc.type === type) &&
      term &&
      doc.fields.some((field) => field.key.includes(term)),
  );
  const offset = (page - 1) * pageSize;
  const questions = matches
    .slice(offset, offset + pageSize)
    .map(({ fields, ...meta }) => ({
      ...meta,
      content_summary: highlight(
        fields.find((field) => field.key.includes(term))!,
        term,
      ),
    }));
  return { questions, total: matches.length, page, page_size: pageSize };
}
