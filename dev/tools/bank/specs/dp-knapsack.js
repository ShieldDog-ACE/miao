/* 喵站 · 题库 spec · 动态规划 · 背包专题（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。整份围绕「背包 / 子集和 / 换零钱」这一族：
 * 0/1 背包、完全背包、子集和、硬币兑换方案数、目标和、划分等和子集。
 * 每题的任务、状态定义与输出形状都不同，避免同一道题换个数字。
 */
module.exports = {
  topic: "动态规划",
  problems: [
    /* ---------------- 1. 0/1 背包最大价值 ---------------- */
    {
      id: "dk-01-knapsack-max",
      title: "0/1背包的最大总价值",
      difficulty: "中等",
      fn: "knapsack_01_max",
      params: [["weights", "int[]"], ["values", "int[]"], ["cap", "int"]],
      ret: "int",
      cases: 32,
      intro: "有 `n` 件物品，第 `i` 件重量 `weights[i]`、价值 `values[i]`。背包容量为 `cap`，每件物品**最多选一次**，求能装下的最大总价值。",
      constraints: ["1 <= weights.length = values.length <= 20", "1 <= weights[i] <= 30", "0 <= values[i] <= 50", "1 <= cap <= 150"],
      notes: ["选重量 2 和 3 的两件，正好装满 5，价值 3+4=7。", "唯一物品重 5，超过容量 4，什么都装不下，答案是 0。", "容量为 0，装不了任何东西，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(1, 20);
        return [r.arr(n, 1, 30), r.arr(n, 0, 50), r.int(1, 150)];
      },
      edges: [
        [[2, 3, 4], [3, 4, 5], 5],
        [[5], [10], 4],
        [[1], [1], 0],
        [[1, 1, 1], [2, 2, 2], 3],
        [[3, 4], [5, 6], 7]
      ],
      cpp: `int knapsack_01_max(vector<int>& weights, vector<int>& values, int cap) {
    // dp[c] = 容量为 c 时能装出的最大价值
    vector<int> dp(cap + 1, 0);
    for (int i = 0; i < (int)weights.size(); i++) {
        int w = weights[i], v = values[i];
        // 容量从大到小更新，保证每件物品最多被选一次
        for (int c = cap; c >= w; c--) {
            int cand = dp[c - w] + v;
            if (cand > dp[c]) dp[c] = cand;
        }
    }
    return dp[cap];
}`,
      py: `def knapsack_01_max(weights, values, cap):
    # dp[c] = 容量为 c 时能装出的最大价值
    dp = [0] * (cap + 1)
    for w, v in zip(weights, values):
        # 容量从大到小更新，保证每件物品最多被选一次
        for c in range(cap, w - 1, -1):
            cand = dp[c - w] + v
            if cand > dp[c]:
                dp[c] = cand
    return dp[cap]`,
      idea: ["状态：`dp[c]` 表示容量为 `c` 的背包能装出的最大价值。", "对每件物品，选择「不装」或「装」，装的话要从 `c - w` 转移过来。", "容量**倒序**更新，避免同一件物品被重复使用。"],
      time: "O(n * cap)",
      space: "O(cap)",
      methodName: "0/1 背包（一维滚动）"
    },

    /* ---------------- 2. 恰好装满的最大价值 ---------------- */
    {
      id: "dk-01-knapsack-exact-max",
      title: "恰好装满背包的最大价值",
      difficulty: "中等",
      fn: "knapsack_01_exact_max",
      params: [["weights", "int[]"], ["values", "int[]"], ["cap", "int"]],
      ret: "int",
      cases: 32,
      intro: "有 `n` 件物品，第 `i` 件重量 `weights[i]`、价值 `values[i]`，每件最多选一次。背包容量为 `cap`，要求**恰好装满**（所选物品总重量正好等于 `cap`），求最大总价值。若装不满，返回 `-1`。",
      constraints: ["1 <= weights.length = values.length <= 20", "1 <= weights[i] <= 30", "0 <= values[i] <= 50", "1 <= cap <= 150"],
      notes: ["重量 2 和 3 正好凑满 5，价值 3+4=7。", "唯一物品重 5，怎么也凑不满容量 4，返回 -1。", "容量 1 可以用重量 1 的物品正好装满，价值 5。"],
      gen: function (r, i) {
        const n = r.int(1, 20);
        return [r.arr(n, 1, 30), r.arr(n, 0, 50), r.int(1, 150)];
      },
      edges: [
        [[2, 3, 4], [3, 4, 5], 5],
        [[5], [10], 4],
        [[1, 2], [5, 8], 1],
        [[2, 2], [3, 3], 3],
        [[1, 1], [3, 4], 2]
      ],
      cpp: `int knapsack_01_exact_max(vector<int>& weights, vector<int>& values, int cap) {
    const int NEG = -1000000000;
    // dp[c] = 恰好装满容量 c 的最大价值；NEG 表示这个容量装不满
    vector<int> dp(cap + 1, NEG);
    dp[0] = 0;
    for (int i = 0; i < (int)weights.size(); i++) {
        int w = weights[i], v = values[i];
        for (int c = cap; c >= w; c--) {
            if (dp[c - w] != NEG && dp[c - w] + v > dp[c]) {
                dp[c] = dp[c - w] + v;
            }
        }
    }
    return dp[cap] == NEG ? -1 : dp[cap];
}`,
      py: `def knapsack_01_exact_max(weights, values, cap):
    NEG = -1000000000
    # dp[c] = 恰好装满容量 c 的最大价值；NEG 表示装不满
    dp = [NEG] * (cap + 1)
    dp[0] = 0
    for w, v in zip(weights, values):
        for c in range(cap, w - 1, -1):
            if dp[c - w] != NEG and dp[c - w] + v > dp[c]:
                dp[c] = dp[c - w] + v
    return -1 if dp[cap] == NEG else dp[cap]`,
      idea: ["和普通 0/1 背包一样，但只有「恰好装满」的状态才合法。", "用 `-∞` 表示不可达，`dp[0] = 0`；转移时只从可达状态出发。", "最后 `dp[cap]` 仍是 `-∞` 说明装不满，返回 -1。"],
      time: "O(n * cap)",
      space: "O(cap)",
      methodName: "0/1 背包（恰好装满）"
    },

    /* ---------------- 3. 恰好装满的方案数 ---------------- */
    {
      id: "dk-01-knapsack-ways",
      title: "恰好装满背包的方案数",
      difficulty: "中等",
      fn: "knapsack_01_ways",
      params: [["weights", "int[]"], ["cap", "int"]],
      ret: "int",
      cases: 32,
      intro: "有 `n` 件物品，第 `i` 件重量 `weights[i]`，每件最多选一次。求选出若干件物品使总重量**恰好等于 `cap`** 的方案数。物品按下标区分（即使重量相同也算不同物品）。",
      constraints: ["1 <= weights.length <= 20", "1 <= weights[i] <= 20", "0 <= cap <= 100"],
      notes: ["三个重量 1 的物品里选两个，有 3 种选法，都恰好凑出 2。", "唯一物品重 5，凑不出 3，方案数是 0。", "两个重量 2 的物品各自单独都能装满容量 2，按下标区分有 2 种方案。"],
      gen: function (r, i) {
        const n = r.int(1, 20);
        return [r.arr(n, 1, 20), r.int(0, 100)];
      },
      edges: [
        [[1, 1, 1], 2],
        [[5], 3],
        [[2, 2], 2],
        [[1, 2, 3], 3],
        [[1, 1], 1]
      ],
      cpp: `int knapsack_01_ways(vector<int>& weights, int cap) {
    // dp[c] = 凑出重量 c 的方案数，物品按下标区分
    vector<int> dp(cap + 1, 0);
    dp[0] = 1;   // 什么都不选，凑出重量 0
    for (int w : weights) {
        for (int c = cap; c >= w; c--) {
            dp[c] += dp[c - w];
        }
    }
    return dp[cap];
}`,
      py: `def knapsack_01_ways(weights, cap):
    # dp[c] = 凑出重量 c 的方案数，物品按下标区分
    dp = [0] * (cap + 1)
    dp[0] = 1
    for w in weights:
        for c in range(cap, w - 1, -1):
            dp[c] += dp[c - w]
    return dp[cap]`,
      idea: ["状态从「最大价值」换成「方案数」，`dp[c]` 表示凑出重量 `c` 的方案数。", "每件物品只有选或不选两种，倒序更新容量避免重复选同一件。", "初始 `dp[0] = 1` 表示空方案，最后 `dp[cap]` 就是答案。"],
      time: "O(n * cap)",
      space: "O(cap)",
      methodName: "0/1 背包计数"
    },

    /* ---------------- 4. 恰好装满的最少件数 ---------------- */
    {
      id: "dk-01-knapsack-min-items",
      title: "恰好装满背包的最少件数",
      difficulty: "中等",
      fn: "knapsack_01_min_items",
      params: [["weights", "int[]"], ["cap", "int"]],
      ret: "int",
      cases: 32,
      intro: "有 `n` 件物品，第 `i` 件重量 `weights[i]`，每件最多选一次。要选出若干件物品使总重量**恰好等于 `cap`**，求最少的物品件数。若凑不出，返回 `-1`。",
      constraints: ["1 <= weights.length <= 20", "1 <= weights[i] <= 20", "1 <= cap <= 100"],
      notes: ["物品重量 5 单独就能装满容量 5，只用 1 件。", "三个 2 凑不出奇数 3，返回 -1。", "重量 3 单独装满容量 3，只用 1 件。"],
      gen: function (r, i) {
        const n = r.int(1, 20);
        return [r.arr(n, 1, 20), r.int(1, 100)];
      },
      edges: [
        [[2, 3, 5], 5],
        [[2, 2, 2], 3],
        [[1, 2, 3], 3],
        [[1, 1, 1], 3],
        [[4, 6], 8]
      ],
      cpp: `int knapsack_01_min_items(vector<int>& weights, int cap) {
    const int INF = 1000000000;
    // dp[c] = 恰好凑出重量 c 的最少物品件数
    vector<int> dp(cap + 1, INF);
    dp[0] = 0;
    for (int w : weights) {
        for (int c = cap; c >= w; c--) {
            if (dp[c - w] + 1 < dp[c]) dp[c] = dp[c - w] + 1;
        }
    }
    return dp[cap] == INF ? -1 : dp[cap];
}`,
      py: `def knapsack_01_min_items(weights, cap):
    INF = 1000000000
    # dp[c] = 恰好凑出重量 c 的最少物品件数
    dp = [INF] * (cap + 1)
    dp[0] = 0
    for w in weights:
        for c in range(cap, w - 1, -1):
            if dp[c - w] + 1 < dp[c]:
                dp[c] = dp[c - w] + 1
    return -1 if dp[cap] == INF else dp[cap]`,
      idea: ["`dp[c]` 表示恰好凑出重量 `c` 最少要几件物品，初值取 `∞`。", "转移时对每件物品尝试「把它作为最后一件」，件数加一。", "`dp[cap]` 仍是 `∞` 就说明凑不出。"],
      time: "O(n * cap)",
      space: "O(cap)",
      methodName: "0/1 背包（最值计数）"
    },

    /* ---------------- 5. 能否凑出目标和 ---------------- */
    {
      id: "dk-01-knapsack-reach",
      title: "能否凑出目标和",
      difficulty: "简单",
      fn: "knapsack_01_reach",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定正整数数组 `nums` 和非负整数 `target`，每件物品最多选一次，判断能否选出若干数使它们的和**恰好等于 `target`**。空集的和记为 `0`。",
      constraints: ["1 <= nums.length <= 20", "1 <= nums[i] <= 25", "0 <= target <= 150"],
      notes: ["直接选 11 就凑出 11。", "只有 2 和 4，无论怎么选都凑不出 3。", "目标和为 0 时，选空集即可，答案是 true。"],
      gen: function (r, i) {
        const n = r.int(1, 20);
        return [r.arr(n, 1, 25), r.int(0, 150)];
      },
      edges: [
        [[1, 5, 11, 5], 11],
        [[2, 4], 3],
        [[1], 0],
        [[3, 3, 3], 9],
        [[2, 2, 2], 5]
      ],
      cpp: `bool knapsack_01_reach(vector<int>& nums, int target) {
    // dp[c] 表示能否用这些数凑出和 c
    vector<int> dp(target + 1, 0);
    dp[0] = 1;
    for (int v : nums) {
        for (int c = target; c >= v; c--) {
            if (dp[c - v]) dp[c] = 1;
        }
    }
    return dp[target] == 1;
}`,
      py: `def knapsack_01_reach(nums, target):
    # dp[c] 表示能否用这些数凑出和 c
    dp = [False] * (target + 1)
    dp[0] = True
    for v in nums:
        for c in range(target, v - 1, -1):
            if dp[c - v]:
                dp[c] = True
    return dp[target]`,
      idea: ["把「凑出目标和」看成 0/1 背包的可行性问题，`dp[c]` 是一个布尔值。", "对每个数倒序枚举容量，能从 `c - v` 转移来就说明 `c` 可凑出。", "`dp[0]` 初始为真（空集），最后看 `dp[target]`。"],
      time: "O(n * target)",
      space: "O(target)",
      methodName: "子集和可行性"
    },

    /* ---------------- 6. 不超过目标的最大子集和 ---------------- */
    {
      id: "dk-01-knapsack-max-le-target",
      title: "不超过目标的最大子集和",
      difficulty: "中等",
      fn: "knapsack_01_max_le_target",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定正整数数组 `nums` 和非负整数 `target`，每件物品最多选一次，求所有子集和中**不超过 `target` 的最大值**。空集可以，所以答案至少是 `0`。",
      constraints: ["1 <= nums.length <= 20", "1 <= nums[i] <= 25", "0 <= target <= 150"],
      notes: ["3 + 4 = 7，正好不超过目标 7，是能凑出的最大和。", "所有数都大于 4，只能取空集，答案是 0。", "单个 3 就是目标和 3。"],
      gen: function (r, i) {
        const n = r.int(1, 20);
        return [r.arr(n, 1, 25), r.int(0, 150)];
      },
      edges: [
        [[1, 2, 3, 4], 7],
        [[5, 6], 4],
        [[3], 3],
        [[2, 5, 8], 10],
        [[6, 7], 5]
      ],
      cpp: `int knapsack_01_max_le_target(vector<int>& nums, int target) {
    // dp[c] 表示能否凑出和 c
    vector<int> dp(target + 1, 0);
    dp[0] = 1;
    for (int v : nums) {
        for (int c = target; c >= v; c--) {
            if (dp[c - v]) dp[c] = 1;
        }
    }
    // 从 target 往下找第一个能凑出的和
    for (int c = target; c >= 0; c--) {
        if (dp[c]) return c;
    }
    return 0;
}`,
      py: `def knapsack_01_max_le_target(nums, target):
    # dp[c] 表示能否凑出和 c
    dp = [False] * (target + 1)
    dp[0] = True
    for v in nums:
        for c in range(target, v - 1, -1):
            if dp[c - v]:
                dp[c] = True
    # 从 target 往下找第一个能凑出的和
    for c in range(target, -1, -1):
        if dp[c]:
            return c
    return 0`,
      idea: ["先做一遍子集和可行性 DP，`dp[c]` 表示和 `c` 能否被凑出。", "答案就是 `target` 往下第一个可凑出的和。", "空集保证 `dp[0]` 为真，所以答案一定存在。"],
      time: "O(n * target)",
      space: "O(target)",
      methodName: "子集和可行性"
    },

    /* ---------------- 7. 两个背包的最大总价值 ---------------- */
    {
      id: "dk-01-knapsack-two-bags",
      title: "两个背包能装的最大总价值",
      difficulty: "困难",
      fn: "knapsack_two_bags",
      params: [["weights", "int[]"], ["values", "int[]"], ["cap", "int"]],
      ret: "int",
      cases: 32,
      intro: "有 `n` 件物品，第 `i` 件重量 `weights[i]`、价值 `values[i]`，每件最多放进一个背包。现在有**两个容量都是 `cap`** 的背包，求能装下的最大总价值。",
      constraints: ["1 <= weights.length = values.length <= 12", "1 <= weights[i] <= 8", "0 <= values[i] <= 10", "1 <= cap <= 20"],
      notes: ["三件物品重量 1、2、3，两个背包容量各 3，恰好全装下，总价值 5+6+7=18。", "两件物品都重 5，装不进容量 4 的背包，答案是 0。", "容量为 0 的背包什么也装不下，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(1, 12);
        return [r.arr(n, 1, 8), r.arr(n, 0, 10), r.int(1, 20)];
      },
      edges: [
        [[1, 2, 3], [5, 6, 7], 3],
        [[5, 5], [9, 9], 4],
        [[1], [1], 0],
        [[2, 2], [3, 4], 2],
        [[1, 1, 1], [2, 3, 4], 1]
      ],
      cpp: `int knapsack_two_bags(vector<int>& weights, vector<int>& values, int cap) {
    // dp[a][b] = 第一个背包已用 a、第二个已用 b 时的最大总价值
    vector<vector<int>> dp;
    for (int a = 0; a <= cap; a++) {
        vector<int> row;
        for (int b = 0; b <= cap; b++) row.push_back(0);
        dp.push_back(row);
    }
    for (int i = 0; i < (int)weights.size(); i++) {
        int w = weights[i], v = values[i];
        // 两个维度都倒序，保证同一件物品只被用一次
        for (int a = cap; a >= 0; a--) {
            for (int b = cap; b >= 0; b--) {
                int best = dp[a][b];
                if (a >= w && dp[a - w][b] + v > best) best = dp[a - w][b] + v;
                if (b >= w && dp[a][b - w] + v > best) best = dp[a][b - w] + v;
                dp[a][b] = best;
            }
        }
    }
    return dp[cap][cap];
}`,
      py: `def knapsack_two_bags(weights, values, cap):
    # dp[a][b] = 第一个背包已用 a、第二个已用 b 时的最大总价值
    dp = [[0] * (cap + 1) for _ in range(cap + 1)]
    for w, v in zip(weights, values):
        # 两个维度都倒序，保证同一件物品只被用一次
        for a in range(cap, -1, -1):
            for b in range(cap, -1, -1):
                best = dp[a][b]
                if a >= w and dp[a - w][b] + v > best:
                    best = dp[a - w][b] + v
                if b >= w and dp[a][b - w] + v > best:
                    best = dp[a][b - w] + v
                dp[a][b] = best
    return dp[cap][cap]`,
      idea: ["状态要在普通背包上多加一维：`dp[a][b]` 表示两个背包分别用了多少容量。", "每件物品有三种去向：不放、放进第一个背包、放进第二个背包。", "两个容量维度都倒序更新，保证每件物品最多用一次。"],
      time: "O(n * cap^2)",
      space: "O(cap^2)",
      methodName: "二维背包"
    },

    /* ---------------- 8. 每组最多选一件的背包 ---------------- */
    {
      id: "dk-01-grouped-knapsack-max",
      title: "每组最多选一件的背包最大价值",
      difficulty: "困难",
      fn: "grouped_knapsack_max",
      params: [["items", "int[][]"], ["cap", "int"]],
      ret: "int",
      cases: 32,
      intro: "物品按组给出，`items[i] = [组号, 重量, 价值]`，组号从 `1` 开始。每个组**最多选一件**物品（也可以一件都不选），背包容量为 `cap`，求能装下的最大总价值。",
      constraints: ["1 <= items.length <= 12", "items[i].length == 3", "1 <= 组号 <= 4", "1 <= 重量 <= 10", "1 <= 价值 <= 30", "1 <= cap <= 25"],
      notes: ["组 1 选重量 3、价值 5 的那件，组 2 选不了（容量只剩 2），总价值 5；干脆只选组 2 的重量 4、价值 6 更好，答案 6。", "只有一件重 5 的物品，超过容量 4，答案是 0。", "两组各选一件重量 1 的，总重量 2、总价值 2+3=5。"],
      gen: function (r, i) {
        const groups = r.int(1, 4);
        const items = [];
        for (let g = 1; g <= groups; g++) {
          const cnt = r.int(1, 3);
          for (let t = 0; t < cnt; t++) items.push([g, r.int(1, 10), r.int(1, 30)]);
        }
        return [r.shuffle(items), r.int(1, 25)];
      },
      edges: [
        [[[1, 2, 3], [1, 3, 5], [2, 4, 6]], 5],
        [[[1, 5, 10]], 4],
        [[[1, 1, 2], [2, 1, 3]], 2],
        [[[1, 2, 10], [1, 3, 20], [2, 4, 30]], 5],
        [[[1, 1, 1], [1, 1, 2], [2, 1, 3]], 2]
      ],
      cpp: `int grouped_knapsack_max(vector<vector<int>>& items, int cap) {
    int groups = 0;
    for (int i = 0; i < (int)items.size(); i++) {
        if (items[i][0] > groups) groups = items[i][0];
    }
    // dp[c] = 处理完前面的组后，容量 c 能装出的最大价值
    vector<int> dp(cap + 1, 0);
    for (int g = 1; g <= groups; g++) {
        // next 先等于「这一组一件都不选」的情况
        vector<int> next;
        for (int c = 0; c <= cap; c++) next.push_back(dp[c]);
        for (int i = 0; i < (int)items.size(); i++) {
            if (items[i][0] != g) continue;
            int w = items[i][1], v = items[i][2];
            for (int c = cap; c >= w; c--) {
                int cand = dp[c - w] + v;
                if (cand > next[c]) next[c] = cand;
            }
        }
        dp = next;
    }
    return dp[cap];
}`,
      py: `def grouped_knapsack_max(items, cap):
    groups = 0
    for it in items:
        if it[0] > groups:
            groups = it[0]
    # dp[c] = 处理完前面的组后，容量 c 能装出的最大价值
    dp = [0] * (cap + 1)
    for g in range(1, groups + 1):
        # next 先等于「这一组一件都不选」的情况
        nxt = dp[:]
        for it in items:
            if it[0] != g:
                continue
            w, v = it[1], it[2]
            for c in range(cap, w - 1, -1):
                cand = dp[c - w] + v
                if cand > nxt[c]:
                    nxt[c] = cand
        dp = nxt
    return dp[cap]`,
      idea: ["分组背包的每一组只能选一件，所以更新一组时必须基于**上一组结束时的 dp**。", "先把 `next` 初始化为「这一组不选」的 `dp`，再把组内每件物品作为候选塞进去。", "一组处理完再整体替换 `dp`，这样组内不会选到两件。"],
      time: "O(总物品数 * cap)",
      space: "O(cap)",
      methodName: "分组背包"
    },

    /* ---------------- 9. 每件有数量上限的背包 ---------------- */
    {
      id: "dk-01-bounded-knapsack",
      title: "每件物品有数量上限的背包最大价值",
      difficulty: "困难",
      fn: "bounded_knapsack_max",
      params: [["items", "int[][]"], ["cap", "int"]],
      ret: "int",
      cases: 32,
      intro: "物品信息用 `items[i] = [重量, 价值, 最多件数]` 给出，每种物品最多选「最多件数」件，背包容量为 `cap`，求能装下的最大总价值。",
      constraints: ["1 <= items.length <= 6", "items[i].length == 3", "1 <= 重量 <= 10", "1 <= 价值 <= 20", "1 <= 最多件数 <= 3", "1 <= cap <= 40"],
      notes: ["重量 2、价值 3 的那件拿 1 件，再拿重量 3、价值 4 的 1 件，正好重 5、价值 3+4=7；拿 2 件重量 2 的只有价值 6，所以答案是 7。", "唯一物品重 5 超过容量 4，答案是 0。", "重量 1、价值 1 的物品最多 10 件，容量 3 能装 3 件，价值 3。"],
      gen: function (r, i) {
        const n = r.int(1, 6);
        const items = [];
        for (let t = 0; t < n; t++) items.push([r.int(1, 10), r.int(1, 20), r.int(1, 3)]);
        return [items, r.int(1, 40)];
      },
      edges: [
        [[[2, 3, 2], [3, 4, 1]], 5],
        [[[5, 10, 3]], 4],
        [[[1, 1, 10]], 3],
        [[[2, 5, 2], [2, 3, 1]], 4],
        [[[3, 7, 2]], 10]
      ],
      cpp: `int bounded_knapsack_max(vector<vector<int>>& items, int cap) {
    // 把每种物品按「最多件数」展开成若干件 0/1 物品，再跑 0/1 背包
    vector<int> dp(cap + 1, 0);
    for (int i = 0; i < (int)items.size(); i++) {
        int w = items[i][0], v = items[i][1], cnt = items[i][2];
        for (int k = 0; k < cnt; k++) {
            for (int c = cap; c >= w; c--) {
                int cand = dp[c - w] + v;
                if (cand > dp[c]) dp[c] = cand;
            }
        }
    }
    return dp[cap];
}`,
      py: `def bounded_knapsack_max(items, cap):
    # 把每种物品按「最多件数」展开成若干件 0/1 物品，再跑 0/1 背包
    dp = [0] * (cap + 1)
    for w, v, cnt in items:
        for _ in range(cnt):
            for c in range(cap, w - 1, -1):
                cand = dp[c - w] + v
                if cand > dp[c]:
                    dp[c] = cand
    return dp[cap]`,
      idea: ["多重背包最直观的做法：把「最多 `cnt` 件」拆成 `cnt` 件 0/1 物品。", "件数上限最多 3、物品最多 6 种，拆开后规模很小，直接跑 0/1 背包即可。", "倒序更新容量保证每件拆出来的物品只被选一次。"],
      time: "O(总件数 * cap)",
      space: "O(cap)",
      methodName: "多重背包（拆成 0/1）"
    },

    /* ---------------- 10. 价值达到目标的最小重量 ---------------- */
    {
      id: "dk-01-knapsack-min-weight-for-value",
      title: "价值达到目标的最小总重量",
      difficulty: "困难",
      fn: "knapsack_min_weight_for_value",
      params: [["weights", "int[]"], ["values", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "有 `n` 件物品，第 `i` 件重量 `weights[i]`、价值 `values[i]`，每件最多选一次。要求选出物品的**总价值至少为 `target`**，求最小的总重量。若怎么选都达不到目标价值，返回 `-1`。",
      constraints: ["1 <= weights.length = values.length <= 20", "1 <= weights[i] <= 20", "1 <= values[i] <= 50", "1 <= target <= 100"],
      notes: ["价值 3+4=7 恰好达到目标 7，重量 2+3=5，是最轻的方案。", "只有一件价值 1 的物品，达不到目标 5，返回 -1。", "一件就价值 100，超过目标 1，重量 10。"],
      gen: function (r, i) {
        const n = r.int(1, 20);
        return [r.arr(n, 1, 20), r.arr(n, 1, 50), r.int(1, 100)];
      },
      edges: [
        [[2, 3, 4], [3, 4, 5], 7],
        [[1], [1], 5],
        [[10], [100], 1],
        [[1, 1, 1], [4, 5, 6], 9],
        [[3, 5], [10, 10], 20]
      ],
      cpp: `int knapsack_min_weight_for_value(vector<int>& weights, vector<int>& values, int target) {
    const int INF = 1000000000;
    // dp[t] = 总价值达到 t 时的最小总重量（超过 target 的价值都归到 target）
    vector<int> dp(target + 1, INF);
    dp[0] = 0;
    for (int i = 0; i < (int)weights.size(); i++) {
        int w = weights[i], v = values[i];
        for (int t = target; t >= 0; t--) {
            if (dp[t] == INF) continue;
            int nt = t + v;
            if (nt > target) nt = target;
            if (dp[t] + w < dp[nt]) dp[nt] = dp[t] + w;
        }
    }
    return dp[target] == INF ? -1 : dp[target];
}`,
      py: `def knapsack_min_weight_for_value(weights, values, target):
    INF = 1000000000
    # dp[t] = 总价值达到 t 时的最小总重量（超过 target 的价值都归到 target）
    dp = [INF] * (target + 1)
    dp[0] = 0
    for w, v in zip(weights, values):
        for t in range(target, -1, -1):
            if dp[t] == INF:
                continue
            nt = t + v
            if nt > target:
                nt = target
            if dp[t] + w < dp[nt]:
                dp[nt] = dp[t] + w
    return -1 if dp[target] == INF else dp[target]`,
      idea: ["把「求最轻」倒过来：用价值当容量维度，`dp[t]` 表示总价值达到 `t` 的最小重量。", "超过 `target` 的价值统一归到 `target`，避免开过大的数组。", "倒序枚举价值维度保证每件物品只选一次，最后看 `dp[target]`。"],
      time: "O(n * target)",
      space: "O(target)",
      methodName: "价值当容量"
    },

    /* ---------------- 11. 总价值不低于目标的方案数 ---------------- */
    {
      id: "dk-01-knapsack-count-value-at-least",
      title: "子集和达到目标值的方案数",
      difficulty: "困难",
      fn: "count_subsets_value_at_least",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定正整数数组 `nums` 和目标 `target`，统计有多少个子集（按下标区分）的元素和**大于等于 `target`**。空集也算一个子集。",
      constraints: ["1 <= nums.length <= 15", "1 <= nums[i] <= 10", "1 <= target <= 40"],
      notes: ["子集和 ≥ 4 的有 {1,3}、{2,3}、{1,2,3} 三个。", "最大子集和只有 3，达不到 5，答案是 0。", "只有 {5} 这一个子集和 ≥ 5，答案是 1。"],
      gen: function (r, i) {
        const n = r.int(1, 15);
        return [r.arr(n, 1, 10), r.int(1, 40)];
      },
      edges: [
        [[1, 2, 3], 4],
        [[1, 2], 5],
        [[5], 5],
        [[2, 2], 4],
        [[3, 3, 3], 6]
      ],
      cpp: `int count_subsets_value_at_least(vector<int>& nums, int target) {
    // dp[s] = 子集和恰好为 s 的方案数（s < target）
    // dp[target] 专门累计「子集和已经达到 target」的方案数
    vector<int> dp(target + 1, 0);
    dp[0] = 1;
    for (int v : nums) {
        for (int s = target - 1; s >= 0; s--) {
            if (dp[s] == 0) continue;
            int ns = s + v;
            if (ns > target) ns = target;
            dp[ns] += dp[s];
        }
    }
    return dp[target];
}`,
      py: `def count_subsets_value_at_least(nums, target):
    # dp[s] = 子集和恰好为 s 的方案数（s < target）
    # dp[target] 专门累计「子集和已经达到 target」的方案数
    dp = [0] * (target + 1)
    dp[0] = 1
    for v in nums:
        for s in range(target - 1, -1, -1):
            if dp[s] == 0:
                continue
            ns = s + v
            if ns > target:
                ns = target
            dp[ns] += dp[s]
    return dp[target]`,
      idea: ["直接数「和正好等于某个值」太累，改成把 `≥ target` 的部分都塞进 `dp[target]` 一栏。", "`dp[s]`（`s < target`）表示子集和恰好为 `s` 的方案数，`dp[target]` 表示已经达标的方案数。", "每个数倒序转移，达到目标后不再继续扩展它（避免重复计数）。"],
      time: "O(n * target)",
      space: "O(target)",
      methodName: "0/1 背包计数"
    },

    /* ---------------- 12. 完全背包最大价值 ---------------- */
    {
      id: "dk-complete-knapsack-max",
      title: "完全背包的最大总价值",
      difficulty: "中等",
      fn: "complete_knapsack_max",
      params: [["weights", "int[]"], ["values", "int[]"], ["cap", "int"]],
      ret: "int",
      cases: 32,
      intro: "有 `n` 种物品，第 `i` 种重量 `weights[i]`、价值 `values[i]`，**每种物品都可以取任意多件**。背包容量为 `cap`，求最大总价值。",
      constraints: ["1 <= weights.length = values.length <= 10", "1 <= weights[i] <= 20", "1 <= values[i] <= 50", "1 <= cap <= 100"],
      notes: ["重量 2、价值 3 的拿 3 件，正好装满 6，总价值 9；重量 3、价值 4 的拿 2 件只有 8，所以答案是 9。", "唯一物品重 5，超过容量 4，答案是 0。", "重量 1、价值 2 的物品拿 3 件，总价值 6。"],
      gen: function (r, i) {
        const n = r.int(1, 10);
        return [r.arr(n, 1, 20), r.arr(n, 1, 50), r.int(1, 100)];
      },
      edges: [
        [[2, 3], [3, 4], 6],
        [[5], [10], 4],
        [[1], [2], 3],
        [[3, 4], [5, 6], 7],
        [[2, 5], [4, 9], 10]
      ],
      cpp: `int complete_knapsack_max(vector<int>& weights, vector<int>& values, int cap) {
    // dp[c] = 容量 c 时的最大价值
    vector<int> dp(cap + 1, 0);
    for (int c = 1; c <= cap; c++) {
        // 正序枚举容量：同一件物品可以反复加入
        for (int i = 0; i < (int)weights.size(); i++) {
            if (weights[i] <= c) {
                int cand = dp[c - weights[i]] + values[i];
                if (cand > dp[c]) dp[c] = cand;
            }
        }
    }
    return dp[cap];
}`,
      py: `def complete_knapsack_max(weights, values, cap):
    # dp[c] = 容量 c 时的最大价值
    dp = [0] * (cap + 1)
    for c in range(1, cap + 1):
        # 正序枚举容量：同一件物品可以反复加入
        for w, v in zip(weights, values):
            if w <= c:
                cand = dp[c - w] + v
                if cand > dp[c]:
                    dp[c] = cand
    return dp[cap]`,
      idea: ["完全背包和 0/1 背包只差一个细节：容量的枚举方向。", "正序枚举容量时，`dp[c - w]` 可能已经在本轮被更新过，等价于同一件物品可以再拿一次。", "`dp[cap]` 就是最大总价值。"],
      time: "O(n * cap)",
      space: "O(cap)",
      methodName: "完全背包"
    },

    /* ---------------- 13. 凑出金额的最少硬币数 ---------------- */
    {
      id: "dk-coin-change-min-count",
      title: "凑出金额的最少硬币数",
      difficulty: "中等",
      fn: "coin_change_min_count",
      params: [["coins", "int[]"], ["amount", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定若干种硬币面值 `coins` 和一个金额 `amount`，每种硬币**可以使用任意多枚**，求凑出该金额所需的最少硬币枚数。若凑不出，返回 `-1`。",
      constraints: ["1 <= coins.length <= 6", "1 <= coins[i] <= 30", "0 <= amount <= 100"],
      notes: ["11 = 5 + 5 + 1，用 3 枚硬币，是最少的方案。", "面值全是 2，凑不出奇数 3，返回 -1。", "面值 7 正好一张，返回 1。"],
      gen: function (r, i) {
        const all = r.shuffle(r.arr(40, 0, 39).map(function (_, t) { return t + 1; }));
        const m = r.int(1, 6);
        const coins = all.slice(0, m);
        return [coins, r.int(0, 100)];
      },
      edges: [
        [[1, 2, 5], 11],
        [[2], 3],
        [[7], 7],
        [[2, 5], 10],
        [[1], 0]
      ],
      cpp: `int coin_change_min_count(vector<int>& coins, int amount) {
    const int INF = 1000000000;
    // dp[a] = 凑出金额 a 的最少硬币数
    vector<int> dp(amount + 1, INF);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int c : coins) {
            if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;
        }
    }
    return dp[amount] == INF ? -1 : dp[amount];
}`,
      py: `def coin_change_min_count(coins, amount):
    INF = 1000000000
    # dp[a] = 凑出金额 a 的最少硬币数
    dp = [INF] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1
    return -1 if dp[amount] == INF else dp[amount]`,
      idea: ["完全背包的「最小值」版本：`dp[a]` 表示凑出金额 `a` 最少要几枚硬币。", "金额从小到大枚举，每一枚面值都可以再被使用。", "`dp[amount]` 仍是 `∞` 就说明这个金额凑不出来。"],
      time: "O(amount * 硬币种数)",
      space: "O(amount)",
      methodName: "完全背包（最少硬币）"
    },

    /* ---------------- 14. 容量内最多能装几件 ---------------- */
    {
      id: "dk-complete-knapsack-max-items",
      title: "容量内最多能装下的物品件数",
      difficulty: "简单",
      fn: "complete_knapsack_max_items",
      params: [["weights", "int[]"], ["cap", "int"]],
      ret: "int",
      cases: 32,
      intro: "有若干种物品重量 `weights`，每种物品都可以取任意多件，背包容量为 `cap`。求背包里最多能装下多少件物品（不要求装满，装不下就少装）。",
      constraints: ["1 <= weights.length <= 10", "1 <= weights[i] <= 20", "0 <= cap <= 100"],
      notes: ["全拿重量 1 的，容量 6 能装 6 件，是最多的。", "重量 2 的物品容量 5 最多装 2 件。", "唯一物品重 10，容量 3 一件也装不下，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(1, 10);
        return [r.arr(n, 1, 20), r.int(0, 100)];
      },
      edges: [
        [[1, 3, 4], 6],
        [[2, 2], 5],
        [[10], 3],
        [[4, 6], 14],
        [[5], 100]
      ],
      cpp: `int complete_knapsack_max_items(vector<int>& weights, int cap) {
    const int NEG = -1000000000;
    // dp[c] = 恰好用掉容量 c 时最多能装几件
    vector<int> dp(cap + 1, NEG);
    dp[0] = 0;
    for (int c = 1; c <= cap; c++) {
        for (int w : weights) {
            if (w <= c && dp[c - w] + 1 > dp[c]) dp[c] = dp[c - w] + 1;
        }
    }
    // 不要求装满，取所有容量里最多的件数
    int best = 0;
    for (int c = 0; c <= cap; c++) {
        if (dp[c] > best) best = dp[c];
    }
    return best;
}`,
      py: `def complete_knapsack_max_items(weights, cap):
    NEG = -1000000000
    # dp[c] = 恰好用掉容量 c 时最多能装几件
    dp = [NEG] * (cap + 1)
    dp[0] = 0
    for c in range(1, cap + 1):
        for w in weights:
            if w <= c and dp[c - w] + 1 > dp[c]:
                dp[c] = dp[c - w] + 1
    # 不要求装满，取所有容量里最多的件数
    best = 0
    for c in range(cap + 1):
        if dp[c] > best:
            best = dp[c]
    return best`,
      idea: ["件数和重量无关，直接让每件物品「价值」都是 1，就变成完全背包。", "`dp[c]` 记录恰好用掉容量 `c` 时的最多件数，不可达用 `-∞`。", "题目不要求装满，所以答案取所有 `c ≤ cap` 里的最大值（空背包至少 0 件）。"],
      time: "O(cap * 物品种数)",
      space: "O(cap)",
      methodName: "完全背包"
    },

    /* ---------------- 15. 无限件物品能否恰好装满 ---------------- */
    {
      id: "dk-complete-fill-bool",
      title: "无限件物品能否恰好装满",
      difficulty: "简单",
      fn: "complete_fill_possible",
      params: [["weights", "int[]"], ["cap", "int"]],
      ret: "bool",
      cases: 32,
      intro: "有若干种物品重量 `weights`，每种都可以取任意多件，背包容量为 `cap`。判断能否选出若干件物品使总重量**恰好等于 `cap`**。",
      constraints: ["1 <= weights.length <= 10", "1 <= weights[i] <= 20", "0 <= cap <= 100"],
      notes: ["11 = 3 + 3 + 5，可以恰好装满。", "面值只有 2 和 4，凑不出奇数 3。", "容量 10 正好是两个 5。"],
      gen: function (r, i) {
        const n = r.int(1, 10);
        return [r.arr(n, 1, 20), r.int(0, 100)];
      },
      edges: [
        [[3, 5], 11],
        [[2, 4], 3],
        [[5], 10],
        [[6, 9], 3],
        [[4], 0]
      ],
      cpp: `bool complete_fill_possible(vector<int>& weights, int cap) {
    // dp[c] 表示能否用无限件物品恰好凑出重量 c
    vector<int> dp(cap + 1, 0);
    dp[0] = 1;
    for (int c = 1; c <= cap; c++) {
        for (int w : weights) {
            if (w <= c && dp[c - w]) dp[c] = 1;
        }
    }
    return dp[cap] == 1;
}`,
      py: `def complete_fill_possible(weights, cap):
    # dp[c] 表示能否用无限件物品恰好凑出重量 c
    dp = [False] * (cap + 1)
    dp[0] = True
    for c in range(1, cap + 1):
        for w in weights:
            if w <= c and dp[c - w]:
                dp[c] = True
    return dp[cap]`,
      idea: ["这是完全背包的可行性版本：`dp[c]` 表示重量 `c` 能否被凑出。", "重量从小到大枚举，`dp[c - w]` 可以已经在同一轮里用同一个物品更新过，所以等价于物品无限多。", "`dp[0]` 为真（一件不选），最后返回 `dp[cap]`。"],
      time: "O(cap * 物品种数)",
      space: "O(cap)",
      methodName: "完全背包可行性"
    },

    /* ---------------- 16. 硬币凑出金额的组合方案数 ---------------- */
    {
      id: "dk-coin-change-ways",
      title: "硬币凑出金额的组合方案数",
      difficulty: "中等",
      fn: "coin_change_ways",
      params: [["coins", "int[]"], ["amount", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定若干种硬币面值 `coins`，每种可以使用任意多枚。求凑出金额 `amount` 的**组合**方案数（不考虑硬币顺序，例如 1+2 和 2+1 算同一种）。答案对 `1000000007` 取模。",
      constraints: ["1 <= coins.length <= 8", "1 <= coins[i] <= 30", "0 <= amount <= 100"],
      notes: ["5 可以拆成 5、2+2+1、2+1+1+1、1+1+1+1+1，共 4 种组合。", "面值只有 2，凑不出 3，方案数 0。", "10 正好是两个 5，只有 1 种组合。"],
      gen: function (r, i) {
        const all = r.shuffle(r.arr(40, 0, 39).map(function (_, t) { return t + 1; }));
        const m = r.int(1, 6);
        const coins = all.slice(0, m);
        return [coins, r.int(0, 100)];
      },
      edges: [
        [[1, 2, 5], 5],
        [[2], 3],
        [[5], 10],
        [[2, 3], 6],
        [[1, 5, 10], 10]
      ],
      cpp: `int coin_change_ways(vector<int>& coins, int amount) {
    const int MOD = 1000000007;
    // dp[a] = 凑出金额 a 的组合数；硬币放在外层循环，避免把顺序不同的方案重复计数
    vector<int> dp(amount + 1, 0);
    dp[0] = 1;
    for (int c : coins) {
        for (int a = c; a <= amount; a++) {
            dp[a] = (dp[a] + dp[a - c]) % MOD;
        }
    }
    return dp[amount];
}`,
      py: `def coin_change_ways(coins, amount):
    MOD = 1000000007
    # dp[a] = 凑出金额 a 的组合数；硬币放在外层循环，避免把顺序不同的方案重复计数
    dp = [0] * (amount + 1)
    dp[0] = 1
    for c in coins:
        for a in range(c, amount + 1):
            dp[a] = (dp[a] + dp[a - c]) % MOD
    return dp[amount]`,
      idea: ["组合数不能按「金额在外层」算，否则会把顺序不同的方案重复计数。", "把硬币放在外层循环、金额放内层，`dp[a]` 统计的就是只用当前及之前的硬币凑出 `a` 的组合数。", "`dp[0] = 1`（空组合），每步对 1000000007 取模。"],
      time: "O(amount * 硬币种数)",
      space: "O(amount)",
      methodName: "完全背包计数（组合）"
    },

    /* ---------------- 17. 硬币兑换的排列方案数 ---------------- */
    {
      id: "dk-coin-change-permutations",
      title: "硬币兑换的排列方案数",
      difficulty: "中等",
      fn: "coin_change_permutations",
      params: [["coins", "int[]"], ["amount", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定若干种硬币面值 `coins`，每种可以使用任意多枚。求凑出金额 `amount` 的**排列**方案数（顺序不同算不同方案，例如 1+2 和 2+1 是两种）。答案对 `1000000007` 取模。",
      constraints: ["1 <= coins.length <= 8", "1 <= coins[i] <= 30", "0 <= amount <= 100"],
      notes: ["凑出 5 的排列共有 9 种：1x5 的全排列里有 1 种、含 2+2+1 的 3 种、含 2+1+1+1 的 4 种、单独的 5 一种，合计 9。", "面值只有 2，凑不出 3，方案数 0。", "金额 5 只能用五个 1，排列只有 1 种。"],
      gen: function (r, i) {
        const all = r.shuffle(r.arr(40, 0, 39).map(function (_, t) { return t + 1; }));
        const m = r.int(1, 6);
        const coins = all.slice(0, m);
        return [coins, r.int(0, 100)];
      },
      edges: [
        [[1, 2, 5], 5],
        [[2], 3],
        [[1], 5],
        [[2, 3], 5],
        [[1, 2], 3]
      ],
      cpp: `int coin_change_permutations(vector<int>& coins, int amount) {
    const int MOD = 1000000007;
    // dp[a] = 凑出金额 a 的排列数；金额放外层，允许任意顺序
    vector<int> dp(amount + 1, 0);
    dp[0] = 1;
    for (int a = 1; a <= amount; a++) {
        for (int c : coins) {
            if (c <= a) dp[a] = (dp[a] + dp[a - c]) % MOD;
        }
    }
    return dp[amount];
}`,
      py: `def coin_change_permutations(coins, amount):
    MOD = 1000000007
    # dp[a] = 凑出金额 a 的排列数；金额放外层，允许任意顺序
    dp = [0] * (amount + 1)
    dp[0] = 1
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = (dp[a] + dp[a - c]) % MOD
    return dp[amount]`,
      idea: ["排列数要把金额放在外层循环，这样每次都是「在已有方案末尾再接一枚硬币」。", "转移 `dp[a] += dp[a - c]` 对每种面值都试一遍，顺序自然被区分开。", "注意和「组合方案数」只差两层循环的顺序。"],
      time: "O(amount * 硬币种数)",
      space: "O(amount)",
      methodName: "完全背包计数（排列）"
    },

    /* ---------------- 18. 加正负号凑出目标的方案数 ---------------- */
    {
      id: "dk-target-sum-ways",
      title: "加正负号凑出目标的方案数",
      difficulty: "中等",
      fn: "target_sum_ways",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定正整数数组 `nums` 和目标 `target`。给每个数字前面加上 `+` 或 `-`，使整个表达式的值等于 `target`，求不同的符号方案数。答案对 `1000000007` 取模。",
      constraints: ["1 <= nums.length <= 15", "1 <= nums[i] <= 10", "-100 <= target <= 100"],
      notes: ["五个 1 里选 4 个加正号、1 个加负号，和为 3，共 C(5,4)=5 种方案。", "只有一个 1，无论加正号还是负号都得不到 2。", "只有一个 1，加正号正好是 1。"],
      gen: function (r, i) {
        const n = r.int(1, 15);
        return [r.arr(n, 1, 10), r.int(-100, 100)];
      },
      edges: [
        [[1, 1, 1, 1, 1], 3],
        [[1], 2],
        [[1], 1],
        [[1, 2, 3], 0],
        [[2, 2], 0]
      ],
      cpp: `int target_sum_ways(vector<int>& nums, int target) {
    const int MOD = 1000000007;
    int total = 0;
    for (int v : nums) total += v;
    // 设加正号的数之和为 P，则 P - (total - P) = target，所以 P = (total + target) / 2
    int diff = total + target;
    if (diff < 0 || diff % 2 != 0) return 0;
    int need = diff / 2;
    // dp[s] = 选出若干数使和恰为 s 的方案数
    vector<int> dp(need + 1, 0);
    dp[0] = 1;
    for (int v : nums) {
        for (int s = need; s >= v; s--) {
            dp[s] = (dp[s] + dp[s - v]) % MOD;
        }
    }
    return dp[need];
}`,
      py: `def target_sum_ways(nums, target):
    MOD = 1000000007
    total = sum(nums)
    # 设加正号的数之和为 P，则 P - (total - P) = target，所以 P = (total + target) / 2
    diff = total + target
    if diff < 0 or diff % 2 != 0:
        return 0
    need = diff // 2
    # dp[s] = 选出若干数使和恰为 s 的方案数
    dp = [0] * (need + 1)
    dp[0] = 1
    for v in nums:
        for s in range(need, v - 1, -1):
            dp[s] = (dp[s] + dp[s - v]) % MOD
    return dp[need]`,
      idea: ["把符号方案转化成子集和：取负的那些数之和固定，正号那些之和也就固定了。", "设总和为 `total`、目标为 `target`，则正号之和必须是 `(total + target) / 2`。", "不是整数或为负就无解，否则用 0/1 背包数一数有多少个子集凑出这个和。"],
      time: "O(n * total)",
      space: "O(total)",
      methodName: "转化为子集和计数"
    },

    /* ---------------- 19. 最少把几个数取负 ---------------- */
    {
      id: "dk-target-sum-min-flips",
      title: "最少取负多少个数使总和等于目标",
      difficulty: "中等",
      fn: "target_sum_min_flips",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定正整数数组 `nums` 和目标 `target`。可以把任意若干个数**取负**（其余保持正号），求最少需要取负几个数，才能使整个数组之和等于 `target`。若做不到，返回 `-1`。",
      constraints: ["1 <= nums.length <= 20", "1 <= nums[i] <= 20", "-200 <= target <= 200"],
      notes: ["总和 10，目标 0，需要取负的数之和为 5：选 {2,3} 或 {1,4} 都只要取负 2 个数。", "总和 1，目标 2，等式不成立，返回 -1。", "总和 4，目标 0，取负任意一个 2 即可，答案是 1。"],
      gen: function (r, i) {
        const n = r.int(1, 20);
        return [r.arr(n, 1, 20), r.int(-200, 200)];
      },
      edges: [
        [[1, 2, 3, 4], 0],
        [[1], 2],
        [[2, 2], 0],
        [[1, 1, 1], 1],
        [[5, 3], 2]
      ],
      cpp: `int target_sum_min_flips(vector<int>& nums, int target) {
    const int INF = 1000000000;
    int total = 0;
    for (int v : nums) total += v;
    // 取负的数之和 = (total - target) / 2
    int diff = total - target;
    if (diff < 0 || diff % 2 != 0) return -1;
    int need = diff / 2;
    // dp[s] = 选出若干数使和恰为 s 的最少个数
    vector<int> dp(need + 1, INF);
    dp[0] = 0;
    for (int v : nums) {
        for (int s = need; s >= v; s--) {
            if (dp[s - v] + 1 < dp[s]) dp[s] = dp[s - v] + 1;
        }
    }
    return dp[need] == INF ? -1 : dp[need];
}`,
      py: `def target_sum_min_flips(nums, target):
    INF = 1000000000
    total = sum(nums)
    # 取负的数之和 = (total - target) / 2
    diff = total - target
    if diff < 0 or diff % 2 != 0:
        return -1
    need = diff // 2
    # dp[s] = 选出若干数使和恰为 s 的最少个数
    dp = [INF] * (need + 1)
    dp[0] = 0
    for v in nums:
        for s in range(need, v - 1, -1):
            if dp[s - v] + 1 < dp[s]:
                dp[s] = dp[s - v] + 1
    return -1 if dp[need] == INF else dp[need]`,
      idea: ["设被取负的数之和为 `X`，那么总和变成 `total - 2X`，要求等于 `target`。", "于是 `X = (total - target) / 2`，必须是整数且非负。", "接下来就是「凑出和为 X 的最少件数」的 0/1 背包，凑不出返回 -1。"],
      time: "O(n * total)",
      space: "O(total)",
      methodName: "转化为子集和 + 最少件数"
    },

    /* ---------------- 20. 能否分成两个等和子集 ---------------- */
    {
      id: "dk-partition-equal",
      title: "能否分成两个等和的子集",
      difficulty: "中等",
      fn: "partition_equal_subset",
      params: [["nums", "int[]"]],
      ret: "bool",
      cases: 32,
      intro: "给定正整数数组 `nums`，判断能否把它分成两个部分，使两部分的元素和相等（每个元素必须恰好属于其中一部分）。",
      constraints: ["1 <= nums.length <= 20", "1 <= nums[i] <= 20"],
      notes: ["总和 22，一半是 11，可以把 11 单独放一边、1+5+5 放另一边。", "总和 11 是奇数，不可能平分。", "两个 2 一边一个，正好等和。"],
      gen: function (r, i) {
        const n = r.int(1, 20);
        if (i % 3 === 0) {
          // 构造一个一定能平分的输入：先造一半，再镜像一份
          const half = r.int(1, 8);
          const a = r.arr(half, 1, 15);
          return [r.shuffle(a.concat(a))];
        }
        return [r.arr(n, 1, 20)];
      },
      edges: [
        [[1, 5, 11, 5]],
        [[1, 2, 3, 5]],
        [[2, 2]],
        [[1]],
        [[3, 3, 3, 3]]
      ],
      cpp: `bool partition_equal_subset(vector<int>& nums) {
    int total = 0;
    for (int v : nums) total += v;
    if (total % 2 != 0) return false;
    int target = total / 2;
    // dp[s] 表示能否凑出和 s
    vector<int> dp(target + 1, 0);
    dp[0] = 1;
    for (int v : nums) {
        for (int s = target; s >= v; s--) {
            if (dp[s - v]) dp[s] = 1;
        }
    }
    return dp[target] == 1;
}`,
      py: `def partition_equal_subset(nums):
    total = sum(nums)
    if total % 2 != 0:
        return False
    target = total // 2
    # dp[s] 表示能否凑出和 s
    dp = [False] * (target + 1)
    dp[0] = True
    for v in nums:
        for s in range(target, v - 1, -1):
            if dp[s - v]:
                dp[s] = True
    return dp[target]`,
      idea: ["两堆等和等价于「能否选出一部分元素，和正好是总和的一半」。", "总和是奇数时直接返回 false。", "跑一遍 0/1 子集和可行性 DP，看一半是否可凑出。"],
      time: "O(n * sum)",
      space: "O(sum)",
      methodName: "子集和可行性"
    },

    /* ---------------- 21. 分成两堆使和差最小 ---------------- */
    {
      id: "dk-partition-min-diff",
      title: "分成两堆使元素和之差最小",
      difficulty: "中等",
      fn: "partition_min_diff",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定正整数数组 `nums`，把它分成两个部分（每部分可以非空也可以为空），求两部分元素和之差的**最小可能值**。",
      constraints: ["1 <= nums.length <= 20", "1 <= nums[i] <= 20"],
      notes: ["总和 23，能凑出的不超过 11.5 的最大和是 11（2+7+1+1），两堆和差 23-2*11=1。", "只有一个元素，一边放它一边为空，差是 1。", "两个 3 一边一个，差是 0。"],
      gen: function (r, i) {
        const n = r.int(1, 20);
        return [r.arr(n, 1, 20)];
      },
      edges: [
        [[2, 7, 4, 1, 8, 1]],
        [[1]],
        [[3, 3]],
        [[1, 2, 3, 4]],
        [[5, 2]]
      ],
      cpp: `int partition_min_diff(vector<int>& nums) {
    int total = 0;
    for (int v : nums) total += v;
    int half = total / 2;
    // dp[s] 表示能否凑出和 s；找不超过一半的最大可凑和
    vector<int> dp(half + 1, 0);
    dp[0] = 1;
    for (int v : nums) {
        for (int s = half; s >= v; s--) {
            if (dp[s - v]) dp[s] = 1;
        }
    }
    for (int s = half; s >= 0; s--) {
        if (dp[s]) return total - 2 * s;
    }
    return total;
}`,
      py: `def partition_min_diff(nums):
    total = sum(nums)
    half = total // 2
    # dp[s] 表示能否凑出和 s；找不超过一半的最大可凑和
    dp = [False] * (half + 1)
    dp[0] = True
    for v in nums:
        for s in range(half, v - 1, -1):
            if dp[s - v]:
                dp[s] = True
    for s in range(half, -1, -1):
        if dp[s]:
            return total - 2 * s
    return total`,
      idea: ["两堆的和差 = `|total - 2S|`，其中 `S` 是其中一堆的和，所以要让 `S` 尽量接近 `total / 2`。", "用 0/1 背包求出所有能凑出的 `S`，取不超过 `total / 2` 的最大值。", "答案就是 `total - 2S`。"],
      time: "O(n * sum)",
      space: "O(sum)",
      methodName: "子集和 + 最接近一半"
    },

    /* ---------------- 22. 分成两个等和子集的方案数 ---------------- */
    {
      id: "dk-partition-ways-equal",
      title: "分成两个等和子集的方案数",
      difficulty: "困难",
      fn: "partition_ways_equal",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定正整数数组 `nums`，统计有多少种方式把它分成两个**等和**的部分。两个部分互换位置视为**同一种**方案，每个元素必须恰好属于其中一部分。",
      constraints: ["1 <= nums.length <= 15", "1 <= nums[i] <= 20"],
      notes: ["总和 6，一半是 3：选一对 (1,2) 有 2x2=4 种子集，除以两堆互换的 2 倍，得到 2 种分法。", "两个 1 只能一边一个，算 1 种。", "总和 3 是奇数，无法平分，方案数 0。"],
      gen: function (r, i) {
        const n = r.int(1, 15);
        if (i % 3 === 0) {
          const half = r.int(1, 6);
          const a = r.arr(half, 1, 12);
          return [r.shuffle(a.concat(a))];
        }
        return [r.arr(n, 1, 20)];
      },
      edges: [
        [[1, 1, 2, 2]],
        [[1, 1]],
        [[1, 2]],
        [[2, 2, 2, 2]],
        [[1, 1, 1, 3]]
      ],
      cpp: `int partition_ways_equal(vector<int>& nums) {
    int total = 0;
    for (int v : nums) total += v;
    if (total % 2 != 0) return 0;
    int target = total / 2;
    // dp[s] = 子集和恰为 s 的方案数
    vector<int> dp(target + 1, 0);
    dp[0] = 1;
    for (int v : nums) {
        for (int s = target; s >= v; s--) {
            dp[s] += dp[s - v];
        }
    }
    // 每个划分被「选出其中一堆」算了两次（两堆互换），除以 2
    return dp[target] / 2;
}`,
      py: `def partition_ways_equal(nums):
    total = sum(nums)
    if total % 2 != 0:
        return 0
    target = total // 2
    # dp[s] = 子集和恰为 s 的方案数
    dp = [0] * (target + 1)
    dp[0] = 1
    for v in nums:
        for s in range(target, v - 1, -1):
            dp[s] += dp[s - v]
    # 每个划分被「选出其中一堆」算了两次（两堆互换），除以 2
    return dp[target] // 2`,
      idea: ["先数出「选出一个和恰为一半的子集」的方案数。", "每个合法划分会被数两次：选第一堆和选第二堆其实是同一种划分。", "所以答案就是子集方案数除以 2。"],
      time: "O(n * sum)",
      space: "O(sum)",
      methodName: "子集和计数"
    },

    /* ---------------- 23. 能否分成个数与和都相等的两半 ---------------- */
    {
      id: "dk-partition-equal-size-sum",
      title: "能否分成个数与和都相等的两半",
      difficulty: "困难",
      fn: "partition_equal_size_sum",
      params: [["nums", "int[]"]],
      ret: "bool",
      cases: 32,
      intro: "给定正整数数组 `nums`（长度为偶数），判断能否把它分成两部分，使两部分**元素个数相等**且**元素和也相等**。每个元素必须恰好属于其中一部分。",
      constraints: ["1 <= nums.length <= 16", "nums.length 是偶数", "1 <= nums[i] <= 10"],
      notes: ["要选出 2 个数、和为 5：1+4 或 2+3 都行，所以可以分成两半。", "长度为奇数，不可能分成个数相等的两部分。", "选出 2 个数、和为 4：2+2 可以，另一对也是 2+2。"],
      gen: function (r, i) {
        const n = 2 * r.int(1, 8);
        if (i % 3 === 0) {
          const half = r.int(1, 8);
          const a = r.arr(half, 1, 10);
          return [r.shuffle(a.concat(a))];
        }
        return [r.arr(n, 1, 10)];
      },
      edges: [
        [[1, 2, 3, 4]],
        [[1, 2, 3]],
        [[2, 2, 2, 2]],
        [[1, 2, 3, 5]],
        [[1, 1, 1, 1, 2, 2]]
      ],
      cpp: `bool partition_equal_size_sum(vector<int>& nums) {
    int n = (int)nums.size();
    if (n % 2 != 0) return false;
    int total = 0;
    for (int v : nums) total += v;
    if (total % 2 != 0) return false;
    int half = total / 2;
    int need = n / 2;
    // dp[c][s] 表示能否选出 c 个数、和为 s
    vector<vector<int>> dp;
    for (int c = 0; c <= need; c++) {
        vector<int> row;
        for (int s = 0; s <= half; s++) row.push_back(0);
        dp.push_back(row);
    }
    dp[0][0] = 1;
    for (int i = 0; i < n; i++) {
        int v = nums[i];
        // 个数和和都倒序，保证每个元素只被选一次
        for (int c = need - 1; c >= 0; c--) {
            for (int s = half - v; s >= 0; s--) {
                if (dp[c][s]) dp[c + 1][s + v] = 1;
            }
        }
    }
    return dp[need][half] == 1;
}`,
      py: `def partition_equal_size_sum(nums):
    n = len(nums)
    if n % 2 != 0:
        return False
    total = sum(nums)
    if total % 2 != 0:
        return False
    half = total // 2
    need = n // 2
    # dp[c][s] 表示能否选出 c 个数、和为 s
    dp = [[False] * (half + 1) for _ in range(need + 1)]
    dp[0][0] = True
    for v in nums:
        # 个数和和都倒序，保证每个元素只被选一次
        for c in range(need - 1, -1, -1):
            for s in range(half - v, -1, -1):
                if dp[c][s]:
                    dp[c + 1][s + v] = True
    return dp[need][half]`,
      idea: ["比普通「等和划分」多一个要求：选出的元素个数必须正好一半。", "状态要加一维个数：`dp[c][s]` 表示能否选出 `c` 个数、和恰为 `s`。", "对每个元素，个数与和都倒序更新，最后看 `dp[n/2][total/2]`。"],
      time: "O(n * (n/2) * sum)",
      space: "O((n/2) * sum)",
      methodName: "二维 0/1 背包"
    },

    /* ---------------- 24. 和为目标的子集个数 ---------------- */
    {
      id: "dk-subset-sum-count",
      title: "和为目标的子集个数",
      difficulty: "中等",
      fn: "subset_sum_count",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定正整数数组 `nums` 和目标 `target`，统计有多少个子集（按下标区分）的元素和**恰好等于 `target`**。空集的和记为 `0`。",
      constraints: ["1 <= nums.length <= 15", "1 <= nums[i] <= 15", "0 <= target <= 60"],
      notes: ["五个 1 里选 3 个加进子集，共有 C(5,3)=10 种选法。", "1+2=3，只有这 1 个子集。", "唯一的数是 2，凑不出 1，方案数 0。"],
      gen: function (r, i) {
        const n = r.int(1, 15);
        return [r.arr(n, 1, 15), r.int(0, 60)];
      },
      edges: [
        [[1, 1, 1, 1, 1], 3],
        [[1, 2], 3],
        [[2], 1],
        [[1, 1], 2],
        [[3, 1, 2], 3]
      ],
      cpp: `int subset_sum_count(vector<int>& nums, int target) {
    // dp[s] = 和为 s 的子集个数（下标不同就算不同子集）
    vector<int> dp(target + 1, 0);
    dp[0] = 1;
    for (int v : nums) {
        for (int s = target; s >= v; s--) {
            dp[s] += dp[s - v];
        }
    }
    return dp[target];
}`,
      py: `def subset_sum_count(nums, target):
    # dp[s] = 和为 s 的子集个数（下标不同就算不同子集）
    dp = [0] * (target + 1)
    dp[0] = 1
    for v in nums:
        for s in range(target, v - 1, -1):
            dp[s] += dp[s - v]
    return dp[target]`,
      idea: ["和「凑出目标」的可行性 DP 类似，只是值从布尔改成方案数。", "每个元素只有选/不选两种，倒序枚举和，把 `dp[s - v]` 的方案数累加到 `dp[s]`。", "`dp[0] = 1` 表示空子集，最后返回 `dp[target]`。"],
      time: "O(n * target)",
      space: "O(target)",
      methodName: "子集和计数"
    },

    /* ---------------- 25. 子集和落在区间内的个数 ---------------- */
    {
      id: "dk-subset-sum-range-count",
      title: "子集和落在区间内的个数",
      difficulty: "困难",
      fn: "subset_sum_range_count",
      params: [["nums", "int[]"], ["lo", "int"], ["hi", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定正整数数组 `nums` 和区间 `[lo, hi]`，统计有多少个子集（按下标区分）的元素和落在这个闭区间内。空集的和记为 `0`。",
      constraints: ["1 <= nums.length <= 15", "1 <= nums[i] <= 10", "0 <= lo <= hi <= 60"],
      notes: ["子集和分别是 0、1、2、3，落在 [1,2] 内的有 {1} 和 {2}，共 2 个。", "区间是 [0,0]，只有空集的和是 0，答案是 1。", "唯一元素是 3，子集和只有 0 和 3，都不在 [1,2] 内，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(1, 15);
        const lo = r.int(0, 20);
        return [r.arr(n, 1, 10), lo, r.int(lo, 40)];
      },
      edges: [
        [[1, 2], 1, 2],
        [[1], 0, 0],
        [[3], 1, 2],
        [[1, 1, 1], 1, 2],
        [[2, 2], 0, 4]
      ],
      cpp: `int subset_sum_range_count(vector<int>& nums, int lo, int hi) {
    int total = 0;
    for (int v : nums) total += v;
    // dp[s] = 和为 s 的子集个数
    vector<int> dp(total + 1, 0);
    dp[0] = 1;
    for (int v : nums) {
        for (int s = total; s >= v; s--) {
            dp[s] += dp[s - v];
        }
    }
    int ans = 0;
    for (int s = lo; s <= hi && s <= total; s++) {
        if (s >= 0) ans += dp[s];
    }
    return ans;
}`,
      py: `def subset_sum_range_count(nums, lo, hi):
    total = sum(nums)
    # dp[s] = 和为 s 的子集个数
    dp = [0] * (total + 1)
    dp[0] = 1
    for v in nums:
        for s in range(total, v - 1, -1):
            dp[s] += dp[s - v]
    ans = 0
    for s in range(lo, min(hi, total) + 1):
        if s >= 0:
            ans += dp[s]
    return ans`,
      idea: ["先把「每个可能的子集和有多少个子集」全部算出来：标准的 0/1 背包计数。", "状态数组开到总和那么大即可，而后把落在 `[lo, hi]` 内的计数加起来。", "注意空集和 0 也会被统计，正好符合区间含 0 的情况。"],
      time: "O(n * sum)",
      space: "O(sum)",
      methodName: "子集和计数 + 区间求和"
    }
  ]
};
