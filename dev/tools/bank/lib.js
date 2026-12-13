/* 喵站 · 题库生产线的核心库（只给 dev/tools/bank/*.js 用，不进浏览器）
 *
 * 题库的题不是手写进前端的：每道题在 specs/*.js 里只写「题面 + 输入生成器 + 两份参考解」，
 * 由这里负责：
 *   1. 按种子生成 32~1000 条用例（边界用例先放前面，前 3 条是题面公开的样例）；
 *   2. 让本机真 g++ 编译 C++ 参考解、真 python3 跑 Python 参考解，两边对每一条用例交叉验证；
 *      期望值取 C++ 的返回值（JSON 编码），Python 必须逐条一致 —— 两个独立实现都同意才算数；
 *   3. 再用站内 cpp-sim / py-engine 抽几条用例跑一遍，保证站里那份解释器也能执行这份解。
 *
 * 类型只放判分器能安全比较的那些：int / long long / bool / string / 以及它们的数组与二维数组。
 * 没有浮点（JSON 里 1.0 与 1 的比较会扯皮），没有链表 / 树指针（站内解释器没有指针）。
 */
"use strict";

const fs = require("fs");
const path = require("path");
const cp = require("child_process");

const DEV = path.resolve(__dirname, "..", "..");
const FRONT = path.join(DEV, "frontend");
const SPEC_DIR = path.join(__dirname, "specs");
const DATA_DIR = path.join(FRONT, "assets", "data", "bank");
const TMP_DIR = path.join(__dirname, ".tmp");

const TOPICS = ["数组", "字符串", "哈希表", "双指针", "滑动窗口", "二分查找", "排序", "栈", "队列",
  "动态规划", "贪心", "回溯", "矩阵", "数学", "位运算", "模拟", "前缀和", "图", "堆", "链表", "区间", "字符串匹配"];
const DIFFS = ["简单", "中等", "困难"];

/* 判分器 4 门语言共享同一批 JSON 用例；这里只放 JSON 能无损表达的类型。 */
const TYPES = ["int", "long long", "bool", "string", "int[]", "long long[]", "bool[]", "string[]", "int[][]", "string[][]"];

const CASES_MIN = 32;
const CASES_MAX = 1000;
const SAMPLE_COUNT = 3;
const MAX_CASE_BYTES = 200000;        /* 单条用例的 JSON 上限，防止把分片撑爆 */
const MAX_TOTAL_BYTES = 1400000;      /* 一道题全部用例的 JSON 上限，编译与加载都要它 */

/* ---------------- 随机数：同一道题 + 同一个 i 永远得到同一条用例 ---------------- */
function hashStr(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(a) {
  a = a >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function makeRng(seed) {
  const next = mulberry32(seed >>> 0);
  const r = {
    next: next,
    /* [lo, hi] 闭区间整数 */
    int: function (lo, hi) {
      if (lo > hi) { const t = lo; lo = hi; hi = t; }
      return lo + Math.floor(next() * (hi - lo + 1));
    },
    bool: function () { return next() < 0.5; },
    pick: function (arr) { return arr[Math.floor(next() * arr.length)]; },
    arr: function (n, lo, hi) { const out = []; for (let i = 0; i < n; i++) out.push(r.int(lo, hi)); return out; },
    matrix: function (rows, cols, lo, hi) {
      const out = [];
      for (let i = 0; i < rows; i++) out.push(r.arr(cols, lo, hi));
      return out;
    },
    str: function (n, chars) {
      const cs = chars || "abcdefghijklmnopqrstuvwxyz";
      let s = "";
      for (let i = 0; i < n; i++) s += cs[Math.floor(next() * cs.length)];
      return s;
    },
    shuffle: function (arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        const t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }
  };
  return r;
}

/* ---------------- 类型与取值检查 ---------------- */
function isTypeName(t) { return TYPES.indexOf(t) >= 0; }
function cppTypeOf(t) {
  return ({ "int": "int", "long long": "long long", "bool": "bool", "string": "string",
    "int[]": "vector<int>", "long long[]": "vector<long long>", "bool[]": "vector<bool>",
    "string[]": "vector<string>", "int[][]": "vector<vector<int>>", "string[][]": "vector<vector<string>>" })[t] || null;
}
function tsTypeOf(t) {
  return ({ "int": "number", "long long": "number", "bool": "boolean", "string": "string",
    "int[]": "number[]", "long long[]": "number[]", "bool[]": "boolean[]",
    "string[]": "string[]", "int[][]": "number[][]", "string[][]": "string[][]" })[t] || null;
}
function checkValue(v, t, where, errs) {
  function num(which, min, max, label) {
    if (typeof v !== "number" || !Number.isFinite(v)) { errs.push(where + " 应该是 " + label); return; }
    if (!Number.isInteger(v)) { errs.push(where + " 应该是 " + label + "（不能有小数）"); return; }
    if (v < min || v > max) errs.push(where + " 超出 " + label + " 范围");
  }
  if (t === "int") return num("int", -2147483648, 2147483647, "int（-2^31 ~ 2^31-1）");
  if (t === "long long") {
    if (typeof v !== "number" || !Number.isInteger(v)) { errs.push(where + " 应该是整数"); return; }
    if (v < -9007199254740991 || v > 9007199254740991) errs.push(where + " 超出安全整数范围");
    return;
  }
  if (t === "bool") { if (typeof v !== "boolean") errs.push(where + " 应该是 true / false"); return; }
  if (t === "string") {
    if (typeof v !== "string") { errs.push(where + " 应该是字符串"); return; }
    if (v.length > 200000) errs.push(where + " 字符串太长（超过 20 万字符）");
    return;
  }
  const inner = t.slice(0, -2);
  if (t.slice(-2) !== "[]" || !inner) { errs.push(where + " 的类型不认识：" + t); return; }
  if (!Array.isArray(v)) { errs.push(where + " 应该是数组"); return; }
  if (v.length > 40000) { errs.push(where + " 数组太长（超过 4 万个元素）"); return; }
  if (inner === "int[]" || inner === "string[]") {
    /* 二维数组：t 是 "int[][]"，inner 去掉一个 [] 后是 "int[]" */
    for (let i = 0; i < v.length; i++) checkValue(v[i], inner, where + "[" + i + "]", errs);
    return;
  }
  for (let i = 0; i < v.length; i++) checkValue(v[i], inner, where + "[" + i + "]", errs);
}

function checkArgs(problem, args, where, errs) {
  if (!Array.isArray(args)) { errs.push(where + "：gen 必须返回实参数组（例如 return [nums, target]）"); return; }
  if (args.length !== problem.params.length) {
    errs.push(where + "：实参个数是 " + args.length + "，但 params 声明了 " + problem.params.length + " 个");
    return;
  }
  for (let i = 0; i < args.length; i++) checkValue(args[i], problem.params[i][1], where + " 参数 " + problem.params[i][0], errs);
}
function checkExpect(expect, ret, where, errs) { checkValue(expect, ret, where + " 返回值", errs); }

/* ---------------- C++ 字面量与驱动 ---------------- */
function cppStr(s) {
  let out = '"';
  for (let i = 0; i < s.length; i++) {
    const c = s[i], code = s.charCodeAt(i);
    if (c === '"') out += '\\"';
    else if (c === "\\") out += "\\\\";
    else if (c === "\n") out += "\\n";
    else if (c === "\r") out += "\\r";
    else if (c === "\t") out += "\\t";
    else if (code < 0x20) out += "\\u" + ("0000" + code.toString(16)).slice(-4);
    else out += c;
  }
  return out + '"';
}
function cppLiteral(v, t) {
  if (t === "int") return String(v);
  if (t === "long long") return String(v) + "LL";
  if (t === "bool") return v ? "true" : "false";
  if (t === "string") return cppStr(v);
  if (t === "int[]") return "vector<int>{" + v.map(function (x) { return String(x); }).join(",") + "}";
  if (t === "long long[]") return "vector<long long>{" + v.map(function (x) { return String(x) + "LL"; }).join(",") + "}";
  if (t === "bool[]") return "vector<bool>{" + v.map(function (x) { return x ? "true" : "false"; }).join(",") + "}";
  if (t === "string[]") return "vector<string>{" + v.map(cppStr).join(",") + "}";
  if (t === "int[][]") {
    return "vector<vector<int>>{" + v.map(function (row) {
      return "vector<int>{" + row.map(String).join(",") + "}";
    }).join(",") + "}";
  }
  if (t === "string[][]") {
    return "vector<vector<string>>{" + v.map(function (row) {
      return "vector<string>{" + row.map(cppStr).join(",") + "}";
    }).join(",") + "}";
  }
  throw new Error("不认识的类型：" + t);
}

const CPP_ENCODERS = [
  "static string miao_jstr(const string& s) {",
  "    string o = \"\\\"\";",
  "    for (size_t i = 0; i < s.size(); i++) {",
  "        unsigned char c = (unsigned char)s[i];",
  "        if (c == '\"') o += \"\\\\\\\"\";",
  "        else if (c == '\\\\') o += \"\\\\\\\\\";",
  "        else if (c == 10) o += \"\\\\n\";",
  "        else if (c == 13) o += \"\\\\r\";",
  "        else if (c == 9) o += \"\\\\t\";",
  "        else if (c < 32) { char b[8]; snprintf(b, sizeof(b), \"\\\\u%04x\", (unsigned)c); o += b; }",
  "        else o += (char)c;",
  "    }",
  "    return o + \"\\\"\";",
  "}",
  "static string miao_enc(long long x) { return to_string(x); }",
  "static string miao_enc(int x) { return to_string((long long)x); }",
  "static string miao_enc(bool x) { return x ? \"true\" : \"false\"; }",
  "static string miao_enc(const string& s) { return miao_jstr(s); }",
  "template <class T> static string miao_enc(const vector<T>& v) {",
  "    string o = \"[\";",
  "    for (size_t i = 0; i < v.size(); i++) { if (i) o += \",\"; o += miao_enc(v[i]); }",
  "    return o + \"]\";",
  "}",
  ""
].join("\n");

function cppDriver(problem, cases) {
  const lines = [];
  lines.push("#include <bits/stdc++.h>");
  lines.push("using namespace std;");
  lines.push("");
  lines.push(CPP_ENCODERS);
  lines.push(problem.cpp);
  lines.push("");
  lines.push("int main() {");
  lines.push("    ios::sync_with_stdio(false);");
  cases.forEach(function (c, idx) {
    lines.push("    {");
    c.args.forEach(function (v, j) {
      const t = problem.params[j][1];
      lines.push("        " + cppTypeOf(t) + " p" + idx + "_" + j + " = " + cppLiteral(v, t) + ";");
    });
    const callArgs = c.args.map(function (_, j) { return "p" + idx + "_" + j; }).join(", ");
    lines.push("        auto miao_r" + idx + " = " + problem.fn + "(" + callArgs + ");");
    lines.push("        cout << miao_enc(miao_r" + idx + ") << \"\\n\";");
    lines.push("    }");
  });
  lines.push("    return 0;");
  lines.push("}");
  return lines.join("\n") + "\n";
}

function pyDriver(problem) {
  return [
    "import json as __miao_json, sys as __miao_sys",
    "",
    problem.py,
    "",
    "__miao_cases = __miao_json.load(open(__miao_sys.argv[1], encoding=\"utf-8\"))",
    "__miao_out = []",
    "for __miao_args in __miao_cases:",
    "    try:",
    "        __miao_out.append(" + problem.fn + "(*__miao_args))",
    "    except Exception as __miao_e:",
    "        __miao_out.append({\"__miao_error__\": repr(__miao_e)})",
    "__miao_json.dump(__miao_out, open(__miao_sys.argv[2], \"w\", encoding=\"utf-8\"), ensure_ascii=False)",
    ""
  ].join("\n");
}

/* ---------------- 用例生成 ---------------- */
function canonical(v) { return JSON.stringify(v); }

function buildCases(problem) {
  const errs = [];
  if (typeof problem.gen !== "function") { errs.push("gen 必须是函数"); return { errors: errs }; }
  const edges = Array.isArray(problem.edges) ? problem.edges : [];
  if (!edges.length) errs.push("edges 至少要给 1 条边界用例");
  const cases = [], seen = new Set();
  let totalBytes = 0;
  function push(args, where) {
    const e = [];
    checkArgs(problem, args, where, e);
    if (e.length) { e.forEach(function (x) { errs.push(x); }); return false; }
    const key = canonical(args);
    if (seen.has(key)) return false;
    const bytes = key.length;
    if (bytes > MAX_CASE_BYTES) { errs.push(where + " 太长（" + bytes + " 字节，单条上限 " + MAX_CASE_BYTES + "）"); return false; }
    if (totalBytes + bytes > MAX_TOTAL_BYTES) {
      errs.push("全部用例合计超过 " + Math.round(MAX_TOTAL_BYTES / 1000) + " KB —— 把输入规模降下来（判分要在浏览器里跑完）");
      return false;
    }
    seen.add(key);
    totalBytes += bytes;
    cases.push({ args: JSON.parse(key) });
    /* 每 40 条检查一次，别等 3 万次重复才报错 */
    return true;
  }
  edges.forEach(function (args, i) { push(args, "edges[" + i + "]"); });
  if (errs.length) return { errors: errs };
  const want = problem.cases;
  const attempts = want * 50 + 200;
  let guard = 0;
  for (let i = 0; cases.length < want && guard < attempts; guard++) {
    const seed = (hashStr(problem.id) ^ Math.imul(guard + 1, 2654435761) ^ Math.imul(i + 1, 40503)) >>> 0;
    const r = makeRng(seed);
    let args;
    try { args = problem.gen(r, i); }
    catch (e) { errs.push("gen 第 " + i + " 次调用抛错：" + (e && e.message || e)); break; }
    if (push(args, "gen(i=" + i + ")")) i++;
  }
  if (!errs.length && cases.length < want) {
    errs.push("只生成了 " + cases.length + " 条互不相同的用例，凑不到 cases=" + want +
      "（gen 的随机空间太小，或者 edges 占得太多）—— 减小 cases 或让 gen 的变化更多");
  }
  return { errors: errs, cases: cases, totalBytes: totalBytes };
}

/* ---------------- 原生验证：g++ / python3 ---------------- */
function sh(cmd, args, opts) {
  return new Promise(function (resolve) {
    let timer = null;
    const p = cp.execFile(cmd, args, Object.assign({ maxBuffer: 64 * 1024 * 1024, encoding: "utf8" }, opts || {}),
      function (err, stdout, stderr) {
        if (timer) clearTimeout(timer);
        resolve({ err: err, code: err ? (err.code || 1) : 0, stdout: stdout || "", stderr: stderr || "" });
      });
    if (opts && opts.timeout) {
      timer = setTimeout(function () { try { p.kill("SIGKILL"); } catch (e) { } }, opts.timeout + 2000);
    }
  });
}

/* C++ 预编译头：bits/stdc++.h 每次编译要 1.5~2 秒，3000 道题就是白扔一个多小时。
   先把它做成一份 .gch，后面每题只多花 0.2 秒左右。 */
let PCH_PROMISE = null;
function ensurePch() {
  if (PCH_PROMISE) return PCH_PROMISE;
  PCH_PROMISE = (async function () {
    const dir = path.join(TMP_DIR, "_pch");
    fs.mkdirSync(dir, { recursive: true });
    const h = path.join(dir, "prelude.h");
    const gch = h + ".gch";
    fs.writeFileSync(h, "#include <bits/stdc++.h>\nusing namespace std;\n");
    /* 多个智能体 / 多个进程会同时跑 check.js：.gch 先写临时名再原子改名，别让谁读到半截 */
    if (!fs.existsSync(gch)) {
      const tmp = gch + ".tmp-" + process.pid;
      const r = await sh("g++", ["-std=c++23", "-O0", "-x", "c++-header", h, "-o", tmp], { timeout: 180000 });
      if (r.err) return null;
      try { fs.renameSync(tmp, gch); } catch (e) { try { fs.unlinkSync(tmp); } catch (e2) { } }
    }
    return fs.existsSync(gch) ? dir : null;
  })();
  return PCH_PROMISE;
}

function tmpDirOf(id) {
  const d = path.join(TMP_DIR, id);
  fs.mkdirSync(d, { recursive: true });
  return d;
}

/* 本机 g++ 编译并跑全部用例；返回值数组（JSON 已解析） */
async function runNativeCpp(problem, cases) {
  const dir = tmpDirOf(problem.id);
  const src = path.join(dir, "main.cpp");
  const bin = path.join(dir, "main.bin");
  const pch = await ensurePch();
  let source = cppDriver(problem, cases);
  const args = ["-std=c++23", "-O0", "-pipe", "-w", "-o", bin, src];
  if (pch) {
    source = source.replace("#include <bits/stdc++.h>\nusing namespace std;\n", "#include \"prelude.h\"\n");
    args.push("-I" + pch);
  }
  fs.writeFileSync(src, source);
  const c = await sh("g++", args, { timeout: 120000 });
  if (c.err) {
    return { error: "g++ 编译失败：\n" + (c.stderr || c.err.message).split("\n").slice(0, 12).join("\n") };
  }
  const run = await sh(bin, [], { timeout: 30000 });
  if (run.err) {
    const killed = run.code === 137 || /SIGKILL/.test(String(run.err.signal || ""));
    return { error: "C++ 参考解运行失败" + (killed ? "（超时 30 秒，检查死循环或输入规模）" : "") + "：\n" + (run.stderr || run.err.message).split("\n").slice(0, 12).join("\n") };
  }
  const lines = run.stdout.replace(/\r/g, "").split("\n").filter(function (x) { return x.length; });
  if (lines.length !== cases.length) {
    return { error: "C++ 参考解输出了 " + lines.length + " 行，但用例有 " + cases.length + " 条（函数里不要用 cout 打印）" };
  }
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    try { out.push(JSON.parse(lines[i])); }
    catch (e) { return { error: "C++ 参考解第 " + (i + 1) + " 条返回值不是合法 JSON：" + lines[i].slice(0, 120) }; }
  }
  return { values: out };
}

/* 本机 python3 跑全部用例 */
async function runNativePy(problem, cases) {
  const dir = tmpDirOf(problem.id);
  const src = path.join(dir, "ref.py");
  const input = path.join(dir, "cases.json");
  const output = path.join(dir, "out.json");
  fs.writeFileSync(src, pyDriver(problem));
  fs.writeFileSync(input, JSON.stringify(cases.map(function (c) { return c.args; })));
  try { fs.unlinkSync(output); } catch (e) { }
  const r = await sh("python3", [src, input, output], { timeout: 30000 });
  if (r.err) {
    const killed = r.code === 137 || /SIGKILL/.test(String(r.err.signal || ""));
    return { error: "Python 参考解运行失败" + (killed ? "（超时 30 秒，检查死循环或输入规模）" : "") + "：\n" + (r.stderr || r.err.message).split("\n").slice(0, 12).join("\n") };
  }
  if (!fs.existsSync(output)) return { error: "Python 参考解没有写出结果（检查代码里有没有 sys.exit / 死循环）" };
  let values;
  try { values = JSON.parse(fs.readFileSync(output, "utf8")); }
  catch (e) { return { error: "Python 参考解结果不是合法 JSON：" + (e && e.message) }; }
  if (!Array.isArray(values) || values.length !== cases.length) {
    return { error: "Python 参考解返回了 " + (Array.isArray(values) ? values.length : "?") + " 条结果，应该 " + cases.length + " 条" };
  }
  return { values: values };
}

/* ---------------- 站内引擎抽样验证 ---------------- */
let SIM = null, PYRUN = null;
function loadSim() {
  if (!SIM) SIM = require(path.join(FRONT, "assets", "js", "cpp-sim.js"));
  return SIM;
}
function loadPyRun() {
  if (!PYRUN) {
    if (typeof global.window === "undefined") global.window = global;
    require(path.join(FRONT, "assets", "js", "py-engine.js"));
    require(path.join(FRONT, "assets", "js", "py-runtime.js"));
    require(path.join(FRONT, "assets", "js", "py-builtin.js"));
    require(path.join(FRONT, "assets", "js", "py-stdlib.js"));
    PYRUN = global.MIAO_PYRUN || (global.window && global.window.MIAO_PYRUN);
    if (!PYRUN) throw new Error("py-runtime.js 没有挂上 MIAO_PYRUN");
  }
  return PYRUN;
}

function pickSimCases(cases) {
  const picked = [];
  for (let i = 0; i < Math.min(SAMPLE_COUNT, cases.length); i++) picked.push(i);
  const rest = cases.map(function (c, i) { return { i: i, size: JSON.stringify(c.args).length }; })
    .filter(function (x) { return picked.indexOf(x.i) < 0; })
    .sort(function (a, b) { return a.size - b.size; });
  if (rest.length) picked.push(rest[0].i);
  if (rest.length > 1 && rest[rest.length - 1].size <= 6000) picked.push(rest[rest.length - 1].i);
  return picked;
}

const UNSUPPORTED_RE = /还没学会|读不懂|不支持|没有实现|没找到|无法|cannot|unsupported/i;

function simCheckCpp(problem, cases) {
  const sim = loadSim();
  const checked = [], warnings = [], errors = [];
  pickSimCases(cases).forEach(function (i) {
    const c = cases[i];
    let r;
    try { r = sim.runCall(problem.cpp, problem.fn, c.args, { maxSteps: 4000000 }); }
    catch (e) { r = { ok: false, error: String(e && e.message || e) }; }
    if (!r.ok) {
      const msg = r.msg || r.error || "运行失败";
      if (UNSUPPORTED_RE.test(msg)) warnings.push("站内 C++ 解释器用例 " + (i + 1) + " 跑不动（解释器支持面，不是解法错了）：" + msg.split("\n")[0]);
      else errors.push("站内 C++ 解释器用例 " + (i + 1) + " 出错：" + msg.split("\n").slice(0, 3).join(" / "));
      return;
    }
    if (!deepEq(r.value, c.expect)) {
      errors.push("站内 C++ 解释器用例 " + (i + 1) + " 结果对不上（返回 " + JSON.stringify(r.value).slice(0, 80) + "）");
      return;
    }
    checked.push(i + 1);
  });
  return { checked: checked, warnings: warnings, errors: errors };
}

/* Python 实参字面量：JSON 的 true/false/null 在 Python 里是 True/False/None */
function pyLit(v) {
  if (v === null || v === undefined) return "None";
  if (v === true) return "True";
  if (v === false) return "False";
  if (typeof v === "number") return String(v);
  if (typeof v === "string") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(pyLit).join(", ") + "]";
  return JSON.stringify(v);
}

function simCheckPy(problem, cases) {
  let RUN;
  try { RUN = loadPyRun(); } catch (e) { return { checked: [], warnings: ["站内 Python 沙箱加载失败：" + e.message], errors: [] }; }
  const checked = [], warnings = [], errors = [];
  pickSimCases(cases).forEach(function (i) {
    const c = cases[i];
    const call = problem.fn + "(" + c.args.map(pyLit).join(", ") + ")";
    const full = problem.py.replace(/\s+$/, "") + "\n\nimport json\n" +
      "try:\n    __miao_value = " + call + "\n    print(\"<<<MIAO_RESULT>>>\", json.dumps(__miao_value, ensure_ascii=False))\n" +
      "except Exception as __miao_err:\n    print(\"<<<MIAO_ERROR>>>\", str(__miao_err))\n";
    let res;
    try { res = RUN.run(full, { file: "main.py", maxSteps: 1200000, maxLoop: 60000 }); }
    catch (e) { errors.push("站内 Python 沙箱用例 " + (i + 1) + " 启动失败：" + (e && e.message)); return; }
    const out = String(res.out || "");
    let got = null, errText = null;
    out.split("\n").forEach(function (line) {
      if (line.indexOf("<<<MIAO_RESULT>>>") === 0) got = line.slice(17).trim();
      else if (line.indexOf("<<<MIAO_ERROR>>>") === 0) errText = line.slice(16).trim();
    });
    if (errText !== null) { errors.push("站内 Python 沙箱用例 " + (i + 1) + " 抛错：" + errText); return; }
    if (got === null) {
      const why = String(res.err || "").split("\n").slice(0, 2).join(" ");
      if (UNSUPPORTED_RE.test(why)) warnings.push("站内 Python 沙箱用例 " + (i + 1) + " 跑不动（沙箱支持面）：" + why);
      else errors.push("站内 Python 沙箱用例 " + (i + 1) + " 没有返回结果：" + why);
      return;
    }
    let v;
    try { v = JSON.parse(got); } catch (e) { errors.push("站内 Python 沙箱用例 " + (i + 1) + " 返回值不是 JSON：" + got.slice(0, 80)); return; }
    if (!deepEq(v, c.expect)) { errors.push("站内 Python 沙箱用例 " + (i + 1) + " 结果对不上（返回 " + got.slice(0, 80) + "）"); return; }
    checked.push(i + 1);
  });
  return { checked: checked, warnings: warnings, errors: errors };
}

/* ---------------- 深比较 ---------------- */
function deepEq(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b) return false;
  if (a === null || b === null) return false;
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!deepEq(a[i], b[i])) return false;
    return true;
  }
  if (typeof a === "object") {
    const ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (let i = 0; i < ka.length; i++) if (!deepEq(a[ka[i]], b[ka[i]])) return false;
    return true;
  }
  return false;
}

/* ---------------- 题面 / 骨架 / 题解 ---------------- */
function pyShow(v) {
  if (v === null || v === undefined) return "None";
  if (v === true) return "True";
  if (v === false) return "False";
  if (typeof v === "string") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(pyShow).join(", ") + "]";
  return String(v);
}
function pyStarter(problem) {
  return "def " + problem.fn + "(" + problem.params.map(function (p) { return p[0]; }).join(", ") + "):\n" +
    "    # 在这里写代码\n    pass\n";
}
function jsStarter(problem) {
  return "function " + problem.fn + "(" + problem.params.map(function (p) { return p[0]; }).join(", ") + ") {\n    \n}\n";
}
function tsStarter(problem) {
  return "function " + problem.fn + "(" + problem.params.map(function (p) {
    return p[0] + ": " + tsTypeOf(p[1]);
  }).join(", ") + "): " + tsTypeOf(problem.ret) + " {\n    \n}\n";
}
function cppStarter(problem) {
  /* 容器一律传引用（跟站内参考解一个口径），标量直接传值 —— 后者别写成 int& 那种别扭样子 */
  return cppTypeOf(problem.ret) + " " + problem.fn + "(" + problem.params.map(function (p) {
    var t = cppTypeOf(p[1]);
    var isVec = t.indexOf("vector") === 0;
    return t + (isVec ? "& " : " ") + p[0];
  }).join(", ") + ") {\n    \n}\n";
}
function statementOf(problem) {
  const names = problem.params.map(function (p) { return p[0]; });
  const examples = problem._cases.slice(0, SAMPLE_COUNT).map(function (c, i) {
    const input = c.args.map(function (v, j) { return (names[j] || ("参数 " + (j + 1))) + " = " + pyShow(v); }).join(", ");
    const b = { t: "example", input: input, output: pyShow(c.expect) };
    if (problem.notes && problem.notes[i]) b.note = problem.notes[i];
    return b;
  });
  const blocks = [{ t: "p", text: problem.intro }];
  examples.forEach(function (e) { blocks.push(e); });
  (problem.points || []).forEach(function (t) { blocks.push({ t: "p", text: t }); });
  blocks.push({ t: "constraints", items: problem.constraints.slice() });
  return blocks;
}

/* ---------------- 校验 ---------------- */
function strLen(s) { return Array.from(String(s)).length; }

function validateProblem(problem, specFile, specTopic, seenIds) {
  const errs = [];
  function err(m) { errs.push(m); }
  if (!problem || typeof problem !== "object") return ["题目不是对象"];
  const id = problem.id;
  if (typeof id !== "string" || !/^[a-z0-9][a-z0-9-]{2,60}$/.test(id)) err("id 必须是 3~61 位小写字母/数字/短横线：" + id);
  else if (seenIds && seenIds.has(id)) err("id 重复：" + id);
  if (typeof problem.title !== "string" || strLen(problem.title) < 2 || strLen(problem.title) > 40) err("title 要 2~40 个字");
  if (DIFFS.indexOf(problem.difficulty) < 0) err("difficulty 只能是 简单 / 中等 / 困难");
  const topic = problem.topic || specTopic;
  if (TOPICS.indexOf(topic) < 0) err("topic 不认识：" + topic + "（可选：" + TOPICS.join(" / ") + "）");
  if (typeof problem.fn !== "string" || !/^[a-z][a-z0-9_]{1,40}$/.test(problem.fn)) err("fn 必须是小写字母开头的函数名");
  if (!Array.isArray(problem.params) || problem.params.length < 1 || problem.params.length > 3) err("params 要 1~3 个参数");
  else {
    const names = new Set();
    problem.params.forEach(function (p, i) {
      if (!Array.isArray(p) || p.length !== 2) { err("params[" + i + "] 要写成 [\"名字\", \"类型\"]"); return; }
      if (typeof p[0] !== "string" || !/^[a-z][a-z0-9_]*$/.test(p[0])) err("params[" + i + "] 参数名要小写字母开头");
      if (names.has(p[0])) err("params 里参数名重复：" + p[0]);
      names.add(p[0]);
      if (!isTypeName(p[1])) err("params[" + i + "] 类型不认识：" + p[1] + "（可选：" + TYPES.join(" / ") + "）");
    });
  }
  if (!isTypeName(problem.ret)) err("ret 类型不认识：" + problem.ret + "（可选：" + TYPES.join(" / ") + "）");
  if (!Number.isInteger(problem.cases) || problem.cases < CASES_MIN || problem.cases > CASES_MAX) {
    err("cases 要在 " + CASES_MIN + "~" + CASES_MAX + " 之间");
  }
  if (typeof problem.intro !== "string" || strLen(problem.intro) < 10 || strLen(problem.intro) > 800) err("intro 要 10~800 个字");
  if (!Array.isArray(problem.constraints) || problem.constraints.length < 1 || problem.constraints.length > 8) err("constraints 要 1~8 条");
  if (!Array.isArray(problem.edges) || problem.edges.length < 1) err("edges 至少 1 条边界用例");
  else if (problem.edges.length > 40) err("edges 最多 40 条");
  if (problem.notes && (!Array.isArray(problem.notes) || problem.notes.length > 3)) err("notes 最多 3 条");
  if (problem.points && (!Array.isArray(problem.points) || problem.points.length > 6)) err("points 最多 6 条");
  if (typeof problem.gen !== "function") err("gen 必须是函数");
  if (typeof problem.cpp !== "string" || problem.cpp.trim().length < 10) err("cpp 参考解不能为空");
  else {
    if (/\bint\s+main\s*\(/.test(problem.cpp)) err("cpp 里不要写 main，只写函数（含需要的辅助函数 / 结构体）");
    if (/#include/.test(problem.cpp)) err("cpp 里不要写 #include，驱动会带上 bits/stdc++.h");
    if (/\bcout\b|\bprintf\s*\(|\bputs\s*\(|\bcin\b|\bscanf\s*\(/.test(problem.cpp)) err("cpp 参考解不要读写标准输入输出（函数直接返回答案）");
  }
  if (typeof problem.py !== "string" || problem.py.trim().length < 10) err("py 参考解不能为空");
  else {
    if (/\bprint\s*\(/.test(problem.py)) err("py 参考解不要 print（函数直接返回答案）");
    if (/\binput\s*\(/.test(problem.py)) err("py 参考解不要读标准输入");
  }
  if (!Array.isArray(problem.idea) || problem.idea.length < 1 || problem.idea.length > 6) err("idea 要 1~6 段思路");
  if (typeof problem.time !== "string" || !problem.time) err("time 是必填的复杂度，例如 O(n)");
  if (typeof problem.space !== "string" || !problem.space) err("space 是必填的复杂度，例如 O(1)");
  return errs;
}

/* 把一份 spec 里的题目整理成统一的内部结构（不含用例） */
function normalizeProblem(problem, specFile, specTopic, no) {
  return {
    id: problem.id,
    no: no,
    title: problem.title,
    difficulty: problem.difficulty,
    topic: problem.topic || specTopic,
    fn: problem.fn,
    params: problem.params.map(function (p) { return [p[0], p[1]]; }),
    ret: problem.ret,
    intro: problem.intro,
    points: problem.points || [],
    constraints: problem.constraints.slice(),
    notes: problem.notes || [],
    gen: problem.gen,
    edges: problem.edges,
    cases: problem.cases,
    cpp: problem.cpp.trim() + "\n",
    py: problem.py.replace(/\s+$/, "") + "\n",
    idea: problem.idea.slice(),
    methodName: problem.methodName || "",
    time: problem.time,
    space: problem.space,
    challenge: problem.challenge || problem.time,
    complexity: problem.time,
    specFile: specFile || ""
  };
}

/* 单题完整流水线：用例 + 原生交叉验证 + 站内引擎抽样 */
async function processProblem(problem, opts) {
  opts = opts || {};
  const out = { id: problem.id, errors: [], warnings: [] };
  const built = buildCases(problem);
  if (built.errors.length) { out.errors = built.errors; return out; }
  const cases = built.cases;
  const [cppRes, pyRes] = await Promise.all([runNativeCpp(problem, cases), runNativePy(problem, cases)]);
  if (cppRes.error) out.errors.push(cppRes.error);
  if (pyRes.error) out.errors.push(pyRes.error);
  if (out.errors.length) return out;

  const expectChecks = [];
  for (let i = 0; i < cases.length; i++) {
    checkExpect(cppRes.values[i], problem.ret, "用例 " + (i + 1), expectChecks);
    if (expectChecks.length) break;
  }
  if (expectChecks.length) { out.errors.push("C++ 返回值类型与 ret 不符：" + expectChecks[0]); return out; }

  for (let i = 0; i < cases.length; i++) {
    if (!deepEq(cppRes.values[i], pyRes.values[i])) {
      out.errors.push("两个参考解第 " + (i + 1) + " 条用例结果不一致：C++ = " +
        JSON.stringify(cppRes.values[i]).slice(0, 120) + "，Python = " + JSON.stringify(pyRes.values[i]).slice(0, 120) +
        "（输入：" + JSON.stringify(cases[i].args).slice(0, 160) + "）");
      return out;
    }
    cases[i].expect = cppRes.values[i];
  }
  const distinct = new Set(cases.map(function (c) { return JSON.stringify(c.expect); }));
  if (distinct.size < 2) out.warnings.push("全部用例的期望值都一样（" + distinct.size + " 种），这些用例可能测不出错");

  out.cases = cases;
  out.totalBytes = built.totalBytes + cases.reduce(function (n, c) { return n + JSON.stringify(c.expect).length; }, 0);
  if (!opts.noSim) {
    const s1 = simCheckCpp(problem, cases);
    const s2 = simCheckPy(problem, cases);
    out.errors = out.errors.concat(s1.errors, s2.errors);
    out.warnings = out.warnings.concat(s1.warnings, s2.warnings);
    out.simChecked = s1.checked.concat(s2.checked).length;
  }
  return out;
}

/* 写成前端能吃的题目对象 */
function toFrontProblem(problem, cases) {
  const p = {
    id: problem.id,
    no: problem.no,
    title: problem.title,
    difficulty: problem.difficulty,
    topic: problem.topic,
    fn: problem.fn,
    params: problem.params,
    ret: problem.ret,
    samples: SAMPLE_COUNT,
    statement: statementOf(Object.assign({}, problem, { _cases: cases })),
    starter: pyStarter(problem),
    cppStarter: cppStarter(problem),
    jsStarter: jsStarter(problem),
    tsStarter: tsStarter(problem),
    tests: cases.map(function (c) { return { args: c.args, expect: c.expect }; }),
    complexity: problem.time,
    challenge: problem.challenge,
    bank: true
  };
  return p;
}
function toFrontSolution(problem) {
  return {
    methods: [{
      name: problem.methodName || "优化解法",
      idea: problem.idea,
      time: problem.time,
      space: problem.space,
      codes: { cpp: problem.cpp.trim(), py: problem.py.replace(/\s+$/, "") }
    }]
  };
}

/* 目录里的 spec 文件（按文件名排序，保证构建稳定） */
function listSpecFiles() {
  if (!fs.existsSync(SPEC_DIR)) return [];
  return fs.readdirSync(SPEC_DIR).filter(function (f) { return /\.js$/.test(f) && f[0] !== "_"; })
    .sort().map(function (f) { return path.join(SPEC_DIR, f); });
}

/* 并发池 */
async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  async function worker() {
    while (true) {
      const i = next++;
      if (i >= items.length) return;
      out[i] = await fn(items[i], i);
    }
  }
  const ws = [];
  for (let i = 0; i < Math.min(limit, items.length); i++) ws.push(worker());
  await Promise.all(ws);
  return out;
}

module.exports = {
  DEV, FRONT, SPEC_DIR, DATA_DIR, TMP_DIR,
  TOPICS, DIFFS, TYPES, CASES_MIN, CASES_MAX, SAMPLE_COUNT,
  hashStr, makeRng, checkArgs, checkValue, checkExpect, cppLiteral, cppDriver, pyDriver,
  buildCases, runNativeCpp, runNativePy, simCheckCpp, simCheckPy, deepEq, pyShow,
  pyStarter, jsStarter, tsStarter, cppStarter, statementOf,
  validateProblem, normalizeProblem, processProblem, toFrontProblem, toFrontSolution,
  listSpecFiles, mapLimit, strLen
};
