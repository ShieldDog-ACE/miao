/* 喵站 · 题库 spec · 字符串基础 25 题
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件覆盖：反转、大小写转换、回文、
 * 字符频次、字符串压缩、子串判断、字符串比较、子串替换、首字母大写，以及轮转、
 * 凯撒、交替合并这几个字符串入门题。
 *
 * 每道题的两份参考解都独立实现、同一口径；check.js 会用本机 g++ / python3 逐条交叉验证。
 */
module.exports = {
  topic: "字符串",
  problems: [
    {
      id: "sb-reverse-each-word",
      title: "反转每个单词",
      difficulty: "简单",
      fn: "reverse_each_word",
      params: [["s", "string"]],
      ret: "string",
      cases: 40,
      intro: "给定一个只含小写字母和单个空格的字符串 `s`（没有前导、尾随空格，也不会有连续空格），把**每个单词**单独反转，单词顺序和单词之间的空格保持不变。",
      constraints: ["1 <= s.length <= 200", "s 只含小写字母和空格", "单词之间恰好一个空格，没有前导 / 尾随空格"],
      notes: ["hello 反转成 olleh，world 反转成 dlrow，得到 \"olleh dlrow\"。", "只有一个单词 abc，反转成 cba。", "三个单词各自反转，空格位置不变。"],
      gen: function (r, i) {
        const count = r.int(1, 12);
        const words = [];
        for (let k = 0; k < count; k++) words.push(r.str(r.int(1, 8), "abcde"));
        return [words.join(" ")];
      },
      edges: [
        ["hello world"],
        ["abc"],
        ["one two three"],
        ["ab"],
        ["a b c"],
        ["racecar level"]
      ],
      cpp: `
string reverse_each_word(string& s) {
    // 逐字符扫描，遇到空格就把当前单词倒着接到答案后面
    string out = "";
    int n = (int)s.size();
    int i = 0;
    while (i < n) {
        int j = i;
        while (j < n && s[j] != ' ') j++;
        // 当前单词是 s[i..j-1]，倒着写进 out
        for (int k = j - 1; k >= i; k--) out = out + s[k];
        if (j < n) out = out + ' ';
        i = j + 1;
    }
    return out;
}
`,
      py: `
def reverse_each_word(s):
    # 按空格切成单词，每个单词用切片反转后再拼回去
    words = s.split(" ")
    out = []
    for w in words:
        out.append(w[::-1])
    return " ".join(out)
`,
      idea: ["以空格为界把字符串切成一个个单词。", "每个单词单独倒序，最后仍用单个空格连接起来。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "切分后逐个反转"
    },
    {
      id: "sb-reverse-vowels",
      title: "只反转元音字母",
      difficulty: "中等",
      fn: "reverse_vowels",
      params: [["s", "string"]],
      ret: "string",
      cases: 40,
      intro: "给定一个只含小写字母的字符串 `s`，把其中的**元音字母**（`a`、`e`、`i`、`o`、`u`）按相反顺序重新排列，辅音字母位置不动，返回新字符串。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      notes: ["hello 里的元音 e、o 交换位置，得到 \"holle\"。", "leetcode 的元音依次是 e、e、o、e、e，反转后得到 \"leotcede\"。", "五个元音倒过来排，得到 \"uoiea\"。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 4 === 0) return [r.str(n, "aeiou")];
        if (i % 4 === 1) return [r.str(n, "bcd")];
        return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["hello"],
        ["leetcode"],
        ["aeiou"],
        ["xyz"],
        ["a"],
        ["ab"]
      ],
      cpp: `
bool is_vowel_char(char c) {
    // 小写字母里只有 aeiou 是元音
    return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u';
}
string reverse_vowels(string& s) {
    // 双指针：左指针找下一个元音，右指针找上一个元音，找到就交换
    string out = s;
    int i = 0, j = (int)out.size() - 1;
    while (i < j) {
        if (!is_vowel_char(out[i])) i++;
        else if (!is_vowel_char(out[j])) j--;
        else {
            char t = out[i];
            out[i] = out[j];
            out[j] = t;
            i++;
            j--;
        }
    }
    return out;
}
`,
      py: `
def reverse_vowels(s):
    # 双指针，从两端向中间找元音并交换
    vowels = "aeiou"
    chars = list(s)
    i = 0
    j = len(chars) - 1
    while i < j:
        if chars[i] not in vowels:
            i += 1
        elif chars[j] not in vowels:
            j -= 1
        else:
            tmp = chars[i]
            chars[i] = chars[j]
            chars[j] = tmp
            i += 1
            j -= 1
    return "".join(chars)
`,
      idea: ["左右两个指针从两端往中间走，各自跳过辅音。", "两个指针都停在元音上时就交换它们，继续往中间收缩。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "双指针交换"
    },
    {
      id: "sb-uppercase-text",
      title: "全部转大写",
      difficulty: "简单",
      fn: "uppercase_text",
      params: [["s", "string"]],
      ret: "string",
      cases: 48,
      intro: "给定一个只含小写字母的字符串 `s`，返回把它**全部转成大写**后的字符串。空串转完仍是空串。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      notes: ["hello 的每个字母都变大写，得到 \"HELLO\"。", "abc 变成 \"ABC\"。", "单个字母 a 变成 \"A\"。"],
      gen: function (r, i) {
        return [r.str(r.int(0, 200), "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["hello"],
        ["abc"],
        ["a"],
        ["zzz"],
        ["abcdefghijklmnopqrstuvwxyz"]
      ],
      cpp: `
string uppercase_text(string& s) {
    // 小写字母的编码比对应大写字母大 32，减掉就变大写
    string out = "";
    for (int i = 0; i < (int)s.size(); i++) {
        char c = s[i];
        if (c >= 'a' && c <= 'z') c = (char)((int)c - 32);
        out = out + c;
    }
    return out;
}
`,
      py: `
def uppercase_text(s):
    # Python 字符串自带 upper，直接转大写
    return s.upper()
`,
      idea: ["扫一遍字符串，只处理小写字母。", "小写字母的 ASCII 码减去 32 就得到对应的大写字母。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逐字符转换"
    },
    {
      id: "sb-lowercase-text",
      title: "全部转小写",
      difficulty: "简单",
      fn: "lowercase_text",
      params: [["s", "string"]],
      ret: "string",
      cases: 48,
      intro: "给定一个只含**大写字母**的字符串 `s`，返回把它全部转成小写后的字符串。空串转完仍是空串。",
      constraints: ["0 <= s.length <= 200", "s 只含大写字母"],
      notes: ["HELLO 的每个字母都变小写，得到 \"hello\"。", "ABC 变成 \"abc\"。", "单个字母 A 变成 \"a\"。"],
      gen: function (r, i) {
        return [r.str(r.int(0, 200), "ABCDEFGHIJKLMNOPQRSTUVWXYZ")];
      },
      edges: [
        ["HELLO"],
        ["ABC"],
        ["A"],
        ["ZZZ"],
        ["ABCDEFGHIJKLMNOPQRSTUVWXYZ"]
      ],
      cpp: `
string lowercase_text(string& s) {
    // 大写字母的编码比对应小写字母小 32，加上就变小写
    string out = "";
    for (int i = 0; i < (int)s.size(); i++) {
        char c = s[i];
        if (c >= 'A' && c <= 'Z') c = (char)((int)c + 32);
        out = out + c;
    }
    return out;
}
`,
      py: `
def lowercase_text(s):
    # Python 字符串自带 lower，直接转小写
    return s.lower()
`,
      idea: ["扫一遍字符串，只处理大写字母。", "大写字母的 ASCII 码加上 32 就得到对应的小写字母。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逐字符转换"
    },
    {
      id: "sb-swap-case",
      title: "大小写互换",
      difficulty: "简单",
      fn: "swap_case",
      params: [["s", "string"]],
      ret: "string",
      cases: 48,
      intro: "给定一个只含英文字母的字符串 `s`（大小写都可能出现），把**大写变小写、小写变大写**，返回转换后的字符串。",
      constraints: ["0 <= s.length <= 200", "s 只含英文字母"],
      notes: ["aBcD 逐位互换大小写，得到 \"AbCd\"。", "Hello 的 H 变小写、ello 变大写，得到 \"hELLO\"。", "ABCdef 前半段变小写、后半段变大写，得到 \"abcDEF\"。"],
      gen: function (r, i) {
        return [r.str(r.int(0, 200), "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ")];
      },
      edges: [
        ["aBcD"],
        ["Hello"],
        ["ABCdef"],
        ["a"],
        ["Zz"]
      ],
      cpp: `
string swap_case(string& s) {
    // 小写减 32 变大写，大写加 32 变小写，其它字符不动
    string out = "";
    for (int i = 0; i < (int)s.size(); i++) {
        char c = s[i];
        if (c >= 'a' && c <= 'z') c = (char)((int)c - 32);
        else if (c >= 'A' && c <= 'Z') c = (char)((int)c + 32);
        out = out + c;
    }
    return out;
}
`,
      py: `
def swap_case(s):
    # swapcase 正好就是「大写变小写、小写变大写」
    return s.swapcase()
`,
      idea: ["逐字符判断当前是大写还是小写。", "大写加 32、小写减 32，就完成互换。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逐字符互换"
    },
    {
      id: "sb-capitalize-words",
      title: "单词首字母大写",
      difficulty: "简单",
      fn: "capitalize_words",
      params: [["s", "string"]],
      ret: "string",
      cases: 40,
      intro: "给定一个由单个空格分隔的英文单词串 `s`，把每个单词规范成**首字母大写、其余字母小写**，返回新的字符串。单词顺序与空格保持不变。",
      constraints: ["1 <= s.length <= 200", "s 只含英文字母和空格", "单词之间恰好一个空格，没有前导 / 尾随空格"],
      notes: ["hello world 每个单词首字母大写，得到 \"Hello World\"。", "hELLO wORLD 先规范成首字母大写、其余小写，得到 \"Hello World\"。", "只有一个字母 a，变成 \"A\"。"],
      gen: function (r, i) {
        const count = r.int(1, 10);
        const words = [];
        for (let k = 0; k < count; k++) words.push(r.str(r.int(1, 8), "aAbBcCdDeE"));
        return [words.join(" ")];
      },
      edges: [
        ["hello world"],
        ["hELLO wORLD"],
        ["a"],
        ["java script"],
        ["X"],
        ["oNe tWo"]
      ],
      cpp: `
string capitalize_words(string& s) {
    // 用一个标记记录「下一个字符是不是单词开头」
    string out = "";
    bool start = true;
    for (int i = 0; i < (int)s.size(); i++) {
        char c = s[i];
        if (c == ' ') {
            out = out + ' ';
            start = true;
        } else {
            if (start) {
                if (c >= 'a' && c <= 'z') c = (char)((int)c - 32);
                start = false;
            } else {
                if (c >= 'A' && c <= 'Z') c = (char)((int)c + 32);
            }
            out = out + c;
        }
    }
    return out;
}
`,
      py: `
def capitalize_words(s):
    # capitalize() 正好是「首字母大写、其余小写」，逐词处理后拼回去
    words = s.split(" ")
    out = []
    for w in words:
        out.append(w.capitalize())
    return " ".join(out)
`,
      idea: ["遇到空格说明一个单词结束，下一个字母是单词开头。", "单词开头字母转大写，其余字母转小写。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逐词规范化"
    },
    {
      id: "sb-palindrome-ignore-case",
      title: "忽略大小写判回文",
      difficulty: "简单",
      fn: "is_palindrome_case",
      params: [["s", "string"]],
      ret: "bool",
      cases: 48,
      intro: "给定一个只含英文字母的字符串 `s`，判断它**忽略大小写后**是不是回文串（正读反读相同）。空串视为回文串。",
      constraints: ["0 <= s.length <= 200", "s 只含英文字母"],
      notes: ["AbBa 忽略大小写后是 abba，左右对称，返回 true。", "abc 反转是 cba，不相等，返回 false。", "只有一个字符，永远是回文，返回 true。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 1) {
          // 造一个真正的回文（一半随机，另一半镜像）
          const half = r.int(0, Math.floor(n / 2));
          const left = r.str(half, "abc");
          const t = left + (n % 2 ? r.str(1, "abc") : "") + left.split("").reverse().join("");
          return [i % 2 === 0 ? t.toUpperCase() : t];
        }
        return [r.str(n, "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ")];
      },
      edges: [
        ["AbBa"],
        ["abc"],
        ["A"],
        ["Aa"],
        ["abcba"],
        [""]
      ],
      cpp: `
string lower_text(string s) {
    // 辅助函数：把大写字母统一压成小写，方便比较
    string out = "";
    for (int i = 0; i < (int)s.size(); i++) {
        char c = s[i];
        if (c >= 'A' && c <= 'Z') c = (char)((int)c + 32);
        out = out + c;
    }
    return out;
}
bool is_palindrome_case(string& s) {
    // 先统一成小写，再用双指针从两端往中间比
    string t = lower_text(s);
    int i = 0, j = (int)t.size() - 1;
    while (i < j) {
        if (t[i] != t[j]) return false;
        i++;
        j--;
    }
    return true;
}
`,
      py: `
def is_palindrome_case(s):
    # 先统一小写，再和反转后的自己比较
    t = s.lower()
    return t == t[::-1]
`,
      idea: ["先把所有字母统一成小写，问题就变成普通的回文判断。", "统一后与反转串比较，相同就是回文。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "统一大小写后双指针"
    },
    {
      id: "sb-palindrome-remove-one",
      title: "删一个字符判回文",
      difficulty: "中等",
      fn: "can_be_palindrome",
      params: [["s", "string"]],
      ret: "bool",
      cases: 40,
      intro: "给定一个只含小写字母的字符串 `s`，判断**最多删除一个字符**之后能不能得到回文串。可以不删（本身已是回文也算可以）。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      notes: ["aba 本身就是回文，一个都不用删，返回 true。", "abca 删掉 b 后变成 aca，是回文，返回 true。", "abc 删掉任意一个字符都只剩两个不同的字符，无法成为回文，返回 false。"],
      gen: function (r, i) {
        const n = r.int(0, 199);
        if (i % 4 === 0) {
          // 造一个回文，再随便塞一个字符进去：删掉那个字符一定回文
          const half = r.int(0, Math.floor(n / 2));
          const left = r.str(half, "abc");
          const p = left + (n % 2 ? r.str(1, "abc") : "") + left.split("").reverse().join("");
          const pos = r.int(0, p.length);
          return [p.slice(0, pos) + r.str(1, "abc") + p.slice(pos)];
        }
        if (i % 4 === 1) {
          const half = r.int(0, Math.floor(n / 2));
          const left = r.str(half, "abc");
          return [left + (n % 2 ? r.str(1, "abc") : "") + left.split("").reverse().join("")];
        }
        return [r.str(n, "abc")];
      },
      edges: [
        ["aba"],
        ["abca"],
        ["abc"],
        ["a"],
        ["ab"],
        ["abccba"]
      ],
      cpp: `
bool can_be_palindrome(string& s) {
    // 双指针往中间走，第一次对不上时，试着跳过左边或跳过右边一个字符
    int i = 0, j = (int)s.size() - 1;
    while (i < j) {
        if (s[i] == s[j]) {
            i++;
            j--;
        } else {
            // 方案一：跳过 s[i]，检查剩下的 s[i+1..j] 是否是回文
            int l = i + 1, r = j;
            bool ok = true;
            while (l < r) {
                if (s[l] != s[r]) { ok = false; break; }
                l++;
                r--;
            }
            if (ok) return true;
            // 方案二：跳过 s[j]，检查剩下的 s[i..j-1] 是否是回文
            l = i;
            r = j - 1;
            while (l < r) {
                if (s[l] != s[r]) return false;
                l++;
                r--;
            }
            return true;
        }
    }
    return true;
}
`,
      py: `
def can_be_palindrome(s):
    # 双指针，第一次对不上时分别尝试去掉左边或右边那个字符
    i = 0
    j = len(s) - 1
    while i < j:
        if s[i] != s[j]:
            left = s[i + 1:j + 1]
            right = s[i:j]
            if left == left[::-1]:
                return True
            if right == right[::-1]:
                return True
            return False
        i += 1
        j -= 1
    return True
`,
      idea: ["先用双指针从两端往中间比，能对上就一直收缩。", "第一次对不上时，只可能是「删左边这个」或「删右边这个」两种选择，分别检查剩余部分是否回文即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "贪心双指针"
    },
    {
      id: "sb-count-palindromic-substrings",
      title: "回文子串计数",
      difficulty: "中等",
      fn: "count_palindromic_substrings",
      params: [["s", "string"]],
      ret: "int",
      cases: 40,
      intro: "给定一个只含小写字母的字符串 `s`，返回其中**回文子串**的个数。位置不同的子串即使内容相同也分别计数，单个字符本身也算回文子串。",
      constraints: ["0 <= s.length <= 60", "s 只含小写字母"],
      notes: ["abc 的回文子串只有 a、b、c 三个单字符，返回 3。", "aaa 的回文子串有 a、a、a、aa、aa、aaa，共 6 个。", "只有一个字符 a，回文子串就是它自己，返回 1。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const mode = i % 3;
        if (mode === 0) return [r.str(n, "a")];
        if (mode === 1) return [r.str(n, "ab")];
        return [r.str(n, "abc")];
      },
      edges: [
        ["abc"],
        ["aaa"],
        ["a"],
        ["abba"],
        [""],
        ["ab"]
      ],
      cpp: `
int count_palindromic_substrings(string& s) {
    // 枚举每个中心，向两边扩展：奇数长度中心是一个字符，偶数长度中心是两个字符之间
    int n = (int)s.size();
    int cnt = 0;
    for (int c = 0; c < n; c++) {
        int l = c, r = c;
        while (l >= 0 && r < n && s[l] == s[r]) {
            cnt++;
            l--;
            r++;
        }
        l = c;
        r = c + 1;
        while (l >= 0 && r < n && s[l] == s[r]) {
            cnt++;
            l--;
            r++;
        }
    }
    return cnt;
}
`,
      py: `
def count_palindromic_substrings(s):
    # 以每个位置（以及每两个位置之间）为中心向两边扩展
    n = len(s)
    cnt = 0
    for c in range(n):
        l = c
        r = c
        while l >= 0 and r < n and s[l] == s[r]:
            cnt += 1
            l -= 1
            r += 1
        l = c
        r = c + 1
        while l >= 0 and r < n and s[l] == s[r]:
            cnt += 1
            l -= 1
            r += 1
    return cnt
`,
      idea: ["回文串一定有一个中心：要么是一个字符，要么是两个字符之间的空隙。", "枚举所有中心，向两边同步扩展，每扩一步就多一个回文子串，累加起来即可。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "中心扩展"
    },
    {
      id: "sb-most-frequent-char",
      title: "出现最多的字符",
      difficulty: "简单",
      fn: "most_frequent_char",
      params: [["s", "string"]],
      ret: "string",
      cases: 48,
      intro: "给定一个**非空**的、只含小写字母的字符串 `s`，返回其中出现次数最多的字符。如果有多个字符并列最多，返回**字典序最小**的那个。",
      constraints: ["1 <= s.length <= 200", "s 只含小写字母"],
      notes: ["b 出现 3 次最多（a、c 各 2 次），返回 \"b\"。", "四个字母都只出现 1 次，按字典序取最小的 \"a\"。", "只有一个字符 z，答案就是 \"z\"。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 3 === 0) return [r.str(n, "ab")];
        if (i % 3 === 1) return [r.str(n, "abc")];
        return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["aabbbcc"],
        ["abcd"],
        ["z"],
        ["aaab"],
        ["bba"],
        ["xyzxyzx"]
      ],
      cpp: `
string most_frequent_char(string& s) {
    // 26 个计数格子，扫一遍累加
    vector<int> cnt(26, 0);
    for (int i = 0; i < (int)s.size(); i++) cnt[(int)s[i] - (int)'a']++;
    // 从 a 到 z 找最大的计数，并列时保留先遇到的（也就是字典序小的）
    int best = 0;
    for (int k = 1; k < 26; k++) if (cnt[k] > cnt[best]) best = k;
    string letters = "abcdefghijklmnopqrstuvwxyz";
    return letters.substr(best, 1);
}
`,
      py: `
def most_frequent_char(s):
    # 按 a 到 z 的顺序统计，只有严格更大才更新，并列时自然保留字典序小的
    best = "a"
    best_cnt = -1
    for ch in "abcdefghijklmnopqrstuvwxyz":
        c = s.count(ch)
        if c > best_cnt:
            best_cnt = c
            best = ch
    return best
`,
      idea: ["用一个长度为 26 的计数数组统计每个字母出现次数。", "按字母顺序扫描计数数组，只在计数严格变大时更新答案，这样并列时答案就是字典序最小的字母。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "计数数组"
    },
    {
      id: "sb-first-unique-index",
      title: "第一个不重复字符",
      difficulty: "简单",
      fn: "first_unique_index",
      params: [["s", "string"]],
      ret: "int",
      cases: 40,
      intro: "给定一个**非空**的、只含小写字母的字符串 `s`，返回其中**第一个只出现一次**的字符的下标（从 0 开始）。如果所有字符都重复出现，返回 `-1`。",
      constraints: ["1 <= s.length <= 200", "s 只含小写字母"],
      notes: ["l、o 都出现多次，v 只出现一次，所以下标是 2。", "a、b 都出现两次，没有只出现一次的字符，返回 -1。", "三个字符都只出现一次，第一个是 a，下标 0。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        if (i % 3 === 0) return [r.str(n, "ab")];
        if (i % 3 === 1) return [r.str(n, "abc")];
        return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["loveleetcode"],
        ["aabb"],
        ["abc"],
        ["z"],
        ["aab"],
        ["abac"]
      ],
      cpp: `
int first_unique_index(string& s) {
    // 第一遍统计每个字母出现次数
    vector<int> cnt(26, 0);
    for (int i = 0; i < (int)s.size(); i++) cnt[(int)s[i] - (int)'a']++;
    // 第二遍从头找第一个次数为 1 的字符
    for (int i = 0; i < (int)s.size(); i++) {
        if (cnt[(int)s[i] - (int)'a'] == 1) return i;
    }
    return -1;
}
`,
      py: `
def first_unique_index(s):
    # 先统计次数，再从左往右找第一个次数为 1 的位置
    cnt = [0] * 26
    for ch in s:
        cnt[ord(ch) - 97] += 1
    for i in range(len(s)):
        if cnt[ord(s[i]) - 97] == 1:
            return i
    return -1
`,
      idea: ["先扫一遍，把每个字母出现次数统计出来。", "再从左往右扫第二遍，第一个次数为 1 的位置就是答案；没有就返回 -1。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "两次扫描"
    },
    {
      id: "sb-anagram-check",
      title: "字母异位词判定",
      difficulty: "简单",
      fn: "is_anagram",
      params: [["a", "string"], ["b", "string"]],
      ret: "bool",
      cases: 40,
      intro: "给定两个只含小写字母的字符串 `a` 和 `b`，判断它们是不是**字母异位词**：两个字符串长度相同，且每种字母出现的次数也完全相同（字母顺序可以不同）。",
      constraints: ["0 <= a.length, b.length <= 200", "a、b 只含小写字母"],
      notes: ["listen 和 silent 的字母组成完全相同，返回 true。", "abc 和 abd 的第三个字母不同，返回 false。", "两个都是 a，字母组成相同，返回 true。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const a = r.str(n, "abc");
        if (i % 2 === 0) {
          const b = r.shuffle(a.split("")).join("");
          return [a, b];
        }
        const chars = a.split("");
        const pos = r.int(0, n - 1);
        chars[pos] = r.pick(["a", "b", "c", "d"]);
        return [a, chars.join("")];
      },
      edges: [
        ["listen", "silent"],
        ["abc", "abd"],
        ["a", "a"],
        ["a", "b"],
        ["ab", "a"],
        ["", ""],
        ["aab", "abb"]
      ],
      cpp: `
bool is_anagram(string& a, string& b) {
    // 长度不同一定不是；长度相同就比每个字母的计数差
    if (a.size() != b.size()) return false;
    vector<int> cnt(26, 0);
    for (int i = 0; i < (int)a.size(); i++) cnt[(int)a[i] - (int)'a']++;
    for (int i = 0; i < (int)b.size(); i++) cnt[(int)b[i] - (int)'a']--;
    for (int k = 0; k < 26; k++) if (cnt[k] != 0) return false;
    return true;
}
`,
      py: `
def is_anagram(a, b):
    # 长度不同直接排除；长度相同则排序后逐位比较
    if len(a) != len(b):
        return False
    return sorted(a) == sorted(b)
`,
      idea: ["先比较长度，长度不同直接否定。", "统计两个串里每个字母的出现次数做差，只要有一个字母计数不为 0 就不是异位词。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "计数比较"
    },
    {
      id: "sb-compress-runs",
      title: "连续重复字符压缩",
      difficulty: "简单",
      fn: "compress_runs",
      params: [["s", "string"]],
      ret: "string",
      cases: 40,
      intro: "给定一个只含小写字母的字符串 `s`，把每一段**连续相同字符**压缩：该段长度大于 1 时写成「字符 + 长度的十进制数字」，长度等于 1 时只写字符本身。返回压缩后的字符串。",
      constraints: ["1 <= s.length <= 200", "s 只含小写字母"],
      notes: ["a 2 个、b 3 个、c 2 个，压缩成 \"a2b3c2\"。", "三个字符都不一样，每段长度都是 1，压缩后还是 \"abc\"。", "aaa 压缩成 \"a3\"。"],
      gen: function (r, i) {
        const mode = i % 3;
        const groups = r.int(1, 60);
        let s = "";
        for (let g = 0; g < groups && s.length < 190; g++) {
          const ch = r.pick(["a", "b", "c", "d"]);
          let len;
          if (mode === 0) len = 1;
          else if (mode === 1) len = r.int(1, 3);
          else len = r.int(1, 20);
          if (s.length + len > 200) break;
          for (let k = 0; k < len; k++) s = s + ch;
        }
        if (s.length === 0) s = "a";
        return [s];
      },
      edges: [
        ["aabbbcc"],
        ["abc"],
        ["aaa"],
        ["a"],
        ["aaaaaaaaaa"],
        ["abbbbbbbbbb"]
      ],
      cpp: `
string compress_runs(string& s) {
    // 扫出每一段连续相同字符的长度：长度 1 只写字符，否则写「字符 + 长度」
    string out = "";
    int n = (int)s.size();
    int i = 0;
    while (i < n) {
        int j = i;
        while (j < n && s[j] == s[i]) j++;
        int len = j - i;
        out = out + s[i];
        if (len > 1) out = out + to_string(len);
        i = j;
    }
    return out;
}
`,
      py: `
def compress_runs(s):
    # 用两个下标框出一段连续相同字符，再决定要不要补上长度
    out = ""
    i = 0
    n = len(s)
    while i < n:
        j = i
        while j < n and s[j] == s[i]:
            j += 1
        run = j - i
        out = out + s[i]
        if run > 1:
            out = out + str(run)
        i = j
    return out
`,
      idea: ["用两个指针框出当前这一段连续相同字符。", "段长等于 1 只输出字符；大于 1 就在字符后面接上数字长度。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "双指针扫描"
    },
    {
      id: "sb-decompress-runs",
      title: "运行长度解压",
      difficulty: "中等",
      fn: "decompress_runs",
      params: [["s", "string"]],
      ret: "string",
      cases: 40,
      intro: "给定一个压缩后的字符串 `s`：它由若干组「一个小写字母 + 一个 1~9 的数字」组成，数字表示这个字母重复几次（例如 `a2b1c3` 表示 `aa` + `b` + `ccc`）。请把它解压还原成原始字符串。",
      constraints: ["2 <= s.length <= 120", "s 长度为偶数，且形如「字母 + 数字」重复", "数字字符是 1~9"],
      notes: ["a2b1c3 展开成 aa + b + ccc，得到 \"aabccc\"。", "z1 表示一个 z。", "a9 表示 9 个 a。"],
      gen: function (r, i) {
        const groups = r.int(1, 60);
        let s = "";
        for (let g = 0; g < groups; g++) {
          s = s + r.pick(["a", "b", "c", "d", "e"]) + String(r.int(1, 9));
        }
        return [s];
      },
      edges: [
        ["a2b1c3"],
        ["z1"],
        ["a9"],
        ["b3a2"],
        ["a1"],
        ["c2d2e2"]
      ],
      cpp: `
string decompress_runs(string& s) {
    // 每两个字符是一组：字母 + 一位数字（1~9）
    string out = "";
    int n = (int)s.size();
    int i = 0;
    while (i + 1 < n) {
        char c = s[i];
        int cnt = (int)s[i + 1] - (int)'0';
        for (int k = 0; k < cnt; k++) out = out + c;
        i = i + 2;
    }
    return out;
}
`,
      py: `
def decompress_runs(s):
    # 每两个字符取一组，字母重复后面的数字次
    out = ""
    i = 0
    while i + 1 < len(s):
        ch = s[i]
        cnt = int(s[i + 1])
        out = out + ch * cnt
        i += 2
    return out
`,
      idea: ["每隔两个字符读一组：第一个是字母，第二个是重复次数。", "把该字母重复相应次数接到结果末尾，继续下一组。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "成对解析"
    },
    {
      id: "sb-max-run-length",
      title: "最长同字符连续段",
      difficulty: "简单",
      fn: "max_run_length",
      params: [["s", "string"]],
      ret: "int",
      cases: 40,
      intro: "给定一个**非空**的、只含小写字母的字符串 `s`，返回其中最长的、由**同一个字符连续组成**的那一段的长度。",
      constraints: ["1 <= s.length <= 200", "s 只含小写字母"],
      notes: ["最长的一段是 bbb，长度 3。", "只有一个字符，最长连续段长度是 1。", "abc 里每段都只有 1 个字符，返回 1。"],
      gen: function (r, i) {
        const groups = r.int(1, 30);
        let s = "";
        for (let g = 0; g < groups && s.length < 195; g++) {
          const ch = r.pick(["a", "b", "c"]);
          const len = r.int(1, 8);
          if (s.length + len > 200) break;
          for (let k = 0; k < len; k++) s = s + ch;
        }
        if (s.length === 0) s = "a";
        return [s];
      },
      edges: [
        ["aaabbc"],
        ["a"],
        ["abc"],
        ["abbbb"],
        ["aabbaa"],
        ["zzzzzzzz"]
      ],
      cpp: `
int max_run_length(string& s) {
    // 扫一遍，维护当前段的长度，遇到不同字符就把当前段重置为 1
    int best = 1;
    int cur = 1;
    for (int i = 1; i < (int)s.size(); i++) {
        if (s[i] == s[i - 1]) cur++;
        else cur = 1;
        if (cur > best) best = cur;
    }
    return best;
}
`,
      py: `
def max_run_length(s):
    # 逐个字符比较，和上一个相同就累加当前段长，否则重置
    best = 1
    cur = 1
    for i in range(1, len(s)):
        if s[i] == s[i - 1]:
            cur += 1
        else:
            cur = 1
        if cur > best:
            best = cur
    return best
`,
      idea: ["从左往右扫，记录当前这一段连续相同字符的长度。", "一旦字符发生变化，当前段长重置为 1；全程取最大值。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "sb-contains-substring",
      title: "子串包含判断",
      difficulty: "简单",
      fn: "contains_substring",
      params: [["s", "string"], ["t", "string"]],
      ret: "bool",
      cases: 40,
      intro: "给定字符串 `s` 和非空字符串 `t`，判断 `t` 是不是 `s` 的**连续子串**。是就返回 `true`，否则返回 `false`。",
      constraints: ["1 <= s.length <= 200", "1 <= t.length <= 200", "s、t 只含小写字母"],
      notes: ["ell 是 hello 从下标 1 开始的连续子串，返回 true。", "d 不在 abc 里，返回 false。", "整体相同也算子串，返回 true。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const s = r.str(n, "abc");
        if (i % 3 === 0) {
          const m = r.int(1, Math.min(5, n));
          const start = r.int(0, n - m);
          return [s, s.slice(start, start + m)];
        }
        if (i % 3 === 1) return [s, r.str(r.int(1, 6), "xyz")];
        return [s, r.str(r.int(1, 6), "abc")];
      },
      edges: [
        ["hello", "ell"],
        ["abc", "d"],
        ["abc", "abc"],
        ["abc", "abcd"],
        ["aaaa", "aa"],
        ["abc", "c"]
      ],
      cpp: `
bool contains_substring(string& s, string& t) {
    // 枚举主串的每个起点，逐字符比较；能完整对上就是子串
    int n = (int)s.size(), m = (int)t.size();
    for (int i = 0; i + m <= n; i++) {
        int j = 0;
        while (j < m && s[i + j] == t[j]) j++;
        if (j == m) return true;
    }
    return false;
}
`,
      py: `
def contains_substring(s, t):
    # Python 的 in 直接判断子串
    return t in s
`,
      idea: ["把 `t` 的开头和 `s` 的每个位置对齐试一遍。", "只要有一个对齐位置能逐字符全部匹配上，`t` 就是 `s` 的子串。"],
      time: "O(n * m)",
      space: "O(1)",
      methodName: "逐位匹配"
    },
    {
      id: "sb-count-substring",
      title: "子串出现次数",
      difficulty: "简单",
      fn: "count_substring",
      params: [["s", "string"], ["t", "string"]],
      ret: "int",
      cases: 40,
      intro: "给定字符串 `s` 和非空字符串 `t`，返回 `t` 在 `s` 中作为**连续子串**出现的次数。允许**重叠**计数（例如 `aaaa` 里 `aa` 出现 3 次）。",
      constraints: ["1 <= s.length <= 200", "1 <= t.length <= 200", "s、t 只含小写字母"],
      notes: ["aaaa 中 aa 在下标 0、1、2 各出现一次（允许重叠），共 3 次。", "d 不在 abc 里，出现 0 次。", "abababa 里 aba 在下标 0、2、4 各出现一次，共 3 次。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 4;
        if (mode === 0) {
          const s = r.str(n, "ab");
          const tlen = r.int(1, 4);
          const start = r.int(0, Math.max(0, n - tlen));
          return [s, s.slice(start, start + tlen)];
        }
        if (mode === 1) return [r.str(n, "ab"), r.str(r.int(1, 3), "ab")];
        if (mode === 2) return [r.str(n, "abc"), r.pick(["a", "aa", "ab", "aba"])];
        return [r.str(n, "abc"), r.str(r.int(1, 4), "abc")];
      },
      edges: [
        ["aaaa", "aa"],
        ["abc", "d"],
        ["abababa", "aba"],
        ["abc", "abc"],
        ["aab", "a"],
        ["aaaaa", "aaa"]
      ],
      cpp: `
int count_substring(string& s, string& t) {
    // 枚举每个起点，逐字符匹配；匹配成功后起点仍然只往后挪一位（允许重叠）
    int n = (int)s.size(), m = (int)t.size();
    int cnt = 0;
    for (int i = 0; i + m <= n; i++) {
        int j = 0;
        while (j < m && s[i + j] == t[j]) j++;
        if (j == m) cnt++;
    }
    return cnt;
}
`,
      py: `
def count_substring(s, t):
    # 枚举每个起点，逐字符匹配，匹配成功就计数
    n = len(s)
    m = len(t)
    cnt = 0
    for i in range(n - m + 1):
        j = 0
        while j < m and s[i + j] == t[j]:
            j += 1
        if j == m:
            cnt += 1
    return cnt
`,
      idea: ["把 `t` 依次对齐到 `s` 的每个起点上。", "每次对齐都做一次逐字符比较，匹配成功就计数；因为起点只挪一位，重叠出现也能数到。"],
      time: "O(n * m)",
      space: "O(1)",
      methodName: "逐位匹配"
    },
    {
      id: "sb-is-subsequence",
      title: "字符串子序列判定",
      difficulty: "简单",
      fn: "is_subsequence",
      params: [["s", "string"], ["t", "string"]],
      ret: "bool",
      cases: 40,
      intro: "给定两个字符串 `s` 和 `t`，判断 `t` 是不是 `s` 的**子序列**：`t` 的字符能按原顺序在 `s` 中找到，但不必连续。空串是任何字符串的子序列。",
      constraints: ["0 <= s.length <= 200", "0 <= t.length <= 200", "s、t 只含小写字母"],
      notes: ["ac 的 a、c 在 abc 里按顺序出现，是子序列，返回 true。", "d 不在 abc 里，不是子序列，返回 false。", "a 就是 a 本身，是子序列，返回 true。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const s = r.str(n, "abc");
        if (i % 3 === 0) {
          let k = 0;
          let t = "";
          const take = r.int(0, Math.min(n, 10));
          for (let q = 0; q < take; q++) {
            if (k >= n) break;
            k = r.int(k, n - 1);
            t = t + s[k];
            k = k + 1;
          }
          return [s, t];
        }
        if (i % 3 === 1) return [s, r.str(r.int(0, 5), "xyz")];
        return [s, r.str(r.int(0, 6), "abc")];
      },
      edges: [
        ["abc", "ac"],
        ["abc", "ad"],
        ["a", "a"],
        ["abc", ""],
        ["abc", "cba"],
        ["abc", "ab"]
      ],
      cpp: `
bool is_subsequence(string& s, string& t) {
    // 两个指针：i 扫 s，j 扫 t；s 里遇到和 t[j] 相同的字符就让 j 前进
    int i = 0, j = 0;
    int n = (int)s.size(), m = (int)t.size();
    while (i < n && j < m) {
        if (s[i] == t[j]) j++;
        i++;
    }
    return j == m;
}
`,
      py: `
def is_subsequence(s, t):
    # 按顺序在 s 里找 t 的每个字符
    j = 0
    for i in range(len(s)):
        if j < len(t) and s[i] == t[j]:
            j += 1
    return j == len(t)
`,
      idea: ["用指针 `j` 指向 `t` 中下一个要匹配的字符。", "扫 `s` 时只要遇到和 `t[j]` 相同的字符，就让 `j` 前进；扫完后 `j` 走到 `t` 末尾说明是子序列。"],
      time: "O(n + m)",
      space: "O(1)",
      methodName: "双指针"
    },
    {
      id: "sb-compare-texts",
      title: "字典序比较",
      difficulty: "简单",
      fn: "compare_texts",
      params: [["a", "string"], ["b", "string"]],
      ret: "int",
      cases: 40,
      intro: "给定两个字符串 `a` 和 `b`，按**字典序**比较：`a < b` 返回 `-1`，`a == b` 返回 `0`，`a > b` 返回 `1`。比较规则是逐位比字符，先结束的那个字符串更小。",
      constraints: ["0 <= a.length, b.length <= 200", "a、b 只含小写字母"],
      notes: ["前两位相同，第三位 d 比 c 大，所以 abc 更小，返回 -1。", "两个字符串完全一样，返回 0。", "ab 是 abc 的前缀，更短的更小，所以 abc 更大，返回 1。"],
      gen: function (r, i) {
        const a = r.str(r.int(0, 100), "abc");
        if (i % 4 === 0) return [a, a];
        if (i % 4 === 1) return [a, a + r.str(r.int(1, 5), "abc")];
        if (i % 4 === 2) {
          let b = a.length ? a.slice(0, a.length - 1) : "";
          if (!b.length) b = r.str(r.int(1, 3), "abc");
          return [b, a];
        }
        return [a, r.str(r.int(0, 10), "abc")];
      },
      edges: [
        ["abc", "abd"],
        ["abc", "abc"],
        ["abc", "ab"],
        ["a", "b"],
        ["", "a"],
        ["", ""],
        ["z", "zz"]
      ],
      cpp: `
int compare_texts(string& a, string& b) {
    // 逐位比较，遇到不同的字符就能立刻定大小
    int n = (int)a.size(), m = (int)b.size();
    int k = 0;
    while (k < n && k < m) {
        if (a[k] < b[k]) return -1;
        if (a[k] > b[k]) return 1;
        k++;
    }
    // 公共前缀一样长时，短的更小
    if (n < m) return -1;
    if (n > m) return 1;
    return 0;
}
`,
      py: `
def compare_texts(a, b):
    # Python 的字符串比较本身就是字典序
    if a < b:
        return -1
    if a > b:
        return 1
    return 0
`,
      idea: ["逐位比较字符，遇到第一个不同的字符时，字符小的字符串就更小。", "如果前面全都相同，那么短的那个字符串更小；完全相同返回 0。"],
      time: "O(min(n, m))",
      space: "O(1)",
      methodName: "逐位比较"
    },
    {
      id: "sb-hamming-distance",
      title: "汉明距离",
      difficulty: "简单",
      fn: "hamming_distance",
      params: [["a", "string"], ["b", "string"]],
      ret: "int",
      cases: 40,
      intro: "给定两个**长度相同**的、只含小写字母的字符串 `a` 和 `b`，返回它们的**汉明距离**：两个字符串在相同位置上字符不同的次数。",
      constraints: ["1 <= a.length = b.length <= 200", "a、b 只含小写字母"],
      notes: ["只有第 3 个字符 c、d 不同，距离是 1。", "完全一样，距离是 0。", "三个位置全都不同，距离是 3。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const a = r.str(n, "abcde");
        if (i % 3 === 0) {
          const chars = a.split("");
          const changes = r.int(0, Math.min(n, 3));
          for (let q = 0; q < changes; q++) {
            const pos = r.int(0, n - 1);
            chars[pos] = r.pick(["a", "b", "c", "d", "e"]);
          }
          return [a, chars.join("")];
        }
        return [a, r.str(n, "abcde")];
      },
      edges: [
        ["abc", "abd"],
        ["abc", "abc"],
        ["aaa", "bbb"],
        ["a", "b"],
        ["abcd", "badc"],
        ["abcde", "bcdef"]
      ],
      cpp: `
int hamming_distance(string& a, string& b) {
    // 两个串等长，逐位比较，不同的位置计数加一
    int cnt = 0;
    for (int i = 0; i < (int)a.size(); i++) if (a[i] != b[i]) cnt++;
    return cnt;
}
`,
      py: `
def hamming_distance(a, b):
    # 逐位比较两个等长字符串
    cnt = 0
    for i in range(len(a)):
        if a[i] != b[i]:
            cnt += 1
    return cnt
`,
      idea: ["两个字符串长度相同，按下标一一对应。", "逐位比较，字符不同就让计数加一，扫完即答案。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "逐位比较"
    },
    {
      id: "sb-replace-all",
      title: "子串全部替换",
      difficulty: "中等",
      fn: "replace_all_occurrences",
      params: [["s", "string"], ["t", "string"], ["p", "string"]],
      ret: "string",
      cases: 40,
      intro: "给定字符串 `s`、非空字符串 `t` 和替换串 `p`，把 `s` 中**所有不重叠出现的 `t`** 依次替换成 `p`，返回替换后的字符串。`p` 可以为空串（相当于删除）。",
      constraints: ["0 <= s.length <= 200", "1 <= t.length <= 200", "0 <= p.length <= 200", "三个字符串都只含小写字母"],
      notes: ["两个 l 都替换成 L，得到 \"heLLo\"。", "aa 按从左到右不重叠匹配：先替换下标 0 的 aa 得到 b，剩下的 a 保持原样，所以是 \"ba\"。", "两处 a 都替换成 X，得到 \"X.b.X\"。"],
      gen: function (r, i) {
        if (i % 4 === 0) {
          // 在 s 里插入若干次 t，保证替换一定发生
          const t = r.str(r.int(1, 3), "ab");
          const p = r.str(r.int(0, 4), "xyz");
          let s = "";
          const parts = r.int(1, 6);
          for (let q = 0; q < parts; q++) {
            s = s + r.str(r.int(0, 10), "ab");
            if (s.length + t.length > 190) break;
            s = s + t;
          }
          return [s, t, p];
        }
        const s = r.str(r.int(0, 200), "abc");
        const t = r.str(r.int(1, 4), "abc");
        const p = r.str(r.int(0, 5), "xyz");
        return [s, t, p];
      },
      edges: [
        ["hello", "l", "L"],
        ["aaa", "aa", "b"],
        ["a.b.a", "a", "X"],
        ["abc", "d", "x"],
        ["xyxy", "xy", ""],
        ["abc", "abc", "Q"]
      ],
      cpp: `
string replace_all_occurrences(string& s, string& t, string& p) {
    // 从左扫到右：匹配到 t 就把 p 接上并跳过 t 的长度，否则原样接一个字符
    int n = (int)s.size(), m = (int)t.size();
    string out = "";
    int i = 0;
    while (i < n) {
        if (i + m <= n && s.substr(i, m) == t) {
            out = out + p;
            i = i + m;
        } else {
            out = out + s[i];
            i++;
        }
    }
    return out;
}
`,
      py: `
def replace_all_occurrences(s, t, p):
    # str.replace 的语义正是从左到右、不重叠地替换
    return s.replace(t, p)
`,
      idea: ["用一个下标从左往右扫 `s`。", "当前位置能以 `t` 开头就接上 `p` 并跳过整段 `t`，否则原样接一个字符继续往后走。"],
      time: "O(n * m)",
      space: "O(n)",
      methodName: "一次扫描"
    },
    {
      id: "sb-replace-char",
      title: "单字符替换",
      difficulty: "简单",
      fn: "replace_char_all",
      params: [["s", "string"], ["old", "string"], ["nw", "string"]],
      ret: "string",
      cases: 40,
      intro: "给定字符串 `s`、单个字符 `old` 和单个字符 `nw`，把 `s` 中**所有等于 `old` 的字符**都换成 `nw`，返回新字符串。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母", "old、nw 都是恰好 1 个小写字母"],
      notes: ["banana 里三个 a 都换成 o，得到 \"bonono\"。", "abc 里没有 z，原样返回。", "三个 a 都换成 b，得到 \"bbb\"。"],
      gen: function (r, i) {
        const s = r.str(r.int(0, 200), "abcd");
        const old = r.pick(["a", "b", "c", "d", "z"]);
        const nw = r.pick(["x", "y", "z", "a", "q"]);
        return [s, old, nw];
      },
      edges: [
        ["banana", "a", "o"],
        ["abc", "z", "y"],
        ["aaa", "a", "b"],
        ["xy", "x", "y"],
        ["ab", "a", "a"],
        ["", "a", "b"]
      ],
      cpp: `
string replace_char_all(string& s, string& old, string& nw) {
    // 逐字符扫，等于 old 的字符换成 nw
    string out = "";
    for (int i = 0; i < (int)s.size(); i++) {
        if (s[i] == old[0]) out = out + nw[0];
        else out = out + s[i];
    }
    return out;
}
`,
      py: `
def replace_char_all(s, old, nw):
    # 逐字符判断，等于 old 就接新的字符
    out = ""
    for ch in s:
        if ch == old:
            out = out + nw
        else:
            out = out + ch
    return out
`,
      idea: ["因为只替换单个字符，扫一遍逐位判断即可。", "等于 `old` 的字符换成 `nw`，其余字符原样保留。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "一次遍历"
    },
    {
      id: "sb-left-rotate",
      title: "字符串左轮转",
      difficulty: "简单",
      fn: "rotate_left",
      params: [["s", "string"], ["k", "int"]],
      ret: "string",
      cases: 40,
      intro: "给定一个只含小写字母的字符串 `s` 和非负整数 `k`，把字符串**向左轮转** `k` 位：把前 `k` 个字符按顺序搬到末尾。`k` 可能等于字符串长度。",
      constraints: ["0 <= s.length <= 200", "0 <= k <= s.length", "s 只含小写字母"],
      notes: ["abcde 左移 2 位：前两个字符 ab 搬到末尾，得到 \"cdeab\"。", "左移 0 位等于没动，还是 \"abc\"。", "左移 3 位正好转一圈回到原样，还是 \"abc\"。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const s = r.str(n, "abcde");
        return [s, r.int(0, n)];
      },
      edges: [
        ["abcde", 2],
        ["abc", 0],
        ["abc", 3],
        ["a", 1],
        ["abcdef", 1],
        ["", 0]
      ],
      cpp: `
string rotate_left(string& s, int k) {
    // 左移 k 位 = 先输出第 k 位到末尾，再输出开头 k 个字符
    int n = (int)s.size();
    string out = "";
    if (n == 0) return out;
    k = k % n;
    for (int i = k; i < n; i++) out = out + s[i];
    for (int i = 0; i < k; i++) out = out + s[i];
    return out;
}
`,
      py: `
def rotate_left(s, k):
    # 切片：第 k 位到末尾 + 开头 k 个字符
    n = len(s)
    if n == 0:
        return ""
    k = k % n
    return s[k:] + s[:k]
`,
      idea: ["左移 `k` 位后，原来的第 `k` 个字符变成了新的开头。", "先把后半段 `s[k:]` 拼上，再接前半段 `s[:k]`。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "拼接两段"
    },
    {
      id: "sb-caesar-cipher",
      title: "凯撒密码加密",
      difficulty: "简单",
      fn: "caesar_encrypt",
      params: [["s", "string"], ["k", "int"]],
      ret: "string",
      cases: 40,
      intro: "给定一个只含小写字母的字符串 `s` 和整数 `k`（1 <= k <= 25），把每个字母**向后移动 k 位**：超过 `z` 就绕回 `a`。返回加密后的字符串。",
      constraints: ["0 <= s.length <= 200", "1 <= k <= 25", "s 只含小写字母"],
      notes: ["每个字母往后挪 1 位：a 变 b、b 变 c、c 变 d，得到 \"bcd\"。", "xyz 往后挪 3 位，越过 z 就绕回开头，得到 \"abc\"。", "往后挪 25 位等于往前挪 1 位，abc 变成 \"zab\"。"],
      gen: function (r, i) {
        return [r.str(r.int(0, 200), "abcdefghijklmnopqrstuvwxyz"), r.int(1, 25)];
      },
      edges: [
        ["abc", 1],
        ["xyz", 3],
        ["abc", 25],
        ["z", 1],
        ["hello", 3],
        ["", 7]
      ],
      cpp: `
string caesar_encrypt(string& s, int k) {
    // 把字母映射到 0~25，加上 k 再对 26 取模，然后转回字符
    string out = "";
    for (int i = 0; i < (int)s.size(); i++) {
        int idx = (int)s[i] - (int)'a';
        idx = (idx + k) % 26;
        out = out + (char)(97 + idx);
    }
    return out;
}
`,
      py: `
def caesar_encrypt(s, k):
    # ord 拿到编码，减 97 落到 0~25，移位后对 26 取模再 chr 回来
    out = ""
    for ch in s:
        idx = (ord(ch) - 97 + k) % 26
        out = out + chr(97 + idx)
    return out
`,
      idea: ["把每个字母看成 0~25 的整数（a 是 0，z 是 25）。", "加上 k 后对 26 取模，就实现了「超过 z 绕回 a」，再转回字符。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "取模移位"
    },
    {
      id: "sb-merge-alternately",
      title: "交替合并字符串",
      difficulty: "简单",
      fn: "merge_alternately",
      params: [["a", "string"], ["b", "string"]],
      ret: "string",
      cases: 40,
      intro: "给定两个只含小写字母的字符串 `a` 和 `b`，从 `a` 的第一个字符开始，**交替**取 `a`、`b` 的字符拼成一个新字符串；如果某一边先用完，就把另一边剩下的字符直接接在末尾。",
      constraints: ["0 <= a.length, b.length <= 100", "a、b 只含小写字母"],
      notes: ["a 和 x、b 和 y、c 和 z 交替排列，得到 \"axbycz\"。", "a 先和 p、b 和 q，剩下 r、s 直接接在后面，得到 \"apbqrs\"。", "两个长度都是 1，交替拼成 \"ab\"。"],
      gen: function (r, i) {
        let n = r.int(0, 100);
        const m = r.int(0, 100);
        if (n + m === 0) n = 1;
        return [r.str(n, "abc"), r.str(m, "xyz")];
      },
      edges: [
        ["abc", "xyz"],
        ["ab", "pqrs"],
        ["a", "b"],
        ["abc", ""],
        ["", "xy"],
        ["", ""]
      ],
      cpp: `
string merge_alternately(string& a, string& b) {
    // 按下标交替取字符；某一串用完另一个条件自然就漏掉了
    string out = "";
    int n = (int)a.size(), m = (int)b.size();
    int k = 0;
    while (k < n || k < m) {
        if (k < n) out = out + a[k];
        if (k < m) out = out + b[k];
        k++;
    }
    return out;
}
`,
      py: `
def merge_alternately(a, b):
    # 同一个下标 i 交替取 a[i]、b[i]，取不到的跳过
    out = ""
    i = 0
    while i < len(a) or i < len(b):
        if i < len(a):
            out = out + a[i]
        if i < len(b):
            out = out + b[i]
        i += 1
    return out
`,
      idea: ["用一个下标 `i` 同时指向两个字符串。", "每轮先取 `a[i]` 再取 `b[i]`，某个字符串越界就跳过；直到两个都取完。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "同步下标"
    }
  ]
};
