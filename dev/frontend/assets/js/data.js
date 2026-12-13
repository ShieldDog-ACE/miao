/* 喵站 · 本地数据层 + 分层按需加载（取代原来的 assets/js/api.js 与整个后端）
 *
 * 站点是纯静态的：正文、题库、音频都在 assets/ 下面，浏览器直接读，没有任何接口请求。
 * 这个文件干四件事：
 *   1. 首屏只吃 assets/data/index.js（轻量目录：课程元信息 + 每章标题 + boot/chunks 两张表）；
 *   2. 读者点开哪一章，才拉「那一章的分片」—— 骨架(boot) + 一片正文，其余一片都不动；
 *      这一章到位之后读者若没别的动作，空了再把同一门课剩下的分片按就近顺序补齐；
 *      进考场才拉那一门的题库与界面引擎（只有 Python 那种要真跑代码的考场才拉沙箱四份）；
 *   3. 提供 window.MIAO_API —— 和以前同名同形的 get/post/del，但全部走本地，返回 Promise；
 *   4. 该存机的东西（收藏、学习进度、考试成绩）落在 localStorage。
 *
 * 目录（index.js）由 `node dev/tools/gen-index.js` 从各门课的数据文件生成，别手改；
 * 「骨架是哪几份、哪些文件算分片」这份清单在 assets/data/site.js，加一门课只改那一处。
 *
 * 代价（照旧写在明面上）：
 *   - 正文与考卷可被整包下载：静态文件在浏览器里就是全文可见，预取跑完就等于全书在场；
 *   - 换设备 / 清缓存 → 收藏、进度、成绩全部归零，没有任何同步；
 *   - 「考过才算完成」的判定在前端，想绕的人改内存就能绕；
 *   - 搜索只覆盖课程名与章节标题：正文没加载，就不为了一次搜索把全站拉下来。
 */
(function (root) {
  "use strict";

  var SITE = root.MIAO_SITE || { categories: {}, tutorials: [], announcements: [], contact: {} };
  var INDEX = root.MIAO_INDEX || { tutorials: [] };

  /* ---------------- 资源地址：一份数据两种部署 ----------------
     数据文件里写的都是 /assets/... 绝对路径（挂任何静态托管都对）。
     但「双击 index.html 直接开」时页面在 file://，绝对路径会指到文件系统根上去，
     所以这种场合把开头的 / 去掉，变成相对 index.html 的路径。 */
  var FILE_MODE = false;
  try { FILE_MODE = String(root.location && root.location.protocol) === "file:"; } catch (e) { /* 没有 location 就当 HTTP */ }
  function url(p) {
    var s = String(p == null ? "" : p);
    return FILE_MODE && s.charAt(0) === "/" ? s.slice(1) : s;
  }
  root.MIAO_URL = url;
  root.MIAO_FILE_MODE = FILE_MODE;

  /* ---------------- 脚本按需注入 ---------------- */
  var LOADED = {};                      /* 路径 → Promise，同一个文件只拉一次 */
  function loadJs(src) {
    if (LOADED[src]) return LOADED[src];
    LOADED[src] = new Promise(function (resolve, reject) {
      var s = root.document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = function () { resolve(src); };
      s.onerror = function () {
        delete LOADED[src];
        reject(new Error("脚本没加载上：" + src));
      };
      root.document.body.appendChild(s);
    });
    return LOADED[src];
  }
  function loadAll(list) {
    return (list || []).reduce(function (p, src) {
      return p.then(function () { return loadJs(src); });       /* 有顺序依赖，必须串着来 */
    }, Promise.resolve());
  }

  /* ---------------- 目录 → 教程对象 ---------------- */
  var REG = {};
  (INDEX.tutorials || []).forEach(function (t) { REG[t.id] = t; });

  function lite(t) {
    return {
      id: t.id, engine: t.engine || "", source: t.source || "",
      title: t.title, intro: t.intro, cat: t.cat, diff: t.diff, tags: t.tags || [],
      author: t.author, thumb: t.thumb || "", cover: t.cover || "", hero: t.hero || "",
      updated: t.updated || "", chaps: t.chaps,
      keywords: t.keywords || [],
      chapters: (t.chapters || []).map(function (c) { return { id: c.id, title: c.title }; }),
    };
  }
  var TUTS = (INDEX.tutorials || []).map(lite);
  root.MIAO_DATA = { categories: SITE.categories, tutorials: TUTS };

  function findTut(id) {
    for (var i = 0; i < TUTS.length; i++) if (TUTS[i].id === id) return TUTS[i];
    return null;
  }

  /* ---------------- 拉正文：分层 —— 骨架(boot) + 那一章的分片(chunk) ----------------
     以前是「点进一门课 = 把这门课的所有正文脚本一次注完」，132 章那门要 1.3 MB 才开得了页。
     现在目录里带了 boot（装配层 + 骨架，几 KB 到 60 KB）与 chunks（每一章的正文在哪个文件），
     点开哪一章就只拉那一章的分片；这一章到位之后人如果没别的事，空了再把同门其余分片补齐。 */
  var FULL = {};                        /* 教程 id → 目前拼得出的章节（带 blocks） */
  var BOOT = {};                        /* 教程 id → Promise，骨架只注一次 */
  var BOOTED = {};                      /* 教程 id → 骨架是否真的拼好了（promise 在场不算） */
  var DONE = {};                        /* 教程 id → 这门课的分片是否已全在场（全在场才允许装配层报缺章） */
  var CHUNK_OF = {};                    /* 教程 id → { 章 id → 分片文件 } */
  var PARTIAL = 0;                      /* 还没拉齐的课数 —— 装配层据此决定要不要为「这一章还没拉」刷控制台 */
  function markPartial(on) { PARTIAL = Math.max(0, PARTIAL + (on ? 1 : -1)); root.MIAO_PARTIAL = PARTIAL > 0; }

  function bootFiles(id) {
    var reg = REG[id] || {};
    return reg.boot && reg.boot.length ? reg.boot : (reg.files || []);
  }
  function chunkMap(id) {
    if (!CHUNK_OF[id]) {
      var ch = (REG[id] || {}).chunks || {}, out = {};
      Object.keys(ch).forEach(function (f) { ch[f].forEach(function (cid) { out[cid] = f; }); });
      CHUNK_OF[id] = out;
    }
    return CHUNK_OF[id];
  }
  function chunkFiles(id) { return Object.keys((REG[id] || {}).chunks || {}); }

  function mountPack(id) {
    var reg = REG[id];
    if (!reg) return null;
    /* 正文是分片注进来的，而脚本只会执行一次，所以每拉进一批都要按登记的装配函数再拼一次：
       微软那四门走 mount（就地合并逐课正文），py/cpp/cppm 走 assemble（按章 id 顶掉占位，
       并且整包换一个新的 root.MIAO_XX）。它会换对象，所以**必须先拼再读**：
       先抓包再拼，读到的永远是上一轮拼完的旧壳 —— 点开一章报「没有这一章」，
       要等预取多跑两轮才自己好起来（这一条是本轮自己踩的，见任务书 §18 踩坑）。 */
    var asm = root[reg.assemble || reg.mount];
    if (typeof asm === "function") asm();
    var pack = root[reg.source];
    if (!pack || !pack.tutorial) return null;
    /* 包内自报的 id 只对「多门课共用一份装配器」的课（微软那四门走 MIAO_MS_MOUNT）对账 ——
       那种场合谁顶了谁必须当场红。一课一包的课，包名 source 本身就是唯一身份，包里的 id
       写的是给人看的口径（C++ 两门都写 "C++"，因为它们同属一个分类位），不该拿它 veto 正文。
       真正的串包由离线闸 gen-index.js 的「两门课章节目录不许重叠」兜住。 */
    if (reg.mount && pack.tutorial.id !== id) {
      console.error("[数据层] " + id + " 登记的包名 " + reg.source + " 装的是另一门课：" + pack.tutorial.id);
      return null;
    }
    var t = pack.tutorial;
    FULL[id] = (t.chapters || []).map(function (c) {
      return { id: c.id, title: c.title, blocks: c.blocks || [] };
    });
    return pack;
  }
  function bodyOf(id) { return FULL[id] || []; }
  function bodyHas(id, cid) {
    var arr = bodyOf(id);
    for (var i = 0; i < arr.length; i++) if (arr[i].id === cid) return arr[i];
    return null;
  }
  /* 这一章的正文现在够不够看：没拆片的课（英语两门）骨架就是正文；
     拆了片的课，要么它的分片在场，要么它本来就由骨架里的占位正文供着（没有分片登记它）。 */
  function bodyReady(id, cid) {
    if (!BOOTED[id]) return false;
    var f = chunkMap(id)[cid];
    return !f || !!LOADED[f];
  }

  function ensureBoot(id) {
    if (BOOT[id]) return BOOT[id];
    var reg = REG[id];
    if (!reg) return Promise.reject(new Error("没有这门课：" + id));
    markPartial(true);
    BOOT[id] = loadAll(bootFiles(id)).then(function () {
      if (!mountPack(id)) throw new Error("这门课的正文文件没把数据包挂上：" + id);
      BOOTED[id] = true;
      return true;
    }).catch(function (e) { delete BOOT[id]; markPartial(false); throw e; });
    return BOOT[id];
  }

  /** 这一门课的分片是不是都进场了 —— 全在场之后装配层可以再拼一次并放开缺章报警 */
  function settleIfComplete(id) {
    if (DONE[id]) return;
    var rest = chunkFiles(id).filter(function (f) { return !LOADED[f]; });
    if (rest.length) return;
    DONE[id] = true;
    markPartial(false);
    mountPack(id);                      // 这一次是「齐了」的装配：真缺章该喊出来了
  }

  /** 只把「这一章」拉到位：骨架 + 它那一份分片 */
  function ensureChapter(id, cid) {
    return ensureBoot(id).then(function () {
      var f = chunkMap(id)[cid];
      if (f && !LOADED[f]) return loadJs(f).then(function () { mountPack(id); });
      return true;
    }).then(function () { settleIfComplete(id); return bodyHas(id, cid); });
  }

  /** 整门课拉齐（预取走的是这条路的一次一片，这里给「现在就全要」的场合兜底） */
  function ensureCourse(id) {
    return ensureBoot(id).then(function () {
      return chunkFiles(id).reduce(function (p, f) {
        return p.then(function () { return loadJs(f); }).then(function () { mountPack(id); });
      }, Promise.resolve());
    }).then(function () { settleIfComplete(id); return true; });
  }

  /* ---------------- 空了再补齐：读者这一章已经到位、且没有别的动作 ----------------
     就近优先（当前章往后的排前面），一次一片；读者换章/换课或页面在后台就收手，
     回到前台或翻下一页时由那一次导航重新排队 —— 预取永远给真动作让路。 */
  var PREFETCH = { token: 0 };
  function idle(fn) {
    if (typeof root.requestIdleCallback === "function") return root.requestIdleCallback(fn, { timeout: 5000 });
    return setTimeout(fn, 1500);
  }
  function stopPrefetch() { PREFETCH.token++; }
  function prefetchCourse(id, cid) {
    var reg = REG[id];
    if (!reg) return;
    var chs = reg.chunks || {};
    var order = [];
    (INDEX.tutorials || []).forEach(function (x) { if (x.id === id) order = x.chapters || []; });
    var posOf = {};
    order.forEach(function (c, i) { posOf[c.id] = i; });
    var cur = posOf[cid] == null ? 0 : posOf[cid];
    /* 排片：以当前章为原点，往后 1、2、3… 优先，回头再补 1、2、3…（往前 2 篇比往后 5 篇近） */
    var rest = Object.keys(chs).filter(function (f) { return !LOADED[f]; }).map(function (f) {
      var best = 1e9;
      chs[f].forEach(function (x) {
        var d = (posOf[x] == null ? cur : posOf[x]) - cur;
        var score = d >= 0 ? d : 1000 + (-d);
        if (score < best) best = score;
      });
      return { f: f, score: best };
    }).sort(function (a, b) { return a.score - b.score; }).map(function (x) { return x.f; });
    if (!rest.length) { settleIfComplete(id); return; }
    var token = ++PREFETCH.token;               // 上一条队列（若有）下一步就自己退场，这里不锁它的收尾
    var i = 0;
    var step = function () {
      if (token !== PREFETCH.token) return;     // 读者换了章/课，这条队列让路
      if (i >= rest.length) { settleIfComplete(id); return; }
      if (root.document && root.document.hidden) return;
      var f = rest[i++];
      loadJs(f).then(function () { mountPack(id); }, function () { token = -1; })
        .then(function () { if (token === PREFETCH.token) idle(step); });
    };
    /* 先等两秒半再动手：这一章刚落地时读者的手往往还在往下滑，
       真「没有别的动作」了才开始补齐 —— 只翻开一课就走的人不该背整门课的流量。 */
    setTimeout(step, 2500);
  }

  /* ---------------- 课末考场的装配已删 ----------------
     题包数据文件与判分器仍留在仓库里，但界面、路由、加载清单全删，
     这里不再为它们装配 MIAO_EXAM / MIAO_EXAM_UI。浏览器只有导航「考试」会用编辑器。 */

  /* ---------------- 视频：点导航「视频」才拉的那两份 ----------------
     数据(videos.js) 在前、界面(video-ui.js) 在后（界面脚本要读数据），串着注一次；
     拉成功之前读者看不见视频页，所以这里缓存住，第二次进 #/video 不再发请求。
     素材（mp4 与封面）不在这一条里 —— 那是 <video>/<img> 按人有没有真点开自己拉的，
     列表页的封面与播放页的视频各算各的账。 */
  var VIDEOS = null;
  function ensureVideos() {
    if (VIDEOS) return Promise.resolve(VIDEOS);
    var v = SITE.videos || {};
    /* 拉失败的那份 loadJs 自己会从 LOADED 里退掉，所以再进一次视频页是真重试，不是对着坏缓存 */
    return loadAll((v.data || []).concat(v.ui || [])).then(function () {
      VIDEOS = root.MIAO_VIDEOS || null;
      if (!VIDEOS) throw new Error("assets/data/videos.js 没把 MIAO_VIDEOS 挂上来");
      return VIDEOS;
    });
  }

  /* ---------------- 题库的界面与引擎：进 #/bank 才拉 ----------------
     列表页需要「题库界面 + 判分结果口径」；做题页（#/bank/<id>）才拉沙箱四份 + 编辑器 + 判分器。
     这样看题库列表不会先背 200 KB 解释器。拉成功以后就缓存住。
     （「考试」页已下线：algo-exam-data.js / algo-solutions.js 只给 dev/tools/bank/build.js 继承用。） */
  var ALGO_ENGINE = false;
  function ensureAlgoBank(withEngine) {
    var cfg = SITE.algoBank || {};
    var p = loadAll(cfg.data || []).then(function () {
      return loadAll(cfg.ui || []);
    }).then(function () {
      if (!root.MIAO_ALGO_UI) throw new Error("题库界面没挂上：assets/js/algo-ui.js");
      return root.MIAO_ALGO_UI;
    });
    if (!withEngine) return p;
    return p.then(function () {
      if (ALGO_ENGINE) return root.MIAO_ALGO_UI;
      return loadAll(cfg.engine || []).then(function () {
        if (!root.MIAO_ALGO_JUDGE || !root.MIAO_EDITOR) {
          throw new Error("题库判分器没装配起来：site.js 的 algoBank 顺序必须是 py-* → cpp-sim → ts-strip → monaco loader → code-editor → algo-judge");
        }
        ALGO_ENGINE = true;
        return root.MIAO_ALGO_UI;
      });
    });
  }

  /* ---------------- 大题库（导航「题库」#/bank）----------------
     分三层加载，每一层都只带「现在看得到的那点东西」：
       ① assets/data/bank/index.js —— 题数 / 题型计数 + 目录第一页 60 题；
       ② assets/data/bank/page-NNN.js —— 翻到第几页才拉那一页（60 题/页）；
          搜索 / 筛选要全量时，才把其余目录页逐页拉下来（每页 ~5 KB）；
       ③ assets/data/bank/shard-NNN.js —— 点开某题才拉它那一包（10 题的题面 / 用例 / 题解）。
     分片号由题目 id 的 FNV-1a 哈希算出来，所以 #/bank/<id> 深链接不用先下目录。
     看过的文件由 Service Worker 缓存（stale-while-revalidate），下一次直接本地出、秒开。 */
  var BANK = null, BANK_SHARDS = {}, BANK_PAGE_ROWS = {}, BANK_PAGE_PROMISE = {};
  function bankCfg() { return (SITE && SITE.bank) || {}; }
  function bankDir() { return bankCfg().dir || "assets/data/bank/"; }
  function pad3(n) { n = Number(n) || 0; return n < 10 ? "00" + n : (n < 100 ? "0" + n : "" + n); }
  function bankShardOf(id, shardCount) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < String(id).length; i++) { h ^= String(id).charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) % Math.max(1, shardCount || 1);
  }

  function ensureBank(withEngine) {
    return ensureAlgoBank(withEngine).then(function () {
      if (BANK) return BANK;
      var cfg = bankCfg();
      return loadAll(cfg.index || []).then(function () {
        if (!root.MIAO_BANK) throw new Error("题库目录没挂上：assets/data/bank/index.js");
        return loadAll(cfg.ui || []);
      }).then(function () {
        if (!root.MIAO_BANK_UI) throw new Error("题库界面没挂上：assets/js/bank-ui.js");
        BANK = root.MIAO_BANK;
        BANK_PAGE_ROWS[1] = BANK.rows || [];
        return BANK;
      });
    });
  }

  /* 拉目录的第 n 页（n=1 就在 index.js 里） */
  function ensureBankPage(n) {
    var page = Math.max(1, Math.min(BANK ? BANK.pages : 1, Number(n) || 1));
    if (BANK_PAGE_ROWS[page]) return Promise.resolve(BANK_PAGE_ROWS[page]);
    if (BANK_PAGE_PROMISE[page]) return BANK_PAGE_PROMISE[page];
    var key = pad3(page);
    BANK_PAGE_PROMISE[page] = loadJs(bankDir() + "page-" + key + ".js").then(function () {
      var pages = root.MIAO_BANK_PAGES || {};
      var rows = pages[key];
      if (!rows) throw new Error("题库目录页没挂上：" + bankDir() + "page-" + key + ".js");
      BANK_PAGE_ROWS[page] = rows;
      return rows;
    });
    return BANK_PAGE_PROMISE[page];
  }

  function ensureAllBankPages() {
    if (!BANK) return Promise.resolve([]);
    var ps = [];
    for (var i = 2; i <= BANK.pages; i++) ps.push(ensureBankPage(i));
    return Promise.all(ps).then(bankRows);
  }

  /* 列表页要什么就拉什么：带搜索 / 题型 / 难度 → 全量目录；否则只拉当前这一页 */
  function ensureBankList(params) {
    return ensureBank(false).then(function (bank) {
      params = params || {};
      if (params.q || params.cat || params.diff) return ensureAllBankPages();
      var page = Math.min(bank.pages, Math.max(1, parseInt(params.page, 10) || 1));
      return ensureBankPage(page);
    });
  }

  function bankRows() {
    if (!BANK) return [];
    var out = [];
    for (var i = 1; i <= BANK.pages; i++) {
      if (BANK_PAGE_ROWS[i]) out = out.concat(BANK_PAGE_ROWS[i]);
    }
    return out.sort(function (a, b) { return a[5] - b[5]; });
  }
  function bankPageRows(n) { return BANK_PAGE_ROWS[Number(n) || 1] || []; }
  function bankHasAllPages() {
    if (!BANK) return false;
    for (var i = 2; i <= BANK.pages; i++) if (!BANK_PAGE_ROWS[i]) return false;
    return true;
  }

  /* 拉一道题所在的分片，把题目对象挂到 MIAO_BANK_PROBLEM、题解挂到 MIAO_BANK_SOLUTIONS。
     做题页（algo-ui 的 vProblem）读的就是这两个全局。分片号 = id 哈希 % 分片数。 */
  function ensureBankProblem(id) {
    if (!BANK) return Promise.resolve(null);
    var shardIdx = bankShardOf(id, BANK.shards);
    var name = "shard-" + pad3(shardIdx);
    var p = BANK_SHARDS[name] ? Promise.resolve(BANK_SHARDS[name]) : loadJs(bankDir() + name + ".js").then(function () {
      var s = root.MIAO_BANK_SHARDS && root.MIAO_BANK_SHARDS[name];
      if (!s) throw new Error("题库分片没挂上：" + bankDir() + name + ".js");
      BANK_SHARDS[name] = s;
      root.MIAO_BANK_SHARDS[name] = s;
      return s;
    });
    return p.then(function (shard) {
      var found = null;
      (shard.problems || []).forEach(function (x) { if (x.id === id) found = x; });
      if (!found) return null;
      root.MIAO_BANK_PROBLEM = found;
      root.MIAO_BANK_SOLUTIONS = shard.solutions || {};
      return found;
    });
  }

  /* ---------------- 本机存储 ---------------- */
  function read(k, dft) { try { var v = localStorage.getItem(k); return v === null ? dft : JSON.parse(v); } catch (e) { return dft; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn("[数据层] 本机存储写不进去", k, e); } }
  var K_FAV = "miao_favs", K_PROGRESS = "miao_progress";
  /* 本机存储键总表（新增键先进这里，别散在视图里）：
       miao_favs          [教程 id]        教程收藏
       miao_video_favs    [视频 id]        视频收藏（只有这一个动作，没有播放数那种取不到数的账）
       miao_algo_results  {题 id:{…}}      算法题库「已通过」记录（algo-ui.js 写）
       miao_algo_favs     [题 id]          算法题收藏（algo-ui.js 写）
       miao_algo_lang     字符串           代码语言 cpp / py3（algo-ui.js 写）
       miao_code_fs       数字             算法代码字号（algo-ui.js 写）
       miao_code_theme    字符串           代码高光 CLion / Trae / VS Code（algo-ui.js 写）
       miao_algo_draft_*  字符串           算法题草稿（一题一个键，algo-ui.js 写）
       miao_progress      {tid:[cid]}      学完哪些课
       miao_theme / miao_style / miao_fs   明暗 / 风格 / 字号（写在 app.js 的 store 里，前缀 miao_） */
  var K_VFAV = "miao_video_favs";

  function favs() { return read(K_FAV, []); }
  function setFavs(a) { write(K_FAV, a); }
  function videoFavs() { return read(K_VFAV, []); }
  function setVideoFavs(a) { write(K_VFAV, a); }
  /* ---------------- 路由：以前打在 /api 上的，现在在本地算 ---------------- */
  function ok(data) { return Promise.resolve(data); }
  function fail(msg) { return Promise.reject(new Error(msg)); }

  /* 单词卡块只写了章号，这里把那一课的词填进去（词表全站在 pack.words 里只存一份）；
     核心句子块（kind:"sent"）用的是同一份词表的短语字段，同样按章号填。 */
  function fillWordBlocks(ch) {
    var pack = root.MIAO_ENW;
    if (!ch || !pack || !pack.words) return ch;
    (ch.blocks || []).forEach(function (b) {
      if (b.t === "en" && (b.kind === "word" || b.kind === "sent") && b.ref && !b.items) {
        b.items = pack.words.filter(function (w) { return w.lesson === b.ref; });
      }
    });
    return ch;
  }

  function get(path) {
    var clean = String(path).split("#")[0];
    var parts = clean.split("?")[0].replace(/^\/+|\/+$/g, "").split("/");

    if (parts[0] !== "api") return fail("本地数据层不认识这个路径：" + path);

    if (parts[1] === "meta") {
      var enPack = root.MIAO_EN;        /* 只有点过那门发音课才在页面上 */
      return ok({
        site: "喵站", mailReady: false, static: true,
        categories: SITE.categories,
        en: enPack ? { letters: enPack.letters || [], phonemes: enPack.phonemes || [], groups: enPack.groups || [] } : null,
        stats: {
          tutorials: TUTS.length,
          chapters: TUTS.reduce(function (a, t) { return a + (t.chaps || 0); }, 0)
        }
      });
    }
    if (parts[1] === "announcements") return ok({ items: SITE.announcements || [] });
    if (parts[1] === "contact") return ok(SITE.contact || {});

    /* 字母与音标卡片的数据：拉那门课的脚本，不在首屏（它没拆片，boot 就是全文） */
    if (parts[1] === "en" && parts[2] === "cards") {
      return ensureBoot("english").then(function () {
        var p = root.MIAO_EN || {};
        return { letters: p.letters || [], phonemes: p.phonemes || [], groups: p.groups || [] };
      });
    }
    /* 200 词的单词表：词卡数据在 enwords 包里，正文块只写章号，这里按章号把词填进块里 */
    if (parts[1] === "words") {
      return ensureBoot("enwords").then(function () {
        var p = root.MIAO_ENW || {};
        return { words: p.words || [] };
      });
    }

    if (parts[1] === "tutorials" && parts.length === 2) {
      var size = Number((/size=(\d+)/.exec(clean) || [])[1]) || 50;
      return ok({ items: TUTS, total: TUTS.length, page: 1, size: size });
    }
    if (parts[1] === "tutorials" && parts.length >= 3) {
      var id = parts[2];
      if (!REG[id]) return fail("没有这本教程：" + id);
      if (parts[3] === "chapters") {
        var cid = decodeURIComponent(parts[4] || "");
        /* 只把「这一章」拉到位：骨架 + 它那一份分片，其余分片交给空了之后的预取 */
        return ensureChapter(id, cid).then(function (c) {
          if (!c) return fail("这本教程里没有这一章：" + cid);
          var t = findTut(id);
          var chars = JSON.stringify(c.blocks).length;
          return {
            title: t && t.title, tutorial: t,
            chapter: { id: c.id, title: c.title, blocks: fillWordBlocks(c).blocks },
            window: { hasMore: false, served: chars, nextOffset: chars, totalChars: chars }
          };
        });
      }
      if (parts[3] === "fav") return ok({ faved: favs().indexOf(id) >= 0 });
      /* 详情页只要「目录 + 本机进度」：章号与标题首屏那份 index.js 就有，正文一块都不为此拉 */
      return ensureBoot(id).then(function () {
        return {
          tutorial: findTut(id), locked: false, faved: favs().indexOf(id) >= 0, relation: null,
          progress: (read(K_PROGRESS, {})[id] || [])
        };
      });
    }
    if (parts[1] === "my" && parts[2] === "favs") {
      return ok({ items: TUTS.filter(function (x) { return favs().indexOf(x.id) >= 0; }) });
    }
    return fail("本地数据层不认识这个路径：" + path);
  }

  function post(path, body) {
    var parts = String(path).split("?")[0].replace(/^\/+|\/+$/g, "").split("/");
    if (parts[1] === "tutorials" && parts[3] === "fav") {
      var id = parts[2], list = favs();
      if (list.indexOf(id) < 0) list.push(id);
      setFavs(list);
      return ok({ faved: true, favs: list.length });
    }
    return fail("本地数据层不认识这个写操作：" + path);
  }

  function del(path) {
    var parts = String(path).split("?")[0].replace(/^\/+|\/+$/g, "").split("/");
    if (parts[1] === "tutorials" && parts[3] === "fav") {
      var id = parts[2], list = favs().filter(function (x) { return x !== id; });
      setFavs(list);
      return ok({ faved: false, favs: list.length });
    }
    return fail("本地数据层不认识这个删除：" + path);
  }

  root.MIAO_API = {
    get: get, post: post, del: del,
    /* 视图层要「先拉正文再渲染」时用它：ensureChapter = 只拉这一章；
       prefetchCourse = 这一章到位了、人没别的事，空了把同门其余分片补齐；
       ensureCourse 留作「整门课现在就全要」的兜底。课末考场的 ensureExam 已随界面一起删。 */
    ensureBoot: ensureBoot, ensureChapter: ensureChapter, ensureCourse: ensureCourse,
    ensureVideos: ensureVideos, ensureAlgoBank: ensureAlgoBank,
    ensureBank: ensureBank, ensureBankProblem: ensureBankProblem,
    ensureBankList: ensureBankList, ensureBankPage: ensureBankPage, ensureAllBankPages: ensureAllBankPages,
    bankShards: function () { return Object.keys(BANK_SHARDS); },
    bank: {
      index: function () { return BANK; },
      rows: bankRows,
      pageRows: bankPageRows,
      hasAllPages: bankHasAllPages,
      shardOf: function (id) { return BANK ? bankShardOf(id, BANK.shards) : null; }
    },
    videoFavs: videoFavs, setVideoFavs: setVideoFavs,
    prefetchCourse: prefetchCourse, stopPrefetch: stopPrefetch, bodyReady: bodyReady,
    loadedScripts: function () { return Object.keys(LOADED); },
    _local: {
      tutorials: TUTS, index: INDEX,
      full: FULL, boot: BOOT, chunk: chunkMap, favs: favs, site: SITE, reg: REG
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
