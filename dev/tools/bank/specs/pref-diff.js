/* 喵站 · 题库 spec · 前缀和 · 差分数组（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件围绕「差分」这一个工具展开：
 * 差分序列的构造与还原、二阶差分、区间加与多轮更新、环形区间加、区间覆盖次数、
 * 覆盖层数的各种统计、用差分把区间操作投影成两个端点……
 * 注意避开已有多份 spec 里同题面的题目：这里每题都换一个输出或换一种输入形状。
 */
const TOPIC = "前缀和";

/* 随机造 q 个区间加操作 [l, r, v]，保证 0 <= l <= r < n */
function makeOps(r, n, q, lo, hi) {
  const ops = [];
  for (let k = 0; k < q; k++) {
    const l = r.int(0, n - 1);
    const rr = r.int(l, n - 1);
    ops.push([l, rr, r.int(lo, hi)]);
  }
  return ops;
}

/* 随机造 q 个闭区间 [l, r]，保证 0 <= l <= r < n */
function makeIntervals(r, n, q) {
  const out = [];
  for (let k = 0; k < q; k++) {
    const l = r.int(0, n - 1);
    const rr = r.int(l, n - 1);
    out.push([l, rr]);
  }
  return out;
}

/* 造一批「都盖住同一个中心点 c」的区间，保证交集非空 */
function makeIntervalsAround(r, n, q, c) {
  const out = [];
  for (let k = 0; k < q; k++) {
    out.push([r.int(0, c), r.int(c, n - 1)]);
  }
  return out;
}

/* 把区间加操作作用到全零数组上，返回最终数组（只给 gen 挑目标值用） */
function applyOps(n, ops) {
  const d = new Array(n + 1).fill(0);
  for (let k = 0; k < ops.length; k++) {
    d[ops[k][0]] += ops[k][2];
    d[ops[k][1] + 1] -= ops[k][2];
  }
  const a = [];
  let cur = 0;
  for (let i = 0; i < n; i++) {
    cur += d[i];
    a.push(cur);
  }
  return a;
}

module.exports = {
  topic: TOPIC,
  problems: [
    /* ---------------- 1. 相邻元素的差序列 ---------------- */
    {
      id: "pd-adjacent-diff",
      title: "相邻元素的差序列",
      difficulty: "简单",
      fn: "adjacent_diff",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定长度至少为 `2` 的整数数组 `nums`，返回一个长度为 `nums.length - 1` 的数组 `ans`，其中 `ans[i] = nums[i+1] - nums[i]`。这就是差分序列里「去掉首项」的那一部分。",
      constraints: ["2 <= nums.length <= 100", "-1000 <= nums[i] <= 1000"],
      notes: ["3-1=2、6-3=3、10-6=4，得到 [2,3,4]。", "两个元素相等，差是 0。", "7-10=-3、9-7=2，得到 [-3,2]。"],
      gen: function (r, i) {
        const n = r.int(2, 100);
        if (i % 3 === 0) return [r.arr(n, -9, 9)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, 0, 1)];
      },
      edges: [
        [[1, 3, 6, 10]],
        [[5, 5]],
        [[10, 7, 9]],
        [[-3, 0, 4]]
      ],
      cpp: `vector<int> adjacent_diff(vector<int>& nums) {
    // 依次计算后一个元素减前一个元素，长度比原数组少 1
    vector<int> ans;
    for (int i = 1; i < (int)nums.size(); i++) ans.push_back(nums[i] - nums[i - 1]);
    return ans;
}`,
      py: `def adjacent_diff(nums):
    # 依次计算后一个元素减前一个元素，长度比原数组少 1
    ans = []
    for i in range(1, len(nums)):
        ans.append(nums[i] - nums[i - 1])
    return ans`,
      idea: ["从下标 1 开始遍历，每次用当前元素减去前一个元素。", "把每个差按顺序放进答案数组，得到的长度是 `n-1`。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "一次遍历求差"
    },

    /* ---------------- 2. 由差分数组还原后的最大值 ---------------- */
    {
      id: "pd-restore-max",
      title: "由差分数组还原后的最大值",
      difficulty: "简单",
      fn: "restore_max_value",
      params: [["diff", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非空差分数组 `diff`，它满足 `diff[0] = nums[0]`、`diff[i] = nums[i] - nums[i-1]`。请先还原出原数组 `nums`，再返回 `nums` 里的**最大值**。",
      constraints: ["1 <= diff.length <= 60", "-10^6 <= diff[i] <= 10^6", "还原后每个元素都在 int 范围内"],
      notes: ["前缀和依次是 1、3、6，最大值是 6。", "前缀和依次是 -5、-5、-5，最大值是 -5。", "前缀和依次是 2、1、5，最大值是 5。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        if (i % 3 === 0) return [r.arr(n, -100, 100)];
        if (i % 3 === 1) return [r.arr(n, -1000000, 1000000)];
        return [r.arr(n, 0, 1)];
      },
      edges: [
        [[1, 2, 3]],
        [[-5, 0, 0]],
        [[2, -1, 4]],
        [[7]]
      ],
      cpp: `int restore_max_value(vector<int>& diff) {
    // 对差分做前缀和就得到原数组，一边累加一边维护最大值
    long long cur = 0;
    long long best = 0;
    for (int i = 0; i < (int)diff.size(); i++) {
        cur += diff[i];
        if (i == 0 || cur > best) best = cur;
    }
    return (int)best;
}`,
      py: `def restore_max_value(diff):
    # 对差分做前缀和就是原数组，一边累加一边维护最大值
    cur = 0
    best = diff[0]
    for i, x in enumerate(diff):
        cur += x
        if i == 0 or cur > best:
            best = cur
    return best`,
      idea: ["差分数组的前缀和就是原数组：`nums[i] = diff[0] + diff[1] + ... + diff[i]`。", "一边做前缀和一边记录出现过的最大值，扫完就得到答案。", "注意最大值可能比 0 还小，不能用 0 当初始值。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "前缀和 + 维护最大值"
    },

    /* ---------------- 3. 由二阶差分还原数组 ---------------- */
    {
      id: "pd-restore-from-second-diff",
      title: "由二阶差分还原数组",
      difficulty: "中等",
      fn: "restore_from_second_diff",
      params: [["d2", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "二阶差分的定义：先写出 `nums` 的差分 `d`（`d[0] = nums[0]`，`d[i] = nums[i] - nums[i-1]`），再对 `d` 求一次差分得到 `d2`（`d2[0] = d[0]`，`d2[i] = d[i] - d[i-1]`）。给定非空二阶差分数组 `d2`，返回原数组 `nums`。",
      constraints: ["1 <= d2.length <= 60", "-10000 <= d2[i] <= 10000", "还原后每个元素的绝对值不超过 10^9"],
      notes: ["一次前缀和得 d = [1,1,1]，再做一次前缀和得 nums = [1,2,3]。", "只有一个元素，它自己就是原数组。", "一次前缀和得 d = [2,2,3]，再做前缀和得 [2,4,7]。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        if (i % 3 === 0) return [r.arr(n, -5, 5)];
        if (i % 3 === 1) return [r.arr(n, -10000, 10000)];
        return [r.arr(n, 0, 2)];
      },
      edges: [
        [[1, 0, 0]],
        [[5]],
        [[2, 0, 1]],
        [[0, 0, 0, 0]]
      ],
      cpp: `vector<int> restore_from_second_diff(vector<int>& d2) {
    // 第一次前缀和把二阶差分还原成差分，第二次前缀和还原成原数组
    vector<int> nums;
    long long d = 0, cur = 0;
    for (int x : d2) {
        d += x;
        cur += d;
        nums.push_back((int)cur);
    }
    return nums;
}`,
      py: `def restore_from_second_diff(d2):
    # 第一次前缀和把二阶差分还原成差分，第二次前缀和还原成原数组
    nums = []
    d = 0
    cur = 0
    for x in d2:
        d += x
        cur += d
        nums.append(cur)
    return nums`,
      idea: ["二阶差分就是「连续做两次差分」，所以还原时连续做两次前缀和。", "第一次前缀和得到差分数组 `d`，第二次前缀和得到原数组 `nums`。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "两次前缀和"
    },

    /* ---------------- 4. 相邻元素的最大跌幅 ---------------- */
    {
      id: "pd-max-drop",
      title: "相邻元素的最大跌幅",
      difficulty: "简单",
      fn: "max_adjacent_drop",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定长度至少为 `2` 的整数数组 `nums`。相邻两步之间的**跌幅**定义为 `nums[i-1] - nums[i]`（只有下降时才是正数）。返回所有相邻两步里最大的跌幅；如果数组始终没有下降，返回 `0`。",
      constraints: ["2 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["5 到 3 跌了 2，8 到 1 跌了 7，最大跌幅是 7。", "两个元素相等，跌幅是 0。", "3 到 1 跌了 2。"],
      gen: function (r, i) {
        const n = r.int(2, 100);
        if (i % 3 === 0) return [r.arr(n, -9, 9)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000)];
        const v = r.arr(n, 0, 5);
        v.sort(function (a, b) { return a - b; });
        return [v];
      },
      edges: [
        [[5, 3, 8, 1]],
        [[1, 1]],
        [[3, 1]],
        [[10, 20, 30]],
        [[-1, -5]]
      ],
      cpp: `int max_adjacent_drop(vector<int>& nums) {
    // 只看下降的那一步，跌得越多说明 nums[i-1]-nums[i] 越大
    int best = 0;
    for (int i = 1; i < (int)nums.size(); i++) {
        long long drop = (long long)nums[i - 1] - nums[i];
        if (drop > best) best = (int)drop;
    }
    return best;
}`,
      py: `def max_adjacent_drop(nums):
    # 只看下降的那一步，跌得越多 nums[i-1]-nums[i] 越大
    best = 0
    for i in range(1, len(nums)):
        drop = nums[i - 1] - nums[i]
        if drop > best:
            best = drop
    return best`,
      idea: ["一次遍历所有相邻对，算出「前一个减后一个」。", "只有结果是正数才代表下跌，用它与当前最大跌幅比较。", "全程没有下跌时答案为 0。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },

    /* ---------------- 5. 数组中的变化点下标 ---------------- */
    {
      id: "pd-change-points",
      title: "数组中的变化点下标",
      difficulty: "简单",
      fn: "change_points",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定非空整数数组 `nums`，把所有满足 `nums[i] != nums[i-1]` 的下标 `i`（`i >= 1`）按升序放进数组返回。如果所有元素都一样，返回空数组。",
      constraints: ["1 <= nums.length <= 100", "-1000 <= nums[i] <= 1000"],
      notes: ["下标 2 处 1 变成 2，下标 4 处 2 变成 3，答案是 [2,4]。", "只有一个元素，没有变化点，返回空数组。", "三个元素两两不同，变化点是 [1,2]。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 3 === 0) return [r.arr(n, 0, 1)];
        if (i % 3 === 1) return [r.arr(n, -9, 9)];
        return [r.arr(n, -1000, 1000)];
      },
      edges: [
        [[1, 1, 2, 2, 3]],
        [[5]],
        [[1, 2, 1]],
        [[4, 4, 4, 4]]
      ],
      cpp: `vector<int> change_points(vector<int>& nums) {
    // 差分不为 0 的位置就是变化点
    vector<int> ans;
    for (int i = 1; i < (int)nums.size(); i++) {
        if (nums[i] != nums[i - 1]) ans.push_back(i);
    }
    return ans;
}`,
      py: `def change_points(nums):
    # 差分不为 0 的位置就是变化点
    ans = []
    for i in range(1, len(nums)):
        if nums[i] != nums[i - 1]:
            ans.append(i)
    return ans`,
      idea: ["从下标 1 开始扫，等价于看差分 `nums[i] - nums[i-1]` 是否为 0。", "不为 0 就说明元素在这里发生了变化，把下标收集起来。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "差分判变化"
    },

    /* ---------------- 6. 差分序列正项之和 ---------------- */
    {
      id: "pd-diff-positive-sum",
      title: "差分序列正项之和",
      difficulty: "简单",
      fn: "sum_positive_diff",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定非空整数数组 `nums`，定义差分 `d[0] = nums[0]`、`d[i] = nums[i] - nums[i-1]`。返回 `d` 中所有**正数**之和（负数与 0 不参与）。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["差分是 [1,2,-1,4]，正项之和 1+2+4 = 7。", "差分是 [-1,-1]，没有正项，答案是 0。", "差分是 [2,3]，正项之和 2+3 = 5。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 4 === 0) return [r.arr(r.int(1, 30), -1000000000, 1000000000)];
        if (i % 3 === 0) return [r.arr(n, -9, 9)];
        if (i % 3 === 1) return [r.arr(n, 0, 5)];
        return [r.arr(n, -5, 5)];
      },
      edges: [
        [[1, 3, 2, 6]],
        [[-1, -2]],
        [[2, 5]],
        [[1000000000, -1000000000]]
      ],
      cpp: `long long sum_positive_diff(vector<int>& nums) {
    // 差分 d[0] = nums[0]，之后每项是相邻两数之差；只把正项加起来
    long long total = 0;
    if ((long long)nums[0] > 0) total += nums[0];
    for (int i = 1; i < (int)nums.size(); i++) {
        long long d = (long long)nums[i] - nums[i - 1];
        if (d > 0) total += d;
    }
    return total;
}`,
      py: `def sum_positive_diff(nums):
    # 差分 d[0] = nums[0]，之后每项是相邻差；只把正项加起来
    total = 0
    if nums[0] > 0:
        total += nums[0]
    for i in range(1, len(nums)):
        d = nums[i] - nums[i - 1]
        if d > 0:
            total += d
    return total`,
      idea: ["差分序列的首项就是 `nums[0]`，其余各项是相邻元素之差。", "逐项判断，只把大于 0 的差累加进答案。", "答案可能超出 int 范围，用 64 位整数接。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历累加"
    },

    /* ---------------- 7. 差分序列绝对值之和 ---------------- */
    {
      id: "pd-diff-total-variation",
      title: "差分序列绝对值之和",
      difficulty: "简单",
      fn: "total_variation",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定非空整数数组 `nums`，定义差分 `d[0] = nums[0]`、`d[i] = nums[i] - nums[i-1]`，返回 `|d[0]| + |d[1]| + ... + |d[n-1]|`（这个量也叫数组的总变差）。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["差分是 [1,2,3,4]，绝对值之和 10。", "只有一个 -5，绝对值之和 5。", "差分是 [2,0,0]，绝对值之和 2。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 4 === 0) return [r.arr(r.int(1, 30), -1000000000, 1000000000)];
        if (i % 3 === 0) return [r.arr(n, -9, 9)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, 0, 1)];
      },
      edges: [
        [[1, 3, 6, 10]],
        [[-5]],
        [[2, 2, 2]],
        [[-1000000000, 1000000000]]
      ],
      cpp: `long long total_variation(vector<int>& nums) {
    // 首项单独取绝对值，其余项是相邻差，逐个取绝对值累加
    long long total = nums[0] < 0 ? -(long long)nums[0] : nums[0];
    for (int i = 1; i < (int)nums.size(); i++) {
        long long d = (long long)nums[i] - nums[i - 1];
        total += (d < 0 ? -d : d);
    }
    return total;
}`,
      py: `def total_variation(nums):
    # 首项单独取绝对值，其余是相邻差，逐个取绝对值累加
    total = abs(nums[0])
    for i in range(1, len(nums)):
        total += abs(nums[i] - nums[i - 1])
    return total`,
      idea: ["总变差就是差分序列每一项取绝对值后求和。", "首项 `nums[0]` 单独处理，后面每一项用相邻差再取绝对值。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历累加"
    },

    /* ---------------- 8. 由差分数组求指定位置的值 ---------------- */
    {
      id: "pd-restore-single-index",
      title: "由差分数组求指定位置的值",
      difficulty: "简单",
      fn: "restore_value_at",
      params: [["diff", "int[]"], ["idx", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定非空差分数组 `diff`（`diff[0] = nums[0]`，`diff[i] = nums[i] - nums[i-1]`）和一个下标 `idx`，返回还原后原数组在该位置的值 `nums[idx]`。不需要把整个数组还原出来。",
      constraints: ["1 <= diff.length <= 100", "-1000 <= diff[i] <= 1000", "0 <= idx < diff.length"],
      notes: ["nums[2] = 1+2+3 = 6。", "只有一个元素，nums[0] 就等于 diff[0]。", "前缀和 -2+0+0 = -2。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        return [r.arr(n, -1000, 1000), r.int(0, n - 1)];
      },
      edges: [
        [[1, 2, 3, 4], 2],
        [[5], 0],
        [[-2, 0, 0], 2],
        [[-1, -1], 1]
      ],
      cpp: `int restore_value_at(vector<int>& diff, int idx) {
    // nums[idx] 就是差分数组前 idx+1 项的和
    long long sum = 0;
    for (int i = 0; i <= idx; i++) sum += diff[i];
    return (int)sum;
}`,
      py: `def restore_value_at(diff, idx):
    # nums[idx] 就是差分数组前 idx+1 项的和
    total = 0
    for i in range(idx + 1):
        total += diff[i]
    return total`,
      idea: ["由差分还原数组靠前缀和：`nums[idx] = diff[0] + ... + diff[idx]`。", "只加到 `idx` 为止，后面的项不用管。"],
      time: "O(idx)",
      space: "O(1)",
      methodName: "前缀和到指定位置"
    },

    /* ---------------- 9. 区间加后数组是否单调不减 ---------------- */
    {
      id: "pd-range-add-monotone",
      title: "区间加后数组是否单调不减",
      difficulty: "简单",
      fn: "range_add_monotone",
      params: [["n", "int"], ["ops", "int[][]"]],
      ret: "bool",
      cases: 32,
      intro: "一开始有一个长度为 `n`、元素全为 `0` 的数组。按顺序执行 `ops` 中的操作，`ops[k] = [l, r, v]` 表示把下标 `l` 到 `r`（含两端）的每个元素都加上 `v`。所有操作做完后，判断整个数组是否**单调不减**（每个元素都不小于前一个元素）。`n = 1` 时视为单调不减。",
      constraints: ["1 <= n <= 60", "1 <= ops.length <= 20", "0 <= l <= r < n", "-1000 <= v <= 1000"],
      notes: ["数组变成 [5,5,5,0,0]，末尾从 5 掉到 0，不是单调不减。", "数组变成 [3,3,3]，单调不减。", "只有一个元素 -7，视为单调不减。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const q = r.int(1, 20);
        if (i % 4 === 0) {
          /* 造一批必然不降的操作：只加最右边一段，或者整体加 */
          const ops = [];
          const cnt = r.int(1, 10);
          for (let k = 0; k < cnt; k++) {
            const l = r.int(0, n - 1);
            ops.push([l, r.int(l, n - 1), r.int(0, 1000)]);
          }
          return [n, ops];
        }
        return [n, makeOps(r, n, q, -1000, 1000)];
      },
      edges: [
        [5, [[0, 2, 5]]],
        [3, [[0, 2, 3]]],
        [1, [[0, 0, -7]]],
        [4, [[1, 3, -2], [1, 2, 2]]],
        [2, [[0, 1, 4], [0, 0, -9]]]
      ],
      cpp: `bool range_add_monotone(int n, vector<vector<int>>& ops) {
    // 先差分记录所有区间加，再前缀和还原数组，逐个检查是否不小于前一个
    vector<long long> d(n + 1, 0);
    for (auto& op : ops) {
        d[op[0]] += op[2];
        d[op[1] + 1] -= op[2];
    }
    long long cur = 0, prev = 0;
    for (int i = 0; i < n; i++) {
        cur += d[i];
        if (i > 0 && cur < prev) return false;
        prev = cur;
    }
    return true;
}`,
      py: `def range_add_monotone(n, ops):
    # 先差分记录所有区间加，再前缀和还原数组，逐个检查是否不小于前一个
    d = [0] * (n + 1)
    for op in ops:
        d[op[0]] += op[2]
        d[op[1] + 1] -= op[2]
    cur = 0
    prev = 0
    for i in range(n):
        cur += d[i]
        if i > 0 and cur < prev:
            return False
        prev = cur
    return True`,
      idea: ["所有区间加操作可以先累到差分数组上：`d[l] += v`、`d[r+1] -= v`。", "对差分求前缀和就得到最终数组。", "从左往右检查每个元素是否都不小于前一个即可。"],
      time: "O(n + q)",
      space: "O(n)",
      methodName: "差分 + 前缀和"
    },

    /* ---------------- 10. 区间加后数组元素总和 ---------------- */
    {
      id: "pd-range-add-total-sum",
      title: "区间加后数组元素总和",
      difficulty: "简单",
      fn: "range_add_total_sum",
      params: [["n", "int"], ["ops", "int[][]"]],
      ret: "long long",
      cases: 32,
      intro: "一开始有一个长度为 `n`、元素全为 `0` 的数组。依次执行 `ops` 中的操作，`ops[k] = [l, r, v]` 表示把下标 `l` 到 `r`（含两端）都加上 `v`。返回所有操作完成后，整个数组的元素总和。",
      constraints: ["1 <= n <= 40", "1 <= ops.length <= 10", "0 <= l <= r < n", "-10^9 <= v <= 10^9"],
      notes: ["数组变成 [5,5,5,0]，总和 15。", "数组变成 [0,-2,0]，总和 -2。", "数组变成 [4,3]，总和 7。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const q = r.int(1, 10);
        if (i % 2 === 0) return [n, makeOps(r, n, q, -1000000000, 1000000000)];
        return [n, makeOps(r, n, q, -1000, 1000)];
      },
      edges: [
        [4, [[0, 2, 5]]],
        [3, [[1, 1, -2]]],
        [2, [[0, 1, 3], [0, 0, 1]]],
        [1, [[0, 0, -1000000000]]],
        [3, [[0, 2, 1000000000], [1, 1, 1000000000]]]
      ],
      cpp: `long long range_add_total_sum(int n, vector<vector<int>>& ops) {
    // 每个操作给区间长度 (r-l+1) 个位置各加 v，总和就直接加上 len*v
    long long total = 0;
    for (auto& op : ops) {
        long long len = op[1] - op[0] + 1;
        total += len * (long long)op[2];
    }
    return total;
}`,
      py: `def range_add_total_sum(n, ops):
    # 每个操作给区间长度 (r-l+1) 个位置各加 v，总和加上 len*v
    total = 0
    for op in ops:
        length = op[1] - op[0] + 1
        total += length * op[2]
    return total`,
      idea: ["不必真的把数组建出来：一次区间加对总和的贡献是「区间长度 × 加的值」。", "把所有操作的贡献累加起来就是最终总和。", "值和总和都可能很大，用 64 位整数接。"],
      time: "O(q)",
      space: "O(1)",
      methodName: "按操作计贡献"
    },

    /* ---------------- 11. 区间加后最大元素的最早位置 ---------------- */
    {
      id: "pd-range-add-max-pos",
      title: "区间加后最大元素的最早位置",
      difficulty: "中等",
      fn: "range_add_max_pos",
      params: [["n", "int"], ["ops", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "一开始有一个长度为 `n`、元素全为 `0` 的数组。依次执行 `ops` 中的操作，`ops[k] = [l, r, v]` 把下标 `l` 到 `r`（含两端）都加上 `v`。返回一个长度为 2 的数组 `[最大值, 最大值第一次出现的下标]`。",
      constraints: ["1 <= n <= 60", "1 <= ops.length <= 20", "0 <= l <= r < n", "-1000 <= v <= 1000"],
      notes: ["数组变成 [5,5,5,1]，最大值 5，最早出现在下标 0。", "数组变成 [2,5]，最大值 5 在下标 1。", "数组变成 [0,-2,0]，最大值 0 最早出现在下标 0。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const q = r.int(1, 20);
        return [n, makeOps(r, n, q, -1000, 1000)];
      },
      edges: [
        [4, [[0, 2, 5], [3, 3, 1]]],
        [2, [[0, 1, 2], [1, 1, 3]]],
        [3, [[1, 1, -2]]],
        [1, [[0, 0, 7]]],
        [5, [[0, 4, -3], [1, 1, 10]]]
      ],
      cpp: `vector<int> range_add_max_pos(int n, vector<vector<int>>& ops) {
    // 差分记录区间加，再前缀和还原数组；一边还原一边找最大值的最早位置
    vector<long long> d(n + 1, 0);
    for (auto& op : ops) {
        d[op[0]] += op[2];
        d[op[1] + 1] -= op[2];
    }
    long long cur = 0;
    vector<long long> a(n, 0);
    for (int i = 0; i < n; i++) {
        cur += d[i];
        a[i] = cur;
    }
    long long best = a[0];
    int pos = 0;
    for (int i = 1; i < n; i++) {
        if (a[i] > best) { best = a[i]; pos = i; }
    }
    vector<int> ans;
    ans.push_back((int)best);
    ans.push_back(pos);
    return ans;
}`,
      py: `def range_add_max_pos(n, ops):
    # 差分记录区间加，再前缀和还原数组；一边找最大值的最早位置
    d = [0] * (n + 1)
    for op in ops:
        d[op[0]] += op[2]
        d[op[1] + 1] -= op[2]
    a = []
    cur = 0
    for i in range(n):
        cur += d[i]
        a.append(cur)
    best = a[0]
    pos = 0
    for i in range(1, n):
        if a[i] > best:
            best = a[i]
            pos = i
    return [best, pos]`,
      idea: ["用差分数组 O(1) 记录每个区间加：`d[l] += v`、`d[r+1] -= v`。", "再对差分做前缀和，得到最终数组。", "从左往右找最大值；严格更大才更新，所以记录下的是最早出现的下标。"],
      time: "O(n + q)",
      space: "O(n)",
      methodName: "差分 + 前缀和"
    },

    /* ---------------- 12. 区间加后正元素的个数 ---------------- */
    {
      id: "pd-range-add-positive-count",
      title: "区间加后正元素的个数",
      difficulty: "简单",
      fn: "range_add_positive_count",
      params: [["n", "int"], ["ops", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "一开始有一个长度为 `n`、元素全为 `0` 的数组。依次执行 `ops` 中的操作，`ops[k] = [l, r, v]` 把下标 `l` 到 `r`（含两端）都加上 `v`。返回所有操作完成后，值**严格大于 0** 的元素个数。",
      constraints: ["1 <= n <= 60", "1 <= ops.length <= 20", "0 <= l <= r < n", "-1000 <= v <= 1000"],
      notes: ["数组变成 [-5,-5,2,2]，正数有 2 个。", "所有操作都加 0，数组仍全是 0，答案 0。", "数组变成 [0,9]，正数有 1 个。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const q = r.int(1, 20);
        return [n, makeOps(r, n, q, -1000, 1000)];
      },
      edges: [
        [4, [[0, 1, -5], [2, 3, 2]]],
        [3, [[0, 2, 0]]],
        [2, [[1, 1, 9]]],
        [5, [[0, 4, 3], [0, 0, -4]]],
        [1, [[0, 0, -1]]]
      ],
      cpp: `int range_add_positive_count(int n, vector<vector<int>>& ops) {
    // 差分记录区间加，前缀和还原后统计 > 0 的元素
    vector<long long> d(n + 1, 0);
    for (auto& op : ops) {
        d[op[0]] += op[2];
        d[op[1] + 1] -= op[2];
    }
    long long cur = 0;
    int cnt = 0;
    for (int i = 0; i < n; i++) {
        cur += d[i];
        if (cur > 0) cnt++;
    }
    return cnt;
}`,
      py: `def range_add_positive_count(n, ops):
    # 差分记录区间加，前缀和还原后统计 > 0 的元素
    d = [0] * (n + 1)
    for op in ops:
        d[op[0]] += op[2]
        d[op[1] + 1] -= op[2]
    cur = 0
    cnt = 0
    for i in range(n):
        cur += d[i]
        if cur > 0:
            cnt += 1
    return cnt`,
      idea: ["所有区间加先累到差分数组上，再前缀和还原最终数组。", "扫描还原后的数组，统计严格大于 0 的元素个数。", "不必保存整个数组，边前缀和边计数即可。"],
      time: "O(n + q)",
      space: "O(n)",
      methodName: "差分 + 前缀和"
    },

    /* ---------------- 13. 区间加与单点查询穿插 ---------------- */
    {
      id: "pd-range-add-events",
      title: "区间加与单点查询穿插",
      difficulty: "中等",
      fn: "range_add_point_queries",
      params: [["n", "int"], ["events", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "一开始有一个长度为 `n`、元素全为 `0` 的数组。按顺序执行事件列表 `events`：类型 1 的事件 `[1, l, r, v]` 表示把下标 `l` 到 `r`（含两端）都加上 `v`；类型 2 的事件 `[2, idx]` 表示询问当前下标 `idx` 的值。请按询问发生的顺序返回所有答案。",
      constraints: ["1 <= n <= 60", "1 <= events.length <= 25", "0 <= l <= r < n", "-1000 <= v <= 1000", "0 <= idx < n"],
      notes: ["先给 [0,1] 加 5，数组变成 [5,5,0]；问下标 1 得 5，问下标 0 得 5。", "没有任何更新，直接问下标 0，答案是 0。", "先给 [0,3] 加 2，再给 [0,0] 减 5，数组变成 [-3,2,2,2]；问下标 0 得 -3，问下标 3 得 2。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const q = r.int(1, 25);
        const events = [];
        let hasQuery = false;
        for (let k = 0; k < q; k++) {
          if (r.next() < 0.5) {
            const l = r.int(0, n - 1);
            events.push([1, l, r.int(l, n - 1), r.int(-1000, 1000)]);
          } else {
            events.push([2, r.int(0, n - 1)]);
            hasQuery = true;
          }
        }
        if (!hasQuery) events[events.length - 1] = [2, r.int(0, n - 1)];
        return [n, events];
      },
      edges: [
        [3, [[1, 0, 1, 5], [2, 1], [2, 0]]],
        [2, [[2, 0]]],
        [4, [[1, 0, 3, 2], [1, 0, 0, -5], [2, 0], [2, 3]]],
        [1, [[1, 0, 0, 3], [2, 0], [1, 0, 0, 3], [2, 0]]]
      ],
      cpp: `vector<int> range_add_point_queries(int n, vector<vector<int>>& events) {
    // 用差分数组记录区间加：d[l] += v、d[r+1] -= v；单点查询时把前缀和累加到 idx
    vector<long long> d(n + 1, 0);
    vector<int> ans;
    for (auto& e : events) {
        if (e[0] == 1) {
            d[e[1]] += e[3];
            d[e[2] + 1] -= e[3];
        } else {
            long long cur = 0;
            for (int i = 0; i <= e[1]; i++) cur += d[i];
            ans.push_back((int)cur);
        }
    }
    return ans;
}`,
      py: `def range_add_point_queries(n, events):
    # 用差分数组记录区间加：d[l] += v、d[r+1] -= v；查询时累加前缀和到 idx
    d = [0] * (n + 1)
    ans = []
    for e in events:
        if e[0] == 1:
            d[e[1]] += e[3]
            d[e[2] + 1] -= e[3]
        else:
            cur = 0
            for i in range(e[1] + 1):
                cur += d[i]
            ans.append(cur)
    return ans`,
      idea: ["区间加在差分数组上只需要改两个端点：`d[l] += v`、`d[r+1] -= v`。", "单点查询 `idx` 时，把差分数组的前 `idx+1` 项加起来就是当前位置的值。", "因为更新和查询一起按顺序出现，这种「差分 + 前缀和」的做法时时要重建数组更省事。"],
      time: "O(qn)",
      space: "O(n)",
      methodName: "差分 + 查询前缀和"
    },

    /* ---------------- 14. 区间加后批量区间求和 ---------------- */
    {
      id: "pd-range-add-range-sum",
      title: "区间加后批量区间求和",
      difficulty: "中等",
      fn: "range_add_range_sum",
      params: [["n", "int"], ["ops", "int[][]"], ["queries", "int[][]"]],
      ret: "long long[]",
      cases: 32,
      intro: "一开始有一个长度为 `n`、元素全为 `0` 的数组。先按顺序执行 `ops` 中的区间加（`ops[k] = [l, r, v]` 表示 `l` 到 `r` 含两端都加 `v`），再对最终数组回答 `queries` 里的每个区间求和查询（`queries[k] = [l, r]`）。请按查询顺序返回答案。",
      constraints: ["1 <= n <= 60", "1 <= ops.length <= 15", "1 <= queries.length <= 15", "0 <= l <= r < n", "-1000 <= v <= 1000"],
      notes: ["数组变成 [5,5,5,0]；[0,1] 和是 10，[2,3] 和是 5。", "数组变成 [-2,-2,-2]，整个区间和是 -6。", "数组变成 [0,4]，[0,1] 和 [1,1] 的和都是 4。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const ops = makeOps(r, n, r.int(1, 15), -1000, 1000);
        const queries = makeIntervals(r, n, r.int(1, 15));
        return [n, ops, queries];
      },
      edges: [
        [4, [[0, 2, 5]], [[0, 1], [2, 3]]],
        [3, [[0, 2, -2]], [[0, 2]]],
        [2, [[1, 1, 4]], [[0, 1], [1, 1]]],
        [5, [[0, 4, 1], [1, 3, 2]], [[0, 4], [2, 2]]],
        [1, [[0, 0, 6]], [[0, 0]]]
      ],
      cpp: `vector<long long> range_add_range_sum(int n, vector<vector<int>>& ops, vector<vector<int>>& queries) {
    // 差分记录区间加，前缀和还原数组；再对还原后的数组做一次前缀和，区间和就能 O(1) 回答
    vector<long long> d(n + 1, 0);
    for (auto& op : ops) {
        d[op[0]] += op[2];
        d[op[1] + 1] -= op[2];
    }
    vector<long long> pre(n + 1, 0);
    long long cur = 0;
    for (int i = 0; i < n; i++) {
        cur += d[i];
        pre[i + 1] = pre[i] + cur;
    }
    vector<long long> ans;
    for (auto& q : queries) ans.push_back(pre[q[1] + 1] - pre[q[0]]);
    return ans;
}`,
      py: `def range_add_range_sum(n, ops, queries):
    # 差分记录区间加，前缀和还原数组；再做前缀和，区间和 O(1) 回答
    d = [0] * (n + 1)
    for op in ops:
        d[op[0]] += op[2]
        d[op[1] + 1] -= op[2]
    pre = [0] * (n + 1)
    cur = 0
    for i in range(n):
        cur += d[i]
        pre[i + 1] = pre[i] + cur
    return [pre[q[1] + 1] - pre[q[0]] for q in queries]`,
      idea: ["先把所有区间加累到差分数组上，再前缀和得到最终数组。", "对最终数组再求一次前缀和：区间 `[l, r]` 的和就是 `pre[r+1] - pre[l]`。", "每个查询 O(1) 回答，整体是「差分 + 双层前缀和」。"],
      time: "O(n + q + m)",
      space: "O(n)",
      methodName: "差分 + 双层前缀和"
    },

    /* ---------------- 15. 环形数组的区间加法 ---------------- */
    {
      id: "pd-circular-range-add",
      title: "环形数组的区间加法",
      difficulty: "中等",
      fn: "circular_range_add",
      params: [["n", "int"], ["ops", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "有一个长度为 `n` 的**环形**数组（下标 `0..n-1`，`n-1` 的下一个位置回到 `0`），初始全为 `0`。每个操作 `ops[k] = [l, r, v]` 表示从 `l` 开始沿环向前走到 `r`（含两端）的每个位置都加上 `v`：若 `l <= r` 就是普通区间 `[l, r]`；若 `l > r`，则覆盖 `l..n-1` 和 `0..r` 两段。返回所有操作完成后的数组。",
      constraints: ["1 <= n <= 60", "1 <= ops.length <= 20", "0 <= l, r < n", "-1000 <= v <= 1000"],
      notes: ["l <= r，就是普通区间 [0,2]，数组变成 [5,5,5,0]。", "l=2、r=0 跨过环的接缝，覆盖下标 2 和 0，数组变成 [1,0,1]。", "l = r = 1，只覆盖一个位置，数组变成 [0,7]。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const q = r.int(1, 20);
        const ops = [];
        for (let k = 0; k < q; k++) {
          ops.push([r.int(0, n - 1), r.int(0, n - 1), r.int(-1000, 1000)]);
        }
        return [n, ops];
      },
      edges: [
        [4, [[0, 2, 5]]],
        [3, [[2, 0, 1]]],
        [2, [[1, 1, 7]]],
        [5, [[3, 1, 2]]],
        [3, [[0, 2, 4], [2, 0, -1]]]
      ],
      cpp: `vector<int> circular_range_add(int n, vector<vector<int>>& ops) {
    // 环形区间拆成一段或两段普通区间，再用差分记录
    vector<long long> d(n + 1, 0);
    for (auto& op : ops) {
        int l = op[0], r = op[1];
        long long v = op[2];
        if (l <= r) {
            d[l] += v;
            d[r + 1] -= v;
        } else {
            // 覆盖 l..n-1 与 0..r 两段
            d[l] += v;
            d[n] -= v;
            d[0] += v;
            d[r + 1] -= v;
        }
    }
    vector<int> ans(n, 0);
    long long cur = 0;
    for (int i = 0; i < n; i++) {
        cur += d[i];
        ans[i] = (int)cur;
    }
    return ans;
}`,
      py: `def circular_range_add(n, ops):
    # 环形区间拆成一段或两段普通区间，再用差分记录
    d = [0] * (n + 1)
    for op in ops:
        l, r, v = op[0], op[1], op[2]
        if l <= r:
            d[l] += v
            d[r + 1] -= v
        else:
            # 覆盖 l..n-1 与 0..r 两段
            d[l] += v
            d[n] -= v
            d[0] += v
            d[r + 1] -= v
    ans = [0] * n
    cur = 0
    for i in range(n):
        cur += d[i]
        ans[i] = cur
    return ans`,
      idea: ["环形区间 `l > r` 时，等价于两段普通区间：`l..n-1` 和 `0..r`。", "两段普通区间都可以用差分表示，注意第二段结束在 `r` 时要在 `d[r+1]` 减去 `v`。", "所有操作叠加到差分数组后，一次前缀和还原出最终数组。"],
      time: "O(n + q)",
      space: "O(n)",
      methodName: "环形拆两段 + 差分"
    },

    /* ---------------- 16. 区间加后数组的差分序列 ---------------- */
    {
      id: "pd-diff-after-range-add",
      title: "区间加后数组的差分序列",
      difficulty: "中等",
      fn: "diff_after_range_add",
      params: [["n", "int"], ["ops", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "一开始有一个长度为 `n`、元素全为 `0` 的数组。依次执行 `ops` 中的操作，`ops[k] = [l, r, v]` 把下标 `l` 到 `r`（含两端）都加上 `v`。请返回所有操作完成后，这个数组的**差分序列** `d`：`d[0] = 数组[0]`，`d[i] = 数组[i] - 数组[i-1]`。",
      constraints: ["1 <= n <= 60", "1 <= ops.length <= 20", "0 <= l <= r < n", "-1000 <= v <= 1000"],
      notes: ["数组变成 [5,5,5,0]，差分是 [5,0,0,-5]。", "数组变成 [0,4,4]，差分是 [0,4,0]。", "数组变成 [0,0,3,0,0]，差分是 [0,0,3,-3,0]。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const q = r.int(1, 20);
        return [n, makeOps(r, n, q, -1000, 1000)];
      },
      edges: [
        [4, [[0, 2, 5]]],
        [3, [[1, 2, 4]]],
        [5, [[2, 2, 3]]],
        [2, [[0, 1, 6], [0, 0, -2]]],
        [1, [[0, 0, -9]]]
      ],
      cpp: `vector<int> diff_after_range_add(int n, vector<vector<int>>& ops) {
    // 区间加对差分的唯一影响是在 l 处 +v、在 r+1 处 -v（r+1 越界就不用管）
    vector<int> d(n, 0);
    for (auto& op : ops) {
        d[op[0]] += op[2];
        if (op[1] + 1 < n) d[op[1] + 1] -= op[2];
    }
    return d;
}`,
      py: `def diff_after_range_add(n, ops):
    # 区间加对差分的唯一影响：l 处 +v、r+1 处 -v（越界就不用管）
    d = [0] * n
    for op in ops:
        d[op[0]] += op[2]
        if op[1] + 1 < n:
            d[op[1] + 1] -= op[2]
    return d`,
      idea: ["这正是差分数组最大的用处：一次区间加只会改变差分序列的两个位置。", "在 `l` 处加 `v`，在 `r+1` 处减 `v`；`r+1` 超出末尾时没有对应位置，直接忽略。", "所以连数组都不用还原，把所有操作直接叠在差分序列上就是答案。"],
      time: "O(n + q)",
      space: "O(n)",
      methodName: "差分直接叠加"
    },

    /* ---------------- 17. 区间加一构造目标数组的最少次数 ---------------- */
    {
      id: "pd-min-ops-plus-one",
      title: "区间加一构造目标数组的最少次数",
      difficulty: "中等",
      fn: "min_ops_to_build",
      params: [["target", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "起初有一个长度与 `target` 相同、元素全为 `0` 的数组。每次操作可以选择一个连续区间，把区间内每个元素都**加 1**。保证 `target` 中每个元素都非负，请返回构造出 `target` 所需的**最少操作次数**。",
      constraints: ["1 <= target.length <= 60", "0 <= target[i] <= 10^9"],
      notes: ["先给 [0,2] 加 1，再给 [1,2] 加 1，再给 [2,2] 加 1，共 3 次。", "整体加 5 次即可，答案是 5。", "只需要给中间那一位加 3 次，答案是 3。"],
      gen: function (r, i) {
        if (i % 3 === 0) return [r.arr(r.int(1, 20), 0, 1000000000)];
        const n = r.int(1, 60);
        if (i % 3 === 1) return [r.arr(n, 0, 20)];
        /* 造一个高低起伏的数组，答案更有区分度 */
        const v = [];
        for (let k = 0; k < n; k++) v.push(r.int(0, 1) === 0 ? r.int(0, 5) : r.int(10, 30));
        return [v];
      },
      edges: [
        [[1, 2, 3]],
        [[5, 5, 5]],
        [[0, 3, 0]],
        [[0, 0]],
        [[1000000000, 1000000000]]
      ],
      cpp: `long long min_ops_to_build(vector<int>& target) {
    // 差分视角：第一个位置必须从 0 抬到 target[0]，后面每个位置只需要补「比前一个高出来的部分」
    long long ans = target[0];
    for (int i = 1; i < (int)target.size(); i++) {
        if (target[i] > target[i - 1]) ans += (long long)target[i] - target[i - 1];
    }
    return ans;
}`,
      py: `def min_ops_to_build(target):
    # 差分视角：后面每个位置只需要补「比前一个高出来的部分」
    ans = target[0]
    for i in range(1, len(target)):
        if target[i] > target[i - 1]:
            ans += target[i] - target[i - 1]
    return ans`,
      idea: ["把目标数组看成差分序列：第一个位置要从 0 开始加，贡献 `target[0]` 次操作。", "之后每个位置如果比前一个高，高出来的部分必须由从这里开始的新区间来补，贡献两者的差。", "如果比前一个低，可以搭前面已经加过的高区间往下延伸，不产生新操作。所以答案就是 `target[0]` 加上所有正增量。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "差分正增量求和",
      challenge: "O(n^2)"
    },

    /* ---------------- 18. 被所有区间共同覆盖的位置数 ---------------- */
    {
      id: "pd-cover-common-count",
      title: "被所有区间共同覆盖的位置数",
      difficulty: "中等",
      fn: "cover_common_count",
      params: [["n", "int"], ["intervals", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "有 `n` 个位置，下标 `0` 到 `n-1`。给定若干闭区间 `intervals`，`intervals[k] = [l, r]` 表示它覆盖了下标 `l` 到 `r`。请统计被**每一个**区间都覆盖到的位置个数（也就是所有区间的公共交集大小）。",
      constraints: ["1 <= n <= 60", "1 <= intervals.length <= 20", "0 <= l <= r < n"],
      notes: ["两个区间的公共部分是 1、2 两个位置，答案是 2。", "只有一个区间 [1,1]，公共覆盖就是它自己，答案是 1。", "两个区间 [0,1] 和 [2,3] 没有公共位置，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const q = r.int(1, 20);
        if (i % 2 === 0) {
          /* 一半的用例让所有区间都盖住同一个中心点，保证答案非 0 */
          return [n, makeIntervalsAround(r, n, q, r.int(0, n - 1))];
        }
        return [n, makeIntervals(r, n, q)];
      },
      edges: [
        [5, [[0, 2], [1, 4]]],
        [3, [[1, 1]]],
        [4, [[0, 1], [2, 3]]],
        [6, [[0, 5], [1, 3], [2, 2]]],
        [2, [[0, 1], [0, 1]]]
      ],
      cpp: `int cover_common_count(int n, vector<vector<int>>& intervals) {
    // 差分统计每个位置被多少个区间覆盖，覆盖数等于区间总数的位置就是公共部分
    vector<int> d(n + 1, 0);
    for (auto& it : intervals) {
        d[it[0]]++;
        d[it[1] + 1]--;
    }
    int m = (int)intervals.size();
    int cur = 0, ans = 0;
    for (int i = 0; i < n; i++) {
        cur += d[i];
        if (cur == m) ans++;
    }
    return ans;
}`,
      py: `def cover_common_count(n, intervals):
    # 差分统计每个位置被多少区间覆盖；覆盖数等于区间总数的位置就是公共部分
    d = [0] * (n + 1)
    for it in intervals:
        d[it[0]] += 1
        d[it[1] + 1] -= 1
    m = len(intervals)
    cur = 0
    ans = 0
    for i in range(n):
        cur += d[i]
        if cur == m:
            ans += 1
    return ans`,
      idea: ["用差分数组统计每个位置被多少个区间覆盖：`d[l] += 1`、`d[r+1] -= 1`。", "前缀和之后，某个位置的覆盖数等于区间总数，说明它被每一个区间都盖住了。", "统计这样的位置个数即可。"],
      time: "O(n + m)",
      space: "O(n)",
      methodName: "差分统计覆盖数"
    },

    /* ---------------- 19. 覆盖层数最高的位置 ---------------- */
    {
      id: "pd-cover-max-pos",
      title: "覆盖层数最高的位置",
      difficulty: "中等",
      fn: "max_coverage_pos",
      params: [["n", "int"], ["intervals", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "有 `n` 个位置，下标 `0` 到 `n-1`。每个区间 `intervals[k] = [l, r]` 覆盖下标 `l` 到 `r`。返回一个长度为 2 的数组 `[最高覆盖层数, 第一次达到该层数的位置下标]`。",
      constraints: ["1 <= n <= 60", "1 <= intervals.length <= 20", "0 <= l <= r < n"],
      notes: ["覆盖层数是 [1,2,2,1,1]，最高 2 层，最早出现在下标 1。", "只有一个区间 [1,1]，最高 1 层，在下标 1。", "两个一模一样的区间 [0,1]，最高 2 层，最早出现在下标 0。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const q = r.int(1, 20);
        if (i % 3 === 0) return [n, makeIntervalsAround(r, n, q, r.int(0, n - 1))];
        return [n, makeIntervals(r, n, q)];
      },
      edges: [
        [5, [[0, 2], [1, 4]]],
        [3, [[1, 1]]],
        [4, [[0, 1], [0, 1]]],
        [6, [[0, 1], [2, 5], [3, 4]]],
        [1, [[0, 0], [0, 0], [0, 0]]]
      ],
      cpp: `vector<int> max_coverage_pos(int n, vector<vector<int>>& intervals) {
    // 差分得到覆盖层数，一边前缀和一边记录最大值和它第一次出现的位置
    vector<int> d(n + 1, 0);
    for (auto& it : intervals) {
        d[it[0]]++;
        d[it[1] + 1]--;
    }
    int cur = 0, best = -1, pos = 0;
    for (int i = 0; i < n; i++) {
        cur += d[i];
        if (cur > best) { best = cur; pos = i; }
    }
    vector<int> ans;
    ans.push_back(best);
    ans.push_back(pos);
    return ans;
}`,
      py: `def max_coverage_pos(n, intervals):
    # 差分得到覆盖层数，一边前缀和一边记录最大值和首次出现位置
    d = [0] * (n + 1)
    for it in intervals:
        d[it[0]] += 1
        d[it[1] + 1] -= 1
    cur = 0
    best = -1
    pos = 0
    for i in range(n):
        cur += d[i]
        if cur > best:
            best = cur
            pos = i
    return [best, pos]`,
      idea: ["用差分统计覆盖层数：`d[l] += 1`、`d[r+1] -= 1`。", "前缀和同时维护最大值；只有严格更大才更新，因此记下的是最早达到最高层数的位置。"],
      time: "O(n + m)",
      space: "O(n)",
      methodName: "差分 + 前缀和取最值"
    },

    /* ---------------- 20. 被至少k个区间覆盖的位置数 ---------------- */
    {
      id: "pd-cover-at-least-k",
      title: "被至少k个区间覆盖的位置数",
      difficulty: "中等",
      fn: "cover_at_least_k",
      params: [["n", "int"], ["intervals", "int[][]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "有 `n` 个位置，下标 `0` 到 `n-1`。每个区间 `intervals[k] = [l, r]` 覆盖下标 `l` 到 `r`。请统计**至少**被 `k` 个区间覆盖的位置个数。",
      constraints: ["1 <= n <= 60", "1 <= intervals.length <= 20", "0 <= l <= r < n", "1 <= k <= intervals.length"],
      notes: ["覆盖层数是 [1,2,2,1,1]，至少 2 层的位置有 2 个。", "覆盖层数是 [2,2,0]，至少 2 层的位置有 2 个。", "只有一个区间 [0,1]，至少 1 层的位置就是 2 个。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const q = r.int(1, 20);
        return [n, makeIntervals(r, n, q), r.int(1, q)];
      },
      edges: [
        [5, [[0, 2], [1, 4]], 2],
        [3, [[0, 0], [0, 1], [1, 1]], 2],
        [4, [[0, 1]], 1],
        [6, [[0, 5], [2, 3], [2, 2]], 2],
        [2, [[0, 0], [1, 1], [0, 1]], 1]
      ],
      cpp: `int cover_at_least_k(int n, vector<vector<int>>& intervals, int k) {
    // 差分求出每个位置的覆盖层数，统计 >= k 的位置
    vector<int> d(n + 1, 0);
    for (auto& it : intervals) {
        d[it[0]]++;
        d[it[1] + 1]--;
    }
    int cur = 0, ans = 0;
    for (int i = 0; i < n; i++) {
        cur += d[i];
        if (cur >= k) ans++;
    }
    return ans;
}`,
      py: `def cover_at_least_k(n, intervals, k):
    # 差分求出每个位置的覆盖层数，统计 >= k 的位置
    d = [0] * (n + 1)
    for it in intervals:
        d[it[0]] += 1
        d[it[1] + 1] -= 1
    cur = 0
    ans = 0
    for i in range(n):
        cur += d[i]
        if cur >= k:
            ans += 1
    return ans`,
      idea: ["差分统计覆盖层数：每个区间在 `d[l]` 加一、在 `d[r+1]` 减一。", "前缀和得到每个位置的真实覆盖层数，统计其中大于等于 `k` 的位置个数。"],
      time: "O(n + m)",
      space: "O(n)",
      methodName: "差分统计 + 阈值计数"
    },

    /* ---------------- 21. 连续被覆盖的最长长度 ---------------- */
    {
      id: "pd-cover-longest-run",
      title: "连续被覆盖的最长长度",
      difficulty: "中等",
      fn: "longest_covered_run",
      params: [["n", "int"], ["intervals", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "有 `n` 个位置，下标 `0` 到 `n-1`。每个区间 `intervals[k] = [l, r]` 覆盖下标 `l` 到 `r`。只要一个位置被**至少一个**区间覆盖就算「被覆盖」。请返回连续被覆盖的最长一段的长度。",
      constraints: ["1 <= n <= 60", "1 <= intervals.length <= 20", "0 <= l <= r < n"],
      notes: ["被覆盖的是 0、1 和 3、4、5，最长连续段是 3..5，长度 3。", "只有下标 1 被覆盖，最长连续长度是 1。", "整个数组都被覆盖，长度 4。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const q = r.int(1, 20);
        return [n, makeIntervals(r, n, q)];
      },
      edges: [
        [6, [[0, 1], [3, 5]]],
        [3, [[1, 1]]],
        [4, [[0, 3]]],
        [5, [[0, 0], [2, 2], [4, 4]]],
        [2, [[1, 1]]]
      ],
      cpp: `int longest_covered_run(int n, vector<vector<int>>& intervals) {
    // 差分求出每层覆盖数，被覆盖就是层数 > 0；扫一遍统计连续段最长长度
    vector<int> d(n + 1, 0);
    for (auto& it : intervals) {
        d[it[0]]++;
        d[it[1] + 1]--;
    }
    int cur = 0, run = 0, best = 0;
    for (int i = 0; i < n; i++) {
        cur += d[i];
        if (cur > 0) {
            run++;
            if (run > best) best = run;
        } else {
            run = 0;
        }
    }
    return best;
}`,
      py: `def longest_covered_run(n, intervals):
    # 差分求出覆盖层数，层数 > 0 即被覆盖；扫一遍统计最长连续段
    d = [0] * (n + 1)
    for it in intervals:
        d[it[0]] += 1
        d[it[1] + 1] -= 1
    cur = 0
    run = 0
    best = 0
    for i in range(n):
        cur += d[i]
        if cur > 0:
            run += 1
            if run > best:
                best = run
        else:
            run = 0
    return best`,
      idea: ["差分 + 前缀和得到每个位置的覆盖层数。", "层数大于 0 表示被覆盖，用一个计数器累计当前连续被覆盖的长度。", "遇到没人覆盖的位置就把计数器清零，过程中记录最大值。"],
      time: "O(n + m)",
      space: "O(n)",
      methodName: "差分 + 连续段统计"
    },

    /* ---------------- 22. 区间加后最大值的出现次数 ---------------- */
    {
      id: "pd-range-add-max-count",
      title: "区间加后最大值的出现次数",
      difficulty: "简单",
      fn: "range_add_max_count",
      params: [["n", "int"], ["ops", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "一开始有一个长度为 `n`、元素全为 `0` 的数组。依次执行 `ops` 中的操作，`ops[k] = [l, r, v]` 把下标 `l` 到 `r`（含两端）都加上 `v`。返回所有操作完成后，数组中**等于最大值**的元素个数。",
      constraints: ["1 <= n <= 60", "1 <= ops.length <= 20", "0 <= l <= r < n", "-1000 <= v <= 1000"],
      notes: ["数组变成 [5,5,5,1]，最大值 5 出现 3 次。", "数组变成 [0,-2,0]，最大值 0 出现 2 次。", "数组变成 [7,7]，最大值 7 出现 2 次。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const q = r.int(1, 20);
        return [n, makeOps(r, n, q, -1000, 1000)];
      },
      edges: [
        [4, [[0, 2, 5], [3, 3, 1]]],
        [3, [[1, 1, -2]]],
        [2, [[0, 1, 7]]],
        [5, [[0, 4, -3], [1, 1, 10]]],
        [1, [[0, 0, 4], [0, 0, 4]]]
      ],
      cpp: `int range_add_max_count(int n, vector<vector<int>>& ops) {
    // 差分 + 前缀和还原数组，先找最大值，再数它出现了几次
    vector<long long> d(n + 1, 0);
    for (auto& op : ops) {
        d[op[0]] += op[2];
        d[op[1] + 1] -= op[2];
    }
    vector<long long> a(n, 0);
    long long cur = 0;
    for (int i = 0; i < n; i++) {
        cur += d[i];
        a[i] = cur;
    }
    long long mx = a[0];
    for (int i = 1; i < n; i++) if (a[i] > mx) mx = a[i];
    int cnt = 0;
    for (int i = 0; i < n; i++) if (a[i] == mx) cnt++;
    return cnt;
}`,
      py: `def range_add_max_count(n, ops):
    # 差分 + 前缀和还原数组，先找最大值，再数它出现了几次
    d = [0] * (n + 1)
    for op in ops:
        d[op[0]] += op[2]
        d[op[1] + 1] -= op[2]
    a = []
    cur = 0
    for i in range(n):
        cur += d[i]
        a.append(cur)
    mx = a[0]
    for x in a[1:]:
        if x > mx:
            mx = x
    cnt = 0
    for x in a:
        if x == mx:
            cnt += 1
    return cnt`,
      idea: ["差分记录所有区间加，再做一次前缀和得到最终数组。", "第一遍找最大值，第二遍数它出现了多少次。"],
      time: "O(n + q)",
      space: "O(n)",
      methodName: "差分 + 前缀和"
    },

    /* ---------------- 23. 区间加后值等于目标的位置数 ---------------- */
    {
      id: "pd-range-add-target-count",
      title: "区间加后值等于目标的位置数",
      difficulty: "简单",
      fn: "range_add_target_count",
      params: [["n", "int"], ["ops", "int[][]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "一开始有一个长度为 `n`、元素全为 `0` 的数组。依次执行 `ops` 中的操作，`ops[k] = [l, r, v]` 把下标 `l` 到 `r`（含两端）都加上 `v`。返回所有操作完成后，值**恰好等于** `target` 的位置个数。",
      constraints: ["1 <= n <= 60", "1 <= ops.length <= 20", "0 <= l <= r < n", "-10 <= v <= 10", "-10 <= target <= 10"],
      notes: ["数组变成 [5,5,5,1]，值等于 5 的位置有 3 个。", "数组变成 [0,-2,0]，值等于 0 的位置有 2 个。", "数组变成 [4,4]，值等于 4 的位置有 2 个。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const q = r.int(1, 20);
        const ops = makeOps(r, n, q, -10, 10);
        if (i % 2 === 0) {
          const a = applyOps(n, ops);
          return [n, ops, r.pick(a)];
        }
        return [n, ops, r.int(-10, 10)];
      },
      edges: [
        [4, [[0, 2, 5], [3, 3, 1]], 5],
        [3, [[1, 1, -2]], 0],
        [2, [[0, 1, 4]], 4],
        [1, [[0, 0, 3]], 7],
        [5, [[0, 4, -2], [1, 3, 2]], 0]
      ],
      cpp: `int range_add_target_count(int n, vector<vector<int>>& ops, int target) {
    // 差分记录区间加，前缀和还原后统计等于 target 的位置
    vector<long long> d(n + 1, 0);
    for (auto& op : ops) {
        d[op[0]] += op[2];
        d[op[1] + 1] -= op[2];
    }
    long long cur = 0;
    int cnt = 0;
    for (int i = 0; i < n; i++) {
        cur += d[i];
        if (cur == target) cnt++;
    }
    return cnt;
}`,
      py: `def range_add_target_count(n, ops, target):
    # 差分记录区间加，前缀和还原后统计等于 target 的位置
    d = [0] * (n + 1)
    for op in ops:
        d[op[0]] += op[2]
        d[op[1] + 1] -= op[2]
    cur = 0
    cnt = 0
    for i in range(n):
        cur += d[i]
        if cur == target:
            cnt += 1
    return cnt`,
      idea: ["先把所有区间加叠到差分数组上：`d[l] += v`、`d[r+1] -= v`。", "前缀和得到最终数组，同时统计等于 `target` 的位置个数。", "不必把数组存下来，边前缀和边比较即可。"],
      time: "O(n + q)",
      space: "O(n)",
      methodName: "差分 + 前缀和"
    },

    /* ---------------- 24. 字母区间循环移动后的字符串 ---------------- */
    {
      id: "pd-letter-range-shift",
      title: "字母区间循环移动后的字符串",
      difficulty: "中等",
      fn: "letter_range_shift",
      params: [["s", "string"], ["ops", "int[][]"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s` 和若干操作 `ops`，`ops[k] = [l, r, delta]` 表示把 `s[l..r]`（含两端）里的每个字母在字母表上**循环后移** `delta` 位（`z` 后面回到 `a`）。请返回所有操作完成后的字符串。",
      constraints: ["1 <= s.length <= 100", "1 <= ops.length <= 20", "0 <= l <= r < s.length", "0 <= delta <= 25"],
      notes: ["a 后移 1 位是 b，b 后移 1 位是 c，得到 \"bcd\"。", "三个字母各后移 1 位，z 循环回到 a，得到 \"yza\"。", "a 后移 25 位相当于往前 1 位，得到 \"z\"。"],
      gen: function (r, i) {
        const len = r.int(1, 100);
        const s = r.str(len, i % 3 === 0 ? "abc" : "abcdefghijklmnopqrstuvwxyz");
        const q = r.int(1, 20);
        const ops = [];
        for (let k = 0; k < q; k++) {
          const l = r.int(0, len - 1);
          ops.push([l, r.int(l, len - 1), r.int(0, 25)]);
        }
        return [s, ops];
      },
      edges: [
        ["abc", [[0, 1, 1]]],
        ["xyz", [[0, 2, 1]]],
        ["a", [[0, 0, 25]]],
        ["abcdef", [[1, 4, 3], [0, 5, 1]]],
        ["zz", [[0, 1, 2]]]
      ],
      cpp: `string letter_range_shift(string& s, vector<vector<int>>& ops) {
    // 每个字符的总偏移量可以先用差分累计，再统一作用到字符上
    string alphabet = "abcdefghijklmnopqrstuvwxyz";
    int n = (int)s.size();
    vector<long long> d(n + 1, 0);
    for (auto& op : ops) {
        d[op[0]] += op[2];
        d[op[1] + 1] -= op[2];
    }
    string out = "";
    long long cur = 0;
    for (int i = 0; i < n; i++) {
        cur += d[i];
        long long shift = ((cur % 26) + 26) % 26;
        // 在字母表里找到原字符的位置，加上偏移后再循环取模（避免对字符直接做算术）
        int pos = 0;
        for (int k = 0; k < 26; k++) {
            if (alphabet[k] == s[i]) { pos = k; break; }
        }
        int to = (pos + (int)shift) % 26;
        out.push_back(alphabet[to]);
    }
    return out;
}`,
      py: `def letter_range_shift(s, ops):
    # 每个字符的总偏移量先用差分累计，再统一作用到字符上
    n = len(s)
    d = [0] * (n + 1)
    for op in ops:
        d[op[0]] += op[2]
        d[op[1] + 1] -= op[2]
    out = []
    cur = 0
    for i in range(n):
        cur += d[i]
        shift = cur % 26
        out.append(chr((ord(s[i]) - ord('a') + shift) % 26 + ord('a')))
    return "".join(out)`,
      idea: ["操作都在做「区间加」，只不过加完之后要对 26 取模。", "所以先用差分把每个位置总共加了多少位记下来，前缀和得到每个字符的累计偏移。", "再把累计偏移对 26 取模，作用到原字符上，就能一次算出最终字符串。"],
      time: "O(n + q)",
      space: "O(n)",
      methodName: "差分包偏移"
    },

    /* ---------------- 25. 从未被覆盖的位置个数 ---------------- */
    {
      id: "pd-cover-uncovered-count",
      title: "从未被覆盖的位置个数",
      difficulty: "简单",
      fn: "count_uncovered",
      params: [["n", "int"], ["intervals", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "有 `n` 个位置，下标 `0` 到 `n-1`。给定若干闭区间 `intervals`，`intervals[k] = [l, r]` 覆盖下标 `l` 到 `r`。请返回**一次都没有**被任何区间覆盖的位置个数。",
      constraints: ["1 <= n <= 60", "1 <= intervals.length <= 20", "0 <= l <= r < n"],
      notes: ["两个区间合起来盖住了 0、1、2、3、4，所有位置都被覆盖，答案是 0。", "只有下标 1 被覆盖，没被覆盖的是 0 和 2，答案是 2。", "被覆盖的是 0、1 和 3、4，没被覆盖的是 2 和 5，答案是 2。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const q = r.int(1, 20);
        return [n, makeIntervals(r, n, q)];
      },
      edges: [
        [5, [[0, 2], [1, 4]]],
        [3, [[1, 1]]],
        [6, [[0, 1], [3, 4]]],
        [2, [[0, 1]]],
        [4, [[0, 0], [0, 3]]]
      ],
      cpp: `int count_uncovered(int n, vector<vector<int>>& intervals) {
    // 差分统计覆盖层数，层数等于 0 的位置就是从未被覆盖的
    vector<int> d(n + 1, 0);
    for (auto& it : intervals) {
        d[it[0]]++;
        d[it[1] + 1]--;
    }
    int cur = 0, ans = 0;
    for (int i = 0; i < n; i++) {
        cur += d[i];
        if (cur == 0) ans++;
    }
    return ans;
}`,
      py: `def count_uncovered(n, intervals):
    # 差分统计覆盖层数，层数等于 0 的位置就是从未被覆盖的
    d = [0] * (n + 1)
    for it in intervals:
        d[it[0]] += 1
        d[it[1] + 1] -= 1
    cur = 0
    ans = 0
    for i in range(n):
        cur += d[i]
        if cur == 0:
            ans += 1
    return ans`,
      idea: ["用差分记录每个区间的覆盖：`d[l] += 1`、`d[r+1] -= 1`。", "前缀和得到每个位置的覆盖层数，层数为 0 就说明从来没有区间盖到它。", "统计这样的位置个数。"],
      time: "O(n + m)",
      space: "O(n)",
      methodName: "差分统计 + 零层计数"
    }
  ]
};
