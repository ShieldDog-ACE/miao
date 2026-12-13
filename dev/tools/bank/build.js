/* 喵站 · 题库全量构建（specs/*.js → 前端分片）
 *
 * 跑法：node dev/tools/bank/build.js                 全量构建（校验不过就不写文件）
 *       node dev/tools/bank/build.js --only=数组      只构建文件名/题型匹配的几份
 *       node dev/tools/bank/build.js --fast          跳过站内引擎抽样（只做本机两语言交叉验证）
 *
 * 产物（都在 dev/frontend/assets/data/bank/）：
 *   index.js     题单目录：id / 标题 / 题型 / 难度 / 分片号 / 题号
 *   shard-NNN.js 分片：题目对象（题面 + 用例 + 骨架）与题解（C++ / Python 代码）
 *
 * 题目 id 与标题全站唯一；同一份 spec 里 id / 标题重复已经由 check.js 拦，
 * 这里再按全量重查一遍 —— 3000 道题里出现两道「两数之和」的话，题库就不叫题库了。
 */
"use strict";

const fs = require("fs");
const path = require("path");
const lib = require("./lib");

const SHARD_SIZE = 10;
const HEADER = "/* 喵站 · 题库分片 · 由 dev/tools/bank/build.js 生成，别手改。\n" +
  " * 题目不是手写进前端的：specs/*.js → build.js（本机 g++ / python3 交叉验证）→ 这里。 */\n";

function normTitle(t) {
  return String(t).replace(/[\s·（）()【】\[\]，,。.、:：!！?？\-—]/g, "").toLowerCase();
}

/* ---------------- 继承「考试」那 13 题 ----------------
 * 导航里的「考试」页已经下线，「考试」的题并进题库：id / 标题跟题库里已有的重复就不继承
 * （用户口径：「如果重复就不继承」）。这 7 道题的题面、题解（两种方法、C++/Python/JS 三份代码）
 * 原样搬进来，不做二次生成；参数类型在这里按题目标好，骨架由 lib 按类型生成。
 * 数据源仍是 algo-exam-data.js / algo-solutions.js（只给构建用，浏览器不再加载它们）。 */
const EXAM_IMPORT_META = {
  "two-sum": { params: [["nums", "int[]"], ["target", "int"]], ret: "int[]" },
  "palindrome-number": { params: [["x", "int"]], ret: "bool" },
  "valid-parentheses": { params: [["s", "string"]], ret: "bool" },
  "binary-search": { params: [["nums", "int[]"], ["target", "int"]], ret: "int" },
  "climb-stairs": { params: [["n", "int"]], ret: "int" },
  "longest-substring": { params: [["s", "string"]], ret: "int" },
  "merge-intervals": { params: [["intervals", "int[][]"]], ret: "int[][]" },
  "merge-sorted-array": { params: [["a", "int[]"], ["b", "int[]"]], ret: "int[]" },
  "max-subarray": { params: [["nums", "int[]"]], ret: "int" },
  "search-insert": { params: [["nums", "int[]"], ["target", "int"]], ret: "int" },
  "move-zeroes": { params: [["nums", "int[]"]], ret: "int[]" },
  "trapping-rain-water": { params: [["height", "int[]"]], ret: "int" },
  "longest-valid-parentheses": { params: [["s", "string"]], ret: "int" }
};

function loadInheritedExamProblems(seenIds, seenTitles) {
  const examPath = path.join(lib.FRONT, "assets", "data", "algo-exam-data.js");
  const solPath = path.join(lib.FRONT, "assets", "data", "algo-solutions.js");
  const out = { items: [], skipped: [], missing: [] };
  if (!fs.existsSync(examPath) || !fs.existsSync(solPath)) return out;
  const oldWindow = Object.prototype.hasOwnProperty.call(global, "window") ? global.window : undefined;
  global.window = global;
  try {
    delete require.cache[require.resolve(examPath)];
    delete require.cache[require.resolve(solPath)];
    require(examPath);
    require(solPath);
  } catch (e) {
    out.missing.push("考试题库数据读不出来：" + (e && e.message));
    return out;
  }
  const exam = global.MIAO_ALGO;
  const sols = global.MIAO_ALGO_SOLUTIONS || {};
  if (oldWindow === undefined) delete global.window; else global.window = oldWindow;

  ((exam && exam.problems) || []).forEach(function (p) {
    const meta = EXAM_IMPORT_META[p.id];
    if (!meta) { out.skipped.push({ id: p.id, title: p.title, why: "没有类型映射" }); return; }
    const tk = normTitle(p.title);
    if (seenIds.has(p.id)) { out.skipped.push({ id: p.id, title: p.title, why: "id 重复" }); return; }
    if (seenTitles.has(tk)) { out.skipped.push({ id: p.id, title: p.title, why: "标题重复" }); return; }
    const sol = sols[p.id];
    if (!sol || !Array.isArray(sol.methods) || !sol.methods.length) { out.skipped.push({ id: p.id, title: p.title, why: "没有题解" }); return; }
    const pseudo = { fn: p.fn, params: meta.params, ret: meta.ret };
    const starter = (typeof p.starter === "string" && /^\s*def\s/.test(p.starter)) ? p.starter : lib.pyStarter(pseudo);
    const front = {
      id: p.id,
      no: 0,
      title: p.title,
      difficulty: p.difficulty,
      topic: p.topic,
      fn: p.fn,
      params: meta.params,
      ret: meta.ret,
      samples: p.samples || 3,
      statement: p.statement,
      starter: starter,
      cppStarter: lib.cppStarter(pseudo),
      jsStarter: lib.jsStarter(pseudo),
      tsStarter: lib.tsStarter(pseudo),
      tests: p.tests,
      complexity: p.complexity || "",
      challenge: p.challenge || "",
      bank: true,
      fromExam: true
    };
    out.items.push({ front: front, sol: { methods: sol.methods } });
    seenIds.add(p.id);
    seenTitles.add(tk);
  });
  return out;
}

async function main() {
  const argv = process.argv.slice(2);
  const only = (argv.find(function (a) { return a.indexOf("--only=") === 0; }) || "").slice(7);
  const fast = argv.indexOf("--fast") >= 0;

  /* 不清空 .tmp：写题的智能体可能正拿它跑 check.js，构建只回收自己那几道题的临时目录 */
  fs.mkdirSync(lib.TMP_DIR, { recursive: true });

  let files = lib.listSpecFiles();
  if (only) files = files.filter(function (f) { return path.basename(f).indexOf(only) >= 0; });
  if (!files.length) { console.error("✘ specs/ 里没有可构建的文件" + (only ? "（--only=" + only + "）" : "")); process.exit(1); }

  const rows = [], problems = [], fieldErrs = [];
  const ids = new Set(), titles = new Map(), intros = new Map();
  let seq = 0;
  files.forEach(function (file) {
    let spec;
    try { spec = require(file); }
    catch (e) { fieldErrs.push(path.basename(file) + " 加载失败：" + (e && e.message)); return; }
    if (!spec || !Array.isArray(spec.problems)) { fieldErrs.push(path.basename(file) + " 不是 { topic, problems }"); return; }
    spec.problems.forEach(function (p, i) {
      const where = path.basename(file) + " 第 " + (i + 1) + " 题";
      const errs = lib.validateProblem(p, file, spec.topic, ids);
      if (p && typeof p.id === "string") ids.add(p.id);
      if (errs.length) { errs.forEach(function (m) { fieldErrs.push(where + "：" + m); }); return; }
      const nk = normTitle(p.title);
      if (titles.has(nk)) fieldErrs.push(where + " 标题与「" + titles.get(nk) + "」重复：" + p.title);
      else titles.set(nk, p.title);
      const introKey = String(p.intro).replace(/\s/g, "");
      if (intros.has(introKey)) fieldErrs.push(where + " 题面与「" + intros.get(introKey) + "」一字不差，换一道题");
      else intros.set(introKey, p.title);
      seq++;
      problems.push(lib.normalizeProblem(p, file, spec.topic, seq));
    });
  });

  if (fieldErrs.length) {
    fieldErrs.slice(0, 40).forEach(function (m) { console.error("✘ " + m); });
    console.error("\n✘ 字段/查重阶段就有 " + fieldErrs.length + " 个问题（只显示前 40 条）。");
    process.exit(1);
  }

  console.log("准备构建 " + files.length + " 份 spec ｜ " + problems.length + " 题 ｜ 并发 6" + (fast ? " ｜ 跳过站内引擎抽样" : ""));
  const t0 = Date.now();
  let done = 0;
  const jobs = Math.max(1, Number(process.env.MIAO_BANK_JOBS) || 6);
  const results = await lib.mapLimit(problems, jobs, async function (p) {
    const r = await lib.processProblem(p, { noSim: fast });
    done++;
    if (done % 25 === 0 || done === problems.length) {
      process.stdout.write("  已处理 " + done + "/" + problems.length + "（" + Math.round((Date.now() - t0) / 1000) + "s）\r");
    }
    return r;
  });
  process.stdout.write("\n");

  const bad = [];
  const warnings = [];
  let casesTotal = 0, bytesTotal = 0;
  const fronts = [];
  results.forEach(function (r, i) {
    const p = problems[i];
    if (r.errors.length) { bad.push({ p: p, r: r }); return; }
    casesTotal += r.cases.length;
    bytesTotal += r.totalBytes || 0;
    if (r.warnings.length) warnings.push({ id: p.id, warnings: r.warnings });
    fronts.push({ front: lib.toFrontProblem(p, r.cases), sol: lib.toFrontSolution(p) });
  });

  /* 把「考试」那几题并进题库：重复的（id 或标题）不继承 */
  const examSeenIds = new Set(problems.map(function (p) { return p.id; }));
  const examSeenTitles = new Set(problems.map(function (p) { return normTitle(p.title); }));
  const inherited = loadInheritedExamProblems(examSeenIds, examSeenTitles);
  inherited.items.forEach(function (it) {
    fronts.push(it);
    casesTotal += it.front.tests.length;
  });

  if (bad.length) {
    console.error("\n✘ " + bad.length + " 题没过验证，没有写任何文件（修好再构建）：");
    bad.slice(0, 30).forEach(function (b) {
      console.error("  —— " + b.p.specFile.split("/").pop() + " / " + b.p.id + "（" + b.p.title + "）");
      b.r.errors.slice(0, 4).forEach(function (m) { console.error("      " + String(m).replace(/\n/g, "\n      ")); });
    });
    if (bad.length > 30) console.error("  …还有 " + (bad.length - 30) + " 题");
    process.exit(1);
  }

  /* ---------- 写文件 ---------- */
  fs.mkdirSync(lib.DATA_DIR, { recursive: true });
  for (const f of fs.readdirSync(lib.DATA_DIR)) {
    if (/^(index\.js|shard-\d+\.js)$/.test(f)) fs.unlinkSync(path.join(lib.DATA_DIR, f));
  }
  const shards = [];
  fronts.forEach(function (it, i) {
    it.front.no = i + 1;
    const shardIdx = Math.floor(i / SHARD_SIZE);
    if (!shards[shardIdx]) shards[shardIdx] = { rows: [], problems: [], solutions: {} };
    shards[shardIdx].rows.push([it.front.id, it.front.title, it.front.topic, it.front.difficulty, shardIdx, it.front.no]);
    shards[shardIdx].problems.push(it.front);
    shards[shardIdx].solutions[it.front.id] = it.sol;
  });
  const indexRows = [];
  let shardBytes = 0;
  shards.forEach(function (s, idx) {
    const name = "shard-" + String(idx).padStart(3, "0");
    const body = HEADER +
      "window.MIAO_BANK_SHARDS = window.MIAO_BANK_SHARDS || {};\n" +
      "window.MIAO_BANK_SHARDS[" + JSON.stringify(name) + "] = " +
      JSON.stringify({ problems: s.problems, solutions: s.solutions }) + ";\n";
    fs.writeFileSync(path.join(lib.DATA_DIR, name + ".js"), body);
    shardBytes += Buffer.byteLength(body);
    s.rows.forEach(function (r) { indexRows.push(r); });
  });
  indexRows.sort(function (a, b) { return a[5] - b[5]; });
  const topicsUsed = lib.TOPICS.filter(function (t) { return indexRows.some(function (r) { return r[2] === t; }); });
  const indexObj = {
    version: 1,
    builtAt: new Date().toISOString().slice(0, 19).replace("T", " "),
    count: indexRows.length,
    shardSize: SHARD_SIZE,
    shards: shards.length,
    topics: topicsUsed,
    rows: indexRows
  };
  const indexBody = HEADER + "window.MIAO_BANK = " + JSON.stringify(indexObj) + ";\n";
  fs.writeFileSync(path.join(lib.DATA_DIR, "index.js"), indexBody);
  fs.writeFileSync(path.join(__dirname, "report.json"), JSON.stringify({
    builtAt: indexObj.builtAt,
    problems: indexRows.length,
    shards: shards.length,
    cases: casesTotal,
    dataBytes: bytesTotal,
    files: files.map(function (f) { return path.basename(f); }),
    warnings: warnings
  }, null, 1));

  /* 只收掉这次构建用过的临时目录；_pch 与别人正在跑的 check 目录别动 */
  problems.forEach(function (p) {
    try { fs.rmSync(path.join(lib.TMP_DIR, p.id), { recursive: true, force: true }); } catch (e) { }
  });

  const sec = ((Date.now() - t0) / 1000).toFixed(0);
  console.log("\n✔ 构建完成：" + indexRows.length + " 题 ｜ " + shards.length + " 个分片 ｜ 用例 " + casesTotal +
    " 条 ｜ 用例数据 " + (bytesTotal / 1024 / 1024).toFixed(2) + " MB ｜ 分片文件 " +
    (shardBytes / 1024 / 1024).toFixed(2) + " MB ｜ 用时 " + sec + "s");
  if (inherited.items.length || inherited.skipped.length) {
    console.log("  从考试题库继承 " + inherited.items.length + " 题" +
      (inherited.skipped.length ? "（重复/缺题解而跳过 " + inherited.skipped.length + " 题：" +
        inherited.skipped.map(function (x) { return x.title + "（" + x.why + "）"; }).join("、") + "）" : ""));
  }
  console.log("  目录页 " + (Math.round(Buffer.byteLength(indexBody) / 1024 * 10) / 10) + " KB ｜ 平均分片 " +
    (Math.round(shardBytes / shards.length / 1024 * 10) / 10) + " KB");
  if (warnings.length) {
    console.log("  ⚠ " + warnings.length + " 题有警告（站内解释器支持面 / 期望值单一），明细在 data/bank/report.json");
    warnings.slice(0, 8).forEach(function (w) { console.log("     " + w.id + "：" + w.warnings[0]); });
  }
}

main().catch(function (e) { console.error("✘ 构建崩了：\n" + (e && e.stack || e)); process.exit(1); });
