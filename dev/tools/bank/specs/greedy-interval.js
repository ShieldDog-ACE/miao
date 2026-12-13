/* 喵站 · 题库 spec · 贪心 · 区间贪心（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。本题型围绕「按端点排序后一次扫描」的区间贪心：
 * 活动选择、最少箭数、最少删除、会议室、区间覆盖、区间交集/合并、截止时间调度。
 * 数据规模压得很小（区间数一般 <= 40，坐标也不大），保证每题用例体积可控。
 */
module.exports = {
  topic: "贪心",
  problems: [
    {
      id: "gi-max-disjoint-count",
      title: "最多不重叠区间数量",
      difficulty: "中等",
      fn: "max_disjoint_count",
      params: [["intervals", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定若干闭区间 `intervals`，每个区间用 `[l, r]` 表示。请从中挑出尽量多的区间，使任意两个被选中的区间都**不重叠**。这里约定：前一个区间的右端点等于后一个区间的左端点（`[1,2]` 与 `[2,3]`）也算不重叠。返回最多能挑出的区间个数。",
      constraints: ["0 <= intervals.length <= 40", "0 <= intervals[i][0] <= intervals[i][1] <= 10^9"],
      notes: ["三个区间首尾相接，端点重合不算重叠，所以全部都能选。", "可以选 [2,3]、[3,4]、[6,7] 三个区间，[1,5] 与它们冲突。", "没有区间时结果是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const mode = i % 4;
        const out = [];
        for (let k = 0; k < n; k++) {
          let s, len;
          if (mode === 0) { s = r.int(0, 40); len = r.int(0, 12); }
          else if (mode === 1) { s = r.int(0, 20) * 2; len = r.int(0, 8); }
          else if (mode === 2) { s = r.int(0, 12); len = r.int(0, 4); }
          else { s = r.int(0, 30); len = r.int(0, 10); }
          out.push([s, s + len]);
        }
        return [out];
      },
      edges: [
        [[[1, 2], [2, 3], [3, 4]]],
        [[[1, 5], [2, 3], [3, 4], [6, 7]]],
        [[]],
        [[[1, 1]]],
        [[[0, 5], [0, 5], [0, 5]]],
        [[[1, 10], [2, 3], [4, 5], [6, 7]]]
      ],
      cpp: `int max_disjoint_count(vector<vector<int>>& intervals) {
    int n = (int)intervals.size();
    // 复制左右端点，按右端点升序做选择排序（规模小，不依赖自定义比较器）
    vector<int> l(n), r(n);
    for (int i = 0; i < n; i++) { l[i] = intervals[i][0]; r[i] = intervals[i][1]; }
    for (int i = 0; i < n; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (r[j] < r[best] || (r[j] == r[best] && l[j] < l[best])) best = j;
        }
        int t = l[i]; l[i] = l[best]; l[best] = t;
        t = r[i]; r[i] = r[best]; r[best] = t;
    }
    // 贪心：右端点最短的区间先选，之后只接受左端点不小于上一个右端点的区间
    int cnt = 0;
    bool first = true;
    int lastEnd = 0;
    for (int i = 0; i < n; i++) {
        if (first || l[i] >= lastEnd) {
            cnt++;
            lastEnd = r[i];
            first = false;
        }
    }
    return cnt;
}`,
      py: `def max_disjoint_count(intervals):
    # 按右端点升序（右端点相同按左端点升序）
    order = sorted(intervals, key=lambda x: (x[1], x[0]))
    cnt = 0
    last_end = None
    for s, e in order:
        # 左端点不小于上一个选中区间的右端点，就能接在后面
        if last_end is None or s >= last_end:
            cnt += 1
            last_end = e
    return cnt`,
      idea: ["把区间按右端点从小到大排序，先选右端点最靠左的那个。", "选完之后，下一个区间只要左端点不小于当前右端点，就能接着选；换别的选法不会选得更多，所以这样贪心最优。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "按右端点贪心",
      challenge: "O(n log n)"
    },
    {
      id: "gi-burst-balloons-arrows",
      title: "引爆全部气球的最少箭数",
      difficulty: "中等",
      fn: "burst_balloons_min_arrows",
      params: [["points", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "每个气球贴在数轴上，用闭区间 `[x_start, x_end]` 表示它覆盖的范围。一支箭竖直射在坐标 `p` 上，能引爆所有满足 `x_start <= p <= x_end` 的气球。请返回引爆全部气球所需的**最少箭数**。",
      constraints: ["0 <= points.length <= 40", "0 <= points[i][0] <= points[i][1] <= 10^9"],
      notes: ["一支射在 6（引爆 [1,6] 与 [2,8]），一支射在 12（引爆 [7,12] 与 [10,16]），共 2 支。", "射在 2 可引爆前两个，射在 4 引爆最后一个，共 2 支。", "只有一个气球，一支箭就够。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const mode = i % 3;
        const out = [];
        for (let k = 0; k < n; k++) {
          let s, len;
          if (mode === 0) { s = r.int(0, 20); len = r.int(0, 8); }
          else if (mode === 1) { s = r.int(0, 40); len = r.int(0, 15); }
          else { s = r.int(0, 10); len = r.int(0, 3); }
          out.push([s, s + len]);
        }
        return [out];
      },
      edges: [
        [[[10, 16], [2, 8], [1, 6], [7, 12]]],
        [[[1, 2], [2, 3], [3, 4]]],
        [[[1, 2]]],
        [[]],
        [[[1, 1], [2, 2], [3, 3]]],
        [[[1, 10]]]
      ],
      cpp: `int burst_balloons_min_arrows(vector<vector<int>>& points) {
    int n = (int)points.size();
    vector<int> l(n), r(n);
    for (int i = 0; i < n; i++) { l[i] = points[i][0]; r[i] = points[i][1]; }
    // 按右端点升序做选择排序
    for (int i = 0; i < n; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (r[j] < r[best] || (r[j] == r[best] && l[j] < l[best])) best = j;
        }
        int t = l[i]; l[i] = l[best]; l[best] = t;
        t = r[i]; r[i] = r[best]; r[best] = t;
    }
    int arrows = 0;
    bool first = true;
    int last = 0;
    for (int i = 0; i < n; i++) {
        // 箭放在当前气球的右端点：左端点比上一支箭大，就说明它没被引爆
        if (first || l[i] > last) {
            arrows++;
            last = r[i];
            first = false;
        }
    }
    return arrows;
}`,
      py: `def burst_balloons_min_arrows(points):
    # 按右端点升序排列
    order = sorted(points, key=lambda x: (x[1], x[0]))
    arrows = 0
    last = None
    for s, e in order:
        # 上一支箭在 last，若当前区间左端点大于 last 就要再射一支
        if last is None or s > last:
            arrows += 1
            last = e
    return arrows`,
      idea: ["把气球按右端点排序，箭尽量射在当前气球的最右端，这样能顺带覆盖后面尽量多的气球。", "如果下一个气球的左端点大于上一支箭的位置，说明它没被覆盖，必须再射一支，并把箭挪到它的右端点。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "按右端点贪心",
      challenge: "O(n log n)"
    },
    {
      id: "gi-min-erase-to-disjoint",
      title: "删除最少区间消除重叠",
      difficulty: "中等",
      fn: "min_erase_to_disjoint",
      params: [["intervals", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定若干闭区间 `intervals`。请删除尽量少的区间，使剩下的区间两两**不重叠**（端点相接仍算不重叠）。返回需要删除的最少区间数，也就是 `总区间数 - 最多能保留的不重叠区间数`。",
      constraints: ["0 <= intervals.length <= 40", "0 <= intervals[i][0] <= intervals[i][1] <= 10^9"],
      notes: ["可以保留 [1,2]、[2,3]、[3,4]，删掉 [1,3] 一个就够。", "三个完全相同的区间只能保留一个，要删 2 个。", "没有区间时不需要删除。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const mode = i % 3;
        const out = [];
        for (let k = 0; k < n; k++) {
          let s, len;
          if (mode === 0) { s = r.int(0, 40); len = r.int(0, 12); }
          else if (mode === 1) { s = r.int(0, 15); len = r.int(0, 6); }
          else { s = r.int(0, 25) * 2; len = r.int(0, 9); }
          out.push([s, s + len]);
        }
        return [out];
      },
      edges: [
        [[[1, 2], [2, 3], [3, 4], [1, 3]]],
        [[[1, 2], [1, 2], [1, 2]]],
        [[]],
        [[[1, 5], [2, 3], [4, 6]]],
        [[[1, 2], [2, 3]]]
      ],
      cpp: `int min_erase_to_disjoint(vector<vector<int>>& intervals) {
    int n = (int)intervals.size();
    vector<int> l(n), r(n);
    for (int i = 0; i < n; i++) { l[i] = intervals[i][0]; r[i] = intervals[i][1]; }
    // 按右端点升序排序后做活动选择，保留的越多，删掉的越少
    for (int i = 0; i < n; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (r[j] < r[best] || (r[j] == r[best] && l[j] < l[best])) best = j;
        }
        int t = l[i]; l[i] = l[best]; l[best] = t;
        t = r[i]; r[i] = r[best]; r[best] = t;
    }
    int keep = 0;
    bool first = true;
    int lastEnd = 0;
    for (int i = 0; i < n; i++) {
        if (first || l[i] >= lastEnd) {
            keep++;
            lastEnd = r[i];
            first = false;
        }
    }
    return n - keep;
}`,
      py: `def min_erase_to_disjoint(intervals):
    # 先求最多能保留多少个互不重叠的区间
    order = sorted(intervals, key=lambda x: (x[1], x[0]))
    keep = 0
    last_end = None
    for s, e in order:
        if last_end is None or s >= last_end:
            keep += 1
            last_end = e
    # 其余的就是必须删掉的
    return len(intervals) - keep`,
      idea: ["删除最少等于保留最多，所以问题转化成「最多能保留多少个互不重叠区间」。", "按右端点排序后做活动选择贪心求出最多保留数 `keep`，答案就是总数减去 `keep`。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "活动选择转化",
      challenge: "O(n log n)"
    },
    {
      id: "gi-min-meeting-rooms",
      title: "安排全部会议的最少房间数",
      difficulty: "中等",
      fn: "min_meeting_rooms",
      params: [["intervals", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定每个会议的起止时间 `[start, end]`，同一间会议室在同一时刻只能开一个会。约定：一个会议在 `end` 时刻结束，另一个会议在 `end` 时刻开始，两者可以共用一间会议室。请返回同时容纳所有会议所需的最少会议室数量。",
      constraints: ["0 <= intervals.length <= 40", "0 <= intervals[i][0] < intervals[i][1] <= 10^9"],
      notes: ["第一个会议横跨全程，与另外两个都重叠，最多同时 2 个会议，需要 2 间。", "两个会议时间不重叠，一间就够。", "端点相接（第一个 2 点结束、第二个 2 点开始）可以共用房间。[1,2] 与 [2,3] 只需 1 间。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const mode = i % 3;
        const out = [];
        for (let k = 0; k < n; k++) {
          let s, len;
          if (mode === 0) { s = r.int(0, 40); len = r.int(1, 10); }
          else if (mode === 1) { s = r.int(0, 15); len = r.int(1, 5); }
          else { s = r.int(0, 25); len = r.int(1, 15); }
          out.push([s, s + len]);
        }
        return [out];
      },
      edges: [
        [[[0, 30], [5, 10], [15, 20]]],
        [[[7, 10], [2, 4]]],
        [[[1, 2], [2, 3]]],
        [[]],
        [[[1, 4], [2, 5], [3, 6]]],
        [[[1, 10], [1, 10], [1, 10]]]
      ],
      cpp: `int min_meeting_rooms(vector<vector<int>>& intervals) {
    int n = (int)intervals.size();
    vector<int> s(n), e(n);
    for (int i = 0; i < n; i++) { s[i] = intervals[i][0]; e[i] = intervals[i][1]; }
    // 起点、终点分别排序，用双指针统计「同一时刻正在进行的会议数」
    sort(s.begin(), s.end());
    sort(e.begin(), e.end());
    int rooms = 0;
    int j = 0;
    for (int i = 0; i < n; i++) {
        // 已经结束（结束时刻 <= 当前开始时刻）的会议可以释放房间
        while (j < n && e[j] <= s[i]) j++;
        int cur = i - j + 1;
        if (cur > rooms) rooms = cur;
    }
    return rooms;
}`,
      py: `def min_meeting_rooms(intervals):
    starts = sorted(x[0] for x in intervals)
    ends = sorted(x[1] for x in intervals)
    n = len(starts)
    rooms = 0
    j = 0
    for i in range(n):
        # 结束时刻不晚于当前开始时刻的会议可以先释放
        while j < n and ends[j] <= starts[i]:
            j += 1
        cur = i - j + 1
        if cur > rooms:
            rooms = cur
    return rooms`,
      idea: ["最少房间数等于「同一时刻最多有几个会议同时进行」。", "把开始时刻和结束时刻分别排序，双指针扫描：每到下一个开始时刻，先把已结束的会议释放，剩下的就是在进行的会议数，取最大值。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "起止双指针"
    },
    {
      id: "gi-cover-target-min-intervals",
      title: "覆盖目标区间的最少区间数",
      difficulty: "困难",
      fn: "cover_target_min_intervals",
      params: [["intervals", "int[][]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定若干闭区间 `intervals` 和一个正整数 `target`，请从区间中挑出尽量少的一些，使它们的并集**完整覆盖** `[1, target]` 这一段（中间不能有断点）。返回最少需要的区间数；如果无论怎么挑都覆盖不了，返回 `-1`。",
      constraints: ["0 <= intervals.length <= 40", "1 <= intervals[i][0] <= intervals[i][1] <= 10^9", "1 <= target <= 10^9"],
      notes: ["先选 [1,5] 盖住 1~5，再选 [2,10] 盖住 6~10，共 2 个。", "位置 4 没有任何区间能盖到，中间断开，返回 -1。", "一个区间就盖满全程，答案是 1。"],
      gen: function (r, i) {
        const target = r.int(1, 24);
        const n = r.int(0, 18);
        const out = [];
        const mode = i % 3;
        if (mode === 0) {
          // 造一条能无缝盖住的链
          let cur = 1;
          while (cur <= target) {
            const len = r.int(0, 5);
            const e = Math.min(cur + len, target);
            out.push([cur, e]);
            cur = e + 1;
          }
          for (let k = 0; k < n; k++) {
            const s = r.int(1, target);
            out.push([s, Math.min(s + r.int(0, 6), target + 2)]);
          }
        } else {
          for (let k = 0; k < n; k++) {
            const s = r.int(1, target);
            out.push([s, Math.min(s + r.int(0, mode === 1 ? 4 : 9), target + 2)]);
          }
        }
        return [out, target];
      },
      edges: [
        [[[1, 5], [2, 10]], 10],
        [[[1, 3], [5, 7]], 7],
        [[[1, 10]], 10],
        [[], 5],
        [[[1, 2], [2, 4], [4, 6]], 6],
        [[[1, 4], [4, 8]], 8]
      ],
      cpp: `int cover_target_min_intervals(vector<vector<int>>& intervals, int target) {
    int n = (int)intervals.size();
    vector<int> l(n), r(n);
    for (int i = 0; i < n; i++) { l[i] = intervals[i][0]; r[i] = intervals[i][1]; }
    // 按左端点升序排序
    for (int i = 0; i < n; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (l[j] < l[best] || (l[j] == l[best] && r[j] < r[best])) best = j;
        }
        int t = l[i]; l[i] = l[best]; l[best] = t;
        t = r[i]; r[i] = r[best]; r[best] = t;
    }
    int used = 0;
    long long cur = 1;   // 下一个必须被覆盖的位置
    int i = 0;
    while (cur <= target) {
        long long far = cur - 1;
        // 在所有左端点 <= cur 的区间里，挑右端点最远的那个
        while (i < n && (long long)l[i] <= cur) {
            if ((long long)r[i] > far) far = r[i];
            i++;
        }
        if (far < cur) return -1;
        used++;
        cur = far + 1;
    }
    return used;
}`,
      py: `def cover_target_min_intervals(intervals, target):
    # 按左端点升序排列
    order = sorted(intervals, key=lambda x: (x[0], x[1]))
    used = 0
    cur = 1          # 下一个必须覆盖的位置
    i = 0
    n = len(order)
    while cur <= target:
        far = cur - 1
        # 左端点不超过 cur 的区间都能考虑，挑右端点最远的
        while i < n and order[i][0] <= cur:
            if order[i][1] > far:
                far = order[i][1]
            i += 1
        if far < cur:
            return -1
        used += 1
        cur = far + 1
    return used`,
      idea: ["从左往右补缺口：始终记着「下一个必须被覆盖的位置 cur」，初始为 1。", "在所有左端点不超过 `cur` 的区间中挑右端点最远的那个，用它把覆盖推进到 `far`，然后让 `cur = far + 1` 继续。", "如果扫描完所有候选区间后 `far` 仍小于 `cur`，说明当前位置无法被覆盖，返回 `-1`。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "最远延伸贪心",
      challenge: "O(n log n)"
    },
    {
      id: "gi-min-points-cover-intervals",
      title: "覆盖所有区间的最少点数",
      difficulty: "中等",
      fn: "min_points_cover_intervals",
      params: [["intervals", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定若干闭区间 `intervals`。请在数轴上放置尽量少的点，使**每个区间至少包含一个点**（点在区间内，含端点）。返回最少需要的点数。",
      constraints: ["0 <= intervals.length <= 40", "0 <= intervals[i][0] <= intervals[i][1] <= 10^9"],
      notes: ["点放在 3 能盖住前两个区间，点放在 8 盖住最后一个，共 2 个点。", "点放在 2 能同时盖住 [1,2] 和 [2,3]，点放在 4 盖住 [3,4]，共 2 个。", "没有区间时不需要放点。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const mode = i % 3;
        const out = [];
        for (let k = 0; k < n; k++) {
          let s, len;
          if (mode === 0) { s = r.int(0, 40); len = r.int(0, 12); }
          else if (mode === 1) { s = r.int(0, 15); len = r.int(0, 5); }
          else { s = r.int(0, 25) * 2; len = r.int(0, 10); }
          out.push([s, s + len]);
        }
        return [out];
      },
      edges: [
        [[[1, 3], [2, 5], [4, 8]]],
        [[[1, 2], [2, 3], [3, 4]]],
        [[]],
        [[[5, 5]]],
        [[[1, 10], [2, 3], [4, 5]]]
      ],
      cpp: `int min_points_cover_intervals(vector<vector<int>>& intervals) {
    int n = (int)intervals.size();
    vector<int> l(n), r(n);
    for (int i = 0; i < n; i++) { l[i] = intervals[i][0]; r[i] = intervals[i][1]; }
    // 按右端点升序排序
    for (int i = 0; i < n; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (r[j] < r[best] || (r[j] == r[best] && l[j] < l[best])) best = j;
        }
        int t = l[i]; l[i] = l[best]; l[best] = t;
        t = r[i]; r[i] = r[best]; r[best] = t;
    }
    int pts = 0;
    bool first = true;
    int last = 0;
    // 每个还没被覆盖的区间，都在它的右端点放点
    for (int i = 0; i < n; i++) {
        if (first || l[i] > last) {
            pts++;
            last = r[i];
            first = false;
        }
    }
    return pts;
}`,
      py: `def min_points_cover_intervals(intervals):
    # 按右端点升序排列
    order = sorted(intervals, key=lambda x: (x[1], x[0]))
    pts = 0
    last = None
    for s, e in order:
        # 左端点比上一个点还大，说明这个区间没被覆盖，补一个点
        if last is None or s > last:
            pts += 1
            last = e
    return pts`,
      idea: ["按右端点排序，最右端靠左的区间最「紧张」，优先满足它。", "每次遇到还没被覆盖的区间，就把点放在它的右端点，这样能顺带覆盖后面尽量多的区间。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "按右端点贪心",
      challenge: "O(n log n)"
    },
    {
      id: "gi-unit-deadline-max-tasks",
      title: "按截止时间最多完成几件事",
      difficulty: "中等",
      fn: "unit_deadline_max_tasks",
      params: [["deadlines", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "有 `deadlines.length` 个任务，每个任务都只需要 1 天就能完成。第 `i` 个任务的截止时间是 `deadlines[i]`，表示它必须在第 `deadlines[i]` 天或更早完成（天数从 1 开始，每天最多做一个任务）。请返回最多能按时完成的任务数。",
      constraints: ["0 <= deadlines.length <= 50", "0 <= deadlines[i] <= 50"],
      notes: ["排序后是 [1,2,2]：第 1 天做截止 1 的任务，第 2 天做截止 2 的一个任务，第三个来不及，答案是 2。", "没有任务，答案是 0。", "只有一个截止时间为 1 的任务，第 1 天能做完，答案是 1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        if (i % 4 === 0) return [r.arr(n, 1, 20)];
        if (i % 4 === 1) return [r.arr(n, 1, 5)];
        if (i % 4 === 2) {
          const v = r.arr(n, 1, 30);
          v.sort(function (a, b) { return a - b; });
          return [v];
        }
        return [r.arr(n, 0, 50)];
      },
      edges: [
        [[2, 1, 2]],
        [[]],
        [[1]],
        [[1, 1, 1]],
        [[4, 4, 4, 4]],
        [[1, 3, 2]]
      ],
      cpp: `int unit_deadline_max_tasks(vector<int>& deadlines) {
    // 截止时间早的任务优先做：排序后依次尝试放到下一个空闲的日子
    vector<int> d = deadlines;
    sort(d.begin(), d.end());
    int days = 0;
    int cnt = 0;
    for (int x : d) {
        // 已经用掉 days 天，还有空位就再做一单
        if (days < x) {
            days++;
            cnt++;
        }
    }
    return cnt;
}`,
      py: `def unit_deadline_max_tasks(deadlines):
    # 截止时间早的任务优先
    d = sorted(deadlines)
    days = 0
    cnt = 0
    for x in d:
        # 已经排了 days 天，还有空位就再做一单
        if days < x:
            days += 1
            cnt += 1
    return cnt`,
      idea: ["所有任务耗时都是 1 天，优先做截止时间早的任务最划算，所以先排序。", "用一个变量记已经安排了几天：只要当前任务截止时间大于已用天数，就把它放到下一天，否则它已经来不及了。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "按截止时间排序"
    },
    {
      id: "gi-min-late-tasks",
      title: "耗时不同任务的最少逾期数",
      difficulty: "困难",
      fn: "min_late_tasks",
      params: [["tasks", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "有若干任务，`tasks[i] = [duration, deadline]` 表示第 `i` 个任务需要连续占用 `duration` 个时间单位，必须在时刻 `deadline` 或之前完成。任务从时刻 0 开始依次执行，顺序可以任意调整；完成时刻晚于 `deadline` 就算逾期。请返回最少有多少个任务逾期。",
      constraints: ["0 <= tasks.length <= 40", "1 <= tasks[i][0] <= 20", "1 <= tasks[i][1] <= 50"],
      notes: ["按 [1,1]、[1,2]、[2,4] 的顺序做，完成时刻依次是 1、2、4，刚好都不逾期。", "两个任务都要占 2 个单位却都在第 1 时刻截止，最多只能按时完成 0 个，所以 2 个都逾期。", "没有任务时没有逾期。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const mode = i % 4;
        const out = [];
        for (let k = 0; k < n; k++) {
          let dur, dl;
          if (mode === 0) { dur = r.int(1, 8); dl = r.int(1, 30); }
          else if (mode === 1) { dur = r.int(1, 15); dl = r.int(1, 15); }
          else if (mode === 2) { dur = r.int(1, 4); dl = r.int(1, 40); }
          else { dur = r.int(1, 10); dl = r.int(1, 10); }
          out.push([dur, dl]);
        }
        return [out];
      },
      edges: [
        [[[2, 4], [1, 2], [1, 1]]],
        [[[3, 3], [1, 1], [1, 1]]],
        [[]],
        [[[5, 5]]],
        [[[2, 1], [2, 1]]],
        [[[1, 2], [2, 3]]]
      ],
      cpp: `int min_late_tasks(vector<vector<int>>& tasks) {
    int n = (int)tasks.size();
    vector<int> dur(n), dl(n);
    for (int i = 0; i < n; i++) { dur[i] = tasks[i][0]; dl[i] = tasks[i][1]; }
    // 按截止时间升序排序（同时刻按耗时升序）
    for (int i = 0; i < n; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (dl[j] < dl[best] || (dl[j] == dl[best] && dur[j] < dur[best])) best = j;
        }
        int t = dur[i]; dur[i] = dur[best]; dur[best] = t;
        t = dl[i]; dl[i] = dl[best]; dl[best] = t;
    }
    // chosen 里记录已经排上（暂定不逾期）的任务耗时，被淘汰的置 0
    vector<int> chosen;
    long long total = 0;
    int late = 0;
    for (int i = 0; i < n; i++) {
        total += dur[i];
        chosen.push_back(dur[i]);
        if (total > dl[i]) {
            // 总耗时超过截止时间，淘汰已选任务里耗时最长的那个（它注定逾期）
            int mx = -1;
            for (int k = 0; k < (int)chosen.size(); k++) {
                if (chosen[k] > 0 && (mx < 0 || chosen[k] > chosen[mx])) mx = k;
            }
            total -= chosen[mx];
            chosen[mx] = 0;
            late++;
        }
    }
    return late;
}`,
      py: `def min_late_tasks(tasks):
    # 按截止时间早的优先（截止时间相同按耗时短的优先）
    order = sorted(tasks, key=lambda x: (x[1], x[0]))
    chosen = []
    total = 0
    late = 0
    for dur, dl in order:
        total += dur
        chosen.append(dur)
        # 总耗时超过当前截止时间，就把已选任务里耗时最长的踢掉（它注定逾期）
        if total > dl:
            mx = -1
            for k in range(len(chosen)):
                if chosen[k] > 0 and (mx < 0 or chosen[k] > chosen[mx]):
                    mx = k
            total -= chosen[mx]
            chosen[mx] = 0
            late += 1
    return late`,
      idea: ["先按截止时间从早到晚排序，尽量让早截止的任务先排上。", "维护「已接受任务的耗时集合」和它们的总耗时；一旦总耗时超过当前任务的截止时间，就从已接受的任务里去掉耗时最长的那个（它被判定为逾期），这样能让总耗时降得最快。", "每去掉一个就记一次逾期，最后得到的就是最少逾期数。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "截止时间 + 最耗时淘汰",
      challenge: "O(n log n)"
    },
    {
      id: "gi-fixed-length-cover-points",
      title: "固定长度区间覆盖所有点",
      difficulty: "中等",
      fn: "fixed_length_cover_points",
      params: [["points", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "数轴上有若干点，坐标都记录在 `points` 中（点可以重复）。你可以放置若干个长度固定为 `k` 的闭区间，位置随意。请返回覆盖所有点所需的**最少区间数**。",
      constraints: ["0 <= points.length <= 60", "0 <= points[i] <= 10^9", "1 <= k <= 10^9"],
      notes: ["一个 [1,3] 覆盖 1、2、3，再一个 [4,6] 覆盖 4，共 2 个。", "一个 [0,3] 覆盖 0 和 3，一个 [6,9] 覆盖 6，共 2 个。", "三个点重合，一个区间就够。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const k = r.int(1, 8);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, 0, 50), k];
        if (mode === 1) {
          const v = r.arr(n, 0, 50);
          v.sort(function (a, b) { return a - b; });
          return [v, k];
        }
        if (mode === 2) return [r.arr(n, 0, 10), k];
        return [r.arr(n, 0, 100), r.int(1, 15)];
      },
      edges: [
        [[1, 2, 3, 4], 2],
        [[0, 3, 6], 3],
        [[1, 1, 1], 1],
        [[], 5],
        [[5], 10],
        [[10, 1, 7, 3], 4]
      ],
      cpp: `int fixed_length_cover_points(vector<int>& points, int k) {
    // 点排序后，每段都从「当前最左边还没被覆盖的点」开始放，尽量往右伸
    vector<int> p = points;
    sort(p.begin(), p.end());
    int n = (int)p.size();
    int cnt = 0;
    int i = 0;
    while (i < n) {
        long long limit = (long long)p[i] + k;  // 这个区间能盖到的最右位置
        i++;
        while (i < n && (long long)p[i] <= limit) i++;
        cnt++;
    }
    return cnt;
}`,
      py: `def fixed_length_cover_points(points, k):
    # 点排序，每段都从最左边没被覆盖的点开始，尽量往右伸
    p = sorted(points)
    n = len(p)
    cnt = 0
    i = 0
    while i < n:
        limit = p[i] + k
        i += 1
        while i < n and p[i] <= limit:
            i += 1
        cnt += 1
    return cnt`,
      idea: ["把点从小到大排序。", "每次取当前最左边还没被覆盖的点 `p[i]`，把区间放在 `[p[i], p[i] + k]`，这个位置最靠左，能顺带覆盖后面尽量多的点。", "跳过被这段覆盖的点，重复直到所有点都被覆盖。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "排序后贪心"
    },
    {
      id: "gi-count-points-covered-by-k",
      title: "恰好被K个区间覆盖的点数",
      difficulty: "困难",
      fn: "count_points_covered_by_k",
      params: [["intervals", "int[][]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定若干闭区间 `intervals`，区间 `[l, r]` 覆盖从 `l` 到 `r` 的所有整数点（含端点）。请统计**恰好被 `k` 个区间覆盖**的整数点有多少个。",
      constraints: ["0 <= intervals.length <= 20", "0 <= intervals[i][0] <= intervals[i][1] <= 300", "1 <= k <= 5"],
      notes: ["点 2 和 3 同时在两个区间内，答案是 2。", "点 0 被两个 [0,0] 覆盖，只有一个点，答案是 1。", "一个区间覆盖 1、2 两个点，答案是 2。"],
      gen: function (r, i) {
        const n = r.int(0, 20);
        const k = r.int(1, 3);
        const out = [];
        for (let j = 0; j < n; j++) {
          const l = r.int(0, 60);
          out.push([l, l + r.int(0, 15)]);
        }
        return [out, k];
      },
      edges: [
        [[[1, 3], [2, 5]], 2],
        [[[0, 0], [0, 0], [1, 1]], 2],
        [[[1, 2]], 1],
        [[], 1],
        [[[1, 2], [2, 3]], 1],
        [[[0, 2], [0, 2], [0, 2]], 3]
      ],
      cpp: `int count_points_covered_by_k(vector<vector<int>>& intervals, int k) {
    int n = (int)intervals.size();
    int m = 2 * n;
    // 扫描线：每个区间拆成「左端点 +1」和「右端点 +1 处 -1」两个事件
    vector<int> pos(m), delta(m);
    for (int i = 0; i < n; i++) {
        pos[2 * i] = intervals[i][0];
        delta[2 * i] = 1;
        pos[2 * i + 1] = intervals[i][1] + 1;
        delta[2 * i + 1] = -1;
    }
    for (int i = 0; i < m; i++) {
        int best = i;
        for (int j = i + 1; j < m; j++) if (pos[j] < pos[best]) best = j;
        int t = pos[i]; pos[i] = pos[best]; pos[best] = t;
        t = delta[i]; delta[i] = delta[best]; delta[best] = t;
    }
    int ans = 0;
    int cov = 0;
    int prev = 0;
    bool first = true;
    int i = 0;
    while (i < m) {
        int x = pos[i];
        // [prev, x-1] 这整段的覆盖数都是 cov
        if (!first && cov == k) ans += x - prev;
        while (i < m && pos[i] == x) { cov += delta[i]; i++; }
        prev = x;
        first = false;
    }
    return ans;
}`,
      py: `def count_points_covered_by_k(intervals, k):
    # 扫描线：区间 [l, r] 在 l 处 +1，在 r+1 处 -1
    events = []
    for l, r in intervals:
        events.append((l, 1))
        events.append((r + 1, -1))
    events.sort()
    ans = 0
    cov = 0
    prev = 0
    first = True
    i = 0
    while i < len(events):
        x = events[i][0]
        # 上一个事件到 x-1 这一段，覆盖数一直是 cov
        if not first and cov == k:
            ans += x - prev
        while i < len(events) and events[i][0] == x:
            cov += events[i][1]
            i += 1
        prev = x
        first = False
    return ans`,
      idea: ["把每个区间拆成两个端点事件：左端点覆盖数 +1，右端点右边一个位置覆盖数 -1。", "所有事件按坐标排序后依次扫描，两个相邻事件之间的整数点覆盖数相同，直接按段累加。", "某一段覆盖数正好等于 `k` 时，把这段的长度（点的个数）加到答案里。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "扫描线",
      challenge: "O(n log n)"
    },
    {
      id: "gi-count-contained-intervals",
      title: "被其他区间包住的区间个数",
      difficulty: "中等",
      fn: "count_contained_intervals",
      params: [["intervals", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定若干闭区间 `intervals`。如果存在**另一个**区间 `[l', r']` 满足 `l' <= l` 且 `r <= r'`，就说区间 `[l, r]` 被完全包住了（两个区间完全相同也算互相包住）。请返回被包住的区间个数。",
      constraints: ["0 <= intervals.length <= 40", "0 <= intervals[i][0] <= intervals[i][1] <= 10^9"],
      notes: ["[2,3] 和 [3,4] 都在 [1,4] 里面，答案是 2。", "两个 [1,2] 都被 [1,3] 包住，答案是 2。", "两个区间互不包含，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 30);
        const mode = i % 3;
        const out = [];
        if (mode === 0) {
          for (let k = 0; k < n; k++) {
            const l = r.int(0, 30);
            out.push([l, l + r.int(0, 12)]);
          }
        } else {
          // 先造一个宽区间，再在它里面塞几个小区间，制造包含关系
          for (let k = 0; k < n; k++) {
            if (k % 3 === 0) {
              const l = r.int(0, 20);
              out.push([l, l + r.int(3, 12)]);
            } else {
              const l = r.int(0, 25);
              out.push([l, l + r.int(0, 2)]);
            }
          }
        }
        return [out];
      },
      edges: [
        [[[1, 4], [2, 3], [3, 4]]],
        [[[1, 2], [1, 2], [1, 3]]],
        [[[1, 2], [3, 4]]],
        [[]],
        [[[1, 10]]],
        [[[1, 5], [1, 5]]]
      ],
      cpp: `int count_contained_intervals(vector<vector<int>>& intervals) {
    int n = (int)intervals.size();
    vector<int> l(n), r(n);
    for (int i = 0; i < n; i++) { l[i] = intervals[i][0]; r[i] = intervals[i][1]; }
    // 按左端点升序、左端点相同时按右端点降序排序
    for (int i = 0; i < n; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (l[j] < l[best] || (l[j] == l[best] && r[j] > r[best])) best = j;
        }
        int t = l[i]; l[i] = l[best]; l[best] = t;
        t = r[i]; r[i] = r[best]; r[best] = t;
    }
    int cnt = 0;
    bool has = false;
    int maxR = 0;
    // 左边端点更靠左的区间已经处理过，只要它的右端点 >= 当前右端点，当前区间就被包住
    for (int i = 0; i < n; i++) {
        if (has && r[i] <= maxR) cnt++;
        else { maxR = r[i]; has = true; }
    }
    return cnt;
}`,
      py: `def count_contained_intervals(intervals):
    # 按左端点升序、左端点相同时按右端点降序
    order = sorted(intervals, key=lambda x: (x[0], -x[1]))
    cnt = 0
    max_r = None
    for l, r in order:
        # 之前出现过的区间左端点都不更靠右，右端点也不更短，当前区间就被包住
        if max_r is not None and r <= max_r:
            cnt += 1
        else:
            max_r = r
    return cnt`,
      idea: ["按左端点从小到大排序，左端点相同时让右端点大的排前面。", "扫描时维护「已经出现过的区间的最大右端点」。如果当前区间的右端点不超过它，说明前面某个左端点不更靠右、右端点不更靠左的区间把它包住了。", "注意完全相同的一对区间会互相包住：排序后后面那个会被算作被包住。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "扫描维护最大右端点",
      challenge: "O(n log n)"
    },
    {
      id: "gi-union-total-length",
      title: "区间并集的总长度",
      difficulty: "简单",
      fn: "union_total_length",
      params: [["intervals", "int[][]"]],
      ret: "long long",
      cases: 32,
      intro: "给定若干闭区间 `intervals`，区间 `[l, r]` 在数轴上占的长度是 `r - l`。请返回这些区间**并集**的总长度（重叠部分只算一次，长度为 0 的区间不贡献长度）。",
      constraints: ["0 <= intervals.length <= 25", "0 <= intervals[i][0] <= intervals[i][1] <= 10^9"],
      notes: ["[1,3] 与 [2,5] 合并成 [1,5] 长度 4，再加 [8,10] 的长度 2，共 6。", "没有区间时长度为 0。", "两个长度都为 0 的区间，总长度是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 25);
        const mode = i % 4;
        const out = [];
        for (let k = 0; k < n; k++) {
          let s, len;
          if (mode === 0) { s = r.int(0, 1000); len = r.int(0, 300); }
          else if (mode === 1) { s = r.int(0, 40); len = r.int(0, 12); }
          else if (mode === 2) { s = r.int(0, 1000000000); len = r.int(0, 1000000); }
          else { s = r.int(0, 200) * 2; len = r.int(0, 60); }
          out.push([s, s + len]);
        }
        return [out];
      },
      edges: [
        [[[1, 3], [2, 5], [8, 10]]],
        [[]],
        [[[0, 0], [0, 0]]],
        [[[1, 2], [2, 3]]],
        [[[5, 6]]],
        [[[1, 10], [2, 3], [4, 5]]]
      ],
      cpp: `long long union_total_length(vector<vector<int>>& intervals) {
    int n = (int)intervals.size();
    vector<int> l(n), r(n);
    for (int i = 0; i < n; i++) { l[i] = intervals[i][0]; r[i] = intervals[i][1]; }
    // 按左端点升序排序
    for (int i = 0; i < n; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (l[j] < l[best] || (l[j] == l[best] && r[j] < r[best])) best = j;
        }
        int t = l[i]; l[i] = l[best]; l[best] = t;
        t = r[i]; r[i] = r[best]; r[best] = t;
    }
    long long total = 0;
    long long curL = 0, curR = 0;
    bool has = false;
    for (int i = 0; i < n; i++) {
        if (!has) {
            curL = l[i]; curR = r[i]; has = true;
        } else if ((long long)l[i] <= curR) {
            // 和当前段有交集或相接，合并
            if ((long long)r[i] > curR) curR = r[i];
        } else {
            total += curR - curL;
            curL = l[i]; curR = r[i];
        }
    }
    if (has) total += curR - curL;
    return total;
}`,
      py: `def union_total_length(intervals):
    # 按左端点升序排列
    order = sorted(intervals, key=lambda x: (x[0], x[1]))
    total = 0
    cur_l = cur_r = 0
    has = False
    for l, r in order:
        if not has:
            cur_l, cur_r = l, r
            has = True
        elif l <= cur_r:
            # 有交集或端点相接，合并成一段
            if r > cur_r:
                cur_r = r
        else:
            total += cur_r - cur_l
            cur_l, cur_r = l, r
    if has:
        total += cur_r - cur_l
    return total`,
      idea: ["按左端点排序后从左往右扫描，维护当前正在合并的区间 `[curL, curR]`。", "如果下一个区间和 `[curL, curR]` 有交集或端点相接，就把右端点扩展到更大的那个；否则说明当前段结束了，结算长度并重新开始一段。", "扫描完别忘了结算最后一段。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "排序后合并",
      challenge: "O(n log n)"
    },
    {
      id: "gi-two-list-intersection",
      title: "两组区间的交集列表",
      difficulty: "中等",
      fn: "interval_intersection",
      params: [["a", "int[][]"], ["b", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定两个区间列表 `a` 和 `b`，它们各自都按左端点升序排列、且列表内部两两不重叠。请返回所有同时落在某个 `a` 区间和某个 `b` 区间里的部分（即两个列表的**交集**），结果同样按左端点升序排列。两个闭区间只碰上一个点也算交集。",
      constraints: ["0 <= a.length, b.length <= 12", "0 <= a[i][0] <= a[i][1] <= 10^9", "0 <= b[i][0] <= b[i][1] <= 10^9", "a、b 各自按左端点升序且互不重叠"],
      notes: ["依次得到 [1,2]、[5,5]、[8,10]、[15,23]、[24,24]、[25,25]。", "[1,3] 与 [2,4] 的交集是 [2,3]。", "其中一个列表为空，交集也是空的。"],
      gen: function (r, i) {
        function makeList(n, start) {
          const v = [];
          let cur = start;
          for (let k = 0; k < n; k++) {
            const l = cur;
            const e = l + r.int(0, 6);
            v.push([l, e]);
            cur = e + 1 + r.int(0, 3);
          }
          return v;
        }
        const na = r.int(0, 10);
        const nb = r.int(0, 10);
        const a = makeList(na, r.int(0, 3));
        const b = makeList(nb, r.int(0, 5));
        return [a, b];
      },
      edges: [
        [[[0, 2], [5, 10], [13, 23], [24, 25]], [[1, 5], [8, 12], [15, 24], [25, 26]]],
        [[[1, 3]], [[2, 4]]],
        [[], [[1, 2]]],
        [[[1, 2]], [[3, 4]]],
        [[[1, 5]], [[2, 3]]]
      ],
      cpp: `vector<vector<int>> interval_intersection(vector<vector<int>>& a, vector<vector<int>>& b) {
    vector<vector<int>> out;
    int i = 0, j = 0;
    int n = (int)a.size(), m = (int)b.size();
    while (i < n && j < m) {
        // 两个区间的交集是 [较大的左端点, 较小的右端点]
        int lo = a[i][0] > b[j][0] ? a[i][0] : b[j][0];
        int hi = a[i][1] < b[j][1] ? a[i][1] : b[j][1];
        if (lo <= hi) {
            vector<int> seg;
            seg.push_back(lo);
            seg.push_back(hi);
            out.push_back(seg);
        }
        // 谁的右端点小，谁先耗尽，指针后移
        if (a[i][1] < b[j][1]) i++;
        else j++;
    }
    return out;
}`,
      py: `def interval_intersection(a, b):
    out = []
    i = j = 0
    while i < len(a) and j < len(b):
        # 两个区间的交集是 [较大的左端点, 较小的右端点]
        lo = max(a[i][0], b[j][0])
        hi = min(a[i][1], b[j][1])
        if lo <= hi:
            out.append([lo, hi])
        # 右端点小的那个区间不可能再和后面有交集了，指针后移
        if a[i][1] < b[j][1]:
            i += 1
        else:
            j += 1
    return out`,
      idea: ["两个列表都已经排好序，用双指针 `i`、`j` 同步扫描。", "每步取两个区间的交集：左端点取较大者，右端点取较小者，只要左端点不超过右端点就收集起来。", "右端点较小的那个区间已经贡献完所有可能交集，把它的指针后移。"],
      time: "O(n + m)",
      space: "O(1)",
      methodName: "双指针扫描"
    },
    {
      id: "gi-insert-and-merge-interval",
      title: "插入新区间并合并结果",
      difficulty: "中等",
      fn: "insert_and_merge_interval",
      params: [["intervals", "int[][]"], ["new_interval", "int[]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个按左端点升序排列、内部互不重叠的区间列表 `intervals`，以及一个新的闭区间 `new_interval`。请把新区间插入列表，并把所有**有交集或端点相接**的区间合并，返回合并后的列表（按左端点升序）。",
      constraints: ["0 <= intervals.length <= 20", "0 <= intervals[i][0] <= intervals[i][1] <= 10^9", "new_interval.length == 2 且 new_interval[0] <= new_interval[1]"],
      notes: ["[2,5] 与 [1,3]、[6,9] 里的 [1,3] 有交集，合并后是 [[1,5],[6,9]]。", "原列表为空，插入后就是它自己。", "新区间 [4,8] 与 [3,5]、[6,7]、[8,10] 连成一片，合并成 [3,10]。"],
      gen: function (r, i) {
        const n = r.int(0, 20);
        const out = [];
        let cur = r.int(0, 2);
        for (let k = 0; k < n; k++) {
          const l = cur;
          const e = l + r.int(0, 4);
          out.push([l, e]);
          cur = e + 1 + r.int(0, 2);
        }
        const nl = r.int(0, cur + 3);
        return [out, [nl, nl + r.int(0, 5)]];
      },
      edges: [
        [[[1, 3], [6, 9]], [2, 5]],
        [[], [5, 7]],
        [[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]],
        [[[1, 2], [3, 4]], [5, 6]],
        [[[1, 5]], [2, 3]]
      ],
      cpp: `vector<vector<int>> insert_and_merge_interval(vector<vector<int>>& intervals, vector<int>& new_interval) {
    int n = (int)intervals.size();
    int m = n + 1;
    vector<int> l(m), r(m);
    for (int i = 0; i < n; i++) { l[i] = intervals[i][0]; r[i] = intervals[i][1]; }
    l[n] = new_interval[0];
    r[n] = new_interval[1];
    // 把新区间一起按左端点升序排序
    for (int i = 0; i < m; i++) {
        int best = i;
        for (int j = i + 1; j < m; j++) {
            if (l[j] < l[best] || (l[j] == l[best] && r[j] < r[best])) best = j;
        }
        int t = l[i]; l[i] = l[best]; l[best] = t;
        t = r[i]; r[i] = r[best]; r[best] = t;
    }
    vector<vector<int>> out;
    for (int i = 0; i < m; i++) {
        int k = (int)out.size() - 1;
        if (k >= 0 && (long long)l[i] <= out[k][1]) {
            // 左端点不比上一段右端点大，说明有交集或端点相接，直接合并
            if ((long long)r[i] > out[k][1]) out[k][1] = r[i];
        } else {
            vector<int> seg;
            seg.push_back(l[i]);
            seg.push_back(r[i]);
            out.push_back(seg);
        }
    }
    return out;
}`,
      py: `def insert_and_merge_interval(intervals, new_interval):
    # 把新区间一起按左端点升序排列
    merged = intervals + [new_interval]
    merged.sort(key=lambda x: (x[0], x[1]))
    out = []
    for l, r in merged:
        # 左端点不比上一段右端点大，说明有交集或端点相接，合并
        if out and l <= out[-1][1]:
            if r > out[-1][1]:
                out[-1][1] = r
        else:
            out.append([l, r])
    return out`,
      idea: ["把新区间塞进原列表，整体按左端点排序；原列表本身有序，新区间最多影响它附近几段。", "排序后从左往右合并：只要当前区间的左端点不超过上一段的右端点，就说明有交集或端点相接，把右端点扩展成两者较大值。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "排序后合并",
      challenge: "O(n log n)"
    },
    {
      id: "gi-earliest-max-overlap-time",
      title: "同时重叠区间最多的最早时刻",
      difficulty: "中等",
      fn: "earliest_max_overlap_time",
      params: [["intervals", "int[][]"]],
      ret: "long long",
      cases: 32,
      intro: "给定若干闭区间 `intervals`。设某一时刻最多有 `c` 个区间同时覆盖它。请返回覆盖数达到 `c` 的**最早时刻**（含端点，坐标都是整数）。没有区间时返回 0。",
      constraints: ["0 <= intervals.length <= 30", "0 <= intervals[i][0] <= intervals[i][1] <= 10^9"],
      notes: ["时刻 3 起三个区间同时覆盖，所以答案是 3。", "时刻 2 同时被两个区间覆盖，答案是 2。", "最多只有 1 个区间同时覆盖，最早能满足的时刻是 1。"],
      gen: function (r, i) {
        const n = r.int(0, 30);
        const mode = i % 3;
        const out = [];
        for (let k = 0; k < n; k++) {
          let s, len;
          if (mode === 0) { s = r.int(0, 40); len = r.int(0, 12); }
          else if (mode === 1) { s = r.int(0, 200); len = r.int(0, 60); }
          else { s = r.int(0, 1000000000); len = r.int(0, 1000000); }
          out.push([s, s + len]);
        }
        return [out];
      },
      edges: [
        [[[1, 5], [2, 6], [3, 7]]],
        [[[0, 2], [2, 4]]],
        [[[5, 6], [1, 2]]],
        [[]],
        [[[1, 1]]],
        [[[1, 3], [5, 7]]]
      ],
      cpp: `long long earliest_max_overlap_time(vector<vector<int>>& intervals) {
    int n = (int)intervals.size();
    int m = 2 * n;
    // 扫描线事件：区间 [l, r] 在 l 处覆盖数 +1，在 r+1 处 -1
    vector<int> pos(m), delta(m);
    for (int i = 0; i < n; i++) {
        pos[2 * i] = intervals[i][0];
        delta[2 * i] = 1;
        pos[2 * i + 1] = intervals[i][1] + 1;
        delta[2 * i + 1] = -1;
    }
    for (int i = 0; i < m; i++) {
        int best = i;
        for (int j = i + 1; j < m; j++) if (pos[j] < pos[best]) best = j;
        int t = pos[i]; pos[i] = pos[best]; pos[best] = t;
        t = delta[i]; delta[i] = delta[best]; delta[best] = t;
    }
    int cov = 0;
    int bestCov = 0;
    long long bestX = 0;
    int i = 0;
    while (i < m) {
        int x = pos[i];
        // 同一坐标的事件一起结算，得到该坐标处的覆盖数
        while (i < m && pos[i] == x) { cov += delta[i]; i++; }
        if (cov > bestCov) {
            bestCov = cov;
            bestX = x;
        }
    }
    return bestX;
}`,
      py: `def earliest_max_overlap_time(intervals):
    # 扫描线：区间 [l, r] 在 l 处 +1，在 r+1 处 -1
    events = []
    for l, r in intervals:
        events.append((l, 1))
        events.append((r + 1, -1))
    events.sort()
    cov = 0
    best_cov = 0
    best_x = 0
    i = 0
    while i < len(events):
        x = events[i][0]
        # 同一坐标的事件一起结算
        while i < len(events) and events[i][0] == x:
            cov += events[i][1]
            i += 1
        if cov > best_cov:
            best_cov = cov
            best_x = x
    return best_x`,
      idea: ["用扫描线把区间拆成「左端点覆盖数 +1、右端点右边一位 -1」的事件，按坐标排序。", "从左往右扫，把同一坐标的事件一起结算，得到这个坐标处的覆盖数。", "第一次出现更大的覆盖数时，这个坐标就是答案（之后再出现同样大的覆盖数已经更晚）。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "扫描线",
      challenge: "O(n log n)"
    },
    {
      id: "gi-can-tile-range",
      title: "区间能否无缝铺满目标段",
      difficulty: "简单",
      fn: "can_tile_range",
      params: [["intervals", "int[][]"], ["target", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定若干闭区间 `intervals` 和一个目标值 `target`（`0 <= target`）。请判断这些区间的并集能否**无缝覆盖** `[0, target]` 这一整段：区间之间可以重叠，也可以端点相接，但中间不能有断点。能覆盖返回 `true`，否则返回 `false`。",
      constraints: ["0 <= intervals.length <= 20", "0 <= intervals[i][0] <= intervals[i][1] <= 10^9", "0 <= target <= 10^9"],
      notes: ["三段首尾相接，中间没有断点，返回 true。", "[0,2] 与 [3,5] 在 2 到 3 之间断开，返回 false。", "没有任何区间从 0 开始，无法覆盖 [0,3]，返回 false。"],
      gen: function (r, i) {
        const target = r.int(0, 30);
        const n = r.int(0, 20);
        const mode = i % 3;
        const out = [];
        if (mode === 0) {
          // 造一条从 0 开始的连续链
          let cur = 0;
          while (cur <= target) {
            const e = Math.min(cur + r.int(0, 4), target);
            out.push([cur, e]);
            cur = e + 1;
            if (out.length >= 4) break;
          }
          for (let k = 0; k < n; k++) {
            const s = r.int(0, target + 5);
            out.push([s, s + r.int(0, 6)]);
          }
        } else {
          for (let k = 0; k < n; k++) {
            const s = r.int(0, 30);
            out.push([s, s + r.int(0, 8)]);
          }
        }
        return [out, target];
      },
      edges: [
        [[[0, 2], [2, 5], [5, 7]], 7],
        [[[0, 2], [3, 5]], 5],
        [[[1, 3]], 3],
        [[], 0],
        [[[0, 0]], 0],
        [[[0, 5]], 3]
      ],
      cpp: `bool can_tile_range(vector<vector<int>>& intervals, int target) {
    int n = (int)intervals.size();
    vector<int> l(n), r(n);
    for (int i = 0; i < n; i++) { l[i] = intervals[i][0]; r[i] = intervals[i][1]; }
    // 按左端点升序排序
    for (int i = 0; i < n; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (l[j] < l[best] || (l[j] == l[best] && r[j] < r[best])) best = j;
        }
        int t = l[i]; l[i] = l[best]; l[best] = t;
        t = r[i]; r[i] = r[best]; r[best] = t;
    }
    long long reach = -1;  // 已经连续覆盖到的最右位置，-1 表示还没覆盖任何位置
    for (int i = 0; i < n; i++) {
        if (reach < 0) {
            // 第一段必须从 0 开始，否则 0 就漏了
            if (l[i] > 0) return false;
            reach = r[i];
        } else if ((long long)l[i] <= reach) {
            if ((long long)r[i] > reach) reach = r[i];
        }
    }
    return reach >= (long long)target;
}`,
      py: `def can_tile_range(intervals, target):
    # 按左端点升序排列
    order = sorted(intervals, key=lambda x: (x[0], x[1]))
    reach = None   # 已经连续覆盖到的最右位置
    for l, r in order:
        if reach is None:
            # 第一段必须从 0 开始，否则 0 就漏了
            if l > 0:
                return False
            reach = r
        elif l <= reach:
            if r > reach:
                reach = r
    if reach is None:
        return False
    return reach >= target`,
      idea: ["按左端点排序后从左往右扫，维护「已经连续覆盖到的最右位置」`reach`。", "如果下一段的左端点不超过 `reach`，说明它能接上，把 `reach` 向右扩展；如果超过，就出现了断点，直接返回 `false`。", "最后检查 `reach` 是否已经达到 `target`；另外第一段必须从 0 开始。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "排序后扫描",
      challenge: "O(n log n)"
    },
    {
      id: "gi-is-conflict-free",
      title: "会议安排是否互不冲突",
      difficulty: "简单",
      fn: "is_conflict_free",
      params: [["intervals", "int[][]"]],
      ret: "bool",
      cases: 32,
      intro: "给定若干会议的时间段 `intervals`，每个会议用闭区间 `[start, end]` 表示。约定一个会议在 `end` 时刻结束、另一个会议在 `end` 时刻开始，两者**不冲突**，可以放在同一间会议室。请判断所有会议是否**互不冲突**：是则返回 `true`，只要有任意两个会议的时间有重叠就返回 `false`。",
      constraints: ["0 <= intervals.length <= 30", "0 <= intervals[i][0] < intervals[i][1] <= 10^9"],
      notes: ["三个会议首尾相接，互不冲突，返回 true。", "[1,3] 与 [2,4] 在 2 到 3 之间重叠，返回 false。", "没有会议，当然互不冲突。"],
      gen: function (r, i) {
        const n = r.int(0, 30);
        const mode = i % 3;
        const out = [];
        if (mode === 0) {
          for (let k = 0; k < n; k++) {
            const s = r.int(0, 40);
            out.push([s, s + r.int(1, 8)]);
          }
        } else if (mode === 1) {
          // 造一组保证互不冲突的会议
          let cur = r.int(0, 2);
          for (let k = 0; k < n; k++) {
            const s = cur + r.int(0, 3);
            const e = s + r.int(1, 4);
            out.push([s, e]);
            cur = e;
          }
        } else {
          for (let k = 0; k < n; k++) {
            const s = r.int(0, 20);
            out.push([s, s + r.int(1, 10)]);
          }
        }
        return [out];
      },
      edges: [
        [[[1, 2], [2, 3], [4, 5]]],
        [[[1, 3], [2, 4]]],
        [[]],
        [[[1, 2]]],
        [[[1, 5], [2, 3]]],
        [[[1, 2], [3, 4], [4, 5]]]
      ],
      cpp: `bool is_conflict_free(vector<vector<int>>& intervals) {
    int n = (int)intervals.size();
    if (n <= 1) return true;
    vector<int> l(n), r(n);
    for (int i = 0; i < n; i++) { l[i] = intervals[i][0]; r[i] = intervals[i][1]; }
    // 按左端点升序排序
    for (int i = 0; i < n; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (l[j] < l[best] || (l[j] == l[best] && r[j] < r[best])) best = j;
        }
        int t = l[i]; l[i] = l[best]; l[best] = t;
        t = r[i]; r[i] = r[best]; r[best] = t;
    }
    int maxEnd = r[0];
    for (int i = 1; i < n; i++) {
        // 左端点小于之前出现过的最大右端点，说明有重叠
        if (l[i] < maxEnd) return false;
        if (r[i] > maxEnd) maxEnd = r[i];
    }
    return true;
}`,
      py: `def is_conflict_free(intervals):
    # 按左端点升序排列
    order = sorted(intervals, key=lambda x: (x[0], x[1]))
    max_end = None
    for l, r in order:
        # 左端点小于之前出现过的最大右端点，说明和前面某个会议重叠
        if max_end is not None and l < max_end:
            return False
        if max_end is None or r > max_end:
            max_end = r
    return True`,
      idea: ["按开始时间排序，这样只需要关心「之前出现过的最大结束时刻」。", "如果当前会议的开始时刻小于这个最大结束时刻，说明它和前一个还没结束的会议重叠，立刻返回 `false`；否则更新最大结束时刻继续扫。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "排序后扫描",
      challenge: "O(n log n)"
    },
    {
      id: "gi-count-intersecting-pairs",
      title: "相交的区间对数统计",
      difficulty: "简单",
      fn: "count_intersecting_pairs",
      params: [["intervals", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定若干闭区间 `intervals`。请统计有多少对下标 `(i, j)` 满足 `i < j` 且两个区间**相交**。约定两个闭区间只要有一个公共点就算相交，所以 `[1,2]` 与 `[2,3]` 在点 2 相交。",
      constraints: ["0 <= intervals.length <= 40", "0 <= intervals[i][0] <= intervals[i][1] <= 10^9"],
      notes: ["(0,1) 在点 2 相交，(1,2) 在点 3 相交，(0,2) 不相交，共 2 对。", "(0,1) 与 (0,2) 都相交，共 2 对。", "两个区间离得很远，没有相交对。"],
      gen: function (r, i) {
        const n = r.int(0, 20);
        const out = [];
        const mode = i % 3;
        for (let k = 0; k < n; k++) {
          let s, len;
          if (mode === 0) { s = r.int(0, 20); len = r.int(0, 8); }
          else if (mode === 1) { s = r.int(0, 8); len = r.int(0, 3); }
          else { s = r.int(0, 40); len = r.int(0, 15); }
          out.push([s, s + len]);
        }
        return [out];
      },
      edges: [
        [[[1, 2], [2, 3], [3, 4]]],
        [[[1, 5], [2, 3], [4, 6]]],
        [[[1, 2], [3, 4]]],
        [[]],
        [[[1, 5]]],
        [[[1, 1], [1, 1]]]
      ],
      cpp: `int count_intersecting_pairs(vector<vector<int>>& intervals) {
    int n = (int)intervals.size();
    long long cnt = 0;
    // 规模很小，直接枚举所有下标对
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            // 两个闭区间相交 <=> 一个的左端点不超过另一个的右端点，两个方向都成立
            if ((long long)intervals[i][0] <= intervals[j][1] &&
                (long long)intervals[j][0] <= intervals[i][1]) cnt++;
        }
    }
    return (int)cnt;
}`,
      py: `def count_intersecting_pairs(intervals):
    n = len(intervals)
    cnt = 0
    # 规模很小，直接枚举所有下标对
    for i in range(n):
        for j in range(i + 1, n):
            # 两个闭区间相交：互相的左端点都不超过对方的右端点
            if intervals[i][0] <= intervals[j][1] and intervals[j][0] <= intervals[i][1]:
                cnt += 1
    return cnt`,
      idea: ["数据量很小，直接枚举所有 `i < j` 的下标对。", "两个闭区间相交的充要条件是：第一个的左端点不超过第二个的右端点，并且第二个的左端点也不超过第一个的右端点。", "满足条件就把计数加一。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举下标对"
    },
    {
      id: "gi-query-cover-counts",
      title: "查询各时刻的区间覆盖数",
      difficulty: "中等",
      fn: "query_cover_counts",
      params: [["intervals", "int[][]"], ["queries", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定若干闭区间 `intervals` 和若干查询时刻 `queries`。对每个查询时刻，请回答有多少个区间覆盖它（点在闭区间内，含端点）。返回一个与 `queries` 等长的数组，第 `i` 项是 `queries[i]` 的答案。",
      constraints: ["0 <= intervals.length <= 15", "0 <= queries.length <= 15", "0 <= intervals[i][0] <= intervals[i][1] <= 10^9", "0 <= queries[i] <= 10^9"],
      notes: ["时刻 1 只有 [1,3] 覆盖；时刻 3 有 [1,3] 和 [2,5]；时刻 4 有 [2,5] 和 [4,6]；时刻 7 没有区间覆盖。", "查询 0 没有区间覆盖，查询 1 被 [1,2] 覆盖，查询 3 没有。", "没有区间时，所有答案都是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 15);
        const m = r.int(0, 15);
        const intervals = [];
        for (let k = 0; k < n; k++) {
          const s = r.int(0, 20);
          intervals.push([s, s + r.int(0, 8)]);
        }
        const queries = r.arr(m, 0, 20);
        return [intervals, queries];
      },
      edges: [
        [[[1, 3], [2, 5], [4, 6]], [1, 3, 4, 7]],
        [[[1, 2]], [0, 1, 3]],
        [[], [5]],
        [[], []],
        [[[1, 1], [1, 1]], [1]],
        [[[2, 3]], []]
      ],
      cpp: `vector<int> query_cover_counts(vector<vector<int>>& intervals, vector<int>& queries) {
    vector<int> out;
    // 区间和查询都很小，对每个查询直接数一遍
    for (int qi = 0; qi < (int)queries.size(); qi++) {
        int cnt = 0;
        for (int k = 0; k < (int)intervals.size(); k++) {
            if (intervals[k][0] <= queries[qi] && queries[qi] <= intervals[k][1]) cnt++;
        }
        out.push_back(cnt);
    }
    return out;
}`,
      py: `def query_cover_counts(intervals, queries):
    out = []
    # 数据量很小，对每个查询直接数一遍
    for q in queries:
        cnt = 0
        for l, r in intervals:
            if l <= q <= r:
                cnt += 1
        out.append(cnt)
    return out`,
      idea: ["数据量很小，对每个查询时刻直接遍历所有区间，统计覆盖它的区间个数。", "判断条件就是 `l <= q <= r`，端点也算覆盖。", "把所有查询的答案按顺序收集成数组返回。"],
      time: "O(n * q)",
      space: "O(q)",
      methodName: "逐查询枚举"
    },
    {
      id: "gi-max-disjoint-with-gap",
      title: "至少留出间隔的最多区间数",
      difficulty: "中等",
      fn: "max_disjoint_with_gap",
      params: [["intervals", "int[][]"], ["gap", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定若干闭区间 `intervals` 和一个非负整数 `gap`。请挑出尽量多的区间，要求任意两个被选中的区间之间**至少空出 `gap` 个时间单位**：即后一个区间的左端点不小于前一个区间的右端点加 `gap`。返回最多能挑出的区间个数。",
      constraints: ["0 <= intervals.length <= 35", "0 <= intervals[i][0] <= intervals[i][1] <= 10^9", "0 <= gap <= 10^9"],
      notes: ["`gap = 1`：选了 [1,2] 之后要等到 3 才能再选，正好能选 [3,4]，共 2 个。", "`gap = 0` 时端点相接就行，三个区间都能选。", "按右端点排序后先选 [2,3]，[1,5] 与它重叠，最多只选 1 个。"],
      gen: function (r, i) {
        const n = r.int(0, 35);
        const gap = r.int(0, 4);
        const mode = i % 3;
        const out = [];
        for (let k = 0; k < n; k++) {
          let s, len;
          if (mode === 0) { s = r.int(0, 40); len = r.int(0, 12); }
          else if (mode === 1) { s = r.int(0, 20) * 2; len = r.int(0, 6); }
          else { s = r.int(0, 60); len = r.int(0, 18); }
          out.push([s, s + len]);
        }
        return [out, gap];
      },
      edges: [
        [[[1, 2], [2, 3], [3, 4]], 1],
        [[[1, 2], [2, 3], [3, 4]], 0],
        [[[1, 5], [2, 3]], 0],
        [[], 2],
        [[[5, 6]], 3],
        [[[1, 3], [4, 6], [7, 9]], 1]
      ],
      cpp: `int max_disjoint_with_gap(vector<vector<int>>& intervals, int gap) {
    int n = (int)intervals.size();
    vector<int> l(n), r(n);
    for (int i = 0; i < n; i++) { l[i] = intervals[i][0]; r[i] = intervals[i][1]; }
    // 按右端点升序排序
    for (int i = 0; i < n; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (r[j] < r[best] || (r[j] == r[best] && l[j] < l[best])) best = j;
        }
        int t = l[i]; l[i] = l[best]; l[best] = t;
        t = r[i]; r[i] = r[best]; r[best] = t;
    }
    int cnt = 0;
    bool first = true;
    long long lastEnd = 0;
    for (int i = 0; i < n; i++) {
        // 后一个区间必须等上一个区间结束、再空出 gap 之后才能开始
        if (first || (long long)l[i] >= lastEnd + gap) {
            cnt++;
            lastEnd = r[i];
            first = false;
        }
    }
    return cnt;
}`,
      py: `def max_disjoint_with_gap(intervals, gap):
    # 按右端点升序排列
    order = sorted(intervals, key=lambda x: (x[1], x[0]))
    cnt = 0
    last_end = None
    for s, e in order:
        # 后一个区间的左端点至少要比上一个右端点晚 gap
        if last_end is None or s >= last_end + gap:
            cnt += 1
            last_end = e
    return cnt`,
      idea: ["这还是活动选择贪心：按右端点从小到大排序，优先选结束早的。", "唯一的区别是选中一个区间后，下一个区间的左端点必须不小于 `上一个右端点 + gap`；`gap = 0` 时退化成普通的不重叠选择。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "带间隔的活动选择",
      challenge: "O(n log n)"
    },
    {
      id: "gi-assign-meeting-rooms",
      title: "每场会议分配的房间编号",
      difficulty: "困难",
      fn: "assign_meeting_rooms",
      params: [["intervals", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "有若干会议，每个会议用 `[start, end]` 表示。现在有编号从 1 开始的无限多间会议室，按如下规则依次安排（会议按开始时间升序处理，开始时间相同的按输入顺序处理）：能复用已结束的房间就选编号最小的那间（结束时刻等于开始时刻也算已结束）；否则新开一间，编号取当前最大编号加一。请返回按**输入顺序**排列的每场会议分配到的房间编号数组。",
      constraints: ["0 <= intervals.length <= 30", "0 <= intervals[i][0] < intervals[i][1] <= 10^9"],
      notes: ["[1,10] 先占 1 号房；[2,3] 时 1 号房没空，新开 2 号房；[3,4] 时 2 号房正好 3 点结束，复用 2 号房。", "三段首尾相接，都能复用 1 号房。", "按开始时间处理时 [1,2] 先于 [5,6]，两者都分到 1 号房，结果按输入顺序排列仍是 [1,1]。"],
      gen: function (r, i) {
        const n = r.int(0, 30);
        const mode = i % 3;
        const out = [];
        for (let k = 0; k < n; k++) {
          let s, len;
          if (mode === 0) { s = r.int(0, 40); len = r.int(1, 8); }
          else if (mode === 1) { s = r.int(0, 15); len = r.int(1, 4); }
          else { s = r.int(0, 30); len = r.int(1, 12); }
          out.push([s, s + len]);
        }
        return [out];
      },
      edges: [
        [[[1, 10], [2, 3], [3, 4]]],
        [[[1, 2], [2, 3], [3, 4]]],
        [[[5, 6], [1, 2]]],
        [[]],
        [[[1, 2], [1, 2]]],
        [[[1, 3], [2, 4], [5, 6]]]
      ],
      cpp: `vector<int> assign_meeting_rooms(vector<vector<int>>& intervals) {
    int n = (int)intervals.size();
    vector<int> idx(n);
    for (int i = 0; i < n; i++) idx[i] = i;
    // 按开始时间升序排序，开始时间相同按原输入顺序
    for (int i = 0; i < n; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            int sj = intervals[idx[j]][0], sb = intervals[idx[best]][0];
            if (sj < sb || (sj == sb && idx[j] < idx[best])) best = j;
        }
        int t = idx[i]; idx[i] = idx[best]; idx[best] = t;
    }
    vector<int> roomEnd;   // roomEnd[r] 表示第 r+1 号房间当前占用到什么时候
    vector<int> ans(n, 0);
    for (int k = 0; k < n; k++) {
        int id = idx[k];
        int s = intervals[id][0], e = intervals[id][1];
        int pick = -1;
        // 从小编号开始找第一间已经空出来的房间
        for (int room = 0; room < (int)roomEnd.size(); room++) {
            if (roomEnd[room] <= s) { pick = room; break; }
        }
        if (pick < 0) {
            roomEnd.push_back(e);
            ans[id] = (int)roomEnd.size();   // 新房间编号 = 当前房间数
        } else {
            roomEnd[pick] = e;
            ans[id] = pick + 1;
        }
    }
    return ans;
}`,
      py: `def assign_meeting_rooms(intervals):
    n = len(intervals)
    # 按开始时间升序，开始时间相同按原输入顺序
    order = sorted(range(n), key=lambda k: (intervals[k][0], k))
    room_end = []      # room_end[r] = 第 r+1 号房间占用到什么时候
    ans = [0] * n
    for k in order:
        s, e = intervals[k]
        pick = -1
        # 从小编号开始找第一间已经空出来的房间
        for room in range(len(room_end)):
            if room_end[room] <= s:
                pick = room
                break
        if pick < 0:
            room_end.append(e)
            ans[k] = len(room_end)   # 新房间编号 = 当前房间数
        else:
            room_end[pick] = e
            ans[k] = pick + 1
    return ans`,
      idea: ["先按开始时间排序处理会议（开始时间相同按输入顺序），并把答案写回原下标。", "维护一个数组记录每间房当前的结束时刻。每场会议来临时，从小编号开始找第一间「结束时刻不超过开始时刻」的房间复用；找不到就新开一间，编号为当前房间数加一。", "这样既尽量复用房间，又满足「选编号最小的可用房间」的规则。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "按开始时间 + 最小可用房间"
    },
    {
      id: "gi-can-pick-k-disjoint",
      title: "能否挑出K个不重叠区间",
      difficulty: "简单",
      fn: "can_pick_k_disjoint",
      params: [["intervals", "int[][]"], ["k", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定若干闭区间 `intervals` 和一个整数 `k`。请判断能否从中挑出 `k` 个区间，使它们两两**不重叠**（端点相接算不重叠）。能挑出返回 `true`，否则返回 `false`；`k = 0` 时总是返回 `true`。",
      constraints: ["0 <= intervals.length <= 30", "0 <= k <= 30", "0 <= intervals[i][0] <= intervals[i][1] <= 10^9"],
      notes: ["三个区间首尾相接，能挑出 3 个，返回 true。", "[1,5] 与 [2,6] 重叠，最多只能挑 1 个，挑不出 2 个，返回 false。", "没有区间时也挑不出 1 个，返回 false。"],
      gen: function (r, i) {
        const n = r.int(0, 30);
        const mode = i % 3;
        const out = [];
        for (let k = 0; k < n; k++) {
          let s, len;
          if (mode === 0) { s = r.int(0, 40); len = r.int(0, 10); }
          else if (mode === 1) { s = r.int(0, 15); len = r.int(0, 4); }
          else { s = r.int(0, 60); len = r.int(0, 18); }
          out.push([s, s + len]);
        }
        return [out, r.int(0, 4)];
      },
      edges: [
        [[[1, 2], [2, 3], [3, 4]], 3],
        [[[1, 5], [2, 6]], 2],
        [[], 0],
        [[[1, 2]], 1],
        [[[1, 2]], 2],
        [[[1, 2], [1, 2]], 2]
      ],
      cpp: `bool can_pick_k_disjoint(vector<vector<int>>& intervals, int k) {
    if (k <= 0) return true;
    int n = (int)intervals.size();
    vector<int> l(n), r(n);
    for (int i = 0; i < n; i++) { l[i] = intervals[i][0]; r[i] = intervals[i][1]; }
    // 按右端点升序排序
    for (int i = 0; i < n; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (r[j] < r[best] || (r[j] == r[best] && l[j] < l[best])) best = j;
        }
        int t = l[i]; l[i] = l[best]; l[best] = t;
        t = r[i]; r[i] = r[best]; r[best] = t;
    }
    int cnt = 0;
    bool first = true;
    int lastEnd = 0;
    for (int i = 0; i < n; i++) {
        if (first || l[i] >= lastEnd) {
            cnt++;
            lastEnd = r[i];
            first = false;
            if (cnt >= k) return true;   // 已经凑够 k 个
        }
    }
    return false;
}`,
      py: `def can_pick_k_disjoint(intervals, k):
    if k <= 0:
        return True
    # 按右端点升序排列
    order = sorted(intervals, key=lambda x: (x[1], x[0]))
    cnt = 0
    last_end = None
    for s, e in order:
        if last_end is None or s >= last_end:
            cnt += 1
            last_end = e
            if cnt >= k:
                return True   # 已经凑够 k 个
    return False`,
      idea: ["把「最多能挑几个」算出来，再和 `k` 比较即可。", "按右端点排序做活动选择贪心；一旦已经挑够 `k` 个就立刻返回 `true`，扫完还不够则返回 `false`。", "`k = 0` 时不需要挑任何区间，直接返回 `true`。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "活动选择判定",
      challenge: "O(n log n)"
    },
    {
      id: "gi-count-merge-groups",
      title: "间隔不超过K时能合并成几段",
      difficulty: "中等",
      fn: "count_merge_groups",
      params: [["intervals", "int[][]"], ["gap", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定若干闭区间 `intervals` 和一个非负整数 `gap`。如果两个区间之间的空隙不超过 `gap`，即后一个区间的左端点不大于前一个区间的右端点加 `gap`，就把它们归入同一组并继续向后延伸。请返回按这个规则最终能划分出的**组数**（组与组之间的空隙严格大于 `gap`）。",
      constraints: ["0 <= intervals.length <= 30", "0 <= intervals[i][0] <= intervals[i][1] <= 10^9", "0 <= gap <= 10^9"],
      notes: ["前两段的空隙是 1，不超过 `gap = 1`，合并成一组；10 到 5 的空隙是 5，另起一组，共 2 组。", "空隙正好是 2，不超过 `gap = 2`，两段合并成一组。", "没有区间时组数是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 30);
        const gap = r.int(0, 5);
        const mode = i % 3;
        const out = [];
        for (let k = 0; k < n; k++) {
          let s, len;
          if (mode === 0) { s = r.int(0, 40); len = r.int(0, 12); }
          else if (mode === 1) { s = r.int(0, 20); len = r.int(0, 5); }
          else { s = r.int(0, 60); len = r.int(0, 18); }
          out.push([s, s + len]);
        }
        return [out, gap];
      },
      edges: [
        [[[1, 2], [3, 5], [10, 12]], 1],
        [[[1, 2], [4, 5]], 2],
        [[], 3],
        [[[1, 2], [2, 3], [4, 5]], 0],
        [[[1, 10]], 5],
        [[[1, 2], [5, 6], [9, 10]], 3]
      ],
      cpp: `int count_merge_groups(vector<vector<int>>& intervals, int gap) {
    int n = (int)intervals.size();
    if (n == 0) return 0;
    vector<int> l(n), r(n);
    for (int i = 0; i < n; i++) { l[i] = intervals[i][0]; r[i] = intervals[i][1]; }
    // 按左端点升序排序
    for (int i = 0; i < n; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (l[j] < l[best] || (l[j] == l[best] && r[j] < r[best])) best = j;
        }
        int t = l[i]; l[i] = l[best]; l[best] = t;
        t = r[i]; r[i] = r[best]; r[best] = t;
    }
    int groups = 1;
    long long curEnd = r[0];   // 当前这一组的右端点
    for (int i = 1; i < n; i++) {
        // 空隙不超过 gap，就并入当前组并把右端点向右扩
        if ((long long)l[i] <= curEnd + gap) {
            if ((long long)r[i] > curEnd) curEnd = r[i];
        } else {
            groups++;
            curEnd = r[i];
        }
    }
    return groups;
}`,
      py: `def count_merge_groups(intervals, gap):
    if not intervals:
        return 0
    # 按左端点升序排列
    order = sorted(intervals, key=lambda x: (x[0], x[1]))
    groups = 1
    cur_end = order[0][1]   # 当前这一组的右端点
    for l, r in order[1:]:
        # 空隙不超过 gap，就并入当前组
        if l <= cur_end + gap:
            if r > cur_end:
                cur_end = r
        else:
            groups += 1
            cur_end = r
    return groups`,
      idea: ["按左端点排序后从左往右扫描，维护当前这一组的右端点 `curEnd`。", "如果下一个区间的左端点不大于 `curEnd + gap`，说明它和当前组的空隙不超过 `gap`，并入当前组；否则空隙太大，组数加一并开始新的一组。", "区间之间允许重叠，所以并入时把 `curEnd` 更新为两者右端点的较大值。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "排序后按空隙分组",
      challenge: "O(n log n)"
    },
    {
      id: "gi-longest-idle-gap",
      title: "忙碌日程里的最长空闲段",
      difficulty: "中等",
      fn: "longest_idle_gap",
      params: [["busy", "int[][]"], ["total", "int"]],
      ret: "long long",
      cases: 32,
      intro: "一天的时间范围是 `[0, total]`，其中 `busy` 记录若干忙碌时段，每个时段用闭区间 `[l, r]` 表示（都落在 `[0, total]` 内）。一个忙碌时段占用的长度是 `r - l`。请返回这段时间里**最长的一段连续空闲时间**的长度；如果整段都在忙，返回 0。",
      constraints: ["0 <= busy.length <= 25", "0 <= busy[i][0] <= busy[i][1] <= total <= 10^9"],
      notes: ["空闲段是 [0,1]、[3,5]、[7,10]，最长的是 3。", "从 0 忙到 10，没有空闲时间，返回 0。", "没有任何忙碌时段，整段 5 都是空闲的。"],
      gen: function (r, i) {
        const total = r.int(0, 30);
        const n = r.int(0, 25);
        const mode = i % 3;
        const out = [];
        for (let k = 0; k < n; k++) {
          let l, e;
          if (mode === 0) {
            l = r.int(0, total);
            e = Math.min(l + r.int(0, 8), total);
          } else if (mode === 1) {
            // 造互不重叠的忙碌段
            const step = Math.floor((total + 1) / Math.max(1, n));
            l = Math.min(total, k * step + r.int(0, Math.max(0, step - 1)));
            e = Math.min(total, l + r.int(0, Math.max(0, step - 1)));
          } else {
            l = r.int(0, total);
            e = Math.min(l + r.int(0, 12), total);
          }
          out.push([l, e]);
        }
        return [out, total];
      },
      edges: [
        [[[1, 3], [5, 7]], 10],
        [[[0, 10]], 10],
        [[], 5],
        [[[0, 2], [8, 10]], 10],
        [[[5, 5]], 5],
        [[[0, 4]], 4]
      ],
      cpp: `long long longest_idle_gap(vector<vector<int>>& busy, int total) {
    int n = (int)busy.size();
    vector<int> l(n), r(n);
    for (int i = 0; i < n; i++) { l[i] = busy[i][0]; r[i] = busy[i][1]; }
    // 按左端点升序排序
    for (int i = 0; i < n; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (l[j] < l[best] || (l[j] == l[best] && r[j] < r[best])) best = j;
        }
        int t = l[i]; l[i] = l[best]; l[best] = t;
        t = r[i]; r[i] = r[best]; r[best] = t;
    }
    long long bestGap = 0;
    long long cur = 0;   // 已经处理到的位置，cur 左边都被忙碌段覆盖
    for (int i = 0; i < n; i++) {
        if ((long long)l[i] > cur) {
            long long gap = l[i] - cur;
            if (gap > bestGap) bestGap = gap;
        }
        if ((long long)r[i] > cur) cur = r[i];
    }
    if ((long long)total - cur > bestGap) bestGap = total - cur;
    return bestGap;
}`,
      py: `def longest_idle_gap(busy, total):
    # 按左端点升序排列
    order = sorted(busy, key=lambda x: (x[0], x[1]))
    best_gap = 0
    cur = 0     # cur 左边都已经被忙碌段覆盖
    for l, r in order:
        if l > cur:
            gap = l - cur
            if gap > best_gap:
                best_gap = gap
        if r > cur:
            cur = r
    if total - cur > best_gap:
        best_gap = total - cur
    return best_gap`,
      idea: ["把忙碌时段按左端点排序，从左往右扫描，维护「已经连续忙碌到的位置」`cur`。", "如果当前忙碌段的左端点比 `cur` 大，说明中间有一段空闲 `[cur, l]`，长度为 `l - cur`，用它更新答案；然后把 `cur` 扩展到忙碌段右端点。", "扫描结束后，别忘了 `cur` 到 `total` 之间可能还有一段空闲。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "排序后扫描",
      challenge: "O(n log n)"
    },
    {
      id: "gi-max-profit-deadlines",
      title: "限时任务的最高总收益",
      difficulty: "困难",
      fn: "max_profit_deadlines",
      params: [["deadlines", "int[]"], ["profits", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "有 `deadlines.length` 个任务，每个任务都只需要 1 天完成。第 `i` 个任务的截止时间是 `deadlines[i]`（必须在第 `deadlines[i]` 天或更早完成，天数从 1 开始），完成它可获得 `profits[i]` 的收益。每天最多完成一个任务。请安排任务，使按时完成的任务收益总和最大，返回这个最大总收益。",
      constraints: ["0 <= deadlines.length == profits.length <= 40", "0 <= deadlines[i] <= 40", "1 <= profits[i] <= 10^4"],
      notes: ["先排收益 100（截止 2）到第 2 天，再排收益 27（截止 2）到第 1 天，总收益 127。", "两个任务都截止第 1 天，只能做一个，选收益 5 的。", "没有任务时收益为 0。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const mode = i % 3;
        let dl;
        if (mode === 0) dl = r.arr(n, 1, Math.max(1, n));
        else if (mode === 1) dl = r.arr(n, 1, 5);
        else dl = r.arr(n, 0, Math.max(1, n));
        const profits = r.arr(n, 1, 100);
        return [dl, profits];
      },
      edges: [
        [[2, 1, 2, 1], [100, 19, 27, 25]],
        [[1, 1], [5, 3]],
        [[], []],
        [[2, 2], [10, 20]],
        [[1, 2, 3], [5, 10, 15]],
        [[3, 3, 3], [1, 2, 3]]
      ],
      cpp: `long long max_profit_deadlines(vector<int>& deadlines, vector<int>& profits) {
    int n = (int)deadlines.size();
    vector<int> idx(n);
    for (int i = 0; i < n; i++) idx[i] = i;
    // 按收益从大到小排序（收益相同按截止时间从早到晚、再按原下标，保证结果确定）
    for (int i = 0; i < n; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            int ip = idx[j], ib = idx[best];
            bool better = false;
            if (profits[ip] != profits[ib]) better = profits[ip] > profits[ib];
            else if (deadlines[ip] != deadlines[ib]) better = deadlines[ip] < deadlines[ib];
            else better = ip < ib;
            if (better) best = j;
        }
        int t = idx[i]; idx[i] = idx[best]; idx[best] = t;
    }
    // 每个任务尽量放到「不晚于截止时间」的最晚空闲日
    vector<bool> used(n + 1, false);
    long long ans = 0;
    for (int k = 0; k < n; k++) {
        int id = idx[k];
        int d = deadlines[id];
        if (d > n) d = n;
        int slot = -1;
        for (int t = d; t >= 1; t--) {
            if (!used[t]) { slot = t; break; }
        }
        if (slot > 0) {
            used[slot] = true;
            ans += profits[id];
        }
    }
    return ans;
}`,
      py: `def max_profit_deadlines(deadlines, profits):
    n = len(deadlines)
    # 按收益降序排列（收益相同按截止时间升序、再按原下标，保证顺序确定）
    order = sorted(range(n), key=lambda k: (-profits[k], deadlines[k], k))
    used = [False] * (n + 1)
    ans = 0
    for idx in order:
        # 尽量放到不晚于截止时间的最晚空闲日
        d = min(deadlines[idx], n)
        while d >= 1 and used[d]:
            d -= 1
        if d >= 1:
            used[d] = True
            ans += profits[idx]
    return ans`,
      idea: ["收益高的任务更值得做，所以先按收益从大到小排序。", "每个任务尽量安排在不晚于其截止时间的最晚空闲日；如果这一天已经被更高收益的任务占了，就往前找空闲日。", "找不到任何空闲日就放弃这个任务。这样能把高收益任务尽量塞进时间表，总收益最大。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "按收益贪心",
      challenge: "O(n log n)"
    }
  ]
};
