/* 喵站 · 题库 spec · 二分查找：左右边界 25 题
 *
 * 出题口径见 dev/tools/bank/README.md。本文件全部围绕「在升序数组里找边界」：
 *   lower_bound / upper_bound 的下标与值、第一个大于等于 / 最后一个小于等于、
 *   出现次数与出现区间、值域区间内的首末位置与计数、最接近目标的值与距离、
 *   批量边界查询、前缀和首次达标的位置、区间列表上的二分（点落在哪个区间）。
 * 每题的 C++ / Python 参考解都是独立实现、同一算法口径，且不打印任何东西。
 */

/* 非递减整数数组：允许重复 */
function inc(r, n, lo, hi) {
  const v = r.arr(n, lo, hi);
  v.sort(function (a, b) { return a - b; });
  return v;
}

/* 严格递增整数数组：先取不重复的数再排序 */
function strictInc(r, n, lo, hi) {
  const seen = new Set();
  const v = [];
  while (v.length < n) {
    const x = r.int(lo, hi);
    if (!seen.has(x)) {
      seen.add(x);
      v.push(x);
    }
  }
  v.sort(function (a, b) { return a - b; });
  return v;
}

/* 生成 m 个互不重叠、起点递增的闭区间 */
function makeIntervals(r, m) {
  const out = [];
  let cur = r.int(-12, 4);
  for (let k = 0; k < m; k++) {
    const len = r.int(0, 3);
    out.push([cur, cur + len]);
    cur += len + r.int(1, 4);
  }
  return out;
}

module.exports = {
  topic: "二分查找",
  problems: [
    {
      id: "bd-lower-bound-index",
      title: "升序数组中首个不小于目标的下标",
      difficulty: "简单",
      fn: "lower_bound_index",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums`（可能含有重复元素）和整数 `target`，用二分查找返回第一个满足 `nums[i] >= target` 的下标 `i`；如果所有元素都小于 `target`，返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      points: ["用左闭右开区间 `[lo, hi)` 写最省心：`hi` 初始为 `n`，循环结束时 `lo` 就是第一个满足条件的位置。"],
      notes: ["下标 0 上的 1 不够大，下标 1 的 2 是第一个 `>= 2` 的位置。", "所有元素都小于 4，返回 -1。", "空数组里没有元素，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const nums = i % 2 === 0 ? inc(r, n, -10, 10) : inc(r, n, -1000, 1000);
        const target = (n > 0 && i % 3 === 0) ? r.pick(nums) : r.int(-1050, 1050);
        return [nums, target];
      },
      edges: [
        [[1, 2, 2, 4, 5], 2],
        [[1, 2, 3], 4],
        [[], 1],
        [[-5, -3, 0], -3],
        [[2, 2, 2], 2]
      ],
      cpp: `int lower_bound_index(vector<int>& nums, int target) {
    // 在左闭右开区间 [lo, hi) 里二分，找第一个 >= target 的位置
    int lo = 0, hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    // lo == n 说明没有元素 >= target
    if (lo == (int)nums.size()) return -1;
    return lo;
}`,
      py: `def lower_bound_index(nums, target):
    # 左闭右开区间 [lo, hi)，找第一个 >= target 的位置
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    if lo == len(nums):
        return -1
    return lo`,
      idea: ["维护「答案一定在 `[lo, hi)` 里」这个不变量。", "`nums[mid] < target` 时中点及左边都不可能是答案，`lo = mid + 1`；否则答案在 `[lo, mid]`，`hi = mid`。", "循环结束时 `lo` 是第一个满足条件的位置，越界则返回 `-1`。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "左边界二分"
    },
    {
      id: "bd-upper-bound-index",
      title: "升序数组中首个严格超过目标的下标",
      difficulty: "简单",
      fn: "upper_bound_index",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums`（可能含有重复元素）和整数 `target`，返回第一个满足 `nums[i] > target` 的下标 `i`；如果所有元素都不大于 `target`，返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      points: ["这是 `upper_bound`：把条件从 `>=` 换成 `>`，其余二分结构与左边界完全一样。"],
      notes: ["下标 0、1 上的 1、2 都 `<= 2`，下标 3 的 4 是第一个严格大于 2 的元素。", "所有元素都 `<= 3`，返回 -1。", "空数组返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const nums = i % 2 === 0 ? inc(r, n, -10, 10) : inc(r, n, -1000, 1000);
        const target = (n > 0 && i % 3 === 0) ? r.pick(nums) : r.int(-1050, 1050);
        return [nums, target];
      },
      edges: [
        [[1, 2, 2, 4, 5], 2],
        [[1, 2, 3], 3],
        [[], 0],
        [[1, 3, 5], 0],
        [[2, 2, 2], 2]
      ],
      cpp: `int upper_bound_index(vector<int>& nums, int target) {
    // 左闭右开区间 [lo, hi)，找第一个 > target 的位置
    int lo = 0, hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] <= target) lo = mid + 1;
        else hi = mid;
    }
    if (lo == (int)nums.size()) return -1;
    return lo;
}`,
      py: `def upper_bound_index(nums, target):
    # 左闭右开区间 [lo, hi)，找第一个 > target 的位置
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] <= target:
            lo = mid + 1
        else:
            hi = mid
    if lo == len(nums):
        return -1
    return lo`,
      idea: ["与左边界二分的唯一区别是判断条件：`nums[mid] <= target` 时中点一定不是答案。", "其余照旧：`lo` 前进或 `hi` 收缩，循环结束时 `lo` 就是第一个严格大于目标的位置。", "越界说明不存在，返回 `-1`。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "右边界二分"
    },
    {
      id: "bd-first-ge-value",
      title: "首个不小于目标的最小值",
      difficulty: "简单",
      fn: "first_ge_value",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums` 和整数 `target`，返回数组中**第一个不小于 `target`** 的元素值；不存在时返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      points: ["先二分找到第一个 `>= target` 的下标，再把这个位置的元素值取出来即可。"],
      notes: ["第一个 `>= 2` 的元素是下标 1 上的 2。", "所有元素都小于 4，返回 -1。", "空数组返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const nums = i % 2 === 0 ? inc(r, n, -10, 10) : inc(r, n, -1000, 1000);
        const target = (n > 0 && i % 3 === 0) ? r.pick(nums) : r.int(-1050, 1050);
        return [nums, target];
      },
      edges: [
        [[1, 2, 2, 4, 5], 2],
        [[1, 2, 3], 4],
        [[], 1],
        [[-5, -3, 0], -3]
      ],
      cpp: `int first_ge_value(vector<int>& nums, int target) {
    // 二分出第一个 >= target 的位置
    int lo = 0, hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    if (lo == (int)nums.size()) return -1;
    return nums[lo];
}`,
      py: `def first_ge_value(nums, target):
    # 二分出第一个 >= target 的位置
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    if lo == len(nums):
        return -1
    return nums[lo]`,
      idea: ["先用左边界二分定位第一个 `>= target` 的下标。", "若下标越界说明没有这样的元素，返回 `-1`，否则返回该下标上的值。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "左边界取值"
    },
    {
      id: "bd-last-le-index",
      title: "升序数组中最后一个不超过目标的下标",
      difficulty: "简单",
      fn: "last_le_index",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums` 和整数 `target`，返回最后一个满足 `nums[i] <= target` 的下标 `i`；如果所有元素都大于 `target`，返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      points: ["先找第一个严格大于 `target` 的位置 `p`，那么 `p - 1` 就是最后一个 `<= target` 的位置。"],
      notes: ["第一个大于 3 的位置是下标 3，前一位下标 2 的 2 就是最后一个不超过 3 的元素。", "所有元素都大于 0，返回 -1。", "空数组返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const nums = i % 2 === 0 ? inc(r, n, -10, 10) : inc(r, n, -1000, 1000);
        const target = (n > 0 && i % 3 === 0) ? r.pick(nums) : r.int(-1050, 1050);
        return [nums, target];
      },
      edges: [
        [[1, 2, 2, 4, 5], 3],
        [[1, 2, 3], 0],
        [[], 1],
        [[2, 2, 2], 2],
        [[1, 3, 5], 5]
      ],
      cpp: `int last_le_index(vector<int>& nums, int target) {
    // 先找第一个严格大于 target 的位置，它的前一个就是最后一个 <= target 的位置
    int lo = 0, hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] <= target) lo = mid + 1;
        else hi = mid;
    }
    if (lo == 0) return -1;  // 一个都不 <= target
    return lo - 1;
}`,
      py: `def last_le_index(nums, target):
    # 先找第一个严格大于 target 的位置，它的前一个就是最后一个 <= target 的位置
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] <= target:
            lo = mid + 1
        else:
            hi = mid
    if lo == 0:
        return -1
    return lo - 1`,
      idea: ["「最后一个 `<= target`」不好直接二分，但它的后一位就是「第一个 `> target`」。", "用右边界二分求出 `lo`，若 `lo == 0` 说明没有满足条件的元素，否则答案是 `lo - 1`。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "右边界求前一位"
    },
    {
      id: "bd-last-le-value",
      title: "不超过目标的最大值",
      difficulty: "简单",
      fn: "last_le_value",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums` 和整数 `target`，返回数组中**不超过 `target`** 的最大元素值；不存在时返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      points: ["先定位最后一个 `<= target` 的下标，再取它的值。"],
      notes: ["不超过 3 的元素最大是 2。", "所有元素都大于 0，返回 -1。", "空数组返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const nums = i % 2 === 0 ? inc(r, n, -10, 10) : inc(r, n, -1000, 1000);
        const target = (n > 0 && i % 3 === 0) ? r.pick(nums) : r.int(-1050, 1050);
        return [nums, target];
      },
      edges: [
        [[1, 2, 2, 4, 5], 3],
        [[1, 2, 3], 0],
        [[], 1],
        [[-1, 0, 1], 0]
      ],
      cpp: `int last_le_value(vector<int>& nums, int target) {
    // 找第一个 > target 的位置 lo，答案是 nums[lo - 1]
    int lo = 0, hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] <= target) lo = mid + 1;
        else hi = mid;
    }
    if (lo == 0) return -1;
    return nums[lo - 1];
}`,
      py: `def last_le_value(nums, target):
    # 找第一个 > target 的位置 lo，答案是 nums[lo - 1]
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] <= target:
            lo = mid + 1
        else:
            hi = mid
    if lo == 0:
        return -1
    return nums[lo - 1]`,
      idea: ["用右边界二分找到第一个 `> target` 的位置 `lo`。", "`lo - 1` 就是最后一个 `<= target` 的位置；`lo == 0` 说明不存在，返回 `-1`。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "右边界取值"
    },
    {
      id: "bd-last-lt-index",
      title: "升序数组中最后一个严格小于目标的下标",
      difficulty: "简单",
      fn: "last_lt_index",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums` 和整数 `target`，返回最后一个满足 `nums[i] < target` 的下标 `i`；如果所有元素都大于等于 `target`，返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      points: ["先找第一个 `>= target` 的位置 `p`，`p - 1` 就是最后一个严格小于 `target` 的位置。"],
      notes: ["第一个大于等于 2 的位置是下标 1，前一位下标 0 的 1 就是最后一个严格小于 2 的元素。", "所有元素都大于等于 1，返回 -1。", "空数组返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const nums = i % 2 === 0 ? inc(r, n, -10, 10) : inc(r, n, -1000, 1000);
        const target = (n > 0 && i % 3 === 0) ? r.pick(nums) : r.int(-1050, 1050);
        return [nums, target];
      },
      edges: [
        [[1, 2, 2, 4, 5], 2],
        [[1, 2, 3], 1],
        [[], 5],
        [[1, 3, 5], 4],
        [[2, 2, 2], 3]
      ],
      cpp: `int last_lt_index(vector<int>& nums, int target) {
    // 找第一个 >= target 的位置 lo，前一位就是最后一个严格小于 target 的位置
    int lo = 0, hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    if (lo == 0) return -1;
    return lo - 1;
}`,
      py: `def last_lt_index(nums, target):
    # 找第一个 >= target 的位置 lo，前一位就是最后一个严格小于 target 的位置
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    if lo == 0:
        return -1
    return lo - 1`,
      idea: ["先求出左边界：第一个 `>= target` 的位置 `lo`。", "它左边一位就是最后一个严格小于 `target` 的位置；若 `lo == 0` 则不存在。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "左边界求前一位"
    },
    {
      id: "bd-first-gt-value",
      title: "首个严格大于目标的最小值",
      difficulty: "简单",
      fn: "first_gt_value",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums` 和整数 `target`，返回数组中**第一个严格大于 `target`** 的元素值；不存在时返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      points: ["二分出 `upper_bound` 的下标，取该位置的值。"],
      notes: ["第一个严格大于 2 的元素是 4。", "没有元素严格大于 3，返回 -1。", "空数组返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const nums = i % 2 === 0 ? inc(r, n, -10, 10) : inc(r, n, -1000, 1000);
        const target = (n > 0 && i % 3 === 0) ? r.pick(nums) : r.int(-1050, 1050);
        return [nums, target];
      },
      edges: [
        [[1, 2, 2, 4, 5], 2],
        [[1, 2, 3], 3],
        [[], 0],
        [[-3, -1, 0], -2]
      ],
      cpp: `int first_gt_value(vector<int>& nums, int target) {
    // 二分出第一个 > target 的位置
    int lo = 0, hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] <= target) lo = mid + 1;
        else hi = mid;
    }
    if (lo == (int)nums.size()) return -1;
    return nums[lo];
}`,
      py: `def first_gt_value(nums, target):
    # 二分出第一个 > target 的位置
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] <= target:
            lo = mid + 1
        else:
            hi = mid
    if lo == len(nums):
        return -1
    return nums[lo]`,
      idea: ["用 `upper_bound` 二分找到第一个严格大于目标的元素下标。", "越界表示不存在，否则该下标上的值就是答案。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "右边界取值"
    },
    {
      id: "bd-count-occurrences",
      title: "升序数组中目标值的出现次数",
      difficulty: "简单",
      fn: "count_occurrences",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums` 和整数 `target`，返回 `target` 在数组中出现的次数。",
      constraints: ["0 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      points: ["先求第一个 `>= target` 的位置，再求第一个 `> target` 的位置，两者相减就是不小于目标区间里目标的个数。"],
      notes: ["2 出现了 3 次。", "数组里没有 5，出现次数是 0。", "空数组里任何值都出现 0 次。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        let nums;
        if (i % 3 === 0) {
          nums = inc(r, n, -3, 3);
        } else {
          nums = inc(r, n, i % 2 === 0 ? -10 : -1000, i % 2 === 0 ? 10 : 1000);
        }
        const target = (n > 0 && i % 3 !== 2) ? r.pick(nums) : r.int(-1050, 1050);
        return [nums, target];
      },
      edges: [
        [[1, 2, 2, 2, 4], 2],
        [[1, 2, 3], 5],
        [[], 3],
        [[7, 7], 7],
        [[1, 1, 1], 1]
      ],
      cpp: `int count_occurrences(vector<int>& nums, int target) {
    // 左边界：第一个 >= target 的位置
    int a = 0, b = (int)nums.size();
    while (a < b) {
        int mid = a + (b - a) / 2;
        if (nums[mid] < target) a = mid + 1;
        else b = mid;
    }
    // 右边界：第一个 > target 的位置
    int c = 0, d = (int)nums.size();
    while (c < d) {
        int mid = c + (d - c) / 2;
        if (nums[mid] <= target) c = mid + 1;
        else d = mid;
    }
    return c - a;  // 两边界之间就是所有等于 target 的元素
}`,
      py: `def count_occurrences(nums, target):
    # 左边界：第一个 >= target 的位置
    a, b = 0, len(nums)
    while a < b:
        mid = (a + b) // 2
        if nums[mid] < target:
            a = mid + 1
        else:
            b = mid
    # 右边界：第一个 > target 的位置
    c, d = 0, len(nums)
    while c < d:
        mid = (c + d) // 2
        if nums[mid] <= target:
            c = mid + 1
        else:
            d = mid
    return c - a`,
      idea: ["所有等于 `target` 的元素在非递减数组里是连成一段的。", "求出这段的左端 `a = lower_bound` 和右端 `c = upper_bound`，`c - a` 就是出现次数。", "两次二分，O(log n)。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "左右边界相减"
    },
    {
      id: "bd-first-occurrence-index",
      title: "升序数组中目标值首次出现的下标",
      difficulty: "简单",
      fn: "first_occurrence_index",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums` 和整数 `target`，返回 `target` **第一次出现**的下标；如果 `target` 不在数组里，返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      points: ["先二分出左边界（第一个 `>= target` 的位置），再检查该位置的值是否等于 `target`。"],
      notes: ["2 第一次出现在下标 1。", "数组里没有 5，返回 -1。", "空数组返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const nums = i % 3 === 0 ? inc(r, n, -3, 3) : inc(r, n, -1000, 1000);
        const target = (n > 0 && i % 3 !== 2) ? r.pick(nums) : r.int(-1050, 1050);
        return [nums, target];
      },
      edges: [
        [[1, 2, 2, 4], 2],
        [[1, 2, 3], 5],
        [[], 3],
        [[7, 7], 7],
        [[1, 1, 3, 3], 3]
      ],
      cpp: `int first_occurrence_index(vector<int>& nums, int target) {
    // 左边界：第一个 >= target 的位置
    int lo = 0, hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    // 还要确认这个位置上确实是 target
    if (lo < (int)nums.size() && nums[lo] == target) return lo;
    return -1;
}`,
      py: `def first_occurrence_index(nums, target):
    # 左边界：第一个 >= target 的位置
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    if lo < len(nums) and nums[lo] == target:
        return lo
    return -1`,
      idea: ["目标如果出现，第一次出现的位置就是左边界。", "求出左边界后检查该位置是否等于目标：等于就返回下标，否则说明目标不存在。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "左边界 + 等值检查"
    },
    {
      id: "bd-last-occurrence-index",
      title: "升序数组中目标值最后出现的下标",
      difficulty: "简单",
      fn: "last_occurrence_index",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums` 和整数 `target`，返回 `target` **最后一次出现**的下标；如果 `target` 不在数组里，返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      points: ["先二分出第一个 `> target` 的位置，它左边一位就是最后一次出现的位置；再确认那个位置确实是目标。"],
      notes: ["2 最后一次出现在下标 2。", "数组里没有 0，返回 -1。", "空数组返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const nums = i % 3 === 0 ? inc(r, n, -3, 3) : inc(r, n, -1000, 1000);
        const target = (n > 0 && i % 3 !== 2) ? r.pick(nums) : r.int(-1050, 1050);
        return [nums, target];
      },
      edges: [
        [[1, 2, 2, 4], 2],
        [[1, 2, 3], 0],
        [[], 3],
        [[7, 7], 7],
        [[1, 1, 3, 3], 3]
      ],
      cpp: `int last_occurrence_index(vector<int>& nums, int target) {
    // 右边界：第一个 > target 的位置
    int lo = 0, hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] <= target) lo = mid + 1;
        else hi = mid;
    }
    int pos = lo - 1;  // 最后一个 <= target 的位置
    if (pos >= 0 && nums[pos] == target) return pos;
    return -1;
}`,
      py: `def last_occurrence_index(nums, target):
    # 右边界：第一个 > target 的位置
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] <= target:
            lo = mid + 1
        else:
            hi = mid
    pos = lo - 1
    if pos >= 0 and nums[pos] == target:
        return pos
    return -1`,
      idea: ["目标最后一次出现的位置，就在第一个严格大于目标的位置左边。", "求出右边界 `lo`，检查 `pos = lo - 1` 是否是目标即可。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "右边界 + 等值检查"
    },
    {
      id: "bd-value-range",
      title: "升序数组中目标值所在的区间",
      difficulty: "中等",
      fn: "value_range",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums` 和整数 `target`，返回 `target` 在数组中出现的闭区间 `[first, last]`（首次与末次出现的下标）；如果 `target` 不存在，返回 `[-1, -1]`。",
      constraints: ["0 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      points: ["左边界给出 `first`，右边界（第一个 `> target` 的前一位）给出 `last`。"],
      notes: ["2 第一次出现在下标 1，最后一次在下标 3，返回 [1, 3]。", "数组里没有 5，返回 [-1, -1]。", "空数组返回 [-1, -1]。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const nums = i % 3 === 0 ? inc(r, n, -3, 3) : inc(r, n, -1000, 1000);
        const target = (n > 0 && i % 3 !== 2) ? r.pick(nums) : r.int(-1050, 1050);
        return [nums, target];
      },
      edges: [
        [[1, 2, 2, 2, 4], 2],
        [[1, 2, 3], 5],
        [[], 3],
        [[7, 7], 7],
        [[1, 2, 2], 1]
      ],
      cpp: `vector<int> value_range(vector<int>& nums, int target) {
    // 左边界
    int a = 0, b = (int)nums.size();
    while (a < b) {
        int mid = a + (b - a) / 2;
        if (nums[mid] < target) a = mid + 1;
        else b = mid;
    }
    // 右边界
    int c = 0, d = (int)nums.size();
    while (c < d) {
        int mid = c + (d - c) / 2;
        if (nums[mid] <= target) c = mid + 1;
        else d = mid;
    }
    vector<int> ans;
    if (a < (int)nums.size() && nums[a] == target) {
        ans.push_back(a);
        ans.push_back(c - 1);
    } else {
        ans.push_back(-1);
        ans.push_back(-1);
    }
    return ans;
}`,
      py: `def value_range(nums, target):
    # 左边界
    a, b = 0, len(nums)
    while a < b:
        mid = (a + b) // 2
        if nums[mid] < target:
            a = mid + 1
        else:
            b = mid
    # 右边界
    c, d = 0, len(nums)
    while c < d:
        mid = (c + d) // 2
        if nums[mid] <= target:
            c = mid + 1
        else:
            d = mid
    if a < len(nums) and nums[a] == target:
        return [a, c - 1]
    return [-1, -1]`,
      idea: ["出现区间由左边界和右边界共同确定。", "左边界 `a` 是首次出现位置；第一个 `> target` 的位置是 `c`，末次出现位置是 `c - 1`。", "若左边界越界或值不等于目标，说明不存在，返回 `[-1, -1]`。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "左右边界夹出区间"
    },
    {
      id: "bd-count-in-value-range",
      title: "升序数组中值落在区间内的个数",
      difficulty: "中等",
      fn: "count_in_value_range",
      params: [["nums", "int[]"], ["lo", "int"], ["hi", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums` 和两个整数 `lo <= hi`，统计数组中有多少个元素满足 `lo <= nums[i] <= hi`。",
      constraints: ["0 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], lo, hi <= 1000", "保证 lo <= hi"],
      points: ["个数 = `upper_bound(hi) - lower_bound(lo)`，两次二分就能 O(log n) 回答。"],
      notes: ["落在 [2, 4] 内的是 2、3、4，共 3 个。", "所有元素都小于 5，个数是 0。", "空数组的个数是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const nums = i % 2 === 0 ? inc(r, n, -10, 10) : inc(r, n, -50, 50);
        const a = r.int(-60, 60), b = r.int(-60, 60);
        const lo = Math.min(a, b), hi = Math.max(a, b);
        return [nums, lo, hi];
      },
      edges: [
        [[1, 2, 3, 4, 5], 2, 4],
        [[1, 2, 3], 5, 7],
        [[], 0, 0],
        [[-1, 0, 1], -1, 1],
        [[2, 2, 2], 2, 2]
      ],
      cpp: `int count_in_value_range(vector<int>& nums, int lo, int hi) {
    // 第一个 >= lo 的位置
    int a = 0, b = (int)nums.size();
    while (a < b) {
        int mid = a + (b - a) / 2;
        if (nums[mid] < lo) a = mid + 1;
        else b = mid;
    }
    // 第一个 > hi 的位置
    int c = 0, d = (int)nums.size();
    while (c < d) {
        int mid = c + (d - c) / 2;
        if (nums[mid] <= hi) c = mid + 1;
        else d = mid;
    }
    return c - a;
}`,
      py: `def count_in_value_range(nums, lo, hi):
    # 第一个 >= lo 的位置
    a, b = 0, len(nums)
    while a < b:
        mid = (a + b) // 2
        if nums[mid] < lo:
            a = mid + 1
        else:
            b = mid
    # 第一个 > hi 的位置
    c, d = 0, len(nums)
    while c < d:
        mid = (c + d) // 2
        if nums[mid] <= hi:
            c = mid + 1
        else:
            d = mid
    return c - a`,
      idea: ["值落在 `[lo, hi]` 内的元素在非递减数组里是一段连续区间。", "这段区间的左端是第一个 `>= lo` 的位置 `a`，右端是第一个 `> hi` 的位置 `c`。", "所以个数就是 `c - a`，两次二分。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "两次二分相减"
    },
    {
      id: "bd-count-lt",
      title: "严格小于目标值的元素个数",
      difficulty: "简单",
      fn: "count_lt",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums` 和整数 `target`，返回数组中**严格小于 `target`** 的元素个数。",
      constraints: ["0 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      points: ["第一个 `>= target` 的下标，恰好就等于严格小于 `target` 的元素个数。"],
      notes: ["严格小于 2 的只有 1，个数是 1。", "三个 1 都小于 2，个数是 3。", "空数组的个数是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const nums = i % 2 === 0 ? inc(r, n, -10, 10) : inc(r, n, -1000, 1000);
        const target = (n > 0 && i % 3 === 0) ? r.pick(nums) : r.int(-1050, 1050);
        return [nums, target];
      },
      edges: [
        [[1, 2, 3], 2],
        [[1, 1, 1], 2],
        [[], 5],
        [[1, 2, 3], 0],
        [[5, 6], 5]
      ],
      cpp: `int count_lt(vector<int>& nums, int target) {
    // 左边界就是「严格小于 target 的元素个数」
    int lo = 0, hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}`,
      py: `def count_lt(nums, target):
    # 左边界就是「严格小于 target 的元素个数」
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
      idea: ["数组非递减，所有严格小于目标的元素都排在前面。", "第一个 `>= target` 的下标就是这些元素的个数，直接二分求左边界即可。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "左边界即个数"
    },
    {
      id: "bd-count-gt",
      title: "严格大于目标值的元素个数",
      difficulty: "简单",
      fn: "count_gt",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums` 和整数 `target`，返回数组中**严格大于 `target`** 的元素个数。",
      constraints: ["0 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      points: ["先求第一个 `> target` 的下标，用总数 `n` 减去它就是答案。"],
      notes: ["严格大于 2 的只有 3，个数是 1。", "三个 1 都不大于 2，个数是 0。", "空数组的个数是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const nums = i % 2 === 0 ? inc(r, n, -10, 10) : inc(r, n, -1000, 1000);
        const target = (n > 0 && i % 3 === 0) ? r.pick(nums) : r.int(-1050, 1050);
        return [nums, target];
      },
      edges: [
        [[1, 2, 3], 2],
        [[1, 1, 1], 2],
        [[], 5],
        [[1, 2, 3], 0],
        [[5, 6], 6]
      ],
      cpp: `int count_gt(vector<int>& nums, int target) {
    // 第一个 > target 的位置之后全都是严格大于目标的元素
    int lo = 0, hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] <= target) lo = mid + 1;
        else hi = mid;
    }
    return (int)nums.size() - lo;
}`,
      py: `def count_gt(nums, target):
    # 第一个 > target 的位置之后全都是严格大于目标的元素
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] <= target:
            lo = mid + 1
        else:
            hi = mid
    return len(nums) - lo`,
      idea: ["严格大于目标的元素都排在数组末尾。", "用右边界二分找到第一个 `> target` 的位置 `lo`，后缀长度 `n - lo` 就是个数。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "右边界取后缀"
    },
    {
      id: "bd-closest-value",
      title: "升序数组中最接近目标的值",
      difficulty: "中等",
      fn: "closest_value",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非空**且**非递减**的整数数组 `nums` 和整数 `target`，返回数组中与 `target` 的**绝对差最小**的元素值。如果有两个元素一样接近，返回**较小**的那个。",
      constraints: ["1 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      points: ["二分出第一个 `>= target` 的位置，答案只可能是它和它左边一个元素，比较两者距离即可。"],
      notes: ["3 和 5 里，3 与 4 的距离是 1，更近。", "4 与 3 的距离是 1，比 1 的 2 更近。", "只有一个元素 2，答案就是它。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const nums = i % 2 === 0 ? inc(r, n, -10, 10) : inc(r, n, -1000, 1000);
        const target = (i % 3 === 0) ? r.pick(nums) : r.int(-1050, 1050);
        return [nums, target];
      },
      edges: [
        [[1, 3, 5], 4],
        [[1, 4, 5], 3],
        [[2], 9],
        [[1, 5], 3],
        [[-3, -1, 2], 0]
      ],
      cpp: `int closest_value(vector<int>& nums, int target) {
    // 二分出第一个 >= target 的位置 lo
    int lo = 0, hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    // 答案只可能在 lo 和 lo - 1 这两个位置里
    if (lo == 0) return nums[0];
    if (lo == (int)nums.size()) return nums[lo - 1];
    long long dRight = (long long)nums[lo] - target;
    long long dLeft = (long long)target - nums[lo - 1];
    // 距离并列时取较小的值，也就是左边那个
    if (dLeft <= dRight) return nums[lo - 1];
    return nums[lo];
}`,
      py: `def closest_value(nums, target):
    # 二分出第一个 >= target 的位置 lo
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    # 答案只可能在 lo 和 lo - 1 这两个位置里
    if lo == 0:
        return nums[0]
    if lo == len(nums):
        return nums[lo - 1]
    d_right = nums[lo] - target
    d_left = target - nums[lo - 1]
    # 距离并列时取较小的值，也就是左边那个
    if d_left <= d_right:
        return nums[lo - 1]
    return nums[lo]`,
      idea: ["数组有序，与目标最接近的元素一定在「第一个 `>= target` 的位置」和它左边一个位置之间。", "二分定位后比较两者的距离；距离相等时根据题目要求取较小值。", "O(log n)。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "二分定位 + 相邻比较"
    },
    {
      id: "bd-closest-distance",
      title: "升序数组中与目标的最小绝对差",
      difficulty: "中等",
      fn: "closest_distance",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非空**且**非递减**的整数数组 `nums` 和整数 `target`，返回数组中任意元素与 `target` 的**最小绝对差**。",
      constraints: ["1 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      points: ["先二分出第一个 `>= target` 的位置，再比较它和左边一个位置与目标的距离，取较小值。"],
      notes: ["|3-4|=1，|5-4|=1，最小绝对差是 1。", "|2-5|=3 比 |1-5|=4 和 |10-5|=5 都小，答案是 3。", "只有一个元素 7，答案是 |7-0|=7。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const nums = i % 2 === 0 ? inc(r, n, -10, 10) : inc(r, n, -1000, 1000);
        const target = (i % 3 === 0) ? r.pick(nums) : r.int(-1050, 1050);
        return [nums, target];
      },
      edges: [
        [[1, 3, 5], 4],
        [[1, 2, 10], 5],
        [[7], 0],
        [[1, 5], 3]
      ],
      cpp: `int closest_distance(vector<int>& nums, int target) {
    // 二分出第一个 >= target 的位置 lo
    int lo = 0, hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    // 最小距离只可能在 lo 与 lo - 1 中产生
    if (lo == 0) return target - nums[0];
    if (lo == (int)nums.size()) return nums[lo - 1] - target;
    int dRight = nums[lo] - target;
    int dLeft = target - nums[lo - 1];
    return dLeft < dRight ? dLeft : dRight;
}`,
      py: `def closest_distance(nums, target):
    # 二分出第一个 >= target 的位置 lo
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    # 最小距离只可能在 lo 与 lo - 1 中产生
    if lo == 0:
        return target - nums[0]
    if lo == len(nums):
        return nums[lo - 1] - target
    d_right = nums[lo] - target
    d_left = target - nums[lo - 1]
    return d_left if d_left < d_right else d_right`,
      idea: ["有序数组中，离目标最近的元素要么是第一个 `>= target` 的，要么是它左边一个。", "二分定位后分别计算两边的距离取最小即可。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "二分定位 + 距离比较"
    },
    {
      id: "bd-first-in-value-range",
      title: "升序数组中值域区间内首个元素的下标",
      difficulty: "中等",
      fn: "first_in_value_range",
      params: [["nums", "int[]"], ["lo", "int"], ["hi", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums` 和 `lo <= hi`，返回**第一个**满足 `lo <= nums[i] <= hi` 的元素下标；没有这样的元素时返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], lo, hi <= 1000", "保证 lo <= hi"],
      points: ["直接二分第一个 `>= lo` 的位置；再检查这个值是否也 `<= hi`。"],
      notes: ["第一个落在 [2, 4] 内的是下标 1 上的 2。", "所有元素都小于 5，区间 [5, 7] 里没有元素，返回 -1。", "空数组返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const nums = i % 2 === 0 ? inc(r, n, -10, 10) : inc(r, n, -50, 50);
        const a = r.int(-60, 60), b = r.int(-60, 60);
        const lo = Math.min(a, b), hi = Math.max(a, b);
        return [nums, lo, hi];
      },
      edges: [
        [[1, 2, 3, 4, 5], 2, 4],
        [[1, 2, 3], 5, 7],
        [[], 0, 0],
        [[-1, 0, 1], 0, 1],
        [[2, 2, 2], 2, 2]
      ],
      cpp: `int first_in_value_range(vector<int>& nums, int lo, int hi) {
    // 第一个 >= lo 的位置
    int pos = 0, hiIdx = (int)nums.size();
    while (pos < hiIdx) {
        int mid = pos + (hiIdx - pos) / 2;
        if (nums[mid] < lo) pos = mid + 1;
        else hiIdx = mid;
    }
    // 还要求这个值不超过 hi
    if (pos < (int)nums.size() && nums[pos] <= hi) return pos;
    return -1;
}`,
      py: `def first_in_value_range(nums, lo, hi):
    # 第一个 >= lo 的位置
    pos, hi_idx = 0, len(nums)
    while pos < hi_idx:
        mid = (pos + hi_idx) // 2
        if nums[mid] < lo:
            pos = mid + 1
        else:
            hi_idx = mid
    # 还要求这个值不超过 hi
    if pos < len(nums) and nums[pos] <= hi:
        return pos
    return -1`,
      idea: ["区间内最靠左的元素就是第一个 `>= lo` 的元素。", "二分定位后如果该位置越界或值大于 `hi`，说明区间内没有元素，返回 `-1`。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "左边界 + 上界检查"
    },
    {
      id: "bd-last-in-value-range",
      title: "升序数组中值域区间内末尾元素的下标",
      difficulty: "中等",
      fn: "last_in_value_range",
      params: [["nums", "int[]"], ["lo", "int"], ["hi", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums` 和 `lo <= hi`，返回**最后一个**满足 `lo <= nums[i] <= hi` 的元素下标；没有这样的元素时返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], lo, hi <= 1000", "保证 lo <= hi"],
      points: ["先二分第一个 `> hi` 的位置 `p`，再看 `p - 1` 上的值是否 `>= lo`。"],
      notes: ["落在 [2, 4] 内最靠右的是下标 3 上的 4。", "所有元素都小于 5，区间 [5, 7] 内没有元素，返回 -1。", "空数组返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const nums = i % 2 === 0 ? inc(r, n, -10, 10) : inc(r, n, -50, 50);
        const a = r.int(-60, 60), b = r.int(-60, 60);
        const lo = Math.min(a, b), hi = Math.max(a, b);
        return [nums, lo, hi];
      },
      edges: [
        [[1, 2, 3, 4, 5], 2, 4],
        [[1, 2, 3], 5, 7],
        [[], 0, 0],
        [[-1, 0, 1], 0, 1],
        [[2, 2, 2], 2, 2]
      ],
      cpp: `int last_in_value_range(vector<int>& nums, int lo, int hi) {
    // 第一个 > hi 的位置
    int pos = 0, hiIdx = (int)nums.size();
    while (pos < hiIdx) {
        int mid = pos + (hiIdx - pos) / 2;
        if (nums[mid] <= hi) pos = mid + 1;
        else hiIdx = mid;
    }
    int idx = pos - 1;  // 最后一个 <= hi 的位置
    if (idx >= 0 && nums[idx] >= lo) return idx;
    return -1;
}`,
      py: `def last_in_value_range(nums, lo, hi):
    # 第一个 > hi 的位置
    pos, hi_idx = 0, len(nums)
    while pos < hi_idx:
        mid = (pos + hi_idx) // 2
        if nums[mid] <= hi:
            pos = mid + 1
        else:
            hi_idx = mid
    idx = pos - 1
    if idx >= 0 and nums[idx] >= lo:
        return idx
    return -1`,
      idea: ["区间内最靠右的元素就是最后一个 `<= hi` 的元素。", "二分出第一个 `> hi` 的位置 `pos`，检查 `pos - 1` 上的值是否也 `>= lo` 即可。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "右边界 + 下界检查"
    },
    {
      id: "bd-first-from-right-lt",
      title: "从右数首个小于目标的值",
      difficulty: "中等",
      fn: "first_from_right_lt",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums` 和整数 `target`，从右往左看，返回**第一个严格小于 `target`** 的元素值；如果所有元素都大于等于 `target`，返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      points: ["从右往左第一个严格小于目标的元素，就是最后一个严格小于目标的元素：二分第一个 `>= target` 的位置，取它左边一位。"],
      notes: ["从右往左第一个小于 4 的元素是 3。", "所有元素都大于等于 1，返回 -1。", "空数组返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const nums = i % 2 === 0 ? inc(r, n, -10, 10) : inc(r, n, -1000, 1000);
        const target = (n > 0 && i % 3 === 0) ? r.pick(nums) : r.int(-1050, 1050);
        return [nums, target];
      },
      edges: [
        [[1, 3, 5], 4],
        [[1, 3, 5], 1],
        [[], 2],
        [[2, 2, 2], 3],
        [[-5, -1, 4], 0]
      ],
      cpp: `int first_from_right_lt(vector<int>& nums, int target) {
    // 二分第一个 >= target 的位置 lo，它左边一位就是最后一个严格小于 target 的元素
    int lo = 0, hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    if (lo == 0) return -1;
    return nums[lo - 1];
}`,
      py: `def first_from_right_lt(nums, target):
    # 二分第一个 >= target 的位置 lo，它左边一位就是最后一个严格小于 target 的元素
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    if lo == 0:
        return -1
    return nums[lo - 1]`,
      idea: ["从右往左找第一个严格小于目标的元素，等价于在数组里找最后一个严格小于目标的元素。", "用左边界二分求出第一个 `>= target` 的位置 `lo`，`lo - 1` 就是答案的位置；`lo == 0` 说明不存在。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "左边界取左侧元素"
    },
    {
      id: "bd-prefix-sum-first-reach",
      title: "前缀和首次达到目标的位置",
      difficulty: "中等",
      fn: "prefix_sum_first_reach",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**全为正整数**的数组 `nums` 和正整数 `target`，从数组开头累加，返回**最短前缀**的长度，使这个前缀的和 `>= target`；如果所有元素加起来都不到 `target`，返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "1 <= nums[i] <= 1000", "1 <= target <= 500000"],
      points: ["数组全为正，前缀和严格递增，满足「单调性」，可以对前缀长度做二分。"],
      notes: ["前缀和依次是 1、3、6、10，长度 3 的前缀和 6 首次达到 5。", "第一个元素 5 就达到 3，长度是 1。", "空数组没有任何前缀，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const nums = r.arr(n, 1, i % 3 === 0 ? 9 : 1000);
        let total = 0;
        for (let k = 0; k < n; k++) total += nums[k];
        let target;
        if (i % 2 === 0 && total > 0) target = r.int(1, total);
        else target = r.int(1, total + 50);
        return [nums, target];
      },
      edges: [
        [[1, 2, 3, 4], 5],
        [[5], 3],
        [[], 5],
        [[2, 2, 2], 6],
        [[1, 1, 1], 10]
      ],
      cpp: `int prefix_sum_first_reach(vector<int>& nums, int target) {
    // 全为正数，前缀和严格递增：先算前缀和，再二分第一个达到 target 的长度
    int n = (int)nums.size();
    vector<long long> pre(n + 1, 0);
    for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nums[i];
    int lo = 1, hi = n;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (pre[mid] >= target) hi = mid - 1;  // mid 可行，试着更短
        else lo = mid + 1;
    }
    if (lo <= n && pre[lo] >= target) return lo;
    return -1;
}`,
      py: `def prefix_sum_first_reach(nums, target):
    # 全为正数，前缀和严格递增：先算前缀和，再二分第一个达到 target 的长度
    n = len(nums)
    pre = [0] * (n + 1)
    for i, x in enumerate(nums):
        pre[i + 1] = pre[i] + x
    lo, hi = 1, n
    while lo <= hi:
        mid = (lo + hi) // 2
        if pre[mid] >= target:
            hi = mid - 1  # mid 可行，试着更短
        else:
            lo = mid + 1
    if lo <= n and pre[lo] >= target:
        return lo
    return -1`,
      idea: ["前缀和 `pre[k]` 随 `k` 增大而严格增大，问题「最短的 `k` 使 `pre[k] >= target`」具有单调性。", "二分长度 `k`：`pre[mid] >= target` 时答案可能是 `mid` 或更小，收缩右边界；否则左边界右移。", "最后检查 `lo` 是否在范围内且真的达标。"],
      time: "O(n + log n)",
      space: "O(n)",
      methodName: "前缀和上二分"
    },
    {
      id: "bd-batch-lower-bound",
      title: "批量查询首个不小于目标的位置",
      difficulty: "中等",
      fn: "batch_lower_bound",
      params: [["nums", "int[]"], ["queries", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums` 和一组查询值 `queries`，对每个查询 `q` 返回第一个满足 `nums[i] >= q` 的下标；不存在时返回 `-1`。按查询顺序返回所有答案。",
      constraints: ["0 <= nums.length <= 100", "1 <= queries.length <= 20", "nums 非递减", "-1000 <= nums[i], queries[j] <= 1000"],
      points: ["每个查询都做一次 `lower_bound` 二分，整体 O(q log n)。"],
      notes: ["2 的左边界是下标 1，3 的左边界是下标 3，6 没有对应位置返回 -1。", "第一个不小于 0 的是下标 0 上的 1。", "空数组对任何查询都返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const q = r.int(1, 15);
        const nums = i % 2 === 0 ? inc(r, n, -10, 10) : inc(r, n, -1000, 1000);
        const queries = [];
        for (let k = 0; k < q; k++) {
          if (n > 0 && i % 3 === 0) queries.push(r.pick(nums));
          else queries.push(r.int(-1050, 1050));
        }
        return [nums, queries];
      },
      edges: [
        [[1, 2, 2, 4, 5], [2, 3, 6]],
        [[1, 2, 3], [0]],
        [[], [1]],
        [[5], [5, 4, 6]]
      ],
      cpp: `vector<int> batch_lower_bound(vector<int>& nums, vector<int>& queries) {
    // 对每个查询单独做一次左边界二分
    vector<int> ans;
    for (int q : queries) {
        int lo = 0, hi = (int)nums.size();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] < q) lo = mid + 1;
            else hi = mid;
        }
        if (lo == (int)nums.size()) ans.push_back(-1);
        else ans.push_back(lo);
    }
    return ans;
}`,
      py: `def batch_lower_bound(nums, queries):
    # 对每个查询单独做一次左边界二分
    ans = []
    for q in queries:
        lo, hi = 0, len(nums)
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] < q:
                lo = mid + 1
            else:
                hi = mid
        if lo == len(nums):
            ans.append(-1)
        else:
            ans.append(lo)
    return ans`,
      idea: ["每个查询互相独立，直接对原数组做 `lower_bound`。", "把每次二分得到的下标（越界记 `-1`）按顺序收集就是答案。"],
      time: "O(q log n)",
      space: "O(1)",
      methodName: "多次左边界二分"
    },
    {
      id: "bd-batch-range-count",
      title: "批量查询值域区间内的个数",
      difficulty: "中等",
      fn: "batch_range_count",
      params: [["nums", "int[]"], ["queries", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums` 和一组查询 `queries`，每个 `queries[k] = [lo, hi]`（保证 `lo <= hi`）要求统计数组中有多少个元素满足 `lo <= nums[i] <= hi`。按查询顺序返回所有答案。",
      constraints: ["0 <= nums.length <= 100", "1 <= queries.length <= 12", "nums 非递减", "-1000 <= nums[i], lo, hi <= 1000", "保证每组查询里 lo <= hi"],
      points: ["每个查询的答案都是 `upper_bound(hi) - lower_bound(lo)`，两次二分解决一个查询。"],
      notes: ["[2,4] 内有 2、3、4 共 3 个，[0,2] 内有 1、2 共 2 个，[6,9] 内没有元素。", "空数组对任何区间都返回 0。", "全都是 2 时，[2,2] 和 [1,3] 的答案都是 3。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const q = r.int(1, 12);
        const nums = i % 2 === 0 ? inc(r, n, -10, 10) : inc(r, n, -50, 50);
        const queries = [];
        for (let k = 0; k < q; k++) {
          const lo = r.int(-60, 40);
          const hi = lo + r.int(0, 30);
          queries.push([lo, hi]);
        }
        return [nums, queries];
      },
      edges: [
        [[1, 2, 3, 4, 5], [[2, 4], [0, 2], [6, 9]]],
        [[], [[1, 2]]],
        [[2, 2, 2], [[2, 2], [1, 3]]],
        [[-3, -1, 0, 2], [[-3, 0], [1, 100]]]
      ],
      cpp: `vector<int> batch_range_count(vector<int>& nums, vector<vector<int>>& queries) {
    // 每个查询 = 第一个 > hi 的位置 - 第一个 >= lo 的位置
    vector<int> ans;
    for (int k = 0; k < (int)queries.size(); k++) {
        int lo = queries[k][0], hi = queries[k][1];
        int a = 0, b = (int)nums.size();
        while (a < b) {
            int mid = a + (b - a) / 2;
            if (nums[mid] < lo) a = mid + 1;
            else b = mid;
        }
        int c = 0, d = (int)nums.size();
        while (c < d) {
            int mid = c + (d - c) / 2;
            if (nums[mid] <= hi) c = mid + 1;
            else d = mid;
        }
        ans.push_back(c - a);
    }
    return ans;
}`,
      py: `def batch_range_count(nums, queries):
    # 每个查询 = 第一个 > hi 的位置 - 第一个 >= lo 的位置
    ans = []
    for lo, hi in queries:
        a, b = 0, len(nums)
        while a < b:
            mid = (a + b) // 2
            if nums[mid] < lo:
                a = mid + 1
            else:
                b = mid
        c, d = 0, len(nums)
        while c < d:
            mid = (c + d) // 2
            if nums[mid] <= hi:
                c = mid + 1
            else:
                d = mid
        ans.append(c - a)
    return ans`,
      idea: ["每个查询独立处理：区间内的元素在非递减数组里是连续的一段。", "左端是第一个 `>= lo` 的位置，右端是第一个 `> hi` 的位置，两者相减就是个数。", "每个查询 O(log n)。"],
      time: "O(q log n)",
      space: "O(1)",
      methodName: "每查询两次二分"
    },
    {
      id: "bd-single-occurrence-value",
      title: "升序数组中唯一只出现一次的值",
      difficulty: "中等",
      fn: "single_occurrence_value",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums`，其中除一个值只出现一次外，其余每个值都恰好出现两次。返回那个只出现一次的值。",
      constraints: ["1 <= nums.length <= 101", "nums.length 是奇数", "nums 非递减，恰好一个值出现一次、其余都出现两次", "-1000 <= nums[i] <= 1000"],
      points: ["在只出现一次的元素左边，成对元素的起点下标都是偶数；在它右边，成对元素的起点下标都是奇数。利用这个奇偶性做二分。"],
      notes: ["2 只出现一次，其余 1 和 3 都成对。", "1 只出现一次，后面的 2 成对。", "只有一个元素，它自然就是答案。"],
      gen: function (r, i) {
        const m = r.int(0, 20);
        const seen = new Set();
        const vals = [];
        while (vals.length < m) {
          const x = r.int(-60, 60);
          if (!seen.has(x)) {
            seen.add(x);
            vals.push(x);
          }
        }
        let single = r.int(-60, 60);
        while (seen.has(single)) single = r.int(-60, 60);
        const arr = [];
        for (let k = 0; k < vals.length; k++) {
          arr.push(vals[k]);
          arr.push(vals[k]);
        }
        arr.push(single);
        arr.sort(function (a, b) { return a - b; });
        return [arr];
      },
      edges: [
        [[1, 1, 2, 3, 3]],
        [[1, 2, 2]],
        [[5]],
        [[1, 1, 2, 2, 3, 4, 4]],
        [[-3, -3, 0, 5, 5]]
      ],
      cpp: `int single_occurrence_value(vector<int>& nums) {
    // 在唯一单个元素左边，成对元素从偶数下标开始；右边则从奇数下标开始
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (mid % 2 == 0) {
            // 偶数下标：和右边一个比，相等说明单个元素还在更右边
            if (mid + 1 < (int)nums.size() && nums[mid] == nums[mid + 1]) lo = mid + 2;
            else hi = mid;
        } else {
            // 奇数下标：和左边一个比，相等说明单个元素还在更右边
            if (nums[mid] == nums[mid - 1]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return nums[lo];
}`,
      py: `def single_occurrence_value(nums):
    # 在唯一单个元素左边，成对元素从偶数下标开始；右边则从奇数下标开始
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if mid % 2 == 0:
            # 偶数下标：和右边一个比，相等说明单个元素还在更右边
            if mid + 1 < len(nums) and nums[mid] == nums[mid + 1]:
                lo = mid + 2
            else:
                hi = mid
        else:
            # 奇数下标：和左边一个比，相等说明单个元素还在更右边
            if nums[mid] == nums[mid - 1]:
                lo = mid + 1
            else:
                hi = mid - 1
    return nums[lo]`,
      idea: ["成对出现的数字会把下标「两两配对」：在单个元素左边，配对是 `(0,1)、(2,3)…`；在它右边，配对错开成 `(1,2)、(3,4)…`。", "二分中点：偶数下标就和右邻比较，奇数下标就和左邻比较，相等说明单个元素还在右边，否则在左边（含中点）。", "O(log n) 找到唯一只出现一次的值。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "奇偶下标二分"
    },
    {
      id: "bd-first-interval-start-ge",
      title: "首个起点不小于目标值的区间下标",
      difficulty: "中等",
      fn: "first_interval_start_ge",
      params: [["intervals", "int[][]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一组**按起点升序排列、互不重叠**的闭区间 `intervals`（每个是 `[l, r]`）和一个整数 `target`，返回第一个满足 `l >= target` 的区间下标；不存在时返回 `-1`。区间列表可以为空。",
      constraints: ["0 <= intervals.length <= 30", "0 <= intervals[i][0] <= intervals[i][1] <= 1000", "区间按起点严格升序且互不重叠", "-10 <= target <= 1010"],
      points: ["区间起点随下标递增，所以可以只在「起点」这一列上做二分。"],
      notes: ["第一个起点不小于 5 的区间是 [5, 6]，下标 1。", "所有区间起点都小于 7，返回 -1。", "空列表返回 -1。"],
      gen: function (r, i) {
        const m = r.int(0, 8);
        const intervals = makeIntervals(r, m);
        return [intervals, r.int(-15, 35)];
      },
      edges: [
        [[[1, 3], [5, 6], [9, 12]], 5],
        [[[1, 3], [5, 6]], 7],
        [[], 0],
        [[[2, 4]], 2],
        [[[1, 2], [6, 6], [10, 15]], 3]
      ],
      cpp: `int first_interval_start_ge(vector<vector<int>>& intervals, int target) {
    // 区间起点按升序排列，二分第一个起点 >= target 的区间
    int lo = 0, hi = (int)intervals.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (intervals[mid][0] < target) lo = mid + 1;
        else hi = mid;
    }
    if (lo == (int)intervals.size()) return -1;
    return lo;
}`,
      py: `def first_interval_start_ge(intervals, target):
    # 区间起点按升序排列，二分第一个起点 >= target 的区间
    lo, hi = 0, len(intervals)
    while lo < hi:
        mid = (lo + hi) // 2
        if intervals[mid][0] < target:
            lo = mid + 1
        else:
            hi = mid
    if lo == len(intervals):
        return -1
    return lo`,
      idea: ["区间的起点一列是非递减的，和普通数组的左边界问题完全同构。", "对 `intervals[mid][0]` 二分，找到第一个 `>= target` 的下标即可；越界返回 `-1`。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "起点列二分"
    },
    {
      id: "bd-point-in-interval",
      title: "点落在哪个升序区间里",
      difficulty: "中等",
      fn: "point_in_interval",
      params: [["intervals", "int[][]"], ["points", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一组**按起点升序排列、互不重叠**的闭区间 `intervals`（每个是 `[l, r]`）和一组查询点 `points`，对每个点返回包含它的区间下标；没有任何区间包含它时返回 `-1`。区间端点算作包含，例如点 `5` 落在 `[5, 6]` 里。按 `points` 的顺序返回所有答案。",
      constraints: ["0 <= intervals.length <= 30", "0 <= intervals[i][0] <= intervals[i][1] <= 1000", "区间按起点严格升序且互不重叠", "1 <= points.length <= 12", "-10 <= points[j] <= 1010"],
      points: ["先二分出最后一个起点 `<= point` 的区间，再检查该点是否不超过它的右端点。"],
      notes: ["2 落在 [1, 3]（下标 0），6 落在 [5, 6]（下标 1），7 不被任何区间包含。", "空区间列表对任何点都返回 -1。", "端点 4 也算落在 [2, 4] 里。"],
      gen: function (r, i) {
        const m = r.int(0, 8);
        const intervals = makeIntervals(r, m);
        const q = r.int(1, 12);
        const points = [];
        for (let k = 0; k < q; k++) {
          if (m > 0 && i % 3 === 0) {
            const seg = intervals[r.int(0, m - 1)];
            points.push(r.int(seg[0], seg[1]));
          } else {
            points.push(r.int(-15, 35));
          }
        }
        return [intervals, points];
      },
      edges: [
        [[[1, 3], [5, 6]], [2, 6, 7]],
        [[], [1]],
        [[[2, 4]], [4]],
        [[[1, 3], [5, 6]], [3, 5]],
        [[[0, 0], [4, 9]], [0, 3, 9]]
      ],
      cpp: `vector<int> point_in_interval(vector<vector<int>>& intervals, vector<int>& points) {
    // 对每个点，先二分最后一个起点 <= point 的区间
    vector<int> ans;
    for (int p : points) {
        int lo = 0, hi = (int)intervals.size();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (intervals[mid][0] <= p) lo = mid + 1;
            else hi = mid;
        }
        int idx = lo - 1;  // 最后一个起点 <= p 的区间
        if (idx >= 0 && p <= intervals[idx][1]) ans.push_back(idx);
        else ans.push_back(-1);
    }
    return ans;
}`,
      py: `def point_in_interval(intervals, points):
    # 对每个点，先二分最后一个起点 <= point 的区间
    ans = []
    for p in points:
        lo, hi = 0, len(intervals)
        while lo < hi:
            mid = (lo + hi) // 2
            if intervals[mid][0] <= p:
                lo = mid + 1
            else:
                hi = mid
        idx = lo - 1
        if idx >= 0 and p <= intervals[idx][1]:
            ans.append(idx)
        else:
            ans.append(-1)
    return ans`,
      idea: ["区间互不重叠且按起点升序，所以一个点最多落在一个区间里，而且只可能是「最后一个起点不超过它的区间」。", "对每个点二分出这个候选区间，再检查 `point <= r` 是否成立。", "每个点 O(log n)。"],
      time: "O(q log n)",
      space: "O(1)",
      methodName: "区间起点二分"
    }
  ]
};
