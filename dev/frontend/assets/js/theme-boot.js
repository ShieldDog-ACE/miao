/* 首屏主题预置：在样式表生效前就把主题、风格、语言、字体与字号定好，
   否则深色用户会先看到一帧白底、英文用户会先看到一帧中文导航（闪烁）。
   判定规则与 app.js 的 applyTheme 保持一致：
     data-theme = light | dark | pink | auto（auto 解析成 light / dark）
     data-style = miao | mac（miao 是原版，mac 是苹果风）
     data-lang  = zh | en | ko | ja（同时写 <html lang>，读屏与断行都靠它）
     data-font  = system | sans | serif | kai | round | mono（样式表按它换 --font）
     --fs-base  = 8–48 的整数 px，默认 12
   pink 只作旧数据兼容：齿轮里只有浅色 / 深色 / 跟随三档。
   必须作为独立文件加载：站点 CSP 是 script-src 'self'，内联脚本会被拦。 */
(function () {
  try {
    var t = JSON.parse(localStorage.getItem("miao_theme") || '"auto"');
    if (t !== "light" && t !== "dark" && t !== "pink") {
      t = (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
    }
    document.documentElement.setAttribute("data-theme", t);

    var st = JSON.parse(localStorage.getItem("miao_style") || '"miao"');
    if (st !== "miao" && st !== "mac") st = "miao";
    document.documentElement.setAttribute("data-style", st);

    var lg = JSON.parse(localStorage.getItem("miao_lang") || '"zh"');
    if (lg !== "zh" && lg !== "en" && lg !== "ko" && lg !== "ja") lg = "zh";
    document.documentElement.setAttribute("data-lang", lg);
    document.documentElement.setAttribute("lang",
      lg === "zh" ? "zh-CN" : lg === "en" ? "en" : lg === "ko" ? "ko" : "ja");

    var ft = JSON.parse(localStorage.getItem("miao_font") || '"system"');
    if (["system", "sans", "serif", "kai", "round", "mono"].indexOf(ft) < 0) ft = "system";
    document.documentElement.setAttribute("data-font", ft);

    var fs = Number(JSON.parse(localStorage.getItem("miao_fs") || "12"));
    if (!isFinite(fs)) fs = 12;
    fs = Math.min(48, Math.max(8, Math.round(fs)));
    document.documentElement.style.setProperty("--fs-base", fs + "px");
  } catch (e) { /* 本地存储不可用时保持默认浅色，不阻断页面 */ }
})();
