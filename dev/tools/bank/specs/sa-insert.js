/* 喵站 · 题库 spec · 插入 / 选择排序实现（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件围绕「把插入排序、选择排序真正实现出来」：
 * 升序 / 降序 / 按关键字排序的结果、按步输出插入位置、稳定性判断、
 * 以及只排一部分（区间、前缀、前 k 小、按 pivot 划分）的各种变形。
 * 与 sa-bubble.js（排序过程模拟）不重复同一个任务。
 */
const TOPIC = "排序";

/* 返回升序排好的新数组副本（只用来在 gen 里造数据，不参与判题） */
function sortedCopy(a) {
  const b = a.slice();
  b.sort(function (x, y) { return x - y; });
  return b;
}

module.exports = {
  topic: TOPIC,
  problems: [
    /* ---------------- 1. 插入排序得到的升序数组 ---------------- */
    {
      id: "sai-insert-asc",
      title: "插入排序得到的升序数组",
      difficulty: "简单",
      fn: "insertion_sort_asc",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "请用**插入排序**把 `nums` 排成升序并返回排序后的数组。插入排序的做法是：从下标 1 开始，把当前元素向左插入到前面已经排好序的前缀中的正确位置。不要直接调用库排序。",
      constraints: ["0 <= nums.length <= 50", "-100 <= nums[i] <= 100"],
      notes: ["处理 1 时把它插到 3 前面，处理 2 时插到 3 前面，得到 1,2,3。", "数组已经升序，每个元素都不用移动，原样返回。", "逆序数组 3,2,1 逐个插入后得到 1,2,3。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        if (i % 5 === 0) return [sortedCopy(r.arr(n, -100, 100))];
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[3, 1, 2]],
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[]],
        [[2, 2, 1]],
        [[5, -1, 0]],
      ],
      cpp: `vector<int> insertion_sort_asc(vector<int>& nums) {
    int n = (int)nums.size();
    // 从下标 1 开始，把每个元素插入到左边有序前缀的正确位置
    for (int i = 1; i < n; i++) {
        int cur = nums[i];
        int j = i - 1;
        while (j >= 0 && nums[j] > cur) {
            nums[j + 1] = nums[j];     // 比 cur 大的元素整体右移
            j--;
        }
        nums[j + 1] = cur;
    }
    return nums;
}`,
      py: `def insertion_sort_asc(nums):
    n = len(nums)
    # 从下标 1 开始，把每个元素插入到左边有序前缀的正确位置
    for i in range(1, n):
        cur = nums[i]
        j = i - 1
        while j >= 0 and nums[j] > cur:
            nums[j + 1] = nums[j]      # 比 cur 大的元素整体右移
            j -= 1
        nums[j + 1] = cur
    return nums`,
      idea: ["维护前缀 `[0, i-1]` 已经升序，把 `nums[i]` 当作要插入的新元素。", "从右往左把比它大的元素逐个右移一位，直到遇到不大于它的元素。", "把新元素放进空出来的位置，处理完所有元素数组就有序了。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "插入排序"
    },

    /* ---------------- 2. 选择排序得到的升序数组 ---------------- */
    {
      id: "sai-select-asc",
      title: "选择排序得到的升序数组",
      difficulty: "简单",
      fn: "selection_sort_asc",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "请用**选择排序**把 `nums` 排成升序并返回排序后的数组。选择排序的做法是：第 `i` 轮在未排序部分 `[i, n-1]` 中找到最小元素，把它与 `nums[i]` 交换。不要直接调用库排序。",
      constraints: ["0 <= nums.length <= 50", "-100 <= nums[i] <= 100"],
      notes: ["第一轮把最小的 1 换到最前面，第二轮把 2 换到下标 1，得到 1,2,3。", "已经升序时每轮最小值都在当前位置，数组不变。", "逆序数组每轮依次把 1、2 换到前面，最后得到 1,2,3。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        if (i % 5 === 0) return [sortedCopy(r.arr(n, -100, 100))];
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[3, 1, 2]],
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[]],
        [[2, 2, 1]],
        [[5, -1, 0]],
      ],
      cpp: `vector<int> selection_sort_asc(vector<int>& nums) {
    int n = (int)nums.size();
    // 每一轮在未排序部分找最小值，换到本轮起点
    for (int i = 0; i + 1 < n; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (nums[j] < nums[minIdx]) minIdx = j;
        }
        int t = nums[i];
        nums[i] = nums[minIdx];
        nums[minIdx] = t;
    }
    return nums;
}`,
      py: `def selection_sort_asc(nums):
    n = len(nums)
    # 每一轮在未排序部分找最小值，换到本轮起点
    for i in range(n - 1):
        minIdx = i
        for j in range(i + 1, n):
            if nums[j] < nums[minIdx]:
                minIdx = j
        nums[i], nums[minIdx] = nums[minIdx], nums[i]
    return nums`,
      idea: ["外层控制本轮要填的位置 `i`，内层在 `[i, n-1]` 中找最小值下标。", "把找到的最小值与 `nums[i]` 交换，前 `i+1` 个位置就固定下来了。", "最后一个元素不用再处理，循环结束数组已升序。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "选择排序"
    },

    /* ---------------- 3. 插入排序得到的降序数组 ---------------- */
    {
      id: "sai-insert-desc",
      title: "插入排序得到的降序数组",
      difficulty: "简单",
      fn: "insertion_sort_desc",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "请用**插入排序**把 `nums` 按**降序**排好并返回。降序版插入排序和升序版唯一的区别是：只有当左边元素**小于**当前元素时才继续往左移动它。",
      constraints: ["0 <= nums.length <= 50", "-100 <= nums[i] <= 100"],
      notes: ["处理 1 时不动，处理 2 时需要把 1、3 都右移，最后得到 3,2,1。", "已经降序的数组不需要任何移动。", "已经升序的数组每一轮都要插到最前面，最后得到 3,2,1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        if (i % 5 === 0) {
          const a = r.arr(n, -100, 100);
          a.sort(function (x, y) { return y - x; });
          return [a];
        }
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[1, 3, 2]],
        [[3, 2, 1]],
        [[1, 2, 3]],
        [[]],
        [[5, 5, 1]],
        [[1]],
      ],
      cpp: `vector<int> insertion_sort_desc(vector<int>& nums) {
    int n = (int)nums.size();
    // 和升序插入排序一样，只是比较方向反过来
    for (int i = 1; i < n; i++) {
        int cur = nums[i];
        int j = i - 1;
        while (j >= 0 && nums[j] < cur) {
            nums[j + 1] = nums[j];
            j--;
        }
        nums[j + 1] = cur;
    }
    return nums;
}`,
      py: `def insertion_sort_desc(nums):
    n = len(nums)
    # 和升序插入排序一样，只是比较方向反过来
    for i in range(1, n):
        cur = nums[i]
        j = i - 1
        while j >= 0 and nums[j] < cur:
            nums[j + 1] = nums[j]
            j -= 1
        nums[j + 1] = cur
    return nums`,
      idea: ["前面维护的仍是「已排好的前缀」，只是按降序排。", "当前元素要从右往左越过所有比它小的元素。", "把比较条件从「左边更大」改成「左边更小」，其余步骤完全一样。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "降序插入"
    },

    /* ---------------- 4. 按绝对值升序的插入排序结果 ---------------- */
    {
      id: "sai-insert-by-abs",
      title: "按绝对值升序的插入排序结果",
      difficulty: "中等",
      fn: "insertion_sort_by_abs",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "请用**插入排序**把 `nums` 按**绝对值从小到大**排列并返回。绝对值相同的元素保持它们在原数组中的相对顺序（因为插入排序是稳定的，只要比较时用严格大于即可）。",
      constraints: ["0 <= nums.length <= 50", "-50 <= nums[i] <= 50"],
      notes: ["绝对值分别是 1、2、3，排序后是 -1,2,3。", "绝对值是 2、2、1：1 的绝对值最小排最前，-2 和 2 绝对值相同且 -2 原来在前，得到 1,-2,2。", "三个数的绝对值都是 1，稳定排序保持原相对顺序，得到 1,1,-1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        return [r.arr(n, -50, 50)];
      },
      edges: [
        [[3, -1, 2]],
        [[-2, 2, 1]],
        [[1, 1, -1]],
        [[]],
        [[0, -5]],
        [[-3, 0, 3]],
      ],
      cpp: `int abs_of(int x) {
    return x < 0 ? -x : x;
}

vector<int> insertion_sort_by_abs(vector<int>& nums) {
    int n = (int)nums.size();
    // 插入排序的稳定来自「严格大于才继续往左」，绝对值相等就停住
    for (int i = 1; i < n; i++) {
        int cur = nums[i];
        int j = i - 1;
        while (j >= 0 && abs_of(nums[j]) > abs_of(cur)) {
            nums[j + 1] = nums[j];
            j--;
        }
        nums[j + 1] = cur;
    }
    return nums;
}`,
      py: `def insertion_sort_by_abs(nums):
    n = len(nums)
    # 插入排序的稳定来自「严格大于才继续往左」，绝对值相等就停住
    for i in range(1, n):
        cur = nums[i]
        j = i - 1
        while j >= 0 and abs(nums[j]) > abs(cur):
            nums[j + 1] = nums[j]
            j -= 1
        nums[j + 1] = cur
    return nums`,
      idea: ["排序关键字从「数值本身」换成「绝对值」。", "只有左边元素的绝对值严格大于当前元素的绝对值时才右移，相等就停下。", "这样绝对值相同的元素不会被越过，相对顺序自然保持。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "换关键字插入"
    },

    /* ---------------- 5. 按数位和升序的选择排序结果 ---------------- */
    {
      id: "sai-select-by-digit-sum",
      title: "按数位和升序的选择排序结果",
      difficulty: "中等",
      fn: "selection_sort_by_digit_sum",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "请用**选择排序**把非负整数数组 `nums` 重新排列：先比数位和（十进制各位数字之和），数位和相同时再比数值本身，都按升序。返回排好的数组。",
      constraints: ["0 <= nums.length <= 50", "0 <= nums[i] <= 120"],
      notes: ["数位和分别是 2、2、2，三者数位和相同，再按数值升序，得到 2,11,101。", "10 和 100 的数位和都是 1，10 更小排前面；9 的数位和是 9 排最后，得到 10,100,9。", "数位和依次是 1、2、3，已经符合要求，原样返回。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        return [r.arr(n, 0, 120)];
      },
      edges: [
        [[11, 2, 101]],
        [[100, 9, 10]],
        [[1, 2, 3]],
        [[]],
        [[5]],
        [[19, 91]],
      ],
      cpp: `int digit_sum_of(int x) {
    int s = 0;
    while (x > 0) {
        s += x % 10;
        x /= 10;
    }
    return s;
}

bool key_less(int a, int b) {
    int sa = digit_sum_of(a);
    int sb = digit_sum_of(b);
    if (sa != sb) return sa < sb;   // 先比数位和
    return a < b;                   // 数位和相同再比数值
}

vector<int> selection_sort_by_digit_sum(vector<int>& nums) {
    int n = (int)nums.size();
    for (int i = 0; i + 1 < n; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (key_less(nums[j], nums[best])) best = j;
        }
        int t = nums[i];
        nums[i] = nums[best];
        nums[best] = t;
    }
    return nums;
}`,
      py: `def digit_sum_of(x):
    s = 0
    while x > 0:
        s += x % 10
        x //= 10
    return s


def key_less(a, b):
    sa = digit_sum_of(a)
    sb = digit_sum_of(b)
    if sa != sb:
        return sa < sb        # 先比数位和
    return a < b              # 数位和相同再比数值


def selection_sort_by_digit_sum(nums):
    n = len(nums)
    for i in range(n - 1):
        best = i
        for j in range(i + 1, n):
            if key_less(nums[j], nums[best]):
                best = j
        nums[i], nums[best] = nums[best], nums[i]
    return nums`,
      idea: ["写一个关键字比较函数：先算数位和，数位和相同再比原数值。", "选择排序每轮用这个比较函数挑出「最小」的元素。", "把挑中的元素换到本轮起点，循环结束即可。"],
      time: "O(n^2 log V)",
      space: "O(1)",
      methodName: "按关键字选择"
    },

    /* ---------------- 6. 按个位数字稳定排序的结果 ---------------- */
    {
      id: "sai-insert-stable-mod-key",
      title: "按个位数字稳定排序的结果",
      difficulty: "中等",
      fn: "stable_sort_by_last_digit",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "请用**插入排序**把非负整数数组 `nums` 按**个位数字**从小到大排列；个位数字相同的元素保持它们在原数组中的相对顺序（稳定）。返回排序后的数组。",
      constraints: ["0 <= nums.length <= 50", "0 <= nums[i] <= 99"],
      notes: ["个位分别是 1、3、4，已经按个位升序，返回 21,3,14。", "三个数的个位都是 3，稳定排序保持原顺序，返回 3,13,23。", "个位是 0 的 10 排在个位是 1 的 1 前面，返回 10,1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        return [r.arr(n, 0, 99)];
      },
      edges: [
        [[21, 3, 14]],
        [[3, 13, 23]],
        [[10, 1]],
        [[]],
        [[5]],
        [[12, 2, 22]],
      ],
      cpp: `vector<int> stable_sort_by_last_digit(vector<int>& nums) {
    int n = (int)nums.size();
    // 插入排序，关键字是个位数字；个位相同不算「更大」，所以不会越过相等的元素
    for (int i = 1; i < n; i++) {
        int cur = nums[i];
        int j = i - 1;
        while (j >= 0 && nums[j] % 10 > cur % 10) {
            nums[j + 1] = nums[j];
            j--;
        }
        nums[j + 1] = cur;
    }
    return nums;
}`,
      py: `def stable_sort_by_last_digit(nums):
    n = len(nums)
    # 插入排序，关键字是个位数字；个位相同不算「更大」，所以不会越过相等的元素
    for i in range(1, n):
        cur = nums[i]
        j = i - 1
        while j >= 0 and nums[j] % 10 > cur % 10:
            nums[j + 1] = nums[j]
            j -= 1
        nums[j + 1] = cur
    return nums`,
      idea: ["用插入排序，比较时只看 `x % 10` 这个关键字。", "只有左边元素的个位严格更大时才右移，个位相同就停下。", "这样同个位的元素不会被互相越过，稳定性由此保证。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "稳定按关键字插入"
    },

    /* ---------------- 7. 选择排序后各元素的原下标 ---------------- */
    {
      id: "sai-select-origin-indices",
      title: "选择排序后各元素的原下标",
      difficulty: "中等",
      fn: "selection_origin_indices",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "对 `nums` 执行升序选择排序（第 `i` 轮在 `[i, n-1]` 中找最小元素，有并列时取下标最小的那个，再与 `nums[i]` 交换）。请返回排序完成后，每个位置上元素**在原数组中的下标**。",
      constraints: ["0 <= nums.length <= 50", "-20 <= nums[i] <= 20"],
      notes: ["排序后是 1,2,3，它们原来分别在下标 1、2、0，返回 [1,2,0]。", "排序后是 1,2,2：第一个 1 来自原下标 2，两个 2 原来在下标 0、1，返回 [2,1,0]。", "已经升序，选择排序不会交换任何元素，原下标顺序就是 0,1,2。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        return [r.arr(n, -20, 20)];
      },
      edges: [
        [[3, 1, 2]],
        [[2, 2, 1]],
        [[1, 2, 3]],
        [[]],
        [[5, 5, 5]],
        [[3, 1, 1]],
      ],
      cpp: `vector<int> selection_origin_indices(vector<int>& nums) {
    int n = (int)nums.size();
    // pos[k] 记录当前下标 k 上站着的元素原本在下标几
    vector<int> pos(n);
    for (int i = 0; i < n; i++) pos[i] = i;
    for (int i = 0; i + 1 < n; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (nums[j] < nums[minIdx]) minIdx = j;
        }
        // 值和身份要一起交换，才能追踪每个元素从哪来
        int tv = nums[i];
        nums[i] = nums[minIdx];
        nums[minIdx] = tv;
        int tp = pos[i];
        pos[i] = pos[minIdx];
        pos[minIdx] = tp;
    }
    return pos;
}`,
      py: `def selection_origin_indices(nums):
    n = len(nums)
    # pos[k] 记录当前下标 k 上站着的元素原本在下标几
    pos = list(range(n))
    for i in range(n - 1):
        minIdx = i
        for j in range(i + 1, n):
            if nums[j] < nums[minIdx]:
                minIdx = j
        # 值和身份要一起交换，才能追踪每个元素从哪来
        nums[i], nums[minIdx] = nums[minIdx], nums[i]
        pos[i], pos[minIdx] = pos[minIdx], pos[i]
    return pos`,
      idea: ["只排值的话会丢失「元素原来在哪」的信息，所以另开一个身份数组同步交换。", "每轮照选择排序找到最小值下标，把值和身份一起换到位置 `i`。", "排序结束后身份数组就是每个位置元素的原下标。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "带身份选择排序"
    },

    /* ---------------- 8. 插入排序每一步插入到的下标 ---------------- */
    {
      id: "sai-insert-positions",
      title: "插入排序每一步插入到的下标",
      difficulty: "简单",
      fn: "insertion_positions",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "对 `nums` 做升序插入排序，把处理下标 `i`（`i` 从 1 开始）的元素算作一步。返回长度为 `n-1` 的数组，第 `i-1` 项记录处理下标 `i` 的元素时，它最终被放到的位置下标。若 `n < 2` 返回空数组。",
      constraints: ["0 <= nums.length <= 50", "-100 <= nums[i] <= 100"],
      notes: ["处理 1 时插到下标 0，处理 2 时插到下标 1，返回 [0,1]。", "数组已经升序，每个元素都插回自己原来的位置，返回 [1,2]。", "逆序数组 3,2,1：插入 2 到下标 0，插入 1 到下标 0，返回 [0,0]。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        if (i % 5 === 0) return [sortedCopy(r.arr(n, -100, 100))];
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[3, 1, 2]],
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[]],
        [[2, 2, 1]],
        [[1]],
      ],
      cpp: `vector<int> insertion_positions(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> out;
    for (int i = 1; i < n; i++) {
        int cur = nums[i];
        int j = i - 1;
        while (j >= 0 && nums[j] > cur) {
            nums[j + 1] = nums[j];
            j--;
        }
        nums[j + 1] = cur;
        out.push_back(j + 1);      // 插入后元素所在的下标
    }
    return out;
}`,
      py: `def insertion_positions(nums):
    n = len(nums)
    out = []
    for i in range(1, n):
        cur = nums[i]
        j = i - 1
        while j >= 0 and nums[j] > cur:
            nums[j + 1] = nums[j]
            j -= 1
        nums[j + 1] = cur
        out.append(j + 1)          # 插入后元素所在的下标
    return out`,
      idea: ["照常执行插入排序，注意记录每步挪完之后元素落脚的位置。", "循环里 `j` 最后指向「比 cur 小的最后一个元素」，所以 `j+1` 就是插入位置。", "把每步的 `j+1` 按顺序收集起来。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "记录落脚点"
    },

    /* ---------------- 9. 二分插入排序每一步的插入下标 ---------------- */
    {
      id: "sai-insert-binary-positions",
      title: "二分插入排序每一步的插入下标",
      difficulty: "中等",
      fn: "binary_insertion_positions",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "二分插入排序：处理下标 `i` 的元素时，先用二分在已有序的前缀里找到**第一个严格大于它的元素**的位置，再把这个元素插进去（这保证排序是稳定的）。请返回每一步二分得到的插入下标组成的数组。若 `n < 2` 返回空数组。",
      constraints: ["0 <= nums.length <= 50", "-100 <= nums[i] <= 100"],
      notes: ["处理 1 时前缀只有 3，第一个大于 1 的位置是 0；处理 2 时前缀 1,3，第一个大于 2 的位置是 1，返回 [0,1]。", "数组已经升序，二分总会找到末尾的下一位，返回 [1,2]。", "插入 1 时前缀是 2,2，没有严格大于 1 的元素（都更大），第一个大于 1 的位置是 0，返回 [1,0]。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        if (i % 5 === 0) return [sortedCopy(r.arr(n, -100, 100))];
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[3, 1, 2]],
        [[1, 2, 3]],
        [[2, 2, 1]],
        [[]],
        [[3, 2, 1]],
        [[1]],
      ],
      cpp: `vector<int> binary_insertion_positions(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> out;
    for (int i = 1; i < n; i++) {
        int cur = nums[i];
        // 在 [0, i-1] 这 i 个有序元素里二分找第一个严格大于 cur 的位置
        int lo = 0, hi = i - 1;
        int pos = i;               // 都比 cur 小的时候插到末尾
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            if (nums[mid] > cur) {
                pos = mid;
                hi = mid - 1;
            } else {
                lo = mid + 1;
            }
        }
        // 把 pos 到 i-1 的元素整体右移一位，再放入 cur
        for (int k = i; k > pos; k--) nums[k] = nums[k - 1];
        nums[pos] = cur;
        out.push_back(pos);
    }
    return out;
}`,
      py: `def binary_insertion_positions(nums):
    n = len(nums)
    out = []
    for i in range(1, n):
        cur = nums[i]
        # 在 [0, i-1] 这 i 个有序元素里二分找第一个严格大于 cur 的位置
        lo = 0
        hi = i - 1
        pos = i                # 都比 cur 小的时候插到末尾
        while lo <= hi:
            mid = (lo + hi) // 2
            if nums[mid] > cur:
                pos = mid
                hi = mid - 1
            else:
                lo = mid + 1
        # 把 pos 到 i-1 的元素整体右移一位，再放入 cur
        for k in range(i, pos, -1):
            nums[k] = nums[k - 1]
        nums[pos] = cur
        out.append(pos)
    return out`,
      idea: ["前缀已经有序，用二分找「第一个严格大于当前元素」的位置，这比线性查找快。", "找到位置后把该位置及右边的元素整体右移一位，再把当前元素放进去。", "严格大于保证了相同元素后来者排在后面，排序因此稳定。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "二分插入"
    },

    /* ---------------- 10. 选择排序每一轮交换的下标对 ---------------- */
    {
      id: "sai-select-swap-pairs",
      title: "选择排序每一轮交换的下标对",
      difficulty: "中等",
      fn: "selection_swap_pairs",
      params: [["nums", "int[]"]],
      ret: "int[][]",
      cases: 32,
      intro: "对 `nums` 做升序选择排序：第 `i` 轮在未排序部分 `[i, n-1]` 里找最小值（并列取下标最小），只有最小值下标不是 `i` 时才交换。请返回**发生了交换的那些轮次**，每一项是 `[i, 最小值下标]`（按轮次先后）。没有交换时返回空数组。",
      constraints: ["0 <= nums.length <= 8", "-20 <= nums[i] <= 20"],
      notes: ["第一轮把下标 1 上的 1 换到 0，第二轮把下标 2 上的 2 换到 1，返回 [[0,1],[1,2]]。", "已经升序时每轮最小值都在本轮起点，不发生交换，返回空数组。", "3,2,1 第一轮直接把下标 2 的 1 换到最前面，之后就有序了，返回 [[0,2]]。"],
      gen: function (r, i) {
        const n = r.int(0, 8);
        return [r.arr(n, -20, 20)];
      },
      edges: [
        [[3, 1, 2]],
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[]],
        [[2, 1]],
        [[2, 2, 1]],
      ],
      cpp: `vector<vector<int>> selection_swap_pairs(vector<int>& nums) {
    int n = (int)nums.size();
    vector<vector<int>> ans;
    for (int i = 0; i + 1 < n; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (nums[j] < nums[minIdx]) minIdx = j;
        }
        if (minIdx != i) {
            int t = nums[i];
            nums[i] = nums[minIdx];
            nums[minIdx] = t;
            vector<int> pair;
            pair.push_back(i);
            pair.push_back(minIdx);
            ans.push_back(pair);
        }
    }
    return ans;
}`,
      py: `def selection_swap_pairs(nums):
    n = len(nums)
    ans = []
    for i in range(n - 1):
        minIdx = i
        for j in range(i + 1, n):
            if nums[j] < nums[minIdx]:
                minIdx = j
        if minIdx != i:
            nums[i], nums[minIdx] = nums[minIdx], nums[i]
            ans.append([i, minIdx])
    return ans`,
      idea: ["每轮先用线性扫描找到最小值下标（严格小于保证并列取靠前的）。", "下标不同就交换，并把这一对 `[i, minIdx]` 记下来。", "按轮次顺序追加，最后返回记录列表。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "逐轮记录交换"
    },

    /* ---------------- 11. 有序数组里新元素的插入下标 ---------------- */
    {
      id: "sai-insert-new-position",
      title: "有序数组里新元素的插入下标",
      difficulty: "简单",
      fn: "sorted_insert_position",
      params: [["nums", "int[]"], ["x", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**已经升序**的整数数组 `nums` 和一个整数 `x`，请返回把 `x` 插入数组后仍然保持升序的那个下标。若有多个相同值的元素，要求插在所有不大于 `x` 的元素后面（即返回第一个严格大于 `x` 的元素位置；都不大于时返回 `n`）。请用二分查找实现。",
      constraints: ["0 <= nums.length <= 100", "-50 <= nums[i] <= 50", "-60 <= x <= 60"],
      notes: ["升序数组 1,3,5 中第一个严格大于 2 的是 3（下标 1），所以插入下标是 1。", "x = 0 比所有元素都小，第一个严格大于 0 的是 1（下标 0）。", "x = 9 比所有元素都大，返回数组长度 3。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const a = sortedCopy(r.arr(n, -50, 50));
        let x;
        if (n > 0 && r.bool()) x = a[r.int(0, n - 1)];
        else x = r.int(-60, 60);
        return [a, x];
      },
      edges: [
        [[1, 3, 5], 2],
        [[1, 3, 5], 0],
        [[1, 3, 5], 9],
        [[], 7],
        [[2, 2, 2], 2],
        [[1, 2, 3], 1],
      ],
      cpp: `int sorted_insert_position(vector<int>& nums, int x) {
    // 左闭右开的二分：找第一个 nums[mid] > x 的位置
    int lo = 0;
    int hi = (int)nums.size();
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (nums[mid] > x) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def sorted_insert_position(nums, x):
    # 左闭右开的二分：找第一个 nums[mid] > x 的位置
    lo = 0
    hi = len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > x:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["这是「上界」二分：要找的是第一个严格大于 `x` 的位置。", "`nums[mid] <= x` 时答案一定在右半边，否则在左半边（含 `mid`）。", "区间收缩到空时 `lo` 就是插入下标，空数组时自然得到 0。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "二分找上界"
    },

    /* ---------------- 12. 插入排序每步被越过元素之和 ---------------- */
    {
      id: "sai-insert-crossed-sum",
      title: "插入排序每步被越过元素之和",
      difficulty: "中等",
      fn: "insertion_crossed_sum",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "对 `nums` 做升序插入排序，把处理下标 `i`（`i` 从 1 开始）的元素算作一步。某个元素被向右挪一位，就叫当前元素「越过」了它。请返回长度为 `n-1` 的数组，第 `i-1` 项是处理下标 `i` 的元素时，被越过的所有元素的**数值之和**。若 `n < 2` 返回空数组。",
      constraints: ["0 <= nums.length <= 50", "-100 <= nums[i] <= 100"],
      notes: ["处理 1 时越过了 3（和 3），处理 2 时也越过 3（和 3），返回 [3,3]。", "数组已经升序，每一步都没有越过任何元素，返回 [0,0]。", "逆序 3,2,1：插入 2 越过 3（和 3），插入 1 越过 2 和 3（和 5），返回 [3,5]。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        if (i % 5 === 0) return [sortedCopy(r.arr(n, -100, 100))];
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[3, 1, 2]],
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[]],
        [[5, 1]],
        [[2, 2, 1]],
      ],
      cpp: `vector<int> insertion_crossed_sum(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> out;
    for (int i = 1; i < n; i++) {
        int cur = nums[i];
        int j = i - 1;
        int sum = 0;
        while (j >= 0 && nums[j] > cur) {
            sum += nums[j];        // 这个元素被越过，把它的值累加
            nums[j + 1] = nums[j];
            j--;
        }
        nums[j + 1] = cur;
        out.push_back(sum);
    }
    return out;
}`,
      py: `def insertion_crossed_sum(nums):
    n = len(nums)
    out = []
    for i in range(1, n):
        cur = nums[i]
        j = i - 1
        total = 0
        while j >= 0 and nums[j] > cur:
            total += nums[j]       # 这个元素被越过，把它的值累加
            nums[j + 1] = nums[j]
            j -= 1
        nums[j + 1] = cur
        out.append(total)
    return out`,
      idea: ["插入排序往左挪元素的过程，就是新元素逐个越过更大的元素。", "每挪动一个元素，就把它的值加进本步的被越过元素之和。", "把每一步的和按顺序存进答案数组。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "边挪边累加"
    },

    /* ---------------- 13. 选择排序是否保持相等元素顺序 ---------------- */
    {
      id: "sai-select-stability-check",
      title: "选择排序是否保持相等元素顺序",
      difficulty: "中等",
      fn: "selection_stability_check",
      params: [["nums", "int[]"]],
      ret: "bool",
      cases: 32,
      intro: "对 `nums` 执行升序选择排序（每轮找未排序部分最小值，并列取下标最小的，再与 `nums[i]` 交换）。请判断排序结束后，**值相等的元素是否仍然保持原数组中的相对顺序**。保持返回 `true`，被打乱返回 `false`。",
      constraints: ["0 <= nums.length <= 50", "0 <= nums[i] <= 8"],
      notes: ["两个元素互不相等，不存在相等元素的顺序问题，返回 true。", "第一轮把末尾的 1 换到最前面，原来两个 2 的相对顺序被破坏了，返回 false。", "数组已经升序，排序不交换任何元素，相等元素顺序自然保持，返回 true。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        if (i % 6 === 0) return [sortedCopy(r.arr(n, 0, 8))];
        return [r.arr(n, 0, 8)];
      },
      edges: [
        [[2, 1]],
        [[2, 2, 1]],
        [[1, 2, 3]],
        [[]],
        [[2, 1, 2]],
        [[1, 1, 0]],
      ],
      cpp: `bool selection_stability_check(vector<int>& nums) {
    int n = (int)nums.size();
    // 用身份数组跟着值一起交换，排序结束后才能看出谁先谁后
    vector<int> pos(n);
    for (int i = 0; i < n; i++) pos[i] = i;
    for (int i = 0; i + 1 < n; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (nums[j] < nums[minIdx]) minIdx = j;
        }
        int tv = nums[i];
        nums[i] = nums[minIdx];
        nums[minIdx] = tv;
        int tp = pos[i];
        pos[i] = pos[minIdx];
        pos[minIdx] = tp;
    }
    // 排序后相同值一定挨在一起，检查同组内原始下标是否递增即可
    for (int i = 0; i + 1 < n; i++) {
        if (nums[i] == nums[i + 1] && pos[i] > pos[i + 1]) return false;
    }
    return true;
}`,
      py: `def selection_stability_check(nums):
    n = len(nums)
    # 用身份数组跟着值一起交换，排序结束后才能看出谁先谁后
    pos = list(range(n))
    for i in range(n - 1):
        minIdx = i
        for j in range(i + 1, n):
            if nums[j] < nums[minIdx]:
                minIdx = j
        nums[i], nums[minIdx] = nums[minIdx], nums[i]
        pos[i], pos[minIdx] = pos[minIdx], pos[i]
    # 排序后相同值一定挨在一起，检查同组内原始下标是否递增即可
    for i in range(n - 1):
        if nums[i] == nums[i + 1] and pos[i] > pos[i + 1]:
            return False
    return True`,
      idea: ["判断稳定性必须能区分「原来是谁」，所以额外维护一个身份数组，和值同步交换。", "选择排序完成后值相等的元素一定相邻，逐个检查相邻同值对的原始下标。", "只要出现一处原始下标下降，就说明顺序被破坏了，返回 `false`。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "带身份模拟"
    },

    /* ---------------- 14. 判断原下标排列是否为稳定升序 ---------------- */
    {
      id: "sai-order-is-stable-sorted",
      title: "判断原下标排列是否为稳定升序",
      difficulty: "中等",
      fn: "order_is_stable_sorted",
      params: [["nums", "int[]"], ["order", "int[]"]],
      ret: "bool",
      cases: 32,
      intro: "`order` 表示「排序结果中各元素在原数组中的下标」组成的一个排列。请判断它是否是 `nums` 的**稳定升序排序**结果：既要求按 `order` 取出的值非降，又要求值相等时原下标从小到大。满足返回 `true`。",
      constraints: ["0 <= nums.length = order.length <= 40", "-5 <= nums[i] <= 5", "nums.length 为 0 时 order 也为空"],
      notes: ["按 order 取出的值是 1、2、3，升序且没有相等元素，返回 true。", "取出的值是 1、2、2，两个 2 的原下标 0、1 递增，是稳定顺序，返回 true。", "取出的值是 1、2、2，但两个 2 的原下标 1、0 递减，不稳定，返回 false。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const nums = r.arr(n, -5, 5);
        const idx = [];
        for (let k = 0; k < n; k++) idx.push(k);
        if (i % 2 === 0) {
          // 稳定升序的小标排列：先比值，值相同再比原下标
          idx.sort(function (a, b) {
            if (nums[a] !== nums[b]) return nums[a] - nums[b];
            return a - b;
          });
          return [nums, idx];
        }
        // 随便打乱，交给判题函数决定真假
        return [nums, r.shuffle(idx)];
      },
      edges: [
        [[3, 1, 2], [1, 2, 0]],
        [[2, 2, 1], [2, 0, 1]],
        [[2, 2, 1], [2, 1, 0]],
        [[], []],
        [[1, 2, 3], [0, 1, 2]],
        [[2, 1], [0, 1]],
      ],
      cpp: `bool order_is_stable_sorted(vector<int>& nums, vector<int>& order) {
    int n = (int)nums.size();
    if ((int)order.size() != n) return false;
    // 先确认 order 确实是 0..n-1 的一个排列
    vector<int> seen(n, 0);
    for (int i = 0; i < n; i++) {
        int p = order[i];
        if (p < 0 || p >= n) return false;
        if (seen[p]) return false;
        seen[p] = 1;
    }
    // 再检查相邻两个：值必须非降；值相同时原下标必须递增
    for (int i = 0; i + 1 < n; i++) {
        int a = order[i];
        int b = order[i + 1];
        if (nums[a] > nums[b]) return false;
        if (nums[a] == nums[b] && a > b) return false;
    }
    return true;
}`,
      py: `def order_is_stable_sorted(nums, order):
    n = len(nums)
    if len(order) != n:
        return False
    # 先确认 order 确实是 0..n-1 的一个排列
    seen = [0] * n
    for i in range(n):
        p = order[i]
        if p < 0 or p >= n:
            return False
        if seen[p]:
            return False
        seen[p] = 1
    # 再检查相邻两个：值必须非降；值相同时原下标必须递增
    for i in range(n - 1):
        a = order[i]
        b = order[i + 1]
        if nums[a] > nums[b]:
            return False
        if nums[a] == nums[b] and a > b:
            return False
    return True`,
      idea: ["先验证 `order` 是一个合法排列（每个下标恰好出现一次）。", "再按 `order` 依次取出值，检查它们是非降的。", "遇到相邻两个值相等时，要求前一个的原下标更小，这就是稳定性的定义。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逐位验证稳定性"
    },

    /* ---------------- 15. 只对下标区间做升序排序后的数组 ---------------- */
    {
      id: "sai-sort-subarray",
      title: "只对下标区间做升序排序后的数组",
      difficulty: "中等",
      fn: "sort_subarray_only",
      params: [["nums", "int[]"], ["l", "int"], ["r", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和下标区间 `[l, r]`（`0 <= l <= r < n`）。请**只把区间内**的元素升序排好，区间外的元素保持原位不变，返回处理后的数组。",
      constraints: ["1 <= nums.length <= 60", "0 <= l <= r < nums.length", "-100 <= nums[i] <= 100"],
      notes: ["整个数组都在区间里，直接升序排好得到 1,2,3。", "区间只有下标 1 到 2，元素 1,2 本来就升序，数组不变。", "只排下标 1 到 3 的 4,3,2，排成 2,3,4，首尾的 5 和 1 不动，得到 5,2,3,4,1。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const l = r.int(0, n - 1);
        const rr = r.int(l, n - 1);
        return [r.arr(n, -100, 100), l, rr];
      },
      edges: [
        [[3, 1, 2], 0, 2],
        [[3, 1, 2], 1, 2],
        [[5, 4, 3, 2, 1], 1, 3],
        [[1], 0, 0],
        [[2, 1, 3], 0, 1],
        [[9, 8, 7], 2, 2],
      ],
      cpp: `vector<int> sort_subarray_only(vector<int>& nums, int l, int r) {
    // 只对 [l, r] 区间内部做插入排序，区间外完全不碰
    for (int i = l + 1; i <= r; i++) {
        int cur = nums[i];
        int j = i - 1;
        while (j >= l && nums[j] > cur) {
            nums[j + 1] = nums[j];
            j--;
        }
        nums[j + 1] = cur;
    }
    return nums;
}`,
      py: `def sort_subarray_only(nums, l, r):
    # 只对 [l, r] 区间内部做插入排序，区间外完全不碰
    for i in range(l + 1, r + 1):
        cur = nums[i]
        j = i - 1
        while j >= l and nums[j] > cur:
            nums[j + 1] = nums[j]
            j -= 1
        nums[j + 1] = cur
    return nums`,
      idea: ["在区间内部跑插入排序，把「插入到最左端」的边界从 0 改成 `l`。", "区间左边的元素永远不参与比较和移动。", "区间右边的元素原样保留，区间内排好后整体返回。"],
      time: "O((r-l+1)^2)",
      space: "O(1)",
      methodName: "区间插入排序"
    },

    /* ---------------- 16. 只把前k个元素升序排序后的数组 ---------------- */
    {
      id: "sai-sort-prefix-k",
      title: "只把前k个元素升序排序后的数组",
      difficulty: "简单",
      fn: "sort_prefix_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和非负整数 `k`。请只把**前 `k` 个元素**（下标 `0` 到 `k-1`）升序排好，其余元素保持原样，返回处理后的数组。`k = 0` 时数组不变，`k >= n` 时整个数组都要排序。",
      constraints: ["0 <= nums.length <= 60", "0 <= k <= 60", "-100 <= nums[i] <= 100"],
      notes: ["k = 2 只排前两个元素 3,1，得到 1,3,2。", "k = 0 一个都不排，数组保持 3,1,2。", "k = 3 等于排整个数组，得到 1,2,3。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const k = r.int(0, n);
        return [r.arr(n, -100, 100), k];
      },
      edges: [
        [[3, 1, 2], 2],
        [[3, 1, 2], 0],
        [[3, 1, 2], 3],
        [[], 2],
        [[5, 4, 3, 2, 1], 2],
        [[2, 1], 1],
      ],
      cpp: `vector<int> sort_prefix_k(vector<int>& nums, int k) {
    int n = (int)nums.size();
    // 只在前 k 个元素内部做插入排序，后面的元素原地不动
    for (int i = 1; i < k && i < n; i++) {
        int cur = nums[i];
        int j = i - 1;
        while (j >= 0 && nums[j] > cur) {
            nums[j + 1] = nums[j];
            j--;
        }
        nums[j + 1] = cur;
    }
    return nums;
}`,
      py: `def sort_prefix_k(nums, k):
    n = len(nums)
    # 只在前 k 个元素内部做插入排序，后面的元素原地不动
    for i in range(1, min(k, n)):
        cur = nums[i]
        j = i - 1
        while j >= 0 and nums[j] > cur:
            nums[j + 1] = nums[j]
            j -= 1
        nums[j + 1] = cur
    return nums`,
      idea: ["插入排序天然是从左往右处理，只要把循环上界限制在 `k` 即可。", "处理到下标 `k-1` 就停下，后面元素既不被比较也不被移动。", "`k` 超过数组长度时等价于排整个数组。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "前缀插入排序"
    },

    /* ---------------- 17. 选择排序思路找第k小的元素 ---------------- */
    {
      id: "sai-select-kth-smallest",
      title: "选择排序思路找第k小的元素",
      difficulty: "简单",
      fn: "selection_kth_smallest",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定数组 `nums` 和整数 `k`（`1 <= k <= n`），请用**选择排序的思路**返回第 `k` 小的元素：做 `k` 轮选择排序，第 `k` 轮结束时下标 `k-1` 上的元素就是答案。重复值按位置计数。",
      constraints: ["1 <= nums.length <= 100", "1 <= k <= nums.length", "-50 <= nums[i] <= 50"],
      notes: ["第 1 小是 1，第 2 小是 2，第 3 小是 3。", "k = 1 只要做一轮，最小值 1 被换到下标 0。", "k = 3 时做三轮，下标 2 上是 3。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const k = r.int(1, n);
        return [r.arr(n, -50, 50), k];
      },
      edges: [
        [[3, 1, 2], 2],
        [[3, 1, 2], 1],
        [[3, 1, 2], 3],
        [[2, 2, 1], 1],
        [[2, 2, 1], 3],
        [[5], 1],
      ],
      cpp: `int selection_kth_smallest(vector<int>& nums, int k) {
    int n = (int)nums.size();
    // 做 k 轮选择排序，第 k 轮结束后下标 k-1 就是第 k 小的元素
    for (int i = 0; i < k; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (nums[j] < nums[minIdx]) minIdx = j;
        }
        int t = nums[i];
        nums[i] = nums[minIdx];
        nums[minIdx] = t;
    }
    return nums[k - 1];
}`,
      py: `def selection_kth_smallest(nums, k):
    n = len(nums)
    # 做 k 轮选择排序，第 k 轮结束后下标 k-1 就是第 k 小的元素
    for i in range(k):
        minIdx = i
        for j in range(i + 1, n):
            if nums[j] < nums[minIdx]:
                minIdx = j
        nums[i], nums[minIdx] = nums[minIdx], nums[i]
    return nums[k - 1]`,
      idea: ["选择排序每轮都会把当前未排序部分的最小值换到本轮起点。", "所以第 `k` 轮结束后，前 `k` 个位置就是整个数组里最小的 `k` 个元素。", "下标 `k-1` 上的值就是第 `k` 小的元素，直接返回。"],
      time: "O(kn)",
      space: "O(1)",
      methodName: "部分选择排序"
    },

    /* ---------------- 18. 最小的k个元素按升序返回 ---------------- */
    {
      id: "sai-smallest-k-asc",
      title: "最小的k个元素按升序返回",
      difficulty: "简单",
      fn: "smallest_k_ascending",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定数组 `nums` 和整数 `k`（`1 <= k <= n`），请返回数组中**最小的 `k` 个元素**，并且按升序排列。可以用选择排序只做 `k` 轮，取前 `k` 个位置即可。",
      constraints: ["1 <= nums.length <= 60", "1 <= k <= nums.length", "-50 <= nums[i] <= 50"],
      notes: ["前 2 小的元素是 1、2，升序返回 [1,2]。", "k = 1 只要最小的 1，返回 [1]。", "逆序数组里最小的 3 个是 1、2、3，返回 [1,2,3]。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const k = r.int(1, n);
        return [r.arr(n, -50, 50), k];
      },
      edges: [
        [[3, 1, 2], 2],
        [[2, 2, 1], 1],
        [[5, 4, 3, 2, 1], 3],
        [[3, 1, 2], 3],
        [[-2, 0, -1], 2],
        [[7], 1],
      ],
      cpp: `vector<int> smallest_k_ascending(vector<int>& nums, int k) {
    int n = (int)nums.size();
    // 选择排序做 k 轮，前 k 个位置就依次放好了最小的 k 个元素
    for (int i = 0; i < k && i + 1 < n; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (nums[j] < nums[minIdx]) minIdx = j;
        }
        int t = nums[i];
        nums[i] = nums[minIdx];
        nums[minIdx] = t;
    }
    vector<int> out;
    for (int i = 0; i < k; i++) out.push_back(nums[i]);
    return out;
}`,
      py: `def smallest_k_ascending(nums, k):
    n = len(nums)
    # 选择排序做 k 轮，前 k 个位置就依次放好了最小的 k 个元素
    for i in range(min(k, max(0, n - 1))):
        minIdx = i
        for j in range(i + 1, n):
            if nums[j] < nums[minIdx]:
                minIdx = j
        nums[i], nums[minIdx] = nums[minIdx], nums[i]
    return nums[:k]`,
      idea: ["选择排序每轮产出一个更小的元素到前缀里，做 `k` 轮就得到前 `k` 小。", "注意只要做 `min(k, n-1)` 轮，最后一个元素不需要再选。", "把前 `k` 个位置复制出来返回。"],
      time: "O(kn)",
      space: "O(k)",
      methodName: "部分选择排序"
    },

    /* ---------------- 19. 按pivot划分后的小于在前数组 ---------------- */
    {
      id: "sai-partition-less-first",
      title: "按pivot划分后的小于在前数组",
      difficulty: "简单",
      fn: "partition_less_first",
      params: [["nums", "int[]"], ["pivot", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定数组 `nums` 和一个整数 `pivot`。请把**小于 `pivot`** 的元素全部移到前面，**不小于 `pivot`** 的元素放在后面；两组内部都必须保持它们在原数组中的相对顺序。返回重排后的数组。",
      constraints: ["0 <= nums.length <= 50", "-50 <= nums[i] <= 50", "-60 <= pivot <= 60"],
      notes: ["小于 3 的是 1、1，其余是 3、4、5，拼起来得到 1,1,3,4,5。", "没有元素小于 0，所有元素都保持原顺序，返回 1,2。", "1、2 都小于 3，全部保持原顺序，返回 1,2 的顺序，也就是 2,1。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const a = r.arr(n, -50, 50);
        let p;
        if (n > 0 && r.bool()) p = a[r.int(0, n - 1)];
        else p = r.int(-60, 60);
        return [a, p];
      },
      edges: [
        [[3, 1, 4, 1, 5], 3],
        [[1, 2], 0],
        [[2, 1], 3],
        [[], 2],
        [[1, 1], 1],
        [[5], 5],
      ],
      cpp: `vector<int> partition_less_first(vector<int>& nums, int pivot) {
    int n = (int)nums.size();
    vector<int> out;
    // 第一遍收集小于 pivot 的，第二遍收集其余的，天然保持相对顺序
    for (int i = 0; i < n; i++) {
        if (nums[i] < pivot) out.push_back(nums[i]);
    }
    for (int i = 0; i < n; i++) {
        if (nums[i] >= pivot) out.push_back(nums[i]);
    }
    return out;
}`,
      py: `def partition_less_first(nums, pivot):
    n = len(nums)
    out = []
    # 第一遍收集小于 pivot 的，第二遍收集其余的，天然保持相对顺序
    for i in range(n):
        if nums[i] < pivot:
            out.append(nums[i])
    for i in range(n):
        if nums[i] >= pivot:
            out.append(nums[i])
    return out`,
      idea: ["稳定的划分可以分两遍扫描完成。", "第一遍只把小于 `pivot` 的元素按原顺序放进答案。", "第二遍把大于等于 `pivot` 的元素按原顺序接着放，两段拼起来相对顺序都保持。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "两遍稳定划分"
    },

    /* ---------------- 20. 判断数组是否处于选择排序第k轮后 ---------------- */
    {
      id: "sai-is-select-k-state",
      title: "判断数组是否处于选择排序第k轮后",
      difficulty: "中等",
      fn: "is_selection_k_state",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "bool",
      cases: 32,
      intro: "升序选择排序做满 `k` 轮后（`0 <= k <= n`），前 `k` 个位置一定是整个数组里最小的 `k` 个元素且已升序。给定数组 `nums` 和 `k`，请判断它**是否可能是**某次选择排序恰好做完 `k` 轮时的状态：即前 `k` 个元素升序，并且前 `k` 个元素都不大于后面的任意元素。",
      constraints: ["0 <= nums.length <= 50", "0 <= k <= nums.length", "-50 <= nums[i] <= 50"],
      notes: ["k = 0 时没有任何位置被确定，任何数组都满足条件，返回 true。", "k = 1 时要求第一个元素是全局最小值；2 不是最小值 1，返回 false。", "k = 2 时前两个 3、1 没有升序，返回 false。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const base = r.arr(n, -50, 50);
        if (i % 3 === 1) {
          // 造一个「恰好 k 轮后」的合法状态：前 k 个是最小的 k 个且升序
          const s = sortedCopy(base);
          const kk = r.int(0, n);
          const head = s.slice(0, kk);
          const tail = r.shuffle(s.slice(kk));
          return [head.concat(tail), kk];
        }
        const k = r.int(0, n);
        return [base, k];
      },
      edges: [
        [[1, 2, 3], 0],
        [[2, 1, 3], 1],
        [[3, 1, 2], 2],
        [[1, 2, 3], 1],
        [[2, 1, 3], 0],
        [[1, 3, 2], 1],
      ],
      cpp: `bool is_selection_k_state(vector<int>& nums, int k) {
    int n = (int)nums.size();
    if (k < 0 || k > n) return false;
    // 条件一：前 k 个元素必须已经升序
    for (int i = 0; i + 1 < k; i++) {
        if (nums[i] > nums[i + 1]) return false;
    }
    // 条件二：前 k 个元素必须都不大于后面的任何元素
    for (int i = 0; i < k; i++) {
        for (int j = k; j < n; j++) {
            if (nums[i] > nums[j]) return false;
        }
    }
    return true;
}`,
      py: `def is_selection_k_state(nums, k):
    n = len(nums)
    if k < 0 or k > n:
        return False
    # 条件一：前 k 个元素必须已经升序
    for i in range(k - 1):
        if nums[i] > nums[i + 1]:
            return False
    # 条件二：前 k 个元素必须都不大于后面的任何元素
    for i in range(k):
        for j in range(k, n):
            if nums[i] > nums[j]:
                return False
    return True`,
      idea: ["选择排序每轮会把当前未排序部分的最小值换到本轮起点，所以前 `k` 个就是全局最小的 `k` 个。", "由此得到两个必要条件：前缀升序、前缀最大值不超过后缀最小值。", "两个条件都满足时，从该数组本身出发再做 `k` 轮选择排序不会有任何变化，因此它就是合法状态。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "检查中间状态不变量"
    },

    /* ---------------- 21. 统计下标区间内的逆序对数量 ---------------- */
    {
      id: "sai-range-inversion-count",
      title: "统计下标区间内的逆序对数量",
      difficulty: "简单",
      fn: "range_inversion_count",
      params: [["nums", "int[]"], ["l", "int"], ["r", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和下标区间 `[l, r]`（`0 <= l <= r < n`）。请统计有多少对下标 `(i, j)` 满足 `l <= i < j <= r` 且 `nums[i] > nums[j]`。",
      constraints: ["1 <= nums.length <= 60", "0 <= l <= r < nums.length", "-50 <= nums[i] <= 50"],
      notes: ["区间内 3>1、3>2 两对逆序，返回 2。", "区间只有一个元素，没有下标对，返回 0。", "区间是 1、2，已经升序，没有逆序对，返回 0。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const l = r.int(0, n - 1);
        const rr = r.int(l, n - 1);
        return [r.arr(n, -50, 50), l, rr];
      },
      edges: [
        [[3, 1, 2], 0, 2],
        [[3, 1, 2], 0, 0],
        [[3, 1, 2], 1, 2],
        [[5, 4, 3, 2, 1], 0, 4],
        [[2, 2, 1], 0, 2],
        [[1], 0, 0],
      ],
      cpp: `int range_inversion_count(vector<int>& nums, int l, int r) {
    int cnt = 0;
    // 区间不大，直接枚举所有下标对
    for (int i = l; i <= r; i++) {
        for (int j = i + 1; j <= r; j++) {
            if (nums[i] > nums[j]) cnt++;
        }
    }
    return cnt;
}`,
      py: `def range_inversion_count(nums, l, r):
    cnt = 0
    # 区间不大，直接枚举所有下标对
    for i in range(l, r + 1):
        for j in range(i + 1, r + 1):
            if nums[i] > nums[j]:
                cnt += 1
    return cnt`,
      idea: ["只关心区间内部，枚举区间里的每一对下标 `i < j`。", "只要 `nums[i] > nums[j]` 就是一对逆序，让计数加一。", "区间长度不超过 60，两层循环完全够用。"],
      time: "O(m^2)",
      space: "O(1)",
      methodName: "枚举区间下标对"
    },

    /* ---------------- 22. 只用前缀排序让整个数组有序的最小k ---------------- */
    {
      id: "sai-min-prefix-sort-k",
      title: "只用前缀排序让整个数组有序的最小k",
      difficulty: "中等",
      fn: "min_prefix_sort_k",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "允许做这样的操作：选定一个 `k`（`0 <= k <= n`），把前 `k` 个元素升序排好，后面元素不动。请返回能让**整个数组有序**的**最小 `k`**（`k = n` 总能做到，所以答案一定存在）。",
      constraints: ["0 <= nums.length <= 60", "-50 <= nums[i] <= 50"],
      notes: ["数组本来就有序，取 k = 0 什么都不做即可。", "k = 0、1 都还是 2,1,3，k = 2 时把前两个排好得到 1,2,3，所以答案是 2。", "逆序数组只有把三个元素全部排序才有机会有序，答案是 3。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 5 === 0) return [sortedCopy(r.arr(n, -50, 50))];
        return [r.arr(n, -50, 50)];
      },
      edges: [
        [[1, 2, 3]],
        [[2, 1, 3]],
        [[3, 2, 1]],
        [[]],
        [[2, 1]],
        [[1, 3, 2]],
      ],
      cpp: `int min_prefix_sort_k(vector<int>& nums) {
    int n = (int)nums.size();
    for (int k = 0; k <= n; k++) {
        // 复制一份并在副本上只把前 k 个元素升序排好
        vector<int> a(n);
        for (int i = 0; i < n; i++) a[i] = nums[i];
        for (int i = 1; i < k; i++) {
            int cur = a[i];
            int j = i - 1;
            while (j >= 0 && a[j] > cur) {
                a[j + 1] = a[j];
                j--;
            }
            a[j + 1] = cur;
        }
        bool ok = true;
        for (int i = 0; i + 1 < n; i++) {
            if (a[i] > a[i + 1]) { ok = false; break; }
        }
        if (ok) return k;
    }
    return n;
}`,
      py: `def min_prefix_sort_k(nums):
    n = len(nums)
    for k in range(n + 1):
        # 复制一份并在副本上只把前 k 个元素升序排好
        a = list(nums)
        for i in range(1, k):
            cur = a[i]
            j = i - 1
            while j >= 0 and a[j] > cur:
                a[j + 1] = a[j]
                j -= 1
            a[j + 1] = cur
        ok = True
        for i in range(n - 1):
            if a[i] > a[i + 1]:
                ok = False
                break
        if ok:
            return k
    return n`,
      idea: ["从小到大尝试 `k = 0, 1, …, n`。", "对每个 `k` 复制数组，只把前 `k` 个元素排好，再检查整体是否升序。", "第一个让整体有序的 `k` 就是答案；`k = n` 一定可行，所以不会找不到。"],
      time: "O(n^3)",
      space: "O(n)",
      methodName: "枚举前缀长度"
    },

    /* ---------------- 23. 插入排序与选择排序比较次数之差 ---------------- */
    {
      id: "sai-insert-vs-select-compare-diff",
      title: "插入排序与选择排序比较次数之差",
      difficulty: "中等",
      fn: "insertion_vs_selection_compare_diff",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "请分别统计两种排序在 `nums` 上的比较次数，返回「插入排序比较次数 − 选择排序比较次数」。插入排序：每轮把当前元素和左边相邻元素比较一次，左边更大就继续往左，否则停止；选择排序：每轮在未排序部分 `[i, n-1]` 里逐个比较找最小值。",
      constraints: ["0 <= nums.length <= 100", "-100 <= nums[i] <= 100"],
      notes: ["插入排序 2 次比较，选择排序 3 次比较，差是 -1。", "逆序数组 3,2,1：插入排序 3 次、选择排序 3 次，差是 0。", "只有一个元素时两种排序都没有比较，差是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 4 === 0) return [sortedCopy(r.arr(n, -100, 100))];
        if (i % 4 === 2) {
          const a = r.arr(n, -100, 100);
          a.sort(function (x, y) { return y - x; });
          return [a];
        }
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[3, 1, 2]],
        [[2, 1, 3]],
        [[3, 2, 1]],
        [[]],
        [[1, 2, 3]],
        [[5, 4, 3, 2, 1]],
      ],
      cpp: `int insertion_vs_selection_compare_diff(vector<int>& nums) {
    int n = (int)nums.size();
    // 先数插入排序的比较次数
    int ins = 0;
    for (int i = 1; i < n; i++) {
        int cur = nums[i];
        int j = i - 1;
        while (j >= 0) {
            ins++;
            if (nums[j] > cur) {
                nums[j + 1] = nums[j];
                j--;
            } else {
                break;
            }
        }
        nums[j + 1] = cur;
    }
    // 再数选择排序的比较次数，它只和长度有关
    int sel = 0;
    for (int i = 0; i + 1 < n; i++) {
        for (int j = i + 1; j < n; j++) sel++;
    }
    return ins - sel;
}`,
      py: `def insertion_vs_selection_compare_diff(nums):
    n = len(nums)
    # 先数插入排序的比较次数
    ins = 0
    for i in range(1, n):
        cur = nums[i]
        j = i - 1
        while j >= 0:
            ins += 1
            if nums[j] > cur:
                nums[j + 1] = nums[j]
                j -= 1
            else:
                break
        nums[j + 1] = cur
    # 再数选择排序的比较次数，它只和长度有关
    sel = 0
    for i in range(n - 1):
        for j in range(i + 1, n):
            sel += 1
    return ins - sel`,
      idea: ["插入排序的比较次数和元素顺序有关：已有序时最少，逆序时最多。", "选择排序的比较次数固定为 `n(n-1)/2`，与元素值无关。", "两份计数相减即可。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "分别统计再相减"
    },

    /* ---------------- 24. 插入排序中每个元素的移动次数 ---------------- */
    {
      id: "sai-insert-element-moves",
      title: "插入排序中每个元素的移动次数",
      difficulty: "困难",
      fn: "insertion_element_moves",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "对 `nums` 做升序插入排序。元素每被挪动一位（无论向左还是向右）就记一次移动。请返回长度为 `n` 的数组，第 `i` 项是**原数组下标 `i` 的元素**在整个排序过程中被移动的总位数。",
      constraints: ["0 <= nums.length <= 50", "-50 <= nums[i] <= 50"],
      notes: ["3 被挤到右边两次（登记了 2 次），1 自己向左移动 1 位，2 向左移动 1 位，返回 [2,1,1]。", "数组已经升序，没有任何元素移动，返回 [0,0,0]。", "逆序 3,2,1 每个元素都被移动 2 位，返回 [2,2,2]。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        if (i % 5 === 0) return [sortedCopy(r.arr(n, -50, 50))];
        if (i % 5 === 2) {
          const a = r.arr(n, -50, 50);
          a.sort(function (x, y) { return y - x; });
          return [a];
        }
        return [r.arr(n, -50, 50)];
      },
      edges: [
        [[3, 1, 2]],
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[]],
        [[2, 2, 1]],
        [[5]],
      ],
      cpp: `vector<int> insertion_element_moves(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> moves(n, 0);
    vector<int> ids(n);           // ids[k]：当前下标 k 上元素的原下标
    for (int i = 0; i < n; i++) ids[i] = i;
    for (int i = 1; i < n; i++) {
        int curVal = nums[i];
        int curId = ids[i];
        int j = i - 1;
        while (j >= 0 && nums[j] > curVal) {
            // nums[j] 这个元素被挤到右边一位
            nums[j + 1] = nums[j];
            ids[j + 1] = ids[j];
            moves[ids[j]]++;
            j--;
        }
        nums[j + 1] = curVal;
        ids[j + 1] = curId;
        // 当前元素从下标 i 向左走了 i-(j+1) 位
        moves[curId] += i - (j + 1);
    }
    return moves;
}`,
      py: `def insertion_element_moves(nums):
    n = len(nums)
    moves = [0] * n
    ids = list(range(n))          # ids[k]：当前下标 k 上元素的原下标
    for i in range(1, n):
        curVal = nums[i]
        curId = ids[i]
        j = i - 1
        while j >= 0 and nums[j] > curVal:
            # nums[j] 这个元素被挤到右边一位
            nums[j + 1] = nums[j]
            ids[j + 1] = ids[j]
            moves[ids[j]] += 1
            j -= 1
        nums[j + 1] = curVal
        ids[j + 1] = curId
        # 当前元素从下标 i 向左走了 i-(j+1) 位
        moves[curId] += i - (j + 1)
    return moves`,
      idea: ["同时维护值和「元素身份」，否则交换后分不清谁是谁。", "插入时每个被右移的元素都移动了一位，给它的原下标计数加一。", "当前元素自己从下标 `i` 走到 `j+1`，移动了 `i-(j+1)` 位，也要累加到它的计数上。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "带身份模拟"
    },

    /* ---------------- 25. 插入排序处理到第k步后的数组 ---------------- */
    {
      id: "sai-insert-after-step",
      title: "插入排序处理到第k步后的数组",
      difficulty: "简单",
      fn: "insertion_after_step",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "对 `nums` 做升序插入排序，把处理下标 `i`（`i >= 1`）的元素算作一步。请先处理完第 1 步到第 `k` 步（即把下标 `0` 到 `k` 排好）就停下，返回此时的数组。保证 `1 <= k <= n-1`。",
      constraints: ["2 <= nums.length <= 60", "1 <= k <= nums.length - 1", "-100 <= nums[i] <= 100"],
      notes: ["k = 1 时只处理下标 1 的元素，把 1 插到 3 前面，得到 1,3,2。", "k = 2 时再处理下标 2 的元素，整个数组变成 1,2,3。", "4,3,2,1 处理两步：第一步得到 3,4,2,1，第二步得到 2,3,4,1。"],
      gen: function (r, i) {
        const n = r.int(2, 60);
        const k = r.int(1, n - 1);
        return [r.arr(n, -100, 100), k];
      },
      edges: [
        [[3, 1, 2], 1],
        [[3, 1, 2], 2],
        [[4, 3, 2, 1], 2],
        [[1, 2, 3], 1],
        [[2, 2, 1], 2],
        [[5, 4], 1],
      ],
      cpp: `vector<int> insertion_after_step(vector<int>& nums, int k) {
    int n = (int)nums.size();
    // 只执行前 k 步插入，后面的元素保持原样
    for (int i = 1; i <= k && i < n; i++) {
        int cur = nums[i];
        int j = i - 1;
        while (j >= 0 && nums[j] > cur) {
            nums[j + 1] = nums[j];
            j--;
        }
        nums[j + 1] = cur;
    }
    return nums;
}`,
      py: `def insertion_after_step(nums, k):
    n = len(nums)
    # 只执行前 k 步插入，后面的元素保持原样
    for i in range(1, min(k, n - 1) + 1):
        cur = nums[i]
        j = i - 1
        while j >= 0 and nums[j] > cur:
            nums[j + 1] = nums[j]
            j -= 1
        nums[j + 1] = cur
    return nums`,
      idea: ["插入排序天然按「步」推进，每步把一个新元素插入有序前缀。", "把外层循环的上界卡在 `k`，做完第 `k` 步就立刻返回。", "此时下标 `0` 到 `k` 已经升序，后面的元素还没被处理。"],
      time: "O(kn)",
      space: "O(1)",
      methodName: "限定步数插入"
    }
  ]
};
