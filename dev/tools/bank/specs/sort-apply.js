/* 喵站 · 题库 spec · 排序的应用 25 题
 *
 * 出题口径见 dev/tools/bank/README.md。本文件的参考解统一用「排序 + 扫描/双指针/自定义比较」，
 * 每题都有 C++ / Python 两份独立实现，逐条交叉验证。
 */
module.exports = {
  topic: "排序",
  problems: [
    {
      id: "so-kth-largest",
      title: "第 k 大的元素",
      difficulty: "简单",
      fn: "kth_largest",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 48,
      intro: "给定一个整数数组 `nums` 和一个整数 `k`，返回数组中**第 k 大**的元素。重复的元素各算一个：如果数组里有三个 `5`，它们分别占据「第 1 大」「第 2 大」「第 3 大」。`k` 从 1 开始计数。",
      constraints: ["1 <= nums.length <= 200", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["从大到小排列是 6,5,4,3,2,1，第 2 大是 5。", "只有一个元素时，第 1 大就是它自己。", "从大到小排列是 3,2,2,1，第 2 大是 2（两个 2 各算一个）。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const k = r.int(1, n);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, -1000, 1000), k];
        if (mode === 1) return [r.arr(n, -1000000000, 1000000000), k];
        if (mode === 2) return [r.arr(n, 1, 3), k];
        return [r.arr(n, -5, 5), k];
      },
      edges: [
        [[3, 2, 1, 5, 6, 4], 2],
        [[1], 1],
        [[2, 2, 3, 1], 2],
        [[-1, -2, -3], 1],
        [[5, 5, 5, 5], 4]
      ],
      cpp: `int kth_largest(vector<int>& nums, int k) {
    // 整体升序排序后，第 k 大就在倒数第 k 个位置（下标 n-k）
    vector<int> v = nums;
    sort(v.begin(), v.end());
    return v[(int)v.size() - k];
}`,
      py: `def kth_largest(nums, k):
    # 升序排序后，倒数第 k 个就是第 k 大
    return sorted(nums)[len(nums) - k]`,
      idea: ["排序是整个问题的骨架：升序排好后，第 k 大就是倒数第 k 个元素。", "也可以只维护一个大小为 k 的小顶堆，但排序写法最直接。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "升序排序后取倒数第 k 个"
    },
    {
      id: "so-kth-smallest",
      title: "第 k 小的元素",
      difficulty: "简单",
      fn: "kth_smallest",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 48,
      intro: "给定一个整数数组 `nums` 和一个整数 `k`，返回数组中**第 k 小**的元素。重复元素各算一个，`k` 从 1 开始计数。",
      constraints: ["1 <= nums.length <= 200", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["从小到大排列是 1,2,3,4,5,6，第 2 小是 2。", "只有一个元素时，第 1 小就是它自己。", "从小到大排列是 1,2,2,3，第 2 小是 2。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const k = r.int(1, n);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, -1000, 1000), k];
        if (mode === 1) return [r.arr(n, -1000000000, 1000000000), k];
        if (mode === 2) return [r.arr(n, 1, 3), k];
        return [r.arr(n, -5, 5), k];
      },
      edges: [
        [[3, 2, 1, 5, 6, 4], 2],
        [[1], 1],
        [[2, 2, 3, 1], 2],
        [[-1, -2, -3], 3],
        [[7, 7], 2]
      ],
      cpp: `int kth_smallest(vector<int>& nums, int k) {
    // 升序排序后，第 k 小就落在下标 k-1
    vector<int> v = nums;
    sort(v.begin(), v.end());
    return v[k - 1];
}`,
      py: `def kth_smallest(nums, k):
    # 升序排序后取下标 k-1
    return sorted(nums)[k - 1]`,
      idea: ["把数组升序排好，位置 `k-1` 上的元素就是第 k 小。", "如果 `k` 很小，也可以反复找最小值，但排序更省事。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "升序排序后取第 k 个"
    },
    {
      id: "so-top-k-sum",
      title: "前 k 大元素之和",
      difficulty: "简单",
      fn: "top_k_sum",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 48,
      intro: "给定一个整数数组 `nums` 和整数 `k`，返回数组中**最大的 k 个元素之和**（重复元素各算一次）。答案可能很大，C++ 请用 `long long` 承接。",
      constraints: ["1 <= nums.length <= 200", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      notes: ["最大的两个是 5 和 4，和为 9。", "只有 7 一个元素，和为 7。", "数组从大到小是 -1,-2,-3，前两个之和是 -3。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const k = r.int(1, n);
        const mode = i % 3;
        if (mode === 0) return [r.arr(n, -1000, 1000), k];
        if (mode === 1) return [r.arr(n, -1000000000, 1000000000), k];
        return [r.arr(n, 0, 100), k];
      },
      edges: [
        [[1, 2, 3, 4, 5], 2],
        [[7], 1],
        [[-1, -2, -3], 2],
        [[1000000000, 1000000000, 1000000000], 3],
        [[0, 0, 0], 2]
      ],
      cpp: `long long top_k_sum(vector<int>& nums, int k) {
    // 升序排序后最后 k 个就是最大的 k 个，注意用 long long 累加防溢出
    vector<int> v = nums;
    sort(v.begin(), v.end());
    long long sum = 0;
    int n = (int)v.size();
    for (int t = 0; t < k; t++) sum += v[n - 1 - t];
    return sum;
}`,
      py: `def top_k_sum(nums, k):
    # 升序排序后切出最后 k 个求和；Python 整数不会溢出
    v = sorted(nums)
    return sum(v[len(v) - k:])`,
      idea: ["先排序，再把末尾 k 个元素加起来。", "累加器用 `long long`，因为 200 个十亿量级的数相加会超过 `int`。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "排序后累加末尾 k 个"
    },
    {
      id: "so-kth-distinct",
      title: "去重后第 k 小的数",
      difficulty: "简单",
      fn: "kth_distinct",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 48,
      intro: "给定一个整数数组 `nums` 和整数 `k`，先把重复的值只保留一次，再返回**去重后第 k 小**的值。保证 `1 <= k <= 不同值的个数`。",
      constraints: ["1 <= nums.length <= 200", "1 <= k <= 不同值的个数", "-10^9 <= nums[i] <= 10^9"],
      notes: ["去重后是 1,2,3，第 2 小是 2。", "只有一个值 5，第 1 小是 5。", "去重后只有 2，第 1 小是 2。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const u = r.int(1, Math.min(n, 40));
        const big = i % 5 === 0;
        const reach = Math.max(2 * u + 2, 6);
        const pool = [];
        const used = new Set();
        while (pool.length < u) {
          const x = big ? r.int(-1000000000, 1000000000) : r.int(-reach, reach);
          if (!used.has(x)) { used.add(x); pool.push(x); }
        }
        const v = pool.slice();
        while (v.length < n) v.push(r.pick(pool));
        return [r.shuffle(v), r.int(1, u)];
      },
      edges: [
        [[3, 1, 3, 2, 1], 2],
        [[5], 1],
        [[2, 2, 2], 1],
        [[-3, -1, -3, 2], 3],
        [[9, 9, 8, 8], 2]
      ],
      cpp: `int kth_distinct(vector<int>& nums, int k) {
    // 排序后相同的值会挨在一起，去掉重复值就得到升序的「不同值表」
    vector<int> v = nums;
    sort(v.begin(), v.end());
    vector<int> d;
    for (int x : v) {
        if ((int)d.size() == 0 || d[(int)d.size() - 1] != x) d.push_back(x);
    }
    return d[k - 1];
}`,
      py: `def kth_distinct(nums, k):
    # set 去重后再排序，取第 k 小的值
    return sorted(set(nums))[k - 1]`,
      idea: ["排序之后相等的值一定相邻，顺着扫一遍就能只保留每个值的一份。", "去重表是升序的，取下标 `k-1` 就是去重后第 k 小。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "排序去重后取第 k 个"
    },
    {
      id: "so-merge-median",
      title: "两个有序数组合并后的中位数",
      difficulty: "中等",
      fn: "merge_median",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定两个**已经升序排列**的整数数组 `a` 和 `b`，把它们合并成一个升序数组后，返回合并结果的**下中位数**：若合并后长度为 `L`，返回下标 `(L-1)/2`（向下取整）处的值。保证 `a.length + b.length >= 1`。",
      constraints: ["0 <= a.length, b.length <= 100", "1 <= a.length + b.length <= 200", "a、b 均为非降序", "-10^9 <= 元素值 <= 10^9"],
      notes: ["合并后是 [1,2,3]，长度 3，下标 1 的值是 2。", "合并后是 [1,2,3,4]，长度 4，下标 1 的值是 2。", "空数组和 [5] 合并后是 [5]，下标 0 的值是 5。"],
      gen: function (r, i) {
        let m = r.int(0, 100);
        let n = r.int(0, 100);
        if (m + n === 0) m = 1;
        const big = i % 3 === 0;
        const lo = big ? -1000000000 : -1000;
        const hi = big ? 1000000000 : 1000;
        const a = r.arr(m, lo, hi);
        const b = r.arr(n, lo, hi);
        a.sort(function (x, y) { return x - y; });
        b.sort(function (x, y) { return x - y; });
        return [a, b];
      },
      edges: [
        [[1, 3], [2]],
        [[1, 2], [3, 4]],
        [[], [5]],
        [[-1], []],
        [[1, 1], [1, 1]]
      ],
      cpp: `int merge_median(vector<int>& a, vector<int>& b) {
    // 用双指针把两个有序数组归并到一个新数组里（归并排序的合并步骤）
    int i = 0, j = 0;
    int n = (int)a.size(), m = (int)b.size();
    vector<int> c;
    while (i < n && j < m) {
        if (a[i] <= b[j]) { c.push_back(a[i]); i++; }
        else { c.push_back(b[j]); j++; }
    }
    while (i < n) { c.push_back(a[i]); i++; }
    while (j < m) { c.push_back(b[j]); j++; }
    int L = (int)c.size();
    return c[(L - 1) / 2];
}`,
      py: `def merge_median(a, b):
    # 双指针归并成一个大数组，再取下中位数
    merged = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            merged.append(a[i])
            i += 1
        else:
            merged.append(b[j])
            j += 1
    while i < len(a):
        merged.append(a[i])
        i += 1
    while j < len(b):
        merged.append(b[j])
        j += 1
    return merged[(len(merged) - 1) // 2]`,
      idea: ["两个数组各自有序，所以可以用归并的合并步骤在 O(m+n) 内得到整体有序的结果。", "合并后用长度算出下中位数下标 `(L-1)/2`。"],
      time: "O(m + n)",
      space: "O(m + n)",
      methodName: "双指针归并"
    },
    {
      id: "so-relative-ranks",
      title: "数组元素的相对名次",
      difficulty: "中等",
      fn: "relative_ranks",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定一个整数数组 `nums`，为每个元素求它的**名次**：值越大名次越靠前；值相同的元素名次相同。名次的定义是 `1 + 数组中比它大的不同值的个数`。请按原顺序返回每个元素的名次。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["10 的名次是 2（只有 20 比它大），20 的名次是 1，所以答案是 [2,1,2]。", "三个值的名次依次是 3、2、1。", "全是 5，没有更大的不同值，名次都是 1。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, -5, 5)];
        if (mode === 1) return [r.arr(n, -1000, 1000)];
        if (mode === 2) return [r.arr(n, -1000000000, 1000000000)];
        const v = r.arr(n, -3, 3);
        const one = r.int(-1000, 1000);
        for (let k = 0; k < n; k++) v[k] = one;
        return [v];
      },
      edges: [
        [[10, 20, 10]],
        [[1, 2, 3]],
        [[5, 5, 5]],
        [[-1, 0, -1]],
        [[3, 1, 2]]
      ],
      cpp: `vector<int> relative_ranks(vector<int>& nums) {
    // 把值逐个复制出来排序，得到升序序列（不改变原数组的顺序）
    vector<int> v;
    for (int x : nums) v.push_back(x);
    sort(v.begin(), v.end());
    // 去掉重复值，得到升序的「不同值表」
    vector<int> d;
    for (int x : v) {
        if ((int)d.size() == 0 || d[(int)d.size() - 1] != x) d.push_back(x);
    }
    // 每个元素的名次 = 比它大的不同值个数 + 1
    vector<int> ans;
    for (int x : nums) {
        int cnt = 0;
        for (int y : d) if (y > x) cnt++;
        ans.push_back(cnt + 1);
    }
    return ans;
}`,
      py: `def relative_ranks(nums):
    # 去重排序后，名次 = 比当前值大的不同值个数 + 1
    u = sorted(set(nums))
    ans = []
    for x in nums:
        cnt = 0
        for y in u:
            if y > x:
                cnt += 1
        ans.append(cnt + 1)
    return ans`,
      idea: ["排名只和「比它大的不同值有多少个」有关，与重复次数无关。", "先把不同值排序去重，再对每个元素数一遍比它大的不同值个数；元素规模只有 200，双重循环足够快。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "排序去重后数名次"
    },
    {
      id: "so-sort-by-frequency",
      title: "按出现次数排序",
      difficulty: "中等",
      fn: "sort_by_frequency",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定一个整数数组 `nums`，按**出现次数从多到少**返回数组中出现过的不同值；出现次数相同的值按**数值从小到大**排。每个不同的值只输出一次。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1 和 2 都出现两次，3 出现一次，次数相同的按值升序，所以是 [1,2,3]。", "4 出现三次，1 出现两次，2 出现一次，按次数降序是 [4,1,2]。", "只有一个值 5，输出 [5]。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 3;
        if (mode === 0) return [r.arr(n, -3, 3)];
        if (mode === 1) return [r.arr(n, -50, 50)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[1, 1, 2, 2, 3]],
        [[4, 4, 4, 1, 1, 2]],
        [[5]],
        [[-2, -2, 3, 3, 1]],
        [[9, 8, 9, 8, 9]]
      ],
      cpp: `vector<int> sort_by_frequency(vector<int>& nums) {
    // 第一步：统计每个不同值的出现次数（线性查找，规模只有 200）
    vector<int> vals, freq;
    for (int x : nums) {
        int idx = -1;
        for (int j = 0; j < (int)vals.size(); j++) {
            if (vals[j] == x) { idx = j; break; }
        }
        if (idx < 0) { vals.push_back(x); freq.push_back(1); }
        else freq[idx]++;
    }
    // 第二步：选择排序，按「次数降序、值升序」重排不同值表
    for (int i = 0; i < (int)vals.size(); i++) {
        int best = i;
        for (int j = i + 1; j < (int)vals.size(); j++) {
            if (freq[j] > freq[best] || (freq[j] == freq[best] && vals[j] < vals[best])) best = j;
        }
        int t = vals[i]; vals[i] = vals[best]; vals[best] = t;
        t = freq[i]; freq[i] = freq[best]; freq[best] = t;
    }
    return vals;
}`,
      py: `def sort_by_frequency(nums):
    # 统计不同值及其出现次数
    vals = []
    freq = []
    for x in nums:
        idx = -1
        for j in range(len(vals)):
            if vals[j] == x:
                idx = j
                break
        if idx < 0:
            vals.append(x)
            freq.append(1)
        else:
            freq[idx] += 1
    # 按 (次数降序, 值升序) 排序不同值表
    pairs = sorted(zip(vals, freq), key=lambda p: (-p[1], p[0]))
    return [p[0] for p in pairs]`,
      idea: ["先把「值 -> 出现次数」统计出来。", "再按频率降序、频率相同按值升序的规则排序这个不同值表；返回的就是每个值各一次的结果。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "统计频次后排序不同值"
    },
    {
      id: "so-median-of-array",
      title: "数组的中位数",
      difficulty: "简单",
      fn: "median_of_array",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 48,
      intro: "给定一个非空整数数组 `nums`，返回它的**下中位数**：把数组升序排列后，下标为 `(n-1)/2`（向下取整）的元素。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["排序后是 [1,2,3]，下标 1 的值是 2。", "排序后是 [1,2,3,4]，长度 4，下标 1 的值是 2。", "只有一个元素 7，中位数就是 7。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 3;
        if (mode === 0) return [r.arr(n, -1000, 1000)];
        if (mode === 1) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, -5, 5)];
      },
      edges: [
        [[3, 1, 2]],
        [[4, 2, 1, 3]],
        [[7]],
        [[2, 2]],
        [[-3, -1, -2]]
      ],
      cpp: `int median_of_array(vector<int>& nums) {
    // 排序后直接取下标 (n-1)/2 的元素，它就是下中位数
    vector<int> v = nums;
    sort(v.begin(), v.end());
    int n = (int)v.size();
    return v[(n - 1) / 2];
}`,
      py: `def median_of_array(nums):
    # 排序后取下标 (n-1)//2
    v = sorted(nums)
    return v[(len(v) - 1) // 2]`,
      idea: ["中位数只和大小顺序有关，排序是天然的入口。", "长度为偶数时本题取下中位数，下标统一写成 `(n-1)/2`。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "排序后取下中位数"
    },
    {
      id: "so-sort-by-digit-sum",
      title: "按数位和排序",
      difficulty: "中等",
      fn: "sort_by_digit_sum",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定一个整数数组 `nums`，按每个元素的**数位和**从小到大排序；数位和相同的元素按**数值**从小到大排。数位和指各位数字之和，负数先取绝对值再计算（例如 `-12` 的数位和是 `1+2=3`）。返回排序后的数组。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["数位和分别是 3、1、1；1 和 10 数位和相同，按值升序，所以是 [1,10,12]。", "-12 的数位和是 3，3 的数位和也是 3；数位和相同按值升序，所以是 [-12,3]。", "0 的数位和是 0，只有一个元素时原样返回。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 3;
        if (mode === 0) return [r.arr(n, -1000, 1000)];
        if (mode === 1) return [r.arr(n, 0, 999)];
        return [r.arr(n, -9, 9)];
      },
      edges: [
        [[12, 1, 10]],
        [[-12, 3]],
        [[0]],
        [[]],
        [[19, 91, 28, 82]]
      ],
      cpp: `int miao_digit_sum(int x) {
    // 负数先取绝对值，再逐位累加数字
    if (x < 0) x = -x;
    int s = 0;
    while (x > 0) { s += x % 10; x /= 10; }
    return s;
}

vector<int> sort_by_digit_sum(vector<int>& nums) {
    // 自定义比较：数位和小的在前；数位和相同则数值小的在前
    vector<int> v = nums;
    sort(v.begin(), v.end(), [](int a, int b) {
        int sa = miao_digit_sum(a), sb = miao_digit_sum(b);
        if (sa != sb) return sa < sb;
        return a < b;
    });
    return v;
}`,
      py: `def _miao_digit_sum(x):
    # 负数先取绝对值，再逐位累加
    if x < 0:
        x = -x
    s = 0
    while x > 0:
        s += x % 10
        x //= 10
    return s


def sort_by_digit_sum(nums):
    # 用 (数位和, 数值) 作为排序键，一次满足两条规则
    return sorted(nums, key=lambda x: (_miao_digit_sum(x), x))`,
      idea: ["把「数位和」做成辅助函数，排序键写成 `(数位和, 原值)`。", "键是二元组，天然实现了主关键字 + 次关键字的稳定比较。", "负数取绝对值再算数位和，避免负号干扰。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "自定义排序键"
    },
    {
      id: "so-sort-by-abs",
      title: "按绝对值排序",
      difficulty: "简单",
      fn: "sort_by_abs",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定一个整数数组 `nums`，按元素的**绝对值**从小到大排序；绝对值相同的元素按**数值**从小到大排。返回排序后的数组。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["绝对值分别是 3、1、2，排序后是 [1,2,-3]。", "-1 和 1 绝对值相同，按数值升序是 [-1,1]。", "只有一个 0，原样返回。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 3;
        if (mode === 0) return [r.arr(n, -1000, 1000)];
        if (mode === 1) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, -5, 5)];
      },
      edges: [
        [[-3, 1, 2]],
        [[-1, 1]],
        [[0]],
        [[]],
        [[-10, 5, -3, 3]]
      ],
      cpp: `vector<int> sort_by_abs(vector<int>& nums) {
    // 自定义比较：|a| 小的在前；|a| 相同则 a 小的在前
    vector<int> v = nums;
    sort(v.begin(), v.end(), [](int a, int b) {
        int aa = a < 0 ? -a : a;
        int bb = b < 0 ? -b : b;
        if (aa != bb) return aa < bb;
        return a < b;
    });
    return v;
}`,
      py: `def sort_by_abs(nums):
    # 排序键写成 (绝对值, 原值)
    return sorted(nums, key=lambda x: (abs(x), x))`,
      idea: ["排序键是 `(|x|, x)`：先比绝对值，再比原值。", "C++ 里可以自己算绝对值，避免对极值调用 `abs` 时的类型问题。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "自定义排序键"
    },
    {
      id: "so-sort-by-popcount",
      title: "按二进制中 1 的个数排序",
      difficulty: "中等",
      fn: "sort_by_popcount",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定一个非负整数数组 `nums`，按每个数**二进制表示中 1 的个数**从小到大排序；个数相同的按**数值**从小到大排。返回排序后的数组。",
      constraints: ["0 <= nums.length <= 200", "0 <= nums[i] <= 10^9"],
      notes: ["3=11 有 2 个 1，1 和 2 各有 1 个 1，按值升序是 [1,2,3]。", "0 有 0 个 1，1 有 1 个，7=111 有 3 个，所以是 [0,1,7]。", "8、4、2 都只有 1 个 1，按值升序是 [2,4,8]。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 3;
        if (mode === 0) return [r.arr(n, 0, 15)];
        if (mode === 1) return [r.arr(n, 0, 1000000000)];
        return [r.arr(n, 0, 7)];
      },
      edges: [
        [[3, 1, 2]],
        [[0, 7, 1]],
        [[8, 4, 2]],
        [[]],
        [[1023, 512, 511]]
      ],
      cpp: `int miao_popcount(int x) {
    // 不断取最低位并右移，数出二进制里 1 的个数
    int c = 0;
    while (x > 0) { c += x % 2; x /= 2; }
    return c;
}

vector<int> sort_by_popcount(vector<int>& nums) {
    // 自定义比较：1 的个数少的在前；个数相同则数值小的在前
    vector<int> v = nums;
    sort(v.begin(), v.end(), [](int a, int b) {
        int ca = miao_popcount(a), cb = miao_popcount(b);
        if (ca != cb) return ca < cb;
        return a < b;
    });
    return v;
}`,
      py: `def _miao_popcount(x):
    # 手工数二进制里 1 的个数
    c = 0
    while x > 0:
        c += x % 2
        x //= 2
    return c


def sort_by_popcount(nums):
    # 排序键写成 (1 的个数, 原值)
    return sorted(nums, key=lambda x: (_miao_popcount(x), x))`,
      idea: ["把「二进制 1 的个数」抽成辅助函数，然后按 `(个数, 值)` 排序。", "数 1 的个数时反复取最低位 `x % 2` 再右移 `x /= 2`，最多 30 轮。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "自定义排序键"
    },
    {
      id: "so-max-number",
      title: "拼接成最大的数",
      difficulty: "困难",
      fn: "largest_number",
      params: [["nums", "int[]"]],
      ret: "string",
      cases: 48,
      intro: "给定一个非负整数数组 `nums`，把所有数字重新排列后首尾相接，拼成一个**尽可能大**的整数，以**字符串**形式返回。如果所有数字都是 `0`，返回 `\"0\"`。",
      constraints: ["1 <= nums.length <= 60", "0 <= nums[i] <= 999"],
      points: ["直接按数值大小排序是不对的：例如 `9` 应该排在 `34` 前面，因为在拼接结果里 `9` 的每一位都更值钱。试试比较 `a+b` 与 `b+a` 哪个字典序更大。"],
      notes: ["10 和 2 拼成 210 比 102 大。", "按 9,5,34,3,30 的顺序拼接得 9534330。", "全是 0，只能拼出 0，返回字符串 \"0\"。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, 0, 9)];
        if (mode === 1) return [r.arr(n, 0, 99)];
        if (mode === 2) return [r.arr(n, 0, 999)];
        const v = r.arr(n, 1, 999);
        if (n >= 2) { v[0] = 0; v[1] = 0; }
        return [v];
      },
      edges: [
        [[10, 2]],
        [[3, 30, 34, 5, 9]],
        [[0, 0]],
        [[1]],
        [[0, 1, 0]],
        [[999, 99]]
      ],
      cpp: `string largest_number(vector<int>& nums) {
    // 先转成字符串；比较规则：拼接 a+b 与 b+a，哪个字典序大就说明谁该排前面
    vector<string> v;
    for (int x : nums) v.push_back(to_string(x));
    int n = (int)v.size();
    // 用插入排序把这个自定义比较规则落实下来
    for (int i = 1; i < n; i++) {
        string cur = v[i];
        int j = i - 1;
        while (j >= 0 && v[j] + cur < cur + v[j]) {
            v[j + 1] = v[j];
            j--;
        }
        v[j + 1] = cur;
    }
    string out = "";
    for (int i = 0; i < n; i++) out += v[i];
    // 全是 0 的极端情况，拼接结果是 "000..."，只保留一个 0
    if (out.substr(0, 1) == "0") return "0";
    return out;
}`,
      py: `def largest_number(nums):
    # 自定义比较：a 排在 b 前面当且仅当 a+b 的字典序大于 b+a
    v = [str(x) for x in nums]
    for i in range(1, len(v)):
        cur = v[i]
        j = i - 1
        while j >= 0 and v[j] + cur < cur + v[j]:
            v[j + 1] = v[j]
            j -= 1
        v[j + 1] = cur
    s = "".join(v)
    if s[0] == "0":
        return "0"
    return s`,
      idea: ["判断两个数字块谁在前，不能比数值，要比「拼起来之后的字典序」。", "若 `a + b > b + a`，则 a 应该排在 b 前面；用这个规则对整个字符串数组排序。", "排完顺序后拼接起来即为最大数；若开头是 0，说明所有数都是 0，返回 `\"0\"`。"],
      time: "O(n^2 * L)",
      space: "O(n * L)",
      methodName: "自定义拼接比较",
      challenge: "O(n log n * L)"
    },
    {
      id: "so-sort-strings-by-length",
      title: "字符串按长度排序",
      difficulty: "简单",
      fn: "sort_strings_by_length",
      params: [["strs", "string[]"]],
      ret: "string[]",
      cases: 40,
      intro: "给定一个字符串数组 `strs`，按**长度从小到大**排序；长度相同的字符串按**字典序从小到大**排。返回排序后的数组。",
      constraints: ["1 <= strs.length <= 40", "0 <= strs[i].length <= 10", "strs[i] 只含小写字母"],
      notes: ["长度分别是 2、1、3，排序后是 [\"a\",\"bb\",\"ccc\"]。", "长度分别是 3、2、1，按长度升序是 [\"a\",\"ab\",\"abc\"]。", "两个长度都是 1，字典序 a 在 b 前。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const out = [];
        for (let k = 0; k < n; k++) {
          out.push(r.str(r.int(0, 10), i % 2 === 0 ? "abc" : "abcdefghij"));
        }
        return [out];
      },
      edges: [
        [["bb", "a", "ccc"]],
        [["abc", "ab", "a"]],
        [["b", "a"]],
        [["", "a"]],
        [["zz", "aa", "b"]]
      ],
      cpp: `vector<string> sort_strings_by_length(vector<string>& strs) {
    // 自定义比较：先比长度，长度相同再比字典序
    vector<string> v = strs;
    sort(v.begin(), v.end(), [](const string& a, const string& b) {
        if ((int)a.size() != (int)b.size()) return (int)a.size() < (int)b.size();
        return a < b;
    });
    return v;
}`,
      py: `def sort_strings_by_length(strs):
    # 排序键写成 (长度, 字符串本身)
    return sorted(strs, key=lambda s: (len(s), s))`,
      idea: ["排序键是 `(长度, 字符串)`，长度是主关键字，字典序是次关键字。", "直接调用排序库即可，比较规则用键一次性表达清楚。"],
      time: "O(n log n * L)",
      space: "O(n * L)",
      methodName: "自定义排序键"
    },
    {
      id: "so-sort-strings-desc",
      title: "字符串按字典序降序",
      difficulty: "简单",
      fn: "sort_strings_desc",
      params: [["strs", "string[]"]],
      ret: "string[]",
      cases: 40,
      intro: "给定一个字符串数组 `strs`，按**字典序从大到小**排序并返回。相同字符串之间的先后不影响答案。",
      constraints: ["1 <= strs.length <= 40", "0 <= strs[i].length <= 10", "strs[i] 只含小写字母"],
      notes: ["字典序从大到小是 c、b、a。", "按字典序降序是 ab、aa、a（ab 最大，aa 次之，a 最小）。", "只有一个字符串，原样返回。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const out = [];
        for (let k = 0; k < n; k++) out.push(r.str(r.int(0, 10), "abc"));
        return [out];
      },
      edges: [
        [["b", "a", "c"]],
        [["aa", "a", "ab"]],
        [["z"]],
        [["", ""]],
        [["ba", "ab", "bb"]]
      ],
      cpp: `vector<string> sort_strings_desc(vector<string>& strs) {
    // 直接给字符串排序，再反转比较方向即可（从大到小）
    vector<string> v = strs;
    sort(v.begin(), v.end(), [](const string& a, const string& b) {
        return a > b;
    });
    return v;
}`,
      py: `def sort_strings_desc(strs):
    # 升序排好后整体反转，等价于按字典序降序
    return sorted(strs)[::-1]`,
      idea: ["字典序降序就是把比较方向反过来。", "Python 也可以先升序排序再整体反转，结果一样。"],
      time: "O(n log n * L)",
      space: "O(n * L)",
      methodName: "反向比较排序"
    },
    {
      id: "so-sort-by-frequency-string",
      title: "按字符出现次数重排字符串",
      difficulty: "中等",
      fn: "sort_by_frequency_text",
      params: [["s", "string"]],
      ret: "string",
      cases: 48,
      intro: "给定一个只含小写字母的字符串 `s`，把字符按**出现次数从多到少**重新排列；出现次数相同的字符按**字母表顺序**排列。相同字符放在一起，返回重排后的字符串，长度与原串相同。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      notes: ["e 出现 2 次，t、r 各出现 1 次，t 和 r 按字母序是 r 在前，所以是 \"eert\"。", "a、b 都出现 2 次，按字母序是 a 在前，所以是 \"aabb\"。", "空串返回空串。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 3;
        if (mode === 0) return [r.str(n, "abc")];
        if (mode === 1) return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
        return [r.str(n, "ab")];
      },
      edges: [
        ["tree"],
        ["aabb"],
        [""],
        ["cccaa"],
        ["z"]
      ],
      cpp: `string sort_by_frequency_text(string& s) {
    // 统计 26 个小写字母的出现次数
    string alpha = "abcdefghijklmnopqrstuvwxyz";
    vector<int> cnt(26, 0);
    for (int i = 0; i < (int)s.size(); i++) {
        for (int k = 0; k < 26; k++) {
            if (alpha[k] == s[i]) { cnt[k]++; break; }
        }
    }
    // 反复挑「剩余次数最多、字母最小」的字母，把它剩下的全部接上
    string out = "";
    while ((int)out.size() < (int)s.size()) {
        int best = -1;
        for (int k = 0; k < 26; k++) {
            if (cnt[k] > 0 && (best < 0 || cnt[k] > cnt[best])) best = k;
        }
        for (int t = 0; t < cnt[best]; t++) out = out + alpha[best];
        cnt[best] = 0;
    }
    return out;
}`,
      py: `def sort_by_frequency_text(s):
    # 统计 26 个字母的出现次数
    alpha = "abcdefghijklmnopqrstuvwxyz"
    cnt = [s.count(c) for c in alpha]
    out = []
    # 每轮挑剩余次数最多（相同时字母最小）的字母，把它的所有副本一次接上
    while len(out) < len(s):
        best = -1
        for k in range(26):
            if cnt[k] > 0 and (best < 0 or cnt[k] > cnt[best]):
                best = k
        for _ in range(cnt[best]):
            out.append(alpha[best])
        cnt[best] = 0
    return "".join(out)`,
      idea: ["字母只有 26 个，先统计每种字母的出现次数。", "每一轮选出「剩余次数最多」的字母；次数相同就选字母表里更靠前的，保证相同次数的组内有序。", "把选中的字母放进答案，直到凑满原串长度。"],
      time: "O(n * 26)",
      space: "O(n)",
      methodName: "按频次选择拼接"
    },
    {
      id: "so-sort-intervals",
      title: "区间按左端点排序",
      difficulty: "简单",
      fn: "sort_intervals",
      params: [["intervals", "int[][]"]],
      ret: "int[][]",
      cases: 48,
      intro: "给定若干闭区间，每个区间用 `[l, r]` 表示且满足 `l <= r`。请按**左端点从小到大**排序；左端点相同的区间按**右端点从小到大**排序。返回排序后的区间数组。",
      constraints: ["1 <= intervals.length <= 40", "-100 <= l <= r <= 100"],
      notes: ["三个区间的左端点是 3、1、2，排序后是 [[1,2],[2,6],[3,5]]。", "左端点都是 1，按右端点升序，所以是 [[1,2],[1,4]]。", "只有一个区间，原样返回。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const out = [];
        for (let k = 0; k < n; k++) {
          const l = r.int(-100, 100);
          const rr = r.int(l, 100);
          out.push([l, rr]);
        }
        return [out];
      },
      edges: [
        [[[3, 5], [1, 2], [2, 6]]],
        [[[1, 4], [1, 2]]],
        [[[5, 6]]],
        [[[-5, -3], [-4, 0]]],
        [[[0, 0], [-1, 1]]]
      ],
      cpp: `vector<vector<int>> sort_intervals(vector<vector<int>>& intervals) {
    // 自定义比较：左端点小的在前；左端点相同则右端点小的在前
    vector<vector<int>> v = intervals;
    sort(v.begin(), v.end(), [](const vector<int>& a, const vector<int>& b) {
        if (a[0] != b[0]) return a[0] < b[0];
        return a[1] < b[1];
    });
    return v;
}`,
      py: `def sort_intervals(intervals):
    # 排序键写成 (左端点, 右端点)
    return sorted(intervals, key=lambda p: (p[0], p[1]))`,
      idea: ["区间排序的关键字就是左端点，左端点相同时再看右端点。", "把二元组 `(l, r)` 当作排序键即可。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "按二元组排序"
    },
    {
      id: "so-merge-intervals",
      title: "合并重叠区间",
      difficulty: "中等",
      fn: "merge_intervals",
      params: [["intervals", "int[][]"]],
      ret: "int[][]",
      cases: 40,
      intro: "给定若干闭区间 `[l, r]`（`l <= r`），合并所有**重叠或相邻**的区间：若两个区间满足 `下一个的左端点 <= 当前合并段的右端点`，它们就连成一段。返回合并后按左端点升序排列的区间数组。",
      constraints: ["1 <= intervals.length <= 40", "-100 <= l <= r <= 100"],
      notes: ["前三个区间连成 [1,6]，后面的互不重叠，结果是 [[1,6],[8,10],[15,18]]。", "[1,4] 与 [4,5] 在端点 4 处相接，合并成 [1,5]。", "只有一个区间，原样返回。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const out = [];
        for (let k = 0; k < n; k++) {
          const l = r.int(-100, 100);
          const rr = r.int(l, Math.min(100, l + 20));
          out.push([l, rr]);
        }
        return [out];
      },
      edges: [
        [[[1, 3], [2, 6], [8, 10], [15, 18]]],
        [[[1, 4], [4, 5]]],
        [[[1, 2]]],
        [[[5, 5], [1, 1], [2, 3]]],
        [[[-5, -2], [-3, 0], [4, 4]]]
      ],
      cpp: `vector<vector<int>> merge_intervals(vector<vector<int>>& intervals) {
    // 先按左端点排序，这样能合并的区间在数组里一定挨在一起
    vector<vector<int>> v = intervals;
    sort(v.begin(), v.end(), [](const vector<int>& a, const vector<int>& b) {
        if (a[0] != b[0]) return a[0] < b[0];
        return a[1] < b[1];
    });
    vector<vector<int>> out;
    for (int i = 0; i < (int)v.size(); i++) {
        if ((int)out.size() > 0 && v[i][0] <= out[(int)out.size() - 1][1]) {
            // 与当前段重叠或相接：只可能把右端点向右扩
            if (v[i][1] > out[(int)out.size() - 1][1]) out[(int)out.size() - 1][1] = v[i][1];
        } else {
            vector<int> t;
            t.push_back(v[i][0]);
            t.push_back(v[i][1]);
            out.push_back(t);
        }
    }
    return out;
}`,
      py: `def merge_intervals(intervals):
    # 按左端点排序后，重叠区间一定相邻
    v = sorted(intervals, key=lambda p: (p[0], p[1]))
    out = []
    for p in v:
        if out and p[0] <= out[-1][1]:
            # 重叠或相接，扩展当前段的右端点
            if p[1] > out[-1][1]:
                out[-1][1] = p[1]
        else:
            out.append([p[0], p[1]])
    return out`,
      idea: ["先把区间按左端点排好序，这是能顺序合并的前提。", "从左到右扫：若当前区间左端点不超过上一段的右端点，就并入上一段并更新右端点为两者较大值；否则开启新的一段。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "排序后线性合并"
    },
    {
      id: "so-two-sum-exists",
      title: "判断两数之和是否存在",
      difficulty: "中等",
      fn: "two_sum_exists",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "bool",
      cases: 48,
      intro: "给定一个整数数组 `nums` 和整数 `target`，判断是否存在**两个不同下标** `i != j`，使得 `nums[i] + nums[j] == target`。存在返回 `true`，否则返回 `false`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9", "-2*10^9 <= target <= 2*10^9"],
      notes: ["2 + 3 = 5，存在。", "1 + 2 = 3，凑不出 4，不存在。", "两个下标上的值都是 0，和为 0，存在。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const big = i % 3 === 0;
        const lo = big ? -1000000000 : -1000;
        const hi = big ? 1000000000 : 1000;
        const v = r.arr(n, lo, hi);
        if (i % 2 === 0 && n >= 2) {
          const p = r.int(0, n - 1);
          let q = r.int(0, n - 1);
          if (q === p) q = (p + 1) % n;
          return [v, v[p] + v[q]];
        }
        return [v, r.int(-1000, 1000)];
      },
      edges: [
        [[1, 2, 3], 5],
        [[1, 2], 4],
        [[0, 0], 0],
        [[], 0],
        [[5], 5],
        [[-3, 4, 8], 5]
      ],
      cpp: `bool two_sum_exists(vector<int>& nums, int target) {
    // 先排序；用左右双指针向中间夹：
    // 和太小就左指针右移，和太大就右指针左移
    vector<int> v = nums;
    sort(v.begin(), v.end());
    int i = 0, j = (int)v.size() - 1;
    while (i < j) {
        int sum = v[i] + v[j];
        if (sum == target) return true;
        if (sum < target) i++;
        else j--;
    }
    return false;
}`,
      py: `def two_sum_exists(nums, target):
    # 排序后左右双指针夹逼
    v = sorted(nums)
    i = 0
    j = len(v) - 1
    while i < j:
        s = v[i] + v[j]
        if s == target:
            return True
        if s < target:
            i += 1
        else:
            j -= 1
    return False`,
      idea: ["排序后，最小值在左、最大值在右。", "两端的和偏小，只能把左指针右移换取更大和；偏大则把右指针左移。这样每步排除一个元素，O(n) 扫完。", "排序贡献 O(n log n)，双指针部分 O(n)。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "排序加双指针",
      challenge: "O(n^2)"
    },
    {
      id: "so-count-inversions",
      title: "逆序对总数",
      difficulty: "中等",
      fn: "count_inversions",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 48,
      intro: "给定一个整数数组 `nums`，统计**逆序对**的个数：满足 `i < j` 且 `nums[i] > nums[j]` 的下标对 `(i, j)` 有多少个。数组长度最多 60，直接用双重循环计数即可。",
      constraints: ["0 <= nums.length <= 60", "-1000 <= nums[i] <= 1000"],
      notes: ["(2,1) 这一对满足左边大于右边，共 1 个。", "3>2、3>1、2>1，共 3 个。", "数组已经升序，没有任何逆序对，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, -1000, 1000)];
        if (mode === 1) return [r.arr(n, -10, 10)];
        if (mode === 2) {
          const v = r.arr(n, -1000, 1000);
          v.sort(function (x, y) { return x - y; });
          return [v];
        }
        const v = r.arr(n, -1000, 1000);
        v.sort(function (x, y) { return y - x; });
        return [v];
      },
      edges: [
        [[2, 1]],
        [[3, 2, 1]],
        [[1, 2, 3]],
        [[2, 2, 1]],
        [[]]
      ],
      cpp: `int count_inversions(vector<int>& nums) {
    // 规模只有 60，直接枚举所有 i < j，数出 nums[i] > nums[j] 的对数
    int n = (int)nums.size();
    int cnt = 0;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] > nums[j]) cnt++;
        }
    }
    return cnt;
}`,
      py: `def count_inversions(nums):
    # 双重循环枚举所有 i < j 的数对
    n = len(nums)
    cnt = 0
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] > nums[j]:
                cnt += 1
    return cnt`,
      idea: ["逆序对就是左边比右边大的下标对。", "本题规模只有 60，双重循环枚举所有 `i < j` 即可，最多约 1800 次比较。", "更大的规模需要用归并排序在合并时计数，那是另一个量级的题。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "双重循环枚举"
    },
    {
      id: "so-max-gap",
      title: "排序后最大相邻差",
      difficulty: "简单",
      fn: "max_gap",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 48,
      intro: "给定一个长度至少为 2 的整数数组 `nums`，把它升序排列后，求**相邻两个元素的差**的最大值。",
      constraints: ["2 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["排序后是 [1,3,5]，相邻差是 2 和 2，最大是 2。", "排序后是 [1,10]，差是 9，最大是 9。", "三个 1 排序后相邻差都是 0，最大是 0。"],
      gen: function (r, i) {
        const n = r.int(2, 200);
        const mode = i % 3;
        if (mode === 0) return [r.arr(n, -1000, 1000)];
        if (mode === 1) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, 0, 5)];
      },
      edges: [
        [[3, 1, 5]],
        [[10, 1]],
        [[1, 1, 1]],
        [[-1000000000, 1000000000]],
        [[5, 3, 9, 1]]
      ],
      cpp: `int max_gap(vector<int>& nums) {
    // 排序后，最大间距一定出现在相邻元素之间（逐个检查即可）
    vector<int> v = nums;
    sort(v.begin(), v.end());
    int best = 0;
    for (int i = 1; i < (int)v.size(); i++) {
        int d = v[i] - v[i - 1];
        if (d > best) best = d;
    }
    return best;
}`,
      py: `def max_gap(nums):
    # 排序后逐对比较相邻差值，保留最大值
    v = sorted(nums)
    best = 0
    for i in range(1, len(v)):
        d = v[i] - v[i - 1]
        if d > best:
            best = d
    return best`,
      idea: ["把数组升序排好后，任意两个元素的距离越大，它们之间必然夹着若干相邻元素。", "所以最大间距一定出现在某两个相邻元素之间，扫一遍即可。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "排序后扫相邻差"
    },
    {
      id: "so-min-gap",
      title: "排序后最小相邻差",
      difficulty: "简单",
      fn: "min_gap",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 48,
      intro: "给定一个长度至少为 2 的整数数组 `nums`，把它升序排列后，求**相邻两个元素的差**的最小值（也就是任意两个不同下标元素之差绝对值的最小值）。",
      constraints: ["2 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["排序后是 [1,3,5]，相邻差是 2 和 2，最小是 2。", "排序后是 [1,10]，差是 9，最小是 9。", "有两个 2，排序后相邻差出现 0，最小是 0。"],
      gen: function (r, i) {
        const n = r.int(2, 200);
        const mode = i % 3;
        if (mode === 0) return [r.arr(n, -1000, 1000)];
        if (mode === 1) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, 0, 5)];
      },
      edges: [
        [[3, 1, 5]],
        [[10, 1]],
        [[1, 2, 2]],
        [[5, 5]],
        [[-1000000000, 1000000000]]
      ],
      cpp: `int min_gap(vector<int>& nums) {
    // 最小差一定出现在排序后相邻的两个元素之间
    vector<int> v = nums;
    sort(v.begin(), v.end());
    int best = v[1] - v[0];
    for (int i = 2; i < (int)v.size(); i++) {
        int d = v[i] - v[i - 1];
        if (d < best) best = d;
    }
    return best;
}`,
      py: `def min_gap(nums):
    # 排序后相邻差的最小值就是答案
    v = sorted(nums)
    best = v[1] - v[0]
    for i in range(2, len(v)):
        d = v[i] - v[i - 1]
        if d < best:
            best = d
    return best`,
      idea: ["让两个元素尽量靠近，它们排序后一定是相邻的。", "因此最小间距 = 排序后相邻差的最小值，扫描一遍即可。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "排序后扫相邻差"
    },
    {
      id: "so-merge-sorted-arrays",
      title: "合并有序数组（归并排序应用）",
      difficulty: "简单",
      fn: "merge_sorted_arrays",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int[]",
      cases: 40,
      intro: "给定两个**已经升序排列**的整数数组 `a` 和 `b`，把它们合并成一个升序数组并返回，重复元素全部保留。",
      constraints: ["0 <= a.length, b.length <= 100", "-10^9 <= 元素值 <= 10^9"],
      notes: ["两个指针交替取小的，得到 [1,2,3,4,5,6]。", "第一个数组为空，结果就是第二个数组。", "两个数组都有 1，重复保留，结果有 3 个 1。"],
      gen: function (r, i) {
        const m = r.int(0, 100);
        const n = r.int(0, 100);
        const big = i % 3 === 0;
        const lo = big ? -1000000000 : -1000;
        const hi = big ? 1000000000 : 1000;
        const a = r.arr(m, lo, hi);
        const b = r.arr(n, lo, hi);
        a.sort(function (x, y) { return x - y; });
        b.sort(function (x, y) { return x - y; });
        return [a, b];
      },
      edges: [
        [[1, 3, 5], [2, 4, 6]],
        [[], [1, 2]],
        [[1, 1], [1]],
        [[], []],
        [[-5], [5]]
      ],
      cpp: `vector<int> merge_sorted_arrays(vector<int>& a, vector<int>& b) {
    // 双指针：每次把两个数组当前更小的那个放进结果
    vector<int> out;
    int i = 0, j = 0;
    while (i < (int)a.size() && j < (int)b.size()) {
        if (a[i] <= b[j]) { out.push_back(a[i]); i++; }
        else { out.push_back(b[j]); j++; }
    }
    while (i < (int)a.size()) { out.push_back(a[i]); i++; }
    while (j < (int)b.size()) { out.push_back(b[j]); j++; }
    return out;
}`,
      py: `def merge_sorted_arrays(a, b):
    # 双指针归并，剩余部分整段接上
    out = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    while i < len(a):
        out.append(a[i])
        i += 1
    while j < len(b):
        out.append(b[j])
        j += 1
    return out`,
      idea: ["两个数组都有序，所以只需比较各自「还没取的头元素」，谁小先取谁。", "一方取完后，把另一方剩下的元素整段接上即可。"],
      time: "O(m + n)",
      space: "O(m + n)",
      methodName: "双指针归并"
    },
    {
      id: "so-merge-sorted-matrix",
      title: "合并多个有序数组",
      difficulty: "中等",
      fn: "merge_sorted_rows",
      params: [["rows", "int[][]"]],
      ret: "int[]",
      cases: 40,
      intro: "给定若干行，每一行都是一个**升序数组**（行内有序，行与行之间没有关系）。请把所有行合并成一个升序数组并返回。行数最多 12，每行长度最多 12，总元素不超过 144。",
      constraints: ["1 <= rows.length <= 12", "0 <= 每行长度 <= 12", "每行内部非降序", "-1000 <= 元素值 <= 1000"],
      notes: ["两行 [1,4] 与 [2,3] 合并后是 [1,2,3,4]。", "第一行为空，结果就是第二行 [5]。", "三行合并后得到 [1,2,3,4,5]。"],
      gen: function (r, i) {
        const k = r.int(1, 12);
        const rows = [];
        for (let j = 0; j < k; j++) {
          const c = r.int(0, 12);
          const row = r.arr(c, i % 3 === 0 ? -1000 : -20, i % 3 === 0 ? 1000 : 20);
          row.sort(function (x, y) { return x - y; });
          rows.push(row);
        }
        return [rows];
      },
      edges: [
        [[[1, 4], [2, 3]]],
        [[[], [5]]],
        [[[1, 5], [2, 3], [4]]],
        [[[7]]],
        [[[], []]]
      ],
      cpp: `vector<int> merge_sorted_rows(vector<vector<int>>& rows) {
    // k 路归并：每行维护一个「读到哪了」的指针，
    // 每轮从所有行还没取的头元素里挑最小的一个放进答案
    int k = (int)rows.size();
    vector<int> pos(k, 0);
    int total = 0;
    for (int j = 0; j < k; j++) total += (int)rows[j].size();
    vector<int> out;
    while ((int)out.size() < total) {
        int best = -1;
        for (int j = 0; j < k; j++) {
            if (pos[j] < (int)rows[j].size()) {
                if (best < 0 || rows[j][pos[j]] < rows[best][pos[best]]) best = j;
            }
        }
        out.push_back(rows[best][pos[best]]);
        pos[best]++;
    }
    return out;
}`,
      py: `def merge_sorted_rows(rows):
    # k 路归并：每行一个读指针，每轮取所有行头元素里的最小值
    k = len(rows)
    pos = [0] * k
    total = 0
    for row in rows:
        total += len(row)
    out = []
    while len(out) < total:
        best = -1
        for j in range(k):
            if pos[j] < len(rows[j]):
                if best < 0 or rows[j][pos[j]] < rows[best][pos[best]]:
                    best = j
        out.append(rows[best][pos[best]])
        pos[best] += 1
    return out`,
      idea: ["每行已经有序，可以把它看成一个「待取序列」。", "维护每行的读取下标，每轮在所有未读完的行里挑当前头元素最小的那个取走。", "总元素不超过 144、行数不超过 12，每轮扫描所有行也完全够快。"],
      time: "O(N * k)",
      space: "O(N + k)",
      methodName: "k 路归并"
    },
    {
      id: "so-longest-consecutive",
      title: "最长连续整数段",
      difficulty: "中等",
      fn: "longest_consecutive",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 48,
      intro: "给定一个整数数组 `nums`，求其中**最长的一段连续整数**包含多少个不同的值：也就是把重复值去掉、升序排列后，找最长的一段满足相邻元素恰好相差 1。空数组返回 0。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["排序去重后是 [1,2,3,4,100,200]，最长连续段是 1~4，长度 4。", "去重后是 [1,2]，长度 2。", "空数组没有任何元素，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 3;
        if (mode === 0) return [r.arr(n, -10, 10)];
        if (mode === 1) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, 0, 30)];
      },
      edges: [
        [[100, 4, 200, 1, 3, 2]],
        [[1, 1, 2]],
        [[]],
        [[5, 6, 7, 8]],
        [[9, 1]]
      ],
      cpp: `int longest_consecutive(vector<int>& nums) {
    // 排序后去重，再从左往右扫：相邻值差 1 就延长当前段，否则重开一段
    vector<int> v = nums;
    sort(v.begin(), v.end());
    vector<int> u;
    for (int x : v) {
        if ((int)u.size() == 0 || u[(int)u.size() - 1] != x) u.push_back(x);
    }
    int best = 0, run = 0;
    for (int i = 0; i < (int)u.size(); i++) {
        if (i > 0 && u[i] == u[i - 1] + 1) run++;
        else run = 1;
        if (run > best) best = run;
    }
    return best;
}`,
      py: `def longest_consecutive(nums):
    # 排序去重后，逐个数连续段长度
    u = sorted(set(nums))
    best = 0
    run = 0
    for i in range(len(u)):
        if i > 0 and u[i] == u[i - 1] + 1:
            run += 1
        else:
            run = 1
        if run > best:
            best = run
    return best`,
      idea: ["连续整数在升序序列里就是「相邻差恰为 1」。", "先去重，避免重复值把连续段判断弄乱。", "然后线性扫一遍，维护当前连续段长度和历史最大值。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "排序去重后扫描"
    },
    {
      id: "so-subarray-sum-kth",
      title: "子数组和中的第 k 小",
      difficulty: "困难",
      fn: "subarray_sum_kth",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 48,
      intro: "给定一个整数数组 `nums` 和整数 `k`，考虑所有**非空连续子数组**的和（共 `n*(n+1)/2` 个），返回其中**第 k 小**的那个和。保证 `1 <= k <= n*(n+1)/2`。数组长度最多 60。",
      constraints: ["1 <= nums.length <= 60", "1 <= k <= n*(n+1)/2", "-1000 <= nums[i] <= 1000"],
      notes: ["子数组和是 [1]、[1]、[1,1]=2，排序后是 [1,1,2]，第 1 小是 1。", "子数组和是 [1]、[1,-1]=0、[-1]，排序后是 [-1,0,1]，第 3 小是 1。", "只有一个子数组 [5]，第 1 小是 5。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const total = n * (n + 1) / 2;
        const k = r.int(1, total);
        return [r.arr(n, i % 2 === 0 ? -1000 : -10, i % 2 === 0 ? 1000 : 10), k];
      },
      edges: [
        [[1, 1], 1],
        [[1, -1], 3],
        [[5], 1],
        [[2, 3], 2],
        [[-1, -2, -3], 1]
      ],
      cpp: `long long subarray_sum_kth(vector<int>& nums, int k) {
    // 规模只有 60：把所有非空连续子数组的和都算出来，排序后取第 k 小
    vector<long long> sums;
    int n = (int)nums.size();
    for (int i = 0; i < n; i++) {
        long long cur = 0;
        for (int j = i; j < n; j++) {
            cur += nums[j];
            sums.push_back(cur);
        }
    }
    sort(sums.begin(), sums.end());
    return sums[k - 1];
}`,
      py: `def subarray_sum_kth(nums, k):
    # 枚举所有非空连续子数组并累加和，排序后取第 k 小
    sums = []
    n = len(nums)
    for i in range(n):
        cur = 0
        for j in range(i, n):
            cur += nums[j]
            sums.append(cur)
    sums.sort()
    return sums[k - 1]`,
      idea: ["子数组由左右端点唯一确定，规模只有 60 时总数不超过 1830 个。", "以每个左端点出发向右累加，边累加边记录，就能不重不漏地得到所有子数组和。", "把这些和排序，第 k 个就是答案。"],
      time: "O(n^2 log n)",
      space: "O(n^2)",
      methodName: "枚举子数组和后排序"
    }
  ]
};
