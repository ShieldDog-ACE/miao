/* 喵站 · 算法题库的 C++ 参考解（只给站内解释器判分与回归测试用，界面不展示）
 *
 * 13 道题各给一份「读者照着题面能写出来的那种」C++ —— 不炫技、不用模板元编程，
 * 就是缩进两格的循环、vector、map、stack。它有两份职责：
 *   1. 证明站内 C++ 解释器（cpp-sim.js）真能跑通这 13 道题的正常解法；
 *   2. 与 assets/data/algo-exam-data.js 里 Python 参考解共用同一批用例，
 *      保证 C++ 与 Python 两条判定口径完全一致。
 */
module.exports = {
  "two-sum":
    "vector<int> two_sum(vector<int>& nums, int target) {\n" +
    "    unordered_map<int, int> seen;\n" +
    "    for (int i = 0; i < (int)nums.size(); i++) {\n" +
    "        int need = target - nums[i];\n" +
    "        if (seen.count(need) > 0) return {seen[need], i};\n" +
    "        seen[nums[i]] = i;\n" +
    "    }\n" +
    "    return {};\n" +
    "}\n",

  "palindrome-number":
    "bool is_palindrome(int x) {\n" +
    "    if (x < 0) return false;\n" +
    "    string s = to_string(x);\n" +
    "    int i = 0, j = (int)s.size() - 1;\n" +
    "    while (i < j) {\n" +
    "        if (s[i] != s[j]) return false;\n" +
    "        i++;\n" +
    "        j--;\n" +
    "    }\n" +
    "    return true;\n" +
    "}\n",

  "valid-parentheses":
    "bool is_valid(string s) {\n" +
    "    stack<char> st;\n" +
    "    for (int i = 0; i < (int)s.size(); i++) {\n" +
    "        char c = s[i];\n" +
    "        if (c == '(' || c == '[' || c == '{') { st.push(c); continue; }\n" +
    "        if (st.empty()) return false;\n" +
    "        char t = st.top();\n" +
    "        st.pop();\n" +
    "        if (c == ')' && t != '(') return false;\n" +
    "        if (c == ']' && t != '[') return false;\n" +
    "        if (c == '}' && t != '{') return false;\n" +
    "    }\n" +
    "    return st.empty();\n" +
    "}\n",

  "merge-sorted-array":
    "vector<int> merge_sorted(vector<int>& a, vector<int>& b) {\n" +
    "    vector<int> res;\n" +
    "    int i = 0, j = 0;\n" +
    "    while (i < (int)a.size() && j < (int)b.size()) {\n" +
    "        if (a[i] <= b[j]) { res.push_back(a[i]); i++; }\n" +
    "        else { res.push_back(b[j]); j++; }\n" +
    "    }\n" +
    "    while (i < (int)a.size()) { res.push_back(a[i]); i++; }\n" +
    "    while (j < (int)b.size()) { res.push_back(b[j]); j++; }\n" +
    "    return res;\n" +
    "}\n",

  "binary-search":
    "int binary_search(vector<int>& nums, int target) {\n" +
    "    int lo = 0, hi = (int)nums.size() - 1;\n" +
    "    while (lo <= hi) {\n" +
    "        int mid = (lo + hi) / 2;\n" +
    "        if (nums[mid] == target) return mid;\n" +
    "        if (nums[mid] < target) lo = mid + 1;\n" +
    "        else hi = mid - 1;\n" +
    "    }\n" +
    "    return -1;\n" +
    "}\n",

  "climb-stairs":
    "int climb_stairs(int n) {\n" +
    "    if (n <= 2) return n;\n" +
    "    vector<int> dp(n + 1, 0);\n" +
    "    dp[1] = 1;\n" +
    "    dp[2] = 2;\n" +
    "    for (int i = 3; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];\n" +
    "    return dp[n];\n" +
    "}\n",

  "max-subarray":
    "int max_subarray(vector<int>& nums) {\n" +
    "    int best = nums[0], cur = nums[0];\n" +
    "    for (int i = 1; i < (int)nums.size(); i++) {\n" +
    "        cur = max(nums[i], cur + nums[i]);\n" +
    "        best = max(best, cur);\n" +
    "    }\n" +
    "    return best;\n" +
    "}\n",

  "longest-substring":
    "int length_of_longest_substring(string s) {\n" +
    "    vector<int> last(128, -1);\n" +
    "    int best = 0, start = 0;\n" +
    "    for (int i = 0; i < (int)s.size(); i++) {\n" +
    "        int c = (int)s[i];\n" +
    "        if (last[c] >= start) start = last[c] + 1;\n" +
    "        last[c] = i;\n" +
    "        best = max(best, i - start + 1);\n" +
    "    }\n" +
    "    return best;\n" +
    "}\n",

  "search-insert":
    "int search_insert(vector<int>& nums, int target) {\n" +
    "    int lo = 0, hi = (int)nums.size();\n" +
    "    while (lo < hi) {\n" +
    "        int mid = (lo + hi) / 2;\n" +
    "        if (nums[mid] < target) lo = mid + 1;\n" +
    "        else hi = mid;\n" +
    "    }\n" +
    "    return lo;\n" +
    "}\n",

  "move-zeroes":
    "vector<int> move_zeroes(vector<int>& nums) {\n" +
    "    vector<int> res;\n" +
    "    int zeros = 0;\n" +
    "    for (int i = 0; i < (int)nums.size(); i++) {\n" +
    "        if (nums[i] == 0) zeros++;\n" +
    "        else res.push_back(nums[i]);\n" +
    "    }\n" +
    "    for (int i = 0; i < zeros; i++) res.push_back(0);\n" +
    "    return res;\n" +
    "}\n",

  "merge-intervals":
    "vector<vector<int>> merge_intervals(vector<vector<int>>& intervals) {\n" +
    "    vector<vector<int>> res;\n" +
    "    if (intervals.empty()) return res;\n" +
    "    sort(intervals.begin(), intervals.end(), [](vector<int>& a, vector<int>& b) { return a[0] < b[0]; });\n" +
    "    res.push_back(intervals[0]);\n" +
    "    for (int i = 1; i < (int)intervals.size(); i++) {\n" +
    "        if (intervals[i][0] <= res.back()[1]) {\n" +
    "            if (intervals[i][1] > res.back()[1]) res.back()[1] = intervals[i][1];\n" +
    "        } else {\n" +
    "            res.push_back(intervals[i]);\n" +
    "        }\n" +
    "    }\n" +
    "    return res;\n" +
    "}\n",

  "trapping-rain-water":
    "int trap(vector<int>& h) {\n" +
    "    int n = (int)h.size();\n" +
    "    if (n == 0) return 0;\n" +
    "    vector<int> left(n, 0), right(n, 0);\n" +
    "    left[0] = h[0];\n" +
    "    for (int i = 1; i < n; i++) left[i] = max(left[i - 1], h[i]);\n" +
    "    right[n - 1] = h[n - 1];\n" +
    "    for (int i = n - 2; i >= 0; i--) right[i] = max(right[i + 1], h[i]);\n" +
    "    int ans = 0;\n" +
    "    for (int i = 0; i < n; i++) ans += min(left[i], right[i]) - h[i];\n" +
    "    return ans;\n" +
    "}\n",

  "longest-valid-parentheses":
    "int longest_valid_parentheses(string s) {\n" +
    "    stack<int> st;\n" +
    "    st.push(-1);\n" +
    "    int best = 0;\n" +
    "    for (int i = 0; i < (int)s.size(); i++) {\n" +
    "        if (s[i] == '(') { st.push(i); continue; }\n" +
    "        st.pop();\n" +
    "        if (st.empty()) st.push(i);\n" +
    "        else best = max(best, i - st.top());\n" +
    "    }\n" +
    "    return best;\n" +
    "}\n"
};
