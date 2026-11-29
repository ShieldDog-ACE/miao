/* 喵站 · 站点登记（按需加载时代唯一需要手工维护的那份清单）
 *
 * 一份登记 = 一门课。字段：
 *   source   数据文件挂到 window 上的包名（包里有 tutorial）
 *   files    这一门课的全部正文脚本（顺序有讲究：占位/骨架在前，分部在后）；
 *            glob 是目录规则，由 gen-index.js 展开成具体文件名。
 *            第十轮起它只用来对账与整体兜底 —— 读者点开一章并不拉这一整串。
 *   boot     【分层加载】点开这门课任何一章都必拉的那几份：装配层 + 骨架 + 挂载层，
 *            不含任何章的正文。留空 = 这门课没拆片，files 整串就是 boot（英语那两门）。
 *   assemble 【分层加载】可反复调用的装配函数名：每拉进一份分部就要再拼一次整门课
 *            （py/cpp/cppm 三份 *-data.js 各挂一个；微软四门沿用 MIAO_MS_MOUNT）。
 *   mount    只给「多门课共用一份装配器」的课（微软四门）：除了再拼一次，还要拿
 *            包内自报的 tutorial.id 跟登记对账，谁顶了谁必须当场红。一课一包的课别用这个，
 *            用 assemble —— 那种包的 id 是给人看的分类口径（C++ 两门都写 "C++"）。
 *   engine   考场用哪套界面：code = 浏览器里的 Python 沙箱；en / enword = 英语卷；留空 = 不排考
 *   examFiles 考卷脚本（进考场才拉）；examGlob 同理会被展开
 *
 * 首屏只拉 site.js + index.js + 三个 js，正文一个字节都不下载。
 * 每一章的正文落在哪个分片，由 gen-index.js 现场算（后写的顶掉先写的，占位稿因此自动
 * 退成「只在那几章没写完时才拉」），算出来的映射写进 index.js 的 chunks。
 * 改完这份清单要跑 `node dev/tools/gen-index.js` 重新生成 index.js，别手改 index.js。
 */
window.MIAO_SITE = {
  /* 大类 → 小类（首页分类页按这个层级摆）。
     这些位置是他给之后留的内容位，不许按「现在有没有教程」当死件删。 */
  categories: {
    "编程语言": ["python", "java", "C++","js", "ts", "c", "c#", "汇编" ,"Rust" ,"Go"],
    "开发工具": ["git", "github", "linux", "IDE"],
    "其他": ["计算机基础", "高等数学", "嵌入式", "算法", "Agent", "大模型", "英语"]
  },

  tutorials: [
    {
      id: "python", source: "MIAO_PY", updated: "2026-10-06", engine: "code",
      boot: ["assets/data/py-data.js"], assemble: "MIAO_PY_ASSEMBLE",
      files: [{ glob: "assets/data/py/p*.js" }, "assets/data/py-data.js"],
      examFiles: ["assets/data/py-exam-data.js", { glob: "assets/data/exam-parts/*.js" }]
    },
    /* 英语两门没拆片：en-data.js 14 KB、enwords-data.js 168 KB（gzip 27 KB），整份就是 boot，
       chunks 自然为空 —— 分层加载对它们是「一次拉完」，既不回归也不额外变慢。 */
    {
      id: "english", source: "MIAO_EN", updated: "2026-10-04", engine: "en",
      files: ["assets/data/en-data.js"],
      examFiles: ["assets/data/en-exam-data.js"]
    },
    {
      id: "enwords", source: "MIAO_ENW", updated: "2026-10-09", engine: "enword",
      files: ["assets/data/enwords-data.js"],
      examFiles: ["assets/data/enword-exam-data.js"]
    },
    /* Git 入门（开发工具那栏的第一门）：没拆片，整份就是 boot，chunks 为空；
       这一版不排考（engine 留空、examFiles 空）—— 先让读者有正文可读，考卷后补。 */
    {
      id: "git", source: "MIAO_GIT", updated: "2026-10-21", engine: "",
      files: ["assets/data/git-data.js"],
      examFiles: []
    },
    /* 微软四门 MIT 课共用 ms-data.js（骨架 61 KB / gzip 5.6 KB），正文是逐课一个文件，
       靠 ms-bodies.js 的装配函数合并：boot = 骨架 + 挂载层，那一课的正文点了那一课才拉。 */
    {
      id: "genai", source: "MIAO_MS_GENAI", updated: "2026-10-07", engine: "",
      boot: ["assets/data/ms-data.js", "assets/data/ms-bodies.js"],
      files: ["assets/data/ms-data.js", { glob: "assets/data/ms/genai-c*.js" }, "assets/data/ms-bodies.js"],
      mount: "MIAO_MS_MOUNT", examFiles: []
    },
    {
      id: "ml", source: "MIAO_MS_ML", updated: "2026-10-07", engine: "",
      boot: ["assets/data/ms-data.js", "assets/data/ms-bodies.js"],
      files: ["assets/data/ms-data.js", { glob: "assets/data/ms/ml-c*.js" }, "assets/data/ms-bodies.js"],
      mount: "MIAO_MS_MOUNT", examFiles: []
    },
    {
      id: "webdev", source: "MIAO_MS_WEBDEV", updated: "2026-10-07", engine: "",
      boot: ["assets/data/ms-data.js", "assets/data/ms-bodies.js"],
      files: ["assets/data/ms-data.js", { glob: "assets/data/ms/webdev-c*.js" }, "assets/data/ms-bodies.js"],
      mount: "MIAO_MS_MOUNT", examFiles: []
    },
    {
      id: "agents", source: "MIAO_MS_AGENTS", updated: "2026-10-07", engine: "",
      boot: ["assets/data/ms-data.js", "assets/data/ms-bodies.js"],
      files: ["assets/data/ms-data.js", { glob: "assets/data/ms/agents-c*.js" }, "assets/data/ms-bodies.js"],
      mount: "MIAO_MS_MOUNT", examFiles: []
    },
    /* C++ 两门课：入门（源稿 1–81）/ 掌握（源稿 82–213）。考试全走笔试引擎（浏览器跑不了 C++），
       正文分部写一批顶掉一批。
       入门那门的占位稿 cpp/legacy.js 本轮删了（实测 84 章全部分部覆盖，它一章都不剩，44 KB 死稿）；
       掌握那门还有 26 章只有占位，cppm/legacy.js 留着 —— 分层加载把它当成「那 26 章的分片」，
       不为这一章占位摊给别的章，写完一章它自动少一块、直到整份退场。 */
    {
      id: "cpp", source: "MIAO_CPP", updated: "2026-10-10", engine: "paper",
      boot: ["assets/data/cpp-data.js"], assemble: "MIAO_CPP_ASSEMBLE",
      files: [{ glob: "assets/data/cpp/p*.js" }, "assets/data/cpp-data.js"],
      examFiles: [{ glob: "assets/data/cpp-exam/p*.js" }, "assets/data/cpp-exam-data.js"]
    },
    {
      id: "cppm", source: "MIAO_CPPM", updated: "2026-10-10", engine: "paper",
      boot: ["assets/data/cppm-data.js"], assemble: "MIAO_CPPM_ASSEMBLE",
      files: ["assets/data/cppm/legacy.js", { glob: "assets/data/cppm/p*.js" }, "assets/data/cppm-data.js"],
      examFiles: [{ glob: "assets/data/cppm-exam/p*.js" }, "assets/data/cppm-exam-data.js"]
    },
    /* 补全分类教程（2026-10-27）：一门课一份单文件，整份一次拉，不排考 */
    {
      id: "go", source: "MIAO_GO", updated: "2026-10-27", engine: "",
      files: ["assets/data/go-data.js"],
      examFiles: []
    },
    {
      id: "c", source: "MIAO_C", updated: "2026-10-27", engine: "",
      files: ["assets/data/c-data.js"],
      examFiles: []
    },
    {
      id: "ts", source: "MIAO_TS", updated: "2026-10-27", engine: "",
      files: ["assets/data/ts-data.js"],
      examFiles: []
    },
    {
      id: "github", source: "MIAO_GITHUB", updated: "2026-10-27", engine: "",
      files: ["assets/data/github-data.js"],
      examFiles: []
    },
    {
      id: "csharp", source: "MIAO_CSHARP", updated: "2026-10-27", engine: "",
      files: ["assets/data/csharp-data.js"],
      examFiles: []
    },
    {
      id: "java", source: "MIAO_JAVA", updated: "2026-10-27", engine: "",
      files: ["assets/data/java-data.js"],
      examFiles: []
    },
    {
      id: "ide", source: "MIAO_IDE", updated: "2026-10-27", engine: "",
      files: ["assets/data/ide-data.js"],
      examFiles: []
    },
    {
      id: "rust", source: "MIAO_RUST", updated: "2026-10-27", engine: "",
      files: ["assets/data/rust-data.js"],
      examFiles: []
    },
    {
      id: "linux", source: "MIAO_LINUX", updated: "2026-10-27", engine: "",
      files: ["assets/data/linux-data.js"],
      examFiles: []
    },
    {
      id: "math", source: "MIAO_MATH", updated: "2026-10-27", engine: "",
      files: ["assets/data/math-data.js"],
      examFiles: []
    },
    {
      id: "embedded", source: "MIAO_EMBEDDED", updated: "2026-10-27", engine: "",
      files: ["assets/data/embedded-data.js"],
      examFiles: []
    },
    {
      id: "algorithms", source: "MIAO_ALGORITHMS", updated: "2026-10-27", engine: "",
      files: ["assets/data/algorithms-data.js"],
      examFiles: []
    },
    {
      id: "asm", source: "MIAO_ASM", updated: "2026-10-27", engine: "",
      files: ["assets/data/asm-data.js"],
      examFiles: []
    },
    /* 计算机基础那一格原先只有 webdev（微软的 Web 开发课）借位顶着，读者点进去读不到比特与内存。
       basics 补的是这门格子的本意：数据怎么表示、机器怎么算、存储为什么分层。同样不排考。 */
    {
      id: "basics", source: "MIAO_BASICS", updated: "2026-10-27", engine: "",
      files: ["assets/data/basics-data.js"],
      examFiles: []
    },
    /* 2026-11-11 三门进阶课：都拆成两份正文分部，装配层各一份；本批不排考。 */
    {
      id: "pyds", source: "MIAO_PYDS", updated: "2026-11-11", engine: "",
      boot: ["assets/data/pyds-data.js"], assemble: "MIAO_PYDS_ASSEMBLE",
      files: [{ glob: "assets/data/pyds/p*.js" }, "assets/data/pyds-data.js"],
      examFiles: []
    },
    {
      id: "cptr", source: "MIAO_CPTR", updated: "2026-11-11", engine: "",
      boot: ["assets/data/cptr-data.js"], assemble: "MIAO_CPTR_ASSEMBLE",
      files: [{ glob: "assets/data/cptr/q*.js" }, "assets/data/cptr-data.js"],
      examFiles: []
    },
    {
      id: "sql", source: "MIAO_SQL", updated: "2026-11-11", engine: "",
      boot: ["assets/data/sql-data.js"], assemble: "MIAO_SQL_ASSEMBLE",
      files: [{ glob: "assets/data/sql/d*.js" }, "assets/data/sql-data.js"],
      examFiles: []
    },
    /* 2026-11-11 进阶课第二批：10 门语言补齐「掌握 / 精通」，每门 12 课、两片正文、一份装配层。
       写完一门在这里登记一门 —— 正文没落盘的课不占位。 */
    {
      id: "pythonx", source: "MIAO_PYTHONX", updated: "2026-11-11", engine: "",
      boot: ["assets/data/pythonx-data.js"], assemble: "MIAO_PYTHONX_ASSEMBLE",
      files: [{ glob: "assets/data/pythonx/p*.js" }, "assets/data/pythonx-data.js"],
      examFiles: []
    },
    {
      id: "tsx", source: "MIAO_TSX", updated: "2026-11-11", engine: "",
      boot: ["assets/data/tsx-data.js"], assemble: "MIAO_TSX_ASSEMBLE",
      files: [{ glob: "assets/data/tsx/p*.js" }, "assets/data/tsx-data.js"],
      examFiles: []
    },
    /* 2026-11-11 进阶课第二批补齐：15 门「掌握 / 精通」正文落盘后逐门登记。
       仍不排考（engine 留空、examFiles 空）；每门两片正文，装配函数由 *-data.js 提供。 */
    {
      id: "javam", source: "MIAO_JAVAM", updated: "2026-11-11", engine: "",
      boot: ["assets/data/javam-data.js"], assemble: "MIAO_JAVAM_ASSEMBLE",
      files: [{ glob: "assets/data/javam/p*.js" }, "assets/data/javam-data.js"],
      examFiles: []
    },
    {
      id: "javax", source: "MIAO_JAVAX", updated: "2026-11-11", engine: "",
      boot: ["assets/data/javax-data.js"], assemble: "MIAO_JAVAX_ASSEMBLE",
      files: [{ glob: "assets/data/javax/p*.js" }, "assets/data/javax-data.js"],
      examFiles: []
    },
    {
      id: "jsm", source: "MIAO_JSM", updated: "2026-11-11", engine: "",
      boot: ["assets/data/jsm-data.js"], assemble: "MIAO_JSM_ASSEMBLE",
      files: [{ glob: "assets/data/jsm/p*.js" }, "assets/data/jsm-data.js"],
      examFiles: []
    },
    {
      id: "jsx", source: "MIAO_JSX", updated: "2026-11-11", engine: "",
      boot: ["assets/data/jsx-data.js"], assemble: "MIAO_JSX_ASSEMBLE",
      files: [{ glob: "assets/data/jsx/p*.js" }, "assets/data/jsx-data.js"],
      examFiles: []
    },
    {
      id: "tsm", source: "MIAO_TSM", updated: "2026-11-11", engine: "",
      boot: ["assets/data/tsm-data.js"], assemble: "MIAO_TSM_ASSEMBLE",
      files: [{ glob: "assets/data/tsm/p*.js" }, "assets/data/tsm-data.js"],
      examFiles: []
    },
    {
      id: "csharpm", source: "MIAO_CSHARPM", updated: "2026-11-11", engine: "",
      boot: ["assets/data/csharpm-data.js"], assemble: "MIAO_CSHARPM_ASSEMBLE",
      files: [{ glob: "assets/data/csharpm/p*.js" }, "assets/data/csharpm-data.js"],
      examFiles: []
    },
    {
      id: "csharpx", source: "MIAO_CSHARPX", updated: "2026-11-11", engine: "",
      boot: ["assets/data/csharpx-data.js"], assemble: "MIAO_CSHARPX_ASSEMBLE",
      files: [{ glob: "assets/data/csharpx/p*.js" }, "assets/data/csharpx-data.js"],
      examFiles: []
    },
    {
      id: "rustm", source: "MIAO_RUSTM", updated: "2026-11-11", engine: "",
      boot: ["assets/data/rustm-data.js"], assemble: "MIAO_RUSTM_ASSEMBLE",
      files: [{ glob: "assets/data/rustm/p*.js" }, "assets/data/rustm-data.js"],
      examFiles: []
    },
    {
      id: "rustx", source: "MIAO_RUSTX", updated: "2026-11-11", engine: "",
      boot: ["assets/data/rustx-data.js"], assemble: "MIAO_RUSTX_ASSEMBLE",
      files: [{ glob: "assets/data/rustx/p*.js" }, "assets/data/rustx-data.js"],
      examFiles: []
    },
    {
      id: "gom", source: "MIAO_GOM", updated: "2026-11-11", engine: "",
      boot: ["assets/data/gom-data.js"], assemble: "MIAO_GOM_ASSEMBLE",
      files: [{ glob: "assets/data/gom/p*.js" }, "assets/data/gom-data.js"],
      examFiles: []
    },
    {
      id: "gox", source: "MIAO_GOX", updated: "2026-11-11", engine: "",
      boot: ["assets/data/gox-data.js"], assemble: "MIAO_GOX_ASSEMBLE",
      files: [{ glob: "assets/data/gox/p*.js" }, "assets/data/gox-data.js"],
      examFiles: []
    },
    {
      id: "asmm", source: "MIAO_ASMM", updated: "2026-11-11", engine: "",
      boot: ["assets/data/asmm-data.js"], assemble: "MIAO_ASMM_ASSEMBLE",
      files: [{ glob: "assets/data/asmm/p*.js" }, "assets/data/asmm-data.js"],
      examFiles: []
    },
    {
      id: "asmx", source: "MIAO_ASMX", updated: "2026-11-11", engine: "",
      boot: ["assets/data/asmx-data.js"], assemble: "MIAO_ASMX_ASSEMBLE",
      files: [{ glob: "assets/data/asmx/p*.js" }, "assets/data/asmx-data.js"],
      examFiles: []
    },
    {
      id: "cx", source: "MIAO_CX", updated: "2026-11-11", engine: "",
      boot: ["assets/data/cx-data.js"], assemble: "MIAO_CX_ASSEMBLE",
      files: [{ glob: "assets/data/cx/p*.js" }, "assets/data/cx-data.js"],
      examFiles: []
    },
    {
      id: "cppx", source: "MIAO_CPPX", updated: "2026-11-11", engine: "",
      boot: ["assets/data/cppx-data.js"], assemble: "MIAO_CPPX_ASSEMBLE",
      files: [{ glob: "assets/data/cppx/p*.js" }, "assets/data/cppx-data.js"],
      examFiles: []
    },
    /* AUTO-COURSES:BEGIN（miao-MCP 自动日更维护；这段里不要手改） */
    {
      id: "js", source: "MIAO_JS", engine: "",
      files: ["assets/data/js-data.js"],
      examFiles: []
    },
    /* AUTO-COURSES:END */

  ],

  /* 考场界面脚本：按 engine 分四套，进考场才拉。
     顺序有讲究 —— exam-grade.js / exam-ui.js 在浏览器里直接用沙箱挂在 window 上的全局名，
     所以沙箱四份必须排在它们前面（写反了会当场 ReferenceError: require is not defined）。
     paper = 笔试与单编辑器那一屏：判分本体在 exam-paper.js，卡片界面在 exam-paper-ui.js，
     cpp-compile.js 与 cpp-sim.js 是 C++ 考场那两颗按钮（编译＝形状检查，运行＝站内子集机器）。 */
  engines: {
    code: ["assets/js/py-engine.js", "assets/js/py-runtime.js", "assets/js/py-builtin.js",
      "assets/js/py-stdlib.js", "assets/js/exam-grade.js", "assets/js/code-editor.js", "assets/js/exam-ui.js"],
    en: ["assets/js/exam-ui.js", "assets/js/exam-en.js"],
    enword: ["assets/js/exam-ui.js", "assets/js/exam-en.js"],
    paper: ["assets/js/code-editor.js", "assets/js/exam-ui.js", "assets/js/exam-paper.js",
      "assets/js/cpp-compile.js", "assets/js/cpp-sim.js", "assets/js/exam-paper-ui.js"]
  },

  /* 导航「考试」的算法题库：与课末考试分开的一套题（#/exams 列表、#/exams/<id> 做题）。
     首屏一个字节都不拉；列表页先拉 data → ui，做题页才再拉 engine（沙箱 + 编辑器 + 判分器）。
     engine 里 py-* 四份必须在 algo-judge.js 前面，code-editor.js 也在 algo-judge.js 前面。 */
  algoBank: {
    engine: ["assets/js/py-engine.js", "assets/js/py-runtime.js", "assets/js/py-builtin.js",
      "assets/js/py-stdlib.js", "assets/js/code-editor.js", "assets/js/algo-judge.js"],
    data: ["assets/data/algo-exam-data.js"],
    ui: ["assets/js/algo-ui.js"]
  },

  /* 视频：首屏一份都不拉，点导航「视频」才拉这两份 —— 数据在前、界面在后（界面脚本要读数据）。
     mp4 与封面不在这里列：它们是 assets/video/ 下的静态文件，由 video-ui.js 现挂 <video>/<img>。 */
  videos: {
    data: ["assets/data/videos.js"],
    ui: ["assets/js/video-ui.js"]
  },

  announcements: [
    {
      id: 1,
      title: "喵站公告",
      body: "你好这里是fuka开发者! 如果你想将自己的教程拉入我们的网站可以来寻找我,这是我的电子邮箱 m15681851831@163.com"
    }
  ],

  /* 页脚那条「成为老师」点进去展示的联系方式 */
  contact: { email: "m15781851831@163.com" },

  /* 开源仓库：通用设置里那一栏用。url 是给人点的网页地址（不带 .git），
     repo 是「ShieldDog-ACE/miao」这种短名，界面上摆短名、点整行去网页。
     这一串是 `git -C miao-docs remote -v` 里 origin 那条，改了远端记得同步这里。 */
  github: { url: "https://github.com/ShieldDog-ACE/miao", repo: "ShieldDog-ACE/miao" }
};
