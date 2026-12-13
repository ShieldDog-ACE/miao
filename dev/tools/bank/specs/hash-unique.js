/* 喵站 · 题库 spec · 哈希表 · 去重与唯一性（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件围绕「用哈希表数频次、判唯一、做去重」：
 * 只出现一次 / 恰好出现 k 次、重复元素的种类与数值、去重后的顺序与和、两个集合的对称差、
 * 字符串数组里的唯一与重复。每题的任务与输入输出形状都不同，和 hash-count.js 的题目也不重复。
 */
const TOPIC = "哈希表";

module.exports = {
  topic: TOPIC,
  problems: [
    /* ---------------- 1. 恰好出现一次的元素个数 ---------------- */
    {
      id: "hu-count-once",
      title: "恰好出现一次的元素个数",
      difficulty: "简单",
      fn: "count_once_elements",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`，统计其中**出现次数恰好为 1** 的不同元素有多少个。空数组不算任何元素，返回 `0`。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1 和 4 各出现一次，2、3 都出现了两次，所以答案是 2。", "空数组没有任何元素，答案是 0。", "只有一个元素时它恰好出现一次，答案是 1。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, -3, 3)];
        if (i % 4 === 2) return [r.arr(n, -1000000000, 1000000000)];
        const v = r.arr(n, 0, 9);
        return [v];
      },
      edges: [
        [[1, 2, 2, 3, 3, 4]],
        [[]],
        [[5]],
        [[1, 1, 1]],
        [[-1, 0, 1]]
      ],
      cpp: `int count_once_elements(vector<int>& nums) {
    // 哈希表统计每个值的出现次数
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    // used 保证每个不同的值只被检查一次
    map<int, int> used;
    int ans = 0;
    for (int x : nums) {
        if (used.count(x)) continue;
        used[x] = 1;
        if (cnt[x] == 1) ans++;
    }
    return ans;
}`,
      py: `def count_once_elements(nums):
    # 先统计每个值的出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    # 再按原顺序检查每个不同的值
    used = set()
    ans = 0
    for x in nums:
        if x in used:
            continue
        used.add(x)
        if cnt[x] == 1:
            ans += 1
    return ans`,
      idea: ["先用哈希表统计每个数值出现的次数。", "再遍历数组，用一个集合保证每个不同值只检查一次：频次恰好为 1 就计数加一。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希表统计频次"
    },

    /* ---------------- 2. 只出现一次的元素中的最大值 ---------------- */
    {
      id: "hu-max-once",
      title: "只出现一次的元素中的最大值",
      difficulty: "简单",
      fn: "max_once_element",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`，**保证至少有一个元素只出现一次**。请返回所有只出现一次的元素中的**最大值**。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9", "至少有一个元素只出现一次"],
      notes: ["1 和 3 各出现一次，较大的 3 就是答案。", "只有一个元素时它就是唯一只出现一次的元素。", "-2 只出现一次，-1 出现了两次，所以答案是 -2。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const v = [];
        for (let k = 0; k < n; k++) {
          if (i % 3 === 0) v.push(r.int(-1000, 1000));
          else if (i % 3 === 1) v.push(r.int(1, 40));
          else v.push(r.int(-100, 100));
        }
        // v[0] 放一个其他元素不可能取到的值，保证至少有一个只出现一次的元素
        v[0] = r.int(-1000000000, -999000);
        return [v];
      },
      edges: [
        [[1, 2, 2, 3]],
        [[7]],
        [[-5, -5, -1]],
        [[1000000000]],
        [[-1, -1, -2]]
      ],
      cpp: `int max_once_element(vector<int>& nums) {
    // 统计每个值的出现次数
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    map<int, int> used;
    bool has = false;      // 是否已经找到过只出现一次的元素
    int best = 0;
    for (int x : nums) {
        if (used.count(x)) continue;
        used[x] = 1;
        if (cnt[x] == 1) {
            if (!has) { best = x; has = true; }
            else if (x > best) best = x;
        }
    }
    return best;
}`,
      py: `def max_once_element(nums):
    # 统计每个值的出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    used = set()
    has = False
    best = 0
    for x in nums:
        if x in used:
            continue
        used.add(x)
        if cnt[x] == 1:
            if not has:
                best = x
                has = True
            elif x > best:
                best = x
    return best`,
      idea: ["统计频次之后，只出现一次的元素可能有很多个。", "遍历时用一个集合跳过重复值，在频次为 1 的元素里维护最大值。", "第一次找到时直接记为当前最大值，避免把不参与比较的值混进来。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希表统计频次"
    },

    /* ---------------- 3. 恰好出现两次的元素之和 ---------------- */
    {
      id: "hu-sum-twice",
      title: "恰好出现两次的元素之和",
      difficulty: "简单",
      fn: "sum_twice_elements",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个整数数组 `nums`，请把所有**出现次数恰好为 2** 的不同元素加起来，返回这个和。如果没有这样的元素，返回 `0`。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["只有 1 恰好出现两次，2 出现了三次，所以答案是 1。", "空数组没有任何元素，答案是 0。", "5 恰好出现两次，答案是 5。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.arr(n, -5, 5)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, -100000, 100000)];
      },
      edges: [
        [[1, 1, 2, 2, 2]],
        [[]],
        [[5, 5]],
        [[1, 2, 3]],
        [[-1, -1, 4]]
      ],
      cpp: `long long sum_twice_elements(vector<int>& nums) {
    // 先统计每个值出现几次
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    map<int, int> used;
    long long ans = 0;
    for (int x : nums) {
        if (used.count(x)) continue;
        used[x] = 1;
        if (cnt[x] == 2) ans = ans + (long long)x;   // 每个值只加一次
    }
    return ans;
}`,
      py: `def sum_twice_elements(nums):
    # 统计频次
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    used = set()
    ans = 0
    for x in nums:
        if x in used:
            continue
        used.add(x)
        if cnt[x] == 2:
            ans += x       # 每个不同的值只加一次
    return ans`,
      idea: ["用哈希表统计每个数值的出现次数。", "再遍历数组，跳过已经加过的值，把频次恰好为 2 的值累加进答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希表统计频次"
    },

    /* ---------------- 4. 出现次数恰好为k的元素个数 ---------------- */
    {
      id: "hu-count-exactly-k",
      title: "出现次数恰好为k的元素个数",
      difficulty: "中等",
      fn: "count_exactly_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个正整数 `k`，统计有多少个**不同元素**的出现次数恰好等于 `k`。返回这个数量。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9", "1 <= k <= 5"],
      notes: ["k = 2 时，2 出现了两次所以符合；1 只出现一次、3 出现三次都不符合，答案是 1。", "k = 1 时，1 出现了三次，一个都不符合，答案是 0。", "空数组里没有元素，答案是 0。"],
      gen: function (r, i) {
        const $k = r.int(1, 5);
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.arr(n, -3, 3), $k];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000), $k];
        return [r.arr(n, 0, 8), $k];
      },
      edges: [
        [[1, 2, 2, 3, 3, 3], 2],
        [[1, 1, 1], 1],
        [[], 3],
        [[5], 1],
        [[1, 2, 3], 2]
      ],
      cpp: `int count_exactly_k(vector<int>& nums, int k) {
    // 统计每个不同值的出现次数
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    map<int, int> used;
    int ans = 0;
    for (int x : nums) {
        if (used.count(x)) continue;
        used[x] = 1;
        if (cnt[x] == k) ans++;
    }
    return ans;
}`,
      py: `def count_exactly_k(nums, k):
    # 统计每个不同值的出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    used = set()
    ans = 0
    for x in nums:
        if x in used:
            continue
        used.add(x)
        if cnt[x] == k:
            ans += 1
    return ans`,
      idea: ["`k` 是题目给的参数，所以不能写死成某个频次。", "先用哈希表数出每个值的频次，再按首次出现顺序检查每个不同值，频次等于 `k` 就计数。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希表统计频次"
    },

    /* ---------------- 5. 第一个恰好出现k次的元素 ---------------- */
    {
      id: "hu-first-exactly-k",
      title: "第一个恰好出现k次的元素",
      difficulty: "中等",
      fn: "first_element_exactly_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个正整数 `k`，请按数组中的出现顺序，返回**第一个**出现次数恰好等于 `k` 的元素。如果这样的元素不存在，返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9", "1 <= k <= 5"],
      notes: ["k = 2 时，只有 2 的出现次数恰好为 2，答案是 2。", "k = 1 时，三个数各出现一次，第一个符合的是 1。", "只有 1 一个元素且 k = 1 时它出现了两次，不符合，答案是 -1。"],
      gen: function (r, i) {
        const $k = r.int(1, 5);
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.arr(n, -4, 4), $k];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000), $k];
        return [r.arr(n, -1000000000, 1000000000), $k];
      },
      edges: [
        [[1, 2, 2, 3, 3, 3], 2],
        [[1, 2, 3], 1],
        [[1, 1], 1],
        [[4, 4, 4, 5], 3],
        [[], 2]
      ],
      cpp: `int first_element_exactly_k(vector<int>& nums, int k) {
    // 先数出每个值的出现次数
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    // 再按原数组顺序找第一个频次恰好为 k 的值
    for (int x : nums) {
        if (cnt[x] == k) return x;
    }
    return -1;
}`,
      py: `def first_element_exactly_k(nums, k):
    # 先数出每个值的出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    # 再按原数组顺序找第一个频次恰好为 k 的值
    for x in nums:
        if cnt[x] == k:
            return x
    return -1`,
      idea: ["和「统计个数」不同，这里要的是原顺序上第一个满足条件的值。", "先统计完整频次表，再从头扫一遍数组，第一个频次等于 `k` 的元素就是答案；扫完没有就返回 `-1`。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希表 + 顺序扫描"
    },

    /* ---------------- 6. 重复元素的种类数 ---------------- */
    {
      id: "hu-repeated-kinds",
      title: "重复元素的种类数",
      difficulty: "简单",
      fn: "count_repeated_kinds",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`，统计出现次数**至少为 2** 的不同元素有多少种。重复本身出现几次都只算一种。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1 和 3 都出现了至少两次，所以有 2 种重复元素。", "三个数各不相同，没有重复元素，答案是 0。", "空数组里没有元素，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.arr(n, -4, 4)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, 0, 12)];
      },
      edges: [
        [[1, 1, 2, 3, 3]],
        [[1, 2, 3]],
        [[]],
        [[5, 5, 5]],
        [[-1, -1, 2, 2, 3]]
      ],
      cpp: `int count_repeated_kinds(vector<int>& nums) {
    // 统计每个值的出现次数
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    map<int, int> used;
    int ans = 0;
    for (int x : nums) {
        if (used.count(x)) continue;
        used[x] = 1;
        if (cnt[x] >= 2) ans++;     // 出现过两次以上就算一种
    }
    return ans;
}`,
      py: `def count_repeated_kinds(nums):
    # 统计每个值的出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    used = set()
    ans = 0
    for x in nums:
        if x in used:
            continue
        used.add(x)
        if cnt[x] >= 2:
            ans += 1
    return ans`,
      idea: ["先把每个值的出现次数统计出来。", "再对每个不同的值判断一次：次数大于等于 2 就是一种重复元素，计数加一。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希表统计频次"
    },

    /* ---------------- 7. 出现次数最多且最小的值 ---------------- */
    {
      id: "hu-mode-smallest",
      title: "出现次数最多且最小的值",
      difficulty: "简单",
      fn: "most_frequent_smallest",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非空**整数数组 `nums`，返回其中出现次数最多的元素。如果有多个元素的出现次数并列最多，取其中**数值最小**的那个。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["2 和 3 都出现了两次，并列最多，取较小的 2。", "只有一个元素时它自然是出现次数最多的。", "4 和 1 都出现两次，取较小的 1。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 3 === 0) return [r.arr(n, -3, 3)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, 0, 6)];
      },
      edges: [
        [[1, 2, 2, 3, 3]],
        [[5]],
        [[4, 4, 1, 1]],
        [[-2, -2, -3]],
        [[9, 9, 1]]
      ],
      cpp: `int most_frequent_smallest(vector<int>& nums) {
    // 统计每个值的出现次数
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    map<int, int> used;
    int best = nums[0];
    int best_cnt = -1;
    for (int x : nums) {
        if (used.count(x)) continue;
        used[x] = 1;
        int f = cnt[x];
        // 次数更多，或者次数相同但数值更小，都要更新答案
        if (f > best_cnt || (f == best_cnt && x < best)) {
            best_cnt = f;
            best = x;
        }
    }
    return best;
}`,
      py: `def most_frequent_smallest(nums):
    # 统计每个值的出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    used = set()
    best = nums[0]
    best_cnt = -1
    for x in nums:
        if x in used:
            continue
        used.add(x)
        f = cnt[x]
        # 次数更多，或者次数相同但数值更小，都要更新答案
        if f > best_cnt or (f == best_cnt and x < best):
            best_cnt = f
            best = x
    return best`,
      idea: ["先统计频次，再在并列的众数里按数值筛出最小的。", "遍历每个不同的值：频次更大就更新，频次相同且数值更小也更新。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希表统计频次"
    },

    /* ---------------- 8. 各元素首次出现的下标之和 ---------------- */
    {
      id: "hu-first-index-sum",
      title: "各元素首次出现的下标之和",
      difficulty: "简单",
      fn: "first_index_sum",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`，对每个**不同的元素**只取它在数组中第一次出现的下标，把这些下标加起来返回。空数组返回 `0`。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1 首次出现在下标 0，2 首次出现在下标 1，3 首次出现在下标 3，0 + 1 + 3 = 4。", "空数组没有任何元素，答案是 0。", "只有一个元素，首次出现下标是 0，答案也是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.arr(n, -3, 3)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, 0, 20)];
      },
      edges: [
        [[1, 2, 2, 3]],
        [[]],
        [[5]],
        [[1, 1, 1]],
        [[3, 1, 2]]
      ],
      cpp: `int first_index_sum(vector<int>& nums) {
    // used 记录已经统计过的值，遇到第一次出现的值就累加它的下标
    map<int, int> used;
    int ans = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (used.count(nums[i])) continue;
        used[nums[i]] = 1;
        ans = ans + i;
    }
    return ans;
}`,
      py: `def first_index_sum(nums):
    # used 记录已经统计过的值，第一次出现时累加下标
    used = set()
    ans = 0
    for i, x in enumerate(nums):
        if x in used:
            continue
        used.add(x)
        ans += i
    return ans`,
      idea: ["顺序扫描一遍数组，用一个集合记录哪些值已经统计过。", "第一次遇到某个值时就把它当前的下标加进答案，之后再遇到就跳过。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希集合去重"
    },

    /* ---------------- 9. 只出现一次的元素的下标之和 ---------------- */
    {
      id: "hu-unique-index-sum",
      title: "只出现一次的元素的下标之和",
      difficulty: "简单",
      fn: "unique_index_sum",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`，找出所有**只出现一次**的元素，把它们各自唯一那个下标加起来返回。没有这样的元素时返回 `0`。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1 在下标 0 只出现一次，3 在下标 3 只出现一次，0 + 3 = 3。", "两个 1 都出现了两次，没有只出现一次的元素，答案是 0。", "只有一个元素时它的下标是 0，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.arr(n, -3, 3)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, 0, 15)];
      },
      edges: [
        [[1, 2, 2, 3]],
        [[1, 1]],
        [[7]],
        [[1, 2, 3]],
        [[2, 2, 3, 3, 4]]
      ],
      cpp: `int unique_index_sum(vector<int>& nums) {
    // 先统计每个值的出现次数
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    // 再按下标扫描：频次为 1 的元素，它所在的下标就是唯一那个下标
    int ans = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (cnt[nums[i]] == 1) ans = ans + i;
    }
    return ans;
}`,
      py: `def unique_index_sum(nums):
    # 先统计每个值的出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    # 频次为 1 的元素出现的下标就是它唯一的下标
    ans = 0
    for i, x in enumerate(nums):
        if cnt[x] == 1:
            ans += i
    return ans`,
      idea: ["统计每个值的出现次数。", "再按下标扫一遍数组：频次为 1 的元素下标累加起来就是答案，因为它只可能出现这一次。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希表统计频次"
    },

    /* ---------------- 10. 去重后元素之和 ---------------- */
    {
      id: "hu-sum-distinct",
      title: "去重后元素之和",
      difficulty: "简单",
      fn: "sum_after_dedupe",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个整数数组 `nums`，先去掉重复的元素（每个不同的值只保留一个），再把这些不同的值相加，返回去重后的元素之和。空数组返回 `0`。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["不同的值有 1、2、3，和为 6。", "空数组去重后没有元素，和是 0。", "三个 5 去重后只剩一个 5，和是 5。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.arr(n, -5, 5)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[1, 2, 2, 3]],
        [[]],
        [[5, 5, 5]],
        [[-1, 2]],
        [[1000000000, 1000000000, -1000000000]]
      ],
      cpp: `long long sum_after_dedupe(vector<int>& nums) {
    // used 记录已经加过的值，每个不同的值只加一次
    map<int, int> used;
    long long ans = 0;
    for (int x : nums) {
        if (used.count(x)) continue;
        used[x] = 1;
        ans = ans + (long long)x;
    }
    return ans;
}`,
      py: `def sum_after_dedupe(nums):
    # 用集合去重后再求和
    return sum(set(nums))`,
      idea: ["去重后的和就是「每个不同的值各加一次」。", "用一个哈希集合记录已经加过的值，遇到新值就累加；Python 直接用 `sum(set(nums))` 一行完成。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希集合去重"
    },

    /* ---------------- 11. 数组按首次出现顺序去重 ---------------- */
    {
      id: "hu-dedupe-first-order",
      title: "数组按首次出现顺序去重",
      difficulty: "简单",
      fn: "dedupe_first_order",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，去掉重复元素，每个不同的值只保留**第一次出现**的那一个，返回去重后的数组。结果的顺序就是各值首次出现的顺序。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["3 首次出现后，后面的 3、1 都跳过，剩下的首次出现顺序是 3、1、2。", "空数组去重后还是空数组。", "两个 5 去重后只剩一个 5。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -4, 4)];
        if (i % 3 === 1) return [r.arr(n, 0, 10)];
        return [r.arr(n, -1000, 1000)];
      },
      edges: [
        [[3, 1, 3, 2, 1]],
        [[]],
        [[5, 5]],
        [[1, 2, 3]],
        [[-1, 0, -1]]
      ],
      cpp: `vector<int> dedupe_first_order(vector<int>& nums) {
    // used 记录出现过的值，第一次出现时才放进答案
    map<int, int> used;
    vector<int> out;
    for (int x : nums) {
        if (used.count(x)) continue;
        used[x] = 1;
        out.push_back(x);
    }
    return out;
}`,
      py: `def dedupe_first_order(nums):
    # 用集合记录出现过的值，第一次出现时才放进答案
    used = set()
    out = []
    for x in nums:
        if x in used:
            continue
        used.add(x)
        out.append(x)
    return out`,
      idea: ["保留首次出现顺序的去重，关键是「第一次见到就输出并记录」。", "顺序扫描数组，哈希集合记录见过的值；没见过的值放进答案数组。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希集合去重"
    },

    /* ---------------- 12. 去重后升序排列 ---------------- */
    {
      id: "hu-dedupe-sorted",
      title: "去重后升序排列",
      difficulty: "简单",
      fn: "dedupe_sorted",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，去掉重复的元素，把剩下的不同值按**从小到大**的顺序排列后返回。空数组返回空数组。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["不同的值有 3、1、2，升序排好后是 1、2、3。", "空数组去重后仍为空。", "两个 2 和一个 1 去重后升序是 1、2。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -5, 5)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, 1, 30)];
      },
      edges: [
        [[3, 1, 3, 2, 1]],
        [[]],
        [[5]],
        [[2, 2, 1, 1]],
        [[-1, 0, -1]]
      ],
      cpp: `vector<int> dedupe_sorted(vector<int>& nums) {
    // 先复制一份排序，再顺序扫描跳过相邻的重复值
    vector<int> v = nums;
    sort(v.begin(), v.end());
    vector<int> out;
    for (int i = 0; i < (int)v.size(); i++) {
        if (i > 0 && v[i] == v[i - 1]) continue;
        out.push_back(v[i]);
    }
    return out;
}`,
      py: `def dedupe_sorted(nums):
    # 集合去重后排序，结果天然是升序且不重复
    return sorted(set(nums))`,
      idea: ["先排序，相同的值就会挨在一起。", "再顺序扫描，和前面一个值相同就跳过，不相同才放进答案。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "排序后去重"
    },

    /* ---------------- 13. 出现次数等于数值的元素 ---------------- */
    {
      id: "hu-lucky-numbers",
      title: "出现次数等于数值的元素",
      difficulty: "中等",
      fn: "lucky_numbers",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，其中每个元素都在 `1` 到 `nums.length` 之间。如果某个值在数组中出现的**次数正好等于它自己**，就称它是一个「幸运数」。请把所有幸运数按**升序**放进数组返回；没有幸运数就返回空数组。",
      constraints: ["1 <= nums.length <= 100", "1 <= nums[i] <= nums.length"],
      notes: ["1 出现 1 次、2 出现 2 次、3 出现 3 次，三个都是幸运数，升序返回。", "长度 1 的数组只有值 1 出现 1 次，所以返回 [1]。", "1 到 5 每个都只出现一次，只有 1 满足「出现次数等于自身」。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 3 === 0) {
          const v = [];
          for (let k = 0; k < n; k++) v.push(r.int(1, n));
          return [v];
        }
        if (i % 3 === 1) {
          const v = r.shuffle(r.arr(n, 1, n));
          return [v];
        }
        /* 让 1、2、3……各出现恰好等于自身那么多次 */
        const v = [];
        let m = 1;
        while ((m * (m + 1)) / 2 <= n) {
          for (let t = 0; t < m; t++) v.push(m);
          m++;
        }
        while (v.length < n) v.push(r.int(1, n));
        return [v];
      },
      edges: [
        [[1, 2, 2, 3, 3, 3]],
        [[1]],
        [[1, 2, 3, 4, 5]],
        [[2, 2]],
        [[3, 3, 3]]
      ],
      cpp: `vector<int> lucky_numbers(vector<int>& nums) {
    int n = (int)nums.size();
    // 值都在 1~n 之间，直接开一个 n+1 大小的频次数组
    vector<int> freq(n + 1, 0);
    for (int x : nums) freq[x]++;
    // 从小到大检查：出现次数等于自己就是幸运数
    vector<int> out;
    for (int v = 1; v <= n; v++) {
        if (freq[v] == v) out.push_back(v);
    }
    return out;
}`,
      py: `def lucky_numbers(nums):
    n = len(nums)
    # 值都在 1~n 之间，用一个 n+1 长度的频次数组
    freq = [0] * (n + 1)
    for x in nums:
        freq[x] += 1
    # 从小到大检查：出现次数等于自己就是幸运数
    out = []
    for v in range(1, n + 1):
        if freq[v] == v:
            out.append(v)
    return out`,
      idea: ["因为所有值都在 `1` 到 `n` 之间，可以直接用一个长度为 `n+1` 的计数数组代替哈希表。", "数完频次后从 `1` 到 `n` 扫一遍，频次等于数值 `v` 的就收进答案。", "从小到大扫描，答案自然就是升序的。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "计数数组"
    },

    /* ---------------- 14. 元素与其出现次数乘积的最大值 ---------------- */
    {
      id: "hu-max-value-freq-product",
      title: "元素与其出现次数乘积的最大值",
      difficulty: "中等",
      fn: "max_value_freq_product",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个**非空**整数数组 `nums`。对每个不同的元素 `x`，计算 `x` 乘以它在数组中出现的次数，请返回这些乘积中的**最大值**。元素可能为负数，乘积也可能为负数。",
      constraints: ["1 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1 出现 1 次，乘积 1；2 出现 2 次，乘积 4，最大值是 4。", "只有一个元素 5，乘积是 5。", "-1 出现 2 次乘积 -2，-2 出现 1 次乘积 -2，最大值是 -2。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 3 === 0) return [r.arr(n, -100, 100)];
        if (i % 3 === 1) return [r.arr(n, -3, 3)];
        return [r.arr(n, -10000, 10000)];
      },
      edges: [
        [[1, 2, 2]],
        [[5]],
        [[-1, -1, -2]],
        [[3, 3]],
        [[-3]]
      ],
      cpp: `long long max_value_freq_product(vector<int>& nums) {
    // 先统计每个值的出现次数
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    map<int, int> used;
    bool has = false;
    long long best = 0;
    for (int x : nums) {
        if (used.count(x)) continue;
        used[x] = 1;
        long long cur = (long long)x * cnt[x];   // 乘积要用 long long
        if (!has || cur > best) {
            best = cur;
            has = true;
        }
    }
    return best;
}`,
      py: `def max_value_freq_product(nums):
    # 先统计每个值的出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    used = set()
    has = False
    best = 0
    for x in nums:
        if x in used:
            continue
        used.add(x)
        cur = x * cnt[x]
        if not has or cur > best:
            best = cur
            has = True
    return best`,
      idea: ["对每个不同的值算一次 `x * x 的出现次数`。", "用集合跳过重复值，维护乘积的最大值；第一个算出来的乘积直接当作初始答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希表统计频次"
    },

    /* ---------------- 15. 重复出现的元素中的最大值 ---------------- */
    {
      id: "hu-max-repeated",
      title: "重复出现的元素中的最大值",
      difficulty: "简单",
      fn: "max_repeated_element",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`，**保证至少有一个元素出现了不止一次**。请返回所有出现次数至少为 2 的元素中的**最大值**。",
      constraints: ["2 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9", "至少有一个元素出现次数 >= 2"],
      notes: ["2 出现了两次，是唯一重复的元素，答案是 2。", "只有 5 出现两次，答案是 5。", "-3 和 -1 都出现了两次，较大的 -1 是答案。"],
      gen: function (r, i) {
        const n = r.int(2, 100);
        const v = [];
        for (let k = 0; k < n; k++) {
          if (i % 3 === 0) v.push(r.int(-1000, 1000));
          else if (i % 3 === 1) v.push(r.int(-3, 3));
          else v.push(r.int(0, 20));
        }
        // 强制制造一个重复元素，保证题目条件成立
        v[1] = v[0];
        return [v];
      },
      edges: [
        [[1, 2, 2, 3]],
        [[5, 5]],
        [[-3, -3, -1, -1]],
        [[7, 7, 6]],
        [[10, 10, 20]]
      ],
      cpp: `int max_repeated_element(vector<int>& nums) {
    // 统计每个值的出现次数
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    map<int, int> used;
    bool has = false;
    int best = 0;
    for (int x : nums) {
        if (used.count(x)) continue;
        used[x] = 1;
        if (cnt[x] >= 2) {
            if (!has) { best = x; has = true; }
            else if (x > best) best = x;
        }
    }
    return best;
}`,
      py: `def max_repeated_element(nums):
    # 统计每个值的出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    used = set()
    has = False
    best = 0
    for x in nums:
        if x in used:
            continue
        used.add(x)
        if cnt[x] >= 2:
            if not has:
                best = x
                has = True
            elif x > best:
                best = x
    return best`,
      idea: ["先用哈希表统计频次。", "遍历每个不同的值，只考虑出现次数至少为 2 的，维护其中最大的数值。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希表统计频次"
    },

    /* ---------------- 16. 出现奇数次的元素之和 ---------------- */
    {
      id: "hu-sum-odd-freq",
      title: "出现奇数次的元素之和",
      difficulty: "中等",
      fn: "sum_odd_freq_elements",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个整数数组 `nums`。如果某个元素在数组中出现了**奇数次**，就把它加进答案；同一个元素无论出现奇数次还是偶数次，都只按它本身的值加一次。返回所有这样的元素之和。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1 出现 2 次（偶数）不加，2 出现 1 次加 2，3 出现 2 次不加，答案是 2。", "三个数各出现一次，和是 6。", "空数组没有任何元素，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.arr(n, -4, 4)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[1, 1, 2, 3, 3]],
        [[1, 2, 3]],
        [[]],
        [[5, 5, 5]],
        [[-1, -1, 2]]
      ],
      cpp: `long long sum_odd_freq_elements(vector<int>& nums) {
    // 先统计每个值的出现次数
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    map<int, int> used;
    long long ans = 0;
    for (int x : nums) {
        if (used.count(x)) continue;
        used[x] = 1;
        if (cnt[x] % 2 == 1) ans = ans + (long long)x;   // 只按值加一次
    }
    return ans;
}`,
      py: `def sum_odd_freq_elements(nums):
    # 先统计每个值的出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    used = set()
    ans = 0
    for x in nums:
        if x in used:
            continue
        used.add(x)
        if cnt[x] % 2 == 1:
            ans += x
    return ans`,
      idea: ["统计频次之后，判断每个不同值的频次是不是奇数。", "是奇数就把这个值加一次，偶数就跳过；用集合保证同一个值只判断一次。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希表统计频次"
    },

    /* ---------------- 17. 重复出现的元素之和 ---------------- */
    {
      id: "hu-sum-repeated",
      title: "重复出现的元素之和",
      difficulty: "简单",
      fn: "sum_repeated_elements",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个整数数组 `nums`，把出现次数**至少为 2** 的不同元素加起来，返回这个和。相同的元素只加一次，没有重复元素时返回 `0`。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["2 和 3 都出现了两次，各加一次，和是 5。", "三个数各不相同，没有重复元素，答案是 0。", "空数组没有任何元素，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.arr(n, -5, 5)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[1, 2, 2, 3, 3]],
        [[1, 2, 3]],
        [[]],
        [[5, 5]],
        [[-1, -1, 2, 2, 3]]
      ],
      cpp: `long long sum_repeated_elements(vector<int>& nums) {
    // 统计每个值的出现次数
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    map<int, int> used;
    long long ans = 0;
    for (int x : nums) {
        if (used.count(x)) continue;
        used[x] = 1;
        if (cnt[x] >= 2) ans = ans + (long long)x;
    }
    return ans;
}`,
      py: `def sum_repeated_elements(nums):
    # 统计每个值的出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    used = set()
    ans = 0
    for x in nums:
        if x in used:
            continue
        used.add(x)
        if cnt[x] >= 2:
            ans += x
    return ans`,
      idea: ["先用哈希表统计每个值的出现次数。", "再对每个不同的值判断一次：出现次数至少为 2 就加进答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希表统计频次"
    },

    /* ---------------- 18. 两个数组的对称差之和 ---------------- */
    {
      id: "hu-symmetric-diff-sum",
      title: "两个数组的对称差之和",
      difficulty: "中等",
      fn: "symmetric_difference_sum",
      params: [["nums1", "int[]"], ["nums2", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定两个整数数组 `nums1` 和 `nums2`。先分别去重，再取它们的**对称差**：只在一个集合里出现、不在另一个集合里出现的所有值。请返回对称差中所有元素之和（每个值只算一次）。",
      constraints: ["0 <= nums1.length, nums2.length <= 100", "-10^9 <= nums1[i], nums2[i] <= 10^9"],
      notes: ["1 只在 nums1 里，4 只在 nums2 里，2、3 两边都有，和是 1 + 4 = 5。", "两个数组都只有 1，对称差为空，和是 0。", "1、2 只在 nums1 里，3 只在 nums2 里，和是 6。"],
      gen: function (r, i) {
        const n1 = r.int(0, 60), n2 = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n1, -4, 4), r.arr(n2, -4, 4)];
        if (i % 3 === 1) return [r.arr(n1, -1000, 1000), r.arr(n2, -1000, 1000)];
        return [r.arr(n1, -100000, 100000), r.arr(n2, -100000, 100000)];
      },
      edges: [
        [[1, 2, 3], [2, 3, 4]],
        [[1], [1]],
        [[1, 2], [3]],
        [[-1], [1]],
        [[5, 5, 6], [6, 7]]
      ],
      cpp: `long long symmetric_difference_sum(vector<int>& nums1, vector<int>& nums2) {
    // 分别记录两个数组里出现过的值（只关心出现与否）
    map<int, int> in1, in2;
    for (int x : nums1) in1[x] = 1;
    for (int x : nums2) in2[x] = 1;
    map<int, int> used;
    long long ans = 0;
    // 两边都扫一遍，把只出现在一侧的值加一次
    for (int x : nums1) {
        if (used.count(x)) continue;
        used[x] = 1;
        if (!in2.count(x)) ans = ans + (long long)x;
    }
    for (int x : nums2) {
        if (used.count(x)) continue;
        used[x] = 1;
        if (!in1.count(x)) ans = ans + (long long)x;
    }
    return ans;
}`,
      py: `def symmetric_difference_sum(nums1, nums2):
    # 分别去重，再对两个集合做对称差
    s1 = set(nums1)
    s2 = set(nums2)
    ans = 0
    for x in s1:
        if x not in s2:
            ans += x
    for x in s2:
        if x not in s1:
            ans += x
    return ans`,
      idea: ["对称差只看「在不在对方的集合里」，不关心出现次数。", "先把两个数组分别去重成集合。", "再把只在一侧的集合里的值加起来；同一个值在两个循环里不会重复加，因为对称差的元素只可能属于其中一侧。"],
      time: "O(n1 + n2)",
      space: "O(n1 + n2)",
      methodName: "哈希集合求对称差"
    },

    /* ---------------- 19. 只在一个数组中出现的元素个数 ---------------- */
    {
      id: "hu-count-only-one-array",
      title: "只在一个数组中出现的元素个数",
      difficulty: "简单",
      fn: "count_only_in_one",
      params: [["nums1", "int[]"], ["nums2", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定两个整数数组 `nums1` 和 `nums2`。先分别去重，再统计有多少个不同的值**只出现在其中一个数组里**（在另一个数组里完全没有出现）。",
      constraints: ["0 <= nums1.length, nums2.length <= 100", "-10^9 <= nums1[i], nums2[i] <= 10^9"],
      notes: ["1 只在 nums1 里，4 只在 nums2 里，2、3 两边都有，答案是 2。", "两边都只有 1，没有只出现在一侧的值，答案是 0。", "1、2 只在 nums1，3 只在 nums2，答案是 3。"],
      gen: function (r, i) {
        const n1 = r.int(0, 100), n2 = r.int(0, 100);
        if (i % 3 === 0) return [r.arr(n1, -4, 4), r.arr(n2, -4, 4)];
        if (i % 3 === 1) return [r.arr(n1, -1000, 1000), r.arr(n2, -1000, 1000)];
        return [r.arr(n1, 0, 20), r.arr(n2, 10, 30)];
      },
      edges: [
        [[1, 2, 3], [2, 3, 4]],
        [[1], [1]],
        [[1, 2], [3]],
        [[], []],
        [[1, 1], [1, 2]]
      ],
      cpp: `int count_only_in_one(vector<int>& nums1, vector<int>& nums2) {
    // 记录两个数组里出现过的值（只关心出现与否）
    map<int, int> in1, in2;
    for (int x : nums1) in1[x] = 1;
    for (int x : nums2) in2[x] = 1;
    map<int, int> used;
    int ans = 0;
    for (int x : nums1) {
        if (used.count(x)) continue;
        used[x] = 1;
        if (!in2.count(x)) ans++;
    }
    for (int x : nums2) {
        if (used.count(x)) continue;
        used[x] = 1;
        if (!in1.count(x)) ans++;
    }
    return ans;
}`,
      py: `def count_only_in_one(nums1, nums2):
    # 分别去重后取对称差，个数就是答案
    s1 = set(nums1)
    s2 = set(nums2)
    ans = 0
    for x in s1:
        if x not in s2:
            ans += 1
    for x in s2:
        if x not in s1:
            ans += 1
    return ans`,
      idea: ["这道题只关心出现与否，先把两个数组分别去重成集合。", "再统计只在一个集合里出现的值个数，也就是对称差的大小。"],
      time: "O(n1 + n2)",
      space: "O(n1 + n2)",
      methodName: "哈希集合求对称差"
    },

    /* ---------------- 20. 只出现一次的字符串 ---------------- */
    {
      id: "hu-unique-strings",
      title: "只出现一次的字符串",
      difficulty: "中等",
      fn: "unique_strings",
      params: [["words", "string[]"]],
      ret: "string[]",
      cases: 32,
      intro: "给定一个字符串数组 `words`，请按各字符串**首次出现的顺序**，返回其中只出现了一次的字符串。没有这样的字符串时返回空数组。",
      constraints: ["0 <= words.length <= 30", "1 <= words[i].length <= 8", "words[i] 只含小写字母"],
      notes: ["apple 出现了两次，banana 和 cherry 各出现一次，按首次顺序返回它们。", "三个字符串各不相同，全部只出现一次。", "空数组成立，返回空数组。"],
      gen: function (r, i) {
        const k = r.int(0, 30);
        const out = [];
        for (let t = 0; t < k; t++) out.push(r.str(r.int(1, 6), "abcde"));
        return [out];
      },
      edges: [
        [["apple", "banana", "apple", "cherry"]],
        [["a", "b", "c"]],
        [[]],
        [["x", "x"]],
        [["a", "b", "a", "b", "c"]]
      ],
      cpp: `vector<string> unique_strings(vector<string>& words) {
    // 哈希表统计每个字符串出现几次
    map<string, int> cnt;
    for (string w : words) cnt[w]++;
    map<string, int> used;
    vector<string> out;
    for (string w : words) {
        if (used.count(w)) continue;
        used[w] = 1;
        if (cnt[w] == 1) out.push_back(w);
    }
    return out;
}`,
      py: `def unique_strings(words):
    # 统计每个字符串出现几次
    cnt = {}
    for w in words:
        cnt[w] = cnt.get(w, 0) + 1
    used = set()
    out = []
    for w in words:
        if w in used:
            continue
        used.add(w)
        if cnt[w] == 1:
            out.append(w)
    return out`,
      idea: ["和整数数组上的题目一个套路，只是哈希表的键换成了字符串。", "先统计每个字符串的出现次数，再按首次出现顺序挑出次数恰好为 1 的。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希表统计频次"
    },

    /* ---------------- 21. 重复出现的字符串个数 ---------------- */
    {
      id: "hu-count-repeated-strings",
      title: "重复出现的字符串个数",
      difficulty: "简单",
      fn: "count_repeated_strings",
      params: [["words", "string[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个字符串数组 `words`，统计有多少个**不同的字符串**出现了不止一次。一个字符串无论重复出现多少次，都只算一种。",
      constraints: ["0 <= words.length <= 30", "1 <= words[i].length <= 8", "words[i] 只含小写字母"],
      notes: ["apple 和 cherry 都出现了两次，所以答案是 2。", "两个字符串各不相同，没有重复的，答案是 0。", "空数组里没有字符串，答案是 0。"],
      gen: function (r, i) {
        const k = r.int(0, 30);
        const out = [];
        for (let t = 0; t < k; t++) out.push(r.str(r.int(1, 6), "abcd"));
        return [out];
      },
      edges: [
        [["apple", "banana", "apple", "cherry", "cherry"]],
        [["a", "b"]],
        [[]],
        [["x", "x"]],
        [["a", "a", "b", "b", "c"]]
      ],
      cpp: `int count_repeated_strings(vector<string>& words) {
    // 统计每个字符串出现几次
    map<string, int> cnt;
    for (string w : words) cnt[w]++;
    map<string, int> used;
    int ans = 0;
    for (string w : words) {
        if (used.count(w)) continue;
        used[w] = 1;
        if (cnt[w] >= 2) ans++;
    }
    return ans;
}`,
      py: `def count_repeated_strings(words):
    # 统计每个字符串出现几次
    cnt = {}
    for w in words:
        cnt[w] = cnt.get(w, 0) + 1
    used = set()
    ans = 0
    for w in words:
        if w in used:
            continue
        used.add(w)
        if cnt[w] >= 2:
            ans += 1
    return ans`,
      idea: ["用哈希表把字符串映射到出现次数。", "再对每个不同的字符串判断一次：次数至少为 2 就计入答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希表统计频次"
    },

    /* ---------------- 22. 出现频次最高的字符串 ---------------- */
    {
      id: "hu-most-frequent-string",
      title: "出现频次最高的字符串",
      difficulty: "中等",
      fn: "most_frequent_string",
      params: [["words", "string[]"]],
      ret: "string",
      cases: 32,
      intro: "给定一个**非空**字符串数组 `words`，返回其中出现次数最多的字符串。如果有多个字符串并列最多，取**字典序最小**的那个。",
      constraints: ["1 <= words.length <= 30", "1 <= words[i].length <= 8", "words[i] 只含小写字母"],
      notes: ["apple 出现了两次，是最多的，返回 apple。", "b 和 a 都出现两次，并列最多，字典序更小的是 a。", "只有一个字符串，它就是答案。"],
      gen: function (r, i) {
        const k = r.int(1, 30);
        const out = [];
        for (let t = 0; t < k; t++) out.push(r.str(r.int(1, 5), "abc"));
        return [out];
      },
      edges: [
        [["apple", "banana", "apple"]],
        [["b", "a", "b", "a"]],
        [["z"]],
        [["x", "y", "z"]],
        [["bb", "aa", "bb"]]
      ],
      cpp: `string most_frequent_string(vector<string>& words) {
    // 统计每个字符串出现几次
    map<string, int> cnt;
    for (string w : words) cnt[w]++;
    map<string, int> used;
    string best = words[0];
    int best_cnt = -1;
    for (string w : words) {
        if (used.count(w)) continue;
        used[w] = 1;
        int f = cnt[w];
        // 次数更多，或者次数相同但字典序更小，都要更新
        if (f > best_cnt || (f == best_cnt && w < best)) {
            best_cnt = f;
            best = w;
        }
    }
    return best;
}`,
      py: `def most_frequent_string(words):
    # 统计每个字符串出现几次
    cnt = {}
    for w in words:
        cnt[w] = cnt.get(w, 0) + 1
    used = set()
    best = words[0]
    best_cnt = -1
    for w in words:
        if w in used:
            continue
        used.add(w)
        f = cnt[w]
        # 次数更多，或者次数相同但字典序更小，都要更新
        if f > best_cnt or (f == best_cnt and w < best):
            best_cnt = f
            best = w
    return best`,
      idea: ["字符串之间也能直接比较字典序。", "统计频次后遍历每个不同的字符串：频次更大就替换答案；频次一样大时取字典序更小的。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希表统计频次"
    },

    /* ---------------- 23. 去重后的极差 ---------------- */
    {
      id: "hu-distinct-range",
      title: "去重后的极差",
      difficulty: "简单",
      fn: "distinct_range",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`，先去掉重复元素，再返回不同值中**最大值减最小值**的结果（也就是去重后的极差）。空数组返回 `0`，只有一个不同值时也返回 `0`。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["不同的值有 1、2、3，最大值 3 减最小值 1 得 2。", "空数组没有值，极差记为 0。", "只有一个元素时最大值和最小值都是它，极差是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.arr(n, -5, 5)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, 0, 30)];
      },
      edges: [
        [[3, 1, 3, 2]],
        [[]],
        [[5]],
        [[-1, 4]],
        [[2, 2, 2]]
      ],
      cpp: `int distinct_range(vector<int>& nums) {
    if (nums.empty()) return 0;
    // used 记录已经比较过的值，只对不同的值更新最小值和最大值
    map<int, int> used;
    bool has = false;
    int mn = 0, mx = 0;
    for (int x : nums) {
        if (used.count(x)) continue;
        used[x] = 1;
        if (!has) { mn = x; mx = x; has = true; }
        else {
            if (x < mn) mn = x;
            if (x > mx) mx = x;
        }
    }
    return mx - mn;
}`,
      py: `def distinct_range(nums):
    if not nums:
        return 0
    # 集合去重后，极差就是最大值减最小值
    s = set(nums)
    return max(s) - min(s)`,
      idea: ["极差只看最小值和最大值，重复的元素不影响结果，所以先去重。", "在去重后的集合里找最小值和最大值，相减就是答案；空数组按 0 处理。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希集合去重"
    },

    /* ---------------- 24. 各元素出现次数按首次顺序 ---------------- */
    {
      id: "hu-freq-first-order",
      title: "各元素出现次数按首次顺序",
      difficulty: "简单",
      fn: "freq_first_order",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，请按各元素**首次出现的顺序**，返回它们各自出现次数的数组。例如某值第一次在数组里出现的位置更靠前，它的出现次数就排在答案更前面。空数组返回空数组。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1 首次出现最早，出现 1 次；2 其次出现 2 次；3 最后出现 3 次，所以返回 [1, 2, 3]。", "空数组返回空数组。", "两个 5 返回 [2]。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.arr(n, -4, 4)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, 0, 15)];
      },
      edges: [
        [[1, 2, 2, 3, 3, 3]],
        [[]],
        [[5, 5]],
        [[1, 2, 3]],
        [[-1, 0, -1]]
      ],
      cpp: `vector<int> freq_first_order(vector<int>& nums) {
    // 先统计每个值的出现次数
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    // 再按首次出现顺序，把每个值对应的次数放进答案
    map<int, int> used;
    vector<int> out;
    for (int x : nums) {
        if (used.count(x)) continue;
        used[x] = 1;
        out.push_back(cnt[x]);
    }
    return out;
}`,
      py: `def freq_first_order(nums):
    # 先统计每个值的出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    # 再按首次出现顺序收集次数
    used = set()
    out = []
    for x in nums:
        if x in used:
            continue
        used.add(x)
        out.append(cnt[x])
    return out`,
      idea: ["两遍扫描：第一遍数频次，第二遍决定顺序。", "第二遍遇到某个值第一次出现，就把它的总频次放进答案；之后再遇到就跳过。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希表统计频次"
    },

    /* ---------------- 25. 出现次数为质数的元素个数 ---------------- */
    {
      id: "hu-count-prime-freq",
      title: "出现次数为质数的元素个数",
      difficulty: "中等",
      fn: "count_prime_freq",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`，统计有多少个**不同的元素**，其出现次数是**质数**（2、3、5、7、11……）。出现 1 次不算质数。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1 出现 2 次（质数），2 出现 1 次（不是质数），3 出现 3 次（质数），答案是 2。", "三个数各出现一次，1 不是质数，答案是 0。", "4 个 5 的出现次数是 4，不是质数，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.arr(n, -3, 3)];
        if (i % 3 === 1) return [r.arr(n, 0, 5)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[1, 1, 2, 3, 3, 3]],
        [[1, 2, 3]],
        [[]],
        [[5, 5, 5, 5]],
        [[-1, -1, -2, -2, -2]]
      ],
      cpp: `bool is_prime_freq(int x) {
    // 小于 2 不是质数；从 2 试到 sqrt(x) 即可
    if (x < 2) return false;
    for (int d = 2; d * d <= x; d++) {
        if (x % d == 0) return false;
    }
    return true;
}

int count_prime_freq(vector<int>& nums) {
    // 统计每个值的出现次数
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    map<int, int> used;
    int ans = 0;
    for (int x : nums) {
        if (used.count(x)) continue;
        used[x] = 1;
        if (is_prime_freq(cnt[x])) ans++;
    }
    return ans;
}`,
      py: `def is_prime_freq(x):
    # 小于 2 不是质数，从 2 试到平方根
    if x < 2:
        return False
    d = 2
    while d * d <= x:
        if x % d == 0:
            return False
        d += 1
    return True


def count_prime_freq(nums):
    # 统计每个值的出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    used = set()
    ans = 0
    for x in nums:
        if x in used:
            continue
        used.add(x)
        if is_prime_freq(cnt[x]):
            ans += 1
    return ans`,
      idea: ["先统计每个值的出现次数。", "再写一个判断质数的小函数，对每个不同的值检查它的频次是不是质数；频次最大只有 100，试除法完全够用。"],
      time: "O(n * sqrt(n))",
      space: "O(n)",
      methodName: "哈希表 + 质数判定"
    }
  ]
};
