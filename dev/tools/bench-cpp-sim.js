/* 喵站 · C++ 解释器 vs 本机 g++：同一段「1000 万次 cout 打印」跑一次，量出倍数
 *
 * 为什么要这个数：站点是纯前端的，C++ 由 cpp-sim.js 在浏览器里解释执行（不是真编译器）。
 * 题面上标的时间复杂度是按本机 g++ 的直觉写的，读者在页面里跑同样的算法会慢很多 ——
 * 把这个倍数摊开写在题面上，读者一眼就知道「O(n) 在页面里大约是本机的多少倍」。
 *
 * 跑法：node dev/tools/bench-cpp-sim.js [次数]
 * 产物：frontend/assets/data/cpp-sim-speed.js（window.MIAO_CPP_SPEED，进 #/exams 才拉）
 * 本机没有 g++ 时只测解释器那一半，倍数为 null（题面就不写倍数，绝不编一个数）。
 */
"use strict";

var fs = require("fs");
var os = require("os");
var path = require("path");
var cp = require("child_process");

var DEV = path.resolve(__dirname, "..");
var SIM = require(path.join(DEV, "frontend", "assets", "js", "cpp-sim.js"));
var N = Math.max(1000, Number(process.argv[2]) || 10000000);

var SRC = [
  "#include <iostream>",
  "using namespace std;",
  "int main() {",
  "    for (int i = 0; i < " + N + "; i++) {",
  "        cout << i << '\\n';",
  "    }",
  "    return 0;",
  "}"
].join("\n");

function runNative() {
  var dir = fs.mkdtempSync(path.join(os.tmpdir(), "miao-bench-"));
  var exe = path.join(dir, "bench");
  fs.writeFileSync(path.join(dir, "bench.cpp"), SRC);
  try {
    cp.execFileSync("g++", ["-O2", "-std=gnu++17", "-o", exe, path.join(dir, "bench.cpp")], { timeout: 60000 });
  } catch (e) {
    return null;
  }
  try {
    cp.execFileSync(exe, [], { stdio: ["ignore", "ignore", "ignore"], timeout: 300000 });
  } catch (e) {
    return null;
  }
  /* 单独再量 3 次取中位数：第一次带冷启动，别拿它当结论 */
  var times = [];
  for (var i = 0; i < 3; i++) {
    var t0 = process.hrtime.bigint();
    cp.execFileSync(exe, [], { stdio: ["ignore", "ignore", "ignore"], timeout: 300000 });
    times.push(Number(process.hrtime.bigint() - t0) / 1e6);
  }
  times.sort(function (a, b) { return a - b; });
  return times[1];
}

function runSim() {
  var res = SIM.run(SRC, { sinkOut: true, maxSteps: Math.max(20000000, N * 40), maxOut: 1 });
  if (res.exitCode !== 0) throw new Error("解释器没跑完：" + (res.err || "").trim());
  return null;                                     /* 用时下面用 hrtime 量，见主流程 */
}

var nativeMs = runNative();

var simTimes = [];
for (var i = 0; i < 2; i++) {
  var t0 = process.hrtime.bigint();
  runSim();
  simTimes.push(Number(process.hrtime.bigint() - t0) / 1e6);
}
simTimes.sort(function (a, b) { return a - b; });
var simMs = simTimes[0];

var factor = nativeMs ? Number((simMs / nativeMs).toFixed(1)) : null;
var out = {
  n: N,
  nativeMs: nativeMs ? Math.round(nativeMs) : null,
  simMs: Math.round(simMs),
  factor: factor,
  note: "同一份程序：" + N + " 次 cout << i << '\\n'。本机 g++ -O2 取 3 次中位数，" +
    "解释器取 2 次较快一次；倍数 = 解释器 / 本机。",
  measuredAt: new Date().toISOString().slice(0, 10)
};
var target = path.join(DEV, "frontend", "assets", "data", "cpp-sim-speed.js");
fs.writeFileSync(target, "/* 喵站 · C++ 解释器速度（由 dev/tools/bench-cpp-sim.js 生成，别手改）\n" +
  " * " + out.note + "\n" +
  " * 本机没有 g++ 时 factor 为 null，题面就不写倍数。 */\n" +
  "window.MIAO_CPP_SPEED = " + JSON.stringify(out, null, 2) + ";\n", "utf8");

console.log("跑 " + N + " 次 cout 打印：");
console.log("  本机 g++ -O2   " + (nativeMs ? Math.round(nativeMs) + " ms" : "（本机没 g++，跳过）"));
console.log("  解释器         " + Math.round(simMs) + " ms");
console.log("  倍数           " + (factor ? factor + "×" : "—"));
console.log("已写入 " + path.relative(process.cwd(), target));
