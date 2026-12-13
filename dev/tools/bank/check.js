/* 喵站 · 题库单份 spec 自检（智能体写题时反复跑这一条）
 *
 * 跑法：node dev/tools/bank/check.js dev/tools/bank/specs/<文件>.js
 *       node dev/tools/bank/check.js dev/tools/bank/specs/<文件>.js --fast   （跳过站内引擎抽样）
 *
 * 它会：校验字段 → 生成用例 → 本机 g++ / python3 两份参考解逐条交叉验证 → 站内 cpp-sim /
 * py-engine 抽几条再跑一遍。任何一条不过就退出 1，并指名道姓说哪题哪条。
 */
"use strict";

const fs = require("fs");
const path = require("path");
const lib = require("./lib");

function strLen(s) { return Array.from(String(s)).length; }

async function main() {
  const argv = process.argv.slice(2);
  const file = argv.find(function (a) { return a[0] !== "-"; });
  const fast = argv.indexOf("--fast") >= 0;
  if (!file) {
    console.error("用法：node dev/tools/bank/check.js dev/tools/bank/specs/<文件>.js [--fast]");
    process.exit(2);
  }
  const abs = path.resolve(process.cwd(), file);
  if (!fs.existsSync(abs)) { console.error("找不到文件：" + abs); process.exit(2); }

  let spec;
  try { spec = require(abs); }
  catch (e) { console.error("✘ spec 加载失败（语法错误？）：\n" + (e && e.stack || e)); process.exit(1); }

  const errs0 = [];
  if (!spec || typeof spec !== "object") errs0.push("spec 必须 module.exports = { topic, problems: [...] }");
  else {
    if (typeof spec.topic !== "string" || lib.TOPICS.indexOf(spec.topic) < 0) errs0.push("spec.topic 不认识：" + spec.topic + "（可选：" + lib.TOPICS.join(" / ") + "）");
    if (!Array.isArray(spec.problems) || !spec.problems.length) errs0.push("spec.problems 必须是非空数组");
  }
  if (errs0.length) { errs0.forEach(function (m) { console.error("✘ " + m); }); process.exit(1); }

  console.log("spec：" + path.relative(process.cwd(), abs) + " ｜ 题型 " + spec.topic + " ｜ " + spec.problems.length + " 题");

  /* 文件内 id / 标题查重，先给便宜的错误 */
  const ids = new Set(), titles = new Map(), adds = [];
  spec.problems.forEach(function (p, i) {
    if (p && typeof p.id === "string") {
      if (ids.has(p.id)) adds.push(i, "第 " + (i + 1) + " 题 id 在文件里重复：" + p.id);
      ids.add(p.id);
    }
    if (p && typeof p.title === "string") {
      const k = p.title.replace(/[\s·（）()【】\[\]，,。.、:：!！?？-]/g, "");
      if (titles.has(k)) adds.push(i, "第 " + (i + 1) + " 题标题与第 " + (titles.get(k) + 1) + " 题重复：" + p.title);
      else titles.set(k, i);
    }
  });

  const prepared = [];
  spec.problems.forEach(function (p, i) {
    const errs = lib.validateProblem(p, file, spec.topic, null);
    if (errs.length) prepared.push({ i: i, problem: null, errors: errs.map(function (m) { return "第 " + (i + 1) + " 题（" + (p && p.id || "?") + "）：" + m; }) });
    else prepared.push({ i: i, problem: lib.normalizeProblem(p, file, spec.topic, i + 1), errors: [] });
  });
  const label = function (x) {
    const t = x.problem ? x.problem.title : (spec.problems[x.i] && spec.problems[x.i].title) || "?";
    return "第 " + (x.i + 1) + " 题 " + t;
  };

  /* 先报字段错，字段全过再进编译（免得白等） */
  const fieldErrs = prepared.filter(function (x) { return x.errors.length; });
  if (fieldErrs.length) {
    fieldErrs.forEach(function (x) { x.errors.forEach(function (m) { console.error("✘ " + m); }); });
    console.error("\n✘ 有 " + fieldErrs.length + " 题字段不合规，先改这些再来跑。");
    process.exit(1);
  }

  const jobs = Math.max(1, Number(process.env.MIAO_BANK_JOBS) || 6);
  const results = await lib.mapLimit(prepared.map(function (x) { return x.problem; }), jobs, async function (p) {
    const t0 = Date.now();
    const r = await lib.processProblem(p, { noSim: fast });
    r.ms = Date.now() - t0;
    return r;
  });

  let bad = 0, warn = 0, casesTotal = 0, bytesTotal = 0;
  results.forEach(function (r, i) {
    const p = prepared[i].problem;
    if (r.errors.length) {
      bad++;
      console.error("✘ " + label(prepared[i]) + "  " + r.errors.length + " 个错误");
      r.errors.slice(0, 6).forEach(function (m) { console.error("    " + String(m).replace(/\n/g, "\n    ")); });
      if (r.errors.length > 6) console.error("    …还有 " + (r.errors.length - 6) + " 条");
      return;
    }
    casesTotal += r.cases.length;
    bytesTotal += r.totalBytes || 0;
    const warnText = r.warnings.length ? "  ⚠ " + r.warnings.length : "";
    if (r.warnings.length) warn++;
    console.log("✔ " + label(prepared[i]) + "  " + r.cases.length + " 条用例 ｜ " +
      (Math.round((r.totalBytes || 0) / 1024 * 10) / 10) + " KB ｜ " + r.ms + " ms" +
      (fast ? "" : " ｜ 站内引擎抽验 " + (r.simChecked || 0) + " 次") + warnText);
    r.warnings.slice(0, 3).forEach(function (m) { console.log("    ⚠ " + m); });
  });

  console.log("\n合计：" + prepared.length + " 题 ｜ 通过 " + (prepared.length - bad) + " ｜ 失败 " + bad +
    " ｜ 用例 " + casesTotal + " 条 ｜ 数据 " + (Math.round(bytesTotal / 1024 * 10) / 10) + " KB" +
    (warn ? " ｜ 有警告的题 " + warn : ""));
  if (bad) {
    console.error("✘ 还有 " + bad + " 题没过。改完再跑一次：node dev/tools/bank/check.js " + file);
    process.exit(1);
  }
  console.log("✔ 这份 spec 全绿，可以交给 build 了。");
}

main().catch(function (e) { console.error("✘ 自检崩了：\n" + (e && e.stack || e)); process.exit(1); });
