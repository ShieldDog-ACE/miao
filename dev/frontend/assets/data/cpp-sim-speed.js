/* 喵站 · C++ 解释器速度（由 dev/tools/bench-cpp-sim.js 生成，别手改）
 * 同一份程序：10000000 次 cout << i << '\n'。本机 g++ -O2 取 3 次中位数，解释器取 2 次较快一次；倍数 = 解释器 / 本机。
 * 本机没有 g++ 时 factor 为 null，题面就不写倍数。 */
window.MIAO_CPP_SPEED = {
  "n": 10000000,
  "nativeMs": 320,
  "simMs": 4953,
  "factor": 15.5,
  "note": "同一份程序：10000000 次 cout << i << '\\n'。本机 g++ -O2 取 3 次中位数，解释器取 2 次较快一次；倍数 = 解释器 / 本机。",
  "measuredAt": "2026-12-12"
};
