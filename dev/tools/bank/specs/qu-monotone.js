/* 喵站 · 题库 spec · 队列 / 单调队列 25 题
 *
 * 覆盖：滑动窗口最大值 / 最小值 / 最大差值、窗口内第一个更大元素、窗口统计（下标、和、众数、
 *       出现次数、最小差值、不同值个数）、队列第 k 大、双端队列 / 最大查询队列 / 环形队列 /
 *       两栈实现队列的操作序列、约瑟夫环、任务调度、翻牌还原、受限长度的最大子数组和、银行排队。
 * 出题口径见 dev/tools/bank/README.md；自检命令：
 *   node dev/tools/bank/check.js dev/tools/bank/specs/qu-monotone.js
 */
module.exports = {
  topic: "队列",
  problems: [
    /* ================= 1. 滑动窗口最大值 ================= */
    {
      id: "qm-window-max",
      title: "滑动窗口最大值",
      difficulty: "中等",
      fn: "window_max_value",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个正整数 `k`，有一个大小为 `k` 的窗口从数组最左端开始，每次向右滑动一格。请返回窗口每滑动一格（含初始位置）时窗口内**最大值**组成的数组，共 `nums.length - k + 1` 个元素。",
      constraints: ["1 <= k <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["每个窗口都扫一遍是 O(n*k)，用单调队列可以让总代价降到 O(n)。"],
      notes: ["窗口依次是 [1,3,-1]、[3,-1,-3]、[-1,-3,5]、[-3,5,3]、[5,3,6]、[3,6,7]，最大值分别是 3、3、5、5、6、7。", "只有一个元素、窗口长度为 1，答案就是它自己。", "窗口长度为 2：[9,8] 最大值 9，[8,7] 最大值 8。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const k = r.int(1, n);
        const mode = i % 5;
        let v;
        if (mode === 0) v = r.arr(n, -1000, 1000);
        else if (mode === 1) v = r.arr(n, -1000000000, 1000000000);
        else if (mode === 2) { v = []; for (let t = 1; t <= n; t++) v.push(t); }
        else if (mode === 3) { v = []; for (let t = n; t >= 1; t--) v.push(t); }
        else v = r.arr(n, 0, 3);
        return [v, k];
      },
      edges: [
        [[1, 3, -1, -3, 5, 3, 6, 7], 3],
        [[9], 1],
        [[9, 8, 7], 2],
        [[4, 2, 12, 3], 2],
        [[1, 1, 1, 1], 3]
      ],
      cpp: `vector<int> window_max_value(vector<int>& nums, int k) {
    // 单调队列 dq 里存下标，对应元素从队首到队尾递减；head 之前是已滑出窗口的
    vector<int> dq, ans;
    int head = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        // 新元素更大，队尾那些不可能再当最大值的下标直接弹掉
        while ((int)dq.size() > head && nums[dq.back()] <= nums[i]) dq.pop_back();
        dq.push_back(i);
        if (dq[head] <= i - k) head++;            // 队首下表已滑出窗口
        if (i >= k - 1) ans.push_back(nums[dq[head]]);
    }
    return ans;
}`,
      py: `def window_max_value(nums, k):
    # dq 存下标，元素值从队首到队尾递减；head 之前的都滑出窗口了
    dq = []
    head = 0
    ans = []
    for i, x in enumerate(nums):
        while len(dq) > head and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[head] <= i - k:
            head += 1
        if i >= k - 1:
            ans.append(nums[dq[head]])
    return ans`,
      idea: ["维护一个存下标的单调队列，队列里对应的值从队首到队尾严格递减。", "新元素进队前，把队尾所有不大于它的下标弹掉（它们不可能再成为窗口最大值）。", "窗口右移时，若队首下标已滑出窗口就把它移出；此时队首就是当前窗口最大值。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "单调队列",
      challenge: "O(n * k)"
    },

    /* ================= 2. 滑动窗口最小值 ================= */
    {
      id: "qm-window-min",
      title: "滑动窗口最小值",
      difficulty: "中等",
      fn: "window_min_value",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个正整数 `k`，有一个大小为 `k` 的窗口从数组最左端开始，每次向右滑动一格。请返回窗口每滑动一格（含初始位置）时窗口内**最小值**组成的数组。",
      constraints: ["1 <= k <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["与求窗口最大值完全对称：把比较方向反过来，队首保存窗口最小值。"],
      notes: ["窗口依次是 [1,3,-1]、[3,-1,-3]、[-1,-3,5]、[-3,5,3]、[5,3,6]、[3,6,7]，最小值分别是 -1、-3、-3、-3、3、3。", "只有一个元素，答案就是它本身。", "窗口长度为 2：[2,4] 最小值 2，[4,6] 最小值 4。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const k = r.int(1, n);
        const mode = i % 5;
        let v;
        if (mode === 0) v = r.arr(n, -1000, 1000);
        else if (mode === 1) v = r.arr(n, -10000, 10000);
        else if (mode === 2) { v = []; for (let t = 1; t <= n; t++) v.push(t); }
        else if (mode === 3) { v = []; for (let t = n; t >= 1; t--) v.push(t); }
        else v = r.arr(n, -3, 3);
        return [v, k];
      },
      edges: [
        [[1, 3, -1, -3, 5, 3, 6, 7], 3],
        [[4], 1],
        [[2, 4, 6], 2],
        [[5, 4, 3], 2],
        [[2, 2, 2], 2]
      ],
      cpp: `vector<int> window_min_value(vector<int>& nums, int k) {
    // 单调队列存下标，对应元素从队首到队尾递增
    vector<int> dq, ans;
    int head = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        while ((int)dq.size() > head && nums[dq.back()] >= nums[i]) dq.pop_back();
        dq.push_back(i);
        if (dq[head] <= i - k) head++;
        if (i >= k - 1) ans.push_back(nums[dq[head]]);
    }
    return ans;
}`,
      py: `def window_min_value(nums, k):
    # 单调队列存下标，元素值从队首到队尾递增
    dq = []
    head = 0
    ans = []
    for i, x in enumerate(nums):
        while len(dq) > head and nums[dq[-1]] >= x:
            dq.pop()
        dq.append(i)
        if dq[head] <= i - k:
            head += 1
        if i >= k - 1:
            ans.append(nums[dq[head]])
    return ans`,
      idea: ["维护元素值递增的单调队列，队首始终是当前窗口的最小值。", "进队时弹出所有不小于新元素的下标；窗口右移时从队首移除过期下标。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "单调队列",
      challenge: "O(n * k)"
    },

    /* ================= 3. 定长窗口最大差值 ================= */
    {
      id: "qm-window-span",
      title: "定长窗口最大差值",
      difficulty: "中等",
      fn: "window_max_span",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和窗口长度 `k`，窗口从左往右每次滑动一格。请返回每个窗口内**最大值与最小值之差**组成的数组。",
      constraints: ["1 <= k <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["开两个单调队列：一个维护窗口最大值，一个维护窗口最小值，答案就是两者队首之差。"],
      notes: ["窗口 [1,3,-1] 最大值 3、最小值 -1，差是 4；[3,-1,-3] 差是 6；[-1,-3,5] 差是 8。", "单个元素的窗口最大差值是 0。", "窗口 [2,4] 差 2，[4,1] 差 3，[1,7] 差 6。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const k = r.int(1, n);
        const mode = i % 4;
        let v;
        if (mode === 0) v = r.arr(n, -1000, 1000);
        else if (mode === 1) v = r.arr(n, -10000, 10000);
        else if (mode === 2) { v = []; for (let t = 1; t <= n; t++) v.push(t); }
        else v = r.arr(n, 0, 5);
        return [v, k];
      },
      edges: [
        [[1, 3, -1, -3, 5, 3, 6, 7], 3],
        [[5], 1],
        [[2, 4, 1, 7], 2],
        [[-1, -2, -3], 2],
        [[1, 2, 3], 3]
      ],
      cpp: `vector<int> window_max_span(vector<int>& nums, int k) {
    // mx 维护窗口最大值（值递减），mn 维护窗口最小值（值递增）
    vector<int> mx, mn, ans;
    int mh = 0, nh = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        while ((int)mx.size() > mh && nums[mx.back()] <= nums[i]) mx.pop_back();
        mx.push_back(i);
        while ((int)mn.size() > nh && nums[mn.back()] >= nums[i]) mn.pop_back();
        mn.push_back(i);
        if (mx[mh] <= i - k) mh++;
        if (mn[nh] <= i - k) nh++;
        if (i >= k - 1) ans.push_back(nums[mx[mh]] - nums[mn[nh]]);
    }
    return ans;
}`,
      py: `def window_max_span(nums, k):
    # 两个单调队列：mx 队首是最大值，mn 队首是最小值
    mx = []
    mn = []
    mh = 0
    nh = 0
    ans = []
    for i, x in enumerate(nums):
        while len(mx) > mh and nums[mx[-1]] <= x:
            mx.pop()
        mx.append(i)
        while len(mn) > nh and nums[mn[-1]] >= x:
            mn.pop()
        mn.append(i)
        if mx[mh] <= i - k:
            mh += 1
        if mn[nh] <= i - k:
            nh += 1
        if i >= k - 1:
            ans.append(nums[mx[mh]] - nums[mn[nh]])
    return ans`,
      idea: ["同时维护两个单调队列：`mx` 的队首是窗口最大值，`mn` 的队首是窗口最小值。", "每个窗口的答案就是两个队首值相减。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "双单调队列"
    },

    /* ================= 4. 窗口内第一个更大元素 ================= */
    {
      id: "qm-next-greater-dist",
      title: "窗口内第一个更大元素",
      difficulty: "困难",
      fn: "next_greater_distance",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和正整数 `k`。对每个下标 `i`，在它右侧距离不超过 `k` 的范围内（即下标 `i+1` 到 `min(n-1, i+k)`）找**第一个严格大于** `nums[i]` 的元素；返回它与 `i` 的**下标距离**，找不到就返回 `-1`。",
      constraints: ["1 <= nums.length <= 100", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["下标 0 的值 2，右边第一个更大的是下标 2 的 5，距离 2；下标 1 的值 1，第一个更大是下标 2，距离 1；下标 2 的 5 右边没有更大值，记 -1。", "只有一个元素，没有右边，返回 -1。", "数组严格递减，每个元素右边都没有更大的，全是 -1。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const k = r.int(1, n);
        const mode = i % 4;
        let v;
        if (mode === 0) v = r.arr(n, -1000, 1000);
        else if (mode === 1) { v = []; for (let t = 1; t <= n; t++) v.push(t); }
        else if (mode === 2) { v = []; for (let t = n; t >= 1; t--) v.push(t); }
        else v = r.arr(n, 0, 4);
        return [v, k];
      },
      edges: [
        [[2, 1, 5, 3], 2],
        [[1], 1],
        [[5, 4, 3], 1],
        [[1, 2, 3, 4], 2],
        [[3, 3, 4], 1]
      ],
      cpp: `vector<int> next_greater_distance(vector<int>& nums, int k) {
    // 从左往右扫，用单调栈（值递减）找到每个元素「右边第一个更大」的下标
    int n = (int)nums.size();
    vector<int> ans;
    for (int i = 0; i < n; i++) ans.push_back(-1);
    vector<int> st;
    for (int j = 0; j < n; j++) {
        // 新元素比栈顶大：栈顶元素第一次遇到更大值，就是 j
        while (!st.empty() && nums[st.back()] < nums[j]) {
            int idx = st.back();
            st.pop_back();
            if (j - idx <= k) ans[idx] = j - idx;   // 超出 k 说明 k 范围内没有更大值
        }
        st.push_back(j);
    }
    return ans;
}`,
      py: `def next_greater_distance(nums, k):
    # 从左往右扫描，单调栈保存还没找到更大值的下标
    n = len(nums)
    ans = [-1] * n
    st = []
    for j in range(n):
        while st and nums[st[-1]] < nums[j]:
            idx = st.pop()
            if j - idx <= k:
                ans[idx] = j - idx
        st.append(j)
    return ans`,
      idea: ["扫描到下标 `j` 时，栈里是还没找到「右边第一个更大元素」的下标，它们的值从栈底到栈顶递减。", "若 `nums[j]` 大于栈顶的值，那栈顶元素第一次遇到的更大值就是 `j`，弹出并记录距离（超过 k 则保持 -1）。", "每个下标最多入栈、出栈一次，总 O(n)。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "单调栈"
    },

    /* ================= 5. 窗口最大值的下标 ================= */
    {
      id: "qm-window-max-index",
      title: "窗口最大值的下标",
      difficulty: "中等",
      fn: "window_max_index",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和窗口长度 `k`，窗口每次向右滑动一格。请返回每个窗口内**最大值所在下标**（用原数组下标，从 0 开始）；如果最大值在窗口里出现多次，取**最靠左**的那个下标。",
      constraints: ["1 <= k <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      points: ["弹队尾时用严格小于：相同值时保留更靠左的下标。"],
      notes: ["窗口 [1,3,-1] 的最大值 3 在下标 1；[3,-1,-3] 也在下标 1；[-1,-3,5] 在下标 4。", "只有一个元素，答案是下标 0。", "窗口 [4,2] 最大值 4 在下标 0；[2,12] 在下标 2。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const k = r.int(1, n);
        const mode = i % 4;
        let v;
        if (mode === 0) v = r.arr(n, -1000, 1000);
        else if (mode === 1) v = r.arr(n, -1000000000, 1000000000);
        else if (mode === 2) v = r.arr(n, 0, 2);
        else { v = []; for (let t = 1; t <= n; t++) v.push(t); }
        return [v, k];
      },
      edges: [
        [[1, 3, -1, -3, 5, 3, 6, 7], 3],
        [[8], 1],
        [[4, 2, 12, 3], 2],
        [[2, 2, 2], 2],
        [[1, 5, 4], 2]
      ],
      cpp: `vector<int> window_max_index(vector<int>& nums, int k) {
    // 队列值非递增；用严格小于弹队尾，等值时保留更靠左的下标
    vector<int> dq, ans;
    int head = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        while ((int)dq.size() > head && nums[dq.back()] < nums[i]) dq.pop_back();
        dq.push_back(i);
        if (dq[head] <= i - k) head++;
        if (i >= k - 1) ans.push_back(dq[head]);
    }
    return ans;
}`,
      py: `def window_max_index(nums, k):
    # 队列值非递增；相等时不弹，保证留下的是最靠左的最大值下标
    dq = []
    head = 0
    ans = []
    for i, x in enumerate(nums):
        while len(dq) > head and nums[dq[-1]] < x:
            dq.pop()
        dq.append(i)
        if dq[head] <= i - k:
            head += 1
        if i >= k - 1:
            ans.append(dq[head])
    return ans`,
      idea: ["仍然用单调队列存下标，队列里对应的值非递增，队首是窗口最大值。", "弹队尾条件用 `nums[dq.back()] < nums[i]`（严格小于），值相同时保留更早的下标。", "队首下标过期后往后移一位，它仍是剩余元素的最大值。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "单调队列"
    },

    /* ================= 6. 定长窗口最小值之和 ================= */
    {
      id: "qm-window-min-sum",
      title: "定长窗口最小值之和",
      difficulty: "简单",
      fn: "window_min_sum",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums` 和窗口长度 `k`，窗口从左往右每次滑动一格。请返回**所有窗口最小值之和**（用 `long long` 接，答案可能超过 `int`）。",
      constraints: ["1 <= k <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["窗口依次是 [1,3,-1]、[3,-1,-3]、[-1,-3,5]、[-3,5,3]、[5,3,6]、[3,6,7]，最小值分别是 -1、-3、-3、-3、3、3，和为 -4。", "只有一个元素，窗口最小值就是它，和等于它本身。", "窗口长度为 2：[4,2] 最小 2，[2,12] 最小 2，[12,3] 最小 3，和为 7。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const k = r.int(1, n);
        const mode = i % 4;
        let v;
        if (mode === 0) v = r.arr(n, -1000, 1000);
        else if (mode === 1) v = r.arr(n, -1000000000, 1000000000);
        else if (mode === 2) { v = []; for (let t = 1; t <= n; t++) v.push(t); }
        else v = r.arr(n, -3, 3);
        return [v, k];
      },
      edges: [
        [[1, 3, -1, -3, 5, 3, 6, 7], 3],
        [[5], 1],
        [[4, 2, 12, 3], 2],
        [[-1, -2, -3], 2],
        [[1000000000, -1000000000], 1]
      ],
      cpp: `long long window_min_sum(vector<int>& nums, int k) {
    // 单调队列求每个窗口最小值，边滑边累加
    vector<int> dq;
    int head = 0;
    long long total = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        while ((int)dq.size() > head && nums[dq.back()] >= nums[i]) dq.pop_back();
        dq.push_back(i);
        if (dq[head] <= i - k) head++;
        if (i >= k - 1) total += nums[dq[head]];
    }
    return total;
}`,
      py: `def window_min_sum(nums, k):
    # 单调队列维护每个窗口的最小值，边滑边累加
    dq = []
    head = 0
    total = 0
    for i, x in enumerate(nums):
        while len(dq) > head and nums[dq[-1]] >= x:
            dq.pop()
        dq.append(i)
        if dq[head] <= i - k:
            head += 1
        if i >= k - 1:
            total += nums[dq[head]]
    return total`,
      idea: ["先用单调队列 O(1) 地拿到每个窗口的最小值。", "把这些最小值累加到 `long long` 里即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "单调队列"
    },

    /* ================= 7. 定长窗口最大值之和 ================= */
    {
      id: "qm-window-max-sum",
      title: "定长窗口最大值之和",
      difficulty: "简单",
      fn: "window_max_sum",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums` 和窗口长度 `k`，窗口从左往右每次滑动一格。请返回**所有窗口最大值之和**（用 `long long` 接）。",
      constraints: ["1 <= k <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["窗口最大值依次是 3、3、5、5、6、7，和为 29。", "只有一个元素，和等于它本身。", "窗口 [9,8] 最大 9，[8,7] 最大 8，和为 17。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const k = r.int(1, n);
        const mode = i % 4;
        let v;
        if (mode === 0) v = r.arr(n, -1000, 1000);
        else if (mode === 1) v = r.arr(n, -1000000000, 1000000000);
        else if (mode === 2) { v = []; for (let t = n; t >= 1; t--) v.push(t); }
        else v = r.arr(n, 0, 4);
        return [v, k];
      },
      edges: [
        [[1, 3, -1, -3, 5, 3, 6, 7], 3],
        [[3], 1],
        [[9, 8, 7], 2],
        [[-1, -2, -3], 2],
        [[1000000000, 1000000000], 2]
      ],
      cpp: `long long window_max_sum(vector<int>& nums, int k) {
    // 单调队列求每个窗口最大值，边滑边累加
    vector<int> dq;
    int head = 0;
    long long total = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        while ((int)dq.size() > head && nums[dq.back()] <= nums[i]) dq.pop_back();
        dq.push_back(i);
        if (dq[head] <= i - k) head++;
        if (i >= k - 1) total += nums[dq[head]];
    }
    return total;
}`,
      py: `def window_max_sum(nums, k):
    # 单调队列维护每个窗口的最大值，边滑边累加
    dq = []
    head = 0
    total = 0
    for i, x in enumerate(nums):
        while len(dq) > head and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[head] <= i - k:
            head += 1
        if i >= k - 1:
            total += nums[dq[head]]
    return total`,
      idea: ["和求最小值之和的做法完全对称：换成维护最大值的单调队列。", "每个窗口的最大值在队首，累加进 `long long`。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "单调队列"
    },

    /* ================= 8. 队列中第 k 大 ================= */
    {
      id: "qm-kth-in-queue",
      title: "队列中第 k 大",
      difficulty: "简单",
      fn: "kth_largest_in_queue",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "把数组 `nums` 里的数依次放入一个队列。请返回队列中**第 k 大**的元素（重复元素按个数计算，`k` 从 1 开始，`k = 1` 表示最大）。",
      constraints: ["1 <= nums.length <= 40", "1 <= k <= nums.length", "-1000 <= nums[i] <= 1000"],
      points: ["规模很小，可以反复找最大值：找 k 次，每次取走当前最大，第 k 次拿到的就是答案。"],
      notes: ["从大到小排是 5、4、3、1、1，第 2 大是 4。", "只有一个元素，第 1 大就是它。", "[2,2,2] 里第 3 大是 2。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const k = r.int(1, n);
        const mode = i % 4;
        let v;
        if (mode === 0) v = r.arr(n, -1000, 1000);
        else if (mode === 1) v = r.arr(n, -5, 5);
        else if (mode === 2) v = r.arr(n, 0, 3);
        else { v = []; for (let t = 0; t < n; t++) v.push(t * 7 - 50); }
        return [v, k];
      },
      edges: [
        [[3, 1, 4, 1, 5], 2],
        [[7], 1],
        [[2, 2, 2], 3],
        [[-1, -2, -3], 1],
        [[10, 20, 30, 40], 4]
      ],
      cpp: `int kth_largest_in_queue(vector<int>& nums, int k) {
    // 反复扫描取当前最大值，取 k 次；小规模下 O(k*n) 足够
    int n = (int)nums.size();
    vector<bool> used;
    for (int i = 0; i < n; i++) used.push_back(false);
    int ans = 0;
    for (int t = 0; t < k; t++) {
        int best = -1;
        for (int i = 0; i < n; i++) {
            if (used[i]) continue;
            if (best < 0 || nums[i] > nums[best]) best = i;
        }
        used[best] = true;
        ans = nums[best];
    }
    return ans;
}`,
      py: `def kth_largest_in_queue(nums, k):
    # 反复扫描取当前最大值，取 k 次；小规模下 O(k*n) 足够
    n = len(nums)
    used = [False] * n
    ans = 0
    for _ in range(k):
        best = -1
        for i in range(n):
            if used[i]:
                continue
            if best < 0 or nums[i] > nums[best]:
                best = i
        used[best] = True
        ans = nums[best]
    return ans`,
      idea: ["用 `used` 标记已经取走的元素。", "每一轮都从头扫一遍，挑出当前还剩下的最大值并取走；第 k 轮取到的就是第 k 大。"],
      time: "O(k * n)",
      space: "O(n)",
      methodName: "反复取最大",
      challenge: "O(n log n)"
    },

    /* ================= 9. 双端队列操作序列 ================= */
    {
      id: "qm-deque-ops",
      title: "双端队列操作序列",
      difficulty: "中等",
      fn: "deque_operations",
      params: [["ops", "string[]"]],
      ret: "int[]",
      cases: 32,
      intro: "请你模拟一个双端队列，操作由字符串数组 `ops` 给出：`\"push_front x\"` 把 x 放到队首，`\"push_back x\"` 把 x 放到队尾，`\"pop_front\"` / `\"pop_back\"` 从对应一端弹出，`\"front\"` / `\"back\"` 查询队首 / 队尾元素，`\"size\"` 查询元素个数。请按顺序返回所有 `front` / `back` / `size` 查询的结果。保证 `pop_*` 与 `front` / `back` 只在队列非空时出现。",
      constraints: ["1 <= ops.length <= 45", "push 的值在 -1000 ~ 1000 之间", "pop 与查询操作只在队列非空时出现"],
      points: ["用一块足够大的数组，维护队首位置 head 和队尾位置 tail，两端进出都是 O(1)。"],
      notes: ["依次在队尾放 1、2 后，队首是 1、队尾是 2；再在队首放 0，队首变成 0。", "只在队尾放 5，队列长度是 1。", "先后在队首放 3、4，队首是 4；再弹掉队尾（3）后队首仍是 4。"],
      gen: function (r, i) {
        const n = r.int(3, 45);
        const ops = [];
        let size = 0;
        for (let t = 0; t < n - 1; t++) {
          const p = r.next();
          if (size === 0) {
            if (r.next() < 0.5) { ops.push("push_front " + r.int(-1000, 1000)); size++; }
            else { ops.push("push_back " + r.int(-1000, 1000)); size++; }
          } else if (p < 0.25) { ops.push("push_front " + r.int(-1000, 1000)); size++; }
          else if (p < 0.5) { ops.push("push_back " + r.int(-1000, 1000)); size++; }
          else if (p < 0.62) { ops.push("pop_front"); size--; }
          else if (p < 0.74) { ops.push("pop_back"); size--; }
          else if (p < 0.84) ops.push("front");
          else if (p < 0.94) ops.push("back");
          else ops.push("size");
        }
        if (size === 0) { ops.push("push_back " + r.int(-1000, 1000)); size++; }
        ops.push(r.pick(["front", "back", "size"]));
        return [ops];
      },
      edges: [
        [["push_back 1", "push_back 2", "front", "back", "push_front 0", "front"]],
        [["push_back 5", "size"]],
        [["push_front 3", "push_front 4", "pop_back", "front"]],
        [["push_back -3", "push_back -7", "back", "pop_back", "back"]]
      ],
      cpp: `vector<int> deque_operations(vector<string>& ops) {
    // 用一块从中间向两边扩展的数组：head/tail 标出当前有效区间 [head, tail)
    int n = (int)ops.size();
    vector<int> buf(2 * n + 5, 0);
    int head = n, tail = n;
    vector<int> ans;
    for (int k = 0; k < n; k++) {
        string op = ops[k];
        if (op[0] == 'p' && op[1] == 'u') {
            int i = (op[5] == 'f') ? 11 : 10;      // 跳过 "push_front " 或 "push_back "
            int sign = 1, x = 0;
            if (op[i] == '-') { sign = -1; i++; }
            while (i < (int)op.size()) { x = x * 10 + (op[i] - '0'); i++; }
            x *= sign;
            if (op[5] == 'f') { head--; buf[head] = x; }
            else { buf[tail] = x; tail++; }
        } else if (op[0] == 'p') {
            if (op[4] == 'f') head++;
            else tail--;
        } else if (op[0] == 'f') {
            ans.push_back(buf[head]);
        } else if (op[0] == 'b') {
            ans.push_back(buf[tail - 1]);
        } else {
            ans.push_back(tail - head);
        }
    }
    return ans;
}`,
      py: `def deque_operations(ops):
    # 用一块从中间向两边扩展的数组：head/tail 标出有效区间 [head, tail)
    n = len(ops)
    buf = [0] * (2 * n + 5)
    head = n
    tail = n
    ans = []
    for op in ops:
        if op[:4] == "push":
            i = 11 if op[5] == "f" else 10
            x = int(op[i:])
            if op[5] == "f":
                head -= 1
                buf[head] = x
            else:
                buf[tail] = x
                tail += 1
        elif op[:3] == "pop":
            if op[4] == "f":
                head += 1
            else:
                tail -= 1
        elif op == "front":
            ans.append(buf[head])
        elif op == "back":
            ans.append(buf[tail - 1])
        else:
            ans.append(tail - head)
    return ans`,
      idea: ["预开一块长度 `2n+5` 的数组，初始让 `head = tail = n`，这样两端都留了足够空间。", "`push_front` 让 head 左移、`push_back` 让 tail 右移；`pop_front` / `pop_back` 反向移动。", "查询队首看 `buf[head]`，队尾看 `buf[tail-1]`，长度是 `tail-head`。"],
      time: "O(m)",
      space: "O(m)",
      methodName: "双指针数组"
    },

    /* ================= 10. 带最大值查询的队列 ================= */
    {
      id: "qm-max-queue-ops",
      title: "带最大值查询的队列",
      difficulty: "中等",
      fn: "max_queue_operations",
      params: [["ops", "string[]"]],
      ret: "int[]",
      cases: 32,
      intro: "请你模拟一个先进先出的队列，同时支持查询当前队列里的最大值。操作由字符串数组 `ops` 给出：`\"push x\"` 把 x 入队，`\"pop\"` 弹出队首，`\"max\"` 查询当前最大值。请按顺序返回每次 `\"max\"` 查询的结果。保证 `pop` 与 `max` 只在队列非空时出现。",
      constraints: ["1 <= ops.length <= 60", "push 的值在 -1000 ~ 1000 之间", "pop、max 只在队列非空时出现"],
      points: ["再开一个单调递减的辅助队列：它保存「可能成为最大值」的元素下标，队首永远对应当前最大值。"],
      notes: ["依次入队 3、1、5，最大值是 5；弹出队首 3 后最大值仍是 5。", "只入队 7，查询最大值是 7。", "入队两个 2，最大值是 2；弹出一个后最大值仍是 2。"],
      gen: function (r, i) {
        const n = r.int(2, 60);
        const ops = [];
        let size = 0;
        for (let t = 0; t < n - 1; t++) {
          const p = r.next();
          if (size === 0) { ops.push("push " + r.int(-1000, 1000)); size++; }
          else if (p < 0.5) { ops.push("push " + r.int(-1000, 1000)); size++; }
          else if (p < 0.75) { ops.push("pop"); size--; }
          else ops.push("max");
        }
        if (size === 0) { ops.push("push " + r.int(-1000, 1000)); size++; }
        if (ops.indexOf("max") < 0) ops.push("max");
        return [ops];
      },
      edges: [
        [["push 3", "push 1", "push 5", "max", "pop", "max"]],
        [["push 7", "max"]],
        [["push 2", "push 2", "max", "pop", "max"]],
        [["push -1", "push -5", "max", "push -3", "max", "pop", "max"]]
      ],
      cpp: `vector<int> max_queue_operations(vector<string>& ops) {
    // vals 是主队列；dq 是单调递减的下标队列，队首对应当前最大值
    vector<int> vals, dq, ans;
    int head = 0;   // vals 中已出队的位置
    int dh = 0;     // dq 的队首位置
    for (int k = 0; k < (int)ops.size(); k++) {
        string op = ops[k];
        if (op[0] == 'p' && op[1] == 'u') {
            int i = 5, sign = 1, x = 0;
            if (op[i] == '-') { sign = -1; i++; }
            while (i < (int)op.size()) { x = x * 10 + (op[i] - '0'); i++; }
            x *= sign;
            vals.push_back(x);
            while ((int)dq.size() > dh && vals[dq.back()] <= x) dq.pop_back();
            dq.push_back((int)vals.size() - 1);
        } else if (op[0] == 'p') {
            head++;
        } else {
            while ((int)dq.size() > dh && dq[dh] < head) dh++;   // 清掉已出队的下标
            ans.push_back(vals[dq[dh]]);
        }
    }
    return ans;
}`,
      py: `def max_queue_operations(ops):
    # vals 是主队列；dq 是单调递减的下标队列，队首对应当前最大值
    vals = []
    dq = []
    head = 0
    dh = 0
    ans = []
    for op in ops:
        if op[:4] == "push":
            x = int(op[5:])
            vals.append(x)
            while len(dq) > dh and vals[dq[-1]] <= x:
                dq.pop()
            dq.append(len(vals) - 1)
        elif op == "pop":
            head += 1
        else:
            while len(dq) > dh and dq[dh] < head:
                dh += 1
            ans.append(vals[dq[dh]])
    return ans`,
      idea: ["主队列照常入队出队；再用一个单调递减队列保存那些「还可能成为最大值」的元素下标。", "入队时把队尾所有不大于新元素的下标弹掉，再把新下标压入。", "查询最大值前，把已经出队（下标 < head）的队首下标清掉，队首就是当前最大值。"],
      time: "O(m)",
      space: "O(m)",
      methodName: "辅助单调队列"
    },

    /* ================= 11. 环形队列的入队出队 ================= */
    {
      id: "qm-circular-queue-ops",
      title: "环形队列的入队出队",
      difficulty: "简单",
      fn: "circular_queue_operations",
      params: [["cap", "int"], ["ops", "string[]"]],
      ret: "int[]",
      cases: 32,
      intro: "请你模拟一个容量为 `cap` 的环形队列，操作由字符串数组 `ops` 给出：`\"enqueue x\"` 尝试入队，`\"dequeue\"` 尝试出队，`\"front\"` 查询队首元素。对每个操作各输出一个整数：入队成功输出 `1`，队满入队失败输出 `0`；出队成功输出 `1`，队空出队失败输出 `0`；`front` 输出队首元素，队空输出 `-1`。",
      constraints: ["1 <= cap <= 8", "1 <= ops.length <= 40", "push 的值在 -1000 ~ 1000 之间"],
      points: ["环形队列用 `(head + size) % cap` 算出新元素该放的位置，可以避免整体移动。"],
      notes: ["容量 2 的队列：入队 1、2 都成功（输出 1、1），再入队 3 失败（输出 0）；此时队首是 1。", "容量 1 的队列：入队 5 成功，再入队 6 失败，连续三次出队只有第一次成功，输出 1、0、0。", "容量 3：入队 1 成功，查询队首是 1；再出队成功（输出 1），此时队空，查询队首输出 -1。"],
      gen: function (r, i) {
        const cap = r.int(1, 8);
        const n = r.int(3, 40);
        const ops = [];
        for (let t = 0; t < n; t++) {
          const p = r.next();
          if (p < 0.45) ops.push("enqueue " + r.int(-1000, 1000));
          else if (p < 0.75) ops.push("dequeue");
          else ops.push("front");
        }
        if (ops.indexOf("front") < 0) ops.push("front");
        return [cap, ops];
      },
      edges: [
        [2, ["enqueue 1", "enqueue 2", "enqueue 3", "front", "dequeue", "front"]],
        [1, ["enqueue 5", "enqueue 6", "dequeue", "dequeue", "dequeue"]],
        [3, ["enqueue 1", "front", "dequeue", "front"]],
        [4, ["dequeue", "front", "enqueue -2", "front"]]
      ],
      cpp: `vector<int> circular_queue_operations(int cap, vector<string>& ops) {
    // 环形缓冲区：真正元素占 buf[head..] 循环 cap 个位置，size 记录个数
    vector<int> buf(cap, 0), ans;
    int head = 0, size = 0;
    for (int k = 0; k < (int)ops.size(); k++) {
        string op = ops[k];
        if (op[0] == 'e') {
            int i = 8, sign = 1, x = 0;             // 跳过 "enqueue "
            if (op[i] == '-') { sign = -1; i++; }
            while (i < (int)op.size()) { x = x * 10 + (op[i] - '0'); i++; }
            x *= sign;
            if (size == cap) ans.push_back(0);
            else { buf[(head + size) % cap] = x; size++; ans.push_back(1); }
        } else if (op[0] == 'd') {
            if (size == 0) ans.push_back(0);
            else { head = (head + 1) % cap; size--; ans.push_back(1); }
        } else {
            if (size == 0) ans.push_back(-1);
            else ans.push_back(buf[head]);
        }
    }
    return ans;
}`,
      py: `def circular_queue_operations(cap, ops):
    # 环形缓冲区：head 指向队首，size 记录元素个数
    buf = [0] * cap
    head = 0
    size = 0
    ans = []
    for op in ops:
        if op[0] == "e":
            x = int(op[8:])
            if size == cap:
                ans.append(0)
            else:
                buf[(head + size) % cap] = x
                size += 1
                ans.append(1)
        elif op[0] == "d":
            if size == 0:
                ans.append(0)
            else:
                head = (head + 1) % cap
                size -= 1
                ans.append(1)
        else:
            ans.append(-1 if size == 0 else buf[head])
    return ans`,
      idea: ["数组长度固定为 `cap`，用 `head` 记录队首位置、`size` 记录元素个数。", "入队位置是 `(head + size) % cap`，出队时 `head = (head + 1) % cap`。", "队满（size == cap）入队失败，队空出队失败，其余按题意输出。"],
      time: "O(m)",
      space: "O(cap)",
      methodName: "环形缓冲"
    },

    /* ================= 12. 约瑟夫环的出队顺序 ================= */
    {
      id: "qm-josephus-order",
      title: "约瑟夫环的出队顺序",
      difficulty: "中等",
      fn: "josephus_order",
      params: [["n", "int"], ["m", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "编号 `1 ~ n` 的 n 个人围成一圈，从编号 1 的人开始报数，报到 `m` 的人出圈，然后从下一个人重新开始报数，直到所有人出圈。请返回**出圈顺序**。",
      constraints: ["1 <= n <= 100", "1 <= m <= 100"],
      points: ["用队列模拟：每轮把队首的 m-1 个人依次移到队尾，再弹出队首，它就是本轮出圈的人。"],
      notes: ["n = 5、m = 2：出圈顺序是 2、4、1、5、3。", "n = 1 时无论 m 是多少，都只有 1 号出圈。", "n = 6、m = 3：出圈顺序是 3、6、4、2、5、1。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        let m;
        if (i % 3 === 0) m = 1;
        else if (i % 3 === 1) m = r.int(2, 5);
        else m = r.int(1, 100);
        return [n, m];
      },
      edges: [
        [5, 2],
        [1, 3],
        [6, 3],
        [2, 1],
        [5, 5]
      ],
      cpp: `vector<int> josephus_order(int n, int m) {
    // 用数组模拟队列：q[head] 是队首，新元素追加到末尾
    vector<int> q, ans;
    for (int i = 1; i <= n; i++) q.push_back(i);
    int head = 0;
    while (head < (int)q.size()) {
        // 把前面 m-1 个人依次移到队尾
        for (int t = 0; t < m - 1; t++) {
            q.push_back(q[head]);
            head++;
        }
        ans.push_back(q[head]);     // 报到 m 的人出圈
        head++;
    }
    return ans;
}`,
      py: `def josephus_order(n, m):
    # 用数组模拟队列：q[head] 是队首，新元素追加到末尾
    q = list(range(1, n + 1))
    head = 0
    ans = []
    while head < len(q):
        for _ in range(m - 1):
            q.append(q[head])
            head += 1
        ans.append(q[head])
        head += 1
    return ans`,
      idea: ["把 1..n 依次放进队列。", "每轮先把队首的 `m-1` 个人移到队尾（这一步就是「重新报数」），再弹出队首，它就是本轮出圈的人。", "队列空时结束，弹出顺序就是答案。"],
      time: "O(n * m)",
      space: "O(n * m)",
      methodName: "队列模拟"
    },

    /* ================= 13. 最大值减最小值至多 k 的最长窗口 ================= */
    {
      id: "qm-longest-window-with-limit",
      title: "最大值减最小值至多 k 的最长窗口",
      difficulty: "困难",
      fn: "longest_window_with_limit",
      params: [["nums", "int[]"], ["limit", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `limit`，请返回**最长的连续子数组**长度，使该子数组内最大值与最小值之差不超过 `limit`。子数组长度至少为 1。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9", "0 <= limit <= 2 * 10^9"],
      points: ["右端点向右扩张时差值只会变大；左端点也只会向右移动，所以窗口两个端点都单调，适合用双端队列维护窗口最大 / 最小值。"],
      notes: ["子数组 [1,3,2] 最大值 3、最小值 1，差 2 不超过 2，长度 3 是最长的。", "只有一个元素，最长长度就是 1（差为 0）。", "[4,4,4] 的任意窗口最大值减最小值都是 0，不超过 0，最长长度 3。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const limit = r.int(0, 2000);
        const mode = i % 4;
        let v;
        if (mode === 0) v = r.arr(n, -1000, 1000);
        else if (mode === 1) v = r.arr(n, -5, 5);
        else if (mode === 2) { const fixed = r.int(-1000, 1000); v = []; for (let t = 0; t < n; t++) v.push(fixed); }
        else { v = []; for (let t = 1; t <= n; t++) v.push(t * 7); }
        return [v, limit];
      },
      edges: [
        [[1, 3, 2, 5], 2],
        [[5], 0],
        [[4, 4, 4], 0],
        [[8, 2, 4, 7], 4],
        [[-1, -3, -2], 1]
      ],
      cpp: `int longest_window_with_limit(vector<int>& nums, int limit) {
    // 两个单调队列：mx 队首是窗口最大值，mn 队首是最小值；窗口 [left, right]
    vector<int> mx, mn;
    int mh = 0, nh = 0;
    int n = (int)nums.size();
    int best = 0, left = 0;
    for (int right = 0; right < n; right++) {
        while ((int)mx.size() > mh && nums[mx.back()] <= nums[right]) mx.pop_back();
        mx.push_back(right);
        while ((int)mn.size() > nh && nums[mn.back()] >= nums[right]) mn.pop_back();
        mn.push_back(right);
        // 差值超标就右移左端点，直到窗口重新合法
        while (nums[mx[mh]] - nums[mn[nh]] > limit) {
            if (mx[mh] == left) mh++;
            if (mn[nh] == left) nh++;
            left++;
        }
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}`,
      py: `def longest_window_with_limit(nums, limit):
    # 两个单调队列：mx 队首是窗口最大值，mn 队首是最小值；窗口 [left, right]
    mx = []
    mn = []
    mh = 0
    nh = 0
    best = 0
    left = 0
    for right, x in enumerate(nums):
        while len(mx) > mh and nums[mx[-1]] <= x:
            mx.pop()
        mx.append(right)
        while len(mn) > nh and nums[mn[-1]] >= x:
            mn.pop()
        mn.append(right)
        # 差值超标就右移左端点，直到窗口重新合法
        while nums[mx[mh]] - nums[mn[nh]] > limit:
            if mx[mh] == left:
                mh += 1
            if mn[nh] == left:
                nh += 1
            left += 1
        if right - left + 1 > best:
            best = right - left + 1
    return best`,
      idea: ["窗口右端点向右扩张时，窗口最大 / 最小值用两个单调队列维护。", "若当前窗口最大值减最小值超过 `limit`，只能右移左端点（右端点继续往右只会让差值更大）。", "每次移动后用一个合法窗口更新答案，两个端点都只向右走，总 O(n)。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "双单调队列 + 滑动窗口"
    },

    /* ================= 14. 定长窗口内不同整数个数 ================= */
    {
      id: "qm-window-distinct-count",
      title: "定长窗口内不同整数个数",
      difficulty: "中等",
      fn: "window_distinct_count",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和窗口长度 `k`，窗口从左往右每次滑动一格。请返回每个窗口内**不同整数**的个数组成的数组。",
      constraints: ["1 <= k <= nums.length <= 100", "-100 <= nums[i] <= 100"],
      points: ["用一个计数数组记录每个值在窗口里出现几次，进入窗口时计数为 0 就说明多了一种数。"],
      notes: ["窗口 [1,2,1] 有 2 种不同的数；[2,1,3] 有 3 种；[1,3,1] 有 2 种。", "单个元素的窗口只有 1 种数。", "窗口 [1,1] 只有 1 种数，[1,2] 有 2 种。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const k = r.int(1, n);
        const mode = i % 3;
        let v;
        if (mode === 0) v = r.arr(n, -100, 100);
        else if (mode === 1) v = r.arr(n, -2, 2);
        else { const fixed = r.int(-100, 100); v = []; for (let t = 0; t < n; t++) v.push(fixed); }
        return [v, k];
      },
      edges: [
        [[1, 2, 1, 3], 3],
        [[5], 1],
        [[1, 1, 2, 2], 2],
        [[-3, -3, -3], 2],
        [[1, 2, 3], 3]
      ],
      cpp: `vector<int> window_distinct_count(vector<int>& nums, int k) {
    // cnt[v+100] 记录值 v 在当前窗口里出现几次；distinct 是不同值的个数
    vector<int> cnt(201, 0), ans;
    int distinct = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        int v = nums[i] + 100;
        if (cnt[v] == 0) distinct++;
        cnt[v]++;
        if (i >= k) {
            int u = nums[i - k] + 100;
            cnt[u]--;
            if (cnt[u] == 0) distinct--;
        }
        if (i >= k - 1) ans.push_back(distinct);
    }
    return ans;
}`,
      py: `def window_distinct_count(nums, k):
    # cnt 记录每个值在当前窗口里出现几次；distinct 是不同值的个数
    cnt = [0] * 201
    distinct = 0
    ans = []
    for i, x in enumerate(nums):
        v = x + 100
        if cnt[v] == 0:
            distinct += 1
        cnt[v] += 1
        if i >= k:
            u = nums[i - k] + 100
            cnt[u] -= 1
            if cnt[u] == 0:
                distinct -= 1
        if i >= k - 1:
            ans.append(distinct)
    return ans`,
      idea: ["用长度为 201 的计数数组记录窗口内每个值出现的次数（值在 -100 ~ 100，加 100 做下标）。", "新元素计数从 0 变 1 时不同值个数 +1；离开窗口的元素计数减到 0 时不同值个数 -1。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "计数滑动窗口"
    },

    /* ================= 15. 定长窗口元素和的最大值 ================= */
    {
      id: "qm-window-max-sum-fixed",
      title: "定长窗口元素和的最大值",
      difficulty: "简单",
      fn: "window_max_sum_fixed",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums` 和窗口长度 `k`（`k <= nums.length`），窗口从左往右每次滑动一格。请返回所有窗口中**元素之和的最大值**（用 `long long` 接，答案可能超过 `int`）。",
      constraints: ["1 <= k <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["k = 2 时窗口和依次是 3、5、7、9，最大是 9。", "只有一个元素，最大和就是它自己。", "全是负数时，最大的窗口和是 -1 + 0 = -1（取 [-1,0]）。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const k = r.int(1, n);
        const mode = i % 4;
        let v;
        if (mode === 0) v = r.arr(n, -1000, 1000);
        else if (mode === 1) v = r.arr(n, -1000000000, 1000000000);
        else if (mode === 2) v = r.arr(n, -1000, -1);
        else v = r.arr(n, 1, 1000);
        return [v, k];
      },
      edges: [
        [[1, 2, 3, 4], 2],
        [[5], 1],
        [[-1, -2, -3], 2],
        [[-1, 0, -5, 3], 2],
        [[1000000000, -1000000000, 1000000000], 2]
      ],
      cpp: `long long window_max_sum_fixed(vector<int>& nums, int k) {
    // 维护当前窗口的和，滑动时加上新元素、减去离开的元素
    long long cur = 0, best = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        cur += nums[i];
        if (i >= k) cur -= nums[i - k];
        if (i >= k - 1) {
            if (i == k - 1 || cur > best) best = cur;
        }
    }
    return best;
}`,
      py: `def window_max_sum_fixed(nums, k):
    # 维护当前窗口的和，滑动时加上新元素、减去离开的元素
    cur = 0
    best = 0
    for i, x in enumerate(nums):
        cur += x
        if i >= k:
            cur -= nums[i - k]
        if i >= k - 1:
            if i == k - 1 or cur > best:
                best = cur
    return best`,
      idea: ["先算出第一个窗口的和。", "之后每滑一格，窗口和加上新进来的元素、减去离开窗口的元素，始终 O(1) 更新，取最大值即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑动窗口求和"
    },

    /* ================= 16. 定长窗口内最小差值 ================= */
    {
      id: "qm-window-min-gap",
      title: "定长窗口内最小差值",
      difficulty: "中等",
      fn: "window_min_gap",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和窗口长度 `k`（`k >= 2`），窗口从左往右每次滑动一格。请返回每个窗口内**任意两个元素差的绝对值的最小值**。",
      constraints: ["2 <= k <= nums.length <= 40", "-10^9 <= nums[i] <= 10^9"],
      points: ["窗口内差值最小的一对，一定是排序后相邻的两个元素。"],
      notes: ["窗口 [3,8] 只有一对，差是 5。", "窗口 [4,1] 差是 3。", "窗口 [1,5,3] 排序后是 1、3、5，相邻差 2、2，最小是 2。"],
      gen: function (r, i) {
        const n = r.int(2, 40);
        const k = r.int(2, n);
        const mode = i % 3;
        let v;
        if (mode === 0) v = r.arr(n, -1000, 1000);
        else if (mode === 1) v = r.arr(n, -1000000000, 1000000000);
        else v = r.arr(n, -5, 5);
        return [v, k];
      },
      edges: [
        [[3, 8, 2, 5], 2],
        [[4, 1], 2],
        [[1, 5, 3], 3],
        [[1, 100, 101], 3],
        [[-5, 5, -5], 2]
      ],
      cpp: `vector<int> window_min_gap(vector<int>& nums, int k) {
    // 每个窗口复制出来排序，最小差值就是排序后相邻元素差的最小值
    int n = (int)nums.size();
    vector<int> ans;
    for (int i = 0; i + k <= n; i++) {
        vector<int> w;
        for (int j = i; j < i + k; j++) w.push_back(nums[j]);
        sort(w.begin(), w.end());
        int best = 2000000000;
        for (int t = 1; t < k; t++) {
            int d = w[t] - w[t - 1];
            if (d < best) best = d;
        }
        ans.push_back(best);
    }
    return ans;
}`,
      py: `def window_min_gap(nums, k):
    # 每个窗口复制出来排序，最小差值就是排序后相邻元素差的最小值
    n = len(nums)
    ans = []
    for i in range(n - k + 1):
        w = sorted(nums[i:i + k])
        best = 2000000000
        for t in range(1, k):
            d = w[t] - w[t - 1]
            if d < best:
                best = d
        ans.append(best)
    return ans`,
      idea: ["对每个窗口，把窗口内的 k 个元素取出来排序。", "任意两元素的最小差一定出现在排序后相邻的两个元素之间，扫一遍相邻差取最小即可。"],
      time: "O(n * k log k)",
      space: "O(k)",
      methodName: "逐窗口排序"
    },

    /* ================= 17. 任务调度所需的最少时间 ================= */
    {
      id: "qm-task-schedule-time",
      title: "任务调度所需的最少时间",
      difficulty: "中等",
      fn: "task_schedule_time",
      params: [["tasks", "int[]"], ["cooldown", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定任务类型数组 `tasks`（`tasks[i]` 是 0 ~ 25 之间的任务编号）和整数 `cooldown`，同一种类型的两个任务之间至少要间隔 `cooldown` 个时间单位。每个时间单位可以执行一个任务，也可以空闲。请返回执行完所有任务所需的**最少时间单位数**。",
      constraints: ["1 <= tasks.length <= 100", "0 <= tasks[i] <= 25", "0 <= cooldown <= 8"],
      points: ["出现次数最多的任务决定了骨架：它每两个之间要空出 cooldown 个位置，其它任务可以往这些空位里填。"],
      notes: ["任务 0 出现 2 次、1 出现 2 次、2 出现 1 次，冷却 2：最少需要 5 个时间单位（例如 0 1 2 0 1）。", "只有一个任务，冷却 1：它单独执行 1 个时间单位。", "任务 0、1、2 各一次，冷却 0：可以连续执行，需要 3 个时间单位。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const mode = i % 3;
        const typeMax = mode === 0 ? 1 : (mode === 1 ? 2 : 5);
        const tasks = [];
        for (let t = 0; t < n; t++) tasks.push(r.int(0, typeMax));
        const cooldown = r.int(0, 8);
        return [tasks, cooldown];
      },
      edges: [
        [[0, 0, 1, 1, 2], 2],
        [[0], 1],
        [[0, 1, 2], 0],
        [[0, 0, 0], 2],
        [[0, 1, 0, 1], 1]
      ],
      cpp: `int task_schedule_time(vector<int>& tasks, int cooldown) {
    // 先统计每种任务出现次数，找出最大次数 mx 和达到 mx 的任务种数 numMax
    vector<int> cnt(26, 0);
    for (int x : tasks) cnt[x]++;
    int mx = 0;
    for (int c : cnt) if (c > mx) mx = c;
    int numMax = 0;
    for (int c : cnt) if (c == mx) numMax++;
    // 骨架需要 (mx-1)*(cooldown+1) 个位置，再接上最后一批 numMax 个任务
    int need = (mx - 1) * (cooldown + 1) + numMax;
    int n = (int)tasks.size();
    return need > n ? need : n;
}`,
      py: `def task_schedule_time(tasks, cooldown):
    # 先统计每种任务出现次数，找出最大次数 mx 和达到 mx 的任务种数 numMax
    cnt = [0] * 26
    for x in tasks:
        cnt[x] += 1
    mx = 0
    for c in cnt:
        if c > mx:
            mx = c
    numMax = 0
    for c in cnt:
        if c == mx:
            numMax += 1
    # 骨架需要 (mx-1)*(cooldown+1) 个位置，再接上最后一批 numMax 个任务
    need = (mx - 1) * (cooldown + 1) + numMax
    return need if need > len(tasks) else len(tasks)`,
      idea: ["统计每种任务的出现次数，设最大次数为 `mx`，出现 `mx` 次的任务共有 `numMax` 种。", "把出现次数最多的那批任务排成骨架：它们之间有 `mx-1` 段间隔，每段至少 `cooldown+1` 个时间单位，最后再补上末尾的 `numMax` 个任务，得到 `(mx-1)*(cooldown+1)+numMax`。", "这个骨架值可能比任务总数还小（空位能被其它任务填满），所以答案取它和任务总数的较大者。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "计数构造"
    },

    /* ================= 18. 用两个栈实现队列 ================= */
    {
      id: "qm-two-stack-queue",
      title: "用两个栈实现队列",
      difficulty: "中等",
      fn: "two_stack_queue",
      params: [["ops", "string[]"]],
      ret: "int[]",
      cases: 32,
      intro: "请你只用两个栈来模拟一个先进先出的队列，操作由字符串数组 `ops` 给出：`\"push x\"` 入队，`\"pop\"` 弹出队首，`\"front\"` 查询队首，`\"size\"` 查询元素个数。请按顺序返回所有 `pop` / `front` / `size` 操作的结果。保证 `pop` 与 `front` 只在队列非空时出现。",
      constraints: ["1 <= ops.length <= 60", "push 的值在 -1000 ~ 1000 之间", "pop、front 只在队列非空时出现"],
      points: ["一个栈专门负责入队，另一个专门负责出队；出队栈空的时候，把入队栈整体倒过去即可，每个元素最多被搬一次。"],
      notes: ["依次入队 1、2，查询队首是 1；弹一次后再查队首是 2，此时长度是 1。", "只入队 5，长度为 1、队首是 5。", "入队 1、2 后弹掉队首，再入队 3，队首是 2。"],
      gen: function (r, i) {
        const n = r.int(2, 60);
        const ops = [];
        let size = 0;
        for (let t = 0; t < n - 1; t++) {
          const p = r.next();
          if (size === 0) { ops.push("push " + r.int(-1000, 1000)); size++; }
          else if (p < 0.45) { ops.push("push " + r.int(-1000, 1000)); size++; }
          else if (p < 0.65) { ops.push("pop"); size--; }
          else if (p < 0.82) ops.push("front");
          else ops.push("size");
        }
        if (size === 0) { ops.push("push " + r.int(-1000, 1000)); size++; }
        if (ops.indexOf("front") < 0) ops.push("front");
        return [ops];
      },
      edges: [
        [["push 1", "push 2", "front", "pop", "front", "size"]],
        [["push 5", "size", "front"]],
        [["push 1", "push 2", "pop", "push 3", "front"]],
        [["push -4", "push 9", "pop", "pop", "push 7", "front"]]
      ],
      cpp: `vector<int> two_stack_queue(vector<string>& ops) {
    // inStack 负责入队；outStack 负责出队，空时把 inStack 整体倒过来
    vector<int> inStack, outStack, ans;
    for (int k = 0; k < (int)ops.size(); k++) {
        string op = ops[k];
        if (op[0] == 'p' && op[1] == 'u') {
            int i = 5, sign = 1, x = 0;
            if (op[i] == '-') { sign = -1; i++; }
            while (i < (int)op.size()) { x = x * 10 + (op[i] - '0'); i++; }
            x *= sign;
            inStack.push_back(x);
        } else {
            if (outStack.empty()) {
                while (!inStack.empty()) {
                    outStack.push_back(inStack.back());
                    inStack.pop_back();
                }
            }
            if (op[0] == 'p') outStack.pop_back();
            else if (op[0] == 'f') ans.push_back(outStack.back());
            else ans.push_back((int)(inStack.size() + outStack.size()));
        }
    }
    return ans;
}`,
      py: `def two_stack_queue(ops):
    # in_stack 负责入队；out_stack 负责出队，空时把 in_stack 整体倒过来
    in_stack = []
    out_stack = []
    ans = []
    for op in ops:
        if op[:4] == "push":
            in_stack.append(int(op[5:]))
        else:
            if not out_stack:
                while in_stack:
                    out_stack.append(in_stack.pop())
            if op == "pop":
                out_stack.pop()
            elif op == "front":
                ans.append(out_stack[-1])
            else:
                ans.append(len(in_stack) + len(out_stack))
    return ans`,
      idea: ["入队一律压进 `inStack`。", "出队或查队首时，如果 `outStack` 为空，就把 `inStack` 里的元素逐个弹出并压进 `outStack`——顺序正好被翻回来，栈顶就是队首。", "每个元素最多被搬运一次，均摊 O(1)。"],
      time: "O(m)",
      space: "O(m)",
      methodName: "双栈"
    },

    /* ================= 19. 按规则翻牌后的顺序 ================= */
    {
      id: "qm-reveal-deck-order",
      title: "按规则翻牌后的顺序",
      difficulty: "中等",
      fn: "reveal_deck_order",
      params: [["revealed", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "有一叠牌，按下面的规则一张张翻开：先翻出牌堆顶的牌展示，如果牌堆里还有牌，就把新的牌堆顶那张移到牌堆底部，然后重复。现在只告诉你**依次展示出来的牌面** `revealed`（牌面互不相同），请还原**初始时牌堆从上到下的顺序**。",
      constraints: ["1 <= revealed.length <= 80", "revealed 里的数互不相同", "-10^9 <= revealed[i] <= 10^9"],
      points: ["正着做要猜初始牌堆，反过来做就容易：从最后一个展示的牌开始，把牌堆底部那张移回顶部，再把它放到顶部。"],
      notes: ["两张牌：先展示 1、再展示 2，初始牌堆从上到下就是 [1,2]。", "只有一张牌，初始牌堆就是 [7]。", "三张牌的展示顺序 [3,1,2] 对应的初始牌堆是 [3,1,2]。"],
      gen: function (r, i) {
        const n = r.int(1, 80);
        const base = [];
        for (let t = 1; t <= n; t++) base.push(t);
        const mode = i % 3;
        let vals;
        if (mode === 0) vals = base;
        else if (mode === 1) { vals = []; const off = r.int(-10000, 10000); for (let t = 0; t < n; t++) vals.push(off + t * 13); }
        else { vals = []; for (let t = 0; t < n; t++) vals.push(t * 7 - 300); }
        const revealed = r.shuffle(vals);
        return [revealed];
      },
      edges: [
        [[1, 2]],
        [[7]],
        [[3, 1, 2]],
        [[1, 2, 3, 4, 5]],
        [[5, 4, 3, 2, 1]]
      ],
      cpp: `vector<int> reveal_deck_order(vector<int>& revealed) {
    // 倒着还原：用两个栈拼出双端队列（L 末尾是牌堆顶，R 末尾是牌堆底）
    vector<int> L, R;
    for (int i = (int)revealed.size() - 1; i >= 0; i--) {
        if (!L.empty() || !R.empty()) {
            // 先撤销「把顶部移到牌堆底」：取出牌堆底，放到牌堆顶
            int bottom;
            if (!R.empty()) { bottom = R.back(); R.pop_back(); }
            else {
                while (!L.empty()) { R.push_back(L.back()); L.pop_back(); }
                bottom = R.back();
                R.pop_back();
            }
            L.push_back(bottom);
        }
        L.push_back(revealed[i]);   // 再把这轮展示的牌放回牌堆顶
    }
    vector<int> ans;
    for (int k = (int)L.size() - 1; k >= 0; k--) ans.push_back(L[k]);
    for (int k = 0; k < (int)R.size(); k++) ans.push_back(R[k]);
    return ans;
}`,
      py: `def reveal_deck_order(revealed):
    # 倒着还原：用两个栈拼出双端队列（L 末尾是牌堆顶，R 末尾是牌堆底）
    L = []
    R = []
    for i in range(len(revealed) - 1, -1, -1):
        if L or R:
            # 先撤销「把顶部移到牌堆底」：取出牌堆底，放到牌堆顶
            if R:
                bottom = R.pop()
            else:
                while L:
                    R.append(L.pop())
                bottom = R.pop()
            L.append(bottom)
        L.append(revealed[i])   # 再把这轮展示的牌放回牌堆顶
    return L[::-1] + R`,
      idea: ["正着模拟需要先知道初始牌堆，反过来做更简单：从最后一个展示的牌开始倒推。", "每一次正向操作是「展示牌堆顶，然后把新的牌堆顶移到牌堆底」；倒推就是「把牌堆底那张移回牌堆顶，再把本次展示的牌放到牌堆顶」。", "用一个双端队列完成这些操作即可。这里用两个栈 L / R 拼出双端队列，避免使用额外库。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逆序还原"
    },

    /* ================= 20. 长度不超过 k 的最大子数组和 ================= */
    {
      id: "qm-bounded-max-subarray-sum",
      title: "长度不超过 k 的最大子数组和",
      difficulty: "困难",
      fn: "bounded_max_subarray_sum",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums` 和正整数 `k`，请找出一个**长度在 1 到 k 之间**的连续子数组，使它的元素之和最大，返回这个最大和（用 `long long` 接）。",
      constraints: ["1 <= nums.length <= 100", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["设 `pre[i]` 为前 i 个元素之和，以 i 结尾、长度不超过 k 的最大和是 `pre[i] - min(pre[j])`，其中 j 在 [i-k, i-1] 里；用单调队列维护这个区间的前缀和最小值。"],
      notes: ["长度最多 2 时，最大的是 [3,4] 和为 7（也可以取 [4] 但 7 更大）。", "只有一个数，只能取它本身。", "[5,-2,3] 长度最多 2：最大和是 [5] = 5。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const k = r.int(1, n);
        const mode = i % 4;
        let v;
        if (mode === 0) v = r.arr(n, -1000, 1000);
        else if (mode === 1) v = r.arr(n, -1000000000, 1000000000);
        else if (mode === 2) v = r.arr(n, -1000, -1);
        else v = r.arr(n, 1, 1000);
        return [v, k];
      },
      edges: [
        [[1, 2, 3, 4], 2],
        [[-5], 1],
        [[5, -2, 3], 2],
        [[-1, -2, -3], 3],
        [[10, -1, -1, 10], 3]
      ],
      cpp: `long long bounded_max_subarray_sum(vector<int>& nums, int k) {
    // pre[i] = 前 i 个元素之和；用单调队列存前缀下标，使对应 pre 值递增
    int n = (int)nums.size();
    vector<long long> pre(n + 1, 0);
    for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nums[i];
    vector<int> dq;
    dq.push_back(0);
    int head = 0;
    long long best = pre[1];   // 至少包含 nums[0] 的窗口，保证 best 有合法初值
    for (int i = 1; i <= n; i++) {
        // 子数组左端点对应前缀下标 j 要在 [i-k, i-1]
        while (dq[head] < i - k) head++;
        long long cand = pre[i] - pre[dq[head]];
        if (cand > best) best = cand;
        while ((int)dq.size() > head && pre[dq.back()] >= pre[i]) dq.pop_back();
        dq.push_back(i);
    }
    return best;
}`,
      py: `def bounded_max_subarray_sum(nums, k):
    # pre[i] = 前 i 个元素之和；单调队列存前缀下标，使对应 pre 值递增
    n = len(nums)
    pre = [0] * (n + 1)
    for i in range(n):
        pre[i + 1] = pre[i] + nums[i]
    dq = [0]
    head = 0
    best = pre[1]   # 至少包含 nums[0] 的窗口，保证 best 有合法初值
    for i in range(1, n + 1):
        # 子数组左端点对应前缀下标 j 要在 [i-k, i-1]
        while dq[head] < i - k:
            head += 1
        cand = pre[i] - pre[dq[head]]
        if cand > best:
            best = cand
        while len(dq) > head and pre[dq[-1]] >= pre[i]:
            dq.pop()
        dq.append(i)
    return best`,
      idea: ["先把前缀和 `pre` 算出来，任意子数组 `[j, i-1]` 的和是 `pre[i] - pre[j]`。", "固定右端点 i，要最大化 `pre[i]-pre[j]`，等价于在 `j ∈ [i-k, i-1]` 里找 `pre[j]` 的最小值。", "用单调递增的队列维护这个滑动区间里的最小前缀和，整体 O(n)。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和 + 单调队列",
      challenge: "O(n * k)"
    },

    /* ================= 21. 定长窗口最大值及出现次数 ================= */
    {
      id: "qm-window-max-with-count",
      title: "定长窗口最大值及出现次数",
      difficulty: "中等",
      fn: "window_max_with_count",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定整数数组 `nums` 和窗口长度 `k`，窗口从左往右每次滑动一格。请对每个窗口返回一个二元组 `[最大值, 该最大值在窗口里出现的次数]`，按窗口顺序组成二维数组返回。",
      constraints: ["1 <= k <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["第一个窗口 [1,3,-1] 最大值 3 出现 1 次，返回 [3,1]；第二个窗口 [3,-1,-3] 返回 [3,1]。", "只有 [9] 一个窗口，最大值 9 出现 1 次，返回 [[9,1]]。", "窗口 [4,4] 最大值 4 出现 2 次，返回 [4,2]。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const k = r.int(1, n);
        const mode = i % 4;
        let v;
        if (mode === 0) v = r.arr(n, -1000, 1000);
        else if (mode === 1) v = r.arr(n, -1000000, 1000000);
        else if (mode === 2) v = r.arr(n, 0, 3);
        else { v = []; for (let t = 1; t <= n; t++) v.push(t); }
        return [v, k];
      },
      edges: [
        [[1, 3, -1, -3, 5], 3],
        [[9], 1],
        [[4, 4, 1], 2],
        [[2, 2, 2, 2], 3],
        [[7, 1, 7], 2]
      ],
      cpp: `vector<vector<int>> window_max_with_count(vector<int>& nums, int k) {
    // 单调队列定位每个窗口的最大值，再在窗口内数它出现了几次
    vector<int> dq;
    int head = 0;
    vector<vector<int>> ans;
    for (int i = 0; i < (int)nums.size(); i++) {
        while ((int)dq.size() > head && nums[dq.back()] <= nums[i]) dq.pop_back();
        dq.push_back(i);
        if (dq[head] <= i - k) head++;
        if (i >= k - 1) {
            int mx = nums[dq[head]];
            int cnt = 0;
            for (int j = i - k + 1; j <= i; j++) if (nums[j] == mx) cnt++;
            vector<int> pairv;
            pairv.push_back(mx);
            pairv.push_back(cnt);
            ans.push_back(pairv);
        }
    }
    return ans;
}`,
      py: `def window_max_with_count(nums, k):
    # 单调队列定位每个窗口的最大值，再在窗口内数它出现了几次
    dq = []
    head = 0
    ans = []
    for i, x in enumerate(nums):
        while len(dq) > head and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[head] <= i - k:
            head += 1
        if i >= k - 1:
            mx = nums[dq[head]]
            cnt = 0
            for j in range(i - k + 1, i + 1):
                if nums[j] == mx:
                    cnt += 1
            ans.append([mx, cnt])
    return ans`,
      idea: ["用单调队列 O(1) 拿到每个窗口的最大值。", "拿到最大值后再扫一遍这个窗口，数它出现了几次（k <= 100，完全够用）。"],
      time: "O(n * k)",
      space: "O(n)",
      methodName: "单调队列 + 计数"
    },

    /* ================= 22. 银行窗口的总等待时间 ================= */
    {
      id: "qm-bank-total-wait",
      title: "银行窗口的总等待时间",
      difficulty: "简单",
      fn: "bank_total_wait",
      params: [["arrivals", "int[]"], ["service", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "银行只有一个窗口。`arrivals[i]` 是第 i 位顾客到达的时间和 `service[i]` 是他办理业务需要的时间，顾客按到达时间非递减的顺序排队。窗口一次只服务一位顾客。请返回所有顾客**等待时间之和**（等待时间 = 开始办理时间 - 到达时间，用 `long long` 接）。",
      constraints: ["1 <= arrivals.length <= 100", "arrivals 非递减，0 <= arrivals[i] <= 1000", "1 <= service[i] <= 10"],
      points: ["用 `cur` 记录窗口变为空闲的时刻：下一位顾客开始办理的时间是 `max(cur, arrivals[i])`。"],
      notes: ["0 时刻到达的顾客立刻办理，用 2 个单位；3 时刻到的人要等到 2 时刻窗口空闲，等 0；5 时刻到的人也是 0，总等待 0。", "只有一位顾客，到达即办理，等待 0。", "两位顾客同时在 1 时刻到达，第一位等 0，第二位要等 1 + 1 = 2，总等待 2。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const arrivals = [];
        let cur = r.int(0, 10);
        for (let t = 0; t < n; t++) {
          if (t > 0) cur += r.int(0, 5);
          arrivals.push(cur);
        }
        const service = r.arr(n, 1, 10);
        return [arrivals, service];
      },
      edges: [
        [[0, 3, 5], [2, 2, 1]],
        [[0], [5]],
        [[1, 2], [1, 1]],
        [[0, 0, 0], [3, 3, 3]],
        [[10, 10], [1, 5]]
      ],
      cpp: `long long bank_total_wait(vector<int>& arrivals, vector<int>& service) {
    // cur 是窗口下一次空闲的时刻
    long long cur = 0, wait = 0;
    for (int i = 0; i < (int)arrivals.size(); i++) {
        if (cur < arrivals[i]) cur = arrivals[i];   // 顾客晚到，窗口先等着
        wait += cur - arrivals[i];                  // 这一位等了多久
        cur += service[i];
    }
    return wait;
}`,
      py: `def bank_total_wait(arrivals, service):
    # cur 是窗口下一次空闲的时刻
    cur = 0
    wait = 0
    for i in range(len(arrivals)):
        if cur < arrivals[i]:
            cur = arrivals[i]
        wait += cur - arrivals[i]
        cur += service[i]
    return wait`,
      idea: ["维护窗口下一次空闲的时刻 `cur`。", "对每位顾客，开始时间是 `max(cur, arrivals[i])`，等待时间就是开始时间减去到达时间；办完后 `cur` 往后推 `service[i]`。", "累加所有等待时间即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "队列模拟"
    },

    /* ================= 23. 按优先级出队的顺序 ================= */
    {
      id: "qm-priority-pop-order",
      title: "按优先级出队的顺序",
      difficulty: "简单",
      fn: "priority_pop_order",
      params: [["values", "int[]"], ["priority", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "有一批元素，第 i 个元素的值是 `values[i]`、优先级是 `priority[i]`。每次从队列中取出**优先级最高**的那个元素（优先级相同取下标更小的，即先来先服务），共取 `k` 次。请按取出的先后顺序返回这些元素的值。",
      constraints: ["1 <= values.length <= 60", "priority.length == values.length", "1 <= k <= values.length", "-1000 <= values[i] <= 1000", "0 <= priority[i] <= 9"],
      notes: ["优先级是 1、3、2，最高的是 20 号（优先级 3）；再取是 30 号（优先级 2），返回 [20, 30]。", "只有一个元素，第一次就取它。", "优先级都是 0 时按先来先服务，返回 [7, 8]。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const k = r.int(1, n);
        const mode = i % 3;
        const values = r.arr(n, -1000, 1000);
        const priority = mode === 0 ? r.arr(n, 0, 9) : (mode === 1 ? r.arr(n, 0, 1) : r.arr(n, 0, 0));
        return [values, priority, k];
      },
      edges: [
        [[10, 20, 30], [1, 3, 2], 2],
        [[5], [9], 1],
        [[7, 8], [0, 0], 2],
        [[-1, -2, -3], [2, 1, 0], 3],
        [[4, 4, 4], [1, 1, 1], 2]
      ],
      cpp: `vector<int> priority_pop_order(vector<int>& values, vector<int>& priority, int k) {
    // 每次线性扫描找当前优先级最高、且下标最小的元素，取 k 次
    int n = (int)values.size();
    vector<bool> gone;
    for (int i = 0; i < n; i++) gone.push_back(false);
    vector<int> ans;
    for (int t = 0; t < k; t++) {
        int best = -1;
        for (int i = 0; i < n; i++) {
            if (gone[i]) continue;
            if (best < 0 || priority[i] > priority[best]) best = i;
        }
        gone[best] = true;
        ans.push_back(values[best]);
    }
    return ans;
}`,
      py: `def priority_pop_order(values, priority, k):
    # 每次线性扫描找当前优先级最高、且下标最小的元素，取 k 次
    n = len(values)
    gone = [False] * n
    ans = []
    for _ in range(k):
        best = -1
        for i in range(n):
            if gone[i]:
                continue
            if best < 0 or priority[i] > priority[best]:
                best = i
        gone[best] = True
        ans.append(values[best])
    return ans`,
      idea: ["用 `gone` 标记已经取走的元素。", "每一轮重新扫一遍所有还在的元素，按「优先级更高优先，优先级相同下标更小优先」选出一个取走。"],
      time: "O(k * n)",
      space: "O(n)",
      methodName: "逐轮扫描",
      challenge: "O(n log n)"
    },

    /* ================= 24. 滑动窗口最大值的变化次数 ================= */
    {
      id: "qm-window-max-change-count",
      title: "滑动窗口最大值的变化次数",
      difficulty: "简单",
      fn: "window_max_change_count",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和窗口长度 `k`，窗口从左往右每次滑动一格。请返回**相邻两个窗口的最大值不同的次数**。只有 1 个窗口时返回 0。",
      constraints: ["1 <= k <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["窗口 [1,3]、[3,-1]、[-1,-3] 的最大值依次是 3、3、-1，只有第 2 到第 3 个窗口之间变了，答案是 1。", "只有一个元素，只有一个窗口，答案是 0。", "窗口 [9,8]、[8,7] 最大值为 9、8，变化 1 次。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const k = r.int(1, n);
        const mode = i % 4;
        let v;
        if (mode === 0) v = r.arr(n, -1000, 1000);
        else if (mode === 1) v = r.arr(n, -1000000000, 1000000000);
        else if (mode === 2) v = r.arr(n, 0, 2);
        else { const fixed = r.int(-1000, 1000); v = []; for (let t = 0; t < n; t++) v.push(fixed); }
        return [v, k];
      },
      edges: [
        [[1, 3, -1, -3, 5], 2],
        [[5], 1],
        [[9, 8, 7], 2],
        [[1, 1, 1], 2],
        [[4, 4, 5, 5], 2]
      ],
      cpp: `int window_max_change_count(vector<int>& nums, int k) {
    // 先求出每个窗口的最大值，再统计相邻最大值不同的次数
    vector<int> dq, wm;
    int head = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        while ((int)dq.size() > head && nums[dq.back()] <= nums[i]) dq.pop_back();
        dq.push_back(i);
        if (dq[head] <= i - k) head++;
        if (i >= k - 1) wm.push_back(nums[dq[head]]);
    }
    int cnt = 0;
    for (int t = 1; t < (int)wm.size(); t++) {
        if (wm[t] != wm[t - 1]) cnt++;
    }
    return cnt;
}`,
      py: `def window_max_change_count(nums, k):
    # 先求出每个窗口的最大值，再统计相邻最大值不同的次数
    dq = []
    head = 0
    wm = []
    for i, x in enumerate(nums):
        while len(dq) > head and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[head] <= i - k:
            head += 1
        if i >= k - 1:
            wm.append(nums[dq[head]])
    cnt = 0
    for t in range(1, len(wm)):
        if wm[t] != wm[t - 1]:
            cnt += 1
    return cnt`,
      idea: ["用单调队列 O(n) 求出所有窗口的最大值序列。", "再相邻比较一遍，统计有多少对不相等。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "单调队列"
    },

    /* ================= 25. 定长窗口的众数 ================= */
    {
      id: "qm-window-mode-value",
      title: "定长窗口的众数",
      difficulty: "中等",
      fn: "window_mode_value",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和窗口长度 `k`（`nums[i]` 在 -10 ~ 10 之间），窗口从左往右每次滑动一格。请返回每个窗口的**众数**（出现次数最多的值）；如果出现次数最多的值有多个，取其中**最小**的那个。",
      constraints: ["1 <= k <= nums.length <= 60", "-10 <= nums[i] <= 10"],
      points: ["值域很小，开一个长度 21 的计数数组，滑动窗口时进一个、出一个，再线性扫一遍找众数。"],
      notes: ["窗口 [1,2,1] 里 1 出现 2 次，众数是 1。", "只有一个元素，众数就是它。", "窗口 [1,1] 众数是 1，[1,2] 里 1 和 2 各一次，取较小的 1。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const k = r.int(1, n);
        const mode = i % 2;
        const v = mode === 0 ? r.arr(n, -10, 10) : r.arr(n, -1, 1);
        return [v, k];
      },
      edges: [
        [[1, 2, 1, 3], 3],
        [[7], 1],
        [[1, 1, 2, 2], 2],
        [[-3, -3, -3], 2],
        [[-2, 0, -2, 0], 3]
      ],
      cpp: `vector<int> window_mode_value(vector<int>& nums, int k) {
    // 值域只有 -10 ~ 10，cnt[v+10] 记录窗口内值 v 出现次数
    vector<int> cnt(21, 0), ans;
    for (int i = 0; i < (int)nums.size(); i++) {
        cnt[nums[i] + 10]++;
        if (i >= k) cnt[nums[i - k] + 10]--;
        if (i >= k - 1) {
            int best = -10, bestc = -1;
            for (int v = -10; v <= 10; v++) {
                if (cnt[v + 10] > bestc) { bestc = cnt[v + 10]; best = v; }
            }
            ans.push_back(best);
        }
    }
    return ans;
}`,
      py: `def window_mode_value(nums, k):
    # 值域只有 -10 ~ 10，cnt[v+10] 记录窗口内值 v 出现次数
    cnt = [0] * 21
    ans = []
    for i, x in enumerate(nums):
        cnt[x + 10] += 1
        if i >= k:
            cnt[nums[i - k] + 10] -= 1
        if i >= k - 1:
            best = -10
            bestc = -1
            for v in range(-10, 11):
                if cnt[v + 10] > bestc:
                    bestc = cnt[v + 10]
                    best = v
            ans.append(best)
    return ans`,
      idea: ["值域只有 21 个数，用计数数组记录窗口内每个值出现的次数。", "窗口每滑一格，新元素计数 +1、离开窗口的元素计数 -1。", "然后从 -10 到 10 扫一遍，取出现次数最多、且值最小的那个。计数相同时由于从小往大扫，第一次出现最大计数就是较小值。"],
      time: "O(21 * n)",
      space: "O(1)",
      methodName: "计数滑动窗口"
    }
  ]
};
