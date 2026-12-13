/* 喵站 · 考试 · 算法题库判分器（纯逻辑，浏览器与 Node 共用）
 *
 * 它只做三件事：
 *   1. 把读者写的 Python 函数和一条用例拼成一段完整程序，交给站内沙箱（py-stdlib.js 的 run）跑；
 *   2. 从输出里取回函数返回值，与 expect 做 JSON 深比较；
 *   3. 记下这次运行的墙钟用时，并按沙箱里留下的数据估一个内存数。
 *
 * 为什么一条用例跑一次：一条用例死循环时不会把后面的用例一起拖死，也能分开报「哪条没过」。
 * 代价是每条用例都会重新解析一次代码 —— 题都很小，实测整套 6 条用例仍在几十毫秒级。
 *
 * 内存口径（必须说清楚，不能假装是进程占用）：
 *   站内 Python 沙箱跑在浏览器 JS 堆里，没有独立进程，拿不到「这次运行用了多少 MB」。
 *   这里估的是「这次运行留在沙箱里的数据」——全局变量里的列表 / 字典 / 字符串 / 对象图，
 *   加上源码与实参的字节数、一个固定的解释器底座。它是可复跑、可比较的估算，
 *   不是浏览器进程内存，也不拿来跟别人排名（本来就没有排名）。
 */
(function (root) {
  "use strict";
  var RUN = root.MIAO_PYRUN || null;

  function pyLit(v) {
    if (v === null || v === undefined) return "None";
    if (v === true) return "True";
    if (v === false) return "False";
    if (typeof v === "number") {
      if (!isFinite(v)) throw new Error("用例里出现了非有限数字");
      return String(v);
    }
    if (typeof v === "string") return JSON.stringify(v);
    if (Array.isArray(v)) return "[" + v.map(pyLit).join(", ") + "]";
    throw new Error("用例实参只支持数字 / 文本 / 布尔 / None / 数组");
  }

  function deepEq(a, b) {
    if (a === b) return true;
    if (typeof a !== typeof b) return false;
    if (Array.isArray(a) || Array.isArray(b)) {
      if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
      for (var i = 0; i < a.length; i++) if (!deepEq(a[i], b[i])) return false;
      return true;
    }
    if (a && b && typeof a === "object") {
      var ka = Object.keys(a), kb = Object.keys(b);
      if (ka.length !== kb.length) return false;
      for (var j = 0; j < ka.length; j++) {
        if (!Object.prototype.hasOwnProperty.call(b, ka[j])) return false;
        if (!deepEq(a[ka[j]], b[ka[j]])) return false;
      }
      return true;
    }
    return false;
  }

  /* 沙箱里的数据估字节数：只认数据，不把函数 / 类 / 模块的整棵作用域拖进来 */
  function estValue(v, seen) {
    if (v === null || v === undefined) return 16;
    var t = typeof v;
    if (t === "number") return 8;
    if (t === "boolean") return 4;
    if (t === "bigint") return 16;
    if (t === "string") return 24 + v.length * 2;
    if (t !== "object") return 0;
    if (seen.has(v)) return 0;
    seen.add(v);
    if (Array.isArray(v)) {
      var an = 24 + v.length * 8;
      for (var i = 0; i < v.length; i++) an += estValue(v[i], seen);
      return an;
    }
    if (v instanceof Map) {
      var mn = 48 + v.size * 32;
      v.forEach(function (val, key) { mn += estValue(key, seen) + estValue(val, seen); });
      return mn;
    }
    if (v instanceof Set) {
      var sn = 48 + v.size * 16;
      v.forEach(function (val) { sn += estValue(val, seen); });
      return sn;
    }
    if (v.k === "none" || v.k === "notset") return 8;
    if (v.k === "float") return 16 + estValue(v.v, seen);
    if (v.k === "dict") {
      var dn = 48 + v.map.size * 40;
      v.map.forEach(function (pair) { dn += estValue(pair[0], seen) + estValue(pair[1], seen); });
      return dn;
    }
    if (v.k === "tuple") {
      var tn = 32 + (v.items || []).length * 8;
      (v.items || []).forEach(function (x) { tn += estValue(x, seen); });
      return tn;
    }
    if (v.k === "set" || v.k === "frozenset") {
      var qn = 48 + v.map.size * 24;
      v.map.forEach(function (pair) { qn += estValue(pair[0], seen); });
      return qn;
    }
    if (v.k === "bytes") return 32 + (v.b ? v.b.length : 0);
    if (v.k === "range") return 32;
    if (v.k === "obj") {
      var on = 48;
      v.dict.forEach(function (val, key) { on += estValue(key, seen) + estValue(val, seen); });
      return on;
    }
    /* 函数 / 类 / 内置 / 模块 / 绑定方法：只算一个壳，不钻进它们的作用域 */
    if (v.k === "func" || v.k === "builtin" || v.k === "bound" || v.k === "class" ||
      v.k === "module" || v.k === "type" || v.k === "super") return 32;
    var bn = 48;
    Object.keys(v).forEach(function (k) {
      if (k === "scope" || k === "parent" || k === "node" || k === "env" ||
        k === "globals" || k === "modules" || k === "fs" || k === "dict") return;
      bn += estValue(v[k], seen);
    });
    return bn;
  }

  function estimateBytes(env, source, args, out) {
    var seen = new Set();
    var bytes = 8192;                                  /* 解释器 / AST / 作用域的固定底座 */
    bytes += String(source || "").length * 2;
    bytes += JSON.stringify(args || []).length * 2;
    bytes += String(out || "").length * 2;
    try {
      env.globals.vars.forEach(function (v, k) {
        if (k === "__builtins__" || k === "__name__" || k === "__file__" || k === "__doc__") return;
        if (k.indexOf("__miao") === 0) return;
        bytes += estValue(v, seen);
      });
    } catch (e) { /* 估不出来就只算底座，不编一个数 */ }
    return Math.max(1024, Math.round(bytes));
  }

  function memoryText(bytes) {
    var n = Number(bytes) || 0;
    if (n >= 1024 * 1024) return (n / 1024 / 1024).toFixed(2) + " MB";
    return Math.max(1, Math.round(n / 1024)) + " KB";
  }

  function harness(problem, test) {
    var args = (test.args || []).map(pyLit).join(", ");
    return String(problem.fn) + "(" + args + ")";
  }

  function runCase(problem, source, test, index) {
    if (!RUN) return { index: index, ok: false, fatal: "Python 沙箱没加载上", error: "Python 沙箱没加载上" };
    var call = harness(problem, test);
    var full = String(source == null ? "" : source).replace(/\s+$/, "") + "\n\n" +
      "import json\n" +
      "try:\n" +
      "    __miao_value = " + call + "\n" +
      "    print(\"<<<MIAO_RESULT>>>\", json.dumps(__miao_value, ensure_ascii=False))\n" +
      "except Exception as __miao_err:\n" +
      "    print(\"<<<MIAO_ERROR>>>\", str(__miao_err))\n";
    var res;
    try {
      res = RUN.run(full, { file: "main.py", maxSteps: 1200000, maxLoop: 60000 });
    } catch (e) {
      return { index: index, ok: false, fatal: "沙箱启动失败：" + (e && e.message || e), error: String(e && e.message || e), ms: 0, memoryBytes: 8192 };
    }
    var out = String(res.out || "");
    var lines = out.split("\n");
    var gotText = null, errText = null;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (line.indexOf("<<<MIAO_RESULT>>>") === 0) gotText = line.slice("<<<MIAO_RESULT>>>".length).trim();
      else if (line.indexOf("<<<MIAO_ERROR>>>") === 0) errText = line.slice("<<<MIAO_ERROR>>>".length).trim();
    }
    var mem = estimateBytes(res.env, full, test.args, out);
    var took = Number(res.ms) || 0;
    if (errText !== null) {
      return { index: index, ok: false, error: errText || "函数里抛了异常", ms: took, memoryBytes: mem, gotText: null };
    }
    if (gotText === null) {
      var why = res.err || "";
      var fatal = /步数|死循环|SyntaxError|InternalError/.test(why) || res.exitCode !== 0;
      return {
        index: index, ok: false, fatal: fatal ? (why || "运行没有跑通") : null,
        error: why ? lastLine(why) : "函数没有返回结果（检查有没有写 return，或者是不是死循环）",
        ms: took, memoryBytes: mem, gotText: null, detail: why
      };
    }
    var got;
    try { got = JSON.parse(gotText); }
    catch (e) {
      return { index: index, ok: false, error: "返回值不能比较：" + gotText, ms: took, memoryBytes: mem, gotText: gotText };
    }
    var ok = deepEq(got, test.expect);
    return {
      index: index, ok: ok, got: got, expect: test.expect,
      error: ok ? "" : "返回值与预期不一致", ms: took, memoryBytes: mem, gotText: gotText
    };
  }

  function lastLine(s) {
    var ls = String(s || "").replace(/\s+$/, "").split("\n");
    return ls.length ? ls[ls.length - 1] : "";
  }

  function run(problem, source, opts) {
    opts = opts || {};
    var tests = problem.tests || [];
    var n = opts.samplesOnly ? Math.min(problem.samples || 0, tests.length) : tests.length;
    var cases = [], fatal = null, totalMs = 0, maxMem = 0;
    for (var i = 0; i < n; i++) {
      var r = runCase(problem, source, tests[i], i);
      cases.push(r);
      totalMs += r.ms || 0;
      if (r.memoryBytes > maxMem) maxMem = r.memoryBytes;
      if (r.fatal) { fatal = r.fatal; break; }
    }
    var passedCount = cases.filter(function (c) { return c.ok; }).length;
    return {
      fatal: fatal,
      passed: !fatal && passedCount === n && n > 0,
      passedCount: passedCount,
      total: n,
      samplesOnly: !!opts.samplesOnly,
      cases: cases,
      ms: totalMs,
      memoryBytes: maxMem,
      memoryText: memoryText(maxMem)
    };
  }


  /* ---------------- C++：站内解释执行（与 Python 沙箱同一条路子，2026-12-12） ----------------
     浏览器里没有编译器，也不再需要本机小助手（纯静态站点装不了、也起不来）。
     判分器把用例的 JSON 实参转成解释器的值，直接喊读者写的那个函数，再把返回值深比较 ——
     不生成判分 main、不 #define main、不落盘、不编译。C++ 与 Python 完全对称。 */
  var CPP_STARTERS = {
    "two-sum": "vector<int> two_sum(vector<int>& nums, int target) {\n    \n}\n",
    "palindrome-number": "bool is_palindrome(int x) {\n    \n}\n",
    "valid-parentheses": "bool is_valid(string s) {\n    \n}\n",
    "merge-sorted-array": "vector<int> merge_sorted(vector<int>& a, vector<int>& b) {\n    \n}\n",
    "binary-search": "int binary_search(vector<int>& nums, int target) {\n    \n}\n",
    "climb-stairs": "int climb_stairs(int n) {\n    \n}\n",
    "max-subarray": "int max_subarray(vector<int>& nums) {\n    \n}\n",
    "longest-substring": "int length_of_longest_substring(string s) {\n    \n}\n",
    "search-insert": "int search_insert(vector<int>& nums, int target) {\n    \n}\n",
    "move-zeroes": "vector<int> move_zeroes(vector<int>& nums) {\n    \n}\n",
    "merge-intervals": "vector<vector<int>> merge_intervals(vector<vector<int>>& intervals) {\n    \n}\n",
    "trapping-rain-water": "int trap(vector<int>& height) {\n    \n}\n",
    "longest-valid-parentheses": "int longest_valid_parentheses(string s) {\n    \n}\n"
  };
  function cppStarter(problem) {
    /* 只摆一个万能头 + 读者要写的那个函数：不再塞 int main / return 这些壳子。
       判分器本来就不跑 main，读者要的是一份能直接粘进题解的干净骨架。 */
    var fn = CPP_STARTERS[problem.id] || problem.cppStarter || "";
    return "#include <bits/stdc++.h>\nusing namespace std;\n\n" + fn;
  }

  /* 一条用例跑一次：死循环只拖死它自己，还能分开报「哪条没过」。
     与 runCase（Python）同一口径：硬错（读不懂 / 没找到函数 / 步数掐断）整组停，
     运行期错（越界、除以 0）只算这条不过。 */
  /* 显示给读者的用时：按实测倍数折算回「本机 g++ 的时间刻度」。
     原始耗时留着（rawMs），界面用 title 说明，绝不假装没折算过。 */
  function cppSpeedFactor() {
    var sp = root.MIAO_CPP_SPEED;
    var f = sp && Number(sp.factor);
    return f && f > 0 ? f : 1;
  }
  function cppShownMs(raw, f) {
    if (!raw) return 0;
    var v = raw / f;
    if (v >= 10) return Math.round(v);
    return Math.max(0.1, Math.round(v * 10) / 10);
  }

  function cppRun(problem, source, opts) {
    opts = opts || {};
    var SIM = root.MIAO_CPP_SIM;
    if (!SIM) return { fatal: "C++ 解释器没加载上，刷新一次再试", cases: [], passed: false, passedCount: 0, total: 0, ms: 0 };
    var tests = problem.tests || [];
    var n = opts.samplesOnly ? Math.min(problem.samples || 0, tests.length) : tests.length;
    var cases = [], fatal = null, totalMs = 0;
    var factor = cppSpeedFactor();
    for (var i = 0; i < n; i++) {
      var t = tests[i];
      var r = SIM.runCall(source, problem.fn, t.args, { maxSteps: opts.maxSteps || 3000000 });
      totalMs += r.ms || 0;
      if (!r.ok) {
        /* steps 为 0：连函数体都没进去（语法 / 名字读不懂）—— 后面的用例必然一样，直接停 */
        var hard = r.steps === 0 || /太多趟|被掐断/.test(r.error || "");
        cases.push({ index: i, ok: false, error: r.error, line: r.line, ms: r.ms || 0 });
        if (hard) { fatal = r.msg || r.error; break; }
        continue;
      }
      var ok = deepEq(r.value, t.expect);
      cases.push({
        index: i, ok: ok, got: r.value, expect: t.expect,
        error: ok ? "" : "返回值与预期不一致", ms: r.ms || 0, steps: r.steps
      });
    }
    var passedCount = cases.filter(function (c) { return c.ok; }).length;
    return {
      fatal: fatal,
      passed: !fatal && passedCount === n && n > 0,
      passedCount: passedCount, total: n, samplesOnly: !!opts.samplesOnly,
      cases: cases, ms: cppShownMs(totalMs, factor), rawMs: Math.round(totalMs), speedFactor: factor
    };
  }

  /* ---------------- JavaScript / TypeScript：浏览器原生跑（2026-12-12） ----------------
     JS 不需要转译，直接 new Function 取出读者写的那个函数；TS 先由 ts-strip.js 擦掉类型标注，
     再走同一条路。两者都与 C++/Python 对称：一条用例跑一次、返回值深比较。 */
  var JS_STARTERS = {
    "two-sum": "function two_sum(nums, target) {\n    \n}\n",
    "palindrome-number": "function is_palindrome(x) {\n    \n}\n",
    "valid-parentheses": "function is_valid(s) {\n    \n}\n",
    "merge-sorted-array": "function merge_sorted(a, b) {\n    \n}\n",
    "binary-search": "function binary_search(nums, target) {\n    \n}\n",
    "climb-stairs": "function climb_stairs(n) {\n    \n}\n",
    "max-subarray": "function max_subarray(nums) {\n    \n}\n",
    "longest-substring": "function length_of_longest_substring(s) {\n    \n}\n",
    "search-insert": "function search_insert(nums, target) {\n    \n}\n",
    "move-zeroes": "function move_zeroes(nums) {\n    \n}\n",
    "merge-intervals": "function merge_intervals(intervals) {\n    \n}\n",
    "trapping-rain-water": "function trap(height) {\n    \n}\n",
    "longest-valid-parentheses": "function longest_valid_parentheses(s) {\n    \n}\n"
  };
  var TS_SIGNATURES = {
    "two-sum": "function two_sum(nums: number[], target: number): number[] {\n    \n}\n",
    "palindrome-number": "function is_palindrome(x: number): boolean {\n    \n}\n",
    "valid-parentheses": "function is_valid(s: string): boolean {\n    \n}\n",
    "merge-sorted-array": "function merge_sorted(a: number[], b: number[]): number[] {\n    \n}\n",
    "binary-search": "function binary_search(nums: number[], target: number): number {\n    \n}\n",
    "climb-stairs": "function climb_stairs(n: number): number {\n    \n}\n",
    "max-subarray": "function max_subarray(nums: number[]): number {\n    \n}\n",
    "longest-substring": "function length_of_longest_substring(s: string): number {\n    \n}\n",
    "search-insert": "function search_insert(nums: number[], target: number): number {\n    \n}\n",
    "move-zeroes": "function move_zeroes(nums: number[]): number[] {\n    \n}\n",
    "merge-intervals": "function merge_intervals(intervals: number[][]): number[][] {\n    \n}\n",
    "trapping-rain-water": "function trap(height: number[]): number {\n    \n}\n",
    "longest-valid-parentheses": "function longest_valid_parentheses(s: string): number {\n    \n}\n"
  };
  function starterOf(lang, problem) {
    if (lang === "js") return JS_STARTERS[problem.id] || problem.jsStarter || "// 这道题还没有 JavaScript 骨架\n";
    if (lang === "ts") return TS_SIGNATURES[problem.id] || problem.tsStarter || "// 这道题还没有 TypeScript 骨架\n";
    return problem.starter || "";
  }

  function deepCopyArgs(args) {
    try { return JSON.parse(JSON.stringify(args || [])); } catch (e) { return (args || []).slice(); }
  }
  function nowMs() {
    var p = root.performance;
    return p && typeof p.now === "function" ? p.now() : Date.now();
  }
  function roundMs(v) { return v >= 10 ? Math.round(v) : Math.round(v * 100) / 100; }

  function jsRun(problem, source, opts) {
    opts = opts || {};
    var tests = problem.tests || [];
    var n = opts.samplesOnly ? Math.min(problem.samples || 0, tests.length) : tests.length;
    var fn;
    try {
      fn = (new Function(String(source == null ? "" : source) + "\n;return typeof " + problem.fn +
        " === \"function\" ? " + problem.fn + " : undefined;"))();
    } catch (e) {
      return { fatal: "语法错误：" + (e && e.message || e), cases: [], passed: false, passedCount: 0, total: n, ms: 0 };
    }
    if (typeof fn !== "function") {
      return {
        fatal: "没找到函数 " + problem.fn + " —— 题面要求实现的是 " + problem.fn + "(...)",
        cases: [], passed: false, passedCount: 0, total: n, ms: 0
      };
    }
    var cases = [], totalMs = 0;
    for (var i = 0; i < n; i++) {
      var t = tests[i], args = deepCopyArgs(t.args), t0 = nowMs(), got, err = "";
      try { got = fn.apply(null, args); } catch (e) { err = String(e && e.message || e); }
      var took = roundMs(nowMs() - t0);
      totalMs += took;
      if (err) { cases.push({ index: i, ok: false, error: "运行时出错：" + err, ms: took }); continue; }
      if (got === undefined && problem.returnsVoid) got = args[0];
      var ok = deepEq(got, t.expect);
      cases.push({ index: i, ok: ok, got: got, expect: t.expect, error: ok ? "" : "返回值与预期不一致", ms: took });
    }
    var passedCount = cases.filter(function (c) { return c.ok; }).length;
    return {
      passed: passedCount === n && n > 0, passedCount: passedCount, total: n,
      samplesOnly: !!opts.samplesOnly, cases: cases, ms: roundMs(totalMs)
    };
  }

  function tsRun(problem, source, opts) {
    var S = root.MIAO_TS_STRIP;
    if (!S) return { fatal: "TypeScript 转译器没加载上，刷新一次再试", cases: [], passed: false, passedCount: 0, total: 0, ms: 0 };
    var r = S.run(source);
    if (r.error) return { fatal: "TypeScript 转译失败：" + r.error, cases: [], passed: false, passedCount: 0, total: 0, ms: 0 };
    var out = jsRun(problem, r.code, opts);
    if (out.fatal) out.fatal = out.fatal.replace(/^语法错误：/, "TypeScript 转成 JavaScript 后语法不对：");
    return out;
  }

  var api = {
    run: run, runCase: runCase, pyLit: pyLit, deepEq: deepEq,
    cppStarter: cppStarter, cppRun: cppRun, starterOf: starterOf,
    jsRun: jsRun, tsRun: tsRun,
    estimateBytes: estimateBytes, memoryText: memoryText
  };
  root.MIAO_ALGO_JUDGE = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
