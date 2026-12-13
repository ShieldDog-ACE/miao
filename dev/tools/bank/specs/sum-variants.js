/* 喵站 · 题库 spec · 两数与多数之和（25 题）
 *
 * 主题：两数之和（无序）、三数之和、最接近的三数之和、四数之和、两数之差、和最接近目标值。
 * 出题口径见 dev/tools/bank/README.md；每题都由 check.js 用本机 g++ / python3 交叉验证。
 */
module.exports = {
  topic: "数组",
  problems: [
    {
      id: "sv-two-sum-exists",
      title: "无序数组中的两数之和判断",
      difficulty: "简单",
      fn: "has_pair_sum",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "bool",
      cases: 40,
      intro: "给定一个整数数组 `nums` 和一个目标整数 `target`，判断是否存在两个**不同下标** `i`、`j`（`i != j`），使得 `nums[i] + nums[j] == target`。存在返回 `true`，否则返回 `false`。",
      constraints: ["0 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "-2000 <= target <= 2000"],
      points: ["同一个元素不能重复使用，必须是两个不同下标。", "数组是无序的，不要假设它是升序。"],
      notes: ["2 + 7 = 9，用第 0、1 个元素正好凑成目标。", "1、2、3 里任意两数之和都不等于 7。", "两个 1 来自不同下标，1 + 1 = 2。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 4;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-1000, 1000));
          else if (mode === 1) nums.push(r.int(-5, 5));
          else if (mode === 2) nums.push(r.int(-500, 500) * 2);
          else nums.push(7);
        }
        let target;
        if (n >= 2 && i % 3 !== 2) {
          const p = r.int(0, n - 1), q = r.int(0, n - 1);
          target = nums[p] + nums[q];
        } else {
          target = r.int(-2000, 2000);
        }
        return [nums, target];
      },
      edges: [
        [[2, 7, 11, 15], 9],
        [[1, 2, 3], 7],
        [[1, 1, 1], 2],
        [[5], 10],
        [[], 0],
        [[-3, 4, 3, 90], 0]
      ],
      cpp: `bool has_pair_sum(vector<int>& nums, int target) {
    // 双重循环枚举所有下标对 i < j，看两数之和是否等于 target
    int n = (int)nums.size();
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] + nums[j] == target) return true;
        }
    }
    return false;
}`,
      py: `def has_pair_sum(nums, target):
    # 双重循环枚举所有下标对 i < j
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] + nums[j] == target:
                return True
    return False`,
      idea: ["枚举所有 `i < j` 的下标对，逐一检查两数之和。", "一旦命中就立刻返回 `true`，全部枚举完都没有命中则返回 `false`。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举数对"
    },
    {
      id: "sv-two-sum-indices",
      title: "和为目标值的最前下标对",
      difficulty: "简单",
      fn: "two_sum_pair_indices",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int[]",
      cases: 40,
      intro: "给定一个整数数组 `nums` 和目标整数 `target`，在所有满足 `nums[i] + nums[j] == target` 的下标对 `(i, j)`（`i < j`）中，返回**字典序最小**的那一对；如果不存在这样的下标对，返回 `[-1, -1]`。字典序最小指先让 `i` 尽量小，`i` 相同再让 `j` 尽量小。",
      constraints: ["2 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "-2000 <= target <= 2000"],
      points: ["按 `i` 从小到大、`j` 从小到大枚举时，第一组命中的就是字典序最小的下标对。"],
      notes: ["2 + 7 = 9，下标对是 [0, 1]。", "3 + 3 不行，因为要求不同下标；答案是 2 + 4 = 6，即 [1, 2]。", "没有两数之和等于 7，按约定返回 [-1, -1]。"],
      gen: function (r, i) {
        const n = r.int(2, 200);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-1000, 1000));
          else if (mode === 1) nums.push(r.int(-10, 10));
          else nums.push(r.int(0, 3) * 5);
        }
        let target;
        if (i % 2 === 0) {
          const p = r.int(0, n - 1), q = r.int(0, n - 1);
          target = nums[p] + nums[q];
        } else {
          target = r.int(-2000, 2000);
        }
        return [nums, target];
      },
      edges: [
        [[2, 7, 11, 15], 9],
        [[3, 2, 4], 6],
        [[1, 2, 3], 7],
        [[1, 1, 1], 2],
        [[0, 4, 3, 0], 0]
      ],
      cpp: `vector<int> two_sum_pair_indices(vector<int>& nums, int target) {
    // 按 i 从小到大、j 从小到大枚举，第一组命中就是字典序最小的下标对
    int n = (int)nums.size();
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] + nums[j] == target) {
                vector<int> ans;
                ans.push_back(i);
                ans.push_back(j);
                return ans;
            }
        }
    }
    vector<int> none;
    none.push_back(-1);
    none.push_back(-1);
    return none;
}`,
      py: `def two_sum_pair_indices(nums, target):
    # 按 i 从小到大、j 从小到大枚举，第一组命中就是字典序最小的下标对
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] + nums[j] == target:
                return [i, j]
    return [-1, -1]`,
      idea: ["两层循环的枚举顺序本身就是字典序：外层 `i` 递增，内层 `j` 递增。", "所以第一次遇到和为 `target` 的下标对就是答案；扫完都没遇到就返回 `[-1, -1]`。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "顺序枚举"
    },
    {
      id: "sv-two-sum-count",
      title: "和为目标值的数对计数",
      difficulty: "中等",
      fn: "count_pair_sum",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "long long",
      cases: 40,
      intro: "给定一个整数数组 `nums` 和目标整数 `target`，统计有多少个下标对 `(i, j)` 满足 `i < j` 且 `nums[i] + nums[j] == target`。同一个数值重复出现时按不同下标分别计数。",
      constraints: ["0 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "-2000 <= target <= 2000"],
      points: ["答案可能接近 2 万，用 `long long` / Python 整数都不怕。"],
      notes: ["1 + 4 = 5、2 + 3 = 5，共 2 对。", "四个 1 里任取两个都是 2，共 6 对。", "1 + 2 = 3，只有 1 对。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-1000, 1000));
          else if (mode === 1) nums.push(r.int(-20, 20));
          else nums.push(r.int(0, 10));
        }
        let target;
        if (n >= 2 && i % 2 === 0) {
          const p = r.int(0, n - 1), q = r.int(0, n - 1);
          target = nums[p] + nums[q];
        } else {
          target = r.int(-40, 40);
        }
        return [nums, target];
      },
      edges: [
        [[1, 2, 3, 4], 5],
        [[1, 1, 1, 1], 2],
        [[1, 2], 3],
        [[1, 2], 4],
        [[0, 0, 0], 0]
      ],
      cpp: `long long count_pair_sum(vector<int>& nums, int target) {
    // 枚举所有 i < j 的数对，和为 target 就把计数加一
    long long cnt = 0;
    int n = (int)nums.size();
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] + nums[j] == target) cnt++;
        }
    }
    return cnt;
}`,
      py: `def count_pair_sum(nums, target):
    # 枚举所有 i < j 的数对并计数
    cnt = 0
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] + nums[j] == target:
                cnt += 1
    return cnt`,
      idea: ["两层循环枚举每一个下标对，命中目标就计数。", "也可以先统计每个值的出现次数，再让每对数值只算一次组合数，把复杂度降到 O(n + V)。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举数对"
    },
    {
      id: "sv-two-sum-all-pairs",
      title: "和为目标值的全部下标对",
      difficulty: "中等",
      fn: "all_pair_sum_indices",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int[][]",
      cases: 36,
      intro: "给定一个整数数组 `nums` 和目标整数 `target`，返回**所有**满足 `nums[i] + nums[j] == target` 的下标对 `[i, j]`（`i < j`）。结果按 `i` 升序排列，`i` 相同时按 `j` 升序排列；没有满足条件的下标对时返回空数组。",
      constraints: ["0 <= nums.length <= 30", "-1000 <= nums[i] <= 1000", "-2000 <= target <= 2000"],
      points: ["下标对会很多（最多 435 对），记得按题目要求的顺序输出。"],
      notes: ["2 + 7 = 9，只有 [0, 1] 这一对。", "1 + 4 = 5 得 [0, 3]，2 + 3 = 5 得 [1, 2]，按 i 升序排列。", "三个 1 两两组合，共三对。"],
      gen: function (r, i) {
        const n = r.int(0, 30);
        const mode = i % 2;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-10, 10));
          else nums.push(r.int(-1000, 1000));
        }
        let target;
        if (n >= 2 && i % 3 !== 0) {
          const p = r.int(0, n - 1), q = r.int(0, n - 1);
          target = nums[p] + nums[q];
        } else {
          target = r.int(-2000, 2000);
        }
        return [nums, target];
      },
      edges: [
        [[2, 7, 11, 15], 9],
        [[1, 2, 3, 4], 5],
        [[1, 1, 1], 2],
        [[1, 2], 5],
        [[5, 5], 10]
      ],
      cpp: `vector<vector<int>> all_pair_sum_indices(vector<int>& nums, int target) {
    // 按 i、j 递增顺序枚举，天然满足要求的输出顺序
    vector<vector<int>> ans;
    int n = (int)nums.size();
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] + nums[j] == target) {
                vector<int> p;
                p.push_back(i);
                p.push_back(j);
                ans.push_back(p);
            }
        }
    }
    return ans;
}`,
      py: `def all_pair_sum_indices(nums, target):
    # 按 i、j 递增顺序枚举，天然满足要求的输出顺序
    ans = []
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] + nums[j] == target:
                ans.append([i, j])
    return ans`,
      idea: ["两层循环按 `i` 递增、`j` 递增枚举下标对，命中就追加到答案。", "枚举顺序正好就是要求的输出顺序，不需要额外排序。"],
      time: "O(n^2 + k)",
      space: "O(k)",
      methodName: "顺序枚举"
    },
    {
      id: "sv-two-sum-unique-pairs",
      title: "和为目标值的去重数值对",
      difficulty: "中等",
      fn: "unique_pair_values",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int[][]",
      cases: 40,
      intro: "给定一个整数数组 `nums` 和目标整数 `target`，找出所有**数值对** `[a, b]`（`a <= b`），使得数组里存在两个不同下标的元素分别等于 `a` 与 `b`，且 `a + b == target`。同一个数值对只输出一次，结果按第一个数 `a` 升序排列。",
      constraints: ["0 <= nums.length <= 100", "-50 <= nums[i] <= 50", "-200 <= target <= 200"],
      points: ["先排序，再用左右双指针；遇到重复数值要及时跳过，否则会重复输出。"],
      notes: ["1 + 4 = 5、2 + 3 = 5，答案是 [[1, 4], [2, 3]]。", "三个 1 里任取两个都是 1 + 1 = 2，但同一个数值对只输出一次。", "没有任何数值对的和为 6，返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-50, 50));
          else if (mode === 1) nums.push(r.int(-10, 10));
          else nums.push(r.int(0, 20));
        }
        let target;
        if (n >= 2 && i % 2 === 0) {
          const p = r.int(0, n - 1), q = r.int(0, n - 1);
          target = nums[p] + nums[q];
        } else {
          target = r.int(-100, 100);
        }
        return [nums, target];
      },
      edges: [
        [[1, 2, 3, 4], 5],
        [[1, 1, 1], 2],
        [[1, 2], 6],
        [[-1, 0, 1, 2], 1],
        [[0, 0, 0, 0], 0]
      ],
      cpp: `vector<vector<int>> unique_pair_values(vector<int>& nums, int target) {
    // 先排序，再用左右双指针向中间收拢；命中后跳过重复数值避免重复输出
    vector<int> a;
    for (int x : nums) a.push_back(x);
    sort(a.begin(), a.end());
    vector<vector<int>> ans;
    int l = 0, r = (int)a.size() - 1;
    while (l < r) {
        int s = a[l] + a[r];
        if (s < target) {
            l++;
        } else if (s > target) {
            r--;
        } else {
            vector<int> p;
            p.push_back(a[l]);
            p.push_back(a[r]);
            ans.push_back(p);
            int lv = a[l], rv = a[r];
            while (l < r && a[l] == lv) l++;
            while (l < r && a[r] == rv) r--;
        }
    }
    return ans;
}`,
      py: `def unique_pair_values(nums, target):
    # 先排序，再用左右双指针向中间收拢；命中后跳过重复数值避免重复输出
    a = sorted(nums)
    ans = []
    l, r = 0, len(a) - 1
    while l < r:
        s = a[l] + a[r]
        if s < target:
            l += 1
        elif s > target:
            r -= 1
        else:
            ans.append([a[l], a[r]])
            lv, rv = a[l], a[r]
            while l < r and a[l] == lv:
                l += 1
            while l < r and a[r] == rv:
                r -= 1
    return ans`,
      idea: ["把数组排序后，左右两个指针分别从两端出发。", "两数之和偏小就左指针右移，偏大就右指针左移；命中后记录并跳过所有重复值。", "这样输出天然按第一个数升序，且每个数值对只出现一次。"],
      time: "O(n log n)",
      space: "O(n)",
      challenge: "O(n^2)",
      methodName: "排序 + 双指针"
    },
    {
      id: "sv-two-sum-min-gap",
      title: "和为目标值的最短下标距离",
      difficulty: "中等",
      fn: "min_pair_index_gap",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 36,
      intro: "给定一个整数数组 `nums` 和目标整数 `target`，在所有满足 `nums[i] + nums[j] == target` 的下标对 `(i, j)`（`i < j`）中，返回最小的下标距离 `j - i`；如果不存在这样的下标对，返回 `-1`。",
      constraints: ["0 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "-2000 <= target <= 2000"],
      points: ["下标距离是 `j - i`，不是数值之差。"],
      notes: ["2 + 7 = 9 对应下标对 (0, 1)，距离是 1。", "只有 2 + 3 = 5 命中，对应下标 (1, 3)，距离是 2。", "没有两数之和等于 10，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-1000, 1000));
          else if (mode === 1) nums.push(r.int(-10, 10));
          else nums.push(r.int(0, 5) * 2);
        }
        let target;
        if (n >= 2 && i % 2 === 0) {
          const p = r.int(0, n - 1), q = r.int(0, n - 1);
          target = nums[p] + nums[q];
        } else {
          target = r.int(-2000, 2000);
        }
        return [nums, target];
      },
      edges: [
        [[2, 7, 11, 15], 9],
        [[1, 2, 3, 1], 5],
        [[1, 2, 3], 10],
        [[1, 1, 1], 2],
        [[4, 3, 2, 1], 3]
      ],
      cpp: `int min_pair_index_gap(vector<int>& nums, int target) {
    // 枚举所有下标对，命中目标时用 j - i 更新最短距离
    int best = -1;
    int n = (int)nums.size();
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] + nums[j] == target) {
                if (best < 0 || j - i < best) best = j - i;
            }
        }
    }
    return best;
}`,
      py: `def min_pair_index_gap(nums, target):
    # 枚举所有下标对，命中目标时用 j - i 更新最短距离
    best = -1
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] + nums[j] == target:
                if best < 0 or j - i < best:
                    best = j - i
    return best`,
      idea: ["枚举所有下标对并检查两数之和。", "命中时用 `j - i` 挑战当前最优值；一次都没命中就保持 `-1`。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举数对"
    },
    {
      id: "sv-three-sum-exists",
      title: "三元之和的存在性判断",
      difficulty: "中等",
      fn: "has_triple_sum",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "bool",
      cases: 36,
      intro: "给定一个整数数组 `nums` 和目标整数 `target`，判断是否存在三个**互不相同**的下标 `i`、`j`、`k`（`i < j < k`），使得 `nums[i] + nums[j] + nums[k] == target`。存在返回 `true`，否则返回 `false`。",
      constraints: ["0 <= nums.length <= 30", "-50 <= nums[i] <= 50", "-200 <= target <= 200"],
      points: ["三个下标必须互不相同；数组是无序的。"],
      notes: ["1 + 2 + 3 = 6，恰好是全部三个元素。", "1、2、3 里任意三个数之和是 6，永远到不了 7。", "三个 0 相加正是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 30);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-50, 50));
          else if (mode === 1) nums.push(r.int(-10, 10));
          else nums.push(r.int(-5, 5));
        }
        let target;
        if (n >= 3 && i % 2 === 0) {
          const idx = [];
          while (idx.length < 3) {
            const p = r.int(0, n - 1);
            if (idx.indexOf(p) < 0) idx.push(p);
          }
          target = nums[idx[0]] + nums[idx[1]] + nums[idx[2]];
        } else {
          target = r.int(-200, 200);
        }
        return [nums, target];
      },
      edges: [
        [[1, 2, 3], 6],
        [[1, 2, 3], 7],
        [[0, 0, 0], 0],
        [[1, 2], 6],
        [[-1, -2, -3], -6]
      ],
      cpp: `bool has_triple_sum(vector<int>& nums, int target) {
    // 三重循环枚举所有 i < j < k，检查三元之和是否等于 target
    int n = (int)nums.size();
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            for (int k = j + 1; k < n; k++) {
                if (nums[i] + nums[j] + nums[k] == target) return true;
            }
        }
    }
    return false;
}`,
      py: `def has_triple_sum(nums, target):
    # 三重循环枚举所有 i < j < k
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                if nums[i] + nums[j] + nums[k] == target:
                    return True
    return False`,
      idea: ["直接三重循环枚举所有下标组合 `i < j < k`。", "只要有一组和为 `target` 就返回 `true`，扫完返回 `false`。", "排序后用双指针可以把内两层降到 O(n)，整体 O(n^2)。"],
      time: "O(n^3)",
      space: "O(1)",
      methodName: "三重枚举"
    },
    {
      id: "sv-three-sum-count",
      title: "三元之和的方案计数",
      difficulty: "中等",
      fn: "count_triple_sum",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "long long",
      cases: 36,
      intro: "给定一个整数数组 `nums` 和目标整数 `target`，统计有多少个下标三元组 `(i, j, k)` 满足 `i < j < k` 且 `nums[i] + nums[j] + nums[k] == target`。数值相同但下标不同的三元组分别计数。",
      constraints: ["0 <= nums.length <= 24", "-5 <= nums[i] <= 5", "-20 <= target <= 20"],
      points: ["题目问的是下标三元组的个数，不是不同数值组合的个数。"],
      notes: ["1 + 2 + 3 = 6，只有 1 个三元组。", "四个 1 里任取三个都是 3，共 C(4,3) = 4 个。", "1、2、3 之和是 6，凑不出 7，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 24);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-5, 5));
          else if (mode === 1) nums.push(r.int(0, 3));
          else nums.push(r.int(-2, 2));
        }
        let target;
        if (n >= 3 && i % 2 === 0) {
          const idx = [];
          while (idx.length < 3) {
            const p = r.int(0, n - 1);
            if (idx.indexOf(p) < 0) idx.push(p);
          }
          target = nums[idx[0]] + nums[idx[1]] + nums[idx[2]];
        } else {
          target = r.int(-20, 20);
        }
        return [nums, target];
      },
      edges: [
        [[1, 2, 3, 4], 6],
        [[1, 1, 1, 1], 3],
        [[1, 2, 3], 7],
        [[0, 0, 0, 0], 0],
        [[-1, 2, 3], 4]
      ],
      cpp: `long long count_triple_sum(vector<int>& nums, int target) {
    // 三重循环枚举所有 i < j < k，命中目标就计数
    long long cnt = 0;
    int n = (int)nums.size();
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            for (int k = j + 1; k < n; k++) {
                if (nums[i] + nums[j] + nums[k] == target) cnt++;
            }
        }
    }
    return cnt;
}`,
      py: `def count_triple_sum(nums, target):
    # 三重循环枚举所有 i < j < k 并计数
    cnt = 0
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                if nums[i] + nums[j] + nums[k] == target:
                    cnt += 1
    return cnt`,
      idea: ["三重循环枚举全部下标组合，逐个检查三元之和。", "注意计数的是下标组合，重复数值要按不同下标的组合分别累加。"],
      time: "O(n^3)",
      space: "O(1)",
      methodName: "三重枚举"
    },
    {
      id: "sv-three-sum-zero-triples",
      title: "和三为零的去重三元组",
      difficulty: "中等",
      fn: "zero_sum_triples",
      params: [["nums", "int[]"]],
      ret: "int[][]",
      cases: 36,
      intro: "给定一个整数数组 `nums`，找出所有和为 `0` 的三元组 `[a, b, c]`（三元组内部按 `a <= b <= c` 排列）。同一个三元组只输出一次，结果按字典序升序排列；不存在时返回空数组。",
      constraints: ["0 <= nums.length <= 60", "-1000 <= nums[i] <= 1000"],
      points: ["先排序，再固定第一个数，剩下两数用双指针找；固定位和内层指针都要跳过重复值。"],
      notes: ["-1 + (-1) + 2 = 0，-1 + 0 + 1 = 0；数值相同只算一次，所以只有这两组。", "三个 0 自己就是一组。", "1、2、3 都是正数，凑不出 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-10, 10));
          else if (mode === 1) nums.push(r.int(-5, 5));
          else nums.push(r.int(-1000, 1000));
        }
        return [nums];
      },
      edges: [
        [[-1, 0, 1, 2, -1, -4]],
        [[0, 0, 0]],
        [[1, 2, 3]],
        [[-2, 0, 2, 4]],
        [[0, 0, 0, 0]]
      ],
      cpp: `vector<vector<int>> zero_sum_triples(vector<int>& nums) {
    // 排序后固定第一个数，剩下两个数用双指针向中间收拢
    vector<int> a;
    for (int x : nums) a.push_back(x);
    sort(a.begin(), a.end());
    vector<vector<int>> ans;
    int n = (int)a.size();
    for (int i = 0; i < n - 2; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;   // 固定位跳过重复值
        int l = i + 1, r = n - 1;
        while (l < r) {
            int s = a[i] + a[l] + a[r];
            if (s < 0) {
                l++;
            } else if (s > 0) {
                r--;
            } else {
                vector<int> t;
                t.push_back(a[i]);
                t.push_back(a[l]);
                t.push_back(a[r]);
                ans.push_back(t);
                int lv = a[l], rv = a[r];
                while (l < r && a[l] == lv) l++;
                while (l < r && a[r] == rv) r--;
            }
        }
    }
    return ans;
}`,
      py: `def zero_sum_triples(nums):
    # 排序后固定第一个数，剩下两个数用双指针向中间收拢
    a = sorted(nums)
    ans = []
    n = len(a)
    for i in range(n - 2):
        if i > 0 and a[i] == a[i - 1]:
            continue  # 固定位跳过重复值
        l, r = i + 1, n - 1
        while l < r:
            s = a[i] + a[l] + a[r]
            if s < 0:
                l += 1
            elif s > 0:
                r -= 1
            else:
                ans.append([a[i], a[l], a[r]])
                lv, rv = a[l], a[r]
                while l < r and a[l] == lv:
                    l += 1
                while l < r and a[r] == rv:
                    r -= 1
    return ans`,
      idea: ["先把数组排序，这样三元组内部自然满足升序。", "固定第一个数 `a[i]`，在它右边用左右双指针找两数，使三数之和为 0。", "固定位命中后跳过相同的值，双指针命中后也跳过重复值，保证三元组不重复。"],
      time: "O(n^2)",
      space: "O(n)",
      challenge: "O(n^3)",
      methodName: "排序 + 双指针"
    },
    {
      id: "sv-three-sum-closest-sum",
      title: "最接近目标值的三元之和",
      difficulty: "中等",
      fn: "closest_triple_sum",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 40,
      intro: "给定一个长度至少为 `3` 的整数数组 `nums` 和目标整数 `target`，在所有下标三元组 `i < j < k` 对应的三元之和中，返回与 `target` **绝对差最小**的那个和。如果有两个三元之和与 `target` 的距离相同，返回其中**较小**的那个和。",
      constraints: ["3 <= nums.length <= 40", "-1000 <= nums[i] <= 1000", "-3000 <= target <= 3000"],
      points: ["比较规则写死：先比绝对差，绝对差相同再比和的大小。"],
      notes: ["四个数里能凑出的三元之和是 2、-3、-4、-1，离目标 1 最近的是 2。", "唯一的三元之和是 6，与目标 7 差 1。", "唯一的三元之和是 0，与目标 1 差 1。"],
      gen: function (r, i) {
        const n = r.int(3, 40);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-1000, 1000));
          else if (mode === 1) nums.push(r.int(-10, 10));
          else nums.push(r.int(0, 100));
        }
        let target;
        if (i % 2 === 0) {
          const idx = [];
          while (idx.length < 3) {
            const p = r.int(0, n - 1);
            if (idx.indexOf(p) < 0) idx.push(p);
          }
          target = nums[idx[0]] + nums[idx[1]] + nums[idx[2]];
        } else {
          target = r.int(-2000, 2000);
        }
        return [nums, target];
      },
      edges: [
        [[-1, 2, 1, -4], 1],
        [[1, 2, 3], 7],
        [[0, 0, 0], 1],
        [[1, 1, 1], 5],
        [[100, 200, 300], 1000]
      ],
      cpp: `int closest_triple_sum(vector<int>& nums, int target) {
    // 枚举所有三元组，维护与 target 差距最小的和；差距相同时取较小的和
    int n = (int)nums.size();
    int best = nums[0] + nums[1] + nums[2];
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            for (int k = j + 1; k < n; k++) {
                int s = nums[i] + nums[j] + nums[k];
                int d = s - target; if (d < 0) d = -d;
                int bd = best - target; if (bd < 0) bd = -bd;
                if (d < bd) best = s;
                else if (d == bd && s < best) best = s;
            }
        }
    }
    return best;
}`,
      py: `def closest_triple_sum(nums, target):
    # 枚举所有三元组，维护与 target 差距最小的和；差距相同时取较小的和
    n = len(nums)
    best = nums[0] + nums[1] + nums[2]
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                s = nums[i] + nums[j] + nums[k]
                d = s - target
                if d < 0:
                    d = -d
                bd = best - target
                if bd < 0:
                    bd = -bd
                if d < bd:
                    best = s
                elif d == bd and s < best:
                    best = s
    return best`,
      idea: ["三重循环枚举所有三元之和。", "维护当前最优的和，比较时先看与目标的绝对差，绝对差相同时保留较小的和。"],
      time: "O(n^3)",
      space: "O(1)",
      methodName: "枚举三元组"
    },
    {
      id: "sv-three-sum-closest-triple",
      title: "最接近目标值的三元组取值",
      difficulty: "中等",
      fn: "closest_triple_values",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int[]",
      cases: 36,
      intro: "给定一个长度至少为 `3` 的整数数组 `nums` 和目标整数 `target`，返回最接近目标的那一组三元组（长度 `3` 的数组，内部升序）。比较规则依次是：三元之和与 `target` 的绝对差更小者优先；绝对差相同则三元之和更小者优先；再相同则三元组本身字典序更小者优先。",
      constraints: ["3 <= nums.length <= 20", "-10 <= nums[i] <= 10", "-40 <= target <= 40"],
      points: ["返回的是三元组里的三个数，不是和；三个数请按升序放入结果。"],
      notes: ["三元之和只有 2、-3、-4、-1，最接近目标 1 的是 -1 + 1 + 2 = 2，对应三元组 [-1, 1, 2]。", "唯一三元组就是 [1, 2, 3]。", "三个 0 的和是 0，离目标 1 最近。"],
      gen: function (r, i) {
        const n = r.int(3, 20);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-10, 10));
          else if (mode === 1) nums.push(r.int(-3, 3));
          else nums.push(r.int(0, 10));
        }
        let target;
        if (i % 2 === 0) {
          const idx = [];
          while (idx.length < 3) {
            const p = r.int(0, n - 1);
            if (idx.indexOf(p) < 0) idx.push(p);
          }
          target = nums[idx[0]] + nums[idx[1]] + nums[idx[2]];
        } else {
          target = r.int(-40, 40);
        }
        return [nums, target];
      },
      edges: [
        [[-1, 2, 1, -4], 1],
        [[1, 2, 3], 7],
        [[0, 0, 0], 1],
        [[1, 1, 1], 5],
        [[5, 1, 3, 2], 10]
      ],
      cpp: `vector<int> closest_triple_values(vector<int>& nums, int target) {
    // 枚举所有三元组：先把三个数排成升序，再按「差距 -> 和 -> 字典序」挑最优
    int n = (int)nums.size();
    int b0 = 0, b1 = 0, b2 = 0, bestSum = 0;
    bool has = false;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            for (int k = j + 1; k < n; k++) {
                int x = nums[i], y = nums[j], z = nums[k];
                if (x > y) { int t1 = x; x = y; y = t1; }
                if (y > z) { int t2 = y; y = z; z = t2; }
                if (x > y) { int t3 = x; x = y; y = t3; }
                int s = x + y + z;
                int d = s - target; if (d < 0) d = -d;
                bool better = false;
                if (!has) {
                    better = true;
                } else {
                    int bd = bestSum - target; if (bd < 0) bd = -bd;
                    if (d < bd) {
                        better = true;
                    } else if (d == bd && s < bestSum) {
                        better = true;
                    } else if (d == bd && s == bestSum) {
                        if (x < b0) better = true;
                        else if (x == b0 && y < b1) better = true;
                        else if (x == b0 && y == b1 && z < b2) better = true;
                    }
                }
                if (better) {
                    has = true;
                    bestSum = s;
                    b0 = x; b1 = y; b2 = z;
                }
            }
        }
    }
    vector<int> ans;
    ans.push_back(b0);
    ans.push_back(b1);
    ans.push_back(b2);
    return ans;
}`,
      py: `def closest_triple_values(nums, target):
    # 枚举所有三元组：先排成升序，再按「差距 -> 和 -> 字典序」挑最优
    n = len(nums)
    b0 = b1 = b2 = 0
    bestSum = 0
    has = False
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                x, y, z = nums[i], nums[j], nums[k]
                if x > y:
                    x, y = y, x
                if y > z:
                    y, z = z, y
                if x > y:
                    x, y = y, x
                s = x + y + z
                d = s - target
                if d < 0:
                    d = -d
                better = False
                if not has:
                    better = True
                else:
                    bd = bestSum - target
                    if bd < 0:
                        bd = -bd
                    if d < bd:
                        better = True
                    elif d == bd and s < bestSum:
                        better = True
                    elif d == bd and s == bestSum:
                        if x < b0:
                            better = True
                        elif x == b0 and y < b1:
                            better = True
                        elif x == b0 and y == b1 and z < b2:
                            better = True
                if better:
                    has = True
                    bestSum = s
                    b0, b1, b2 = x, y, z
    return [b0, b1, b2]`,
      idea: ["三重循环枚举所有下标三元组，把每组三个数排成升序。", "按题目给的优先级链比较：绝对差小的优先；绝对差相同时和小的优先；再相同时字典序小的优先。", "返回最终记录的三元组。"],
      time: "O(n^3)",
      space: "O(1)",
      methodName: "枚举三元组"
    },
    {
      id: "sv-three-sum-closest-diff",
      title: "三元之和与目标的最小差距",
      difficulty: "中等",
      fn: "min_triple_sum_diff",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 36,
      intro: "给定一个长度至少为 `3` 的整数数组 `nums` 和目标整数 `target`，返回所有下标三元组 `i < j < k` 的三元之和与 `target` 之间**绝对差的最小值**。",
      constraints: ["3 <= nums.length <= 30", "-100 <= nums[i] <= 100", "-300 <= target <= 300"],
      points: ["问的是差距（非负数），不是最接近的那个和。"],
      notes: ["最接近的三元之和是 2，与目标 1 的差距是 1。", "唯一的三元之和是 6，与目标 7 的差距是 1。", "唯一的三元之和是 0，与目标 1 的差距是 1。"],
      gen: function (r, i) {
        const n = r.int(3, 30);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-100, 100));
          else if (mode === 1) nums.push(r.int(-10, 10));
          else nums.push(r.int(0, 50));
        }
        let target;
        if (i % 2 === 0) {
          const idx = [];
          while (idx.length < 3) {
            const p = r.int(0, n - 1);
            if (idx.indexOf(p) < 0) idx.push(p);
          }
          target = nums[idx[0]] + nums[idx[1]] + nums[idx[2]];
        } else {
          target = r.int(-300, 300);
        }
        return [nums, target];
      },
      edges: [
        [[-1, 2, 1, -4], 1],
        [[1, 2, 3], 7],
        [[0, 0, 0], 1],
        [[1, 1, 1], 5],
        [[5, 5, 5], 0]
      ],
      cpp: `int min_triple_sum_diff(vector<int>& nums, int target) {
    // 枚举所有三元组，维护与 target 绝对差的最小值
    int n = (int)nums.size();
    int s0 = nums[0] + nums[1] + nums[2];
    int best = s0 - target; if (best < 0) best = -best;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            for (int k = j + 1; k < n; k++) {
                int s = nums[i] + nums[j] + nums[k];
                int d = s - target; if (d < 0) d = -d;
                if (d < best) best = d;
            }
        }
    }
    return best;
}`,
      py: `def min_triple_sum_diff(nums, target):
    # 枚举所有三元组，维护与 target 绝对差的最小值
    n = len(nums)
    s0 = nums[0] + nums[1] + nums[2]
    best = s0 - target
    if best < 0:
        best = -best
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                s = nums[i] + nums[j] + nums[k]
                d = s - target
                if d < 0:
                    d = -d
                if d < best:
                    best = d
    return best`,
      idea: ["三重循环枚举所有三元之和。", "用绝对差 `|和 - target|` 不断挑战当前最小值。"],
      time: "O(n^3)",
      space: "O(1)",
      methodName: "枚举三元组"
    },
    {
      id: "sv-four-sum-exists",
      title: "四元之和的存在性判断",
      difficulty: "中等",
      fn: "has_quad_sum",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "bool",
      cases: 36,
      intro: "给定一个整数数组 `nums` 和目标整数 `target`，判断是否存在四个**互不相同**的下标 `i < j < k < l`，使得 `nums[i] + nums[j] + nums[k] + nums[l] == target`。存在返回 `true`，否则返回 `false`。",
      constraints: ["0 <= nums.length <= 24", "-50 <= nums[i] <= 50", "-200 <= target <= 200"],
      points: ["四个下标必须互不相同；同一个元素不能重复使用。"],
      notes: ["1 + 0 + (-1) + 0 = 0，存在这样的四元组。", "数组只有 3 个元素，凑不出四个下标。", "四个 0 相加正好是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 24);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-50, 50));
          else if (mode === 1) nums.push(r.int(-10, 10));
          else nums.push(r.int(-5, 5));
        }
        let target;
        if (n >= 4 && i % 2 === 0) {
          const idx = [];
          while (idx.length < 4) {
            const p = r.int(0, n - 1);
            if (idx.indexOf(p) < 0) idx.push(p);
          }
          target = nums[idx[0]] + nums[idx[1]] + nums[idx[2]] + nums[idx[3]];
        } else {
          target = r.int(-200, 200);
        }
        return [nums, target];
      },
      edges: [
        [[1, 0, -1, 0, -2, 2], 0],
        [[1, 2, 3], 6],
        [[0, 0, 0, 0], 0],
        [[1, 2, 3, 4], 10],
        [[100, -100, 50, -50, 0], 0]
      ],
      cpp: `bool has_quad_sum(vector<int>& nums, int target) {
    // 四重循环枚举所有 i < j < k < l，检查四元之和
    int n = (int)nums.size();
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            for (int k = j + 1; k < n; k++) {
                for (int l = k + 1; l < n; l++) {
                    if (nums[i] + nums[j] + nums[k] + nums[l] == target) return true;
                }
            }
        }
    }
    return false;
}`,
      py: `def has_quad_sum(nums, target):
    # 四重循环枚举所有 i < j < k < l
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                for l in range(k + 1, n):
                    if nums[i] + nums[j] + nums[k] + nums[l] == target:
                        return True
    return False`,
      idea: ["四重循环枚举所有四个不同下标的组合。", "任意一组命中目标就返回 `true`；枚举结束返回 `false`。", "排序后可以先用两层循环固定两个数，再用双指针找剩下两个数，把复杂度降到 O(n^3)。"],
      time: "O(n^4)",
      space: "O(1)",
      methodName: "四重枚举"
    },
    {
      id: "sv-four-sum-count",
      title: "四元之和的方案计数",
      difficulty: "困难",
      fn: "count_quad_sum",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "long long",
      cases: 36,
      intro: "给定一个整数数组 `nums` 和目标整数 `target`，统计有多少个下标四元组 `(i, j, k, l)` 满足 `i < j < k < l` 且 `nums[i] + nums[j] + nums[k] + nums[l] == target`。数值相同但下标不同的四元组分别计数。",
      constraints: ["0 <= nums.length <= 16", "-5 <= nums[i] <= 5", "-30 <= target <= 30"],
      points: ["计数的是下标组合数，不是不同数值组合数。", "最坏情况约 C(16,4) = 1820，答案用 `long long` 足够。"],
      notes: ["四个 1 只有一个四元组，和是 4。", "五个 1 里任取四个都是 4，共 C(5,4) = 5 个。", "只有 3 个元素，凑不出四元组，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 16);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-5, 5));
          else if (mode === 1) nums.push(r.int(0, 3));
          else nums.push(r.int(-2, 2));
        }
        let target;
        if (n >= 4 && i % 2 === 0) {
          const idx = [];
          while (idx.length < 4) {
            const p = r.int(0, n - 1);
            if (idx.indexOf(p) < 0) idx.push(p);
          }
          target = nums[idx[0]] + nums[idx[1]] + nums[idx[2]] + nums[idx[3]];
        } else {
          target = r.int(-30, 30);
        }
        return [nums, target];
      },
      edges: [
        [[1, 1, 1, 1], 4],
        [[1, 1, 1, 1, 1], 4],
        [[1, 2, 3], 6],
        [[0, 0, 0, 0], 0],
        [[1, 2, 3, 4], 10]
      ],
      cpp: `long long count_quad_sum(vector<int>& nums, int target) {
    // 四重循环枚举所有 i < j < k < l，命中目标就计数
    long long cnt = 0;
    int n = (int)nums.size();
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            for (int k = j + 1; k < n; k++) {
                for (int l = k + 1; l < n; l++) {
                    if (nums[i] + nums[j] + nums[k] + nums[l] == target) cnt++;
                }
            }
        }
    }
    return cnt;
}`,
      py: `def count_quad_sum(nums, target):
    # 四重循环枚举所有 i < j < k < l 并计数
    cnt = 0
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                for l in range(k + 1, n):
                    if nums[i] + nums[j] + nums[k] + nums[l] == target:
                        cnt += 1
    return cnt`,
      idea: ["四重循环枚举所有下标四元组。", "注意同一个数值重复出现时，不同下标的组合要分别计数。"],
      time: "O(n^4)",
      space: "O(1)",
      methodName: "四重枚举"
    },
    {
      id: "sv-four-sum-closest-sum",
      title: "最接近目标值的四元之和",
      difficulty: "困难",
      fn: "closest_quad_sum",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 40,
      intro: "给定一个长度至少为 `4` 的整数数组 `nums` 和目标整数 `target`，在所有下标四元组 `i < j < k < l` 的四元之和中，返回与 `target` **绝对差最小**的那个和。如果两个四元之和与目标的距离相同，返回其中**较小**的和。",
      constraints: ["4 <= nums.length <= 24", "-100 <= nums[i] <= 100", "-400 <= target <= 400"],
      points: ["比较规则写死：先比绝对差，绝对差相同再比和的大小。"],
      notes: ["四个数之和 -1 + 2 + 1 - 4 = -2，唯一，所以答案就是 -2。", "四个 0 之和是 0，离目标 1 的距离是 1。", "四个 1 之和是 4，离目标 5 的距离是 1。"],
      gen: function (r, i) {
        const n = r.int(4, 24);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-100, 100));
          else if (mode === 1) nums.push(r.int(-10, 10));
          else nums.push(r.int(0, 50));
        }
        let target;
        if (i % 2 === 0) {
          const idx = [];
          while (idx.length < 4) {
            const p = r.int(0, n - 1);
            if (idx.indexOf(p) < 0) idx.push(p);
          }
          target = nums[idx[0]] + nums[idx[1]] + nums[idx[2]] + nums[idx[3]];
        } else {
          target = r.int(-400, 400);
        }
        return [nums, target];
      },
      edges: [
        [[1, 2, 3, 4], 10],
        [[0, 0, 0, 0], 1],
        [[-1, 2, 1, -4], 1],
        [[1, 1, 1, 1], 5],
        [[100, 200, 300, 400], 1000]
      ],
      cpp: `int closest_quad_sum(vector<int>& nums, int target) {
    // 枚举所有四元组，维护与 target 差距最小的和；差距相同时取较小的和
    int n = (int)nums.size();
    int best = nums[0] + nums[1] + nums[2] + nums[3];
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            for (int k = j + 1; k < n; k++) {
                for (int l = k + 1; l < n; l++) {
                    int s = nums[i] + nums[j] + nums[k] + nums[l];
                    int d = s - target; if (d < 0) d = -d;
                    int bd = best - target; if (bd < 0) bd = -bd;
                    if (d < bd) best = s;
                    else if (d == bd && s < best) best = s;
                }
            }
        }
    }
    return best;
}`,
      py: `def closest_quad_sum(nums, target):
    # 枚举所有四元组，维护与 target 差距最小的和；差距相同时取较小的和
    n = len(nums)
    best = nums[0] + nums[1] + nums[2] + nums[3]
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                for l in range(k + 1, n):
                    s = nums[i] + nums[j] + nums[k] + nums[l]
                    d = s - target
                    if d < 0:
                        d = -d
                    bd = best - target
                    if bd < 0:
                        bd = -bd
                    if d < bd:
                        best = s
                    elif d == bd and s < best:
                        best = s
    return best`,
      idea: ["四重循环枚举所有四元之和。", "维护当前最优和，先比较与目标的绝对差，绝对差相同再保留较小的和。"],
      time: "O(n^4)",
      space: "O(1)",
      methodName: "四重枚举"
    },
    {
      id: "sv-four-sum-max-below",
      title: "不超过目标的四元之和最大值",
      difficulty: "困难",
      fn: "max_quad_sum_below",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 40,
      intro: "给定一个长度至少为 `4` 的整数数组 `nums` 和目标整数 `target`，在所有下标四元组 `i < j < k < l` 的四元之和中，找出**不超过** `target` 的最大值并返回。数据保证至少存在一组四元组，其和不超过 `target`。",
      constraints: ["4 <= nums.length <= 24", "-1000 <= nums[i] <= 1000", "-5000 <= target <= 5000", "数据保证至少存在一组四元组，其和不超过 target"],
      points: ["注意是「不超过」，等于 `target` 也算合法。"],
      notes: ["1 + 2 + 3 + 4 = 10，正好等于目标 10。", "唯一四元之和是 -5 + 1 + 2 + 3 = 1，正好等于目标 1。", "四元之和最大是 1 + 2 + 3 + 4 = 10，不超过 20。"],
      gen: function (r, i) {
        const n = r.int(4, 24);
        const nums = [];
        const mode = i % 3;
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-1000, 1000));
          else if (mode === 1) nums.push(r.int(-10, 10));
          else nums.push(r.int(0, 100));
        }
        // 随机挑 4 个下标求和，再把它抬高一点，保证存在不超过 target 的四元组
        const idx = [];
        while (idx.length < 4) {
          const p = r.int(0, n - 1);
          if (idx.indexOf(p) < 0) idx.push(p);
        }
        const base = nums[idx[0]] + nums[idx[1]] + nums[idx[2]] + nums[idx[3]];
        const target = base + r.int(0, 300);
        return [nums, target];
      },
      edges: [
        [[1, 2, 3, 4], 10],
        [[-5, 1, 2, 3], 1],
        [[1, 2, 3, 4], 20],
        [[2, 2, 2, 2], 8],
        [[-10, -20, -30, -40], -50]
      ],
      cpp: `int max_quad_sum_below(vector<int>& nums, int target) {
    // 枚举所有四元组，在不超过 target 的和里取最大值
    int n = (int)nums.size();
    int best = -2000000000;   // 题目保证至少有一组不超过 target，所以一定会被更新
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            for (int k = j + 1; k < n; k++) {
                for (int l = k + 1; l < n; l++) {
                    int s = nums[i] + nums[j] + nums[k] + nums[l];
                    if (s <= target && s > best) best = s;
                }
            }
        }
    }
    return best;
}`,
      py: `def max_quad_sum_below(nums, target):
    # 枚举所有四元组，在不超过 target 的和里取最大值
    n = len(nums)
    best = -2000000000  # 题目保证至少有一组不超过 target，所以一定会被更新
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                for l in range(k + 1, n):
                    s = nums[i] + nums[j] + nums[k] + nums[l]
                    if s <= target and s > best:
                        best = s
    return best`,
      idea: ["四重循环枚举所有四元之和。", "只考虑 `和 <= target` 的候选，从中取最大值。"],
      time: "O(n^4)",
      space: "O(1)",
      methodName: "四重枚举"
    },
    {
      id: "sv-two-diff-exists",
      title: "两数之差的存在性判断",
      difficulty: "简单",
      fn: "has_pair_diff",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "bool",
      cases: 40,
      intro: "给定一个整数数组 `nums` 和一个非负整数 `k`，判断是否存在两个**不同下标** `i`、`j`（`i != j`），使得 `|nums[i] - nums[j]| == k`。存在返回 `true`，否则返回 `false`。",
      constraints: ["0 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "0 <= k <= 2000"],
      points: ["`k = 0` 时要求数组里至少有两个元素相等。", "差的绝对值不考虑方向，谁减谁都一样。"],
      notes: ["|1 - 2| = 1，存在。", "三个 5 里任取两个的差都是 0，存在。", "数组中任意两数之差都不是 5，返回 false。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 4;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-1000, 1000));
          else if (mode === 1) nums.push(r.int(-10, 10));
          else if (mode === 2) nums.push(r.int(0, 5) * 3);
          else nums.push(2);
        }
        let k;
        if (n >= 2 && i % 2 === 0) {
          const p = r.int(0, n - 1), q = r.int(0, n - 1);
          k = nums[p] - nums[q];
          if (k < 0) k = -k;
        } else {
          k = r.int(0, 2000);
        }
        return [nums, k];
      },
      edges: [
        [[1, 2, 3], 1],
        [[5, 5, 5], 0],
        [[1, 2, 3], 5],
        [[1], 0],
        [[-1, 2], 3]
      ],
      cpp: `bool has_pair_diff(vector<int>& nums, int k) {
    // 双重循环枚举下标对，检查两数之差的绝对值是否等于 k
    int n = (int)nums.size();
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int d = nums[i] - nums[j];
            if (d < 0) d = -d;
            if (d == k) return true;
        }
    }
    return false;
}`,
      py: `def has_pair_diff(nums, k):
    # 双重循环枚举下标对，检查两数之差的绝对值是否等于 k
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            d = nums[i] - nums[j]
            if d < 0:
                d = -d
            if d == k:
                return True
    return False`,
      idea: ["枚举所有下标对，计算两数之差的绝对值。", "一旦存在差恰好为 `k` 的数对就返回 `true`。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举数对"
    },
    {
      id: "sv-two-diff-count",
      title: "后减小差为定值的下标对计数",
      difficulty: "中等",
      fn: "count_pair_diff",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 40,
      intro: "给定一个整数数组 `nums` 和一个非负整数 `k`，统计有多少个下标对 `(i, j)` 满足 `i < j` 且 `nums[j] - nums[i] == k`。这里是有方向的：只数**后面的数减前面的数**，反过来不计数。",
      constraints: ["0 <= nums.length <= 200", "-20 <= nums[i] <= 20", "0 <= k <= 40"],
      points: ["方向很重要：`nums[j] - nums[i] == k`，不是绝对差。"],
      notes: ["2 - 1、3 - 2、4 - 3 都等于 1，共 3 对。", "(1, 2) 位置上的 2 - 1 = 1，两对都满足。", "没有哪个后面的数比前面的数大 5，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-20, 20));
          else if (mode === 1) nums.push(r.int(0, 10));
          else nums.push(r.int(-3, 3));
        }
        let k;
        if (n >= 2 && i % 2 === 0) {
          const p = r.int(0, n - 1), q = r.int(0, n - 1);
          k = nums[p] - nums[q];
          if (k < 0) k = -k;
        } else {
          k = r.int(0, 40);
        }
        return [nums, k];
      },
      edges: [
        [[1, 2, 3, 4], 1],
        [[1, 1, 2], 1],
        [[1, 2, 3], 5],
        [[3, 2, 1], 1],
        [[0, 0, 0], 0]
      ],
      cpp: `long long count_pair_diff(vector<int>& nums, int k) {
    // 枚举所有 i < j，统计 nums[j] - nums[i] == k 的下标对
    long long cnt = 0;
    int n = (int)nums.size();
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[j] - nums[i] == k) cnt++;
        }
    }
    return cnt;
}`,
      py: `def count_pair_diff(nums, k):
    # 枚举所有 i < j，统计 nums[j] - nums[i] == k 的下标对
    cnt = 0
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[j] - nums[i] == k:
                cnt += 1
    return cnt`,
      idea: ["两层循环按 `i < j` 枚举下标对。", "检查后面的数减前面的数是否恰好等于 `k`，是就计数。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举数对"
    },
    {
      id: "sv-two-diff-closest",
      title: "最接近目标值的两数之差",
      difficulty: "中等",
      fn: "closest_pair_diff",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 40,
      intro: "给定一个长度至少为 `2` 的整数数组 `nums` 和一个非负整数 `target`，在所有 `|nums[i] - nums[j]|`（`i != j`）中，找出与 `target` **绝对差最小**的那个差值并返回。如果两个差值与 `target` 的距离相同，返回其中**较小**的差值。",
      constraints: ["2 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "0 <= target <= 2000"],
      points: ["结果一定非负；比较的是「差值」与目标之间的距离，不是原数组元素。"],
      notes: ["差值是 1、3、2，目标 2 正好命中，答案是 2。", "只有一对数，差值是 1，离目标 10 最近。", "三个 5 的差值都是 0，离目标 3 的距离是 3。"],
      gen: function (r, i) {
        const n = r.int(2, 200);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-1000, 1000));
          else if (mode === 1) nums.push(r.int(-20, 20));
          else nums.push(r.int(-5, 5));
        }
        let target;
        if (i % 2 === 0) {
          const p = r.int(0, n - 1), q = r.int(0, n - 1);
          target = nums[p] - nums[q];
          if (target < 0) target = -target;
        } else {
          target = r.int(0, 2000);
        }
        return [nums, target];
      },
      edges: [
        [[1, 2, 4], 2],
        [[1, 2], 10],
        [[5, 5, 5], 3],
        [[0, 10], 4],
        [[1, 3, 8], 5]
      ],
      cpp: `int closest_pair_diff(vector<int>& nums, int target) {
    // 枚举所有下标对，维护与 target 距离最小的差值；距离相同时取较小的差值
    int n = (int)nums.size();
    int d0 = nums[0] - nums[1]; if (d0 < 0) d0 = -d0;
    int best = d0;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int d = nums[i] - nums[j];
            if (d < 0) d = -d;
            int cur = d - target; if (cur < 0) cur = -cur;
            int bd = best - target; if (bd < 0) bd = -bd;
            if (cur < bd) best = d;
            else if (cur == bd && d < best) best = d;
        }
    }
    return best;
}`,
      py: `def closest_pair_diff(nums, target):
    # 枚举所有下标对，维护与 target 距离最小的差值；距离相同时取较小的差值
    n = len(nums)
    d0 = nums[0] - nums[1]
    if d0 < 0:
        d0 = -d0
    best = d0
    for i in range(n):
        for j in range(i + 1, n):
            d = nums[i] - nums[j]
            if d < 0:
                d = -d
            cur = d - target
            if cur < 0:
                cur = -cur
            bd = best - target
            if bd < 0:
                bd = -bd
            if cur < bd:
                best = d
            elif cur == bd and d < best:
                best = d
    return best`,
      idea: ["枚举所有下标对，算出两数之差的绝对值。", "用「差值减目标」的绝对值衡量接近程度，距离相同时保留较小的差值。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举数对"
    },
    {
      id: "sv-min-abs-diff",
      title: "数组任意两数的最小绝对差",
      difficulty: "中等",
      fn: "min_abs_diff",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个长度至少为 `2` 的整数数组 `nums`，返回任意两个**不同下标**元素之差的绝对值的**最小值**。",
      constraints: ["2 <= nums.length <= 200", "-1000 <= nums[i] <= 1000"],
      points: ["排序之后，最小绝对差一定出现在某两个相邻元素之间。"],
      notes: ["排序后是 [1, 3, 5, 18, 19, 25]，相邻最小差是 19 - 18 = 1。", "只有两个元素，答案就是 2 - 1 = 1。", "三个 5 的差都是 0。"],
      gen: function (r, i) {
        const n = r.int(2, 200);
        const mode = i % 4;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-1000, 1000));
          else if (mode === 1) nums.push(r.int(-5, 5));
          else if (mode === 2) nums.push(r.int(0, 3) * 10);
          else nums.push(4);
        }
        return [nums];
      },
      edges: [
        [[1, 5, 3, 19, 18, 25]],
        [[1, 2]],
        [[5, 5, 5]],
        [[-10, 0, 10]],
        [[7, 1, 15]]
      ],
      cpp: `int min_abs_diff(vector<int>& nums) {
    // 排序后最小绝对差一定出现在相邻元素之间，扫一遍相邻差即可
    vector<int> a;
    for (int x : nums) a.push_back(x);
    sort(a.begin(), a.end());
    int best = a[1] - a[0];
    for (int i = 1; i + 1 < (int)a.size(); i++) {
        int d = a[i + 1] - a[i];
        if (d < best) best = d;
    }
    return best;
}`,
      py: `def min_abs_diff(nums):
    # 排序后最小绝对差一定出现在相邻元素之间，扫一遍相邻差即可
    a = sorted(nums)
    best = a[1] - a[0]
    for i in range(1, len(a) - 1):
        d = a[i + 1] - a[i]
        if d < best:
            best = d
    return best`,
      idea: ["先把数组排序。", "排序后，任意两数之差最小的那一对一定相邻（否则中间还会夹着更近的一对）。", "扫一遍所有相邻差值取最小即可。"],
      time: "O(n log n)",
      space: "O(n)",
      challenge: "O(n^2)",
      methodName: "排序后看相邻"
    },
    {
      id: "sv-two-sum-closest-sum",
      title: "最接近目标值的两数之和",
      difficulty: "中等",
      fn: "closest_pair_sum",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 40,
      intro: "给定一个长度至少为 `2` 的整数数组 `nums` 和一个目标整数 `target`，在所有下标对 `i < j` 的两数之和中，返回与 `target` **绝对差最小**的那个和。如果两个和与 `target` 的距离相同，返回其中**较小**的和。",
      constraints: ["2 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "-2000 <= target <= 2000"],
      points: ["比较规则写死：先比绝对差，绝对差相同再比和的大小。"],
      notes: ["两数之和有 3、4、5，目标 5 正好命中。", "只有一对数，和是 3，离目标 10 最近。", "-1 + 1 = 0，正好命中目标 0。"],
      gen: function (r, i) {
        const n = r.int(2, 200);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-1000, 1000));
          else if (mode === 1) nums.push(r.int(-20, 20));
          else nums.push(r.int(0, 100));
        }
        let target;
        if (i % 2 === 0) {
          const p = r.int(0, n - 1), q = r.int(0, n - 1);
          target = nums[p] + nums[q];
        } else {
          target = r.int(-2000, 2000);
        }
        return [nums, target];
      },
      edges: [
        [[1, 2, 3], 5],
        [[1, 2], 10],
        [[-1, 0, 1], 0],
        [[5, 5], 3],
        [[-5, -1, 4], 0]
      ],
      cpp: `int closest_pair_sum(vector<int>& nums, int target) {
    // 枚举所有下标对，维护与 target 差距最小的和；差距相同时取较小的和
    int n = (int)nums.size();
    int best = nums[0] + nums[1];
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int s = nums[i] + nums[j];
            int d = s - target; if (d < 0) d = -d;
            int bd = best - target; if (bd < 0) bd = -bd;
            if (d < bd) best = s;
            else if (d == bd && s < best) best = s;
        }
    }
    return best;
}`,
      py: `def closest_pair_sum(nums, target):
    # 枚举所有下标对，维护与 target 差距最小的和；差距相同时取较小的和
    n = len(nums)
    best = nums[0] + nums[1]
    for i in range(n):
        for j in range(i + 1, n):
            s = nums[i] + nums[j]
            d = s - target
            if d < 0:
                d = -d
            bd = best - target
            if bd < 0:
                bd = -bd
            if d < bd:
                best = s
            elif d == bd and s < best:
                best = s
    return best`,
      idea: ["枚举所有两数之和。", "先比与目标的绝对差，绝对差相同时再保留较小的和。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举数对"
    },
    {
      id: "sv-two-sum-closest-diff",
      title: "两数之和与目标的最小差距",
      difficulty: "中等",
      fn: "min_pair_sum_diff",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 40,
      intro: "给定一个长度至少为 `2` 的整数数组 `nums` 和一个目标整数 `target`，返回所有下标对 `i < j` 的两数之和 `nums[i] + nums[j]` 与 `target` 之间**绝对差的最小值**。",
      constraints: ["2 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "-2000 <= target <= 2000"],
      points: ["问的是差距（非负整数），不是最接近的那个和。"],
      notes: ["2 + 3 = 5，正好等于目标 5，差距是 0。", "唯一的和是 3，与目标 10 的差距是 7。", "-1 + 1 = 0，正好命中目标 0。"],
      gen: function (r, i) {
        const n = r.int(2, 200);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-1000, 1000));
          else if (mode === 1) nums.push(r.int(-20, 20));
          else nums.push(r.int(0, 100));
        }
        let target;
        if (i % 2 === 0) {
          const p = r.int(0, n - 1), q = r.int(0, n - 1);
          target = nums[p] + nums[q];
        } else {
          target = r.int(-2000, 2000);
        }
        return [nums, target];
      },
      edges: [
        [[1, 2, 3], 5],
        [[1, 2], 10],
        [[-1, 0, 1], 0],
        [[5, 5], 3],
        [[10, -10], 0]
      ],
      cpp: `int min_pair_sum_diff(vector<int>& nums, int target) {
    // 枚举所有两数之和，维护 |和 - target| 的最小值
    int n = (int)nums.size();
    int s0 = nums[0] + nums[1];
    int best = s0 - target; if (best < 0) best = -best;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int s = nums[i] + nums[j];
            int d = s - target; if (d < 0) d = -d;
            if (d < best) best = d;
        }
    }
    return best;
}`,
      py: `def min_pair_sum_diff(nums, target):
    # 枚举所有两数之和，维护 |和 - target| 的最小值
    n = len(nums)
    s0 = nums[0] + nums[1]
    best = s0 - target
    if best < 0:
        best = -best
    for i in range(n):
        for j in range(i + 1, n):
            s = nums[i] + nums[j]
            d = s - target
            if d < 0:
                d = -d
            if d < best:
                best = d
    return best`,
      idea: ["枚举所有两数之和。", "用 `|和 - target|` 不断挑战当前最小差距。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举数对"
    },
    {
      id: "sv-two-sum-closest-pairs",
      title: "最接近目标值的两数和下标对",
      difficulty: "中等",
      fn: "closest_pair_indices",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int[]",
      cases: 40,
      intro: "给定一个长度至少为 `2` 的整数数组 `nums` 和一个目标整数 `target`，返回最接近目标的两数之和所对应的下标对 `[i, j]`（`i < j`）。比较规则依次是：和与 `target` 的绝对差更小者优先；绝对差相同则和更小者优先；再相同则 `i` 更小者优先；还相同则 `j` 更小者优先。",
      constraints: ["2 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "-2000 <= target <= 2000"],
      points: ["返回下标对，不是和；按给定的优先级链挑出唯一的一对。"],
      notes: ["两数之和 3、4、5 里目标 5 正好命中，对应下标 [1, 2]。", "只有一对数，答案就是 [0, 1]。", "1 + 4 = 5 正好命中，对应下标 [0, 3]。"],
      gen: function (r, i) {
        const n = r.int(2, 200);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-1000, 1000));
          else if (mode === 1) nums.push(r.int(-20, 20));
          else nums.push(r.int(0, 100));
        }
        let target;
        if (i % 2 === 0) {
          const p = r.int(0, n - 1), q = r.int(0, n - 1);
          target = nums[p] + nums[q];
        } else {
          target = r.int(-2000, 2000);
        }
        return [nums, target];
      },
      edges: [
        [[1, 2, 3], 5],
        [[1, 2], 10],
        [[1, 2, 3, 4], 5],
        [[-2, 1, 3], 1],
        [[5, 5], 8]
      ],
      cpp: `vector<int> closest_pair_indices(vector<int>& nums, int target) {
    // 枚举所有下标对，按「差距 -> 和 -> i -> j」的优先级挑出最优的一对
    int n = (int)nums.size();
    int bi = 0, bj = 1;
    int bs = nums[0] + nums[1];
    int bd = bs - target; if (bd < 0) bd = -bd;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int s = nums[i] + nums[j];
            int d = s - target; if (d < 0) d = -d;
            bool better = false;
            if (d < bd) {
                better = true;
            } else if (d == bd) {
                if (s < bs) {
                    better = true;
                } else if (s == bs) {
                    if (i < bi) better = true;
                    else if (i == bi && j < bj) better = true;
                }
            }
            if (better) {
                bd = d;
                bs = s;
                bi = i;
                bj = j;
            }
        }
    }
    vector<int> ans;
    ans.push_back(bi);
    ans.push_back(bj);
    return ans;
}`,
      py: `def closest_pair_indices(nums, target):
    # 枚举所有下标对，按「差距 -> 和 -> i -> j」的优先级挑出最优的一对
    n = len(nums)
    bi, bj = 0, 1
    bs = nums[0] + nums[1]
    bd = bs - target
    if bd < 0:
        bd = -bd
    for i in range(n):
        for j in range(i + 1, n):
            s = nums[i] + nums[j]
            d = s - target
            if d < 0:
                d = -d
            better = False
            if d < bd:
                better = True
            elif d == bd:
                if s < bs:
                    better = True
                elif s == bs:
                    if i < bi:
                        better = True
                    elif i == bi and j < bj:
                        better = True
            if better:
                bd = d
                bs = s
                bi = i
                bj = j
    return [bi, bj]`,
      idea: ["枚举所有下标对，同时算出两数之和。", "按题目给的优先级链逐级比较，最终留下来的就是唯一答案。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举数对"
    },
    {
      id: "sv-two-array-closest-sum",
      title: "两数组各取一数的最接近和",
      difficulty: "中等",
      fn: "closest_sum_two_arrays",
      params: [["a", "int[]"], ["b", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 40,
      intro: "给定两个**非空**整数数组 `a`、`b` 和一个目标整数 `target`，从 `a` 中取一个数、从 `b` 中取一个数相加，返回与 `target` **绝对差最小**的那个和。如果两个和与 `target` 的距离相同，返回其中**较小**的和。",
      constraints: ["1 <= a.length <= 200", "1 <= b.length <= 200", "-1000 <= a[i], b[i] <= 1000", "-2000 <= target <= 2000"],
      points: ["两个数必须分别来自不同的数组。", "比较规则写死：先比绝对差，绝对差相同再比和的大小。"],
      notes: ["2 + 5 = 7，正好命中目标 7。", "只有一个组合 1 + 10 = 11，离目标 5 的距离是 6。", "所有组合里最小的是 1 + 4 = 5，离目标 0 最近。"],
      gen: function (r, i) {
        const n = r.int(1, 200), m = r.int(1, 200);
        const mode = i % 3;
        const lo = mode === 0 ? -1000 : (mode === 1 ? -20 : 0);
        const hi = mode === 0 ? 1000 : (mode === 1 ? 20 : 100);
        const a = r.arr(n, lo, hi);
        const b = r.arr(m, lo, hi);
        let target;
        if (i % 2 === 0) {
          target = a[r.int(0, n - 1)] + b[r.int(0, m - 1)];
        } else {
          target = r.int(-2000, 2000);
        }
        return [a, b, target];
      },
      edges: [
        [[1, 2, 3], [4, 5], 7],
        [[1], [10], 5],
        [[1, 2, 3], [4, 5], 0],
        [[-3, -1], [2, 4], 5],
        [[5], [5], 10]
      ],
      cpp: `int closest_sum_two_arrays(vector<int>& a, vector<int>& b, int target) {
    // 枚举 a、b 的每一种组合，维护与 target 差距最小的和
    int best = a[0] + b[0];
    for (int x : a) {
        for (int y : b) {
            int s = x + y;
            int d = s - target; if (d < 0) d = -d;
            int bd = best - target; if (bd < 0) bd = -bd;
            if (d < bd) best = s;
            else if (d == bd && s < best) best = s;
        }
    }
    return best;
}`,
      py: `def closest_sum_two_arrays(a, b, target):
    # 枚举 a、b 的每一种组合，维护与 target 差距最小的和
    best = a[0] + b[0]
    for x in a:
        for y in b:
            s = x + y
            d = s - target
            if d < 0:
                d = -d
            bd = best - target
            if bd < 0:
                bd = -bd
            if d < bd:
                best = s
            elif d == bd and s < best:
                best = s
    return best`,
      idea: ["两层循环枚举 `a` 和 `b` 的所有取值组合。", "维护当前最优和：先比与目标的绝对差，绝对差相同时保留较小的和。"],
      time: "O(n * m)",
      space: "O(1)",
      methodName: "枚举组合"
    },
    {
      id: "sv-two-array-sum-count",
      title: "两数组和为目标值的组合计数",
      difficulty: "简单",
      fn: "count_sum_two_arrays",
      params: [["a", "int[]"], ["b", "int[]"], ["target", "int"]],
      ret: "long long",
      cases: 40,
      intro: "给定两个整数数组 `a`、`b` 和一个目标整数 `target`，统计有多少个组合 `(i, j)` 满足 `a[i] + b[j] == target`。两个数必须分别来自不同的数组，顺序不同的组合按不同组合计数。",
      constraints: ["0 <= a.length <= 200", "0 <= b.length <= 200", "-20 <= a[i], b[i] <= 20", "-50 <= target <= 50"],
      points: ["答案是下标组合的数量，不是不同数值组合的数量。"],
      notes: ["只有 1 + 4 = 5 这一个组合。", "1 可以配任意一个 2，共 2 * 2 = 4 个组合。", "所有组合的和都到不了 10，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 200), m = r.int(0, 200);
        const mode = i % 3;
        const lo = mode === 0 ? -20 : (mode === 1 ? 0 : -5);
        const hi = mode === 0 ? 20 : (mode === 1 ? 10 : 5);
        const a = r.arr(n, lo, hi);
        const b = r.arr(m, lo, hi);
        let target;
        if (n >= 1 && m >= 1 && i % 2 === 0) {
          target = a[r.int(0, n - 1)] + b[r.int(0, m - 1)];
        } else {
          target = r.int(-50, 50);
        }
        return [a, b, target];
      },
      edges: [
        [[1, 2, 3], [4, 5], 5],
        [[1, 1], [2, 2], 3],
        [[1, 2], [3, 4], 10],
        [[0], [0], 0],
        [[-1, 1], [1, -1], 0]
      ],
      cpp: `long long count_sum_two_arrays(vector<int>& a, vector<int>& b, int target) {
    // 两层循环枚举所有跨数组组合，和为目标值就计数
    long long cnt = 0;
    for (int x : a) {
        for (int y : b) {
            if (x + y == target) cnt++;
        }
    }
    return cnt;
}`,
      py: `def count_sum_two_arrays(a, b, target):
    # 两层循环枚举所有跨数组组合并计数
    cnt = 0
    for x in a:
        for y in b:
            if x + y == target:
                cnt += 1
    return cnt`,
      idea: ["两层循环枚举所有 `a[i]` 与 `b[j]` 的组合。", "和等于目标值就计数。", "也可以先统计 `a` 中每个值的出现次数，再对 `b` 的每个元素 O(1) 查表。"],
      time: "O(n * m)",
      space: "O(1)",
      methodName: "枚举组合"
    },
  ]
};
