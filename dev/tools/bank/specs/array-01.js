/* 喵站 · 题库 spec · 数组基础（生产线的第一份样板，也是全站题号 1 起的开头）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件里每题都能被 check.js 全绿：
 *   本机 g++ 编译 C++ 参考解、本机 python3 跑 Python 参考解，逐条交叉验证返回值。
 */
module.exports = {
  topic: "数组",
  problems: [
    {
      id: "sum-of-array",
      title: "数组求和",
      difficulty: "简单",
      fn: "array_sum",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 64,
      intro: "给定一个整数数组 `nums`，返回它所有元素的**总和**。空数组的总和记为 `0`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      points: ["注意负数也要照加不误。", "答案可能超过 `int` 的范围，C++ 请用 `long long` 接。"],
      notes: ["1 + 2 + 3 = 6。", "空数组没有元素，和为 0。", "-5 + 5 = 0。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 5;
        if (mode === 0) return [r.arr(n, -1000, 1000)];
        if (mode === 1) return [r.arr(n, -1000000000, 1000000000)];
        if (mode === 2) return [r.arr(n, -3, 3)];
        if (mode === 3) return [r.arr(n, 0, 0)];
        return [r.arr(n, 1, 1)];
      },
      edges: [
        [[1, 2, 3]],
        [[]],
        [[-5, 5]],
        [[1000000000, 1000000000, 1000000000]],
        [[-1, -2, -3, -4]]
      ],
      cpp: "long long array_sum(vector<int>& nums) {\n"
        + "    // 一次遍历把所有元素累加进 long long，避免 int 溢出\n"
        + "    long long sum = 0;\n"
        + "    for (int x : nums) sum += x;\n"
        + "    return sum;\n"
        + "}",
      py: "def array_sum(nums):\n"
        + "    # Python 的整数不会溢出，直接累加即可\n"
        + "    total = 0\n"
        + "    for x in nums:\n"
        + "        total += x\n"
        + "    return total",
      idea: ["从第一个元素扫到最后一个，边扫边把当前元素加进答案。", "空数组不进循环，答案自然保持 0。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "max-element",
      title: "数组最大值",
      difficulty: "简单",
      fn: "max_element_of",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 48,
      intro: "给定一个**非空**整数数组 `nums`，返回其中最大的那个元素。数组中可能有重复值。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["五个数里最大的是 5。", "只有一个元素时，答案就是它自己。", "全是负数时，最大值是 -2。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 4 === 0) return [r.arr(n, -1000000000, 1000000000)];
        if (i % 4 === 1) return [r.arr(n, -1000, -1)];
        if (i % 4 === 2) return [r.arr(n, 0, 5)];
        const v = r.arr(n, -50, 50);
        if (i % 3 === 0 && n >= 2) v[r.int(0, n - 1)] = v[0];
        return [v];
      },
      edges: [
        [[3, 1, 4, 1, 5]],
        [[7]],
        [[-3, -2, -9]],
        [[-1000000000, 1000000000]],
        [[0, 0, 0]]
      ],
      cpp: "int max_element_of(vector<int>& nums) {\n"
        + "    // 先把第一个元素当成擂主，后面每个元素都来挑战它\n"
        + "    int best = nums[0];\n"
        + "    for (int x : nums) if (x > best) best = x;\n"
        + "    return best;\n"
        + "}",
      py: "def max_element_of(nums):\n"
        + "    # 从第一个元素开始，遇到更大的就换擂主\n"
        + "    best = nums[0]\n"
        + "    for x in nums:\n"
        + "        if x > best:\n"
        + "            best = x\n"
        + "    return best",
      idea: ["维护一个「目前见过的最大值」，初始化为第一个元素。", "之后每个元素都与它比较，更大就替换，扫完就是全局最大值。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "擂台法"
    },
    {
      id: "count-even-numbers",
      title: "统计偶数个数",
      difficulty: "简单",
      fn: "count_even",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 48,
      intro: "给定一个整数数组 `nums`，返回其中**偶数**的个数。`0` 也算偶数。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["2、4、6 是偶数，1、3 不是，所以答案是 3。", "空数组没有偶数，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 0) return [r.arr(n, -100, 100)];
        if (i % 3 === 1) return [r.arr(n, -1, 1)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[1, 2, 3, 4, 5, 6]],
        [[]],
        [[0]],
        [[-2, -4, -6]],
        [[1, 3, 5, 7]]
      ],
      cpp: "int count_even(vector<int>& nums) {\n"
        + "    // 用 x % 2 == 0 判断偶数；C++ 里负数取模为 0 也说明它是偶数\n"
        + "    int cnt = 0;\n"
        + "    for (int x : nums) if (x % 2 == 0) cnt++;\n"
        + "    return cnt;\n"
        + "}",
      py: "def count_even(nums):\n"
        + "    # Python 的 % 对负数同样返回非负余数，-4 % 2 == 0\n"
        + "    cnt = 0\n"
        + "    for x in nums:\n"
        + "        if x % 2 == 0:\n"
        + "            cnt += 1\n"
        + "    return cnt",
      idea: ["遍历每个元素，用对 2 取余判断是不是偶数，是就把计数加一。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "reverse-array",
      title: "反转数组",
      difficulty: "简单",
      fn: "reverse_list",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 64,
      intro: "给定一个整数数组 `nums`，返回把元素顺序**完全反转**后的新数组。空数组反转后还是空数组。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["原数组 [1,2,3,4,5] 反转后是 [5,4,3,2,1]。", "只有一个元素，反转后不变。", "空数组反转后仍是空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) return [r.arr(n, 0, 9)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[1, 2, 3, 4, 5]],
        [[7]],
        [[]],
        [[1, 1, 2, 2]],
        [[-1, 0, 1]]
      ],
      cpp: "vector<int> reverse_list(vector<int>& nums) {\n"
        + "    // 从后往前取元素，依次放进新数组\n"
        + "    vector<int> out;\n"
        + "    for (int i = (int)nums.size() - 1; i >= 0; i--) out.push_back(nums[i]);\n"
        + "    return out;\n"
        + "}",
      py: "def reverse_list(nums):\n"
        + "    # 切片步长写 -1 就是从后往前取\n"
        + "    return nums[::-1]",
      idea: ["新开一个数组，倒着扫原数组并依次追加。", "Python 用切片 `nums[::-1]` 一行就能完成。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "倒序追加"
    },
    {
      id: "second-largest",
      title: "第二大的数",
      difficulty: "简单",
      fn: "second_largest",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 48,
      intro: "给定一个长度至少为 `2` 的整数数组 `nums`，返回其中**第二大的值**。元素可以重复：如果最大值出现两次，第二大的值就等于最大值。",
      constraints: ["2 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["最大值是 5，第二大的值也是 5（5 出现了两次）。", "排序后是 [-3,-2,-1]，第二大的值是 -2。", "最大值 2 出现两次，答案就是 2。"],
      gen: function (r, i) {
        const n = r.int(2, 200);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) {
          const v = r.arr(n, -100, 100);
          v[0] = r.int(-1000000000, 1000000000);
          v[1] = v[0];
          return [v];
        }
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[1, 2]],
        [[5, 5]],
        [[-3, -1, -2]],
        [[2, 2, 2]],
        [[10, 1, 10]]
      ],
      cpp: "int second_largest(vector<int>& nums) {\n"
        + "    // first 是最大值，second 是第二大的值；重复的最大值会让 second 也等于 first\n"
        + "    int first = nums[0], second = nums[0];\n"
        + "    for (int x : nums) {\n"
        + "        if (x > first) { second = first; first = x; }\n"
        + "        else if (x > second) second = x;\n"
        + "    }\n"
        + "    return second;\n"
        + "}",
      py: "def second_largest(nums):\n"
        + "    # 维护最大值和第二大值，重复的最大值会把 second 抬到 first 的位置\n"
        + "    first = second = nums[0]\n"
        + "    for x in nums:\n"
        + "        if x > first:\n"
        + "            second, first = first, x\n"
        + "        elif x > second:\n"
        + "            second = x\n"
        + "    return second",
      idea: ["一次遍历同时维护最大值与第二大值。", "遇到比最大值还大的数，原最大值退位成第二大；否则只尝试更新第二大。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "range-sum-queries",
      title: "区间和查询",
      difficulty: "中等",
      fn: "range_sum",
      params: [["nums", "int[]"], ["queries", "int[][]"]],
      ret: "long long[]",
      cases: 40,
      intro: "给定数组 `nums` 和若干查询 `queries`，每个 `queries[k] = [l, r]` 表示问 `nums[l] + nums[l+1] + ... + nums[r]`。请按查询顺序返回所有区间的和（下标从 0 开始，保证 `0 <= l <= r < nums.length`）。",
      constraints: ["1 <= nums.length <= 200", "1 <= queries.length <= 40", "0 <= l <= r < nums.length", "-10^9 <= nums[i] <= 10^9"],
      points: ["每一次都重新累加会很慢，想想能不能先算前缀和，让每个查询 O(1) 回答。"],
      notes: ["nums = [1,2,3,4]：查询 [0,1] 是 1+2=3，查询 [1,3] 是 2+3+4=9。", "只有一个元素时，任何查询都是它自己。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const big = i % 3 === 0;
        const nums = [];
        for (let k = 0; k < n; k++) nums.push(big ? r.int(-1000000000, 1000000000) : r.int(-1000, 1000));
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
        [[-1, -2, -3], [[0, 2]]],
        [[1000000000, 1000000000], [[0, 1]]]
      ],
      cpp: "vector<long long> range_sum(vector<int>& nums, vector<vector<int>>& queries) {\n"
        + "    // 前缀和：pre[k] 表示前 k 个元素之和，区间 [l, r] 的答案就是 pre[r+1] - pre[l]\n"
        + "    int n = (int)nums.size();\n"
        + "    vector<long long> pre(n + 1, 0);\n"
        + "    for (int k = 0; k < n; k++) pre[k + 1] = pre[k] + nums[k];\n"
        + "    vector<long long> ans;\n"
        + "    for (auto& q : queries) ans.push_back(pre[q[1] + 1] - pre[q[0]]);\n"
        + "    return ans;\n"
        + "}",
      py: "def range_sum(nums, queries):\n"
        + "    # 前缀和数组：pre[k] 是前 k 个元素之和\n"
        + "    pre = [0] * (len(nums) + 1)\n"
        + "    for k, x in enumerate(nums):\n"
        + "        pre[k + 1] = pre[k] + x\n"
        + "    return [pre[r + 1] - pre[l] for l, r in queries]",
      idea: ["先花 O(n) 预处理前缀和：`pre[k]` 表示前 k 个元素之和。", "那么区间 `[l, r]` 的和就是 `pre[r+1] - pre[l]`，每个查询 O(1)。"],
      time: "O(n + q)",
      space: "O(n)",
      methodName: "前缀和",
      challenge: "O(n * q)"
    },
    {
      id: "matrix-row-sum",
      title: "矩阵每行求和",
      difficulty: "简单",
      fn: "row_sums",
      params: [["mat", "int[][]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定一个 `rows x cols` 的整数矩阵 `mat`，返回一个长度为 `rows` 的数组，第 `k` 个元素是第 `k` 行所有数字的和。",
      constraints: ["1 <= rows <= 12", "1 <= cols <= 12", "-1000 <= mat[i][j] <= 1000"],
      notes: ["第一行 1+2+3=6，第二行 4+5+6=15。", "只有一个元素时，答案就是它自己。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const lo = i % 2 === 0 ? -1000 : -5, hi = i % 2 === 0 ? 1000 : 5;
        return [r.matrix(rows, cols, lo, hi)];
      },
      edges: [
        [[[1, 2, 3], [4, 5, 6]]],
        [[[7]]],
        [[[0, 0], [0, 0]]],
        [[[-1, -2], [3, 4]]]
      ],
      cpp: "vector<int> row_sums(vector<vector<int>>& mat) {\n"
        + "    // 逐行累加：外层扫行，内层扫列\n"
        + "    vector<int> ans;\n"
        + "    for (auto& row : mat) {\n"
        + "        int sum = 0;\n"
        + "        for (int x : row) sum += x;\n"
        + "        ans.push_back(sum);\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def row_sums(mat):\n"
        + "    # 每一行直接 sum 一次\n"
        + "    return [sum(row) for row in mat]",
      idea: ["对每一行单独求和，按行顺序放进答案数组。"],
      time: "O(rows * cols)",
      space: "O(rows)",
      methodName: "逐行累加"
    },
    {
      id: "reverse-string",
      title: "反转字符串",
      difficulty: "简单",
      fn: "reverse_string",
      params: [["s", "string"]],
      ret: "string",
      cases: 64,
      intro: "给定一个只含小写字母的字符串 `s`，返回把它**前后反转**后的新字符串。空串反转后还是空串。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      notes: ["\"abc\" 反转后是 \"cba\"。", "空串反转后仍是空串。", "回文串反转后与自己相同。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        return [r.str(n, i % 3 === 0 ? "abc" : "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["abc"],
        [""],
        ["a"],
        ["racecar"],
        ["ab"]
      ],
      cpp: "string reverse_string(string& s) {\n"
        + "    // 从后往前把字符接到新串上\n"
        + "    string out = \"\";\n"
        + "    for (int i = (int)s.size() - 1; i >= 0; i--) out = out + s[i];\n"
        + "    return out;\n"
        + "}",
      py: "def reverse_string(s):\n"
        + "    # 切片步长 -1 即反转\n"
        + "    return s[::-1]",
      idea: ["倒着扫原字符串，把字符依次追加到新字符串末尾。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "倒序拼接"
    },
    {
      id: "is-palindrome-string",
      title: "验证回文串",
      difficulty: "简单",
      fn: "is_palindrome_text",
      params: [["s", "string"]],
      ret: "bool",
      cases: 64,
      intro: "给定一个只含小写字母的字符串 `s`，判断它是不是**回文串**：从左往右读和从右往左读完全相同。空串视为回文串。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      notes: ["\"aba\" 从两边往中间读都是 a、b，是回文串。", "空串没有字符，视为回文串。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 1) {
          /* 造一个真正的回文串（一半随机，另一半镜像） */
          const half = r.int(0, Math.floor(n / 2));
          const left = r.str(half, "abc");
          return [left + (n % 2 ? r.str(1, "abc") : "") + left.split("").reverse().join("")];
        }
        return [r.str(n, "abc")];
      },
      edges: [
        ["aba"],
        [""],
        ["a"],
        ["ab"],
        ["abccba"],
        ["abcd"]
      ],
      cpp: "bool is_palindrome_text(string& s) {\n"
        + "    // 左右两个指针向中间夹，遇到不一样的字符就说明不是回文\n"
        + "    int i = 0, j = (int)s.size() - 1;\n"
        + "    while (i < j) {\n"
        + "        if (s[i] != s[j]) return false;\n"
        + "        i++;\n"
        + "        j--;\n"
        + "    }\n"
        + "    return true;\n"
        + "}",
      py: "def is_palindrome_text(s):\n"
        + "    # 反转后和自己比较\n"
        + "    return s == s[::-1]",
      idea: ["双指针分别从两端出发，逐个字符比较。", "任何一对字符对不上就可以立刻返回 `false`；全部对上就是回文串。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "双指针"
    },
    {
      id: "count-char-in-string",
      title: "统计字符出现次数",
      difficulty: "简单",
      fn: "count_char",
      params: [["s", "string"], ["ch", "string"]],
      ret: "int",
      cases: 48,
      intro: "给定字符串 `s` 和一个**单个字符** `ch`，返回 `ch` 在 `s` 中出现的次数。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母", "ch 恰好是一个小写字母"],
      notes: ["\"banana\" 里有 3 个 a。", "空串里任何字符都出现 0 次。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const s = r.str(n, "abc");
        const ch = r.pick(["a", "b", "c", "d", "z"]);
        return [s, ch];
      },
      edges: [
        ["banana", "a"],
        ["abc", "z"],
        ["aaa", "a"],
        ["", "a"],
        ["ababab", "b"]
      ],
      cpp: "int count_char(string& s, string& ch) {\n"
        + "    // 逐个字符和 ch[0] 比较\n"
        + "    char target = ch[0];\n"
        + "    int cnt = 0;\n"
        + "    for (char c : s) if (c == target) cnt++;\n"
        + "    return cnt;\n"
        + "}",
      py: "def count_char(s, ch):\n"
        + "    # str.count 直接数出现次数\n"
        + "    return s.count(ch)",
      idea: ["遍历字符串，字符等于 `ch` 就把计数加一。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "move-zeroes",
      title: "移动零",
      difficulty: "简单",
      fn: "move_zeroes",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定一个整数数组 `nums`，把所有 `0` 移到数组末尾，同时**保持非零元素的相对顺序**不变。返回移动后的数组。",
      constraints: ["0 <= nums.length <= 200", "-1000 <= nums[i] <= 1000"],
      points: ["不要统计 0 的个数再从前面删，试试双指针：一个指针写非零元素，剩下的位置补 0。"],
      notes: ["非零的 1、3、12 保持顺序前移，三个 0 补到末尾。", "[0] 只有一个 0，移动后不变。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const v = [];
        for (let k = 0; k < n; k++) v.push(r.next() < 0.6 ? 0 : r.int(-1000, 1000));
        return [v];
      },
      edges: [
        [[0, 1, 0, 3, 12]],
        [[0]],
        [[1, 2, 3]],
        [[0, 0, 0]],
        [[-1, 0, 2, 0, -3]]
      ],
      cpp: "vector<int> move_zeroes(vector<int>& nums) {\n"
        + "    // 双指针：write 指向下一个非零元素该放的位置\n"
        + "    vector<int> out;\n"
        + "    for (int x : nums) if (x != 0) out.push_back(x);\n"
        + "    while ((int)out.size() < (int)nums.size()) out.push_back(0);\n"
        + "    return out;\n"
        + "}",
      py: "def move_zeroes(nums):\n"
        + "    # 先把非零元素按顺序挑出来，再补够 0\n"
        + "    nonzero = [x for x in nums if x != 0]\n"
        + "    return nonzero + [0] * (len(nums) - len(nonzero))",
      idea: ["先按原顺序收集所有非零元素。", "数组总长度不变，缺多少个就补多少个 0 在末尾。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "先挑非零再补零"
    },
    {
      id: "longest-common-prefix",
      title: "最长公共前缀",
      difficulty: "简单",
      fn: "longest_common_prefix",
      params: [["strs", "string[]"]],
      ret: "string",
      cases: 48,
      intro: "给定一个字符串数组 `strs`，返回所有字符串的**最长公共前缀**。如果不存在公共前缀，返回空字符串 `\"\"`。",
      constraints: ["1 <= strs.length <= 30", "0 <= strs[i].length <= 20", "strs[i] 只含小写字母"],
      notes: ["\"flower\"、\"flow\"、\"flight\" 的公共前缀是 \"fl\"。", "第一个字符就不同，公共前缀为空串。"],
      gen: function (r, i) {
        const n = r.int(1, 30);
        const base = r.str(r.int(0, 8), "abc");
        const out = [];
        for (let k = 0; k < n; k++) {
          if (i % 3 === 0) out.push(base + r.str(r.int(0, 6), "abc"));
          else out.push(r.str(r.int(0, 20), "abc"));
        }
        return [out];
      },
      edges: [
        [["flower", "flow", "flight"]],
        [["dog", "racecar", "car"]],
        [["abc"]],
        [["", "a"]],
        [["aa", "a"]]
      ],
      cpp: "string longest_common_prefix(vector<string>& strs) {\n"
        + "    // 拿第一个串当前缀，逐个子串往短里削\n"
        + "    string pre = strs[0];\n"
        + "    for (int k = 1; k < (int)strs.size(); k++) {\n"
        + "        int j = 0;\n"
        + "        while (j < (int)pre.size() && j < (int)strs[k].size() && pre[j] == strs[k][j]) j++;\n"
        + "        pre = pre.substr(0, j);\n"
        + "        if (pre.empty()) return \"\";\n"
        + "    }\n"
        + "    return pre;\n"
        + "}",
      py: "def longest_common_prefix(strs):\n"
        + "    # 逐个字符串缩短公共前缀\n"
        + "    pre = strs[0]\n"
        + "    for s in strs[1:]:\n"
        + "        j = 0\n"
        + "        while j < len(pre) and j < len(s) and pre[j] == s[j]:\n"
        + "            j += 1\n"
        + "        pre = pre[:j]\n"
        + "        if not pre:\n"
        + "            return \"\"\n"
        + "    return pre",
      idea: ["把第一个字符串当作当前公共前缀。", "依次和后面的字符串比较，把公共前缀削到实际相同的长度；削成空串就直接返回。"],
      time: "O(n * L)",
      space: "O(1)",
      methodName: "逐个缩短前缀"
    },
    {
      id: "count-true-flags",
      title: "统计真值个数",
      difficulty: "简单",
      fn: "count_true",
      params: [["flags", "bool[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个布尔数组 `flags`，返回其中 `true` 的个数。",
      constraints: ["0 <= flags.length <= 200"],
      notes: ["true、false、true 里有两个 true。", "空数组里没有 true，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const v = [];
        for (let k = 0; k < n; k++) v.push(r.bool());
        return [v];
      },
      edges: [
        [[true, false, true]],
        [[]],
        [[false]],
        [[true, true, true]]
      ],
      cpp: "int count_true(vector<bool>& flags) {\n"
        + "    // 遍历布尔数组，为 true 就加一\n"
        + "    int cnt = 0;\n"
        + "    for (bool f : flags) if (f) cnt++;\n"
        + "    return cnt;\n"
        + "}",
      py: "def count_true(flags):\n"
        + "    # 生成器表达式配合 sum 就是计数\n"
        + "    return sum(1 for f in flags if f)",
      idea: ["遍历数组，遇到 `true` 计数加一。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    }
  ]
};
