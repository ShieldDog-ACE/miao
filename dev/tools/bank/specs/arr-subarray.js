/* 喵站 · 题库 spec · 数组 · 子数组枚举与统计（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件把「子数组」当成主角：
 * 子数组个数、最大子数组和、和恰好等于目标的子数组、最长 / 最短子数组、
 * 平均值最大 / 平均值达标、极差与交替和、所有子数组的汇总统计……
 * 规模统一压得很小（n <= 40 为主），两道线性题到 n <= 100，鼓励先枚举再想优化。
 */
module.exports = {
  topic: "数组",
  problems: [
    /* ---------------- 1. 全部子数组的个数 ---------------- */
    {
      id: "asb-count-subarrays",
      title: "全部子数组的个数",
      difficulty: "简单",
      fn: "count_all_subarrays",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个长度为 `n` 的整数数组 `nums`，返回它**非空连续子数组**的个数。连续子数组指数组里一段下标连续的元素。元素的值不影响答案。",
      constraints: ["0 <= nums.length <= 40", "-1000 <= nums[i] <= 1000"],
      notes: ["长度 3 的数组，长度 1、2、3 的子数组分别有 3、2、1 个，共 6 个。", "空数组没有任何非空子数组，答案是 0。", "只有一个元素时，只有它自己一个子数组。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        return [r.arr(n, -1000, 1000)];
      },
      edges: [
        [[1, 2, 3]],
        [[]],
        [[5]],
        [[1, 1, 1, 1]]
      ],
      cpp: `long long count_all_subarrays(vector<int>& nums) {
    // 按起点数：起点 0 有 n 个终点，起点 1 有 n-1 个 …… 共 n*(n+1)/2 个
    long long n = (long long)nums.size();
    return n * (n + 1) / 2;
}`,
      py: `def count_all_subarrays(nums):
    # 非空连续子数组总数就是 n*(n+1)/2
    n = len(nums)
    return n * (n + 1) // 2`,
      idea: ["固定起点后，终点可以从起点一路取到末尾，个数依次是 n、n-1、……、1。", "这个等差数列求和就是 `n * (n + 1) / 2`，不必真的把子数组枚举一遍。"],
      time: "O(1)",
      space: "O(1)",
      methodName: "等差数列计数"
    },

    /* ---------------- 2. 最大和子数组的最大长度 ---------------- */
    {
      id: "asb-max-sum-longest-len",
      title: "最大和子数组的最大长度",
      difficulty: "中等",
      fn: "longest_max_sum_subarray",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非空**整数数组 `nums`。先求出所有非空连续子数组中元素和的最大值，再在所有取到该最大值的子数组里，返回**最长的长度**。",
      constraints: ["1 <= nums.length <= 40", "-1000 <= nums[i] <= 1000"],
      notes: ["最大和是 3+4-1+2 = 8，对应长度 4 的子数组 [3,4,-1,2]。", "最大和就是 5 本身，只能取长度 1。", "全是负数时，最大和是 -1，长度 1。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, -10, 10)];
        if (i % 4 === 2) return [r.arr(n, 1, 50)];
        return [r.arr(n, -50, -1)];
      },
      edges: [
        [[1, -2, 3, 4, -1, 2]],
        [[5, -1, -1]],
        [[-3, -1, -2]],
        [[2, 2, -5, 2, 2]]
      ],
      cpp: `int longest_max_sum_subarray(vector<int>& nums) {
    // 枚举所有子数组并维护和：和更大就换，和相等时取更长的那个
    int n = (int)nums.size();
    int best = nums[0], bestLen = 1;
    for (int l = 0; l < n; l++) {
        int sum = 0;
        for (int r = l; r < n; r++) {
            sum += nums[r];
            int len = r - l + 1;
            if (sum > best || (sum == best && len > bestLen)) {
                best = sum;
                bestLen = len;
            }
        }
    }
    return bestLen;
}`,
      py: `def longest_max_sum_subarray(nums):
    # 枚举所有子数组并维护和：和更大就换，和相等时取更长的
    n = len(nums)
    best = nums[0]
    best_len = 1
    for l in range(n):
        s = 0
        for r in range(l, n):
            s += nums[r]
            length = r - l + 1
            if s > best or (s == best and length > best_len):
                best = s
                best_len = length
    return best_len`,
      idea: ["先枚举所有非空子数组，一边枚举一边用滑动累加得到元素和。", "用一个 `best` 记最大和、`bestLen` 记它对应的最长长度。", "和严格更大时整体更新；和恰好相等时只尝试把长度换更长。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举取最优"
    },

    /* ---------------- 3. 和恰为目标值的最短长度 ---------------- */
    {
      id: "asb-shortest-exact-sum",
      title: "和恰为目标值的最短长度",
      difficulty: "中等",
      fn: "shortest_exact_sum",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `target`，返回元素之和**恰好等于** `target` 的最短非空连续子数组的长度。如果不存在这样的子数组，返回 `0`。元素可以是负数。",
      constraints: ["1 <= nums.length <= 40", "-100 <= nums[i] <= 100", "-200 <= target <= 200"],
      notes: ["只有一个元素 3 的 `[3]` 和就是 3，长度最短为 1。", "[2,2] 的和是 4，长度为 2，也可以整个数组长度为 2。", "[-1,-1,-2] 里 [-2] 单独就构成 -2，长度 1。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const nums = r.arr(n, -5, 5);
        if (i % 2 === 0) return [nums, r.int(-6, 6)];
        /* 一半的用例直接取某个子数组的和当 target，保证答案存在 */
        const l = r.int(0, n - 1), rr = r.int(l, n - 1);
        let sum = 0;
        for (let k = l; k <= rr; k++) sum += nums[k];
        return [nums, sum];
      },
      edges: [
        [[1, 2, 3], 3],
        [[2, 2, 2], 4],
        [[-1, -1, -2], -2],
        [[5, -3, 3], 5],
        [[1, 1], 7]
      ],
      cpp: `int shortest_exact_sum(vector<int>& nums, int target) {
    // 枚举所有子数组，用滑动累加求区间和，命中目标就更新最短长度
    int n = (int)nums.size();
    int best = 0;
    for (int l = 0; l < n; l++) {
        int sum = 0;
        for (int r = l; r < n; r++) {
            sum += nums[r];
            if (sum == target) {
                int len = r - l + 1;
                if (best == 0 || len < best) best = len;
            }
        }
    }
    return best;
}`,
      py: `def shortest_exact_sum(nums, target):
    # 枚举所有子数组，命中目标就更新最短长度
    n = len(nums)
    best = 0
    for l in range(n):
        s = 0
        for r in range(l, n):
            s += nums[r]
            if s == target:
                length = r - l + 1
                if best == 0 or length < best:
                    best = length
    return best`,
      idea: ["枚举左端点，右端点一路向右扩展，边扩展边累加区间和。", "每当区间和恰好等于 `target` 就得到一个候选长度，取其中最小。", "一个都没命中就返回 0。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举区间"
    },

    /* ---------------- 4. 和为奇数的子数组个数 ---------------- */
    {
      id: "asb-odd-sum-count",
      title: "和为奇数的子数组个数",
      difficulty: "中等",
      fn: "count_odd_sum",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums`，统计有多少个非空连续子数组的元素之和是**奇数**。判断奇偶时负数按它本身的奇偶看待（`-3` 是奇数）。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["和为奇数的子数组有 [1]、[3]、[1,2]（和为 3）、[2,3]（和为 5），共 4 个。", "空数组没有子数组，答案是 0。", "数组里只有一个偶数 2，任何子数组和都不是奇数，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 4 === 0) return [r.arr(n, -9, 9)];
        if (i % 4 === 1) return [r.arr(n, 0, 1)];
        if (i % 4 === 2) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, 2, 2)];
      },
      edges: [
        [[1, 2, 3]],
        [[]],
        [[2]],
        [[1]],
        [[-3, 3]]
      ],
      cpp: `long long count_odd_sum(vector<int>& nums) {
    // 子数组和的奇偶 = 两个前缀和奇偶是否不同。记下偶数前缀、奇数前缀各有多少个
    long long evenCnt = 1, oddCnt = 0;   // 空前缀的和为 0，算偶数前缀
    int pre = 0;
    long long ans = 0;
    for (int x : nums) {
        // 看 x 的奇偶：奇数就把前缀奇偶取反（站内模拟器不认位运算符号，用减法取反）
        if (x % 2 != 0) pre = 1 - pre;
        if (pre) { ans += evenCnt; oddCnt++; }
        else { ans += oddCnt; evenCnt++; }
    }
    return ans;
}`,
      py: `def count_odd_sum(nums):
    # 子数组和的奇偶 = 两个前缀和奇偶是否不同
    even_cnt = 1                 # 空前缀和 0，是偶数前缀
    odd_cnt = 0
    pre = 0
    ans = 0
    for x in nums:
        # 看 x 的奇偶：奇数就把前缀奇偶取反
        if x % 2 != 0:
            pre = 1 - pre
        if pre:
            ans += even_cnt
            odd_cnt += 1
        else:
            ans += odd_cnt
            even_cnt += 1
    return ans`,
      idea: ["区间 `[l, r]` 的和等于两个前缀和之差，它是不是奇数只取决于两个前缀和的奇偶是否不同。", "从左往右扫，维护「已经出现过的偶数前缀个数」和「奇数前缀个数」。", "当前前缀是奇数就和之前所有偶数前缀配对；是偶数就和之前所有奇数前缀配对。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "前缀奇偶配对",
      challenge: "O(n^2)"
    },

    /* ---------------- 5. 子数组和被k整除的个数 ---------------- */
    {
      id: "asb-divisible-count",
      title: "子数组和被k整除的个数",
      difficulty: "中等",
      fn: "count_divisible_subarrays",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`，统计有多少个非空连续子数组的元素之和能被 `k` **整除**。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9", "2 <= k <= 5"],
      notes: ["[1,2]、[3]、[1,2,3] 的和分别是 3、3、6，都能被 3 整除，共 3 个。", "数组里只有一个 5，它能被 5 整除，答案是 1。", "[-3] 与 [3] 的和都能被 3 整除，加上整个 [-3,3] 的和 0，共 3 个。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const k = r.int(2, 5);
        if (i % 4 === 0) return [r.arr(n, -9, 9), k];
        if (i % 4 === 1) return [r.arr(n, 0, 2), k];
        if (i % 4 === 2) return [r.arr(n, -1000000000, 1000000000), k];
        return [r.arr(n, -1, 1), k];
      },
      edges: [
        [[1, 2, 3], 3],
        [[5], 5],
        [[-3, 3], 3],
        [[1], 2],
        [[0, 0, 0], 2]
      ],
      cpp: `long long count_divisible_subarrays(vector<int>& nums, int k) {
    // 前缀和模 k 相同的两个位置之间，子数组和就是 k 的倍数
    long long cnt[5] = {1, 0, 0, 0, 0};   // 空前缀余数 0 已有一个
    int pre = 0;
    long long ans = 0;
    for (int x : nums) {
        pre = ((pre + x) % k + k) % k;    // 处理负数取模
        ans += cnt[pre];
        cnt[pre]++;
    }
    return ans;
}`,
      py: `def count_divisible_subarrays(nums, k):
    # 前缀和模 k 相同的两个位置之间，子数组和是 k 的倍数
    cnt = [0] * k
    cnt[0] = 1              # 空前缀余数 0
    pre = 0
    ans = 0
    for x in nums:
        pre = (pre + x) % k   # Python 的 % 对负数也落在 0..k-1
        ans += cnt[pre]
        cnt[pre] += 1
    return ans`,
      idea: ["区间和能被 k 整除，等价于两个前缀和对 k 取余的余数相同。", "从左往右扫，用数组记下每个余数已经出现过多少次。", "当前余数是 r 时，之前出现过几次 r，就新增几个满足条件的子数组。"],
      time: "O(n)",
      space: "O(k)",
      methodName: "前缀和取模",
      challenge: "O(n^2)"
    },

    /* ---------------- 6. 长度至少为k时平均值最大的起点 ---------------- */
    {
      id: "asb-max-avg-k-start",
      title: "长度至少为k时平均值最大的起点",
      difficulty: "中等",
      fn: "max_avg_start",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`（`1 <= k <= nums.length`）。在所有长度**至少**为 `k` 的连续子数组里，找出平均值（元素和除以长度）最大的那一个，返回它的起始下标。若有多个子数组的平均值并列最大，返回其中**最小的起始下标**。",
      constraints: ["1 <= k <= nums.length <= 40", "-1000 <= nums[i] <= 1000"],
      notes: ["长度至少 2 时平均值最大的是 [3,4]（平均 3.5），起点是 2。", "k = 1 时只有它自己，起点 0。", "两个元素都比 k=1 时大？-1 比 -2 大，所以起点是 0。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const k = r.int(1, n);
        if (i % 3 === 0) return [r.arr(n, -20, 20), k];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000), k];
        return [r.arr(n, 0, 5), k];
      },
      edges: [
        [[1, 2, 3, 4], 2],
        [[5], 1],
        [[-1, -2], 1],
        [[2, 2, 2], 2],
        [[-5, -1, -3], 1]
      ],
      cpp: `int max_avg_start(vector<int>& nums, int k) {
    // 前缀和 O(1) 取区间和；比较平均值时交叉相乘，避免浮点误差
    int n = (int)nums.size();
    vector<long long> pre(n + 1, 0);
    for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nums[i];
    int bestL = 0, bestR = k - 1;
    for (int l = 0; l + k <= n; l++) {
        for (int r = l + k - 1; r < n; r++) {
            long long sum = pre[r + 1] - pre[l];
            long long bestSum = pre[bestR + 1] - pre[bestL];
            long long len = r - l + 1, bestLen = bestR - bestL + 1;
            // sum/len > bestSum/bestLen  <=>  sum*bestLen > bestSum*len
            if (sum * bestLen > bestSum * len) { bestL = l; bestR = r; }
        }
    }
    return bestL;
}`,
      py: `def max_avg_start(nums, k):
    # 前缀和 O(1) 取区间和；比较平均值时交叉相乘，避免浮点
    n = len(nums)
    pre = [0] * (n + 1)
    for i in range(n):
        pre[i + 1] = pre[i] + nums[i]
    best_l, best_r = 0, k - 1
    for l in range(0, n - k + 1):
        for r in range(l + k - 1, n):
            s = pre[r + 1] - pre[l]
            best_s = pre[best_r + 1] - pre[best_l]
            length = r - l + 1
            best_len = best_r - best_l + 1
            # s/length > best_s/best_len  <=>  s*best_len > best_s*length
            if s * best_len > best_s * length:
                best_l, best_r = l, r
    return best_l`,
      idea: ["平均值是分数，不能直接用浮点数比较，改成比较交叉相乘的整数：`sum1 * len2 > sum2 * len1`。", "枚举所有长度不少于 k 的区间，用前缀和在 O(1) 内拿到区间和。", "只有严格更大才替换，所以并列时保留的是更小的起点。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "前缀和 + 分数比较"
    },

    /* ---------------- 7. 平均值不低于目标的子数组数量 ---------------- */
    {
      id: "asb-avg-not-below-count",
      title: "平均值不低于目标的子数组数量",
      difficulty: "简单",
      fn: "count_avg_at_least",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `target`，统计有多少个非空连续子数组的**平均值**（元素和除以长度）大于等于 `target`。",
      constraints: ["0 <= nums.length <= 40", "-20 <= nums[i] <= 20", "-20 <= target <= 20"],
      notes: ["平均不低于 2 的子数组有 [2]、[3]、[2,3]、[1,2,3]，共 4 个。", "平均值都是 -2，等于目标 -2，三个子数组全部满足。", "[0] 的平均值是 0，等于目标 0，满足 1 个。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        if (i % 3 === 0) return [r.arr(n, -10, 10), r.int(-8, 8)];
        if (i % 3 === 1) return [r.arr(n, 0, 5), r.int(0, 5)];
        return [r.arr(n, -20, 20), r.int(-5, 5)];
      },
      edges: [
        [[1, 2, 3], 2],
        [[-2, -2], -2],
        [[0], 0],
        [[-3, -1], 0]
      ],
      cpp: `int count_avg_at_least(vector<int>& nums, int target) {
    // 平均值 >= target 等价于区间和 >= target * 区间长度，全程整数比较
    int n = (int)nums.size();
    int ans = 0;
    for (int l = 0; l < n; l++) {
        long long sum = 0;
        for (int r = l; r < n; r++) {
            sum += nums[r];
            long long len = r - l + 1;
            if (sum >= (long long)target * len) ans++;
        }
    }
    return ans;
}`,
      py: `def count_avg_at_least(nums, target):
    # 平均值 >= target 等价于区间和 >= target * 区间长度
    n = len(nums)
    ans = 0
    for l in range(n):
        s = 0
        for r in range(l, n):
            s += nums[r]
            length = r - l + 1
            if s >= target * length:
                ans += 1
    return ans`,
      idea: ["平均值和整数比较时，把不等式两边同乘长度：`sum / len >= target` 等价于 `sum >= target * len`。", "枚举所有区间，滑动累加区间和，满足不等式就计数加一。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "区间枚举 + 整数比较"
    },

    /* ---------------- 8. 长度恰为k的子数组最大和 ---------------- */
    {
      id: "asb-fixed-k-max-sum",
      title: "长度恰为k的子数组最大和",
      difficulty: "简单",
      fn: "max_sum_exact_len",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`（`1 <= k <= nums.length`），返回所有长度**恰好为** `k` 的连续子数组里元素和的最大值。",
      constraints: ["1 <= k <= nums.length <= 60", "-10^9 <= nums[i] <= 10^9"],
      notes: ["长度为 2 的窗口里，[4,5] 的和 9 最大。", "只有一个元素，唯一窗口就是它自己。", "全是负数时最大和是 -1 + -2 = -3。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const k = r.int(1, n);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000), k];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000), k];
        return [r.arr(n, -10, 10), k];
      },
      edges: [
        [[1, 2, 3, 4, 5], 2],
        [[5], 1],
        [[-1, -2, -3], 2],
        [[1000000000, 1000000000], 2]
      ],
      cpp: `long long max_sum_exact_len(vector<int>& nums, int k) {
    // 定长窗口滑动：先算第一个窗口，之后每步减去左端、加上右端
    long long sum = 0;
    for (int i = 0; i < k; i++) sum += nums[i];
    long long best = sum;
    for (int i = k; i < (int)nums.size(); i++) {
        sum += (long long)nums[i] - nums[i - k];
        if (sum > best) best = sum;
    }
    return best;
}`,
      py: `def max_sum_exact_len(nums, k):
    # 定长窗口滑动：先算第一个窗口，之后减去左端、加上右端
    s = 0
    for i in range(k):
        s += nums[i]
    best = s
    for i in range(k, len(nums)):
        s += nums[i] - nums[i - k]
        if s > best:
            best = s
    return best`,
      idea: ["长度固定的窗口一共只有 n-k+1 个，窗口每向右滑一格，就减去离开的元素、加上进入的元素。", "滑动过程中记录窗口和的最大值即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "定长滑窗"
    },

    /* ---------------- 9. 子数组和绝对值的最大值 ---------------- */
    {
      id: "asb-max-abs-sum",
      title: "子数组和绝对值的最大值",
      difficulty: "中等",
      fn: "max_abs_subarray_sum",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums`，返回所有非空连续子数组的元素和里，**绝对值**的最大值。空数组没有子数组，约定答案为 `0`。",
      constraints: ["0 <= nums.length <= 60", "-10^9 <= nums[i] <= 10^9"],
      notes: ["前缀和依次是 0、1、-1、2，最大前缀减最小前缀为 2 - (-1) = 3。", "只有一个 -5，它的绝对值是 5。", "全是 0，答案就是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, -1000000000, 1000000000)];
        if (i % 4 === 2) return [r.arr(n, 1, 1000)];
        return [r.arr(n, -1, 1)];
      },
      edges: [
        [[1, -2, 3]],
        [[-5]],
        [[0, 0]],
        [[]],
        [[1000000000, -1000000000, 1000000000]]
      ],
      cpp: `long long max_abs_subarray_sum(vector<int>& nums) {
    // 子数组和 = 两个前缀和之差，绝对值最大就是「最大前缀和 - 最小前缀和」
    long long pre = 0, mn = 0, mx = 0;
    for (int x : nums) {
        pre += x;
        if (pre < mn) mn = pre;
        if (pre > mx) mx = pre;
    }
    return mx - mn;
}`,
      py: `def max_abs_subarray_sum(nums):
    # 子数组和 = 两个前缀和之差，绝对值最大 = 最大前缀和 - 最小前缀和
    pre = 0
    mn = 0
    mx = 0
    for x in nums:
        pre += x
        if pre < mn:
            mn = pre
        if pre > mx:
            mx = pre
    return mx - mn`,
      idea: ["把所有前缀和（包括 0）放在一起看，任意两个前缀和之差就是一个子数组的和。", "要让差的绝对值最大，就取「最大前缀和」减「最小前缀和」。", "注意前缀和可能是负数，`mn` 和 `mx` 都要从 0 开始维护。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "前缀和极值"
    },

    /* ---------------- 10. 和等于长度的子数组个数 ---------------- */
    {
      id: "asb-sum-eq-len-count",
      title: "和等于长度的子数组个数",
      difficulty: "简单",
      fn: "count_sum_eq_len",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，统计有多少个非空连续子数组的**元素之和恰好等于它的长度**。",
      constraints: ["0 <= nums.length <= 40", "-5 <= nums[i] <= 5"],
      notes: ["长度 1 的三个子数组和都是 1，长度 2 的两个子数组和都是 2，长度 3 的和是 3，共 6 个。", "唯一的元素是 0，和 0 不等于长度 1，答案是 0。", "[2,0]：只有整个数组和为 2 等于长度 2，答案是 1。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        if (i % 3 === 0) return [r.arr(n, -3, 3)];
        if (i % 3 === 1) return [r.arr(n, 0, 2)];
        return [r.arr(n, 1, 1)];
      },
      edges: [
        [[1, 1, 1]],
        [[0]],
        [[2, 0]],
        [[1, 2, 3]],
        [[]]
      ],
      cpp: `int count_sum_eq_len(vector<int>& nums) {
    // 枚举所有子数组，区间和等于区间长度就计数
    int n = (int)nums.size();
    int ans = 0;
    for (int l = 0; l < n; l++) {
        int sum = 0;
        for (int r = l; r < n; r++) {
            sum += nums[r];
            if (sum == r - l + 1) ans++;
        }
    }
    return ans;
}`,
      py: `def count_sum_eq_len(nums):
    # 枚举所有子数组，区间和等于区间长度就计数
    n = len(nums)
    ans = 0
    for l in range(n):
        s = 0
        for r in range(l, n):
            s += nums[r]
            if s == r - l + 1:
                ans += 1
    return ans`,
      idea: ["枚举左端点，右端点向右扩展，同时累加区间和。", "每得到一个区间就检查它的和是否恰好等于 `r - l + 1`，是就计数加一。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举区间"
    },

    /* ---------------- 11. 子数组和离目标最近的距离 ---------------- */
    {
      id: "asb-closest-sum-distance",
      title: "子数组和离目标最近的距离",
      difficulty: "简单",
      fn: "closest_sum_distance",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定非空整数数组 `nums` 和整数 `target`，在所有非空连续子数组的和里，找一个与 `target` 最接近的，返回它们相差的**绝对值**。",
      constraints: ["1 <= nums.length <= 40", "-100 <= nums[i] <= 100", "-200 <= target <= 200"],
      notes: ["子数组 [2] 的和正好是 2，距离为 0。", "唯一的子数组和是 5，与 3 相差 2。", "子数组 [ -5 ] 与 -7 相差 2，[-5,-5] 与 -7 相差 3，所以答案是 2。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const nums = r.arr(n, -8, 8);
        if (i % 2 === 0) return [nums, r.int(-20, 20)];
        const l = r.int(0, n - 1), rr = r.int(l, n - 1);
        let sum = 0;
        for (let k = l; k <= rr; k++) sum += nums[k];
        return [nums, sum];
      },
      edges: [
        [[1, 2, 3], 2],
        [[5], 3],
        [[-5, -5], -7],
        [[0, 0], 1]
      ],
      cpp: `int closest_sum_distance(vector<int>& nums, int target) {
    // 枚举所有区间和，取「与 target 的差的绝对值」的最小值
    int n = (int)nums.size();
    int best = -1;
    for (int l = 0; l < n; l++) {
        long long sum = 0;
        for (int r = l; r < n; r++) {
            sum += nums[r];
            long long diff = sum - target;
            if (diff < 0) diff = -diff;
            if (best == -1 || diff < best) best = (int)diff;
        }
    }
    return best;
}`,
      py: `def closest_sum_distance(nums, target):
    # 枚举所有区间和，取与 target 的差的绝对值的最小值
    n = len(nums)
    best = -1
    for l in range(n):
        s = 0
        for r in range(l, n):
            s += nums[r]
            diff = abs(s - target)
            if best == -1 or diff < best:
                best = diff
    return best`,
      idea: ["枚举所有非空区间的和，逐个计算它和目标值的绝对差。", "维护这些绝对差里的最小值，枚举结束就得到答案。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举取最近"
    },

    /* ---------------- 12. 和小于目标的子数组统计 ---------------- */
    {
      id: "asb-sum-less-count",
      title: "和小于目标的子数组统计",
      difficulty: "简单",
      fn: "count_sum_less",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `target`，统计有多少个非空连续子数组的元素之和**严格小于** `target`。",
      constraints: ["0 <= nums.length <= 40", "-10 <= nums[i] <= 10", "-30 <= target <= 30"],
      notes: ["和小于 3 的子数组只有 [1] 和 [2]，共 2 个。", "三个非空子数组的和是 -1、-1、-2，全都小于 0，共 3 个。", "唯一的子数组和是 5，不小于 0，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        if (i % 3 === 0) return [r.arr(n, -5, 5), r.int(-10, 10)];
        if (i % 3 === 1) return [r.arr(n, -10, 10), r.int(-5, 5)];
        return [r.arr(n, 0, 3), r.int(-3, 8)];
      },
      edges: [
        [[1, 2, 3], 3],
        [[-1, -1], 0],
        [[5], 0],
        [[-5, 5], 0]
      ],
      cpp: `int count_sum_less(vector<int>& nums, int target) {
    // 枚举所有子数组并累加区间和，严格小于目标就计数
    int n = (int)nums.size();
    int ans = 0;
    for (int l = 0; l < n; l++) {
        int sum = 0;
        for (int r = l; r < n; r++) {
            sum += nums[r];
            if (sum < target) ans++;
        }
    }
    return ans;
}`,
      py: `def count_sum_less(nums, target):
    # 枚举所有子数组并累加区间和，严格小于目标就计数
    n = len(nums)
    ans = 0
    for l in range(n):
        s = 0
        for r in range(l, n):
            s += nums[r]
            if s < target:
                ans += 1
    return ans`,
      idea: ["枚举左端点，右端点不断右移并累加区间和。", "每个区间的和只和 `target` 比一次大小，小于就计数加一。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举区间"
    },

    /* ---------------- 13. 极差不超过k的子数组计数 ---------------- */
    {
      id: "asb-range-at-most-k-count",
      title: "极差不超过k的子数组计数",
      difficulty: "中等",
      fn: "count_range_at_most_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "一个数组的**极差**指最大值减最小值。给定整数数组 `nums` 和整数 `k`，统计有多少个非空连续子数组的极差不超过 `k`。",
      constraints: ["0 <= nums.length <= 40", "-20 <= nums[i] <= 20", "0 <= k <= 40"],
      notes: ["极差不超过 1 的子数组有 [1]、[2]、[3]、[1,2]、[2,3] 共 5 个；整个数组极差为 2，不行。", "只有一个元素时极差是 0，不超过 0，共 1 个。", "两个单个元素极差都是 0，整个数组极差是 2，所以共 2 个。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        if (i % 3 === 0) return [r.arr(n, -10, 10), r.int(0, 20)];
        if (i % 3 === 1) return [r.arr(n, 0, 8), r.int(0, 4)];
        return [r.arr(n, -20, 20), r.int(0, 40)];
      },
      edges: [
        [[1, 2, 3], 1],
        [[5], 0],
        [[1, 3], 1],
        [[4, 4, 4], 0],
        [[], 0]
      ],
      cpp: `int count_range_at_most_k(vector<int>& nums, int k) {
    // 固定左端点，右端点右移时极差只会变大；一旦超过 k 就可以停止
    int n = (int)nums.size();
    int ans = 0;
    for (int l = 0; l < n; l++) {
        int mn = nums[l], mx = nums[l];
        for (int r = l; r < n; r++) {
            if (nums[r] < mn) mn = nums[r];
            if (nums[r] > mx) mx = nums[r];
            if (mx - mn <= k) ans++;
            else break;   // 再往右扩展只会让极差不变或变大
        }
    }
    return ans;
}`,
      py: `def count_range_at_most_k(nums, k):
    # 固定左端点，右端点右移时极差只会变大；超过 k 就可以停止
    n = len(nums)
    ans = 0
    for l in range(n):
        mn = nums[l]
        mx = nums[l]
        for r in range(l, n):
            if nums[r] < mn:
                mn = nums[r]
            if nums[r] > mx:
                mx = nums[r]
            if mx - mn <= k:
                ans += 1
            else:
                break
    return ans`,
      idea: ["固定左端点，向右扩展时同步维护区间最大值和最小值。", "极差 = 最大值 - 最小值，不超过 k 就计数。", "区间再变长只会让极差不变或变大，所以一旦超过 k 就可以直接跳出内层循环。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举 + 剪枝"
    },

    /* ---------------- 14. 平均值为整数的子数组个数 ---------------- */
    {
      id: "asb-int-avg-count",
      title: "平均值为整数的子数组个数",
      difficulty: "简单",
      fn: "count_integer_average",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，统计有多少个非空连续子数组的**平均值是整数**，也就是元素之和能被区间长度整除。",
      constraints: ["0 <= nums.length <= 40", "-20 <= nums[i] <= 20"],
      notes: ["三个长度为 1 的子数组平均值都是整数，整个数组和为 6 能被 3 整除，共 4 个。", "两个单个元素都是整数平均值，[2,2] 的平均值 2 也是整数，共 3 个。", "[1] 和 [2] 的平均值是整数，[1,2] 的平均值 1.5 不是，共 2 个。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        if (i % 3 === 0) return [r.arr(n, -6, 6)];
        if (i % 3 === 1) return [r.arr(n, 0, 4)];
        return [r.arr(n, -20, 20)];
      },
      edges: [
        [[1, 2, 3]],
        [[2, 2]],
        [[1, 2]],
        [[]],
        [[0, 0, 0]]
      ],
      cpp: `int count_integer_average(vector<int>& nums) {
    // 区间和能被区间长度整除，平均值就是整数
    int n = (int)nums.size();
    int ans = 0;
    for (int l = 0; l < n; l++) {
        int sum = 0;
        for (int r = l; r < n; r++) {
            sum += nums[r];
            int len = r - l + 1;
            if (sum % len == 0) ans++;   // C++ 里负数取模为 0 也代表整除
        }
    }
    return ans;
}`,
      py: `def count_integer_average(nums):
    # 区间和能被区间长度整除，平均值就是整数
    n = len(nums)
    ans = 0
    for l in range(n):
        s = 0
        for r in range(l, n):
            s += nums[r]
            length = r - l + 1
            if s % length == 0:   # Python 里负数取模为 0 同样是整除
                ans += 1
    return ans`,
      idea: ["平均值是整数，等价于元素之和能被长度整除。", "枚举每个区间并累加和，检查 `sum % len == 0`。", "负数也一样：只要余数为 0 就说明整除。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举整除判定"
    },

    /* ---------------- 15. 元素和为正的最长子数组 ---------------- */
    {
      id: "asb-longest-positive-sum",
      title: "元素和为正的最长子数组",
      difficulty: "中等",
      fn: "longest_positive_sum",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定非空整数数组 `nums`，返回元素之和**严格大于 0** 的最长非空连续子数组的长度。如果所有子数组的和都不为正，返回 `0`。",
      constraints: ["1 <= nums.length <= 60", "-10 <= nums[i] <= 10"],
      notes: ["整个数组的和是 1，大于 0，所以最长长度 3。", "所有元素都是负数，任何子数组和都为负，答案是 0。", "取整个数组的和 2，大于 0，最长长度 2。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        if (i % 3 === 0) return [r.arr(n, -10, 10)];
        if (i % 3 === 1) return [r.arr(n, -10, -1)];
        return [r.arr(n, -2, 3)];
      },
      edges: [
        [[1, -1, 1]],
        [[-1, -2]],
        [[1, 1]],
        [[0]],
        [[5, -1, -1, -1]]
      ],
      cpp: `int longest_positive_sum(vector<int>& nums) {
    // 枚举所有区间并累加和，区间和 > 0 就尝试更新最长长度
    int n = (int)nums.size();
    int best = 0;
    for (int l = 0; l < n; l++) {
        int sum = 0;
        for (int r = l; r < n; r++) {
            sum += nums[r];
            if (sum > 0) {
                int len = r - l + 1;
                if (len > best) best = len;
            }
        }
    }
    return best;
}`,
      py: `def longest_positive_sum(nums):
    # 枚举所有区间并累加和，区间和 > 0 就尝试更新最长长度
    n = len(nums)
    best = 0
    for l in range(n):
        s = 0
        for r in range(l, n):
            s += nums[r]
            if s > 0:
                length = r - l + 1
                if length > best:
                    best = length
    return best`,
      idea: ["枚举左端点，右端点向右扩展并累加区间和。", "只要当前区间和为正，就用它的长度去更新答案。", "所有区间枚举完，留下的就是和为正当中的最长长度（找不到则为 0）。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举区间"
    },

    /* ---------------- 16. 子数组和的异或结果 ---------------- */
    {
      id: "asb-xor-of-all-sums",
      title: "子数组和的异或结果",
      difficulty: "简单",
      fn: "xor_of_subarray_sums",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定**非空**非负整数数组 `nums`，先求出它所有非空连续子数组的元素和，再把这些和全部按位**异或**起来，返回异或的结果。",
      constraints: ["1 <= nums.length <= 40", "0 <= nums[i] <= 100"],
      notes: ["子数组和依次是 1、2、3，1 异或 2 异或 3 等于 0。", "只有一个子数组 [5]，异或结果就是 5。", "[2,3] 的子数组和是 2、3、5，2 异或 3 得 1，再异或 5 得 4。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        if (i % 3 === 0) return [r.arr(n, 0, 100)];
        if (i % 3 === 1) return [r.arr(n, 0, 30)];
        return [r.arr(n, 0, 5)];
      },
      edges: [
        [[1, 2]],
        [[5]],
        [[2, 3]],
        [[100, 100]],
        [[0, 7]]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器不认二元的 ^ 运算符，这里用「取位 + 移位」拼出同样的异或值
    int res = 0;
    for (int k = 0; k < 20; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

int xor_of_subarray_sums(vector<int>& nums) {
    // 枚举所有子数组并累加和，边枚举边把每个和异或进来
    int res = 0;
    int n = (int)nums.size();
    for (int l = 0; l < n; l++) {
        int sum = 0;
        for (int r = l; r < n; r++) {
            sum += nums[r];
            res = xor_bits(res, sum);
        }
    }
    return res;
}`,
      py: `def xor_of_subarray_sums(nums):
    # 枚举所有子数组并累加和，边枚举边把每个和异或进来
    res = 0
    n = len(nums)
    for l in range(n):
        s = 0
        for r in range(l, n):
            s += nums[r]
            res ^= s
    return res`,
      idea: ["枚举左端点，右端点向右扩展并累加区间和。", "每算出一个子数组和，就把它异或进结果变量。", "异或满足交换律、结合律，所以枚举的顺序不影响最终答案。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举 + 异或累积"
    },

    /* ---------------- 17. 以每个位置结尾的最大和之和 ---------------- */
    {
      id: "asb-sum-best-ending",
      title: "以每个位置结尾的最大和之和",
      difficulty: "中等",
      fn: "sum_of_best_ending",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定**非空**整数数组 `nums`。对每个下标 `i`，记 `f(i)` 为所有**以 i 结尾**的非空连续子数组里元素和的最大值。请返回 `f(0) + f(1) + ... + f(n-1)`。",
      constraints: ["1 <= nums.length <= 40", "-1000 <= nums[i] <= 1000"],
      notes: ["f 依次是 1、-1、3、2，和为 5。", "只有一个元素，f(0) = -5，答案是 -5。", "f 依次是 2、5，和为 7。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) return [r.arr(n, -10, 10)];
        return [r.arr(n, -1000, -1)];
      },
      edges: [
        [[1, -2, 3, -1]],
        [[-5]],
        [[2, 3]],
        [[-1, -2, -3]]
      ],
      cpp: `long long sum_of_best_ending(vector<int>& nums) {
    // cur 是以当前位置结尾的最大子数组和：要么接在前一个后面，要么从自己重新开始
    long long cur = nums[0];
    long long total = nums[0];
    for (int i = 1; i < (int)nums.size(); i++) {
        if (cur > 0) cur += nums[i];
        else cur = nums[i];
        total += cur;
    }
    return total;
}`,
      py: `def sum_of_best_ending(nums):
    # cur 是以当前位置结尾的最大子数组和：接在前一个后面，或者从自己重新开始
    cur = nums[0]
    total = nums[0]
    for i in range(1, len(nums)):
        if cur > 0:
            cur += nums[i]
        else:
            cur = nums[i]
        total += cur
    return total`,
      idea: ["以 `i` 结尾的最大子数组只有两种来源：接在「以 i-1 结尾的最大子数组」后面，或者从 `nums[i]` 重新开始。", "所以 `f(i) = max(nums[i], f(i-1) + nums[i])`，如果 `f(i-1) > 0` 就接上去更划算。", "边递推边把每个 `f(i)` 累加，就是答案。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "Kadane 递推",
      challenge: "O(n^2)"
    },

    /* ---------------- 18. 所有子数组元素的总和 ---------------- */
    {
      id: "asb-total-subarray-elements",
      title: "所有子数组元素的总和",
      difficulty: "中等",
      fn: "total_subarray_elements",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums`，把所有非空连续子数组里的元素全部加起来（也就是先把每个子数组的元素求和，再把这些和再加起来）。返回这个总和。",
      constraints: ["0 <= nums.length <= 60", "-10^9 <= nums[i] <= 10^9"],
      notes: ["六个子数组的元素和分别是 1、2、3、3、5、6，再求和得 20。", "只有一个元素，总和就是 5。", "子数组和是 -1、1、0，再求和得 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, -1000000000, 1000000000)];
        if (i % 4 === 2) return [r.arr(n, 1, 10)];
        return [r.arr(n, -1, 0)];
      },
      edges: [
        [[1, 2, 3]],
        [[5]],
        [[-1, 1]],
        [[]],
        [[0, 0, 0]]
      ],
      cpp: `long long total_subarray_elements(vector<int>& nums) {
    // 第 i 个元素出现在 (i+1)*(n-i) 个子数组里，就对总和贡献这么多次
    long long total = 0;
    long long n = (long long)nums.size();
    for (long long i = 0; i < n; i++) {
        total += (long long)nums[i] * (i + 1) * (n - i);
    }
    return total;
}`,
      py: `def total_subarray_elements(nums):
    # 第 i 个元素出现在 (i+1)*(n-i) 个子数组里
    total = 0
    n = len(nums)
    for i, x in enumerate(nums):
        total += x * (i + 1) * (n - i)
    return total`,
      idea: ["不按子数组数，改按元素数：看每个元素被多少个子数组包含。", "下标 `i` 的元素，左端点可以在 `0..i` 里选、右端点可以在 `i..n-1` 里选，共 `(i+1)*(n-i)` 个子数组。", "把每个元素的值乘上它的出现次数再累加，就是总和。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "按元素计贡献",
      challenge: "O(n^2)"
    },

    /* ---------------- 19. 最大值恰好为目标的子数组个数 ---------------- */
    {
      id: "asb-max-eq-target-count",
      title: "最大值恰好为目标的子数组个数",
      difficulty: "中等",
      fn: "count_max_exact",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `target`，统计有多少个非空连续子数组的**最大值恰好等于** `target`。`target` 可能根本不在数组里，此时答案为 `0`。",
      constraints: ["0 <= nums.length <= 40", "0 <= nums[i] <= 20", "0 <= target <= 20"],
      notes: ["最大值为 3 的子数组有 [3]、[1,3]、[3,2]、[1,3,2]，共 4 个。", "两个子数组 [5]、[5,5]、[5]（第二个元素）和整个数组最大值都是 5，共 3 个。", "数组里根本没有 3，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const nums = r.arr(n, 0, 10);
        if (n > 0 && i % 3 !== 0) return [nums, r.pick(nums)];
        return [nums, r.int(0, 12)];
      },
      edges: [
        [[1, 3, 2], 3],
        [[5, 5], 5],
        [[1, 2], 3],
        [[4, 4, 4], 4],
        [[], 0]
      ],
      cpp: `int count_max_exact(vector<int>& nums, int target) {
    // 枚举所有子数组，一边扩展一边维护最大值，等于 target 就计数
    int n = (int)nums.size();
    int ans = 0;
    for (int l = 0; l < n; l++) {
        int mx = nums[l];
        for (int r = l; r < n; r++) {
            if (nums[r] > mx) mx = nums[r];
            if (mx == target) ans++;
        }
    }
    return ans;
}`,
      py: `def count_max_exact(nums, target):
    # 枚举所有子数组，一边扩展一边维护最大值，等于 target 就计数
    n = len(nums)
    ans = 0
    for l in range(n):
        mx = nums[l]
        for r in range(l, n):
            if nums[r] > mx:
                mx = nums[r]
            if mx == target:
                ans += 1
    return ans`,
      idea: ["固定左端点，右端点向右扩展，扩展时更新区间最大值。", "每得到一个区间就检查最大值是否恰好等于 `target`，是就计数加一。", "注意最大值比 target 大之后区间就再也不可能合格了，但我们不依赖剪枝也能过。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举 + 维护最大值"
    },

    /* ---------------- 20. 不同子数组和的种类数 ---------------- */
    {
      id: "asb-distinct-sum-count",
      title: "不同子数组和的种类数",
      difficulty: "中等",
      fn: "distinct_subarray_sum_count",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，求出它所有非空连续子数组的元素和，返回其中**不同数值**的个数（重复出现的和只算一次）。",
      constraints: ["0 <= nums.length <= 40", "-20 <= nums[i] <= 20"],
      notes: ["子数组和共有 1、2、3、3、5、6 六种取值，不同值有 1、2、3、5、6 共 5 种。", "两个子数组和都是 0，不同值只有 1 种。", "和分别是 1、-1、0，三种都不同。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        if (i % 3 === 0) return [r.arr(n, -5, 5)];
        if (i % 3 === 1) return [r.arr(n, 0, 2)];
        return [r.arr(n, -20, 20)];
      },
      edges: [
        [[1, 2, 3]],
        [[0, 0]],
        [[1, -1]],
        [[]]
      ],
      cpp: `int distinct_subarray_sum_count(vector<int>& nums) {
    // 把枚举出的所有区间和放进数组，排序后统计有多少个不同的值
    int n = (int)nums.size();
    vector<long long> sums;
    for (int l = 0; l < n; l++) {
        long long sum = 0;
        for (int r = l; r < n; r++) {
            sum += nums[r];
            sums.push_back(sum);
        }
    }
    if (sums.empty()) return 0;
    sort(sums.begin(), sums.end());
    int cnt = 1;
    for (int i = 1; i < (int)sums.size(); i++) {
        if (sums[i] != sums[i - 1]) cnt++;
    }
    return cnt;
}`,
      py: `def distinct_subarray_sum_count(nums):
    # 枚举所有区间和，放进集合后看有几个不同值
    n = len(nums)
    sums = set()
    for l in range(n):
        s = 0
        for r in range(l, n):
            s += nums[r]
            sums.add(s)
    return len(sums)`,
      idea: ["把每个非空子数组的和都算出来（区间和用累加维护）。", "C++ 里先收集到数组再排序，相邻不同就说明是新值；Python 直接丢进集合。", "最后统计不同值的个数即可。"],
      time: "O(n^2 log n)",
      space: "O(n^2)",
      methodName: "枚举 + 去重"
    },

    /* ---------------- 21. 子数组交替和的最大值 ---------------- */
    {
      id: "asb-max-alternating-sum",
      title: "子数组交替和的最大值",
      difficulty: "中等",
      fn: "max_alternating_sum",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "对子数组 `nums[l..r]` 定义**交替和**为 `nums[l] - nums[l+1] + nums[l+2] - ...`（从 `l` 开始取正号，之后正负交替）。给定非空整数数组 `nums`，返回它所有非空连续子数组的交替和的最大值。",
      constraints: ["1 <= nums.length <= 40", "-1000 <= nums[i] <= 1000"],
      notes: ["交替和最大的是单元素子数组 [3]，值为 3。", "只有一个元素，答案是 -5。", "[2,-3] 的交替和是 2 - (-3) = 5，比单元素都大。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        if (i % 3 === 0) return [r.arr(n, -20, 20)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, -1, 1)];
      },
      edges: [
        [[1, 2, 3]],
        [[-5]],
        [[2, -3]],
        [[0, 0]],
        [[4, -1, 4, -1]]
      ],
      cpp: `int max_alternating_sum(vector<int>& nums) {
    // 枚举左端点，右端点右移时按奇偶位置决定加还是减
    int n = (int)nums.size();
    int best = nums[0];
    for (int l = 0; l < n; l++) {
        int s = 0;
        for (int r = l; r < n; r++) {
            if ((r - l) % 2 == 0) s += nums[r];
            else s -= nums[r];
            if (s > best) best = s;
        }
    }
    return best;
}`,
      py: `def max_alternating_sum(nums):
    # 枚举左端点，右端点右移时按奇偶位置决定加还是减
    n = len(nums)
    best = nums[0]
    for l in range(n):
        s = 0
        for r in range(l, n):
            if (r - l) % 2 == 0:
                s += nums[r]
            else:
                s -= nums[r]
            if s > best:
                best = s
    return best`,
      idea: ["枚举每个左端点，右端点从 `l` 开始向右扩展。", "扩展时看当前长度是奇数还是偶数（`(r-l)` 的奇偶），决定这个元素加还是减。", "每得到一个交替和就更新最大值。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举区间"
    },

    /* ---------------- 22. 1比0多的最长子数组 ---------------- */
    {
      id: "asb-ones-more-longest",
      title: "1比0多的最长子数组",
      difficulty: "中等",
      fn: "longest_ones_more",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含 `0` 和 `1` 的整数数组 `nums`，返回其中**1 的个数严格多于 0 的个数**的最长非空连续子数组的长度。如果不存在这样的子数组，返回 `0`。",
      constraints: ["0 <= nums.length <= 40", "nums[i] 只会是 0 或 1"],
      notes: ["`[0,1,1]` 有 2 个 1、1 个 0，长度 3；整个数组 1 和 0 各 2 个，不行。", "只有一个 1，它就是合法的子数组。", "只有 0 的数组找不到 1 比 0 多的子数组，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const v = [];
        for (let k = 0; k < n; k++) v.push(r.next() < 0.6 ? 1 : 0);
        return [v];
      },
      edges: [
        [[0, 1, 1, 0]],
        [[1]],
        [[0, 0]],
        [[1, 1, 1]],
        [[1, 0, 1, 0, 1]]
      ],
      cpp: `int longest_ones_more(vector<int>& nums) {
    // 枚举所有子数组，分别统计 1 和 0 的个数，1 更多就更新长度
    int n = (int)nums.size();
    int best = 0;
    for (int l = 0; l < n; l++) {
        int ones = 0, zeros = 0;
        for (int r = l; r < n; r++) {
            if (nums[r] == 1) ones++;
            else zeros++;
            if (ones > zeros) {
                int len = r - l + 1;
                if (len > best) best = len;
            }
        }
    }
    return best;
}`,
      py: `def longest_ones_more(nums):
    # 枚举所有子数组，分别数 1 和 0，1 更多就更新长度
    n = len(nums)
    best = 0
    for l in range(n):
        ones = 0
        zeros = 0
        for r in range(l, n):
            if nums[r] == 1:
                ones += 1
            else:
                zeros += 1
            if ones > zeros:
                length = r - l + 1
                if length > best:
                    best = length
    return best`,
      idea: ["枚举左端点，右端点向右扩展，同步统计区间里 1 和 0 的个数。", "只要 1 的个数严格大于 0，当前区间就合法，用它的长度更新答案。", "整个枚举结束后，保留下来的就是最长合法长度。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举区间"
    },

    /* ---------------- 23. 所有子数组极差之和 ---------------- */
    {
      id: "asb-total-subarray-range",
      title: "所有子数组极差之和",
      difficulty: "中等",
      fn: "total_subarray_range",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "一个子数组的**极差**是它的最大值减最小值。给定整数数组 `nums`，返回它所有非空连续子数组的极差之和。",
      constraints: ["0 <= nums.length <= 40", "-1000 <= nums[i] <= 1000"],
      notes: ["六个子数组的极差分别是 0、0、0、2、1、2，加起来是 5。", "两个元素相同，极差 0，和也是 0。", "子数组极差分别是 0、0、3，和是 3。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) return [r.arr(n, -5, 5)];
        return [r.arr(n, 3, 3)];
      },
      edges: [
        [[1, 3, 2]],
        [[5, 5]],
        [[-1, 2]],
        [[]],
        [[0, 0, 0]]
      ],
      cpp: `long long total_subarray_range(vector<int>& nums) {
    // 枚举左端点，右端点右移时维护区间最大最小值，极差 = 最大 - 最小
    int n = (int)nums.size();
    long long total = 0;
    for (int l = 0; l < n; l++) {
        int mn = nums[l], mx = nums[l];
        for (int r = l; r < n; r++) {
            if (nums[r] < mn) mn = nums[r];
            if (nums[r] > mx) mx = nums[r];
            total += (long long)mx - mn;
        }
    }
    return total;
}`,
      py: `def total_subarray_range(nums):
    # 枚举左端点，右端点右移时维护区间最大最小值，极差 = 最大 - 最小
    n = len(nums)
    total = 0
    for l in range(n):
        mn = nums[l]
        mx = nums[l]
        for r in range(l, n):
            if nums[r] < mn:
                mn = nums[r]
            if nums[r] > mx:
                mx = nums[r]
            total += mx - mn
    return total`,
      idea: ["枚举左端点，右端点向右扩展，扩展时更新区间的最大值和最小值。", "当前区间的极差就是 `mx - mn`，把它累加到总和里。", "空数组没有子数组，总和自然是 0。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举 + 维护极值"
    },

    /* ---------------- 24. 包含目标值的最短子数组长度 ---------------- */
    {
      id: "asb-shortest-contain-target",
      title: "包含目标值的最短子数组长度",
      difficulty: "简单",
      fn: "shortest_containing_target",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `target`，返回**至少包含一个**值等于 `target` 的元素的最短非空连续子数组的长度。如果数组里根本没有 `target`，返回 `0`。",
      constraints: ["0 <= nums.length <= 100", "-50 <= nums[i] <= 50", "-50 <= target <= 50"],
      notes: ["两次出现 2 分别在 1、3 号位置，取它们之间长度 2 的子数组即可。", "唯一的元素就是 5，长度 1。", "数组里没有 7，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const nums = r.arr(n, -9, 9);
        if (n > 0 && i % 3 !== 0) return [nums, r.pick(nums)];
        return [nums, r.int(-9, 9)];
      },
      edges: [
        [[1, 2, 3, 2], 2],
        [[5], 5],
        [[1, 2, 3], 7],
        [[4, 4, 4], 4],
        [[0, 0, 1], 1]
      ],
      cpp: `int shortest_containing_target(vector<int>& nums, int target) {
    // 最短的合法子数组一定从左一次出现开始、到下一次出现结束：只差一段空隙
    int last = -1, best = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (nums[i] == target) {
            if (last != -1) {
                int len = i - last + 1;
                if (best == 0 || len < best) best = len;
            }
            last = i;
        }
    }
    return best;
}`,
      py: `def shortest_containing_target(nums, target):
    # 最短的合法子数组从左一次出现开始、到下一次出现结束
    last = -1
    best = 0
    for i, x in enumerate(nums):
        if x == target:
            if last != -1:
                length = i - last + 1
                if best == 0 or length < best:
                    best = length
            last = i
    return best`,
      idea: ["子数组只要包含一个 `target` 就合法；想让它更短，就让它从某次出现的下一格开始、到下一次出现为止。", "所以最短长度就是「相邻两次出现之间的距离加一」的最小值。", "只出现一次时长度为 1；一次都没出现返回 0。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "记录上一次出现位置"
    },

    /* ---------------- 25. 所有子数组和的平方和 ---------------- */
    {
      id: "asb-sum-square-total",
      title: "所有子数组和的平方和",
      difficulty: "中等",
      fn: "total_square_of_subarray_sums",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums`，先求出它每个非空连续子数组的元素和，再把这些和**各自平方**后加起来，返回这个总和。",
      constraints: ["0 <= nums.length <= 40", "-100 <= nums[i] <= 100"],
      notes: ["三个子数组和是 1、2、3，平方和 1 + 4 + 9 = 14。", "只有一个子数组 [3]，答案 9。", "三个子数组和是 -1、1、0，平方和 1 + 1 + 0 = 2。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        if (i % 3 === 0) return [r.arr(n, -30, 30)];
        if (i % 3 === 1) return [r.arr(n, -100, 100)];
        return [r.arr(n, 0, 5)];
      },
      edges: [
        [[1, 2]],
        [[3]],
        [[-1, 1]],
        [[]],
        [[2, -2, 2]]
      ],
      cpp: `long long total_square_of_subarray_sums(vector<int>& nums) {
    // 枚举所有子数组，用累加得到区间和，再把它平方后累加
    int n = (int)nums.size();
    long long total = 0;
    for (int l = 0; l < n; l++) {
        long long sum = 0;
        for (int r = l; r < n; r++) {
            sum += nums[r];
            total += sum * sum;
        }
    }
    return total;
}`,
      py: `def total_square_of_subarray_sums(nums):
    # 枚举所有子数组，用累加得到区间和，再平方后累加
    n = len(nums)
    total = 0
    for l in range(n):
        s = 0
        for r in range(l, n):
            s += nums[r]
            total += s * s
    return total`,
      idea: ["枚举左端点，右端点向右扩展，一边扩展一边维护区间和。", "每得到一个区间和，就把它的平方加进答案。", "区间和可能为负，但平方一定是非负的；用 64 位整数接住总和。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举 + 平方累加"
    }
  ]
};
