export const ojExplanations = [
  {
    "pid": "sdut:pta_V2611:7-1",
    "explanation": "华氏温度每升高 9 度，摄氏温度升高 5 度，32°F 对应 0°C。",
    "method": "先算温差，再乘 5 除以 9，用 .2f 输出。",
    "pitfall": "整除 // 会丢掉小数，尤其要检查低于 32°F 的输入。",
    "solution_code": "f = int(input())\nprint(f\"{(f - 32) * 5 / 9:.2f}\")"
  },
  {
    "pid": "sdut:pta_V2611:7-2",
    "explanation": "三行输出共用同一组年月日，只有分隔符不同。",
    "method": "逐行读成整数，用三个格式化字符串分别拼接。",
    "pitfall": "转成整数可去掉前导零，直接用逗号分隔 print 参数会多出空格。",
    "solution_code": "y, m, d = int(input()), int(input()), int(input())\nprint(f\"{y}-{m}-{d}\")\nprint(f\"{y}/{m}/{d}\")\nprint(f\"{y}年{m}月{d}日\")"
  },
  {
    "pid": "sdut:pta_V2611:7-3",
    "explanation": "圆面积等于圆周率乘半径的平方。",
    "method": "用 r ** 2 求平方，乘 3.14159 后保留两位小数。",
    "pitfall": "^ 是按位异或。改用 math.pi 也可能使大半径的结果与题目不符。",
    "solution_code": "r = int(input())\nprint(f\"{3.14159 * r ** 2:.2f}\")"
  },
  {
    "pid": "sdut:pta_V2611:7-4",
    "explanation": "方程 ax+b=0 在 a 非零时有唯一解 x=−b/a。",
    "method": "先处理 a=0 的提示，再计算并按 x= 加两位小数输出。",
    "pitfall": "b 为零时直接取 0，避免负数作除数时显示 -0.00。",
    "solution_code": "a, b = int(input()), int(input())\nif a == 0:\n    print(\"a的值为无效值0\")\nelse:\n    x = -b / a if b else 0\n    print(f\"x={x:.2f}\")"
  },
  {
    "pid": "sdut:pta_V2611:7-5",
    "explanation": "判别式由 b 的平方减去 4、a、c 的乘积得到。",
    "method": "按 a、b、c 的顺序读入，分别写出平方项和乘积项。",
    "pitfall": "4ac 要写成 4*a*c，平方用 **，无需对结果开方。",
    "solution_code": "a, b, c = int(input()), int(input()), int(input())\nprint(b ** 2 - 4 * a * c)"
  },
  {
    "pid": "sdut:pta_V2611:7-6",
    "explanation": "每英里对应 1.609 千米，换算结果与输入成正比。",
    "method": "用 float 读入英里数，乘换算系数后格式化为两位小数。",
    "pitfall": "“千米”后用半角冒号，不加空格，也不要把小数输入转成整数。",
    "solution_code": "miles = float(input())\nprint(f\"千米:{miles * 1.609:.2f}\")"
  },
  {
    "pid": "sdut:pta_V2611:7-7",
    "explanation": "三个整数的和仍是整数，均值可能含小数。",
    "method": "先把和存入 s，再用 s / 3 求均值，一次输出两个量。",
    "pitfall": "只有均值保留两位小数，中间用半角逗号且不留空格。",
    "solution_code": "s = int(input()) + int(input()) + int(input())\nprint(f\"{s},{s / 3:.2f}\")"
  },
  {
    "pid": "sdut:pta_V2611:7-8",
    "explanation": "姓名是欢迎语中唯一需要替换的部分。",
    "method": "用 input() 读取整行，再将姓名嵌入固定句式。",
    "pitfall": "保留姓名内部的空格，两处逗号和末尾感叹号都用全角。",
    "solution_code": "name = input()\nprint(f\"嗨，{name}，欢迎来到山东理工大学！\")"
  },
  {
    "pid": "sdut:pta_V2611:7-9",
    "explanation": "整数与零比较有正、负、零三种互斥结果。",
    "method": "先判断大于零，再判断小于零，剩下的输出 0。",
    "pitfall": "正负数只打印符号，不附带数值，零没有正负号。",
    "solution_code": "x = int(input())\nprint(\"+\" if x > 0 else \"-\" if x < 0 else \"0\")"
  },
  {
    "pid": "sdut:pta_V2611:7-10",
    "explanation": "较大值取决于数值大小，两个数相等时任选一个即可。",
    "method": "把两行输入都转成 int，再调用 max。",
    "pitfall": "按字符串比较时 '9' 大于 '10'，会选错结果。",
    "solution_code": "a, b = int(input()), int(input())\nprint(max(a, b))"
  },
  {
    "pid": "sdut:pta_V2611:7-11",
    "explanation": "符号函数只保留输入的正负性，返回 1、−1 或 0。",
    "method": "分别判断 x>0 和 x<0，其余情况返回 0。",
    "pitfall": "这里输出整数，正数要输出 1，不能只打印加号。",
    "solution_code": "x = int(input())\nprint(1 if x > 0 else -1 if x < 0 else 0)"
  },
  {
    "pid": "sdut:pta_V2611:7-12",
    "explanation": "分段函数在 x=3 处单独取 10，左侧为常数，右侧为直线。",
    "method": "依次判断小于、等于 3，其余代入 2x+1，最后格式化 x 和 y。",
    "pitfall": "先舍入会让接近 3 的数进入错误分支。两个数都要保留两位小数。",
    "solution_code": "x = float(input())\ny = 1.2 if x < 3 else 10 if x == 3 else 2 * x + 1\nprint(f\"f({x:.2f})={y:.2f}\")"
  },
  {
    "pid": "sdut:pta_V2611:7-13",
    "explanation": "正整数除以 2 的余数正好对应偶数标记 0 和奇数标记 1。",
    "method": "用 % 取得余数，直接输出即可。",
    "pitfall": "/ 求商，// 求整商，两者都不能代替取余。",
    "solution_code": "print(int(input()) % 2)"
  },
  {
    "pid": "sdut:pta_V2611:7-14",
    "explanation": "绝对值表示数到零的距离，因此结果总是非负。",
    "method": "读入整数后调用 abs，负数会变成其相反数。",
    "pitfall": "直接取负会把原本的正数也变成负数。",
    "solution_code": "print(abs(int(input())))"
  },
  {
    "pid": "sdut:pta_V2611:7-15",
    "explanation": "平时成绩和考试成绩权重相同，平均分达到 60 就通过。",
    "method": "用浮点数读取两项成绩，先相加再除以 2，与 60 比较。",
    "pitfall": "恰好 60 应通过，59.5 不能先四舍五入。",
    "solution_code": "usual, exam = float(input()), float(input())\nprint(\"通过\" if (usual + exam) / 2 >= 60 else \"不通过\")"
  },
  {
    "pid": "sdut:pta_V2611:7-16",
    "explanation": "三条正边长排序后，最难满足的是两条短边之和大于最长边。",
    "method": "升序解包为 a、b、c，只判断 a+b>c。",
    "pitfall": "相等时三点共线，输出小写 no。不要假设第三个输入一定最长。",
    "solution_code": "a, b, c = sorted([int(input()), int(input()), int(input())])\nprint(\"yes\" if a + b > c else \"no\")"
  },
  {
    "pid": "sdut:pta_V2611:7-17",
    "explanation": "三个数中最大的一个就是结果，并列时只输出一次。",
    "method": "依次读入三个整数，一起传给 max。",
    "pitfall": "手动比较时若把最大值初始化为 0，全负数输入会出错。",
    "solution_code": "print(max(int(input()), int(input()), int(input())))"
  },
  {
    "pid": "sdut:pta_V2611:7-18",
    "explanation": "评级依据月均消费，基础为一星，每跨过一道门槛增加一星。",
    "method": "年消费除以 12，依次比较四个门槛，再用字符串乘法输出星号。",
    "pitfall": "达到门槛就升级，月均恰好 5000 时应输出五颗星。",
    "solution_code": "m = float(input()) / 12\nstars = 1\nfor threshold in (2000, 3000, 4000, 5000):\n    if m >= threshold:\n        stars += 1\nprint(\"*\" * stars)"
  },
  {
    "pid": "sdut:pta_V2611:7-19",
    "explanation": "电费分档累加。每度先计 0.538 元，超过 230 度加收 0.05 元，超过 400 度再加收 0.30 元。",
    "method": "用 max(n−门槛, 0) 求超额度数，以千分之一元累计，最后除以 1000。",
    "pitfall": "第三档每度共 0.888 元，只有超过 400 度的部分按此价收费。",
    "solution_code": "n = int(input())\nfee = n * 538 + max(n - 230, 0) * 50 + max(n - 400, 0) * 300\nprint(f\"{fee / 1000:.2f}\")"
  },
  {
    "pid": "sdut:pta_V2611:7-20",
    "explanation": "步行比骑车多用的时间为 d/1.2−(27+23+d/3)=d/2−50 秒。",
    "method": "令时间差为零得分界点 100 米。大于它选 Bike，小于它选 Walk。",
    "pitfall": "100 米恰好一样快，输出 All。漏算开锁和停车时间会改变分界点。",
    "solution_code": "d = float(input())\nprint(\"Bike\" if d > 100 else \"Walk\" if d < 100 else \"All\")"
  },
  {
    "pid": "sdut:pta_V2611:7-21",
    "explanation": "零点的函数值单独定义，其余整数对应 2x−1 的倒数。",
    "method": "先判断零点，再用 1 / (2*x - 1) 计算一般情况。",
    "pitfall": "分母要整体加括号，零点也要输出三位小数。",
    "solution_code": "x = int(input())\ny = 0 if x == 0 else 1 / (2 * x - 1)\nprint(f\"{y:.3f}\")"
  },
  {
    "pid": "sdut:pta_V2611:7-22",
    "explanation": "用水量以 15 吨为界，第一段在分界处的费用是 20 元。",
    "method": "按 x≤15 选择 4x/3，否则代入 2.5x−17.5，保留两位小数。",
    "pitfall": "第二段公式已经包含前 15 吨的费用，不要再加 20 元。",
    "solution_code": "x = float(input())\nfee = 4 * x / 3 if x <= 15 else 2.5 * x - 17.5\nprint(f\"{fee:.2f}\")"
  },
  {
    "pid": "sdut:pta_V2611:7-23",
    "explanation": "首小时免费，随后两小时每小时 5 元，超过三小时的部分每小时 10 元。",
    "method": "第二档时长限制在 0 到 2 小时，第三档取超过 3 小时的部分，合计后再与 50 取较小值。",
    "pitfall": "按实际时长计费，不能向上取整。输出保留一位小数并注意单位前的空格。",
    "solution_code": "h = float(input())\nfee = 5 * min(max(h - 1, 0), 2) + 10 * max(h - 3, 0)\nprint(f\"停车费用为: {min(fee, 50):.1f} 元\")"
  },
  {
    "pid": "sdut:pta_V2611:10-1",
    "explanation": "每名学生占一行，统计男女生人数就是分别计算各组的行数。",
    "method": "用性别作分组键，在 SELECT 中同时列出性别和 COUNT(*)。",
    "pitfall": "COUNT(身高) 会漏掉未填写身高的学生。",
    "solution_code": "SELECT 性别, COUNT(*) AS 人数 FROM xsda GROUP BY 性别;"
  },
  {
    "pid": "sdut:pta_V2611:10-2",
    "explanation": "每个性别需要一个平均身高，因此先分组再求均值。",
    "method": "在 xsda 中按性别分组，对每组的身高列调用 AVG。",
    "pitfall": "用身高总和除以总人数会把缺失身高也算进分母。",
    "solution_code": "SELECT 性别, AVG(身高) AS 平均身高 FROM xsda GROUP BY 性别;"
  },
  {
    "pid": "sdut:pta_V2611:10-3",
    "explanation": "每个账号代表一位读者，按性别分组即可分别统计。",
    "method": "在读者表按性别 GROUP BY，用 COUNT(*) 统计每组人数。",
    "pitfall": "同名读者可能有不同账号，按姓名去重会少算。",
    "solution_code": "SELECT 性别, COUNT(*) AS 人数 FROM 读者 GROUP BY 性别;"
  },
  {
    "pid": "sdut:pta_V2611:10-4",
    "explanation": "售价上调 5% 等价于将原价乘以 1+0.05。",
    "method": "用 WHERE 匹配科学出版社，SET 右侧引用该行原售价。",
    "pitfall": "直接加 5 表示涨五元，漏掉 WHERE 会影响其他出版社。",
    "solution_code": "UPDATE 图书 SET 售价 = 售价 * 1.05 WHERE 出版社 = '科学出版社';"
  },
  {
    "pid": "sdut:pta_V2611:10-5",
    "explanation": "员工编号唯一确定要更正的员工。",
    "method": "用 WHERE 匹配编号 '133'，在 SET 中把性别改为 '男'。",
    "pitfall": "编号是字符字段，别把筛选条件写进 SET。",
    "solution_code": "UPDATE 员工 SET 性别 = '男' WHERE 员工编号 = '133';"
  },
  {
    "pid": "sdut:pta_V2611:10-6",
    "explanation": "书名是要修改的内容，条形码才是定位图书的依据。",
    "method": "按 'TP303.5' 精确匹配，把书名更新为 '大学计算机'。",
    "pitfall": "条形码中的点也是编码的一部分，模糊匹配可能误改其他书。",
    "solution_code": "UPDATE 图书 SET 书名 = '大学计算机' WHERE 条形码 = 'TP303.5';"
  },
  {
    "pid": "sdut:pta_V2611:10-7",
    "explanation": "删除对象是条形码为 TP204.2 的整条图书记录。",
    "method": "用 DELETE FROM 指定图书表，再按完整条形码筛选。",
    "pitfall": "DELETE 后不用星号，省略 WHERE 会删除所有行。",
    "solution_code": "DELETE FROM 图书 WHERE 条形码 = 'TP204.2';"
  },
  {
    "pid": "sdut:pta_V2611:10-8",
    "explanation": "一条借阅记录通过账号和条形码关联读者与图书。",
    "method": "列出账号、条形码两列，依次填入 'D004' 和 'TP204.2'。",
    "pitfall": "两列日期沿用默认 NULL，不要自行填入当前日期。",
    "solution_code": "INSERT INTO 借阅 (账号, 条形码) VALUES ('D004', 'TP204.2');"
  },
  {
    "pid": "sdut:pta_V2611:10-9",
    "explanation": "新增订单需要同时记录订单本身、顾客和经办员工的编号。",
    "method": "显式写出三个编号列，VALUES 按对应顺序提供字符串。",
    "pitfall": "员工编号 '023' 的前导零必须保留，日期与运费不要补零。",
    "solution_code": "INSERT INTO 订单 (订单编号, 顾客编号, 员工编号) VALUES ('10331', 'J101', '023');"
  },
  {
    "pid": "sdut:pta_V2611:10-10",
    "explanation": "新顾客只提供编号、公司名称和城市。",
    "method": "显式列出三列，依次填入 'Z001'、'大胜教育'、'淄博'。",
    "pitfall": "城市和公司地址是不同列，未提供的地址和电话应保留 NULL。",
    "solution_code": "INSERT INTO 顾客 (顾客编号, 公司名称, 城市) VALUES ('Z001', '大胜教育', '淄博');"
  },
  {
    "pid": "sdut:pta_V2611:10-11",
    "explanation": "售价范围是闭区间 [50,70]。",
    "method": "用 BETWEEN 50 AND 70 过滤售价，以星号返回全部列。",
    "pitfall": "用严格大于和小于会漏掉恰好 50 元或 70 元的书。",
    "solution_code": "SELECT * FROM 图书 WHERE 售价 BETWEEN 50 AND 70;"
  },
  {
    "pid": "sdut:pta_V2611:10-12",
    "explanation": "作者决定保留哪些行，输出要求决定保留哪些列。",
    "method": "精确匹配作者 '李凯'，按条形码、书名、作者、出版社的顺序选列。",
    "pitfall": "SELECT * 会额外带出售价等字段。",
    "solution_code": "SELECT 条形码, 书名, 作者, 出版社 FROM 图书 WHERE 作者 = '李凯';"
  },
  {
    "pid": "sdut:pta_V2611:10-13",
    "explanation": "女教授需要同时满足性别和职称两个条件。",
    "method": "在 zgda 中用 AND 连接两项等值判断。",
    "pitfall": "用包含“教授”的模糊匹配会把副教授也选进来。",
    "solution_code": "SELECT * FROM zgda WHERE 性别 = '女' AND 职称 = '教授';"
  },
  {
    "pid": "sdut:pta_V2611:10-14",
    "explanation": "题目要求完整图书表，行和列都无需裁剪。",
    "method": "在 SELECT 后使用 *，FROM 指向图书表。",
    "pitfall": "不要添加 LIMIT，样例行数不代表实际记录总数。",
    "solution_code": "SELECT * FROM 图书;"
  },
  {
    "pid": "sdut:pta_V2611:10-15",
    "explanation": "计算机成绩在 80 到 90 分之间，两个端点均有效。",
    "method": "用 BETWEEN 筛选计算机列，只返回学号、姓名和计算机成绩。",
    "pitfall": "筛选的是单科成绩，别用总分，90 分也要保留。",
    "solution_code": "SELECT 学号, 姓名, 计算机 FROM xscj WHERE 计算机 BETWEEN 80 AND 90;"
  },
  {
    "pid": "sdut:pta_V2611:10-16",
    "explanation": "需要筛选学生记录，同时保留每位入选学生的所有字段。",
    "method": "从 xsda 取全部列，在 WHERE 中匹配性别 '女'。",
    "pitfall": "不要误查成绩表 xscj，也不要只输出姓名。",
    "solution_code": "SELECT * FROM xsda WHERE 性别 = '女';"
  },
  {
    "pid": "sdut:pta_V2611:10-17",
    "explanation": "出版社未填写在表中用 NULL 表示。",
    "method": "用 IS NULL 筛选出版社，按要求选出条形码、书名、出版社。",
    "pitfall": "与 NULL 用等号比较不会得到真值，空字符串也不等于 NULL。",
    "solution_code": "SELECT 条形码, 书名, 出版社 FROM 图书 WHERE 出版社 IS NULL;"
  },
  {
    "pid": "sdut:pta_V2611:10-18",
    "explanation": "科学出版社和售价超过 50 元是两个必要条件。",
    "method": "用 AND 连接出版社等值判断和售价比较，按题目顺序选出四列。",
    "pitfall": "售价恰好 50 元要排除，不能写成 >=。",
    "solution_code": "SELECT 书名, 作者, 出版社, 售价 FROM 图书 WHERE 出版社 = '科学出版社' AND 售价 > 50;"
  },
  {
    "pid": "sdut:pta_V2611:10-19",
    "explanation": "出版年份从 2018 年开始，包含这一整年。",
    "method": "用 YEAR 取出出版日期的年份，再与 2018 比较。",
    "pitfall": "写成 > 2018 会漏掉 2018 年出版的书。",
    "solution_code": "SELECT * FROM 图书 WHERE YEAR(出版日期) >= 2018;"
  },
  {
    "pid": "sdut:pta_V2611:10-20",
    "explanation": "所有读者都要保留，每行只展示两项身份信息。",
    "method": "从读者表依次选择账号和姓名，无需 WHERE。",
    "pitfall": "姓名可能重复，不要按姓名合并记录。",
    "solution_code": "SELECT 账号, 姓名 FROM 读者;"
  },
  {
    "pid": "sdut:pta_V2611:10-21",
    "explanation": "账号只需命中两个候选值中的一个。",
    "method": "把 'D002'、'D003' 写进同一个 IN 列表。",
    "pitfall": "用 AND 连接两个等值条件会要求同一账号同时取两个值。",
    "solution_code": "SELECT * FROM 读者 WHERE 账号 IN ('D002', 'D003');"
  },
  {
    "pid": "sdut:pta_V2611:10-22",
    "explanation": "目标读者必须是女性且余额不足 500。",
    "method": "用 AND 连接余额上限和性别条件，返回整行。",
    "pitfall": "余额恰好 500 的女性读者也要排除。",
    "solution_code": "SELECT * FROM 读者 WHERE 余额 < 500 AND 性别 = '女';"
  },
  {
    "pid": "sdut:pta_V2611:10-23",
    "explanation": "余额范围左闭右开，500 入选，1000 排除。",
    "method": "分别写余额 >= 500 和余额 < 1000，用 AND 连接。",
    "pitfall": "BETWEEN 会包含上限，连写两个不等号也不能表示数学区间。",
    "solution_code": "SELECT * FROM 读者 WHERE 余额 >= 500 AND 余额 < 1000;"
  },
  {
    "pid": "sdut:pta_V2611:10-24",
    "explanation": "只有运费已知且低于 50 的订单才符合条件。",
    "method": "从订单表选择全部字段，用运费 < 50 筛选。",
    "pitfall": "未填运费不能当成零，50 也不在范围内。",
    "solution_code": "SELECT * FROM 订单 WHERE 运费 < 50;"
  },
  {
    "pid": "sdut:pta_V2611:10-25",
    "explanation": "查询范围是员工表的全部记录与全部字段。",
    "method": "用 SELECT * 读取员工表，无需添加筛选条件。",
    "pitfall": "不要照着样例只列部分字段或限制返回行数。",
    "solution_code": "SELECT * FROM 员工;"
  },
  {
    "pid": "sdut:pta_V2611:10-26",
    "explanation": "题目只要求顾客的编号、公司名称和所在城市。",
    "method": "把这三列按要求写在 SELECT 后，从顾客表读取。",
    "pitfall": "城市不能替换成公司地址，列序也要与样例一致。",
    "solution_code": "SELECT 顾客编号, 公司名称, 城市 FROM 顾客;"
  },
  {
    "pid": "sdut:pta_V2611:10-27",
    "explanation": "运费区间 [40,60) 包含左端点，排除右端点。",
    "method": "用 AND 连接运费 >= 40 与运费 < 60，保留全部列。",
    "pitfall": "BETWEEN 40 AND 60 会多选运费等于 60 的订单。",
    "solution_code": "SELECT * FROM 订单 WHERE 运费 >= 40 AND 运费 < 60;"
  },
  {
    "pid": "sdut:pta_V2611:10-28",
    "explanation": "两个人名构成可选集合，命中任意一个即可。",
    "method": "用 IN 列出 '陈诚瑞' 和 '钟鸣'，从员工表返回完整记录。",
    "pitfall": "同名员工都要保留，不能假定只有两行。",
    "solution_code": "SELECT * FROM 员工 WHERE 姓名 IN ('陈诚瑞', '钟鸣');"
  },
  {
    "pid": "sdut:pta_V2611:10-29",
    "explanation": "经办员工编号是订单表中的筛选字段。",
    "method": "在订单表对员工编号使用 IN，列出 '011' 和 '121'。",
    "pitfall": "保留前导零，同一员工经办的多张订单不能合并。",
    "solution_code": "SELECT * FROM 订单 WHERE 员工编号 IN ('011', '121');"
  },
  {
    "pid": "sdut:pta_V2611:10-30",
    "explanation": "统计对象是城市为济南的顾客记录。",
    "method": "先用 WHERE 筛选城市，再用 COUNT(*) 计数并指定别名。",
    "pitfall": "无需按城市分组，否则没有匹配时会缺少应返回的 0。",
    "solution_code": "SELECT COUNT(*) AS 济南顾客数 FROM 顾客 WHERE 城市 = '济南';"
  },
  {
    "pid": "sdut:pta_V2611:10-31",
    "explanation": "计算机最低分是整个成绩表中的一个极小值。",
    "method": "对 xscj 的计算机列使用 MIN，按样例给结果命名。",
    "pitfall": "并列最低也只输出一个值，不要附带学号或姓名。",
    "solution_code": "SELECT MIN(计算机) AS 计算机最低分 FROM xscj;"
  },
  {
    "pid": "sdut:pta_V2611:10-32",
    "explanation": "白银等级限定统计范围，余额是需要累加的数值。",
    "method": "先筛选等级，再对余额使用 SUM，并设置结果别名。",
    "pitfall": "SUM 跳过 NULL，若没有有效余额则返回 NULL，别擅自补零。",
    "solution_code": "SELECT SUM(余额) AS 白银读者余额之和 FROM 读者 WHERE 等级 = '白银';"
  },
  {
    "pid": "sdut:pta_V2611:10-33",
    "explanation": "最高价、最低价和均价都基于同一批图书。",
    "method": "在同一个 SELECT 中依次对售价使用 MAX、MIN、AVG。",
    "pitfall": "相同价格的不同书都参与平均，不要使用 DISTINCT。",
    "solution_code": "SELECT MAX(售价) AS 最高售价, MIN(售价) AS 最低售价, AVG(售价) AS 平均售价 FROM 图书;"
  },
  {
    "pid": "sdut:pta_V2611:10-34",
    "explanation": "英语平均分只由有英语成绩的记录决定。",
    "method": "对 xscj 的英语列调用 AVG，并命名为英语平均分。",
    "pitfall": "缺考若记为 NULL 就不计入分母，零分仍要计入。",
    "solution_code": "SELECT AVG(英语) AS 英语平均分 FROM xscj;"
  },
  {
    "pid": "sdut:pta_V2611:10-35",
    "explanation": "优秀人数是计算机成绩在闭区间 [90,100] 内的记录数。",
    "method": "先以 BETWEEN 限定成绩，再用 COUNT(*) 数行。",
    "pitfall": "多人同分要分别计数，不能统计不同分数的个数。",
    "solution_code": "SELECT COUNT(*) AS 计算机优秀人数 FROM xscj WHERE 计算机 BETWEEN 90 AND 100;"
  },
  {
    "pid": "sdut:pta_V2611:10-36",
    "explanation": "所求是全体学生身高的上界。",
    "method": "在 xsda 中对身高使用 MAX，给结果指定题目要求的别名。",
    "pitfall": "只返回最高身高，不要附带未分组的姓名。",
    "solution_code": "SELECT MAX(身高) AS 最高同学的身高 FROM xsda;"
  },
  {
    "pid": "sdut:pta_V2611:10-37",
    "explanation": "最矮同学对应最小的有效身高。",
    "method": "对 xsda 的身高列取 MIN，结果只占一行一列。",
    "pitfall": "空身高应跳过，替换为零会改变最小值。",
    "solution_code": "SELECT MIN(身高) AS 最矮同学的身高 FROM xsda;"
  },
  {
    "pid": "sdut:pta_V2611:10-38",
    "explanation": "平均售价按有价格的图书逐本计算。",
    "method": "对图书表的售价列使用 AVG，结果命名为平均售价。",
    "pitfall": "相同售价也要重复计入，去重后会改变各价格的权重。",
    "solution_code": "SELECT AVG(售价) AS 平均售价 FROM 图书;"
  },
  {
    "pid": "sdut:pta_V2611:10-39",
    "explanation": "最低售价是全部有效价格中的最小值。",
    "method": "使用 MIN 聚合售价，不需要排序或连接其他表。",
    "pitfall": "筛出所有最低价图书可能得到多行，本题只要一个数。",
    "solution_code": "SELECT MIN(售价) AS 最低售价 FROM 图书;"
  },
  {
    "pid": "sdut:pta_V2611:10-40",
    "explanation": "最高售价对应整张图书表的最大价格。",
    "method": "对售价使用 MAX，结果命名为最高售价。",
    "pitfall": "按出版社分组会得到各自的最高价，导致多行输出。",
    "solution_code": "SELECT MAX(售价) AS 最高售价 FROM 图书;"
  },
  {
    "pid": "sdut:pta_V2611:10-41",
    "explanation": "统计目标是计算机单科的最高分。",
    "method": "从 xscj 取计算机列的 MAX，设置别名计算机最高分。",
    "pitfall": "不要把总分最高的学生的计算机成绩当作单科最高分。",
    "solution_code": "SELECT MAX(计算机) AS 计算机最高分 FROM xscj;"
  },
  {
    "pid": "sdut:pta_V2611:10-42",
    "explanation": "订单运费的两个极值可以在一行内给出。",
    "method": "先写 MAX(运费)，再写 MIN(运费)，分别设置别名。",
    "pitfall": "交换列序或用 UNION 拼成两行都会改变输出结构。",
    "solution_code": "SELECT MAX(运费) AS 最高运费, MIN(运费) AS 最低运费 FROM 订单;"
  },
  {
    "pid": "sdut:pta_V2611:10-43",
    "explanation": "平均运费的分母是已填写运费的订单数。",
    "method": "直接对订单表的运费列使用 AVG。",
    "pitfall": "零运费也要参与平均，用运费 > 0 过滤会抬高结果。",
    "solution_code": "SELECT AVG(运费) AS 平均运费 FROM 订单;"
  },
  {
    "pid": "sdut:pta_V2611:10-44",
    "explanation": "条形码决定显示次序，书名随同一行一起移动。",
    "method": "选出条形码和书名，再按条形码 ASC 排列。",
    "pitfall": "条形码是字符编码，不要转成数字，也不要依赖插入顺序。",
    "solution_code": "SELECT 条形码, 书名 FROM 图书 ORDER BY 条形码 ASC;"
  },
  {
    "pid": "sdut:pta_V2611:10-45",
    "explanation": "女生优先可以转换为一个真假排序键，女为 1，其余非空值为 0。",
    "method": "将性别判断表达式降序排列，同组再按学号降序复现样例。",
    "pitfall": "用 WHERE 筛选女生会丢掉男生，直接按文字排序也依赖字符集规则。",
    "solution_code": "SELECT 学号, 姓名, 性别 FROM xsda ORDER BY (性别 = '女') DESC, 学号 DESC;"
  },
  {
    "pid": "sdut:pta_V2611:10-46",
    "explanation": "主排序键是计算机成绩，高分排在前面。",
    "method": "先按计算机 DESC，再按学号 ASC 固定同分时的次序。",
    "pitfall": "DESC 只作用于紧邻的排序键，放在学号后不能令成绩降序。",
    "solution_code": "SELECT 学号, 姓名, 计算机 FROM xscj ORDER BY 计算机 DESC, 学号 ASC;"
  },
  {
    "pid": "sdut:pta_V2611:10-47",
    "explanation": "每个出版社对应一个统计结果，比较的是各组图书数量。",
    "method": "按出版社 GROUP BY，用 COUNT(*) 计数，再按图书数目降序，并列时按出版社升序。",
    "pitfall": "按出版社先排序会打乱数量顺序，COUNT(出版社) 还会漏计空值组。",
    "solution_code": "SELECT 出版社, COUNT(*) AS 图书数目 FROM 图书 GROUP BY 出版社 ORDER BY 图书数目 DESC, 出版社 ASC;"
  },
  {
    "pid": "sdut:pta_V2611:10-48",
    "explanation": "性别决定第一层顺序，同性别内按职称的中文拼音排列。",
    "method": "先让性别为女的表达式降序，再给职称指定中文排序规则，最后按工号稳定次序。",
    "pitfall": "默认字符排序未必符合拼音顺序，可检查“讲师”是否在“教授”之前。",
    "solution_code": "SELECT 工号, 姓名, 性别, 职称 FROM zgda ORDER BY (性别 = '女') DESC, 职称 COLLATE utf8mb4_zh_0900_as_cs ASC, 工号 ASC;"
  },
  {
    "pid": "sdut:pta_V2611:10-49",
    "explanation": "性别用于筛选，员工编号用于排序。",
    "method": "保留男员工，选出员工编号、姓名和入职日期，按编号升序排列。",
    "pitfall": "入职日期和出生日期容易混淆，编号按字符排序即可。",
    "solution_code": "SELECT 员工编号, 姓名, 入职日期 FROM 员工 WHERE 性别 = '男' ORDER BY 员工编号 ASC;"
  },
  {
    "pid": "sdut:pta_V2611:10-50",
    "explanation": "只保留青岛顾客，编号较大的排在前面。",
    "method": "用 WHERE 限定城市，再按顾客编号 DESC 排列。",
    "pitfall": "城市只用于筛选，结果只列顾客编号、公司名称和电话。",
    "solution_code": "SELECT 顾客编号, 公司名称, 电话 FROM 顾客 WHERE 城市 = '青岛' ORDER BY 顾客编号 DESC;"
  }
];
