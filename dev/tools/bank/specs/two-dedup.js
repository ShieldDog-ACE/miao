/* 喵站 · 题库 spec · 双指针之「去重与删除」（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件集中在「把不该留下的元素去掉」：
 * 有序数组去重（长度 / 第 k 个 / 倒数第 k 个 / 间隔）、每个值最多保留 k 次、
 * 删除指定元素 / 区间 / 负数 / 零 / 下标窗口、删除所有重复值、只留唯一值、
 * 保留最后一次出现、相邻消消乐、字符串去重与删字符、按绝对值去重等。
 * 每题的任务、输入形状、返回值都不同；与已有 spec 的题目也不重复。
 */
const TOPIC = "双指针";

function sortedArr(r, n, lo, hi) {
  const a = r.arr(n, lo, hi);
  a.sort(function (x, y) { return x - y; });
  return a;
}

module.exports = {
  topic: TOPIC,
  problems: [
    /* ---------------- 1. 有序数组去重后的长度 ---------------- */
    {
      id: "td-dedupe-length",
      title: "有序数组去重后的长度",
      difficulty: "简单",
      fn: "dedupe_length",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**按非递减顺序排列**的整数数组 `nums`，每个值只保留一个来去重，返回去重后数组的**长度**。空数组的长度记为 `0`。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000", "nums 已按非递减顺序排列"],
      points: ["数组有序，所以相同的值一定挨在一起；只要比较当前元素和前一个元素就能知道它是不是新值。"],
      notes: ["两个 1 只算一个，剩下 1、2，长度是 2。", "全是同一个 5，去重后只剩一个，长度是 1。", "空数组没有元素，长度是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const mode = i % 4;
        if (mode === 0) return [sortedArr(r, n, -3, 3)];
        if (mode === 1) return [sortedArr(r, n, -1000, 1000)];
        if (mode === 2) return [Array(n).fill(r.int(-1000, 1000))];
        return [sortedArr(r, n, -8, 8)];
      },
      edges: [
        [[1, 1, 2]],
        [[5, 5, 5]],
        [[]],
        [[1, 2, 2, 3, 3, 3]],
        [[-2, -1, -1, 0]]
      ],
      cpp: `int dedupe_length(vector<int>& nums) {
    // 快慢指针：快指针向前找新值，慢指针后面统计已写入的不同值个数
    int cnt = 0;
    for (int fast = 0; fast < (int)nums.size(); fast++) {
        if (fast == 0 || nums[fast] != nums[fast - 1]) cnt++;
    }
    return cnt;
}`,
      py: `def dedupe_length(nums):
    # 快慢指针：快指针向前找新值，慢指针后面统计不同值个数
    cnt = 0
    for fast in range(len(nums)):
        if fast == 0 or nums[fast] != nums[fast - 1]:
            cnt += 1
    return cnt`,
      idea: ["数组已经有序，重复的值一定连续出现。", "扫描时只要当前元素和前一个元素不同，就说明遇到一个新值，长度加一。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "快慢指针"
    },

    /* ---------------- 2. 删除指定元素后的剩余长度 ---------------- */
    {
      id: "td-remove-element-length",
      title: "删除指定元素后的剩余长度",
      difficulty: "简单",
      fn: "remove_element_length",
      params: [["nums", "int[]"], ["val", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个整数 `val`，把数组里所有等于 `val` 的元素删除，返回**剩余元素的个数**。剩余元素保持原来的相对顺序，顺序不影响本答案。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000", "-1000 <= val <= 1000"],
      points: ["快慢指针：快指针扫全部元素，慢指针只在元素不等于 `val` 时前进一步，慢指针停下的位置就是剩余长度。"],
      notes: ["删掉两个 3，剩下两个 2，长度是 2。", "整个数组只有一个 1，正好被删掉，长度是 0。", "空数组没有元素可删，长度是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const nums = r.arr(n, -1000, 1000);
        if (i % 3 === 0 && n > 0) return [nums, nums[r.int(0, n - 1)]];
        if (i % 3 === 1) return [nums, r.int(-5, 5)];
        return [nums, r.int(-1000, 1000)];
      },
      edges: [
        [[3, 2, 2, 3], 3],
        [[1], 1],
        [[], 5],
        [[0, 1, 2, 2, 3, 0, 4, 2], 2],
        [[4, 5], 5]
      ],
      cpp: `int remove_element_length(vector<int>& nums, int val) {
    // 快慢指针：慢指针只统计「要留下」的元素个数
    int cnt = 0;
    for (int x : nums) {
        if (x != val) cnt++;
    }
    return cnt;
}`,
      py: `def remove_element_length(nums, val):
    # 快慢指针：慢指针只统计「要留下」的元素个数
    cnt = 0
    for x in nums:
        if x != val:
            cnt += 1
    return cnt`,
      idea: ["用一个写指针表示下一个留下的元素该放在哪。", "快指针扫过整个数组，元素不等于 `val` 时写指针才前移；扫描结束时写指针的值就是剩余长度。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "快慢指针"
    },

    /* ---------------- 3. 每个值最多保留两次后的长度 ---------------- */
    {
      id: "td-dedupe-twice-length",
      title: "最多保留两次后的长度",
      difficulty: "中等",
      fn: "dedupe_twice_length",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**按非递减顺序排列**的整数数组 `nums`，删除多余元素，使每个值在结果中**最多出现两次**，返回处理后的数组长度。空数组长度记为 `0`。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000", "nums 已按非递减顺序排列"],
      points: ["数组有序，同一段相同值可以用两个边界指针一次数完，长度只需取「这一段长度」和 2 的较小值。"],
      notes: ["三个 1 只留两个，2 留一个，总长度是 3。", "四个 1 最多留两个，长度是 2。", "全都不重复，长度等于原长度 3。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const mode = i % 3;
        if (mode === 0) return [sortedArr(r, n, -3, 3)];
        if (mode === 1) return [sortedArr(r, n, -1000, 1000)];
        return [Array(n).fill(r.int(-10, 10))];
      },
      edges: [
        [[1, 1, 1, 2]],
        [[1, 1, 1, 1]],
        [[1, 2, 3]],
        [[0, 0, 1, 1, 1, 1, 2, 3, 3]],
        [[]]
      ],
      cpp: `int dedupe_twice_length(vector<int>& nums) {
    // 按连续段分组：每一段长度和 2 取较小值，累加就是处理后的长度
    int n = (int)nums.size(), ans = 0, i = 0;
    while (i < n) {
        int j = i;
        while (j < n && nums[j] == nums[i]) j++;
        ans += min(j - i, 2);
        i = j;
    }
    return ans;
}`,
      py: `def dedupe_twice_length(nums):
    # 按连续段分组：每段长度和 2 取较小值累加
    n = len(nums)
    ans = 0
    i = 0
    while i < n:
        j = i
        while j < n and nums[j] == nums[i]:
            j += 1
        ans += min(j - i, 2)
        i = j
    return ans`,
      idea: ["因为数组有序，同一个值一定连续出现，可以用一段一段的方式处理。", "每一段相同值最多只贡献 2 个长度，把 `min(段长, 2)` 累加即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "分组扫描"
    },

    /* ---------------- 4. 每个值最多保留k次 ---------------- */
    {
      id: "td-retain-k-times",
      title: "每个值最多保留k次",
      difficulty: "中等",
      fn: "retain_k_times",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个**按非递减顺序排列**的整数数组 `nums` 和正整数 `k`，删除多余元素，使每个值在结果中**最多出现 `k` 次**，返回结果数组（相对顺序不变）。",
      constraints: ["0 <= nums.length <= 100", "1 <= k <= 4", "-1000 <= nums[i] <= 1000", "nums 已按非递减顺序排列"],
      points: ["仍然是快慢指针：由于数组有序，只要拿当前值和答案里倒数第 k 个值比一比，就知道这个值是否已经写满 k 次。"],
      notes: ["k = 2 时三个 1 只留两个，2 留一个，得到 [1, 1, 2]。", "k = 1 时每个值的重复只留一个，得到 [1, 2, 3]。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const k = r.int(1, 4);
        const mode = i % 3;
        if (mode === 0) return [sortedArr(r, n, -3, 3), k];
        if (mode === 1) return [sortedArr(r, n, -1000, 1000), k];
        return [Array(n).fill(r.int(-10, 10)), k];
      },
      edges: [
        [[1, 1, 1, 2], 2],
        [[1, 2, 3], 1],
        [[], 2],
        [[0, 0, 0, 0, 0], 3],
        [[-1, -1, 0, 0, 0], 2]
      ],
      cpp: `vector<int> retain_k_times(vector<int>& nums, int k) {
    // 快慢指针：当前值等于答案倒数第 k 个值，说明它已经写满 k 次，跳过
    vector<int> ans;
    for (int x : nums) {
        int m = (int)ans.size();
        if (m < k || x != ans[m - k]) ans.push_back(x);
    }
    return ans;
}`,
      py: `def retain_k_times(nums, k):
    # 快慢指针：当前值等于答案倒数第 k 个值就说明已经写满 k 次
    ans = []
    for x in nums:
        m = len(ans)
        if m < k or x != ans[m - k]:
            ans.append(x)
    return ans`,
      idea: ["数组有序，同一个值的出现是连续的，所以答案里同值元素也一定连在一起。", "当前值如果和答案里倒数第 `k` 个值相同，说明这个值已经写满 `k` 次，直接跳过；否则安全写入。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "快慢指针"
    },

    /* ---------------- 5. 有序数组去重后的第k个值 ---------------- */
    {
      id: "td-kth-after-dedupe",
      title: "有序数组去重后的第k个值",
      difficulty: "简单",
      fn: "kth_after_dedupe",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**按非递减顺序排列**的整数数组 `nums` 和正整数 `k`，先去重（每个值只留一个），再返回去重结果中**第 `k` 个**值（`k` 从 1 开始）。如果不同值的个数不足 `k`，返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "1 <= k <= 12", "-1000 <= nums[i] <= 1000", "nums 已按非递减顺序排列"],
      notes: ["去重后是 [1, 2, 3, 4]，第 1 个是 1。", "去重后只有 [7]，k = 3 超出了不同值个数，返回 -1。", "空数组没有任何不同值，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const k = r.int(1, 12);
        const mode = i % 3;
        if (mode === 0) return [sortedArr(r, n, -3, 3), k];
        if (mode === 1) return [sortedArr(r, n, -1000, 1000), k];
        return [Array(n).fill(r.int(-10, 10)), k];
      },
      edges: [
        [[1, 1, 2, 2, 3, 4], 1],
        [[7, 7], 3],
        [[], 1],
        [[1, 1, 2, 2, 3, 4], 3],
        [[-3, -3, -1, 0], 2]
      ],
      cpp: `int kth_after_dedupe(vector<int>& nums, int k) {
    // 边去重边数：数到第 k 个不同值就立刻返回
    int cnt = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (i == 0 || nums[i] != nums[i - 1]) {
            cnt++;
            if (cnt == k) return nums[i];
        }
    }
    return -1;
}`,
      py: `def kth_after_dedupe(nums, k):
    # 边去重边数：数到第 k 个不同值就返回
    cnt = 0
    for i in range(len(nums)):
        if i == 0 or nums[i] != nums[i - 1]:
            cnt += 1
            if cnt == k:
                return nums[i]
    return -1`,
      idea: ["数组有序，扫描时只要当前元素与前一个不同就是一个新的不同值。", "用计数器记住已经遇到几个不同值，数到第 `k` 个就返回；扫完都不够则返回 `-1`。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "快慢指针"
    },

    /* ---------------- 6. 去重后剩余元素的个数与总和 ---------------- */
    {
      id: "td-dedupe-count-sum",
      title: "去重后剩余元素的个数与总和",
      difficulty: "简单",
      fn: "dedupe_count_sum",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个**按非递减顺序排列**的整数数组 `nums`，先对每个值只保留一个来去重，返回一个长度为 2 的数组 `[不同值个数, 这些值的总和]`。空数组返回 `[0, 0]`。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000", "nums 已按非递减顺序排列"],
      notes: ["去重后是 [1, 2]，个数 2、总和 3，返回 [2, 3]。", "去重后只剩 [5]，返回 [1, 5]。", "空数组返回 [0, 0]。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const mode = i % 3;
        if (mode === 0) return [sortedArr(r, n, -3, 3)];
        if (mode === 1) return [sortedArr(r, n, -1000, 1000)];
        return [Array(n).fill(r.int(-10, 10))];
      },
      edges: [
        [[1, 1, 2, 2, 2]],
        [[5, 5]],
        [[]],
        [[-3, -3, 0, 2, 2, 7]],
        [[1, 2, 3]]
      ],
      cpp: `vector<int> dedupe_count_sum(vector<int>& nums) {
    // 一次扫描：遇到新值就同时更新「不同值个数」和「总和」
    vector<int> ans(2, 0);
    for (int i = 0; i < (int)nums.size(); i++) {
        if (i == 0 || nums[i] != nums[i - 1]) {
            ans[0]++;
            ans[1] += nums[i];
        }
    }
    return ans;
}`,
      py: `def dedupe_count_sum(nums):
    # 一次扫描：遇到新值就同时更新「不同值个数」和「总和」
    ans = [0, 0]
    for i in range(len(nums)):
        if i == 0 or nums[i] != nums[i - 1]:
            ans[0] += 1
            ans[1] += nums[i]
    return ans`,
      idea: ["数组有序，重复值连续出现，只要判断当前值是否等于前一个值就能识别新值。", "遇到新值时同时做两件事：不同值个数加一、总和加上这个值。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次扫描"
    },

    /* ---------------- 7. 删除取值在区间内的元素 ---------------- */
    {
      id: "td-remove-range-values",
      title: "删除取值在区间内的元素",
      difficulty: "简单",
      fn: "remove_range_values",
      params: [["nums", "int[]"], ["lo", "int"], ["hi", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和两个整数 `lo`、`hi`（保证 `lo <= hi`），删除所有**取值落在闭区间 `[lo, hi]` 内**的元素，保持剩余元素的相对顺序，返回删除后的新数组。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000", "-1000 <= lo <= hi <= 1000"],
      points: ["快慢指针：值在区间外的才写入答案，区间内的直接跳过，一次扫描完成。"],
      notes: ["2、5、3、8 中只有 5、3 落在 [2, 6] 内，剩下 [1, 8]。", "三个 4 全在 [4, 4] 内，全被删除，返回空数组。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const nums = r.arr(n, -20, 20);
        const lo = r.int(-20, 20);
        const hi = r.int(lo, 20);
        return [nums, lo, hi];
      },
      edges: [
        [[1, 5, 3, 8], 2, 6],
        [[4, 4, 4], 4, 4],
        [[], 0, 0],
        [[-5, -1, 0, 5], -1, 0],
        [[10, 20, 30], 0, 5]
      ],
      cpp: `vector<int> remove_range_values(vector<int>& nums, int lo, int hi) {
    // 快慢指针：值落在 [lo, hi] 内的跳过，其余依次写入答案
    vector<int> ans;
    for (int x : nums) {
        if (x < lo || x > hi) ans.push_back(x);
    }
    return ans;
}`,
      py: `def remove_range_values(nums, lo, hi):
    # 快慢指针：值落在 [lo, hi] 内的跳过，其余依次写入答案
    ans = []
    for x in nums:
        if x < lo or x > hi:
            ans.append(x)
    return ans`,
      idea: ["用一个写指针表示下一个保留元素的位置。", "快指针扫过数组，只有值不在 `[lo, hi]` 内时才写到写指针处并前移写指针。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "快慢指针"
    },

    /* ---------------- 8. 删除所有重复出现过的值 ---------------- */
    {
      id: "td-remove-all-duplicated",
      title: "删除所有重复出现过的值",
      difficulty: "中等",
      fn: "remove_all_duplicated",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个**按非递减顺序排列**的整数数组 `nums`，凡是出现过两次或以上的值都**一个不留**，只保留恰好出现一次的值，返回结果数组（仍有序）。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000", "nums 已按非递减顺序排列"],
      notes: ["1 和 3 都重复出现，全删掉，只剩 [2]。", "每个值都只出现一次，全部保留，返回 [1, 2, 3]。", "5 出现两次，被整个删掉，返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const mode = i % 3;
        if (mode === 0) return [sortedArr(r, n, -3, 3)];
        if (mode === 1) return [sortedArr(r, n, -1000, 1000)];
        return [Array(n).fill(r.int(-10, 10))];
      },
      edges: [
        [[1, 1, 2, 3, 3]],
        [[1, 2, 3]],
        [[5, 5]],
        [[1, 1, 2, 2, 3, 4, 4]],
        [[]]
      ],
      cpp: `vector<int> remove_all_duplicated(vector<int>& nums) {
    // 按连续段分组：整段长度等于 1 的值才保留
    vector<int> ans;
    int n = (int)nums.size(), i = 0;
    while (i < n) {
        int j = i;
        while (j < n && nums[j] == nums[i]) j++;
        if (j - i == 1) ans.push_back(nums[i]);
        i = j;
    }
    return ans;
}`,
      py: `def remove_all_duplicated(nums):
    # 按连续段分组：整段长度等于 1 的值才保留
    ans = []
    n = len(nums)
    i = 0
    while i < n:
        j = i
        while j < n and nums[j] == nums[i]:
            j += 1
        if j - i == 1:
            ans.append(nums[i])
        i = j
    return ans`,
      idea: ["数组有序，同一个值的出现是连续的一段。", "用两个边界指针量出每一段的长度：段长为 1 说明这个值只出现一次，保留；段长大于 1 就整段丢弃。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "分组扫描"
    },

    /* ---------------- 9. 字符串去重保留首次出现 ---------------- */
    {
      id: "td-dedupe-string-first",
      title: "字符串去重保留首次出现",
      difficulty: "简单",
      fn: "dedupe_string_first",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，删除所有重复出现的字符，每个字符只保留**第一次出现**的那一个，返回剩下的字符串（相对顺序不变）。",
      constraints: ["0 <= s.length <= 60", "s 只含小写字母"],
      points: ["用 26 个布尔标记记录字符是否已经出现过；第一次遇到才把它追加到答案。"],
      notes: ["第一次见到 a、b、c 时保留，第二次出现的 a 跳过，得到 abc。", "只剩一个 a，得到 a。", "空串返回空串。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.str(n, "abc")];
        if (i % 3 === 1) return [r.str(n, "ab")];
        return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["abac"],
        ["aaaa"],
        [""],
        ["abcabc"],
        ["cba"]
      ],
      cpp: `string dedupe_string_first(string& s) {
    // 把答案当成「已经出现过的字符集合」，新字符先在里面找一遍
    string out = "";
    for (char c : s) {
        bool found = false;
        for (char d : out) {
            if (d == c) { found = true; break; }
        }
        if (!found) out.push_back(c);
    }
    return out;
}`,
      py: `def dedupe_string_first(s):
    # 把答案当成「已经出现过的字符集合」，新字符先在里面找一遍
    out = []
    for c in s:
        if c not in out:
            out.append(c)
    return "".join(out)`,
      idea: ["从左往右扫描字符串，答案数组里存的是已经保留的字符（也就是出现过的字符集合）。", "每来一个字符，就在答案里顺序查一遍：找不到说明是第一次出现，追加进去；找到就跳过。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "标记去重"
    },

    /* ---------------- 10. 删除字符串中的指定字符 ---------------- */
    {
      id: "td-remove-char",
      title: "删除字符串中的指定字符",
      difficulty: "简单",
      fn: "remove_char",
      params: [["s", "string"], ["ch", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s` 和一个**单个小写字母** `ch`，删除 `s` 中所有等于 `ch` 的字符，返回剩下的字符串。",
      constraints: ["0 <= s.length <= 60", "s 只含小写字母", "ch 恰好是一个小写字母"],
      notes: ["删掉全部 a，剩下 bnn。", "a 出现三次，全删掉，返回空串。", "字符串里没有 z，原样返回 abc。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const s = r.str(n, i % 3 === 0 ? "abc" : "abcdefghijklmnopqrstuvwxyz");
        const ch = r.pick(["a", "b", "c", "d", "z"]);
        return [s, ch];
      },
      edges: [
        ["banana", "a"],
        ["aaa", "a"],
        ["abc", "z"],
        ["", "a"],
        ["aabbaa", "b"]
      ],
      cpp: `string remove_char(string& s, string& ch) {
    // 逐个字符过滤：和目标字符相同的直接跳过
    char target = ch[0];
    string out = "";
    for (char c : s) {
        if (c != target) out.push_back(c);
    }
    return out;
}`,
      py: `def remove_char(s, ch):
    # 逐个字符过滤：和目标字符相同的直接跳过
    target = ch[0]
    out = []
    for c in s:
        if c != target:
            out.append(c)
    return "".join(out)`,
      idea: ["把目标字符取出来，扫描整个字符串。", "只把不等于目标字符的字符追加到答案里即可，顺序自然保持不变。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "过滤"
    },

    /* ---------------- 11. 反复删除相邻相等的元素对 ---------------- */
    {
      id: "td-crush-adjacent-pairs",
      title: "反复删除相邻相等的元素对",
      difficulty: "中等",
      fn: "crush_adjacent_pairs",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，只要数组里存在**相邻且相等**的两个元素，就把这一对一起删除；删除后左右两边可能又变成相邻，需要继续删除，直到不能再删为止。返回最后的数组。",
      constraints: ["0 <= nums.length <= 40", "-2 <= nums[i] <= 2"],
      points: ["用栈模拟：当前元素如果和栈顶相同，就一起消掉（弹出栈顶）；否则压入栈。新元素恰好去和「删除后新相邻」的那个元素比较。"],
      notes: ["中间两个 2 先消掉，两边的 1 变成相邻再消掉，最后为空。", "两个 2 消掉后剩下 [1, 3]，不再有相邻相等。", "空数组没有可消的元素，返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const nums = r.arr(n, -2, 2);
        return [nums];
      },
      edges: [
        [[1, 2, 2, 1]],
        [[1, 2, 2, 3]],
        [[]],
        [[1, 1, 2, 2]],
        [[1, 2, 3]]
      ],
      cpp: `vector<int> crush_adjacent_pairs(vector<int>& nums) {
    // 用栈模拟消除：栈顶与当前元素相同就一起消掉，否则入栈
    vector<int> st;
    for (int x : nums) {
        if (!st.empty() && st.back() == x) st.pop_back();
        else st.push_back(x);
    }
    return st;
}`,
      py: `def crush_adjacent_pairs(nums):
    # 用栈模拟消除：栈顶与当前元素相同就一起消掉，否则入栈
    st = []
    for x in nums:
        if st and st[-1] == x:
            st.pop()
        else:
            st.append(x)
    return st`,
      idea: ["从左往右把元素依次压栈，栈代表「还没有被消掉的元素」。", "每来一个新元素，先和栈顶比较：相同就一起消掉（弹出栈顶），不同才入栈。", "因为栈顶总是当前最右边的未消元素，这样等价于反复删除相邻相等对，一次扫描就能完成。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "栈模拟"
    },

    /* ---------------- 12. 删除数组中的负数 ---------------- */
    {
      id: "td-remove-negative",
      title: "删除数组中的负数",
      difficulty: "简单",
      fn: "remove_negative",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，删除其中所有**负数**，保持剩余元素的相对顺序，返回新的数组。`0` 不是负数，需要保留。",
      constraints: ["0 <= nums.length <= 60", "-1000 <= nums[i] <= 1000"],
      notes: ["删掉 -2 和 -4，剩下 [1, 3]。", "两个都是负数，全删掉，返回空数组。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) return [r.arr(n, -20, -1)];
        return [r.arr(n, -5, 5)];
      },
      edges: [
        [[1, -2, 3, -4]],
        [[-1, -2]],
        [[]],
        [[0, 5, -5]],
        [[-3, -3, 2]]
      ],
      cpp: `vector<int> remove_negative(vector<int>& nums) {
    // 快慢指针：只把非负数写进答案
    vector<int> ans;
    for (int x : nums) {
        if (x >= 0) ans.push_back(x);
    }
    return ans;
}`,
      py: `def remove_negative(nums):
    # 快慢指针：只把非负数写进答案
    ans = []
    for x in nums:
        if x >= 0:
            ans.append(x)
    return ans`,
      idea: ["用快慢指针扫描：快指针走过每个元素。", "元素大于等于 0 就写到写指针处并前移写指针，负数直接跳过。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "快慢指针"
    },

    /* ---------------- 13. 删除若干指定值后剩余元素个数 ---------------- */
    {
      id: "td-remove-by-queries",
      title: "删除若干指定值后剩余元素个数",
      difficulty: "中等",
      fn: "remove_by_queries",
      params: [["nums", "int[]"], ["queries", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和数组 `queries`（里面是若干「要删除的值」，可能有重复），把 `nums` 中所有取值出现在 `queries` 里的元素删除，返回**剩余元素的个数**。`queries` 为空表示不删除任何元素。",
      constraints: ["0 <= nums.length <= 60", "0 <= queries.length <= 8", "-10 <= nums[i], queries[i] <= 10"],
      points: ["先把要删除的值放进集合，再扫一遍 `nums`，不在集合里的才计数。"],
      notes: ["要删 2 和 4，[1, 2, 3, 4] 剩下 1、3，个数是 2。", "要删 5，而数组里三个元素全是 5，全删光，剩下 0 个。", "空数组没有元素，剩 0 个。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const nums = r.arr(n, -10, 10);
        const q = r.int(0, 8);
        const queries = r.arr(q, -10, 10);
        return [nums, queries];
      },
      edges: [
        [[1, 2, 3, 4], [2, 4]],
        [[5, 5, 5], [5]],
        [[], [1, 2]],
        [[1, 2], [9]],
        [[-1, 0, 1], [-1, 1]]
      ],
      cpp: `int remove_by_queries(vector<int>& nums, vector<int>& queries) {
    // 先收集要删除的值，再逐个元素判断是否保留
    int cnt = 0;
    for (int x : nums) {
        bool del = false;
        for (int q : queries) {
            if (q == x) { del = true; break; }
        }
        if (!del) cnt++;
    }
    return cnt;
}`,
      py: `def remove_by_queries(nums, queries):
    # 先收集要删除的值，再逐个元素判断是否保留
    banned = set(queries)
    cnt = 0
    for x in nums:
        if x not in banned:
            cnt += 1
    return cnt`,
      idea: ["要删除的值可能重复，先把 `queries` 去重成集合，查找就是常数时间。", "然后扫一遍 `nums`，元素不在集合里就计数加一，扫完计数就是剩余个数。"],
      time: "O(n + q)",
      space: "O(q)",
      methodName: "集合过滤"
    },

    /* ---------------- 14. 只保留恰好出现一次的元素 ---------------- */
    {
      id: "td-keep-unique-elements",
      title: "只保留恰好出现一次的元素",
      difficulty: "中等",
      fn: "keep_unique_elements",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个**无序**整数数组 `nums`，只保留其中**恰好出现一次**的元素，保持它们在原数组中的相对顺序，返回结果数组。",
      constraints: ["0 <= nums.length <= 60", "-1000 <= nums[i] <= 1000"],
      points: ["需要两遍扫描：第一遍统计每个值出现的次数，第二遍按原顺序把次数为 1 的值挑出来。"],
      notes: ["1 出现了两次被删掉，2 和 3 各出现一次，得到 [2, 3]。", "1 出现了两次，全删掉，返回空数组。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -5, 5)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, 0, 2)];
      },
      edges: [
        [[1, 2, 1, 3]],
        [[1, 1]],
        [[]],
        [[4, 5, 6]],
        [[2, 2, 3, 3, 4]]
      ],
      cpp: `vector<int> keep_unique_elements(vector<int>& nums) {
    // 第一遍统计每个值的出现次数，第二遍按原顺序挑出次数为 1 的
    unordered_map<int, int> freq;
    for (int x : nums) freq[x]++;
    vector<int> ans;
    for (int x : nums) {
        if (freq[x] == 1) ans.push_back(x);
    }
    return ans;
}`,
      py: `def keep_unique_elements(nums):
    # 第一遍统计每个值的出现次数，第二遍按原顺序挑出次数为 1 的
    freq = {}
    for x in nums:
        freq[x] = freq.get(x, 0) + 1
    ans = []
    for x in nums:
        if freq[x] == 1:
            ans.append(x)
    return ans`,
      idea: ["数组无序，没法只比较相邻元素，得先知道每个值出现了几次。", "第一遍用哈希表统计频次；第二遍按原顺序扫描，频次为 1 的元素才写入答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希计数"
    },

    /* ---------------- 15. 删除所有最大值 ---------------- */
    {
      id: "td-remove-max-all",
      title: "删除所有最大值",
      difficulty: "简单",
      fn: "remove_max_all",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，删除其中**所有等于最大值**的元素，保持其余元素的相对顺序，返回新的数组。如果所有元素都是最大值，返回空数组；空数组也返回空数组。",
      constraints: ["0 <= nums.length <= 60", "-1000 <= nums[i] <= 1000"],
      notes: ["最大值是 3，两个 3 都删掉，剩下 [1, 2]。", "唯一的元素就是最大值，删掉后返回空数组。", "空数组没有最大值，返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) return [r.arr(n, -10, 10)];
        return [r.arr(n, -2, 2)];
      },
      edges: [
        [[1, 3, 3, 2]],
        [[5]],
        [[]],
        [[2, 2, 1, 2]],
        [[-1, -1]]
      ],
      cpp: `vector<int> remove_max_all(vector<int>& nums) {
    // 先找最大值，再把所有等于最大值的元素过滤掉
    vector<int> ans;
    if (nums.empty()) return ans;
    int mx = nums[0];
    for (int x : nums) {
        if (x > mx) mx = x;
    }
    for (int x : nums) {
        if (x != mx) ans.push_back(x);
    }
    return ans;
}`,
      py: `def remove_max_all(nums):
    # 先找最大值，再把所有等于最大值的元素过滤掉
    if not nums:
        return []
    mx = nums[0]
    for x in nums:
        if x > mx:
            mx = x
    ans = []
    for x in nums:
        if x != mx:
            ans.append(x)
    return ans`,
      idea: ["先做一遍擂台法求出数组最大值。", "再做一遍过滤，只把不等于最大值的元素写入答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "两遍扫描"
    },

    /* ---------------- 16. 删除数组中相邻的重复元素 ---------------- */
    {
      id: "td-remove-adjacent-dups",
      title: "删除数组中相邻的重复元素",
      difficulty: "简单",
      fn: "remove_adjacent_dups",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`（不保证有序），对每一段**相邻且相同**的元素只保留一个，返回删除后的数组。注意这不是全局去重：中间隔着别的元素的同一个值应当保留。",
      constraints: ["0 <= nums.length <= 60", "-2 <= nums[i] <= 2"],
      points: ["只需要和答案里最后一个元素比较：相同说明是同一段相邻重复，跳过；不同才写入。"],
      notes: ["两个相邻的 1 只留一个，末尾的 1 前面隔着 2，要保留，得到 [1, 2, 1]。", "三个 1 是同一段，只留一个，得到 [1]。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -1, 1)];
        if (i % 3 === 1) return [r.arr(n, -2, 2)];
        return [r.arr(n, 0, 1)];
      },
      edges: [
        [[1, 1, 2, 1]],
        [[1, 1, 1]],
        [[]],
        [[1, 2, 3]],
        [[2, 2, 1, 1, 2]]
      ],
      cpp: `vector<int> remove_adjacent_dups(vector<int>& nums) {
    // 只和答案最后一个元素比较：相同就跳过，不同才写入
    vector<int> ans;
    for (int x : nums) {
        if (ans.empty() || ans.back() != x) ans.push_back(x);
    }
    return ans;
}`,
      py: `def remove_adjacent_dups(nums):
    # 只和答案最后一个元素比较：相同就跳过，不同才写入
    ans = []
    for x in nums:
        if not ans or ans[-1] != x:
            ans.append(x)
    return ans`,
      idea: ["用快慢指针，写指针的左边是已经处理好的结果。", "当前元素如果和写指针左边最后一个元素相同，说明它和前面的元素相邻重复，跳过；否则写入。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "快慢指针"
    },

    /* ---------------- 17. 每个值保留最后一次出现 ---------------- */
    {
      id: "td-dedupe-keep-last",
      title: "每个值保留最后一次出现",
      difficulty: "中等",
      fn: "dedupe_keep_last",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个**无序**整数数组 `nums`，同一个值可能出现多次。请把每个值只保留它**最后一次出现**的那一个，保持这些保留元素在原数组中的相对顺序，返回结果数组。",
      constraints: ["0 <= nums.length <= 60", "-1000 <= nums[i] <= 1000"],
      notes: ["1 最后一次出现在下标 2，2 最后一次出现在下标 3，保留后得到 [1, 2]。", "两个 a 只保留后面那个位置，结果只有一个 a。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -3, 3)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, 0, 4)];
      },
      edges: [
        [[1, 2, 1, 2]],
        [[1, 1]],
        [[]],
        [[3, 1, 2, 1, 3]],
        [[5]]
      ],
      cpp: `vector<int> dedupe_keep_last(vector<int>& nums) {
    // 先记录每个值最后一次出现的下标，再按下标顺序扫描保留
    unordered_map<int, int> last;
    int n = (int)nums.size();
    for (int i = 0; i < n; i++) last[nums[i]] = i;
    vector<int> ans;
    for (int i = 0; i < n; i++) {
        if (last[nums[i]] == i) ans.push_back(nums[i]);
    }
    return ans;
}`,
      py: `def dedupe_keep_last(nums):
    # 先记录每个值最后一次出现的下标，再按下标顺序扫描保留
    last = {}
    for i, x in enumerate(nums):
        last[x] = i
    ans = []
    for i, x in enumerate(nums):
        if last[x] == i:
            ans.append(x)
    return ans`,
      idea: ["数组无序，无法只靠相邻比较，需要先知道每个值的「最后一次位置」。", "第一遍用哈希表记下每个值最后出现的下标。", "第二遍按从小到大扫下标，如果当前下标正好是该值最后一次出现的位置，就保留它。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "记录最后位置"
    },

    /* ---------------- 18. 删除数组中的零 ---------------- */
    {
      id: "td-remove-zeros",
      title: "删除数组中的零",
      difficulty: "简单",
      fn: "remove_zeros",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，删除其中所有等于 `0` 的元素，保持其余元素的相对顺序，返回新的数组（长度会变短）。",
      constraints: ["0 <= nums.length <= 60", "-1000 <= nums[i] <= 1000"],
      notes: ["删掉两个 0，剩下 [1, 3, 12]。", "唯一的元素是 0，删掉后返回空数组。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const nums = [];
        for (let k = 0; k < n; k++) nums.push(r.next() < 0.5 ? 0 : r.int(-1000, 1000));
        return [nums];
      },
      edges: [
        [[0, 1, 0, 3, 12]],
        [[0]],
        [[]],
        [[1, 2, 3]],
        [[0, 0, -1, 0]]
      ],
      cpp: `vector<int> remove_zeros(vector<int>& nums) {
    // 快慢指针：非零元素依次写到答案里，零直接跳过
    vector<int> ans;
    for (int x : nums) {
        if (x != 0) ans.push_back(x);
    }
    return ans;
}`,
      py: `def remove_zeros(nums):
    # 快慢指针：非零元素依次写到答案里，零直接跳过
    ans = []
    for x in nums:
        if x != 0:
            ans.append(x)
    return ans`,
      idea: ["和「移动零」不同，这里零不是挪到末尾，而是真的删掉。", "用一个写指针，只把非零元素按顺序写进答案，答案的长度自然就是剩余元素个数。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "快慢指针"
    },

    /* ---------------- 19. 删除一个最小值和最大值 ---------------- */
    {
      id: "td-remove-min-max-once",
      title: "删除一个最小值和最大值",
      difficulty: "中等",
      fn: "remove_min_max_once",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个长度至少为 `2` 的整数数组 `nums`，删除**一个最小值**和**一个最大值**（若有多个相同的最值也只删一个），保持其余元素的相对顺序，返回结果数组。若最小值等于最大值，则删除其中两个元素。",
      constraints: ["2 <= nums.length <= 60", "-1000 <= nums[i] <= 1000"],
      points: ["先求出最小值和最大值，再扫一遍按「各删掉第一次遇到的那一个」处理；最小值可能等于最大值，注意别把同一个元素删两次。"],
      notes: ["最小值 1、最大值 3 各删一个，剩下 [2]。", "最小值 1、最大值 2 各删一个，剩下一个 1 和一个 2，得到 [1, 2]。", "全是同一个 5，删掉两个 5，剩下一个 5。"],
      gen: function (r, i) {
        const n = r.int(2, 60);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) return [r.arr(n, -3, 3)];
        return [r.arr(n, 5, 5)];
      },
      edges: [
        [[3, 1, 2]],
        [[1, 1, 2, 2]],
        [[5, 5, 5]],
        [[-1, 0, 1]],
        [[2, 1]]
      ],
      cpp: `vector<int> remove_min_max_once(vector<int>& nums) {
    // 先求最小、最大值，再各删掉第一次遇到的那一个
    int mn = nums[0], mx = nums[0];
    for (int x : nums) {
        if (x < mn) mn = x;
        if (x > mx) mx = x;
    }
    vector<int> ans;
    bool delMin = false, delMax = false;
    for (int x : nums) {
        if (!delMin && x == mn) { delMin = true; continue; }
        if (!delMax && x == mx) { delMax = true; continue; }
        ans.push_back(x);
    }
    return ans;
}`,
      py: `def remove_min_max_once(nums):
    # 先求最小、最大值，再各删掉第一次遇到的那一个
    mn = nums[0]
    mx = nums[0]
    for x in nums:
        if x < mn:
            mn = x
        if x > mx:
            mx = x
    ans = []
    del_min = False
    del_max = False
    for x in nums:
        if not del_min and x == mn:
            del_min = True
            continue
        if not del_max and x == mx:
            del_max = True
            continue
        ans.append(x)
    return ans`,
      idea: ["用一次遍历求出最小值 `mn` 和最大值 `mx`。", "第二遍扫描时维护两个标记：是否已经删过一个最小值、是否已经删过一个最大值。", "先判断最小值再判断最大值，这样即使 `mn == mx` 也能正确删掉两个不同的元素。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "一次扫描"
    },

    /* ---------------- 20. 无序数组去重并升序输出 ---------------- */
    {
      id: "td-dedupe-unsorted-sort",
      title: "无序数组去重并升序输出",
      difficulty: "简单",
      fn: "dedupe_unsorted_sort",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个**无序**整数数组 `nums`，去掉重复的值（每个值只保留一个），把剩下的值按**升序**排列后返回。空数组返回空数组。",
      constraints: ["0 <= nums.length <= 60", "-1000 <= nums[i] <= 1000"],
      points: ["先排序，重复值就变成相邻的了；再用快慢指针去重，正好把两件事串起来。"],
      notes: ["排序后是 [1, 2, 3, 3]，去重得到 [1, 2, 3]。", "全是同一个 5，去重后只剩 [5]。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) return [r.arr(n, -5, 5)];
        return [r.arr(n, 0, 3)];
      },
      edges: [
        [[3, 1, 3, 2]],
        [[5, 5, 5]],
        [[]],
        [[-1, -1, 0]],
        [[2, 1, 2, 1]]
      ],
      cpp: `vector<int> dedupe_unsorted_sort(vector<int>& nums) {
    // 先排序让相同的值相邻，再用快慢指针去重
    vector<int> a = nums;
    sort(a.begin(), a.end());
    vector<int> ans;
    for (int x : a) {
        if (ans.empty() || ans.back() != x) ans.push_back(x);
    }
    return ans;
}`,
      py: `def dedupe_unsorted_sort(nums):
    # 先排序让相同的值相邻，再用快慢指针去重
    a = sorted(nums)
    ans = []
    for x in a:
        if not ans or ans[-1] != x:
            ans.append(x)
    return ans`,
      idea: ["无序数组里相同的值可能隔得很远，先 `sort` 让它们聚到一起。", "排序后从头扫描，和答案最后一个值相同就跳过，不同就写入。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "先排序再去重"
    },

    /* ---------------- 21. 字符串数组去重保留首次出现 ---------------- */
    {
      id: "td-dedupe-words",
      title: "字符串数组去重保留首次出现",
      difficulty: "简单",
      fn: "dedupe_words",
      params: [["words", "string[]"]],
      ret: "string[]",
      cases: 32,
      intro: "给定一个字符串数组 `words`（元素只含小写字母），删除重复出现的字符串，每个字符串只保留**第一次出现**的那一个，返回剩下的字符串数组（相对顺序不变）。",
      constraints: ["0 <= words.length <= 30", "0 <= words[i].length <= 6", "words[i] 只含小写字母"],
      points: ["用哈希集合记录出现过的字符串，依次扫描，只有没出现过的才追加到答案。"],
      notes: ["apple 第二次出现被删掉，得到 [apple, banana]。", "三个字符串都不重复，原样返回。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 30);
        const vocab = ["aa", "bb", "cc", "dd", "ee", "ff", "gg"];
        const words = [];
        for (let k = 0; k < n; k++) words.push(r.pick(vocab));
        if (i % 3 === 2) {
          const out = [];
          for (let k = 0; k < n; k++) out.push(r.str(r.int(1, 4), "abc"));
          return [out];
        }
        return [words];
      },
      edges: [
        [["apple", "banana", "apple"]],
        [["a", "b", "c"]],
        [[]],
        [["x", "x"]],
        [["b", "a", "b", "a"]]
      ],
      cpp: `vector<string> dedupe_words(vector<string>& words) {
    // 答案数组就是「出现过的字符串集合」，新字符串先在答案里找一遍
    vector<string> ans;
    for (auto& w : words) {
        bool found = false;
        for (auto& x : ans) {
            if (x == w) { found = true; break; }
        }
        if (!found) ans.push_back(w);
    }
    return ans;
}`,
      py: `def dedupe_words(words):
    # 答案数组就是「出现过的字符串集合」，新字符串先在答案里找一遍
    ans = []
    for w in words:
        if w not in ans:
            ans.append(w)
    return ans`,
      idea: ["字符串比较不能靠「相邻相同」判断，得记住已经见过哪些字符串。", "从左往右扫描，把答案数组当作已见字符串集合，顺序查一遍：没见过才追加。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "集合去重"
    },

    /* ---------------- 22. 去重后的倒数第k个值 ---------------- */
    {
      id: "td-kth-from-end-after-dedupe",
      title: "去重后的倒数第k个值",
      difficulty: "中等",
      fn: "kth_from_end_after_dedupe",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**按非递减顺序排列**的整数数组 `nums` 和正整数 `k`，先去重（每个值只留一个），再返回去重结果中**倒数第 `k` 个**值（`k = 1` 表示最大值）。如果不同值的个数不足 `k`，返回 `-1`。",
      constraints: ["0 <= nums.length <= 60", "1 <= k <= 10", "-1000 <= nums[i] <= 1000", "nums 已按非递减顺序排列"],
      notes: ["去重后是 [1, 2, 3, 4]，倒数第 1 个是 4。", "去重后只有 [7]，k = 2 超出，返回 -1。", "空数组返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const k = r.int(1, 10);
        const mode = i % 3;
        if (mode === 0) return [sortedArr(r, n, -3, 3), k];
        if (mode === 1) return [sortedArr(r, n, -1000, 1000), k];
        return [Array(n).fill(r.int(-10, 10)), k];
      },
      edges: [
        [[1, 1, 2, 2, 3, 4], 1],
        [[7, 7], 2],
        [[], 1],
        [[1, 1, 2, 2, 3, 4], 4],
        [[-2, -2, 0], 2]
      ],
      cpp: `int kth_from_end_after_dedupe(vector<int>& nums, int k) {
    // 先把不同值按顺序收进数组，再取倒数第 k 个
    vector<int> v;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (i == 0 || nums[i] != nums[i - 1]) v.push_back(nums[i]);
    }
    int m = (int)v.size();
    if (k > m) return -1;
    return v[m - k];
}`,
      py: `def kth_from_end_after_dedupe(nums, k):
    # 先把不同值按顺序收进数组，再取倒数第 k 个
    v = []
    for i in range(len(nums)):
        if i == 0 or nums[i] != nums[i - 1]:
            v.append(nums[i])
    m = len(v)
    if k > m:
        return -1
    return v[m - k]`,
      idea: ["数组有序，扫一遍把不同的值按升序收进一个新数组。", "倒数第 `k` 个就是新数组下标 `m - k` 处的值；`k` 超过长度时返回 `-1`。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "先收去重结果"
    },

    /* ---------------- 23. 删除下标区间内的元素 ---------------- */
    {
      id: "td-remove-window",
      title: "删除下标区间内的元素",
      difficulty: "简单",
      fn: "remove_window",
      params: [["nums", "int[]"], ["l", "int"], ["r", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和两个下标 `l`、`r`（保证 `0 <= l <= r < nums.length`），删除闭区间 `[l, r]` 内的所有元素，返回剩下的数组。剩下的内容就是下标 `0` 到 `l-1` 以及 `r+1` 到末尾两段。",
      constraints: ["1 <= nums.length <= 60", "0 <= l <= r < nums.length", "-1000 <= nums[i] <= 1000"],
      notes: ["删掉下标 1 到 3 的 2、3、4，剩下 [1, 5]。", "删掉唯一的下标 0，返回空数组。", "只删最后一个元素，剩下 [1, 2]。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const nums = r.arr(n, -1000, 1000);
        const l = r.int(0, n - 1);
        const rr = r.int(l, n - 1);
        return [nums, l, rr];
      },
      edges: [
        [[1, 2, 3, 4, 5], 1, 3],
        [[7], 0, 0],
        [[1, 2, 3], 2, 2],
        [[1, 2, 3], 0, 0],
        [[-1, 0, 1], 0, 2]
      ],
      cpp: `vector<int> remove_window(vector<int>& nums, int l, int r) {
    // 保留 [0, l) 和 (r, n) 两段，拼起来就是删除区间后的结果
    vector<int> ans;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (i < l || i > r) ans.push_back(nums[i]);
    }
    return ans;
}`,
      py: `def remove_window(nums, l, r):
    # 保留 [0, l) 和 (r, n) 两段，拼起来就是删除区间后的结果
    ans = []
    for i in range(len(nums)):
        if i < l or i > r:
            ans.append(nums[i])
    return ans`,
      idea: ["删除一段连续下标后，剩下的就是前缀 `[0, l)` 和后缀 `(r, n)` 两部分。", "按顺序扫描原数组，只把下标不在 `[l, r]` 内的元素写入答案即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前后拼接"
    },

    /* ---------------- 24. 去重后相邻值之间的最大间隔 ---------------- */
    {
      id: "td-dedupe-max-gap",
      title: "去重后相邻值之间的最大间隔",
      difficulty: "简单",
      fn: "dedupe_max_gap",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**按非递减顺序排列**的整数数组 `nums`，先去掉重复的值，再计算相邻两个不同值之间的差（后一个减前一个），返回**最大**的那个差。不同值的个数少于 2 时返回 `0`。",
      constraints: ["0 <= nums.length <= 60", "-1000 <= nums[i] <= 1000", "nums 已按非递减顺序排列"],
      notes: ["去重后是 [1, 4, 7]，相邻差是 3 和 3，最大是 3。", "去重后只有一个 5，没有相邻差，返回 0。", "空数组返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const mode = i % 3;
        if (mode === 0) return [sortedArr(r, n, -20, 20)];
        if (mode === 1) return [sortedArr(r, n, -1000, 1000)];
        return [Array(n).fill(r.int(-10, 10))];
      },
      edges: [
        [[1, 1, 4, 4, 7]],
        [[5, 5, 5]],
        [[]],
        [[-3, 0, 0, 8]],
        [[2, 2, 3, 3]]
      ],
      cpp: `int dedupe_max_gap(vector<int>& nums) {
    // 扫描时跳过重复值，只在新值出现时计算与上一个不同值的差
    int best = 0;
    int prev = 0;
    bool has = false;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        if (has) {
            int gap = nums[i] - prev;
            if (gap > best) best = gap;
        }
        prev = nums[i];
        has = true;
    }
    return best;
}`,
      py: `def dedupe_max_gap(nums):
    # 扫描时跳过重复值，只在新值出现时算与上一个不同值的差
    best = 0
    prev = 0
    has = False
    for i in range(len(nums)):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        if has:
            gap = nums[i] - prev
            if gap > best:
                best = gap
        prev = nums[i]
        has = True
    return best`,
      idea: ["数组有序，扫描时把和上一个元素相同的跳过，相当于在去重。", "每遇到一个新的不同值，就算它和上一个不同值的差，更新最大值。", "不同值不足 2 个时答案保持 0。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "快慢指针"
    },

    /* ---------------- 25. 按绝对值去重后的元素个数 ---------------- */
    {
      id: "td-dedupe-abs-count",
      title: "按绝对值去重后的元素个数",
      difficulty: "中等",
      fn: "dedupe_abs_count",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`，把绝对值相同的元素视为同一个值（例如 `3` 和 `-3` 算同一个），去重后返回剩余元素的个数。`0` 只算一次。",
      constraints: ["0 <= nums.length <= 60", "-1000 <= nums[i] <= 1000"],
      points: ["用一个集合记录已经出现过的绝对值，最后集合的大小就是答案。"],
      notes: ["1 和 -1 绝对值相同算一个，2 算一个，共 2 个。", "0 和 0 绝对值相同，只算 1 个。", "空数组返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -5, 5)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, -10, 10)];
      },
      edges: [
        [[1, -1, 2]],
        [[0, 0]],
        [[]],
        [[-3, 3, -3, 3]],
        [[1, 2, -2, 3]]
      ],
      cpp: `int dedupe_abs_count(vector<int>& nums) {
    // 用集合按绝对值去重，集合大小就是答案
    unordered_set<int> seen;
    for (int x : nums) seen.insert(x < 0 ? -x : x);
    return (int)seen.size();
}`,
      py: `def dedupe_abs_count(nums):
    # 用集合按绝对值去重，集合大小就是答案
    seen = set()
    for x in nums:
        seen.add(abs(x))
    return len(seen)`,
      idea: ["把每个元素换成一个统一的形式：绝对值。", "把绝对值放进哈希集合，相同的绝对值自然只会存一份。", "最后集合的大小就是按绝对值去重后剩余的元素个数。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "集合去重"
    }
  ]
};
