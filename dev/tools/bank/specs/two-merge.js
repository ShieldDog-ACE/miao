/* 喵站 · 题库 spec · 双指针之「合并」（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件围绕两条有序序列的归并展开：
 * 合并去重 / 并集 / 交集 / 对称差 / 多重集差、利用尾部空位合并、归并时统计跨段逆序对、
 * 合并后中位数 / 最长连续段 / 第 k 个不同值 / 区间计数，以及 k 路归并的各种变形
 * （多数组并集、公共元素、按轮次交替、第 k 小、取出来源序列、众数出现次数）等。
 * 每题任务、输入形状与返回值都不同，与已有 spec 的题目也不重复。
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
    /* ---------------- 1. 合并两个有序数组并去重 ---------------- */
    {
      id: "tm-merge-dedupe",
      title: "合并两个有序数组并去重",
      difficulty: "简单",
      fn: "merge_dedupe",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定两个**非递减**整数数组 `a` 和 `b`，先把它们合并成一个非递减数组，再去掉重复的值（每个值只保留一个），返回结果。空数组合并后仍是空数组。",
      constraints: ["0 <= a.length, b.length <= 40", "a、b 均已按非递减顺序排列", "-1000 <= a[i], b[i] <= 1000"],
      points: ["归并时每放一个元素就检查它是否和答案最后一个相同，相同就跳过，一次扫描同时完成合并和去重。"],
      notes: ["合并后是 [1, 2, 2, 2, 3]，去重得到 [1, 2, 3]。", "两个数组都为空，返回空数组。", "合并后是 [1, 2, 3, 3]，去重得到 [1, 2, 3]。"],
      gen: function (r, i) {
        const n1 = r.int(0, 35), n2 = r.int(0, 35);
        if (i % 3 === 0) return [sortedArr(r, n1, -3, 3), sortedArr(r, n2, -3, 3)];
        if (i % 3 === 1) return [sortedArr(r, n1, -1000, 1000), sortedArr(r, n2, -1000, 1000)];
        return [sortedArr(r, n1, 0, 5), sortedArr(r, n2, 0, 5)];
      },
      edges: [
        [[1, 2, 2], [2, 3]],
        [[], []],
        [[1, 3], [2, 3]],
        [[-5, -1], [-1, 0]],
        [[1, 1], [1, 1]]
      ],
      cpp: `vector<int> merge_dedupe(vector<int>& a, vector<int>& b) {
    // 归并双指针：放元素前先和答案最后一个比，相同就跳过
    vector<int> ans;
    int i = 0, j = 0;
    while (i < (int)a.size() || j < (int)b.size()) {
        int v;
        if (j >= (int)b.size() || (i < (int)a.size() && a[i] <= b[j])) { v = a[i]; i++; }
        else { v = b[j]; j++; }
        if (ans.empty() || ans.back() != v) ans.push_back(v);
    }
    return ans;
}`,
      py: `def merge_dedupe(a, b):
    # 归并双指针：放元素前先和答案最后一个比，相同就跳过
    ans = []
    i = 0
    j = 0
    while i < len(a) or j < len(b):
        if j >= len(b) or (i < len(a) and a[i] <= b[j]):
            v = a[i]
            i += 1
        else:
            v = b[j]
            j += 1
        if not ans or ans[-1] != v:
            ans.append(v)
    return ans`,
      idea: ["两个指针分别指向两个有序数组的开头，每次选出较小的那个元素。", "在把元素追加到答案之前先检查它是否等于答案的最后一个元素：相等说明重复，跳过即可。", "这样一次归并就同时完成了合并与去重。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "归并去重"
    },

    /* ---------------- 2. 合并后中间两个数之和 ---------------- */
    {
      id: "tm-merge-middle-two-sum",
      title: "合并后中间两个数之和",
      difficulty: "中等",
      fn: "merge_middle_two_sum",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定两个**非递减**整数数组 `a`、`b`，把它们合并成一个非递减数组，设合并后长度为 `L`（保证 `L >= 1`）。若 `L` 是奇数，返回中间那个数的**两倍**；若 `L` 是偶数，返回中间两个数之和。",
      constraints: ["0 <= a.length, b.length <= 40", "1 <= a.length + b.length <= 80", "a、b 均已按非递减顺序排列", "-1000 <= a[i], b[i] <= 1000"],
      points: ["先归并出完整数组，再按下标取中间位置；奇数长度把中间数算两次，正好和「中间两个数」的写法统一。"],
      notes: ["合并后是 [1, 2, 3]，长度 3，中间那个 2 算两次，答案是 4。", "合并后是 [1, 2, 3, 4]，中间两个是 2、3，和是 5。", "只有一个 5，中间那个 5 算两次，答案是 10。"],
      gen: function (r, i) {
        let n1 = r.int(0, 35), n2 = r.int(0, 35);
        if (n1 + n2 === 0) n1 = 1;
        if (i % 3 === 0) return [sortedArr(r, n1, -3, 3), sortedArr(r, n2, -3, 3)];
        return [sortedArr(r, n1, -1000, 1000), sortedArr(r, n2, -1000, 1000)];
      },
      edges: [
        [[1, 3], [2]],
        [[1, 2], [3, 4]],
        [[], [5]],
        [[1, 1], [1, 1]],
        [[-1], []]
      ],
      cpp: `int merge_middle_two_sum(vector<int>& a, vector<int>& b) {
    // 先归并出完整数组，再按下标取中间位置
    vector<int> c;
    int i = 0, j = 0;
    while (i < (int)a.size() && j < (int)b.size()) {
        if (a[i] <= b[j]) { c.push_back(a[i]); i++; }
        else { c.push_back(b[j]); j++; }
    }
    while (i < (int)a.size()) { c.push_back(a[i]); i++; }
    while (j < (int)b.size()) { c.push_back(b[j]); j++; }
    int L = (int)c.size();
    if (L % 2 == 1) return c[L / 2] * 2;
    return c[L / 2 - 1] + c[L / 2];
}`,
      py: `def merge_middle_two_sum(a, b):
    # 先归并出完整数组，再按下标取中间位置
    c = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            c.append(a[i])
            i += 1
        else:
            c.append(b[j])
            j += 1
    while i < len(a):
        c.append(a[i])
        i += 1
    while j < len(b):
        c.append(b[j])
        j += 1
    L = len(c)
    if L % 2 == 1:
        return c[L // 2] * 2
    return c[L // 2 - 1] + c[L // 2]`,
      idea: ["先用双指针把两个有序数组归并成一个数组。", "设合并后长度为 `L`：奇数时中间只有一个数，返回它的两倍；偶数时返回下标 `L/2 - 1` 与 `L/2` 两个数之和。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "归并取中"
    },

    /* ---------------- 3. 两个有序数组的多重集交集 ---------------- */
    {
      id: "tm-merge-multiset-intersect",
      title: "两个有序数组的多重集交集",
      difficulty: "简单",
      fn: "multiset_intersect",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定两个**非递减**整数数组 `a` 和 `b`，返回它们的多重集交集：同一个值在结果里出现的次数等于它在两个数组中**出现次数的较小者**，结果仍按非递减顺序排列。",
      constraints: ["0 <= a.length, b.length <= 40", "a、b 均已按非递减顺序排列", "-1000 <= a[i], b[i] <= 1000"],
      points: ["双指针同步前进：谁小谁往前走；相等就把这个值收进答案，两个指针同时前进一步。"],
      notes: ["2 在左边出现两次、右边出现两次，保留两个 2，得到 [2, 2]。", "a 为空，交集为空。", "没有共同值，返回空数组。"],
      gen: function (r, i) {
        const n1 = r.int(0, 35), n2 = r.int(0, 35);
        if (i % 3 === 0) return [sortedArr(r, n1, -3, 3), sortedArr(r, n2, -3, 3)];
        if (i % 3 === 1) return [sortedArr(r, n1, -1000, 1000), sortedArr(r, n2, -1000, 1000)];
        return [sortedArr(r, n1, 0, 4), sortedArr(r, n2, 0, 4)];
      },
      edges: [
        [[1, 2, 2, 3], [2, 2, 4]],
        [[], [1]],
        [[1, 2], [3, 4]],
        [[1, 1], [1]],
        [[-1, 0, 0], [-1, -1, 0]]
      ],
      cpp: `vector<int> multiset_intersect(vector<int>& a, vector<int>& b) {
    // 双指针同步前进：相等就收集一个，两个指针同时后移
    vector<int> ans;
    int i = 0, j = 0;
    while (i < (int)a.size() && j < (int)b.size()) {
        if (a[i] < b[j]) i++;
        else if (a[i] > b[j]) j++;
        else {
            ans.push_back(a[i]);
            i++;
            j++;
        }
    }
    return ans;
}`,
      py: `def multiset_intersect(a, b):
    # 双指针同步前进：相等就收集一个，两个指针同时后移
    ans = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] < b[j]:
            i += 1
        elif a[i] > b[j]:
            j += 1
        else:
            ans.append(a[i])
            i += 1
            j += 1
    return ans`,
      idea: ["因为两个数组都有序，可以用两个指针同时扫描。", "指针处的值谁小，那个值就不可能再和对方后面的值相等，直接前移。", "相等时收集这个值，并让两个指针都前进一步；这样每个值收集的次数正好是两边次数的较小者。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "双指针"
    },

    /* ---------------- 4. 两个有序数组的并集 ---------------- */
    {
      id: "tm-merge-sorted-union",
      title: "两个有序数组的并集",
      difficulty: "简单",
      fn: "sorted_union",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定两个**非递减**整数数组 `a` 和 `b`，返回它们的并集：两个数组中出现过的所有值，每个值只输出一次，结果按非递减顺序排列。",
      constraints: ["0 <= a.length, b.length <= 40", "a、b 均已按非递减顺序排列", "-1000 <= a[i], b[i] <= 1000"],
      points: ["归并双指针：每次取较小的元素，但只有和答案最后一个不同时才写进去。"],
      notes: ["合并后是 [1, 2, 3, 3]，去重并集是 [1, 2, 3]。", "两个数组都为空，并集为空。", "两边都有 1，只输出一次，得到 [1]。"],
      gen: function (r, i) {
        const n1 = r.int(0, 35), n2 = r.int(0, 35);
        if (i % 3 === 0) return [sortedArr(r, n1, -3, 3), sortedArr(r, n2, -3, 3)];
        if (i % 3 === 1) return [sortedArr(r, n1, -1000, 1000), sortedArr(r, n2, -1000, 1000)];
        return [sortedArr(r, n1, 0, 6), sortedArr(r, n2, 0, 6)];
      },
      edges: [
        [[1, 3], [2, 3]],
        [[], []],
        [[1, 1], [1]],
        [[-2], [2]],
        [[5], [1, 3]]
      ],
      cpp: `vector<int> sorted_union(vector<int>& a, vector<int>& b) {
    // 归并双指针：取较小元素，和答案最后一个不同才写入
    vector<int> ans;
    int i = 0, j = 0;
    while (i < (int)a.size() || j < (int)b.size()) {
        int v;
        if (j >= (int)b.size() || (i < (int)a.size() && a[i] <= b[j])) { v = a[i]; i++; }
        else { v = b[j]; j++; }
        if (ans.empty() || ans.back() != v) ans.push_back(v);
    }
    return ans;
}`,
      py: `def sorted_union(a, b):
    # 归并双指针：取较小元素，和答案最后一个不同才写入
    ans = []
    i = 0
    j = 0
    while i < len(a) or j < len(b):
        if j >= len(b) or (i < len(a) and a[i] <= b[j]):
            v = a[i]
            i += 1
        else:
            v = b[j]
            j += 1
        if not ans or ans[-1] != v:
            ans.append(v)
    return ans`,
      idea: ["把两个数组看成待归并的序列，用两个指针依次取出较小元素。", "因为两边都有序，重复的值归并时一定相邻，所以只要和答案最后一个比较就能去重。", "注意一个数组走完后要把另一个剩下的部分继续按同样规则接上。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "归并去重"
    },

    /* ---------------- 5. 两个有序数组的对称差 ---------------- */
    {
      id: "tm-merge-sym-diff",
      title: "两个有序数组的对称差",
      difficulty: "中等",
      fn: "sym_diff_sorted",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定两个**非递减**整数数组 `a`、`b`，返回它们的对称差：只保留**仅在一个数组中存在**的值（同一个数组里重复出现也只算存在），结果去重并按非递减顺序排列。",
      constraints: ["0 <= a.length, b.length <= 40", "a、b 均已按非递减顺序排列", "-1000 <= a[i], b[i] <= 1000"],
      points: ["先把两个数组各自去重，再双指针归并：只在一侧出现的值写入答案，两侧都有的直接跳过。"],
      notes: ["共同的 2、3 被排除，只剩 [1, 4]。", "两个数组都为空，结果为空。", "1 在两个数组里都存在，所以被排除，返回空数组。"],
      gen: function (r, i) {
        const n1 = r.int(0, 30), n2 = r.int(0, 30);
        if (i % 3 === 0) return [sortedArr(r, n1, -3, 3), sortedArr(r, n2, -3, 3)];
        if (i % 3 === 1) return [sortedArr(r, n1, -1000, 1000), sortedArr(r, n2, -1000, 1000)];
        return [sortedArr(r, n1, 0, 4), sortedArr(r, n2, 0, 4)];
      },
      edges: [
        [[1, 2, 3], [2, 3, 4]],
        [[], []],
        [[1, 1], [1]],
        [[-1], [1]],
        [[5, 5], []]
      ],
      cpp: `vector<int> sym_diff_sorted(vector<int>& a, vector<int>& b) {
    // 先各自去重，再双指针归并：只在一侧出现的值才写入答案
    vector<int> x, y;
    for (int i = 0; i < (int)a.size(); i++) {
        if (i == 0 || a[i] != a[i - 1]) x.push_back(a[i]);
    }
    for (int i = 0; i < (int)b.size(); i++) {
        if (i == 0 || b[i] != b[i - 1]) y.push_back(b[i]);
    }
    vector<int> ans;
    int i = 0, j = 0;
    while (i < (int)x.size() || j < (int)y.size()) {
        if (j >= (int)y.size() || (i < (int)x.size() && x[i] < y[j])) {
            ans.push_back(x[i]);
            i++;
        } else if (i >= (int)x.size() || y[j] < x[i]) {
            ans.push_back(y[j]);
            j++;
        } else {
            i++;
            j++;
        }
    }
    return ans;
}`,
      py: `def sym_diff_sorted(a, b):
    # 先各自去重，再双指针归并：只在一侧出现的值才写入答案
    x = []
    for i in range(len(a)):
        if i == 0 or a[i] != a[i - 1]:
            x.append(a[i])
    y = []
    for i in range(len(b)):
        if i == 0 or b[i] != b[i - 1]:
            y.append(b[i])
    ans = []
    i = 0
    j = 0
    while i < len(x) or j < len(y):
        if j >= len(y) or (i < len(x) and x[i] < y[j]):
            ans.append(x[i])
            i += 1
        elif i >= len(x) or y[j] < x[i]:
            ans.append(y[j])
            j += 1
        else:
            i += 1
            j += 1
    return ans`,
      idea: ["对称差只关心「值是否在另一个数组里出现」，所以每个数组内部的重复要先去掉。", "各自去重后用两个指针同步扫描：谁小就说明这个值只在当前这一侧出现，收进答案。", "两边相等时说明两边都有，两个指针一起跳过。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "先去重再归并"
    },

    /* ---------------- 6. 利用尾部空位合并两个有序数组 ---------------- */
    {
      id: "tm-merge-into-tail",
      title: "利用尾部空位合并两个有序数组",
      difficulty: "中等",
      fn: "merge_into_tail",
      params: [["a", "int[]"], ["m", "int"], ["b", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "数组 `a` 的**前 `m` 个位置**放了 `m` 个非递减排列的整数，后面紧跟着 `b.length` 个 `0` 作为占位空位；数组 `b` 有 `b.length` 个非递减整数。保证 `a.length = m + b.length`。请把 `b` 合并进 `a`，返回长度不变、整体非递减的数组。",
      constraints: ["0 <= m, b.length <= 30", "a.length = m + b.length", "a 的前 m 个元素非递减，末尾是占位 0", "b 非递减", "-1000 <= 元素值 <= 1000"],
      points: ["从后往前填：`a` 有足够空位，两个指针分别指向 `a` 的有效末尾和 `b` 的末尾，每次把较大的放到 `a` 的最终末尾。"],
      notes: ["a 的有效部分是 [1, 2, 3]，b 是 [2, 5, 6]，合并后是 [1, 2, 2, 3, 5, 6]。", "m = 0，a 只有一个空位，直接填入 1。", "b 为空，结果就是 a 的有效部分 [1]。"],
      gen: function (r, i) {
        const m = r.int(0, 25), n = r.int(0, 25);
        const lo = i % 3 === 0 ? -5 : -1000;
        const hi = i % 3 === 0 ? 5 : 1000;
        const head = sortedArr(r, m, lo, hi);
        const a = head.concat(Array(n).fill(0));
        const b = sortedArr(r, n, lo, hi);
        return [a, m, b];
      },
      edges: [
        [[1, 2, 3, 0, 0, 0], 3, [2, 5, 6]],
        [[0], 0, [1]],
        [[1], 1, []],
        [[-1, 0, 0], 1, [-5, -3]],
        [[4, 5, 0, 0], 2, [1, 2]]
      ],
      cpp: `vector<int> merge_into_tail(vector<int>& a, int m, vector<int>& b) {
    // 从后往前填：i 指 a 的有效末尾，j 指 b 的末尾，k 指最终末尾
    vector<int> res = a;
    int i = m - 1, j = (int)b.size() - 1, k = (int)a.size() - 1;
    while (i >= 0 && j >= 0) {
        if (a[i] > b[j]) { res[k] = a[i]; i--; }
        else { res[k] = b[j]; j--; }
        k--;
    }
    while (j >= 0) { res[k] = b[j]; j--; k--; }
    return res;
}`,
      py: `def merge_into_tail(a, m, b):
    # 从后往前填：i 指 a 的有效末尾，j 指 b 的末尾，k 指最终末尾
    res = list(a)
    i = m - 1
    j = len(b) - 1
    k = len(a) - 1
    while i >= 0 and j >= 0:
        if a[i] > b[j]:
            res[k] = a[i]
            i -= 1
        else:
            res[k] = b[j]
            j -= 1
        k -= 1
    while j >= 0:
        res[k] = b[j]
        j -= 1
        k -= 1
    return res`,
      idea: ["`a` 的末尾有 `b.length` 个空位，如果从前往后合并，会覆盖还没处理的 `a` 元素。", "换个方向：两个指针分别从 `a` 的有效部分末尾和 `b` 的末尾出发，每次把较大的数放到 `a` 的最末尾空位。", "填完 `b` 剩下的元素后，结果就在 `a` 的形状里了。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "从后往前双指针"
    },

    /* ---------------- 7. 两个有序数组的多重集差集 ---------------- */
    {
      id: "tm-merge-multiset-diff",
      title: "两个有序数组的多重集差集",
      difficulty: "中等",
      fn: "multiset_diff",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定两个**非递减**整数数组 `a` 和 `b`，求 `a` 减 `b` 的多重集差集：对每个值，设它在 `a` 中出现 `ca` 次、在 `b` 中出现 `cb` 次，结果中保留它 `max(ca - cb, 0)` 个，结果按非递减顺序排列。",
      constraints: ["0 <= a.length, b.length <= 40", "a、b 均已按非递减顺序排列", "-1000 <= a[i], b[i] <= 1000"],
      points: ["双指针同步前进：`a` 的值小就说明 `b` 里已经没有这个值，可以留下；相等就两边互相抵消，一起前进一步。"],
      notes: ["1 在 a 中出现两次、b 中出现一次，抵消后剩一个 1；2 只在 a 中，留下；3 被抵消，结果 [1, 2]。", "b 为空，结果就是 a 的全部元素 [1, 2]。", "两个数组都为空，结果为空。"],
      gen: function (r, i) {
        const n1 = r.int(0, 30), n2 = r.int(0, 30);
        if (i % 3 === 0) return [sortedArr(r, n1, -3, 3), sortedArr(r, n2, -3, 3)];
        if (i % 3 === 1) return [sortedArr(r, n1, -1000, 1000), sortedArr(r, n2, -1000, 1000)];
        return [sortedArr(r, n1, 0, 4), sortedArr(r, n2, 0, 4)];
      },
      edges: [
        [[1, 1, 2, 3], [1, 3, 3]],
        [[1, 2], []],
        [[], []],
        [[2, 2, 2], [2]],
        [[-1, 0], [0, 0]]
      ],
      cpp: `vector<int> multiset_diff(vector<int>& a, vector<int>& b) {
    // 双指针：a 的值更小说明 b 里没有它，留下；相等则互相抵消
    vector<int> ans;
    int i = 0, j = 0;
    while (i < (int)a.size()) {
        if (j >= (int)b.size() || a[i] < b[j]) {
            ans.push_back(a[i]);
            i++;
        } else if (a[i] > b[j]) {
            j++;
        } else {
            i++;
            j++;
        }
    }
    return ans;
}`,
      py: `def multiset_diff(a, b):
    # 双指针：a 的值更小说明 b 里没有它，留下；相等则互相抵消
    ans = []
    i = 0
    j = 0
    while i < len(a):
        if j >= len(b) or a[i] < b[j]:
            ans.append(a[i])
            i += 1
        elif a[i] > b[j]:
            j += 1
        else:
            i += 1
            j += 1
    return ans`,
      idea: ["多重集差集要按「次数相减」来算，正好可以用两个有序数组的双指针同步扫描。", "`a` 当前值更小：说明 `b` 后面不可能有这个值了，它可以全部留下。", "`b` 当前值更小：这个值在 `a` 前面已经被消耗完，直接跳过；两值相等则各消耗一个。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "双指针"
    },

    /* ---------------- 8. 合并时统计跨段逆序对 ---------------- */
    {
      id: "tm-merge-cross-inversions",
      title: "合并时统计跨段逆序对",
      difficulty: "中等",
      fn: "cross_inversions",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定两个**非递减**整数数组 `a` 和 `b`，统计有多少对 `(x, y)` 满足 `x` 来自 `a`、`y` 来自 `b`，并且 `x > y`。这正是归并排序合并两段时要跨越中线的逆序对数量。",
      constraints: ["0 <= a.length, b.length <= 40", "a、b 均已按非递减顺序排列", "-1000 <= a[i], b[i] <= 1000"],
      points: ["固定 `a` 中的一个 `x`，`b` 中比它小的元素一定是 `b` 的一段前缀；用指针维护这段前缀的长度，边走边累加。"],
      notes: ["2 > 1、4 > 1、4 > 3，共 3 对。", "两边都只有 1，没有严格大于的情况，共 0 对。", "a 为空，一对也凑不出来，共 0 对。"],
      gen: function (r, i) {
        const n1 = r.int(0, 35), n2 = r.int(0, 35);
        const lo = i % 3 === 0 ? -5 : -1000;
        const hi = i % 3 === 0 ? 5 : 1000;
        return [sortedArr(r, n1, lo, hi), sortedArr(r, n2, lo, hi)];
      },
      edges: [
        [[2, 4], [1, 3]],
        [[1], [1]],
        [[], [1, 2]],
        [[5], [1, 2, 3]],
        [[-1], [-2]]
      ],
      cpp: `long long cross_inversions(vector<int>& a, vector<int>& b) {
    // 固定 x，指针 j 维护 b 中严格小于 x 的前缀长度，边走边累加
    long long cnt = 0;
    int j = 0;
    for (int x : a) {
        while (j < (int)b.size() && b[j] < x) j++;
        cnt += j;
    }
    return cnt;
}`,
      py: `def cross_inversions(a, b):
    # 固定 x，指针 j 维护 b 中严格小于 x 的前缀长度，边走边累加
    cnt = 0
    j = 0
    for x in a:
        while j < len(b) and b[j] < x:
            j += 1
        cnt += j
    return cnt`,
      idea: ["归并排序合并两个有序段时，跨中线的逆序对就是「左边的数大于右边的数」的配对个数。", "`a`、`b` 都有序，固定 `a` 里的 `x` 后，`b` 里比它小的元素构成一个前缀。", "用指针 `j` 维护这个前缀的长度：`x` 增大时 `j` 只增不减，累加 `j` 就得到答案，整体 O(n + m)。"],
      time: "O(n + m)",
      space: "O(1)",
      methodName: "双指针"
    },

    /* ---------------- 9. 合并后的最长连续整数段长度 ---------------- */
    {
      id: "tm-merge-longest-consecutive",
      title: "合并后的最长连续整数段长度",
      difficulty: "中等",
      fn: "merge_longest_consecutive",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定两个**非递减**整数数组 `a`、`b`，把它们合并后去掉重复值。在去重结果中，如果后一个值恰好比前一个值大 `1`，就算它们属于同一段连续整数。返回最长的一段有多长。空数组合并后长度为 0。",
      constraints: ["0 <= a.length, b.length <= 30", "a、b 均已按非递减顺序排列", "-1000 <= a[i], b[i] <= 1000"],
      points: ["先归并去重得到升序数组，再扫一遍：当前值等于上一个值加 1 就延长当前段，否则从 1 重新开始计数。"],
      notes: ["合并去重后是 [1, 2, 3, 4, 5]，最长连续段长度为 5。", "两个数组都为空，最长段长度为 0。", "合并去重后是 [1]，最长段长度为 1。"],
      gen: function (r, i) {
        const n1 = r.int(0, 25), n2 = r.int(0, 25);
        const lo = i % 3 === 0 ? -5 : -60;
        const hi = i % 3 === 0 ? 5 : 60;
        return [sortedArr(r, n1, lo, hi), sortedArr(r, n2, lo, hi)];
      },
      edges: [
        [[1, 2, 4], [3, 5]],
        [[], []],
        [[1, 1], [1]],
        [[-3, -2], [0]],
        [[10], [11, 13]]
      ],
      cpp: `int merge_longest_consecutive(vector<int>& a, vector<int>& b) {
    // 先归并去重得到升序数组，再扫一遍数连续段
    vector<int> c;
    int i = 0, j = 0;
    while (i < (int)a.size() || j < (int)b.size()) {
        int v;
        if (j >= (int)b.size() || (i < (int)a.size() && a[i] <= b[j])) { v = a[i]; i++; }
        else { v = b[j]; j++; }
        if (c.empty() || c.back() != v) c.push_back(v);
    }
    int best = 0, cur = 0;
    for (int p = 0; p < (int)c.size(); p++) {
        if (p > 0 && c[p] == c[p - 1] + 1) cur++;
        else cur = 1;
        if (cur > best) best = cur;
    }
    return best;
}`,
      py: `def merge_longest_consecutive(a, b):
    # 先归并去重得到升序数组，再扫一遍数连续段
    c = []
    i = 0
    j = 0
    while i < len(a) or j < len(b):
        if j >= len(b) or (i < len(a) and a[i] <= b[j]):
            v = a[i]
            i += 1
        else:
            v = b[j]
            j += 1
        if not c or c[-1] != v:
            c.append(v)
    best = 0
    cur = 0
    for p in range(len(c)):
        if p > 0 and c[p] == c[p - 1] + 1:
            cur += 1
        else:
            cur = 1
        if cur > best:
            best = cur
    return best`,
      idea: ["先把两个有序数组归并，并在归并过程中顺手去重，得到升序的不同值序列。", "在这个序列上扫描：当前值等于上一个值加 1，就把当前连续段长度加一。", "否则说明连续被打断，当前段长度重新记为 1；全程记录最大值。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "归并去重后扫描"
    },

    /* ---------------- 10. 合并两个有序字符串数组 ---------------- */
    {
      id: "tm-merge-string-arrays",
      title: "合并两个有序字符串数组",
      difficulty: "简单",
      fn: "merge_string_arrays",
      params: [["a", "string[]"], ["b", "string[]"]],
      ret: "string[]",
      cases: 32,
      intro: "给定两个**按字典序升序排列**的字符串数组 `a` 和 `b`（元素只含小写字母），把它们按字典序合并成一个数组并返回，重复的字符串全部保留。",
      constraints: ["0 <= a.length, b.length <= 12", "0 <= 每个字符串长度 <= 6", "a、b 内部已按字典序升序排列"],
      points: ["和合并整数数组完全一样，只是比较两个指针处的字符串谁的字典序更小。"],
      notes: ["apple 比 banana 小，pear 比 banana 大，合并得到 [apple, banana, pear]。", "a 为空，结果就是 b。", "合并后是 [a, b, c, d]。"],
      gen: function (r, i) {
        const vocab = ["ant", "bee", "cap", "dog", "eel", "fox", "gap"];
        const n1 = r.int(0, 10), n2 = r.int(0, 10);
        const a = [];
        const b = [];
        for (let k = 0; k < n1; k++) a.push(r.pick(vocab));
        for (let k = 0; k < n2; k++) b.push(r.pick(vocab));
        a.sort();
        b.sort();
        return [a, b];
      },
      edges: [
        [["apple", "pear"], ["banana"]],
        [[], ["a"]],
        [["a", "c"], ["b", "d"]],
        [[], []],
        [["b"], ["a"]]
      ],
      cpp: `vector<string> merge_string_arrays(vector<string>& a, vector<string>& b) {
    // 双指针归并：每次挑字典序更小的字符串放进答案
    vector<string> ans;
    int i = 0, j = 0;
    while (i < (int)a.size() && j < (int)b.size()) {
        if (a[i] <= b[j]) { ans.push_back(a[i]); i++; }
        else { ans.push_back(b[j]); j++; }
    }
    while (i < (int)a.size()) { ans.push_back(a[i]); i++; }
    while (j < (int)b.size()) { ans.push_back(b[j]); j++; }
    return ans;
}`,
      py: `def merge_string_arrays(a, b):
    # 双指针归并：每次挑字典序更小的字符串放进答案
    ans = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            ans.append(a[i])
            i += 1
        else:
            ans.append(b[j])
            j += 1
    while i < len(a):
        ans.append(a[i])
        i += 1
    while j < len(b):
        ans.append(b[j])
        j += 1
    return ans`,
      idea: ["两个字符串数组都有序，归并方式和合并整数数组一样。", "每次比较两个指针处字符串的字典序，把较小的那个放进答案并前移指针。", "其中一个数组用完后，把另一个剩下的字符串按顺序接上。"],
      time: "O((n + m) * L)",
      space: "O(n + m)",
      methodName: "双指针归并"
    },

    /* ---------------- 11. 字典序最小的交错合并 ---------------- */
    {
      id: "tm-merge-lex-interleave",
      title: "字典序最小的交错合并",
      difficulty: "中等",
      fn: "lex_interleave",
      params: [["s", "string"], ["t", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定两个只含小写字母的字符串 `s` 和 `t`。每次从两个字符串的**开头**取走一个字符接到答案末尾，直到两个字符串都取完，得到一个交错合并的结果。为了让结果的字典序最小，规则是：每一步比较两个串剩下的后缀，从后缀字典序更小的那个串取字符（后缀相同时取 `s` 的）。返回字典序最小的结果。",
      constraints: ["0 <= s.length, t.length <= 12", "s、t 只含小写字母"],
      points: ["只比较当前首字符是不够的：首字符相同时要比后一位。可以把「剩余后缀」拿出来左对齐比较，谁更小就从谁那里取。"],
      notes: ["a、b、c 都小于 d，先把 abc 取完，再取 def，得到 abcdef。", "s 为空串，只能依次取 t 的字符，得到 abc。", "两个串完全相同，反复从 s 取字符，最后得到 aa。"],
      gen: function (r, i) {
        const n1 = r.int(0, 10), n2 = r.int(0, 10);
        if (i % 3 === 0) return [r.str(n1, "abc"), r.str(n2, "abc")];
        return [r.str(n1, "abcdefghijklmnopqrstuvwxyz"), r.str(n2, "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["abc", "def"],
        ["", "abc"],
        ["a", "a"],
        ["ba", "b"],
        ["cba", "cab"]
      ],
      cpp: `string lex_interleave(string& s, string& t) {
    // 每步比较两个剩余后缀，从更小的那个串取首字符
    string out = "";
    int i = 0, j = 0;
    while (i < (int)s.size() || j < (int)t.size()) {
        bool takeS;
        if (j >= (int)t.size()) { takeS = true; }
        else if (i >= (int)s.size()) { takeS = false; }
        else {
            // 内联比较两个剩余后缀：先跳过相同的前缀
            int p = i, q = j;
            while (p < (int)s.size() && q < (int)t.size() && s[p] == t[q]) { p++; q++; }
            if (p < (int)s.size() && q < (int)t.size()) { takeS = s[p] < t[q]; }
            else {
                int ls = (int)s.size() - p;
                int lt = (int)t.size() - q;
                takeS = ls <= lt;
            }
        }
        if (takeS) { out.push_back(s[i]); i++; }
        else { out.push_back(t[j]); j++; }
    }
    return out;
}`,
      py: `def lex_interleave(s, t):
    # 每步比较两个剩余后缀，从更小的那个串取首字符
    out = []
    i = 0
    j = 0
    while i < len(s) or j < len(t):
        if j >= len(t):
            take_s = True
        elif i >= len(s):
            take_s = False
        else:
            # 内联比较两个剩余后缀：先跳过相同的前缀
            p = i
            q = j
            while p < len(s) and q < len(t) and s[p] == t[q]:
                p += 1
                q += 1
            if p < len(s) and q < len(t):
                take_s = s[p] < t[q]
            else:
                ls = len(s) - p
                lt = len(t) - q
                take_s = ls <= lt
        if take_s:
            out.append(s[i])
            i += 1
        else:
            out.append(t[j])
            j += 1
    return "".join(out)`,
      idea: ["贪心：每一步都取能让答案最小的那个字符。", "只比首字符不够：如果 `s` 首字符等于 `t` 首字符，就要继续比较后一位，也就是比较两个剩余后缀的字典序。", "从后缀更小的串取字符，才能在后面更早用上更小的字母；后缀相等时取 `s` 的，保证规则唯一。"],
      time: "O((n + m)^2)",
      space: "O(1)",
      methodName: "贪心双指针",
      challenge: "O(n + m)"
    },

    /* ---------------- 12. 多个有序数组的去重并集 ---------------- */
    {
      id: "tm-merge-k-union",
      title: "多个有序数组的去重并集",
      difficulty: "中等",
      fn: "k_union",
      params: [["mat", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定 `k` 个**各自非递减**的整数数组（放在二维数组 `mat` 里，允许有空行），返回它们的并集：所有出现过的值，每个值只输出一次，结果按非递减顺序排列。",
      constraints: ["0 <= mat.length <= 5", "0 <= 每个数组长度 <= 6", "每个数组内部按非递减顺序排列", "-1000 <= 元素值 <= 1000"],
      points: ["可以先把所有元素收集起来排序去重；也可以每行维护一个读指针，做 k 路归并时只写入和答案最后一个不同的值。"],
      notes: ["两行并起来是 [1, 2, 2, 3]，去重得到 [1, 2, 3]。", "只有一行空数组，并集为空。", "三行各一个数，并集是 [1, 2, 3]。"],
      gen: function (r, i) {
        const k = r.int(1, 4);
        const mat = [];
        for (let g = 0; g < k; g++) {
          const len = r.int(0, 5);
          mat.push(sortedArr(r, len, i % 3 === 0 ? -3 : -20, i % 3 === 0 ? 3 : 20));
        }
        return [mat];
      },
      edges: [
        [[[1, 2], [2, 3]]],
        [[]],
        [[[1], [2], [3]]],
        [[[1, 1], [1]]],
        [[[-2, 0], [0, 2]]]
      ],
      cpp: `vector<int> k_union(vector<vector<int>>& mat) {
    // 收集全部元素，排序后去重输出
    vector<int> all;
    for (auto& row : mat) {
        for (int x : row) all.push_back(x);
    }
    sort(all.begin(), all.end());
    vector<int> ans;
    for (int x : all) {
        if (ans.empty() || ans.back() != x) ans.push_back(x);
    }
    return ans;
}`,
      py: `def k_union(mat):
    # 收集全部元素，排序后去重输出
    allv = []
    for row in mat:
        for x in row:
            allv.append(x)
    allv.sort()
    ans = []
    for x in allv:
        if not ans or ans[-1] != x:
            ans.append(x)
    return ans`,
      idea: ["并集不关心元素来自哪一行，所以可以把所有元素收集到一个数组里。", "排序后相同的值一定相邻，再扫一遍，只保留和上一个不同的值。"],
      time: "O(N log N)",
      space: "O(N)",
      methodName: "排序去重"
    },

    /* ---------------- 13. 多个有序数组的公共元素 ---------------- */
    {
      id: "tm-merge-k-common",
      title: "多个有序数组的公共元素",
      difficulty: "中等",
      fn: "k_common",
      params: [["mat", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定 `k` 个**各自非递减**的整数数组（放在二维数组 `mat` 里），返回**在所有数组中都出现过**的值，每个值只输出一次，结果按非递减顺序排列。如果 `mat` 为空或某个数组为空，公共元素为空。",
      constraints: ["0 <= mat.length <= 4", "0 <= 每个数组长度 <= 6", "每个数组内部按非递减顺序排列", "-1000 <= 元素值 <= 1000"],
      points: ["以第一个数组去重后的值为候选，逐个去后面的数组里查是否出现；全部都有就留下。"],
      notes: ["第一行有 1、2、3，只有 3 在每一行都出现，得到 [3]。", "两行分别只有 1 和 2，没有公共元素，返回空数组。", "只有一行空数组，公共元素为空。"],
      gen: function (r, i) {
        const k = r.int(1, 4);
        const mat = [];
        const base = sortedArr(r, r.int(0, 5), i % 3 === 0 ? -2 : -10, i % 3 === 0 ? 2 : 10);
        mat.push(base);
        for (let g = 1; g < k; g++) {
          const len = r.int(0, 6);
          mat.push(sortedArr(r, len, i % 3 === 0 ? -2 : -10, i % 3 === 0 ? 2 : 10));
        }
        return [mat];
      },
      edges: [
        [[[1, 2, 3], [2, 3], [3]]],
        [[[1], [2]]],
        [[]],
        [[[5, 5], [5]]],
        [[[1, 2], [1, 2]]]
      ],
      cpp: `vector<int> k_common(vector<vector<int>>& mat) {
    // 用第一行去重后的值作候选，逐个到后面的行里确认是否存在
    vector<int> ans;
    if (mat.empty()) return ans;
    for (int x : mat[0]) {
        if (!ans.empty() && ans.back() == x) continue;
        bool ok = true;
        for (int r = 1; r < (int)mat.size() && ok; r++) {
            bool found = false;
            for (int y : mat[r]) {
                if (y == x) { found = true; break; }
            }
            if (!found) ok = false;
        }
        if (ok) ans.push_back(x);
    }
    return ans;
}`,
      py: `def k_common(mat):
    # 用第一行去重后的值作候选，逐个到后面的行里确认是否存在
    ans = []
    if not mat:
        return ans
    for x in mat[0]:
        if ans and ans[-1] == x:
            continue
        ok = True
        for r in range(1, len(mat)):
            if x not in mat[r]:
                ok = False
                break
        if ok:
            ans.append(x)
    return ans`,
      idea: ["公共元素必须同时出现在每一行里，可以用「候选 + 逐个确认」的思路。", "第一行已经有序，扫描时跳过重复值，每个候选都与后面每一行比对一次，全部命中才收进答案。"],
      time: "O(k * n * m)",
      space: "O(n)",
      methodName: "候选确认"
    },

    /* ---------------- 14. 多个有序数组按轮次交替合并 ---------------- */
    {
      id: "tm-merge-k-round-robin",
      title: "多个有序数组按轮次交替合并",
      difficulty: "简单",
      fn: "k_round_robin",
      params: [["mat", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定 `k` 个整数数组（放在二维数组 `mat` 里），按**轮次交替**的方式合并：第 1 轮依次取每个数组的第 1 个元素，第 2 轮依次取每个数组的第 2 个元素，以此类推，已经取完的数组直接跳过。返回取出的元素序列。",
      constraints: ["0 <= mat.length <= 5", "0 <= 每个数组长度 <= 6", "-1000 <= 元素值 <= 1000"],
      points: ["外层循环枚举「第几轮」，内层循环按数组编号从小到大取元素；取之前先判断该数组是否还有这一轮的元素。"],
      notes: ["第 1 轮取 1、2、3，第 2 轮取 4、5、6，得到 [1, 2, 3, 4, 5, 6]。", "只有一行空数组，什么也取不到，返回空数组。", "第 1 轮取 1、2，第 2 轮只有第二行还有 3，得到 [1, 2, 3]。"],
      gen: function (r, i) {
        const k = r.int(1, 4);
        const mat = [];
        for (let g = 0; g < k; g++) {
          const len = r.int(0, 5);
          mat.push(r.arr(len, i % 3 === 0 ? -5 : -1000, i % 3 === 0 ? 5 : 1000));
        }
        return [mat];
      },
      edges: [
        [[[1, 4], [2, 5], [3, 6]]],
        [[]],
        [[[1], [2, 3]]],
        [[[1, 2], []]],
        [[[1, 1], [2]]]
      ],
      cpp: `vector<int> k_round_robin(vector<vector<int>>& mat) {
    // 外层枚举轮次，内层按数组编号取该轮的元素
    vector<int> ans;
    int maxLen = 0;
    for (auto& row : mat) {
        if ((int)row.size() > maxLen) maxLen = (int)row.size();
    }
    for (int col = 0; col < maxLen; col++) {
        for (int r = 0; r < (int)mat.size(); r++) {
            if (col < (int)mat[r].size()) ans.push_back(mat[r][col]);
        }
    }
    return ans;
}`,
      py: `def k_round_robin(mat):
    # 外层枚举轮次，内层按数组编号取该轮的元素
    ans = []
    max_len = 0
    for row in mat:
        if len(row) > max_len:
            max_len = len(row)
    for col in range(max_len):
        for r in range(len(mat)):
            if col < len(mat[r]):
                ans.append(mat[r][col])
    return ans`,
      idea: ["这不是按大小归并，而是按「第几轮」交替取。", "先求出最长数组的长度作为轮数上限，然后每一轮按编号从小到大扫一遍所有数组。", "数组长度各不相同，所以取之前要判断它在这一轮是否还有元素。"],
      time: "O(k * L)",
      space: "O(1)",
      methodName: "按轮次取"
    },

    /* ---------------- 15. 多个有序数组的第k小值 ---------------- */
    {
      id: "tm-merge-k-kth",
      title: "多个有序数组合并后的第k小值",
      difficulty: "中等",
      fn: "k_kth_smallest",
      params: [["mat", "int[][]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定 `k` 个**各自非递减**的整数数组（放在二维数组 `mat` 里）和一个正整数 `k`，把它们全部元素合并成一个非递减序列后，返回第 `k` 小（`k` 从 1 开始，重复值按出现次数计数）。保证 `1 <= k <= 元素总数`。",
      constraints: ["0 <= mat.length <= 4", "0 <= 每个数组长度 <= 6", "1 <= k <= 元素总数", "每个数组内部按非递减顺序排列"],
      points: ["元素总数很小，可以直接收集排序；也可以每个数组维护读指针做 k 路归并，数到第 k 个就停。"],
      notes: ["合并后是 [1, 2, 4, 5]，第 3 小是 4。", "合并后只有 [1]，第 1 小是 1。", "合并后是 [1, 2, 3]，第 3 小是 3。"],
      gen: function (r, i) {
        const rows = r.int(1, 4);
        const mat = [];
        let total = 0;
        for (let g = 0; g < rows; g++) {
          const len = r.int(0, 6);
          mat.push(sortedArr(r, len, i % 3 === 0 ? -5 : -1000, i % 3 === 0 ? 5 : 1000));
          total += len;
        }
        if (total === 0) {
          mat[0] = [r.int(-50, 50)];
          total = 1;
        }
        return [mat, r.int(1, total)];
      },
      edges: [
        [[[1, 4], [2, 5]], 3],
        [[[1]], 1],
        [[[1, 2], [3]], 3],
        [[[0, 0], [0]], 2],
        [[[5], [1, 2, 3]], 1]
      ],
      cpp: `int k_kth_smallest(vector<vector<int>>& mat, int k) {
    // 收集全部元素排序，直接取下标 k-1
    vector<int> all;
    for (auto& row : mat) {
        for (int x : row) all.push_back(x);
    }
    sort(all.begin(), all.end());
    return all[k - 1];
}`,
      py: `def k_kth_smallest(mat, k):
    # 收集全部元素排序，直接取下标 k-1
    allv = []
    for row in mat:
        for x in row:
            allv.append(x)
    allv.sort()
    return allv[k - 1]`,
      idea: ["多个有序数组的第 `k` 小，本质就是把所有元素合并后按下标取。", "元素总数不超过 24，收集起来排序再取第 `k` 个即可，简单又稳。", "如果数据规模变大，再换成每个数组一个读指针的 k 路归并，数到第 `k` 个就停。"],
      time: "O(N log N)",
      space: "O(N)",
      methodName: "收集排序"
    },

    /* ---------------- 16. 多路归并每轮取出的数组编号 ---------------- */
    {
      id: "tm-merge-k-sources",
      title: "多路归并每轮取出的数组编号",
      difficulty: "中等",
      fn: "k_merge_sources",
      params: [["mat", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定 `k` 个**各自非递减**的整数数组（放在二维数组 `mat` 里），对它们做 k 路归并：每一轮从各数组当前还没被取走的数里挑出**最小**的那个取走，若多个数组的当前数相同，取**编号最小**的数组。请按取出的顺序返回每一轮被取走的元素所在的数组编号。",
      constraints: ["0 <= mat.length <= 5", "0 <= 每个数组长度 <= 6", "每个数组内部按非递减顺序排列", "-1000 <= 元素值 <= 1000"],
      points: ["每行维护一个读指针，每轮在 `k` 个队头里找最小值；值相同时因为从小到大扫编号，自然取到编号最小的数组。"],
      notes: ["每轮的最小值依次是 1、2、3、4、5、6，来自第 0、1、2、0、1、2 行，得到 [0, 1, 2, 0, 1, 2]。", "只有一行空数组，没有可取的数，返回空数组。", "第 0 行的 5 和第 1 行的 5 相同时先取编号小的第 0 行，得到 [0, 0, 1]。"],
      gen: function (r, i) {
        const k = r.int(1, 4);
        const mat = [];
        for (let g = 0; g < k; g++) {
          const len = r.int(0, 5);
          mat.push(sortedArr(r, len, i % 3 === 0 ? -2 : -1000, i % 3 === 0 ? 2 : 1000));
        }
        return [mat];
      },
      edges: [
        [[[1, 4], [2, 5], [3, 6]]],
        [[]],
        [[[5, 5], [5]]],
        [[[1], [2]]],
        [[[2], [1, 1]]]
      ],
      cpp: `vector<int> k_merge_sources(vector<vector<int>>& mat) {
    // 每行维护读指针，每轮从 k 个队头里挑最小值，值相同取编号小的
    int k = (int)mat.size();
    vector<int> pos(k, 0), ans;
    while (true) {
        int best = -1;
        for (int r = 0; r < k; r++) {
            if (pos[r] >= (int)mat[r].size()) continue;
            if (best < 0 || mat[r][pos[r]] < mat[best][pos[best]]) best = r;
        }
        if (best < 0) break;
        ans.push_back(best);
        pos[best]++;
    }
    return ans;
}`,
      py: `def k_merge_sources(mat):
    # 每行维护读指针，每轮从 k 个队头里挑最小值，值相同取编号小的
    k = len(mat)
    pos = [0] * k
    ans = []
    while True:
        best = -1
        for r in range(k):
            if pos[r] >= len(mat[r]):
                continue
            if best < 0 or mat[r][pos[r]] < mat[best][pos[best]]:
                best = r
        if best < 0:
            break
        ans.append(best)
        pos[best] += 1
    return ans`,
      idea: ["k 路归并不一定要真的合并出数组，这里只关心「每一轮取的是哪一行的数」。", "每行一个读指针指向当前队头；每轮在队头里找最小值，值相同时取编号较小的数组。", "取出后把该行的读指针后移，直到所有行都取完，记录下的编号序列就是答案。"],
      time: "O(k * N)",
      space: "O(k)",
      methodName: "k 路归并"
    },

    /* ---------------- 17. 合并时b元素在结果中的起始下标 ---------------- */
    {
      id: "tm-merge-b-start-index",
      title: "合并时b元素在结果中的起始下标",
      difficulty: "中等",
      fn: "b_start_index",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定两个**非递减**整数数组 `a`、`b`，用稳定的归并方式合并：两个当前元素相等时**优先取 `a` 的**。请返回一个数组，第 `i` 个数是 `b[i]` 在合并结果中的下标（从 0 开始）。",
      constraints: ["0 <= a.length, b.length <= 30", "a、b 均已按非递减顺序排列", "-1000 <= a[i], b[i] <= 1000"],
      points: ["模拟归并：维护结果下标 `pos`，每次放一个元素就加一；轮到放 `b[j]` 时把当前 `pos` 记下来。"],
      notes: ["合并结果是 [1, 2, 3]，2 的下标是 1，返回 [1]。", "相等时先取 a 的 1，b 的 1 排在后面，下标是 1，返回 [1]。", "a 为空，b 的每个元素依次占 0、1，返回 [0, 1]。"],
      gen: function (r, i) {
        const n1 = r.int(0, 25), n2 = r.int(0, 25);
        if (i % 3 === 0) return [sortedArr(r, n1, -3, 3), sortedArr(r, n2, -3, 3)];
        return [sortedArr(r, n1, -1000, 1000), sortedArr(r, n2, -1000, 1000)];
      },
      edges: [
        [[1, 3], [2]],
        [[1], [1]],
        [[], [1, 2]],
        [[1, 2], []],
        [[5], [1, 3]]
      ],
      cpp: `vector<int> b_start_index(vector<int>& a, vector<int>& b) {
    // 模拟稳定归并：轮到放 b[j] 时记下它在结果中的下标
    vector<int> ans;
    int i = 0, j = 0, pos = 0;
    while (j < (int)b.size()) {
        if (i < (int)a.size() && a[i] <= b[j]) {
            i++;
            pos++;
        } else {
            ans.push_back(pos);
            pos++;
            j++;
        }
    }
    return ans;
}`,
      py: `def b_start_index(a, b):
    # 模拟稳定归并：轮到放 b[j] 时记下它在结果中的下标
    ans = []
    i = 0
    j = 0
    pos = 0
    while j < len(b):
        if i < len(a) and a[i] <= b[j]:
            i += 1
            pos += 1
        else:
            ans.append(pos)
            pos += 1
            j += 1
    return ans`,
      idea: ["答案记录的是 `b` 的元素落在合并数组的哪个位置，所以直接模拟归并过程。", "`pos` 表示下一个要放的元素在合并结果中的下标，每放一个就加一。", "比较时用 `a[i] <= b[j]`，相等优先走 `a`，这就是稳定归并；轮到放 `b[j]` 时把 `pos` 记进答案。"],
      time: "O(n + m)",
      space: "O(m)",
      methodName: "模拟归并"
    },

    /* ---------------- 18. 合并后出现奇数次的元素 ---------------- */
    {
      id: "tm-merge-odd-frequency",
      title: "合并后出现奇数次的元素",
      difficulty: "中等",
      fn: "merge_odd_frequency",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定两个**非递减**整数数组 `a`、`b`，先把它们合并（重复元素全部保留），再找出在合并结果中**出现次数为奇数**的值，每个值只输出一次，按非递减顺序排列。",
      constraints: ["0 <= a.length, b.length <= 30", "a、b 均已按非递减顺序排列", "-1000 <= a[i], b[i] <= 1000"],
      points: ["合并后数组有序，同一个值连续出现，扫一遍每一段并数段长；段长为奇数就把这个值留下。"],
      notes: ["合并后是 [1, 1, 2, 2, 3]，1 和 2 各出现两次，只有 3 出现一次，返回 [3]。", "合并后是 [1, 2]，两个值都出现一次，返回 [1, 2]。", "两个数组都为空，返回空数组。"],
      gen: function (r, i) {
        const n1 = r.int(0, 25), n2 = r.int(0, 25);
        if (i % 3 === 0) return [sortedArr(r, n1, -3, 3), sortedArr(r, n2, -3, 3)];
        return [sortedArr(r, n1, -1000, 1000), sortedArr(r, n2, -1000, 1000)];
      },
      edges: [
        [[1, 1, 2], [2, 3]],
        [[1], [2]],
        [[], []],
        [[1, 1], [1]],
        [[-1, 0], [0, 0]]
      ],
      cpp: `vector<int> merge_odd_frequency(vector<int>& a, vector<int>& b) {
    // 先归并成有序数组，再按连续段统计出现次数，奇数次的留下
    vector<int> c;
    int i = 0, j = 0;
    while (i < (int)a.size() && j < (int)b.size()) {
        if (a[i] <= b[j]) { c.push_back(a[i]); i++; }
        else { c.push_back(b[j]); j++; }
    }
    while (i < (int)a.size()) { c.push_back(a[i]); i++; }
    while (j < (int)b.size()) { c.push_back(b[j]); j++; }
    vector<int> ans;
    int n = (int)c.size(), p = 0;
    while (p < n) {
        int q = p;
        while (q < n && c[q] == c[p]) q++;
        if ((q - p) % 2 == 1) ans.push_back(c[p]);
        p = q;
    }
    return ans;
}`,
      py: `def merge_odd_frequency(a, b):
    # 先归并成有序数组，再按连续段统计出现次数，奇数次的留下
    c = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            c.append(a[i])
            i += 1
        else:
            c.append(b[j])
            j += 1
    while i < len(a):
        c.append(a[i])
        i += 1
    while j < len(b):
        c.append(b[j])
        j += 1
    ans = []
    n = len(c)
    p = 0
    while p < n:
        q = p
        while q < n and c[q] == c[p]:
            q += 1
        if (q - p) % 2 == 1:
            ans.append(c[p])
        p = q
    return ans`,
      idea: ["先把两个有序数组归并成一个非递减数组，重复元素都保留。", "归并后同一个值连续出现，所以用分组扫描量出每一段的长度。", "段长为奇数的值留下，偶数的值整体跳过——相当于把出现次数按奇偶性做筛选。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "归并后分组"
    },

    /* ---------------- 19. 多个有序数组中相同值的最大出现次数 ---------------- */
    {
      id: "tm-merge-mode-count",
      title: "多个有序数组中相同值的最大出现次数",
      difficulty: "简单",
      fn: "k_mode_count",
      params: [["mat", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定 `k` 个**各自非递减**的整数数组（放在二维数组 `mat` 里），把所有元素合在一起看，同一个值可能在多个数组里出现。请返回**某一个值的出现次数最大值**。`mat` 为空或所有行都为空时返回 `0`。",
      constraints: ["0 <= mat.length <= 4", "0 <= 每个数组长度 <= 6", "每个数组内部按非递减顺序排列", "-1000 <= 元素值 <= 1000"],
      points: ["把所有元素收集起来排序，同一个值就聚在一起了；数一数最长的一段有多长即可。"],
      notes: ["1 出现两次、2 出现两次、3 出现一次，最大出现次数是 2。", "两行分别只有 1 和 2，每个值都只出现一次，答案是 1。", "只有一行空数组，没有任何元素，答案是 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 4);
        const mat = [];
        for (let g = 0; g < rows; g++) {
          const len = r.int(0, 6);
          mat.push(sortedArr(r, len, i % 3 === 0 ? -2 : -30, i % 3 === 0 ? 2 : 30));
        }
        return [mat];
      },
      edges: [
        [[[1, 1, 2], [2, 3]]],
        [[[1], [2]]],
        [[]],
        [[[5, 5, 5], [5]]],
        [[[1, 2], [1, 2]]]
      ],
      cpp: `int k_mode_count(vector<vector<int>>& mat) {
    // 收集全部元素排序，同一个值聚在一起，最长的一段就是最大出现次数
    vector<int> all;
    for (auto& row : mat) {
        for (int x : row) all.push_back(x);
    }
    sort(all.begin(), all.end());
    int best = 0, cur = 0;
    for (int i = 0; i < (int)all.size(); i++) {
        if (i > 0 && all[i] == all[i - 1]) cur++;
        else cur = 1;
        if (cur > best) best = cur;
    }
    return best;
}`,
      py: `def k_mode_count(mat):
    # 收集全部元素排序，同一个值聚在一起，最长的一段就是最大出现次数
    allv = []
    for row in mat:
        for x in row:
            allv.append(x)
    allv.sort()
    best = 0
    cur = 0
    for i in range(len(allv)):
        if i > 0 and allv[i] == allv[i - 1]:
            cur += 1
        else:
            cur = 1
        if cur > best:
            best = cur
    return best`,
      idea: ["「相同值的最大出现次数」只关心频次，不关心顺序。", "把所有元素收集到一个数组里排序，相同的值就连续排在一起了。", "扫一遍数每段的长度，最长的那一段就是答案；空输入时答案自然保持 0。"],
      time: "O(N log N)",
      space: "O(N)",
      methodName: "排序计数"
    },

    /* ---------------- 20. 合并两个有序数组后的第k个不同值 ---------------- */
    {
      id: "tm-merge-kth-distinct",
      title: "合并后第k个不同的值",
      difficulty: "中等",
      fn: "merge_kth_distinct",
      params: [["a", "int[]"], ["b", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定两个**非递减**整数数组 `a`、`b` 和正整数 `k`，把它们合并成一个非递减数组后去重，返回其中第 `k` 个不同的值（`k` 从 1 开始）。如果不同值的个数不足 `k`，返回 `-1`。",
      constraints: ["0 <= a.length, b.length <= 30", "1 <= a.length + b.length <= 60", "1 <= k <= 8", "a、b 均已按非递减顺序排列"],
      points: ["归并时顺便去重：每放一个元素都和答案最后一个比较；不同值计数器数到 k 就返回。"],
      notes: ["合并去重后是 [1, 2, 3, 4]，第 3 个不同值是 3。", "合并去重后只有 [1]，k = 2 超出，返回 -1。", "合并去重后是 [5]，第 1 个不同值是 5。"],
      gen: function (r, i) {
        let n1 = r.int(0, 25), n2 = r.int(0, 25);
        if (n1 + n2 === 0) n1 = 1;
        const a = sortedArr(r, n1, i % 3 === 0 ? -3 : -1000, i % 3 === 0 ? 3 : 1000);
        const b = sortedArr(r, n2, i % 3 === 0 ? -3 : -1000, i % 3 === 0 ? 3 : 1000);
        return [a, b, r.int(1, 8)];
      },
      edges: [
        [[1, 1, 2, 3], [2, 4], 3],
        [[1], [1], 2],
        [[5], [], 1],
        [[0, 0], [0], 1],
        [[1, 3], [2], 4]
      ],
      cpp: `int merge_kth_distinct(vector<int>& a, vector<int>& b, int k) {
    // 归并时顺便去重，不同值计数器数到 k 就返回
    int i = 0, j = 0, cnt = 0, last = 0;
    bool has = false;
    while (i < (int)a.size() || j < (int)b.size()) {
        int v;
        if (j >= (int)b.size() || (i < (int)a.size() && a[i] <= b[j])) { v = a[i]; i++; }
        else { v = b[j]; j++; }
        if (has && v == last) continue;
        has = true;
        last = v;
        cnt++;
        if (cnt == k) return v;
    }
    return -1;
}`,
      py: `def merge_kth_distinct(a, b, k):
    # 归并时顺便去重，不同值计数器数到 k 就返回
    i = 0
    j = 0
    cnt = 0
    last = 0
    has = False
    while i < len(a) or j < len(b):
        if j >= len(b) or (i < len(a) and a[i] <= b[j]):
            v = a[i]
            i += 1
        else:
            v = b[j]
            j += 1
        if has and v == last:
            continue
        has = True
        last = v
        cnt += 1
        if cnt == k:
            return v
    return -1`,
      idea: ["合并后的数组有序，所以不同值在归并过程中天然是递增出现的。", "用一个变量记住上一次写出的值，当前值与之相同就跳过，这样就顺手完成了去重。", "不同值计数器每加一就和 `k` 比较，命中立刻返回；归并结束还没命中说明不同值不够，返回 `-1`。"],
      time: "O(n + m)",
      space: "O(1)",
      methodName: "归并去重"
    },

    /* ---------------- 21. 合并后前缀和达到总和一半的最早下标 ---------------- */
    {
      id: "tm-merge-half-prefix-index",
      title: "合并后前缀和达到总和一半的最早下标",
      difficulty: "中等",
      fn: "merge_half_prefix_index",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定两个**非递减**的非负整数数组 `a`、`b`，先把它们合并（重复保留）。设合并后数组的总和为 `S`（保证 `S > 0`），请返回最早的（从 0 开始）下标 `i`，使前 `i+1` 个元素之和不小于 `S / 2`。",
      constraints: ["0 <= a.length, b.length <= 25", "1 <= a.length + b.length <= 50", "0 <= a[i], b[i] <= 20", "保证总和大于 0"],
      points: ["前缀和的一半比较不用浮点：判断 `2 * 前缀和 >= 总和` 即可。归并后从头累加，第一次满足就返回下标。"],
      notes: ["合并后是 [1, 2, 3, 4]，总和 10，前缀和 1、3、6；到下标 2 时 6 * 2 >= 10，返回 2。", "合并后是 [1, 1]，总和 2，第一个元素就让 1 * 2 >= 2 成立，返回 0。", "合并后是 [0, 0, 3]，总和 3，到下标 2 时前缀和 3 才达一半，返回 2。"],
      gen: function (r, i) {
        const n1 = r.int(0, 22), n2 = r.int(0, 22);
        let a = sortedArr(r, n1, 0, 20);
        let b = sortedArr(r, n2, 0, 20);
        let total = 0;
        for (const x of a) total += x;
        for (const x of b) total += x;
        if (total === 0) a = [r.int(1, 20)];
        return [a, b];
      },
      edges: [
        [[1, 2], [3, 4]],
        [[1], [1]],
        [[3, 0], [0]],
        [[5], [5, 5]],
        [[0, 2], [1]]
      ],
      cpp: `int merge_half_prefix_index(vector<int>& a, vector<int>& b) {
    // 先归并，再用 2 * 前缀和 >= 总和 判断是否达到一半
    vector<int> c;
    int i = 0, j = 0;
    while (i < (int)a.size() && j < (int)b.size()) {
        if (a[i] <= b[j]) { c.push_back(a[i]); i++; }
        else { c.push_back(b[j]); j++; }
    }
    while (i < (int)a.size()) { c.push_back(a[i]); i++; }
    while (j < (int)b.size()) { c.push_back(b[j]); j++; }
    long long total = 0;
    for (int x : c) total += x;
    long long pre = 0;
    for (int p = 0; p < (int)c.size(); p++) {
        pre += c[p];
        if (2 * pre >= total) return p;
    }
    return (int)c.size() - 1;
}`,
      py: `def merge_half_prefix_index(a, b):
    # 先归并，再用 2 * 前缀和 >= 总和 判断是否达到一半
    c = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            c.append(a[i])
            i += 1
        else:
            c.append(b[j])
            j += 1
    while i < len(a):
        c.append(a[i])
        i += 1
    while j < len(b):
        c.append(b[j])
        j += 1
    total = 0
    for x in c:
        total += x
    pre = 0
    for p in range(len(c)):
        pre += c[p]
        if 2 * pre >= total:
            return p
    return len(c) - 1`,
      idea: ["先把两个有序数组合并成一个大数组，顺便求总和 `S`。", "再从头扫描累加前缀和，判断条件写成 `2 * 前缀和 >= S`，这样就避开了浮点数的比较。", "第一次满足条件的位置就是最早达到一半的下标。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "归并后前缀和"
    },

    /* ---------------- 22. 合并后取值在区间内的元素个数 ---------------- */
    {
      id: "tm-merge-range-count",
      title: "合并后取值在区间内的元素个数",
      difficulty: "中等",
      fn: "merge_range_count",
      params: [["a", "int[]"], ["b", "int[]"], ["range", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定两个**非递减**整数数组 `a`、`b`，以及一个长度为 2 的数组 `range = [lo, hi]`（`lo <= hi`）。把 `a`、`b` 合并（重复元素保留）后，返回取值落在闭区间 `[lo, hi]` 内的元素个数。",
      constraints: ["0 <= a.length, b.length <= 25", "range.length = 2 且 range[0] <= range[1]", "a、b 均已按非递减顺序排列", "-1000 <= a[i], b[i], range[j] <= 1000"],
      points: ["合并后数组有序，区间内的值一定连在一起；可以在归并时边放边数，也可以用二分找左右端点。"],
      notes: ["合并后是 [1, 2, 3, 4, 5]，在 [2, 4] 内的有 2、3、4，共 3 个。", "两个数组都为空，区间里什么也没有，返回 0。", "合并后是 [1, 1]，两个 1 都在 [1, 1] 内，返回 2。"],
      gen: function (r, i) {
        const n1 = r.int(0, 22), n2 = r.int(0, 22);
        const lo = r.int(-20, 20);
        const hi = r.int(lo, 20);
        const wide = i % 2 === 0;
        const a = sortedArr(r, n1, wide ? -1000 : -20, wide ? 1000 : 20);
        const b = sortedArr(r, n2, wide ? -1000 : -20, wide ? 1000 : 20);
        return [a, b, [lo, hi]];
      },
      edges: [
        [[1, 3, 5], [2, 4], [2, 4]],
        [[], [], [0, 0]],
        [[1], [1], [1, 1]],
        [[-5, 0], [5], [-1, 0]],
        [[2, 2, 2], [], [2, 2]]
      ],
      cpp: `int merge_range_count(vector<int>& a, vector<int>& b, vector<int>& range) {
    // 归并两个有序数组，边放边数落在 [lo, hi] 内的元素
    int lo = range[0], hi = range[1];
    int i = 0, j = 0, cnt = 0;
    while (i < (int)a.size() || j < (int)b.size()) {
        int v;
        if (j >= (int)b.size() || (i < (int)a.size() && a[i] <= b[j])) { v = a[i]; i++; }
        else { v = b[j]; j++; }
        if (v >= lo && v <= hi) cnt++;
    }
    return cnt;
}`,
      py: `def merge_range_count(a, b, range):
    # 归并两个有序数组，边放边数落在 [lo, hi] 内的元素
    lo = range[0]
    hi = range[1]
    i = 0
    j = 0
    cnt = 0
    while i < len(a) or j < len(b):
        if j >= len(b) or (i < len(a) and a[i] <= b[j]):
            v = a[i]
            i += 1
        else:
            v = b[j]
            j += 1
        if lo <= v <= hi:
            cnt += 1
    return cnt`,
      idea: ["合并后的数组有序，区间 `[lo, hi]` 内的元素在结果里一定是连续的一段。", "最直接的做法是边归并边判断：每取一个元素就检查它是否落在区间内并计数。", "数据规模更大时，可以分别对 `a`、`b` 用二分求 `lo`、`hi` 的位置，再算个数。"],
      time: "O(n + m)",
      space: "O(1)",
      methodName: "归并计数"
    },

    /* ---------------- 23. 合并后目标值首次出现的下标 ---------------- */
    {
      id: "tm-merge-first-target-index",
      title: "合并后目标值首次出现的下标",
      difficulty: "简单",
      fn: "merge_first_target_index",
      params: [["a", "int[]"], ["b", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定两个**非递减**整数数组 `a`、`b` 和一个整数 `target`，把它们合并成一个非递减数组后，返回 `target` 第一次出现的下标（从 0 开始）。如果 `target` 不在合并结果里，返回 `-1`。",
      constraints: ["0 <= a.length, b.length <= 25", "a、b 均已按非递减顺序排列", "-1000 <= a[i], b[i], target <= 1000"],
      points: ["合并时按顺序数下标，第一次遇到等于 target 的元素就返回当前下标，不用真的把数组合并出来。"],
      notes: ["合并后是 [1, 2, 3, 3]，第一个 3 的下标是 2。", "两个数组都为空，target = 5 找不到，返回 -1。", "合并后是 [1, 1]，第一个 1 的下标是 0。"],
      gen: function (r, i) {
        const n1 = r.int(0, 22), n2 = r.int(0, 22);
        const a = sortedArr(r, n1, -1000, 1000);
        const b = sortedArr(r, n2, -1000, 1000);
        let target;
        if (i % 3 === 0 && n1 + n2 > 0) {
          const all = a.concat(b);
          target = all[r.int(0, all.length - 1)];
        } else {
          target = r.int(-1000, 1000);
        }
        return [a, b, target];
      },
      edges: [
        [[1, 3], [2, 3], 3],
        [[], [], 5],
        [[1], [1], 1],
        [[2, 4], [], 3],
        [[-2], [0], 0]
      ],
      cpp: `int merge_first_target_index(vector<int>& a, vector<int>& b, int target) {
    // 归并时按顺序数下标，遇到 target 立刻返回当前下标
    int i = 0, j = 0, pos = 0;
    while (i < (int)a.size() || j < (int)b.size()) {
        int v;
        if (j >= (int)b.size() || (i < (int)a.size() && a[i] <= b[j])) { v = a[i]; i++; }
        else { v = b[j]; j++; }
        if (v == target) return pos;
        pos++;
    }
    return -1;
}`,
      py: `def merge_first_target_index(a, b, target):
    # 归并时按顺序数下标，遇到 target 立刻返回当前下标
    i = 0
    j = 0
    pos = 0
    while i < len(a) or j < len(b):
        if j >= len(b) or (i < len(a) and a[i] <= b[j]):
            v = a[i]
            i += 1
        else:
            v = b[j]
            j += 1
        if v == target:
            return pos
        pos += 1
    return -1`,
      idea: ["合并结果有序，`target` 第一次出现的位置就是归并过程中第一次取到 `target` 时的下标。", "用两个指针模拟归并，同时维护结果下标 `pos`；每取一个元素就和 `target` 比较。", "取到相等元素立即返回 `pos`；归并完都没有命中说明不存在，返回 `-1`。"],
      time: "O(n + m)",
      space: "O(1)",
      methodName: "模拟归并"
    },

    /* ---------------- 24. 合并三个有序数组 ---------------- */
    {
      id: "tm-merge-three-way",
      title: "把三个升序数组合并成升序数组",
      difficulty: "中等",
      fn: "merge_three_arrays",
      params: [["a", "int[]"], ["b", "int[]"], ["c", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定三个**非递减**整数数组 `a`、`b`、`c`，把它们合并成一个非递减数组并返回，重复元素全部保留。",
      constraints: ["0 <= a.length, b.length, c.length <= 18", "a、b、c 均已按非递减顺序排列", "-1000 <= 元素值 <= 1000"],
      points: ["三路归并：三个读指针同时比较，每轮取三者中最小的那个放走；某一路取完后剩下的直接接上。"],
      notes: ["三个数组的元素正好交错，合并后是 [1, 2, 3, 4, 5, 6]。", "三个数组都为空，返回空数组。", "三行各一个数，合并后是 [1, 2, 3]。"],
      gen: function (r, i) {
        const n1 = r.int(0, 15), n2 = r.int(0, 15), n3 = r.int(0, 15);
        const lo = i % 3 === 0 ? -5 : -1000;
        const hi = i % 3 === 0 ? 5 : 1000;
        return [sortedArr(r, n1, lo, hi), sortedArr(r, n2, lo, hi), sortedArr(r, n3, lo, hi)];
      },
      edges: [
        [[1, 4], [2, 5], [3, 6]],
        [[], [], []],
        [[1], [2], [3]],
        [[0, 0], [0], []],
        [[-1], [], [1]]
      ],
      cpp: `vector<int> merge_three_arrays(vector<int>& a, vector<int>& b, vector<int>& c) {
    // 三路归并：每轮在三个队头里挑最小的放走
    vector<int> ans;
    int i = 0, j = 0, k = 0;
    while (i < (int)a.size() || j < (int)b.size() || k < (int)c.size()) {
        int best = -1;
        int bv = 0;
        if (i < (int)a.size()) { best = 0; bv = a[i]; }
        if (j < (int)b.size() && (best < 0 || b[j] < bv)) { best = 1; bv = b[j]; }
        if (k < (int)c.size() && (best < 0 || c[k] < bv)) { best = 2; bv = c[k]; }
        if (best == 0) i++;
        else if (best == 1) j++;
        else k++;
        ans.push_back(bv);
    }
    return ans;
}`,
      py: `def merge_three_arrays(a, b, c):
    # 三路归并：每轮在三个队头里挑最小的放走
    ans = []
    i = 0
    j = 0
    k = 0
    while i < len(a) or j < len(b) or k < len(c):
        best = -1
        bv = 0
        if i < len(a):
            best = 0
            bv = a[i]
        if j < len(b) and (best < 0 or b[j] < bv):
            best = 1
            bv = b[j]
        if k < len(c) and (best < 0 or c[k] < bv):
            best = 2
            bv = c[k]
        if best == 0:
            i += 1
        elif best == 1:
            j += 1
        else:
            k += 1
        ans.append(bv)
    return ans`,
      idea: ["两路归并的比较逻辑推广到三路：每轮在三个队头里找最小值。", "用 `best` 记录最小值来自哪一路，再把那一路的指针前移。", "某一路耗尽后，其余两路继续按同样逻辑取，直到三路都取完。"],
      time: "O(n + m + p)",
      space: "O(n + m + p)",
      methodName: "三路归并"
    },

    /* ---------------- 25. 合并后最接近目标值的元素 ---------------- */
    {
      id: "tm-merge-closest-target",
      title: "合并后最接近目标值的元素",
      difficulty: "简单",
      fn: "merge_closest_target",
      params: [["a", "int[]"], ["b", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定两个**非递减**整数数组 `a`、`b` 和一个整数 `target`，把两个数组合并（重复保留），返回合并结果中与 `target` 的**差的绝对值最小**的那个值。如果有两个值到 `target` 的距离相同时，返回**较小**的那个值。保证合并结果至少有一个元素。",
      constraints: ["0 <= a.length, b.length <= 25", "1 <= a.length + b.length <= 50", "a、b 均已按非递减顺序排列", "-1000 <= a[i], b[i], target <= 1000"],
      points: ["合并后数组有序，从头扫一遍逐个比较距离即可；距离相同时再比较数值大小，取较小的。"],
      notes: ["合并后是 [1, 2, 3]，2 到 2 的距离是 0，返回 2。", "1 和 9 到 5 的距离都是 4，取较小的 1。", "合并结果只有 [10]，返回 10。"],
      gen: function (r, i) {
        let n1 = r.int(0, 22), n2 = r.int(0, 22);
        if (n1 + n2 === 0) n1 = 1;
        const lo = i % 3 === 0 ? -50 : -1000;
        const hi = i % 3 === 0 ? 50 : 1000;
        const a = sortedArr(r, n1, lo, hi);
        const b = sortedArr(r, n2, lo, hi);
        return [a, b, r.int(lo, hi)];
      },
      edges: [
        [[1, 3], [2], 2],
        [[1], [9], 5],
        [[], [10], 3],
        [[-5], [5], 0],
        [[1, 2], [8, 9], 5]
      ],
      cpp: `int merge_closest_target(vector<int>& a, vector<int>& b, int target) {
    // 先归并，再逐个比较与 target 的距离，距离相同取较小的值
    vector<int> c;
    int i = 0, j = 0;
    while (i < (int)a.size() && j < (int)b.size()) {
        if (a[i] <= b[j]) { c.push_back(a[i]); i++; }
        else { c.push_back(b[j]); j++; }
    }
    while (i < (int)a.size()) { c.push_back(a[i]); i++; }
    while (j < (int)b.size()) { c.push_back(b[j]); j++; }
    int best = c[0];
    int bestD = best > target ? best - target : target - best;
    for (int x : c) {
        int d = x > target ? x - target : target - x;
        if (d < bestD || (d == bestD && x < best)) {
            best = x;
            bestD = d;
        }
    }
    return best;
}`,
      py: `def merge_closest_target(a, b, target):
    # 先归并，再逐个比较与 target 的距离，距离相同取较小的值
    c = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            c.append(a[i])
            i += 1
        else:
            c.append(b[j])
            j += 1
    while i < len(a):
        c.append(a[i])
        i += 1
    while j < len(b):
        c.append(b[j])
        j += 1
    best = c[0]
    best_d = abs(best - target)
    for x in c:
        d = abs(x - target)
        if d < best_d or (d == best_d and x < best):
            best = x
            best_d = d
    return best`,
      idea: ["先把两个有序数组归并成一个非递减数组。", "从头到尾扫一遍，算出每个元素与 `target` 的距离，记录距离最小的那个值。", "距离并列时按题目要求取数值更小的那个，所以比较条件里要加上 `x < best`。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "归并后扫描"
    }
  ]
};
