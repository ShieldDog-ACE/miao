/* 喵站 · 题库 spec · 哈希表：前缀和 + 同余分组 + 无重复片段 + 连续序列（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。本文件的 25 题全部走「哈希表」这一条线：
 *   1. 前缀和哈希：和为 K 的子数组（个数 / 存在性 / 最长 / 第一组）、前缀和首次出现、两数组前缀和；
 *   2. 同余分组：和能被 K 整除的子数组（个数 / 最长 / 最短）、按余数分组、两数之和被 K 整除；
 *   3. 无重复字符片段：最长长度 / 片段本身 / 起始下标 / 子串个数；
 *   4. 连续整数序列：最长长度 / 起点 / 段长列表 / 是否存在达标段 / 缺失最小正数；
 *   5. 前缀和余数重复时「第一次」出现的位置。
 * 每题的 C++ / Python 参考解都是独立实现、同一算法口径，且不打印任何东西。
 */
module.exports = {
  topic: "哈希表",
  problems: [
    {
      id: "hp-count-k-subarray",
      title: "统计和恰为K的连续子数组个数",
      difficulty: "中等",
      fn: "count_k_subarray",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`，统计有多少个**非空连续子数组**的元素和恰好等于 `k`。子数组由一对下标 `l <= r` 确定，不同下标对算不同子数组。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000", "-2000 <= k <= 2000"],
      points: ["边扫边用哈希表记录「每个前缀和出现过几次」；扫到当前位置时，前缀和里能减去 `k` 的那些位置就对应一组答案。"],
      notes: ["两个长度为 2 的子数组 `[1,1]` 的和都是 2。", "和为 3 的子数组有 `[3]` 和 `[1,2]` 两组。", "空数组没有子数组，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, -10, 10), r.int(-15, 15)];
        if (mode === 1) return [r.arr(n, -1000, 1000), r.int(-2000, 2000)];
        if (mode === 2) return [r.arr(n, 1, 9), r.int(1, 20)];
        const v = r.arr(n, -5, 5);
        if (n === 0) return [v, 0];
        const a = r.int(0, n - 1), b = r.int(a, n - 1);
        let s = 0;
        for (let t = a; t <= b; t++) s += v[t];
        return [v, s];
      },
      edges: [
        [[1, 1, 1], 2],
        [[1, 2, 3], 3],
        [[], 5],
        [[0, 0], 0],
        [[5], 5],
        [[-1, 1, -1, 1], 0]
      ],
      cpp: `int count_k_subarray(vector<int>& nums, int k) {
    // 哈希表记录每个前缀和出现过几次，pre[0] = 0 先算出现过一次
    map<int, int> cnt;
    cnt[0] = 1;
    int pre = 0, ans = 0;
    for (int x : nums) {
        pre += x;
        // 之前出现过 pre - k 的前缀，从这里切到当前位置就是一段和为 k 的子数组
        if (cnt.count(pre - k)) ans += cnt[pre - k];
        if (cnt.count(pre)) cnt[pre] += 1;
        else cnt[pre] = 1;
    }
    return ans;
}`,
      py: `def count_k_subarray(nums, k):
    # cnt 记录每个前缀和出现过的次数，空前缀和 0 先算一次
    cnt = {0: 1}
    pre = 0
    ans = 0
    for x in nums:
        pre += x
        # 之前出现过 pre - k 的前缀，就能切出一段和为 k 的子数组
        ans += cnt.get(pre - k, 0)
        cnt[pre] = cnt.get(pre, 0) + 1
    return ans`,
      idea: ["记前缀和 `pre[i] = nums[0] + ... + nums[i-1]`，那么子数组 `[l, r]` 的和就是 `pre[r+1] - pre[l]`。", "要让区间和为 `k`，只需 `pre[l] = pre[r+1] - k`。扫到每个位置时，用哈希表查这个前缀和之前出现过几次，就得到以它结尾的答案个数。", "把当前前缀和也记进表里，继续往后扫；整体 O(n)。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和 + 哈希计数"
    },
    {
      id: "hp-exists-k-subarray",
      title: "是否存在和为K的连续子数组",
      difficulty: "简单",
      fn: "exists_k_subarray",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`，判断是否存在**非空连续子数组**的元素和恰好等于 `k`。存在返回 `true`，否则返回 `false`。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000", "-2000 <= k <= 2000"],
      points: ["只需要判断存在性，把出现过的前缀和放进哈希集合即可。"],
      notes: ["`[1,2]` 的和是 3，存在。", "数组里找不到和等于 7 的连续子数组。", "空数组没有任何子数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0 && n > 0) {
          const v = r.arr(n, -10, 10);
          const a = r.int(0, n - 1), b = r.int(a, n - 1);
          let s = 0;
          for (let t = a; t <= b; t++) s += v[t];
          return [v, s];
        }
        if (i % 3 === 1) return [r.arr(n, -10, 10), r.int(-15, 15)];
        return [r.arr(n, -1000, 1000), r.int(-2000, 2000)];
      },
      edges: [
        [[1, 2, 3], 3],
        [[1, 2], 7],
        [[], 0],
        [[0], 0],
        [[-1, 1, 2], 0]
      ],
      cpp: `bool exists_k_subarray(vector<int>& nums, int k) {
    // 出现过的前缀和放进哈希集合（0 是空前缀和）
    map<int, int> seen;
    seen[0] = 1;
    int pre = 0;
    for (int x : nums) {
        pre += x;
        // 若 pre - k 出现过，说明中间那一段和正好是 k
        if (seen.count(pre - k)) return true;
        seen[pre] = 1;
    }
    return false;
}`,
      py: `def exists_k_subarray(nums, k):
    # 出现过的前缀和放进集合，空前缀和 0 先放进去
    seen = {0}
    pre = 0
    for x in nums:
        pre += x
        if pre - k in seen:
            return True
        seen.add(pre)
    return False`,
      idea: ["子数组和等于 `k` 等价于两个前缀和相差 `k`。", "从左往右累加前缀和，把见过的前缀和放进集合；每加一个元素就看看「当前前缀和 - k」在不在集合里。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和 + 哈希集合"
    },
    {
      id: "hp-longest-k-subarray",
      title: "和恰为K的最长连续子数组长度",
      difficulty: "中等",
      fn: "longest_k_subarray",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`，求元素和恰好等于 `k` 的**最长非空连续子数组**的长度；如果不存在，返回 `0`。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000", "-2000 <= k <= 2000"],
      points: ["找最长的区间，就要让左端点尽量靠前：哈希表里只保留每个前缀和**第一次**出现的下标。"],
      notes: ["`[1,-1,5,-2]` 的和是 3，长度 4，是最长的。", "`[1,2]` 和 `[3]` 的和都是 3，最长长度是 2。", "空数组没有任何子数组，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0 && n > 0) {
          const v = r.arr(n, -10, 10);
          const a = r.int(0, n - 1), b = r.int(a, n - 1);
          let s = 0;
          for (let t = a; t <= b; t++) s += v[t];
          return [v, s];
        }
        if (i % 3 === 1) return [r.arr(n, -10, 10), r.int(-15, 15)];
        return [r.arr(n, -1000, 1000), r.int(-2000, 2000)];
      },
      edges: [
        [[1, -1, 5, -2, 3], 3],
        [[1, 2, 3], 3],
        [[], 0],
        [[1, 2, 3], 100],
        [[5], 5],
        [[0, 0, 0], 0]
      ],
      cpp: `int longest_k_subarray(vector<int>& nums, int k) {
    // first[sum] = 前缀和 sum 第一次出现的下标（前缀下标从 0 开始数）
    map<int, int> first;
    first[0] = 0;
    int pre = 0, best = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        pre += nums[i];
        // pre - k 第一次出现的位置越靠前，当前这一段就越长
        if (first.count(pre - k)) {
            int len = i + 1 - first[pre - k];
            if (len > best) best = len;
        }
        if (first.count(pre) == 0) first[pre] = i + 1;
    }
    return best;
}`,
      py: `def longest_k_subarray(nums, k):
    # first[sum] 记录前缀和 sum 第一次出现的位置，空前缀和 0 在位置 0
    first = {0: 0}
    pre = 0
    best = 0
    for i, x in enumerate(nums):
        pre += x
        if pre - k in first:
            length = i + 1 - first[pre - k]
            if length > best:
                best = length
        if pre not in first:
            first[pre] = i + 1
    return best`,
      idea: ["区间和是 `pre[r+1] - pre[l]`，要等于 `k` 就得 `pre[l] = pre[r+1] - k`。", "固定右端点时，左端点越往左区间越长，所以哈希表只保存每个前缀和第一次出现的位置。", "扫一遍数组，边更新答案边补表，O(n)。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和 + 首次出现位置"
    },
    {
      id: "hp-first-k-subarray",
      title: "和恰为K的第一组连续子数组",
      difficulty: "中等",
      fn: "first_k_subarray",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`，找出元素和恰好等于 `k` 的连续子数组。若有多组，返回**结束下标最小**的那一组；同一结束下标下取**起点最小**的一组。返回 `[start, end]`（闭区间，下标从 0 开始）；不存在这样的子数组时返回 `[-1, -1]`。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000", "-2000 <= k <= 2000"],
      points: ["从前往后扫描，第一次能切出和为 `k` 的区间就立刻返回，它就是结束下标最小的答案。"],
      notes: ["`[1,2]` 已经是第一组和为 3 的子数组，返回 `[0, 1]`。", "`[3]` 单独一个元素就是 3，返回 `[0, 0]`。", "空数组找不到任何子数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0 && n > 0) {
          const v = r.arr(n, -10, 10);
          const a = r.int(0, n - 1), b = r.int(a, n - 1);
          let s = 0;
          for (let t = a; t <= b; t++) s += v[t];
          return [v, s];
        }
        if (i % 3 === 1) return [r.arr(n, -10, 10), r.int(-15, 15)];
        return [r.arr(n, -1000, 1000), r.int(-2000, 2000)];
      },
      edges: [
        [[1, 2, 3], 3],
        [[3, 1, 2], 3],
        [[], 5],
        [[1, -1, 2], 1],
        [[-1, 1], 0]
      ],
      cpp: `vector<int> first_k_subarray(vector<int>& nums, int k) {
    // first[sum] = 前缀和 sum 第一次出现的位置
    map<int, int> first;
    first[0] = 0;
    int pre = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        pre += nums[i];
        if (first.count(pre - k)) {
            // 从左往右第一次命中，结束下标最小；同一结尾下取最早的前缀位置，起点也最小
            vector<int> ans;
            ans.push_back(first[pre - k]);
            ans.push_back(i);
            return ans;
        }
        if (first.count(pre) == 0) first[pre] = i + 1;
    }
    vector<int> none;
    none.push_back(-1);
    none.push_back(-1);
    return none;
}`,
      py: `def first_k_subarray(nums, k):
    # first[sum] 记录前缀和 sum 第一次出现的位置
    first = {0: 0}
    pre = 0
    for i, x in enumerate(nums):
        pre += x
        if pre - k in first:
            return [first[pre - k], i]
        if pre not in first:
            first[pre] = i + 1
    return [-1, -1]`,
      idea: ["把每个前缀和第一次出现的位置存进哈希表，键是 `pre - k` 时就能切出和为 `k` 的区间。", "按右端点从小到大扫描，第一次命中就是结束下标最小的答案；左端点取这个前缀和第一次出现的位置，起点也最小。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和 + 首次命中"
    },
    {
      id: "hp-count-div-k-subarray",
      title: "和能被K整除的连续子数组个数",
      difficulty: "中等",
      fn: "count_div_k_subarray",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和正整数 `k`，统计有多少个**非空连续子数组**的元素和能被 `k` 整除。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000", "1 <= k <= 50"],
      points: ["两个前缀和对 `k` 取余相同，夹在中间的那段和就能被 `k` 整除——这就是「同余分组」。", "C++ 里负数取余是负数，要先把它调成数学上的非负余数。"],
      notes: ["和能被 5 整除的子数组共有 7 个。", "`[3]`、`[1,2]`、`[1,2,3]` 的和都能被 3 整除。", "空数组没有子数组，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -20, 20), r.int(1, 20)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000), r.int(2, 50)];
        return [r.arr(n, 0, 9), r.int(1, 9)];
      },
      edges: [
        [[4, 5, 0, -2, -3, 1], 5],
        [[1, 2, 3], 3],
        [[], 5],
        [[5], 5],
        [[1, 2, 3], 1],
        [[-1, 2, 1], 2]
      ],
      cpp: `int count_div_k_subarray(vector<int>& nums, int k) {
    // cnt[r] 记录前缀和对 k 取余等于 r 的次数，空前缀的余数是 0
    map<int, int> cnt;
    cnt[0] = 1;
    int pre = 0, ans = 0;
    for (int x : nums) {
        pre += x;
        int r = pre % k;
        if (r < 0) r += k;  // 把 C++ 的负余数调成数学上的非负余数
        if (cnt.count(r)) ans += cnt[r];
        if (cnt.count(r)) cnt[r] += 1;
        else cnt[r] = 1;
    }
    return ans;
}`,
      py: `def count_div_k_subarray(nums, k):
    # cnt[r] 记录前缀和余数为 r 的次数，空前缀余数为 0
    cnt = {0: 1}
    pre = 0
    ans = 0
    for x in nums:
        pre += x
        r = pre % k  # Python 的 % 对负数已经返回非负余数
        ans += cnt.get(r, 0)
        cnt[r] = cnt.get(r, 0) + 1
    return ans`,
      idea: ["记 `pre` 为前缀和，区间 `(l, r]` 的和能被 `k` 整除，等价于 `pre[l] % k == pre[r] % k`。", "所以只要用哈希表统计每个余数出现过几次，扫到当前余数 `r` 时，答案就增加 `cnt[r]`。", "C++ 要注意负数取余为负，先调成正余数。"],
      time: "O(n)",
      space: "O(min(n, k))",
      methodName: "前缀和同余分组"
    },
    {
      id: "hp-longest-div-k-subarray",
      title: "两端余数相同的最长连续段",
      difficulty: "中等",
      fn: "longest_div_k_subarray",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和正整数 `k`，求元素和能被 `k` 整除的**最长非空连续子数组**的长度；不存在这样的子数组时返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000", "1 <= k <= 50"],
      points: ["要最长，每个余数只记**第一次**出现的下标，之后遇到相同余数直接算长度。"],
      notes: ["最长的一段是 `[4,5,0,-2,-3,1]`，和为 5，长度 6。", "整个数组的和是 6，能被 3 整除，长度 3。", "空数组没有非空子数组，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -20, 20), r.int(1, 20)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000), r.int(2, 50)];
        return [r.arr(n, 0, 9), r.int(1, 9)];
      },
      edges: [
        [[4, 5, 0, -2, -3, 1], 5],
        [[1, 2, 3], 3],
        [[], 5],
        [[5], 5],
        [[1, 2, 3], 1],
        [[1, 2], 5]
      ],
      cpp: `int longest_div_k_subarray(vector<int>& nums, int k) {
    // first[r] = 前缀和余数 r 第一次出现的位置（空前缀余数 0 在位置 0）
    map<int, int> first;
    first[0] = 0;
    int pre = 0, best = -1;
    for (int i = 0; i < (int)nums.size(); i++) {
        pre += nums[i];
        int r = pre % k;
        if (r < 0) r += k;
        if (first.count(r)) {
            int len = i + 1 - first[r];
            if (len > best) best = len;
        } else {
            first[r] = i + 1;  // 只记第一次，才能让区间最长
        }
    }
    return best;
}`,
      py: `def longest_div_k_subarray(nums, k):
    # first[r] 记录余数 r 第一次出现的位置，空前缀余数 0 在位置 0
    first = {0: 0}
    pre = 0
    best = -1
    for i, x in enumerate(nums):
        pre += x
        r = pre % k
        if r in first:
            length = i + 1 - first[r]
            if length > best:
                best = length
        else:
            first[r] = i + 1
    return best`,
      idea: ["区间和能被 `k` 整除，等价于两端前缀和 `% k` 相等。", "为了让区间最长，哈希表只保存每个余数第一次出现的下标；后面再遇到相同余数就能算出长度，取最大值。", "一次遍历即可，O(n)。"],
      time: "O(n)",
      space: "O(min(n, k))",
      methodName: "同余 + 首次出现"
    },
    {
      id: "hp-shortest-div-k-subarray",
      title: "和能被K整除的最短非空连续段",
      difficulty: "中等",
      fn: "shortest_div_k_subarray",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和正整数 `k`，求元素和能被 `k` 整除的**最短非空连续子数组**的长度；不存在时返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000", "1 <= k <= 50"],
      points: ["要最短，哈希表里每个余数要记**最近一次**出现的下标，而不是第一次。"],
      notes: ["`[2,-2]` 的和是 0，能被 5 整除，长度 2。", "`[3]` 自己就能被 3 整除，长度 1。", "空数组没有非空子数组，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -20, 20), r.int(1, 20)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000), r.int(2, 50)];
        return [r.arr(n, 0, 9), r.int(1, 9)];
      },
      edges: [
        [[2, -2], 5],
        [[1, 2, 3], 3],
        [[], 5],
        [[7], 5],
        [[5], 5],
        [[4, 6], 2]
      ],
      cpp: `int shortest_div_k_subarray(vector<int>& nums, int k) {
    // last[r] = 前缀和余数 r 最近一次出现的位置（空前缀余数 0 在位置 0）
    map<int, int> last;
    last[0] = 0;
    int pre = 0, best = -1;
    for (int i = 0; i < (int)nums.size(); i++) {
        pre += nums[i];
        int r = pre % k;
        if (r < 0) r += k;
        if (last.count(r)) {
            int len = i + 1 - last[r];
            if (best == -1 || len < best) best = len;
        }
        last[r] = i + 1;  // 记最近一次，区间才会最短
    }
    return best;
}`,
      py: `def shortest_div_k_subarray(nums, k):
    # last[r] 记录余数 r 最近一次出现的位置，空前缀余数 0 在位置 0
    last = {0: 0}
    pre = 0
    best = -1
    for i, x in enumerate(nums):
        pre += x
        r = pre % k
        if r in last:
            length = i + 1 - last[r]
            if best == -1 or length < best:
                best = length
        last[r] = i + 1
    return best`,
      idea: ["仍然用「同余相减」，但这次要最短：同一个余数只要看最近一次出现的位置，差出来的区间就是最短的。", "每扫到一个位置，先算候选长度，再用当前位置覆盖该余数的最近位置。", "一次遍历，O(n)。"],
      time: "O(n)",
      space: "O(min(n, k))",
      methodName: "同余 + 最近出现"
    },
    {
      id: "hp-max-remainder-group",
      title: "按对K取余分组后的最大组",
      difficulty: "简单",
      fn: "max_remainder_group",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和正整数 `k`，把每个元素按它对 `k` 的**数学余数**（`0 <= r < k`）分到一组，返回元素最多的那一组的元素个数。负数按数学余数处理，例如 `-1` 对 `3` 的余数是 `2`。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9", "1 <= k <= 20"],
      points: ["C++ 里 `-1 % 3` 等于 `-1`，要写成 `((x % k) + k) % k` 才是数学余数。"],
      notes: ["余数分别是 1、2、0、1、2，余数 1 和 2 各有 2 个元素。", "空数组没有任何组，答案是 0。", "三个数对 3 的余数都是 2，最大组大小是 3。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -50, 50), r.int(1, 10)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000), r.int(2, 20)];
        return [r.arr(n, -3, 3), r.int(1, 5)];
      },
      edges: [
        [[1, 2, 3, 4, 5], 3],
        [[], 4],
        [[7], 3],
        [[-1, -4, 2], 3],
        [[0, 0, 1], 2]
      ],
      cpp: `int max_remainder_group(vector<int>& nums, int k) {
    // 按数学余数分组计数，同时记下最大组大小
    map<int, int> cnt;
    int best = 0;
    for (int x : nums) {
        int r = x % k;
        if (r < 0) r += k;  // 负数调成数学余数
        if (cnt.count(r)) cnt[r] += 1;
        else cnt[r] = 1;
        if (cnt[r] > best) best = cnt[r];
    }
    return best;
}`,
      py: `def max_remainder_group(nums, k):
    # 按数学余数分组计数，遇到新元素就更新最大组大小
    cnt = {}
    best = 0
    for x in nums:
        r = x % k  # Python 的 % 已经返回数学余数
        cnt[r] = cnt.get(r, 0) + 1
        if cnt[r] > best:
            best = cnt[r]
    return best`,
      idea: ["对每个元素求它除以 `k` 的数学余数，用哈希表按余数累计个数。", "每累计一次就和当前最大值比较，扫完就得到最大组大小。"],
      time: "O(n)",
      space: "O(min(n, k))",
      methodName: "按键分组计数"
    },
    {
      id: "hp-count-pair-sum-div-k",
      title: "两数之和能被K整除的下标对个数",
      difficulty: "中等",
      fn: "count_pair_sum_div_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和正整数 `k`，统计有多少对下标 `i < j` 满足 `nums[i] + nums[j]` 能被 `k` 整除。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000", "1 <= k <= 20"],
      points: ["两个数之和对 `k` 取余为 0，当且仅当它们的余数互为「补数」：`r` 和 `(k - r) % k`。"],
      notes: ["和为 3 的数对是 `(1,2)`、`(1,2)`、`(2,1)`、`(4,5)`，共 4 对。", "`1 + 2 = 3`，能整除 3，共 1 对。", "空数组没有下标对，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -100, 100), r.int(1, 12)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000), r.int(2, 20)];
        return [r.arr(n, -5, 5), r.int(1, 6)];
      },
      edges: [
        [[1, 2, 3, 4, 5], 3],
        [[1, 2], 3],
        [[], 4],
        [[-1, -1], 2],
        [[2, 4], 2],
        [[1, 1, 1], 2]
      ],
      cpp: `int count_pair_sum_div_k(vector<int>& nums, int k) {
    // cnt[r] 记录之前出现过的余数 r 的个数；当前余数 r 需要搭档 (k - r) % k
    map<int, int> cnt;
    int ans = 0;
    for (int x : nums) {
        int r = x % k;
        if (r < 0) r += k;  // 负数调成数学余数
        int need = (k - r) % k;
        if (cnt.count(need)) ans += cnt[need];
        if (cnt.count(r)) cnt[r] += 1;
        else cnt[r] = 1;
    }
    return ans;
}`,
      py: `def count_pair_sum_div_k(nums, k):
    # cnt[r] 记录之前出现过的余数 r 的个数，当前余数 r 需要搭档 (k - r) % k
    cnt = {}
    ans = 0
    for x in nums:
        r = x % k
        need = (k - r) % k
        ans += cnt.get(need, 0)
        cnt[r] = cnt.get(r, 0) + 1
    return ans`,
      idea: ["两数之和能被 `k` 整除，取决于它们各自的余数：`r1 + r2` 是 `k` 的倍数。", "边扫边用哈希表统计之前各余数出现了几次，当前余数 `r` 的搭档就是 `(k - r) % k`，直接累加它的出现次数。", "这样每对下标只会在后一个数上被数一次，O(n)。"],
      time: "O(n)",
      space: "O(min(n, k))",
      methodName: "余数互补计数"
    },
    {
      id: "hp-shortest-target-prefix",
      title: "和恰为目标值的最短前缀长度",
      difficulty: "简单",
      fn: "shortest_target_prefix",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `target`，从数组开头开始累加，求**最短的、和恰好等于 `target` 的前缀**的长度（前缀至少包含一个元素）。不存在这样的前缀时返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000", "-2000 <= target <= 2000"],
      points: ["从左往右累加，第一个等于 `target` 的前缀和就是最短的答案。"],
      notes: ["`1 + 2 = 3`，前缀长度 2。", "`1 + 2 + 3 = 6`，前缀长度 3。", "空数组没有非空前缀，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) {
          const v = r.arr(n, -10, 10);
          let s = 0;
          for (let t = 0; t < n; t++) s += v[t];
          return [v, s];
        }
        if (i % 3 === 1) return [r.arr(n, -10, 10), r.int(-15, 15)];
        return [r.arr(n, -1000, 1000), r.int(-2000, 2000)];
      },
      edges: [
        [[1, 2, 3], 3],
        [[1, 2, 3], 6],
        [[], 0],
        [[5], 5],
        [[-2, 3], 1],
        [[1, -1, 1], 1]
      ],
      cpp: `int shortest_target_prefix(vector<int>& nums, int target) {
    // 边累加边判断，第一次相等就是最短的非空前缀
    int pre = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        pre += nums[i];
        if (pre == target) return i + 1;
    }
    return -1;
}`,
      py: `def shortest_target_prefix(nums, target):
    # 边累加边判断，第一次相等就是最短的非空前缀
    pre = 0
    for i, x in enumerate(nums):
        pre += x
        if pre == target:
            return i + 1
    return -1`,
      idea: ["前缀长度从 1 开始递增，前缀和也跟着递增一个元素。", "一旦某个前缀和等于 `target`，那就是最短的答案；扫完都不等则返回 `-1`。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "顺序累加"
    },
    {
      id: "hp-farthest-equal-prefix-two",
      title: "两个数组前缀和相等的最大长度和",
      difficulty: "中等",
      fn: "farthest_equal_prefix_two",
      params: [["nums1", "int[]"], ["nums2", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定两个整数数组 `nums1` 和 `nums2`。各取一个前缀（可以为空），如果两个前缀的元素和相等，就把两个前缀的长度相加。求所有相等组合中这个**长度和的最大值**。空前缀的和记为 `0`，长度记为 `0`。",
      constraints: ["0 <= nums1.length, nums2.length <= 40", "-1000 <= nums[i] <= 1000"],
      points: ["先在第一个数组的前缀和里记下「每个和值能配到的最长长度」，再扫第二个数组依次查表。"],
      notes: ["`nums1` 前缀 `[1,2]` 与 `nums2` 前缀 `[3]` 的和都是 3，长度和 2+1=3。", "两个前缀和都为 2 时长度和 2+1=3。", "除了两个空前缀（和都是 0），没有相等的组合，答案是 0。"],
      gen: function (r, i) {
        const n1 = r.int(0, 25), n2 = r.int(0, 25);
        const lo = i % 3 === 0 ? -3 : -50, hi = i % 3 === 0 ? 3 : 50;
        if (i % 4 === 2) {
          const a = r.arr(n1, lo, hi);
          const b = r.arr(Math.min(n2, n1), lo, hi);
          const extra = r.arr(n2 - Math.min(n2, n1), lo, hi);
          return [a, b.concat(extra)];
        }
        return [r.arr(n1, lo, hi), r.arr(n2, lo, hi)];
      },
      edges: [
        [[1, 2], [3]],
        [[1, 1], [2]],
        [[1], [2]],
        [[], []],
        [[-1, 1], [0]],
        [[1, 2, 3], [1, 2, 3]]
      ],
      cpp: `int farthest_equal_prefix_two(vector<int>& nums1, vector<int>& nums2) {
    // best[sum] = nums1 里前缀和等于 sum 时能取到的最长前缀长度
    map<int, int> best;
    best[0] = 0;
    int pre = 0;
    for (int i = 0; i < (int)nums1.size(); i++) {
        pre += nums1[i];
        best[pre] = i + 1;  // 同样的和值，后面的前缀更长
    }
    // 再扫 nums2 的前缀和，查表拼出长度和
    int ans = best[0];
    pre = 0;
    for (int j = 0; j < (int)nums2.size(); j++) {
        pre += nums2[j];
        if (best.count(pre)) {
            int cand = best[pre] + j + 1;
            if (cand > ans) ans = cand;
        }
    }
    return ans;
}`,
      py: `def farthest_equal_prefix_two(nums1, nums2):
    # best[sum] 记录 nums1 前缀和等于 sum 时能取到的最长前缀长度
    best = {0: 0}
    pre = 0
    for i, x in enumerate(nums1):
        pre += x
        best[pre] = i + 1
    # 扫 nums2 的前缀和，查表拼出长度和
    ans = best[0]
    pre = 0
    for j, x in enumerate(nums2):
        pre += x
        if pre in best:
            cand = best[pre] + j + 1
            if cand > ans:
                ans = cand
    return ans`,
      idea: ["枚举第一个数组的每个前缀和，用哈希表记下这个和值对应的最长前缀长度。", "再扫第二个数组的前缀和，每遇到一个和值就去表里配对，用「第一个数组的最长长度 + 第二个数组当前长度」更新答案。", "两个数组各扫一遍，O(n + m)。"],
      time: "O(n + m)",
      space: "O(n)",
      methodName: "哈希配对前缀和"
    },
    {
      id: "hp-longest-equal-zero-one",
      title: "0和1数量相等的最长连续段",
      difficulty: "中等",
      fn: "longest_equal_zero_one",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含 `0` 和 `1` 的整数数组 `nums`，求其中 `0` 的个数与 `1` 的个数相等的最长**连续子数组**的长度。不存在这样的子数组时返回 `0`。",
      constraints: ["0 <= nums.length <= 100", "nums[i] 只能是 0 或 1"],
      points: ["把 `1` 记作 `+1`、`0` 记作 `-1`，问题就变成「和为 0 的最长子数组」，也就是找相同前缀和的最远距离。"],
      notes: ["整个数组 0 和 1 各两个，长度 4。", "`[0,1]` 这一段的 0 和 1 各一个，长度 2。", "全是 1，没有任何一段 0 和 1 数量相等，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) {
          const v = [];
          for (let k = 0; k < n; k++) v.push(r.bool() ? 1 : 0);
          return [v];
        }
        if (i % 3 === 1) {
          const half = r.int(0, Math.floor(n / 2));
          const block = [];
          for (let k = 0; k < half; k++) block.push(0);
          for (let k = 0; k < half; k++) block.push(1);
          return [r.shuffle(block)];
        }
        return [r.arr(n, 0, 0)];
      },
      edges: [
        [[0, 1, 0, 1]],
        [[0, 0, 1]],
        [[1, 1]],
        [[]],
        [[0, 1, 1, 0, 0, 0]],
        [[1, 0, 1]]
      ],
      cpp: `int longest_equal_zero_one(vector<int>& nums) {
    // diff = 1 的个数 - 0 的个数；diff 相同的两个前缀之间 0 和 1 正好一样多
    map<int, int> first;
    first[0] = 0;
    int diff = 0, best = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (nums[i] == 1) diff += 1;
        else diff -= 1;
        if (first.count(diff)) {
            int len = i + 1 - first[diff];
            if (len > best) best = len;
        } else {
            first[diff] = i + 1;  // 只记第一次出现，区间才最长
        }
    }
    return best;
}`,
      py: `def longest_equal_zero_one(nums):
    # diff = 1 的个数 - 0 的个数，相同 diff 的两个前缀之间 0 和 1 一样多
    first = {0: 0}
    diff = 0
    best = 0
    for i, x in enumerate(nums):
        if x == 1:
            diff += 1
        else:
            diff -= 1
        if diff in first:
            length = i + 1 - first[diff]
            if length > best:
                best = length
        else:
            first[diff] = i + 1
    return best`,
      idea: ["把 `1` 看成 `+1`、`0` 看成 `-1`，那么 0 和 1 数量相等的子数组就是和为 0 的子数组。", "和为 0 等价于两个前缀的 `diff` 相同，所以用哈希表记录每个 `diff` 第一次出现的位置，后面再遇到就算距离。", "一次遍历，O(n)。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀差哈希"
    },
    {
      id: "hp-count-positive-prefix",
      title: "前缀和为正的前缀个数",
      difficulty: "简单",
      fn: "count_positive_prefix",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，统计有多少个**非空前缀**（从下标 0 开始的连续段）的元素和**严格大于 0**。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000"],
      points: ["每累加一个元素就得到一个前缀和，顺便判断一次正负即可。"],
      notes: ["前缀和依次是 `1`、`-1`、`2`，其中为正的有 2 个。", "前缀和依次是 `-1`、`-3`，都不为正，答案是 0。", "空数组没有前缀，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) return [r.arr(n, -10, 10)];
        return [r.arr(n, 1, 100)];
      },
      edges: [
        [[1, -2, 3]],
        [[-1, -2]],
        [[]],
        [[5]],
        [[1, 1, 1]],
        [[-5, 2]]
      ],
      cpp: `int count_positive_prefix(vector<int>& nums) {
    // 边累加前缀和边判断是否为正，为正就计数加一
    int pre = 0, cnt = 0;
    for (int x : nums) {
        pre += x;
        if (pre > 0) cnt += 1;
    }
    return cnt;
}`,
      py: `def count_positive_prefix(nums):
    # 边累加前缀和边判断是否为正
    pre = 0
    cnt = 0
    for x in nums:
        pre += x
        if pre > 0:
            cnt += 1
    return cnt`,
      idea: ["累加得到每个非空前缀的前缀和。", "每得到一个前缀和就判断是否大于 0，是则计数加一；扫完即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "hp-first-max-prefix-index",
      title: "前缀和登顶时最短的前缀长度",
      difficulty: "简单",
      fn: "first_max_prefix_index",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，考虑空前缀（长度为 0、和为 0）和所有非空前缀，返回**前缀和最大**的那些前缀中长度最小的那个长度。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000"],
      points: ["空前缀也是候选；只在严格大于当前最大值时更新，就能自然保留第一次出现的位置。"],
      notes: ["前缀和依次是 1、3、6，最大值 6 在下标 3 处第一次出现。", "所有前缀和都不超过 0，最大值出现在空前缀，返回 0。", "空数组只有空前缀，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) return [r.arr(n, -10, 10)];
        return [r.arr(n, 0, 9)];
      },
      edges: [
        [[1, 2, 3]],
        [[-1, -2]],
        [[]],
        [[3, -5, 2]],
        [[0, 0, 0]],
        [[2, -2, 3]]
      ],
      cpp: `int first_max_prefix_index(vector<int>& nums) {
    // 空前缀和 0 也是候选；只在严格更大时更新，保留第一次出现的位置
    int pre = 0, best = 0, bestIdx = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        pre += nums[i];
        if (pre > best) {
            best = pre;
            bestIdx = i + 1;
        }
    }
    return bestIdx;
}`,
      py: `def first_max_prefix_index(nums):
    # 空前缀和 0 也是候选，只在严格更大时更新，保留第一次出现的位置
    pre = 0
    best = 0
    best_idx = 0
    for i, x in enumerate(nums):
        pre += x
        if pre > best:
            best = pre
            best_idx = i + 1
    return best_idx`,
      idea: ["从空前缀（长度 0、和 0）出发依次累加。", "只有当前前缀和严格大于历史最大值时才更新答案的位置；这样并列时保留的就是第一次出现的位置。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "hp-first-repeat-char-index",
      title: "第一个重复字符再次出现的下标",
      difficulty: "简单",
      fn: "first_repeat_char_index",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，从左往右扫描，返回**第一个「此前已经出现过」的字符**所在的下标（从 0 开始）。如果没有任何字符重复出现，返回 `-1`。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      points: ["用一个长度 26 的标记数组或哈希集合记录见过的字母即可。"],
      notes: ["第二段开头的 a 在下标 3 再次出现，它前面已经见过 a。", "三个字母互不相同，返回 -1。", "空串没有任何字符，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        if (i % 3 === 0) return [r.str(n, "ab")];
        if (i % 3 === 1) return [r.str(n, "abc")];
        return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["abca"],
        ["abc"],
        [""],
        ["aab"],
        ["abac"]
      ],
      cpp: `int first_repeat_char_index(string& s) {
    // 26 个格子记录每个字母是否出现过，遇到出现过的字母就是答案
    vector<int> seen(26, 0);
    for (int i = 0; i < (int)s.size(); i++) {
        int p = (int)s[i] - (int)'a';
        if (seen[p]) return i;
        seen[p] = 1;
    }
    return -1;
}`,
      py: `def first_repeat_char_index(s):
    # 用集合记录见过的字母，遇到出现过的字母就是答案
    seen = set()
    for i, ch in enumerate(s):
        if ch in seen:
            return i
        seen.add(ch)
    return -1`,
      idea: ["从左往右扫，把见过的字母放进集合。", "某个字母第二次出现时，当前下标就是「第一个重复字符再次出现」的位置。", "也可以用 26 个格子的标记数组，O(1) 空间。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "哈希集合判重"
    },
    {
      id: "hp-longest-unique-len",
      title: "最长无重复片段长度",
      difficulty: "中等",
      fn: "longest_unique_len",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，求**不含重复字符**的最长连续子串的长度。空串的最长无重复片段长度为 `0`。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      points: ["滑动窗口 + 哈希表：窗口里不能有重复字符，遇到重复就把左边界跳到该字符上次出现的后一位。"],
      notes: ["`abc` 是其中最长的无重复片段，长度 3。", "全是同一个字符，最长无重复片段长度是 1。", "空串没有字符，长度是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.str(n, "ab")];
        if (i % 3 === 1) return [r.str(n, "abc")];
        return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["abcabcbb"],
        ["bbbbb"],
        [""],
        ["pwwkew"],
        ["abcdef"]
      ],
      cpp: `int longest_unique_len(string& s) {
    // last[p] 记录字符 p 上一次出现的下标；left 是当前窗口左边界
    vector<int> last(26, -1);
    int left = 0, best = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        int p = (int)s[i] - (int)'a';
        if (last[p] >= left) left = last[p] + 1;  // 窗口里已经有它，左边界右移
        last[p] = i;
        if (i - left + 1 > best) best = i - left + 1;
    }
    return best;
}`,
      py: `def longest_unique_len(s):
    # last 记录每个字符上一次出现的下标，left 是当前窗口左边界
    last = {}
    left = 0
    best = 0
    for i, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = i
        if i - left + 1 > best:
            best = i - left + 1
    return best`,
      idea: ["维护一个不含重复字符的窗口 `[left, i]`，右边界每次右移一格。", "如果新字符在窗口里出现过（上次位置 `>= left`），就把左边界移到它上次出现位置的后一位。", "窗口长度 `i - left + 1` 的最大值就是答案，每个字符最多进出窗口一次，O(n)。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑动窗口 + 上次位置"
    },
    {
      id: "hp-longest-unique-substr",
      title: "最长无重复片段本身",
      difficulty: "中等",
      fn: "longest_unique_substr",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，返回其中**不含重复字符**的最长连续子串。如果最长的片段有多个，返回**最早出现**的那一个；空串返回空串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      points: ["在滑窗过程中记录当前窗口的起点和长度，只在长度严格变大时更新答案，并列时就会保留最早出现的片段。"],
      notes: ["`abc` 是其中最长的无重复片段，长度 3。", "全是同一个字符，答案就是单个字符 `\"b\"`。", "空串没有字符，返回空串。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.str(n, "ab")];
        if (i % 3 === 1) return [r.str(n, "abc")];
        return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["abcabcbb"],
        ["bbbbb"],
        [""],
        ["pwwkew"],
        ["abcda"]
      ],
      cpp: `string longest_unique_substr(string& s) {
    // 滑动窗口；bestL / bestLen 记录目前最优片段的起点和长度
    vector<int> last(26, -1);
    int left = 0, bestL = 0, bestLen = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        int p = (int)s[i] - (int)'a';
        if (last[p] >= left) left = last[p] + 1;
        last[p] = i;
        // 只有严格更长才更新，长度并列时保留早出现的片段
        if (i - left + 1 > bestLen) {
            bestLen = i - left + 1;
            bestL = left;
        }
    }
    return s.substr(bestL, bestLen);
}`,
      py: `def longest_unique_substr(s):
    # 滑动窗口，best_l / best_len 记录目前最优片段的起点和长度
    last = {}
    left = 0
    best_l = 0
    best_len = 0
    for i, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = i
        # 只有严格更长才更新，并列时保留早出现的片段
        if i - left + 1 > best_len:
            best_len = i - left + 1
            best_l = left
    return s[best_l:best_l + best_len]`,
      idea: ["用滑动窗口维护一段不含重复字符的区间 `[left, i]`。", "新字符上次出现的位置若在窗口内，就把左边界移到它后面。", "每次窗口变化都记录「当前最优」的起点和长度；只有长度严格更大时才覆盖，于是并列时留下的就是最早出现的片段。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑动窗口记录片段"
    },
    {
      id: "hp-longest-unique-start",
      title: "最长无重复片段的起始下标",
      difficulty: "中等",
      fn: "longest_unique_start",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，求**最长无重复字符连续子串**的起始下标（从 0 开始）。如果最长片段有多个，取**最早出现**的那个；空串返回 `0`。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      points: ["不用真的截出字符串，滑窗时记下最优窗口的左端点即可。"],
      notes: ["`abc` 从下标 0 开始。", "全是同一个字符时，任何单个字符都是最长片段，最早的是下标 0。", "最长片段是 `wke`，从下标 2 开始。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.str(n, "ab")];
        if (i % 3 === 1) return [r.str(n, "abcd")];
        return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["abcabcbb"],
        ["bbbbb"],
        [""],
        ["pwwkew"],
        ["abba"]
      ],
      cpp: `int longest_unique_start(string& s) {
    // 滑窗记录窗口左边界；最优长度严格变大时才更新最优起点
    vector<int> last(26, -1);
    int left = 0, bestL = 0, bestLen = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        int p = (int)s[i] - (int)'a';
        if (last[p] >= left) left = last[p] + 1;
        last[p] = i;
        if (i - left + 1 > bestLen) {
            bestLen = i - left + 1;
            bestL = left;
        }
    }
    return bestL;
}`,
      py: `def longest_unique_start(s):
    # 滑窗记录窗口左边界，最优长度严格变大时才更新最优起点
    last = {}
    left = 0
    best_l = 0
    best_len = 0
    for i, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = i
        if i - left + 1 > best_len:
            best_len = i - left + 1
            best_l = left
    return best_l`,
      idea: ["滑动窗口维护不含重复字符的区间，并记录它的左端点。", "窗口每右扩一格就检查是否产生新的最长长度；严格更大才替换答案，于是并列时保留最早出现的位置。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑动窗口"
    },
    {
      id: "hp-count-unique-substr",
      title: "不含重复字符的子串个数",
      difficulty: "中等",
      fn: "count_unique_substr",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，统计有多少个**连续子串**里的字符互不重复。不同位置的子串算不同的，即使内容一样。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      points: ["以每个位置 `i` 结尾的无重复子串个数，正好是 `i - left + 1`（`left` 是最短合法左端点），把它们累加即可。"],
      notes: ["三个字符的子串有 `a`、`b`、`c`、`ab`、`bc`、`abc`，共 6 个。", "全是 `a` 时只有三个单字符子串，共 3 个。", "空串没有子串，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.str(n, "ab")];
        if (i % 3 === 1) return [r.str(n, "abc")];
        return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["abc"],
        ["aaa"],
        [""],
        ["abab"],
        ["abcd"]
      ],
      cpp: `int count_unique_substr(string& s) {
    // 滑窗维护不含重复字符的区间；以 i 结尾的合法子串有 i - left + 1 个
    vector<int> last(26, -1);
    int left = 0, ans = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        int p = (int)s[i] - (int)'a';
        if (last[p] >= left) left = last[p] + 1;
        last[p] = i;
        ans += i - left + 1;
    }
    return ans;
}`,
      py: `def count_unique_substr(s):
    # 滑窗维护不含重复字符的区间，以 i 结尾的合法子串有 i - left + 1 个
    last = {}
    left = 0
    ans = 0
    for i, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = i
        ans += i - left + 1
    return ans`,
      idea: ["对每个右端点 `i`，满足「`[l, i]` 内字符不重复」的左端点 `l` 构成一段连续区间，个数是 `i - left + 1`。", "滑动窗口维护最短合法 `left`，把每个右端点的个数累加就得到全部无重复子串个数。", "O(n)。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑动窗口计数"
    },
    {
      id: "hp-longest-consecutive-len",
      title: "整数集合中最长连续段长度",
      difficulty: "中等",
      fn: "longest_consecutive_len",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，忽略重复元素和元素顺序，求其中**数值连续**（`x, x+1, x+2, ...`）的最长一段的长度。例如 `[100, 4, 200, 1, 3, 2]` 里最长的是 `1, 2, 3, 4`，长度 4。空数组返回 `0`。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["先把所有数放进哈希集合；只从「没有前驱 `x-1`」的数开始向后扩展，每个数只会在一次扩展里被访问。"],
      notes: ["`1, 2, 3, 4` 连成一段，长度 4。", "空数组没有连续段，长度 0。", "`1` 到 `5` 全部连续，长度 5。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 4 === 0) return [r.arr(n, -20, 20)];
        if (i % 4 === 1) return [r.arr(n, -1000000000, 1000000000)];
        if (i % 4 === 2) {
          const start = r.int(-30, 30);
          const v = [];
          for (let k = 0; k < n; k++) v.push(start + k);
          return [r.shuffle(v)];
        }
        return [r.arr(n, 0, 5)];
      },
      edges: [
        [[100, 4, 200, 1, 3, 2]],
        [[]],
        [[1, 2, 3, 4, 5]],
        [[1, 1, 2, 2]],
        [[-1, 0, 1]]
      ],
      cpp: `int longest_consecutive_len(vector<int>& nums) {
    // 哈希集合去重；只从没有前驱 x-1 的数开始向后数
    map<int, int> st;
    for (int x : nums) st[x] = 1;
    int best = 0;
    for (int x : nums) {
        if (st.count(x - 1) == 0) {
            int len = 1;
            while (st.count(x + len)) len += 1;
            if (len > best) best = len;
        }
    }
    return best;
}`,
      py: `def longest_consecutive_len(nums):
    # 集合去重；只从没有前驱 x-1 的数开始向后数
    st = set(nums)
    best = 0
    for x in nums:
        if x - 1 not in st:
            length = 1
            while x + length in st:
                length += 1
            if length > best:
                best = length
    return best`,
      idea: ["把所有数放进哈希集合，查找 `x+1` 就是 O(1)。", "只有当 `x-1` 不在集合里时，`x` 才是一段连续整数的起点；从它开始一直往后数，得到这一段长度。", "每段只在起点处被完整数一遍，总复杂度 O(n)。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希集合 + 只从起点扩展"
    },
    {
      id: "hp-consecutive-start-value",
      title: "最长连续段的最小起点",
      difficulty: "中等",
      fn: "consecutive_start_value",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`（重复元素只算一个），求**最长连续整数段**的起始值。如果有多个长度相同的最长段，返回其中**起点最小**的那个；空数组返回 `0`。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["和求最长长度一样扩展，只是额外记录起点，并在长度并列时比较起点大小。"],
      notes: ["最长段是 `1, 2, 3, 4`，起点是 1。", "最长段是 `5, 6, 7`，起点是 5。", "空数组没有连续段，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -20, 20)];
        if (i % 3 === 1) {
          const start = r.int(-40, 40);
          const v = [];
          for (let k = 0; k < n; k++) v.push(start + k);
          return [r.shuffle(v)];
        }
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[100, 4, 200, 1, 3, 2]],
        [[5, 6, 7, 1, 2]],
        [[]],
        [[3, 2, 1]],
        [[10, 20]]
      ],
      cpp: `int consecutive_start_value(vector<int>& nums) {
    // 哈希集合去重；从每段起点向后扩展，记录最长段的起点
    map<int, int> st;
    for (int x : nums) st[x] = 1;
    int bestLen = 0, bestStart = 0;
    for (int x : nums) {
        if (st.count(x - 1) == 0) {
            int len = 1;
            while (st.count(x + len)) len += 1;
            // 长度更长，或者长度相同但起点更小，就更新答案
            if (len > bestLen || (len == bestLen && x < bestStart)) {
                bestLen = len;
                bestStart = x;
            }
        }
    }
    return bestStart;
}`,
      py: `def consecutive_start_value(nums):
    # 集合去重；从每段起点向后扩展，记录最长段的起点
    st = set(nums)
    best_len = 0
    best_start = 0
    for x in nums:
        if x - 1 not in st:
            length = 1
            while x + length in st:
                length += 1
            if length > best_len or (length == best_len and x < best_start):
                best_len = length
                best_start = x
    return best_start`,
      idea: ["最长连续段的起点一定满足 `x-1` 不在集合里。", "对每个候选起点向后数出段长，同时维护「最长长度」和「该长度下最小的起点」。", "遇到更长直接替换；长度并列时只在起点更小时替换。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希集合 + 并列取小"
    },
    {
      id: "hp-run-lengths-sorted",
      title: "连续整数段长度升序列表",
      difficulty: "中等",
      fn: "run_lengths_sorted",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums`（重复元素只算一个），把其中所有**极大连续整数段**的长度求出来，按**升序**返回。极大段指不能再向两边扩展的段。空数组返回空数组。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["先用集合去重，再把所有起点（`x-1` 不在集合里的数）向后扩展得到段长，最后排序。"],
      notes: ["两段分别是 `1,2,3,4` 和 `100`、`200`，长度升序是 `[1, 1, 4]`。", "整段 `1` 到 `5` 连续，只有一个长度 5。", "空数组没有任何段，返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -20, 20)];
        if (i % 3 === 1) {
          const v = [];
          let cur = r.int(-40, 40);
          while (v.length < n) {
            const len = r.int(1, 5);
            for (let k = 0; k < len && v.length < n; k++) v.push(cur + k);
            cur += len + r.int(1, 3);
          }
          return [r.shuffle(v)];
        }
        return [r.arr(n, 0, 12)];
      },
      edges: [
        [[100, 4, 200, 1, 3, 2]],
        [[1, 2, 3, 4, 5]],
        [[]],
        [[1, 1, 2, 2]],
        [[10, 5, 6, 7]]
      ],
      cpp: `vector<int> run_lengths_sorted(vector<int>& nums) {
    // 集合去重；把所有极大连续段的长度收集起来
    map<int, int> st;
    for (int x : nums) st[x] = 1;
    // 先把数组去重排序，按数值从小到大找各段起点
    vector<int> v = nums;
    sort(v.begin(), v.end());
    vector<int> lens;
    int i = 0;
    while (i < (int)v.size()) {
        int x = v[i];
        while (i < (int)v.size() && v[i] == x) i++;
        if (st.count(x - 1)) continue;  // 不是一段的起点
        int len = 1;
        while (st.count(x + len)) len += 1;
        lens.push_back(len);
    }
    sort(lens.begin(), lens.end());
    return lens;
}`,
      py: `def run_lengths_sorted(nums):
    # 集合去重；把所有极大连续段的长度收集起来再排序
    st = set(nums)
    lens = []
    for x in sorted(st):
        if x - 1 in st:
            continue  # 不是一段的起点
        length = 1
        while x + length in st:
            length += 1
        lens.append(length)
    lens.sort()
    return lens`,
      idea: ["极大连续段的起点满足 `x-1` 不在集合里，从起点一直数到断开为止。", "把所有段长收集起来，最后升序排序输出。", "每个数最多参与一次扩展，排序是 O(k log k)。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "集合去重 + 排序段长"
    },
    {
      id: "hp-has-consecutive-run",
      title: "是否存在长度达标的连续整数段",
      difficulty: "简单",
      fn: "has_consecutive_run",
      params: [["nums", "int[]"], ["need", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定整数数组 `nums`（重复元素只算一个）和正整数 `need`，判断能否从中找到一个长度为 `need` 的连续整数段（形如 `x, x+1, ..., x+need-1`）。存在返回 `true`，否则返回 `false`。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9", "1 <= need <= 20"],
      points: ["同样是「只从每段起点向后扩展」，扩展过程中一旦长度达到 `need` 就可以立刻返回。"],
      notes: ["`1, 2, 3` 正好长度为 3，存在。", "最长的连续段只有 3，找不到长度为 4 的段。", "空数组里不可能有连续段。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -15, 15), r.int(1, 8)];
        if (i % 3 === 1) {
          const v = [];
          let cur = r.int(-30, 30);
          while (v.length < n) {
            const len = r.int(1, 4);
            for (let k = 0; k < len && v.length < n; k++) v.push(cur + k);
            cur += len + r.int(1, 3);
          }
          return [r.shuffle(v), r.int(1, 10)];
        }
        return [r.arr(n, -1000000000, 1000000000), r.int(1, 5)];
      },
      edges: [
        [[1, 2, 3], 3],
        [[1, 2, 3], 4],
        [[], 1],
        [[5, 6, 7, 1, 2], 3],
        [[1, 3, 5], 2]
      ],
      cpp: `bool has_consecutive_run(vector<int>& nums, int need) {
    // 哈希集合去重；只从每段起点向后扩展，长度一到 need 就成功
    map<int, int> st;
    for (int x : nums) st[x] = 1;
    for (int x : nums) {
        if (st.count(x - 1) == 0) {
            int len = 1;
            while (st.count(x + len)) {
                len += 1;
                if (len >= need) return true;
            }
            if (len >= need) return true;
        }
    }
    return false;
}`,
      py: `def has_consecutive_run(nums, need):
    # 集合去重；只从每段起点向后扩展，长度一到 need 就成功
    st = set(nums)
    for x in nums:
        if x - 1 not in st:
            length = 1
            while x + length in st:
                length += 1
                if length >= need:
                    return True
            if length >= need:
                return True
    return False`,
      idea: ["把数字放进哈希集合，连续段只能从「没有前驱」的数开始。", "从起点向后扩展并数长度，一旦达到 `need` 就返回 `true`；全部扩展完都没有就返回 `false`。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希集合 + 提前返回"
    },
    {
      id: "hp-first-missing-positive",
      title: "连续整数中缺失的最小正数",
      difficulty: "中等",
      fn: "first_missing_positive",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`（可能含负数、0 和重复元素），返回其中**没有出现**的最小正整数。例如 `[3, 4, -1, 1]` 里 1、3、4 都出现了，缺失的最小正数是 2。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["把所有数放进哈希集合，然后从 1 开始逐个试，第一个不在集合里的就是答案。"],
      notes: ["1、2 都出现了，而 3 没有出现，返回 3。", "1 没有出现，返回 1。", "空数组里第一个正整数 1 就缺失，返回 1。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        if (i % 4 === 0) return [r.arr(n, -5, 5)];
        if (i % 4 === 1) return [r.arr(n, 1, 20)];
        if (i % 4 === 2) {
          const v = [];
          for (let k = 1; k <= n; k++) v.push(k);
          return [r.shuffle(v)];
        }
        return [r.arr(n, -20, 20)];
      },
      edges: [
        [[1, 2, 0]],
        [[3, 4, -1, 1]],
        [[]],
        [[7, 8, 9]],
        [[1, 2, 3]]
      ],
      cpp: `int first_missing_positive(vector<int>& nums) {
    // 先把出现过的数放进哈希集合，再从 1 往上逐个试探
    map<int, int> st;
    for (int x : nums) st[x] = 1;
    int ans = 1;
    while (st.count(ans)) ans += 1;
    return ans;
}`,
      py: `def first_missing_positive(nums):
    # 集合记录出现过的数，再从 1 往上逐个试探
    st = set(nums)
    ans = 1
    while ans in st:
        ans += 1
    return ans`,
      idea: ["正整数的候选从 1 开始，先把数组里所有数放进哈希集合。", "让答案从 1 开始，只要它在集合里就加一；第一个不在集合里的正整数就是答案。", "最多试 `n+1` 次，O(n)。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希集合 + 逐个试探"
    },
    {
      id: "hp-first-prefix-repeat",
      title: "前缀和首次重复出现的位置",
      difficulty: "中等",
      fn: "first_prefix_repeat",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "从**空前缀**（长度为 0、和为 0）开始，依次计算每个前缀的和。返回**第一次**出现「某个前缀和已经出现过」时的前缀长度；如果从来没有重复过，返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000"],
      points: ["空前缀和 0 先放进哈希集合；边累加边查，第一次撞上就返回当前前缀长度。"],
      notes: ["前缀和依次是 0、1、0，第三次（长度 2）时 0 又出现了。", "前缀和依次是 0、1、3，从不重复，返回 -1。", "空数组只有空前缀，没有重复，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        if (i % 3 === 0) return [r.arr(n, -3, 3)];
        if (i % 3 === 1) {
          const v = r.arr(n, -10, 10);
          if (n > 0) {
            let s = 0;
            for (let k = 0; k < n; k++) s += v[k];
            if (s !== 0) v[n - 1] -= s;  // 让整个数组和为 0，于是前缀和一定重复
          }
          return [v];
        }
        return [r.arr(n, 0, 0)];
      },
      edges: [
        [[1, -1]],
        [[1, 2]],
        [[]],
        [[0]],
        [[2, 3, -5]],
        [[1, -1, 1]]
      ],
      cpp: `int first_prefix_repeat(vector<int>& nums) {
    // 哈希集合记录出现过的前缀和，空前缀和 0 先放进去
    map<int, int> seen;
    seen[0] = 1;
    int pre = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        pre += nums[i];
        // 第一次撞上出现过的前缀和，当前前缀长度就是答案
        if (seen.count(pre)) return i + 1;
        seen[pre] = 1;
    }
    return -1;
}`,
      py: `def first_prefix_repeat(nums):
    # 集合记录出现过的前缀和，空前缀和 0 先放进去
    seen = {0}
    pre = 0
    for i, x in enumerate(nums):
        pre += x
        if pre in seen:
            return i + 1
        seen.add(pre)
    return -1`,
      idea: ["前缀和相同意味着中间有一段和为 0；第一个重复出现的位置就是最短的零和段结束的位置。", "从空前缀和 0 开始扫，把每个前缀和放进集合；第一次遇到集合里已有的值就返回当前长度。", "O(n)。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和 + 哈希集合"
    }
  ]
};
