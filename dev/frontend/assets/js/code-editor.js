/* 喵站 · 考试代码编辑器 —— VS Code 开源编辑器内核（Monaco Editor）适配层
 *
 * 这一份不再是自研的四层 textarea：编辑器本体换成 Monaco Editor 0.52.2（MIT，
 * 微软 VS Code 的编辑器组件），资源内置在 assets/vendor/monaco，离线与 file:// 都能用。
 *
 * 为什么还留着 MIAO_EDITOR 这层壳：算法题库（algo-ui.js）按这套 API 拿编辑器。
 * 课末考场的界面已整体删除，壳保留给题库，里面全换：
 *   - 行号 / 当前行 / 着色 / 括号闭合 / 缩进 / 补全 / 多选 / 查找替换 / 命令面板 → Monaco 原生；
 *   - 键位（Ctrl+Enter 运行、Ctrl+B 编译、Ctrl+S 保存、字号）→ Monaco onKeyDown 转给调用方；
 *   - 终端里的源码行与参考写法仍用 Monaco 的 tokenize() 出色，不再维护第二把高亮尺；
 *   - create() 同步返回一个外观对象，Monaco 加载完再填上真身（页面不用为 AMD 异步大改）。
 *
 * 三条老规矩仍然有效：
 *   1) 整份替换走 executeEdits（不是 setValue），保住原生撤销栈；
 *   2) 着色只把 Monaco 的 token 叠成 <span>，一个字符都不改 —— 终端逐字对拍还验这条；
 *   3) 字号与主题由调用方给，四层对齐的事交给 Monaco 自己，不再有 --ide-lhpx 这种外挂。
 */
(function (root) {
  "use strict";
  var doc = root.document;
  var instances = [];
  var monacoRef = null;
  var siteTheme = "site";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function cssVar(name, fallback) {
    try {
      var v = (root.getComputedStyle ? getComputedStyle(doc.documentElement) : null);
      var got = v && v.getPropertyValue(name) ? String(v.getPropertyValue(name)).trim() : "";
      return got || fallback;
    } catch (e) { return fallback; }
  }
  /* Monaco 的 theme 只认 #RRGGBB / #RRGGBBAA；站点令牌里有 rgba()，先转过去。
     早先把 "transparent" 直接塞进去，Monaco 当非法色处理成整行大红 —— 踩过一次。 */
  function hexify(v, fallback) {
    var s = String(v == null ? "" : v).trim();
    if (/^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(s)) return s;
    var m = /^rgba?\(([^)]+)\)$/.exec(s);
    if (!m) return fallback;
    var p = m[1].split(",").map(function (x) { return parseFloat(x) || 0; });
    var a = p.length > 3 ? p[3] : 1;
    function h(n) { var x = Math.max(0, Math.min(255, Math.round(n))).toString(16); return x.length < 2 ? "0" + x : x; }
    return "#" + h(p[0]) + h(p[1]) + h(p[2]) + h(a * 255);
  }

  /* ---------------- Monaco token → 站内那套 tk-* 类 ----------------
     终端源码行与「参考写法」复用同一份 CSS；Monaco 的 token 串是点分层级
     （keyword.directive.include.cpp / delimiter.parenthesis.cpp），按前缀映射。 */
  function tokenClass(type) {
    var s = String(type || "").toLowerCase();
    if (/^keyword/.test(s)) return /directive/.test(s) ? "tk-self" : "tk-kw";
    if (/^string/.test(s)) return "tk-str";
    if (/^number/.test(s)) return "tk-num";
    if (/^comment/.test(s)) return "tk-com";
    if (/^type/.test(s)) return "tk-cls";
    if (/^predefined/.test(s)) return "tk-bi";
    if (/^(variable|identifier)/.test(s)) return /function/.test(s) ? "tk-call" : "tk-var";
    if (/^delimiter/.test(s)) return "tk-pun";
    if (/^operator/.test(s)) return "tk-op";
    if (/^annotation/.test(s)) return "tk-dec";
    return "";
  }
  function tokensHtml(line, tokens) {
    var out = "", pos = 0, i;
    for (i = 0; i < tokens.length; i++) {
      var start = Math.max(0, Math.min(tokens[i].offset || 0, line.length));
      var end = i + 1 < tokens.length
        ? Math.max(start, Math.min(tokens[i + 1].offset || line.length, line.length))
        : line.length;
      if (start > pos) out += esc(line.slice(pos, start));
      var text = line.slice(start, end), cls = tokenClass(tokens[i].type);
      out += cls ? '<span class="' + cls + '">' + esc(text) + "</span>" : esc(text);
      pos = end;
    }
    if (pos < line.length) out += esc(line.slice(pos));
    return out;
  }
  /* 考试语言的 Monaco 语言 id：cpp / python 是老朋友，ts / java / sql 这轮加进来 */
  function langId(lang) {
    switch (lang) {
      case "cpp": return "cpp";
      case "typescript": return "typescript";
      case "javascript": return "javascript";
      case "java": return "java";
      case "sql": return "sql";
      default: return "python";       /* "py" / "python" / 兜底 */
    }
  }

  /* 对外仍叫 highlight/hlInline：拿 Monaco 真的分词结果上色，不重写原文。
     Monaco 还没加载完时只转义，不让终端先炸。 */
  function highlight(code, lang) {
    code = String(code == null ? "" : code);
    if (!monacoRef) return esc(code);
    var lines = code.split("\n"), res;
    try { res = monacoRef.editor.tokenize(code, langId(lang)); }
    catch (e) { return esc(code); }
    return lines.map(function (line, i) {
      return tokensHtml(line, (res[i] && res[i].tokens) || []);
    }).join("\n");
  }
  function hlInline(code, lang) { return highlight(code, lang); }

  /* ---------------- 主题 ----------------
     代码高光照本机 VS Code 的 workbench.colorTheme 一比一配：One Dark Pro Darker
     （扩展 zhuangtongfa.material-theme 的 themes/OneDark-Pro-darker.json）。
     界面色与 token 色都是从那两份 json 里取的，不是凭印象调出来的。
     CLion / Trae 是本机另外两个 IDE 的配色，留着当可选项。
     Monaco 的 theme 只认 #RRGGBB / #RRGGBBAA，站点令牌里的 rgba() 先 hexify。 */
  var CODE_COLORS = {
    /* One Dark Pro Darker：bg #23272E / fg #ABB2BF，token 按 scope 归到 Monaco 这几档 */
    vscode: {
      bg: "#23272E", fg: "#ABB2BF", kw: "#C678DD", str: "#98C379", num: "#D19A66",
      fn: "#61AFEF", type: "#E5C07B", bi: "#56B6C2", com: "#7F848E",
      op: "#56B6C2", pun: "#ABB2BF", var: "#E06C75",
      line: "#2C313C", sel: "#67769660", cur: "#528BFF",
      ln: "#495162", guide: "#3B4048", guideAct: "#C8C8C859",
      widget: "#1E2227", widgetSel: "#2C313A", border: "#181A1F",
      br1: "#D19A66", br2: "#C678DD", br3: "#56B6C2",
      scroll: "#4E566660", ws: "#FFFFFF1D"
    },
    /* CLion Islands Dark */
    cl: {
      bg: "#191A1C", fg: "#BCBEC4", kw: "#CF8E6D", str: "#6AAB73", num: "#2AACB8",
      fn: "#56A8F5", type: "#56A8F5", bi: "#56A8F5", com: "#7A7E85",
      op: "#BCBEC4", pun: "#BCBEC4", var: "#BCBEC4",
      line: "#1F2024", sel: "#214283", cur: "#FFFFFF",
      ln: "#4B5059", guide: "rgba(255,255,255,.06)", guideAct: "rgba(255,255,255,.2)",
      widget: "#1F2024", widgetSel: "#214283", border: "#2B2D30",
      br1: "#CF8E6D", br2: "#56A8F5", br3: "#C77DBB",
      scroll: "rgba(255,255,255,.16)", ws: "rgba(255,255,255,.1)"
    },
    /* Trae CN Dark */
    trae: {
      bg: "#1A1B1D", fg: "#D1D3DB", kw: "#B38CFF", str: "#82D99F", num: "#F48CCA",
      fn: "#F29D79", type: "#81CFE0", bi: "#81CFE0", com: "#737780",
      op: "#D1D3DB", pun: "#D1D3DB", var: "#DED47E",
      line: "#292C34", sel: "rgba(53,121,255,.28)", cur: "#FFFFFF",
      ln: "#5C606B", guide: "rgba(255,255,255,.06)", guideAct: "rgba(53,121,255,.5)",
      widget: "#232428", widgetSel: "#2E3138", border: "#2A2C31",
      br1: "#F29D79", br2: "#B38CFF", br3: "#81CFE0",
      scroll: "rgba(255,255,255,.16)", ws: "rgba(255,255,255,.1)"
    }
  };
  /* Monaco 的 token 类型是点分层级（keyword.directive.include.cpp）；这里按前缀给色。
     一档 token 一条规则，长的写在前面（Monaco 也按最长前缀匹配，写前面对读的人更清楚）。 */
  function themeRules(c) {
    function h(x) { return String(x).replace("#", ""); }
    return [
      { token: "comment", foreground: h(c.com), fontStyle: "italic" },
      /* #include <iostream> 的那对尖括号在 Monarch 里是 keyword.directive.include.begin / .end，
         按关键字上色就会紫成一截、跟里面的库名断开。VS Code 里整个 <iostream> 是字符串色，
         所以这两档按 str 走，跟 string.include.identifier 同一个绿。 */
      { token: "keyword.directive.include.begin", foreground: h(c.str) },
      { token: "keyword.directive.include.end", foreground: h(c.str) },
      { token: "keyword.directive", foreground: h(c.kw) },
      { token: "keyword", foreground: h(c.kw) },
      { token: "string.escape", foreground: h(c.bi) },
      { token: "string.invalid", foreground: h(c.var) },
      { token: "string", foreground: h(c.str) },
      { token: "number", foreground: h(c.num) },
      { token: "constant", foreground: h(c.num) },
      { token: "type.identifier", foreground: h(c.type) },
      { token: "type", foreground: h(c.type) },
      { token: "identifier.function", foreground: h(c.fn) },
      { token: "identifier", foreground: h(c.var) },
      { token: "variable.language", foreground: h(c.type) },
      { token: "variable", foreground: h(c.var) },
      { token: "predefined", foreground: h(c.bi) },
      { token: "function", foreground: h(c.fn) },
      { token: "annotation", foreground: h(c.type) },
      { token: "tag", foreground: h(c.var) },
      { token: "delimiter", foreground: h(c.pun) },
      { token: "operator", foreground: h(c.op) },
      { token: "invalid", foreground: h(c.var) },
      { token: "white", foreground: h(c.fg) }
    ];
  }
  function themeData(name, c, base) {
    var colors = {
        "editor.background": c.bg,
        "editor.foreground": c.fg,
        "editorLineNumber.foreground": c.ln,
        "editorLineNumber.activeForeground": c.fg,
        "editorCursor.foreground": c.cur,
        "editor.selectionBackground": c.sel,
        "editor.inactiveSelectionBackground": c.sel,
        "editor.lineHighlightBackground": c.line,
        "editor.lineHighlightBorder": "#00000000",
        "editorWhitespace.foreground": c.ws,
        "editorIndentGuide.background1": c.guide,
        "editorIndentGuide.activeBackground1": c.guideAct,
        /* 括号彩虹：按嵌套层级换色，跟 Trae（7 号工作区）一致。
           这三档不是从各主题的 token 调色板里取的 —— VS Code / Trae 的括号色来自
           语言无关的一套固定值（Dark Modern 与 Trae Dark 都是这三个）：
           第一层金 #FFD700、第二层兰紫 #DA70D6、第三层蓝 #179FFF，之后三档循环。
           在 7 号工作区截图上逐像素量过：{ }、[ ]、() 分别是 #FFD700 / #DA70D6 / #179FFF，
           数量 84 / 366 / 50。之前「压平成标点色」是错的 —— 那不是 Trae 的样子。
           只有「配不上的括号」留红色：那是语法报错。 */
        "editorBracketHighlight.foreground1": "#FFD700",
        "editorBracketHighlight.foreground2": "#DA70D6",
        "editorBracketHighlight.foreground3": "#179FFF",
        "editorBracketHighlight.foreground4": "#FFD700",
        "editorBracketHighlight.foreground5": "#DA70D6",
        "editorBracketHighlight.foreground6": "#179FFF",
        "editorBracketHighlight.unexpectedBracket.foreground": "#F14C4C",
        /* 配对的括号只留一层极淡底色，不描边（描边就是一条线） */
        "editorBracketMatch.background": c.sel,
        "editorBracketMatch.border": "#00000000",
        "editorBracketPairGuide.background1": "#00000000",
        "editorBracketPairGuide.activeBackground1": "#00000000",
        "editorGutter.background": c.bg,
        "editorWidget.background": c.widget,
        "editorWidget.border": c.border,
        "editorSuggestWidget.background": c.widget,
        "editorSuggestWidget.border": c.border,
        "editorSuggestWidget.selectedBackground": c.widgetSel,
        "editorSuggestWidget.highlightForeground": c.fn,
        "scrollbarSlider.background": c.scroll,
        "scrollbarSlider.hoverBackground": c.scroll,
        "scrollbarSlider.activeBackground": c.scroll,
        "editorOverviewRuler.border": "#00000000"
    };
    /* Monaco 只认 #RRGGBB / #RRGGBBAA：Trae / CLion 那两套里写的 rgba() 必须先转，
       不转就被当成非法色 —— 表现是滚动条 / 当前行整块变纯红（#FF0000）。 */
    Object.keys(colors).forEach(function (k) { colors[k] = hexify(colors[k], colors[k]); });
    return { base: base || "vs-dark", inherit: true, rules: themeRules(c), colors: colors };
  }
  /* 站点浅 / 深 / 粉三档：读 CSS 令牌拼一套同形配色（课末考场删了之后只剩兜底用） */
  function siteColors() {
    var theme = doc.documentElement && doc.documentElement.getAttribute("data-theme");
    var dark = theme === "dark";
    return {
      bg: hexify(cssVar("--ide-bg", "#ffffff"), "#ffffff"),
      fg: hexify(cssVar("--ide-var", "#1d1f24"), "#1d1f24"),
      kw: hexify(cssVar("--ide-key", "#0b5fa8"), "#0b5fa8"),
      str: hexify(cssVar("--ide-str", "#a31515"), "#a31515"),
      num: hexify(cssVar("--ide-num", "#098658"), "#098658"),
      bi: hexify(cssVar("--ide-bi", "#0778a8"), "#0778a8"),
      fn: hexify(cssVar("--ide-call", "#795e26"), "#795e26"),
      type: hexify(cssVar("--ide-const", "#0070c1"), "#0070c1"),
      com: hexify(cssVar("--ide-com", "#527252"), "#527252"),
      op: hexify(cssVar("--ide-op", "#4a4a52"), "#4a4a52"),
      pun: hexify(cssVar("--ide-pun", "#6b6b74"), "#6b6b74"),
      var: hexify(cssVar("--ide-var", "#1d1f24"), "#1d1f24"),
      sel: hexify(cssVar("--ide-sel", ""), dark ? "#4d9dfd47" : theme === "pink" ? "#fb7da847" : "#3d5cf038"),
      line: hexify(cssVar("--ide-curln", ""), dark ? "#262626" : theme === "pink" ? "#f9edf2" : "#f4f6ff"),
      cur: hexify(cssVar("--ide-var", "#1d1f24"), "#1d1f24"),
      ln: hexify(cssVar("--text-3", "#8a8f98"), "#8a8f98"),
      guide: hexify(cssVar("--border", "#e6e8ee"), "#e6e8ee"),
      guideAct: hexify(cssVar("--accent", "#3d5cf0"), "#3d5cf0"),
      widget: hexify(cssVar("--panel", "#ffffff"), "#ffffff"),
      widgetSel: hexify(cssVar("--bg-mute", "#eef0f5"), "#eef0f5"),
      border: hexify(cssVar("--border", "#e6e8ee"), "#e6e8ee"),
      br1: hexify(cssVar("--ide-key", "#0b5fa8"), "#0b5fa8"),
      br2: hexify(cssVar("--ide-const", "#0070c1"), "#0070c1"),
      br3: hexify(cssVar("--ide-self", "#8b1f6b"), "#8b1f6b"),
      scroll: hexify(cssVar("--ide-sel", ""), "#3d5cf038"),
      ws: "#0000001a"
    };
  }
  function defineThemes(m) {
    var light = doc.documentElement && doc.documentElement.getAttribute("data-theme") !== "dark";
    m.editor.defineTheme("miao-site", themeData("miao-site", siteColors(), light ? "vs" : "vs-dark"));
    Object.keys(CODE_COLORS).forEach(function (k) {
      m.editor.defineTheme("miao-" + k, themeData("miao-" + k, CODE_COLORS[k], "vs-dark"));
    });
  }
  function themeName(key) {
    if (CODE_COLORS[key]) return "miao-" + key;
    return "miao-site";
  }
  function syncTheme() {
    if (!monacoRef) return;
    defineThemes(monacoRef);
    instances.forEach(function (api) {
      monacoRef.editor.setTheme(themeName(api._theme));
    });
  }

  /* ---------------- 分词增强 ----------------
     Monaco 内置的 cpp / python Monarch 只吐出 identifier：函数名、内建函数、STL 类型
     全是一个色，看着就像「没有高光」。这里不改内置规则，只在 root 前面补几条更具体的：
     先匹配到的赢，所以补在前面就能抢在 identifier 之前。 */
  var CPP_ENRICH = [
    /* STL / 标准库类型 → 类型黄（与变量红分开，和 VS Code 里的观感一致） */
    [/\b(?:vector|string|wstring|map|multimap|set|multiset|unordered_map|unordered_set|pair|tuple|array|deque|queue|stack|priority_queue|list|forward_list|bitset|optional|variant|any|string_view|ostream|istream|stringstream|ifstream|ofstream|size_t|ptrdiff_t|int8_t|int16_t|int32_t|int64_t|uint8_t|uint16_t|uint32_t|uint64_t)\b/, "type.identifier"],
    /* 函数定义与调用：后面跟括号的标识符；关键字（if / while / for / sizeof …）仍归关键字 */
    [/[A-Za-z_]\w*(?=\s*\()/, { cases: { "@keywords": "keyword", "@default": "identifier.function" } }],
    /* 大写开头的标识符按类型 / 类名着黄（One Dark 里类名就是黄的） */
    [/\b[A-Z][A-Za-z0-9_]*\b/, "type.identifier"]
  ];
  var PY_ENRICH = [
    [/\b(?:self|cls)\b/, "variable.language"],
    [/\b(?:True|False|None)\b/, "constant.language"],
    /* 内建函数单独一色（VS Code 里是支援青，不是普通函数蓝） */
    [/\b(?:print|len|range|input|int|str|float|bool|list|tuple|dict|set|frozenset|type|isinstance|issubclass|sum|max|min|abs|round|sorted|open|enumerate|zip|reversed|repr|any|all|map|filter|ord|chr|hex|oct|bin|format|iter|next|id|hash|dir|vars|getattr|setattr|hasattr|callable|super|exec|eval|compile)\b(?=\s*\()/, "predefined"],
    [/[A-Za-z_]\w*(?=\s*\()/, { cases: { "@keywords": "keyword", "@default": "identifier.function" } }],
    [/\b[A-Z][A-Za-z0-9_]*\b/, "type.identifier"]
  ];
  /* VS Code 的 C++ 语言配置里没有 <> 这对括号，Monaco 内置那份也没有 ——
     于是 vector<vector<int>> 的尖括号既不算一对括号（光标贴上去没有配对一闪），
     又容易跟比较运算符混在一起。这里只把 <> 加进 brackets（配对/高亮用），
     不进 autoClosingPairs：打 a < b 不会被自动补一个 >。
     colorizedBracketPairs 显式写死成三对圆/方/花括号，让 <> 保持主题给的颜色，
     不被彩虹括号顶掉（#include <iostream> 要跟库名同色靠的就是这一条）。 */
  function cppConfig(conf) {
    conf = conf || {};
    var out = {}, k;
    for (k in conf) out[k] = conf[k];
    out.brackets = (conf.brackets || []).concat([["<", ">"]]);
    out.colorizedBracketPairs = [["{", "}"], ["[", "]"], ["(", ")"]];
    return out;
  }

  function enrichLang(lang, extra) {
    var out = {}, k, tk = {};
    for (k in lang) out[k] = lang[k];
    for (k in lang.tokenizer) tk[k] = lang.tokenizer[k];
    tk.root = extra.concat(tk.root);
    out.tokenizer = tk;
    return out;
  }

  /* ---------------- 加载：AMD loader + 精简过的 min/vs ---------------- */
  function baseOf() {
    var s = doc.currentScript && doc.currentScript.src;
    if (s) {
      var b = String(s).replace(/[?#].*$/, "").replace(/\/assets\/js\/code-editor\.js$/, "");
      if (b !== String(s).replace(/[?#].*$/, "")) return b + "/assets/vendor/monaco/vs";
    }
    try { return new URL("assets/vendor/monaco/vs", doc.baseURI).href.replace(/\/$/, ""); }
    catch (e) { return "assets/vendor/monaco/vs"; }
  }

  /* 测试环境不跑 3.8 MB 的 Monaco：注入一个最小的同形替身，验的是适配层，不是浏览器排版 */
  function stubMonaco() {
    return {
      editor: {
        tokenize: function (text) {
          return String(text).split("\n").map(function (line) {
            var m = /^\s*(#|\/\/)/.test(line) ? "comment" :
              /^\s*(["'])/.test(line) ? "string" :
                /^\s*\d/.test(line) ? "number" :
                  /^\s*(int|return|def|class|if|for|while|auto|std|print)/.test(line) ? "keyword" : "";
            return { tokens: m ? [{ offset: line.length - line.trimLeft().length, type: m }] : [] };
          });
        },
        defineTheme: function () { }, setTheme: function () { },
        create: function (dom, opts) {
          var v = String(opts.value == null ? "" : opts.value);
          var pos = { lineNumber: 1, column: 1 };
          var handlers = { change: [], cursor: [], key: [] };
          dom.innerHTML = '<div class="monaco-editor" data-stub="1"><div class="view-lines"></div></div>';
          function fire(name, arg) { handlers[name].forEach(function (f) { f(arg); }); }
          function position() { return { lineNumber: pos.lineNumber, column: pos.column }; }
          var e = {
            getValue: function () { return v; },
            setValue: function (x) { v = String(x); fire("change", v); },
            getModel: function () {
              return {
                getFullModelRange: function () { return {}; },
                getLineCount: function () { return v.split("\n").length; },
                getLineMaxColumn: function (n) { return (v.split("\n")[n - 1] || "").length + 1; }
              };
            },
            executeEdits: function (id, edits) { e.setValue(edits[0].text); },
            onDidChangeModelContent: function (f) { handlers.change.push(f); return { dispose: function () { } }; },
            onDidChangeCursorPosition: function (f) { handlers.cursor.push(f); return { dispose: function () { } }; },
            onKeyDown: function (f) { handlers.key.push(f); return { dispose: function () { } }; },
            updateOptions: function () { }, layout: function () { }, focus: function () { },
            revealLine: function () { }, revealLineInCenter: function () { },
            setPosition: function (p) { pos = { lineNumber: p.lineNumber || 1, column: p.column || 1 }; },
            getPosition: position,
            getSelection: function () { return {}; }, trigger: function () { },
            dispose: function () { }, addCommand: function () { }
          };
          return e;
        }
      },
      languages: {
        register: function () { }, setLanguageConfiguration: function () { },
        setMonarchTokensProvider: function () { }, registerCompletionItemProvider: function () { }
      },
      KeyMod: { CtrlCmd: 1, Shift: 2, Alt: 4 },
      KeyCode: { Enter: 1, KeyB: 2, KeyS: 3, Equal: 4, Minus: 5, Digit0: 6, Space: 7 }
    };
  }

  function boot() {
    if (root.__MIAO_TEST__) {
      monacoRef = root.__MIAO_MONACO_STUB__ || stubMonaco();
      defineThemes(monacoRef);
      return Promise.resolve(monacoRef);
    }
    var base = baseOf();
    root.MonacoEnvironment = root.MonacoEnvironment || {
      getWorkerUrl: function () { return base + "/base/worker/workerMain.js"; },
      /* file:// 下浏览器直接拒绝 file: worker；退回主线程，基础编辑照样能用 */
      getWorker: function () {
        try { return new Worker(base + "/base/worker/workerMain.js"); }
        catch (e) { return undefined; }
      }
    };
    return new Promise(function (resolve, reject) {
      if (!root.require || typeof root.require.config !== "function") {
        reject(new Error("Monaco 的 AMD loader 没加载上：site.js 的引擎清单里 loader.js 必须排在 code-editor.js 前面"));
        return;
      }
      root.require.config({
        paths: { vs: base },
        ignoreDuplicateModules: ["vs/editor/editor.main", "vs/basic-languages/cpp/cpp", "vs/basic-languages/python/python",
          "vs/basic-languages/typescript/typescript", "vs/basic-languages/sql/sql"]
      });
      /* 必须先等 editor.main 把 vs/editor/editor.api 注册好，再拉语言包 ——
         两批一起 require 的话，cpp.js 会同步 require("vs/editor/editor.api") 而当场报错。 */
      root.require(["vs/editor/editor.main"], function (m) {
        root.require(["vs/basic-languages/cpp/cpp", "vs/basic-languages/python/python",
          "vs/basic-languages/typescript/typescript", "vs/basic-languages/sql/sql"],
        function (cpp, py, ts, sql) {
          monacoRef = m;
          try {
            m.languages.setLanguageConfiguration("cpp", cppConfig(cpp.conf));
            m.languages.setMonarchTokensProvider("cpp", enrichLang(cpp.language, CPP_ENRICH));
            m.languages.setLanguageConfiguration("python", py.conf);
            m.languages.setMonarchTokensProvider("python", enrichLang(py.language, PY_ENRICH));
            /* 考试新语言：TypeScript / Java / SQL 只钉 Monarch 分词与括号配置，不做增强 */
            m.languages.setLanguageConfiguration("typescript", ts.conf);
            m.languages.setMonarchTokensProvider("typescript", ts.language);
            m.languages.setLanguageConfiguration("javascript", ts.conf);
            m.languages.setMonarchTokensProvider("javascript", ts.language);
            m.languages.setLanguageConfiguration("sql", sql.conf);
            m.languages.setMonarchTokensProvider("sql", sql.language);
          } catch (e) { /* editor.main 自带的语言配置已经够用，这里只是显式钉死一份 */ }
          defineThemes(m);
          m.editor.setTheme("miao-site");
          if (root.MutationObserver) {
            new root.MutationObserver(syncTheme).observe(doc.documentElement, {
              attributes: true, attributeFilter: ["data-theme", "data-style"]
            });
          }
          resolve(m);
        }, reject);
      }, reject);
    });
  }
  var ready = boot();
  ready.catch(function (e) { console.warn("[喵站] Monaco 加载失败", e); });

  /* 补全整块下线（题库是考试场景：给词表等于给答案提示） */

  /* ---------------- 控件本体 ---------------- */
  /* 字号与字体的默认值就是本机 VS Code 的那一套（editor.fontSize / fontFamily /
     lineHeight / letterSpacing / fontLigatures），调用方要改再覆盖。 */
  var FS_DEF = 21, FS_MIN = 12, FS_MAX = 30;
  var FONT_STACK = "'JetBrainsMono Nerd Font Mono','JetBrainsMono NFM','JetBrains Mono','Fira Code',Menlo,Consolas,'Noto Sans Mono CJK SC',monospace";
  function normFs(n) {
    var v = Math.round(Number(n));
    if (!isFinite(v)) v = FS_DEF;
    return Math.max(FS_MIN, Math.min(FS_MAX, v));
  }
  function lineHeightOf(fs) { return Math.round(fs * 1.6); }   /* 本机 editor.lineHeight: 1.6 */
  function currentFs(host) {
    try {
      var s = root.getComputedStyle ? getComputedStyle(host) : null;
      var v = s && s.getPropertyValue("--ide-fs") ? parseFloat(s.getPropertyValue("--ide-fs")) : NaN;
      return isFinite(v) && v >= FS_MIN && v <= FS_MAX ? Math.round(v) : FS_DEF;
    } catch (e) { return FS_DEF; }
  }
  function keyOf(ev) {
    var b = ev.browserEvent || {};
    return b.key || ev.key || "";
  }
  function create(host, o) {
    o = o || {};
    var box = doc.createElement("div");
    box.className = "ed" + (o.boxed ? " ed-box" : "");
    box.innerHTML = '<div class="ed-loading">编辑器加载中…</div>';
    host.appendChild(box);

    var state = {
      value: String(o.value == null ? "" : o.value),
      lang: langId(o.lang),
      editor: null, fs: currentFs(host), theme: siteTheme,
      pendingFocus: false, pendingLine: 0, pendingEnd: false, destroyed: false
    };
    var api = {
      el: box, _theme: siteTheme,
      getValue: function () { return state.value; },
      setValue: function (v) {
        state.value = String(v == null ? "" : v);
        if (state.editor) {
          var model = state.editor.getModel();
          state.editor.executeEdits("miao-reset", [{
            range: model.getFullModelRange(), text: state.value, forceMoveMarkers: true
          }]);
          state.editor.setPosition({ lineNumber: 1, column: 1 });
          state.editor.revealLine(1);
        } else if (o.onChange) {
          o.onChange(state.value);                 /* 加载期间的整份替换也要让调用方存草稿 */
        }
        hidePop();
        return api;
      },
      focus: function () {
        if (state.editor) state.editor.focus(); else state.pendingFocus = true;
        return api;
      },
      setCursorToEnd: function () {
        if (state.editor) {
          var n = state.editor.getModel().getLineCount();
          state.editor.setPosition({ lineNumber: n, column: state.editor.getModel().getLineMaxColumn(n) });
          state.editor.revealLine(n);
        } else state.pendingEnd = true;
        return api;
      },
      getPosition: function () {
        var p = state.editor && state.editor.getPosition();
        return p ? { line: p.lineNumber, col: p.column } : { line: 1, col: 1 };
      },
      getLineCount: function () { return state.value.split("\n").length; },
      refresh: function () { if (state.editor) state.editor.layout(); return api; },
      jumpLine: function (n) {
        n = Math.max(1, Math.min(Number(n) || 1, api.getLineCount()));
        if (!state.editor) { state.pendingLine = n; return api; }
        state.editor.revealLineInCenter(n);
        state.editor.setPosition({ lineNumber: n, column: 1 });
        state.editor.focus();
        api.flash();
        return api;
      },
      flash: function () {
        box.classList.remove("flash"); void box.offsetWidth; box.classList.add("flash");
        setTimeout(function () { box.classList.remove("flash"); }, 900);
      },
      setFontSize: function (n) {
        state.fs = normFs(n);
        box.style.setProperty("--ide-fs", state.fs + "px");
        if (state.editor) state.editor.updateOptions({ fontSize: state.fs, lineHeight: lineHeightOf(state.fs) });
        return api;
      },
      setTheme: function (key) {
        state.theme = key || "site";
        api._theme = state.theme;
        if (state.editor && monacoRef) monacoRef.editor.setTheme(themeName(state.theme));
        return api;
      },
      triggerSuggest: function () {
        if (state.editor) state.editor.trigger("keyboard", "editor.action.triggerSuggest", {});
        return api;
      },
      /* 测试用：按同样的口径把一次 Ctrl 组合键递给调用方，不需要 DOM textarea */
      triggerKey: function (key, mods) {
        if (!o.onKey) return false;
        mods = mods || {};
        return o.onKey({
          key: key, ctrlKey: !!mods.ctrlKey, metaKey: !!mods.metaKey,
          shiftKey: !!mods.shiftKey, altKey: !!mods.altKey,
          preventDefault: function () { }, stopPropagation: function () { }
        });
      },
      destroy: function () {
        state.destroyed = true;
        if (state.editor) state.editor.dispose();
        if (box.parentNode) box.parentNode.removeChild(box);
        var i = instances.indexOf(api);
        if (i >= 0) instances.splice(i, 1);
      },
      _state: state
    };
    function hidePop() { /* 老 API 留个空动作；补全完全由 Monaco 管 */ }
    instances.push(api);

    ready.then(function (m) {
      if (state.destroyed) return;
      box.innerHTML = "";
      state.editor = m.editor.create(box, {
        value: state.value,
        language: state.lang,
        theme: themeName(state.theme),
        automaticLayout: true,
        /* 字体这一组照本机 VS Code：JetBrainsMono Nerd Font Mono / 21 / 行高 1.6 / 字距 0.3 / 连字开 */
        fontFamily: FONT_STACK,
        fontSize: state.fs,
        lineHeight: lineHeightOf(state.fs),
        fontWeight: "400",
        letterSpacing: 0.3,
        fontLigatures: true,
        cursorStyle: "line",
        cursorWidth: 2,
        lineNumbers: "on",
        lineNumbersMinChars: 3,
        glyphMargin: false,
        folding: true,
        renderLineHighlight: "all",
        renderWhitespace: "selection",
        mouseWheelZoom: true,          /* 本机 editor.mouseWheelZoom: true —— 按住 Ctrl 滚滚轮改字号 */
        /* 缩进参考线关掉：整段代码只有一行带缩进时（题库骨架就是这样），
           它会画出一条孤零零的竖线，看着像编辑器漏了一条线；
           括号参考线只留 active —— 光标进到 {} 里才出现，不点不出现。 */
        /* 考试里只留「语法报错」：不弹补全、不画括号参考线、括号也不染彩虹色。
           参考线是「这个 { 到哪个 }」的那种竖线，彩虹括号是另一套装饰 —— 两样都不要。 */
        guides: { indentation: false, bracketPairs: false, highlightActiveIndentation: false },
        /* 括号按层级上色（Trae 那样）；参考线仍然一根不画 —— 他说不要「{ 到哪」的竖线。
           independentColorPoolPerBracketType 关掉：{} () [] 共用一套层级色，
           跟 Trae / VS Code 默认一致（开着的话每种括号都从金色重新数）。 */
        bracketPairColorization: { enabled: true, independentColorPoolPerBracketType: false },
        matchBrackets: "always",
        autoClosingBrackets: "always",
        autoClosingQuotes: "always",
        autoIndent: "full",
        tabSize: 4,
        insertSpaces: true,
        detectIndentation: false,
        wordWrap: "off",
        minimap: { enabled: false },
        overviewRulerLanes: 0,
        hideCursorInOverviewRuler: true,
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        contextmenu: true,
        /* 自动补全全关：不弹建议、不收触发字符、回车/ Tab 也不吃建议、不显示参数提示 */
        quickSuggestions: false,
        wordBasedSuggestions: "off",
        suggestOnTriggerCharacters: false,
        acceptSuggestionOnEnter: "off",
        tabCompletion: "off",
        inlineSuggest: { enabled: false },
        parameterHints: { enabled: false },
        lightbulb: { enabled: false },
        padding: { top: 10, bottom: 10 },
        scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10, useShadows: false },
        fixedOverflowWidgets: true
      });
      var ed = state.editor;
      ed.onDidChangeModelContent(function () {
        state.value = ed.getValue();
        if (o.onChange) o.onChange(state.value);
      });
      ed.onDidChangeCursorPosition(function () {
        if (!o.onCursor) return;
        var p = ed.getPosition() || { lineNumber: 1, column: 1 };
        var all = state.value.split("\n"), longest = 0, at = 0, q;
        for (q = 0; q < all.length; q++) if (all[q].length > longest) { longest = all[q].length; at = q; }
        o.onCursor({ line: p.lineNumber, col: p.column, rows: all.length, longest: longest, longestAt: at + 1 });
      });
      ed.onKeyDown(function (ev) {
        if (!o.onKey) return;
        var b = ev.browserEvent || {};
        var fake = {
          key: keyOf(ev),
          ctrlKey: !!(ev.ctrlKey || b.ctrlKey),
          metaKey: !!(ev.metaKey || b.metaKey),
          shiftKey: !!(ev.shiftKey || b.shiftKey),
          altKey: !!(ev.altKey || b.altKey),
          preventDefault: function () { if (b.preventDefault) b.preventDefault(); },
          stopPropagation: function () { if (b.stopPropagation) b.stopPropagation(); }
        };
        if (o.onKey(fake) === true) { ev.preventDefault(); ev.stopPropagation(); }
      });
      if (state.pendingFocus) ed.focus();
      if (state.pendingEnd) api.setCursorToEnd();
      if (state.pendingLine) api.jumpLine(state.pendingLine);
      state.pendingFocus = state.pendingEnd = state.pendingLine = 0;
      ed.layout();
    }).catch(function (e) {
      if (!state.destroyed) box.innerHTML = '<div class="ed-error">编辑器加载失败：' + esc(e && e.message || e) + "</div>";
    });
    return api;
  }

  root.MIAO_EDITOR = {
    create: create,
    highlight: highlight, hlInline: hlInline,
    ready: ready, instances: instances,
    setFontSize: function (n) { instances.forEach(function (a) { a.setFontSize(n); }); },
    setTheme: function (k) { siteTheme = k || "site"; syncTheme(); instances.forEach(function (a) { a.setTheme(siteTheme); }); },
    /* 主题规则表：给自测核对「哪个 token 该是什么色」用（真机看不出错的那种，只能查表） */
    themeRules: function (key) { return themeRules(CODE_COLORS[key] || CODE_COLORS.trae); },
    /* 兼容旧调用方的常量：现在只给状态栏参考，排版由 Monaco 自己量 */
    LH: 1.6, PAD_V: 10, PAD_H: 14
  };
  if (typeof module === "object" && module.exports) module.exports = root.MIAO_EDITOR;
})(typeof window !== "undefined" ? window : globalThis);
