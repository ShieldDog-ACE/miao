/* 喵站 · 题库 spec · 线性动态规划 25 题
 *
 * 覆盖：爬楼梯变体 / 打家劫舍 / 最大子数组 / 最长递增子序列 / 股票买卖 /
 *       最大乘积子数组 / 解码方法 / 最小路径和（一维滚动）。
 * 出题口径见 dev/tools/bank/README.md；每题都跑 node dev/tools/bank/check.js 全绿。
 */
module.exports = {
  topic: "动态规划",
  problems: [
    /* ---------------- 爬楼梯变体 ---------------- */
    {
      id: "dl-climb-basic",
      title: "爬楼梯（一阶或两阶）",
      difficulty: "简单",
      fn: "climb_stairs_basic",
      params: [["n", "int"]],
      ret: "long long",
      cases: 32,
      intro: "你正在爬一段有 `n` 级台阶的楼梯，每一步可以向上跨 `1` 级或 `2` 级。从地面（第 0 级）出发走到第 `n` 级，返回**不同的走法数量**。走法不同指跨步的序列不同。",
      constraints: ["1 <= n <= 70", "答案在 64 位整数范围内"],
      points: ["想最后一步：要么从第 n-1 级跨 1 级上来，要么从第 n-2 级跨 2 级上来。", "于是走法数就是前两种情况之和，像斐波那契一样往后推。"],
      notes: ["只有 1 级：只能跨 1 级，1 种走法。", "有 2 级：1+1 或直接 2，共 2 种。", "有 3 级：1+1+1、1+2、2+1，共 3 种。"],
      gen: function (r, i) {
        return [r.int(1, 70)];
      },
      edges: [
        [1],
        [2],
        [3],
        [4],
        [5],
        [70]
      ],
      cpp: `long long climb_stairs_basic(int n) {
    // dp[i] 表示走到第 i 级的走法数，它由前两级转移而来
    if (n <= 2) return n;
    long long a = 1, b = 2;   // a = dp[i-2]，b = dp[i-1]
    for (int i = 3; i <= n; i++) {
        long long c = a + b;
        a = b;
        b = c;
    }
    return b;
}`,
      py: `def climb_stairs_basic(n):
    # 滚动变量：a 是走到第 i-2 级的走法，b 是第 i-1 级的走法
    if n <= 2:
        return n
    a, b = 1, 2
    for i in range(3, n + 1):
        a, b = b, a + b
    return b`,
      idea: ["设 `dp[i]` 为走到第 i 级的走法数。最后一步只能来自第 i-1 级（跨 1 级）或第 i-2 级（跨 2 级），所以 `dp[i] = dp[i-1] + dp[i-2]`。", "由于只依赖前两项，用两个滚动变量即可，空间 O(1)。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滚动递推"
    },
    {
      id: "dl-climb-k-steps",
      title: "爬楼梯与步数上限",
      difficulty: "中等",
      fn: "climb_stairs_k",
      params: [["n", "int"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "楼梯共有 `n` 级。每一步可以跨 `1` 到 `k` 级中的任意一种（不能跨 0 级，也不能一次跨超过 `k` 级）。从地面走到第 `n` 级，返回不同的走法数量。",
      constraints: ["1 <= n <= 40", "1 <= k <= 40", "答案在 64 位整数范围内"],
      points: ["最后一步可能是从第 i-1、i-2、…、i-k 级跨上来的，把这 k 种来源的走法全加起来。"],
      notes: ["只能跨 1 级，只有 1+1+1 这一种走法。", "有 2 级且最多跨 2 级：1+1 或 2，共 2 种。", "有 3 级且最多跨 2 级：1+1+1、1+2、2+1，共 3 种。"],
      gen: function (r, i) {
        return [r.int(1, 40), r.int(1, 40)];
      },
      edges: [
        [3, 1],
        [2, 2],
        [3, 2],
        [4, 2],
        [3, 3],
        [5, 1],
        [40, 40]
      ],
      cpp: `long long climb_stairs_k(int n, int k) {
    // dp[i]：走到第 i 级的走法数；可以从 i-1、i-2、…、i-k 级跨上来
    vector<long long> dp(n + 1, 0);
    dp[0] = 1;                       // 站在地面算 1 种起手式
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= k && j <= i; j++) dp[i] += dp[i - j];
    }
    return dp[n];
}`,
      py: `def climb_stairs_k(n, k):
    # dp[i] 表示走到第 i 级的走法数
    dp = [0] * (n + 1)
    dp[0] = 1
    for i in range(1, n + 1):
        for j in range(1, k + 1):
            if j > i:
                break
            dp[i] += dp[i - j]
    return dp[n]`,
      idea: ["把一阶/两阶的递推推广：`dp[i]` 等于「能从 i 一步跨上来的所有台阶」的 dp 之和，即 `dp[i-1] + … + dp[i-k]`。", "地面 `dp[0] = 1`，表示还没迈步时有一种起点状态。"],
      time: "O(n * k)",
      space: "O(n)",
      methodName: "多来源递推"
    },
    {
      id: "dl-climb-min-cost",
      title: "最小花费爬楼梯",
      difficulty: "中等",
      fn: "min_stairs_cost",
      params: [["cost", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定数组 `cost`，`cost[i]` 是踩上第 `i` 级台阶（下标从 0 开始）需要支付的钱。你可以从第 0 级或第 1 级出发，每次向上跨 1 级或 2 级，每次踩上一级台阶都要付它的钱；一旦从某一级跨到「顶部」（越过最后一级）就结束。返回走完楼梯的最小总花费。",
      constraints: ["1 <= cost.length <= 200", "0 <= cost[i] <= 1000"],
      points: ["最后一步可以从最后一级跨 1 级，也可以从倒数第二级跨 2 级，所以答案是最后两级 dp 的较小者。"],
      notes: ["[10,15,20]：从下标 1 的台阶出发（付 15），再跨 2 级直接到顶部，共 15。", "[1,2]：从下标 0 出发付 1，再跨 2 级到顶部，共 1。", "[7]：只有一级，付 7 就到顶部。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, 0, 1000)];
        if (mode === 1) return [r.arr(n, 0, 5)];
        if (mode === 2) {
          const v = r.arr(n, 0, 1000);
          v[r.int(0, n - 1)] = 1000;
          return [v];
        }
        return [r.arr(n, 0, 1)];
      },
      edges: [
        [[10, 15, 20]],
        [[1, 2]],
        [[7]],
        [[0, 0, 0]],
        [[1, 100, 1, 1, 1, 100, 1, 1, 100, 1]],
        [[1000, 0, 1000]]
      ],
      cpp: `int min_stairs_cost(vector<int>& cost) {
    // dp[i]：踩上第 i 级并支付它之后的最小总花费
    int n = (int)cost.size();
    if (n == 1) return cost[0];
    int a = cost[0], b = cost[1];       // a = dp[i-2]，b = dp[i-1]
    for (int i = 2; i < n; i++) {
        int c = cost[i] + (a < b ? a : b);
        a = b;
        b = c;
    }
    return a < b ? a : b;               // 从最后两级之一直接跨到顶部
}`,
      py: `def min_stairs_cost(cost):
    # dp[i] 是踩上第 i 级后的最小花费
    n = len(cost)
    if n == 1:
        return cost[0]
    a, b = cost[0], cost[1]
    for i in range(2, n):
        a, b = b, cost[i] + min(a, b)
    return min(a, b)`,
      idea: ["状态定义成「踩上第 i 级台阶并付完钱」时的最小花费，则 `dp[i] = cost[i] + min(dp[i-1], dp[i-2])`。", "终点是顶部，可以从最后一级跨 1 级或从倒数第二级跨 2 级到，所以取最后两个 dp 的较小值。", "用两个滚动变量保存 dp[i-2]、dp[i-1]。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滚动递推"
    },
    {
      id: "dl-climb-broken",
      title: "绕开损坏台阶的爬楼梯",
      difficulty: "中等",
      fn: "climb_stairs_broken",
      params: [["n", "int"], ["broken", "bool[]"]],
      ret: "long long",
      cases: 32,
      intro: "楼梯有 `n` 级台阶，编号 1 到 `n`。布尔数组 `broken` 长度为 `n`，`broken[i] = true` 表示第 `i+1` 级台阶损坏、不能踩。每一步可以跨 1 级或 2 级，从地面（第 0 级，永远可站）出发到第 `n` 级，返回走法数量；若无法到达返回 `0`。",
      constraints: ["1 <= n <= 60", "broken.length == n", "答案在 64 位整数范围内"],
      points: ["损坏台阶的 dp 值直接置 0，阻挡所有经过它的路径。"],
      notes: ["三级都完好：1+1+1、1+2、2+1，共 3 种。", "第 1 级坏了：只能从地面直接跨 2 级到第 2 级，共 1 种。", "第 1 级就坏了，无路可走，返回 0。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const broken = [];
        for (let k = 0; k < n; k++) broken.push(r.next() < 0.25);
        return [n, broken];
      },
      edges: [
        [3, [false, false, false]],
        [2, [true, false]],
        [1, [true]],
        [1, [false]],
        [4, [false, true, false, false]],
        [5, [true, false, true, false, true]]
      ],
      cpp: `long long climb_stairs_broken(int n, vector<bool>& broken) {
    // dp[i]：走到第 i 级的走法数；损坏台阶的 dp 直接清零
    vector<long long> dp(n + 1, 0);
    dp[0] = 1;
    for (int i = 1; i <= n; i++) {
        if (broken[i - 1]) { dp[i] = 0; continue; }
        long long ways = dp[i - 1];
        if (i >= 2) ways += dp[i - 2];
        dp[i] = ways;
    }
    return dp[n];
}`,
      py: `def climb_stairs_broken(n, broken):
    # dp[i] 表示走到第 i 级的走法数
    dp = [0] * (n + 1)
    dp[0] = 1
    for i in range(1, n + 1):
        if broken[i - 1]:
            dp[i] = 0
            continue
        dp[i] = dp[i - 1]
        if i >= 2:
            dp[i] += dp[i - 2]
    return dp[n]`,
      idea: ["还是 `dp[i] = dp[i-1] + dp[i-2]`，只是遇到损坏台阶时把 `dp[i]` 强制置 0。", "置 0 相当于切断所有经过这级台阶的路径，后面的递推自然只会算到合法走法。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "带阻断的递推"
    },

    /* ---------------- 打家劫舍 ---------------- */
    {
      id: "dl-rob-line",
      title: "打家劫舍（线性街区）",
      difficulty: "简单",
      fn: "rob_line",
      params: [["values", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "一条街上有 `n` 间房排成一排，第 `i` 间房里有 `values[i]` 元现金。你不能同时偷相邻的两间房（会触发警报）。请返回一夜最多能偷到的金额。",
      constraints: ["1 <= values.length <= 200", "0 <= values[i] <= 10000"],
      notes: ["偷第 1、3 间：1 + 3 = 4。", "偷第 1、3、5 间：2 + 9 + 1 = 12。", "只有一间房，直接偷，得 5。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, 0, 10000)];
        if (mode === 1) return [r.arr(n, 0, 100)];
        if (mode === 2) return [r.arr(n, 0, 3)];
        return [r.arr(n, 0, 1)];
      },
      edges: [
        [[1, 2, 3, 1]],
        [[2, 7, 9, 3, 1]],
        [[5]],
        [[2, 2]],
        [[0, 0, 0]],
        [[10000, 10000, 10000]]
      ],
      cpp: `int rob_line(vector<int>& values) {
    // prev2 = dp[i-2]，prev1 = dp[i-1]；对第 i 间房只有「偷」和「不偷」两种选择
    int prev2 = 0, prev1 = 0;
    for (int v : values) {
        int take = prev2 + v;       // 偷这间：上一间不能偷
        int cur = prev1 > take ? prev1 : take;   // 不偷这间：继承上一间的最优
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}`,
      py: `def rob_line(values):
    # prev2 是偷到上上间的最优，prev1 是偷到上一间的最优
    prev2 = 0
    prev1 = 0
    for v in values:
        take = prev2 + v             # 偷这间时上一间不能偷
        if prev1 > take:
            cur = prev1
        else:
            cur = take
        prev2 = prev1
        prev1 = cur
    return prev1`,
      idea: ["设 `dp[i]` 为只考虑前 i 间房时的最大收益。第 i 间房有两种选择：偷它（`dp[i-2] + values[i]`），或者不偷它（`dp[i-1]`），取较大者。", "只用到前两个状态，两个变量滚动即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滚动递推"
    },
    {
      id: "dl-rob-ring",
      title: "打家劫舍（环形街区）",
      difficulty: "中等",
      fn: "rob_ring",
      params: [["values", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "街上的 `n` 间房**围成一圈**（第一间和最后一间也算相邻）。第 `i` 间房里有 `values[i]` 元现金，不能同时偷相邻的两间。返回一夜最多能偷到的金额。",
      constraints: ["1 <= values.length <= 200", "0 <= values[i] <= 10000"],
      points: ["环形的情况可以拆成两种：不偷最后一间，或者不偷第一间，各自退化成线性问题。"],
      notes: ["1、2、3、1 围成一圈：只能偷第 1、3 间，得 4。", "2、3、2 里偷中间那间最多，得 3。", "只有一间房，没有相邻问题，得 5。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, 0, 10000)];
        if (mode === 1) return [r.arr(n, 0, 100)];
        if (mode === 2) return [r.arr(n, 0, 3)];
        return [r.arr(n, 0, 1)];
      },
      edges: [
        [[1, 2, 3, 1]],
        [[2, 3, 2]],
        [[5]],
        [[2, 2]],
        [[1, 2, 3]],
        [[0]]
      ],
      cpp: `int rob_ring(vector<int>& values) {
    int n = (int)values.size();
    if (n == 1) return values[0];
    // 情况一：一定不偷最后一间，只在前 n-1 间里做线性打家劫舍
    int prev2 = 0, prev1 = 0;
    for (int i = 0; i <= n - 2; i++) {
        int take = prev2 + values[i];
        int cur = prev1 > take ? prev1 : take;
        prev2 = prev1;
        prev1 = cur;
    }
    int best1 = prev1;
    // 情况二：一定不偷第一间，只在后 n-1 间里做线性打家劫舍
    prev2 = 0;
    prev1 = 0;
    for (int i = 1; i <= n - 1; i++) {
        int take = prev2 + values[i];
        int cur = prev1 > take ? prev1 : take;
        prev2 = prev1;
        prev1 = cur;
    }
    int best2 = prev1;
    return best1 > best2 ? best1 : best2;
}`,
      py: `def rob_range_linear(v, l, r):
    # 在 [l, r] 区间上做线性打家劫舍
    prev2 = 0
    prev1 = 0
    for i in range(l, r + 1):
        take = prev2 + v[i]
        prev2 = prev1
        if prev1 > take:
            prev1 = prev1
        else:
            prev1 = take
    return prev1


def rob_ring(values):
    n = len(values)
    if n == 1:
        return values[0]
    return max(rob_range_linear(values, 0, n - 2),
               rob_range_linear(values, 1, n - 1))`,
      idea: ["环形下第一间和最后一间不能同时偷。于是分两种情况讨论：一定不偷最后一间（只看前 n-1 间）、一定不偷第一间（只看后 n-1 间）。", "两种情况都退化成线性打家劫舍，取较大值即可；只有一间房时特判。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "环形拆线性"
    },
    {
      id: "dl-rob-exact-k",
      title: "恰好偷 k 间的打家劫舍",
      difficulty: "困难",
      fn: "rob_exact_k",
      params: [["values", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "一条街上有 `n` 间房，第 `i` 间有 `values[i]` 元，不能偷相邻的两间。这次要求**恰好偷 `k` 间房**，返回能偷到的最大金额；如果不存在合法的偷法，返回 `-1`。",
      constraints: ["1 <= values.length <= 100", "0 <= values[i] <= 10000", "0 <= k <= 100"],
      points: ["状态要多一维：不仅要知道考虑到哪间房，还要知道已经偷了几间。"],
      notes: ["恰好偷 2 间：偷第 1、3 间得 1 + 3 = 4。", "恰好偷 2 间：偷第 1、3 间得 2 + 9 = 11。", "只有一间房却要偷 2 间，不可能，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const values = r.arr(n, 0, 10000);
        let k;
        if (i % 3 === 0) k = r.int(0, Math.floor((n + 1) / 2));
        else k = r.int(0, 80);
        return [values, k];
      },
      edges: [
        [[1, 2, 3, 1], 2],
        [[2, 7, 9, 3, 1], 2],
        [[5], 2],
        [[5], 1],
        [[1, 2, 3], 2],
        [[1, 2, 3], 0],
        [[0, 0, 0, 0], 2]
      ],
      cpp: `int rob_exact_k(vector<int>& values, int k) {
    int n = (int)values.size();
    // dp[i][j] 用一维数组摊平：下标 i*(k+1)+j，表示前 i 间房恰好偷 j 间的最大金额，-1 表示做不到
    vector<int> dp((n + 1) * (k + 1), -1);
    for (int i = 0; i <= n; i++) dp[i * (k + 1)] = 0;   // 偷 0 间的收益是 0
    for (int i = 1; i <= n; i++) {
        int base = i * (k + 1);
        int prevRow = (i - 1) * (k + 1);
        for (int j = 1; j <= k; j++) {
            int best = dp[prevRow + j];                 // 不偷第 i 间
            int cand = -1;
            if (i == 1) {
                if (j == 1) cand = values[0];           // 只有一间房时，偷它本身就是 1 间
            } else {
                int from = dp[(i - 2) * (k + 1) + j - 1];
                if (from >= 0) cand = from + values[i - 1];   // 偷第 i 间
            }
            if (cand > best) best = cand;
            dp[base + j] = best;
        }
    }
    return dp[n * (k + 1) + k];
}`,
      py: `def rob_exact_k(values, k):
    n = len(values)
    # dp[i][j]：前 i 间房里恰好偷 j 间的最大金额，-1 表示做不到
    dp = [[-1] * (k + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        dp[i][0] = 0
    for i in range(1, n + 1):
        for j in range(1, k + 1):
            best = dp[i - 1][j]                  # 不偷第 i 间
            if i == 1:
                if j == 1:
                    best = max(best, values[0])
            elif dp[i - 2][j - 1] >= 0:
                cand = dp[i - 2][j - 1] + values[i - 1]   # 偷第 i 间
                if cand > best:
                    best = cand
            dp[i][j] = best
    return dp[n][k]`,
      idea: ["在线性打家劫舍的基础上加一维：`dp[i][j]` 表示只考虑前 i 间房、恰好偷 j 间时的最大金额，不可行记为 -1。", "转移：`dp[i][j] = max(dp[i-1][j], dp[i-2][j-1] + values[i-1])`，即「不偷第 i 间」或「偷第 i 间」。", "答案是 `dp[n][k]`；当 k 超过最多能偷的间数（ceil(n/2)）时它自然还是 -1。"],
      time: "O(n * k)",
      space: "O(n * k)",
      methodName: "二维状态"
    },

    /* ---------------- 最大子数组 ---------------- */
    {
      id: "dl-max-subarray",
      title: "最大子数组和",
      difficulty: "简单",
      fn: "max_subarray_sum",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非空**整数数组 `nums`，找出和最大的**非空连续子数组**，返回这个最大和。",
      constraints: ["1 <= nums.length <= 200", "-10000 <= nums[i] <= 10000"],
      notes: ["从下标 3 的 4 取到下标 6 的 1，和是 6。", "只有一个元素，最大和就是它自己。", "全是负数时，只能取一个元素，最大是 -1。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 5;
        if (mode === 0) return [r.arr(n, -10000, 10000)];
        if (mode === 1) return [r.arr(n, -100, 100)];
        if (mode === 2) return [r.arr(n, -10000, -1)];
        if (mode === 3) return [r.arr(n, 1, 10000)];
        return [r.arr(n, 0, 5)];
      },
      edges: [
        [[-2, 1, -3, 4, -1, 2, 1, -5, 4]],
        [[1]],
        [[-1]],
        [[-5, -1, -3]],
        [[0, 0, 0]],
        [[10000, 10000, 10000]]
      ],
      cpp: `int max_subarray_sum(vector<int>& nums) {
    // cur 是「必须以当前位置结尾」的最大和，best 是全局最大和
    int cur = nums[0], best = nums[0];
    for (int i = 1; i < (int)nums.size(); i++) {
        if (cur < 0) cur = nums[i];            // 前面的和是负的，不如从当前元素重新开始
        else cur += nums[i];
        if (cur > best) best = cur;
    }
    return best;
}`,
      py: `def max_subarray_sum(nums):
    # cur：以当前位置结尾的最大子数组和；best：全局最大
    cur = best = nums[0]
    for i in range(1, len(nums)):
        if cur < 0:
            cur = nums[i]
        else:
            cur += nums[i]
        if cur > best:
            best = cur
    return best`,
      idea: ["用 `cur` 记录「以第 i 个元素结尾」的最大子数组和。如果 `cur < 0`，那么把它接上后面的元素只会更亏，不如从当前元素重新开始。", "每一步都拿 `cur` 更新全局最优 `best`，遍历一次即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "Kadane 一次遍历"
    },
    {
      id: "dl-max-subarray-range",
      title: "最大子数组和的下标区间",
      difficulty: "中等",
      fn: "max_subarray_range",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个非空整数数组 `nums`，找出和最大的非空连续子数组，返回它的左右端点下标 `[l, r]`（下标从 0 开始，答案保证 `l <= r`）。如果有多个子数组和相同：先取**长度最短**的，长度也相同再取**起点最小**的。",
      constraints: ["1 <= nums.length <= 200", "-10000 <= nums[i] <= 10000"],
      points: ["用一个额外的变量记住「以当前位置结尾的最大子数组」的起点，就能同时算出区间。"],
      notes: ["下标 3~6 的子数组 [4,-1,2,1] 和为 6，是最大且最短的。", "只有一个元素，区间就是 [0,0]。", "三个 -1 里每个单元素都是 -1，最短且起点最小的是 [0,0]。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 5;
        if (mode === 0) return [r.arr(n, -10000, 10000)];
        if (mode === 1) return [r.arr(n, -100, 100)];
        if (mode === 2) return [r.arr(n, -10000, -1)];
        if (mode === 3) return [r.arr(n, 1, 10000)];
        return [r.arr(n, -2, 2)];
      },
      edges: [
        [[-2, 1, -3, 4, -1, 2, 1, -5, 4]],
        [[1]],
        [[-1, -1, -1]],
        [[1, -1, 1]],
        [[2, 2, 2]],
        [[-5]]
      ],
      cpp: `vector<int> max_subarray_range(vector<int>& nums) {
    // curSum/curL：以当前位置结尾的最大子数组和及其起点
    int bestSum = nums[0], bestL = 0, bestR = 0;
    int curSum = nums[0], curL = 0;
    for (int i = 1; i < (int)nums.size(); i++) {
        if (curSum < 0) { curSum = nums[i]; curL = i; }
        else curSum += nums[i];
        int len = i - curL + 1;
        int bestLen = bestR - bestL + 1;
        bool better = curSum > bestSum;
        if (curSum == bestSum && len < bestLen) better = true;
        if (curSum == bestSum && len == bestLen && curL < bestL) better = true;
        if (better) { bestSum = curSum; bestL = curL; bestR = i; }
    }
    vector<int> ans;
    ans.push_back(bestL);
    ans.push_back(bestR);
    return ans;
}`,
      py: `def max_subarray_range(nums):
    # cur_sum / cur_l：以当前位置结尾的最大子数组和及其左端点
    best_sum, best_l, best_r = nums[0], 0, 0
    cur_sum, cur_l = nums[0], 0
    for i in range(1, len(nums)):
        if cur_sum < 0:
            cur_sum = nums[i]
            cur_l = i
        else:
            cur_sum += nums[i]
        length = i - cur_l + 1
        best_len = best_r - best_l + 1
        better = cur_sum > best_sum
        if cur_sum == best_sum and length < best_len:
            better = True
        if cur_sum == best_sum and length == best_len and cur_l < best_l:
            better = True
        if better:
            best_sum, best_l, best_r = cur_sum, cur_l, i
    return [best_l, best_r]`,
      idea: ["沿用 Kadane 的思路，同时维护以当前位置结尾的最大子数组的起点 `curL`。", "更新全局答案时先比和，和相等再比长度，最后比起点，保证题目要求的最短且最左。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "Kadane 带端点"
    },
    {
      id: "dl-max-subarray-circular",
      title: "环形街区最大子数组和",
      difficulty: "中等",
      fn: "max_subarray_circular",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "把数组 `nums` 首尾相接看成环。请在环上选出一段**非空**连续的元素（长度不超过 `n`），使它们的和最大，返回这个最大和。",
      constraints: ["1 <= nums.length <= 200", "-10000 <= nums[i] <= 10000"],
      points: ["跨越首尾的方案等于「总和减去中间一段最小子数组和」，但全为负数时不能用这个思路。"],
      notes: ["1、-2、3、-2 里选 [3] 最大，和为 3。", "5、-3、5 首尾相连，可以同时取两个 5，和为 10。", "全是负数时只能选一个元素，最大是 -2。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 5;
        if (mode === 0) return [r.arr(n, -10000, 10000)];
        if (mode === 1) return [r.arr(n, -100, 100)];
        if (mode === 2) return [r.arr(n, -10000, -1)];
        if (mode === 3) return [r.arr(n, 1, 10000)];
        return [r.arr(n, -5, 5)];
      },
      edges: [
        [[1, -2, 3, -2]],
        [[5, -3, 5]],
        [[-3, -2, -3]],
        [[1]],
        [[2, -1, 2]],
        [[0, 0]]
      ],
      cpp: `int max_subarray_circular(vector<int>& nums) {
    // 两种可能：不跨越首尾（普通最大子数组），或跨越首尾（总和 - 中间最小子数组）
    int n = (int)nums.size();
    int total = 0;
    int maxCur = nums[0], maxBest = nums[0];
    int minCur = nums[0], minBest = nums[0];
    for (int i = 0; i < n; i++) {
        if (i > 0) {
            if (maxCur < 0) maxCur = nums[i]; else maxCur += nums[i];
            if (maxCur > maxBest) maxBest = maxCur;
            if (minCur > 0) minCur = nums[i]; else minCur += nums[i];
            if (minCur < minBest) minBest = minCur;
        }
        total += nums[i];
    }
    if (maxBest < 0) return maxBest;         // 全为负：环上只能选单个元素
    int wrap = total - minBest;              // 去掉中间最小的一段
    return maxBest > wrap ? maxBest : wrap;
}`,
      py: `def max_subarray_circular(nums):
    # 不跨越首尾：普通最大子数组；跨越首尾：总和 - 中间最小子数组
    n = len(nums)
    total = 0
    max_cur = max_best = nums[0]
    min_cur = min_best = nums[0]
    for i in range(n):
        if i > 0:
            if max_cur < 0:
                max_cur = nums[i]
            else:
                max_cur += nums[i]
            if max_cur > max_best:
                max_best = max_cur
            if min_cur > 0:
                min_cur = nums[i]
            else:
                min_cur += nums[i]
            if min_cur < min_best:
                min_best = min_cur
        total += nums[i]
    if max_best < 0:
        return max_best
    wrap = total - min_best
    return max_best if max_best > wrap else wrap`,
      idea: ["环上的最优子数组分两类：不跨过首尾的，用普通 Kadane 求；跨过首尾的，等价于「总和减去中间一段最小子数组」，用最小 Kadane 求。", "如果最大子数组本身就是负数，说明数组全为负，此时只能取单个元素，直接返回最大元素。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "正反 Kadane"
    },

    /* ---------------- 最长递增子序列 ---------------- */
    {
      id: "dl-lis-length",
      title: "最长严格递增子序列长度",
      difficulty: "中等",
      fn: "lis_length",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，求**最长严格递增子序列**的长度。子序列由原数组删掉若干元素得到，不要求连续；严格递增指数列中后一个数必须大于前一个数。",
      constraints: ["1 <= nums.length <= 60", "-10000 <= nums[i] <= 10000"],
      notes: ["可以取 2、3、7、101 或 2、3、7、18，长度都是 4。", "只有一个元素，长度是 1。", "三个 2 相同，严格递增子序列最长只有 1。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, -10000, 10000)];
        if (mode === 1) return [r.arr(n, 0, 5)];
        if (mode === 2) {
          const v = r.arr(n, -50, 50);
          v.sort(function (a, b) { return a - b; });
          return [v];
        }
        const w = r.arr(n, -50, 50);
        w.sort(function (a, b) { return b - a; });
        return [w];
      },
      edges: [
        [[10, 9, 2, 5, 3, 7, 101, 18]],
        [[1]],
        [[2, 2, 2]],
        [[1, 2, 3, 4]],
        [[4, 3, 2, 1]],
        [[-1, -2, -3]]
      ],
      cpp: `int lis_length(vector<int>& nums) {
    // dp[i]：以第 i 个元素结尾的最长严格递增子序列长度
    int n = (int)nums.size();
    vector<int> dp(n, 1);
    int best = 1;
    for (int i = 1; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) dp[i] = dp[j] + 1;
        }
        if (dp[i] > best) best = dp[i];
    }
    return best;
}`,
      py: `def lis_length(nums):
    # dp[i] 表示以第 i 个元素结尾的最长严格递增子序列长度
    n = len(nums)
    dp = [1] * n
    best = 1
    for i in range(1, n):
        for j in range(i):
            if nums[j] < nums[i] and dp[j] + 1 > dp[i]:
                dp[i] = dp[j] + 1
        if dp[i] > best:
            best = dp[i]
    return best`,
      idea: ["设 `dp[i]` 为以 `nums[i]` 结尾的最长严格递增子序列长度，初始为 1（只有自己）。", "枚举前面所有比它小的元素 j：`dp[i] = max(dp[j] + 1)`。答案取所有 dp 的最大值。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "动态规划"
    },
    {
      id: "dl-lis-max-sum",
      title: "和最大的递增子序列",
      difficulty: "中等",
      fn: "lis_max_sum",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，在所有**非空严格递增子序列**中，找出元素之和最大的那个，返回这个最大和。子序列不要求连续。",
      constraints: ["1 <= nums.length <= 60", "-1000 <= nums[i] <= 1000"],
      notes: ["取 1、2、3、4，和是 10。", "只有一个元素，答案就是它。", "全是负数时只能取一个元素，最大是 -1。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const mode = i % 3;
        if (mode === 0) return [r.arr(n, -1000, 1000)];
        if (mode === 1) return [r.arr(n, 1, 10000)];
        return [r.arr(n, -1000, -1)];
      },
      edges: [
        [[1, 2, 3, 4]],
        [[5]],
        [[-1, -2, -3]],
        [[3, 1, 2]],
        [[-5, 10, -3, 4]],
        [[0]]
      ],
      cpp: `int lis_max_sum(vector<int>& nums) {
    // dp[i]：以第 i 个元素结尾的严格递增子序列的最大和
    int n = (int)nums.size();
    vector<int> dp(n, 0);
    int best = nums[0];
    for (int i = 0; i < n; i++) {
        int prevBest = 0;                  // 接不上任何前驱时只能从自己开始
        for (int j = 0; j < i; j++) {
            if (nums[j] < nums[i] && dp[j] > prevBest) prevBest = dp[j];
        }
        dp[i] = prevBest + nums[i];
        if (dp[i] > best) best = dp[i];
    }
    return best;
}`,
      py: `def lis_max_sum(nums):
    # dp[i] 表示以第 i 个元素结尾的递增子序列最大和
    n = len(nums)
    dp = [0] * n
    best = nums[0]
    for i in range(n):
        prev_best = 0
        for j in range(i):
            if nums[j] < nums[i] and dp[j] > prev_best:
                prev_best = dp[j]
        dp[i] = prev_best + nums[i]
        if dp[i] > best:
            best = dp[i]
    return best`,
      idea: ["和最长递增子序列形状相同，只是把「长度 +1」换成「把当前元素加进去」。", "`dp[i] = nums[i] + max(0, max(dp[j]))`，其中 j 遍历所有 `nums[j] < nums[i]` 的前驱；`max(0, …)` 表示接不上前驱时只取自己。", "答案是所有 `dp[i]` 的最大值。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "动态规划"
    },
    {
      id: "dl-lis-pairs",
      title: "最长数对链",
      difficulty: "中等",
      fn: "longest_pair_chain",
      params: [["pairs", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定若干个整数数对 `pairs[k] = [a, b]`（保证 `a < b`）。如果前一个数对的 `b` 小于后一个数对的 `a`，它们就能首尾相接成一条链。数对的顺序可以任意重排，请选出最多的数对连成一条链，返回链的长度。",
      constraints: ["1 <= pairs.length <= 60", "-10000 <= a < b <= 10000"],
      points: ["和「区间调度」一样：按右端点从小到大贪心，能接上就接。"],
      notes: ["只能接成 [1,2] 到 [3,4]，链长 2。", "排序后是 [1,2] 到 [4,5] 到 [7,8]，链长 3。", "只有一个数对，链长 1。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const out = [];
        for (let k = 0; k < n; k++) {
          const a = r.int(-10000, 9999);
          out.push([a, r.int(a + 1, 10000)]);
        }
        return [out];
      },
      edges: [
        [[[1, 2], [2, 3], [3, 4]]],
        [[[1, 2], [7, 8], [4, 5]]],
        [[[5, 6]]],
        [[[1, 10], [2, 3], [4, 5]]],
        [[[-5, -1], [0, 3]]],
        [[[1, 2], [2, 3], [3, 4], [4, 5]]]
      ],
      cpp: `int longest_pair_chain(vector<vector<int>>& pairs) {
    // 先按右端点升序做插入排序，再贪心：右端点最小的先选，能接上就接
    int n = (int)pairs.size();
    vector<vector<int>> arr = pairs;
    for (int i = 1; i < n; i++) {
        vector<int> key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j][1] > key[1]) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
    int lastEnd = -1000000000;
    int cnt = 0;
    for (int i = 0; i < n; i++) {
        if (arr[i][0] > lastEnd) {
            cnt++;
            lastEnd = arr[i][1];
        }
    }
    return cnt;
}`,
      py: `def longest_pair_chain(pairs):
    # 按右端点做插入排序，然后贪心：右端点最小的先选
    arr = [list(p) for p in pairs]
    n = len(arr)
    for i in range(1, n):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j][1] > key[1]:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    cnt = 0
    last_end = -1000000000
    for i in range(n):
        p = arr[i]
        if p[0] > last_end:
            cnt += 1
            last_end = p[1]
    return cnt`,
      idea: ["每个数对可以看成一个区间 `[a, b]`，要求下一个区间的起点严格大于上一个的终点，这正是「最多不重叠区间」问题。", "把所有数对按右端点升序排序，然后从左到右扫：只要当前数对的左端点大于上一个选中数对的右端点，就选它。", "右端点越小的数对给后面留的空间越大，所以这个贪心是最优的。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "排序 + 贪心"
    },

    /* ---------------- 股票买卖 ---------------- */
    {
      id: "dl-stock-once",
      title: "股票买卖的最佳时机（一次交易）",
      difficulty: "简单",
      fn: "max_profit_once",
      params: [["prices", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个数组 `prices`，`prices[i]` 是某支股票第 `i` 天的价格。你只能先买入一次、再卖出一次，且卖出必须在买入之后（也可以选择不交易）。返回能获得的最大利润；不能盈利就返回 `0`。",
      constraints: ["1 <= prices.length <= 200", "1 <= prices[i] <= 10000"],
      notes: ["第 2 天以 1 买入、第 5 天以 6 卖出，赚 5。", "价格一路下跌，不交易，利润 0。", "只有两天：1 买、2 卖，赚 1。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, 1, 10000)];
        if (mode === 1) return [r.arr(n, 1, 20)];
        if (mode === 2) {
          const v = r.arr(n, 1, 10000);
          v.sort(function (a, b) { return a - b; });
          return [v];
        }
        const w = r.arr(n, 1, 10000);
        w.sort(function (a, b) { return b - a; });
        return [w];
      },
      edges: [
        [[7, 1, 5, 3, 6, 4]],
        [[7, 6, 4, 3, 1]],
        [[1, 2]],
        [[3]],
        [[2, 1, 2]],
        [[1, 2, 3, 4, 5]]
      ],
      cpp: `int max_profit_once(vector<int>& prices) {
    // 边扫边维护「到目前为止的最低买入价」
    int minPrice = prices[0];
    int best = 0;
    for (int i = 1; i < (int)prices.size(); i++) {
        int profit = prices[i] - minPrice;
        if (profit > best) best = profit;
        if (prices[i] < minPrice) minPrice = prices[i];
    }
    return best;
}`,
      py: `def max_profit_once(prices):
    # 一边扫一边记住到目前为止的最低价
    min_price = prices[0]
    best = 0
    for i in range(1, len(prices)):
        profit = prices[i] - min_price
        if profit > best:
            best = profit
        if prices[i] < min_price:
            min_price = prices[i]
    return best`,
      idea: ["枚举「卖出日」，则最佳买入价就是卖出日之前的最低价。", "一次遍历同时维护历史最低价和当前最大利润，利润为负时保持 0（代表不交易）。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "dl-stock-unlimited",
      title: "股票买卖（不限交易次数）",
      difficulty: "中等",
      fn: "max_profit_unlimited",
      params: [["prices", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定每天股价 `prices`，你可以进行任意多次交易，但同一时刻最多持有一股（必须先卖出再买入，可以在同一天卖出后立刻买入）。返回能获得的最大总利润。",
      constraints: ["1 <= prices.length <= 200", "1 <= prices[i] <= 10000"],
      notes: ["1 买 5 卖赚 4，3 买 6 卖赚 3，共 7。", "价格一直涨，全程持有，赚 4。", "价格一路跌，不交易，赚 0。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, 1, 10000)];
        if (mode === 1) return [r.arr(n, 1, 10)];
        if (mode === 2) {
          const v = r.arr(n, 1, 10000);
          v.sort(function (a, b) { return a - b; });
          return [v];
        }
        return [r.arr(n, 1, 100)];
      },
      edges: [
        [[7, 1, 5, 3, 6, 4]],
        [[1, 2, 3, 4, 5]],
        [[7, 6, 4, 3, 1]],
        [[1]],
        [[2, 1, 2, 0, 1]],
        [[1, 1, 1]]
      ],
      cpp: `int max_profit_unlimited(vector<int>& prices) {
    // 不限次数时，任何一次「今天比昨天贵」的上涨都能吃到
    int total = 0;
    for (int i = 1; i < (int)prices.size(); i++) {
        if (prices[i] > prices[i - 1]) total += prices[i] - prices[i - 1];
    }
    return total;
}`,
      py: `def max_profit_unlimited(prices):
    # 把所有「相邻两天的上涨」都吃掉就是最优
    total = 0
    for i in range(1, len(prices)):
        if prices[i] > prices[i - 1]:
            total += prices[i] - prices[i - 1]
    return total`,
      idea: ["不限交易次数时，最优策略是「每一段上涨都完整吃到」：只要明天比今天贵，就今天买明天卖。", "把所有正的相邻差价累加即可，等价于把所有上升段的利润加起来。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "累加上涨段"
    },
    {
      id: "dl-stock-two-trades",
      title: "股票买卖（最多两笔交易）",
      difficulty: "困难",
      fn: "max_profit_two",
      params: [["prices", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定每天股价 `prices`，你最多可以完成**两笔**交易（买一次卖一次算一笔，卖出之后才能再买），两笔交易不能重叠。也可以只做一笔或不做。返回最大总利润。",
      constraints: ["1 <= prices.length <= 200", "1 <= prices[i] <= 10000"],
      points: ["试试预处理两个数组：从左往右的一笔最优、从右往左的一笔最优，然后在分割点处拼起来。"],
      notes: ["第一笔 3 买 5 卖赚 2，第二笔 0 买 4 卖赚 4，共 6。", "只做一笔：1 买 5 卖，赚 4。", "价格一路跌，不交易，赚 0。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, 1, 10000)];
        if (mode === 1) return [r.arr(n, 1, 20)];
        if (mode === 2) {
          const v = r.arr(n, 1, 10000);
          v.sort(function (a, b) { return a - b; });
          return [v];
        }
        return [r.arr(n, 1, 100)];
      },
      edges: [
        [[3, 3, 5, 0, 0, 3, 1, 4]],
        [[1, 2, 3, 4, 5]],
        [[7, 6, 4, 3, 1]],
        [[1]],
        [[2, 4, 1]],
        [[6, 1, 3, 2, 4, 7]]
      ],
      cpp: `int max_profit_two(vector<int>& prices) {
    int n = (int)prices.size();
    // left[i]：前 i 天里完成一笔交易的最大利润
    vector<int> left(n, 0);
    int minPrice = prices[0];
    for (int i = 1; i < n; i++) {
        if (prices[i] < minPrice) minPrice = prices[i];
        int gain = prices[i] - minPrice;
        left[i] = left[i - 1];
        if (gain > left[i]) left[i] = gain;
    }
    // right[i]：第 i 天之后完成一笔交易的最大利润
    vector<int> right(n, 0);
    int maxPrice = prices[n - 1];
    for (int i = n - 2; i >= 0; i--) {
        if (prices[i] > maxPrice) maxPrice = prices[i];
        int gain = maxPrice - prices[i];
        right[i] = right[i + 1];
        if (gain > right[i]) right[i] = gain;
    }
    int best = 0;
    for (int i = 0; i < n; i++) {
        int total = left[i];
        if (i + 1 < n) total += right[i + 1];
        if (total > best) best = total;
    }
    return best;
}`,
      py: `def max_profit_two(prices):
    n = len(prices)
    # left[i]：前 i 天里做一笔交易的最大利润
    left = [0] * n
    min_price = prices[0]
    for i in range(1, n):
        if prices[i] < min_price:
            min_price = prices[i]
        gain = prices[i] - min_price
        left[i] = left[i - 1]
        if gain > left[i]:
            left[i] = gain
    # right[i]：第 i 天之后做一笔交易的最大利润
    right = [0] * n
    max_price = prices[n - 1]
    for i in range(n - 2, -1, -1):
        if prices[i] > max_price:
            max_price = prices[i]
        gain = max_price - prices[i]
        right[i] = right[i + 1]
        if gain > right[i]:
            right[i] = gain
    best = 0
    for i in range(n):
        total = left[i]
        if i + 1 < n:
            total += right[i + 1]
        if total > best:
            best = total
    return best`,
      idea: ["把两笔交易按时间切开：第一笔在某个分割点 i 之前完成，第二笔在 i 之后完成。", "`left[i]` 表示前 i 天做一笔交易的最大利润（一遍扫），`right[i]` 表示第 i 天之后做一笔交易的最大利润（反向一遍扫）。", "枚举分割点，答案就是所有 `left[i] + right[i+1]` 的最大值，同时兼容只做一笔或不交易。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "左右预处理"
    },
    {
      id: "dl-stock-cooldown",
      title: "股票买卖（含冷冻期）",
      difficulty: "中等",
      fn: "max_profit_cooldown",
      params: [["prices", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定每天股价 `prices`，交易次数不限，但**卖出股票后的第二天不能买入**（冷冻一天）。同一时刻最多持有一股。返回能获得的最大总利润，可以选择不交易。",
      constraints: ["1 <= prices.length <= 200", "1 <= prices[i] <= 10000"],
      points: ["把每天的状态分成三种：持有股票、空仓且不在冷冻期、刚卖出正在冷冻期。"],
      notes: ["1 买 2 卖赚 1，冷冻一天后再 0 买 2 卖赚 2，共 3。", "只有一天，不能交易，赚 0。", "两天：1 买 2 卖，赚 1。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, 1, 10000)];
        if (mode === 1) return [r.arr(n, 1, 10)];
        if (mode === 2) {
          const v = r.arr(n, 1, 10000);
          v.sort(function (a, b) { return a - b; });
          return [v];
        }
        return [r.arr(n, 1, 100)];
      },
      edges: [
        [[1, 2, 3, 0, 2]],
        [[1]],
        [[1, 2]],
        [[2, 1, 4]],
        [[6, 1, 6]],
        [[1, 2, 4]]
      ],
      cpp: `int max_profit_cooldown(vector<int>& prices) {
    // 三个状态：hold 持股中 / cash 空仓且可买 / cold 刚卖出、正在冷冻期
    int n = (int)prices.size();
    int hold = -prices[0];
    int cash = 0;
    int cold = -1000000000;      // 还没卖出过
    for (int i = 1; i < n; i++) {
        int newHold = hold > cash - prices[i] ? hold : cash - prices[i];
        int newCold = hold + prices[i];
        int newCash = cash > cold ? cash : cold;
        hold = newHold;
        cold = newCold;
        cash = newCash;
    }
    return cash > cold ? cash : cold;
}`,
      py: `def max_profit_cooldown(prices):
    # hold 持股中；cash 空仓可买；cold 刚卖出正在冷冻
    n = len(prices)
    hold = -prices[0]
    cash = 0
    cold = -1000000000
    for i in range(1, n):
        new_hold = max(hold, cash - prices[i])
        new_cold = hold + prices[i]
        new_cash = max(cash, cold)
        hold, cold, cash = new_hold, new_cold, new_cash
    return max(cash, cold)`,
      idea: ["每天把状态分成三种：`hold`（手里有股票）、`cash`（空仓、明天可以买）、`cold`（今天刚卖出，明天不能买）。", "转移：买入只能从 `cash` 里扣钱，卖出后进入 `cold`，`cold` 过一天变成 `cash`。", "最后一天取 `cash` 和 `cold` 的较大值（不持有股票才算真正落袋）。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "状态机 DP"
    },
    {
      id: "dl-stock-fee",
      title: "股票买卖（含手续费）",
      difficulty: "中等",
      fn: "max_profit_fee",
      params: [["prices", "int[]"], ["fee", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定每天股价 `prices` 和每次卖出的手续费 `fee`。交易次数不限，同一时刻最多持有一股。每次卖出都要额外支付 `fee` 元。返回扣除手续费后的最大总利润（不交易时为 0）。",
      constraints: ["1 <= prices.length <= 200", "1 <= prices[i] <= 10000", "0 <= fee <= 1000"],
      notes: ["1 买 8 卖，扣手续费后赚 5；再用 4 买 9 卖赚 3，共 8。", "只有一天，不能交易，利润 0。", "价格一直跌，不交易，利润 0。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 3;
        let prices;
        if (mode === 0) prices = r.arr(n, 1, 10000);
        else if (mode === 1) prices = r.arr(n, 1, 50);
        else {
          prices = r.arr(n, 1, 1000);
          prices.sort(function (a, b) { return a - b; });
        }
        return [prices, r.int(0, 1000)];
      },
      edges: [
        [[1, 3, 2, 8, 4, 9], 2],
        [[1], 5],
        [[5, 4, 3], 1],
        [[1, 3, 7, 5, 10, 3], 3],
        [[1, 2], 0]
      ],
      cpp: `int max_profit_fee(vector<int>& prices, int fee) {
    // hold：持股状态下的最大现金（已扣买入成本）；cash：空仓状态下的最大现金
    int hold = -prices[0];
    int cash = 0;
    for (int i = 1; i < (int)prices.size(); i++) {
        int newHold = hold > cash - prices[i] ? hold : cash - prices[i];
        int newCash = cash > hold + prices[i] - fee ? cash : hold + prices[i] - fee;
        hold = newHold;
        cash = newCash;
    }
    return cash;
}`,
      py: `def max_profit_fee(prices, fee):
    # hold：持股时的最大现金（已扣买入成本）；cash：空仓时的最大现金
    hold = -prices[0]
    cash = 0
    for i in range(1, len(prices)):
        new_hold = max(hold, cash - prices[i])
        new_cash = max(cash, hold + prices[i] - fee)
        hold, cash = new_hold, new_cash
    return cash`,
      idea: ["只需要两个状态：`hold` 表示当前持股时的最大现金，`cash` 表示当前空仓时的最大现金。", "每天要么继续持有，要么用空仓的钱买入（`cash - prices[i]`）；要么继续空仓，要么卖出并扣手续费（`hold + prices[i] - fee`）。", "最后保持空仓的 `cash` 就是答案。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "状态机 DP"
    },

    /* ---------------- 最大乘积子数组 ---------------- */
    {
      id: "dl-max-product-subarray",
      title: "乘积最大的连续子数组",
      difficulty: "中等",
      fn: "max_product_subarray",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums`（元素只取 -2、-1、0、1、2），找出乘积最大的**非空连续子数组**，返回这个最大乘积。",
      constraints: ["1 <= nums.length <= 50", "nums[i] 只能是 -2、-1、0、1、2 之一"],
      points: ["负数会把最大乘积和最小乘积的角色互换，所以两个都要记。"],
      notes: ["2 × 3 = 6，再接 -2 就变成负数，所以只取前两个。", "[-2,0,-1] 里最大乘积是 0（取单个 0）。", "(-2) × 3 × (-4) = 24 是最大乘积。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const mode = i % 4;
        const v = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) v.push(r.int(-2, 2));
          else if (mode === 1) v.push(r.pick([-2, -1, 0, 1, 2]));
          else if (mode === 2) v.push(r.pick([-2, -1, 1, 2]));
          else v.push(r.pick([-1, 1]));
        }
        return [v];
      },
      edges: [
        [[2, 3, -2, 4]],
        [[-2, 0, -1]],
        [[-2, 3, -4]],
        [[0]],
        [[-1, -1, -1]],
        [[2, -5, -2, -4, 3]]
      ],
      cpp: `long long max_product_subarray(vector<int>& nums) {
    // 同时维护以当前位置结尾的最大乘积和最小乘积：乘上负数时两者会互换角色
    long long maxEnd = nums[0], minEnd = nums[0], best = nums[0];
    for (int i = 1; i < (int)nums.size(); i++) {
        long long x = nums[i];
        long long a = maxEnd * x;
        long long b = minEnd * x;
        maxEnd = a > b ? a : b;
        if (x > maxEnd) maxEnd = x;
        minEnd = a < b ? a : b;
        if (x < minEnd) minEnd = x;
        if (maxEnd > best) best = maxEnd;
    }
    return best;
}`,
      py: `def max_product_subarray(nums):
    # 同时维护以当前位置结尾的最大 / 最小乘积，负数会让它们互换
    max_end = min_end = best = nums[0]
    for i in range(1, len(nums)):
        x = nums[i]
        a = max_end * x
        b = min_end * x
        max_end = max(x, a, b)
        min_end = min(x, a, b)
        if max_end > best:
            best = max_end
    return best`,
      idea: ["子数组乘积会因为负数乘负数变成正数，所以只记最大的不够，还要记最小的（绝对值最大的负数）。", "以当前位置结尾的最大乘积只可能是 `x`、`maxEnd*x`、`minEnd*x` 三者之一。", "每一步更新全局最大乘积 `best`。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "最大最小双状态"
    },
    {
      id: "dl-prod-positive-length",
      title: "乘积为正的最长连续子数组",
      difficulty: "中等",
      fn: "longest_positive_product",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，找出乘积为**正数**的**最长连续子数组**，返回它的长度；如果不存在这样的子数组，返回 `0`。",
      constraints: ["1 <= nums.length <= 200", "-10000 <= nums[i] <= 10000"],
      points: ["和求最大乘积不同，这里关心的只是正负号，所以记录「乘积为正 / 为负」的最长长度就够了。"],
      notes: ["[1,-2,-3,4] 全取乘积是 24，为正，长度 4。", "[0,1] 里 0 不算正数，最长只取 [1]，长度 1。", "[-1,-2,-3] 取前两个或后两个，乘积为正，长度 2。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 4;
        const v = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) v.push(r.int(-10000, 10000));
          else if (mode === 1) v.push(r.next() < 0.5 ? 0 : r.int(-10000, 10000));
          else if (mode === 2) v.push(r.bool() ? -1 : 1);
          else v.push(r.int(1, 10000) * (r.bool() ? -1 : 1));
        }
        return [v];
      },
      edges: [
        [[1, -2, -3, 4]],
        [[0, 1]],
        [[-1, -2, -3]],
        [[1, -2]],
        [[2, -3, 4]],
        [[0, 0, 0]],
        [[-1]]
      ],
      cpp: `int longest_positive_product(vector<int>& nums) {
    // pos / neg：以当前位置结尾、乘积为正 / 为负的最长子数组长度
    int pos = 0, neg = 0, best = 0;
    for (int x : nums) {
        if (x > 0) {
            pos = pos + 1;                                   // 正数接在正乘积后面
            if (neg > 0) neg = neg + 1; else neg = 0;        // 正数接在负乘积后仍是负
        } else if (x < 0) {
            int newPos = (neg > 0) ? neg + 1 : 0;            // 负数接在负乘积后变正
            int newNeg = pos + 1;                            // 负数接在正乘积后变负
            pos = newPos;
            neg = newNeg;
        } else {
            pos = 0;
            neg = 0;
        }
        if (pos > best) best = pos;
    }
    return best;
}`,
      py: `def longest_positive_product(nums):
    # pos / neg：以当前位置结尾、乘积为正 / 为负的最长长度
    pos = 0
    neg = 0
    best = 0
    for x in nums:
        if x > 0:
            pos = pos + 1
            if neg > 0:
                neg = neg + 1
            else:
                neg = 0
        elif x < 0:
            new_pos = neg + 1 if neg > 0 else 0
            new_neg = pos + 1
            pos = new_pos
            neg = new_neg
        else:
            pos = 0
            neg = 0
        if pos > best:
            best = pos
    return best`,
      idea: ["只关心乘积的正负号：以第 i 个元素结尾的乘积，要么为正要么为负，分别记下最长长度。", "遇到正数：正长度加一；负长度（若存在）也加一。遇到负数：新的正长度来自旧的负长度加一，新的负长度来自旧的正长度加一。", "遇到 0 两个长度都清零。每一步用正长度更新答案。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "符号状态 DP"
    },

    /* ---------------- 解码方法 ---------------- */
    {
      id: "dl-decode-ways",
      title: "数字串解码方法数",
      difficulty: "中等",
      fn: "decode_ways",
      params: [["s", "string"]],
      ret: "long long",
      cases: 32,
      intro: "一条只含数字的消息按 `A = 1`、`B = 2`、…、`Z = 26` 解码。请返回这条消息**共有多少种不同的解码方式**；无法解码时返回 `0`。注意数字 `0` 不能单独成字母，`06` 这种以 0 开头的串也不合法。",
      constraints: ["1 <= s.length <= 60", "s 只含数字 0-9"],
      points: ["最后一位可以单独成字母，也可以和倒数第二位拼成一个 10~26 的两位数，两种来源相加。"],
      notes: ["\"12\" 可读成 (1,2) = AB 或 (12) = L，共 2 种。", "\"226\" 可读成 (2,2,6)、(22,6)、(2,26)，共 3 种。", "\"06\" 以 0 开头，不是合法编码，返回 0。"],
      gen: function (r, i) {
        const len = r.int(1, 60);
        const mode = i % 4;
        if (mode === 0) return [r.str(len, "0123456789")];
        if (mode === 1) return [r.str(len, "12")];
        if (mode === 2) return [r.str(len, "123456789")];
        return [r.str(len, "0123")];
      },
      edges: [
        ["12"],
        ["226"],
        ["06"],
        ["10"],
        ["0"],
        ["11106"],
        ["27"]
      ],
      cpp: `long long decode_ways(string& s) {
    int n = (int)s.size();
    if (s[0] == '0') return 0;
    // dp[i]：前 i 个字符的解码方式数
    vector<long long> dp(n + 1, 0);
    dp[0] = 1;
    dp[1] = 1;
    for (int i = 2; i <= n; i++) {
        if (s[i - 1] != '0') dp[i] += dp[i - 1];          // 最后一位单独成字母
        bool twoOk = (s[i - 2] == '1') || (s[i - 2] == '2' && s[i - 1] <= '6');
        if (twoOk) dp[i] += dp[i - 2];                    // 最后两位合成一个字母
    }
    return dp[n];
}`,
      py: `def decode_ways(s):
    n = len(s)
    if s[0] == '0':
        return 0
    # dp[i] 表示前 i 个字符的解码方式数
    dp = [0] * (n + 1)
    dp[0] = 1
    dp[1] = 1
    for i in range(2, n + 1):
        if s[i - 1] != '0':
            dp[i] += dp[i - 1]
        two_ok = s[i - 2] == '1' or (s[i - 2] == '2' and s[i - 1] <= '6')
        if two_ok:
            dp[i] += dp[i - 2]
    return dp[n]`,
      idea: ["设 `dp[i]` 为前 i 个字符的解码方式数。最后一位若不为 `0`，可以单独解码，贡献 `dp[i-1]`。", "最后两位若组成 10~26 的合法数（十位是 1，或者十位是 2 且个位不超过 6），可以合成一个字母，贡献 `dp[i-2]`。", "首字符是 0 时整串无法解码，直接返回 0。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "线性 DP"
    },
    {
      id: "dl-decode-min-parts",
      title: "数字串的最少解码段数",
      difficulty: "中等",
      fn: "decode_min_parts",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "把只含数字的字符串 `s` 切成若干连续段，每段解码成 1~26 之间的一个数（不能有前导 0），每段对应一个字母。请用**最少的段数**完成解码并返回段数；如果无法解码，返回 `-1`。",
      constraints: ["1 <= s.length <= 200", "s 只含数字 0-9"],
      points: ["每段最多只有两位合法数字，所以 dp[i] 只需从 dp[i-1]、dp[i-2] 转移。"],
      notes: ["\"12\" 一段就是 12，最少 1 段。", "\"226\" 可切成 2|26 或 22|6，最少 2 段。", "\"06\" 以 0 开头，任何切法都不合法，返回 -1。"],
      gen: function (r, i) {
        const len = r.int(1, 200);
        const mode = i % 4;
        if (mode === 0) return [r.str(len, "0123456789")];
        if (mode === 1) return [r.str(len, "12")];
        if (mode === 2) return [r.str(len, "123456789")];
        return [r.str(len, "0123")];
      },
      edges: [
        ["12"],
        ["226"],
        ["06"],
        ["10"],
        ["111"],
        ["100"],
        ["123456"]
      ],
      cpp: `int decode_min_parts(string& s) {
    int n = (int)s.size();
    // dp[i]：前 i 个字符全部解码所需的最少段数，-1 表示做不到
    vector<int> dp(n + 1, -1);
    dp[0] = 0;
    for (int i = 1; i <= n; i++) {
        int best = -1;
        // 最后一段只有一位：不能是 0
        if (s[i - 1] != '0' && dp[i - 1] >= 0) best = dp[i - 1] + 1;
        // 最后一段有两位：必须是 10~26
        if (i >= 2 && s[i - 2] != '0') {
            bool twoOk = (s[i - 2] == '1') || (s[i - 2] == '2' && s[i - 1] <= '6');
            if (twoOk && dp[i - 2] >= 0) {
                int cand = dp[i - 2] + 1;
                if (best < 0 || cand < best) best = cand;
            }
        }
        dp[i] = best;
    }
    return dp[n];
}`,
      py: `def decode_min_parts(s):
    n = len(s)
    # dp[i] 表示前 i 个字符最少切成几段，-1 表示不可能
    dp = [-1] * (n + 1)
    dp[0] = 0
    for i in range(1, n + 1):
        best = -1
        if s[i - 1] != '0' and dp[i - 1] >= 0:
            best = dp[i - 1] + 1
        if i >= 2 and s[i - 2] != '0':
            two_ok = s[i - 2] == '1' or (s[i - 2] == '2' and s[i - 1] <= '6')
            if two_ok and dp[i - 2] >= 0:
                cand = dp[i - 2] + 1
                if best < 0 or cand < best:
                    best = cand
        dp[i] = best
    return dp[n]`,
      idea: ["设 `dp[i]` 为前 i 个字符全部解码所需的最少段数，-1 表示无法解码。", "最后一段要么是一位（1~9），要么是两位（10~26）；两种情况分别从 `dp[i-1]`、`dp[i-2]` 转移过来并加 1 段。", "取可行方案里段数最少的；整串走完仍是 -1 就返回 -1。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "线性 DP"
    },

    /* ---------------- 最小路径和（一维滚动） ---------------- */
    {
      id: "dl-min-path-grid",
      title: "网格最小路径和（一维滚动）",
      difficulty: "中等",
      fn: "min_path_sum_grid",
      params: [["grid", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定 `m × n` 的非负整数网格 `grid`，从左上角 `(0,0)` 出发，每次只能向右或向下走一步，到达右下角 `(m-1, n-1)`。路径经过的所有格子（含起点和终点）数字之和的最小值是多少？",
      constraints: ["1 <= m, n <= 12", "0 <= grid[i][j] <= 1000"],
      points: ["不必真的开二维 dp：每一行的结果只依赖上一行和本行左边，滚成一维数组就够了。"],
      notes: ["路径 1→3→1→1→1 的和是 7。", "只有一格，答案就是它自己。", "先右后下：1+2+4=7，比先下后右的 8 更小。"],
      gen: function (r, i) {
        const m = r.int(1, 12), n = r.int(1, 12);
        const hi = i % 3 === 0 ? 1000 : 9;
        return [r.matrix(m, n, 0, hi)];
      },
      edges: [
        [[[1, 3, 1], [1, 5, 1], [4, 2, 1]]],
        [[[5]]],
        [[[1, 2], [3, 4]]],
        [[[0, 0], [0, 0]]],
        [[[1, 1, 1], [1, 1, 1]]]
      ],
      cpp: `int min_path_sum_grid(vector<vector<int>>& grid) {
    int m = (int)grid.size(), n = (int)grid[0].size();
    // 一维滚动：dp[j] 表示走到当前行第 j 列的最小路径和
    vector<int> dp(n, 0);
    dp[0] = grid[0][0];
    for (int j = 1; j < n; j++) dp[j] = dp[j - 1] + grid[0][j];
    for (int i = 1; i < m; i++) {
        dp[0] = dp[0] + grid[i][0];
        for (int j = 1; j < n; j++) {
            int from = dp[j] < dp[j - 1] ? dp[j] : dp[j - 1];   // 从上面来 / 从左面来
            dp[j] = from + grid[i][j];
        }
    }
    return dp[n - 1];
}`,
      py: `def min_path_sum_grid(grid):
    m = len(grid)
    n = len(grid[0])
    # 一维滚动：dp[j] 是走到当前行第 j 列的最小路径和
    dp = [0] * n
    dp[0] = grid[0][0]
    for j in range(1, n):
        dp[j] = dp[j - 1] + grid[0][j]
    for i in range(1, m):
        dp[0] = dp[0] + grid[i][0]
        for j in range(1, n):
            dp[j] = min(dp[j], dp[j - 1]) + grid[i][j]
    return dp[n - 1]`,
      idea: ["`dp[i][j] = grid[i][j] + min(dp[i-1][j], dp[i][j-1])`：每一步要么从上面来，要么从左面来。", "计算第 i 行时只需要第 i-1 行的结果和本行左边一格，所以可以把 dp 压成一维，边算边覆盖。", "第一行只能一直向右，第一列只能一直向下，先初始化。"],
      time: "O(m * n)",
      space: "O(n)",
      methodName: "一维滚动"
    },
    {
      id: "dl-min-path-triangle",
      title: "三角形最小路径和",
      difficulty: "中等",
      fn: "triangle_min_path",
      params: [["triangle", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个三角形 `triangle`，第 `i` 行有 `i+1` 个数。从顶点出发，每次可以走到下一行「正下方」或「右下方」的相邻位置，一直走到最底层。返回自顶向下路径上所有数字之和的最小值。",
      constraints: ["1 <= triangle.length <= 12", "triangle[i].length == i + 1", "-100 <= triangle[i][j] <= 100"],
      points: ["自底向上推：每个位置只依赖下一行的两个相邻位置，一维数组就够。"],
      notes: ["路径 2→3→5→1 的和是 11。", "只有顶点一个数，答案就是它。", "顶点是 -10，只有一个数，答案就是 -10。"],
      gen: function (r, i) {
        const rows = r.int(1, 12);
        const tri = [];
        for (let k = 0; k < rows; k++) {
          const lo = i % 3 === 0 ? -100 : 0;
          const hi = i % 3 === 0 ? 100 : 1000;
          tri.push(r.arr(k + 1, lo, hi));
        }
        return [tri];
      },
      edges: [
        [[[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]]],
        [[[1]]],
        [[[-10]]],
        [[[1], [2, 3]]],
        [[[0], [0, 0]]],
        [[[5], [-1, 2]]]
      ],
      cpp: `int triangle_min_path(vector<vector<int>>& triangle) {
    int rows = (int)triangle.size();
    // 从最底层开始：dp[j] 是当前行第 j 个位置到底层的最小和
    vector<int> dp = triangle[rows - 1];
    for (int i = rows - 2; i >= 0; i--) {
        for (int j = 0; j <= i; j++) {
            int below = dp[j] < dp[j + 1] ? dp[j] : dp[j + 1];   // 正下方 / 右下方
            dp[j] = triangle[i][j] + below;
        }
    }
    return dp[0];
}`,
      py: `def triangle_min_path(triangle):
    rows = len(triangle)
    # 从最底层往上推：dp[j] 是当前行第 j 个位置到底层的最小和
    dp = triangle[-1][:]
    for i in range(rows - 2, -1, -1):
        for j in range(i + 1):
            dp[j] = triangle[i][j] + min(dp[j], dp[j + 1])
    return dp[0]`,
      idea: ["自底向上比自顶向下省事：`dp[j]` 表示从当前行第 j 个位置走到底层的最小路径和。", "每个位置只能走向下一行的 `j` 或 `j+1`，所以 `dp[j] = triangle[i][j] + min(dp[j], dp[j+1])`。", "一层一层往上覆盖，最后一维 dp[0] 就是答案。"],
      time: "O(rows^2)",
      space: "O(rows)",
      methodName: "自底向上一维滚动"
    },
    {
      id: "dl-min-path-blocks",
      title: "带障碍的网格最小路径和",
      difficulty: "中等",
      fn: "min_path_blocked",
      params: [["grid", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定 `m × n` 网格 `grid`，其中值为 `-1` 的格子是障碍、不能通过，其余非负数是经过该格要付出的代价。从左上角走到右下角，只能向右或向下，返回最小总代价（含起点和终点）；如果走不到，返回 `-1`。",
      constraints: ["1 <= m, n <= 12", "-1 <= grid[i][j] <= 1000", "grid[i][j] == -1 表示障碍"],
      points: ["障碍格子的 dp 记为无穷大；最后若仍是无穷大说明不可达，返回 -1。"],
      notes: ["右边是障碍，只能先向下：1 + 2 + 3 = 6。", "只有一格且不是障碍，代价就是它自己。", "起点右边和下面都被障碍封死，返回 -1。"],
      gen: function (r, i) {
        const m = r.int(1, 12), n = r.int(1, 12);
        const g = r.matrix(m, n, 0, 1000);
        const rate = i % 5 === 0 ? 0.35 : 0.15;
        for (let a = 0; a < m; a++) {
          for (let b = 0; b < n; b++) {
            if (r.next() < rate) g[a][b] = -1;
          }
        }
        g[0][0] = r.int(0, 1000);
        g[m - 1][n - 1] = r.int(0, 1000);
        return [g];
      },
      edges: [
        [[[1, -1], [2, 3]]],
        [[[5]]],
        [[[1, -1], [-1, 1]]],
        [[[-1]]],
        [[[0, 1], [2, 0]]],
        [[[1, 2], [3, 4]]]
      ],
      cpp: `int min_path_blocked(vector<vector<int>>& grid) {
    int m = (int)grid.size(), n = (int)grid[0].size();
    int INF = 1000000000;
    // 一维滚动：dp[j] 是到当前行第 j 列的最小代价，INF 表示走不到
    vector<int> dp(n, INF);
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) {
            if (grid[i][j] == -1) { dp[j] = INF; continue; }
            if (i == 0 && j == 0) { dp[0] = grid[0][0]; continue; }
            int up = dp[j];                                // 从上面来（还是上一行的值）
            int left = (j > 0) ? dp[j - 1] : INF;          // 从左面来（已被本行更新）
            int prev = up < left ? up : left;
            if (prev >= INF) dp[j] = INF;
            else dp[j] = prev + grid[i][j];
        }
    }
    return dp[n - 1] >= INF ? -1 : dp[n - 1];
}`,
      py: `def min_path_blocked(grid):
    m = len(grid)
    n = len(grid[0])
    INF = 1000000000
    # 一维滚动：dp[j] 是到当前行第 j 列的最小代价，INF 表示走不到
    dp = [INF] * n
    for i in range(m):
        for j in range(n):
            if grid[i][j] == -1:
                dp[j] = INF
                continue
            if i == 0 and j == 0:
                dp[0] = grid[0][0]
                continue
            up = dp[j]
            left = dp[j - 1] if j > 0 else INF
            if up < left:
                prev = up
            else:
                prev = left
            if prev >= INF:
                dp[j] = INF
            else:
                dp[j] = prev + grid[i][j]
    return dp[n - 1] if dp[n - 1] < INF else -1`,
      idea: ["在普通网格最小路径和上处理障碍：障碍格子的 dp 值直接置为无穷大，等价于「走不到这里」。", "转移仍是 `dp[j] = grid[i][j] + min(上面来的值, 左面来的值)`，只是两边都是无穷大时结果也是无穷大。", "最后如果 `dp[n-1]` 仍是无穷大，说明右下角不可达，返回 -1。"],
      time: "O(m * n)",
      space: "O(n)",
      methodName: "一维滚动 + 障碍"
    }
  ]
};
