/**
 * 喵站 · 纯静态站 E2E（jsdom + 本地静态服务器）
 *
 * 站点没有后端了：正文与题库从 assets/data/ 直接进页面，收藏 / 进度 / 成绩落 localStorage。
 * 这套测试做三件事：
 *   1. 真起一台只发文件的静态服务器（dev/tests/static-server.js，零依赖），jsdom 从 HTTP 加载页面；
 *   2. 走一遍读者的真实路径：首页 → 分类 → 详情 → 阅读 → 考试 → 交卷 → 收藏 → 页脚投稿入口；
 *   3. 反向断言：页面不许再发出任何 /api 请求，也不许再有登录注册入口。
 * 跑法：node dev/tests/ui-e2e.js（或 bash dev/tests/run.sh 一起跑）
 */
const { JSDOM } = require("jsdom");
const fs = require("fs");
const path = require("path");
const { start } = require("./static-server.js");

const DEV = path.resolve(__dirname, "..");
const PORT = Number(process.env.MIAO_TEST_PORT || 8793);
const BASE = "http://127.0.0.1:" + PORT + "/";
/* 布局类的回归（行号列折行、长文字撑破卡片）在 jsdom 里量不到像素，只能直接盯住 CSS 源码里的规则 */
const CSS_TEXT = fs.readFileSync(path.join(DEV, "frontend/assets/css/style.css"), "utf8");

const results = [];
function ok(name, cond, extra) {
  results.push((cond ? "PASS" : "FAIL") + " | " + name + (extra != null && extra !== "" ? "  → " + extra : ""));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let W = null;                                   // jsdom window，所有选择器默认在它身上找
const winOf = (a, b) => (a && a.document) ? a : ((b && b.document) ? b : W);
const selOf = (a, b) => (a && a.document) ? b : a;
const txt = (a, b) => { const el = winOf(a, b).document.querySelector(selOf(a, b)); return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; };
const $ = (a, b) => winOf(a, b).document.querySelector(selOf(a, b));
const $$ = (a, b) => Array.from(winOf(a, b).document.querySelectorAll(selOf(a, b)));
const click = (el, w) => { if (!el) return; const t = w || W; el.dispatchEvent(new t.MouseEvent("click", { bubbles: true })); };
const type = (el, v, w) => { const t = (w) || W; if (!el) return; el.value = v; el.dispatchEvent(new t.Event("input", { bubbles: true })); };
/* 编辑器换成 Monaco 了：测试通过适配层读写缓冲区，不再捏一个 textarea 往里塞字 */
const edOf = (w) => { const t = w || W; const a = t.MIAO_EDITOR && t.MIAO_EDITOR.instances; return a && a.length ? a[a.length - 1] : null; };
const edValue = (w) => { const e = edOf(w); return e ? String(e.getValue()) : ""; };
const setEd = (v, w) => { const e = edOf(w); if (e) e.setValue(v); };

let server = null;

/* 静态服务器替我记每一笔请求：按需加载到底有没有生效，只看这个清单，不看代码注释 */
const reqLog = [];

(async () => {
  server = await start(PORT, (u) => reqLog.push(String(u).split("?")[0]));

  /* 静态站上任何一次 /api 请求都是「后端没删干净」的证据 */
  const apiCalls = [];
  const html = fs.readFileSync(path.join(DEV, "frontend", "index.html"), "utf8");
  const vcErrors = [];
  const dom = new JSDOM(html, {
    url: BASE,
    runScripts: "dangerously",
    resources: "usable",
    pretendToBeVisual: true,
    beforeParse(window) {
      /* jsdom 跑不了 3.8 MB 的 Monaco；编辑器脚本改走同形替身，验的是适配层与页面接线 */
      window.__MIAO_TEST__ = true;
      const real = window.fetch ? window.fetch.bind(window) : null;
      window.fetch = function (input, init) {
        const u = typeof input === "string" ? input : ((input && input.url) || "");
        if (/\/api\//.test(u)) apiCalls.push(u);
        return real ? real(u, init) : Promise.reject(new Error("这个环境没有 fetch"));
      };
      window.addEventListener("error", (e) => vcErrors.push(String(e.message)));
    }
  });
  W = dom.window;
  await sleep(2500);
  /* 首屏拉到的脚本，此刻就定终身了 */
  const shellJs = reqLog.filter((u) => u.endsWith(".js"));

  /* ---------- 1. 首页与数据源 ---------- */
  ok("页面加载：本地数据层就绪", W.MIAO_BE && W.MIAO_BE.ready === true && !W.MIAO_BE.error,
    W.MIAO_BE && W.MIAO_BE.error && W.MIAO_BE.error.message);
  /* 第一次进来（本机没存过 miao_catOpen）：分类默认不展开 */
  ok("左上角招牌是 MiaoStation",
    txt(".logo") === "MiaoStation", txt(".logo"));
  ok("第一次进入首页：分类默认收起（按钮写「展开分类」，分类行隐藏）",
    !!$("#catBody") && $("#catBody").classList.contains("hidden") &&
    txt("#catToggle") === "展开分类" && !W.localStorage.getItem("miao_catOpen"),
    txt("#catToggle"));
  ok("教程卡片来自静态数据文件", $$(".t-card").length >= 2, "卡片 " + $$(".t-card").length);
  ok("卡片不再摆编造的「人在学」", !/人在学/.test(txt("#app")), txt(".t-meta"));
  /* 元信息行：他实测到这一行要塞 261~350px 而格子只有 221px，被压成上下堆叠。
     像素在 jsdom 里量不到，所以一半盯 DOM 结构、一半盯 CSS 源码规则。 */
  {
    var metas = $$(".t-card .t-meta");
    var shaped = metas.every((m) => m.querySelectorAll(".m-item").length >= 2 && m.querySelectorAll(".diff").length === 1);
    ok("每张卡片的元信息 = 1 个 .diff + ≥2 个 .m-item（不是散 span 拼的）", shaped,
      metas.length + " 张，首个：" + (metas[0] ? metas[0].querySelectorAll(".m-item").length + " 项" : "无"));
    /* 卡片行不摆作者：最窄格子 221px，而「Microsoft 原文 · 喵站译」独占 213px，
       省略到底只剩「Mi…」—— 摆了个读不出东西的位置。全名在教程页顶与侧栏都有。 */
    ok("卡片元信息里没有作者名（213px 的作者塞不进 221px 的格子）",
      !$$(".t-card .t-meta").some((m) => /Microsoft|喵站官方/.test(m.textContent)),
      (metas[0] ? metas[0].textContent.trim() : "无"));
    ok("分隔点全部带 .m-sep，没有裸「·」span 混在里面",
      !$$(".t-card .t-meta > span").some((s) => s.textContent.trim() === "·" && !s.classList.contains("m-sep")));
    ok("元信息一行摆平：.t-meta 有 flex-wrap:nowrap 与 overflow:hidden",
      /\.t-meta\s*\{[^}]*flex-wrap:\s*nowrap/.test(CSS_TEXT) && /\.t-meta\s*\{[^}]*overflow:\s*hidden/.test(CSS_TEXT));
    ok("缩得下的项给了省略号：.t-meta .m-item 有 text-overflow:ellipsis",
      /\.t-meta \.m-item\s*\{[^}]*text-overflow:\s*ellipsis/.test(CSS_TEXT));
    ok("窄栏文字补了 min-width:0（flex 子项默认 auto，长标题会撑破容器而不是收缩）",
      /\.chap-item \.tt\s*\{[^}]*min-width: 0/.test(CSS_TEXT) &&
      /\.rt-item > span:not\(\.dot\)\s*\{[^}]*min-width: 0/.test(CSS_TEXT) &&
      /\.crumb\s*\{[^}]*text-overflow: ellipsis/.test(CSS_TEXT));
    ok("「作者名可以点」这个死件已经删掉（点了没有作者页）",
      $$(".t-card .t-author").length === 0 && !/\.t-author\s*\{[^}]*cursor:\s*pointer/.test(CSS_TEXT));
    /* 首页那张卡自己的形状与截断，是调了十几轮定下来的（封面 16:9 + 正文两行封顶、超出走省略号，
       实测 1440 宽下封面 151 / 正文 132 ≈ 1:1）。上一轮做视频页时我把它钉成 3:4、简介放到三行，
       被他抓出来了 —— 这条尺子就是防下一次「改视频改到首页」。 */
    /* 首页那张卡的形状与截断是调了十几轮定下来的：封面 16:9、正文两行封顶、超出走省略号，
       1440 宽下实测封面 151 / 正文 132 ≈ 1:1。上一轮做视频页时我把它钉成 3:4、简介放到三行，被他抓出来了
       —— 下面这四条尺子就是防下一次「改视频改到首页」。 */
    ok("首页卡不许被别摊带歪：.t-card 不钉 aspect-ratio",
      !/\.t-card\s*\{[^}]*aspect-ratio/.test(CSS_TEXT));
    ok("首页简介仍是两行封顶（超出直接省略号，不靠加高卡片塞字）",
      /\.t-body \.intro\s*\{[^}]*-webkit-line-clamp:\s*2/.test(CSS_TEXT));
    ok("首页封面仍是 16:9 那条（1440 宽下 151px，与正文 132px 差不多一比一）",
      /\.t-card \.cover\.has-img\s*\{[^}]*aspect-ratio:\s*16 \/ 9/.test(CSS_TEXT));
    ok("首页卡的类名与结构没换：还是 .t-card > .cover.has-img + .t-body",
      !!$(".t-card .cover.has-img") && !!$(".t-card .t-body .intro") && !!$(".t-card .t-meta"),
      $$(".t-card").length + " 张卡");
    ok("默认风格是 miao（原版），不是一上来就覆盖成苹果风",
      W.document.documentElement.getAttribute("data-style") === "miao",
      W.document.documentElement.getAttribute("data-style"));
    ok("教程栅格每行四个（窄屏再收）",
      /\.grid\s*\{[^}]*grid-template-columns:\s*repeat\(4,/.test(CSS_TEXT),
      txt(".grid") ? "见 CSS" : "见 CSS");
    {
      const homeTitle = $(".page-title"), homeBar = $(".filter-bar"), homeList = $("#tutList");
      const catChip = $$(".cat-row .chip").filter((a) => a.textContent.trim() !== "全部")[0];
      const catName = catChip.textContent.trim();
      click(catChip);
      await sleep(500);
      ok("首页换分类：只换 #tutList 里的教程卡，标题和筛选栏节点不动",
        $(".page-title") === homeTitle && $(".filter-bar") === homeBar && $("#tutList") === homeList &&
        /cat=/.test(W.location.hash) && $("#tutList").innerHTML.length > 0,
        catName + " ｜ " + W.location.hash);
      click($(".cat-head .chip"));
      await sleep(400);
      ok("首页不再摆「按热度 / 按最新」排序 UI",
        !$("#sortSel") && !/按热度|按最新/.test(txt(".filter-bar")), txt(".filter-bar"));
    }
    ok("mac 的筛选只留文字：chip 没有胶囊底 / 边框",
      /\[data-style="mac"\] \.chip\s*\{[^}]*background:\s*transparent/.test(CSS_TEXT) &&
      !/\[data-style="mac"\] \.chip\s*\{[^}]*border-radius:\s*var\(--radius-pill\)/.test(CSS_TEXT),
      "见 CSS");
    ok("mac 首页 / 视频 / 考试共用同一套页面标题",
      /\[data-style="mac"\] \.page-title,\s*\[data-style="mac"\] \.v-page-title\s*\{[^}]*font-size:\s*1\.6rem/.test(CSS_TEXT),
      "见 CSS");
    ok("mac 深色有星空层 + 两段闪烁动画；换页有淡入",
      !!$(".mac-stars") && /\[data-style="mac"\]\[data-theme="dark"\] \.mac-stars/.test(CSS_TEXT) &&
      /@keyframes macTwinkle/.test(CSS_TEXT) && /@keyframes macPageIn/.test(CSS_TEXT) &&
      /\[data-style="mac"\] \.rv\s*\{/.test(CSS_TEXT),
      "见 CSS");
    {
      const rvCss = CSS_TEXT.slice(CSS_TEXT.indexOf("@keyframes macReveal"), CSS_TEXT.indexOf("@keyframes macPageIn"));
      const pageCss = CSS_TEXT.slice(CSS_TEXT.indexOf("@keyframes macPageIn"), CSS_TEXT.indexOf("/* ---------- 导航"));
      ok("显现动画：淡入拉长到 .9s，上浮只在前 28% 收完；两者同时开始，不再先全亮再弹起",
        /animation:\s*macReveal\s+\.9s/.test(CSS_TEXT) &&
        /0%\s*\{[^}]*opacity:\s*0/.test(rvCss) && /28%\s*\{[^}]*translateY\(0\)/.test(rvCss) &&
        /100%\s*\{[^}]*opacity:\s*1/.test(rvCss) && !/50%/.test(rvCss),
        "rv 关键帧");
      ok("换页也是淡入与上浮同时开始：上浮 35% 收完，淡入走完 .7s",
        /0%\s*\{[^}]*opacity:\s*0/.test(pageCss) && /35%\s*\{[^}]*translateY\(0\)/.test(pageCss) &&
        /100%\s*\{[^}]*opacity:\s*1/.test(pageCss) && !/30%/.test(pageCss),
        "page 关键帧");
    }
    ok("题面收起 / 展开只让列宽这一件事在动（以前位移 + 淡出叠三段，中途有重影）",
      /@keyframes algoPanelIn/.test(CSS_TEXT) &&
      /\.algo-problem\s*\{[^}]*transition:\s*grid-template-columns/.test(CSS_TEXT) &&
      /\.algo-problem\.desc-off[^{]*\{[^}]*grid-template-columns:\s*0%/.test(CSS_TEXT) &&
      !/\.algo-problem\.desc-off \.algo-desc[^{]*\{[^}]*translateX/.test(CSS_TEXT) &&
      /\[data-style="mac"\] \.algo-workspace\.code-collapsed \.algo-editor/.test(CSS_TEXT) &&
      /\[data-style="mac"\] \.algo-console\.collapsed \.algo-console-body/.test(CSS_TEXT),
      "见 CSS");
  }
  /* ---------- 1b. Markdown 渲染层（只做层，不迁旧 .js 正文） ---------- */
  {
    const md = "## 小节标题\n\n正文 **重点**、[链接](https://example.com) 和 `x = 1`。\n\n- 第一条\n- 第二条\n\n```py\nprint('md')\n```\n\n:::tip green\n提示文字\n:::\n\n<svg viewBox='0 0 10 10'><rect width='10' height='10'/></svg>";
    const bs = W.MIAO_MD.blocks(md);
    ok("Markdown 层能解析标题 / 段落 / 列表 / 代码 / 提示 / SVG",
      bs.map((b) => b.t).join("|") === "h2|p|ul|code|tip|svg" &&
      /重点/.test(bs[1].text) && /print\('md'\)/.test(bs[3].code) &&
      bs[4].color === "green" && /<rect/.test(bs[5].code),
      bs.map((b) => b.t).join("|"));
    const ih = W.MIAO_MD.inline("**重点** [链接](https://example.com) `x = 1`");
    ok("Markdown 行内：**重点** / [链接] / `代码` 都渲染成原来的行内样式",
      /class="em"/.test(ih) && /class="art-link"/.test(ih) && /class="md-code"/.test(ih), ih);
    const withMd = W.MIAO_MD.chapter({ md: "## 新标题\n\n新正文", blocks: [{ t: "p", text: "旧正文" }] });
    const noMd = W.MIAO_MD.chapter({ blocks: [{ t: "p", text: "旧正文" }] });
    ok("标题按 # 分级：# / ## → h2，### → h3，#### → h4（原先一律压成 h2，几级标题长得一模一样）",
      W.MIAO_MD.blocks("## 二级\n### 三级\n#### 四级").map((b) => b.t).join("|") === "h2|h3|h4" &&
      W.MIAO_MD.blocks("# 一级\n###### 六级").map((b) => b.t).join("|") === "h2|h6",
      W.MIAO_MD.blocks("## 二级\n### 三级\n#### 四级").map((b) => b.t).join("|"));
    ok("章节有 md 时优先用 Markdown，没有 md 时继续用旧 .js blocks",
      withMd[0].t === "h2" && /新正文/.test(withMd[1].text) && !/旧正文/.test(JSON.stringify(withMd)) &&
      noMd[0].text === "旧正文", withMd.map((b) => b.t).join("|"));
  }
  ok("没有登录 / 注册入口", !/href="#\/login"/.test(W.document.body.innerHTML) && !$("#avBtn"));
  ok("导航里不再有「成为老师」（挪到页脚了）", !/href="#\/apply"/.test($("header").innerHTML));

  /* ---------- 2. 分类与详情 ---------- */
  W.location.hash = "#/category";
  await sleep(1000);
  /* 小类为空的大类（动手造 / 英语）在 app.js 里渲染成 chip 而不是带标题的一行，
     所以判据是「每个大类都有入口」，不是「有几行标题」 */
  {
    var bigs = Object.keys(W.MIAO_SITE.categories);
    var titled = $$(".cat-big").map((e) => e.textContent.trim());
    var chips = $$(".cat-group .chip").map((e) => e.textContent.trim());
    var gone = bigs.filter((b) => titled.indexOf(b) < 0 && chips.indexOf(b) < 0);
    ok("每个大类都有入口（行标题或 chip）", gone.length === 0,
      "标题 " + JSON.stringify(titled) + " 缺 " + JSON.stringify(gone));
  }
  ok("python 小类在列", $$(".cat-group .chip").some((e) => e.textContent.trim() === "python"));
  W.location.hash = "#/tutorial/python";
  await sleep(1200);
  ok("详情页渲染：48 章目录 + 侧栏", $$(".chap-item").length >= 45 && !!$(".side-card"), "章节 " + $$(".chap-item").length);
  /* 同一个「入门」以前在三个地方长三种样子：卡片与 hero 是 .badge 胶囊（而 .badge 还被
     考场面板的计数块共用），右侧信息卡干脆是纯文本。现在三处必须同一个 .diff。 */
  ok("难度标签在详情页三处同一个样子（都是 .diff，不再是 .badge 或纯文本）",
    $$(".tut-hero .diff").length === 1 && $$(".tut-hero .badge").length === 0 &&
    $$(".side-card .kv .diff").length === 1,
    "hero " + $$(".tut-hero .diff").length + " 个 / 侧栏 " + $$(".side-card .kv .diff").length + " 个");
  ok("教程页顶的元信息行带作者全名（卡片省掉的那一项在这里补回来）",
    /喵站官方|Microsoft/.test(txt(".tut-hero .t-meta")), txt(".tut-hero .t-meta").slice(0, 46));
  ok("详情页信息卡不再用内联 style 摆样式", !/style="[^"]*border-top:1px solid var\(--border\)/.test($(".side-card").outerHTML));
  ok("文档类教程不再挂课末考试入口（侧栏也不报考试进度）",
    !/课末考试|进入考试|再考一次/.test(txt(".side-card")) && !/课末考试/.test(txt(".tut-cols")),
    txt(".side-card").slice(0, 70));

  /* ---------- 3. 阅读页 ---------- */
  W.location.hash = "#/read/python/l01";
  await sleep(1300);
  ok("正文直接渲染，不登录也能读", $$(".article").length > 0 && txt(".article").length > 50, "正文 " + txt(".article").length + " 字");
  ok("mac 阅读页正文加宽：文章卡 1040，两侧栏收窄，正文不再挤成窄条",
    /\[data-style="mac"\] \.article\s*\{[^}]*max-width:\s*1040px/.test(CSS_TEXT) &&
    /\[data-style="mac"\] \.read-grid\s*\{[^}]*grid-template-columns:\s*230px minmax\(0, 1fr\) 190px/.test(CSS_TEXT),
    "见 CSS");
  ok("原来排了考卷的课也只剩「完成！」按钮，没有考试入口", !!$("#doneBtn") && !$(".exam-entry"));
  W.location.hash = "#/read/python/s01";
  await sleep(1200);
  ok("第 0 课同样是「完成！」按钮，没有考试入口", !!$("#doneBtn") && !$(".exam-entry"));
  const doneArticle = $(".article");
  click($("#doneBtn"));
  await sleep(900);
  ok("点完成写进本机进度（localStorage）",
    (JSON.parse(W.localStorage.getItem("miao_progress") || "{}").python || []).indexOf("s01") >= 0,
    W.localStorage.getItem("miao_progress"));
  ok("点完成只改按钮和左侧圆点，不重渲染正文（同一 .article 节点还在，不闪屏）",
    $(".article") === doneArticle && $("#doneBtn").classList.contains("btn-soft") &&
    $(".rt-item.on").classList.contains("done"), $("#doneBtn").className);

  /* 非精致：左目录切章直接换页，不出交叉虚化 */
  {
    const oldStyle = W.document.documentElement.getAttribute("data-style");
    W.document.documentElement.setAttribute("data-style", "miao");
    const miaoOther = $$(".rt-item").filter((a) => !a.classList.contains("on"))[0];
    click(miaoOther);
    await sleep(120);
    ok("非精致风格切文档：不盖交叉虚化快照，直接换页",
      !$(".route-xfade") && !W.document.body.classList.contains("route-xfade-on"),
      !!$(".route-xfade") + " / " + W.document.body.className);
    await sleep(900);

    /* 精致：左目录切章交叉虚化 */
    W.document.documentElement.setAttribute("data-style", "mac");
    const other = $$(".rt-item").filter((a) => !a.classList.contains("on"))[0];
    const oldTitle = txt(".article h1");
    click(other);
    ok("精致风格左目录切章当场盖出交叉虚化快照，并挂上 route-xfade-on",
      !!$(".route-xfade") && W.document.body.classList.contains("route-xfade-on") &&
      $(".route-xfade .article") !== null,
      !!$(".route-xfade") + " / " + W.document.body.className);
    await sleep(1000);
    ok("交叉虚化结束后：快照收掉、新章已换、这一屏不再补上浮",
      !$(".route-xfade") && !W.document.body.classList.contains("route-xfade-on") &&
      $("#app").classList.contains("xfade-static") &&
      txt(".article h1") !== oldTitle && /^#\/read\/python\//.test(W.location.hash),
      oldTitle + " → " + txt(".article h1"));
    W.document.documentElement.setAttribute("data-style", oldStyle || "miao");
    const curChapter = $(".rt-item.on");
    const curArticle = $(".article");
    click(curChapter);
    await sleep(200);
    ok("点左目录里当前这一章：不重画、不闪、不出快照",
      $(".article") === curArticle && !$(".route-xfade") && W.location.hash.indexOf("#/read/python/") === 0,
      W.location.hash);
  }

  /* ---------- 4. 课末考场已下线：入口、界面、编辑器接线全删 ---------- */
  W.location.hash = "#/read/python/l01";
  await sleep(1200);
  ok("排过考的课也只剩「完成！」，不再挂进入考试", !!$("#doneBtn") && !$(".exam-entry"), txt(".art-ops").slice(0, 40));
  W.location.hash = "#/exam/python/l01";
  await sleep(900);
  ok("课末考试路由已经下线：不再渲染整屏 IDE，也不再挂 exam-mode",
    !$("#ideRoot") && !W.document.body.classList.contains("exam-mode"), txt("#app").slice(0, 40));

  /* ---------- 5. 英语卷考场已下线：章节页仍只留「完成！」 ---------- */
  W.location.hash = "#/read/english/en-c01";
  await sleep(1000);
  ok("英语章同样只有「完成！」，没有考试入口", !!$("#doneBtn") && !$(".exam-entry"), txt(".art-ops").slice(0, 46));
  W.location.hash = "#/exam/english/en-c01";
  await sleep(800);
  ok("英语课末考场路由也不再渲染题卷", $$(".en-card-q").length === 0, $$(".en-card-q").length + " 题");

  /* ---------- 5.5 英语入门（21 课 257 词）：单词卡与 22 场考卷 ---------- */
  {
    const before = reqLog.length;
    W.location.hash = "#/tutorial/enwords";
    await sleep(1600);
    ok("英语入门详情页：22 章目录", $$(".chap-item").length === 22, "章 " + $$(".chap-item").length);
    ok("点开这门课才拉它的正文", reqLog.slice(before).some((u) => /enwords-data\.js$/.test(u)),
      reqLog.slice(before).join("，") || "没新增请求");
    const hero = $(".tut-hero .cover-img");
    ok("封面是代码画的 SVG，走站内路径", !!hero && /^\/assets\/img\/covers\/enwords\.svg$/.test(hero.getAttribute("src")),
      hero ? hero.getAttribute("src") : "没有封面图");
    ok("目录最后一课是结课总复习", /结课总复习/.test(txt("#app")), "");

    W.location.hash = "#/read/enwords/ew-l01";
    await sleep(1500);
    const cards = $$(".en-card-word");
    ok("第 1 课摆出本课的单词卡", cards.length >= 10, cards.length + " 张");
    /* 注意：这套测试的 $ 助手是 (窗口, 选择器) 的语义，$(选择器, 元素) 会退回整篇文档去查 ——
       逐元素检查必须直接 c.querySelector，否则「每张卡都齐」会变成「文档里有一张齐的」。 */
    ok("每张卡齐：单词 + 词性 + 音标 + 中文 + 短语 + 播放键",
      cards.every((c) => ["en-word-glyph", "en-word-pos", "en-ipa", "en-cn", "en-w", "en-play"]
        .every((cls) => !!c.querySelector("." + cls))), "");
    ok("每张卡的读音地址都指向这个词自己的 mp3",
      cards.every((c) => {
        const w = c.getAttribute("data-en-k").toLowerCase();   // 字块里还夹着词性，取卡片自己的键
        const src = c.querySelector(".en-play").getAttribute("data-en-src") || "";
        return src === "/assets/audio/words/" + w + ".mp3";
      }), cards.length ? cards[0].querySelector(".en-play").getAttribute("data-en-src") : "");
    ok("第一张卡是 hello /həˈləʊ/",
      /hello/.test(txt(".en-card-word .en-word-glyph")) && /hə/.test(txt(".en-card-word .en-ipa")),
      txt(".en-card-word").replace(/\s+/g, " ").slice(0, 40));
    ok("每课一张讲机制的图（音素数阶梯）", $$(".art-svg svg").length >= 1, $$(".art-svg svg").length + " 张");
    ok("课式骨架齐：目标 / 单词卡 / 读音要点 / 怎么记 / 常见坑 / 任务 / 一句话",
      ["本课目标", "单词卡", "读音要点", "怎么记", "常见坑", "任务", "本课一句话"].every((k) => txt(".article").indexOf(k) >= 0),
      txt(".article").replace(/\s+/g, " ").slice(0, 60));
    {
      const urls = Array.from(new Set($$(".en-card-word .en-play").map((b) => b.getAttribute("data-en-src"))));
      const bad = [];
      for (const u of urls) {
        try {
          const h = await fetch(BASE + u.replace(/^\//, ""), { method: "HEAD" });
          if (!h.ok) bad.push(u + "→" + h.status);
        } catch (e) { bad.push(u + "→" + e.message); }
      }
      ok("这一课每条读音都取得到", urls.length === cards.length && bad.length === 0, bad.slice(0, 3).join("，") || urls.length + " 条");
    }
    {
      const sents = $$(".en-sent");
      ok("核心句子区块：本课每句一条", sents.length >= 10, sents.length + " 句");
      ok("每句的播放键放的是整句音频（走 sents/，不是单词那条 words/）",
        sents.length > 0 && sents.every((s) => /^\/assets\/audio\/sents\/[a-z0-9]+\.mp3$/.test(
          s.querySelector(".en-play").getAttribute("data-en-src") || "")),
        sents.length ? sents[0].querySelector(".en-play").getAttribute("data-en-src") : "");
      ok("第一句的播放键念的就是屏幕上这句英文（hello, everyone）",
        sents.length > 0 && sents[0].querySelector(".en-play").getAttribute("data-say") ===
          sents[0].querySelector(".en-sent-en").textContent.trim(),
        sents.length ? sents[0].querySelector(".en-play").getAttribute("data-say") : "");
      const sbad = [];
      for (const u of Array.from(new Set(sents.map((s) => s.querySelector(".en-play").getAttribute("data-en-src"))))) {
        try {
          const h = await fetch(BASE + u.replace(/^\//, ""), { method: "HEAD" });
          if (!h.ok) sbad.push(u + "→" + h.status);
        } catch (e) { sbad.push(u + "→" + e.message); }
      }
      ok("这一课每条整句音频都取得到", sbad.length === 0, sbad.slice(0, 3).join("，") || "");
    }
    ok("单词卡不预载音频（点了才拉，页面里没有 audio 元素）",
      $$(".en-card-word audio").length === 0 && $$("article audio").length === 0,
      "audio 元素 " + $$("article audio").length + " 个");
    ok("这一课排过考也只显示「完成！」，没有考试入口", !!$("#doneBtn") && !$(".exam-entry"), txt(".art-ops").slice(0, 36));
  }
  W.location.hash = "#/exam/enwords/ew-l01";
  await sleep(800);
  ok("英语入门课末考场也已下线：路由不再渲染题卷", $$(".en-card-q").length === 0, $$(".en-card-q").length + " 题");

  /* ---------- 6. 收藏（本机） ---------- */
  W.location.hash = "#/tutorial/english";
  await sleep(1200);
  click($("#favBtn"));
  await sleep(900);
  ok("点收藏写进本机 localStorage", (JSON.parse(W.localStorage.getItem("miao_favs") || "[]")).indexOf("english") >= 0,
    W.localStorage.getItem("miao_favs"));
  ok("按钮变「已收藏」", /已收藏/.test(txt("#favBtn")), txt("#favBtn"));
  click($("#favBtn"));
  await sleep(900);
  ok("再点取消收藏", (JSON.parse(W.localStorage.getItem("miao_favs") || "[]")).indexOf("english") < 0);

  /* ---------- 7. 页脚两颗入口：各开各的弹层，不进通用设置 ---------- */
  {
    ok("页脚那两颗一直在：「加入我们」（原「成为老师」）与「赞助」，没有变成一颗「通用设置」",
      !!W.document.getElementById("joinBtn") && !!W.document.getElementById("sponsorBtn") &&
      txt("#joinBtn") === "加入我们" && txt("#sponsorBtn") === "赞助" &&
      !W.document.getElementById("toSettings"),
      $$("footer .foot-link").map((b) => b.textContent.trim()).join("，"));

    click(W.document.getElementById("sponsorBtn"));
    await sleep(600);
    const sp = W.document.getElementById("sponsorPop");
    ok("点页脚「赞助」：开的是它自己的弹层，不是通用设置面板",
      !!sp && sp.className === "mask" && !!$(".sponsor-qr img", sp) && !$(".set-pop"),
      sp ? sp.className + " ｜ " + ($(".sponsor-qr img", sp) || {}).getAttribute("src") : "没这个容器");
    click($(".fp-close", sp));
    await sleep(400);
    ok("赞助弹层关闭后容器收干净（hidden + 清空，收款码跟着不再请求）",
      W.document.getElementById("sponsorPop").className === "hidden" &&
      W.document.getElementById("sponsorPop").innerHTML === "" && !$(".mask"),
      JSON.stringify(W.document.getElementById("sponsorPop").className));

    click(W.document.getElementById("joinBtn"));
    await sleep(600);
    const jp = W.document.getElementById("joinPop");
    ok("点页脚「加入我们」：也是独立弹层，邮箱与「发邮件」都在",
      !!jp && jp.className === "mask" && /m15781851831@163\.com/.test(jp.textContent) &&
      !!$("a[href^='mailto:']", jp) && !$(".set-pop"),
      jp ? jp.textContent.replace(/\s+/g, " ").slice(0, 54) : "没这个容器");
    click($(".fp-close", jp));
    await sleep(300);
    ok("点弹层外的黑幕也能关（跟站内别的弹层一个手感）",
      W.document.getElementById("joinPop").className === "hidden" && !$(".mask"),
      JSON.stringify(W.document.getElementById("joinPop").className));

    click(W.document.getElementById("gearBtn"));
    await sleep(300);
    click(W.document.getElementById("settingsItem"));
    await sleep(600);
    ok("通用设置里那两栏照旧留着：面板七栏，外观主题排第一，同一份登记、两种入口",
      $$(".set-nav-item").map((b) => b.textContent.trim()).join("|") === "外观主题|公告|赞助|开源仓库|加入我们|学习记录|建议",
      $$(".set-nav-item").map((b) => b.textContent.trim()).join("，"));
    click(W.document.getElementById("setClose"));
    await sleep(300);
  }

  /* ---------- 7.8 首页「首页」右边四个入口 + 设置里的通用设置 ---------- */
  {
    W.location.hash = "#/";
    await sleep(900);
    const navText = txt(".nav-links");
    const opts = $$(".nav-links .nav-soon").map((a) => a.textContent.trim());
    ok("导航栏「首页」右边：视频与题库已是真页面，考试 / 幻灯片 / 终生学习还是占位入口",
      !!$("#navVideo") && !!$("#navBank") &&
      !!$('.nav-links a[href="#/bank"]') && opts.length === 3 &&
      ["考试", "幻灯片", "终生学习"].every((t) => opts.indexOf(t) >= 0) &&
      navText.indexOf("首页") < navText.indexOf("视频") &&
      navText.indexOf("视频") < navText.indexOf("题库") &&
      navText.indexOf("题库") < navText.indexOf("考试"), navText);
    ok("题库不再是「筹备中」那批（它有自己的 #/bank 路由），考试退成占位入口",
      !opts.some((t) => /题库/.test(t)) && !!$('.nav-links a[href="#/bank"]') &&
      opts.some((t) => /考试/.test(t)), opts.join("，"));
    ok("五个入口挂在「首页」旁边，不在搜索框那侧（#navRight 里只剩齿轮）",
      $$("#navRight .nav-soon").length === 0 && !!$("#navRight #gearBtn"), txt("#navRight"));
    const hash0 = W.location.hash;
    click($$(".nav-links .nav-soon")[0]);
    await sleep(350);
    ok("只挂入口、不建页面：点入口只给提示，不跳路由",
      W.location.hash === hash0 && /功能筹备中/.test(txt("#toast")), txt("#toast"));
    click(W.document.getElementById("gearBtn"));
    await sleep(350);
    const menuText = txt("#gearMenu");
    ok("齿轮里那一项就是可点的「通用设置」，原来的「公告」被它替掉（主题与整体字号仍在这一排）",
      !!W.document.getElementById("settingsItem") && !W.document.getElementById("annItem") &&
      menuText.indexOf("通用设置") >= 0 && menuText.indexOf("通用设置") < menuText.indexOf("外观主题") &&
      /整体字号/.test(menuText), menuText);
    click(W.document.getElementById("settingsItem"));
    await sleep(700);
    ok("点开就是通用设置面板，默认落在公告，公告那条内容真在里面",
      !!$(".set-pop") && /公告/.test(txt(".set-nav-item.on")) &&
      /fuka开发者/.test(txt(".set-body")) && /m15681851831@163\.com/.test(txt(".set-body")),
      txt(".set-body").replace(/\s+/g, " ").slice(0, 70));
    click(W.document.getElementById("setClose"));
    await sleep(400);
    ok("关闭按钮真把面板收掉（不是藏起来一个空壳等下次）", !$(".set-pop"), $(".set-pop") ? "还在" : "没了");
  }

  /* ---------- 7.9 分层加载的账：点开哪章拉哪章，空了才补齐 ---------- */
  {
    const short = (u) => String(u).replace(/^\/?assets\/data\//, "data/").replace(/^\/?assets\/js\//, "js/").split("/").slice(-2).join("/");
    const bytesOf = (list) => list.reduce((n, u) => {
      try { return n + fs.statSync(path.join(DEV, "frontend", String(u).replace(/^\/+/, ""))).size; } catch (e) { return n; }
    }, 0);
    const jsFrom = (mark) => reqLog.slice(mark).filter((u) => u.endsWith(".js"));

    /* ① 详情页：132 章的目录要齐，但正文一片都不要 */
    let mark = reqLog.length;
    W.location.hash = "#/tutorial/cppm";
    await sleep(1300);
    let got = jsFrom(mark);
    ok("点进 132 章那门课：只拉骨架那一份，正文分片一片都不来",
      got.length === 1 && /\/data\/cppm-data\.js$/.test(got[0]), got.map(short).join("，"));
    ok("详情页 132 章目录照样齐（章号与标题在 index.js 里，不靠正文）",
      $$(".chap-item").length === 132, "章 " + $$(".chap-item").length);

    /* ② 打开其中一课：只多它自己那一份分片 */
    mark = reqLog.length;
    W.location.hash = "#/read/cppm/m90";
    await sleep(900);
    got = jsFrom(mark);
    ok("打开第 90 课：只多拉它那一份分片 p04.js（m89–m92 在同一片）",
      got.length === 1 && /\/data\/cppm\/p04\.js$/.test(got[0]), got.map(short).join("，"));
    ok("这一章的正文真落到页面上了", !!$(".article h1") && txt(".article h1").length > 4, txt(".article h1").slice(0, 24));
    ok("从进目录到正文落地，一共只传了不到 130 KB",
      bytesOf(got) < 130 * 1024, (bytesOf(got) / 1024).toFixed(0) + " KB");

    /* ③ 这一章到位、人没别的事：空了才往后补齐，而且是渐进的（起手有 2.5 s 缓冲） */
    mark = reqLog.length;
    await sleep(7000);
    got = jsFrom(mark).filter((u) => /\/data\/cppm\/(p\d+|legacy)\.js$/.test(u));
    ok("空了就在补这本其余的分片（不止手头这一片）", got.length >= 2, got.map(short).join("，"));
    ok("补齐按就近排：接着补的是往后那一片 p05.js（m93–m96）",
      got.some((u) => /\/p05\.js$/.test(u)), got.map(short).join("，"));
    ok("补齐是渐进的，不是一把把 36 片全拉完", got.length < 36, "这几秒补了 " + got.length + " 片");

    /* ④ 读者一动就让路 */
    W.location.hash = "#/";
    await sleep(700);
    const before = reqLog.filter((u) => /\/data\/cppm\/(p\d+|legacy)\.js$/.test(u)).length;
    await sleep(3600);
    const after = reqLog.filter((u) => /\/data\/cppm\/(p\d+|legacy)\.js$/.test(u)).length;
    ok("回首页之后预取立刻收手：不再偷偷拉分片", before === after, before + " → " + after);

    /* ⑤ 占位稿只在该它出场时才拉：cppm 还欠着 26 章正文 */
    mark = reqLog.length;
    W.location.hash = "#/read/cppm/m200";
    await sleep(900);
    got = jsFrom(mark).filter((u) => /\/data\/cppm\//.test(u));
    ok("点开第 200 课只拉它那一片正文，不为这一章拖来几十份稿",
      got.length === 1 && /\/data\/cppm\/p\d+\.js$/.test(got[0]), got.map(short).join("，"));

    /* ⑥ 课末考场的加载账已随界面删除：#/exam/... 不再拉题包与判分器 */
  }

  /* ---------- 7.10 视频：列表 / 播放页 / 那三个点（下载与收藏） ---------- */
  {
    /* 清单不靠界面自证：把 videos.js 当纯数据读进来看一遍，界面上摆的必须与它逐条对得上 */
    const vsrcText = fs.readFileSync(path.join(DEV, "frontend/assets/data/videos.js"), "utf8");
    const fakeWin = {};
    new Function("window", vsrcText)(fakeWin);
    const VREG = fakeWin.MIAO_VIDEOS;
    const VCOL = (VREG.collections || [])[0] || { videos: [] };
    const VLIST = VCOL.videos || [];
    const CATS = W.MIAO_SITE.categories;
    const FLAT = Object.keys(CATS).reduce((a, k) => a.concat(CATS[k] || []), []);

    /* mp4 的时长从 mvhd 里读（这台机器没有 ffmpeg，站内也不许手填整数） */
    function mp4Dur(f) {
      const b = fs.readFileSync(f);
      let out = null;
      (function walk(off, end) {
        for (let p = off; p + 8 <= end;) {
          let size = b.readUInt32BE(p);
          const type = b.toString("ascii", p + 4, p + 8);
          if (size === 1) size = Number(b.readBigUInt64BE(p + 8));
          if (size < 8) return;
          if (type === "mvhd") {
            const ver = b[p + 8];
            const ts = b.readUInt32BE(ver === 0 ? p + 20 : p + 28);
            const du = ver === 0 ? b.readUInt32BE(p + 24) : Number(b.readBigUInt64BE(p + 32));
            out = du / ts; return;
          }
          if (/moov|trak|mdia|minf|stbl|edts/.test(type)) walk(p + 8, p + size);
          p += size;
        }
      })(0, b.length);
      return out;
    }
    /* PNG 的宽高就在 IHDR 里，封面口径（横版 3×4、约 1K 宽）就这么量，不靠肉眼 */
    function pngWH(f) { const b = fs.readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; }

    ok("视频清单不是空的，合集与条目都带 id", VLIST.length >= 1 && VLIST.every((v) => v.id && v.src),
      VCOL.title + " · " + VLIST.length + " 条");

    const badCat = [];
    (VCOL.cats || []).forEach((c) => { if (FLAT.indexOf(c) < 0) badCat.push("合集→" + c); });
    VLIST.forEach((v) => (v.cats || []).forEach((c) => { if (FLAT.indexOf(c) < 0) badCat.push(v.id + "→" + c); }));
    ok("分类不许自造：登记的 cats 全部落在首页那张 categories 表里（两边共享一套）",
      (VCOL.cats || []).length >= 1 && badCat.length === 0, badCat.join("，") || (VCOL.cats || []).join("，"));

    const missing = [], wrongCover = [], wrongDur = [], noWH = [];
    VLIST.forEach((v) => {
      const mp4 = path.join(DEV, "frontend", v.src.replace(/^\/+/, ""));
      if (!fs.existsSync(mp4)) { missing.push(v.id + " 的 mp4 不在"); return; }
      const d = mp4Dur(mp4);
      if (d == null || Math.abs(d - v.dur) > 0.15) wrongDur.push(v.id + " 登记 " + v.dur + "，mvhd 是 " + (d == null ? "?" : d.toFixed(2)));
      if (!v.w || !v.h) noWH.push(v.id);
      if (v.cover) {
        const png = path.join(DEV, "frontend", v.cover.replace(/^\/+/, ""));
        if (!fs.existsSync(png)) { missing.push(v.id + " 的封面不在"); return; }
        const [w, h] = pngWH(png);
        if (w <= h || Math.abs(w / h - 4 / 3) > 0.02 || w < 1000) wrongCover.push(v.id + " " + w + "×" + h);
      }
    });
    ok("每条视频的 mp4 都在站内可达（assets/video/ 软链接指向工程成品）", missing.length === 0, missing.join("，") || VLIST.length + " 条全在");
    ok("封面口径：横版 3×4（宽 4 高 3）、宽 ≥1000，竖的一律算不合格", wrongCover.length === 0, wrongCover.join("，") || "全部合格");
    ok("时长不是手填的：登记的秒数与 mp4 mvhd 实测差 0.15 s 以内", wrongDur.length === 0, wrongDur.join("，") || VLIST.map((v) => v.dur + "s").join("，"));
    ok("每条都登记了素材真实 w/h —— 播放器那一格的比例由它算，不写死 16:9",
      noWH.length === 0, noWH.join("，") || VLIST.map((v) => v.w + "×" + v.h).join("，"));

    /* ① 进视频页之前，这两份脚本一次都没来过 */
    ok("进「视频」之前，videos.js 与 video-ui.js 一次都没被请求",
      !reqLog.some((u) => /videos\.js$/.test(u)) && !reqLog.some((u) => /video-ui\.js$/.test(u)),
      reqLog.filter((u) => /videos\.js|video-ui\.js/.test(u)).slice(0, 2).join("，") || "干净");

    const vmark = reqLog.length;
    W.location.hash = "#/video";
    await sleep(1100);
    const vgot = reqLog.slice(vmark).filter((u) => u.endsWith(".js")).map((u) => u.split("/").pop());
    ok("点「视频」才拉那两份，而且数据在前、界面在后", vgot.join(",") === "videos.js,video-ui.js", vgot.join(","));

    /* ② 列表页 */
    ok("列表页：卡片数 = 登记条数，每张都有封面、名字、简介、右下角那三个点",
      $$(".v-card").length === VLIST.length &&
      $$(".v-card").every((c) => c.querySelector(".v-cover-img") && c.querySelector(".v-name") &&
        c.querySelector(".v-brief") && c.querySelector(".v-more")),
      "卡片 " + $$(".v-card").length + " / 登记 " + VLIST.length);
    ok("卡片上摆的名字与简介就是清单里那一份",
      $$(".v-card .v-name").map((a) => a.textContent.trim()).join("|") === VLIST.map((v) => v.name).join("|"),
      $$(".v-card .v-name").map((a) => a.textContent.trim()).join("，"));
    ok("第二行是「题目 + 时长 + 三个点」（收藏过的多一个「已收藏」），发布时间不摆在这",
      $$(".v-card .v-foot > *").every((n) => ["v-name", "v-sub", "v-faved-tag", "v-more"].indexOf(n.className) >= 0) &&
      $$(".v-card .v-foot .v-name").length === VLIST.length &&
      $$(".v-card .v-foot .v-more").length === VLIST.length &&
      !/\d{4}-\d{2}-\d{2}/.test(txt(".v-card .v-foot")),
      $$(".v-card .v-foot > *").map((n) => n.className).join("，"));
    ok("简介与题目互换了：简介在第一行（大、主文本色），题目在第二行（小、次级色）",
      $(".v-body").children[0].className === "v-brief" &&
      /\.v-brief\s*\{[^}]*font-size:\s*\.98rem[^}]*color:\s*var\(--text\)/.test(CSS_TEXT) &&
      /\.v-name\s*\{[^}]*font-size:\s*\.84rem[^}]*color:\s*var\(--text-2\)/.test(CSS_TEXT),
      $$(".v-body").map((b) => b.children[0].className).join("，"));
    ok("列表页用视频自己的标题与网格，只有分类那一栏照首页抄",
      txt(".v-page-title") === "视频" && !!$(".v-grid") && !!$(".filter-bar .cat-group .cat-head .chip") &&
      !$(".page-title") && !$("#app .grid"),
      $$(".video-page > *").map((n) => n.className || n.tagName).join("，"));
    ok("分类那一栏就是首页那张表：大类当行标题、小类当 chip，逐字对得上",
      $$(".cat-row .cat-big").map((e) => e.textContent.trim()).join("|") === Object.keys(CATS).join("|") &&
      $$(".cat-row").length === Object.keys(CATS).length,
      $$(".cat-row .cat-big").map((e) => e.textContent.trim()).join("，"));
    {
      const vTitle = $(".v-page-title"), vBar = $(".filter-bar"), vList = $("#vList");
      const chip = $$(".cat-row .chip")[0];
      if (chip) {
        const cname = chip.textContent.trim();
        click(chip);
        await sleep(500);
        ok("视频换分类：只换 #vList 里的卡片，标题与分类栏节点不动",
          $(".v-page-title") === vTitle && $(".filter-bar") === vBar && $("#vList") === vList &&
          /cat=/.test(W.location.hash) && $$(".cat-row .chip.on").some((a) => a.textContent.trim() === cname),
          cname + " ｜ " + W.location.hash);
        click($(".cat-head .chip"));
        await sleep(400);
      }
    }
    ok("卡片照信息流那版排：封面在上（横版 3×4），名字与简介在封面下面，不拿东西盖住画面",
      /\.v-cover\s*\{[^}]*aspect-ratio:\s*4 \/ 3/.test(CSS_TEXT) &&
      /\.v-body\s*\{[^}]*flex:\s*1/.test(CSS_TEXT) &&
      !/\.v-body\s*\{[^}]*position:\s*absolute/.test(CSS_TEXT) &&
      !/\.v-card\s*\{[^}]*aspect-ratio/.test(CSS_TEXT),
      $$(".v-card").map((c) => c.className).join(" ｜ "));
    ok("画面上一个覆盖层都没有：时长角标删了，时长改摆在第二行，只剩 mm:ss",
      !/\.v-dur\s*\{/.test(CSS_TEXT) && $$(".v-card .v-dur").length === 0 &&
      /^\d\d:\d\d$/.test(txt(".v-card .v-sub")), txt(".v-card .v-sub"));
    ok("只留一条成片：列表里就这一张，而且它就是那张大屏（3 列 × 2 行）",
      VLIST.length === 1 && $$(".v-card").length === 1 &&
      $$(".v-card")[0].classList.contains("v-big") &&
      /\.v-big\s*\{[^}]*grid-column:\s*span 3[^}]*grid-row:\s*span 2/.test(CSS_TEXT) &&
      /@media \(max-width: 720px\)[^}]*\.v-big\s*\{\s*grid-column:\s*span 1/.test(CSS_TEXT),
      $$(".v-card").map((c) => c.className).join(" ｜ ") + " ｜ 登记 " + VLIST.length + " 条");
    ok("片头那条真删干净了：清单里没有、站内也没有留给它的软链接",
      !VLIST.some((v) => /head/.test(v.id)) &&
      !fs.existsSync(path.join(DEV, "frontend/assets/video/devlog-01-head.mp4")) &&
      !fs.existsSync(path.join(DEV, "frontend/assets/video/covers/devlog-01-head.png")),
      VLIST.map((v) => v.id).join("，"));
    ok("「灰色的圆角方框」真删了：卡片不挂 .card，规则里没有面板底 / 描边 / 阴影 / 外圆角",
      $$(".v-card").every((c) => !c.classList.contains("card")) &&
      !/\.v-card\s*\{[^}]*(background|border:|box-shadow)/.test(CSS_TEXT) &&
      /\.v-cover\s*\{[^}]*border-radius:/.test(CSS_TEXT),
      $$(".v-card").map((c) => c.className).join(" ｜ "));
    ok("筛法全是链接不是按钮：能后退、能右键新开",
      $$(".cat-head .chip").every((a) => a.tagName === "A" && /^#\/video/.test(a.getAttribute("href"))) &&
      $$(".cat-row .chip").every((a) => /^#\/video(\?cat=|$)/.test(a.getAttribute("href"))),
      $$(".cat-head .chip").map((a) => a.textContent.trim() + "→" + a.getAttribute("href")).join("，"));

    {
      const t = txt("#app");
      const banned = ["关注", "投币", "弹幕", "广告", "评论", "播放量", "点赞"].filter((w) => t.includes(w));
      ok("列表页没有关注 / 投币 / 弹幕 / 广告 / 评论 / 播放量 / 点赞这些位子", banned.length === 0, banned.join("，") || "一个都没有");
    }

    /* ③ 那三个点：只有两项 */
    click($$(".v-card .v-more")[0]);
    await sleep(200);
    const mItems = $$(".v-menu-item").map((x) => x.textContent.trim());
    ok("三个点打开就是两项：收藏、下载至本地（没有第三项）",
      mItems.length === 2 && mItems[1] === "下载至本地" && /收藏/.test(mItems[0]), mItems.join(" ｜ "));
    click($$(".v-menu-item")[0]);
    await sleep(200);
    ok("点收藏：本机 localStorage 落了这条 id，菜单当场收掉",
      (JSON.parse(W.localStorage.getItem("miao_video_favs") || "[]")).indexOf(VLIST[0].id) >= 0 && $$(".v-menu").length === 0,
      W.localStorage.getItem("miao_video_favs"));
    ok("收藏过的卡片自己带上标记", $$(".v-card.faved").length === 1, "带标记 " + $$(".v-card.faved").length + " 张");
    ok("这一排与首页一模一样：只有「全部」与「收起分类」，收藏不是筛法、不摆在这一排",
      $$(".cat-head .chip").length === 1 && txt(".cat-head .chip") === "全部" &&
      !!$("#vCatToggle") && !/收藏/.test(txt(".cat-head")), txt(".cat-head").replace(/\s+/g, " "));
    click($$(".v-card .v-more")[0]);
    await sleep(150);
    ok("再开三个点，第一项变成「已收藏 · 取消收藏」（这一项点了真能取消）",
      /已收藏/.test($$(".v-menu-item")[0].textContent), $$(".v-menu-item")[0].textContent);
    click($$(".v-menu-item")[0]);            // 先取消，收藏的账留到后面那一步再验
    await sleep(150);
    ok("取消收藏：本机存储里就没这条了",
      (JSON.parse(W.localStorage.getItem("miao_video_favs") || "[]")).indexOf(VLIST[0].id) < 0,
      W.localStorage.getItem("miao_video_favs"));

    /* ④ 播放页：标题与简介在屏上面（字大），介绍与分类在屏下面 */
    const videoStyle = W.document.documentElement.getAttribute("data-style");
    W.document.documentElement.setAttribute("data-style", "mac");
    click($$(".v-card .v-name")[0]);
    const videoListXfade = !!$(".route-xfade");
    await sleep(1100);
    const v0 = VLIST[0];
    ok("精致风格点卡片进播放页：交叉虚化切换，路由是 #/video/<id>",
      videoListXfade && W.location.hash === "#/video/" + v0.id, W.location.hash);
    W.document.documentElement.setAttribute("data-style", videoStyle || "miao");
    ok("播放器指向站内那份素材（不是外链、也不是编的占位）",
      !!$("#vPlayer") && /\/assets\/video\//.test($("#vPlayer").getAttribute("src")), $("#vPlayer") && $("#vPlayer").getAttribute("src"));
    ok("播放器不拿封面当 poster：poster 是 3×4，塞进 16:9 的屏两边会多出两条黑边",
      !$("#vPlayer").getAttribute("poster"), $("#vPlayer").getAttribute("poster") || "没有 poster，对");
    ok("那一格的比例由登记的 w/h 现算，不是 CSS 里写死的",
      new RegExp("aspect-ratio:" + v0.w + "/" + v0.h).test($("#vPlayer").getAttribute("style") || "") &&
      !/\.v-player video\s*\{[^}]*aspect-ratio/.test(CSS_TEXT),
      $("#vPlayer").getAttribute("style"));
    ok("左上角的水印在播放器里面、写着 MiaoStation、且不吃点击",
      !!$(".v-player .v-mark") && /MiaoStation/.test(txt(".v-mark")), txt(".v-mark").replace(/\s+/g, " "));
    ok("标题就是清单里那条名字，元信息带时长 mm:ss",
      txt(".v-title-row h1") === v0.name && /\d\d:\d\d/.test(txt(".v-meta")),
      txt(".v-title-row h1") + " ｜ " + txt(".v-meta").replace(/\s+/g, " "));
    ok("读的顺序 = 标题 → 元信息 → 简介 → 播放器 → 介绍与分类",
      $$(".v-main > *").map((n) => n.className).join("|") === "v-title-row|v-meta|v-desc|v-player|v-after",
      $$(".v-main > *").map((n) => n.className).join(" ｜ "));
    ok("简介就这一条自己的，摆在屏上面，字比下面那两段大",
      $$(".v-desc p").length === 1 && $(".v-desc p").textContent.trim() === v0.brief &&
      /\.v-desc p\s*\{[^}]*font-size:\s*1\.05rem/.test(CSS_TEXT) &&
      /\.v-after p\s*\{[^}]*font-size:\s*\.93rem/.test(CSS_TEXT),
      $(".v-desc p") ? $(".v-desc p").textContent.trim().slice(0, 20) + "…" : "没有简介");
    ok("介绍与相关分类都在播放器下面",
      $$(".v-after p").length >= 1 && $$(".v-after .v-tag").length >= 1 &&
      $(".v-main").innerHTML.indexOf("v-after") > $(".v-main").innerHTML.indexOf("v-player"),
      "下面 " + $$(".v-after p").length + " 段 + " + $$(".v-after .v-tag").length + " 个分类");
    ok("下面那排分类链接按 cat= 筛，词全部来自共享那张表",
      $$(".v-after .v-tag").every((a) => /#\/video\?cat=/.test(a.getAttribute("href")) &&
        FLAT.indexOf(a.textContent.trim()) >= 0),
      $$(".v-after .v-tag").map((a) => a.textContent.trim()).join("，"));
    ok("这几段不起小标题、不画分隔线（他说不要那种标注）",
      $$(".v-main h2").length === 0 && !/v-sec/.test($(".v-main").innerHTML) && !/\.v-sec\s*\{/.test(CSS_TEXT),
      "h2 " + $$(".v-main h2").length + " 个，.v-sec " + ($(".v-main").innerHTML.match(/v-sec/g) || []).length + " 处");
    ok("右栏只剩合集：标题、第几条 / 共几条、每条一行",
      !!$(".v-col-box") && txt(".v-col-count") === "1 / " + VLIST.length && $$(".v-ep").length === VLIST.length,
      txt(".v-col-count") + " ｜ 行 " + $$(".v-ep").length);
    ok("正在播的那一行有高亮与播放标记，别的行没有",
      $$(".v-ep.on").length === 1 && !!$(".v-ep.on .v-play-bar"), "高亮 " + $$(".v-ep.on").length + " 行");
    {
      const t = txt("#app");
      const banned = ["关注", "投币", "弹幕", "广告", "评论", "播放量", "订阅合集"].filter((w) => t.includes(w));
      ok("播放页同样没有那些位子（UP 主卡、订阅按钮、弹幕框都不在）", banned.length === 0, banned.join("，") || "一个都没有");
    }

    /* ⑤ 下载至本地：http 下走 <a download>，不许留下打不开的菜单 */
    click($(".v-title-more"));
    await sleep(150);
    click($$(".v-menu-item").find((x) => /下载/.test(x.textContent)));
    await sleep(200);
    ok("下载至本地：菜单收掉、给出到位的提示，不是点了没反应",
      $$(".v-menu").length === 0 && /正在下载/.test(txt("#toast")), txt("#toast"));

    /* ⑥ 合集切集 */
    if (VLIST.length > 1) {
      const epStyle = W.document.documentElement.getAttribute("data-style");
      W.document.documentElement.setAttribute("data-style", "mac");
      click($$(".v-ep a")[1]);
      const videoXfade = !!$(".route-xfade");
      await sleep(1100);
      ok("合集里点第二条：交叉虚化切换，路由与播放器都跟着换过去",
        videoXfade && W.location.hash === "#/video/" + VLIST[1].id &&
        /devlog-01-head\.mp4/.test($("#vPlayer").getAttribute("src")),
        W.location.hash);
      W.document.documentElement.setAttribute("data-style", epStyle || "miao");
      ok("右栏的「第几条 / 共几条」跟着变", txt(".v-col-count") === "2 / " + VLIST.length, txt(".v-col-count"));
      click($$(".v-ep a")[0]);
      await sleep(1000);
    }

    /* ⑦ 分类筛选：点一下定，再点同一个取消（与首页同一个手感） */
    W.location.hash = "#/video";
    await sleep(1000);
    const allCards = $$(".v-card").length;
    const C0 = (VCOL.cats || [])[0];
    click($$(".cat-row .chip").find((a) => a.textContent.trim() === C0));
    await sleep(1000);
    ok("点一下分类就定上：链接带 cat=、那颗 chip 亮起来、卡片只剩带这个分类的条",
      W.location.hash === "#/video?cat=" + encodeURIComponent(C0) &&
      $$(".cat-row .chip.on").length === 1 && txt(".cat-row .chip.on") === C0 &&
      $$(".v-card").length === allCards,
      "「" + C0 + "」筛出 " + $$(".v-card").length + " / " + allCards + " 条 ｜ " + W.location.hash);
    click($$(".cat-row .chip.on")[0]);
    await sleep(900);
    ok("再点同一个分类就是取消，回到全部",
      W.location.hash === "#/video" && $$(".cat-row .chip.on").length === 0 && $$(".v-card").length === allCards,
      W.location.hash);
    const emptyCat = FLAT.find((c) => (VCOL.cats || []).indexOf(c) < 0);
    click($$(".cat-row .chip").find((a) => a.textContent.trim() === emptyCat));
    await sleep(900);
    ok("点一个还没成片的分类：给到位的空状态，不摆假卡",
      $$(".v-card").length === 0 && /这个分类下还没有登记成片/.test(txt("#app")),
      "「" + emptyCat + "」→ " + txt(".empty").slice(0, 24));

    /* ⑧ 收起分类：与首页共用同一个开关（miao_catOpen），一处收起两处都收起。
       先模拟「上次是展开的」，再测收起 —— 默认值（第一次进来）是收起。 */
    W.localStorage.setItem("miao_catOpen", "true");
    W.location.hash = "#/";
    await sleep(500);
    W.location.hash = "#/video";
    await sleep(900);
    click($("#vCatToggle"));
    await sleep(700);
    ok("点「收起分类」：分类那几行真收起来，按钮自己改成「展开分类」，开关写进本机",
      $("#vCatBody").classList.contains("hidden") && txt("#vCatToggle") === "展开分类" &&
      W.localStorage.getItem("miao_catOpen") === "false",
      txt("#vCatToggle") + " ｜ " + W.localStorage.getItem("miao_catOpen"));
    W.location.hash = "#/";
    await sleep(900);
    ok("首页那一栏跟着是收起状态（两边读的是同一个开关）",
      !!$("#catBody") && $("#catBody").classList.contains("hidden") && txt("#catToggle") === "展开分类",
      txt("#catToggle"));
    click(W.document.getElementById("catToggle"));
    await sleep(700);
    W.location.hash = "#/video";
    await sleep(900);
    ok("在首页展开，回视频页就是展开的",
      !$("#vCatBody").classList.contains("hidden") && txt("#vCatToggle") === "收起分类", txt("#vCatToggle"));
    W.localStorage.setItem("miao_catOpen", "true");
    W.localStorage.setItem("miao_video_favs", "[]");
  }

  /* ---------- 7.11 首页：分类栏不加「视频」那颗，小类点两下能取消 ---------- */
  {
    W.location.hash = "#/";
    await sleep(1000);
    ok("首页分类栏「全部」右边没有多出一颗「视频」（视频页自己有同一栏，共享那张表）",
      !$$(".cat-head .chip").some((a) => /#\/video/.test(a.getAttribute("href") || "")) && !$("#catVideoChip"),
      $$(".cat-head .chip").map((a) => a.textContent.trim()).join("，"));
    const py = $$(".cat-body .chip").find((a) => a.textContent.trim() === "python");
    click(py);
    await sleep(900);
    ok("首页小类点一下定上：链接带 cat=，那颗自己亮起来",
      /cat=python/.test(W.location.hash) && txt(".cat-body .chip.on") === "python", W.location.hash);
    click($$(".cat-body .chip.on")[0]);
    await sleep(900);
    ok("再点同一个就取消，回到全部（与视频页同一个手感）",
      /^#\/category$/.test(W.location.hash) && !/cat=/.test(W.location.hash) &&
      $$(".cat-body .chip.on").length === 0 && $$(".t-card").length >= 2,
      W.location.hash + " ｜ 课程 " + $$(".t-card").length + " 门");
  }

  /* ---------- 7.12 通用设置：七栏都真、进度导得出去也还得回来 ---------- */
  {
    /* 先给这台浏览器造一份已知的账，面板里的数字必须与它逐条对得上（不是界面自己编的） */
    W.localStorage.setItem("miao_progress", JSON.stringify({ python: ["l01", "l02", "l03"], git: ["git-l01"] }));
    W.localStorage.setItem("miao_favs", JSON.stringify(["python"]));
    W.localStorage.setItem("miao_video_favs", JSON.stringify(["devlog-01"]));
    W.localStorage.setItem("miao_theme", JSON.stringify("light"));
    W.localStorage.setItem("miao_style", JSON.stringify("miao"));
    W.localStorage.setItem("miao_fs", JSON.stringify(12));
    W.localStorage.setItem("miao_lang", JSON.stringify("zh"));
    W.localStorage.setItem("miao_font", JSON.stringify("system"));

    click(W.document.getElementById("gearBtn"));
    await sleep(300);
    click(W.document.getElementById("settingsItem"));
    await sleep(700);
    ok("面板七栏齐：外观主题 / 公告 / 赞助 / 开源仓库 / 加入我们 / 学习记录 / 建议",
      $$(".set-nav-item").map((b) => b.textContent.trim()).join("|") === "外观主题|公告|赞助|开源仓库|加入我们|学习记录|建议",
      $$(".set-nav-item").map((b) => b.textContent.trim()).join("，"));
    ok("左栏只写栏目名：底下那些小字说明全删了",
      $$(".set-nav-item span").length === 0 && $$(".set-nav-item b").length === 0,
      $$(".set-nav-item").map((b) => b.innerHTML).join(" ｜ ").slice(0, 60));
    ok("面板里没有任何小字描述（.muted small 一栏都不摆）",
      $$(".set-pop .muted.small").length === 0,
      $$(".set-pop .muted").map((e) => e.textContent.trim().slice(0, 18)).join(" ｜ ") || "一处都没有");

    async function goSec(k) {
      const b = $$(".set-nav-item").find((x) => x.textContent.trim() === k);
      click(b);
      await sleep(500);
      return $("#setBody");
    }

    /* 外观主题：语言 / 字体各占一行（点开是独立的一层）+ miao、mac 两套风格 + 字号方框 */
    await goSec("外观主题");
    ok("外观主题栏：语言 / 字体 / 整体字号三行 + 页面风格一组（共三组，段标题只剩一个）",
      $$(".set-group").length === 3 &&
      $$(".set-group .set-label").map((e) => e.textContent.trim()).join("|") === "页面风格",
      $$(".set-group .set-label").map((e) => e.textContent.trim()).join("，") || "没有段标题");
    ok("行式布局：左标题、右控件（语言 / 字体 / 整体字号），前两行是原生下拉、第三行是方框",
      $$(".set-row").length === 3 &&
      $$(".set-row").map((b) => b.querySelector(".set-row-k").textContent.trim()).join("|") === "语言|字体|整体字号" &&
      !!$$(".set-row")[0].querySelector("select#setLangSel") &&
      !!$$(".set-row")[1].querySelector("select#setFontSel") &&
      !!$$(".set-row")[2].querySelector("#setFsNum") &&
      $$(".set-row .set-row-go").length === 0,
      $$(".set-row").map((b) => b.textContent.replace(/\s+/g, " ").trim()).join(" ｜ "));
    ok("无边框准则：线色令牌统一置空，分区只靠底色",
      /--border:\s*transparent/.test(CSS_TEXT) && /--border-strong:\s*transparent/.test(CSS_TEXT) &&
      /--ide-line:\s*transparent/.test(CSS_TEXT) && /--nav-border:\s*transparent/.test(CSS_TEXT),
      "线色令牌 → 透明");
    ok("设置面板只有一种底色：整块共用区域，左栏与面板同色（只有选中项一个浅底）",
      /--block:\s*#/.test(CSS_TEXT) &&
      /\.set-pop \{\s*background: var\(--panel\);/.test(CSS_TEXT) &&
      /\.set-head \{\s*background: transparent;/.test(CSS_TEXT) &&
      /\.set-nav \{[^}]*background: transparent;/.test(CSS_TEXT) &&
      /\.set-group \{[^}]*background: transparent;/.test(CSS_TEXT) &&
      /\.set-body, \.set-body-block \{[^}]*background: transparent;/.test(CSS_TEXT) &&
      /\.set-nav-item\.on \{ background: var\(--block\);/.test(CSS_TEXT),
      "一种底色 · 目录不上色");
    ok("选中态也不画圈：风格卡只换底色，正文小标题的 4px 竖条换成浅底块",
      /\.skin-opt\.on \{\s*box-shadow: none;/.test(CSS_TEXT) &&
      /\.article h2 \{[^}]*border-left: 0;/.test(CSS_TEXT),
      "无描边 / 无竖条");
    ok("页面风格三张卡并排（照参考的「外观」那一组），中间不再分块",
      /\.skin-grid \{[^}]*grid-template-columns: repeat\(3/.test(CSS_TEXT) &&
      $$(".skin-opt").length === 3,
      $$(".skin-opt").map((b) => b.querySelector("b").textContent).join(" ｜ "));
    ok("下拉列表：原生 select + 自绘小三角，没有边框（无边框准则），底色用 --block",
      /\.set-select \{[^}]*appearance: none;/.test(CSS_TEXT) &&
      /\.set-select \{[^}]*border: 0;/.test(CSS_TEXT) &&
      /\.set-select \{[^}]*background: var\(--block\);/.test(CSS_TEXT) &&
      /\.set-select-wrap::after \{[^}]*transform: rotate\(45deg\);/.test(CSS_TEXT) &&
      !/\.pick-opt/.test(CSS_TEXT),
      "select + 自绘三角 / 无边框");
    ok("字号就是一个能填数字的小方框（48×30），px 用正文色（深色下近白）写在右边",
      /\.fs-num \{[^}]*width: 48px;/.test(CSS_TEXT) &&
      /\.fs-num \{[^}]*height: 30px;/.test(CSS_TEXT) &&
      (CSS_TEXT.match(/\.fs-unit \{[^}]*color: ([^;]+);/g) || []).pop()
        .indexOf("var(--text)") > 0,
      (CSS_TEXT.match(/\.fs-unit \{[^}]*color: ([^;]+);/g) || ["没找到"]).pop());
    ok("文档代码演示与考试编辑器同一套字：--code-font 首选项与编辑器 FONT_STACK 一致",
      /--code-font: "JetBrainsMono Nerd Font Mono", "JetBrainsMono NFM", "JetBrains Mono", "Fira Code"/.test(CSS_TEXT) &&
      /FONT_STACK = "'JetBrainsMono Nerd Font Mono','JetBrainsMono NFM','JetBrains Mono','Fira Code'/
        .test(fs.readFileSync(path.join(DEV, "frontend/assets/js/code-editor.js"), "utf8")),
      (CSS_TEXT.match(/--code-font: [^;]+/) || ["没有 --code-font"])[0].slice(0, 92));
    ok("正文代码块 / 行内代码 / 题面示例都挂 --code-font，并带编辑器那套连字",
      /\.code-block code,[\s\S]{0,220}font-family: var\(--code-font\)/.test(CSS_TEXT) &&
      /font-feature-settings: "calt" 1;/.test(CSS_TEXT) &&
      /\.code-head \.lang,[\s\S]{0,80}/.test(CSS_TEXT) &&
      /\.algo-example-text code \{[\s\S]{0,200}font-family: var\(--code-font\)/.test(CSS_TEXT),
      "code-block / lang / md-code / example");
    ok("--mono 没被顺手改掉：音标、词卡、按钮这些 UI 的等宽字还是原来那套",
      /--mono: "JetBrains Mono", "SFMono-Regular", Consolas, "Liberation Mono", monospace;/.test(CSS_TEXT),
      (CSS_TEXT.match(/--mono: [^;]+/) || ["没有"])[0].slice(0, 80));
    ok("精致风格不再改设置面板的尺寸：面板宽度 / 头部内边距 / 正文字号与朴素一致",
      !/\[data-style="mac"\] \.set-pop \{[^}]*width:/.test(CSS_TEXT) &&
      !/\[data-style="mac"\] \.set-head \{[^}]*padding: 20px/.test(CSS_TEXT) &&
      !/\[data-style="mac"\] \.set-body \{[^}]*padding: 26px/.test(CSS_TEXT) &&
      !/\[data-style="mac"\] \.set-head h3 \{[^}]*font-size: 1.15rem/.test(CSS_TEXT),
      "两套风格同一块面板");
    ok("字号只能填：number 框、8–48、默认 12，没有上下箭头（滑杆那套也不再回来）",
      !!$("#setFsNum") && $("#setFsNum").type === "number" &&
      $("#setFsNum").min === "8" && $("#setFsNum").max === "48" &&
      Number($("#setFsNum").value) === 12 &&
      $$(".fs-step").length === 0 && $$(".fs-arrow").length === 0 &&
      !$("#setFsRange") && !$("#setFsNow") && !$("#gearFsRange"),
      $("#setFsNum") ? $("#setFsNum").outerHTML.slice(0, 70) : "没有方框");
    ok("正文标题恢复层级：h2 / h3 / h4 各有字号，标题不再铺一块浅蓝底",
      /\.article h2 \{[^}]*font-size: 1\.5rem/.test(CSS_TEXT) &&
      /\.article h3 \{[^}]*font-size: 1\.22rem/.test(CSS_TEXT) &&
      /\.article h4 \{[^}]*font-size: 1\.06rem/.test(CSS_TEXT) &&
      /\.article h2 \{[^}]*background: none/.test(CSS_TEXT),
      "h2 1.5 / h3 1.22 / h4 1.06");
    ok("三档消耗：性能（低消耗，占位灰着）/ 朴素（中消耗）/ 精致（高消耗）",
      $$(".skin-opt").length === 3 &&
      $$(".skin-opt").map((b) => b.querySelector("b").textContent.trim()).join("|") === "性能|朴素|精致" &&
      $$(".skin-opt").map((b) => b.querySelector(".skin-copy span").textContent.trim()).join("|") === "低消耗|中消耗|高消耗" &&
      $$(".skin-opt.soon").length === 1 && $$(".skin-opt.soon")[0].dataset.skin === "perf" &&
      /即将上线/.test($$(".skin-opt.soon")[0].textContent),
      $$(".skin-opt").map((b) => b.textContent.trim().replace(/\s+/g, " ")).join(" ｜ "));
    ok("性能那张只是占位：点了不切风格，只给一句提示",
      (() => {
        const before = W.document.documentElement.getAttribute("data-style");
        click($$(".skin-opt.soon")[0]);
        return W.document.documentElement.getAttribute("data-style") === before &&
          $$(".skin-opt.soon").length === 1 && /还在做/.test(txt("#toast"));
      })(),
      txt("#toast").slice(0, 30));

    /* 语言：原生下拉列表（不再是独立弹层），四档各用自己的语言写 */
    const langSel = $("#setLangSel");
    ok("语言是下拉列表：一行一个 <select>，四档各用自己的语言写（中文 / English / 한국어 / 日本語），当前那档 selected",
      !!langSel && langSel.tagName === "SELECT" &&
      [...langSel.options].map((o) => o.textContent.trim()).join("|") === "中文|English|한국어|日本語" &&
      [...langSel.options].map((o) => o.value).join("|") === "zh|en|ko|ja" &&
      langSel.options[langSel.selectedIndex].value === "zh" &&
      [...langSel.options].every((o) => !!o.getAttribute("lang")) &&
      !$(".pick-mask") && !$(".pick-pop"),
      [...langSel.options].map((o) => o.textContent.trim()).join("，"));
    langSel.value = "en";
    langSel.dispatchEvent(new W.Event("change", { bubbles: true }));
    await sleep(700);
    ok("在下拉里选 English：不刷新页面，html lang / data-lang 换到 en，本机存 miao_lang=en，下拉显示 English",
      W.document.documentElement.getAttribute("lang") === "en" &&
      W.document.documentElement.getAttribute("data-lang") === "en" &&
      JSON.parse(W.localStorage.getItem("miao_lang") || '""') === "en" &&
      $("#setLangSel").options[$("#setLangSel").selectedIndex].textContent.trim() === "English",
      W.document.documentElement.getAttribute("lang") + " ｜ " + W.localStorage.getItem("miao_lang"));
    ok("换语言当场生效（不刷新）：左栏七栏、面板标题、关闭钮全变英文",
      $$(".set-nav-item").map((b) => b.textContent.trim()).join("|") ===
      "Appearance|Notice|Sponsor|Repository|Join us|Learning|Contact" &&
      txt(".set-head h3") === "Settings" && txt("#setClose") === "Close",
      $$(".set-nav-item").map((b) => b.textContent.trim()).join("，"));
    ok("导航五颗与搜索框也跟着换（Home / Videos / Bank / Exams / Slides / Lifelong）",
      $$(".nav-links a").slice(0, 6).map((a) => a.textContent.trim()).join("|") === "Home|Videos|Bank|Exams|Slides|Lifelong" &&
      /Search tutorials/.test($("#navSearch").getAttribute("placeholder")),
      $$(".nav-links a").slice(0, 6).map((a) => a.textContent.trim()).join(" ｜ "));
    ok("页脚两颗入口也换：Join us / Sponsor，版权那行跟着换",
      txt("#joinBtn") === "Join us" && txt("#sponsorBtn") === "Sponsor" &&
      /free forever/.test(txt("footer .container span")),
      txt("#joinBtn") + " ｜ " + txt("#sponsorBtn"));
    const langSel2 = $("#setLangSel");
    langSel2.value = "zh";
    langSel2.dispatchEvent(new W.Event("change", { bubbles: true }));
    await sleep(700);
    ok("下拉里切回中文：面板、导航、lang 属性、本机那份都回来了（不是刷新回来的）",
      W.document.documentElement.getAttribute("lang") === "zh-CN" &&
      $$(".set-nav-item").map((b) => b.textContent.trim()).join("|") === "外观主题|公告|赞助|开源仓库|加入我们|学习记录|建议" &&
      $$(".nav-links a").slice(0, 6).map((a) => a.textContent.trim()).join("|") === "首页|视频|题库|考试|幻灯片|终生学习" &&
      JSON.parse(W.localStorage.getItem("miao_lang") || '""') === "zh",
      $$(".nav-links a").slice(0, 6).map((a) => a.textContent.trim()).join(" ｜ "));

    /* 字体：同样是原生下拉，六档各自用那套字体排（控件自己不换字，option 带 font-family） */
    const fontSel = $("#setFontSel");
    ok("字体也是下拉列表：六档，option 上各带 data-font（样式表里有对应的 font-family）",
      !!fontSel && fontSel.tagName === "SELECT" &&
      [...fontSel.options].map((o) => o.textContent.trim()).join("|") === "系统默认|黑体|宋体|楷体|圆体|等宽" &&
      [...fontSel.options].map((o) => o.dataset.font).join("|") === "system|sans|serif|kai|round|mono" &&
      fontSel.options[fontSel.selectedIndex].value === "system" &&
      /\.set-select\[data-font="serif"\], option\[data-font="serif"\] \{[^}]*Songti/.test(CSS_TEXT) &&
      /\.set-select\[data-font="mono"\], option\[data-font="mono"\] \{[^}]*--mono/.test(CSS_TEXT),
      [...fontSel.options].map((o) => o.textContent.trim()).join("，"));
    fontSel.value = "serif";
    fontSel.dispatchEvent(new W.Event("change", { bubbles: true }));
    await sleep(600);
    ok("在下拉里选宋体：data-font=serif，本机存 miao_font=serif，控件自己也换成宋体（data-font 跟着走）",
      W.document.documentElement.getAttribute("data-font") === "serif" &&
      JSON.parse(W.localStorage.getItem("miao_font") || '""') === "serif" &&
      $("#setFontSel").getAttribute("data-font") === "serif" &&
      $("#setFontSel").value === "serif",
      W.document.documentElement.getAttribute("data-font") + " ｜ " + W.localStorage.getItem("miao_font"));
    const fontSel2 = $("#setFontSel");
    fontSel2.value = "system";
    fontSel2.dispatchEvent(new W.Event("change", { bubbles: true }));
    await sleep(600);
    ok("点回系统默认：data-font=system（还原成 miao / mac 各自的原字栈）",
      W.document.documentElement.getAttribute("data-font") === "system" &&
      JSON.parse(W.localStorage.getItem("miao_font") || '""') === "system",
      W.document.documentElement.getAttribute("data-font"));

    /* 字号方框：在范围里写多少就是多少，出界的夹回来，箭头 ±1 */
    const fsn = $("#setFsNum");
    fsn.value = "22";
    fsn.dispatchEvent(new W.Event("input", { bubbles: true }));
    await sleep(400);
    ok("字号方框里写 22：整站立即生效，本机存住，齿轮那一格同步",
      W.document.documentElement.style.getPropertyValue("--fs-base") === "22px" &&
      W.localStorage.getItem("miao_fs") === "22" && $("#gearFsNum").value === "22",
      W.document.documentElement.style.getPropertyValue("--fs-base") + " ｜ " + W.localStorage.getItem("miao_fs"));
    fsn.value = "99";
    fsn.dispatchEvent(new W.Event("input", { bubbles: true }));
    await sleep(200);
    ok("写出界（99）不生效，整站还停在 22px —— 不会因为一次手滑变成巨字",
      W.document.documentElement.style.getPropertyValue("--fs-base") === "22px" &&
      W.localStorage.getItem("miao_fs") === "22",
      W.document.documentElement.style.getPropertyValue("--fs-base"));
    fsn.value = "22";
    fsn.dispatchEvent(new W.Event("input", { bubbles: true }));
    await sleep(200);

    await goSec("公告");
    ok("公告标题自己一行、正文往下拉一行（不跟「喵站公告」挤在同一行）",
      !!$(".set-note-t") && $(".set-note-t").textContent.trim() === "喵站公告" &&
      /\.set-note-t\s*\{[^}]*display:\s*block/.test(CSS_TEXT),
      $(".set-note-t") ? $(".set-note-t").textContent.trim() : "没这个类");
    ok("公告不再套卡片，内容直接写成一段话",
      $$(".set-note").length === 0 && $$(".set-body p").length >= 1 &&
      /喵站公告/.test(txt(".set-body")) && /fuka开发者/.test(txt(".set-body")) &&
      /m15681851831@163\.com/.test(txt(".set-body")), txt(".set-body").replace(/\s+/g, " ").slice(0, 64));

    await goSec("赞助");
    ok("赞助这一栏就是原来页脚那个收款码，而且只有点开这一栏才创建 img",
      !!$(".sponsor-qr img") && /donate-qr\.png/.test($(".sponsor-qr img").getAttribute("src")),
      $(".sponsor-qr img") ? $(".sponsor-qr img").getAttribute("src") : "没图");

    await goSec("开源仓库");
    const gh = $(".set-line a");
    ok("开源仓库这一栏给的是真仓库地址（新窗口打开，带 noopener），短名与 site.js 一致",
      !!gh && gh.getAttribute("href") === W.MIAO_SITE.github.url &&
      gh.getAttribute("target") === "_blank" && /noopener/.test(gh.getAttribute("rel") || "") &&
      gh.textContent.trim() === W.MIAO_SITE.github.repo,
      gh ? gh.getAttribute("href") : "没有链接");
    const star = $$(".set-ops a").find((a) => /星标/.test(a.textContent));
    ok("「给个星标」不是句装饰：它指向仓库的 stargazers 页",
      !!star && /\/stargazers$/.test(star.getAttribute("href")), star ? star.getAttribute("href") : "没这颗");
    ok("复制地址那种按钮全删了（整个面板一个 copy-btn 都没有）",
      $$(".set-pop .copy-btn").length === 0, $$(".set-pop .copy-btn").length + " 个");

    await goSec("加入我们");
    ok("加入我们 = 原页脚「成为老师」那一栏：邮箱 + 一封邮件，没有多余的按钮",
      /m15781851831@163\.com/.test(txt(".mail-line")) &&
      $(".mail-line a").getAttribute("href") === "mailto:m15781851831@163.com" &&
      $$(".mail-line button").length === 0, txt(".mail-line").replace(/\s+/g, " "));

    await goSec("建议");
    ok("建议这一栏中间就一个邮箱，配那句「投稿请通过电子邮箱联系我们」",
      /投稿请通过电子邮箱联系我们/.test(txt(".set-body")) && !!$(".set-mail a") &&
      $(".set-mail a").textContent.trim() === "m15781851831@163.com" &&
      $(".set-mail a").getAttribute("href") === "mailto:m15781851831@163.com",
      txt(".set-mail"));
    ok("输入框、发送、复制那些都删干净了（站内没有留言板，也不假装能收建议）",
      !$("#setAdvice") && !$("#setAdviceSend") && !$("#setAdviceCopy") &&
      !/提交成功|已收到你的建议/.test(txt(".set-body")), "只剩邮箱");

    await goSec("学习记录");
    ok("学习记录读的是本机存着的那份，不是内存里的 state：章数、门数、收藏、视频收藏几条",
      /学过 4 章（2 门课）/.test(txt(".set-body")) && /收藏 1 门教程/.test(txt(".set-body")) &&
      /收藏 1 条视频/.test(txt(".set-body")),
      txt(".set-p").replace(/\s+/g, " ").slice(0, 70));
    ok("下面那串清单是真按课程列的（两门，按学完的章数排），不是写死的句子",
      $$(".set-list li").length === 2 && /Python/.test($$(".set-list li")[0].textContent) &&
      /3 \/ 48 章/.test($$(".set-list li")[0].textContent),
      $$(".set-list li").map((li) => li.textContent.replace(/\s+/g, " ")).join(" ｜ "));

    click(W.document.getElementById("setExport"));
    await sleep(400);
    const ta = $("#setJson");
    let snap = null;
    try { snap = JSON.parse(ta.value); } catch (e) { snap = null; }
    ok("导出：文本框里是一份合法 JSON，八个键全在（主题 / 风格 / 字号 / 语言 / 字体 / 进度 / 收藏 / 视频收藏）",
      !!snap && snap.kind === "miao-progress" && !ta.classList.contains("hidden") &&
      Object.keys(snap.data).length === 8 &&
      ["miao_theme", "miao_style", "miao_fs", "miao_lang", "miao_font",
        "miao_progress", "miao_favs", "miao_video_favs"].every((k) => k in snap.data),
      snap ? Object.keys(snap.data).join("，") : "JSON 解析不了");

    /* 导入：换一份进度进去，localStorage、内存里的 state、面板上那行数字都要跟着变 */
    const next = {
      app: "喵站", kind: "miao-progress", version: 1, at: "2026-11-06T00:00:00.000Z",
      data: {
        miao_progress: { python: ["l01", "l02", "l03", "l04", "l05"], enwords: ["ew-l01"] },
        miao_favs: ["python", "git"], miao_video_favs: [],
        miao_theme: "pink", miao_style: "mac", miao_fs: 17
      }
    };
    const inp = $("#setImport");
    const file = new W.File([JSON.stringify(next)], "miao-progress-test.json", { type: "application/json" });
    Object.defineProperty(inp, "files", { value: [file], configurable: true });
    inp.dispatchEvent(new W.Event("change", { bubbles: true }));
    await sleep(1000);
    const after = JSON.parse(W.localStorage.getItem("miao_progress") || "{}");
    ok("导入：文件里的进度真写回本机（python 5 章 + enwords 1 章）",
      (after.python || []).length === 5 && (after.enwords || []).length === 1, JSON.stringify(after));
    ok("导入后面板当场重算，不是还对着旧数字",
      /学过 6 章（2 门课）/.test(txt(".set-body")) && /收藏 2 门教程/.test(txt(".set-body")),
      txt(".set-p").replace(/\s+/g, " ").slice(0, 70));
    ok("导入也带主题、风格与字号：整站跟着换过去（state 是真读回来了）",
      W.document.documentElement.getAttribute("data-theme") === "pink" &&
      W.document.documentElement.getAttribute("data-style") === "mac" &&
      W.document.documentElement.style.getPropertyValue("--fs-base") === "17px",
      W.document.documentElement.getAttribute("data-theme") + " / " +
      W.document.documentElement.getAttribute("data-style") + " / " +
      W.document.documentElement.style.getPropertyValue("--fs-base"));

    const bad = new W.File([JSON.stringify({ kind: "别的软件", data: { miao_progress: { python: [] } } })],
      "bad.json", { type: "application/json" });
    Object.defineProperty(inp, "files", { value: [bad], configurable: true });
    inp.dispatchEvent(new W.Event("change", { bubbles: true }));
    await sleep(800);
    ok("导入不是自己家的文件：说清为什么不行，一个键都不写",
      /认不出 kind/.test(txt("#toast")) &&
      (JSON.parse(W.localStorage.getItem("miao_progress") || "{}").python || []).length === 5,
      txt("#toast"));

    {
      const dead = $$(".set-pop a").filter((a) => {
        const h = a.getAttribute("href") || "";
        return h === "" || h === "#" || h === "#/";
      });
      ok("面板里没有死链：每个 a 都指向真地方（仓库 / stargazers / mailto）",
        dead.length === 0, dead.map((a) => a.textContent.trim()).join("，") ||
        $$(".set-pop a").length + " 个链接全部有去处");
    }

    W.location.hash = "#/";
    await sleep(800);
    ok("换页时面板自己收掉：里面的数字是按当时那份数据画的，留着就是旧账",
      !$(".set-pop"), $(".set-pop") ? "还在" : "收掉了");
    W.localStorage.setItem("miao_progress", "{}");
    W.localStorage.setItem("miao_favs", "[]");
    W.localStorage.setItem("miao_video_favs", "[]");
    W.localStorage.setItem("miao_theme", '"auto"');
    W.localStorage.setItem("miao_style", '"miao"');
    W.localStorage.setItem("miao_fs", "18");
  }

  /* ---------- 7.13 题库做题页（继承来的「两数之和」）：语言 / 题解两方法 / 运行提交 / 运行记录 ----------
     「考试」页已下线，原来的题并进题库；这里直接走 #/bank/two-sum，验的还是同一套做题 / 判分界面。 */
  {
    const mark = reqLog.length;
    W.location.hash = "#/bank/two-sum";
    await sleep(2600);
    ok("做题页地址 #/bank/two-sum：题面 + 编辑器 + 返回题库都在",
      !!$(".algo-problem") && !!$("#algoEditor .monaco-editor") &&
      /两数之和/.test(txt(".algo-title-row")) && /简单/.test(txt(".algo-title-row")) &&
      /返回题库/.test(txt(".algo-back")) && W.location.hash === "#/bank/two-sum",
      txt(".algo-title-row").slice(0, 30));
    ok("做题页只拉这道题所在的那一块分片（深链接按 id 哈希直接找分片，目录页一个不拉）",
      reqLog.slice(mark).filter((u) => /data\/bank\/shard-\d+\.js$/.test(u)).length === 1 &&
      reqLog.slice(mark).filter((u) => /data\/bank\/page-\d+\.js$/.test(u)).length === 0,
      reqLog.slice(mark).filter((u) => /data\/bank/.test(u)).join("，"));
    ok("C++ 默认只摆一个万能头 + 空函数，不再塞 int main / return",
      /#include <bits\/stdc\+\+\.h>/.test(edValue(W)) &&
      (edValue(W).match(/#include/g) || []).length === 1 &&
      /using namespace std;/.test(edValue(W)) &&
      !/int main/.test(edValue(W)) && !/return 0/.test(edValue(W)),
      edValue(W).split("\n").slice(0, 3).join(" / "));
    ok("题面底部那块是 C++ 专属：时间复杂度 + 编译器说明；挑战在题面里",
      /时间复杂度：O\(n\)/.test(txt(".algo-complexity")) &&
      /极简编译器/.test(txt(".algo-complexity")) &&
      /挑战：/.test(txt(".algo-statement")),
      txt(".algo-complexity").slice(0, 40));
    click($("#algoLangBtn"));
    await sleep(250);
    const langOpts = $$(".algo-lang-option").map((b) => b.textContent.trim()).join("|");
    click($$(".algo-lang-option").find((b) => b.dataset.lang === "py3"));
    await sleep(350);
    ok("语言菜单四项：C++ / Python 3 / JavaScript / TypeScript，切到 Python 3 换成 Python 骨架",
      langOpts === "C++|Python 3|JavaScript|TypeScript" &&
      /Python 3/.test(txt(".algo-lang")) && /def two_sum/.test(edValue(W)) &&
      !!$("#algoEditor .monaco-editor"), langOpts);
    ok("切到别的语言：左栏最下面那块（时间复杂度 + 编译器说明）整块收掉",
      txt("#algoComplexity") === "" && /挑战：/.test(txt(".algo-statement")),
      JSON.stringify(txt("#algoComplexity")));
    click($$(".algo-dtab").find((b) => b.dataset.dtab === "solution"));
    await sleep(250);
    ok("题解：两种方法 → 思路及算法 → 代码 → 复杂度分析；代码跟着当前语言（Python 3）",
      /方法一/.test(txt("#algoDescBody")) && /方法二/.test(txt("#algoDescBody")) &&
      /思路及算法/.test(txt("#algoDescBody")) && /复杂度分析/.test(txt("#algoDescBody")) &&
      /时间复杂度：O\(n\)/.test(txt("#algoDescBody")) &&
      /def two_sum/.test(txt(".algo-solution-code")) &&
      !$(".algo-solution-lang") && !$(".algo-solution-head"),
      txt(".algo-solution").slice(0, 50));
    click($$(".algo-dtab").find((b) => b.dataset.dtab === "desc"));
    await sleep(150);
    click($("#algoLangBtn"));
    await sleep(200);
    click($$(".algo-lang-option").find((b) => b.dataset.lang === "cpp"));
    await sleep(350);
    ok("切回 C++：骨架换回万能头 + vector，题面底部那几行也回来",
      /#include/.test(edValue(W)) && /vector<int> two_sum/.test(edValue(W)) &&
      /时间复杂度：O\(n\)/.test(txt("#algoComplexity")),
      edValue(W).split("\n")[0]);
    /* 用继承来的最优参考解（题解里的方法二）提交全部 20 条用例 */
    const twoSol = W.MIAO_BANK_SOLUTIONS && W.MIAO_BANK_SOLUTIONS["two-sum"];
    const cppRef = twoSol && twoSol.methods[1] && twoSol.methods[1].codes.cpp;
    setEd(cppRef || "");
    await sleep(150);
    click($("#algoRun"));
    await sleep(1400);
    ok("C++ 参考解在站内解释器跑过公开样例",
      /通过/.test(txt(".algo-res-head")) && !/出错|失败/.test(txt(".algo-res-head")),
      txt(".algo-res-head").slice(0, 40));
    edOf(W).triggerKey("Enter", { ctrlKey: true, shiftKey: true });
    await sleep(3000);
    ok("提交跑全部 20 条用例：20/20 通过，标题旁打「已通过」",
      /20\/20/.test(txt("#algoStatus")) && !!$("#algoPassedTag") && !$("#algoPassedTag").hidden,
      txt("#algoStatus").slice(0, 40));
    ok("结果区按力扣样张：执行用时 + Case 标签 + 输入 / 输出 / 预期结果",
      !!$("#algoResult .algo-res-tabs") && $$("#algoResult .algo-res-tab").length === 20 &&
      /输入：/.test(txt("#algoResult")) && /输出：/.test(txt("#algoResult")) &&
      /预期结果：/.test(txt("#algoResult")) && /执行用时:/.test(txt(".algo-res-head")),
      $$("#algoResult .algo-res-tab").length + " 个 Case");
    ok("成绩写进本机（miao_algo_results）",
      /"two-sum"/.test(W.localStorage.getItem("miao_algo_results") || ""),
      (W.localStorage.getItem("miao_algo_results") || "").slice(0, 60));
    /* 运行记录：跑完这里就该有记录，点开详情看两个数字 + 代码 */
    click($$(".algo-dtab").find((b) => b.dataset.dtab === "submits"));
    await sleep(400);
    ok("运行记录：有记录，表头四列，详情有运行用时 / 消耗内存 / 代码",
      $$(".algo-submit").length >= 2 &&
      $$(".algo-submit-head span").map((b) => b.textContent.trim()).join("|") === "返回状态|编程语言|运行用时|消耗内存",
      $$(".algo-submit").length + " 条");
    click($$(".algo-submit")[0]);
    await sleep(250);
    ok("点一条通过记录：运行用时 / 消耗内存 + 代码，没有排行榜与分布图",
      /运行用时：/.test(txt("#algoDescBody")) && /消耗内存：/.test(txt("#algoDescBody")) &&
      /代码/.test(txt("#algoDescBody")) && !/分布|排行榜|击败/.test(txt("#algoDescBody")) &&
      !!$(".algo-submit-back"),
      txt("#algoDescBody").replace(/\s+/g, " ").slice(0, 60));
    click($(".algo-submit-back"));
    await sleep(150);
    ok("← 运行记录 能退回列表", !$(".algo-submit-back"));
    /* 骨架直接跑：只跑公开样例，写不进成绩 */
    W.localStorage.removeItem("miao_algo_results");
    click($$(".algo-dtab").find((b) => b.dataset.dtab === "desc"));
    await sleep(120);
    click($("#algoReset"));
    await sleep(200);
    ok("重置先弹确认层：标题问「重置代码？」并给取消 / 重置",
      !!$(".algo-confirm") && /重置代码/.test(txt(".algo-confirm")) &&
      !!$("#algoResetNo") && !!$("#algoResetYes"),
      txt(".algo-confirm").replace(/\s+/g, " ").slice(0, 40));
    click($("#algoResetNo"));
    await sleep(200);
    ok("取消重置：代码原样保留，确认层收掉",
      !$(".algo-confirm") && /two_sum/.test(edValue(W)));
    click($("#algoReset"));
    await sleep(200);
    click($("#algoResetYes"));
    await sleep(300);
    ok("确认重置：回初始代码（空函数）", /vector<int> two_sum/.test(edValue(W)) && !/unordered_map/.test(edValue(W)),
      edValue(W).split("\n")[2] || "");
    click($("#algoRun"));
    await sleep(1000);
    ok("骨架点运行：只跑公开样例，结果逐条判错，不写「通过」",
      /Case 1/.test(txt("#algoResult")) && /执行用时:/.test(txt(".algo-res-head")) &&
      !/通过/.test(txt(".algo-res-head")),
      txt(".algo-res-head").slice(0, 40));
    /* 收藏星在题库列表里也有一份（后面 7.14 会再验） */
    W.location.hash = "#/bank";
    await sleep(1400);
    ok("回题库列表：页脚回来、导航「题库」亮着",
      !W.document.body.classList.contains("algo-mode") &&
      $("#navBank").classList.contains("on") && !$("#navVideo").classList.contains("on"),
      txt("#navBank"));
  }

  /* ---------- 7.14 题库列表：目录按需拉、搜索 / 分页、点题进分片 ---------- */
  {
    const mark = reqLog.length;
    W.location.hash = "#/bank";
    await sleep(1800);
    const bank = W.MIAO_BANK;
    ok("导航「题库」进 #/bank：目录在、列表一页 60 条、和考试那 13 题是两套",
      !!bank && bank.count >= 13 && txt(".page-title") === "题库" &&
      $$(".algo-line").length === Math.min(60, bank.count) &&
      !!$('.nav-links a[href="#/bank"]'),
      bank ? bank.count + " 题 ｜ " + $$(".algo-line").length + " 行" : "没有目录");
    ok("题库列表首屏只拉 index.js（前 60 题在里面），目录页与用例分片一个不拉",
      !reqLog.slice(mark).some((u) => /data\/bank\/(shard-|page-)\d+\.js$/.test(u)) &&
      !!bank && bank.rows.length === 60 && bank.count > 60,
      reqLog.slice(mark).filter((u) => /data\/bank/.test(u)).join("，") || "只拉了 index.js");
    const firstId = $$(".algo-line")[0] ? $$(".algo-line")[0].dataset.id : "";
    /* 翻页：只多拉第 2 页目录，页面第一行变成第 61 题 */
    const markPager = reqLog.length;
    click($$(".algo-pager .algo-page-btn").find((a) => /下一页/.test(a.textContent)));
    await sleep(1800);
    ok("点「下一页」才拉第 2 页目录：60 行、第一行是第 61 题",
      $$(".algo-line").length === 60 && /^61\./.test(txt(".algo-line-title")) &&
      reqLog.slice(markPager).filter((u) => /data\/bank\/page-002\.js$/.test(u)).length === 1,
      $$(".algo-line").length + " 行 ｜ " + reqLog.slice(markPager).filter((u) => /data\/bank/.test(u)).join("，"));
    W.location.hash = "#/bank";
    await sleep(1000);
    ok("回到第 1 页：还是首屏那 60 题", $$(".algo-line").length === 60 && /^1\./.test(txt(".algo-line-title")), txt(".algo-line-title"));
    /* 搜索框：打一个「最」字回车，列表只剩标题里带「最」的题 */
    const markSearch = reqLog.length;
    const qEl = $("#bankSearch");
    if (qEl) {
      qEl.value = "最";
      qEl.dispatchEvent(new W.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    }
    await sleep(2200);
    ok("题库搜索：下拉其余目录页后本地过滤，地址带 q、列表只剩匹配的题",
      /q=/.test(W.location.hash) && $$(".algo-line").length > 0 &&
      $$(".algo-line").every((el) => /最/.test(el.textContent)) &&
      reqLog.slice(markSearch).filter((u) => /data\/bank\/page-\d+\.js$/.test(u)).length > 0,
      $$(".algo-line").length + " 行 ｜ 目录页 " + reqLog.slice(markSearch).filter((u) => /data\/bank\/page-/.test(u)).length + " 个");
    W.location.hash = "#/bank";
    await sleep(1200);
    ok("搜完回到全部：第一行是题号最小的那题", /^1\./.test(txt(".algo-line-title")), txt(".algo-line-title"));
    click($$(".algo-line")[0].querySelector(".algo-line-title"));
    await sleep(2200);
    const prob = W.MIAO_BANK_PROBLEM;
    ok("点开题库题：分片到位、做题页照旧（题面 + 编辑器 + 返回题库）",
      !!prob && prob.id === firstId && !!$(".algo-problem") && !!$("#algoEditor .monaco-editor") &&
      !!$(".algo-back") && /返回题库/.test(txt(".algo-back")),
      prob ? prob.id + " ｜ " + prob.tests.length + " 条用例" : "没打开");
    ok("题库题的用例数是 32~1000 条（不是考试那 20 条）",
      !!prob && prob.tests.length >= 32 && prob.tests.length <= 1000,
      prob ? prob.tests.length + " 条" : "—");
    ok("做题页只拉了这道题所在的分片",
      reqLog.slice(mark).filter((u) => /data\/bank\/shard-\d+\.js$/.test(u)).length === 1,
      reqLog.slice(mark).filter((u) => /shard-/.test(u)).join("，"));
    click($$(".algo-dtab").find((b) => b.dataset.dtab === "solution"));
    await sleep(300);
    ok("题库题有题解代码块（方法 → 思路 → 代码 → 复杂度）",
      !!$(".algo-solution-code") && /方法一/.test(txt("#algoDescBody")) && /复杂度分析/.test(txt("#algoDescBody")),
      txt(".algo-solution-method"));
    click($$(".algo-dtab").find((b) => b.dataset.dtab === "desc"));
    await sleep(150);
    /* 切到 C++，把题库里的 C++ 参考解粘进编辑器：运行 + 提交都要真过 */
    click($("#algoLangBtn"));
    await sleep(250);
    const cppOpt = $$(".algo-lang-option").find((b) => b.dataset.lang === "cpp");
    if (cppOpt) click(cppOpt);
    await sleep(350);
    const sol = W.MIAO_BANK_SOLUTIONS && W.MIAO_BANK_SOLUTIONS[firstId];
    const cppCode = sol && sol.methods && sol.methods[0] && sol.methods[0].codes.cpp;
    setEd(cppCode || "");
    await sleep(150);
    click($("#algoRun"));
    await sleep(1400);
    ok("题库 C++ 参考解在站内解释器上跑过公开样例",
      /通过/.test(txt(".algo-res-head")) && !/出错|失败/.test(txt(".algo-res-head")),
      txt(".algo-res-head").slice(0, 40));
    edOf(W).triggerKey("Enter", { ctrlKey: true, shiftKey: true });
    await sleep(3000);
    ok("提交跑全部用例：全过，头部写出「共 N 条用例 · 通过 N 条」",
      !!prob && new RegExp("共 " + prob.tests.length + " 条用例 · 通过 " + prob.tests.length + " 条").test(txt(".algo-res-head")),
      txt(".algo-res-head").slice(0, 70));
    click($$(".algo-dtab").find((b) => b.dataset.dtab === "submits"));
    await sleep(400);
    ok("提交通过后标题旁打「已通过」，运行记录里有一条",
      !!$("#algoPassedTag") && !$("#algoPassedTag").hidden &&
      /通过/.test(txt('[data-pane="submits"]')) && !!$(".algo-submit"),
      txt("#algoPassedTag") + " ｜ " + txt('[data-pane="submits"]').slice(0, 30));
    W.location.hash = "#/bank";
    await sleep(1300);
    ok("回题库：第一行状态从「未过」变「通过」", /通过/.test(txt(".algo-line-meta .state")), txt(".algo-line-meta .state"));
  }

  /* ---------- 8. 反向断言 ---------- */
  W.location.hash = "#/exams";
  await sleep(900);
  ok("老地址 #/exams 自动送到 #/bank（考试页已下线，老书签不落 404）",
    W.location.hash === "#/bank" && !!$(".algo-page"), W.location.hash);
  W.location.hash = "#/login";
  await sleep(900);
  ok("旧账号路由已经不存在：#/login 落到 404", /404/.test(txt("#app")), txt("#app").slice(0, 30));
  ok("离开题库后导航高亮自己灭掉", !$("#navBank").classList.contains("on"));
  ok("全程零次 /api 请求（真的没有后端了）", apiCalls.length === 0, apiCalls.slice(0, 3).join("，"));
  /* ---------- 按需加载的账 ---------- */
  ok("首屏只拉壳与目录：6 份 js（含离线注册），一份正文都没有",
    shellJs.length === 6 && shellJs.every((u) => /\/assets\/(js|data)\/(theme-boot|site|index|data|app|offline)\.js$/.test(u)),
    shellJs.join("，"));
  ok("没点开的课一个字节都不下载：BYOX 与微软正文都没被请求",
    !reqLog.some((u) => /byox/.test(u)) && !reqLog.some((u) => /\/data\/ms\//.test(u)),
    reqLog.filter((u) => /byox|\/data\/ms\//.test(u)).slice(0, 3).join("，") || "干净");
  ok("Python 正文分片是点开 python 才拉的，旧稿兜底那份死稿已经不在树里",
    reqLog.some((u) => /\/data\/py-data\.js$/.test(u)) && reqLog.some((u) => /\/data\/py\/p\d+\.js$/.test(u)) &&
    !reqLog.some((u) => /\/data\/py\/legacy\.js$/.test(u)),
    reqLog.filter((u) => /\/data\/py\//.test(u)).map((u) => u.split("/").pop()).slice(0, 4).join("，"));
  ok("旧稿死稿不回归：540 KB 的 py/legacy.js 与 44 KB 的 cpp/legacy.js 都从产物里没了",
    !fs.existsSync(path.join(DEV, "frontend/assets/data/py/legacy.js")) &&
    !fs.existsSync(path.join(DEV, "frontend/assets/data/cpp/legacy.js")), "两份都删干净了");
  ok("沙箱四份只在进 Python 考场时才进来",
    reqLog.some((u) => /\/js\/py-engine\.js$/.test(u)) && reqLog.some((u) => /\/js\/py-stdlib\.js$/.test(u)), "");
  {
    W.location.hash = "#/search?q=watermelon";
    await sleep(900);
    const hitWord = $$(".s-item").length;
    W.location.hash = "#/search?q=" + encodeURIComponent("模拟输入");
    await sleep(900);
    const hitBody = $$(".s-item").length;
    ok("搜单词表里的词能命中课程（走目录带的 keywords，不拉正文）",
      hitWord >= 1, hitWord + " 条");
    ok("只出现在正文里的词搜不到 —— 这是「用不到的不加载」换来的口径，界面上也写明了",
      hitBody === 0 && /搜索范围：课程名、章节标题/.test(W.document.body.textContent),
      hitBody + " 条命中");
  }
  ok("无未捕获运行期错误", vcErrors.length === 0, vcErrors.slice(0, 2).join(" ｜ "));

  await server.close();
  console.log(results.join("\n"));
  const fail = results.filter((x) => x.startsWith("FAIL")).length;
  console.log("\n合计：" + results.length + " 项，失败 " + fail + " 项");
  process.exit(fail ? 1 : 0);
})().catch(async (e) => {
  console.log(results.join("\n"));
  console.log("FATAL: " + ((e && e.stack) || e));
  if (server) await server.close();
  process.exit(2);
});
