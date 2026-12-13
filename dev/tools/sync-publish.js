#!/usr/bin/env node
/* 喵站 · 一键同步发布（源仓库 + 网站托管仓库 + 线上核对）
 *
 * 为什么不用 git push：本机到 github.com 的 git https 会 TLS 断连
 * （`Unexpected TLS EOF (missing close_notify)`），2026-12-13 实测两次都这样。
 * 所以发布走 GitHub Data API：按 tree/blob 建一个与本地工作区同内容的提交，再快进 main。
 *
 * 用法见仓库根目录《发布同步指南.md》，或：bash publish.sh --help
 *
 * 设计口径：
 *   · token 只从环境变量 / 本机文件读，绝不写进仓库；发布前会跑 check-secrets 闸。
 *   · 两个仓库都按「内容」比对（git blob sha），没变就不产生提交。
 *   · 内容写操作有次级限流：串行 + 850ms 间隔 + 进度落盘，断了重跑会续传。
 *   · 托管仓库 = dev/frontend 的内容；.nojekyll 保留，其余多余文件删除。
 *   · 推完等 GitHub Pages 构建，核对首页 / sw 版本 / 题库题数 / 分片 md5 与本地一致。
 */
"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const cp = require("child_process");

const REPO = path.resolve(__dirname, "..", "..");            /* 仓库根：MiaoStation/ */
const FRONT = path.join(REPO, "dev", "frontend");
const STATE_DIR = path.join(__dirname, ".sync");
const SRC_REPO = "ShieldDog-ACE/miao";
const HOST_REPO = "ShieldDog-ACE/shielddog-ace.github.io";
const LIVE = "https://shielddog-ace.github.io";
const API = "https://api.github.com";
const BLOB_DELAY = 850;                                      /* 内容写操作的最小间隔（ms） */
const KEEP_IN_HOST = [".nojekyll"];                          /* 托管仓库里不跟站点同步的文件 */

/* ---------------- 小工具 ---------------- */
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function log(msg) { process.stdout.write(msg + "\n"); }
function step(msg) { log("\n== " + msg); }
function git(args, opts) {
  return cp.execFileSync("git", args, Object.assign({
    cwd: REPO, encoding: "utf8", maxBuffer: 512 * 1024 * 1024
  }, opts || {})).trim();
}
function gitSafe(args, opts) {
  try { return git(args, opts); } catch (e) { return null; }
}
function blobSha(buf) {
  return crypto.createHash("sha1").update("blob " + buf.length + "\0").update(buf).digest("hex");
}
function md5(buf) { return crypto.createHash("md5").update(buf).digest("hex"); }
function findToken(argv) {
  const argTok = (argv.find(function (a) { return /^--token=/.test(a); }) || "").slice(8);
  const candidates = [
    argTok,
    process.env.GH_TOKEN,
    process.env.GITHUB_TOKEN,
    safeRead(path.join(__dirname, ".token")).match(/github_pat_\S+/) && safeRead(path.join(__dirname, ".token")).match(/github_pat_\S+/)[0],
    (function () {
      const notePaths = [
        path.join(REPO, "注意事项.md"),
        path.join(REPO, "..", "注意事项.md"),
        path.join(REPO, "..", "..", "注意事项.md")
      ];
      for (const p of notePaths) {
        const t = safeRead(p);
        const m = t.match(/github_pat_\S+/);
        if (m) return m[0];
      }
      return "";
    })()
  ];
  return candidates.filter(Boolean)[0] || "";
}
function safeRead(p) { try { return fs.readFileSync(p, "utf8"); } catch (e) { return ""; } }

async function api(method, url, body) {
  const opts = {
    method: method,
    headers: {
      "Authorization": "Bearer " + AUTH,
      "Accept": "application/vnd.github+json",
      "User-Agent": "miao-sync",
      "X-GitHub-Api-Version": "2022-11-28"
    }
  };
  if (body !== undefined) {
    opts.headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(body);
  }
  let lastErr = null;
  for (let attempt = 1; attempt <= 8; attempt++) {
    let res;
    try { res = await fetch(API + url, opts); }
    catch (e) { lastErr = e; await sleep(1500 * attempt); continue; }
    if (res.status === 429 || (res.status >= 500 && res.status < 600)) {
      await sleep(2000 * attempt);
      continue;
    }
    if (res.status === 403) {
      const peek = await res.clone().text().catch(function () { return ""; });
      if (/secondary rate limit|rate limit/i.test(peek)) {
        const wait = 45000 + attempt * 15000;
        log("  …触到 GitHub 限流，等 " + Math.round(wait / 1000) + " 秒再试（第 " + attempt + " 次）");
        await sleep(wait);
        continue;
      }
    }
    const text = await res.text();
    if (!res.ok) throw new Error(method + " " + url + " -> " + res.status + " " + text.slice(0, 300));
    return text ? JSON.parse(text) : null;
  }
  throw new Error(method + " " + url + " 一直失败：" + (lastErr && lastErr.message || ""));
}

/* ---------------- 本地侧 ---------------- */
function walk(root, rel, out) {
  rel = rel || "";
  out = out || [];
  const dir = path.join(root, rel);
  for (const name of fs.readdirSync(dir)) {
    if (name === ".git" || name === "node_modules" || name === ".DS_Store" || name === ".sync") continue;
    const r = rel ? rel + "/" + name : name;
    const abs = path.join(root, r);
    let st;
    try { st = fs.lstatSync(abs); } catch (e) { continue; }
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) walk(root, r, out);
    else if (st.isFile()) out.push(r);
  }
  return out;
}
function sourceFiles() {
  /* 仓库里 git 跟踪的文件（索引状态 = 我们刚要提交的状态） */
  const raw = cp.execFileSync("git", ["ls-files", "-s", "-z"], { cwd: REPO, maxBuffer: 512 * 1024 * 1024 }).toString("utf8");
  return raw.split("\0").filter(Boolean).map(function (row) {
    const mode = row.slice(0, row.indexOf(" "));
    const file = row.slice(row.indexOf("\t") + 1);
    return { path: file, mode: mode === "100755" ? "100755" : "100644" };
  });
}
function frontendFiles() {
  return walk(FRONT).map(function (p) { return { path: p, mode: "100644" }; });
}

/* ---------------- 本地提交 ---------------- */
function localCommit(message, dryRun) {
  const dirty = git(["status", "--porcelain"]);
  if (!dirty) { log("  工作区干净，没有要提交的改动"); return null; }
  if (dryRun) {
    log("  会提交的改动（前 20 条）：");
    dirty.split("\n").slice(0, 20).forEach(function (l) { log("    " + l); });
    log("  …共 " + dirty.split("\n").length + " 条");
    return null;
  }
  git(["add", "-A"]);
  const staged = git(["diff", "--cached", "--name-only"]);
  if (!staged) { log("  暂存区没有变化"); return null; }
  git(["commit", "-q", "-m", message]);
  const sha = git(["rev-parse", "--short", "HEAD"]);
  log("  ✔ 本地提交 " + sha + "（" + staged.split("\n").length + " 个文件）");
  return sha;
}

/* ---------------- GitHub Data API 同步 ---------------- */
async function getHead(repo) {
  const ref = await api("GET", "/repos/" + repo + "/git/ref/heads/main");
  const commit = await api("GET", "/repos/" + repo + "/git/commits/" + ref.object.sha);
  return { sha: ref.object.sha, tree: commit.tree.sha };
}
async function getTreeMap(repo, sha) {
  const tree = await api("GET", "/repos/" + repo + "/git/trees/" + sha + "?recursive=1");
  const map = new Map();
  (tree.tree || []).forEach(function (e) {
    if (e.type === "blob") map.set(e.path, { sha: e.sha, mode: e.mode });
  });
  return map;
}

function loadProgress(repo) {
  const f = path.join(STATE_DIR, "progress-" + repo.split("/")[1] + ".json");
  try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { return {}; }
}
function saveProgress(repo, obj) {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  const f = path.join(STATE_DIR, "progress-" + repo.split("/")[1] + ".json");
  fs.writeFileSync(f, JSON.stringify(obj));
}
function clearProgress(repo) {
  try { fs.unlinkSync(path.join(STATE_DIR, "progress-" + repo.split("/")[1] + ".json")); } catch (e) { }
}

/* 把 files（相对 root）同步成一个提交；keep 里的远端路径不删。返回 {changed, sha, added, changedFiles, deleted} */
async function syncRepo(repo, files, root, opts) {
  const head = await getHead(repo);
  const remote = await getTreeMap(repo, head.tree);
  const desired = new Map();
  for (const f of files) {
    const buf = fs.readFileSync(path.join(root, f.path));
    desired.set(f.path, { mode: f.mode, sha: blobSha(buf), buf: buf });
  }
  const entries = [];
  const uploads = [];
  for (const [p, d] of desired) {
    const old = remote.get(p);
    if (old && old.sha === d.sha) continue;
    const e = { path: p, mode: d.mode, type: "blob", sha: d.sha, buf: d.buf };
    entries.push(e);
    uploads.push(e);
  }
  const keep = new Set(opts.keep || []);
  const deletedPaths = [];
  for (const p of remote.keys()) {
    if (desired.has(p) || keep.has(p)) continue;
    entries.push({ path: p, mode: "100644", type: "blob", sha: null });
    deletedPaths.push(p);
  }
  const deleted = deletedPaths.length;
  const changedPaths = uploads.map(function (e) { return e.path; });
  log("  远端 " + remote.size + " 个文件 → 本地 " + desired.size + " 个 ｜ 新增/修改 " + uploads.length +
    " ｜ 删除 " + deleted + " ｜ 不变 " + (desired.size - uploads.length));
  if (!entries.length) return { changed: false, sha: head.sha, head: head.sha, changedPaths: [], deletedPaths: [] };
  if (opts.dryRun) return { changed: true, dryRun: true, added: uploads.length, deleted: deleted, head: head.sha, changedPaths: changedPaths, deletedPaths: deletedPaths };

  const progress = loadProgress(repo);
  let done = 0;
  for (const e of uploads) {
    if (progress[e.path] === e.sha) { delete e.buf; done++; continue; }
    const r = await api("POST", "/repos/" + repo + "/git/blobs", { content: e.buf.toString("base64"), encoding: "base64" });
    e.sha = r.sha;
    delete e.buf;
    progress[e.path] = r.sha;
    saveProgress(repo, progress);
    done++;
    if (done % 20 === 0 || done === uploads.length) log("    已上传 " + done + "/" + uploads.length);
    await sleep(BLOB_DELAY);
  }
  const tree = await api("POST", "/repos/" + repo + "/git/trees", {
    base_tree: head.tree,
    tree: entries.map(function (e) { return { path: e.path, mode: e.mode, type: e.type, sha: e.sha }; })
  });
  const commit = await api("POST", "/repos/" + repo + "/git/commits", {
    message: opts.message,
    tree: tree.sha,
    parents: [head.sha]
  });
  await api("PATCH", "/repos/" + repo + "/git/refs/heads/main", { sha: commit.sha, force: false });
  clearProgress(repo);
  log("  ✔ " + repo + " main → " + commit.sha.slice(0, 7));
  return { changed: true, sha: commit.sha, head: head.sha, changedPaths: changedPaths, deletedPaths: deletedPaths };
}

/* ---------------- 线上核对 ---------------- */
async function fetchLive(p) {
  /* 线上站点偶尔网络抖动（TLS / 连接被掐），重试几次再算失败 */
  let lastErr = null;
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(LIVE + p + "?t=" + Date.now(), { headers: { "User-Agent": "miao-sync" } });
      return { status: r.status, buf: Buffer.from(await r.arrayBuffer()) };
    } catch (e) {
      lastErr = e;
      await sleep(1500 * (i + 1));
    }
  }
  throw new Error("线上请求失败（" + LIVE + p + "）：" + (lastErr && lastErr.message || ""));
}
async function pagesLatest() {
  try { return await api("GET", "/repos/" + HOST_REPO + "/pages/builds/latest"); }
  catch (e) { return null; }
}

/* 确认「线上构建的就是当前托管内容」：已经是最新就秒过；否则等它构建，必要时主动触发一次重建 */
async function ensurePagesBuilt(hostHeadSha) {
  let build = await pagesLatest();
  if (build && build.status === "built" && build.commit === hostHeadSha) {
    log("  Pages 已是最新构建（commit " + String(build.commit).slice(0, 7) + "），无需重建");
    return build;
  }
  if (build && build.status === "building") {
    log("  Pages 正在构建（commit " + String(build.commit).slice(0, 7) + "），等它完成…");
  } else {
    log("  线上构建不是当前托管内容（最新构建 commit " +
      String(build && build.commit || "?").slice(0, 7) + "，当前 " + hostHeadSha.slice(0, 7) + "）：主动请求一次 Pages 重建");
    try {
      await api("POST", "/repos/" + HOST_REPO + "/pages/builds", {});
      log("  已提交重建请求");
    } catch (e) {
      log("  触发重建失败（token 可能没有 Pages 写权限）：" + String(e.message).split("\n")[0] + "；继续等自动构建");
    }
  }
  for (let i = 0; i < 50; i++) {
    await sleep(6000);
    build = await pagesLatest();
    if (build && build.status === "built" && build.commit === hostHeadSha) {
      log("  Pages 构建完成（commit " + String(build.commit).slice(0, 7) + "）");
      return build;
    }
  }
  return build;
}
async function verifyLive(changedPaths) {
  const localSw = safeRead(path.join(FRONT, "sw.js"));
  const localVer = (/var VERSION = "([^"]+)"/.exec(localSw) || [])[1];
  const localIdx = safeRead(path.join(FRONT, "assets/data/bank/index.js"));
  const localCount = Number((/window\.MIAO_BANK = (\{.*?\});/s.exec(localIdx) || [])[1] ? JSON.parse(/window\.MIAO_BANK = (\{.*?\});/s.exec(localIdx)[1]).count : 0);
  let localShard = null;
  try { localShard = fs.readFileSync(path.join(FRONT, "assets/data/bank/shard-000.js")); } catch (e) { }
  const home = await fetchLive("/");
  const sw = await fetchLive("/sw.js");
  const idx = await fetchLive("/assets/data/bank/index.js");
  const onlineVer = (/var VERSION = "([^"]+)"/.exec(sw.buf.toString("utf8")) || [])[1];
  let onlineCount = 0;
  const m = /window\.MIAO_BANK = (\{.*?\});/s.exec(idx.buf.toString("utf8"));
  if (m) { try { onlineCount = JSON.parse(m[1]).count; } catch (e) { } }
  log("  首页 HTTP " + home.status + " ｜ sw 版本 线上 " + onlineVer + " / 本地 " + localVer +
    " ｜ 题库 线上 " + onlineCount + " / 本地 " + localCount);
  let shardOk = true;
  if (localShard) {
    const shard = await fetchLive("/assets/data/bank/shard-000.js");
    shardOk = shard.status === 200 && md5(shard.buf) === md5(localShard);
    log("  shard-000 线上 HTTP " + shard.status + " ｜ md5 " + (shardOk ? "一致" : "不一致") + "（" + md5(shard.buf).slice(0, 8) + "）");
  }
  /* 本次变更过的站点文件逐个对 md5（最多 20 个；mp4 / mp3 这类大文件只当存在，不下整包） */
  const MEDIA = /\.(mp4|webm|ogv|ogg|mp3|wav|m4a|aac|flac|zip|gz)$/i;
  const checkList = (changedPaths || []).filter(function (p) { return /^(assets\/|index\.html$|sw\.js$)/.test(p); }).slice(0, 20);
  let checkedFiles = 0, mismatch = [];
  for (const rel of checkList) {
    const localAbs = path.join(FRONT, rel);
    if (!fs.existsSync(localAbs) || MEDIA.test(rel)) continue;
    const local = fs.readFileSync(localAbs);
    const live = await fetchLive("/" + rel);
    if (live.status !== 200 || md5(live.buf) !== md5(local)) mismatch.push(rel);
    checkedFiles++;
  }
  if (checkList.length) {
    log("  本次变更的站点文件核对：" + checkedFiles + " 个" + (mismatch.length ? " ｜ 不一致 " + mismatch.slice(0, 5).join("，") : " ｜ md5 全部一致"));
  }
  const ok = home.status === 200 && onlineVer === localVer && onlineCount === localCount && shardOk && mismatch.length === 0;
  if (!ok) throw new Error("线上与本地不一致");
  log("  ✔ 线上与本地一致（" + LIVE + "/）");
}

/* ---------------- 主流程 ---------------- */
let AUTH = "";
async function main() {
  const argv = process.argv.slice(2);
  if (argv.indexOf("--help") >= 0 || argv.indexOf("-h") >= 0) { printHelp(); return; }
  const opt = {
    dryRun: argv.indexOf("--dry-run") >= 0,
    test: argv.indexOf("--test") >= 0,
    skipSource: argv.indexOf("--skip-source") >= 0,
    skipHosting: argv.indexOf("--skip-hosting") >= 0,
    verifyOnly: argv.indexOf("--verify-only") >= 0,
    message: (function () {
      const i = argv.indexOf("--message");
      return i >= 0 ? (argv[i + 1] || "") : "";
    })()
  };

  step("0/6 检查发布环境");
  log("  仓库：" + REPO);
  log("  分支：" + git(["rev-parse", "--abbrev-ref", "HEAD"]) + " ｜ HEAD：" + git(["rev-parse", "--short", "HEAD"]));
  if (opt.verifyOnly) { step("只核对线上"); await verifyLive(); return; }
  if (opt.dryRun) log("  （--dry-run：只看会改什么，不提交、不推送）");

  const secrets = cp.spawnSync("node", [path.join(REPO, "dev", "tools", "check-secrets.js")], { cwd: REPO, encoding: "utf8" });
  const secretTail = String((secrets.stdout || "").split("\n").filter(Boolean).slice(-1)[0] || "");
  log("  check-secrets：" + secretTail);
  /* check-secrets：0 = 干净，2 = 只有中危提醒（既有口径），1 = 有高危 —— 只有 1 才拦 */
  if (secrets.status === 1 || secrets.status === null) throw new Error("check-secrets 有高危项，先处理再发布");

  AUTH = findToken(argv);
  if (!AUTH && opt.dryRun) {
    step("2/6 本地提交（dry-run，只看会提交什么）");
    localCommit(opt.message || "（dry-run）", true);
    log("\n（没有 token：只看了本地，远端差异统计跳过）");
    return;
  }
  if (!AUTH) {
    throw new Error("找不到 GitHub token。三选一：\n" +
      "  ① 环境变量 GH_TOKEN=github_pat_xxx bash publish.sh\n" +
      "  ② 把 token 放进 dev/tools/.token（已在 .gitignore 里）\n" +
      "  ③ 把 token 写在仓库外《注意事项.md》里（脚本会自动找）");
  }
  if (AUTH) {
    try {
      const me = await api("GET", "/user");
      log("  GitHub：已认证 " + (me.login || "") + "（token 不会写进仓库）");
    } catch (e) { throw new Error("token 不通：" + e.message); }
  }

  if (opt.test) {
    step("1/6 跑全量回归（dev/tests/run.sh）");
    const r = cp.spawnSync("bash", [path.join(REPO, "dev", "tests", "run.sh")], { cwd: REPO, stdio: "inherit" });
    if (r.status !== 0) throw new Error("回归没通过，先修再发布");
    log("  ✔ 全量回归通过");
  } else {
    step("1/6 跳过全量回归（要跑加 --test）");
  }

  step("2/6 本地提交");
  const msg = opt.message || ("同步站点 " + new Date().toISOString().slice(0, 16).replace("T", " "));
  localCommit(msg, opt.dryRun);

  const results = { source: null, hosting: null };
  if (!opt.skipSource) {
    step("3/6 更新源仓库 " + SRC_REPO);
    results.source = await syncRepo(SRC_REPO, sourceFiles(), REPO, { message: msg, dryRun: opt.dryRun });
    if (results.source.changed && !opt.dryRun) log("  " + SRC_REPO + " 已更新");
    else if (!results.source.changed) log("  内容没变，跳过");
  } else step("3/6 跳过源仓库（--skip-source）");

  if (!opt.skipHosting) {
    step("4/6 更新网站托管 " + HOST_REPO + "（站点根 = dev/frontend）");
    results.hosting = await syncRepo(HOST_REPO, frontendFiles(), FRONT, {
      message: msg, dryRun: opt.dryRun, keep: KEEP_IN_HOST
    });
    if (!results.hosting.changed) log("  托管仓库内容已与本地 dev/frontend 完全一致（不造空提交）");
  } else step("4/6 跳过托管仓库（--skip-hosting）");

  if (opt.dryRun) { log("\n（dry-run 结束：没有提交、没有推送）"); return; }

  step("5/6 确认线上构建的就是当前托管内容");
  const hostHead = results.hosting
    ? results.hosting.sha
    : (await getHead(HOST_REPO)).sha;
  const build = await ensurePagesBuilt(hostHead);
  if (!build) throw new Error("取不到 Pages 构建状态（Pages 没开或 token 权限不足）");
  if (build.status !== "built" || build.commit !== hostHead) {
    throw new Error("线上构建还没追上当前托管内容（构建 " + build.status + " ｜ commit " +
      String(build.commit).slice(0, 7) + "，期望 " + hostHead.slice(0, 7) + "）。过几分钟再：bash publish.sh --verify-only");
  }

  step("6/6 核对线上内容");
  await verifyLive(results.hosting ? results.hosting.changedPaths : []);

  log("\n✔ 同步完成：仓库与线上托管网站都已是当前最新");
  log("  源仓库       " + (results.source
    ? (results.source.changed ? "已更新 → https://github.com/" + SRC_REPO + "/commit/" + results.source.sha : "内容已是最新（无需提交）")
    : "已跳过"));
  log("  托管仓库     " + (results.hosting
    ? (results.hosting.changed ? "已更新 → https://github.com/" + HOST_REPO + "/commit/" + results.hosting.sha : "内容与本地 dev/frontend 一致")
    : "已跳过"));
  log("  线上站点     已同步并核对通过 ｜ 构建 commit " + String(build.commit).slice(0, 7) + " ｜ " + LIVE + "/");
  log("  本地 HEAD    " + git(["rev-parse", "--short", "HEAD"]) + "（本地与线上 sha 不同但内容一致：API 发布方式决定）");
}

function printHelp() {
  log([
    "喵站 · 一键同步发布",
    "",
    "  用法：bash publish.sh [选项]",
    "",
    "  默认流程：查环境 → （可选）全量回归 → 本地 commit → 推源仓库 → 推托管仓库",
    "            → 等 GitHub Pages 构建 → 核对线上首页 / sw 版本 / 题库题数 / 分片 md5",
    "",
    "  选项：",
    "    --test              发布前多跑一遍 dev/tests/run.sh（默认跳过，约 4 分钟）",
    "    --message <文字>    自定义 commit 说明",
    "    --dry-run           只看会改什么，不提交、不推送",
    "    --skip-source       只更新网站托管仓库",
    "    --skip-hosting      只更新源仓库",
    "    --verify-only       只核对线上与本地是否一致",
    "    --token=<PAT>       直接给 token（也可用 GH_TOKEN 环境变量 / dev/tools/.token / 注意事项.md）",
    "    -h, --help          看这份说明",
    "",
    "  为什么不用 git push：本机到 github.com 的 git https 会 TLS 断连，走 GitHub Data API。",
    "  详细说明见《发布同步指南.md》。"
  ].join("\n"));
}

main().catch(function (e) {
  console.error("\n✘ 发布失败：" + (e && e.message || e));
  console.error("  修好后重跑：bash publish.sh（已传的 blob 会自动续传）");
  process.exit(1);
});
