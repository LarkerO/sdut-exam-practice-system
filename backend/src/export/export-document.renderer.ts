import type { Question } from '../database/entities/question.entity';
import type { ExportDocumentJob, ExportOption } from './export.types';
import {
  Document,
  Paragraph,
  TextRun,
  ImageRun,
  Packer,
  HeadingLevel,
  AlignmentType,
} from 'docx';
import axios from 'axios';
import * as sharp from 'sharp';

export class ExportDocumentRenderer {
  /**
   * 从HTML文本中提取图片URL
   * @param text HTML文本
   * @returns 图片URL数组
   */
  private extractImagesFromHtml(text: string): string[] {
    const imgRegex = /<img[^>]+src="([^"]+)"[^>]*>/gi;
    const urls: string[] = [];
    let match;

    while ((match = imgRegex.exec(text)) !== null) {
      urls.push(match[1]);
    }

    return urls;
  }

  /**
   * 下载图片并返回Buffer
   * @param url 图片URL
   * @returns 图片Buffer
   */
  private async downloadImage(url: string): Promise<Buffer> {
    try {
      const response = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 15000,
        maxContentLength: 10 * 1024 * 1024,
      });
      return Buffer.from(response.data);
    } catch (error) {
      throw new Error(`无法下载图片: ${url}`);
    }
  }

  /**
   * 获取图片类型
   * @param url 图片URL
   * @returns 图片类型("jpg", "png", "gif", "bmp")
   */
  private getImageType(url: string): 'jpg' | 'png' | 'gif' | 'bmp' {
    // 从URL中提取文件扩展名
    const extension = url.split('.').pop()?.toLowerCase() || '';

    switch (extension) {
      case 'jpg':
      case 'jpeg':
        return 'jpg';
      case 'png':
        return 'png';
      case 'gif':
        return 'gif';
      case 'bmp':
        return 'bmp';
      // 将SVG转换为PNG或JPG处理
      case 'svg':
        return 'png'; // 转换为PNG
      default:
        return 'jpg'; // 默认类型
    }
  }

  /**
   * 格式化问题文本，移除HTML标签并转换HTML实体
   * @param text HTML文本
   * @returns 纯文本
   */
  private stripHtml(text: string): string {
    if (typeof window === 'undefined') {
      // 在Node.js环境中
      // 先替换常见的HTML实体
      const entityMap: Record<string, string> = {
        '&nbsp;': ' ',
        '&ensp;': ' ',
        '&emsp;': ' ',
        '&amp;': '&',
        '&lt;': '<',
        '&gt;': '>',
        '&quot;': '"',
        '&apos;': "'",
        '&ldquo;': '"',
        '&rdquo;': '"',
        '&lsquo;': `'`,
        '&rsquo;': `'`,
        '&mdash;': '—',
        '&ndash;': '–',
        '&hellip;': '…',
      };

      // 替换所有已知的HTML实体
      let result = text
        .replace(/<br\s*\/?\s*>/gi, '\n')
        .replace(/<\/(p|div|pre|h[1-6])>/gi, '\n')
        .replace(/<[^>]+(>|$)/g, '');
      for (const [entity, char] of Object.entries(entityMap)) {
        result = result.replace(new RegExp(entity, 'g'), char);
      }

      // 处理数字HTML实体 (如 &#160;)
      result = result.replace(/&#(\d+);/g, (match, dec) => {
        return String.fromCharCode(parseInt(dec, 10));
      });

      return result;
    } else {
      // 在浏览器环境中可以使用DOM API
      const doc = new DOMParser().parseFromString(text, 'text/html');
      return doc.body.textContent || '';
    }
  }

  /**
   * 格式化选项
   * @param options 选项数组
   * @param questionType 题目类型
   * @param subOptions 子选项数组（用于阅读理解题）
   * @returns 格式化后的选项字符串和图片URL
   */
  private formatOptions(
    options: ExportOption[],
    questionType: number,
    subOptions?: ExportOption[],
  ): { text: string; imageUrls: Map<string, string> } {
    // 判断题特殊处理
    if (questionType === 2) {
      // 根据前端代码，type=2为判断题
      return { text: 'T. 对     F. 错', imageUrls: new Map() };
    }

    // 阅读理解题特殊处理
    if (questionType === 8 && subOptions && subOptions.length > 0) {
      let formattedText = '';
      const imageUrlsMap = new Map<string, string>();

      subOptions.forEach((subOption, subIndex) => {
        // 添加题干
        if (subOption.tg) {
          formattedText += `(${subIndex + 1}) ${this.stripHtml(subOption.tg)}\n`;
        }

        // 添加选项
        if (subOption.list && Array.isArray(subOption.list)) {
          subOption.list.forEach((option) => {
            const label = option.xx || '';
            const text = this.stripHtml(option.txt || '');
            formattedText += `   ${label}. ${text}\n`; // 添加换行使每个选项独占一行

            // 提取选项中的图片
            const imageUrls = this.extractImagesFromHtml(option.txt || '');
            if (imageUrls.length > 0) {
              imageUrls.forEach((url) => {
                imageUrlsMap.set(url, `(${subIndex + 1})${label}`);
              });
            }
          });

          formattedText += '\n'; // 子题目之间添加额外空行
        }
      });

      return { text: formattedText.trim(), imageUrls: imageUrlsMap };
    }

    // 普通选择题处理
    if (!options || !Array.isArray(options) || options.length === 0) {
      return { text: '', imageUrls: new Map() };
    }

    let formattedText = '';
    const imageUrlsMap = new Map<string, string>();

    options.forEach((option) => {
      const label = option.xx || '';
      const text = this.stripHtml(option.txt || '');
      formattedText += `${label}. ${text}\n`; // 每个选项单独成行

      // 提取选项中的图片
      const imageUrls = this.extractImagesFromHtml(option.txt || '');
      if (imageUrls.length > 0) {
        imageUrls.forEach((url) => {
          imageUrlsMap.set(url, label);
        });
      }
    });

    return { text: formattedText.trim(), imageUrls: imageUrlsMap };
  }

  /**
   * 获取正确答案标签
   * @param question 问题实体
   * @param options 选项数组
   * @returns 正确答案字符串
   */
  private getCorrectAnswerLabel(
    question: Question,
    options: ExportOption[],
  ): string {
    if (question.type === 3 || question.type === 4) {
      return (
        (question.answer as string[]).join(' / ') ||
        question.solution_code ||
        ''
      );
    }
    if (!question.answer) return '';

    // 判断题特殊处理
    if (question.type === 2) {
      // 判断题
      const answerId = Array.isArray(question.answer)
        ? Array.isArray(question.answer[0])
          ? question.answer[0][0]
          : question.answer[0]
        : question.answer;

      if (answerId === undefined || answerId === null) return '';
      // 查找对应选项
      const option = options.find(
        (opt) => opt.id.toString() === answerId.toString(),
      );
      // 根据选项内容确定是T还是F
      return option && option.txt === '对' ? 'T' : 'F';
    }

    // 阅读理解题特殊处理
    if (
      question.type === 8 &&
      Array.isArray(question.answer) &&
      Array.isArray(question.answer[0])
    ) {
      // 获取子题目答案
      let answerText = '';
      const subOptions = question.sub_options || [];

      question.answer.forEach((subAnswer, index) => {
        const subOptionLabels = [];
        if (Array.isArray(subAnswer)) {
          // 处理每个子题目的答案
          const currentSubOptions = subOptions[index]?.list || [];

          subAnswer.forEach((id) => {
            const option = currentSubOptions.find(
              (opt) => opt.id.toString() === id.toString(),
            );
            if (option && option.xx) {
              subOptionLabels.push(option.xx);
            }
          });
        }

        if (subOptionLabels.length > 0) {
          answerText += `(${index + 1})${subOptionLabels.join(',')} `;
        }
      });

      return answerText.trim();
    }

    // 处理普通选择题
    if (!options || options.length === 0) return '';

    const answerIds = Array.isArray(question.answer)
      ? Array.isArray(question.answer[0])
        ? question.answer[0]
        : question.answer
      : [question.answer];

    const answerLabels = answerIds.map((id) => {
      const option = options.find((opt) => opt.id.toString() === id.toString());
      return option ? option.xx : '';
    });

    return answerLabels.join(', ');
  }

  async render(job: ExportDocumentJob): Promise<Buffer> {
    const doc = new Document({
      sections: [
        {
          properties: {},
          children: await this.generateWordContent(job.questions, job),
        },
      ],
    });
    return Packer.toBuffer(doc);
  }

  /**
   * 创建图片Run对象，保持图片原始宽高比
   * @param imageBuffer 图片数据
   * @param url 图片URL (用于获取类型)
   * @param maxWidth 最大宽度
   * @returns ImageRun对象
   */
  private async createImageRun(
    imageBuffer: Buffer,
    url: string,
    maxWidth: number,
  ): Promise<ImageRun> {
    try {
      // 使用sharp获取图片信息
      const metadata = await sharp(imageBuffer).metadata();
      const originalWidth = metadata.width || 800;
      const originalHeight = metadata.height || 600;

      // 计算保持原始宽高比的高度
      const scale = Math.min(1, maxWidth / originalWidth, 600 / originalHeight);
      const scaledWidth = Math.round(originalWidth * scale);
      const scaledHeight = Math.round(originalHeight * scale);

      const options = {
        data: imageBuffer,
        transformation: {
          width: scaledWidth,
          height: scaledHeight,
        },
        type: this.getImageType(url),
      };

      return new ImageRun(options);
    } catch (error) {
      // 如果处理失败，使用默认宽高比
      return new ImageRun({
        data: imageBuffer,
        transformation: {
          width: maxWidth,
          height: Math.round(maxWidth * 0.75), // 默认4:3比例
        },
        type: this.getImageType(url),
      });
    }
  }

  /**
   * 生成Word文档内容
   * @param questions 问题实体数组
   * @returns 段落对象数组
   */
  private async generateWordContent(
    questions: Question[],
    settings: ExportDocumentJob,
  ): Promise<Paragraph[]> {
    const content: Paragraph[] = [];

    // 添加标题
    content.push(
      new Paragraph({
        text: '导出题目',
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
      }),
      new Paragraph({}), // 空段落用于间距
    );

    // 处理每个问题
    for (let index = 0; index < questions.length; index++) {
      const question = questions[index];
      const questionNumber = index + 1;

      // 处理题目文本和图片
      const questionText = this.stripHtml(question.content || '');
      const questionImages = this.extractImagesFromHtml(question.content);

      // 添加题目文本
      content.push(
        new Paragraph({
          text: `${questionNumber}.[${this.renderQuestionType(question.type)}] ${questionText}`,
        }),
      );

      // 添加题目中的图片
      if (questionImages.length > 0) {
        for (const imageUrl of questionImages) {
          try {
            const imageBuffer = await this.downloadImage(imageUrl);

            content.push(
              new Paragraph({
                children: [
                  // 现在是异步方法
                  await this.createImageRun(imageBuffer, imageUrl, 450),
                ],
                alignment: AlignmentType.CENTER,
              }),
            );
          } catch (error) {
            // 如果图片下载失败，添加一个说明
            content.push(
              new Paragraph({
                text: `[无法加载图片: ${imageUrl}]`,
                alignment: AlignmentType.CENTER,
              }),
            );
          }
        }
      }

      // 处理选项
      const options = question.options as ExportOption[];
      const subOptions = question.sub_options as ExportOption[];

      // 根据题目类型选择合适的选项处理方式
      const { text: formattedOptions, imageUrls: optionImagesMap } =
        this.formatOptions(options, question.type, subOptions);

      // 添加选项文本，为每一行创建一个新段落
      const optionLines = formattedOptions.split('\n');
      for (const line of optionLines) {
        if (line.trim()) {
          content.push(
            new Paragraph({
              text: line,
            }),
          );
        }
      }

      // 添加选项中的图片
      if (optionImagesMap.size > 0) {
        for (const [imageUrl, label] of optionImagesMap.entries()) {
          try {
            const imageBuffer = await this.downloadImage(imageUrl);

            content.push(
              new Paragraph({
                children: [
                  new TextRun({
                    text: `选项${label}图片：`,
                    bold: true,
                  }),
                ],
              }),
              new Paragraph({
                children: [
                  // 只指定最大宽度，保持原始宽高比
                  await this.createImageRun(imageBuffer, imageUrl, 350),
                ],
                alignment: AlignmentType.CENTER,
              }),
            );
          } catch (error) {
            // 如果图片下载失败，添加一个说明
            content.push(
              new Paragraph({
                text: `[无法加载选项${label}图片: ${imageUrl}]`,
                alignment: AlignmentType.CENTER,
              }),
            );
          }
        }
      }

      if (settings.includeAnswers) {
        content.push(
          new Paragraph({
            text:
              '正确答案：' +
              this.getCorrectAnswerLabel(question, options || []),
          }),
        );
      }
      if (settings.includeExplanations) {
        for (const [label, text] of [
          ['解析', question.explanation],
          ['做题方法', question.method],
          ['易错点', question.pitfall],
          ['参考解答', question.solution_code],
        ]) {
          if (!text) continue;
          content.push(new Paragraph({ text: label + '：' }));
          const renderedText = text.startsWith('<div class="bank-markdown">')
            ? this.stripHtml(text)
            : text;
          for (const line of renderedText.split(/\r?\n/))
            content.push(new Paragraph({ text: line }));
        }
      }
      content.push(new Paragraph({}));
    }

    return content;
  }

  /**
   * 渲染题目类型名称
   * @param type 题目类型
   * @returns 题目类型名称
   */
  private renderQuestionType(type: number): string {
    switch (type) {
      case 0:
        return '单选题';
      case 1:
        return '多选题';
      case 2:
        return '判断题';
      case 3:
        return '填空题';
      case 4:
        return '主观题';
      case 8:
        return '阅读题';
      default:
        return '未知题型';
    }
  }
}
