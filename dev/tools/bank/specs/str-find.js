/* 喵站 · 题库 spec · 字符串子串查找（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这一份围绕「查子串」：首次 / 最后 / 全部出现位置、
 * 不重叠计数、前缀后缀匹配、公共前后缀、公共前缀长度、替换第一次出现、覆盖标记、
 * 循环移位、回文窗口、最长公共子串、前缀函数、最早出现的模式、近似匹配、不同子串个数…… 
 * 每题的任务与输入输出形状都不同。
 */
const TOPIC = "字符串";

/* 造一个长度 n 的小写串 */
function randStr(r, n, chars) {
  return r.str(n, chars);
}

module.exports = {
  topic: TOPIC,
  problems: [
    /* ---------------- 1. 子串首次出现的下标 ---------------- */
    {
      id: "sf-first-index",
      title: "子串首次出现的下标",
      difficulty: "简单",
      fn: "first_index",
      params: [["s", "string"], ["t", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定字符串 `s` 和非空字符串 `t`，返回 `t` 作为 `s` 的**连续子串**第一次出现的起始下标（从 0 开始）。如果 `t` 不是 `s` 的子串，返回 `-1`。",
      constraints: ["0 <= s.length <= 100", "1 <= t.length <= 100", "s、t 只含小写字母"],
      notes: ["hello 从下标 1 开始是 ell，所以返回 1。", "abc 里没有 d，返回 -1。", "整体相同也算子串，返回 0。"],
      gen: function (r, i) {
        const chars = i % 3 === 0 ? "ab" : (i % 3 === 1 ? "abc" : "abcdefghijklmnopqrstuvwxyz");
        const n = r.int(0, 100);
        const s = randStr(r, n, chars);
        if (i % 3 === 0 && n > 0) {
          const m = r.int(1, Math.min(5, n));
          const st = r.int(0, n - m);
          return [s, s.slice(st, st + m)];
        }
        if (i % 3 === 1) return [s, randStr(r, r.int(1, 4), "xyz")];
        return [s, randStr(r, r.int(1, 6), chars)];
      },
      edges: [["hello", "ell"], ["abc", "d"], ["abc", "abc"], ["aaaa", "aa"], ["", "abc"]],
      cpp: `int first_index(string& s, string& t) {
    int n = (int)s.size(), m = (int)t.size();
    // 把 t 对齐到 s 的每个起点，逐字符比较，第一个完全对上的就是答案
    for (int i = 0; i + m <= n; i++) {
        int j = 0;
        while (j < m && s[i + j] == t[j]) j++;
        if (j == m) return i;
    }
    return -1;
}`,
      py: `def first_index(s, t):
    n = len(s)
    m = len(t)
    # 把 t 对齐到 s 的每个起点，逐字符比较
    for i in range(n - m + 1):
        j = 0
        while j < m and s[i + j] == t[j]:
            j += 1
        if j == m:
            return i
    return -1`,
      idea: ["把 `t` 对齐到 `s` 的每个可能起点。", "每个起点都逐字符比一遍，第一处能完整对上 `t` 的位置就是答案；全部试完都没有就返回 `-1`。"],
      time: "O(n * m)",
      space: "O(1)",
      methodName: "逐位匹配"
    },

    /* ---------------- 2. 子串最后一次出现的下标 ---------------- */
    {
      id: "sf-last-index",
      title: "子串最后一次出现的下标",
      difficulty: "简单",
      fn: "last_index",
      params: [["s", "string"], ["t", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定字符串 `s` 和非空字符串 `t`，返回 `t` 作为 `s` 的**连续子串**最后一次出现的起始下标。如果 `t` 不是 `s` 的子串，返回 `-1`。",
      constraints: ["0 <= s.length <= 100", "1 <= t.length <= 100", "s、t 只含小写字母"],
      notes: ["ababab 里 ab 在下标 0、2、4 各出现一次，最后一次是 4。", "abc 里没有 d，返回 -1。", "abcabc 里 abc 最后一次从下标 3 开始。"],
      gen: function (r, i) {
        const chars = i % 3 === 0 ? "ab" : (i % 3 === 1 ? "abc" : "abcdefghijklmnopqrstuvwxyz");
        const n = r.int(0, 100);
        const s = randStr(r, n, chars);
        if (i % 3 === 0 && n > 0) {
          const m = r.int(1, Math.min(5, n));
          const st = r.int(0, n - m);
          return [s, s.slice(st, st + m)];
        }
        if (i % 3 === 1) return [s, randStr(r, r.int(1, 4), "xyz")];
        return [s, randStr(r, r.int(1, 6), chars)];
      },
      edges: [["ababab", "ab"], ["abc", "d"], ["abcabc", "abc"], ["aaaa", "aa"], ["", "a"]],
      cpp: `int last_index(string& s, string& t) {
    int n = (int)s.size(), m = (int)t.size();
    // 从后面往前枚举起点，第一个匹配上的就是最后一次出现
    for (int i = n - m; i >= 0; i--) {
        int j = 0;
        while (j < m && s[i + j] == t[j]) j++;
        if (j == m) return i;
    }
    return -1;
}`,
      py: `def last_index(s, t):
    n = len(s)
    m = len(t)
    # 从后面往前枚举起点
    for i in range(n - m, -1, -1):
        j = 0
        while j < m and s[i + j] == t[j]:
            j += 1
        if j == m:
            return i
    return -1`,
      idea: ["把起点从最靠后的可能位置往前枚举。", "每个起点逐字符匹配，第一个匹配成功的位置就是最后一次出现。"],
      time: "O(n * m)",
      space: "O(1)",
      methodName: "倒序枚举起点"
    },

    /* ---------------- 3. 子串全部出现位置 ---------------- */
    {
      id: "sf-all-indexes",
      title: "子串全部出现位置",
      difficulty: "简单",
      fn: "all_indexes",
      params: [["s", "string"], ["t", "string"]],
      ret: "int[]",
      cases: 32,
      intro: "给定字符串 `s` 和非空字符串 `t`，返回 `t` 作为连续子串在 `s` 中**所有**出现的起始下标，按从小到大排列。允许重叠出现（例如 `aaaa` 里 `aa` 的下标有 0、1、2）。如果没有出现过，返回空数组。",
      constraints: ["0 <= s.length <= 100", "1 <= t.length <= 100", "s、t 只含小写字母"],
      notes: ["abababa 里 aba 从下标 0、2、4 开始，允许重叠。", "abc 里没有 d，返回空数组。", "aaaa 里 aa 从 0、1、2 开始。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const s = randStr(r, n, i % 2 === 0 ? "ab" : "abc");
        const t = randStr(r, r.int(1, 4), i % 2 === 0 ? "ab" : "abc");
        return [s, t];
      },
      edges: [
        ["abababa", "aba"],
        ["abc", "d"],
        ["aaaa", "aa"],
        ["abcabc", "abc"],
        ["ab", "ba"]
      ],
      cpp: `vector<int> all_indexes(string& s, string& t) {
    vector<int> ans;
    int n = (int)s.size(), m = (int)t.size();
    // 每个起点都试一遍，匹配成功就记下来；起点只挪一位，所以重叠出现也能数到
    for (int i = 0; i + m <= n; i++) {
        int j = 0;
        while (j < m && s[i + j] == t[j]) j++;
        if (j == m) ans.push_back(i);
    }
    return ans;
}`,
      py: `def all_indexes(s, t):
    ans = []
    n = len(s)
    m = len(t)
    # 每个起点都试一遍；起点只挪一位，所以重叠出现也能数到
    for i in range(n - m + 1):
        j = 0
        while j < m and s[i + j] == t[j]:
            j += 1
        if j == m:
            ans.append(i)
    return ans`,
      idea: ["枚举 `s` 的每个起点，逐个和 `t` 比对。", "匹配成功就把起点加入答案；起点每次只前进一位，所以重叠出现的位置也不会漏掉。"],
      time: "O(n * m)",
      space: "O(出现次数)",
      methodName: "逐位匹配"
    },

    /* ---------------- 4. 不重叠计数的子串出现次数 ---------------- */
    {
      id: "sf-non-overlap-count",
      title: "不重叠计数的子串出现次数",
      difficulty: "中等",
      fn: "non_overlap_count",
      params: [["s", "string"], ["t", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定字符串 `s` 和非空字符串 `t`，统计 `t` 作为连续子串在 `s` 中出现的次数。计数采用**不重叠**规则：从左往右找，每找到一次就跳过这整个子串继续往后找。例如 `aaaa` 中 `aa` 只算 2 次，而不是 3 次。",
      constraints: ["0 <= s.length <= 100", "1 <= t.length <= 100", "s、t 只含小写字母"],
      notes: ["aaaa 里找到下标 0 的 aa 之后，跳到下标 2 再找一次，共 2 次。", "abababa 里 aba 先在 0 出现，跳过后在 4 再出现，共 2 次。", "abc 里没有 d，出现 0 次。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const s = randStr(r, n, i % 2 === 0 ? "ab" : "abc");
        const t = randStr(r, r.int(1, 3), i % 2 === 0 ? "ab" : "abc");
        return [s, t];
      },
      edges: [["aaaa", "aa"], ["abababa", "aba"], ["abc", "d"], ["aaaaa", "aaa"], ["abcabc", "abc"]],
      cpp: `int non_overlap_count(string& s, string& t) {
    int n = (int)s.size(), m = (int)t.size();
    int cnt = 0;
    int i = 0;
    while (i + m <= n) {
        int j = 0;
        while (j < m && s[i + j] == t[j]) j++;
        if (j == m) {       // 找到一次后整段跳过，保证不重叠
            cnt++;
            i += m;
        } else {
            i++;
        }
    }
    return cnt;
}`,
      py: `def non_overlap_count(s, t):
    n = len(s)
    m = len(t)
    cnt = 0
    i = 0
    while i + m <= n:
        j = 0
        while j < m and s[i + j] == t[j]:
            j += 1
        if j == m:
            cnt += 1
            i += m          # 找到一次后整段跳过
        else:
            i += 1
    return cnt`,
      idea: ["从左往右扫描匹配。", "一旦匹配成功，计数加一，然后让起点直接跳过整个 `t` 的长度，这样同一段字符不会被重复计数。", "匹配失败时起点只前进一位。"],
      time: "O(n * m)",
      space: "O(1)",
      methodName: "贪心跳跃"
    },

    /* ---------------- 5. 从指定位置起查找子串 ---------------- */
    {
      id: "sf-from-position",
      title: "从指定位置起查找子串",
      difficulty: "简单",
      fn: "find_from_position",
      params: [["s", "string"], ["t", "string"], ["start", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定字符串 `s`、非空字符串 `t` 和非负整数 `start`（`start` 不超过 `s` 的长度）。从下标 `start` 开始往后找 `t` 第一次出现的起始下标；找不到返回 `-1`。`start` 之前的出现都不算。",
      constraints: ["0 <= s.length <= 100", "1 <= t.length <= 100", "0 <= start <= s.length", "s、t 只含小写字母"],
      notes: ["ababab 里 ab 在下标 0 和 2 出现，从 1 开始找，第一个是 2。", "ababab 里下标最大才是 4，从 5 开始找不到，返回 -1。", "从 0 开始找就是普通的第一次出现，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const s = randStr(r, n, i % 2 === 0 ? "ab" : "abc");
        const t = randStr(r, r.int(1, 4), i % 2 === 0 ? "ab" : "abc");
        const start = r.int(0, n);
        return [s, t, start];
      },
      edges: [
        ["ababab", "ab", 1],
        ["ababab", "ab", 5],
        ["ababab", "ab", 0],
        ["abc", "c", 2],
        ["abc", "abc", 1]
      ],
      cpp: `int find_from_position(string& s, string& t, int start) {
    int n = (int)s.size(), m = (int)t.size();
    // 起点从 start 开始枚举，而不是从 0
    for (int i = start; i + m <= n; i++) {
        int j = 0;
        while (j < m && s[i + j] == t[j]) j++;
        if (j == m) return i;
    }
    return -1;
}`,
      py: `def find_from_position(s, t, start):
    n = len(s)
    m = len(t)
    # 起点从 start 开始枚举，而不是从 0
    for i in range(start, n - m + 1):
        j = 0
        while j < m and s[i + j] == t[j]:
            j += 1
        if j == m:
            return i
    return -1`,
      idea: ["和普通查找一样，只是枚举起点的范围从 `start` 开始，而不是从 0。", "第一个能完整匹配的位置就是答案。"],
      time: "O(n * m)",
      space: "O(1)",
      methodName: "限定起点范围"
    },

    /* ---------------- 6. 子串第k次出现的下标 ---------------- */
    {
      id: "sf-nth-index",
      title: "子串第k次出现的下标",
      difficulty: "中等",
      fn: "nth_index",
      params: [["s", "string"], ["t", "string"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定字符串 `s`、非空字符串 `t` 和正整数 `k`，返回 `t` 作为连续子串在 `s` 中**第 `k` 次**出现的起始下标（允许重叠，第一次出现算第 1 次）。如果出现次数不足 `k` 次，返回 `-1`。",
      constraints: ["0 <= s.length <= 100", "1 <= t.length <= 100", "1 <= k <= 100", "s、t 只含小写字母"],
      notes: ["ababab 里 ab 出现三次，第 2 次从下标 2 开始。", "ababab 里 ab 只有三次，问第 4 次，返回 -1。", "abc 的第 1 次出现从下标 0 开始。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const s = randStr(r, n, i % 2 === 0 ? "ab" : "abc");
        const t = randStr(r, r.int(1, 3), i % 2 === 0 ? "ab" : "abc");
        /* 在生成器里先数一遍出现次数，再挑一个可能超出范围的 k */
        let count = 0;
        for (let p = 0; p + t.length <= s.length; p++) {
          if (s.slice(p, p + t.length) === t) count++;
        }
        const k = r.int(1, count + 2);
        return [s, t, k];
      },
      edges: [
        ["ababab", "ab", 2],
        ["ababab", "ab", 4],
        ["abc", "abc", 1],
        ["aaaa", "aa", 3],
        ["abc", "d", 1]
      ],
      cpp: `int nth_index(string& s, string& t, int k) {
    int n = (int)s.size(), m = (int)t.size();
    int seen = 0;
    for (int i = 0; i + m <= n; i++) {
        int j = 0;
        while (j < m && s[i + j] == t[j]) j++;
        if (j == m) {
            seen++;
            if (seen == k) return i;   // 数到第 k 次就返回
        }
    }
    return -1;
}`,
      py: `def nth_index(s, t, k):
    n = len(s)
    m = len(t)
    seen = 0
    for i in range(n - m + 1):
        j = 0
        while j < m and s[i + j] == t[j]:
            j += 1
        if j == m:
            seen += 1
            if seen == k:      # 数到第 k 次就返回
                return i
    return -1`,
      idea: ["枚举每个起点并逐字符匹配。", "每匹配成功一次就把计数器加一，数到第 `k` 次时返回当前起点；扫描结束还不够 `k` 次就返回 `-1`。"],
      time: "O(n * m)",
      space: "O(1)",
      methodName: "计数定位"
    },

    /* ---------------- 7. 前缀匹配判断 ---------------- */
    {
      id: "sf-starts-with",
      title: "前缀匹配判断",
      difficulty: "简单",
      fn: "starts_with",
      params: [["s", "string"], ["t", "string"]],
      ret: "bool",
      cases: 32,
      intro: "给定字符串 `s` 和 `t`（`t` 可以为空），判断 `t` 是不是 `s` 的**前缀**：即 `s` 的开头正好是 `t`。空串是任何字符串的前缀。",
      constraints: ["0 <= s.length <= 100", "0 <= t.length <= 100", "s、t 只含小写字母"],
      notes: ["hello 以 he 开头，返回 true。", "hello 不以 lo 开头（lo 在末尾），返回 false。", "空串是任何串的前缀，t 为空时返回 true。"],
      gen: function (r, i) {
        const chars = i % 3 === 0 ? "ab" : (i % 3 === 1 ? "abc" : "abcdefghijklmnopqrstuvwxyz");
        const n = r.int(0, 100);
        const s = randStr(r, n, chars);
        if (i % 4 === 0) {
          const m = r.int(0, n);
          return [s, s.slice(0, m)];
        }
        if (i % 4 === 2) return [s, randStr(r, r.int(0, 5), "xyz")];
        return [s, randStr(r, r.int(0, 3), chars)];
      },
      edges: [["hello", "he"], ["hello", "lo"], ["abc", ""], ["", ""], ["abc", "abcd"]],
      cpp: `bool starts_with(string& s, string& t) {
    int n = (int)s.size(), m = (int)t.size();
    if (m > n) return false;          // 比 s 还长的串不可能是前缀
    for (int i = 0; i < m; i++) {
        if (s[i] != t[i]) return false;   // 有一位对不上就不是前缀
    }
    return true;
}`,
      py: `def starts_with(s, t):
    n = len(s)
    m = len(t)
    if m > n:                 # 比 s 还长，不可能是前缀
        return False
    for i in range(m):
        if s[i] != t[i]:
            return False
    return True`,
      idea: ["先比长度：`t` 比 `s` 长时一定不是前缀。", "然后从第 0 位开始逐位比较，出现不同就立刻返回 `false`；全部相同就是前缀。"],
      time: "O(|t|)",
      space: "O(1)",
      methodName: "逐位比较"
    },

    /* ---------------- 8. 最长公共前后缀长度 ---------------- */
    {
      id: "sf-longest-border",
      title: "最长公共前后缀长度",
      difficulty: "中等",
      fn: "longest_border",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定字符串 `s`，找出它**最长的真前缀**，使得这个前缀同时也是 `s` 的后缀（真前缀指不等于 `s` 本身）。返回这个最长公共前后缀的长度；不存在就返回 `0`。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["abcab 的前缀 ab 也是后缀 ab，最长公共前后缀长度是 2。", "aaaa 的前缀 aaa 也是后缀 aaa，长度 3。", "abc 没有任何真前缀同时是后缀，返回 0。"],
      gen: function (r, i) {
        const mode = i % 4;
        const chars = i % 2 === 0 ? "ab" : "abc";
        if (mode === 0) {
          const n = r.int(0, 100);
          return [randStr(r, n, chars)];
        }
        if (mode === 1) {
          const pre = randStr(r, r.int(1, 4), "ab");
          const mid = randStr(r, r.int(0, 20), chars);
          return [(pre + mid + pre).slice(0, 100)];
        }
        if (mode === 2) {
          const n = r.int(1, 50);
          let s = "";
          const c = r.pick("ab");
          for (let k = 0; k < n; k++) s += c;
          return [s];
        }
        return [randStr(r, r.int(0, 100), "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [["abcab"], ["aaaa"], ["abc"], ["aabaa"], [""]],
      cpp: `int longest_border(string& s) {
    int n = (int)s.size();
    // 从最长的真前缀开始往短里试，第一个「前缀等于后缀」的长度就是答案
    for (int L = n - 1; L >= 1; L--) {
        bool ok = true;
        for (int k = 0; k < L; k++) {
            if (s[k] != s[n - L + k]) { ok = false; break; }
        }
        if (ok) return L;
    }
    return 0;
}`,
      py: `def longest_border(s):
    n = len(s)
    # 从最长的真前缀开始往短里试
    for L in range(n - 1, 0, -1):
        ok = True
        for k in range(L):
            if s[k] != s[n - L + k]:
                ok = False
                break
        if ok:
            return L
    return 0`,
      idea: ["公共前后缀就是一个长度 `L < n`，满足 `s[0..L-1] == s[n-L..n-1]`。", "从最长的候选 `L = n - 1` 开始往短里试，第一个满足条件的长度就是最长公共前后缀。", "全都试完没有就返回 0。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举长度",
      challenge: "O(n)"
    },

    /* ---------------- 9. 所有公共前后缀的长度 ---------------- */
    {
      id: "sf-all-borders",
      title: "所有公共前后缀的长度",
      difficulty: "中等",
      fn: "all_borders",
      params: [["s", "string"]],
      ret: "int[]",
      cases: 32,
      intro: "给定字符串 `s`，返回它所有**公共前后缀**的长度：长度 `L` 满足 `L < |s|`，且 `s` 的前 `L` 个字符组成的串等于 `s` 的后 `L` 个字符组成的串。把所有满足条件的长度按从小到大排列返回；没有就返回空数组。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["aaa 的长度 1 和 2 都满足，返回 [1, 2]。", "abcab 只有长度 2 满足（前后缀都是 ab）。", "abc 没有任何公共前后缀，返回空数组。"],
      gen: function (r, i) {
        const mode = i % 4;
        const chars = i % 2 === 0 ? "ab" : "abc";
        if (mode === 0) return [randStr(r, r.int(0, 100), chars)];
        if (mode === 1) {
          const pre = randStr(r, r.int(1, 4), "ab");
          const mid = randStr(r, r.int(0, 20), chars);
          return [(pre + mid + pre).slice(0, 100)];
        }
        if (mode === 2) {
          const n = r.int(1, 50);
          let s = "";
          const c = r.pick("ab");
          for (let k = 0; k < n; k++) s += c;
          return [s];
        }
        return [randStr(r, r.int(0, 100), "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [["aaa"], ["abcab"], ["abc"], ["aabaa"], [""]],
      cpp: `vector<int> all_borders(string& s) {
    vector<int> ans;
    int n = (int)s.size();
    // 每个可能的长度 L 都检查一次：前缀 s[0..L-1] 和后缀 s[n-L..n-1]
    for (int L = 1; L < n; L++) {
        bool ok = true;
        for (int k = 0; k < L; k++) {
            if (s[k] != s[n - L + k]) { ok = false; break; }
        }
        if (ok) ans.push_back(L);
    }
    return ans;
}`,
      py: `def all_borders(s):
    ans = []
    n = len(s)
    # 每个可能的长度 L 都检查一次
    for L in range(1, n):
        ok = True
        for k in range(L):
            if s[k] != s[n - L + k]:
                ok = False
                break
        if ok:
            ans.append(L)
    return ans`,
      idea: ["长度 `L` 从 1 到 `n - 1` 逐个试。", "对每个候选长度，逐位比较前缀和后缀；成立就把它加入答案。", "因为长度是从小到大枚举的，答案天然按升序排列。"],
      time: "O(n^2)",
      space: "O(公共前后缀个数)",
      methodName: "枚举长度"
    },

    /* ---------------- 10. 两个字符串的公共前缀长度 ---------------- */
    {
      id: "sf-two-prefix-len",
      title: "两个字符串的公共前缀长度",
      difficulty: "简单",
      fn: "two_prefix_len",
      params: [["s", "string"], ["t", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定两个字符串 `s` 和 `t`，返回它们**最长公共前缀**的长度：从第 0 位开始，最多能连续有多少个字符相同。任何一方为空或第 0 位就不同时，答案是 `0`。",
      constraints: ["0 <= s.length, t.length <= 100", "s、t 只含小写字母"],
      notes: ["flower 和 flow 前四个字符 flow 相同，答案是 4。", "abc 和 xyz 第一位就不同，答案是 0。", "空串和任何串都没有公共前缀，答案是 0。"],
      gen: function (r, i) {
        const chars = i % 3 === 0 ? "ab" : (i % 3 === 1 ? "abc" : "abcdefghijklmnopqrstuvwxyz");
        const n = r.int(0, 100);
        const s = randStr(r, n, chars);
        if (i % 2 === 0) {
          const m = r.int(0, n);
          return [s, s.slice(0, m) + randStr(r, r.int(0, 5), "xyz")];
        }
        return [s, randStr(r, r.int(0, 100), chars)];
      },
      edges: [["flower", "flow"], ["abc", "xyz"], ["", "abc"], ["abc", "abc"], ["ab", "abc"]],
      cpp: `int two_prefix_len(string& s, string& t) {
    int n = (int)s.size(), m = (int)t.size();
    int k = 0;
    // 从头开始往后挪，遇到不同或有一方走完就停
    while (k < n && k < m && s[k] == t[k]) k++;
    return k;
}`,
      py: `def two_prefix_len(s, t):
    n = len(s)
    m = len(t)
    k = 0
    # 从头开始往后挪，遇到不同或有一方走完就停
    while k < n and k < m and s[k] == t[k]:
        k += 1
    return k`,
      idea: ["用一个下标从 0 开始同时扫两个字符串。", "只要两个字符串都还没结束、且当前字符相同，就把长度加一继续；第一次对不上就停下，已走的长度就是答案。"],
      time: "O(min(n, m))",
      space: "O(1)",
      methodName: "同步扫描"
    },

    /* ---------------- 11. 两串中所有不同的位置 ---------------- */
    {
      id: "sf-mismatch-positions",
      title: "两串中所有不同的位置",
      difficulty: "简单",
      fn: "mismatch_positions",
      params: [["s", "string"], ["t", "string"]],
      ret: "int[]",
      cases: 32,
      intro: "给定两个**长度相同**的字符串 `s` 和 `t`，逐位比较，返回所有字符不同的下标，按从小到大排列。如果完全相同，返回空数组。",
      constraints: ["0 <= s.length = t.length <= 100", "s、t 只含小写字母"],
      notes: ["abc 和 abd 只有下标 2 不同（c 与 d），返回 [2]。", "两串完全一样，没有不同位置，返回空数组。", "ab 和 cd 两个位置都不同，返回 [0, 1]。"],
      gen: function (r, i) {
        const chars = i % 3 === 0 ? "ab" : (i % 3 === 1 ? "abc" : "abcdefghijklmnopqrstuvwxyz");
        const n = r.int(0, 100);
        const s = randStr(r, n, chars);
        if (i % 3 === 0) return [s, s];
        if (i % 3 === 1) {
          const tArr = s.split("");
          if (n > 0) {
            const cnt = r.int(1, Math.min(2, n));
            for (let k = 0; k < cnt; k++) {
              const p = r.int(0, n - 1);
              tArr[p] = r.pick("xyz");
            }
          }
          return [s, tArr.join("")];
        }
        return [s, randStr(r, n, chars)];
      },
      edges: [["abc", "abd"], ["abc", "abc"], ["ab", "cd"], ["", ""], ["aab", "aba"]],
      cpp: `vector<int> mismatch_positions(string& s, string& t) {
    vector<int> ans;
    // 两串等长，逐位比较即可
    for (int i = 0; i < (int)s.size(); i++) {
        if (s[i] != t[i]) ans.push_back(i);
    }
    return ans;
}`,
      py: `def mismatch_positions(s, t):
    ans = []
    # 两串等长，逐位比较即可
    for i in range(len(s)):
        if s[i] != t[i]:
            ans.append(i)
    return ans`,
      idea: ["两串长度相同，直接按下标逐位比较。", "把字符不同的下标收集到答案数组里，顺序天然是从小到大。"],
      time: "O(n)",
      space: "O(不同位置个数)",
      methodName: "逐位比较"
    },

    /* ---------------- 12. 替换第一次出现的子串 ---------------- */
    {
      id: "sf-replace-first",
      title: "替换第一次出现的子串",
      difficulty: "中等",
      fn: "replace_first",
      params: [["s", "string"], ["t", "string"], ["r", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定字符串 `s`、非空字符串 `t` 和字符串 `r`（`r` 可以为空）。把 `s` 中 `t` **第一次**出现的那一段替换成 `r`，返回替换后的字符串。如果 `s` 里根本没有 `t`，原样返回 `s`。",
      constraints: ["0 <= s.length <= 100", "1 <= t.length <= 100", "0 <= r.length <= 20", "s、t、r 只含小写字母"],
      notes: ["abcabc 里第一次出现的 abc 在下标 0，替换成 X 后得到 Xabc。", "abc 里没有 d，替换不发生，返回 abc。", "aaa 里第一次出现的 a 在下标 0，替换成 bb 后得到 bbaa。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const s = randStr(r, n, i % 2 === 0 ? "ab" : "abc");
        const t = randStr(r, r.int(1, 3), i % 2 === 0 ? "ab" : "abc");
        const rep = randStr(r, r.int(0, 3), "xyz");
        if (i % 3 === 0 && n > 0) {
          const st = r.int(0, n - 1);
          return [s, s.slice(st, st + r.int(1, Math.min(3, n - st))), rep];
        }
        return [s, t, rep];
      },
      edges: [
        ["abcabc", "abc", "X"],
        ["abc", "d", "x"],
        ["aaa", "a", "bb"],
        ["ab", "ab", ""],
        ["abc", "bc", "XY"]
      ],
      cpp: `string replace_first(string& s, string& t, string& r) {
    int n = (int)s.size(), m = (int)t.size();
    // 先定位第一次出现的位置
    int pos = -1;
    for (int i = 0; i + m <= n; i++) {
        int j = 0;
        while (j < m && s[i + j] == t[j]) j++;
        if (j == m) { pos = i; break; }
    }
    if (pos < 0) return s;              // 没出现就原样返回
    // 拼出「前段 + 替换串 + 后段」
    string out = "";
    for (int i = 0; i < pos; i++) out.push_back(s[i]);
    out = out + r;
    for (int i = pos + m; i < n; i++) out.push_back(s[i]);
    return out;
}`,
      py: `def replace_first(s, t, r):
    n = len(s)
    m = len(t)
    # 先定位第一次出现的位置
    pos = -1
    for i in range(n - m + 1):
        j = 0
        while j < m and s[i + j] == t[j]:
            j += 1
        if j == m:
            pos = i
            break
    if pos < 0:
        return s                     # 没出现就原样返回
    return s[:pos] + r + s[pos + m:]`,
      idea: ["先用逐位匹配找到 `t` 第一次出现的起始下标。", "找不到就原样返回。找到了就把 `s` 切成「出现位置之前」「出现的那一段」「之后」三块，中间那块换成 `r` 再拼起来。"],
      time: "O(n * m)",
      space: "O(n)",
      methodName: "定位后拼接"
    },

    /* ---------------- 13. 标记被子串覆盖的位置 ---------------- */
    {
      id: "sf-covered-marker",
      title: "标记被子串覆盖的位置",
      difficulty: "中等",
      fn: "covered_marker",
      params: [["s", "string"], ["t", "string"]],
      ret: "bool[]",
      cases: 32,
      intro: "给定字符串 `s` 和非空字符串 `t`。`t` 在 `s` 中可能有多次出现并互相重叠。请返回一个长度等于 `|s|` 的布尔数组，第 `i` 位为 `true` 当且仅当下标 `i` 被**至少一次** `t` 的出现覆盖（允许重叠）。",
      constraints: ["0 <= s.length <= 100", "1 <= t.length <= 100", "s、t 只含小写字母"],
      notes: ["ababa 里 aba 从 0 和 2 开始出现，覆盖了全部 5 个位置，返回全 true。", "abc 里没有 d，没有任何位置被覆盖，返回全 false。", "aaaa 里 aa 覆盖了全部 4 个位置。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const s = randStr(r, n, i % 2 === 0 ? "ab" : "abc");
        const t = randStr(r, r.int(1, 3), i % 2 === 0 ? "ab" : "abc");
        return [s, t];
      },
      edges: [
        ["ababa", "aba"],
        ["abc", "d"],
        ["aaaa", "aa"],
        ["abc", "abc"],
        ["abab", "ba"]
      ],
      cpp: `vector<bool> covered_marker(string& s, string& t) {
    int n = (int)s.size(), m = (int)t.size();
    vector<bool> ans(n, false);
    // 每找到一次出现，就把这段区间里的位置都标记为 true
    for (int i = 0; i + m <= n; i++) {
        int j = 0;
        while (j < m && s[i + j] == t[j]) j++;
        if (j == m) {
            for (int k = i; k < i + m; k++) ans[k] = true;
        }
    }
    return ans;
}`,
      py: `def covered_marker(s, t):
    n = len(s)
    m = len(t)
    ans = [False] * n
    # 每找到一次出现，就把这段区间里的位置都标记为 True
    for i in range(n - m + 1):
        j = 0
        while j < m and s[i + j] == t[j]:
            j += 1
        if j == m:
            for k in range(i, i + m):
                ans[k] = True
    return ans`,
      idea: ["枚举 `t` 的每一次出现。", "对每次出现，把它覆盖的下标区间全部标记成 `true`；多次出现重叠也没关系，重复标记不影响结果。"],
      time: "O(n * m)",
      space: "O(n)",
      methodName: "逐次标记"
    },

    /* ---------------- 14. 循环移位包含判定 ---------------- */
    {
      id: "sf-rotation-contains",
      title: "循环移位包含判定",
      difficulty: "中等",
      fn: "rotation_contains",
      params: [["s", "string"], ["t", "string"]],
      ret: "bool",
      cases: 32,
      intro: "给定两个字符串 `s` 和 `t`，判断 `t` 是否由 `s` **循环移位**得到：把 `s` 从中间某个位置切开，交换两半的位置拼起来得到 `t`。例如 `abcde` 可以移位得到 `cdeab`。两个空串也算互为循环移位。",
      constraints: ["0 <= s.length, t.length <= 40", "s、t 只含小写字母"],
      notes: ["abcde 从 c 处切开，得到 cdeab，返回 true。", "abcde 和 abced 只是最后两位交换，不是循环移位，返回 false。", "两个空串互为循环移位，返回 true。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const s = randStr(r, n, "abc");
        if (i % 3 === 0) {
          if (n === 0) return [s, ""];
          const k = r.int(0, n - 1);
          return [s, s.slice(k) + s.slice(0, k)];
        }
        if (i % 3 === 1) return [s, randStr(r, n, "abc")];
        const rev = s.split("").reverse().join("");
        return [s, rev];
      },
      edges: [
        ["abcde", "cdeab"],
        ["abcde", "abced"],
        ["", ""],
        ["ab", "ba"],
        ["abc", "abc"]
      ],
      cpp: `bool rotation_contains(string& s, string& t) {
    int n = (int)s.size(), m = (int)t.size();
    if (n != m) return false;      // 长度不同一定不可能
    if (n == 0) return true;
    // s + s 里包含了 s 的所有循环移位，只要找 t 是不是它的子串
    string ss = s + s;
    for (int i = 0; i + n <= (int)ss.size(); i++) {
        int j = 0;
        while (j < n && ss[i + j] == t[j]) j++;
        if (j == n) return true;
    }
    return false;
}`,
      py: `def rotation_contains(s, t):
    n = len(s)
    m = len(t)
    if n != m:               # 长度不同一定不可能
        return False
    if n == 0:
        return True
    # s + s 里包含了 s 的所有循环移位
    ss = s + s
    for i in range(n + 1):
        j = 0
        while j < n and ss[i + j] == t[j]:
            j += 1
        if j == n:
            return True
    return False`,
      idea: ["长度不同时直接返回 `false`。", "把 `s` 接在自己后面得到 `s + s`：`s` 的所有循环移位都会作为长度 `n` 的子串出现。", "在 `s + s` 里查找 `t` 是否存在即可。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "接长一倍再查找"
    },

    /* ---------------- 15. 长度为k的回文窗口起点 ---------------- */
    {
      id: "sf-palindrome-window-starts",
      title: "长度为k的回文窗口起点",
      difficulty: "中等",
      fn: "palindrome_window_starts",
      params: [["s", "string"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个非空字符串 `s` 和正整数 `k`（`1 <= k <= |s|`）。请找出 `s` 中所有长度为 `k` 的**回文**连续子串，返回它们的起始下标，按从小到大排列。没有就返回空数组。",
      constraints: ["1 <= s.length <= 40", "1 <= k <= s.length", "s 只含小写字母"],
      notes: ["abacaba 的长度 3 窗口依次是 aba、bac、aca、cab、aba，其中下标 0、2、4 是回文。", "abc 只有一个长度 3 的窗口 abc，不是回文，返回空数组。", "aaaa 的长度 2 窗口共 3 个，全部是回文，返回 [0, 1, 2]。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const s = randStr(r, n, i % 2 === 0 ? "ab" : "abc");
        const k = r.int(1, n);
        return [s, k];
      },
      edges: [["abacaba", 3], ["abc", 3], ["aaaa", 2], ["a", 1], ["abcba", 5]],
      cpp: `vector<int> palindrome_window_starts(string& s, int k) {
    vector<int> ans;
    int n = (int)s.size();
    for (int i = 0; i + k <= n; i++) {
        // 用左右指针检查 s[i..i+k-1] 是否回文
        int a = i, b = i + k - 1;
        bool ok = true;
        while (a < b) {
            if (s[a] != s[b]) { ok = false; break; }
            a++;
            b--;
        }
        if (ok) ans.push_back(i);
    }
    return ans;
}`,
      py: `def palindrome_window_starts(s, k):
    ans = []
    n = len(s)
    for i in range(n - k + 1):
        # 用左右指针检查 s[i..i+k-1] 是否回文
        a = i
        b = i + k - 1
        ok = True
        while a < b:
            if s[a] != s[b]:
                ok = False
                break
            a += 1
            b -= 1
        if ok:
            ans.append(i)
    return ans`,
      idea: ["枚举所有长度为 `k` 的窗口起点。", "对每个窗口用左右双指针向中间夹，检查是否回文。", "是回文就把起点收进答案。"],
      time: "O(n * k)",
      space: "O(答案个数)",
      methodName: "枚举窗口判回文"
    },

    /* ---------------- 16. 两个字符串的最长公共子串长度 ---------------- */
    {
      id: "sf-longest-common-substring-len",
      title: "两个字符串的最长公共子串长度",
      difficulty: "中等",
      fn: "longest_common_substring_len",
      params: [["s", "string"], ["t", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定两个字符串 `s` 和 `t`，找出它们**最长的公共连续子串**，返回这个子串的长度。如果没有任何公共字符（或有一方为空），返回 `0`。",
      constraints: ["0 <= s.length, t.length <= 40", "s、t 只含小写字母"],
      notes: ["abcde 和 xbcdy 的最长公共子串是 bcd，长度 3。", "abc 和 xyz 没有公共字符，返回 0。", "abab 和 baba 的最长公共子串是 aba（或 bab），长度 3。"],
      gen: function (r, i) {
        const chars = i % 2 === 0 ? "ab" : "abc";
        const n = r.int(0, 40);
        const s = randStr(r, n, chars);
        if (i % 3 === 0 && n > 0) {
          const L = r.int(1, Math.min(6, n));
          const st = r.int(0, n - L);
          const sub = s.slice(st, st + L);
          const t = randStr(r, r.int(0, 6), chars) + sub + randStr(r, r.int(0, 6), chars);
          return [s, t.slice(0, 40)];
        }
        return [s, randStr(r, r.int(0, 40), chars)];
      },
      edges: [["abcde", "xbcdy"], ["abc", "xyz"], ["", "abc"], ["abab", "baba"], ["abc", "abc"]],
      cpp: `int longest_common_substring_len(string& s, string& t) {
    int n = (int)s.size(), m = (int)t.size();
    int best = 0;
    // 枚举两个串各自的起点，从这对起点往后读相同的字符
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {
            int k = 0;
            while (i + k < n && j + k < m && s[i + k] == t[j + k]) k++;
            if (k > best) best = k;
        }
    }
    return best;
}`,
      py: `def longest_common_substring_len(s, t):
    n = len(s)
    m = len(t)
    best = 0
    # 枚举两个串各自的起点，从这对起点往后读相同的字符
    for i in range(n):
        for j in range(m):
            k = 0
            while i + k < n and j + k < m and s[i + k] == t[j + k]:
                k += 1
            if k > best:
                best = k
    return best`,
      idea: ["公共子串的起点一定分别是 `s` 的某个下标和 `t` 的某个下标。", "枚举所有起点对，从这对起点同时往后读，连续相同多久就是这段公共子串有多长。", "全程取最大值即可。"],
      time: "O(n * m * min(n, m))",
      space: "O(1)",
      methodName: "枚举起点对",
      challenge: "O(n * m)"
    },

    /* ---------------- 17. 模式串的前缀函数表 ---------------- */
    {
      id: "sf-prefix-function",
      title: "模式串的前缀函数表",
      difficulty: "中等",
      fn: "prefix_function",
      params: [["s", "string"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，返回它的**前缀函数**数组 `pi`：`pi[i]` 表示 `s` 的前 `i+1` 个字符组成的子串里，**最长的真前缀且同时是后缀**的长度。`pi` 的长度等于 `|s|`；空串返回空数组。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["ababaca 的前缀函数是 [0, 0, 1, 2, 3, 0, 1]。", "abc 任何前缀都没有公共前后缀，结果全是 0。", "aaaa 每个前缀的公共前后缀依次是 0、1、2、3。"],
      gen: function (r, i) {
        const mode = i % 3;
        const chars = mode === 0 ? "ab" : (mode === 1 ? "abc" : "abcdefghijklmnopqrstuvwxyz");
        const n = r.int(0, 100);
        return [randStr(r, n, chars)];
      },
      edges: [["ababaca"], ["abc"], ["aaaa"], [""], ["aabaa"]],
      cpp: `vector<int> prefix_function(string& s) {
    int n = (int)s.size();
    vector<int> pi(n, 0);
    for (int i = 1; i < n; i++) {
        // 先继承前一位的答案，再逐级回退，直到能接上或退到 0
        int j = pi[i - 1];
        while (j > 0 && s[i] != s[j]) j = pi[j - 1];
        if (s[i] == s[j]) j++;
        pi[i] = j;
    }
    return pi;
}`,
      py: `def prefix_function(s):
    n = len(s)
    pi = [0] * n
    for i in range(1, n):
        # 先继承前一位的答案，再逐级回退
        j = pi[i - 1]
        while j > 0 and s[i] != s[j]:
            j = pi[j - 1]
        if s[i] == s[j]:
            j += 1
        pi[i] = j
    return pi`,
      idea: ["`pi[i]` 是前缀 `s[0..i]` 的最长公共前后缀长度，它最多比 `pi[i-1]` 大 1。", "先取 `j = pi[i-1]`，如果 `s[i] != s[j]` 就让 `j` 回退到 `pi[j-1]`，直到能接上或退到 0。", "接上时 `j` 加一，写进 `pi[i]`。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "KMP 前缀函数"
    },

    /* ---------------- 18. 最早出现的模式串下标 ---------------- */
    {
      id: "sf-earliest-pattern-index",
      title: "最早出现的模式串下标",
      difficulty: "中等",
      fn: "earliest_pattern_index",
      params: [["s", "string"], ["pats", "string[]"]],
      ret: "int",
      cases: 32,
      intro: "给定字符串 `s` 和若干非空模式串 `pats`。对每个模式找出它在 `s` 中第一次出现的起始下标；返回**首次出现下标最小**的那个模式在 `pats` 中的下标。规则：先比首次出现下标小的；下标相同时取长度较短的模式；长度也相同时取在数组里更靠前的那个。如果一个模式都没出现，返回 `-1`。",
      constraints: ["0 <= s.length <= 100", "1 <= pats.length <= 8", "1 <= pats[k].length <= 10", "所有字符都是小写字母"],
      notes: ["bc 在 abcabc 里下标 1 出现，abc 在下标 0 出现，最早的是 abc（数组下标 1），返回 1。", "两个模式 x、y 都不在 abc 里，返回 -1。", "abc 在下标 0 出现、c 在下标 2 出现，最早的是 abc（数组下标 1），返回 1。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const s = randStr(r, n, "abc");
        const count = r.int(1, 5);
        const pats = [];
        for (let k = 0; k < count; k++) pats.push(randStr(r, r.int(1, 4), "abc"));
        if (i % 2 === 0 && n > 0) {
          const L = r.int(1, Math.min(3, n));
          const st = r.int(0, n - L);
          pats.push(s.slice(st, st + L));
        }
        return [s, pats];
      },
      edges: [
        ["abcabc", ["bc", "abc"]],
        ["abc", ["x", "y"]],
        ["abc", ["c", "abc"]],
        ["aaa", ["aa", "a"]],
        ["ab", ["b", "a"]]
      ],
      cpp: `int earliest_pattern_index(string& s, vector<string>& pats) {
    int n = (int)s.size();
    int bestIdx = -1, bestPos = -1, bestLen = 0;
    for (int p = 0; p < (int)pats.size(); p++) {
        int m = (int)pats[p].size();
        // 先找这个模式第一次出现的下标
        int pos = -1;
        for (int i = 0; i + m <= n; i++) {
            int j = 0;
            while (j < m && s[i + j] == pats[p][j]) j++;
            if (j == m) { pos = i; break; }
        }
        if (pos < 0) continue;               // 这个模式没出现
        bool better = false;
        if (bestIdx < 0) better = true;
        else if (pos < bestPos) better = true;
        else if (pos == bestPos && m < bestLen) better = true;
        if (better) { bestIdx = p; bestPos = pos; bestLen = m; }
    }
    return bestIdx;
}`,
      py: `def earliest_pattern_index(s, pats):
    n = len(s)
    best_idx = -1
    best_pos = -1
    best_len = 0
    for p in range(len(pats)):
        m = len(pats[p])
        # 先找这个模式第一次出现的下标
        pos = -1
        for i in range(n - m + 1):
            j = 0
            while j < m and s[i + j] == pats[p][j]:
                j += 1
            if j == m:
                pos = i
                break
        if pos < 0:
            continue                     # 这个模式没出现
        better = False
        if best_idx < 0:
            better = True
        elif pos < best_pos:
            better = True
        elif pos == best_pos and m < best_len:
            better = True
        if better:
            best_idx = p
            best_pos = pos
            best_len = m
    return best_idx`,
      idea: ["对每个模式串分别做一次普通子串查找，得到它第一次出现的下标。", "比较所有模式的首次出现下标，选最小的；若相同则取长度更短的，仍相同则保留数组里更靠前的。", "一个都没出现时返回 `-1`。"],
      time: "O(|pats| * n * L)",
      space: "O(1)",
      methodName: "逐个查找再比较"
    },

    /* ---------------- 19. 至多一处不同的子串首次下标 ---------------- */
    {
      id: "sf-approx-first-index",
      title: "至多一处不同的子串首次下标",
      difficulty: "中等",
      fn: "approx_first_index",
      params: [["s", "string"], ["t", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定字符串 `s` 和非空字符串 `t`。在 `s` 中找与 `t` **等长**的连续子串，如果某个子串与 `t` **最多只有一个字符不同**（也可以完全相同），就称它是近似匹配。返回最早出现的近似匹配的起始下标；没有就返回 `-1`。",
      constraints: ["0 <= s.length <= 100", "1 <= t.length <= 100", "s、t 只含小写字母"],
      notes: ["abcde 的长度 3 窗口中，bcd 与 bxd 只有第 2 位不同，从下标 1 开始，返回 1。", "abcde 和 xyz 的每个等长窗口三位都不同，返回 -1。", "abcde 从下标 0 开始就是 abc，与 abc 完全相同，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const s = randStr(r, n, "abc");
        if (i % 3 === 0 && n >= 2) {
          const m = r.int(1, Math.min(6, n));
          const st = r.int(0, n - m);
          const arr = s.slice(st, st + m).split("");
          arr[r.int(0, m - 1)] = r.pick("abc");
          return [s, arr.join("")];
        }
        if (i % 3 === 1) {
          const m = r.int(1, Math.min(6, Math.max(1, n)));
          return [s, randStr(r, m, "abc")];
        }
        return [s, randStr(r, r.int(1, 5), "xyz")];
      },
      edges: [["abcde", "bxd"], ["abcde", "xyz"], ["abcde", "abc"], ["abc", "abd"], ["ab", "ba"]],
      cpp: `int approx_first_index(string& s, string& t) {
    int n = (int)s.size(), m = (int)t.size();
    for (int i = 0; i + m <= n; i++) {
        // 数一数这个窗口与 t 有几个位置不同
        int diff = 0;
        for (int j = 0; j < m; j++) {
            if (s[i + j] != t[j]) diff++;
        }
        if (diff <= 1) return i;      // 至多一处不同就算近似匹配
    }
    return -1;
}`,
      py: `def approx_first_index(s, t):
    n = len(s)
    m = len(t)
    for i in range(n - m + 1):
        # 数一数这个窗口与 t 有几个位置不同
        diff = 0
        for j in range(m):
            if s[i + j] != t[j]:
                diff += 1
        if diff <= 1:
            return i
    return -1`,
      idea: ["枚举 `s` 里每个与 `t` 等长的窗口。", "逐个位置比较，统计不同的字符个数；不超过 1 就说明是近似匹配，直接返回这个起点。", "所有窗口都不满足就返回 `-1`。"],
      time: "O(n * m)",
      space: "O(1)",
      methodName: "逐窗口计数差异"
    },

    /* ---------------- 20. 不同子串的个数 ---------------- */
    {
      id: "sf-distinct-substring-count",
      title: "不同子串的个数",
      difficulty: "中等",
      fn: "distinct_substring_count",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，统计它一共有多少个**互不相同**的非空连续子串。空串返回 `0`。",
      constraints: ["0 <= s.length <= 40", "s 只含小写字母"],
      notes: ["aaa 的子串有 a、aa、aaa，去重后是 3 个。", "abc 的非空子串是 a、b、c、ab、bc、abc，共 6 个。", "空串没有任何子串，返回 0。"],
      gen: function (r, i) {
        const chars = i % 3 === 0 ? "ab" : (i % 3 === 1 ? "abc" : "abcdefghijklmnopqrstuvwxyz");
        const n = r.int(0, 40);
        return [randStr(r, n, chars)];
      },
      edges: [["aaa"], ["abc"], [""], ["abab"], ["aaaa"]],
      cpp: `int distinct_substring_count(string& s) {
    int n = (int)s.size();
    int cnt = 0;
    // 枚举所有子串（起点 i、长度 len），看它在更靠前的位置是否已经出现过
    for (int len = 1; len <= n; len++) {
        for (int i = 0; i + len <= n; i++) {
            bool appeared = false;
            for (int j = 0; j < i; j++) {
                bool same = true;
                for (int d = 0; d < len; d++) {
                    if (s[i + d] != s[j + d]) { same = false; break; }
                }
                if (same) { appeared = true; break; }
            }
            if (!appeared) cnt++;      // 之前没出现过才算新子串
        }
    }
    return cnt;
}`,
      py: `def distinct_substring_count(s):
    seen = set()
    n = len(s)
    # 把所有子串都放进集合里自动去重
    for i in range(n):
        for j in range(i + 1, n + 1):
            seen.add(s[i:j])
    return len(seen)`,
      idea: ["所有非空子串由「起点 + 长度」唯一确定，把它们逐个枚举出来。", "同一个子串可能在多个位置出现，只算一次。", "C++ 里对每个子串检查它前面是否已经出现过；Python 里直接放进集合最后数个数。"],
      time: "O(n^3)",
      space: "O(n^2)",
      methodName: "枚举去重",
      challenge: "O(n^2)"
    },

    /* ---------------- 21. 两个字符串的最长重叠长度 ---------------- */
    {
      id: "sf-longest-overlap",
      title: "两个字符串的最长重叠长度",
      difficulty: "中等",
      fn: "longest_overlap",
      params: [["s", "string"], ["t", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定两个字符串 `s` 和 `t`，找出最大的长度 `L`（`0 <= L <= min(|s|, |t|)`），使得 `s` 的**后缀**（最后 `L` 个字符）正好等于 `t` 的**前缀**（前 `L` 个字符）。返回这个最长重叠长度 `L`；完全不重叠时返回 `0`。",
      constraints: ["0 <= s.length, t.length <= 40", "s、t 只含小写字母"],
      notes: ["abcde 的后缀 de 等于 def 的前缀 de，最长重叠长度是 2。", "abc 和 xyz 没有任何能对上的前后缀，返回 0。", "两个都是 abc 时，整体都能对上，返回 3。"],
      gen: function (r, i) {
        const chars = i % 2 === 0 ? "ab" : "abc";
        const n = r.int(0, 40);
        const s = randStr(r, n, chars);
        if (i % 2 === 0 && n > 0) {
          const L = r.int(1, Math.min(n, 6));
          const t = s.slice(n - L) + randStr(r, r.int(0, 6), chars);
          return [s, t.slice(0, 40)];
        }
        const m = r.int(0, 40);
        return [s, randStr(r, m, chars)];
      },
      edges: [["abcde", "def"], ["abc", "xyz"], ["abc", "abc"], ["ab", "ba"], ["", "abc"]],
      cpp: `int longest_overlap(string& s, string& t) {
    int n = (int)s.size(), m = (int)t.size();
    int limit = n < m ? n : m;
    // 从最长的重叠开始往短里试
    for (int L = limit; L >= 1; L--) {
        bool ok = true;
        for (int k = 0; k < L; k++) {
            if (s[n - L + k] != t[k]) { ok = false; break; }
        }
        if (ok) return L;
    }
    return 0;
}`,
      py: `def longest_overlap(s, t):
    n = len(s)
    m = len(t)
    limit = min(n, m)
    # 从最长的重叠开始往短里试
    for L in range(limit, 0, -1):
        ok = True
        for k in range(L):
            if s[n - L + k] != t[k]:
                ok = False
                break
        if ok:
            return L
    return 0`,
      idea: ["重叠长度 `L` 就是 `s` 的后 `L` 个字符与 `t` 的前 `L` 个字符相等。", "从尽可能大的 `L` 开始往短里试，第一个成立的 `L` 就是最长重叠。", "全都试到 1 都不成立就返回 0。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举重叠长度"
    },

    /* ---------------- 22. 各起点与模式串的公共前缀长度 ---------------- */
    {
      id: "sf-match-prefix-lengths",
      title: "各起点与模式串的公共前缀长度",
      difficulty: "中等",
      fn: "match_prefix_lengths",
      params: [["s", "string"], ["t", "string"]],
      ret: "int[]",
      cases: 32,
      intro: "给定字符串 `s` 和模式串 `t`（`t` 非空），对 `s` 的**每个起点** `i`，计算从 `s[i]` 开始的后缀与 `t` 从第 0 位开始能连续对上多少个字符（最多到 `|s| - i` 或 `|t|` 为止）。按起点顺序返回这些长度组成的数组，数组长度等于 `|s|`。",
      constraints: ["0 <= s.length <= 100", "1 <= t.length <= 100", "s、t 只含小写字母"],
      notes: ["abab 对 abab：下标 0 能对上 4 位，下标 1 是 b 对 a 不对齐（0），下标 2 对上前缀 ab（2），下标 3 是 b（0），返回 [4, 0, 2, 0]。", "abc 对 d 每个起点都是 0，返回 [0, 0, 0]。", "aaaa 对 aa：三个起点都能对上 2 位，最后一个起点只剩 1 位，返回 [2, 2, 2, 1]。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const s = randStr(r, n, i % 2 === 0 ? "ab" : "abc");
        const m = r.int(1, 100);
        let t;
        if (i % 3 === 0 && n > 0) t = s.slice(r.int(0, n - 1)) + randStr(r, r.int(0, 5), "xyz");
        else t = randStr(r, m, i % 2 === 0 ? "ab" : "abc");
        return [s, t];
      },
      edges: [
        ["abab", "abab"],
        ["abc", "d"],
        ["aaaa", "aa"],
        ["", "abc"],
        ["ab", "abc"]
      ],
      cpp: `vector<int> match_prefix_lengths(string& s, string& t) {
    vector<int> ans;
    int n = (int)s.size(), m = (int)t.size();
    for (int i = 0; i < n; i++) {
        int k = 0;
        // 从 s[i] 和 t[0] 开始一起往后走，能走多远就走多远
        while (i + k < n && k < m && s[i + k] == t[k]) k++;
        ans.push_back(k);
    }
    return ans;
}`,
      py: `def match_prefix_lengths(s, t):
    ans = []
    n = len(s)
    m = len(t)
    for i in range(n):
        k = 0
        # 从 s[i] 和 t[0] 开始一起往后走
        while i + k < n and k < m and s[i + k] == t[k]:
            k += 1
        ans.append(k)
    return ans`,
      idea: ["对每个起点 `i`，同时从 `s[i]` 和 `t[0]` 出发往后读。", "只要两边都还没越界、且当前字符相同就继续走；停下时走过的步数就是这一位的公共前缀长度。", "把所有起点的结果按顺序收进数组。"],
      time: "O(n * m)",
      space: "O(n)",
      methodName: "逐起点扫描"
    },

    /* ---------------- 23. 重复出现的定长子串首次起点 ---------------- */
    {
      id: "sf-first-repeated-window",
      title: "重复出现的定长子串首次起点",
      difficulty: "中等",
      fn: "first_repeated_window",
      params: [["s", "string"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非空字符串 `s` 和正整数 `k`（`1 <= k <= |s|`）。从左往右看所有长度为 `k` 的子串，找到**第一个**这样的起点 `i`：它对应的子串在 `i` 之前已经出现过一次。返回这个起点 `i`；如果没有重复出现的窗口，返回 `-1`。",
      constraints: ["1 <= s.length <= 40", "1 <= k <= s.length", "s 只含小写字母"],
      notes: ["abcab 的长度 2 窗口依次是 ab、bc、ca、ab，下标 3 的 ab 与下标 0 重复，返回 3。", "abcd 的长度 2 窗口 ab、bc、cd 互不相同，返回 -1。", "aaaa 的长度 2 窗口 0 是 aa、1 是 aa，下标 1 首先重复，返回 1。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const s = randStr(r, n, i % 2 === 0 ? "ab" : "abc");
        const k = r.int(1, Math.min(n, 5));
        return [s, k];
      },
      edges: [["abcab", 2], ["abcd", 2], ["aaaa", 2], ["abcabc", 3], ["aaa", 1]],
      cpp: `int first_repeated_window(string& s, int k) {
    int n = (int)s.size();
    for (int i = k; i + k <= n; i++) {
        // 只跟 i 之前的窗口比较
        for (int j = 0; j + k <= i; j++) {
            bool same = true;
            for (int d = 0; d < k; d++) {
                if (s[i + d] != s[j + d]) { same = false; break; }
            }
            if (same) return i;      // 找到了一个更早出现的同款窗口
        }
    }
    return -1;
}`,
      py: `def first_repeated_window(s, k):
    n = len(s)
    for i in range(k, n - k + 1):
        # 只跟 i 之前的窗口比较
        for j in range(0, i - k + 1):
            same = True
            for d in range(k):
                if s[i + d] != s[j + d]:
                    same = False
                    break
            if same:
                return i
    return -1`,
      idea: ["从下标 `k` 开始枚举窗口（前 `k` 个位置之前放不下完整窗口）。", "对每个窗口，和它之前的每个窗口逐字符比较；一旦找到相同的就返回当前起点。", "全部比较完都没有重复窗口，返回 `-1`。"],
      time: "O(n^3)",
      space: "O(1)",
      methodName: "窗口两两比较",
      challenge: "O(n^2)"
    },

    /* ---------------- 24. 首尾字符满足条件的子串个数 ---------------- */
    {
      id: "sf-ends-with-count",
      title: "首尾字符满足条件的子串个数",
      difficulty: "简单",
      fn: "ends_with_count",
      params: [["s", "string"], ["a", "string"], ["b", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非空小写字符串 `s` 和两个单个字符 `a`、`b`。统计 `s` 中**首字符是 `a`、尾字符是 `b`** 的非空连续子串一共有多少个。",
      constraints: ["1 <= s.length <= 40", "s 只含小写字母", "a、b 都恰好是一个小写字母"],
      notes: ["aba 里以 a 开头、以 a 结尾的子串是下标 0 的 a、0~2 的 aba、下标 2 的 a，共 3 个。", "abc 里以 a 开头、以 c 结尾的只有整个 abc，共 1 个。", "abab 里以 a 开头、以 b 结尾的是 ab（0~1）、abab（0~3）、ab（2~3），共 3 个。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const s = randStr(r, n, i % 2 === 0 ? "ab" : "abc");
        const a = r.pick("abc");
        const b = r.pick("abc");
        return [s, a, b];
      },
      edges: [["aba", "a", "a"], ["abc", "a", "c"], ["abab", "a", "b"], ["abc", "c", "a"], ["aaaa", "a", "a"]],
      cpp: `int ends_with_count(string& s, string& a, string& b) {
    int n = (int)s.size();
    int cnt = 0;
    // 枚举起点和终点，首尾字符分别等于 a[0] 和 b[0] 就计数
    for (int i = 0; i < n; i++) {
        if (s[i] != a[0]) continue;
        for (int j = i; j < n; j++) {
            if (s[j] == b[0]) cnt++;
        }
    }
    return cnt;
}`,
      py: `def ends_with_count(s, a, b):
    n = len(s)
    cnt = 0
    # 枚举起点和终点，首尾字符分别等于 a[0] 和 b[0] 就计数
    for i in range(n):
        if s[i] != a[0]:
            continue
        for j in range(i, n):
            if s[j] == b[0]:
                cnt += 1
    return cnt`,
      idea: ["每个子串由起点 `i` 和终点 `j` 唯一确定。", "只考虑 `s[i]` 等于 `a` 的起点，然后枚举所有终点 `j >= i`，只要 `s[j]` 等于 `b` 就计数加一。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举首尾"
    },

    /* ---------------- 25. 连续两次出现的子串判定 ---------------- */
    {
      id: "sf-double-occurrence",
      title: "连续两次出现的子串判定",
      difficulty: "简单",
      fn: "double_occurrence",
      params: [["s", "string"], ["t", "string"]],
      ret: "bool",
      cases: 32,
      intro: "给定字符串 `s` 和非空字符串 `t`，判断 `s` 中是否存在**连续两次**出现的 `t`，也就是 `t + t` 是不是 `s` 的连续子串。",
      constraints: ["0 <= s.length <= 100", "1 <= t.length <= 50", "s、t 只含小写字母"],
      notes: ["abab 正好是 ab 连续两次，返回 true。", "abab 里 ba 连续两次是 baba，不是它的子串，返回 false。", "abcabc 整串就是 abc 连续两次，返回 true。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const s = randStr(r, n, "abc");
        if (i % 2 === 0) {
          const m = r.int(1, 4);
          const t = randStr(r, m, "abc");
          const ins = t + t;
          const st = r.int(0, Math.max(0, n));
          const built = (s.slice(0, st) + ins + s.slice(st)).slice(0, 100);
          return [built, t];
        }
        return [s, randStr(r, r.int(1, 5), "abc")];
      },
      edges: [["abab", "ab"], ["abab", "ba"], ["abcabc", "abc"], ["abc", "ab"], ["aa", "a"]],
      cpp: `bool double_occurrence(string& s, string& t) {
    string tt = t + t;
    int n = (int)s.size(), m = (int)tt.size();
    // 只要 t + t 是 s 的子串，就说明 t 连续出现了两次
    for (int i = 0; i + m <= n; i++) {
        int j = 0;
        while (j < m && s[i + j] == tt[j]) j++;
        if (j == m) return true;
    }
    return false;
}`,
      py: `def double_occurrence(s, t):
    tt = t + t
    # 只要 t + t 是 s 的子串，就说明 t 连续出现了两次
    return tt in s`,
      idea: ["「`t` 连续出现两次」等价于「`t + t` 是 `s` 的连续子串」。", "把 `t` 和自己拼起来得到 `tt`，然后在 `s` 里找 `tt` 是否存在即可。"],
      time: "O(n * m)",
      space: "O(m)",
      methodName: "拼接后查找"
    }
  ]
};
