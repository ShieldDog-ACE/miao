/* 喵站 · 题库 spec · 哈希表：分组统计（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。本文件的主题是「按某种特征分组 + 组内统计」：
 * 按长度 / 首字母 / 绝对值 / 数位和 / 余数 / 正负零分组，字母异位词组，
 * 众数、频次分布、高频前 k 个。每题的任务与输出形状都不同。
 */
const ALPHA = "abcdefghijklmnopqrstuvwxyz";

module.exports = {
  topic: "哈希表",
  problems: [
    /* ---------------- 1 ---------------- */
    {
      id: "hg-counts-by-length",
      title: "按字符串长度分组的各组个数",
      difficulty: "简单",
      fn: "group_counts_by_length",
      params: [["strs", "string[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个非空的字符串数组 `strs`，按每个字符串的**长度**分组。返回一个数组：按长度从小到大排列，依次给出每个长度组里有几个字符串。",
      constraints: ["1 <= strs.length <= 50", "1 <= strs[i].length <= 8", "strs[i] 只含小写字母"],
      notes: ["长度 1 的有 a 一个，长度 2 的有 bb、dd 两个，长度 3 的有 ccc 一个，得到 1、2、1。", "只有一个字符串，只有一个长度组，个数是 1。", "三个字符串长度都是 2，所以只有一个长度组，个数是 3。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const out = [];
        const alpha = i % 2 === 0 ? "ab" : "abc";
        const fixed = i % 4 === 3 ? r.int(1, 8) : 0;
        for (let k = 0; k < n; k++) {
          const L = fixed > 0 ? fixed : r.int(1, 8);
          out.push(r.str(L, alpha));
        }
        return [out];
      },
      edges: [
        [["a", "bb", "ccc", "dd"]],
        [["a"]],
        [["ab", "cd", "ef"]],
        [["a", "b", "cc", "dd", "ee"]],
        [["abc"]]
      ],
      cpp: `vector<int> group_counts_by_length(vector<string>& strs) {
    // 长度 -> 单词数；同时收集出现过的长度，排序后按长度升序输出
    map<int, int> cnt;
    vector<int> lens;
    for (auto& w : strs) {
        int L = (int)w.size();
        if (cnt.count(L) == 0) {
            cnt[L] = 0;
            lens.push_back(L);
        }
        cnt[L]++;
    }
    sort(lens.begin(), lens.end());
    vector<int> out;
    for (int L : lens) out.push_back(cnt[L]);
    return out;
}`,
      py: `def group_counts_by_length(strs):
    # 长度 -> 单词数
    cnt = {}
    for w in strs:
        L = len(w)
        if L not in cnt:
            cnt[L] = 0
        cnt[L] += 1
    # 按长度升序输出每组的个数
    return [cnt[L] for L in sorted(cnt.keys())]`,
      idea: ["以「长度」作为哈希表的键，值是该长度出现的次数。", "把键按长度升序排好，依次输出每组计数即可。"],
      time: "O(n + L log L)",
      space: "O(L)",
      methodName: "长度建桶"
    },

    /* ---------------- 2 ---------------- */
    {
      id: "hg-counts-by-first-letter",
      title: "按首字母分组的各组个数",
      difficulty: "简单",
      fn: "group_counts_by_first_letter",
      params: [["strs", "string[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个非空的字符串数组 `strs`，按每个字符串的**首字母**分组。返回一个长度固定为 26 的数组：第 `k` 位是首字母为第 `k` 个小写字母的字符串个数（没有就是 0）。",
      constraints: ["1 <= strs.length <= 50", "1 <= strs[i].length <= 6", "strs[i] 只含小写字母"],
      notes: ["apple 和 ant 以 a 开头，bee 以 b 开头，其余字母没有，所以前两位是 2、1。", "只有 zebra 一个，它落在第 26 位（下标 25）。", "abc、bcd、cde 分别以 a、b、c 开头，所以前三位都是 1。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const out = [];
        const alpha = i % 3 === 0 ? "abc" : i % 3 === 1 ? "abcd" : ALPHA;
        for (let k = 0; k < n; k++) out.push(r.str(r.int(1, 6), alpha));
        return [out];
      },
      edges: [
        [["apple", "ant", "bee"]],
        [["zebra"]],
        [["abc", "bcd", "cde"]],
        [["aa", "ab"]],
        [["zz", "za", "zb"]]
      ],
      cpp: `vector<int> group_counts_by_first_letter(vector<string>& strs) {
    // 用字母表索引把首字母换算成 0~25 的下标
    string A = "abcdefghijklmnopqrstuvwxyz";
    map<char, int> idx;
    for (int k = 0; k < 26; k++) idx[A[k]] = k;
    vector<int> cnt;
    for (int k = 0; k < 26; k++) cnt.push_back(0);
    for (auto& w : strs) {
        char first = w[0];
        cnt[idx[first]]++;
    }
    return cnt;
}`,
      py: `def group_counts_by_first_letter(strs):
    # 26 个桶，按首字母落位
    cnt = [0] * 26
    for w in strs:
        cnt[ord(w[0]) - ord('a')] += 1
    return cnt`,
      idea: ["首字母是 a~z 之一，正好对应 26 个桶，用哈希 / 数组统计即可。", "输出时把 26 个桶按字母序展开，没有元素的桶是 0。"],
      time: "O(n)",
      space: "O(|Σ|)",
      methodName: "字母桶计数"
    },

    /* ---------------- 3 ---------------- */
    {
      id: "hg-smallest-word-per-length",
      title: "每种长度的最小单词",
      difficulty: "简单",
      fn: "smallest_word_per_length",
      params: [["strs", "string[]"]],
      ret: "string[]",
      cases: 32,
      intro: "给定一个非空的字符串数组 `strs`，按长度分组。请返回：对每个出现过的长度（按长度从小到大），该长度组里**字典序最小**的那个单词。",
      constraints: ["1 <= strs.length <= 50", "1 <= strs[i].length <= 8", "strs[i] 只含小写字母"],
      notes: ["长度 1 只有 a，长度 2 的 ab 比 bb、cc 都小，所以返回 a、ab。", "只有一个单词，它就是该长度的最小单词。", "长度 2 的 ba 和 ab 中 ab 更小，所以只返回 ab。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const out = [];
        const alpha = i % 2 === 0 ? "ab" : "abc";
        for (let k = 0; k < n; k++) out.push(r.str(r.int(1, 8), alpha));
        return [out];
      },
      edges: [
        [["bb", "ab", "cc", "a"]],
        [["x"]],
        [["ba", "ab"]],
        [["aaa", "aab", "b"]],
        [["zzz", "mmm", "yy"]]
      ],
      cpp: `vector<string> smallest_word_per_length(vector<string>& strs) {
    // 长度 -> 该长度目前字典序最小的单词
    map<int, string> best;
    vector<int> lens;
    for (auto& w : strs) {
        int L = (int)w.size();
        if (best.count(L) == 0) {
            best[L] = w;
            lens.push_back(L);
        } else if (w < best[L]) best[L] = w;
    }
    sort(lens.begin(), lens.end());
    vector<string> out;
    for (int L : lens) out.push_back(best[L]);
    return out;
}`,
      py: `def smallest_word_per_length(strs):
    # 长度 -> 该长度里字典序最小的单词
    best = {}
    for w in strs:
        L = len(w)
        if L not in best or w < best[L]:
            best[L] = w
    return [best[L] for L in sorted(best.keys())]`,
      idea: ["以长度为键建哈希表，值维护「当前见过的最小单词」。", "最后把键按长度升序排好，依次输出每组的当前最小值。"],
      time: "O(n + L log L)",
      space: "O(L)",
      methodName: "分组维护最小值"
    },

    /* ---------------- 4 ---------------- */
    {
      id: "hg-sums-by-remainder",
      title: "按取余分组的各组元素和",
      difficulty: "简单",
      fn: "group_sums_by_remainder",
      params: [["nums", "int[]"], ["m", "int"]],
      ret: "long long[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和正整数 `m`，按下标元素对 `m` 取余的结果分组（负数取余也要落回 `0..m-1`，例如 `-1` 对 `3` 取余得 `2`）。返回长度为 `m` 的数组，第 `k` 位是余数为 `k` 的那些元素之和。",
      constraints: ["0 <= nums.length <= 60", "1 <= m <= 8", "-10^9 <= nums[i] <= 10^9", "-6 * 10^10 <= 答案 <= 6 * 10^10"],
      points: ["C++ 里负数取余结果为负，记得 `if (r < 0) r += m;` 把它落回正常区间。"],
      notes: ["2 和 4 余 0 和为 6，1 和 3 余 1 和为 4。", "只有 5，它对 3 取余是 2，所以只有第 3 位是 5。", "-1 对 3 取余得 2，和 2 同组，余 2 组的和是 1。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const m = r.int(1, 8);
        return [r.arr(n, -20, 20), m];
      },
      edges: [
        [[1, 2, 3, 4], 2],
        [[5], 3],
        [[-1, 2], 3],
        [[], 3],
        [[10, 10], 5],
        [[-3, -3], 3]
      ],
      cpp: `vector<long long> group_sums_by_remainder(vector<int>& nums, int m) {
    // 开 m 个桶，每个桶存「该余数下所有元素之和」
    vector<long long> out;
    for (int r = 0; r < m; r++) out.push_back(0);
    for (int x : nums) {
        int r = x % m;
        if (r < 0) r += m;   // 负数取余落回 0..m-1
        out[r] += x;
    }
    return out;
}`,
      py: `def group_sums_by_remainder(nums, m):
    # m 个桶，下标就是余数
    out = [0] * m
    for x in nums:
        # Python 的 % 对正数 m 已经返回非负余数
        r = x % m
        out[r] += x
    return out`,
      idea: ["余数只可能是 `0..m-1`，正好可以直接当下标用。", "遍历数组，把每个元素加到「它除以 m 的余数」对应的桶里；C++ 要先把负余数修正到 `0..m-1`。"],
      time: "O(n + m)",
      space: "O(m)",
      methodName: "余数分桶"
    },

    /* ---------------- 5 ---------------- */
    {
      id: "hg-count-groups-by-abs",
      title: "按绝对值分组后的组数",
      difficulty: "简单",
      fn: "count_groups_by_abs",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，把绝对值相同的元素分到同一组，返回一共有多少个**不同的组**（即不同绝对值有多少种）。空数组返回 `0`。",
      constraints: ["0 <= nums.length <= 60", "-10^9 <= nums[i] <= 10^9"],
      notes: ["绝对值分别是 1、1、2、2、2，只有 1 和 2 两种，所以是 2 组。", "空数组一组都没有，返回 0。", "只有一个 0，绝对值是 0，所以是 1 组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 2 === 0) return [r.arr(n, -5, 5)];
        return [r.arr(n, -1000, 1000)];
      },
      edges: [
        [[1, -1, 2, -2, 2]],
        [[]],
        [[0]],
        [[1, 2, 3]],
        [[-5, 5]],
        [[0, 0, 0]]
      ],
      cpp: `int count_groups_by_abs(vector<int>& nums) {
    // 哈希集合记录出现过的绝对值
    map<int, int> seen;
    int groups = 0;
    for (int x : nums) {
        int a = x;
        if (a < 0) a = -a;
        if (seen.count(a) == 0) {
            seen[a] = 1;
            groups++;
        }
    }
    return groups;
}`,
      py: `def count_groups_by_abs(nums):
    # 集合记录出现过的绝对值
    seen = set()
    for x in nums:
        seen.add(abs(x))
    return len(seen)`,
      idea: ["组别由「绝对值」唯一决定，所以只要统计不同绝对值有多少个。", "用一个哈希集合记录出现过的绝对值，集合大小就是答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "集合去重"
    },

    /* ---------------- 6 ---------------- */
    {
      id: "hg-count-groups-by-digit-sum",
      title: "按数位和分组后的组数",
      difficulty: "简单",
      fn: "count_groups_by_digit_sum",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非负**整数数组 `nums`，把一个整数的十进制各位数字之和称为它的数位和（例如 `123` 的数位和是 `6`）。把数位和相同的数分到同一组，返回不同数位和一共有多少种。空数组返回 `0`。",
      constraints: ["0 <= nums.length <= 60", "0 <= nums[i] <= 10^9"],
      notes: ["12、3、21 的数位和都是 3，所以只有 1 组。", "1、10、100 的数位和都是 1，只有 1 组。", "5 的数位和是 5，6 的数位和是 6，所以是 2 组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, 0, 99)];
        if (i % 3 === 1) return [r.arr(n, 0, 9999)];
        return [r.arr(n, 0, 1000000000)];
      },
      edges: [
        [[12, 3, 21]],
        [[1, 10, 100]],
        [[5, 6]],
        [[0]],
        [[]],
        [[999, 99, 9]]
      ],
      cpp: `int count_groups_by_digit_sum(vector<int>& nums) {
    // 先算每个数的数位和，再用哈希集合去重
    map<int, int> seen;
    int groups = 0;
    for (int x : nums) {
        int y = x;
        int s = 0;
        while (y > 0) {
            s += y % 10;
            y = y / 10;
        }
        if (seen.count(s) == 0) {
            seen[s] = 1;
            groups++;
        }
    }
    return groups;
}`,
      py: `def count_groups_by_digit_sum(nums):
    # 求每个数的数位和并去重
    seen = set()
    for x in nums:
        s = 0
        y = x
        while y > 0:
            s += y % 10
            y //= 10
        seen.add(s)
    return len(seen)`,
      idea: ["数位和就是把十进制各数位拆下来相加，`0` 的数位和是 `0`。", "把每个数的数位和塞进哈希集合，集合大小就是不同组的个数。"],
      time: "O(n log M)",
      space: "O(n)",
      methodName: "数位和去重"
    },

    /* ---------------- 7 ---------------- */
    {
      id: "hg-max-vowel-group-size",
      title: "元音个数最多那组的单词数",
      difficulty: "中等",
      fn: "max_vowel_group_size",
      params: [["strs", "string[]"]],
      ret: "int",
      cases: 32,
      intro: "元音字母指 `a`、`e`、`i`、`o`、`u`。给定一个非空的字符串数组 `strs`，先统计每个单词里的元音个数，再按元音个数分组。返回**元音个数最多**的那一组里有多少个单词。",
      constraints: ["1 <= strs.length <= 50", "1 <= strs[i].length <= 8", "strs[i] 只含小写字母"],
      notes: ["ae 有 2 个元音、bcd 有 0 个、iou 有 3 个，最多的一组只有 iou 一个单词。", "ab 有 1 个元音，它是唯一单词，所以答案是 1。", "abcd 和 efgh 都只有 1 个元音，最多的一组有 2 个单词。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const alpha = i % 3 === 0 ? "aei" : i % 3 === 1 ? "abcde" : "xyz";
        const out = [];
        for (let k = 0; k < n; k++) out.push(r.str(r.int(1, 8), alpha));
        return [out];
      },
      edges: [
        [["ae", "bcd", "iou"]],
        [["ab"]],
        [["abcd", "efgh"]],
        [["aaaa", "aa"]],
        [["xyz"]]
      ],
      cpp: `int max_vowel_group_size(vector<string>& strs) {
    // 元音集合用哈希表判断，避免直接做字符运算
    string V = "aeiou";
    map<char, int> isv;
    for (int k = 0; k < 5; k++) isv[V[k]] = 1;
    // 先找出出现过的最大元音个数
    int best = -1;
    for (auto& w : strs) {
        int c = 0;
        for (char ch : w) if (isv.count(ch)) c++;
        if (c > best) best = c;
    }
    // 再数元音个数等于 best 的单词有多少个
    int ans = 0;
    for (auto& w : strs) {
        int c = 0;
        for (char ch : w) if (isv.count(ch)) c++;
        if (c == best) ans++;
    }
    return ans;
}`,
      py: `def max_vowel_group_size(strs):
    # 元音个数：用集合判断字符是不是元音
    vowels = set("aeiou")
    counts = []
    for w in strs:
        c = 0
        for ch in w:
            if ch in vowels:
                c += 1
        counts.append(c)
    # 找到最大的元音个数，再数有几个单词属于这一组
    best = max(counts)
    ans = 0
    for c in counts:
        if c == best:
            ans += 1
    return ans`,
      idea: ["先把「元音个数」当作分组特征，算出每个单词的特征值。", "最大值就是元音个数最多的那组的特征，再统计有多少个单词等于这个特征值。"],
      time: "O(n * L)",
      space: "O(1)",
      methodName: "分组找最大"
    },

    /* ---------------- 8 ---------------- */
    {
      id: "hg-counts-by-sign",
      title: "按正负零分组的个数",
      difficulty: "简单",
      fn: "group_counts_by_sign",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums`，按元素的符号分成三组：负数、零、正数。返回长度为 3 的数组 `[负数个数, 零的个数, 正数个数]`。空数组返回 `[0, 0, 0]`。",
      constraints: ["0 <= nums.length <= 60", "-10^9 <= nums[i] <= 10^9"],
      notes: ["-1 是负数，0 是零，2 是正数，各组各 1 个。", "空数组三组都是 0。", "两个 0 都归到「零」这一组，所以是 0、2、0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 2 === 0) return [r.arr(n, -5, 5)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[-1, 0, 2]],
        [[]],
        [[0, 0]],
        [[-3, -2]],
        [[5]]
      ],
      cpp: `vector<int> group_counts_by_sign(vector<int>& nums) {
    // 三个计数器分别记负数、零、正数
    int neg = 0, zero = 0, pos = 0;
    for (int x : nums) {
        if (x < 0) neg++;
        else if (x == 0) zero++;
        else pos++;
    }
    vector<int> out;
    out.push_back(neg);
    out.push_back(zero);
    out.push_back(pos);
    return out;
}`,
      py: `def group_counts_by_sign(nums):
    # 三个计数器
    neg = zero = pos = 0
    for x in nums:
        if x < 0:
            neg += 1
        elif x == 0:
            zero += 1
        else:
            pos += 1
    return [neg, zero, pos]`,
      idea: ["符号分组只有三组，直接准备三个计数器。", "遍历一遍，按 `< 0`、`== 0`、`> 0` 分别累加，最后按题目顺序返回。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "三计数器"
    },

    /* ---------------- 9 ---------------- */
    {
      id: "hg-count-groups-by-frequency",
      title: "按出现次数分组后的组数",
      difficulty: "中等",
      fn: "count_groups_by_frequency",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`。先统计每个不同值各出现多少次，再把**出现次数相同**的值归为一组。返回一共有多少种不同的出现次数。空数组返回 `0`。",
      constraints: ["0 <= nums.length <= 60", "-10^9 <= nums[i] <= 10^9"],
      notes: ["值 1 出现 2 次、值 2 出现 1 次、值 3 出现 3 次，共有 2、1、3 三种次数，所以是 3 组。", "两个 5 都只算一个值，它出现 2 次，只有 1 种次数，返回 1。", "1、2、3 各出现 1 次，只有「出现 1 次」这一种情况，返回 1。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -5, 5)];
        if (i % 3 === 1) return [r.arr(n, 1, 3)];
        return [r.arr(n, -1000, 1000)];
      },
      edges: [
        [[1, 1, 2, 3, 3, 3]],
        [[5, 5]],
        [[1, 2, 3]],
        [[]],
        [[1, 1, 2, 2]]
      ],
      cpp: `int count_groups_by_frequency(vector<int>& nums) {
    // 第一张表：值 -> 出现次数
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    // 第二张表：出现次数本身作为分组键，记录哪些次数已经见过
    map<int, int> seenFreq;
    map<int, int> done;
    int groups = 0;
    for (int x : nums) {
        if (done.count(x)) continue;
        done[x] = 1;
        int f = cnt[x];
        if (seenFreq.count(f) == 0) {
            seenFreq[f] = 1;
            groups++;
        }
    }
    return groups;
}`,
      py: `def count_groups_by_frequency(nums):
    # 值 -> 出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    # 出现次数本身作为分组键
    freqs = set(cnt.values())
    return len(freqs)`,
      idea: ["这是「二次分组」：第一层按值统计出现次数，第二层按出现次数再分组。", "把每个值的出现次数放进集合，集合大小就是不同出现次数的种数。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "二次分组"
    },

    /* ---------------- 10 ---------------- */
    {
      id: "hg-frequency-histogram",
      title: "频次分布直方图",
      difficulty: "中等",
      fn: "frequency_histogram",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums`。先统计每个不同值的出现次数，再统计「出现次数分布」：返回一个数组，第 `k` 位（从 0 开始）等于**恰好出现 `k+1` 次**的不同值有多少个。数组长度等于最大出现次数。空数组返回空数组。",
      constraints: ["0 <= nums.length <= 60", "-10^9 <= nums[i] <= 10^9"],
      notes: ["值 1 出现 2 次、值 2 出现 1 次、值 3 出现 3 次：出现 1 次的有 1 个值、出现 2 次的有 1 个值、出现 3 次的有 1 个值，所以是 1、1、1。", "只有一个值，它出现 1 次，所以是 [1]。", "空数组没有频次分布，返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 2 === 0) return [r.arr(n, -5, 5)];
        return [r.arr(n, 1, 3)];
      },
      edges: [
        [[1, 1, 2, 3, 3, 3]],
        [[7]],
        [[]],
        [[1, 1, 2, 2]],
        [[1, 2, 3]]
      ],
      cpp: `vector<int> frequency_histogram(vector<int>& nums) {
    // 值 -> 出现次数；同时收集所有不同值
    map<int, int> cnt;
    vector<int> vals;
    for (int x : nums) {
        if (cnt.count(x) == 0) {
            cnt[x] = 0;
            vals.push_back(x);
        }
        cnt[x]++;
    }
    // 先找出最大出现次数，决定直方图长度
    int maxf = 0;
    for (int v : vals) if (cnt[v] > maxf) maxf = cnt[v];
    vector<int> hist;
    for (int k = 0; k < maxf; k++) hist.push_back(0);
    // 出现 f 次的值累加到 hist[f-1]
    for (int v : vals) hist[cnt[v] - 1]++;
    return hist;
}`,
      py: `def frequency_histogram(nums):
    # 值 -> 出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    if not cnt:
        return []
    # 直方图长度 = 最大出现次数
    maxf = max(cnt.values())
    hist = [0] * maxf
    for f in cnt.values():
        hist[f - 1] += 1
    return hist`,
      idea: ["先做第一层统计：每个值出现几次。", "再做第二层统计：出现 `f` 次的值有几个，记到直方图第 `f-1` 位；长度取最大出现次数。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "频次的频次"
    },

    /* ---------------- 11 ---------------- */
    {
      id: "hg-group-indices-by-value",
      title: "按值分组的下标列表",
      difficulty: "中等",
      fn: "group_indices_by_value",
      params: [["nums", "int[]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定整数数组 `nums`，按值分组。返回值是二维数组：按**值升序**排列各组，每组内部是该值出现的所有下标（升序）。空数组返回空数组。",
      constraints: ["0 <= nums.length <= 60", "-10^9 <= nums[i] <= 10^9"],
      notes: ["值 1 只在 1 出现，值 2 在 3 出现，值 3 在 0 和 2 出现，所以依次是 [1]、[3]、[0,2]。", "空数组没有任何值，返回空数组。", "两个 5 的下标是 0 和 1，组成一组 [0,1]。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 2 === 0) return [r.arr(n, -5, 5)];
        return [r.arr(n, -1000, 1000)];
      },
      edges: [
        [[3, 1, 3, 2]],
        [[]],
        [[5, 5]],
        [[2, 1]],
        [[-1, 0, -1]]
      ],
      cpp: `vector<vector<int>> group_indices_by_value(vector<int>& nums) {
    // 先收集出现过的值并排序，保证按值升序输出
    map<int, int> seen;
    vector<int> vals;
    for (int x : nums) {
        if (seen.count(x) == 0) {
            seen[x] = 1;
            vals.push_back(x);
        }
    }
    sort(vals.begin(), vals.end());
    // 对每个值扫一遍原数组，收集它的所有下标
    vector<vector<int>> out;
    for (int v : vals) {
        vector<int> cur;
        for (int k = 0; k < (int)nums.size(); k++) if (nums[k] == v) cur.push_back(k);
        out.push_back(cur);
    }
    return out;
}`,
      py: `def group_indices_by_value(nums):
    # 先收集不同值并排序
    vals = sorted(set(nums))
    # 对每个值扫一遍原数组收集下标
    out = []
    for v in vals:
        cur = []
        for k, x in enumerate(nums):
            if x == v:
                cur.append(k)
        out.append(cur)
    return out`,
      idea: ["分组键是「值本身」，输出要求按值升序。", "先把不同值排序，再对每个值扫描原数组收集下标；同一组内的下标天然升序。"],
      time: "O(n * u)",
      space: "O(n)",
      methodName: "值分组 + 下标收集"
    },

    /* ---------------- 12 ---------------- */
    {
      id: "hg-count-anagram-groups",
      title: "字母异位词分组的组数",
      difficulty: "中等",
      fn: "count_anagram_groups",
      params: [["strs", "string[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非空的字符串数组 `strs`（只含小写字母）。把互为**字母异位词**（字母种类和数量都完全相同）的字符串分到同一组。返回一共有多少个不同的组。",
      constraints: ["1 <= strs.length <= 50", "1 <= strs[i].length <= 8", "strs[i] 只含小写字母"],
      notes: ["eat、tea、ate 互为字母异位词；tan、nat 一组；bat 单独一组，共 3 组。", "只有一个字符串，自成一组。", "ab 和 ba 一组，所以只有 1 组。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const out = [];
        const alpha = i % 2 === 0 ? "abc" : "ab";
        for (let k = 0; k < n; k++) out.push(r.str(r.int(1, 8), alpha));
        return [out];
      },
      edges: [
        [["eat", "tea", "tan", "ate", "nat", "bat"]],
        [["a"]],
        [["ab", "ba"]],
        [["abc", "def"]],
        [["ab", "ab", "ba"]]
      ],
      cpp: `int count_anagram_groups(vector<string>& strs) {
    // 把「26 个字母各出现几次」展开成一个键字符串，同键即互为字母异位词
    string A = "abcdefghijklmnopqrstuvwxyz";
    map<char, int> idx;
    for (int k = 0; k < 26; k++) idx[A[k]] = k;
    map<string, int> seen;
    int groups = 0;
    for (auto& w : strs) {
        vector<int> c;
        for (int k = 0; k < 26; k++) c.push_back(0);
        for (char ch : w) c[idx[ch]]++;
        string key = "";
        for (int k = 0; k < 26; k++) {
            for (int t = 0; t < c[k]; t++) key.push_back(A[k]);
        }
        if (seen.count(key) == 0) {
            seen[key] = 1;
            groups++;
        }
    }
    return groups;
}`,
      py: `def count_anagram_groups(strs):
    # 用「字符排序后的串」当键，相同键互为字母异位词
    seen = set()
    for w in strs:
        key = ''.join(sorted(w))
        seen.add(key)
    return len(seen)`,
      idea: ["互为字母异位词的字符串，把字符排序后完全相同，所以可以用「排序后的串」当哈希键。", "用集合记录出现过的键，集合大小就是组数。"],
      time: "O(n * L log L)",
      space: "O(n * L)",
      methodName: "排序键分组"
    },

    /* ---------------- 13 ---------------- */
    {
      id: "hg-largest-anagram-group",
      title: "最大的字母异位词组",
      difficulty: "中等",
      fn: "largest_anagram_group_size",
      params: [["strs", "string[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非空的字符串数组 `strs`。把互为**字母异位词**的字符串分到同一组，返回**单词数量最多**的那一组里有多少个单词。",
      constraints: ["1 <= strs.length <= 50", "1 <= strs[i].length <= 8", "strs[i] 只含小写字母"],
      notes: ["eat、tea、ate 是互为字母异位词的一组，共 3 个单词，是最大的组。", "只有一个单词，最大的组就是它自己。", "ab 和 ba 构成一组，共 2 个单词。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const out = [];
        const alpha = i % 2 === 0 ? "ab" : "abc";
        for (let k = 0; k < n; k++) out.push(r.str(r.int(1, 6), alpha));
        return [out];
      },
      edges: [
        [["eat", "tea", "tan", "ate", "nat", "bat"]],
        [["a"]],
        [["ab", "ba"]],
        [["abc", "def"]],
        [["xx", "xx", "yy"]]
      ],
      cpp: `int largest_anagram_group_size(vector<string>& strs) {
    // 排序后的串当键，先统计每组的单词数
    string A = "abcdefghijklmnopqrstuvwxyz";
    map<char, int> idx;
    for (int k = 0; k < 26; k++) idx[A[k]] = k;
    map<string, int> cnt;
    for (auto& w : strs) {
        vector<int> c;
        for (int k = 0; k < 26; k++) c.push_back(0);
        for (char ch : w) c[idx[ch]]++;
        string key = "";
        for (int k = 0; k < 26; k++) {
            for (int t = 0; t < c[k]; t++) key.push_back(A[k]);
        }
        cnt[key]++;
    }
    // 再扫一遍，取最大的组大小
    int best = 0;
    for (auto& w : strs) {
        vector<int> c;
        for (int k = 0; k < 26; k++) c.push_back(0);
        for (char ch : w) c[idx[ch]]++;
        string key = "";
        for (int k = 0; k < 26; k++) {
            for (int t = 0; t < c[k]; t++) key.push_back(A[k]);
        }
        if (cnt[key] > best) best = cnt[key];
    }
    return best;
}`,
      py: `def largest_anagram_group_size(strs):
    # 排序后的串当键，统计每组的单词数
    cnt = {}
    for w in strs:
        key = ''.join(sorted(w))
        cnt[key] = cnt.get(key, 0) + 1
    return max(cnt.values())`,
      idea: ["用「排序后的串」当哈希键，统计每个键下有几个单词。", "组大小就是键对应的计数，取所有计数中的最大值。"],
      time: "O(n * L log L)",
      space: "O(n * L)",
      methodName: "排序键计数"
    },

    /* ---------------- 14 ---------------- */
    {
      id: "hg-anagram-group-sizes-sorted",
      title: "字母异位词各组大小排序",
      difficulty: "中等",
      fn: "anagram_group_sizes_sorted",
      params: [["strs", "string[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个非空的字符串数组 `strs`。先按**字母异位词**分组，然后返回一个数组：按每组中**字典序最小的单词**从小到大排列，依次给出每个组的单词个数。",
      constraints: ["1 <= strs.length <= 50", "1 <= strs[i].length <= 8", "strs[i] 只含小写字母"],
      notes: ["三组的最小单词分别是 ate、bat、nat，按字典序排好是 ate、bat、nat，对应组大小是 3、1、2。", "ab 和 ba 一组最小单词 ab，abc 单独一组最小单词 abc，所以是 2、1。", "只有一个单词，返回 [1]。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const out = [];
        const alpha = i % 2 === 0 ? "abc" : "ab";
        for (let k = 0; k < n; k++) out.push(r.str(r.int(1, 5), alpha));
        return [out];
      },
      edges: [
        [["eat", "tea", "tan", "ate", "nat", "bat"]],
        [["ab", "ba", "abc"]],
        [["a"]],
        [["ba", "ab"]],
        [["zzz", "zyz"]]
      ],
      cpp: `vector<int> anagram_group_sizes_sorted(vector<string>& strs) {
    // 排序后的串当键；记录每组单词数与该组字典序最小的单词
    string A = "abcdefghijklmnopqrstuvwxyz";
    map<char, int> idx;
    for (int k = 0; k < 26; k++) idx[A[k]] = k;
    map<string, int> cnt;
    map<string, string> minw;
    vector<string> keys;
    for (auto& w : strs) {
        vector<int> c;
        for (int k = 0; k < 26; k++) c.push_back(0);
        for (char ch : w) c[idx[ch]]++;
        string key = "";
        for (int k = 0; k < 26; k++) {
            for (int t = 0; t < c[k]; t++) key.push_back(A[k]);
        }
        if (cnt.count(key) == 0) {
            cnt[key] = 0;
            minw[key] = w;
            keys.push_back(key);
        } else if (w < minw[key]) minw[key] = w;
        cnt[key]++;
    }
    // 收集每组的「最小单词」与「组大小」
    vector<string> mins;
    vector<int> sizes;
    for (int k = 0; k < (int)keys.size(); k++) {
        mins.push_back(minw[keys[k]]);
        sizes.push_back(cnt[keys[k]]);
    }
    // 按最小单词字典序把两组信息一起排序
    int n = (int)mins.size();
    for (int i = 0; i < n; i++) {
        int m = i;
        for (int j = i + 1; j < n; j++) if (mins[j] < mins[m]) m = j;
        string tw = mins[i]; mins[i] = mins[m]; mins[m] = tw;
        int tf = sizes[i]; sizes[i] = sizes[m]; sizes[m] = tf;
    }
    return sizes;
}`,
      py: `def anagram_group_sizes_sorted(strs):
    # 排序后的串当键，记录每组大小与组内最小单词
    cnt = {}
    minw = {}
    for w in strs:
        key = ''.join(sorted(w))
        if key not in cnt:
            cnt[key] = 0
            minw[key] = w
        elif w < minw[key]:
            minw[key] = w
        cnt[key] += 1
    # 抽出「最小单词 + 组大小」，按最小单词排序后只留组大小
    pairs = sorted((minw[key], cnt[key]) for key in cnt)
    return [size for _, size in pairs]`,
      idea: ["哈希键用排序后的串，顺便记录每组字典序最小的单词与组内计数。", "把「最小单词」当作组的代表，按它排序后输出对应的组大小。"],
      time: "O(n * L log L + u log u)",
      space: "O(n * L)",
      methodName: "排序键 + 代表排序"
    },

    /* ---------------- 15 ---------------- */
    {
      id: "hg-anagram-first-words",
      title: "字母异位词各组的首词",
      difficulty: "中等",
      fn: "anagram_first_words",
      params: [["strs", "string[]"]],
      ret: "string[]",
      cases: 32,
      intro: "给定一个非空的字符串数组 `strs`。先按**字母异位词**分组，每组取组内**字典序最小**的单词作为该组的代表词。返回所有代表词，按字典序从小到大排列。",
      constraints: ["1 <= strs.length <= 50", "1 <= strs[i].length <= 8", "strs[i] 只含小写字母"],
      notes: ["三组的最小单词分别是 ate、bat、nat，按字典序输出就是 ate、bat、nat。", "ab 和 ba 一组取 ab，abc 单独一组取 abc，所以是 ab、abc。", "只有一个单词，它就是代表词。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const out = [];
        const alpha = i % 2 === 0 ? "abc" : "ab";
        for (let k = 0; k < n; k++) out.push(r.str(r.int(1, 5), alpha));
        return [out];
      },
      edges: [
        [["eat", "tea", "tan", "ate", "nat", "bat"]],
        [["ab", "ba", "abc"]],
        [["a"]],
        [["ba", "ab"]],
        [["cba", "abc", "bac"]]
      ],
      cpp: `vector<string> anagram_first_words(vector<string>& strs) {
    // 排序后的串当键，记录每组字典序最小的单词
    string A = "abcdefghijklmnopqrstuvwxyz";
    map<char, int> idx;
    for (int k = 0; k < 26; k++) idx[A[k]] = k;
    map<string, string> minw;
    vector<string> keys;
    for (auto& w : strs) {
        vector<int> c;
        for (int k = 0; k < 26; k++) c.push_back(0);
        for (char ch : w) c[idx[ch]]++;
        string key = "";
        for (int k = 0; k < 26; k++) {
            for (int t = 0; t < c[k]; t++) key.push_back(A[k]);
        }
        if (minw.count(key) == 0) {
            minw[key] = w;
            keys.push_back(key);
        } else if (w < minw[key]) minw[key] = w;
    }
    // 每组代表词收集起来，按字典序排序
    vector<string> out;
    for (int k = 0; k < (int)keys.size(); k++) out.push_back(minw[keys[k]]);
    int n = (int)out.size();
    for (int i = 0; i < n; i++) {
        int m = i;
        for (int j = i + 1; j < n; j++) if (out[j] < out[m]) m = j;
        string t = out[i]; out[i] = out[m]; out[m] = t;
    }
    return out;
}`,
      py: `def anagram_first_words(strs):
    # 排序后的串当键，记录每组最小单词
    minw = {}
    for w in strs:
        key = ''.join(sorted(w))
        if key not in minw or w < minw[key]:
            minw[key] = w
    return sorted(minw.values())`,
      idea: ["以「排序后的串」为哈希键分组，值维护组内字典序最小的单词。", "所有组的代表词再排一次序，就是题目要求的输出顺序。"],
      time: "O(n * L log L + u log u)",
      space: "O(n * L)",
      methodName: "排序键 + 代表词"
    },

    /* ---------------- 16 ---------------- */
    {
      id: "hg-count-anagram-matches",
      title: "与查询词互为字母异位词的个数",
      difficulty: "中等",
      fn: "count_anagram_matches",
      params: [["strs", "string[]"], ["word", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定字符串数组 `strs` 和一个查询词 `word`。返回 `strs` 中有多少个字符串与 `word` 互为**字母异位词**（字母种类和数量都完全相同）。",
      constraints: ["0 <= strs.length <= 50", "1 <= strs[i].length <= 8", "1 <= word.length <= 8", "所有字符串只含小写字母"],
      notes: ["eat、tea、eat 都与 ate 互为字母异位词，bat 不是，所以是 3。", "数组只有一个 a，查询词是 b，长度为 1 但字母不同，答案是 0。", "ab 与 ba 都与 ab 互为字母异位词，所以是 2。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const alpha = i % 2 === 0 ? "ab" : "abc";
        const out = [];
        for (let k = 0; k < n; k++) out.push(r.str(r.int(1, 6), alpha));
        let word;
        if (n > 0 && i % 3 !== 2) {
          const base = out[r.int(0, n - 1)];
          word = r.shuffle(Array.from(base)).join("");
        } else {
          word = r.str(r.int(1, 6), alpha);
        }
        return [out, word];
      },
      edges: [
        [["eat", "tea", "eat", "bat"], "ate"],
        [["a"], "b"],
        [["ab", "ba"], "ab"],
        [["abc", "def"], "xyz"],
        [["aa"], "aa"]
      ],
      cpp: `int count_anagram_matches(vector<string>& strs, string& word) {
    // 先把每个单词的字母计数展开成键，统计同键的单词数
    string A = "abcdefghijklmnopqrstuvwxyz";
    map<char, int> idx;
    for (int k = 0; k < 26; k++) idx[A[k]] = k;
    map<string, int> cnt;
    for (auto& w : strs) {
        vector<int> c;
        for (int k = 0; k < 26; k++) c.push_back(0);
        for (char ch : w) c[idx[ch]]++;
        string key = "";
        for (int k = 0; k < 26; k++) {
            for (int t = 0; t < c[k]; t++) key.push_back(A[k]);
        }
        cnt[key]++;
    }
    // 查询词也用同一个规则算键，查表即可
    vector<int> c;
    for (int k = 0; k < 26; k++) c.push_back(0);
    for (char ch : word) c[idx[ch]]++;
    string key = "";
    for (int k = 0; k < 26; k++) {
        for (int t = 0; t < c[k]; t++) key.push_back(A[k]);
    }
    if (cnt.count(key) == 0) return 0;
    return cnt[key];
}`,
      py: `def count_anagram_matches(strs, word):
    # 统计每个「字母排序键」下有多少单词
    cnt = {}
    for w in strs:
        key = ''.join(sorted(w))
        cnt[key] = cnt.get(key, 0) + 1
    # 查询词算同一个键，查表
    return cnt.get(''.join(sorted(word)), 0)`,
      idea: ["字母异位词的判定标准是「排序后的串相同」，所以可以先给每个单词建键并计数。", "查询词按同样规则求键，哈希表里这个键的计数就是答案（不存在就是 0）。"],
      time: "O(n * L log L + L log L)",
      space: "O(n * L)",
      methodName: "排序键 + 查表"
    },

    /* ---------------- 17 ---------------- */
    {
      id: "hg-mode-value",
      title: "数组中的众数",
      difficulty: "简单",
      fn: "mode_value",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "众数指出现次数最多的值。给定一个**非空**整数数组 `nums`，返回它的众数；如果出现次数最多的值不止一个，返回其中**最小**的那个。",
      constraints: ["1 <= nums.length <= 60", "-10^9 <= nums[i] <= 10^9"],
      notes: ["2 出现两次，比其他值都多，所以众数是 2。", "三个值都出现了 1 次，并列最多，取最小的 1。", "只有一个元素 5，它自然出现最多。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        if (i % 3 === 0) return [r.arr(n, -5, 5)];
        if (i % 3 === 1) return [r.arr(n, 1, 3)];
        return [r.arr(n, -1000, 1000)];
      },
      edges: [
        [[1, 2, 2, 3]],
        [[3, 1, 1, 2]],
        [[5]],
        [[-1, -1, 2, 2]],
        [[4, 4, 4]]
      ],
      cpp: `int mode_value(vector<int>& nums) {
    // 先统计每个值的出现次数
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    // 再扫一遍：次数更大就换，次数相同时取更小的值
    int bestf = -1, bestv = 0;
    for (int x : nums) {
        int f = cnt[x];
        if (f > bestf || (f == bestf && x < bestv)) {
            bestf = f;
            bestv = x;
        }
    }
    return bestv;
}`,
      py: `def mode_value(nums):
    # 统计出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    # 出现次数更大就换；并列时保留更小的值
    bestf = -1
    bestv = 0
    for x in nums:
        f = cnt[x]
        if f > bestf or (f == bestf and x < bestv):
            bestf = f
            bestv = x
    return bestv`,
      idea: ["第一遍统计每个值出现了几次。", "第二遍按原数组顺序比较：次数更大就替换答案，次数相同则选更小的值，保证并列时结果唯一。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "频次表 + 比较"
    },

    /* ---------------- 18 ---------------- */
    {
      id: "hg-all-mode-values",
      title: "数组中全部的众数",
      difficulty: "中等",
      fn: "all_mode_values",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个**非空**整数数组 `nums`，找出所有出现次数等于「最高出现次数」的不同值（可能不止一个），按**升序**返回它们。",
      constraints: ["1 <= nums.length <= 60", "-10^9 <= nums[i] <= 10^9"],
      notes: ["2 出现两次，是唯一出现次数最多的值，返回 [2]。", "1 和 2 都出现了两次，并列最多，升序返回 [1,2]。", "只有一个元素 5，返回 [5]。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        if (i % 3 === 0) return [r.arr(n, -5, 5)];
        if (i % 3 === 1) return [r.arr(n, 1, 3)];
        return [r.arr(n, -1000, 1000)];
      },
      edges: [
        [[1, 2, 2, 3]],
        [[1, 1, 2, 2]],
        [[5]],
        [[-1, -1, 2, 2, 2]],
        [[4, 4, 4]]
      ],
      cpp: `vector<int> all_mode_values(vector<int>& nums) {
    // 统计频次，并求出最高频次
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    int bestf = 0;
    for (int x : nums) if (cnt[x] > bestf) bestf = cnt[x];
    // 收集所有频次等于最高频次的不同值（用 seen 防止重复收集）
    map<int, int> seen;
    vector<int> out;
    for (int x : nums) {
        if (seen.count(x) == 0) {
            seen[x] = 1;
            if (cnt[x] == bestf) out.push_back(x);
        }
    }
    sort(out.begin(), out.end());
    return out;
}`,
      py: `def all_mode_values(nums):
    # 统计频次并求最高频次
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    bestf = max(cnt.values())
    # 收集所有达到最高频次的不同值，再升序
    out = [x for x in cnt if cnt[x] == bestf]
    return sorted(out)`,
      idea: ["先统计频次，求出最高频次是多少。", "再遍历每个不同值，把频次等于最高频次的收集起来，最后升序排序。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "频次表 + 收集"
    },

    /* ---------------- 19 ---------------- */
    {
      id: "hg-count-groups-by-distinct-letters",
      title: "按不同字母个数分组的组数",
      difficulty: "简单",
      fn: "count_groups_by_distinct_letters",
      params: [["strs", "string[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非空的字符串数组 `strs`（只含小写字母）。统计每个单词里出现了多少种**不同的字母**（例如 `aab` 有 a、b 两种），把个数相同的单词分成一组，返回一共有多少种不同的个数。",
      constraints: ["1 <= strs.length <= 50", "1 <= strs[i].length <= 8", "strs[i] 只含小写字母"],
      notes: ["aa 只有 a 一种字母，ab 有 a、b 两种，abc 有三种，一共 3 组。", "只有一个单词，只有一种「不同字母个数」，返回 1。", "aab 和 abb 都有 a、b 两种不同字母，同属一组，所以是 1 组。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const out = [];
        const alpha = i % 2 === 0 ? "abc" : i % 3 === 0 ? "ab" : "abcdefgh";
        for (let k = 0; k < n; k++) out.push(r.str(r.int(1, 8), alpha));
        return [out];
      },
      edges: [
        [["aa", "ab", "abc"]],
        [["abc"]],
        [["aab", "abb"]],
        [["aaa", "bbb"]],
        [["ab", "cd", "efg"]]
      ],
      cpp: `int count_groups_by_distinct_letters(vector<string>& strs) {
    // 字母索引表：把字符换算成 0~25 的计数下标
    string A = "abcdefghijklmnopqrstuvwxyz";
    map<char, int> idx;
    for (int k = 0; k < 26; k++) idx[A[k]] = k;
    // 分组键是「不同字母个数」，用哈希集合去重后数个数
    map<int, int> seen;
    int groups = 0;
    for (auto& w : strs) {
        vector<int> c;
        for (int k = 0; k < 26; k++) c.push_back(0);
        for (char ch : w) c[idx[ch]]++;
        int kinds = 0;
        for (int k = 0; k < 26; k++) if (c[k] > 0) kinds++;
        if (seen.count(kinds) == 0) {
            seen[kinds] = 1;
            groups++;
        }
    }
    return groups;
}`,
      py: `def count_groups_by_distinct_letters(strs):
    # 每个单词的不同字母个数
    kinds = set()
    for w in strs:
        kinds.add(len(set(w)))
    # 不同「字母种数」有几种，就是几组
    return len(kinds)`,
      idea: ["分组特征是「单词里不同字母的种数」，可以用集合直接算出每个单词的特征值。", "把所有特征值放进哈希集合去重，集合大小就是组数。"],
      time: "O(n * L)",
      space: "O(n)",
      methodName: "不同字母种数去重"
    },

    /* ---------------- 20 ---------------- */
    {
      id: "hg-mode-frequency",
      title: "众数出现了多少次",
      difficulty: "简单",
      fn: "mode_frequency",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非空**整数数组 `nums`，先找出众数（出现次数最多的值），返回它出现的次数，也就是数组中的**最高出现频次**。",
      constraints: ["1 <= nums.length <= 60", "-10^9 <= nums[i] <= 10^9"],
      notes: ["2 出现两次最多，所以答案是 2。", "1 和 2 都出现两次，最高频次仍是 2。", "只有一个元素，最高频次是 1。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        if (i % 3 === 0) return [r.arr(n, -5, 5)];
        if (i % 3 === 1) return [r.arr(n, 1, 3)];
        return [r.arr(n, -1000, 1000)];
      },
      edges: [
        [[1, 2, 2, 3]],
        [[1, 1, 2, 2]],
        [[5]],
        [[4, 4, 4, 1]],
        [[-1, 2]]
      ],
      cpp: `int mode_frequency(vector<int>& nums) {
    // 统计频次后取最大值即可
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    int best = 0;
    for (int x : nums) if (cnt[x] > best) best = cnt[x];
    return best;
}`,
      py: `def mode_frequency(nums):
    # 统计频次后取最大值
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    return max(cnt.values())`,
      idea: ["众数的出现次数就是所有值的出现次数里的最大值。", "统计每个值的频次后，直接取最大频次。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "频次取最大"
    },

    /* ---------------- 21 ---------------- */
    {
      id: "hg-count-values-at-max-frequency",
      title: "达到最高频次的不同值个数",
      difficulty: "中等",
      fn: "count_values_at_max_frequency",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非空**整数数组 `nums`，先求出最高出现频次，再返回**出现次数恰好等于最高频次**的不同值有多少个。",
      constraints: ["1 <= nums.length <= 60", "-10^9 <= nums[i] <= 10^9"],
      notes: ["2 出现两次最多，只有它自己达到最高频次，所以是 1。", "1 和 2 都出现两次并列最高，所以是 2。", "只有一个元素，它是唯一达到最高频次的值，返回 1。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        if (i % 3 === 0) return [r.arr(n, -5, 5)];
        if (i % 3 === 1) return [r.arr(n, 1, 3)];
        return [r.arr(n, -1000, 1000)];
      },
      edges: [
        [[1, 2, 2, 3]],
        [[1, 1, 2, 2]],
        [[5]],
        [[4, 4, 4, 1]],
        [[1, 1, 2, 2, 3]]
      ],
      cpp: `int count_values_at_max_frequency(vector<int>& nums) {
    // 统计频次并求最高频次
    map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    int bestf = 0;
    for (int x : nums) if (cnt[x] > bestf) bestf = cnt[x];
    // 统计频次等于最高频次的不同值个数
    map<int, int> seen;
    int ans = 0;
    for (int x : nums) {
        if (seen.count(x) == 0) {
            seen[x] = 1;
            if (cnt[x] == bestf) ans++;
        }
    }
    return ans;
}`,
      py: `def count_values_at_max_frequency(nums):
    # 统计频次并求最高频次
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    bestf = max(cnt.values())
    return sum(1 for x in cnt if cnt[x] == bestf)`,
      idea: ["这是「众数」的计数版本：不关心具体是哪个值，只关心并列最多的值有几个。", "统计频次、求出最大值，再数一遍有多少个不同值的频次等于它。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "频次统计"
    },

    /* ---------------- 22 ---------------- */
    {
      id: "hg-top-k-frequent-strings",
      title: "高频字符串的前 k 个",
      difficulty: "困难",
      fn: "top_k_frequent_strings",
      params: [["strs", "string[]"], ["k", "int"]],
      ret: "string[]",
      cases: 32,
      intro: "给定非空字符串数组 `strs` 和整数 `k`（`1 <= k <= 不同字符串个数`）。返回出现次数最多的 `k` 个不同字符串：先按出现次数**从高到低**排，次数相同的按**字典序升序**排。",
      constraints: ["1 <= strs.length <= 50", "1 <= strs[i].length <= 4", "strs[i] 只含小写字母", "1 <= k <= 不同字符串个数"],
      notes: ["ab 出现两次排第一；cd 和 ef 各一次，字典序 cd 更小，所以前两个是 ab、cd。", "只有 x 一个不同字符串，k=1 时返回 x。", "a 和 b 都出现两次并列，按字典序 a 在前，所以返回 a、b。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const out = [];
        const alpha = i % 2 === 0 ? "abc" : "ab";
        for (let k = 0; k < n; k++) out.push(r.str(r.int(1, 3), alpha));
        const distinct = new Set(out).size;
        const k = r.int(1, distinct);
        return [out, k];
      },
      edges: [
        [["ab", "cd", "ab", "ef"], 2],
        [["x"], 1],
        [["b", "a", "b", "a", "c"], 2],
        [["aa", "bb", "cc"], 2],
        [["ccc", "ccc"], 1]
      ],
      cpp: `vector<string> top_k_frequent_strings(vector<string>& strs, int k) {
    // 按不同字符串建立「字符串 -> 出现次数」表，并维护一份去重列表
    map<string, int> posIdx;
    vector<string> keys;
    vector<int> freqs;
    for (auto& w : strs) {
        if (posIdx.count(w) == 0) {
            posIdx[w] = (int)keys.size();
            keys.push_back(w);
            freqs.push_back(0);
        }
        int p = posIdx[w];
        freqs[p]++;
    }
    // 按「次数降序、字典序升序」手写选择排序
    int n = (int)keys.size();
    for (int i = 0; i < n; i++) {
        int m = i;
        for (int j = i + 1; j < n; j++) {
            if (freqs[j] > freqs[m] || (freqs[j] == freqs[m] && keys[j] < keys[m])) m = j;
        }
        string tw = keys[i]; keys[i] = keys[m]; keys[m] = tw;
        int tf = freqs[i]; freqs[i] = freqs[m]; freqs[m] = tf;
    }
    vector<string> out;
    for (int i = 0; i < k; i++) out.push_back(keys[i]);
    return out;
}`,
      py: `def top_k_frequent_strings(strs, k):
    # 统计频次
    cnt = {}
    for w in strs:
        cnt[w] = cnt.get(w, 0) + 1
    # 按（次数降序，字典序升序）排序后取前 k 个
    ordered = sorted(cnt.keys(), key=lambda w: (-cnt[w], w))
    return ordered[:k]`,
      idea: ["先统计每个不同字符串的出现次数。", "把不同字符串按「次数降序，同次数按字典序升序」排好，取前 `k` 个。"],
      time: "O(n + u log u)",
      space: "O(u)",
      methodName: "频次 + 双关键字排序"
    },

    /* ---------------- 23 ---------------- */
    {
      id: "hg-top-k-frequent-values",
      title: "频次最高的前 k 个整数",
      difficulty: "困难",
      fn: "top_k_frequent_values",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定非空整数数组 `nums` 和整数 `k`（`1 <= k <= 不同值个数`）。返回出现次数最多的 `k` 个不同整数：先按出现次数**从高到低**排，次数相同的按**数值升序**排。",
      constraints: ["1 <= nums.length <= 60", "1 <= k <= 不同值个数", "-10^9 <= nums[i] <= 10^9"],
      notes: ["2 出现两次排第一；1 和 3 各一次，数值更小的是 1，所以是 2、1。", "只有 5 一个不同值，k=1 时返回 5。", "1 和 2 都出现两次并列，按数值升序返回 1、2。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const nums = i % 2 === 0 ? r.arr(n, -5, 5) : r.arr(n, 1, 3);
        const distinct = new Set(nums).size;
        const k = r.int(1, distinct);
        return [nums, k];
      },
      edges: [
        [[1, 2, 2, 3], 2],
        [[5], 1],
        [[1, 1, 2, 2], 2],
        [[3, 3, 3, 1], 1],
        [[-1, 0, -1], 1]
      ],
      cpp: `vector<int> top_k_frequent_values(vector<int>& nums, int k) {
    // 不同值列表 + 对应频次，用哈希表记录每个值在列表里的位置
    map<int, int> posIdx;
    vector<int> keys;
    vector<int> freqs;
    for (int x : nums) {
        if (posIdx.count(x) == 0) {
            posIdx[x] = (int)keys.size();
            keys.push_back(x);
            freqs.push_back(0);
        }
        int p = posIdx[x];
        freqs[p]++;
    }
    // 按「次数降序、数值升序」手写选择排序
    int n = (int)keys.size();
    for (int i = 0; i < n; i++) {
        int m = i;
        for (int j = i + 1; j < n; j++) {
            if (freqs[j] > freqs[m] || (freqs[j] == freqs[m] && keys[j] < keys[m])) m = j;
        }
        int tk = keys[i]; keys[i] = keys[m]; keys[m] = tk;
        int tf = freqs[i]; freqs[i] = freqs[m]; freqs[m] = tf;
    }
    vector<int> out;
    for (int i = 0; i < k; i++) out.push_back(keys[i]);
    return out;
}`,
      py: `def top_k_frequent_values(nums, k):
    # 统计频次
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    # 按（次数降序，数值升序）排序后取前 k 个
    ordered = sorted(cnt.keys(), key=lambda x: (-cnt[x], x))
    return ordered[:k]`,
      idea: ["先统计每个不同值的出现次数。", "按「次数降序，同次数数值升序」排序，取前 `k` 个不同值。"],
      time: "O(n + u log u)",
      space: "O(u)",
      methodName: "频次 + 双关键字排序"
    },

    /* ---------------- 24 ---------------- */
    {
      id: "hg-mode-of-lengths",
      title: "出现次数最多的字符串长度",
      difficulty: "中等",
      fn: "mode_of_lengths",
      params: [["strs", "string[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非空的字符串数组 `strs`，按字符串长度分组，返回**单词数最多**的那个长度组的长度。如果有多个长度并列最多，返回**较小**的那个长度。",
      constraints: ["1 <= strs.length <= 50", "1 <= strs[i].length <= 8", "strs[i] 只含小写字母"],
      notes: ["长度 1 有 1 个单词，长度 2 有 2 个单词，最多的是长度 2。", "只有一个单词，它长度为 3，所以答案是 3。", "三个长度各出现一次，并列最多，取较小的长度 1。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const out = [];
        const alpha = i % 2 === 0 ? "ab" : "abc";
        for (let k = 0; k < n; k++) out.push(r.str(r.int(1, 8), alpha));
        return [out];
      },
      edges: [
        [["a", "bb", "cc"]],
        [["abc"]],
        [["a", "bb", "ccc"]],
        [["aa", "bb", "ccc"]],
        [["x", "yy", "z"]]
      ],
      cpp: `int mode_of_lengths(vector<string>& strs) {
    // 长度 -> 单词数
    map<int, int> cnt;
    for (auto& w : strs) cnt[(int)w.size()]++;
    // 再扫一遍：数量更大就换；并列时取更小的长度
    int bestf = -1, bestL = 0;
    for (auto& w : strs) {
        int L = (int)w.size();
        int f = cnt[L];
        if (f > bestf || (f == bestf && L < bestL)) {
            bestf = f;
            bestL = L;
        }
    }
    return bestL;
}`,
      py: `def mode_of_lengths(strs):
    # 长度 -> 单词数
    cnt = {}
    for w in strs:
        L = len(w)
        cnt[L] = cnt.get(L, 0) + 1
    # 数量更大就换；并列取更小的长度
    bestf = -1
    bestL = 0
    for w in strs:
        L = len(w)
        f = cnt[L]
        if f > bestf or (f == bestf and L < bestL):
            bestf = f
            bestL = L
    return bestL`,
      idea: ["先用哈希表统计每个长度组有多少个单词。", "再按原数组扫一遍：组内单词数更大就更新答案，并列时保留更小的长度。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "长度频次 + 比较"
    },

    /* ---------------- 25 ---------------- */
    {
      id: "hg-top-k-least-frequent-values",
      title: "频次最低的前 k 个整数",
      difficulty: "困难",
      fn: "top_k_least_frequent_values",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定非空整数数组 `nums` 和整数 `k`（`1 <= k <= 不同值个数`）。返回出现次数最少的 `k` 个不同整数：先按出现次数**从低到高**排，次数相同的按**数值升序**排。",
      constraints: ["1 <= nums.length <= 60", "1 <= k <= 不同值个数", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1 出现两次，2 和 3 各一次，次数最低的是 2、3，按数值升序返回 2、3。", "只有 5 一个不同值，k=1 时返回 5。", "1 和 2 都出现两次并列最低，按数值升序返回 1、2。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const nums = i % 2 === 0 ? r.arr(n, -5, 5) : r.arr(n, 1, 3);
        const distinct = new Set(nums).size;
        const k = r.int(1, distinct);
        return [nums, k];
      },
      edges: [
        [[1, 1, 2, 3], 2],
        [[5], 1],
        [[1, 1, 2, 2], 2],
        [[4, 4, 4, 1, 1], 1],
        [[-1, 0, -1, 0], 2]
      ],
      cpp: `vector<int> top_k_least_frequent_values(vector<int>& nums, int k) {
    // 不同值列表 + 对应频次
    map<int, int> posIdx;
    vector<int> keys;
    vector<int> freqs;
    for (int x : nums) {
        if (posIdx.count(x) == 0) {
            posIdx[x] = (int)keys.size();
            keys.push_back(x);
            freqs.push_back(0);
        }
        int p = posIdx[x];
        freqs[p]++;
    }
    // 按「次数升序、数值升序」手写选择排序
    int n = (int)keys.size();
    for (int i = 0; i < n; i++) {
        int m = i;
        for (int j = i + 1; j < n; j++) {
            if (freqs[j] < freqs[m] || (freqs[j] == freqs[m] && keys[j] < keys[m])) m = j;
        }
        int tk = keys[i]; keys[i] = keys[m]; keys[m] = tk;
        int tf = freqs[i]; freqs[i] = freqs[m]; freqs[m] = tf;
    }
    vector<int> out;
    for (int i = 0; i < k; i++) out.push_back(keys[i]);
    return out;
}`,
      py: `def top_k_least_frequent_values(nums, k):
    # 统计频次
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    # 按（次数升序，数值升序）排序后取前 k 个
    ordered = sorted(cnt.keys(), key=lambda x: (cnt[x], x))
    return ordered[:k]`,
      idea: ["先统计每个不同值的出现次数。", "按「次数升序，同次数数值升序」排序，取前 `k` 个不同值。"],
      time: "O(n + u log u)",
      space: "O(u)",
      methodName: "频次 + 双关键字排序"
    }
  ]
};
