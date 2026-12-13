/* 喵站 · 题库 spec · 哈希表：频次统计 / 去重 / 两数之和变体 / 字母异位词 / 连续序列 / 分组
 *
 * 出题口径见 dev/tools/bank/README.md。本文件 25 题全部通过 check.js：
 * 本机 g++ 编译 C++ 参考解、本机 python3 跑 Python 参考解，逐条交叉验证返回值。
 */
module.exports = {
  topic: "哈希表",
  problems: [
    {
      id: "hc-first-unique-num",
      title: "第一个只出现一次的数",
      difficulty: "简单",
      fn: "first_unique_num",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 48,
      intro: "给定一个整数数组 `nums`，从左往右找出**第一个只出现一次**的元素并返回它的值；如果所有元素都至少出现两次，返回 `-1`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      points: ["先用哈希表把每个值的出现次数统计好，再按原顺序挑第一个次数为 1 的。"],
      notes: ["2 和 3 都出现了两次，4 只出现一次，所以答案是 4。", "只有一个元素，它只出现一次，答案是 1。", "7 出现了两次，没有只出现一次的数，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 5 === 0) return [r.arr(n, -1000000000, 1000000000)];
        if (i % 5 === 1) return [r.arr(n, -3, 3)];
        if (i % 5 === 2) return [r.arr(n, -1000, 1000)];
        if (i % 5 === 3) return [r.arr(n, 0, 1)];
        return [r.arr(n, 7, 7)];
      },
      edges: [
        [[2, 3, 2, 4, 3]],
        [[1]],
        [[7, 7]],
        [[-1, -1, 2]],
        [[5, 5, 6, 6]]
      ],
      cpp: "int first_unique_num(vector<int>& nums) {\n"
        + "    // 哈希表统计每个值出现的次数，再按原顺序找第一个次数为 1 的元素\n"
        + "    map<int, int> cnt;\n"
        + "    for (int x : nums) cnt[x]++;\n"
        + "    for (int x : nums) if (cnt[x] == 1) return x;\n"
        + "    return -1;\n"
        + "}",
      py: "def first_unique_num(nums):\n"
        + "    # 先统计每个值的出现次数，再按原顺序挑第一个只出现一次的\n"
        + "    cnt = {}\n"
        + "    for x in nums:\n"
        + "        cnt[x] = cnt.get(x, 0) + 1\n"
        + "    for x in nums:\n"
        + "        if cnt[x] == 1:\n"
        + "            return x\n"
        + "    return -1",
      idea: ["第一次遍历用哈希表记录每个值出现了几次。", "第二次遍历按原顺序检查，谁的出现次数是 1 就立刻返回；全都不满足则返回 -1。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "两遍哈希"
    },
    {
      id: "hc-sum-unique-nums",
      title: "只出现一次的元素之和",
      difficulty: "简单",
      fn: "sum_unique_nums",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 48,
      intro: "给定一个整数数组 `nums`，返回所有**只出现一次**的元素之和。出现次数大于 1 的值全部不计入；空数组的和记为 `0`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9", "-10^11 <= 答案 <= 10^11"],
      points: ["答案可能超出 `int` 范围，C++ 请用 `long long` 累加。"],
      notes: ["1、2、3 都只出现一次，和是 6。", "空数组没有元素，和是 0。", "5 出现了三次，不计入，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 4 === 0) return [r.arr(n, -1000000000, 1000000000)];
        if (i % 4 === 1) return [r.arr(n, -5, 5)];
        if (i % 4 === 2) return [r.arr(n, 0, 3)];
        return [r.arr(n, -1000, 1000)];
      },
      edges: [
        [[1, 2, 3]],
        [[]],
        [[5, 5, 5]],
        [[-2, -2, 3]],
        [[1, 1, 2, 2]]
      ],
      cpp: "long long sum_unique_nums(vector<int>& nums) {\n"
        + "    // 统计频次后，只把频次恰好为 1 的值累加进 long long\n"
        + "    map<int, int> cnt;\n"
        + "    for (int x : nums) cnt[x]++;\n"
        + "    long long sum = 0;\n"
        + "    for (int x : nums) if (cnt[x] == 1) sum += x;\n"
        + "    return sum;\n"
        + "}",
      py: "def sum_unique_nums(nums):\n"
        + "    # 统计频次，只累加出现次数恰好为 1 的值\n"
        + "    cnt = {}\n"
        + "    for x in nums:\n"
        + "        cnt[x] = cnt.get(x, 0) + 1\n"
        + "    total = 0\n"
        + "    for x in nums:\n"
        + "        if cnt[x] == 1:\n"
        + "            total += x\n"
        + "    return total",
      idea: ["哈希表统计每个值出现次数。", "再扫一遍数组，遇到出现次数为 1 的值就加进答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希频次表"
    },
    {
      id: "hc-two-sum-first-pair",
      title: "两数之和·第一组下标对",
      difficulty: "中等",
      fn: "two_sum_first_pair",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int[]",
      cases: 48,
      intro: "给定整数数组 `nums` 和目标值 `target`，从左往右扫描，找到**第一组**满足 `nums[j] + nums[i] == target` 的下标对 `(j, i)`，其中 `j < i`，且 `j` 是 `target - nums[i]` 这个值**最早出现**的位置。返回数组 `[j, i]`；如果不存在这样的下标对，返回空数组。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9", "-10^9 <= target <= 10^9"],
      points: ["边扫边把「值 -> 最早下标」存进哈希表，当前元素需要的搭档就能 O(1) 查到。"],
      notes: ["下标 1 的数 7 需要搭档 2，而 2 在下标 0，返回 [0, 1]。", "两个 3 之和正好是 6，返回 [0, 1]。", "没有任何两个数之和是 100，返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 4;
        let nums;
        if (mode === 0) nums = r.arr(n, -1000000000, 1000000000);
        else if (mode === 1) nums = r.arr(n, -10, 10);
        else nums = r.arr(n, -1000, 1000);
        let target = r.int(-1000000000, 1000000000);
        if (n >= 2 && mode !== 0) {
          /* 造一组一定存在的搭档，顺带把 target 压回安全范围 */
          const a = r.int(0, n - 1);
          const b = r.int(0, n - 1);
          nums[a] = r.int(-400000000, 400000000);
          nums[b] = r.int(-400000000, 400000000);
          target = nums[a] + nums[b];
        }
        return [nums, target];
      },
      edges: [
        [[2, 7, 11, 15], 9],
        [[3, 3], 6],
        [[1, 2, 3], 100],
        [[-1, -2, -3], -5],
        [[5], 5]
      ],
      cpp: "vector<int> two_sum_first_pair(vector<int>& nums, int target) {\n"
        + "    // 哈希表记录「值 -> 最早出现的下标」，边扫边查需要的搭档\n"
        + "    map<int, int> first;\n"
        + "    for (int i = 0; i < (int)nums.size(); i++) {\n"
        + "        int need = target - nums[i];\n"
        + "        if (first.count(need)) {\n"
        + "            vector<int> out;\n"
        + "            out.push_back(first[need]);\n"
        + "            out.push_back(i);\n"
        + "            return out;\n"
        + "        }\n"
        + "        if (first.count(nums[i]) == 0) first[nums[i]] = i;\n"
        + "    }\n"
        + "    vector<int> empty;\n"
        + "    return empty;\n"
        + "}",
      py: "def two_sum_first_pair(nums, target):\n"
        + "    # 哈希表记录每个值最早出现的下标，边扫边查搭档\n"
        + "    first = {}\n"
        + "    for i, x in enumerate(nums):\n"
        + "        need = target - x\n"
        + "        if need in first:\n"
        + "            return [first[need], i]\n"
        + "        if x not in first:\n"
        + "            first[x] = i\n"
        + "    return []",
      idea: ["用一个哈希表保存「某个值最早出现在哪个下标」。", "扫到下标 i 时，看 `target - nums[i]` 是否已在表里：在就立刻返回 `[最早下标, i]`，不在就把当前值记进去。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希一次遍历"
    },
    {
      id: "hc-all-two-sum-pairs",
      title: "两数之和·全部下标对",
      difficulty: "中等",
      fn: "all_two_sum_pairs",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定整数数组 `nums` 和目标值 `target`（`nums` 中元素**互不相同**），返回所有满足 `nums[i] + nums[j] == target` 且 `i < j` 的下标对 `[i, j]`。结果按 `i` 升序排列，`i` 相同时按 `j` 升序排列。",
      constraints: ["0 <= nums.length <= 40", "-10^9 <= nums[i] <= 10^9", "nums 中元素互不相同", "-10^9 <= target <= 10^9"],
      points: ["数组很小，双循环枚举足够；也可以用哈希表把内层循环换成查表。"],
      notes: ["只有 2 + 7 = 9 这一对，返回 [[0, 1]]。", "1+5=6、2+4=6，按 i 升序得到 [[0, 4], [1, 3]]。", "空数组里没有任何下标对，返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const set = new Set();
        const vals = [];
        let guard = 0;
        while (vals.length < n && guard < 10000) {
          guard++;
          const v = r.int(-1000000000, 1000000000);
          if (!set.has(v)) { set.add(v); vals.push(v); }
        }
        const target = r.int(-1000000000, 1000000000);
        return [vals, target];
      },
      edges: [
        [[2, 7, 11, 15], 9],
        [[1, 2, 3, 4, 5], 6],
        [[], 100],
        [[1], 2],
        [[-3, 1, 4], 1]
      ],
      cpp: "vector<vector<int>> all_two_sum_pairs(vector<int>& nums, int target) {\n"
        + "    // 元素互不相同，直接双循环枚举所有下标对\n"
        + "    vector<vector<int>> out;\n"
        + "    for (int i = 0; i < (int)nums.size(); i++) {\n"
        + "        for (int j = i + 1; j < (int)nums.size(); j++) {\n"
        + "            if (nums[i] + nums[j] == target) {\n"
        + "                vector<int> p;\n"
        + "                p.push_back(i);\n"
        + "                p.push_back(j);\n"
        + "                out.push_back(p);\n"
        + "            }\n"
        + "        }\n"
        + "    }\n"
        + "    return out;\n"
        + "}",
      py: "def all_two_sum_pairs(nums, target):\n"
        + "    # 双循环枚举所有下标对，天然按 i、j 升序\n"
        + "    out = []\n"
        + "    for i in range(len(nums)):\n"
        + "        for j in range(i + 1, len(nums)):\n"
        + "            if nums[i] + nums[j] == target:\n"
        + "                out.append([i, j])\n"
        + "    return out",
      idea: ["枚举所有 `i < j` 的组合，检查两数之和是否等于 `target`。", "按 i 从小到大、j 从小到大枚举，结果顺序自然就是题目要求的顺序。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "双循环枚举"
    },
    {
      id: "hc-count-two-sum-pairs",
      title: "两数之和·下标对计数",
      difficulty: "中等",
      fn: "count_two_sum_pairs",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "long long",
      cases: 48,
      intro: "给定整数数组 `nums` 和目标值 `target`，统计有多少组下标对 `(i, j)` 满足 `i < j` 且 `nums[i] + nums[j] == target`。注意数组里可能有重复元素。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9", "-10^9 <= target <= 10^9"],
      points: ["不要双循环（那是 O(n²)），用哈希表记录「已经扫过的值各出现几次」。"],
      notes: ["三个 1 两两配对，共 3 对。", "1 + 2 = 3，只有 1 对。", "空数组没有下标对，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 0) return [r.arr(n, -5, 5), r.int(-5, 5)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000), r.int(-1000, 1000)];
        return [r.arr(n, -1000000000, 1000000000), r.int(-1000000000, 1000000000)];
      },
      edges: [
        [[1, 1, 1], 2],
        [[1, 2, 3], 3],
        [[], 0],
        [[5], 10],
        [[-1, 0, 1], 0]
      ],
      cpp: "long long count_two_sum_pairs(vector<int>& nums, int target) {\n"
        + "    // 哈希表记录已经扫过的值出现次数，当前 x 的搭档数量就是 cnt[target - x]\n"
        + "    map<int, int> cnt;\n"
        + "    long long ans = 0;\n"
        + "    for (int x : nums) {\n"
        + "        int need = target - x;\n"
        + "        if (cnt.count(need)) ans += cnt[need];\n"
        + "        cnt[x]++;\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def count_two_sum_pairs(nums, target):\n"
        + "    # 哈希表记录已扫过的值的出现次数，当前元素的搭档个数直接查表\n"
        + "    cnt = {}\n"
        + "    ans = 0\n"
        + "    for x in nums:\n"
        + "        need = target - x\n"
        + "        ans += cnt.get(need, 0)\n"
        + "        cnt[x] = cnt.get(x, 0) + 1\n"
        + "    return ans",
      idea: ["从左往右扫，哈希表里存「已经出现过的值各有多少个」。", "扫到 x 时，能和它配对的个数就是表里 `target - x` 的个数，累加后把 x 也放进表里。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希一次遍历"
    },
    {
      id: "hc-group-anagrams",
      title: "字母异位词分组",
      difficulty: "中等",
      fn: "group_anagrams",
      params: [["strs", "string[]"]],
      ret: "string[][]",
      cases: 40,
      intro: "给定若干**互不相同**的小写字符串 `strs`，把所有互为**字母异位词**（字母种类与数量完全相同）的字符串分到同一组。返回二维字符串数组：每组内部按字典序升序排列，组与组之间按每组第一个字符串的字典序升序排列。",
      constraints: ["1 <= strs.length <= 60", "1 <= strs[i].length <= 10", "strs[i] 只含小写字母", "strs 中的字符串互不相同"],
      points: ["哈希表的键可以用「字符频次展开成的字符串」，例如 eat 的键是 aet。"],
      notes: ["ate/eat/tea 互为字母异位词成一组，bat 单独一组，nat/tan 一组；组间按首词 ate < bat < nat 排列。", "只有一个字符串，自己就是一组。", "ab 与 ba 一组，abc 自己一组。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const alpha = i % 2 === 0 ? "ab" : "abcde";
        const seen = new Set();
        const out = [];
        let guard = 0;
        while (out.length < n && guard < 5000) {
          guard++;
          let w;
          if (out.length > 0 && r.next() < 0.5) {
            /* 把已有的某个单词打乱，制造出字母异位词组 */
            const base = out[r.int(0, out.length - 1)];
            w = r.shuffle(Array.from(base)).join("");
          } else {
            w = r.str(r.int(1, 10), alpha);
          }
          if (!seen.has(w)) { seen.add(w); out.push(w); }
        }
        return [out];
      },
      edges: [
        [["eat", "tea", "tan", "ate", "nat", "bat"]],
        [["a"]],
        [["ab", "ba", "abc"]],
        [["abc", "cba", "bca", "xyz", "zyx"]],
        [["a", "b", "c"]]
      ],
      cpp: "vector<vector<string>> group_anagrams(vector<string>& strs) {\n"
        + "    // 先把单词按字典序排好（用手写选择排序，n <= 60），组内与组间顺序就自然有序\n"
        + "    const string A = \"abcdefghijklmnopqrstuvwxyz\";\n"
        + "    vector<string> words = strs;\n"
        + "    for (int i = 0; i < (int)words.size(); i++) {\n"
        + "        int m = i;\n"
        + "        for (int j = i + 1; j < (int)words.size(); j++) if (words[j] < words[m]) m = j;\n"
        + "        string tmp = words[i];\n"
        + "        words[i] = words[m];\n"
        + "        words[m] = tmp;\n"
        + "    }\n"
        + "    // 用「字符频次展开成的字符串」当哈希键，把同组单词映射到同一个组号\n"
        + "    map<string, int> idx;\n"
        + "    vector<vector<string>> groups;\n"
        + "    for (auto& s : words) {\n"
        + "        map<char, int> cnt;\n"
        + "        for (char ch : s) cnt[ch]++;\n"
        + "        string key = \"\";\n"
        + "        for (int k = 0; k < 26; k++) {\n"
        + "            char ch = A[k];\n"
        + "            int c = cnt[ch];\n"
        + "            for (int t = 0; t < c; t++) key.push_back(ch);\n"
        + "        }\n"
        + "        if (idx.count(key) == 0) {\n"
        + "            idx[key] = (int)groups.size();\n"
        + "            vector<string> empty;\n"
        + "            groups.push_back(empty);\n"
        + "        }\n"
        + "        int gi = idx[key];\n"
        + "        groups[gi].push_back(s);\n"
        + "    }\n"
        + "    return groups;\n"
        + "}",
      py: "def group_anagrams(strs):\n"
        + "    # 把每个单词的字符排序后当哈希键；排序输入保证组内与组间都有序\n"
        + "    groups = {}\n"
        + "    for s in sorted(strs):\n"
        + "        key = ''.join(sorted(s))\n"
        + "        if key not in groups:\n"
        + "            groups[key] = []\n"
        + "        groups[key].append(s)\n"
        + "    out = []\n"
        + "    for key in groups:\n"
        + "        out.append(groups[key])\n"
        + "    return out",
      idea: ["互为字母异位词的两个字符串，把字符排序后一定完全相同，所以可以把「排序后的串」当哈希键。", "先把输入按字典序排序，再依次放进键对应的组里；组的创建顺序就是组内最小单词的出现顺序，因此组间、组内都自动有序。"],
      time: "O(n^2 + n * L)",
      space: "O(n * L)",
      methodName: "排序键哈希分组"
    },
    {
      id: "hc-anagram-pair-count",
      title: "字母异位词对数统计",
      difficulty: "中等",
      fn: "anagram_pair_count",
      params: [["strs", "string[]"]],
      ret: "long long",
      cases: 40,
      intro: "给定字符串数组 `strs`，统计有多少组下标对 `(i, j)` 满足 `i < j` 且 `strs[i]` 与 `strs[j]` 互为字母异位词（字母种类与数量完全相同）。所有字符串都只含小写字母。",
      constraints: ["1 <= strs.length <= 200", "1 <= strs[i].length <= 8", "strs[i] 只含小写字母"],
      points: ["用「字符排序后的串」当哈希键，同键的字符串两两都是字母异位词。"],
      notes: ["abc、bca、cab 互为字母异位词，两两配对共 3 对。", "两个 a 是互为字母异位词的一对。", "ab 与 ba 是一对，abc 单独，所以共 1 对。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const alpha = ["ab", "abc", "abcd"][i % 3];
        const out = [];
        for (let k = 0; k < n; k++) out.push(r.str(r.int(1, 8), alpha));
        return [out];
      },
      edges: [
        [["abc", "bca", "cab"]],
        [["a", "a"]],
        [["ab", "ba", "abc"]],
        [["abc", "def"]],
        [["ab", "ab", "ab", "ba"]]
      ],
      cpp: "long long anagram_pair_count(vector<string>& strs) {\n"
        + "    // 用排序后的字符当哈希键，同键的单词按已出现次数累加配对数\n"
        + "    const string A = \"abcdefghijklmnopqrstuvwxyz\";\n"
        + "    map<string, int> cnt;\n"
        + "    long long ans = 0;\n"
        + "    for (auto& s : strs) {\n"
        + "        map<char, int> c;\n"
        + "        for (char ch : s) c[ch]++;\n"
        + "        string key = \"\";\n"
        + "        for (int k = 0; k < 26; k++) {\n"
        + "            char ch = A[k];\n"
        + "            int n = c[ch];\n"
        + "            for (int t = 0; t < n; t++) key.push_back(ch);\n"
        + "        }\n"
        + "        ans += cnt[key];\n"
        + "        cnt[key]++;\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def anagram_pair_count(strs):\n"
        + "    # 字母异位词排序后完全相同，用排序串当哈希键；同键已有几个就新增几对\n"
        + "    cnt = {}\n"
        + "    ans = 0\n"
        + "    for s in strs:\n"
        + "        key = ''.join(sorted(s))\n"
        + "        ans += cnt.get(key, 0)\n"
        + "        cnt[key] = cnt.get(key, 0) + 1\n"
        + "    return ans",
      idea: ["两个字符串互为字母异位词，当且仅当它们字符排序后相同。", "用一个哈希表记录每个键（排序串）已经出现过几次；当前单词能和之前所有同键单词配对，累加后计数加一。"],
      time: "O(n * L log L)",
      space: "O(n * L)",
      methodName: "排序键 + 计数"
    },
    {
      id: "hc-is-anagram",
      title: "判断两个字符串是否互为字母异位词",
      difficulty: "简单",
      fn: "is_anagram",
      params: [["s", "string"], ["t", "string"]],
      ret: "bool",
      cases: 48,
      intro: "给定两个只含小写字母的字符串 `s` 和 `t`，判断它们是否互为**字母异位词**（每种字母出现的次数都完全相同）。空串与非空串当然不互为字母异位词，两个空串视为互为字母异位词。",
      constraints: ["0 <= s.length <= 200", "0 <= t.length <= 200", "s、t 只含小写字母"],
      notes: ["anagram 与 nagaram 的字母完全相同，返回 true。", "rat 与 car 的字母组成不同，返回 false。", "两个空串没有任何字母，视为互为字母异位词，返回 true。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 4;
        if (mode === 0) {
          const s = r.str(n, "abcde");
          return [s, r.shuffle(Array.from(s)).join("")];
        }
        if (mode === 1) return [r.str(n, "abc"), r.str(n, "abc")];
        if (mode === 2) return [r.str(n, "abcdefghij"), r.str(n, "abc")];
        return [r.str(n, "a"), r.str(r.int(0, 200), "a")];
      },
      edges: [
        ["anagram", "nagaram"],
        ["rat", "car"],
        ["", ""],
        ["ab", "a"],
        ["aab", "abb"],
        ["a", "a"]
      ],
      cpp: "bool is_anagram(string& s, string& t) {\n"
        + "    // 长度不同一定不是；否则用哈希表记 s 的频次，再让 t 逐个抵消\n"
        + "    if (s.size() != t.size()) return false;\n"
        + "    map<char, int> diff;\n"
        + "    for (char ch : s) diff[ch]++;\n"
        + "    for (char ch : t) diff[ch]--;\n"
        + "    for (char ch : s) if (diff[ch] != 0) return false;\n"
        + "    return true;\n"
        + "}",
      py: "def is_anagram(s, t):\n"
        + "    # 长度必须相同；统计 s 的频次，再让 t 逐字符抵消，最后检查是否全为 0\n"
        + "    if len(s) != len(t):\n"
        + "        return False\n"
        + "    diff = {}\n"
        + "    for ch in s:\n"
        + "        diff[ch] = diff.get(ch, 0) + 1\n"
        + "    for ch in t:\n"
        + "        diff[ch] = diff.get(ch, 0) - 1\n"
        + "    for ch in s:\n"
        + "        if diff[ch] != 0:\n"
        + "            return False\n"
        + "    return True",
      idea: ["长度不同直接判否。", "用哈希表记下 s 中每个字母的个数，再遍历 t 逐个减掉；如果所有字母的差值都归零，就是字母异位词。"],
      time: "O(n)",
      space: "O(|Σ|)",
      methodName: "频次抵消"
    },
    {
      id: "hc-min-anagram-replace",
      title: "构成字母异位词的最少替换次数",
      difficulty: "中等",
      fn: "min_anagram_replace",
      params: [["s", "string"], ["t", "string"]],
      ret: "int",
      cases: 48,
      intro: "给定两个**长度相同**的小写字符串 `s` 和 `t`。每次操作可以把 `s` 里的一个字符换成任意小写字母。求让 `s` 与 `t` 互为字母异位词（每种字母数量都相同）所需的最少替换次数。",
      constraints: ["0 <= s.length <= 200", "t.length == s.length", "s、t 只含小写字母"],
      points: ["只需看 `s` 比 `t` 多出来的那些字母，多出来的总个数就是答案。"],
      notes: ["s 比 t 多一个 b、少一个 a，替换 1 次即可让两者字母数相同。", "两个字符串本来就相同，不用替换。", "长度都是 1 且字母不同，替换 1 次就互换了。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 3;
        const s = r.str(n, "abc");
        if (mode === 0) return [s, r.shuffle(Array.from(s)).join("")];
        if (mode === 1) return [s, r.str(n, "abc")];
        return [r.str(n, "ab"), r.str(n, "ab")];
      },
      edges: [
        ["bab", "aba"],
        ["abc", "abc"],
        ["a", "b"],
        ["ab", "cd"],
        ["abb", "aab"]
      ],
      cpp: "int min_anagram_replace(string& s, string& t) {\n"
        + "    // c[ch] 记录 s 比 t 多出来的个数；正差量的总和就是最少替换次数\n"
        + "    map<char, int> c;\n"
        + "    for (char ch : s) c[ch]++;\n"
        + "    for (char ch : t) c[ch]--;\n"
        + "    int ans = 0;\n"
        + "    for (char ch : s) {\n"
        + "        if (c[ch] > 0) { ans += c[ch]; c[ch] = 0; }\n"
        + "    }\n"
        + "    return ans;\n"
        + "}",
      py: "def min_anagram_replace(s, t):\n"
        + "    # c 记录 s 相对 t 每个字母多出来的个数，正差量之和就是答案\n"
        + "    c = {}\n"
        + "    for ch in s:\n"
        + "        c[ch] = c.get(ch, 0) + 1\n"
        + "    for ch in t:\n"
        + "        c[ch] = c.get(ch, 0) - 1\n"
        + "    ans = 0\n"
        + "    for ch in s:\n"
        + "        if c[ch] > 0:\n"
        + "            ans += c[ch]\n"
        + "            c[ch] = 0\n"
        + "    return ans",
      idea: ["用哈希表做差：统计 `s` 的字母频次再减去 `t` 的字母频次。", "差值为正说明这个字符在 `s` 里多出来了，多出来的每个字符都需要替换一次，所以把所有正差量相加即为答案。"],
      time: "O(n)",
      space: "O(|Σ|)",
      methodName: "频次差"
    },
    {
      id: "hc-anagram-start-indices",
      title: "找出所有字母异位词的起点",
      difficulty: "中等",
      fn: "anagram_start_indices",
      params: [["s", "string"], ["p", "string"]],
      ret: "int[]",
      cases: 40,
      intro: "给定字符串 `s` 和模式串 `p`（都只含小写字母），找出 `s` 中所有满足下面条件的起始下标：从该下标开始、长度为 `p.length` 的子串是 `p` 的**字母异位词**。返回这些下标，按升序排列；如果 `p` 比 `s` 长，返回空数组。",
      constraints: ["0 <= s.length <= 200", "1 <= p.length <= 200", "s、p 只含小写字母"],
      points: ["用固定长度滑动窗口：进来一个字符、出去一个字符，同时维护两个频次表。"],
      notes: ["下标 0 处的 cba、下标 6 处的 bac 都是 abc 的字母异位词。", "每个长度为 2 的窗口都是 ab 的排列，所以答案是 [0, 1, 2]。", "p 比 s 长，找不到任何起点。"],
      gen: function (r, i) {
        const ns = r.int(0, 200);
        const alpha = i % 2 === 0 ? "ab" : "abc";
        const s = r.str(ns, alpha);
        const m = r.int(1, ns === 0 ? 3 : Math.min(8, ns + 2));
        const p = r.str(m, alpha);
        return [s, p];
      },
      edges: [
        ["cbaebabacd", "abc"],
        ["abab", "ab"],
        ["a", "b"],
        ["", "a"],
        ["aaaa", "aa"]
      ],
      cpp: "vector<int> anagram_start_indices(string& s, string& p) {\n"
        + "    // 固定长度滑动窗口 + 两个频次表，每滑一步比较 26 个字母的计数\n"
        + "    vector<int> out;\n"
        + "    int n = (int)s.size(), m = (int)p.size();\n"
        + "    if (m == 0 || m > n) return out;\n"
        + "    const string A = \"abcdefghijklmnopqrstuvwxyz\";\n"
        + "    map<char, int> need, win;\n"
        + "    for (char ch : p) need[ch]++;\n"
        + "    for (int i = 0; i < n; i++) {\n"
        + "        win[s[i]]++;\n"
        + "        if (i >= m) win[s[i - m]]--;\n"
        + "        if (i >= m - 1) {\n"
        + "            bool ok = true;\n"
        + "            for (int k = 0; k < 26; k++) {\n"
        + "                char ch = A[k];\n"
        + "                if (win[ch] != need[ch]) { ok = false; break; }\n"
        + "            }\n"
        + "            if (ok) out.push_back(i - m + 1);\n"
        + "        }\n"
        + "    }\n"
        + "    return out;\n"
        + "}",
      py: "def anagram_start_indices(s, p):\n"
        + "    # 固定长度滑动窗口，用两个字典维护窗口内与模式串的字符频次\n"
        + "    out = []\n"
        + "    n, m = len(s), len(p)\n"
        + "    if m == 0 or m > n:\n"
        + "        return out\n"
        + "    need = {}\n"
        + "    for ch in p:\n"
        + "        need[ch] = need.get(ch, 0) + 1\n"
        + "    win = {}\n"
        + "    for i in range(n):\n"
        + "        win[s[i]] = win.get(s[i], 0) + 1\n"
        + "        if i >= m:\n"
        + "            win[s[i - m]] = win.get(s[i - m], 0) - 1\n"
        + "        if i >= m - 1:\n"
        + "            ok = True\n"
        + "            for ch in need:\n"
        + "                if win.get(ch, 0) != need[ch]:\n"
        + "                    ok = False\n"
        + "                    break\n"
        + "            if ok:\n"
        + "                out.append(i - m + 1)\n"
        + "    return out",
      idea: ["先统计模式串 `p` 的字符频次。", "在 `s` 上维护一个长度恰为 `p.length` 的滑动窗口，每次右移时加入新字符、移除最左字符，然后比较两个频次表是否完全一致。"],
      time: "O(n * 26)",
      space: "O(|Σ|)",
      methodName: "滑动窗口 + 频次表"
    },
    {
      id: "hc-longest-consecutive-len",
      title: "最长连续序列长度",
      difficulty: "中等",
      fn: "longest_consecutive_len",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 48,
      intro: "给定一个整数数组 `nums`，求其中**数值连续**的最长子序列长度。连续指 `x, x+1, x+2, ...` 这样依次递增 1 的序列；相同数值只算一个。例如 `[100, 4, 200, 1, 3, 2]` 的最长连续序列是 `1, 2, 3, 4`，长度是 4。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      points: ["只从「没有前驱 x-1」的数开始向后数，每个数最多被访问两次，整体 O(n)。"],
      notes: ["1, 2, 3, 4 是其中最长的一段连续整数，长度 4。", "空数组没有连续序列，长度是 0。", "1 到 5 全部连续，长度 5。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, -1000000000, 1000000000)];
        if (mode === 1) return [r.arr(n, -5, 5)];
        if (mode === 2) {
          const start = r.int(-50, 50);
          const v = [];
          for (let k = 0; k < n; k++) v.push(start + k);
          return [r.shuffle(v)];
        }
        return [r.arr(n, 1, 20)];
      },
      edges: [
        [[100, 4, 200, 1, 3, 2]],
        [[]],
        [[1, 2, 3, 4, 5]],
        [[1, 1, 2, 2]],
        [[-1, 0, 1]]
      ],
      cpp: "int longest_consecutive_len(vector<int>& nums) {\n"
        + "    // 把所有数放进哈希集合；只从「没有前驱 x-1」的数开始向后数\n"
        + "    map<int, int> st;\n"
        + "    for (int x : nums) st[x] = 1;\n"
        + "    int best = 0;\n"
        + "    for (int x : nums) {\n"
        + "        if (st.count(x - 1) == 0) {\n"
        + "            int len = 1;\n"
        + "            while (st.count(x + len)) len++;\n"
        + "            if (len > best) best = len;\n"
        + "        }\n"
        + "    }\n"
        + "    return best;\n"
        + "}",
      py: "def longest_consecutive_len(nums):\n"
        + "    # 集合去重；只从序列起点（x-1 不在集合里）开始向后延伸计数\n"
        + "    st = set(nums)\n"
        + "    best = 0\n"
        + "    for x in nums:\n"
        + "        if x - 1 not in st:\n"
        + "            length = 1\n"
        + "            while x + length in st:\n"
        + "                length += 1\n"
        + "            if length > best:\n"
        + "                best = length\n"
        + "    return best",
      idea: ["把所有数字放进哈希集合，判重和查找都是 O(1)。", "对每个数 x，只有当 x-1 不在集合里时，x 才是一段连续序列的起点；从它开始不断检查 x+1、x+2…… 记下最长的一段。这样每个数只会被扩展一次，总复杂度 O(n)。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希集合 + 只从起点扩展"
    },
    {
      id: "hc-longest-consecutive-seq",
      title: "最长连续序列本身",
      difficulty: "中等",
      fn: "longest_consecutive_seq",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 40,
      intro: "给定一个整数数组 `nums`，返回其中**最长连续整数序列**本身（按升序排列成数组，例如 `[1, 2, 3, 4]`）。如果有多条长度相同的最长序列，返回**起点最小**的那一条；空数组返回空数组。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1, 2, 3, 4 是唯一最长的连续序列，按升序返回。", "空数组没有任何连续序列，返回空数组。", "只有一个数 5，最长序列就是 [5]。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, -1000000000, 1000000000)];
        if (mode === 1) return [r.arr(n, -5, 5)];
        if (mode === 2) {
          const start = r.int(-50, 50);
          const v = [];
          for (let k = 0; k < n; k++) v.push(start + k);
          return [r.shuffle(v)];
        }
        return [r.arr(n, 1, 20)];
      },
      edges: [
        [[100, 4, 200, 1, 3, 2]],
        [[]],
        [[5]],
        [[3, 3, 2, 2, 1]],
        [[-2, -1, 0, 10]]
      ],
      cpp: "vector<int> longest_consecutive_seq(vector<int>& nums) {\n"
        + "    // 哈希集合去重；从每个序列起点向后扩展，长度相同时取起点更小的\n"
        + "    map<int, int> st;\n"
        + "    for (int x : nums) st[x] = 1;\n"
        + "    int bestStart = 0, bestLen = 0;\n"
        + "    for (int x : nums) {\n"
        + "        if (st.count(x - 1) == 0) {\n"
        + "            int len = 1;\n"
        + "            while (st.count(x + len)) len++;\n"
        + "            if (len > bestLen || (len == bestLen && x < bestStart)) {\n"
        + "                bestLen = len;\n"
        + "                bestStart = x;\n"
        + "            }\n"
        + "        }\n"
        + "    }\n"
        + "    vector<int> out;\n"
        + "    for (int k = 0; k < bestLen; k++) out.push_back(bestStart + k);\n"
        + "    return out;\n"
        + "}",
      py: "def longest_consecutive_seq(nums):\n"
        + "    # 集合去重；从每个序列起点向后扩展，长度相同时保留起点更小的那条\n"
        + "    st = set(nums)\n"
        + "    best_start = 0\n"
        + "    best_len = 0\n"
        + "    for x in nums:\n"
        + "        if x - 1 not in st:\n"
        + "            length = 1\n"
        + "            while x + length in st:\n"
        + "                length += 1\n"
        + "            if length > best_len or (length == best_len and x < best_start):\n"
        + "                best_len = length\n"
        + "                best_start = x\n"
        + "    out = []\n"
        + "    for k in range(best_len):\n"
        + "        out.append(best_start + k)\n"
        + "    return out",
      idea: ["先把数组放进哈希集合，并把答案记成「起点 + 长度」。", "同样只从 x-1 不存在的起点向后扩展；当长度更大，或者长度相等且起点更小时更新答案，最后按起点把整段连续整数生成出来。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希集合 + 记录起点"
    },
    {
      id: "hc-has-duplicate",
      title: "是否存在重复元素",
      difficulty: "简单",
      fn: "has_duplicate",
      params: [["nums", "int[]"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个整数数组 `nums`，判断是否存在至少两个相同的元素：存在返回 `true`，全部互不相同返回 `false`。空数组和只有一个元素的数组返回 `false`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["数字 1 出现了两次，返回 true。", "1、2、3、4 互不相同，返回 false。", "空数组没有元素，返回 false。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 0) return [r.arr(n, -3, 3)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, 0, 5)];
      },
      edges: [
        [[1, 2, 3, 1]],
        [[1, 2, 3, 4]],
        [[]],
        [[7, 7]],
        [[-1, 1, 0]]
      ],
      cpp: "bool has_duplicate(vector<int>& nums) {\n"
        + "    // 哈希集合边扫边查：遇到已经出现过的数就说明有重复\n"
        + "    map<int, int> seen;\n"
        + "    for (int x : nums) {\n"
        + "        if (seen.count(x)) return true;\n"
        + "        seen[x] = 1;\n"
        + "    }\n"
        + "    return false;\n"
        + "}",
      py: "def has_duplicate(nums):\n"
        + "    # 集合边扫边查，遇到重复元素立刻返回 True\n"
        + "    seen = set()\n"
        + "    for x in nums:\n"
        + "        if x in seen:\n"
        + "            return True\n"
        + "        seen.add(x)\n"
        + "    return False",
      idea: ["从左往右扫，用一个哈希集合记录出现过的数。", "如果当前数已经在集合里，说明存在重复，直接返回 `true`；扫完都没撞上则返回 `false`。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希集合"
    },
    {
      id: "hc-first-duplicate-num",
      title: "第一个重复出现的数",
      difficulty: "简单",
      fn: "first_duplicate_num",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 48,
      intro: "从左往右扫描整数数组 `nums`，返回**第一个**在它之前已经出现过的元素的值；如果数组中没有重复元素，返回 `-1`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["第二个 2 在下标 3 再次出现，它是最早撞车的数。", "1、2、3 互不相同，返回 -1。", "5 紧接着又出现了一次，返回 5。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 0) return [r.arr(n, -3, 3)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, 1, 4)];
      },
      edges: [
        [[2, 1, 3, 2, 1]],
        [[1, 2, 3]],
        [[5, 5]],
        [[0, 0, 1]],
        [[-3, -3]]
      ],
      cpp: "int first_duplicate_num(vector<int>& nums) {\n"
        + "    // 哈希集合记录出现过的数，第一个「再次出现」的数就是答案\n"
        + "    map<int, int> seen;\n"
        + "    for (int x : nums) {\n"
        + "        if (seen.count(x)) return x;\n"
        + "        seen[x] = 1;\n"
        + "    }\n"
        + "    return -1;\n"
        + "}",
      py: "def first_duplicate_num(nums):\n"
        + "    # 集合记录出现过的数，第一个重复出现的数就是答案\n"
        + "    seen = set()\n"
        + "    for x in nums:\n"
        + "        if x in seen:\n"
        + "            return x\n"
        + "        seen.add(x)\n"
        + "    return -1",
      idea: ["边扫边把数字放进哈希集合。", "一旦遇到已经在集合里的数字，它就是第一个重复出现的数，立即返回；扫完没有重复就返回 -1。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希集合"
    },
    {
      id: "hc-find-all-duplicates",
      title: "所有重复出现的值",
      difficulty: "简单",
      fn: "find_all_duplicates",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 40,
      intro: "给定一个整数数组 `nums`，返回其中所有**出现次数不少于两次**的不同值，按升序排列。如果没有任何值重复出现，返回空数组。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["2 和 3 都出现了两次，按升序返回 [2, 3]。", "1、2、3 各出现一次，返回空数组。", "1 和 2 都重复出现，按升序返回 [1, 2]。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 0) return [r.arr(n, -5, 5)];
        if (i % 3 === 1) return [r.arr(n, 1, 3)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[4, 3, 2, 7, 8, 2, 3, 1]],
        [[1, 2, 3]],
        [[1, 1, 2, 2, 3]],
        [[5, 5, 5]],
        [[]]
      ],
      cpp: "vector<int> find_all_duplicates(vector<int>& nums) {\n"
        + "    // 统计频次，收集次数 >= 2 的不同值；同一个值只收一次，最后排序\n"
        + "    map<int, int> cnt;\n"
        + "    for (int x : nums) cnt[x]++;\n"
        + "    vector<int> out;\n"
        + "    for (int x : nums) {\n"
        + "        if (cnt[x] >= 2) {\n"
        + "            out.push_back(x);\n"
        + "            cnt[x] = 0;\n"
        + "        }\n"
        + "    }\n"
        + "    sort(out.begin(), out.end());\n"
        + "    return out;\n"
        + "}",
      py: "def find_all_duplicates(nums):\n"
        + "    # 统计频次，把次数 >= 2 的不同值收集起来再排序\n"
        + "    cnt = {}\n"
        + "    for x in nums:\n"
        + "        cnt[x] = cnt.get(x, 0) + 1\n"
        + "    out = []\n"
        + "    for x in nums:\n"
        + "        if cnt[x] >= 2:\n"
        + "            out.append(x)\n"
        + "            cnt[x] = 0\n"
        + "    return sorted(out)",
      idea: ["用哈希表统计每个值的出现次数。", "再按原数组扫一遍，把次数 ≥ 2 的值收集起来（收集后把计数清零防止重复），最后排序输出。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "频次表 + 排序"
    },
    {
      id: "hc-first-repeat-char",
      title: "第一个重复出现的字符",
      difficulty: "简单",
      fn: "first_repeat_char",
      params: [["s", "string"]],
      ret: "string",
      cases: 48,
      intro: "给定一个只含小写字母的字符串 `s`，返回从左往右**第一个重复出现**的字符（用长度为 1 的字符串表示）；如果没有任何字符重复出现，返回空字符串 `\"\"`。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      notes: ["前三个字符 a、b、c 都不重复，第二个 c 是第一个再次出现的字符。", "三个字符互不相同，返回空字符串。", "第二个 a 紧跟着出现，它是第一个重复的字符。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 4 === 0) return [r.str(n, "abc")];
        if (i % 4 === 1) return [r.str(n, "ab")];
        if (i % 4 === 2) return [r.str(n, "abcdefghijklmnopqrstuvwxy")];
        return [r.str(n, "a")];
      },
      edges: [
        ["abccba"],
        ["abc"],
        ["aab"],
        [""],
        ["abcdb"]
      ],
      cpp: "string first_repeat_char(string& s) {\n"
        + "    // 哈希集合记录见过的字符，第一个再次出现的字符就是答案\n"
        + "    map<char, int> seen;\n"
        + "    for (char ch : s) {\n"
        + "        if (seen.count(ch)) {\n"
        + "            string out = \"\";\n"
        + "            out.push_back(ch);\n"
        + "            return out;\n"
        + "        }\n"
        + "        seen[ch] = 1;\n"
        + "    }\n"
        + "    string empty = \"\";\n"
        + "    return empty;\n"
        + "}",
      py: "def first_repeat_char(s):\n"
        + "    # 集合记录见过的字符，第一个再次出现的字符就是答案\n"
        + "    seen = set()\n"
        + "    for ch in s:\n"
        + "        if ch in seen:\n"
        + "            return ch\n"
        + "        seen.add(ch)\n"
        + "    return \"\"",
      idea: ["边扫边把字符放进哈希集合。", "遇到已在集合里的字符就立刻返回它；扫完没有重复字符则返回空串。"],
      time: "O(n)",
      space: "O(|Σ|)",
      methodName: "哈希集合"
    },
    {
      id: "hc-first-unique-char-index",
      title: "第一个不重复字符的下标",
      difficulty: "简单",
      fn: "first_unique_char_index",
      params: [["s", "string"]],
      ret: "int",
      cases: 48,
      intro: "给定一个只含小写字母的字符串 `s`，返回其中**第一个只出现一次**的字符的下标（下标从 0 开始）；如果不存在这样的字符，返回 `-1`。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      notes: ["l 只出现一次且在最前面，返回下标 0。", "a 和 b 都出现了两次，没有只出现一次的字符，返回 -1。", "v 只出现一次，下标是 2。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 4 === 0) return [r.str(n, "abc")];
        if (i % 4 === 1) return [r.str(n, "ab")];
        if (i % 4 === 2) return [r.str(n, "abcdefghijklmnopqrstuvwxy")];
        return [r.str(n, "a")];
      },
      edges: [
        ["leetcode"],
        ["aabb"],
        ["loveleetcode"],
        [""],
        ["a"]
      ],
      cpp: "int first_unique_char_index(string& s) {\n"
        + "    // 先统计每个字符的出现次数，再按原顺序找第一个次数为 1 的位置\n"
        + "    map<char, int> cnt;\n"
        + "    for (char ch : s) cnt[ch]++;\n"
        + "    for (int i = 0; i < (int)s.size(); i++) if (cnt[s[i]] == 1) return i;\n"
        + "    return -1;\n"
        + "}",
      py: "def first_unique_char_index(s):\n"
        + "    # 先统计每个字符出现次数，再按原顺序找第一个次数为 1 的位置\n"
        + "    cnt = {}\n"
        + "    for ch in s:\n"
        + "        cnt[ch] = cnt.get(ch, 0) + 1\n"
        + "    for i, ch in enumerate(s):\n"
        + "        if cnt[ch] == 1:\n"
        + "            return i\n"
        + "    return -1",
      idea: ["第一遍用哈希表统计每个字符出现了几次。", "第二遍按下标顺序检查，第一个频次为 1 的字符的下标就是答案；都不满足则返回 -1。"],
      time: "O(n)",
      space: "O(|Σ|)",
      methodName: "两遍哈希"
    },
    {
      id: "hc-char-order-by-freq",
      title: "按频次降序排列字符",
      difficulty: "中等",
      fn: "char_order_by_freq",
      params: [["s", "string"]],
      ret: "string",
      cases: 48,
      intro: "给定一个只含小写字母的字符串 `s`，把其中**出现过的字符**按出现次数从多到少排列成一个新字符串，每个字符只输出一次；出现次数相同时按字母序升序排列。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      notes: ["e 出现两次排最前，r 与 t 各一次且 r < t，所以是 ert。", "a 和 c 都出现三次，并列时按字母序排列，得到 ac。", "空字符串没有字符，返回空字符串。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 0) return [r.str(n, "abc")];
        if (i % 3 === 1) return [r.str(n, "ab")];
        return [r.str(n, "abcdef")];
      },
      edges: [
        ["tree"],
        ["cccaaa"],
        ["a"],
        [""],
        ["bbaa"]
      ],
      cpp: "string char_order_by_freq(string& s) {\n"
        + "    // 统计频次后按「次数从多到少、同次数按字母升序」输出，每个字符只输出一次\n"
        + "    const string A = \"abcdefghijklmnopqrstuvwxyz\";\n"
        + "    map<char, int> cnt;\n"
        + "    int most = 0;\n"
        + "    for (char ch : s) {\n"
        + "        cnt[ch]++;\n"
        + "        if (cnt[ch] > most) most = cnt[ch];\n"
        + "    }\n"
        + "    string out = \"\";\n"
        + "    for (int f = most; f >= 1; f--) {\n"
        + "        for (int k = 0; k < 26; k++) {\n"
        + "            char ch = A[k];\n"
        + "            if (cnt[ch] == f) out.push_back(ch);\n"
        + "        }\n"
        + "    }\n"
        + "    return out;\n"
        + "}",
      py: "def char_order_by_freq(s):\n"
        + "    # 统计频次后按 (-次数, 字母) 排序，每个字符只输出一次\n"
        + "    cnt = {}\n"
        + "    for ch in s:\n"
        + "        cnt[ch] = cnt.get(ch, 0) + 1\n"
        + "    keys = sorted(cnt.keys(), key=lambda ch: (-cnt[ch], ch))\n"
        + "    return ''.join(keys)",
      idea: ["先用哈希表统计每个字符出现了多少次。", "按次数从高到低输出；次数相同的字符按字母序排列。C++ 用桶式遍历即可，Python 可以用排序键 `(-次数, 字母)`。"],
      time: "O(n + |Σ| * maxFreq)",
      space: "O(|Σ|)",
      methodName: "频次桶"
    },
    {
      id: "hc-most-frequent-char",
      title: "出现次数最多的字母",
      difficulty: "简单",
      fn: "most_frequent_char",
      params: [["s", "string"]],
      ret: "string",
      cases: 48,
      intro: "给定一个**非空**的、只含小写字母的字符串 `s`，返回其中出现次数最多的字母（用长度为 1 的字符串表示）。如果有多个字母并列最多，返回字母序最小的那个。",
      constraints: ["1 <= s.length <= 200", "s 只含小写字母"],
      notes: ["b 出现三次最多，返回 b。", "a、b、c 都出现两次，并列时取字母序最小的 a。", "只有 z，返回 z。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 3 === 0) return [r.str(n, "abc")];
        if (i % 3 === 1) return [r.str(n, "ab")];
        return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["aabbbcc"],
        ["abcabc"],
        ["zzz"],
        ["ba"],
        ["a"]
      ],
      cpp: "string most_frequent_char(string& s) {\n"
        + "    // 统计频次；按字母升序遍历，严格更大才替换，于是并列时保留字母序最小的\n"
        + "    const string A = \"abcdefghijklmnopqrstuvwxyz\";\n"
        + "    map<char, int> cnt;\n"
        + "    for (char ch : s) cnt[ch]++;\n"
        + "    char best = A[0];\n"
        + "    for (int k = 0; k < 26; k++) {\n"
        + "        char ch = A[k];\n"
        + "        if (cnt[ch] > cnt[best]) best = ch;\n"
        + "    }\n"
        + "    string out = \"\";\n"
        + "    out.push_back(best);\n"
        + "    return out;\n"
        + "}",
      py: "def most_frequent_char(s):\n"
        + "    # 统计频次后按 (-次数, 字母) 排序，取第一个\n"
        + "    cnt = {}\n"
        + "    for ch in s:\n"
        + "        cnt[ch] = cnt.get(ch, 0) + 1\n"
        + "    keys = sorted(cnt.keys(), key=lambda ch: (-cnt[ch], ch))\n"
        + "    return keys[0]",
      idea: ["哈希表统计每个字母出现次数。", "按字母序从小到大检查，只在次数**严格更大**时更新答案，这样并列时自然保留字母序最小的那个。"],
      time: "O(n + |Σ|)",
      space: "O(|Σ|)",
      methodName: "频次表"
    },
    {
      id: "hc-majority-element-hash",
      title: "出现次数过半的元素",
      difficulty: "简单",
      fn: "majority_element_hash",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个长度至少为 1 的整数数组 `nums`，返回其中出现次数**严格大于** `nums.length / 2` 的元素。题目保证这样的元素一定存在且唯一。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      points: ["用哈希表统计频次，边统计边记录目前出现次数最多的值即可，不需要排序。"],
      notes: ["3 出现两次，超过 3/2，返回 3。", "2 出现 4 次，超过 7 的一半，返回 2。", "只有一个元素 1，返回 1。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const maj = r.int(-1000000000, 1000000000);
        const cnt = r.int(Math.floor(n / 2) + 1, n);
        const v = [];
        for (let k = 0; k < cnt; k++) v.push(maj);
        while (v.length < n) v.push(r.int(-1000000000, 1000000000));
        return [r.shuffle(v)];
      },
      edges: [
        [[3, 2, 3]],
        [[2, 2, 1, 1, 1, 2, 2]],
        [[1]],
        [[-1, -1, 2]],
        [[5, 5, 5, 1]]
      ],
      cpp: "int majority_element_hash(vector<int>& nums) {\n"
        + "    // 哈希表统计频次，边统计边维护出现次数最多的值\n"
        + "    map<int, int> cnt;\n"
        + "    int best = nums[0];\n"
        + "    for (int x : nums) {\n"
        + "        cnt[x]++;\n"
        + "        if (cnt[x] > cnt[best]) best = x;\n"
        + "    }\n"
        + "    return best;\n"
        + "}",
      py: "def majority_element_hash(nums):\n"
        + "    # 哈希表统计频次，同时维护出现次数最大的值\n"
        + "    cnt = {}\n"
        + "    best = nums[0]\n"
        + "    for x in nums:\n"
        + "        cnt[x] = cnt.get(x, 0) + 1\n"
        + "        if cnt[x] > cnt[best]:\n"
        + "            best = x\n"
        + "    return best",
      idea: ["用哈希表记录每个值出现了几次。", "一边统计一边比较：出现次数比当前擂主更多就换擂主；因为过半元素唯一，扫完得到的就是答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希频次表"
    },
    {
      id: "hc-max-digit-sum-group",
      title: "数位和相同的最大分组",
      difficulty: "中等",
      fn: "max_digit_sum_group",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "把数组 `nums` 中的每个整数按它的**十进制数位和**分组（例如 `2024` 的数位和是 `2+0+2+4=8`，`0` 的数位和记为 `0`）。返回人数最多的那一组包含多少个整数。数组非空。",
      constraints: ["1 <= nums.length <= 200", "0 <= nums[i] <= 10^9"],
      notes: ["数位和分别是 2、5、5，所以数位和 5 这一组最大，有 2 个数。", "只有一个数，最大的组就是 1 个数。", "1、10、100、1000 的数位和都是 1，同一组共 4 个数。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 3 === 0) return [r.arr(n, 0, 1000)];
        if (i % 3 === 1) return [r.arr(n, 0, 9)];
        return [r.arr(n, 0, 1000000000)];
      },
      edges: [
        [[11, 23, 5]],
        [[7]],
        [[1, 10, 100, 1000]],
        [[999, 999, 1]],
        [[123, 132, 213, 321]]
      ],
      cpp: "int max_digit_sum_group(vector<int>& nums) {\n"
        + "    // 计算每个数的数位和当分组键，哈希表统计各组人数，记录最大值\n"
        + "    map<int, int> group;\n"
        + "    int best = 0;\n"
        + "    for (int x : nums) {\n"
        + "        int sum = 0;\n"
        + "        int v = x;\n"
        + "        while (v > 0) {\n"
        + "            sum += v % 10;\n"
        + "            v /= 10;\n"
        + "        }\n"
        + "        group[sum]++;\n"
        + "        if (group[sum] > best) best = group[sum];\n"
        + "    }\n"
        + "    return best;\n"
        + "}",
      py: "def max_digit_sum_group(nums):\n"
        + "    # 数位和作为分组键，统计每组人数并记录最大值\n"
        + "    group = {}\n"
        + "    best = 0\n"
        + "    for x in nums:\n"
        + "        total = 0\n"
        + "        v = x\n"
        + "        while v > 0:\n"
        + "            total += v % 10\n"
        + "            v //= 10\n"
        + "        group[total] = group.get(total, 0) + 1\n"
        + "        if group[total] > best:\n"
        + "            best = group[total]\n"
        + "    return best",
      idea: ["写一个循环把一个数的每一位加起来得到数位和，把它当作特征/分组键。", "用哈希表累计每个键出现的次数，同时维护出现次数的最大值，扫完即得答案。"],
      time: "O(n * d)",
      space: "O(n)",
      methodName: "按特征哈希分组"
    },
    {
      id: "hc-most-common-word-length",
      title: "按字符串长度分组的最多人数",
      difficulty: "简单",
      fn: "most_common_word_length",
      params: [["strs", "string[]"]],
      ret: "int",
      cases: 40,
      intro: "把字符串数组 `strs` 中的所有字符串按**长度**分组，返回元素最多的那一组包含多少个字符串。数组非空；空字符串的长度记为 0。",
      constraints: ["1 <= strs.length <= 200", "0 <= strs[i].length <= 20", "strs[i] 只含小写字母"],
      notes: ["长度 1 有 a 一个，长度 2 有 bb、cc 两个，长度 3 有 ddd 一个，所以答案是 2。", "只有一个字符串，答案是 1。", "空串长度 0，a 和 b 长度 1，所以长度 1 这组有 2 个。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const maxLen = i % 2 === 0 ? 6 : 20;
        const v = [];
        for (let k = 0; k < n; k++) v.push(r.str(r.int(0, maxLen), "abc"));
        return [v];
      },
      edges: [
        [["a", "bb", "cc", "ddd"]],
        [["abc"]],
        [["", "a", "b"]],
        [["ab", "cd", "ef"]],
        [["x", "y", "z"]]
      ],
      cpp: "int most_common_word_length(vector<string>& strs) {\n"
        + "    // 以字符串长度为哈希键统计每组的字符串个数，记录最大组\n"
        + "    map<int, int> group;\n"
        + "    int best = 0;\n"
        + "    for (auto& s : strs) {\n"
        + "        int len = (int)s.size();\n"
        + "        group[len]++;\n"
        + "        if (group[len] > best) best = group[len];\n"
        + "    }\n"
        + "    return best;\n"
        + "}",
      py: "def most_common_word_length(strs):\n"
        + "    # 按长度分组计数，返回最大组的大小\n"
        + "    group = {}\n"
        + "    best = 0\n"
        + "    for s in strs:\n"
        + "        length = len(s)\n"
        + "        group[length] = group.get(length, 0) + 1\n"
        + "        if group[length] > best:\n"
        + "            best = group[length]\n"
        + "    return best",
      idea: ["把「字符串长度」当作分组特征，用哈希表统计每个长度出现了几个字符串。", "每次计数后更新最大值即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "按长度哈希分组"
    },
    {
      id: "hc-common-elements-two-arrays",
      title: "两个数组的公共元素",
      difficulty: "中等",
      fn: "common_elements_two_arrays",
      params: [["nums1", "int[]"], ["nums2", "int[]"]],
      ret: "int[]",
      cases: 40,
      intro: "给定两个整数数组 `nums1` 和 `nums2`，返回它们**共有**的不同元素（交集去重），按升序排列。没有任何公共元素时返回空数组。",
      constraints: ["0 <= nums1.length <= 200", "0 <= nums2.length <= 200", "-10^9 <= 元素 <= 10^9"],
      points: ["先把一个数组放进哈希集合，再扫另一个数组取交集，最后排序去重。"],
      notes: ["两个数组共有的不同元素只有 2，返回 [2]。", "4 和 9 都在两个数组里出现过，按升序返回 [4, 9]。", "两个数组没有公共元素，返回空数组。"],
      gen: function (r, i) {
        const n1 = r.int(0, 200);
        const n2 = r.int(0, 200);
        if (i % 2 === 0) return [r.arr(n1, -1000, 1000), r.arr(n2, -1000, 1000)];
        return [r.arr(n1, -1000000000, 1000000000), r.arr(n2, -1000000000, 1000000000)];
      },
      edges: [
        [[1, 2, 2, 1], [2, 2]],
        [[4, 9, 5], [9, 4, 9, 8, 4]],
        [[1, 2], [3, 4]],
        [[-1, 0, 1], [0, -1]],
        [[5], [5]]
      ],
      cpp: "vector<int> common_elements_two_arrays(vector<int>& nums1, vector<int>& nums2) {\n"
        + "    // 先把 nums1 放进哈希集合；再扫 nums2 取交集（去重），最后排序\n"
        + "    map<int, int> inFirst;\n"
        + "    for (int x : nums1) inFirst[x] = 1;\n"
        + "    map<int, int> used;\n"
        + "    vector<int> out;\n"
        + "    for (int y : nums2) {\n"
        + "        if (inFirst.count(y) && used.count(y) == 0) {\n"
        + "            used[y] = 1;\n"
        + "            out.push_back(y);\n"
        + "        }\n"
        + "    }\n"
        + "    sort(out.begin(), out.end());\n"
        + "    return out;\n"
        + "}",
      py: "def common_elements_two_arrays(nums1, nums2):\n"
        + "    # 用集合求交集，再排序成数组\n"
        + "    first = set(nums1)\n"
        + "    used = set()\n"
        + "    out = []\n"
        + "    for y in nums2:\n"
        + "        if y in first and y not in used:\n"
        + "            used.add(y)\n"
        + "            out.append(y)\n"
        + "    return sorted(out)",
      idea: ["把 `nums1` 的元素全部放进哈希集合，去重且 O(1) 查询。", "遍历 `nums2`，凡是出现在集合里的元素就收集起来（用另一个集合防重复），最后升序排序。"],
      time: "O(n1 + n2 + k log k)",
      space: "O(n1)",
      methodName: "哈希集合求交集"
    },
    {
      id: "hc-top-k-frequent-nums",
      title: "出现频率最高的 k 个数",
      difficulty: "中等",
      fn: "top_k_frequent_nums",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 40,
      intro: "给定整数数组 `nums` 和整数 `k`，返回出现频率最高的 `k` 个**不同元素**，按频率从高到低排列；频率相同的按数值从小到大排列。保证 `1 <= k <= 不同元素的个数`。",
      constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9", "1 <= k <= 不同元素的个数"],
      notes: ["1 出现三次、2 出现两次、3 一次，取前 2 个得到 [1, 2]。", "4 和 5 都出现两次，并列时小的在前，取 2 个得到 [4, 5]。", "只有一个元素，取 1 个就是 [1]。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        let nums;
        if (i % 3 === 0) nums = r.arr(n, -5, 5);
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
        [[-1, -1, 2, 2, 3], 2],
        [[7, 7, 8, 8, 9, 9], 3]
      ],
      cpp: "vector<int> top_k_frequent_nums(vector<int>& nums, int k) {\n"
        + "    // 哈希表统计频次并收集所有不同值；再做 k 轮选择：频次高优先，同频数值小优先\n"
        + "    map<int, int> cnt;\n"
        + "    vector<int> distinct;\n"
        + "    for (int x : nums) {\n"
        + "        if (cnt[x] == 0) distinct.push_back(x);\n"
        + "        cnt[x]++;\n"
        + "    }\n"
        + "    vector<bool> used;\n"
        + "    for (int i = 0; i < (int)distinct.size(); i++) used.push_back(false);\n"
        + "    vector<int> out;\n"
        + "    for (int t = 0; t < k; t++) {\n"
        + "        int best = -1;\n"
        + "        for (int i = 0; i < (int)distinct.size(); i++) {\n"
        + "            if (used[i]) continue;\n"
        + "            if (best < 0) { best = i; continue; }\n"
        + "            int x = distinct[i], y = distinct[best];\n"
        + "            if (cnt[x] > cnt[y] || (cnt[x] == cnt[y] && x < y)) best = i;\n"
        + "        }\n"
        + "        used[best] = true;\n"
        + "        out.push_back(distinct[best]);\n"
        + "    }\n"
        + "    return out;\n"
        + "}",
      py: "def top_k_frequent_nums(nums, k):\n"
        + "    # 统计频次后按 (-次数, 值) 排序，取前 k 个\n"
        + "    cnt = {}\n"
        + "    for x in nums:\n"
        + "        cnt[x] = cnt.get(x, 0) + 1\n"
        + "    items = sorted(cnt.items(), key=lambda p: (-p[1], p[0]))\n"
        + "    out = []\n"
        + "    for t in range(k):\n"
        + "        out.append(items[t][0])\n"
        + "    return out",
      idea: ["哈希表统计每个元素出现频率，顺便收集所有不同的值。", "接下来做 k 轮「选擂主」：每轮在还没选过的值里找频率最高、频率相同则数值最小的那个；k 通常很小，这样不必整体排序。"],
      time: "O(n + k * m)",
      space: "O(n)",
      methodName: "哈希 + 多轮选择"
    },
    {
      id: "hc-duplicate-within-k",
      title: "距离不超过 k 的重复元素",
      difficulty: "中等",
      fn: "duplicate_within_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "bool",
      cases: 40,
      intro: "给定整数数组 `nums` 和整数 `k`，判断是否存在两个下标 `i < j`，满足 `nums[i] == nums[j]` 且 `j - i <= k`。存在返回 `true`，否则返回 `false`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9", "0 <= k <= 200"],
      points: ["哈希表不用存全部下标，只记每个值**最近一次**出现的下标就够了。"],
      notes: ["两个 1 的下标是 0 和 3，距离 3 不超过 k=3，返回 true。", "下标 2 和 3 都是 1，距离 1 不超过 k=1，返回 true。", "每对相同的数距离都超过 2，返回 false。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 0) return [r.arr(n, -5, 5), r.int(0, 200)];
        if (i % 3 === 1) return [r.arr(n, -1000, 1000), r.int(0, 10)];
        return [r.arr(n, -1000000000, 1000000000), r.int(0, 200)];
      },
      edges: [
        [[1, 2, 3, 1], 3],
        [[1, 0, 1, 1], 1],
        [[1, 2, 3, 1, 2, 3], 2],
        [[99, 99], 0],
        [[], 5]
      ],
      cpp: "bool duplicate_within_k(vector<int>& nums, int k) {\n"
        + "    // 哈希表记录每个值最近一次出现的下标，检查距离是否不超过 k\n"
        + "    map<int, int> last;\n"
        + "    for (int i = 0; i < (int)nums.size(); i++) {\n"
        + "        int x = nums[i];\n"
        + "        if (last.count(x) && i - last[x] <= k) return true;\n"
        + "        last[x] = i;\n"
        + "    }\n"
        + "    return false;\n"
        + "}",
      py: "def duplicate_within_k(nums, k):\n"
        + "    # 记录每个值上一次出现的下标，判断距离是否不超过 k\n"
        + "    last = {}\n"
        + "    for i, x in enumerate(nums):\n"
        + "        if x in last and i - last[x] <= k:\n"
        + "            return True\n"
        + "        last[x] = i\n"
        + "    return False",
      idea: ["从左往右扫，哈希表里维护「每个值最近一次出现的下标」。", "遇到已经出现过的值 x 时，看当前下标与上次下标的距离是否 ≤ k；是就返回 `true`，否则用当前下标覆盖旧记录。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "哈希记录最近下标"
    }
  ]
};
