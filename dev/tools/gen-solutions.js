/* 生成 assets/data/algo-solutions.js：每题两种方法（暴力 / 最优），各带 C++ / JS / Python 代码。
 * 只在本地跑一次（node dev/tools/_scratch/gen-solutions.js），产物进库。 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const DEV = path.resolve(__dirname, "..");
const cppRefs = require(path.join(DEV, "tests", "cpp-refs.js"));
const jsRefs = require(path.join(DEV, "tests", "js-refs.js"));
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(DEV, "frontend/assets/data", "algo-exam-data.js"), "utf8"), ctx);
const problems = ctx.window.MIAO_ALGO.problems;
const refOf = id => problems.find(p => p.id === id).reference;

/* 暴力解（三种语言） */
const BF = {
  "two-sum": {
    cpp: [
      "vector<int> two_sum(vector<int>& nums, int target) {",
      "    for (int i = 0; i < (int)nums.size(); i++)",
      "        for (int j = i + 1; j < (int)nums.size(); j++)",
      "            if (nums[i] + nums[j] == target) return {i, j};",
      "    return {};",
      "}"
    ].join("\n"),
    js: [
      "function two_sum(nums, target) {",
      "    for (let i = 0; i < nums.length; i++)",
      "        for (let j = i + 1; j < nums.length; j++)",
      "            if (nums[i] + nums[j] === target) return [i, j];",
      "    return [];",
      "}"
    ].join("\n"),
    py: [
      "def two_sum(nums, target):",
      "    for i in range(len(nums)):",
      "        for j in range(i + 1, len(nums)):",
      "            if nums[i] + nums[j] == target:",
      "                return [i, j]",
      "    return []"
    ].join("\n")
  },
  "palindrome-number": {
    cpp: [
      "bool is_palindrome(int x) {",
      "    if (x < 0) return false;",
      "    string s = to_string(x);",
      "    int i = 0, j = (int)s.size() - 1;",
      "    while (i < j) {",
      "        if (s[i] != s[j]) return false;",
      "        i++;",
      "        j--;",
      "    }",
      "    return true;",
      "}"
    ].join("\n"),
    js: [
      "function is_palindrome(x) {",
      "    if (x < 0) return false;",
      "    const s = String(x);",
      "    return s === s.split('').reverse().join('');",
      "}"
    ].join("\n"),
    py: [
      "def is_palindrome(x):",
      "    if x < 0:",
      "        return False",
      "    s = str(x)",
      "    return s == s[::-1]"
    ].join("\n")
  },
  "valid-parentheses": {
    cpp: [
      "bool is_valid(string s) {",
      "    bool changed = true;",
      "    while (changed) {",
      "        changed = false;",
      "        string t = \"\";",
      "        for (int i = 0; i < (int)s.size(); i++) {",
      "            if (i + 1 < (int)s.size()) {",
      "                string p = s.substr(i, 2);",
      "                if (p == \"()\" || p == \"[]\" || p == \"{}\") { i++; changed = true; continue; }",
      "            }",
      "            t = t + s[i];",
      "        }",
      "        s = t;",
      "    }",
      "    return s == \"\";",
      "}"
    ].join("\n"),
    js: [
      "function is_valid(s) {",
      "    let changed = true;",
      "    while (changed) {",
      "        changed = false;",
      "        let t = '';",
      "        for (let i = 0; i < s.length; i++) {",
      "            const p = s.slice(i, i + 2);",
      "            if (p === '()' || p === '[]' || p === '{}') { i++; changed = true; continue; }",
      "            t = t + s[i];",
      "        }",
      "        s = t;",
      "    }",
      "    return s === '';",
      "}"
    ].join("\n"),
    py: [
      "def is_valid(s):",
      "    changed = True",
      "    while changed:",
      "        changed = False",
      "        t = []",
      "        i = 0",
      "        while i < len(s):",
      "            if i + 1 < len(s) and s[i:i+2] in ('()', '[]', '{}'):",
      "                i += 2",
      "                changed = True",
      "                continue",
      "            t.append(s[i])",
      "            i += 1",
      "        s = ''.join(t)",
      "    return s == ''"
    ].join("\n")
  },
  "merge-sorted-array": {
    cpp: [
      "vector<int> merge_sorted(vector<int>& a, vector<int>& b) {",
      "    vector<int> r = a;",
      "    for (int i = 0; i < (int)b.size(); i++) r.push_back(b[i]);",
      "    sort(r.begin(), r.end());",
      "    return r;",
      "}"
    ].join("\n"),
    js: [
      "function merge_sorted(a, b) {",
      "    return a.concat(b).sort((x, y) => x - y);",
      "}"
    ].join("\n"),
    py: [
      "def merge_sorted(a, b):",
      "    return sorted(a + b)"
    ].join("\n")
  },
  "binary-search": {
    cpp: [
      "int binary_search(vector<int>& nums, int target) {",
      "    for (int i = 0; i < (int)nums.size(); i++)",
      "        if (nums[i] == target) return i;",
      "    return -1;",
      "}"
    ].join("\n"),
    js: [
      "function binary_search(nums, target) {",
      "    for (let i = 0; i < nums.length; i++)",
      "        if (nums[i] === target) return i;",
      "    return -1;",
      "}"
    ].join("\n"),
    py: [
      "def binary_search(nums, target):",
      "    for i in range(len(nums)):",
      "        if nums[i] == target:",
      "            return i",
      "    return -1"
    ].join("\n")
  },
  "climb-stairs": {
    cpp: [
      "int climb(int n) {",
      "    if (n <= 2) return n;",
      "    return climb(n - 1) + climb(n - 2);",
      "}",
      "int climb_stairs(int n) { return climb(n); }"
    ].join("\n"),
    js: [
      "function climb(n) {",
      "    if (n <= 2) return n;",
      "    return climb(n - 1) + climb(n - 2);",
      "}",
      "function climb_stairs(n) { return climb(n); }"
    ].join("\n"),
    py: [
      "def climb(n):",
      "    if n <= 2:",
      "        return n",
      "    return climb(n - 1) + climb(n - 2)",
      "def climb_stairs(n):",
      "    return climb(n)"
    ].join("\n")
  },
  "max-subarray": {
    cpp: [
      "int max_subarray(vector<int>& nums) {",
      "    int best = nums[0];",
      "    for (int i = 0; i < (int)nums.size(); i++) {",
      "        int sum = 0;",
      "        for (int j = i; j < (int)nums.size(); j++) {",
      "            sum += nums[j];",
      "            if (sum > best) best = sum;",
      "        }",
      "    }",
      "    return best;",
      "}"
    ].join("\n"),
    js: [
      "function max_subarray(nums) {",
      "    let best = nums[0];",
      "    for (let i = 0; i < nums.length; i++) {",
      "        let sum = 0;",
      "        for (let j = i; j < nums.length; j++) {",
      "            sum += nums[j];",
      "            if (sum > best) best = sum;",
      "        }",
      "    }",
      "    return best;",
      "}"
    ].join("\n"),
    py: [
      "def max_subarray(nums):",
      "    best = nums[0]",
      "    for i in range(len(nums)):",
      "        s = 0",
      "        for j in range(i, len(nums)):",
      "            s += nums[j]",
      "            if s > best:",
      "                best = s",
      "    return best"
    ].join("\n")
  },
  "longest-substring": {
    cpp: [
      "int length_of_longest_substring(string s) {",
      "    int best = 0;",
      "    for (int i = 0; i < (int)s.size(); i++) {",
      "        set<char> seen;",
      "        for (int j = i; j < (int)s.size(); j++) {",
      "            if (seen.count(s[j]) > 0) break;",
      "            seen.insert(s[j]);",
      "            if (j - i + 1 > best) best = j - i + 1;",
      "        }",
      "    }",
      "    return best;",
      "}"
    ].join("\n"),
    js: [
      "function length_of_longest_substring(s) {",
      "    let best = 0;",
      "    for (let i = 0; i < s.length; i++) {",
      "        const seen = new Set();",
      "        for (let j = i; j < s.length; j++) {",
      "            if (seen.has(s[j])) break;",
      "            seen.add(s[j]);",
      "            if (j - i + 1 > best) best = j - i + 1;",
      "        }",
      "    }",
      "    return best;",
      "}"
    ].join("\n"),
    py: [
      "def length_of_longest_substring(s):",
      "    best = 0",
      "    for i in range(len(s)):",
      "        seen = set()",
      "        for j in range(i, len(s)):",
      "            if s[j] in seen:",
      "                break",
      "            seen.add(s[j])",
      "            if j - i + 1 > best:",
      "                best = j - i + 1",
      "    return best"
    ].join("\n")
  },
  "search-insert": {
    cpp: [
      "int search_insert(vector<int>& nums, int target) {",
      "    for (int i = 0; i < (int)nums.size(); i++)",
      "        if (nums[i] >= target) return i;",
      "    return (int)nums.size();",
      "}"
    ].join("\n"),
    js: [
      "function search_insert(nums, target) {",
      "    for (let i = 0; i < nums.length; i++)",
      "        if (nums[i] >= target) return i;",
      "    return nums.length;",
      "}"
    ].join("\n"),
    py: [
      "def search_insert(nums, target):",
      "    for i in range(len(nums)):",
      "        if nums[i] >= target:",
      "            return i",
      "    return len(nums)"
    ].join("\n")
  },
  "move-zeroes": {
    cpp: [
      "vector<int> move_zeroes(vector<int>& nums) {",
      "    for (int i = 0; i < (int)nums.size(); i++)",
      "        for (int j = 0; j + 1 < (int)nums.size() - i; j++)",
      "            if (nums[j] == 0) swap(nums[j], nums[j + 1]);",
      "    return nums;",
      "}"
    ].join("\n"),
    js: [
      "function move_zeroes(nums) {",
      "    for (let i = 0; i < nums.length; i++)",
      "        for (let j = 0; j + 1 < nums.length - i; j++)",
      "            if (nums[j] === 0) {",
      "                const t = nums[j]; nums[j] = nums[j + 1]; nums[j + 1] = t;",
      "            }",
      "    return nums;",
      "}"
    ].join("\n"),
    py: [
      "def move_zeroes(nums):",
      "    nums = list(nums)",
      "    for i in range(len(nums)):",
      "        for j in range(len(nums) - i - 1):",
      "            if nums[j] == 0:",
      "                nums[j], nums[j+1] = nums[j+1], nums[j]",
      "    return nums"
    ].join("\n")
  },
  "merge-intervals": {
    cpp: [
      "vector<vector<int>> merge_intervals(vector<vector<int>>& intervals) {",
      "    vector<vector<int>> r = intervals;",
      "    bool changed = true;",
      "    while (changed) {",
      "        changed = false;",
      "        for (int i = 0; i < (int)r.size() && !changed; i++) {",
      "            for (int j = i + 1; j < (int)r.size(); j++) {",
      "                if (r[i][0] <= r[j][1] && r[j][0] <= r[i][1]) {",
      "                    r[i][0] = min(r[i][0], r[j][0]);",
      "                    r[i][1] = max(r[i][1], r[j][1]);",
      "                    r.erase(r.begin() + j);",
      "                    changed = true;",
      "                    break;",
      "                }",
      "            }",
      "        }",
      "    }",
      "    sort(r.begin(), r.end(), [](vector<int>& a, vector<int>& b) { return a[0] < b[0]; });",
      "    return r;",
      "}"
    ].join("\n"),
    js: [
      "function merge_intervals(intervals) {",
      "    const r = intervals.map((x) => x.slice());",
      "    let changed = true;",
      "    while (changed) {",
      "        changed = false;",
      "        for (let i = 0; i < r.length && !changed; i++) {",
      "            for (let j = i + 1; j < r.length; j++) {",
      "                if (r[i][0] <= r[j][1] && r[j][0] <= r[i][1]) {",
      "                    r[i][0] = Math.min(r[i][0], r[j][0]);",
      "                    r[i][1] = Math.max(r[i][1], r[j][1]);",
      "                    r.splice(j, 1);",
      "                    changed = true;",
      "                    break;",
      "                }",
      "            }",
      "        }",
      "    }",
      "    return r.sort((a, b) => a[0] - b[0]);",
      "}"
    ].join("\n"),
    py: [
      "def merge_intervals(intervals):",
      "    r = [list(x) for x in intervals]",
      "    changed = True",
      "    while changed:",
      "        changed = False",
      "        i = 0",
      "        while i < len(r) and not changed:",
      "            j = i + 1",
      "            while j < len(r):",
      "                if r[i][0] <= r[j][1] and r[j][0] <= r[i][1]:",
      "                    r[i][0] = min(r[i][0], r[j][0])",
      "                    r[i][1] = max(r[i][1], r[j][1])",
      "                    r.pop(j)",
      "                    changed = True",
      "                    break",
      "                j += 1",
      "            i += 1",
      "    r.sort(key=lambda x: x[0])",
      "    return r"
    ].join("\n")
  },
  "trapping-rain-water": {
    cpp: [
      "int trap(vector<int>& h) {",
      "    int n = (int)h.size();",
      "    int ans = 0;",
      "    for (int i = 0; i < n; i++) {",
      "        int l = 0, r = 0;",
      "        for (int j = 0; j <= i; j++) l = max(l, h[j]);",
      "        for (int j = i; j < n; j++) r = max(r, h[j]);",
      "        ans += min(l, r) - h[i];",
      "    }",
      "    return ans;",
      "}"
    ].join("\n"),
    js: [
      "function trap(h) {",
      "    const n = h.length;",
      "    let ans = 0;",
      "    for (let i = 0; i < n; i++) {",
      "        let l = 0, r = 0;",
      "        for (let j = 0; j <= i; j++) l = Math.max(l, h[j]);",
      "        for (let j = i; j < n; j++) r = Math.max(r, h[j]);",
      "        ans += Math.min(l, r) - h[i];",
      "    }",
      "    return ans;",
      "}"
    ].join("\n"),
    py: [
      "def trap(h):",
      "    n = len(h)",
      "    ans = 0",
      "    for i in range(n):",
      "        l = 0",
      "        r = 0",
      "        for j in range(i + 1):",
      "            l = max(l, h[j])",
      "        for j in range(i, n):",
      "            r = max(r, h[j])",
      "        ans += min(l, r) - h[i]",
      "    return ans"
    ].join("\n")
  },
  "longest-valid-parentheses": {
    cpp: [
      "int longest_valid_parentheses(string s) {",
      "    int best = 0;",
      "    for (int i = 0; i < (int)s.size(); i++) {",
      "        int bal = 0;",
      "        for (int j = i; j < (int)s.size(); j++) {",
      "            if (s[j] == '(') bal++;",
      "            else bal--;",
      "            if (bal < 0) break;",
      "            if (bal == 0 && j - i + 1 > best) best = j - i + 1;",
      "        }",
      "    }",
      "    return best;",
      "}"
    ].join("\n"),
    js: [
      "function longest_valid_parentheses(s) {",
      "    let best = 0;",
      "    for (let i = 0; i < s.length; i++) {",
      "        let bal = 0;",
      "        for (let j = i; j < s.length; j++) {",
      "            if (s[j] === '(') bal++; else bal--;",
      "            if (bal < 0) break;",
      "            if (bal === 0 && j - i + 1 > best) best = j - i + 1;",
      "        }",
      "    }",
      "    return best;",
      "}"
    ].join("\n"),
    py: [
      "def longest_valid_parentheses(s):",
      "    best = 0",
      "    for i in range(len(s)):",
      "        bal = 0",
      "        for j in range(i, len(s)):",
      "            if s[j] == '(':",
      "                bal += 1",
      "            else:",
      "                bal -= 1",
      "            if bal < 0:",
      "                break",
      "            if bal == 0 and j - i + 1 > best:",
      "                best = j - i + 1",
      "    return best"
    ].join("\n")
  }
};

/* 每个方法的名字 / 思路 / 复杂度 */
const M1 = {
  "two-sum": { name: "暴力枚举", idea: ["两层循环把所有下标对都试一遍：nums[i] + nums[j] == target 就返回。", "最好写、最好懂，代价是 O(n²)。"], time: "O(n²)，两层循环。", space: "O(1)，只用了两个下标。" },
  "palindrome-number": { name: "转成字符串", idea: ["把整数转成字符串，再反着拼一份，两份相等就是回文。", "负数先挡掉。"], time: "O(log n)，位数是 log n。", space: "O(log n)，存了两份字符串。" },
  "valid-parentheses": { name: "反复删成对括号", idea: ["不停地把相邻的 ()、[]、{} 删掉，直到删不动。", "最后剩下空串就是合法的。"], time: "O(n²)，每轮至少删一对。", space: "O(n)，每轮拼一份新串。" },
  "merge-sorted-array": { name: "拼起来再排序", idea: ["把两个数组合成一个，直接排序。", "最容易想到，代价是排序的 O((m+n) log(m+n))。"], time: "O((m + n) log(m + n))，排序。", space: "O(m + n)，拼出来的数组。" },
  "binary-search": { name: "线性扫描", idea: ["从头到尾扫一遍，找到就返回下标。", "没利用「数组已排序」这个条件。"], time: "O(n)，扫一遍。", space: "O(1)。" },
  "climb-stairs": { name: "递归枚举", idea: ["到第 n 级只能从 n-1 或 n-2 上来，直接按定义递归。", "大量重复计算，n 一大就跑不动。"], time: "O(2^n)，每层分两支。", space: "O(n)，递归栈。" },
  "max-subarray": { name: "枚举所有子数组", idea: ["枚举起点 i 和终点 j，把区间和累加起来，取最大。"], time: "O(n²)，两层循环。", space: "O(1)。" },
  "longest-substring": { name: "枚举所有子串", idea: ["枚举起点，往后扩，遇到重复字符就停；过程中记最大长度。"], time: "O(n²)，每个起点往后扫。", space: "O(1)，字符集固定。" },
  "search-insert": { name: "线性扫描", idea: ["从左往右找第一个大于等于 target 的位置，那就是插入点。", "都没找到就插在末尾。"], time: "O(n)。", space: "O(1)。" },
  "move-zeroes": { name: "冒泡把 0 往后换", idea: ["相邻两个数里前面是 0 就交换，像冒泡一样把 0 一路换到后面。"], time: "O(n²)，两层循环。", space: "O(1)，原地换。" },
  "merge-intervals": { name: "两两合并", idea: ["反复找任意两个重叠的区间，把它们并成一个，直到没有重叠为止。", "最后按起点排一下序。"], time: "O(n²)，每轮都要两两比。", space: "O(n)。" },
  "trapping-rain-water": { name: "逐格算左右最高", idea: ["对每一格，往左找最高、往右找最高，能接的水就是 min(左, 右) - 自己高度。"], time: "O(n²)，每格都要往两边扫。", space: "O(1)。" },
  "longest-valid-parentheses": { name: "枚举起点", idea: ["枚举子串起点，往后扫并记括号平衡；平衡变负就停，归零就更新答案。"], time: "O(n²)，每个起点扫一遍。", space: "O(1)。" }
};

const M2 = {
  "two-sum": { name: "哈希表", idea: ["边扫边把见过的数记进哈希表：对每个 nums[i]，先查 target - nums[i] 在不在表里；在就直接返回两个下标，不在就把 nums[i] 和它的下标存进去。", "每个元素只查一次，也不会把同一个元素用两次。"], time: "O(n)，每个元素只扫一次，哈希表查找是 O(1)。", space: "O(n)，最坏要把 n 个元素都存进哈希表。" },
  "palindrome-number": { name: "反转一半数字", idea: ["负数、以及末尾是 0 的非零数直接判不是。", "把后一半数字反转出来，和前一半比；位数是奇数时去掉中间那位再比。"], time: "O(log n)，只反转一半位数。", space: "O(1)，没有额外字符串。" },
  "valid-parentheses": { name: "栈", idea: ["左括号入栈；遇到右括号时，栈顶必须是同类型的左括号，否则不合法。", "扫完之后栈必须为空。"], time: "O(n)，每个字符进出栈各一次。", space: "O(n)，全是左括号时栈最深。" },
  "merge-sorted-array": { name: "双指针", idea: ["两个指针各扫一个数组，谁小就把谁放进结果，然后那个指针往前走。", "一个数组先走完时，把另一个剩下的整段接上。"], time: "O(m + n)，两个数组各扫一遍。", space: "O(m + n)，结果数组。" },
  "binary-search": { name: "二分查找", idea: ["维护闭区间 [lo, hi]，每次取中点跟 target 比：小了就把 lo 往右挪，大了就把 hi 往左挪。", "lo 越过 hi 还没找到就返回 -1。"], time: "O(log n)，每次砍掉一半。", space: "O(1)。" },
  "climb-stairs": { name: "动态规划", idea: ["dp[i] = dp[i-1] + dp[i-2]，只留两个变量滚动。"], time: "O(n)，从 3 递推到 n。", space: "O(1)，只留两个变量。" },
  "max-subarray": { name: "Kadane", idea: ["cur 表示「以当前元素结尾的最大和」：要么接着前面，要么从自己重新开始，取大的那个。", "best 记住过程中出现过的最大的 cur。"], time: "O(n)，扫一遍。", space: "O(1)。" },
  "longest-substring": { name: "滑动窗口", idea: ["last[c] 记字符 c 上一次出现的位置。窗口右端一直往前走；遇到重复字符时，把左端跳到「上次出现位置 + 1」。", "窗口长度取过程中最大的那个。"], time: "O(n)，右端只往前走。", space: "O(1)，字符集固定 128 个。" },
  "search-insert": { name: "二分找插入点", idea: ["二分找第一个大于等于 target 的位置：它在就返回下标，不在就是应该插入的位置。", "区间写成左闭右开 [lo, hi)，循环结束时 lo 就是答案。"], time: "O(log n)，每次砍掉一半。", space: "O(1)。" },
  "move-zeroes": { name: "双指针", idea: ["写指针 w 指向下一个要填的位置，读指针扫一遍：遇到非零就写到 w 并让 w 前进。", "扫完把 w 之后的格子全部填 0。"], time: "O(n)，扫一遍。", space: "O(1)，原地改。" },
  "merge-intervals": { name: "排序后合并", idea: ["先按区间起点排序，再从左往右扫：当前区间的起点不大于结果里最后一个区间的终点，就把它并进去；否则另起一段。"], time: "O(n log n)，排序占大头。", space: "O(n)。" },
  "trapping-rain-water": { name: "前后缀最大值", idea: ["每个位置能接的水 = min(左边最高的柱子, 右边最高的柱子) - 自己的高度。", "先从左扫一遍记下前缀最大，再从右扫一遍记下后缀最大，最后逐格加起来。"], time: "O(n)，前后各扫一遍。", space: "O(n)，两个辅助数组。" },
  "longest-valid-parentheses": { name: "栈 + 哨兵", idea: ["栈里存下标，先压一个 -1 当哨兵。遇到左括号就压下标；遇到右括号就弹一个。", "弹完栈空了就把这个右括号的下标压进去当新哨兵；否则当前长度就是 i 减去栈顶。"], time: "O(n)，每个字符进出栈各一次。", space: "O(n)。" }
};

/* 回文数的「最优解」不在 cpp-refs / js-refs 里（那边是字符串版），单独写三份 */
const PAL_OPT = {
  cpp: [
    "bool is_palindrome(int x) {",
    "    if (x < 0 || (x % 10 == 0 && x != 0)) return false;",
    "    int r = 0;",
    "    while (x > r) {",
    "        r = r * 10 + x % 10;",
    "        x /= 10;",
    "    }",
    "    return x == r || x == r / 10;",
    "}"
  ].join("\n"),
  js: [
    "function is_palindrome(x) {",
    "    if (x < 0 || (x % 10 === 0 && x !== 0)) return false;",
    "    let r = 0;",
    "    while (x > r) {",
    "        r = r * 10 + (x % 10);",
    "        x = Math.floor(x / 10);",
    "    }",
    "    return x === r || x === Math.floor(r / 10);",
    "}"
  ].join("\n"),
  py: [
    "def is_palindrome(x):",
    "    if x < 0 or (x % 10 == 0 and x != 0):",
    "        return False",
    "    r = 0",
    "    while x > r:",
    "        r = r * 10 + x % 10",
    "        x = x // 10",
    "    return x == r or x == r // 10"
  ].join("\n")
};

const out = {};
for (const p of problems) {
  const id = p.id;
  const opt = id === "palindrome-number"
    ? PAL_OPT
    : { cpp: cppRefs[id], js: jsRefs[id], py: refOf(id) };
  out[id] = {
    methods: [
      Object.assign({}, M1[id], { codes: BF[id] }),
      Object.assign({}, M2[id], { codes: opt })
    ]
  };
}

const body = "/* 喵站 · 算法题库的题解（「题解」页签用）\n *\n * 每题两种方法：先暴力（能过就行），再挑战里那个复杂度的最优解。\n * 每种方法：name 方法名、idea 思路段落、time / space 复杂度、codes 按语言的代码。\n * C++ / JS 与 dev/tests/cpp-refs.js、js-refs.js 同源；Python 用题目自带的 reference（回文数的最优解单独写）。\n * 由 dev/tools/gen-solutions.js 生成，别手改。\n */\n" +
  "window.MIAO_ALGO_SOLUTIONS = " + JSON.stringify(out, null, 2) + ";\n";
fs.writeFileSync(path.join(DEV, "frontend", "assets", "data", "algo-solutions.js"), body);
console.log("written", Object.keys(out).length);
