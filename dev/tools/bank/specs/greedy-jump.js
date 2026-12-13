/* 喵站 · 题库 spec · 贪心 · 跳跃与覆盖（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。本题型围绕「每一步都选当前最有利」的贪心：
 * 跳跃游戏的各种问法、区间覆盖、最少箭数、活动安排、种花、加油站、分发饼干/糖果、
 * 多次买卖股票。前 3 条 edges 是题面公开样例，notes 与之逐条对应。
 */
module.exports = {
  topic: "贪心",
  problems: [
    /* ------------------------------------------------------------------ 1 */
    {
      id: "gj-min-jumps",
      title: "最少跳跃次数到达末尾",
      difficulty: "中等",
      fn: "min_jumps",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非负整数数组 `nums`，你从下标 `0` 出发，每步可以从下标 `i` 跳到任意不大于 `i + nums[i]` 的下标。保证一定能到达最后一个下标，求到达末尾所需的**最少跳跃次数**。",
      constraints: ["1 <= nums.length <= 400", "0 <= nums[i] <= 100", "保证一定可以从下标 0 跳到最后一个下标"],
      points: ["把「同一跳数能到达的下标」看成一整层，一次跳完这一层再进入下一层。", "不要在每个位置试探所有落点，那会退化成搜索。"],
      notes: ["从 0 跳到 1，再从 1 跳到 4，共 2 次。", "只有一个位置，已经在终点，不需要跳。", "起点就能一步跳到最后一个下标。"],
      gen: function (r, i) {
        const n = i >= 25 ? r.int(300, 400) : r.int(1, 100);
        if (i % 4 === 0) return [r.arr(n, 1, 3)];
        if (i % 4 === 1) return [r.arr(n, 1, 10)];
        if (i % 4 === 2) {
          const v = r.arr(n, 1, 6);
          for (let k = 0; k < n; k += r.int(2, 5)) v[k] = r.int(1, 3);
          return [v];
        }
        const v = [];
        for (let k = 0; k < n; k++) v.push(k % 2 === 0 ? 2 : 1);
        return [v];
      },
      edges: [
        [[2, 3, 1, 1, 4]],
        [[1]],
        [[2, 0, 1]],
        [[1, 1, 1, 1]],
        [[3, 0, 0, 1]],
        [[2, 0, 0, 0]]
      ],
      cpp: `int min_jumps(vector<int>& nums) {
    // 按「跳跃层」推进：curEnd 是当前跳数能到的最远下标，far 是再多跳一次能到的最远下标
    int n = (int)nums.size();
    if (n <= 1) return 0;
    int jumps = 0, curEnd = 0, far = 0;
    for (int i = 0; i < n - 1; i++) {
        far = max(far, i + nums[i]);
        if (i == curEnd) {      // 当前这一层扫完了，必须再跳一次
            jumps++;
            curEnd = far;
            if (curEnd >= n - 1) break;
        }
    }
    return jumps;
}`,
      py: `def min_jumps(nums):
    # 贪心分层：cur_end 是当前跳数能到的最远下标，far 是下一层最远下标
    n = len(nums)
    if n <= 1:
        return 0
    jumps = 0
    cur_end = 0
    far = 0
    for i in range(n - 1):
        far = max(far, i + nums[i])
        if i == cur_end:
            jumps += 1
            cur_end = far
            if cur_end >= n - 1:
                break
    return jumps`,
      idea: ["把每个位置能跳到的范围看成一个区间，贪心地维护「当前跳数能覆盖到的最远下标」。", "当扫描走到当前层末尾时，说明必须再跳一次，于是把最远下标更新成下一层能到的位置。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "分层贪心"
    },

    /* ------------------------------------------------------------------ 2 */
    {
      id: "gj-can-reach-end",
      title: "能否跳到最后一个下标",
      difficulty: "简单",
      fn: "can_reach_end",
      params: [["nums", "int[]"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个非负整数数组 `nums`，从下标 `0` 出发，每步最多能跳 `nums[i]` 格。判断能否到达**最后一个下标**。只有一个位置时视为已经到达。",
      constraints: ["1 <= nums.length <= 400", "0 <= nums[i] <= 100"],
      points: ["只需要维护一个最远可达下标，不需要模拟每一次跳跃。"],
      notes: ["从 0 到 1，再到 4。", "最远只能到下标 3，下标 4 够不到。", "只有一个位置，已经在终点。"],
      gen: function (r, i) {
        const n = i >= 25 ? r.int(300, 400) : r.int(1, 100);
        if (i % 3 === 0) return [r.arr(n, 0, 3)];
        if (i % 3 === 1) return [r.arr(n, 1, 4)];
        return [r.arr(n, 0, 1)];
      },
      edges: [
        [[2, 3, 1, 1, 4]],
        [[3, 2, 1, 0, 4]],
        [[0]],
        [[1, 0, 0]],
        [[5, 0, 0, 0, 0]],
        [[0, 1]]
      ],
      cpp: `bool can_reach_end(vector<int>& nums) {
    // 维护最远可达下标：只要扫描位置还没越过它，就继续往后扩展
    int n = (int)nums.size();
    long long far = 0;
    for (int i = 0; i < n; i++) {
        if (i > far) break;     // 中间断了，后面的位置都到不了
        far = max(far, (long long)i + nums[i]);
    }
    return far >= n - 1;
}`,
      py: `def can_reach_end(nums):
    # 维护最远可达下标，扫描位置越过它就说明中间断了
    n = len(nums)
    far = 0
    for i in range(n):
        if i > far:
            break
        far = max(far, i + nums[i])
    return far >= n - 1`,
      idea: ["设 `far` 为目前能到达的最远下标，初始为 0。", "顺序扫描：若当前位置已经超过 `far`，说明前面断了，直接失败；否则用 `i + nums[i]` 更新 `far`。", "扫完看 `far` 是否至少到末尾。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "维护最远可达"
    },

    /* ------------------------------------------------------------------ 3 */
    {
      id: "gj-farthest-index",
      title: "从起点最远能到的下标",
      difficulty: "中等",
      fn: "farthest_index",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非负整数数组 `nums`，从下标 `0` 出发，每步最多跳 `nums[i]` 格。返回**能够到达的最大下标**（答案不会超过 `nums.length - 1`）。注意中途可能走不动。",
      constraints: ["1 <= nums.length <= 400", "0 <= nums[i] <= 100"],
      notes: ["一路扩展最远可达下标，最终能到末尾 4。", "起点跳跃距离为 0，走不动。", "只能先跳到下标 1，之后无处可去。"],
      gen: function (r, i) {
        const n = i >= 25 ? r.int(300, 400) : r.int(1, 100);
        if (i % 3 === 0) return [r.arr(n, 0, 3)];
        if (i % 3 === 1) return [r.arr(n, 0, 1)];
        return [r.arr(n, 2, 6)];
      },
      edges: [
        [[2, 3, 1, 1, 4]],
        [[0, 3, 1]],
        [[1, 0, 0, 0]],
        [[3, 0, 0, 0, 0]],
        [[0]],
        [[2, 0, 0]]
      ],
      cpp: `int farthest_index(vector<int>& nums) {
    // 从 0 出发不断用「当前位置 + 跳跃距离」扩展最远可达下标，直到扩展不动
    int n = (int)nums.size();
    int far = 0, i = 0;
    while (i <= far && i < n) {
        far = max(far, i + nums[i]);
        i++;
    }
    return min(far, n - 1);
}`,
      py: `def farthest_index(nums):
    # 不断扩展最远可达下标，直到某个位置已经跨不过去
    n = len(nums)
    far = 0
    i = 0
    while i <= far and i < n:
        far = max(far, i + nums[i])
        i += 1
    return min(far, n - 1)`,
      idea: ["把「能到达的最远下标」记作 `far`，并把所有已经可达的位置都当作候选跳板。", "扫描到 `far` 为止，用候选位置继续把 `far` 往右推，直到推不动。", "答案要对 `n - 1` 取小，因为跳过了末尾也没有更多下标。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "扩展可达范围"
    },

    /* ------------------------------------------------------------------ 4 */
    {
      id: "gj-min-jumps-to-target",
      title: "跳到指定下标的最少步数",
      difficulty: "中等",
      fn: "min_jumps_to_target",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定非负整数数组 `nums` 和目标下标 `target`（保证 `0 <= target < nums.length`）。从下标 `0` 出发，每步最多跳 `nums[i]` 格，求到达下标 `target` 的**最少跳跃次数**；若无法到达返回 `-1`。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 100", "0 <= target < nums.length"],
      points: ["当目标是 0 时不需要任何跳跃。", "和跳到末尾的贪心完全一样，只是把「终点」换成 `target`。"],
      notes: ["0 跳到 1，再跳到 4。", "目标就是起点，不需要跳。", "起点跳跃距离是 0，跳不出去。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const target = r.int(0, n - 1);
        if (i % 3 === 0) return [r.arr(n, 0, 3), target];
        if (i % 3 === 1) return [r.arr(n, 0, 6), target];
        return [r.arr(n, 1, 4), target];
      },
      edges: [
        [[2, 3, 1, 1, 4], 4],
        [[2, 3, 1, 1, 4], 0],
        [[0, 1], 1],
        [[1, 1, 1], 2],
        [[4, 0, 0, 0, 0], 3],
        [[1, 0, 1], 2]
      ],
      cpp: `int min_jumps_to_target(vector<int>& nums, int target) {
    if (target <= 0) return 0;
    // 分层贪心：curEnd 是当前跳数能到的最远处，far 是下一层最远处
    int jumps = 0, curEnd = 0, far = 0;
    for (int i = 0; i < target; i++) {
        far = max(far, i + nums[i]);
        if (i == curEnd) {
            if (far <= i) return -1;        // 再也扩不动了
            jumps++;
            curEnd = far;
            if (curEnd >= target) return jumps;
        }
    }
    return -1;
}`,
      py: `def min_jumps_to_target(nums, target):
    if target <= 0:
        return 0
    # 分层贪心，扫到 target 之前为止
    jumps = 0
    cur_end = 0
    far = 0
    for i in range(target):
        far = max(far, i + nums[i])
        if i == cur_end:
            if far <= i:
                return -1
            jumps += 1
            cur_end = far
            if cur_end >= target:
                return jumps
    return -1`,
      idea: ["目标固定为 `target`，所以只需在 `[0, target)` 范围内做跳跃游戏的分层贪心。", "如果某一层扫完后最远距离没有前进，说明被 0 卡住，返回 `-1`。", "一旦最远下标覆盖 `target`，当前的跳跃次数就是答案。"],
      time: "O(target)",
      space: "O(1)",
      methodName: "分层贪心"
    },

    /* ------------------------------------------------------------------ 5 */
    {
      id: "gj-can-reach-with-k-jumps",
      title: "限定跳跃次数能否到达末尾",
      difficulty: "中等",
      fn: "can_reach_with_k_jumps",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定非负整数数组 `nums` 和跳跃次数上限 `k`。从下标 `0` 出发，每步最多跳 `nums[i]` 格，判断能否用**不超过 `k` 次**跳跃到达最后一个下标。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 100", "0 <= k <= 50"],
      points: ["等价于问：最少跳跃次数是否不超过 `k`。"],
      notes: ["2 次跳跃刚好够。", "只跳 1 次到不了末尾。", "一次都不跳到不了终点。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const v = i % 3 === 0 ? r.arr(n, 0, 3) : (i % 3 === 1 ? r.arr(n, 1, 4) : r.arr(n, 0, 2));
        return [v, r.int(0, 20)];
      },
      edges: [
        [[2, 3, 1, 1, 4], 2],
        [[2, 3, 1, 1, 4], 1],
        [[2, 3, 1, 1, 4], 0],
        [[1], 0],
        [[0], 0],
        [[1, 1, 1], 2]
      ],
      cpp: `bool can_reach_with_k_jumps(vector<int>& nums, int k) {
    int n = (int)nums.size();
    if (n <= 1) return true;
    // 先用跳跃游戏的分层贪心求出最少跳跃次数，再和 k 比较
    int jumps = 0, curEnd = 0, far = 0;
    for (int i = 0; i < n - 1; i++) {
        far = max(far, i + nums[i]);
        if (i == curEnd) {
            if (far <= i) return false;     // 卡住了，永远到不了
            jumps++;
            curEnd = far;
            if (curEnd >= n - 1) break;
        }
    }
    if (curEnd < n - 1) return false;
    return jumps <= k;
}`,
      py: `def can_reach_with_k_jumps(nums, k):
    n = len(nums)
    if n <= 1:
        return True
    # 先求最少跳跃次数，再看是否不超过 k
    jumps = 0
    cur_end = 0
    far = 0
    for i in range(n - 1):
        far = max(far, i + nums[i])
        if i == cur_end:
            if far <= i:
                return False
            jumps += 1
            cur_end = far
            if cur_end >= n - 1:
                break
    if cur_end < n - 1:
        return False
    return jumps <= k`,
      idea: ["「至多 k 次能到」当且仅当「最少跳跃次数 <= k」。", "用分层贪心求出最少跳跃次数，同时处理根本到不了的情况。", "只有单个位置时 0 次就够，任何 `k` 都成立。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "最少次数判定"
    },

    /* ------------------------------------------------------------------ 6 */
    {
      id: "gj-farthest-with-k-jumps",
      title: "限定跳跃次数内的最远下标",
      difficulty: "中等",
      fn: "farthest_with_k_jumps",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定非负整数数组 `nums` 和跳跃次数上限 `k`。从下标 `0` 出发，每步最多跳 `nums[i]` 格，返回**至多跳 `k` 步**能到达的最大下标（不会超过 `nums.length - 1`）。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 100", "0 <= k <= 50"],
      notes: ["一步最多跳到下标 2。", "不跳就只能停在起点。", "两步可以一直跳到末尾 4。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const v = i % 3 === 0 ? r.arr(n, 0, 3) : (i % 3 === 1 ? r.arr(n, 1, 5) : r.arr(n, 0, 1));
        return [v, r.int(0, 30)];
      },
      edges: [
        [[2, 3, 1, 1, 4], 1],
        [[2, 3, 1, 1, 4], 0],
        [[2, 3, 1, 1, 4], 2],
        [[0, 5], 10],
        [[1], 0],
        [[1, 0, 0, 0], 1]
      ],
      cpp: `int farthest_with_k_jumps(vector<int>& nums, int k) {
    // reach 表示「用至多 step 步」能到的最远下标；每多一步就在这个区间里再扩一次
    int n = (int)nums.size();
    int reach = 0;
    for (int step = 0; step < k; step++) {
        int next = reach;
        for (int i = 0; i <= reach && i < n; i++) next = max(next, i + nums[i]);
        if (next == reach) break;       // 已经扩不动了
        reach = next;
        if (reach >= n - 1) break;
    }
    return min(reach, n - 1);
}`,
      py: `def farthest_with_k_jumps(nums, k):
    # reach 是用至多 step 步能到的最远下标，每一步都把区间再扩一次
    n = len(nums)
    reach = 0
    for step in range(k):
        nxt = reach
        i = 0
        while i <= reach and i < n:
            nxt = max(nxt, i + nums[i])
            i += 1
        if nxt == reach:
            break
        reach = nxt
        if reach >= n - 1:
            break
    return min(reach, n - 1)`,
      idea: ["第 0 步只能停在 0，之后每多允许跳一步，就从「当前可达区间」里的所有位置再向外扩一次。", "扩展后的新右端点就是下一条答案；若某轮没有扩大，后面也不会再扩大，直接结束。", "最后答案对 `n - 1` 取小。"],
      time: "O(k * n)",
      space: "O(1)",
      methodName: "逐层扩展"
    },

    /* ------------------------------------------------------------------ 7 */
    {
      id: "gj-jump-set-min-steps",
      title: "用固定步长跳到目标距离",
      difficulty: "简单",
      fn: "min_steps_with_jump_set",
      params: [["jumps", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个正整数数组 `jumps`，表示你可以选择的跳跃长度（可以重复使用）。每一步可以选任意一个长度往前跳，求跳到**至少 `target`** 距离所需的最少步数。`target = 0` 时答案是 0。",
      constraints: ["1 <= jumps.length <= 20", "1 <= jumps[i] <= 100", "0 <= target <= 10000"],
      points: ["每一步都用最大的步长最划算，其它长度不会让步数更少。"],
      notes: ["选 3 再选 3，总距离 6，已经越过目标 5。", "目标距离是 0，一步都不用走。", "一次跳 5 格正好到达。"],
      gen: function (r, i) {
        const m = r.int(1, 20);
        return [r.arr(m, 1, 25), r.int(0, 400)];
      },
      edges: [
        [[2, 3], 5],
        [[1], 0],
        [[5], 5],
        [[1, 2, 100], 250],
        [[7, 7, 7], 1],
        [[3, 9], 17]
      ],
      cpp: `int min_steps_with_jump_set(vector<int>& jumps, int target) {
    if (target <= 0) return 0;
    // 步长越大越不容易多走，所以每步都直接用最大的步长
    int best = 0;
    for (int j : jumps) best = max(best, j);
    return (target + best - 1) / best;   // 向上取整
}`,
      py: `def min_steps_with_jump_set(jumps, target):
    if target <= 0:
        return 0
    # 每步都取最大步长，剩余距离向上取整就是步数
    best = max(jumps)
    return (target + best - 1) // best`,
      idea: ["在只能用允许步长的前提下，步长越大，达到同样距离需要的步数一定不会更多。", "所以答案就是把目标距离除以最大步长后向上取整。"],
      time: "O(m)",
      space: "O(1)",
      methodName: "取最大步长"
    },

    /* ------------------------------------------------------------------ 8 */
    {
      id: "gj-min-intervals-cover",
      title: "最少几个区间覆盖整条线段",
      difficulty: "中等",
      fn: "min_intervals_cover",
      params: [["intervals", "int[][]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定若干闭区间 `intervals`（每个区间是 `[l, r]`，`0 <= l <= r`）和目标点 `target`。选出**最少**个区间，使它们首尾相接覆盖整个 `[0, target]`（端点重复覆盖可以）。若无法覆盖返回 `-1`。",
      constraints: ["1 <= intervals.length <= 40", "0 <= l <= r <= 10000", "1 <= target <= 10000"],
      points: ["先按左端点排序，每次在「左端点不超过当前已覆盖位置」的区间里挑右端点最远的那个。"],
      notes: ["`[0,2]` 和 `[2,4]` 两段接起来盖住 `[0,4]`。", "一个区间就盖住了整条线段。", "1 和 2 之间断了，接不上。"],
      gen: function (r, i) {
        const target = r.int(1, 60);
        const m = r.int(1, 12);
        const intervals = [];
        for (let k = 0; k < m; k++) {
          const l = r.int(0, target);
          intervals.push([l, l + r.int(0, 15)]);
        }
        return [intervals, target];
      },
      edges: [
        [[[0, 2], [1, 3], [2, 4]], 4],
        [[[0, 5]], 3],
        [[[0, 1], [2, 3]], 3],
        [[[0, 0], [0, 1]], 1],
        [[[1, 5], [0, 2]], 2],
        [[[0, 1], [1, 1]], 2]
      ],
      cpp: `int min_intervals_cover(vector<vector<int>>& intervals, int target) {
    // 按左端点排序，贪心：每次在能接上的区间里选右端点最远的
    vector<vector<int>> iv = intervals;
    sort(iv.begin(), iv.end(), [](vector<int>& a, vector<int>& b) { return a[0] < b[0]; });
    int m = (int)iv.size(), i = 0, count = 0, cur = 0;
    while (cur < target) {
        int far = -1;
        while (i < m && iv[i][0] <= cur) {   // 左端点能接上当前位置
            far = max(far, iv[i][1]);
            i++;
        }
        if (far <= cur) return -1;           // 没有区间能让覆盖范围继续往右
        count++;
        cur = far;
    }
    return count;
}`,
      py: `def min_intervals_cover(intervals, target):
    # 按左端点排序；每次挑「能接上当前覆盖终点」里右端点最远的区间
    iv = sorted(intervals, key=lambda x: x[0])
    m = len(iv)
    i = 0
    count = 0
    cur = 0
    while cur < target:
        far = -1
        while i < m and iv[i][0] <= cur:
            far = max(far, iv[i][1])
            i += 1
        if far <= cur:
            return -1
        count += 1
        cur = far
    return count`,
      idea: ["把区间按左端点排序，已经覆盖到 `cur`，接下来只能选左端点 `<= cur` 的区间。", "这些候选里右端点越远越好，于是贪心选最远的，把它记成新的 `cur` 并计数。", "如果一轮下来右端点没有前进，说明中间有缺口，返回 `-1`。"],
      time: "O(m log m)",
      space: "O(m)",
      methodName: "区间贪心"
    },

    /* ------------------------------------------------------------------ 9 */
    {
      id: "gj-can-cover-line",
      title: "区间能否盖满整条线段",
      difficulty: "简单",
      fn: "can_cover_line",
      params: [["intervals", "int[][]"], ["target", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定若干闭区间 `intervals` 和目标点 `target`，判断能否用其中一些区间首尾相接，把 `[0, target]` 上的每个点都覆盖住。",
      constraints: ["1 <= intervals.length <= 30", "0 <= l <= r <= 10000", "1 <= target <= 10000"],
      notes: ["两段首尾相接，正好盖住 `[0,4]`。", "中间 1 到 3 有缺口，盖不住。", "一个长区间就够。"],
      gen: function (r, i) {
        const target = r.int(1, 50);
        const m = r.int(1, 10);
        const intervals = [];
        for (let k = 0; k < m; k++) {
          const l = r.int(0, target);
          intervals.push([l, l + r.int(0, 12)]);
        }
        return [intervals, target];
      },
      edges: [
        [[[0, 2], [2, 4]], 4],
        [[[0, 1], [3, 4]], 4],
        [[[0, 4]], 2],
        [[[1, 2]], 2],
        [[[0, 0]], 1],
        [[[0, 1], [1, 3], [2, 5]], 5]
      ],
      cpp: `bool can_cover_line(vector<vector<int>>& intervals, int target) {
    // 和「最少区间覆盖」同一套贪心，只是不数个数，只看最终能否盖到 target
    vector<vector<int>> iv = intervals;
    sort(iv.begin(), iv.end(), [](vector<int>& a, vector<int>& b) { return a[0] < b[0]; });
    int m = (int)iv.size(), i = 0, cur = 0;
    while (cur < target) {
        int far = -1;
        while (i < m && iv[i][0] <= cur) {
            far = max(far, iv[i][1]);
            i++;
        }
        if (far <= cur) return false;
        cur = far;
    }
    return true;
}`,
      py: `def can_cover_line(intervals, target):
    # 贪心推进覆盖右端点，推不动了就是有缺口
    iv = sorted(intervals, key=lambda x: x[0])
    m = len(iv)
    i = 0
    cur = 0
    while cur < target:
        far = -1
        while i < m and iv[i][0] <= cur:
            far = max(far, iv[i][1])
            i += 1
        if far <= cur:
            return False
        cur = far
    return True`,
      idea: ["按左端点排序，维护当前已经连续覆盖到的位置 `cur`。", "每轮从所有能接上 `cur` 的区间里取右端点最远的一个，把 `cur` 推过去。", "当 `cur` 到达 `target` 时成功；某轮推不动则失败。"],
      time: "O(m log m)",
      space: "O(m)",
      methodName: "区间贪心"
    },

    /* ------------------------------------------------------------------ 10 */
    {
      id: "gj-farthest-covered",
      title: "从零开始连续覆盖的最远点",
      difficulty: "中等",
      fn: "farthest_covered",
      params: [["intervals", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定若干闭区间 `intervals`。从坐标 `0` 开始向右看，所有以 `0` 为起点的连续覆盖段中，返回**能被连续覆盖到的最远坐标**。如果没有区间包含 `0`，返回 `0`。",
      constraints: ["1 <= intervals.length <= 40", "0 <= l <= r <= 10000"],
      points: ["注意区间即使很多，只要中间有任何一个缺口，覆盖就到缺口前为止。"],
      notes: ["从 0 一路接到 7。", "没有区间从 0 开始，只能覆盖到 0。", "覆盖到 3 后断在 4。"],
      gen: function (r, i) {
        const m = r.int(1, 15);
        const intervals = [];
        for (let k = 0; k < m; k++) {
          const l = r.int(0, 60);
          intervals.push([l, l + r.int(0, 10)]);
        }
        return [intervals];
      },
      edges: [
        [[[0, 2], [2, 5], [4, 7]]],
        [[[2, 5]]],
        [[[0, 1], [1, 3], [5, 9]]],
        [[[0, 0]]],
        [[[0, 3], [3, 3], [4, 10]]],
        [[[1, 9], [0, 1]]]
      ],
      cpp: `int farthest_covered(vector<vector<int>>& intervals) {
    // 按左端点排序，维护连续覆盖到的位置 cur，每轮尽量往右扩
    vector<vector<int>> iv = intervals;
    sort(iv.begin(), iv.end(), [](vector<int>& a, vector<int>& b) { return a[0] < b[0]; });
    int m = (int)iv.size(), i = 0, cur = 0;
    while (true) {
        int best = cur;
        while (i < m && iv[i][0] <= cur) {
            best = max(best, iv[i][1]);
            i++;
        }
        if (best <= cur) break;     // 扩不动了，说明出现了缺口
        cur = best;
    }
    return cur;
}`,
      py: `def farthest_covered(intervals):
    # 按左端点排序，把连续覆盖的右端尽量往右推
    iv = sorted(intervals, key=lambda x: x[0])
    m = len(iv)
    i = 0
    cur = 0
    while True:
        best = cur
        while i < m and iv[i][0] <= cur:
            best = max(best, iv[i][1])
            i += 1
        if best <= cur:
            break
        cur = best
    return cur`,
      idea: ["把区间按左端点排序，已经连续覆盖到 `cur`（初始 0）。", "凡是左端点不超过 `cur` 的区间都能接上，从中取最远的右端点来扩展。", "如果一轮扫描后右端点没变，说明接下来有缺口，返回当前的 `cur`。"],
      time: "O(m log m)",
      space: "O(m)",
      methodName: "连续覆盖"
    },

    /* ------------------------------------------------------------------ 11 */
    {
      id: "gj-min-arrows",
      title: "引爆所有气球的最少箭数",
      difficulty: "中等",
      fn: "min_arrows",
      params: [["points", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "二维平面上一排气球，每个气球占据一段水平区间 `points[i] = [start, end]`。一支箭可以垂直射在某个坐标 `x` 上，所有满足 `start <= x <= end` 的气球都会被引爆。求引爆所有气球的**最少箭数**。",
      constraints: ["1 <= points.length <= 40", "0 <= start <= end <= 10000"],
      points: ["按右端点排序；每支箭都射在「当前还没破的气球」的右端点上最划算。"],
      notes: ["第一支箭射在 6 破掉前两个，第二支射在 12 破掉后两个。", "两个气球不重叠，要两支箭。", "一支箭就能扎破。"],
      gen: function (r, i) {
        const m = r.int(1, 25);
        const points = [];
        for (let k = 0; k < m; k++) {
          const s = r.int(0, 40);
          points.push([s, s + r.int(0, 8)]);
        }
        return [points];
      },
      edges: [
        [[[10, 16], [2, 8], [1, 6], [7, 12]]],
        [[[1, 2], [3, 4]]],
        [[[1, 10]]],
        [[[0, 0], [0, 0]]],
        [[[1, 2], [2, 3], [3, 4]]],
        [[[0, 5], [1, 2], [2, 3]]]
      ],
      cpp: `int min_arrows(vector<vector<int>>& points) {
    // 按右端点排序：每次把箭射在当前未破气球的右端点上，能同时照顾到最多后续气球
    vector<vector<int>> p = points;
    sort(p.begin(), p.end(), [](vector<int>& a, vector<int>& b) { return a[1] < b[1]; });
    int arrows = 0, last = -1;      // last 是上一支箭的位置
    for (auto& q : p) {
        if (q[0] > last) {          // 这个气球的左端点已经越过上一支箭，必须再射一支
            arrows++;
            last = q[1];
        }
    }
    return arrows;
}`,
      py: `def min_arrows(points):
    # 按右端点排序，箭总是射在当前未破气球的右端点上
    p = sorted(points, key=lambda x: x[1])
    arrows = 0
    last = -1
    for s, e in p:
        if s > last:
            arrows += 1
            last = e
    return arrows`,
      idea: ["一支箭射得越靠右，越可能顺带覆盖后面右端点更靠右的气球，但会漏掉左边更早结束的。", "所以按右端点升序处理：只要当前气球的左端点超过上一支箭的位置，就补射一支到它的右端点。", "后面被这支箭覆盖到的气球就直接跳过。"],
      time: "O(m log m)",
      space: "O(m)",
      methodName: "按右端点贪心"
    },

    /* ------------------------------------------------------------------ 12 */
    {
      id: "gj-max-activities",
      title: "最多能参加几场不重叠活动",
      difficulty: "简单",
      fn: "max_activities",
      params: [["intervals", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定若干场活动的时间段 `intervals[i] = [start, end]`。同一时间只能参加一场，规定后一场的开始时间**不早于**前一场的结束时间。求最多能参加多少场活动。",
      constraints: ["1 <= intervals.length <= 40", "0 <= start <= end <= 10000"],
      notes: ["选 `[1,3]` 和 `[3,5]` 两场。", "三场首尾相接，都能参加。", "只有一场活动。"],
      gen: function (r, i) {
        const m = r.int(1, 25);
        const intervals = [];
        for (let k = 0; k < m; k++) {
          const s = r.int(0, 40);
          intervals.push([s, s + r.int(1, 8)]);
        }
        return [intervals];
      },
      edges: [
        [[[1, 3], [3, 5], [2, 4]]],
        [[[1, 2], [2, 3], [3, 4]]],
        [[[1, 5]]],
        [[[1, 4], [2, 3]]],
        [[[0, 0], [0, 0]]],
        [[[5, 9], [0, 2], [3, 4]]]
      ],
      cpp: `int max_activities(vector<vector<int>>& intervals) {
    // 结束越早，后面能安排的越多，所以按结束时间排序再依次挑选
    vector<vector<int>> iv = intervals;
    sort(iv.begin(), iv.end(), [](vector<int>& a, vector<int>& b) { return a[1] < b[1]; });
    int count = 0, lastEnd = -1;
    for (auto& x : iv) {
        if (x[0] >= lastEnd) {
            count++;
            lastEnd = x[1];
        }
    }
    return count;
}`,
      py: `def max_activities(intervals):
    # 按结束时间排序，能接上就选
    iv = sorted(intervals, key=lambda x: x[1])
    count = 0
    last_end = -1
    for s, e in iv:
        if s >= last_end:
            count += 1
            last_end = e
    return count`,
      idea: ["活动越早结束，给后面留出的时间越多，因此按结束时间从早到晚考虑。", "如果当前活动的开始时间不早于上一场结束时间，就参加它并更新结束时间。", "这是经典的区间调度贪心，能取到最优。"],
      time: "O(m log m)",
      space: "O(m)",
      methodName: "按结束时间贪心"
    },

    /* ------------------------------------------------------------------ 13 */
    {
      id: "gj-max-plant",
      title: "花坛里最多还能种几朵花",
      difficulty: "简单",
      fn: "max_plant",
      params: [["flowerbed", "int[]"], ["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含 `0` 和 `1` 的数组 `flowerbed`：`1` 表示这一格已经有花，`0` 表示空格。花不能种在相邻的两格里。求最多还能再种几朵花（最多不超过 `n` 朵）。",
      constraints: ["1 <= flowerbed.length <= 60", "0 <= n <= 30", "flowerbed[i] 是 0 或 1，且初始状态没有相邻的 1"],
      notes: ["两侧都有花，只能在中间那格种。", "三格空位可以种下两朵。", "想种两朵，但只有中间一格可用。"],
      gen: function (r, i) {
        const m = r.int(1, 50);
        const f = [];
        for (let k = 0; k < m; k++) f.push(r.next() < 0.3 ? 1 : 0);
        /* 清掉相邻的 1，保证输入合法 */
        for (let k = 1; k < m; k++) if (f[k] === 1 && f[k - 1] === 1) f[k] = 0;
        return [f, r.int(0, 20)];
      },
      edges: [
        [[1, 0, 0, 0, 1], 1],
        [[0, 0, 0], 2],
        [[1, 0, 0, 0, 1], 2],
        [[0], 1],
        [[1], 3],
        [[0, 0, 1, 0, 0], 2]
      ],
      cpp: `int max_plant(vector<int>& flowerbed, int n) {
    // 从左往右扫，当前格和左右两格都空就立刻种下，种得越靠左对后面越没坏处
    vector<int> f = flowerbed;
    int m = (int)f.size(), cnt = 0;
    for (int i = 0; i < m && cnt < n; i++) {
        if (f[i] == 1) continue;
        bool leftOk = (i == 0 || f[i - 1] == 0);
        bool rightOk = (i == m - 1 || f[i + 1] == 0);
        if (leftOk && rightOk) {
            f[i] = 1;
            cnt++;
        }
    }
    return cnt;
}`,
      py: `def max_plant(flowerbed, n):
    # 从左往右扫，当前格和左右都空就种
    f = list(flowerbed)
    m = len(f)
    cnt = 0
    for i in range(m):
        if cnt >= n:
            break
        if f[i] == 1:
            continue
        left_ok = (i == 0 or f[i - 1] == 0)
        right_ok = (i == m - 1 or f[i + 1] == 0)
        if left_ok and right_ok:
            f[i] = 1
            cnt += 1
    return cnt`,
      idea: ["从左往右贪心：只要当前格子和左右邻居都是空的，就在这里种。", "种在越靠左的位置，占用的可选空间越少，不会比其它方案差。", "种到 `n` 朵或者扫完数组就结束。"],
      time: "O(m)",
      space: "O(m)",
      methodName: "从左往右贪心"
    },

    /* ------------------------------------------------------------------ 14 */
    {
      id: "gj-gas-start",
      title: "能绕行一周的起点加油站",
      difficulty: "中等",
      fn: "gas_start",
      params: [["gas", "int[]"], ["cost", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "环形路上有 `n` 个加油站，第 `i` 站能加 `gas[i]` 升油，从第 `i` 站到第 `i+1` 站要消耗 `cost[i]` 升油（最后一站回到第 0 站）。油箱初始为空。返回能绕行一整圈出发的**最小起点下标**；若不存在返回 `-1`。",
      constraints: ["1 <= gas.length == cost.length <= 100", "0 <= gas[i], cost[i] <= 10000"],
      points: ["先看总油量是否够一圈；再看哪个起点之后油箱不再出现负数。"],
      notes: ["从下标 3 出发刚好能绕完一圈。", "总油量不够，怎么出发都不行。", "唯一站点也能绕一圈。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 3 === 0) return [r.arr(n, 0, 10), r.arr(n, 0, 10)];
        if (i % 3 === 1) return [r.arr(n, 1, 10), r.arr(n, 1, 10)];
        const gas = r.arr(n, 1, 8);
        const cost = gas.slice();
        for (let k = 0; k < n; k++) cost[k] = Math.max(0, gas[k] + r.int(-2, 2));
        return [gas, cost];
      },
      edges: [
        [[1, 2, 3, 4, 5], [3, 4, 5, 1, 2]],
        [[2, 3, 4], [3, 4, 3]],
        [[5], [4]],
        [[1, 1], [1, 2]],
        [[2, 2, 2], [1, 1, 1]],
        [[0, 0], [0, 0]]
      ],
      cpp: `int gas_start(vector<int>& gas, vector<int>& cost) {
    // 一路累加净油量：一旦油箱变负，说明从当前起点到 i 都不能作为起点，把起点挪到 i+1
    long long total = 0, tank = 0;
    int start = 0, n = (int)gas.size();
    for (int i = 0; i < n; i++) {
        total += (long long)gas[i] - cost[i];
        tank += (long long)gas[i] - cost[i];
        if (tank < 0) {
            start = i + 1;
            tank = 0;
        }
    }
    return total < 0 ? -1 : start;
}`,
      py: `def gas_start(gas, cost):
    # 一路累加净油量，油箱变负时把起点挪到下一站；最后用总净油量判断有没有解
    total = 0
    tank = 0
    start = 0
    for i in range(len(gas)):
        d = gas[i] - cost[i]
        total += d
        tank += d
        if tank < 0:
            start = i + 1
            tank = 0
    return -1 if total < 0 else start`,
      idea: ["先算总净油量：如果总油量小于总消耗，一定绕不完，直接 `-1`。", "否则从 0 开始累加净油量，一旦油箱为负，说明这段路里任何一站出发都撑不过去，就把起点设为下一站。", "总净油量不为负时，最后的起点就是答案。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },

    /* ------------------------------------------------------------------ 15 */
    {
      id: "gj-gas-balance",
      title: "加油站总油量与总消耗之差",
      difficulty: "简单",
      fn: "gas_balance",
      params: [["gas", "int[]"], ["cost", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "环形路上第 `i` 个加油站可加油 `gas[i]`，从该站到下一站要消耗 `cost[i]`。返回**总油量减去总消耗**的差值（可能为负数）。",
      constraints: ["1 <= gas.length == cost.length <= 100", "0 <= gas[i], cost[i] <= 10^9"],
      points: ["差值可能超过 32 位整数范围，C++ 请用 `long long`。"],
      notes: ["总油量是 6，总消耗也是 6，差为 0。", "5 - 3 = 2。", "差值接近 10^9，注意用大整数。"],
      gen: function (r, i) {
        if (i % 3 === 0) {
          const n = r.int(1, 100);
          return [r.arr(n, 0, 1000), r.arr(n, 0, 1000)];
        }
        if (i % 3 === 1) {
          /* 大数值用例不需要很长，控制数据体积 */
          const n = r.int(1, 25);
          return [r.arr(n, 0, 1000000000), r.arr(n, 0, 1000000000)];
        }
        const n = r.int(1, 100);
        return [r.arr(n, 1, 10), r.arr(n, 1, 10)];
      },
      edges: [
        [[1, 2, 3], [2, 2, 2]],
        [[5], [3]],
        [[1000000000], [1]],
        [[0], [0]],
        [[1000000000, 1000000000], [0, 0]],
        [[1], [1000000000]]
      ],
      cpp: `long long gas_balance(vector<int>& gas, vector<int>& cost) {
    // 分别累加总油量和总消耗，最后相减；累加用 long long 防止溢出
    long long totalGas = 0, totalCost = 0;
    for (int x : gas) totalGas += x;
    for (int x : cost) totalCost += x;
    return totalGas - totalCost;
}`,
      py: `def gas_balance(gas, cost):
    # 两个总和相减，Python 整数不会溢出
    return sum(gas) - sum(cost)`,
      idea: ["把两边的总量分别求出来，相减就是净油量。", "因为是判断可行性，总净油量小于 0 就说明绕行一周不可能。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "总量相减"
    },

    /* ------------------------------------------------------------------ 16 */
    {
      id: "gj-min-refuel",
      title: "到终点最少加几次油",
      difficulty: "困难",
      fn: "min_refuel",
      params: [["stations", "int[][]"], ["start_fuel", "int"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "一辆车要从坐标 `0` 开到 `target`，初始有 `start_fuel` 升油，每走 1 单位距离耗 1 升。途中有若干加油站 `stations[i] = [位置, 油量]`，油箱容量无限。求到达终点的**最少加油次数**；若到不了返回 `-1`。",
      constraints: ["0 <= stations.length <= 30", "0 <= 位置 <= 10000", "1 <= 油量 <= 1000", "1 <= start_fuel <= 1000", "1 <= target <= 10000"],
      points: ["不要一经过加油站就加：先往前开，等油真的不够了，再回头从「已经路过但没加油」的站里挑油量最大的那一个。"],
      notes: ["先在位置 10 加 60，再在位置 60 加 40，一共 2 次。", "初始油量已经够到 40。", "在位置 50 加一次油就够到 60。"],
      gen: function (r, i) {
        const m = r.int(0, 20);
        const stations = [];
        for (let k = 0; k < m; k++) stations.push([r.int(1, 90), r.int(1, 20)]);
        return [stations, r.int(5, 50), r.int(100, 200)];
      },
      edges: [
        [[[10, 60], [20, 30], [30, 30], [60, 40]], 10, 100],
        [[[50, 50]], 10, 40],
        [[[50, 50]], 10, 60],
        [[[50, 10]], 10, 200],
        [[], 100, 100],
        [[], 5, 100]
      ],
      cpp: `int min_refuel(vector<vector<int>>& stations, int start_fuel, int target) {
    // 贪心：油能开到的加油站都先「记账」，等开不动时再从中挑油量最大的加一次
    int m = (int)stations.size();
    vector<int> used(m, 0);
    long long reach = start_fuel;   // 当前总共能跑到的距离
    int stops = 0;
    while (reach < target) {
        int best = -1, bestIdx = -1;
        for (int i = 0; i < m; i++) {
            if (used[i]) continue;
            if ((long long)stations[i][0] > reach) continue;   // 还没路过
            if (stations[i][1] > best) {
                best = stations[i][1];
                bestIdx = i;
            }
        }
        if (bestIdx < 0) return -1;     // 路过的站都用完了还是到不了
        used[bestIdx] = 1;
        reach += best;
        stops++;
    }
    return stops;
}`,
      py: `def min_refuel(stations, start_fuel, target):
    # 能路过的站先都记下来，开不动时挑油量最大的加
    m = len(stations)
    used = [False] * m
    reach = start_fuel
    stops = 0
    while reach < target:
        best = -1
        best_idx = -1
        for i in range(m):
            if used[i]:
                continue
            if stations[i][0] > reach:
                continue
            if stations[i][1] > best:
                best = stations[i][1]
                best_idx = i
        if best_idx < 0:
            return -1
        used[best_idx] = True
        reach += best
        stops += 1
    return stops`,
      idea: ["油箱无限大，所以「总油量」决定能开多远；路过的加油站随时可以回去加，只是每加一次算一次停靠。", "维护已经能到达的距离 `reach`，把所有位置不超过 `reach` 且没加过的站当作候选。", "当 `reach` 还不到目标时，从候选里挑油量最大的一站加油，计数加一并继续。"],
      time: "O(m^2)",
      space: "O(m)",
      methodName: "回看最大的油量"
    },

    /* ------------------------------------------------------------------ 17 */
    {
      id: "gj-cover-points-min",
      title: "用最少区间覆盖所有点",
      difficulty: "中等",
      fn: "cover_points_min",
      params: [["points", "int[]"], ["intervals", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定点集 `points`（已按升序排列、互不相同）和若干闭区间 `intervals`。选出最少的区间，使每个点都至少落在其中一个区间内。返回最少区间数；有点无法被覆盖时返回 `-1`。",
      constraints: ["1 <= points.length <= 20", "1 <= intervals.length <= 30", "0 <= points[i], l, r <= 10000", "points 严格递增"],
      points: ["从左到右处理点：对第一个还没被覆盖的点，选一个包含它且右端点最远的区间。"],
      notes: ["`[1,3]` 一个区间就覆盖了 1、2、3。", "两个区间分别覆盖两段点。", "没有区间包含点 10。"],
      gen: function (r, i) {
        const np = r.int(1, 15);
        const points = [];
        let cur = r.int(0, 5);
        for (let k = 0; k < np; k++) {
          points.push(cur);
          cur += r.int(1, 8);
        }
        const m = r.int(1, 15);
        const intervals = [];
        for (let k = 0; k < m; k++) {
          const l = r.int(0, 60);
          intervals.push([l, l + r.int(0, 20)]);
        }
        return [points, intervals];
      },
      edges: [
        [[1, 2, 3], [[1, 3], [2, 4]]],
        [[1, 3, 5], [[1, 3], [3, 5]]],
        [[10], [[0, 5]]],
        [[0, 4], [[0, 2], [1, 5]]],
        [[2], [[2, 2]]],
        [[0, 1, 2], [[0, 0], [1, 1], [2, 2]]]
      ],
      cpp: `int cover_points_min(vector<int>& points, vector<vector<int>>& intervals) {
    // 按左端点排序；从左往右扫点，对第一个未覆盖点选「包含它且右端最远」的区间
    vector<vector<int>> iv = intervals;
    sort(iv.begin(), iv.end(), [](vector<int>& a, vector<int>& b) { return a[0] < b[0]; });
    int m = (int)iv.size(), np = (int)points.size();
    int i = 0, k = 0, count = 0;
    while (k < np) {
        int p = points[k], far = -1;
        while (i < m && iv[i][0] <= p) {    // 左端点不超过当前点，才有可能盖住它
            if (iv[i][1] >= p) far = max(far, iv[i][1]);
            i++;
        }
        if (far < p) return -1;             // 没有区间能盖住这个点
        count++;
        while (k < np && points[k] <= far) k++;   // 右端点以内的点一次全盖掉
    }
    return count;
}`,
      py: `def cover_points_min(points, intervals):
    # 按左端点排序，对第一个未覆盖点挑右端点最远的区间
    iv = sorted(intervals, key=lambda x: x[0])
    m = len(iv)
    np = len(points)
    i = 0
    k = 0
    count = 0
    while k < np:
        p = points[k]
        far = -1
        while i < m and iv[i][0] <= p:
            if iv[i][1] >= p:
                far = max(far, iv[i][1])
            i += 1
        if far < p:
            return -1
        count += 1
        while k < np and points[k] <= far:
            k += 1
    return count`,
      idea: ["点已排序，区间按左端点排序。每轮找到最左边还没被覆盖的点 `p`。", "在所有左端点不超过 `p` 的区间里，挑一个能盖住 `p` 且右端点最远的，这样能一次性覆盖尽量多的后续点。", "如果有区间连 `p` 都盖不住，说明这个点无法覆盖，返回 `-1`。"],
      time: "O((m + n) log m)",
      space: "O(m)",
      methodName: "按点贪心"
    },

    /* ------------------------------------------------------------------ 18 */
    {
      id: "gj-valid-start-count",
      title: "能完成一圈的起点个数",
      difficulty: "中等",
      fn: "valid_start_count",
      params: [["gas", "int[]"], ["cost", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "环形路上第 `i` 站可加油 `gas[i]`，从第 `i` 站到下一站消耗 `cost[i]`。油箱初始为空。返回有多少个起点下标，从该站出发能够**完整绕行一圈**（途中油箱不能为负）。",
      constraints: ["1 <= gas.length == cost.length <= 80", "0 <= gas[i], cost[i] <= 10000"],
      notes: ["所有起点里只有下标 3 能绕完一圈。", "唯一站点能绕完一圈。", "哪个起点都会中途断油。"],
      gen: function (r, i) {
        const n = r.int(1, 80);
        if (i % 3 === 0) return [r.arr(n, 0, 8), r.arr(n, 0, 8)];
        if (i % 3 === 1) {
          const gas = r.arr(n, 1, 6);
          const cost = gas.slice();
          for (let k = 0; k < n; k++) cost[k] = Math.max(0, gas[k] + r.int(-1, 1));
          return [gas, cost];
        }
        return [r.arr(n, 2, 6), r.arr(n, 1, 3)];
      },
      edges: [
        [[1, 2, 3, 4, 5], [3, 4, 5, 1, 2]],
        [[5], [5]],
        [[1, 1], [2, 1]],
        [[2, 2], [1, 1]],
        [[0], [1]],
        [[3, 1, 1], [1, 1, 1]]
      ],
      cpp: `int valid_start_count(vector<int>& gas, vector<int>& cost) {
    // 直接枚举每个起点，模拟绕一圈，中途油箱为负就淘汰
    int n = (int)gas.size(), count = 0;
    for (int s = 0; s < n; s++) {
        long long tank = 0;
        bool ok = true;
        for (int step = 0; step < n; step++) {
            int j = (s + step) % n;
            tank += (long long)gas[j] - cost[j];
            if (tank < 0) {
                ok = false;
                break;
            }
        }
        if (ok) count++;
    }
    return count;
}`,
      py: `def valid_start_count(gas, cost):
    # 枚举每个起点模拟绕一圈
    n = len(gas)
    count = 0
    for s in range(n):
        tank = 0
        ok = True
        for step in range(n):
            j = (s + step) % n
            tank += gas[j] - cost[j]
            if tank < 0:
                ok = False
                break
        if ok:
            count += 1
    return count`,
      idea: ["数据规模不大（`n <= 80`），直接对每个起点模拟一圈即可。", "模拟时油箱一旦为负立刻放弃这个起点。", "遍历完所有起点的合法情况就得到个数。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举模拟"
    },

    /* ------------------------------------------------------------------ 19 */
    {
      id: "gj-count-good-starts",
      title: "从多少个下标出发能到末尾",
      difficulty: "困难",
      fn: "count_good_starts",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定非负整数数组 `nums`。对每个下标 `i`，判断从 `i` 出发、每步最多跳 `nums[i]` 格，能否到达最后一个下标。返回**满足条件的下标个数**（最后一个下标自己总是满足）。",
      constraints: ["1 <= nums.length <= 200", "0 <= nums[i] <= 100"],
      points: ["按「从右往左」想：能到达终点的那一段下标一定是连续的一个后缀吗？"],
      notes: ["每个下标出发都能到达末尾。", "只有最后一个下标（它本身就是终点）满足。", "只有下标 3 和 4 能到末尾，共 2 个。"],
      gen: function (r, i) {
        const n = i >= 25 ? r.int(150, 200) : r.int(1, 100);
        if (i % 3 === 0) return [r.arr(n, 0, 3)];
        if (i % 3 === 1) return [r.arr(n, 0, 1)];
        return [r.arr(n, 1, 4)];
      },
      edges: [
        [[2, 3, 1, 1, 4]],
        [[3, 2, 1, 0, 4]],
        [[2, 0, 0, 1, 1]],
        [[0]],
        [[0, 0, 0]],
        [[1, 1, 1, 1]]
      ],
      cpp: `int count_good_starts(vector<int>& nums) {
    // 对每个起点单独扩展最远可达下标，看能否到达最后一个下标
    int n = (int)nums.size(), cnt = 0;
    for (int s = 0; s < n; s++) {
        int far = s;
        for (int i = s; i < n && i <= far; i++) far = max(far, i + nums[i]);
        if (far >= n - 1) cnt++;
    }
    return cnt;
}`,
      py: `def count_good_starts(nums):
    # 每个起点都模拟一遍最远可达下标
    n = len(nums)
    cnt = 0
    for s in range(n):
        far = s
        i = s
        while i < n and i <= far:
            far = max(far, i + nums[i])
            i += 1
        if far >= n - 1:
            cnt += 1
    return cnt`,
      idea: ["对每个起点 `s`，把「最远可达下标」初始化为 `s`。", "从 `s` 向后扫描，只要位置还在可达范围内，就用 `i + nums[i]` 继续扩展。", "扩展结束后若 `far` 至少到 `n - 1`，这个起点就是好起点。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "逐起点扩展"
    },

    /* ------------------------------------------------------------------ 20 */
    {
      id: "gj-cookie-assign",
      title: "分发饼干最多满足几个孩子",
      difficulty: "简单",
      fn: "cookie_assign",
      params: [["g", "int[]"], ["s", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "第 `i` 个孩子的胃口是 `g[i]`，第 `j` 块饼干的大小是 `s[j]`。一块饼干只能分给一个孩子，且饼干大小不小于孩子的胃口时孩子才会满意。求最多能让几个孩子满意。",
      constraints: ["1 <= g.length, s.length <= 20", "1 <= g[i], s[j] <= 100"],
      notes: ["只有一块饼干能喂饱一个孩子。", "两块饼干刚好喂饱两个孩子。", "饼干太小，一个也满足不了。"],
      gen: function (r, i) {
        const n = r.int(1, 12), m = r.int(1, 12);
        if (i % 3 === 0) return [r.arr(n, 1, 10), r.arr(m, 1, 10)];
        if (i % 3 === 1) return [r.arr(n, 1, 5), r.arr(m, 3, 10)];
        return [r.arr(n, 1, 8), r.arr(m, 1, 3)];
      },
      edges: [
        [[1, 2, 3], [1, 1]],
        [[1, 2], [1, 2, 3]],
        [[5], [4]],
        [[2, 2], [1, 3]],
        [[3, 4], [3, 4]],
        [[1], [100]]
      ],
      cpp: `int cookie_assign(vector<int>& g, vector<int>& s) {
    // 胃口小的孩子更好满足：两边都升序，用最小的能喂饱的饼干去配
    vector<int> a = g, b = s;
    sort(a.begin(), a.end());
    sort(b.begin(), b.end());
    int i = 0, j = 0, cnt = 0;
    while (i < (int)a.size() && j < (int)b.size()) {
        if (b[j] >= a[i]) {    // 这块饼干能喂饱当前最容易满足的孩子
            cnt++;
            i++;
        }
        j++;                   // 饼干用掉或太小，都换下一块
    }
    return cnt;
}`,
      py: `def cookie_assign(g, s):
    # 两边升序，小胃口配小饼干
    a = sorted(g)
    b = sorted(s)
    i = j = 0
    cnt = 0
    while i < len(a) and j < len(b):
        if b[j] >= a[i]:
            cnt += 1
            i += 1
        j += 1
    return cnt`,
      idea: ["把胃口和饼干都从小到大排序。", "用两个指针：当前最小的饼干如果能满足当前最容易满足的孩子，就配对，否则这块饼干谁都满足不了，直接换下一块。", "配到最后就是最多能满足的孩子数。"],
      time: "O(n log n + m log m)",
      space: "O(n + m)",
      methodName: "双排序双指针"
    },

    /* ------------------------------------------------------------------ 21 */
    {
      id: "gj-cookie-all-satisfied",
      title: "饼干能否让所有孩子满意",
      difficulty: "简单",
      fn: "cookie_satisfy_all",
      params: [["g", "int[]"], ["s", "int[]"]],
      ret: "bool",
      cases: 32,
      intro: "第 `i` 个孩子的胃口是 `g[i]`，第 `j` 块饼干的大小是 `s[j]`。每块饼干只能给一个孩子，判断是否存在一种分配方式，让**每个孩子**都拿到不小于自己胃口的饼干。",
      constraints: ["1 <= g.length, s.length <= 20", "1 <= g[i], s[j] <= 100"],
      notes: ["每个孩子都能分到不小于胃口的饼干。", "胃口为 3 的孩子没有饼干能满足。", "一块大饼干刚好满足。"],
      gen: function (r, i) {
        const n = r.int(1, 12), m = r.int(1, 12);
        if (i % 3 === 0) return [r.arr(n, 1, 8), r.arr(m, 1, 10)];
        if (i % 3 === 1) return [r.arr(n, 1, 10), r.arr(m, 3, 10)];
        return [r.arr(n, 1, 3), r.arr(m, 1, 5)];
      },
      edges: [
        [[1, 2], [1, 2, 3]],
        [[1, 2, 3], [1, 2]],
        [[3], [5]],
        [[2, 2], [2, 2]],
        [[2, 2], [2]],
        [[5], [4]]
      ],
      cpp: `bool cookie_satisfy_all(vector<int>& g, vector<int>& s) {
    // 和「最多满足几个孩子」同一套双指针；最后看满足数是否等于孩子数
    vector<int> a = g, b = s;
    sort(a.begin(), a.end());
    sort(b.begin(), b.end());
    int i = 0, j = 0, cnt = 0;
    while (i < (int)a.size() && j < (int)b.size()) {
        if (b[j] >= a[i]) {
            cnt++;
            i++;
        }
        j++;
    }
    return cnt == (int)a.size();
}`,
      py: `def cookie_satisfy_all(g, s):
    # 双指针配对，满足数等于孩子数就成功
    a = sorted(g)
    b = sorted(s)
    i = j = 0
    cnt = 0
    while i < len(a) and j < len(b):
        if b[j] >= a[i]:
            cnt += 1
            i += 1
        j += 1
    return cnt == len(a)`,
      idea: ["要满足所有孩子，等价于按同样的贪心能配出 `g.length` 对。", "两边排序后用双指针：饼干够大就配一个孩子，否则换下一块饼干。", "最后判断配对数量是否等于孩子数量。"],
      time: "O(n log n + m log m)",
      space: "O(n + m)",
      methodName: "双排序双指针"
    },

    /* ------------------------------------------------------------------ 22 */
    {
      id: "gj-candy-min-total",
      title: "分配糖果的最少总数",
      difficulty: "困难",
      fn: "candy_min_total",
      params: [["ratings", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "一排孩子各有评分 `ratings[i]`。给每个孩子至少 1 颗糖；相邻两个孩子中评分更高的那个必须拿到**更多**糖果。求最少需要准备多少颗糖。",
      constraints: ["1 <= ratings.length <= 60", "1 <= ratings[i] <= 100"],
      points: ["从左往右看一遍「递增」，再从右往左看一遍「递减」，两边取较大值。"],
      notes: ["糖果数分别是 2、1、2，共 5 颗。", "糖果数分别是 1、2、1，共 4 颗。", "只有一个孩子，1 颗就够。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        if (i % 4 === 0) return [r.arr(n, 1, 10)];
        if (i % 4 === 1) {
          const v = [];
          let c = r.int(1, 5);
          for (let k = 0; k < n; k++) {
            c += r.int(0, 2);
            v.push(c);
          }
          return [v];
        }
        if (i % 4 === 2) {
          const v = [];
          let c = r.int(1, 5);
          for (let k = 0; k < n; k++) {
            c += r.int(-2, 0);
            if (c < 1) c = 1;
            v.push(c);
          }
          return [v];
        }
        return [r.arr(n, 3, 3)];
      },
      edges: [
        [[1, 0, 2]],
        [[1, 2, 2]],
        [[1]],
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[1, 2, 1]]
      ],
      cpp: `int candy_min_total(vector<int>& ratings) {
    // 先从左往右保证「评分升高就多给一颗」，再从右往左补上「评分降低也要多给」
    int n = (int)ratings.size();
    vector<int> c(n, 1);
    for (int i = 1; i < n; i++)
        if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1;
    for (int i = n - 2; i >= 0; i--)
        if (ratings[i] > ratings[i + 1] && c[i] <= c[i + 1]) c[i] = c[i + 1] + 1;
    int total = 0;
    for (int x : c) total += x;
    return total;
}`,
      py: `def candy_min_total(ratings):
    # 左右两遍扫描，取两边要求的较大值
    n = len(ratings)
    c = [1] * n
    for i in range(1, n):
        if ratings[i] > ratings[i - 1]:
            c[i] = c[i - 1] + 1
    for i in range(n - 2, -1, -1):
        if ratings[i] > ratings[i + 1] and c[i] <= c[i + 1]:
            c[i] = c[i + 1] + 1
    return sum(c)`,
      idea: ["每个孩子先发 1 颗。", "从左往右：若评分比左邻高，糖果数至少是左邻加一。", "从右往左：若评分比右邻高，糖果数至少要超过右邻；两遍取较紧的约束就是最优解。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "左右两遍扫描"
    },

    /* ------------------------------------------------------------------ 23 */
    {
      id: "gj-candy-check",
      title: "检查糖果分配是否满足条件",
      difficulty: "简单",
      fn: "candy_check",
      params: [["ratings", "int[]"], ["candies", "int[]"]],
      ret: "bool",
      cases: 32,
      intro: "一排孩子各有评分 `ratings[i]`，现在给出他们已经分到的糖果数 `candies[i]`。判断这个分配是否满足：每个孩子至少 1 颗糖；相邻两个孩子中评分更高的那个必须拿到更多糖果。",
      constraints: ["1 <= ratings.length == candies.length <= 40", "1 <= ratings[i] <= 100", "0 <= candies[i] <= 100"],
      notes: ["评分高的人拿到的糖果也更多。", "两边评分更高的孩子都拿得更多。", "第二个孩子评分更高，糖果却更少。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const ratings = r.arr(n, 1, 6);
        const candies = [];
        if (i % 2 === 0) {
          const c = new Array(n).fill(1);
          for (let k = 1; k < n; k++) if (ratings[k] > ratings[k - 1]) c[k] = c[k - 1] + 1;
          for (let k = n - 2; k >= 0; k--) if (ratings[k] > ratings[k + 1] && c[k] <= c[k + 1]) c[k] = c[k + 1] + 1;
          for (let k = 0; k < n; k++) candies.push(c[k]);
          if (i % 4 === 0) candies[r.int(0, n - 1)] = r.int(0, 3);
        } else {
          for (let k = 0; k < n; k++) candies.push(r.int(0, 5));
        }
        return [ratings, candies];
      },
      edges: [
        [[1, 2, 3], [1, 2, 3]],
        [[1, 0, 2], [2, 1, 2]],
        [[1, 2], [2, 1]],
        [[1], [0]],
        [[2, 2, 2], [1, 1, 1]],
        [[3, 1, 2], [1, 2, 3]]
      ],
      cpp: `bool candy_check(vector<int>& ratings, vector<int>& candies) {
    // 依次检查两条规则：每人至少 1 颗；相邻时评分高的一方糖果必须更多
    int n = (int)ratings.size();
    for (int i = 0; i < n; i++) if (candies[i] < 1) return false;
    for (int i = 0; i + 1 < n; i++) {
        if (ratings[i] > ratings[i + 1] && candies[i] <= candies[i + 1]) return false;
        if (ratings[i + 1] > ratings[i] && candies[i + 1] <= candies[i]) return false;
    }
    return true;
}`,
      py: `def candy_check(ratings, candies):
    # 每人至少 1 颗；相邻时评分高的一方糖果必须更多
    n = len(ratings)
    for i in range(n):
        if candies[i] < 1:
            return False
    for i in range(n - 1):
        if ratings[i] > ratings[i + 1] and candies[i] <= candies[i + 1]:
            return False
        if ratings[i + 1] > ratings[i] and candies[i + 1] <= candies[i]:
            return False
    return True`,
      idea: ["先检查每人至少 1 颗。", "再逐对检查相邻关系：谁评分高，谁的糖果就必须严格更多。", "任何一条不满足就直接返回 `false`。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "相邻校验"
    },

    /* ------------------------------------------------------------------ 24 */
    {
      id: "gj-stock-profit",
      title: "多次买卖股票的最大收益",
      difficulty: "中等",
      fn: "stock_profit",
      params: [["prices", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定每天的股价 `prices`，你可以进行任意多次「买入再卖出」（同一天只能持有一股，卖出当天不能再买）。求能获得的**最大总收益**；不能赚钱时收益为 0。",
      constraints: ["1 <= prices.length <= 400", "0 <= prices[i] <= 10^9"],
      points: ["不用真去挑哪几天买：所有「相邻两天的上涨」都能变成收益。"],
      notes: ["1 买 5 卖赚 4，3 买 6 卖赚 3，共 7。", "一路上涨，一直持有到最后。", "一直下跌，不交易最划算。"],
      gen: function (r, i) {
        if (i % 3 === 0) {
          const n = i >= 25 ? r.int(300, 400) : r.int(1, 100);
          return [r.arr(n, 1, 1000)];
        }
        if (i % 3 === 1) {
          /* 十亿级的股价不需要很长，控制数据体积 */
          const n = r.int(1, 40);
          return [r.arr(n, 0, 1000000000)];
        }
        const n = i >= 25 ? r.int(300, 400) : r.int(1, 100);
        return [r.arr(n, 1, 50)];
      },
      edges: [
        [[7, 1, 5, 3, 6, 4]],
        [[1, 2, 3, 4, 5]],
        [[5, 4, 3, 2, 1]],
        [[1]],
        [[1, 1, 1]],
        [[1000000000, 0, 1000000000]]
      ],
      cpp: `long long stock_profit(vector<int>& prices) {
    // 贪心：价格的每一段上涨都能通过「前一天买、当天卖」拿到手
    long long profit = 0;
    for (int i = 1; i < (int)prices.size(); i++)
        if (prices[i] > prices[i - 1]) profit += (long long)prices[i] - prices[i - 1];
    return profit;
}`,
      py: `def stock_profit(prices):
    # 把所有相邻两天的上涨都加起来
    profit = 0
    for i in range(1, len(prices)):
        if prices[i] > prices[i - 1]:
            profit += prices[i] - prices[i - 1]
    return profit`,
      idea: ["在允许多次交易的前提下，只要今天比昨天贵，昨天买今天卖就能赚到差价。", "把这些相邻上涨的差价全部累加，就是最大收益。", "一直下跌时没有可累加的差价，收益为 0。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "累加所有上涨"
    },

    /* ------------------------------------------------------------------ 25 */
    {
      id: "gj-stock-trade-count",
      title: "取得最大收益的最少交易次数",
      difficulty: "中等",
      fn: "stock_trade_count",
      params: [["prices", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定每天的股价 `prices`。一次交易指「买入再卖出」的一段（同一天只能持有一股）。求在获得**最大总收益**的前提下，最少需要多少笔交易。没有上涨时收益最大为 0，交易次数为 0。",
      constraints: ["1 <= prices.length <= 100", "0 <= prices[i] <= 10000"],
      points: ["每一段连续的上涨必须用一次交易来吃下，中间隔着下跌就不能合并。"],
      notes: ["两段上涨，最少 2 次交易。", "一段连续上涨，一次就够。", "没有上涨，不需要交易。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 3 === 0) return [r.arr(n, 1, 100)];
        if (i % 3 === 1) return [r.arr(n, 1, 3)];
        const v = [];
        let c = r.int(1, 50);
        for (let k = 0; k < n; k++) {
          c += r.int(-3, 3);
          if (c < 1) c = 1;
          v.push(c);
        }
        return [v];
      },
      edges: [
        [[7, 1, 5, 3, 6, 4]],
        [[1, 2, 3, 4, 5]],
        [[5, 4, 3, 2, 1]],
        [[1, 2, 1, 2]],
        [[1]],
        [[1, 1, 1]]
      ],
      cpp: `int stock_trade_count(vector<int>& prices) {
    // 每段连续上涨就是一次交易；数一数上升段的段数
    int n = (int)prices.size(), trades = 0;
    for (int i = 1; i < n; i++) {
        if (prices[i] > prices[i - 1]) {
            if (i == 1 || prices[i - 1] <= prices[i - 2]) trades++;   // 上涨段的第一天
        }
    }
    return trades;
}`,
      py: `def stock_trade_count(prices):
    # 数连续上涨段的段数，每段对应一次交易
    n = len(prices)
    trades = 0
    for i in range(1, n):
        if prices[i] > prices[i - 1]:
            if i == 1 or prices[i - 1] <= prices[i - 2]:
                trades += 1
    return trades`,
      idea: ["最大收益等于所有上涨段收益之和，而每段上涨至少需要一次交易。", "两段上涨中间隔着下跌，就没法用同一笔交易一起拿下。", "所以最少交易次数就是连续上涨段的段数。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "数上升段"
    }
  ]
};
