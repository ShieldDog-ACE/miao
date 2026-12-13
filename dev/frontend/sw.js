/* 喵站 · 离线缓存 Service Worker
 *
 * 目标：
 *   1. 第二次打开站点时，外壳与读过的文档直接从本地缓存出，不再等网络；
 *   2. 空闲时把全站文档 / 考卷 / 视频 / 音频慢慢收进 Cache Storage（浏览器隐藏存储）；
 *   3. 读者正在打开的正文、视频、考试永远优先：页面发来 priority 时，
 *      正在跑的预热请求会被 abort，队列停在原地等读者忙完再续。
 *
 * 缓存分三格：
 *   miao-shell-v1   外壳（index.html / css / 四个首屏 js）
 *   miao-doc-v1     文档、考卷、题库、图片
 *   miao-media-v1   视频与音频（大文件，单独一格，方便清理）
 *
 * 改了这个文件就把 VERSION 加一；activate 会删掉旧版本的 miao-* 缓存。
 */
"use strict";

/* v46：题库目录按 60 题一页分层加载；SW 依旧 stale-while-revalidate —— 看过的分片 / 目录页
   第二次直接从 Cache Storage 出（秒开），后台再悄悄更新；不再自动全站预热（只缓存看过的）。 */
var VERSION = "v46";
var SHELL_CACHE = "miao-shell-" + VERSION;
var DOC_CACHE = "miao-doc-" + VERSION;
var MEDIA_CACHE = "miao-media-" + VERSION;

var SHELL = [
  "./",
  "./index.html",
  "./assets/css/style.css",
  "./assets/js/theme-boot.js",
  "./assets/data/site.js",
  "./assets/data/index.js",
  "./assets/js/data.js",
  "./assets/js/app.js",
  "./assets/js/offline.js"
];

var busyUntil = 0;          /* 读者忙到什么时候；这之前不发起新的预热请求 */
var warmQueue = [];         /* [{url, kind}] */
var warmRunning = false;
var warmDone = 0;
var warmTotal = 0;
var warmAbort = null;

function sleep(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

function isMedia(url) {
  return /\.(mp4|webm|ogv|ogg|mp3|wav|m4a|aac|flac)(?:[?#]|$)/i.test(url);
}
function isImage(url) {
  return /\.(png|jpe?g|gif|webp|svg|ico|avif)(?:[?#]|$)/i.test(url);
}
function cacheNameFor(url) {
  return isMedia(url) ? MEDIA_CACHE : DOC_CACHE;
}
function isSaveData() {
  try {
    var c = self.navigator && self.navigator.connection;
    if (!c) return false;
    if (c.saveData) return true;
    return /(^|-)2g$/.test(String(c.effectiveType || ""));
  } catch (e) { return false; }
}
function warmDelay(kind) {
  var c = null;
  try { c = self.navigator && self.navigator.connection; } catch (e) { /* ignore */ }
  var et = String((c && c.effectiveType) || "4g");
  if (kind === "media") return 2500;
  if (kind === "audio") return 1200;
  if (et === "3g") return 900;
  if (et === "4g") return 550;
  return 1200;
}
function broadcast(msg) {
  return self.clients.matchAll({ includeUncontrolled: true, type: "window" }).then(function (cs) {
    cs.forEach(function (c) { try { c.postMessage(msg); } catch (e) { /* ignore */ } });
  });
}
function progress() {
  broadcast({ type: "miao-warm-progress", done: warmDone, total: warmTotal, running: warmRunning });
}

/* ---------------- 安装：只预缓存外壳 ----------------
   文档、视频不在这里抢首屏 —— 它们是页面空闲后通过 miao-warm 队列慢慢收的。 */
self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      return Promise.all(SHELL.map(function (u) {
        /* Request 构造器不吃相对地址，先按 sw.js 的位置补成绝对地址 */
        var req = new Request(new URL(u, self.location.href).href, { cache: "reload" });
        return cache.add(req).catch(function () { /* 单份失败不拖垮整次安装 */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      var keep = [SHELL_CACHE, DOC_CACHE, MEDIA_CACHE];
      return Promise.all(keys.filter(function (k) {
        return k.indexOf("miao-") === 0 && keep.indexOf(k) < 0;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

/* ---------------- 取缓存 ----------------
   Vary 不可靠（nginx 会加 Vary: Accept-Encoding），统一 ignoreVary，
   键用 URL 字符串，预热与页面请求才一定能对上。 */
function swr(event, cacheName) {
  var req = event.request;
  var key = req.url;
  var cacheP = caches.open(cacheName);
  var netP = fetch(req).then(function (res) {
    if (res && res.ok && res.status === 200) {
      return cacheP.then(function (c) { return c.put(key, res.clone()); }).then(function () { return res; });
    }
    return res;
  }).catch(function () { return null; });
  event.waitUntil(netP.then(function () { /* 让后台更新跑完 */ }));
  event.respondWith(
    cacheP.then(function (c) { return c.match(req, { ignoreVary: true }); })
      .then(function (hit) { return hit || netP; })
      .then(function (res) { return res || new Response("", { status: 504 }); })
  );
}

function cacheFirst(event, cacheName) {
  var req = event.request;
  var key = req.url;
  var cacheP = caches.open(cacheName);
  event.respondWith(
    cacheP.then(function (c) { return c.match(req, { ignoreVary: true }); }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok && res.status === 200) {
          cacheP.then(function (c) { return c.put(key, res.clone()); });
        }
        return res;
      });
    })
  );
}

/* 视频/音频的 Range：Cache Storage 里存的是完整 200，
   这里用 Blob.slice 切出 206，不把整段视频读进内存。 */
function mediaRange(event) {
  var req = event.request;
  var url = req.url;
  event.respondWith(
    caches.open(MEDIA_CACHE).then(function (c) { return c.match(url, { ignoreVary: true }); }).then(function (cached) {
      if (!cached) return fetch(req);
      var range = req.headers.get("range");
      if (!range) return cached;
      return cached.blob().then(function (blob) {
        var size = blob.size;
        var m = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (!m) return cached;
        var start = m[1] ? parseInt(m[1], 10) : 0;
        var end = m[2] ? parseInt(m[2], 10) : size - 1;
        if (start >= size) {
          return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + size } });
        }
        end = Math.min(end, size - 1);
        var type = cached.headers.get("Content-Type") || "application/octet-stream";
        return new Response(blob.slice(start, end + 1), {
          status: 206,
          statusText: "Partial Content",
          headers: {
            "Content-Range": "bytes " + start + "-" + end + "/" + size,
            "Accept-Ranges": "bytes",
            "Content-Length": String(end - start + 1),
            "Content-Type": type
          }
        });
      });
    })
  );
}

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  if (req.headers.get("range") && isMedia(url.pathname)) {
    /* mediaRange 内部自己 respondWith，这里只转交，不能再套一层 */
    mediaRange(event);
    return;
  }

  if (req.mode === "navigate" || url.pathname === "/" || /\/index\.html$/.test(url.pathname)) {
    swr(event, SHELL_CACHE);
    return;
  }
  if (isMedia(url.pathname)) {
    cacheFirst(event, MEDIA_CACHE);
    return;
  }
  if (isImage(url.pathname)) {
    swr(event, DOC_CACHE);
    return;
  }
  if (url.pathname.indexOf("/assets/") >= 0) {
    swr(event, DOC_CACHE);
    return;
  }
  /* 其余同源请求：网络优先，失败再吃缓存 */
  event.respondWith(
    fetch(req).catch(function () {
      return caches.match(req, { ignoreVary: true }).then(function (hit) {
        return hit || new Response("", { status: 504 });
      });
    })
  );
});

/* ---------------- 空闲预热 ----------------
   页面把全站清单发过来，这里一次只拉一份：
     · busyUntil 没到 → 等；
     · 读者一导航/一播视频，页面发 priority，正在拉的请求 abort，这份塞回队首；
     · 每份之间按连接质量歇 0.5–2.5 秒，视频最后拉。 */
async function warmLoop() {
  if (warmRunning) return;
  warmRunning = true;
  progress();
  try {
    while (warmQueue.length) {
      if (Date.now() < busyUntil) { await sleep(800); continue; }
      if (isSaveData()) { await sleep(10000); continue; }

      var item = warmQueue[0];
      var name = cacheNameFor(item.url);
      var cache = await caches.open(name);
      var hit = await cache.match(item.url, { ignoreVary: true });
      if (hit) {
        warmQueue.shift();
        warmDone++;
        progress();
        continue;
      }

      warmAbort = new AbortController();
      var res = null;
      try {
        res = await fetch(item.url, {
          signal: warmAbort.signal,
          cache: "reload",
          priority: "low"
        });
      } catch (e) {
        warmAbort = null;
        await sleep(1200);       /* 断网/被 abort：这份不丢，下一轮再试 */
        continue;
      }
      warmAbort = null;

      if (res && res.ok && res.status === 200) {
        try { await cache.put(item.url, res.clone()); } catch (e) { /* 配额满就停 */ }
        try { if (res.body && res.body.cancel) res.body.cancel(); } catch (e) { /* ignore */ }
      }
      warmQueue.shift();
      warmDone++;
      progress();
      await sleep(warmDelay(item.kind));
    }
  } finally {
    warmRunning = false;
    progress();
    broadcast({ type: "miao-warm-done", done: warmDone, total: warmTotal });
  }
}

self.addEventListener("message", function (event) {
  var d = event.data || {};
  if (d.type === "miao-warm") {
    /* 队列已经在跑就不替换：半路换队会把正在拉的那一份从队首挤掉，计数也对不上。
       页面每次加载只发一次清单，够用了。 */
    if (warmRunning) return;
    warmQueue = (d.urls || []).slice();
    warmDone = 0;
    warmTotal = warmQueue.length;
    event.waitUntil(warmLoop());
    return;
  }
  if (d.type === "miao-priority") {
    busyUntil = Date.now() + (d.ms == null ? 5000 : d.ms);
    /* 读者一忙，正在拉的那份立刻让路 */
    if (busyUntil > Date.now() && warmAbort) {
      try { warmAbort.abort(); } catch (e) { /* ignore */ }
    }
    return;
  }
  if (d.type === "miao-clear") {
    event.waitUntil(
      caches.keys().then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k.indexOf("miao-") === 0; }).map(function (k) { return caches.delete(k); }));
      }).then(function () {
        warmQueue = [];
        warmDone = warmTotal = 0;
        return broadcast({ type: "miao-clear-done" });
      })
    );
    return;
  }
  if (d.type === "miao-status") {
    event.waitUntil(
      caches.keys().then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k.indexOf("miao-") === 0; }).map(function (k) {
          return caches.open(k).then(function (c) { return c.keys(); }).then(function (rs) { return { name: k, count: rs.length }; });
        }));
      }).then(function (rows) {
        return broadcast({ type: "miao-status-result", caches: rows, done: warmDone, total: warmTotal, running: warmRunning });
      })
    );
  }
});
