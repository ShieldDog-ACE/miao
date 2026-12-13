/* 喵站 · 题库 spec · 字符串压缩与展开（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这一份围绕「压缩 / 解压 / 游程编码 / 展开 /
 * 重复子串检测 / 去重」：既有最基础的游程编码长度、段长序列，也有嵌套方括号展开、
 * 最长重复子串、最小重复周期这类要动脑的题。每题的任务与输入输出形状都不同。
 */
const TOPIC = "字符串";

/* 造一串「字母 + 一位数字」的成对压缩串，例如 a3b2c1 */
function makePairString(r, groups, chars) {
  let s = "";
  for (let g = 0; g < groups; g++) s += r.pick(chars) + String(r.int(1, 9));
  return s;
}

/* 把各段长度数组还原成字符串：每段用字母表里轮换的字母 */
function runsToString(r, lens, chars) {
  let s = "";
  for (let k = 0; k < lens.length; k++) {
    const c = r.pick(chars);
    for (let t = 0; t < lens[k]; t++) s += c;
  }
  return s;
}

/* 按给定的「展开后长度」预算造一个合法的嵌套方括号表达式，
 * 例如 2[ab3[c]]，它的展开长度恰好等于 budget。 */
function makeNestedExpr(r, budget) {
  if (budget <= 1) return String.fromCharCode(97 + r.int(0, 25));
  const mode = r.int(0, 2);
  if (mode === 0) return makeNestedExpr(r, 1) + makeNestedExpr(r, budget - 1);
  let cnt = 0;
  if (budget % 3 === 0 && r.bool()) cnt = 3;
  else if (budget % 2 === 0) cnt = 2;
  if (cnt === 0) return makeNestedExpr(r, 1) + makeNestedExpr(r, budget - 1);
  return String(cnt) + "[" + makeNestedExpr(r, budget / cnt) + "]";
}

module.exports = {
  topic: TOPIC,
  problems: [
    /* ---------------- 1. 游程编码后的长度 ---------------- */
    {
      id: "sc-rle-encoded-length",
      title: "游程编码后的长度",
      difficulty: "简单",
      fn: "rle_encoded_length",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，先把每一段**连续相同字符**合并成一组，每组写成「字符 + 该组长度的十进制」。段长即使是 `1` 也要写出来，例如 `aaabbc` 编码为 `a3b2c1`。请返回**编码串的总长度**，不需要真的把编码串拼出来。空串的编码长度记为 `0`。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      notes: ["aaabbc 编码成 a3b2c1，一共 8 个字符。", "空串没有任何字符段，编码长度是 0。", "单个 a 编码成 a1，长度是 2。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const chars = i % 3 === 0 ? "ab" : (i % 3 === 1 ? "abc" : "abcdefghijklmnopqrstuvwxyz");
        return [r.str(n, chars)];
      },
      edges: [["aaabbc"], [""], ["a"], ["aabbaa"], ["abcdef"]],
      cpp: `int rle_encoded_length(string& s) {
    int ans = 0;
    int i = 0, n = (int)s.size();
    while (i < n) {
        // 先框出这一段连续相同字符
        int j = i;
        while (j < n && s[j] == s[i]) j++;
        // 这一段的编码 = 字符 1 位 + 段长的十进制位数
        string digits = to_string(j - i);
        ans += 1 + (int)digits.size();
        i = j;
    }
    return ans;
}`,
      py: `def rle_encoded_length(s):
    ans = 0
    i = 0
    n = len(s)
    while i < n:
        # 先框出这一段连续相同字符
        j = i
        while j < n and s[j] == s[i]:
            j += 1
        # 这一段的编码 = 字符 1 位 + 段长的十进制位数
        ans += 1 + len(str(j - i))
        i = j
    return ans`,
      idea: ["用两个下标框出一段连续相同字符，这一段长度是 `j - i`。", "编码时字符本身占 1 位，段长的十进制表示占 `len(str(段长))` 位，累加起来即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "逐段计数"
    },

    /* ---------------- 2. 各连续段长度序列 ---------------- */
    {
      id: "sc-run-lengths",
      title: "各连续段长度序列",
      difficulty: "简单",
      fn: "run_lengths",
      params: [["s", "string"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，从左往右找出所有**连续相同字符**组成的段，按出现顺序返回每一段的长度数组。空串返回空数组。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      notes: ["aaabbc 分成 aaa、bb、c 三段，长度是 [3, 2, 1]。", "空串没有字符段，返回空数组。", "abc 三个字符各不相同，每段长度都是 1，返回 [1, 1, 1]。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const chars = i % 3 === 0 ? "ab" : (i % 3 === 1 ? "abcd" : "abcdefghijklmnopqrstuvwxyz");
        return [r.str(n, chars)];
      },
      edges: [["aaabbc"], [""], ["abc"], ["aaaa"], ["aabbaa"]],
      cpp: `vector<int> run_lengths(string& s) {
    vector<int> ans;
    int i = 0, n = (int)s.size();
    while (i < n) {
        int j = i;
        while (j < n && s[j] == s[i]) j++;
        ans.push_back(j - i);
        i = j;
    }
    return ans;
}`,
      py: `def run_lengths(s):
    ans = []
    i = 0
    n = len(s)
    while i < n:
        j = i
        while j < n and s[j] == s[i]:
            j += 1
        ans.append(j - i)
        i = j
    return ans`,
      idea: ["从左往右扫，每遇到一段连续相同字符就把这一段的长度记进答案。", "记录完直接把左端点跳到这段的末尾，继续下一段。"],
      time: "O(n)",
      space: "O(段数)",
      methodName: "逐段记录"
    },

    /* ---------------- 3. 解压后字符首次出现的下标 ---------------- */
    {
      id: "sc-char-first-index-after-expand",
      title: "解压后字符首次出现的下标",
      difficulty: "中等",
      fn: "char_first_index_after_expand",
      params: [["s", "string"], ["ch", "string"]],
      ret: "int",
      cases: 32,
      intro: "字符串 `s` 是一个压缩串，由若干「小写字母 + 一位数字（1~9）」组成，例如 `a2b3` 表示 `aa` 加 `bbb`。给定单个字符 `ch`，返回 `ch` 在**解压后的字符串**里第一次出现的下标（从 0 开始）；如果解压后的字符串里没有 `ch`，返回 `-1`。解压过程中不必真的把整串建出来。",
      constraints: ["2 <= s.length <= 40", "s 长度是偶数，形如「字母 + 数字」重复", "数字字符是 1~9", "ch 恰好是一个小写字母"],
      notes: ["a2b3 解压成 aabbb，b 第一次出现的下标是 2。", "a2b3 解压成 aabbb，其中没有 c，返回 -1。", "z1 解压成 z，z 第一次出现的下标是 0。"],
      gen: function (r, i) {
        const groups = r.int(1, 15);
        const used = [];
        let s = "";
        for (let g = 0; g < groups; g++) {
          const c = r.pick("abc");
          s += c + String(r.int(1, 9));
          used.push(c);
        }
        let ch;
        if (i % 3 === 0) ch = r.pick(used);
        else if (i % 3 === 1) ch = r.pick("abcd");
        else ch = r.pick("xyz");
        return [s, ch];
      },
      edges: [
        ["a2b3", "b"],
        ["a2b3", "c"],
        ["z1", "z"],
        ["a1b1c1", "c"],
        ["b9a1", "a"]
      ],
      cpp: `int char_first_index_after_expand(string& s, string& ch) {
    char target = ch[0];
    int pos = 0;                      // 当前这一段在解压串里的起始下标
    for (int i = 0; i + 1 < (int)s.size(); i += 2) {
        char c = s[i];
        int cnt = s[i + 1] - '0';
        if (c == target) return pos;  // 这一段全是 target，第一次出现就在段首
        pos += cnt;                   // 整段跳过，继续看下一段
    }
    return -1;
}`,
      py: `def char_first_index_after_expand(s, ch):
    target = ch[0]
    pos = 0                          # 当前这一段在解压串里的起始下标
    for i in range(0, len(s), 2):
        c = s[i]
        cnt = int(s[i + 1])
        if c == target:
            return pos               # 这一段全是 target，第一次出现就在段首
        pos += cnt                   # 整段跳过
    return -1`,
      idea: ["把压缩串按「字母 + 数字」两两一组读，边读边用一个变量 `pos` 记当前段在解压串里的起始下标。", "遇到目标字符就把 `pos` 交出去；否则把整段长度加到 `pos` 上，继续下一段。全部读完还没有就返回 `-1`。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "按段跳转"
    },

    /* ---------------- 4. 多位计数的展开长度 ---------------- */
    {
      id: "sc-expanded-length-multidigit",
      title: "多位计数的展开长度",
      difficulty: "简单",
      fn: "expanded_length_multidigit",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "字符串 `s` 是一个压缩串，由若干「小写字母 + 十进制正整数」组成，数字可以有**多位**，例如 `a12b3` 表示 12 个 a 接 3 个 b。请返回**解压后字符串的长度**，不需要真的解压。数字不会以 0 开头，每组次数至少是 1。",
      constraints: ["2 <= s.length <= 60", "s 只含小写字母和数字", "数字串不以 0 开头", "解压后的长度不超过 200"],
      notes: ["a12b3 解压后是 12 个 a 再接 3 个 b，长度是 15。", "z1 解压后只有 1 个字符，长度是 1。", "a2b3c4 解压成长度 2 + 3 + 4 = 9。"],
      gen: function (r, i) {
        const groups = r.int(1, 8);
        let s = "";
        let total = 0;
        for (let g = 0; g < groups; g++) {
          const c = r.pick("abcde");
          let cnt = r.int(1, 30);
          if (total + cnt > 200) cnt = 200 - total;
          if (cnt <= 0) break;
          total += cnt;
          s += c + String(cnt);
        }
        if (!s) s = "a1";
        return [s];
      },
      edges: [["a12b3"], ["z1"], ["a2b3c4"], ["m25"], ["a1b1c1d1"]],
      cpp: `int expanded_length_multidigit(string& s) {
    int total = 0;
    int i = 0, n = (int)s.size();
    while (i < n) {
        i++;                              // 先跳过字母
        int cnt = 0;                      // 把后面的多位数字拼成次数
        while (i < n && s[i] >= '0' && s[i] <= '9') {
            cnt = cnt * 10 + (s[i] - '0');
            i++;
        }
        total += cnt;
    }
    return total;
}`,
      py: `def expanded_length_multidigit(s):
    total = 0
    i = 0
    n = len(s)
    while i < n:
        i += 1                        # 先跳过字母
        cnt = 0                       # 把后面的多位数字拼成次数
        while i < n and '0' <= s[i] <= '9':
            cnt = cnt * 10 + int(s[i])
            i += 1
        total += cnt
    return total`,
      idea: ["顺序扫描：先吃掉一个字母，再继续吃它后面的所有数字字符，边吃边用 `cnt = cnt * 10 + 数字` 把多位次数拼出来。", "把每一组的次数累加，最后就是解压后的总长度。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "顺序解析"
    },

    /* ---------------- 5. 压缩串的规范化 ---------------- */
    {
      id: "sc-normalize-rle",
      title: "压缩串的规范化",
      difficulty: "简单",
      fn: "normalize_rle",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "字符串 `s` 是一个已经压缩好的串：由若干「小写字母 + 一位数字（1~9）」组成，每组表示这个字母重复几次。按惯例，重复次数为 `1` 时可以省略数字。请返回**规范化**后的压缩串：次数为 1 的组只保留字母，其余组保留「字母 + 数字」。",
      constraints: ["2 <= s.length <= 40", "s 长度是偶数，形如「字母 + 数字」重复", "数字字符是 1~9"],
      notes: ["a2b1c3 里 b1 的次数是 1，规范化后是 a2bc3。", "a1 的次数是 1，规范化后只剩字母 a。", "c1d2 规范化后是 cd2。"],
      gen: function (r, i) {
        const groups = r.int(1, 15);
        let s = "";
        for (let g = 0; g < groups; g++) {
          const c = r.pick("abcde");
          const cnt = i % 3 === 0 ? r.int(1, 9) : (i % 3 === 1 ? r.int(1, 3) : r.int(1, 2));
          s += c + String(cnt);
        }
        return [s];
      },
      edges: [["a2b1c3"], ["a1"], ["c1d2"], ["a9"], ["a1b1c1"]],
      cpp: `string normalize_rle(string& s) {
    string out = "";
    // 每组固定两个字符：字母 + 一位次数
    for (int i = 0; i + 1 < (int)s.size(); i += 2) {
        char c = s[i];
        int cnt = s[i + 1] - '0';
        out.push_back(c);
        if (cnt > 1) out = out + to_string(cnt);   // 次数为 1 时省略数字
    }
    return out;
}`,
      py: `def normalize_rle(s):
    out = ""
    # 每组固定两个字符：字母 + 一位次数
    for i in range(0, len(s), 2):
        c = s[i]
        cnt = int(s[i + 1])
        out += c
        if cnt > 1:
            out += str(cnt)      # 次数为 1 时省略数字
    return out`,
      idea: ["按每两个字符一组读取：字母和它的一位次数。", "先把字母写进答案；次数大于 1 才补上数字，等于 1 就省略。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "成对读取"
    },

    /* ---------------- 6. 嵌套方括号展开 ---------------- */
    {
      id: "sc-expand-nested-brackets",
      title: "嵌套方括号展开",
      difficulty: "困难",
      fn: "expand_nested_brackets",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "字符串 `s` 是一个**可以嵌套**的重复表达式：小写字母表示自身；`n[...]` 表示把方括号里的内容重复 `n` 次，其中 `n` 是一位数字（1~9）。例如 `2[a3[b]]` 表示先把 `b` 重复 3 次得到 `bbb`，再和前面的 `a` 拼成 `abbb`，最后整体重复 2 次。请返回完全展开后的字符串。保证表达式合法，且展开后的长度不超过 200。",
      constraints: ["2 <= s.length <= 60", "s 只含小写字母、一位数字 1~9、方括号", "表达式合法且展开长度不超过 200"],
      notes: ["2[ab] 把 ab 重复 2 次，得到 abab。", "3[a] 把 a 重复 3 次，得到 aaa。", "2[a3[b]] 先得到 a + bbb，再整体重复 2 次，结果是 abbbabbb。"],
      gen: function (r, i) {
        return [makeNestedExpr(r, r.int(1, 40))];
      },
      edges: [["2[ab]"], ["3[a]"], ["2[a3[b]]"], ["3[2[a]b]"], ["xyz"]],
      cpp: `string expand_nested_brackets(string& s) {
    string cur = s;
    // 反复找出「最靠右的左方括号」：它里面一定没有嵌套，可以先展开
    while (true) {
        int open = -1;
        for (int i = (int)cur.size() - 1; i >= 0; i--) {
            if (cur[i] == '[') { open = i; break; }
        }
        if (open < 0) break;                    // 已经没有方括号，展开完成
        int close = open + 1;
        while (close < (int)cur.size() && cur[close] != ']') close++;
        int cnt = cur[open - 1] - '0';          // 左括号前是一位次数
        string inner = cur.substr(open + 1, close - open - 1);
        string rep = "";
        for (int t = 0; t < cnt; t++) rep = rep + inner;
        // 用展开结果替换掉 「次数[内容]」这一小段
        cur = cur.substr(0, open - 1) + rep + cur.substr(close + 1);
    }
    return cur;
}`,
      py: `def nested_group(s, i):
    # 从 s[i] 开始解析，直到右方括号或字符串结尾
    out = []
    while i < len(s) and s[i] != ']':
        if '0' <= s[i] <= '9':
            cnt = int(s[i])
            i += 2                      # 跳过数字和左方括号
            inner, i = nested_group(s, i)
            i += 1                      # 跳过右方括号
            out.append(inner * cnt)
        else:
            out.append(s[i])            # 普通字母直接接上
            i += 1
    return "".join(out), i


def expand_nested_brackets(s):
    out, _ = nested_group(s, 0)
    return out`,
      idea: ["把整个表达式看成一棵递归结构：字母是叶子，`n[...]` 是一层重复。", "写一个递归函数：遇到字母就追加；遇到数字就记下次数、跳过左括号、递归展开括号里的内容、跳过右括号，再把展开结果重复对应次数。", "嵌套的括号由递归自然处理，最外层调用一次就得到整个展开串。"],
      time: "O(展开后长度)",
      space: "O(嵌套深度 + 展开长度)",
      methodName: "递归展开"
    },

    /* ---------------- 7. 最长重复子串的长度 ---------------- */
    {
      id: "sc-longest-repeated-substring-len",
      title: "最长重复子串的长度",
      difficulty: "困难",
      fn: "longest_repeated_substring_len",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，找出**至少出现两次**的最长连续子串，返回它的长度。两次出现允许**重叠**（例如 `aaaa` 里 `aaa` 在位置 0 和位置 1 各出现一次）。如果不存在出现两次的子串，返回 `0`。",
      constraints: ["0 <= s.length <= 40", "s 只含小写字母"],
      notes: ["banana 里 ana 在下标 1 和 3 各出现一次，最长重复子串长度是 3。", "abcabc 里 abc 在下标 0 和 3 各出现一次，长度是 3。", "abc 里每个字符都只出现一次，答案 0。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.str(r.int(0, 40), "ab")];
        if (mode === 1) {
          const unit = r.str(r.int(1, 3), "abc");
          const times = r.int(1, 12);
          let s = "";
          for (let k = 0; k < times; k++) s += unit;
          return [s.slice(0, 40)];
        }
        if (mode === 2) return [r.str(r.int(0, 40), "abcdefghijklmnopqrstuvwxyz")];
        const pieces = ["a", "b", "ab", "ba", "abc", "cab"];
        const n = r.int(1, 12);
        let s = "";
        for (let k = 0; k < n; k++) s += r.pick(pieces);
        return [s.slice(0, 40)];
      },
      edges: [["banana"], ["abcabc"], ["abc"], ["aaaa"], ["ababa"]],
      cpp: `int longest_repeated_substring_len(string& s) {
    int n = (int)s.size();
    int best = 0;
    // 枚举两个不同的起点，逐字符比较它们的最长公共前缀，取最大值
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            int k = 0;
            while (j + k < n && s[i + k] == s[j + k]) k++;
            if (k > best) best = k;
        }
    }
    return best;
}`,
      py: `def longest_repeated_substring_len(s):
    n = len(s)
    best = 0
    # 枚举两个不同的起点，逐字符比较它们的最长公共前缀
    for i in range(n):
        for j in range(i + 1, n):
            k = 0
            while j + k < n and s[i + k] == s[j + k]:
                k += 1
            if k > best:
                best = k
    return best`,
      idea: ["重复子串就是两个不同起点出发、往后读到的相同最长前缀。", "枚举所有起点对 `(i, j)`，从它们出发逐字符往后比，记录能对上多长，全程取最大值。", "字符串只有 40 个字符，平方级的枚举完全跑得动。"],
      time: "O(n^2) 到 O(n^3)",
      space: "O(1)",
      methodName: "枚举起点对",
      challenge: "O(n^2)"
    },

    /* ---------------- 8. 最小重复周期 ---------------- */
    {
      id: "sc-min-repeat-period",
      title: "最小重复周期",
      difficulty: "中等",
      fn: "min_repeat_period",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非空小写字符串 `s`。如果存在正整数 `p`，使得把 `s` 的前 `p` 个字符不断重复、再截取前 `|s|` 个字符，正好能得到整个 `s`，就称 `p` 是 `s` 的一个**周期**。请返回最小周期；如果只有 `p = |s|` 满足，就返回 `|s|`。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母"],
      notes: ["abab 由 ab 重复两次构成，最小周期是 2。", "abcabcabc 由 abc 重复三次构成，最小周期是 3。", "abc 没有任何更短周期，答案是 3。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) {
          const unit = r.str(r.int(1, 5), "abc");
          const times = r.int(1, 10);
          let s = "";
          for (let k = 0; k < times; k++) s += unit;
          return [s.slice(0, 60)];
        }
        if (mode === 1) return [r.str(r.int(1, 100), "ab")];
        if (mode === 2) return [r.str(r.int(1, 100), "abcdefghijklmnopqrstuvwxyz")];
        const n = r.int(1, 100);
        let s = "";
        const c = r.pick("abc");
        for (let k = 0; k < n; k++) s += c;
        return [s];
      },
      edges: [["abab"], ["abcabcabc"], ["abc"], ["a"], ["aaaa"]],
      cpp: `int min_repeat_period(string& s) {
    int n = (int)s.size();
    // 从小到大试每个候选周期 p：只要 s[i] 和 s[i-p] 处处相同，p 就是周期
    for (int p = 1; p <= n; p++) {
        bool ok = true;
        for (int i = p; i < n; i++) {
            if (s[i] != s[i - p]) { ok = false; break; }
        }
        if (ok) return p;
    }
    return n;
}`,
      py: `def min_repeat_period(s):
    n = len(s)
    # 从小到大试每个候选周期 p：s[i] 与 s[i-p] 处处相同即可
    for p in range(1, n + 1):
        ok = True
        for i in range(p, n):
            if s[i] != s[i - p]:
                ok = False
                break
        if ok:
            return p
    return n`,
      idea: ["周期 `p` 的含义是：每个位置 `i` 的字符都和它前面第 `p` 个字符相同。", "从小到大枚举 `p`，逐位验证这个条件，第一个通过的 `p` 就是最小周期。", "`p = |s|` 时条件天然成立，所以一定会有答案。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举周期",
      challenge: "O(n)"
    },

    /* ---------------- 9. 首次出现优先的字符去重 ---------------- */
    {
      id: "sc-dedupe-keep-first",
      title: "首次出现优先的字符去重",
      difficulty: "简单",
      fn: "dedupe_keep_first",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，删掉重复出现的字符：每个字符只保留它**第一次**出现的那一个，并保持这些首次出现的先后顺序。返回处理后的字符串，空串返回空串。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      notes: ["abacbc 里 a、b、c 首次出现在下标 0、1、2，去重后是 abc。", "aabbcc 去重后是 abc。", "空串去重后还是空串。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const chars = i % 3 === 0 ? "abc" : (i % 3 === 1 ? "abcdef" : "abcdefghijklmnopqrstuvwxyz");
        return [r.str(n, chars)];
      },
      edges: [["abacbc"], ["aabbcc"], [""], ["abcde"], ["zzzz"]],
      cpp: `string dedupe_keep_first(string& s) {
    string out = "";
    vector<int> seen(26, 0);
    for (char c : s) {
        int idx = (int)c - 97;
        if (seen[idx] == 0) {      // 第一次见到这个字符才留下
            seen[idx] = 1;
            out.push_back(c);
        }
    }
    return out;
}`,
      py: `def dedupe_keep_first(s):
    out = ""
    seen = set()
    for c in s:
        if c not in seen:      # 第一次见到这个字符才留下
            seen.add(c)
            out += c
    return out`,
      idea: ["从左往右扫，维护一个「已经出现过」的字符集合。", "遇到没出现过的字符就追加到答案并标记，出现过的直接跳过。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "标记去重"
    },

    /* ---------------- 10. 按最后一次出现去重 ---------------- */
    {
      id: "sc-dedupe-keep-last",
      title: "按最后一次出现去重",
      difficulty: "中等",
      fn: "dedupe_keep_last",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，每个字符只保留它**最后一次**出现的那一个，其余重复出现的字符全部删掉，剩下的字符保持原来的先后顺序。返回处理后的字符串。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      notes: ["banana 里 b 最后一次在下标 0、n 在 4、a 在 5，保留后是 bna。", "aba 里 a 最后一次在下标 2、b 在下标 1，保留后是 ba。", "abcabc 里每个字符的最后一次都在后半段，保留后是 abc。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const chars = i % 3 === 0 ? "abc" : (i % 3 === 1 ? "abcdef" : "abcdefghijklmnopqrstuvwxyz");
        return [r.str(n, chars)];
      },
      edges: [["banana"], ["aba"], ["abcabc"], [""], ["aabbaa"]],
      cpp: `string dedupe_keep_last(string& s) {
    vector<int> last(26, -1);
    // 先扫一遍，记下每个字符最后一次出现的下标
    for (int i = 0; i < (int)s.size(); i++) last[(int)s[i] - 97] = i;
    // 再扫一遍，只保留「下标等于最后一次出现」的字符
    string out = "";
    for (int i = 0; i < (int)s.size(); i++) {
        if (last[(int)s[i] - 97] == i) out.push_back(s[i]);
    }
    return out;
}`,
      py: `def dedupe_keep_last(s):
    last = {}
    # 先扫一遍，记下每个字符最后一次出现的下标
    for i, c in enumerate(s):
        last[c] = i
    # 再扫一遍，只保留「下标等于最后一次出现」的字符
    out = ""
    for i, c in enumerate(s):
        if last[c] == i:
            out += c
    return out`,
      idea: ["第一遍扫描记下每个字符最后一次出现的下标。", "第二遍按原顺序扫描，只有当当前下标正好是某字符最后一次出现时才保留它。这样保留下来的字符顺序天然正确。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "记录末位置"
    },

    /* ---------------- 11. 按字符编号展开压缩段 ---------------- */
    {
      id: "sc-expand-char-codes",
      title: "按字符编号展开压缩段",
      difficulty: "中等",
      fn: "expand_char_codes",
      params: [["segs", "int[][]"]],
      ret: "string",
      cases: 32,
      intro: "用一个二维数组 `segs` 表示一个压缩串：`segs[k] = [code, cnt]` 表示「字符重复 `cnt` 次」，其中字符编号 `code` 在 1~26 之间，`1` 对应 `a`、`2` 对应 `b`、……、`26` 对应 `z`。请按数组顺序把所有段展开并拼接成最终字符串。",
      constraints: ["0 <= segs.length <= 10", "segs[k] 恰好两个数", "1 <= code <= 26", "1 <= cnt <= 10"],
      notes: ["[1,3] 是 a 重复 3 次、[2,2] 是 b 重复 2 次，拼起来是 aaabb。", "编号 26 对应 z，只重复 1 次，得到 z。", "三段依次是 cc、a、c，拼起来是 ccac。"],
      gen: function (r, i) {
        const m = r.int(0, 10);
        const segs = [];
        for (let k = 0; k < m; k++) segs.push([r.int(1, 26), r.int(1, 10)]);
        return [segs];
      },
      edges: [
        [[[1, 3], [2, 2]]],
        [[[26, 1]]],
        [[[3, 2], [1, 1], [3, 1]]],
        [[]],
        [[[1, 1], [2, 1], [3, 1]]]
      ],
      cpp: `string expand_char_codes(vector<vector<int>>& segs) {
    string out = "";
    for (int k = 0; k < (int)segs.size(); k++) {
        int code = segs[k][0];
        int cnt = segs[k][1];
        char c = (char)(97 + code - 1);   // 1 -> a，26 -> z
        for (int t = 0; t < cnt; t++) out.push_back(c);
    }
    return out;
}`,
      py: `def expand_char_codes(segs):
    out = ""
    for code, cnt in segs:
        c = chr(ord('a') + code - 1)   # 1 -> a，26 -> z
        out += c * cnt
    return out`,
      idea: ["遍历每一段，把编号 `code` 换算成字符：`chr(ord('a') + code - 1)`。", "把该字符重复 `cnt` 次接到答案末尾。段序就是最终字符串的顺序。"],
      time: "O(展开后长度)",
      space: "O(展开后长度)",
      methodName: "编号映射"
    },

    /* ---------------- 12. 单词列表的游程压缩 ---------------- */
    {
      id: "sc-word-rle",
      title: "单词列表的游程压缩",
      difficulty: "中等",
      fn: "word_rle",
      params: [["words", "string[]"]],
      ret: "string[]",
      cases: 32,
      intro: "给定一个单词数组 `words`，把**连续出现的相同单词**合并成一段。每段用一个字符串表示：`单词:次数`（中间是一个英文冒号，次数用十进制）。按原顺序返回压缩后的段数组。空数组返回空数组。",
      constraints: ["0 <= words.length <= 20", "1 <= words[k].length <= 10", "words[k] 只含小写字母"],
      notes: ["go、go 连续出现两次，压缩成 go:2；stop 只出现一次，记作 stop:1。", "只有一个单词 a，压缩后是 a:1。", "空数组没有任何单词段，返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 20);
        const pool = ["go", "run", "stop", "abc"];
        const words = [];
        for (let k = 0; k < n; k++) {
          if (k > 0 && r.bool()) words.push(words[k - 1]);
          else words.push(r.pick(pool));
        }
        return [words];
      },
      edges: [
        [["go", "go", "stop"]],
        [["a"]],
        [[]],
        [["go", "run", "run", "run", "go"]],
        [["x", "x", "x", "x"]]
      ],
      cpp: `vector<string> word_rle(vector<string>& words) {
    vector<string> out;
    int i = 0, n = (int)words.size();
    while (i < n) {
        // 框出这一段连续相同的单词
        int j = i;
        while (j < n && words[j] == words[i]) j++;
        out.push_back(words[i] + ":" + to_string(j - i));
        i = j;
    }
    return out;
}`,
      py: `def word_rle(words):
    out = []
    i = 0
    n = len(words)
    while i < n:
        # 框出这一段连续相同的单词
        j = i
        while j < n and words[j] == words[i]:
            j += 1
        out.append(words[i] + ":" + str(j - i))
        i = j
    return out`,
      idea: ["和字符的游程编码一样，只是比较单位从字符换成了整词。", "用两个下标框出一段连续相同的单词，把它们写成 `单词:次数` 放进答案数组。"],
      time: "O(n)",
      space: "O(段数)",
      methodName: "双指针分段"
    },

    /* ---------------- 13. 压缩串逆序重编码 ---------------- */
    {
      id: "sc-reverse-rle",
      title: "压缩串逆序重编码",
      difficulty: "简单",
      fn: "reverse_rle",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "字符串 `s` 由若干「小写字母 + 一位数字（1~9）」组成，每组表示这个字母连续重复几次，例如 `a2b3` 表示 `aabbb`。请返回**把原字符串反转后**再压缩的编码串。注意相邻段本来就是不同字母，反转后依然是合法的压缩串。",
      constraints: ["2 <= s.length <= 20", "s 长度是偶数，形如「字母 + 数字」重复", "数字字符是 1~9"],
      notes: ["a2b3 表示 aabbb，反转是 bbbaa，重新编码为 b3a2。", "a1 表示单个 a，反转后仍是 a，编码还是 a1。", "a2b1c3 表示 aabccc，反转是 cccbaa，编码为 c3b1a2。"],
      gen: function (r, i) {
        const groups = r.int(1, 10);
        return [makePairString(r, groups, "abcde")];
      },
      edges: [["a2b3"], ["a1"], ["a2b1c3"], ["z1y2"], ["a9b1c2"]],
      cpp: `string reverse_rle(string& s) {
    // 每一段「字母 + 一位数字」整体搬到相反顺序，段内部不变
    int groups = (int)s.size() / 2;
    string out = "";
    for (int g = groups - 1; g >= 0; g--) {
        out.push_back(s[2 * g]);
        out.push_back(s[2 * g + 1]);
    }
    return out;
}`,
      py: `def reverse_rle(s):
    # 每一段「字母 + 一位数字」整体搬到相反顺序，段内部不变
    groups = len(s) // 2
    out = ""
    for g in range(groups - 1, -1, -1):
        out += s[2 * g] + s[2 * g + 1]
    return out`,
      idea: ["整串反转后，原来的最后一段变成第一段，但每段内部的重复结构（字母 + 次数）不会被破坏。", "所以只要把每组「字母 + 数字」按相反顺序重新拼接即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "段倒序"
    },

    /* ---------------- 14. 解压后某字符的个数 ---------------- */
    {
      id: "sc-compressed-char-count",
      title: "解压后某字符的个数",
      difficulty: "中等",
      fn: "compressed_char_count",
      params: [["s", "string"], ["ch", "string"]],
      ret: "int",
      cases: 32,
      intro: "字符串 `s` 由若干「小写字母 + 一位数字（1~9）」组成，每组表示这个字母重复几次。给定单个小写字符 `ch`，返回 `ch` 在**解压后的字符串**里一共出现多少次。不必真的解压。",
      constraints: ["2 <= s.length <= 40", "s 长度是偶数，形如「字母 + 数字」重复", "数字字符是 1~9", "ch 恰好是一个小写字母"],
      notes: ["a2b3 解压成 aabbb，a 出现 2 次。", "a2b3 里没有 c，返回 0。", "z4 解压成 zzzz，z 出现 4 次。"],
      gen: function (r, i) {
        const groups = r.int(1, 15);
        const used = [];
        let s = "";
        for (let g = 0; g < groups; g++) {
          const c = r.pick("abc");
          s += c + String(r.int(1, 9));
          used.push(c);
        }
        const ch = i % 3 === 0 ? r.pick(used) : (i % 3 === 1 ? r.pick("abcd") : r.pick("xyz"));
        return [s, ch];
      },
      edges: [["a2b3", "a"], ["a2b3", "c"], ["z4", "z"], ["a1b2a3", "a"], ["m9n9", "n"]],
      cpp: `int compressed_char_count(string& s, string& ch) {
    char target = ch[0];
    int total = 0;
    for (int i = 0; i + 1 < (int)s.size(); i += 2) {
        // 这一组的字母就是 target 时，整段次数都算给它
        if (s[i] == target) total += s[i + 1] - '0';
    }
    return total;
}`,
      py: `def compressed_char_count(s, ch):
    target = ch[0]
    total = 0
    for i in range(0, len(s), 2):
        # 这一组的字母是 target 时，整段次数都算给它
        if s[i] == target:
            total += int(s[i + 1])
    return total`,
      idea: ["按「字母 + 数字」成对扫描压缩串。", "字母等于目标字符时，这一整段解压出来都是目标字符，把次数累加；否则跳过。这样不需要构造解压串。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "按段累加"
    },

    /* ---------------- 15. 合并压缩串的相邻同类段 ---------------- */
    {
      id: "sc-merge-adjacent-runs",
      title: "合并压缩串的相邻同类段",
      difficulty: "简单",
      fn: "merge_adjacent_runs",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "字符串 `s` 是一个**未整理**的压缩串：由若干「小写字母 + 一位数字（1~9）」组成，但允许相邻两段是同一个字母，例如 `a2a3b1`。请把它整理成规范的压缩串：相邻同类段的次数相加，每段写成「字符 + 十进制总长度」（总长度可能大于 9，要用多位数字）。",
      constraints: ["2 <= s.length <= 40", "s 长度是偶数，形如「字母 + 数字」重复", "数字字符是 1~9"],
      notes: ["a2a3b1 的前两段都是 a，次数 2 + 3 = 5，整理成 a5b1。", "a1a2a3 三段都是 a，次数合计 6，整理成 a6。", "a1b1 相邻两段字母不同，已经规范，仍是 a1b1。"],
      gen: function (r, i) {
        const groups = r.int(1, 10);
        let s = "";
        let prev = "";
        for (let g = 0; g < groups; g++) {
          const c = prev && r.bool() ? prev : r.pick("abc");
          s += c + String(r.int(1, 9));
          prev = c;
        }
        return [s];
      },
      edges: [["a2a3b1"], ["a1a2a3"], ["a1b1"], ["b9b9a1"], ["c2a1a1"]],
      cpp: `string merge_adjacent_runs(string& s) {
    string out = "";
    char cur = 0;
    int sum = 0;
    for (int i = 0; i + 1 < (int)s.size(); i += 2) {
        char c = s[i];
        int cnt = s[i + 1] - '0';
        if (sum > 0 && c == cur) {
            sum += cnt;                    // 同类段直接累加次数
        } else {
            if (sum > 0) {                 // 把上一段写出去
                out.push_back(cur);
                out = out + to_string(sum);
            }
            cur = c;
            sum = cnt;
        }
    }
    if (sum > 0) {
        out.push_back(cur);
        out = out + to_string(sum);
    }
    return out;
}`,
      py: `def merge_adjacent_runs(s):
    out = ""
    cur = ""
    total = 0
    for i in range(0, len(s), 2):
        c = s[i]
        cnt = int(s[i + 1])
        if total > 0 and c == cur:
            total += cnt                 # 同类段直接累加次数
        else:
            if total > 0:                # 把上一段写出去
                out += cur + str(total)
            cur = c
            total = cnt
    if total > 0:
        out += cur + str(total)
    return out`,
      idea: ["边扫边维护「当前这段」的字母和累计次数。", "遇到同字母就把次数加上；遇到不同字母就把上一段写成 `字母 + 总次数` 输出，再开始新的一段。", "扫完后别忘了把最后一段输出。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "在线合并"
    },

    /* ---------------- 16. 压缩串格式是否合法 ---------------- */
    {
      id: "sc-is-valid-rle",
      title: "压缩串格式是否合法",
      difficulty: "简单",
      fn: "is_valid_rle",
      params: [["s", "string"]],
      ret: "bool",
      cases: 32,
      intro: "判断字符串 `s` 是否是**合法**的压缩串。合法格式：非空，由若干组「一个小写字母 + 一个十进制正整数」首尾相接组成；数字不能以 `0` 开头（也就是次数必须是正数，且不写前导零）。例如 `a2b3` 合法，`a2b`、`2a`、`a0`、`a01` 都不合法。",
      constraints: ["0 <= s.length <= 40", "s 只含可见 ASCII 字符"],
      notes: ["a2b3 是「a 2」加「b 3」两组，合法。", "a2b 的最后一个 b 后面没有数字，不合法。", "2a 以数字开头，不合法。"],
      gen: function (r, i) {
        if (i % 2 === 0) {
          // 造合法串：字母 + 十进制正整数
          const groups = r.int(1, 6);
          let s = "";
          for (let g = 0; g < groups; g++) s += r.pick("abc") + String(r.int(1, 99));
          return [s];
        }
        // 从合法串出发做一处破坏
        const groups = r.int(1, 4);
        let s = "";
        for (let g = 0; g < groups; g++) s += r.pick("abc") + String(r.int(1, 9));
        const kind = i % 6;
        if (kind === 0) return [s.slice(0, s.length - 1)];
        if (kind === 1) return ["2" + s];
        if (kind === 2) return [s + r.pick("abc")];
        if (kind === 3) return ["a0" + s];
        if (kind === 4) return [s.toUpperCase()];
        return [s.slice(0, s.length - 1) + "0"];
      },
      edges: [["a2b3"], ["a2b"], ["2a"], ["a0"], ["a01"], [""]],
      cpp: `bool is_valid_rle(string& s) {
    if (s.empty()) return false;
    int i = 0, n = (int)s.size();
    while (i < n) {
        // 每组开头必须是小写字母
        if (s[i] < 'a' || s[i] > 'z') return false;
        i++;
        // 字母后面必须至少有一位数字，且首位不能是 0
        int start = i;
        while (i < n && s[i] >= '0' && s[i] <= '9') i++;
        if (i == start) return false;
        if (s[start] == '0') return false;
    }
    return true;
}`,
      py: `def is_valid_rle(s):
    if not s:
        return False
    i = 0
    n = len(s)
    while i < n:
        # 每组开头必须是小写字母
        if not ('a' <= s[i] <= 'z'):
            return False
        i += 1
        # 字母后面必须至少有一位数字，且首位不能是 0
        start = i
        while i < n and '0' <= s[i] <= '9':
            i += 1
        if i == start:
            return False
        if s[start] == '0':
            return False
    return True`,
      idea: ["从前往后按组解析：每组必须以小写字母开头。", "字母后面必须紧跟至少一个数字字符，且第一个数字不能是 `0`，否则次数是 0 或带前导零，都不合法。", "一直解析到字符串结尾且没出错，就是合法压缩串。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "顺序校验"
    },

    /* ---------------- 17. 字符所在连续段的长度 ---------------- */
    {
      id: "sc-char-run-length-at",
      title: "字符所在连续段的长度",
      difficulty: "简单",
      fn: "char_run_length_at",
      params: [["s", "string"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非空小写字符串 `s` 和一个下标 `k`（`0 <= k < |s|`），返回下标 `k` 处字符所在的**最大连续相同字符段**的长度。例如 `aaabbc`、`k = 1` 时，它属于 `aaa` 这一段，答案是 3。",
      constraints: ["1 <= s.length <= 100", "0 <= k < s.length", "s 只含小写字母"],
      notes: ["aaabbc 的下标 1 属于 aaa 这段，长度是 3。", "abc 的下标 1 是 b，前后都不同，所在段长度是 1。", "aaaa 的下标 3 属于整段 aaaa，长度是 4。"],
      gen: function (r, i) {
        let s = "";
        const starts = [];
        const lens = [];
        let guard = 0;
        while (s.length < 100 && guard < 25) {
          const c = r.pick("abcd");
          let len = r.int(1, 6);
          if (s.length + len > 100) len = 100 - s.length;
          if (len <= 0) break;
          starts.push(s.length);
          lens.push(len);
          for (let t = 0; t < len; t++) s += c;
          guard++;
        }
        const g = r.int(0, starts.length - 1);
        let k;
        if (i % 2 === 0) k = starts[g] + r.int(0, lens[g] - 1);
        else k = r.int(0, s.length - 1);
        return [s, k];
      },
      edges: [["aaabbc", 1], ["abc", 1], ["aaaa", 3], ["aab", 2], ["bba", 0]],
      cpp: `int char_run_length_at(string& s, int k) {
    // 从 k 往两边扩，只要字符和 s[k] 相同就继续走
    int l = k, r = k;
    while (l > 0 && s[l - 1] == s[k]) l--;
    while (r + 1 < (int)s.size() && s[r + 1] == s[k]) r++;
    return r - l + 1;
}`,
      py: `def char_run_length_at(s, k):
    # 从 k 往两边扩，只要字符和 s[k] 相同就继续走
    l = k
    r = k
    while l > 0 and s[l - 1] == s[k]:
        l -= 1
    while r + 1 < len(s) and s[r + 1] == s[k]:
        r += 1
    return r - l + 1`,
      idea: ["以 `k` 为中心，向左一直走到字符变化为止，向右同样走到底。", "两端下标之差加一，就是这一段连续相同字符的长度。"],
      time: "O(段长)",
      space: "O(1)",
      methodName: "向两侧扩展"
    },

    /* ---------------- 18. 两个压缩串是否表示同一串 ---------------- */
    {
      id: "sc-rle-equal-decoded",
      title: "两个压缩串是否表示同一串",
      difficulty: "中等",
      fn: "rle_equal_decoded",
      params: [["s", "string"], ["t", "string"]],
      ret: "bool",
      cases: 32,
      intro: "给定两个压缩串 `s` 和 `t`，它们都由若干「小写字母 + 一位数字（1~9）」组成，每组表示这个字母重复几次。请判断**它们解压之后的字符串是否完全相同**。两个压缩串的段划分方式可能不一样，例如 `a2b1` 和 `a1a1b1` 解压后都是 `aab`，应当返回 `true`。",
      constraints: ["2 <= s.length, t.length <= 40", "两个串长度都是偶数", "数字字符是 1~9"],
      notes: ["a2b3 解压成 aabbb，a1a1b3 也解压成 aabbb，两者相同。", "a2b3 解压成 aabbb，a2b2 解压成 aabb，两者不同。", "a2 解压成 aa，a1a1 也解压成 aa，两者相同。"],
      gen: function (r, i) {
        const groups = r.int(1, 6);
        const segs = [];
        for (let g = 0; g < groups; g++) {
          let cnt = r.int(1, 9);
          if (g === groups - 1) cnt = r.int(2, 9);   // 保证至少有一段次数大于 1
          segs.push([r.pick("abc"), cnt]);
        }
        let s = "";
        for (let g = 0; g < segs.length; g++) s += segs[g][0] + String(segs[g][1]);
        if (i % 2 === 0) {
          // 把每段拆成「1 次 + 剩下的次数」两段，解压后与 s 完全相同
          let t = "";
          for (let g = 0; g < segs.length; g++) {
            const c = segs[g][0];
            const cnt = segs[g][1];
            if (cnt > 1) t += c + "1" + c + String(cnt - 1);
            else t += c + "1";
          }
          if (i % 4 === 2) t = s;   // 也可以原样给出
          return [s, t];
        }
        // 换掉第一个字母，两串表示的一定不同
        const oldC = s[0];
        let newC = r.pick("abc");
        while (newC === oldC) newC = r.pick("abc");
        return [s, newC + s.slice(1)];
      },
      edges: [["a2b3", "a1a1b3"], ["a2b3", "a2b2"], ["a2", "a1a1"], ["a1b1", "a1b1"]],
      cpp: `bool rle_equal_decoded(string& s, string& t) {
    // 把两个压缩串分别解压
    string a = "";
    for (int i = 0; i + 1 < (int)s.size(); i += 2) {
        char c = s[i];
        int cnt = s[i + 1] - '0';
        for (int k = 0; k < cnt; k++) a.push_back(c);
    }
    string b = "";
    for (int i = 0; i + 1 < (int)t.size(); i += 2) {
        char c = t[i];
        int cnt = t[i + 1] - '0';
        for (int k = 0; k < cnt; k++) b.push_back(c);
    }
    return a == b;
}`,
      py: `def decode_pairs(s):
    # 把「字母 + 一位数字」的压缩串直接解压出来
    out = ""
    for i in range(0, len(s), 2):
        out += s[i] * int(s[i + 1])
    return out


def rle_equal_decoded(s, t):
    return decode_pairs(s) == decode_pairs(t)`,
      idea: ["两个压缩串的段划分可以完全不同，但解压后的字符串可能一样。", "由于压缩串总长最多 40，解压后也很短，最直接的做法是把两个串都解压出来，再比较是否相等。"],
      time: "O(解压后长度)",
      space: "O(解压后长度)",
      methodName: "解压后比较"
    },

    /* ---------------- 19. 展开串的前 n 个字符 ---------------- */
    {
      id: "sc-expand-prefix-n",
      title: "展开串的前n个字符",
      difficulty: "中等",
      fn: "expand_prefix_n",
      params: [["s", "string"], ["n", "int"]],
      ret: "string",
      cases: 32,
      intro: "字符串 `s` 由若干「小写字母 + 一位数字（1~9）」组成，每组表示这个字母重复几次。给定非负整数 `n`，返回**解压后的字符串的前 `n` 个字符**。保证 `n` 不超过解压后的总长度；`n = 0` 时返回空串。",
      constraints: ["2 <= s.length <= 40", "s 长度是偶数", "数字字符是 1~9", "0 <= n <= 解压后总长度"],
      notes: ["a2b3 解压成 aabbb，前 3 个字符是 aab。", "n = 0 时不需要任何字符，返回空串。", "z1 解压成 z，前 1 个字符就是 z。"],
      gen: function (r, i) {
        const groups = r.int(1, 15);
        let s = "";
        let total = 0;
        for (let g = 0; g < groups; g++) {
          const c = r.pick("abc");
          const cnt = r.int(1, 9);
          s += c + String(cnt);
          total += cnt;
        }
        return [s, r.int(0, total)];
      },
      edges: [["a2b3", 3], ["a2b3", 0], ["z1", 1], ["a9b9", 10], ["c1d1", 2]],
      cpp: `string expand_prefix_n(string& s, int n) {
    string out = "";
    for (int i = 0; i + 1 < (int)s.size() && (int)out.size() < n; i += 2) {
        char c = s[i];
        int cnt = s[i + 1] - '0';
        // 这一段照写，但最多只写到前 n 个字符为止
        for (int t = 0; t < cnt && (int)out.size() < n; t++) out.push_back(c);
    }
    return out;
}`,
      py: `def expand_prefix_n(s, n):
    out = ""
    for i in range(0, len(s), 2):
        if len(out) >= n:
            break
        c = s[i]
        cnt = int(s[i + 1])
        # 这一段照写，但最多只写到前 n 个字符为止
        need = min(cnt, n - len(out))
        out += c * need
    return out`,
      idea: ["顺序解析每一段，边解压边检查已经写出的字符数。", "某一段只需要补 `n - 已写出长度` 个字符就够了，写完 `n` 个立即停止。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "边解压边截断"
    },

    /* ---------------- 20. 解压后最长的连续相同段 ---------------- */
    {
      id: "sc-max-run-after-expand",
      title: "解压后最长的连续相同段",
      difficulty: "中等",
      fn: "max_run_after_expand",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "字符串 `s` 是一个压缩串：由若干「小写字母 + 一位数字（1~9）」组成，每组表示这个字母重复几次。注意相邻两段可能是**同一个字母**（例如 `a2a3b1`），解压后它们会连成一段更长的相同字符。请返回解压后字符串里**最长连续相同字符段**的长度。",
      constraints: ["2 <= s.length <= 40", "s 长度是偶数", "数字字符是 1~9", "解压后的长度不超过 200"],
      notes: ["a2a3b1 解压成 aaaaab，最长的段是 5 个 a。", "a1b1 解压成 ab，最长段长度是 1。", "a9a9 解压成 18 个 a，最长段长度是 18。"],
      gen: function (r, i) {
        const groups = r.int(1, 20);
        let s = "";
        let prev = "";
        for (let g = 0; g < groups; g++) {
          const c = (i % 3 === 0 && prev) ? prev : r.pick("abcd");
          s += c + String(r.int(1, 9));
          prev = c;
        }
        return [s];
      },
      edges: [["a2a3b1"], ["a1b1"], ["a9a9"], ["a2b2b3a1"], ["c5"]],
      cpp: `int max_run_after_expand(string& s) {
    int best = 0;
    char prev = 0;
    int run = 0;
    for (int i = 0; i + 1 < (int)s.size(); i += 2) {
        char c = s[i];
        int cnt = s[i + 1] - '0';
        if (run > 0 && c == prev) run += cnt;   // 和上一段同字母，段长续上
        else { prev = c; run = cnt; }           // 否则开新的一段
        if (run > best) best = run;
    }
    return best;
}`,
      py: `def max_run_after_expand(s):
    best = 0
    prev = ""
    run = 0
    for i in range(0, len(s), 2):
        c = s[i]
        cnt = int(s[i + 1])
        if run > 0 and c == prev:
            run += cnt           # 和上一段同字母，段长续上
        else:
            prev = c
            run = cnt            # 否则开新的一段
        if run > best:
            best = run
    return best`,
      idea: ["解压后的最长段只可能来自「相邻的若干个同字母压缩段」。", "顺序扫描各组，维护当前段的字母和累计长度：同字母就累加，换字母就重新开始，全程记录最大值。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "在线合并取最大"
    },

    /* ---------------- 21. 重复子串构成判定 ---------------- */
    {
      id: "sc-is-repeated-unit",
      title: "重复子串构成判定",
      difficulty: "中等",
      fn: "is_repeated_unit",
      params: [["s", "string"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个长度至少为 2 的小写字符串 `s`，判断它是否能由**某个非空子串**连续重复至少两次拼接而成。例如 `abab` 由 `ab` 重复两次得到，返回 `true`；`aba` 无论怎么切都拼不出来，返回 `false`。",
      constraints: ["2 <= s.length <= 100", "s 只含小写字母"],
      notes: ["abab 由 ab 重复两次构成，返回 true。", "aba 找不到能重复拼出它的子串，返回 false。", "aaaa 由 a 重复四次构成，返回 true。"],
      gen: function (r, i) {
        const mode = i % 3;
        if (mode === 0) {
          const unit = r.str(r.int(1, 4), "abc");
          const times = r.int(2, 10);
          let s = unit;
          for (let k = 1; k < times; k++) s += unit;
          return [s.slice(0, 60)];
        }
        if (mode === 1) return [r.str(r.int(2, 100), "ab")];
        return [r.str(r.int(2, 100), "abc")];
      },
      edges: [["abab"], ["aba"], ["aaaa"], ["abcabc"], ["abcd"]],
      cpp: `bool is_repeated_unit(string& s) {
    int n = (int)s.size();
    // 单位子串长度 p 必须整除 n，且整串以 p 为周期
    for (int p = 1; p <= n / 2; p++) {
        if (n % p != 0) continue;
        bool ok = true;
        for (int i = p; i < n; i++) {
            if (s[i] != s[i - p]) { ok = false; break; }
        }
        if (ok) return true;
    }
    return false;
}`,
      py: `def is_repeated_unit(s):
    n = len(s)
    # 单位子串长度 p 必须整除 n，且整串以 p 为周期
    for p in range(1, n // 2 + 1):
        if n % p != 0:
            continue
        ok = True
        for i in range(p, n):
            if s[i] != s[i - p]:
                ok = False
                break
        if ok:
            return True
    return False`,
      idea: ["如果整串由一个长度 `p` 的单位重复而成，那么 `p` 一定整除 `n`，且每个位置都和前面第 `p` 个字符相同。", "从小到大枚举所有 `p <= n / 2` 且整除 `n` 的候选，逐位验证周期条件，找到一个就能返回 `true`。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举单位长度",
      challenge: "O(n)"
    },

    /* ---------------- 22. 按阈值压缩 ---------------- */
    {
      id: "sc-compress-threshold",
      title: "按阈值压缩",
      difficulty: "中等",
      fn: "compress_threshold",
      params: [["s", "string"], ["k", "int"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s` 和阈值 `k`。按连续相同字符分段后：如果一段的长度 **大于等于 k**，就压缩成「字符 + 十进制长度」；否则这一段**保留原样**（逐个写出字符）。按顺序拼接结果并返回。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母", "2 <= k <= 9"],
      notes: ["aabbbcccc 分成 aa、bbb、cccc：k = 3 时 aa 不够阈值保留，bbb 压缩成 b3，cccc 压缩成 c4，结果是 aab3c4。", "aaaa 的段长 4 小于 5，不压缩，仍是 aaaa。", "aaaaa 的段长 5 达到阈值，压缩成 a5。"],
      gen: function (r, i) {
        const groups = r.int(1, 20);
        let s = "";
        for (let g = 0; g < groups; g++) {
          const c = r.pick("abcd");
          const len = r.int(1, 8);
          for (let t = 0; t < len; t++) s += c;
          if (s.length >= 100) break;
        }
        return [s.slice(0, 100), r.int(2, 6)];
      },
      edges: [
        ["aabbbcccc", 3],
        ["aaaa", 5],
        ["aaaaa", 5],
        ["abcabc", 2],
        ["zzzzzz", 2]
      ],
      cpp: `string compress_threshold(string& s, int k) {
    string out = "";
    int i = 0, n = (int)s.size();
    while (i < n) {
        int j = i;
        while (j < n && s[j] == s[i]) j++;
        int len = j - i;
        if (len >= k) {
            // 达到阈值才压缩
            out.push_back(s[i]);
            out = out + to_string(len);
        } else {
            // 不够阈值就原样写出这一段
            for (int t = 0; t < len; t++) out.push_back(s[i]);
        }
        i = j;
    }
    return out;
}`,
      py: `def compress_threshold(s, k):
    out = ""
    i = 0
    n = len(s)
    while i < n:
        j = i
        while j < n and s[j] == s[i]:
            j += 1
        run = j - i
        if run >= k:
            # 达到阈值才压缩
            out += s[i] + str(run)
        else:
            # 不够阈值就原样写出这一段
            out += s[i] * run
        i = j
    return out`,
      idea: ["先按连续相同字符分段，算出每段长度。", "段长达到 `k` 才换成「字符 + 长度」的压缩写法，否则整段原样输出。", "把每段的结果依次拼起来就是答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "分段判断"
    },

    /* ---------------- 23. 解压后的最高字符频次 ---------------- */
    {
      id: "sc-max-freq-after-expand",
      title: "解压后的最高字符频次",
      difficulty: "简单",
      fn: "max_freq_after_expand",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "字符串 `s` 由若干「小写字母 + 一位数字（1~9）」组成，每组表示这个字母重复几次。请返回**解压后的字符串里，出现次数最多的字符出现了多少次**。不必真的解压。",
      constraints: ["2 <= s.length <= 40", "s 长度是偶数", "数字字符是 1~9"],
      notes: ["a2b3 解压成 aabbb，b 出现 3 次，答案 3。", "a1b1 解压成 ab，两个字符各出现 1 次，答案 1。", "a5a2 两段都是 a，合计 7 次，答案 7。"],
      gen: function (r, i) {
        const groups = r.int(1, 15);
        const s = makePairString(r, groups, "abcde");
        return [s];
      },
      edges: [["a2b3"], ["a1b1"], ["a5a2"], ["z9"], ["a1b1c1d1"]],
      cpp: `int max_freq_after_expand(string& s) {
    vector<int> cnt(26, 0);
    // 每组把次数直接累加到对应字母的计数上
    for (int i = 0; i + 1 < (int)s.size(); i += 2) {
        cnt[(int)s[i] - 97] += s[i + 1] - '0';
    }
    int best = 0;
    for (int k = 0; k < 26; k++) if (cnt[k] > best) best = cnt[k];
    return best;
}`,
      py: `def max_freq_after_expand(s):
    cnt = [0] * 26
    # 每组把次数直接累加到对应字母的计数上
    for i in range(0, len(s), 2):
        cnt[ord(s[i]) - ord('a')] += int(s[i + 1])
    best = 0
    for v in cnt:
        if v > best:
            best = v
    return best`,
      idea: ["同一个字母可能出现在多个压缩段里，所以先把每段的次数按字母累加起来。", "累加完成后，26 个计数里最大的那个就是解压后最高频次。"],
      time: "O(n + 26)",
      space: "O(1)",
      methodName: "按字母累加"
    },

    /* ---------------- 24. 省略次数的压缩串解压 ---------------- */
    {
      id: "sc-decompress-omit-one",
      title: "省略次数的压缩串解压",
      difficulty: "中等",
      fn: "decompress_omit_one",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "字符串 `s` 是一个「省略写法」的压缩串：每个小写字母后面可以跟一个十进制正整数表示重复次数；**如果后面没有数字，就表示只出现 1 次**。例如 `ab3c` 表示 `a` 加 `bbb` 加 `c`。请把它解压还原。保证 `s` 非空、格式合法，且解压后的长度不超过 200。",
      constraints: ["1 <= s.length <= 40", "s 只含小写字母和数字", "数字不以 0 开头", "解压后长度不超过 200"],
      notes: ["ab3c 里的 a 没有数字表示 1 次，b 重复 3 次，c 一次，解压成 abbbc。", "abc 三个字母都没有数字，各自只出现一次，解压后还是 abc。", "a2 表示 a 重复 2 次，解压成 aa。"],
      gen: function (r, i) {
        const groups = r.int(1, 8);
        let s = "";
        let total = 0;
        for (let g = 0; g < groups; g++) {
          const c = r.pick("abcd");
          let len = i % 4 === 0 ? 1 : r.int(1, 5);
          if (total + len > 200) len = 1;
          total += len;
          s += c;
          if (len > 1) s += String(len);
        }
        return [s];
      },
      edges: [["ab3c"], ["abc"], ["a2"], ["m3n1x"], ["z9a2"]],
      cpp: `string decompress_omit_one(string& s) {
    string out = "";
    int i = 0, n = (int)s.size();
    while (i < n) {
        char c = s[i];
        i++;                       // 读取一个字母
        int start = i;
        int cnt = 0;
        while (i < n && s[i] >= '0' && s[i] <= '9') {
            cnt = cnt * 10 + (s[i] - '0');
            i++;
        }
        if (i == start) cnt = 1;   // 没有数字就表示 1 次
        for (int t = 0; t < cnt; t++) out.push_back(c);
    }
    return out;
}`,
      py: `def decompress_omit_one(s):
    out = ""
    i = 0
    n = len(s)
    while i < n:
        c = s[i]
        i += 1                     # 读取一个字母
        start = i
        cnt = 0
        while i < n and '0' <= s[i] <= '9':
            cnt = cnt * 10 + int(s[i])
            i += 1
        if i == start:
            cnt = 1                # 没有数字就表示 1 次
        out += c * cnt
    return out`,
      idea: ["顺序扫描：每次先读一个小写字母。", "字母后面若跟着数字，就把数字串解析成次数；若后面直接是下一个字母或结尾，次数按 1 处理。", "把字母重复对应次数接到答案后面，继续下一组。"],
      time: "O(解压后长度)",
      space: "O(解压后长度)",
      methodName: "顺序解析"
    },

    /* ---------------- 25. 次数前置的字符展开 ---------------- */
    {
      id: "sc-expand-digit-first",
      title: "次数前置的字符展开",
      difficulty: "简单",
      fn: "expand_digit_first",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "字符串 `s` 由若干「十进制正整数 + 小写字母」组成，数字写在字母**前面**表示这个字母重复几次，例如 `3a2b` 表示 `aaa` 加 `bb`。数字不会以 0 开头，可以有多位。请返回展开后的字符串。保证展开后的长度不超过 200。",
      constraints: ["2 <= s.length <= 40", "s 只含小写字母和数字", "数字串不以 0 开头", "1 <= 次数 <= 30", "展开后长度不超过 200"],
      notes: ["3a2b 表示 aaa 接 bb，展开成 aaabb。", "1z 表示 z 只出现 1 次，展开成 z。", "12a 表示 12 个 a，展开成 aaaaaaaaaaaa。"],
      gen: function (r, i) {
        const groups = r.int(1, 8);
        let s = "";
        let total = 0;
        for (let g = 0; g < groups; g++) {
          const c = r.pick("abcde");
          let cnt = r.int(1, 30);
          if (total + cnt > 200) cnt = 200 - total;
          if (cnt <= 0) break;
          total += cnt;
          s += String(cnt) + c;
        }
        if (!s) s = "1a";
        return [s];
      },
      edges: [["3a2b"], ["1z"], ["12a"], ["2a3b1c"], ["10z"]],
      cpp: `string expand_digit_first(string& s) {
    string out = "";
    int i = 0, n = (int)s.size();
    while (i < n) {
        int cnt = 0;                      // 先读多位数字作为次数
        while (i < n && s[i] >= '0' && s[i] <= '9') {
            cnt = cnt * 10 + (s[i] - '0');
            i++;
        }
        char c = s[i];                    // 再读一个字母
        i++;
        for (int t = 0; t < cnt; t++) out.push_back(c);
    }
    return out;
}`,
      py: `def expand_digit_first(s):
    out = ""
    i = 0
    n = len(s)
    while i < n:
        cnt = 0                        # 先读多位数字作为次数
        while i < n and '0' <= s[i] <= '9':
            cnt = cnt * 10 + int(s[i])
            i += 1
        c = s[i]                       # 再读一个字母
        i += 1
        out += c * cnt
    return out`,
      idea: ["顺序扫描：先连续读数字字符，用 `cnt = cnt * 10 + 数字` 拼出多位次数。", "再读紧跟的一个字母，把该字母重复 `cnt` 次追加到答案里。",
        "重复到字符串结束即可。"],
      time: "O(解压后长度)",
      space: "O(解压后长度)",
      methodName: "顺序解析"
    }
  ]
};
