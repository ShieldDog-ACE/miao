/* 喵站 · 题库 spec · 哈希表：映射与索引（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。本文件的主题是「值到下标 / 字符的映射」：
 * 建立索引后批量查询、首次 / 最后下标、双射判断、同构字符串、单词模式、通配模式匹配、
 * 字符替换映射、索引表重排与逆排列、名次映射、沿下标跳转找环等。
 * 每题任务与输入输出形状都不同，全部通过 check.js 的两语言逐条交叉验证。
 */
const ALPHA = "abcdefghijklmnopqrstuvwxyz";

/* 生成长度为 n 的 0..n-1 排列（用传入的确定性随机源洗牌） */
function permOf(r, n) {
  const a = [];
  for (let k = 0; k < n; k++) a.push(k);
  return r.shuffle(a);
}

module.exports = {
  topic: "哈希表",
  problems: [
    /* ---------------- 1 ---------------- */
    {
      id: "hm-first-index-queries",
      title: "值首次出现下标的批量查询",
      difficulty: "简单",
      fn: "first_index_queries",
      params: [["nums", "int[]"], ["queries", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和一组查询值 `queries`。请为 `nums` 建立「值 -> **首次出现下标**」的索引，然后按顺序回答每个查询：该值在 `nums` 中第一次出现的位置，没出现过则回答 `-1`。",
      constraints: ["0 <= nums.length <= 100", "1 <= queries.length <= 20", "-10^9 <= nums[i] <= 10^9", "-10^9 <= queries[i] <= 10^9"],
      notes: ["值 5 首次出现在下标 1，值 2 首次出现在下标 0，值 9 没出现过所以是 -1。", "数组为空，任何查询都返回 -1。", "两个 4 都查首次出现的位置，答案都是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        const nums = i % 3 === 0 ? r.arr(n, -5, 5) : r.arr(n, -1000000000, 1000000000);
        const q = r.int(1, 20);
        const queries = [];
        for (let k = 0; k < q; k++) {
          if (n > 0 && k % 2 === 0) queries.push(nums[r.int(0, n - 1)]);
          else queries.push(r.int(-6, 6));
        }
        return [nums, queries];
      },
      edges: [
        [[2, 5, 2, 7], [5, 2, 9]],
        [[], [3]],
        [[4], [4, 4]],
        [[1, 1, 2], [2, 1]],
        [[7, 8, 9], [9, 7]],
        [[-1, -1], [-1, 1]]
      ],
      cpp: `vector<int> first_index_queries(vector<int>& nums, vector<int>& queries) {
    // 先扫一遍数组，建立「值 -> 首次出现下标」的哈希索引
    map<int, int> first;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (first.count(nums[i]) == 0) first[nums[i]] = i;
    }
    // 每个查询直接查表，查不到就是 -1
    vector<int> out;
    for (int q : queries) {
        if (first.count(q)) out.push_back(first[q]);
        else out.push_back(-1);
    }
    return out;
}`,
      py: `def first_index_queries(nums, queries):
    # 先建立「值 -> 首次出现下标」的字典索引
    first = {}
    for i, x in enumerate(nums):
        if x not in first:
            first[x] = i
    # 逐个查询，字典里没有就回答 -1
    out = []
    for q in queries:
        if q in first:
            out.append(first[q])
        else:
            out.append(-1)
    return out`,
      idea: ["第一遍扫描时只记录每个值第一次出现的下标，后续重复出现直接跳过。", "每个查询变成一次哈希查表，整体从 O(n * q) 降到 O(n + q)。"],
      time: "O(n + q)",
      space: "O(n)",
      methodName: "一次扫描建索引"
    },

    /* ---------------- 2 ---------------- */
    {
      id: "hm-count-in-range-queries",
      title: "指定值在区间内的出现次数",
      difficulty: "中等",
      fn: "count_in_range_queries",
      params: [["nums", "int[]"], ["queries", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和若干查询，每个查询 `queries[k] = [l, r, v]` 问：值 `v` 在下标闭区间 `[l, r]` 中出现了多少次？请按查询顺序返回答案。",
      constraints: ["1 <= nums.length <= 60", "1 <= queries.length <= 15", "0 <= l <= r < nums.length", "-10^9 <= nums[i], v <= 10^9"],
      points: ["为每个值建一个「下标列表」，列表天然升序；区间内出现次数 = 第一个大于 r 的位置 - 第一个大于等于 l 的位置。"],
      notes: ["下标 0~4 里数字 1 出现在 0、2、4，共 3 次。", "只有下标 0 一个位置，5 出现 1 次。", "下标 0~2 中没有 9，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const nums = r.arr(n, -4, 4);
        const q = r.int(1, 15);
        const queries = [];
        for (let k = 0; k < q; k++) {
          const l = r.int(0, n - 1);
          const rr = r.int(l, n - 1);
          const v = i % 2 === 0 ? r.int(-4, 4) : r.int(-6, 6);
          queries.push([l, rr, v]);
        }
        return [nums, queries];
      },
      edges: [
        [[1, 2, 1, 3, 1], [[0, 4, 1]]],
        [[5], [[0, 0, 5]]],
        [[1, 2, 3], [[0, 2, 9]]],
        [[0, 0, 0], [[1, 2, 0]]],
        [[-1, 0, 1], [[0, 2, 0]]],
        [[4, 4, 4, 4], [[0, 1, 4], [2, 3, 4]]]
      ],
      cpp: `int lower_pos(vector<int>& v, int x) {
    // 手写二分：返回第一个 >= x 的位置
    int lo = 0, hi = (int)v.size();
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (v[mid] < x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

int upper_pos(vector<int>& v, int x) {
    // 手写二分：返回第一个 > x 的位置
    int lo = 0, hi = (int)v.size();
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (v[mid] <= x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

vector<int> count_in_range_queries(vector<int>& nums, vector<vector<int>>& queries) {
    // 按值建立「下标列表」索引，同一个值的下标天然升序
    map<int, vector<int>> pos;
    for (int i = 0; i < (int)nums.size(); i++) pos[nums[i]].push_back(i);
    vector<int> out;
    for (auto& q : queries) {
        int l = q[0], r = q[1], v = q[2];
        if (pos.count(v) == 0) { out.push_back(0); continue; }
        vector<int>& list = pos[v];
        // [l, r] 内的个数 = 第一个 > r 的位置 - 第一个 >= l 的位置
        out.push_back(upper_pos(list, r) - lower_pos(list, l));
    }
    return out;
}`,
      py: `def _lower_pos(v, x):
    # 手写二分：第一个 >= x 的位置
    lo, hi = 0, len(v)
    while lo < hi:
        mid = (lo + hi) // 2
        if v[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo


def _upper_pos(v, x):
    # 手写二分：第一个 > x 的位置
    lo, hi = 0, len(v)
    while lo < hi:
        mid = (lo + hi) // 2
        if v[mid] <= x:
            lo = mid + 1
        else:
            hi = mid
    return lo


def count_in_range_queries(nums, queries):
    # 按值把下标收进列表，列表天然升序
    pos = {}
    for i, x in enumerate(nums):
        if x not in pos:
            pos[x] = []
        pos[x].append(i)
    out = []
    for l, r, v in queries:
        p = pos.get(v)
        if p is None:
            out.append(0)
        else:
            out.append(_upper_pos(p, r) - _lower_pos(p, l))
    return out`,
      idea: ["建立「值 -> 出现下标列表」的索引，同一下标的先后顺序天然有序。", "对每个查询做两次二分：找到第一个 ≥ l 的位置和第一个 > r 的位置，两者之差就是区间内出现次数。"],
      time: "O(n + q log n)",
      space: "O(n)",
      methodName: "值到下标列表 + 二分"
    },

    /* ---------------- 3 ---------------- */
    {
      id: "hm-sum-last-indices",
      title: "不同值最后出现下标之和",
      difficulty: "简单",
      fn: "sum_last_indices",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "对整数数组 `nums` 中的每个**不同值**，记下它最后出现的下标，返回这些下标的总和。空数组没有任何不同值，返回 `0`。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["值 1 最后在下标 2，值 2 在下标 1，值 3 在下标 3，总和 2 + 1 + 3 = 6。", "空数组没有不同值，总和是 0。", "只有一个元素，它最后出现的下标是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        if (i % 4 === 0) return [r.arr(n, -3, 3)];
        if (i % 4 === 1) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 2) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, 7, 7)];
      },
      edges: [
        [[1, 2, 1, 3]],
        [[]],
        [[5]],
        [[7, 7, 7]],
        [[3, 1, 3, 1]],
        [[-1, -1]]
      ],
      cpp: `long long sum_last_indices(vector<int>& nums) {
    // 一遍扫描，用哈希表不断覆盖每个值最后出现的下标
    map<int, int> last;
    for (int i = 0; i < (int)nums.size(); i++) last[nums[i]] = i;
    // 把所有不同值的最后下标加起来
    long long total = 0;
    for (auto& kv : last) total += kv.second;
    return total;
}`,
      py: `def sum_last_indices(nums):
    # 一遍扫描，字典里不断覆盖每个值最后出现的下标
    last = {}
    for i, x in enumerate(nums):
        last[x] = i
    # 把每个不同值的最后下标累加
    total = 0
    for v in last.values():
        total += v
    return total`,
      idea: ["从左往右扫描，每遇到一个值就把它「最后出现的下标」更新成当前位置。", "扫描结束后，哈希表里每个键的值就是该值最后出现的下标，把它们全部相加即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希表覆盖"
    },

    /* ---------------- 4 ---------------- */
    {
      id: "hm-max-index-span",
      title: "相同值的最远下标距离",
      difficulty: "简单",
      fn: "max_index_span",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，对每个出现过至少两次的值，计算它**最后下标减首次下标**的距离。返回所有这些距离中的最大值；没有重复值时返回 `0`。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["值 1 首次在下标 0、最后在下标 2，距离是 2。", "空数组没有重复值，返回 0。", "三个数互不相同，没有重复值，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        if (i % 4 === 0) return [r.arr(n, -3, 3)];
        if (i % 4 === 1) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 2) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, 0, 0)];
      },
      edges: [
        [[1, 2, 1, 3]],
        [[]],
        [[1, 2, 3]],
        [[5, 5, 5]],
        [[4, 1, 4, 1, 4]],
        [[-1, 2, -1]]
      ],
      cpp: `int max_index_span(vector<int>& nums) {
    // first 记录每个值首次出现的下标，用当前下标减它就能得到跨度
    map<int, int> first;
    int best = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        int x = nums[i];
        if (first.count(x) == 0) first[x] = i;
        else {
            int d = i - first[x];
            if (d > best) best = d;
        }
    }
    return best;
}`,
      py: `def max_index_span(nums):
    # 记录每个值首次出现的下标，遇到重复值时算一次跨度
    first = {}
    best = 0
    for i, x in enumerate(nums):
        if x not in first:
            first[x] = i
        else:
            d = i - first[x]
            if d > best:
                best = d
    return best`,
      idea: ["只用记住每个值「首次出现」的位置。", "再次遇到同一个值时，当前下标减去首次下标就是这一对的距离；扫完取最大值。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "首次下标 + 扫一遍"
    },

    /* ---------------- 5 ---------------- */
    {
      id: "hm-first-index-by-value-order",
      title: "按值升序输出首次出现的下标",
      difficulty: "简单",
      fn: "first_index_sorted_by_value",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums`，先按**值从小到大**列出所有出现过的不同值，再依次输出每个值的**首次出现下标**。空数组返回空数组。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["不同值从小到大是 1、2、3，它们的首次下标分别是 1、2、0。", "空数组没有不同值，返回空数组。", "只有一个值时，输出它唯一次出现位置 0。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        if (i % 3 === 0) return [r.arr(n, -4, 4)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[3, 1, 2, 1]],
        [[]],
        [[5]],
        [[2, 2, 2]],
        [[-1, 0, 1]],
        [[9, 3, 9, 3, 1]]
      ],
      cpp: `vector<int> first_index_sorted_by_value(vector<int>& nums) {
    // 值 -> 首次下标；同时把出现过的值收集起来，最后排序后按值升序输出
    map<int, int> first;
    vector<int> vals;
    for (int i = 0; i < (int)nums.size(); i++) {
        int x = nums[i];
        if (first.count(x) == 0) {
            first[x] = i;
            vals.push_back(x);
        }
    }
    sort(vals.begin(), vals.end());
    vector<int> out;
    for (int v : vals) out.push_back(first[v]);
    return out;
}`,
      py: `def first_index_sorted_by_value(nums):
    # 值 -> 首次下标；最后按值排序输出下标
    first = {}
    for i, x in enumerate(nums):
        if x not in first:
            first[x] = i
    out = []
    for v in sorted(first.keys()):
        out.append(first[v])
    return out`,
      idea: ["建立「值 -> 首次出现下标」的映射。", "把键按值升序排好（C++ 的 map 天然有序，Python 用 sorted），按这个顺序输出对应的下标。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "有序键索引"
    },

    /* ---------------- 6 ---------------- */
    {
      id: "hm-count-value-queries",
      title: "按值批量查询出现次数",
      difficulty: "简单",
      fn: "count_value_queries",
      params: [["nums", "int[]"], ["queries", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和一组查询值 `queries`。先统计每个值的**出现次数**建成索引，再按顺序回答每个查询值出现了多少次（没出现过就是 `0`）。",
      constraints: ["0 <= nums.length <= 100", "1 <= queries.length <= 20", "-10^9 <= nums[i], queries[i] <= 10^9"],
      notes: ["1 出现 2 次，3 没出现过，所以答案是 2 和 0。", "空数组里任何值都出现 0 次。", "5 出现了 3 次，两次查询都回答 3。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        const nums = i % 2 === 0 ? r.arr(n, -5, 5) : r.arr(n, -1000000000, 1000000000);
        const q = r.int(1, 20);
        const queries = [];
        for (let k = 0; k < q; k++) {
          if (n > 0 && k % 3 === 0) queries.push(nums[r.int(0, n - 1)]);
          else queries.push(r.int(-6, 6));
        }
        return [nums, queries];
      },
      edges: [
        [[1, 2, 1], [1, 3]],
        [[], [1]],
        [[5, 5, 5], [5, 5]],
        [[-1, 0, -1], [0, -1]],
        [[2, 2, 3], [3, 3, 2]]
      ],
      cpp: `vector<int> count_value_queries(vector<int>& nums, vector<int>& queries) {
    // 先统计频次建成索引：值 -> 出现次数
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    vector<int> out;
    for (int q : queries) {
        if (cnt.count(q)) out.push_back(cnt[q]);
        else out.push_back(0);
    }
    return out;
}`,
      py: `def count_value_queries(nums, queries):
    # 先统计频次：值 -> 出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    # 每个查询一次查表
    out = []
    for q in queries:
        out.append(cnt.get(q, 0))
    return out`,
      idea: ["一次遍历统计每个值的出现次数。", "之后每个查询只是一次哈希查表，缺省答案按 0 处理。"],
      time: "O(n + q)",
      space: "O(n)",
      methodName: "频次索引"
    },

    /* ---------------- 7 ---------------- */
    {
      id: "hm-bijection-two-arrays",
      title: "两个数组是否构成双射",
      difficulty: "中等",
      fn: "is_bijection",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "bool",
      cases: 32,
      intro: "给定两个长度相同的整数数组 `a` 和 `b`，它们在下标 `i` 处形成映射 `a[i] -> b[i]`。判断这个映射是不是**双射**：每个 `a` 中的值只对应一个 `b` 中的值，并且没有两个不同的 `a` 值对应同一个 `b` 值。",
      constraints: ["0 <= a.length = b.length <= 80", "-10^9 <= a[i], b[i] <= 10^9"],
      notes: ["1->4、2->5、3->6 互不冲突，而且是两个方向都唯一，是双射。", "两个 1 都映射到 3，一个值对应了多个值，不是双射。", "长度不同，根本构不成映射，返回 false。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, -5, 5), r.arr(n, -5, 5)];
        if (mode === 1) {
          const pool = permOf(r, 60);
          const a = pool.slice(0, n).map(function (x) { return x - 30; });
          const b = permOf(r, 60).slice(0, n).map(function (x) { return x - 30; });
          return [a, b];
        }
        if (mode === 2) {
          const pool = permOf(r, 60);
          const a = pool.slice(0, n).map(function (x) { return x - 30; });
          const b = permOf(r, 60).slice(0, n).map(function (x) { return x - 30; });
          if (n >= 2) b[r.int(0, n - 1)] = b[r.int(0, n - 1)];
          return [a, b];
        }
        return [r.arr(n, 0, 1), r.arr(n, 0, 1)];
      },
      edges: [
        [[1, 2, 3], [4, 5, 6]],
        [[1, 1, 2], [3, 3, 4]],
        [[1, 2], [1, 1]],
        [[1, 2, 3], [1, 1, 2]],
        [[], []],
        [[5], [9]]
      ],
      cpp: `bool is_bijection(vector<int>& a, vector<int>& b) {
    // 双射要两个方向都唯一：a->b 不能一对多，b->a 也不能一对多
    if (a.size() != b.size()) return false;
    map<int, int> fwd, bwd;
    for (int i = 0; i < (int)a.size(); i++) {
        int x = a[i], y = b[i];
        if (fwd.count(x)) { if (fwd[x] != y) return false; }
        else fwd[x] = y;
        if (bwd.count(y)) { if (bwd[y] != x) return false; }
        else bwd[y] = x;
    }
    return true;
}`,
      py: `def is_bijection(a, b):
    # 长度必须相同；两个方向都要检查唯一性
    if len(a) != len(b):
        return False
    fwd = {}
    bwd = {}
    for x, y in zip(a, b):
        if x in fwd:
            if fwd[x] != y:
                return False
        else:
            fwd[x] = y
        if y in bwd:
            if bwd[y] != x:
                return False
        else:
            bwd[y] = x
    return True`,
      idea: ["同时维护两个哈希表：`a` 的值到 `b` 的值，以及 `b` 的值回到 `a` 的值。", "任何一个方向上出现「同一个键对应两个不同值」都立刻判否；全部通过就是双射。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "双向映射表"
    },

    /* ---------------- 8 ---------------- */
    {
      id: "hm-is-isomorphic",
      title: "判断两个字符串是否同构",
      difficulty: "中等",
      fn: "is_isomorphic",
      params: [["s", "string"], ["t", "string"]],
      ret: "bool",
      cases: 32,
      intro: "给定两个只含小写字母的字符串 `s` 和 `t`，判断它们是否**同构**：`s` 中每个字符都能被唯一替换成 `t` 中对应位置的字符，并且不同字符不能替换成同一个字符。",
      constraints: ["0 <= s.length, t.length <= 100", "s、t 只含小写字母"],
      notes: ["e->a、g->d、g->d，映射一致且没有两个字母抢同一个目标，同构。", "f->b、o->a、o->r 中 o 对上了两个不同字符，不同构。", "p->t、a->i、p->t、e->l、r->e 映射一致，同构。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        const mode = i % 3;
        if (mode === 0) {
          const s = r.str(n, "abc");
          const tgt = r.shuffle(["x", "y", "z"]);
          const mp = { a: tgt[0], b: tgt[1], c: tgt[2] };
          let t = "";
          for (let k = 0; k < s.length; k++) t += mp[s[k]];
          return [s, t];
        }
        if (mode === 1) return [r.str(n, "abc"), r.str(n, "xyz")];
        const s = r.str(n, "ab");
        const mp = r.next() < 0.5 ? { a: "p", b: "q" } : { a: "q", b: "p" };
        let t = "";
        for (let k = 0; k < s.length; k++) t += mp[s[k]];
        if (t.length > 0) t = t.slice(0, t.length - 1) + (t[t.length - 1] === "p" ? "q" : "p");
        return [s, t];
      },
      edges: [
        ["egg", "add"],
        ["foo", "bar"],
        ["paper", "title"],
        ["", ""],
        ["ab", "aa"],
        ["badc", "baba"]
      ],
      cpp: `bool is_isomorphic(string& s, string& t) {
    // 同构要求「字符 -> 字符」在两个方向上都唯一
    if (s.size() != t.size()) return false;
    map<char, char> fwd, bwd;
    for (int i = 0; i < (int)s.size(); i++) {
        char x = s[i], y = t[i];
        if (fwd.count(x)) { if (fwd[x] != y) return false; }
        else fwd[x] = y;
        if (bwd.count(y)) { if (bwd[y] != x) return false; }
        else bwd[y] = x;
    }
    return true;
}`,
      py: `def is_isomorphic(s, t):
    # 两个方向都必须是唯一映射
    if len(s) != len(t):
        return False
    fwd = {}
    bwd = {}
    for x, y in zip(s, t):
        if x in fwd:
            if fwd[x] != y:
                return False
        else:
            fwd[x] = y
        if y in bwd:
            if bwd[y] != x:
                return False
        else:
            bwd[y] = x
    return True`,
      idea: ["同构本质是两个字符集之间的双射，所以和「双射判断」是同一套双向映射表。", "边扫边检查：`s[i]` 之前若已经映射到别的字符，或者 `t[i]` 之前已经被别的字符占用，就不同构。"],
      time: "O(n)",
      space: "O(|Σ|)",
      methodName: "双向字符映射"
    },

    /* ---------------- 9 ---------------- */
    {
      id: "hm-word-pattern-match",
      title: "单词模式匹配",
      difficulty: "中等",
      fn: "word_pattern",
      params: [["pattern", "string"], ["words", "string[]"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个只含小写字母的模式串 `pattern` 和字符串数组 `words`，判断 `words` 是否符合这个模式：`pattern` 中每个字母对应 `words` 里一个固定单词，相同字母必须对应同一个单词，不同字母必须对应不同单词，且两者长度相同。",
      constraints: ["1 <= pattern.length <= 20", "1 <= words.length <= 20", "words.length == pattern.length", "pattern 只含小写字母", "words[i] 只含小写字母且长度 1~5"],
      points: ["和「同构字符串」是同一个双向唯一映射的思路，只是映射的另一端从字符换成了整个单词。"],
      notes: ["a->red、b->blue，两个 a 都对应 red、两个 b 都对应 blue，符合模式。", "第一个 b 对应 blue，第二个 b 却对应 green，同一个字母对应了两个单词，不符合。", "a 出现了两次但都对应 aa，映射一致，符合模式。"],
      gen: function (r, i) {
        const m = r.int(1, 20);
        const mode = i % 3;
        const pattern = r.str(m, "abc");
        if (mode === 1) {
          const words = [];
          for (let k = 0; k < m; k++) words.push(r.str(r.int(1, 4), "xy"));
          return [pattern, words];
        }
        /* 为 pattern 里出现的每个不同字母准备一个互不相同的单词 */
        const letters = [];
        for (let k = 0; k < m; k++) if (letters.indexOf(pattern[k]) < 0) letters.push(pattern[k]);
        const pool = [];
        let guard = 0;
        while (pool.length < letters.length && guard < 200) {
          guard++;
          const w = r.str(r.int(1, 4), "pqr");
          if (pool.indexOf(w) < 0) pool.push(w);
        }
        const words = [];
        for (let k = 0; k < m; k++) words.push(pool[letters.indexOf(pattern[k])]);
        if (mode === 2 && words.length > 0) {
          const at = r.int(0, words.length - 1);
          words[at] = r.str(r.int(1, 4), "pqr");
        }
        return [pattern, words];
      },
      edges: [
        ["abba", ["red", "blue", "blue", "red"]],
        ["abba", ["red", "blue", "blue", "green"]],
        ["a", ["aa"]],
        ["ab", ["a", "a"]],
        ["abc", ["a", "b", "c"]],
        ["aa", ["x", "x"]]
      ],
      cpp: `bool word_pattern(string& pattern, vector<string>& words) {
    // pattern 的字母与 words 的单词必须构成双向唯一映射
    if (pattern.size() != words.size()) return false;
    map<char, string> fwd;
    map<string, char> bwd;
    for (int i = 0; i < (int)pattern.size(); i++) {
        char p = pattern[i];
        string& w = words[i];
        if (fwd.count(p)) { if (fwd[p] != w) return false; }
        else fwd[p] = w;
        if (bwd.count(w)) { if (bwd[w] != p) return false; }
        else bwd[w] = p;
    }
    return true;
}`,
      py: `def word_pattern(pattern, words):
    # 字母 -> 单词、单词 -> 字母 两张表同时维护
    if len(pattern) != len(words):
        return False
    fwd = {}
    bwd = {}
    for p, w in zip(pattern, words):
        if p in fwd:
            if fwd[p] != w:
                return False
        else:
            fwd[p] = w
        if w in bwd:
            if bwd[w] != p:
                return False
        else:
            bwd[w] = p
    return True`,
      idea: ["把「字母」和「单词」当成两个集合，问题就是判断对应关系是不是双射。", "正向表和反向表都要维护，任何一侧出现冲突就返回 `false`。"],
      time: "O(n * L)",
      space: "O(n * L)",
      methodName: "双向映射"
    },

    /* ---------------- 10 ---------------- */
    {
      id: "hm-wildcard-pattern-starts",
      title: "点通配模式的所有匹配起点",
      difficulty: "简单",
      fn: "wildcard_pattern_starts",
      params: [["s", "string"], ["p", "string"]],
      ret: "int[]",
      cases: 32,
      intro: "给定字符串 `s` 和模式串 `p`（都只含小写字母），`p` 中的 `.` 可以匹配**任意单个字符**，其他字符必须完全相同。找出 `s` 中所有让长度为 `p.length` 的子串与 `p` 完全匹配的起始下标，按升序返回；`p` 比 `s` 长时返回空数组。",
      constraints: ["0 <= s.length <= 100", "1 <= p.length <= 10", "s 只含小写字母", "p 只含小写字母与 `.`"],
      notes: ["下标 0 处的 abc 与下标 3 处的 abc 都能被 a.c 匹配。", "两个 . 能匹配任意长度 2 的子串，所以起点是 0 和 1。", "p 比 s 长，一个起点都放不下。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        const m = r.int(1, 10);
        const s = r.str(n, "abc");
        const mode = i % 3;
        if (mode === 0 && n >= m) {
          const st = r.int(0, n - m);
          const seg = s.slice(st, st + m);
          let p = "";
          for (let k = 0; k < seg.length; k++) p += r.next() < 0.35 ? "." : seg[k];
          return [s, p];
        }
        if (mode === 1) return [s, r.str(m, "abc.")];
        return [s, r.str(m, "abc")];
      },
      edges: [
        ["abcabc", "a.c"],
        ["abc", ".."],
        ["", "a"],
        ["abc", "abc"],
        ["aaa", "a."],
        ["abab", ".b"]
      ],
      cpp: `vector<int> wildcard_pattern_starts(string& s, string& p) {
    // 枚举每个起点，逐位比较；. 视为与任何字符都相等
    vector<int> out;
    int n = (int)s.size(), m = (int)p.size();
    if (m == 0 || m > n) return out;
    for (int st = 0; st + m <= n; st++) {
        bool ok = true;
        for (int j = 0; j < m; j++) {
            if (p[j] != '.' && p[j] != s[st + j]) { ok = false; break; }
        }
        if (ok) out.push_back(st);
    }
    return out;
}`,
      py: `def wildcard_pattern_starts(s, p):
    # 枚举起点逐位比较，. 与任何字符都算匹配
    out = []
    n, m = len(s), len(p)
    if m == 0 or m > n:
        return out
    for st in range(n - m + 1):
        ok = True
        for j in range(m):
            if p[j] != '.' and p[j] != s[st + j]:
                ok = False
                break
        if ok:
            out.append(st)
    return out`,
      idea: ["模式串长度固定，所以起点只有 `n - m + 1` 个。", "对每个起点逐位比较，`.` 直接视为匹配；全部位置对上就记录这个起点。"],
      time: "O(n * m)",
      space: "O(1)",
      methodName: "逐起点比较"
    },

    /* ---------------- 11 ---------------- */
    {
      id: "hm-decode-by-char-map",
      title: "按字母映射表解码字符串",
      difficulty: "简单",
      fn: "decode_by_char_map",
      params: [["s", "string"], ["mp", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s` 和一张长度恰好为 26 的映射表 `mp`：字母表第 `k` 个字母（从 `a` 起）解码后变成 `mp[k]`。请按表把 `s` 逐个字符替换，返回解码结果。保证 `mp` 是 a~z 的一个排列。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母", "mp 长度为 26，且是 a~z 的一个排列"],
      notes: ["这张表把 a 换成 b、b 换成 c、c 换成 d，所以 abc 解码成 bcd。", "空串解码后还是空串。", "z 在表里对应 a，a 对应 b，所以 za 解码成 ab。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        const mp = r.shuffle(ALPHA.split("")).join("");
        const s = r.str(n, i % 2 === 0 ? "abcdefgh" : ALPHA);
        return [s, mp];
      },
      edges: [
        ["abc", "bcdefghijklmnopqrstuvwxyza"],
        ["", "bcdefghijklmnopqrstuvwxyza"],
        ["za", "bcdefghijklmnopqrstuvwxyza"],
        ["hello", "abcdefghijklmnopqrstuvwxyz"],
        ["abc", "zyxwvutsrqponmlkjihgfedcba"]
      ],
      cpp: `string decode_by_char_map(string& s, string& mp) {
    // 用字母表建立「字符 -> 下标」的索引，再把下标换成映射表里的新字符
    string A = "abcdefghijklmnopqrstuvwxyz";
    map<char, int> idx;
    for (int k = 0; k < 26; k++) idx[A[k]] = k;
    string out = "";
    for (char ch : s) out.push_back(mp[idx[ch]]);
    return out;
}`,
      py: `def decode_by_char_map(s, mp):
    # 第 k 个字母换成 mp[k]
    out = ""
    for ch in s:
        out += mp[ord(ch) - ord('a')]
    return out`,
      idea: ["映射表就是一张「下标 -> 替换字符」的哈希表。", "遍历 `s`，把每个字母换算成它在字母表里的下标，再用这个下标去映射表里取新字符。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "查表替换"
    },

    /* ---------------- 12 ---------------- */
    {
      id: "hm-inverse-char-map",
      title: "求字母映射表的逆映射",
      difficulty: "中等",
      fn: "inverse_char_map",
      params: [["mp", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一张长度恰好为 26 的字母映射表 `mp`（保证是 a~z 的一个排列）：字母表第 `k` 个字母映射成 `mp[k]`。请返回它的**逆映射表**：新的第 `k` 个字母应当是在 `mp` 里映射结果恰好为第 `k` 个字母的那个字母。",
      constraints: ["mp 长度为 26", "mp 是 a~z 的一个排列，全部为小写字母"],
      notes: ["这张表交换了 a 和 b，其余不变；交换的逆映射还是它自己。", "这张表把每个字母都往后挪一位，逆映射就是每个字母都往前挪一位。", "恒等映射的逆映射仍是恒等映射。"],
      gen: function (r, i) {
        return [r.shuffle(ALPHA.split("")).join("")];
      },
      edges: [
        ["bacdefghijklmnopqrstuvwxyz"],
        ["bcdefghijklmnopqrstuvwxyza"],
        ["abcdefghijklmnopqrstuvwxyz"],
        ["cabdefghijklmnopqrstuvwxyz"],
        ["zyxwvutsrqponmlkjihgfedcba"]
      ],
      cpp: `string inverse_char_map(string& mp) {
    // idx[ch] 是字符在字母表里的下标；逆表就是把 mp[k] 放回它的下标位置
    string A = "abcdefghijklmnopqrstuvwxyz";
    map<char, int> idx;
    for (int k = 0; k < 26; k++) idx[A[k]] = k;
    string inv = "";
    for (int k = 0; k < 26; k++) inv.push_back(A[k]);
    for (int k = 0; k < 26; k++) inv[idx[mp[k]]] = A[k];
    return inv;
}`,
      py: `def inverse_char_map(mp):
    # 原表把 a+k 映射到 mp[k]，逆表的 inv[mp[k]] 就要写回 a+k
    inv = ['?'] * 26
    for k in range(26):
        inv[ord(mp[k]) - ord('a')] = chr(ord('a') + k)
    return ''.join(inv)`,
      idea: ["逆映射的定义是：如果原表把 `x` 映射到 `y`，逆表就把 `y` 映射回 `x`。", "遍历原表的 26 个位置，把「结果字母」当新下标、把「原字母」当值填进逆表。"],
      time: "O(|Σ|)",
      space: "O(|Σ|)",
      methodName: "反向填表"
    },

    /* ---------------- 13 ---------------- */
    {
      id: "hm-is-char-map-bijective",
      title: "判断字母映射表是否为双射",
      difficulty: "简单",
      fn: "is_char_map_bijective",
      params: [["mp", "string"]],
      ret: "bool",
      cases: 32,
      intro: "给定一张长度为 26、只含小写字母的映射表 `mp`。它表示字母表第 `k` 个字母映射到 `mp[k]`。判断这个映射是不是**双射**：即 a~z 每个字母都在表里恰好出现一次。",
      constraints: ["mp 长度为 26", "mp 只含小写字母"],
      notes: ["a~z 每个字母各出现一次，是双射。", "字母 a 出现了两次而 z 一次都没出现，不是双射。", "交换 a 和 b 后其余不变，仍然是双射。"],
      gen: function (r, i) {
        const mode = i % 3;
        if (mode === 0) return [r.shuffle(ALPHA.split("")).join("")];
        if (mode === 1) {
          const arr = r.shuffle(ALPHA.split(""));
          arr[0] = arr[1];
          return [arr.join("")];
        }
        let s = "";
        for (let k = 0; k < 26; k++) s += ALPHA[r.int(0, 25)];
        return [s];
      },
      edges: [
        ["abcdefghijklmnopqrstuvwxyz"],
        ["abcdefghijklmnopqrstuvwxya"],
        ["bacdefghijklmnopqrstuvwxyz"],
        ["zzzzzzzzzzzzzzzzzzzzzzzzzz"],
        ["abcdefghijklmnopqrstuvwxyy"]
      ],
      cpp: `bool is_char_map_bijective(string& mp) {
    // 双射等价于 26 个字母每个恰好出现一次；用字母表索引把字符换算成计数下标
    string A = "abcdefghijklmnopqrstuvwxyz";
    map<char, int> idx;
    for (int k = 0; k < 26; k++) idx[A[k]] = k;
    vector<int> cnt;
    for (int k = 0; k < 26; k++) cnt.push_back(0);
    for (char ch : mp) {
        if (idx.count(ch) == 0) return false;
        cnt[idx[ch]]++;
    }
    for (int k = 0; k < 26; k++) if (cnt[k] != 1) return false;
    return true;
}`,
      py: `def is_char_map_bijective(mp):
    # 双射等价于 26 个字母每个恰好出现一次
    cnt = [0] * 26
    for ch in mp:
        if ch < 'a' or ch > 'z':
            return False
        cnt[ord(ch) - ord('a')] += 1
    for k in range(26):
        if cnt[k] != 1:
            return False
    return True`,
      idea: ["长度为 26 的双射，正好对应「26 个不同的目标字母」。", "用计数数组统计每个字母出现几次，任何计数不是 1 就说明有重复或缺失，返回 `false`。"],
      time: "O(|Σ|)",
      space: "O(|Σ|)",
      methodName: "计数校验"
    },

    /* ---------------- 14 ---------------- */
    {
      id: "hm-number-to-letters",
      title: "数字编号翻译成字母串",
      difficulty: "简单",
      fn: "number_to_letters",
      params: [["nums", "int[]"]],
      ret: "string",
      cases: 32,
      intro: "给定一个整数数组 `nums`，其中每个元素都是 `1` 到 `26` 之间的编号，约定 `1 -> a`、`2 -> b`、……、`26 -> z`。请把所有编号按顺序翻译成字母并拼成一个字符串返回。",
      constraints: ["0 <= nums.length <= 100", "1 <= nums[i] <= 26"],
      notes: ["1、2、3 分别对应 a、b、c，拼成 abc。", "26 对应 z。", "空数组翻译后是空串。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        if (i % 3 === 0) return [r.arr(n, 1, 26)];
        if (i % 3 === 1) return [r.arr(n, 1, 3)];
        return [r.arr(n, 25, 26)];
      },
      edges: [
        [[1, 2, 3]],
        [[26]],
        [[]],
        [[1, 1, 2]],
        [[25, 26]]
      ],
      cpp: `string number_to_letters(vector<int>& nums) {
    // 编号 1..26 直接取字母表里对应位置的字母
    string A = "abcdefghijklmnopqrstuvwxyz";
    string out = "";
    for (int x : nums) out.push_back(A[x - 1]);
    return out;
}`,
      py: `def number_to_letters(nums):
    # 编号 1..26 对应 a..z
    out = ""
    for x in nums:
        out += chr(ord('a') + x - 1)
    return out`,
      idea: ["编号到字母是一张固定的映射表：`a` 的 ASCII 码加上 `x - 1`。", "遍历数组逐个换算并追加到结果字符串。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "偏移映射"
    },

    /* ---------------- 15 ---------------- */
    {
      id: "hm-indices-equal-value",
      title: "找出所有值等于下标的元素位置",
      difficulty: "简单",
      fn: "indices_equal_value",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums`，下标从 `0` 开始。请找出所有满足 `nums[i] == i` 的下标 `i`，按升序返回；没有就返回空数组。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["下标 0 的值是 0、下标 2 的值是 2、下标 3 的值是 3、下标 4 的值是 4，都相等。", "空数组没有任何下标，返回空数组。", "只有一个元素且它等于 1 而不是 0，没有满足条件的下标。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        const mode = i % 3;
        if (mode === 0) return [r.arr(n, -5, 5)];
        if (mode === 1) {
          const v = r.arr(n, -5, 5);
          for (let k = 0; k < n; k++) if (r.next() < 0.5) v[k] = k;
          return [v];
        }
        return [r.arr(n, -1000, 1000)];
      },
      edges: [
        [[0, 2, 2, 3, 4]],
        [[]],
        [[1]],
        [[0]],
        [[5, 1, 2]],
        [[-1, 0, 2, 3, 5]]
      ],
      cpp: `vector<int> indices_equal_value(vector<int>& nums) {
    // 直接扫一遍，值等于下标就把这个下标收进答案
    vector<int> out;
    for (int i = 0; i < (int)nums.size(); i++) if (nums[i] == i) out.push_back(i);
    return out;
}`,
      py: `def indices_equal_value(nums):
    # 扫一遍收集 nums[i] == i 的下标
    out = []
    for i, x in enumerate(nums):
        if x == i:
            out.append(i)
    return out`,
      idea: ["下标本身就能当「索引键」用，逐个比较 `nums[i]` 与 `i` 即可。", "按升序扫描天然保证结果也是升序。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次扫描"
    },

    /* ---------------- 16 ---------------- */
    {
      id: "hm-reorder-by-index",
      title: "按索引表重排数组",
      difficulty: "简单",
      fn: "reorder_by_index",
      params: [["nums", "int[]"], ["idx", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和一个 0 到 `n-1` 的排列 `idx`（`n` 为数组长度）。请构造新数组，使第 `i` 个元素等于 `nums[idx[i]]`，返回这个重排后的数组。",
      constraints: ["0 <= nums.length = idx.length <= 100", "idx 是 0..n-1 的一个排列", "-10^9 <= nums[i] <= 10^9"],
      notes: ["索引表告诉新数组依次取原数组的 2、0、1 号元素，得到 30、10、20。", "只有一个元素，重排后不变。", "空数组重排后仍是空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 48);
        return [r.arr(n, -1000, 1000), permOf(r, n)];
      },
      edges: [
        [[10, 20, 30], [2, 0, 1]],
        [[5], [0]],
        [[], []],
        [[1, 2, 3], [0, 1, 2]],
        [[7, 8], [1, 0]],
        [[-1, -2, -3], [1, 2, 0]]
      ],
      cpp: `vector<int> reorder_by_index(vector<int>& nums, vector<int>& idx) {
    // 新数组第 i 位取原数组的 idx[i] 号元素
    vector<int> out;
    for (int i = 0; i < (int)idx.size(); i++) out.push_back(nums[idx[i]]);
    return out;
}`,
      py: `def reorder_by_index(nums, idx):
    # 新数组第 i 位取 nums[idx[i]]
    return [nums[k] for k in idx]`,
      idea: ["索引表就是一个「位置 -> 原来位置」的映射。", "按索引表依次到原数组取数、依次放进新数组即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "按表取值"
    },

    /* ---------------- 17 ---------------- */
    {
      id: "hm-inverse-permutation",
      title: "求索引表的逆排列",
      difficulty: "中等",
      fn: "inverse_permutation",
      params: [["idx", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个 0 到 `n-1` 的排列 `idx`。请返回它的**逆排列** `inv`：满足 `inv[idx[i]] == i` 的那个排列，也就是把「原来排在哪」和「现在排在哪」互换。",
      constraints: ["0 <= idx.length <= 100", "idx 是 0..n-1 的一个排列"],
      notes: ["按定义 inv[2]=0、inv[0]=1、inv[1]=2，所以逆排列是 1、2、0。", "只有一个元素，逆排列还是它自己。", "空数组的逆排列仍是空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        return [permOf(r, n)];
      },
      edges: [
        [[2, 0, 1]],
        [[0]],
        [[]],
        [[0, 1, 2]],
        [[1, 0]],
        [[3, 0, 2, 1]]
      ],
      cpp: `vector<int> inverse_permutation(vector<int>& idx) {
    // 逆排列：inv[idx[i]] = i，逐位回填
    int n = (int)idx.size();
    vector<int> out(n, 0);
    for (int i = 0; i < n; i++) out[idx[i]] = i;
    return out;
}`,
      py: `def inverse_permutation(idx):
    # 逆排列：inv[idx[i]] = i
    n = len(idx)
    out = [0] * n
    for i in range(n):
        out[idx[i]] = i
    return out`,
      idea: ["排列的逆排列就是「按索引表重排」的逆操作。", "遍历每个位置 `i`，让 `out[idx[i]] = i`，一次回填就得到逆排列。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逆序回填"
    },

    /* ---------------- 18 ---------------- */
    {
      id: "hm-rank-mapping",
      title: "元素映射成升序名次",
      difficulty: "中等",
      fn: "rank_mapping",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums`，请返回一个新数组：每个元素被替换成它在数组中的**名次**。名次规则：从 1 开始，一个数的名次等于 1 加上「比它小的**不同值**的个数」。因此相同的数名次相同。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["不同值从小到大是 10、20、30，它们的名次分别是 1、2、3，按原顺序得到 1、2、1、3。", "空数组返回空数组。", "三个数都相同，名次都是 1。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        if (i % 3 === 0) return [r.arr(n, -5, 5)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, 1, 3)];
      },
      edges: [
        [[10, 20, 10, 30]],
        [[]],
        [[5]],
        [[3, 3, 3]],
        [[-2, 0, -2]],
        [[100, -100, 0]]
      ],
      cpp: `vector<int> rank_mapping(vector<int>& nums) {
    // 逐元素复制一份再排序（保证不动原数组），边去重边编号
    vector<int> sorted;
    for (int x : nums) sorted.push_back(x);
    sort(sorted.begin(), sorted.end());
    map<int, int> rk;
    int cur = 0;
    for (int x : sorted) {
        if (rk.count(x) == 0) {
            cur++;
            rk[x] = cur;
        }
    }
    vector<int> out;
    for (int x : nums) out.push_back(rk[x]);
    return out;
}`,
      py: `def rank_mapping(nums):
    # 去重后排序，名次就是它在有序去重列表里的位置 + 1
    rk = {}
    cur = 0
    for x in sorted(set(nums)):
        cur += 1
        rk[x] = cur
    return [rk[x] for x in nums]`,
      idea: ["名次只和「有哪些更小的不同值」有关，所以先把数组排序。", "排序后去重编号，得到「值 -> 名次」的映射；再按原顺序把每个元素换成它的名次。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "排序去重 + 名次表"
    },

    /* ---------------- 19 ---------------- */
    {
      id: "hm-sum-first-index-chars",
      title: "各不同字符首次出现下标之和",
      difficulty: "简单",
      fn: "sum_first_index_chars",
      params: [["s", "string"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`。对字符串里每个**不同的字符**，记下它第一次出现的下标，返回这些下标之和。空字符串没有任何字符，返回 `0`。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["a 首次在下标 0、b 在下标 1、c 在下标 2，总和 3。", "空字符串没有字符，总和是 0。", "只有 a，它首次出现的下标是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        return [r.str(n, i % 2 === 0 ? "abc" : ALPHA)];
      },
      edges: [
        ["abca"],
        [""],
        ["a"],
        ["abcabc"],
        ["aaa"],
        ["zyx"]
      ],
      cpp: `long long sum_first_index_chars(string& s) {
    // 字符 -> 首次出现下标，只记录第一次
    map<char, int> first;
    for (int i = 0; i < (int)s.size(); i++) {
        if (first.count(s[i]) == 0) first[s[i]] = i;
    }
    long long total = 0;
    for (auto& kv : first) total += kv.second;
    return total;
}`,
      py: `def sum_first_index_chars(s):
    # 字符 -> 首次出现下标
    first = {}
    for i, ch in enumerate(s):
        if ch not in first:
            first[ch] = i
    total = 0
    for v in first.values():
        total += v
    return total`,
      idea: ["用哈希表记录每个字符第一次出现的位置，后面重复出现就跳过。", "最后把哈希表里所有首次下标相加。"],
      time: "O(n)",
      space: "O(|Σ|)",
      methodName: "首次下标表"
    },

    /* ---------------- 20 ---------------- */
    {
      id: "hm-last-index-of-chars",
      title: "每个出现字符的最后下标",
      difficulty: "简单",
      fn: "last_index_of_chars",
      params: [["s", "string"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`。请找出其中出现过的每个字符**最后一次出现的下标**，并按字符的字母序升序输出这些下标。空字符串返回空数组。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["a 最后在下标 3、b 在下标 1、c 在下标 2，按字母序输出 3、1、2。", "空字符串没有字符，返回空数组。", "只有 a，它最后出现的下标是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        return [r.str(n, i % 2 === 0 ? "abc" : "abcdefgh")];
      },
      edges: [
        ["abca"],
        [""],
        ["a"],
        ["ba"],
        ["aaa"],
        ["cab"]
      ],
      cpp: `vector<int> last_index_of_chars(string& s) {
    // 字符 -> 最后出现的下标，后面的覆盖前面的
    string A = "abcdefghijklmnopqrstuvwxyz";
    map<char, int> last;
    for (int i = 0; i < (int)s.size(); i++) last[s[i]] = i;
    vector<int> out;
    // 按字母表顺序输出，保证结果按字符升序
    for (int k = 0; k < 26; k++) {
        if (last.count(A[k])) out.push_back(last[A[k]]);
    }
    return out;
}`,
      py: `def last_index_of_chars(s):
    # 字符 -> 最后出现下标
    last = {}
    for i, ch in enumerate(s):
        last[ch] = i
    out = []
    for ch in sorted(last.keys()):
        out.append(last[ch])
    return out`,
      idea: ["一遍扫描，用哈希表不断覆盖每个字符最后出现的下标。", "把键按字母序排好后依次输出对应的最后下标（C++ 的 map 天然有序）。"],
      time: "O(n + |Σ| log |Σ|)",
      space: "O(|Σ|)",
      methodName: "覆盖更新"
    },

    /* ---------------- 21 ---------------- */
    {
      id: "hm-char-positions",
      title: "某字符出现的全部位置",
      difficulty: "简单",
      fn: "char_positions",
      params: [["s", "string"], ["ch", "string"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s` 和一个**单个字符** `ch`，返回 `ch` 在 `s` 中出现的所有下标（从 0 开始，升序）。没出现过就返回空数组。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母", "ch 恰好是一个小写字母"],
      notes: ["banana 里的 a 出现在下标 1、3、5。", "abc 里没有 z，返回空数组。", "aaa 里的 a 出现在 0、1、2。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        const s = r.str(n, "abc");
        const ch = r.pick(["a", "b", "c", "d"]);
        return [s, ch];
      },
      edges: [
        ["banana", "a"],
        ["abc", "z"],
        ["aaa", "a"],
        ["", "a"],
        ["abab", "b"],
        ["xyx", "y"]
      ],
      cpp: `vector<int> char_positions(string& s, string& ch) {
    // 顺扫一遍，遇到目标字符就把下标收进答案
    vector<int> out;
    for (int i = 0; i < (int)s.size(); i++) if (s[i] == ch[0]) out.push_back(i);
    return out;
}`,
      py: `def char_positions(s, ch):
    # 顺扫一遍，收集目标字符出现的每个下标
    out = []
    for i, c in enumerate(s):
        if c == ch:
            out.append(i)
    return out`,
      idea: ["这相当于为字符串建立「字符 -> 下标列表」的索引，只不过只查询一个字符。", "从左到右扫描，命中就收集下标，天然升序。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次扫描"
    },

    /* ---------------- 22 ---------------- */
    {
      id: "hm-walk-unique-steps",
      title: "沿数组值跳转能访问的不同下标数",
      difficulty: "中等",
      fn: "walk_unique_steps",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个数组 `nums`，其中每个元素都是合法的下标（`0 <= nums[i] < nums.length`）。从下标 `0` 出发，规则是 `i -> nums[i]`。一直跳下去直到某个下标被重复访问，返回过程中访问过的**不同下标个数**。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] < nums.length"],
      notes: ["0 跳到 1、1 跳到 2、2 跳回 0，走过的不同下标是 0、1、2，共 3 个。", "只有一个下标 0，nums[0]=0 原地打转，只访问过 1 个下标。", "0 跳到 1、1 跳回 0，访问过 2 个不同下标。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const mode = i % 3;
        if (mode === 0) return [r.arr(n, 0, n - 1)];
        const order = permOf(r, n);
        const nums = new Array(n);
        for (let k = 0; k < n; k++) nums[order[k]] = order[(k + 1) % n];
        if (mode === 2 && n >= 2) nums[r.int(0, n - 1)] = r.int(0, n - 1);
        return [nums];
      },
      edges: [
        [[1, 2, 0]],
        [[0]],
        [[1, 0]],
        [[1, 2, 3, 0]],
        [[1, 1, 2]],
        [[0, 0]]
      ],
      cpp: `int walk_unique_steps(vector<int>& nums) {
    // 用哈希集合记录访问过的下标，遇到重复就停
    map<int, int> seen;
    int i = 0, cnt = 0;
    while (seen.count(i) == 0) {
        seen[i] = 1;
        cnt++;
        i = nums[i];
    }
    return cnt;
}`,
      py: `def walk_unique_steps(nums):
    # 集合记录访问过的下标，重复即停
    seen = set()
    i = 0
    cnt = 0
    while i not in seen:
        seen.add(i)
        cnt += 1
        i = nums[i]
    return cnt`,
      idea: ["「值 -> 下一个下标」本身就是一张映射表，可以用哈希集合记录走过了哪些下标。", "一旦要访问的下标已经在集合里，说明进入了循环，此时集合大小就是答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希集合去重"
    },

    /* ---------------- 23 ---------------- */
    {
      id: "hm-walk-cycle-entry",
      title: "沿数组值跳转第一次回到的下标",
      difficulty: "中等",
      fn: "walk_cycle_entry",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个数组 `nums`，每个元素都是合法下标（`0 <= nums[i] < nums.length`）。从下标 `0` 出发按 `i -> nums[i]` 一直跳，**第一次重复访问**的那个下标就是答案（它也是这段路径上环的入口）。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] < nums.length"],
      notes: ["0 跳到 1、1 跳到 2、2 又跳回 0，第一次重复的下标就是 0。", "只有一个下标 0，nums[0]=0 立刻回到 0。", "0 跳到 1、1 跳回 0，重复的下标是 0。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const mode = i % 3;
        if (mode === 0) return [r.arr(n, 0, n - 1)];
        const order = permOf(r, n);
        const nums = new Array(n);
        for (let k = 0; k < n; k++) nums[order[k]] = order[(k + 1) % n];
        if (mode === 2 && n >= 2) nums[r.int(0, n - 1)] = r.int(0, n - 1);
        return [nums];
      },
      edges: [
        [[1, 2, 0]],
        [[0]],
        [[1, 0]],
        [[1, 2, 3, 0]],
        [[1, 2, 3, 2]],
        [[2, 0, 1]]
      ],
      cpp: `int walk_cycle_entry(vector<int>& nums) {
    // 用哈希集合标记走过的下标，第一个「已经在集合里」的下标就是环入口
    map<int, int> seen;
    int i = 0;
    while (seen.count(i) == 0) {
        seen[i] = 1;
        i = nums[i];
    }
    return i;
}`,
      py: `def walk_cycle_entry(nums):
    # 标记走过的下标，第一个重复遇到的下标就是环入口
    seen = set()
    i = 0
    while i not in seen:
        seen.add(i)
        i = nums[i]
    return i`,
      idea: ["这和第 22 题共用一个「沿映射跳转」的框架：哈希集合记录走过的下标。", "区别在于本题不数个数，而是在第一次发现「下一个下标已经走过」时立刻返回那个下标。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希集合找环入口"
    },

    /* ---------------- 24 ---------------- */
    {
      id: "hm-min-equal-index-sum",
      title: "相同值的最小下标和",
      difficulty: "中等",
      fn: "min_equal_index_sum",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，在满足 `i < j` 且 `nums[i] == nums[j]` 的所有下标对中，找出 `i + j` 的最小值。如果不存在相同的两个值，返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["值 1 出现在下标 0 和 2，下标和是 2。", "空数组没有任何下标对，返回 -1。", "两个 5 的下标是 0 和 1，下标和是 1。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        if (i % 3 === 0) return [r.arr(n, -4, 4)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, 1, 1000)];
      },
      edges: [
        [[1, 2, 1]],
        [[]],
        [[5, 5]],
        [[3, 1, 3, 1]],
        [[1, 2, 3]],
        [[2, 2, 2, 2]]
      ],
      cpp: `int min_equal_index_sum(vector<int>& nums) {
    // 只记每个值首次出现的下标；再次遇到时 first[x] + i 就是一对下标和
    map<int, int> first;
    int best = -1;
    for (int i = 0; i < (int)nums.size(); i++) {
        int x = nums[i];
        if (first.count(x) == 0) first[x] = i;
        else {
            int s = first[x] + i;
            if (best == -1 || s < best) best = s;
        }
    }
    return best;
}`,
      py: `def min_equal_index_sum(nums):
    # 只记首次出现下标；再次遇到时 first[x] + i 是当前最优的下标和
    first = {}
    best = -1
    for i, x in enumerate(nums):
        if x not in first:
            first[x] = i
        else:
            s = first[x] + i
            if best == -1 or s < best:
                best = s
    return best`,
      idea: ["对同一个值，下标和最小的一对一定包含它**最早**出现的那个位置。", "所以哈希表只存每个值的首次下标；之后每遇到同一个值就尝试用「首次下标 + 当前下标」更新答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "首次下标 + 更新最优"
    },

    /* ---------------- 25 ---------------- */
    {
      id: "hm-first-appearance-codes",
      title: "字符按首次出现顺序编号",
      difficulty: "简单",
      fn: "first_appearance_codes",
      params: [["s", "string"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`。请按字符**第一次出现的先后顺序**给字符编号：第一个新字符编 0，第二个新字符编 1，依此类推。返回一个与 `s` 等长的数组，第 `i` 位是这个字符的编号。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["a、b、c 依次首次出现，编号 0、1、2；第二个 abc 沿用旧编号，得到 0、1、2、0、1、2。", "空字符串返回空数组。", "第二个 a 还是原来的编号 0。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        return [r.str(n, i % 2 === 0 ? "abc" : "abcdef")];
      },
      edges: [
        ["abcabc"],
        [""],
        ["aa"],
        ["ba"],
        ["abac"],
        ["abba"]
      ],
      cpp: `vector<int> first_appearance_codes(string& s) {
    // 字符 -> 首次出现时分配的编号，新字符编号依次加一
    map<char, int> code;
    int nxt = 0;
    vector<int> out;
    for (char ch : s) {
        if (code.count(ch) == 0) {
            code[ch] = nxt;
            nxt++;
        }
        out.push_back(code[ch]);
    }
    return out;
}`,
      py: `def first_appearance_codes(s):
    # 字符 -> 首次出现时分配的编号
    code = {}
    nxt = 0
    out = []
    for ch in s:
        if ch not in code:
            code[ch] = nxt
            nxt += 1
        out.append(code[ch])
    return out`,
      idea: ["维护一个「字符 -> 编号」的哈希表，初始为空。", "扫描字符串：没见过的字符分配当前下一个编号并把计数器加一，见过的直接用旧编号；把编号依次收集起来。"],
      time: "O(n)",
      space: "O(|Σ|)",
      methodName: "首次出现编号"
    }
  ]
};
