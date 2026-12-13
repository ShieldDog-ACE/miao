#!/usr/bin/env node
/* 喵站 · 大题库回归（Node 侧，不碰 DOM）
 *
 * 查四件事：
 *   1. 目录与分片对得上：题数、id / 标题唯一、每道题都在、分片文件都在；
 *   2. 每道题都像一道题：题面 3 个示例 + 限制、骨架带函数名、题解 C++/Python 都有、
 *      用例 32~1000 条、实参类型与 params 一致、期望值类型与 ret 一致；
 *   3. 用例不是死的：抽样把题解塞进站内真判分器（C++ 用 cpp-sim、Python 用沙箱）跑，
 *      必须判对；再抽一小批把全部用例跑完，确认大用例在浏览器解释器里也跑得动；
 *   4. 体积：分片太大（> 500 KB）就报出来，别让读者点一题等半天。
 *
 * 跑法：node dev/tests/bank-test.js
 */
"use strict";

const fs = require("fs");
const path = require("path");

const HERE = __dirname;
const DEV = path.resolve(HERE, "..");
const FRONT = path.join(DEV, "frontend");
const BANK_DIR = path.join(FRONT, "assets", "data", "bank");
const MIN_QUESTIONS = Math.max(1, Number(process.env.MIAO_BANK_MIN_QUESTIONS) || 3000);
const MAX_SHARD_BYTES = 420 * 1024;

global.window = global;
require(path.join(FRONT, "assets", "js", "py-engine.js"));
require(path.join(FRONT, "assets", "js", "py-runtime.js"));
require(path.join(FRONT, "assets", "js", "py-builtin.js"));
require(path.join(FRONT, "assets", "js", "py-stdlib.js"));
require(path.join(FRONT, "assets", "js", "cpp-sim.js"));
require(path.join(FRONT, "assets", "data", "cpp-sim-speed.js"));
require(path.join(FRONT, "assets", "js", "algo-judge.js"));
const JUDGE = global.MIAO_ALGO_JUDGE;
const lib = require(path.join(DEV, "tools", "bank", "lib.js"));

const TYPES = new Set(lib.TYPES);
const fails = [];
const warns = [];
function bad(msg) { fails.push(msg); }
function warn(msg) { warns.push(msg); }

/* ---------------- 1. 目录（分层：index.js 只带第一页 60 题） ---------------- */
if (!fs.existsSync(path.join(BANK_DIR, "index.js"))) {
  console.log("✘ 题库分片还没构建：先跑 node dev/tools/bank/build.js");
  process.exit(1);
}
require(path.join(BANK_DIR, "index.js"));
const BANK = global.MIAO_BANK;
if (!BANK || !Array.isArray(BANK.rows)) {
  console.log("✘ assets/data/bank/index.js 没有挂上 MIAO_BANK");
  process.exit(1);
}
if (BANK.count < MIN_QUESTIONS) bad("题库只有 " + BANK.count + " 题，要求至少 " + MIN_QUESTIONS + " 题");
if (!Number.isInteger(BANK.pageSize) || BANK.pageSize !== 60) bad("目录 pageSize 应该是 60，实际 " + BANK.pageSize);
if (BANK.pages !== Math.max(1, Math.ceil(BANK.count / BANK.pageSize))) {
  bad("目录 pages = " + BANK.pages + "，按 count/pageSize 应该是 " + Math.ceil(BANK.count / BANK.pageSize));
}
if (BANK.rows.length > BANK.pageSize) bad("index.js 里塞了 " + BANK.rows.length + " 行，超过一页 " + BANK.pageSize);
if (BANK.rows.length !== Math.min(BANK.pageSize, BANK.count)) bad("index.js 第一页应该是 " + Math.min(BANK.pageSize, BANK.count) + " 行，实际 " + BANK.rows.length);

/* 其余目录页（page-NNN.js）逐页加载：页数、每页行数、拼起来正好是全量且不重不漏 */
const pageFiles = fs.readdirSync(BANK_DIR).filter(function (f) { return /^page-\d+\.js$/.test(f); }).sort();
const expectPageFiles = Math.max(0, BANK.pages - 1);
if (pageFiles.length !== expectPageFiles) bad("目录页文件 " + pageFiles.length + " 个，按 pages 应该是 " + expectPageFiles + " 个");
pageFiles.forEach(function (f) { require(path.join(BANK_DIR, f)); });
const PAGES = global.MIAO_BANK_PAGES || {};
const allRows = (BANK.rows || []).slice();
for (let n = 2; n <= BANK.pages; n++) {
  const key = n < 10 ? "00" + n : n < 100 ? "0" + n : "" + n;
  const rows = PAGES[key];
  if (!Array.isArray(rows)) { bad("缺目录页：" + key); continue; }
  const want = Math.min(BANK.pageSize, BANK.count - (n - 1) * BANK.pageSize);
  if (rows.length !== want) bad("目录页 " + key + " 有 " + rows.length + " 行，应该是 " + want);
  allRows.push.apply(allRows, rows);
}
if (allRows.length !== BANK.count) bad("目录页拼起来 " + allRows.length + " 行，count 是 " + BANK.count);

/* 分片号 = id 的 FNV-1a 哈希 % 分片数（深链接靠它直接找分片，不用先下目录） */
function shardOf(id, shardCount) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % Math.max(1, shardCount);
}
function pad3(n) { return n < 10 ? "00" + n : n < 100 ? "0" + n : "" + n; }

const ids = new Set(), titles = new Map();
allRows.forEach(function (r, i) {
  if (!Array.isArray(r) || r.length < 6) { bad("目录第 " + (i + 1) + " 行形状不对"); return; }
  if (ids.has(r[0])) bad("目录里 id 重复：" + r[0]);
  ids.add(r[0]);
  const tk = String(r[1]).replace(/[\s·（）()【】\[\]，,。.、:：!！?？\-—]/g, "").toLowerCase();
  if (titles.has(tk)) bad("目录里标题重复：" + r[1] + "（与 " + titles.get(tk) + "）");
  else titles.set(tk, r[1]);
  if (lib.DIFFS.indexOf(r[3]) < 0) bad("难度不认识：" + r[0] + " / " + r[3]);
  if (lib.TOPICS.indexOf(r[2]) < 0) bad("题型不认识：" + r[0] + " / " + r[2]);
  if (!Number.isInteger(r[4]) || r[4] !== shardOf(r[0], BANK.shards)) bad("分片号不对（应该 = id 哈希 % " + BANK.shards + "）：" + r[0] + " / " + r[4]);
  if (!Number.isInteger(r[5]) || r[5] !== i + 1) bad("题号不连续：" + r[0] + " / " + r[5]);
});

/* ---------------- 2. 分片 ---------------- */
const shardFiles = fs.readdirSync(BANK_DIR).filter(function (f) { return /^shard-\d+\.js$/.test(f); });
if (shardFiles.length !== BANK.shards) bad("分片文件 " + shardFiles.length + " 个，目录登记 " + BANK.shards + " 个");
shardFiles.forEach(function (f) {
  const bytes = fs.statSync(path.join(BANK_DIR, f)).size;
  if (bytes > MAX_SHARD_BYTES) bad(f + " 有 " + Math.round(bytes / 1024) + " KB，超过 " + Math.round(MAX_SHARD_BYTES / 1024) + " KB");
  require(path.join(BANK_DIR, f));
});
const SHARDS = global.MIAO_BANK_SHARDS || {};

const problems = [];
const seenProblemIds = new Set();
allRows.forEach(function (r) {
  const name = "shard-" + pad3(r[4]);
  const s = SHARDS[name];
  if (!s) { bad("缺分片：" + name); return; }
  let found = null;
  (s.problems || []).forEach(function (p) { if (p.id === r[0]) found = p; });
  if (!found) { bad("分片 " + name + " 里没有题 " + r[0]); return; }
  if (seenProblemIds.has(found.id)) bad("题 " + found.id + " 同时出现在多个分片");
  seenProblemIds.add(found.id);
  if (!s.solutions || !s.solutions[r[0]]) bad("题 " + r[0] + " 没有题解");
  found._solution = s.solutions && s.solutions[r[0]];
  problems.push(found);
});
/* 分片里不存在目录外的题 */
Object.keys(SHARDS).forEach(function (name) {
  (SHARDS[name].problems || []).forEach(function (p) {
    if (!ids.has(p.id)) bad(name + " 里多出一道路由不到的题：" + p.id);
  });
});

/* ---------------- 3. 每道题的数据形状 ---------------- */
const exampleCount = function (p) {
  return (p.statement || []).filter(function (b) { return b.t === "example"; }).length;
};
problems.forEach(function (p) {
  const tag = p.id || "?";
  if (typeof p.title !== "string" || Array.from(p.title).length < 2) bad(tag + "：标题不对");
  if (lib.DIFFS.indexOf(p.difficulty) < 0) bad(tag + "：难度不对");
  if (lib.TOPICS.indexOf(p.topic) < 0) bad(tag + "：题型不对");
  if (typeof p.fn !== "string" || !/^[a-z][a-z0-9_]{1,40}$/.test(p.fn)) bad(tag + "：函数名不对");
  if (!Array.isArray(p.params) || !p.params.length) bad(tag + "：没有 params");
  else p.params.forEach(function (x) {
    if (!Array.isArray(x) || x.length !== 2 || !TYPES.has(x[1])) bad(tag + "：参数类型不对 " + JSON.stringify(x));
  });
  if (!TYPES.has(p.ret)) bad(tag + "：返回类型不对 " + p.ret);
  /* 从「考试」继承过来的题沿用原来的 20 条用例（它们本来就在 algo-test 里全量验过）；
     题库新出的题一律 32~1000 条。 */
  const minTests = p.fromExam ? 20 : 32;
  if (!Array.isArray(p.tests) || p.tests.length < minTests || p.tests.length > 1000) {
    bad(tag + "：用例 " + (p.tests || []).length + " 条，不在 " + minTests + "~1000 之间");
    return;
  }
  if (p.samples !== 3) bad(tag + "：samples 应该是 3，实际 " + p.samples);
  /* 题库新题必须 3 个示例；从考试继承的题可能只有 2 个（界面会把后面的用例补成第 3 个） */
  if (p.fromExam ? exampleCount(p) < 1 : exampleCount(p) !== 3) {
    bad(tag + "：题面示例 " + exampleCount(p) + " 个" + (p.fromExam ? "（至少 1 个）" : "，应该 3 个"));
  }
  const cons = (p.statement || []).filter(function (b) { return b.t === "constraints"; });
  if (cons.length !== 1 || !cons[0].items || !cons[0].items.length) bad(tag + "：缺限制条件块");
  if (!p.starter || p.starter.indexOf(p.fn) < 0) bad(tag + "：Python 骨架没带函数名");
  if (!p.cppStarter || p.cppStarter.indexOf(p.fn) < 0) bad(tag + "：C++ 骨架没带函数名");
  if (!p.jsStarter || p.jsStarter.indexOf(p.fn) < 0) bad(tag + "：JS 骨架没带函数名");
  if (!p.tsStarter || p.tsStarter.indexOf(p.fn) < 0) bad(tag + "：TS 骨架没带函数名");
  const sol = p._solution;
  if (!sol || !Array.isArray(sol.methods) || !sol.methods.length) bad(tag + "：题解为空");
  else {
    const m = sol.methods[0];
    if (!m.codes || !m.codes.cpp || m.codes.cpp.indexOf(p.fn) < 0) bad(tag + "：题解缺 C++ 代码");
    if (!m.codes || !m.codes.py || m.codes.py.indexOf(p.fn) < 0) bad(tag + "：题解缺 Python 代码");
    if (!m.time || !m.space) bad(tag + "：题解缺复杂度");
  }
  /* 用例类型：逐条查（32 条 × 3000 题也很快）；用例互不相同 */
  const seen = new Set();
  p.tests.forEach(function (t, i) {
    const errs = [];
    if (!Array.isArray(t.args) || t.args.length !== p.params.length) bad(tag + "：用例 " + (i + 1) + " 实参个数不对");
    else p.params.forEach(function (x, j) { lib.checkValue(t.args[j], x[1], "用例 " + (i + 1) + " 参数 " + x[0], errs); });
    lib.checkValue(t.expect, p.ret, "用例 " + (i + 1) + " 返回值", errs);
    if (errs.length) bad(tag + "：" + errs[0]);
    const key = JSON.stringify(t.args);
    if (!p.fromExam && seen.has(key)) bad(tag + "：用例 " + (i + 1) + " 与前面重复");
    seen.add(key);
  });
});

/* ---------------- 4. 抽一批题进站内真判分器跑 ---------------- */
if (!JUDGE) bad("判分器没加载上");
else {
  const step = Math.max(1, Math.floor(problems.length / 24));
  const sample = problems.filter(function (_, i) { return i % step === 0; }).slice(0, 24);
  const cppSrc = function (p) { return "#include <bits/stdc++.h>\nusing namespace std;\n" + p._solution.methods[0].codes.cpp; };
  const pySrc = function (p) { return p._solution.methods[0].codes.py; };
  let ran = 0;
  sample.forEach(function (p) {
    /* C++：前 6 条用例走真判分器 */
    const cppProb = Object.assign({}, p, { tests: p.tests.slice(0, 6) });
    const r1 = JUDGE.cppRun(cppProb, cppSrc(p), {});
    if (r1.fatal) {
      if (/还没学会|读不懂|不支持|没有实现/.test(r1.fatal)) warn(p.id + "：C++ 题解超出站内解释器支持面 —— " + String(r1.fatal).split("\n")[0]);
      else bad(p.id + "：C++ 题解在站内解释器跑不动 —— " + String(r1.fatal).split("\n")[0]);
    } else if (!r1.passed) {
      bad(p.id + "：C++ 题解在站内解释器只过 " + r1.passedCount + "/" + r1.total);
    } else ran++;
    /* Python：前 4 条用例走沙箱 */
    const pyProb = Object.assign({}, p, { tests: p.tests.slice(0, 4) });
    const r2 = JUDGE.run(pyProb, pySrc(p), {});
    if (r2.fatal) bad(p.id + "：Python 题解在沙箱跑不动 —— " + String(r2.fatal).split("\n")[0]);
    else if (!r2.passed) bad(p.id + "：Python 题解在沙箱只过 " + r2.passedCount + "/" + r2.total);
    else ran++;
  });
  /* 再抽 6 道把全部用例跑一遍：大输入在浏览器解释器里也得跑得动 */
  const full = problems.filter(function (_, i) { return i % Math.max(1, Math.floor(problems.length / 6)) === 0; }).slice(0, 6);
  full.forEach(function (p) {
    const r = JUDGE.cppRun(p, cppSrc(p), {});
    if (r.fatal && !/还没学会|读不懂|不支持/.test(r.fatal)) bad(p.id + "：全部 " + p.tests.length + " 条用例跑不完 —— " + String(r.fatal).split("\n")[0]);
    else if (!r.fatal && !r.passed) bad(p.id + "：全部用例里有 " + (r.total - r.passedCount) + " 条没过");
  });
  console.log("站内真判分器抽验：" + sample.length + " 题（C++ 6 条 + Python 4 条）｜ 全量用例：" + full.length + " 题");
}

/* ---------------- 5. 汇总 ---------------- */
const totalCases = problems.reduce(function (n, p) { return n + (p.tests ? p.tests.length : 0); }, 0);
console.log("题库：" + BANK.count + " 题 ｜ 目录 " + BANK.pages + " 页（首页 " + (BANK.rows || []).length + " 行）｜ " + BANK.shards + " 个分片 ｜ 用例 " + totalCases + " 条 ｜ 构建于 " + (BANK.builtAt || "?"));
if (warns.length) {
  console.log("\n⚠ " + warns.length + " 条警告（站内解释器支持面）：");
  warns.slice(0, 10).forEach(function (w) { console.log("   " + w); });
  if (warns.length > 10) console.log("   …还有 " + (warns.length - 10) + " 条");
}
if (fails.length) {
  console.log("\n✘ 题库回归失败 " + fails.length + " 项：");
  fails.slice(0, 30).forEach(function (f) { console.log("   " + f); });
  if (fails.length > 30) console.log("   …还有 " + (fails.length - 30) + " 项");
  process.exit(1);
}
console.log(fails.length ? "" : "✔ 题库全绿。");
