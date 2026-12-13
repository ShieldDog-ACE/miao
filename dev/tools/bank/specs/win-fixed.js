/* 喵站 · 题库 spec · 滑动窗口（定长窗口 25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。本份只做「窗口长度固定为 k」的一类题：
 * 窗口和 / 平均值 / 窗口内计数 / 不同元素个数 / 窗口极值 / 窗口移动时的增量更新。
 * 每题两份参考解（C++ / Python）都是真编译、真运行后逐条交叉验证的。
 */
module.exports = {
  topic: "滑动窗口",
  problems: [
    {
      id: "wf-max-window-sum",
      title: "定长窗口的最大和",
      difficulty: "简单",
      fn: "max_window_sum",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个整数 `k`（`1 <= k <= nums.length`），在所有长度恰好为 `k` 的**连续子数组**中，返回元素和最大的那个和。",
      constraints: ["1 <= nums.length <= 80", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["相邻两个窗口只差「出去一个、进来一个」，不必每次重新求和。"],
      notes: ["四个窗口的和分别是 6、11、9、11，最大是 11。", "只有一个元素时，唯一窗口的和就是它自己。", "两个窗口的和都是 4，最大是 4。"],
      gen: function (r, i) {
        return baseArrK(r, i, 80);
      },
      edges: [
        [[1, 3, 2, 6, 1, 4], 3],
        [[5], 1],
        [[2, 2, 2, 2], 2],
        [[-1, -2, -3, -4], 2],
        [[1000000000, 1000000000, 1], 2]
      ],
      cpp: `long long max_window_sum(vector<int>& nums, int k) {
    // 先算第一个长度为 k 的窗口和
    long long sum = 0;
    for (int i = 0; i < k; i++) sum += nums[i];
    long long best = sum;
    // 窗口每次右移一格：加上新进来的元素，减去滑出去的旧元素
    for (int i = k; i < (int)nums.size(); i++) {
        sum += nums[i] - nums[i - k];
        if (sum > best) best = sum;
    }
    return best;
}`,
      py: `def max_window_sum(nums, k):
    # 第一个窗口的和
    cur = 0
    for j in range(k):
        cur += nums[j]
    best = cur
    # 之后每次右移：加上新元素，去掉最左的旧元素
    for j in range(k, len(nums)):
        cur += nums[j] - nums[j - k]
        if cur > best:
            best = cur
    return best`,
      idea: ["先用一次循环求出第一个窗口的和。", "之后每个窗口都只与上一个窗口相差首尾两个元素，增量更新即可做到 O(n)。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "增量更新窗口和"
    },
    {
      id: "wf-min-window-sum",
      title: "定长窗口的最小和",
      difficulty: "简单",
      fn: "min_window_sum",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个整数 `k`（`1 <= k <= nums.length`），在所有长度恰好为 `k` 的连续子数组中，返回元素和最小的那个和。",
      constraints: ["1 <= nums.length <= 80", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["三个窗口的和分别是 6、3、4，最小是 3。", "只有一个元素时，答案就是它自己。", "全负数时，最小和是 -5。"],
      gen: function (r, i) {
        return baseArrK(r, i, 80);
      },
      edges: [
        [[4, 2, 1, 3, 5], 2],
        [[-5], 1],
        [[1, 2, 3], 3],
        [[-1, -2, -3, -4], 2],
        [[-1000000000, -1000000000, 1], 2]
      ],
      cpp: `long long min_window_sum(vector<int>& nums, int k) {
    // 第一个窗口
    long long sum = 0;
    for (int i = 0; i < k; i++) sum += nums[i];
    long long best = sum;
    // 滑动时只更新一进一出的差值
    for (int i = k; i < (int)nums.size(); i++) {
        sum += nums[i] - nums[i - k];
        if (sum < best) best = sum;
    }
    return best;
}`,
      py: `def min_window_sum(nums, k):
    # 先求第一个窗口的和
    cur = 0
    for j in range(k):
        cur += nums[j]
    best = cur
    # 每次右移一格做增量更新
    for j in range(k, len(nums)):
        cur += nums[j] - nums[j - k]
        if cur < best:
            best = cur
    return best`,
      idea: ["最小和与最大和是同一套滑窗，只是比较方向相反。", "维护当前窗口和，右移时加右端、减左端，全程记住最小值。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "增量更新窗口和"
    },
    {
      id: "wf-window-sums",
      title: "每段定长窗口的和",
      difficulty: "简单",
      fn: "window_sums",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`（`1 <= k <= nums.length`），按从左到右的顺序，返回**每一个**长度为 `k` 的连续子数组的元素和。",
      constraints: ["1 <= nums.length <= 80", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["结果的长度是 `nums.length - k + 1`。"],
      notes: ["窗口是 [1,2]、[2,3]、[3,4]，和依次是 3、5、7。", "窗口长度等于数组长度时只有一个窗口。", "k = 1 时每个窗口和就是元素本身。"],
      gen: function (r, i) {
        return baseArrK(r, i, 80);
      },
      edges: [
        [[1, 2, 3, 4], 2],
        [[7], 1],
        [[2, 2, 2], 3],
        [[-1, 0, 1], 2],
        [[0, 0, 0, 0], 1]
      ],
      cpp: `vector<long long> window_sums(vector<int>& nums, int k) {
    // 先得到第一个窗口和，之后每次右移做增量更新
    long long sum = 0;
    vector<long long> ans;
    for (int i = 0; i < k; i++) sum += nums[i];
    ans.push_back(sum);
    for (int i = k; i < (int)nums.size(); i++) {
        sum += nums[i] - nums[i - k];
        ans.push_back(sum);
    }
    return ans;
}`,
      py: `def window_sums(nums, k):
    # 第一个窗口
    cur = 0
    for j in range(k):
        cur += nums[j]
    ans = [cur]
    # 逐个右移并记录增量更新后的和
    for j in range(k, len(nums)):
        cur += nums[j] - nums[j - k]
        ans.append(cur)
    return ans`,
      idea: ["先算出首窗口和，放进答案。", "随后每个位置右移一格，用「加右端、减左端」更新，顺次记录。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "滑动窗口增量更新"
    },
    {
      id: "wf-floor-window-average",
      title: "定长窗口平均值的整数部分",
      difficulty: "中等",
      fn: "floor_window_average",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，对每一个长度为 `k` 的连续子数组，求「元素和除以 `k` 后**向下取整**」的值（即数学上的 `floor`，负数也向更小的方向取整），按窗口顺序返回这些整数。",
      constraints: ["1 <= nums.length <= 80", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["向下取整和 C++ 整数除法的「向 0 截断」不一样，负数和除不尽时要额外减一。"],
      notes: ["窗口和是 3、5、7，除以 2 向下取整得到 1、2、3。", "窗口和是 -3，-3 / 2 向下取整是 -2（不是 -1）。", "只有一个元素时，平均值就是它自己。"],
      gen: function (r, i) {
        return baseArrK(r, i, 80);
      },
      edges: [
        [[1, 2, 3, 4], 2],
        [[-1, -2], 2],
        [[2], 1],
        [[7, 8, 9], 2],
        [[-5, 0], 1]
      ],
      cpp: `vector<int> floor_window_average(vector<int>& nums, int k) {
    int n = (int)nums.size();
    long long sum = 0;
    for (int i = 0; i < k; i++) sum += nums[i];
    vector<int> ans;
    for (int i = k - 1; i < n; i++) {
        if (i >= k) sum += nums[i] - nums[i - k];
        // 向下取整：C++ 的 / 对负数向 0 截断，除不尽时要再往小调一格
        long long q = sum / k;
        if (sum % k != 0 && sum < 0) q--;
        ans.push_back((int)q);
    }
    return ans;
}`,
      py: `def floor_window_average(nums, k):
    n = len(nums)
    cur = 0
    for j in range(k):
        cur += nums[j]
    ans = []
    for i in range(k - 1, n):
        if i >= k:
            cur += nums[i] - nums[i - k]
        # Python 的 // 对负数已经就是向下取整
        ans.append(cur // k)
    return ans`,
      idea: ["仍然用滑窗维护窗口和，再对每个窗口和做一次整数除法。", "关键是取整口径：统一规定为向下取整，C++ 需要对负余数手动修正。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "滑窗 + 向下取整"
    },
    {
      id: "wf-even-window-count",
      title: "每个定长窗口里的偶数个数",
      difficulty: "简单",
      fn: "even_window_count",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，对每一个长度为 `k` 的连续子数组，统计其中**偶数**的个数，按窗口顺序返回。`0` 也算偶数。",
      constraints: ["1 <= nums.length <= 80", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["每个窗口里都恰好有一个偶数，答案是 [1, 1, 1]。", "只有一个元素 2，它是偶数。", "全奇数，所有窗口的答案都是 0。"],
      gen: function (r, i) {
        return baseArrK(r, i, 80);
      },
      edges: [
        [[1, 2, 3, 4, 5], 2],
        [[2], 1],
        [[1, 3, 5], 2],
        [[-2, -4, 6], 2],
        [[0, 0, 0], 1]
      ],
      cpp: `vector<int> even_window_count(vector<int>& nums, int k) {
    // 先数第一个窗口里的偶数
    int cnt = 0;
    for (int i = 0; i < k; i++) if (nums[i] % 2 == 0) cnt++;
    vector<int> ans;
    ans.push_back(cnt);
    // 右移时只关心出窗口/进窗口的两个元素是否偶数
    for (int i = k; i < (int)nums.size(); i++) {
        if (nums[i - k] % 2 == 0) cnt--;
        if (nums[i] % 2 == 0) cnt++;
        ans.push_back(cnt);
    }
    return ans;
}`,
      py: `def even_window_count(nums, k):
    # 第一个窗口的偶数计数
    cnt = 0
    for j in range(k):
        if nums[j] % 2 == 0:
            cnt += 1
    ans = [cnt]
    # 滑动：左端若是偶数就减一，右端若是偶数就加一
    for j in range(k, len(nums)):
        if nums[j - k] % 2 == 0:
            cnt -= 1
        if nums[j] % 2 == 0:
            cnt += 1
        ans.append(cnt)
    return ans`,
      idea: ["维护当前窗口里偶数的个数。", "窗口右移时，只需检查离开的元素和进入的元素，各自调整计数即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "窗口内计数增量维护"
    },
    {
      id: "wf-distinct-window-count",
      title: "定长窗口内不同元素个数",
      difficulty: "中等",
      fn: "distinct_window_count",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，对每一个长度为 `k` 的连续子数组，统计其中**不同整数的个数**（重复的值只算一次），按窗口顺序返回。",
      constraints: ["1 <= nums.length <= 40", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["本题规模较小，每个窗口单独用集合统计即可；熟练后可以尝试用哈希表维护窗口内的频次。"],
      notes: ["窗口 [1,1] 只有一种数，[1,2] 有两种，答案是 [1, 2]。", "只有一个元素，不同元素个数是 1。", "整个数组都相同，任何窗口都只有 1 种数。"],
      gen: function (r, i) {
        return baseArrK(r, i, 40);
      },
      edges: [
        [[1, 1, 2], 2],
        [[5], 1],
        [[1, 2, 3, 4], 2],
        [[1, 1, 1], 2],
        [[2, 3, 2], 3]
      ],
      cpp: `vector<int> distinct_window_count(vector<int>& nums, int k) {
    int n = (int)nums.size();
    vector<int> ans;
    for (int i = 0; i + k <= n; i++) {
        // 每个窗口单独用一个集合去重
        unordered_set<int> seen;
        for (int j = i; j < i + k; j++) seen.insert(nums[j]);
        ans.push_back((int)seen.size());
    }
    return ans;
}`,
      py: `def distinct_window_count(nums, k):
    n = len(nums)
    ans = []
    for i in range(n - k + 1):
        # 逐个元素塞进集合，集合大小就是不同元素个数
        seen = set()
        for j in range(i, i + k):
            seen.add(nums[j])
        ans.append(len(seen))
    return ans`,
      idea: ["对每个窗口，把元素放进集合，集合大小就是不同元素个数。", "本题 n 很小，O(n·k) 足够快；窗口滑动时也可以用哈希表维护频次做到 O(n)。"],
      time: "O(n * k)",
      space: "O(k)",
      challenge: "O(n)",
      methodName: "逐窗口集合去重"
    },
    {
      id: "wf-max-of-window",
      title: "定长窗口内的最大值",
      difficulty: "简单",
      fn: "max_of_window",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，对每一个长度为 `k` 的连续子数组，求其中的**最大值**，按窗口顺序返回。",
      constraints: ["1 <= nums.length <= 40", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["本题规模较小，每个窗口扫一遍求最大值即可；大数据的做法是单调队列。"],
      notes: ["四个窗口的最大值分别是 3、3、5、5。", "只有一个元素时，答案就是它自己。", "全是负数时，每个窗口的最大值仍是其中最大的负数。"],
      gen: function (r, i) {
        return baseArrK(r, i, 40);
      },
      edges: [
        [[1, 3, 2, 5, 4], 2],
        [[7], 1],
        [[-1, -2, -3], 2],
        [[2, 1, 2, 1], 3],
        [[0], 1]
      ],
      cpp: `vector<int> max_of_window(vector<int>& nums, int k) {
    int n = (int)nums.size();
    vector<int> ans;
    for (int i = 0; i + k <= n; i++) {
        // 窗口内打擂台找最大值
        int best = nums[i];
        for (int j = i + 1; j < i + k; j++) {
            if (nums[j] > best) best = nums[j];
        }
        ans.push_back(best);
    }
    return ans;
}`,
      py: `def max_of_window(nums, k):
    n = len(nums)
    ans = []
    for i in range(n - k + 1):
        # 在每个窗口里维护一个擂主
        best = nums[i]
        for j in range(i + 1, i + k):
            if nums[j] > best:
                best = nums[j]
        ans.append(best)
    return ans`,
      idea: ["对每个窗口内部打擂台，扫一遍得到最大值。", "窗口之间会有大量重复比较，规模大时应改用单调队列，把总复杂度降到 O(n)。"],
      time: "O(n * k)",
      space: "O(n)",
      challenge: "O(n)",
      methodName: "逐窗口打擂台"
    },
    {
      id: "wf-argmax-window",
      title: "定长窗口最大值的位置偏移",
      difficulty: "中等",
      fn: "argmax_window",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，对每一个长度为 `k` 的连续子数组，找出其中**最大值**所在的位置，用「相对窗口起点的偏移量」表示并返回。如果有多个相同的最大值，取**最靠左**的那个。",
      constraints: ["1 <= nums.length <= 40", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["窗口 [1,9] 的最大值 9 在偏移 1，窗口 [9,3] 的最大值在偏移 0，答案是 [1, 0]。", "只有一个元素时，偏移总是 0。", "窗口内全是相同的数 2，最靠左的最大值偏移是 0。"],
      gen: function (r, i) {
        return baseArrK(r, i, 40);
      },
      edges: [
        [[1, 9, 3], 2],
        [[5], 1],
        [[2, 2, 2], 2],
        [[1, 2, 3], 3],
        [[3, 1, 2], 2]
      ],
      cpp: `vector<int> argmax_window(vector<int>& nums, int k) {
    int n = (int)nums.size();
    vector<int> ans;
    for (int i = 0; i + k <= n; i++) {
        // best 记录最大值，pos 记录它相对窗口起点的偏移
        int best = nums[i], pos = 0;
        for (int j = 1; j < k; j++) {
            if (nums[i + j] > best) { best = nums[i + j]; pos = j; }
        }
        ans.push_back(pos);
    }
    return ans;
}`,
      py: `def argmax_window(nums, k):
    n = len(nums)
    ans = []
    for i in range(n - k + 1):
        # 只有严格更大才换擂主，这样并列时保留最靠左的位置
        best = nums[i]
        pos = 0
        for j in range(1, k):
            if nums[i + j] > best:
                best = nums[i + j]
                pos = j
        ans.append(pos)
    return ans`,
      idea: ["在每个窗口内打擂台，同时记住最大值所在位置。", "用「严格大于才更新」保证并列最大值时保留最靠左的那个。"],
      time: "O(n * k)",
      space: "O(n)",
      methodName: "逐窗口打擂台并记录位置"
    },
    {
      id: "wf-window-sum-range",
      title: "定长窗口和的最大最小差",
      difficulty: "中等",
      fn: "window_sum_range",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，先求出所有长度为 `k` 的连续子数组的和，再返回这些和中**最大值与最小值之差**。",
      constraints: ["1 <= nums.length <= 80", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["窗口和是 3、5、7，最大值减最小值是 4。", "只有一个窗口时，最大值与最小值相同，差是 0。", "窗口和是 3、5，差是 2。"],
      gen: function (r, i) {
        return baseArrK(r, i, 80);
      },
      edges: [
        [[1, 2, 3, 4], 2],
        [[5], 1],
        [[1, 2, 3], 2],
        [[-1, -2, -3], 2],
        [[1000000000, -1000000000], 2]
      ],
      cpp: `long long window_sum_range(vector<int>& nums, int k) {
    int n = (int)nums.size();
    long long sum = 0;
    for (int i = 0; i < k; i++) sum += nums[i];
    // 滑动过程中同时维护窗口和的最大值与最小值
    long long mx = sum, mn = sum;
    for (int i = k; i < n; i++) {
        sum += nums[i] - nums[i - k];
        if (sum > mx) mx = sum;
        if (sum < mn) mn = sum;
    }
    return mx - mn;
}`,
      py: `def window_sum_range(nums, k):
    n = len(nums)
    cur = 0
    for j in range(k):
        cur += nums[j]
    mx = cur
    mn = cur
    # 每滑一步就更新当前窗口和的最大值与最小值
    for j in range(k, n):
        cur += nums[j] - nums[j - k]
        if cur > mx:
            mx = cur
        if cur < mn:
            mn = cur
    return mx - mn`,
      idea: ["用滑窗得到每一个窗口和。", "在滑动过程中同步维护窗口和的最大值与最小值，最后相减即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑窗 + 双极值"
    },
    {
      id: "wf-argmin-window",
      title: "最小窗口和的起点",
      difficulty: "中等",
      fn: "argmin_window",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，在所有长度为 `k` 的连续子数组中，找出元素和最小的那个窗口，返回它的**起始下标**（从 0 开始）。如果有多个窗口的和并列最小，返回**最靠左**的起点。",
      constraints: ["1 <= nums.length <= 80", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["窗口和是 4、3、7，最小是 3，起点是 1。", "只有一个窗口时，起点一定是 0。", "两个窗口和都是 4，并列最小取最靠左的 0。"],
      gen: function (r, i) {
        return baseArrK(r, i, 80);
      },
      edges: [
        [[3, 1, 2, 5], 2],
        [[7], 1],
        [[2, 2, 2], 2],
        [[-1, 2, -3], 2],
        [[5, 4, 3], 2]
      ],
      cpp: `int argmin_window(vector<int>& nums, int k) {
    int n = (int)nums.size();
    long long sum = 0;
    for (int i = 0; i < k; i++) sum += nums[i];
    long long best = sum;
    int bestStart = 0;
    for (int i = k; i < n; i++) {
        sum += nums[i] - nums[i - k];
        // 只有严格更小才更新，保证并列时保留最靠左的起点
        if (sum < best) { best = sum; bestStart = i - k + 1; }
    }
    return bestStart;
}`,
      py: `def argmin_window(nums, k):
    n = len(nums)
    cur = 0
    for j in range(k):
        cur += nums[j]
    best = cur
    best_start = 0
    # 严格更小才更新，并列时自然保留最靠左的起点
    for j in range(k, n):
        cur += nums[j] - nums[j - k]
        if cur < best:
            best = cur
            best_start = j - k + 1
    return best_start`,
      idea: ["滑动维护窗口和，记录当前最小和以及对应的窗口起点。", "用「严格小于才更新」保证并列最小值的取最左口径。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑窗记录最小起点"
    },
    {
      id: "wf-count-target-window-sum",
      title: "和等于目标的定长窗口个数",
      difficulty: "中等",
      fn: "count_target_window_sum",
      params: [["nums", "int[]"], ["k", "int"], ["target", "long long"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`、窗口长度 `k` 和一个目标值 `target`，统计所有长度为 `k` 的连续子数组中，**元素和恰好等于 `target`** 的窗口个数。",
      constraints: ["1 <= nums.length <= 80", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9", "-10^18 <= target <= 10^18"],
      points: ["窗口可能有负数，所以不能因为和超过目标就提前停止。"],
      notes: ["窗口和是 3、5、7，只有一个等于 5。", "两个窗口的和都是 2，答案都是 2。", "窗口和是 3、5，没有等于 6 的，答案是 0。"],
      gen: function (r, i) {
        const nums = windowNums(r, i, 80);
        const n = nums.length;
        let k;
        if (i % 9 === 0) k = 1;
        else if (i % 9 === 1) k = n;
        else k = r.int(1, n);
        let target;
        if (i % 3 === 0) {
          // 从某个真实窗口里取和当目标，保证至少命中一次
          const s = r.int(0, n - k);
          let sum = 0;
          for (let t = s; t < s + k; t++) sum += nums[t];
          target = sum;
        } else if (i % 3 === 1) {
          target = r.int(-100, 100);
        } else {
          target = r.int(-1000000000000, 1000000000000);
        }
        return [nums, k, target];
      },
      edges: [
        [[1, 2, 3, 4], 2, 5],
        [[1, 1, 1], 2, 2],
        [[5], 1, 5],
        [[1, 2], 1, 3],
        [[2, 2], 2, 4]
      ],
      cpp: `int count_target_window_sum(vector<int>& nums, int k, long long target) {
    int n = (int)nums.size();
    long long sum = 0;
    for (int i = 0; i < k; i++) sum += nums[i];
    int cnt = (sum == target) ? 1 : 0;
    // 每滑一步就和目标比一次，相等就计数
    for (int i = k; i < n; i++) {
        sum += nums[i] - nums[i - k];
        if (sum == target) cnt++;
    }
    return cnt;
}`,
      py: `def count_target_window_sum(nums, k, target):
    n = len(nums)
    cur = 0
    for j in range(k):
        cur += nums[j]
    cnt = 1 if cur == target else 0
    # 滑动过程里逐个窗口和目标比较
    for j in range(k, n):
        cur += nums[j] - nums[j - k]
        if cur == target:
            cnt += 1
    return cnt`,
      idea: ["用滑窗依次得到每个窗口的和。", "每得到一个窗口和就和 `target` 比较，相等则计数加一。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑窗计数"
    },
    {
      id: "wf-first-window-reaching",
      title: "第一个和达到阈值的窗口",
      difficulty: "中等",
      fn: "first_window_reaching",
      params: [["nums", "int[]"], ["k", "int"], ["target", "long long"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`、窗口长度 `k` 和一个阈值 `target`，从左到右检查每个长度为 `k` 的窗口，返回**第一个**窗口和**大于等于** `target` 的窗口起始下标；如果所有窗口都不满足，返回 `-1`。",
      constraints: ["1 <= nums.length <= 80", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9", "-10^18 <= target <= 10^18"],
      notes: ["窗口和是 3、5、7，第一个大于等于 6 的是以 2 开头的窗口。", "唯一的窗口和是 5，已经大于等于 5，起点是 0。", "窗口和最大只有 2，达不到 10，返回 -1。"],
      gen: function (r, i) {
        const nums = windowNums(r, i, 80);
        const n = nums.length;
        let k;
        if (i % 9 === 0) k = 1;
        else if (i % 9 === 1) k = n;
        else k = r.int(1, n);
        let target;
        if (i % 3 === 0) {
          const s = r.int(0, n - k);
          let sum = 0;
          for (let t = s; t < s + k; t++) sum += nums[t];
          target = sum;
        } else if (i % 3 === 1) {
          target = r.int(-100, 100);
        } else {
          target = r.int(-1000000000000, 1000000000000);
        }
        return [nums, k, target];
      },
      edges: [
        [[1, 2, 3, 4], 2, 6],
        [[5], 1, 5],
        [[1, 2], 1, 10],
        [[2, 2, 2], 2, 4],
        [[-1, -2], 1, -1]
      ],
      cpp: `int first_window_reaching(vector<int>& nums, int k, long long target) {
    int n = (int)nums.size();
    long long sum = 0;
    for (int i = 0; i < k; i++) sum += nums[i];
    if (sum >= target) return 0;
    for (int i = k; i < n; i++) {
        sum += nums[i] - nums[i - k];
        // 第一个满足条件的窗口直接返回它的起点
        if (sum >= target) return i - k + 1;
    }
    return -1;
}`,
      py: `def first_window_reaching(nums, k, target):
    n = len(nums)
    cur = 0
    for j in range(k):
        cur += nums[j]
    if cur >= target:
        return 0
    # 从左到右找第一个达到阈值的窗口
    for j in range(k, n):
        cur += nums[j] - nums[j - k]
        if cur >= target:
            return j - k + 1
    return -1`,
      idea: ["从最左边的窗口开始，滑动维护每个窗口和。", "一旦窗口和大于等于阈值就立刻返回该窗口起点；滑完仍未出现返回 -1。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑窗早停"
    },
    {
      id: "wf-window-has-duplicate",
      title: "定长窗口内是否存在重复元素",
      difficulty: "中等",
      fn: "window_has_duplicate",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "bool[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，对每一个长度为 `k` 的连续子数组，判断其中**是否存在重复出现的元素**，按窗口顺序返回布尔数组。",
      constraints: ["1 <= nums.length <= 40", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["窗口 [1,1] 有重复，[1,2] 没有重复，答案是 [true, false]。", "只有一个元素的窗口不可能重复，答案是 false。", "窗口 [1,2,3] 没有重复。"],
      gen: function (r, i) {
        return baseArrK(r, i, 40);
      },
      edges: [
        [[1, 1, 2], 2],
        [[5], 1],
        [[1, 2, 3], 2],
        [[2, 2, 2], 2],
        [[1, 2, 1], 3]
      ],
      cpp: `vector<bool> window_has_duplicate(vector<int>& nums, int k) {
    int n = (int)nums.size();
    vector<bool> ans;
    for (int i = 0; i + k <= n; i++) {
        // 用集合登记窗口内已经出现过的值
        unordered_set<int> seen;
        bool dup = false;
        for (int j = i; j < i + k; j++) {
            if (seen.count(nums[j])) { dup = true; break; }
            seen.insert(nums[j]);
        }
        ans.push_back(dup);
    }
    return ans;
}`,
      py: `def window_has_duplicate(nums, k):
    n = len(nums)
    ans = []
    for i in range(n - k + 1):
        # 集合里已存在的值再次出现，就说明有重复
        seen = set()
        dup = False
        for j in range(i, i + k):
            if nums[j] in seen:
                dup = True
                break
            seen.add(nums[j])
        ans.append(dup)
    return ans`,
      idea: ["对每个窗口用集合登记见过的元素。", "一旦发现某个元素已经在集合里，说明窗口内有重复，立即停止扫描。"],
      time: "O(n * k)",
      space: "O(k)",
      challenge: "O(n)",
      methodName: "逐窗口集合判重"
    },
    {
      id: "wf-window-has-adjacent-equal",
      title: "定长窗口内是否存在相邻相等元素",
      difficulty: "中等",
      fn: "window_has_adjacent_equal",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "bool[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，对每一个长度为 `k` 的连续子数组，判断其中是否有一对**相邻且相等**的元素（即存在下标 `j` 使得 `nums[j] == nums[j+1]`，且两者都在窗口内），按窗口顺序返回布尔数组。",
      constraints: ["1 <= nums.length <= 40", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["窗口 [1,1] 有相邻相等元素，[1,2] 没有，答案是 [true, false]。", "只有单个元素的窗口没有相邻对，答案是 false。", "窗口 [1,2,2] 中 2 与 2 相邻且相等。"],
      gen: function (r, i) {
        return baseArrK(r, i, 40);
      },
      edges: [
        [[1, 1, 2], 2],
        [[1, 2, 3], 2],
        [[5], 1],
        [[2, 2, 2, 2], 2],
        [[1, 2, 2, 3], 3]
      ],
      cpp: `vector<bool> window_has_adjacent_equal(vector<int>& nums, int k) {
    int n = (int)nums.size();
    vector<bool> ans;
    for (int i = 0; i + k <= n; i++) {
        // 在窗口内部检查每一对相邻元素
        bool ok = false;
        for (int j = i; j + 1 < i + k; j++) {
            if (nums[j] == nums[j + 1]) { ok = true; break; }
        }
        ans.push_back(ok);
    }
    return ans;
}`,
      py: `def window_has_adjacent_equal(nums, k):
    n = len(nums)
    ans = []
    for i in range(n - k + 1):
        # 窗口内逐对比较相邻元素
        ok = False
        for j in range(i, i + k - 1):
            if nums[j] == nums[j + 1]:
                ok = True
                break
        ans.append(ok)
    return ans`,
      idea: ["每个窗口内枚举相邻的两对元素，比较是否相等。", "k = 1 时窗口内没有相邻对，答案一律为 false。"],
      time: "O(n * k)",
      space: "O(n)",
      methodName: "窗口内相邻对检查"
    },
    {
      id: "wf-window-sum-parity",
      title: "定长窗口和的奇偶性",
      difficulty: "简单",
      fn: "window_sum_parity",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "bool[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，对每一个长度为 `k` 的连续子数组，判断它的元素和是否为**偶数**，按窗口顺序返回布尔数组。",
      constraints: ["1 <= nums.length <= 80", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["窗口和是 3、5、7，全是奇数，答案是 [false, false, false]。", "只有一个元素 2，和是偶数。", "窗口和是 4、8，都是偶数。"],
      gen: function (r, i) {
        return baseArrK(r, i, 80);
      },
      edges: [
        [[1, 2, 3, 4], 2],
        [[2], 1],
        [[1, 3, 5], 2],
        [[-1, -2], 1],
        [[0, 0], 2]
      ],
      cpp: `vector<bool> window_sum_parity(vector<int>& nums, int k) {
    int n = (int)nums.size();
    long long sum = 0;
    for (int i = 0; i < k; i++) sum += nums[i];
    vector<bool> ans;
    ans.push_back(sum % 2 == 0);
    for (int i = k; i < n; i++) {
        sum += nums[i] - nums[i - k];
        ans.push_back(sum % 2 == 0);
    }
    return ans;
}`,
      py: `def window_sum_parity(nums, k):
    n = len(nums)
    cur = 0
    for j in range(k):
        cur += nums[j]
    ans = [cur % 2 == 0]
    # 滑动维护窗口和，再判断奇偶
    for j in range(k, n):
        cur += nums[j] - nums[j - k]
        ans.append(cur % 2 == 0)
    return ans`,
      idea: ["滑动维护每个窗口的元素和。", "对每个和取模 2，余数为 0 就是偶数；负数取模同样适用。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "滑窗 + 奇偶判断"
    },
    {
      id: "wf-window-above-mean-count",
      title: "窗口内严格大于平均值的元素个数",
      difficulty: "中等",
      fn: "window_above_mean_count",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，对每一个长度为 `k` 的连续子数组，统计其中**严格大于该窗口算术平均值**的元素个数，按窗口顺序返回。",
      constraints: ["1 <= nums.length <= 40", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["平均值可能是小数：不要用浮点，可以两边同乘 `k` 把比较变成整数运算。"],
      notes: ["窗口 [1,2] 平均 1.5，2 比它大；[2,3] 平均 2.5，只有 3 更大；[3,4] 平均 3.5，只有 4 更大，答案是 [2,1,1]。", "单个元素 5 的平均值就是 5，没有元素**严格**大于它，答案是 0。", "窗口 [2,2] 平均 2，没有元素严格大于平均值。"],
      gen: function (r, i) {
        return baseArrK(r, i, 40);
      },
      edges: [
        [[1, 2, 3, 4], 2],
        [[5], 1],
        [[2, 2, 2], 2],
        [[-3, -1], 2],
        [[1, 2, 3], 3]
      ],
      cpp: `vector<int> window_above_mean_count(vector<int>& nums, int k) {
    int n = (int)nums.size();
    vector<int> ans;
    for (int i = 0; i + k <= n; i++) {
        long long sum = 0;
        for (int j = i; j < i + k; j++) sum += nums[j];
        // x 严格大于平均值 sum/k 等价于 x*k > sum（k 为正数）
        int cnt = 0;
        for (int j = i; j < i + k; j++) {
            if ((long long)nums[j] * k > sum) cnt++;
        }
        ans.push_back(cnt);
    }
    return ans;
}`,
      py: `def window_above_mean_count(nums, k):
    n = len(nums)
    ans = []
    for i in range(n - k + 1):
        total = 0
        for j in range(i, i + k):
            total += nums[j]
        # 避免浮点：x 严格大于 total/k 等价于 x*k > total
        cnt = 0
        for j in range(i, i + k):
            if nums[j] * k > total:
                cnt += 1
        ans.append(cnt)
    return ans`,
      idea: ["先求窗口和 `sum`，窗口平均值就是 `sum / k`。", "避免浮点：把 `x > sum / k` 两边同乘正数 `k`，得到整数比较 `x * k > sum`。"],
      time: "O(n * k)",
      space: "O(n)",
      methodName: "整数化平均值比较"
    },
    {
      id: "wf-window-max-range",
      title: "定长窗口极差的最大值",
      difficulty: "中等",
      fn: "window_max_range",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，对每个长度为 `k` 的连续子数组求「最大值减最小值」（极差），再返回所有极差中的**最大值**。",
      constraints: ["1 <= nums.length <= 40", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["三个窗口的极差是 4、3、6，最大是 6。", "只有一个元素时极差为 0。", "全相同的元素，极差为 0。"],
      gen: function (r, i) {
        return baseArrK(r, i, 40);
      },
      edges: [
        [[1, 5, 2, 8], 2],
        [[7], 1],
        [[3, 1, 4, 2], 3],
        [[-5, -1, -9], 2],
        [[2, 2, 2], 2]
      ],
      cpp: `long long window_max_range(vector<int>& nums, int k) {
    int n = (int)nums.size();
    long long best = 0;
    for (int i = 0; i + k <= n; i++) {
        int mx = nums[i], mn = nums[i];
        for (int j = i + 1; j < i + k; j++) {
            if (nums[j] > mx) mx = nums[j];
            if (nums[j] < mn) mn = nums[j];
        }
        long long range = (long long)mx - mn;
        if (range > best) best = range;
    }
    return best;
}`,
      py: `def window_max_range(nums, k):
    n = len(nums)
    best = 0
    for i in range(n - k + 1):
        mx = nums[i]
        mn = nums[i]
        for j in range(i + 1, i + k):
            if nums[j] > mx:
                mx = nums[j]
            if nums[j] < mn:
                mn = nums[j]
        diff = mx - mn
        if diff > best:
            best = diff
    return best`,
      idea: ["在每个窗口内同时维护最大值和最小值，两者相减得到极差。", "对所有窗口的极差取最大即可。"],
      time: "O(n * k)",
      space: "O(1)",
      methodName: "逐窗口双极值"
    },
    {
      id: "wf-window-all-negative",
      title: "定长窗口是否全为负数",
      difficulty: "简单",
      fn: "window_all_negative",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "bool[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，对每一个长度为 `k` 的连续子数组，判断其中是否**所有元素都严格小于 0**，按窗口顺序返回布尔数组。",
      constraints: ["1 <= nums.length <= 80", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["窗口 [-1,-2] 全为负数，窗口 [-2,3] 不是，答案是 [true, false]。", "只有一个元素 -5，全为负数。", "窗口 [1,2] 里没有负数。"],
      gen: function (r, i) {
        return baseArrK(r, i, 80);
      },
      edges: [
        [[-1, -2, 3], 2],
        [[-5], 1],
        [[1, 2], 1],
        [[-1, -2, -3], 2],
        [[0, -1], 2]
      ],
      cpp: `vector<bool> window_all_negative(vector<int>& nums, int k) {
    int n = (int)nums.size();
    int neg = 0;
    for (int i = 0; i < k; i++) if (nums[i] < 0) neg++;
    vector<bool> ans;
    ans.push_back(neg == k);
    // 维护窗口内负数个数：出窗口若为负、进窗口若为负，各调整一次
    for (int i = k; i < n; i++) {
        if (nums[i - k] < 0) neg--;
        if (nums[i] < 0) neg++;
        ans.push_back(neg == k);
    }
    return ans;
}`,
      py: `def window_all_negative(nums, k):
    n = len(nums)
    neg = 0
    for j in range(k):
        if nums[j] < 0:
            neg += 1
    ans = [neg == k]
    # 滑动时维护窗口内负数个数，等于窗口长度即全为负数
    for j in range(k, n):
        if nums[j - k] < 0:
            neg -= 1
        if nums[j] < 0:
            neg += 1
        ans.append(neg == k)
    return ans`,
      idea: ["维护当前窗口里负数的个数。", "负数个数恰好等于窗口长度 `k` 时，窗口内全部是负数。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "窗口负数计数"
    },
    {
      id: "wf-window-product-sign",
      title: "定长窗口内元素乘积的符号",
      difficulty: "中等",
      fn: "window_product_sign",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，对每一个长度为 `k` 的连续子数组，求其中所有元素**乘积的符号**：正数返回 `1`，负数返回 `-1`，只要含有 `0` 就返回 `0`。按窗口顺序返回。",
      constraints: ["1 <= nums.length <= 80", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["不需要真的把乘积算出来（会溢出），只需要统计 0 的个数和负数的个数。"],
      notes: ["窗口 [1,2] 乘积为 2，符号 1；[2,3] 乘积 6，符号 1。", "窗口 [-1,2] 乘积 -2，符号 -1；[2,3] 符号 1。", "窗口 [0,5] 含 0，符号 0。"],
      gen: function (r, i) {
        return baseArrK(r, i, 80);
      },
      edges: [
        [[1, 2, 3], 2],
        [[-1, 2, 3], 2],
        [[0, 5], 2],
        [[-1, -2], 2],
        [[2, 3, 4], 3]
      ],
      cpp: `vector<int> window_product_sign(vector<int>& nums, int k) {
    int n = (int)nums.size();
    int zeros = 0, negs = 0;
    for (int i = 0; i < k; i++) {
        if (nums[i] == 0) zeros++;
        else if (nums[i] < 0) negs++;
    }
    vector<int> ans;
    for (int i = k - 1; i < n; i++) {
        if (i >= k) {
            if (nums[i - k] == 0) zeros--;
            else if (nums[i - k] < 0) negs--;
            if (nums[i] == 0) zeros++;
            else if (nums[i] < 0) negs++;
        }
        // 有 0 则乘积为 0；否则看负数个数的奇偶
        int sign = zeros > 0 ? 0 : (negs % 2 == 1 ? -1 : 1);
        ans.push_back(sign);
    }
    return ans;
}`,
      py: `def window_product_sign(nums, k):
    n = len(nums)
    zeros = 0
    negs = 0
    for j in range(k):
        if nums[j] == 0:
            zeros += 1
        elif nums[j] < 0:
            negs += 1
    ans = []
    for i in range(k - 1, n):
        if i >= k:
            if nums[i - k] == 0:
                zeros -= 1
            elif nums[i - k] < 0:
                negs -= 1
            if nums[i] == 0:
                zeros += 1
            elif nums[i] < 0:
                negs += 1
        # 含 0 则符号为 0；否则由负数个数的奇偶决定
        if zeros > 0:
            ans.append(0)
        elif negs % 2 == 1:
            ans.append(-1)
        else:
            ans.append(1)
    return ans`,
      idea: ["乘积的符号只由「有没有 0」和「负数个数的奇偶」决定，不需要真的乘。", "滑窗时维护窗口内 0 的个数与负数个数，再按规则给出符号即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "零与负数计数"
    },
    {
      id: "wf-window-max-even",
      title: "定长窗口内最大的偶数",
      difficulty: "中等",
      fn: "window_max_even",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，对每一个长度为 `k` 的连续子数组，求其中**最大的偶数**；如果窗口里没有偶数，就返回 `-1`。按窗口顺序返回。",
      constraints: ["1 <= nums.length <= 40", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["窗口 [1,2] 中最大偶数是 2；[2,3] 是 2；[3,4] 是 4，答案是 [2,2,4]。", "窗口 [7,9] 没有偶数，返回 -1。", "窗口 [-4,-2] 都是偶数，最大是 -2。"],
      gen: function (r, i) {
        return baseArrK(r, i, 40);
      },
      edges: [
        [[1, 2, 3, 4], 2],
        [[7, 9], 2],
        [[-4, -2], 2],
        [[2], 1],
        [[1, 3, 5, 8], 3]
      ],
      cpp: `vector<int> window_max_even(vector<int>& nums, int k) {
    int n = (int)nums.size();
    vector<int> ans;
    for (int i = 0; i + k <= n; i++) {
        bool found = false;
        int best = 0;
        for (int j = i; j < i + k; j++) {
            if (nums[j] % 2 != 0) continue;
            if (!found || nums[j] > best) { best = nums[j]; found = true; }
        }
        ans.push_back(found ? best : -1);
    }
    return ans;
}`,
      py: `def window_max_even(nums, k):
    n = len(nums)
    ans = []
    for i in range(n - k + 1):
        found = False
        best = 0
        for j in range(i, i + k):
            if nums[j] % 2 != 0:
                continue
            if not found or nums[j] > best:
                best = nums[j]
                found = True
        ans.append(best if found else -1)
    return ans`,
      idea: ["每个窗口内只考虑偶数，打擂台找最大值。", "用一个 `found` 标记区分「没找到偶数」和「最大偶数是 0 或负数」两种情况。"],
      time: "O(n * k)",
      space: "O(n)",
      methodName: "逐窗口筛选打擂台"
    },
    {
      id: "wf-window-all-same-count",
      title: "定长窗口内元素全部相同的窗口个数",
      difficulty: "简单",
      fn: "window_all_same_count",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，统计有多少个长度为 `k` 的连续子数组满足：窗口内**所有元素都相同**。返回满足条件的窗口个数。",
      constraints: ["1 <= nums.length <= 40", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["窗口 [1,1] 和 [2,2] 都满足，[1,2] 不满足，答案是 2。", "只有一个元素的窗口天然满足条件。", "三个窗口 [1,1]、[1,2]、[2,2] 中有两个满足。"],
      gen: function (r, i) {
        return baseArrK(r, i, 40);
      },
      edges: [
        [[1, 1, 2, 2], 2],
        [[5], 1],
        [[1, 2, 3], 2],
        [[2, 2, 2], 2],
        [[1, 2, 2], 3]
      ],
      cpp: `int window_all_same_count(vector<int>& nums, int k) {
    int n = (int)nums.size();
    int cnt = 0;
    for (int i = 0; i + k <= n; i++) {
        // 以窗口第一个元素为基准，看后面是否全都和它一样
        bool same = true;
        for (int j = i + 1; j < i + k; j++) {
            if (nums[j] != nums[i]) { same = false; break; }
        }
        if (same) cnt++;
    }
    return cnt;
}`,
      py: `def window_all_same_count(nums, k):
    n = len(nums)
    cnt = 0
    for i in range(n - k + 1):
        # 拿窗口首元素当基准逐个比较
        same = True
        for j in range(i + 1, i + k):
            if nums[j] != nums[i]:
                same = False
                break
        if same:
            cnt += 1
    return cnt`,
      idea: ["枚举每个窗口，拿首元素当基准和窗口内其余元素比较。", "全部相同就计数加一；k = 1 的窗口天然满足。"],
      time: "O(n * k)",
      space: "O(1)",
      methodName: "逐窗口整段比较"
    },
    {
      id: "wf-window-total-max",
      title: "所有定长窗口最大值的和",
      difficulty: "中等",
      fn: "window_total_max",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，先求出每个长度为 `k` 的连续子数组的最大值，再返回这些最大值的**总和**。",
      constraints: ["1 <= nums.length <= 40", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["窗口最大值是 3、3、5、5，总和是 16。", "只有一个元素 7，总和是 7。", "窗口最大值是 -1、-2，总和是 -3。"],
      gen: function (r, i) {
        return baseArrK(r, i, 40);
      },
      edges: [
        [[1, 3, 2, 5, 4], 2],
        [[7], 1],
        [[-1, -2, -3], 2],
        [[2, 1, 2, 1], 3],
        [[4, 4, 4], 2]
      ],
      cpp: `long long window_total_max(vector<int>& nums, int k) {
    int n = (int)nums.size();
    long long total = 0;
    for (int i = 0; i + k <= n; i++) {
        // 打擂台求当前窗口的最大值，再累加进总和
        int best = nums[i];
        for (int j = i + 1; j < i + k; j++) {
            if (nums[j] > best) best = nums[j];
        }
        total += best;
    }
    return total;
}`,
      py: `def window_total_max(nums, k):
    n = len(nums)
    total = 0
    for i in range(n - k + 1):
        # 窗口内找最大值后累加
        best = nums[i]
        for j in range(i + 1, i + k):
            if nums[j] > best:
                best = nums[j]
        total += best
    return total`,
      idea: ["对每个窗口求内部最大值。", "把所有窗口的最大值累加即可；答案可能很大，C++ 用 `long long` 接。"],
      time: "O(n * k)",
      space: "O(1)",
      methodName: "逐窗口求最大值再累加"
    },
    {
      id: "wf-window-rising-pairs",
      title: "定长窗口内上升相邻对的个数",
      difficulty: "简单",
      fn: "window_rising_pairs",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，对每一个长度为 `k` 的连续子数组，统计窗口内有多少对**相邻且严格递增**的元素（即 `nums[j] < nums[j+1]` 且两者都在窗口内），按窗口顺序返回。",
      constraints: ["1 <= nums.length <= 40", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["窗口 [1,2]、[2,3]、[3,4] 各有一对上升相邻元素，答案是 [1,1,1]。", "窗口 [4,3] 和 [3,2] 都不是上升的，答案是 [0,0]。", "窗口 [1,2,1,3] 中上升对是 1→2 和 1→3，共 2 对。"],
      gen: function (r, i) {
        return baseArrK(r, i, 40);
      },
      edges: [
        [[1, 2, 3, 4], 2],
        [[4, 3, 2], 2],
        [[1, 2, 1, 3], 2],
        [[5], 1],
        [[-1, 0, 1], 3]
      ],
      cpp: `vector<int> window_rising_pairs(vector<int>& nums, int k) {
    int n = (int)nums.size();
    vector<int> ans;
    for (int i = 0; i + k <= n; i++) {
        // 窗口内有 k-1 对相邻元素，逐对判断是否严格上升
        int cnt = 0;
        for (int j = i; j + 1 < i + k; j++) {
            if (nums[j] < nums[j + 1]) cnt++;
        }
        ans.push_back(cnt);
    }
    return ans;
}`,
      py: `def window_rising_pairs(nums, k):
    n = len(nums)
    ans = []
    for i in range(n - k + 1):
        # 逐对检查窗口内的相邻元素
        cnt = 0
        for j in range(i, i + k - 1):
            if nums[j] < nums[j + 1]:
                cnt += 1
        ans.append(cnt)
    return ans`,
      idea: ["长度为 `k` 的窗口内有 `k-1` 对相邻元素。", "逐对判断是否严格递增并计数；k = 1 时没有相邻对，答案恒为 0。"],
      time: "O(n * k)",
      space: "O(n)",
      methodName: "窗口内相邻对统计"
    },
    {
      id: "wf-window-min-positive",
      title: "定长窗口内最小的正数",
      difficulty: "中等",
      fn: "window_min_positive",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，对每一个长度为 `k` 的连续子数组，求其中**最小的正数**；如果窗口里没有正数，返回 `-1`。按窗口顺序返回。",
      constraints: ["1 <= nums.length <= 40", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["窗口 [3,-1] 的最小正数是 3，[-1,2] 是 2，[2,5] 是 2，答案是 [3,2,2]。", "窗口 [-1,-2] 没有正数，返回 -1。", "窗口 [0,3] 中 0 不是正数，最小正数是 3。"],
      gen: function (r, i) {
        return baseArrK(r, i, 40);
      },
      edges: [
        [[3, -1, 2, 5], 2],
        [[1, 2], 1],
        [[-1, -2], 2],
        [[4], 1],
        [[0, 3], 2]
      ],
      cpp: `vector<int> window_min_positive(vector<int>& nums, int k) {
    int n = (int)nums.size();
    vector<int> ans;
    for (int i = 0; i + k <= n; i++) {
        bool found = false;
        int best = 0;
        for (int j = i; j < i + k; j++) {
            if (nums[j] <= 0) continue;
            if (!found || nums[j] < best) { best = nums[j]; found = true; }
        }
        ans.push_back(found ? best : -1);
    }
    return ans;
}`,
      py: `def window_min_positive(nums, k):
    n = len(nums)
    ans = []
    for i in range(n - k + 1):
        found = False
        best = 0
        for j in range(i, i + k):
            if nums[j] <= 0:
                continue
            if not found or nums[j] < best:
                best = nums[j]
                found = True
        ans.append(best if found else -1)
    return ans`,
      idea: ["每个窗口内只看正数，打擂台找最小值。", "用 `found` 标记区分「没有正数」和「最小正数是 1」这类情况，没找到时输出 -1。"],
      time: "O(n * k)",
      space: "O(n)",
      methodName: "逐窗口筛选打擂台"
    },
    {
      id: "wf-window-ends-equal",
      title: "定长窗口首尾元素是否相等",
      difficulty: "简单",
      fn: "window_ends_equal",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "bool[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和窗口长度 `k`，对每一个长度为 `k` 的连续子数组，判断它的**第一个元素和最后一个元素是否相等**，按窗口顺序返回布尔数组。当 `k = 1` 时首尾是同一个元素，视为相等。",
      constraints: ["1 <= nums.length <= 80", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["窗口 [1,2]、[2,1]、[1,3] 的首尾都不相等，答案是 [false, false, false]。", "窗口 [1,1]、[1,1] 的首尾相等，答案是 [true, true]。", "k = 1 时首尾是同一个元素，视为相等。"],
      gen: function (r, i) {
        return baseArrK(r, i, 80);
      },
      edges: [
        [[1, 2, 1, 3], 2],
        [[1, 1, 1], 2],
        [[5], 1],
        [[1, 2, 1], 3],
        [[1, 2, 3], 2]
      ],
      cpp: `vector<bool> window_ends_equal(vector<int>& nums, int k) {
    int n = (int)nums.size();
    vector<bool> ans;
    // 起点 i 的窗口右端是 i + k - 1
    for (int i = 0; i + k <= n; i++) {
        ans.push_back(nums[i] == nums[i + k - 1]);
    }
    return ans;
}`,
      py: `def window_ends_equal(nums, k):
    n = len(nums)
    ans = []
    for i in range(n - k + 1):
        # 窗口左端 nums[i]，右端 nums[i + k - 1]
        ans.append(nums[i] == nums[i + k - 1])
    return ans`,
      idea: ["第 `i` 个窗口的左端是 `nums[i]`，右端是 `nums[i + k - 1]`。", "直接比较这两个位置即可，一次线性扫描完成。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "直接比较首尾"
    }
  ]
};

/* ---------- 本 spec 共用的确定性输入生成器 ---------- */

/* 造一个 1~nMax 长度的整数数组；按 i 轮换不同的数据形态（小值/大值/全相同/近似有序/小范围） */
function windowNums(r, i, nMax) {
  const n = r.int(1, nMax);
  const mode = i % 6;
  if (mode === 0) return r.arr(n, -10, 10);
  if (mode === 1) return r.arr(n, -1000, 1000);
  if (mode === 2) return r.arr(n, -1000000000, 1000000000);
  if (mode === 3) {
    const v = r.int(-50, 50);
    const out = [];
    for (let t = 0; t < n; t++) out.push(v);
    return out;
  }
  if (mode === 4) {
    const out = [];
    let cur = r.int(-30, 30);
    for (let t = 0; t < n; t++) { out.push(cur); cur += r.int(-2, 5); }
    return out;
  }
  return r.arr(n, 0, 3);
}

/* 在上面基础上再配一个合法的窗口长度 k：轮换 k=1 / k=n / 随机 */
function baseArrK(r, i, nMax) {
  const nums = windowNums(r, i, nMax);
  const n = nums.length;
  let k;
  if (i % 9 === 0) k = 1;
  else if (i % 9 === 1) k = n;
  else k = r.int(1, n);
  return [nums, k];
}
