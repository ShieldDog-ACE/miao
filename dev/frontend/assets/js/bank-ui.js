/* 喵站 · 大题库界面（#/bank 列表；做题页复用 algo-ui 的 vProblem）
 *
 * 首屏不加载这一件：导航「题库」点开才由 data.js 按需注入。
 * 列表只吃 assets/data/bank/index.js 那份目录（3000 行元信息），做题页才拉这一题所属的分片。
 * 样式全部复用考试列表那套（.algo-page / .algo-line / .chip …），只多一个搜索框和翻页条。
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
  function read(k, dft) { try { var v = localStorage.getItem(k); return v === null ? dft : JSON.parse(v); } catch (e) { return dft; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  var K_RESULTS = "miao_algo_results", K_FAVS = "miao_algo_favs";
  var PAGE_SIZE = 60;

  function results() { var o = read(K_RESULTS, {}); return o && typeof o === "object" ? o : {}; }
  function favs() { var a = read(K_FAVS, []); return Array.isArray(a) ? a : []; }
  function isFav(id) { return favs().indexOf(id) >= 0; }
  function toggleFav(id) {
    var a = favs(), i = a.indexOf(id);
    if (i >= 0) a.splice(i, 1); else a.push(id);
    write(K_FAVS, a);
    return i < 0;
  }

  var DIFF_CLASS = { "简单": "easy", "中等": "medium", "困难": "hard" };
  function data() { var d = root.MIAO_BANK; return d && Array.isArray(d.rows) ? d : null; }

  function qsOf(p) {
    return Object.keys(p).filter(function (k) { return p[k] !== "" && p[k] != null; })
      .map(function (k) { return k + "=" + encodeURIComponent(p[k]); }).join("&");
  }
  function bankHref(p) { var qs = qsOf(p); return "#/bank" + (qs ? "?" + qs : ""); }

  function vList(app, params) {
    document.body.classList.remove("algo-mode");
    params = params || {};
    var d = data();
    if (!d) {
      app.innerHTML = '<div class="container"><div class="algo-empty">题库目录没加载上，刷新一次再试。</div></div>';
      return;
    }
    var A = root.MIAO_API && root.MIAO_API.bank;
    if (!A) {
      app.innerHTML = '<div class="container"><div class="algo-empty">题库目录没加载上，刷新一次再试。</div></div>';
      return;
    }
    var q = String(params.q || "").trim();
    var curCat = params.cat || "", curDiff = params.diff || "";
    var filtering = !!(q || curCat || curDiff);
    /* 不搜索 / 不筛选时：只渲染「当前这一页」那 60 行（其余页没下载）；
       搜索 / 筛选时才用已拉下来的全量目录在本地过滤。 */
    var rows, page, pages;
    if (filtering) {
      rows = A.rows().filter(function (r) {
        if (curCat && r[2] !== curCat) return false;
        if (curDiff && r[3] !== curDiff) return false;
        if (q && String(r[1]).indexOf(q) < 0 && String(r[0]).indexOf(q) < 0 && String(r[5]) !== q) return false;
        return true;
      });
      pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
      page = Math.min(pages, Math.max(1, parseInt(params.page, 10) || 1));
    } else {
      rows = null;
      pages = d.pages;
      page = Math.min(pages, Math.max(1, parseInt(params.page, 10) || 1));
    }
    var total = filtering ? (A.hasAllPages() ? rows.length : d.count) : d.count;
    var slice = filtering ? rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) : A.pageRows(page);
    var solved = results(), favList = favs();
    var solvedCount = 0;
    Object.keys(solved).forEach(function (id) { if (solved[id] && solved[id].passed) solvedCount++; });

    function chipLink(label, key, val) {
      var on = (key === "cat" ? curCat : curDiff) === val;
      var p = { q: q, cat: curCat, diff: curDiff, page: "" };
      p[key] = on ? "" : val;
      return '<a class="chip chip-' + key + (on ? " on" : "") + '" data-fkey="' + key + '" data-fval="' + esc(val) +
        '" href="' + bankHref(p) + '">' + esc(label) + "</a>";
    }
    function pagerLink(label, targetPage, on) {
      var p = { q: q, cat: curCat, diff: curDiff, page: targetPage === 1 ? "" : targetPage };
      return '<a class="algo-page-btn' + (on ? " on" : "") + '" href="' + bankHref(p) + '">' + esc(label) + "</a>";
    }

    var topics = (d.topics || []).map(function (t) { return t.name || t; });
    var catGroup = '<div class="cat-group">' +
      '<div class="cat-head">' + chipLink("全部", "cat", "") +
      '<span class="cat-note">共 ' + total + " 题 ｜ 已过 " + solvedCount + "</span></div>" +
      '<div class="cat-body" id="bankCatBody"><div class="cat-row"><span class="cat-big">题型</span>' +
      topics.map(function (c) { return chipLink(c, "cat", c); }).join("") + "</div></div></div>";
    var diffChips = chipLink("全部难度", "diff", "") +
      ["简单", "中等", "困难"].map(function (x) { return chipLink(x, "diff", x); }).join("");

    function rowHtml(r) {
      var id = r[0], title = r[1], topic = r[2], diff = r[3], no = r[5];
      var done = solved[id] && solved[id].passed;
      var fav = favList.indexOf(id) >= 0;
      return '<div class="algo-line rv" data-id="' + esc(id) + '">' +
        '<a class="algo-line-title" href="#/bank/' + esc(id) + '"><span class="algo-no">' + no + ".</span> " +
        esc(title) + ' <span class="algo-line-topic">' + esc(topic) + "</span></a>" +
        '<span class="algo-line-meta">' +
        '<span class="lv ' + (DIFF_CLASS[diff] || "easy") + '">' + esc(diff) + "</span>" +
        '<span class="state ' + (done ? "pass" : "no") + '">' + (done ? "通过" : "未过") + "</span>" +
        '<button class="algo-fav' + (fav ? " on" : "") + '" data-fav="' + esc(id) + '" type="button" aria-pressed="' +
        (fav ? "true" : "false") + '" title="' + (fav ? "取消收藏" : "收藏这道题") + '">' + (fav ? "★" : "☆") + "</button>" +
        "</span></div>";
    }

    app.innerHTML =
      '<div class="container algo-page">' +
      '<h1 class="page-title">题库</h1>' +
      '<div class="filter-bar algo-bank-search">' +
      '<input id="bankSearch" class="algo-search" type="search" value="' + esc(q) +
      '" placeholder="搜索题目（回车）" aria-label="搜索题目">' +
      '<span class="algo-bank-hint">' + (filtering
        ? "筛出 " + rows.length + " 题"
        : "第 " + page + " / " + pages + " 页 · 共 " + d.count + " 题 · 每页 " + PAGE_SIZE + " 题") +
      "</span></div>" +
      '<div class="filter-bar">' + catGroup + "</div>" +
      '<div class="filter-bar" style="margin-top:-6px">' + diffChips + "</div>" +
      '<div id="bankList">' + (slice.length
        ? '<div class="algo-lines">' + slice.map(rowHtml).join("") + "</div>"
        : '<div class="empty">这个筛选下还没有题</div>') + "</div>" +
      (pages > 1
        ? '<div class="algo-pager">' + pagerLink("上一页", Math.max(1, page - 1), false) +
          '<span class="algo-page-info">第 ' + page + " / " + pages + " 页</span>" +
          pagerLink("下一页", Math.min(pages, page + 1), false) + "</div>"
        : "") +
      "</div>";

    /* 搜索框：回车 / 点搜索都把 q 写进地址（筛选条件一起带上） */
    var si = $("#bankSearch");
    if (si) {
      si.onkeydown = function (e) {
        if (e.key !== "Enter") return;
        e.preventDefault();
        location.hash = bankHref({ q: si.value.trim(), cat: curCat, diff: curDiff });
      };
    }
    bindRows(app);
    window.scrollTo(0, 0);
  }

  function bindRows(scope) {
    $$(".algo-line", scope).forEach(function (line) {
      line.onclick = function (ev) {
        if (ev.target && ev.target.closest && ev.target.closest("a,button")) return;
        var href = "#/bank/" + line.dataset.id;
        if (root.MIAO_ROUTE_CROSSFADE) root.MIAO_ROUTE_CROSSFADE(href);
        else location.hash = href;
      };
    });
    $$(".algo-fav", scope).forEach(function (btn) {
      btn.onclick = function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        var on = toggleFav(btn.dataset.fav);
        btn.classList.toggle("on", on);
        btn.textContent = on ? "★" : "☆";
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        btn.title = on ? "取消收藏" : "收藏这道题";
        btn.classList.remove("pop");
        void btn.offsetWidth;
        btn.classList.add("pop");
        setTimeout(function () { btn.classList.remove("pop"); }, 420);
      };
    });
  }

  /* 做题页交给 algo-ui：同一套题面 / 编辑器 / 判分 / 运行记录，只把「回列表」指向题库 */
  function vProblem(app, id) {
    var AUI = root.MIAO_ALGO_UI;
    if (!AUI) {
      app.innerHTML = '<div class="container"><div class="algo-empty">题库界面没加载上，刷新一次再试。</div></div>';
      return;
    }
    AUI.vProblem(app, id, { base: "#/bank" });
  }

  root.MIAO_BANK_UI = { vList: vList, vProblem: vProblem, pageSize: PAGE_SIZE };
  if (typeof module === "object" && module.exports) module.exports = root.MIAO_BANK_UI;
})(typeof window !== "undefined" ? window : globalThis);
