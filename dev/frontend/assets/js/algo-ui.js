/* 喵站 · 考试 · 算法题库界面（列表 + 做题页）
 *
 * 参考的是力扣那两张页面的结构，功能按「大量精简」那轮的口径砍到只剩：
 *   列表：题型筛选用哈希表 / 数组这种；一行一题，题目在左，难度 / 结果在右，
 *         最右一颗收藏星；没有通过率、企业标签、打卡、排名。
 *   做题：左边「题目描述」（示例和提示只放文字，不做卡片），右边一栏代码：
 *         顶栏左边「代码」与纯文字语言选择，右上角是 重置 / 运行·提交一组、全屏、折叠；
 *         题面 / 代码可拖分栏，代码 / 测试面板可拖高度。
 *         测试用例是 Case 标签 + 参数输入；测试结果照力扣：通过 / 执行用时 + Case +
 *         输入 / 输出 / 预期结果（编译失败只留报错）；不做击败百分比与排行榜。
 *
 * 题面、用例、参考解都在 assets/data/algo-exam-data.js；
 * 判分与测量在 algo-judge.js；编辑器是 Monaco（code-editor.js 适配层，和课末考试同一枚）。
 * 首屏不加载这一件：进 #/bank 才由 data.js 按需注入（做题页共用这一份界面）。
 */
(function (root) {
  "use strict";
  var doc = root.document;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function toast(msg) {
    var box = doc.querySelector("#toast");
    if (!box) return;
    var el = doc.createElement("div");
    el.className = "toast-item";
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(function () { el.style.opacity = "0"; el.style.transition = "opacity .4s"; }, 1800);
    setTimeout(function () { el.remove(); }, 2300);
  }

  var K_RESULTS = "miao_algo_results";
  var K_DRAFT = "miao_algo_draft_";
  var K_FAVS = "miao_algo_favs";
  var K_LANG = "miao_algo_lang";
  var K_CODE_FS = "miao_code_fs", K_CODE_THEME = "miao_code_theme";
  var K_SUBMITS = "miao_algo_submits_";     /* 按题存最近 10 次提交 */
  var MAX_SUBMITS = 10;
  var LANG_LABEL = { cpp: "C++", py3: "Python 3", js: "JavaScript", ts: "TypeScript" };
  /* 三种代码高光；颜色写在 JS 里，避免往 :root 外塞硬编码色被主题闸门拦下。
     默认那套「VS Code」＝ 本机 workbench.colorTheme 的 One Dark Pro Darker，
     色值取自扩展的 themes/OneDark-Pro-darker.json，与 code-editor.js 的 CODE_COLORS 同源。 */
  var CODE_THEMES = {
    vscode: {
      label: "VS Code · One Dark",
      vars: {
        "--ide-bg": "#23272E", "--text": "#ABB2BF", "--text-3": "#495162",
        "--ide-key": "#C678DD", "--ide-str": "#98C379", "--ide-num": "#D19A66",
        "--ide-bi": "#56B6C2", "--ide-call": "#61AFEF", "--ide-const": "#E5C07B",
        "--ide-self": "#E06C75", "--ide-com": "#7F848E", "--ide-fex": "#56B6C2",
        "--ide-op": "#56B6C2", "--ide-pun": "#ABB2BF", "--ide-var": "#ABB2BF",
        "--ide-guide": "#3B4048", "--ide-tws": "rgba(255,255,255,.11)",
        "--ide-curln": "#2C313C", "--ide-sel": "rgba(103,118,150,.38)",
        "--ide-flash": "rgba(97,175,239,.28)"
      }
    },
    cl: {
      label: "CLion",
      /* 本机 CLion 2026.3 的 Islands Dark：themes/islands/IslandSchemeDark.xml */
      vars: {
        "--ide-bg": "#191A1C", "--text": "#BCBEC4", "--text-3": "#4B5059",
        "--ide-key": "#CF8E6D", "--ide-str": "#6AAB73", "--ide-num": "#2AACB8",
        "--ide-bi": "#56A8F5", "--ide-call": "#56A8F5", "--ide-const": "#C77DBB",
        "--ide-self": "#C77DBB", "--ide-com": "#7A7E85", "--ide-fex": "#6AAB73",
        "--ide-op": "#BCBEC4", "--ide-pun": "#BCBEC4", "--ide-var": "#BCBEC4",
        "--ide-guide": "rgba(255,255,255,.06)", "--ide-tws": "rgba(255,120,120,.16)",
        "--ide-curln": "#1F2024", "--ide-sel": "#214283",
        "--ide-flash": "rgba(255,255,255,.12)"
      }
    },
    trae: {
      label: "Trae",
      /* 本机 Trae CN 的 Dark（theme-icube dark_plus → dark_vs） */
      vars: {
        "--ide-bg": "#1A1B1D", "--text": "#D1D3DB", "--text-3": "#979AA4",
        "--ide-key": "#B38CFF", "--ide-str": "#82D99F", "--ide-num": "#F48CCA",
        "--ide-bi": "#81CFE0", "--ide-call": "#F29D79", "--ide-const": "#80BBFF",
        "--ide-self": "#DED47E", "--ide-com": "#737780", "--ide-fex": "#82D99F",
        "--ide-op": "#D1D3DB", "--ide-pun": "#D1D3DB", "--ide-var": "#DED47E",
        "--ide-guide": "rgba(255,255,255,.06)", "--ide-tws": "rgba(255,120,120,.16)",
        "--ide-curln": "#292C34", "--ide-sel": "rgba(53,121,255,.28)",
        "--ide-flash": "rgba(255,255,255,.14)"
      }
    }
  };
  function normCodeFs(v) {
    var n = Number(v);
    if (!isFinite(n)) n = 21;
    return Math.max(12, Math.min(30, Math.round(n)));
  }
  /* 默认高光＝Trae：第一次进来（本机还没存过选择）永远落到这一套 */
  function normCodeTheme(k) { return CODE_THEMES[k] ? k : "trae"; }
  function applyCodeStyle(host, fs, theme) {
    if (!host) return;
    host.style.setProperty("--ide-fs", fs + "px");
    host.style.setProperty("--ide-lhpx", (fs * 1.6).toFixed(1) + "px");   /* 本机 editor.lineHeight: 1.6 */
    var vars = CODE_THEMES[normCodeTheme(theme)].vars;
    Object.keys(vars).forEach(function (k) { host.style.setProperty(k, vars[k]); });
    /* Monaco 自己的主题与字号：颜色与上面这套 CSS 令牌同源 */
    if (root.MIAO_EDITOR) {
      root.MIAO_EDITOR.setFontSize(fs);
      root.MIAO_EDITOR.setTheme(normCodeTheme(theme));
    }
  }
  function read(k, dft) { try { var v = localStorage.getItem(k); return v === null ? dft : JSON.parse(v); } catch (e) { return dft; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn("[算法题库] 本机存储写不进去", k, e); } }
  function results() { return read(K_RESULTS, {}); }
  function markPassed(p, r) {
    var all = results();
    all[p.id] = { passed: true, at: Date.now(), ms: r.ms, memory: r.memoryText };
    write(K_RESULTS, all);
  }
  function draftKey(id, lang) { return K_DRAFT + id + (lang === "py3" ? "" : "_" + lang); }
  function draftOf(id, lang) { try { return localStorage.getItem(draftKey(id, lang)); } catch (e) { return null; } }
  function saveDraft(id, lang, text) { try { localStorage.setItem(draftKey(id, lang), text); } catch (e) { } }
  function cleanStarter(text) {
    return String(text == null ? "" : text).replace(/^[ \t]*#[ \t]*在这里写代码[ \t]*\r?\n?/gm, "");
  }
  function favs() { var a = read(K_FAVS, []); return Array.isArray(a) ? a : []; }
  function isFav(id) { return favs().indexOf(id) >= 0; }
  function toggleFav(id) {
    var a = favs(), i = a.indexOf(id);
    if (i >= 0) a.splice(i, 1); else a.push(id);
    write(K_FAVS, a);
    return i < 0;
  }

  /* ---------------- 运行记录：每道题只留最近 10 条（运行和提交都记） ----------------
     列表四列：返回状态 / 编程语言 / 运行用时 / 消耗内存；点一行进详情：
     用时分布、内存分布、这次跑的代码。没有排行榜，也不做备注。 */
  function submitsOf(id) {
    var list = read(K_SUBMITS + id, []);
    return Array.isArray(list) ? list : [];
  }
  function recordRun(problem, lang, r, src) {
    var list = submitsOf(problem.id);
    /* 出错的时候要把「哪条用例最后跑了、它的输入、报错原文」一起存下来，
       详情里才能像力扣那样摆「报错 + 最后执行的输入 + 代码」 */
    var err = "", lastIndex = null;
    if (r && r.fatal) err = String(r.fatal);
    if (r && r.cases && r.cases.length) {
      var last = r.cases[r.cases.length - 1];
      lastIndex = last.index != null ? last.index : r.cases.length - 1;
      if (!err) {
        for (var i = 0; i < r.cases.length; i++) if (!r.cases[i].ok) { err = r.cases[i].error || ""; break; }
      }
    }
    var tests = problem.tests || [];
    /* C++ / JS / TS 没有沙箱内存计，按「解释器底座 + 源码 + 返回值」估一个数（跟 Python 同一路口径），
       别让「消耗内存」一列永远挂 — */
    var mem = r && r.memoryBytes ? r.memoryBytes : null;
    if (mem == null) {
      mem = 8192 + String(src || "").length * 2;
      (r && r.cases || []).forEach(function (c) {
        if (c.got === undefined) return;
        try { mem += JSON.stringify(c.got).length * 2; } catch (e) { }
      });
    }
    list.unshift({
      at: Date.now(), ok: !!(r && r.passed), lang: lang,
      ms: r && r.ms, passed: r && r.passedCount, total: r && r.total, fatal: !!(r && r.fatal),
      mem: mem,
      err: err,
      lastIndex: lastIndex,
      lastArgs: lastIndex != null && tests[lastIndex] ? tests[lastIndex].args : null,
      src: src ? String(src).slice(0, 20000) : ""
    });
    write(K_SUBMITS + problem.id, list.slice(0, MAX_SUBMITS));
  }
  function fmtAt(at) {
    var d = new Date(at);
    function p2(n) { return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()) + " " +
      p2(d.getHours()) + ":" + p2(d.getMinutes());
  }
  function memText(bytes) {
    var J = root.MIAO_ALGO_JUDGE;
    if (bytes == null || !J || typeof J.memoryText !== "function") return "—";
    return J.memoryText(bytes);
  }
  function stateText(s) { return s.ok ? "通过" : (s.fatal ? "出错" : "未通过"); }

  function submitsListHtml(problem) {
    var list = submitsOf(problem.id);
    /* 非题目区域文案尽量短：没记录就「暂无运行」 */
    if (!list.length) return '<p class="algo-submits-empty">暂无运行</p>';
    var rows = list.map(function (s, i) {
      return '<button class="algo-submit ' + (s.ok ? "ok" : "bad") + '" data-i="' + i + '" type="button">' +
        '<span class="algo-submit-state">' + stateText(s) + "<small>" + esc(fmtAt(s.at)) + "</small></span>" +
        '<span class="algo-submit-lang">' + esc(LANG_LABEL[s.lang] || s.lang || "") + "</span>" +
        '<span class="algo-submit-ms">' + (s.ms != null ? s.ms + " ms" : "—") + "</span>" +
        '<span class="algo-submit-mem">' + esc(memText(s.mem)) + "</span>" +
        "</button>";
    }).join("");
    return '<div class="algo-submit-head"><span>返回状态</span><span>编程语言</span>' +
      "<span>运行用时</span><span>消耗内存</span></div>" +
      '<div class="algo-submit-list">' + rows + "</div>";
  }

  /* 一根根竖条就是这道题最近这几次的记录，选中的那根高亮；没有排行榜 */
  function submitDetailHtml(problem, i) {
    var list = submitsOf(problem.id);
    var s = list[i];
    if (!s) return submitsListHtml(problem);
    var out = '<button class="algo-submit-back" type="button">← 运行记录</button>' +
      '<div class="algo-submit-brief">' +
      '<span class="algo-submit-state ' + (s.ok ? "ok" : "bad") + '">' + stateText(s) + "</span>" +
      '<span class="algo-submit-brief-lang">' +
      (s.passed != null ? s.passed + "/" + s.total + " 个通过的测试用例" : "") + "</span>" +
      '<span class="algo-submit-brief-at">提交于 ' + esc(fmtAt(s.at)) + "</span></div>";
    /* 运行用时 / 消耗内存：各给一个数字，白字，标签带冒号 */
    out += '<div class="algo-submit-line"><span class="algo-submit-k">运行用时：</span>' +
      '<span class="algo-submit-v">' + (s.ms != null ? esc(s.ms + " ms") : "—") + "</span></div>" +
      '<div class="algo-submit-line"><span class="algo-submit-k">消耗内存：</span>' +
      '<span class="algo-submit-v">' + esc(memText(s.mem)) + "</span></div>";
    if (!s.ok) {
      /* 没通过 / 出错：报错原文 + 最后执行的输入 */
      if (s.err) out += '<div class="algo-submit-err">' + esc(s.err) + "</div>";
      if (s.lastArgs) {
        var names = argNames(problem);
        out += '<div class="algo-chart-title">最后执行的输入</div><div class="algo-res-group">' +
          (s.lastArgs || []).map(function (v, j) {
            return '<div class="algo-res-field">' +
              '<span class="algo-res-name">' + esc(names[j] || ("参数 " + (j + 1))) + " =</span>" +
              '<div class="algo-res-val">' + codeHl(pyShow(v)) + "</div></div>";
          }).join("") + "</div>";
      }
    }
    var code = String(s.src || "");
    var hl = s.lang === "py3" ? (root.MIAO_HL && root.MIAO_HL.py)
      : (s.lang === "cpp" ? (root.MIAO_HL && root.MIAO_HL.cpp) : (root.MIAO_HL && root.MIAO_HL.js));
    out += '<div class="algo-chart-title">代码</div>' +
      (code ? '<pre class="algo-solution-code"><code>' + (hl ? hl(code) : esc(code)) + "</code></pre>"
        : '<p class="algo-submit-empty">这条记录没存代码</p>');
    return out;
  }

  /* 运行记录开着的时候点「运行 / 提交」，列表要当场刷新（以前必须切一次页签） */
  function refreshSubmitsPane(problem) {
    if (typeof document === "undefined") return;
    var pane = document.querySelector('#algoDescBody [data-pane="submits"]');
    if (pane && !pane.hidden) renderSubmitsPane(pane, problem);
  }

  function renderSubmitsPane(el, problem) {
    el.innerHTML = submitsListHtml(problem);
    $$(".algo-submit", el).forEach(function (row) {
      row.onclick = function () {
        el.innerHTML = submitDetailHtml(problem, +row.dataset.i);
        var back = $(".algo-submit-back", el);
        if (back) back.onclick = function () { renderSubmitsPane(el, problem); };
      };
    });
  }

  /* 题解：至少两种方法 —— 先暴力（能过就行），再挑战里那个复杂度的最优解。
     每种方法：方法名 → 思路及算法 → 代码 → 复杂度分析；代码跟着编辑器当前语言，不放语言切换。 */
  var CN_NO = ["一", "二", "三", "四", "五"];
  function solutionHtml(problem, lang) {
    var S = (root.MIAO_BANK_SOLUTIONS || {})[problem.id] || {};
    var methods = S.methods || [];
    if (!methods.length) return '<p class="algo-submits-empty">这道题还没有题解。</p>';
    var key = lang === "py3" ? "py" : (lang === "ts" ? "js" : lang);
    var hl = lang === "py3" ? (root.MIAO_HL && root.MIAO_HL.py)
      : (lang === "cpp" ? (root.MIAO_HL && root.MIAO_HL.cpp) : (root.MIAO_HL && root.MIAO_HL.js));
    return methods.map(function (m, i) {
      var code = m.codes && m.codes[key];
      /* 大题库的题解只出 C++ 与 Python 3；JS / TS 读者看 C++ 版，并明说不是本语言的代码 */
      var fallback = false;
      if (!code && problem.bank && m.codes && m.codes.cpp) { code = m.codes.cpp; fallback = true; }
      var out = '<div class="algo-solution">';
      out += '<h3 class="algo-solution-method">方法' + (CN_NO[i] || (i + 1)) + "：" + esc(m.name || "") + "</h3>";
      out += '<h4 class="algo-solution-h">思路及算法</h4>';
      out += (m.idea || []).map(function (t) { return '<p class="algo-solution-p">' + esc(t) + "</p>"; }).join("");
      out += '<h4 class="algo-solution-h">代码</h4>';
      if (fallback) {
        out += '<p class="algo-submits-empty">题库题解统一以 C++ 给出；下面这段是 C++ 版本（切到 C++ 或 Python 3 可看对应语言）。</p>';
      }
      out += code
        ? '<pre class="algo-solution-code"><code>' +
          ((fallback ? (root.MIAO_HL && root.MIAO_HL.cpp) : hl) ? (fallback ? root.MIAO_HL.cpp(code) : hl(code)) : esc(code)) +
          "</code></pre>"
        : '<p class="algo-submits-empty">这道题还没有 ' + esc(LANG_LABEL[lang] || lang) + " 的代码。</p>";
      if (m.time || m.space) {
        out += '<h4 class="algo-solution-h">复杂度分析</h4><ul class="algo-solution-cx">';
        if (m.time) out += "<li>时间复杂度：" + esc(m.time) + "</li>";
        if (m.space) out += "<li>空间复杂度：" + esc(m.space) + "</li>";
        out += "</ul>";
      }
      return out + "</div>";
    }).join("");
  }

  var DIFF_CLASS = { "简单": "easy", "中等": "medium", "困难": "hard" };

  function pyShow(v) {
    if (v === null || v === undefined) return "None";
    if (v === true) return "True";
    if (v === false) return "False";
    if (typeof v === "string") return JSON.stringify(v);
    if (Array.isArray(v)) return "[" + v.map(pyShow).join(", ") + "]";
    if (typeof v === "object") {
      try { return JSON.stringify(v); } catch (e) { return String(v); }
    }
    return String(v);
  }
  function argsShow(args) { return (args || []).map(pyShow).join(", "); }

  /* 从 starter 的 def 签名取参数名，测试用例输入照力扣写成 nums = / target = */
  function argNames(problem) {
    if (problem._argNames) return problem._argNames;
    var m = /def\s+[A-Za-z_]\w*\s*\(([^)]*)\)/.exec(String(problem.starter || ""));
    var names = m ? m[1].split(",").map(function (x) {
      return x.trim().split("=")[0].replace(/^\*+/, "").trim();
    }).filter(Boolean) : [];
    problem._argNames = names;
    return names;
  }

  /* ================= 做题页 ================= */
  /* 题面：力扣那种「示例 1：/ 输入：/ 输出：/ 解释：」的块。题面数据里 example 是连续的，
     这里按出现顺序自己编号，不要求数据里写死序号。 */
  /* 题面里的轻量行内标记：**重点** 加粗、`代码` 变行内代码片（先转义再替换，安全） */
  function inlineMd(text) {
    var h = esc(text);
    h = h.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    h = h.replace(/`([^`]+)`/g, '<code class="algo-inline">$1</code>');
    return h;
  }

  function codeHl(text) {
    var h = root.MIAO_HL && root.MIAO_HL.py;
    return h ? h(String(text == null ? "" : text)) : esc(text);
  }

  /* 题面最下面三样（只在 C++ 里出；换成 Python 3 整块收掉）：
     ① 时间复杂度；
     ② 站内动态 C++ 的说明（倍数由 dev/tools/bench-cpp-sim.js 实测写入 assets/data/cpp-sim-speed.js，
        没测过就不写数字，绝不编）；
     ③ 挑战：按这道题的「朴素解法」给一个可以打败的复杂度上限。 */
  /* 「挑战」属于题面，跟着正文走（放在提示下面），哪门语言都看得见 */
  function challengeHtml(problem) {
    var challenge = String(problem.challenge || "").trim();
    if (!challenge) return "";
    return '<div class="algo-challenge">挑战：你能不能写出时间复杂度小于 ' + esc(challenge) + " 的算法？</div>";
  }
  /* 左栏最下面那块只属于 C++：别的语言整块收掉（含「时间复杂度」几个字） */
  function complexityInner(problem, lang) {
    if (lang && lang !== "cpp") return "";
    var cx = String(problem.complexity || "").trim();
    var out = "";
    if (cx) out += '<div class="algo-cx">时间复杂度：' + esc(cx) + "</div>";
    var sp = root.MIAO_CPP_SPEED;
    var factor = sp && sp.factor ? sp.factor : null;
    out += '<div class="algo-cx-note">' + (factor
      ? "网站中的编译器是我们自己做的极简编译器~ 运行速度 x " + esc(factor) + "倍才是正常速度! (不完全准确)"
      : "网站中的编译器是我们自己做的极简编译器~ 运行速度会慢一些，时间刻度已经折算过! (不完全准确)") + "</div>";
    return out;
  }
  function complexityHtml(problem, lang) {
    return '<div class="algo-complexity" id="algoComplexity">' + complexityInner(problem, lang) + "</div>";
  }

  /* 演示至少 3 个：题面里手写不够 3 个时，用后面的公开用例补齐（编号接着往下排） */
  function extraExamplesHtml(problem) {
    var shown = (problem.statement || []).filter(function (b) { return b.t === "example"; }).length;
    var out = "";
    for (var i = shown; i < 3 && i < (problem.tests || []).length; i++) {
      var t = problem.tests[i], names = argNames(problem);
      var input = (t.args || []).map(function (v, j) {
        return (names[j] || ("参数 " + (j + 1))) + " = " + pyShow(v);
      }).join(", ");
      out += '<p class="algo-example-text">' +
        '<span class="algo-example-head">示例 ' + (i + 1) + "：</span><br>" +
        '<span class="algo-example-lbl">输入：</span><code>' + codeHl(input) + "</code><br>" +
        '<span class="algo-example-lbl">输出：</span><code>' + codeHl(pyShow(t.expect)) + "</code></p>";
    }
    return out;
  }

  function statementHtml(blocks, extraExamples) {
    blocks = blocks || [];
    var lastExample = -1;
    blocks.forEach(function (b, i) { if (b.t === "example") lastExample = i; });
    var hintTexts = [], constraints = null;
    blocks.forEach(function (b, i) {
      if (b.t === "constraints") constraints = b;
      if (b.t === "p" && lastExample >= 0 && i > lastExample) hintTexts.push(b.text);
    });
    var hintItems = hintTexts.length ? null : ((constraints && constraints.items) || []);
    var out = [], egNo = 0;
    blocks.forEach(function (b, i) {
      if (b.t === "p") {
        /* 演示下面那几段解释不再散在正文里，统一收进「提示」 */
        if (lastExample >= 0 && i > lastExample) return;
        out.push("<p>" + inlineMd(b.text) + "</p>");
      } else if (b.t === "h") {
        out.push("<h3>" + inlineMd(b.text) + "</h3>");
      } else if (b.t === "example") {
        egNo++;
        /* 演示只放文字，不再做卡片 */
        out.push('<p class="algo-example-text">' +
          '<span class="algo-example-head">示例 ' + egNo + "：</span><br>" +
          '<span class="algo-example-lbl">输入：</span><code>' + codeHl(b.input) + "</code><br>" +
          '<span class="algo-example-lbl">输出：</span><code>' + codeHl(b.output) + "</code>" +
          (b.note ? '<br><span class="algo-example-lbl">解释：</span>' + esc(b.note) : "") +
          "</p>");
      }
      /* constraints 不再单独渲染；有解释就用解释，没有再把约束放进提示 */
    });
    /* 补的示例排在提示前面 */
    if (extraExamples) out.push(extraExamples);
    /* 提示同样只放文字，不做专属卡片 / 折叠头 */
    if (hintTexts.length) {
      out.push('<div class="algo-hint-text"><div class="algo-hint-head">提示：</div>' +
        hintTexts.map(function (t) { return "<p>" + inlineMd(t) + "</p>"; }).join("") +
        "</div>");
    } else if (hintItems.length) {
      out.push('<div class="algo-hint-text"><div class="algo-hint-head">提示：</div><ul>' +
        hintItems.map(function (x) { return "<li>" + inlineMd(x) + "</li>"; }).join("") +
        "</ul></div>");
    }
    return out.join("");
  }

  /* 底部「测试用例」页签：照力扣样张 —— Case 1 / Case 2 / +，
     当前 Case 下面直接摆参数输入框（nums = / target =），不摆「公开」标签，也不做每例一张卡。 */
  function caseEditorHtml(problem, index, customArgs) {
    var samples = Math.min(problem.samples || 0, problem.tests.length);
    var custom = index >= samples;
    var test = custom ? { args: customArgs || [] } : (problem.tests[index] || {});
    var names = argNames(problem);
    var n = Math.max(names.length, (test.args || []).length, 1);
    var out = "";
    for (var i = 0; i < n; i++) {
      var name = names[i] || ("参数 " + (i + 1));
      var value = i < (test.args || []).length
        ? (custom ? String(test.args[i] == null ? "" : test.args[i]) : pyShow(test.args[i]))
        : "";
      out += '<label class="algo-case-field">' +
        '<span class="algo-case-name">' + esc(name) + " =</span>" +
        '<textarea class="algo-case-input" data-arg="' + i + '" rows="1" spellcheck="false" ' +
        'aria-label="' + esc(name) + ' 的输入">' + esc(value) + "</textarea></label>";
    }
    return out || '<div class="algo-case-empty">没有参数。</div>';
  }

  function casesHtml(problem) {
    var samples = Math.min(problem.samples || 0, problem.tests.length);
    if (!samples) return '<div class="algo-cases"><div class="algo-case-empty">这道题没有样例，直接提交吧。</div></div>';
    var tabs = "";
    for (var i = 0; i < samples; i++) {
      tabs += '<button class="algo-case-tab' + (i === 0 ? " on" : "") + '" data-case="' + i + '" type="button" ' +
        'role="tab" aria-selected="' + (i === 0 ? "true" : "false") + '">Case ' + (i + 1) + "</button>";
    }
    tabs += '<button class="algo-case-add" id="algoCaseAdd" type="button" aria-label="添加自定义测试用例" title="添加自定义测试用例">+</button>';
    return '<div class="algo-cases">' +
      '<div class="algo-case-tabs" role="tablist">' + tabs + "</div>" +
      '<div class="algo-case-editor" id="algoCaseEditor">' + caseEditorHtml(problem, 0, null) + "</div>" +
      "</div>";
  }

  function bindCases(problem) {
    var pane = $("#algoCasesPane");
    if (!pane) return;
    var samples = Math.min(problem.samples || 0, problem.tests.length);
    if (!samples) return;
    var tabsEl = $(".algo-case-tabs", pane), editor = $("#algoCaseEditor", pane);
    if (!tabsEl || !editor) return;
    var custom = [], active = 0;
    function tabHtml() {
      var h = "";
      for (var i = 0; i < samples; i++) {
        h += '<button class="algo-case-tab' + (active === i ? " on" : "") + '" data-case="' + i + '" type="button" ' +
          'role="tab" aria-selected="' + (active === i ? "true" : "false") + '">Case ' + (i + 1) + "</button>";
      }
      for (var j = 0; j < custom.length; j++) {
        var k = samples + j;
        h += '<button class="algo-case-tab' + (active === k ? " on" : "") + '" data-case="' + k + '" type="button" ' +
          'role="tab" aria-selected="' + (active === k ? "true" : "false") + '">Case ' + (k + 1) + "</button>";
      }
      return h + '<button class="algo-case-add" id="algoCaseAdd" type="button" aria-label="添加自定义测试用例" title="添加自定义测试用例">+</button>';
    }
    function sync() {
      tabsEl.innerHTML = tabHtml();
      $$(".algo-case-tab", tabsEl).forEach(function (b) {
        b.onclick = function () { active = +b.dataset.case; sync(); };
      });
      var add = $("#algoCaseAdd", tabsEl);
      if (add) add.onclick = function () {
        custom.push([]);
        active = samples + custom.length - 1;
        sync();
      };
      editor.innerHTML = caseEditorHtml(problem, active, custom[active - samples] || []);
      $$(".algo-case-input", editor).forEach(function (ta) {
        var i = +ta.dataset.arg;
        ta.oninput = function () {
          if (active < samples) return;
          var arr = custom[active - samples];
          while (arr.length <= i) arr.push("");
          arr[i] = ta.value;
        };
      });
    }
    sync();
  }

  /* 「测试结果」照力扣页签：通过 / 执行用时；Case 1…；输入 / 输出 / 预期结果。
     不通过时也不写「未过」；编译失败只留报错。 */
  /* 逐字对比：与预期结果对得上的字是绿的，对不上的是红的，括号一律白的（默认色）。
     只动字体颜色，盒子本身的边框 / 底色不跟着变。 */
  var BRACKETS = "[](){}";
  function diffHtml(text, ref) {
    var t = String(text == null ? "" : text), r = String(ref == null ? "" : ref);
    var out = "", buf = "", cls = null;
    for (var i = 0; i < t.length; i++) {
      var ch = t.charAt(i);
      var k = BRACKETS.indexOf(ch) >= 0 ? "algo-diff-punct"
        : (i < r.length && ch === r.charAt(i) ? "algo-diff-same" : "algo-diff-diff");
      if (k !== cls) {
        if (buf) out += '<span class="' + cls + '">' + esc(buf) + "</span>";
        buf = ""; cls = k;
      }
      buf += ch;
    }
    if (buf) out += '<span class="' + cls + '">' + esc(buf) + "</span>";
    return out;
  }

  function resCaseHtml(problem, r, i) {
    var c = r.cases[i] || {};
    var test = problem.tests[i] || {};
    var names = argNames(problem);
    var args = test.args || [];
    /* 三块都过代码高光（数字 / 字符串按抄本上色）：
       输入是默认白底、原色高光；输出按这条用例对不对上绿 / 红；预期结果永远是对的，绿色。 */
    var fields = args.map(function (v, j) {
      return '<div class="algo-res-field">' +
        '<span class="algo-res-name">' + esc(names[j] || ("参数 " + (j + 1))) + " =</span>" +
        '<div class="algo-res-val">' + codeHl(pyShow(v)) + "</div></div>";
    }).join("");
    var out = '<div class="algo-res-label">输入：</div><div class="algo-res-group">' + fields + "</div>";
    if (c.error && c.got === undefined) {
      return out + '<div class="algo-res-label">输出：</div>' +
        '<div class="algo-err">' + esc(c.error) + "</div>";
    }
    var gotText = pyShow(c.got), expectText = pyShow(test.expect);
    return out +
      '<div class="algo-res-label">输出：</div>' +
      '<div class="algo-res-box">' + diffHtml(gotText, expectText) + "</div>" +
      '<div class="algo-res-label">预期结果：</div>' +
      '<div class="algo-res-box">' + diffHtml(expectText, expectText) + "</div>";
  }

  function renderResult(box, problem, r, mode) {
    var resultTab = $("#algoTabResult");
    var markTab = function (state) {
      if (!resultTab) return;
      if (state) resultTab.setAttribute("data-state", state);
      else resultTab.removeAttribute("data-state");
    };
    if (r.fatal) {
      markTab("fail");
      box.innerHTML = '<div class="algo-err">' + esc(r.fatal) + "</div>";
      return;
    }
    var cases = r.cases || [];
    if (!cases.length) { markTab(""); box.innerHTML = ""; return; }
    markTab(cases.some(function (c) { return !c.ok; }) ? "fail" : "pass");
    /* 大题库一道题 32~1000 条用例：页签不能一一铺开（1000 个 tab 浏览器先卡死）。
       30 条以内照旧全摆；更多时只摆失败的那几条，全过就只摆第一条，头部写「共 N 条 · 通过 M 条」。 */
    var MAX_RES_TABS = 30;
    var failedIdx = [];
    cases.forEach(function (c, i) { if (!c.ok) failedIdx.push(i); });
    var showIdx = cases.length <= MAX_RES_TABS
      ? cases.map(function (_, i) { return i; })
      : (failedIdx.length ? failedIdx.slice(0, MAX_RES_TABS) : [0]);
    var firstIdx = showIdx.length ? showIdx[0] : 0;
    var tabs = showIdx.map(function (i) {
      var c = cases[i], on = i === firstIdx;
      return '<button class="algo-res-tab' + (on ? " on" : "") + '" data-res="' + i + '" type="button" ' +
        'role="tab" aria-selected="' + (on ? "true" : "false") + '">' +
        (c.ok ? '<span class="mk">✓</span>' : '<span class="mk no">✗</span>') + "Case " + (i + 1) + "</button>";
    }).join("");
    /* C++ 的用时是按实测倍数折算过的（解释器原始耗时留在 rawMs）—— 折算了就明说 */
    var timeTitle = r.rawMs
      ? ' title="解释器实测 ' + r.rawMs + " ms，显示值按 " + (r.speedFactor || 1) + " 倍折算" + '"'
      : "";
    var head = (r.passed ? "<b>通过</b>" : "") + "<span" + timeTitle + ">执行用时: " + r.ms + " ms</span>";
    if (cases.length > MAX_RES_TABS) {
      var passCount = cases.filter(function (c) { return c.ok; }).length;
      head += '<span class="algo-runner-note">共 ' + cases.length + " 条用例 · 通过 " + passCount + " 条</span>";
    }
    if (r.note) head += '<span class="algo-runner-note">' + esc(r.note) + "</span>";
    box.innerHTML = '<div class="algo-res-head">' + head + "</div>" +
      '<div class="algo-res-tabs" role="tablist">' + tabs + "</div>" +
      '<div class="algo-res-body" id="algoResBody">' + resCaseHtml(problem, r, firstIdx) + "</div>";
    $$(".algo-res-tab", box).forEach(function (b) {
      b.onclick = function () {
        var idx = +b.dataset.res;
        $$(".algo-res-tab", box).forEach(function (x) {
          var on = x === b;
          x.classList.toggle("on", on);
          x.setAttribute("aria-selected", on ? "true" : "false");
        });
        $("#algoResBody", box).innerHTML = resCaseHtml(problem, r, idx);
      };
    });
  }

  function vProblem(app, id, opts) {
    document.body.classList.add("algo-mode");
    opts = opts || {};
    var base = opts.base || "#/bank";
    /* 题在分片里懒加载，loader 把它挂在 MIAO_BANK_PROBLEM 上 */
    var problem = (root.MIAO_BANK_PROBLEM && root.MIAO_BANK_PROBLEM.id === id) ? root.MIAO_BANK_PROBLEM : null;
    if (!problem) {
      app.innerHTML = '<div class="container"><div class="algo-empty">没有这道题或地址不对。<a class="btn btn-soft" href="' +
        esc(base) + '">回题库列表</a></div></div>';
      return;
    }
    var done = results()[id] && results()[id].passed;
    var ED = root.MIAO_EDITOR;
    var JUDGE = root.MIAO_ALGO_JUDGE;
    if (!ED || !JUDGE) {
      app.innerHTML = '<div class="container"><div class="algo-empty">编辑器或判分器没加载上，刷新一次再试。</div></div>';
      return;
    }
    /* 只留两门真能跑的：C++（站内解释器）与 Python 3（站内沙箱）。
       站点是纯静态的，没有本机进程可依赖 —— 需要外接运行时的语言一律不摆假选项。 */
    var LANG_DEFS = [
      { key: "cpp", label: "C++", editor: "cpp" },
      { key: "py3", label: "Python 3", editor: "python" },
      { key: "js", label: "JavaScript", editor: "javascript" },
      { key: "ts", label: "TypeScript", editor: "typescript" }
    ];
    function langByKey(k) {
      for (var i = 0; i < LANG_DEFS.length; i++) if (LANG_DEFS[i].key === k) return LANG_DEFS[i];
      return LANG_DEFS[0];
    }
    var currentLang = langByKey(read(K_LANG, "cpp"));
    var draft = draftOf(id, currentLang.key);
    var initial = cleanStarter(draft !== null ? draft
      : (currentLang.key === "cpp" ? JUDGE.cppStarter(problem) : JUDGE.starterOf(currentLang.key, problem)));
    var codeFs = normCodeFs(read(K_CODE_FS, 21));   /* 默认 21：本机 VS Code 的 editor.fontSize */
    var codeTheme = normCodeTheme(read(K_CODE_THEME, "trae"));

    /* 站内真实可执行的只有浏览器内置 Python 沙箱；不再摆其他语言的假选项。 */
    app.innerHTML =
      '<div class="algo-problem" id="algoProblem">' +
      '<section class="algo-desc" id="algoDesc">' +
      '<div class="algo-desc-tabs" role="tablist">' +
      '<button class="algo-dtab on" data-dtab="desc" type="button" role="tab" aria-selected="true">题目描述</button>' +
      '<button class="algo-dtab" data-dtab="solution" type="button" role="tab" aria-selected="false">题解</button>' +
      '<button class="algo-dtab" data-dtab="submits" type="button" role="tab" aria-selected="false">运行记录</button>' +
      '<button class="algo-collapse" id="algoDescToggle" type="button" aria-expanded="true" title="收起题目描述"><span class="algo-chev">▾</span></button>' +
      '</div>' +
      '<div class="algo-desc-scroll" id="algoDescBody">' +
      '<div class="algo-dtab-pane" data-pane="desc">' +
      (base === "#/bank" ? '<a class="algo-back" href="#/bank">← 返回题库</a>' : "") +
      '<div class="algo-title-row">' +
      '<h1 class="algo-title">' + problem.no + ". " + esc(problem.title) + "</h1>" +
      '<span class="algo-diff ' + (DIFF_CLASS[problem.difficulty] || "easy") + '">' + esc(problem.difficulty) + "</span>" +
      '<span class="algo-passed-tag" id="algoPassedTag"' + (done ? "" : " hidden") + ">已通过</span>" +
      "</div>" +
      '<div class="algo-statement">' + statementHtml(problem.statement, extraExamplesHtml(problem)) + challengeHtml(problem) + "</div>" +
      "</div>" +
      '<div class="algo-dtab-pane" data-pane="solution" hidden></div>' +
      '<div class="algo-dtab-pane" data-pane="submits" hidden></div>' +
      "</div>" +
      /* 复杂度 + 编译器说明挂在左栏最下面（不跟题面一起滚） */
      complexityHtml(problem, currentLang.key) +
      "</section>" +
      '<div class="algo-vsplit" id="algoVSplit" role="separator" aria-orientation="vertical" title="拖动调整题目与代码宽度"></div>' +
      '<section class="algo-workspace" id="algoWorkspace">' +
      '<div class="algo-code-head">' +
      /* 题面收起后整块滑出屏幕，原来那颗展开按钮跟着一起走了 —— 这里留一个常驻入口，
         只在 desc-off 时出现，点一下把题面拉回来。 */
      '<button class="algo-collapse algo-desc-show" id="algoDescShow" type="button" ' +
      'title="展开题目描述" aria-expanded="false" hidden>' +
      '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" ' +
      'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<span>题面</span></button>' +
      '<span class="algo-code-title">' +
      '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">' +
      '<path d="M5.5 3.5 1.5 8l4 4.5M10.5 3.5 14.5 8l-4 4.5" fill="none" stroke="currentColor" ' +
      'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>代码</span>' +
      '<div class="algo-lang-wrap">' +
      '<button class="algo-lang" id="algoLangBtn" type="button" aria-haspopup="listbox" aria-expanded="false">' +
      esc(currentLang.label) + ' <span class="algo-chev">▾</span></button>' +
      '<div class="algo-lang-menu hidden" id="algoLangMenu" role="listbox">' +
      LANG_DEFS.map(function (l) {
        return '<button class="algo-lang-option' + (l.key === currentLang.key ? " on" : "") +
          '" data-lang="' + l.key + '" type="button" role="option" aria-selected="' +
          (l.key === currentLang.key ? "true" : "false") + '">' + esc(l.label) + "</button>";
      }).join("") +
      "</div></div>" +
      '<div class="algo-ops">' +
      '<span class="algo-status" id="algoStatus" role="status"></span>' +
      '<button class="algo-gear" id="algoGear" type="button" aria-label="代码设置" title="代码设置">' +
      '<svg viewBox="0 0 16 16" width="22" height="22" aria-hidden="true"><path d="M8 5.6A2.4 2.4 0 1 0 8 10.4 2.4 2.4 0 0 0 8 5.6Zm5.6 3.2v-1.6l-1.7-.3a5.8 5.8 0 0 0-.5-1.2l1-1.4-1.1-1.1-1.4 1a5.8 5.8 0 0 0-1.2-.5L8.4 2H6.8l-.3 1.7a5.8 5.8 0 0 0-1.2.5l-1.4-1-1.1 1.1 1 1.4a5.8 5.8 0 0 0-.5 1.2L1.6 7.2v1.6l1.7.3c.1.4.3.8.5 1.2l-1 1.4 1.1 1.1 1.4-1c.4.2.8.4 1.2.5l.3 1.7h1.6l.3-1.7c.4-.1.8-.3 1.2-.5l1.4 1 1.1-1.1-1-1.4c.2-.4.4-.8.5-1.2l1.7-.3Z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg></button>' +
      '<button class="algo-reset" id="algoReset" type="button" title="回到初始代码">重置</button>' +
      '<div class="algo-action" id="algoAction">' +
      '<button class="algo-run" id="algoRun" type="button" title="运行（Ctrl+Enter）">运行</button>' +
      "</div>" +
      '<button class="algo-collapse algo-full" id="algoFull" type="button" aria-pressed="false" title="全屏代码">' +
      '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M6 2H2v4M10 2h4v4M2 10v4h4M14 10v4h-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<button class="algo-collapse" id="algoCodeToggle" type="button" aria-expanded="true" title="收起代码"><span class="algo-chev">▾</span></button>' +
      "</div></div>" +
      '<div class="algo-editor" id="algoEditor"></div>' +
      '<div class="algo-hsplit" id="algoHSplit" role="separator" aria-orientation="horizontal" title="拖动调整代码与测试面板高度"></div>' +
      '<div class="algo-console" id="algoConsole">' +
      '<div class="algo-console-tabs" role="tablist">' +
      '<button class="algo-ctab on" id="algoTabCases" type="button" role="tab" aria-selected="true">测试用例</button>' +
      '<button class="algo-ctab" id="algoTabResult" type="button" role="tab" aria-selected="false">测试结果</button>' +
      '<span class="algo-console-tools">' +
      '<button class="algo-collapse algo-full" id="algoConsoleFull" type="button" aria-pressed="false" title="全屏测试面板">' +
      '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M6 2H2v4M10 2h4v4M2 10v4h4M14 10v4h-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<button class="algo-collapse" id="algoConsoleToggle" type="button" aria-expanded="true" title="收起测试面板"><span class="algo-chev">▾</span></button>' +
      "</span></div>" +
      '<div class="algo-console-body" id="algoConsoleBody">' +
      '<div class="algo-pane on" id="algoCasesPane">' + casesHtml(problem) + "</div>" +
      '<div class="algo-pane" id="algoResultPane"><div class="algo-result" id="algoResult"></div></div>' +
      "</div></div></section></div>";

    var resultBox = $("#algoResult"), status = $("#algoStatus");
    var runBtn = $("#algoRun"), resetBtn = $("#algoReset");
    var actionWrap = $("#algoAction");
    var tabCases = $("#algoTabCases"), tabResult = $("#algoTabResult");
    var paneCases = $("#algoCasesPane"), paneResult = $("#algoResultPane");
    var langWrap = $(".algo-lang-wrap"), langBtn = $("#algoLangBtn"), langMenu = $("#algoLangMenu");
    var ed = null;

    function mountEditor(value) {
      var host = $("#algoEditor");
      host.innerHTML = "";
      ed = ED.create(host, {
        lang: currentLang.editor,
        value: value,
        onChange: function (v) {
          saveDraft(id, currentLang.key, v);
          if (status && !status.classList.contains("busy")) status.textContent = "";
          /* 代码一动，上次运行的 ✓ / ✗ 就过期了，先摘掉，免得冒充这次的结果 */
          var rt = $("#algoTabResult");
          if (rt) rt.removeAttribute("data-state");
        },
        onKey: function (ev) {
          if (!(ev.ctrlKey || ev.metaKey)) return false;
          if (ev.key === "Enter") {
            ev.preventDefault();
            if (ev.shiftKey) doSubmit(); else doRun();
            return true;
          }
          return false;
        }
      });
      applyCodeStyle(host, codeFs, codeTheme);
    }

    /* 底部两个页签：只切换显示，结果节点一直留在 DOM 里（测试与「回看」都读它） */
    function showTab(which) {
      var res = which === "result";
      tabCases.classList.toggle("on", !res);
      tabResult.classList.toggle("on", res);
      tabCases.setAttribute("aria-selected", res ? "false" : "true");
      tabResult.setAttribute("aria-selected", res ? "true" : "false");
      paneCases.classList.toggle("on", !res);
      paneResult.classList.toggle("on", res);
    }
    tabCases.onclick = function () { showTab("cases"); };
    tabResult.onclick = function () { showTab("result"); };

    mountEditor(initial);
    bindCases(problem);

    function syncLangUi() {
      langBtn.innerHTML = esc(currentLang.label) + ' <span class="algo-chev">▾</span>';
      $$(".algo-lang-option", langMenu).forEach(function (b) {
        var on = b.dataset.lang === currentLang.key;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
    }
    function openLang() {
      langMenu.classList.remove("hidden");
      if (langMenu.parentNode !== doc.body) doc.body.appendChild(langMenu);
      langMenu.classList.add("algo-lang-portal");
      var r = langBtn.getBoundingClientRect();
      var vw = root.innerWidth || 1024, vh = root.innerHeight || 768;
      var w = langMenu.offsetWidth || 168;
      var h = langMenu.offsetHeight || 0;
      var left = Math.max(8, Math.min(r.left, vw - w - 8));
      var top = r.bottom + 6;
      if (h && top + h > vh - 8) top = Math.max(8, r.top - h - 6);
      langMenu.style.position = "fixed";
      langMenu.style.left = left + "px";
      langMenu.style.top = top + "px";
      langMenu.style.zIndex = "1200";
      langBtn.setAttribute("aria-expanded", "true");
    }
    function closeLang() {
      langMenu.classList.add("hidden");
      langBtn.setAttribute("aria-expanded", "false");
      langMenu.classList.remove("algo-lang-portal");
      langMenu.style.position = "";
      langMenu.style.left = "";
      langMenu.style.top = "";
      langMenu.style.zIndex = "";
      if (langWrap && langMenu.parentNode !== langWrap) langWrap.appendChild(langMenu);
    }
    langBtn.onclick = function (e) {
      e.stopPropagation();
      if (langMenu.classList.contains("hidden")) openLang(); else closeLang();
    };
    langMenu.onclick = function (e) { e.stopPropagation(); };
    $$(".algo-lang-option", langMenu).forEach(function (b) {
      b.onclick = function (e) {
        e.stopPropagation();
        var key = b.dataset.lang;
        if (key === currentLang.key) { closeLang(); return; }
        if (ed) saveDraft(id, currentLang.key, ed.getValue());
        currentLang = langByKey(key);
        write(K_LANG, currentLang.key);
        closeLang();
        var d = draftOf(id, currentLang.key);
        var src = cleanStarter(d !== null ? d : (currentLang.key === "cpp" ? JUDGE.cppStarter(problem) : JUDGE.starterOf(currentLang.key, problem)));
        mountEditor(src);
        syncLangUi();
        var cbox = $("#algoComplexity");
        if (cbox) cbox.innerHTML = complexityInner(problem, currentLang.key);
        var spane = $('#algoDescBody [data-pane="solution"]');
        if (spane && !spane.hidden) spane.innerHTML = solutionHtml(problem, currentLang.key);
      };
    });

    runBtn.onclick = function () { doRun(); };

    function bindCollapse(btn, target, cls) {
      if (!btn || !target) return;
      btn.onclick = function () {
        var collapsed = target.classList.toggle(cls);
        btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
        btn.title = collapsed ? "展开" : "收起";
      };
    }
    var problemEl = $("#algoProblem"), workspaceEl = $("#algoWorkspace");
    /* 题面收起：整块滑出屏幕，右栏补满。两个入口共用这一个状态函数 ——
       收起在题面右上角（descBtn），展开在代码栏顶栏（descShow），
       否则题面一滑走，那颗按钮也跟着走，就再也拉不回来了。 */
    var descEl = $("#algoDesc"), descBtn = $("#algoDescToggle"), descShow = $("#algoDescShow");
    function setDescOff(off) {
      if (!problemEl || !descEl) return;
      /* 只让列宽这一件事在动：题面不再做位移 / 淡出，也不钉像素宽（那样要跟
         「被右栏盖住」抢绘制顺序），收放就是一次干净的裁剪，中间没有重影也不抖。 */
      problemEl.classList.toggle("desc-off", off);
      descEl.setAttribute("aria-hidden", off ? "true" : "false");
      if (descBtn) {
        descBtn.setAttribute("aria-expanded", off ? "false" : "true");
        descBtn.title = off ? "展开题目描述" : "收起题目描述";
        var chev = descBtn.querySelector(".algo-chev");
        if (chev) chev.style.transform = off ? "rotate(-90deg)" : "";
      }
      if (descShow) {
        descShow.hidden = !off;
        descShow.setAttribute("aria-expanded", off ? "true" : "false");
      }
    }
    if (descBtn) descBtn.onclick = function () { setDescOff(!problemEl.classList.contains("desc-off")); };
    if (descShow) descShow.onclick = function () { setDescOff(false); switchDescTab("desc"); };

    /* 题面那栏的三个页签：题目描述 / 题解 / 运行记录。题解与运行记录现点现画，
       语言一换、提交一次，再点开就是新的。 */
    function renderDescTab(key) {
      if (key === "solution") {
        var sp = $('#algoDescBody [data-pane="solution"]');
        if (sp) sp.innerHTML = solutionHtml(problem, currentLang.key);
      } else if (key === "submits") {
        var bp = $('#algoDescBody [data-pane="submits"]');
        if (bp) renderSubmitsPane(bp, problem);
      }
    }
    function switchDescTab(key) {
      $$(".algo-dtab", descEl).forEach(function (b) {
        var on = b.dataset.dtab === key;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      $$(".algo-dtab-pane", $("#algoDescBody")).forEach(function (pane) {
        pane.hidden = pane.dataset.pane !== key;
      });
      renderDescTab(key);
      var sc = $("#algoDescBody");
      if (sc) sc.scrollTop = 0;
    }
    $$(".algo-dtab", descEl).forEach(function (b) {
      b.onclick = function () { switchDescTab(b.dataset.dtab); };
    });
    bindCollapse($("#algoCodeToggle"), $("#algoWorkspace"), "code-collapsed");
    bindCollapse($("#algoConsoleToggle"), $("#algoConsole"), "collapsed");
    function bindFull(btn, target, cls, label) {
      if (!btn || !target) return;
      btn.onclick = function () {
        var on = target.classList.toggle(cls);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        btn.title = (on ? "退出全屏" : "全屏") + label;
      };
    }
    bindFull($("#algoFull"), problemEl, "code-full", "代码");
    /* 测试面板全屏：面板若正收起着，先替你展开 ——
       否则「全屏」只剩一条页签，还得再点一次小箭头才看得到结果。 */
    (function bindConsoleFull() {
      var btn = $("#algoConsoleFull"), cons = $("#algoConsole");
      if (!btn || !workspaceEl || !cons) return;
      btn.onclick = function () {
        var on = workspaceEl.classList.toggle("console-full");
        if (on && cons.classList.contains("collapsed")) {
          cons.classList.remove("collapsed");
          var t = $("#algoConsoleToggle");
          if (t) { t.setAttribute("aria-expanded", "true"); t.title = "收起测试面板"; }
        }
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        btn.title = on ? "退出全屏测试面板" : "全屏测试面板";
        if (ed) setTimeout(function () { try { ed.refresh(); } catch (e) { } }, 60);
      };
    })();

    /* 拖分栏：左题面 / 右代码的比例，代码 / 测试面板的高度 */
    function bindSplitter(el, axis) {
      if (!el) return;
      el.addEventListener("pointerdown", function (ev) {
        if (ev.button !== 0) return;
        ev.preventDefault();
        var rect = axis === "x" ? problemEl.getBoundingClientRect() : workspaceEl.getBoundingClientRect();
        function move(e2) {
          if (axis === "x") {
            var pct = ((e2.clientX - rect.left) / rect.width) * 100;
            pct = Math.max(28, Math.min(72, pct));
            problemEl.style.setProperty("--algo-desc-w", pct + "%");
          } else {
            var h = rect.bottom - e2.clientY;
            h = Math.max(120, Math.min(rect.height * 0.72, h));
            workspaceEl.style.setProperty("--algo-console-h", h + "px");
          }
        }
        function up() {
          document.removeEventListener("pointermove", move);
          document.removeEventListener("pointerup", up);
          document.removeEventListener("pointercancel", up);
          document.body.classList.remove("algo-resizing-x", "algo-resizing-y");
        }
        document.body.classList.add(axis === "x" ? "algo-resizing-x" : "algo-resizing-y");
        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", up);
        document.addEventListener("pointercancel", up);
      });
    }
    bindSplitter($("#algoVSplit"), "x");
    bindSplitter($("#algoHSplit"), "y");

    function onDocClick(e) {
      if (!doc.body.contains(actionWrap)) { doc.removeEventListener("click", onDocClick); return; }
      if (!langWrap.contains(e.target)) closeLang();
    }
    doc.addEventListener("click", onDocClick);

    function busy(on, label) {
      runBtn.disabled = on;
      resetBtn.disabled = on;
      status.classList.toggle("busy", on);
      if (on) status.textContent = label;
    }
    function after(work, label) {
      busy(true, label);
      setTimeout(function () {
        try { work(); }
        catch (e) {
          resultBox.innerHTML = '<div class="algo-err">判分器出错：' + esc(e && e.message || e) + "</div>";
          status.textContent = "判分器出错";
        }
        finally { busy(false); }
      }, 30);
    }
    function codeNow() {
      var v = ed.getValue();
      if (!String(v).trim()) { toast("先写点代码再运行"); return ""; }
      return v;
    }
    function doRun() {
      if (currentLang.key === "cpp") { runCpp(false); return; }
      if (currentLang.key === "js" || currentLang.key === "ts") { runJsLike(false); return; }
      runPy3(false);
    }
    function doSubmit() {
      if (currentLang.key === "cpp") { runCpp(true); return; }
      if (currentLang.key === "js" || currentLang.key === "ts") { runJsLike(true); return; }
      runPy3(true);
    }
    /* ---------------- JavaScript / TypeScript：浏览器原生跑 ----------------
       JS 直接执行；TS 先擦类型（ts-strip.js）再按 JS 执行。 */
    function runJsLike(all) {
      var src = codeNow();
      if (!src) return;
      showTab("result");
      var isTs = currentLang.key === "ts";
      after(function () {
        var r = isTs ? JUDGE.tsRun(problem, src, all ? {} : { samplesOnly: true })
          : JUDGE.jsRun(problem, src, all ? {} : { samplesOnly: true });
        renderResult(resultBox, problem, r, all ? "submit" : "run");
        recordRun(problem, currentLang.key, r, src);
        refreshSubmitsPane(problem);
        if (all && r.passed) {
          markPassed(problem, r);
          $("#algoPassedTag").hidden = false;
          status.textContent = "提交通过 · " + r.passedCount + "/" + r.total + " · " + r.ms + " ms";
          toast("通过：第 " + problem.no + " 题 · 用时 " + r.ms + " ms");
        } else {
          status.textContent = (r.fatal ? "运行出错" : ((all ? "提交完成" : (r.passed ? "样例全过" : "运行完成")) + " · " + r.ms + " ms"));
        }
      }, all ? "正在跑全部用例…" : "正在跑样例…");
    }
    /* ---------------- Python 3：站内轻量沙箱（纯前端，离线可判） ----------------
       没有本机小助手了：站点要能静态托管，所有执行都在浏览器里。 */
    function runPy3(all) {
      var src = codeNow();
      if (!src) return;
      runPy3Builtin(all, src);
    }
    /* ---------------- C++：站内解释执行（与 Python 完全对称，不再需要本机 g++） ----------------
       浏览器里没有编译器，也不起任何本机进程 —— cpp-sim.js 直接在站内把读者的函数跑起来。
       判分器（algo-judge.cppRun）负责拼用例、深比较、算用时。 */
    function runCpp(all) {
      var src = codeNow();
      if (!src) return;
      showTab("result");
      after(function () {
        var r = JUDGE.cppRun(problem, src, all ? {} : { samplesOnly: true });
        renderResult(resultBox, problem, r, all ? "submit" : "run");
        recordRun(problem, currentLang.key, r, src);
        refreshSubmitsPane(problem);
        if (all && r.passed) {
          markPassed(problem, r);
          $("#algoPassedTag").hidden = false;
          status.textContent = "提交通过 · " + r.passedCount + "/" + r.total + " · " + r.ms + " ms";
          toast("通过：第 " + problem.no + " 题 · 用时 " + r.ms + " ms");
        } else {
          status.textContent = (r.fatal ? "运行出错" : ((all ? "提交完成" : (r.passed ? "样例全过" : "运行完成")) + " · " + r.ms + " ms"));
        }
      }, all ? "正在跑全部用例…" : "正在跑样例…");
    }

    function runPy3Builtin(all, src) {
      showTab("result");
      after(function () {
        var r = JUDGE.run(problem, src, all ? {} : { samplesOnly: true });
        renderResult(resultBox, problem, r, all ? "submit" : "run");
        recordRun(problem, currentLang.key, r, src);
        refreshSubmitsPane(problem);
        if (all && r.passed) {
          markPassed(problem, r);
          $("#algoPassedTag").hidden = false;
          status.textContent = "提交通过 · " + r.passedCount + "/" + r.total + " · " + r.ms + " ms";
          toast("通过：第 " + problem.no + " 题 · 用时 " + r.ms + " ms");
        } else {
          status.textContent = (r.fatal ? "运行出错" : ((all ? "提交完成" : (r.passed ? "样例全过" : "运行完成")) + " · " + r.ms + " ms（轻量沙箱）"));
        }
      }, all ? "正在跑全部用例…" : "正在跑样例…");
    }

    function openResetConfirm() {
      var mask = doc.createElement("div");
      mask.className = "mask";
      mask.innerHTML = '<div class="card algo-confirm">' +
        "<h3>重置代码？</h3>" +
        "<p>当前编辑内容会被替换成这道题的初始代码，操作不能撤销。</p>" +
        '<div class="algo-confirm-ops">' +
        '<button class="btn btn-ghost btn-sm" id="algoResetNo" type="button">取消</button>' +
        '<button class="btn btn-primary btn-sm" id="algoResetYes" type="button">重置</button>' +
        "</div></div>";
      doc.body.appendChild(mask);
      function close() { mask.remove(); }
      $("#algoResetNo", mask).onclick = close;
      $("#algoResetYes", mask).onclick = function () {
        var resetSrc = cleanStarter(currentLang.key === "cpp" ? JUDGE.cppStarter(problem) : JUDGE.starterOf(currentLang.key, problem));
        ed.setValue(resetSrc);
        saveDraft(id, currentLang.key, resetSrc);
        close();
      };
      mask.onclick = function (e) { if (e.target === mask) close(); };
    }
    resetBtn.onclick = openResetConfirm;

    /* 重置左边的小齿轮：和通用设置同一张卡，但只留代码字号与三种高光 */
    function openCodeSettings() {
      var mask = doc.createElement("div");
      mask.className = "mask";
      mask.innerHTML = '<div class="card set-pop algo-code-set">' +
        '<div class="set-head"><h3>代码设置</h3>' +
        '<button class="btn btn-ghost btn-sm" id="codeSetClose" type="button">关闭</button></div>' +
        '<div class="set-body">' +
        /* 字号跟通用设置同一套控件：左标题、右一个能填数字的方框 + 弱色 px。
           值仍然存在 miao_code_fs 这一格里，跟整站的 miao_fs 不共享 ——
           整站字号放大到 40 也不该把代码挤成一团，反过来也一样。 */
        '<div class="set-row">' +
        '<span class="set-row-k">代码字号</span>' +
        '<span class="set-row-v">' +
        '<input class="fs-num" id="codeFsNum" type="number" inputmode="numeric" step="1" min="12" max="30" value="' +
        codeFs + '" aria-label="代码字号"><span class="fs-unit">px</span></span>' +
        "</div>" +
        '<div class="set-label">代码高光</div>' +
        '<div class="code-theme-opts">' +
        Object.keys(CODE_THEMES).map(function (k) {
          var p = CODE_THEMES[k].vars;
          return '<button class="code-theme-opt' + (k === codeTheme ? " on" : "") + '" data-code-theme="' + k + '" type="button">' +
            '<b>' + esc(CODE_THEMES[k].label) + "</b>" +
            '<span class="code-theme-dots" aria-hidden="true">' +
            '<i style="background:' + p["--ide-key"] + '"></i>' +
            '<i style="background:' + p["--ide-str"] + '"></i>' +
            '<i style="background:' + p["--ide-call"] + '"></i></span></button>';
        }).join("") +
        "</div></div></div>";
      doc.body.appendChild(mask);
      function close() {
        mask.remove();
        doc.removeEventListener("keydown", onKey);
      }
      function onKey(e) { if (e.key === "Escape") close(); }
      doc.addEventListener("keydown", onKey);
      $("#codeSetClose", mask).onclick = close;
      mask.onclick = function (e) { if (e.target === mask) close(); };
      /* 字号方框：范围里写多少就是多少；失焦 / 回车时把格子里的字规范化。
         12–30 是编辑器的夹取范围（code-editor.js 的 FS_MIN / FS_MAX），超界不生效。 */
      var num = $("#codeFsNum", mask);
      function commitFs(v) {
        codeFs = normCodeFs(v);
        num.value = codeFs;
        write(K_CODE_FS, codeFs);
        applyCodeStyle($("#algoEditor"), codeFs, codeTheme);
      }
      num.oninput = function () {
        var v = parseInt(num.value, 10);
        if (isFinite(v) && v >= 12 && v <= 30) {
          codeFs = v;
          write(K_CODE_FS, codeFs);
          applyCodeStyle($("#algoEditor"), codeFs, codeTheme);
        }
      };
      num.onchange = function () { commitFs(num.value); };   /* 回车 / 失焦都会先走 change，出界的在这里夹回来 */
      num.onblur = function () { commitFs(num.value); };
      num.onkeydown = function (e) { if (e.key === "Enter") num.blur(); };
      $$(".code-theme-opt", mask).forEach(function (b) {
        b.onclick = function () {
          codeTheme = normCodeTheme(b.dataset.codeTheme);
          write(K_CODE_THEME, codeTheme);
          applyCodeStyle($("#algoEditor"), codeFs, codeTheme);
          $$(".code-theme-opt", mask).forEach(function (x) { x.classList.toggle("on", x === b); });
        };
      });
    }
    var gearBtn = $("#algoGear");
    if (gearBtn) gearBtn.onclick = openCodeSettings;

    setTimeout(function () {
      try { ed.focus(); } catch (e) { }
    }, 30);
    window.scrollTo(0, 0);
  }

  root.MIAO_ALGO_UI = { vProblem: vProblem };
  if (typeof module === "object" && module.exports) module.exports = root.MIAO_ALGO_UI;
})(typeof window !== "undefined" ? window : globalThis);
