/* 喵站 V1.2 · Hash 路由 + 视图 + 主题 + 本地状态
   V1.3 变更：整站去后端 —— 正文与题库改成 assets/data/ 下的静态文件（数据层 data.js），
   账号体系（登录 / 注册 / 好友 / 关注 / 申请老师 / 创作中心）整体删除，
   收藏、学习进度、考试成绩一律存本机 localStorage；「成为老师」挪到页脚，点开是邮箱。 */
(function () {
  "use strict";

  /* 教程正文与题库都在 assets/data/ 下，由 data.js 组装成 MIAO_DATA 与本地版 MIAO_API。
     代价写清楚：静态文件整包可下载，正文不再靠后端按窗下发；
     换来的是零依赖、离线可用、任何静态托管都能上。 */
  var DATA = window.MIAO_DATA || { categories: {}, tutorials: [] };
  var TUTS = DATA.tutorials || [];
  var API = window.MIAO_API;
  function algoUi() { return window.MIAO_ALGO_UI || null; }   /* 题库做题界面（#/bank）按需注入 */
  function algoEngine() { return !!(window.MIAO_ALGO_JUDGE && window.MIAO_EDITOR); }  /* 做题页才要沙箱与编辑器 */
  function videoUi() { return window.MIAO_VIDEO_UI || null; }  /* 视频界面脚本（video-ui.js）点「视频」才注入，同样每次现取 */

  /* 分类：层级对象 { 大类: [小类] } → 拍平成小类列表（供 chips/下拉/默认值） */
  function catList() {
    if (Array.isArray(DATA.categories)) return DATA.categories;
    var out = [];
    for (var k in DATA.categories) out = out.concat(DATA.categories[k] || []);
    return out;
  }

  /* ---------------- 本地数据对接层 ----------------
     方法名与以前对着后端那份保持一致（视图不用改），但没有任何网络请求：
     读数据走 data.js 的本地路由，收藏 / 进度 / 成绩走 localStorage。 */
  var BE = {
    ready: false,
    error: null,
    detail: null,
    loadMeta: function () {
      return API.get("/api/meta").then(function (d) {
        if (d.categories) DATA.categories = d.categories;
        /* 字母 / 音标 / 单词卡的数据不在首屏：点开那门课之后渲染时现从 window 上取（enPack） */
        return d;
      });
    },
    loadTutorials: function () {
      return API.get("/api/tutorials?size=50").then(function (d) {
        DATA.tutorials = d.items || [];
        TUTS = DATA.tutorials;
        return TUTS;
      });
    },
    /* 详情：目录 + 本机进度（课末考试已下线，不再合并历史考过的章节） */
    ensureTutorial: function (id) {
      return API.get("/api/tutorials/" + encodeURIComponent(id)).then(function (d) {
        var t = d.tutorial, i = -1;
        for (var k = 0; k < TUTS.length; k++) if (TUTS[k].id === t.id) i = k;
        t.locked = false;
        t.faved = !!d.faved;
        t.progress = d.progress || [];
        if (i >= 0) TUTS[i] = Object.assign({}, TUTS[i], t); else TUTS.push(t);
        BE.detail = t;
        return t;
      });
    },
    find: function (id) {
      for (var i = 0; i < TUTS.length; i++) if (TUTS[i].id === id) return TUTS[i];
      return null;
    },
    /* 章节正文：本地数据一次给完整一章（没有网络往返，不必再按字数切窗） */
    chapterWin: {},
    loadChapter: function (id, cid) {
      return API.get("/api/tutorials/" + encodeURIComponent(id) + "/chapters/" + encodeURIComponent(cid))
        .then(function (d) {
          var t = BE.find(id);
          if (!t) { t = { id: id, title: d.title, chapters: [] }; TUTS.push(t); }
          if (!t.chapters) t.chapters = [];
          var found = false;
          for (var i = 0; i < t.chapters.length; i++) {
            if (t.chapters[i].id === d.chapter.id) { t.chapters[i] = d.chapter; found = true; }
          }
          if (!found) t.chapters.push(d.chapter);
          BE.chapterWin[id + ":" + cid] = d.window || null;
          return d.chapter;
        });
    },
    boot: function () {
      return BE.loadMeta()
        .then(function () { return BE.loadTutorials(); })
        .then(function () { BE.ready = true; })
        .catch(function (e) {
          BE.error = e;
          console.error("[本地数据没加载上]", e);
        });
    }
  };
  window.MIAO_BE = BE;

  /* ---------------- 状态 ---------------- */
  var store = {
    get: function (k, dft) {
      try { var v = localStorage.getItem("miao_" + k); return v === null ? dft : JSON.parse(v); }
      catch (e) { return dft; }
    },
    set: function (k, v) {
      try { localStorage.setItem("miao_" + k, JSON.stringify(v)); }
      catch (e) { console.warn("本地存储写入失败（可能超出配额）", k, e); }
    }
  };

  /* 字号不再用滑杆，改成方框里直接写数字（默认 12）：8–48 都能写，
     超出去就夹回来，写坏了（空 / 字母）也退回默认值，界面不会因此变成 0 号字。
     这三个常量与 normFs 必须先于 state 初始化，否则 state.fs 会算出 NaN。 */
  var FS_MIN = 8, FS_MAX = 48, FS_DEFAULT = 12;
  function normFs(v) {
    var n = Number(v);
    if (!isFinite(n)) n = FS_DEFAULT;
    return Math.min(FS_MAX, Math.max(FS_MIN, Math.round(n)));
  }

  /* 语言：只切「界面框架」的文案（导航、齿轮、设置面板、页脚、首页列表），
     教程正文与课程标题是作者写的中文原文，不做机器翻译。
     每一项的名字用它自己的语言写（English 就写 English），切到哪一档都看得出是哪国话。 */
  var LANGS = [
    { k: "zh", nm: "中文", tag: "zh-CN" },
    { k: "en", nm: "English", tag: "en" },
    { k: "ko", nm: "한국어", tag: "ko" },
    { k: "ja", nm: "日本語", tag: "ja" }
  ];
  var LANG_OK = { zh: 1, en: 1, ko: 1, ja: 1 };
  var LANG_TAG = { zh: "zh-CN", en: "en", ko: "ko", ja: "ja" };

  /* 字体：字体名按语言给（中文写「宋体」、英文写 Serif），选中值只认下面这六个键，
     CSS 里 html[data-font="..."] 各自覆盖 --font；system 就是当下这套默认字栈。 */
  var FONTS = [
    { k: "system", nm: ["系统默认", "System", "시스템", "システム"] },
    { k: "sans", nm: ["黑体", "Sans", "고딕", "ゴシック"] },
    { k: "serif", nm: ["宋体", "Serif", "명조", "明朝"] },
    { k: "kai", nm: ["楷体", "Kai", "해서", "楷書"] },
    { k: "round", nm: ["圆体", "Rounded", "라운드", "丸ゴシック"] },
    { k: "mono", nm: ["等宽", "Mono", "고정폭", "等幅"] }
  ];
  var FONT_OK = { system: 1, sans: 1, serif: 1, kai: 1, round: 1, mono: 1 };

  /* 只剩阅读体验与本机学习数据：换设备或清缓存会丢，这是不要后端的代价 */
  var state = {
    theme: store.get("theme", "auto"),           // light | dark | pink | auto（pink 只作旧数据兼容）
    style: store.get("style", "miao"),           // miao（原版）| mac（苹果风）
    progress: store.get("progress", {}),         // {tid: [cid]} 学完哪些课
    favs: store.get("favs", []),                 // [tid] 本机收藏（与 data.js 同一个键）
    fs: normFs(store.get("fs", FS_DEFAULT)),     // 整站字号（导航、卡片、正文一起缩放）
    lang: LANG_OK[store.get("lang", "zh")] ? store.get("lang", "zh") : "zh",   // 界面文案语言
    font: FONT_OK[store.get("font", "system")] ? store.get("font", "system") : "system"   // 正文字体
  };

  /* 换主题 / 风格 / 字号 / 语言 / 字体只写这几个键：不要把内存里的 progress / favs 顺手重写一遍，
     否则另一个标签页（或直接改 localStorage 的脚本）刚写进去的进度会被旧内存覆盖。 */
  function saveTheme() {
    store.set("theme", state.theme);
    store.set("style", state.style);
    store.set("fs", state.fs);
    store.set("lang", state.lang);
    store.set("font", state.font);
  }
  function save() {
    saveTheme();
    store.set("progress", state.progress); store.set("favs", state.favs);
  }

  /* ---------------- 界面文案字典（四套语言） ----------------
     一行一个键，数组按 [中文, English, 한국어, 日本語] 排，下标就是 state.lang 的档位。
     只收「界面框架」的句子：导航、齿轮、设置面板、页脚、首页列表与卡片元信息。
     教程正文、课程标题、分类名一律不进这里 —— 那些是内容，不是界面文案，
     真要翻需要另做内容工程，不能靠一张字典假装全站已经会四国语言。 */
  var LANG_IX = { zh: 0, en: 1, ko: 2, ja: 3 };
  var STR = {
    "nav.home": ["首页", "Home", "홈", "ホーム"],
    "nav.video": ["视频", "Videos", "영상", "動画"],
    "nav.exam": ["考试", "Exams", "시험", "試験"],
    "nav.bank": ["题库", "Bank", "문제은행", "問題集"],
    "nav.slides": ["幻灯片", "Slides", "슬라이드", "スライド"],
    "nav.life": ["终生学习", "Lifelong", "평생 학습", "生涯学習"],
    "nav.search": ["搜索教程 / 章节标题 / 作者，回车搜索", "Search tutorials, chapters, authors — Enter",
      "튜토리얼 · 챕터 · 작성자 검색, Enter", "チュートリアル・章・著者を検索（Enter）"],
    "soon.msg": ["功能筹备中，上线后会第一时间放到这里喵~", "Coming soon — it will land right here.",
      "준비 중입니다. 곧 이 자리에 올라갑니다.", "準備中です。公開時にここへ追加します。"],
    "foot.copy": ["© 2026 喵站 Miao · 开源教程站，内容永久免费", "© 2026 Miao · Open-source tutorials, free forever",
      "© 2026 Miao · 오픈소스 튜토리얼, 영구 무료", "© 2026 Miao · オープンソース教材・永久無料"],
    "foot.join": ["加入我们", "Join us", "함께하기", "参加する"],
    "foot.sponsor": ["赞助", "Sponsor", "후원", "スポンサー"],

    "set.general": ["通用设置", "Settings", "일반 설정", "一般設定"],
    "set.close": ["关闭", "Close", "닫기", "閉じる"],
    "set.theme": ["外观主题", "Appearance", "화면 테마", "外観テーマ"],
    "set.light": ["浅色", "Light", "라이트", "ライト"],
    "set.dark": ["深色", "Dark", "다크", "ダーク"],
    "set.auto": ["跟随", "Auto", "자동", "自動"],
    "set.fs": ["整体字号", "Site font size", "전체 글자 크기", "全体の文字サイズ"],
    "set.lang": ["语言", "Language", "언어", "言語"],
    "set.font": ["字体", "Typeface", "글꼴", "フォント"],
    "set.style": ["页面风格", "Page style", "페이지 스타일", "ページスタイル"],
    "set.note": ["收藏、学习进度与考试成绩只存在这台设备的浏览器里",
      "Bookmarks and progress stay in this browser only",
      "즐겨찾기와 학습 진도는 이 브라우저에만 저장됩니다",
      "お気に入りと学習進捗はこのブラウザにのみ保存されます"],
    "skin.perf": ["性能", "Performance", "성능", "パフォーマンス"],
    "skin.perf.d": ["低消耗", "Light", "가벼움", "軽量"],
    "skin.miao": ["朴素", "Plain", "기본", "シンプル"],
    "skin.miao.d": ["中消耗", "Medium", "보통", "標準"],
    "skin.mac": ["精致", "Refined", "정교함", "上質"],
    "skin.mac.d": ["高消耗", "Heavy", "무거움", "高負荷"],
    "skin.soon": ["即将上线", "Coming soon", "곧 출시", "近日公開"],
    "skin.soon.msg": ["性能模式还在做，先占个位喵~", "Performance mode is still in the works.",
      "성능 모드는 준비 중입니다.", "パフォーマンスモードは準備中です。"],

    "sec.appearance": ["外观主题", "Appearance", "화면 테마", "外観テーマ"],
    "sec.notice": ["公告", "Notice", "공지", "お知らせ"],
    "sec.sponsor": ["赞助", "Sponsor", "후원", "スポンサー"],
    "sec.github": ["开源仓库", "Repository", "저장소", "リポジトリ"],
    "sec.join": ["加入我们", "Join us", "함께하기", "参加する"],
    "sec.record": ["学习记录", "Learning", "학습 기록", "学習記録"],
    "sec.advice": ["建议", "Contact", "문의", "お問い合わせ"],

    "notice.empty": ["暂无公告。", "No announcements yet.", "공지가 없습니다.", "お知らせはありません。"],
    "sponsor.p": ["所有内容永久免费、不用注册。觉得帮上你了，扫码请我喝杯奶茶喵～",
      "Everything is free and needs no sign-up. If it helped, scan the code and buy me a milk tea~",
      "모든 콘텐츠는 영구 무료이며 가입도 필요 없습니다. 도움이 되었다면 QR을 찍어 밀크티 한 잔 부탁드려요~",
      "すべて無料・登録不要です。役に立ったら QR を読み取ってミルクティーをごちそうしてください〜"],
    "github.p": ["站点源码与全部教程都在这一个仓库里。", "The site and every tutorial live in one repository.",
      "사이트 소스와 모든 튜토리얼이 이 저장소에 있습니다.", "サイトのソースと全チュートリアルはこのリポジトリにあります。"],
    "github.none": ["仓库地址还没登记，改 site.js 里的 github.url。",
      "Repo URL is not registered yet — set github.url in site.js.",
      "저장소 주소가 아직 없습니다. site.js의 github.url을 고치세요.",
      "リポジトリ URL が未登録です。site.js の github.url を設定してください。"],
    "github.star": ["给个星标", "Star it", "별 주기", "スターを付ける"],
    "join.p": ["想投稿教程、纠错或者当老师，写信给我。", "Want to contribute, fix a typo, or teach? Write to me.",
      "튜토리얼 기고·오탈자 제보·강의 참여는 메일로 보내 주세요.", "寄稿・誤りの指摘・講師参加はメールでご連絡ください。"],
    "mail.send": ["发邮件", "Send email", "메일 보내기", "メールを送る"],
    "rec.sum": ["学过 <b>{c}</b> 章（{t} 门课），收藏 <b>{f}</b> 门教程，收藏 <b>{v}</b> 条视频。",
      "Learned <b>{c}</b> chapters in {t} courses · <b>{f}</b> tutorials and <b>{v}</b> videos bookmarked.",
      "<b>{c}</b>개 장 학습({t}개 강좌) · 튜토리얼 <b>{f}</b>개, 영상 <b>{v}</b>개 즐겨찾기.",
      "<b>{c}</b> 章学習（{t} コース）・チュートリアル <b>{f}</b> 件、動画 <b>{v}</b> 件をお気に入り。"],
    "rec.row": ["{n} / {all} 章", "{n} / {all} chapters", "{n} / {all}장", "全 {n} / {all} 章"],
    "rec.row2": ["{n} 章", "{n} chapters", "{n}장", "全 {n} 章"],
    "rec.empty": ["还没有学过任何一课。点开任意一章读完，这里就会记上。",
      "Nothing learned yet. Finish any chapter and it shows up here.",
      "아직 학습한 장이 없습니다. 아무 장이나 끝까지 읽으면 여기에 기록됩니다.",
      "まだ学習記録がありません。章を最後まで読むとここに記録されます。"],
    "rec.export": ["导出进度", "Export", "내보내기", "エクスポート"],
    "rec.import": ["导入进度", "Import", "가져오기", "インポート"],
    "advice.p": ["投稿请通过电子邮箱联系我们", "For submissions, email us",
      "기고는 이메일로 연락 주세요", "寄稿はメールでご連絡ください"],

    "toast.theme": ["主题", "Theme", "테마", "テーマ"],
    "toast.style": ["页面风格", "Page style", "페이지 스타일", "ページスタイル"],
    "toast.lang": ["语言", "Language", "언어", "言語"],
    "toast.font": ["字体", "Typeface", "글꼴", "フォント"],
    "toast.fs": ["字号", "Font size", "글자 크기", "文字サイズ"],

    "home.title": ["首页", "Home", "홈", "ホーム"],
    "list.all": ["全部", "All", "전체", "すべて"],
    "list.collapse": ["收起分类", "Collapse", "접기", "カテゴリを閉じる"],
    "list.expand": ["展开分类", "Expand", "펼치기", "カテゴリを開く"],
    "list.empty": ["该分类下暂无教程", "No tutorials here yet",
      "이 카테고리에 튜토리얼이 없습니다", "このカテゴリに教材はまだありません"],
    "meta.chaps": ["共 {n} 章", "{n} chapters", "{n}개 장", "全 {n} 章"],
    "meta.learned": ["本机已学 {n}/{m} 章", "{n}/{m} chapters learned",
      "이 기기에서 {n}/{m}장 학습", "この端末で {n}/{m} 章学習"],
    "meta.learned1": ["本机已学 {n} 章", "{n} chapters learned", "이 기기에서 {n}장 학습", "この端末で {n} 章学習"],
    "meta.none": ["还没开始", "Not started", "시작 전", "未着手"],
    "meta.nodiff": ["未标难度", "Unrated", "난이도 미표기", "難易度未設定"]
  };
  function T(k, vars) {
    var row = STR[k];
    if (!row) return k;
    var s = row[LANG_IX[state.lang]];
    if (s === undefined || s === null || s === "") s = row[0];
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, w) {
      return vars[w] === undefined || vars[w] === null ? m : vars[w];
    });
    return s;
  }

  /* ---------------- 工具 ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------------- 正文行内标记 ----------------
     教程正文是纯文本（先 esc 再拼 HTML），这里只认三种写法：
       **重点**      → 加下划线（横杠在字的下面）
       网址          → 蓝色可点击，新窗口打开
       第 N 课       → 蓝色可点击，跳到本教程那一章（章号来自课程目录，认不出或同号多章就保持原样）
     渲染前先 setInlineRefs() 告诉它当前教程和章号表。 */
  var INLINE = { tutId: "", byNo: {} };
  function setInlineRefs(tutId, chapters) {
    var byNo = {};
    (chapters || []).forEach(function (c) {
      var m = /^第\s*(\d{1,2})\s*课/.exec(c.title || "");
      if (!m) return;
      var no = m[1];
      if (byNo[no] && byNo[no] !== c.id) byNo[no] = "";      // 三节「第 0 课」这种同号多章，不猜
      else byNo[no] = c.id;
    });
    INLINE = { tutId: tutId || "", byNo: byNo };
  }
  var INLINE_RE = new RegExp([
    "(\\*\\*[^*\\n]+\\*\\*)",                                       // 1 重点
    "(`[^`\\n]+`)",                                                 // 2 行内代码
    "(\\[([^\\]\\n]+)\\]\\(((?:https?:\\/\\/|www\\.)[^\\s)]+)\\))",      // 3 整段 / 4 文字 / 5 地址
    "((?:https?://|www\\.)[^\\s<>（），。；！？]+" +
      "|(?:[a-z][a-z0-9-]*\\.)+(?:org|com|cn|net|io|dev|edu)(?:/[^\\s<>（），。；]*)?)",   // 6 网址
    "(第\\s*(\\d{1,2})\\s*课)"                                       // 7 整段 / 8 课号
  ].join("|"), "g");
  function inlineHtml(text) {
    return esc(text).replace(INLINE_RE, function (all, em, code, link, label, linkUrl, url, ref, no) {
      if (em) return '<span class="em">' + em.slice(2, -2) + "</span>";
      if (code) return '<code class="md-code">' + code.slice(1, -1) + "</code>";
      if (link) {
        var lh = /^https?:\/\//.test(linkUrl) ? linkUrl : "https://" + linkUrl;
        return '<a class="art-link" href="' + lh + '" target="_blank" rel="noopener noreferrer">' + label + "</a>";
      }
      if (url) {
        var href = /^https?:\/\//.test(url) ? url : "https://" + url;
        return '<a class="art-link" href="' + href + '" target="_blank" rel="noopener noreferrer">' + url + "</a>";
      }
      var id = INLINE.byNo[no];
      if (!id) return all;
      return '<a class="art-link" href="#/read/' + encodeURIComponent(INLINE.tutId) + "/" + encodeURIComponent(id) + '">' + all + "</a>";
    });
  }
  /* 开源平台式计数：1.2k / 12.8k / 1.3M */
  function fmtStat(n) {
    n = Number(n) || 0;
    if (n < 1000) return String(n);
    if (n < 1000000) {
      var k = (n / 1000).toFixed(1);
      return (k.slice(-2) === ".0" ? k.slice(0, -2) : k) + "k";
    }
    var m = (n / 1000000).toFixed(1);
    return (m.slice(-2) === ".0" ? m.slice(0, -2) : m) + "M";
  }
  /* 星标计数徽章（开源平台风格）：★ 1.2k */
  function starBadge(n, on, title) {
    return '<span class="star-badge' + (on ? " on" : "") + '"' + (title ? ' title="' + esc(title) + '"' : "") +
      '><i class="star-ico">★</i>' + fmtStat(n) + "</span>";
  }
  /* 站内资源地址：数据文件一律写 /assets/...，双击直开（file://）时要去掉开头的 / */
  function url(p) { return window.MIAO_URL ? window.MIAO_URL(p) : p; }
  function tut(id) { for (var i = 0; i < TUTS.length; i++) if (TUTS[i].id === id) return TUTS[i]; return null; }
  function chap(t, cid) { for (var i = 0; i < t.chapters.length; i++) if (t.chapters[i].id === cid) return t.chapters[i]; return null; }
  function doneSet(tid) { return state.progress[tid] || []; }
  function isDone(tid, cid) { return doneSet(tid).indexOf(cid) >= 0; }
  function tutProgress(t) { return t.chapters.length ? Math.round(doneSet(t.id).length / t.chapters.length * 100) : 0; }
  /* 卡片上那句「人在学」换成真在本机发生的事：学了几章 / 收藏没收藏 */
  function localNote(t) {
    var n = (state.progress[t.id] || []).length;
    if (!n) return T("meta.none");
    var all = (t.chapters || []).length || t.chaps || 0;
    return all ? T("meta.learned", { n: n, m: all }) : T("meta.learned1", { n: n });
  }

  /* 账号体系（登录 / 注册 / 用户资料 / 关注与好友 / 创作中心）已随后端整体删除，此处不留占位 */

  /* ---------------- 元信息行（卡片 · 教程页顶 · 右侧信息卡共用） ----------------
     以前「入门」这个标签在三处长三种样子（卡片与教程页是 .badge 胶囊，而 .badge 又被
     考场面板的计数块占着，右侧信息卡干脆是纯文本），而且卡片那一行既不能缩
     也不会省略：实测要塞 261~350px，格子只有 221px，flex 就把文字压成上下两三行。
     现在一行摆平、从左到右：难度徽章与「共 N 章」永远不缩，作者先缩、进度次之，缩不下的
     出省略号。 */
  function diffBadge(t) { return '<span class="diff">' + esc(t.diff || T("meta.nodiff")) + "</span>"; }
  function metaSep() { return '<span class="m-sep">·</span>'; }
  /* opts.author=false 的场合（首页卡片）不摆作者：格子最窄只有 221px，而
     「Microsoft 原文 · 喵站译」独占 213px —— 省略到底就剩「Mi…」，摆一个读不出
     东西的位置不如不摆。作者全名在教程页顶的元信息行与右侧信息卡都有。 */
  function tutMeta(t, opts) {
    opts = opts || {};
    var n = (t.chapters || []).length || t.chaps || 0;
    var bits = ['<span class="m-item m-fix">' + T("meta.chaps", { n: n }) + "</span>",
      '<span class="m-item">' + esc(localNote(t)) + "</span>"];
    if (opts.author) bits.push('<span class="m-item" title="' + esc(t.author) + '">' + esc(t.author) + "</span>");
    if (opts.tail) bits.push(opts.tail);
    return '<div class="t-meta">' + diffBadge(t) + bits.join(metaSep()) + "</div>";
  }

  function toast(msg) {
    var box = $("#toast");
    var el = document.createElement("div");
    el.className = "toast-item"; el.textContent = msg;
    box.appendChild(el);
    setTimeout(function () { el.style.opacity = "0"; el.style.transition = "opacity .4s"; }, 1800);
    setTimeout(function () { el.remove(); }, 2300);
  }

  /* 视频界面（video-ui.js，点「视频」才注入）要弹提示就复用这一个 toast，
     不另起一份实现，免得两套提示的样式与时长在各页面上对不齐。 */
  window.MIAO_TOAST = toast;

  /* 直接前往登录页（带回跳地址） */

  /* 登录引导弹层（游客受限动作） */


  /* 编辑资料弹层：头像（上传 / 预设底色）+ 昵称 + 个人描述 */


  /* ---------------- 主题 ---------------- */
  /* matchMedia 缺失时（老浏览器 / 测试环境）降级为浅色，避免整站初始化中断 */
  var mq = (typeof window.matchMedia === "function") ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  /* 手改 localStorage 塞进一个不存在的主题名时，data-theme 会变成谁都不匹配的串，
     页面静默退回 :root 且开关上看不出问题 —— 所以这里认表，不认就直接当 auto。 */
  var THEME_OK = { light: 1, dark: 1, pink: 1, auto: 1 };
  var STYLE_OK = { miao: 1, mac: 1 };

  function applyTheme() {
    var t = THEME_OK[state.theme] ? state.theme : "auto";
    if (t === "auto") {
      t = (mq && mq.matches) ? "dark" : "light";
    }
    var st = STYLE_OK[state.style] ? state.style : "miao";
    var lg = LANG_OK[state.lang] ? state.lang : "zh";
    var ft = FONT_OK[state.font] ? state.font : "system";
    document.documentElement.setAttribute("data-theme", t);
    document.documentElement.setAttribute("data-style", st);
    /* 语言与字体走属性，样式表里 html[data-font="…"] 各自覆盖 --font —— 不在 JS 里拼字栈 */
    document.documentElement.setAttribute("data-lang", lg);
    document.documentElement.setAttribute("data-font", ft);
    document.documentElement.style.setProperty("--fs-base", state.fs + "px");
    $all("#segInMenu button").forEach(function (b) { b.classList.toggle("on", b.dataset.t === state.theme); });
    $all(".skin-opt").forEach(function (b) {
      var on = b.dataset.skin === st;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    /* 字号方框：正在打字的那一格不回写，否则想打「12」时刚敲下「1」就被夹成 8 */
    ["gearFsNum", "setFsNum"].forEach(function (id) {
      var n = document.getElementById(id);
      if (n && n !== document.activeElement) n.value = state.fs;
    });
  }
  function setTheme(t) { state.theme = t; saveTheme(); applyTheme(); }
  function setStyle(s) { state.style = STYLE_OK[s] ? s : "miao"; saveTheme(); applyTheme(); }
  function setFs(px) { state.fs = normFs(px); saveTheme(); applyTheme(); }
  function setFont(f) { state.font = FONT_OK[f] ? f : "system"; saveTheme(); applyTheme(); }

  /* 静态骨架：index.html 里带 data-i18n 的那几处（导航四颗、页脚三处）与 html lang 属性。
     视图里的文案不在这里 —— 那些跟着各自的重画走。 */
  function applyLang() {
    var lg = LANG_OK[state.lang] ? state.lang : "zh";
    document.documentElement.setAttribute("lang", LANG_TAG[lg]);
    $all("[data-i18n]").forEach(function (el) { el.textContent = T(el.getAttribute("data-i18n")); });
    var ns = $("#navSearch");
    if (ns) ns.setAttribute("placeholder", T("nav.search"));
  }

  /* 换语言：属性、静态文案、齿轮菜单、打开着的设置面板、首页列表一起换 —— 不整页刷新，
     滚动位置与菜单开关状态都不用重来；正文是作者写的中文原文，不动。 */
  function setLang(l) {
    state.lang = LANG_OK[l] ? l : "zh";
    saveTheme();
    applyTheme();
    applyLang();
    renderNavRight(); bindDrops(); bindNavSoon();
    var r = parseHash();
    if ((r.seg.length === 0 || r.seg[0] === "category") && $("#tutList")) vCategory(r.params);
  }

  /* 字号方框：写的时候在范围内就立刻生效；失焦或回车时把格子里的字规范化；
     右边那对自绘箭头按一下 ±1（原生转轮在各家浏览器里颜色跟不住主题，已经藏掉）。 */
  function bindFsNum(inp) {
    if (!inp) return;
    inp.oninput = function () {
      var v = parseInt(inp.value, 10);
      if (isFinite(v) && v >= FS_MIN && v <= FS_MAX) setFs(v);
    };
    inp.onchange = function () { inp.value = state.fs; };
    inp.onblur = function () { setFs(inp.value); inp.value = state.fs; };
    inp.onkeydown = function (e) { if (e.key === "Enter") inp.blur(); };
    /* 齿轮菜单靠 document 的 click 关掉：输入框上按一下别把菜单一起关了 */
    inp.onclick = function (e) { e.stopPropagation(); };
    inp.onmousedown = function (e) { e.stopPropagation(); };
    /* 没有箭头了：只有「填数字」这一条路走 */

  }
  if (mq && mq.addEventListener) mq.addEventListener("change", function () {
    if (state.theme === "auto") applyTheme();
  });

  /* ---------------- 导航栏 ---------------- */
  var GEAR_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>';



  /* 导航栏里「首页」右边那四个入口（视频 / 考试 / 幻灯片 / 终生学习）的点击：
     视频与题库已经是真页面（#/video、#/bank），这里只管剩下三个占位入口
     （考试 / 幻灯片 / 终生学习）—— 点了给一句到位的提示，不留死链，也不假装有内容。
     以后内容页做好，把它们在 index.html 里换成真路由即可，样式不用动。 */
  function bindNavSoon() {
    $all(".nav-links .nav-soon").forEach(function (a) {
      a.onclick = function (e) {
        e.preventDefault();
        toast(T(a.getAttribute("data-i18n") || "nav.slides") + "：" + T("soon.msg"));
      };
    });
  }

  function renderNavRight() {
    $("#navRight").innerHTML =
      '<div class="drop-wrap">' +
      '<button class="icon-btn" id="gearBtn" title="' + T("set.general") + '" aria-label="' + T("set.general") + '">' + GEAR_SVG + "</button>" +
      '<div class="dropdown hidden" id="gearMenu">' +
      /* 这一项原来是「公告」，现在换成「通用设置」：外观主题、公告、赞助、开源仓库、加入我们、
         学习记录、建议七栏都在那个面板里。齿轮这一排只留「浅 / 深 / 跟随」与字号两个快捷开关。 */
      '<button class="dd-item" id="settingsItem" type="button">' + T("set.general") + "</button>" +
      '<div class="dd-sep"></div>' +
      '<div class="dd-title">' + T("set.theme") + "</div>" +
      '<div class="seg" id="segInMenu">' +
      '<button data-t="light" title="' + T("set.light") + '">' + T("set.light") + "</button>" +
      '<button data-t="dark" title="' + T("set.dark") + '">' + T("set.dark") + "</button>" +
      '<button data-t="auto" title="' + T("set.auto") + '">' + T("set.auto") + "</button>" +
      "</div>" +
      '<div class="dd-title">' + T("set.fs") + "</div>" +
      '<div class="fs-row">' + fsBox("gearFsNum") + '<span class="fs-unit">px</span></div>' +
      '<div class="dd-sep"></div>' +
      '<div class="dd-title muted" id="gearNote">' + T("set.note") + "</div>" +
      "</div></div>";
    bindDrops();
    applyTheme();
  }

  function bindDrops() {
    var gm = $("#gearMenu"), gb = $("#gearBtn");
    if (gb) gb.onclick = function (e) { e.stopPropagation(); gm.classList.toggle("hidden"); };
    $all("#segInMenu button").forEach(function (b) {
      b.onclick = function () { setTheme(b.dataset.t); toast(T("toast.theme") + "：" + b.textContent); };
    });
    bindFsNum($("#gearFsNum"));
    var si = $("#settingsItem");
    if (si) si.onclick = function (e) {
      e.stopPropagation();
      $all(".dropdown").forEach(function (d2) { d2.classList.add("hidden"); });
      openSettings("notice");
    };
  }

  /* ---------------- 通用设置 ----------------
     齿轮里那一项点开的是这一个面板，七栏：外观主题 / 公告 / 赞助 / 开源仓库 / 加入我们 /
     学习记录 / 建议。左边选一栏、右边出内容，默认落在公告。
     「赞助」与「加入我们」原来挂在页脚，「公告」原来是齿轮里单独一项 —— 现在都收进这里，
     页脚那两个按钮和齿轮那一项一起删掉，不留两处入口。
     「外观主题」是这一轮新加的：齿轮只负责明暗三档（浅 / 深 / 跟随），
     miao / mac 两套完整风格、语言、字体与整站字号都收在这一栏里。 */
  var SET_SECTIONS = [
    { k: "appearance", nm: "sec.appearance" },
    { k: "notice", nm: "sec.notice" },
    { k: "sponsor", nm: "sec.sponsor" },
    { k: "github", nm: "sec.github" },
    { k: "join", nm: "sec.join" },
    { k: "record", nm: "sec.record" },
    { k: "advice", nm: "sec.advice" }
  ];
  var SET_POP = null, SET_KEY = "notice";

  function contactMail() {
    var c = (API._local && API._local.site && API._local.site.contact) || {};
    return c.email || "m15781851831@163.com";
  }
  function siteField(k, dft) {
    var s = (API._local && API._local.site) || {};
    return s[k] || dft;
  }

  /* 本机存储的键（总表在 data.js 注释里）：导出与导入只认这几个，别的一律不碰 */
  var SNAPSHOT_KEYS = ["miao_theme", "miao_style", "miao_fs", "miao_lang", "miao_font",
    "miao_progress", "miao_favs", "miao_video_favs"];

  function snapshot() {
    var data = {};
    SNAPSHOT_KEYS.forEach(function (k) {
      var raw = null;
      try { raw = localStorage.getItem(k); } catch (e) { raw = null; }
      if (raw === null) return;
      try { data[k] = JSON.parse(raw); } catch (e) { data[k] = raw; }
    });
    return { app: "喵站", kind: "miao-progress", version: 1, at: new Date().toISOString(), data: data };
  }
  function snapshotText() { return JSON.stringify(snapshot(), null, 2); }

  /* 读回来：先验结构，再只写认得的键；state 与主题跟着刷新，不然界面还对着旧数字 */
  function loadSnapshot(obj, write) {
    if (!obj || typeof obj !== "object" || obj.kind !== "miao-progress" || !obj.data || typeof obj.data !== "object") {
      return { ok: false, why: "这份文件不是喵站导出的进度（认不出 kind = miao-progress）" };
    }
    var keys = Object.keys(obj.data).filter(function (k) { return SNAPSHOT_KEYS.indexOf(k) >= 0; });
    if (!keys.length) return { ok: false, why: "文件里一个喵站的键都没有，可能是空文件" };
    if (!write) return { ok: true, keys: keys };
    keys.forEach(function (k) {
      try { localStorage.setItem(k, JSON.stringify(obj.data[k])); } catch (e) { /* 配额满了就认了 */ }
    });
    state.theme = store.get("theme", "auto");
    state.fs = normFs(store.get("fs", FS_DEFAULT));
    state.style = store.get("style", "miao");
    state.lang = LANG_OK[store.get("lang", "zh")] ? store.get("lang", "zh") : "zh";
    state.font = FONT_OK[store.get("font", "system")] ? store.get("font", "system") : "system";
    state.progress = store.get("progress", {});
    state.favs = store.get("favs", []);
    applyTheme();
    applyLang();                 /* 语言也读回来了：导航、页脚、齿轮菜单一起跟着换 */
    renderNavRight(); bindDrops(); bindNavSoon();
    return { ok: true, keys: keys };
  }

  /* 学习记录读的是本机存着的那份（store.get 直接落 localStorage），不是内存里的 state：
     这一栏报的是「到底存下来了什么」，别的标签页或导入刚写进去的东西也要看得见。
     标题拿目录里的现成名字。 */
  function learnRows() {
    var prog = store.get("progress", {}), rows = [];
    Object.keys(prog || {}).forEach(function (tid) {
      var n = (prog[tid] || []).length;
      if (!n) return;
      var t = tut(tid);
      rows.push({ title: t ? t.title : tid, n: n, all: t && t.chapters ? t.chapters.length : 0 });
    });
    rows.sort(function (a, b) { return b.n - a.n; });
    return rows;
  }
  function learnTotals() {
    var rows = learnRows(), chaps = 0;
    rows.forEach(function (r) { chaps += r.n; });
    return {
      tuts: rows.length, chaps: chaps, favs: (store.get("favs", []) || []).length,
      vfavs: (API.videoFavs ? API.videoFavs() : []).length, keys: SNAPSHOT_KEYS.length
    };
  }

  /* 语言 / 字体在面板上各占一行：左边名字，右边一个原生下拉列表（见 selectHtml）。
     以前是「点开弹一层独立 UI」，第十轮改成下拉列表了。 */
  function langName(k) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].k === k) return LANGS[i].nm;
    return LANGS[0].nm;
  }
  function fontName(k) {
    var ix = LANG_IX[state.lang];
    for (var i = 0; i < FONTS.length; i++) if (FONTS[i].k === k) return FONTS[i].nm[ix];
    return FONTS[0].nm[ix];
  }

  /* 语言 / 字体改成**原生下拉列表**（2026-12-12 第十轮）：一行一个 <select>，
     展开是浏览器自己的列表，不再是居中弹出来的那一层。
     选项文字仍是各自的语言（English / 한국어 / 日本語）、各自的字体（宋体就用宋体排），
     所以 option 上带 lang / data-font，样式表里也有对应的 font-family。 */
  function selectHtml(id, opts, cur, kind, label) {
    return '<span class="set-select-wrap">' +
      '<select class="set-select" id="' + id + '" aria-label="' + esc(label) + '"' +
      (kind === "font" ? ' data-font="' + cur + '"' : "") + ">" +
      opts.map(function (o) {
        return '<option value="' + o.v + '"' + (o.tag ? ' lang="' + o.tag + '"' : "") +
          (kind === "font" ? ' data-font="' + o.v + '"' : "") +
          (o.v === cur ? " selected" : "") + ">" + esc(o.nm) + "</option>";
      }).join("") + "</select></span>";
  }

  /* 字号就是一个能填数字的方框：不带上下箭头（参考里也只能填），
     px 写在右边、弱色。原生转轮一律藏掉，免得深色下露出两条黑箭头。 */
  function fsBox(id) {
    return '<input class="fs-num" id="' + id + '" type="number" inputmode="numeric" step="1" min="' + FS_MIN +
      '" max="' + FS_MAX + '" value="' + state.fs + '" aria-label="' + T("set.fs") + '">';
  }

  /* 每一栏就三段：标题、要写的字、能点的动作。
     他这一轮点掉的：公告不要再套一层卡片、复制地址那种按钮全删、每栏底下那些小字说明一律不要。 */
  function setBodyHtml(k) {
    if (k === "appearance") {
      /* 两项一行一个下拉（语言 / 字体），再加页面风格三张卡与整体字号方框。 */
      function skinCard(key, name, desc, soon) {
        return '<button type="button" class="skin-opt' + (soon ? " soon" : "") + '" data-skin="' + key +
          '" aria-pressed="false"' + (soon ? ' aria-disabled="true"' : "") + ">" +
          '<span class="skin-swatch ' + key + '" aria-hidden="true"><i></i><i></i><i></i></span>' +
          '<span class="skin-copy"><b>' + name + "</b><span>" + desc + "</span>" +
          (soon ? '<em class="skin-soon">' + T("skin.soon") + "</em>" : "") +
          "</span></button>";
      }
      return '<div class="set-group">' +
        '<div class="set-rows">' +
        '<div class="set-row">' +
        '<span class="set-row-k">' + T("set.lang") + "</span>" +
        '<span class="set-row-v">' + selectHtml("setLangSel",
          LANGS.map(function (l) { return { v: l.k, nm: l.nm, tag: l.tag }; }),
          state.lang, "lang", T("set.lang")) + "</span></div>" +
        '<div class="set-row">' +
        '<span class="set-row-k">' + T("set.font") + "</span>" +
        '<span class="set-row-v">' + selectHtml("setFontSel",
          FONTS.map(function (f) { return { v: f.k, nm: f.nm[LANG_IX[state.lang]] }; }),
          state.font, "font", T("set.font")) + "</span></div>" +
        "</div>" +
        "</div>" +
        '<div class="set-group">' +
        '<div class="set-label">' + T("set.style") + "</div>" +
        '<div class="skin-grid" id="setSkin">' +
        skinCard("perf", T("skin.perf"), T("skin.perf.d"), true) +
        skinCard("miao", T("skin.miao"), T("skin.miao.d")) +
        skinCard("mac", T("skin.mac"), T("skin.mac.d")) +
        "</div>" +
        "</div>" +
        '<div class="set-group">' +
        '<div class="set-rows">' +
        '<div class="set-row">' +
        '<span class="set-row-k">' + T("set.fs") + "</span>" +
        '<span class="set-row-v">' + fsBox("setFsNum") + '<span class="fs-unit">px</span></span>' +
        "</div></div>" +
        "</div>";
    }
    if (k === "notice") {
      var list = siteField("announcements", []);
      return list.length ? list.map(function (a) {
        /* 标题占一行，正文另起一行 —— 不要「喵站公告 你好这里是…」挤在同一行 */
        return '<p class="set-p"><b class="set-note-t">' + esc(a.title) + "</b>" + esc(a.body) + "</p>";
      }).join("") : '<p class="set-p">' + T("notice.empty") + "</p>";
    }
    if (k === "sponsor") {
      /* 懒加载：这张收款码只有点开「赞助」这一栏才会被创建，平时零请求 */
      return '<p class="set-p">' + T("sponsor.p") + "</p>" +
        '<div class="sponsor-qr"><img src="' + url("assets/img/donate-qr.png") + '" alt="微信收款码"></div>';
    }
    if (k === "github") {
      var g = siteField("github", {});
      if (!g.url) return '<p class="set-p">' + T("github.none") + "</p>";
      return '<p class="set-p">' + T("github.p") + "</p>" +
        '<div class="set-line"><a class="set-code" href="' + esc(g.url) + '" target="_blank" rel="noopener noreferrer">' +
        esc(g.repo) + "</a></div>" +
        '<div class="set-ops"><a class="btn btn-soft btn-sm" href="' + esc(g.url) + '/stargazers" target="_blank" rel="noopener noreferrer">' +
        T("github.star") + "</a></div>";
    }
    if (k === "join") {
      var m = contactMail();
      return '<p class="set-p">' + T("join.p") + "</p>" +
        '<div class="mail-line"><b>' + esc(m) + '</b>' +
        '<a class="btn btn-primary btn-sm" href="mailto:' + esc(m) + '">' + T("mail.send") + "</a></div>";
    }
    if (k === "record") {
      var tot = learnTotals(), rows = learnRows();
      return '<p class="set-p">' + T("rec.sum", { c: tot.chaps, t: tot.tuts, f: tot.favs, v: tot.vfavs }) + "</p>" +
        (rows.length ? '<ul class="set-list">' + rows.map(function (r) {
          return "<li><span>" + esc(r.title) + "</span><b>" +
            (r.all ? T("rec.row", { n: r.n, all: r.all }) : T("rec.row2", { n: r.n })) + "</b></li>";
        }).join("") + "</ul>"
          : '<p class="set-p">' + T("rec.empty") + "</p>") +
        '<div class="set-ops"><button class="btn btn-primary btn-sm" id="setExport" type="button">' + T("rec.export") + "</button>" +
        '<label class="btn btn-ghost btn-sm" for="setImport">' + T("rec.import") + "</label>" +
        '<input type="file" id="setImport" accept="application/json,.json"></div>' +
        '<textarea class="input set-json hidden" id="setJson" rows="6" spellcheck="false" aria-label="进度 JSON"></textarea>';
    }
    var m2 = contactMail();
    return '<p class="set-p">' + T("advice.p") + "</p>" +
      '<div class="set-mail"><a href="mailto:' + esc(m2) + '">' + esc(m2) + "</a></div>";
  }

  function setBodyBind(k, box) {
    if (k === "appearance") {
      /* 下拉列表：change 就生效，不刷新页面。
         换语言要把整块面板重画（七栏名字、标题、关闭钮全得跟着换）；
         换字体只动 <html data-font>，把下拉自己的字栈也换掉就够，不重画。 */
      var lsel = $("#setLangSel", box);
      if (lsel) lsel.onchange = function () {
        var v = lsel.value;
        setLang(v);
        toast(T("toast.lang") + "：" + langName(v));
        if (SET_POP) openSettings(SET_KEY);
      };
      var fsel = $("#setFontSel", box);
      if (fsel) fsel.onchange = function () {
        var v = fsel.value;
        setFont(v);
        fsel.setAttribute("data-font", FONT_OK[v] ? v : "system");
        toast(T("toast.font") + "：" + fontName(v));
      };
      $all(".skin-opt", box).forEach(function (b) {
        b.onclick = function () {
          if (b.classList.contains("soon")) { toast(T("skin.soon.msg")); return; }
          setStyle(b.dataset.skin);
          toast(T("toast.style") + "：" + b.querySelector("b").textContent);
        };
      });
      bindFsNum($("#setFsNum", box));
      applyTheme();
      return;
    }
    if (k !== "record") return;
    var ex = $("#setExport", box);
    if (ex) ex.onclick = function () {
      var txt = snapshotText(), ta = $("#setJson", box);
      var name = "miao-progress-" + new Date().toISOString().slice(0, 10) + ".json";
      ta.classList.remove("hidden"); ta.value = txt;
      var ok = false;
      try {
        var blob = new Blob([txt], { type: "application/json" });
        var href = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = href; a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(href); }, 4000);
        ok = true;
      } catch (e) { ok = false; }
      toast(ok ? "已导出 " + name + "（下面这份文本也能直接复制）" : "这个环境里下载没被放行，用下面选中的文本手动存一份");
    };
    var im = $("#setImport", box);
    if (im) im.onchange = function () {
      var f = im.files && im.files[0];
      if (!f) return;
      var fr = new FileReader();
      fr.onload = function () {
        var obj = null;
        try { obj = JSON.parse(String(fr.result)); }
        catch (e) { toast("这份文件不是合法 JSON：" + e.message); return; }
        var r = loadSnapshot(obj, true);
        if (!r.ok) { toast(r.why); return; }
        toast("已导入 " + r.keys.length + " 项：" + r.keys.join("、"));
        renderSetBody("record");            /* 计数与清单按新数据重算，别让人对着旧数字 */
      };
      fr.onerror = function () { toast("文件没读出来"); };
      fr.readAsText(f);
      im.value = "";
    };
  }

  function renderSetBody(k) {
    var box = $("#setBody");
    if (!box) return;
    box.innerHTML = setBodyHtml(k);
    setBodyBind(k, box);
  }

  function openSettings(key) {
    SET_KEY = key || "notice";
    closeSettings();
    /* 正在淡出的旧面板直接摘掉：否则这 170ms 里 DOM 里有两份 set-pop，
       查询与点击都会先碰到旧的那一份（换语言 / 换字体时会重画面板，就是这条路径）。 */
    $all(".mask").forEach(function (m) {
      if (m.querySelector(".set-pop")) m.remove();
    });
    var mask = document.createElement("div");
    mask.className = "mask";
    mask.innerHTML =
      '<div class="card set-pop">' +
      '<div class="set-head"><h3>' + T("set.general") + "</h3>" +
      '<button class="btn btn-ghost btn-sm" id="setClose" type="button">' + T("set.close") + "</button></div>" +
      '<div class="set-wrap">' +
      '<div class="set-nav">' + SET_SECTIONS.map(function (s) {
        return '<button class="set-nav-item' + (s.k === SET_KEY ? " on" : "") + '" type="button" data-k="' + s.k +
          '">' + T(s.nm) + "</button>";
      }).join("") + "</div>" +
      '<div class="set-body" id="setBody"></div>' +
      "</div></div>";
    document.body.appendChild(mask);
    SET_POP = mask;
    $("#setClose", mask).onclick = closeSettings;
    mask.onclick = function (e) { if (e.target === mask) closeSettings(); };
    $all(".set-nav-item", mask).forEach(function (b) {
      b.onclick = function () {
        SET_KEY = b.dataset.k;
        $all(".set-nav-item", mask).forEach(function (x) { x.classList.toggle("on", x === b); });
        renderSetBody(SET_KEY);
      };
    });
    renderSetBody(SET_KEY);
  }
  function closeSettings() {
    if (!SET_POP) return;
    var node = SET_POP;
    SET_POP = null;                    /* 先摘引用：淡出这 170ms 里再开一次也不会开到旧壳上 */
    node.classList.add("closing");
    setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 170);
  }
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (SET_POP) closeSettings();
  });

  /* 路由一跳就把面板收掉：进度、收藏都在变，留着对着旧数字没意义 */
  window.MIAO_CLOSE_SETTINGS = closeSettings;

  /* ---------------- 页脚那两个独立弹层 ----------------
     「加入我们」与「赞助」各开各的，不进通用设置面板。内容取自同一份登记：
     邮箱在 site.js 的 contact，收款码是 assets/img/donate-qr.png（只有点开才创建 img，平时零请求）。 */
  var FOOT_POP = null;
  function footOpen(el, html) {
    footClose();
    el.className = "mask";
    el.innerHTML = html;
    FOOT_POP = el;
    var x = $(".fp-close", el);
    if (x) x.onclick = footClose;
    el.onclick = function (e) { if (e.target === el) footClose(); };
  }
  function footClose() {
    if (!FOOT_POP) return;
    FOOT_POP.className = "hidden";
    FOOT_POP.innerHTML = "";
    FOOT_POP = null;
  }
  function openJoin() {
    var el = $("#joinPop");
    if (!el) return;
    var m = contactMail();
    footOpen(el,
      '<div class="modal card">' +
      "<h3>加入我们</h3>" +
      "<p>喵站不用注册、也没有后台管理：想投稿教程、纠错或者当老师，写信给我。</p>" +
      '<div class="mail-line"><b>' + esc(m) + "</b>" +
      '<a class="btn btn-primary btn-sm" href="mailto:' + esc(m) + '">发邮件</a></div>' +
      '<button class="btn btn-ghost btn-sm fp-close" type="button">关闭</button></div>');
  }
  function openSponsor() {
    var el = $("#sponsorPop");
    if (!el) return;
    footOpen(el,
      '<div class="modal card">' +
      "<h3>赞助喵站</h3>" +
      "<p>所有内容永久免费、不用注册。觉得帮上你了，扫码请我喝杯奶茶喵～</p>" +
      '<div class="sponsor-qr"><img src="' + url("assets/img/donate-qr.png") + '" alt="微信收款码"></div>' +
      '<button class="btn btn-ghost btn-sm fp-close" type="button">关闭</button></div>');
  }
  /* 换页时把页脚弹层也收掉，别留一块盖在新页面上 */
  window.MIAO_CLOSE_FOOT = footClose;

  document.addEventListener("click", function (e) {
    $all(".dropdown").forEach(function (d) { d.classList.add("hidden"); });
    /* 页脚的「成为老师」「赞助」两个按钮已经删掉（那两栏搬进通用设置），这里不再代管它们的点击 */
    var eye = e.target && e.target.closest ? e.target.closest("[data-eye]") : null;
    if (eye) {
      e.preventDefault(); e.stopPropagation();
      var tt = tut(eye.dataset.eye);
      if (tt) openImagePreview(tt);
      return;
    }

  });

  /* ---------------- 通用组件 ---------------- */
  function coverCls(t) { return "cover cg-" + t.id; }

  /* 三处展示图：thumb=我的作品缩略图 / card=首页卡片图 / hero=教程页完整图
     取值链：对应字段 → cover → 首字母色块 */
  function coverSrc(t, kind) {
    if (kind === "thumb") return t.thumb || t.cover || "";
    if (kind === "hero") return t.hero || t.cover || "";
    return t.cover || "";
  }
  function coverHtml(t, kind) {
    var src = coverSrc(t, kind || "card");
    var cls = coverCls(t) + (kind === "thumb" ? " cv-thumb" : "");
    if (src) {
      return '<div class="' + cls + ' has-img"><img class="cover-img" src="' + esc(url(src)) + '" alt="' + esc(t.title) + ' 展示图" loading="lazy"></div>';
    }
    return '<div class="' + cls + '">' + esc(t.title.slice(0, 2).toUpperCase()) + "</div>";
  }

  function tutCard(t) {
    var href = "#/tutorial/" + t.id;
    return '<div class="t-card card rv">' +
      '<a class="t-open" href="' + href + '" aria-label="打开教程 ' + esc(t.title) + '"></a>' +
      coverHtml(t, "card") +
      '<div class="t-body"><h3><a class="t-title" href="' + href + '">' + esc(t.title) + "</a></h3>" +
      '<p class="intro">' + esc(t.intro) + "</p>" +
      tutMeta(t, state.favs.indexOf(t.id) >= 0
        ? { tail: '<span class="star-badge on" title="已收藏在本机"><i class="star-ico">★</i>已收藏</span>' } : null) +
      "</div></div>";
  }

  /* 首页：完整图缩放预览（保留原卡片展示图，额外提供缩放查看完整图） */
  function openImagePreview(t) {
    var src = coverSrc(t, "hero");
    if (!src) { toast("该教程尚未上传完整图"); return; }
    var mask = document.createElement("div");
    mask.className = "mask img-mask";
    mask.innerHTML =
      '<div class="img-view">' +
      '<div class="img-stage"><img src="' + esc(url(src)) + '" alt="' + esc(t.title) + ' 完整图"></div>' +
      '<div class="img-bar"><span>' + esc(t.title) + " · 完整图（缩放预览）</span>" +
      '<span class="img-ops"><button class="btn btn-ghost btn-sm" id="ivZoom">放大</button>' +
      '<button class="btn btn-primary btn-sm" id="ivClose">关闭</button></span></div>' +
      "</div>";
    document.body.appendChild(mask);
    var zoomed = false;
    $("#ivZoom", mask).onclick = function () {
      zoomed = !zoomed;
      var im = $("img", mask);
      im.style.transform = zoomed ? "scale(1.6)" : "scale(1)";
      this.textContent = zoomed ? "还原" : "放大";
    };
    $("#ivClose", mask).onclick = function () { mask.remove(); };
    mask.onclick = function (e) { if (e.target === mask) mask.remove(); };
  }

  /* 提示框配色：正文 tip 块写 {"t":"tip","color":"green"} 即可换色，不写就跟随主题粉。
     这里只留合法值清单 —— 创作中心那个带色点的选择盘已随后端删除，色点类名一并清掉了。 */
  var TIP_COLORS = ["", "green", "blue", "amber", "gray"];
  function tipColorOf(b) {
    for (var i = 0; i < TIP_COLORS.length; i++) if (TIP_COLORS[i] === b.color) return b.color;
    return "";
  }
  function tipCls(b) { var c = tipColorOf(b); return c ? " tipc-" + c : ""; }

  /* ---------------- 阅读页代码高光（rd-*） ----------------
     考场 IDE 有一把高光尺，阅读页的 code 块以前是纯文本。这里补一把小尺：
     在「原始文本」上扫描、按段 esc() 后包 span —— 绝不在已转义的字符串上动正则，
     也不试图理解语义，认不出的字符原样吐。C++ / shell 两把尺，别的语言照旧纯文本。 */
  var CPP_KW = {};
  ("alignas alignof and asm auto bool break case catch char char8_t char16_t char32_t class co_await co_yield " +
   "compl concept const consteval constexpr constinit const_cast continue co_return decltype default delete do " +
   "double dynamic_cast else enum explicit export extern false float for friend goto if inline int long mutable " +
   "namespace new noexcept not nullptr operator or private protected public register reinterpret_cast requires " +
   "return short signed sizeof static static_assert static_cast struct switch template this thread_local throw " +
   "true try typedef typeid typename union unsigned using virtual void volatile wchar_t while xor " +
   "fn let mut pub impl trait loop crate mod use match func package defer chan range nil").split(" ").forEach(function (w) { CPP_KW[w] = 1; });
  var CPP_TYPES = {};
  ("size_t ssize_t int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t string_view ostream istream").split(" ").forEach(function (w) { CPP_TYPES[w] = 1; });
  var SH_KW = {};
  ("if then else elif fi for while until do done case esac in function return exit local export readonly").split(" ").forEach(function (w) { SH_KW[w] = 1; });

  function hlSpan(cls, text) { return cls ? '<span class="' + cls + '">' + esc(text) + "</span>" : esc(text); }

  function hlCpp(code) {
    var out = "", i = 0, n = code.length;
    function nameAt(p) {
      var m = /^[A-Za-z_]\w*/.exec(code.slice(p));
      return m ? m[0] : "";
    }
    while (i < n) {
      var c = code[i];
      /* 行注释 / 块注释 */
      if (c === "/" && code[i + 1] === "/") { var e1 = code.indexOf("\n", i); if (e1 < 0) e1 = n; out += hlSpan("rd-com", code.slice(i, e1)); i = e1; continue; }
      if (c === "/" && code[i + 1] === "*") { var e2 = code.indexOf("*/", i + 2); e2 = e2 < 0 ? n : e2 + 2; out += hlSpan("rd-com", code.slice(i, e2)); i = e2; continue; }
      /* 预处理：行首（可有空白）的 # 整段吃到行尾 */
      if (c === "#") {
        var ls = code.lastIndexOf("\n", i - 1) + 1;
        if (/^\s*$/.test(code.slice(ls, i))) { var e3 = code.indexOf("\n", i); if (e3 < 0) e3 = n; out += hlSpan("rd-pre", code.slice(i, e3)); i = e3; continue; }
      }
      /* 字符串 / 字符字面量（含转义；原始串 R"( )" 按普通串处理，界符内的 " 会截断 —— 课文代码不这么写） */
      if (c === '"' || c === "'") {
        var j = i + 1;
        while (j < n && code[j] !== c && code[j] !== "\n") { if (code[j] === "\\") j++; j++; }
        if (j < n && code[j] === c) { out += hlSpan("rd-str", code.slice(i, j + 1)); i = j + 1; continue; }
      }
      /* 数字（含 1.5f、0x1F、1e-3） */
      if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(code[i + 1] || ""))) {
        var m1 = /^(?:0[xX][0-9a-fA-F']+|\d[\d']*(?:\.[\d']*)?(?:[eE][+-]?\d+)?[uUlLfF]*)/.exec(code.slice(i));
        if (m1 && m1[0]) { out += hlSpan("rd-num", m1[0]); i += m1[0].length; continue; }
      }
      /* 名字：关键字 / 类型 / 命名空间与类（后面跟 ::）/ 函数调用（后面跟 (） */
      var nm = nameAt(i);
      if (nm) {
        var after = i + nm.length;
        var rest = code.slice(after);
        if (CPP_KW[nm]) out += hlSpan("rd-kw", nm);
        else if (/^\s*::/.test(rest) || CPP_TYPES[nm]) out += hlSpan("rd-cls", nm);
        else if (/^\s*\(/.test(rest)) out += hlSpan("rd-fn", nm);
        else out += esc(nm);
        i = after; continue;
      }
      out += esc(c); i++;
    }
    return out;
  }

  function hlShell(code) {
    return code.split("\n").map(function (line) {
      var out = "", i = 0, n = line.length;
      while (i < n) {
        var c = line[i];
        if (c === "#") { out += hlSpan("rd-com", line.slice(i)); break; }
        if (c === '"' || c === "'") {
          var j = i + 1;
          while (j < n && line[j] !== c) { if (c === '"' && line[j] === "\\") j++; j++; }
          if (j < n) { out += hlSpan("rd-str", line.slice(i, j + 1)); i = j + 1; continue; }
        }
        var m = /^[A-Za-z_][\w.-]*/.exec(line.slice(i));
        if (m) {
          var w = m[0];
          if (SH_KW[w]) out += hlSpan("rd-kw", w);
          else if (i === 0 || /^\s/.test(line[i - 1] || " ")) out += hlSpan("rd-fn", w);
          else out += esc(w);
          i += w.length; continue;
        }
        out += esc(c); i++;
      }
      return out;
    }).join("\n");
  }

  /* ---------------- C 族语言共用一把刷子（Python / JavaScript 都走它） ----------------
   * 只认四类东西：注释、字符串、数字、名字（关键字 / 类型 / 调用）。
   * 剥掉 <span> 之后必须和原文逐字相等 —— 高光是往原文上叠色，不是重写。
   * cfg: {line, block, triple, prefixes, tpl, kw, ty, bi} */
  function hlCish(code, cfg) {
    var out = "", i = 0, n = code.length, lastWord = "";
    function put(cls, t) { out += hlSpan(cls, t); }
    function strEnd(from) {
      /* 返回字符串字面量的结束下标（认不到就回 -1，宁可不上色也别染错一片） */
      var p = from, pre = 0;
      if (cfg.prefixes) { while (p < n && cfg.prefixes.indexOf(code[p]) >= 0 && pre < 3) { p++; pre++; } }
      var q = code[p];
      if (q !== '"' && q !== "'" && !(q === "`" && cfg.tpl)) return -1;
      var triple = cfg.triple && code[p + 1] === q && code[p + 2] === q;
      var close = triple ? q + q + q : q, j = p + close.length;
      while (j < n) {
        if (code[j] === "\\") { j += 2; continue; }
        if (code.substr(j, close.length) === close) return j + close.length;
        if (code[j] === "\n" && !triple) return -1;
        j++;
      }
      return triple ? n : -1;                       /* 三引号没关上：吃到结尾，至少不断行 */
    }
    while (i < n) {
      var c = code[i];
      if (cfg.line === "#" && c === "#") { var e1 = code.indexOf("\n", i); if (e1 < 0) e1 = n; put("rd-com", code.slice(i, e1)); i = e1; continue; }
      if (cfg.line === "//" && c === "/" && code[i + 1] === "/") { var e2 = code.indexOf("\n", i); if (e2 < 0) e2 = n; put("rd-com", code.slice(i, e2)); i = e2; continue; }
      if (cfg.block && c === "/" && code[i + 1] === "*") { var e3 = code.indexOf("*/", i + 2); e3 = e3 < 0 ? n : e3 + 2; put("rd-com", code.slice(i, e3)); i = e3; continue; }
      var se = strEnd(i);
      if (se > i) {
        var raw = code.slice(i, se);
        var fpre = /^([rRbBuUfF]*)(['"`]{1,3})/.exec(raw);
        var isF = cfg.prefixes && /[fF]/.test(fpre[1]);        /* 只看引号前的真前缀，'f{x}' 这种普通串不算 */
        var isTpl = cfg.tpl && raw.indexOf("${") >= 0;
        if (!isF && !isTpl) { put("rd-str", raw); i = se; continue; }
        var b0 = fpre[0].length, b1 = se - fpre[2].length;
        put("rd-str", raw.slice(0, b0));
        var seg = b0, p = b0;
        while (p < b1) {
          if (raw[p] === "\\") { p += 2; continue; }
          if (raw[p] !== "{" && raw[p] !== "$") { p++; continue; }
          var q = p, dep = 0;
          if (raw[p] === "$" && raw[p + 1] === "{") q = p + 1; else if (raw[p] === "{") q = p + 1; else { p++; continue; }
          dep = 1; q++;
          while (q < b1 && dep > 0) { if (raw[q] === "\\") { q += 2; continue; } if (raw[q] === "{") dep++; else if (raw[q] === "}") dep--; q++; }
          put("rd-str", raw.slice(seg, p));
          put("rd-pre", raw.slice(p, Math.min(q, b1)));        /* {expr} / ${expr} 整段单独一个色 */
          p = seg = Math.min(q, b1);
        }
        put("rd-str", raw.slice(seg, b1));
        put("rd-str", raw.slice(b1));
        i = se; continue;
      }
      if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(code[i + 1] || ""))) {
        var mn = /^(?:0[xXbBoO][0-9a-fA-F_']+|(?:\d[\d_]*\.(?:[\d_]*)?|\.\d[\d_]*|\d[\d_]*)(?:[eE][+-]?\d+)?[jJlLfF]?)/.exec(code.slice(i));
        if (mn && mn[0]) { put("rd-num", mn[0]); i += mn[0].length; continue; }
      }
      if (cfg.triple && c === "@" && /^\s*@[\w.]/.test(code.slice(Math.max(0, code.lastIndexOf("\n", i - 1) + 1), i + 40))) {
        var md = /@[\w.\u0080-\uffff]+/.exec(code.slice(i));
        if (md) { put("rd-fn", md[0]); i += md[0].length; continue; }
      }
      var nm = /^[^\W\d][\w\u0080-\uffff]*/.exec(code.slice(i));
      if (nm) {
        var w = nm[0], rest = code.slice(i + w.length), cls = null;
        if (cfg.ty && cfg.ty[w]) cls = "rd-cls";
        else if (cfg.kw && cfg.kw[w]) cls = "rd-kw";
        else if (cfg.bi && cfg.bi[w]) cls = "rd-cls";          /* 语言自带的东西统一走类型色 */
        else if (lastWord === "def" || lastWord === "class" || lastWord === "function") cls = "rd-fn";
        else if (/^\s*\(/.test(rest)) cls = "rd-fn";
        i += w.length; lastWord = (cfg.kw && cfg.kw[w]) || (cfg.ty && cfg.ty[w]) ? w : "";
        put(cls, w);
        continue;
      }
      out += esc(c); i++;                            /* 兜底：原样吐，绝不吞字符 */
    }
    return out;
  }

  var PY_KW = {}, PY_TY = {}, PY_BI = {};
  ("and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case").split(" ").forEach(function (w) { PY_KW[w] = 1; });
  ("True False None self cls").split(" ").forEach(function (w) { PY_TY[w] = 1; });
  ("print len range input int str float bool list tuple dict set type isinstance issubclass sum max min abs round sorted reversed open enumerate zip repr any all map filter next iter frozenset bytes bytearray id hash chr ord divmod pow format super getattr setattr hasattr callable vars dir eval").split(" ").forEach(function (w) { PY_BI[w] = 1; });

  function hlPy(code) {
    return hlCish(code, { line: "#", block: false, triple: true, prefixes: "rRbBuUfF", kw: PY_KW, ty: PY_TY, bi: PY_BI });
  }

  var JS_KW = {}, JS_TY = {}, JS_BI = {};
  ("break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new return super switch this throw try typeof var void while with yield async await of static get set").split(" ").forEach(function (w) { JS_KW[w] = 1; });
  ("true false null undefined NaN Infinity this super").split(" ").forEach(function (w) { JS_TY[w] = 1; });
  ("console document window Math JSON Object Array String Number Promise Date fetch alert setTimeout setInterval require module exports process localStorage").split(" ").forEach(function (w) { JS_BI[w] = 1; });

  function hlJs(code) {
    return hlCish(code, { line: "//", block: true, tpl: true, kw: JS_KW, ty: JS_TY, bi: JS_BI });
  }

  /* ---------------- HTML：标签名 / 属性名 / 属性值 / 注释 / DOCTYPE ---------------- */
  function hlHtml(code) {
    var out = "", i = 0, n = code.length;
    while (i < n) {
      var lt = code.indexOf("<", i);
      if (lt < 0) { out += esc(code.slice(i)); break; }
      out += esc(code.slice(i, lt));
      if (code.substr(lt, 4) === "<!--") {                        /* 注释吃到 --> */
        var e = code.indexOf("-->", lt + 4); e = e < 0 ? n : e + 3;
        out += hlSpan("rd-com", code.slice(lt, e)); i = e; continue;
      }
      var gt = code.indexOf(">", lt); if (gt < 0) gt = n;
      var tag = code.slice(lt, gt + 1);
      var head = /^<(\/?)(!?\w[\w-]*)/.exec(tag);
      if (!head) { out += esc(tag); i = gt + 1; continue; }
      out += esc(head[1] === "!" ? tag.slice(0, 2) : head[1] ? "</" : "<");
      out += hlSpan(/^![A-Za-z]/.test(tag) ? "rd-pre" : "rd-tag", head[2]);
      var p = (head[1] === "!" ? 2 : head[1] ? 2 : 1) + head[2].length;
      while (p < tag.length) {
        var ch = tag[p];
        if (ch === '"' || ch === "'") {                            /* 属性值整串 */
          var q = tag.indexOf(ch, p + 1); q = q < 0 ? tag.length : q + 1;
          out += hlSpan("rd-str", tag.slice(p, q)); p = q; continue;
        }
        var an = /^[A-Za-z_:@.\-][\w:.\-@]*/.exec(tag.slice(p));
        if (an) { out += hlSpan("rd-atr", an[0]); p += an[0].length; continue; }
        out += esc(ch); p++;
      }
      i = gt + 1;
    }
    return out;
  }

  /* ---------------- CSS：at 规则 / 选择器 / 属性名 / 值里的数字串与函数 ---------------- */
  function hlCss(code) {
    return code.split("\n").map(function (line) {
      if (/^\s*(\/\*|\*)/.test(line)) return hlSpan("rd-com", line);
      var at = /^(\s*)(@[\w-]+)(.*)$/.exec(line);
      if (at) return esc(at[1]) + hlSpan("rd-pre", at[2]) + hlCssValue(at[3]);
      var m = /^(\s*)([^:{}]*?)(\s*)([:{}])(.*)$/.exec(line);
      if (!m) return hlCssValue(line);
      var head = m[2] + m[3], isProp = m[4] === ":";
      var headHtml = isProp ? hlCssSelector(head, true) : hlCssSelector(head, false);
      return esc(m[1]) + headHtml + esc(m[4]) + (isProp ? hlCssValue(m[5]) : esc(m[5]));
    }).join("\n");
  }
  /* 选择器（.类 #id :伪类 标签）与属性名共用一把行内刷子；属性名整段走 rd-atr */
  function hlCssSelector(s, asProp) {
    if (asProp) { var t = s.replace(/\s+$/, ""); return (t ? hlSpan("rd-atr", t) : "") + esc(s.slice(t.length)); }
    var out = "", i = 0, n = s.length;
    while (i < n) {
      var m = /^([.#][\w-]+|::?[\w-]+|[\w-]+|[*>+,~])/.exec(s.slice(i));
      if (!m) { out += esc(s[i]); i++; continue; }
      var t = m[0];
      if (/^[.#]/.test(t)) out += hlSpan("rd-cls", t);
      else if (/^:/.test(t)) out += hlSpan("rd-kw", t);
      else if (/^[*>+,~]$/.test(t)) out += esc(t);
      else out += hlSpan("rd-tag", t);
      i += t.length;
    }
    return out;
  }
  function hlCssValue(s) {
    var out = "", i = 0, n = s.length;
    while (i < n) {
      var m = /^('[^']*'|"[^"]*"|#[0-9a-fA-F]{3,8}|-?(?:\d+\.\d*|\.\d+|\d+)(?:px|rem|em|%|vh|vw|s|ms|deg|fr|ch)?|[A-Za-z_-][\w-]*)/.exec(s.slice(i));
      if (!m) { out += esc(s[i]); i++; continue; }
      var t = m[0];
      if (/^['"]/.test(t)) out += hlSpan("rd-str", t);
      else if (/^#[0-9a-fA-F]/.test(t) || /^-?[\d.]/.test(t)) out += hlSpan("rd-num", t);
      else if (/^(var|calc|rgb|rgba|hsl|hsla|url|translate|translateX|translateY|translate3d|scale|rotate|linear-gradient|radial-gradient|clamp|min|max|attr|!important)$/.test(t)) out += hlSpan("rd-fn", t);
      else out += esc(t);
      i += t.length;
    }
    return out;
  }

  /* ---------------- JSON：键 / 串 / 数字 / true·false·null ---------------- */
  function hlJson(code) {
    var out = "", i = 0, n = code.length;
    while (i < n) {
      var c = code[i];
      if (c === '"') {
        var j = i + 1;
        while (j < n && code[j] !== '"') { if (code[j] === "\\") j++; j++; }
        var raw = code.slice(i, Math.min(j + 1, n));
        var isKey = /^\s*:/.test(code.slice(j + 1));
        out += hlSpan(isKey ? "rd-atr" : "rd-str", raw);
        i = j + 1; continue;
      }
      if (/[0-9-]/.test(c)) {
        var mn = /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(code.slice(i));
        if (mn) { out += hlSpan("rd-num", mn[0]); i += mn[0].length; continue; }
      }
      var w = /^[a-z]+/.exec(code.slice(i));
      if (w && /^(true|false|null)$/.test(w[0])) { out += hlSpan("rd-pre", w[0]); i += w[0].length; continue; }
      out += esc(c); i++;
    }
    return out;
  }

  /* ---------------- YAML / INI：按行认「键: 值」与注释 ---------------- */
  function hlYaml(code) {
    return code.split("\n").map(function (line) {
      var m = /^(\s*(?:-\s+)?)([\w.@-]+)(\s*:)(.*)$/.exec(line);
      if (m) return esc(m[1]) + hlSpan("rd-atr", m[2]) + esc(m[3]) + hlYamlValue(m[4]);
      var c = /^(\s*)(#.*)$/.exec(line);
      if (c) return esc(c[1]) + hlSpan("rd-com", c[2]);
      return hlYamlValue(line);
    }).join("\n");
  }
  function hlYamlValue(s) {
    var cm = s.indexOf(" #");
    var body = cm < 0 ? s : s.slice(0, cm), tail = cm < 0 ? "" : hlSpan("rd-com", s.slice(cm));
    return body.replace(/('[^']*'|"[^"]*"|-?\d+(?:\.\d+)?|true|false|null|[\w][\w.-]*)/g, function (t) {
      if (/^['"]/.test(t)) return hlSpan("rd-str", t);
      if (/^-?\d/.test(t)) return hlSpan("rd-num", t);
      if (/^(true|false|null)$/.test(t)) return hlSpan("rd-pre", t);
      return esc(t);
    }) + tail;
  }
  function hlIni(code) {
    return code.split("\n").map(function (line) {
      var s = line.replace(/^\s+/, ""), lead = line.slice(0, line.length - s.length);
      if (/^;|^#/.test(s)) return esc(lead) + hlSpan("rd-com", s);
      var sec = /^\[([^\]]*)\](.*)$/.exec(s);
      if (sec) return esc(lead) + hlSpan("rd-cls", "[" + sec[1] + "]") + esc(sec[2]);
      var kv = /^([^=]+)(=)(.*)$/.exec(s);
      if (kv) return esc(lead) + hlSpan("rd-atr", kv[1]) + esc(kv[2]) + hlYamlValue(kv[3]);
      return esc(line);
    }).join("\n");
  }

  /* ---------------- text：这 27 块里全是 REPL 会话和终端记录，不是随便的说明文字
     `>>>` / `...` 开头 → 后面按 Python 染；`$` 开头 → 按 shell 染；其余原样 ---------------- */
  function hlText(code) {
    return code.split("\n").map(function (line) {
      var py = /^(\s*)(>>>|\.\.\.)(\s?)(.*)$/.exec(line);
      if (py) return esc(py[1]) + hlSpan("rd-kw", py[2] + py[3]) + hlPy(py[4]);
      var sh = /^(\s*)(\$|%|\(.*?\)\s*\$)\s(.*)$/.exec(line);
      if (sh) return esc(sh[1]) + hlSpan("rd-kw", sh[2]) + " " + hlShell(sh[3]);
      var out = /^(\s*)(Out\[\d+\]:|>>>)\s(.*)$/.exec(line);
      if (out) return esc(out[1]) + hlSpan("rd-pre", out[2]) + " " + hlPy(out[3]);
      return esc(line);
    }).join("\n");
  }

  function hlCode(code, lang) {
    var l = String(lang || "").toLowerCase();
    if (l === "c++" || l === "cpp" || l === "c" || l === "java" || l === "csharp" || l === "cs" || l === "asm" || l === "rust" || l === "go") return hlCpp(String(code || ""));
    if (l === "shell" || l === "sh" || l === "bash" || l === "powershell" || l === "ps1") return hlShell(String(code || ""));
    if (l === "python" || l === "py") return hlPy(String(code || ""));
    if (l === "javascript" || l === "js" || l === "typescript" || l === "ts") return hlJs(String(code || ""));
    if (l === "html" || l === "xml" || l === "vue") return hlHtml(String(code || ""));
    if (l === "css" || l === "scss" || l === "less") return hlCss(String(code || ""));
    if (l === "json") return hlJson(String(code || ""));
    if (l === "yaml" || l === "yml") return hlYaml(String(code || ""));
    if (l === "ini" || l === "toml" || l === "cfg") return hlIni(String(code || ""));
    if (l === "text" || l === "txt" || l === "console") return hlText(String(code || ""));
    return esc(code);
  }




  function blockHtml(b, i) {
    if (b.t === "p") return "<p>" + inlineHtml(b.text) + "</p>";
    if (/^h[2-6]$/.test(b.t)) {
      return "<" + b.t + ' id="h2-' + i + '">' + esc(b.text) + "</" + b.t + ">";
    }
    if (b.t === "tip") return '<div class="tip-box' + tipCls(b) + '">' + inlineHtml(b.text) + "</div>";
    if (b.t === "ul") return "<ul>" + b.items.map(function (x) { return "<li>" + inlineHtml(x) + "</li>"; }).join("") + "</ul>";
    if (b.t === "ol") return "<ol>" + b.items.map(function (x) { return "<li>" + inlineHtml(x) + "</li>"; }).join("") + "</ol>";
    if (b.t === "code") {
      return '<div class="code-block"><div class="code-head"><span class="lang">' + esc(b.lang) + "</span>" +
        '<button class="copy-btn" data-code="' + esc(b.code) + '">复制</button></div>' +
        "<pre><code>" + hlCode(b.code, b.lang) + "</code></pre></div>";
    }
    if (b.t === "svg") {
      /* 图形化演示：正文里直接写内联 SVG（只允许 svg/g/rect/circle/path/text/line/tspan/defs/marker/
         linearGradient/stop/ellipse/polygon/polyline/title 这些静态标签，脚本与事件属性一律剥掉） */
      var raw = String(b.code || "");
      raw = raw.replace(/<\s*(script|iframe|object|embed|animate|set)\b[\s\S]*?(?:<\/\s*\1\s*>|[\/]?\s*>)/gi, "")
               .replace(/\s(on\w+|href|xlink:href|src)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
               .replace(/\sstyle\s*=\s*"[^"]*url\s*\([^"]*\)[^"]*"/gi, "");
      return '<figure class="art-svg">' + raw +
        (b.caption ? '<figcaption class="cap">' + esc(b.caption) + "</figcaption>" : "") + "</figure>";
    }
    if (b.t === "img") {
      return '<figure class="art-img"><img src="' + esc(url(b.src)) + '" alt="' + esc(b.alt || "") + '" loading="lazy">' +
        (b.caption ? '<figcaption class="cap">' + esc(b.caption) + "</figcaption>" : "") +
        "</figure>";
    }
    if (b.t === "audio") {
      var auSrc = url(b.src) || demoWavSrc();
      return '<div class="art-audio" data-audio>' +
        '<button class="au-btn" type="button" aria-label="播放或停止音频" title="播放 / 停止">' + SPEAKER_SVG + "</button>" +
        '<div class="au-body">' +
        '<div class="au-title">' + esc(b.title || "音频导读") + "</div>" +
        (b.note ? '<div class="muted small au-note">' + esc(b.note) + "</div>" : "") +
        '<div class="au-bar hidden"><div class="au-fill"></div><span class="au-knob"></span></div>' +
        "</div>" +
        '<span class="au-time muted small">0:00 / 0:00</span>' +
        '<audio preload="metadata" src="' + esc(auSrc) + '"></audio>' +
        "</div>";
    }
    /* 英语学习卡片块：kind = "let"（26 字母）| "ph"（48 音标，可选 grp 指定分组）
       正文只写 {"t":"en","kind":"ph","grp":"长元音"} 即可；
       卡片数据取自 assets/data/en-data.js（经本地数据层的 meta），前端不留副本。 */
    if (b.t === "en") return enBlockHtml(b);
    return "";
  }

  /* ---------------- 英语学习卡片（正文内嵌，非独立页面） ----------------
     字母与音标在 assets/data/en-data.js（英语发音入门那门课的正文包）里，200 词在 enwords-data.js 里。
     按需加载之后这两份都在「点开那门课」时才进 window，所以渲染时现取，不缓存副本。 */

  /* ---------------- Markdown → 现有块 ----------------
     只做「渲染层」，不迁移旧的 .js 正文：章节数据里出现 md 字符串时，
     阅读页先用这里解析成 p / h2 / ul / ol / code / tip / svg / en / img / audio 块，
     再走原来的 blockHtml —— 所以样式、代码高光、音视频、练习卡与旧稿完全同一套。
     方言：
       ## 标题              → h2
       - 项目 / 1. 项目     → ul / ol
       ```lang ... ```      → code
       :::tip blue ... ::: → tip
       :::svg caption=...  → svg（正文为内联 SVG）
       :::en kind=ph ...   → en
       :::img / :::audio   → img / audio
       其余非空行           → 段落
  */
  function mdAttrs(s) {
    var out = {};
    String(s || "").replace(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|(\S+))/g, function (_, k, a, b, c) {
      out[k] = a != null ? a : (b != null ? b : c);
      return _;
    });
    return out;
  }
  function mdToBlocks(md) {
    var lines = String(md == null ? "" : md).replace(/\r\n?/g, "\n").split("\n");
    var blocks = [], i = 0;
    function start(line) {
      return /^\s*(```+|~~~+|:::|<svg\b|#{1,6}\s+|[-*+]\s+|\d+\.\s+)/i.test(line);
    }
    while (i < lines.length) {
      var line = lines[i];
      if (!line.trim()) { i++; continue; }
      var fence = /^\s*(```+|~~~+)\s*([\w+#.-]*)\s*$/.exec(line);
      if (fence) {
        var mark = fence[1].charAt(0), lang = fence[2] || "text", body = [];
        i++;
        var close = new RegExp("^\\s*" + mark + "{3,}\\s*$");
        while (i < lines.length && !close.test(lines[i])) { body.push(lines[i]); i++; }
        if (i < lines.length) i++;
        blocks.push({ t: "code", lang: lang, code: body.join("\n") });
        continue;
      }
      var dir = /^\s*:::\s*([a-zA-Z]+)\s*(.*)$/.exec(line);
      if (dir) {
        var kind = dir[1].toLowerCase(), attrs = mdAttrs(dir[2]), body2 = [];
        i++;
        while (i < lines.length && !/^\s*:::\s*$/.test(lines[i])) { body2.push(lines[i]); i++; }
        if (i < lines.length) i++;
        var text = body2.join("\n");
        if (kind === "tip") blocks.push({ t: "tip", color: attrs.color || dir[2].trim() || "", text: text });
        else if (kind === "svg") blocks.push({ t: "svg", code: text, caption: attrs.caption || "" });
        else if (kind === "en") blocks.push({ t: "en", kind: attrs.kind || attrs.type || "let", grp: attrs.grp || "" });
        else if (kind === "img") blocks.push({ t: "img", src: attrs.src || "", alt: attrs.alt || "", caption: attrs.caption || "" });
        else if (kind === "audio") blocks.push({ t: "audio", src: attrs.src || "", title: attrs.title || "", note: attrs.note || "" });
        else if (text.trim()) blocks.push({ t: "p", text: text });
        continue;
      }
      if (/^\s*<svg\b/i.test(line)) {
        var svg = [];
        while (i < lines.length) {
          svg.push(lines[i]);
          if (/<\/svg>\s*$/i.test(lines[i])) { i++; break; }
          i++;
        }
        blocks.push({ t: "svg", code: svg.join("\n") });
        continue;
      }
      /* 标题按 # 的个数分级：# 和 ## 都算 h2（章节里一级标题已由页面标题占着），
         ### → h3、#### → h4、##### → h5、###### → h6 —— 原先一律压成 h2，
         几级标题在正文里长得一模一样，就是「没有正常渲染」的那条。 */
      var h = /^\s*(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
      if (h) {
        var lv = Math.max(2, h[1].length);
        blocks.push({ t: "h" + lv, text: h[2] });
        i++; continue;
      }
      if (/^\s*([-*+]|\d+\.)\s+/.test(line)) {
        var ordered = /^\s*\d+\.\s+/.test(line), items = [];
        while (i < lines.length && /^\s*([-*+]|\d+\.)\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*([-*+]|\d+\.)\s+/, "").trim());
          i++;
        }
        blocks.push({ t: ordered ? "ol" : "ul", items: items });
        continue;
      }
      var para = [];
      while (i < lines.length && lines[i].trim() && !start(lines[i])) { para.push(lines[i].trim()); i++; }
      if (para.length) blocks.push({ t: "p", text: para.join("\n") });
      else i++;
    }
    return blocks;
  }
  var MD_MAKE = { blocks: mdToBlocks, inline: inlineHtml, chapter: chapterBlocks };

  function enPack() { return window.MIAO_EN || { letters: [], phonemes: [], groups: [] }; }
  function enPlayBtn(a, label, say) {
    return '<button class="en-play" type="button" data-en-src="' + esc(a || "") + '" data-say="' + esc(say || "") + '" ' +
      'aria-label="播放' + esc(label) + '读音"><span class="en-ico">▶</span><span class="en-tx">读音</span></button>';
  }
  function enCardHtml(x, kind) {
    if (kind === "let") {
      return '<div class="en-card" data-en-k="' + esc(x.l) + '">' +
        '<div class="en-glyph">' + esc(x.l) + "</div>" +
        '<div class="en-meta"><div class="en-ipa">' + esc(x.ipa) + "</div>" +
        '<div class="en-cn">' + esc(x.cn) + "</div></div>" +
        enPlayBtn(x.a, x.l, x.l) + "</div>";
    }
    return '<div class="en-card en-card-ph" data-en-k="' + esc(x.ph) + '">' +
      '<div class="en-glyph en-ipa-lg">' + esc(x.ph) + "</div>" +
      '<div class="en-meta"><div class="en-cn">' + esc(x.cn) +
      (x.w ? ' <span class="en-w">' + esc(x.w) + "</span>" : "") + "</div>" +
      (x.tip ? '<div class="en-tip">' + esc(x.tip) + "</div>" : "") + "</div>" +
      enPlayBtn(x.a, x.ph, x.w || "") + "</div>";
  }
  function enBlockHtml(b) {
    var kind = b.kind || "ph", out = "";
    if (kind === "sent") {
      var sents = b.items || [];
      if (!sents.length) return '<div class="en-none">这一课的句子数据没跟着正文一起加载</div>';
      return '<div class="en-sents">' + sents.map(function (x) {
        return '<div class="en-sent">' +
          '<div class="en-sent-top">' + enPlayBtn(x.sa, x.ph || x.w, x.phsay || x.ph || x.w) +
          '<span class="en-sent-en">' + esc(x.ph) + "</span></div>" +
          '<div class="en-sent-cn">' + esc(x.phcn || "") + "</div></div>";
      }).join("") + "</div>";
    }
    if (kind === "word") {
      var items = b.items || [];
      if (!items.length) return '<div class="en-none">这一课的单词数据没跟着正文一起加载</div>';
      return '<div class="en-grid en-grid-word">' + items.map(function (x) { return wordCardHtml(x); }).join("") + "</div>";
    }
    var pack = enPack();
    if (kind === "let") {
      var ls = pack.letters || [];
      if (!ls.length) return '<div class="en-none">字母数据未加载</div>';
      return '<div class="en-grid">' + ls.map(function (x) { return enCardHtml(x, "let"); }).join("") + "</div>";
    }
    if (kind === "ph") {
      var ps = pack.phonemes || [];
      if (!ps.length) return '<div class="en-none">音标数据未加载</div>';
      var grp = b.grp || "";
      var items2 = grp ? ps.filter(function (x) { return x.grp === grp; }) : ps;
      if (grp) {
        out += '<div class="en-group"><span class="en-gname">' + esc(grp) +
          '</span><span class="en-gcnt">' + items2.length + ' 个</span></div>';
      }
      out += '<div class="en-grid">' + items2.map(function (x) { return enCardHtml(x, "ph"); }).join("") + "</div>";
      return out;
    }
    return "";
  }

  /* 单词卡：一行摆「单词 + 词性 + 播放键」，下面三行是音标 / 中文 / 常用短语。
     横着摆会被 watermelon 这种长词挤断音标，竖着摆多少词都装得下。 */
  function wordCardHtml(x) {
    return '<div class="en-card en-card-word" data-en-k="' + esc(x.w) + '">' +
      '<div class="en-word-top">' +
      '<span class="en-word-glyph">' + esc(x.w) + "</span>" +
      (x.pos ? '<span class="en-word-pos">' + esc(x.pos) + "</span>" : "") +
      '<span class="en-word-play">' + enPlayBtn(x.a, x.w, x.say || x.w) + "</span>" +
      "</div>" +
      '<div class="en-ipa">' + esc(x.ipa) + "</div>" +
      '<div class="en-cn">' + esc(x.cn) + "</div>" +
      (x.ph ? '<div class="en-w">' + esc(x.ph) + "</div>" : "") +
      (x.phcn ? '<div class="en-phcn">' + esc(x.phcn) + "</div>" : "") +
      "</div>";
  }

  /* 正文内英语卡片的播放：单例，同一时刻只播一个；离开页面时停掉 */
  var enCur = null;
  function enStop() {
    if (enCur) { enCur.pause(); enCur = null; }
    try { if (root.speechSynthesis) root.speechSynthesis.cancel(); } catch (e) { /* 老浏览器没有就跳过 */ }
    $all(".en-play.playing").forEach(function (b) { b.classList.remove("playing"); });
  }
  /* 站点里没有对应 mp3 时（比如音频还没生成）用浏览器自带的英语发音兜底 */
  function enSpeak(say, btn) {
    if (!say || !root.speechSynthesis || !root.SpeechSynthesisUtterance) {
      if (btn) btn.classList.remove("playing");
      return;
    }
    btn.classList.add("playing");
    var u = new root.SpeechSynthesisUtterance(say);
    u.lang = "en-US"; u.rate = 0.85;
    u.onend = function () { btn.classList.remove("playing"); };
    u.onerror = function () { btn.classList.remove("playing"); };
    try { root.speechSynthesis.speak(u); } catch (e) { btn.classList.remove("playing"); }
  }
  function enPlay(src, btn) {
    var say = btn.getAttribute("data-say") || "";
    if (!src) { enSpeak(say, btn); return; }
    if (enCur && enCur.dataset.src === src) { enStop(); return; }
    enStop();
    var a = new Audio(url(src));
    a.dataset.src = src;
    enCur = a;
    btn.classList.add("playing");
    a.onended = function () { btn.classList.remove("playing"); };
    a.onerror = function () { btn.classList.remove("playing"); enSpeak(say, btn); };
    a.play().catch(function () {
      btn.classList.remove("playing");
      toast("浏览器拦截了自动播放，请再点一次");
    });
  }
  function bindEnCards() {
    $all(".en-play").forEach(function (b) {
      b.onclick = function () { enPlay(b.getAttribute("data-en-src"), b); };
    });
  }

  function bindCopy() {
    $all(".copy-btn").forEach(function (btn) {
      btn.onclick = function () {
        var code = btn.getAttribute("data-code");
        function ok() { btn.textContent = "已复制"; setTimeout(function () { btn.textContent = "复制"; }, 1400); }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(ok, function () { fallback(); });
        } else fallback();
        function fallback() {
          var ta = document.createElement("textarea");
          ta.value = code; document.body.appendChild(ta); ta.select();
          try { document.execCommand("copy"); ok(); } catch (e) { toast("复制失败，请手动选择"); }
          ta.remove();
        }
      };
    });
  }

  /* ---------------- 音频播放器：小喇叭 + 可拖拽进度条 ---------------- */
  var SPEAKER_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z"></path><path class="wv w1" d="M15.5 8.5a5 5 0 0 1 0 7"></path><path class="wv w2" d="M18.5 5.5a9 9 0 0 1 0 13"></path></svg>';

  /* 演示音频：运行时合成 4 秒 WAV，保证播放器开箱可播 */
  var DEMO_WAV = null;
  function demoWavSrc() {
    if (DEMO_WAV) return DEMO_WAV;
    var rate = 8000, secs = 4, n = rate * secs;
    var buf = new ArrayBuffer(44 + n), v = new DataView(buf);
    function str(o, s) { for (var k = 0; k < s.length; k++) v.setUint8(o + k, s.charCodeAt(k)); }
    str(0, "RIFF"); v.setUint32(4, 36 + n, true); str(8, "WAVE");
    str(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
    str(36, "data"); v.setUint32(40, n, true);
    for (var i = 0; i < n; i++) {
      var t = i / rate;
      var env = Math.min(1, t * 4) * Math.max(0, 1 - t / secs);
      var s = Math.sin(2 * Math.PI * 440 * t) * 0.35 + Math.sin(2 * Math.PI * 660 * t) * 0.15;
      v.setUint8(44 + i, 128 + Math.round(s * env * 120));
    }
    var bytes = new Uint8Array(buf), bin = "";
    for (var j = 0; j < bytes.length; j++) bin += String.fromCharCode(bytes[j]);
    DEMO_WAV = "data:audio/wav;base64," + btoa(bin);
    return DEMO_WAV;
  }

  function fmtTime(s) {
    s = Math.max(0, Math.floor(s || 0));
    return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
  }

  /* play() 在部分环境返回 undefined，统一安全调用 */
  function safePlay(au, onFail) {
    try {
      var p = au.play();
      if (p && typeof p.catch === "function") p.catch(function () { if (onFail) onFail(); });
    } catch (e) { if (onFail) onFail(); }
  }

  /* 绑定阅读页所有音频块：点击喇叭播放/停止，拖动进度条选时间 */
  function bindAudio() {
    $all("[data-audio]").forEach(function (wrap) {
      if (wrap.dataset.bound) return;
      wrap.dataset.bound = "1";
      var au = $("audio", wrap), btn = $(".au-btn", wrap), bar = $(".au-bar", wrap);
      var fill = $(".au-fill", wrap), knob = $(".au-knob", wrap), time = $(".au-time", wrap);
      var dragging = false;
      function upd() {
        var d = au.duration || 0, c = au.currentTime || 0, p = d ? (c / d * 100) : 0;
        fill.style.width = p + "%";
        if (knob) knob.style.left = p + "%";
        time.textContent = fmtTime(c) + " / " + fmtTime(d);
      }
      function stop() {
        au.pause(); au.currentTime = 0;
        wrap.classList.remove("playing"); bar.classList.add("hidden");
        upd();
      }
      btn.onclick = function () {
        if (!au.paused) { stop(); return; }          // 未播完再次点击 → 停止
        bar.classList.remove("hidden");
        wrap.classList.add("playing");
        safePlay(au, function () { toast("音频加载失败"); stop(); });
      };
      au.addEventListener("timeupdate", function () { if (!dragging) upd(); });
      au.addEventListener("loadedmetadata", upd);
      au.addEventListener("ended", function () { stop(); });
      function seekTo(e) {
        var r = bar.getBoundingClientRect();
        var x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
        var p = Math.min(1, Math.max(0, x / r.width));
        if (au.duration) { au.currentTime = p * au.duration; }
        fill.style.width = p * 100 + "%";
        if (knob) knob.style.left = p * 100 + "%";
        time.textContent = fmtTime(p * (au.duration || 0)) + " / " + fmtTime(au.duration || 0);
      }
      function onMove(e) { if (dragging) { seekTo(e); e.preventDefault(); } }
      function onUp() {
        if (!dragging) return;
        dragging = false; bar.classList.remove("dragging");
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
        document.removeEventListener("touchmove", onMove);
        document.removeEventListener("touchend", onUp);
      }
      function onDown(e) {
        dragging = true; bar.classList.add("dragging");
        bar.classList.remove("hidden");
        if (au.paused) { wrap.classList.add("playing"); safePlay(au); }
        seekTo(e); e.preventDefault();
        document.addEventListener("mousemove", onMove);
        document.addEventListener("mouseup", onUp);
        document.addEventListener("touchmove", onMove, { passive: false });
        document.addEventListener("touchend", onUp);
      }
      bar.addEventListener("mousedown", onDown);
      bar.addEventListener("touchstart", onDown, { passive: false });
      au.addEventListener("durationchange", upd);
      upd();
    });
  }

  /* ---------------- 视图 ---------------- */
  var app;

  /* mac 风格的滚动显现：列表项进视口才淡入上浮。
     miao 不挂任何样式，所以这里只是把 .in 补齐，切回原版不会有隐藏内容。 */
  var revealObserver = null, revealTimer = null;
  function revealItems(root) {
    var items = $all(".rv", root || document).filter(function (el) { return !el.classList.contains("in"); });
    if (!items.length) return;
    if (document.documentElement.getAttribute("data-style") !== "mac" || !window.IntersectionObserver) {
      items.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          en.target.classList.add("in");
          revealObserver.unobserve(en.target);
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    }
    items.forEach(function (el) { revealObserver.observe(el); });
  }
  function startRevealWatch() {
    if (!window.MutationObserver || !app) { document.documentElement.classList.add("rv-off"); return; }
    new MutationObserver(function () {
      if (revealTimer) return;
      revealTimer = setTimeout(function () { revealTimer = null; revealItems(app); }, 40);
    }).observe(app, { childList: true, subtree: true });
  }

  /* 首页就是分类页：不再单独做一个只有卡片的落地页 */
  function tutListFor(params) {
    params = params || {};
    var curCat = params.cat || "", curDiff = params.diff || "";
    var list = TUTS.filter(function (t) {
      return (!curCat || t.cat === curCat) && (!curDiff || t.diff === curDiff);
    });
    /* 静态站不再摆「按热度 / 按最新」；保持原来默认的章节数顺序，列表才不跳。 */
    list.sort(function (a, b) { return (b.chaps || 0) - (a.chaps || 0); });
    return list;
  }

  function vCategory(params) {
    var curCat = params.cat || "";
    var curDiff = params.diff || "";
    var list = tutListFor(params);
    function chipLink(label, key, val) {
      var p = { cat: curCat, diff: curDiff };
      /* 点一下定，再点同一个就取消：已经亮着的那颗把值清空再拼链接（「全部」本来就是空，不受影响） */
      var on = (key === "cat" ? curCat : curDiff) === val;
      p[key] = on ? "" : val;
      var qs = Object.keys(p).filter(function (k) { return p[k]; })
        .map(function (k) { return k + "=" + encodeURIComponent(p[k]); }).join("&");
      return '<a class="chip chip-' + key + (on ? " on" : "") + '" data-fkey="' + key + '" data-fval="' + esc(val) +
        '" href="#/category' + (qs ? "?" + qs : "") + '">' + label + "</a>";
    }
    /* 分类按「大类 → 小类」分组展示；「全部」清空分类；右侧按钮可收起/展开 */
    var catBody = Array.isArray(DATA.categories)
      ? catList().map(function (c) { return chipLink(c, "cat", c); }).join("")
      : Object.keys(DATA.categories).map(function (big) {
          var subs = DATA.categories[big] || [];
          if (!subs.length) return chipLink(big, "cat", big);
          return '<div class="cat-row"><span class="cat-big">' + esc(big) + "</span>" +
            subs.map(function (c) { return chipLink(c, "cat", c); }).join("") + "</div>";
        }).join("");
    var catOpen = store.get("catOpen", false);
    /* 首页分类栏里不摆「视频」：视频页自己有一栏同款分类，两边共用 site.js 那张表就够，
       在「全部」右边挂一颗跳别处的 chip 会让这排筛法看起来像混进了非分类项。 */
    var catChips = '<div class="cat-group">' +
      '<div class="cat-head">' + chipLink(T("list.all"), "cat", "") +
      '<span class="cat-toggle" id="catToggle" role="button" tabindex="0" aria-expanded="' + (catOpen ? "true" : "false") + '">' +
      (catOpen ? T("list.collapse") : T("list.expand")) + "</span></div>" +
      '<div class="cat-body' + (catOpen ? "" : " hidden") + '" id="catBody">' + catBody + "</div></div>";
    var diffChips = chipLink("全部难度", "diff", "") + ["入门", "掌握", "精通"].map(function (d) { return chipLink(d, "diff", d); }).join("");
    app.innerHTML =
      '<div class="container">' +
      '<h1 class="page-title">' + T("home.title") + '</h1>' +
      '<div class="filter-bar">' + catChips + "</div>" +
      '<div class="filter-bar" style="margin-top:-6px">' + diffChips + "</div>" +
      '<div id="tutList">' + (list.length ? '<div class="grid">' + list.map(tutCard).join("") + "</div>"
        : '<div class="empty">' + T("list.empty") + "</div>") + "</div>" +
      "</div>";
    var catTg = $("#catToggle");
    if (catTg) catTg.onclick = function () {
      var body = $("#catBody");
      var nowOpen = body.classList.toggle("hidden") === false;
      catTg.textContent = nowOpen ? T("list.collapse") : T("list.expand");
      catTg.setAttribute("aria-expanded", nowOpen ? "true" : "false");
      store.set("catOpen", nowOpen);
    };
  }

  /* 只换下面的教程卡：标题、分类栏、难度栏都不重画 */
  function partialCategory(params) {
    var wrap = $("#tutList");
    if (!wrap) return false;
    var list = tutListFor(params);
    wrap.innerHTML = list.length ? '<div class="grid">' + list.map(tutCard).join("") + "</div>"
      : '<div class="empty">' + T("list.empty") + "</div>";
    var curCat = params.cat || "", curDiff = params.diff || "";
    $all(".filter-bar .chip[data-fkey]").forEach(function (a) {
      var k = a.dataset.fkey, v = a.dataset.fval || "";
      var on = (k === "cat" ? curCat : curDiff) === v;
      a.classList.toggle("on", on);
      var p = { cat: curCat, diff: curDiff };
      p[k] = on ? "" : v;
      var qs = Object.keys(p).filter(function (x) { return p[x]; })
        .map(function (x) { return x + "=" + encodeURIComponent(p[x]); }).join("&");
      a.setAttribute("href", "#/category" + (qs ? "?" + qs : ""));
    });
    revealItems(wrap);
    return true;
  }

  function vTutorial(params) {
    var t = tut(params.id);
    if (!t) { v404(); return; }
    var done = doneSet(t.id);
    var chapters0 = t.chapters || [];
    var nextC = chapters0.filter(function (c) { return done.indexOf(c.id) < 0; })[0] || chapters0[0];
    var started = done.length > 0;
    var pct = chapters0.length ? tutProgress(t) : 0;
    var fav = t.faved === true;
    var chapters = t.chapters || [];
    var chapsN = chapters.length || t.chaps || 0;
    var chapItems = chapters.length ? chapters.map(function (c, i) {
      return '<a class="chap-item rv' + (isDone(t.id, c.id) ? " done" : "") + '" href="#/read/' + t.id + "/" + c.id + '">' +
        '<span class="idx">' + (isDone(t.id, c.id) ? "✓" : i + 1) + "</span>" +
        '<span class="tt">' + esc(c.title) + "</span></a>";
    }).join("") : '<div class="muted small" style="padding:12px 14px 16px">暂无章节</div>';
    app.innerHTML =
      '<div class="container">' +
      '<div class="crumb"><a href="#/">首页</a> / <a href="#/category?cat=' + encodeURIComponent(t.cat) + '">' + esc(t.cat) + "</a> / " + esc(t.title) + "</div>" +
      '<div class="tut-hero card">' +
      '<div class="cover-wrap">' + coverHtml(t, "hero") +
      (coverSrc(t, "hero")
        ? '<button class="card-eye" type="button" data-eye="' + t.id + '" title="缩放查看完整图">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"></path><circle cx="12" cy="12" r="3"></circle></svg>完整图</button>'
        : "") + "</div>" +
      '<div class="info"><h1>' + esc(t.title) + "</h1>" +
      tutMeta(t, { author: true }) +
      '<div class="tags">' + t.tags.map(function (x) { return '<span class="chip">' + esc(x) + "</span>"; }).join("") + "</div>" +
      '<p class="intro">' + esc(t.intro) + "</p>" +
      '<div class="ops">' + (nextC
        ? '<a class="btn btn-primary" href="#/read/' + t.id + "/" + nextC.id + '">' + (started ? "继续学习 · 已学 " + pct + "%" : "开始学习") + "</a>"
        : '<a class="btn btn-primary" href="#/' + t.id + '">开始学习</a>') +
      '<button class="btn star-btn ' + (fav ? "on" : "ghost") + '" id="favBtn" title="' + (fav ? "已收藏在本机，点击取消" : "收藏这门教程（只存本机）") + '">' +
      '<i class="star-ico">' + (fav ? "★" : "☆") + "</i>" + (fav ? "已收藏" : "收藏") + "</button></div>" +
      "</div></div>" +
      '<div class="tut-cols">' +
      '<div class="chap-list card"><div style="padding:10px 14px 4px;font-weight:700">章节目录 · 共 ' + chapsN + " 章</div>" + chapItems + "</div>" +
      '<div class="side-card card">' +
      '<h3>作者 · 课程信息</h3>' +
      '<div class="author-row"><div class="author-main"><div class="author-name">' + esc(t.author) + "</div>" +
      '<div class="muted small">喵站官方整理，内容永久免费</div></div></div>' +
      '<div class="side-sep"></div>' +
      '<div class="kv"><span>章节数</span><span>' + chapsN + "</span></div>" +
      '<div class="kv"><span>本机已学</span><span>' + done.length + " / " + chapsN + "</span></div>" +
      '<div class="kv"><span>难度</span><span class="kv-diff">' + diffBadge(t) + "</span></div>" +
      '<div class="kv"><span>最近更新</span><span>' + esc(t.updated) + "</span></div>" +
      "</div></div></div>";

    $("#favBtn").onclick = function () {
      var turnOn = t.faved !== true;
      (turnOn ? API.post("/api/tutorials/" + t.id + "/fav") : API.del("/api/tutorials/" + t.id + "/fav"))
        .then(function (d) {
          t.faved = d.faved;
          var i = state.favs.indexOf(t.id);
          if (d.faved && i < 0) state.favs.push(t.id);
          if (!d.faved && i >= 0) state.favs.splice(i, 1);
          save();
          vTutorial(params);
          toast(d.faved ? "已收藏到本机" : "已取消收藏");
        })
        .catch(function (e) { toast(e.message || "操作失败"); });
    };
  }

  /* 阅读页滚动记忆：侧栏目录的滚动位置跨渲染保留；同章重渲染（完成/加载更多）不跳窗口 */
  var readMem = { tid: "", key: "", treeTop: 0 };

  /* 章节目录里若带 md（Markdown 源），优先按 Markdown 渲染；否则继续用旧 .js 的 blocks。 */
  function chapterBlocks(c) {
    if (typeof c.md === "string" && c.md.trim()) {
      if (c._mdSrc !== c.md) { c._mdBlocks = mdToBlocks(c.md); c._mdSrc = c.md; }
      return c._mdBlocks;
    }
    return c.blocks || [];
  }

  function vRead(params) {
    var t = tut(params.id);
    if (!t) { v404(); return; }
    if (!t.chapters || !t.chapters.length) {
      app.innerHTML = '<div class="auth-wrap"><div class="auth-card card"><h1>暂无内容</h1>' +
        '<p class="sub">这一章还没有正文内容。</p>' +
        '<a class="skip-link" href="#/tutorial/' + esc(t.id) + '">返回教程详情 →</a></div></div>';
      return;
    }
    var c = chap(t, params.cid) || t.chapters[0];
    var blocks = chapterBlocks(c);
    if (!c.blocks) c.blocks = [];          // 章节正文加载失败时只有 {id,title} 桩，兜底空数组防崩溃
    setInlineRefs(t.id, t.chapters);       // 正文里的「第 N 课」要靠章号表才知道跳哪
    var idx = t.chapters.indexOf(c);
    var prev = t.chapters[idx - 1], next = t.chapters[idx + 1];
    var done = isDone(t.id, c.id);
    var win = BE.chapterWin[t.id + ":" + c.id] || null;

    /* 渲染前记下侧栏目录滚动位置与窗口位置，渲染后恢复 */
    var prevTree = $(".read-tree");
    if (prevTree) readMem.treeTop = prevTree.scrollTop;
    var viewKey = t.id + ":" + c.id;
    var sameChap = readMem.key === viewKey;
    var winY = window.scrollY;

    var tree = t.chapters.map(function (x) {
      return '<a class="rt-item' + (x.id === c.id ? " on" : "") + (isDone(t.id, x.id) ? " done" : "") + '" href="#/read/' + t.id + "/" + x.id + '">' +
        '<span class="dot"></span><span>' + esc(x.title) + "</span></a>";
    }).join("");

    var outline = [];
    blocks.forEach(function (b, i) {
      if (/^h[23]$/.test(b.t)) outline.push('<a data-h="h2-' + i + '">' + esc(b.text) + "</a>");
    });

    var moreHtml = (win && win.hasMore)
      ? '<div style="text-align:center;padding:18px"><button class="btn btn-soft" id="loadMore">继续加载（已读约 ' + fmtStat(win.nextOffset) + " / 共 " + fmtStat(win.totalChars) + " 字）</button></div>"
      : "";
    /* 文档类教程不再挂「进入考试」入口；这里只保留完成标记。 */
    var opsHtml = '<div class="art-ops">' +
      '<button class="btn ' + (done ? "btn-soft" : "btn-primary") + '" id="doneBtn">' + (done ? "✓ 已完成（点击取消）" : "完成！") + "</button>" +
      "</div>";

    app.innerHTML =
      '<div class="read-wrap"><div class="read-grid">' +
      '<aside class="read-tree card"><div class="rt-title">' + esc(t.title) + "</div>" + tree + "</aside>" +
      '<article class="article">' +
      "<h1>" + esc(c.title) + "</h1>" +
      '<div class="art-meta">' + esc(t.title) + " · 第 " + (idx + 1) + "/" + t.chapters.length + " 章 · " + esc(t.author) + "</div>" +
      blocks.map(blockHtml).join("") +
      opsHtml +
      '<div class="pn-nav">' +
      (prev
        ? '<a class="pn-item card" href="#/read/' + t.id + "/" + prev.id + '"><div class="lb">← 上一篇</div><div class="tt">' + esc(prev.title) + "</div></a>"
        : '<div class="pn-item card off"><div class="lb">← 上一篇</div><div class="tt">没有了</div></div>') +
      (next
        ? '<a class="pn-item card next" href="#/read/' + t.id + "/" + next.id + '"><div class="lb">下一篇 →</div><div class="tt">' + esc(next.title) + "</div></a>"
        : '<a class="pn-item card next" href="#/tutorial/' + t.id + '"><div class="lb">下一篇 →</div><div class="tt">返回教程目录</div></a>') +
      "</div></article>" +
      '<aside class="read-side">' +
      '<div class="outline card"><h4>本篇大纲</h4>' + (outline.join("") || '<span class="muted small">无小节</span>') + "</div>" +
      "</aside>" +
      "</div></div>";

    if (sameChap) window.scrollTo(0, winY); else window.scrollTo(0, 0);
    var treeEl = $(".read-tree");
    if (treeEl) {
      /* CSS scroll-behavior:smooth 会让 scrollTop 赋值变异步动画,必须用 instant 瞬时定位 */
      var setTree = function (top) {
        if (treeEl.scrollTo) treeEl.scrollTo({ top: top, behavior: "instant" });
        else treeEl.scrollTop = top;
      };
      if (readMem.tid === t.id) setTree(readMem.treeTop);
      /* 当前章节项若不在侧栏可视区内,把它滚到居中可见 */
      var onItem = $(".rt-item.on", treeEl);
      if (onItem) {
        var tb = treeEl.getBoundingClientRect(), ib = onItem.getBoundingClientRect();
        if (ib.top < tb.top || ib.bottom > tb.bottom) {
          setTree(treeEl.scrollTop + (ib.top - tb.top) - (treeEl.clientHeight - ib.height) / 2);
        }
      }
      readMem.treeTop = treeEl.scrollTop;
    }
    readMem.tid = t.id; readMem.key = viewKey;
    bindCopy();
    bindAudio();
    bindEnCards();
    var moreBtn = $("#loadMore");
    if (moreBtn) moreBtn.onclick = function () {
      var y = window.scrollY;
      BE.loadChapter(t.id, c.id, win.nextOffset).then(function () {
        vRead(params);
        window.scrollTo(0, y);
      }).catch(function (e) { toast(e.message || "加载失败"); });
    };
    $all(".outline a").forEach(function (a) {
      a.onclick = function () {
        var el = document.getElementById(a.dataset.h);
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" });
      };
    });
    var db = $("#doneBtn");
    if (db) db.onclick = function () {
      var arr = state.progress[t.id] || (state.progress[t.id] = []);
      var i = arr.indexOf(c.id);
      var nowDone;
      if (i >= 0) { arr.splice(i, 1); nowDone = false; toast("已取消完成标记"); }
      else {
        arr.push(c.id); nowDone = true;
        if (t.chapters.every(function (x) { return arr.indexOf(x.id) >= 0; })) toast("恭喜！已学完整本「" + t.title + "」");
        else toast("本章已完成，进度记在本机");
      }
      save();
      /* 只改这颗按钮和左侧目录的圆点，不再 vRead 重渲染整页 ——
         否则整篇正文会消失一帧再回来，也就是用户说的「闪屏」。 */
      db.className = "btn " + (nowDone ? "btn-soft" : "btn-primary");
      db.textContent = nowDone ? "✓ 已完成（点击取消）" : "完成！";
      var rt = $(".rt-item.on");
      if (rt) rt.classList.toggle("done", nowDone);
    };
  }

  function vSearch(params) {
    var q = (params.q || "").trim();
    var tab = params.tab || "tutorial";
    var ql = q.toLowerCase();
    var rTut = q ? TUTS.filter(function (t) {
      /* keywords 是目录里带来的这批课「教了哪些词」（英语入门那 200 个词就在里面），
         不加载正文也能搜到 apple、tomato —— 只有正文级的全文搜索才需要把那门课拉下来 */
      return (t.title + t.intro + t.tags.join("") + " " + (t.keywords || []).join(" ")).toLowerCase().indexOf(ql) >= 0;
    }) : [];
    var rChap = [];
    if (q) TUTS.forEach(function (t) {
      /* 按需加载之后正文不在首屏，章节这一档只比标题；点进那门课之后正文才在本地 */
      (t.chapters || []).forEach(function (c) {
        if ((c.title || "").toLowerCase().indexOf(ql) >= 0) rChap.push({ t: t, c: c });
      });
    });
    var rAuth = [];
    if (q) TUTS.forEach(function (t) {
      if (t.author.toLowerCase().indexOf(ql) >= 0 && rAuth.indexOf(t.author) < 0) rAuth.push(t.author);
    });
    function hi(s) { return q ? esc(s).replace(new RegExp("(" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"), "<mark>$1</mark>") : esc(s); }
    function cnt(n) { return '<span class="muted small"> ' + n + "</span>"; }

    var body = "";
    if (!q) body = '<div class="empty">输入关键词，搜索教程、章节或作者</div>';
    else if (tab === "tutorial") body = rTut.length ? rTut.map(function (t) {
      return '<a class="s-item card" href="#/tutorial/' + t.id + '"><h4>' + hi(t.title) + "</h4><p>" + hi(t.intro.slice(0, 60)) + "…</p>" +
        tutMeta(t, { author: true }) + "</a>";
    }).join("") : '<div class="empty">没有找到相关教程，试试其他关键词</div>';
    else if (tab === "chapter") body = rChap.length ? rChap.map(function (r) {
      return '<a class="s-item card" href="#/read/' + r.t.id + "/" + r.c.id + '"><h4>' + hi(r.c.title) + "</h4><p>" + hi(r.t.title) + " · " + esc(r.t.author) + "</p></a>";
    }).join("") : '<div class="empty">没有找到相关章节</div>';
    else body = rAuth.length ? rAuth.map(function (a) {
      var ts = TUTS.filter(function (t) { return t.author === a; });
      return '<div class="s-item card"><h4>' + hi(a) + '</h4><p>发布教程 ' + ts.length + " 门：" + ts.map(function (t) { return '<a href="#/tutorial/' + t.id + '">' + esc(t.title) + "</a>"; }).join("、") + "</p></div>";
    }).join("") : '<div class="empty">没有找到相关作者</div>';

    app.innerHTML =
      '<div class="container search-wrap">' +
      '<h1 class="page-title">搜索' + (q ? "：“" + esc(q) + "”" : "") + "</h1>" +
      '<div class="search-tabs">' +
      '<a class="chip' + (tab === "tutorial" ? " on" : "") + '" href="#/search?q=' + encodeURIComponent(q) + '&tab=tutorial">教程' + (q ? cnt(rTut.length) : "") + "</a>" +
      '<a class="chip' + (tab === "chapter" ? " on" : "") + '" href="#/search?q=' + encodeURIComponent(q) + '&tab=chapter">章节' + (q ? cnt(rChap.length) : "") + "</a>" +
      '<a class="chip' + (tab === "author" ? " on" : "") + '" href="#/search?q=' + encodeURIComponent(q) + '&tab=author">作者' + (q ? cnt(rAuth.length) : "") + "</a>" +
      "</div>" +
      (q ? '<div class="muted small search-scope">搜索范围：课程名、章节标题与课程带的词表。正文是点开那门课才下载到本地的，不为一次搜索把全站拉下来。</div>' : "") +
      body + "</div>";
    var ns = $("#navSearch"); if (ns) ns.value = q;
  }

  /* 数据没加载上：纯静态站只可能是 assets/data/ 那几份文件没到位 */
  function beOffline() {
    app.innerHTML = '<div class="auth-wrap"><div class="auth-card card">' +
      "<h1>页面打不开：教程数据没加载上</h1>" +
      '<p class="sub">本站是纯静态站，正文与题库都在 <code>assets/data/</code> 下面。' +
      '请确认这些文件都在、并且页面是通过 HTTP 地址打开的（直接双击 html 用 file:// 打开可能被浏览器拦下）。</p>' +
      '<div class="api-ops" style="justify-content:center">' +
      '<button class="btn btn-primary btn-sm" id="beRetry">重新连接</button></div>' +
      '<p class="muted small">' + esc((BE.error && BE.error.message) || "") + "</p></div></div>";
    var b = $("#beRetry");
    if (b) b.onclick = function () { BE.error = null; BE.ready = false; router(); };
  }

  function v404() {
    app.innerHTML = '<div class="container"><div class="empty" style="padding:90px 0">' +
      '<div style="font-size:3rem;font-weight:800;color:var(--accent)">404</div>' +
      "<p>页面走丢了，回首页继续学习喵~</p>" +
      '<a class="btn btn-primary" href="#/" style="margin-top:14px">回首页</a></div></div>';
  }

  /* ---------------- 路由 ---------------- */
  function parseHash() {
    var h = location.hash.replace(/^#/, "") || "/";
    var qIdx = h.indexOf("?");
    var path = qIdx >= 0 ? h.slice(0, qIdx) : h;
    var params = {};
    if (qIdx >= 0) h.slice(qIdx + 1).split("&").forEach(function (kv) {
      var p = kv.split("="); if (p[0]) params[p[0]] = decodeURIComponent(p[1] || "");
    });
    var seg = path.split("/").filter(Boolean);
    return { seg: seg, params: params };
  }

  /* ---------------- 同一板块内切换：交叉虚化 ----------------
     文档左侧合集、视频合集、题库列表点进去时，不要再走整页「淡入 + 上浮」；
     先把旧页面拍一张快照盖在上面，路由把新页面画好之后让快照淡出，
     新内容在下面同时露出来 —— 视觉上就是交叉虚化，旧页不会先消失再弹起。 */
  function sectionOf(hash) {
    return String(hash || "").replace(/^#\/?/, "").split(/[/?]/)[0] || "";
  }
  function sameSection(href) {
    var a = sectionOf(href), b = sectionOf(location.hash);
    if (a === b && (a === "read" || a === "video" || a === "bank")) return true;
    return b === "tutorial" && a === "read";       /* 详情页左目录 → 正文 */
  }
  function viewDone() {
    try { document.dispatchEvent(new CustomEvent("miao:view")); } catch (e) { /* 老浏览器 */ }
  }
  var routeFading = false;
  function routeCrossfade(href) {
    /* 非「精致」不做任何交叉虚化 / 页面转场，直接换页 */
    if (document.documentElement.getAttribute("data-style") !== "mac") {
      if (href !== location.hash) location.hash = href;
      return;
    }
    var reduced = false;
    try { reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { }
    if (routeFading || reduced || !app || href === location.hash) {
      if (href !== location.hash) location.hash = href;
      return;
    }
    var overlay = document.createElement("div");
    overlay.className = "route-xfade";
    overlay.setAttribute("aria-hidden", "true");
    var inner = document.createElement("div");
    inner.className = "route-xfade-inner";
    inner.innerHTML = app.innerHTML;
    inner.style.transform = "translateY(" + (-(window.scrollY || 0)) + "px)";
    overlay.appendChild(inner);
    var navEl = document.querySelector("header.nav");
    if (navEl) overlay.style.top = Math.max(0, navEl.getBoundingClientRect().height) + "px";
    /* 快照里的媒体不要再拉一遍、更不要在淡出时串声 */
    Array.prototype.forEach.call(overlay.querySelectorAll("video, audio"), function (el) {
      el.removeAttribute("src");
      el.removeAttribute("autoplay");
      Array.prototype.forEach.call(el.querySelectorAll("source"), function (src) { src.removeAttribute("src"); });
    });
    /* 左目录自己也会滚，快照里把它对准原来的位置，避免切章时目录“跳一下” */
    var oldTree = app.querySelector(".read-tree");
    var newTree = overlay.querySelector(".read-tree");
    if (oldTree && newTree) newTree.scrollTop = oldTree.scrollTop;
    document.body.classList.add("route-xfade-on");
    document.body.appendChild(overlay);
    routeFading = true;
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      document.removeEventListener("miao:view", finish);
      /* 新页面已经画好：这一屏的 .rv 直接算“已出现”，并停掉上浮动画；
         否则快照淡出后它们会从下面再弹一次。 */
      Array.prototype.forEach.call(app.querySelectorAll(".rv"), function (el) {
        el.classList.add("in", "no-anim");
      });
      app.classList.add("xfade-static");
      document.body.classList.remove("route-xfade-on");
      overlay.classList.add("out");
      setTimeout(function () { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 320);
      routeFading = false;
    }
    document.addEventListener("miao:view", finish);
    location.hash = href;
    setTimeout(finish, 900);          /* 数据加载慢时兜底，不让快照一直盖着 */
  }
  function onRouteClick(ev) {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
    if (!a.closest(".rt-item, .pn-item, .v-ep, .v-card, .algo-line-title, .chap-item, .tut-hero .btn")) return;
    var href = a.getAttribute("href");
    if (!/^#\/(read|video|bank)(\/|\?|$)/.test(href)) return;
    if (href === location.hash) { ev.preventDefault(); return; }   /* 当前这一条：不重画 */
    if (!sameSection(href)) return;                                 /* 跨板块仍走原来的页面转场 */
    ev.preventDefault();
    routeCrossfade(href);
  }

  async function router() {
    var r = parseHash(), s = r.seg;
    /* 「考试」页已下线：老书签 / 老链接一律送到题库 */
    if (s[0] === "exams") { location.hash = "#/bank"; viewDone(); return; }
    closeSettings();          /* 换页就把通用设置收掉：里面那张学习记录是按当时那份数据画的 */
    /* 语言菜单可能被临时挂到 body 上（避免被代码栏裁切）；换页时把遗留的那份清掉 */
    Array.prototype.forEach.call(document.querySelectorAll("body > .algo-lang-menu"), function (m) { m.remove(); });
    /* 算法题里的代码设置是另一张模态卡，换页也一并收掉 */
    Array.prototype.forEach.call(document.querySelectorAll("body > .mask"), function (m) {
      if (m.querySelector(".algo-code-set") || m.querySelector(".algo-cpp-guide")) m.remove();
    });
    if (window.MIAO_CLOSE_FOOT) window.MIAO_CLOSE_FOOT();   /* 页脚那两个弹层同理，换页就收掉 */
    /* 导航高亮：只有视频与考试这两个真页面参与；首页那颗永远不亮（它一匹配就全站都亮了） */
    var navOn = s[0] === "bank" ? "#/bank" : s[0] === "video" ? "#/video" : "";
    $all(".nav-links a").forEach(function (a) {
      a.classList.toggle("on", !!navOn && a.getAttribute("href") === navOn);
    });
    /* 读者一动（换页、进考场、回首页），正在跑的预取立刻让路 —— 补齐别的分片永远不是当前的事 */
    if (API.stopPrefetch) API.stopPrefetch();
    /* 算法题库的做题页收起页脚，但不收导航条 —— 它照力扣那样把「回列表」留在地址栏下面 */
    document.body.classList.toggle("algo-mode", s[0] === "bank" && !!s[1]);
    if (!BE.ready && !BE.error) await BE.boot();
    /* 列表页只改下面的列表：分类 / 难度 / 视频 / 题库筛选都不重画上面的标题和筛选栏 */
    if ((s.length === 0 || s[0] === "category") && $("#tutList") && partialCategory(r.params)) return;
    if (s[0] === "video" && !s[1] && $("#vList") && window.MIAO_VIDEO_UI && window.MIAO_VIDEO_UI.partial) {
      if (window.MIAO_VIDEO_UI.partial(r.params)) return;
    }
    if (BE.error && s[0] !== "login") { beOffline(); viewDone(); return; }
    /* 正文与考场脚本都是点开才拉的：先给一句到位的等待提示，别让人对着不动的旧页面猜 */
    var wantId = s[1];
    var needFetch = (s[0] === "tutorial" || s[0] === "read") &&
      wantId && !API.bodyReady(wantId, s[2] || "");
    /* 大题库：目录 + 界面是一份，做题页再要沙箱与编辑器；两者只要缺一项就先摆加载提示 */
    var needBank = s[0] === "bank" &&
      (!(window.MIAO_BANK && window.MIAO_BANK_UI) || (!!s[1] && !algoEngine()));
    /* 视频那两份脚本（清单 + 界面）也在首屏之外，第一次进视频页同样先说一句 */
    var needVideo = s[0] === "video" && !videoUi();
    if (needFetch || needBank || needVideo) {
      app.innerHTML = '<div class="container"><div class="empty">' +
        (s[0] === "tutorial" ? "正在取这本教程的目录…"
          : s[0] === "video" ? "正在取视频清单…"
            : s[0] === "bank" ? "正在取题库…" : "正在取这一课的正文…") + "</div></div>";
    }
    try {
      if (s[0] === "tutorial" && s[1]) {
        await BE.ensureTutorial(s[1]);
      } else if (s[0] === "read" && s[1] && s[2]) {
        await BE.ensureTutorial(s[1]);
        try { await BE.loadChapter(s[1], s[2]); }       // 游客也可读；这一条只拉骨架 + 这一章的分片
        catch (e) { toast(e.message || "本章加载失败"); }
      } else if (s[0] === "bank") {
        /* 列表页：只拉当前这一页目录（搜索 / 筛选才拉全量目录）；做题页：只拉这道题的分片 */
        await API.ensureBank(!!s[1]);
        if (s[1]) await API.ensureBankProblem(decodeURIComponent(s[1]));
        else {
          if ((r.params.q || r.params.cat || r.params.diff) && !API.bank.hasAllPages()) {
            app.innerHTML = '<div class="container"><div class="empty">正在检索题库…</div></div>';
          }
          await API.ensureBankList(r.params);
        }
      }
      else if (s[0] === "video") {
        await API.ensureVideos();                       // 数据在前、界面在后；拉成功之前 MIAO_VIDEO_UI 不存在
      }
    } catch (e) {
      toast((e && e.message) || "加载失败");
    }
    /* 数据到位、真正要画下一屏时才放开上浮；加载期间旧页保持静止，不再重演一次转场 */
    if (app) app.classList.remove("xfade-static");
    if (s.length === 0) vCategory(r.params);
    else if (s[0] === "category") vCategory(r.params);
    else if (s[0] === "tutorial" && s[1]) vTutorial({ id: s[1] });
    else if (s[0] === "read" && s[1] && s[2]) {
        vRead({ id: s[1], cid: s[2] });
        /* 这一章已经落在页面上了：人若没别的事，空了再把这本教程其余的分片补齐 */
        if (API.prefetchCourse) API.prefetchCourse(s[1], s[2]);
      }
    else if (s[0] === "bank") {
      var BUI = window.MIAO_BANK_UI;                /* 题库界面脚本进 #/bank 才注入 */
      if (!BUI) { v404(); viewDone(); return; }
      if (s[1]) {
        var BAUI = algoUi();
        if (!BAUI) { v404(); viewDone(); return; }
        BAUI.vProblem(app, decodeURIComponent(s[1]), { base: "#/bank" });
      } else BUI.vList(app, r.params);
      viewDone();
      return;
    }
    else if (s[0] === "video") {
      var VUI = videoUi();                              /* 界面脚本此刻才在 window 上 */
      if (!VUI) { v404(); viewDone(); return; }
      VUI.mount(window.MIAO_VIDEOS);                    /* 摊平合集与序号：列表与右栏都读这份索引 */
      if (s[1]) VUI.vWatch(app, decodeURIComponent(s[1]));
      else VUI.vList(app, r.params);
    }
    else if (s[0] === "search") vSearch(r.params);
    else v404();
    window.scrollTo(0, 0);
    viewDone();
  }

  /* ---------------- 启动 ---------------- */
  /* 课末考试的 onPassed 回调随考场界面一起删了；完成标记现在只由阅读页的「完成！」写。 */
  function init() {
    app = $("#app");
    startRevealWatch();
    document.addEventListener("click", onRouteClick);
    window.MIAO_ROUTE_CROSSFADE = routeCrossfade;
    window.MIAO_NAV = function (h) { location.hash = h; };
    applyLang();                 /* 静态骨架按存下来的语言先写一遍，导航再按同一份文案生成 */
    renderNavRight();
    bindNavSoon();
    applyTheme();
    /* 页脚两颗入口各开各的弹层（他这轮点明的：不要弹进通用设置）。
       通用设置里那两栏照旧留着，是另一条路 —— 同一份登记，两种入口。 */
    var jb = $("#joinBtn");
    if (jb) jb.onclick = openJoin;
    var sb = $("#sponsorBtn");
    if (sb) sb.onclick = openSponsor;
    var ns = $("#navSearch");
    ns.onkeydown = function (e) {
      if (e.key === "Enter") location.hash = "#/search?q=" + encodeURIComponent(ns.value.trim());
    };
    window.addEventListener("hashchange", router);
    router();
  }
  window.MIAO_MD = MD_MAKE;                /* Markdown 渲染层：mdToBlocks / inline，旧 .js 正文继续走 blocks */
  window.MIAO_HL = (function () {          /* 自测用：正文高光不碰 DOM，喂一段代码就能验「剥掉 span 必须逐字等于原文」 */
    return { code: hlCode, py: hlPy, js: hlJs, html: hlHtml, css: hlCss, json: hlJson,
      yaml: hlYaml, ini: hlIni, text: hlText, shell: hlShell, cpp: hlCpp,
      /* 考场编辑器（code-editor.js）的 C++ 那把尺与共用的补全表读这两份词表 —— 关键字表只许这一处有 */
      cppKw: CPP_KW, cppTy: CPP_TYPES };
  })();
  document.addEventListener("DOMContentLoaded", init);
})();
