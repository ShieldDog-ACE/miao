/* 喵站 · 题库 spec · 二分查找 · 旋转数组与山脉/谷底（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这一份围绕「被旋转过的有序序列」：
 * 旋转数组里的最小值 / 最大值 / 逆序对 / 旋转次数 / 后继与前驱 / 区间计数 / 第 k 小 /
 * 两数之和，山脉数组与谷底数组上的目标定位，以及各种「旋转过的矩阵」里的查找。
 * 每题的解都是二分，输入规模按线性 / 矩阵的纪律控制在浏览器里跑得动的范围。
 */
const TOPIC = "二分查找";

/* 生成严格递增的整数数组（值在 0..1000，留够增长空间） */
function incArr(r, n) {
  const start = r.int(0, Math.max(0, 1000 - 4 * n));
  const out = [];
  let cur = start;
  for (let k = 0; k < n; k++) { out.push(cur); cur += r.int(1, 3); }
  return out;
}

/* 生成非递减的整数数组（用于「含重复元素」的旋转） */
function nonDecArr(r, n) {
  const start = r.int(0, Math.max(0, 800 - 3 * n));
  const out = [];
  let cur = start;
  for (let k = 0; k < n; k++) { out.push(cur); cur += r.int(0, 2); }
  return out;
}

/* 左移 k 位 */
function rot(arr, k) {
  if (!k) return arr.slice();
  return arr.slice(k).concat(arr.slice(0, k));
}

/* 用例规模：小 / 中 / 大交替，最大到 100 */
function sizeGen(r, i) {
  const m = i % 6;
  if (m === 0) return r.int(1, 3);
  if (m === 1) return r.int(4, 10);
  if (m === 2) return r.int(11, 30);
  if (m === 3) return r.int(31, 60);
  return r.int(61, 100);
}

/* 造一个「严格递增数组被左移若干位」的数组，部分用例不旋转 */
function rotatedCase(r, i, minN) {
  let n = sizeGen(r, i);
  if (n < minN) n = minN;
  const a = incArr(r, n);
  if (n <= 1) return a;
  const m = i % 5;
  if (m === 0) return a;
  if (m === 1) return rot(a, 1);
  if (m === 2) return rot(a, n - 1);
  return rot(a, r.int(0, n - 1));
}

/* 造一个「非递减数组被左移若干位」的数组 */
function dupRotatedCase(r, i) {
  const n = sizeGen(r, i);
  const a = nonDecArr(r, n);
  if (n <= 1) return a;
  const m = i % 5;
  if (m === 0) return a;
  if (m === 1) return rot(a, 1);
  if (m === 2) return rot(a, n - 1);
  return rot(a, r.int(0, n - 1));
}

/* 从数组里挑一个目标值，或者挑一个随机目标值 */
function targetGen(r, i, a) {
  const m = i % 4;
  if (m === 0) return r.pick(a);
  if (m === 1) return r.pick(a) + r.int(-2, 2);
  return r.int(-20, 1050);
}

/* 山脉数组：先严格递增、峰顶在内部、再严格递减 */
function mountainGen(r, i) {
  const m = i % 6;
  let n;
  if (m === 0) n = r.int(3, 5);
  else if (m === 1) n = r.int(6, 15);
  else if (m === 2) n = r.int(16, 30);
  else n = r.int(31, 70);
  const p = r.int(1, n - 2);
  const a = [];
  let cur = r.int(0, 120);
  for (let k = 0; k < p; k++) { a.push(cur); cur += r.int(1, 3); }
  a.push(cur);
  let down = cur;
  for (let k = p + 1; k < n; k++) { down -= r.int(1, 3); a.push(down); }
  return a;
}

/* 谷底数组：先严格递减、谷底在内部、再严格递增 */
function valleyGen(r, i) {
  const m = i % 6;
  let n;
  if (m === 0) n = r.int(3, 5);
  else if (m === 1) n = r.int(6, 15);
  else if (m === 2) n = r.int(16, 30);
  else n = r.int(31, 70);
  const p = r.int(1, n - 2);
  const a = [];
  let cur = r.int(220, 400);
  for (let k = 0; k < p; k++) { a.push(cur); cur -= r.int(1, 3); }
  a.push(cur);
  let up = cur;
  for (let k = p + 1; k < n; k++) { up += r.int(1, 3); a.push(up); }
  return a;
}

module.exports = {
  topic: TOPIC,
  problems: [
    /* ---------------- 1. 旋转次数 ---------------- */
    {
      id: "br-rotation-count",
      title: "旋转有序数组的旋转次数",
      difficulty: "中等",
      fn: "rotation_count",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "把一个**严格递增**的整数数组在某个位置左移若干位，就得到数组 `nums`（左移 0 位也算，即可能没旋转）。返回它被左移的位数。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 1000", "nums 是一个严格递增数组左移若干位得到的"],
      notes: ["原数组左移 3 位后 [1,2,3] 跑到了后面，旋转次数是 3。", "没有旋转，旋转次数是 0。", "[2,3,4,1] 是 [1,2,3,4] 左移 3 位的结果。"],
      gen: function (r, i) { return [rotatedCase(r, i, 1)]; },
      edges: [
        [[4, 5, 6, 1, 2, 3]],
        [[1, 2, 3, 4]],
        [[2, 3, 4, 1]],
        [[5]],
        [[3, 1]],
        [[6, 7, 8, 9, 1, 2, 3, 4, 5]]
      ],
      cpp: `int rotation_count(vector<int>& nums) {
    // 旋转次数就是最小值的下标；用 nums[mid] 与右端点比较逼近旋转点
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}`,
      py: `def rotation_count(nums):
    # 旋转次数就是最小值的下标；用 nums[mid] 与右端点比较逼近旋转点
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
      idea: ["旋转后数组分成两段递增区间，分界点（最小值）的下标正好等于左移的位数。", "把 `nums[mid]` 和 `nums[hi]` 比较：前者大说明分界点在右半段，否则在左半段（含 `mid`）。", "区间缩到只剩一个元素时，它的下标就是答案。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "与右端点比较"
    },

    /* ---------------- 2. 含重复元素的最小值 ---------------- */
    {
      id: "br-duplicate-rotated-min",
      title: "含重复元素的旋转数组最小值",
      difficulty: "中等",
      fn: "min_in_duplicate_rotation",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组在某个位置左移后得到的数组 `nums`（元素允许重复），返回其中的最小值。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 1000", "nums 是一个非递减数组左移若干位得到的"],
      notes: ["最小值 0 出现在下标 3。", "没有旋转，最小值就是第一个元素。", "所有元素都相等，最小值就是它们本身。"],
      gen: function (r, i) { return [dupRotatedCase(r, i)]; },
      edges: [
        [[2, 2, 2, 0, 1]],
        [[1, 2, 2, 2, 2]],
        [[1, 1, 1, 1]],
        [[3, 1, 3]],
        [[1, 1, 2, 3, 3]],
        [[2, 2, 3, 1, 1]]
      ],
      cpp: `int min_in_duplicate_rotation(vector<int>& nums) {
    // 有重复时，nums[mid] 与 nums[hi] 相等就无法判断分界点在哪，只能把 hi 缩一格
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else if (nums[mid] < nums[hi]) hi = mid;
        else hi--;
    }
    return nums[lo];
}`,
      py: `def min_in_duplicate_rotation(nums):
    # 有重复时，nums[mid] 与 nums[hi] 相等就无法判断分界点在哪，只能把 hi 缩一格
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        elif nums[mid] < nums[hi]:
            hi = mid
        else:
            hi -= 1
    return nums[lo]`,
      idea: ["没有重复时可以直接比较 `nums[mid]` 与 `nums[hi]`；有重复时两者可能相等，此时无法判断分界点在哪一半。", "相等时只能保守地把右端点缩一格（`hi--`），保证不会错过答案。", "循环结束时 `nums[lo]` 就是最小值。"],
      time: "O(log n)（最坏 O(n)）",
      space: "O(1)",
      methodName: "允许重复的旋转二分"
    },

    /* ---------------- 3. 最大值所在下标 ---------------- */
    {
      id: "br-rotated-max-index",
      title: "旋转数组最大值所在下标",
      difficulty: "简单",
      fn: "rotated_max_index",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个由**严格递增**数组左移若干位得到的数组 `nums`，返回其中最大值所在的下标。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 1000", "nums 是一个严格递增数组左移若干位得到的"],
      notes: ["最大值 6 在下标 2，它正好在最小值 1 的前一位。", "没有旋转时最大值在最后一位。", "只有两个元素时最大值在下标 0。"],
      gen: function (r, i) { return [rotatedCase(r, i, 1)]; },
      edges: [
        [[4, 5, 6, 1, 2, 3]],
        [[1, 2, 3]],
        [[2, 1]],
        [[5]],
        [[3, 1, 2]],
        [[2, 3, 4, 1]]
      ],
      cpp: `int rotated_max_index(vector<int>& nums) {
    // 先二分找到最小值的下标 p，循环意义下 p 的前一个位置就是最大值
    int n = (int)nums.size();
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    return (lo - 1 + n) % n;
}`,
      py: `def rotated_max_index(nums):
    # 先二分找到最小值的下标 p，循环意义下 p 的前一个位置就是最大值
    n = len(nums)
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return (lo - 1 + n) % n`,
      idea: ["旋转数组里最大值紧挨在最小值前面。", "先沿用找最小值的二分，拿到最小值下标 `p`。", "`p` 往前一格（越界就绕到末尾）就是最大值下标。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "先找最小值"
    },

    /* ---------------- 4. 第二小元素 ---------------- */
    {
      id: "br-rotated-second-min",
      title: "旋转数组的第二小元素",
      difficulty: "简单",
      fn: "rotated_second_min",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个长度至少为 `2`、由**严格递增**数组左移若干位得到的数组 `nums`，返回其中**第二小**的元素。",
      constraints: ["2 <= nums.length <= 100", "0 <= nums[i] <= 1000", "nums 是一个严格递增数组左移若干位得到的"],
      notes: ["最小的是 1，紧跟在它后面的 2 就是第二小。", "最小值在最后一位时，第二小绕回数组开头。", "没有旋转时第二小就是下标 1 的元素。"],
      gen: function (r, i) { return [rotatedCase(r, i, 2)]; },
      edges: [
        [[4, 5, 6, 1, 2, 3]],
        [[2, 3, 1]],
        [[1, 2, 3, 4]],
        [[2, 1]],
        [[5, 1, 4]],
        [[3, 4, 5, 6, 1, 2]]
      ],
      cpp: `int rotated_second_min(vector<int>& nums) {
    // 找到最小值下标 p；旋转数组的最小值后面那个元素（循环）就是第二小
    int n = (int)nums.size();
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    return nums[(lo + 1) % n];
}`,
      py: `def rotated_second_min(nums):
    # 找到最小值下标 p；旋转数组的最小值后面那个元素（循环）就是第二小
    n = len(nums)
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return nums[(lo + 1) % n]`,
      idea: ["严格递增数组旋转后，除了「分界处」之外，相邻关系都保持递增。", "最小值后面的那个元素正是原数组里紧挨着它的次小值；下标越界就绕回 0。", "所以先二分出最小值下标，再取它的循环后继即可。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "找最小值再取后继"
    },

    /* ---------------- 5. 逆序对个数 ---------------- */
    {
      id: "br-rotated-inversions",
      title: "旋转数组的逆序对个数",
      difficulty: "中等",
      fn: "rotated_inversions",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个由**严格递增**数组左移若干位得到的数组 `nums`。统计满足 `i < j` 且 `nums[i] > nums[j]` 的数对个数（逆序对）。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 1000", "nums 是一个严格递增数组左移若干位得到的"],
      notes: ["左移 3 位后，前三大的数都排在后面三个数前面，共 3 × 3 = 9 个逆序对。", "没有旋转时逆序对是 0。", "[2,1] 只有一个逆序对。"],
      gen: function (r, i) { return [rotatedCase(r, i, 1)]; },
      edges: [
        [[4, 5, 6, 1, 2, 3]],
        [[1, 2, 3]],
        [[2, 1]],
        [[3, 4, 5, 1, 2]],
        [[5]],
        [[2, 3, 4, 5, 1]]
      ],
      cpp: `long long rotated_inversions(vector<int>& nums) {
    // 设左移了 k 位：前 n-k 个数都比后 k 个数大，跨段的每一对都是逆序对
    int n = (int)nums.size();
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    long long k = lo;
    return k * (n - k);
}`,
      py: `def rotated_inversions(nums):
    # 设左移了 k 位：前 n-k 个数都比后 k 个数大，跨段的每一对都是逆序对
    n = len(nums)
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    k = lo
    return k * (n - k)`,
      idea: ["旋转数组由「原数组的后半段」+「原数组的前半段」拼成，前半段的每个数都大于后半段的每个数。", "所以逆序对只会出现在跨段之间，个数 = 前段长度 × 后段长度。", "前段长度正是旋转次数，用二分找最小值下标即可，答案可能较大用 `long long`。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "分段计数"
    },

    /* ---------------- 6. 严格大于目标的最小值 ---------------- */
    {
      id: "br-rotated-successor",
      title: "旋转数组中严格大于目标的最小值",
      difficulty: "中等",
      fn: "rotated_successor",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个由**严格递增**数组左移若干位得到的数组 `nums` 和一个整数 `target`，返回数组中**严格大于** `target` 的最小元素；如果不存在，返回 `-1`。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 1000", "-1000 <= target <= 2000", "nums 是一个严格递增数组左移若干位得到的"],
      notes: ["比 3 大的最小元素是 4。", "没有比 6 更大的元素，返回 -1。", "比 0 大的最小元素是最小值 1。"],
      gen: function (r, i) {
        const a = rotatedCase(r, i, 1);
        return [a, targetGen(r, i, a)];
      },
      edges: [
        [[4, 5, 6, 1, 2, 3], 3],
        [[4, 5, 6, 1, 2, 3], 6],
        [[4, 5, 6, 1, 2, 3], 0],
        [[1, 2, 3], 2],
        [[1, 2, 3], 5],
        [[5], 4],
        [[2, 1], 1]
      ],
      cpp: `int rotated_successor(vector<int>& nums, int target) {
    int n = (int)nums.size();
    // 先找最小值下标 p，把数组拆成前后两段有序区间（前段的值都比后段大）
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    int p = lo;
    int minv = nums[p], maxv = nums[(p - 1 + n) % n];
    if (target < minv) return minv;
    if (target >= maxv) return -1;
    if (p == 0) {
        // 没旋转，整体升序
        int l = 0, r = n - 1, ans = -1;
        while (l <= r) {
            int m = (l + r) / 2;
            if (nums[m] > target) { ans = nums[m]; r = m - 1; }
            else l = m + 1;
        }
        return ans;
    }
    if (target < nums[n - 1]) {
        // 答案落在后半段（值较小的一段），二分第一个严格大于 target 的数
        int l = p, r = n - 1, ans = -1;
        while (l <= r) {
            int m = (l + r) / 2;
            if (nums[m] > target) { ans = nums[m]; r = m - 1; }
            else l = m + 1;
        }
        return ans;
    }
    // 后半段都 <= target，答案只可能在前半段
    int l = 0, r = p - 1, ans = -1;
    while (l <= r) {
        int m = (l + r) / 2;
        if (nums[m] > target) { ans = nums[m]; r = m - 1; }
        else l = m + 1;
    }
    return ans;
}`,
      py: `def rotated_successor(nums, target):
    n = len(nums)
    # 先找最小值下标 p，把数组拆成前后两段有序区间（前段的值都比后段大）
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    p = lo
    minv, maxv = nums[p], nums[(p - 1 + n) % n]
    if target < minv:
        return minv
    if target >= maxv:
        return -1
    if p == 0:
        # 没旋转，整体升序
        l, r, ans = 0, n - 1, -1
        while l <= r:
            m = (l + r) // 2
            if nums[m] > target:
                ans = nums[m]
                r = m - 1
            else:
                l = m + 1
        return ans
    if target < nums[n - 1]:
        # 答案落在后半段（值较小的一段）
        l, r, ans = p, n - 1, -1
        while l <= r:
            m = (l + r) // 2
            if nums[m] > target:
                ans = nums[m]
                r = m - 1
            else:
                l = m + 1
        return ans
    # 后半段都 <= target，答案只可能在前半段
    l, r, ans = 0, p - 1, -1
    while l <= r:
        m = (l + r) // 2
        if nums[m] > target:
            ans = nums[m]
            r = m - 1
        else:
            l = m + 1
    return ans`,
      idea: ["旋转数组被最小值分成两段：前段的值都比后段大，两段各自严格递增。", "如果 `target` 小于最小值，答案就是最小值；不小于最大值则不存在。", "否则判断 `target` 是否小于后段最大值：是就在后段二分找第一个大于它的数，否就在前段找。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "分段二分"
    },

    /* ---------------- 7. 不超过目标的最大值 ---------------- */
    {
      id: "br-rotated-predecessor",
      title: "旋转数组中不超过目标的最大值",
      difficulty: "中等",
      fn: "rotated_predecessor",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个由**严格递增**数组左移若干位得到的数组 `nums` 和一个整数 `target`，返回数组中**不超过** `target` 的最大元素；如果不存在，返回 `-1`（数组元素都不小于 0，所以 -1 不会和答案混淆）。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 1000", "-1000 <= target <= 2000", "nums 是一个严格递增数组左移若干位得到的"],
      notes: ["不超过 3 的最大元素是 3。", "没有不超过 0 的元素，返回 -1。", "不超过 2 的最大元素是 2。"],
      gen: function (r, i) {
        const a = rotatedCase(r, i, 1);
        return [a, targetGen(r, i, a)];
      },
      edges: [
        [[4, 5, 6, 1, 2, 3], 3],
        [[4, 5, 6, 1, 2, 3], 0],
        [[1, 2, 3], 2],
        [[1, 2, 3], 0],
        [[2, 1], 2],
        [[5], 5],
        [[6, 7, 1, 2, 3], 6]
      ],
      cpp: `int rotated_predecessor(vector<int>& nums, int target) {
    int n = (int)nums.size();
    // 先找最小值下标 p，把数组拆成两段各自递增的区间
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    int p = lo;
    int minv = nums[p], maxv = nums[(p - 1 + n) % n];
    if (target < minv) return -1;
    if (target >= maxv) return maxv;
    if (p == 0) {
        // 没旋转，整体升序：二分最后一个不超过 target 的数
        int l = 0, r = n - 1, ans = -1;
        while (l <= r) {
            int m = (l + r) / 2;
            if (nums[m] <= target) { ans = nums[m]; l = m + 1; }
            else r = m - 1;
        }
        return ans;
    }
    if (target <= nums[n - 1]) {
        // 答案落在后半段（值较小的一段）
        int l = p, r = n - 1, ans = -1;
        while (l <= r) {
            int m = (l + r) / 2;
            if (nums[m] <= target) { ans = nums[m]; l = m + 1; }
            else r = m - 1;
        }
        return ans;
    }
    // 后半段全部 <= target，答案在前半段；前半段没有就更靠后段的最大值
    int l = 0, r = p - 1, ans = -1;
    while (l <= r) {
        int m = (l + r) / 2;
        if (nums[m] <= target) { ans = nums[m]; l = m + 1; }
        else r = m - 1;
    }
    if (ans == -1) ans = nums[n - 1];
    return ans;
}`,
      py: `def rotated_predecessor(nums, target):
    n = len(nums)
    # 先找最小值下标 p，把数组拆成两段各自递增的区间
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    p = lo
    minv, maxv = nums[p], nums[(p - 1 + n) % n]
    if target < minv:
        return -1
    if target >= maxv:
        return maxv
    if p == 0:
        # 没旋转，整体升序：二分最后一个不超过 target 的数
        l, r, ans = 0, n - 1, -1
        while l <= r:
            m = (l + r) // 2
            if nums[m] <= target:
                ans = nums[m]
                l = m + 1
            else:
                r = m - 1
        return ans
    if target <= nums[n - 1]:
        # 答案落在后半段（值较小的一段）
        l, r, ans = p, n - 1, -1
        while l <= r:
            m = (l + r) // 2
            if nums[m] <= target:
                ans = nums[m]
                l = m + 1
            else:
                r = m - 1
        return ans
    # 后半段全部 <= target，答案在前半段；前半段没有就更靠后段的最大值
    l, r, ans = 0, p - 1, -1
    while l <= r:
        m = (l + r) // 2
        if nums[m] <= target:
            ans = nums[m]
            l = m + 1
        else:
            r = m - 1
    if ans == -1:
        ans = nums[n - 1]
    return ans`,
      idea: ["和找后继对称：仍然先二分出最小值下标，把数组拆成两段递增区间。", "小于最小值直接返回 -1，不小于最大值直接返回最大值。", "其余情况先看 `target` 是否落在后半段的值域里：在就在后半段二分最后一个不超过它的数，否则答案在前半段（没有就取后半段最大值）。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "分段二分"
    },

    /* ---------------- 8. 值落在区间内的个数 ---------------- */
    {
      id: "br-rotated-range-count",
      title: "旋转数组中值落在区间内的个数",
      difficulty: "中等",
      fn: "rotated_range_count",
      params: [["nums", "int[]"], ["lo", "int"], ["hi", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个由**严格递增**数组左移若干位得到的数组 `nums`，再给定闭区间 `[lo, hi]`，返回数组中取值落在该区间内的元素个数。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 1000", "-50 <= lo <= hi <= 1100", "nums 是一个严格递增数组左移若干位得到的"],
      notes: ["2、3、4、5 都落在 [2,5] 里，共 4 个。", "[2,3] 内只有 2 和 3。", "整个数组都在 [0,3] 内。"],
      gen: function (r, i) {
        const a = rotatedCase(r, i, 1);
        const lo = r.int(-40, 1000);
        const hi = lo + r.int(0, 120);
        return [a, lo, hi];
      },
      edges: [
        [[4, 5, 6, 1, 2, 3], 2, 5],
        [[1, 2, 3, 4], 2, 3],
        [[3, 1, 2], 0, 3],
        [[5], 5, 5],
        [[1, 2, 3], 4, 9],
        [[4, 5, 6, 1, 2, 3], 0, 6]
      ],
      cpp: `int count_le(vector<int> nums, int l, int r, int x) {
    // 在 nums[l..r] 这个递增区间里数「<= x」的元素个数
    int a = l, b = r, cnt = 0;
    while (a <= b) {
        int m = (a + b) / 2;
        if (nums[m] <= x) { cnt = m - l + 1; a = m + 1; }
        else b = m - 1;
    }
    return cnt;
}

int rotated_range_count(vector<int>& nums, int lo, int hi) {
    int n = (int)nums.size();
    // 先找最小值下标 p：数组变成两段各自递增的区间
    int l = 0, r = n - 1;
    while (l < r) {
        int m = (l + r) / 2;
        if (nums[m] > nums[r]) l = m + 1;
        else r = m;
    }
    int p = l;
    int ans = 0, lenA = p;
    // 后半段 [p, n-1] 统计 <= hi 与 <= lo-1
    ans += count_le(nums, p, n - 1, hi) - count_le(nums, p, n - 1, lo - 1);
    // 前半段 [0, p-1]（可能为空）
    if (lenA > 0) ans += count_le(nums, 0, p - 1, hi) - count_le(nums, 0, p - 1, lo - 1);
    return ans;
}`,
      py: `def count_le(nums, l, r, x):
    # 在 nums[l..r] 这个递增区间里数「<= x」的元素个数
    a, b, cnt = l, r, 0
    while a <= b:
        m = (a + b) // 2
        if nums[m] <= x:
            cnt = m - l + 1
            a = m + 1
        else:
            b = m - 1
    return cnt


def rotated_range_count(nums, lo, hi):
    n = len(nums)
    # 先找最小值下标 p：数组变成两段各自递增的区间
    l, r = 0, n - 1
    while l < r:
        m = (l + r) // 2
        if nums[m] > nums[r]:
            l = m + 1
        else:
            r = m
    p = l
    ans = 0
    # 后半段 [p, n-1]
    ans += count_le(nums, p, n - 1, hi) - count_le(nums, p, n - 1, lo - 1)
    # 前半段 [0, p-1]（可能为空）
    if p > 0:
        ans += count_le(nums, 0, p - 1, hi) - count_le(nums, 0, p - 1, lo - 1)
    return ans`,
      idea: ["把数组按最小值下标 `p` 拆成两段递增区间，区间计数就可以在每段里二分求「不超过 x 的个数」。", "落在 `[lo, hi]` 内的个数 = 不超过 `hi` 的个数 - 不超过 `lo-1` 的个数。", "两段分别统计再相加即可，注意前半段可能为空。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "两段分别二分"
    },

    /* ---------------- 9. 第 k 小元素 ---------------- */
    {
      id: "br-rotated-kth-smallest",
      title: "旋转数组中的第k小元素",
      difficulty: "简单",
      fn: "rotated_kth_smallest",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个由**严格递增**数组左移若干位得到的数组 `nums`，以及整数 `k`（`1 <= k <= nums.length`），返回数组中第 `k` 小的元素。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 1000", "1 <= k <= nums.length", "nums 是一个严格递增数组左移若干位得到的"],
      notes: ["从最小值 1 开始数，第 1 小是 1。", "从最小值开始数到第 5 个，得到 5。", "没有旋转时，第 k 小就是下标 k-1 的元素。"],
      gen: function (r, i) {
        const a = rotatedCase(r, i, 1);
        return [a, r.int(1, a.length)];
      },
      edges: [
        [[4, 5, 6, 1, 2, 3], 1],
        [[4, 5, 6, 1, 2, 3], 4],
        [[1, 2, 3], 2],
        [[2, 1], 2],
        [[5], 1],
        [[3, 4, 5, 1, 2], 3]
      ],
      cpp: `int rotated_kth_smallest(vector<int>& nums, int k) {
    // 递增数组的左移相当于把一段「环」转了一下：第 k 小 = 从最小值起数第 k 个
    int n = (int)nums.size();
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    return nums[(lo + k - 1) % n];
}`,
      py: `def rotated_kth_smallest(nums, k):
    # 递增数组的左移相当于把一段「环」转了一下：第 k 小 = 从最小值起数第 k 个
    n = len(nums)
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return nums[(lo + k - 1) % n]`,
      idea: ["旋转只是把递增序列变成了一个「环」，从最小值开始沿环走仍然是递增的。", "先二分出最小值下标 `p`，第 `k` 小就是从 `p` 起数第 `k` 个元素。", "下标用 `(p + k - 1) % n` 取模即可。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "从最小值起数"
    },

    /* ---------------- 10. 两数之和的方案数 ---------------- */
    {
      id: "br-rotated-two-sum-pairs",
      title: "旋转数组中两数之和为目标的方案数",
      difficulty: "困难",
      fn: "rotated_two_sum_pairs",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个由**严格递增**数组左移若干位得到的数组 `nums`（元素互不相同）和一个整数 `target`，统计有多少对下标 `i < j` 满足 `nums[i] + nums[j] == target`。",
      constraints: ["2 <= nums.length <= 100", "0 <= nums[i] <= 1000", "-100 <= target <= 2000", "nums 是一个严格递增数组左移若干位得到的"],
      notes: ["(4,3)、(5,2)、(6,1) 三对都等于 7。", "(1,4)、(2,3) 两对都等于 5。", "没有任意两数之和等于 7。"],
      gen: function (r, i) {
        const a = rotatedCase(r, i, 2);
        let target;
        const m = i % 4;
        if (m === 0 && a.length >= 2) {
          const x = r.int(0, a.length - 1);
          let y = r.int(0, a.length - 2);
          if (y >= x) y++;
          target = a[x] + a[y];
        } else if (m === 1) {
          target = r.pick(a) + r.pick(a);
        } else {
          target = r.int(0, 1600);
        }
        return [a, target];
      },
      edges: [
        [[4, 5, 6, 1, 2, 3], 7],
        [[1, 2, 3, 4], 5],
        [[2, 1, 3], 4],
        [[1, 2, 3], 7],
        [[2, 1], 3],
        [[4, 5, 6, 1, 2, 3], 10]
      ],
      cpp: `int rotated_find_index(vector<int> nums, int target) {
    // 在旋转数组里找 target 的下标，找不到返回 -1
    int n = (int)nums.size();
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    int p = lo;
    int minv = nums[p], maxv = nums[(p - 1 + n) % n];
    if (target < minv || target > maxv) return -1;
    if (p == 0) {
        int l = 0, r = n - 1;
        while (l <= r) {
            int m = (l + r) / 2;
            if (nums[m] == target) return m;
            if (nums[m] < target) l = m + 1;
            else r = m - 1;
        }
        return -1;
    }
    int l, r;
    if (target <= nums[n - 1]) { l = p; r = n - 1; }
    else { l = 0; r = p - 1; }
    while (l <= r) {
        int m = (l + r) / 2;
        if (nums[m] == target) return m;
        if (nums[m] < target) l = m + 1;
        else r = m - 1;
    }
    return -1;
}

long long rotated_two_sum_pairs(vector<int>& nums, int target) {
    // 枚举一个数，再到旋转数组里二分找另一个数；每对会被两个方向各数一次，最后除以 2
    int n = (int)nums.size();
    long long cnt = 0;
    for (int i = 0; i < n; i++) {
        int j = rotated_find_index(nums, target - nums[i]);
        if (j != -1 && j != i) cnt++;
    }
    return cnt / 2;
}`,
      py: `def rotated_find_index(nums, target):
    # 在旋转数组里找 target 的下标，找不到返回 -1
    n = len(nums)
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    p = lo
    minv, maxv = nums[p], nums[(p - 1 + n) % n]
    if target < minv or target > maxv:
        return -1
    if p == 0:
        l, r = 0, n - 1
        while l <= r:
            m = (l + r) // 2
            if nums[m] == target:
                return m
            if nums[m] < target:
                l = m + 1
            else:
                r = m - 1
        return -1
    if target <= nums[n - 1]:
        l, r = p, n - 1
    else:
        l, r = 0, p - 1
    while l <= r:
        m = (l + r) // 2
        if nums[m] == target:
            return m
        if nums[m] < target:
            l = m + 1
        else:
            r = m - 1
    return -1


def rotated_two_sum_pairs(nums, target):
    # 枚举一个数，再到旋转数组里二分找另一个数；每对会被两个方向各数一次，最后除以 2
    n = len(nums)
    cnt = 0
    for i in range(n):
        j = rotated_find_index(nums, target - nums[i])
        if j != -1 and j != i:
            cnt += 1
    return cnt // 2`,
      idea: ["固定一个数 `nums[i]`，问题就变成在旋转数组里二分查找 `target - nums[i]` 是否存在。", "先二分出最小值下标，把数组拆成两段递增区间，判断目标落哪一段再在里面二分。", "每对合法组合会被 `i`、`j` 两个方向各找到一次，所以总数要除以 2；元素互不相同保证不会出现自配对以外的重复。"],
      time: "O(n log n)",
      space: "O(1)",
      methodName: "枚举 + 旋转二分"
    },

    /* ---------------- 11. 与目标最接近的元素 ---------------- */
    {
      id: "br-rotated-closest-value",
      title: "旋转数组中与目标最接近的元素",
      difficulty: "中等",
      fn: "rotated_closest_value",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个由**严格递增**数组左移若干位得到的数组 `nums` 和一个整数 `target`，返回数组中与 `target` **绝对差最小**的元素；如果有两个元素并列最近，返回其中**较小**的那个。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 1000", "-1000 <= target <= 3000", "nums 是一个严格递增数组左移若干位得到的"],
      notes: ["与 3 最接近的是 3 本身。", "与 0 最近的是最小值 1。", "与 5 最接近的是 5 本身。"],
      gen: function (r, i) {
        const a = rotatedCase(r, i, 1);
        return [a, targetGen(r, i, a)];
      },
      edges: [
        [[4, 5, 6, 1, 2, 3], 3],
        [[4, 5, 6, 1, 2, 3], 0],
        [[2, 1, 3], 2],
        [[5], 10],
        [[1, 2, 3], 2],
        [[6, 7, 8, 1, 2, 3], 5]
      ],
      cpp: `int rotated_closest_value(vector<int>& nums, int target) {
    int n = (int)nums.size();
    // 先找最小值下标 p，把数组拆成两段各自递增的区间
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    int p = lo;
    int best = nums[0];
    long long bd = (long long)nums[0] - target;
    if (bd < 0) bd = -bd;
    // 在两段区间里各找一次下界，比较它和它左边那个元素
    for (int seg = 0; seg < 2; seg++) {
        int L = (seg == 0) ? 0 : p;
        int R = (seg == 0) ? p - 1 : n - 1;
        if (L > R) continue;
        int l = L, r = R, pos = R + 1;
        while (l <= r) {
            int m = (l + r) / 2;
            if (nums[m] >= target) { pos = m; r = m - 1; }
            else l = m + 1;
        }
        for (int t = pos - 1; t <= pos; t++) {
            if (t < L || t > R) continue;
            long long d = (long long)nums[t] - target;
            if (d < 0) d = -d;
            if (d < bd || (d == bd && nums[t] < best)) { bd = d; best = nums[t]; }
        }
    }
    return best;
}`,
      py: `def rotated_closest_value(nums, target):
    n = len(nums)
    # 先找最小值下标 p，把数组拆成两段各自递增的区间
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    p = lo
    best = nums[0]
    bd = abs(nums[0] - target)
    # 在两段区间里各找一次下界，比较它和它左边那个元素
    for seg in range(2):
        L = 0 if seg == 0 else p
        R = p - 1 if seg == 0 else n - 1
        if L > R:
            continue
        l, r, pos = L, R, R + 1
        while l <= r:
            m = (l + r) // 2
            if nums[m] >= target:
                pos = m
                r = m - 1
            else:
                l = m + 1
        for t in (pos - 1, pos):
            if t < L or t > R:
                continue
            d = abs(nums[t] - target)
            if d < bd or (d == bd and nums[t] < best):
                bd = d
                best = nums[t]
    return best`,
      idea: ["最近元素一定出现在「第一个不小于 target 的位置」和它左边一个位置之中。", "把旋转数组按最小值下标拆成两段递增区间，每段各自二分出这个位置。", "比较两段给出的候选，绝对差更小的胜出；并列时取数值较小的那个。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "分段二分找下界"
    },

    /* ---------------- 12. 是否为升序数组的旋转 ---------------- */
    {
      id: "br-is-sorted-rotation",
      title: "判断数组能否由升序数组旋转得到",
      difficulty: "简单",
      fn: "is_sorted_rotation",
      params: [["nums", "int[]"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个元素**互不相同**的整数数组 `nums`，判断它是否可以由某个严格递增数组左移若干位得到（左移 0 位也算）。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 1000", "nums 中的元素互不相同"],
      notes: ["[1,2,3,4] 可以看作「左移 0 位」的旋转，返回 true。", "[3,4,1,2] 可以由 [1,2,3,4] 左移 2 位得到。", "[2,1,3,4] 有两处「下降」，不是旋转，返回 false。"],
      gen: function (r, i) {
        const n = sizeGen(r, i);
        const a = incArr(r, n);
        if (i % 2 === 0) {
          if (n <= 1) return [a];
          const m = i % 5;
          const k = m === 0 ? 0 : m === 1 ? 1 : m === 2 ? n - 1 : r.int(0, n - 1);
          return [rot(a, k)];
        }
        return [r.shuffle(a)];
      },
      edges: [
        [[1, 2, 3, 4]],
        [[3, 4, 1, 2]],
        [[2, 1, 3, 4]],
        [[1]],
        [[2, 1]],
        [[3, 1, 2]],
        [[1, 3, 2]]
      ],
      cpp: `bool is_sorted_rotation(vector<int>& nums) {
    int n = (int)nums.size();
    // 互不相同，先二分出最小值下标 p，那么数值上「P 之前」的段必须整体比后段大
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    int p = lo;
    // 两段都要严格递增
    for (int i = 0; i + 1 < p; i++) if (nums[i] > nums[i + 1]) return false;
    for (int i = p; i + 1 < n; i++) if (nums[i] > nums[i + 1]) return false;
    // 前段的每个值都必须大于后段的每个值（两段各自有序，比较端点即可）
    if (p > 0 && nums[0] < nums[n - 1]) return false;
    return true;
}`,
      py: `def is_sorted_rotation(nums):
    n = len(nums)
    # 互不相同，先二分出最小值下标 p
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    p = lo
    # 两段都要严格递增
    for i in range(p - 1):
        if nums[i] > nums[i + 1]:
            return False
    for i in range(p, n - 1):
        if nums[i] > nums[i + 1]:
            return False
    # 前段的每个值都必须大于后段的每个值（两段各自有序，比较端点即可）
    if p > 0 and nums[0] < nums[n - 1]:
        return False
    return True`,
      idea: ["一个严格递增数组左移后，数组里只会出现「一处下降」，而且下降点就是最小值所在的位置。", "先二分出最小值下标 `p`，检查 `[0, p-1]` 与 `[p, n-1]` 是否都严格递增。", "还要保证前段的数都比后段大：两段各自有序时，只需比较前段首元素与后段末元素即可。"],
      time: "O(n)（二分 + 一次校验）",
      space: "O(1)",
      methodName: "二分找分界点后校验"
    },

    /* ---------------- 13. 山脉数组目标值的最小下标 ---------------- */
    {
      id: "br-mountain-target-index",
      title: "山脉数组中目标值的最小下标",
      difficulty: "困难",
      fn: "mountain_target_index",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**山脉数组** `nums`：它先严格递增、到达峰顶后再严格递减，峰顶不在两端。再给定整数 `target`，返回 `target` 在数组中出现的最小下标；如果不存在，返回 `-1`。同一个值可能同时出现在两侧山坡上。",
      constraints: ["3 <= nums.length <= 100", "-500 <= nums[i] <= 1000", "nums 先严格递增后严格递减", "-1000 <= target <= 3000"],
      notes: ["2 在左右两坡各出现一次，最小下标是 1。", "3 只出现在峰顶，下标是 2。", "4 不在数组里，返回 -1。"],
      gen: function (r, i) {
        const a = mountainGen(r, i);
        return [a, targetGen(r, i, a)];
      },
      edges: [
        [[1, 2, 3, 2, 1], 2],
        [[1, 2, 3, 2, 1], 3],
        [[1, 2, 3, 2, 1], 4],
        [[1, 3, 2], 1],
        [[1, 2, 3, 4, 3], 4],
        [[1, 5, 4, 3, 2], 3]
      ],
      cpp: `int mountain_peak(vector<int> nums) {
    // 比较相邻元素：还在上坡就往右走，开始下坡就往左收
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < nums[mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

int mountain_target_index(vector<int>& nums, int target) {
    int n = (int)nums.size();
    int p = mountain_peak(nums);
    // 左坡 [0, p] 严格递增：普通二分
    int l = 0, r = p;
    while (l <= r) {
        int m = (l + r) / 2;
        if (nums[m] == target) return m;
        if (nums[m] < target) l = m + 1;
        else r = m - 1;
    }
    // 右坡 [p+1, n-1] 严格递减：方向反过来
    l = p + 1;
    r = n - 1;
    while (l <= r) {
        int m = (l + r) / 2;
        if (nums[m] == target) return m;
        if (nums[m] > target) l = m + 1;
        else r = m - 1;
    }
    return -1;
}`,
      py: `def mountain_peak(nums):
    # 比较相邻元素：还在上坡就往右走，开始下坡就往左收
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < nums[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    return lo


def mountain_target_index(nums, target):
    n = len(nums)
    p = mountain_peak(nums)
    # 左坡 [0, p] 严格递增：普通二分
    l, r = 0, p
    while l <= r:
        m = (l + r) // 2
        if nums[m] == target:
            return m
        if nums[m] < target:
            l = m + 1
        else:
            r = m - 1
    # 右坡 [p+1, n-1] 严格递减：方向反过来
    l, r = p + 1, n - 1
    while l <= r:
        m = (l + r) // 2
        if nums[m] == target:
            return m
        if nums[m] > target:
            l = m + 1
        else:
            r = m - 1
    return -1`,
      idea: ["先用二分找到峰顶下标 `p`：`nums[mid] < nums[mid+1]` 说明还在上坡。", "左坡是严格递增区间，右坡是严格递减区间，各自做一次普通二分。", "左坡先找，一旦命中它一定是最小下标；左坡没有再看右坡。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "找峰顶 + 两侧二分"
    },

    /* ---------------- 14. 山脉数组目标值出现次数 ---------------- */
    {
      id: "br-mountain-target-count",
      title: "山脉数组中目标值的出现次数",
      difficulty: "中等",
      fn: "mountain_target_count",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**山脉数组** `nums`（先严格递增、峰顶后再严格递减，峰顶不在两端）和一个整数 `target`，统计 `target` 在数组里出现的次数（因为两侧山坡都严格单调，同一个值最多出现两次）。",
      constraints: ["3 <= nums.length <= 100", "-500 <= nums[i] <= 1000", "nums 先严格递增后严格递减", "-1000 <= target <= 3000"],
      notes: ["2 在左右两坡各出现一次，共 2 次。", "3 是峰顶，只出现 1 次。", "4 没出现过，次数是 0。"],
      gen: function (r, i) {
        const a = mountainGen(r, i);
        return [a, targetGen(r, i, a)];
      },
      edges: [
        [[1, 2, 3, 2, 1], 2],
        [[1, 2, 3, 2, 1], 3],
        [[1, 2, 3, 2, 1], 4],
        [[1, 2, 1], 1],
        [[1, 3, 2], 2],
        [[2, 3, 2, 1], 2]
      ],
      cpp: `int mountain_peak_count(vector<int> nums) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < nums[mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

int mountain_target_count(vector<int>& nums, int target) {
    int n = (int)nums.size();
    int p = mountain_peak_count(nums);
    int cnt = 0;
    // 左坡严格递增：命中就是一次
    int l = 0, r = p;
    while (l <= r) {
        int m = (l + r) / 2;
        if (nums[m] == target) { cnt++; break; }
        if (nums[m] < target) l = m + 1;
        else r = m - 1;
    }
    // 右坡严格递减：命中也是一次
    l = p + 1;
    r = n - 1;
    while (l <= r) {
        int m = (l + r) / 2;
        if (nums[m] == target) { cnt++; break; }
        if (nums[m] > target) l = m + 1;
        else r = m - 1;
    }
    return cnt;
}`,
      py: `def mountain_peak_count(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < nums[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    return lo


def mountain_target_count(nums, target):
    n = len(nums)
    p = mountain_peak_count(nums)
    cnt = 0
    # 左坡严格递增
    l, r = 0, p
    while l <= r:
        m = (l + r) // 2
        if nums[m] == target:
            cnt += 1
            break
        if nums[m] < target:
            l = m + 1
        else:
            r = m - 1
    # 右坡严格递减
    l, r = p + 1, n - 1
    while l <= r:
        m = (l + r) // 2
        if nums[m] == target:
            cnt += 1
            break
        if nums[m] > target:
            l = m + 1
        else:
            r = m - 1
    return cnt`,
      idea: ["山脉数组被峰顶分成一段递增和一段递减，同一个值在每段里最多出现一次。", "二分找到峰顶后，在两段里各做一次二分查找，找到就计一次。", "两段合计就是出现次数，最多为 2。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "峰顶两侧各查一次"
    },

    /* ---------------- 15. 山脉数组最接近的元素 ---------------- */
    {
      id: "br-mountain-closest-value",
      title: "山脉数组中与目标最接近的元素",
      difficulty: "中等",
      fn: "mountain_closest_value",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**山脉数组** `nums`（先严格递增、峰顶后再严格递减，峰顶不在两端）和一个整数 `target`，返回数组中与 `target` 绝对差最小的元素；并列时返回**较小**的那个。",
      constraints: ["3 <= nums.length <= 100", "-500 <= nums[i] <= 1000", "nums 先严格递增后严格递减", "-1000 <= target <= 3000"],
      notes: ["2 正好等于目标，返回 2。", "与 5 最近的是峰顶 3。", "与 0 最近的是最小值 1。"],
      gen: function (r, i) {
        const a = mountainGen(r, i);
        return [a, targetGen(r, i, a)];
      },
      edges: [
        [[1, 2, 3, 2, 1], 2],
        [[1, 2, 3, 2, 1], 5],
        [[1, 2, 3, 2, 1], 0],
        [[1, 3, 2], 2],
        [[1, 5, 4, 3, 2], 10],
        [[3, 4, 5, 4, 3], 6]
      ],
      cpp: `int mountain_closest_value(vector<int>& nums, int target) {
    int n = (int)nums.size();
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < nums[mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    int peak = lo;
    int best = nums[0];
    long long bd = (long long)nums[0] - target;
    if (bd < 0) bd = -bd;
    // 左坡升序 [0, peak]：找第一个 >= target 的位置
    {
        int L = 0, R = peak, l = L, r = R, pos = R + 1;
        while (l <= r) {
            int m = (l + r) / 2;
            if (nums[m] >= target) { pos = m; r = m - 1; }
            else l = m + 1;
        }
        for (int t = pos - 1; t <= pos; t++) {
            if (t < L || t > R) continue;
            long long d = (long long)nums[t] - target;
            if (d < 0) d = -d;
            if (d < bd || (d == bd && nums[t] < best)) { bd = d; best = nums[t]; }
        }
    }
    // 右坡降序 [peak+1, n-1]：找第一个 <= target 的位置
    {
        int L = peak + 1, R = n - 1, l = L, r = R, pos = R + 1;
        while (l <= r) {
            int m = (l + r) / 2;
            if (nums[m] <= target) { pos = m; r = m - 1; }
            else l = m + 1;
        }
        for (int t = pos - 1; t <= pos; t++) {
            if (t < L || t > R) continue;
            long long d = (long long)nums[t] - target;
            if (d < 0) d = -d;
            if (d < bd || (d == bd && nums[t] < best)) { bd = d; best = nums[t]; }
        }
    }
    return best;
}`,
      py: `def mountain_closest_value(nums, target):
    n = len(nums)
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < nums[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    peak = lo
    best = nums[0]
    bd = abs(nums[0] - target)
    # 左坡升序 [0, peak]：找第一个 >= target 的位置
    L, R = 0, peak
    l, r, pos = L, R, R + 1
    while l <= r:
        m = (l + r) // 2
        if nums[m] >= target:
            pos = m
            r = m - 1
        else:
            l = m + 1
    for t in (pos - 1, pos):
        if t < L or t > R:
            continue
        d = abs(nums[t] - target)
        if d < bd or (d == bd and nums[t] < best):
            bd = d
            best = nums[t]
    # 右坡降序 [peak+1, n-1]：找第一个 <= target 的位置
    L, R = peak + 1, n - 1
    l, r, pos = L, R, R + 1
    while l <= r:
        m = (l + r) // 2
        if nums[m] <= target:
            pos = m
            r = m - 1
        else:
            l = m + 1
    for t in (pos - 1, pos):
        if t < L or t > R:
            continue
        d = abs(nums[t] - target)
        if d < bd or (d == bd and nums[t] < best):
            bd = d
            best = nums[t]
    return best`,
      idea: ["先在峰顶处把数组分成两段单调区间。", "升序段找第一个不小于 `target` 的位置，降序段找第一个不大于 `target` 的位置，候选只可能是这些位置和它们旁边一个。", "逐个比较绝对差；并列时选择数值更小的元素。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "两侧二分找邻近值"
    },

    /* ---------------- 16. 山脉数组下降段长度 ---------------- */
    {
      id: "br-mountain-descent-length",
      title: "山脉数组下降段的元素个数",
      difficulty: "简单",
      fn: "mountain_descent_length",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**山脉数组** `nums`（先严格递增、峰顶后再严格递减，峰顶不在两端），返回峰顶**右侧**（不含峰顶）的元素个数，也就是下降段的长度。",
      constraints: ["3 <= nums.length <= 100", "-500 <= nums[i] <= 1000", "nums 先严格递增后严格递减"],
      notes: ["峰顶 3 在右数第二个位置，右侧只有 2 一个元素。", "[1,2,1] 峰顶后面只有 1 个元素。", "[1,2,3,4,3,2] 峰顶 4 后面有 3、2 两个元素。"],
      gen: function (r, i) { return [mountainGen(r, i)]; },
      edges: [
        [[1, 2, 3, 2]],
        [[1, 2, 1]],
        [[1, 2, 3, 4, 3, 2]],
        [[1, 3, 2]],
        [[2, 3, 2, 1]],
        [[3, 4, 5, 4]]
      ],
      cpp: `int mountain_descent_length(vector<int>& nums) {
    // 峰顶右边都是严格递减的，下降段长度 = n - 1 - 峰顶下标
    int n = (int)nums.size();
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < nums[mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    return n - 1 - lo;
}`,
      py: `def mountain_descent_length(nums):
    # 峰顶右边都是严格递减的，下降段长度 = n - 1 - 峰顶下标
    n = len(nums)
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < nums[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    return n - 1 - lo`,
      idea: ["二分峰顶的方法：`nums[mid] < nums[mid+1]` 说明还在上坡，往右走；否则峰顶在 `mid` 或左边。", "找到峰顶下标后，右侧元素个数就是 `n - 1 - peak`。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "二分峰顶"
    },

    /* ---------------- 17. 谷底数组目标值的最小下标 ---------------- */
    {
      id: "br-valley-target-index",
      title: "谷底数组中目标值的最小下标",
      difficulty: "困难",
      fn: "valley_target_index",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**谷底数组** `nums`：它先严格递减、到达谷底后再严格递增，谷底不在两端。再给定整数 `target`，返回 `target` 在数组中出现的最小下标；不存在则返回 `-1`。同一个值可能同时出现在两侧山坡上。",
      constraints: ["3 <= nums.length <= 100", "0 <= nums[i] <= 1000", "nums 先严格递减后严格递增", "-500 <= target <= 2000"],
      notes: ["2 在左右两坡各出现一次，最小下标是 1。", "谷底 1 的下标是 2。", "4 不在数组里，返回 -1。"],
      gen: function (r, i) {
        const a = valleyGen(r, i);
        return [a, targetGen(r, i, a)];
      },
      edges: [
        [[3, 2, 1, 2, 3], 2],
        [[3, 2, 1, 2, 3], 1],
        [[3, 2, 1, 2, 3], 4],
        [[2, 1, 2], 1],
        [[5, 4, 3, 4, 5], 4],
        [[4, 3, 2, 3, 4], 2]
      ],
      cpp: `int valley_bottom(vector<int> nums) {
    // 与找峰顶对称：还在下坡（nums[mid] > nums[mid+1]）就往右走
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

int valley_target_index(vector<int>& nums, int target) {
    int n = (int)nums.size();
    int p = valley_bottom(nums);
    // 左坡 [0, p] 严格递减
    int l = 0, r = p;
    while (l <= r) {
        int m = (l + r) / 2;
        if (nums[m] == target) return m;
        if (nums[m] > target) l = m + 1;
        else r = m - 1;
    }
    // 右坡 [p+1, n-1] 严格递增
    l = p + 1;
    r = n - 1;
    while (l <= r) {
        int m = (l + r) / 2;
        if (nums[m] == target) return m;
        if (nums[m] < target) l = m + 1;
        else r = m - 1;
    }
    return -1;
}`,
      py: `def valley_bottom(nums):
    # 与找峰顶对称：还在下坡（nums[mid] > nums[mid+1]）就往右走
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    return lo


def valley_target_index(nums, target):
    n = len(nums)
    p = valley_bottom(nums)
    # 左坡 [0, p] 严格递减
    l, r = 0, p
    while l <= r:
        m = (l + r) // 2
        if nums[m] == target:
            return m
        if nums[m] > target:
            l = m + 1
        else:
            r = m - 1
    # 右坡 [p+1, n-1] 严格递增
    l, r = p + 1, n - 1
    while l <= r:
        m = (l + r) // 2
        if nums[m] == target:
            return m
        if nums[m] < target:
            l = m + 1
        else:
            r = m - 1
    return -1`,
      idea: ["谷底数组被谷底分成一段严格递减和一段严格递增。", "先用二分找到谷底下标：`nums[mid] > nums[mid+1]` 说明还在下坡。", "在左坡（降序）与右坡（升序）各做一次二分查找，先命中左坡的即为最小下标。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "找谷底 + 两侧二分"
    },

    /* ---------------- 18. 谷底数组目标值出现次数 ---------------- */
    {
      id: "br-valley-target-count",
      title: "谷底数组中目标值的出现次数",
      difficulty: "中等",
      fn: "valley_target_count",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**谷底数组** `nums`（先严格递减、谷底后再严格递增，谷底不在两端）和一个整数 `target`，统计 `target` 出现的次数（两侧山坡都严格单调，所以同一个值最多出现两次）。",
      constraints: ["3 <= nums.length <= 100", "0 <= nums[i] <= 1000", "nums 先严格递减后严格递增", "-500 <= target <= 2000"],
      notes: ["2 在左右两坡各出现一次，共 2 次。", "谷底 1 只出现 1 次。", "4 没出现过，次数是 0。"],
      gen: function (r, i) {
        const a = valleyGen(r, i);
        return [a, targetGen(r, i, a)];
      },
      edges: [
        [[3, 2, 1, 2, 3], 2],
        [[3, 2, 1, 2, 3], 1],
        [[3, 2, 1, 2, 3], 4],
        [[2, 1, 2], 2],
        [[5, 4, 3, 4, 5], 3],
        [[4, 3, 2, 3, 4], 2]
      ],
      cpp: `int valley_bottom_count(vector<int> nums) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

int valley_target_count(vector<int>& nums, int target) {
    int n = (int)nums.size();
    int p = valley_bottom_count(nums);
    int cnt = 0;
    // 左坡严格递减
    int l = 0, r = p;
    while (l <= r) {
        int m = (l + r) / 2;
        if (nums[m] == target) { cnt++; break; }
        if (nums[m] > target) l = m + 1;
        else r = m - 1;
    }
    // 右坡严格递增
    l = p + 1;
    r = n - 1;
    while (l <= r) {
        int m = (l + r) / 2;
        if (nums[m] == target) { cnt++; break; }
        if (nums[m] < target) l = m + 1;
        else r = m - 1;
    }
    return cnt;
}`,
      py: `def valley_bottom_count(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    return lo


def valley_target_count(nums, target):
    n = len(nums)
    p = valley_bottom_count(nums)
    cnt = 0
    # 左坡严格递减
    l, r = 0, p
    while l <= r:
        m = (l + r) // 2
        if nums[m] == target:
            cnt += 1
            break
        if nums[m] > target:
            l = m + 1
        else:
            r = m - 1
    # 右坡严格递增
    l, r = p + 1, n - 1
    while l <= r:
        m = (l + r) // 2
        if nums[m] == target:
            cnt += 1
            break
        if nums[m] < target:
            l = m + 1
        else:
            r = m - 1
    return cnt`,
      idea: ["谷底把数组分成降序、升序两段，同一个值在每段里最多出现一次。", "二分谷底之后，两段各查一次，命中就计一次。", "最多统计到 2 次。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "谷底两侧各查一次"
    },

    /* ---------------- 19. 谷底数组最接近的元素 ---------------- */
    {
      id: "br-valley-closest-value",
      title: "谷底数组中与目标最接近的元素",
      difficulty: "中等",
      fn: "valley_closest_value",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**谷底数组** `nums`（先严格递减、谷底后再严格递增，谷底不在两端）和一个整数 `target`，返回数组中与 `target` 绝对差最小的元素；并列时返回**较小**的那个。",
      constraints: ["3 <= nums.length <= 100", "0 <= nums[i] <= 1000", "nums 先严格递减后严格递增", "-500 <= target <= 2000"],
      notes: ["2 正好等于目标，返回 2。", "与 0 最近的是谷底 1。", "与 10 最近的是最大值 3。"],
      gen: function (r, i) {
        const a = valleyGen(r, i);
        return [a, targetGen(r, i, a)];
      },
      edges: [
        [[3, 2, 1, 2, 3], 2],
        [[3, 2, 1, 2, 3], 0],
        [[3, 2, 1, 2, 3], 10],
        [[2, 1, 2], 3],
        [[5, 4, 3, 4, 5], 1],
        [[4, 3, 2, 3, 4], 3]
      ],
      cpp: `int valley_closest_value(vector<int>& nums, int target) {
    int n = (int)nums.size();
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (nums[mid] > nums[mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    int bottom = lo;
    int best = nums[0];
    long long bd = (long long)nums[0] - target;
    if (bd < 0) bd = -bd;
    // 左坡降序 [0, bottom]：找第一个 <= target 的位置
    {
        int L = 0, R = bottom, l = L, r = R, pos = R + 1;
        while (l <= r) {
            int m = (l + r) / 2;
            if (nums[m] <= target) { pos = m; r = m - 1; }
            else l = m + 1;
        }
        for (int t = pos - 1; t <= pos; t++) {
            if (t < L || t > R) continue;
            long long d = (long long)nums[t] - target;
            if (d < 0) d = -d;
            if (d < bd || (d == bd && nums[t] < best)) { bd = d; best = nums[t]; }
        }
    }
    // 右坡升序 [bottom, n-1]（含谷底，重复处理也没关系）
    {
        int L = bottom, R = n - 1, l = L, r = R, pos = R + 1;
        while (l <= r) {
            int m = (l + r) / 2;
            if (nums[m] >= target) { pos = m; r = m - 1; }
            else l = m + 1;
        }
        for (int t = pos - 1; t <= pos; t++) {
            if (t < L || t > R) continue;
            long long d = (long long)nums[t] - target;
            if (d < 0) d = -d;
            if (d < bd || (d == bd && nums[t] < best)) { bd = d; best = nums[t]; }
        }
    }
    return best;
}`,
      py: `def valley_closest_value(nums, target):
    n = len(nums)
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    bottom = lo
    best = nums[0]
    bd = abs(nums[0] - target)
    # 左坡降序 [0, bottom]：找第一个 <= target 的位置
    L, R = 0, bottom
    l, r, pos = L, R, R + 1
    while l <= r:
        m = (l + r) // 2
        if nums[m] <= target:
            pos = m
            r = m - 1
        else:
            l = m + 1
    for t in (pos - 1, pos):
        if t < L or t > R:
            continue
        d = abs(nums[t] - target)
        if d < bd or (d == bd and nums[t] < best):
            bd = d
            best = nums[t]
    # 右坡升序 [bottom, n-1]（含谷底）
    L, R = bottom, n - 1
    l, r, pos = L, R, R + 1
    while l <= r:
        m = (l + r) // 2
        if nums[m] >= target:
            pos = m
            r = m - 1
        else:
            l = m + 1
    for t in (pos - 1, pos):
        if t < L or t > R:
            continue
        d = abs(nums[t] - target)
        if d < bd or (d == bd and nums[t] < best):
            bd = d
            best = nums[t]
    return best`,
      idea: ["先二分谷底，把数组拆成一段降序和一段升序。", "降序段找第一个不大于 `target` 的位置，升序段找第一个不小于 `target` 的位置，候选就是这些位置和相邻一个。", "比较绝对差，并列取较小值。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "两侧二分找邻近值"
    },

    /* ---------------- 20. 谷底数组第二小元素 ---------------- */
    {
      id: "br-valley-second-min",
      title: "谷底数组的第二小元素",
      difficulty: "简单",
      fn: "valley_second_min",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**谷底数组** `nums`：它先严格递减、到达谷底后再严格递增，谷底不在两端。返回数组中**第二小**的元素。",
      constraints: ["3 <= nums.length <= 100", "0 <= nums[i] <= 1000", "nums 先严格递减后严格递增"],
      notes: ["最小值是谷底 1，与它相邻的 2 是第二小。", "第二小是 2。", "最小值的两个邻居里较小的那个就是第二小。"],
      gen: function (r, i) { return [valleyGen(r, i)]; },
      edges: [
        [[3, 2, 1, 2, 3]],
        [[2, 1, 2]],
        [[5, 4, 3, 4, 5]],
        [[4, 3, 2, 3, 4]],
        [[10, 9, 8, 9, 10, 11]],
        [[3, 1, 2]]
      ],
      cpp: `int valley_second_min(vector<int>& nums) {
    // 谷底是最小值，它的两个邻居里较小的那个就是第二小
    int n = (int)nums.size();
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    int left = nums[lo - 1], right = nums[lo + 1];
    return left < right ? left : right;
}`,
      py: `def valley_second_min(nums):
    # 谷底是最小值，它的两个邻居里较小的那个就是第二小
    n = len(nums)
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    left, right = nums[lo - 1], nums[lo + 1]
    return left if left < right else right`,
      idea: ["谷底是整段数组的最小值。", "第二小只可能出现在谷底左边一格或右边一格（两段都严格单调）。", "二分出谷底下标，取两个邻居中较小的那个即可。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "二分谷底取邻居"
    },

    /* ---------------- 21. 每行各自旋转的矩阵中查找目标行 ---------------- */
    {
      id: "br-matrix-row-rotated-find",
      title: "每行各自旋转的矩阵中查找目标行",
      difficulty: "中等",
      fn: "matrix_row_rotated_find",
      params: [["mat", "int[][]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个矩阵 `mat`，它的每一行都是由一个**严格递增**数组左移若干位得到的（各行互不相同）。再给定整数 `target`，返回**第一个包含** `target` 的行下标；如果没有任何一行包含它，返回 `-1`。",
      constraints: ["1 <= mat.length, mat[i].length <= 8", "0 <= mat[i][j] <= 200", "同一行内元素互不相同", "-50 <= target <= 400"],
      notes: ["3 出现在第 0 行，返回 0。", "6 出现在第 1 行，返回 1。", "9 不在任何一行里，返回 -1。"],
      gen: function (r, i) {
        const rows = i % 8 === 0 ? 8 : r.int(1, 6);
        const cols = i % 8 === 1 ? 8 : r.int(1, 6);
        const mat = [];
        for (let k = 0; k < rows; k++) {
          const base = r.int(0, 120);
          const a = [];
          let cur = base;
          for (let c = 0; c < cols; c++) { a.push(cur); cur += r.int(1, 2); }
          const shift = r.int(0, cols - 1);
          mat.push(rot(a, shift));
        }
        let target;
        if (i % 3 === 0) {
          const row = r.int(0, rows - 1);
          target = mat[row][r.int(0, cols - 1)];
        } else {
          target = r.int(-40, 380);
        }
        return [mat, target];
      },
      edges: [
        [[[2, 3, 1], [5, 6, 4]], 3],
        [[[2, 3, 1], [5, 6, 4]], 6],
        [[[2, 3, 1], [5, 6, 4]], 9],
        [[[7]], 7],
        [[[3, 1, 2], [6, 4, 5]], 1],
        [[[3, 1, 2], [6, 4, 5]], 5]
      ],
      cpp: `bool rotated_row_contains(vector<int>& row, int target) {
    // 在「严格递增数组左移后」的行里判断 target 是否存在
    int n = (int)row.size();
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (row[mid] > row[hi]) lo = mid + 1;
        else hi = mid;
    }
    int p = lo;
    int minv = row[p], maxv = row[(p - 1 + n) % n];
    if (target < minv || target > maxv) return false;
    if (p == 0) {
        int l = 0, r = n - 1;
        while (l <= r) {
            int m = (l + r) / 2;
            if (row[m] == target) return true;
            if (row[m] < target) l = m + 1;
            else r = m - 1;
        }
        return false;
    }
    int l, r;
    if (target <= row[n - 1]) { l = p; r = n - 1; }
    else { l = 0; r = p - 1; }
    while (l <= r) {
        int m = (l + r) / 2;
        if (row[m] == target) return true;
        if (row[m] < target) l = m + 1;
        else r = m - 1;
    }
    return false;
}

int matrix_row_rotated_find(vector<vector<int>>& mat, int target) {
    // 逐行做一次旋转数组二分；第一个命中的行就是答案
    for (int i = 0; i < (int)mat.size(); i++) {
        if (rotated_row_contains(mat[i], target)) return i;
    }
    return -1;
}`,
      py: `def rotated_row_contains(row, target):
    # 在「严格递增数组左移后」的行里判断 target 是否存在
    n = len(row)
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if row[mid] > row[hi]:
            lo = mid + 1
        else:
            hi = mid
    p = lo
    minv, maxv = row[p], row[(p - 1 + n) % n]
    if target < minv or target > maxv:
        return False
    if p == 0:
        l, r = 0, n - 1
        while l <= r:
            m = (l + r) // 2
            if row[m] == target:
                return True
            if row[m] < target:
                l = m + 1
            else:
                r = m - 1
        return False
    if target <= row[n - 1]:
        l, r = p, n - 1
    else:
        l, r = 0, p - 1
    while l <= r:
        m = (l + r) // 2
        if row[m] == target:
            return True
        if row[m] < target:
            l = m + 1
        else:
            r = m - 1
    return False


def matrix_row_rotated_find(mat, target):
    # 逐行做一次旋转数组二分；第一个命中的行就是答案
    for i in range(len(mat)):
        if rotated_row_contains(mat[i], target):
            return i
    return -1`,
      idea: ["每一行都是一个「旋转过的升序序列」，可以独立地在其中二分查找。", "行内先二分旋转点，再按目标落在哪一段决定去前段还是后段二分。", "从第 0 行开始找，第一个命中的行下标就是答案；全都找不到返回 -1。"],
      time: "O(rows * log cols)",
      space: "O(1)",
      methodName: "逐行旋转二分"
    },

    /* ---------------- 22. 整体循环移位的矩阵中查找目标位置 ---------------- */
    {
      id: "br-matrix-flat-rotation-find",
      title: "整体循环移位的矩阵中查找目标位置",
      difficulty: "中等",
      fn: "matrix_flat_rotation_find",
      params: [["mat", "int[][]"], ["target", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个矩阵 `mat`：把它的所有元素按**行优先**顺序排成一列，这一列正好是一个严格递增数组左移若干位的结果。再给定整数 `target`，返回它在矩阵中的位置 `[row, col]`；如果不存在，返回 `[-1, -1]`。",
      constraints: ["1 <= mat.length, mat[i].length <= 8", "0 <= mat[i][j] <= 200", "所有元素互不相同", "矩阵按行优先展平后是某个严格递增数组的旋转", "-50 <= target <= 400"],
      notes: ["按行优先展平是 [3,4,5,6,1,2]，1 在第二行第二列，即 [1,1]。", "6 在第一行第二列，即 [1,0]。", "7 不在矩阵里，返回 [-1,-1]。"],
      gen: function (r, i) {
        const rows = i % 8 === 0 ? 8 : r.int(1, 6);
        const cols = i % 8 === 1 ? 8 : r.int(1, 6);
        const N = rows * cols;
        const base = r.int(0, 120);
        const sorted = [];
        for (let k = 0; k < N; k++) sorted.push(base + k);
        const shift = i % 5 === 0 ? 0 : r.int(0, N - 1);
        const flat = rot(sorted, shift);
        const mat = [];
        for (let k = 0; k < rows; k++) mat.push(flat.slice(k * cols, (k + 1) * cols));
        let target;
        if (i % 3 === 0) target = sorted[r.int(0, N - 1)];
        else if (i % 3 === 1) target = base + r.int(0, N - 1);
        else target = r.int(-40, base + N + 40);
        return [mat, target];
      },
      edges: [
        [[[3, 4, 5], [6, 1, 2]], 1],
        [[[3, 4, 5], [6, 1, 2]], 6],
        [[[3, 4, 5], [6, 1, 2]], 7],
        [[[9]], 9],
        [[[2, 3, 1]], 1],
        [[[7, 8, 1], [2, 3, 4]], 4]
      ],
      cpp: `int flat_get(vector<vector<int>> mat, int idx, int cols) {
    return mat[idx / cols][idx % cols];
}

vector<int> matrix_flat_rotation_find(vector<vector<int>>& mat, int target) {
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    int n = rows * cols;
    // 把矩阵当成一个长度 n 的旋转数组，先二分旋转点
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (flat_get(mat, mid, cols) > flat_get(mat, n - 1, cols)) lo = mid + 1;
        else hi = mid;
    }
    int p = lo;
    int minv = flat_get(mat, p, cols), maxv = flat_get(mat, (p - 1 + n) % n, cols);
    if (target < minv || target > maxv) {
        vector<int> none;
        none.push_back(-1);
        none.push_back(-1);
        return none;
    }
    int idx = -1;
    if (p == 0) {
        int l = 0, r = n - 1;
        while (l <= r) {
            int m = (l + r) / 2;
            int v = flat_get(mat, m, cols);
            if (v == target) { idx = m; break; }
            if (v < target) l = m + 1;
            else r = m - 1;
        }
    } else {
        int l, r;
        if (target <= flat_get(mat, n - 1, cols)) { l = p; r = n - 1; }
        else { l = 0; r = p - 1; }
        while (l <= r) {
            int m = (l + r) / 2;
            int v = flat_get(mat, m, cols);
            if (v == target) { idx = m; break; }
            if (v < target) l = m + 1;
            else r = m - 1;
        }
    }
    vector<int> ans;
    if (idx < 0) { ans.push_back(-1); ans.push_back(-1); }
    else { ans.push_back(idx / cols); ans.push_back(idx % cols); }
    return ans;
}`,
      py: `def flat_get(mat, idx, cols):
    return mat[idx // cols][idx % cols]


def matrix_flat_rotation_find(mat, target):
    rows, cols = len(mat), len(mat[0])
    n = rows * cols
    # 把矩阵当成一个长度 n 的旋转数组，先二分旋转点
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if flat_get(mat, mid, cols) > flat_get(mat, n - 1, cols):
            lo = mid + 1
        else:
            hi = mid
    p = lo
    minv, maxv = flat_get(mat, p, cols), flat_get(mat, (p - 1 + n) % n, cols)
    if target < minv or target > maxv:
        return [-1, -1]
    idx = -1
    if p == 0:
        l, r = 0, n - 1
        while l <= r:
            m = (l + r) // 2
            v = flat_get(mat, m, cols)
            if v == target:
                idx = m
                break
            if v < target:
                l = m + 1
            else:
                r = m - 1
    else:
        if target <= flat_get(mat, n - 1, cols):
            l, r = p, n - 1
        else:
            l, r = 0, p - 1
        while l <= r:
            m = (l + r) // 2
            v = flat_get(mat, m, cols)
            if v == target:
                idx = m
                break
            if v < target:
                l = m + 1
            else:
                r = m - 1
    if idx < 0:
        return [-1, -1]
    return [idx // cols, idx % cols]`,
      idea: ["行优先展平后整个矩阵就是一个旋转过的严格递增数组，问题回到一维旋转数组查找。", "用虚拟下标访问 `mat[idx / cols][idx % cols]`，二分旋转点后判断目标落在哪一段。", "找到的一维下标再换算成 `[row, col]`；不存在返回 `[-1, -1]`。"],
      time: "O(log(rows * cols))",
      space: "O(1)",
      methodName: "展平后的旋转二分"
    },

    /* ---------------- 23. 顺时针旋转九十度的方阵中查找目标 ---------------- */
    {
      id: "br-matrix-rot90-find",
      title: "顺时针旋转九十度的方阵中查找目标",
      difficulty: "困难",
      fn: "matrix_rot90_find",
      params: [["mat", "int[][]"], ["target", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个 `n x n` 矩阵 `mat`：它是由一个「每行严格递增、且下一行首元素大于上一行末元素」的方阵顺时针旋转 90 度得到的。于是 `mat` 的每一列都严格递增，而且左边一整列的元素都比右边一整列大。再给定 `target`，返回它的位置 `[row, col]`；不存在返回 `[-1, -1]`。",
      constraints: ["1 <= n <= 8", "0 <= mat[i][j] <= 200", "mat 由上述有序方阵顺时针旋转 90 度得到", "-50 <= target <= 400"],
      notes: ["每一列从上到下递增，第 1 列是 4、5、6，所以 5 在 [1,1]。", "左列 7、8、9 都比右列大，7 在 [0,0]。", "10 不在矩阵里，返回 [-1,-1]。"],
      gen: function (r, i) {
        const n = i % 9 === 0 ? 8 : r.int(1, 6);
        const base = r.int(0, 120);
        const orig = [];
        for (let k = 0; k < n; k++) {
          const row = [];
          for (let c = 0; c < n; c++) row.push(base + k * n + c);
          orig.push(row);
        }
        const mat = [];
        for (let r0 = 0; r0 < n; r0++) {
          const row = [];
          for (let c0 = 0; c0 < n; c0++) row.push(orig[n - 1 - c0][r0]);
          mat.push(row);
        }
        let target;
        if (i % 3 === 0) target = base + r.int(0, n * n - 1);
        else if (i % 3 === 1) target = r.int(0, base + n * n - 1);
        else target = r.int(-40, base + n + 40);
        return [mat, target];
      },
      edges: [
        [[[7, 4, 1], [8, 5, 2], [9, 6, 3]], 5],
        [[[7, 4, 1], [8, 5, 2], [9, 6, 3]], 7],
        [[[7, 4, 1], [8, 5, 2], [9, 6, 3]], 10],
        [[[5]], 5],
        [[[5]], 6],
        [[[6, 3, 0], [7, 4, 1], [8, 5, 2]], 3]
      ],
      cpp: `vector<int> matrix_rot90_find(vector<vector<int>>& mat, int target) {
    int n = (int)mat.size();
    vector<int> none;
    // 每一列自成一个递增区间；各列的值域随列号增大而减小，先二分定位列
    int col = -1;
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int low = mat[0][mid], high = mat[n - 1][mid];
        if (target < low) lo = mid + 1;
        else if (target > high) hi = mid - 1;
        else { col = mid; break; }
    }
    none.push_back(-1); none.push_back(-1);
    if (col == -1) return none;
    // 在定位到的列里普通二分
    int l = 0, r = n - 1;
    while (l <= r) {
        int mid = (l + r) / 2;
        if (mat[mid][col] == target) {
            vector<int> hit;
            hit.push_back(mid);
            hit.push_back(col);
            return hit;
        }
        if (mat[mid][col] < target) l = mid + 1;
        else r = mid - 1;
    }
    return none;
}`,
      py: `def matrix_rot90_find(mat, target):
    n = len(mat)
    # 每一列自成一个递增区间；各列的值域随列号增大而减小，先二分定位列
    col = -1
    lo, hi = 0, n - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        low, high = mat[0][mid], mat[n - 1][mid]
        if target < low:
            lo = mid + 1
        elif target > high:
            hi = mid - 1
        else:
            col = mid
            break
    if col == -1:
        return [-1, -1]
    # 在定位到的列里普通二分
    l, r = 0, n - 1
    while l <= r:
        mid = (l + r) // 2
        if mat[mid][col] == target:
            return [mid, col]
        if mat[mid][col] < target:
            l = mid + 1
        else:
            r = mid - 1
    return [-1, -1]`,
      idea: ["原方阵第 `i` 行旋转后变成第 `n-1-i` 列，所以新矩阵每一列都严格递增。", "原方阵的行号越大值越大，对应到新矩阵就是「列号越大值越小」：各列的值域互不重叠且递减。", "先按「目标是否落在某列的最小值与最大值之间」二分出列，再在列内二分出行。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "先定列再定行"
    },

    /* ---------------- 24. 每行各自旋转的矩阵中目标值的列号 ---------------- */
    {
      id: "br-matrix-row-rotated-columns",
      title: "每行各自旋转的矩阵中目标值的列号",
      difficulty: "中等",
      fn: "matrix_row_rotated_columns",
      params: [["mat", "int[][]"], ["target", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个矩阵 `mat`，它的每一行都是由一个**严格递增**数组左移若干位得到的。再给定整数 `target`，返回一个数组：第 `i` 个元素是 `target` 在第 `i` 行中的列下标，该行不包含 `target` 时填 `-1`。",
      constraints: ["1 <= mat.length, mat[i].length <= 8", "0 <= mat[i][j] <= 200", "同一行内元素互不相同", "-50 <= target <= 400"],
      notes: ["3 在第 0 行的第 1 列，第 1 行没有。", "6 只在第 1 行的第 1 列。", "9 两行都没有。"],
      gen: function (r, i) {
        const rows = i % 8 === 0 ? 8 : r.int(1, 6);
        const cols = i % 8 === 1 ? 8 : r.int(1, 6);
        const mat = [];
        for (let k = 0; k < rows; k++) {
          const base = r.int(0, 120);
          const a = [];
          let cur = base;
          for (let c = 0; c < cols; c++) { a.push(cur); cur += r.int(1, 2); }
          mat.push(rot(a, r.int(0, cols - 1)));
        }
        let target;
        if (i % 3 === 0) {
          const row = r.int(0, rows - 1);
          target = mat[row][r.int(0, cols - 1)];
        } else {
          target = r.int(-40, 380);
        }
        return [mat, target];
      },
      edges: [
        [[[2, 3, 1], [5, 6, 4]], 3],
        [[[2, 3, 1], [5, 6, 4]], 6],
        [[[2, 3, 1], [5, 6, 4]], 9],
        [[[7]], 7],
        [[[3, 1, 2], [6, 4, 5]], 2],
        [[[3, 1, 2], [6, 4, 5]], 4]
      ],
      cpp: `int rotated_row_index(vector<int>& row, int target) {
    // 返回 target 在「旋转过的升序行」里的下标，不存在返回 -1
    int n = (int)row.size();
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (row[mid] > row[hi]) lo = mid + 1;
        else hi = mid;
    }
    int p = lo;
    int minv = row[p], maxv = row[(p - 1 + n) % n];
    if (target < minv || target > maxv) return -1;
    if (p == 0) {
        int l = 0, r = n - 1;
        while (l <= r) {
            int m = (l + r) / 2;
            if (row[m] == target) return m;
            if (row[m] < target) l = m + 1;
            else r = m - 1;
        }
        return -1;
    }
    int l, r;
    if (target <= row[n - 1]) { l = p; r = n - 1; }
    else { l = 0; r = p - 1; }
    while (l <= r) {
        int m = (l + r) / 2;
        if (row[m] == target) return m;
        if (row[m] < target) l = m + 1;
        else r = m - 1;
    }
    return -1;
}

vector<int> matrix_row_rotated_columns(vector<vector<int>>& mat, int target) {
    // 对每一行分别做一次旋转数组里的二分查找
    vector<int> ans;
    for (int i = 0; i < (int)mat.size(); i++) ans.push_back(rotated_row_index(mat[i], target));
    return ans;
}`,
      py: `def rotated_row_index(row, target):
    # 返回 target 在「旋转过的升序行」里的下标，不存在返回 -1
    n = len(row)
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if row[mid] > row[hi]:
            lo = mid + 1
        else:
            hi = mid
    p = lo
    minv, maxv = row[p], row[(p - 1 + n) % n]
    if target < minv or target > maxv:
        return -1
    if p == 0:
        l, r = 0, n - 1
        while l <= r:
            m = (l + r) // 2
            if row[m] == target:
                return m
            if row[m] < target:
                l = m + 1
            else:
                r = m - 1
        return -1
    if target <= row[n - 1]:
        l, r = p, n - 1
    else:
        l, r = 0, p - 1
    while l <= r:
        m = (l + r) // 2
        if row[m] == target:
            return m
        if row[m] < target:
            l = m + 1
        else:
            r = m - 1
    return -1


def matrix_row_rotated_columns(mat, target):
    # 对每一行分别做一次旋转数组里的二分查找
    return [rotated_row_index(row, target) for row in mat]`,
      idea: ["每一行都是旋转过的升序序列，可以单独二分。", "行内先定位旋转点，再根据目标落在哪一段去对应区间二分。", "把所有行的结果按行顺序拼成一个数组返回，找不到的行填 -1。"],
      time: "O(rows * log cols)",
      space: "O(rows)",
      methodName: "逐行旋转二分"
    },

    /* ---------------- 25. 整体循环移位的矩阵中第 k 小 ---------------- */
    {
      id: "br-matrix-flat-rotation-kth",
      title: "整体循环移位的矩阵中第k小元素",
      difficulty: "简单",
      fn: "matrix_flat_rotation_kth",
      params: [["mat", "int[][]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个矩阵 `mat`：把它的所有元素按**行优先**顺序排成一列，这一列正好是一个严格递增数组左移若干位的结果。再给定整数 `k`（`1 <= k <= 元素总数`），返回整个矩阵中第 `k` 小的元素。",
      constraints: ["1 <= mat.length, mat[i].length <= 8", "0 <= mat[i][j] <= 200", "所有元素互不相同", "1 <= k <= mat 的元素总数", "矩阵按行优先展平后是某个严格递增数组的旋转"],
      notes: ["排序后是 1,2,3,4,5,6，第 1 小是 1。", "第 6 小是最大值 6。", "第 4 小是 4。"],
      gen: function (r, i) {
        const rows = i % 8 === 0 ? 8 : r.int(1, 6);
        const cols = i % 8 === 1 ? 8 : r.int(1, 6);
        const N = rows * cols;
        const base = r.int(0, 120);
        const sorted = [];
        for (let x = 0; x < N; x++) sorted.push(base + x);
        const flat = rot(sorted, i % 5 === 0 ? 0 : r.int(0, N - 1));
        const mat = [];
        for (let x = 0; x < rows; x++) mat.push(flat.slice(x * cols, (x + 1) * cols));
        return [mat, r.int(1, N)];
      },
      edges: [
        [[[3, 4, 5], [6, 1, 2]], 1],
        [[[3, 4, 5], [6, 1, 2]], 6],
        [[[3, 4, 5], [6, 1, 2]], 4],
        [[[9]], 1],
        [[[2, 3, 1]], 2],
        [[[7, 8, 1], [2, 3, 4]], 5]
      ],
      cpp: `int flat_kth_get(vector<vector<int>> mat, int idx, int cols) {
    return mat[idx / cols][idx % cols];
}

int matrix_flat_rotation_kth(vector<vector<int>>& mat, int k) {
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    int n = rows * cols;
    // 展平后是旋转数组：先二分出最小值的位置 p
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (flat_kth_get(mat, mid, cols) > flat_kth_get(mat, n - 1, cols)) lo = mid + 1;
        else hi = mid;
    }
    // 从最小值开始沿「环」数第 k 个就是第 k 小
    return flat_kth_get(mat, (lo + k - 1) % n, cols);
}`,
      py: `def flat_kth_get(mat, idx, cols):
    return mat[idx // cols][idx % cols]


def matrix_flat_rotation_kth(mat, k):
    rows, cols = len(mat), len(mat[0])
    n = rows * cols
    # 展平后是旋转数组：先二分出最小值的位置 p
    lo, hi = 0, n - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if flat_kth_get(mat, mid, cols) > flat_kth_get(mat, n - 1, cols):
            lo = mid + 1
        else:
            hi = mid
    # 从最小值开始沿「环」数第 k 个就是第 k 小
    return flat_kth_get(mat, (lo + k - 1) % n, cols)`,
      idea: ["行优先展平后整个矩阵是一个旋转过的严格递增数组。", "先二分出最小值所在的一维位置 `p`（也就是旋转点）。", "从 `p` 开始沿环形往后数第 `k` 个元素就是第 `k` 小，下标用 `(p + k - 1) % n` 换算回行列。"],
      time: "O(log(rows * cols))",
      space: "O(1)",
      methodName: "旋转后按环数"
    }
  ]
};
