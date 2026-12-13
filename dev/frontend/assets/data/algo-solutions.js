/* 喵站 · 旧「考试」题库的题解（考试页已下线，这份文件只给 dev/tools/bank/build.js 继承用）
 *
 * 每题两种方法：先暴力（能过就行），再挑战里那个复杂度的最优解。
 * 每种方法：name 方法名、idea 思路段落、time / space 复杂度、codes 按语言的代码。
 * C++ / JS 与 dev/tests/cpp-refs.js、js-refs.js 同源；Python 用题目自带的 reference（回文数的最优解单独写）。
 * 由 dev/tools/gen-solutions.js 生成，别手改。
 */
window.MIAO_ALGO_SOLUTIONS = {
  "two-sum": {
    "methods": [
      {
        "name": "暴力枚举",
        "idea": [
          "两层循环把所有下标对都试一遍：nums[i] + nums[j] == target 就返回。",
          "最好写、最好懂，代价是 O(n²)。"
        ],
        "time": "O(n²)，两层循环。",
        "space": "O(1)，只用了两个下标。",
        "codes": {
          "cpp": "vector<int> two_sum(vector<int>& nums, int target) {\n    for (int i = 0; i < (int)nums.size(); i++)\n        for (int j = i + 1; j < (int)nums.size(); j++)\n            if (nums[i] + nums[j] == target) return {i, j};\n    return {};\n}",
          "js": "function two_sum(nums, target) {\n    for (let i = 0; i < nums.length; i++)\n        for (let j = i + 1; j < nums.length; j++)\n            if (nums[i] + nums[j] === target) return [i, j];\n    return [];\n}",
          "py": "def two_sum(nums, target):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] + nums[j] == target:\n                return [i, j]\n    return []"
        }
      },
      {
        "name": "哈希表",
        "idea": [
          "边扫边把见过的数记进哈希表：对每个 nums[i]，先查 target - nums[i] 在不在表里；在就直接返回两个下标，不在就把 nums[i] 和它的下标存进去。",
          "每个元素只查一次，也不会把同一个元素用两次。"
        ],
        "time": "O(n)，每个元素只扫一次，哈希表查找是 O(1)。",
        "space": "O(n)，最坏要把 n 个元素都存进哈希表。",
        "codes": {
          "cpp": "vector<int> two_sum(vector<int>& nums, int target) {\n    unordered_map<int, int> seen;\n    for (int i = 0; i < (int)nums.size(); i++) {\n        int need = target - nums[i];\n        if (seen.count(need) > 0) return {seen[need], i};\n        seen[nums[i]] = i;\n    }\n    return {};\n}\n",
          "js": "function two_sum(nums, target) {\n    const seen = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const need = target - nums[i];\n        if (seen.has(need)) return [seen.get(need), i];\n        seen.set(nums[i], i);\n    }\n    return [];\n}",
          "py": "def two_sum(nums, target):\n    seen = {}\n    for i in range(len(nums)):\n        need = target - nums[i]\n        if need in seen:\n            return [seen[need], i]\n        seen[nums[i]] = i\n    return []\n"
        }
      }
    ]
  },
  "palindrome-number": {
    "methods": [
      {
        "name": "转成字符串",
        "idea": [
          "把整数转成字符串，再反着拼一份，两份相等就是回文。",
          "负数先挡掉。"
        ],
        "time": "O(log n)，位数是 log n。",
        "space": "O(log n)，存了两份字符串。",
        "codes": {
          "cpp": "bool is_palindrome(int x) {\n    if (x < 0) return false;\n    string s = to_string(x);\n    int i = 0, j = (int)s.size() - 1;\n    while (i < j) {\n        if (s[i] != s[j]) return false;\n        i++;\n        j--;\n    }\n    return true;\n}",
          "js": "function is_palindrome(x) {\n    if (x < 0) return false;\n    const s = String(x);\n    return s === s.split('').reverse().join('');\n}",
          "py": "def is_palindrome(x):\n    if x < 0:\n        return False\n    s = str(x)\n    return s == s[::-1]"
        }
      },
      {
        "name": "反转一半数字",
        "idea": [
          "负数、以及末尾是 0 的非零数直接判不是。",
          "把后一半数字反转出来，和前一半比；位数是奇数时去掉中间那位再比。"
        ],
        "time": "O(log n)，只反转一半位数。",
        "space": "O(1)，没有额外字符串。",
        "codes": {
          "cpp": "bool is_palindrome(int x) {\n    if (x < 0 || (x % 10 == 0 && x != 0)) return false;\n    int r = 0;\n    while (x > r) {\n        r = r * 10 + x % 10;\n        x /= 10;\n    }\n    return x == r || x == r / 10;\n}",
          "js": "function is_palindrome(x) {\n    if (x < 0 || (x % 10 === 0 && x !== 0)) return false;\n    let r = 0;\n    while (x > r) {\n        r = r * 10 + (x % 10);\n        x = Math.floor(x / 10);\n    }\n    return x === r || x === Math.floor(r / 10);\n}",
          "py": "def is_palindrome(x):\n    if x < 0 or (x % 10 == 0 and x != 0):\n        return False\n    r = 0\n    while x > r:\n        r = r * 10 + x % 10\n        x = x // 10\n    return x == r or x == r // 10"
        }
      }
    ]
  },
  "valid-parentheses": {
    "methods": [
      {
        "name": "反复删成对括号",
        "idea": [
          "不停地把相邻的 ()、[]、{} 删掉，直到删不动。",
          "最后剩下空串就是合法的。"
        ],
        "time": "O(n²)，每轮至少删一对。",
        "space": "O(n)，每轮拼一份新串。",
        "codes": {
          "cpp": "bool is_valid(string s) {\n    bool changed = true;\n    while (changed) {\n        changed = false;\n        string t = \"\";\n        for (int i = 0; i < (int)s.size(); i++) {\n            if (i + 1 < (int)s.size()) {\n                string p = s.substr(i, 2);\n                if (p == \"()\" || p == \"[]\" || p == \"{}\") { i++; changed = true; continue; }\n            }\n            t = t + s[i];\n        }\n        s = t;\n    }\n    return s == \"\";\n}",
          "js": "function is_valid(s) {\n    let changed = true;\n    while (changed) {\n        changed = false;\n        let t = '';\n        for (let i = 0; i < s.length; i++) {\n            const p = s.slice(i, i + 2);\n            if (p === '()' || p === '[]' || p === '{}') { i++; changed = true; continue; }\n            t = t + s[i];\n        }\n        s = t;\n    }\n    return s === '';\n}",
          "py": "def is_valid(s):\n    changed = True\n    while changed:\n        changed = False\n        t = []\n        i = 0\n        while i < len(s):\n            if i + 1 < len(s) and s[i:i+2] in ('()', '[]', '{}'):\n                i += 2\n                changed = True\n                continue\n            t.append(s[i])\n            i += 1\n        s = ''.join(t)\n    return s == ''"
        }
      },
      {
        "name": "栈",
        "idea": [
          "左括号入栈；遇到右括号时，栈顶必须是同类型的左括号，否则不合法。",
          "扫完之后栈必须为空。"
        ],
        "time": "O(n)，每个字符进出栈各一次。",
        "space": "O(n)，全是左括号时栈最深。",
        "codes": {
          "cpp": "bool is_valid(string s) {\n    stack<char> st;\n    for (int i = 0; i < (int)s.size(); i++) {\n        char c = s[i];\n        if (c == '(' || c == '[' || c == '{') { st.push(c); continue; }\n        if (st.empty()) return false;\n        char t = st.top();\n        st.pop();\n        if (c == ')' && t != '(') return false;\n        if (c == ']' && t != '[') return false;\n        if (c == '}' && t != '{') return false;\n    }\n    return st.empty();\n}\n",
          "js": "function is_valid(s) {\n    const st = [];\n    const pair = { ')': '(', ']': '[', '}': '{' };\n    for (const c of s) {\n        if (c === '(' || c === '[' || c === '{') { st.push(c); continue; }\n        if (!st.length || st.pop() !== pair[c]) return false;\n    }\n    return st.length === 0;\n}",
          "py": "def is_valid(s):\n    pairs = {\")\": \"(\", \"]\": \"[\", \"}\": \"{\"}\n    stack = []\n    for ch in s:\n        if ch in \"([{\":\n            stack.append(ch)\n        elif ch in pairs:\n            if not stack or stack[-1] != pairs[ch]:\n                return False\n            stack.pop()\n        else:\n            return False\n    return len(stack) == 0\n"
        }
      }
    ]
  },
  "merge-sorted-array": {
    "methods": [
      {
        "name": "拼起来再排序",
        "idea": [
          "把两个数组合成一个，直接排序。",
          "最容易想到，代价是排序的 O((m+n) log(m+n))。"
        ],
        "time": "O((m + n) log(m + n))，排序。",
        "space": "O(m + n)，拼出来的数组。",
        "codes": {
          "cpp": "vector<int> merge_sorted(vector<int>& a, vector<int>& b) {\n    vector<int> r = a;\n    for (int i = 0; i < (int)b.size(); i++) r.push_back(b[i]);\n    sort(r.begin(), r.end());\n    return r;\n}",
          "js": "function merge_sorted(a, b) {\n    return a.concat(b).sort((x, y) => x - y);\n}",
          "py": "def merge_sorted(a, b):\n    return sorted(a + b)"
        }
      },
      {
        "name": "双指针",
        "idea": [
          "两个指针各扫一个数组，谁小就把谁放进结果，然后那个指针往前走。",
          "一个数组先走完时，把另一个剩下的整段接上。"
        ],
        "time": "O(m + n)，两个数组各扫一遍。",
        "space": "O(m + n)，结果数组。",
        "codes": {
          "cpp": "vector<int> merge_sorted(vector<int>& a, vector<int>& b) {\n    vector<int> res;\n    int i = 0, j = 0;\n    while (i < (int)a.size() && j < (int)b.size()) {\n        if (a[i] <= b[j]) { res.push_back(a[i]); i++; }\n        else { res.push_back(b[j]); j++; }\n    }\n    while (i < (int)a.size()) { res.push_back(a[i]); i++; }\n    while (j < (int)b.size()) { res.push_back(b[j]); j++; }\n    return res;\n}\n",
          "js": "function merge_sorted(a, b) {\n    const out = [];\n    let i = 0, j = 0;\n    while (i < a.length && j < b.length) {\n        if (a[i] <= b[j]) out.push(a[i++]);\n        else out.push(b[j++]);\n    }\n    while (i < a.length) out.push(a[i++]);\n    while (j < b.length) out.push(b[j++]);\n    return out;\n}",
          "py": "def merge_sorted(nums1, nums2):\n    i = 0\n    j = 0\n    out = []\n    while i < len(nums1) and j < len(nums2):\n        if nums1[i] <= nums2[j]:\n            out.append(nums1[i])\n            i += 1\n        else:\n            out.append(nums2[j])\n            j += 1\n    while i < len(nums1):\n        out.append(nums1[i])\n        i += 1\n    while j < len(nums2):\n        out.append(nums2[j])\n        j += 1\n    return out\n"
        }
      }
    ]
  },
  "binary-search": {
    "methods": [
      {
        "name": "线性扫描",
        "idea": [
          "从头到尾扫一遍，找到就返回下标。",
          "没利用「数组已排序」这个条件。"
        ],
        "time": "O(n)，扫一遍。",
        "space": "O(1)。",
        "codes": {
          "cpp": "int binary_search(vector<int>& nums, int target) {\n    for (int i = 0; i < (int)nums.size(); i++)\n        if (nums[i] == target) return i;\n    return -1;\n}",
          "js": "function binary_search(nums, target) {\n    for (let i = 0; i < nums.length; i++)\n        if (nums[i] === target) return i;\n    return -1;\n}",
          "py": "def binary_search(nums, target):\n    for i in range(len(nums)):\n        if nums[i] == target:\n            return i\n    return -1"
        }
      },
      {
        "name": "二分查找",
        "idea": [
          "维护闭区间 [lo, hi]，每次取中点跟 target 比：小了就把 lo 往右挪，大了就把 hi 往左挪。",
          "lo 越过 hi 还没找到就返回 -1。"
        ],
        "time": "O(log n)，每次砍掉一半。",
        "space": "O(1)。",
        "codes": {
          "cpp": "int binary_search(vector<int>& nums, int target) {\n    int lo = 0, hi = (int)nums.size() - 1;\n    while (lo <= hi) {\n        int mid = (lo + hi) / 2;\n        if (nums[mid] == target) return mid;\n        if (nums[mid] < target) lo = mid + 1;\n        else hi = mid - 1;\n    }\n    return -1;\n}\n",
          "js": "function binary_search(nums, target) {\n    let lo = 0, hi = nums.length - 1;\n    while (lo <= hi) {\n        const mid = (lo + hi) >> 1;\n        if (nums[mid] === target) return mid;\n        if (nums[mid] < target) lo = mid + 1;\n        else hi = mid - 1;\n    }\n    return -1;\n}",
          "py": "def binary_search(nums, target):\n    lo = 0\n    hi = len(nums) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1\n"
        }
      }
    ]
  },
  "climb-stairs": {
    "methods": [
      {
        "name": "递归枚举",
        "idea": [
          "到第 n 级只能从 n-1 或 n-2 上来，直接按定义递归。",
          "大量重复计算，n 一大就跑不动。"
        ],
        "time": "O(2^n)，每层分两支。",
        "space": "O(n)，递归栈。",
        "codes": {
          "cpp": "int climb(int n) {\n    if (n <= 2) return n;\n    return climb(n - 1) + climb(n - 2);\n}\nint climb_stairs(int n) { return climb(n); }",
          "js": "function climb(n) {\n    if (n <= 2) return n;\n    return climb(n - 1) + climb(n - 2);\n}\nfunction climb_stairs(n) { return climb(n); }",
          "py": "def climb(n):\n    if n <= 2:\n        return n\n    return climb(n - 1) + climb(n - 2)\ndef climb_stairs(n):\n    return climb(n)"
        }
      },
      {
        "name": "动态规划",
        "idea": [
          "dp[i] = dp[i-1] + dp[i-2]，只留两个变量滚动。"
        ],
        "time": "O(n)，从 3 递推到 n。",
        "space": "O(1)，只留两个变量。",
        "codes": {
          "cpp": "int climb_stairs(int n) {\n    if (n <= 2) return n;\n    vector<int> dp(n + 1, 0);\n    dp[1] = 1;\n    dp[2] = 2;\n    for (int i = 3; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];\n    return dp[n];\n}\n",
          "js": "function climb_stairs(n) {\n    if (n <= 2) return n;\n    let a = 1, b = 2;\n    for (let i = 3; i <= n; i++) {\n        const c = a + b;\n        a = b;\n        b = c;\n    }\n    return b;\n}",
          "py": "def climb_stairs(n):\n    if n <= 2:\n        return n\n    a = 1\n    b = 2\n    for i in range(3, n + 1):\n        c = a + b\n        a = b\n        b = c\n    return b\n"
        }
      }
    ]
  },
  "max-subarray": {
    "methods": [
      {
        "name": "枚举所有子数组",
        "idea": [
          "枚举起点 i 和终点 j，把区间和累加起来，取最大。"
        ],
        "time": "O(n²)，两层循环。",
        "space": "O(1)。",
        "codes": {
          "cpp": "int max_subarray(vector<int>& nums) {\n    int best = nums[0];\n    for (int i = 0; i < (int)nums.size(); i++) {\n        int sum = 0;\n        for (int j = i; j < (int)nums.size(); j++) {\n            sum += nums[j];\n            if (sum > best) best = sum;\n        }\n    }\n    return best;\n}",
          "js": "function max_subarray(nums) {\n    let best = nums[0];\n    for (let i = 0; i < nums.length; i++) {\n        let sum = 0;\n        for (let j = i; j < nums.length; j++) {\n            sum += nums[j];\n            if (sum > best) best = sum;\n        }\n    }\n    return best;\n}",
          "py": "def max_subarray(nums):\n    best = nums[0]\n    for i in range(len(nums)):\n        s = 0\n        for j in range(i, len(nums)):\n            s += nums[j]\n            if s > best:\n                best = s\n    return best"
        }
      },
      {
        "name": "Kadane",
        "idea": [
          "cur 表示「以当前元素结尾的最大和」：要么接着前面，要么从自己重新开始，取大的那个。",
          "best 记住过程中出现过的最大的 cur。"
        ],
        "time": "O(n)，扫一遍。",
        "space": "O(1)。",
        "codes": {
          "cpp": "int max_subarray(vector<int>& nums) {\n    int best = nums[0], cur = nums[0];\n    for (int i = 1; i < (int)nums.size(); i++) {\n        cur = max(nums[i], cur + nums[i]);\n        best = max(best, cur);\n    }\n    return best;\n}\n",
          "js": "function max_subarray(nums) {\n    let best = nums[0], cur = nums[0];\n    for (let i = 1; i < nums.length; i++) {\n        cur = Math.max(nums[i], cur + nums[i]);\n        best = Math.max(best, cur);\n    }\n    return best;\n}",
          "py": "def max_subarray(nums):\n    best = nums[0]\n    cur = nums[0]\n    for x in nums[1:]:\n        if cur + x > x:\n            cur = cur + x\n        else:\n            cur = x\n        if cur > best:\n            best = cur\n    return best\n"
        }
      }
    ]
  },
  "longest-substring": {
    "methods": [
      {
        "name": "枚举所有子串",
        "idea": [
          "枚举起点，往后扩，遇到重复字符就停；过程中记最大长度。"
        ],
        "time": "O(n²)，每个起点往后扫。",
        "space": "O(1)，字符集固定。",
        "codes": {
          "cpp": "int length_of_longest_substring(string s) {\n    int best = 0;\n    for (int i = 0; i < (int)s.size(); i++) {\n        set<char> seen;\n        for (int j = i; j < (int)s.size(); j++) {\n            if (seen.count(s[j]) > 0) break;\n            seen.insert(s[j]);\n            if (j - i + 1 > best) best = j - i + 1;\n        }\n    }\n    return best;\n}",
          "js": "function length_of_longest_substring(s) {\n    let best = 0;\n    for (let i = 0; i < s.length; i++) {\n        const seen = new Set();\n        for (let j = i; j < s.length; j++) {\n            if (seen.has(s[j])) break;\n            seen.add(s[j]);\n            if (j - i + 1 > best) best = j - i + 1;\n        }\n    }\n    return best;\n}",
          "py": "def length_of_longest_substring(s):\n    best = 0\n    for i in range(len(s)):\n        seen = set()\n        for j in range(i, len(s)):\n            if s[j] in seen:\n                break\n            seen.add(s[j])\n            if j - i + 1 > best:\n                best = j - i + 1\n    return best"
        }
      },
      {
        "name": "滑动窗口",
        "idea": [
          "last[c] 记字符 c 上一次出现的位置。窗口右端一直往前走；遇到重复字符时，把左端跳到「上次出现位置 + 1」。",
          "窗口长度取过程中最大的那个。"
        ],
        "time": "O(n)，右端只往前走。",
        "space": "O(1)，字符集固定 128 个。",
        "codes": {
          "cpp": "int length_of_longest_substring(string s) {\n    vector<int> last(128, -1);\n    int best = 0, start = 0;\n    for (int i = 0; i < (int)s.size(); i++) {\n        int c = (int)s[i];\n        if (last[c] >= start) start = last[c] + 1;\n        last[c] = i;\n        best = max(best, i - start + 1);\n    }\n    return best;\n}\n",
          "js": "function length_of_longest_substring(s) {\n    const last = new Array(128).fill(-1);\n    let best = 0, start = 0;\n    for (let i = 0; i < s.length; i++) {\n        const c = s.charCodeAt(i);\n        if (last[c] >= start) start = last[c] + 1;\n        last[c] = i;\n        best = Math.max(best, i - start + 1);\n    }\n    return best;\n}",
          "py": "def length_of_longest_substring(s):\n    last = {}\n    left = 0\n    best = 0\n    for i in range(len(s)):\n        ch = s[i]\n        if ch in last and last[ch] >= left:\n            left = last[ch] + 1\n        last[ch] = i\n        if i - left + 1 > best:\n            best = i - left + 1\n    return best\n"
        }
      }
    ]
  },
  "search-insert": {
    "methods": [
      {
        "name": "线性扫描",
        "idea": [
          "从左往右找第一个大于等于 target 的位置，那就是插入点。",
          "都没找到就插在末尾。"
        ],
        "time": "O(n)。",
        "space": "O(1)。",
        "codes": {
          "cpp": "int search_insert(vector<int>& nums, int target) {\n    for (int i = 0; i < (int)nums.size(); i++)\n        if (nums[i] >= target) return i;\n    return (int)nums.size();\n}",
          "js": "function search_insert(nums, target) {\n    for (let i = 0; i < nums.length; i++)\n        if (nums[i] >= target) return i;\n    return nums.length;\n}",
          "py": "def search_insert(nums, target):\n    for i in range(len(nums)):\n        if nums[i] >= target:\n            return i\n    return len(nums)"
        }
      },
      {
        "name": "二分找插入点",
        "idea": [
          "二分找第一个大于等于 target 的位置：它在就返回下标，不在就是应该插入的位置。",
          "区间写成左闭右开 [lo, hi)，循环结束时 lo 就是答案。"
        ],
        "time": "O(log n)，每次砍掉一半。",
        "space": "O(1)。",
        "codes": {
          "cpp": "int search_insert(vector<int>& nums, int target) {\n    int lo = 0, hi = (int)nums.size();\n    while (lo < hi) {\n        int mid = (lo + hi) / 2;\n        if (nums[mid] < target) lo = mid + 1;\n        else hi = mid;\n    }\n    return lo;\n}\n",
          "js": "function search_insert(nums, target) {\n    let lo = 0, hi = nums.length;\n    while (lo < hi) {\n        const mid = (lo + hi) >> 1;\n        if (nums[mid] < target) lo = mid + 1;\n        else hi = mid;\n    }\n    return lo;\n}",
          "py": "def search_insert(nums, target):\n    lo = 0\n    hi = len(nums)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if nums[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo\n"
        }
      }
    ]
  },
  "move-zeroes": {
    "methods": [
      {
        "name": "冒泡把 0 往后换",
        "idea": [
          "相邻两个数里前面是 0 就交换，像冒泡一样把 0 一路换到后面。"
        ],
        "time": "O(n²)，两层循环。",
        "space": "O(1)，原地换。",
        "codes": {
          "cpp": "vector<int> move_zeroes(vector<int>& nums) {\n    for (int i = 0; i < (int)nums.size(); i++)\n        for (int j = 0; j + 1 < (int)nums.size() - i; j++)\n            if (nums[j] == 0) swap(nums[j], nums[j + 1]);\n    return nums;\n}",
          "js": "function move_zeroes(nums) {\n    for (let i = 0; i < nums.length; i++)\n        for (let j = 0; j + 1 < nums.length - i; j++)\n            if (nums[j] === 0) {\n                const t = nums[j]; nums[j] = nums[j + 1]; nums[j + 1] = t;\n            }\n    return nums;\n}",
          "py": "def move_zeroes(nums):\n    nums = list(nums)\n    for i in range(len(nums)):\n        for j in range(len(nums) - i - 1):\n            if nums[j] == 0:\n                nums[j], nums[j+1] = nums[j+1], nums[j]\n    return nums"
        }
      },
      {
        "name": "双指针",
        "idea": [
          "写指针 w 指向下一个要填的位置，读指针扫一遍：遇到非零就写到 w 并让 w 前进。",
          "扫完把 w 之后的格子全部填 0。"
        ],
        "time": "O(n)，扫一遍。",
        "space": "O(1)，原地改。",
        "codes": {
          "cpp": "vector<int> move_zeroes(vector<int>& nums) {\n    vector<int> res;\n    int zeros = 0;\n    for (int i = 0; i < (int)nums.size(); i++) {\n        if (nums[i] == 0) zeros++;\n        else res.push_back(nums[i]);\n    }\n    for (int i = 0; i < zeros; i++) res.push_back(0);\n    return res;\n}\n",
          "js": "function move_zeroes(nums) {\n    const out = [];\n    let zeros = 0;\n    for (const x of nums) {\n        if (x === 0) zeros++;\n        else out.push(x);\n    }\n    for (let i = 0; i < zeros; i++) out.push(0);\n    return out;\n}",
          "py": "def move_zeroes(nums):\n    out = []\n    zeros = 0\n    for x in nums:\n        if x == 0:\n            zeros += 1\n        else:\n            out.append(x)\n    for i in range(zeros):\n        out.append(0)\n    return out\n"
        }
      }
    ]
  },
  "merge-intervals": {
    "methods": [
      {
        "name": "两两合并",
        "idea": [
          "反复找任意两个重叠的区间，把它们并成一个，直到没有重叠为止。",
          "最后按起点排一下序。"
        ],
        "time": "O(n²)，每轮都要两两比。",
        "space": "O(n)。",
        "codes": {
          "cpp": "vector<vector<int>> merge_intervals(vector<vector<int>>& intervals) {\n    vector<vector<int>> r = intervals;\n    bool changed = true;\n    while (changed) {\n        changed = false;\n        for (int i = 0; i < (int)r.size() && !changed; i++) {\n            for (int j = i + 1; j < (int)r.size(); j++) {\n                if (r[i][0] <= r[j][1] && r[j][0] <= r[i][1]) {\n                    r[i][0] = min(r[i][0], r[j][0]);\n                    r[i][1] = max(r[i][1], r[j][1]);\n                    r.erase(r.begin() + j);\n                    changed = true;\n                    break;\n                }\n            }\n        }\n    }\n    sort(r.begin(), r.end(), [](vector<int>& a, vector<int>& b) { return a[0] < b[0]; });\n    return r;\n}",
          "js": "function merge_intervals(intervals) {\n    const r = intervals.map((x) => x.slice());\n    let changed = true;\n    while (changed) {\n        changed = false;\n        for (let i = 0; i < r.length && !changed; i++) {\n            for (let j = i + 1; j < r.length; j++) {\n                if (r[i][0] <= r[j][1] && r[j][0] <= r[i][1]) {\n                    r[i][0] = Math.min(r[i][0], r[j][0]);\n                    r[i][1] = Math.max(r[i][1], r[j][1]);\n                    r.splice(j, 1);\n                    changed = true;\n                    break;\n                }\n            }\n        }\n    }\n    return r.sort((a, b) => a[0] - b[0]);\n}",
          "py": "def merge_intervals(intervals):\n    r = [list(x) for x in intervals]\n    changed = True\n    while changed:\n        changed = False\n        i = 0\n        while i < len(r) and not changed:\n            j = i + 1\n            while j < len(r):\n                if r[i][0] <= r[j][1] and r[j][0] <= r[i][1]:\n                    r[i][0] = min(r[i][0], r[j][0])\n                    r[i][1] = max(r[i][1], r[j][1])\n                    r.pop(j)\n                    changed = True\n                    break\n                j += 1\n            i += 1\n    r.sort(key=lambda x: x[0])\n    return r"
        }
      },
      {
        "name": "排序后合并",
        "idea": [
          "先按区间起点排序，再从左往右扫：当前区间的起点不大于结果里最后一个区间的终点，就把它并进去；否则另起一段。"
        ],
        "time": "O(n log n)，排序占大头。",
        "space": "O(n)。",
        "codes": {
          "cpp": "vector<vector<int>> merge_intervals(vector<vector<int>>& intervals) {\n    vector<vector<int>> res;\n    if (intervals.empty()) return res;\n    sort(intervals.begin(), intervals.end(), [](vector<int>& a, vector<int>& b) { return a[0] < b[0]; });\n    res.push_back(intervals[0]);\n    for (int i = 1; i < (int)intervals.size(); i++) {\n        if (intervals[i][0] <= res.back()[1]) {\n            if (intervals[i][1] > res.back()[1]) res.back()[1] = intervals[i][1];\n        } else {\n            res.push_back(intervals[i]);\n        }\n    }\n    return res;\n}\n",
          "js": "function merge_intervals(intervals) {\n    if (!intervals.length) return [];\n    const sorted = intervals.slice().sort((a, b) => a[0] - b[0]);\n    const out = [sorted[0].slice()];\n    for (let i = 1; i < sorted.length; i++) {\n        const cur = sorted[i], last = out[out.length - 1];\n        if (cur[0] <= last[1]) last[1] = Math.max(last[1], cur[1]);\n        else out.push(cur.slice());\n    }\n    return out;\n}",
          "py": "def merge_intervals(intervals):\n    if not intervals:\n        return []\n    items = sorted(intervals, key=lambda x: x[0])\n    out = []\n    for a, b in items:\n        if out and a <= out[-1][1]:\n            if b > out[-1][1]:\n                out[-1][1] = b\n        else:\n            out.append([a, b])\n    return out\n"
        }
      }
    ]
  },
  "trapping-rain-water": {
    "methods": [
      {
        "name": "逐格算左右最高",
        "idea": [
          "对每一格，往左找最高、往右找最高，能接的水就是 min(左, 右) - 自己高度。"
        ],
        "time": "O(n²)，每格都要往两边扫。",
        "space": "O(1)。",
        "codes": {
          "cpp": "int trap(vector<int>& h) {\n    int n = (int)h.size();\n    int ans = 0;\n    for (int i = 0; i < n; i++) {\n        int l = 0, r = 0;\n        for (int j = 0; j <= i; j++) l = max(l, h[j]);\n        for (int j = i; j < n; j++) r = max(r, h[j]);\n        ans += min(l, r) - h[i];\n    }\n    return ans;\n}",
          "js": "function trap(h) {\n    const n = h.length;\n    let ans = 0;\n    for (let i = 0; i < n; i++) {\n        let l = 0, r = 0;\n        for (let j = 0; j <= i; j++) l = Math.max(l, h[j]);\n        for (let j = i; j < n; j++) r = Math.max(r, h[j]);\n        ans += Math.min(l, r) - h[i];\n    }\n    return ans;\n}",
          "py": "def trap(h):\n    n = len(h)\n    ans = 0\n    for i in range(n):\n        l = 0\n        r = 0\n        for j in range(i + 1):\n            l = max(l, h[j])\n        for j in range(i, n):\n            r = max(r, h[j])\n        ans += min(l, r) - h[i]\n    return ans"
        }
      },
      {
        "name": "前后缀最大值",
        "idea": [
          "每个位置能接的水 = min(左边最高的柱子, 右边最高的柱子) - 自己的高度。",
          "先从左扫一遍记下前缀最大，再从右扫一遍记下后缀最大，最后逐格加起来。"
        ],
        "time": "O(n)，前后各扫一遍。",
        "space": "O(n)，两个辅助数组。",
        "codes": {
          "cpp": "int trap(vector<int>& h) {\n    int n = (int)h.size();\n    if (n == 0) return 0;\n    vector<int> left(n, 0), right(n, 0);\n    left[0] = h[0];\n    for (int i = 1; i < n; i++) left[i] = max(left[i - 1], h[i]);\n    right[n - 1] = h[n - 1];\n    for (int i = n - 2; i >= 0; i--) right[i] = max(right[i + 1], h[i]);\n    int ans = 0;\n    for (int i = 0; i < n; i++) ans += min(left[i], right[i]) - h[i];\n    return ans;\n}\n",
          "js": "function trap(height) {\n    const n = height.length;\n    if (!n) return 0;\n    const left = new Array(n).fill(0), right = new Array(n).fill(0);\n    left[0] = height[0];\n    for (let i = 1; i < n; i++) left[i] = Math.max(left[i - 1], height[i]);\n    right[n - 1] = height[n - 1];\n    for (let i = n - 2; i >= 0; i--) right[i] = Math.max(right[i + 1], height[i]);\n    let ans = 0;\n    for (let i = 0; i < n; i++) ans += Math.min(left[i], right[i]) - height[i];\n    return ans;\n}",
          "py": "def trap(height):\n    if not height:\n        return 0\n    left = 0\n    right = len(height) - 1\n    left_max = 0\n    right_max = 0\n    water = 0\n    while left < right:\n        if height[left] < height[right]:\n            if height[left] >= left_max:\n                left_max = height[left]\n            else:\n                water += left_max - height[left]\n            left += 1\n        else:\n            if height[right] >= right_max:\n                right_max = height[right]\n            else:\n                water += right_max - height[right]\n            right -= 1\n    return water\n"
        }
      }
    ]
  },
  "longest-valid-parentheses": {
    "methods": [
      {
        "name": "枚举起点",
        "idea": [
          "枚举子串起点，往后扫并记括号平衡；平衡变负就停，归零就更新答案。"
        ],
        "time": "O(n²)，每个起点扫一遍。",
        "space": "O(1)。",
        "codes": {
          "cpp": "int longest_valid_parentheses(string s) {\n    int best = 0;\n    for (int i = 0; i < (int)s.size(); i++) {\n        int bal = 0;\n        for (int j = i; j < (int)s.size(); j++) {\n            if (s[j] == '(') bal++;\n            else bal--;\n            if (bal < 0) break;\n            if (bal == 0 && j - i + 1 > best) best = j - i + 1;\n        }\n    }\n    return best;\n}",
          "js": "function longest_valid_parentheses(s) {\n    let best = 0;\n    for (let i = 0; i < s.length; i++) {\n        let bal = 0;\n        for (let j = i; j < s.length; j++) {\n            if (s[j] === '(') bal++; else bal--;\n            if (bal < 0) break;\n            if (bal === 0 && j - i + 1 > best) best = j - i + 1;\n        }\n    }\n    return best;\n}",
          "py": "def longest_valid_parentheses(s):\n    best = 0\n    for i in range(len(s)):\n        bal = 0\n        for j in range(i, len(s)):\n            if s[j] == '(':\n                bal += 1\n            else:\n                bal -= 1\n            if bal < 0:\n                break\n            if bal == 0 and j - i + 1 > best:\n                best = j - i + 1\n    return best"
        }
      },
      {
        "name": "栈 + 哨兵",
        "idea": [
          "栈里存下标，先压一个 -1 当哨兵。遇到左括号就压下标；遇到右括号就弹一个。",
          "弹完栈空了就把这个右括号的下标压进去当新哨兵；否则当前长度就是 i 减去栈顶。"
        ],
        "time": "O(n)，每个字符进出栈各一次。",
        "space": "O(n)。",
        "codes": {
          "cpp": "int longest_valid_parentheses(string s) {\n    stack<int> st;\n    st.push(-1);\n    int best = 0;\n    for (int i = 0; i < (int)s.size(); i++) {\n        if (s[i] == '(') { st.push(i); continue; }\n        st.pop();\n        if (st.empty()) st.push(i);\n        else best = max(best, i - st.top());\n    }\n    return best;\n}\n",
          "js": "function longest_valid_parentheses(s) {\n    const st = [-1];\n    let best = 0;\n    for (let i = 0; i < s.length; i++) {\n        if (s[i] === '(') { st.push(i); continue; }\n        st.pop();\n        if (!st.length) st.push(i);\n        else best = Math.max(best, i - st[st.length - 1]);\n    }\n    return best;\n}",
          "py": "def longest_valid_parentheses(s):\n    stack = [-1]\n    best = 0\n    for i in range(len(s)):\n        if s[i] == \"(\":\n            stack.append(i)\n        else:\n            stack.pop()\n            if not stack:\n                stack.append(i)\n            elif i - stack[-1] > best:\n                best = i - stack[-1]\n    return best\n"
        }
      }
    ]
  }
};
