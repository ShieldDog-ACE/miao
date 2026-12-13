/* 喵站 · 离线缓存（Service Worker 的页面侧）
 *
 * 这一份只干三件事，正文怎么加载不归它管：
 *   1. 注册 sw.js —— 外壳与读过的文档从 Cache Storage 出，二次打开不用再跑一遍网络；
 *   2. 把「全站要缓存什么」列成清单发给 Service Worker，由它一份一份慢慢收；
 *      当前打开的那门课排在最前，视频和音频排在最后；
 *   3. 读者一有真动作（换章、翻页、打字、滚动、播视频），立刻发 miao-priority，
 *      Service Worker 会把正在跑的预热请求 abort 掉 —— 带宽永远先给读者要看的东西。
 *
 * 不抢带宽的边界：
 *   · 页面加载完先空 8 秒，而且最近 8 秒有过操作就不开始；
 *   · 页面在后台（切标签页）不开始，也不续；
 *   · 手机开了省流量或只有 2G/慢 2G 时，只注册外壳，不发预热清单；
 *   · 读者一操作就暂停，忙完继续；视频/音频之间还各歇 1.2–2.5 秒。
 *
 * 浏览器只允许 Service Worker 在 https 或 localhost 上用；双击 index.html（file://）
 * 会直接跳过，站点照旧能开，只是没有这份缓存。
 *
 * 想手动清空：控制台执行 MIAO_OFFLINE.clear()；想彻底关掉：MIAO_OFFLINE.disable()。
 */
(function (root) {
  "use strict";

  var SELF_SRC = "";
  try { SELF_SRC = (root.document && root.document.currentScript && root.document.currentScript.src) || ""; } catch (e) { /* ignore */ }

  var API = {
    priority: function () { /* 浏览器不支持时也留同名空壳，调用处不用判 */ },
    warmNow: function () { return false; },
    clear: function () { return Promise.resolve(false); },
    status: function () { return Promise.resolve(null); },
    disable: function () { return false; },
    enabled: false
  };
  root.MIAO_OFFLINE = API;

  /* ---------------- 基本判断 ---------------- */
  function isHttp() {
    try { return /^https?:$/.test(String(root.location.protocol)); } catch (e) { return false; }
  }
  function saveData() {
    try {
      var c = root.navigator && root.navigator.connection;
      if (!c) return false;
      if (c.saveData) return true;
      return /(^|-)2g$/.test(String(c.effectiveType || ""));
    } catch (e) { return false; }
  }
  function stored(key) {
    try { return root.localStorage.getItem(key); } catch (e) { return null; }
  }
  function store(key, val) {
    try { root.localStorage.setItem(key, val); } catch (e) { /* ignore */ }
  }

  var supported = !!(root.navigator && root.navigator.serviceWorker && isHttp());
  if (!supported) return;
  API.enabled = true;

  var swUrl = SELF_SRC ? new URL("../../sw.js", SELF_SRC) : new URL("sw.js", root.location.href);
  var swScope = new URL("./", swUrl).pathname;

  /* ---------------- 注册 ---------------- */
  var swReady = root.navigator.serviceWorker.register(swUrl.href, { scope: swScope })
    .then(function (reg) {
      /* 第一次注册时 active 可能还没就绪，等 ready 拿到能收消息的那一个 */
      return root.navigator.serviceWorker.ready.then(function () { return reg; });
    })
    .catch(function (e) {
      console.warn("[离线缓存] 注册失败", e);
      return null;
    });

  function activeWorker() {
    return swReady.then(function (reg) {
      if (!reg) return null;
      return reg.active || null;
    });
  }
  function post(msg) {
    return activeWorker().then(function (w) {
      if (!w) return false;
      try { w.postMessage(msg); return true; } catch (e) { return false; }
    });
  }

  /* ---------------- 清单 ---------------- */
  var BASE = new URL("./", root.location.href);
  function abs(p) {
    var s = String(p == null ? "" : p).trim();
    if (!s || /^(data:|blob:|mailto:|tel:|#)/.test(s) || /^[a-z]+:\/\//i.test(s)) return "";
    try { return new URL(s.replace(/^\/+/, ""), BASE).href; } catch (e) { return ""; }
  }
  function kindOf(u) {
    if (/\.(mp3|wav|m4a|aac|ogg|flac)(?:[?#]|$)/i.test(u)) return "audio";
    if (/\.(mp4|webm|ogv)(?:[?#]|$)/i.test(u)) return "media";
    return "doc";
  }

  /* 当前读的是哪门课的哪一章：#/read/<课>/<章>；视频页与考试页拿不到课号，返回空 */
  function route() {
    var h = "";
    try { h = String(root.location.hash || "").replace(/^#/, ""); } catch (e) { /* ignore */ }
    var m = /^\/read\/([^\/?#]+)\/([^\/?#]+)/.exec(h);
    if (!m) return { tid: "", cid: "" };
    try {
      return { tid: decodeURIComponent(m[1]), cid: decodeURIComponent(m[2]) };
    } catch (e) { return { tid: m[1], cid: m[2] }; }
  }

  function pushFile(out, seen, p, kind) {
    var u = abs(p);
    if (!u || seen[u]) return;
    seen[u] = 1;
    out.push({ url: u, kind: kind || kindOf(u) });
  }

  /* 一门课要哪些文件：骨架 → 当前章那片 → 其余分片 → 考卷 → 封面 */
  function courseFiles(out, seen, t, cid) {
    var i, k;
    var boot = t.boot && t.boot.length ? t.boot : (t.files || []);
    for (i = 0; i < boot.length; i++) pushFile(out, seen, boot[i]);
    var chunks = t.chunks || {};
    var keys = Object.keys(chunks);
    var curFile = "";
    if (cid) {
      for (i = 0; i < keys.length; i++) {
        if ((chunks[keys[i]] || []).indexOf(cid) >= 0) { curFile = keys[i]; break; }
      }
    }
    if (curFile) pushFile(out, seen, curFile);
    for (i = 0; i < keys.length; i++) {
      if (keys[i] !== curFile) pushFile(out, seen, keys[i]);
    }
    var exams = t.examFiles || [];
    for (i = 0; i < exams.length; i++) pushFile(out, seen, exams[i]);
    var imgs = [t.cover, t.thumb, t.hero];
    for (i = 0; i < imgs.length; i++) if (imgs[i]) pushFile(out, seen, imgs[i]);
    /* 让没用的变量闭嘴也不会更好读，这里就到此为止 */
    return out;
  }

  /* 从视频登记里抠出 mp4 与封面：数据脚本已经写死在 assets/data/videos.js 里，
     这里直接读文本，不把整份脚本再执行一遍。 */
  function videoRefs(text) {
    var out = [];
    var re = /(?:src|cover|poster)\s*:\s*["']([^"']+)["']/gi;
    var m;
    while ((m = re.exec(text))) out.push(m[1]);
    return out;
  }
  function audioRefs(text) {
    var out = [];
    var re = /\/assets\/audio\/[A-Za-z0-9._\-\/]+\.(?:mp3|wav|m4a|aac|ogg|flac)/gi;
    var m;
    while ((m = re.exec(text))) out.push(m[0]);
    return out;
  }
  function grabText(p) {
    var u = abs(p);
    if (!u) return Promise.resolve("");
    return fetch(u, { credentials: "same-origin" }).then(function (r) {
      return r && r.ok ? r.text() : "";
    }).catch(function () { return ""; });
  }

  var manifest = [];      /* [{url, kind}] —— 顺序就是预热的顺序 */
  var seenUrl = {};
  var built = false;
  var buildPromise = null;

  function build() {
    if (built) return buildPromise;
    built = true;
    var out = manifest;
    var seen = seenUrl;
    var idx = root.MIAO_INDEX || { tutorials: [] };
    var site = root.MIAO_SITE || {};
    var r = route();
    var all = idx.tutorials || [];
    var cur = null;
    var i, j;

    for (i = 0; i < all.length; i++) if (all[i].id === r.tid) { cur = all[i]; break; }

    /* 1）当前这门课：先读的那一章排最前 */
    if (cur) courseFiles(out, seen, cur, r.cid);
    /* 2）其余课程：按目录顺序，不排视频 */
    for (i = 0; i < all.length; i++) {
      if (all[i] === cur) continue;
      courseFiles(out, seen, all[i], "");
    }

    /* 3）算法题库、视频界面（脚本本身很小，先收，后面页面点开要用的就是它们）。
          课末考场的界面与加载清单已整体删除，不再预热。 */
    var bank = site.algoBank || {};
    ["data", "ui", "engine"].forEach(function (k) {
      (bank[k] || []).forEach(function (p) { pushFile(out, seen, p); });
    });
    var videos = site.videos || {};
    ["data", "ui"].forEach(function (k) {
      (videos[k] || []).forEach(function (p) { pushFile(out, seen, p); });
    });
    /* 大题库：只预热目录与界面（3000 行的目录 ~几百 KB）；120 个用例分片是点开哪题才拉，不在这里 */
    var bigBank = site.bank || {};
    ["index", "ui"].forEach(function (k) {
      (bigBank[k] || []).forEach(function (p) { pushFile(out, seen, p); });
    });

    /* 4）最后：音频与视频的大文件，最后进场 */
    var jobs = [];
    (videos.data || []).forEach(function (p) {
      jobs.push(grabText(p).then(function (t) { return { t: t, video: true }; }));
    });
    jobs.push(grabText("assets/data/en-data.js").then(function (t) { return { t: t }; }));
    jobs.push(grabText("assets/data/enwords-data.js").then(function (t) { return { t: t }; }));

    buildPromise = Promise.all(jobs).then(function (parts) {
      for (j = 0; j < parts.length; j++) {
        var part = parts[j] || {};
        var text = part.t || "";
        if (!text) continue;
        var refs = part.video ? videoRefs(text) : audioRefs(text);
        for (i = 0; i < refs.length; i++) pushFile(out, seen, refs[i]);
      }
      /* 视频永远垫底：6 MB 起步，宁可等别的小文件收完 */
      out.sort(function (a, b) {
        var rank = function (k) { return k === "media" ? 2 : k === "audio" ? 1 : 0; };
        return rank(a.kind) - rank(b.kind);
      });
      scheduleWarm();
    });
    return buildPromise;
  }

  /* ---------------- 空闲预热 ---------------- */
  var lastActivity = Date.now();
  var warmStarted = false;
  var disabled = stored("miao_offline_off") === "1";

  function warmAllowed() {
    if (disabled || !supported) return false;
    if (saveData()) return false;
    try { if (root.document && root.document.hidden) return false; } catch (e) { /* ignore */ }
    return true;
  }

  function tryWarm() {
    if (warmStarted || !warmAllowed()) return;
    if (Date.now() - lastActivity < 8000) { setTimeout(tryWarm, 4000); return; }
    startWarm();
  }

  function startWarm() {
    if (warmStarted || !warmAllowed()) return;
    var go = function () {
      if (warmStarted || !manifest.length) return;
      warmStarted = true;
      post({ type: "miao-warm", urls: manifest });
    };
    /* 等音频/视频清单抓完再发，不然最后那批大文件永远进不了队 */
    if (buildPromise) buildPromise.then(go); else go();
  }

  function scheduleWarm() {
    var kick = function () { setTimeout(tryWarm, 8000); };
    if (typeof root.requestIdleCallback === "function") root.requestIdleCallback(kick, { timeout: 20000 });
    else setTimeout(kick, 12000);
  }

  /* ---------------- 读者一动作，就让预热让路 ---------------- */
  var lastPriority = 0;
  function pause(ms) {
    lastActivity = Date.now();
    post({ type: "miao-priority", ms: ms });
  }
  function touch(ms) {
    lastActivity = Date.now();
    var now = Date.now();
    if (now - lastPriority < 900) return;          /* 滚动会连发，别把消息通道刷满 */
    lastPriority = now;
    post({ type: "miao-priority", ms: ms == null ? 6000 : ms });
  }

  function bind() {
    var doc = root.document;
    if (!doc) return;
    var passive = { passive: true, capture: true };
    doc.addEventListener("keydown", function () { touch(8000); }, passive);
    doc.addEventListener("pointerdown", function () { touch(8000); }, passive);
    doc.addEventListener("wheel", function () { touch(5000); }, passive);
    doc.addEventListener("touchstart", function () { touch(5000); }, passive);
    root.addEventListener("hashchange", function () { pause(15000); }, false);
    doc.addEventListener("visibilitychange", function () {
      if (doc.hidden) {
        /* 切后台：把预热按停一小时，正在跑的那一份立刻 abort（后台没人看，不该继续吃带宽） */
        pause(60 * 60 * 1000);
      } else {
        /* 回前台：解掉暂停，空一会儿再续 */
        post({ type: "miao-priority", ms: 0 });
        lastActivity = Date.now();
        setTimeout(tryWarm, 5000);
      }
    }, false);
    /* 视频一开始加载/播放/拖动，带宽全给它 */
    doc.addEventListener("play", function (e) {
      if (e.target && e.target.tagName === "VIDEO") touch(20000);
    }, true);
    doc.addEventListener("waiting", function (e) {
      if (e.target && e.target.tagName === "VIDEO") touch(20000);
    }, true);
    doc.addEventListener("seeking", function (e) {
      if (e.target && e.target.tagName === "VIDEO") touch(20000);
    }, true);
  }

  /* ---------------- 对外 API ---------------- */
  API.priority = function (ms) { touch(ms); };
  API.warmNow = function () {
    warmStarted = false;
    disabled = false;
    store("miao_offline_off", "");
    lastActivity = 0;
    build();                    /* 上次若因禁用没建过清单，这里补上；已建过是空操作 */
    startWarm();
    return true;
  };
  API.disable = function (on) {
    disabled = on === undefined ? true : !!on;
    store("miao_offline_off", disabled ? "1" : "");
    if (disabled) pause(24 * 3600 * 1000);
    else { warmStarted = false; setTimeout(tryWarm, 0); }
    return disabled;
  };

  var waiters = { status: [], clear: [] };
  try {
    root.navigator.serviceWorker.addEventListener("message", function (e) {
      var d = e.data || {};
      var list = d.type === "miao-status-result" ? waiters.status
        : d.type === "miao-clear-done" ? waiters.clear : null;
      if (!list) return;
      var fns = list.splice(0);
      fns.forEach(function (fn) { try { fn(d); } catch (err) { /* ignore */ } });
    });
  } catch (e) { /* ignore */ }

  function ask(msg, type, ms) {
    return new Promise(function (resolve) {
      var list = waiters[type];
      var done = false;
      var finish = function (v) { if (done) return; done = true; resolve(v); };
      list.push(finish);
      setTimeout(function () { finish(null); }, ms || 2500);
      post(msg);
    });
  }

  API.status = function () { return ask({ type: "miao-status" }, "status", 3000); };
  API.clear = function () {
    warmStarted = false;
    disabled = false;
    store("miao_offline_off", "");
    return ask({ type: "miao-clear" }, "clear", 8000).then(function (d) { return !!d; });
  };

  bind();      /* 先接上动作监听：无论要不要预热，读者一动手都得能叫停 */

  /* 注册成功了才去建清单：http 非 localhost 这类场合 register 会失败，
     那时连 enwords 的 168 KB 都不该白拉。 */
  swReady.then(function (reg) {
    if (!reg || disabled) return;
    var startBuild = function () { setTimeout(build, 4000); };
    if (root.document && root.document.readyState === "complete") startBuild();
    else root.addEventListener("load", startBuild, false);
  });
})(window);
