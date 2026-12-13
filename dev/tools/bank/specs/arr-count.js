/* 喵站 · 题库 spec · 数组的计数与极值（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。本题型围绕一次遍历能解决的小任务：
 * 元素出现次数、最大值/最小值的位置、次大值/次小值、极差、单调性检查、
 * 缺失数字、峰值元素、连续相同段长度、小规模逆序对计数。
 */
module.exports = {
  topic: "数组",
  problems: [
    {
      id: "ac-count-target",
      title: "统计目标值出现次数",
      difficulty: "简单",
      fn: "count_target",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 40,
      intro: "给定一个整数数组 `nums` 和一个目标值 `target`，返回 `target` 在数组中出现的次数。空数组返回 `0`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9", "-10^9 <= target <= 10^9"],
      notes: ["数组里有三个 2。", "空数组里没有目标值，答案是 0。", "7 出现了两次。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 0) {
          const v = r.arr(n, -5, 5);
          const target = (n > 0 && i % 2 === 0) ? v[r.int(0, n - 1)] : r.int(-5, 5);
          return [v, target];
        }
        if (i % 3 === 1) {
          const v = r.arr(n, -1000, 1000);
          const target = (n > 0 && i % 2 === 1) ? v[r.int(0, n - 1)] : r.int(-1000, 1000);
          return [v, target];
        }
        return [r.arr(n, -1000000000, 1000000000), r.int(-1000000000, 1000000000)];
      },
      edges: [
        [[1, 2, 2, 3, 2], 2],
        [[], 5],
        [[7, 7], 7],
        [[1, 2, 3], 9],
        [[-1, 0, -1], -1]
      ],
      cpp: `int count_target(vector<int>& nums, int target) {
    // 逐个元素和目标值比较，相同就把计数加一
    int cnt = 0;
    for (int x : nums) if (x == target) cnt++;
    return cnt;
}`,
      py: `def count_target(nums, target):
    # 列表的 count 方法直接统计出现次数
    return nums.count(target)`,
      idea: ["顺序扫描数组，遇到等于 `target` 的元素就把计数加一。", "空数组不进循环，答案自然是 0。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "ac-count-in-range",
      title: "统计区间内的元素",
      difficulty: "简单",
      fn: "count_in_range",
      params: [["nums", "int[]"], ["lo", "int"], ["hi", "int"]],
      ret: "int",
      cases: 40,
      intro: "给定一个整数数组 `nums` 和两个整数 `lo`、`hi`（保证 `lo <= hi`），返回满足 `lo <= nums[i] <= hi` 的元素个数。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9", "-10^9 <= lo <= hi <= 10^9"],
      notes: ["只有 2 和 3 落在 [2, 3] 里。", "空数组没有任何元素，答案是 0。", "三个 5 都等于端点，全部算在区间内。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 0) {
          const lo = r.int(-8, 2);
          const hi = lo + r.int(0, 8);
          return [r.arr(n, -10, 10), lo, hi];
        }
        if (i % 3 === 1) {
          const lo = r.int(-1000, 0);
          const hi = lo + r.int(0, 1000);
          return [r.arr(n, -1000, 1000), lo, hi];
        }
        const lo = r.int(-999999000, 999000000);
        const hi = lo + r.int(0, 1000000);
        return [r.arr(n, -1000000000, 1000000000), lo, hi];
      },
      edges: [
        [[1, 2, 3, 4], 2, 3],
        [[], 0, 5],
        [[5, 5, 5], 5, 5],
        [[-3, -1, 2], -2, 0],
        [[9, 8, 7], 10, 20]
      ],
      cpp: `int count_in_range(vector<int>& nums, int lo, int hi) {
    // 逐个元素判断是否落在闭区间 [lo, hi] 内
    int cnt = 0;
    for (int x : nums) if (x >= lo && x <= hi) cnt++;
    return cnt;
}`,
      py: `def count_in_range(nums, lo, hi):
    # 遍历数组，落在闭区间里就计数
    cnt = 0
    for x in nums:
        if lo <= x <= hi:
            cnt += 1
    return cnt`,
      idea: ["一次遍历数组，对每个元素做一次区间判断。", "两个比较用「与」连起来，端点也算在内。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "ac-count-divisible",
      title: "统计能被K整除的元素个数",
      difficulty: "简单",
      fn: "count_divisible",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 40,
      intro: "给定一个整数数组 `nums` 和一个正整数 `k`，返回其中能被 `k` **整除**的元素个数（`0` 能被任何正整数整除）。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9", "1 <= k <= 10"],
      notes: ["2、4、6 都能被 2 整除。", "-4 能被 2 整除，-3 与 5 不能，所以答案是 1。", "没有元素能被 7 整除。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const k = r.pick([1, 2, 3, 4, 5, 7, 10]);
        if (i % 2 === 0) return [r.arr(n, -100, 100), k];
        return [r.arr(n, -1000000000, 1000000000), k];
      },
      edges: [
        [[2, 4, 6], 2],
        [[-3, -4, 5], 2],
        [[1, 2, 3], 7],
        [[], 3],
        [[0, 0, 9], 3]
      ],
      cpp: `int count_divisible(vector<int>& nums, int k) {
    // 用 x % k == 0 判断整除；k > 0 时负数取模为 0 也说明能整除
    int cnt = 0;
    for (int x : nums) if (x % k == 0) cnt++;
    return cnt;
}`,
      py: `def count_divisible(nums, k):
    # Python 的 % 对负数返回非负余数，整除的判断不受影响
    cnt = 0
    for x in nums:
        if x % k == 0:
            cnt += 1
    return cnt`,
      idea: ["遍历数组，用对 `k` 取余判断整除，余数为 0 就计数加一。", "`0` 对任何正整数取余都是 0，自然算作整除。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "ac-count-ascents",
      title: "统计上升相邻对",
      difficulty: "简单",
      fn: "count_ascents",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个整数数组 `nums`，统计满足 `nums[i] > nums[i-1]`（`i >= 1`）的位置 `i` 的个数，也就是「后一个比前一个大的相邻对」有多少个。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1 < 2、2 < 3，两处都是上升，答案是 2。", "严格递减的数组没有上升相邻对。", "1 和 1 不构成上升，2 > 1 构成上升，所以答案是 1。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 0) {
          const v = r.arr(n, -1000, 1000);
          v.sort(function (a, b) { return a - b; });
          return [v];
        }
        if (i % 3 === 1) {
          const v = r.arr(n, -1000, 1000);
          v.sort(function (a, b) { return b - a; });
          return [v];
        }
        return [r.arr(n, -2, 2)];
      },
      edges: [
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[1, 1, 2]],
        [[5]],
        [[]]
      ],
      cpp: `int count_ascents(vector<int>& nums) {
    // 从第二个元素开始，比前一个元素大就计数
    int cnt = 0;
    for (int i = 1; i < (int)nums.size(); i++) {
        if (nums[i] > nums[i - 1]) cnt++;
    }
    return cnt;
}`,
      py: `def count_ascents(nums):
    # 从第二个元素开始，比前一个元素大就计数
    cnt = 0
    for i in range(1, len(nums)):
        if nums[i] > nums[i - 1]:
            cnt += 1
    return cnt`,
      idea: ["只需要比较每一对相邻元素，数出「后大于前」的次数。", "升序数组上升对最多，降序数组一个都没有。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "ac-count-distinct",
      title: "不同整数个数",
      difficulty: "简单",
      fn: "count_distinct",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个整数数组 `nums`，返回其中**不同整数**的个数（重复出现的同一个数只算一次）。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1、2、3 是三种不同的数。", "空数组里没有不同整数。", "三个 5 只算一种。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 0) return [r.arr(n, -3, 3)];
        if (i % 3 === 1) return [r.arr(n, 0, 0)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[1, 2, 2, 3]],
        [[]],
        [[5, 5, 5]],
        [[-1, 0, 1]],
        [[7]]
      ],
      cpp: `int count_distinct(vector<int>& nums) {
    // 对每个位置检查它前面是否出现过相同的值，没出现过就是一种新的数
    int cnt = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        bool seen = false;
        for (int j = 0; j < i; j++) {
            if (nums[j] == nums[i]) { seen = true; break; }
        }
        if (!seen) cnt++;
    }
    return cnt;
}`,
      py: `def count_distinct(nums):
    # 对每个位置检查它前面是否出现过相同的值
    cnt = 0
    for i in range(len(nums)):
        seen = False
        for j in range(i):
            if nums[j] == nums[i]:
                seen = True
                break
        if not seen:
            cnt += 1
    return cnt`,
      idea: ["从左往右扫，对每个元素回头看它前面有没有出现过。", "第一次出现的元素会让不同元素计数加一；重复出现的不再计数。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "逐个查重",
      challenge: "O(n log n) 或 O(n)"
    },
    {
      id: "ac-max-frequency",
      title: "最高出现频次",
      difficulty: "简单",
      fn: "max_frequency",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个**非空**整数数组 `nums`，返回其中出现次数最多的那个数的出现次数（只问次数，不用回答是哪个数）。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1 出现了三次，是最高的频次。", "只有一个元素时频次是 1。", "4 和 5 都出现两次，最高频次是 2。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 3 === 0) return [r.arr(n, -2, 2)];
        if (i % 3 === 1) return [r.arr(n, 0, 0)];
        const v = r.arr(n, -1000000000, 1000000000);
        if (n >= 2 && i % 2 === 0) { v[0] = v[1]; v[n - 1] = v[0]; }
        return [v];
      },
      edges: [
        [[1, 2, 1, 3, 1]],
        [[7]],
        [[4, 4, 5, 5]],
        [[1, 2, 3]],
        [[9, 9, 9]]
      ],
      cpp: `int max_frequency(vector<int>& nums) {
    // 对每个元素数出它在整个数组里的出现次数，取最大值
    int best = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        int c = 0;
        for (int j = 0; j < (int)nums.size(); j++) {
            if (nums[j] == nums[i]) c++;
        }
        if (c > best) best = c;
    }
    return best;
}`,
      py: `def max_frequency(nums):
    # 对每个元素统计它出现的总次数，取最大值
    best = 0
    for i in range(len(nums)):
        c = 0
        for x in nums:
            if x == nums[i]:
                c += 1
        if c > best:
            best = c
    return best`,
      idea: ["枚举数组中每个元素，统计它出现的次数。", "所有元素里最大的出现次数就是答案；数组非空，所以答案至少是 1。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "逐个统计",
      challenge: "O(n log n) 或 O(n)"
    },
    {
      id: "ac-count-equal-pairs",
      title: "相等数对数量",
      difficulty: "简单",
      fn: "count_equal_pairs",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 40,
      intro: "给定一个整数数组 `nums`，统计有多少对下标 `(i, j)` 满足 `i < j` 且 `nums[i] == nums[j]`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["下标 (0,1)、(0,2)、(1,2) 三对都相等。", "没有重复值，所以一对都没有。", "四个 2 一共组成 6 对。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 0) return [r.arr(n, -2, 2)];
        if (i % 3 === 1) return [r.arr(n, 0, 0)];
        return [r.arr(n, -1000, 1000)];
      },
      edges: [
        [[1, 1, 1]],
        [[1, 2, 3]],
        [[2, 2, 2, 2]],
        [[]],
        [[5]]
      ],
      cpp: `long long count_equal_pairs(vector<int>& nums) {
    // 枚举所有 i < j 的下标对，值相等就计数
    long long ans = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        for (int j = i + 1; j < (int)nums.size(); j++) {
            if (nums[i] == nums[j]) ans++;
        }
    }
    return ans;
}`,
      py: `def count_equal_pairs(nums):
    # 枚举所有 i < j 的下标对，值相等就计数
    ans = 0
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                ans += 1
    return ans`,
      idea: ["把所有下标对都看一遍，值相等就累加。", "一个数出现 c 次，它对答案的贡献是 `c*(c-1)/2` 对，可以据此优化。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举下标对",
      challenge: "O(n log n) 或 O(n)"
    },
    {
      id: "ac-count-above-average",
      title: "高于平均值的元素个数",
      difficulty: "简单",
      fn: "count_above_average",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个整数数组 `nums`，返回其中**严格大于**平均值（所有元素之和除以元素个数）的元素个数。空数组返回 `0`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["平均值是 2.5，3 和 4 严格大于它，答案是 2。", "空数组没有平均值，约定答案是 0。", "平均值是 5，没有元素严格大于 5。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 0) return [r.arr(n, -10, 10)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000)];
        const v = r.arr(n, 0, 0);
        if (n > 0 && i % 2 === 0) v[r.int(0, n - 1)] = r.int(1, 1000);
        return [v];
      },
      edges: [
        [[1, 2, 3, 4]],
        [[]],
        [[5, 5, 5]],
        [[-1, -2, -3]],
        [[10]]
      ],
      cpp: `int count_above_average(vector<int>& nums) {
    // 先求和，再用 n * x > sum 判断 x 是否严格大于平均值，避免浮点误差
    long long sum = 0;
    for (int x : nums) sum += x;
    long long n = nums.size();
    int cnt = 0;
    for (int x : nums) {
        long long scaled = x;
        if (scaled * n > sum) cnt++;
    }
    return cnt;
}`,
      py: `def count_above_average(nums):
    # 先求和，再比较 n*x 与总和，避免浮点误差
    total = sum(nums)
    n = len(nums)
    cnt = 0
    for x in nums:
        if x * n > total:
            cnt += 1
    return cnt`,
      idea: ["第一遍求数组总和 `sum`，并记下元素个数 `n`。", "第二遍把每个元素乘上 `n` 与 `sum` 比较：`n*x > sum` 就等价于 `x` 严格大于平均值，全程只用整数。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "两遍扫描",
      challenge: "O(n)（本题已是 O(n)）"
    },
    {
      id: "ac-first-max-index",
      title: "最大值首次出现下标",
      difficulty: "简单",
      fn: "first_max_index",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个**非空**整数数组 `nums`，返回最大元素**第一次出现**的下标（从 0 开始）。若有多个位置并列最大，返回最靠左的那个。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["最大值 4 第一次出现在下标 2。", "只有一个元素时，最大值的下标是 0。", "最大值是 -3，它的下标是 1。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) {
          const v = r.arr(n, -10, 10);
          v[n - 1] = 20;
          if (n >= 3 && i % 2 === 0) v[r.int(1, n - 2)] = 20;
          return [v];
        }
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[3, 1, 4, 1, 4]],
        [[7]],
        [[-5, -3, -9]],
        [[2, 2, 2]],
        [[-1]]
      ],
      cpp: `int first_max_index(vector<int>& nums) {
    // 只有严格更大才更新，这样相等时保留下标最小的那个
    int best = nums[0];
    int idx = 0;
    for (int i = 1; i < (int)nums.size(); i++) {
        if (nums[i] > best) {
            best = nums[i];
            idx = i;
        }
    }
    return idx;
}`,
      py: `def first_max_index(nums):
    # 只有严格更大才更新，相等时保留下标最小的那个
    best = nums[0]
    idx = 0
    for i in range(1, len(nums)):
        if nums[i] > best:
            best = nums[i]
            idx = i
    return idx`,
      idea: ["一边扫一边维护当前最大值 `best` 和它的下标 `idx`。", "只有遇到严格更大的元素才同时更新两者，因此并列时留下的是最靠左的下标。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "ac-last-min-index",
      title: "最小值最后出现下标",
      difficulty: "简单",
      fn: "last_min_index",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个**非空**整数数组 `nums`，返回最小元素**最后一次出现**的下标（从 0 开始）。若有多个位置并列最小，返回最靠右的那个。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["最小值 1 最后一次出现在下标 3。", "只有一个元素时，最小值的下标是 0。", "三个 2 并列最小，最后出现的下标是 2。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) {
          const v = r.arr(n, -10, 10);
          v[0] = -20;
          if (n >= 3 && i % 2 === 0) v[r.int(1, n - 1)] = -20;
          return [v];
        }
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[3, 1, 4, 1]],
        [[7]],
        [[-5, -3, -9, -9]],
        [[2, 2, 2]],
        [[1]]
      ],
      cpp: `int last_min_index(vector<int>& nums) {
    // 用 <= 更新：遇到相等的最小值也刷新下标，最终留下最靠右的
    int best = nums[0];
    int idx = 0;
    for (int i = 1; i < (int)nums.size(); i++) {
        if (nums[i] <= best) {
            best = nums[i];
            idx = i;
        }
    }
    return idx;
}`,
      py: `def last_min_index(nums):
    # 用 <= 更新，遇到相等的最小值也刷新下标，最终留下最靠右的
    best = nums[0]
    idx = 0
    for i in range(1, len(nums)):
        if nums[i] <= best:
            best = nums[i]
            idx = i
    return idx`,
      idea: ["一边扫一边维护当前最小值 `best` 和它的下标 `idx`。", "更新条件写成「小于或等于」，这样最后一个并列最小值会把下标刷新到最靠右的位置。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "ac-range-width",
      title: "数组极差",
      difficulty: "简单",
      fn: "range_width",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 40,
      intro: "给定一个**非空**整数数组 `nums`，返回它的**极差**：最大值减去最小值。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["最大值 5，最小值 1，极差是 4。", "只有一个元素时，最大值等于最小值，极差是 0。", "-5 和 5 的极差是 10。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 3 === 0) return [r.arr(n, -5, 5)];
        if (i % 3 === 1) {
          const v = r.arr(n, 0, 0);
          v[0] = r.int(1, 1000);
          v[n - 1] = r.int(-1000, -1);
          return [v];
        }
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[1, 5, 3]],
        [[7]],
        [[-5, 5]],
        [[1000000000, -1000000000]],
        [[0, 0, 0]]
      ],
      cpp: `long long range_width(vector<int>& nums) {
    // 一次遍历同时求最大值与最小值
    int mn = nums[0];
    int mx = nums[0];
    for (int x : nums) {
        if (x < mn) mn = x;
        if (x > mx) mx = x;
    }
    long long width = mx;
    width -= mn;
    return width;
}`,
      py: `def range_width(nums):
    # 一次遍历同时求最大值与最小值
    mn = nums[0]
    mx = nums[0]
    for x in nums:
        if x < mn:
            mn = x
        if x > mx:
            mx = x
    return mx - mn`,
      idea: ["维护两个擂主：最大值和最小值，一次遍历同时更新。", "遍历结束后用最大值减去最小值，就是极差。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "双擂主"
    },
    {
      id: "ac-second-smallest",
      title: "数组次小值",
      difficulty: "简单",
      fn: "second_smallest",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个长度至少为 `2` 的整数数组 `nums`，返回其中**第二小**的值。元素可以重复：如果最小值出现两次，次小值就等于最小值。",
      constraints: ["2 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["最小值是 1，次小值是 2。", "两个 1 并列最小，次小值也是 1。", "排序后是 [-9,-5,-3]，次小值是 -5。"],
      gen: function (r, i) {
        const n = r.int(2, 200);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, 0, 0)];
        if (i % 4 === 2) {
          const v = r.arr(n, 0, 0);
          v[0] = r.int(-1000000000, 1000000000);
          return [v];
        }
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[3, 1, 2]],
        [[1, 1]],
        [[-5, -3, -9]],
        [[2, 2, 2]],
        [[10, 10, 1]]
      ],
      cpp: `int second_smallest(vector<int>& nums) {
    // first 是最小值，second 是次小值；相等元素也要算，所以都用严格比较
    int first = nums[0];
    int second = nums[0];
    for (int x : nums) {
        if (x < first) {
            second = first;
            first = x;
        } else if (x < second) {
            second = x;
        }
    }
    return second;
}`,
      py: `def second_smallest(nums):
    # first 是最小值，second 是次小值；相等元素也要算，所以都用严格比较
    first = nums[0]
    second = nums[0]
    for x in nums:
        if x < first:
            second = first
            first = x
        elif x < second:
            second = x
    return second`,
      idea: ["一次遍历同时维护最小值与次小值。", "遇到比最小值还小的数，原最小值退位成次小值；否则只尝试更新次小值。由于比较是严格的，重复的最小值不会把次小值挤掉。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "ac-second-largest-distinct",
      title: "严格次大值",
      difficulty: "简单",
      fn: "second_largest_distinct",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个整数数组 `nums`，返回**严格小于最大值**的元素中的最大值（也就是第二大的**不同**值）。如果不存在这样的值，返回 `-1`。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["最大值是 3，严格小于它的最大值是 2。", "所有元素都一样，不存在严格次大值，返回 -1。", "最大值是 10，第二大的不同值是 9。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, 0, 0)];
        if (i % 4 === 2) {
          const v = r.arr(n, -1000, 1000);
          v[0] = 1000000000;
          return [v];
        }
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[3, 1, 2]],
        [[5, 5, 5]],
        [[1]],
        [[10, 1, 10, 9]],
        [[-1, -2]]
      ],
      cpp: `int second_largest_distinct(vector<int>& nums) {
    // 第一遍找最大值；第二遍找严格小于最大值里的最大者
    int mx = nums[0];
    for (int x : nums) if (x > mx) mx = x;
    bool has = false;
    int second = 0;
    for (int x : nums) {
        if (x < mx) {
            if (!has || x > second) {
                second = x;
                has = true;
            }
        }
    }
    return has ? second : -1;
}`,
      py: `def second_largest_distinct(nums):
    # 第一遍找最大值；第二遍找严格小于最大值里的最大者
    mx = nums[0]
    for x in nums:
        if x > mx:
            mx = x
    has = False
    second = 0
    for x in nums:
        if x < mx:
            if not has or x > second:
                second = x
                has = True
    return second if has else -1`,
      idea: ["先扫一遍求出全局最大值 `mx`。", "再扫一遍，只在严格小于 `mx` 的元素里找最大者；一个都没有就返回 `-1`。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "两遍扫描"
    },
    {
      id: "ac-min-positive",
      title: "最小正数",
      difficulty: "简单",
      fn: "min_positive",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个整数数组 `nums`，返回其中**最小的正数**。如果数组里没有正数（或数组为空），返回 `-1`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["正数有 3 和 2，最小的是 2。", "没有正数，返回 -1。", "唯一一个元素就是正数 5。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) {
          const v = r.arr(n, -1000, 0);
          if (n > 0 && i % 2 === 0) v[r.int(0, n - 1)] = r.int(1, 1000);
          return [v];
        }
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[3, -1, 2, 0]],
        [[-1, 0]],
        [[5]],
        [[-7, -2]],
        [[1000000000, 1]]
      ],
      cpp: `int min_positive(vector<int>& nums) {
    // best 记录见过的最小正数，0 表示还没遇到过正数
    int best = 0;
    for (int x : nums) {
        if (x > 0 && (best == 0 || x < best)) best = x;
    }
    return best == 0 ? -1 : best;
}`,
      py: `def min_positive(nums):
    # best 记录见过的最小正数，0 表示还没遇到过正数
    best = 0
    for x in nums:
        if x > 0 and (best == 0 or x < best):
            best = x
    return best if best != 0 else -1`,
      idea: ["扫描数组，只关心正数，维护其中最小的一个。", "用一个「还没找到」的标记区分「没有正数」和数值本身，最后没找到就返回 `-1`。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "ac-max-adjacent-diff",
      title: "相邻元素最大差",
      difficulty: "简单",
      fn: "max_adjacent_diff",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 40,
      intro: "给定一个长度至少为 `2` 的整数数组 `nums`，返回相邻两个元素差的**绝对值**的最大值，即 `max(|nums[i] - nums[i-1]|)`。",
      constraints: ["2 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["相邻差分别是 3、2、7，最大是 7。", "两个元素相同时差是 0。", "-3 和 4 相差 7。"],
      gen: function (r, i) {
        const n = r.int(2, 200);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) {
          const v = r.arr(n, 0, 0);
          v[0] = r.int(1, 1000);
          if (i % 2 === 0) v[n - 1] = r.int(-1000, -1);
          return [v];
        }
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[1, 4, 2, 9]],
        [[5, 5]],
        [[-3, 4]],
        [[0, 1000000000]],
        [[-1000000000, 1000000000]]
      ],
      cpp: `long long max_adjacent_diff(vector<int>& nums) {
    // 依次比较每一对相邻元素，差的绝对值取最大
    long long best = 0;
    for (int i = 1; i < (int)nums.size(); i++) {
        long long d = nums[i];
        d -= nums[i - 1];
        if (d < 0) d = -d;
        if (d > best) best = d;
    }
    return best;
}`,
      py: `def max_adjacent_diff(nums):
    # 依次比较每一对相邻元素，差的绝对值取最大
    best = 0
    for i in range(1, len(nums)):
        d = nums[i] - nums[i - 1]
        if d < 0:
            d = -d
        if d > best:
            best = d
    return best`,
      idea: ["从第二元素开始，逐个和它的前一个比较。", "把差值取绝对值后和当前最大值比较，扫完就得到答案。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "ac-is-nondecreasing",
      title: "非降序检查",
      difficulty: "简单",
      fn: "is_nondecreasing",
      params: [["nums", "int[]"]],
      ret: "bool",
      cases: 40,
      intro: "判断数组 `nums` 是否**非降序**：对每个相邻位置都有 `nums[i] <= nums[i+1]`。空数组和只有一个元素的数组都视为非降序。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1 <= 2 <= 2 <= 3，是非降序。", "3 > 2，不是非降序。", "空数组视为非降序。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 4;
        if (mode === 0) {
          const v = r.arr(n, -50, 50);
          v.sort(function (a, b) { return a - b; });
          return [v];
        }
        if (mode === 1) {
          const v = r.arr(n, -50, 50);
          v.sort(function (a, b) { return b - a; });
          if (n >= 2 && r.bool()) {
            const t = v[0];
            v[0] = v[n - 1];
            v[n - 1] = t;
          }
          return [v];
        }
        if (mode === 2) return [r.arr(n, -3, 3)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[1, 2, 2, 3]],
        [[3, 2, 1]],
        [[]],
        [[5]],
        [[1, 3, 2]]
      ],
      cpp: `bool is_nondecreasing(vector<int>& nums) {
    // 只要出现一处严格下降，就不是非降序；检查完没发现就是
    for (int i = 1; i < (int)nums.size(); i++) {
        if (nums[i] < nums[i - 1]) return false;
    }
    return true;
}`,
      py: `def is_nondecreasing(nums):
    # 只要出现一处严格下降，就不是非降序
    for i in range(1, len(nums)):
        if nums[i] < nums[i - 1]:
            return False
    return True`,
      idea: ["从左到右扫描所有相邻对，检查后一个是否不小于前一个。", "一旦发现严格下降就立刻返回 `false`；全部检查完则返回 `true`。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "相邻比较"
    },
    {
      id: "ac-is-strictly-decreasing",
      title: "严格递减检查",
      difficulty: "简单",
      fn: "is_strictly_decreasing",
      params: [["nums", "int[]"]],
      ret: "bool",
      cases: 40,
      intro: "判断数组 `nums` 是否**严格递减**：对每个相邻位置都有 `nums[i] > nums[i+1]`。空数组和只有一个元素的数组都视为严格递减。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["5 > 4 > 3，是严格递减。", "5 和 5 相等，不是严格递减。", "空数组视为严格递减。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 4;
        if (mode === 0) {
          let cur = r.int(0, 200000);
          const v = [];
          for (let k = 0; k < n; k++) {
            v.push(cur);
            cur -= r.int(1, 1000);
          }
          return [v];
        }
        if (mode === 1) {
          let cur = r.int(-200000, 0);
          const v = [];
          for (let k = 0; k < n; k++) {
            v.push(cur);
            cur += r.int(1, 1000);
          }
          return [v];
        }
        if (mode === 2) return [r.arr(n, -2, 2)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[5, 4, 3]],
        [[5, 5]],
        [[1, 2, 3]],
        [[]],
        [[7]]
      ],
      cpp: `bool is_strictly_decreasing(vector<int>& nums) {
    // 只要出现一处不小于后一个（相等或上升），就不是严格递减
    for (int i = 1; i < (int)nums.size(); i++) {
        if (nums[i] >= nums[i - 1]) return false;
    }
    return true;
}`,
      py: `def is_strictly_decreasing(nums):
    # 只要出现一处不小于后一个（相等或上升），就不是严格递减
    for i in range(1, len(nums)):
        if nums[i] >= nums[i - 1]:
            return False
    return True`,
      idea: ["逐对检查相邻元素，要求后一个严格小于前一个。", "相等也算破例，可以立刻返回 `false`；全部满足则返回 `true`。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "相邻比较"
    },
    {
      id: "ac-longest-equal-run",
      title: "最长连续相同段",
      difficulty: "简单",
      fn: "longest_equal_run",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个整数数组 `nums`，返回**连续相同元素**组成的最长一段的长度。空数组返回 `0`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["中间三个 2 连在一起，长度 3。", "空数组没有段，答案是 0。", "只有一个元素，长度是 1。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 2 === 0) return [r.arr(n, -2, 2)];
        const v = [];
        while (v.length < n) {
          const x = r.int(0, 9);
          const len = Math.min(n - v.length, r.int(1, 10));
          for (let k = 0; k < len; k++) v.push(x);
        }
        return [v];
      },
      edges: [
        [[1, 1, 2, 2, 2, 3]],
        [[]],
        [[4]],
        [[1, 2, 3]],
        [[7, 7, 7, 7]]
      ],
      cpp: `int longest_equal_run(vector<int>& nums) {
    // cur 是当前连续相同段的长度，best 记录历史最长
    int best = 0;
    int cur = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (i > 0 && nums[i] == nums[i - 1]) cur++;
        else cur = 1;
        if (cur > best) best = cur;
    }
    return best;
}`,
      py: `def longest_equal_run(nums):
    # cur 是当前连续相同段的长度，best 记录历史最长
    best = 0
    cur = 0
    for i in range(len(nums)):
        if i > 0 and nums[i] == nums[i - 1]:
            cur += 1
        else:
            cur = 1
        if cur > best:
            best = cur
    return best`,
      idea: ["扫描数组，用一个变量维护「当前这一段有多长」。", "和上一个元素相同就让当前段长度加一，否则重新从 1 开始；每步都更新历史最大值。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "ac-count-runs",
      title: "连续段个数",
      difficulty: "简单",
      fn: "count_runs",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "把数组切分成**连续相同元素**的段（相邻且相等属于同一段），返回段的总数。空数组返回 `0`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["切分成 [1,1]、[2]、[3,3]，共 3 段。", "空数组没有段，答案是 0。", "相邻元素都在变化，一段一个元素，共 4 段。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 2 === 0) return [r.arr(n, -2, 2)];
        const v = [];
        while (v.length < n) {
          const x = r.int(0, 5);
          const len = Math.min(n - v.length, r.int(1, 6));
          for (let k = 0; k < len; k++) v.push(x);
        }
        return [v];
      },
      edges: [
        [[1, 1, 2, 3, 3]],
        [[]],
        [[5]],
        [[1, 2, 1, 2]],
        [[2, 2, 2]]
      ],
      cpp: `int count_runs(vector<int>& nums) {
    // 第一个元素自成一段，后面每个和前面不同的元素都会开启新的一段
    if (nums.size() == 0) return 0;
    int cnt = 1;
    for (int i = 1; i < (int)nums.size(); i++) {
        if (nums[i] != nums[i - 1]) cnt++;
    }
    return cnt;
}`,
      py: `def count_runs(nums):
    # 第一个元素自成一段，后面每个和前面不同的元素都会开启新的一段
    if len(nums) == 0:
        return 0
    cnt = 1
    for i in range(1, len(nums)):
        if nums[i] != nums[i - 1]:
            cnt += 1
    return cnt`,
      idea: ["第一个元素单独算作一段。", "从第二个元素开始，只要它和前一个元素不同，就说明进入了一段新的连续相同段，计数加一。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "ac-longest-nondecreasing-run",
      title: "最长连续非降段",
      difficulty: "简单",
      fn: "longest_nondecreasing_run",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个整数数组 `nums`，返回最长的**连续非降段**的长度：段内每个相邻位置都满足 `nums[i] <= nums[i+1]`。空数组返回 `0`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["最长的一段是 [1, 2, 2, 3]，长度 4。", "空数组返回 0。", "严格递减时每一段都只有一个元素，答案是 1。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 2 === 0) return [r.arr(n, -3, 3)];
        const v = [];
        let cur = r.int(-50, 50);
        while (v.length < n) {
          const len = Math.min(n - v.length, r.int(1, 8));
          for (let k = 0; k < len; k++) {
            v.push(cur);
            cur += r.int(0, 3);
          }
          cur -= r.int(3, 20);
        }
        return [v];
      },
      edges: [
        [[1, 2, 2, 3, 1, 2]],
        [[]],
        [[3, 2, 1]],
        [[5]],
        [[1, 1, 1]]
      ],
      cpp: `int longest_nondecreasing_run(vector<int>& nums) {
    // 当前段只要满足后一个不小于前一个就继续延长，否则从 1 重新开始
    int best = 0;
    int cur = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (i > 0 && nums[i] >= nums[i - 1]) cur++;
        else cur = 1;
        if (cur > best) best = cur;
    }
    return best;
}`,
      py: `def longest_nondecreasing_run(nums):
    # 当前段只要满足后一个不小于前一个就继续延长，否则从 1 重新开始
    best = 0
    cur = 0
    for i in range(len(nums)):
        if i > 0 and nums[i] >= nums[i - 1]:
            cur += 1
        else:
            cur = 1
        if cur > best:
            best = cur
    return best`,
      idea: ["和求最长连续相同段很像，只是把「相等」放宽成「不小于」。", "逐对判断，能延长就加一，断了就从 1 重新开始，同时更新历史最大值。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "ac-missing-number",
      title: "缺失的数字",
      difficulty: "中等",
      fn: "missing_number",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "数组 `nums` 由 `0` 到 `n` 这 `n+1` 个整数中**恰好 `n` 个互不相同**的数组成（缺了一个数），其中 `n = nums.length`。请找出缺失的那个数。",
      constraints: ["1 <= nums.length <= 200", "nums 的元素互不相同且都在 0..nums.length 内", "-10^9 <= nums[i] <= 10^9"],
      notes: ["0、1、3 里缺了 2。", "长度 1，可选值是 0、1，缺的是 1。", "0..3 里出现了 0、1、2、4，缺了 3。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const v = [];
        for (let k = 0; k <= n; k++) v.push(k);
        v.splice(r.int(0, n), 1);
        return [r.shuffle(v)];
      },
      edges: [
        [[3, 0, 1]],
        [[0]],
        [[1]],
        [[0, 1, 2, 4]],
        [[2, 3, 4, 5, 0]]
      ],
      cpp: `int missing_number(vector<int>& nums) {
    // n 个元素来自 0..n，用 0..n 的总和减去实际总和就是缺的那个数
    long long n = nums.size();
    long long total = n * (n + 1) / 2;
    long long sum = 0;
    for (int x : nums) sum += x;
    long long miss = total - sum;
    return miss;
}`,
      py: `def missing_number(nums):
    # n 个元素来自 0..n，用 0..n 的总和减去实际总和就是缺的那个数
    n = len(nums)
    total = n * (n + 1) // 2
    return total - sum(nums)`,
      idea: ["把 0 到 n 全部加起来应得 `n*(n+1)/2`。", "减去数组的实际总和，差就是缺的那个数；长度最多 200，用 64 位整数接很安全。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "求和作差"
    },
    {
      id: "ac-find-duplicate",
      title: "找出重复数字",
      difficulty: "中等",
      fn: "find_duplicate",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "数组 `nums` 的长度为 `n`，元素都取自 `1` 到 `n-1`，其中有且只有一个数出现了两次，其余每个数恰好出现一次。请找出这个重复的数。",
      constraints: ["2 <= nums.length <= 200", "1 <= nums[i] <= nums.length - 1", "恰好一个数出现两次，其余各出现一次"],
      notes: ["1、3、4、2、2 里 2 出现了两次。", "只有 1 可选，重复的正是 1。", "区间 1..2 里 2 出现了两次。"],
      gen: function (r, i) {
        const n = r.int(2, 200);
        const v = [];
        for (let k = 1; k <= n - 1; k++) v.push(k);
        v.push(r.int(1, n - 1));
        return [r.shuffle(v)];
      },
      edges: [
        [[1, 3, 4, 2, 2]],
        [[1, 1]],
        [[2, 1, 2]],
        [[1, 2, 3, 2]],
        [[4, 3, 4, 1, 2]]
      ],
      cpp: `int find_duplicate(vector<int>& nums) {
    // 1..n-1 每个数本应出现一次，总和减去它们应有的和就是那个重复数
    long long n = nums.size();
    long long total = (n - 1) * n / 2;
    long long sum = 0;
    for (int x : nums) sum += x;
    long long dup = sum - total;
    return dup;
}`,
      py: `def find_duplicate(nums):
    # 1..n-1 每个数本应出现一次，总和减去它们应有的和就是那个重复数
    n = len(nums)
    total = (n - 1) * n // 2
    return sum(nums) - total`,
      idea: ["先算 1 到 n-1 全部出现一次时的总和 `(n-1)*n/2`。", "数组比它多出来的部分，正是那个多出现了一次的数。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "求和作差"
    },
    {
      id: "ac-find-peak-index",
      title: "寻找峰值下标",
      difficulty: "中等",
      fn: "find_peak_index",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "峰值元素是指**严格大于左右相邻元素**的元素。给定一个长度至少为 `3`、且保证存在峰值的整数数组 `nums`，返回**第一个**峰值元素的下标（下标从 1 开始检查到 n-2）。",
      constraints: ["3 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9", "保证至少存在一个峰值"],
      notes: ["下标 2 的 3 大于 2 和 1，是第一个峰值。", "下标 1 的 3 大于 1 和 2。", "下标 1 的 5 大于 4 和 1。"],
      gen: function (r, i) {
        const n = r.int(3, 200);
        const big = i % 3 === 0;
        const v = [];
        for (let k = 0; k < n; k++) {
          v.push(big ? r.int(-999999000, 999999000) : r.int(-50, 50));
        }
        const p = r.int(1, n - 2);
        let m = v[p - 1] > v[p + 1] ? v[p - 1] : v[p + 1];
        v[p] = m + r.int(1, big ? 1000 : 5);
        return [v];
      },
      edges: [
        [[1, 2, 3, 1]],
        [[1, 3, 2]],
        [[4, 5, 1, 2, 3]],
        [[-1, 0, -2]],
        [[2, 1, 3, 2]]
      ],
      cpp: `int find_peak_index(vector<int>& nums) {
    // 从左往右检查每个内部位置，第一个严格大于左右邻居的就是答案
    for (int i = 1; i + 1 < (int)nums.size(); i++) {
        if (nums[i] > nums[i - 1] && nums[i] > nums[i + 1]) return i;
    }
    return -1;
}`,
      py: `def find_peak_index(nums):
    # 从左往右检查每个内部位置，第一个严格大于左右邻居的就是答案
    for i in range(1, len(nums) - 1):
        if nums[i] > nums[i - 1] and nums[i] > nums[i + 1]:
            return i
    return -1`,
      idea: ["从左到右枚举每一个内部下标，检查它是否严格大于左右两个邻居。", "题目保证峰值存在，所以遇到的第一个满足条件的位置就是答案。二分也可以做，但顺序扫描更直观。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "顺序扫描"
    },
    {
      id: "ac-count-peaks",
      title: "统计峰值个数",
      difficulty: "简单",
      fn: "count_peaks",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "峰值元素是指**严格大于左右相邻元素**的元素。给定一个整数数组 `nums`，统计内部下标（`1 <= i <= n-2`）中有多少个峰值。长度小于 3 的数组没有峰值。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["下标 1 的 3 是峰值，共 1 个。", "下标 1 和下标 3 都是峰值，共 2 个。", "只有中间一个峰值。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 3 === 0) return [r.arr(n, -2, 2)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[1, 3, 2]],
        [[1, 2, 1, 2, 1]],
        [[3, 1, 2, 1, 3]],
        [[1]],
        [[2, 1]]
      ],
      cpp: `int count_peaks(vector<int>& nums) {
    // 内部位置两侧都有邻居，逐个数严格大于左右邻居的位置
    int cnt = 0;
    for (int i = 1; i + 1 < (int)nums.size(); i++) {
        if (nums[i] > nums[i - 1] && nums[i] > nums[i + 1]) cnt++;
    }
    return cnt;
}`,
      py: `def count_peaks(nums):
    # 内部位置两侧都有邻居，逐个数严格大于左右邻居的位置
    cnt = 0
    for i in range(1, len(nums) - 1):
        if nums[i] > nums[i - 1] and nums[i] > nums[i + 1]:
            cnt += 1
    return cnt`,
      idea: ["只需检查内部下标 `1` 到 `n-2`。", "对每个内部位置比较它与左右邻居，严格大于两边才算一个峰值，累加计数。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "ac-count-inversions",
      title: "逆序对计数",
      difficulty: "中等",
      fn: "count_inversions",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 40,
      intro: "给定一个整数数组 `nums`，统计**逆序对**的数量：满足 `i < j` 且 `nums[i] > nums[j]` 的下标对 `(i, j)` 有多少对。数组长度不超过 `60`，可以放心枚举。",
      constraints: ["0 <= nums.length <= 60", "-10^9 <= nums[i] <= 10^9"],
      points: ["数据规模只有 60，两层循环直接枚举所有下标对即可。如果数组很大，就要用归并排序或树状数组来统计。"],
      notes: ["2 > 1，只有这一对逆序。", "升序数组没有逆序对。", "[3,2,1] 的三对下标全部逆序。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const mode = i % 5;
        if (mode === 0) return [r.arr(n, -1000, 1000)];
        if (mode === 1) {
          const v = r.arr(n, -50, 50);
          v.sort(function (a, b) { return a - b; });
          return [v];
        }
        if (mode === 2) {
          const v = r.arr(n, -50, 50);
          v.sort(function (a, b) { return b - a; });
          return [v];
        }
        if (mode === 3) return [r.arr(n, -2, 2)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[2, 1]],
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[]],
        [[5, 4, 3, 2, 1]]
      ],
      cpp: `long long count_inversions(vector<int>& nums) {
    // 枚举所有 i < j 的下标对，前面比后面大就是一个逆序对
    long long cnt = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        for (int j = i + 1; j < (int)nums.size(); j++) {
            if (nums[i] > nums[j]) cnt++;
        }
    }
    return cnt;
}`,
      py: `def count_inversions(nums):
    # 枚举所有 i < j 的下标对，前面比后面大就是一个逆序对
    cnt = 0
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] > nums[j]:
                cnt += 1
    return cnt`,
      idea: ["逆序对的定义就是前面的数比后面的数大。", "长度最多 60，两层循环把所有 `i < j` 都看一遍，满足条件就计数，O(n²) 完全够用。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举下标对",
      challenge: "O(n log n)"
    }
  ]
};
