/* 喵站 · 题库 spec · 双指针 / 多指针 25 题
 *
 * 覆盖：三数之和（最接近 / 上下界 / 去重方案 / 计数）、四数之和（去重组合 / 最接近 / 计数）、
 *       三个数的最小极差、三角形的多指针统计、三路划分与颜色分类、多个有序数组的合并与多指针统计。
 * 出题口径见 dev/tools/bank/README.md；自检命令：
 *   node dev/tools/bank/check.js dev/tools/bank/specs/two-triple.js
 */
const TOPIC = "双指针";

function sortedVals(r, n, lo, hi) {
  const a = r.arr(n, lo, hi);
  a.sort(function (x, y) { return x - y; });
  return a;
}

function sortedUniqueVals(r, n, lo, hi) {
  const seen = new Set();
  const out = [];
  let guard = 0;
  while (out.length < n && guard < n * 80 + 300) {
    guard++;
    const v = r.int(lo, hi);
    if (!seen.has(v)) { seen.add(v); out.push(v); }
  }
  out.sort(function (x, y) { return x - y; });
  return out;
}

module.exports = {
  topic: TOPIC,
  problems: [
    /* ---------------- 1. 最接近目标的三数之和 ---------------- */
    {
      id: "tt-three-sum-closest",
      title: "三数之和中最接近目标的值",
      difficulty: "中等",
      fn: "three_sum_closest_value",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个整数 `target`，从数组里选三个**下标互不相同**的数，使它们的和与 `target` 的绝对差尽量小。返回那个最接近 `target` 的和；如果有两个和与 `target` 的差一样小，返回**较小**的那个和。",
      constraints: ["3 <= nums.length <= 40", "-1000 <= nums[i] <= 1000", "-5000 <= target <= 5000"],
      notes: ["四组三数和分别是 2、-3、-4、-1，与 1 最近的是 2（差 1）。", "三个 0 的和是 0，与目标 1 的差为 1，答案是 0。", "三数和可能为 6、7、8、9，与 10 最近的是 9（差 1）。"],
      gen: function (r, i) {
        const n = r.int(3, 40);
        if (i % 3 === 0) return [sortedVals(r, n, -1000, 1000), r.int(-3000, 3000)];
        if (i % 3 === 1) return [r.arr(n, -10, 10), r.int(-30, 30)];
        return [sortedVals(r, n, -1000, -1), r.int(-3000, 0)];
      },
      edges: [
        [[-1, 2, 1, -4], 1],
        [[0, 0, 0], 1],
        [[1, 2, 3, 4], 10],
        [[-5, -3, -1, 2], 0],
        [[1000, 1000, 1000], -1000]
      ],
      cpp: `int three_sum_closest_value(vector<int>& nums, int target) {
    // 排序后用相向双指针：固定第一个数，剩下两个数从两端往中间夹
    vector<int> a = nums;
    sort(a.begin(), a.end());
    int n = (int)a.size();
    int best = a[0] + a[1] + a[2];
    for (int i = 0; i + 2 < n; i++) {
        int l = i + 1, r = n - 1;
        while (l < r) {
            int s = a[i] + a[l] + a[r];
            int curDiff = abs(s - target);
            int bestDiff = abs(best - target);
            // 差值更小就更新；差值一样时取更小的和
            if (curDiff < bestDiff || (curDiff == bestDiff && s < best)) best = s;
            if (s < target) l++;
            else if (s > target) r--;
            else return s;
        }
    }
    return best;
}`,
      py: `def three_sum_closest_value(nums, target):
    # 排序后用相向双指针：固定第一个数，剩下两个数从两端往中间夹
    a = sorted(nums)
    n = len(a)
    best = a[0] + a[1] + a[2]
    for i in range(n - 2):
        l, r = i + 1, n - 1
        while l < r:
            s = a[i] + a[l] + a[r]
            cur_diff = abs(s - target)
            best_diff = abs(best - target)
            # 差值更小就更新；差值一样时取更小的和
            if cur_diff < best_diff or (cur_diff == best_diff and s < best):
                best = s
            if s < target:
                l += 1
            elif s > target:
                r -= 1
            else:
                return s
    return best`,
      idea: ["数组排序后，固定第一个数 `nums[i]`，问题变成在右侧找两个数和最接近 `target - nums[i]`。", "两个指针从右侧区间两端向中间夹：和偏小就左指针右移，偏大就右指针左移，一路记录最优和。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "排序 + 相向双指针"
    },

    /* ---------------- 2. 三数之和不超过目标的最大值 ---------------- */
    {
      id: "tt-three-sum-floor",
      title: "三数之和不超过目标的最大值",
      difficulty: "中等",
      fn: "three_sum_floor",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个整数 `target`，在所有三个**下标互不相同**的数的和中，找出**不超过** `target` 的最大和。题目保证至少存在一组这样的三个数。",
      constraints: ["3 <= nums.length <= 40", "-1000 <= nums[i] <= 1000", "-5000 <= target <= 5000", "保证存在三个数之和不超过 target"],
      notes: ["1+2+3=6 不超过 6，所以答案是 6。", "三数和有 -7、-4、-2、1，不超过 -3 的最大值是 -4。", "5、5、5 都超过 4，但 1+1+1=3 不超过 4，答案是 3。"],
      gen: function (r, i) {
        const n = r.int(3, 40);
        const a = i % 2 === 0 ? sortedVals(r, n, -1000, 1000) : r.arr(n, -20, 20);
        const p = r.int(0, n - 3), q = r.int(p + 1, n - 2), t = r.int(q + 1, n - 1);
        const target = a[p] + a[q] + a[t] + r.int(0, 600);
        return [a, target];
      },
      edges: [
        [[1, 2, 3, 4, 5], 6],
        [[-5, -2, 0, 3], -3],
        [[1, 1, 1], 5],
        [[1000, 1000, 1000], 3000],
        [[-1000, -1000, -1000], -2999]
      ],
      cpp: `int three_sum_floor(vector<int>& nums, int target) {
    // 排序 + 固定第一个数，用双指针找不超过 target 的最大和
    vector<int> a = nums;
    sort(a.begin(), a.end());
    int n = (int)a.size();
    int best = -2000000000;
    for (int i = 0; i + 2 < n; i++) {
        int l = i + 1, r = n - 1;
        while (l < r) {
            int s = a[i] + a[l] + a[r];
            if (s <= target) {
                if (s > best) best = s;   // 这是一个合法的候选和
                l++;                      // 还没顶到上限，尝试换更大的数
            } else {
                r--;                      // 超了，只能把最大的数换小
            }
        }
    }
    return best;
}`,
      py: `def three_sum_floor(nums, target):
    # 排序 + 固定第一个数，用双指针找不超过 target 的最大和
    a = sorted(nums)
    n = len(a)
    best = None
    for i in range(n - 2):
        l, r = i + 1, n - 1
        while l < r:
            s = a[i] + a[l] + a[r]
            if s <= target:
                if best is None or s > best:
                    best = s      # 合法候选
                l += 1            # 还没顶到上限，尝试换更大的数
            else:
                r -= 1            # 超了，把最大的数换小
    return best`,
      idea: ["排序后固定第一个数，右侧用两个指针夹出最合适的两个数。", "当前和不超过目标时更新答案并右移左指针（想更大）；超过目标时左移右指针（想更小）。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "排序 + 相向双指针"
    },

    /* ---------------- 3. 三数之和不小于目标的最小值 ---------------- */
    {
      id: "tt-three-sum-ceil",
      title: "三数之和不小于目标的最小值",
      difficulty: "中等",
      fn: "three_sum_ceil",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个整数 `target`，在所有三个**下标互不相同**的数的和中，找出**不小于** `target` 的最小和。题目保证至少存在一组这样的三个数。",
      constraints: ["3 <= nums.length <= 40", "-1000 <= nums[i] <= 1000", "-5000 <= target <= 5000", "保证存在三个数之和不小于 target"],
      notes: ["三数和有 6、7、8、9、10 等，不小于 7 的最小和是 7。", "三个 10 的和是 30，不小于 10，所以答案是 30。", "三个数 -5、-2、0 的和为 -7，不小于 -8 的最小和就是 -7。"],
      gen: function (r, i) {
        const n = r.int(3, 40);
        const a = i % 2 === 0 ? sortedVals(r, n, -1000, 1000) : sortedVals(r, n, 0, 40);
        const p = r.int(0, n - 3), q = r.int(p + 1, n - 2), t = r.int(q + 1, n - 1);
        const target = a[p] + a[q] + a[t] - r.int(0, 600);
        return [a, target];
      },
      edges: [
        [[1, 2, 3, 4, 5], 7],
        [[10, 10, 10], 10],
        [[-5, -2, 0, 3], -8],
        [[1, 1, 1], 0],
        [[1000, 1000, 1000], 2500]
      ],
      cpp: `int three_sum_ceil(vector<int>& nums, int target) {
    // 排序 + 固定第一个数，用双指针找不小于 target 的最小和
    vector<int> a = nums;
    sort(a.begin(), a.end());
    int n = (int)a.size();
    int best = 2000000000;
    for (int i = 0; i + 2 < n; i++) {
        int l = i + 1, r = n - 1;
        while (l < r) {
            int s = a[i] + a[l] + a[r];
            if (s >= target) {
                if (s < best) best = s;   // 合法候选，尽量取小
                r--;                      // 还想更贴着目标，换小一点的最大数
            } else {
                l++;                      // 不够大，左指针右移
            }
        }
    }
    return best;
}`,
      py: `def three_sum_ceil(nums, target):
    # 排序 + 固定第一个数，用双指针找不小于 target 的最小和
    a = sorted(nums)
    n = len(a)
    best = None
    for i in range(n - 2):
        l, r = i + 1, n - 1
        while l < r:
            s = a[i] + a[l] + a[r]
            if s >= target:
                if best is None or s < best:
                    best = s      # 合法候选，尽量取小
                r -= 1            # 换小一点的最大数
            else:
                l += 1            # 不够大，左指针右移
    return best`,
      idea: ["与「不超过目标的最大和」对偶：合法条件反过来。", "当前和大于等于目标时记录答案并左移右指针（想更贴合目标），否则右移左指针（想变大）。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "排序 + 相向双指针"
    },

    /* ---------------- 4. 三数之和等于目标的所有去重方案 ---------------- */
    {
      id: "tt-three-sum-target",
      title: "三数之和等于目标的去重方案",
      difficulty: "中等",
      fn: "three_sum_target",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个整数 `target`，找出所有满足 `a + b + c == target` 的**不同数值三元组** `[a, b, c]`（同一组数值只输出一次，组内按非递减排列）。结果按第一个数、第二个数、第三个数的顺序从小到大排列。",
      constraints: ["3 <= nums.length <= 40", "-1000 <= nums[i] <= 1000", "-3000 <= target <= 3000"],
      notes: ["和为 0 的不同三元组是 [-1,-1,2] 和 [-1,0,1]。", "只有 0+1+2=3，答案是 [[0,1,2]]。", "四个 0 里选三个，数值三元组只有 [0,0,0] 一种。"],
      gen: function (r, i) {
        const n = r.int(3, 40);
        const a = i % 2 === 0 ? sortedVals(r, n, -20, 20) : sortedVals(r, n, -6, 6);
        if (i % 3 === 0) return [a, r.int(-30, 30)];
        const p = r.int(0, n - 3), q = r.int(p + 1, n - 2), t = r.int(q + 1, n - 1);
        return [a, a[p] + a[q] + a[t]];
      },
      edges: [
        [[-1, 0, 1, 2, -1, -4], 0],
        [[0, 1, 2], 3],
        [[0, 0, 0, 0], 0],
        [[-2, 0, 0, 2, 2], 0],
        [[1, 1, 1, 1], 4]
      ],
      cpp: `vector<vector<int>> three_sum_target(vector<int>& nums, int target) {
    // 排序后固定第一个数；右侧双指针找两数，同时跳过重复值保证三元组不重
    vector<int> a = nums;
    sort(a.begin(), a.end());
    int n = (int)a.size();
    vector<vector<int>> ans;
    for (int i = 0; i + 2 < n; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;   // 第一个数不重复取同一个值
        int l = i + 1, r = n - 1;
        while (l < r) {
            long long s = (long long)a[i] + a[l] + a[r];
            if (s == target) {
                ans.push_back({a[i], a[l], a[r]});
                int lv = a[l], rv = a[r];
                while (l < r && a[l] == lv) l++;     // 跳过重复的第二个数
                while (l < r && a[r] == rv) r--;     // 跳过重复的第三个数
            } else if (s < target) {
                l++;
            } else {
                r--;
            }
        }
    }
    return ans;
}`,
      py: `def three_sum_target(nums, target):
    # 排序后固定第一个数；右侧双指针找两数，并跳过重复值
    a = sorted(nums)
    n = len(a)
    ans = []
    for i in range(n - 2):
        if i > 0 and a[i] == a[i - 1]:
            continue
        l, r = i + 1, n - 1
        while l < r:
            s = a[i] + a[l] + a[r]
            if s == target:
                ans.append([a[i], a[l], a[r]])
                lv, rv = a[l], a[r]
                while l < r and a[l] == lv:
                    l += 1
                while l < r and a[r] == rv:
                    r -= 1
            elif s < target:
                l += 1
            else:
                r -= 1
    return ans`,
      idea: ["先排序，外层固定第一个数 `a`，把问题变成右侧区间里的「两数之和 = target - a」。", "右侧双指针找到一组后，把左右指针都跳过相同的值，避免输出重复三元组；外层也跳过重复的第一个数。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "排序 + 双指针去重"
    },

    /* ---------------- 5. 和小于目标的三元组个数 ---------------- */
    {
      id: "tt-count-triples-less",
      title: "和小于目标的三元组个数",
      difficulty: "中等",
      fn: "count_triples_less",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个整数 `target`，统计有多少组下标 `i < j < k` 满足 `nums[i] + nums[j] + nums[k] < target`。**值相同的元素按不同下标分别计数**。",
      constraints: ["3 <= nums.length <= 40", "-1000 <= nums[i] <= 1000", "-3000 <= target <= 3000"],
      notes: ["只有下标 {0,1,2} 这一组，1+1+2=4 小于 5，所以答案是 1。", "任何三个数的和都是 6，不小于 6，答案是 0。", "-3+-1+0=-4 小于 -2，另 -3+-1+1=-3 也小于 -2，共 2 组。"],
      gen: function (r, i) {
        const n = r.int(3, 40);
        if (i % 3 === 0) return [sortedVals(r, n, -1000, 1000), r.int(-3000, 3000)];
        if (i % 3 === 1) return [r.arr(n, -5, 5), r.int(-15, 15)];
        return [sortedVals(r, n, -1000, 0), r.int(-1500, 1500)];
      },
      edges: [
        [[1, 1, 2, 3], 5],
        [[1, 2, 3], 6],
        [[-3, -1, 0, 1], -2],
        [[0, 0, 0], 1],
        [[1000, 1000, 1000], 3000]
      ],
      cpp: `long long count_triples_less(vector<int>& nums, int target) {
    // 排序后固定第一个数：若 a[i]+a[l]+a[r] < target，则 r 从 l+1 到 r 的每个取值都成立
    vector<int> a = nums;
    sort(a.begin(), a.end());
    int n = (int)a.size();
    long long cnt = 0;
    for (int i = 0; i + 2 < n; i++) {
        int l = i + 1, r = n - 1;
        while (l < r) {
            long long s = (long long)a[i] + a[l] + a[r];
            if (s < target) {
                cnt += r - l;   // 右指针从 l+1 到 r 的所有组合都满足
                l++;
            } else {
                r--;
            }
        }
    }
    return cnt;
}`,
      py: `def count_triples_less(nums, target):
    # 排序后固定第一个数：若 a[i]+a[l]+a[r] < target，则右侧 r 个都成立
    a = sorted(nums)
    n = len(a)
    cnt = 0
    for i in range(n - 2):
        l, r = i + 1, n - 1
        while l < r:
            s = a[i] + a[l] + a[r]
            if s < target:
                cnt += r - l   # 右指针从 l+1 到 r 的所有组合都满足
                l += 1
            else:
                r -= 1
    return cnt`,
      idea: ["排序后固定第一个数，右侧用双指针：当前和已经小于目标时，右指针取 `l+1 .. r` 的任意位置都更小，因此一次性贡献 `r-l` 组。", "否则右指针左移，尝试让和变小。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "排序 + 双指针计数"
    },

    /* ---------------- 6. 四数之和的所有去重组合 ---------------- */
    {
      id: "tt-four-sum-unique",
      title: "四数之和的全部去重组合",
      difficulty: "中等",
      fn: "four_sum_unique",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个整数 `target`，找出所有满足 `a + b + c + d == target` 的**不同数值四元组** `[a, b, c, d]`（组内非递减、整组只输出一次）。结果按第一个数、第二个数、第三个数、第四个数的字典序从小到大排列。",
      constraints: ["4 <= nums.length <= 14", "-1000 <= nums[i] <= 1000", "-3000 <= target <= 3000"],
      notes: ["和为 0 的四元组是 [-2,-1,1,2]、[-2,0,0,2]、[-1,0,0,1]，按字典序排列。", "五个 2 里选四个，数值四元组只有 [2,2,2,2]。", "四个数全选正好 -3-1+0+2=-2，答案是 [[-3,-1,0,2]]。"],
      gen: function (r, i) {
        const n = r.int(4, 14);
        const a = i % 2 === 0 ? sortedVals(r, n, -10, 10) : sortedUniqueVals(r, n, -12, 12);
        if (i % 3 === 0) return [a, r.int(-20, 20)];
        const p = r.int(0, n - 4), q = r.int(p + 1, n - 3), t = r.int(q + 1, n - 2), u = r.int(t + 1, n - 1);
        return [a, a[p] + a[q] + a[t] + a[u]];
      },
      edges: [
        [[1, 0, -1, 0, -2, 2], 0],
        [[2, 2, 2, 2, 2], 8],
        [[-3, -1, 0, 2], -2],
        [[1, 2, 3, 4], 100],
        [[0, 0, 0, 0], 0]
      ],
      cpp: `vector<vector<int>> four_sum_unique(vector<int>& nums, int target) {
    // 排序后固定前两个数，后两个数用相向双指针找，四层都跳过重复值
    vector<int> a = nums;
    sort(a.begin(), a.end());
    int n = (int)a.size();
    vector<vector<int>> ans;
    for (int i = 0; i + 3 < n; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;
        for (int j = i + 1; j + 2 < n; j++) {
            if (j > i + 1 && a[j] == a[j - 1]) continue;
            int l = j + 1, r = n - 1;
            while (l < r) {
                long long s = (long long)a[i] + a[j] + a[l] + a[r];
                if (s == target) {
                    ans.push_back({a[i], a[j], a[l], a[r]});
                    int lv = a[l], rv = a[r];
                    while (l < r && a[l] == lv) l++;
                    while (l < r && a[r] == rv) r--;
                } else if (s < target) {
                    l++;
                } else {
                    r--;
                }
            }
        }
    }
    return ans;
}`,
      py: `def four_sum_unique(nums, target):
    # 排序后固定前两个数，后两个数用相向双指针找，并跳过重复值
    a = sorted(nums)
    n = len(a)
    ans = []
    for i in range(n - 3):
        if i > 0 and a[i] == a[i - 1]:
            continue
        for j in range(i + 1, n - 2):
            if j > i + 1 and a[j] == a[j - 1]:
                continue
            l, r = j + 1, n - 1
            while l < r:
                s = a[i] + a[j] + a[l] + a[r]
                if s == target:
                    ans.append([a[i], a[j], a[l], a[r]])
                    lv, rv = a[l], a[r]
                    while l < r and a[l] == lv:
                        l += 1
                    while l < r and a[r] == rv:
                        r -= 1
                elif s < target:
                    l += 1
                else:
                    r -= 1
    return ans`,
      idea: ["两层循环固定前两个数，剩下两个数就是「有序区间里的两数之和 = 剩余目标」，用相向双指针 O(n) 解决。", "每层固定数时跳过相同值，双指针命中后也跳过相同值，保证每种数值组合只出现一次。"],
      time: "O(n^3)",
      space: "O(n)",
      methodName: "排序 + 双层枚举 + 双指针"
    },

    /* ---------------- 7. 四数之和与目标的最小差 ---------------- */
    {
      id: "tt-four-sum-min-diff",
      title: "四个数之和与目标的最小差",
      difficulty: "中等",
      fn: "four_sum_min_diff",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个整数 `target`，从数组里选四个**下标互不相同**的数，求它们的和与 `target` 的绝对差的最小值（返回这个最小差值，而不是和）。",
      constraints: ["4 <= nums.length <= 30", "-1000 <= nums[i] <= 1000", "-3000 <= target <= 3000"],
      notes: ["1+2+3+4=10，正好等于目标 10，最小差是 0。", "四个 0 的和是 0，与 1 相差 1，答案是 1。", "四个数全选，和是 -2，与 0 相差 2，答案是 2。"],
      gen: function (r, i) {
        const n = r.int(4, 30);
        const a = i % 2 === 0 ? sortedVals(r, n, -800, 800) : r.arr(n, -30, 30);
        return [a, r.int(-2500, 2500)];
      },
      edges: [
        [[1, 2, 3, 4, 5], 10],
        [[0, 0, 0, 0], 1],
        [[-2, -1, 0, 1], 0],
        [[1000, 1000, 1000, 1000], -1000],
        [[-1000, 0, 0, 1000], 0]
      ],
      cpp: `int four_sum_min_diff(vector<int>& nums, int target) {
    // 排序后固定前两个数，后两个数用双指针逼近平滑目标，记录最小绝对差
    vector<int> a = nums;
    sort(a.begin(), a.end());
    int n = (int)a.size();
    int best = 2000000000;
    for (int i = 0; i + 3 < n; i++) {
        for (int j = i + 1; j + 2 < n; j++) {
            int l = j + 1, r = n - 1;
            while (l < r) {
                long long s = (long long)a[i] + a[j] + a[l] + a[r];
                long long diff = s - target;
                if (diff < 0) diff = -diff;
                if (diff < best) best = (int)diff;
                if (s < target) l++;
                else if (s > target) r--;
                else return 0;   // 已经能完全相等，差值不可能更小
            }
        }
    }
    return best;
}`,
      py: `def four_sum_min_diff(nums, target):
    # 排序后固定前两个数，后两个数用双指针逼近目标
    a = sorted(nums)
    n = len(a)
    best = None
    for i in range(n - 3):
        for j in range(i + 1, n - 2):
            l, r = j + 1, n - 1
            while l < r:
                s = a[i] + a[j] + a[l] + a[r]
                diff = abs(s - target)
                if best is None or diff < best:
                    best = diff
                if s < target:
                    l += 1
                elif s > target:
                    r -= 1
                else:
                    return 0   # 完全相等，差值不可能更小
    return best`,
      idea: ["四数之和可以拆成「固定前两个数 + 后两个数双指针」，整体是 O(n^3)。", "双指针按当前和与目标的大小关系移动，同时用绝对差更新答案；一旦相等直接返回 0。"],
      time: "O(n^3)",
      space: "O(n)",
      methodName: "排序 + 枚举 + 双指针"
    },

    /* ---------------- 8. 四数之和小于目标的方案数 ---------------- */
    {
      id: "tt-count-quads-less",
      title: "四数之和小于目标的方案数",
      difficulty: "困难",
      fn: "count_quads_less",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个整数 `target`，统计有多少组下标 `i < j < k < l` 满足 `nums[i] + nums[j] + nums[k] + nums[l] < target`。不同下标组合分别计数，即使它们的数值完全相同。",
      constraints: ["4 <= nums.length <= 30", "-500 <= nums[i] <= 500", "-1500 <= target <= 1500"],
      notes: ["唯一的一组四个数是 1+2+3+4=10，10 < 11，所以答案是 1。", "1+2+3+4=10，不小于 10，答案是 0。", "-2-1+0+0=-3 小于 0，答案是 1。"],
      gen: function (r, i) {
        const n = r.int(4, 30);
        if (i % 3 === 0) return [sortedVals(r, n, -500, 500), r.int(-1500, 1500)];
        if (i % 3 === 1) return [r.arr(n, -8, 8), r.int(-40, 40)];
        return [sortedVals(r, n, -500, -1), r.int(-1000, 0)];
      },
      edges: [
        [[1, 2, 3, 4], 11],
        [[1, 2, 3, 4], 10],
        [[-2, -1, 0, 0], 0],
        [[0, 0, 0, 0], 1],
        [[1000, 1000, 1000, 1000], 4000]
      ],
      cpp: `long long count_quads_less(vector<int>& nums, int target) {
    // 排序后固定前两个数，后两个数双指针：和已经小于剩余目标时一次性加 r-l 组
    vector<int> a = nums;
    sort(a.begin(), a.end());
    int n = (int)a.size();
    long long cnt = 0;
    for (int i = 0; i + 3 < n; i++) {
        for (int j = i + 1; j + 2 < n; j++) {
            long long rest = (long long)target - a[i] - a[j];
            int l = j + 1, r = n - 1;
            while (l < r) {
                if ((long long)a[l] + a[r] < rest) {
                    cnt += r - l;   // 固定 l 时，r 从 l+1 到当前 r 都满足
                    l++;
                } else {
                    r--;
                }
            }
        }
    }
    return cnt;
}`,
      py: `def count_quads_less(nums, target):
    # 排序后固定前两个数，后两个数双指针；和小于剩余目标时一次加 r-l 组
    a = sorted(nums)
    n = len(a)
    cnt = 0
    for i in range(n - 3):
        for j in range(i + 1, n - 2):
            rest = target - a[i] - a[j]
            l, r = j + 1, n - 1
            while l < r:
                if a[l] + a[r] < rest:
                    cnt += r - l   # 固定 l 时，r 从 l+1 到当前 r 都满足
                    l += 1
                else:
                    r -= 1
    return cnt`,
      idea: ["枚举前两个数后，剩余目标是 `target - a[i] - a[j]`，问题变成「有序区间里两数之和小于剩余目标的方案数」。", "双指针扫描：若当前两数之和已经小于剩余目标，则右指针取到 `l+1..r` 的任意值都成立，一次性累加 `r-l`。"],
      time: "O(n^3)",
      space: "O(n)",
      methodName: "排序 + 枚举 + 双指针计数"
    },

    /* ---------------- 9. 三个数的最小极差 ---------------- */
    {
      id: "tt-min-range-three",
      title: "三个数的最小极差",
      difficulty: "简单",
      fn: "min_range_three",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个长度至少为 `3` 的整数数组 `nums`，从中选三个下标互不相同的数，使「最大值减最小值」（极差）尽可能小，返回这个最小的极差。",
      constraints: ["3 <= nums.length <= 100", "-1000 <= nums[i] <= 1000"],
      notes: ["排序后是 1、4、7、9、15，选 4、7、9 时极差为 5，是最小的。", "三个数都等于 5，极差为 0。", "只能选全部三个数，极差是 10-(-10)=20。"],
      gen: function (r, i) {
        const n = r.int(3, 100);
        if (i % 4 === 0) return [sortedVals(r, n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, -5, 5)];
        if (i % 4 === 2) return [sortedVals(r, n, -1000, 1000)];
        const v = r.int(-1000, 1000);
        return [r.arr(n, v, v)];
      },
      edges: [
        [[4, 1, 9, 7, 15]],
        [[5, 5, 5]],
        [[-10, 0, 10]],
        [[1, 2, 100]],
        [[-3, -2, -1, 100]]
      ],
      cpp: `int min_range_three(vector<int>& nums) {
    // 排序后，极差最小的三个数一定是相邻的三个
    vector<int> a = nums;
    sort(a.begin(), a.end());
    int best = 2000000000;
    for (int i = 0; i + 2 < (int)a.size(); i++) {
        int range = a[i + 2] - a[i];
        if (range < best) best = range;
    }
    return best;
}`,
      py: `def min_range_three(nums):
    # 排序后，极差最小的三个数一定是相邻的三个
    a = sorted(nums)
    best = None
    for i in range(len(a) - 2):
        cur = a[i + 2] - a[i]
        if best is None or cur < best:
            best = cur
    return best`,
      idea: ["先把数组排序。三个数若不相邻，中间的数换成两者之间的数只会让极差不变或更小。", "所以只需检查所有相邻的三个数，取 `a[i+2]-a[i]` 的最小值。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "排序 + 相邻三数"
    },

    /* ---------------- 10. 能组成三角形的最大周长 ---------------- */
    {
      id: "tt-max-triangle-perimeter",
      title: "能组成三角形的最大周长",
      difficulty: "中等",
      fn: "max_triangle_perimeter",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个正整数数组 `nums`，从中选三个下标互不相同的数作为三角形的三条边。返回能组成三角形的**最大周长**；如果任意三个数都组不成三角形，返回 `0`。",
      constraints: ["3 <= nums.length <= 40", "1 <= nums[i] <= 1000"],
      notes: ["选 3、4、6 可以组成三角形（3+4>6），周长 13 最大。", "三条边都是 1，周长 3。", "1+2 并不大于 10，任意三边都组不成三角形，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(3, 40);
        if (i % 3 === 0) return [r.arr(n, 1, 1000)];
        if (i % 3 === 1) return [sortedVals(r, n, 1, 50)];
        return [sortedVals(r, n, 1, 1000)];
      },
      edges: [
        [[2, 3, 4, 6]],
        [[1, 1, 1]],
        [[1, 2, 10]],
        [[3, 3, 3, 3]],
        [[5, 4, 3]],
        [[1, 1, 100, 100]]
      ],
      cpp: `int max_triangle_perimeter(vector<int>& nums) {
    // 排序后从最大的边开始试：最大边确定时，另外两边取仅次于它的两条最容易凑成三角形
    vector<int> a = nums;
    sort(a.begin(), a.end());
    int n = (int)a.size();
    for (int i = n - 1; i >= 2; i--) {
        if (a[i - 2] + a[i - 1] > a[i]) return a[i - 2] + a[i - 1] + a[i];
    }
    return 0;
}`,
      py: `def max_triangle_perimeter(nums):
    # 排序后从最大的边开始试：另外两边取仅次于它的两条最容易凑成三角形
    a = sorted(nums)
    n = len(a)
    for i in range(n - 1, 1, -1):
        if a[i - 2] + a[i - 1] > a[i]:
            return a[i - 2] + a[i - 1] + a[i]
    return 0`,
      idea: ["先排序。假设最大边是 `a[i]`，那么另外两条边选仅次于它的 `a[i-1]`、`a[i-2]` 时和最大，最有可能满足三角形不等式。", "从后往前找第一个满足 `a[i-2] + a[i-1] > a[i]` 的位置，它的周长就是全局最大周长；全都找不到就返回 0。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "排序 + 相邻三数"
    },

    /* ---------------- 11. 能组成三角形的三元组个数 ---------------- */
    {
      id: "tt-count-triangles",
      title: "能组成三角形的三元组个数",
      difficulty: "中等",
      fn: "count_triangles",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个正整数数组 `nums`，统计有多少组下标 `i < j < k`，使得 `nums[i]`、`nums[j]`、`nums[k]` 可以作为三角形的三条边（任意两边之和大于第三边）。",
      constraints: ["3 <= nums.length <= 100", "1 <= nums[i] <= 1000"],
      notes: ["四个下标三元组里，(2,2,3)、(2,3,4)、(2,3,4) 三个能组成三角形，(2,2,4) 不行，答案是 3。", "1+2=3 并不大于 3，组不成三角形，答案是 0。", "任意选三个都是 3、3、3，四个三元组都成立，答案是 4。"],
      gen: function (r, i) {
        const n = r.int(3, 100);
        if (i % 3 === 0) return [r.arr(n, 1, 1000)];
        if (i % 3 === 1) return [sortedVals(r, n, 1, 40)];
        return [sortedVals(r, n, 1, 1000)];
      },
      edges: [
        [[2, 2, 3, 4]],
        [[1, 2, 3]],
        [[3, 3, 3, 3]],
        [[1, 1, 1, 1, 1]],
        [[10, 11, 12, 20]]
      ],
      cpp: `long long count_triangles(vector<int>& nums) {
    // 排序后把 a[k] 当最长边：用双指针数满足 a[l]+a[r] > a[k] 的 (l,r) 对数
    vector<int> a = nums;
    sort(a.begin(), a.end());
    int n = (int)a.size();
    long long cnt = 0;
    for (int k = 2; k < n; k++) {
        int l = 0, r = k - 1;
        while (l < r) {
            if (a[l] + a[r] > a[k]) {
                cnt += r - l;   // 固定 r 时，l 从 0..r-1 都满足
                r--;
            } else {
                l++;
            }
        }
    }
    return cnt;
}`,
      py: `def count_triangles(nums):
    # 排序后把 a[k] 当最长边：双指针数满足 a[l]+a[r] > a[k] 的对数
    a = sorted(nums)
    n = len(a)
    cnt = 0
    for k in range(2, n):
        l, r = 0, k - 1
        while l < r:
            if a[l] + a[r] > a[k]:
                cnt += r - l   # 固定 r 时，l 从 0 到 r-1 都满足
                r -= 1
            else:
                l += 1
    return cnt`,
      idea: ["排序后枚举最长边 `a[k]`，问题变成在 `0..k-1` 里数有多少对 `(l, r)` 满足 `a[l] + a[r] > a[k]`。", "双指针从两端夹：若 `a[l]+a[r] > a[k]`，则 `l` 取 `0..r-1` 都成立，一次加 `r-l` 后右指针左移；否则左指针右移。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "排序 + 双指针计数"
    },

    /* ---------------- 12. 按基准值三路稳定划分 ---------------- */
    {
      id: "tt-stable-three-way",
      title: "按基准值三路稳定划分",
      difficulty: "简单",
      fn: "stable_partition_by_pivot",
      params: [["nums", "int[]"], ["pivot", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个基准值 `pivot`，把数组划分成三段并返回新数组：前面是所有**小于** `pivot` 的数，中间是所有**等于** `pivot` 的数，后面是所有**大于** `pivot` 的数。每一段内部都保持元素原来的相对顺序（稳定划分）。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000", "-1000 <= pivot <= 1000"],
      notes: ["小于 4 的 3、1、1、2 保持原序在前，等于 4 的 4 在中间，大于 4 的 5、9、6 保持原序在后。", "三个数都等于基准值，全部落在中间段。", "空数组划分后还是空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) {
          const v = r.arr(n, -10, 10);
          return [v, r.pick(v.length ? v : [0])];
        }
        if (i % 3 === 1) return [r.arr(n, -1000, 1000), r.int(-1000, 1000)];
        return [r.arr(n, 0, 3), r.int(0, 3)];
      },
      edges: [
        [[3, 1, 4, 1, 5, 9, 2, 6], 4],
        [[2, 2, 2], 2],
        [[], 5],
        [[-1, 0, 1], 0],
        [[1000, -1000, 0], 0]
      ],
      cpp: `vector<int> stable_partition_by_pivot(vector<int>& nums, int pivot) {
    // 准备三个桶分别装 <、=、> 的元素；按原顺序 push 天然就是稳定的
    vector<int> less, equal, greater;
    for (int x : nums) {
        if (x < pivot) less.push_back(x);
        else if (x == pivot) equal.push_back(x);
        else greater.push_back(x);
    }
    vector<int> ans;
    for (int x : less) ans.push_back(x);
    for (int x : equal) ans.push_back(x);
    for (int x : greater) ans.push_back(x);
    return ans;
}`,
      py: `def stable_partition_by_pivot(nums, pivot):
    # 三个桶分别装 <、=、> 的元素；按原顺序收集天然稳定
    less = [x for x in nums if x < pivot]
    equal = [x for x in nums if x == pivot]
    greater = [x for x in nums if x > pivot]
    return less + equal + greater`,
      idea: ["三路划分的关键是把元素分成「小于、等于、大于」三组，中间一组保证划分后不再被移动。", "用三个列表按原顺序收集，最后依次拼接，就同时得到三路划分和稳定性。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "三路分桶"
    },

    /* ---------------- 13. 三色小球排序 ---------------- */
    {
      id: "tt-sort-three-colors",
      title: "三色小球排序",
      difficulty: "中等",
      fn: "sort_three_colors",
      params: [["colors", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "有若干小球排成一排，颜色用整数表示：`0` 表示红色，`1` 表示白色，`2` 表示蓝色。请把数组按红、白、蓝的顺序排好并返回（相同颜色的小球不分先后）。",
      constraints: ["0 <= colors.length <= 100", "colors[i] 只能是 0、1、2"],
      notes: ["两个红球、两个白球、两个蓝球，排序后是 [0,0,1,1,2,2]。", "只有一个红球，排序后还是 [0]。", "蓝、白、红排序后变成红、白、蓝。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const v = [];
        for (let k = 0; k < n; k++) v.push(r.int(0, 2));
        return [v];
      },
      edges: [
        [[2, 0, 2, 1, 1, 0]],
        [[0]],
        [[2, 1, 0]],
        [[1, 2, 0, 1]],
        [[2, 2, 2, 0]]
      ],
      cpp: `vector<int> sort_three_colors(vector<int>& colors) {
    // 只有三种取值：先数出每种颜色多少个，再按 0、1、2 的顺序重铺一遍
    int cnt[3] = {0, 0, 0};
    for (int c : colors) cnt[c]++;
    vector<int> ans;
    for (int c = 0; c < 3; c++) {
        for (int t = 0; t < cnt[c]; t++) ans.push_back(c);
    }
    return ans;
}`,
      py: `def sort_three_colors(colors):
    # 只有三种取值：数出每种颜色的个数，再按 0、1、2 重铺一遍
    ans = []
    for c in range(3):
        ans.extend([c] * colors.count(c))
    return ans`,
      idea: ["颜色只有 0、1、2 三种，先统计每种各有多少个。", "然后按 0、1、2 的顺序把对应数量的颜色依次写回数组即可。也可以用三路划分的一次扫描完成。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "计数重铺"
    },

    /* ---------------- 14. 合并三个有序数组 ---------------- */
    {
      id: "tt-merge-three-sorted",
      title: "合并三个有序数组",
      difficulty: "简单",
      fn: "merge_three_sorted",
      params: [["a", "int[]"], ["b", "int[]"], ["c", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定三个按**非递减顺序**排列的整数数组 `a`、`b`、`c`，把它们合并成一个非递减数组并返回。重复元素全部保留。",
      constraints: ["0 <= a.length, b.length, c.length <= 20", "-1000 <= 元素 <= 1000", "三个数组都已按非递减顺序排列"],
      notes: ["三个数组交错着取，合起来就是 1 到 9。", "三个空数组合并后还是空数组。", "按大小穿插合并得到 [1,2]。"],
      gen: function (r, i) {
        const na = r.int(0, 20), nb = r.int(0, 20), nc = r.int(0, 20);
        return [sortedVals(r, na, -1000, 1000), sortedVals(r, nb, -1000, 1000), sortedVals(r, nc, -1000, 1000)];
      },
      edges: [
        [[1, 4, 7], [2, 5, 8], [3, 6, 9]],
        [[], [], []],
        [[1], [], [2]],
        [[1, 1], [1], [0]],
        [[-3, 0], [], [3]]
      ],
      cpp: `vector<int> merge_three_sorted(vector<int>& a, vector<int>& b, vector<int>& c) {
    // 三个指针分别扫三个数组，每一步挑出当前最小的那个放进答案
    vector<int> ans;
    int i = 0, j = 0, k = 0;
    int na = (int)a.size(), nb = (int)b.size(), nc = (int)c.size();
    while (i < na || j < nb || k < nc) {
        int best = 2000000000, which = -1;
        if (i < na && a[i] < best) { best = a[i]; which = 0; }
        if (j < nb && b[j] < best) { best = b[j]; which = 1; }
        if (k < nc && c[k] < best) { best = c[k]; which = 2; }
        ans.push_back(best);
        if (which == 0) i++;
        else if (which == 1) j++;
        else k++;
    }
    return ans;
}`,
      py: `def merge_three_sorted(a, b, c):
    # 三个指针分别扫三个数组，每步挑当前最小值放进答案
    ans = []
    i = j = k = 0
    while i < len(a) or j < len(b) or k < len(c):
        best = None
        which = -1
        if i < len(a) and (best is None or a[i] < best):
            best = a[i]
            which = 0
        if j < len(b) and (best is None or b[j] < best):
            best = b[j]
            which = 1
        if k < len(c) and (best is None or c[k] < best):
            best = c[k]
            which = 2
        ans.append(best)
        if which == 0:
            i += 1
        elif which == 1:
            j += 1
        else:
            k += 1
    return ans`,
      idea: ["三个有序数组各设一个指针，每次比较三个当前元素，把最小的放进结果并让对应指针前进一步。", "某个数组走完后，其余数组剩下的元素本来就是有序的，继续按同样规则合并即可。"],
      time: "O(n_a + n_b + n_c)",
      space: "O(n_a + n_b + n_c)",
      methodName: "三路归并"
    },

    /* ---------------- 15. 三个有序数组的公共元素 ---------------- */
    {
      id: "tt-three-sorted-common",
      title: "三个有序数组的公共元素",
      difficulty: "中等",
      fn: "three_sorted_common",
      params: [["a", "int[]"], ["b", "int[]"], ["c", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定三个按**非递减顺序**排列的整数数组 `a`、`b`、`c`（元素可能重复），返回同时出现在三个数组里的所有值。每个值只输出一次，结果按升序排列。",
      constraints: ["0 <= a.length, b.length, c.length <= 40", "-1000 <= 元素 <= 1000", "三个数组都已按非递减顺序排列"],
      notes: ["2 和 4 同时出现在三个数组里，按升序输出 [2,4]。", "只有 2 同时出现在三个数组里，答案是 [2]。", "第一个数组是空的，没有公共元素，答案是空数组。"],
      gen: function (r, i) {
        if (i % 5 === 0) {
          const na = r.int(0, 8), nb = r.int(0, 8), nc = r.int(0, 8);
          return [sortedUniqueVals(r, na, -20, 20), sortedUniqueVals(r, nb, -20, 20), sortedUniqueVals(r, nc, -20, 20)];
        }
        const n = r.int(3, 15);
        const base = sortedUniqueVals(r, n, -20, 20);
        const makeArr = function () {
          const out = [];
          for (const v of base) if (r.next() < 0.7) out.push(v);
          return out;
        };
        return [makeArr(), makeArr(), makeArr()];
      },
      edges: [
        [[1, 2, 3, 4], [2, 4, 6], [2, 3, 4]],
        [[1, 2], [2, 3], [2]],
        [[], [1], [1]],
        [[1, 1, 2], [1, 2, 2], [1, 2]],
        [[0, 2, 4, 6], [0, 2, 4], [2, 4, 6]]
      ],
      cpp: `vector<int> three_sorted_common(vector<int>& a, vector<int>& b, vector<int>& c) {
    // 三个指针同步前进：谁小谁先走；三者相等时记录并一起跳过重复值
    vector<int> ans;
    int i = 0, j = 0, k = 0;
    int na = (int)a.size(), nb = (int)b.size(), nc = (int)c.size();
    while (i < na && j < nb && k < nc) {
        if (a[i] == b[j] && b[j] == c[k]) {
            ans.push_back(a[i]);
            int v = a[i];
            while (i < na && a[i] == v) i++;
            while (j < nb && b[j] == v) j++;
            while (k < nc && c[k] == v) k++;
        } else if (a[i] < b[j]) {
            int v = a[i];
            while (i < na && a[i] == v) i++;
        } else if (b[j] < c[k]) {
            int v = b[j];
            while (j < nb && b[j] == v) j++;
        } else {
            int v = c[k];
            while (k < nc && c[k] == v) k++;
        }
    }
    return ans;
}`,
      py: `def three_sorted_common(a, b, c):
    # 三个指针同步前进：谁小谁先走；三者相等时记录并跳过重复值
    ans = []
    i = j = k = 0
    while i < len(a) and j < len(b) and k < len(c):
        if a[i] == b[j] == c[k]:
            ans.append(a[i])
            v = a[i]
            while i < len(a) and a[i] == v:
                i += 1
            while j < len(b) and b[j] == v:
                j += 1
            while k < len(c) and c[k] == v:
                k += 1
        elif a[i] < b[j]:
            v = a[i]
            while i < len(a) and a[i] == v:
                i += 1
        elif b[j] < c[k]:
            v = b[j]
            while j < len(b) and b[j] == v:
                j += 1
        else:
            v = c[k]
            while k < len(c) and c[k] == v:
                k += 1
    return ans`,
      idea: ["三个有序数组各设一个指针同步推进：当前最小值不可能成为公共元素，直接跳过。", "三个指针指向的值相等时记录答案，并各自跳过这个值的所有重复出现，保证每个值只输出一次。"],
      time: "O(n_a + n_b + n_c)",
      space: "O(1)",
      methodName: "三指针求交"
    },

    /* ---------------- 16. 三个有序数组的最小覆盖区间 ---------------- */
    {
      id: "tt-smallest-range-three",
      title: "三个有序数组的最小覆盖区间",
      difficulty: "困难",
      fn: "smallest_range_three",
      params: [["a", "int[]"], ["b", "int[]"], ["c", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定三个**非空**且按非递减顺序排列的整数数组 `a`、`b`、`c`，请找一个闭区间 `[lo, hi]`，使它至少包含每个数组里的一个元素，并且区间长度（`hi - lo`）最小。返回 `[lo, hi]`；长度相同取 `lo` 更小的，`lo` 也相同取 `hi` 更小的。",
      constraints: ["1 <= a.length, b.length, c.length <= 20", "-1000 <= 元素 <= 1000", "三个数组都已按非递减顺序排列"],
      notes: ["取 4、20、18 时区间 [4,20] 长为 16；取 24、20、22 时区间 [20,24] 长为 4；再往右更长，最佳是 [20,24]。", "只能各取一个数，区间 [1,3] 长为 2。", "三个数组完全相同，取三个 1 就得到长度 0 的区间 [1,1]。"],
      gen: function (r, i) {
        if (i % 4 === 0) {
          return [sortedUniqueVals(r, r.int(1, 10), 0, 100), sortedUniqueVals(r, r.int(1, 10), 0, 100), sortedUniqueVals(r, r.int(1, 10), 0, 100)];
        }
        const n = r.int(3, 15);
        const base = sortedUniqueVals(r, n, -50, 50);
        const makeArr = function () {
          const out = [];
          for (const v of base) if (r.next() < 0.6) out.push(v);
          if (!out.length) out.push(base[r.int(0, base.length - 1)]);
          return out;
        };
        return [makeArr(), makeArr(), makeArr()];
      },
      edges: [
        [[4, 10, 15, 24, 26], [0, 9, 12, 20], [5, 18, 22, 30]],
        [[1], [2], [3]],
        [[1, 2, 3], [1, 2, 3], [1, 2, 3]],
        [[1, 5], [2, 6], [3, 7]],
        [[-10, 0, 10], [0], [0, 5]]
      ],
      cpp: `vector<int> smallest_range_three(vector<int>& a, vector<int>& b, vector<int>& c) {
    // 三个指针各指一个数组：当前区间以三者最小值为左端、最大值为右端
    int i = 0, j = 0, k = 0;
    int na = (int)a.size(), nb = (int)b.size(), nc = (int)c.size();
    int bestLo = 0, bestHi = 0, bestLen = 2000000000;
    while (i < na && j < nb && k < nc) {
        int lo = min(a[i], min(b[j], c[k]));
        int hi = max(a[i], max(b[j], c[k]));
        int len = hi - lo;
        // 长度更小就更新；长度相同取 lo 更小者
        if (len < bestLen || (len == bestLen && lo < bestLo)) {
            bestLen = len;
            bestLo = lo;
            bestHi = hi;
        }
        // 把当前最小值所在数组的指针往前移，才有可能缩小覆盖区间
        if (lo == a[i]) i++;
        else if (lo == b[j]) j++;
        else k++;
    }
    vector<int> ans;
    ans.push_back(bestLo);
    ans.push_back(bestHi);
    return ans;
}`,
      py: `def smallest_range_three(a, b, c):
    # 三个指针各指一个数组：区间以三者最小值为左端、最大值为右端
    i = j = k = 0
    best_lo = best_hi = 0
    best_len = None
    while i < len(a) and j < len(b) and k < len(c):
        lo = min(a[i], b[j], c[k])
        hi = max(a[i], b[j], c[k])
        length = hi - lo
        # 长度更小就更新；长度相同取 lo 更小者
        if best_len is None or length < best_len or (length == best_len and lo < best_lo):
            best_len = length
            best_lo = lo
            best_hi = hi
        # 把当前最小值所在数组的指针前移，才有机会缩小覆盖区间
        if lo == a[i]:
            i += 1
        elif lo == b[j]:
            j += 1
        else:
            k += 1
    return [best_lo, best_hi]`,
      idea: ["维护三个指针，当前区间就是三者当前元素的最小值到最大值。", "要让区间变短，只能把「最小值」往上抬，所以每次把取到最小值的那个指针向前移一步，途中记录最优区间。"],
      time: "O(n_a + n_b + n_c)",
      space: "O(1)",
      methodName: "多指针缩区间"
    },

    /* ---------------- 17. 合并三个有序数组的第 k 小 ---------------- */
    {
      id: "tt-kth-of-three-sorted",
      title: "合并三个有序数组的第k小",
      difficulty: "中等",
      fn: "kth_of_three_sorted",
      params: [["arrays", "int[][]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定三个按**非递减顺序**排列的整数数组（以 `arrays = [a, b, c]` 的形式给出，长度可以为 0）和一个整数 `k`，把它们合并成一个非递减数组后，返回其中的**第 `k` 小**元素（`k` 从 1 开始计数）。题目保证三个数组的总长度不少于 `k`。",
      constraints: ["arrays 恰好包含 3 个数组", "0 <= 每个数组长度 <= 25", "1 <= k <= 三个数组的总长度", "三个数组都已按非递减顺序排列"],
      notes: ["合并后是 [0,1,2,3,4]，第 3 小是 2。", "合并后是 [1,2,3,4]，第 4 小是 4。", "合并后是 [5,5,5]，第 2 小是 5。"],
      gen: function (r, i) {
        let na = 0, nb = 0, nc = 0;
        for (let t = 0; t < 30; t++) {
          na = r.int(0, 25); nb = r.int(0, 25); nc = r.int(0, 25);
          if (na + nb + nc > 0) break;
        }
        if (na + nb + nc === 0) na = 1;
        const k = r.int(1, na + nb + nc);
        return [[sortedVals(r, na, -1000, 1000), sortedVals(r, nb, -1000, 1000), sortedVals(r, nc, -1000, 1000)], k];
      },
      edges: [
        [[[1, 3], [2], [0, 4]], 3],
        [[[1, 2, 3], [4], []], 4],
        [[[5], [5], [5]], 2],
        [[[], [], [7]], 1],
        [[[-5, -1], [0], [-3, 2]], 5]
      ],
      cpp: `int kth_of_three_sorted(vector<vector<int>>& arrays, int k) {
    // 三路归并：每步取三个当前元素里的最小值，数到第 k 个就返回
    vector<int>& a = arrays[0];
    vector<int>& b = arrays[1];
    vector<int>& c = arrays[2];
    int i = 0, j = 0, t = 0;
    int count = 0;
    while (true) {
        int best = 2000000000, which = -1;
        if (i < (int)a.size() && a[i] < best) { best = a[i]; which = 0; }
        if (j < (int)b.size() && b[j] < best) { best = b[j]; which = 1; }
        if (t < (int)c.size() && c[t] < best) { best = c[t]; which = 2; }
        count++;
        if (count == k) return best;
        if (which == 0) i++;
        else if (which == 1) j++;
        else t++;
    }
}`,
      py: `def kth_of_three_sorted(arrays, k):
    # 三路归并：每步取三个当前元素的最小值，数到第 k 个就返回
    a, b, c = arrays[0], arrays[1], arrays[2]
    i = j = t = 0
    count = 0
    while True:
        best = None
        which = -1
        if i < len(a) and (best is None or a[i] < best):
            best = a[i]
            which = 0
        if j < len(b) and (best is None or b[j] < best):
            best = b[j]
            which = 1
        if t < len(c) and (best is None or c[t] < best):
            best = c[t]
            which = 2
        count += 1
        if count == k:
            return best
        if which == 0:
            i += 1
        elif which == 1:
            j += 1
        else:
            t += 1`,
      idea: ["这就是三路归并的「只走到第 k 步」版本：三个指针指向各自数组的当前元素。", "每一步把三个当前元素中的最小值取出来，计数到达 `k` 时立即返回，不需要真的合并整个数组。"],
      time: "O(k)",
      space: "O(1)",
      methodName: "三路归并"
    },

    /* ---------------- 18. 两个有序数组的并集去重 ---------------- */
    {
      id: "tt-union-two-sorted",
      title: "两个有序数组的并集去重",
      difficulty: "简单",
      fn: "union_two_sorted",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定两个按**非递减顺序**排列的整数数组 `a` 和 `b`（元素可能重复），返回它们的并集：只保留不同的值，并按升序排列。",
      constraints: ["0 <= a.length, b.length <= 50", "-1000 <= 元素 <= 1000", "两个数组都已按非递减顺序排列"],
      notes: ["1、2、3、4 都出现过，去重后是 [1,2,3,4]。", "两个空数组的并集还是空数组。", "两个数组里只有 1 和 2，答案是 [1,2]。"],
      gen: function (r, i) {
        const na = r.int(0, 50), nb = r.int(0, 50);
        if (i % 2 === 0) return [sortedVals(r, na, -5, 5), sortedVals(r, nb, -5, 5)];
        return [sortedVals(r, na, -1000, 1000), sortedVals(r, nb, -1000, 1000)];
      },
      edges: [
        [[1, 2, 3], [2, 3, 4]],
        [[], []],
        [[1, 1, 2], [1, 2, 2]],
        [[-3, 0], [0, 3]],
        [[5], [1, 2, 3]]
      ],
      cpp: `vector<int> union_two_sorted(vector<int>& a, vector<int>& b) {
    // 两个指针归并，遇到和答案末尾相同的值就跳过，实现去重
    vector<int> ans;
    int i = 0, j = 0;
    int na = (int)a.size(), nb = (int)b.size();
    while (i < na || j < nb) {
        int x;
        if (j >= nb || (i < na && a[i] <= b[j])) { x = a[i]; i++; }
        else { x = b[j]; j++; }
        if (ans.empty() || ans.back() != x) ans.push_back(x);
    }
    return ans;
}`,
      py: `def union_two_sorted(a, b):
    # 两个指针归并，遇到和答案末尾相同的值就跳过
    ans = []
    i = j = 0
    while i < len(a) or j < len(b):
        if j >= len(b) or (i < len(a) and a[i] <= b[j]):
            x = a[i]
            i += 1
        else:
            x = b[j]
            j += 1
        if not ans or ans[-1] != x:
            ans.append(x)
    return ans`,
      idea: ["像归并排序一样用两个指针取较小的元素；因为两个数组都有序，并集自然也是升序的。", "取出的元素如果和答案末尾相同，说明是重复值，直接跳过即可。"],
      time: "O(n_a + n_b)",
      space: "O(n_a + n_b)",
      methodName: "归并去重"
    },

    /* ---------------- 19. 两有序数组和为目标值的方案数 ---------------- */
    {
      id: "tt-count-pairs-two-sum",
      title: "两有序数组和为目标值的方案数",
      difficulty: "中等",
      fn: "count_pairs_two_sum",
      params: [["a", "int[]"], ["b", "int[]"], ["target", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定两个按**非递减顺序**排列的整数数组 `a`、`b` 和一个整数 `target`，统计有多少对下标 `(i, j)` 满足 `a[i] + b[j] == target`。同一个位置只能使用一次，但值相同的元素按不同下标分别计数。",
      constraints: ["0 <= a.length, b.length <= 40", "-1000 <= 元素 <= 1000", "-2000 <= target <= 2000", "两个数组都已按非递减顺序排列"],
      notes: ["1+3=4、2+2=4，共 2 对。", "a 是空数组，凑不出任何一对，答案是 0。", "两个 1 和两个 3 可以配成 2×2=4 对。"],
      gen: function (r, i) {
        const na = r.int(0, 40), nb = r.int(0, 40);
        if (i % 2 === 0) return [sortedVals(r, na, -50, 50), sortedVals(r, nb, -50, 50), r.int(-100, 100)];
        return [sortedVals(r, na, -1000, 1000), sortedVals(r, nb, -1000, 1000), r.int(-2000, 2000)];
      },
      edges: [
        [[1, 2, 3], [2, 3, 4], 4],
        [[], [1], 1],
        [[1, 1], [3, 3], 4],
        [[-2, -1, 0], [0, 1, 2], 0],
        [[5], [5], 10]
      ],
      cpp: `long long count_pairs_two_sum(vector<int>& a, vector<int>& b, int target) {
    // 双指针分别从 a 的头、b 的尾出发；相等时把两边相同的值成组统计
    int i = 0, j = (int)b.size() - 1;
    long long cnt = 0;
    while (i < (int)a.size() && j >= 0) {
        long long s = (long long)a[i] + b[j];
        if (s == target) {
            long long ca = 1, cb = 1;
            while (i + 1 < (int)a.size() && a[i + 1] == a[i]) { ca++; i++; }
            while (j - 1 >= 0 && b[j - 1] == b[j]) { cb++; j--; }
            cnt += ca * cb;
            i++;
            j--;
        } else if (s < target) {
            i++;
        } else {
            j--;
        }
    }
    return cnt;
}`,
      py: `def count_pairs_two_sum(a, b, target):
    # 双指针分别从 a 的头、b 的尾出发；相等时把两边相同的值成组统计
    i, j = 0, len(b) - 1
    cnt = 0
    while i < len(a) and j >= 0:
        s = a[i] + b[j]
        if s == target:
            ca = cb = 1
            while i + 1 < len(a) and a[i + 1] == a[i]:
                ca += 1
                i += 1
            while j - 1 >= 0 and b[j - 1] == b[j]:
                cb += 1
                j -= 1
            cnt += ca * cb
            i += 1
            j -= 1
        elif s < target:
            i += 1
        else:
            j -= 1
    return cnt`,
      idea: ["两个有序数组：一个指针从 `a` 的头出发、一个从 `b` 的尾出发，和偏小就右移前者，偏大就左移后者。", "命中时把两边相同的值分别数出个数，直接贡献 `ca * cb` 对，然后一起跳过这些重复值。"],
      time: "O(n_a + n_b)",
      space: "O(1)",
      methodName: "相向双指针计数"
    },

    /* ---------------- 20. 差的绝对值为目标的对数 ---------------- */
    {
      id: "tt-count-pairs-absdiff",
      title: "两有序数组差的绝对值为目标的方案数",
      difficulty: "困难",
      fn: "count_pairs_absdiff",
      params: [["a", "int[]"], ["b", "int[]"], ["target", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定两个按**非递减顺序**排列的整数数组 `a`、`b` 和一个**非负**整数 `target`，统计有多少对下标 `(i, j)` 满足 `|a[i] - b[j]| == target`。值相同的元素按不同下标分别计数。",
      constraints: ["0 <= a.length, b.length <= 40", "-1000 <= 元素 <= 1000", "0 <= target <= 2000", "两个数组都已按非递减顺序排列"],
      notes: ["|2-2|=0，是两个数组里唯一相等的一对，答案是 1。", "|1-3|=2、|2-4|=2，共 2 对。", "两个 1 和两个 3 两两相差 2，共 2×2=4 对。"],
      gen: function (r, i) {
        const na = r.int(0, 40), nb = r.int(0, 40);
        if (i % 2 === 0) return [sortedVals(r, na, -50, 50), sortedVals(r, nb, -50, 50), r.int(0, 60)];
        return [sortedVals(r, na, -1000, 1000), sortedVals(r, nb, -1000, 1000), r.int(0, 300)];
      },
      edges: [
        [[1, 2, 3], [2, 4], 0],
        [[1, 2], [3, 4], 2],
        [[1, 1], [3, 3], 2],
        [[], [1], 0],
        [[-5, 0], [0, 5], 5]
      ],
      cpp: `long long count_pairs_absdiff(vector<int>& a, vector<int>& b, int target) {
    // 先用双指针数 a[i]-b[j] == target 的对数
    long long cnt = 0;
    int i = 0, j = 0;
    while (i < (int)a.size() && j < (int)b.size()) {
        long long d = (long long)a[i] - b[j];
        if (d == target) {
            long long ca = 1, cb = 1;
            while (i + 1 < (int)a.size() && a[i + 1] == a[i]) { ca++; i++; }
            while (j + 1 < (int)b.size() && b[j + 1] == b[j]) { cb++; j++; }
            cnt += ca * cb;
            i++;
            j++;
        } else if (d < target) {
            i++;
        } else {
            j++;
        }
    }
    // target > 0 时，另一个方向 b[j]-a[i] == target 还要再数一遍；target=0 已包含在上面
    if (target > 0) {
        i = 0;
        j = 0;
        while (i < (int)a.size() && j < (int)b.size()) {
            long long d = (long long)b[j] - a[i];
            if (d == target) {
                long long ca = 1, cb = 1;
                while (i + 1 < (int)a.size() && a[i + 1] == a[i]) { ca++; i++; }
                while (j + 1 < (int)b.size() && b[j + 1] == b[j]) { cb++; j++; }
                cnt += ca * cb;
                i++;
                j++;
            } else if (d < target) {
                j++;
            } else {
                i++;
            }
        }
    }
    return cnt;
}`,
      py: `def count_pairs_absdiff(a, b, target):
    # 先数 a[i]-b[j] == target 的对数
    cnt = 0
    i = j = 0
    while i < len(a) and j < len(b):
        d = a[i] - b[j]
        if d == target:
            ca = cb = 1
            while i + 1 < len(a) and a[i + 1] == a[i]:
                ca += 1
                i += 1
            while j + 1 < len(b) and b[j + 1] == b[j]:
                cb += 1
                j += 1
            cnt += ca * cb
            i += 1
            j += 1
        elif d < target:
            i += 1
        else:
            j += 1
    # target > 0 时再数反方向 b[j]-a[i] == target；target=0 已在上面数过
    if target > 0:
        i = j = 0
        while i < len(a) and j < len(b):
            d = b[j] - a[i]
            if d == target:
                ca = cb = 1
                while i + 1 < len(a) and a[i + 1] == a[i]:
                    ca += 1
                    i += 1
                while j + 1 < len(b) and b[j + 1] == b[j]:
                    cb += 1
                    j += 1
                cnt += ca * cb
                i += 1
                j += 1
            elif d < target:
                j += 1
            else:
                i += 1
    return cnt`,
      idea: ["`|a[i]-b[j]| == target` 分成两个方向：`a[i]-b[j] == target` 和 `b[j]-a[i] == target`。", "每个方向都用双指针扫描有序数组，命中时把两边相同的值成组相乘；`target == 0` 时两个方向是同一件事，只数一次。"],
      time: "O(n_a + n_b)",
      space: "O(1)",
      methodName: "双指针双向计数"
    },

    /* ---------------- 21. 两数组各取一数和最接近零 ---------------- */
    {
      id: "tt-two-arrays-closest-zero",
      title: "两有序数组各取一数和最接近零",
      difficulty: "中等",
      fn: "two_arrays_closest_zero",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定两个**非空**且按非递减顺序排列的整数数组 `a`、`b`，从两个数组里各选一个数相加，求这个和的**绝对值的最小值**。",
      constraints: ["1 <= a.length, b.length <= 40", "-1000 <= 元素 <= 1000", "两个数组都已按非递减顺序排列"],
      notes: ["-5+4=-1、-2+1=-1，绝对值都是 1，没有更接近 0 的和，答案是 1。", "0+0=0，绝对值最小为 0。", "10 和 -10 相加为 0，答案是 0。"],
      gen: function (r, i) {
        const na = r.int(1, 40), nb = r.int(1, 40);
        return [sortedVals(r, na, -1000, 1000), sortedVals(r, nb, -1000, 1000)];
      },
      edges: [
        [[-5, -2, 3], [1, 4, 9]],
        [[0], [0]],
        [[10], [-10]],
        [[1], [1]],
        [[-1000], [1000]]
      ],
      cpp: `int two_arrays_closest_zero(vector<int>& a, vector<int>& b) {
    // 一个指针从 a 的头出发，一个从 b 的尾出发，向中间夹
    int i = 0, j = (int)b.size() - 1;
    int best = 2000000000;
    while (i < (int)a.size() && j >= 0) {
        long long s = (long long)a[i] + b[j];
        int cur = (int)(s < 0 ? -s : s);
        if (cur < best) best = cur;
        if (s < 0) i++;        // 和是负数，需要更大一点
        else if (s > 0) j--;   // 和是正数，需要更小一点
        else return 0;
    }
    return best;
}`,
      py: `def two_arrays_closest_zero(a, b):
    # 一个指针从 a 的头出发，一个从 b 的尾出发，向中间夹
    i, j = 0, len(b) - 1
    best = None
    while i < len(a) and j >= 0:
        s = a[i] + b[j]
        cur = abs(s)
        if best is None or cur < best:
            best = cur
        if s < 0:
            i += 1        # 和是负数，需要更大一点
        elif s > 0:
            j -= 1        # 和是正数，需要更小一点
        else:
            return 0
    return best`,
      idea: ["两个有序数组一个从左端、一个从右端向中间夹：和偏负说明需要更大，左指针右移；和偏正说明需要更小，右指针左移。", "每一步都用绝对值和当前最优比较，扫完就得到最接近 0 的绝对和。"],
      time: "O(n_a + n_b)",
      space: "O(1)",
      methodName: "相向双指针"
    },

    /* ---------------- 22. 两数组各不超过目标的最大和 ---------------- */
    {
      id: "tt-two-arrays-floor",
      title: "两有序数组和各不超过目标的最大和",
      difficulty: "中等",
      fn: "two_arrays_max_sum_leq",
      params: [["a", "int[]"], ["b", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定两个**非空**且按非递减顺序排列的整数数组 `a`、`b` 和一个整数 `target`，从两个数组里各取一个数相加，在所有**不超过** `target` 的和中取最大值返回。题目保证至少存在一组这样的数。",
      constraints: ["1 <= a.length, b.length <= 40", "-1000 <= 元素 <= 1000", "-2000 <= target <= 2000", "保证存在两个数之和不超过 target"],
      notes: ["所有组合的和里，不超过 10 的最大值是 9。", "1+1=2，不超过 3，答案是 2。", "不超过 0 的组合有 -5+3=-2、-1+2=1（超了）、-5+2=-3，最大是 -2。"],
      gen: function (r, i) {
        const na = r.int(1, 40), nb = r.int(1, 40);
        const a = sortedVals(r, na, -1000, 1000), b = sortedVals(r, nb, -1000, 1000);
        const x = r.int(0, na - 1), y = r.int(0, nb - 1);
        const target = a[x] + b[y] + r.int(0, 500);
        return [a, b, target];
      },
      edges: [
        [[1, 4, 7], [2, 5, 8], 10],
        [[1], [1], 3],
        [[-5, -1], [2, 3], 0],
        [[0], [0], 0],
        [[1000], [1000], 2000]
      ],
      cpp: `int two_arrays_max_sum_leq(vector<int>& a, vector<int>& b, int target) {
    // 一个指针从 a 的头、一个从 b 的尾：和超了就左移右指针，否则更新答案并右移左指针
    int i = 0, j = (int)b.size() - 1;
    int best = -2000000000;
    while (i < (int)a.size() && j >= 0) {
        long long s = (long long)a[i] + b[j];
        if (s <= target) {
            if (s > best) best = (int)s;
            i++;
        } else {
            j--;
        }
    }
    return best;
}`,
      py: `def two_arrays_max_sum_leq(a, b, target):
    # 一个指针从 a 的头、一个从 b 的尾：超了就左移右指针，否则更新答案并右移左指针
    i, j = 0, len(b) - 1
    best = None
    while i < len(a) and j >= 0:
        s = a[i] + b[j]
        if s <= target:
            if best is None or s > best:
                best = s
            i += 1
        else:
            j -= 1
    return best`,
      idea: ["和偏大时，唯一让和变小的办法是把 `b` 的指针左移；和不超过目标时，记录答案并右移 `a` 的指针，尝试凑出更大的和。", "两个指针一共只走 `n_a + n_b` 步。"],
      time: "O(n_a + n_b)",
      space: "O(1)",
      methodName: "相向双指针"
    },

    /* ---------------- 23. 三个有序数组和为目标值的方案数 ---------------- */
    {
      id: "tt-count-three-arrays-sum",
      title: "三个有序数组和为目标值的方案数",
      difficulty: "中等",
      fn: "count_three_arrays_sum",
      params: [["arrays", "int[][]"], ["target", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定三个按**非递减顺序**排列的整数数组（以 `arrays = [a, b, c]` 的形式给出，长度可以为 0）和一个整数 `target`，统计有多少组下标 `(i, j, k)` 满足 `a[i] + b[j] + c[k] == target`。",
      constraints: ["arrays 恰好包含 3 个数组", "0 <= 每个数组长度 <= 20", "-1000 <= 元素 <= 1000", "-3000 <= target <= 3000", "三个数组都已按非递减顺序排列"],
      notes: ["唯一满足的组合是 1+2+1=4，答案是 1。", "第一个数组为空，凑不出任何三元组，答案是 0。", "从三个数组各取一个 0 或 1，和为 1 的组合有 (0,0,1)、(0,1,0)、(1,0,0)，共 3 组。"],
      gen: function (r, i) {
        const na = r.int(0, 20), nb = r.int(0, 20), nc = r.int(0, 20);
        if (i % 3 === 0) return [[sortedVals(r, na, -30, 30), sortedVals(r, nb, -30, 30), sortedVals(r, nc, -30, 30)], r.int(-90, 90)];
        if (i % 3 === 1) return [[sortedVals(r, na, -5, 5), sortedVals(r, nb, -5, 5), sortedVals(r, nc, -5, 5)], r.int(-15, 15)];
        return [[sortedVals(r, na, 0, 30), sortedVals(r, nb, 0, 30), sortedVals(r, nc, 0, 30)], r.int(0, 90)];
      },
      edges: [
        [[[1, 2], [2, 3], [1, 2]], 4],
        [[[], [1], [1]], 2],
        [[[0, 1], [0, 1], [0, 1]], 1],
        [[[1], [1], [1]], 3],
        [[[-1], [0], [1]], 0]
      ],
      cpp: `long long count_three_arrays_sum(vector<vector<int>>& arrays, int target) {
    // 三个数组都不长，直接三重循环枚举所有组合并统计和等于 target 的组数
    vector<int>& a = arrays[0];
    vector<int>& b = arrays[1];
    vector<int>& c = arrays[2];
    long long cnt = 0;
    for (int x : a) {
        for (int y : b) {
            for (int z : c) {
                if ((long long)x + y + z == target) cnt++;
            }
        }
    }
    return cnt;
}`,
      py: `def count_three_arrays_sum(arrays, target):
    # 三个数组都不长，直接三重循环枚举所有组合
    a, b, c = arrays[0], arrays[1], arrays[2]
    cnt = 0
    for x in a:
        for y in b:
            for z in c:
                if x + y + z == target:
                    cnt += 1
    return cnt`,
      idea: ["数据规模只有 20，三重循环枚举 `a`、`b`、`c` 的所有取值组合即可。", "如果规模更大，可以先枚举前两个数组的和再做哈希或二分统计第三个数组的补数。"],
      time: "O(n_a * n_b * n_c)",
      space: "O(1)",
      methodName: "三重枚举计数"
    },

    /* ---------------- 24. 三个有序数组和小于目标的方案数 ---------------- */
    {
      id: "tt-count-three-arrays-less",
      title: "三个有序数组和小于目标的方案数",
      difficulty: "中等",
      fn: "count_three_arrays_less",
      params: [["arrays", "int[][]"], ["target", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定三个按**非递减顺序**排列的整数数组（以 `arrays = [a, b, c]` 的形式给出，长度可以为 0）和一个整数 `target`，统计有多少组下标 `(i, j, k)` 满足 `a[i] + b[j] + c[k] < target`。",
      constraints: ["arrays 恰好包含 3 个数组", "0 <= 每个数组长度 <= 20", "-1000 <= 元素 <= 1000", "-3000 <= target <= 3000", "三个数组都已按非递减顺序排列"],
      notes: ["八个组合的和分别是 4、5、5、6、5、6、6、7，小于 6 的有 4、5、5、5 四个，答案是 4。", "0+0+0=0 小于 1，答案是 1。", "第一个数组为空，凑不出任何三元组，答案是 0。"],
      gen: function (r, i) {
        const na = r.int(0, 20), nb = r.int(0, 20), nc = r.int(0, 20);
        if (i % 3 === 0) return [[sortedVals(r, na, -30, 30), sortedVals(r, nb, -30, 30), sortedVals(r, nc, -30, 30)], r.int(-90, 90)];
        if (i % 3 === 1) return [[sortedVals(r, na, 0, 20), sortedVals(r, nb, 0, 20), sortedVals(r, nc, 0, 20)], r.int(0, 60)];
        return [[sortedVals(r, na, -5, 5), sortedVals(r, nb, -5, 5), sortedVals(r, nc, -5, 5)], r.int(-15, 15)];
      },
      edges: [
        [[[1, 2], [2, 3], [1, 2]], 6],
        [[[0], [0], [0]], 1],
        [[[], [1], [1]], 2],
        [[[1], [1], [1]], 100],
        [[[-1], [0], [1]], 0]
      ],
      cpp: `long long count_three_arrays_less(vector<vector<int>>& arrays, int target) {
    // 直接三重循环：每个组合只要和小于 target 就计一组
    vector<int>& a = arrays[0];
    vector<int>& b = arrays[1];
    vector<int>& c = arrays[2];
    long long cnt = 0;
    for (int x : a) {
        for (int y : b) {
            for (int z : c) {
                if ((long long)x + y + z < target) cnt++;
            }
        }
    }
    return cnt;
}`,
      py: `def count_three_arrays_less(arrays, target):
    # 直接三重循环：和小于 target 就计一组
    a, b, c = arrays[0], arrays[1], arrays[2]
    cnt = 0
    for x in a:
        for y in b:
            for z in c:
                if x + y + z < target:
                    cnt += 1
    return cnt`,
      idea: ["规模很小，三重循环枚举全部组合并判断和是否小于 `target`。", "在有序数组上也可以固定前两个数组，用二分统计第三个数组里小于补数的元素个数。"],
      time: "O(n_a * n_b * n_c)",
      space: "O(1)",
      methodName: "三重枚举计数"
    },

    /* ---------------- 25. 四个有序数组和为目标值的方案数 ---------------- */
    {
      id: "tt-count-four-arrays-sum",
      title: "四个有序数组和为目标值的方案数",
      difficulty: "困难",
      fn: "count_four_arrays_sum",
      params: [["arrays", "int[][]"], ["target", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定四个按**非递减顺序**排列的整数数组（以 `arrays = [a, b, c, d]` 的形式给出，长度可以为 0）和一个整数 `target`，统计有多少组下标 `(i, j, k, l)` 满足 `a[i] + b[j] + c[k] + d[l] == target`。",
      constraints: ["arrays 恰好包含 4 个数组", "0 <= 每个数组长度 <= 15", "-1000 <= 元素 <= 1000", "-4000 <= target <= 4000", "四个数组都已按非递减顺序排列"],
      notes: ["只有 1+2+1+0=4 这一组，答案是 1。", "四个 0 相加等于 0，答案是 1。", "第一、四两个数组各含两个可选值，和为 3 的组合有 (1,1,1,0) 两次，答案是 2。"],
      gen: function (r, i) {
        const na = r.int(0, 15), nb = r.int(0, 15), nc = r.int(0, 15), nd = r.int(0, 15);
        if (i % 3 === 0) {
          return [[sortedVals(r, na, -20, 20), sortedVals(r, nb, -20, 20), sortedVals(r, nc, -20, 20), sortedVals(r, nd, -20, 20)], r.int(-80, 80)];
        }
        if (i % 3 === 1) {
          return [[sortedVals(r, na, -3, 3), sortedVals(r, nb, -3, 3), sortedVals(r, nc, -3, 3), sortedVals(r, nd, -3, 3)], r.int(-12, 12)];
        }
        return [[sortedVals(r, na, 0, 10), sortedVals(r, nb, 0, 10), sortedVals(r, nc, 0, 10), sortedVals(r, nd, 0, 10)], r.int(0, 40)];
      },
      edges: [
        [[[1, 2], [2], [1], [0, 1]], 4],
        [[[0], [0], [0], [0]], 0],
        [[[1, 1], [1], [1], [0, 1]], 3],
        [[[1], [2], [3], [4]], 10],
        [[[], [1], [2], [3]], 6]
      ],
      cpp: `long long count_four_arrays_sum(vector<vector<int>>& arrays, int target) {
    // 先把 a+b 与 c+d 的所有两两之和算出来，再对两个和数组用双指针统计配对
    vector<int>& a = arrays[0];
    vector<int>& b = arrays[1];
    vector<int>& c = arrays[2];
    vector<int>& d = arrays[3];
    vector<long long> ab, cd;
    for (int x : a) for (int y : b) ab.push_back((long long)x + y);
    for (int x : c) for (int y : d) cd.push_back((long long)x + y);
    sort(ab.begin(), ab.end());
    sort(cd.begin(), cd.end());
    long long cnt = 0;
    int i = 0, j = (int)cd.size() - 1;
    while (i < (int)ab.size() && j >= 0) {
        long long s = ab[i] + cd[j];
        if (s == target) {
            long long ca = 1, cb = 1;
            while (i + 1 < (int)ab.size() && ab[i + 1] == ab[i]) { ca++; i++; }
            while (j - 1 >= 0 && cd[j - 1] == cd[j]) { cb++; j--; }
            cnt += ca * cb;
            i++;
            j--;
        } else if (s < target) {
            i++;
        } else {
            j--;
        }
    }
    return cnt;
}`,
      py: `def count_four_arrays_sum(arrays, target):
    # 先把 a+b 与 c+d 的两两之和都算出来，排序后双指针统计配对
    a, b, c, d = arrays[0], arrays[1], arrays[2], arrays[3]
    ab = [x + y for x in a for y in b]
    cd = [x + y for x in c for y in d]
    ab.sort()
    cd.sort()
    cnt = 0
    i, j = 0, len(cd) - 1
    while i < len(ab) and j >= 0:
        s = ab[i] + cd[j]
        if s == target:
            ca = cb = 1
            while i + 1 < len(ab) and ab[i + 1] == ab[i]:
                ca += 1
                i += 1
            while j - 1 >= 0 and cd[j - 1] == cd[j]:
                cb += 1
                j -= 1
            cnt += ca * cb
            i += 1
            j -= 1
        elif s < target:
            i += 1
        else:
            j -= 1
    return cnt`,
      idea: ["直接四重循环太慢，把四个数组拆成两对：先算出 `a+b` 的所有和、`c+d` 的所有和。", "两个和数组排序后用相向双指针找和等于 `target` 的配对，命中时把两边相同的和成组相乘计入答案。"],
      time: "O(n_a*n_b + n_c*n_d + (n_a*n_b)log + (n_c*n_d)log)",
      space: "O(n_a*n_b + n_c*n_d)",
      methodName: "两两配对 + 双指针"
    }
  ]
};
