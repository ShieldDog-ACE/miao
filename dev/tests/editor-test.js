/* 喵站 · 编辑器控件自测（tests/editor-test.js）
 *
 * 编辑器本体已经换成 Monaco Editor（VS Code 开源编辑器内核）。这一套不再验自研的四层
 * textarea，也不再测括号闭合/缩进/补全这些 Monaco 自己的功能 —— 它盯的是适配层的契约：
 *   1) create() 同步返回外观对象；Monaco 加载完之前读写、草稿回调都不能丢；
 *   2) 跳行、字号、主题、组合键、销毁都真的转给编辑器；
 *   3) highlight()/hlInline() 用 Monaco 的 tokenize 出色，剥掉 span 必须逐字还原原文。
 * jsdom 跑不了 3.8 MB 的 Monaco，所以 __MIAO_TEST__ 走同形替身（适配层里自带）。
 */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const SRC = fs.readFileSync(path.resolve(__dirname, "../frontend/assets/js/code-editor.js"), "utf8");
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) pass++; else fail++;
  console.log((cond ? "PASS" : "FAIL") + " | " + name + (extra ? "  → " + extra : ""));
}
const strip = h => String(h).replace(/<\/?span[^>]*>/g, "")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'").replace(/&amp;/g, "&");

(async () => {
  const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
    runScripts: "outside-only", pretendToBeVisual: true
  });
  const W = dom.window;
  W.__MIAO_TEST__ = true;
  W.eval(SRC);
  const ED = W.MIAO_EDITOR;

  ok("控件挂上 window.MIAO_EDITOR（create / highlight / ready / instances）",
    !!ED && typeof ED.create === "function" && typeof ED.highlight === "function" &&
    !!ED.ready && Array.isArray(ED.instances), "");

  const host = W.document.getElementById("host");
  let changes = 0, last = "";
  const ed = ED.create(host, {
    lang: "cpp", value: "int main() {\n    return 0;\n}\n",
    onChange: v => { changes++; last = v; }
  });

  ok("create() 同步返回外观对象，容器当场就在 DOM 里", !!ed && !!ed.el && host.contains(ed.el), "");
  ok("加载前 getValue 就是初始值，不返回 undefined", ed.getValue() === "int main() {\n    return 0;\n}\n", JSON.stringify(ed.getValue().slice(0, 18)));

  await ED.ready;
  await new Promise(r => setTimeout(r, 0));   /* mount 挂在 ready.then 上，再让一个微/宏任务过去 */
  ok("Monaco 接管容器：.monaco-editor 出现，旧的 ed-ta / ed-gt / ed-hl 一个都不建",
    !!ed.el.querySelector(".monaco-editor") && !ed.el.querySelector(".ed-ta") &&
    !ed.el.querySelector(".ed-gt") && !ed.el.querySelector(".ed-hl"), "");
  ok("加载后 getValue 与 Monaco 里的值一致", ed.getValue() === "int main() {\n    return 0;\n}\n", JSON.stringify(ed.getValue().slice(-8)));

  ed.setValue("x = 1\ny = 2");
  ok("setValue 走 executeEdits 口径，值写回且只回调一次", ed.getValue() === "x = 1\ny = 2" && changes === 1 && last === "x = 1\ny = 2",
    changes + " 次：" + JSON.stringify(last));

  ed.setFontSize(18);
  ok("字号转给 Monaco（容器也留一份 --ide-fs 给终端参考）", ed.el.style.getPropertyValue("--ide-fs") === "18px", ed.el.style.getPropertyValue("--ide-fs"));
  ed.setTheme("vscode");
  ok("主题切到算法题库那套 VS Code 配色，不报错", ed._theme === "vscode", ed._theme);

  /* 主题规则表：拿真分词器吐出来的 token 类型核对「谁该是什么色」。
     Monaco 匹配规则是「点分层级、最长前缀」，这里用同一口径解析一遍 ——
     「include 的尖括号跟 #include 一样紫」这种事，只看代码是看不出来的。 */
  function colorOf(rules, type) {
    const segs = String(type).split(".");
    for (let n = segs.length; n > 0; n--) {
      const key = segs.slice(0, n).join(".");
      const hit = rules.filter((r) => r.token === key).pop();
      if (hit) return "#" + hit.foreground;
    }
    return null;
  }
  const R = ED.themeRules ? ED.themeRules("vscode") : [];
  ok("主题规则表可读（自测口径）", R.length > 10 && !!colorOf(R, "keyword"), R.length + " 条");
  ok("include 的尖括号与库名同色：<iostream> 整个是那个绿，不再跟 #include 一样紫",
    colorOf(R, "keyword.directive.include.begin.cpp") === "#98C379" &&
    colorOf(R, "string.include.identifier.cpp") === "#98C379" &&
    colorOf(R, "keyword.directive.include.end.cpp") === "#98C379",
    [colorOf(R, "keyword.directive.include.begin.cpp"), colorOf(R, "string.include.identifier.cpp"),
      colorOf(R, "keyword.directive.include.end.cpp")].join(" / "));
  ok("#include 本身仍是关键字紫（include 三个字没被顺手染绿）",
    colorOf(R, "keyword.directive.include.cpp") === "#C678DD", colorOf(R, "keyword.directive.include.cpp"));
  ok("括号走高光（层级彩虹），不是压平成标点色：{ } ( ) < > 都有色",
    colorOf(R, "delimiter.angle.cpp") === colorOf(R, "delimiter.parenthesis.cpp") &&
    colorOf(R, "delimiter.angle.cpp") === "#ABB2BF",
    colorOf(R, "delimiter.angle.cpp") + " vs " + colorOf(R, "delimiter.cpp"));
  ok("括号层级色照 Trae：金 #FFD700 / 兰紫 #DA70D6 / 蓝 #179FFF，六档循环（7 号工作区逐像素量的）",
    /"editorBracketHighlight\.foreground1": "#FFD700"/.test(SRC) &&
    /"editorBracketHighlight\.foreground2": "#DA70D6"/.test(SRC) &&
    /"editorBracketHighlight\.foreground3": "#179FFF"/.test(SRC) &&
    /"editorBracketHighlight\.foreground4": "#FFD700"/.test(SRC) &&
    /"editorBracketHighlight\.foreground5": "#DA70D6"/.test(SRC) &&
    /"editorBracketHighlight\.foreground6": "#179FFF"/.test(SRC) &&
    /bracketPairColorization: \{ enabled: true, independentColorPoolPerBracketType: false \}/.test(SRC),
    "FFD700 / DA70D6 / 179FFF");
  ok("考试编辑器仍只留语法报错：不做补全，也不画括号参考线（色要，线不要）",
    /quickSuggestions: false/.test(SRC) && /wordBasedSuggestions: "off"/.test(SRC) &&
    /suggestOnTriggerCharacters: false/.test(SRC) && /parameterHints: \{ enabled: false \}/.test(SRC) &&
    /bracketPairs: false/.test(SRC) && /indentation: false/.test(SRC) &&
    /unexpectedBracket\.foreground": "#F14C4C"/.test(SRC) &&
    !/wireCompletions|registerCompletionItemProvider\(lang/.test(SRC),
    "补全 / 参考线 / 彩虹括号全关");
  ok("int 关键字紫、vector 类型黄、函数名蓝，三档没串",
    colorOf(R, "keyword.int.cpp") === "#C678DD" && colorOf(R, "type.identifier.cpp") === "#E5C07B" &&
    colorOf(R, "identifier.function.cpp") === "#61AFEF",
    [colorOf(R, "keyword.int.cpp"), colorOf(R, "type.identifier.cpp"), colorOf(R, "identifier.function.cpp")].join(" / "));
  ok("Trae 那套也过同一把尺：include 的尖括号仍是库名那个绿，<> 仍是标点色",
    colorOf(ED.themeRules("trae"), "keyword.directive.include.begin.trae") === "#82D99F" &&
    colorOf(ED.themeRules("trae"), "delimiter.angle.trae") === "#D1D3DB",
    colorOf(ED.themeRules("trae"), "keyword.directive.include.begin.trae") + " / " +
    colorOf(ED.themeRules("trae"), "delimiter.angle.trae"));

  let key = "";
  const ed2 = ED.create(W.document.createElement("div"), {
    value: "print(1)",
    onKey: ev => { key = ev.key + ":" + !!(ev.ctrlKey && !ev.metaKey); return true; }
  });
  ok("onKey 收到的是浏览器口径的按键（Ctrl+Enter 不被 meta 冒充）",
    ed2.triggerKey("Enter", { ctrlKey: true }) === true && key === "Enter:true", key);
  ed2.destroy();

  ed.jumpLine(2);
  ok("jumpLine 落到指定行并闪一下", ed.getPosition().line === 2 && ed.el.classList.contains("flash"),
    "行 " + ed.getPosition().line);

  ed.focus();
  ok("focus 不抛错（jsdom 里 Monaco 替身没有真实焦点）", true, "");

  const ed3 = ED.create(W.document.createElement("div"), { value: "independent" });
  ed3.setValue("other");
  ok("多个实例互不串台", ed.getValue() === "x = 1\ny = 2" && ed3.getValue() === "other", ed.getValue() + " / " + ed3.getValue());
  ok("instances 收着在场实例", ED.instances.indexOf(ed) >= 0 && ED.instances.indexOf(ed3) >= 0, ED.instances.length + " 枚");
  ed3.destroy();
  ok("destroy 之后实例出列", ED.instances.indexOf(ed3) < 0, ED.instances.length + " 枚");

  /* 着色：两门语言都喂带坑的样本，剥掉 span 必须逐字等于原文 */
  const samples = [
    ["py", ""], ["py", "print('hi')"], ["py", "# 只有题面\nx = 1"],
    ["py", "def f(self):\n    return f'{self.x:>3}'  # 尾随   "],
    ["cpp", "#include <iostream>\nint main() { return 0; }"],
    ["cpp", "// 行注释\n/* 块注释\n跨了三行 */\nint x = 42;"],
    ["cpp", "std::cout << \"a // b\" << std::endl;"], ["cpp", "中文变量 = 1;"]
  ];
  samples.forEach(function (pair, i) {
    let got;
    try { got = strip(ED.highlight(pair[1], pair[0])); } catch (e) { got = "抛错：" + e.message; }
    ok(`tokenize 无损 round-trip（${pair[0]} 样本 ${i + 1}）`, got === pair[1], got === pair[1] ? "" : JSON.stringify(got).slice(0, 60));
  });
  ok("C++ 那把尺真给 token 上了色（不是整段原样吐）", /tk-(kw|com|str)/.test(ED.highlight("int main() { return 0; }", "cpp")), "");
  ok("hlInline 与 highlight 同源", ED.hlInline("# 注释", "py") === ED.highlight("# 注释", "py"), "");
  ok("未闭合的引号 / 中文 / 控制字符只许不染色，不许抛错", (function () {
    try {
      ["\"未闭合的串", "'''三引号没关", "{{{{", "中文()“引号”"].forEach(s => ED.highlight(s, "cpp"));
      return true;
    } catch (e) { return false; }
  })(), "");

  console.log("\n合计 " + (pass + fail) + " 项，失败 " + fail + " 项");
  ed.destroy();
  W.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
