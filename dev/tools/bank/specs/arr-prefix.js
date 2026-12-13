/* 喵站 · 题库 spec · 前缀和 / 差分 / 区间（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md：
 *   - 每题包含题面、输入生成器、C++ / Python 两份独立参考解；
 *   - 双语言参考解逐条交叉验证，check.js 全绿才算完成。
 */
module.exports = {
  topic: "前缀和",
  problems: [
    /* ================= 1. 前缀和数组 ================= */
    {
      id: "ap-prefix-sum-array",
      title: "前缀和数组",
      difficulty: "简单",
      fn: "prefix_sum_array",
      params: [["nums", "int[]"]],
      ret: "long long[]",
      cases: 64,
      intro: "给定一个整数数组 `nums`，返回它的**前缀和数组** `ans`：`ans[i]` 等于 `nums[0] + nums[1] + ... + nums[i]`。返回数组的长度与 `nums` 相同。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      points: ["答案可能超过 `int` 的范围，C++ 请用 `long long` 累加。"],
      notes: ["1、1+2=3、1+2+3=6，所以答案是 [1,3,6]。", "负数照加：-1、-1+2=1、1-3=-2。", "只有一个元素时，前缀和就是它自己。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, -1000000000, 1000000000)];
        if (i % 4 === 2) return [r.arr(n, 0, 5)];
        return [r.arr(n, -5, 0)];
      },
      edges: [
        [[1, 2, 3]],
        [[-1, 2, -3]],
        [[7]],
        [[1000000000, 1000000000, 1000000000]],
        [[0, 0, 0]]
      ],
      cpp: "vector<long long> prefix_sum_array(vector<int>& nums) {\n"
        + "    // 维护一个累加和，每扫过一个元素就把它放进答案\n"
        + "    vector<long long> ans;\n"
        + "    long long sum = 0;\n"
        + "    for (int x : nums) {\n"
        + "        sum += x;\n"
        + "        ans.push_back(sum);\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def prefix_sum_array(nums):\n"
        + "    # 边扫边累加，依次追加到结果数组\n"
        + "    ans = []\n"
        + "    total = 0\n"
        + "    for x in nums:\n"
        + "        total += x\n"
        + "        ans.append(total)\n"
        + "    return ans",
      idea: ["从左往右扫一遍，维护当前累加和。", "每加进一个元素，就把当前的累加和追加到答案里。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "一次累加"
    },
    /* ================= 2. 区间和批量查询 ================= */
    {
      id: "ap-range-sum-batch",
      title: "区间和批量查询",
      difficulty: "中等",
      fn: "batch_range_sum",
      params: [["nums", "int[]"], ["queries", "int[][]"]],
      ret: "long long[]",
      cases: 48,
      intro: "给定整数数组 `nums` 和查询列表 `queries`，每个 `queries[k] = [l, r]` 表示一个闭区间（下标从 0 开始，保证 `0 <= l <= r < nums.length`）。请按顺序返回每个区间的元素之和，结果长度等于查询个数。",
      constraints: ["1 <= nums.length <= 200", "1 <= queries.length <= 40", "0 <= l <= r < nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["逐次累加是 O(n*q)；先花 O(n) 做前缀和，每次查询就降到 O(1)。"],
      notes: ["区间 [0,1] 的和是 1+2=3，区间 [1,3] 的和是 2+3+4=9。", "只有一个元素时，查询 [0,0] 的答案就是它自己。", "全负数时区间和也是负数。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-1000, 1000));
          else if (mode === 1) nums.push(r.int(-1000000000, 1000000000));
          else nums.push(r.int(0, 100));
        }
        const q = r.int(1, 40);
        const queries = [];
        for (let k = 0; k < q; k++) {
          const l = r.int(0, n - 1);
          const rr = r.int(l, n - 1);
          queries.push([l, rr]);
        }
        return [nums, queries];
      },
      edges: [
        [[1, 2, 3, 4], [[0, 1], [1, 3]]],
        [[5], [[0, 0]]],
        [[-2, -3, 4], [[0, 2], [0, 0]]],
        [[1000000000, 1000000000], [[0, 1]]],
        [[0, 0, 0], [[1, 2]]]
      ],
      cpp: "vector<long long> batch_range_sum(vector<int>& nums, vector<vector<int>>& queries) {\n"
        + "    // 前缀和 pre[k] 表示前 k 个元素之和，区间 [l, r] 的和是 pre[r+1] - pre[l]\n"
        + "    int n = (int)nums.size();\n"
        + "    vector<long long> pre(n + 1, 0);\n"
        + "    for (int k = 0; k < n; k++) pre[k + 1] = pre[k] + nums[k];\n"
        + "    vector<long long> ans;\n"
        + "    for (int q = 0; q < (int)queries.size(); q++) {\n"
        + "        int l = queries[q][0], r = queries[q][1];\n"
        + "        ans.push_back(pre[r + 1] - pre[l]);\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def batch_range_sum(nums, queries):\n"
        + "    # 先做前缀和，再让每个查询 O(1) 回答\n"
        + "    pre = [0] * (len(nums) + 1)\n"
        + "    for k, x in enumerate(nums):\n"
        + "        pre[k + 1] = pre[k] + x\n"
        + "    return [pre[r + 1] - pre[l] for l, r in queries]",
      idea: ["预处理前缀和 `pre[k] = nums[0] + ... + nums[k-1]`。", "区间 `[l, r]` 的和等于 `pre[r+1] - pre[l]`，每个查询 O(1)。"],
      time: "O(n + q)",
      space: "O(n)",
      methodName: "前缀和",
      challenge: "O(n * q)"
    },
    /* ================= 3. 区间偶数计数 ================= */
    {
      id: "ap-range-even-count",
      title: "区间偶数计数",
      difficulty: "中等",
      fn: "range_even_count",
      params: [["nums", "int[]"], ["queries", "int[][]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定整数数组 `nums` 和查询 `queries`，每个 `queries[k] = [l, r]` 表示闭区间。请按顺序返回每个区间内**偶数**的个数。`0` 和负数中的偶数也照常计入。",
      constraints: ["1 <= nums.length <= 200", "1 <= queries.length <= 40", "0 <= l <= r < nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["把每个元素映射成 0/1（偶数记 1），再做前缀和：区间内偶数个数 = `pre[r+1] - pre[l]`。"],
      notes: ["区间 [0,2] 里 2、4 是偶数，共 2 个。", "区间 [1,3] 里只有 4 是偶数，共 1 个。", "全是奇数时答案是 0。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-1000, 1000));
          else if (mode === 1) nums.push(r.int(-1000000000, 1000000000));
          else nums.push(r.int(-3, 3));
        }
        const q = r.int(1, 40);
        const queries = [];
        for (let k = 0; k < q; k++) {
          const l = r.int(0, n - 1);
          const rr = r.int(l, n - 1);
          queries.push([l, rr]);
        }
        return [nums, queries];
      },
      edges: [
        [[1, 2, 3, 4, 5], [[0, 2], [1, 3], [0, 4]]],
        [[2], [[0, 0]]],
        [[1, 3, 5], [[0, 2]]],
        [[-2, -3, -4], [[0, 2]]],
        [[0, 0, 0], [[0, 0]]]
      ],
      cpp: "vector<int> range_even_count(vector<int>& nums, vector<vector<int>>& queries) {\n"
        + "    // pre[k]：前 k 个元素里偶数的个数\n"
        + "    int n = (int)nums.size();\n"
        + "    vector<int> pre(n + 1, 0);\n"
        + "    for (int k = 0; k < n; k++) {\n"
        + "        int add = 0;\n"
        + "        if (nums[k] % 2 == 0) add = 1;\n"
        + "        pre[k + 1] = pre[k] + add;\n"
        + "    }\n"
        + "    vector<int> ans;\n"
        + "    for (int q = 0; q < (int)queries.size(); q++) {\n"
        + "        int l = queries[q][0], r = queries[q][1];\n"
        + "        ans.push_back(pre[r + 1] - pre[l]);\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def range_even_count(nums, queries):\n"
        + "    # 把「是不是偶数」变成 0/1，再做前缀和\n"
        + "    pre = [0] * (len(nums) + 1)\n"
        + "    for k, x in enumerate(nums):\n"
        + "        if x % 2 == 0:\n"
        + "            pre[k + 1] = pre[k] + 1\n"
        + "        else:\n"
        + "            pre[k + 1] = pre[k]\n"
        + "    return [pre[r + 1] - pre[l] for l, r in queries]",
      idea: ["把「是否为偶数」变成一个 0/1 数组。", "对这个 0/1 数组求前缀和，区间内 1 的个数就是偶数个数。"],
      time: "O(n + q)",
      space: "O(n)",
      methodName: "前缀计数"
    },
    /* ================= 4. 区间和的奇偶性 ================= */
    {
      id: "ap-range-sum-parity",
      title: "区间和的奇偶性",
      difficulty: "中等",
      fn: "range_sum_odd",
      params: [["nums", "int[]"], ["queries", "int[][]"]],
      ret: "bool[]",
      cases: 48,
      intro: "给定整数数组 `nums` 和查询 `queries`，每个查询 `[l, r]` 表示一个闭区间。请返回一个布尔数组：第 k 个值表示 `nums[l..r]` 之和是否为**奇数**，是奇数返回 `true`，否则返回 `false`。",
      constraints: ["1 <= nums.length <= 200", "1 <= queries.length <= 40", "0 <= l <= r < nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["区间和的奇偶性只取决于区间里有多少个奇数，用前缀奇偶性能 O(1) 回答。"],
      notes: ["[0,1] 的和是 1+2=3，是奇数，返回 true。", "[1,2] 的和是 2+3=5，是奇数，返回 true。", "[0,3] 的和是 10，是偶数，返回 false。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 3;
        const nums = [];
        for (let k = 0; k < n; k++) {
          if (mode === 0) nums.push(r.int(-1000, 1000));
          else if (mode === 1) nums.push(r.int(-1000000000, 1000000000));
          else nums.push(r.int(-1, 1));
        }
        const q = r.int(1, 40);
        const queries = [];
        for (let k = 0; k < q; k++) {
          const l = r.int(0, n - 1);
          const rr = r.int(l, n - 1);
          queries.push([l, rr]);
        }
        return [nums, queries];
      },
      edges: [
        [[1, 2, 3, 4], [[0, 1], [1, 2], [0, 3]]],
        [[5], [[0, 0]]],
        [[-1, -2], [[0, 1], [1, 1]]],
        [[0, 0], [[0, 1]]],
        [[2, 4, 6], [[0, 2]]]
      ],
      cpp: "vector<bool> range_sum_odd(vector<int>& nums, vector<vector<int>>& queries) {\n"
        + "    // 只记前缀和的奇偶性（0 偶 1 奇）：两个前缀奇偶不同，区间和就是奇数\n"
        + "    int n = (int)nums.size();\n"
        + "    vector<int> pre(n + 1, 0);\n"
        + "    for (int k = 0; k < n; k++) {\n"
        + "        int d = nums[k] % 2;\n"
        + "        if (d < 0) d = -d;\n"
        + "        pre[k + 1] = (pre[k] + d) % 2;\n"
        + "    }\n"
        + "    vector<bool> ans;\n"
        + "    for (int q = 0; q < (int)queries.size(); q++) {\n"
        + "        int l = queries[q][0], r = queries[q][1];\n"
        + "        ans.push_back(pre[r + 1] != pre[l]);\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def range_sum_odd(nums, queries):\n"
        + "    # pre[k] 记录前 k 个元素之和的奇偶性（0 偶 1 奇）\n"
        + "    pre = [0] * (len(nums) + 1)\n"
        + "    for k, x in enumerate(nums):\n"
        + "        pre[k + 1] = (pre[k] + x % 2) % 2\n"
        + "    return [pre[r + 1] != pre[l] for l, r in queries]",
      idea: ["一个区间和的奇偶性 = 区间里奇数个数的奇偶性。", "对「每个元素是否为奇数」求前缀异或，区间奇偶就是两端前缀异或之差。"],
      time: "O(n + q)",
      space: "O(n)",
      methodName: "前缀奇偶"
    },
    /* ================= 5. 前缀乘积数组 ================= */
    {
      id: "ap-prefix-product-array",
      title: "前缀乘积数组",
      difficulty: "简单",
      fn: "prefix_product",
      params: [["nums", "int[]"]],
      ret: "long long[]",
      cases: 64,
      intro: "给定一个长度不超过 `16` 的整数数组 `nums`，返回它的**前缀乘积数组** `ans`：`ans[i] = nums[0] * nums[1] * ... * nums[i]`。元素绝对值很小，保证所有结果都在 64 位整数范围内。",
      constraints: ["1 <= nums.length <= 16", "-4 <= nums[i] <= 4"],
      notes: ["2、2×3=6、2×3×4=24，答案是 [2,6,24]。", "出现 0 之后，后面的前缀乘积都会变成 0。", "负数相乘注意符号：-2×-2=4、4×-2=-8。"],
      gen: function (r, i) {
        const n = r.int(1, 16);
        if (i % 3 === 0) return [r.arr(n, -4, 4)];
        if (i % 3 === 1) return [r.arr(n, 1, 4)];
        const v = r.arr(n, -4, 4);
        if (i % 2 === 0) v[r.int(0, n - 1)] = 0;
        return [v];
      },
      edges: [
        [[2, 3, 4]],
        [[0, 5, 5]],
        [[-2, -2, -2]],
        [[4, 4, 4, 4]],
        [[1, -1, 2]]
      ],
      cpp: "vector<long long> prefix_product(vector<int>& nums) {\n"
        + "    // 维护当前累计乘积，每乘进一个元素就追加一次\n"
        + "    vector<long long> ans;\n"
        + "    long long cur = 1;\n"
        + "    for (int x : nums) {\n"
        + "        cur *= x;\n"
        + "        ans.push_back(cur);\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def prefix_product(nums):\n"
        + "    # 边扫边累乘\n"
        + "    ans = []\n"
        + "    cur = 1\n"
        + "    for x in nums:\n"
        + "        cur *= x\n"
        + "        ans.append(cur)\n"
        + "    return ans",
      idea: ["维护一个「到当前位置为止的乘积」，初始为 1。", "每读一个元素就乘进去，并把这个乘积放进答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "一次累乘"
    },
    /* ================= 6. 除自身外的乘积 ================= */
    {
      id: "ap-product-except-self",
      title: "除自身外的乘积",
      difficulty: "中等",
      fn: "product_except_self",
      params: [["nums", "int[]"]],
      ret: "long long[]",
      cases: 64,
      intro: "给定一个长度在 `2` 到 `16` 之间的整数数组 `nums`，返回数组 `ans`，其中 `ans[i]` 是**除 `nums[i]` 之外**所有元素的乘积。请不要使用除法（数组里可能有 `0`）。",
      constraints: ["2 <= nums.length <= 16", "-4 <= nums[i] <= 4"],
      points: ["前缀积乘后缀积：`ans[i] = 左边所有数的积 × 右边所有数的积`，全程不需要除法。"],
      notes: ["除 4 之外是 1×2×3=6，所以第一个答案是 6。", "有 1 个 0 时，只有 0 所在的位置答案非 0。", "两个元素时，答案正好互换。"],
      gen: function (r, i) {
        const n = r.int(2, 16);
        if (i % 3 === 0) return [r.arr(n, -4, 4)];
        if (i % 3 === 1) return [r.arr(n, 1, 4)];
        const v = r.arr(n, -4, 4);
        v[r.int(0, n - 1)] = 0;
        if (i % 4 === 0) v[r.int(0, n - 1)] = 0;
        return [v];
      },
      edges: [
        [[1, 2, 3, 4]],
        [[0, 1, 2]],
        [[-1, 2]],
        [[0, 0, 3]],
        [[2, -3, 4]]
      ],
      cpp: "vector<long long> product_except_self(vector<int>& nums) {\n"
        + "    int n = (int)nums.size();\n"
        + "    // left[i] 是 nums[i] 左边所有元素的乘积\n"
        + "    vector<long long> left(n, 1);\n"
        + "    for (int i = 1; i < n; i++) left[i] = left[i - 1] * nums[i - 1];\n"
        + "    vector<long long> ans(n, 0);\n"
        + "    long long right = 1;\n"
        + "    // 从右往左扫，边扫边把右边的乘积并进答案\n"
        + "    for (int i = n - 1; i >= 0; i--) {\n"
        + "        ans[i] = left[i] * right;\n"
        + "        right *= nums[i];\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def product_except_self(nums):\n"
        + "    n = len(nums)\n"
        + "    # left[i] 是 i 左边所有元素之积\n"
        + "    left = [1] * n\n"
        + "    for i in range(1, n):\n"
        + "        left[i] = left[i - 1] * nums[i - 1]\n"
        + "    ans = [0] * n\n"
        + "    right = 1\n"
        + "    # 再从右往左把右边的乘积乘进来\n"
        + "    for i in range(n - 1, -1, -1):\n"
        + "        ans[i] = left[i] * right\n"
        + "        right *= nums[i]\n"
        + "    return ans",
      idea: ["先从左到右求前缀积，`left[i]` 表示 i 左侧所有元素之积。", "再从右到左维护后缀积 `right`，答案就是 `left[i] * right`，全程避开除法。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀积 × 后缀积"
    },
    /* ================= 7. 后缀乘积数组 ================= */
    {
      id: "ap-suffix-product-array",
      title: "后缀乘积数组",
      difficulty: "简单",
      fn: "suffix_product",
      params: [["nums", "int[]"]],
      ret: "long long[]",
      cases: 64,
      intro: "给定一个长度在 `1` 到 `16` 之间的整数数组 `nums`，返回它的**后缀乘积数组**：`ans[i] = nums[i] * nums[i+1] * ... * nums[n-1]`。",
      constraints: ["1 <= nums.length <= 16", "-4 <= nums[i] <= 4"],
      notes: ["2×3×4=24、3×4=12、4，答案是 [24,12,4]。", "有 0 时，0 及其左侧的后缀积都变成 0。", "负数相乘符号会翻转。"],
      gen: function (r, i) {
        const n = r.int(1, 16);
        if (i % 3 === 0) return [r.arr(n, -4, 4)];
        if (i % 3 === 1) return [r.arr(n, 1, 4)];
        const v = r.arr(n, -4, 4);
        if (i % 2 === 1) v[r.int(0, n - 1)] = 0;
        return [v];
      },
      edges: [
        [[2, 3, 4]],
        [[0, 5]],
        [[-1, -1, -1]],
        [[1, 2, 3, 4]],
        [[-2, 0, 3]]
      ],
      cpp: "vector<long long> suffix_product(vector<int>& nums) {\n"
        + "    int n = (int)nums.size();\n"
        + "    vector<long long> ans(n, 0);\n"
        + "    long long cur = 1;\n"
        + "    // 从后往前累乘，答案数组对应位置就是后缀积\n"
        + "    for (int i = n - 1; i >= 0; i--) {\n"
        + "        cur *= nums[i];\n"
        + "        ans[i] = cur;\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def suffix_product(nums):\n"
        + "    n = len(nums)\n"
        + "    ans = [0] * n\n"
        + "    cur = 1\n"
        + "    # 从后往前累乘\n"
        + "    for i in range(n - 1, -1, -1):\n"
        + "        cur *= nums[i]\n"
        + "        ans[i] = cur\n"
        + "    return ans",
      idea: ["从右往左走，维护当前位置及右侧所有元素的乘积。", "把每一步的乘积写到答案对应位置。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逆序累乘"
    },
    /* ================= 8. 前缀最大值数组 ================= */
    {
      id: "ap-prefix-max-array",
      title: "前缀最大值数组",
      difficulty: "简单",
      fn: "prefix_max_array",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定一个非空整数数组 `nums`，返回数组 `ans`，其中 `ans[i] = max(nums[0], nums[1], ..., nums[i])`。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["前 1 个最大是 3、前 2 个最大是 3、前 3 个最大是 4，所以答案是 [3,3,4,4,5]。", "只有一个元素时，答案就是它自己。", "全是负数时前缀最大值会越来越「大」，例如 -5、-2、-2。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) {
          const v = r.arr(n, 0, 9);
          v.sort(function (a, b) { return a - b; });
          return [v];
        }
        if (i % 4 === 2) return [r.arr(n, -5, -1)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[3, 1, 4, 1, 5]],
        [[-5, -2, -9]],
        [[7]],
        [[0, -1, 0]],
        [[1000000000, -1000000000]]
      ],
      cpp: "vector<int> prefix_max_array(vector<int>& nums) {\n"
        + "    // 维护目前见过的最大值，每扫一步就追加一次\n"
        + "    vector<int> ans;\n"
        + "    int best = nums[0];\n"
        + "    for (int x : nums) {\n"
        + "        if (x > best) best = x;\n"
        + "        ans.push_back(best);\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def prefix_max_array(nums):\n"
        + "    # 维护前缀最大值\n"
        + "    ans = []\n"
        + "    best = nums[0]\n"
        + "    for x in nums:\n"
        + "        if x > best:\n"
        + "            best = x\n"
        + "        ans.append(best)\n"
        + "    return ans",
      idea: ["用一个变量记录到目前为止的最大值。", "每读一个元素就尝试更新它，然后把当前最大值放进答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "滚动最大值"
    },
    /* ================= 9. 后缀最小值数组 ================= */
    {
      id: "ap-suffix-min-array",
      title: "后缀最小值数组",
      difficulty: "简单",
      fn: "suffix_min_array",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定一个非空整数数组 `nums`，返回数组 `ans`，其中 `ans[i] = min(nums[i], nums[i+1], ..., nums[n-1])`。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["最后一个位置是 5，前一个位置取 min(1,5)=1……答案是 [1,1,1,1,5]。", "只有一个元素时，答案就是它自己。", "从左往右看，后缀最小值只会不变或变小。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) {
          const v = r.arr(n, 0, 9);
          v.sort(function (a, b) { return b - a; });
          return [v];
        }
        if (i % 4 === 2) return [r.arr(n, 0, 0)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[3, 1, 4, 1, 5]],
        [[-5, -2, -9]],
        [[7]],
        [[2, 2, 2]],
        [[5, 4, 3]]
      ],
      cpp: "vector<int> suffix_min_array(vector<int>& nums) {\n"
        + "    int n = (int)nums.size();\n"
        + "    vector<int> ans(n, 0);\n"
        + "    int best = nums[n - 1];\n"
        + "    // 从后往前维护后缀最小值\n"
        + "    for (int i = n - 1; i >= 0; i--) {\n"
        + "        if (nums[i] < best) best = nums[i];\n"
        + "        ans[i] = best;\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def suffix_min_array(nums):\n"
        + "    n = len(nums)\n"
        + "    ans = [0] * n\n"
        + "    best = nums[n - 1]\n"
        + "    # 从后往前维护最小值\n"
        + "    for i in range(n - 1, -1, -1):\n"
        + "        if nums[i] < best:\n"
        + "            best = nums[i]\n"
        + "        ans[i] = best\n"
        + "    return ans",
      idea: ["从最后一个元素开始，维护当前位置到末尾的最小值。", "倒着扫描，每步把当前后缀最小值写到答案里。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逆序滚动最小值"
    },
    /* ================= 10. 前缀最大值更新次数 ================= */
    {
      id: "ap-prefix-record-count",
      title: "前缀最大值更新次数",
      difficulty: "简单",
      fn: "prefix_record_count",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 48,
      intro: "给定一个非空整数数组 `nums`，从左往右扫描，统计**前缀最大值被刷新**的次数：当 `nums[i]` 严格大于 `nums[0..i-1]` 中的最大值时计一次。第一个元素本身不算刷新。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["3 之后 4>3 刷新一次，5>4 又刷新一次，共 2 次。", "严格递增数组 [1,2,3] 会刷新 2 次。", "非递增数组不会刷新，返回 0。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) {
          const v = r.arr(n, 0, 5);
          v.sort(function (a, b) { return a - b; });
          return [v];
        }
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[3, 1, 4, 1, 5]],
        [[1, 2, 3]],
        [[5, 4, 3]],
        [[2, 2, 2]],
        [[-3, -1, -2]]
      ],
      cpp: "int prefix_record_count(vector<int>& nums) {\n"
        + "    // best 是当前前缀最大值，只有严格变大才算一次刷新\n"
        + "    int best = nums[0], cnt = 0;\n"
        + "    for (int i = 1; i < (int)nums.size(); i++) {\n"
        + "        if (nums[i] > best) {\n"
        + "            cnt++;\n"
        + "            best = nums[i];\n"
        + "        }\n"
        + "    }\n"
        + "    return cnt;\n"
        + "}",
      py: "def prefix_record_count(nums):\n"
        + "    # best 是当前前缀最大值，严格变大才计数\n"
        + "    best = nums[0]\n"
        + "    cnt = 0\n"
        + "    for i in range(1, len(nums)):\n"
        + "        if nums[i] > best:\n"
        + "            cnt += 1\n"
        + "            best = nums[i]\n"
        + "    return cnt",
      idea: ["维护当前前缀最大值，初始为第一个元素。", "后面每个元素严格大于它时，计数加一并更新它。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次扫描"
    },
    /* ================= 11. 构造差分数组 ================= */
    {
      id: "ap-build-difference-array",
      title: "构造差分数组",
      difficulty: "简单",
      fn: "build_difference",
      params: [["nums", "int[]"]],
      ret: "long long[]",
      cases: 48,
      intro: "给定一个非空整数数组 `nums`，返回它的**差分数组** `diff`：`diff[0] = nums[0]`，`diff[i] = nums[i] - nums[i-1]`（`i >= 1`）。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["[1,3,6,10] 的差分是 [1,2,3,4]。", "只有一个元素时，差分数组就是它自己。", "相邻元素相同时差分为 0。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) {
          const a = r.int(-1000, 1000), d = r.int(-20, 20);
          const v = [];
          for (let k = 0; k < n; k++) v.push(a + k * d);
          return [v];
        }
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[1, 3, 6, 10]],
        [[5]],
        [[0, 0, 0]],
        [[2, -1, -5]],
        [[-1000000000, 1000000000]]
      ],
      cpp: "vector<long long> build_difference(vector<int>& nums) {\n"
        + "    // 第一项就是原数组第一项，后面每项是相邻元素之差\n"
        + "    int n = (int)nums.size();\n"
        + "    vector<long long> diff(n, 0);\n"
        + "    diff[0] = nums[0];\n"
        + "    for (int i = 1; i < n; i++) diff[i] = (long long)nums[i] - nums[i - 1];\n"
        + "    return diff;\n"
        + "}",
      py: "def build_difference(nums):\n"
        + "    diff = [0] * len(nums)\n"
        + "    diff[0] = nums[0]\n"
        + "    for i in range(1, len(nums)):\n"
        + "        diff[i] = nums[i] - nums[i - 1]\n"
        + "    return diff",
      idea: ["差分数组记录「相邻两项的变化量」。", "第一项单独处理，从第二项开始逐对做差即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "相邻作差"
    },
    /* ================= 12. 由差分数组还原 ================= */
    {
      id: "ap-restore-difference-array",
      title: "由差分数组还原",
      difficulty: "简单",
      fn: "restore_from_difference",
      params: [["diff", "int[]"]],
      ret: "long long[]",
      cases: 48,
      intro: "给定一个非空差分数组 `diff`（满足 `diff[0] = nums[0]`、`diff[i] = nums[i] - nums[i-1]`），请还原出原数组 `nums` 并返回。",
      constraints: ["1 <= diff.length <= 200", "-10^9 <= diff[i] <= 10^9"],
      notes: ["差分 [1,2,3,4] 对应原数组 [1,3,6,10]。", "只有一个元素时，原数组就是它自己。", "差分为 0 表示和上一个元素相同。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000)];
        const v = [];
        for (let k = 0; k < n; k++) v.push(r.int(-1, 1) * (k % 3));
        return [v];
      },
      edges: [
        [[1, 2, 3, 4]],
        [[5]],
        [[0, 0, 0]],
        [[1, -1, 1, -1]],
        [[1000000000, -1000000000]]
      ],
      cpp: "vector<long long> restore_from_difference(vector<int>& diff) {\n"
        + "    // 差分数组的前缀和就是原数组\n"
        + "    vector<long long> nums;\n"
        + "    long long cur = 0;\n"
        + "    for (int x : diff) {\n"
        + "        cur += x;\n"
        + "        nums.push_back(cur);\n"
        + "    }\n"
        + "    return nums;\n"
        + "}",
      py: "def restore_from_difference(diff):\n"
        + "    # 一趟前缀和就把原数组还原出来\n"
        + "    nums = []\n"
        + "    cur = 0\n"
        + "    for x in diff:\n"
        + "        cur += x\n"
        + "        nums.append(cur)\n"
        + "    return nums",
      idea: ["原数组就是差分数组的前缀和。", "扫一遍差分数组，累加并把每一步的结果放进答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和还原"
    },
    /* ================= 13. 差分区间加 ================= */
    {
      id: "ap-range-add-updates",
      title: "差分区间加",
      difficulty: "中等",
      fn: "range_add_updates",
      params: [["n", "int"], ["ops", "int[][]"]],
      ret: "long long[]",
      cases: 48,
      intro: "一开始有一个长度为 `n`、元素全为 `0` 的数组。按顺序执行 `ops` 中的操作，`ops[k] = [l, r, v]` 表示把下标 `l` 到 `r`（含两端）的每个元素都加上 `v`。请返回所有操作完成后的数组。",
      constraints: ["1 <= n <= 200", "1 <= ops.length <= 40", "0 <= l <= r < n", "-1000 <= v <= 1000"],
      points: ["直接对每个操作循环区间是 O(n * 操作数)；差分数组只改两个位置，最后求一次前缀和即可。"],
      notes: ["n=5，先给 [0,2] 加 3、再给 [1,3] 加 -1，得到 [3,2,2,-1,0]。", "只有一个位置时，所有操作都作用在它身上。", "操作区间可以覆盖整个数组。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const ops = [];
        if (i % 3 === 0) {
          const l = r.int(0, n - 1), rr = r.int(l, n - 1), v = r.int(-1000, 1000);
          ops.push([l, rr, v]);
        }
        const m = r.int(1, 40);
        for (let k = 0; k < m; k++) {
          const l = r.int(0, n - 1);
          const rr = r.int(l, n - 1);
          ops.push([l, rr, r.int(-1000, 1000)]);
        }
        return [n, ops];
      },
      edges: [
        [5, [[0, 2, 3], [1, 3, -1]]],
        [1, [[0, 0, 7]]],
        [4, [[0, 3, 1]]],
        [3, [[0, 0, -5], [2, 2, 5]]],
        [2, [[1, 1, 1000], [0, 0, -1000]]]
      ],
      cpp: "vector<long long> range_add_updates(int n, vector<vector<int>>& ops) {\n"
        + "    // 对区间 [l, r] 整体加 v：差分数组在 l 处 +v、在 r+1 处 -v\n"
        + "    vector<long long> diff(n + 1, 0);\n"
        + "    for (int k = 0; k < (int)ops.size(); k++) {\n"
        + "        int l = ops[k][0], r = ops[k][1], v = ops[k][2];\n"
        + "        diff[l] += v;\n"
        + "        diff[r + 1] -= v;\n"
        + "    }\n"
        + "    vector<long long> ans;\n"
        + "    long long cur = 0;\n"
        + "    for (int i = 0; i < n; i++) {\n"
        + "        cur += diff[i];\n"
        + "        ans.push_back(cur);\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def range_add_updates(n, ops):\n"
        + "    # 差分只改区间端点，最后求前缀和还原每个位置的值\n"
        + "    diff = [0] * (n + 1)\n"
        + "    for l, r, v in ops:\n"
        + "        diff[l] += v\n"
        + "        diff[r + 1] -= v\n"
        + "    ans = []\n"
        + "    cur = 0\n"
        + "    for i in range(n):\n"
        + "        cur += diff[i]\n"
        + "        ans.append(cur)\n"
        + "    return ans",
      idea: ["把每次「区间加 v」转成差分数组上的两个单点修改。", "所有操作做完后，对差分数组求一次前缀和就是最终数组。"],
      time: "O(n + m)",
      space: "O(n)",
      methodName: "差分数组",
      challenge: "O(n * m)"
    },
    /* ================= 14. 区间覆盖次数 ================= */
    {
      id: "ap-interval-cover-count",
      title: "区间覆盖次数",
      difficulty: "中等",
      fn: "interval_cover_count",
      params: [["n", "int"], ["intervals", "int[][]"]],
      ret: "int[]",
      cases: 48,
      intro: "有 `n` 个位置，下标 `0` 到 `n-1`。给定若干闭区间 `intervals`，`intervals[k] = [l, r]` 表示它覆盖了下标 `l` 到 `r`。返回长度为 `n` 的数组 `cnt`，`cnt[i]` 是覆盖位置 `i` 的区间个数。",
      constraints: ["1 <= n <= 200", "1 <= intervals.length <= 40", "0 <= l <= r < n"],
      points: ["这是差分最经典的用法：区间起点 +1、终点后一位 -1，最后前缀和就是每个位置的覆盖次数。"],
      notes: ["[0,2] 与 [1,4] 覆盖后，位置 1、2 被覆盖 2 次，其余位置 1 次。", "两个相同区间叠加，次数是 2。", "只有一个位置时，每个区间都会覆盖它。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const intervals = [];
        if (i % 3 === 0) {
          const l = r.int(0, n - 1), rr = r.int(l, n - 1);
          intervals.push([l, rr]);
        }
        const m = r.int(1, 40);
        for (let k = 0; k < m; k++) {
          const l = r.int(0, n - 1);
          const rr = r.int(l, n - 1);
          intervals.push([l, rr]);
        }
        return [n, intervals];
      },
      edges: [
        [5, [[0, 2], [1, 4]]],
        [3, [[0, 0], [0, 0], [2, 2]]],
        [1, [[0, 0]]],
        [4, [[0, 3], [0, 3], [1, 1]]],
        [2, [[0, 1]]]
      ],
      cpp: "vector<int> interval_cover_count(int n, vector<vector<int>>& intervals) {\n"
        + "    // 区间 [l, r] 覆盖：diff[l] += 1、diff[r+1] -= 1，前缀和就是覆盖次数\n"
        + "    vector<int> diff(n + 1, 0);\n"
        + "    for (int k = 0; k < (int)intervals.size(); k++) {\n"
        + "        int l = intervals[k][0], r = intervals[k][1];\n"
        + "        diff[l] += 1;\n"
        + "        diff[r + 1] -= 1;\n"
        + "    }\n"
        + "    vector<int> ans;\n"
        + "    int cur = 0;\n"
        + "    for (int i = 0; i < n; i++) {\n"
        + "        cur += diff[i];\n"
        + "        ans.push_back(cur);\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def interval_cover_count(n, intervals):\n"
        + "    # 差分数组：区间起点 +1、终点后一位 -1\n"
        + "    diff = [0] * (n + 1)\n"
        + "    for l, r in intervals:\n"
        + "        diff[l] += 1\n"
        + "        diff[r + 1] -= 1\n"
        + "    ans = []\n"
        + "    cur = 0\n"
        + "    for i in range(n):\n"
        + "        cur += diff[i]\n"
        + "        ans.append(cur)\n"
        + "    return ans",
      idea: ["每个区间在差分数组的起点处 +1、终点后一位处 -1。", "从左往右累加差分，累加值就是当前位置被多少个区间覆盖。"],
      time: "O(n + m)",
      space: "O(n)",
      methodName: "差分数组"
    },
    /* ================= 15. 二维前缀和矩阵 ================= */
    {
      id: "ap-matrix-prefix-sum",
      title: "二维前缀和矩阵",
      difficulty: "中等",
      fn: "matrix_prefix",
      params: [["mat", "int[][]"]],
      ret: "int[][]",
      cases: 48,
      intro: "给定一个 `rows x cols` 的整数矩阵 `mat`，返回一个 `(rows+1) x (cols+1)` 的二维前缀和矩阵 `pre`：`pre[i][j]` 等于 `mat` 中从 `(0,0)` 到 `(i-1,j-1)` 这个矩形内所有元素之和，越界部分记为 0。",
      constraints: ["1 <= rows, cols <= 12", "-1000 <= mat[i][j] <= 1000"],
      points: ["递推式：`pre[i][j] = mat[i-1][j-1] + pre[i-1][j] + pre[i][j-1] - pre[i-1][j-1]`，容斥减掉重复加的部分。"],
      notes: ["矩阵 [[1,2],[3,4]] 的前缀和矩阵是 3×3，右下角是 1+2+3+4=10。", "单元素矩阵 5 的前缀和矩阵是 [[0,0],[0,5]]。", "有负数时前缀和可能比左侧还小。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        if (i % 3 === 0) return [r.matrix(rows, cols, -1000, 1000)];
        if (i % 3 === 1) return [r.matrix(rows, cols, 0, 9)];
        return [r.matrix(rows, cols, -5, 0)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[5]]],
        [[[1, -1], [-1, 1]]],
        [[[0, 0], [0, 0]]],
        [[[-1000, -1000], [-1000, -1000]]]
      ],
      cpp: "vector<vector<int>> matrix_prefix(vector<vector<int>>& mat) {\n"
        + "    int rows = (int)mat.size();\n"
        + "    int cols = (int)mat[0].size();\n"
        + "    // 前缀和矩阵多一行一列 0 当边界，递推时不用特判越界\n"
        + "    vector<vector<int>> pre;\n"
        + "    for (int i = 0; i <= rows; i++) {\n"
        + "        vector<int> row;\n"
        + "        for (int j = 0; j <= cols; j++) row.push_back(0);\n"
        + "        pre.push_back(row);\n"
        + "    }\n"
        + "    for (int i = 1; i <= rows; i++)\n"
        + "        for (int j = 1; j <= cols; j++)\n"
        + "            pre[i][j] = mat[i - 1][j - 1] + pre[i - 1][j] + pre[i][j - 1] - pre[i - 1][j - 1];\n"
        + "    return pre;\n"
        + "}",
      py: "def matrix_prefix(mat):\n"
        + "    rows, cols = len(mat), len(mat[0])\n"
        + "    # 多开一行一列 0 作边界\n"
        + "    pre = [[0] * (cols + 1) for _ in range(rows + 1)]\n"
        + "    for i in range(1, rows + 1):\n"
        + "        for j in range(1, cols + 1):\n"
        + "            pre[i][j] = mat[i - 1][j - 1] + pre[i - 1][j] + pre[i][j - 1] - pre[i - 1][j - 1]\n"
        + "    return pre",
      idea: ["多开一行一列 0 作为边界，让递推式不需要特判。", "每个格子 = 上方前缀 + 左方前缀 + 当前格子 - 左上重复部分。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "二维前缀和"
    },
    /* ================= 16. 子矩阵和查询 ================= */
    {
      id: "ap-submatrix-sum-queries",
      title: "子矩阵和查询",
      difficulty: "中等",
      fn: "submatrix_sum",
      params: [["mat", "int[][]"], ["queries", "int[][]"]],
      ret: "long long[]",
      cases: 48,
      intro: "给定整数矩阵 `mat` 和查询 `queries`，每个 `queries[k] = [r1, c1, r2, c2]`（保证 `r1 <= r2`、`c1 <= c2`）表示左上角 `(r1,c1)`、右下角 `(r2,c2)` 的子矩阵（含两端）。请按顺序返回每个子矩阵中所有元素之和。",
      constraints: ["1 <= rows, cols <= 12", "1 <= queries.length <= 40", "0 <= r1 <= r2 < rows", "0 <= c1 <= c2 < cols", "-10^9 <= mat[i][j] <= 10^9"],
      points: ["二维前缀和 + 容斥：`pre[r2+1][c2+1] - pre[r1][c2+1] - pre[r2+1][c1] + pre[r1][c1]`。"],
      notes: ["[[1,2],[3,4]] 中，第一行的和是 3，整个矩阵的和是 10，第二行的和是 7。", "只有一个元素时，任何查询都返回它自己。", "答案可能超过 int 范围。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        let mat;
        if (i % 2 === 0) mat = r.matrix(rows, cols, -1000, 1000);
        else mat = r.matrix(rows, cols, -1000000000, 1000000000);
        const q = r.int(1, 40);
        const queries = [];
        for (let k = 0; k < q; k++) {
          const r1 = r.int(0, rows - 1), r2 = r.int(r1, rows - 1);
          const c1 = r.int(0, cols - 1), c2 = r.int(c1, cols - 1);
          queries.push([r1, c1, r2, c2]);
        }
        return [mat, queries];
      },
      edges: [
        [[[1, 2], [3, 4]], [[0, 0, 0, 1], [0, 0, 1, 1], [1, 0, 1, 1]]],
        [[[5]], [[0, 0, 0, 0]]],
        [[[1, -2], [-3, 4]], [[0, 0, 1, 1]]],
        [[[1000000000, 1000000000], [1000000000, 1000000000]], [[0, 0, 1, 1]]],
        [[[1, 2, 3], [4, 5, 6]], [[0, 1, 1, 2]]]
      ],
      cpp: "vector<long long> submatrix_sum(vector<vector<int>>& mat, vector<vector<int>>& queries) {\n"
        + "    int rows = (int)mat.size();\n"
        + "    int cols = (int)mat[0].size();\n"
        + "    int w = cols + 1;\n"
        + "    // 二维前缀和压成一维数组，下标 = i * (cols + 1) + j\n"
        + "    vector<long long> pre((rows + 1) * w, 0);\n"
        + "    for (int i = 1; i <= rows; i++)\n"
        + "        for (int j = 1; j <= cols; j++)\n"
        + "            pre[i * w + j] = mat[i - 1][j - 1] + pre[(i - 1) * w + j] + pre[i * w + j - 1] - pre[(i - 1) * w + j - 1];\n"
        + "    vector<long long> ans;\n"
        + "    for (int q = 0; q < (int)queries.size(); q++) {\n"
        + "        int r1 = queries[q][0], c1 = queries[q][1], r2 = queries[q][2], c2 = queries[q][3];\n"
        + "        long long s = pre[(r2 + 1) * w + c2 + 1] - pre[r1 * w + c2 + 1] - pre[(r2 + 1) * w + c1] + pre[r1 * w + c1];\n"
        + "        ans.push_back(s);\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def submatrix_sum(mat, queries):\n"
        + "    rows, cols = len(mat), len(mat[0])\n"
        + "    # 多一行一列的二维前缀和\n"
        + "    pre = [[0] * (cols + 1) for _ in range(rows + 1)]\n"
        + "    for i in range(1, rows + 1):\n"
        + "        for j in range(1, cols + 1):\n"
        + "            pre[i][j] = mat[i - 1][j - 1] + pre[i - 1][j] + pre[i][j - 1] - pre[i - 1][j - 1]\n"
        + "    ans = []\n"
        + "    for r1, c1, r2, c2 in queries:\n"
        + "        s = pre[r2 + 1][c2 + 1] - pre[r1][c2 + 1] - pre[r2 + 1][c1] + pre[r1][c1]\n"
        + "        ans.append(s)\n"
        + "    return ans",
      idea: ["预处理二维前缀和，任意子矩阵和都能用四个前缀和一减一加得到。", "每次查询 O(1)，整体复杂度只和矩阵大小、查询数有关。"],
      time: "O(rows * cols + q)",
      space: "O(rows * cols)",
      methodName: "二维前缀和 + 容斥"
    },
    /* ================= 17. 和为目标值的子矩阵个数 ================= */
    {
      id: "ap-count-submatrix-target",
      title: "和为目标值的子矩阵个数",
      difficulty: "困难",
      fn: "count_submatrix_target",
      params: [["mat", "int[][]"], ["target", "int"]],
      ret: "int",
      cases: 48,
      intro: "给定一个 `rows x cols` 的整数矩阵 `mat` 和一个整数 `target`，统计有多少个**非空子矩阵**的元素之和恰好等于 `target`。子矩阵由连续的若干行与连续的若干列构成。",
      constraints: ["1 <= rows, cols <= 12", "-5 <= mat[i][j] <= 5", "-50 <= target <= 50"],
      points: ["枚举上下两条行边界，把这两行之间的每一列求和，二维问题就压成了一维「和为 target 的连续子数组个数」。", "一维问题用哈希表统计前缀和出现次数，O(cols) 解决。"],
      notes: ["[[1,1],[1,1]] 中，和为 2 的子矩阵是 4 个两格矩形。", "单元素矩阵 [-1] 与 target=-1，答案是 1。", "全 0 矩阵 2×2 中，target=0 时 9 个子矩阵全都算。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mat = r.matrix(rows, cols, -5, 5);
        let target;
        if (i % 3 === 0) target = r.int(-50, 50);
        else if (i % 3 === 1) target = r.int(-5, 5);
        else {
          const r1 = r.int(0, rows - 1), r2 = r.int(r1, rows - 1);
          const c1 = r.int(0, cols - 1), c2 = r.int(c1, cols - 1);
          target = 0;
          for (let a = r1; a <= r2; a++) for (let b = c1; b <= c2; b++) target += mat[a][b];
        }
        return [mat, target];
      },
      edges: [
        [[[1, 1], [1, 1]], 2],
        [[[-1]], -1],
        [[[0, 0], [0, 0]], 0],
        [[[1, 2, 3]], 3],
        [[[5, -5], [5, -5]], 0]
      ],
      cpp: "int count_submatrix_target(vector<vector<int>>& mat, int target) {\n"
        + "    int rows = (int)mat.size();\n"
        + "    int cols = (int)mat[0].size();\n"
        + "    int ans = 0;\n"
        + "    // 枚举子矩阵的上边界与下边界\n"
        + "    for (int top = 0; top < rows; top++) {\n"
        + "        vector<int> colSum(cols, 0);\n"
        + "        for (int bottom = top; bottom < rows; bottom++) {\n"
        + "            for (int j = 0; j < cols; j++) colSum[j] += mat[bottom][j];\n"
        + "            // 列和压成一维后，统计「和为 target 的连续子数组个数」\n"
        + "            unordered_map<int, int> cnt;\n"
        + "            cnt[0] = 1;\n"
        + "            int pre = 0;\n"
        + "            for (int j = 0; j < cols; j++) {\n"
        + "                pre += colSum[j];\n"
        + "                int need = pre - target;\n"
        + "                if (cnt.count(need)) ans += cnt[need];\n"
        + "                cnt[pre] += 1;\n"
        + "            }\n"
        + "        }\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def count_submatrix_target(mat, target):\n"
        + "    rows, cols = len(mat), len(mat[0])\n"
        + "    ans = 0\n"
        + "    # 枚举上下行边界，把中间的列和压成一维数组\n"
        + "    for top in range(rows):\n"
        + "        col_sum = [0] * cols\n"
        + "        for bottom in range(top, rows):\n"
        + "            for j in range(cols):\n"
        + "                col_sum[j] += mat[bottom][j]\n"
        + "            # 一维：统计和为 target 的连续子数组个数\n"
        + "            seen = {0: 1}\n"
        + "            pre = 0\n"
        + "            for x in col_sum:\n"
        + "                pre += x\n"
        + "                ans += seen.get(pre - target, 0)\n"
        + "                seen[pre] = seen.get(pre, 0) + 1\n"
        + "    return ans",
      idea: ["先枚举子矩阵的上下边界，用一维数组 `colSum` 保存这两行之间的列和。", "接着问题变成一维的「和为 target 的连续子数组个数」，用哈希表统计前缀和出现次数。", "枚举行对 O(rows²)，一维统计 O(cols)，总复杂度 O(rows² * cols)。"],
      time: "O(rows^2 * cols)",
      space: "O(cols)",
      methodName: "降维 + 前缀和哈希"
    },
    /* ================= 18. 平衡下标 ================= */
    {
      id: "ap-balanced-index",
      title: "平衡下标",
      difficulty: "简单",
      fn: "balanced_index",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 48,
      intro: "给定整数数组 `nums`，请找到**最小的**下标 `i`，使得 `nums[i]` 左边所有元素之和等于它右边所有元素之和（空区间的和记为 `0`）。如果不存在这样的下标，返回 `-1`。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      points: ["先求总和，再从左往右扫，边扫边维护左边和，右边和 = 总和 - 左边和 - 当前元素。"],
      notes: ["下标 3 的元素是 6，左边 1+7+3=11，右边 5+6=11，所以答案是 3。", "下标 0 左边为空、右边 1+(-1)=0，相等，答案是 0。", "找不到平衡下标时返回 -1。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000)];
        const half = r.int(0, 5);
        const left = r.arr(half, -20, 20);
        const mid = r.int(-20, 20);
        return [left.concat([mid], left.slice().reverse())];
      },
      edges: [
        [[1, 7, 3, 6, 5, 6]],
        [[2, 1, -1]],
        [[1, 2, 3]],
        [[0]],
        [[-1, 1]]
      ],
      cpp: "int balanced_index(vector<int>& nums) {\n"
        + "    int n = (int)nums.size();\n"
        + "    long long total = 0;\n"
        + "    for (int x : nums) total += x;\n"
        + "    long long left = 0;\n"
        + "    for (int i = 0; i < n; i++) {\n"
        + "        // 右边和 = 总和 - 左边和 - 当前元素\n"
        + "        if (left == total - left - nums[i]) return i;\n"
        + "        left += nums[i];\n"
        + "    }\n"
        + "    return -1;\n"
        + "}",
      py: "def balanced_index(nums):\n"
        + "    total = sum(nums)\n"
        + "    left = 0\n"
        + "    for i, x in enumerate(nums):\n"
        + "        # 右边和 = 总和 - 左边和 - 当前元素\n"
        + "        if left == total - left - x:\n"
        + "            return i\n"
        + "        left += x\n"
        + "    return -1",
      idea: ["总和固定，左边和随扫描增大，右边和可以由总和推出来。", "从左往右找第一个满足「左边和 == 右边和」的下标，找不到返回 -1。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "总和 + 滚动左边和"
    },
    /* ================= 19. 平衡下标的个数 ================= */
    {
      id: "ap-count-balanced-index",
      title: "平衡下标的个数",
      difficulty: "简单",
      fn: "count_balanced_index",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 48,
      intro: "给定整数数组 `nums`，统计有多少个下标 `i` 满足：`nums[i]` 左边所有元素之和等于右边所有元素之和（空区间的和记为 `0`）。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      points: ["和「平衡下标」一样的判定，只是要把所有满足的位置都数出来，不能找到第一个就返回。"],
      notes: ["[1,7,3,6,5,6] 只有下标 3 平衡，答案是 1。", "三个 0 里每个下标左右和都是 0，答案是 3。", "[1,2,3] 没有平衡下标，返回 0。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, 0, 0)];
        if (i % 4 === 2) return [r.arr(n, -1000000000, 1000000000)];
        const half = r.int(0, 5);
        const left = r.arr(half, -20, 20);
        return [left.concat([r.int(-20, 20)], left.slice().reverse())];
      },
      edges: [
        [[1, 7, 3, 6, 5, 6]],
        [[0, 0, 0]],
        [[1, 2, 3]],
        [[2, 1, -1]],
        [[-2, 0, 2]]
      ],
      cpp: "int count_balanced_index(vector<int>& nums) {\n"
        + "    int n = (int)nums.size();\n"
        + "    long long total = 0;\n"
        + "    for (int x : nums) total += x;\n"
        + "    long long left = 0;\n"
        + "    int cnt = 0;\n"
        + "    for (int i = 0; i < n; i++) {\n"
        + "        if (left == total - left - nums[i]) cnt++;\n"
        + "        left += nums[i];\n"
        + "    }\n"
        + "    return cnt;\n"
        + "}",
      py: "def count_balanced_index(nums):\n"
        + "    total = sum(nums)\n"
        + "    left = 0\n"
        + "    cnt = 0\n"
        + "    for i, x in enumerate(nums):\n"
        + "        if left == total - left - x:\n"
        + "            cnt += 1\n"
        + "        left += x\n"
        + "    return cnt",
      idea: ["和平衡下标同一套判定：左边和 == 总和 - 左边和 - 当前元素。", "区别是这里要数出所有满足的下标，不能提前返回。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "总和 + 滚动左边和"
    },
    /* ================= 20. 删除后平衡的下标 ================= */
    {
      id: "ap-remove-to-balance",
      title: "删除后平衡的下标",
      difficulty: "中等",
      fn: "remove_to_balance",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 48,
      intro: "给定整数数组 `nums`，请找到**最小的**下标 `i`，使得**删除 `nums[i]` 之后**，它左边的元素之和等于它右边的元素之和（空区间记为 0）。如果不存在这样的下标，返回 `-1`。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      points: ["删除下标 i 后左右相等，等价于 `2 * 左边和 + nums[i] == 总和`。"],
      notes: ["删除下标 2 的 3 后，左边 1+2=3，右边 3，相等，答案是 2。", "删除下标 1 的 2 后，左边 5、右边 5，相等，答案是 1。", "[1,1] 无论删谁都配不平，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) return [r.arr(n, 0, 0)];
        const half = r.int(0, 5);
        const left = r.arr(half, -20, 20);
        return [left.concat([r.int(-20, 20)], left.slice().reverse())];
      },
      edges: [
        [[1, 2, 3, 3]],
        [[5, 2, 5]],
        [[1, 1]],
        [[0]],
        [[1, 2, 1]]
      ],
      cpp: "int remove_to_balance(vector<int>& nums) {\n"
        + "    int n = (int)nums.size();\n"
        + "    long long total = 0;\n"
        + "    for (int x : nums) total += x;\n"
        + "    long long left = 0;\n"
        + "    for (int i = 0; i < n; i++) {\n"
        + "        // 删掉 nums[i] 后左右相等 <==> 2 * 左边和 + nums[i] == 总和\n"
        + "        if (2 * left + nums[i] == total) return i;\n"
        + "        left += nums[i];\n"
        + "    }\n"
        + "    return -1;\n"
        + "}",
      py: "def remove_to_balance(nums):\n"
        + "    total = sum(nums)\n"
        + "    left = 0\n"
        + "    for i, x in enumerate(nums):\n"
        + "        # 删掉 x 后左右相等 <==> 2 * left + x == total\n"
        + "        if 2 * left + x == total:\n"
        + "            return i\n"
        + "        left += x\n"
        + "    return -1",
      idea: ["删除 `nums[i]` 后，左边和是 `pre[i]`，右边和是 `total - pre[i] - nums[i]`。", "移项得到等价条件 `2 * pre[i] + nums[i] == total`，扫一遍取最小下标即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次扫描"
    },
    /* ================= 21. 前缀和相等的最远距离 ================= */
    {
      id: "ap-longest-equal-prefix",
      title: "前缀和相等的最远距离",
      difficulty: "中等",
      fn: "longest_equal_prefix",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 48,
      intro: "记 `pre[k]` 为 `nums` 前 k 个元素之和（`pre[0] = 0`）。请找一对下标 `0 <= i < j <= n` 使 `pre[i] == pre[j]`，返回 `j - i` 的最大值。若不存在这样的一对，返回 `0`。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      points: ["`pre[i] == pre[j]` 意味着子数组 `nums[i..j-1]` 的和为 0。用哈希表记录每个前缀和**第一次**出现的下标。"],
      notes: ["前缀和依次是 0、1、0、2、0、3：0 第一次在下标 0、最后一次在下标 4，距离是 4。", "[1,2,3] 的前缀和互不相同，返回 0。", "两个 0 让前缀和首尾相同，距离是 2。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 3 === 0) return [r.arr(n, -2, 2)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, 0, 0)];
      },
      edges: [
        [[1, -1, 2, -2, 3]],
        [[1, 2, 3]],
        [[0, 0]],
        [[5, -5, 5]],
        [[1, 1, 1]]
      ],
      cpp: "int longest_equal_prefix(vector<int>& nums) {\n"
        + "    int n = (int)nums.size();\n"
        + "    // 记录每个前缀和第一次出现的下标\n"
        + "    unordered_map<long long, int> first;\n"
        + "    first[0] = 0;\n"
        + "    long long pre = 0;\n"
        + "    int best = 0;\n"
        + "    for (int k = 1; k <= n; k++) {\n"
        + "        pre += nums[k - 1];\n"
        + "        if (first.count(pre)) {\n"
        + "            int d = k - first[pre];\n"
        + "            if (d > best) best = d;\n"
        + "        } else {\n"
        + "            first[pre] = k;\n"
        + "        }\n"
        + "    }\n"
        + "    return best;\n"
        + "}",
      py: "def longest_equal_prefix(nums):\n"
        + "    # first 记录每个前缀和第一次出现的下标\n"
        + "    first = {0: 0}\n"
        + "    pre = 0\n"
        + "    best = 0\n"
        + "    for k in range(1, len(nums) + 1):\n"
        + "        pre += nums[k - 1]\n"
        + "        if pre in first:\n"
        + "            d = k - first[pre]\n"
        + "            if d > best:\n"
        + "                best = d\n"
        + "        else:\n"
        + "            first[pre] = k\n"
        + "    return best",
      idea: ["前缀和相等的位置之间，夹着一段和为 0 的子数组。", "记录每个前缀和第一次出现的位置，之后每遇到同一个值就更新最大距离。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和 + 哈希表"
    },
    /* ================= 22. 和为 K 的子数组个数 ================= */
    {
      id: "ap-subarray-sum-k-count",
      title: "和为 K 的子数组个数",
      difficulty: "中等",
      fn: "count_subarray_sum",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 48,
      intro: "给定整数数组 `nums` 和整数 `k`，统计有多少个**非空连续子数组**的元素之和恰好等于 `k`。",
      constraints: ["1 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "-200000 <= k <= 200000"],
      points: ["扫到每个位置时，只要知道之前有多少个前缀和等于 `当前前缀和 - k`，就能 O(1) 累加答案。"],
      notes: ["[1,1,1] 中和为 2 的连续子数组有 2 个。", "[1,2,3] 中 [3] 和 [1,2] 的和都是 3，共 2 个。", "题目允许负数：子数组 [1,-1] 与 [0] 的和都是 0。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const nums = [];
        for (let t = 0; t < n; t++) nums.push(r.int(-1000, 1000));
        let k;
        if (i % 3 === 0) k = r.int(-200000, 200000);
        else if (i % 3 === 1) k = r.int(-10, 10);
        else {
          const l = r.int(0, n - 1), rr = r.int(l, n - 1);
          k = 0;
          for (let s = l; s <= rr; s++) k += nums[s];
        }
        return [nums, k];
      },
      edges: [
        [[1, 1, 1], 2],
        [[1, 2, 3], 3],
        [[1, -1, 0], 0],
        [[0, 0, 0], 0],
        [[5], 5],
        [[-1, -1, -1], -2]
      ],
      cpp: "int count_subarray_sum(vector<int>& nums, int k) {\n"
        + "    // 前缀和 + 哈希表：之前出现过多少次 pre - k，就有多少个以当前位置结尾的合法子数组\n"
        + "    unordered_map<int, int> seen;\n"
        + "    seen[0] = 1;\n"
        + "    int pre = 0, ans = 0;\n"
        + "    for (int x : nums) {\n"
        + "        pre += x;\n"
        + "        int need = pre - k;\n"
        + "        if (seen.count(need)) ans += seen[need];\n"
        + "        seen[pre] += 1;\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def count_subarray_sum(nums, k):\n"
        + "    # 前缀和 + 哈希表：之前出现过多少次 pre - k\n"
        + "    seen = {0: 1}\n"
        + "    pre = 0\n"
        + "    ans = 0\n"
        + "    for x in nums:\n"
        + "        pre += x\n"
        + "        ans += seen.get(pre - k, 0)\n"
        + "        seen[pre] = seen.get(pre, 0) + 1\n"
        + "    return ans",
      idea: ["子数组 `[i+1, j]` 的和等于 `pre[j] - pre[i]`。", "遍历时用哈希表记录已经出现过的前缀和次数，答案累加 `count(pre[j] - k)`。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和 + 哈希表"
    },
    /* ================= 23. 和恰为 K 的最长子数组 ================= */
    {
      id: "ap-longest-subarray-sum-k",
      title: "和恰为 K 的最长子数组",
      difficulty: "中等",
      fn: "longest_subarray_sum",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 48,
      intro: "给定整数数组 `nums` 和整数 `k`，返回元素之和恰好等于 `k` 的**最长非空连续子数组**的长度。如果不存在，返回 `0`。",
      constraints: ["1 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "-200000 <= k <= 200000"],
      points: ["记录每个前缀和**第一次**出现的下标；当前位置减去 `k` 若出现过，就能得到一个以当前位置结尾的最长区间。"],
      notes: ["[1,2,3] 中和为 3 的最长子数组是 [1,2]，长度 2。", "[1,1,1] 中和为 2 的最长子数组长度是 2。", "[1,-1,5,-2,3] 中和为 3 的最长子数组是 [1,-1,5,-2]，长度 4。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const nums = [];
        for (let t = 0; t < n; t++) nums.push(r.int(-1000, 1000));
        let k;
        if (i % 3 === 0) k = r.int(-200000, 200000);
        else if (i % 3 === 1) k = r.int(-10, 10);
        else {
          const l = r.int(0, n - 1), rr = r.int(l, n - 1);
          k = 0;
          for (let s = l; s <= rr; s++) k += nums[s];
        }
        return [nums, k];
      },
      edges: [
        [[1, 2, 3], 3],
        [[1, 1, 1], 2],
        [[1, -1, 5, -2, 3], 3],
        [[1, 2, 3], 100],
        [[5], 5]
      ],
      cpp: "int longest_subarray_sum(vector<int>& nums, int k) {\n"
        + "    // first[前缀和] = 它第一次出现的下标\n"
        + "    unordered_map<int, int> first;\n"
        + "    first[0] = 0;\n"
        + "    int pre = 0, best = 0;\n"
        + "    for (int i = 1; i <= (int)nums.size(); i++) {\n"
        + "        pre += nums[i - 1];\n"
        + "        int need = pre - k;\n"
        + "        if (first.count(need)) {\n"
        + "            int len = i - first[need];\n"
        + "            if (len > best) best = len;\n"
        + "        }\n"
        + "        if (!first.count(pre)) first[pre] = i;\n"
        + "    }\n"
        + "    return best;\n"
        + "}",
      py: "def longest_subarray_sum(nums, k):\n"
        + "    # first[前缀和] = 第一次出现的下标\n"
        + "    first = {0: 0}\n"
        + "    pre = 0\n"
        + "    best = 0\n"
        + "    for i in range(1, len(nums) + 1):\n"
        + "        pre += nums[i - 1]\n"
        + "        if pre - k in first:\n"
        + "            length = i - first[pre - k]\n"
        + "            if length > best:\n"
        + "                best = length\n"
        + "        if pre not in first:\n"
        + "            first[pre] = i\n"
        + "    return best",
      idea: ["要找 `pre[j] - pre[i] == k`，也就是 `pre[i] == pre[j] - k`。", "哈希表只记录每个前缀和最早出现的下标，这样同一前缀和给出的区间最长。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和 + 哈希表"
    },
    /* ================= 24. 和至少为 K 的最短子数组 ================= */
    {
      id: "ap-min-subarray-sum-k",
      title: "和至少为 K 的最短子数组",
      difficulty: "中等",
      fn: "shortest_subarray_at_least",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 48,
      intro: "给定一个元素全为**正数**的整数数组 `nums` 和整数 `k`，返回元素之和**大于等于** `k` 的最短非空连续子数组的长度。如果不存在，返回 `0`。",
      constraints: ["1 <= nums.length <= 200", "1 <= nums[i] <= 1000", "1 <= k <= 200000"],
      points: ["元素全为正，前缀和严格递增，用双指针：右指针扩区间，左指针尽量收缩。"],
      notes: ["[1,2,3,4] 中和至少为 6 的最短子数组是 [3,4]，长度 2。", "[1,1,1,1] 的总和只有 4，凑不到 11，返回 0。", "[5] 的和正好是 5，长度 1。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const nums = [];
        let sum = 0;
        for (let t = 0; t < n; t++) {
          const x = r.int(1, 1000);
          nums.push(x);
          sum += x;
        }
        let k;
        if (i % 3 === 0) k = r.int(1, 200000);
        else if (i % 3 === 1) k = r.int(1, sum);
        else k = Math.min(200000, sum + r.int(1, 1000));
        return [nums, k];
      },
      edges: [
        [[1, 2, 3, 4], 6],
        [[1, 1, 1, 1], 11],
        [[5], 5],
        [[2, 3, 1, 2, 4, 3], 7],
        [[10, 1, 1, 1, 1], 10]
      ],
      cpp: "int shortest_subarray_at_least(vector<int>& nums, int k) {\n"
        + "    int n = (int)nums.size();\n"
        + "    // 前缀和 pre[t] = 前 t 个元素之和，元素全正所以它严格递增\n"
        + "    vector<long long> pre(n + 1, 0);\n"
        + "    for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nums[i];\n"
        + "    int left = 0, best = n + 1;\n"
        + "    for (int right = 1; right <= n; right++) {\n"
        + "        // 左端点尽量右移，直到区间和小于 k\n"
        + "        while (left < right && pre[right] - pre[left] >= k) {\n"
        + "            int len = right - left;\n"
        + "            if (len < best) best = len;\n"
        + "            left++;\n"
        + "        }\n"
        + "    }\n"
        + "    if (best == n + 1) return 0;\n"
        + "    return best;\n"
        + "}",
      py: "def shortest_subarray_at_least(nums, k):\n"
        + "    n = len(nums)\n"
        + "    pre = [0] * (n + 1)\n"
        + "    for i in range(n):\n"
        + "        pre[i + 1] = pre[i] + nums[i]\n"
        + "    left = 0\n"
        + "    best = n + 1\n"
        + "    # 右指针扩，左指针尽量收缩\n"
        + "    for right in range(1, n + 1):\n"
        + "        while left < right and pre[right] - pre[left] >= k:\n"
        + "            length = right - left\n"
        + "            if length < best:\n"
        + "                best = length\n"
        + "            left += 1\n"
        + "    if best == n + 1:\n"
        + "        return 0\n"
        + "    return best",
      idea: ["元素全为正，区间和随左端点右移而单调下降。", "用双指针维护一个尽可能短的窗口：右指针负责扩大，左指针在满足条件时尽量收缩。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀和 + 双指针"
    },
    /* ================= 25. 最大连续子数组和 ================= */
    {
      id: "ap-max-subarray-sum",
      title: "最大连续子数组和",
      difficulty: "中等",
      fn: "max_subarray_sum",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 48,
      intro: "给定一个非空整数数组 `nums`，返回所有**非空连续子数组**中元素之和的最大值。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      points: ["以 `j` 结尾的最大子数组和 = `pre[j+1] - min(pre[0..j])`，边扫边记最小前缀和即可。"],
      notes: ["[-2,1,-3,4,-1,2,1,-5,4] 中最大子数组是 [4,-1,2,1]，和为 6。", "只有一个元素时答案就是它自己。", "[5,-1,5] 中取整个数组，和为 9。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, -1000000000, -1)];
        if (i % 4 === 2) return [r.arr(n, 1, 1000000000)];
        return [r.arr(n, -5, 5)];
      },
      edges: [
        [[-2, 1, -3, 4, -1, 2, 1, -5, 4]],
        [[-1]],
        [[5, -1, 5]],
        [[-3, -2, -5]],
        [[1000000000, 1000000000]]
      ],
      cpp: "long long max_subarray_sum(vector<int>& nums) {\n"
        + "    // 以当前位置结尾的最大子数组和 = 当前前缀和 - 之前最小的前缀和\n"
        + "    long long pre = 0, minPre = 0;\n"
        + "    long long best = (long long)nums[0];\n"
        + "    for (int x : nums) {\n"
        + "        pre += x;\n"
        + "        long long cur = pre - minPre;\n"
        + "        if (cur > best) best = cur;\n"
        + "        if (pre < minPre) minPre = pre;\n"
        + "    }\n"
        + "    return best;\n"
        + "}",
      py: "def max_subarray_sum(nums):\n"
        + "    # 以当前位置结尾的最大子数组和 = 当前前缀和 - 之前最小的前缀和\n"
        + "    best = nums[0]\n"
        + "    pre = 0\n"
        + "    min_pre = 0\n"
        + "    for x in nums:\n"
        + "        pre += x\n"
        + "        cur = pre - min_pre\n"
        + "        if cur > best:\n"
        + "            best = cur\n"
        + "        if pre < min_pre:\n"
        + "            min_pre = pre\n"
        + "    return best",
      idea: ["换一个角度：以 j 结尾的最大子数组和 = `pre[j+1] - min(pre[0..j])`。", "扫一遍维护最小前缀和，就能得到所有结尾位置的最大值，再取整体最大。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "前缀和 + 最小前缀"
    }
  ]
};
