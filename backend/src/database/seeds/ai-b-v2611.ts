import type { VersionedBankQuestion } from './versioned-banks';

// Independent snapshot. PIDs follow the numbering in 计算B.pdf.
export const aiBQuestions: VersionedBankQuestion[] = [
  {
    "pid": "sdut:ai_b_V2611:1-1",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>信息量和消息发生的概率是正比的关系，即消息发生的概率越大信息量也就越大。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>由香农自信息量公式 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.07847em;\">I</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\">x</span><span class=\"mclose\">)</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord\">−</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mop\"><span class=\"mop\">lo<span style=\"margin-right:0.01389em;\">g</span></span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.207em;\"><span style=\"top:-2.4559em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.2441em;\"><span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\">x</span><span class=\"mclose\">)</span></span></span></span> 可知，事件发生的概率 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\">x</span><span class=\"mclose\">)</span></span></span></span> 越大，其不确定性越小，所含自信息量 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.07847em;\">I</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\">x</span><span class=\"mclose\">)</span></span></span></span> 反而越小。例如等概率抛硬币 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord\">1/2</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">⇒</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.07847em;\">I</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6944em;\"></span><span class=\"mord\">1</span><span class=\"mord text\"><span class=\"mord\"> bit</span></span></span></span></span>，而必然事件 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6444em;\"></span><span class=\"mord\">1</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">⇒</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.07847em;\">I</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6944em;\"></span><span class=\"mord\">0</span><span class=\"mord text\"><span class=\"mord\"> bit</span></span></span></span></span>。题干称“正比关系、概率越大信息量越大”，表述错误。</p>\n<h4>做题方法</h4>\n<p>牢记自信息量公式 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.07847em;\">I</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\">x</span><span class=\"mclose\">)</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord\">−</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mop\"><span class=\"mop\">lo<span style=\"margin-right:0.01389em;\">g</span></span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.207em;\"><span style=\"top:-2.4559em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.2441em;\"><span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\">x</span><span class=\"mclose\">)</span></span></span></span>，直接判断单调方向：概率越大，信息量越小。</p>\n<h4>易错点</h4>\n<p>将信息量随概率“单调递减”误记为正比，或混淆为简单反比例（实际是负对数关系）。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-2",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>信息量和消息发生的概率是相反的关系。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>由香农自信息量公式 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.07847em;\">I</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\">x</span><span class=\"mclose\">)</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord\">−</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mop\"><span class=\"mop\">lo<span style=\"margin-right:0.01389em;\">g</span></span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.207em;\"><span style=\"top:-2.4559em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.2441em;\"><span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\">x</span><span class=\"mclose\">)</span></span></span></span> 可知，在同一概率模型下，自信息量随事件发生概率增大而单调减小，二者呈相反变化关系，故题干正确。</p>\n<h4>做题方法</h4>\n<p>结合 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.07847em;\">I</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\">x</span><span class=\"mclose\">)</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord\">−</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mop\"><span class=\"mop\">lo<span style=\"margin-right:0.01389em;\">g</span></span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.207em;\"><span style=\"top:-2.4559em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.2441em;\"><span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\">x</span><span class=\"mclose\">)</span></span></span></span> 验证单调性：概率趋近 1 时信息量趋近 0，概率越小信息量越大。</p>\n<h4>易错点</h4>\n<p>不要将信息论中的“信息量”等同于日常语境中的“消息字数”或“传播人数”。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-3",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>当一个消息是由多个独立的小消息组成时，那么这个消息所含信息量应等于各小消息所含信息量的和。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>若多个小消息相互独立，则联合发生概率等于各事件概率的乘积：<span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord\"><span class=\"mord mathnormal\">x</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3011em;\"><span style=\"top:-2.55em;margin-left:0em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">1</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.15em;\"><span></span></span></span></span></span></span><span class=\"mpunct\">,</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord\"><span class=\"mord mathnormal\">x</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3011em;\"><span style=\"top:-2.55em;margin-left:0em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.15em;\"><span></span></span></span></span></span></span><span class=\"mclose\">)</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord\"><span class=\"mord mathnormal\">x</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3011em;\"><span style=\"top:-2.55em;margin-left:0em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">1</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.15em;\"><span></span></span></span></span></span></span><span class=\"mclose\">)</span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord\"><span class=\"mord mathnormal\">x</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3011em;\"><span style=\"top:-2.55em;margin-left:0em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.15em;\"><span></span></span></span></span></span></span><span class=\"mclose\">)</span></span></span></span>。代入自信息量公式可得：<span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.07847em;\">I</span><span class=\"mopen\">(</span><span class=\"mord\"><span class=\"mord mathnormal\">x</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3011em;\"><span style=\"top:-2.55em;margin-left:0em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">1</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.15em;\"><span></span></span></span></span></span></span><span class=\"mpunct\">,</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord\"><span class=\"mord mathnormal\">x</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3011em;\"><span style=\"top:-2.55em;margin-left:0em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.15em;\"><span></span></span></span></span></span></span><span class=\"mclose\">)</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord\">−</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mop\"><span class=\"mop\">lo<span style=\"margin-right:0.01389em;\">g</span></span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.207em;\"><span style=\"top:-2.4559em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.2441em;\"><span></span></span></span></span></span></span><span class=\"mopen\">[</span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord\"><span class=\"mord mathnormal\">x</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3011em;\"><span style=\"top:-2.55em;margin-left:0em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">1</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.15em;\"><span></span></span></span></span></span></span><span class=\"mclose\">)</span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord\"><span class=\"mord mathnormal\">x</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3011em;\"><span style=\"top:-2.55em;margin-left:0em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.15em;\"><span></span></span></span></span></span></span><span class=\"mclose\">)]</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord\">−</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mop\"><span class=\"mop\">lo<span style=\"margin-right:0.01389em;\">g</span></span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.207em;\"><span style=\"top:-2.4559em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.2441em;\"><span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord\"><span class=\"mord mathnormal\">x</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3011em;\"><span style=\"top:-2.55em;margin-left:0em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">1</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.15em;\"><span></span></span></span></span></span></span><span class=\"mclose\">)</span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span><span class=\"mbin\">−</span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mop\"><span class=\"mop\">lo<span style=\"margin-right:0.01389em;\">g</span></span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.207em;\"><span style=\"top:-2.4559em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.2441em;\"><span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord\"><span class=\"mord mathnormal\">x</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3011em;\"><span style=\"top:-2.55em;margin-left:0em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.15em;\"><span></span></span></span></span></span></span><span class=\"mclose\">)</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.07847em;\">I</span><span class=\"mopen\">(</span><span class=\"mord\"><span class=\"mord mathnormal\">x</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3011em;\"><span style=\"top:-2.55em;margin-left:0em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">1</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.15em;\"><span></span></span></span></span></span></span><span class=\"mclose\">)</span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span><span class=\"mbin\">+</span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.07847em;\">I</span><span class=\"mopen\">(</span><span class=\"mord\"><span class=\"mord mathnormal\">x</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3011em;\"><span style=\"top:-2.55em;margin-left:0em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.15em;\"><span></span></span></span></span></span></span><span class=\"mclose\">)</span></span></span></span>，即独立消息的信息量具有可加性，故题干正确。</p>\n<h4>做题方法</h4>\n<p>检查是否具备“相互独立”前提；独立时联合概率相乘，取负对数后即变为信息量相加。</p>\n<h4>易错点</h4>\n<p>忽略“相互独立”这一前提：若各小消息存在相关性，联合信息量不能直接简单相加。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-4",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>信息技术（Information Technology，缩写IT），是主要用于管理和处理信息所采用的各种技术的总称。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>IT涵盖信息的获取、存储、处理和传输技术。</p>\n<h4>易错点</h4>\n<p>信息技术不限于编程。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-5",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>可计算性是指一个实际问题是否可以使用计算机来解决，一切问题都是可计算的。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>可计算性研究的是一个问题在理论上是否存在有效算法（图灵机）在有限步内求解。并非一切问题都是可计算的，最经典的反例是图灵证明的“停机问题”——不存在通用算法能判定任意程序对任意输入是否会终止。故题干错误。</p>\n<h4>做题方法</h4>\n<p>看到“一切问题都是可计算的”这类绝对化表述，直接用“停机问题”等不可计算问题证伪。</p>\n<h4>易错点</h4>\n<p>混淆“不可计算（理论上无算法）”与“难计算/高复杂度（有算法但耗时极长）”。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-6",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>对某一类问题，如果能找到一组确定的规则，按这组规则，当给出这类问题中的任一具体问题后，就可以完全机械地在有限步骤内求出结果，则说这类问题是可计算的，这个过程就是自动计算。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>存在对每个有效输入都能有限步终止的机械求解规则，即满足可计算性的基本要求。</p>\n<h4>易错点</h4>\n<p>不能只在个别输入上成功。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-7",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>可计算性是指一个实际问题是否可以使用计算机来解决。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>可计算性研究问题是否存在算法解。</p>\n<h4>易错点</h4>\n<p>有算法不代表现实资源内算得完。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-8",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算就是根据一定的规则输入一些数据从而得到结论的过程。图灵模型中把这些规则称为程序。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>图灵机模型将计算抽象为“输入数据 + 程序（控制规则）→ 输出数据”的过程，其中指导机器逐步执行转换的规则集合就是程序，故题干正确。</p>\n<h4>做题方法</h4>\n<p>核对图灵模型三要素：输入数据、程序（规则）、输出数据。</p>\n<h4>易错点</h4>\n<p>不要把图灵模型中的“程序（规则）”窄化为某一种具体高级语言代码。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-9",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>自动计算都包含数据和计算规则两个部分。而数据需要表示和读取，计算规则需要执行。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>自动计算既要有被处理的数据，也要有处理规则。例如求平均数时，成绩表是数据，求和后除以人数是规则。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-10",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>凡是能用计算算法解决的问题，也一定能用图灵机解决；凡是图灵机解决不了的问题，任何算法也解决不了。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>通常意义的有效算法可由图灵机模拟，这是计算理论的基本论题。</p>\n<h4>易错点</h4>\n<p>它不是量子计算能突破的可计算性边界。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-11",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>自动计算的基本特征是自动地运行程序，自动计算能在程序控制下自动连续地高速运算，并在有限步内求出结果。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>按本课程对算法式自动计算的定义，程序控制计算并有限步给出结果。</p>\n<h4>易错点</h4>\n<p>一般运行中的程序也可能无限循环。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-12",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>文本相似度的问题属于不可计算问题。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>可用编辑距离、向量相似度等算法计算文本相似程度。</p>\n<h4>易错点</h4>\n<p>语义难以完美刻画不等于不可计算。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-13",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>四色定理的证明属于不可计算问题。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>四色定理已有计算机辅助证明，不属于不可计算问题。</p>\n<h4>易错点</h4>\n<p>证明复杂不等于不存在算法。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-14",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>一个人在不接触对方的情况下，通过一种特殊的方式和对方进行一系列的问答，如果在相当长时间内，他无法根据这些问题判断对方是人还是计算机，那么，就可以认为这个计算机具有同人相当的智力，即这台计算机是能思维的。这就是著名的“图灵测试”（Turing testing）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>测试者只能通过问答判断对方的身份。若难以区分机器与人，机器就达到了这项行为测试的要求，这并不能证明它具有意识。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-15",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>运用计算的方法解决问题，本质上是将客观世界中的问题从信息角度进行抽象，再以二进制数据的形式进行重构，经由算法实现机器的自动处理，以此解决客观世界无法直接解决的问题，包括设计系统和理解人类行为。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>以导航为例，先把路口和道路抽象成图，再编码存储，由最短路径算法自动求解。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-16",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维是运用计算机科学的基础概念进行问题求解、系统设计、以及人类行为理解等涵盖计算机科学之广度的一系列思维活动。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>运用计算科学概念求解问题、设计系统和理解行为，符合计算思维定义。</p>\n<h4>易错点</h4>\n<p>计算思维并非只操作电脑。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-17",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>摩尔定律指出，计算机的计算速度每隔 12 个月就提高一倍。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>摩尔定律指出：价格不变时，集成电路上可容纳的<strong>晶体管数目</strong>约每隔 <strong>18～24 个月</strong>翻一番（性能也约提升一倍）。题干既把对象偷换为“计算速度”，又把周期错写成“12 个月”，故表述错误。</p>\n<h4>做题方法</h4>\n<p>核对摩尔定律两个核心要素：指标是“晶体管集成度”，周期是“约 18～24 个月翻一番”。</p>\n<h4>易错点</h4>\n<p>把 18～24 个月错记成 12 个月，或误认为是指 CPU 主频/速度每年翻倍。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-18",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维最核心的元素是四部分：分解、模式识别、抽象、算法。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>常见教学框架包括分解、模式识别、抽象和算法。</p>\n<h4>易错点</h4>\n<p>四要素与抽象自动化的本质表述不同。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-19",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维核心元素之一的抽象，是要求学生识别重要的信息，而忽略不相关的细节。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>抽象保留与目标有关的关键特征并忽略无关细节。</p>\n<h4>易错点</h4>\n<p>忽略的是无关细节，不是所有细节。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-20",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维的本质是抽象（Abstract）和自动化（Automation）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>抽象建立可处理模型，自动化让规则被机械执行。</p>\n<h4>易错点</h4>\n<p>自动化不是计算思维的全部。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-21",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维是程序化的。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>写程序只是实现方案的一种方式。把排队问题分解为到达、服务和离开三个过程，尚未编程也已运用了计算思维。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-22",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>实验思维的典型代表为物理学科和化学学科。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>物理与化学大量使用实验、观察和验证。</p>\n<h4>易错点</h4>\n<p>学科也会结合理论和计算方法。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-23",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维核心元素之一的分解，是让学生把复杂的问题分解成更小、更简单的问题。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>分解将复杂任务拆为较小且可处理的子任务。</p>\n<h4>易错点</h4>\n<p>拆分后还需协调与整合。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-24",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维是数学和工程思维的互补与融合。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>数学思维提供抽象模型和逻辑推理，工程思维关注成本与可行性。设计算法既要证明它正确，也要估算机器能否运行。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-25",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>一个人若不具备计算思维能力，将在从业竞争中处于劣势。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>按课程价值判断，计算思维有助于提升数字环境中的竞争力。</p>\n<h4>易错点</h4>\n<p>这是一般教育判断，非对每个人的必然预测。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-26",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>理论思维以理论的演绎、推理为主要研究形式，主要是逻辑思维，其典型代表为数学学科。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>从公理和已知结论出发，按逻辑规则推导新结论，是理论研究的典型方法。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-27",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维以计算机学科为代表。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>计算机科学关注如何表示问题、构造算法并自动执行，集中体现了计算思维。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-28",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维以利用计算机技术通过构建（系统）进行问题求解为主要研究形式，人们将此思维方式称为计算思维，以计算学科（通常称为计算机学科）为代表。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>将现实问题建模，设计可执行的步骤，再构建系统实现这些步骤，体现了计算范型。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-29",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维是利用计算机科学的核心原理和实践来解决模糊、复杂和开放的问题，是利用计算的力量设计解决方案。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>面对描述模糊的任务，先明确输入、目标与约束，才能把它转化为可求解的计算问题。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-30",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>与实验思维和数学思维不同，计算思维关注的是人类思维中有关可行性、可构造性和可评价性的部分。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>先问能否解决，再问怎样构造解法，最后比较正确性与资源开销，分别对应题中的三个方面。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-31",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维作为一种复合型能力，包含协作思维、计算思维的创造力、批判性思维以及问题解决能力。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>团队设计路线规划系统时，既要分工和建模，又要提出备选方案、评估效果并解决实际问题。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-32",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维采用了抽象和分解来迎接庞杂的任务或者设计巨大复杂的系统，它是一种基于关注点分离的方法（Separation of Concerns，SOC）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>分解把大系统拆成模块，抽象让模块只暴露必要接口。使用者无需同时掌握各模块的内部细节。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-33",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>实证思维以实验、观察、数据收集、分析、归纳为主要研究形式，主要是实验思维。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>观察和实验提供证据，从多次测量中归纳共性，再用新数据检验结论，属于实证研究。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-34",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维是按照预防、保护及通过冗余、容错、纠错的方式，并从最坏情况进行系统恢复的一种思维。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>例如磁盘故障前保留冗余副本，故障后检测并恢复数据。这是把可能的失败纳入系统设计。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-35",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维利用启发式的推理来寻求解答，它可以在不确定的情况下规划、学习和调度。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>计算思维可以借助启发式处理不确定条件下的规划与搜索。</p>\n<h4>易错点</h4>\n<p>启发式通常不保证全局最优。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-36",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算是抽象的自动执行，自动化需要某种计算去解释抽象。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>计算可看作抽象规则在计算装置上的自动执行。</p>\n<h4>易错点</h4>\n<p>模型与执行机制要区分。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-37",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维利用海量数据来加快计算，在时间和空间之间，在处理能力和存储容量之间进行权衡。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>该句源自周以真（Jeannette Wing）关于计算思维的经典论述，强调在求解问题时利用数据与预处理、在时间复杂度与空间复杂度（以及处理能力与存储容量）之间进行权衡（如以空间换时间），故题干正确。</p>\n<h4>做题方法</h4>\n<p>抓住核心思想“时空权衡（Time-Space Tradeoff）”，与周以真计算思维特征核对。</p>\n<h4>易错点</h4>\n<p>不要机械按字面反驳“数据多就一定慢”，此处强调的是数据驱动与时空资源权衡思想。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-38",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>抽象是指在感性认识的基础上运用概念、判断、推理等方式透过现象，抽取研究对象本质的理性思维法。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>不同城市的地图都可以抽象为点和边，保留连通关系，略去建筑颜色等无关属性。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-39",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维中的抽象完全超越物理的时空观，可以完全用符号来表示。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>符号模型可以表示尚未发生的事件或任意尺度的空间。这里讲的是表示能力，实际运行仍受时间和存储限制。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-40",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维是一种递归思维，是一种并行处理。它可以把代码译成数据又把数据译成代码。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>递归用较小的同类问题描述原问题，并行让独立任务同时执行。编译器又能把源代码作为输入数据来处理。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-41",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>抽象层次是计算思维中的一个重要概念，它使人们可以根据不同的抽象层次，进而有选择地忽视某些细节，最终控制系统的复杂性。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>通过分层隐藏细节可以降低每一层需要面对的复杂性。</p>\n<h4>易错点</h4>\n<p>被隐藏的细节仍在底层存在。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-42",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>信息的自动化处理过程有赖于算法的支持，计算思维中的抽象最终是要能够机械地一步一步自动执行，该过程是可重复的、可追溯的。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>抽象确定处理对象及其关系，算法给出操作顺序，机器据此自动完成信息处理。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-43",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>算法中的指令描述的是一个计算，当其运行时能从一个初始状态和（可能为空的）初始输入开始，经过一系列有限而清晰定义的状态，最终产生输出并停止于一个终态。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>算法从输入与初始状态经有限明确步骤得到输出并终止。</p>\n<h4>易错点</h4>\n<p>有限性与确定性都需要满足。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-44",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>如何将计算机技术用于自己从事的领域，这就是计算思维。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>将专业问题转化为可计算的模型并自动求解，体现了计算思维。Word 判错，强调仅会使用软件不足以说明掌握了建模方法。PDF 按跨学科应用的含义判对。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-45",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维与人们的工作与生活密切相关，计算思维应当成为人类不可或缺的一种生存能力。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>问题分解和规则化求解可用于工作与生活。</p>\n<h4>易错点</h4>\n<p>能力价值不等于必须使用电脑。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-46",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算思维实际上是一个思维的过程，它能够将一个问题清晰、抽象地描述出来，并将问题的解决方案表示为一个信息处理的流程。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>将问题抽象表达并构造信息处理流程，体现计算思维。</p>\n<h4>易错点</h4>\n<p>先明确问题再选择工具。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-47",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>算法（algorithm）是指解题方案的准确而完整的描述，是一系列解决问题的清晰指令，算法代表着用系统的方法描述解决问题的策略机制。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>算法要明确每一步做什么、按什么顺序执行、何时结束。例如查找时还需规定未找到目标时如何返回。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-48",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>算法在执行有限步以后必须终止。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>算法必须在有限步骤后终止。</p>\n<h4>易错点</h4>\n<p>程序可不终止，算法须满足有穷性。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-49",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>所谓欧几里得算法就是用辗转相除法求两个整数的最大公约数的算法。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>辗转相除使用等式 gcd(a,b)=gcd(b,a mod b)。余数为零时，最后的非零除数就是最大公约数。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-50",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>算法（algorithm）是一组解决问题的无穷规则的集合。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>算法由有限、明确的规则或步骤构成，不能定义为无穷规则集合。</p>\n<h4>易错点</h4>\n<p>规则数量与执行次数都须正确理解。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-51",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>算法中有待实现的运算都是可以实现的。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>每个基本操作必须能在有限时间内实现。</p>\n<h4>易错点</h4>\n<p>想象中的不可执行操作不算可行步骤。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-52",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>算法的每一个步骤都有精确的定义。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>算法各步骤含义必须清晰、无歧义。</p>\n<h4>易错点</h4>\n<p>自然语言描述也需精确。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-53",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>用辗转相除法能够求得两个整数的最大公约数。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>例如 48 除以 18 余 12，18 除以 12 余 6，12 除以 6 余 0，因此最大公约数是 6。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-54",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>一个算法必须有多个输入数据，作为算法开始执行的初始值。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>算法允许零个或多个输入，并不必须有多个输入。</p>\n<h4>易错点</h4>\n<p>不要把输入与输出的数量要求混淆。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-55",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>不可以使用自然语言描述算法。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>自然语言可以描述算法，也可用伪代码或流程图。</p>\n<h4>易错点</h4>\n<p>可表示不等于表达一定无歧义。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-56",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>可以使用伪代码描述算法。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>伪代码是独立于具体语言的算法描述方式。</p>\n<h4>易错点</h4>\n<p>伪代码不必直接运行。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-57",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>一个算法可以有 0 个或者多个输出数据，这些输出的结果与输入的数据有特定的关系。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>算法具有五大基本特征：有穷性、确定性、可行性、<strong>0 个或多个输入</strong>、<strong>至少 1 个输出</strong>。没有输出的算法无法向外界传递任何结果，没有实际意义。题干称“可以有 0 个输出”，故错误。</p>\n<h4>做题方法</h4>\n<p>对比记忆输入与输出的下限：输入允许为 0（如计算固定常量），输出必须 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.7719em;vertical-align:-0.136em;\"></span><span class=\"mrel\">≥</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6444em;\"></span><span class=\"mord\">1</span></span></span></span>。</p>\n<h4>易错点</h4>\n<p>把“0 个或多个输入”错记到输出上。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-58",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>既可以使用传统流程图描述算法，也可以使用 NS 流程图。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>传统流程图用箭头连接步骤，N-S 图用嵌套的矩形块表示顺序、选择和循环。两者都能描述控制流程。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-59",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>冒泡排序法的思想比较简单，对于 n 个元素，从第一个开始依次比较相邻的两个，如果是逆序就交换它们的位置。重复多次以后，最大（或最小）的元素就“沉到”列表的最后一个位置。第二遍操作将第二大（或小）的元素沉下去，这样一直操作，直到 n-1 遍后，列表就排好序了。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>相邻比较交换，每轮将一个极值放到最终位置。</p>\n<h4>易错点</h4>\n<p>比较方向决定最大或最小值沉底。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-60",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>穷举法，也被称为枚举法，是指从可能的集合中一一枚举各个元素，用题目给定的约束条件判定哪些是无用的，哪些是有用的，能使命题成立者即为问题的解。如：百钱百鸡问题、旅行商问题等。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>穷举先界定全部候选，再按约束逐一检验。例如试开三位数字锁时，候选从 000 到 999。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-61",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>使用冒泡排序法对 10 个数进行降序排序，共需要进行 9 轮排序，在第 i 轮排序中，共需要进行10-i 次两两比较。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>对 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.4306em;\"></span><span class=\"mord mathnormal\">n</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6444em;\"></span><span class=\"mord\">10</span></span></span></span> 个元素进行标准冒泡排序时，第 1 轮相邻比较 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6444em;\"></span><span class=\"mord\">9</span></span></span></span> 次将最大（或最小）元素沉底，第 2 轮比较 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6444em;\"></span><span class=\"mord\">8</span></span></span></span> 次，…，第 9 轮比较 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6444em;\"></span><span class=\"mord\">1</span></span></span></span> 次，共需 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6667em;vertical-align:-0.0833em;\"></span><span class=\"mord mathnormal\">n</span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span><span class=\"mbin\">−</span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6444em;\"></span><span class=\"mord\">1</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6444em;\"></span><span class=\"mord\">9</span></span></span></span> 轮（总比较次数为 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.7278em;vertical-align:-0.0833em;\"></span><span class=\"mord\">9</span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span><span class=\"mbin\">+</span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.7278em;vertical-align:-0.0833em;\"></span><span class=\"mord\">8</span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span><span class=\"mbin\">+</span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6667em;vertical-align:-0.0833em;\"></span><span class=\"minner\">⋯</span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span><span class=\"mbin\">+</span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6444em;\"></span><span class=\"mord\">1</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1.1901em;vertical-align:-0.345em;\"></span><span class=\"mord\"><span class=\"mopen nulldelimiter\"></span><span class=\"mfrac\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.8451em;\"><span style=\"top:-2.655em;\"><span class=\"pstrut\" style=\"height:3em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\"><span class=\"mord mtight\">2</span></span></span></span><span style=\"top:-3.23em;\"><span class=\"pstrut\" style=\"height:3em;\"></span><span class=\"frac-line\" style=\"border-bottom-width:0.04em;\"></span></span><span style=\"top:-3.394em;\"><span class=\"pstrut\" style=\"height:3em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\"><span class=\"mord mtight\">10</span><span class=\"mbin mtight\">×</span><span class=\"mord mtight\">9</span></span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.345em;\"><span></span></span></span></span></span><span class=\"mclose nulldelimiter\"></span></span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6444em;\"></span><span class=\"mord\">45</span></span></span></span> 次）。题干称最多需要 10 轮，故错误。</p>\n<h4>做题方法</h4>\n<p>记住标准冒泡排序每轮至少确定 1 个元素的最终位置，共需 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6667em;vertical-align:-0.0833em;\"></span><span class=\"mord mathnormal\">n</span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span><span class=\"mbin\">−</span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6444em;\"></span><span class=\"mord\">1</span></span></span></span> 轮。</p>\n<h4>易错点</h4>\n<p>误把元素个数 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.4306em;\"></span><span class=\"mord mathnormal\">n</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6444em;\"></span><span class=\"mord\">10</span></span></span></span> 当作比较轮数（实际最后一个元素自然就位，只需 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6667em;vertical-align:-0.0833em;\"></span><span class=\"mord mathnormal\">n</span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span><span class=\"mbin\">−</span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6444em;\"></span><span class=\"mord\">1</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6444em;\"></span><span class=\"mord\">9</span></span></span></span> 轮）。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-62",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>穷举法也被称为蛮力法，它可能是唯一一种几乎什么问题都能解决的一般性方法。它的优点是思路简单，程序编写和调试方便。但是它最大缺点是运算量比较大，解题效率不高。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>只要候选集有限且有检验办法，就可以考虑逐一试探。候选数随规模迅速增长时，穷举会变得很慢。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-63",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>二分法查找就是分治法的典型例题，它适用于在一组无序的数据中查找某个关键字的情形。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>二分查找需要有序数据以排除一半候选区间。</p>\n<h4>易错点</h4>\n<p>无序数据不能直接折半查找。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-64",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>快速排序是冒泡排序的一种改进算法，也是基于分治技术的一种重要排序算法。它的基本思想是：通过一趟排序将待排数据分割成独立的两部分，其中一部分数字均比另一部分的数字小，这时再分别对这两部分继续进行排序，以达到整个列表有序。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>快速排序通过划分后递归处理子区间体现分治。</p>\n<h4>易错点</h4>\n<p>不同划分实现不保证稳定排序。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-65",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>分治法可以算得上是最著名的通用算法设计技术了。它的主要设计思想是将一个问题划分为同一类型的若干子问题，对这些子问题求解，子问题较原问题无疑是要容易些，有必要的话，合并这些子问题的解，由此得到原问题的解。这就是“分而治之”的意思。如二分查找法、快速排序算法都属于分治法。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>归并排序先把序列一分为二，分别排序后再合并，依次体现分解、求解与合并三个步骤。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-66",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>贪婪算法的基本思路是首先建立数学模型来描述问题，把求解的问题分成若干个子问题，然后对每一子问题求解，得到子问题的局部最优解。最后，把子问题的局部最优解合成原问题的一个解。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>PDF 把逐步选取局部最优解并构造可行解归为贪心。Word 判错，需注意贪心每步固定当前选择，只有具备贪心选择性质时才保证全局最优。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-67",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>与贪婪算法的局部最优策略不同，动态规划方法对问题进行全面的规划处理，从而弥补了贪婪法的不足。动态规划的基本思想与分治法类似，也是将待求解的问题分解为若干个子问题（阶段），按顺序求解子阶段，前一子问题的解，为后一子问题的求解提供了有用的信息。在求解任一子问题时，列出各种可能的局部解，通过决策保留那些有可能达到最优的局部解，丢弃其他局部解。依次解决各子问题，最后一个子问题就是初始问题的解。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>动态规划保存子问题的结果，按状态转移比较多个候选。例如找零时会比较选用不同面额后所需的总枚数。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-68",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>回溯法实际上是一个类似枚举的搜索尝试过程，在搜索尝试过程中寻找问题的解，当发现原来选择的路径达不到目标时，就退一步，也就是“回溯”，重新选择尝试别的路径。这种走不通就退回再走的技术就是回溯法。许多复杂的、规模较大的问题都可以使用回溯法，因此它有“通用解题方法”的美称。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>选择、验证、失败撤销再尝试，构成回溯过程。</p>\n<h4>易错点</h4>\n<p>回溯不等于随机重复尝试。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-69",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>算法分析的两个主要方面是时间复杂度和空间复杂度的分析。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>时间与空间复杂度分别描述主要计算量和额外存储随规模的增长。</p>\n<h4>易错点</h4>\n<p>不能仅用一次实测耗时替代复杂度。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-70",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>算法和程序没有区别，在数据结构中二者是通用的。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>算法是抽象步骤，程序是算法在特定语言中的实现。</p>\n<h4>易错点</h4>\n<p>同一算法可以有多种程序实现。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-71",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>所谓贪婪算法是指，在对问题求解时，总是做出在当前看来是最好的选择。也就是说，不从整体最优上加以考虑，他所做出的仅是在某种意义上的局部最优解。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>贪心算法通过每一步的局部最优选择构造解，只在满足贪心选择性质的问题上能得到全局最优，一般情形下可能仅得到某种意义上的局部最优解（例如面额 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mopen\">{</span><span class=\"mord\">1</span><span class=\"mpunct\">,</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord\">3</span><span class=\"mpunct\">,</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord\">4</span><span class=\"mclose\">}</span></span></span></span> 凑 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6444em;\"></span><span class=\"mord\">6</span></span></span></span> 元，贪心得到 3 枚而非最优 2 枚），故题干正确。</p>\n<h4>做题方法</h4>\n<p>抓住贪心法的核心局限：局部最优选择不一定保证全局最优。</p>\n<h4>易错点</h4>\n<p>不要把动态规划（全局最优）与贪心算法（局部最优策略）的保证条件混为一谈。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-72",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>没有算法，就没有计算机程序。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>按入门课程口径，程序以算法描述处理逻辑。</p>\n<h4>易错点</h4>\n<p>长期服务程序未必整体满足有限终止的算法定义。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-73",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>算法是解决问题的有限步骤的描述。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>明确的有限步骤可让执行者从输入得到结果。即使含有循环，对合法输入也应在有限步内结束。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-74",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>穷举算法是在可能的解空间中穷举出某些可能的解，并对每一个可能解进行判断，从中筛选出问题的答案。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>题干的“某些”没有保证覆盖全部候选，可能漏解。PDF 据此判错。Word 判对，适用于按完整候选集理解穷举的情形。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-75",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>计算机发展趋势的巨型化主要指超级计算机的体积越来越大。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>巨型化指向高性能计算，非单指物理体积增大。</p>\n<h4>易错点</h4>\n<p>与微型化可同时发展。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-76",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>在 Python 中没有 switch-case 的关键词，可以用 if...elif...elif... 来等价表达。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>Python没有传统switch关键字，可用if/elif实现多分支；3.10起还有match/case模式匹配。</p>\n<h4>易错点</h4>\n<p>没有switch不等于没有match/case。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-77",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>在 Python 中，“if...elif...elif...”结构中必须包含 else 子句。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>if/elif后的else是可选的。</p>\n<h4>易错点</h4>\n<p>所有条件为假且无else时可一个分支也不执行。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-78",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>在 Python 中循环可以嵌套使用，例如一个 for 语句中有另一个 for 语句，一个 while语句中有一个 for 语句等。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>for与while可相互嵌套。</p>\n<h4>易错点</h4>\n<p>break通常只退出最内层循环。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-79",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>在 Python 中，每个赋值语句只能给一个变量赋值。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>Python 支持多种单条语句为多个变量赋值的写法：例如序列解包赋值 <code>a, b = 1, 2</code>，以及链式赋值 <code>a = b = 0</code>。因此“每个赋值语句只能给一个变量赋值”是错误的。</p>\n<h4>做题方法</h4>\n<p>回忆 Python 常见多变量赋值语法：<code>a, b = 1, 2</code>（多元赋值）和 <code>a = b = 0</code>（链式赋值）。</p>\n<h4>易错点</h4>\n<p>注意链式赋值用于可变对象（如 <code>a = b = []</code>）时，两个变量指向同一列表对象，修改其一会影响另一变量。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-80",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>Python 支持 +=、%= 这样的复合赋值运算符。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>Python支持+=、%=等增强赋值语法。</p>\n<h4>易错点</h4>\n<p>可变对象的原地行为与普通加法可能不同。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-81",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>Python 内置支持复数运算，可以使用 j 或者 J 来表示虚数单位。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>Python以j或J写虚部，例如1+2j。</p>\n<h4>易错点</h4>\n<p>数学中的i不是Python虚数后缀。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-82",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>在 Python 3.x 中，10/3 == 3 的判别结果是 True。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>在 Python 3 中，<code>/</code> 恒为<strong>真除法</strong>，无论操作数是否为整数都返回浮点数：<code>10 / 3</code> 的结果为 <code>3.3333333333333335</code>，与 <code>3</code> 不相等，因此表达式 <code>10/3 == 3</code> 的值为 <code>False</code>（若要取整除商 <code>3</code>，应使用整除运算符 <code>10 // 3</code>）。故题干错误。</p>\n<h4>做题方法</h4>\n<p>Python 3 中区分 <code>/</code>（真除法，返回 <code>float</code>）与 <code>//</code>（向下取整除）。</p>\n<h4>易错点</h4>\n<p>受 C/C++/Java 或 Python 2 习惯影响，误以为整数相除 <code>10/3</code> 会自动截断为整数 <code>3</code>。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-83",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>在 Python 中，“+”号可以用来拼接两个字符串。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>两个字符串可以用+连接。</p>\n<h4>易错点</h4>\n<p>字符串不能直接与整数相加。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-84",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>在 Python 中，数值运算符 % 表示运算对象取余。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>数值表达式a%b表示余数。</p>\n<h4>易错点</h4>\n<p>字符串%的用途是旧式格式化。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-85",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>Python 语言具有高可移植性的特性。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>Python有多平台解释器，常见代码可跨平台运行。</p>\n<h4>易错点</h4>\n<p>系统接口及依赖仍可能限制移植。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-86",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>Python 脚本文件的扩展名为 .python。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>Python源文件通常以.py结尾。</p>\n<h4>易错点</h4>\n<p>.python不是通用源文件扩展名。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-87",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>在 Python 中，input() 函数用于接收输入的数据。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>input读取一行输入并返回字符串。</p>\n<h4>易错点</h4>\n<p>数值输入仍需显式转换。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-88",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>Python 中，变量的类型由所赋值的类型来决定，可以通过重新赋值，改变变量的类型。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>名字可重新绑定到不同类型对象。</p>\n<h4>易错点</h4>\n<p>严格说类型属于对象，不是名字本身。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-89",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>N_x 是一个不合法的 Python 变量名。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>N_x以字母开头且只含字母和下划线，是合法标识符。</p>\n<h4>易错点</h4>\n<p>大小写敏感且不得使用关键字。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-90",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>在 Python 中，被单引号('...')或者双引号(\"...\")包围的都是字符串。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>成对的ASCII单引号或双引号可界定字符串。</p>\n<h4>易错点</h4>\n<p>中文弯引号仅是排版，不能原样当Python界定符。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-91",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>Python 对标识符名称不区分字母大小写。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>Python的name与Name是不同标识符。</p>\n<h4>易错点</h4>\n<p>变量名大小写要一致。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-92",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>print() 可以用于同时输出多个变量值。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>print可接收多个位置参数并依次输出。</p>\n<h4>易错点</h4>\n<p>默认分隔符是一个空格。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-93",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>Python 指令 print(\"Hello\",\"World\",\"!\") 执行后，输出的内容是 Hello World !。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>print 默认在相邻参数之间插入一个空格，因此 World 和感叹号之间也有空格。PDF 的输出符合这一规则，Word 的判定与其解析不一致。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-94",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>在 Python 3.x 中，使用内置函数 input()接收用户输入时，不论用户输入的什么格式，一律按字符串进行返回。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>input成功返回时结果总为str。</p>\n<h4>易错点</h4>\n<p>输入看起来像数字也不是自动数值。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-95",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>如果计算机的硬件允许，python 能处理的整数没有最大值限制，浮点数有最大值限制。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>Python整数为任意精度，浮点数通常采用有限范围的双精度表示。</p>\n<h4>易错点</h4>\n<p>任意精度仍受可用内存限制。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-96",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>在 Python 中，a=10，表示 a 的值是一个十进制数。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>无进制前缀的10是十进制整数字面量。</p>\n<h4>易错点</h4>\n<p>0b、0o、0x分别表示二、八、十六进制。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-97",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>在 Python 中，字符串“老师好”的长度是 3。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>len('老师好')为3，按Unicode码位计数。</p>\n<h4>易错点</h4>\n<p>复杂表情的显示字符数量可能不同。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-98",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>大数据思维可以帮助企业预测未来趋势和行业变化，从而提前做出调整和应对策略。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>数据中的历史模式可支持趋势预测和经营调整。</p>\n<h4>易错点</h4>\n<p>预测不保证完全准确。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-99",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>大数据思维只适用于科技行业，对其他行业没有用处。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>农业、医疗、交通和零售等均可使用大数据。</p>\n<h4>易错点</h4>\n<p>不要把技术来源当作应用边界。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-100",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>数据是表示信息的具体形式，信息是数据表达的内容。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>数据是载体和表示，信息是其被解释后的意义。</p>\n<h4>易错点</h4>\n<p>数据量大不代表有效信息多。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-101",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>实体之间的联系可抽象为三类，它们是 1∶1、1∶m 和 m∶n。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>常见二元联系基数是一对一、一对多和多对多。</p>\n<h4>易错点</h4>\n<p>方向改变可能把一对多写成多对一。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-102",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>在关系模型中，实体和实体间的联系都是用关系来表示的。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>关系模型用关系即二维表表达实体及联系。</p>\n<h4>易错点</h4>\n<p>概念联系与关系表不是同一术语层次。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-103",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>数据思维可以帮助人们发现数据中的模式、趋势和关系，从而辅助决策和预测未来。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>识别模式和关系可辅助决策与预测。</p>\n<h4>易错点</h4>\n<p>相关关系不自动代表因果。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-104",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>数据思维不需要考虑数据隐私和安全问题，只需关注分析结果的准确性。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>数据使用必须兼顾隐私、安全与合规。</p>\n<h4>易错点</h4>\n<p>准确性不能替代安全要求。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-105",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>同一个关系模型中任两个元组值可以完全相同。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>在关系数据库理论（关系模型）中，一个关系本质上是元组的<strong>集合</strong>；由集合元素的互异性可知，同一个关系中任意两个元组不能完全相同（必须可由主码唯一标识）。故题干称“可以完全相同”是错误的。</p>\n<h4>做题方法</h4>\n<p>从关系模型的集合定义出发：集合不允许重复元素，因此关系中不允许完全相同的元组。</p>\n<h4>易错点</h4>\n<p>注意区分理论“关系模型（不允许重复元组）”与实际 SQL 表（若未建主键/UNIQUE 约束，数据库默认允许插入重复行）。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-106",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>关系模型的完整性约束包括实体完整性约束、字段完整性约束和参照完整性约束。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>关系模型的三类完整性约束是：<strong>实体完整性</strong>（主码非空且唯一）、<strong>参照完整性</strong>（外码值必须对应被参照表的主码值或为空）和<strong>用户定义完整性</strong>（针对具体业务语义的约束，如年龄范围）。标准三分法中并无“字段完整性约束”这一类别，故题干错误。</p>\n<h4>做题方法</h4>\n<p>熟记关系模型三大完整性约束标准名称：实体完整性、参照完整性、用户定义完整性。</p>\n<h4>易错点</h4>\n<p>将“用户定义完整性”或“域完整性”误混为“字段完整性”。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-107",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>在关系数据库中，元组也被称为字段。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>元组对应行，字段或属性对应列。</p>\n<h4>易错点</h4>\n<p>行列概念容易对调。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-108",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>数据思维是一种思考方式，强调依据数据和事实进行决策和问题解决。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>例如比较两种学习方法时，先收集可比的成绩与用时，再据此作决定，可以减少单凭印象造成的偏差。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-109",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>数据模型所描述的内容包括三个部分：数据结构、数据操作、数据约束。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>数据结构、数据操作、完整性约束是数据模型三要素。</p>\n<h4>易错点</h4>\n<p>数据模型不限于表结构。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-110",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>人工智能具体是指让机器能够像人类一样思考、学习、决策和执行任务的一门技术或学科。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>人工智能研究使机器实现学习、推理、感知和决策等能力。</p>\n<h4>易错点</h4>\n<p>模拟能力不必意味着复制人的全部意识。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-111",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>强人工智能是指在特定领域内让计算机具备某些人类智能的能力。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>特定领域的智能通常归为弱人工智能。</p>\n<h4>易错点</h4>\n<p>强人工智能强调通用性。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-112",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>弱人工智能是指让计算机拥有与人类相当乃至超越人类的智能水平，能够在各种任务中像人类一样思考、决策和创造的一种科学技术。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>跨领域的类人通用能力属于强人工智能范畴。</p>\n<h4>易错点</h4>\n<p>弱人工智能不代表性能一定弱于人类。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-113",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>强人工智能是人工智能发展的最高阶段，指的是具有远超人类智能的计算机程序，能够创造新知识、具备强大的理解、分析和解决复杂问题的能力，甚至超越人类的智能。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>远超人类总体能力通常称超人工智能，不能直接等同于强人工智能。</p>\n<h4>易错点</h4>\n<p>部分教材将强智能与超智能混用，需核对课程定义。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-114",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>人工智能的目标是开发出智能的计算机程序，让计算机能够像人类一样理解自然语言、感知环境、学习知识、推理思考、做出决策并执行任务。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>感知、理解、学习、推理和行动都是智能系统研究目标。</p>\n<h4>易错点</h4>\n<p>目标描述不是所有现有系统都已具备。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-115",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>传感器一般由敏感元件、转换元件、变换电路和辅助电路四部分组成。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "智能感知",
    "knowledge_label": "智能感知",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>PDF 判错，Word 判对。常见的三部分划分把辅助电路并入测量转换电路，也有教材将其单列为第四部分。两份材料的划分口径不同。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-116",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>安防监控、无人机导航是生物传感器的常见应用。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "智能感知",
    "knowledge_label": "智能感知",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>生物传感器使用生物识别元件；安防与无人机导航通常依赖视觉、惯性等传感器。</p>\n<h4>易错点</h4>\n<p>生物识别摄像头不等于生物传感器的全部定义。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-117",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>不同的分析决策技术适用于不同的决策场景和问题类型，在信息完备、数据可靠的情况下，模拟和头脑风暴等定性分析决策技术更为适用。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "智能感知",
    "knowledge_label": "智能感知",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>信息完备且可靠时更适合定量分析；信息不充分时定性方法有补充价值。</p>\n<h4>易错点</h4>\n<p>模拟也可为定量，题目术语不够严谨。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-118",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>信号采集模块主要用于将传感器或信号源输出的模拟信号进行采集、处理和转换成数字信号，以便于计算机或其他数字处理设备进行数据处理和分析。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "智能感知",
    "knowledge_label": "智能感知",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>采集模块完成输入信号调理、采样及模数转换等任务。</p>\n<h4>易错点</h4>\n<p>数字传感器不一定需要再次模数转换。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-119",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>智能感知系统可以通过感知和分析环境中的各种信号、数据和信息，快速识别和解决实际问题，提高生产力和生活质量。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "智能感知",
    "knowledge_label": "智能感知",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>通过采集、识别与分析环境信息支撑实际任务。</p>\n<h4>易错点</h4>\n<p>感知通常还需与决策执行结合。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-120",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>知识表示是对人类知识的一种描述，是对知识的一组约定，是一种计算机可以处理的用于描述知识的数据结构。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>知识表示将知识组织为计算机能处理的符号或数据结构。</p>\n<h4>易错点</h4>\n<p>仅存原始文字不一定完成形式化表示。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-121",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>程序性知识，也被称为描述性知识，是能够有意识地提取线索，有意识地加以回忆和陈述的知识。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>能用语言陈述的事实属于陈述性知识。程序性知识体现为如何完成某项操作，例如会骑自行车。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-122",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>知识表示的过程就是把知识编码成为某一种数据结构的过程。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>形式化编码使知识能被存储、检索和推理。</p>\n<h4>易错点</h4>\n<p>编码方法要保留语义。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-123",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>例如对于事实性知识：自然数都是大于等于零的整数。命题逻辑表示为：首先定义谓词如下：N(x):x是自然数；I(x):x 是整数；GZ(x):x 是大于等于零的数。然后根据语义，用逻辑连接符连接起来，得到原知识的命题逻辑表示：(∀x)(N(x)→(GZ(x)∧I(x)))，其中“∀”是全称量词，“∧”是合取符号。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 3,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>式中出现了变量 x、谓词 N(x) 和全称量词 ∀，属于谓词逻辑。命题逻辑把整个陈述作为一个真值单元。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-124",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>产生式表示，又称产生式规则表示，也被形象地称为 IF-THEN 表示。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>IF 后列出触发条件，THEN 后给出结论或动作。例如满足库存低于阈值的条件时，触发补货提醒。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-125",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>框架是把某一特殊事件或对象的所有知识储存在一起的一种复杂的静态数据结构。该对象用“对象-属性-属性值”来表示。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>框架将对象知识集中组织为槽及槽值等结构。</p>\n<h4>易错点</h4>\n<p>框架槽也可附默认值和过程信息。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-126",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>可扩展标记语言（eXtensible Markup language，XML）吸收了面向对象的思想，可以将对象的属性、方法、继承关系用文档类型定义（Document Typedefinitions，DTD），因此可以作为面向对象设计知识表示的实现语言。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>XML 可用嵌套元素和属性记录对象及其关系，DTD 可约束文档结构。继承等语义需要应用程序解释。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-127",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>语义网络是通过概念及其语义关系来表达知识的一种网络图。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>语义网络（Semantic Network）是一种用有向图表示知识的方法，其中<strong>节点</strong>表示概念、实体或事件，<strong>有向边</strong>表示节点之间的语义关系（如 <code>is-a</code>、<code>part-of</code> 等），故题干正确。</p>\n<h4>做题方法</h4>\n<p>核对语义网络两要素：节点（概念/对象）+ 有向边（语义关系）。</p>\n<h4>易错点</h4>\n<p>不要将语义网络与人工神经网络（ANN）混淆。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-128",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>陈述性知识也叫过程性知识，主要描述规则性知识和控制结构知识。这类知识主要用来解决做什么和怎么做的问题，具有动态的性质。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>陈述性知识描述事实，过程性知识描述步骤、规则和控制。</p>\n<h4>易错点</h4>\n<p>两种知识不能直接视为同义词。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-129",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>如果 A 是 B 的球友，B 是 C 的学生，C 坐落于 D，那么就可以得到结论“A 生活在 D这个城市”，这个过程就是知识推理。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>PDF 把沿关系链推测新关系视为知识推理。Word 判错的理由是球友未必住在同一城市，因此只能提出假设，无法必然推出 A 住在 D。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-130",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>知识图谱的基本组成单位是形如“关系—实体-关系”的三元组，以及实体及其相关属性的值对，实体间通过关系相互联结，构成网状的知识结构。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>知识图谱的基本组成单位是形如 <strong>“实体—关系—实体”</strong> 的三元组（以及“实体—属性—属性值”），而非“关系—实体—关系”，故题干错误。</p>\n<h4>做题方法</h4>\n<p>牢记知识图谱三元组标准结构：（头实体，关系，尾实体）或（实体，属性，属性值）。</p>\n<h4>易错点</h4>\n<p>未仔细核对三元组顺序，把“关系—实体—关系”错看成“实体—关系—实体”。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-131",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>对于知识：如果 x 是偶数，那么 y 是偶数。谓词逻辑可以表示为：定义命题：P：x 是偶数；Q:y是偶数，原知识表示为谓词公式 P→Q，其中的“→”是蕴含符号。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 3,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>题干定义的是两个原子命题 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span></span></span></span>、<span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.8778em;vertical-align:-0.1944em;\"></span><span class=\"mord mathnormal\">Q</span></span></span></span> 并用蕴含联结词写作 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">→</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.8778em;vertical-align:-0.1944em;\"></span><span class=\"mord mathnormal\">Q</span></span></span></span>，并未引入谓词与个体变元/量词（谓词逻辑应写作 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord text\"><span class=\"mord\">Even</span></span><span class=\"mopen\">(</span><span class=\"mord mathnormal\">x</span><span class=\"mclose\">)</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">→</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord text\"><span class=\"mord\">Even</span></span><span class=\"mopen\">(</span><span class=\"mord mathnormal\" style=\"margin-right:0.03588em;\">y</span><span class=\"mclose\">)</span></span></span></span>），因此这属于<strong>命题逻辑</strong>表示而非谓词逻辑表示，故题干错误。</p>\n<h4>做题方法</h4>\n<p>仅用命题符号（如 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.8778em;vertical-align:-0.1944em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mpunct\">,</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord mathnormal\">Q</span></span></span></span>）和联结词（<span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.3669em;\"></span><span class=\"mrel\">→</span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.75em;vertical-align:-0.1944em;\"></span><span class=\"mpunct\">,</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord\">∧</span><span class=\"mpunct\">,</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord\">∨</span><span class=\"mpunct\">,</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord\">¬</span></span></span></span>）的是命题逻辑；带谓词和变元/量词的才是谓词逻辑。</p>\n<h4>易错点</h4>\n<p>看到命题内容里出现了字母 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.625em;vertical-align:-0.1944em;\"></span><span class=\"mord mathnormal\">x</span><span class=\"mpunct\">,</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.03588em;\">y</span></span></span></span> 就误判为谓词逻辑；本题与 <code>1-120</code> 恰好互为反向陷阱。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-132",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>自动问答是利用计算机实现从一种自然语言（源语言）到另一种自然语言（目标语言）的技术。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>将一种语言转换为另一种语言是机器翻译，不是自动问答的定义。</p>\n<h4>易错点</h4>\n<p>按任务输入输出区分术语。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-133",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>语音和图像这两种形式一般经过识别后转化为文字，分别称为语音识别（SpeechRecognition）和光学字符识别（Optical Character Recognition）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>语音转写为ASR，图像中的文字识别为OCR。</p>\n<h4>易错点</h4>\n<p>一般图像识别不一定输出文字。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-134",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>NLP 是自然语言处理的简称。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>NLP表示Natural Language Processing，即自然语言处理。</p>\n<h4>易错点</h4>\n<p>与程序语言处理区分。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-135",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>C 语言、Python 和 Java 都是自然语言。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>C、Python、Java属于程序设计语言。</p>\n<h4>易错点</h4>\n<p>自然语言指汉语、英语等人类语言。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-136",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>图灵对智能问题从行为主义的角度给出了定义，这就是著名的“图灵测试”。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>图灵测试依据可观察的语言行为评价机器表现。</p>\n<h4>易错点</h4>\n<p>行为判据不同于内部意识判据。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-137",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>基于规则的机器翻译可以较好地保持原文的结构，所产生的目标语言句子结构与源文的结构关系密切，尤其对于已知的语言现象或者句法结构规范的源语言语句，具有良好的翻译效果。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>规则系统按词典和句法规则转换句子。输入结构规范且规则覆盖充分时，原文的结构关系较容易保留。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-138",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>随着计算机及其相关技术的高速发展，机器翻译即将完全替代人工翻译，达到专业高水平人工翻译水平。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>双关、语境、省略和文化背景都会影响译法。机器可辅助翻译，复杂情境下仍需人工判断。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-139",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>生成式自动问答根据用户输入的问题，从大量的语料数据中找出最为合适的内容作为答案进行回复。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>从已有语料检索匹配答案属于检索式问答。</p>\n<h4>易错点</h4>\n<p>生成式侧重模型构造答案内容。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-140",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>检索式自动问答是根据当前查询的问题，由模型自动生成相关答案进行回复。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>模型直接生成答案属于生成式，不是纯检索式。</p>\n<h4>易错点</h4>\n<p>实际系统可结合检索与生成。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-141",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>限定域自动问答限于应用在某个领域、范围或任务上，有针对性地回答问题，能提高回答的准确率。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>聚焦特定领域可利用受控知识和任务范围提高针对性。</p>\n<h4>易错点</h4>\n<p>领域外问题通常受限。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-142",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>自动问答（QuestionAnswering，QA）是指利用计算机，自动回答用户所提出的问题，以满足用户知识需求的任务。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>QA旨在对用户问题返回满足信息需求的答案。</p>\n<h4>易错点</h4>\n<p>问答不同于只返回文档列表。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-143",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>信息抽取输出的则是完整的自然语言句子，需要考虑语言的连贯和语法，甚至是逻辑。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>信息抽取主要输出实体、关系、事件等结构化信息。</p>\n<h4>易错点</h4>\n<p>生成完整连贯句子是文本生成任务特征。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-144",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>FAQ 是基于常见问题集的问答系统的简称。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>FAQ系统基于常见问题及其答案提供服务。</p>\n<h4>易错点</h4>\n<p>FAQ并不天然覆盖任意开放域问题。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-145",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>命名实体识别是利用光学和计算机技术将纸质文档中的文本转换成图像文件，然后利用图像处理技术和字符识别算法辨别图像文件上的字符，并将所获信息存在计算机文件中的一种技术。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>将纸质文档扫描为图像并识别提取为可编辑文本的技术是<strong>光学字符识别（OCR）</strong>；而**命名实体识别（NER）**属于自然语言处理任务，是从已有文本中抽取出人名、地名、机构名等实体。题干张冠李戴，故错误。</p>\n<h4>做题方法</h4>\n<p>区分输入输出模态：图像/纸质文档 → 文字是 OCR；文本 → 人名/地名/机构名等实体标签是 NER。</p>\n<h4>易错点</h4>\n<p>混淆 OCR（光学字符识别）与 NER（命名实体识别）的定义。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-146",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>词性标注是将句子中的每一个词的词性按其含义和上下文内容进行标记的文本处理技术，也就是确定每个词是名词、动词、形容词等词性的过程。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>词性标注给词赋予名词、动词等类别。</p>\n<h4>易错点</h4>\n<p>词性依赖上下文，不能只查字典固定标注。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-147",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>命名实体标签标注 BIO 集合中，B 开头的代表该实体类型标签的首字，O开头代表该类型标签的非首字，I 表示不属于实体部分。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>B表示实体起始，I表示实体内部后续部分，O表示实体外。</p>\n<h4>易错点</h4>\n<p>题干交换了I与O。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-148",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>语音识别也称为自动语音识别（Automatic Speech Recognition，ASR），它是以语音为研究对象，通过语音信号处理和模式识别让机器理解人类语言，并将其转换为计算机可输入的数字信号。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>ASR对语音进行处理并识别语言内容，通常输出文字。</p>\n<h4>易错点</h4>\n<p>不是任意声音转成数字就完成语音识别。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-149",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>词义消歧是 NLP 中一个非常基本的任务，旨在确定多义词在具体语境中的确切含义。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>词义消歧结合语境确定多义词的具体含义。</p>\n<h4>易错点</h4>\n<p>与切分词边界不同。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-150",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>中文分词就是对于给定句子中的每个谓词（动词、名词等）分析出其在句中的相应语义成分，并作相应的语义标记，如施事、受事、工具或附加语等。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>围绕谓词标记施事受事属于语义角色标注；分词只确定词语边界。</p>\n<h4>易错点</h4>\n<p>不要把多个NLP层次混合。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-151",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>微观篇章分析主要研究一篇文章内段落之间的相互关系。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>微观分析关注相邻语句的指代、衔接等局部关系。段落之间的组织通常归入宏观结构，PDF 据此判错，Word 判对。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-152",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>浅层句法分析也称为部分句法分析或语块划分，目标是识别句子中某些结构相对简单的独立成分，例如：动词短语，这些被识别出来的结构称为语块。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>浅层分析识别名词、动词短语等局部语块。</p>\n<h4>易错点</h4>\n<p>不要求建立完整深层句法树。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-153",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>在中文篇章语料库 CDTB中，将表达主要内容的论元标注为卫星，表达次要内容的论元标注为核心。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>核心承载主要内容，卫星提供辅助内容。</p>\n<h4>易错点</h4>\n<p>题干两类角色反置。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-154",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>语义角色是指论元在动词所指事件中担任的角色。主要有：施事者（Agent）、受事者（Patient）、客体（Theme）、经验者（Experiencer）、受益者（Beneficiary）、工具（Instrument）、处所（Location）、目标（Goal）和来源（Source）等。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>施事、受事、工具、处所等表示论元与事件的语义关系。</p>\n<h4>易错点</h4>\n<p>语义角色不是词性类别。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-155",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>语义角色标注的任务就是以句子的谓词为中心，研究句子中各成分与谓词之间的关系，并且用语义角色来描述它们之间的关系。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>以谓词为中心给相关论元赋予语义角色。</p>\n<h4>易错点</h4>\n<p>同一词在不同事件中角色可不同。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-156",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>信息检索是对带有情感色彩的主观性文本进行分析、处理、归纳和推理的过程。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>对主观文本的情绪倾向进行分析是情感分析，不是信息检索定义。</p>\n<h4>易错点</h4>\n<p>信息检索寻找相关信息。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-157",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>句法分析将输入句子从序列形式变为树状结构，从而可以捕捉到句子内部词语之间的远距离搭配或修饰关系。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>句法分析以树等结构表示词语之间的组合和支配关系。</p>\n<h4>易错点</h4>\n<p>树结构不等于语义必然正确。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-158",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>依存句法中的“依存”就是指词与词之间支配与被支配的非对等关系，是有方向的。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>依存边有方向，描述支配词与从属词之间的关系。</p>\n<h4>易错点</h4>\n<p>依存不是对称关系。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-159",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>镜头分辨率亦称解像力或清晰度，它是评价摄像镜头光学系统的质量指标之一，镜头分辨率越低，越能表现出图像最细微的差别。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>分辨率越高，区分细微细节的能力通常越强。</p>\n<h4>易错点</h4>\n<p>低分辨率不会增强细节。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-160",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>景深越小，清晰范围越大，背景越清晰。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>景深小意味着清晰的纵深范围小，背景更易虚化。</p>\n<h4>易错点</h4>\n<p>清晰范围与景深同向变化。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-161",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>快门是控制光线进出的闸门，快门速度快，调大光圈；快门速度慢，调小光圈。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>固定感光度和目标曝光量时，缩短曝光时间可用增大光圈补偿。若改变感光度或追求不同景深，就不必按题述方式联动。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-162",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>景深是指从距离镜头最近清晰点到最远清晰点之间的纵深。从距离镜头最近的清晰点至焦点之间的距离为后景深；从焦点至最远清晰点之间的距离为前景深。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>景深是最近与最远可接受清晰点之间的距离。焦点前为前景深，焦点后为后景深。Word 另有一句将二者颠倒，本题只判断定义。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-163",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>景深与光圈的关系是，光圈越大，景深越浅，光圈越小，景深越深。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>在焦距和物距不变时，光圈越大（F 数越小），入射光锥张角越大，离焦后弥散圆迅速变大，因此清晰范围变窄、<strong>景深越浅（越小）</strong>，常用于人像背景虚化；反之光圈越小（F 数越大），景深越大。故题干错误。</p>\n<h4>做题方法</h4>\n<p>先区分物理孔径大小与 F 数（大光圈 = 小 F 数），再记住“大光圈浅景深，小光圈深景深”。</p>\n<h4>易错点</h4>\n<p>把“光圈大（孔径大）”与“F 数值大”混为一谈。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-164",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>景深越大，清晰范围越大，背景清晰。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>较大景深覆盖更大的可接受清晰范围。</p>\n<h4>易错点</h4>\n<p>清晰仍有可接受弥散圈标准。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-165",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>随着视场角度的增大，其视野也会随之增大，而光学放大率也会随之提高。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>在感光元件尺寸 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6944em;\"></span><span class=\"mord mathnormal\">d</span></span></span></span> 固定时，视场角满足 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord text\"><span class=\"mord\">FOV</span></span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1.8em;vertical-align:-0.65em;\"></span><span class=\"mord\">2</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mop\">arctan</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"minner\"><span class=\"mopen delimcenter\" style=\"top:0em;\"><span class=\"delimsizing size2\">(</span></span><span class=\"mord\"><span class=\"mopen nulldelimiter\"></span><span class=\"mfrac\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.8801em;\"><span style=\"top:-2.655em;\"><span class=\"pstrut\" style=\"height:3em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\"><span class=\"mord mtight\">2</span><span class=\"mord mathnormal mtight\" style=\"margin-right:0.10764em;\">f</span></span></span></span><span style=\"top:-3.23em;\"><span class=\"pstrut\" style=\"height:3em;\"></span><span class=\"frac-line\" style=\"border-bottom-width:0.04em;\"></span></span><span style=\"top:-3.394em;\"><span class=\"pstrut\" style=\"height:3em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\"><span class=\"mord mathnormal mtight\">d</span></span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.4811em;\"><span></span></span></span></span></span><span class=\"mclose nulldelimiter\"></span></span><span class=\"mclose delimcenter\" style=\"top:0em;\"><span class=\"delimsizing size2\">)</span></span></span></span></span></span>。焦距 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.8889em;vertical-align:-0.1944em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.10764em;\">f</span></span></span></span> 越短（广角镜头），视场角越大，能拍到的景物范围越宽广，画面中单个物体的成像比例越小。故题干正确。</p>\n<h4>做题方法</h4>\n<p>记住光学联动链：焦距 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.8889em;vertical-align:-0.1944em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.10764em;\">f</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">↓⇒</span></span></span></span> 视场角 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.8889em;vertical-align:-0.1944em;\"></span><span class=\"mrel\">↑⇒</span></span></span></span> 视野范围 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.8889em;vertical-align:-0.1944em;\"></span><span class=\"mrel\">↑⇒</span></span></span></span> 单目标成像尺寸 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.8889em;vertical-align:-0.1944em;\"></span><span class=\"mrel\">↓</span></span></span></span>。</p>\n<h4>易错点</h4>\n<p>把广角（短焦、视野大）和长焦（视野小、拉近放大）的效果记反。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-166",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>焦距越短，视场角越大，放大倍率越小，拍摄范围越大，拍摄画面中的人越小。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>焦距 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.8889em;vertical-align:-0.1944em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.10764em;\">f</span></span></span></span> 越短，视场角越大、视野越宽，相应的光学放大倍率越<strong>小</strong>，画面中同一目标所占尺寸越小；只有长焦镜头（焦距大）才会使视场角变小、光学放大倍率变大。故题干错误。</p>\n<h4>做题方法</h4>\n<p>焦距越长 → 望远放大效果越强；焦距越短 → 广角视野越宽、放大倍率越小。</p>\n<h4>易错点</h4>\n<p>混淆视野范围变大与物体放大倍率变大（二者方向相反）。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-167",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>图像传感器利用光电元件的光电变换作用，把感光表面的光像变换成与光像成一定比例的电信号。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>图像传感器（如 CCD、CMOS）的核心功能是利用光电效应进行光电转换，将投射在感光表面上的光学图像转换为与光照强度成一定比例的电信号，故题干正确。</p>\n<h4>做题方法</h4>\n<p>区分成像链路环节：图像传感器负责“光信号 → 模拟电信号”，后续 A/D 转换器负责“模拟信号 → 数字信号”。</p>\n<h4>易错点</h4>\n<p>把光电转换环节与后续的模数转换（A/D）混为一谈。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-168",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>图像采集卡主要用于将图像信号输入计算机，并将其作为数据存储在硬盘中。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>采集卡把视频或图像信号送入计算机并可供存储。</p>\n<h4>易错点</h4>\n<p>并非一定由采集卡直接写硬盘。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-169",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>采集卡一般都是先将采集到的图像存储到硬盘中，再进行压缩，这样就可以将视频的读取和压缩同时进行，避免了重新进行数据压缩的麻烦。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>边采集边压缩是在写盘前或同时压缩，不是先全部存硬盘再压缩。</p>\n<h4>易错点</h4>\n<p>注意时间先后矛盾。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-170",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>调制传递函数（MTF）反映了调制度和图像中每个毫米线对数的关系，是衡量各种光学系统性能的最综合指标，MTF 越大，则图像质量越好。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>MTF描述对不同空间频率的对比度传递，同频率下较高MTF通常意味着更好细节对比。</p>\n<h4>易错点</h4>\n<p>不同频率间不能只比较单个数值。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-171",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>图像在空间上的离散化称为量化。即使空间上连续变化的图像离散化。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>空间坐标离散化称采样，灰度或幅值离散化称量化。</p>\n<h4>易错点</h4>\n<p>空间和幅度对应两个不同步骤。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-172",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>图像恢复的目的是力求图像保持本来面目，用来纠正图像在形成、传输、存储、记录和显示过程中产生的变质和失真。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>恢复依据退化模型尽量还原原始图像。</p>\n<h4>易错点</h4>\n<p>恢复与主观增强目的不同。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-173",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>图像增强的目的是力求图像保持本来面目，用来纠正图像在形成、传输、存储、记录和显示过程中产生的变质和失真。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>题干实际定义图像恢复；增强侧重改善视觉效果或突出特征。</p>\n<h4>易错点</h4>\n<p>增强不一定忠于原始物理图像。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-174",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>图像分割是指根据灰度、彩色、空间纹理、几何形状等特征把图像划分成若干个互不相交的区域，使这些特征在同一区域内表现出一致性或相似性，而在不同区域间表现出明显的不同。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>依据特征一致性将图像划分为区域是图像分割。</p>\n<h4>易错点</h4>\n<p>区域之间应有可区分特征。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-175",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>对样点灰度级值的离散化过程称为量化。也就是对每个样点值数码化。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>量化把采样点的连续幅值映射到有限灰度等级。</p>\n<h4>易错点</h4>\n<p>先采样空间，再量化幅度。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-176",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>图像配准是将在同一场景下，但不同时间点，或不同视角，或不同采集设备拍摄的多幅图像进行匹配。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>配准建立多时刻、多视角或多设备图像的空间对应。</p>\n<h4>易错点</h4>\n<p>不等同于把图像简单拼接。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-177",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>图像分割是指将图像划分为具有特定特征的特定区域，并对其进行描述的方法和步骤。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>分割确定目标区域及其边界，为描述和分析提供基础。</p>\n<h4>易错点</h4>\n<p>特征提取和分割相关但不同。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-178",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>光通量与 F 值的平方成正比关系，F 值越大，光通量越大。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>光圈数定义为 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">F</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.10764em;\">f</span><span class=\"mord\">/</span><span class=\"mord mathnormal\" style=\"margin-right:0.02778em;\">D</span></span></span></span>（<span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.8889em;vertical-align:-0.1944em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.10764em;\">f</span></span></span></span> 为焦距，<span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.02778em;\">D</span></span></span></span> 为有效通光孔径）。镜头通光面积 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.05764em;\">S</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">∝</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.8141em;\"></span><span class=\"mord\"><span class=\"mord mathnormal\" style=\"margin-right:0.02778em;\">D</span><span class=\"msupsub\"><span class=\"vlist-t\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.8141em;\"><span style=\"top:-3.063em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1.0641em;vertical-align:-0.25em;\"></span><span class=\"mopen\">(</span><span class=\"mord mathnormal\" style=\"margin-right:0.10764em;\">f</span><span class=\"mord\">/</span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">F</span><span class=\"mclose\"><span class=\"mclose\">)</span><span class=\"msupsub\"><span class=\"vlist-t\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.8141em;\"><span style=\"top:-3.063em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">∝</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1.0641em;vertical-align:-0.25em;\"></span><span class=\"mord\">1/</span><span class=\"mord\"><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">F</span><span class=\"msupsub\"><span class=\"vlist-t\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.8141em;\"><span style=\"top:-3.063em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span></span></span></span></span></span></span></span>，因此光通量与 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">F</span></span></span></span> 值的<strong>平方</strong>成反比（<span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">F</span></span></span></span> 值每增大 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:1.04em;vertical-align:-0.1328em;\"></span><span class=\"mord sqrt\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.9072em;\"><span class=\"svg-align\" style=\"top:-3em;\"><span class=\"pstrut\" style=\"height:3em;\"></span><span class=\"mord\" style=\"padding-left:0.833em;\"><span class=\"mord\">2</span></span></span><span style=\"top:-2.8672em;\"><span class=\"pstrut\" style=\"height:3em;\"></span><span class=\"hide-tail\" style=\"min-width:0.853em;height:1.08em;\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"400em\" height=\"1.08em\" viewBox=\"0 0 400000 1080\" preserveAspectRatio=\"xMinYMin slice\"><path d=\"M95,702\nc-2.7,0,-7.17,-2.7,-13.5,-8c-5.8,-5.3,-9.5,-10,-9.5,-14\nc0,-2,0.3,-3.3,1,-4c1.3,-2.7,23.83,-20.7,67.5,-54\nc44.2,-33.3,65.8,-50.3,66.5,-51c1.3,-1.3,3,-2,5,-2c4.7,0,8.7,3.3,12,10\ns173,378,173,378c0.7,0,35.3,-71,104,-213c68.7,-142,137.5,-285,206.5,-429\nc69,-144,104.5,-217.7,106.5,-221\nl0 -0\nc5.3,-9.3,12,-14,20,-14\nH400000v40H845.2724\ns-225.272,467,-225.272,467s-235,486,-235,486c-2.7,4.7,-9,7,-19,7\nc-6,0,-10,-1,-12,-3s-194,-422,-194,-422s-65,47,-65,47z\nM834 80h400000v40h-400000z\"/></svg></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.1328em;\"><span></span></span></span></span></span></span></span></span> 倍，进光量减半），而非简单的线性反比。故题干错误。</p>\n<h4>做题方法</h4>\n<p>由 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.02778em;\">D</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.10764em;\">f</span><span class=\"mord\">/</span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">F</span></span></span></span> 和圆面积 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.05764em;\">S</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1.0641em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.03588em;\">π</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\" style=\"margin-right:0.02778em;\">D</span><span class=\"mord\">/2</span><span class=\"mclose\"><span class=\"mclose\">)</span><span class=\"msupsub\"><span class=\"vlist-t\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.8141em;\"><span style=\"top:-3.063em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span></span></span></span></span></span></span></span> 推出光通量 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.4306em;\"></span><span class=\"mrel\">∝</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1.0641em;vertical-align:-0.25em;\"></span><span class=\"mord\">1/</span><span class=\"mord\"><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">F</span><span class=\"msupsub\"><span class=\"vlist-t\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.8141em;\"><span style=\"top:-3.063em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span></span></span></span></span></span></span></span>。</p>\n<h4>易错点</h4>\n<p>忽略圆面积与直径的平方关系，误以为光通量与 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">F</span></span></span></span> 成一次反比。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-179",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>线性回归是利用数理统计中回归分析，来确定两种或两种以上变量间相互依赖的定量关系的一种统计分析方法。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>线性回归以对参数线性的模型描述变量间定量关系。</p>\n<h4>易错点</h4>\n<p>相关拟合不证明因果。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-180",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>聚类是研究（样品或指标）分类问题的一种统计分析方法。聚类按照某个指标（如样本之间的距离）把数据集分割成不同的类或者簇，使类内元素的相似性尽可能的大，类间元素的相似性尽可能小，通过这样来对相似的数据进行归簇，从而达到聚类的效果。聚类分析起源于分类学，是一种无监督学习，即数据不需要有标签即可。它与分类不同，分类是对有标签的数据进行的，是一种有监督学习。聚类不知道数据会分为几类，更不清楚是哪几类。通过聚类分析将数据或者说用户聚合成几个群体，那就是几个类了。举个例子，一堆人站在这里，没有标签，可以采用聚类来对这群人分组，比如选取身高这个指标来聚类。而如果是分类，比如男女分，按照每个人的性别标签即可。聚类不需要标签，只要自己选择一个指标，按指标来分簇即可。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>聚类依据相似程度自动分组，不要求事先给出类别标签。分类则从带标签的样本学习如何给新样本分配类别。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-181",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>分类问题通常有有限个（离散）分类结果，机器学习到的目的就是为了训练分类器。评价指标是识别精确率和召回率。常用的分类算法包括 k 近邻法、感知机、朴素贝叶斯法、决策树、决策列表、逻辑斯谛回归模型、支持向量机、提升方法、贝叶斯网络、神经网络等。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>分类器输出离散标签。精确率看预测为正的样本中多少真的为正，召回率看真正的正样本中找回了多少。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-182",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>机器学习的根本任务是通过从数据中学习和改善而不是被明确编程来执行特定任务。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>机器学习从数据经验中改进任务表现，而非逐条手写全部规则。</p>\n<h4>易错点</h4>\n<p>训练流程仍需要程序和人为设计。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-183",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>回归问题的目的是为了得到输入到输出的函数。如果一个点的自变量不只是 x 了，而是x1、x2、x3…xn 可能有 n 个自变量，这时要得到 f(x、x1、x2、x3…xn)这条曲线就适用于回归问题。一般的 SVM、BP、极限学习机等均可以作为回归问题的算法。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>回归用一个或多个特征预测连续数值。例如用面积和楼龄预测房价，多变量时拟合的可以是曲面。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-184",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>序列标注问题是自然语言处理中最常见的问题。词性标注看作一个序列标注问题时，线性序列就是输入的文本，可以把一个词看做线性序列的一个元素。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>给输入序列各元素赋标签，词性标注是典型例子。</p>\n<h4>易错点</h4>\n<p>与给整段文本一个类别不同。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-185",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>线性回归适用于解决分类问题。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>线性回归主要用于连续值预测，分类通常采用逻辑回归等模型。</p>\n<h4>易错点</h4>\n<p>额外阈值能构造分类器，但不改变基础任务定位。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-186",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>机器学习主要研究计算机如何模拟或实现人类的学习行为，以获取新的知识或技能，重新组织已有的知识结构使之不断改善自身的性能。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>从经验中获取知识、技能并改善性能符合机器学习定义。</p>\n<h4>易错点</h4>\n<p>学习不是简单存储全部样本。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-187",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>K-Means 是发现给定数据集的 K 个簇的聚类算法，之所以称之为 K-均值是因为它可以发现 K个不同的簇，且每个簇的中心采用簇中所含值的均值计算而成。KMeans最核心的部分就是先固定中心点，调整每个样本所属的类别来减少J，再固定每个样本的类别，调整中心点继续减小 J 两个过程交替循环，J单调递减直到最（极）小值，中心点和样本划分的类别同时收敛。K均值算法对于选择初始质心的位置对最终结果具有较高的敏感性。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>K-Means 以簇内误差平方和 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.09618em;\">J</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1.3868em;vertical-align:-0.4056em;\"></span><span class=\"mop\"><span class=\"mop op-symbol small-op\" style=\"position:relative;top:0em;\">∑</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.9812em;\"><span style=\"top:-2.4003em;margin-left:0em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\"><span class=\"mord mathnormal mtight\" style=\"margin-right:0.03148em;\">k</span><span class=\"mrel mtight\">=</span><span class=\"mord mtight\">1</span></span></span></span><span style=\"top:-3.2029em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\"><span class=\"mord mathnormal mtight\" style=\"margin-right:0.07153em;\">K</span></span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.2997em;\"><span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mop\"><span class=\"mop op-symbol small-op\" style=\"position:relative;top:0em;\">∑</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.1786em;\"><span style=\"top:-2.4003em;margin-left:0em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\"><span class=\"mord mtight\"><span class=\"mord mathnormal mtight\">x</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3281em;\"><span style=\"top:-2.357em;margin-left:0em;margin-right:0.0714em;\"><span class=\"pstrut\" style=\"height:2.5em;\"></span><span class=\"sizing reset-size3 size1 mtight\"><span class=\"mord mathnormal mtight\">i</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.143em;\"><span></span></span></span></span></span></span><span class=\"mrel mtight\">∈</span><span class=\"mord mtight\"><span class=\"mord mathnormal mtight\" style=\"margin-right:0.07153em;\">C</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3448em;\"><span style=\"top:-2.3488em;margin-left:-0.0715em;margin-right:0.0714em;\"><span class=\"pstrut\" style=\"height:2.5em;\"></span><span class=\"sizing reset-size3 size1 mtight\"><span class=\"mord mathnormal mtight\" style=\"margin-right:0.03148em;\">k</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.1512em;\"><span></span></span></span></span></span></span></span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.4056em;\"><span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord\">∥</span><span class=\"mord\"><span class=\"mord mathnormal\">x</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3117em;\"><span style=\"top:-2.55em;margin-left:0em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mathnormal mtight\">i</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.15em;\"><span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span><span class=\"mbin\">−</span><span class=\"mspace\" style=\"margin-right:0.2222em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1.0641em;vertical-align:-0.25em;\"></span><span class=\"mord\"><span class=\"mord mathnormal\">μ</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3361em;\"><span style=\"top:-2.55em;margin-left:0em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mathnormal mtight\" style=\"margin-right:0.03148em;\">k</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.15em;\"><span></span></span></span></span></span></span><span class=\"mord\"><span class=\"mord\">∥</span><span class=\"msupsub\"><span class=\"vlist-t\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.8141em;\"><span style=\"top:-3.063em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span></span></span></span></span></span></span></span> 为目标函数，通过交替执行“固定质心重分配样本”和“固定簇更新质心均值”两步使 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.09618em;\">J</span></span></span></span> 单调不增，有限步内收敛（通常为局部极小值）。因目标函数非凸，最终结果对初始质心位置敏感，故题干正确。</p>\n<h4>做题方法</h4>\n<p>掌握 K-Means 迭代收敛机制与两大局限：易陷入局部最优、对初始质心敏感（常用 K-Means++ 改进）。</p>\n<h4>易错点</h4>\n<p>误以为 K-Means 一定能收敛到全局最优解。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-188",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p><img src=\"/question-banks/pta_V2611/1-185.png\" alt=\"图片.png\" title=\"图片.png\" loading=\"lazy\"></p>\n<p>上图是贝叶斯公式计算的步骤，主要涉及先验概率和条件概率的计算。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 3,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>每 300 辆车中约有 100 辆货车、200 辆客车。预计各有 2 辆修车，故修车车辆中货车占 2÷(2+2)=1/2。计算时保留分数可以避免图中小数近似带来的误差。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-189",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>准确率相关指标是在模型评估时最受关注的指标，它可以直接反映一个模型对于样本数据的学习情况，是一种标准化的检验。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>按分类教学口径，准确率等指标常用于评估模型效果。</p>\n<h4>易错点</h4>\n<p>不平衡分类不能只看准确率，回归也不适用该指标。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-190",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>强化学习（Reinforcement Learning，RL），又称再励学习、评价学习或增强学习，是机器学习的范式和方法论之一，用于描述和解决智能体在与环境的交互过程中通过学习策略以达成回报最大化或实现特定目标的问题。换句话说，强化学习是一种学习如何从状态映射到行为，以使得获取的奖励最大的学习机制。这样的一个智能体需要不断地在环境中进行实验，通过环境给予的反馈（奖励）不断优化状态-行为的对应关系。因此，反复实验和延迟奖励是强化学习最重要的两个特征。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>智能体与环境交互，借助奖励优化长期累计回报。</p>\n<h4>易错点</h4>\n<p>即时奖励最大不等于长期回报最大。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-191",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>贝叶斯分类器是一种最基本的统计分类方法，其分类原理是通过对象的先验概率，利用贝叶斯公式计算该对象属于某一类的概率，选择具有最大概率的类作为该对象所属的类。贝叶斯分类器的训练过程涉及计算特征的条件概率和类别的先验概率。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>结合类别先验和类条件概率求后验，再选后验最大的类别。</p>\n<h4>做题方法</h4>\n<p>先写概率对应的事件；信息量用负对数判断方向，贝叶斯题先写先验与条件概率，再求全概率和后验。</p>\n<h4>易错点</h4>\n<p>朴素贝叶斯还引入特征条件独立假设。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-192",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>深度学习是机器学习的一个子领域，它使用多层神经网络进行模型训练和预测。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "深度学习",
    "knowledge_label": "深度学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>深度学习是机器学习中以多层表示学习为核心的分支。</p>\n<h4>易错点</h4>\n<p>并非所有机器学习都是深度学习。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-193",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p><img src=\"/question-banks/pta_V2611/1-190-1.png\" alt=\"图片.png\" title=\"图片.png\" loading=\"lazy\"></p>\n<p>（1）生物神经元图</p>\n<p><img src=\"/question-banks/pta_V2611/1-190-2.png\" alt=\"图片.png\" title=\"图片.png\" loading=\"lazy\"></p>\n<p>（2）MP神经元模型</p>\n<p><img src=\"/question-banks/pta_V2611/1-190-3.png\" alt=\"图片.png\" title=\"图片.png\" loading=\"lazy\"></p>\n<p>（3）BP神经网络</p>\n<p>神经网络的发展正是由单个生物神经元的研究，到单层多个输入产生一个输出的MP神经元模型，再发展到包含多层BP神经网络。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "深度学习",
    "knowledge_label": "深度学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>第一幅展示树突和轴突，第二幅把多个输入加权求和后与阈值比较，第三幅包含隐藏层。BP 表示用误差反向传播来更新各层权重。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-194",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>卷积神经网络在各领域均有广泛应用：在图像识别领域，卷积神经网络可以识别图片中的物体、人脸等特征，具有很高的准确率；在人脸识别、语音识别等领域，也有着广泛的应用。通过不断优化网络结构和参数，卷积神经网络已成为计算机视觉和自然语言处理等领域的重要工具。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "深度学习",
    "knowledge_label": "深度学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>卷积核在不同位置重复使用，从局部边缘逐层提取轮廓和物体特征。同样的局部模式提取方法也可用于语音频谱等数据。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-195",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>生成对抗网络（Generative Adversarial Networks，GAN）是一种深度学习模型。它的基本思想是通过两个神经网络模型相互对抗，让一个模型生成可以欺骗另一个模型的数据，从而实现生成新数据的目的。在 GAN 的训练过程中，生成器与判别器相互对抗，生成器不断生成假数据试图欺骗判别器，而判别器则不断学习怎样区分真实数据与假数据。GAN 的基本架构分为生成器和判别器两个部分。生成器负责生成假数据，判别器负责判断数据的真假。GAN 的特点是具有很强的生成能力，可以生成非常逼真的图像、音频、文本等数据，甚至可以生成逼真的虚拟人物。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "深度学习",
    "knowledge_label": "深度学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>生成器尝试生成逼真的样本，判别器学习区分真实和生成的样本。两者交替训练，判别结果为生成器提供改进信号。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-196",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>深度学习框架是一种界面、库或工具，无需深入了解底层算法的细节，就能够快速地构建深度学习模型。像 Caffe、Tensorflow 等。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "深度学习",
    "knowledge_label": "深度学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>TensorFlow、Caffe等提供建模、训练与计算工具。</p>\n<h4>易错点</h4>\n<p>框架降低门槛但不能替代模型理解。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-197",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>过拟合和欠拟合两个指标可以评估模型的泛化能力。过拟合：模型在训练集上表现良好，而在测试集或者验证集上表现不佳。这就是说，模型对样本学习有些过度了，已经进入了死记硬背的程度，而不是掌握了普适规律，这个时候可以说泛化能力比较差。欠拟合：在训练集和测试集上的表现都不好。这就是说模型连最基本的内容都没有学到。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>训练好而验证差提示过拟合，两者都差提示欠拟合。</p>\n<h4>易错点</h4>\n<p>它们是诊断状态，不是两个独立数值指标。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-198",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>将来自多个数据源的数据构成统一的数据结构或数据表的过程叫数据分析。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>把多源数据统一到共同结构称数据集成。</p>\n<h4>易错点</h4>\n<p>数据分析是后续发现规律与价值。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-199",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>将来自多个数据源的数据构成统一的数据结构或数据表的过程叫数据集成。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>统一多源数据的结构与语义是集成任务。</p>\n<h4>易错点</h4>\n<p>合并文件不一定解决语义冲突。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-200",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>大数据的一个特征是数据价值密度高。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>大数据常具有低价值密度，需要分析提取有效价值。</p>\n<h4>易错点</h4>\n<p>总价值高不等于密度高。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-201",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>数据量巨大是大数据的特征之一。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>Volume即数据规模巨大，是常见大数据特征。</p>\n<h4>易错点</h4>\n<p>规模阈值取决于技术和场景。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-202",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>大数据的数据类型单一。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>Variety强调结构化、半结构化和非结构化数据并存。</p>\n<h4>易错点</h4>\n<p>不是类型单一。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-203",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>大数据的数据类型丰富因此处理速度比较低。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>多样性不必然导致处理速度低，Velocity强调高速产生与及时处理需求。</p>\n<h4>易错点</h4>\n<p>数据特征与处理性能不能直接画等号。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-204",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>数据预处理可以保证数据模型的准确性。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>PDF 按预处理能改善模型质量判对。清理异常值、补齐缺失项能减少干扰，但“保证”表述过强，样本偏差或模型选择不当仍会影响准确性。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-205",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>大部分机器学习模型均支持缺失值。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>许多算法需补齐、删除或显式处理缺失值，不能直接假设普遍支持。</p>\n<h4>易错点</h4>\n<p>部分树模型支持缺失值，不代表所有模型。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-206",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>研究高性能、可扩展、自适应、高可靠和高可用的大数据存储与管理机制是大数据技术的重要方向之一。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>性能、可扩展性、可靠性与可用性是存储管理的重要目标。</p>\n<h4>易错点</h4>\n<p>高可用与备份是相关但不同的要求。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-207",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>数据类型转换和样本去冗余均在数据清洗过程中完成。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>广义清洗流程可含类型规范化和去重，以减少不一致与冗余。</p>\n<h4>易错点</h4>\n<p>严格流程也可把类型转换单列为数据变换。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-208",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>大数据处理最重要的环节是数据分析。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>按课程流程，分析是从数据获得知识价值的核心环节。</p>\n<h4>易错点</h4>\n<p>最重要属于场景化评价，不是普遍定理。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-209",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>大数据分析的使用者有大数据分析专家，同时还有普通用户，他们二者中只有普通用户对于大数据分析最基本的要求是可视化分析。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>专家和普通用户都可受益于可视化。</p>\n<h4>易错点</h4>\n<p>只有普通用户的排他限定错误。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-210",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>大数据处理最重要的环节是数据集成。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>集成是基础步骤，课程通常把数据分析视为价值实现核心。</p>\n<h4>易错点</h4>\n<p>环节重要性依任务而变。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-211",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>高德地图导航系统属于大数据技术应用案例之一。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>导航可结合路网、定位和交通流数据提供服务。</p>\n<h4>易错点</h4>\n<p>不是仅存静态地图。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-212",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>大数据技术将个人的生活行为习惯投射在网络中，使得用户失去了安全感，给用户的隐私带来了更大的威胁。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>行为数据的汇聚分析可能扩大个人隐私暴露风险。</p>\n<h4>易错点</h4>\n<p>风险不代表每个用户必然失去安全感。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-213",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>大数据安全主要是保障数据不被窃取、破坏和滥用，以及确保大数据系统的安全可靠运行。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>保护机密性、完整性、合理使用及系统可用性属于安全目标。</p>\n<h4>易错点</h4>\n<p>安全不仅防窃取。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-214",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>互联云是一种全球性联通的“云中云”，是基于现有云基础设施的一种扩展和延伸。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>互联云强调不同云基础设施之间互通，让用户能跨云访问资源或调度任务。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-215",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>云计算是一种对信息资源的使用，并按使用量付费的商业模式。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>云计算通过网络将计算、存储、软件等 IT 资源以服务形式提供，用户无需自建全部基础设施，而是按实际使用量付费（Pay-as-you-go），这是云计算核心的商业模式特征，故题干正确。</p>\n<h4>做题方法</h4>\n<p>抓住云计算的核心商业特征：资源服务化、按需自助获取、按使用量计费。</p>\n<h4>易错点</h4>\n<p>不要把云计算等同于单纯的远程硬件租赁，它强调弹性伸缩与按量计费的服务模式。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-216",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>为了确保大数据的安全性，需要进一步完善大数据安全相关法律体系建设。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>健全制度和法律体系是数据安全治理的重要方面。</p>\n<h4>易错点</h4>\n<p>本题是一般原则，并非引用某条具体法律。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-217",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>公有云、私有云、混合云、互联云共同发展、相互补充。他们长期共存，优势互补，共同服务于企业用户。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>公有云便于弹性扩展，私有云便于内部控制，混合云组合两者，互联云进一步支持跨云协作。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-218",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>社交网络数据分析是基于社交网络的海量数据衍生的服务型产品，但是同时它反过来也为社交网络提供了巨大的参考价值。社交网络可以根据对社交数据的分析结果，进一步开发适合用户需求的应用和功能，提高用户和平台的“黏着”度。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>用户行为与关系分析可用于改进功能和服务。</p>\n<h4>易错点</h4>\n<p>效果评估需兼顾隐私。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-219",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>分类知识是反映同类事物共同性质的特征知识和不同事物之间的差异型特征知识。数据分类、聚类目前一般使用深度学习和统计机器学习方法。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>分类刻画类别共性与差异，可用统计学习或深度学习建立模型。</p>\n<h4>易错点</h4>\n<p>一般使用不排除规则等其他方法。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-220",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>聚类就是将抽象对象的集合分为相似对象组成的多个类的过程，聚类过程生成的簇称为一组数据对象的集合。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>聚类将相似对象归到同一簇，使簇内相似度较高、簇间差异较大。例如按购买习惯自动划分顾客群体。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-221",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>数据挖掘起源于多种学科，其中最主要来源于统计学中的抽样、估计和假设检验和人工智能、模式识别和机器学习的搜索算法、建模技术和学习理论等两大领域。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>统计学、人工智能、模式识别和机器学习共同支撑数据挖掘。</p>\n<h4>易错点</h4>\n<p>实际还包括数据库等学科来源。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-222",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>关联知识是指类别特征的概括性描述知识，根据数据的微观特性发现其表征的、普遍性的，较高层次概念的、中观的和宏观的知识，反映同类事物的共同性质，是对数据的概括、精练和抽象。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>对类别共同性质进行高层概括属于概括性知识，不是关联知识定义。</p>\n<h4>易错点</h4>\n<p>关联关注属性或事件间联系。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-223",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>关联知识反映一个事件和其他事件之间依赖或关联的知识。如果两项或多项属性之间存在关联，那么其中一项属性值就可以依据其他属性值进行预测。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>若购买甲商品的顾客也常购买乙商品，就能提取一条关联规则。这种共现关系本身不能证明因果。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-224",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>数字营销也是一种大数据分析的主要应用方式，其主要通过互联网等渠道，帮助企业分析用户数据，获取用户对产品的意见，分析用户的需求，为产品和服务质量的提升做量化的数据分析，从而精准、高效地提升营销水平，为企业创造更多效益。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>浏览、点击和购买记录可用于划分受众、选择投放渠道，再通过转化率衡量营销效果。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-225",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>推荐系统可以为每个用户推荐其感兴趣的产品，同时也将每个产品呈现到感兴趣的用户面前，实现用户和产品的双赢。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>推荐匹配用户偏好与候选物品，帮助用户发现内容。</p>\n<h4>易错点</h4>\n<p>兴趣随时间变化，不能只依静态标签。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-226",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>由于网络资源丰富、信息散乱，有价值的信息嵌于各种复杂的网页之中，因此需要编写程序来提取目标文本。文本挖掘就是挖掘文本信息中潜在的、有价值的信息。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>从文本中发现潜在有价值模式和知识属于文本挖掘。</p>\n<h4>易错点</h4>\n<p>网页采集只是数据获取，非全部挖掘过程。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-227",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>时间序列是大数据研究领域常见的一种数据类型，时间序列数据的分析、预测与数据挖掘关系到工业生产、政策决策、交通控制、预防灾害等日常生活生产环节。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>按时间组织的观测可用于预测、异常检测及决策。</p>\n<h4>易错点</h4>\n<p>时间顺序不能在训练测试划分中随意打乱。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-228",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>偏差型知识对差异和极端特例进行描述，揭示事物偏离常规的异常现象，如标准类外的特例、数据聚类外的离群值等。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>离群点和异常模式揭示偏离常规的现象。</p>\n<h4>易错点</h4>\n<p>异常不一定是错误，也可能有业务价值。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:1-229",
    "subject": 1008,
    "type": 2,
    "content": "<div class=\"bank-markdown\"><p>分类：是数据挖掘常用的分析方法，是在给定数据集基础上构建分类函数或分类模型，该函数或模型能够把数据归类为给定类别中的某一种类别。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "T",
        "txt": "对"
      },
      {
        "id": 2,
        "xx": "F",
        "txt": "错"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>先用已知类别的样本学习判别规则，再给新样本分配标签。例如根据已标注邮件训练垃圾邮件分类器。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-1",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>世界上第一台电子数字计算机 ENIAC 使用的电子元件是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>电子管</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>晶体管</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>集成电路</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>大规模集成电路</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>ENIAC主要使用电子管，对应第一代计算机。</p>\n<h4>易错点</h4>\n<p>不要误选第二代的晶体管。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-2",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>第二代计算机使用的电子元件是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>电子管</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>集成电路</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>晶体管</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>大规模集成电路</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>第二代以晶体管替代电子管。</p>\n<h4>易错点</h4>\n<p>按电子管、晶体管、集成电路、大规模集成电路排序。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-3",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>第四代计算机的构成元件是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>超大规模集成电路</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>电子管</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>晶体管</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>集成电路</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>第四代的主要器件是大规模与超大规模集成电路。</p>\n<h4>易错点</h4>\n<p>不是第三代的一般集成电路口径。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-4",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>以下哪个不属于未来新型计算机（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>生物计算机</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>纳米计算机</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>量子计算机</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>巨型计算机</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>巨型计算机按性能规模分类，其他项按新计算载体或技术路线分类。</p>\n<h4>易错点</h4>\n<p>不要把高性能计算机当成全新计算原理。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-5",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>第三代计算机使用的构成元件是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>电子管</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>晶体管</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>集成电路</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>大规模集成电路</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>第三代采用集成电路。</p>\n<h4>易错点</h4>\n<p>与第四代大规模集成电路区别。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-6",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下面哪一项不属于信息技术？（）</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>传感技术</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>计算机技术</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>建筑设计技术</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>通信技术</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>课程列举的基础信息技术包括传感、计算机和通信，建筑设计不是该三分法项目。</p>\n<h4>易错点</h4>\n<p>建筑设计可使用IT，但不是同层基础类别。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-7",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下面哪一项不属于信息的特点（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>当概率为 1 时，百分百发生的事，地球人都知道，所以信息量为 0。</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>知道的人越多，信息量就越大。</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>当一个消息是由多个独立的小消息组成时，那么这个消息所含信息量应等于各小消息所含信息量的和。</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>消息 x 发生的概率 P(x) 越大，信息量越小；反之，发生的概率越小，信息量就越大。可见，信息量和消息发生的概率是相反的关系。</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>由香农自信息量公式 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.07847em;\">I</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\">x</span><span class=\"mclose\">)</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord\">−</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mop\"><span class=\"mop\">lo<span style=\"margin-right:0.01389em;\">g</span></span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.207em;\"><span style=\"top:-2.4559em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.2441em;\"><span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\">x</span><span class=\"mclose\">)</span></span></span></span> 逐项检验：</p>\n<ul>\n<li><strong>A 正确</strong>：必然事件 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\">x</span><span class=\"mclose\">)</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6444em;\"></span><span class=\"mord\">1</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">⇒</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.07847em;\">I</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\">x</span><span class=\"mclose\">)</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.9386em;vertical-align:-0.2441em;\"></span><span class=\"mord\">−</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mop\"><span class=\"mop\">lo<span style=\"margin-right:0.01389em;\">g</span></span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.207em;\"><span style=\"top:-2.4559em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.2441em;\"><span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord\">1</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:0.6444em;\"></span><span class=\"mord\">0</span></span></span></span>；</li>\n<li><strong>B 错误</strong>：消息发生概率越小，不确定性越大，信息量应越大，而非越小；</li>\n<li><strong>C 正确</strong>：独立消息联合概率相乘，取负对数后信息量相加（可加性）；</li>\n<li><strong>D 正确</strong>：事件越确定（概率越大），信息量越小。</li>\n</ul>\n<p>本题选“不正确的”，故为 <strong>B</strong>。</p>\n<h4>做题方法</h4>\n<p>直接用 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.07847em;\">I</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\">x</span><span class=\"mclose\">)</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord\">−</span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mop\"><span class=\"mop\">lo<span style=\"margin-right:0.01389em;\">g</span></span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.207em;\"><span style=\"top:-2.4559em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.2441em;\"><span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\">x</span><span class=\"mclose\">)</span></span></span></span> 逐项代入验证单调性、零点与可加性。</p>\n<h4>易错点</h4>\n<p>注意题干问的是“不正确的是”，不要误选正确描述。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-8",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>关于哥尼斯堡七桥问题，著名数学家欧拉对该问题做了一个抽象：“顶点”为陆地，“边”为连接两块陆地的桥梁。这个抽象被称为“图”，并定义了顶点的“度”为连接一个顶点的边的数量。哥尼斯堡七桥问题，给我们的启示是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>一个具体问题应该进行数学抽象，基于数学抽象进行问题求解</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>一个具体问题的求解方法，进行数学建模后，可反映出一类问题的求解方法，例如哥尼斯堡七桥问题的求解方法，建立“图”后，可反映任意 n 座桥的求解方法</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>一个具体问题的求解，进行数学建模后，通过模型中的性质分析可以判断该问题是否有解，如果有解，则可以进行计算；而如果无解，则无需进行计算</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>其它三个选项都正确</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>把桥与陆地抽象为边与点可建模、推广并分析可解性，A至C都成立。</p>\n<h4>易错点</h4>\n<p>连通图存在欧拉路径需奇度顶点为0或2个。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-9",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>以下哪一项不属于计算思维的核心元素（）？</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>判断</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>模式识别</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>算法</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>分解</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>分解、模式识别、抽象、算法是常见四要素，判断不在该列表。</p>\n<h4>易错点</h4>\n<p>判断虽是一般思维活动，却非本题命名要素。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-10",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>以下不属于三大科学思维之一的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>计算思维</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>实验思维</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>理论思维</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>代码思维</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>理论思维重推演，实验思维重观察验证，计算思维重建模和自动求解。写代码是实现手段。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-11",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>有关计算思维的描述中正确的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>计算思维就是学会使用计算机</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>计算思维是运用计算机科学的基础概念进行问题求解、系统设计以及人类行为理解等涵盖计算机科学之广度的一系列思维活动</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>计算思维只适用于计算机专业学生</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>计算思维就是编程能力</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>用计算机科学的概念求解问题、设计系统和理解行为，都属于计算思维。仅会操作软件或编程不能涵盖这些活动。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-12",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下列不属于计算思维核心方法的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>抽象</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>分解</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>复制</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>算法</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>抽象提取关键特征，分解缩小任务规模，算法明确求解步骤。复制只是在重复已有内容。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-13",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>计算思维中“分解”的主要含义是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>将复杂问题分解为更小、更易处理的子问题</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>直接背诵问题的答案</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>忽略问题的关键细节</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>只依靠直觉解决问题</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>例如把购物系统拆成商品检索、订单和支付三个子任务，每个子任务都能独立分析。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-14",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下列哪一项不属于计算思维的主要组成部分（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>模式识别</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>抽象</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>算法设计</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>随机猜测</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>模式识别发现共性，抽象保留要素，算法设计给出步骤。随机猜测缺少系统的求解依据。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-15",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下列关于算法的描述中正确的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>算法是计算机的硬件组成</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>算法是解决问题的一系列清晰、有限的步骤</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>算法只能用于数学计算</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>算法不需要明确定义</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>算法必须清楚说明每一步操作，并在有限步内结束。排序和路径规划也是算法的应用。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-16",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>计算思维中“抽象”的主要作用是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>只关注问题的表面现象</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>把所有问题都看成一样</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>忽略不重要的细节，提取问题的本质特征</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>增加问题的复杂度</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>地铁线路图保留站点和换乘关系，略去沿途建筑等细节，正体现了抽象的作用。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-17",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>计算思维中“模式识别”通常是指（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>在大量数据或问题中发现规律和趋势</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>完全凭运气解决问题</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>只处理单个孤立的问题</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>拒绝使用任何工具</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>从多道题中发现相同的求解结构，进而复用已有方法，就是模式识别。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-18",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下列关于计算思维应用范围的描述中正确的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>计算思维只能在编程中使用</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>计算思维可以应用于日常生活、科学研究、工程设计等多个领域</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>计算思维与日常生活无关</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>计算思维只适合解决数学题</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>安排行程、模拟天气和设计桥梁都需要抽象与分解，说明这种方法可以跨领域使用。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-19",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>将一个问题转化为一系列清晰步骤来解决，主要体现的是计算思维中的（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>分解</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>抽象</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>模式识别</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>算法</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>分解回答有哪些子任务，算法进一步规定执行顺序、判断条件和结束条件。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-20",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下列关于计算思维的理解中正确的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>计算思维就是记住所有计算机知识</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>计算思维就是会安装电脑系统</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>计算思维强调用计算机科学的方法分析和解决问题</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>计算思维就是打字速度快</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>将现实任务建模、寻找规律并设计求解过程，才体现出运用计算机科学方法解决问题的能力。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-21",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下面问题（）不能使用贪心算法解决。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>单源最短路径问题</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>背包问题</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>教室调度问题</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>N 皇后问题</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 3,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>N 皇后问题中，当前合法的位置可能堵死后续选择，通常需要回溯。题中的背包按物品可分割理解，0-1 背包也不能保证贪心得到最优解。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-22",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在画流程图时，某一个条件有多种执行结果时应用（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>顺序结构</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>选择结构</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>循环结构</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>不确定的结构</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>依据条件走不同分支属于选择结构。</p>\n<h4>易错点</h4>\n<p>重复执行才是循环。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-23",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下列不属于算法表示工具的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>自然语言</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>机器语言</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>伪代码</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>流程图</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>按常见课程分类，机器语言不是通常列举的高层算法描述工具。</p>\n<h4>易错点</h4>\n<p>机器语言当然可实现算法，题目分类有教学口径限制。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-24",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>算法的基本结构中不包括（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>逻辑结构</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>选择结构</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>循环结构</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>顺序结构</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>基本控制结构是顺序、选择、循环，逻辑结构不是第四种控制结构。</p>\n<h4>易错点</h4>\n<p>数据结构的逻辑结构是另一术语。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-25",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>（）排序是一种将无序列表中的元素通过依次插入到已经排好序的列表中的算法。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>插入排序</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>冒泡排序</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>选择排序</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>堆排序</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>已排序部分每次接收一个新元素，并把它放到合适的位置，类似整理手牌，这就是直接插入排序。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-26",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>按照结构化程序设计的思想，一个程序中的每一个程序段均服从（）的原则。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>一个入口，多个出口</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>一个入口，两个出口</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>多个入口，多个出口</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>一个入口，一个出口</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>基本结构采用单入口单出口，便于组合和验证。</p>\n<h4>易错点</h4>\n<p>不要与任意跳转程序混淆。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-27",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在下列选项中，哪个不是一个算法一般应该具有的基本特征（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>确定性</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>可行性</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>无穷性</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>输出项</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>算法要求有穷性，无穷性与之相反。</p>\n<h4>易错点</h4>\n<p>通常还包括确定性、可行性、输入与输出。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-28",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>关于排序的选择法和冒泡法，下列说法不正确的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>选择法和冒泡法都是每一轮次找出一个最小值元素，只是寻找最小值元素的方法不一样，在效率方面没有什么差别</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>虽然“选择法”和“冒泡法”都是每一轮次找出一个最小值元素，但选择法每轮次仅比较，没有交换，直至找到最小值后做一次交换；而冒泡法每一轮次是通过相邻元素比较来找最小值，如果不满足排序，则交换相邻两个元素，交换可能频繁发生。这样来看，选择法比冒泡法要快一些</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>“选择法”通过将所有未排序元素与当前轮次寻找的最小值元素进行比较，获得当前轮次的最小值元素；而“冒泡法”通过相邻元素的两两比较，一个轮次完成也能获得一个最小值元素</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>其它三个选项的说法有不正确的</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>选择排序通常每轮最后才交换一次，冒泡排序在相邻比较时就可能交换。两者平均时间复杂度同阶，实际交换开销却可能相差很大。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-29",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下列程序段 t=i;i=j;j=t; 的时间复杂度是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>O(1)</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>O(3)</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>O(n)</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>O(3n)</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>三次赋值次数与输入规模无关，规范记为O(1)。</p>\n<h4>易错点</h4>\n<p>O(3)数学上也等于O(1)，单选按规范形式。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-30",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>一般而言，算法设计完成后，需要进行算法的模拟与分析。关于算法的模拟与分析回答问题：为什么要评估算法的复杂性？下列说法不正确的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>当算法的时间复杂性量级为非多项式函数时，如指数函数、阶乘函数时，计算机是不能够完成计算的</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>当算法的时间复杂性量级为多项式函数时，如指数函数、阶乘函数时，对于大规模问题，计算机是不能够完成计算的</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>当算法的时间复杂性量级为多项式函数时，计算机是能够完成计算的</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>其它三个选项的说法有不正确的</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 3,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>PDF 选 A。指数级和阶乘级算法在小规模输入上也能完成，困难在于规模增大后的耗时。B 也有笔误，指数函数、阶乘函数均不属于多项式函数。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-31",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>关于 Insert-SORT 插入排序算法的基本思想，下列说法正确的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>一个轮次一个轮次的处理。将元素集合分成两个部分，已排序元素集合和未排序元素集合，开始时已排序元素集合为空。在每一轮次，从未排序元素集合中找出最小值的元素，将其移入已排序元素集合；直到未排序元素集合为空时则算法结束</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>其它三个选项都不正确</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>一个轮次一个轮次的处理。在每一轮次中依次对待排序数组元素中相邻的两个元素进行比较：如不符合排序关系，则交换两个元素。直到某一轮次没有元素交换发生则结束</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>一个元素一个元素的处理。每次处理一个元素，通过与当前已排序元素的比较，将该元素放入到当前正确排序的位置。直到最后一个元素则算法结束</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>D将新元素放入已排序部分正确位置；A为选择排序，C为冒泡。</p>\n<h4>易错点</h4>\n<p>不要用找最小值描述插入排序。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-32",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>二分搜索算法是利用（）实现的算法。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>分治策略</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>动态规划法</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>贪心法</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>回溯法</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>二分每次缩小候选区间，课程通常归为分治。</p>\n<h4>易错点</h4>\n<p>更严格可归为减治中的减半。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-33",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下列算法中通常以自底向上的方式求解最优解的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>备忘录法</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>动态规划法</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>贪心法</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>回溯法</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>自底向上按状态依赖填表是动态规划的典型形式。</p>\n<h4>易错点</h4>\n<p>备忘录通常是自顶向下递归。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-34",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>关于一个好算法的标准，以下选项中最准确的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>运行速度快</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>占用空间少</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>时间复杂度低，空间复杂度低</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>代码短</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>在给定选项中，同时考虑时间和空间复杂度最全面。</p>\n<h4>易错点</h4>\n<p>实际好算法首先还应正确、可维护。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-35",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>快速排序使用的算法思想是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>穷举法</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>分治法</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>贪心法</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>回溯法</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>快速排序按基准值划分区间，再分别递归排序，体现了分治思想。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-36",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>数据元素序列（11，12，13，7，8，9，23，4，5）是采用（）排序方法得到的第 2趟排序结果。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>冒泡排序</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>直接插入排序</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>快速排序</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>二路归并排序</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 3,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>直接插入排序从首元素有序开始，两趟后前三项已排好，符合 11、12、13。Word 选快速排序，但该序列中找不到左右元素均已按大小分开的枢轴。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-37",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下列说法错误的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>一趟冒泡排序后，一定能选出一个元素放在其最终位置上</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>一趟快速排序后，一定能选出一个元素放在其最终位置上</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>在数据量很大时，直接插入排序的排序速度不会有明显的下降</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>冒泡排序和快速排序都是通过两两比较待排序的数字，如果不满足顺序要求就交换它们的位置，从而达到排序目的的一类排序方法</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>逐项分析：</p>\n<ul>\n<li><strong>A 正确</strong>：冒泡排序每趟通过相邻比较交换将当前最值沉到一端，确定 1 个元素的最终位置；</li>\n<li><strong>B 正确</strong>：快速排序每趟划分将枢轴（pivot）放到最终有序位置；</li>\n<li><strong>C 错误</strong>：直接插入排序的平均和最坏时间复杂度为 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:1.0641em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.02778em;\">O</span><span class=\"mopen\">(</span><span class=\"mord\"><span class=\"mord mathnormal\">n</span><span class=\"msupsub\"><span class=\"vlist-t\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.8141em;\"><span style=\"top:-3.063em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mtight\">2</span></span></span></span></span></span></span></span><span class=\"mclose\">)</span></span></span></span>，当数据量增大时耗时按平方级增长，效率明显下降，并非适合大规模无序数据；</li>\n<li><strong>D 正确</strong>：冒泡排序与快速排序同属交换类排序。</li>\n</ul>\n<p>题干选不正确的，故为 <strong>C</strong>。</p>\n<h4>做题方法</h4>\n<p>对比常见排序算法每趟的不变量（已归位元素）与平均/最坏时间复杂度。</p>\n<h4>易错点</h4>\n<p>直接插入排序仅在“数据规模较小”或“序列基本有序”时高效，大数据量随机序列下表现较差。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-38",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>当三角形的边长分别是给定的正数 a、b、c 时，下面（）公式可以作为计算三角形面积的算法？</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>S=√[p(p-a)(p-b)(p-c)]，其中 p=(a+b+c)/2</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>S=1/2 bc sinA，A 是 b 边和 c 边的夹角</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>S=1/2 aH，H 是 a 边上的高</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>以上都可以</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 3,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>三边可直接代入海伦公式，也可用余弦定理求夹角，再用正弦求面积或高。三种公式都可计算非退化三角形的面积。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-39",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>假设有 18 个数字，已经按照从小到大的顺序排好，并且依次存放在变量a(1)、a(2)、a(3)……a(18) 中，现在进行折半查找，要查到变量 a(3)中的数据，则需要依次比较下列（）这几个变量才能找到所需数据。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>a(1)、a(2)、a(3)</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>a(9)、a(4)、a(2)、a(3)</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>a(9)、a(5)、a(2)、a(3)</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>a(9)、a(5)、a(3)</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 3,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>中点向下取整时，查找区间依次为 [1,18]、[1,8]、[1,3]、[3,3]，比较下标依次为 9、4、2、3。Word 所选 D 不符合这一取整规则。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-40",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>算法分析的目的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>找出数据结构的合理性</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>研究算法中的输入和输出的关系</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>分析算法的效率以求改进</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>分析算法的易懂性和文档性</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>分析时间与空间效率可帮助比较并改进算法。</p>\n<h4>易错点</h4>\n<p>不是仅检查代码能否读懂。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-41",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>以下不属于算法的描述工具的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>自然语言</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>程序</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>伪代码</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>流程图</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>按题库预期，程序是算法的具体实现，其他三项是常见描述工具。</p>\n<h4>易错点</h4>\n<p>程序语言本来也可以描述算法，本题分类不严谨。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-42",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>对算法的正确描述是____。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>解决一个问题只有一种算法</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>对于所有问题都能找到实际可行的算法</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>算法包含语句越少，算法越先进</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>解决一个问题可以有多种算法</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>同一个问题可以由多种算法解决，其效率可不同。</p>\n<h4>易错点</h4>\n<p>代码短不代表算法先进。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-43",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>实现循环赛日程表利用的算法是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>分治策略</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>动态规划法</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>贪心法</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>回溯法</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>典型循环赛表构造把规模拆分后递归组合，体现分治。</p>\n<h4>易错点</h4>\n<p>并非说只有分治才能编排循环赛。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-44",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>查找算法中最简单的方法是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>分块查找</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>顺序查找</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>二分查找</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>哈希表查找</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>逐项比较目标与元素，结构最直接且不要求有序。</p>\n<h4>易错点</h4>\n<p>最简单不代表平均效率最高。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-45",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>计算机算法指的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>计算方法</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>排序方法</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>解决问题的有限运算序列</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>调度方法</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "算法",
    "knowledge_label": "算法",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>算法是解决问题的有限、明确、可执行操作序列。</p>\n<h4>易错点</h4>\n<p>计算方法或排序方法只覆盖部分算法。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-46",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下列不合法的 Python 变量名是</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>Python2</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>a_x</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>sum</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>Hello$World</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>标识符可含字母、数字和下划线，不能含美元符号。sum 会遮蔽内置函数，但语法上合法。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-47",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>以下 Python 代码的输出结果是（）。</p><pre><code class=\"language-python\">x = True\ny = False\nz = False\nif x or y and z:\n    print(\"yes\")\nelse:\n    print(\"no\")\n</code></pre>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>yes</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>no</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>编译错误</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>and 的优先级高于 or。条件相当于 x or (y and z)，x 为真时短路，直接执行第一个分支，输出 yes。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-48",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 if...elif...else 的多个语句块中只会执行一个语句块？</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>正确</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>错误</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>根据条件决定</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>Python 中没有 elif 语句</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>含最终else的if/elif/else链只执行第一个满足条件的分支，否则执行else。</p>\n<h4>易错点</h4>\n<p>没有else时可能一个分支也不执行。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-49",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>x 的 y 次方以下表达式正确的是</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>x^y</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>x**y</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>x^^y</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>Python 没有提到</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><code>x**y</code>表示乘方。</p>\n<h4>易错点</h4>\n<p>^是按位异或。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-50",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>以下 Python 代码的输出结果是（）。</p><pre><code class=\"language-python\">while 4 == 4:\n    print('4')\n</code></pre>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>输出一次 4。</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>输出四次 4。</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>无限次输出 4，直到程序关闭。</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>语法错误。</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>4==4恒为True且循环体无退出语句，因此不断输出4。</p>\n<h4>易错点</h4>\n<p>这不是执行四次。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-51",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 Python 语言中，关于 for 和 while 语句描述正确的是。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>只有 for 才有 else 语句</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>只有 while 才有 else 语句</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>for 和 while 都可以有 else 语句</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>for 和 while 都没有 else 语句</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>Python的for和while都可带else，正常结束时执行。</p>\n<h4>易错点</h4>\n<p>由break终止时不会执行对应else。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-52",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>Python 语言语句块的标记是</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>分号</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>缩进</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>逗号</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>/</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>Python使用缩进确定语句块。</p>\n<h4>易错点</h4>\n<p>同一代码块的缩进必须一致。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-53",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 Python 中，下列表达式的值为 True 的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>(2**3)&lt;(2*3)</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>3&gt;2&gt;2</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>1==1 and 2!=1</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>not(1==1 and 0!=1)</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>C中两个比较均为True；A是8&lt;6，B含2&gt;2，D是否定True，均为False。</p>\n<h4>易错点</h4>\n<p>链式比较等价于多个比较用and连接。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-54",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下列哪个语句在 Python 中是非法的</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>x=y=z=1</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>x=(y=z+1)</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>x, y = y, x</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>x+=y</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>普通赋值语句不能作为括号中的表达式。可先写 y = z + 1，再写 x = y。链式赋值和交换赋值都合法。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-55",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 print 函数的输出字符串中可以将（）作为参数，代表后面指定要输出的字符串。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>%d</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>%c</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>%t</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>%s</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>旧式%格式化以%s代入字符串。</p>\n<h4>易错点</h4>\n<p>%d对应整数，%c对应单字符。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-56",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>Python 不支持的数据类型有</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>char</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>int</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>list</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>float</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>Python无独立内置char类型，单字符也是str。</p>\n<h4>易错点</h4>\n<p>int、list、float均为内置类型。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-57",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>Python3 中布尔变量的值为（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>真，假</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>0，1</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>T，F</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>True，False</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>布尔常量正确拼写为True和False。</p>\n<h4>易错点</h4>\n<p>大小写必须准确。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-58",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>将数学式 2&lt;x≤10 表示成正确的 Python 表达式为（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>2&lt;x&lt;10</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>2&lt;x and x&lt;=10</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>2&lt;x &amp;&amp; x&lt;=10</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>x&gt;2 or x&lt;=10</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>下界 2 不能取，上界 10 可以取，且两个条件必须同时成立。因此用 2 &lt; x and x &lt;= 10。A 漏掉了 10，C 的 &amp;&amp; 不是 Python 运算符，D 用 or 会让所有实数都通过。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-59",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 Python 中，与关系表达式 x==0 等价的表达式是</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>x=0</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>not x</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>x!=1</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>x</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>在数值类型前提下，<code>0</code> 的布尔真值为 <code>False</code>，非零数值为 <code>True</code>。因此当 <code>x == 0</code> 时，<code>not x</code> 为 <code>True</code>；当 <code>x != 0</code> 时，<code>not x</code> 为 <code>False</code>，二者等价，故选 <strong>B</strong>。</p>\n<h4>做题方法</h4>\n<p>掌握 Python 布尔真值规则：数值 <code>0</code>、<code>0.0</code> 为假，非零数值为真。</p>\n<h4>易错点</h4>\n<p>严谨而言仅当 <code>x</code> 为数值（或 <code>bool</code>）类型时严格等价；若 <code>x</code> 为 <code>&quot;&quot;</code>、<code>[]</code>、<code>None</code>，则 <code>not x</code> 为 <code>True</code> 但 <code>x == 0</code> 为 <code>False</code>。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-60",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>以下 Python 代码的输出结果是（）。</p><pre><code class=\"language-python\">if 2:\n    print(5)\nelse:\n    print(6)\n</code></pre>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>0</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>2</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>5</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>6</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>在 Python 条件判断中，非零整数 <code>2</code> 的布尔真值为 <code>True</code>，因此进入 <code>if 2:</code> 分支执行 <code>print(5)</code>，输出 <code>5</code>，故选 <strong>C</strong>。</p>\n<h4>做题方法</h4>\n<p>判断 <code>if</code> 后表达式的布尔真值：非零数、非空容器为 <code>True</code>；<code>0</code>、<code>None</code>、空字符串/空容器为 <code>False</code>。</p>\n<h4>易错点</h4>\n<p>误以为 <code>if</code> 条件只能写 <code>True</code>/<code>False</code> 或比较表达式，其实任意对象都可隐式转为布尔值。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-61",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 Python 中，下面程序段求 x 和 y 中的较大数，不正确的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><pre><code class=\"language-python\">maxNum = x\nif x &lt; y:\n    maxNum = y\n</code></pre>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><pre><code class=\"language-python\">if x &gt; y:\n    maxNum = x\nelse:\n    maxNum = y\n</code></pre>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><pre><code class=\"language-python\">maxNum = y\nif x &gt; y:\n    maxNum = x\n</code></pre>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><pre><code class=\"language-python\">if y &gt;= x:\n    maxNum = y\nmaxNum = x\n</code></pre>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 3,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>以具体测试值 <code>x = 3, y = 5</code> 逐项走查：</p>\n<ul>\n<li><strong>A 正确</strong>：先 <code>maxNum = 3</code>，因 <code>3 &lt; 5</code> 成立更新为 <code>5</code>；</li>\n<li><strong>B 正确</strong>：<code>3 &gt; 5</code> 不成立，走 <code>else</code> 得 <code>maxNum = 5</code>；</li>\n<li><strong>C 正确</strong>：先 <code>maxNum = 5</code>，<code>3 &gt; 5</code> 不成立保持 <code>5</code>；</li>\n<li><strong>D 错误</strong>：<code>5 &gt;= 3</code> 成立执行缩进体 <code>maxNum = 5</code>，但紧接着未缩进的 <code>maxNum = x</code> <strong>无条件执行</strong>，把结果覆盖成了 <code>3</code>。</li>\n</ul>\n<p>题干选不正确的，故为 <strong>D</strong>。</p>\n<h4>做题方法</h4>\n<p>Python 靠缩进界定代码块；检查 <code>if</code> 语句体外的无条件赋值是否会覆盖分支结果，并用 <code>x &lt; y</code> 和 <code>x &gt; y</code> 两组数代入验算。</p>\n<h4>易错点</h4>\n<p>忽略 D 项最后一行没有缩进、也没有 <code>else:</code>，导致它每次都会覆盖前面的赋值。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-62",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下列 Python 程序的运行结果是（）。</p><pre><code class=\"language-python\">x = 0\ny = True\nprint(x &gt; y and 'A' &lt; 'B')\n</code></pre>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>True</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>False</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>true</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>false</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>布尔值 True 参与数值比较时相当于 1。0 &gt; 1 为假，and 短路返回 False。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-63",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 Python 中，下面 if语句统计“成绩（mark）优秀的男生以及不及格的男生”的人数，正确的语句是</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>if gender==\"男\" and mark&lt;60 or mark&gt;=90: n+=1</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>if gender==\"男\" and mark&lt;60 and mark&gt;=90: n+=1</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>if gender==\"男\" and (mark&lt;60 or mark&gt;=90): n+=1</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>if gender==\"男\" or mark&lt;60 or mark&gt;=90: n+=1</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 3,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>题目要求统计“男生，且成绩满足不及格（<code>&lt; 60</code>）或优秀（<code>&gt;= 90</code>）”的人数。由于 Python 中 <code>and</code> 优先级高于 <code>or</code>，必须用括号把两个成绩条件括起来，写作 <code>gender == &quot;男&quot; and (mark &lt; 60 or mark &gt;= 90)</code>。</p>\n<p>若不加括号（如选项 A），会按 <code>(gender == &quot;男&quot; and mark &lt; 60) or mark &gt;= 90</code> 结合，导致 <code>gender=&quot;女&quot;, mark=95</code> 的女生也被误统计；选项 B 中 <code>mark &lt; 60 and mark &gt;= 90</code> 恒为假；选项 D 全用 <code>or</code> 逻辑完全错误。故本题选 <strong>C</strong>。</p>\n<h4>做题方法</h4>\n<p>遇 <code>and</code> 与 <code>or</code> 混用时务必用括号显式分组，并用边界反例（如优秀女生）验证。</p>\n<h4>易错点</h4>\n<p>忽略 <code>and</code> 优先于 <code>or</code> 而误选不加括号的 A 项。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-64",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>为了给整型变量 x，y，z 赋初值 10，下面正确的 Python 赋值语句是</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>x=10 y=10 z=10</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>xyz=10</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>x=10,y=10,z=10</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>x=y=z=10</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>x=y=z=10将三个变量同时绑定到整数10。</p>\n<h4>易错点</h4>\n<p>xyz是一个名字，不是三个变量。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-65",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 Python 中，语句 x=input() 执行时，如果从键盘输入 12 并按回车键，则 x 的值是</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>12</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>12.0</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>1e2</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>'12'</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>input返回字符串，所以输入12得到'12'。</p>\n<h4>易错点</h4>\n<p>需要int(input())才获得整数。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-66",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>若有 Python 语句 while not E: pass，其中的表达式“not E”等价于</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>E==0</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>E!=1</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>E!=0</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>E==1</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>在数值类型背景下，表达式 <code>E</code> 为 <code>0</code> 时布尔值为 <code>False</code>，<code>not E</code> 为 <code>True</code>；<code>E</code> 非零时 <code>not E</code> 为 <code>False</code>。因此 <code>not E</code> 等价于 <code>E == 0</code>，故选 <strong>A</strong>。</p>\n<h4>做题方法</h4>\n<p>结合 <code>not</code> 取反逻辑与数值 <code>0</code> 为假的规则判断。</p>\n<h4>易错点</h4>\n<p>与 <code>2-45</code> 同理，该等价性隐含 <code>E</code> 为数值或布尔类型；若 <code>E</code> 为空字符串、空列表或 <code>None</code>，<code>not E</code> 为 <code>True</code> 但 <code>E == 0</code> 为 <code>False</code>。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-67",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>Python 的 print(type(1/3)) 的输出结果是______。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>&lt;class 'int'&gt;</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>&lt;class 'number'&gt;</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>&lt;class 'float'&gt;</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>&lt;class 'double'&gt;</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>Python3的整数真除法1/3返回float，type打印&lt;class 'float'&gt;。</p>\n<h4>易错点</h4>\n<p>与//整除区分。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-68",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>以下哪个变量标识符是错误的。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>_x</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>integer_a</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>5a</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>a_5</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>5a以数字开头，不满足标识符规则。</p>\n<h4>易错点</h4>\n<p>下划线可以开头。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-69",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>Python 的 print(type(1//2)) 的输出结果是__。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>&lt;class 'int'&gt;</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>&lt;class 'number'&gt;</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>&lt;class 'float'&gt;</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>&lt;class 'double'&gt;</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>1//2结果为整数0，类型为int。</p>\n<h4>易错点</h4>\n<p>若运算数包含float，整除结果可为float。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-70",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>Python 语言的输入函数是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>printf()</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>print()</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>input()</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>format()</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>input用于读取用户输入。</p>\n<h4>易错点</h4>\n<p>print用于输出。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-71",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 Python 中，以下哪个描述是不正确的？</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>break 语句用于终止当前循环。</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>continue 语句用于跳过本次剩余的循环体，执行下一次循环。</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>break 语句和 continue 语句用在循环体中，通常与 if 语句联合使用。</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>其他三种说法都是错误的。</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "Python 程序设计",
    "knowledge_label": "Python 程序设计",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>A、B、C均符合循环控制语义，因此说三者都错的D错误。</p>\n<h4>易错点</h4>\n<p>continue不终止整个循环。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-72",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>大数据思维中的相关性原理是指：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>数据样本之间的相关性对分析结果的影响不大</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>数据样本之间的相关性对分析结果具有重要影响</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>数据分析只需考虑因果关系，无需关注相关性</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>相关性原理在大数据思维中没有具体的指导意义</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>数据中识别变量之间关联是相关性原理。</p>\n<h4>易错点</h4>\n<p>相关不等于因果。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-73",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下列关于实体描述错误的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>实体是客观存在并相互区别的事物</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>不能用于表示抽象的事物</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>既可以表示具体的事物，也可以表示抽象的事物</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>数据独立性较高</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>课程、订单等抽象对象也可以用实体表示，只要能区分不同实例并描述其属性。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-74",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>用二维表来表示实体及实体之间联系的数据模型是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>联系模型</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>层次模型</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>网状模型</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>关系模型</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>关系模型用二维表表示实体及联系。</p>\n<h4>易错点</h4>\n<p>层次模型和网状模型使用不同组织方式。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-75",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在同一学校中，系和教师的关系是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>一对一</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>一对多</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>多对一</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>多对多</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>通常假设一个系有多名教师，每名教师只归属一个系，为一对多。</p>\n<h4>易错点</h4>\n<p>联合聘任等现实情形需额外建模。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-76",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>大数据思维中的全样本原理是指：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>只需使用部分数据样本进行分析即可</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>只需使用数据样本的统计指标进行分析</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>在数据分析中应尽可能使用全部可用的数据样本</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>数据样本的数量对分析结果的影响不大</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>尽量分析完整总体而不只依赖抽样，符合课程全样本口径。</p>\n<h4>易错点</h4>\n<p>实际大数据也可使用合理抽样。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-77",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>构成关系模型中的一组相互联系的“关系”是指______。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>满足一定规范化要求的二维表</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>二维表中的一行</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>二维表中的一列</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>二维表中的一个数据项</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>关系是满足关系模型规则的二维表。</p>\n<h4>易错点</h4>\n<p>一行是元组，一列是属性。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-78",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>一个班级可以有多个学生，则班级和学生之间的关系是______。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>一对一</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>一对多</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>多对多</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>多对一</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>一个班级有多个学生，通常每名学生归属一个班级，为一对多。</p>\n<h4>易错点</h4>\n<p>注意提问方向从班级到学生。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-79",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下面______实体间属于多对多联系。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>学生与课程之间的关系</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>车间与工人之间的关系</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>班级与学生之间</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>学生和学号之间</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>学生可选多门课程，一门课程可由多个学生选修。</p>\n<h4>易错点</h4>\n<p>学生与学号通常一对一。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-80",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>若一个学校用（学号，姓名，性别，年龄，出生日期，政治面貌等）描述学生信息，则可以用作“关键字”的是______。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>学号</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>姓名</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>政治面貌</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>年龄</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>学号在指定学校范围内用于唯一标识学生。</p>\n<h4>易错点</h4>\n<p>姓名、年龄通常不唯一。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-81",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在同一学校中，人事部门的教师表和财务部门的工资表的关系是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>一对一</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>一对多</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>多对一</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>多对多</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>按每名教师在人事表和工资表各一行的假设，两表按教师标识一对一关联。</p>\n<h4>易错点</h4>\n<p>若工资表按月多行，则会变为一对多。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-82",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>Access 中，为了达到“删除主表中的记录时，同时删除子表中与之相关记录”的操作限制，需要定义______。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>输入掩码</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>参照完整性</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>有效性规则</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>有效性文本</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>建立参照完整性并启用级联删除相关记录，可在删除主记录时同步删除从记录。</p>\n<h4>易错点</h4>\n<p>仅定义外键不一定默认级联删除。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-83",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>假定职工表中有“职工号”、“姓名”、“性别”和“年龄”等字段，Select 性别,avg(年龄)From 职工表 Group by 性别，这条 SQL 语句的作用是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>计算并显示所有职工的平均年龄</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>计算并显示所有职工的性别和平均年龄</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>按性别顺序计算并显示所有职工的平均年龄</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>计算并显示男女职工的平均年龄</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>SQL 语句 <code>SELECT 性别, AVG(年龄) FROM 职工 GROUP BY 性别</code> 的执行逻辑是：先按 <code>性别</code> 将“职工”表分成“男”“女”两个分组，再在每个分组内分别计算 <code>年龄</code> 的平均值（<code>AVG</code>）。因此结果是按性别分组求平均年龄，故选 <strong>B</strong>。</p>\n<h4>做题方法</h4>\n<p>拆解 SQL 执行顺序：<code>FROM</code> 确定表 → <code>GROUP BY</code> 分组 → <code>SELECT</code> 对每组应用聚合函数（<code>AVG/SUM/COUNT</code>）。</p>\n<h4>易错点</h4>\n<p>把 <code>AVG</code>（平均值）与 <code>COUNT</code>（计数）混淆，或忽略 <code>GROUP BY</code> 误以为是全表平均年龄。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-84",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 SQL 查询中，Group By 是为了指定（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>选择行条件</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>对查询进行排序</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>选择字段条件</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>分组依据</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>GROUP BY指定分组字段或表达式。</p>\n<h4>易错点</h4>\n<p>ORDER BY才是排序。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-85",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>UPDATE 职工 SET 工资=工资+300 WHERE 工资&lt;500，这条 SQL 语句实现的功能是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>将职工表中工资低于 500 元职工工资增加 300</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>修改职工表中的工资字段，将其字段名改为工资+300</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>查找职工表的工资增加 300 元后低于 500 元的职工</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>将职工表中工资低于 500 的职工工资字段名改为工资+300</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>WHERE 先筛出工资低于 500 的行，SET 再将这些行的原工资加 300。列名和其他行保持不变。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-86",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 SQL 语言的 SELECT 语句中，用于对检索结果排序的子句是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>from</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>where</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>order by</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>group by</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>ORDER BY控制检索结果的排序。</p>\n<h4>易错点</h4>\n<p>GROUP BY用于分组。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-87",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>要将全班少数民族学生的考试成绩加 5 分，应该使用的查询类型是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>追加查询</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>删除查询</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>更新查询</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>生成表查询</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>在 Access 操作查询中：修改已有记录中的字段值应使用<strong>更新查询</strong>（对应 SQL 的 <code>UPDATE</code> 语句）；追加查询用于新增记录，删除查询用于删除记录，生成表查询用于将结果保存为新表。故本题选 <strong>C</strong>。</p>\n<h4>做题方法</h4>\n<p>将四种 Access 操作查询与 SQL 一一对应：追加(<code>INSERT</code>)、删除(<code>DELETE</code>)、更新(<code>UPDATE</code>)、生成表(<code>SELECT INTO</code>)。</p>\n<h4>易错点</h4>\n<p>把修改已有记录误选为追加查询或生成表查询。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-88",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 SQL 查询中使用 WHERE 子句指出的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>查询目标</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>查询结果</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>查询视图</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>查询条件</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>WHERE给出行筛选条件。</p>\n<h4>易错点</h4>\n<p>不负责选择输出列。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-89",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在工资数据库表中，若给职工涨工资，最方便的方法是使用以下（）方法。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>追加</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>更新</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>删除</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>生成表查询</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>涨工资是对已有工资值更新。</p>\n<h4>易错点</h4>\n<p>不要用追加查询增加重复员工。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-90",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 SQL 查询语句中，\"DELETE FROM Student WHERE 成绩&lt;60 AND 学年&gt;4\" 的意思是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>删除 Student 表中成绩小于 60 并且学年大于 4 的记录</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>删除 Student 表中成绩小于 60 或者学年大于 4 的记录</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>删除 Student 表中的记录，但是保留成绩小于 60 并且学年大于 4 的记录</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>删除 Student 表中的记录，但是保留成绩小于 60 或者学年大于 4 的记录</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>AND要求成绩&lt;60及学年&gt;4同时成立，删除满足条件的记录。</p>\n<h4>易错点</h4>\n<p>OR与AND的范围不同。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-91",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>根据关系模型 Students(学号，姓名，性别)，查询性别为“男”并按学号从小到大排序（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>SELECT * FROM Students WHERE 性别=\"男\" GROUP BY 学号 DESC</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>SELECT * FROM Students WHERE 性别=\"男\" GROUP BY 学号 ASC</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>SELECT * FROM Students WHERE 性别=\"男\" ORDER BY 学号 ASC</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>SELECT * FROM Students WHERE 性别=\"男\" ORDER BY 学号 DESC</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 3,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>WHERE筛选男生，ORDER BY 学号 ASC按学号升序。</p>\n<h4>易错点</h4>\n<p>DESC是降序，GROUP BY不是排序。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-92",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>删除表 Students 中学号为 984215 的记录，应为（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>DELETE FROM Students WHERE 学号=\"984215\"</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>DELETE FROM Students 学号=\"984215\"</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>DELETE 学号=\"984215\" FROM Students</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>DELETE FROM Students WHERE 学号 IS \"984215\"</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>SQL 删除满足条件记录的标准语法为 <code>DELETE FROM 表名 WHERE 条件</code>，因此删除表 <code>Students</code> 中学号为 <code>&quot;984215&quot;</code> 的记录应为 <code>DELETE FROM Students WHERE 学号=&quot;984215&quot;</code>（B 缺少 <code>WHERE</code>，C 语序错误，D 误用 <code>IS</code> 代替 <code>=</code>）。故本题选 <strong>A</strong>。</p>\n<h4>做题方法</h4>\n<p>核对 <code>DELETE FROM 表名 WHERE 条件</code> 完整关键字顺序，注意条件判等用 <code>=</code>（<code>IS</code> 仅用于 <code>IS NULL</code>）。</p>\n<h4>易错点</h4>\n<p>漏写 <code>WHERE</code> 关键字，或在字符串比较中误用 <code>IS</code>。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-93",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在产品数据库表中，若上调产品价格，最方便的方法是使用以下（）方法。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>追加</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>更新</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>删除</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>生成表查询</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "数据库与 SQL",
    "knowledge_label": "数据库与 SQL",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>上调价格改变现有行的价格值，属于更新。</p>\n<h4>易错点</h4>\n<p>不是新建表或追加记录。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-94",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>大数据思维中的效率原理是指：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>尽可能追求分析结果的准确性</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>提高数据分析的速度和效率</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>只使用高质量的数据进行分析</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>数据分析过程中尽量减少误差和偏差</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>在时效要求下快速处理并利用数据价值，体现效率原理。</p>\n<h4>易错点</h4>\n<p>不能无条件牺牲准确性和质量。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-95",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>这是一个判断是否离职的学习模型，属于哪类模型？<img src=\"/question-banks/pta_V2611/2-70.png\" alt=\"图片.png\" title=\"图片.png\" loading=\"lazy\"></p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>线性回归模型</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>决策树模型</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>聚类模型</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>序列标注模型</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>从根节点开始，每次按某个特征的阈值选择分支，到叶节点取得类别。沿条件分支逐级判断是决策树的特点。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-96",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在以下哪个场景下，循环神经网络（RNN）模型是一个合适的选择？</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>电影推荐任务</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>股票市场预测任务</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>目标检测任务</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>美食图片分类任务</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "深度学习",
    "knowledge_label": "深度学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>循环神经网络（RNN）通过隐藏状态保留历史序列信息，擅长处理具有时间依赖性的序列数据。股票市场价格走势是典型的时间序列预测任务，契合 RNN；而 A（电影推荐）常用协同过滤等推荐模型，C（目标检测）和 D（美食图片分类）属于计算机视觉图像任务，常用卷积神经网络（CNN）。故本题选 <strong>B</strong>。</p>\n<h4>做题方法</h4>\n<p>按数据模态匹配模型：序列/时间数据 → RNN/Transformer；图像数据 → CNN；推荐交互数据 → 协同过滤/推荐模型。</p>\n<h4>易错点</h4>\n<p>不要把推荐任务（A）与图像任务（C/D）混为一谈，抓住 RNN 的核心优势是“序列/时间建模”。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-97",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在以下哪个场景下，决策树模型是一个合适的选择？</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>股票市场预测任务</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>语音识别任务</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>文本分类任务</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>图像生成任务</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>决策树通过特征条件逐层分裂进行规则判断，在本课程场景配对体系中常用于离散分类任务（如 C 文本分类）；语音识别（B）属序列信号处理，图像生成（D）属生成模型（如 GAN/扩散模型），股票市场预测（A）在本套题中对应前题 RNN 时间序列模型。故本题选 <strong>C</strong>。</p>\n<h4>做题方法</h4>\n<p>先排除语音序列与图像生成任务，再结合本套题的模型-场景配对定位决策树典型分类应用。</p>\n<h4>易错点</h4>\n<p>实际工程中回归树/集成树（如 XGBoost）也可用于股票等数值预测，但本题按课程典型场景配对选 C。</p>\n<h4>题目疑点</h4>\n<p>工程中回归树/集成树也可用于数值预测，本题按本套课程题库“RNN→股票预测、决策树→分类任务”的配对口径选 C。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-98",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>集成学习中的串联模式和并联模式是两种常见的组合方式。关于串联和并联模式的描述，哪个说法是正确的？</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>串联模式中的多个基分类器按照顺序依次进行分类，将前一个分类器的输出作为后一个分类器的输入。并联模式中的多个基分类器同时对数据进行分类，再将它们的输出综合考虑得出最终结果。</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>串联模式中的多个基分类器同时对数据进行分类，再将它们的输出综合考虑得出最终结果；并联模式中的多个基分类器按照顺序依次进行分类，将前一个分类器的输出作为后一个分类器的输入。</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>串联模式和并联模式只在基分类器的数量上存在差异，没有其他区别。</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>集成学习不支持串联和并联模式，只能使用一种特定的组合方式。</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>串联中后一个学习器依赖前面的结果，并联中各学习器可以独立工作，再用投票或平均等方式合并预测。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-99",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下列不是深度学习模型算法的是：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>生成对抗网络（Generative Adversarial Networks）</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>循环神经网络（Recurrent Neural Networks）</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>图卷积神经网络（Graph Convolutional Neural Networks）</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>线性回归算法</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "深度学习",
    "knowledge_label": "深度学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>线性回归是基础统计学习模型，不属于典型深度神经网络。</p>\n<h4>易错点</h4>\n<p>GAN、RNN、GCN均可属于深度模型。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-100",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在以下哪个场景下，支持向量机（SVM）模型是一个合适的选择？</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>视频目标跟踪任务</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>电子邮件分类任务</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>声纳信号处理任务</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>人脸识别任务</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>支持向量机（SVM）通过寻找最大间隔超平面在<strong>高维稀疏特征空间</strong>中表现优异，非常契合电子邮件分类（如垃圾邮件二分类）这类典型文本分类场景，故本题选 <strong>B</strong>。</p>\n<h4>做题方法</h4>\n<p>记住 SVM 的核心特长：中小规模、高维稀疏特征的二分类/多分类问题（如垃圾邮件识别）。</p>\n<h4>易错点</h4>\n<p>传统声纳分类和人脸识别也曾使用 SVM，但按本套课程典型应用匹配口径首选高维文本二分类 B。</p>\n<h4>题目疑点</h4>\n<p>经典机器学习中 SVM 也常用于声纳信号与传统人脸识别，本题按课程高维文本分类典型场景口径选 B。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-101",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下列哪个不是机器学习的基本任务？</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>分类</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>聚类</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>数据清洗</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>回归</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>分类、聚类、回归是基本学习任务；数据清洗主要属于预处理。</p>\n<h4>易错点</h4>\n<p>清洗过程中也可借助机器学习。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-102",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>下列哪个选项描述了半监督学习中的两种常见方法？</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>聚类和降维</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>自我学习和协同训练</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>监督学习和无监督学习</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>分层聚类和增量学习</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>自训练及协同训练利用少量有标签与大量无标签数据。</p>\n<h4>易错点</h4>\n<p>聚类本身通常属于无监督学习。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-103",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 WPS 中完成一份长篇工作总结后，想让文本语句更通顺、表达更专业，最优的操作是使用（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>智能写作助手</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>文本润色功能</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>语法检查功能</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>表格插入功能</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "AI 应用与伦理",
    "knowledge_label": "AI 应用与伦理",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>已有完整初稿，任务是改善语句流畅性。文本润色能调整措辞与句式，单纯的语法检查覆盖范围较窄。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-104",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 WPS 中撰写工作邮件时，想快速生成邮件初稿，应使用哪个 NLP 相关功能（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>语法检查</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>智能写作助手</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>文本润色</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>页面布局设置</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "AI 应用与伦理",
    "knowledge_label": "AI 应用与伦理",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>从邮件主题和写作要求生成初稿属于内容生成，可交给智能写作助手。润色需要先有待修改的文本。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-105",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>Transformer 模型是哪个 NLP 发展阶段的核心支撑技术（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>传统方法阶段</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>深度学习方法阶段</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>大模型时代阶段</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>以上三个阶段均有使用</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "深度学习",
    "knowledge_label": "深度学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>题目按代表性技术划分阶段。Transformer 通过自注意力建模上下文，是许多大语言模型的基础架构，本身也属于深度学习。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-106",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>深度学习在处理以下哪种数据时，相比传统机器学习的优势最显著（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>Excel 表格中的销售数值（结构化）</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>单维度的用户年龄数据</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>1080P 图像的像素数据（高维非结构化）</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>简单的文本关键词匹配数据</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "深度学习",
    "knowledge_label": "深度学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>高清图像含大量相互关联的像素。深层网络可以从边缘、纹理逐步学习到物体结构，减少手工设计特征的工作。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-107",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>Transformer 模型相比 RNN 的核心优势是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>更擅长处理时序短数据</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>支持并行处理，效率更高</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>仅能处理文本数据</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>依赖循环结构传递信息</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "深度学习",
    "knowledge_label": "深度学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>RNN 沿时间逐步传递状态，Transformer 可在训练时并行处理多个位置，并通过注意力直接联系相距较远的词。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-108",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>卷积神经网络（CNN）的核心设计思路不包括以下哪项（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>局部感知</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>权值共享</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>时序上下文关联</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>空间特征提取</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "深度学习",
    "knowledge_label": "深度学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>CNN 的卷积核在局部区域提取特征，并在不同位置共享权重。题中时序上下文关联更符合循环网络的典型用途。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-109",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>以下哪项是深度学习区别于传统机器学习的核心特征（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>需人工提取数据特征</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>通过多层网络自动层级提取特征</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>仅能处理结构化数据</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>依赖少量训练数据</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "深度学习",
    "knowledge_label": "深度学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>深层网络利用多层非线性变换自动学习由简单到复杂的特征表示，减少对手工特征工程的依赖。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-110",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 WPS 表格中进行趋势预测功能，需在哪个菜单栏下找到对应入口（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>开始</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>插入</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>数据</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>审阅</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "AI 应用与伦理",
    "knowledge_label": "AI 应用与伦理",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>题中按 WPS 表格的功能分组选“数据”。趋势预测处理已有时间序列，用历史数据估计后续变化。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-111",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>监督学习的核心特征是使用（）进行模型训练。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>带标签数据</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>无标签数据</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>部分标签数据</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>随机数据</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>监督学习的样本同时给出输入和目标标签，训练时通过比较预测值与标签来调整模型。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-112",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>以下哪项不属于机器学习的核心特征（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>数据驱动</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>自动学习</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>显式编程</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>无需显式编程</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>机器学习仍需编写训练程序，但具体判别规则从样本中学习，不需要把每一种情况都显式编入程序。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-113",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>人机协同中，AI 过度自主或被视为具有“自由意志”会引发什么问题（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>角色分配难题</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>信任问题</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>技能退化风险</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>变革管理困难</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "AI 应用与伦理",
    "knowledge_label": "AI 应用与伦理",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>PDF 选信任问题。把系统拟人化容易造成过度信任或不信任。Word 选角色分配，侧重由谁负责决策，两者关注点不同。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-114",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 AI 应用场景中，“人脸支付、扫码识别”属于哪一类智能（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>感知智能</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>决策智能</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>认知智能</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>生成智能</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>识别人脸和二维码都要从图像中获取并辨认信息，属于感知环节。是否批准支付才涉及后续决策。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-115",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>人工智能（AI）的核心定义是研究、开发用于做什么的科学（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>完全替代人类工作</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>解决所有数学问题</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>创造具有自我意识的机器</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>模拟、延伸和扩展人类智能</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>人工智能研究如何用机器模拟、延伸和扩展人的智能。语音识别就是一个无需机器具有自我意识的例子。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-116",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>根据“AI理性使用的五大原则”，在关键业务决策、医疗诊断、法律建议等领域，必须遵循哪一原则（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>边界认知原则</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>事实核查原则</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>人类监督原则</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>透明可解释原则</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "AI 应用与伦理",
    "knowledge_label": "AI 应用与伦理",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>题目强调谁来复核并承担最终决策责任。保留人工审查和干预环节，体现人类监督原则。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-117",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>AI 生成看似合理但实际虚假的信息，这一现象被称为（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>数据偏见</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>随机数据</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>模式匹配</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>幻觉问题</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "AI 应用与伦理",
    "knowledge_label": "AI 应用与伦理",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>模型可能生成语言流畅但没有事实依据的内容，例如虚构文献。此类现象称为幻觉。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-118",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>在 AI 核心技术图谱中，PyTorch、TensorFlow 属于哪一层（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>应用层</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>模型层</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>框架层</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>基础设施层</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>PyTorch 与 TensorFlow 提供张量运算、自动求导及模型训练工具，位于硬件与具体模型之间的框架层。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-119",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>人工智能的研究目标是让机器能够（），以实现某些“机器思维”或脑力活动的自动化。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>具有智能</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>和人一样工作</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>完全代替人的大脑</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>模拟、延伸和扩展人的智能</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>模拟、延伸和扩展人的智能是题目最完整的目标描述。</p>\n<h4>易错点</h4>\n<p>完全替代大脑是过度断言。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-120",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>1956 年，（）在达特茅斯会议上正式提出人工智能的概念，标志着人工智能学科的诞生。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>香侬</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>明斯基</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>麦卡锡</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>图灵</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>麦卡锡与人工智能术语及达特茅斯项目密切相关。</p>\n<h4>易错点</h4>\n<p>术语已见于1955年提案，题干按1956年会议口径。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-121",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>目前大多数计算机以被誉为“计算机之父”的（）提出的“存储程序控制”设计思想为理论基础。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>冯·诺依曼</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>图灵</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>香侬</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>麦卡锡</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>冯·诺依曼体系的核心思想是存储程序和程序控制。</p>\n<h4>易错点</h4>\n<p>图灵主要关联可计算性理论。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-122",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>机器人研究的最后一个阶段是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>遥控机器人</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>程序机器人</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>自适应机器</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>智能机器人</p>\n</div>"
      }
    ],
    "answer": [
      "4"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>按题设的阶段划分，机器人从依靠预设指令逐步发展到能感知环境、规划并自主行动的智能机器人。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-123",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>要想让机器具有智能，必须让机器具有知识。因此，在人工智能中有一个研究领域，主要研究计算机如何自动获取知识和技能，实现自我完善，这门研究分支学科叫（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>专家系统</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>机器学习</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>神经网络</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>模式识别</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>自动从经验获得知识技能并改进性能对应机器学习。</p>\n<h4>易错点</h4>\n<p>神经网络只是其中一种模型家族。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-124",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>自然语言处理的核心目标是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>让机器模拟人类语言的理解与生成能力</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>让机器实现纯文字的复制粘贴</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>让机器仅完成数学运算</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>让机器实现硬件设备的控制</p>\n</div>"
      }
    ],
    "answer": [
      "1"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>自然语言处理研究机器如何分析、理解和生成人类语言，例如分词、翻译与问答。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-125",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>知识融合环节的核心目的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>从非结构化数据中提取实体</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>消除知识冗余与歧义</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>将知识存储至图谱数据库</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>基于图谱进行逻辑推理</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>同一对象在不同数据源中可能有多个名称。实体对齐、消歧和合并重复记录是知识融合的核心任务。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-126",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>金融领域的风险控制场景中，知识图谱的核心应用价值体现在（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>文本生成</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>关联风险挖掘</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>图像识别</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>语音交互</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>把账户、企业和交易连接成图，可以沿共同控制人或异常资金路径发现单条记录难以揭示的关联风险。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-127",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>以下哪项不属于知识图谱构建的核心关键环节（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>知识抽取</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>知识融合</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>知识标注</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>知识存储与推理</p>\n</div>"
      }
    ],
    "answer": [
      "3"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>题目按抽取、融合、存储与推理划分主流程。标注常用于准备抽取模型的训练数据，未单独列为主环节。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-128",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>知识图谱的核心构成要素是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>数据与算法</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>实体与关系</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>算力与模型</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>节点与图层</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>以“张三就读于某大学”为例，人物与学校是实体，“就读于”是连接它们的关系。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-129",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>针对计算机视觉与生成式 AI 的隐私泄露风险，以下可执行的规避规则是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>随意上传含人脸的隐私图片</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>使用 AI 处理隐私视觉内容前做脱敏处理</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>将 AI 生成的隐私内容随意分享</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>不核验 AI 平台的隐私保护机制</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "AI 应用与伦理",
    "knowledge_label": "AI 应用与伦理",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>在上传前遮挡人脸、证件号等可识别信息，能减少原始敏感内容暴露给处理平台的机会。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-130",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>以下属于计算机视觉与生成式 AI 专属风险的是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>语音失真</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>图像版权侵权</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>文本错误</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>程序崩溃</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "AI 应用与伦理",
    "knowledge_label": "AI 应用与伦理",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>在给出的选项中，图像版权争议最直接对应视觉素材和生成图像的使用。“专属”应理解为本题的场景限定。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-131",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>计算机视觉的核心能力是让机器实现对视觉信息的（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>创造</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>感知</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>编辑</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>存储</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>采集像素后还要识别物体、位置或场景含义，才能从视觉信息中提取可用的语义。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:2-132",
    "subject": 1008,
    "type": 0,
    "content": "<div class=\"bank-markdown\"><p>人工智能（AI）作为一门科学诞生的标志性事件是（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>图灵测试的提出</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>达特茅斯会议的召开</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>深蓝击败卡斯帕罗夫</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>AlphaGo 击败李世石</p>\n</div>"
      }
    ],
    "answer": [
      "2"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 1,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>1956年达特茅斯夏季研究项目通常作为AI学科诞生标志。</p>\n<h4>易错点</h4>\n<p>图灵测试提出更早，但不是该课程标志事件。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-1",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>虽然自然界中的问题纷繁复杂，但基本上可以划分为三大类：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>可计算性问题：是指符合图灵的可计算性定义的问题。</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>不可计算性问题：是指不符合图灵的可计算性定义的问题。</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>可计算性但太复杂的问题：是指符合图灵的可计算性定义的问题，但是算法的复杂度太高，以致计算机“计算”的时间和空间都超出了人机可以承受的范围。</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>四色定理问题。</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>课程区分可有效求解、不可计算、可计算但资源代价过高三类，四色定理是实例不是同层类别。</p>\n<h4>易错点</h4>\n<p>C是可计算问题中的困难子类，严格集合上与A不互斥。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-2",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列属于新型计算机的是：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>生物计算机</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>量子计算机</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>微米计算机</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>DNA 计算机</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "4"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>生物计算和 DNA 计算利用生物分子，量子计算利用量子态。微米表示长度尺度，不能据此划分一种新的计算原理。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-3",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>信息技术（Information Technology，IT）主要包括下面的三种技术：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>传感技术</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>编程技术</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>计算机技术</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>通信技术</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "3",
      "4"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>按信息流来看，传感技术负责获取，计算机技术负责处理，通信技术负责传输。编程是实现处理功能的方法。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-4",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>信息具有以下哪三个特点？</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>信息量（用 h(x) 来表示）和消息发生的概率是相反的关系。</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>当概率为 1 时，百分百发生的事，地球人都知道，所以信息量为 0。</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>当一个消息是由多个独立的子消息组成时，那么这个消息所含信息量应等于各子消息所含信息量的和。</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>消息 x 发生的概率 p(x) 越大，信息量越大。</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>自信息量为 −log₂ p。概率越大，信息量越小，概率为 1 时信息量为 0。独立消息的联合概率相乘，取对数后信息量相加。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-5",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>计算机的发展按照核心物理元器件划分，经历了哪些代？（）</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>电子管时代</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>晶体管时代</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>集成电路时代</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>大规模及超大规模集成电路时代</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>以主要电子元件为标准，依次经历电子管、晶体管、集成电路、大规模及超大规模集成电路四代。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-6",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列属于计算机发展四个阶段主要逻辑元件的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>电子管</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>晶体管</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>集成电路</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>大规模集成电路</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>前两代使用分立的电子管、晶体管，后两代依靠集成电路及更高的集成度。四项均对应其中一个阶段。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-7",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于 ENIAC 的描述中正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>是世界上第一台通用电子数字计算机</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>诞生于 1946 年</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>采用了存储程序思想</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>体积庞大、耗电量大</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "4"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>ENIAC 于 1946 年公开，使用大量电子管，体积与功耗都很大。最初靠接线和设置开关编程，未采用存储程序方式。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-8",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于冯·诺依曼体系的描述中正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>核心思想是存储程序和程序控制</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>计算机不需要存储器</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>计算机由运算器、控制器、存储器、输入设备、输出设备五大部分组成</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>对现代计算机发展产生了深远影响</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "3",
      "4"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>存储程序思想与五大部件构成该体系的重要内容。</p>\n<h4>易错点</h4>\n<p>存储器不可缺少。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-9",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列人物及其贡献对应正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>阿兰·图灵——提出图灵机模型</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>冯·诺依曼——提出存储程序思想</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>香农——奠定信息论基础</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>比尔·盖茨——发明了第一台电子计算机</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>图灵对应图灵机，冯·诺依曼对应存储程序，香农对应信息论。</p>\n<h4>易错点</h4>\n<p>比尔·盖茨没有发明第一台电子计算机。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-10",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于计算机发展阶段的描述中正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>第一阶段主要使用电子管</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>第二阶段主要使用晶体管</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>第三阶段主要使用集成电路</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>第四阶段主要使用大规模集成电路</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>电子管、晶体管、集成电路、大规模集成电路是常见四代标志。</p>\n<h4>易错点</h4>\n<p>不要按软件语言而非器件划代。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-11",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列属于计算机发展朝着方向的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>体积越来越小</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>运算速度越来越快</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>成本越来越低</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>应用越来越广泛</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>集成度提升使同等计算能力所需的体积和成本下降，同时性能提高，应用范围也随之扩展。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-12",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于图灵的贡献描述中正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>提出了图灵机模型</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>为计算机科学奠定了理论基础</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>发明了 ENIAC</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>被誉为“人工智能之父”</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "4"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>图灵提出图灵机并奠定计算理论基础，也常被称为人工智能先驱或之父。</p>\n<h4>易错点</h4>\n<p>ENIAC由埃克特、莫克利等团队研制；之父称号非唯一。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-13",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于第一代计算机特点的描述中正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>使用电子管</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>体积大、耗电多</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>运算速度较慢</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>使用大规模集成电路</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>电子管设备总体体积大、耗电多，相对后代速度较慢。</p>\n<h4>易错点</h4>\n<p>大规模集成电路属于后期技术。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-14",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于计算机发展史的说法中正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>计算机经历了电子管、晶体管、集成电路、大规模集成电路四个阶段</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>ENIAC 是世界上第一台通用电子数字计算机</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>冯·诺依曼提出了存储程序思想</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>图灵提出了图灵机模型</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>四代器件顺序、ENIAC的通用性、存储程序及图灵机均符合课程史实口径。</p>\n<h4>易错点</h4>\n<p>ENIAC的第一台应保留通用电子数字限定。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-15",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于计算机发展史的说法中错误的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>冯·诺依曼体系结构对现代计算机影响深远</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>ENIAC 采用了存储程序思想</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>图灵发明了第一台电子计算机</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>计算机发展只经历了两个阶段</p>\n</div>"
      }
    ],
    "answer": [
      "2",
      "3",
      "4"
    ],
    "category": "信息与计算机基础",
    "knowledge_label": "信息与计算机基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>本题选错误说法。早期 ENIAC 靠接线编程，图灵以计算理论等贡献著称，按主要元件通常划分四代。A 的表述成立。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-16",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>三大科学研究范型指的是以下三种：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>理论范型</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>实证范型</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>计算范型</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>事实范型</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>理论、实证、计算是题目采用的三种范型。</p>\n<h4>易错点</h4>\n<p>事实范型不是此处标准名称。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-17",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>以下属于对计算思维的阐释的是：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>计算思维通过约简、嵌入、转化和仿真等方法，把一个看来困难的问题重新阐释成一个知道问题怎样解决的方法。</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>计算思维是一种递归思维，是一种并行处理，是把代码译成数据又能把数据译成代码，是一种多维分析推广的类型检查方法。</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>计算思维是一种采用抽象和分解来控制庞杂的任务或进行巨大复杂系统设计的方法，是基于关注分离的方法。</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>计算思维是一种选择合适的方式去陈述一个问题，或对一个问题的相关方面建模使其易于处理的思维方法；是按照预防、保护及通过冗余、容错、纠错的方式，并从最坏情况进行系统恢复的一种思维方法。</p>\n</div>"
      },
      {
        "id": 5,
        "xx": "E",
        "txt": "<div class=\"bank-markdown\"><p>计算思维是利用启发式推理寻求解答，也即在不确定情况下的规划、学习和调度的思维方法；也是利用海量数据来加快计算，在时间和空间之间，在处理能力和存储容量之间进行折衷的思维方法。</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4",
      "5"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 3,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>五项分别从问题转化、递归与并行、抽象与分解、建模与容错、启发式与资源权衡描述计算思维。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-18",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>以下属于计算思维的特性的是：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>概念化，不是程序化。</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>根本的，不是刻板的技能。</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>人的，不是计算机的思维。</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>数学和工程思维的互补与融合。</p>\n</div>"
      },
      {
        "id": 5,
        "xx": "E",
        "txt": "<div class=\"bank-markdown\"><p>是思想，不是人造品。</p>\n</div>"
      },
      {
        "id": 6,
        "xx": "F",
        "txt": "<div class=\"bank-markdown\"><p>面向所有的人，所有地方。</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4",
      "5",
      "6"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>题列六项分别强调概念、基本能力、人的思维、数学工程融合、思想和普及性。</p>\n<h4>易错点</h4>\n<p>人的思维不等于模拟CPU逐条运行。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-19",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>科学思维最大的特点是，它的表达体系必须具有三个特征：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>必须能够对思维结果有一个公共约定，使得别人可以有一个共同讨论的终点。</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>必须能够对思维内容进行精确表达，使得别人能够理解你所思维的内容。</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>必须能够对思维过程进行合理描述，使得别人不必重复你的思维过程即可相信你的思维结果。</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>必须能够对思维基础有一个公共约定，使得别人可以有一个共同讨论的起点。</p>\n</div>"
      }
    ],
    "answer": [
      "2",
      "3",
      "4"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>公共前提、清楚的表达和可检验的推理过程使他人能复核结论。Word 全选，PDF 排除 A，因为讨论前无需约定结论。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-20",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>大数据的数据结构通常是（）（如日志数据）、甚至是（）（如视频、音频数据）</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>结构化数据</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>无结构数据</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>半结构化数据</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>非结构化数据</p>\n</div>"
      }
    ],
    "answer": [
      "3",
      "4"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>两个空分别对应有一定字段结构的日志和缺少固定表结构的音视频。Word 另选 A，结构化数据确实存在，但不对应题中的两个例子。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-21",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>大数据产生的背景有（）</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>网络技术的发展</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>云计算技术的兴起</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>数据的资源化趋势</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>信息科技的进步</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "大数据与云计算",
    "knowledge_label": "大数据与云计算",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>网络扩大了数据来源，云计算提供存储和处理能力，数据资源化提高了分析需求，这些变化都与信息技术进步相关。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-22",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>计算思维的培养途径主要有哪些？（）</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>深入了解计算机解决问题的思路</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>把计算机处理问题的方法用于各个领域</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>杜绝使用任何非计算机设备</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>利用项目驱动或任务驱动教学模式</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "4"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>理解计算机求解方法，再通过项目实践迁移到不同领域，可以培养计算思维。纸笔也能用于建模和推演。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-23",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列属于计算思维核心方法的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>抽象</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>分解</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>算法</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>复制</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>抽象保留关键属性，分解把任务拆小，算法规定执行步骤。复制本身不能完成上述分析。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-24",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于计算思维描述正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>计算思维是运用计算机科学基础概念进行问题求解的思维活动</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>计算思维涵盖问题求解、系统设计以及人类行为理解</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>计算思维可以应用于多个领域</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>计算思维只适用于计算机专业学生</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>计算思维涉及问题求解、系统设计和行为理解，并可跨领域应用。</p>\n<h4>易错点</h4>\n<p>只适用于某专业的限制错误。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-25",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于“分解”的描述中正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>将复杂问题分解为更小、更易处理的子问题</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>是计算思维的重要方法之一</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>有助于降低问题解决难度</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>分解就是直接背诵答案</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>分解能把复杂任务变成若干可处理的小任务，降低单次求解难度。背诵答案没有分析任务结构。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-26",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于“抽象”的描述中正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>忽略不重要的细节</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>提取问题的本质特征</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>是计算思维的重要组成部分</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>抽象就是增加问题的复杂度</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>抽象提取本质并忽略无关细节，目的是控制复杂性。</p>\n<h4>易错点</h4>\n<p>增加复杂度不是抽象的目标。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-27",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于“模式识别”的描述中正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>在大量数据或问题中发现规律和趋势</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>是计算思维的重要方法之一</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>有助于提高问题解决效率</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>模式识别就是完全凭运气解决问题</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>寻找重复结构、规律和趋势可复用经验并提高效率。</p>\n<h4>易错点</h4>\n<p>不是凭运气。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-28",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于“算法”的描述中正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>算法是解决问题的一系列清晰、有限的步骤</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>算法是计算思维的重要组成部分</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>算法可以用自然语言、流程图或程序语言描述</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>算法只能用于数学计算</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>算法提供清晰有限步骤，可用自然语言、流程图和程序语言描述。</p>\n<h4>易错点</h4>\n<p>算法不限于数学计算。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-29",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于计算思维与编程关系的描述中正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>计算思维不等同于编程能力</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>编程是培养计算思维的一种途径</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>计算思维可以脱离编程独立存在</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>计算思维就是打字速度快</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>逐项分析计算思维与编程的关系：</p>\n<ul>\n<li><strong>A 正确</strong>：计算思维是一种问题求解的思维方式（抽象、分解、建模、算法化），不等同于单纯的编程技能；</li>\n<li><strong>B 正确</strong>：编写程序是训练和落实计算思维的重要途径之一；</li>\n<li><strong>C 正确</strong>：计算思维同样可应用于日常生活、管理与科研，不依赖编程也可独立存在；</li>\n<li><strong>D 错误</strong>：打字速度属于输入操作熟练度，与计算思维无关。</li>\n</ul>\n<p>故本题选 <strong>ABC</strong>。</p>\n<h4>做题方法</h4>\n<p>区分“思维方式（计算思维）”与“实现工具/操作技能（编程、打字）”。</p>\n<h4>易错点</h4>\n<p>误以为必须会写代码才具备计算思维，从而漏选 C。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-30",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于培养计算思维意义的描述中正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>提高问题分析与解决能力</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>培养逻辑思维与创新思维</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>适应数字化时代发展需求</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>导致人们不再需要学习其他知识</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>可提升分析解决问题、逻辑创新及数字时代适应能力。</p>\n<h4>易错点</h4>\n<p>不能替代其他学科知识。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-31",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于计算思维的说法中错误的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>计算思维强调用计算机科学的方法分析和解决问题</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>计算思维就是学会使用计算机</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>计算思维只适用于计算机专业学生</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>计算思维就是编程能力</p>\n</div>"
      }
    ],
    "answer": [
      "2",
      "3",
      "4"
    ],
    "category": "计算思维",
    "knowledge_label": "计算思维",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>使用计算机、专属计算机学生、等同编程三种说法都过度缩减了计算思维。</p>\n<h4>易错点</h4>\n<p>本题选错误项，A是正确说法。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-32",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>人工智能研究的关键技术包括：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>知识推理</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>机器学习</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>计算机视觉</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>ChatGPT</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>知识推理、机器学习、计算机视觉是技术领域；ChatGPT是具体系统或产品。</p>\n<h4>易错点</h4>\n<p>不要把产品名与技术类别并列。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-33",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>人工智能技术面临的一些主要挑战，包括：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>数据质量问题</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>数据隐私和安全</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>人工智能的可解释性</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>算法和模型的复杂性</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>数据质量、隐私安全、可解释性及模型复杂性都可能成为挑战。</p>\n<h4>易错点</h4>\n<p>挑战不只涉及算法精度。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-34",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>智能农业的应用主要包括：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>农业气象监测</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>土壤水分监测</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>农产品追溯系统</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>精准农业施肥</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>气象、水分、追溯与精准施肥都可通过数据感知分析实现智能管理。</p>\n<h4>易错点</h4>\n<p>追溯也属于农业信息化应用。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-35",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>AI 的核心能力主要体现在哪些方面（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>模式识别与生成</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>自动化处理重复性任务</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>完全替代人类进行复杂决策</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>24/7 持续工作</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "4"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>模型可识别和生成模式，自动化系统也可连续处理重复任务。复杂决策中的目标、约束和责任仍需人来判断。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-36",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>推动人工智能第三次浪潮（2012 至今）快速发展的核心因素包括哪些（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>深度学习算法突破</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>大数据驱动</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>算力（GPU/TPU）提升</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>专家系统的普及</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>数据提供训练样本，GPU 等设备加速大规模运算，深度学习改进了特征学习。专家系统更能代表早期的规则方法。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-37",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列属于人工智能发展历程中重要事件的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>1956 年达特茅斯会议提出“人工智能”概念</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>1997 年“深蓝”战胜国际象棋世界冠军卡斯帕罗夫</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>2016 年 AlphaGo 战胜围棋世界冠军李世石</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>1946 年 ENIAC 诞生标志着人工智能的诞生</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>达特茅斯会议、深蓝获胜与AlphaGo获胜均为重要事件。</p>\n<h4>易错点</h4>\n<p>ENIAC诞生不是AI学科诞生标志。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-38",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于人工智能发展阶段的描述中正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>经历了多次高潮与低谷</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>早期以符号主义为主</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>后期连接主义与深度学习迅速发展</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>人工智能自诞生以来一直匀速发展，没有起伏</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>AI经历高潮低谷，早期符号主义及后来的连接主义是重要脉络。</p>\n<h4>易错点</h4>\n<p>发展不是持续匀速。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-39",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列属于人工智能主要流派的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>符号主义</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>连接主义</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>行为主义</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>虚无主义</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>符号主义、连接主义、行为主义是常见三大流派。</p>\n<h4>易错点</h4>\n<p>虚无主义不是AI技术流派。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-40",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列属于人工智能研究领域的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>机器学习</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>自然语言处理</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>文字排版</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>知识表示与推理</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "4"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>机器学习、NLP与知识表示推理是主要领域。</p>\n<h4>易错点</h4>\n<p>普通文字排版不是同层核心研究领域。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-41",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于达特茅斯会议的描述中正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>于 1956 年召开</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>被认为是人工智能诞生的标志</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>会上正式提出了“人工智能”这一术语</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>会上发明了第一台电子计算机</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>逐项分析：</p>\n<ul>\n<li><strong>A 正确</strong>：达特茅斯会议召开于 1956 年夏；</li>\n<li><strong>B 正确</strong>：该会议被公认为人工智能学科诞生的标志；</li>\n<li><strong>C 正确</strong>：会议正式确立并推广了“人工智能（Artificial Intelligence）”这一学科术语（注：约翰·麦卡锡在 1955 年会议提案中已首次使用该词，1956 年会议正式确立，按教材口径选 C）；</li>\n<li><strong>D 错误</strong>：第一台通用电子计算机 ENIAC 诞生于 1946 年，并非在 1956 年达特茅斯会议上发明。</li>\n</ul>\n<p>故本题选 <strong>ABC</strong>。</p>\n<h4>做题方法</h4>\n<p>核对两个关键年份：1946 年 ENIAC 诞生、1956 年达特茅斯会议标志着 AI 学科诞生。</p>\n<h4>易错点</h4>\n<p>混淆 1946 年（电子计算机）与 1956 年（人工智能诞生）两个里程碑事件。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-42",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于人工智能发展低谷原因的描述中正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>计算能力不足</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>数据资源有限</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>算法存在局限</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>人工智能没有任何应用价值</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>有限算力、数据与算法约束会使预期难以实现。</p>\n<h4>易错点</h4>\n<p>低谷不证明AI完全无应用价值。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-43",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列属于推动人工智能近期快速发展的因素有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>大数据</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>算力提升</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>纸张普及</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>深度学习算法突破</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "4"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>训练深层模型需要算法、计算资源和大量数据共同支持。纸张普及与这一轮技术发展没有直接关系。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-44",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于人工智能应用的说法中正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>智能语音助手</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>自动驾驶</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>医学影像诊断</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>人工手写书信</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>语音助手处理语言，自动驾驶感知环境并规划动作，医学影像分析识别异常区域。单纯人工书写无需智能系统。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-45",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列关于人工智能发展影响的描述中正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>推动社会生产方式变革</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>带来就业结构变化</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>引发伦理与安全讨论</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>导致计算机彻底消失</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>自动化改变生产流程，也会改变岗位所需技能。模型偏差、数据使用与责任归属又带来伦理和安全问题。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-46",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>信号采集与处理系统通常由哪些模块组成？</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>信号采集模块</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>信号传输模块</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>信号处理模块</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>数据显示模块</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "3",
      "4"
    ],
    "category": "智能感知",
    "knowledge_label": "智能感知",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>PDF 按采集、处理、显示三个功能模块划分。Word 另选传输，信号传输可独立实现，也可以由模块之间的接口完成。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-47",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>触觉感知技术可以应用于以下哪些领域？</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>智能机器人</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>医疗康复</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>航空航天</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>虚拟现实</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "智能感知",
    "knowledge_label": "智能感知",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>机器人接触控制、康复反馈、航天操作与虚拟现实均可应用触觉技术。</p>\n<h4>易错点</h4>\n<p>航空航天并非只使用视觉。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-48",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>智能感知系统的组成主要包含以下部分。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>传感器</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>信号采集与处理系统</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>分析决策系统</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>数据管理系统</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "智能感知",
    "knowledge_label": "智能感知",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>传感器把环境量转为信号，采集处理系统提取信息，决策系统给出响应。Word 另列数据管理，PDF 将其视为支撑功能。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-49",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>产生式系统一般由以下部分组成：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>规则库</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>综合数据库</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>产生式</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>推理机</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "4"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>产生式系统一般由三大核心部件组成：</p>\n<ul>\n<li><strong>A 规则库</strong>：存放用于推理的所有产生式规则（IF-THEN 规则）集合；</li>\n<li><strong>B 综合数据库（事实库）</strong>：存放初始事实、中间推理结果与最终结论；</li>\n<li><strong>D 推理机（控制系统）</strong>：负责匹配规则、冲突消解与控制推理执行。</li>\n</ul>\n<p>而 <strong>C（产生式）</strong> 只是规则库中的单条规则表示形式，不是与上述三大模块并列的系统组成部分。故本题选 <strong>ABD</strong>。</p>\n<h4>做题方法</h4>\n<p>区分“系统三大架构模块（库、库、机）”与“单条知识单元（产生式）”。</p>\n<h4>易错点</h4>\n<p>见题干有“产生式系统”就顺手误选 C“产生式”。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-50",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>基于五要素的本体结构是常见的用来描述领域中概念及其关系的形式化表示。下列属于五要素的是：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>实体的概念集合</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>概念或对象的属性、性质或特征</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>一组关系类型集合</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>本体的一系列规则</p>\n</div>"
      },
      {
        "id": 5,
        "xx": "E",
        "txt": "<div class=\"bank-markdown\"><p>基于关系类型 R 的概念三元组集合</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4",
      "5"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>按题目给出的知识图谱五部分口径，概念、属性、关系类型、规则与三元组共同组织领域知识。</p>\n<h4>易错点</h4>\n<p>经典C、R、F、A、I五元组另有函数和实例口径，选项与经典口径并不一一对应，需教材复核。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-51",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>知识的要素是指构成知识的必需元素。一般而言一个智能系统的知识包含：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>事实</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>规则</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>控制</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>元知识</p>\n</div>"
      },
      {
        "id": 5,
        "xx": "E",
        "txt": "<div class=\"bank-markdown\"><p>图谱</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>事实、规则、控制知识及元知识是常见知识构成类型。</p>\n<h4>易错点</h4>\n<p>图谱是组织表示形式，不是同层知识类型。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-52",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>知识图谱的内容更新方式主要有：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>全面更新</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>增量更新</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>批量更新</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>逐次更新</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>按更新范围区分，全面更新重建全部内容，增量更新只处理新增、修改或删除的部分。批量与逐次强调执行方式。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-53",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>从逻辑上看，知识库的更新包括：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>知识的更新</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>关系的更新</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>概念层的更新</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>数据层的更新</p>\n</div>"
      }
    ],
    "answer": [
      "3",
      "4"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>PDF 按逻辑结构选 CD。概念层定义类别和关系模式，数据层记录具体实体与事实。Word 全选，知识和关系的变化都可归入这两层。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-54",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>基于知识图谱的问答三个主要子任务如下：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>实体链接</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>关系识别</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>图谱</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>语义匹配</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "4"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>实体链接定位对象，关系识别确定查询关系，语义匹配将问题映射到图谱表达。</p>\n<h4>易错点</h4>\n<p>图谱是资源而非独立动作子任务。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-55",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>知识图谱在智能问答场景落地时，需重点关注的事项有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>实体与关系的完整性</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>知识更新的及时性</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>推理规则的合理性</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>界面的美观性</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>知识图谱在智能问答场景落地时，回答质量核心取决于实体与关系的完整性（A）、知识更新的及时性（B）以及推理规则的合理性（C）；界面美观性（D）属于前端视觉体验，不属于知识图谱核心落地事项。故本题选 <strong>ABC</strong>。</p>\n<h4>做题方法</h4>\n<p>聚焦知识图谱的数据完整性、时效性与推理合理性，排除前端视觉干扰项。</p>\n<h4>易错点</h4>\n<p>界面美观虽能提升产品体验，但不是知识图谱问答质量的核心指标。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-56",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>以下属于知识图谱典型应用场景的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>智能问答机器人</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>电商商品推荐</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>医疗辅助诊断</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>视频图像分割</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>智能问答机器人（A）、电商商品推荐（B）与医疗辅助诊断（C）均高度依赖实体关系查询与知识推理，属于知识图谱典型应用场景；视频图像分割（D）主要是计算机视觉像素级处理任务，不选。故本题选 <strong>ABC</strong>。</p>\n<h4>做题方法</h4>\n<p>按是否以实体关系建模与推理为核心来甄别知识图谱应用场景。</p>\n<h4>易错点</h4>\n<p>误选视觉感知任务“视频图像分割（D）”。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-57",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>知识图谱在智能问答场景落地时，需重点关注的事项有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>实体与关系的完整性</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>知识更新的及时性</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>推理规则的合理性</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>界面的美观性</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>知识图谱在智能问答场景落地时，回答质量核心取决于实体与关系的完整性（A）、知识更新的及时性（B）以及推理规则的合理性（C）；界面美观性（D）属于前端视觉体验，不属于知识图谱核心落地事项。故本题选 <strong>ABC</strong>。</p>\n<h4>做题方法</h4>\n<p>聚焦知识图谱的数据完整性、时效性与推理合理性，排除前端视觉干扰项。</p>\n<h4>易错点</h4>\n<p>界面美观虽能提升产品体验，但不是知识图谱问答质量的核心指标。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-58",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>以下属于知识图谱典型应用场景的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>智能问答机器人</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>电商商品推荐</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>医疗辅助诊断</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>视频图像分割</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "知识表示与知识图谱",
    "knowledge_label": "知识表示与知识图谱",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>智能问答机器人（A）、电商商品推荐（B）与医疗辅助诊断（C）均高度依赖实体关系查询与知识推理，属于知识图谱典型应用场景；视频图像分割（D）主要是计算机视觉像素级处理任务，不选。故本题选 <strong>ABC</strong>。</p>\n<h4>做题方法</h4>\n<p>按是否以实体关系建模与推理为核心来甄别知识图谱应用场景。</p>\n<h4>易错点</h4>\n<p>误选视觉感知任务“视频图像分割（D）”。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-59",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>根据 AI 核心技术图谱，以下哪些属于应用层的内容（）？</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>对话系统</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>自动驾驶</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>医疗诊断</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>PyTorch 框架</p>\n</div>"
      },
      {
        "id": 5,
        "xx": "E",
        "txt": "<div class=\"bank-markdown\"><p>推荐系统</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "5"
    ],
    "category": "人工智能基础",
    "knowledge_label": "人工智能基础",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>对话、驾驶、诊断和推荐直接服务具体场景。PyTorch 提供开发与训练工具，属于框架层。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-60",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>宗成庆老师在《统计自然语言处理》中将自然语言处理划分为 4 个层次，包含</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>形态学（morphology）</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>语法学（syntax）</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>语义学（semantics）</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>语用学（pragmatics）</p>\n</div>"
      },
      {
        "id": 5,
        "xx": "E",
        "txt": "<div class=\"bank-markdown\"><p>语音学（Phonetics）</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>题目采用形态、句法、语义、语用四层。</p>\n<h4>易错点</h4>\n<p>语音学可在其他分层出现，但不在此四层列表。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-61",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>主流语音识别框架一般是由 3 个部分组成：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>声学模型</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>编码器</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>解码器</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>语言模型</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "3",
      "4"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>传统框架由声学模型、语言模型和解码器构成。</p>\n<h4>易错点</h4>\n<p>现代端到端系统也可含编码器，不能把该三分法当唯一结构。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-62",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>词法分析都是围绕词语进行的分析，包括：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>中文分词</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>词性标注</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>命名实体识别</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>句法分析</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>中文分词、词性标注和NER均常归入词法处理。</p>\n<h4>易错点</h4>\n<p>句法分析研究组合结构，属于下一层。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-63",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>中文命名实体的难点主要有：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>命名实体表述多样，没有可以共同遵循的严格命名规范。</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>未登录词问题</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>实体内部特征不同，难以用统一的模型刻画所有实体的内部特征。</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>中文命名实体识别的歧义问题。</p>\n</div>"
      },
      {
        "id": 5,
        "xx": "E",
        "txt": "<div class=\"bank-markdown\"><p>命名实体识别的领域局限性。</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4",
      "5"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>命名多样、未登录词、内部异质性、歧义和领域迁移均构成挑战。</p>\n<h4>易错点</h4>\n<p>不能仅靠固定词典解决所有实体。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-64",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>在中文分词过程中，歧义识别是指同样的一句话，可能有两种或者更多的切分方法。主要的歧义有两种：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>交集型歧义</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>词义歧义</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>组合型歧义</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>多音字</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "3"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>中文自动分词的切分歧义主要分为两类：</p>\n<ul>\n<li><strong>A 交集型歧义</strong>：字串 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\">A</span><span class=\"mord mathnormal\" style=\"margin-right:0.09618em;\">J</span><span class=\"mord mathnormal\" style=\"margin-right:0.05017em;\">B</span></span></span></span> 中 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\">A</span><span class=\"mord mathnormal\" style=\"margin-right:0.09618em;\">J</span></span></span></span> 与 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.09618em;\">J</span><span class=\"mord mathnormal\" style=\"margin-right:0.05017em;\">B</span></span></span></span> 均成词（如“结合成分子”可切为“结合/成/分子”或“结/合成/分子”）；</li>\n<li><strong>C 组合型歧义</strong>：字串 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.6833em;\"></span><span class=\"mord mathnormal\">A</span><span class=\"mord mathnormal\" style=\"margin-right:0.05017em;\">B</span></span></span></span> 既可合为一词也可拆为两词（如“把手”在“门把手”中为一词，在“把手举起来”中为“把/手”）。</li>\n</ul>\n<p>而 B（词义歧义）属于语义理解层，D（多音字歧义）属于语音层，均不属于分词切分歧义。故本题选 <strong>AC</strong>。</p>\n<h4>做题方法</h4>\n<p>记住中文分词两大经典歧义及例词：交集型（“结合成分子”）、组合型（“把手”）。</p>\n<h4>易错点</h4>\n<p>把语义层的词义歧义或语音层的多音字混入分词歧义。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-65",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>命名实体识别包括两个子任务：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>边界识别</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>确定实体的类型</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>地名识别</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>人名识别</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>命名实体识别（NER）包含两个核心子任务：<strong>实体边界识别</strong>（确定实体在文本中的起止位置，对应 A）和<strong>实体类别判定</strong>（判断该实体属于人名、地名、机构名等哪一类，对应 B）。C（人名识别）和 D（机构名识别）只是具体的实体类别，不是并列子任务阶段。故本题选 <strong>AB</strong>。</p>\n<h4>做题方法</h4>\n<p>区分任务的“通用处理步骤（找边界 + 定类别）”与“具体实体类别实例（人名、机构名）”。</p>\n<h4>易错点</h4>\n<p>把具体实体类型（人名、机构名）误当成 NER 的两个子任务。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-66",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>命名实体识别评价指标采用自然语言处理领域常用的 3 个指标进行测评，分别为：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>精确率</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>召回率</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>识别率</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>F-测度</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "4"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>命名实体识别（NER）作为信息抽取任务，在 NLP 中最常用的三大评测指标是：<strong>精确率 / 准确率（Precision，P）</strong>、<strong>召回率（Recall，R）</strong> 以及二者的调和平均 <strong>F1 值</strong>（对应 A、C、D）。查错率（B）不是标准三大评测指标。故本题选 <strong>ACD</strong>。</p>\n<h4>做题方法</h4>\n<p>牢记信息抽取与分类评测黄金三指标：Precision（精确率）、Recall（召回率）、F1-score。</p>\n<h4>易错点</h4>\n<p>容易误选非标准指标“查错率（B）”。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-67",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>目前研究界存在两种主流的句法标注体系：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>句法结构分析</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>词法结构分析</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>短语结构分析</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>依存句法分析</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "4"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 3,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>PDF 选 AD，Word 选 CD。常见的两类标注是短语结构和依存结构，前者按成分分组，后者标明词间支配关系。PDF 用较宽泛的“句法结构分析”指前者。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-68",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>统计翻译中的三个关键问题：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>估计语言模型概率；</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>估计解码概率</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>估计翻译概率</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>快速有效地搜索 T，使得语言模型概率×翻译概率最大。</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "3",
      "4"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>基于噪声信道模型的统计机器翻译目标是求 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.9468em;\"></span><span class=\"mord accent\"><span class=\"vlist-t\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.9468em;\"><span style=\"top:-3em;\"><span class=\"pstrut\" style=\"height:3em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">T</span></span><span style=\"top:-3.2523em;\"><span class=\"pstrut\" style=\"height:3em;\"></span><span class=\"accent-body\" style=\"left:-0.1667em;\"><span class=\"mord\">^</span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mop\">ar<span style=\"margin-right:0.01389em;\">g</span></span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mop\"><span class=\"mop\">max</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3283em;\"><span style=\"top:-2.55em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mathnormal mtight\" style=\"margin-right:0.13889em;\">T</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.15em;\"><span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">T</span><span class=\"mclose\">)</span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\" style=\"margin-right:0.05764em;\">S</span><span class=\"mord\">∣</span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">T</span><span class=\"mclose\">)</span></span></span></span>，对应三个关键问题：</p>\n<ul>\n<li><strong>A 估计语言模型概率 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">T</span><span class=\"mclose\">)</span></span></span></span></strong>（衡量目标语译文的流畅度）；</li>\n<li><strong>C 估计翻译模型概率 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\" style=\"margin-right:0.05764em;\">S</span><span class=\"mord\">∣</span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">T</span><span class=\"mclose\">)</span></span></span></span></strong>（衡量源语与目标语的对应忠实度）；</li>\n<li><strong>D 设计高效的解码算法</strong>（在海量候选译文中搜索使概率乘积最大的最优译文）。</li>\n</ul>\n<p>B 项“估计解码概率”说法错误（解码是搜索过程而非估计概率）。故本题选 <strong>ACD</strong>。</p>\n<h4>做题方法</h4>\n<p>背熟公式 <span class=\"katex\"><span class=\"katex-html\" aria-hidden=\"true\"><span class=\"base\"><span class=\"strut\" style=\"height:0.9468em;\"></span><span class=\"mord accent\"><span class=\"vlist-t\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.9468em;\"><span style=\"top:-3em;\"><span class=\"pstrut\" style=\"height:3em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">T</span></span><span style=\"top:-3.2523em;\"><span class=\"pstrut\" style=\"height:3em;\"></span><span class=\"accent-body\" style=\"left:-0.1667em;\"><span class=\"mord\">^</span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span><span class=\"mrel\">=</span><span class=\"mspace\" style=\"margin-right:0.2778em;\"></span></span><span class=\"base\"><span class=\"strut\" style=\"height:1em;vertical-align:-0.25em;\"></span><span class=\"mop\">ar<span style=\"margin-right:0.01389em;\">g</span></span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mop\"><span class=\"mop\">max</span><span class=\"msupsub\"><span class=\"vlist-t vlist-t2\"><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.3283em;\"><span style=\"top:-2.55em;margin-right:0.05em;\"><span class=\"pstrut\" style=\"height:2.7em;\"></span><span class=\"sizing reset-size6 size3 mtight\"><span class=\"mord mathnormal mtight\" style=\"margin-right:0.13889em;\">T</span></span></span></span><span class=\"vlist-s\">​</span></span><span class=\"vlist-r\"><span class=\"vlist\" style=\"height:0.15em;\"><span></span></span></span></span></span></span><span class=\"mspace\" style=\"margin-right:0.1667em;\"></span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">T</span><span class=\"mclose\">)</span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">P</span><span class=\"mopen\">(</span><span class=\"mord mathnormal\" style=\"margin-right:0.05764em;\">S</span><span class=\"mord\">∣</span><span class=\"mord mathnormal\" style=\"margin-right:0.13889em;\">T</span><span class=\"mclose\">)</span></span></span></span>，三项依次对应：语言模型、翻译模型、解码搜索。</p>\n<h4>易错点</h4>\n<p>把“设计解码算法（D）”与编造的“估计解码概率（B）”混淆。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-69",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>下列属于语义分析的基本任务的是：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>词义消歧</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>语义角色标注</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>词性标注</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>指代消歧</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "4"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>逐项按 NLP 层次归类：</p>\n<ul>\n<li><strong>A 词义消歧（WSD）</strong>：确定多义词在上下文中的具体语义 → 语义层；</li>\n<li><strong>B 语义角色标注（SRL）</strong>：识别谓词的施事、受事等语义角色 → 语义层；</li>\n<li><strong>D 指代消歧</strong>：确定代词所指代的具体实体 → 语义/篇章层；</li>\n<li><strong>C 词性标注（POS）</strong>：标注词的名词、动词等语法词性 → 属于<strong>词法分析层</strong>，排除。</li>\n</ul>\n<p>故本题选 <strong>ABD</strong>。</p>\n<h4>做题方法</h4>\n<p>明确 NLP 分层：词法（分词、词性标注）→ 句法（句法分析）→ 语义（词义消歧、语义角色标注、指代消歧）。</p>\n<h4>易错点</h4>\n<p>误把词法层的“词性标注（C）”归入语义分析任务。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-70",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>一般而言，信息抽取主要包括三个子任务：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>谓词抽取</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>事件抽取</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>实体抽取与链指</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>关系抽取</p>\n</div>"
      }
    ],
    "answer": [
      "2",
      "3",
      "4"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>实体及链接、关系、事件是常见信息抽取任务。</p>\n<h4>易错点</h4>\n<p>谓词抽取可能是过程步骤，但非题目三类总任务。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-71",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>自从机器翻译的思想提出以来，机器翻译的研究受到了国内外研究学者的广泛关注，期间产生了多种基于不同理论的翻译系统模型。比如：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>神经机器翻译模型</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>基于规则的机器翻译模型</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>基于实例的机器翻译模型</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>统计机器翻译模型</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>神经、规则、实例及统计方法都是机器翻译路线。</p>\n<h4>易错点</h4>\n<p>神经翻译也可视为统计学习的一类，但课程单列。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-72",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>统计机器翻译的优点：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>不需要针对语言对打造专门的翻译引擎，只要有足够多该语言对的文本作为训练集，就可以训练该语言对的通用翻译引擎。</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>只需要人工书写翻译规则，不需要人工准备双语句对库和单语数据。</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>效率高，整个模型训练学习的时间可以压缩到几天。</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>模型训练学习过程基本上不需要人工干预，基本全自动完成。</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "3",
      "4"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>逐项分析统计机器翻译（SMT）相对基于规则方法的优点：</p>\n<ul>\n<li><strong>A 正确</strong>：自动从双语平行语料库中学习统计知识，减少人工编写规则的成本；</li>\n<li><strong>B 错误</strong>：将二者颠倒了——依赖人工语法规则的是规则法，而统计法是从语料中自动学习概率分布；</li>\n<li><strong>C 正确</strong>：语言模型与翻译模型本身即可按概率优先选择更自然的译文，一定程度上缓解歧义；</li>\n<li><strong>D 正确</strong>：算法框架语言无关，更换双语语料即可快速迁移到新语种。</li>\n</ul>\n<p>故本题选 <strong>ACD</strong>。</p>\n<h4>做题方法</h4>\n<p>抓住统计法“数据驱动、语言无关、概率消歧”三大优势，识破把规则法与统计法颠倒的干扰项。</p>\n<h4>易错点</h4>\n<p>未细读 B 项主语而误以为描述的是统计法优点。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-73",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>基于实例的机器翻译的基本思想实际上模仿了人类翻译外语过程中的基本模式，翻译过程主要是由 3个步骤构成，即：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>划分片断</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>片断翻译</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>短语翻译</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>重组片断</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "4"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>对输入划分片段，匹配翻译片段，再重组成目标句。</p>\n<h4>易错点</h4>\n<p>短语翻译与片段翻译含义重叠，并非额外第四步骤。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-74",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>基于规则的翻译过程一般包括以下哪些步骤：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>对源语言句子进行句法和语义分析；</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>目标语言句子词法选择与生成。</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>源语言词汇到目标语言句子词汇的转换；</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>目标语言句子句法结构生成；</p>\n</div>"
      },
      {
        "id": 5,
        "xx": "E",
        "txt": "<div class=\"bank-markdown\"><p>源语言句子结构到目标语言句子结构的转换；</p>\n</div>"
      },
      {
        "id": 6,
        "xx": "F",
        "txt": "<div class=\"bank-markdown\"><p>对源语言句子进行词法分析；</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4",
      "5",
      "6"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>基于规则的机器翻译完整流程包含全部 6 个步骤（注意选项顺序被打乱，实际执行顺序为）：<br>\n<strong>F（源语词法分析）→ A（源语句法与语义分析）→ C（词汇转换）→ E（结构转换）→ D（目标语句法生成）→ B（目标语词法选择与生成）</strong>。</p>\n<p>六个选项全部属于标准流程环节，故全选 <strong>ABCDEF</strong>。</p>\n<h4>做题方法</h4>\n<p>按“源语分析（词法→句法语义）→ 转换（词汇→结构）→ 目标语生成（句法→词法）”三阶段串联 6 个步骤。</p>\n<h4>易错点</h4>\n<p>因选项顺序乱序而误以为其中某几项多余。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-75",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>神经机器翻译主要包含两个部分：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>编码器</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>编辑器</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>解码器</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>编译器</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "3"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>编码器表征源句，解码器产生目标语言序列。</p>\n<h4>易错点</h4>\n<p>编辑器与编译器不是该模型两部分。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-76",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>根据文本分析的颗粒度不同，可以将文本情感分析分为：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>段落级情感分析</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>词语级情感分析</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>句子级情感分析</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>篇章级情感分析</p>\n</div>"
      }
    ],
    "answer": [
      "2",
      "3",
      "4"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>PDF 按词语、句子和篇章三个层级划分。Word 还列入段落级，实际应用可以单独分析段落，但本题沿用三层划分。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-77",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>目前，机器翻译面临的困难有：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>自然语言处理各个层次普遍存在的歧义。</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>语言运用的不规范性以及新的词汇、术语、结构、语义……</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>基于翻译原理的机器只能学习符号规则，无法真正了解语言的内涵。</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>机器翻译的解不唯一，而且始终存在人为的标准。</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>一词多义、口语省略、新词和文化背景都会给翻译带来困难。同一句话还可能有多种合理译法，评价依赖语境与人的判断。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-78",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>上下文无关文法的定义包括四个集合：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>N：有限的非终端语法标识的集合，即基本的句法类别，亦即语法树上非叶子结点的集合；</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>S：起始标识；</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>Σ：有限的终端标识集合，也是语句中所有单词的集合（词典），位于句法树的叶子结点。句法树的叶子结点允许为空；</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>E：终止标识；</p>\n</div>"
      },
      {
        "id": 5,
        "xx": "E",
        "txt": "<div class=\"bank-markdown\"><p>R：构建句法树的有限个规则的集合，表述了句法树的构建过程。</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "5"
    ],
    "category": "自然语言处理",
    "knowledge_label": "自然语言处理",
    "difficulty": 3,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>上下文无关文法包含非终结符集合 N、终结符集合 Σ、产生式规则集合 R 和开始符号 S，无需另设终止标识 E。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-79",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>根据不同的应用需要，图像分割可以分为以下三类：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>语义分割</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>实例分割</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>全景分割</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>分镜分割</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>语义分割分像素类别，实例分割区分个体，全景分割结合两者。</p>\n<h4>易错点</h4>\n<p>分镜是视频镜头切分，不是该三分类。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-80",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>滤光镜的用途很多，可以分为以下几类：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>柔光镜</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>滤色镜</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>偏光镜</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>特殊效果镜</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>柔光、滤色、偏光与特殊效果滤镜都有具体成像用途。</p>\n<h4>易错点</h4>\n<p>这些用途分类可能有交叉。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-81",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>引入机器视觉的益处主要有：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>更精确</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>更高效</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>识别更快的速度</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>更客观</p>\n</div>"
      },
      {
        "id": 5,
        "xx": "E",
        "txt": "<div class=\"bank-markdown\"><p>更大感光范围</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4",
      "5"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>自动视觉可提升重复测量精度、吞吐速度、客观一致性，并可使用更宽光谱传感。</p>\n<h4>易错点</h4>\n<p>优势依硬件与任务，不能理解成必然全面超越人眼。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-82",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>图像处理技术包括：</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>图像增强</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>图像分割</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>图像处理</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>投影、定位</p>\n</div>"
      },
      {
        "id": 5,
        "xx": "E",
        "txt": "<div class=\"bank-markdown\"><p>图像特征提取</p>\n</div>"
      },
      {
        "id": 6,
        "xx": "F",
        "txt": "<div class=\"bank-markdown\"><p>边缘提取</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4",
      "5",
      "6"
    ],
    "category": "计算机视觉",
    "knowledge_label": "计算机视觉",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p>图像增强改善可视性，分割划分区域，投影、定位、特征与边缘提取帮助描述目标。C 重复了题干的上位概念，Word 未选，PDF 将其一并计入。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-83",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>机器学习应用的核心逻辑与价值，说法正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>无需编写复杂公式，自动发现数据规律</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>仅能处理表格结构化数据</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>从数据记录工具升级为决策辅助工具</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>呼应“数据→规律→决策”的机器学习思维</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "3",
      "4"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>从样本中学习规律可以辅助预测和决策。输入还可以是图像、音频和文本，因此“仅能处理表格”不成立。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-84",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>机器学习应用的核心逻辑与价值，说法正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>无需编写复杂公式，自动发现数据规律</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>仅能处理表格结构化数据</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>从数据记录工具升级为决策辅助工具</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>呼应“数据→规律→决策”的机器学习思维</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "3",
      "4"
    ],
    "category": "机器学习",
    "knowledge_label": "机器学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>例如从历年订单中学习季节规律，再预测备货量，体现了数据到规律再到决策的过程。机器学习也能处理图像等非表格数据。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-85",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>关于 Transformer 对大模型的支撑作用，说法正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>通过自注意力机制捕捉文本长距离依赖</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>支持并行处理，提升大模型运算效率</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>为大模型的语言理解能力奠定基础</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>为大模型的语言生成能力奠定基础</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "深度学习",
    "knowledge_label": "深度学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>自注意力能直接关联远距离词语，训练时多个位置可并行计算。由此得到的上下文表示既能支持理解，也可用于生成。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-86",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>关于 Transformer 对大模型的支撑作用，说法正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>通过自注意力机制捕捉文本长距离依赖</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>支持并行处理，提升大模型运算效率</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>为大模型的语言理解能力奠定基础</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>为大模型的语言生成能力奠定基础</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "深度学习",
    "knowledge_label": "深度学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>通过注意力，模型可以把代词与较远的先行词联系起来，也可以利用前文预测后续词。并行优势主要体现在训练阶段。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-87",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>关于 CNN、RNN、Transformer 三大经典模型的差异，说法正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>CNN 处理数据时，特征提取维度以空间为主</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>RNN 因循环结构，难以并行处理数据</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>Transformer 通过自注意力机制，能更好捕捉长距离数据依赖</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>三大模型均仅能处理单一类型数据（如图像/文本）</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "2",
      "3"
    ],
    "category": "深度学习",
    "knowledge_label": "深度学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>CNN 擅长提取空间特征，RNN 逐步传递状态，Transformer 可直接关联相距较远的位置。三种架构都能用于多种数据。</p>\n</div>"
  },
  {
    "pid": "sdut:ai_b_V2611:3-88",
    "subject": 1008,
    "type": 1,
    "content": "<div class=\"bank-markdown\"><p>以下深度学习模型与应用场景的匹配，正确的有（）。</p>\n</div>",
    "options": [
      {
        "id": 1,
        "xx": "A",
        "txt": "<div class=\"bank-markdown\"><p>图像分类任务→CNN</p>\n</div>"
      },
      {
        "id": 2,
        "xx": "B",
        "txt": "<div class=\"bank-markdown\"><p>长文本生成任务→Transformer</p>\n</div>"
      },
      {
        "id": 3,
        "xx": "C",
        "txt": "<div class=\"bank-markdown\"><p>实时股价预测（时序数据）→RNN</p>\n</div>"
      },
      {
        "id": 4,
        "xx": "D",
        "txt": "<div class=\"bank-markdown\"><p>语音识别（时序数据）→CNN</p>\n</div>"
      }
    ],
    "answer": [
      "1",
      "3"
    ],
    "category": "深度学习",
    "knowledge_label": "深度学习",
    "difficulty": 2,
    "explanation": "<div class=\"bank-markdown\"><h4>解析</h4>\n<p><strong>原卷重点题</strong></p>\n<p>PDF 只选 AC，对应图像空间特征与股价时序依赖。Word 选 ABC，长文本生成也确实是 Transformer 的典型用途。CNN 同样可处理语音频谱，题目按典型搭配考查，答案存在争议。</p>\n</div>"
  }
];
