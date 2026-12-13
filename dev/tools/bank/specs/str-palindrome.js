/* 喵站 · 题库 spec · 字符串 / 回文 25 题
 *
 * 覆盖：回文判断（严格 / 忽略非字母数字）、最长回文子串与子序列、回文子串 / 子序列计数、
 *       回文前缀后缀、最短回文构造、回文分割（最少刀数 / 方案数 / 全部方案）、
 *       最少插入替换、删除一个字符、区间查询、循环移位、重排构造等。
 * 出题口径见 dev/tools/bank/README.md；自检命令：
 *   node dev/tools/bank/check.js dev/tools/bank/specs/str-palindrome.js
 */
const TOPIC = "字符串";

/* 用随机生成的一半加镜像，造一个长度为 n 的回文串 */
function palFrom(r, n, chars) {
  const half = r.str(Math.floor(n / 2), chars || "abc");
  let tail = "";
  for (let k = half.length - 1; k >= 0; k--) tail += half[k];
  return half + (n % 2 === 1 ? r.str(1, chars || "abc") : "") + tail;
}

/* 在字符串里随机插入一些空格和标点，用来考「忽略非字母数字」 */
function sprinklePunct(r, s) {
  const punct = [" ", ",", ".", "!"];
  let out = "";
  for (let k = 0; k < s.length; k++) {
    if (r.next() < 0.3) out += r.pick(punct);
    out += s[k];
  }
  if (r.next() < 0.3) out += r.pick(punct);
  return out;
}

module.exports = {
  topic: TOPIC,
  problems: [
    /* ---------------- 1. 严格逐字符判断回文 ---------------- */
    {
      id: "sp-strict-palindrome",
      title: "严格逐字符判断回文",
      difficulty: "简单",
      fn: "is_strict_palindrome",
      params: [["s", "string"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，判断它是不是**回文串**：从左往右读和从右往左读完全一样。空串也视为回文串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["aba 从两边往中间读都是 a、b，是回文串。", "ab 反过来是 ba，不是回文串。", "空串没有字符，视为回文串。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 2 === 0) return [r.str(n, "abc")];
        return [palFrom(r, n, "abc")];
      },
      edges: [
        ["aba"],
        ["ab"],
        [""],
        ["a"],
        ["abccba"]
      ],
      cpp: `bool is_strict_palindrome(string& s) {
    // 左右两个指针向中间夹，逐字符比较
    int i = 0, j = s.size() - 1;
    while (i < j) {
        if (s[i] != s[j]) return false;
        i++;
        j--;
    }
    return true;
}`,
      py: `def is_strict_palindrome(s):
    # 左右两个指针向中间夹，逐字符比较
    i, j = 0, len(s) - 1
    while i < j:
        if s[i] != s[j]:
            return False
        i += 1
        j -= 1
    return True`,
      idea: ["用两个指针分别指向开头和结尾，每次都比较这对字符。", "任意一对不相等就说明不是回文；指针相遇时全部相等，就是回文串。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "双指针"
    },

    /* ---------------- 2. 去掉非字母数字后判回文 ---------------- */
    {
      id: "sp-alnum-palindrome",
      title: "去掉空格标点后判回文",
      difficulty: "简单",
      fn: "is_alnum_palindrome",
      params: [["s", "string"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个字符串 `s`，其中只可能出现**小写字母、数字、空格和常见标点**。请只保留小写字母和数字（空格、逗号、句号、叹号都忽略），再判断剩下的内容是不是回文串。忽略后为空也视为回文串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母、数字、空格和 , . ! 四种符号"],
      notes: ["去掉逗号后是 aabaa，是回文串。", "去掉空格后还是 aba，是回文串。", "去掉标点后是 ab，不是回文串。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const base = i % 2 === 0 ? r.str(n, "ab01") : palFrom(r, n, "ab01");
        return [sprinklePunct(r, base)];
      },
      edges: [
        ["a,a,b,a,a"],
        ["a b a"],
        ["ab!"],
        ["1 2 a 2 1"],
        [""]
      ],
      cpp: `bool is_alnum_char(char c) {
    // 只把数字和小写字母当作需要比较的字符
    return (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9');
}

bool is_alnum_palindrome(string& s) {
    // 先把字母数字按原顺序收集起来，再判断这个新串是不是回文
    string t = "";
    for (char c : s) {
        if (is_alnum_char(c)) t = t + c;
    }
    int i = 0, j = t.size() - 1;
    while (i < j) {
        if (t[i] != t[j]) return false;
        i++;
        j--;
    }
    return true;
}`,
      py: `def is_alnum_palindrome(s):
    # 先把数字和小写字母按原顺序收集起来
    t = ""
    for c in s:
        if ("a" <= c and c <= "z") or ("0" <= c and c <= "9"):
            t += c
    # 再判断收集后的串是不是回文
    i, j = 0, len(t) - 1
    while i < j:
        if t[i] != t[j]:
            return False
        i += 1
        j -= 1
    return True`,
      idea: ["第一步过滤：只保留小写字母和数字，得到「有效内容」。", "第二步就是普通的回文判断，用双指针向中间夹即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "先过滤再双指针"
    },

    /* ---------------- 3. 最长回文子串本身 ---------------- */
    {
      id: "sp-longest-pal-substring",
      title: "最长回文子串本身",
      difficulty: "中等",
      fn: "longest_pal_substring",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，返回它最长的回文子串。如果有多个长度相同的最长回文子串，返回**最靠左**的那一个。子串必须连续。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母"],
      notes: ["bab 和 aba 都是最长回文子串，长度同为 3，取最靠左的 bab。", "最长回文子串是 bb。", "只有一个字符，答案就是它本身。"],
      gen: function (r, i) {
        if (i % 2 === 0) {
          const n = r.int(1, 100);
          return [r.str(n, "abc")];
        }
        const pre = r.str(r.int(0, 20), "ab");
        const mid = palFrom(r, r.int(1, 40), "abc");
        const suf = r.str(r.int(0, 20), "ab");
        return [pre + mid + suf];
      },
      edges: [
        ["babad"],
        ["cbbd"],
        ["a"],
        ["racecar"],
        ["aaaa"]
      ],
      cpp: `string longest_pal_substring(string& s) {
    // 以每个位置（以及每对相邻间隙）为中心向两边扩，记录最长的回文子串
    int n = s.size();
    int bestStart = 0, bestLen = 1;
    for (int c = 0; c < n; c++) {
        // 奇数长度：中心是字符 c
        int l = c, r = c;
        while (l >= 0 && r < n && s[l] == s[r]) { l--; r++; }
        if (r - l - 1 > bestLen) { bestLen = r - l - 1; bestStart = l + 1; }
        // 偶数长度：中心在 c 和 c+1 之间
        l = c;
        r = c + 1;
        while (l >= 0 && r < n && s[l] == s[r]) { l--; r++; }
        if (r - l - 1 > bestLen) { bestLen = r - l - 1; bestStart = l + 1; }
    }
    return s.substr(bestStart, bestLen);
}`,
      py: `def longest_pal_substring(s):
    # 以每个位置（以及每对相邻间隙）为中心向两边扩
    n = len(s)
    best_start, best_len = 0, 1
    for c in range(n):
        # 奇数长度：中心是字符 c
        l, r = c, c
        while l >= 0 and r < n and s[l] == s[r]:
            l -= 1
            r += 1
        if r - l - 1 > best_len:
            best_len = r - l - 1
            best_start = l + 1
        # 偶数长度：中心在 c 和 c+1 之间
        l, r = c, c + 1
        while l >= 0 and r < n and s[l] == s[r]:
            l -= 1
            r += 1
        if r - l - 1 > best_len:
            best_len = r - l - 1
            best_start = l + 1
    return s[best_start:best_start + best_len]`,
      idea: ["枚举所有可能的回文中心：每个字符是一个奇数长度中心，每对相邻字符之间是一个偶数长度中心。", "从中心向两边扩展，直到字符不相等为止；用严格大于更新最长长度，保证平局时留下最靠左的子串。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "中心扩展"
    },

    /* ---------------- 4. 最长回文子序列长度 ---------------- */
    {
      id: "sp-longest-pal-subseq-len",
      title: "最长回文子序列长度",
      difficulty: "中等",
      fn: "longest_pal_subseq_len",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，返回它最长回文**子序列**的长度。子序列可以跳过若干字符，但剩下的字符必须保持原来的相对顺序。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母"],
      notes: ["跳过中间的连续字符，可以取到回文子序列 bbbb，长度 4。", "最长回文子序列是 bb，长度 2。", "只有一个字符，长度 1。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 3 === 0) return [r.str(n, "abc")];
        if (i % 3 === 1) return [palFrom(r, n, "abc")];
        const c = r.pick(["a", "b", "ab"]);
        let s = "";
        for (let k = 0; k < n; k++) s += c[k % c.length];
        return [s];
      },
      edges: [
        ["bbbab"],
        ["cbbd"],
        ["a"],
        ["abcde"],
        ["aaaa"]
      ],
      cpp: `int longest_pal_subseq_len(string& s) {
    // 区间 DP：dp[i*n+j] 表示 s[i..j] 的最长回文子序列长度
    int n = s.size();
    vector<int> dp(n * n, 0);
    for (int i = 0; i < n; i++) dp[i * n + i] = 1;
    for (int len = 2; len <= n; len++) {
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            if (s[i] == s[j]) {
                // 两端相等，可以一起放进回文子序列
                dp[i * n + j] = dp[(i + 1) * n + (j - 1)] + 2;
            } else {
                // 至少舍弃一端，取两种情况的较大值
                int a = dp[(i + 1) * n + j];
                int b = dp[i * n + (j - 1)];
                dp[i * n + j] = a > b ? a : b;
            }
        }
    }
    return dp[n - 1];
}`,
      py: `def longest_pal_subseq_len(s):
    # 区间 DP：dp[i][j] 表示 s[i..j] 的最长回文子序列长度（这里压成一维数组）
    n = len(s)
    dp = [0] * (n * n)
    for i in range(n):
        dp[i * n + i] = 1
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            if s[i] == s[j]:
                dp[i * n + j] = dp[(i + 1) * n + (j - 1)] + 2
            else:
                a = dp[(i + 1) * n + j]
                b = dp[i * n + (j - 1)]
                dp[i * n + j] = a if a > b else b
    return dp[n - 1]`,
      idea: ["区间 DP：`dp[i][j]` 表示子串 `s[i..j]` 的最长回文子序列长度。", "若两端字符相同，就一起用上，长度等于中间区间加 2；否则至少舍掉一端，取两种情况的较大值。"],
      time: "O(n^2)",
      space: "O(n^2)",
      methodName: "区间 DP"
    },

    /* ---------------- 5. 回文子序列的个数 ---------------- */
    {
      id: "sp-count-pal-subseq",
      title: "回文子序列的个数",
      difficulty: "困难",
      fn: "count_pal_subseq",
      params: [["s", "string"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，统计它有多少个**非空回文子序列**。不同的下标选择即使取出的字符相同也算不同方案。",
      constraints: ["1 <= s.length <= 30", "s 只含小写字母"],
      notes: ["选一个 a 有 3 种，选 two 个 a 有 3 种，aaa 本身 1 种，共 7 个。", "一个字符 a 贡献 2 个，两个字符 aa 贡献 1 个，共 3 个。", "a 和 b 各自单独成回文，共 2 个。"],
      gen: function (r, i) {
        const n = r.int(1, 30);
        if (i % 3 === 0) return [r.str(n, "abc")];
        if (i % 3 === 1) return [palFrom(r, n, "ab")];
        const c = r.pick(["a", "b", "abc"]);
        let s = "";
        for (let k = 0; k < n; k++) s += c[k % c.length];
        return [s];
      },
      edges: [
        ["aaa"],
        ["aa"],
        ["ab"],
        ["a"],
        ["abca"]
      ],
      cpp: `long long count_pal_subseq(string& s) {
    // 区间 DP：dp[i*n+j] = s[i..j] 里非空回文子序列的个数
    int n = s.size();
    vector<long long> dp(n * n, 0);
    for (int i = 0; i < n; i++) dp[i * n + i] = 1;
    for (int len = 2; len <= n; len++) {
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            long long both = dp[(i + 1) * n + (j - 1)];
            // 容斥：去掉只出现在左半 / 右半的部分
            dp[i * n + j] = dp[(i + 1) * n + j] + dp[i * n + (j - 1)] - both;
            if (s[i] == s[j]) {
                // 两端相等时，用它们包住中间任意回文子序列（含空串）得到新方案
                dp[i * n + j] += both + 1;
            }
        }
    }
    return dp[n - 1];
}`,
      py: `def count_pal_subseq(s):
    # 区间 DP：dp[i][j] = s[i..j] 里非空回文子序列的个数（压成一维）
    n = len(s)
    dp = [0] * (n * n)
    for i in range(n):
        dp[i * n + i] = 1
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            both = dp[(i + 1) * n + (j - 1)]
            # 容斥：去掉只出现在左半 / 右半的重复部分
            dp[i * n + j] = dp[(i + 1) * n + j] + dp[i * n + (j - 1)] - both
            if s[i] == s[j]:
                # 两端相等时，用它们包住中间任意回文子序列（含空串）
                dp[i * n + j] += both + 1
    return dp[n - 1]`,
      idea: ["区间 DP 计数：`dp[i][j]` 表示子串 `s[i..j]` 中的非空回文子序列个数。", "先用容斥得到「不使用两端」的并集，若两端字符相同，再补上「用两端包住中间任意回文子序列」的新方案（中间可以是什么都不取）。"],
      time: "O(n^2)",
      space: "O(n^2)",
      methodName: "区间 DP 计数"
    },

    /* ---------------- 6. 回文子串的总个数 ---------------- */
    {
      id: "sp-count-pal-substrings",
      title: "统计所有回文子串的个数",
      difficulty: "中等",
      fn: "count_pal_substrings",
      params: [["s", "string"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，统计它有多少个**回文子串**。子串必须是连续的一段；位置不同即使内容相同也分别计数。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母"],
      notes: ["三个单字符子串、两个 aa、一个 aaa，共 6 个。", "abc 的三个单字符子串都是回文，共 3 个。", "aba 有 a、b、a、aba 共 4 个回文子串。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 3 === 0) return [r.str(n, "abc")];
        if (i % 3 === 1) return [palFrom(r, n, "abc")];
        const c = r.pick(["a", "ab", "abc"]);
        let s = "";
        for (let k = 0; k < n; k++) s += c[k % c.length];
        return [s];
      },
      edges: [
        ["aaa"],
        ["abc"],
        ["aba"],
        ["a"],
        ["abba"]
      ],
      cpp: `long long count_pal_substrings(string& s) {
    // 以每个中心向两边扩：每扩成功一次，就多了一个回文子串
    int n = s.size();
    long long cnt = 0;
    for (int c = 0; c < n; c++) {
        int l = c, r = c;
        while (l >= 0 && r < n && s[l] == s[r]) { cnt++; l--; r++; }   // 奇数长度
        l = c;
        r = c + 1;
        while (l >= 0 && r < n && s[l] == s[r]) { cnt++; l--; r++; }   // 偶数长度
    }
    return cnt;
}`,
      py: `def count_pal_substrings(s):
    # 以每个中心向两边扩：每扩成功一次就多一个回文子串
    n = len(s)
    cnt = 0
    for c in range(n):
        l, r = c, c
        while l >= 0 and r < n and s[l] == s[r]:
            cnt += 1
            l -= 1
            r += 1
        l, r = c, c + 1
        while l >= 0 and r < n and s[l] == s[r]:
            cnt += 1
            l -= 1
            r += 1
    return cnt`,
      idea: ["每个回文子串都唯一对应一个中心（奇数长度对应一个字符，偶数长度对应一对相邻间隙）。", "枚举所有中心向两边扩展，每成功扩展一次就计数一次，不会重也不会漏。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "中心扩展计数"
    },

    /* ---------------- 7. 不同回文子串的个数 ---------------- */
    {
      id: "sp-count-distinct-pal-substrings",
      title: "不同回文子串的个数",
      difficulty: "困难",
      fn: "count_distinct_pal_substrings",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，统计它有多少个**内容互不相同**的回文子串。内容相同但出现位置不同的只算一次。",
      constraints: ["1 <= s.length <= 40", "s 只含小写字母"],
      notes: ["三个 a、两个 aa、一个 aaa，内容只有 a、aa、aaa 三种。", "abc 的三个单字符回文子串内容各不相同，共 3 种。", "abba 的不同回文子串是 a、b、bb、abba，共 4 种。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        if (i % 3 === 0) return [r.str(n, "abc")];
        if (i % 3 === 1) return [palFrom(r, n, "abc")];
        const c = r.pick(["ab", "aab", "abc"]);
        let s = "";
        for (let k = 0; k < n; k++) s += c[k % c.length];
        return [s];
      },
      edges: [
        ["aaa"],
        ["abc"],
        ["abba"],
        ["a"],
        ["aaaa"]
      ],
      cpp: `int count_distinct_pal_substrings(string& s) {
    // 每个中心向两边扩，把扩出来的回文子串塞进集合，集合大小就是不同回文子串数
    int n = s.size();
    set<string> seen;
    for (int c = 0; c < n; c++) {
        int l = c, r = c;
        while (l >= 0 && r < n && s[l] == s[r]) {
            seen.insert(s.substr(l, r - l + 1));
            l--;
            r++;
        }
        l = c;
        r = c + 1;
        while (l >= 0 && r < n && s[l] == s[r]) {
            seen.insert(s.substr(l, r - l + 1));
            l--;
            r++;
        }
    }
    return seen.size();
}`,
      py: `def count_distinct_pal_substrings(s):
    # 每个中心向两边扩，用集合给回文子串去重
    n = len(s)
    seen = set()
    for c in range(n):
        l, r = c, c
        while l >= 0 and r < n and s[l] == s[r]:
            seen.add(s[l:r + 1])
            l -= 1
            r += 1
        l, r = c, c + 1
        while l >= 0 and r < n and s[l] == s[r]:
            seen.add(s[l:r + 1])
            l -= 1
            r += 1
    return len(seen)`,
      idea: ["枚举所有中心扩展出来的回文子串，把它们放进一个集合：内容相同的字符串在集合里只会留一份。", "最后集合的大小就是不同回文子串的个数。字符串不长，直接存子串就足够快。"],
      time: "O(n^3)",
      space: "O(n^2)",
      methodName: "中心扩展 + 集合去重"
    },

    /* ---------------- 8. 最长回文前缀的长度 ---------------- */
    {
      id: "sp-longest-pal-prefix-len",
      title: "最长回文前缀的长度",
      difficulty: "简单",
      fn: "longest_pal_prefix_len",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，返回它**最长的回文前缀**的长度。前缀必须从第 0 个字符开始、连续到某个位置；长度为 1 的前缀一定是回文。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母"],
      notes: ["前 7 个字符 aacecaa 是回文，答案是 7。", "abac 只有前缀 aba 是回文，长度为 3。", "abc 只有前缀 a 是回文，长度为 1。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 3 === 0) return [r.str(n, "ab")];
        const keep = r.int(1, n);
        return [palFrom(r, keep, "abc") + r.str(n - keep, "ab")];
      },
      edges: [
        ["aacecaaa"],
        ["abac"],
        ["abc"],
        ["aaaa"],
        ["a"]
      ],
      cpp: `int longest_pal_prefix_len(string& s) {
    // 从整个串开始缩短前缀长度，找到的第一个回文前缀就是最长的
    int n = s.size();
    for (int len = n; len >= 1; len--) {
        int i = 0, j = len - 1;
        bool ok = true;
        while (i < j) {
            if (s[i] != s[j]) { ok = false; break; }
            i++;
            j--;
        }
        if (ok) return len;
    }
    return 0;
}`,
      py: `def longest_pal_prefix_len(s):
    # 从整个串开始缩短前缀长度，第一个回文前缀就是最长的
    n = len(s)
    for length in range(n, 0, -1):
        i, j = 0, length - 1
        ok = True
        while i < j:
            if s[i] != s[j]:
                ok = False
                break
            i += 1
            j -= 1
        if ok:
            return length
    return 0`,
      idea: ["从最长可能的前缀（整个字符串）开始，依次缩短长度，检查当前前缀是不是回文。", "第一个通过回文检查的长度就是答案。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "由长到短枚举前缀"
    },

    /* ---------------- 9. 最长回文后缀的长度 ---------------- */
    {
      id: "sp-longest-pal-suffix-len",
      title: "最长回文后缀的长度",
      difficulty: "简单",
      fn: "longest_pal_suffix_len",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，返回它**最长的回文后缀**的长度。后缀必须连续到最后一个字符；长度为 1 的后缀一定是回文。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母"],
      notes: ["整个 abacaba 本身就是回文，答案为 7。", "abc 只有后缀 c 是回文，长度为 1。", "aaaa 本身就是回文，答案是 4。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 3 === 0) return [r.str(n, "ab")];
        const keep = r.int(1, n);
        return [r.str(n - keep, "ab") + palFrom(r, keep, "abc")];
      },
      edges: [
        ["abacaba"],
        ["abc"],
        ["aaaa"],
        ["abba"],
        ["xyz"]
      ],
      cpp: `int longest_pal_suffix_len(string& s) {
    // 从整个串开始缩短后缀长度，第一个回文后缀就是最长的
    int n = s.size();
    for (int len = n; len >= 1; len--) {
        int i = n - len, j = n - 1;
        bool ok = true;
        while (i < j) {
            if (s[i] != s[j]) { ok = false; break; }
            i++;
            j--;
        }
        if (ok) return len;
    }
    return 0;
}`,
      py: `def longest_pal_suffix_len(s):
    # 从整个串开始缩短后缀长度，第一个回文后缀就是最长的
    n = len(s)
    for length in range(n, 0, -1):
        i, j = n - length, n - 1
        ok = True
        while i < j:
            if s[i] != s[j]:
                ok = False
                break
            i += 1
            j -= 1
        if ok:
            return length
    return 0`,
      idea: ["与「最长回文前缀」对称：从整个字符串这个后缀开始，依次缩短后缀长度。", "每次检查 `s[n-len..n-1]` 是否回文，第一个通过的长度就是最长回文后缀。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "由长到短枚举后缀"
    },

    /* ---------------- 10. 在开头补字符得到的最短回文 ---------------- */
    {
      id: "sp-shortest-pal-prepend",
      title: "在开头补字符得到的最短回文",
      difficulty: "中等",
      fn: "shortest_pal_prepend",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，允许你在它的**开头添加**任意多个字符，得到一个新的回文串。请返回能得到的最短回文串。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母"],
      notes: ["最长的回文前缀是 aacecaa，把剩下的 a 反过来补到前面，得到 aaacecaaa。", "最长回文前缀只有 a，把 bcd 反过来补到前面，得到 dcbabcd。", "a 本身就是回文，不需要补字符。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 3 === 0) return [r.str(n, "ab")];
        const keep = r.int(1, n);
        return [palFrom(r, keep, "abc") + r.str(n - keep, "abc")];
      },
      edges: [
        ["aacecaaa"],
        ["abcd"],
        ["a"],
        ["aba"],
        ["abac"]
      ],
      cpp: `string shortest_pal_prepend(string& s) {
    // 先找最长的回文前缀；它右边剩下的部分反过来补到开头，整体就成回文
    int n = s.size();
    int keep = 0;
    for (int len = n; len >= 1; len--) {
        int i = 0, j = len - 1;
        bool ok = true;
        while (i < j) {
            if (s[i] != s[j]) { ok = false; break; }
            i++;
            j--;
        }
        if (ok) { keep = len; break; }
    }
    string ans = "";
    // 把不回文的那段后缀倒着写进开头
    for (int i = n - 1; i >= keep; i--) ans = ans + s[i];
    for (int i = 0; i < n; i++) ans = ans + s[i];
    return ans;
}`,
      py: `def shortest_pal_prepend(s):
    # 先找最长的回文前缀；它右边剩下的部分反过来补到开头
    n = len(s)
    keep = 0
    for length in range(n, 0, -1):
        i, j = 0, length - 1
        ok = True
        while i < j:
            if s[i] != s[j]:
                ok = False
                break
            i += 1
            j -= 1
        if ok:
            keep = length
            break
    ans = ""
    # 把不回文的那段后缀倒着写进开头
    for i in range(n - 1, keep - 1, -1):
        ans += s[i]
    for i in range(n):
        ans += s[i]
    return ans`,
      idea: ["要让补出来的回文最短，就应该尽量利用 `s` 自己的前缀：先求出最长的回文前缀。", "回文前缀左边的部分要补上，它正好等于「回文前缀之后那段后缀的倒序」。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "最长回文前缀 + 反转补齐"
    },

    /* ---------------- 11. 在末尾补字符得到的最短回文 ---------------- */
    {
      id: "sp-shortest-pal-append",
      title: "在末尾补字符得到的最短回文",
      difficulty: "中等",
      fn: "shortest_pal_append",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，允许你在它的**末尾添加**任意多个字符，得到一个新的回文串。请返回能得到的最短回文串。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母"],
      notes: ["最长回文后缀只有 c，把前面的 aba 反过来补到末尾，得到 abacaba。", "最长回文后缀只有 a，把前面 abc 反过来补到末尾，得到 abcdcba。", "a 本身就是回文，不需要补字符。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 3 === 0) return [r.str(n, "ab")];
        const keep = r.int(1, n);
        return [r.str(n - keep, "abc") + palFrom(r, keep, "abc")];
      },
      edges: [
        ["abac"],
        ["abcd"],
        ["a"],
        ["aba"],
        ["aab"]
      ],
      cpp: `string shortest_pal_append(string& s) {
    // 先找最长的回文后缀；它左边剩下的部分反过来补到末尾，整体就成回文
    int n = s.size();
    int keep = 0;
    for (int len = n; len >= 1; len--) {
        int i = n - len, j = n - 1;
        bool ok = true;
        while (i < j) {
            if (s[i] != s[j]) { ok = false; break; }
            i++;
            j--;
        }
        if (ok) { keep = len; break; }
    }
    string ans = s;
    // 把不回文的那段前缀倒着补到末尾
    for (int i = n - keep - 1; i >= 0; i--) ans = ans + s[i];
    return ans;
}`,
      py: `def shortest_pal_append(s):
    # 先找最长的回文后缀；它左边剩下的部分反过来补到末尾
    n = len(s)
    keep = 0
    for length in range(n, 0, -1):
        i, j = n - length, n - 1
        ok = True
        while i < j:
            if s[i] != s[j]:
                ok = False
                break
            i += 1
            j -= 1
        if ok:
            keep = length
            break
    ans = s
    # 把不回文的那段前缀倒着补到末尾
    for i in range(n - keep - 1, -1, -1):
        ans += s[i]
    return ans`,
      idea: ["与「在开头补字符」对称：先求最长的回文后缀。", "回文后缀左边那段前缀倒过来，正好就是要补到末尾的内容。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "最长回文后缀 + 反转补齐"
    },

    /* ---------------- 12. 变成回文的最少插入字符数 ---------------- */
    {
      id: "sp-min-insertions-pal",
      title: "变成回文的最少插入字符数",
      difficulty: "中等",
      fn: "min_insertions_pal",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，你可以在任意位置插入任意多个小写字母。返回把 `s` 变成回文串所需的**最少插入次数**。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母"],
      notes: ["在 c 后面依次补 b、a，得到 abcba，最少 2 次。", "a 本身就是回文，不用插，答案是 0。", "在两端各补一个 b，abca 变成 bacab，最少 1 次。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 3 === 0) return [r.str(n, "abc")];
        if (i % 3 === 1) return [palFrom(r, n, "ab")];
        const c = r.pick(["aab", "ab", "abc"]);
        let s = "";
        for (let k = 0; k < n; k++) s += c[k % c.length];
        return [s];
      },
      edges: [
        ["abc"],
        ["a"],
        ["abca"],
        ["abb"],
        ["racecar"]
      ],
      cpp: `int min_insertions_pal(string& s) {
    // 最少插入次数 = 总长度 - 最长回文子序列长度
    int n = s.size();
    vector<int> dp(n * n, 0);
    for (int i = 0; i < n; i++) dp[i * n + i] = 1;
    for (int len = 2; len <= n; len++) {
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            if (s[i] == s[j]) {
                dp[i * n + j] = dp[(i + 1) * n + (j - 1)] + 2;
            } else {
                int a = dp[(i + 1) * n + j];
                int b = dp[i * n + (j - 1)];
                dp[i * n + j] = a > b ? a : b;
            }
        }
    }
    return n - dp[n - 1];
}`,
      py: `def min_insertions_pal(s):
    # 最少插入次数 = 总长度 - 最长回文子序列长度
    n = len(s)
    dp = [0] * (n * n)
    for i in range(n):
        dp[i * n + i] = 1
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            if s[i] == s[j]:
                dp[i * n + j] = dp[(i + 1) * n + (j - 1)] + 2
            else:
                a = dp[(i + 1) * n + j]
                b = dp[i * n + (j - 1)]
                dp[i * n + j] = a if a > b else b
    return n - dp[n - 1]`,
      idea: ["先求最长回文子序列长度 `L`：这些字符已经能按原顺序组成回文。", "剩下的 `n - L` 个字符需要各自配一个镜像字符插入，所以最少插入次数就是 `n - L`。"],
      time: "O(n^2)",
      space: "O(n^2)",
      methodName: "最长回文子序列转化"
    },

    /* ---------------- 13. 长度恰为 k 的回文子串个数 ---------------- */
    {
      id: "sp-count-pal-substrings-len-k",
      title: "长度恰为k的回文子串个数",
      difficulty: "简单",
      fn: "count_pal_substrings_len",
      params: [["s", "string"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非空**字符串 `s` 和一个正整数 `k`，统计 `s` 里有多少个长度**恰好等于 `k`** 的回文子串。保证 `1 <= k <= s.length`。",
      constraints: ["1 <= s.length <= 100", "1 <= k <= s.length", "s 只含小写字母"],
      notes: ["三个长度为 3 的子串 aba、bab、aba 都是回文，答案是 3。", "长度 1 的子串 a、b、c 都是回文，答案是 3。", "长度为 2 的子串 aa、aa、aa 共 3 个，答案是 3。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const k = r.int(1, n);
        if (i % 2 === 0) return [r.str(n, "abc"), k];
        const c = r.pick(["a", "ab", "abc"]);
        let s = "";
        for (let t = 0; t < n; t++) s += c[t % c.length];
        return [s, k];
      },
      edges: [
        ["ababa", 3],
        ["abc", 1],
        ["aaaa", 2],
        ["abcba", 3],
        ["a", 1]
      ],
      cpp: `int count_pal_substrings_len(string& s, int k) {
    // 枚举所有长度恰为 k 的子串，逐个判断是不是回文
    int n = s.size();
    int cnt = 0;
    for (int start = 0; start + k <= n; start++) {
        int i = start, j = start + k - 1;
        bool ok = true;
        while (i < j) {
            if (s[i] != s[j]) { ok = false; break; }
            i++;
            j--;
        }
        if (ok) cnt++;
    }
    return cnt;
}`,
      py: `def count_pal_substrings_len(s, k):
    # 枚举所有长度恰为 k 的子串，逐个判断是不是回文
    n = len(s)
    cnt = 0
    for start in range(n - k + 1):
        i, j = start, start + k - 1
        ok = True
        while i < j:
            if s[i] != s[j]:
                ok = False
                break
            i += 1
            j -= 1
        if ok:
            cnt += 1
    return cnt`,
      idea: ["数据规模不大，直接枚举起点 `start`，取出长度为 `k` 的子串。", "对每个子串用双指针判断回文，是的话计数加一。"],
      time: "O(n * k)",
      space: "O(1)",
      methodName: "枚举子串 + 双指针"
    },

    /* ---------------- 14. 改成回文的最少替换字符数 ---------------- */
    {
      id: "sp-min-replace-pal",
      title: "改成回文的最少替换字符数",
      difficulty: "简单",
      fn: "min_replacements_pal",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，你每次可以把任意一个字符**替换**成另一个小写字母。返回把 `s` 变成回文串所需的最少替换次数。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母"],
      notes: ["a 和 b 不一样，把其中一个改成另一个即可，答案是 1。", "aba 本身就是回文，答案是 0。", "首尾 a 相同；中间的 b 和 c 不同，需要改 1 次。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 2 === 0) return [r.str(n, "ab")];
        return [palFrom(r, n, "abc")];
      },
      edges: [
        ["ab"],
        ["aba"],
        ["abca"],
        ["abcd"],
        ["aa"]
      ],
      cpp: `int min_replacements_pal(string& s) {
    // 每次替换只能影响一对对称位置，所以每一对不相等的字符都必须改一次
    int i = 0, j = s.size() - 1;
    int cnt = 0;
    while (i < j) {
        if (s[i] != s[j]) cnt++;
        i++;
        j--;
    }
    return cnt;
}`,
      py: `def min_replacements_pal(s):
    # 每一对对称位置若不相等，就必须至少改一次
    i, j = 0, len(s) - 1
    cnt = 0
    while i < j:
        if s[i] != s[j]:
            cnt += 1
        i += 1
        j -= 1
    return cnt`,
      idea: ["回文要求每一对对称字符相等。如果 `s[i] != s[n-1-i]`，就必须把其中一个替换掉，产生一次代价。", "每个不匹配的对互相独立，所以最少替换次数就是不匹配对称对的数量。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "对称位置比较"
    },

    /* ---------------- 15. 最多替换 k 个字符能否成回文 ---------------- */
    {
      id: "sp-replace-k-pal",
      title: "最多替换k个字符能否成回文",
      difficulty: "简单",
      fn: "can_palindrome_with_k",
      params: [["s", "string"], ["k", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个**非空**字符串 `s` 和一个非负整数 `k`，你最多可以替换 `s` 中的 `k` 个字符。判断能否把它变成回文串。",
      constraints: ["1 <= s.length <= 100", "0 <= k <= s.length", "s 只含小写字母"],
      notes: ["ab 的对称字符不同，需要 1 次替换，k=1 可以完成。", "a 和 c 不相同，需要 1 次替换，k=1 刚好够，答案是 true。", "aba 本来就是回文，k=0 也可以。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const s = r.str(n, i % 2 === 0 ? "ab" : "abc");
        let m = 0;
        for (let a = 0, b = n - 1; a < b; a++, b--) if (s[a] !== s[b]) m++;
        const k = Math.max(0, Math.min(n, m + r.int(-2, 2)));
        return [s, k];
      },
      edges: [
        ["ab", 1],
        ["abc", 1],
        ["aba", 0],
        ["abcd", 2],
        ["abc", 0]
      ],
      cpp: `bool can_palindrome_with_k(string& s, int k) {
    // 数出不相等的对称对数量；只要它不超过 k 就能改完
    int i = 0, j = s.size() - 1;
    int need = 0;
    while (i < j) {
        if (s[i] != s[j]) need++;
        i++;
        j--;
    }
    return need <= k;
}`,
      py: `def can_palindrome_with_k(s, k):
    # 数出不相等的对称对数量；不超过 k 就能全部改掉
    i, j = 0, len(s) - 1
    need = 0
    while i < j:
        if s[i] != s[j]:
            need += 1
        i += 1
        j -= 1
    return need <= k`,
      idea: ["同样从对称位置入手：一对不相等的字符必须付出一次替换代价。", "统计需要的替换次数，与 `k` 比较即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "对称位置计数"
    },

    /* ---------------- 16. 最多删一个字符能否成回文 ---------------- */
    {
      id: "sp-remove-one-pal",
      title: "最多删一个字符能否成回文",
      difficulty: "简单",
      fn: "can_be_palindrome_remove_one",
      params: [["s", "string"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，你最多可以删掉其中的一个字符（也可以一个都不删）。判断能否让 `s` 变成回文串。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母"],
      notes: ["aba 本身就是回文，不删也行，答案是 true。", "abca 删掉 b 或 c 都能变成回文，答案是 true。", "abc 删掉任何一个字符都不是回文，答案是 false。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 3 === 0) {
          const p = palFrom(r, n, "abc");
          const pos = r.int(0, n);
          const ch = r.pick(["a", "b", "c"]);
          return [p.slice(0, pos) + ch + p.slice(pos)];
        }
        return [r.str(n, "abc")];
      },
      edges: [
        ["aba"],
        ["abca"],
        ["abc"],
        ["a"],
        ["ab"]
      ],
      cpp: `bool can_be_palindrome_remove_one(string& s) {
    // 双指针遇到不一致时，分别试着删掉左字符或右字符，再检查剩下是否回文
    int i = 0, j = s.size() - 1;
    while (i < j) {
        if (s[i] != s[j]) {
            int l = i + 1, r = j;
            bool ok = true;
            while (l < r) {
                if (s[l] != s[r]) { ok = false; break; }
                l++;
                r--;
            }
            if (ok) return true;
            l = i;
            r = j - 1;
            ok = true;
            while (l < r) {
                if (s[l] != s[r]) { ok = false; break; }
                l++;
                r--;
            }
            return ok;
        }
        i++;
        j--;
    }
    return true;
}`,
      py: `def can_be_palindrome_remove_one(s):
    # 双指针遇到不一致时，分别试着删掉左字符或右字符
    i, j = 0, len(s) - 1
    while i < j:
        if s[i] != s[j]:
            l, r = i + 1, j
            ok = True
            while l < r:
                if s[l] != s[r]:
                    ok = False
                    break
                l += 1
                r -= 1
            if ok:
                return True
            l, r = i, j - 1
            ok = True
            while l < r:
                if s[l] != s[r]:
                    ok = False
                    break
                l += 1
                r -= 1
            return ok
        i += 1
        j -= 1
    return True`,
      idea: ["先从两头向中间比较。若一直相等，说明本来就是回文，返回 `true`。", "第一次遇到不相等时，答案只可能是「删掉左边这个」或「删掉右边这个」，分别把剩下的区间再检查一遍即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "双指针 + 一次容错"
    },

    /* ---------------- 17. 删一个字符成回文的最小下标 ---------------- */
    {
      id: "sp-palindrome-removal-index",
      title: "删一个字符成回文的最小下标",
      difficulty: "中等",
      fn: "min_removal_index",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`。如果删掉某个字符后剩下的字符串是回文串，返回满足条件的**最小下标**；如果 `s` 本身已经是回文串，或者删任何一个字符都不能变成回文串，返回 `-1`。",
      constraints: ["1 <= s.length <= 60", "s 只含小写字母"],
      notes: ["删掉下标 1 的 b，剩下 aca 是回文；删其他下标都不行，答案是 1。", "abc 删哪个字符都不是回文，答案是 -1。", "aba 本身已经是回文，按约定返回 -1。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        if (i % 3 === 0) return [palFrom(r, n, "abc")];
        if (i % 3 === 1) {
          const p = palFrom(r, n, "abc");
          const pos = r.int(0, n);
          return [p.slice(0, pos) + r.pick(["a", "b", "c"]) + p.slice(pos)];
        }
        return [r.str(n, "abc")];
      },
      edges: [
        ["abca"],
        ["abc"],
        ["aba"],
        ["aab"],
        ["ab"]
      ],
      cpp: `int min_removal_index(string& s) {
    // 先看本身是不是回文；是的话按约定返回 -1
    int n = s.size();
    int i = 0, j = n - 1;
    bool self = true;
    while (i < j) {
        if (s[i] != s[j]) { self = false; break; }
        i++;
        j--;
    }
    if (self) return -1;
    // 从小到大试删每个下标，找到第一个删完是回文的位置
    for (int del = 0; del < n; del++) {
        int l = 0, r = n - 1;
        bool ok = true;
        while (l < r) {
            if (l == del) {
                l++;
            } else if (r == del) {
                r--;
            } else {
                if (s[l] != s[r]) { ok = false; break; }
                l++;
                r--;
            }
        }
        if (ok) return del;
    }
    return -1;
}`,
      py: `def min_removal_index(s):
    # 先看本身是不是回文；是的话按约定返回 -1
    n = len(s)
    i, j = 0, n - 1
    self_pal = True
    while i < j:
        if s[i] != s[j]:
            self_pal = False
            break
        i += 1
        j -= 1
    if self_pal:
        return -1
    # 从小到大试删每个下标
    for del_index in range(n):
        l, r = 0, n - 1
        ok = True
        while l < r:
            if l == del_index:
                l += 1
            elif r == del_index:
                r -= 1
            else:
                if s[l] != s[r]:
                    ok = False
                    break
                l += 1
                r -= 1
        if ok:
            return del_index
    return -1`,
      idea: ["先特判本身是否回文：是的话按题目约定返回 `-1`。", "否则从下标 0 开始依次尝试删除，用一个跳过被删位置的指针扫描来判断剩余串是否回文，第一个成功的就是最小下标。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举删除位置"
    },

    /* ---------------- 18. 回文分割的最少刀数 ---------------- */
    {
      id: "sp-min-pal-partitions",
      title: "回文分割的最少刀数",
      difficulty: "中等",
      fn: "min_pal_partitions",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，把它切分成若干段，要求每一段都是回文串。返回所需的**最少切割次数**（切开的位置数，不是段数）。",
      constraints: ["1 <= s.length <= 60", "s 只含小写字母"],
      notes: ["切成 aa 和 b 两段都是回文，只需要 1 刀。", "abc 每个字符单独成段，需要 2 刀。", "a 只有一段，0 刀。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        if (i % 3 === 0) return [r.str(n, "abc")];
        if (i % 3 === 1) return [palFrom(r, n, "abc")];
        const c = r.pick(["aab", "ab", "abc"]);
        let s = "";
        for (let k = 0; k < n; k++) s += c[k % c.length];
        return [s];
      },
      edges: [
        ["aab"],
        ["abc"],
        ["a"],
        ["abacaba"],
        ["aaaa"]
      ],
      cpp: `int min_pal_partitions(string& s) {
    // 第一步：预处理所有子串是否回文（pal[i*n+j] 为 1 表示 s[i..j] 是回文）
    int n = s.size();
    vector<int> pal(n * n, 0);
    for (int i = n - 1; i >= 0; i--) {
        for (int j = i; j < n; j++) {
            if (s[i] == s[j] && (j - i <= 1 || pal[(i + 1) * n + (j - 1)] == 1)) pal[i * n + j] = 1;
        }
    }
    // 第二步：cut[i] 表示前 i 个字符最少切几刀
    vector<int> cut(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        cut[i] = i - 1;
        for (int j = 1; j <= i; j++) {
            if (pal[(j - 1) * n + (i - 1)] == 1) {
                int cand = (j == 1) ? 0 : cut[j - 1] + 1;
                if (cand < cut[i]) cut[i] = cand;
            }
        }
    }
    return cut[n];
}`,
      py: `def min_pal_partitions(s):
    # 第一步：预处理所有子串是否回文
    n = len(s)
    pal = [0] * (n * n)
    for i in range(n - 1, -1, -1):
        for j in range(i, n):
            if s[i] == s[j] and (j - i <= 1 or pal[(i + 1) * n + (j - 1)] == 1):
                pal[i * n + j] = 1
    # 第二步：cut[i] 表示前 i 个字符最少切几刀
    cut = [0] * (n + 1)
    for i in range(1, n + 1):
        cut[i] = i - 1
        for j in range(1, i + 1):
            if pal[(j - 1) * n + (i - 1)] == 1:
                cand = 0 if j == 1 else cut[j - 1] + 1
                if cand < cut[i]:
                    cut[i] = cand
    return cut[n]`,
      idea: ["先用区间 DP 预处理 `pal[i][j]`：子串 `s[i..j]` 是不是回文。", "再做线性 DP：`cut[i]` 表示前 i 个字符的最少刀数，枚举最后一段回文的起点 `j`，从 `cut[j-1] + 1` 转移。"],
      time: "O(n^2)",
      space: "O(n^2)",
      methodName: "回文预处理 + DP"
    },

    /* ---------------- 19. 回文分割的方案总数 ---------------- */
    {
      id: "sp-count-pal-partitions",
      title: "回文分割的方案总数",
      difficulty: "中等",
      fn: "count_pal_partitions",
      params: [["s", "string"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，把它切分成若干段且每一段都是回文串。返回**不同的切分方案总数**（两种方案只要切的位置不同就算不同）。",
      constraints: ["1 <= s.length <= 30", "s 只含小写字母"],
      notes: ["两种切法：a|a|b 和 aa|b。", "每个字符单独成段是唯一方案，答案是 1。", "四种切法：a|a|a、a|aa、aa|a、aaa。"],
      gen: function (r, i) {
        const n = r.int(1, 30);
        if (i % 3 === 0) return [r.str(n, "ab")];
        if (i % 3 === 1) return [palFrom(r, n, "ab")];
        const c = r.pick(["aab", "ab", "abc"]);
        let s = "";
        for (let k = 0; k < n; k++) s += c[k % c.length];
        return [s];
      },
      edges: [
        ["aab"],
        ["abc"],
        ["aaa"],
        ["a"],
        ["abba"]
      ],
      cpp: `long long count_pal_partitions(string& s) {
    // 预处理回文表，再 DP：ways[i] = 前 i 个字符的回文切分方案数
    int n = s.size();
    vector<int> pal(n * n, 0);
    for (int i = n - 1; i >= 0; i--) {
        for (int j = i; j < n; j++) {
            if (s[i] == s[j] && (j - i <= 1 || pal[(i + 1) * n + (j - 1)] == 1)) pal[i * n + j] = 1;
        }
    }
    vector<long long> ways(n + 1, 0);
    ways[0] = 1;
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= i; j++) {
            if (pal[(j - 1) * n + (i - 1)] == 1) ways[i] += ways[j - 1];
        }
    }
    return ways[n];
}`,
      py: `def count_pal_partitions(s):
    # 预处理回文表，再 DP：ways[i] = 前 i 个字符的回文切分方案数
    n = len(s)
    pal = [0] * (n * n)
    for i in range(n - 1, -1, -1):
        for j in range(i, n):
            if s[i] == s[j] and (j - i <= 1 or pal[(i + 1) * n + (j - 1)] == 1):
                pal[i * n + j] = 1
    ways = [0] * (n + 1)
    ways[0] = 1
    for i in range(1, n + 1):
        for j in range(1, i + 1):
            if pal[(j - 1) * n + (i - 1)] == 1:
                ways[i] += ways[j - 1]
    return ways[n]`,
      idea: ["同样预处理回文表 `pal`，方便 O(1) 判断任意子串是否回文。", "DP 累加方案：`ways[i]` 表示前 i 个字符的回文切分方案数，枚举最后一段回文的起点 `j`，把 `ways[j-1]` 累加进来。"],
      time: "O(n^2)",
      space: "O(n^2)",
      methodName: "回文预处理 + 方案 DP"
    },

    /* ---------------- 20. 回文分割的所有方案 ---------------- */
    {
      id: "sp-all-pal-partitions",
      title: "回文分割的所有方案",
      difficulty: "困难",
      fn: "all_pal_partitions",
      params: [["s", "string"]],
      ret: "string[][]",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`（长度不超过 5），把 `s` 切分成若干段且每一段都是回文串，返回**所有**不同的切分方案。把「第 k 个字符后面是否切开」记成二进制数的第 k 位（从 0 开始），方案按这个二进制数从小到大排列，每一段按从左到右的顺序放进数组。",
      constraints: ["1 <= s.length <= 5", "s 只含小写字母"],
      notes: ["切在第 1 个字符后面得到 [aa,b]；两个位置都切得到 [a,a,b]。", "只有一个字符，只有不切这一种方案 [a]。", "ab 只能拆成 a 和 b 两段。"],
      gen: function (r, i) {
        const n = r.int(1, 5);
        if (i % 2 === 0) return [r.str(n, "ab")];
        return [palFrom(r, n, "ab")];
      },
      edges: [
        ["aab"],
        ["a"],
        ["ab"],
        ["aba"],
        ["aaa"]
      ],
      cpp: `vector<vector<string>> all_pal_partitions(string& s) {
    // 用二进制掩码枚举每个字符后面「切不切」，按掩码从小到大检查每种切法
    int n = s.size();
    int total = 1;
    for (int t = 0; t < n - 1; t++) total = total * 2;
    vector<vector<string>> ans;
    for (int mask = 0; mask < total; mask++) {
        vector<string> parts;
        int start = 0;
        bool ok = true;
        int bit = 1;   // 第 i 位表示第 i 个字符后面是否切开
        for (int i = 0; i < n; i++) {
            bool cut = (i == n - 1);
            if (!cut) {
                if ((mask / bit) % 2 == 1) cut = true;
                bit = bit * 2;
            }
            if (!cut) continue;
            // 检查 s[start..i] 是不是回文
            int l = start, r = i;
            bool pal = true;
            while (l < r) {
                if (s[l] != s[r]) { pal = false; break; }
                l++;
                r--;
            }
            if (!pal) { ok = false; break; }
            parts.push_back(s.substr(start, i - start + 1));
            start = i + 1;
        }
        if (ok) ans.push_back(parts);
    }
    return ans;
}`,
      py: `def all_pal_partitions(s):
    # 用二进制掩码枚举每个字符后面「切不切」，按掩码从小到大检查每种切法
    n = len(s)
    total = 1
    for t in range(n - 1):
        total = total * 2
    ans = []
    for mask in range(total):
        parts = []
        start = 0
        ok = True
        bit = 1   # 第 i 位表示第 i 个字符后面是否切开
        for i in range(n):
            cut = (i == n - 1)
            if not cut:
                if (mask // bit) % 2 == 1:
                    cut = True
                bit = bit * 2
            if not cut:
                continue
            # 检查 s[start..i] 是不是回文
            l, r = start, i
            pal = True
            while l < r:
                if s[l] != s[r]:
                    pal = False
                    break
                l += 1
                r -= 1
            if not pal:
                ok = False
                break
            parts.append(s[start:i + 1])
            start = i + 1
        if ok:
            ans.append(parts)
    return ans`,
      idea: ["切分点一共只有 `n-1` 个，可以用二进制掩码把所有 2^(n-1) 种切法都枚举出来。", "对每种切法按顺序检查每一段是否回文，全部通过就把它收进答案；掩码从小到大的顺序就是返回顺序。"],
      time: "O(n * 2^n)",
      space: "O(n)",
      methodName: "DFS 枚举切分"
    },

    /* ---------------- 21. 用给定字符构造的最长回文长度 ---------------- */
    {
      id: "sp-longest-pal-from-chars",
      title: "用给定字符构造的最长回文长度",
      difficulty: "简单",
      fn: "longest_pal_length_built",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，你可以从里面挑出部分字符（也可以全部用上）重新排成任意顺序，构造一个回文串。返回能构造出的回文串的**最大长度**。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母"],
      notes: ["a 一个、c 四个、d 两个：用 1+4+2=7 个字符，长度为 7。", "只有一个字符，长度 1。", "两个 a 可以摆成 aa，长度 2。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        return [r.str(n, i % 3 === 0 ? "abc" : "ab")];
      },
      edges: [
        ["abccccdd"],
        ["a"],
        ["aa"],
        ["abc"],
        ["aabbb"]
      ],
      cpp: `int longest_pal_length_built(string& s) {
    // 每种字符的偶数个都能成对摆到两边；所有奇数组里还能挑一个当正中间
    vector<int> cnt(26, 0);
    for (int k = 0; k < 26; k++) {
        char target = (char)(97 + k);
        int c = 0;
        for (char ch : s) if (ch == target) c++;
        cnt[k] = c;
    }
    int ans = 0;
    bool hasOdd = false;
    for (int k = 0; k < 26; k++) {
        ans += (cnt[k] / 2) * 2;
        if (cnt[k] % 2 == 1) hasOdd = true;
    }
    if (hasOdd) ans++;
    return ans;
}`,
      py: `def longest_pal_length_built(s):
    # 每种字符的偶数个都能成对用上；所有奇数组里还能挑一个放正中间
    cnt = [0] * 26
    for c in s:
        cnt[ord(c) - 97] += 1
    ans = 0
    has_odd = False
    for k in range(26):
        ans += (cnt[k] // 2) * 2
        if cnt[k] % 2 == 1:
            has_odd = True
    if has_odd:
        ans += 1
    return ans`,
      idea: ["回文串两边必须成对：所以每种字符先尽可能按两两成对来用。", "如果还有剩下的单个字符，最多挑一个放在正中间，长度再加 1。"],
      time: "O(n + 26)",
      space: "O(26)",
      methodName: "字符频次统计"
    },

    /* ---------------- 22. 字符能否重排成回文串 ---------------- */
    {
      id: "sp-palindrome-permutation",
      title: "字符能否重排成回文串",
      difficulty: "简单",
      fn: "can_permute_palindrome",
      params: [["s", "string"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，判断是否能把它的所有字符重新排列，得到一个回文串（每个字符都要用上）。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母"],
      notes: ["排成 aba 就是回文，答案是 true。", "三个字符各出现一次，有三个奇数频次，排不成回文，答案是 false。", "只有一个字符，本身就是回文。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        if (i % 2 === 0) return [r.str(n, "ab")];
        return [palFrom(r, n, "abc")];
      },
      edges: [
        ["aab"],
        ["abc"],
        ["a"],
        ["aa"],
        ["ab"]
      ],
      cpp: `bool can_permute_palindrome(string& s) {
    // 回文串里最多只能有一个字符出现奇数次
    int odd = 0;
    for (int k = 0; k < 26; k++) {
        char target = (char)(97 + k);
        int c = 0;
        for (char ch : s) if (ch == target) c++;
        if (c % 2 == 1) odd++;
    }
    return odd <= 1;
}`,
      py: `def can_permute_palindrome(s):
    # 回文串里最多只能有一个字符出现奇数次
    cnt = [0] * 26
    for c in s:
        cnt[ord(c) - 97] += 1
    odd = 0
    for k in range(26):
        if cnt[k] % 2 == 1:
            odd += 1
    return odd <= 1`,
      idea: ["回文串的字符是成对分布在两端的，只有正中间最多能放一个「落单」字符。", "因此统计每个字符出现次数的奇偶性：奇数频次的字符不超过 1 个就能重排成回文。"],
      time: "O(n + 26)",
      space: "O(26)",
      methodName: "奇偶频次统计"
    },

    /* ---------------- 23. 区间子串是否为回文查询 ---------------- */
    {
      id: "sp-pal-substring-queries",
      title: "区间子串是否为回文查询",
      difficulty: "中等",
      fn: "pal_substring_queries",
      params: [["s", "string"], ["queries", "int[][]"]],
      ret: "bool[]",
      cases: 32,
      intro: "给定一个**非空**字符串 `s` 和若干查询 `queries`，每个 `queries[k] = [l, r]` 表示一次询问（下标从 0 开始，保证 `0 <= l <= r < s.length`）。请按顺序回答：子串 `s[l..r]` 是不是回文串。",
      constraints: ["1 <= s.length <= 100", "1 <= queries.length <= 20", "0 <= l <= r < s.length", "s 只含小写字母"],
      notes: ["ababa 整段是回文；[1,3] 是 bab 也是回文；[0,1] 是 ab 不是回文。", "单个字符是回文，abc 整段不是回文。", "aa 是回文，单个 a 也是回文。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const s = i % 2 === 0 ? r.str(n, "abc") : palFrom(r, n, "abc");
        const qn = r.int(1, 20);
        const queries = [];
        for (let k = 0; k < qn; k++) {
          const l = r.int(0, n - 1);
          const rr = r.int(l, n - 1);
          queries.push([l, rr]);
        }
        return [s, queries];
      },
      edges: [
        ["ababa", [[0, 4], [1, 3], [0, 1]]],
        ["abc", [[0, 0], [0, 2]]],
        ["aa", [[0, 1], [0, 0]]],
        ["a", [[0, 0]]],
        ["abba", [[0, 3], [1, 2], [1, 3]]]
      ],
      cpp: `vector<bool> pal_substring_queries(string& s, vector<vector<int>>& queries) {
    // 先预处理回文表：pal[i*n+j] = 1 表示 s[i..j] 是回文
    int n = s.size();
    vector<int> pal(n * n, 0);
    for (int i = n - 1; i >= 0; i--) {
        for (int j = i; j < n; j++) {
            if (s[i] == s[j] && (j - i <= 1 || pal[(i + 1) * n + (j - 1)] == 1)) pal[i * n + j] = 1;
        }
    }
    // 每个查询直接查表
    vector<bool> ans;
    int qn = queries.size();
    for (int k = 0; k < qn; k++) {
        int l = queries[k][0], r = queries[k][1];
        ans.push_back(pal[l * n + r] == 1);
    }
    return ans;
}`,
      py: `def pal_substring_queries(s, queries):
    # 先预处理回文表：pal[i][j] 表示 s[i..j] 是不是回文
    n = len(s)
    pal = [0] * (n * n)
    for i in range(n - 1, -1, -1):
        for j in range(i, n):
            if s[i] == s[j] and (j - i <= 1 or pal[(i + 1) * n + (j - 1)] == 1):
                pal[i * n + j] = 1
    # 每个查询直接查表
    ans = []
    for q in queries:
        l, r = q[0], q[1]
        ans.append(pal[l * n + r] == 1)
    return ans`,
      idea: ["查询很多时不要每次现场判断回文，先花 O(n^2) 预处理一张回文表。", "递推式：若两端字符相同且去掉两端后的子串是回文，则当前子串是回文；长度不超过 2 时只要两端相同即可。每个查询就能 O(1) 回答。"],
      time: "O(n^2 + q)",
      space: "O(n^2)",
      methodName: "回文预处理 + O(1) 查询"
    },

    /* ---------------- 24. 循环移位后能否成为回文 ---------------- */
    {
      id: "sp-rotate-palindrome",
      title: "循环移位后能否成为回文",
      difficulty: "中等",
      fn: "has_rotation_palindrome",
      params: [["s", "string"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，你可以把它循环左移任意多个位置（移出去的字符接到末尾）。判断是否存在某个移位结果使字符串变成回文串。不移位也算一种移位。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母"],
      notes: ["abab 的四种移位是 abab、baba、abab、baba，都不是回文，答案是 false。", "aab 左移一位得到 aba，是回文，答案是 true。", "abc 三种移位都不是回文，答案是 false。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        if (i % 2 === 0) return [r.str(n, "ab")];
        const p = palFrom(r, n, "abc");
        const shift = r.int(0, n - 1);
        return [p.slice(shift) + p.slice(0, shift)];
      },
      edges: [
        ["abab"],
        ["aab"],
        ["abc"],
        ["aa"],
        ["abba"]
      ],
      cpp: `bool has_rotation_palindrome(string& s) {
    // 枚举每个移位起点，直接检查移位后是否回文
    int n = s.size();
    for (int start = 0; start < n; start++) {
        bool ok = true;
        for (int i = 0; i < n / 2; i++) {
            int a = (start + i) % n;
            int b = (start + n - 1 - i) % n;
            if (s[a] != s[b]) { ok = false; break; }
        }
        if (ok) return true;
    }
    return false;
}`,
      py: `def has_rotation_palindrome(s):
    # 枚举每个移位起点，直接检查移位后是否回文
    n = len(s)
    for start in range(n):
        ok = True
        for i in range(n // 2):
            a = (start + i) % n
            b = (start + n - 1 - i) % n
            if s[a] != s[b]:
                ok = False
                break
        if ok:
            return True
    return False`,
      idea: ["一共只有 n 种循环移位，直接逐一检查即可。", "对起点 `start`，移位后第 `i` 个字符对应原串的 `(start+i) % n`，把它和对称位置比较。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举移位"
    },

    /* ---------------- 25. 重排字符得到字典序最小回文 ---------------- */
    {
      id: "sp-smallest-rearranged-palindrome",
      title: "重排字符得到字典序最小回文",
      difficulty: "中等",
      fn: "smallest_palindrome_permutation",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个**非空**字符串 `s`，题目保证它的字符可以重排成回文串。请返回用这些字符能拼出的**字典序最小**的回文串。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母", "保证 s 的字符可以重排成回文串"],
      notes: ["a 一对、b 一对，最小回文是 abba。", "只有一个字符，答案就是 a。", "两种字符各两个，最小回文是 abccba。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const halfLen = Math.floor(n / 2);
        let half = "";
        const chars = "abc";
        for (let k = 0; k < halfLen; k++) half += chars[r.int(0, 2)];
        const mid = n % 2 === 1 ? chars[r.int(0, 2)] : "";
        let tail = "";
        for (let k = half.length - 1; k >= 0; k--) tail += half[k];
        const arr = (half + mid + tail).split("");
        for (let k = arr.length - 1; k > 0; k--) {
          const j = r.int(0, k);
          const t = arr[k]; arr[k] = arr[j]; arr[j] = t;
        }
        return [arr.join("")];
      },
      edges: [
        ["aabb"],
        ["a"],
        ["aabbcc"],
        ["aaabbbb"],
        ["aab"]
      ],
      cpp: `string smallest_palindrome_permutation(string& s) {
    // 左半段按字符从小到大排，自然得到字典序最小；落单字符放正中间，右半段镜像
    vector<int> cnt(26, 0);
    for (int k = 0; k < 26; k++) {
        char target = (char)(97 + k);
        int c = 0;
        for (char ch : s) if (ch == target) c++;
        cnt[k] = c;
    }
    string half = "";
    string mid = "";
    for (int k = 0; k < 26; k++) {
        int pairs = cnt[k] / 2;
        for (int t = 0; t < pairs; t++) half = half + (char)(97 + k);
        if (cnt[k] % 2 == 1) mid = (char)(97 + k);
    }
    string ans = half + mid;
    for (int i = half.size() - 1; i >= 0; i--) ans = ans + half[i];
    return ans;
}`,
      py: `def smallest_palindrome_permutation(s):
    # 左半段按字符从小到大排；落单字符放正中间，右半段镜像
    cnt = [0] * 26
    for c in s:
        cnt[ord(c) - 97] += 1
    half = ""
    mid = ""
    for k in range(26):
        pairs = cnt[k] // 2
        for t in range(pairs):
            half += chr(97 + k)
        if cnt[k] % 2 == 1:
            mid = chr(97 + k)
    ans = half + mid
    for i in range(len(half) - 1, -1, -1):
        ans += half[i]
    return ans`,
      idea: ["回文串由「左半段 + 可能的中间字符 + 左半段的倒序」组成，所以只需要让左半段字典序尽可能小。", "统计每个字符个数，按字母从小到大各取一半放进左半段；如果还有奇数个的字符，取最小的那个放正中间。"],
      time: "O(n + 26)",
      space: "O(n)",
      methodName: "频次统计 + 贪心构造"
    }
  ]
};
