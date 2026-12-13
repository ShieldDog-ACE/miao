/* 喵站 · 考试 · 算法题库回归（Node 侧，不碰 DOM）
 *
 * 查四件事：
 *   1. 数据形状：id / 题号 / 难度 / 分类 / 函数名 / 样例数 / 用例 / 参考解，逐条查；
 *   2. 参考解：每道题的参考解必须把全部用例跑过（不是「应该能过」）；
 *   3. 骨架：starter 原样交卷必须过不了，防止哪道题白送；
 *   4. 判分器：JSON 深比较、Python 实参转写、内存估算与错误分支各有一组小用例。
 *
 * 跑法：node dev/tests/algo-test.js
 */
"use strict";

global.window = global;
require("../frontend/assets/js/py-engine.js");
require("../frontend/assets/js/py-runtime.js");
require("../frontend/assets/js/py-builtin.js");
require("../frontend/assets/js/py-stdlib.js");
require("../frontend/assets/data/algo-exam-data.js");
require("../frontend/assets/data/cpp-sim-speed.js");
require("../frontend/assets/data/algo-solutions.js");
require("../frontend/assets/js/cpp-sim.js");
require("../frontend/assets/js/ts-strip.js");
require("../frontend/assets/js/algo-judge.js");
var CPP_REFS = require("./cpp-refs.js");
var JS_REFS = require("./js-refs.js");

var DATA = global.MIAO_ALGO;
var JUDGE = global.MIAO_ALGO_JUDGE;
var fails = [], passes = 0;
function ok(name, cond, detail) {
  if (cond) { passes++; return; }
  fails.push(name + (detail ? " — " + detail : ""));
}

ok("题库数据挂上了", !!(DATA && Array.isArray(DATA.problems)), DATA ? typeof DATA.problems : "MIAO_ALGO 不在");
ok("判分器挂上了", !!(JUDGE && typeof JUDGE.run === "function"), JUDGE ? typeof JUDGE.run : "MIAO_ALGO_JUDGE 不在");

var problems = (DATA && DATA.problems) || [];
var ids = {}, nos = {};
var DIFF = { "简单": 1, "中等": 1, "困难": 1 };
var totalCases = 0;

problems.forEach(function (p) {
  var tag = p.id || "(没有 id)";
  ok("[" + tag + "] id 合法（小写字母 / 数字 / 短横线）", /^[a-z0-9-]+$/.test(p.id || ""), p.id);
  ok("[" + tag + "] id 唯一", !ids[p.id], ids[p.id] ? "和第 " + ids[p.id] + " 题撞了" : "");
  ids[p.id] = p.no;
  ok("[" + tag + "] 题号是正整数且唯一", Number.isInteger(p.no) && p.no > 0 && !nos[p.no], String(p.no));
  nos[p.no] = true;
  ok("[" + tag + "] 难度只有三档", !!DIFF[p.difficulty], p.difficulty);
  ok("[" + tag + "] 历史 lang 是允许的五个之一（python3 / c / c++ / ts / java）",
    ["python3", "c", "c++", "ts", "java"].indexOf(p.lang) >= 0, p.lang);
  ok("[" + tag + "] 题型是允许的九类之一（数组 / 哈希表 / 数学 / 栈 / 双指针 / 二分查找 / 动态规划 / 滑动窗口 / 排序）",
    ["数组", "哈希表", "数学", "栈", "双指针", "二分查找", "动态规划", "滑动窗口", "排序"].indexOf(p.topic) >= 0, p.topic);
  ok("[" + tag + "] 有时间复杂度标注（如 O(n) / O(log n)）", /^O\([^)]+\)$/.test(p.complexity || ""), p.complexity);
  ok("[" + tag + "] 有「挑战」的复杂度上限（且与本题复杂度不同，不能自己挑战自己）",
    /^O\(.+\)$/.test(p.challenge || "") && p.challenge !== p.complexity, p.challenge);
  ok("[" + tag + "] 函数名是合法 Python 标识符", /^[a-z_][a-z0-9_]*$/.test(p.fn || ""), p.fn);
  ok("[" + tag + "] 有题面", Array.isArray(p.statement) && p.statement.length >= 2, String((p.statement || []).length));
  ok("[" + tag + "] 有 starter", typeof p.starter === "string" && p.starter.indexOf("def " + p.fn) >= 0, p.starter);
  ok("[" + tag + "] 有参考解", typeof p.reference === "string" && p.reference.indexOf("def " + p.fn) >= 0);
  ok("[" + tag + "] 样例数在用例范围内", Number.isInteger(p.samples) && p.samples >= 1 && p.samples < p.tests.length, String(p.samples) + "/" + p.tests.length);
  ok("[" + tag + "] 至少 4 条用例", Array.isArray(p.tests) && p.tests.length >= 4, String((p.tests || []).length));
  totalCases += (p.tests || []).length;

  (p.tests || []).forEach(function (t, i) {
    ok("[" + tag + "] 用例 " + (i + 1) + " 有 args 与 expect", !!t && Array.isArray(t.args) && t.expect !== undefined);
    try { JUDGE.pyLit(t.args); }
    catch (e) { ok("[" + tag + "] 用例 " + (i + 1) + " 实参可转成 Python", false, e.message); }
  });

  var ref = JUDGE.run(p, p.reference, {});
  ok("[" + tag + "] 参考解全过（" + ref.passedCount + "/" + ref.total + "）", ref.passed && !ref.fatal,
    ref.fatal || (ref.cases.filter(function (c) { return !c.ok; })[0] || {}).error || "");
  ok("[" + tag + "] 参考解有真实用时", ref.ms >= 0 && Number.isFinite(ref.ms), String(ref.ms));
  ok("[" + tag + "] 参考解有内存估算", ref.memoryBytes >= 1024 && /KB|MB/.test(ref.memoryText || ""), ref.memoryText);

  var sample = JUDGE.run(p, p.reference, { samplesOnly: true });
  ok("[" + tag + "] 参考解跑样例也全过", sample.passed && !sample.fatal && sample.total === p.samples, sample.passedCount + "/" + sample.total);

  var base = JUDGE.run(p, p.starter, { samplesOnly: true });
  ok("[" + tag + "] 骨架单独跑样例过不了", !base.passed, base.passedCount + "/" + base.total);
});

/* ---------- C++：站内解释器（与 Python 同一批用例，同一份期望值） ---------- */
var cppPass = 0;
problems.forEach(function (p) {
  var tag = p.id || "(没有 id)";
  var ref = CPP_REFS[p.id];
  ok("[" + tag + "] 有 C++ 参考解", typeof ref === "string" && ref.length > 0);
  if (!ref) return;
  var cpp = JUDGE.cppRun(p, ref, {});
  ok("[" + tag + "] C++ 参考解全过（" + cpp.passedCount + "/" + cpp.total + "）", cpp.passed && !cpp.fatal,
    cpp.fatal || ((cpp.cases.filter(function (c) { return !c.ok; })[0] || {}).error || ""));
  var cppSample = JUDGE.cppRun(p, ref, { samplesOnly: true });
  ok("[" + tag + "] C++ 参考解跑样例也全过", cppSample.passed && !cppSample.fatal && cppSample.total === p.samples,
    cppSample.passedCount + "/" + cppSample.total);
  var cppStarter = JUDGE.cppRun(p, JUDGE.cppStarter(p), { samplesOnly: true });
  ok("[" + tag + "] C++ 骨架跑样例过不了（不白送）", !cppStarter.passed, cppStarter.passedCount + "/" + cppStarter.total);
  cppPass++;
});
ok("13 道题都有 C++ 参考解", cppPass === problems.length, cppPass + "/" + problems.length);

/* ---------- JavaScript / TypeScript：同一批用例（TS 参考解直接复用 JS 那份） ---------- */
var jsPass = 0;
problems.forEach(function (p) {
  var tag = p.id || "(没有 id)";
  var ref = JS_REFS[p.id];
  ok("[" + tag + "] 有 JavaScript 参考解", typeof ref === "string" && ref.length > 0);
  if (!ref) return;
  var js = JUDGE.jsRun(p, ref, {});
  ok("[" + tag + "] JavaScript 参考解全过（" + js.passedCount + "/" + js.total + "）", js.passed && !js.fatal, js.fatal || "");
  var jsSample = JUDGE.jsRun(p, ref, { samplesOnly: true });
  ok("[" + tag + "] JS 参考解跑样例也全过", jsSample.passed && jsSample.total === p.samples, jsSample.passedCount + "/" + jsSample.total);
  var jsStarter = JUDGE.jsRun(p, JUDGE.starterOf("js", p), { samplesOnly: true });
  ok("[" + tag + "] JS 骨架跑样例过不了（不白送）", !jsStarter.passed, jsStarter.passedCount + "/" + jsStarter.total);
  var ts = JUDGE.tsRun(p, ref, {});
  ok("[" + tag + "] TypeScript 参考解全过（ts-strip 擦完类型仍正确）", ts.passed && !ts.fatal, ts.fatal || "");
  var tsStarter = JUDGE.tsRun(p, JUDGE.starterOf("ts", p), { samplesOnly: true });
  ok("[" + tag + "] TS 骨架过不了、但骨架本身能转译（不是转译器把签名吃坏了）",
    !tsStarter.passed && !tsStarter.fatal, tsStarter.fatal || "");
  jsPass++;
});
ok("13 道题都有 JavaScript 参考解", jsPass === problems.length, jsPass + "/" + problems.length);

/* TS 擦类型：单独盯几个最容易擦坏的形状 */
(function () {
  var S = global.MIAO_TS_STRIP;
  ok("ts-strip 挂上了", !!(S && typeof S.run === "function"));
  var src = [
    "interface Foo { a: number; }",
    "type Pair = [number, number];",
    "function f(nums: number[], target: number): number[] {",
    "    const seen: Map<number, number> = new Map<number, number>();",
    "    const s: string = 'a: b';",
    "    const t = target > 0 ? 1 : 2;",
    "    return nums.map((x: number): number => x + (seen.get(x) as number) + t);",
    "}"
  ].join("\n");
  var r = S.run(src);
  var code = r.code || "";
  ok("ts-strip：不报错", !r.error, r.error || "");
  ok("ts-strip：interface / type 声明整条删掉", !/interface Foo|type Pair/.test(code), code);
  ok("ts-strip：参数与返回类型擦掉", /\(nums, target\)\s*\{/.test(code) && !/number\[\]/.test(code.split("{")[1] || ""), code);
  ok("ts-strip：变量注解与泛型构造擦掉", /const seen\s*=\s*new Map\(\)/.test(code) && /const s\s*=\s*'a: b'/.test(code), code);
  ok("ts-strip：三元与字符串里的冒号不动", /target > 0 \? 1 : 2/.test(code) && /'a: b'/.test(code), code);
  ok("ts-strip：箭头函数参数与返回类型擦掉", /\(x\) => x \+/.test(code), code);
  var bad = S.run("interface X { a: number; ");
  ok("ts-strip：花括号残缺时明说，不硬删", !!bad.error, bad.error || "");
})();

/* ---------- 题解数据：每题至少两种方法（暴力 + 最优），三种语言的代码都得真跑过 ---------- */
var SOLS = global.MIAO_ALGO_SOLUTIONS || {};
problems.forEach(function (p) {
  var tag = p.id || "(没有 id)";
  var sol = SOLS[p.id] || {};
  var methods = sol.methods || [];
  ok("[" + tag + "] 题解至少两种方法", methods.length >= 2, String(methods.length));
  methods.forEach(function (m, mi) {
    var mtag = "方法" + (mi + 1);
    ok("[" + tag + "] " + mtag + " 有方法名", typeof m.name === "string" && m.name.length >= 1, m.name);
    ok("[" + tag + "] " + mtag + " 有「思路及算法」", Array.isArray(m.idea) && m.idea.length >= 1);
    ok("[" + tag + "] " + mtag + " 有时间 / 空间复杂度",
      /^O\(.+\)/.test(m.time || "") && /^O\(.+\)/.test(m.space || ""),
      (m.time || "—") + " ｜ " + (m.space || "—"));
    ok("[" + tag + "] " + mtag + " 三种语言都有代码",
      typeof m.codes.cpp === "string" && typeof m.codes.js === "string" && typeof m.codes.py === "string");
    /* 暴力解不用跑得动大用例（这本来就是它输给最优解的地方）：只验公开样例；
       最优解必须把 20 条全跑过。 */
    var opts = mi === 0 ? { samplesOnly: true } : {};
    var scope = mi === 0 ? "样例" : "全部用例";
    var c = JUDGE.cppRun(p, m.codes.cpp, opts);
    ok("[" + tag + "] " + mtag + " 的 C++ 过" + scope, c.passed && !c.fatal, c.fatal || (c.passedCount + "/" + c.total));
    var j = JUDGE.jsRun(p, m.codes.js, opts);
    ok("[" + tag + "] " + mtag + " 的 JS 过" + scope, j.passed && !j.fatal, j.fatal || (j.passedCount + "/" + j.total));
    var y = JUDGE.run(p, m.codes.py, opts);
    ok("[" + tag + "] " + mtag + " 的 Python 过" + scope, y.passed && !y.fatal, y.fatal || (y.passedCount + "/" + y.total));
  });
  ok("[" + tag + "] 第一种是暴力、第二种是最优（名字不一样）",
    methods.length >= 2 && methods[0].name !== methods[1].name,
    methods.map(function (m) { return m.name; }).join(" / "));
});

var jsSyntax = JUDGE.jsRun(problems[0], "function two_sum(nums, target) {\n    return [;\n}\n", { samplesOnly: true });
ok("JS 语法错当致命错报出来", !!jsSyntax.fatal && /语法错误/.test(jsSyntax.fatal), jsSyntax.fatal || "");

var jsMissing = JUDGE.jsRun(problems[0], "function other(nums, target) {\n    return [];\n}\n", { samplesOnly: true });
ok("JS 函数名写错会明说「没找到函数」", !!jsMissing.fatal && /没找到函数/.test(jsMissing.fatal), jsMissing.fatal || "");

var jsThrow = JUDGE.jsRun(problems[0], "function two_sum(nums, target) {\n    throw new Error('炸了');\n}\n", { samplesOnly: true });
ok("JS 抛异常逐条报「运行时出错」", !jsThrow.passed && /运行时出错：炸了/.test((jsThrow.cases[0] || {}).error || ""),
  (jsThrow.cases[0] || {}).error || "");

var cppWrong = JUDGE.cppRun(problems[0], "vector<int> two_sum(vector<int>& nums, int target) {\n    return {0, 0};\n}\n", {});
ok("C++ 明显错解不会通过", !cppWrong.passed && cppWrong.passedCount === 0, cppWrong.passedCount + "/" + cppWrong.total);

var cppSyntax = JUDGE.cppRun(problems[0], "vector<int> two_sum(vector<int>& nums, int target) {\n    return nums[;\n}\n", { samplesOnly: true });
ok("C++ 语法错会当致命错报出来，不静默判 0", !!cppSyntax.fatal, cppSyntax.fatal || "没报错");

var cppMissing = JUDGE.cppRun(problems[0], "vector<int> other(vector<int>& nums, int target) {\n    return {};\n}\n", { samplesOnly: true });
ok("C++ 函数名写错会明说「没找到函数」", !!cppMissing.fatal && /没找到函数/.test(cppMissing.fatal), cppMissing.fatal || "");

var cppLoop = JUDGE.cppRun(problems[0], "vector<int> two_sum(vector<int>& nums, int target) {\n    while (true) { }\n    return {};\n}\n",
  { samplesOnly: true, maxSteps: 20000 });
ok("C++ 死循环会被步数上限掐断并点出来", !!cppLoop.fatal && /太多趟|被掐断/.test(cppLoop.fatal), cppLoop.fatal || "");

ok("站内解释器速度实测表在（10M 次 cout 的倍数）", !!(global.MIAO_CPP_SPEED && global.MIAO_CPP_SPEED.factor > 0),
  JSON.stringify(global.MIAO_CPP_SPEED || null));

ok("题号从 1 连到 " + problems.length + "，没有断号", problems.every(function (p, i) { return p.no === i + 1; }),
  problems.map(function (p) { return p.no; }).join(","));
ok("三道难度都有题", ["简单", "中等", "困难"].every(function (d) { return problems.some(function (p) { return p.difficulty === d; }); }),
  JSON.stringify(problems.reduce(function (a, p) { a[p.difficulty] = (a[p.difficulty] || 0) + 1; return a; }, {})));
ok("总用例数够撑起一次提交", totalCases >= 50, String(totalCases));

/* ---------- 判分器自己的小用例 ---------- */
ok("pyLit：数字 / 文本 / 布尔 / None / 数组",
  JUDGE.pyLit([1, "a\"b", true, false, null, [2, 3]]) === '[1, "a\\"b", True, False, None, [2, 3]]',
  JUDGE.pyLit([1, "a\"b", true, false, null, [2, 3]]));
ok("deepEq：数组逐项比，顺序有关",
  JUDGE.deepEq([[1, 2], [3]], [[1, 2], [3]]) && !JUDGE.deepEq([1, 2], [2, 1]));
ok("deepEq：布尔和数字不混为一谈", !JUDGE.deepEq(true, 1) && JUDGE.deepEq(1, 1));
ok("deepEq：None 只等于 None", JUDGE.deepEq(null, null) && !JUDGE.deepEq(null, 0));
ok("memoryText：KB / MB 两档", JUDGE.memoryText(2048) === "2 KB" && /MB$/.test(JUDGE.memoryText(2 * 1024 * 1024)),
  JUDGE.memoryText(2048) + " / " + JUDGE.memoryText(2 * 1024 * 1024));

var syntax = JUDGE.run(problems[0], "def two_sum(nums, target)\n    return []\n", { samplesOnly: true });
ok("语法错误会被当成致命错误报出来，不静默判 0", !!syntax.fatal && /SyntaxError/.test(syntax.fatal), syntax.fatal);

var missing = JUDGE.run(problems[0], "def other(nums, target):\n    return []\n", { samplesOnly: true });
ok("函数名写错会报「函数里抛了异常」，用例判错", !missing.passed && /not defined|未定义|NameError/.test((missing.cases[0] || {}).error || ""),
  (missing.cases[0] || {}).error);

var wrong = JUDGE.run(problems[0], "def two_sum(nums, target):\n    return [0, 0]\n", {});
ok("明显错解不会通过", !wrong.passed && wrong.passedCount === 0, wrong.passedCount + "/" + wrong.total);
ok("明显错解会留下逐条结果", wrong.cases.length === wrong.total && wrong.cases.every(function (c) { return c.got !== undefined || c.error; }));

console.log("");
console.log("算法题库：" + problems.length + " 题 · " + totalCases + " 条用例");
console.log("通过 " + passes + " 项 · 失败 " + fails.length + " 项");
if (fails.length) {
  fails.forEach(function (f) { console.error("  ✗ " + f); });
  process.exitCode = 1;
} else {
  console.log("全绿。");
}
