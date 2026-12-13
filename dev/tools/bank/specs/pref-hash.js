/* 喵站 · 题库 spec · 前缀和（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件围绕「前缀和 + 哈希表」：
 * 子数组和计数、和能被 K 整除、同余下标、等值前缀、0/1 等量、平均值、
 * 后缀和等。每题的任务与输出形状都不同，避免同一任务换个数字。
 */
module.exports = {
  topic: "前缀和",
  problems: [
    /* ---------------- 1. 和为定值的子数组计数 ---------------- */
    {
      id: "ph-sum-k-count",
      title: "和为定值的子数组计数",
      difficulty: "中等",
      fn: "count_sum_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`（元素可正可负）和一个整数 `k`，统计和**恰好等于** `k` 的**非空连续子数组**有多少个。",
      constraints: ["0 <= nums.length <= 60", "-100 <= nums[i] <= 100", "-1000 <= k <= 1000"],
      points: ["用哈希表记录每个前缀和已经出现过多少次，就能把「枚举左端点」省掉。"],
      notes: ["三个 1 里，和为 2 的子数组是 [1,1]（下标 0~1）和 [1,1]（下标 1~2），共 2 个。", "3 本身和 1+2 都等于 3，共 2 个。", "空数组没有子数组，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const mode = i % 4;
        let nums;
        if (mode === 0) nums = r.arr(n, -100, 100);
        else if (mode === 1) nums = r.arr(n, -10, 10);
        else if (mode === 2) nums = r.arr(n, -1, 1);
        else nums = r.arr(n, -5, 5);
        let k;
        if (mode === 0) k = r.int(-100, 100);
        else if (mode === 1) k = r.int(-30, 30);
        else if (mode === 2) k = r.int(-3, 3);
        else k = r.int(-10, 10);
        return [nums, k];
      },
      edges: [
        [[1, 1, 1], 2],
        [[1, 2, 3], 3],
        [[], 0],
        [[-1, -1, 1], 0],
        [[5], 5],
        [[0, 0, 0], 0],
        [[-2, 1, -1, 2], 0]
      ],
      cpp: `int count_sum_k(vector<int>& nums, int k) {
    // 哈希表：键是前缀和，值是这种前缀和已经出现过多少次
    unordered_map<long long, int> cnt;
    cnt[0] = 1;                      // 空前缀，方便处理从下标 0 开始的子数组
    long long pre = 0;
    int ans = 0;
    for (int x : nums) {
        pre += x;                    // 当前前缀和
        if (cnt.count(pre - k)) ans += cnt[pre - k];   // 之前有多少个前缀和恰好是 pre - k
        cnt[pre]++;
    }
    return ans;
}`,
      py: `def count_sum_k(nums, k):
    # 哈希表：键是前缀和，值是这种前缀和已经出现过多少次
    cnt = {0: 1}                     # 空前缀，方便处理从下标 0 开始的子数组
    pre = 0
    ans = 0
    for x in nums:
        pre += x                     # 当前前缀和
        ans += cnt.get(pre - k, 0)   # 之前有多少个前缀和恰好是 pre - k
        cnt[pre] = cnt.get(pre, 0) + 1
    return ans`,
      idea: ["设前缀和 `pre[j] = nums[0] + ... + nums[j-1]`，那么子数组 `[i, j)` 的和就是 `pre[j] - pre[i]`。", "要让和等于 `k`，就需要 `pre[i] = pre[j] - k`。", "从左往右扫时用哈希表记下每个前缀和出现的次数，每到一个 `j` 就把 `pre[j] - k` 的出现次数累加进答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和 + 哈希表"
    },

    /* ---------------- 2. 和为零的子数组起点列表 ---------------- */
    {
      id: "ph-zero-sum-starts",
      title: "和为零的子数组起点列表",
      difficulty: "中等",
      fn: "zero_sum_starts",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，找出所有这样的下标：以它为起点，存在一个更靠后的终点，使这段**非空连续子数组的和为 0**。请返回这些起点下标，去重后按**升序**排列。",
      constraints: ["0 <= nums.length <= 60", "-50 <= nums[i] <= 50"],
      notes: ["[1,-1] 和 [1,-1,2,-2] 的和都是 0，起点 0 有效；[2,-2] 和为 0，起点 2 也有效。", "单个 0 的和就是 0，所以起点 0 有效。", "所有元素都是正数，任何子数组和都不可能是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -50, 50)];
        if (i % 3 === 1) return [r.arr(n, -2, 2)];
        return [r.arr(n, 1, 10)];
      },
      edges: [
        [[1, -1, 2, -2]],
        [[0]],
        [[1, 2, 3]],
        [[0, 0]],
        [[-1, 1, -1, 1]],
        [[5, -5, 0]]
      ],
      cpp: `vector<int> zero_sum_starts(vector<int>& nums) {
    int n = (int)nums.size();
    // 先求前缀和 pre[0..n]，元素值都不大，用 long long 更稳妥
    vector<long long> pre(n + 1, 0);
    for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nums[i];
    // 记录每个前缀和「最后一次」出现的下标
    unordered_map<long long, int> last;
    for (int i = 0; i <= n; i++) last[pre[i]] = i;
    vector<int> ans;
    for (int i = 0; i < n; i++) {
        // i 后面还有同值前缀和，说明存在以 i 为起点的零和子数组
        if (last[pre[i]] > i) ans.push_back(i);
    }
    return ans;
}`,
      py: `def zero_sum_starts(nums):
    n = len(nums)
    # 先求前缀和 pre[0..n]
    pre = [0] * (n + 1)
    for i in range(n):
        pre[i + 1] = pre[i] + nums[i]
    # 记录每个前缀和「最后一次」出现的下标
    last = {}
    for i in range(n + 1):
        last[pre[i]] = i
    ans = []
    for i in range(n):
        # i 后面还有同值前缀和，说明存在以 i 为起点的零和子数组
        if last[pre[i]] > i:
            ans.append(i)
    return ans`,
      idea: ["子数组 `[i, j)` 和为 0 等价于 `pre[i] == pre[j]`。", "对每个起点 `i`，只要它后面还有某个前缀和与 `pre[i]` 相同，它就是有效起点。", "先扫一遍记录每种前缀和最后出现的位置，再扫一遍所有起点做判断即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和 + 最后出现位置"
    },

    /* ---------------- 3. 和能被 K 整除的子数组个数 ---------------- */
    {
      id: "ph-div-k-count",
      title: "和能被K整除的子数组个数",
      difficulty: "中等",
      fn: "count_div_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个正整数 `k`，统计有多少个**非空连续子数组**的元素之和能被 `k` 整除。",
      constraints: ["0 <= nums.length <= 60", "-100 <= nums[i] <= 100", "2 <= k <= 100"],
      points: ["两个前缀和对 `k` 同余，它们之间的子数组和就能被 `k` 整除。"],
      notes: ["子数组 [0]、[4,5]、[4,5,0] 的和分别是 0、9、9，都能被 3 整除，共 3 个。", "[2] 和为 2，[1,2,3] 和为 6，都能被 2 整除，共 2 个。", "空数组没有子数组，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const k = r.int(2, 100);
        if (i % 3 === 0) return [r.arr(n, -100, 100), k];
        if (i % 3 === 1) return [r.arr(n, -10, 10), k];
        return [r.arr(n, 0, 20), r.int(2, 12)];
      },
      edges: [
        [[4, 5, 0], 3],
        [[1, 2, 3], 2],
        [[], 5],
        [[1, 1, 1], 3],
        [[-3, 6, -9], 3],
        [[7], 7]
      ],
      cpp: `int count_div_k(vector<int>& nums, int k) {
    // cnt[r]：前缀和对 k 取余等于 r 的次数
    vector<int> cnt(k, 0);
    cnt[0] = 1;                       // 空的前缀和余数为 0
    long long pre = 0;
    int ans = 0;
    for (int x : nums) {
        pre += x;
        // C++ 的负数取模会是负数，需要掰到 [0, k-1]
        int rem = (int)(((pre % k) + k) % k);
        ans += cnt[rem];              // 之前所有同余前缀都能组成合法子数组
        cnt[rem]++;
    }
    return ans;
}`,
      py: `def count_div_k(nums, k):
    # cnt[r]：前缀和对 k 取余等于 r 的次数
    cnt = [0] * k
    cnt[0] = 1                        # 空的前缀和余数为 0
    pre = 0
    ans = 0
    for x in nums:
        pre += x
        rem = pre % k                 # Python 对正数 k 取模，结果天然在 0..k-1
        ans += cnt[rem]               # 之前所有同余前缀都能组成合法子数组
        cnt[rem] += 1
    return ans`,
      idea: ["子数组 `[i, j)` 的和能被 `k` 整除，等价于 `pre[i]` 与 `pre[j]` 对 `k` 同余。", "于是从左往右扫前缀和，用数组记下每个余数已经出现过多少次。", "每到一个新前缀，就把与它同余的历史前缀数量累加进答案。"],
      time: "O(n)",
      space: "O(k)",
      methodName: "同余前缀计数"
    },

    /* ---------------- 4. 和能被K整除的最长连续段 ---------------- */
    {
      id: "ph-div-k-longest",
      title: "和能被K整除的最长连续段",
      difficulty: "中等",
      fn: "longest_div_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个正整数 `k`，求**和能被 `k` 整除**的连续子数组里，长度最大是多少。这样的子数组不存在时返回 `0`。",
      constraints: ["0 <= nums.length <= 60", "-100 <= nums[i] <= 100", "2 <= k <= 100"],
      points: ["要让长度最大，每种余数只需要记住它「第一次」出现的位置。"],
      notes: ["整个数组的和是 9，能被 3 整除，长度是 3。", "整个数组的和是 10，能被 5 整除，长度是 4。", "只有一个 1，和不能被 2 整除，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const k = r.int(2, 30);
        if (i % 3 === 0) return [r.arr(n, -20, 20), k];
        if (i % 3 === 1) return [r.arr(n, -3, 3), k];
        return [r.arr(n, 0, 15), r.int(2, 12)];
      },
      edges: [
        [[4, 5, 0], 3],
        [[1, 2, 3, 4], 5],
        [[1], 2],
        [[2, 4, 6], 2],
        [[0, 0], 7],
        [[1, 1, 1, 1], 2]
      ],
      cpp: `int longest_div_k(vector<int>& nums, int k) {
    // first[r]：余数 r 第一次出现的前缀下标；没出现过就填 -1
    vector<int> first(k, -1);
    first[0] = 0;
    long long pre = 0;
    int ans = 0;
    for (int j = 1; j <= (int)nums.size(); j++) {
        pre += nums[j - 1];
        int rem = (int)(((pre % k) + k) % k);
        if (first[rem] == -1) {
            first[rem] = j;           // 第一次出现，记下来
        } else {
            int len = j - first[rem]; // 与最早同余前缀之间的区间
            if (len > ans) ans = len;
        }
    }
    return ans;
}`,
      py: `def longest_div_k(nums, k):
    # first[r]：余数 r 第一次出现的前缀下标；没出现过就是 -1
    first = [-1] * k
    first[0] = 0
    pre = 0
    ans = 0
    for j in range(1, len(nums) + 1):
        pre += nums[j - 1]
        rem = pre % k
        if first[rem] == -1:
            first[rem] = j            # 第一次出现，记下来
        else:
            ans = max(ans, j - first[rem])
    return ans`,
      idea: ["和能被 `k` 整除的区间，两个端点的前缀和同余。", "固定右端点时，左端点取「该余数第一次出现的位置」能让区间最长。", "所以只需记录每种余数首次出现的前缀下标，扫一遍取最大长度。"],
      time: "O(n)",
      space: "O(k)",
      methodName: "同余首次出现"
    },

    /* ---------------- 5. 累计和第一次达到目标值 ---------------- */
    {
      id: "ph-first-prefix-target",
      title: "累计和第一次达到目标值",
      difficulty: "简单",
      fn: "first_prefix_target",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个目标值 `target`，请返回**最少需要前几个元素**的和恰好等于 `target`（返回元素个数，从 1 开始计）。如果无论取多长都达不到，返回 `-1`。",
      constraints: ["0 <= nums.length <= 60", "-100 <= nums[i] <= 100", "-2000 <= target <= 2000"],
      notes: ["1 + 2 + 3 = 6，取前 3 个元素时第一次达到 6。", "1 + 2 = 3，取前 2 个元素就达到了 3。", "总和只有 6，永远到不了 7，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const nums = r.arr(n, -100, 100);
        if (n > 0 && i % 3 === 0) {
          /* 保证能命中：把某个前缀和当目标 */
          const m = r.int(1, n);
          let s = 0;
          for (let t = 0; t < m; t++) s += nums[t];
          return [nums, s];
        }
        return [nums, r.int(-2000, 2000)];
      },
      edges: [
        [[1, 2, 3], 6],
        [[1, 2, 3], 3],
        [[1, 2, 3], 7],
        [[], 0],
        [[-2, 5, -3], 0],
        [[2], 2],
        [[0, 5], 0]
      ],
      cpp: `int first_prefix_target(vector<int>& nums, int target) {
    // 边累加边比较，第一次相等就返回已经加过的元素个数
    long long pre = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        pre += nums[i];
        if (pre == target) return i + 1;
    }
    return -1;
}`,
      py: `def first_prefix_target(nums, target):
    # 边累加边比较，第一次相等就返回已经加过的元素个数
    pre = 0
    for i, x in enumerate(nums):
        pre += x
        if pre == target:
            return i + 1
    return -1`,
      idea: ["从左往右累加前缀和。", "每加一个元素就和目标比较，第一次相等时，加入的元素个数就是答案。", "扫完仍不相等就返回 -1。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "边累加边比较"
    },

    /* ---------------- 6. 和恰为K的最短连续段 ---------------- */
    {
      id: "ph-shortest-sum-k",
      title: "和恰为K的最短连续段",
      difficulty: "中等",
      fn: "shortest_sum_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`（元素可正可负）和一个整数 `k`，求**和恰好等于 `k`** 的连续子数组的最短长度。不存在这样的子数组时返回 `-1`。",
      constraints: ["0 <= nums.length <= 60", "-100 <= nums[i] <= 100", "-1000 <= k <= 1000"],
      points: ["右端固定时，左端要尽量靠右，才能让长度最短。"],
      notes: ["[3] 单独一个元素就凑够 3，长度是 1。", "[1,1] 的和是 2，长度是 2。", "总和只有 6，凑不出 7，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -10, 10), r.int(-10, 10)];
        if (i % 3 === 1) return [r.arr(n, -100, 100), r.int(-200, 200)];
        return [r.arr(n, -2, 2), r.int(-3, 3)];
      },
      edges: [
        [[1, 2, 3], 3],
        [[1, 1, 1], 2],
        [[1, 2, 3], 7],
        [[5], 5],
        [[0], 0],
        [[-1, 2, 1, -2], 0],
        [[2, -2, 2], 2]
      ],
      cpp: `int shortest_sum_k(vector<int>& nums, int k) {
    // last[前缀和] = 这个前缀和最近一次出现的下标
    unordered_map<long long, int> last;
    last[0] = 0;
    long long pre = 0;
    int ans = -1;
    for (int j = 1; j <= (int)nums.size(); j++) {
        pre += nums[j - 1];
        if (last.count(pre - k)) {
            int len = j - last[pre - k]; // 左端越靠右，长度越短
            if (ans == -1 || len < ans) ans = len;
        }
        last[pre] = j;             // 每次都要更新成最近一次出现
    }
    return ans;
}`,
      py: `def shortest_sum_k(nums, k):
    # last[前缀和] = 这个前缀和最近一次出现的下标
    last = {0: 0}
    pre = 0
    ans = -1
    for j in range(1, len(nums) + 1):
        pre += nums[j - 1]
        if pre - k in last:
            length = j - last[pre - k]   # 左端越靠右，长度越短
            if ans == -1 or length < ans:
                ans = length
        last[pre] = j                # 每次都要更新成最近一次出现
    return ans`,
      idea: ["子数组 `[i, j)` 和为 `k` 等价于 `pre[i] = pre[j] - k`。", "右端点固定时，要让长度最短，就要取满足条件、且下标最靠右的左端点。", "所以哈希表里存每个前缀和**最近一次**出现的位置，每到一个右端点就取对应左端点的位置求长度，最后取全局最小值。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和 + 最早下标"
    },

    /* ---------------- 7. 和在区间内的子数组个数 ---------------- */
    {
      id: "ph-range-sum-count",
      title: "和在区间内的子数组个数",
      difficulty: "困难",
      fn: "count_sum_in_range",
      params: [["nums", "int[]"], ["lo", "int"], ["hi", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和两个整数 `lo <= hi`，统计有多少个**非空连续子数组**的和落在闭区间 `[lo, hi]` 内。数组元素绝对值很小，方便用哈希表逐值累加。",
      constraints: ["0 <= nums.length <= 60", "-5 <= nums[i] <= 5", "-10 <= lo <= hi <= 10"],
      notes: ["子数组 [1,2] 的和是 3、[2] 的和是 2、[3] 的和是 3，都在 [2,4] 内；[2,3] 的和是 5 超出，共 3 个。", "六个非空子数组的和分别是 -1、0、1、-1、1、0，全部落在 [-1,1] 内，共 6 个。", "空数组没有子数组，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const lo = r.int(-10, 0);
        const hi = r.int(lo, 10);
        return [r.arr(n, -5, 5), lo, hi];
      },
      edges: [
        [[1, 2, 3], 2, 4],
        [[-1, 0, 1], -1, 1],
        [[], 0, 0],
        [[2, -2], 0, 0],
        [[5, 5], 9, 11],
        [[-5, 5], -1, 0]
      ],
      cpp: `int count_sum_in_range(vector<int>& nums, int lo, int hi) {
    // cnt[前缀和] = 出现次数；子数组和 = pre[j] - pre[i]
    unordered_map<long long, int> cnt;
    cnt[0] = 1;
    long long pre = 0;
    int ans = 0;
    for (int x : nums) {
        pre += x;
        // 需要 pre[i] 落在 [pre - hi, pre - lo] 内
        for (long long t = pre - hi; t <= pre - lo; t++) {
            if (cnt.count(t)) ans += cnt[t];
        }
        cnt[pre]++;
    }
    return ans;
}`,
      py: `def count_sum_in_range(nums, lo, hi):
    # cnt[前缀和] = 出现次数；子数组和 = pre[j] - pre[i]
    cnt = {0: 1}
    pre = 0
    ans = 0
    for x in nums:
        pre += x
        # 需要 pre[i] 落在 [pre - hi, pre - lo] 内
        for t in range(pre - hi, pre - lo + 1):
            ans += cnt.get(t, 0)
        cnt[pre] = cnt.get(pre, 0) + 1
    return ans`,
      idea: ["子数组 `[i, j)` 的和是 `pre[j] - pre[i]`，要落在 `[lo, hi]` 就等价于 `pre[i]` 落在 `[pre[j]-hi, pre[j]-lo]`。", "数组元素很小，前缀和的取值范围也小，所以可以枚举这个小区间里的每个值，去哈希表里取出现次数累加。", "这样每个右端点只需处理一个很小的窗口，复杂度是 `O(n * (hi - lo + 1))`。"],
      time: "O(n * (hi - lo))",
      space: "O(n)",
      methodName: "前缀和 + 值域枚举"
    },

    /* ---------------- 8. 和为偶数的子数组个数 ---------------- */
    {
      id: "ph-even-sum-count",
      title: "和为偶数的子数组个数",
      difficulty: "简单",
      fn: "count_even_sum",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`，统计有多少个**非空连续子数组**的元素之和是偶数。",
      constraints: ["0 <= nums.length <= 60", "-100 <= nums[i] <= 100"],
      points: ["只关心和的奇偶，用前缀和的两个奇偶状态就够了。"],
      notes: ["[2] 和 [1,2,3] 的和分别是 2 和 6，都是偶数，共 2 个。", "两个单元素与整个数组的和都是偶数，共 3 个。", "只有一个奇数，任何子数组和都是奇数，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -100, 100)];
        if (i % 3 === 1) return [r.arr(n, -5, 5)];
        return [r.arr(n, 0, 1)];
      },
      edges: [
        [[1, 2, 3]],
        [[2, 4]],
        [[1]],
        [[-2, -4]],
        [[0, 0, 0]],
        [[1, 2]]
      ],
      cpp: `int count_even_sum(vector<int>& nums) {
    // 只需要前缀和的奇偶：cnt[0] 偶数前缀、cnt[1] 奇数前缀
    int cnt[2] = {1, 0};
    int parity = 0;                   // 当前前缀和的奇偶
    int ans = 0;
    for (int x : nums) {
        parity = (parity + ((x % 2) + 2) % 2) % 2;   // 负奇数也要算成奇数
        ans += cnt[parity];           // 同奇偶的两个前缀之间是偶数长度... 即偶数和的子数组
        cnt[parity]++;
    }
    return ans;
}`,
      py: `def count_even_sum(nums):
    # 只需要前缀和的奇偶：cnt[0] 偶数前缀、cnt[1] 奇数前缀
    cnt = [1, 0]
    parity = 0                        # 当前前缀和的奇偶
    ans = 0
    for x in nums:
        parity ^= x % 2               # Python 的负数取模仍得到 0/1
        ans += cnt[parity]            # 同奇偶的两个前缀之间的子数组和是偶数
        cnt[parity] += 1
    return ans`,
      idea: ["子数组和 = 两个前缀和之差，差是偶数当且仅当两个前缀和**奇偶相同**。", "用一个长度 2 的计数器分别记录偶数前缀和奇数前缀出现的次数。", "每到一个新前缀，就把与它同奇偶的历史前缀数量累加进答案。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "前缀奇偶计数"
    },

    /* ---------------- 9. 恰含K个奇数的子数组个数 ---------------- */
    {
      id: "ph-odd-k-count",
      title: "恰含K个奇数的子数组个数",
      difficulty: "中等",
      fn: "count_exact_k_odds",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和非负整数 `k`，统计有多少个**非空连续子数组**里恰好含有 `k` 个奇数。",
      constraints: ["0 <= nums.length <= 60", "-100 <= nums[i] <= 100", "0 <= k <= 8"],
      notes: ["恰好含 1 个奇数的子数组有 [1]、[3]、[1,2]、[2,3]、[3,4]、[2,3,4]，共 6 个。", "数组里没有奇数，每个子数组都恰含 0 个奇数，共 6 个。", "恰好含 2 个奇数的只有 [1,3] 和 [3,5]，共 2 个。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const k = r.int(0, 8);
        if (i % 2 === 0) return [r.arr(n, -20, 20), k];
        return [r.arr(n, 0, 9), r.int(0, Math.min(8, n + 1))];
      },
      edges: [
        [[1, 2, 3, 4], 1],
        [[2, 4, 6], 0],
        [[1, 3, 5], 2],
        [[], 0],
        [[1, 1], 2],
        [[0, 0, 0], 0]
      ],
      cpp: `int count_exact_k_odds(vector<int>& nums, int k) {
    // oddPre：到目前为止的奇数个数；cnt[c] 这种「奇数前缀」出现的次数
    unordered_map<int, int> cnt;
    cnt[0] = 1;
    int oddPre = 0;
    int ans = 0;
    for (int x : nums) {
        if (((x % 2) + 2) % 2 == 1) oddPre++;   // 负奇数也算奇数
        if (cnt.count(oddPre - k)) ans += cnt[oddPre - k];   // 之前奇数个数 = 当前 - k
        cnt[oddPre]++;
    }
    return ans;
}`,
      py: `def count_exact_k_odds(nums, k):
    # oddPre：到目前为止的奇数个数；cnt[c] 这种「奇数前缀」出现的次数
    cnt = {0: 1}
    odd_pre = 0
    ans = 0
    for x in nums:
        if x % 2 != 0:
            odd_pre += 1
        ans += cnt.get(odd_pre - k, 0)   # 之前奇数个数 = 当前 - k
        cnt[odd_pre] = cnt.get(odd_pre, 0) + 1
    return ans`,
      idea: ["把「奇数个数」当作前缀量：`oddPre[j] - oddPre[i]` 就是子数组 `[i, j)` 里的奇数个数。", "要恰好等于 `k`，需要 `oddPre[i] = oddPre[j] - k`。", "用哈希表记录每种奇数前缀出现次数，扫一遍即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀奇数计数 + 哈希表"
    },

    /* ---------------- 10. 0与1数量相同的最长子数组 ---------------- */
    {
      id: "ph-equal-01-longest",
      title: "0与1数量相同的最长子数组",
      difficulty: "中等",
      fn: "longest_equal_01",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含 `0` 和 `1` 的数组 `nums`，求**0 和 1 的数量相同**的连续子数组的最长长度。不存在这样的子数组时返回 `0`。",
      constraints: ["0 <= nums.length <= 60", "nums[i] 只会是 0 或 1"],
      points: ["把 0 看成 -1，问题就变成「和为 0 的最长子数组」。"],
      notes: ["[0,1] 里 0 和 1 各一个，长度是 2。", "取前两个元素 [0,1]，长度是 2。", "全是 1，永远凑不出相同数量，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const v = [];
        for (let t = 0; t < n; t++) v.push(r.int(0, 1));
        return [v];
      },
      edges: [
        [[0, 1]],
        [[0, 1, 0]],
        [[1, 1, 1]],
        [[0, 0, 1, 1]],
        [[0]],
        [[1, 0, 1, 0]]
      ],
      cpp: `int longest_equal_01(vector<int>& nums) {
    // 把 0 看成 -1，前缀和相等就说明中间 0/1 数量相同
    unordered_map<int, int> first;
    first[0] = 0;
    int pre = 0, ans = 0;
    for (int j = 1; j <= (int)nums.size(); j++) {
        pre += (nums[j - 1] == 1 ? 1 : -1);
        if (!first.count(pre)) {
            first[pre] = j;           // 只记第一次出现
        } else {
            int len = j - first[pre];
            if (len > ans) ans = len;
        }
    }
    return ans;
}`,
      py: `def longest_equal_01(nums):
    # 把 0 看成 -1，前缀和相等就说明中间 0/1 数量相同
    first = {0: 0}
    pre = 0
    ans = 0
    for j in range(1, len(nums) + 1):
        pre += 1 if nums[j - 1] == 1 else -1
        if pre not in first:
            first[pre] = j            # 只记第一次出现
        else:
            ans = max(ans, j - first[pre])
    return ans`,
      idea: ["把 `0` 看作 `-1`、`1` 还是 `1`，那么「0 和 1 数量相同」就等价于子数组和等于 0。", "子数组和为 0 等价于两端前缀和相等。", "记录每种前缀和第一次出现的位置，右端每扫到一次同值前缀就更新最长长度。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "0/1 转 ±1 + 前缀和"
    },

    /* ---------------- 11. 0与1数量相同的子数组个数 ---------------- */
    {
      id: "ph-equal-01-count",
      title: "0与1数量相同的子数组个数",
      difficulty: "中等",
      fn: "count_equal_01",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含 `0` 和 `1` 的数组 `nums`，统计有多少个**非空连续子数组**中 `0` 和 `1` 的数量相同。",
      constraints: ["0 <= nums.length <= 60", "nums[i] 只会是 0 或 1"],
      notes: ["只有 [0,1] 这一段 0 和 1 各一个，答案是 1。", "子数组 [0,1]（下标 0~1）和 [1,0]（下标 1~2）各有一个 0 和 1，共 2 个。", "全是 1，答案为 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const v = [];
        for (let t = 0; t < n; t++) v.push(r.int(0, 1));
        return [v];
      },
      edges: [
        [[0, 1]],
        [[0, 1, 0]],
        [[1, 1, 1]],
        [[0, 1, 0, 1]],
        [[0, 0, 1]],
        [[0]]
      ],
      cpp: `int count_equal_01(vector<int>& nums) {
    // 0 记 -1、1 记 1；统计前缀和相同的下标对数量
    unordered_map<int, int> cnt;
    cnt[0] = 1;
    int pre = 0, ans = 0;
    for (int x : nums) {
        pre += (x == 1 ? 1 : -1);
        if (cnt.count(pre)) ans += cnt[pre];
        cnt[pre]++;
    }
    return ans;
}`,
      py: `def count_equal_01(nums):
    # 0 记 -1、1 记 1；统计前缀和相同的下标对数量
    cnt = {0: 1}
    pre = 0
    ans = 0
    for x in nums:
        pre += 1 if x == 1 else -1
        ans += cnt.get(pre, 0)
        cnt[pre] = cnt.get(pre, 0) + 1
    return ans`,
      idea: ["同样把 `0` 看成 `-1`，则 0/1 数量相同等价于子数组和为 0。", "子数组和等于 0 等价于两个前缀和相等。", "用哈希表记录每种前缀和已经出现多少次，每到一个新前缀就累加同值历史前缀的数量。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和同值配对"
    },

    /* ---------------- 12. 平均值恰好为K的子数组个数 ---------------- */
    {
      id: "ph-avg-k-count",
      title: "平均值恰好为K的子数组个数",
      difficulty: "困难",
      fn: "count_avg_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个整数 `k`，统计有多少个**非空连续子数组**的**平均值恰好等于整数 `k`**（平均值是整数且等于 `k`）。",
      constraints: ["0 <= nums.length <= 60", "-100 <= nums[i] <= 100", "-50 <= k <= 50"],
      points: ["平均值等于 `k` 等价于每个元素都减去 `k` 之后，子数组和为 0。"],
      notes: ["子数组 [2] 和 [1,2,3] 的平均值都是 2，共 2 个。", "六个非空子数组的平均值都是 2，共 6 个。", "数组里最大平均值只有 3，凑不出 5，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const k = r.int(-50, 50);
        if (i % 3 === 0) return [r.arr(n, -100, 100), k];
        if (i % 3 === 1) return [r.arr(n, -20, 20), r.int(-10, 10)];
        return [r.arr(n, -3, 3), r.int(-2, 2)];
      },
      edges: [
        [[1, 2, 3], 2],
        [[2, 2, 2], 2],
        [[1, 2, 3], 5],
        [[5], 5],
        [[1, 3], 2],
        [[], 0]
      ],
      cpp: `int count_avg_k(vector<int>& nums, int k) {
    // 平均值 = k 等价于 (nums[i] - k) 的子数组和为 0
    unordered_map<long long, int> cnt;
    cnt[0] = 1;
    long long pre = 0;
    int ans = 0;
    for (int x : nums) {
        pre += (long long)x - k;
        if (cnt.count(pre)) ans += cnt[pre];
        cnt[pre]++;
    }
    return ans;
}`,
      py: `def count_avg_k(nums, k):
    # 平均值 = k 等价于 (nums[i] - k) 的子数组和为 0
    cnt = {0: 1}
    pre = 0
    ans = 0
    for x in nums:
        pre += x - k
        ans += cnt.get(pre, 0)
        cnt[pre] = cnt.get(pre, 0) + 1
    return ans`,
      idea: ["设子数组长度为 `len`、和为 `sum`，平均值等于 `k` 等价于 `sum = k * len`。", "把每个元素都减去 `k`，上式就变成「变换后的子数组和为 0」。", "于是问题化为统计和为 0 的子数组个数，用前缀和相等配对即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "减去 K 转化为零和"
    },

    /* ---------------- 13. 各余数首次出现的前缀位置 ---------------- */
    {
      id: "ph-remainder-first",
      title: "各余数首次出现的前缀位置",
      difficulty: "中等",
      fn: "first_remainder_index",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和正整数 `k`。前缀和定义为 `pre[0] = 0`、`pre[i] = nums[0] + ... + nums[i-1]`（共 `n+1` 个）。对每个余数 `r = 0, 1, ..., k-1`，求**最小的下标 `i`** 使得 `pre[i] % k == r`；不存在时记为 `-1`。按 `r` 从小到大返回一个长度为 `k` 的数组。",
      constraints: ["0 <= nums.length <= 60", "-100 <= nums[i] <= 100", "2 <= k <= 6"],
      notes: ["前缀和依次是 0、1、3、6，对 3 取余是 0、1、0、0：余数 0 首次出现在下标 0，余数 1 首次出现在下标 1，余数 2 从未出现。", "前缀和 0、5 对 2 取余是 0、1，答案是 [0,1]。", "空数组只有前缀和 0，其余余数都不存在。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const k = r.int(2, 6);
        if (i % 2 === 0) return [r.arr(n, -100, 100), k];
        return [r.arr(n, -10, 10), r.int(2, 6)];
      },
      edges: [
        [[1, 2, 3], 3],
        [[5], 2],
        [[], 4],
        [[3, 3, 3], 2],
        [[-1, -1], 3],
        [[0, 0], 5]
      ],
      cpp: `vector<int> first_remainder_index(vector<int>& nums, int k) {
    vector<int> ans(k, -1);
    long long pre = 0;
    for (int i = 0; i <= (int)nums.size(); i++) {
        if (i > 0) pre += nums[i - 1];
        int rem = (int)(((pre % k) + k) % k);
        if (ans[rem] == -1) ans[rem] = i;   // 第一次出现才记录
    }
    return ans;
}`,
      py: `def first_remainder_index(nums, k):
    ans = [-1] * k
    pre = 0
    for i in range(len(nums) + 1):
        if i > 0:
            pre += nums[i - 1]
        rem = pre % k
        if ans[rem] == -1:
            ans[rem] = i                 # 第一次出现才记录
    return ans`,
      idea: ["直接依次计算每个前缀和，并对 `k` 取余（负数要掰到 `0..k-1`）。", "对每个余数只在第一次遇到时记下当时的下标。", "扫描完 `n+1` 个前缀（下标 0 到 n）后，没被填过的余数保持 `-1`。"],
      time: "O(n + k)",
      space: "O(k)",
      methodName: "前缀和逐项取余"
    },

    /* ---------------- 14. 等值前缀和中间隔不小于d的对数 ---------------- */
    {
      id: "ph-equal-prefix-gap-count",
      title: "等值前缀和中间隔不小于d的对数",
      difficulty: "困难",
      fn: "count_equal_prefix_gap",
      params: [["nums", "int[]"], ["d", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和正整数 `d`。设 `pre[0] = 0`、`pre[i] = nums[0] + ... + nums[i-1]`，共 `n+1` 个前缀和。统计有多少对下标 `0 <= i < j <= n` 同时满足 `pre[i] == pre[j]` 且 `j - i >= d`。",
      constraints: ["0 <= nums.length <= 60", "-5 <= nums[i] <= 5", "1 <= d <= 8"],
      points: ["把前缀和相同的下标放进同一组，组内下标天然有序，再用一个跟随指针数间隔达标的对数。"],
      notes: ["前缀和依次是 0、1、0、1、0。值 0 的下标 0、2、4 贡献 3 对，值 1 的下标 1、3 贡献 1 对，共 4 对。", "前缀和 0、0 两个下标间隔 1，不小于 1，共 1 对。", "前缀和 0、1、3 中没有任何相同值，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const d = r.int(1, 8);
        if (i % 2 === 0) return [r.arr(n, -5, 5), d];
        return [r.arr(n, -2, 2), r.int(1, 5)];
      },
      edges: [
        [[1, -1, 1, -1], 2],
        [[0], 1],
        [[1, 2], 5],
        [[], 1],
        [[0, 0, 0], 1],
        [[5], 1]
      ],
      cpp: `int count_equal_prefix_gap(vector<int>& nums, int d) {
    int n = (int)nums.size();
    vector<long long> pre(n + 1, 0);
    for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nums[i];
    // cnt 里只放「距离当前下标至少 d」的那些左端点的前缀和
    unordered_map<long long, int> cnt;
    long long ans = 0;
    for (int j = 0; j <= n; j++) {
        if (j >= d) cnt[pre[j - d]]++;     // 下标 j-d 及更早都可以当左端点
        if (cnt.count(pre[j])) ans += cnt[pre[j]];
    }
    return (int)ans;
}`,
      py: `def count_equal_prefix_gap(nums, d):
    n = len(nums)
    pre = [0] * (n + 1)
    for i in range(n):
        pre[i + 1] = pre[i] + nums[i]
    # cnt 里只放「距离当前下标至少 d」的那些左端点的前缀和
    cnt = {}
    ans = 0
    for j in range(n + 1):
        if j >= d:
            cnt[pre[j - d]] = cnt.get(pre[j - d], 0) + 1   # 下标 j-d 及更早都是合法左端点
        ans += cnt.get(pre[j], 0)
    return ans`,
      idea: ["先求前缀和，再把相同前缀和对应的下标收集到同一个列表里（列表天然升序）。", "对每一组，从左往右枚举右端点 `r`，维护一个只增不减的指针 `ptr`：凡是满足 `pos[r] - pos[ptr] >= d` 的左端点都留在 `ptr` 之前。", "每个右端点贡献 `ptr` 对，累加起来就是答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "同值分组 + 双指针"
    },

    /* ---------------- 15. 和的绝对值不超过K的子数组个数 ---------------- */
    {
      id: "ph-abs-sum-count",
      title: "和的绝对值不超过K的子数组个数",
      difficulty: "中等",
      fn: "count_abs_sum_le_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和非负整数 `k`，统计有多少个**非空连续子数组**的元素之和的**绝对值**不超过 `k`，即 `-k <= sum <= k`。",
      constraints: ["0 <= nums.length <= 60", "-5 <= nums[i] <= 5", "0 <= k <= 8"],
      notes: ["[1,-1] 的和是 0，绝对值不超过 0，共 1 个。", "[2] 的和是 2，绝对值超过 1，答案是 0。", "三个子数组 [0]、[0]、[0,0] 的和都是 0，共 3 个。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const k = r.int(0, 8);
        if (i % 2 === 0) return [r.arr(n, -5, 5), k];
        return [r.arr(n, -2, 2), r.int(0, 4)];
      },
      edges: [
        [[1, -1], 0],
        [[2], 1],
        [[0, 0], 0],
        [[-2, 2], 2],
        [[5], 8],
        [[1, 2], 1]
      ],
      cpp: `int count_abs_sum_le_k(vector<int>& nums, int k) {
    // cnt[前缀和] = 该前缀和出现次数；子数组和 = pre[j] - pre[i]
    unordered_map<long long, int> cnt;
    cnt[0] = 1;
    long long pre = 0;
    int ans = 0;
    for (int x : nums) {
        pre += x;
        // 需要 pre[i] 落在 [pre - k, pre + k] 内
        for (long long t = pre - k; t <= pre + k; t++) {
            if (cnt.count(t)) ans += cnt[t];
        }
        cnt[pre]++;
    }
    return ans;
}`,
      py: `def count_abs_sum_le_k(nums, k):
    # cnt[前缀和] = 该前缀和出现次数；子数组和 = pre[j] - pre[i]
    cnt = {0: 1}
    pre = 0
    ans = 0
    for x in nums:
        pre += x
        # 需要 pre[i] 落在 [pre - k, pre + k] 内
        for t in range(pre - k, pre + k + 1):
            ans += cnt.get(t, 0)
        cnt[pre] = cnt.get(pre, 0) + 1
    return ans`,
      idea: ["子数组和 `pre[j] - pre[i]` 的绝对值不超过 `k`，等价于 `pre[i]` 落在 `[pre[j]-k, pre[j]+k]`。", "元素绝对值很小，前缀和的波动范围也小，可以直接枚举这个长度只有 `2k+1` 的小区间。", "每到一个右端点，把区间内每个值在哈希表里的出现次数累加；然后把当前前缀和也记进哈希表。"],
      time: "O(n * k)",
      space: "O(n)",
      methodName: "前缀和 + 小窗口枚举"
    },

    /* ---------------- 16. 每个起点上和为K的子数组个数 ---------------- */
    {
      id: "ph-sum-k-starts",
      title: "每个起点上和为K的子数组个数",
      difficulty: "中等",
      fn: "count_sum_k_by_start",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`，返回一个与 `nums` 等长的数组 `ans`，其中 `ans[i]` 表示：以 `i` 为起点、和**恰好等于** `k` 的非空连续子数组有多少个。",
      constraints: ["0 <= nums.length <= 60", "-50 <= nums[i] <= 50", "-200 <= k <= 200"],
      points: ["从右往左扫，用一个哈希表记住右端那些前缀和各自出现了几次。"],
      notes: ["起点 0 有 [1,1] 一个，起点 1 有 [1,1] 一个，起点 2 没有，答案是 [1,1,0]。", "起点 0 有 [1,2]，起点 1 没有，起点 2 有 [3]，答案是 [1,0,1]。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 2 === 0) return [r.arr(n, -50, 50), r.int(-200, 200)];
        return [r.arr(n, -3, 3), r.int(-6, 6)];
      },
      edges: [
        [[1, 1, 1], 2],
        [[1, 2, 3], 3],
        [[], 5],
        [[0, 0], 0],
        [[-1, 1, -1], -1],
        [[5], 0]
      ],
      cpp: `vector<int> count_sum_k_by_start(vector<int>& nums, int k) {
    int n = (int)nums.size();
    vector<long long> pre(n + 1, 0);
    for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nums[i];
    vector<int> ans(n, 0);
    // 从右往左：cnt 里存的是 pre[i+1..n] 的出现次数
    unordered_map<long long, int> cnt;
    cnt[pre[n]] = 1;
    for (int i = n - 1; i >= 0; i--) {
        if (cnt.count(pre[i] + k)) ans[i] = cnt[pre[i] + k];   // pre[j] - pre[i] == k
        cnt[pre[i]]++;                    // 把 pre[i] 也加入右端集合
    }
    return ans;
}`,
      py: `def count_sum_k_by_start(nums, k):
    n = len(nums)
    pre = [0] * (n + 1)
    for i in range(n):
        pre[i + 1] = pre[i] + nums[i]
    ans = [0] * n
    # 从右往左：cnt 里存的是 pre[i+1..n] 的出现次数
    cnt = {pre[n]: 1}
    for i in range(n - 1, -1, -1):
        ans[i] = cnt.get(pre[i] + k, 0)   # pre[j] - pre[i] == k
        cnt[pre[i]] = cnt.get(pre[i], 0) + 1
    return ans`,
      idea: ["以 `i` 为起点、到 `j` 结束的子数组和等于 `k`，等价于 `pre[j] = pre[i] + k`。", "从右往左扫描时，`pre[i+1..n]` 这些右端前缀和已经统计在哈希表里。", "每到一个 `i`，直接从表里取 `pre[i] + k` 的出现次数作为 `ans[i]`，再把 `pre[i]` 加入表。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "反向扫描 + 哈希表"
    },

    /* ---------------- 17. 和为K的第一个子数组端点 ---------------- */
    {
      id: "ph-first-subarray-k",
      title: "和为K的第一个子数组端点",
      difficulty: "中等",
      fn: "first_subarray_sum_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "在所有和**恰好等于** `k` 的非空连续子数组中，找出**结束下标最小**的那一个；若有并列，取**起始下标最小**的。返回 `[l, r]`（含两端、从 0 开始）。不存在这样的子数组时返回 `[-1, -1]`。",
      constraints: ["0 <= nums.length <= 60", "-100 <= nums[i] <= 100", "-1000 <= k <= 1000"],
      notes: ["[3] 单独一个元素就凑出 3，结束下标 0 最早，返回 [0,0]。", "[1,2] 的和是 3，返回 [0,1]。", "所有子数组都凑不出 7，返回 [-1,-1]。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 2 === 0) return [r.arr(n, -100, 100), r.int(-300, 300)];
        return [r.arr(n, -5, 5), r.int(-10, 10)];
      },
      edges: [
        [[3, 1, 2], 3],
        [[1, 2, 3], 3],
        [[1, 2], 7],
        [[1, -1, 1], 1],
        [[0], 0],
        [[5], 3]
      ],
      cpp: `vector<int> first_subarray_sum_k(vector<int>& nums, int k) {
    // first[前缀和] = 该前缀和第一次出现的下标（保证左端点最小）
    unordered_map<long long, int> first;
    first[0] = 0;
    long long pre = 0;
    for (int j = 1; j <= (int)nums.size(); j++) {
        pre += nums[j - 1];
        if (first.count(pre - k)) {
            vector<int> ans;
            ans.push_back(first[pre - k]);  // 左端点
            ans.push_back(j - 1);           // 右端点（含）
            return ans;
        }
        if (first.find(pre) == first.end()) first[pre] = j;
    }
    vector<int> none;
    none.push_back(-1);
    none.push_back(-1);
    return none;
}`,
      py: `def first_subarray_sum_k(nums, k):
    # first[前缀和] = 该前缀和第一次出现的下标（保证左端点最小）
    first = {0: 0}
    pre = 0
    for j in range(1, len(nums) + 1):
        pre += nums[j - 1]
        if pre - k in first:
            return [first[pre - k], j - 1]
        if pre not in first:
            first[pre] = j
    return [-1, -1]`,
      idea: ["按结束下标从小到大枚举右端点，第一次找到合法子数组就返回，天然满足「结束下标最小」。", "对每个右端点 `j`，需要左端点满足 `pre[i] = pre[j] - k`；取该前缀和第一次出现的位置，就满足并列时左端点最小。", "用哈希表维护每个前缀和第一次出现的位置即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和 + 首次出现"
    },

    /* ---------------- 18. 后缀和为目标值的起点个数 ---------------- */
    {
      id: "ph-suffix-sum-k-count",
      title: "后缀和为目标值的起点个数",
      difficulty: "简单",
      fn: "count_suffix_sum_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`。对每个起点 `i`（`0 <= i < n`），计算从 `i` 到末尾的后缀和 `nums[i] + ... + nums[n-1]`。统计有多少个起点的后缀和**恰好等于** `k`。",
      constraints: ["0 <= nums.length <= 60", "-100 <= nums[i] <= 100", "-1000 <= k <= 1000"],
      points: ["后缀和等于总和减去前缀和，所以可以只统计前缀和。"],
      notes: ["总和是 6，只有起点 0 的后缀和等于 6，共 1 个。", "起点 1 的后缀和是 2 + 3 = 5，恰好等于 k，共 1 个。", "没有哪个后缀和等于 0，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 2 === 0) return [r.arr(n, -100, 100), r.int(-300, 300)];
        return [r.arr(n, -5, 5), r.int(-10, 10)];
      },
      edges: [
        [[1, 2, 3], 6],
        [[1, 2, 3], 5],
        [[1, 2, 3], 0],
        [[5], 0],
        [[0], 0],
        [[2, -2], 0]
      ],
      cpp: `int count_suffix_sum_k(vector<int>& nums, int k) {
    int n = (int)nums.size();
    // 前缀和 pre[0..n]
    vector<long long> pre(n + 1, 0);
    for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nums[i];
    long long total = pre[n];
    // 后缀和 i..n-1 = total - pre[i]，要等于 k，即 pre[i] == total - k
    long long target = total - k;
    unordered_map<long long, int> cnt;
    for (int i = 0; i < n; i++) cnt[pre[i]]++;
    if (cnt.count(target)) return cnt[target];
    return 0;
}`,
      py: `def count_suffix_sum_k(nums, k):
    n = len(nums)
    # 前缀和 pre[0..n]
    pre = [0] * (n + 1)
    for i in range(n):
        pre[i + 1] = pre[i] + nums[i]
    total = pre[n]
    # 后缀和 i..n-1 = total - pre[i]，要等于 k，即 pre[i] == total - k
    target = total - k
    cnt = {}
    for i in range(n):
        cnt[pre[i]] = cnt.get(pre[i], 0) + 1
    return cnt.get(target, 0)`,
      idea: ["后缀和 `i..n-1` 等于总和减去前缀和 `pre[i]`。", "要让它等于 `k`，就需要 `pre[i] == total - k`。", "统计下标 `0..n-1` 里有多少个前缀和等于 `total - k` 即可（注意空后缀不算）。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "总和减前缀和"
    },

    /* ---------------- 19. 和为定值且长度为偶数的子数组个数 ---------------- */
    {
      id: "ph-even-len-sum-k",
      title: "和为定值且长度为偶数的子数组个数",
      difficulty: "困难",
      fn: "count_even_len_sum_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`，统计有多少个**非空连续子数组**同时满足：元素之和恰好等于 `k`，且子数组长度是**偶数**。",
      constraints: ["0 <= nums.length <= 60", "-10 <= nums[i] <= 10", "-50 <= k <= 50"],
      points: ["长度是偶数，等价于两个端点的下标奇偶性相同。"],
      notes: ["和为 2 的偶数长度子数组是 [1,1]（下标 0~1）和 [1,1]（下标 1~2），共 2 个。", "和为 6 的子数组只有整个数组，长度 3 是奇数，不算，答案是 0。", "[2,2] 整个数组和为 4、长度为 2，共 1 个。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 2 === 0) return [r.arr(n, -10, 10), r.int(-50, 50)];
        return [r.arr(n, -2, 2), r.int(-6, 6)];
      },
      edges: [
        [[1, 1, 1], 2],
        [[1, 2, 3], 6],
        [[2, 2], 4],
        [[0, 0], 0],
        [[5], 5],
        [[1, -1], 0]
      ],
      cpp: `int count_even_len_sum_k(vector<int>& nums, int k) {
    // 键 = 前缀和 * 2 + 下标奇偶，把「值相同且奇偶相同」的前缀归到一类
    unordered_map<long long, int> cnt;
    cnt[0] = 1;                       // pre[0] = 0，下标 0（偶数位）
    long long pre = 0;
    int ans = 0;
    for (int j = 1; j <= (int)nums.size(); j++) {
        pre += nums[j - 1];
        long long target = (pre - k) * 2 + j % 2;
        if (cnt.count(target)) ans += cnt[target];
        long long self = pre * 2 + j % 2;
        cnt[self]++;
    }
    return ans;
}`,
      py: `def count_even_len_sum_k(nums, k):
    # 键 = (前缀和, 下标奇偶)，把「值相同且奇偶相同」的前缀归到一类
    cnt = {(0, 0): 1}                 # pre[0] = 0，下标 0 是偶数
    pre = 0
    ans = 0
    for j in range(1, len(nums) + 1):
        pre += nums[j - 1]
        ans += cnt.get((pre - k, j % 2), 0)
        key = (pre, j % 2)
        cnt[key] = cnt.get(key, 0) + 1
    return ans`,
      idea: ["子数组 `[i, j)` 的和为 `k` 需要 `pre[i] = pre[j] - k`。", "长度 `j - i` 为偶数，等价于 `i` 与 `j` 的下标奇偶性相同。", "用 `(前缀和, 下标奇偶)` 作为哈希键：每到一个右端点，累加与它同奇偶、前缀和恰好为 `pre[j] - k` 的历史数量。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和 + 下标奇偶"
    },

    /* ---------------- 20. 和能被K整除的最短连续段 ---------------- */
    {
      id: "ph-div-k-shortest",
      title: "和能被K整除的最短连续段",
      difficulty: "中等",
      fn: "shortest_div_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和正整数 `k`，求**和能被 `k` 整除**的连续子数组的最短长度。不存在这样的子数组时返回 `-1`。",
      constraints: ["0 <= nums.length <= 60", "-100 <= nums[i] <= 100", "2 <= k <= 30"],
      notes: ["子数组 [0] 的和是 0，能被 3 整除，长度 1 就是最短的。", "[2,3] 的和是 5，能被 5 整除，长度是 2。", "只有一个 1，任何子数组和都不能被 2 整除，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const k = r.int(2, 30);
        if (i % 2 === 0) return [r.arr(n, -100, 100), k];
        return [r.arr(n, -5, 5), r.int(2, 10)];
      },
      edges: [
        [[4, 5, 0], 3],
        [[1, 2, 3], 5],
        [[1], 2],
        [[0], 7],
        [[2, 4], 2],
        [[1, 1, 1], 3]
      ],
      cpp: `int shortest_div_k(vector<int>& nums, int k) {
    // last[r]：余数 r 最近一次出现的前缀下标
    vector<int> last(k, -1);
    last[0] = 0;
    long long pre = 0;
    int ans = -1;
    for (int j = 1; j <= (int)nums.size(); j++) {
        pre += nums[j - 1];
        int rem = (int)(((pre % k) + k) % k);
        if (last[rem] != -1) {
            int len = j - last[rem];   // 取最近一次出现，长度才最短
            if (ans == -1 || len < ans) ans = len;
        }
        last[rem] = j;
    }
    return ans;
}`,
      py: `def shortest_div_k(nums, k):
    # last[r]：余数 r 最近一次出现的前缀下标
    last = [-1] * k
    last[0] = 0
    pre = 0
    ans = -1
    for j in range(1, len(nums) + 1):
        pre += nums[j - 1]
        rem = pre % k
        if last[rem] != -1:
            length = j - last[rem]    # 取最近一次出现，长度才最短
            if ans == -1 or length < ans:
                ans = length
        last[rem] = j
    return ans`,
      idea: ["和能被 `k` 整除，等价于两个端点的前缀和对 `k` 同余。", "固定右端点时，左端点越靠右区间越短，所以每种余数只要记住**最近一次**出现的位置。", "扫一遍前缀和，遇到见过的余数就更新最短长度，最后更新该余数的最近位置。"],
      time: "O(n)",
      space: "O(k)",
      methodName: "同余最近出现"
    },

    /* ---------------- 21. 和为零的最短连续段 ---------------- */
    {
      id: "ph-zero-sum-shortest",
      title: "和为零的最短连续段",
      difficulty: "中等",
      fn: "shortest_zero_sum",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`（元素可正可负），求**元素之和等于 0** 的非空连续子数组的最短长度。不存在这样的子数组时返回 `-1`。",
      constraints: ["0 <= nums.length <= 60", "-5 <= nums[i] <= 5"],
      notes: ["前缀和依次是 0、1、0、2、0。第一次回到 0 是取 [1,-1]（长度 2），所以最短是 2。", "单个 0 的和就是 0，长度 1。", "所有元素都是正数，凑不出和为 0，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 2 === 0) return [r.arr(n, -5, 5)];
        return [r.arr(n, -1, 1)];
      },
      edges: [
        [[1, -1, 2, -2]],
        [[0]],
        [[1, 2]],
        [[1, -1, 1, -1]],
        [[-2, 1, 1]],
        [[3, -1, -2, 4]]
      ],
      cpp: `int shortest_zero_sum(vector<int>& nums) {
    // last[前缀和] = 该前缀和最近一次出现的下标
    unordered_map<long long, int> last;
    last[0] = 0;
    long long pre = 0;
    int ans = -1;
    for (int j = 1; j <= (int)nums.size(); j++) {
        pre += nums[j - 1];
        if (last.count(pre)) {
            int len = j - last[pre];
            if (ans == -1 || len < ans) ans = len;
        }
        last[pre] = j;
    }
    return ans;
}`,
      py: `def shortest_zero_sum(nums):
    # last[前缀和] = 该前缀和最近一次出现的下标
    last = {0: 0}
    pre = 0
    ans = -1
    for j in range(1, len(nums) + 1):
        pre += nums[j - 1]
        if pre in last:
            length = j - last[pre]
            if ans == -1 or length < ans:
                ans = length
        last[pre] = j
    return ans`,
      idea: ["和为零的子数组，两个端点的前缀和相等。", "要让区间最短，右端点固定时应取前缀和最近一次出现的位置。", "用哈希表维护每个前缀和最近一次出现的下标，边扫边更新最短长度。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和最近出现"
    },

    /* ---------------- 22. 累计和不超过目标的最长前缀 ---------------- */
    {
      id: "ph-longest-prefix-le-k",
      title: "累计和不超过目标的最长前缀",
      difficulty: "简单",
      fn: "longest_prefix_le_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`，求最大的长度 `m`（`0 <= m <= n`），使得前 `m` 个元素之和不超过 `k`。`m = 0` 表示空前缀，其和记为 `0`。返回这个长度 `m`。",
      constraints: ["0 <= nums.length <= 60", "-10 <= nums[i] <= 10", "-30 <= k <= 30"],
      notes: ["前缀和依次是 1、3、6：前 2 个元素的和 3 不超过 3，前 3 个和 6 超出，最长是 2。", "前缀和依次是 -1、-2、-3，全都不超过 -2，整段都取，长度是 3。", "第一个元素 5 就超过 1，只能取空前缀，长度是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 2 === 0) return [r.arr(n, -10, 10), r.int(-30, 30)];
        return [r.arr(n, -3, 3), r.int(-8, 8)];
      },
      edges: [
        [[1, 2, 3], 3],
        [[-1, -1, -1], -2],
        [[5], 1],
        [[], 0],
        [[0, 0], 0],
        [[2, -5, 2], -1]
      ],
      cpp: `int longest_prefix_le_k(vector<int>& nums, int k) {
    // 边累加边判断，记录满足条件的最长长度
    long long pre = 0;
    int best = 0;                     // 空前缀长度 0
    for (int i = 0; i < (int)nums.size(); i++) {
        pre += nums[i];
        if (pre <= k) best = i + 1;
    }
    return best;
}`,
      py: `def longest_prefix_le_k(nums, k):
    # 边累加边判断，记录满足条件的最长长度
    pre = 0
    best = 0                          # 空前缀长度 0
    for i, x in enumerate(nums):
        pre += x
        if pre <= k:
            best = i + 1
    return best`,
      idea: ["从前往后累加前缀和，前缀和对应一个前缀长度。", "只要当前前缀和不超过 `k`，就把答案更新成当前长度（空前缀长度 0 已作为初始值）。", "扫描结束留下的最大长度就是答案。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "前缀和取最大"
    },

    /* ---------------- 23. 出现次数最多的前缀和 ---------------- */
    {
      id: "ph-most-frequent-prefix",
      title: "出现次数最多的前缀和",
      difficulty: "中等",
      fn: "most_frequent_prefix",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，它的前缀和共 `n + 1` 个（`pre[0] = 0`）。返回出现次数最多的那个前缀和；若出现次数并列，返回**最早出现**的那个。",
      constraints: ["0 <= nums.length <= 60", "-10 <= nums[i] <= 10"],
      points: ["先统计次数，再按下标顺序扫一遍，就能自动处理「并列取最早」。"],
      notes: ["前缀和依次是 0、1、0、1、0，0 出现 3 次最多，答案是 0。", "前缀和依次是 0、1、2、1，1 出现 2 次最多，答案是 1。", "前缀和依次是 0、-1、-2，都只出现一次，最早出现的是 0，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 2 === 0) return [r.arr(n, -10, 10)];
        return [r.arr(n, -2, 2)];
      },
      edges: [
        [[1, -1, 1, -1]],
        [[1, 1, -1]],
        [[-1, -1]],
        [[]],
        [[0, 0, 1]],
        [[2, -2, 2]]
      ],
      cpp: `int most_frequent_prefix(vector<int>& nums) {
    int n = (int)nums.size();
    vector<long long> pre(n + 1, 0);
    for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nums[i];
    // 先统计每个前缀和出现次数
    unordered_map<long long, int> cnt;
    for (int i = 0; i <= n; i++) cnt[pre[i]]++;
    // 再按出现顺序扫一遍：次数严格变大才更新，并列时自然保留最早出现的值
    long long ans = pre[0];
    int best = 0;
    for (int i = 0; i <= n; i++) {
        if (cnt[pre[i]] > best) {
            best = cnt[pre[i]];
            ans = pre[i];
        }
    }
    return (int)ans;
}`,
      py: `def most_frequent_prefix(nums):
    n = len(nums)
    pre = [0] * (n + 1)
    for i in range(n):
        pre[i + 1] = pre[i] + nums[i]
    # 先统计每个前缀和出现次数
    cnt = {}
    for v in pre:
        cnt[v] = cnt.get(v, 0) + 1
    # 再按出现顺序扫一遍：次数严格变大才更新，并列时自然保留最早出现的值
    ans = pre[0]
    best = 0
    for v in pre:
        if cnt[v] > best:
            best = cnt[v]
            ans = v
    return ans`,
      idea: ["先求全部 `n+1` 个前缀和，并用哈希表统计每个值出现几次。", "再按原始顺序遍历前缀和：只有出现次数严格更大时才替换答案。", "这样出现次数并列时会保留下标更小（更早出现）的那个前缀和。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "计数 + 顺序扫描"
    },

    /* ---------------- 24. 同余前缀下标距离的总和 ---------------- */
    {
      id: "ph-same-remainder-distance-sum",
      title: "同余前缀下标距离的总和",
      difficulty: "困难",
      fn: "sum_same_remainder_distance",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums` 和正整数 `k`。对所有满足 `0 <= i < j <= n` 且 `pre[i] % k == pre[j] % k` 的下标对（`pre` 是长度 `n+1` 的前缀和），把 `j - i` 累加起来，返回这个总和。",
      constraints: ["0 <= nums.length <= 60", "-10 <= nums[i] <= 10", "2 <= k <= 10"],
      points: ["对同一余数的一组下标，位置越大，它作为右端点时贡献可以按公式一次算清。"],
      notes: ["前缀和 0、1、3、6 对 3 取余是 0、1、0、0；余数 0 的下标是 0、2、3，距离和 2 + 3 + 1 = 6。", "前缀和 0、2、6 对 2 的余数都是 0，下标 0、1、2 的距离和 1 + 2 + 1 = 4。", "前缀和 0、1、3 对 3 的余数是 0、1、0，只有下标 0 和 2 同余，距离是 2。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const k = r.int(2, 10);
        if (i % 2 === 0) return [r.arr(n, -10, 10), k];
        return [r.arr(n, -2, 2), r.int(2, 5)];
      },
      edges: [
        [[1, 2, 3], 3],
        [[2, 4], 2],
        [[1], 3],
        [[0], 1],
        [[], 5],
        [[3, 3, 3], 3]
      ],
      cpp: `long long sum_same_remainder_distance(vector<int>& nums, int k) {
    // 每个余数维护：已出现次数、已出现下标之和
    unordered_map<int, int> cnt;
    unordered_map<int, long long> sumPos;
    long long pre = 0;
    long long ans = 0;
    for (int j = 0; j <= (int)nums.size(); j++) {
        if (j > 0) pre += nums[j - 1];
        int rem = (int)(((pre % k) + k) % k);
        // 当前 j 与之前每个同余下标 i 的距离和 = cnt * j - sumPos
        ans += (long long)cnt[rem] * j - sumPos[rem];
        cnt[rem]++;
        sumPos[rem] += j;
    }
    return ans;
}`,
      py: `def sum_same_remainder_distance(nums, k):
    # 每个余数维护：已出现次数 cnt、已出现下标之和 sum_pos
    groups = {}
    pre = 0
    ans = 0
    for j in range(len(nums) + 1):
        if j > 0:
            pre += nums[j - 1]
        rem = pre % k
        if rem in groups:
            cnt, sum_pos = groups[rem]
            # 当前 j 与之前每个同余下标 i 的距离和 = cnt * j - sum_pos
            ans += cnt * j - sum_pos
            groups[rem] = (cnt + 1, sum_pos + j)
        else:
            groups[rem] = (1, j)
    return ans`,
      idea: ["对每个余数，我们把出现过的前缀下标收集成一组。", "当处理到下标 `j` 时，它与组内之前每个下标 `i` 的距离和是 `Σ(j - i) = cnt * j - sumPos`。", "于是每个余数只需维护「出现次数」和「下标之和」，一遍扫描就能求出所有同余下标对的距离总和。"],
      time: "O(n)",
      space: "O(k)",
      methodName: "同余分组 + 公式累加"
    },

    /* ---------------- 25. 不同前缀和的个数 ---------------- */
    {
      id: "ph-distinct-prefix-count",
      title: "不同前缀和的个数",
      difficulty: "简单",
      fn: "count_distinct_prefix",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，前缀和共 `n + 1` 个（`pre[0] = 0`）。返回这些前缀和里**不同取值**的个数。",
      constraints: ["0 <= nums.length <= 60", "-50 <= nums[i] <= 50"],
      notes: ["前缀和依次是 0、1、0，只有 0 和 1 两个不同值。", "前缀和依次是 0、0、0，只有 1 个不同值。", "前缀和依次是 0、1、2，三个值互不相同，答案是 3。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 2 === 0) return [r.arr(n, -50, 50)];
        return [r.arr(n, -2, 2)];
      },
      edges: [
        [[1, -1]],
        [[0, 0]],
        [[1, 1]],
        [[]],
        [[2, -2, 2]],
        [[-3, 3, -3, 3]]
      ],
      cpp: `int count_distinct_prefix(vector<int>& nums) {
    // 把 n+1 个前缀和丢进哈希集合去重
    unordered_set<long long> seen;
    long long pre = 0;
    seen.insert(pre);                 // pre[0]
    for (int x : nums) {
        pre += x;
        seen.insert(pre);
    }
    return (int)seen.size();
}`,
      py: `def count_distinct_prefix(nums):
    # 把 n+1 个前缀和丢进集合去重
    seen = set()
    pre = 0
    seen.add(pre)                    # pre[0]
    for x in nums:
        pre += x
        seen.add(pre)
    return len(seen)`,
      idea: ["从 `pre[0] = 0` 出发，边扫边累加，得到全部 `n+1` 个前缀和。", "把它们全部放进哈希集合，集合大小就是不同取值的个数。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希集合去重"
    }
  ]
};
