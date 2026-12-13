/* 喵站 · 题库 spec · 字符串变换（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件围绕「按规则改写字符串」：
 * 替换字符、删除字符、单词反转与重排、大小写规则、字母移位、去重、按规则排序、格式化。
 * 每题的任务与输入输出形状都不同，和 str-basic.js 的题目也不重复。
 */
const TOPIC = "字符串";

module.exports = {
  topic: TOPIC,
  problems: [
    /* ---------------- 1. 数字替换为字母 ---------------- */
    {
      id: "st2-digits-to-letters",
      title: "数字替换为字母",
      difficulty: "简单",
      fn: "digits_to_letters",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母和数字的字符串 `s`，把其中每个**数字字符** `d` 替换成字母表中第 `d+1` 个字母：`0` 换成 `a`、`1` 换成 `b`、……、`9` 换成 `j`。字母字符保持不变，返回替换后的字符串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母和数字 0~9"],
      notes: ["1 换成 b、2 换成 c，两个字母 a、b 保持不变，得到 \"abbc\"。", "9 换成字母表第 10 个字母 j。", "没有数字时原样返回。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.str(n, "abcxyz0123456789")];
        if (i % 3 === 1) return [r.str(n, "0123456789")];
        return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["a1b2"],
        ["9"],
        ["abc"],
        [""],
        ["0z"]
      ],
      cpp: `string digits_to_letters(string& s) {
    // 数字字符的编号减去 '0' 的编号就是偏移量，加上 97 得到对应字母
    string out = "";
    for (char c : s) {
        if (c >= '0' && c <= '9') out.push_back((char)(97 + (int)c - (int)'0'));
        else out.push_back(c);
    }
    return out;
}`,
      py: `def digits_to_letters(s):
    # 数字 d 换成 chr(ord('a') + d)，其余字符原样保留
    out = []
    for c in s:
        if '0' <= c <= '9':
            out.append(chr(ord('a') + int(c)))
        else:
            out.append(c)
    return "".join(out)`,
      idea: ["扫描字符串，遇到数字字符就把它换算成 `'a' + d`。", "遇到字母字符直接追加到答案里，顺序不变。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逐字符替换"
    },

    /* ---------------- 2. 元音替换为星号 ---------------- */
    {
      id: "st2-mask-vowels",
      title: "元音替换为星号",
      difficulty: "简单",
      fn: "mask_vowels",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，把其中所有**元音字母**（`a`、`e`、`i`、`o`、`u`）都替换成星号 `*`，辅音字母保持不变，返回替换后的字符串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["hello 里的 e、o 是元音，替换成 * 得到 \"h*ll*\"。", "五个元音全都被替换掉。", "没有元音时原样返回。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.str(n, "aeiouxyz")];
        if (i % 3 === 1) return [r.str(n, "aeiou")];
        return [r.str(n, "bcdfgxyz")];
      },
      edges: [
        ["hello"],
        ["aeiou"],
        ["xyz"],
        [""],
        ["banana"]
      ],
      cpp: `string mask_vowels(string& s) {
    // 逐个字符判断是不是元音，是就写入 '*'，否则原样写入
    string out = "";
    for (char c : s) {
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') out.push_back('*');
        else out.push_back(c);
    }
    return out;
}`,
      py: `def mask_vowels(s):
    # 用 in 判断元音，命中就写 '*'，否则写原字符
    out = []
    for c in s:
        if c in "aeiou":
            out.append("*")
        else:
            out.append(c)
    return "".join(out)`,
      idea: ["准备一个「元音集合」。", "逐个字符检查：在集合里替换成 `*`，否则保留原字符。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逐字符替换"
    },

    /* ---------------- 3. 删除所有元音字母 ---------------- */
    {
      id: "st2-remove-vowels",
      title: "删除所有元音字母",
      difficulty: "简单",
      fn: "remove_vowels",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，返回把所有**元音字母**（`a`、`e`、`i`、`o`、`u`）删掉之后剩下的字符串，辅音字母的相对顺序保持不变。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["leetcode 删掉 e、e、o、e 之后剩下 \"ltcd\"。", "全是元音时全部删掉，结果是空串。", "没有元音时原样返回。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.str(n, "aeioubcdfg")];
        if (i % 3 === 1) return [r.str(n, "aeiou")];
        return [r.str(n, "bcdfghjklm")];
      },
      edges: [
        ["leetcode"],
        ["aeiou"],
        ["xyz"],
        [""],
        ["banana"]
      ],
      cpp: `string remove_vowels(string& s) {
    // 不是元音的字符才追加到答案里
    string out = "";
    for (char c : s) {
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') continue;
        out.push_back(c);
    }
    return out;
}`,
      py: `def remove_vowels(s):
    # 只保留不在元音集合里的字符
    out = []
    for c in s:
        if c not in "aeiou":
            out.append(c)
    return "".join(out)`,
      idea: ["扫描字符串，元音字母直接跳过。", "其余字符按原顺序追加，得到删除元音后的结果。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逐字符过滤"
    },

    /* ---------------- 4. 相邻单词两两交换 ---------------- */
    {
      id: "st2-swap-adjacent-words",
      title: "相邻单词两两交换",
      difficulty: "简单",
      fn: "swap_adjacent_words",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个由小写单词组成的句子 `s`，单词之间用**一个空格**分隔（也可能是空串）。请把第 1、2 个单词互换，第 3、4 个单词互换，依此类推。如果单词总数是奇数，最后一个单词保持原位。返回交换后的句子。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母和单个空格", "s 为空串或者首尾没有多余空格"],
      notes: ["四个单词两两交换：第一个和第二个换，第三个和第四个换，得到 \"two one four three\"。", "三个单词时前两个交换，最后一个不动。", "没有任何单词时结果还是空串。"],
      gen: function (r, i) {
        const k = r.int(0, 10);
        const words = [];
        for (let t = 0; t < k; t++) words.push(r.str(r.int(1, 8), "abcdefg"));
        return [words.join(" ")];
      },
      edges: [
        ["one two three four"],
        ["a b c"],
        [""],
        ["hello"],
        ["x y"]
      ],
      cpp: `string swap_adjacent_words(string& s) {
    if (s.empty()) return "";
    // 按空格切出单词
    vector<string> words;
    string cur = "";
    for (char c : s) {
        if (c == ' ') { words.push_back(cur); cur = ""; }
        else cur.push_back(c);
    }
    words.push_back(cur);
    // 下标 0/1、2/3 成对交换
    for (int i = 0; i + 1 < (int)words.size(); i += 2) {
        string t = words[i];
        words[i] = words[i + 1];
        words[i + 1] = t;
    }
    string out = "";
    for (int i = 0; i < (int)words.size(); i++) {
        if (i) out.push_back(' ');
        out = out + words[i];
    }
    return out;
}`,
      py: `def swap_adjacent_words(s):
    if not s:
        return ""
    # 按空格切词
    words = s.split(" ")
    # 每两个相邻单词互换
    for i in range(0, len(words) - 1, 2):
        words[i], words[i + 1] = words[i + 1], words[i]
    return " ".join(words)`,
      idea: ["先把句子按空格切分成单词数组。", "从下标 0 开始，每次把两个相邻单词互换，然后前进两步。", "最后再用一个空格把单词拼回句子；单词数为奇数时最后一组只有一个词，自然不动。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "切词后成对交换"
    },

    /* ---------------- 5. 只反转偶数长度的单词 ---------------- */
    {
      id: "st2-reverse-even-words",
      title: "只反转偶数长度的单词",
      difficulty: "中等",
      fn: "reverse_even_words",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个由小写单词组成的句子 `s`，单词之间用**一个空格**分隔（也可能是空串）。请把其中**长度为偶数**的单词内部反转，长度为奇数的单词保持原样，返回处理后的句子，单词顺序和空格位置不变。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母和单个空格", "s 为空串或者首尾没有多余空格"],
      notes: ["ab 长度 2 反转成 ba；cde 长度 3 不变；fghi 长度 4 反转成 ihgf，得到 \"ba cde ihgf\"。", "a 长度 1 不动，bc 长度 2 反转成 cb。", "没有任何单词时结果还是空串。"],
      gen: function (r, i) {
        const k = r.int(0, 10);
        const words = [];
        for (let t = 0; t < k; t++) words.push(r.str(r.int(1, 7), "abcdef"));
        return [words.join(" ")];
      },
      edges: [
        ["ab cde fghi"],
        ["a bc"],
        [""],
        ["abc"],
        ["ab"]
      ],
      cpp: `string reverse_even_words(string& s) {
    // 逐个单词处理：偶数长度内部反转，奇数长度原样保留
    string out = "";
    int i = 0, n = (int)s.size();
    while (i < n) {
        int j = i;
        while (j < n && s[j] != ' ') j++;
        string w = s.substr(i, j - i);
        if ((int)w.size() % 2 == 0) {
            for (int k = (int)w.size() - 1; k >= 0; k--) out.push_back(w[k]);
        } else {
            out = out + w;
        }
        if (j < n) out.push_back(' ');
        i = j + 1;
    }
    return out;
}`,
      py: `def reverse_even_words(s):
    if not s:
        return ""
    # 逐个单词检查长度，偶数长度用切片反转
    out = []
    for w in s.split(" "):
        if len(w) % 2 == 0:
            out.append(w[::-1])
        else:
            out.append(w)
    return " ".join(out)`,
      idea: ["先按空格切分句子。", "对每个单词判断长度奇偶：偶数就把字符倒过来拼，奇数直接拼原词。", "最后按原顺序用空格拼回句子。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "切词后按长度反转"
    },

    /* ---------------- 6. 按位置交替大小写 ---------------- */
    {
      id: "st2-alternate-case",
      title: "按位置交替大小写",
      difficulty: "简单",
      fn: "alternate_case",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含字母的字符串 `s`，按下标重新调整大小写：下标从 `0` 开始，**下标为偶数**的字符转成大写，**下标为奇数**的字符转成小写。返回调整后的字符串。",
      constraints: ["0 <= s.length <= 100", "s 只含英文字母"],
      notes: ["h 大写、e 小写、l 大写、l 小写、o 大写，得到 \"HeLlO\"。", "原来就是大写大写大大小写，交替规则下刚好不变。", "空串没有字符，结果还是空串。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
        if (i % 3 === 1) return [r.str(n, "ABCDEFGHIJKLMNOPQRSTUVWXYZ")];
        return [r.str(n, "aAbBcCdDeE")];
      },
      edges: [
        ["hello"],
        ["AbCd"],
        [""],
        ["a"],
        ["xyz"]
      ],
      cpp: `string alternate_case(string& s) {
    // 偶数下标转大写，奇数下标转小写（字母编号加减 32 就是大小写切换）
    string out = s;
    for (int i = 0; i < (int)out.size(); i++) {
        if (i % 2 == 0) {
            if (out[i] >= 'a' && out[i] <= 'z') out[i] = (char)((int)out[i] - 32);
        } else {
            if (out[i] >= 'A' && out[i] <= 'Z') out[i] = (char)((int)out[i] + 32);
        }
    }
    return out;
}`,
      py: `def alternate_case(s):
    # 偶数下标转大写，奇数下标转小写
    out = []
    for i, c in enumerate(s):
        if i % 2 == 0:
            out.append(c.upper())
        else:
            out.append(c.lower())
    return "".join(out)`,
      idea: ["按下标遍历字符串。", "偶数下标统一转大写，奇数下标统一转小写，再按顺序拼起来。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "按位置定大小写"
    },

    /* ---------------- 7. 元音字母转大写 ---------------- */
    {
      id: "st2-uppercase-vowels",
      title: "元音字母转大写",
      difficulty: "简单",
      fn: "uppercase_vowels",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，把所有**元音字母**（`a`、`e`、`i`、`o`、`u`）改成大写，辅音字母保持不变，返回处理后的字符串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["hello 里的 e、o 转成大写，得到 \"hEllO\"。", "五个元音全部转成大写。", "没有元音时原样返回。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.str(n, "aeiouxyz")];
        if (i % 3 === 1) return [r.str(n, "aeiou")];
        return [r.str(n, "bcdfgxyz")];
      },
      edges: [
        ["hello"],
        ["aeiou"],
        ["xyz"],
        [""],
        ["banana"]
      ],
      cpp: `string uppercase_vowels(string& s) {
    // 元音字母的小写编号减 32 就是大写编号
    string out = "";
    for (char c : s) {
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') out.push_back((char)((int)c - 32));
        else out.push_back(c);
    }
    return out;
}`,
      py: `def uppercase_vowels(s):
    # 元音用 upper() 转大写，其余字符不动
    out = []
    for c in s:
        if c in "aeiou":
            out.append(c.upper())
        else:
            out.append(c)
    return "".join(out)`,
      idea: ["遍历每个字符，判断是不是元音。", "是元音就把它转成大写形式，否则原样保留。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逐字符处理"
    },

    /* ---------------- 8. 辅音字母后移三位 ---------------- */
    {
      id: "st2-shift-consonants",
      title: "辅音字母后移三位",
      difficulty: "中等",
      fn: "shift_consonants",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，把每个**辅音字母**在字母表中向后移动 `3` 位（超过 `z` 就绕回 `a`），元音字母保持不变。返回移动后的字符串。例如 `x` 后移 3 位是 `a`，`z` 后移 3 位是 `c`。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["a 是元音不动；b 后移 3 位是 e；c 后移 3 位是 f，得到 \"aef\"。", "x、y、z 后移 3 位分别绕回 a、b、c。", "全是元音时一个字母都不动。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.str(n, "bcdfgxyz")];
        if (i % 3 === 1) return [r.str(n, "aeiou")];
        return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["abc"],
        ["xyz"],
        ["aeiou"],
        [""],
        ["zzz"]
      ],
      cpp: `string shift_consonants(string& s) {
    // 只处理辅音：字母编号减 97 后加 3，再对 26 取模并加回 97
    string out = "";
    for (char c : s) {
        bool vowel = (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u');
        if (vowel) out.push_back(c);
        else out.push_back((char)(97 + ((int)c - 97 + 3) % 26));
    }
    return out;
}`,
      py: `def shift_consonants(s):
    # 元音不移动；辅音编号加 3 后用 % 26 绕回
    out = []
    for c in s:
        if c in "aeiou":
            out.append(c)
        else:
            out.append(chr((ord(c) - ord('a') + 3) % 26 + ord('a')))
    return "".join(out)`,
      idea: ["把字母看成 0~25 的编号。", "元音编号不变，辅音编号加 3 后对 26 取模，正好实现 `z` 之后的绕回。", "把新编号换回字母拼成答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "环形移位"
    },

    /* ---------------- 9. 字母表镜像替换 ---------------- */
    {
      id: "st2-mirror-letters",
      title: "字母表镜像替换",
      difficulty: "简单",
      fn: "mirror_letters",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，把每个字母替换成字母表中的**镜像字母**：`a` 换成 `z`、`b` 换成 `y`、`c` 换成 `x`……`z` 换成 `a`。返回替换后的字符串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["a 换成 z、b 换成 y、c 换成 x，得到 \"zyx\"。", "x 换成 c、y 换成 b、z 换成 a。", "m 换成 n，长度只有 1。", ],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 2 === 0) return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
        return [r.str(n, "abcxyz")];
      },
      edges: [
        ["abc"],
        ["xyz"],
        ["m"],
        [""],
        ["abz"]
      ],
      cpp: `string mirror_letters(string& s) {
    // a 的编号 97 与 z 的编号 122 之和为 219，镜像字母编号就是 219 - 当前编号
    string out = "";
    for (char c : s) out.push_back((char)(219 - (int)c));
    return out;
}`,
      py: `def mirror_letters(s):
    # ord('a') + ord('z') 减去当前字符的编号就是镜像字母
    out = []
    for c in s:
        out.append(chr(ord('a') + ord('z') - ord(c)))
    return "".join(out)`,
      idea: ["字母表首尾镜像：`a` 与 `z` 配对，`b` 与 `y` 配对。", "当前字母编号 `k` 的镜像编号就是 `25 - k`，换回字母即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "首尾镜像"
    },

    /* ---------------- 10. 数字字符循环加一 ---------------- */
    {
      id: "st2-add-one-digits",
      title: "数字字符循环加一",
      difficulty: "简单",
      fn: "add_one_digits",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母和数字的字符串 `s`，把每个**数字字符**加一，其中 `9` 加一绕回 `0`（即 `0→1`、`1→2`、……、`8→9`、`9→0`）。字母字符保持不变，返回处理后的字符串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母和数字 0~9"],
      notes: ["9 加一绕回 0，0 加一变成 1，字母 a、b 不动，得到 \"a0b1\"。", "三个 9 都绕回 0。", "没有数字时原样返回。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.str(n, "ab0123456789")];
        if (i % 3 === 1) return [r.str(n, "0123456789")];
        return [r.str(n, "abcdef")];
      },
      edges: [
        ["a9b0"],
        ["999"],
        ["abc"],
        [""],
        ["123"]
      ],
      cpp: `string add_one_digits(string& s) {
    // 数字字符加一，'9' 单独绕回 '0'
    string out = "";
    for (char c : s) {
        if (c >= '0' && c <= '9') {
            if (c == '9') out.push_back('0');
            else out.push_back((char)((int)c + 1));
        } else out.push_back(c);
    }
    return out;
}`,
      py: `def add_one_digits(s):
    # 数字字符加一，9 绕回 0；其他字符原样保留
    out = []
    for c in s:
        if '0' <= c <= '9':
            out.append('0' if c == '9' else chr(ord(c) + 1))
        else:
            out.append(c)
    return "".join(out)`,
      idea: ["扫描字符串，只处理数字字符。", "普通数字直接加一，`9` 加一超出范围要绕回 `0`。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逐字符处理"
    },

    /* ---------------- 11. 按位置移动字母 ---------------- */
    {
      id: "st2-shift-by-index",
      title: "按位置移动字母",
      difficulty: "中等",
      fn: "shift_by_index",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，把第 `i` 个字符（下标从 `0` 开始）在字母表中向后移动 `i` 位，超过 `z` 就绕回 `a`。请返回移动后的字符串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["下标 0 的 a 移动 0 位还是 a；下标 1 的 b 移动 1 位是 c；下标 2 的 c 移动 2 位是 e，得到 \"ace\"。", "四个 a 分别移动 0、1、2、3 位，得到 \"abcd\"。", "只有一个字符时移动 0 位，结果不变。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
        if (i % 3 === 1) return [r.str(n, "abc")];
        return [r.str(n, "xyz")];
      },
      edges: [
        ["abc"],
        ["aaaa"],
        ["z"],
        [""],
        ["zzz"]
      ],
      cpp: `string shift_by_index(string& s) {
    // 第 i 位加 i 位，i 先对 26 取模，避免无意义的大位移
    string out = "";
    for (int i = 0; i < (int)s.size(); i++) {
        int k = i % 26;
        out.push_back((char)(97 + ((int)s[i] - 97 + k) % 26));
    }
    return out;
}`,
      py: `def shift_by_index(s):
    # 第 i 位字符的编号加 i，再对 26 取模
    out = []
    for i, c in enumerate(s):
        out.append(chr((ord(c) - ord('a') + i % 26) % 26 + ord('a')))
    return "".join(out)`,
      idea: ["每个字符的位移量等于它的下标。", "把字母编号加上下标再对 26 取模，就完成了循环移位。", "依次处理每个位置后拼成新字符串。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "按位置移位"
    },

    /* ---------------- 12. 字符按首次出现去重 ---------------- */
    {
      id: "st2-dedupe-first-order",
      title: "字符按首次出现去重",
      difficulty: "简单",
      fn: "dedupe_first_order",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，删除重复出现的字符：每个字符只保留**第一次出现**的那一个，返回去重后的字符串，顺序按字符首次出现的先后排列。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["banana 里 b、a、n 依次首次出现，后面重复的 a、n、a 都删掉，得到 \"ban\"。", "abcabc 的首次出现顺序是 a、b、c，得到 \"abc\"。", "空串去重后还是空串。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.str(n, "abc")];
        if (i % 3 === 1) return [r.str(n, "abcdef")];
        return [r.str(n, "ab")];
      },
      edges: [
        ["banana"],
        ["abcabc"],
        ["a"],
        [""],
        ["abba"]
      ],
      cpp: `string dedupe_first_order(string& s) {
    // seen 记录某个字母是否已经出现过（0 表示没有），没出现过才写进答案
    vector<int> seen(26, 0);
    string out = "";
    for (char c : s) {
        int k = (int)c - 97;
        if (seen[k] == 0) {
            seen[k] = 1;
            out.push_back(c);
        }
    }
    return out;
}`,
      py: `def dedupe_first_order(s):
    # seen 记录已经输出过的字符，重复的跳过
    seen = set()
    out = []
    for c in s:
        if c not in seen:
            seen.add(c)
            out.append(c)
    return "".join(out)`,
      idea: ["从左往右扫描，用一个集合记录已经输出过的字符。", "字符第一次出现时输出并记入集合，之后再遇到就跳过。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "哈希去重"
    },

    /* ---------------- 13. 只保留字符的最后一次出现 ---------------- */
    {
      id: "st2-keep-last-occurrence",
      title: "只保留字符的最后一次出现",
      difficulty: "中等",
      fn: "keep_last_occurrence",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，对每种字符**只保留它最后一次出现**的那个位置，其余位置上的字符删掉，返回剩下的字符按原相对顺序拼成的字符串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["a 最后在下标 2、c 在下标 3、b 在下标 4，按原顺序留下这三个位置，得到 \"acb\"。", "a 最后在下标 1、b 在下标 2，得到 \"ab\"。", "每种字符都只出现一次时，整串原样保留。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.str(n, "abc")];
        if (i % 3 === 1) return [r.str(n, "ab")];
        return [r.str(n, "abcdef")];
      },
      edges: [
        ["abacb"],
        ["aab"],
        ["abc"],
        [""],
        ["aaa"]
      ],
      cpp: `string keep_last_occurrence(string& s) {
    // 先记下每个字母最后出现的下标（-1 表示没出现过）
    vector<int> last(26, -1);
    for (int i = 0; i < (int)s.size(); i++) last[(int)s[i] - 97] = i;
    // 只有「当前位置正好是该字母最后出现的位置」才保留
    string out = "";
    for (int i = 0; i < (int)s.size(); i++) {
        if (last[(int)s[i] - 97] == i) out.push_back(s[i]);
    }
    return out;
}`,
      py: `def keep_last_occurrence(s):
    # 先统计每个字符最后出现的下标
    last = {}
    for i, c in enumerate(s):
        last[c] = i
    # 只保留位置等于最后出现位置的字符
    out = []
    for i, c in enumerate(s):
        if last[c] == i:
            out.append(c)
    return "".join(out)`,
      idea: ["第一遍扫描，记录每个字符最后出现的下标。", "第二遍按原顺序扫描，只把「当前位置就是该字符最后出现位置」的字符留下。", "这样每个字符恰好保留一次，且保留的是最靠后的那次。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "记录末位"
    },

    /* ---------------- 14. 字符去重后升序排列 ---------------- */
    {
      id: "st2-dedupe-sorted-chars",
      title: "字符去重后升序排列",
      difficulty: "简单",
      fn: "dedupe_sorted_chars",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，先删掉重复出现的字符（每种字符只留一个），再把剩下的字符按**字母表升序**排列，返回结果字符串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["banana 里出现过的字母是 b、a、n，去重后按升序排是 \"abn\"。", "cba 三个字母都只出现一次，升序排成 \"abc\"。", "全是一个字母时去重后只剩一个字符。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.str(n, "abcdef")];
        if (i % 3 === 1) return [r.str(n, "abc")];
        return [r.str(n, "zyxw")];
      },
      edges: [
        ["banana"],
        ["cba"],
        ["aaa"],
        [""],
        ["zyxw"]
      ],
      cpp: `string dedupe_sorted_chars(string& s) {
    // 先标记每个字母是否出现过
    vector<int> seen(26, 0);
    for (char c : s) seen[(int)c - 97] = 1;
    // 再从 a 到 z 顺序输出出现过的字母，天然去重又升序
    string out = "";
    for (int i = 0; i < 26; i++) {
        if (seen[i] == 1) out.push_back((char)(97 + i));
    }
    return out;
}`,
      py: `def dedupe_sorted_chars(s):
    # 用集合去重后排序即可
    return "".join(sorted(set(s)))`,
      idea: ["去重和排序可以一步完成：先标记每种字母是否出现过。", "然后从 `a` 到 `z` 依次输出出现过的字母，结果自然有序且不重复。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "标记后按序输出"
    },

    /* ---------------- 15. 按自定义字母顺序排序 ---------------- */
    {
      id: "st2-sort-by-custom-order",
      title: "按自定义字母顺序排序",
      difficulty: "中等",
      fn: "sort_by_custom_order",
      params: [["s", "string"], ["order", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，以及一个由 26 个小写字母组成的**自定义顺序** `order`（`order` 是字母表的一个排列，靠前的字母排在前面）。请把 `s` 的字符按 `order` 给出的先后顺序重新排列，返回排序后的字符串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母", "order 恰好是 a~z 的一个排列"],
      notes: ["order 就是普通字母表，c、b、a 排好后是 \"abc\"。", "order 是倒序字母表，banana 的字母 n 最靠前，接着是 b，最后是 a，得到 \"nnbaa\"。", "空串按任何顺序排都还是空串。"],
      gen: function (r, i) {
        const order = r.shuffle("abcdefghijklmnopqrstuvwxyz".split("")).join("");
        const n = r.int(0, 100);
        if (i % 2 === 0) return [r.str(n, "abcdefg"), order];
        return [r.str(n, "abcdefghijklmnopqrstuvwxyz"), order];
      },
      edges: [
        ["cba", "abcdefghijklmnopqrstuvwxyz"],
        ["banana", "zyxwvutsrqponmlkjihgfedcba"],
        ["", "abcdefghijklmnopqrstuvwxyz"],
        ["abc", "zyxwvutsrqponmlkjihgfedcba"],
        ["aaa", "bacdefghijklmnopqrstuvwxyz"]
      ],
      cpp: `string sort_by_custom_order(string& s, string& order) {
    // 先统计 s 里每个字母出现多少次
    vector<int> freq(26, 0);
    for (char c : s) freq[(int)c - 97]++;
    // 再按 order 的先后顺序把每个字母按它的次数依次输出
    string out = "";
    for (char c : order) {
        for (int k = 0; k < freq[(int)c - 97]; k++) out.push_back(c);
    }
    return out;
}`,
      py: `def sort_by_custom_order(s, order):
    # 先数出每个字符出现几次
    freq = {}
    for c in s:
        freq[c] = freq.get(c, 0) + 1
    # 再按 order 的顺序，把每个字符重复它的次数拼起来
    out = []
    for c in order:
        out.append(c * freq.get(c, 0))
    return "".join(out)`,
      idea: ["最简单可靠的做法不是写比较函数，而是「数频次 + 按顺序输出」。", "先统计 `s` 里每个字母出现几次。", "然后顺着 `order` 从前往后，把每个字母按出现次数重复输出，结果就是按自定义顺序排好的字符串。"],
      time: "O(n + 26)",
      space: "O(1)",
      methodName: "频次重排"
    },

    /* ---------------- 16. 只把数字字符升序归位 ---------------- */
    {
      id: "st2-sort-digits-in-place",
      title: "只把数字字符升序归位",
      difficulty: "中等",
      fn: "sort_digits_in_place",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母和数字的字符串 `s`，只对其中**数字字符**做升序排序，再把排好序的数字按从左到右的顺序填回原来的数字位置；字母字符的位置和内容都不变。返回处理后的字符串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母和数字 0~9"],
      notes: ["数字依次是 3、1、2，升序排成 1、2、3 后填回原位，得到 \"a1b2c3\"。", "整串都是数字时，相当于对整个串升序排序。", "没有数字时原样返回。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.str(n, "ab0123456789")];
        if (i % 3 === 1) return [r.str(n, "0123456789")];
        return [r.str(n, "abcdef")];
      },
      edges: [
        ["a3b1c2"],
        ["321"],
        ["abc"],
        [""],
        ["9a8"]
      ],
      cpp: `string sort_digits_in_place(string& s) {
    // 先把所有数字收集起来排序
    vector<char> ds;
    for (char c : s) if (c >= '0' && c <= '9') ds.push_back(c);
    sort(ds.begin(), ds.end());
    // 再按原顺序把排好的数字填回数字位置
    string out = s;
    int k = 0;
    for (int i = 0; i < (int)out.size(); i++) {
        if (out[i] >= '0' && out[i] <= '9') out[i] = ds[k++];
    }
    return out;
}`,
      py: `def sort_digits_in_place(s):
    # 收集数字并排序
    ds = sorted(c for c in s if '0' <= c <= '9')
    # 用一个指针按顺序把数字填回原来的数字位置
    out = []
    k = 0
    for c in s:
        if '0' <= c <= '9':
            out.append(ds[k])
            k += 1
        else:
            out.append(c)
    return "".join(out)`,
      idea: ["把所有数字字符单独抽出来，按升序排好。", "再从左往右扫原字符串，遇到数字位置就依次填入排好序的数字，字母位置不动。", "数字的相对位置集合不变，只是它们之间的值被重新分配成有序的。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "抽出排序后填回"
    },

    /* ---------------- 17. 手机号分段格式化 ---------------- */
    {
      id: "st2-format-phone",
      title: "手机号分段格式化",
      difficulty: "简单",
      fn: "format_phone",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个长度为 `11` 的**数字字符串** `s`，它表示一个手机号。请把它格式化成 `3-4-4` 的形式：前 3 位一组、中间 4 位一组、最后 4 位一组，三组之间用一个短横线 `-` 连接。返回格式化后的字符串。",
      constraints: ["s.length 恰好是 11", "s 只含数字 0~9"],
      notes: ["前 3 位 138、中间 4 位 1234、最后 4 位 5678，拼成 \"138-1234-5678\"。", "全是 0 时同样按三位四位四位分段。", "全 9 的手机号格式化成 \"199-9999-9999\"。"],
      gen: function (r, i) {
        return [r.str(11, "0123456789")];
      },
      edges: [
        ["13812345678"],
        ["00000000000"],
        ["19999999999"],
        ["12345678901"],
        ["98765432109"]
      ],
      cpp: `string format_phone(string& s) {
    // 按 3、4、4 切三段，中间补短横线
    return s.substr(0, 3) + "-" + s.substr(3, 4) + "-" + s.substr(7, 4);
}`,
      py: `def format_phone(s):
    # 三段的起点分别是 0、3、7
    return s[0:3] + "-" + s[3:7] + "-" + s[7:11]`,
      idea: ["手机号固定 11 位，分组长度固定为 3、4、4。", "直接按起点切片取三段，用短横线连接即可。"],
      time: "O(1)",
      space: "O(1)",
      methodName: "定长切片"
    },

    /* ---------------- 18. 每k个字符插入短横线 ---------------- */
    {
      id: "st2-insert-every-k",
      title: "每k个字符插入短横线",
      difficulty: "简单",
      fn: "insert_every_k",
      params: [["s", "string"], ["k", "int"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s` 和一个正整数 `k`，从字符串开头起每数够 `k` 个字符就插入一个短横线 `-`（最后一组后面不加）。返回插入短横线后的字符串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母", "1 <= k <= 10"],
      notes: ["每 2 个字符一组：ab、cd、ef，最后一组只有 g，得到 \"ab-cd-ef-g\"。", "长度 3 不足 k = 5，所以不加短横线。", "只有 1 个字符时原样返回。"],
      gen: function (r, i) {
        const k = r.int(1, 10);
        const n = r.int(0, 100);
        return [r.str(n, "abcdef"), k];
      },
      edges: [
        ["abcdefg", 2],
        ["abc", 5],
        ["a", 1],
        ["", 3],
        ["abcdef", 3]
      ],
      cpp: `string insert_every_k(string& s, int k) {
    // 下标 i 是 k 的倍数（且不是开头）时，先补一个短横线再接字符
    string out = "";
    for (int i = 0; i < (int)s.size(); i++) {
        if (i > 0 && i % k == 0) out.push_back('-');
        out.push_back(s[i]);
    }
    return out;
}`,
      py: `def insert_every_k(s, k):
    # 下标是 k 的倍数且不是开头时，先写一个短横线
    out = []
    for i, c in enumerate(s):
        if i > 0 and i % k == 0:
            out.append("-")
        out.append(c)
    return "".join(out)`,
      idea: ["按下标扫描字符串。", "当下标是 `k` 的倍数且不是 0 时，说明刚好凑满一组，先插入一个短横线再写当前字符。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "按位置分组"
    },

    /* ---------------- 19. 压缩多余空格 ---------------- */
    {
      id: "st2-squeeze-spaces",
      title: "压缩多余空格",
      difficulty: "简单",
      fn: "squeeze_spaces",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母和空格的字符串 `s`，把连续出现的多个空格压缩成**一个**空格，并去掉字符串首尾的空格，返回处理后的字符串。如果压完没有任何内容，返回空串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母和空格"],
      notes: ["首尾空格去掉，中间三个连续空格压成一个，得到 \"hello world\"。", "只有一个空格隔开的两个单词，处理前后不变。", "全是空格时压缩后没有任何内容，返回空串。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        return [r.str(n, "ab  ")];
      },
      edges: [
        ["  hello   world  "],
        ["a b"],
        ["   "],
        [""],
        ["abc"]
      ],
      cpp: `string squeeze_spaces(string& s) {
    // pending 表示「前面已经攒了一个空格，等着后面跟字母」
    string out = "";
    bool pending = false;
    for (char c : s) {
        if (c == ' ') {
            if (!out.empty()) pending = true;   // 开头的空格直接丢掉
        } else {
            if (pending) {
                out.push_back(' ');
                pending = false;
            }
            out.push_back(c);
        }
    }
    return out;
}`,
      py: `def squeeze_spaces(s):
    # split() 不带参数会按任意空白切分并自动丢掉空段
    return " ".join(s.split())`,
      idea: ["目标是在单词之间只保留一个空格，并去掉首尾空格。", "用一个标记记下「已经遇到空格」，等真正读到下一个单词时再补一个空格；开头空格因为答案还是空，直接忽略。", "Python 里 `s.split()` 加 `\" \".join(...)` 一行就能做到同样的事。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "延迟补空格"
    },

    /* ---------------- 20. 数字字符串加千分位 ---------------- */
    {
      id: "st2-thousands-sep",
      title: "数字字符串加千分位",
      difficulty: "中等",
      fn: "add_thousands_sep",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含数字的字符串 `s`（可能带前导零），请给它加上**千分位分隔符**：从右往左每 3 位分成一组，组与组之间插入一个逗号 `,`。返回加好分隔符的字符串。",
      constraints: ["1 <= s.length <= 15", "s 只含数字 0~9"],
      notes: ["从右往左三位一组：1、234、567，加逗号得到 \"1,234,567\"。", "不足 4 位时不需要任何逗号。", "1000 分成 1 和 000，得到 \"1,000\"。"],
      gen: function (r, i) {
        const n = r.int(1, 15);
        return [r.str(n, "0123456789")];
      },
      edges: [
        ["1234567"],
        ["123"],
        ["1000"],
        ["0"],
        ["123456789012345"]
      ],
      cpp: `string add_thousands_sep(string& s) {
    // 从右往左扫描，每写完 3 位且左边还有数字就补一个逗号
    string rev = "";
    int cnt = 0;
    for (int i = (int)s.size() - 1; i >= 0; i--) {
        rev.push_back(s[i]);
        cnt++;
        if (cnt % 3 == 0 && i > 0) rev.push_back(',');
    }
    // rev 是倒着的，再翻回来
    string out = "";
    for (int i = (int)rev.size() - 1; i >= 0; i--) out.push_back(rev[i]);
    return out;
}`,
      py: `def add_thousands_sep(s):
    # 从右往左每 3 位插一个逗号，最后把结果翻回来
    rev = []
    cnt = 0
    for i in range(len(s) - 1, -1, -1):
        rev.append(s[i])
        cnt += 1
        if cnt % 3 == 0 and i > 0:
            rev.append(",")
    return "".join(reversed(rev))`,
      idea: ["千分位是从右往左每 3 位一组，所以从字符串末尾开始倒着处理最方便。", "每取一个字符计数加一，当计数是 3 的倍数且左边还有字符时插入逗号。", "最后把倒着拼出来的结果反转回来。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "从右往左分组"
    },

    /* ---------------- 21. 左侧补零到指定长度 ---------------- */
    {
      id: "st2-left-pad-zeros",
      title: "左侧补零到指定长度",
      difficulty: "简单",
      fn: "pad_left_zeros",
      params: [["s", "string"], ["n", "int"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含数字的字符串 `s` 和目标长度 `n`，如果 `s` 的长度不足 `n`，就在它的左边补 `0` 直到长度正好是 `n`；如果 `s` 的长度已经不小于 `n`，则原样返回。",
      constraints: ["0 <= s.length <= 100", "s 只含数字 0~9", "1 <= n <= 100"],
      notes: ["42 长度 2，补到 5 位得到 \"00042\"。", "12345 长度已经超过 3，原样返回。", "空串补到 3 位得到 \"000\"。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        if (i % 3 === 0) return [r.str(r.int(0, n), "0123456789"), n];
        if (i % 3 === 1) return [r.str(r.int(n, 60), "0123456789"), n];
        return [r.str(r.int(0, 20), "0123456789"), n];
      },
      edges: [
        ["42", 5],
        ["12345", 3],
        ["", 3],
        ["0", 1],
        ["7", 7]
      ],
      cpp: `string pad_left_zeros(string& s, int n) {
    // 长度不够就在左边一直补 0
    string out = s;
    while ((int)out.size() < n) out = "0" + out;
    return out;
}`,
      py: `def pad_left_zeros(s, n):
    # 长度不足 n 时在左边不断补 '0'
    out = s
    while len(out) < n:
        out = "0" + out
    return out`,
      idea: ["先看当前长度和目标长度 `n` 的关系。", "短了就在左边补若干个 `0`，每次补一个并检查；已经够长时什么都不做。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "左侧补齐"
    },

    /* ---------------- 22. 按固定宽度折行 ---------------- */
    {
      id: "st2-wrap-text",
      title: "按固定宽度折行",
      difficulty: "中等",
      fn: "wrap_text",
      params: [["s", "string"], ["width", "int"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s` 和一个正整数 `width`，请按固定宽度折行：从开头起每 `width` 个字符算一行，行与行之间插入一个换行符 `\\n`，最后一行末尾不加换行符。返回折行后的字符串。",
      constraints: ["0 <= s.length <= 60", "s 只含小写字母", "1 <= width <= 15"],
      notes: ["每 3 个字符一行：abc、def、gh，行之间用换行符连接。", "长度 3 不足 width = 5，只有一行，不加换行符。", "width = 1 时每个字符单独一行。"],
      gen: function (r, i) {
        const width = r.int(1, 15);
        const n = r.int(0, 60);
        return [r.str(n, "abcdefgh"), width];
      },
      edges: [
        ["abcdefgh", 3],
        ["abc", 5],
        ["ab", 1],
        ["", 4],
        ["abcdefghij", 4]
      ],
      cpp: `string wrap_text(string& s, int width) {
    // 每个下标是 width 的倍数（且不是开头）之前插入换行符
    string out = "";
    for (int i = 0; i < (int)s.size(); i++) {
        if (i > 0 && i % width == 0) out.push_back('\\n');
        out.push_back(s[i]);
    }
    return out;
}`,
      py: `def wrap_text(s, width):
    # 每 width 个字符切一段，用换行符把各段连起来
    parts = []
    i = 0
    while i < len(s):
        parts.append(s[i:i + width])
        i += width
    return "\\n".join(parts)`,
      idea: ["折行等价于「每 `width` 个字符切一段」。", "切段之后用换行符把各段连接起来；最后一段后面没有换行符。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "按宽度切段"
    },

    /* ---------------- 23. 交换字符串的前后两半 ---------------- */
    {
      id: "st2-swap-halves",
      title: "交换字符串的前后两半",
      difficulty: "简单",
      fn: "swap_halves",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个字符串 `s`，把它从中间切开，交换前后两半的位置再拼起来，返回结果。切分位置为 `s.length / 2` 向下取整：长度是偶数时正好对半，长度是奇数时中间那个字符归入前半。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["长度 6，切成 abc 和 def，交换后得到 \"defabc\"。", "长度 5，切成 ab 和 cde，交换后得到 \"cdeab\"。", "长度 2，切成 a 和 b，交换后得到 \"ba\"。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.str(n, "abcdef")];
        if (i % 3 === 1) return [r.str(n, "abc")];
        return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["abcdef"],
        ["abcde"],
        ["ab"],
        [""],
        ["a"]
      ],
      cpp: `string swap_halves(string& s) {
    // mid 向下取整，后半段 mid~末尾 放到前面，前半段 0~mid-1 放到后面
    int mid = (int)s.size() / 2;
    return s.substr(mid) + s.substr(0, mid);
}`,
      py: `def swap_halves(s):
    # 从 len(s)//2 处切开，后半段拼前半段
    mid = len(s) // 2
    return s[mid:] + s[:mid]`,
      idea: ["先算出切分位置 `mid = len // 2`。", "后半段 `s[mid:]` 放到前面，前半段 `s[:mid]` 放到后面，直接拼接即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "按中点切开"
    },

    /* ---------------- 24. 反转字符串中的数字段 ---------------- */
    {
      id: "st2-reverse-digit-runs",
      title: "反转字符串中的数字段",
      difficulty: "中等",
      fn: "reverse_digit_runs",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母和数字的字符串 `s`，请把其中每一段**连续的数字**分别反转，字母和单个数字保持不变，返回处理后的字符串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母和数字 0~9"],
      notes: ["数字段 123 反转为 321，数字段 45 反转为 54，得到 \"a321b54\"。", "整串都是数字时相当于把整个串反转。", "没有数字时原样返回。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.str(n, "ab0123456789")];
        if (i % 3 === 1) return [r.str(n, "0123456789")];
        return [r.str(n, "abcdef")];
      },
      edges: [
        ["a123b45"],
        ["123"],
        ["abc"],
        [""],
        ["1a2"]
      ],
      cpp: `string reverse_digit_runs(string& s) {
    // 扫描到连续数字段时，整段倒着写入答案
    string out = "";
    int i = 0, n = (int)s.size();
    while (i < n) {
        if (s[i] >= '0' && s[i] <= '9') {
            int j = i;
            while (j < n && s[j] >= '0' && s[j] <= '9') j++;
            for (int k = j - 1; k >= i; k--) out.push_back(s[k]);
            i = j;
        } else {
            out.push_back(s[i]);
            i++;
        }
    }
    return out;
}`,
      py: `def reverse_digit_runs(s):
    # 手动扫描：遇到数字段就把这一段倒过来接上，字母原样接上
    out = []
    i = 0
    while i < len(s):
        if '0' <= s[i] <= '9':
            j = i
            while j < len(s) and '0' <= s[j] <= '9':
                j += 1
            out.append(s[i:j][::-1])
            i = j
        else:
            out.append(s[i])
            i += 1
    return "".join(out)`,
      idea: ["用两个下标扫描：找到一段连续数字的左右端点。", "把这段数字倒序写入答案，然后继续处理后面的字符。", "遇到字母就原样写入，指针前进一步。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "分段反转"
    },

    /* ---------------- 25. 单词首字母移到词尾 ---------------- */
    {
      id: "st2-rotate-word-first",
      title: "单词首字母移到词尾",
      difficulty: "简单",
      fn: "rotate_word_first",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个由小写单词组成的句子 `s`，单词之间用一个空格分隔（也可能是空串）。请把每个单词的**首字母移到词尾**，其他字符顺序不变，返回处理后的句子，单词顺序不变。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母和单个空格", "s 为空串或者首尾没有多余空格"],
      notes: ["hello 变成 elloh，world 变成 orldw，得到 \"elloh orldw\"。", "单字母单词 a 移首位后仍是 a。", "没有任何单词时结果还是空串。"],
      gen: function (r, i) {
        const k = r.int(0, 10);
        const words = [];
        for (let t = 0; t < k; t++) words.push(r.str(r.int(1, 8), "abcdefg"));
        return [words.join(" ")];
      },
      edges: [
        ["hello world"],
        ["a bc"],
        [""],
        ["ab"],
        ["xyz xyz"]
      ],
      cpp: `string rotate_word_first(string& s) {
    // 逐个单词取出：把第 2 个字符起的内容先写进 r，再把首字母接在 r 末尾
    string out = "";
    int i = 0, n = (int)s.size();
    while (i < n) {
        int j = i;
        while (j < n && s[j] != ' ') j++;
        string w = s.substr(i, j - i);
        string r = "";
        for (int k = 1; k < (int)w.size(); k++) r.push_back(w[k]);
        r.push_back(w[0]);
        out = out + r;
        if (j < n) out.push_back(' ');
        i = j + 1;
    }
    return out;
}`,
      py: `def rotate_word_first(s):
    if not s:
        return ""
    # 每个单词取 w[1:] + w[0]，顺序不变
    out = []
    for w in s.split(" "):
        out.append(w[1:] + w[0])
    return " ".join(out)`,
      idea: ["先按空格切出所有单词。", "每个单词保留从第 2 个字符开始的部分，再把首字符接在末尾。", "最后按原顺序用空格拼回句子，单词数为 0 时返回空串。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逐词旋转"
    }
  ]
};
