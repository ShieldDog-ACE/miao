/* 喵站 · 题库 spec · 前缀和 · 前缀最值 / 后缀最值（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md：
 *   - 每题包含题面、输入生成器、C++ / Python 两份独立参考解；
 *   - 双语言参考解逐条交叉验证，check.js 全绿才算完成。
 *
 * 主题：前缀最大值（首次位置 / 和 / 出现次数 / 差值 / 极差）、后缀最小值、
 *      左右最大差、前缀和最大子段、前缀乘积符号、前缀众数位置。
 */
const TOPIC = "前缀和";

/* 常见用例形状：大部分是 n <= 100 的小值数组，少量小数组配大值（验证 long long） */
function genSmallArray(r, i) {
  if (i % 5 === 0) {
    const n = r.int(1, 8);
    return r.arr(n, -1000000000, 1000000000);
  }
  const n = r.int(1, 100);
  if (i % 5 === 1) return r.arr(n, -9, 9);
  if (i % 5 === 2) {
    const v = r.arr(n, -9, 9);
    v.sort(function (a, b) { return a - b; });
    return v;
  }
  if (i % 5 === 3) {
    const v = r.arr(n, -3, 3);
    v.sort(function (a, b) { return b - a; });
    return v;
  }
  return r.arr(n, 0, 5);
}

/* 小规模数组（平方级解法用）：n <= 40 */
function genTinyArray(r, i) {
  const n = r.int(1, 40);
  if (i % 3 === 0) return r.arr(n, -3, 3);
  if (i % 3 === 1) return r.arr(n, -10, 10);
  return r.arr(n, 0, 2);
}

module.exports = {
  topic: TOPIC,
  problems: [
    /* ================= 1. 前缀最大值首次出现的下标 ================= */
    {
      id: "pe-prefix-max-first-pos",
      title: "前缀最大值首次出现的下标",
      difficulty: "简单",
      fn: "prefix_max_first_pos",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个非空整数数组 `nums`，对每个下标 `i` ，取 `nums[0..i]` 中的最大值，返回它在这个前缀里**第一次出现**的下标。结果数组长度与 `nums` 相同。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["前缀最大值依次是 3、3、4、4、5，第一次出现的下标是 0、0、2、2、4。", "全是负数时，前缀最大值慢慢被更大的负数刷新：下标 0、1、1。", "只有一个元素，答案就是 [0]。"],
      gen: function (r, i) {
        return [genSmallArray(r, i)];
      },
      edges: [
        [[3, 1, 4, 1, 5]],
        [[-5, -2, -9]],
        [[7]],
        [[1, 2, 3]],
        [[2, 2, 2]]
      ],
      cpp: `vector<int> prefix_max_first_pos(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> ans(n, 0);
    // best 是目前最大值的值，pos 是它第一次出现的位置
    int best = nums[0], pos = 0;
    for (int i = 0; i < n; i++) {
        if (nums[i] > best) {
            best = nums[i];
            pos = i;
        }
        ans[i] = pos;
    }
    return ans;
}`,
      py: `def prefix_max_first_pos(nums):
    n = len(nums)
    ans = [0] * n
    # best 是目前最大值的值，pos 是它第一次出现的位置
    best = nums[0]
    pos = 0
    for i in range(n):
        if nums[i] > best:
            best = nums[i]
            pos = i
        ans[i] = pos
    return ans`,
      idea: ["从左往右扫描，维护当前前缀最大值以及它第一次出现的位置。", "只有遇到严格更大的元素才更新位置，然后把这个位置写进答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "一次扫描"
    },

    /* ================= 2. 所有前缀最大值之和 ================= */
    {
      id: "pe-prefix-max-sum",
      title: "所有前缀最大值之和",
      difficulty: "简单",
      fn: "prefix_max_sum",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个非空整数数组 `nums`，对每个下标 `i` 取 `nums[0..i]` 的最大值，返回这些前缀最大值的**总和**。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["答案可能超过 `int`，C++ 请用 `long long` 累加。"],
      notes: ["前缀最大值依次是 3、3、4、4、5，总和 19。", "全是负数时前缀最大值依次是 -5、-2、-2，总和 -9。", "递增数组 [1,2,3] 的前缀最大值是 1、2、3，总和 6。"],
      gen: function (r, i) {
        return [genSmallArray(r, i)];
      },
      edges: [
        [[3, 1, 4, 1, 5]],
        [[-5, -2, -9]],
        [[1, 2, 3]],
        [[1000000000, 1000000000, 1000000000]],
        [[7]]
      ],
      cpp: `long long prefix_max_sum(vector<int>& nums) {
    long long total = 0;
    int best = nums[0];
    for (int x : nums) {
        // best 是当前前缀最大值，直接累加
        if (x > best) best = x;
        total += best;
    }
    return total;
}`,
      py: `def prefix_max_sum(nums):
    total = 0
    best = nums[0]
    for x in nums:
        # best 是当前前缀最大值，直接累加
        if x > best:
            best = x
        total += best
    return total`,
      idea: ["扫描时维护前缀最大值。", "每扫过一个元素，就把当前前缀最大值累加进答案。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次扫描"
    },

    /* ================= 3. 每个前缀最大值的出现次数 ================= */
    {
      id: "pe-prefix-max-count",
      title: "每个前缀最大值的出现次数",
      difficulty: "简单",
      fn: "prefix_max_count",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个非空整数数组 `nums`，对每个下标 `i`，统计 `nums[0..i]` 中的最大值在这个前缀里**出现了多少次**。返回长度与 `nums` 相同的计数数组。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["每个前缀最大值都是 2，出现次数依次是 1、2、3。", "前缀最大值先是 3，后来 4 刷新，之后 4 又出现一次，计数依次是 1、1、2、1、2。", "只有一个元素，计数是 [1]。"],
      gen: function (r, i) {
        return [genSmallArray(r, i)];
      },
      edges: [
        [[2, 2, 2]],
        [[3, 1, 3, 4, 4]],
        [[1, 2, 1]],
        [[-1, -1, 0]],
        [[7]]
      ],
      cpp: `vector<int> prefix_max_count(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> ans(n, 0);
    // best 是前缀最大值，cnt 是它在当前前缀里出现的次数
    int best = nums[0], cnt = 1;
    ans[0] = 1;
    for (int i = 1; i < n; i++) {
        if (nums[i] > best) {
            best = nums[i];
            cnt = 1;
        } else if (nums[i] == best) {
            cnt++;
        }
        ans[i] = cnt;
    }
    return ans;
}`,
      py: `def prefix_max_count(nums):
    n = len(nums)
    ans = [0] * n
    # best 是前缀最大值，cnt 是它在这个前缀里出现的次数
    best = nums[0]
    cnt = 1
    ans[0] = 1
    for i in range(1, n):
        if nums[i] > best:
            best = nums[i]
            cnt = 1
        elif nums[i] == best:
            cnt += 1
        ans[i] = cnt
    return ans`,
      idea: ["维护前缀最大值 best 和它出现的次数 cnt。", "新元素更大时两者都重置，等于 best 时计数加一，其余情况不变。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "一次扫描"
    },

    /* ================= 4. 前缀最大值与当前元素的差之和 ================= */
    {
      id: "pe-prefix-max-gap-sum",
      title: "前缀最大值与当前元素的差之和",
      difficulty: "简单",
      fn: "prefix_max_gap_sum",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个非空整数数组 `nums`，对每个下标 `i` 计算 `nums[0..i]` 的最大值减去 `nums[i]`，返回所有这些差值的**总和**。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["答案可能超过 `int`，C++ 请用 `long long`。"],
      notes: ["[1,2,3] 里每个元素都是前缀最大值，差值全是 0。", "[3,1,4] 的差值是 0、2、0，总和 3。", "[5,4,3] 的差值是 0、1、2，总和 3。"],
      gen: function (r, i) {
        return [genSmallArray(r, i)];
      },
      edges: [
        [[1, 2, 3]],
        [[3, 1, 4]],
        [[5, 4, 3]],
        [[-1, -2, -3]],
        [[7]]
      ],
      cpp: `long long prefix_max_gap_sum(vector<int>& nums) {
    long long total = 0;
    int best = nums[0];
    for (int x : nums) {
        if (x > best) best = x;
        // 累加「前缀最大值 - 当前元素」
        total += (long long)best - x;
    }
    return total;
}`,
      py: `def prefix_max_gap_sum(nums):
    total = 0
    best = nums[0]
    for x in nums:
        if x > best:
            best = x
        # 累加「前缀最大值 - 当前元素」
        total += best - x
    return total`,
      idea: ["扫描并维护当前前缀最大值。", "每个位置把「前缀最大值 - 当前元素」累加进总和。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次扫描"
    },

    /* ================= 5. 每个前缀的最大值减最小值 ================= */
    {
      id: "pe-prefix-range-width",
      title: "每个前缀的最大值减最小值",
      difficulty: "中等",
      fn: "prefix_range_width",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个非空整数数组 `nums`，对每个下标 `i`，取 `nums[0..i]` 中的最大值与最小值，返回它们的差（即前缀的「极差」）。结果数组长度与 `nums` 相同。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["极差最大是 2 * 10^9，刚好在 `int` 范围内，但要注意别先溢出。"],
      notes: ["前缀极差依次是 0、1、2。", "[3,1,4,1,5] 的前缀极差是 0、2、3、3、4。", "全是负数时极差只会变大或不变。"],
      gen: function (r, i) {
        return [genSmallArray(r, i)];
      },
      edges: [
        [[1, 2, 3]],
        [[3, 1, 4, 1, 5]],
        [[-5, -2, -9]],
        [[7]],
        [[2, 2, 2]]
      ],
      cpp: `vector<int> prefix_range_width(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> ans(n, 0);
    // 同时维护前缀最大值与最小值
    int hi = nums[0], lo = nums[0];
    for (int i = 0; i < n; i++) {
        if (nums[i] > hi) hi = nums[i];
        if (nums[i] < lo) lo = nums[i];
        ans[i] = hi - lo;
    }
    return ans;
}`,
      py: `def prefix_range_width(nums):
    n = len(nums)
    ans = [0] * n
    # 同时维护前缀最大值与最小值
    hi = lo = nums[0]
    for i in range(n):
        if nums[i] > hi:
            hi = nums[i]
        if nums[i] < lo:
            lo = nums[i]
        ans[i] = hi - lo
    return ans`,
      idea: ["扫描时同时维护前缀最大值 hi 和前缀最小值 lo。", "每个位置的极差就是 hi - lo。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "双滚动变量"
    },

    /* ================= 6. 后缀最小值首次出现的下标 ================= */
    {
      id: "pe-suffix-min-first-pos",
      title: "后缀最小值首次出现的下标",
      difficulty: "简单",
      fn: "suffix_min_first_pos",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个非空整数数组 `nums`，对每个下标 `i`，取 `nums[i..n-1]` 中的最小值，返回它在整个数组中**第一次出现**的下标（也就是后缀里最靠左的那个最小值位置）。结果数组长度与 `nums` 相同。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["后缀最小值依次是 5、1、1、1、1，第一次出现的下标是 4、1、3、3、4。", "全是负数时后缀最小值一直是 -9，位置始终是 2。", "只有一个元素，答案就是 [0]。"],
      gen: function (r, i) {
        return [genSmallArray(r, i)];
      },
      edges: [
        [[3, 1, 4, 1, 5]],
        [[-5, -2, -9]],
        [[7]],
        [[2, 2, 2]],
        [[5, 4, 3]]
      ],
      cpp: `vector<int> suffix_min_first_pos(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> ans(n, 0);
    // 从右往左扫：相等时也把位置往左挪，这样拿到的是最靠左的最小值
    int best = nums[n - 1], pos = n - 1;
    ans[n - 1] = pos;
    for (int i = n - 2; i >= 0; i--) {
        if (nums[i] <= best) {
            best = nums[i];
            pos = i;
        }
        ans[i] = pos;
    }
    return ans;
}`,
      py: `def suffix_min_first_pos(nums):
    n = len(nums)
    ans = [0] * n
    # 从右往左扫：相等时也把位置往左挪，拿到最靠左的最小值
    best = nums[n - 1]
    pos = n - 1
    ans[n - 1] = pos
    for i in range(n - 2, -1, -1):
        if nums[i] <= best:
            best = nums[i]
            pos = i
        ans[i] = pos
    return ans`,
      idea: ["从最后一个元素开始往左扫描，维护后缀最小值及其最左出现位置。", "遇到小于等于当前最小值的元素就更新位置，这样相同最小值时保留更靠左的那个。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逆序扫描"
    },

    /* ================= 7. 所有后缀最小值之和 ================= */
    {
      id: "pe-suffix-min-sum",
      title: "所有后缀最小值之和",
      difficulty: "简单",
      fn: "suffix_min_sum",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个非空整数数组 `nums`，对每个下标 `i` 取 `nums[i..n-1]` 的最小值，返回这些后缀最小值的**总和**。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["答案可能超过 `int`，C++ 请用 `long long`。"],
      notes: ["后缀最小值依次是 5、1、1、1、1，总和 9。", "全是负数时后缀最小值一直是 -9，总和 -27。", "只有一个元素，总和就是它自己。"],
      gen: function (r, i) {
        return [genSmallArray(r, i)];
      },
      edges: [
        [[3, 1, 4, 1, 5]],
        [[-5, -2, -9]],
        [[7]],
        [[2, 2, 2]],
        [[5, 4, 3]]
      ],
      cpp: `long long suffix_min_sum(vector<int>& nums) {
    long long total = 0;
    int n = (int)nums.size();
    int best = nums[n - 1];
    // 从右往左维护后缀最小值并累加
    for (int i = n - 1; i >= 0; i--) {
        if (nums[i] < best) best = nums[i];
        total += best;
    }
    return total;
}`,
      py: `def suffix_min_sum(nums):
    total = 0
    n = len(nums)
    best = nums[n - 1]
    # 从右往左维护后缀最小值并累加
    for i in range(n - 1, -1, -1):
        if nums[i] < best:
            best = nums[i]
        total += best
    return total`,
      idea: ["从右往左扫描，维护当前位置到末尾的最小值。", "每一步把这个后缀最小值累加进总和。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "逆序扫描"
    },

    /* ================= 8. 后缀最小值的刷新次数 ================= */
    {
      id: "pe-suffix-min-refresh-count",
      title: "后缀最小值的刷新次数",
      difficulty: "简单",
      fn: "suffix_min_refresh_count",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "从右往左扫描数组：维护当前的后缀最小值（初始为最后一个元素），每当遇到一个**严格小于**它的元素，就记一次「刷新」。请返回刷新总次数（最后一个元素本身不算）。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["从右往左：5 -> 1 刷新一次，前面的 1、4、3 都不再严格变小，共 1 次。", "[1,2,3] 从右往左每次都在变小，刷新 2 次。", "非递增数组 [5,4,3] 从右往左不会再变小，返回 0。"],
      gen: function (r, i) {
        return [genSmallArray(r, i)];
      },
      edges: [
        [[3, 1, 4, 1, 5]],
        [[1, 2, 3]],
        [[5, 4, 3]],
        [[2, 2, 2]],
        [[-3, -1, -2]]
      ],
      cpp: `int suffix_min_refresh_count(vector<int>& nums) {
    int n = (int)nums.size();
    int best = nums[n - 1];
    int cnt = 0;
    // 从右往左，只有严格更小才算一次刷新
    for (int i = n - 2; i >= 0; i--) {
        if (nums[i] < best) {
            cnt++;
            best = nums[i];
        }
    }
    return cnt;
}`,
      py: `def suffix_min_refresh_count(nums):
    n = len(nums)
    best = nums[n - 1]
    cnt = 0
    # 从右往左，只有严格更小才算一次刷新
    for i in range(n - 2, -1, -1):
        if nums[i] < best:
            cnt += 1
            best = nums[i]
    return cnt`,
      idea: ["把最后一个元素当作初始后缀最小值。", "从右往左扫描，遇到严格更小的元素就计数加一并更新后缀最小值。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "逆序扫描"
    },

    /* ================= 9. 每个位置的左最大减右最小 ================= */
    {
      id: "pe-left-max-right-min",
      title: "每个位置的左最大减右最小",
      difficulty: "中等",
      fn: "left_max_right_min",
      params: [["nums", "int[]"]],
      ret: "long long[]",
      cases: 32,
      intro: "给定一个非空整数数组 `nums`。对每个下标 `i`，记 `leftMax[i] = max(nums[0..i])`、`rightMin[i] = min(nums[i..n-1])`，请返回数组 `ans`，其中 `ans[i] = leftMax[i] - rightMin[i]`。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["先正着扫一遍求 leftMax，再倒着扫一遍求 rightMin，最后逐位相减。"],
      notes: ["左最大是 3、3、4，右最小是 1、1、4，相减得到 2、2、0。", "递减数组 [5,4,3]：左最大全是 5，右最小全是 3，答案是 2、2、2。", "只有一个元素时，左右都等于它自己，答案是 0。"],
      gen: function (r, i) {
        return [genSmallArray(r, i)];
      },
      edges: [
        [[3, 1, 4]],
        [[5, 4, 3]],
        [[-1, 2, -3]],
        [[7]],
        [[1000000000, -1000000000]]
      ],
      cpp: `vector<long long> left_max_right_min(vector<int>& nums) {
    int n = (int)nums.size();
    vector<long long> leftMax(n, 0), rightMin(n, 0), ans(n, 0);
    // 正着扫一遍求前缀最大值
    long long cur = nums[0];
    for (int i = 0; i < n; i++) {
        if (nums[i] > cur) cur = nums[i];
        leftMax[i] = cur;
    }
    // 倒着扫一遍求后缀最小值
    cur = nums[n - 1];
    for (int i = n - 1; i >= 0; i--) {
        if (nums[i] < cur) cur = nums[i];
        rightMin[i] = cur;
    }
    for (int i = 0; i < n; i++) ans[i] = leftMax[i] - rightMin[i];
    return ans;
}`,
      py: `def left_max_right_min(nums):
    n = len(nums)
    left_max = [0] * n
    right_min = [0] * n
    ans = [0] * n
    # 正着扫一遍求前缀最大值
    cur = nums[0]
    for i in range(n):
        if nums[i] > cur:
            cur = nums[i]
        left_max[i] = cur
    # 倒着扫一遍求后缀最小值
    cur = nums[n - 1]
    for i in range(n - 1, -1, -1):
        if nums[i] < cur:
            cur = nums[i]
        right_min[i] = cur
    for i in range(n):
        ans[i] = left_max[i] - right_min[i]
    return ans`,
      idea: ["正着扫一遍得到每个位置的前缀最大值。", "倒着扫一遍得到每个位置的后缀最小值。", "逐位相减就是答案，差值可能到 2 * 10^9，用 `long long` 保存。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀最大 + 后缀最小"
    },

    /* ================= 10. 左右最大值之差的绝对值之和 ================= */
    {
      id: "pe-left-right-max-abs-sum",
      title: "左右最大值之差的绝对值之和",
      difficulty: "中等",
      fn: "left_right_max_abs_sum",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个非空整数数组 `nums`。对每个下标 `i`，记 `leftMax[i] = max(nums[0..i])`、`rightMax[i] = max(nums[i..n-1])`，请返回 `|leftMax[i] - rightMax[i]|` 的总和。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["前缀最大值和后缀最大值各扫一遍，再逐位取绝对差累加。"],
      notes: ["左最大是 3、3、4、4、5，右最大全是 5，绝对差 2、2、1、1、0，总和 6。", "递减数组 [5,4,3]：左最大全是 5，右最大是 5、4、3，总和 0+1+2 = 3。", "只有一个元素时差是 0。"],
      gen: function (r, i) {
        return [genSmallArray(r, i)];
      },
      edges: [
        [[3, 1, 4, 1, 5]],
        [[5, 4, 3]],
        [[-5, -2, -9]],
        [[7]],
        [[1, 2, 3]]
      ],
      cpp: `long long left_right_max_abs_sum(vector<int>& nums) {
    int n = (int)nums.size();
    vector<long long> leftMax(n, 0), rightMax(n, 0);
    long long cur = nums[0];
    for (int i = 0; i < n; i++) {
        if (nums[i] > cur) cur = nums[i];
        leftMax[i] = cur;
    }
    cur = nums[n - 1];
    for (int i = n - 1; i >= 0; i--) {
        if (nums[i] > cur) cur = nums[i];
        rightMax[i] = cur;
    }
    long long total = 0;
    for (int i = 0; i < n; i++) {
        long long d = leftMax[i] - rightMax[i];
        if (d < 0) d = -d;
        total += d;
    }
    return total;
}`,
      py: `def left_right_max_abs_sum(nums):
    n = len(nums)
    left_max = [0] * n
    right_max = [0] * n
    cur = nums[0]
    for i in range(n):
        if nums[i] > cur:
            cur = nums[i]
        left_max[i] = cur
    cur = nums[n - 1]
    for i in range(n - 1, -1, -1):
        if nums[i] > cur:
            cur = nums[i]
        right_max[i] = cur
    total = 0
    for i in range(n):
        total += abs(left_max[i] - right_max[i])
    return total`,
      idea: ["分别求出前缀最大值数组与后缀最大值数组。", "逐位求绝对差并累加，答案可能很大，用 `long long`。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀最大 + 后缀最大"
    },

    /* ================= 11. 左右最大值的较小者之和 ================= */
    {
      id: "pe-left-right-max-min-sum",
      title: "左右最大值的较小者之和",
      difficulty: "中等",
      fn: "left_right_max_min_sum",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个非空整数数组 `nums`。对每个下标 `i`，取 `max(nums[0..i])` 与 `max(nums[i..n-1])`，返回这两个值中**较小者**的总和。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["可以把每个位置理解成「只允许从这一刀分开时，左右两边都能看到的最高点」。"],
      notes: ["左最大是 3、3、4、4、5，右最大全是 5，较小者依次是 3、3、4、4、5，总和 19。", "递减数组 [5,4,3]：左最大全是 5，右最大是 5、4、3，较小者 5、4、3，总和 12。", "只有一个元素时答案就是它自己。"],
      gen: function (r, i) {
        return [genSmallArray(r, i)];
      },
      edges: [
        [[3, 1, 4, 1, 5]],
        [[5, 4, 3]],
        [[-5, -2, -9]],
        [[7]],
        [[1, 2, 3]]
      ],
      cpp: `long long left_right_max_min_sum(vector<int>& nums) {
    int n = (int)nums.size();
    vector<long long> leftMax(n, 0), rightMax(n, 0);
    long long cur = nums[0];
    for (int i = 0; i < n; i++) {
        if (nums[i] > cur) cur = nums[i];
        leftMax[i] = cur;
    }
    cur = nums[n - 1];
    for (int i = n - 1; i >= 0; i--) {
        if (nums[i] > cur) cur = nums[i];
        rightMax[i] = cur;
    }
    long long total = 0;
    for (int i = 0; i < n; i++) {
        if (leftMax[i] < rightMax[i]) total += leftMax[i];
        else total += rightMax[i];
    }
    return total;
}`,
      py: `def left_right_max_min_sum(nums):
    n = len(nums)
    left_max = [0] * n
    right_max = [0] * n
    cur = nums[0]
    for i in range(n):
        if nums[i] > cur:
            cur = nums[i]
        left_max[i] = cur
    cur = nums[n - 1]
    for i in range(n - 1, -1, -1):
        if nums[i] > cur:
            cur = nums[i]
        right_max[i] = cur
    total = 0
    for i in range(n):
        total += min(left_max[i], right_max[i])
    return total`,
      idea: ["正着扫出前缀最大值、倒着扫出后缀最大值。", "逐位取较小者累加即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀最大 + 后缀最大"
    },

    /* ================= 12. 连续子段的最小和 ================= */
    {
      id: "pe-min-subarray-sum",
      title: "连续子段的最小和",
      difficulty: "中等",
      fn: "min_subarray_sum",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个非空整数数组 `nums`，找出一个**非空连续子段**，使它的元素之和最小，返回这个最小和。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["这是最大子段和的镜像：把 Kadane 里的 `max` 换成 `min` 即可。"],
      notes: ["单个 -9 是最小的子段，返回 -9。", "全部加起来 -5-2-9 = -16 才是最小。", "全是正数时最小的子段只有一个元素，答案是 1。"],
      gen: function (r, i) {
        return [genSmallArray(r, i)];
      },
      edges: [
        [[3, 1, 4, 1, 5]],
        [[-5, -2, -9]],
        [[7]],
        [[-1, 2, -3]],
        [[2, 2, 2]]
      ],
      cpp: `long long min_subarray_sum(vector<int>& nums) {
    // cur 表示必须以当前元素结尾的最小子段和
    long long cur = nums[0], best = nums[0];
    for (int i = 1; i < (int)nums.size(); i++) {
        long long v = nums[i];
        if (cur > 0) cur = v;
        else cur += v;
        if (cur < best) best = cur;
    }
    return best;
}`,
      py: `def min_subarray_sum(nums):
    # cur 表示必须以当前元素结尾的最小子段和
    cur = best = nums[0]
    for i in range(1, len(nums)):
        v = nums[i]
        if cur > 0:
            cur = v
        else:
            cur += v
        if cur < best:
            best = cur
    return best`,
      idea: ["维护「以当前元素结尾的最小子段和」cur。", "如果 cur 大于 0，说明前面的负贡献已经不值钱，直接从当前元素重新开始；否则继续累加。", "过程中记录出现过的最小值。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "Kadane 镜像"
    },

    /* ================= 13. 长度至少为 L 的最大子段和 ================= */
    {
      id: "pe-max-subarray-len-at-least",
      title: "长度至少为 min_len 的最大子段和",
      difficulty: "中等",
      fn: "max_subarray_len_at_least",
      params: [["nums", "int[]"], ["min_len", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定非空整数数组 `nums` 和整数 `min_len`（`1 <= min_len <= nums.length`），请找出所有**长度至少为 `min_len`** 的非空连续子段，返回其中最大的元素之和。",
      constraints: ["1 <= nums.length <= 100", "1 <= min_len <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["固定子段右端点 i，左端点可以在 0..i-L 里任选；要让和最大，就要减掉这一段前缀和的最小值。"],
      notes: ["整段 1+2+3+4 = 10，长度 4，比 3+4=7 更大。", "负数数组里最好的长度至少 2 的子段是 -2 + -9 = -11。", "只有一个元素且 L=1，答案就是它自己。"],
      gen: function (r, i) {
        const nums = genSmallArray(r, i);
        const n = nums.length;
        return [nums, r.int(1, n)];
      },
      edges: [
        [[1, 2, 3, 4], 2],
        [[-5, -2, -9, -3], 2],
        [[5], 1],
        [[1, -2, 3, -4, 5], 3],
        [[2, 2], 2]
      ],
      cpp: `long long max_subarray_len_at_least(vector<int>& nums, int L) {
    int n = (int)nums.size();
    // 前缀和 pre[i] = nums[0] + ... + nums[i-1]
    vector<long long> pre(n + 1, 0);
    for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nums[i];
    // 右端点 i 固定时，左端点 j 最多到 i-L，贡献是 pre[i] - min(pre[0..i-L])
    long long minPre = pre[0];
    long long best = pre[L] - minPre;
    for (int i = L + 1; i <= n; i++) {
        if (pre[i - L] < minPre) minPre = pre[i - L];
        long long cur = pre[i] - minPre;
        if (cur > best) best = cur;
    }
    return best;
}`,
      py: `def max_subarray_len_at_least(nums, L):
    n = len(nums)
    # 前缀和 pre[i] = nums[0] + ... + nums[i-1]
    pre = [0] * (n + 1)
    for i in range(n):
        pre[i + 1] = pre[i] + nums[i]
    # 右端点 i 固定时，左端点 j 最多到 i-L
    min_pre = pre[0]
    best = pre[L] - min_pre
    for i in range(L + 1, n + 1):
        if pre[i - L] < min_pre:
            min_pre = pre[i - L]
        best = max(best, pre[i] - min_pre)
    return best`,
      idea: ["先求前缀和 `pre`，子段和就是两个前缀相减。", "固定右端点 i，合法的左端点前缀下标 j 满足 `j <= i - L`。", "维护这些合法前缀里的最小值，就能算出以 i 结尾的最优子段和。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和 + 滑动最小值"
    },

    /* ================= 14. 取得最大子段和的子段个数 ================= */
    {
      id: "pe-max-subarray-count",
      title: "取得最大子段和的子段个数",
      difficulty: "中等",
      fn: "count_max_subarray",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定非空整数数组 `nums`，先求出最大的非空连续子段和 `M`，再统计有多少个非空连续子段的和恰好等于 `M`。返回这个个数。",
      constraints: ["1 <= nums.length <= 40", "-100 <= nums[i] <= 100"],
      notes: ["最大和是 6（整段），只有一个子段能取到 6。", "最大和是 2，子段 [2]、[2,-2,2]、[2] 三个都能取到。", "全是负数时最大和是 -1，两个单元素 -1 都算。"],
      gen: function (r, i) {
        return [genTinyArray(r, i)];
      },
      edges: [
        [[1, 2, 3]],
        [[2, -2, 2]],
        [[-1, -1]],
        [[1]],
        [[-1, -2, -3]]
      ],
      cpp: `int count_max_subarray(vector<int>& nums) {
    int n = (int)nums.size();
    long long best = 0;
    bool has = false;
    // 第一遍：枚举所有子段，找出最大和
    for (int i = 0; i < n; i++) {
        long long s = 0;
        for (int j = i; j < n; j++) {
            s += nums[j];
            if (!has || s > best) {
                has = true;
                best = s;
            }
        }
    }
    // 第二遍：数一遍和等于 best 的子段个数
    int cnt = 0;
    for (int i = 0; i < n; i++) {
        long long s = 0;
        for (int j = i; j < n; j++) {
            s += nums[j];
            if (s == best) cnt++;
        }
    }
    return cnt;
}`,
      py: `def count_max_subarray(nums):
    n = len(nums)
    best = None
    # 第一遍：枚举所有子段，找出最大和
    for i in range(n):
        s = 0
        for j in range(i, n):
            s += nums[j]
            if best is None or s > best:
                best = s
    # 第二遍：数一遍和等于 best 的子段个数
    cnt = 0
    for i in range(n):
        s = 0
        for j in range(i, n):
            s += nums[j]
            if s == best:
                cnt += 1
    return cnt`,
      idea: ["n 不超过 40，两层循环枚举所有非空子段是完全够用的。", "第一遍求最大子段和 M，第二遍再数一遍和等于 M 的子段个数。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举所有子段"
    },

    /* ================= 15. 和为偶数的最长子段长度 ================= */
    {
      id: "pe-even-sum-longest",
      title: "和为偶数的最长子段长度",
      difficulty: "中等",
      fn: "even_sum_longest",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定非空整数数组 `nums`，请找出元素之和为**偶数**的非空连续子段，返回其中长度的最大值。如果不存在这样的子段，返回 `0`。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["两个前缀和的奇偶性相同，它们之间的子段和就是偶数；只记录每种奇偶性第一次出现的位置即可。"],
      notes: ["整段和 6 是偶数，长度 3，是最长的。", "只有一个奇数 1，没有任何偶数和子段，返回 0。", "只有一个偶数 2，它自己就是偶数和子段，长度 1。"],
      gen: function (r, i) {
        return [genSmallArray(r, i)];
      },
      edges: [
        [[1, 2, 3]],
        [[1]],
        [[2]],
        [[1, 1]],
        [[1, 2]]
      ],
      cpp: `int even_sum_longest(vector<int>& nums) {
    int n = (int)nums.size();
    // first[p] 是前缀奇偶性为 p 的最早前缀下标
    vector<int> first(2, -1);
    first[0] = 0;
    int parity = 0, best = 0;
    for (int i = 1; i <= n; i++) {
        int d = nums[i - 1] % 2;
        if (d < 0) d = -d;
        parity = (parity + d) % 2;
        if (first[parity] == -1) first[parity] = i;
        else {
            int len = i - first[parity];
            if (len > best) best = len;
        }
    }
    return best;
}`,
      py: `def even_sum_longest(nums):
    n = len(nums)
    # first[p] 是前缀奇偶性为 p 的最早前缀下标
    first = [0, -1]
    parity = 0
    best = 0
    for i in range(1, n + 1):
        d = nums[i - 1] % 2
        if d < 0:
            d = -d
        parity = (parity + d) % 2
        if first[parity] == -1:
            first[parity] = i
        else:
            best = max(best, i - first[parity])
    return best`,
      idea: ["子段 (j, i] 的和等于 pre[i] - pre[j]，为偶数当且仅当两个前缀奇偶性相同。", "从左往右扫前缀，记录每种奇偶性第一次出现的下标；之后再遇到同奇偶性就能得到一个最长的偶数和子段。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "前缀奇偶性"
    },

    /* ================= 16. 和能被 K 整除的最长子段 ================= */
    {
      id: "pe-divisible-k-longest",
      title: "和能被 k 整除的最长子段",
      difficulty: "中等",
      fn: "divisible_k_longest",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定非空整数数组 `nums` 和正整数 `k`（`2 <= k <= 6`），请找出元素之和能被 `k` 整除的非空连续子段，返回其中长度的最大值。如果不存在这样的子段，返回 `0`。",
      constraints: ["1 <= nums.length <= 100", "2 <= k <= 6", "-100 <= nums[i] <= 100"],
      points: ["两个前缀和对 K 的余数相同，它们之间的子段和就能被 K 整除。"],
      notes: ["整段和 6 能被 3 整除，长度 3 最长。", "[1,1] 的和是 2，能被 2 整除，长度 2。", "单个 4、6、8 都是偶数，整段长度 3 都能被 2 整除。"],
      gen: function (r, i) {
        const nums = genSmallArray(r, i);
        return [nums, r.int(2, 6)];
      },
      edges: [
        [[1, 2, 3], 3],
        [[1, 1], 2],
        [[1], 2],
        [[4, 6, 8], 2],
        [[2, 3, 3], 3]
      ],
      cpp: `int divisible_k_longest(vector<int>& nums, int K) {
    int n = (int)nums.size();
    // first[r] 是前缀和余数为 r 的最早前缀下标
    vector<int> first(K, -1);
    first[0] = 0;
    int mod = 0, best = 0;
    for (int i = 1; i <= n; i++) {
        mod = ((mod + nums[i - 1]) % K + K) % K;
        if (first[mod] == -1) first[mod] = i;
        else {
            int len = i - first[mod];
            if (len > best) best = len;
        }
    }
    return best;
}`,
      py: `def divisible_k_longest(nums, K):
    n = len(nums)
    # first[r] 是前缀和余数为 r 的最早前缀下标
    first = [-1] * K
    first[0] = 0
    mod = 0
    best = 0
    for i in range(1, n + 1):
        mod = ((mod + nums[i - 1]) % K + K) % K
        if first[mod] == -1:
            first[mod] = i
        else:
            best = max(best, i - first[mod])
    return best`,
      idea: ["子段和偶数同样看前缀余数：`pre[i] % K == pre[j] % K` 时中间子段和能被 K 整除。", "记录每个余数第一次出现的前缀下标，之后遇到相同余数就得到一段可被整除的子段。"],
      time: "O(n)",
      space: "O(K)",
      methodName: "前缀和取模"
    },

    /* ================= 17. 最大子段和与最小子段和之差 ================= */
    {
      id: "pe-max-minus-min-subarray",
      title: "最大子段和与最小子段和之差",
      difficulty: "中等",
      fn: "max_minus_min_subarray",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定非空整数数组 `nums`，分别求出最大的非空连续子段和与最小的非空连续子段和，返回两者之差（最大和减最小和）。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["跑两遍 Kadane：一遍求最大子段和，一遍求最小子段和。"],
      notes: ["最大子段和是 3，最小是 -2，差是 5。", "全是负数时最大和 -1、最小和 -6，差 5。", "只有一个元素时最大和等于最小和，差是 0。"],
      gen: function (r, i) {
        return [genSmallArray(r, i)];
      },
      edges: [
        [[1, -2, 3]],
        [[-1, -2, -3]],
        [[1, 2, 3]],
        [[5]],
        [[-5, 10, -5]]
      ],
      cpp: `long long max_minus_min_subarray(vector<int>& nums) {
    int n = (int)nums.size();
    // 第一遍 Kadane 求最大子段和
    long long curMax = nums[0], bestMax = nums[0];
    long long curMin = nums[0], bestMin = nums[0];
    for (int i = 1; i < n; i++) {
        long long v = nums[i];
        if (curMax < 0) curMax = v; else curMax += v;
        if (curMax > bestMax) bestMax = curMax;
        if (curMin > 0) curMin = v; else curMin += v;
        if (curMin < bestMin) bestMin = curMin;
    }
    return bestMax - bestMin;
}`,
      py: `def max_minus_min_subarray(nums):
    n = len(nums)
    cur_max = best_max = nums[0]
    cur_min = best_min = nums[0]
    for i in range(1, n):
        v = nums[i]
        cur_max = v if cur_max < 0 else cur_max + v
        if cur_max > best_max:
            best_max = cur_max
        cur_min = v if cur_min > 0 else cur_min + v
        if cur_min < best_min:
            best_min = cur_min
    return best_max - best_min`,
      idea: ["同时跑两个 Kadane：一个求最大子段和，一个求最小子段和。", "两者相减就是答案。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "双 Kadane"
    },

    /* ================= 18. 前缀乘积的符号序列 ================= */
    {
      id: "pe-prefix-sign-sequence",
      title: "前缀乘积的符号序列",
      difficulty: "简单",
      fn: "prefix_sign_sequence",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定非空整数数组 `nums`，对每个下标 `i`，取 `nums[0] * nums[1] * ... * nums[i]` 的符号：正数返回 `1`，负数返回 `-1`，乘积为 `0` 返回 `0`。请返回这个符号序列。",
      constraints: ["1 <= nums.length <= 100", "-3 <= nums[i] <= 3"],
      points: ["不需要真的把乘积算出来（会溢出），只要维护「当前符号」：遇到 0 变成 0，遇到负数翻转正负。"],
      notes: ["乘积依次是 1、-2、-6，符号是 1、-1、-1。", "一旦乘到 0，后面的前缀乘积就全是 0。", "三个 -1 的乘积依次是 -1、1、-1。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 3 === 0) return [r.arr(n, -3, 3)];
        if (i % 3 === 1) return [r.arr(n, 0, 2)];
        return [r.arr(n, -1, 1)];
      },
      edges: [
        [[1, -2, 3]],
        [[0, 5, -5]],
        [[-1, -1, -1]],
        [[2]],
        [[-3, 0, -3]]
      ],
      cpp: `vector<int> prefix_sign_sequence(vector<int>& nums) {
    vector<int> ans;
    int sign = 1;
    for (int x : nums) {
        if (x == 0) sign = 0;
        else if (sign != 0 && x < 0) sign = -sign;
        ans.push_back(sign);
    }
    return ans;
}`,
      py: `def prefix_sign_sequence(nums):
    ans = []
    sign = 1
    for x in nums:
        if x == 0:
            sign = 0
        elif sign != 0 and x < 0:
            sign = -sign
        ans.append(sign)
    return ans`,
      idea: ["维护当前前缀乘积的符号，初值为 1。", "乘到 0 之后符号永远是 0；否则每乘一个负数就把符号翻转一次。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "滚动符号"
    },

    /* ================= 19. 前缀乘积首次为负的位置 ================= */
    {
      id: "pe-prefix-first-negative",
      title: "前缀乘积首次为负的位置",
      difficulty: "简单",
      fn: "prefix_first_negative",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定非空整数数组 `nums`，从前往后求前缀乘积（`nums[0]`、`nums[0]*nums[1]`、……）。请返回**第一次出现负数**时的下标；如果所有前缀乘积都不是负数（含遇到 0 之后一直为 0 的情况），返回 `-1`。",
      constraints: ["1 <= nums.length <= 100", "-3 <= nums[i] <= 3"],
      points: ["只维护符号，不真的算乘积；遇到 0 之后符号不会再变负。"],
      notes: ["第一个前缀乘积 1 是正的，第二个 -2 是负的，下标 1。", "第一个前缀乘积 -1 就是负数，下标 0。", "全是正数，前缀乘积不会为负，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 3 === 0) return [r.arr(n, -3, 3)];
        if (i % 3 === 1) return [r.arr(n, 0, 3)];
        return [r.arr(n, -1, 1)];
      },
      edges: [
        [[1, -2, 3]],
        [[-1, -1]],
        [[1, 2, 3]],
        [[0, 5]],
        [[-1, 0, 1]]
      ],
      cpp: `int prefix_first_negative(vector<int>& nums) {
    int sign = 1;
    for (int i = 0; i < (int)nums.size(); i++) {
        int x = nums[i];
        if (x == 0) sign = 0;
        else if (sign != 0 && x < 0) sign = -sign;
        if (sign == -1) return i;
    }
    return -1;
}`,
      py: `def prefix_first_negative(nums):
    sign = 1
    for i, x in enumerate(nums):
        if x == 0:
            sign = 0
        elif sign != 0 and x < 0:
            sign = -sign
        if sign == -1:
            return i
    return -1`,
      idea: ["维护前缀乘积的符号。", "每乘一个元素更新符号，一旦符号是 -1 就立刻返回当前下标；扫完都没出现就返回 -1。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滚动符号"
    },

    /* ================= 20. 前缀乘积最大值 ================= */
    {
      id: "pe-prefix-product-max",
      title: "前缀乘积最大值",
      difficulty: "简单",
      fn: "prefix_product_max",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个长度不超过 16 的整数数组 `nums`，对每个下标 `i` 求前缀乘积 `nums[0] * ... * nums[i]`，返回其中**最大的一个**。",
      constraints: ["1 <= nums.length <= 16", "-4 <= nums[i] <= 4"],
      points: ["前缀乘积可能超过 `int`，C++ 请用 `long long`。"],
      notes: ["乘积依次是 1、2、6，最大值 6。", "乘积依次是 -2、6，最大值 6。", "遇到 0 之后乘积一直是 0，最大值是 0。"],
      gen: function (r, i) {
        const n = r.int(1, 16);
        if (i % 3 === 0) return [r.arr(n, -4, 4)];
        if (i % 3 === 1) return [r.arr(n, 1, 4)];
        const v = r.arr(n, -4, 4);
        if (i % 2 === 0) v[r.int(0, n - 1)] = 0;
        return [v];
      },
      edges: [
        [[1, 2, 3]],
        [[-2, -3]],
        [[0, 5]],
        [[2, -4, 3]],
        [[-4, -4]]
      ],
      cpp: `long long prefix_product_max(vector<int>& nums) {
    long long cur = 1;
    long long best = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        cur *= nums[i];
        if (i == 0 || cur > best) best = cur;
    }
    return best;
}`,
      py: `def prefix_product_max(nums):
    cur = 1
    best = 0
    for i, x in enumerate(nums):
        cur *= x
        if i == 0 or cur > best:
            best = cur
    return best`,
      idea: ["边扫描边累乘，维护当前前缀乘积。", "第一个位置直接作为初始最大值，之后每个前缀乘积都和最大值比较。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次累乘"
    },

    /* ================= 21. 每个前缀的众数值 ================= */
    {
      id: "pe-prefix-mode-value",
      title: "每个前缀的众数值",
      difficulty: "中等",
      fn: "prefix_mode_value",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定非空整数数组 `nums`（元素只在 `-3` 到 `3` 之间），对每个下标 `i` 求 `nums[0..i]` 中出现次数最多的值。若多个值并列，取**较小**的那个。返回每个前缀的众数值。",
      constraints: ["1 <= nums.length <= 40", "-3 <= nums[i] <= 3"],
      points: ["值域只有 7 种，用一个长度 7 的计数桶维护每个值在前缀里出现的次数即可。"],
      notes: ["前缀 [1] 众数是 1；[1,1] 众数是 1；[1,1,2] 众数是 1。", "前缀 [2] 众数是 2；[2,1] 两者并列，取较小值 1；[2,1,2] 里 2 出现两次，众数是 2。", "每个位置都只有一个数时，前缀一直在变长，并列时取更小的值。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        if (i % 3 === 0) return [r.arr(n, -3, 3)];
        if (i % 3 === 1) return [r.arr(n, -1, 1)];
        return [r.arr(n, 0, 2)];
      },
      edges: [
        [[1, 1, 2]],
        [[2, 1, 2]],
        [[3, 2, 1]],
        [[-1, -1, -2]],
        [[1]]
      ],
      cpp: `vector<int> prefix_mode_value(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> ans(n, 0);
    // 值域 -3..3 固定 7 个桶
    vector<int> cnt(7, 0);
    for (int i = 0; i < n; i++) {
        cnt[nums[i] + 3] += 1;
        // 次数最多；并列时下标更小（值更小）
        int bestIdx = 0;
        for (int k = 1; k < 7; k++) {
            if (cnt[k] > cnt[bestIdx]) bestIdx = k;
        }
        ans[i] = bestIdx - 3;
    }
    return ans;
}`,
      py: `def prefix_mode_value(nums):
    n = len(nums)
    ans = [0] * n
    # 值域 -3..3 固定 7 个桶
    cnt = [0] * 7
    for i in range(n):
        cnt[nums[i] + 3] += 1
        best = 0
        for k in range(1, 7):
            if cnt[k] > cnt[best]:
                best = k
        ans[i] = best - 3
    return ans`,
      idea: ["把值平移到非负后用 7 个计数桶维护每个前缀内各值出现次数。", "每加入一个元素就更新桶，然后从左到右找次数最多的桶；严格大于才更新，等价于并列取较小值。"],
      time: "O(7n)",
      space: "O(1)",
      methodName: "计数桶"
    },

    /* ================= 22. 前缀众数首次出现的位置 ================= */
    {
      id: "pe-prefix-mode-first-pos",
      title: "前缀众数首次出现的位置",
      difficulty: "中等",
      fn: "prefix_mode_first_pos",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定非空整数数组 `nums`（元素只在 `-3` 到 `3` 之间），对每个下标 `i` 先求 `nums[0..i]` 的众数（出现次数最多的值，并列取较小值），再返回这个众数在数组中**第一次出现**的下标。",
      constraints: ["1 <= nums.length <= 40", "-3 <= nums[i] <= 3"],
      notes: ["[2,1,2] 的众数依次是 2、1（并列取较小）、2，第一次出现位置是 0、1、0。", "[1,1,2] 的众数一直是 1，位置始终是 0。", "每个数都不一样时，众数并列取较小的那个，位置依次是 0、1、2。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        if (i % 3 === 0) return [r.arr(n, -3, 3)];
        if (i % 3 === 1) return [r.arr(n, -1, 1)];
        return [r.arr(n, 0, 2)];
      },
      edges: [
        [[2, 1, 2]],
        [[1, 1, 2]],
        [[3, 2, 1]],
        [[-1, -1, -2]],
        [[1]]
      ],
      cpp: `vector<int> prefix_mode_first_pos(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> ans(n, 0);
    vector<int> cnt(7, 0);
    vector<int> firstPos(7, -1);
    for (int i = 0; i < n; i++) {
        int idx = nums[i] + 3;
        if (firstPos[idx] == -1) firstPos[idx] = i;
        cnt[idx] += 1;
        // 出现次数最多；并列时下标更小（值更小）
        int bestIdx = 0;
        for (int k = 1; k < 7; k++) {
            if (cnt[k] > cnt[bestIdx]) bestIdx = k;
        }
        ans[i] = firstPos[bestIdx];
    }
    return ans;
}`,
      py: `def prefix_mode_first_pos(nums):
    n = len(nums)
    ans = [0] * n
    cnt = [0] * 7
    first_pos = [-1] * 7
    for i in range(n):
        idx = nums[i] + 3
        if first_pos[idx] == -1:
            first_pos[idx] = i
        cnt[idx] += 1
        best = 0
        for k in range(1, 7):
            if cnt[k] > cnt[best]:
                best = k
        ans[i] = first_pos[best]
    return ans`,
      idea: ["用计数桶维护每个值在当前前缀里的出现次数，同时记录每个值第一次出现的下标。", "每次找次数最多的桶（并列取更小的值），答案就是该值第一次出现的下标。"],
      time: "O(7n)",
      space: "O(1)",
      methodName: "计数桶"
    },

    /* ================= 23. 前缀和的最大值与最小值之差 ================= */
    {
      id: "pe-prefix-sum-range",
      title: "前缀和的最大值与最小值之差",
      difficulty: "中等",
      fn: "prefix_sum_range",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定非空整数数组 `nums`，考虑它的所有前缀和：空前缀的和记为 `0`，再加上 `nums[0]`、`nums[0..1]`、……、`nums[0..n-1]`。请返回这些前缀和中**最大值减最小值**的结果。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["空前缀的 0 也算一个前缀和；答案可能超过 `int`，C++ 用 `long long`。"],
      notes: ["前缀和是 0、3、4、8，最大 8、最小 0，差是 8。", "前缀和是 0、-5、-7、-16，最大 0、最小 -16，差是 16。", "只有一个元素 5 时，前缀和是 0 和 5，差是 5。"],
      gen: function (r, i) {
        return [genSmallArray(r, i)];
      },
      edges: [
        [[3, 1, 4]],
        [[-5, -2, -9]],
        [[1, -2, 3]],
        [[5]],
        [[2, -3, 4]]
      ],
      cpp: `long long prefix_sum_range(vector<int>& nums) {
    // 空前缀的和 0 也算在内，所以两个极值初值都是 0
    long long cur = 0, maxPre = 0, minPre = 0;
    for (int x : nums) {
        cur += x;
        if (cur > maxPre) maxPre = cur;
        if (cur < minPre) minPre = cur;
    }
    return maxPre - minPre;
}`,
      py: `def prefix_sum_range(nums):
    # 空前缀的和 0 也算在内，两个极值初值都是 0
    cur = 0
    max_pre = 0
    min_pre = 0
    for x in nums:
        cur += x
        if cur > max_pre:
            max_pre = cur
        if cur < min_pre:
            min_pre = cur
    return max_pre - min_pre`,
      idea: ["一边累加前缀和，一边维护前缀和的最大值与最小值（初值都取空前缀的 0）。", "扫描结束后两者相减就是答案。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次扫描取极值"
    },

    /* ================= 24. 前缀和最大值首次出现的位置 ================= */
    {
      id: "pe-prefix-sum-max-first-pos",
      title: "前缀和最大值首次出现的位置",
      difficulty: "简单",
      fn: "prefix_sum_max_first_pos",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定非空整数数组 `nums`，记 `pre[i] = nums[0] + nums[1] + ... + nums[i]`。请返回使 `pre[i]` 最大的最小下标 `i`。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["前缀和依次是 3、4、8、9、14，最大在最后，下标 4。", "全是负数时前缀和越来越小，最大就是第一个，下标 0。", "只有一个元素，答案是 0。"],
      gen: function (r, i) {
        return [genSmallArray(r, i)];
      },
      edges: [
        [[3, 1, 4, 1, 5]],
        [[-5, -2, -9]],
        [[7]],
        [[2, -3, 4]],
        [[-1, -2]]
      ],
      cpp: `int prefix_sum_max_first_pos(vector<int>& nums) {
    int n = (int)nums.size();
    long long cur = 0, best = 0;
    int pos = 0;
    for (int i = 0; i < n; i++) {
        cur += nums[i];
        // 只有严格更大才更新位置，保证取到最小下标
        if (i == 0 || cur > best) {
            best = cur;
            pos = i;
        }
    }
    return pos;
}`,
      py: `def prefix_sum_max_first_pos(nums):
    cur = 0
    best = 0
    pos = 0
    for i, x in enumerate(nums):
        cur += x
        # 只有严格更大才更新位置，保证取到最小下标
        if i == 0 or cur > best:
            best = cur
            pos = i
    return pos`,
      idea: ["边扫描边累加前缀和。", "只在严格更大时记录位置，这样最大值并列时保留最靠前的下标。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次扫描"
    },

    /* ================= 25. 后缀最大值数组 ================= */
    {
      id: "pe-suffix-max-array",
      title: "后缀最大值数组",
      difficulty: "简单",
      fn: "suffix_max_array",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个非空整数数组 `nums`，返回它的**后缀最大值数组** `ans`：`ans[i] = max(nums[i], nums[i+1], ..., nums[n-1])`。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["从右往左看，后缀最大值依次是 5、5、5、5、5（因为 5 在最后）。", "全是负数时后缀最大值从右往左递减：-2、-2、-9。", "递减数组 [5,4,3] 的后缀最大值就是它自己。"],
      gen: function (r, i) {
        return [genSmallArray(r, i)];
      },
      edges: [
        [[3, 1, 4, 1, 5]],
        [[-5, -2, -9]],
        [[7]],
        [[2, 2, 2]],
        [[5, 4, 3]]
      ],
      cpp: `vector<int> suffix_max_array(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> ans(n, 0);
    // 从右往左维护后缀最大值
    int best = nums[n - 1];
    for (int i = n - 1; i >= 0; i--) {
        if (nums[i] > best) best = nums[i];
        ans[i] = best;
    }
    return ans;
}`,
      py: `def suffix_max_array(nums):
    n = len(nums)
    ans = [0] * n
    # 从右往左维护后缀最大值
    best = nums[n - 1]
    for i in range(n - 1, -1, -1):
        if nums[i] > best:
            best = nums[i]
        ans[i] = best
    return ans`,
      idea: ["从最后一个元素开始，维护「当前位置到末尾的最大值」。", "倒着扫描，每步把当前后缀最大值写进答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逆序滚动最大值"
    }
  ]
};
