/* 喵站 · 题库 spec · 二分答案求最大（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。整份围绕「答案在有序空间里单调，二分猜答案」：
 * 最大可行长度 / 最大可行值 / 最大化最小值 / 最大整数平均值 / 最大分组。
 * 每题的任务、输入形状与判定函数都不同，绝不是同一道题换个数字。
 */
module.exports = {
  topic: "二分查找",
  problems: [
    /* ---------------- 1. 木棍切段最大长度 ---------------- */
    {
      id: "bx2-max-stick-length",
      title: "把木棍切成k段的最大长度",
      difficulty: "中等",
      fn: "max_stick_length",
      params: [["sticks", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定若干根木棍的长度 `sticks`，要把它们切成**至少 `k` 段等长**的小木棍（每根木棍只能按整数长度切，剩下的碎料不要），求能切出的最大长度。若连长度 `1` 都切不出 `k` 段，返回 `0`。",
      constraints: ["1 <= sticks.length <= 30", "1 <= sticks[i] <= 1000", "1 <= k <= 50"],
      notes: ["长度取 5 时三根木棍各贡献 1 段，共 3 段；取 6 时只有 9 和 7 能各出 1 段，凑不够 3 段，所以答案是 5。", "总长只有 6，无论切多短都凑不出 10 段，答案是 0。", "只有一根木棍且只要 1 段，整根拿去即可，答案是 100。"],
      gen: function (r, i) {
        const n = r.int(1, 30);
        const k = r.int(1, 50);
        if (i % 4 === 0) return [r.arr(n, 1, 1000), k];
        if (i % 4 === 1) return [r.arr(n, 1, 5), k];
        if (i % 4 === 2) return [r.arr(n, 1, 100), k];
        const all = r.arr(n, 1, 20);
        return [all, r.int(1, 20)];
      },
      edges: [
        [[5, 9, 7], 3],
        [[1, 2, 3], 10],
        [[100], 1],
        [[1, 1, 1], 3],
        [[9, 9, 9], 4]
      ],
      cpp: `int max_stick_length(vector<int>& sticks, int k) {
    // 二分答案 x：长度为 x 时，每根木棍能切出 sticks[i] / x 段
    long long total = 0;
    int hi = 0;
    for (int x : sticks) {
        total += x;
        if (x > hi) hi = x;
    }
    // 总长度都不够 k 段，切到最短也不行
    if (total < k) return 0;
    int lo = 0;
    while (lo < hi) {
        int mid = lo + (hi - lo + 1) / 2;
        long long cnt = 0;
        for (int x : sticks) cnt += x / mid;
        if (cnt >= k) lo = mid;      // 切得出这么多段，尝试更长
        else hi = mid - 1;
    }
    return lo;
}`,
      py: `def max_stick_length(sticks, k):
    # 二分答案 x：长度为 x 时，每根木棍能切出 sticks[i] // x 段
    if sum(sticks) < k:
        return 0
    lo, hi = 0, max(sticks)
    while lo < hi:
        mid = lo + (hi - lo + 1) // 2
        cnt = 0
        for x in sticks:
            cnt += x // mid
        if cnt >= k:
            lo = mid
        else:
            hi = mid - 1
    return lo`,
      idea: ["答案越大越难满足，具有单调性，可以对长度二分。", "判定：长度为 `x` 时每根木棍贡献 `⌊sticks[i] / x⌋` 段，总和 ≥ `k` 就可行。", "二分最后一个可行的 `x`；总长不足 `k` 时特判返回 0。"],
      time: "O(n log max(sticks))",
      space: "O(1)",
      methodName: "二分答案"
    },

    /* ---------------- 2. 裁正方形木板最大边长 ---------------- */
    {
      id: "bx2-max-square-side",
      title: "裁出k块正方形木板的最大边长",
      difficulty: "中等",
      fn: "max_square_side",
      params: [["boards", "int[][]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "有若干块矩形木板，第 `i` 块是 `boards[i] = [宽, 高]`。要从这些木板上裁出**至少 `k` 块大小相同、边长为整数**的正方形（每块木板可以裁多块），求正方形的最大边长。连边长 `1` 都凑不出 `k` 块时返回 `0`。",
      constraints: ["1 <= boards.length <= 8", "boards[i].length == 2", "1 <= boards[i][0], boards[i][1] <= 100", "1 <= k <= 10"],
      notes: ["边长 3 时：6×6 出 4 块，5×4 出 1 块，共 5 块；边长 4 时只出 1 + 1 = 2 块，不够 3 块，所以答案是 3。", "2×2 的木板最多出 4 块边长 1 的正方形，凑不出 5 块，答案是 0。", "10×10 裁成 5×5 正好 4 块，满足要求，答案是 5。"],
      gen: function (r, i) {
        const rows = r.int(1, 8);
        const boards = [];
        for (let t = 0; t < rows; t++) boards.push([r.int(1, 100), r.int(1, 100)]);
        return [boards, r.int(1, 10)];
      },
      edges: [
        [[[6, 6], [5, 4]], 3],
        [[[2, 2]], 5],
        [[[10, 10]], 4],
        [[[1, 1], [1, 1]], 2],
        [[[7, 3]], 1]
      ],
      cpp: `int max_square_side(vector<vector<int>>& boards, int k) {
    // 二分边长 x：一块 w x h 的木板能裁出 (w / x) * (h / x) 个正方形
    int hi = 0;
    for (auto& b : boards) {
        int m = b[0] < b[1] ? b[0] : b[1];
        if (m > hi) hi = m;
    }
    int lo = 0;
    while (lo < hi) {
        int mid = lo + (hi - lo + 1) / 2;
        long long cnt = 0;
        for (auto& b : boards) {
            cnt += (long long)(b[0] / mid) * (b[1] / mid);
        }
        if (cnt >= k) lo = mid;
        else hi = mid - 1;
    }
    return lo;
}`,
      py: `def max_square_side(boards, k):
    # 二分边长 x：一块 w x h 的木板能裁出 (w // x) * (h // x) 个正方形
    hi = 0
    for b in boards:
        if min(b[0], b[1]) > hi:
            hi = min(b[0], b[1])
    lo = 0
    while lo < hi:
        mid = lo + (hi - lo + 1) // 2
        cnt = 0
        for b in boards:
            cnt += (b[0] // mid) * (b[1] // mid)
        if cnt >= k:
            lo = mid
        else:
            hi = mid - 1
    return lo`,
      idea: ["边长越大能裁出的块数越少，单调，可以二分边长。", "判定：每块矩形贡献 `⌊宽/x⌋ * ⌊高/x⌋` 个正方形，总数 ≥ `k` 即可行。", "二分出最后一个可行的边长。"],
      time: "O(n log max(边长))",
      space: "O(1)",
      methodName: "二分答案"
    },

    /* ---------------- 3. 分成k段后最小段和的最大值 ---------------- */
    {
      id: "bx2-max-min-split-sum",
      title: "分成k段后最小段和的最大值",
      difficulty: "困难",
      fn: "max_min_split_sum",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非负整数数组 `nums`，把它切成恰好 `k` 段**非空连续段**，记每段元素之和，求这些段和里**最小值**的最大可能值。",
      constraints: ["1 <= nums.length <= 40", "0 <= nums[i] <= 100", "1 <= k <= nums.length"],
      notes: ["在 5 与 10 之间切开：左边 7+2+5=14，右边 10+8=18，较小段是 14；其它切法的较小段都不超过 14，所以答案是 14。", "三个 1 每段一个，每段和都是 1，答案 1。", "只有一段，整段就是最小的段，答案 5。"],
      gen: function (r, i) {
        const k = r.int(1, 5);
        const n = r.int(k, 40);
        if (i % 4 === 0) return [r.arr(n, 0, 100), k];
        if (i % 4 === 1) return [r.arr(n, 0, 3), k];
        if (i % 4 === 2) {
          const v = r.arr(n, 10, 30);
          return [v, r.int(1, Math.min(k, 4))];
        }
        return [r.arr(n, 0, 0), r.int(1, Math.min(n, 3))];
      },
      edges: [
        [[7, 2, 5, 10, 8], 2],
        [[1, 1, 1], 3],
        [[5], 1],
        [[0, 0, 0], 2],
        [[4, 0, 8, 0], 2]
      ],
      cpp: `int max_min_split_sum(vector<int>& nums, int k) {
    // 二分最小段和 x：贪心看最多能切出几段「和 >= x」的连续段
    int total = 0;
    for (int x : nums) total += x;
    int lo = 0, hi = total;
    while (lo < hi) {
        int mid = lo + (hi - lo + 1) / 2;
        int cnt = 0, cur = 0;
        for (int x : nums) {
            cur += x;
            if (cur >= mid) {        // 这一段够了，立刻切
                cnt++;
                cur = 0;
            }
        }
        if (cnt >= k) lo = mid;      // 段数够，可以尝试把最小段和抬高
        else hi = mid - 1;
    }
    return lo;
}`,
      py: `def max_min_split_sum(nums, k):
    # 二分最小段和 x：贪心看最多能切出几段「和 >= x」的连续段
    total = sum(nums)
    lo, hi = 0, total
    while lo < hi:
        mid = lo + (hi - lo + 1) // 2
        cnt = 0
        cur = 0
        for x in nums:
            cur += x
            if cur >= mid:
                cnt += 1
                cur = 0
        if cnt >= k:
            lo = mid
        else:
            hi = mid - 1
    return lo`,
      idea: ["最小段和越大越难达成，单调，可以二分这个值。", "判定：要每段和都 ≥ `x`，就贪心地「一够 `x` 就切」，这样能切出最多的段。", "如果最多段数 ≥ `k`，多出来的段可以合并回去（合并只会让段和更大），所以可行。", "二分出最大的可行 `x`。"],
      time: "O(n log sum(nums))",
      space: "O(1)",
      methodName: "二分答案 + 贪心判定"
    },

    /* ---------------- 4. 长度至少为L的最大整数平均值 ---------------- */
    {
      id: "bx2-max-int-average",
      title: "长度至少为L的子数组最大整数平均值",
      difficulty: "困难",
      fn: "max_int_average",
      params: [["nums", "int[]"], ["min_len", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `min_len`，考虑所有长度**至少为 `min_len`** 的连续子数组，求它们平均值中最大的一个的**整数部分**（向下取整）。元素可以是负数，因此答案也可能是负数。",
      constraints: ["1 <= nums.length <= 40", "1 <= min_len <= nums.length", "-100 <= nums[i] <= 100"],
      notes: ["长度 4 的子数组 [12,-5,-6,50] 平均值是 12.75，是所有长度 ≥ 4 的子数组里最大的，整数部分是 12。", "只有一个元素，平均值就是 5。", "长度 ≥ 2 的子数组里最好的是 [-1,-2]，平均值 -1.5，向下取整是 -2。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const L = r.int(1, Math.min(n, 6));
        if (i % 3 === 0) return [r.arr(n, -100, 100), L];
        if (i % 3 === 1) return [r.arr(n, 0, 100), L];
        return [r.arr(n, -5, 5), L];
      },
      edges: [
        [[1, 12, -5, -6, 50, 3], 4],
        [[5], 1],
        [[-3, -1, -2], 2],
        [[0, 0, 0], 2],
        [[100, -100], 1]
      ],
      cpp: `int max_int_average(vector<int>& nums, int min_len) {
    int n = (int)nums.size();
    int mn = nums[0], mx = nums[0];
    for (int v : nums) {
        if (v < mn) mn = v;
        if (v > mx) mx = v;
    }
    // 二分整数平均值 x：判断是否存在长度 >= min_len、平均值 >= x 的子数组
    int lo = mn, hi = mx + 1;   // hi 一定不可行
    while (lo + 1 < hi) {
        int mid = lo + (hi - lo) / 2;
        // 每个元素减去 mid：问题变成「是否存在长度 >= min_len 的子数组和 >= 0」
        vector<int> pre(n + 1, 0);
        for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nums[i] - mid;
        int minp = pre[0];
        bool ok = false;
        for (int j = min_len; j <= n; j++) {
            if (pre[j - min_len] < minp) minp = pre[j - min_len];
            if (pre[j] - minp >= 0) { ok = true; break; }
        }
        if (ok) lo = mid;
        else hi = mid;
    }
    return lo;
}`,
      py: `def average_at_least(nums, L, x):
    # 每个元素减去 x：子数组平均值 >= x 等价于子数组和 >= 0
    n = len(nums)
    p = [0] * (n + 1)
    for i in range(n):
        p[i + 1] = p[i] + nums[i] - x
    # 对每个右端点 j，只要左边最小的 p[i]（i <= j - L）比 p[j] 小就成功
    minp = p[0]
    for j in range(L, n + 1):
        if p[j - L] < minp:
            minp = p[j - L]
        if p[j] - minp >= 0:
            return True
    return False


def max_int_average(nums, L):
    lo, hi = min(nums), max(nums) + 1
    while lo + 1 < hi:
        mid = lo + (hi - lo) // 2
        if average_at_least(nums, L, mid):
            lo = mid
        else:
            hi = mid
    return lo`,
      idea: ["先猜一个整数平均值 `x`，问题变成「是否存在长度 ≥ L 的子数组，平均值 ≥ x」。", "把每个元素减 `x`，判定就变成「是否存在长度 ≥ L 的子数组，元素和 ≥ 0」。", "用前缀和 `p`，对每个右端点 `j` 维护 `i <= j-L` 范围内最小的 `p[i]`，看 `p[j] - min` 是否 ≥ 0。", "平均值随 `x` 单调，二分出最后一个可行的整数 `x`，它就是最大平均值的整数部分。"],
      time: "O(n log V)",
      space: "O(n)",
      methodName: "二分答案 + 前缀和判定"
    },

    /* ---------------- 5. 最多k次加一后数组的最小值 ---------------- */
    {
      id: "bx2-raise-min-value",
      title: "最多k次加一后数组的最小值",
      difficulty: "中等",
      fn: "max_min_after_raise",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定非负整数数组 `nums` 和操作次数 `k`。每次操作可以把任意一个元素加 `1`，最多操作 `k` 次。问操作结束后，数组**最小值**最大能是多少。",
      constraints: ["1 <= nums.length <= 30", "0 <= nums[i] <= 200", "0 <= k <= 300"],
      notes: ["把 1 加两次到 3、把 3 加一次到 4，代价 3 次，最小值变成 3；想让最小值到 4 需要 3+1=4 次，超过 3 次，所以答案是 3。", "三个 10 各加 1 花 3 次，最小值就到 11；想全到 12 需要 6 次，超过 5 次，所以答案是 11。", "让两个 0 都到 1 需要 2 次操作，只有 1 次，所以最小值仍是 0。"],
      gen: function (r, i) {
        const n = r.int(1, 30);
        if (i % 3 === 0) return [r.arr(n, 0, 200), r.int(0, 300)];
        if (i % 3 === 1) return [r.arr(n, 0, 10), r.int(0, 50)];
        const v = r.arr(n, 20, 40);
        return [v, r.int(0, 120)];
      },
      edges: [
        [[1, 3, 5], 3],
        [[10, 10, 10], 5],
        [[0, 0], 1],
        [[0], 7],
        [[5, 0, 2], 100]
      ],
      cpp: `int max_min_after_raise(vector<int>& nums, int k) {
    // 二分目标最小值 x：把所有小于 x 的元素补到 x，统计需要的操作次数
    int mn = nums[0];
    for (int v : nums) if (v < mn) mn = v;
    int lo = mn, hi = mn + k + 1;   // hi 一定做不到
    while (lo + 1 < hi) {
        int mid = lo + (hi - lo) / 2;
        long long cost = 0;
        for (int v : nums) {
            if (v < mid) cost += mid - v;
        }
        if (cost <= k) lo = mid;
        else hi = mid;
    }
    return lo;
}`,
      py: `def max_min_after_raise(nums, k):
    # 二分目标最小值 x：把所有小于 x 的元素补到 x，统计需要多少次加一
    mn = min(nums)
    lo, hi = mn, mn + k + 1
    while lo + 1 < hi:
        mid = lo + (hi - lo) // 2
        cost = 0
        for v in nums:
            if v < mid:
                cost += mid - v
        if cost <= k:
            lo = mid
        else:
            hi = mid
    return lo`,
      idea: ["目标最小值越大，需要补的操作次数越多，单调。", "判定：把每个小于 `x` 的数补到 `x`，总代价 `Σ max(0, x - nums[i])` 不超过 `k` 就可行。", "二分出最后一个可行的 `x`。"],
      time: "O(n log V)",
      space: "O(1)",
      methodName: "二分答案"
    },

    /* ---------------- 6. 有界数组中指定位置的最大值 ---------------- */
    {
      id: "bx2-bounded-array-max-index",
      title: "有界数组中指定位置的最大值",
      difficulty: "困难",
      fn: "max_index_value",
      params: [["n", "int"], ["index", "int"], ["max_sum", "long long"]],
      ret: "int",
      cases: 32,
      intro: "要构造一个长度为 `n` 的**正整数**数组 `arr`，满足相邻元素差的绝对值不超过 `1`（即 `|arr[i+1] - arr[i]| <= 1`），且所有元素之和不超过 `max_sum`。求 `arr[index]` 能取到的最大值（下标从 `0` 开始，保证 `max_sum >= n`）。",
      constraints: ["1 <= n <= 100", "0 <= index < n", "n <= max_sum <= 10^9"],
      notes: ["取 arr[2] = 2，可以构造成 [1,1,2,1]，和为 5 ≤ 6；想让 arr[2] = 3 最少也要 [1,2,3,2]，和为 8 > 6，所以答案是 2。", "取 3 时最少构造是 [2,2,3,1,1,1]，和正好 10；取 4 至少需要 14，所以答案是 3。", "只有一个位置，元素最多等于 maxSum，答案是 1。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const index = r.int(0, n - 1);
        let maxSum;
        if (i % 3 === 0) maxSum = r.int(n, n + 300);
        else if (i % 3 === 1) maxSum = r.int(n, Math.max(n, n * 8));
        else maxSum = r.int(n, 1000000000);
        return [n, index, maxSum];
      },
      edges: [
        [4, 2, 6],
        [6, 1, 10],
        [1, 0, 1],
        [3, 1, 3],
        [20, 10, 400]
      ],
      cpp: `long long side_cost(long long x, int len) {
    // 峰值左边（或右边）有 len 个位置，从 x-1 开始逐格减一，最低减到 1
    if (len <= 0) return 0;
    if (len < x) {
        // (x-1) + (x-2) + ... + (x-len)
        return (x - 1 + x - len) * len / 2;
    }
    // 先降到 1（共 x-1 个数），剩下的位置全取 1
    return (x - 1) * x / 2 + (len - (x - 1));
}

int max_index_value(int n, int index, long long maxSum) {
    // 二分 arr[index] = x：用最「省」的构造算最小总和
    long long lo = 1, hi = maxSum + 1;   // hi 一定超预算
    while (lo + 1 < hi) {
        long long mid = lo + (hi - lo) / 2;
        long long cost = mid + side_cost(mid, index) + side_cost(mid, n - 1 - index);
        if (cost <= maxSum) lo = mid;
        else hi = mid;
    }
    return (int)lo;
}`,
      py: `def side_cost(x, length):
    # 峰值一侧有 length 个位置，从 x-1 开始逐格减一，最低减到 1
    if length <= 0:
        return 0
    if length < x:
        # (x-1) + (x-2) + ... + (x-length)
        return (x - 1 + x - length) * length // 2
    # 先降到 1（共 x-1 个数），剩下的位置全取 1
    return (x - 1) * x // 2 + (length - (x - 1))


def max_index_value(n, index, maxSum):
    lo, hi = 1, maxSum + 1
    while lo + 1 < hi:
        mid = lo + (hi - lo) // 2
        cost = mid + side_cost(mid, index) + side_cost(mid, n - 1 - index)
        if cost <= maxSum:
            lo = mid
        else:
            hi = mid
    return lo`,
      idea: ["固定 `arr[index] = x` 时，总和最小的构造是：从峰值向两边每格减一，减到 `1` 后保持 `1`。", "一侧长度为 `len` 的代价可以套等差数列公式，`x` 较大时后面全是 `1`。", "总代价随 `x` 单调递增，二分出不超过 `max_sum` 的最大 `x`。"],
      time: "O(log maxSum)",
      space: "O(1)",
      methodName: "二分答案 + 等差数列代价"
    },

    /* ---------------- 7. 元素和不超过阈值的最大正方形边长 ---------------- */
    {
      id: "bx2-max-square-sum-threshold",
      title: "元素和不超过阈值的最大正方形边长",
      difficulty: "中等",
      fn: "max_square_side_within",
      params: [["mat", "int[][]"], ["threshold", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非负整数矩阵 `mat` 和阈值 `threshold`，求一个**元素之和不超过 `threshold`** 的正方形子矩阵的最大边长。找不到边长 1 的正方形时返回 `0`。",
      constraints: ["1 <= 行数, 列数 <= 8", "0 <= mat[i][j] <= 10", "0 <= threshold <= 100"],
      notes: ["边长 2 时左上角 2x2 的和是 1+1+1+1=4，不超过阈值 4；边长 3 时任何 3x3 的和至少是 3x(1+1+3)=15，所以最大边长是 2。", "唯一元素是 1，不超过阈值 1，答案 1。", "所有元素都是 2，单个就超过阈值 1，一个都取不了，答案 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 8);
        const cols = r.int(1, 8);
        const hi = i % 3 === 0 ? 3 : 10;
        return [r.matrix(rows, cols, 0, hi), r.int(0, 60)];
      },
      edges: [
        [[[1, 1, 3, 2, 4, 3, 2], [1, 1, 3, 2, 4, 3, 2], [1, 1, 3, 2, 4, 3, 2]], 4],
        [[[1]], 1],
        [[[2, 2], [2, 2]], 1],
        [[[0, 0], [0, 0]], 0],
        [[[1, 2], [3, 4]], 3]
      ],
      cpp: `int max_square_side_within(vector<vector<int>>& mat, int threshold) {
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    int hi = rows < cols ? rows : cols;
    // 二分边长 side：检查是否有一个 side x side 子方阵的元素和不超过阈值
    int lo = 0;
    while (lo < hi) {
        int mid = lo + (hi - lo + 1) / 2;
        bool ok = false;
        for (int i = 0; i + mid <= rows && !ok; i++) {
            for (int j = 0; j + mid <= cols && !ok; j++) {
                int sum = 0;
                for (int a = 0; a < mid; a++) {
                    for (int b = 0; b < mid; b++) sum += mat[i + a][j + b];
                }
                if (sum <= threshold) ok = true;
            }
        }
        if (ok) lo = mid;
        else hi = mid - 1;
    }
    return lo;
}`,
      py: `def square_ok(mat, side, limit):
    rows = len(mat)
    cols = len(mat[0])
    for i in range(rows - side + 1):
        for j in range(cols - side + 1):
            total = 0
            for a in range(side):
                for b in range(side):
                    total += mat[i + a][j + b]
            if total <= limit:
                return True
    return False


def max_square_side_within(mat, threshold):
    # 二分边长 side：检查是否有一个 side x side 子方阵的和不超过阈值
    hi = min(len(mat), len(mat[0]))
    lo = 0
    while lo < hi:
        mid = lo + (hi - lo + 1) // 2
        if square_ok(mat, mid, threshold):
            lo = mid
        else:
            hi = mid - 1
    return lo`,
      idea: ["边长越大，能选的子方阵里元素和越大，越难不超过阈值，单调。", "二分边长，判定时枚举所有该边长的子方阵（矩阵只有 8×8，直接暴力求和就够）。", "二分出最后一个可行的边长，找不到就是 0。"],
      time: "O(R*C*min(R,C)*log min(R,C))",
      space: "O(1)",
      methodName: "二分答案 + 暴力判定"
    },

    /* ---------------- 8. 最多移除多少个位置后模式仍是子序列 ---------------- */
    {
      id: "bx2-max-removals-subsequence",
      title: "最多移除多少个位置后模式仍是子序列",
      difficulty: "困难",
      fn: "max_removals_keeps_subsequence",
      params: [["s", "string"], ["p", "string"], ["removable", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定字符串 `s`、模式串 `p`（保证 `p` 是 `s` 的子序列）和一个下标数组 `removable`（是 `0 ~ s.length-1` 的一个排列）。按顺序移除 `s` 中 `removable[0], removable[1], ...` 这些位置上的字符。求最大的 `k`，使得**移除前 `k` 个位置后**，`p` 仍然是 `s` 的子序列。",
      constraints: ["1 <= s.length <= 25", "1 <= p.length <= s.length", "s、p 只含小写字母", "removable 是 0 ~ s.length-1 的一个排列"],
      notes: ["移除下标 3 和 1 后剩下 accb，ab 仍是它的子序列；再移除下标 0 就只剩 ccb，a 没了，所以最多移 2 个。", "移除下标 0 后只剩 b，凑不出 ab，所以最多移 0 个。", "移除下标 0 和 1 后剩下 c，c 仍是子序列，最多移 2 个。"],
      gen: function (r, i) {
        const n = r.int(1, 25);
        const s = r.str(n, "abc");
        /* 从 s 里随机挑一个非空子序列当 p */
        const idx = r.shuffle(r.arr(n, 0, n - 1).map(function (_, t) { return t; }));
        const take = r.int(1, n);
        const picked = idx.slice(0, take).sort(function (a, b) { return a - b; });
        let p = "";
        for (let t = 0; t < picked.length; t++) p += s[picked[t]];
        const order = [];
        for (let t = 0; t < n; t++) order.push(t);
        return [s, p, r.shuffle(order)];
      },
      edges: [
        ["abcacb", "ab", [3, 1, 0]],
        ["ab", "ab", [0, 1]],
        ["abc", "c", [0, 1]],
        ["abc", "a", [0, 2]],
        ["aaaa", "aa", [0, 2, 1, 3]]
      ],
      cpp: `int max_removals_keeps_subsequence(string& s, string& p, vector<int>& removable) {
    int n = (int)s.size(), m = (int)p.size();
    // 二分 k：移除前 k 个位置后，p 是否还是 s 的子序列
    int lo = 0, hi = (int)removable.size() + 1;   // hi 一定不行
    while (lo + 1 < hi) {
        int mid = lo + (hi - lo) / 2;
        vector<int> gone(n, 0);
        for (int i = 0; i < mid; i++) gone[removable[i]] = 1;
        int j = 0;
        for (int i = 0; i < n && j < m; i++) {
            if (!gone[i] && s[i] == p[j]) j++;
        }
        if (j == m) lo = mid;
        else hi = mid;
    }
    return lo;
}`,
      py: `def subseq_after_removal(s, p, removable, k):
    # 先把前 k 个位置标记成已移除
    gone = [False] * len(s)
    for i in range(k):
        gone[removable[i]] = True
    j = 0
    for i in range(len(s)):
        if j >= len(p):
            break
        if not gone[i] and s[i] == p[j]:
            j += 1
    return j == len(p)


def max_removals_keeps_subsequence(s, p, removable):
    # 移除得越多越难保持子序列性质，单调，二分 k
    lo, hi = 0, len(removable) + 1
    while lo + 1 < hi:
        mid = lo + (hi - lo) // 2
        if subseq_after_removal(s, p, removable, mid):
            lo = mid
        else:
            hi = mid
    return lo`,
      idea: ["移除的位置越多，剩下的字符越少，`p` 仍是子序列这件事只会越来越难，单调。", "二分 `k`，每次把前 `k` 个位置标成已移除，再用双指针判断 `p` 是不是剩下的 `s` 的子序列。", "二分出最后一个可行的 `k`。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "二分答案 + 子序列判定"
    },

    /* ---------------- 9. 最多翻转k个0后最长连续1 ---------------- */
    {
      id: "bx2-max-ones-with-flips",
      title: "最多翻转k个0后最长连续1的长度",
      difficulty: "中等",
      fn: "longest_ones_with_flips",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含 `0` 和 `1` 的数组 `nums`，最多可以把 `k` 个 `0` 翻转成 `1`，求翻转后**最长的连续 `1`** 的长度。",
      constraints: ["1 <= nums.length <= 60", "nums[i] 只会是 0 或 1", "0 <= k <= 10"],
      notes: ["翻转两个 0 后，中间那段可以连成 6 个 1，再长就要翻转 3 个 0，所以答案是 6。", "只能翻转一个 0，两个 0 靠在一起也只能得到长度 1 的连续 1。", "不能翻转，最长的连续 1 只有 1。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const k = r.int(0, 4);
        const v = [];
        for (let t = 0; t < n; t++) v.push(r.int(0, 1));
        return [v, k];
      },
      edges: [
        [[1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], 2],
        [[0, 0], 1],
        [[1, 0, 1], 0],
        [[0, 0, 0, 0], 2],
        [[1, 1, 1, 1], 0]
      ],
      cpp: `int longest_ones_with_flips(vector<int>& nums, int k) {
    // 二分长度 len：检查是否存在长 len 的窗口，窗口里 0 的个数不超过 k
    int n = (int)nums.size();
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo + 1) / 2;
        int zeros = 0;
        bool ok = false;
        for (int i = 0; i < n; i++) {
            if (nums[i] == 0) zeros++;
            if (i >= mid && nums[i - mid] == 0) zeros--;
            if (i >= mid - 1 && zeros <= k) { ok = true; break; }
        }
        if (ok) lo = mid;
        else hi = mid - 1;
    }
    return lo;
}`,
      py: `def longest_ones_with_flips(nums, k):
    # 二分长度 length：检查是否存在长 length 的窗口，窗口里 0 的个数不超过 k
    n = len(nums)
    lo, hi = 0, n
    while lo < hi:
        mid = lo + (hi - lo + 1) // 2
        zeros = 0
        ok = False
        for i in range(n):
            if nums[i] == 0:
                zeros += 1
            if i >= mid and nums[i - mid] == 0:
                zeros -= 1
            if i >= mid - 1 and zeros <= k:
                ok = True
                break
        if ok:
            lo = mid
        else:
            hi = mid - 1
    return lo`,
      idea: ["长度越长越难满足「窗口里 0 不超过 `k` 个」，单调。", "判定：滑窗统计长度为 `len` 的窗口内 0 的个数，不超过 `k` 就说明这段可以全部翻成 1。", "二分出最大的可行长度。"],
      time: "O(n log n)",
      space: "O(1)",
      methodName: "二分答案 + 滑窗判定"
    },

    /* ---------------- 10. 至多k种不同元素的最长连续段 ---------------- */
    {
      id: "bx2-max-distinct-window",
      title: "至多k种不同元素的最长连续段",
      difficulty: "中等",
      fn: "longest_window_with_kinds",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`，求一段**连续子数组**，其中不同整数的种类数不超过 `k`，返回这样的子数组的最大长度。",
      constraints: ["1 <= nums.length <= 60", "0 <= nums[i] <= 15", "1 <= k <= 4"],
      notes: ["[1,2,1,2] 只含 1 和 2 两种数，长度 4；再往右加 3 就有三种数了，所以答案是 4。", "全是 5，一种数就够，整段都合法，答案 3。", "只有 1 种数上限，而数组里 1、2、3 各一个，最长只能取一个元素，答案 1。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const kinds = r.pick([2, 3, 5, 9]);
        const v = [];
        for (let t = 0; t < n; t++) v.push(r.int(0, kinds));
        return [v, r.int(1, 4)];
      },
      edges: [
        [[1, 2, 1, 2, 3], 2],
        [[5, 5, 5], 1],
        [[1, 2, 3], 1],
        [[0, 0, 1, 1, 0], 3],
        [[7], 2]
      ],
      cpp: `int longest_window_with_kinds(vector<int>& nums, int k) {
    int n = (int)nums.size();
    // 二分长度 len：检查是否存在长 len 的窗口，其中不同元素种类数 <= k
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo + 1) / 2;
        vector<int> cnt(32, 0);
        int left = 0, kinds = 0;
        bool ok = false;
        for (int i = 0; i < n; i++) {
            if (cnt[nums[i]] == 0) kinds++;
            cnt[nums[i]]++;
            if (i - left + 1 > mid) {
                cnt[nums[left]]--;
                if (cnt[nums[left]] == 0) kinds--;
                left++;
            }
            if (i - left + 1 == mid && kinds <= k) { ok = true; break; }
        }
        if (ok) lo = mid;
        else hi = mid - 1;
    }
    return lo;
}`,
      py: `def window_kinds_ok(nums, length, k):
    n = len(nums)
    left = 0
    kinds = 0
    cnt = {}
    for i in range(n):
        v = nums[i]
        if cnt.get(v, 0) == 0:
            kinds += 1
        cnt[v] = cnt.get(v, 0) + 1
        if i - left + 1 > length:
            out = nums[left]
            cnt[out] -= 1
            if cnt[out] == 0:
                kinds -= 1
            left += 1
        if i - left + 1 == length and kinds <= k:
            return True
    return False


def longest_window_with_kinds(nums, k):
    # 二分长度 length：检查是否存在长 length 的窗口，其中不同元素种类数 <= k
    n = len(nums)
    lo, hi = 0, n
    while lo < hi:
        mid = lo + (hi - lo + 1) // 2
        if window_kinds_ok(nums, mid, k):
            lo = mid
        else:
            hi = mid - 1
    return lo`,
      idea: ["子段越长越难把不同种类数控制在 `k` 以内，单调。", "二分长度，用滑窗 + 计数表判断是否存在长度为 `len` 且种类数 ≤ `k` 的窗口。", "二分出最后一个可行的长度。"],
      time: "O(n log n)",
      space: "O(max(nums))",
      methodName: "二分答案 + 滑窗判定"
    },

    /* ---------------- 11. 所有数对距离中第k大的值 ---------------- */
    {
      id: "bx2-kth-largest-pair-distance",
      title: "所有数对距离中第k大的值",
      difficulty: "困难",
      fn: "kth_largest_pair_distance",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，把所有下标对 `i < j` 的 `|nums[i] - nums[j]|` 从大到小排列，返回第 `k` 大的那个值（`k` 从 1 开始，保证不超过数对总数且至少为 1）。",
      constraints: ["2 <= nums.length <= 30", "0 <= nums[i] <= 60", "1 <= k <= n*(n-1)/2"],
      notes: ["距离只有 3（4-1）、2、2、1、1、1，第 1 大是 3。", "距离排序后是 3、2、2、1、1、1，第 6 大是 1。", "三个数都相等，所有距离都是 0，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(2, 30);
        const nums = r.arr(n, 0, 60);
        const pairs = n * (n - 1) / 2;
        return [nums, r.int(1, pairs)];
      },
      edges: [
        [[1, 2, 3, 4], 1],
        [[1, 2, 3, 4], 6],
        [[5, 5, 5], 3],
        [[0, 10], 1],
        [[0, 10], 2]
      ],
      cpp: `int kth_largest_pair_distance(vector<int>& nums, int k) {
    vector<int> a = nums;
    sort(a.begin(), a.end());
    int n = (int)a.size();
    // 二分距离 d：距离 >= d 的数对个数 >= k 时，第 k 大 >= d
    int lo = 0, hi = a[n - 1] - a[0] + 1;   // hi 一定不可行
    while (lo + 1 < hi) {
        int mid = lo + (hi - lo) / 2;
        // 双指针数一数距离 >= mid 的数对个数
        int cnt = 0, j = 1;
        for (int i = 0; i < n; i++) {
            if (j <= i) j = i + 1;
            while (j < n && a[j] - a[i] < mid) j++;
            cnt += n - j;
        }
        if (cnt >= k) lo = mid;
        else hi = mid;
    }
    return lo;
}`,
      py: `def count_pairs_at_least(a, d):
    # a 已升序：对每个 i，数出满足 a[j] - a[i] >= d 的 j 的个数
    n = len(a)
    cnt = 0
    j = 1
    for i in range(n):
        if j <= i:
            j = i + 1
        while j < n and a[j] - a[i] < d:
            j += 1
        cnt += n - j
    return cnt


def kth_largest_pair_distance(nums, k):
    a = sorted(nums)
    lo, hi = 0, a[-1] - a[0] + 1
    while lo + 1 < hi:
        mid = lo + (hi - lo) // 2
        if count_pairs_at_least(a, mid) >= k:
            lo = mid
        else:
            hi = mid
    return lo`,
      idea: ["「距离 ≥ d 的数对个数」随 `d` 增大而减少，单调。", "第 `k` 大的距离就是满足「距离 ≥ d 的数对至少 `k` 个」的最大 `d`。", "排序后用双指针在 O(n) 内数出距离 ≥ d 的数对个数，外层二分 `d`。"],
      time: "O(n log n + n log V)",
      space: "O(n)",
      methodName: "二分答案 + 双指针计数"
    },

    /* ---------------- 12. 最大的H指数 ---------------- */
    {
      id: "bx2-h-index",
      title: "最大的H指数",
      difficulty: "简单",
      fn: "h_index",
      params: [["citations", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `citations`，`citations[i]` 表示第 `i` 篇论文被引用的次数。定义 H 指数为最大的 `h`，使得**至少有 `h` 篇论文的引用次数都不少于 `h`**。求这个最大的 `h`。",
      constraints: ["1 <= citations.length <= 40", "0 <= citations[i] <= 20"],
      notes: ["引用次数 ≥ 3 的有 3、6、5 共 3 篇，满足 h=3；h=4 时只有 3 篇够，所以答案是 3。", "唯一一篇引用 0 次，h 只能是 0。", "四篇都引用 10 次以上，h 最多取到 4，答案 4。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        if (i % 3 === 0) return [r.arr(n, 0, 20)];
        if (i % 3 === 1) return [r.arr(n, 0, 5)];
        return [r.arr(n, 0, 40)];
      },
      edges: [
        [[3, 0, 6, 1, 5]],
        [[0]],
        [[10, 10, 10, 10]],
        [[1, 1, 1]],
        [[2, 2, 2, 2, 2]]
      ],
      cpp: `int h_index(vector<int>& citations) {
    // 二分 h：数一数引用次数 >= h 的论文有几篇，够 h 篇就说明 h 可行
    int n = (int)citations.size();
    int lo = 0, hi = n + 1;   // hi 一定不可行
    while (lo + 1 < hi) {
        int mid = lo + (hi - lo) / 2;
        int cnt = 0;
        for (int c : citations) if (c >= mid) cnt++;
        if (cnt >= mid) lo = mid;
        else hi = mid;
    }
    return lo;
}`,
      py: `def h_index(citations):
    # 二分 h：数一数引用次数 >= h 的论文有几篇，够 h 篇就说明 h 可行
    n = len(citations)
    lo, hi = 0, n + 1
    while lo + 1 < hi:
        mid = lo + (hi - lo) // 2
        cnt = 0
        for c in citations:
            if c >= mid:
                cnt += 1
        if cnt >= mid:
            lo = mid
        else:
            hi = mid
    return lo`,
      idea: ["`h` 越大，要求「引用次数 ≥ h」的论文越多，越难满足，单调。", "判定：统计引用次数不少于 `h` 的论文篇数，是否也至少为 `h`。", "二分出最后一个可行的 `h`。"],
      time: "O(n log n)",
      space: "O(1)",
      methodName: "二分答案"
    },

    /* ---------------- 13. 第k大的连续子数组和 ---------------- */
    {
      id: "bx2-kth-largest-subarray-sum",
      title: "第k大的连续子数组和",
      difficulty: "困难",
      fn: "kth_largest_subarray_sum",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个**正整数**数组 `nums`，把所有非空连续子数组的元素和从大到小排列，返回第 `k` 大的那个和（`k` 从 1 开始，保证不超过子数组总数）。",
      constraints: ["1 <= nums.length <= 30", "1 <= nums[i] <= 50", "1 <= k <= n*(n+1)/2"],
      notes: ["子数组和是 1、2、3、3、5、6，从大到小排第 3 个是 3。", "只有一个子数组，答案 5。", "子数组和是 2、2、2、4、4、6，第 2 大是 4。"],
      gen: function (r, i) {
        const n = r.int(1, 30);
        const nums = r.arr(n, 1, 50);
        return [nums, r.int(1, n * (n + 1) / 2)];
      },
      edges: [
        [[1, 2, 3], 3],
        [[5], 1],
        [[2, 2, 2], 2],
        [[1, 1], 3],
        [[10, 20], 1]
      ],
      cpp: `long long kth_largest_subarray_sum(vector<int>& nums, int k) {
    int n = (int)nums.size();
    long long total = 0;
    for (int x : nums) total += x;
    // 二分答案 x：「和 >= x 的连续子数组」个数 >= k 时，第 k 大 >= x
    long long lo = 1, hi = total + 1;   // hi 一定不可行
    while (lo + 1 < hi) {
        long long mid = lo + (hi - lo) / 2;
        // 正数数组：双指针数出和 >= mid 的子数组个数
        long long cnt = 0, sum = 0;
        int r = 0;
        for (int l = 0; l < n; l++) {
            while (r < n && sum < mid) {
                sum += nums[r];
                r++;
            }
            if (sum >= mid) cnt += n - r + 1;
            sum -= nums[l];
        }
        if (cnt >= k) lo = mid;
        else hi = mid;
    }
    return lo;
}`,
      py: `def kth_largest_subarray_sum(nums, k):
    n = len(nums)
    total = sum(nums)
    # 二分答案 x：「和 >= x 的连续子数组」个数 >= k 时，第 k 大 >= x
    lo, hi = 1, total + 1
    while lo + 1 < hi:
        mid = lo + (hi - lo) // 2
        # 正数数组：双指针数出和 >= mid 的子数组个数
        cnt = 0
        s = 0
        r = 0
        for l in range(n):
            while r < n and s < mid:
                s += nums[r]
                r += 1
            if s >= mid:
                cnt += n - r + 1
            s -= nums[l]
        if cnt >= k:
            lo = mid
        else:
            hi = mid
    return lo`,
      idea: ["「和 ≥ x 的子数组个数」随 `x` 增大而减少，单调。", "第 `k` 大的子数组和，就是满足「和 ≥ x 的子数组至少 `k` 个」的最大 `x`。", "因为元素都是正数，用双指针可以在 O(n) 内数出和 ≥ x 的子数组个数，外层二分 `x`。"],
      time: "O(n log sum(nums))",
      space: "O(1)",
      methodName: "二分答案 + 双指针计数"
    },

    /* ---------------- 14. 元素和不超过目标值的最长连续段 ---------------- */
    {
      id: "bx2-longest-sum-le-target",
      title: "元素和不超过目标值的最长连续段",
      difficulty: "简单",
      fn: "longest_sum_within",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个正整数数组 `nums` 和一个非负整数 `target`，求**元素之和不超过 `target`** 的连续子数组的最大长度。",
      constraints: ["1 <= nums.length <= 60", "1 <= nums[i] <= 20", "0 <= target <= 200"],
      notes: ["长度 3 的 [1,2,3] 和为 6，正好不超过 6；任何长度 4 的子数组和都超过 6，所以答案是 3。", "每个元素都是 5，超过 target 4，一个都取不了，答案 0。", "全取也只有 4，不超过 100，答案 4。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        if (i % 3 === 0) return [r.arr(n, 1, 20), r.int(0, 200)];
        if (i % 3 === 1) return [r.arr(n, 1, 5), r.int(0, 15)];
        return [r.arr(n, 1, 20), r.int(0, 8)];
      },
      edges: [
        [[1, 2, 3, 4, 5], 6],
        [[5, 5, 5], 4],
        [[1, 1, 1, 1], 100],
        [[3], 2],
        [[2, 3, 1, 2, 4, 3], 7]
      ],
      cpp: `int longest_sum_within(vector<int>& nums, int target) {
    // 二分长度 len：检查是否存在长 len 的窗口，元素和不超过 target
    int n = (int)nums.size();
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo + 1) / 2;
        long long sum = 0;
        bool ok = false;
        for (int i = 0; i < n; i++) {
            sum += nums[i];
            if (i >= mid) sum -= nums[i - mid];
            if (i >= mid - 1 && sum <= target) { ok = true; break; }
        }
        if (ok) lo = mid;
        else hi = mid - 1;
    }
    return lo;
}`,
      py: `def longest_sum_within(nums, target):
    # 二分长度 length：检查是否存在长 length 的窗口，元素和不超过 target
    n = len(nums)
    lo, hi = 0, n
    while lo < hi:
        mid = lo + (hi - lo + 1) // 2
        s = 0
        ok = False
        for i in range(n):
            s += nums[i]
            if i >= mid:
                s -= nums[i - mid]
            if i >= mid - 1 and s <= target:
                ok = True
                break
        if ok:
            lo = mid
        else:
            hi = mid - 1
    return lo`,
      idea: ["因为元素都是正数，段越长和越大，越容易超过 `target`，单调。", "二分长度，用滑窗求出每个长度为 `len` 的窗口和，只要有不超过 `target` 的就可行。", "二分出最后一个可行的长度。"],
      time: "O(n log n)",
      space: "O(1)",
      methodName: "二分答案 + 滑窗判定"
    },

    /* ---------------- 15. 两两配对后最小对和的最大值 ---------------- */
    {
      id: "bx2-max-pair-min-sum",
      title: "两两配对后最小对和的最大值",
      difficulty: "中等",
      fn: "max_min_pair_sum",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个长度为偶数 `n` 的整数数组 `nums`，把它分成 `n/2` 对（每个元素恰好用一次），每对的和记为对和。求所有配对方案中，**最小的对和**的最大可能值。",
      constraints: ["2 <= nums.length <= 40", "nums.length 是偶数", "-50 <= nums[i] <= 50"],
      notes: ["最优配法是 (2,8) 与 (3,5)，两个对和是 10 和 8，最小值 8；其它配法的最小对和都更小，所以答案是 8。", "只有一对，对和就是 3。", "最优配法是 (-5,4) 与 (-1,2)，对和是 -1 和 1，最小值 -1。"],
      gen: function (r, i) {
        const n = 2 * r.int(1, 20);
        if (i % 3 === 0) return [r.arr(n, -50, 50)];
        if (i % 3 === 1) return [r.arr(n, 0, 100)];
        return [r.arr(n, -20, 20)];
      },
      edges: [
        [[3, 5, 2, 8]],
        [[1, 2]],
        [[-5, -1, 2, 4]],
        [[4, 4, 4, 4]],
        [[-10, 10, -10, 10]]
      ],
      cpp: `bool can_pair_all_at_least(vector<int>& a, int x) {
    // 排序后：最小的元素必须和最大的元素配；某一步配不上，最小的那个就没救了
    int i = 0, j = (int)a.size() - 1;
    while (i < j) {
        if (a[i] + a[j] >= x) {
            i++;
            j--;
        } else {
            return false;
        }
    }
    return true;
}

int max_min_pair_sum(vector<int>& nums) {
    vector<int> a = nums;
    sort(a.begin(), a.end());
    // 二分最小的对和 x：看能否让每一对的和都 >= x
    int lo = -1000, hi = 1001;   // hi 一定不可行
    while (lo + 1 < hi) {
        int mid = lo + (hi - lo) / 2;
        if (can_pair_all_at_least(a, mid)) lo = mid;
        else hi = mid;
    }
    return lo;
}`,
      py: `def can_pair_all_at_least(a, x):
    # 排序后：最小的元素必须和最大的元素配；某一步配不上，最小的那个就没救了
    i, j = 0, len(a) - 1
    while i < j:
        if a[i] + a[j] >= x:
            i += 1
            j -= 1
        else:
            return False
    return True


def max_min_pair_sum(nums):
    a = sorted(nums)
    # 二分最小的对和 x：看能否让每一对的和都 >= x
    lo, hi = -1000, 1001
    while lo + 1 < hi:
        mid = lo + (hi - lo) // 2
        if can_pair_all_at_least(a, mid):
            lo = mid
        else:
            hi = mid
    return lo`,
      idea: ["最小的对和越大越难满足，单调。", "判定「能否让每对的和都 ≥ x」：排序后让最小的元素去配最大的元素，若这样都够不到 `x`，最小的元素配谁都失败，直接不可行。", "二分出最大的可行 `x`。"],
      time: "O(n log n + n log V)",
      space: "O(n)",
      methodName: "二分答案 + 贪心配对"
    },

    /* ---------------- 16. 建k座电站后最小电量的最大化 ---------------- */
    {
      id: "bx2-max-power-min-city",
      title: "建k座电站后最大化的最小电量",
      difficulty: "困难",
      fn: "max_min_power",
      params: [["nums", "int[]"], ["r", "int"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "一条线上有 `n` 个城市，第 `i` 个城市当前电量是 `nums[i]`。可以新建 `k` 座电站，把电站建在某个城市位置，它会给**距离不超过 `r`** 的所有城市各加 `1` 点电（建在同一位置可以叠加）。求所有城市电量最小值能提升到的最大值。",
      constraints: ["1 <= nums.length <= 30", "0 <= nums[i] <= 200", "0 <= r <= 4", "0 <= k <= 60"],
      notes: ["城市 0 和城市 4 相距 4，半径 1 的电站没法同时照顾到；要让城市 4 从 0 涨到 2 得两座电站都盖住它，城市 0 就没人管了，所以最小电量最多提到 1。", "只有一座城市，每座电站都加在它身上，3 座电站让它从 5 涨到 8。", "没有电站可建，最小值就是原本的 3。"],
      gen: function (r, i) {
        const n = r.int(1, 30);
        return [r.arr(n, 0, 200), r.int(0, 4), r.int(0, 60)];
      },
      edges: [
        [[1, 2, 4, 5, 0], 1, 2],
        [[5], 0, 3],
        [[3, 3], 2, 0],
        [[0, 0, 0], 1, 0],
        [[10, 10, 10, 10, 10], 2, 5]
      ],
      cpp: `int max_min_power(vector<int>& nums, int r, int k) {
    int n = (int)nums.size();
    int mx = 0;
    for (int v : nums) if (v > mx) mx = v;
    // 二分最小电量 x：最多只能加 k 点，所以答案不会超过 mx + k
    long long lo = 0, hi = mx + k + 1;   // hi 一定做不到
    while (lo + 1 < hi) {
        long long mid = lo + (hi - lo) / 2;
        // 判定：从前往后贪心建电站，用差分数组维护每个城市收到的加成
        vector<int> diff(n + 1, 0);
        long long active = 0, used = 0;
        bool ok = true;
        for (int i = 0; i < n; i++) {
            active += diff[i];
            long long cur = nums[i] + active;
            if (cur < mid) {
                long long need = mid - cur;
                used += need;
                if (used > k) { ok = false; break; }
                // 电站建在 i + r，覆盖 [i, i + 2r]
                active += need;
                int end = i + 2 * r;
                if (end + 1 <= n) diff[end + 1] -= (int)need;
            }
        }
        if (ok) lo = mid;
        else hi = mid;
    }
    return (int)lo;
}`,
      py: `def city_power_ok(nums, r, k, x):
    n = len(nums)
    # diff 记录电站加成的差分数组，active 是当前位置收到的总加成
    diff = [0] * (n + 1)
    active = 0
    used = 0
    for i in range(n):
        active += diff[i]
        cur = nums[i] + active
        if cur < x:
            need = x - cur
            used += need
            if used > k:
                return False
            # 电站建在 i + r，覆盖 [i, i + 2r]
            active += need
            end = i + 2 * r
            if end + 1 <= n:
                diff[end + 1] -= need
    return True


def max_min_power(nums, r, k):
    # 二分最小电量 x：最多能加 k 点，所以答案不会超过最大值 + k
    lo, hi = 0, max(nums) + k + 1
    while lo + 1 < hi:
        mid = lo + (hi - lo) // 2
        if city_power_ok(nums, r, k, mid):
            lo = mid
        else:
            hi = mid
    return lo`,
      idea: ["最小电量越大越难达成，单调。", "判定从前往后贪心：某个城市电量不够时，电站一定建在能覆盖它的最右位置 `i + r`，这样对右边更划算。", "用差分数组维护每个位置收到的加成，统计电站总数是否不超过 `k`。", "二分出最大的可行最小值。"],
      time: "O(n log(max+k))",
      space: "O(n)",
      methodName: "二分答案 + 贪心差分"
    },

    /* ---------------- 17. 最多加k次后数组的最大中位数 ---------------- */
    {
      id: "bx2-max-median-after-adds",
      title: "最多加k次后数组的最大中位数",
      difficulty: "困难",
      fn: "max_median_after_adds",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定非负整数数组 `nums` 和操作次数 `k`。每次操作可以把任意一个元素加 `1`，最多操作 `k` 次。规定数组的**中位数**是升序排列后下标为 `(n-1)/2` 的元素（`n` 为偶数时取靠前的那个）。求操作后中位数的最大值。",
      constraints: ["1 <= nums.length <= 21", "0 <= nums[i] <= 100", "0 <= k <= 300"],
      notes: ["中位数下标是 1。把 2 加到 3（花 1 次），数组变成 1,3,3,4，下中位数是 3；想让它到 4 至少要 3 次，所以答案是 3。", "中位数就是最小值，把 1 加到 2 花 1 次，得到 2,2；再到 3 需要 3 次，答案 2。", "要把 3 个 1 的下中位数抬到 2 需要把后两个各加一次，共 2 次，答案 2；到 3 需要 4 次超过 3。"],
      gen: function(r, i) {
        const n = r.int(1, 21);
        if (i % 3 === 0) return [r.arr(n, 0, 100), r.int(0, 300)];
        if (i % 3 === 1) return [r.arr(n, 0, 10), r.int(0, 20)];
        const v = r.arr(n, 50, 60);
        return [v, r.int(0, 200)];
      },
      edges: [
        [[1, 2, 3, 4], 1],
        [[1, 2], 2],
        [[1, 1, 1], 3],
        [[0, 0, 0, 0, 0], 40],
        [[100], 5]
      ],
      cpp: `int max_median_after_adds(vector<int>& nums, int k) {
    vector<int> a = nums;
    sort(a.begin(), a.end());
    int n = (int)a.size();
    int m = (n - 1) / 2;   // 中位数下标（下中位数）
    // 二分中位数 x：把 a[m..n-1] 补齐到 x 的代价不超过 k 就可行
    int lo = a[m], hi = a[n - 1] + k + 1;   // hi 一定做不到
    while (lo + 1 < hi) {
        int mid = lo + (hi - lo) / 2;
        long long cost = 0;
        for (int i = m; i < n; i++) {
            if (a[i] < mid) cost += mid - a[i];
        }
        if (cost <= k) lo = mid;
        else hi = mid;
    }
    return lo;
}`,
      py: `def max_median_after_adds(nums, k):
    a = sorted(nums)
    n = len(a)
    m = (n - 1) // 2   # 中位数下标（下中位数）
    # 二分中位数 x：把 a[m..n-1] 补齐到 x 的代价不超过 k 就可行
    lo, hi = a[m], a[-1] + k + 1
    while lo + 1 < hi:
        mid = lo + (hi - lo) // 2
        cost = 0
        for i in range(m, n):
            if a[i] < mid:
                cost += mid - a[i]
        if cost <= k:
            lo = mid
        else:
            hi = mid
    return lo`,
      idea: ["先排序。要让中位数 ≥ `x`，只需要让从下标 `(n-1)/2` 开始的元素都不小于 `x`。", "最小代价是把这些元素里小于 `x` 的补到 `x`，代价 `Σ max(0, x - a[i])`。", "代价随 `x` 单调递增，二分出不超过 `k` 的最大 `x`。"],
      time: "O(n log n + n log V)",
      space: "O(n)",
      methodName: "二分答案 + 排序"
    },

    /* ---------------- 18. 移走m块石头后最小跳跃距离的最大值 ---------------- */
    {
      id: "bx2-remove-stones-max-jump",
      title: "移走m块石头后最小跳跃距离的最大值",
      difficulty: "困难",
      fn: "max_min_jump_after_removal",
      params: [["stones", "int[]"], ["m", "int"]],
      ret: "int",
      cases: 32,
      intro: "一条河上有若干块石头，`stones` 是从起点到终点（含起点和终点）所有落脚点的升序坐标。最多可以搬走 `m` 块**中间的**石头（首尾不能搬），人要从起点依次踩到终点。求搬完后**相邻两次落脚的最小距离**的最大值。",
      constraints: ["2 <= stones.length <= 12", "0 = stones[0] < stones[1] < ... < stones[n-1] <= 60", "0 <= m <= n-2"],
      notes: ["搬走 2 和 14 后落脚点是 0、11、17、21、25，相邻间距 11、6、4、4，最小值是 4；搬走 2 和 11 最小间距只有 3，所以答案是 4。", "没有中间石头可搬，最小间距就是两端距离 5。", "搬走 1 和 2 后从 0 直接跳到 3，间距是 3。"],
      gen: function (r, i) {
        const n = r.int(2, 12);
        const stones = [0];
        for (let t = 1; t < n; t++) stones.push(stones[t - 1] + r.int(1, 6));
        const m = r.int(0, Math.min(3, n - 2));
        return [stones, m];
      },
      edges: [
        [[0, 2, 11, 14, 17, 21, 25], 2],
        [[0, 5], 0],
        [[0, 1, 2, 3], 2],
        [[0, 10, 20], 1],
        [[0, 4, 8, 12], 1]
      ],
      cpp: `int max_min_jump_after_removal(vector<int>& stones, int m) {
    int n = (int)stones.size();
    // 二分最小跳跃距离 d
    int lo = 1, hi = stones[n - 1] - stones[0] + 1;   // hi 一定不行
    while (lo + 1 < hi) {
        int mid = lo + (hi - lo) / 2;
        // 贪心：从前往后尽量保留石头，间距不足 mid 的就搬走
        vector<int> kept;
        kept.push_back(stones[0]);
        int removed = 0;
        for (int i = 1; i + 1 < n; i++) {
            if (stones[i] - kept[(int)kept.size() - 1] < mid) removed++;
            else kept.push_back(stones[i]);
        }
        // 末段太短时，把最后保留的中间石头也搬走
        while ((int)kept.size() > 1 && stones[n - 1] - kept[(int)kept.size() - 1] < mid) {
            kept.pop_back();
            removed++;
        }
        bool ok = removed <= m && stones[n - 1] - kept[(int)kept.size() - 1] >= mid;
        if (ok) lo = mid;
        else hi = mid;
    }
    return lo;
}`,
      py: `def jump_ok(stones, m, d):
    # 贪心：从前往后尽量保留石头，间距不足 d 的就搬走
    n = len(stones)
    kept = [stones[0]]
    removed = 0
    for i in range(1, n - 1):
        if stones[i] - kept[-1] < d:
            removed += 1
        else:
            kept.append(stones[i])
    # 末段太短时，把最后保留的中间石头也搬走
    while len(kept) > 1 and stones[-1] - kept[-1] < d:
        kept.pop()
        removed += 1
    return removed <= m and stones[-1] - kept[-1] >= d


def max_min_jump_after_removal(stones, m):
    lo, hi = 1, stones[-1] - stones[0] + 1
    while lo + 1 < hi:
        mid = lo + (hi - lo) // 2
        if jump_ok(stones, m, mid):
            lo = mid
        else:
            hi = mid
    return lo`,
      idea: ["最小跳跃距离越大越难达成，单调。", "判定：贪心从起点往后走，间距不足 `d` 的石头就搬走（能保留就保留，让落脚点尽量靠左），最后再处理末段。", "统计搬走的石头数不超过 `m` 即可行，二分出最大的可行 `d`。"],
      time: "O(n log L)",
      space: "O(n)",
      methodName: "二分答案 + 贪心"
    },

    /* ---------------- 19. 预算内能让两串相等的最长子串 ---------------- */
    {
      id: "bx2-max-substring-budget-equal",
      title: "预算内能让两串相等的最长子串",
      difficulty: "中等",
      fn: "longest_equal_substring_budget",
      params: [["s", "string"], ["t", "string"], ["max_cost", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定两个长度相同的字符串 `s`、`t` 和预算 `max_cost`。把 `s[i]` 改成 `t[i]` 需要花费 `|s[i] - t[i]|`（按字母编码差的绝对值）。求 `s` 中一段**连续子串**的最大长度，使得把这段子串改成和 `t` 相同位置一样时，总花费不超过 `max_cost`。",
      constraints: ["1 <= s.length = t.length <= 60", "s、t 只含小写字母", "0 <= maxCost <= 300"],
      notes: ["把 abc 改成 bcd 花费 1+1+1=3，正好用完预算；改 4 个字符要 1+1+1+2=5，超过预算，所以答案是 3。", "abcd 与 cdef 每一位差都是 2，只能改 1 位（花费 2），所以答案是 1。", "两串完全一样，不用花钱，整串都是答案，长度 3。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const s = r.str(n, "abcdef");
        const t = r.str(n, "abcdef");
        return [s, t, r.int(0, 300)];
      },
      edges: [
        ["abcd", "bcdf", 3],
        ["abcd", "cdef", 3],
        ["abc", "abc", 0],
        ["abc", "xyz", 100],
        ["aaaa", "aaab", 1]
      ],
      cpp: `int longest_equal_substring_budget(string& s, string& t, int maxCost) {
    // 二分长度 len：检查是否存在长 len 的窗口，修改总代价不超过 maxCost
    int n = (int)s.size();
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo + 1) / 2;
        long long cost = 0;
        bool ok = false;
        for (int i = 0; i < n; i++) {
            int d = (int)s[i] - (int)t[i];
            if (d < 0) d = -d;
            cost += d;
            if (i >= mid) {
                int r = (int)s[i - mid] - (int)t[i - mid];
                if (r < 0) r = -r;
                cost -= r;
            }
            if (i >= mid - 1 && cost <= maxCost) { ok = true; break; }
        }
        if (ok) lo = mid;
        else hi = mid - 1;
    }
    return lo;
}`,
      py: `def longest_equal_substring_budget(s, t, maxCost):
    # 二分长度 length：检查是否存在长 length 的窗口，修改总代价不超过 maxCost
    n = len(s)
    lo, hi = 0, n
    while lo < hi:
        mid = lo + (hi - lo + 1) // 2
        cost = 0
        ok = False
        for i in range(n):
            cost += abs(ord(s[i]) - ord(t[i]))
            if i >= mid:
                cost -= abs(ord(s[i - mid]) - ord(t[i - mid]))
            if i >= mid - 1 and cost <= maxCost:
                ok = True
                break
        if ok:
            lo = mid
        else:
            hi = mid - 1
    return lo`,
      idea: ["子串越长，要改的字符越多、总代价越大，单调。", "先算出每一位的修改代价，二分长度，用滑窗求每个窗口的代价和，不超过 `max_cost` 就可行。", "二分出最大的可行长度。"],
      time: "O(n log n)",
      space: "O(1)",
      methodName: "二分答案 + 滑窗判定"
    },

    /* ---------------- 20. 长度为L的连续段内最小元素间距的最大值 ---------------- */
    {
      id: "bx2-max-min-window-gap",
      title: "长度为L的连续段内最小元素间距的最大值",
      difficulty: "困难",
      fn: "max_min_pair_gap_in_window",
      params: [["nums", "int[]"], ["window_len", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `window_len`（`2 <= window_len <= nums.length`）。对每一个长度为 `window_len` 的连续子数组，先把它里面的元素升序排列，记**相邻元素差的最小值**为该段的「最小间距」。求所有长度为 `window_len` 的连续段中，最小间距的最大值。",
      constraints: ["2 <= nums.length <= 30", "2 <= window_len <= nums.length", "0 <= nums[i] <= 60"],
      notes: ["[1,5,9] 的间距是 4 和 4，最小 4；[5,9,20] 的间距是 4 和 11，最小 4，所以答案是 4。", "两个 4 相同，间距是 0。", "三个长度 2 的窗口间距分别是 9、6、8，最大的是 9。"],
      gen: function (r, i) {
        const n = r.int(2, 30);
        const L = r.int(2, Math.min(n, 8));
        return [r.arr(n, 0, 60), L];
      },
      edges: [
        [[1, 5, 9, 20], 3],
        [[4, 4], 2],
        [[10, 1, 7, 15], 2],
        [[0, 0, 0], 3],
        [[1, 2, 3, 4], 4]
      ],
      cpp: `int max_min_pair_gap_in_window(vector<int>& nums, int window_len) {
    int n = (int)nums.size();
    int mn = nums[0], mx = nums[0];
    for (int v : nums) {
        if (v < mn) mn = v;
        if (v > mx) mx = v;
    }
    // 二分间距 d：看有没有哪个长 window_len 的窗口内部两两间距都 >= d
    int lo = 0, hi = mx - mn + 1;   // hi 一定不行
    while (lo + 1 < hi) {
        int mid = lo + (hi - lo) / 2;
        bool ok = false;
        for (int i = 0; i + window_len <= n && !ok; i++) {
            vector<int> w;
            for (int t = i; t < i + window_len; t++) w.push_back(nums[t]);
            sort(w.begin(), w.end());
            bool good = true;
            for (int t = 1; t < window_len; t++) {
                if (w[t] - w[t - 1] < mid) { good = false; break; }
            }
            if (good) ok = true;
        }
        if (ok) lo = mid;
        else hi = mid;
    }
    return lo;
}`,
      py: `def window_gap_ok(nums, start, L, d):
    # 取出这个窗口排序，检查相邻差是否都 >= d
    w = sorted(nums[start:start + L])
    for i in range(1, L):
        if w[i] - w[i - 1] < d:
            return False
    return True


def max_min_pair_gap_in_window(nums, L):
    n = len(nums)
    lo, hi = 0, max(nums) - min(nums) + 1
    while lo + 1 < hi:
        mid = lo + (hi - lo) // 2
        ok = False
        for i in range(n - L + 1):
            if window_gap_ok(nums, i, L, mid):
                ok = True
                break
        if ok:
            lo = mid
        else:
            hi = mid
    return lo`,
      idea: ["间距越大越难满足，单调。", "判定：枚举每个长度为 `window_len` 的窗口，排序后检查相邻差是否都不小于 `d`。", "二分出最大的可行间距。"],
      time: "O(n * L log L * log V)",
      space: "O(L)",
      methodName: "二分答案 + 窗口排序检查"
    },

    /* ---------------- 21. 网格路径上最小格子的最大值 ---------------- */
    {
      id: "bx2-maximin-grid-path",
      title: "从左上到右下路径上最小格子的最大值",
      difficulty: "中等",
      fn: "max_min_path_value",
      params: [["mat", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非负整数矩阵 `mat`，从左上角 `(0,0)` 走到右下角 `(行数-1, 列数-1)`，每一步只能**向右或向下**走。路径的得分是路径上所有格子值的最小值。求所有路径中得分的最大值。",
      constraints: ["1 <= 行数, 列数 <= 8", "0 <= mat[i][j] <= 100"],
      notes: ["走 5→4→5→6→6 这条路，最小格子是 4；所有路径里没有更好的，答案 4。", "只有一个格子，路径得分就是它自己，答案 3。", "两条路径 1→2→4 和 1→3→4，最小值都是 1，答案 1。"],
      gen: function (r, i) {
        const rows = r.int(1, 8);
        const cols = r.int(1, 8);
        return [r.matrix(rows, cols, 0, 100)];
      },
      edges: [
        [[[5, 4, 5], [1, 2, 6], [7, 4, 6]]],
        [[[3]]],
        [[[1, 2], [3, 4]]],
        [[[9, 9], [9, 9]]],
        [[[0, 5], [5, 0]]]
      ],
      cpp: `int max_min_path_value(vector<vector<int>>& mat) {
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    // 二分路径最小值 x：只走值 >= x 的格子，看能否从左上走到右下
    int lo = 0, hi = 101;   // hi 一定不行
    while (lo + 1 < hi) {
        int mid = lo + (hi - lo) / 2;
        vector<vector<int>> ok;
        for (int i = 0; i < rows; i++) {
            vector<int> row;
            for (int j = 0; j < cols; j++) row.push_back(0);
            ok.push_back(row);
        }
        bool reach = false;
        if (mat[0][0] >= mid) {
            ok[0][0] = 1;
            for (int i = 0; i < rows; i++) {
                for (int j = 0; j < cols; j++) {
                    if (i == 0 && j == 0) continue;
                    if (mat[i][j] < mid) continue;
                    bool from = false;
                    if (i > 0 && ok[i - 1][j]) from = true;
                    if (j > 0 && ok[i][j - 1]) from = true;
                    if (from) ok[i][j] = 1;
                }
            }
            reach = ok[rows - 1][cols - 1] == 1;
        }
        if (reach) lo = mid;
        else hi = mid;
    }
    return lo;
}`,
      py: `def can_reach_with_min(mat, x):
    # 只走格子值 >= x 的格子，看能否从左上走到右下
    rows = len(mat)
    cols = len(mat[0])
    ok = [[False] * cols for _ in range(rows)]
    if mat[0][0] < x:
        return False
    ok[0][0] = True
    for i in range(rows):
        for j in range(cols):
            if i == 0 and j == 0:
                continue
            if mat[i][j] < x:
                continue
            if i > 0 and ok[i - 1][j]:
                ok[i][j] = True
            elif j > 0 and ok[i][j - 1]:
                ok[i][j] = True
    return ok[rows - 1][cols - 1]


def max_min_path_value(mat):
    lo, hi = 0, 101
    while lo + 1 < hi:
        mid = lo + (hi - lo) // 2
        if can_reach_with_min(mat, mid):
            lo = mid
        else:
            hi = mid
    return lo`,
      idea: ["路径得分越大越难达成，单调。", "判定「是否存在一条路径，路上所有格子都 ≥ x」：把小于 `x` 的格子当作障碍，用网格 DP 看能否从左上走到右下。", "二分出最大的可行得分。"],
      time: "O(R*C*log V)",
      space: "O(R*C)",
      methodName: "二分答案 + 网格可达性"
    },

    /* ---------------- 22. 预算内最多能造出的合金份数 ---------------- */
    {
      id: "bx2-max-alloys-with-budget",
      title: "预算内最多能造出的合金份数",
      difficulty: "中等",
      fn: "max_alloy_count",
      params: [["stock", "int[]"], ["cost", "int[]"], ["budget", "long long"]],
      ret: "int",
      cases: 32,
      intro: "造一份合金需要每种金属各 `1` 单位。现在第 `i` 种金属库存 `stock[i]` 单位，额外购买 1 单位要花 `cost[i]` 元，总预算 `budget` 元。求最多能造出多少份合金。",
      constraints: ["1 <= stock.length = cost.length <= 8", "0 <= stock[i] <= 40", "1 <= cost[i] <= 20", "0 <= budget <= 3000"],
      notes: ["造 3 份需要金属 0 再买 2 单位花 4 元、金属 1 再买 1 单位花 3 元，共 7 ≤ 10；造 4 份要 6+6=12 元，超预算，所以答案是 3。", "库存 10，预算 100 可以再买 20 单位，最多 30 份。", "库存为零且没有预算，一份都造不出，答案 0。"],
      gen: function (r, i) {
        const m = r.int(1, 8);
        return [r.arr(m, 0, 40), r.arr(m, 1, 20), r.int(0, 3000)];
      },
      edges: [
        [[1, 2], [2, 3], 10],
        [[10], [5], 100],
        [[0, 0], [1, 1], 0],
        [[40, 40], [20, 20], 100],
        [[0], [100], 0]
      ],
      cpp: `int max_alloy_count(vector<int>& stock, vector<int>& cost, long long budget) {
    int m = (int)stock.size();
    // 答案上限：每种金属单独能撑到的份数里最大的那个
    long long hi = 0;
    for (int i = 0; i < m; i++) {
        long long cap = (long long)stock[i] + budget / cost[i];
        if (cap > hi) hi = cap;
    }
    hi += 1;   // hi 一定做不到
    long long lo = 0;
    while (lo + 1 < hi) {
        long long mid = lo + (hi - lo) / 2;
        long long need = 0;
        for (int i = 0; i < m && need <= budget; i++) {
            if (mid > stock[i]) need += (mid - stock[i]) * cost[i];
        }
        if (need <= budget) lo = mid;
        else hi = mid;
    }
    return (int)lo;
}`,
      py: `def max_alloy_count(stock, cost, budget):
    m = len(stock)
    # 答案上限：每种金属单独能撑到的份数里最大的那个
    hi = 0
    for i in range(m):
        cap = stock[i] + budget // cost[i]
        if cap > hi:
            hi = cap
    hi += 1
    lo = 0
    while lo + 1 < hi:
        mid = lo + (hi - lo) // 2
        need = 0
        for i in range(m):
            if need > budget:
                break
            if mid > stock[i]:
                need += (mid - stock[i]) * cost[i]
        if need <= budget:
            lo = mid
        else:
            hi = mid
    return lo`,
      idea: ["份数越多，需要额外采购的金属越多，花费越大，单调。", "判定：造 `x` 份的总花费是 `Σ max(0, x - stock[i]) * cost[i]`，不超过 `budget` 即可行。", "二分出最大的可行份数。"],
      time: "O(m log (stock+budget))",
      space: "O(1)",
      methodName: "二分答案"
    },

    /* ---------------- 23. 对应位置之差中第k大的值 ---------------- */
    {
      id: "bx2-kth-largest-paired-diff",
      title: "对应位置之差中第k大的值",
      difficulty: "中等",
      fn: "kth_largest_paired_diff",
      params: [["a", "int[]"], ["b", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定两个长度相同的整数数组 `a` 和 `b`，求出所有对应位置之差 `a[i] - b[i]`，把它们从大到小排列，返回第 `k` 大的值（`k` 从 1 开始）。",
      constraints: ["1 <= a.length = b.length <= 40", "-100 <= a[i], b[i] <= 100", "1 <= k <= a.length"],
      notes: ["差值是 3、0、-2，从大到小第 2 个是 0。", "差值只有一个 -1，第 1 大就是 -1。", "差值是 6、0，第 2 大是 0。"],
      gen: function (r, i) {
        const n = r.int(1, 30);
        return [r.arr(n, -100, 100), r.arr(n, -100, 100), r.int(1, n)];
      },
      edges: [
        [[5, 3, 8], [2, 3, 10], 2],
        [[1], [2], 1],
        [[7, 7], [1, 7], 2],
        [[0, 0], [0, 0], 1],
        [[100, -100], [-100, 100], 1]
      ],
      cpp: `int kth_largest_paired_diff(vector<int>& a, vector<int>& b, int k) {
    int n = (int)a.size();
    // 二分差值 d：「a[i] - b[i] >= d 的位置个数」>= k 时，第 k 大 >= d
    int mn = 1000000, mx = -1000000;
    for (int i = 0; i < n; i++) {
        int d = a[i] - b[i];
        if (d < mn) mn = d;
        if (d > mx) mx = d;
    }
    int lo = mn, hi = mx + 1;   // hi 一定不可行
    while (lo + 1 < hi) {
        int mid = lo + (hi - lo) / 2;
        int cnt = 0;
        for (int i = 0; i < n; i++) if (a[i] - b[i] >= mid) cnt++;
        if (cnt >= k) lo = mid;
        else hi = mid;
    }
    return lo;
}`,
      py: `def kth_largest_paired_diff(a, b, k):
    n = len(a)
    diffs = [a[i] - b[i] for i in range(n)]
    # 二分差值 d：差值 >= d 的位置个数 >= k 时，第 k 大 >= d
    lo, hi = min(diffs), max(diffs) + 1
    while lo + 1 < hi:
        mid = lo + (hi - lo) // 2
        cnt = 0
        for i in range(n):
            if diffs[i] >= mid:
                cnt += 1
        if cnt >= k:
            lo = mid
        else:
            hi = mid
    return lo`,
      idea: ["「差值 ≥ d 的位置个数」随 `d` 增大而减少，单调。", "第 `k` 大的差值就是满足「差值 ≥ d 的位置至少 `k` 个」的最大 `d`。", "二分 `d`，每次 O(n) 数一数即可。"],
      time: "O(n log V)",
      space: "O(1)",
      methodName: "二分答案"
    },

    /* ---------------- 24. 至少有k个字符串共享的最长前缀长度 ---------------- */
    {
      id: "bx2-max-shared-prefix-majority",
      title: "至少有k个字符串共享的最长前缀长度",
      difficulty: "中等",
      fn: "max_shared_prefix_len",
      params: [["strs", "string[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个字符串数组 `strs` 和整数 `k`，求最大的长度 `L`，使得**至少有 `k` 个字符串拥有完全相同的、长度为 `L` 的前缀**。空串的前缀长度按 `0` 算，因此答案至少是 `0`。",
      constraints: ["1 <= strs.length <= 15", "0 <= strs[i].length <= 20", "strs[i] 只含小写字母", "1 <= k <= strs.length"],
      notes: ["flower 和 flow 的最长公共前缀是 flow，共 4 个字符，所以至少 2 个字符串共享的最长前缀长度是 4。", "abc 和 abd 只在长度 2 的前缀 ab 上相同，长度 3 的前缀没有两个相同，答案 2。", "k = 1 时单个字符串自己就算数，最长的字符串长度是 1，答案 1。"],
      gen: function (r, i) {
        const n = r.int(1, 15);
        const strs = [];
        for (let t = 0; t < n; t++) strs.push(r.str(r.int(0, 20), "abc"));
        return [strs, r.int(1, n)];
      },
      edges: [
        [["flower", "flow", "flight"], 2],
        [["abc", "abd"], 2],
        [["a", "b"], 1],
        [["", ""], 2],
        [["abc", "abc", "xyz"], 2]
      ],
      cpp: `int max_shared_prefix_len(vector<string>& strs, int k) {
    int n = (int)strs.size(), maxLen = 0;
    for (auto& s : strs) if ((int)s.size() > maxLen) maxLen = (int)s.size();
    // 二分前缀长度 len：看有没有哪个前缀被至少 k 个字符串共享
    int lo = 0, hi = maxLen + 1;   // hi 一定不可行
    while (lo + 1 < hi) {
        int mid = lo + (hi - lo) / 2;
        bool ok = false;
        for (int i = 0; i < n && !ok; i++) {
            if ((int)strs[i].size() < mid) continue;
            string pre = strs[i].substr(0, mid);
            int cnt = 0;
            for (int j = 0; j < n; j++) {
                if ((int)strs[j].size() >= mid && strs[j].substr(0, mid) == pre) cnt++;
            }
            if (cnt >= k) ok = true;
        }
        if (ok) lo = mid;
        else hi = mid;
    }
    return lo;
}`,
      py: `def max_shared_prefix_len(strs, k):
    n = len(strs)
    maxLen = 0
    for s in strs:
        if len(s) > maxLen:
            maxLen = len(s)
    # 二分前缀长度 length：看有没有哪个前缀被至少 k 个字符串共享
    lo, hi = 0, maxLen + 1
    while lo + 1 < hi:
        mid = lo + (hi - lo) // 2
        ok = False
        for i in range(n):
            if len(strs[i]) < mid:
                continue
            pre = strs[i][:mid]
            cnt = 0
            for j in range(n):
                if len(strs[j]) >= mid and strs[j][:mid] == pre:
                    cnt += 1
            if cnt >= k:
                ok = True
                break
        if ok:
            lo = mid
        else:
            hi = mid
    return lo`,
      idea: ["前缀越长，能共享它的字符串越少，单调。", "二分长度 `L`，判定时枚举每个足够长的字符串，把它的前 `L` 个字符当候选前缀，数有多少个字符串的前缀和它相同。", "只要某个候选前缀的出现次数 ≥ `k` 就可行，二分出最大的可行 `L`。"],
      time: "O(n^2 * L * log L)",
      space: "O(L)",
      methodName: "二分答案 + 前缀计数"
    },

    /* ---------------- 25. 阶乘末尾零不超过k的最大n ---------------- */
    {
      id: "bx2-max-n-zero-count",
      title: "阶乘末尾零不超过k的最大n",
      difficulty: "简单",
      fn: "max_n_for_zero_count",
      params: [["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "记 `zeros(n)` 为 `n!` 末尾连续零的个数。给定非负整数 `k`，求满足 `zeros(n) <= k` 的**最大** `n`（约定 `0! = 1`，所以 `n = 0` 时 `zeros = 0`）。",
      constraints: ["0 <= k <= 10^8"],
      notes: ["5! 才有第一个末尾零，所以 n = 4 时仍是 0 个零，答案是 4。", "n = 5~9 的阶乘都只有 1 个末尾零，n = 10 时变成 2 个，所以答案是 9。", "25! 恰好 6 个末尾零，29! 仍是 6 个，30! 就变成 7 个了，答案是 29。"],
      gen: function (r, i) {
        if (i % 3 === 0) return [r.int(0, 100)];
        if (i % 3 === 1) return [r.int(0, 10000)];
        return [r.int(0, 100000000)];
      },
      edges: [
        [0],
        [1],
        [6],
        [100],
        [1000000]
      ],
      cpp: `long long trailing_zeros_of(long long n) {
    // 末尾零来自因数 5 的个数：n/5 + n/25 + n/125 + ...
    long long cnt = 0;
    while (n > 0) {
        n /= 5;
        cnt += n;
    }
    return cnt;
}

int max_n_for_zero_count(int k) {
    // 二分 n：zeros(n) 随 n 单调不减
    long long lo = 0, hi = (long long)5 * (k + 1) + 10;   // zeros(hi) 一定大于 k
    while (lo + 1 < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (trailing_zeros_of(mid) <= k) lo = mid;
        else hi = mid;
    }
    return (int)lo;
}`,
      py: `def trailing_zeros_of(n):
    # 末尾零来自因数 5 的个数：n//5 + n//25 + n//125 + ...
    cnt = 0
    while n > 0:
        n //= 5
        cnt += n
    return cnt


def max_n_for_zero_count(k):
    # 二分 n：zeros(n) 随 n 单调不减
    lo, hi = 0, 5 * (k + 1) + 10
    while lo + 1 < hi:
        mid = lo + (hi - lo) // 2
        if trailing_zeros_of(mid) <= k:
            lo = mid
        else:
            hi = mid
    return lo`,
      idea: ["`zeros(n)` 等于 `n` 里因数 5 的个数，即 `n/5 + n/25 + n/125 + ...`，随 `n` 单调不减。", "对 `n` 二分，找最后一个满足 `zeros(n) <= k` 的 `n`。", "注意 `zeros(n)` 会跳着涨（比如从 4 直接到 5 时 +1），所以有些 `k` 根本取不到，但「不超过」的最大 `n` 总是存在的。"],
      time: "O(log k * log k)",
      space: "O(1)",
      methodName: "二分答案"
    }
  ]
};
