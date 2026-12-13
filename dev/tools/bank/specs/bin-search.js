/* 喵站 · 题库 spec · 二分查找 25 题
 *
 * 出题口径见 dev/tools/bank/README.md。本文件覆盖：基础二分查找、左右边界、旋转有序数组、
 * 搜索插入位置、二分答案（最小可行值 / 最大可行值）、峰值元素（山脉 / 谷底）、猜数字、平方根整数部分。
 * 每题的 C++ / Python 参考解都是独立实现、同一算法口径，且不打印任何东西。
 */
module.exports = {
  topic: "二分查找",
  problems: [
    {
      id: "bs-basic-index",
      title: "有序数组查找下标",
      difficulty: "简单",
      fn: "binary_search_index",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 44,
      intro: "给定一个**严格递增**的整数数组 `nums` 和一个整数 `target`，请用二分查找返回 `target` 在数组中的下标；如果 `target` 不在数组里，返回 `-1`。",
      constraints: ["0 <= nums.length <= 200", "nums 严格递增（任意相邻元素都不相等）", "-1000 <= nums[i], target <= 1000"],
      points: ["要求 O(log n)：每次排除一半元素，不要从头扫到尾。"],
      notes: ["7 在下标 3 的位置。", "2 在下标 0 的位置。", "4 不在数组里，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const nums = strictInc(r, n, -1000, 1000);
        const target = (n > 0 && i % 2 === 0) ? r.pick(nums) : r.int(-1000, 1000);
        return [nums, target];
      },
      edges: [
        [[1, 3, 5, 7, 9], 7],
        [[2, 4, 6], 2],
        [[1, 2, 3], 4],
        [[], 5],
        [[-3, -1, 0, 2], -1],
        [[5], 5]
      ],
      cpp: `int binary_search_index(vector<int>& nums, int target) {
    // 在闭区间 [lo, hi] 上二分，每次排除一半元素
    int lo = 0;
    int hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;  // 这样写不会因 lo + hi 溢出
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
      py: `def binary_search_index(nums, target):
    # 在闭区间 [lo, hi] 上二分，每次排除一半元素
    lo = 0
    hi = len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
      idea: ["用闭区间 `[lo, hi]` 表示还可能有答案的范围。", "每次取中点比较：相等就返回下标，比目标小就把左边界推到 `mid + 1`，否则把右边界缩到 `mid - 1`。", "区间空了说明没找到，返回 `-1`。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "闭区间二分"
    },
    {
      id: "bs-lower-bound-pos",
      title: "第一个大于等于目标的下标",
      difficulty: "简单",
      fn: "lower_bound_pos",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 44,
      intro: "给定一个**非递减**整数数组 `nums`（可能含有重复元素）和一个整数 `target`，返回第一个满足 `nums[i] >= target` 的下标 `i`；如果所有元素都小于 `target`，返回 `-1`。",
      constraints: ["0 <= nums.length <= 200", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      notes: ["第一个 >= 2 的是下标 1（下标 0 上的 1 不够大）。", "所有元素都小于 4，返回 -1。", "第一个 >= -3 的是下标 1 上的 -3。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const nums = sortedWithDup(r, n, -10, 10);
        const target = r.int(-12, 12);
        return [nums, target];
      },
      edges: [
        [[1, 2, 2, 4, 5], 2],
        [[1, 2, 3], 4],
        [[-5, -3, 0], -3],
        [[], 1],
        [[2, 2, 2], 2],
        [[1, 3, 5], 0]
      ],
      cpp: `int lower_bound_pos(vector<int>& nums, int target) {
    // 在左闭右开区间 [lo, hi) 上二分，hi 初始为 n
    int lo = 0;
    int hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    // lo == n 说明没有元素 >= target
    if (lo == (int)nums.size()) return -1;
    return lo;
}`,
      py: `def lower_bound_pos(nums, target):
    # 左闭右开区间 [lo, hi)，找第一个 >= target 的位置
    lo = 0
    hi = len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    if lo == len(nums):
        return -1
    return lo`,
      idea: ["这种「第一个满足条件的位置」用左闭右开区间写最省心：`hi` 初始为 `n`。", "`nums[mid] < target` 时 `mid` 一定不是答案，`lo = mid + 1`；否则答案在 `[lo, mid]` 里，`hi = mid`。", "循环结束时 `lo` 就是第一个满足条件的位置，若等于 `n` 则返回 `-1`。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "左边界二分"
    },
    {
      id: "bs-upper-bound-pos",
      title: "最后一个小于等于目标的下标",
      difficulty: "简单",
      fn: "upper_bound_pos",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 44,
      intro: "给定一个**非递减**整数数组 `nums`（可能含有重复元素）和一个整数 `target`，返回最后一个满足 `nums[i] <= target` 的下标 `i`；如果所有元素都大于 `target`，返回 `-1`。",
      constraints: ["0 <= nums.length <= 200", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      notes: ["最后一个 <= 2 的是下标 2 上的 2。", "所有元素都大于 0，返回 -1。", "只有一个元素 1，最后一个 <= 1 的下标是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const nums = sortedWithDup(r, n, -10, 10);
        const target = r.int(-12, 12);
        return [nums, target];
      },
      edges: [
        [[1, 2, 2, 4, 5], 2],
        [[1, 2, 3], 0],
        [[1], 1],
        [[], 1],
        [[3, 3, 3], 3],
        [[1, 2], 2]
      ],
      cpp: `int upper_bound_pos(vector<int>& nums, int target) {
    // 先二分找第一个 > target 的位置，它左边一个就是最后一个 <= target 的位置
    int lo = 0;
    int hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] <= target) lo = mid + 1;
        else hi = mid;
    }
    // lo 为 0 时 lo - 1 正好是 -1，表示没有元素 <= target
    return lo - 1;
}`,
      py: `def upper_bound_pos(nums, target):
    # 先找第一个 > target 的位置，它的前一个就是答案
    lo = 0
    hi = len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] <= target:
            lo = mid + 1
        else:
            hi = mid
    return lo - 1`,
      idea: ["条件和上一题相反：这里找的是「第一个不满足 `<= target` 的位置」，也就是第一个 `> target` 的位置。", "二分结束后把它减一，就是最后一个 `<= target` 的下标。", "当所有元素都 `> target` 时 `lo` 为 0，减一刚好得到 `-1`，不用特判。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "右边界二分"
    },
    {
      id: "bs-successor-value",
      title: "严格大于目标的最小值",
      difficulty: "简单",
      fn: "successor_value",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 40,
      intro: "给定一个**严格递增**的正整数数组 `nums` 和一个整数 `target`，返回数组中**严格大于** `target` 的最小元素；如果不存在这样的元素，返回 `-1`。",
      constraints: ["0 <= nums.length <= 200", "1 <= nums[i] <= 1000", "0 <= target <= 1000"],
      notes: ["严格大于 3 的最小元素是 5。", "3 是最后一个元素，没有更大的，返回 -1。", "严格大于 0 的最小元素是 2。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const nums = strictInc(r, n, 1, 1000);
        const target = r.int(0, 1000);
        return [nums, target];
      },
      edges: [
        [[1, 3, 5, 7], 3],
        [[1, 2, 3], 3],
        [[2, 5, 9], 0],
        [[], 5],
        [[10], 9],
        [[1, 4, 6], 5]
      ],
      cpp: `int successor_value(vector<int>& nums, int target) {
    // 第一个 > target 的位置上的值就是答案
    int lo = 0;
    int hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] <= target) lo = mid + 1;
        else hi = mid;
    }
    if (lo == (int)nums.size()) return -1;
    return nums[lo];
}`,
      py: `def successor_value(nums, target):
    # 第一个 > target 的位置上的值就是答案
    lo = 0
    hi = len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] <= target:
            lo = mid + 1
        else:
            hi = mid
    if lo == len(nums):
        return -1
    return nums[lo]`,
      idea: ["答案就是「第一个大于 `target` 的位置」上的元素。", "把 `nums[mid] <= target` 的元素整段跳过，二分找到第一个满足 `nums[mid] > target` 的位置。", "位置越界说明没有答案，返回 `-1`。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "左边界二分"
    },
    {
      id: "bs-insert-position",
      title: "搜索插入位置",
      difficulty: "简单",
      fn: "search_insert",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 44,
      intro: "给定一个**非递减**整数数组 `nums` 和一个整数 `target`，返回把 `target` 插入数组后仍然保持非递减时它应该待的下标：如果数组里已有 `target`，插到它第一次出现的位置；如果所有元素都比它小，答案是 `nums.length`。",
      constraints: ["0 <= nums.length <= 200", "nums 非递减", "-1000 <= nums[i], target <= 1000"],
      notes: ["5 已经在下标 2，插到它第一次出现的位置，答案是 2。", "2 应该插在 1 和 3 之间，下标 1。", "7 比所有元素都大，插在末尾，下标 4。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const nums = sortedWithDup(r, n, -1000, 1000);
        const target = r.int(-1000, 1000);
        return [nums, target];
      },
      edges: [
        [[1, 3, 5, 6], 5],
        [[1, 3, 5, 6], 2],
        [[1, 3, 5, 6], 7],
        [[], 0],
        [[1], 0],
        [[1, 2, 3], 0]
      ],
      cpp: `int search_insert(vector<int>& nums, int target) {
    // 插入位置就是第一个 >= target 的下标，可以是 nums.size()
    int lo = 0;
    int hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}`,
      py: `def search_insert(nums, target):
    # 插入位置就是第一个 >= target 的下标，可以是 len(nums)
    lo = 0
    hi = len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
      idea: ["插入位置恰好等于「第一个大于等于 `target` 的下标」，恰好是左边界二分。", "和查找左边界不同的是：找不到时答案是 `nums.length`，所以直接返回 `lo`，不用返回 `-1`。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "左边界二分"
    },
    {
      id: "bs-count-occurrence",
      title: "统计有序数组中目标出现次数",
      difficulty: "中等",
      fn: "count_target_occurrence",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 44,
      intro: "给定一个**非递减**整数数组 `nums`（可能含有重复元素）和一个整数 `target`，返回 `target` 在数组中出现的次数。请把时间复杂度控制在 `O(log n)`：分别二分出第一个和最后一个 `target` 的位置再相减。",
      constraints: ["0 <= nums.length <= 200", "nums 非递减", "-100 <= nums[i], target <= 100"],
      points: ["不要用一层 `for` 循环数个数，那样是 O(n)；题目要的是两次二分。"],
      notes: ["三个 2，答案是 3。", "4 不在数组里，答案是 0。", "三个 5，答案是 3。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const nums = sortedWithDup(r, n, -10, 10);
        const target = r.int(-10, 10);
        return [nums, target];
      },
      edges: [
        [[1, 2, 2, 2, 3], 2],
        [[1, 2, 3], 4],
        [[5, 5, 5], 5],
        [[], 1],
        [[1, 1, 2, 2, 2], 1],
        [[-2, -2, 0], 0]
      ],
      cpp: `int count_target_occurrence(vector<int>& nums, int target) {
    // 第一个 >= target 的位置
    int lo = 0;
    int hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid;
    }
    int left = lo;
    // 第一个 > target 的位置
    lo = 0;
    hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] <= target) lo = mid + 1;
        else hi = mid;
    }
    // 两个位置之间就是所有 target，区间为空时结果自然是 0
    return lo - left;
}`,
      py: `def count_target_occurrence(nums, target):
    # 第一个 >= target 的位置
    lo = 0
    hi = len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    left = lo
    # 第一个 > target 的位置
    lo = 0
    hi = len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] <= target:
            lo = mid + 1
        else:
            hi = mid
    return lo - left`,
      idea: ["先二分出第一个 `>= target` 的位置 `left`。", "再二分出第一个 `> target` 的位置，也就是 `target` 区间右边的第一个位置。", "两者相减就是 `target` 的个数；`target` 不存在时两个位置相同，相减为 0。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "两次二分"
    },
    {
      id: "bs-first-missing-positive",
      title: "有序数组中第一个缺失的正整数",
      difficulty: "中等",
      fn: "first_missing_positive",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个由**正整数**组成且**严格递增**的数组 `nums`，从 `1` 开始数，返回第一个没有出现在数组里的正整数。空数组的第一个缺失正整数是 `1`。",
      constraints: ["0 <= nums.length <= 200", "1 <= nums[i] <= 1000", "nums 严格递增"],
      notes: ["1、2、3 都在，4 缺失，答案是 4。", "1 就缺失，答案是 1。", "1、2、3 齐全，答案是 4。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const nums = strictInc(r, n, 1, 1000);
        return [nums];
      },
      edges: [
        [[1, 2, 3, 5]],
        [[2, 3, 4]],
        [[1, 2, 3]],
        [[]],
        [[1]],
        [[5]]
      ],
      cpp: `int first_missing_positive(vector<int>& nums) {
    // 正整数严格递增时 nums[i] >= i + 1 恒成立；
    // nums[i] == i + 1 说明 1..i+1 全都在，可以从这里往右找
    int lo = 0;
    int hi = (int)nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == mid + 1) lo = mid + 1;
        else hi = mid;
    }
    // 第一个对不上的位置，它的「理论值」就是缺失的正整数
    return lo + 1;
}`,
      py: `def first_missing_positive(nums):
    # 正整数严格递增时 nums[i] >= i + 1 恒成立；
    # nums[i] == i + 1 说明 1..i+1 全都在，可以从这里往右找
    lo = 0
    hi = len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] == mid + 1:
            lo = mid + 1
        else:
            hi = mid
    return lo + 1`,
      idea: ["因为数组是正整数且严格递增，第 `i` 个元素的最小可能就是 `i + 1`。", "如果 `nums[mid] == mid + 1`，说明从 1 到 `mid + 1` 一个不缺，答案在右边；否则答案在左边。", "二分结束的 `lo` 是第一个「对不上理论值」的位置，缺失的数就是 `lo + 1`。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "利用下标二分"
    },
    {
      id: "bs-two-sum-indices",
      title: "有序数组两数之和的下标",
      difficulty: "中等",
      fn: "two_sum_indices",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int[]",
      cases: 44,
      intro: "给定一个**非递减**整数数组 `nums` 和一个整数 `target`，已知至少存在一对下标 `i < j` 使 `nums[i] + nums[j] == target`。返回所有满足条件的下标对中**字典序最小**的一对 `[i, j]`：先让 `i` 尽量小，`i` 相同时让 `j` 尽量小。",
      constraints: ["2 <= nums.length <= 200", "nums 非递减", "-10^6 <= nums[i], target <= 10^6"],
      points: ["固定左下标 `i`，再在它右边二分查找 `target - nums[i]`，整体 O(n log n)。"],
      notes: ["4 + 5 = 9，下标是 3 和 4。", "2 + 7 = 9，下标是 0 和 2。", "1 + 1 = 2，下标是 0 和 1（`i` 要尽量小）。"],
      gen: function (r, i) {
        const n = r.int(2, 200);
        const nums = sortedWithDup(r, n, -1000, 1000);
        const a = r.int(0, n - 2);
        const b = r.int(a + 1, n - 1);
        const target = nums[a] + nums[b];
        return [nums, target];
      },
      edges: [
        [[1, 2, 3, 4, 5], 9],
        [[2, 5, 7, 11], 9],
        [[1, 1, 2], 2],
        [[1, 4, 9], 13],
        [[-3, 1, 4], 1],
        [[0, 0], 0]
      ],
      cpp: `vector<int> two_sum_indices(vector<int>& nums, int target) {
    int n = (int)nums.size();
    // 固定左下标 i，在 i + 1 之后二分查找需要的数
    for (int i = 0; i < n; i++) {
        int need = target - nums[i];
        int lo = i + 1;
        int hi = n - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == need) {
                vector<int> ans;
                ans.push_back(i);
                ans.push_back(mid);
                return ans;
            }
            if (nums[mid] < need) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    // 题目保证有解，这里只是兜底
    vector<int> none;
    none.push_back(-1);
    none.push_back(-1);
    return none;
}`,
      py: `def two_sum_indices(nums, target):
    # 固定左下标 i，在 i + 1 之后二分查找需要的数
    n = len(nums)
    for i in range(n):
        need = target - nums[i]
        lo, hi = i + 1, n - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            if nums[mid] == need:
                return [i, mid]
            if nums[mid] < need:
                lo = mid + 1
            else:
                hi = mid - 1
    return [-1, -1]`,
      idea: ["外层的 `i` 从 0 开始递增，能保证返回的 `i` 是字典序最小的。", "固定 `i` 后，需要在 `i+1` 到末尾里找 `target - nums[i]`，因为数组有序，用二分即可。", "二分找的是第一个等于需要的数的位置，所以同 `i` 时 `j` 也是最小的。"],
      time: "O(n log n)",
      space: "O(1)",
      methodName: "固定左端 + 二分"
    },
    {
      id: "bs-rotated-find-min",
      title: "旋转有序数组的最小值",
      difficulty: "中等",
      fn: "find_min_rotated",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 44,
      intro: "把一个**严格递增**的整数数组在某个位置旋转（例如 `[1,2,3,4,5]` 旋转后可能是 `[3,4,5,1,2]`），得到一个旋转后的数组 `nums`（也可能没有旋转）。返回其中的最小值。",
      constraints: ["1 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "nums 由严格递增数组旋转得到"],
      notes: ["数组是 [4,5,6] 后面接 [1,2,3]，最小值是 1。", "没有旋转，最小值是 1。", "[3,1,2] 的最小值是 1。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const a = strictInc(r, n, -1000, 1000);
        if (n <= 1) return [a];
        const k = r.int(0, n - 1);
        return [rotateLeft(a, k)];
      },
      edges: [
        [[4, 5, 6, 1, 2, 3]],
        [[1, 2, 3, 4]],
        [[3, 1, 2]],
        [[5]],
        [[2, 3, 4, 5, 1]],
        [[2, 1]]
      ],
      cpp: `int find_min_rotated(vector<int>& nums) {
    // 把 nums[mid] 和右端点比较：比右端点大说明最小值在右半段，否则在左半段（含 mid）
    int lo = 0;
    int hi = (int)nums.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    return nums[lo];
}`,
      py: `def find_min_rotated(nums):
    # 把 nums[mid] 和右端点比较：比右端点大说明最小值在右半段，否则在左半段（含 mid）
    lo = 0
    hi = len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return nums[lo]`,
      idea: ["旋转后数组被分成两段递增区间，最小值就是两段的交界。", "用 `nums[mid]` 和 `nums[hi]` 比较：`nums[mid] > nums[hi]` 说明交界在右边，`lo = mid + 1`；否则 `hi = mid`。", "区间缩到只剩一个元素时，它就是最小值。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "与右端点比较"
    },
    {
      id: "bs-rotated-find-max",
      title: "旋转有序数组的最大值",
      difficulty: "中等",
      fn: "find_max_rotated",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 44,
      intro: "把一个**严格递增**的整数数组在某个位置旋转后得到数组 `nums`（也可能没有旋转）。返回其中的最大值。",
      constraints: ["1 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "nums 由严格递增数组旋转得到"],
      notes: ["[4,5,6] 接 [1,2,3]，最大值是 6。", "没有旋转，最后一个元素 3 就是最大值。", "[2,1] 的最大值是 2。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const a = strictInc(r, n, -1000, 1000);
        if (n <= 1) return [a];
        const k = r.int(0, n - 1);
        return [rotateLeft(a, k)];
      },
      edges: [
        [[4, 5, 6, 1, 2, 3]],
        [[1, 2, 3]],
        [[2, 1]],
        [[5]],
        [[1, 2, 3, 4, 5]],
        [[3, 4, 5, 1, 2]]
      ],
      cpp: `int find_max_rotated(vector<int>& nums) {
    // 先二分找到最小值的下标，循环意义上它前一个元素就是最大值
    int n = (int)nums.size();
    int lo = 0;
    int hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    int idx = (lo - 1 + n) % n;
    return nums[idx];
}`,
      py: `def find_max_rotated(nums):
    # 先二分找到最小值的下标，循环意义上它前一个元素就是最大值
    n = len(nums)
    lo = 0
    hi = n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    idx = (lo - 1 + n) % n
    return nums[idx]`,
      idea: ["旋转数组里最大值紧挨在最小值前面。", "先沿用上题的方法二分出最小值的下标。", "把它减一（循环到末尾就 `% n`）就是最大值的下标。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "先找最小值"
    },
    {
      id: "bs-rotated-search",
      title: "旋转有序数组中查找目标下标",
      difficulty: "中等",
      fn: "search_rotated",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 44,
      intro: "给定一个由**严格递增**数组旋转得到的数组 `nums`（元素互不相同）和一个整数 `target`，返回 `target` 在数组中的下标；如果不存在，返回 `-1`。",
      constraints: ["1 <= nums.length <= 200", "-1000 <= nums[i], target <= 1000", "nums 中的元素互不相同"],
      points: ["每次二分时，`[lo, mid]` 和 `[mid, hi]` 里至少有一段是完全有序的，先判断哪一段有序。"],
      notes: ["1 在下标 3。", "4 在下标 0。", "5 不在数组里，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const a = strictInc(r, n, -1000, 1000);
        const rot = n <= 1 ? a : rotateLeft(a, r.int(0, n - 1));
        let target;
        if (n > 0 && i % 2 === 0) target = r.pick(a);
        else target = r.int(-1000, 1000);
        return [rot, target];
      },
      edges: [
        [[4, 5, 6, 1, 2, 3], 1],
        [[4, 5, 6, 1, 2, 3], 4],
        [[1, 2, 3], 5],
        [[5], 5],
        [[3, 1], 1],
        [[6, 7, 1, 2, 3, 4, 5], 4]
      ],
      cpp: `int search_rotated(vector<int>& nums, int target) {
    // 每次二分，[lo, mid] 与 [mid, hi] 中至少有一段是有序的
    int lo = 0;
    int hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[lo] <= nums[mid]) {
            // 左半段有序，看 target 是否落在左半段的值域里
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            // 右半段有序，看 target 是否落在右半段的值域里
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}`,
      py: `def search_rotated(nums, target):
    # 每次二分，[lo, mid] 与 [mid, hi] 中至少有一段是有序的
    lo = 0
    hi = len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            # 左半段有序，看 target 是否落在左半段的值域里
            if nums[lo] <= target and target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            # 右半段有序，看 target 是否落在右半段的值域里
            if nums[mid] < target and target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1`,
      idea: ["旋转数组虽然整体无序，但二分出的两半里总有一半是严格递增的。", "若 `nums[lo] <= nums[mid]`，则左半段有序：`target` 落在 `[nums[lo], nums[mid])` 就进左半段，否则进右半段。", "否则右半段有序，用对称的方式判断；都没找到就返回 `-1`。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "判断有序半段"
    },
    {
      id: "bs-rotated-contains",
      title: "旋转有序数组的存在性判断",
      difficulty: "中等",
      fn: "rotated_contains",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "bool",
      cases: 44,
      intro: "给定一个由**非递减**数组旋转得到的数组 `nums`（元素可能有重复）和一个整数 `target`，判断 `target` 是否出现在数组中。",
      constraints: ["1 <= nums.length <= 200", "-100 <= nums[i], target <= 100", "nums 由非递减数组旋转得到"],
      points: ["有重复元素时，`nums[lo] == nums[mid] == nums[hi]` 无法判断哪半段有序，只能把两端各缩一格。"],
      notes: ["2 在数组里，返回 true。", "1 不在数组里，返回 false。", "1 在数组里，返回 true。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const a = sortedWithDup(r, n, -5, 5);
        const rot = rotateLeft(a, r.int(0, n - 1));
        let target;
        if (i % 2 === 0) target = r.pick(a);
        else target = r.int(-6, 6);
        return [rot, target];
      },
      edges: [
        [[2, 2, 3, 4, 4, 1, 2], 2],
        [[3, 3, 4, 4], 1],
        [[1, 1, 1], 1],
        [[1, 3], 3],
        [[2, 3, 1], 1],
        [[1, 2, 2, 3], 4]
      ],
      cpp: `bool rotated_contains(vector<int>& nums, int target) {
    // 有重复元素时，两端和中点都相等就无法判断哪半段有序，只能两端各缩一格
    int lo = 0;
    int hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return true;
        if (nums[lo] == nums[mid] && nums[mid] == nums[hi]) {
            lo++;
            hi--;
        } else if (nums[lo] <= nums[mid]) {
            // 左半段有序
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            // 右半段有序
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return false;
}`,
      py: `def rotated_contains(nums, target):
    # 有重复元素时，两端和中点都相等就无法判断哪半段有序，只能两端各缩一格
    lo = 0
    hi = len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return True
        if nums[lo] == nums[mid] and nums[mid] == nums[hi]:
            lo += 1
            hi -= 1
        elif nums[lo] <= nums[mid]:
            # 左半段有序
            if nums[lo] <= target and target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            # 右半段有序
            if nums[mid] < target and target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return False`,
      idea: ["思路和上一题一样：每次判断哪一半有序，再决定往哪边走。", "但因为允许重复，可能出现 `nums[lo] == nums[mid] == nums[hi]`，此时无法区分，只能把 `lo` 加一、`hi` 减一。", "区间缩空还没命中就说明不存在。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "允许重复的旋转二分"
    },
    {
      id: "bs-peak-index",
      title: "山脉数组的峰顶下标",
      difficulty: "简单",
      fn: "peak_index",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个**山脉数组** `nums`：它先严格递增、到达峰顶后再严格递减，长度至少为 `3`。返回峰顶元素的下标。",
      constraints: ["3 <= nums.length <= 200", "-2000 <= nums[i] <= 2000", "nums 先严格递增后严格递减"],
      notes: ["1、2、3 递增后下降，峰顶下标是 2。", "[1,2,1] 的峰顶下标是 1。", "[1,3,2] 的峰顶下标是 1。"],
      gen: function (r, i) {
        const n = r.int(3, 200);
        const p = r.int(1, n - 2);
        const a = [];
        let cur = r.int(300, 600);
        for (let k = 0; k < p; k++) { a.push(cur); cur += r.int(1, 3); }
        a.push(cur);
        let down = cur;
        for (let k = p + 1; k < n; k++) { down -= r.int(1, 3); a.push(down); }
        return [a];
      },
      edges: [
        [[1, 2, 3, 1]],
        [[1, 2, 1]],
        [[1, 3, 2]],
        [[1, 2, 5, 4, 3]],
        [[0, 10, 5, 2]],
        [[1, 2, 3, 4, 5, 2]]
      ],
      cpp: `int peak_index(vector<int>& nums) {
    // 比较 nums[mid] 和 nums[mid + 1]：还在上坡就往右走，已经下坡就往左走
    int lo = 0;
    int hi = (int)nums.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < nums[mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}`,
      py: `def peak_index(nums):
    # 比较 nums[mid] 和 nums[mid + 1]：还在上坡就往右走，已经下坡就往左走
    lo = 0
    hi = len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < nums[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
      idea: ["山脉数组里，峰顶左边一定「往上走」，峰顶右边一定「往下走」。", "比较 `nums[mid]` 和 `nums[mid + 1]`：上升说明峰顶在右边，下降说明峰顶在 `mid` 或左边。", "区间缩到一个点时它就是峰顶。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "比较相邻元素"
    },
    {
      id: "bs-valley-index",
      title: "谷底数组的谷底下标",
      difficulty: "中等",
      fn: "valley_index",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个**谷底数组** `nums`：它先严格递减、到达谷底后再严格递增（严格递减段或严格递增段允许为空），长度至少为 `3`。返回谷底元素的下标。",
      constraints: ["3 <= nums.length <= 200", "-2000 <= nums[i] <= 2000", "nums 先严格递减后严格递增"],
      notes: ["3、2、1 递减后上升，谷底下标是 2。", "[2,1,2] 的谷底下标是 1。", "[1,2,3] 只递增，谷底在最左边，下标是 0。"],
      gen: function (r, i) {
        const n = r.int(3, 200);
        const p = r.int(0, n - 1);
        const a = [];
        let cur = r.int(-150, 150) + p * 2;
        for (let k = 0; k < p; k++) { a.push(cur); cur -= r.int(1, 3); }
        a.push(cur);
        let up = cur;
        for (let k = p + 1; k < n; k++) { up += r.int(1, 3); a.push(up); }
        return [a];
      },
      edges: [
        [[3, 2, 1, 2]],
        [[2, 1, 2]],
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[5, 4, 3, 4, 5]],
        [[2, 1, 3, 4]]
      ],
      cpp: `int valley_index(vector<int>& nums) {
    // 比较 nums[mid] 和 nums[mid + 1]：还在下坡就往右走，已经上坡就往左走
    int lo = 0;
    int hi = (int)nums.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}`,
      py: `def valley_index(nums):
    # 比较 nums[mid] 和 nums[mid + 1]：还在下坡就往右走，已经上坡就往左走
    lo = 0
    hi = len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
      idea: ["和找峰顶完全对称：谷底左边一直下降，右边一直上升。", "`nums[mid] > nums[mid + 1]` 说明还在下坡，谷底在右边；否则谷底在 `mid` 或左边。", "单调的情况也能正确落到端点。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "比较相邻元素"
    },
    {
      id: "bs-guess-steps",
      title: "猜数字需要猜几次",
      difficulty: "简单",
      fn: "guess_steps",
      params: [["n", "int"], ["target", "int"]],
      ret: "int",
      cases: 44,
      intro: "从 `1` 到 `n` 中藏了一个数 `target`。猜的规则固定：一开始 `lo = 1`、`hi = n`，每次取 `mid = (lo + hi) / 2`（向下取整）去猜；猜小了令 `lo = mid + 1`，猜大了令 `hi = mid - 1`，猜中立刻停下。返回猜到 `target` 一共猜了多少次。",
      constraints: ["1 <= target <= n <= 200"],
      notes: ["依次猜 5、8、6，共 3 次。", "只有一个数 1，一次猜中。", "依次猜 5、2、1，共 3 次。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const target = r.int(1, n);
        return [n, target];
      },
      edges: [
        [10, 6],
        [1, 1],
        [10, 1],
        [2, 2],
        [7, 4],
        [100, 100]
      ],
      cpp: `int guess_steps(int n, int target) {
    // 按题目规定的二分规则模拟，猜中时返回已经猜的次数
    int lo = 1;
    int hi = n;
    int cnt = 0;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        cnt++;
        if (mid == target) return cnt;
        if (mid < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return cnt;
}`,
      py: `def guess_steps(n, target):
    # 按题目规定的二分规则模拟，猜中时返回已经猜的次数
    lo = 1
    hi = n
    cnt = 0
    while lo <= hi:
        mid = (lo + hi) // 2
        cnt += 1
        if mid == target:
            return cnt
        if mid < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return cnt`,
      idea: ["这题不需要优化，照着题目规定的规则模拟就行。", "每次都取中点 `mid`，计数器加一；等于 `target` 就立刻返回计数。", "`mid` 比目标小就往右半段找，否则往左半段找。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "模拟二分过程"
    },
    {
      id: "bs-int-sqrt",
      title: "平方根的整数部分",
      difficulty: "中等",
      fn: "int_sqrt",
      params: [["x", "int"]],
      ret: "int",
      cases: 44,
      intro: "给定一个非负整数 `x`，返回它的平方根的**整数部分**，也就是满足 `k * k <= x` 的最大非负整数 `k`。不要使用开平方库函数。",
      constraints: ["0 <= x <= 2147483647"],
      points: ["`mid * mid` 可能超出 `int` 范围，C++ 里请用 `long long` 计算。"],
      notes: ["2 * 2 = 4 <= 8，3 * 3 = 9 > 8，所以答案是 2。", "0 的平方根整数部分是 0。", "1 的平方根整数部分是 1。"],
      gen: function (r, i) {
        const mode = i % 3;
        if (mode === 0) return [r.int(0, 100)];
        if (mode === 1) return [r.int(0, 2147483647)];
        const k = r.int(0, 46340);
        return [k * k];
      },
      edges: [
        [8],
        [0],
        [1],
        [16],
        [2147483647],
        [15]
      ],
      cpp: `int int_sqrt(int x) {
    // 在 [0, x] 上二分，找满足 mid * mid <= x 的最大 mid
    long long lo = 0;
    long long hi = x;
    long long ans = 0;
    while (lo <= hi) {
        long long mid = lo + (hi - lo) / 2;
        if (mid * mid <= x) {
            ans = mid;      // mid 可行，先记下来再往右试
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    return (int)ans;
}`,
      py: `def int_sqrt(x):
    # 在 [0, x] 上二分，找满足 mid * mid <= x 的最大 mid
    lo = 0
    hi = x
    ans = 0
    while lo <= hi:
        mid = (lo + hi) // 2
        if mid * mid <= x:
            ans = mid   # mid 可行，先记下来再往右试
            lo = mid + 1
        else:
            hi = mid - 1
    return ans`,
      idea: ["答案 `k` 满足单调性：`k` 可行时比它小的都可行，不可行时比它大的都不可行，所以能二分。", "在 `[0, x]` 上二分，每次判断 `mid * mid <= x`：可行就记录 `mid` 并往右试，否则往左缩。", "C++ 里 `mid * mid` 要用 `long long`，否则 x 接近 2^31 时会溢出。"],
      time: "O(log x)",
      space: "O(1)",
      methodName: "二分答案"
    },
    {
      id: "bs-perfect-square",
      title: "二分判断完全平方数",
      difficulty: "简单",
      fn: "is_perfect_square",
      params: [["x", "int"]],
      ret: "bool",
      cases: 44,
      intro: "给定一个非负整数 `x`，判断它是不是**完全平方数**，即是否存在整数 `k` 使 `k * k == x`。不要使用开平方库函数。",
      constraints: ["0 <= x <= 2147483647"],
      points: ["`0` 是完全平方数（`0 * 0 = 0`）。"],
      notes: ["4 * 4 = 16，是完全平方数。", "15 不是完全平方数。", "1 是完全平方数。"],
      gen: function (r, i) {
        if (i % 2 === 0) {
          const k = r.int(0, 46340);
          return [k * k];
        }
        return [r.int(0, 2147483647)];
      },
      edges: [
        [16],
        [15],
        [1],
        [0],
        [2147483647],
        [2147395600]
      ],
      cpp: `bool is_perfect_square(int x) {
    // 在 [0, x] 上二分整数平方根，看能不能正好相等
    long long lo = 0;
    long long hi = x;
    while (lo <= hi) {
        long long mid = lo + (hi - lo) / 2;
        long long sq = mid * mid;
        if (sq == x) return true;
        if (sq < x) lo = mid + 1;
        else hi = mid - 1;
    }
    return false;
}`,
      py: `def is_perfect_square(x):
    # 在 [0, x] 上二分整数平方根，看能不能正好相等
    lo = 0
    hi = x
    while lo <= hi:
        mid = (lo + hi) // 2
        sq = mid * mid
        if sq == x:
            return True
        if sq < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return False`,
      idea: ["完全平方数等价于「整数平方根 `k` 满足 `k * k == x`」。", "用二分找整数平方根，中途发现 `mid * mid == x` 就立刻返回 `true`。", "二分结束都没命中就是 `false`。"],
      time: "O(log x)",
      space: "O(1)",
      methodName: "二分整数平方根"
    },
    {
      id: "bs-min-eating-speed",
      title: "香蕉最小进食速度",
      difficulty: "中等",
      fn: "min_eating_speed",
      params: [["piles", "int[]"], ["h", "int"]],
      ret: "int",
      cases: 44,
      intro: "有 `n` 堆香蕉，第 `i` 堆有 `piles[i]` 根。你每小时选定一个速度 `k`（单位：根/小时），每小时只会吃**同一堆**里的香蕉：这一堆不足 `k` 根就吃完，剩下时间不会去吃别的堆。返回能在 `h` 小时内吃完所有香蕉的**最小速度** `k`；如果 `h` 小于堆数（每堆至少要花 1 小时），返回 `-1`。",
      constraints: ["1 <= piles.length <= 200", "1 <= piles[i] <= 1000", "1 <= h <= 1000"],
      points: ["速度越大用时越少，可行性单调，所以可以二分速度。"],
      notes: ["速度 4 时四堆分别要 1、2、2、3 小时，共 8 小时。", "只有 5 小时、每堆至少 1 小时，所以必须一次吃完一堆，速度取最大值 30。", "3 堆却只有 2 小时，怎么都吃不完，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const piles = r.arr(n, 1, 1000);
        let h;
        if (i % 5 === 0 && n > 1) h = r.int(1, n - 1);
        else h = r.int(n, Math.min(1000, n + 400));
        return [piles, h];
      },
      edges: [
        [[3, 6, 7, 11], 8],
        [[30, 11, 23, 4, 20], 5],
        [[1, 1, 1], 2],
        [[1], 1],
        [[5], 10],
        [[2, 2], 3]
      ],
      cpp: `int min_eating_speed(vector<int>& piles, int h) {
    int n = (int)piles.size();
    if (h < n) return -1;   // 每堆至少 1 小时，堆数都吃不完
    long long lo = 1;
    long long hi = 0;
    for (int x : piles) if (x > hi) hi = x;
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        long long hours = 0;
        for (int x : piles) hours += (x + mid - 1) / mid;  // 上取整
        if (hours <= h) hi = mid;         // mid 够快，试试更慢的
        else lo = mid + 1;                // mid 太慢，只能更快
    }
    return (int)lo;
}`,
      py: `def min_eating_speed(piles, h):
    n = len(piles)
    if h < n:
        return -1   # 每堆至少 1 小时，堆数都吃不完
    lo = 1
    hi = max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        hours = 0
        for x in piles:
            hours += (x + mid - 1) // mid   # 上取整
        if hours <= h:
            hi = mid      # mid 够快，试试更慢的
        else:
            lo = mid + 1  # mid 太慢，只能更快
    return lo`,
      idea: ["速度 `k` 越大总用时越少，所以「能否在 h 小时内吃完」关于 `k` 单调，可以二分答案。", "速度范围是 `[1, 最大堆]`：最大堆的速度下一小时吃完一堆，一定最快。", "`check(k)` 把每堆按上取整累加用时 `(x + k - 1) / k`，总用时不超过 `h` 就说明 `k` 可行。"],
      time: "O(n log max(piles))",
      space: "O(1)",
      methodName: "二分答案"
    },
    {
      id: "bs-ship-capacity",
      title: "运货船的最小载重",
      difficulty: "中等",
      fn: "ship_within_days",
      params: [["weights", "int[]"], ["days", "int"]],
      ret: "int",
      cases: 44,
      intro: "第 `i` 件货物重 `weights[i]`，船需要按顺序装货：每天装的货物总重量不能超过船的载重 `cap`，装不下就留到第二天，且不能拆开一件货物。返回能在 `days` 天内运完所有货物的**最小载重** `cap`。",
      constraints: ["1 <= weights.length <= 200", "1 <= weights[i] <= 500", "1 <= days <= weights.length"],
      notes: ["载重 15 时 5 天运完，载重再小就要 6 天，所以答案是 15。", "载重 6 时三天分别运 [3,2]、[2,4]、[1,4]，答案是 6。", "只有 1 天，只能一次运完，载重等于总重 6。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const weights = r.arr(n, 1, 500);
        const days = r.int(1, n);
        return [weights, days];
      },
      edges: [
        [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5],
        [[3, 2, 2, 4, 1, 4], 3],
        [[1, 2, 3], 1],
        [[5], 1],
        [[1, 1, 1], 3],
        [[2, 3, 1], 2]
      ],
      cpp: `int ship_within_days(vector<int>& weights, int days) {
    // 载重下界是单件最大重量，上界是一次全运走的总重
    long long lo = 0;
    long long hi = 0;
    for (int x : weights) {
        hi += x;
        if (x > lo) lo = x;
    }
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        int cnt = 1;
        long long cur = 0;
        for (int x : weights) {
            if (cur + x > mid) { cnt++; cur = x; }
            else cur += x;
        }
        if (cnt <= days) hi = mid;        // mid 够用，试试更小的
        else lo = mid + 1;                // 天数超了，载重必须更大
    }
    return (int)lo;
}`,
      py: `def ship_within_days(weights, days):
    # 载重下界是单件最大重量，上界是一次全运走的总重
    lo = max(weights)
    hi = sum(weights)
    while lo < hi:
        mid = (lo + hi) // 2
        cnt = 1
        cur = 0
        for x in weights:
            if cur + x > mid:
                cnt += 1
                cur = x
            else:
                cur += x
        if cnt <= days:
            hi = mid          # mid 够用，试试更小的
        else:
            lo = mid + 1      # 天数超了，载重必须更大
    return lo`,
      idea: ["载重越大需要的天数越少，可行性单调，二分载重即可。", "下界取最重的那件货（不然装不下），上界取总重量（一天全运完）。", "`check(cap)` 按顺序贪心装箱统计所需天数，天数不超过 `days` 就说明载重可行。"],
      time: "O(n log sum(weights))",
      space: "O(1)",
      methodName: "二分答案"
    },
    {
      id: "bs-split-largest-sum",
      title: "分割数组的最小最大和",
      difficulty: "困难",
      fn: "split_array_min_largest_sum",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 44,
      intro: "给定一个**非负**整数数组 `nums` 和一个整数 `k`，把数组**连续地**分割成 `k` 段非空子数组。返回所有分法里「最大段和」的**最小值**。",
      constraints: ["1 <= nums.length <= 200", "0 <= nums[i] <= 1000", "1 <= k <= nums.length"],
      points: ["答案的范围是 `[单个元素最大值, 数组总和]`，在这个范围上二分，再用贪心判断能不能切成不超过 `k` 段。"],
      notes: ["切成 [7,2,5] 和 [10,8]，最大段和是 18，这是最优的。", "切成 [1,2,3] 和 [4,5]，最大段和是 9。", "必须切成 3 段，每段一个元素，最大段和就是 4。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const nums = r.arr(n, 0, 1000);
        const k = r.int(1, n);
        return [nums, k];
      },
      edges: [
        [[7, 2, 5, 10, 8], 2],
        [[1, 2, 3, 4, 5], 2],
        [[1, 4, 4], 3],
        [[1], 1],
        [[0, 0, 0], 2],
        [[10, 20, 30], 1]
      ],
      cpp: `int split_array_min_largest_sum(vector<int>& nums, int k) {
    // 答案范围：[单个元素最大值, 数组总和]
    long long lo = 0;
    long long hi = 0;
    for (int x : nums) {
        hi += x;
        if (x > lo) lo = x;
    }
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        int cnt = 1;
        long long cur = 0;
        for (int x : nums) {
            if (cur + x > mid) { cnt++; cur = x; }
            else cur += x;
        }
        if (cnt <= k) hi = mid;    // 能切成不超过 k 段，说明答案可以更小
        else lo = mid + 1;         // 段数太多，答案必须更大
    }
    return (int)lo;
}`,
      py: `def split_array_min_largest_sum(nums, k):
    # 答案范围：[单个元素最大值, 数组总和]
    lo = max(nums)
    hi = sum(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        cnt = 1
        cur = 0
        for x in nums:
            if cur + x > mid:
                cnt += 1
                cur = x
            else:
                cur += x
        if cnt <= k:
            hi = mid        # 能切成不超过 k 段，说明答案可以更小
        else:
            lo = mid + 1    # 段数太多，答案必须更大
    return lo`,
      idea: ["设答案为 `M`，那么 `M` 越大越容易在不超过 `k` 段内切完，可行性单调。", "在 `[单个元素最大值, 数组总和]` 上二分 `M`。", "`check(M)` 用贪心：从左往右尽量往当前段里塞，超过 `M` 就开新段，最后统计段数是否 `<= k`。"],
      time: "O(n log sum(nums))",
      space: "O(1)",
      methodName: "二分答案 + 贪心"
    },
    {
      id: "bs-bouquet-days",
      title: "制作花束的最少天数",
      difficulty: "困难",
      fn: "min_days_bouquets",
      params: [["bloom_day", "int[]"], ["m", "int"], ["k", "int"]],
      ret: "int",
      cases: 44,
      intro: "花园里有 `n` 朵花，第 `i` 朵会在第 `bloom_day[i]` 天开放。你需要制作 `m` 束花，每束必须由 `k` 朵**相邻**且都已开放的花组成，每朵花只能用一次。返回能做完 `m` 束花的最早天数；如果无论如何都做不完，返回 `-1`。",
      constraints: ["1 <= bloom_day.length <= 200", "1 <= bloom_day[i] <= 1000", "1 <= m <= 100", "1 <= k <= bloom_day.length"],
      notes: ["第 3 天开放下标 0、2、4 三朵花；k = 1，共 3 束，正好 3 束。", "每束要 2 朵相邻的花，最多只有 3 朵花，不可能做出 3 束，返回 -1。", "第 12 天全部开放，前 6 朵连续，能凑出 2 束每束 3 朵。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const bloomDay = r.arr(n, 1, 1000);
        const k = r.int(1, n);
        const cap = Math.floor(n / k);
        let m;
        if (i % 5 === 0) m = cap + 1 + r.int(0, 20);   // 一定做不完
        else m = r.int(1, Math.max(1, Math.min(cap, 100)));
        return [bloomDay, m, k];
      },
      edges: [
        [[1, 10, 3, 10, 2], 3, 1],
        [[1, 10, 3, 10, 2], 3, 2],
        [[7, 7, 7, 7, 12, 7, 7], 2, 3],
        [[1, 10, 3, 10, 2], 2, 1],
        [[5], 1, 1],
        [[1, 2, 3], 4, 1]
      ],
      cpp: `int min_days_bouquets(vector<int>& bloom_day, int m, int k) {
    int n = (int)bloom_day.size();
    long long need = m;
    if (need * k > n) return -1;   // 花的总数都不够，肯定做不完
    long long lo = 1;
    long long hi = 0;
    for (int x : bloom_day) if (x > hi) hi = x;
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        int flowers = 0;
        int made = 0;
        for (int x : bloom_day) {
            if (x <= mid) {
                flowers++;
                if (flowers == k) { made++; flowers = 0; }
            } else {
                flowers = 0;   // 一朵没开，连续段断开
            }
        }
        if (made >= m) hi = mid;     // 能做完，试试更早的天
        else lo = mid + 1;           // 做不完，只能等更晚的天
    }
    return (int)lo;
}`,
      py: `def min_days_bouquets(bloom_day, m, k):
    n = len(bloom_day)
    if m * k > n:
        return -1   # 花的总数都不够，肯定做不完
    lo = 1
    hi = max(bloom_day)
    while lo < hi:
        mid = (lo + hi) // 2
        flowers = 0
        made = 0
        for x in bloom_day:
            if x <= mid:
                flowers += 1
                if flowers == k:
                    made += 1
                    flowers = 0
            else:
                flowers = 0   # 一朵没开，连续段断开
        if made >= m:
            hi = mid          # 能做完，试试更早的天
        else:
            lo = mid + 1      # 做不完，只能等更晚的天
    return lo`,
      idea: ["天数越多能用的花越多，可行性单调，二分天数。", "先特判 `m * k > n`，花的总数都不够，直接返回 `-1`。", "`check(day)` 从左往右数连续开放的花，每凑够 `k` 朵就做一束并清零；花束数达到 `m` 就说明这一天可行。"],
      time: "O(n log max(bloom_day))",
      space: "O(1)",
      methodName: "二分答案 + 贪心"
    },
    {
      id: "bs-first-bad-version",
      title: "第一个出错的版本",
      difficulty: "简单",
      fn: "first_bad_version",
      params: [["n", "int"], ["bad", "int"]],
      ret: "int",
      cases: 40,
      intro: "有编号 `1` 到 `n` 的版本，从第 `bad` 个版本开始之后全部是坏的，之前的全部是好的，也就是版本 `i` 是坏的当且仅当 `i >= bad`。请用二分查找返回第一个坏版本的编号。",
      constraints: ["1 <= n <= 200", "1 <= bad <= n"],
      notes: ["第 4 个版本开始出错，返回 4。", "只有一个版本，它自己就是坏的，返回 1。", "从第 1 个版本就坏了，返回 1。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const bad = r.int(1, n);
        return [n, bad];
      },
      edges: [
        [5, 4],
        [1, 1],
        [10, 1],
        [2, 1],
        [2, 2],
        [100, 99]
      ],
      cpp: `int first_bad_version(int n, int bad) {
    // is_bad(i) 等价于 i >= bad；答案在 [1, n] 里，找第一个坏版本
    int lo = 1;
    int hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (mid >= bad) hi = mid;      // mid 已经是坏的，答案在左边（含 mid）
        else lo = mid + 1;             // mid 还是好的，答案在右边
    }
    return lo;
}`,
      py: `def first_bad_version(n, bad):
    # is_bad(i) 等价于 i >= bad；答案在 [1, n] 里，找第一个坏版本
    lo = 1
    hi = n
    while lo < hi:
        mid = (lo + hi) // 2
        if mid >= bad:
            hi = mid        # mid 已经是坏的，答案在左边（含 mid）
        else:
            lo = mid + 1    # mid 还是好的，答案在右边
    return lo`,
      idea: ["版本状态是「好 ... 好 坏 ... 坏」的形式，满足二分的前提。", "检查中间版本：如果是坏的，答案在左半边（含 `mid`）；如果还是好的，答案一定在右半边。", "区间缩到只剩一个版本，它就是第一个坏版本。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "二分首个可行位置"
    },
    {
      id: "bs-magnetic-force",
      title: "摆放磁力球的最大最小距离",
      difficulty: "困难",
      fn: "max_magnetic_force",
      params: [["positions", "int[]"], ["m", "int"]],
      ret: "int",
      cases: 44,
      intro: "数轴上有若干位置 `positions`（已按升序给出且互不相同）。你要在其中 `m` 个位置上各放一个磁力球，两球之间的磁力等于它们距离的绝对值。返回一种摆法，使**任意两球之间的最小距离尽可能大**，输出这个最大的最小距离。",
      constraints: ["2 <= positions.length <= 200", "0 <= positions[i] <= 1000", "positions 严格递增", "2 <= m <= positions.length"],
      points: ["距离越大越难放下 m 个球，可行性单调，二分「最小距离」。"],
      notes: ["距离取 3 时可以放 1、4、7，距离取 4 只能放下 2 个球，所以答案是 3。", "放 1 和 5，距离是 4，这是能做到的最大值。", "3 个位置放 3 个球，最小距离只能是 1。"],
      gen: function (r, i) {
        const n = r.int(2, 200);
        const positions = strictInc(r, n, 0, 1000);
        const m = r.int(2, n);
        return [positions, m];
      },
      edges: [
        [[1, 2, 3, 4, 7], 3],
        [[1, 2, 3, 4, 5], 2],
        [[1, 2, 3], 3],
        [[0, 100], 2],
        [[1, 2, 3, 4], 2],
        [[5, 10, 15, 20], 2]
      ],
      cpp: `int max_magnetic_force(vector<int>& positions, int m) {
    int n = (int)positions.size();
    // 二分最小距离 d：下界 1，上界首尾距离
    long long lo = 1;
    long long hi = positions[n - 1] - positions[0];
    while (lo < hi) {
        long long mid = lo + (hi - lo + 1) / 2;   // 上取整，避免死循环
        int cnt = 1;
        int last = positions[0];
        for (int i = 1; i < n; i++) {
            if (positions[i] - last >= mid) {
                cnt++;
                last = positions[i];
            }
        }
        if (cnt >= m) lo = mid;        // 能放下 m 个球，试试更大的距离
        else hi = mid - 1;             // 放不下，距离要缩小
    }
    return (int)lo;
}`,
      py: `def max_magnetic_force(positions, m):
    n = len(positions)
    # 二分最小距离 d：下界 1，上界首尾距离
    lo = 1
    hi = positions[-1] - positions[0]
    while lo < hi:
        mid = (lo + hi + 1) // 2   # 上取整，避免死循环
        cnt = 1
        last = positions[0]
        for i in range(1, n):
            if positions[i] - last >= mid:
                cnt += 1
                last = positions[i]
        if cnt >= m:
            lo = mid        # 能放下 m 个球，试试更大的距离
        else:
            hi = mid - 1    # 放不下，距离要缩小
    return lo`,
      idea: ["二分答案「最小距离」`d`：`d` 越小越容易放下 `m` 个球，可行性单调。", "`check(d)` 用贪心：第一个球放在最左边，之后遇到距离上一个球至少 `d` 的位置就放一个，最后数够不够 `m` 个。", "二分上界取首尾距离，`mid` 用上取整避免死循环。"],
      time: "O(n log range)",
      space: "O(1)",
      methodName: "二分答案 + 贪心"
    },
    {
      id: "bs-wood-cut",
      title: "砍树得到的最大锯片高度",
      difficulty: "中等",
      fn: "max_saw_height",
      params: [["heights", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 44,
      intro: "有 `n` 棵树，第 `i` 棵高 `heights[i]` 米。把锯片高度设为 `h` 后，每棵树被锯掉高于 `h` 的部分，得到 `max(0, heights[i] - h)` 米木材。返回能得到**至少** `k` 米木材的最大锯片高度 `h`（`h` 可以取 0；数据保证 `k` 不超过所有树高之和）。",
      constraints: ["1 <= heights.length <= 200", "1 <= heights[i] <= 1000", "1 <= k <= 所有树高之和"],
      notes: ["锯片高 36 米时正好得到 20 米木材，再高就不够了。", "锯片高 1 米时总木材是 3 米，正好够。", "每棵树都是 5 米，只要 1 米木材，锯片最多放到 4 米。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const heights = r.arr(n, 1, 1000);
        let total = 0;
        for (let j = 0; j < n; j++) total += heights[j];
        const k = r.int(1, Math.max(1, total));
        return [heights, k];
      },
      edges: [
        [[4, 42, 40, 26, 46], 20],
        [[1, 2, 3], 3],
        [[5, 5, 5], 1],
        [[10], 10],
        [[2, 2], 1],
        [[1, 2], 1]
      ],
      cpp: `int max_saw_height(vector<int>& heights, int k) {
    // 锯片越高木材越少，可行性单调，二分最大的可行高度
    long long lo = 0;
    long long hi = 0;
    for (int x : heights) if (x > hi) hi = x;
    while (lo < hi) {
        long long mid = lo + (hi - lo + 1) / 2;   // 上取整
        long long wood = 0;
        for (int x : heights) {
            if (x > mid) wood += x - mid;
        }
        if (wood >= k) lo = mid;       // 木材够，试试更高的锯片
        else hi = mid - 1;             // 木材不够，锯片必须降低
    }
    return (int)lo;
}`,
      py: `def max_saw_height(heights, k):
    # 锯片越高木材越少，可行性单调，二分最大的可行高度
    lo = 0
    hi = max(heights)
    while lo < hi:
        mid = (lo + hi + 1) // 2   # 上取整
        wood = 0
        for x in heights:
            if x > mid:
                wood += x - mid
        if wood >= k:
            lo = mid        # 木材够，试试更高的锯片
        else:
            hi = mid - 1    # 木材不够，锯片必须降低
    return lo`,
      idea: ["锯片高度越高，能锯下来的木材越少，所以「木材 >= k」关于高度单调。", "在 `[0, 最高树]` 上二分高度，`mid` 采用上取整防止死循环。", "`check(h)` 把每棵高出 `h` 的部分累加，和 `k` 比较。"],
      time: "O(n log max(heights))",
      space: "O(1)",
      methodName: "二分答案"
    },
    {
      id: "bs-water-level",
      title: "注水后的最高水位",
      difficulty: "中等",
      fn: "max_water_level",
      params: [["heights", "int[]"], ["w", "int"]],
      ret: "int",
      cases: 44,
      intro: "有一排宽度相同的柱子，第 `i` 根的高度是 `heights[i]`。你手里有 `w` 个单位的水，可以往柱子上加水（只增加高度、不能减少），也可以不用完。返回加水后能达到的**最大水位** `h`：所有柱子高度都不低于 `h`，且需要加的水量 `sum(max(0, h - heights[i]))` 不超过 `w`。",
      constraints: ["1 <= heights.length <= 200", "0 <= heights[i] <= 1000", "0 <= w <= 50000"],
      notes: ["水位 3 时只加 2 + 1 = 3 单位水，正好够；水位 4 就超了。", "只有一根 5 米高的柱子，10 单位水能把它加到 15 米。", "两根 0 米柱子，4 单位水能把水位抬到 2。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const heights = r.arr(n, 0, 1000);
        const w = r.int(0, 50000);
        return [heights, w];
      },
      edges: [
        [[1, 2, 4], 3],
        [[5], 10],
        [[0, 0], 4],
        [[1, 1], 0],
        [[0], 0],
        [[2, 3, 5], 1]
      ],
      cpp: `int max_water_level(vector<int>& heights, int w) {
    // 水位越高需要的水越多，可行性单调；上界取 最高柱 + 水量（水面之上每层至少 1 单位水）
    long long hi = 0;
    for (int x : heights) if (x > hi) hi = x;
    hi += w;
    long long lo = 0;
    while (lo < hi) {
        long long mid = lo + (hi - lo + 1) / 2;   // 上取整
        long long water = 0;
        for (int x : heights) {
            if (x < mid) water += mid - x;
        }
        if (water <= w) lo = mid;      // 水量够，试试更高的水位
        else hi = mid - 1;             // 水量超了，水位必须降低
    }
    return (int)lo;
}`,
      py: `def max_water_level(heights, w):
    # 水位越高需要的水越多，可行性单调；上界取 最高柱 + 水量（水面之上每层至少 1 单位水）
    lo = 0
    hi = max(heights) + w
    while lo < hi:
        mid = (lo + hi + 1) // 2   # 上取整
        water = 0
        for x in heights:
            if x < mid:
                water += mid - x
        if water <= w:
            lo = mid       # 水量够，试试更高的水位
        else:
            hi = mid - 1   # 水量超了，水位必须降低
    return lo`,
      idea: ["水位 `h` 越高，需要的水量越大，所以「水量 <= w」关于水位单调，可以二分。", "水位上界取「最高柱子 + 全部水量」：超过最高柱子后每升高 1 米至少要用 1 单位水。", "`check(h)` 把每根矮于 `h` 的柱子补到 `h` 的差值累加，和 `w` 比较。"],
      time: "O(n log (max + w))",
      space: "O(1)",
      methodName: "二分答案"
    }
  ]
};

/* ---------------- 生成用例用的小工具（只给 gen 用，确定性） ---------------- */

/* 在 [lo, hi] 里生成 n 个严格递增整数（值域要放得下 n 个元素） */
function strictInc(r, n, lo, hi) {
  const a = [];
  if (n <= 0) return a;
  const span = hi - lo;
  const stepMax = Math.max(1, Math.min(3, Math.floor(span / n)));
  const startMax = Math.max(0, span - n * stepMax);
  let cur = lo + r.int(0, startMax);
  for (let k = 0; k < n; k++) {
    a.push(cur);
    cur += r.int(1, stepMax);
  }
  return a;
}

/* 在 [lo, hi] 里生成 n 个整数并升序排列（允许重复） */
function sortedWithDup(r, n, lo, hi) {
  const a = r.arr(n, lo, hi);
  a.sort(function (x, y) { return x - y; });
  return a;
}

/* 把数组循环左移 k 位（保持「递增数组旋转」的形状） */
function rotateLeft(arr, k) {
  if (!arr.length) return arr.slice();
  const t = ((k % arr.length) + arr.length) % arr.length;
  return arr.slice(t).concat(arr.slice(0, t));
}
