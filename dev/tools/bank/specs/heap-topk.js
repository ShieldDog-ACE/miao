/* 喵站 · 题库 spec · 堆与 TopK（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。本题型围绕「用堆维护被选中的一小撮元素」：
 * 第 k 大 / 第 k 小的定位、前 k 个高频元素与单词、数据流中的第 k 大与中位数、
 * 合并 k 个有序数组、最大 / 最小 k 个数之和、最接近目标的 k 个数等。
 *
 * 两份参考解走同一套「手写二叉堆」思路：C++ 用 vector 存堆，Python 用 list 存堆，
 * 上浮 / 下沉 / 弹出逻辑一一对应；规模压得小，方便在浏览器里跑。
 */
const CPP_HEAP = `// 小顶堆的辅助函数：上浮 / 下沉 / 入堆 / 弹出 / 小数组插入排序
void miao_up(vector<int>& h, int i) {
    while (i > 0) {
        int p = (i - 1) / 2;
        if (h[p] <= h[i]) break;
        int t = h[p]; h[p] = h[i]; h[i] = t;
        i = p;
    }
}
void miao_down(vector<int>& h, int i, int n) {
    while (true) {
        int l = 2 * i + 1, r = 2 * i + 2, m = i;
        if (l < n && h[l] < h[m]) m = l;
        if (r < n && h[r] < h[m]) m = r;
        if (m == i) break;
        int t = h[m]; h[m] = h[i]; h[i] = t;
        i = m;
    }
}
void miao_push(vector<int>& h, int x) {
    h.push_back(x);
    miao_up(h, (int)h.size() - 1);
}
int miao_pop(vector<int>& h) {
    int top = h[0];
    h[0] = h[h.size() - 1];
    h.pop_back();
    miao_down(h, 0, (int)h.size());
    return top;
}
void miao_insert_sort(vector<int>& a) {
    for (int i = 1; i < (int)a.size(); i++) {
        int x = a[i], j = i - 1;
        while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }
        a[j + 1] = x;
    }
}`;

const PY_HEAP = `# 小顶堆的辅助函数：上浮 / 下沉 / 入堆 / 弹出 / 小数组插入排序
def miao_up(h, i):
    while i > 0:
        p = (i - 1) // 2
        if h[p] <= h[i]:
            break
        t = h[p]
        h[p] = h[i]
        h[i] = t
        i = p


def miao_down(h, i, n):
    while True:
        l = 2 * i + 1
        r = 2 * i + 2
        m = i
        if l < n and h[l] < h[m]:
            m = l
        if r < n and h[r] < h[m]:
            m = r
        if m == i:
            break
        t = h[m]
        h[m] = h[i]
        h[i] = t
        i = m


def miao_push(h, x):
    h.append(x)
    miao_up(h, len(h) - 1)


def miao_pop(h):
    top = h[0]
    h[0] = h[-1]
    h.pop()
    miao_down(h, 0, len(h))
    return top


def miao_insert_sort(a):
    for i in range(1, len(a)):
        x = a[i]
        j = i - 1
        while j >= 0 and a[j] > x:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = x`;

module.exports = {
  topic: "堆",
  problems: [
    {
      id: "ht-kth-largest-index",
      title: "第 k 大元素的首次出现下标",
      difficulty: "简单",
      fn: "kth_largest_first_index",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`（从 1 开始计数，重复元素各占一个名次），先找出数组里**第 k 大**的值，再返回这个值在 `nums` 中**第一次出现**的下标（从 0 开始）。",
      constraints: ["1 <= nums.length <= 50", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["不必整体排序：维护一个大小为 `k` 的小顶堆，堆顶就是第 k 大的值。"],
      notes: ["从大到小排是 6,5,4,3,2,1，第 2 大是 5，5 第一次出现在下标 3。", "只有一个元素，第 1 大就是它，下标 0。", "从大到小排是 3,2,2,1，第 2 大是 2，2 第一次出现在下标 0。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const k = r.int(1, n);
        if (i % 4 === 0) return [r.arr(n, -50, 50), k];
        if (i % 4 === 1) return [r.arr(n, -1000000000, 1000000000), k];
        if (i % 4 === 2) return [r.arr(n, 1, 3), k];
        return [r.arr(n, -5, 5), k];
      },
      edges: [
        [[3, 2, 1, 5, 6, 4], 2],
        [[7], 1],
        [[2, 2, 3, 1], 2],
        [[-1, -2, -3], 1],
        [[5, 5, 5, 5], 4]
      ],
      cpp: CPP_HEAP + `

int kth_largest_first_index(vector<int>& nums, int k) {
    // 小顶堆只保留当前最大的 k 个元素，扫描结束后堆顶就是第 k 大的值
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int x : nums) {
        pq.push(x);
        if ((int)pq.size() > k) pq.pop();
    }
    int target = pq.top();
    // 再从左往右扫一遍，找这个值第一次出现的下标
    for (int i = 0; i < (int)nums.size(); i++) {
        if (nums[i] == target) return i;
    }
    return -1;
}`,
      py: PY_HEAP + `


def kth_largest_first_index(nums, k):
    # 小顶堆只保留当前最大的 k 个元素，扫描结束后堆顶就是第 k 大的值
    h = []
    for x in nums:
        miao_push(h, x)
        if len(h) > k:
            miao_pop(h)
    target = h[0]
    # 再从左往右扫一遍，找这个值第一次出现的下标
    for i in range(len(nums)):
        if nums[i] == target:
            return i
    return -1`,
      idea: ["用一个大小固定为 `k` 的小顶堆保存「目前最大的 k 个元素」，新元素入堆后若超过 k 个就弹掉堆顶（这 k 个里最小的）。", "扫描完，堆顶正好是第 k 大的值；再从左往右找它第一次出现的下标。"],
      time: "O(n log k)",
      space: "O(k)",
      methodName: "大小为 k 的小顶堆"
    },
    {
      id: "ht-kth-largest-minus-smallest",
      title: "第 k 大与第 k 小的差",
      difficulty: "简单",
      fn: "kth_largest_minus_smallest",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`（重复元素各占一个名次），返回「第 k 大的元素」减去「第 k 小的元素」的差。",
      constraints: ["1 <= nums.length <= 50", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["两个名次都用堆来维护：第 k 大用大小为 k 的小顶堆，第 k 小把数取负后同样处理。"],
      notes: ["排序后是 1,1,3,4,5：第 2 大是 4，第 2 小是 1，差为 3。", "只有一个元素时两个名次都是它自己，差为 0。", "排序后是 0,5,5：第 2 大与第 2 小都是 5，差为 0。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const k = r.int(1, n);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000), k];
        if (i % 4 === 1) return [r.arr(n, -1000000000, 1000000000), k];
        if (i % 4 === 2) return [r.arr(n, 1, 5), k];
        return [r.arr(n, -3, 3), k];
      },
      edges: [
        [[3, 1, 4, 1, 5], 2],
        [[7], 1],
        [[-1, -2, -3], 1],
        [[5, 5, 5], 2],
        [[1000000000, -1000000000, 0], 2]
      ],
      cpp: CPP_HEAP + `

long long kth_largest_minus_smallest(vector<int>& nums, int k) {
    // 两个小顶堆：a 存原值求第 k 大；b 存相反数，堆顶的相反数就是第 k 小
    priority_queue<int, vector<int>, greater<int>> a;
    priority_queue<int, vector<int>, greater<int>> b;
    for (int x : nums) {
        a.push(x);
        if ((int)a.size() > k) a.pop();
        b.push(-x);
        if ((int)b.size() > k) b.pop();
    }
    long long kth_max = a.top();
    long long kth_min = -(long long)b.top();
    return kth_max - kth_min;
}`,
      py: PY_HEAP + `


def kth_largest_minus_smallest(nums, k):
    # 两个小顶堆：a 存原值求第 k 大；b 存相反数，堆顶的相反数就是第 k 小
    a = []
    b = []
    for x in nums:
        miao_push(a, x)
        if len(a) > k:
            miao_pop(a)
        miao_push(b, -x)
        if len(b) > k:
            miao_pop(b)
    kth_max = a[0]
    kth_min = -b[0]
    return kth_max - kth_min`,
      idea: ["第 k 大：小顶堆保留最大的 k 个，堆顶即答案。", "第 k 小：把每个数取相反数入同一个小顶堆，堆顶的相反数就是第 k 小。", "两者相减即可；结果可能超过 32 位整数，所以返回 `long long`。"],
      time: "O(n log k)",
      space: "O(k)",
      methodName: "两个大小为 k 的堆"
    },
    {
      id: "ht-top-k-frequencies",
      title: "前 k 高频元素的频次序列",
      difficulty: "中等",
      fn: "top_k_frequency_counts",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`，按「出现频率从高到低、频率相同时数值小的在前」给所有**不同元素**排名，返回前 `k` 名各自的**出现次数**（只返回频次，不返回数值）。保证 `1 <= k <= 不同元素的个数`。",
      constraints: ["1 <= nums.length <= 60", "1 <= k <= 不同元素的个数", "-1000 <= nums[i] <= 1000"],
      points: ["先数清每个不同值的频次，再按排名规则排序；`k` 很小时也可以用大小为 k 的小顶堆维护前 k 名。"],
      notes: ["1 出现三次、2 两次、3 一次，取前 2 名的频次得 [3, 2]。", "4 和 5 都出现两次，取前 2 名（4 在前）的频次得 [2, 2]。", "只有一个元素，它出现一次，返回 [1]。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        let nums;
        if (i % 3 === 0) nums = r.arr(n, -3, 3);
        else if (i % 3 === 1) nums = r.arr(n, -20, 20);
        else nums = r.arr(n, -1000, 1000);
        const distinct = new Set(nums).size;
        const k = r.int(1, distinct);
        return [nums, k];
      },
      edges: [
        [[1, 1, 1, 2, 2, 3], 2],
        [[4, 4, 5, 5, 6], 2],
        [[1], 1],
        [[-1, -1, 2, 2, 3], 2],
        [[7, 7, 8, 8, 9, 9], 3]
      ],
      cpp: CPP_HEAP + `

vector<int> top_k_frequency_counts(vector<int>& nums, int k) {
    // 先扫出所有不同值，并数出每个值的频次（数值与频次放在两个平行数组里）
    vector<int> vals, cnts;
    for (int x : nums) {
        int p = -1;
        for (int i = 0; i < (int)vals.size(); i++) if (vals[i] == x) { p = i; break; }
        if (p < 0) { vals.push_back(x); cnts.push_back(1); }
        else cnts[p]++;
    }
    // 按「频次降序、数值升序」做插入排序，顺便把 cnts 一起移动
    for (int i = 1; i < (int)vals.size(); i++) {
        int v = vals[i], c = cnts[i], j = i - 1;
        while (j >= 0 && (cnts[j] < c || (cnts[j] == c && vals[j] > v))) {
            vals[j + 1] = vals[j];
            cnts[j + 1] = cnts[j];
            j--;
        }
        vals[j + 1] = v;
        cnts[j + 1] = c;
    }
    vector<int> out;
    for (int i = 0; i < k; i++) out.push_back(cnts[i]);
    return out;
}`,
      py: PY_HEAP + `


def top_k_frequency_counts(nums, k):
    # 先扫出所有不同值，并数出每个值的频次（数值与频次放在两个平行列表里）
    vals = []
    cnts = []
    for x in nums:
        p = -1
        for i in range(len(vals)):
            if vals[i] == x:
                p = i
                break
        if p < 0:
            vals.append(x)
            cnts.append(1)
        else:
            cnts[p] += 1
    # 按「频次降序、数值升序」做插入排序，顺便把 cnts 一起移动
    for i in range(1, len(vals)):
        v = vals[i]
        c = cnts[i]
        j = i - 1
        while j >= 0 and (cnts[j] < c or (cnts[j] == c and vals[j] > v)):
            vals[j + 1] = vals[j]
            cnts[j + 1] = cnts[j]
            j -= 1
        vals[j + 1] = v
        cnts[j + 1] = c
    return cnts[:k]`,
      idea: ["第一遍用「对每个新值往前查重」的办法收集不同元素并统计频次。", "第二遍按排名规则（频次降序、同频数值升序）排序，取前 k 个频次。", "元素个数不超过 60，O(n²) 的统计与插入排序完全够用。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "统计频次后排序",
      challenge: "O(n + d log d)"
    },
    {
      id: "ht-stream-kth-largest",
      title: "数据流中第 k 大的离线查询",
      difficulty: "中等",
      fn: "stream_kth_largest",
      params: [["initial", "int[]"], ["adds", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "初始有一个整数数组 `initial`，接下来会依次往数据流里追加 `adds` 中的每个数。每追加一个数，就返回当前所有数的**第 k 大**（重复元素各占一个名次）。保证 `1 <= k <= initial.length + 1`，即第一次输出时元素已经够 k 个。",
      constraints: ["1 <= initial.length <= 20", "1 <= adds.length <= 12", "1 <= k <= initial.length + 1", "1 <= k <= initial.length + adds.length", "-10^9 <= 数值 <= 10^9"],
      points: ["数据流问题是小顶堆的经典场景：堆里只留最大的 k 个，堆顶永远是第 k 大。"],
      notes: ["初始 {4,5,8}；加入 3 后 3 个最大是 8,5,4，第 3 大是 4；再加入 5 后第 3 大是 5，所以输出 [4, 5]。", "k = 1 时问的就是当前最大值，依次得到 [2, 3]。", "k = 2，加入 5 后三个 5 并列，第 2 大仍是 5。"],
      gen: function (r, i) {
        const m = r.int(1, 20);
        const t = r.int(1, 12);
        const k = r.int(1, m + 1);
        let lo = -1000, hi = 1000;
        if (i % 3 === 1) { lo = -1000000000; hi = 1000000000; }
        else if (i % 3 === 2) { lo = -5; hi = 5; }
        return [r.arr(m, lo, hi), r.arr(t, lo, hi), k];
      },
      edges: [
        [[4, 5, 8], [3, 5], 3],
        [[1], [2, 3], 1],
        [[5, 5], [5], 2],
        [[10, 20, 30], [], 2],
        [[-3, 0], [-1], 2]
      ],
      cpp: CPP_HEAP + `

vector<int> stream_kth_largest(vector<int>& initial, vector<int>& adds, int k) {
    // 先把初始数组喂进大小为 k 的小顶堆
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int x : initial) {
        pq.push(x);
        if ((int)pq.size() > k) pq.pop();
    }
    // 每来一个新数：入堆、超过 k 个就弹掉最小的，堆顶就是第 k 大
    vector<int> out;
    for (int x : adds) {
        pq.push(x);
        if ((int)pq.size() > k) pq.pop();
        out.push_back(pq.top());
    }
    return out;
}`,
      py: PY_HEAP + `


def stream_kth_largest(initial, adds, k):
    # 先把初始数组喂进大小为 k 的小顶堆
    h = []
    for x in initial:
        miao_push(h, x)
        if len(h) > k:
            miao_pop(h)
    # 每来一个新数：入堆、超过 k 个就弹掉最小的，堆顶就是第 k 大
    out = []
    for x in adds:
        miao_push(h, x)
        if len(h) > k:
            miao_pop(h)
        out.append(h[0])
    return out`,
      idea: ["维护一个只装「当前最大的 k 个元素」的小顶堆：每次入堆后若元素超过 k 个，就弹出堆顶（当前这 k 个里最小的）。", "保证 k 不大于当前元素个数后，堆顶就是这个数据流里的第 k 大；把每次的堆顶收集起来即可。"],
      time: "O((m + t) log k)",
      space: "O(k)",
      methodName: "大小为 k 的小顶堆"
    },
    {
      id: "ht-stream-median",
      title: "数据流中每次插入后的中位数",
      difficulty: "困难",
      fn: "stream_lower_median",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "按顺序把 `nums` 中的数逐个插入一个集合，每插入一个数，就返回当前集合的中位数。这里的中位数取**较小的那个**：元素个数为奇数时正好是正中间，个数为偶数时取中间两个里较小的一个。返回每次插入后的答案组成的数组。",
      constraints: ["1 <= nums.length <= 50", "-10^9 <= nums[i] <= 10^9"],
      points: ["用「大顶堆 + 小顶堆」各管一半：大顶堆存较小的一半，小顶堆存较大的一半，两个堆顶夹出中位数。"],
      notes: ["插入 1 后集合 {1}，中位数 1；再插入 2 后 {1,2} 取较小中位数 1，所以输出 [1, 1]。", "依次插入 5,4,3：集合 {5}→5，{4,5}→4，{3,4,5}→4，输出 [5, 4, 4]。", "三个 2 依次插入，中位数始终是 2。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, -2, 2)];
      },
      edges: [
        [[1, 2]],
        [[5, 4, 3]],
        [[2, 2, 2]],
        [[-1, 0]],
        [[1000000000, -1000000000, 0]]
      ],
      cpp: CPP_HEAP + `

vector<int> stream_lower_median(vector<int>& nums) {
    // lo 是大顶堆，存较小的一半；hi 是小顶堆，存较大的一半
    priority_queue<int> lo;
    priority_queue<int, vector<int>, greater<int>> hi;
    vector<int> out;
    for (int x : nums) {
        if (lo.empty() || x <= lo.top()) lo.push(x);
        else hi.push(x);
        // 保持 lo 的大小等于 hi 或比 hi 多一个
        if ((int)lo.size() > (int)hi.size() + 1) {
            hi.push(lo.top());
            lo.pop();
        } else if ((int)hi.size() > (int)lo.size()) {
            lo.push(hi.top());
            hi.pop();
        }
        // 无论奇偶，较小中位数都是 lo 的最大值
        out.push_back(lo.top());
    }
    return out;
}`,
      py: PY_HEAP + `


def stream_lower_median(nums):
    # lo 是大顶堆（用相反数存进小顶堆），存较小的一半；hi 是小顶堆，存较大的一半
    lo = []
    hi = []
    out = []
    for x in nums:
        if len(lo) == 0 or x <= -lo[0]:
            miao_push(lo, -x)
        else:
            miao_push(hi, x)
        # 保持 lo 的大小等于 hi 或比 hi 多一个
        if len(lo) > len(hi) + 1:
            miao_push(hi, -miao_pop(lo))
        elif len(hi) > len(lo):
            miao_push(lo, -miao_pop(hi))
        # 无论奇偶，较小中位数都是 lo 的最大值，也就是 -lo[0]
        out.append(-lo[0])
    return out`,
      idea: ["把已经插入的数分成两半：大顶堆 `lo` 存较小的一半，小顶堆 `hi` 存较大的一半，并保证 `lo` 的元素都不大于 `hi` 的元素。", "每次插入后调整两堆大小，使 `lo` 的大小等于 `hi` 或比 `hi` 多一个。", "此时 `lo` 的最大值（存的是相反数，所以是 `-lo[0]`）就是较小中位数。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "大顶堆 + 小顶堆"
    },
    {
      id: "ht-merge-k-sorted",
      title: "合并 k 个有序数组",
      difficulty: "中等",
      fn: "merge_k_sorted",
      params: [["matrix", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定 `k` 个**各自升序排列**的整数数组（放在二维数组 `matrix` 里，允许有空行），把它们合并成一个整体升序数组并返回。重复元素全部保留。",
      constraints: ["1 <= k <= 6", "0 <= 每个数组的长度 <= 8", "每个数组内部按非递减顺序排列", "-1000 <= 元素值 <= 1000"],
      points: ["每个数组维护一个读指针，每轮从 k 个队头里挑最小值，这就是 k 路归并；数值很小时直接扫一遍 k 个队头即可。"],
      notes: ["三行分别从 1、2、3 开始，交替取出得到 1..9。", "只有一个空行，合并结果为空。", "三行各一个数 1、2、3，合并后是 [1, 2, 3]。"],
      gen: function (r, i) {
        const k = r.int(1, 6);
        const matrix = [];
        for (let g = 0; g < k; g++) {
          const len = r.int(0, 8);
          const lo = i % 3 === 0 ? -1000 : -10;
          const hi = i % 3 === 0 ? 1000 : 10;
          const row = r.arr(len, lo, hi);
          row.sort(function (a, b) { return a - b; });
          matrix.push(row);
        }
        return [matrix];
      },
      edges: [
        [[[1, 4, 7], [2, 5, 8], [3, 6, 9]]],
        [[[]]],
        [[[1], [2], [3]]],
        [[[1, 1], [1]]],
        [[[-5, 5], []]]
      ],
      cpp: CPP_HEAP + `

vector<int> merge_k_sorted(vector<vector<int>>& matrix) {
    // 每一行维护一个读指针 pos[i]，每轮从 k 个队头里选最小的那个放走
    int k = (int)matrix.size();
    vector<int> pos(k, 0), out;
    while (true) {
        int best = -1;
        for (int i = 0; i < k; i++) {
            if (pos[i] >= (int)matrix[i].size()) continue;
            if (best < 0 || matrix[i][pos[i]] < matrix[best][pos[best]]) best = i;
        }
        if (best < 0) break;
        out.push_back(matrix[best][pos[best]]);
        pos[best]++;
    }
    return out;
}`,
      py: PY_HEAP + `


def merge_k_sorted(matrix):
    # 每一行维护一个读指针 pos[i]，每轮从 k 个队头里选最小的那个放走
    k = len(matrix)
    pos = []
    for i in range(k):
        pos.append(0)
    out = []
    while True:
        best = -1
        for i in range(k):
            if pos[i] >= len(matrix[i]):
                continue
            if best < 0 or matrix[i][pos[i]] < matrix[best][pos[best]]:
                best = i
        if best < 0:
            break
        out.append(matrix[best][pos[best]])
        pos[best] += 1
    return out`,
      idea: ["这就是 k 路归并：每一行只关心还没被取走的第一个元素。", "每轮在最多 k 个候选里挑最小值，取走并把那一行的指针后移，直到所有行都取完。", "k 很小（最多 6），线性扫 k 个队头就够；把候选放进小顶堆则能进一步加速。"],
      time: "O(N * k)",
      space: "O(k)",
      methodName: "k 路归并",
      challenge: "O(N log k)"
    },
    {
      id: "ht-k-pairs-smallest-sum",
      title: "k 对数字的最小和",
      difficulty: "中等",
      fn: "k_smallest_pair_sums",
      params: [["a", "int[]"], ["b", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定两个**非递减**整数数组 `a`、`b`，考虑所有 `a[i] + b[j]` 组合（按位置配对，重复的和也算多次）。返回**最小的 `k` 个和**，按升序排列。保证 `1 <= k <= a.length * b.length`。",
      constraints: ["1 <= a.length, b.length <= 6", "1 <= k <= a.length * b.length", "a、b 已按非递减顺序排列", "-1000 <= a[i], b[i] <= 1000"],
      points: ["两个数组都很短，把全部配对和枚举出来再排序最省事；如果数组很长，就用小顶堆从 (0,0) 出发逐层扩展。"],
      notes: ["配对和最小的是 1+2=3，然后 1+4=5、1+6=7，所以取 [3, 5, 7]。", "只有一对，和是 1+2=3。", "两个 1 相加得 2，只有一对但 k=1，返回 [2]。"],
      gen: function (r, i) {
        const n1 = r.int(1, 6);
        const n2 = r.int(1, 6);
        const lo = i % 3 === 0 ? -1000 : -20;
        const hi = i % 3 === 0 ? 1000 : 20;
        const a = r.arr(n1, lo, hi);
        const b = r.arr(n2, lo, hi);
        a.sort(function (x, y) { return x - y; });
        b.sort(function (x, y) { return x - y; });
        const k = r.int(1, n1 * n2);
        return [a, b, k];
      },
      edges: [
        [[1, 7, 11], [2, 4, 6], 3],
        [[1], [2], 1],
        [[-5, 0], [3], 2],
        [[1, 1], [1, 1], 3],
        [[0, 10], [0, 10], 4]
      ],
      cpp: CPP_HEAP + `

vector<int> k_smallest_pair_sums(vector<int>& a, vector<int>& b, int k) {
    // 规模很小：把所有配对和都算出来，升序排序后取前 k 个
    vector<int> sums;
    for (int x : a) {
        for (int y : b) sums.push_back(x + y);
    }
    miao_insert_sort(sums);
    vector<int> out;
    for (int i = 0; i < k; i++) out.push_back(sums[i]);
    return out;
}`,
      py: PY_HEAP + `


def k_smallest_pair_sums(a, b, k):
    # 规模很小：把所有配对和都算出来，升序排序后取前 k 个
    sums = []
    for x in a:
        for y in b:
            sums.append(x + y)
    miao_insert_sort(sums)
    return sums[:k]`,
      idea: ["两个数组长度都不超过 6，全部配对最多 36 个，直接枚举所有 `a[i] + b[j]`。", "把这些和升序排序，取前 k 个就是答案。", "如果数组很长，可以按「行内递增」的性质用小顶堆做多路归并。"],
      time: "O((nm)^2)",
      space: "O(nm)",
      methodName: "枚举后排序",
      challenge: "O(k log min(n, m))"
    },
    {
      id: "ht-k-closest-values",
      title: "最接近目标的 k 个元素",
      difficulty: "中等",
      fn: "k_closest_values",
      params: [["nums", "int[]"], ["target", "int"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums`、一个目标值 `target` 和整数 `k`，返回离 `target` **最近的 `k` 个元素**（按数值升序排列）。距离按绝对值计算；距离相同时优先保留**数值更小**的那个。保证 `1 <= k <= nums.length`。",
      constraints: ["1 <= nums.length <= 40", "1 <= k <= nums.length", "nums 已按非递减顺序排列", "-10^9 <= nums[i], target <= 10^9"],
      points: ["数组有序时可以双指针从中间向两边扩展；这里为了直观，直接反复挑当前距离最小的元素。"],
      notes: ["target = 3，最近的 3 和 2 距离 0/1，4 距离 1；2 与 4 距离相同取小的 2，所以选 3、2，升序为 [2, 3]。", "5 和 9 到 6 的距离分别是 1 和 3，取前 2 个是 [5, 9]。", "只有一个元素且它就等于目标，返回 [7]。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const lo = i % 3 === 0 ? -1000 : -30;
        const hi = i % 3 === 0 ? 1000 : 30;
        const nums = r.arr(n, lo, hi);
        nums.sort(function (x, y) { return x - y; });
        const target = r.int(-60, 60);
        const k = r.int(1, n);
        return [nums, target, k];
      },
      edges: [
        [[1, 2, 3, 4, 5], 3, 2],
        [[1, 5, 9], 6, 2],
        [[-3, -1, 2], 0, 1],
        [[7], 7, 1],
        [[1, 1, 1], 2, 2]
      ],
      cpp: CPP_HEAP + `

vector<int> k_closest_values(vector<int>& nums, int target, int k) {
    // 反复挑「距离更近、同距离取更小值」的元素，挑 k 次
    int n = (int)nums.size();
    vector<int> used(n, 0), out;
    for (int t = 0; t < k; t++) {
        int best = -1;
        for (int i = 0; i < n; i++) {
            if (used[i]) continue;
            if (best < 0) { best = i; continue; }
            long long d1 = (long long)nums[i] - target;
            if (d1 < 0) d1 = -d1;
            long long d2 = (long long)nums[best] - target;
            if (d2 < 0) d2 = -d2;
            if (d1 < d2 || (d1 == d2 && nums[i] < nums[best])) best = i;
        }
        used[best] = 1;
        out.push_back(nums[best]);
    }
    // 题目要求升序输出
    miao_insert_sort(out);
    return out;
}`,
      py: PY_HEAP + `


def k_closest_values(nums, target, k):
    # 反复挑「距离更近、同距离取更小值」的元素，挑 k 次
    n = len(nums)
    used = []
    for i in range(n):
        used.append(0)
    out = []
    for t in range(k):
        best = -1
        for i in range(n):
            if used[i]:
                continue
            if best < 0:
                best = i
                continue
            d1 = nums[i] - target
            if d1 < 0:
                d1 = -d1
            d2 = nums[best] - target
            if d2 < 0:
                d2 = -d2
            if d1 < d2 or (d1 == d2 and nums[i] < nums[best]):
                best = i
        used[best] = 1
        out.append(nums[best])
    # 题目要求升序输出
    miao_insert_sort(out)
    return out`,
      idea: ["给每个位置算一个距离 `|nums[i] - target|`，然后反复选出「还没用过、距离最小」的那一个。", "距离并列时比较数值本身，保留更小的那个。", "选满 k 个后再升序排序，得到题目要求的输出顺序。"],
      time: "O(n*k + k log k)",
      space: "O(n)",
      methodName: "逐个挑选"
    },
    {
      id: "ht-heap-sort",
      title: "堆排序",
      difficulty: "中等",
      fn: "heap_sort",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，请用**堆排序**把它升序排列后返回。要求先整体建成大顶堆，再不断把堆顶换到末尾、缩小堆范围，最后得到升序数组。",
      constraints: ["0 <= nums.length <= 60", "-10^9 <= nums[i] <= 10^9"],
      points: ["建堆从最后一个非叶结点 `n/2 - 1` 开始往前做下沉，再依次取走堆顶。"],
      notes: ["[3,1,2] 建堆后堆顶 3，交换到末尾，最终升序为 [1, 2, 3]。", "两个 2 相等，排序后仍是 [1, 2, 2]。", "空数组排序后还是空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, -1000000000, 1000000000)];
        if (i % 4 === 2) return [r.arr(n, -3, 3)];
        const v = r.arr(n, -50, 50);
        v.sort(function (a, b) { return b - a; });
        return [v];
      },
      edges: [
        [[3, 1, 2]],
        [[2, 2, 1]],
        [[]],
        [[-5, 0, 5]],
        [[1]]
      ],
      cpp: CPP_HEAP + `

// 大顶堆的下沉操作：把下标 i 的元素往子树里放，直到它不小于两个孩子
void miao_max_down(vector<int>& a, int i, int n) {
    while (true) {
        int l = 2 * i + 1, r = 2 * i + 2, m = i;
        if (l < n && a[l] > a[m]) m = l;
        if (r < n && a[r] > a[m]) m = r;
        if (m == i) break;
        int t = a[m]; a[m] = a[i]; a[i] = t;
        i = m;
    }
}
vector<int> heap_sort(vector<int>& nums) {
    vector<int> a = nums;
    int n = (int)a.size();
    // 从最后一个非叶结点开始建大顶堆
    for (int i = n / 2 - 1; i >= 0; i--) miao_max_down(a, i, n);
    // 每轮把堆顶（最大值）换到末尾，再对缩小的堆做下沉
    for (int end = n - 1; end > 0; end--) {
        int t = a[0]; a[0] = a[end]; a[end] = t;
        miao_max_down(a, 0, end);
    }
    return a;
}`,
      py: PY_HEAP + `


# 大顶堆的下沉操作：把下标 i 的元素往子树里放，直到它不小于两个孩子
def miao_max_down(a, i, n):
    while True:
        l = 2 * i + 1
        r = 2 * i + 2
        m = i
        if l < n and a[l] > a[m]:
            m = l
        if r < n and a[r] > a[m]:
            m = r
        if m == i:
            break
        t = a[m]
        a[m] = a[i]
        a[i] = t
        i = m


def heap_sort(nums):
    a = nums[:]
    n = len(a)
    # 从最后一个非叶结点开始建大顶堆
    i = n // 2 - 1
    while i >= 0:
        miao_max_down(a, i, n)
        i -= 1
    # 每轮把堆顶（最大值）换到末尾，再对缩小的堆做下沉
    end = n - 1
    while end > 0:
        t = a[0]
        a[0] = a[end]
        a[end] = t
        miao_max_down(a, 0, end)
        end -= 1
    return a`,
      idea: ["第一步建堆：从最后一个非叶结点开始往前，让每个结点下沉到合适位置，整体变成大顶堆。", "第二步排序：把堆顶（当前最大值）和末尾元素交换，堆的有效范围减一，再对新堆顶下沉；重复到只剩一个元素。", "整个过程是原地操作、空间高效，时间稳定在 O(n log n)。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "原地堆排序"
    },
    {
      id: "ht-kth-largest-window",
      title: "每个定长窗口的第 k 大",
      difficulty: "中等",
      fn: "window_kth_largest",
      params: [["nums", "int[]"], ["w", "int"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums`、窗口长度 `w` 和整数 `k`（`1 <= k <= w <= nums.length`）。数组里每个长度为 `w` 的连续窗口，求该窗口里**第 k 大**的元素，按窗口起点从左到右返回这些答案。",
      constraints: ["1 <= nums.length <= 30", "1 <= k <= w <= nums.length", "-1000 <= nums[i] <= 1000"],
      points: ["窗口很小：每个窗口单独排序后取倒数第 k 个即可；窗口很长时改用两个堆或平衡树维护。"],
      notes: ["窗口依次是 [1,3,-1]、[3,-1,-3]、[-1,-3,5]、[-3,5,3]、[5,3,6]、[3,6,7]，各自最大值是 3,3,5,5,6,7。", "只有一个元素且窗口长度 1，答案是它自己。", "窗口就是整个数组，排序后 [-3,-2,-1]，第 2 大是 -2。"],
      gen: function (r, i) {
        const n = r.int(1, 30);
        const w = r.int(1, n);
        const k = r.int(1, w);
        let lo = -1000, hi = 1000;
        if (i % 3 === 2) { lo = -3; hi = 3; }
        return [r.arr(n, lo, hi), w, k];
      },
      edges: [
        [[1, 3, -1, -3, 5, 3, 6, 7], 3, 1],
        [[5], 1, 1],
        [[2, 1], 2, 2],
        [[4, 4, 4], 2, 1],
        [[-1, -2, -3], 3, 2]
      ],
      cpp: CPP_HEAP + `

vector<int> window_kth_largest(vector<int>& nums, int w, int k) {
    // 窗口规模不大：每个窗口拷贝一份排序，取倒数第 k 个
    vector<int> out;
    for (int s = 0; s + w <= (int)nums.size(); s++) {
        vector<int> win;
        for (int i = s; i < s + w; i++) win.push_back(nums[i]);
        miao_insert_sort(win);
        out.push_back(win[w - k]);
    }
    return out;
}`,
      py: PY_HEAP + `


def window_kth_largest(nums, w, k):
    # 窗口规模不大：每个窗口拷贝一份排序，取倒数第 k 个
    out = []
    s = 0
    while s + w <= len(nums):
        win = nums[s:s + w]
        miao_insert_sort(win)
        out.append(win[w - k])
        s += 1
    return out`,
      idea: ["长度为 w 的窗口一共有 `n - w + 1` 个，枚举每个起点。", "把窗口内的元素拷贝出来升序排序，第 k 大就落在下标 `w - k` 上。", "数据规模很小，这样写最直接；窗口变长时应改用堆或平衡树来维护第 k 大。"],
      time: "O((n - w + 1) * w log w)",
      space: "O(w)",
      methodName: "逐窗口排序",
      challenge: "O(n log w)"
    },
    {
      id: "ht-heap-op-sequence",
      title: "小顶堆的操作序列",
      difficulty: "中等",
      fn: "heap_op_sequence",
      params: [["ops", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "维护一个初始为空的小顶堆，按顺序执行 `ops` 里的操作，并返回所有弹出操作得到的值（按弹出顺序）。每个操作是一个数组：`[0, x]` 表示把 `x` 入堆；`[1]` 表示弹出当前最小值。保证弹出时堆不为空。",
      constraints: ["1 <= ops.length <= 30", "操作只可能是 [0, x] 或 [1]", "-1000 <= x <= 1000", "保证每次弹出时堆非空"],
      notes: ["先入 5、入 3，弹一次得到 3；再入 8，弹一次得到 5，输出 [3, 5]。", "入 5 后立刻弹出，得到 [5]。", "入 2、弹 2，再入 1、弹 1，输出 [2, 1]。"],
      gen: function (r, i) {
        const len = r.int(1, 30);
        const ops = [];
        let size = 0;
        for (let t = 0; t < len; t++) {
          const doPop = size > 0 && r.next() < 0.4;
          if (doPop) {
            ops.push([1]);
            size -= 1;
          } else {
            ops.push([0, r.int(-1000, 1000)]);
            size += 1;
          }
        }
        if (size === 0) ops.push([0, r.int(-1000, 1000)]);
        return [ops];
      },
      edges: [
        [[[0, 5], [0, 3], [1], [0, 8], [1]]],
        [[[0, 5], [1]]],
        [[[0, 2], [1], [0, 1], [1]]],
        [[[0, 7], [0, 7], [1]]],
        [[[0, -1], [1]]]
      ],
      cpp: CPP_HEAP + `

vector<int> heap_op_sequence(vector<vector<int>>& ops) {
    // 用小顶堆逐条执行：入堆就 push，出堆就记下堆顶
    priority_queue<int, vector<int>, greater<int>> pq;
    vector<int> out;
    for (auto& op : ops) {
        if (op[0] == 0) pq.push(op[1]);
        else {
            out.push_back(pq.top());
            pq.pop();
        }
    }
    return out;
}`,
      py: PY_HEAP + `


def heap_op_sequence(ops):
    # 用小顶堆逐条执行：入堆就 push，出堆就放进答案
    h = []
    out = []
    for op in ops:
        if op[0] == 0:
            miao_push(h, op[1])
        else:
            out.append(miao_pop(h))
    return out`,
      idea: ["顺序执行每条操作：`[0, x]` 把 x 入堆并上浮，`[1]` 把堆顶弹出（堆顶是最小值）并记录。", "如果先全部读入再弹出，得到的就是升序结果；但操作是任意穿插的，所以必须真的一步一步维护堆。"],
      time: "O(m log m)",
      space: "O(m)",
      methodName: "真实模拟堆操作"
    },
    {
      id: "ht-top-k-frequent-sum",
      title: "前 k 高频元素的数值之和",
      difficulty: "中等",
      fn: "top_k_frequent_sum",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`，按「出现频率从高到低、频率相同时数值小的在前」给所有不同元素排名，返回前 `k` 名元素的**数值之和**。保证 `1 <= k <= 不同元素的个数`。",
      constraints: ["1 <= nums.length <= 60", "1 <= k <= 不同元素的个数", "-10^9 <= nums[i] <= 10^9"],
      notes: ["频次排名是 1(3次)、2(2次)、3(1次)，前 2 名数值和为 1+2=3。", "4 和 5 都出现两次，4 在前，前 2 名数值和是 4+5=9。", "只有一个不同值 -1，k=1 时和为 -1。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        let nums;
        if (i % 3 === 0) nums = r.arr(n, -3, 3);
        else if (i % 3 === 1) nums = r.arr(n, -1000, 1000);
        else nums = r.arr(n, -1000000000, 1000000000);
        const distinct = new Set(nums).size;
        const k = r.int(1, distinct);
        return [nums, k];
      },
      edges: [
        [[1, 1, 1, 2, 2, 3], 2],
        [[4, 4, 5, 5, 6], 2],
        [[1], 1],
        [[-1, -1, 2, 3], 1],
        [[7, 7, 8, 8, 9], 2]
      ],
      cpp: CPP_HEAP + `

long long top_k_frequent_sum(vector<int>& nums, int k) {
    // 统计每个不同值的频次
    vector<int> vals, cnts;
    for (int x : nums) {
        int p = -1;
        for (int i = 0; i < (int)vals.size(); i++) if (vals[i] == x) { p = i; break; }
        if (p < 0) { vals.push_back(x); cnts.push_back(1); }
        else cnts[p]++;
    }
    // 按「频次降序、数值升序」插入排序
    for (int i = 1; i < (int)vals.size(); i++) {
        int v = vals[i], c = cnts[i], j = i - 1;
        while (j >= 0 && (cnts[j] < c || (cnts[j] == c && vals[j] > v))) {
            vals[j + 1] = vals[j];
            cnts[j + 1] = cnts[j];
            j--;
        }
        vals[j + 1] = v;
        cnts[j + 1] = c;
    }
    long long sum = 0;
    for (int i = 0; i < k; i++) sum += vals[i];
    return sum;
}`,
      py: PY_HEAP + `


def top_k_frequent_sum(nums, k):
    # 统计每个不同值的频次
    vals = []
    cnts = []
    for x in nums:
        p = -1
        for i in range(len(vals)):
            if vals[i] == x:
                p = i
                break
        if p < 0:
            vals.append(x)
            cnts.append(1)
        else:
            cnts[p] += 1
    # 按「频次降序、数值升序」插入排序
    for i in range(1, len(vals)):
        v = vals[i]
        c = cnts[i]
        j = i - 1
        while j >= 0 and (cnts[j] < c or (cnts[j] == c and vals[j] > v)):
            vals[j + 1] = vals[j]
            cnts[j + 1] = cnts[j]
            j -= 1
        vals[j + 1] = v
        cnts[j + 1] = c
    total = 0
    for i in range(k):
        total += vals[i]
    return total`,
      idea: ["先统计每个不同值出现了多少次。", "按「频次降序、同频数值升序」排序，把排名前 k 的元素挑出来。", "把这 k 个元素的数值相加；和可能超过 32 位，要用 `long long`。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "统计后排序取前 k",
      challenge: "O(n + d log d)"
    },
    {
      id: "ht-kth-largest-abs",
      title: "绝对值第 k 大的元素",
      difficulty: "简单",
      fn: "kth_largest_abs",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`（从 1 开始计数，绝对值重复的各占一个名次），把所有元素的**绝对值**拿出来排名，返回第 k 大的那个绝对值。",
      constraints: ["1 <= nums.length <= 50", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["在入堆前先对每个元素取绝对值，之后就是一个标准的「第 k 大」问题。"],
      notes: ["绝对值是 5、3、2，第 1 大是 5。", "同样这三个绝对值，第 2 大是 3。", "三个 0 的绝对值都是 0，第 2 大还是 0。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const k = r.int(1, n);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000), k];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000), k];
        return [r.arr(n, -5, 5), k];
      },
      edges: [
        [[-5, 3, 2], 1],
        [[-5, 3, 2], 2],
        [[7], 1],
        [[0, 0, 0], 2],
        [[-1000000000, 1], 1]
      ],
      cpp: CPP_HEAP + `

int kth_largest_abs(vector<int>& nums, int k) {
    // 小顶堆只保留绝对值最大的 k 个，堆顶就是第 k 大的绝对值
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int x : nums) {
        int a = x < 0 ? -x : x;
        pq.push(a);
        if ((int)pq.size() > k) pq.pop();
    }
    return pq.top();
}`,
      py: PY_HEAP + `


def kth_largest_abs(nums, k):
    # 小顶堆只保留绝对值最大的 k 个，堆顶就是第 k 大的绝对值
    h = []
    for x in nums:
        a = -x if x < 0 else x
        miao_push(h, a)
        if len(h) > k:
            miao_pop(h)
    return h[0]`,
      idea: ["先把每个元素转成它的绝对值，问题就变成普通的「第 k 大」。", "维护大小为 k 的小顶堆：绝对值入堆，超过 k 个就弹掉最小的，堆顶即第 k 大。"],
      time: "O(n log k)",
      space: "O(k)",
      methodName: "大小为 k 的小顶堆"
    },
    {
      id: "ht-kth-distinct-largest",
      title: "不同元素中第 k 大的值",
      difficulty: "简单",
      fn: "kth_distinct_largest",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`，先把重复元素**去掉**，再返回剩下不同值中**第 k 大**的那一个。保证 `1 <= k <= 不同元素的个数`。",
      constraints: ["1 <= nums.length <= 50", "1 <= k <= 不同元素的个数", "-10^9 <= nums[i] <= 10^9"],
      notes: ["不同值是 {1,2,3}，从大到小是 3,2,1，第 2 大是 2。", "三个 5 只算一个不同值，第 1 大是 5。", "不同值是 {-2,-1}，第 1 大是 -1。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        let nums;
        if (i % 3 === 0) nums = r.arr(n, -3, 3);
        else if (i % 3 === 1) nums = r.arr(n, -50, 50);
        else nums = r.arr(n, -1000000000, 1000000000);
        const distinct = new Set(nums).size;
        const k = r.int(1, distinct);
        return [nums, k];
      },
      edges: [
        [[3, 2, 3, 1], 2],
        [[5, 5, 5], 1],
        [[-1, -2, -1], 1],
        [[7, 8], 2],
        [[1000000000, -1000000000], 1]
      ],
      cpp: CPP_HEAP + `

int kth_distinct_largest(vector<int>& nums, int k) {
    // 先收集所有不同值，升序排序后取倒数第 k 个
    vector<int> vals;
    for (int x : nums) {
        bool seen = false;
        for (int v : vals) if (v == x) { seen = true; break; }
        if (!seen) vals.push_back(x);
    }
    miao_insert_sort(vals);
    return vals[(int)vals.size() - k];
}`,
      py: PY_HEAP + `


def kth_distinct_largest(nums, k):
    # 先收集所有不同值，升序排序后取倒数第 k 个
    vals = []
    for x in nums:
        seen = False
        for v in vals:
            if v == x:
                seen = True
                break
        if not seen:
            vals.append(x)
    miao_insert_sort(vals)
    return vals[len(vals) - k]`,
      idea: ["用一个「看前面有没有出现过」的双重循环把不同值收集起来。", "把不同值升序排序，第 k 大就是倒数第 k 个。", "也可以把每个数入「去重堆」后弹出 k 次，但排序写法更短。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "去重后排序",
      challenge: "O(n + d log d)"
    },
    {
      id: "ht-k-pairs-largest-sum",
      title: "k 对数字的最大和",
      difficulty: "中等",
      fn: "k_largest_pair_sums",
      params: [["a", "int[]"], ["b", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定两个**非递减**整数数组 `a`、`b`，考虑所有 `a[i] + b[j]` 组合（按位置配对，重复的和也算多次）。返回**最大的 `k` 个和**，按**降序**排列。保证 `1 <= k <= a.length * b.length`。",
      constraints: ["1 <= a.length, b.length <= 6", "1 <= k <= a.length * b.length", "a、b 已按非递减顺序排列", "-1000 <= a[i], b[i] <= 1000"],
      points: ["数组很短，直接枚举全部配对和再排序；若数组很长，从最大端用小顶堆的对称做法逐层扩展。"],
      notes: ["最大和是 11+6=17，其次 11+4=15，取 [17, 15]。", "只有一对 1+2=3。", "配对和是 -2 与 3，降序取前 2 个得 [3, -2]。"],
      gen: function (r, i) {
        const n1 = r.int(1, 6);
        const n2 = r.int(1, 6);
        const lo = i % 3 === 0 ? -1000 : -20;
        const hi = i % 3 === 0 ? 1000 : 20;
        const a = r.arr(n1, lo, hi);
        const b = r.arr(n2, lo, hi);
        a.sort(function (x, y) { return x - y; });
        b.sort(function (x, y) { return x - y; });
        const k = r.int(1, n1 * n2);
        return [a, b, k];
      },
      edges: [
        [[1, 7, 11], [2, 4, 6], 2],
        [[1], [2], 1],
        [[-5, 0], [3], 2],
        [[1, 1], [1, 1], 3],
        [[-10, -5], [-3, -1], 2]
      ],
      cpp: CPP_HEAP + `

vector<int> k_largest_pair_sums(vector<int>& a, vector<int>& b, int k) {
    // 先把所有配对和枚举出来升序排序，再从末尾倒着取 k 个（即最大的 k 个）
    vector<int> sums;
    for (int x : a) {
        for (int y : b) sums.push_back(x + y);
    }
    miao_insert_sort(sums);
    vector<int> out;
    int n = (int)sums.size();
    for (int i = 0; i < k; i++) out.push_back(sums[n - 1 - i]);
    return out;
}`,
      py: PY_HEAP + `


def k_largest_pair_sums(a, b, k):
    # 先把所有配对和枚举出来升序排序，再从末尾倒着取 k 个（即最大的 k 个）
    sums = []
    for x in a:
        for y in b:
            sums.append(x + y)
    miao_insert_sort(sums)
    out = []
    n = len(sums)
    for i in range(k):
        out.append(sums[n - 1 - i])
    return out`,
      idea: ["两个数组都不超过 6，全部配对和最多 36 个，可以直接枚举。", "升序排序后，最大的 k 个就是末尾的 k 个，倒着取即可得到降序结果。"],
      time: "O((nm)^2)",
      space: "O(nm)",
      methodName: "枚举后排序"
    },
    {
      id: "ht-smallest-k-sum",
      title: "最小的 k 个元素之和",
      difficulty: "简单",
      fn: "smallest_k_sum",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`，返回数组中**最小的 `k` 个元素之和**（重复元素各算一次）。保证 `1 <= k <= nums.length`。",
      constraints: ["1 <= nums.length <= 50", "1 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["用一个大小为 k 的大顶堆（存负数进小顶堆）留下最小的 k 个，同时单独维护它们的和。"],
      notes: ["最小的两个是 1 和 2，和为 3。", "只有一个元素 7，k=1 时和为 7。", "最小的两个是 -3 和 -2，和为 -5。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const k = r.int(1, n);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000), k];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000), k];
        return [r.arr(n, -5, 5), k];
      },
      edges: [
        [[3, 1, 2], 2],
        [[7], 1],
        [[-1, -2, -3], 2],
        [[1000000000, 1000000000, 1000000000], 3],
        [[0, 5], 1]
      ],
      cpp: CPP_HEAP + `

long long smallest_k_sum(vector<int>& nums, int k) {
    // 大顶堆只保留最小的 k 个，同时单独维护它们的和
    priority_queue<int> pq;
    long long sum = 0;
    for (int x : nums) {
        pq.push(x);
        sum += x;
        if ((int)pq.size() > k) {
            sum -= pq.top();
            pq.pop();
        }
    }
    return sum;
}`,
      py: PY_HEAP + `


def smallest_k_sum(nums, k):
    # 把数取相反数放进小顶堆，它就成了大顶堆：堆顶是当前最小的 k 个里最大的那个
    h = []
    total = 0
    for x in nums:
        miao_push(h, -x)
        total += x
        if len(h) > k:
            top = miao_pop(h)   # 这个 top 是 -最大值
            total -= -top
    return total`,
      idea: ["维护一个大小为 k 的「大顶堆」（把元素取相反数后放进小顶堆），它存的是目前最小的 k 个元素。", "每来一个新元素先入堆、把和加上；如果堆超过 k 个，就弹出堆顶（也就是这 k+1 个里最大的那个），把和减掉它。", "扫完剩下的和就是最小的 k 个元素之和，用 `long long` 防止溢出。"],
      time: "O(n log k)",
      space: "O(k)",
      methodName: "大小为 k 的大顶堆"
    },
    {
      id: "ht-closest-k-sum",
      title: "最接近目标值的 k 个数之和",
      difficulty: "中等",
      fn: "closest_k_sum",
      params: [["nums", "int[]"], ["target", "int"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums`、目标值 `target` 和整数 `k`，选出离 `target` **最近的 `k` 个元素**，返回它们的数值之和。距离按绝对值计算；距离相同时优先保留**数值更小**的那个。保证 `1 <= k <= nums.length`。",
      constraints: ["1 <= nums.length <= 40", "1 <= k <= nums.length", "-10^9 <= nums[i], target <= 10^9"],
      points: ["距离相同取更小值会影响「选哪 k 个」，因此选择规则要和「返回元素」的版本保持一致。"],
      notes: ["target = 3：3 距离 0、2 和 4 距离 1（取更小的 2），选 3 与 2，和为 5。", "5、9 到 6 的距离是 1、3，选 5 和 9，和为 14。", "离 0 最近的是 -1，和为 -1。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const k = r.int(1, n);
        let lo = -1000, hi = 1000;
        if (i % 3 === 1) { lo = -1000000000; hi = 1000000000; }
        else if (i % 3 === 2) { lo = -20; hi = 20; }
        const nums = r.arr(n, lo, hi);
        const target = r.int(-60, 60);
        return [nums, target, k];
      },
      edges: [
        [[1, 2, 3, 4, 5], 3, 2],
        [[1, 5, 9], 6, 2],
        [[-3, -1, 2], 0, 1],
        [[7], 7, 1],
        [[1000000000, -1000000000], 0, 2]
      ],
      cpp: CPP_HEAP + `

long long closest_k_sum(vector<int>& nums, int target, int k) {
    // 反复挑「距离更近、同距离取更小值」的元素，挑 k 次后求和
    int n = (int)nums.size();
    vector<int> used(n, 0);
    long long sum = 0;
    for (int t = 0; t < k; t++) {
        int best = -1;
        for (int i = 0; i < n; i++) {
            if (used[i]) continue;
            if (best < 0) { best = i; continue; }
            long long d1 = (long long)nums[i] - target;
            if (d1 < 0) d1 = -d1;
            long long d2 = (long long)nums[best] - target;
            if (d2 < 0) d2 = -d2;
            if (d1 < d2 || (d1 == d2 && nums[i] < nums[best])) best = i;
        }
        used[best] = 1;
        sum += nums[best];
    }
    return sum;
}`,
      py: PY_HEAP + `


def closest_k_sum(nums, target, k):
    # 反复挑「距离更近、同距离取更小值」的元素，挑 k 次后求和
    n = len(nums)
    used = []
    for i in range(n):
        used.append(0)
    total = 0
    for t in range(k):
        best = -1
        for i in range(n):
            if used[i]:
                continue
            if best < 0:
                best = i
                continue
            d1 = nums[i] - target
            if d1 < 0:
                d1 = -d1
            d2 = nums[best] - target
            if d2 < 0:
                d2 = -d2
            if d1 < d2 or (d1 == d2 and nums[i] < nums[best]):
                best = i
        used[best] = 1
        total += nums[best]
    return total`,
      idea: ["给每个元素算距离 `|nums[i] - target|`，按「距离更近优先、同距离取更小值」反复挑 k 个。", "把选中的 k 个数值累加，答案可能超过 32 位，用 `long long` 承接。", "若数组有序，可以双指针从目标位置向两侧扩展，O(n) 完成选择。"],
      time: "O(n*k)",
      space: "O(n)",
      methodName: "逐个挑选后求和"
    },
    {
      id: "ht-is-min-heap",
      title: "判断数组是否是小顶堆",
      difficulty: "简单",
      fn: "is_min_heap",
      params: [["nums", "int[]"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个按「层序」存放的完全二叉树（也就是一个数组，下标 `i` 的孩子是 `2i+1` 和 `2i+2`），判断它是否满足**小顶堆**性质：每个结点的值都不大于它两个孩子的值。空数组和单元素数组都算合法小顶堆。",
      constraints: ["0 <= nums.length <= 30", "-1000 <= nums[i] <= 1000"],
      notes: ["1 不大于 2 和 3，2、3 都是叶子，所以是合法小顶堆。", "根是 2，左孩子是 1，2 大于 1，不满足小顶堆。", "只有一个元素 5，没有孩子，视为合法。"],
      gen: function (r, i) {
        const n = r.int(0, 30);
        if (i % 3 === 0) {
          // 逐个插入小顶堆来造一个合法小顶堆
          const h = [];
          for (let t = 0; t < n; t++) {
            h.push(r.int(-10, 10));
            let c = h.length - 1;
            while (c > 0) {
              const p = (c - 1) >> 1;
              if (h[p] <= h[c]) break;
              const tmp = h[p]; h[p] = h[c]; h[c] = tmp;
              c = p;
            }
          }
          return [h];
        }
        if (i % 3 === 1) return [r.arr(n, -5, 5)];
        const v = r.arr(n, -10, 10);
        v.sort(function (a, b) { return a - b; });
        return [v];
      },
      edges: [
        [[1, 2, 3]],
        [[2, 1, 3]],
        [[5]],
        [[]],
        [[1, 2, 3, 4, 5, 6]]
      ],
      cpp: CPP_HEAP + `

bool is_min_heap(vector<int>& nums) {
    // 检查每个下标 i 与它的父结点 (i-1)/2：孩子不能比父亲小
    for (int i = 1; i < (int)nums.size(); i++) {
        int p = (i - 1) / 2;
        if (nums[p] > nums[i]) return false;
    }
    return true;
}`,
      py: PY_HEAP + `


def is_min_heap(nums):
    # 检查每个下标 i 与它的父结点 (i-1)//2：孩子不能比父亲小
    for i in range(1, len(nums)):
        p = (i - 1) // 2
        if nums[p] > nums[i]:
            return False
    return True`,
      idea: ["小顶堆的性质只需要检查「每个结点都不大于它的孩子」，等价于检查「每个孩子都不小于它的父亲」。", "遍历下标 1 到 n-1，用 `(i-1)/2` 找到父结点比较即可。", "发现一处违反立刻返回 `false`，全部通过则返回 `true`。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "检查父子关系"
    },
    {
      id: "ht-stream-top-k-sum",
      title: "数据流中前 k 大元素之和",
      difficulty: "中等",
      fn: "stream_top_k_sum",
      params: [["initial", "int[]"], ["adds", "int[]"], ["k", "int"]],
      ret: "long long[]",
      cases: 32,
      intro: "初始有一个整数数组 `initial`，之后依次追加 `adds` 里的数。每追加一个数，就返回当前所有数中**最大的 `k` 个之和**（重复元素各算一次）。保证 `1 <= k <= initial.length`，即每次输出时元素都够 k 个。",
      constraints: ["1 <= initial.length <= 20", "1 <= adds.length <= 10", "1 <= k <= initial.length", "-10^9 <= 数值 <= 10^9"],
      points: ["小顶堆只保留最大的 k 个，再单独维护这个堆里元素的总和。"],
      notes: ["初始 {1,2,3}，k=2：加入 4 后最大的两个是 4、3，和为 7；加入 5 后是 5、4，和为 9，输出 [7, 9]。", "初始 {1}，k=1：加入 2 后最大值是 2，输出 [2]。", "初始 {10,20}，没有追加，输出空数组。"],
      gen: function (r, i) {
        const m = r.int(1, 20);
        const k = r.int(1, m);
        const t = r.int(1, 10);
        let lo = -1000, hi = 1000;
        if (i % 3 === 1) { lo = -1000000000; hi = 1000000000; }
        else if (i % 3 === 2) { lo = -3; hi = 3; }
        return [r.arr(m, lo, hi), r.arr(t, lo, hi), k];
      },
      edges: [
        [[1, 2, 3], [4, 5], 2],
        [[1], [2], 1],
        [[10, 20], [], 2],
        [[5, 5], [1], 2],
        [[1000000000, 1000000000], [1000000000], 2]
      ],
      cpp: CPP_HEAP + `

vector<long long> stream_top_k_sum(vector<int>& initial, vector<int>& adds, int k) {
    // 小顶堆保留最大的 k 个，sum 维护这 k 个元素之和
    priority_queue<int, vector<int>, greater<int>> pq;
    long long sum = 0;
    for (int x : initial) {
        pq.push(x);
        sum += x;
        if ((int)pq.size() > k) {
            sum -= pq.top();
            pq.pop();
        }
    }
    vector<long long> out;
    for (int x : adds) {
        pq.push(x);
        sum += x;
        if ((int)pq.size() > k) {
            sum -= pq.top();
            pq.pop();
        }
        out.push_back(sum);
    }
    return out;
}`,
      py: PY_HEAP + `


def stream_top_k_sum(initial, adds, k):
    # 小顶堆保留最大的 k 个，sum 维护这 k 个元素之和
    h = []
    total = 0
    for x in initial:
        miao_push(h, x)
        total += x
        if len(h) > k:
            total -= miao_pop(h)
    out = []
    for x in adds:
        miao_push(h, x)
        total += x
        if len(h) > k:
            total -= miao_pop(h)
        out.append(total)
    return out`,
      idea: ["维护一个大小为 k 的小顶堆，它里面恰好是当前最大的 k 个元素。", "每次入堆先把新数加进总和，如果堆超过 k 个就弹出堆顶（这 k+1 个里最小的）并把总和减掉它。", "每次处理完，总和就是当前前 k 大之和；k 个十亿量级的数相加会超过 int，所以返回 `long long[]`。"],
      time: "O((m + t) log k)",
      space: "O(k)",
      methodName: "大小为 k 的小顶堆"
    },
    {
      id: "ht-top-k-frequent-words",
      title: "出现频率最高的 k 个单词",
      difficulty: "中等",
      fn: "top_k_frequent_words",
      params: [["words", "string[]"], ["k", "int"]],
      ret: "string[]",
      cases: 32,
      intro: "给定一个单词数组 `words`（单词只含小写字母）和整数 `k`，返回出现频率最高的 `k` 个**不同单词**，按频率从高到低排列；频率相同时按字典序（从小到大）排列。保证 `1 <= k <= 不同单词的个数`。",
      constraints: ["1 <= words.length <= 30", "1 <= k <= 不同单词的个数", "1 <= 每个单词长度 <= 6", "单词只含小写字母"],
      points: ["先统计每个不同单词的频次，再按「频次降序、字典序升序」排序；单词数很少，直接插入排序即可。"],
      notes: ["i 和 love 都出现两次，字典序 i 在前，取前 2 个得 [i, love]。", "the 出现四次、is 三次、sunny 两次，取前 3 个得 [the, is, sunny]。", "只有单词 a，取 1 个得 [a]。"],
      gen: function (r, i) {
        const n = r.int(1, 30);
        const words = [];
        for (let t = 0; t < n; t++) words.push(r.str(r.int(1, 4), "abcde"));
        const distinct = new Set(words).size;
        const k = r.int(1, distinct);
        return [words, k];
      },
      edges: [
        [["i", "love", "leetcode", "i", "love", "coding"], 2],
        [["the", "day", "is", "sunny", "the", "the", "the", "sunny", "is", "is"], 3],
        [["a"], 1],
        [["b", "a", "b", "a"], 2],
        [["z", "z", "y"], 1]
      ],
      cpp: CPP_HEAP + `

vector<string> top_k_frequent_words(vector<string>& words, int k) {
    // 统计每个不同单词的频次
    vector<string> vals;
    vector<int> cnts;
    for (int i = 0; i < (int)words.size(); i++) {
        int p = -1;
        for (int j = 0; j < (int)vals.size(); j++) if (vals[j] == words[i]) { p = j; break; }
        if (p < 0) { vals.push_back(words[i]); cnts.push_back(1); }
        else cnts[p]++;
    }
    // 按「频次降序、字典序升序」插入排序
    for (int i = 1; i < (int)vals.size(); i++) {
        string w = vals[i];
        int c = cnts[i], j = i - 1;
        while (j >= 0 && (cnts[j] < c || (cnts[j] == c && vals[j] > w))) {
            vals[j + 1] = vals[j];
            cnts[j + 1] = cnts[j];
            j--;
        }
        vals[j + 1] = w;
        cnts[j + 1] = c;
    }
    vector<string> out;
    for (int i = 0; i < k; i++) out.push_back(vals[i]);
    return out;
}`,
      py: PY_HEAP + `


def top_k_frequent_words(words, k):
    # 统计每个不同单词的频次
    vals = []
    cnts = []
    for w in words:
        p = -1
        for i in range(len(vals)):
            if vals[i] == w:
                p = i
                break
        if p < 0:
            vals.append(w)
            cnts.append(1)
        else:
            cnts[p] += 1
    # 按「频次降序、字典序升序」插入排序
    for i in range(1, len(vals)):
        w = vals[i]
        c = cnts[i]
        j = i - 1
        while j >= 0 and (cnts[j] < c or (cnts[j] == c and vals[j] > w)):
            vals[j + 1] = vals[j]
            cnts[j + 1] = cnts[j]
            j -= 1
        vals[j + 1] = w
        cnts[j + 1] = c
    return vals[:k]`,
      idea: ["第一遍用「逐个查重」的方式收集不同单词并统计频次。", "第二遍按「频次从高到低、同频按字典序从小到大」排序，取前 k 个单词。", "单词总数不超过 30，O(n²) 的统计与插入排序足够快；若单词很多，可以改用哈希表 + 堆。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "统计后排序取前 k"
    },
    {
      id: "ht-kth-largest-row-max",
      title: "每行最大值中的第 k 大",
      difficulty: "简单",
      fn: "kth_largest_row_max",
      params: [["mat", "int[][]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个 `rows x cols` 的整数矩阵 `mat`。先求出每一行的最大值，再返回这些行最大值中的**第 k 大**（重复值各占一个名次）。保证 `1 <= k <= rows`。",
      constraints: ["1 <= rows <= 6", "1 <= cols <= 6", "1 <= k <= rows", "-10^9 <= mat[i][j] <= 10^9"],
      points: ["先把矩阵压成一维的「每行最大值」数组，问题就变成普通的第 k 大。"],
      notes: ["三行最大值是 3、6、9，第 2 大是 6。", "只有一个元素 5，第 1 大就是 5。", "两行最大值是 3 和 3，第 3 大对应排序后是 [1,3,3] 里的 1。"],
      gen: function (r, i) {
        const rows = r.int(1, 6);
        const cols = r.int(1, 6);
        const k = r.int(1, rows);
        let lo = -1000, hi = 1000;
        if (i % 3 === 1) { lo = -1000000000; hi = 1000000000; }
        else if (i % 3 === 2) { lo = -5; hi = 5; }
        return [r.matrix(rows, cols, lo, hi), k];
      },
      edges: [
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]], 2],
        [[[5]], 1],
        [[[1, 1], [2, 2]], 1],
        [[[-5, -2], [-9]], 2],
        [[[0, 3], [3, 0], [1, 1]], 3]
      ],
      cpp: CPP_HEAP + `

int kth_largest_row_max(vector<vector<int>>& mat, int k) {
    // 先求每行最大值，再升序排序取倒数第 k 个
    vector<int> rowmax;
    for (auto& row : mat) {
        int best = row[0];
        for (int x : row) if (x > best) best = x;
        rowmax.push_back(best);
    }
    miao_insert_sort(rowmax);
    return rowmax[(int)rowmax.size() - k];
}`,
      py: PY_HEAP + `


def kth_largest_row_max(mat, k):
    # 先求每行最大值，再升序排序取倒数第 k 个
    rowmax = []
    for row in mat:
        best = row[0]
        for x in row:
            if x > best:
                best = x
        rowmax.append(best)
    miao_insert_sort(rowmax)
    return rowmax[len(rowmax) - k]`,
      idea: ["外层遍历每一行，内层扫一遍求出该行最大值，收集成数组 `rowmax`。", "对 `rowmax` 升序排序，第 k 大就是倒数第 k 个。", "行数最多 6，排序开销可以忽略。"],
      time: "O(rows * cols + rows log rows)",
      space: "O(rows)",
      methodName: "先压成行最大值再排序"
    },
    {
      id: "ht-kth-most-frequent-value",
      title: "出现频率第 k 高的数值",
      difficulty: "中等",
      fn: "kth_most_frequent_value",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`，按「出现频率从高到低、频率相同时数值小的在前」给所有不同元素排名，返回**第 `k` 名**的那个数值。保证 `1 <= k <= 不同元素的个数`。",
      constraints: ["1 <= nums.length <= 60", "1 <= k <= 不同元素的个数", "-1000 <= nums[i] <= 1000"],
      points: ["和「前 k 高频」是同一套排名，只是这次返回第 k 名本身，而不是前 k 名的列表。"],
      notes: ["1 和 2 都出现两次，1 更小排第 1，2 排第 2，第 2 高是 2。", "5 出现三次、1 一次，第 2 高是 1。", "8 与 9 都出现两次，8 更小排第 1，所以第 1 高是 8。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        let nums;
        if (i % 3 === 0) nums = r.arr(n, -3, 3);
        else if (i % 3 === 1) nums = r.arr(n, -20, 20);
        else nums = r.arr(n, -1000, 1000);
        const distinct = new Set(nums).size;
        const k = r.int(1, distinct);
        return [nums, k];
      },
      edges: [
        [[1, 1, 2, 2, 3], 1],
        [[5, 5, 5, 1], 2],
        [[7], 1],
        [[-2, -2, -1, -1, 0], 3],
        [[9, 8, 9, 8], 1]
      ],
      cpp: CPP_HEAP + `

int kth_most_frequent_value(vector<int>& nums, int k) {
    // 统计不同值及其频次
    vector<int> vals, cnts;
    for (int x : nums) {
        int p = -1;
        for (int i = 0; i < (int)vals.size(); i++) if (vals[i] == x) { p = i; break; }
        if (p < 0) { vals.push_back(x); cnts.push_back(1); }
        else cnts[p]++;
    }
    // 按「频次降序、数值升序」插入排序
    for (int i = 1; i < (int)vals.size(); i++) {
        int v = vals[i], c = cnts[i], j = i - 1;
        while (j >= 0 && (cnts[j] < c || (cnts[j] == c && vals[j] > v))) {
            vals[j + 1] = vals[j];
            cnts[j + 1] = cnts[j];
            j--;
        }
        vals[j + 1] = v;
        cnts[j + 1] = c;
    }
    return vals[k - 1];
}`,
      py: PY_HEAP + `


def kth_most_frequent_value(nums, k):
    # 统计不同值及其频次
    vals = []
    cnts = []
    for x in nums:
        p = -1
        for i in range(len(vals)):
            if vals[i] == x:
                p = i
                break
        if p < 0:
            vals.append(x)
            cnts.append(1)
        else:
            cnts[p] += 1
    # 按「频次降序、数值升序」插入排序
    for i in range(1, len(vals)):
        v = vals[i]
        c = cnts[i]
        j = i - 1
        while j >= 0 and (cnts[j] < c or (cnts[j] == c and vals[j] > v)):
            vals[j + 1] = vals[j]
            cnts[j + 1] = cnts[j]
            j -= 1
        vals[j + 1] = v
        cnts[j + 1] = c
    return vals[k - 1]`,
      idea: ["先统计每个不同值的频次，把数值与频次放在平行数组里。", "按「频次降序、同频数值升序」插入排序，第 k 名就落在下标 `k-1`。", "若只关心前 k 名，用大小为 k 的堆维护候选即可，不必整体排序。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "统计后排序",
      challenge: "O(n + d log k)"
    },
    {
      id: "ht-closest-k-pairs",
      title: "差值最小的 k 个数对",
      difficulty: "困难",
      fn: "closest_k_pairs",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定整数数组 `nums`，考虑所有下标对 `(i, j)`（`i < j`）。每个数对写成 `[较小值, 较大值]`。请按「差值从小到大；差值相同时较小值小的在前；仍相同时较大值小的在前」排序，返回**差值最小的 `k` 个数对**。保证 `1 <= k <= n(n-1)/2`。",
      constraints: ["2 <= nums.length <= 20", "1 <= k <= n(n-1)/2", "-1000 <= nums[i] <= 1000"],
      points: ["数对个数是 `n(n-1)/2`，最多 190 个，全部枚举后按自定义顺序排序即可。"],
      notes: ["数对 (1,3) 与 (3,5) 差值都是 2，较小值 1 更小，所以排前面，取前 2 个得 [[1,3],[3,5]]。", "只有一个数对 (1,2)，差值为 1。", "两个数相同时数对写成 [5,5]，差值 0。"],
      gen: function (r, i) {
        const n = r.int(2, 20);
        const k = r.int(1, (n * (n - 1)) / 2);
        let lo = -1000, hi = 1000;
        if (i % 3 === 2) { lo = -5; hi = 5; }
        return [r.arr(n, lo, hi), k];
      },
      edges: [
        [[1, 5, 3], 2],
        [[1, 2, 4], 1],
        [[5, 5], 1],
        [[-3, 0, 3], 2],
        [[7, 7, 7], 3]
      ],
      cpp: CPP_HEAP + `

vector<vector<int>> closest_k_pairs(vector<int>& nums, int k) {
    // 枚举所有数对，统一写成 [较小值, 较大值]
    vector<vector<int>> ps;
    int n = (int)nums.size();
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int x = nums[i], y = nums[j];
            if (x > y) { int t = x; x = y; y = t; }
            vector<int> p;
            p.push_back(x);
            p.push_back(y);
            ps.push_back(p);
        }
    }
    // 按「差值升序、较小值升序、较大值升序」插入排序
    for (int i = 1; i < (int)ps.size(); i++) {
        vector<int> cur = ps[i];
        int cd = cur[1] - cur[0], j = i - 1;
        while (j >= 0) {
            int od = ps[j][1] - ps[j][0];
            bool greater = od > cd;
            if (od == cd && ps[j][0] > cur[0]) greater = true;
            if (od == cd && ps[j][0] == cur[0] && ps[j][1] > cur[1]) greater = true;
            if (!greater) break;
            ps[j + 1] = ps[j];
            j--;
        }
        ps[j + 1] = cur;
    }
    vector<vector<int>> out;
    for (int i = 0; i < k; i++) out.push_back(ps[i]);
    return out;
}`,
      py: PY_HEAP + `


def closest_k_pairs(nums, k):
    # 枚举所有数对，统一写成 [较小值, 较大值]
    ps = []
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            x = nums[i]
            y = nums[j]
            if x > y:
                t = x
                x = y
                y = t
            ps.append([x, y])
    # 按「差值升序、较小值升序、较大值升序」插入排序
    for i in range(1, len(ps)):
        cur = ps[i]
        cd = cur[1] - cur[0]
        j = i - 1
        while j >= 0:
            od = ps[j][1] - ps[j][0]
            greater = od > cd
            if od == cd and ps[j][0] > cur[0]:
                greater = True
            if od == cd and ps[j][0] == cur[0] and ps[j][1] > cur[1]:
                greater = True
            if not greater:
                break
            ps[j + 1] = ps[j]
            j -= 1
        ps[j + 1] = cur
    return ps[:k]`,
      idea: ["把所有 `i < j` 的下标对枚举出来，每个都规整成 `[较小值, 较大值]`。", "用「差值升序、较小值升序、较大值升序」这个自定义顺序做插入排序。", "取排序后的前 k 个数对即可；数对最多 190 个，插入排序完全够用。"],
      time: "O(n^4)",
      space: "O(n^2)",
      methodName: "枚举数对后自定义排序",
      challenge: "O(n^2 log n)"
    },
    {
      id: "ht-remove-k-largest-sum",
      title: "移除最大的 k 个元素后的和",
      difficulty: "简单",
      fn: "remove_k_largest_sum",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `k`，把数组中**最大的 `k` 个元素**全部移除（重复元素各算一次），返回剩下所有元素之和。保证 `0 <= k <= nums.length`。允许数组在原题面语义下为空，此时和为 0。",
      constraints: ["0 <= nums.length <= 50", "0 <= k <= nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["总和减去「最大的 k 个之和」即可；k 可能是 0，注意边界。"],
      notes: ["总和 10，最大的两个是 4 和 3，剩余和是 1+2=3。", "只有一个元素且移除它，剩下为空，和为 0。", "总和 -6，移除最大的一行 -1 后剩 -2 + -3 = -5。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const k = r.int(0, n);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000), k];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000), k];
        return [r.arr(n, -5, 5), k];
      },
      edges: [
        [[1, 2, 3, 4], 2],
        [[5], 1],
        [[-1, -2, -3], 1],
        [[1, 2], 0],
        [[1000000000, 1000000000, 1], 2]
      ],
      cpp: CPP_HEAP + `

long long remove_k_largest_sum(vector<int>& nums, int k) {
    // 先求总和；再用小顶堆保留最大的 k 个，把它们从总和中扣掉
    long long total = 0;
    for (int x : nums) total += x;
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int x : nums) {
        pq.push(x);
        if ((int)pq.size() > k) pq.pop();
    }
    long long removed = 0;
    while (!pq.empty()) {
        removed += pq.top();
        pq.pop();
    }
    return total - removed;
}`,
      py: PY_HEAP + `


def remove_k_largest_sum(nums, k):
    # 先求总和；再用小顶堆保留最大的 k 个，把它们从总和中扣掉
    total = 0
    for x in nums:
        total += x
    h = []
    for x in nums:
        miao_push(h, x)
        if len(h) > k:
            miao_pop(h)
    removed = 0
    for x in h:
        removed += x
    return total - removed`,
      idea: ["先扫一遍求整个数组的总和 `total`。", "然后用大小为 k 的小顶堆筛出最大的 k 个，累加得到 `removed`。", "答案是 `total - removed`；k 为 0 时堆会保持为空，扣掉 0，结果就是总和。"],
      time: "O(n log k)",
      space: "O(k)",
      methodName: "总和减去前 k 大之和"
    },
    {
      id: "ht-heap-siftup-swaps",
      title: "建堆时的上浮交换次数",
      difficulty: "困难",
      fn: "heap_siftup_swaps",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "从一个空的小顶堆开始，按 `nums` 的顺序把每个数依次插入：新元素放到堆尾，然后不断和父结点比较，比父结点小就交换，直到满足小顶堆性质。请返回整个建堆过程中**发生的交换总次数**（每次交换相邻的父子结点计 1 次）。",
      constraints: ["0 <= nums.length <= 40", "-1000 <= nums[i] <= 1000"],
      points: ["关键是把上浮过程里每一次实际的父子交换都数进去，而不是只数比较次数。"],
      notes: ["依次插入 1、2、3：新元素都没比父结点小，交换 0 次。", "依次插入 3、2、1：插入 2 时交换 1 次；插入 1 时先与根交换 1 次（累计 2），到达根停止，共 2 次。", "依次插入 2、1：插入 1 时交换 1 次。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) {
          const v = [];
          let cur = r.int(-100, 100);
          for (let t = 0; t < n; t++) {
            v.push(cur);
            cur -= r.int(0, 30);
          }
          return [v];
        }
        return [r.arr(n, -10, 10)];
      },
      edges: [
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[2, 1]],
        [[]],
        [[5, 5, 5]]
      ],
      cpp: CPP_HEAP + `

int heap_siftup_swaps(vector<int>& nums) {
    // 逐个插入小顶堆：每一步上浮中的父子交换都计数
    vector<int> h;
    int swaps = 0;
    for (int x : nums) {
        h.push_back(x);
        int i = (int)h.size() - 1;
        while (i > 0) {
            int p = (i - 1) / 2;
            if (h[p] <= h[i]) break;
            int t = h[p]; h[p] = h[i]; h[i] = t;
            swaps++;
            i = p;
        }
    }
    return swaps;
}`,
      py: PY_HEAP + `


def heap_siftup_swaps(nums):
    # 逐个插入小顶堆：每一步上浮中的父子交换都计数
    h = []
    swaps = 0
    for x in nums:
        h.append(x)
        i = len(h) - 1
        while i > 0:
            p = (i - 1) // 2
            if h[p] <= h[i]:
                break
            t = h[p]
            h[p] = h[i]
            h[i] = t
            swaps += 1
            i = p
    return swaps`,
      idea: ["按顺序把元素放到堆尾，然后执行标准的上浮：只要比父结点小就交换。", "每完成一次父子交换就把计数器加一，直到根结点或不再小于父结点为止。", "把所有插入的上浮次数累加，就是整个建堆过程的交换总次数。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "逐个插入并统计上浮交换"
    }
  ]
};
