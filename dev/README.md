# 喵站 · 开发版说明（纯静态 · 首屏按需加载）

这一版**没有后端，也不需要起服务**：`frontend/` 就是全部产物。
双击 `frontend/index.html` 能开，扔给任何静态托管也能开
（GitHub / Gitee / Cloudflare Pages、对象存储、`nginx:1.27-alpine` 镜像任选）。

正文、题库、音频都是静态文件；代码运行、判分、成绩、收藏、学习进度全在浏览器里。

**首屏只拉 5 份脚本**：180 KB（gzip 59 KB）—— `theme-boot.js`、`site.js`、`index.js`、`data.js`、`app.js`。

正文是**两层按需**（第十一轮起）：
点进一门课，只注入那门课的**骨架 `boot`**（装配层 + 占位/骨架，3–63 KB）——详情页的章节目录靠 `index.js`
里的章号与标题，一块正文都不为它来；点开哪一章，才拉**那一章的分片**（`chunks` 算出来的那一份，
Python ≤43 KB、微软逐课 ≤12 KB、C++ ≤67 KB）；这一章落页后读者没别的事，`data.js` 才在空闲时
按「离当前章就近」一片一片补齐同门其余分片，读者一动就立刻收手。没点开的课一个字节都不下载。
考场脚本与题库要**点进考场才注入**（Python 那套连沙箱四份一起），进考场同样不为考试拖来整门课正文。
这套账由 `tests/ui-e2e.js` 的 §7.9 那 12 条断言盯着（骨架一片都不来 / 打开一章只多那一片 /
补齐是渐进且就近的 / 回首页就停 / 占位稿只在该它出场时拉 / 考场不拉正文）。

## 目录

```
dev/
├── frontend/                 ← 站点本体（发布就发这个目录）
│   ├── index.html            ← 只有那 5 份脚本；正文一律不在这里列
│   └── assets/
│       ├── css/style.css
│       ├── js/
│       │   ├── data.js       ← 本地数据层：按需注入脚本 + 同名同形的本地版 MIAO_API + file:// 地址换算
│       │   ├── app.js        ← 路由与视图（首页/分类/详情/阅读/搜索/考试入口/页脚）
│       │   ├── py-engine.js  ← Python 词法 + 语法（AST）            ┐
│       │   ├── py-runtime.js ← 对象模型、执行、轨迹、异常、虚拟文件系统 │ 进 Python 考场才拉
│       │   ├── py-builtin.js ← 内置函数与类型方法                    │
│       │   ├── py-stdlib.js  ← sys/io/json/os/pathlib/random/math… + run() ┘
│       │   ├── exam-grade.js ← 代码卷判分器：检查项加权 + 轨迹判定（浏览器与 Node 共用）
│       │   ├── exam-ui.js    ← VS Code 风格考场（题面就是文件顶部那几行 # 注释，终端在屏幕正下方）
│       │   ├── exam-paper.js ← 笔试判分引擎（选择/多选/填空/补代码/写输出/排序/勾线配对），零 DOM
│       │   ├── exam-en.js    ← 英语出题与判分：字母 / 音标 / 单词三种池子
│       │   ├── algo-judge.js ← 导航「考试」的算法题库判分器：逐条用例跑沙箱 + 用时 + 内存估算
│       │   └── algo-ui.js    ← 算法题库列表（复用首页筛选栏 / 一行一题 / 通过状态）与做题页（左题面 / 右代码栏：代码头条右上角 运行·提交，底部 测试用例·测试结果）
│       ├── data/
│       │   ├── site.js       ← 登记清单：分类、每门课的骨架 boot 与正文 files、装配函数名、考场用哪套引擎、公告、页脚邮箱
│       │   ├── index.js      ← 【生成物】首屏目录：课程元信息 + 每章标题 + 排考情况 + boot/chunks（这一章的正文在哪个文件）
│       │   ├── py-data.js + py/*.js         ← Python 48 章（p1…p9 新稿 + 可重入装配层；legacy 死稿已删）
│       │   ├── en-data.js                   ← 26 字母 / 48 音标 / 发音入门三章
│       │   ├── enwords-data.js              ← 【生成物】英语入门：257 词 + 22 章
│       │   ├── git-data.js                  ← 开发工具 · Git 入门 3 章（这一版不排考）
│       │   ├── ms-data.js + ms/*.js + ms-bodies.js ← 微软 MIT 四门 95 课（逐课一个文件）
│       │   ├── py-exam-data.js + exam-parts/*.js    ← Python 45 场考卷
│       │   ├── en-exam-data.js              ← 字母音标卷 3 场的题量与分值
│       │   ├── enword-exam-data.js          ← 【生成物】英语入门 22 场考卷的规格
│       │   └── algo-exam-data.js            ← 导航「考试」：13 道 Python 算法题（题面 / 样例 / 隐藏用例 / 参考解）
│       ├── audio/letters|phonemes/          ← 74 个字母与音标 mp3
│       ├── audio/words/                     ← 200 个单词读音 mp3（IndexTTS-2.5 生成，逐条 ASR 复核）
│       └── img/covers/                      ← 每门课一张代码画的 16:9 SVG 封面
├── tests/
│   ├── run.sh               ← 唯一的回归入口（下面全部串着跑）
│   ├── ui-e2e.js            ← jsdom 走读者路径：238 项，含「零 /api」、12 条按需加载请求账与算法题库
│   ├── algo-test.js         ← 算法题库 13 题 / 78 条用例：Python 与 C++ 双份参考解全过、骨架过不了、错误分支
│   ├── engine-test.js       ← 正文 python 段逐段与本机 CPython 比 stdout
│   ├── exam-test.js         ← Python 45 场 + 字母音标 3 场：参考解/合法写法/宽松写法/错解
│   ├── enword-test.js       ← 英语入门 22 场：分值、题数、空卷 0 分、错一个字母必须挂、挖空不许有第二个答案
│   ├── paper-test.js        ← 笔试引擎 7 种题型 105 用例
│   ├── static-server.js     ← 零依赖静态服务器（能记每一笔请求，供断言用）
│   └── oracle/              ← CPython 基准输出
└── tools/
    ├── gen-index.js         ← 【必跑】site.js + 各课数据 → assets/data/index.js
    ├── sync-body-tags.js    ← gen-index.js 的门面 + 「磁盘上有正文但没人登记」自查
    ├── enword-words.js      ← 英语入门：把词表原稿导成 JSON（TTS 与生成器共读一份）
    ├── enword-gen.js        ← 英语入门：体检 + 生成数据与考卷（先验后写，不过就不落盘）
    ├── enword-tts.py        ← 200 条单词音频：IndexTTS-2.5 合成 → 裁静音 → 归一 → MP3
    ├── enword-pick.py       ← 短词重做：一次出多个语速候选，ASR 挑听得出的那条
    ├── enword-asr-check.py  ← 全量音频离线转写对拍（SenseVoice，本地模型，不联网）
    ├── py-oracle.js         ← 生成 CPython 基准
    ├── lesson-audit.cjs     ← 正文三条闸：梗 / 交叉引用 / 未教过的构造
    ├── exam-audit.cjs       ← 考题读者可见字段同样过三条闸
    ├── check-secrets.js     ← 发布前密钥自查
    └── 写正文的规矩.md      ← 给正文写作者的硬约束
```

## 本地跑

```bash
xdg-open dev/frontend/index.html          # 什么都不用起，双击就能看
node dev/tests/static-server.js 8811      # 想走 HTTP 就起一台只会发文件的
bash dev/tests/run.sh                     # 全量回归：UI 238 项 + 各把闸 + 对拍 + 考卷 + 算法题库 13 题
node dev/tests/algo-test.js               # 只查算法题库 13 题 / 78 条用例
node dev/tests/enword-test.js             # 只查英语入门那 22 场
node dev/tools/gen-index.js               # 改了任何一课的标题 / 章数 / 词表之后必跑
```

## 只有「量产音频」那套工具需要环境变量（站点本身一个都不需要）

工具链在各人机器上的位置不一样，这些路径一律不写进公开仓库 —— 上一轮 `py-convert.py` / `py-gen.py`
写死绝对路径，把用户名和磁盘 UUID 一起发出去了（SPEC §15.5）：

```bash
export MIAO_TTS_APP=/路径/index-tts-code                      # IndexTTS 工程目录（含 .venv 与 checkpoints）
export MIAO_TTS_VOICE="$MIAO_TTS_APP/examples/voice_09.wav"   # 音色参考，不给就用 voice_09
export MIAO_ASR_PY=/路径/asr环境/bin/python                    # 装了 sherpa_onnx 的那份 python
export MIAO_SENSEVOICE="$HOME/.models/sense-voice"            # 本地离线 ASR 模型，默认就是这个
export MIAO_ENWORDS_JSON=/tmp/miao-tts/enwords.json           # 词表导出，生成器与 TTS 共读一份

node dev/tools/enword-words.js "$MIAO_ENWORDS_JSON"                                   # 词表 → JSON
"$MIAO_TTS_APP/.venv/bin/python" dev/tools/enword-tts.py                               # 增量出 200 条（已有的跳过）
"$MIAO_TTS_APP/.venv/bin/python" dev/tools/enword-pick.py tea                          # 一条词出多个语速，ASR 挑
"$MIAO_ASR_PY" dev/tools/enword-asr-check.py                                           # 200 条逐条转写复核
```

`file://` 这条路是支持的，但有两个已知脾气：数据文件里的 `/assets/...` 绝对路径会在运行时被
`MIAO_URL()` 换成相对路径（`data.js`），以及个别浏览器对 `file://` 的 localStorage 限制更严 ——
存不上时数据层只 `console.warn`，不会吞掉页面。

## 加一门教程 / 加一场考试

1. **正文**：写一份 `assets/data/<新课程>-data.js`，导出 `window.MIAO_XX = { tutorial: { id, title, intro, cat, diff, tags, author, cover, chapters: [{id,title,blocks}] } }`；
   在 `assets/data/site.js` 的 `tutorials` 里登记一条（`source` / `files`，可以写 `{ glob: "assets/data/xx/*.js" }`）；
   **跑 `node dev/tools/gen-index.js`**。正文若拆成多片（一课一文件或一片几章），还要两件：
   `boot` 写「点开任何一章都必拉的那几份」（装配层 + 骨架），并把装配过程挂成可反复调用的函数（`MIAO_XX_ASSEMBLE`）
   登记进 `assemble` —— 数据层每拉进一片要再拼一次；不能重入的装配层过不了 `gen-index.js` 那道闸。
   不要往 `index.html` 里加 `<script>` —— 那等于把首屏从 57 KB（gzip）打回 1.3 MB，
   UI E2E 的请求账断言会当场红。
   - 浏览器跑不动的语言（`engine: "paper"`，现在是 C++ 两门课 187 场）：**一屏到底** —— 与 Python 考场共用 exam-ui.js 那件 IDE 外壳，
     一场卷 = 一块编辑器 + 逐条判定（`mode:"ide"`）。规矩写在 `tools/cpp-单编辑器出题规矩.md`：
     条件 3–6 条、每条 `acceptRegex` 与 `sample` 都得给、权重和正好 100、任务条件 ≥50、
     `starter` 单独交卷不许过线、三档自测都是**整份代码**的字符串（refs 判 100 / wrongs 判 <60 / loose 判 ≥60）。
     判分先按独行 `//` 取出读者自己写的那一段、再剥注释 —— 把条件抄进注释不白拿分；
     只有「写编译命令」「记观察到的报错」这种判的不是程序本体的条件才配 `acceptOn:"buffer"`。
     顶上两颗按钮都是真的：`cpp-compile.js` 查形状（括号 / 少分号 / 没 main / 没搬头，报「真编译还要过类型检查，这一步站内不做」），
     `cpp-sim.js` 是站内写的 C++ 子集机器，27 例与本机 g++ 的 stdout 逐拍逐字一致（`node dev/tests/cpp-sim-test.js`）；
     算法题库的 C++ 也由它解释执行（`runCall`），速度实测见 `dev/tools/bench-cpp-sim.js`。
     旧的选择 / 填空 / 勾线形状仍留在笔试引擎里（`gradePaper` + 卡片界面），是给以后 java / c / 汇编这类课用的，
     但 C++ 的卷上不许再出现 —— 闸逐场判形状。
2. **考卷**：题数据写成一份文件，在登记里填 `examFiles` 与 `engine`（`code` / `paper` / `en` / `enword`，留空就是不排考）；
   排了考的课，阅读页只给「进入考试」，**考过才打完成标记**。
   - Python（`engine: "code"`）：检查项与 `ast` 特征名的契约写在 `assets/data/py-exam-data.js` 文件头，只能用里面列出的；
     权重合计 100，地板项（跑通 / 无报错）合计 ≤45，本课要点那一项 ≥45；写完跑 `node dev/tests/exam-test.js <课次>`。
   - 语言类（`engine: "en"` / `"enword"`）：题量与分值写在考卷数据里，出题与判分在 `exam-en.js`；
     英语入门那一套的形状见 `tools/enword-gen.js` 里的 `LESSON_PAPER` / `FINAL_PAPER`（两处凑 100 分，生成时当场验算）。
3. **代码必须实测能跑**：正文里每段 python 示例都会被 `engine-test.js` 拿去与本机 CPython 对拍，
   新增段落后先 `node dev/tools/py-oracle.js` 重生成基准，再跑对拍。
4. **音频必须带机器判据**：量产读音走「生成 → 离线 ASR 逐条对拍 → 只留听得出的」；
   量具判不了的（1 秒级孤立短词）单列成「要人耳过一遍」，不许混进失败，也不许当成通过。
5. 沙箱不支持的语法（`yield` / `async` / `match`）会在终端明说「超出沙箱范围」，不许静默错判 ——
   要扩展语法就改 `py-engine.js` / `py-runtime.js`，但必须保证对拍仍然全绿。

## 旧「考试」页已并入题库

`#/exams` 列表 / 做题页整体下线，导航里的「考试」退回占位入口（点了给「功能筹备中」提示），
老地址 `#/exams` 自动送到 `#/bank`。原来的 13 道题由 `dev/tools/bank/build.js` 在构建时**继承**进题库
（题面、两种方法的题解、C++/Python/JS 三份代码原样搬，不二次生成）：id 或标题与题库已有题重复的不继承
（12 道里继承 7 道，移动零 / 合并两个有序数组 / 最大子数组和 / 搜索插入位置 / 接雨水 / 最长有效括号 因为重复被跳过）。
数据源 `assets/data/algo-exam-data.js` 与 `algo-solutions.js` 只给构建器读，浏览器不再加载它们；
`node dev/tests/algo-test.js` 仍拿它们当「继承源」回归检查。

做题页照力扣那两栏：左边「题目描述 / 题解 / 运行记录」三页签（示例与提示只放文字，不做卡片），
右边代码栏的顶栏右上角是「重置 / 运行·提交一组」、全屏与折叠，以及语言选择（默认 C++，可切 Python 3 /
JavaScript / TypeScript）。C++ 走站内 `cpp-sim.js` 解释器、Python 3 走浏览器沙箱、JS 用浏览器原生、
TS 先经 `ts-strip.js` 擦类型。题面 / 代码可拖分栏，代码 / 测试面板可拖高度。
测试用例是 Case 标签 + 参数输入；测试结果按力扣样张：通过 / 执行用时 + Case 标签 + 输入 / 输出 / 预期结果。
一条用例跑一次沙箱（一条死循环不会拖死后面）；内存仍在内部估算（对象图 + 源码 + 实参），界面只报数字。

## 大题库（导航「题库」#/bank）

**大题库**就是导航「题库」的 `#/bank` 页面（旧「考试」页的题也在这里，见下一节）。
题目按三层加载，每一层只带「现在看得到的那一点」（分层加载 + 读过的内容缓存）：

| 层 | 文件 | 什么时候拉 | 大小 |
| --- | --- | --- | --- |
| ① 目录首页 | `assets/data/bank/index.js` | 进 `#/bank` | 5~6 KB：题数 / 题型计数 + **前 60 题** |
| ② 其余目录页 | `assets/data/bank/page-NNN.js` | 翻到第几页拉第几页；搜索 / 筛选才拉全量 | 每页 ~5 KB（60 题） |
| ③ 题目分片 | `assets/data/bank/shard-NNN.js` | 点开某题才拉它那一包（10 题的题面 / 用例 / 题解） | ~90 KB |

- 分片号 = 题目 id 的 FNV-1a 哈希 % 分片数，所以 `#/bank/<id>` 深链接**不用先下目录**，算一下哈希就知道去哪个分片；
- 读过的页面 / 分片由 Service Worker 缓存（`sw.js` 的 stale-while-revalidate：先出本地缓存、后台再更新），
  第二次打开同一题是本地秒开；**没有自动全站预热** —— 没点开的内容不下一个字节。
  要整站离线包时手动 `MIAO_OFFLINE.warmNow()`，清空 `MIAO_OFFLINE.clear()`。

**不要手改这些产物**：

```
dev/tools/bank/specs/*.js     出题稿：题面 + 输入生成器 + C++/Python 两份参考解（人 / 智能体写）
        │  node dev/tools/bank/check.js dev/tools/bank/specs/<文件>.js    ← 写题时反复跑，必须全绿
        ▼
dev/tools/bank/build.js       本机 g++ / python3 逐条交叉验证 + 站内 cpp-sim / py-engine 抽样
        ▼
assets/data/bank/index.js + page-NNN.js + shard-NNN.js    前端只读这些
```

出题合约（字段、类型、用例规模、自检口径）全写在 `dev/tools/bank/README.md`，加题只读那一份。
要点：

- 一份 spec 一个题型、20~40 题；每道题必须给 `gen`（确定性输入生成器）与 `edges`（前 3 条就是公开样例）；
- 用例 **32~1000 条**（默认 32）：构建时用本机真 g++ 编译 C++ 参考解、真 python3 跑 Python 参考解，
  对每一条用例逐条比返回值 —— 两边必须一致，期望值取 C++ 的；任何一条不一致就不许出产物；
- 再用站内 cpp-sim / py-engine 抽 5 条用例跑一遍，保证「站里这份解释器也执行得了这份解」；
  跑不动的（解释器支持面）记成警告，结果对不上记成失败；
- 类型只有 `int / long long / bool / string` 与它们的数组 / 二维数组（判分器 JSON 深比较，没有浮点与指针）；
- 分片超过 400 KB、题目标题 / id 重复、题面一字不差、用例重复，`build.js` 与回归都会红。

改完题库要重跑构建（**构建期间不要有智能体在跑 check.js**，两边共用 `.tmp/`）：

```bash
node dev/tools/bank/build.js            # 全量构建（没有真 g++ / python3 的机器做不了）
node dev/tests/bank-test.js             # 结构闸 + 站内真判分器抽验（run.sh 里已接）
```

做题页复用考试那套界面（`algo-ui.js` 的 `vProblem`）：题面 / 题解 / 运行记录三页签、编辑器、
判分器、运行记录全一样。区别只有：题库题的题解统一给 C++ 与 Python 3 两份代码（JS / TS 读者
看 C++ 版并明说），做题页左上多一条「← 返回题库」。运行 / 提交跑全部用例；结果页签超过 30 条时
只摆失败的那几条，头部写「共 N 条用例 · 通过 M 条」。

## 发布与同步（一条命令）

改完站点后，在仓库根跑：

```bash
bash publish.sh            # 本地 commit → 推源仓库 → 推托管仓库 → 等 Pages 构建 → 核对线上
bash publish.sh --test     # 大改之后推荐：先跑全量回归再发
bash publish.sh --help     # 全部选项
```

本机到 github.com 的 git https 会 TLS 断连，所以 `dev/tools/sync-publish.js` 走 GitHub Data API
（按 blob 内容建同内容提交再快进 main），token 只从环境变量 / `dev/tools/.token` / 仓库外
《注意事项.md》读，绝不写进仓库。完整说明见仓库根《发布同步指南.md》。

## 判分与存储的实情

- 判分口径：输出比对先折叠空白、去行首行尾、丢尾部空行（多打空格不许判错）；
  「if 走没走真分支、循环转了几圈、append 调没调」看解释器交出的**执行轨迹**。
- 唯一直接看源码的检查项是 `source-has-comment`（第 15 课「注释」用），只数引号之外的 `#`。
- 英语类默写题：忽略大小写与首尾空格，写错一个字母必挂；补全题的挖空按「一条下划线 = 一个字母」判，
  并且生成时保证 5 个字母以上的词挖完在全表里只有一个答案。
- 成绩、收藏、进度都只写 localStorage（键：`miao_exam_results` / `miao_favs` / `miao_progress`；
  算法题库另有 `miao_algo_results` 与一题一个的 `miao_algo_draft_<id>`），
  换设备或清缓存会丢 —— 这是不要后端的代价，写在《SPEC.md》§15.10 与 §15.12 里，不藏着。
- 搜索只覆盖课程名、章节标题与目录带的词表（英语入门那 200 个词在目录里，所以搜 `apple` 命中课程）；
  搜正文需要把所有正文拉下来，这一条明确不做，界面上也写着。
