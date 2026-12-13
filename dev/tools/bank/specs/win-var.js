/* 喵站 · 题库 spec · 滑动窗口 · 变长窗口 25 题
 *
 * 出题口径见 dev/tools/bank/README.md。本份覆盖变长滑动窗口的一批经典任务：
 * 无重复字符的最长子串、最多 / 恰好 K 个不同字符的最长子串、替换后最长重复字符、
 * 和至少为目标的最短子数组、和不超过限制的最长子数组、最长连续 1、最多删一个元素的
 * 最长连续 1、乘积小于 K 的子数组个数、极差受限的最长窗口、恰好 / 至多 K 种整数的
 * 子数组计数、最小覆盖子串、和为定值的滑动窗口、最多 K 个奇数 / 元音 / 1 的窗口、
 * 至少 K 个重复字符的最长子串、覆盖所有种类的最短子数组等。
 *
 * 每道题都给了 C++ 与 Python 两份独立实现、同一算法口径；check.js 会逐条交叉验证。
 */
module.exports = {
  topic: "滑动窗口",
  problems: [
    /* ==================== 1. 无重复字符的最长子串长度 ==================== */
    {
      id: "wv-longest-unique-len",
      title: "无重复字符的最长子串长度",
      difficulty: "中等",
      fn: "longest_unique_len",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，返回其中**不含重复字符**的最长连续子串的长度。空串返回 `0`。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      points: ["用左右两个指针维护一个「无重复字符」的窗口，右指针每走一步就更新一次答案。"],
      notes: ["最长的是 \"abc\"，长度 3。", "全是 b，最长无重复子串长度是 1。", "空串没有字符，长度是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const mode = i % 3;
        if (mode === 0) return [r.str(n, "ab")];
        if (mode === 1) return [r.str(n, "abcde")];
        return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["abcabcbb"],
        ["bbbbb"],
        [""],
        ["pwwkew"],
        ["abcdef"]
      ],
      cpp: `int longest_unique_len(string& s) {
    // last[c] 记录字符 c 上一次出现的下标，left 是无重复窗口的左端
    vector<int> last(128, -1);
    int left = 0;
    int best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        int c = (int)s[right];
        if (last[c] >= left) left = last[c] + 1;
        last[c] = right;
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}`,
      py: `def longest_unique_len(s):
    # last 记录每个字符上次出现的位置；左端遇到重复时跳到重复字符的下一格
    last = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        if right - left + 1 > best:
            best = right - left + 1
    return best`,
      idea: ["维护一个左右指针框住的窗口，保证窗口内字符互不相同。", "右指针每次右移后，如果新字符上次出现的位置还在窗口里，就把左指针挪到那个位置右边；每步用窗口长度更新答案。"],
      time: "O(n)",
      space: "O(|Σ|)",
      methodName: "左右指针 + 最后位置表"
    },

    /* ==================== 2. 无重复字符的最长子串本身 ==================== */
    {
      id: "wv-longest-unique-str",
      title: "无重复字符的最长子串本身",
      difficulty: "中等",
      fn: "longest_unique_substr",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，返回其中**不含重复字符**的最长连续子串。如果有多个长度相同的最长子串，返回**最早出现**的那一个。空串返回空串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      notes: ["最长的无重复子串是 \"abc\"，长度 3，也是最早出现的那一个。", "全是 b，最长无重复子串就是单个 \"b\"。", "空串里没有任何字符，返回空串。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const mode = i % 3;
        if (mode === 0) return [r.str(n, "abc")];
        if (mode === 1) return [r.str(n, "abcdef")];
        return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["abcabcbb"],
        ["bbbbb"],
        [""],
        ["pwwkew"],
        ["abba"]
      ],
      cpp: `string longest_unique_substr(string& s) {
    // 和求长度一样维护窗口，长度严格变大时才记下起点，保证并列时取最早的那个
    vector<int> last(128, -1);
    int left = 0, bestLen = 0, bestStart = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        int c = (int)s[right];
        if (last[c] >= left) left = last[c] + 1;
        last[c] = right;
        int len = right - left + 1;
        if (len > bestLen) {
            bestLen = len;
            bestStart = left;
        }
    }
    return s.substr(bestStart, bestLen);
}`,
      py: `def longest_unique_substr(s):
    # 维护无重复窗口；只有长度严格变大才记录起点，并列时保留先出现的
    last = {}
    left = 0
    best_len = 0
    best_start = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        length = right - left + 1
        if length > best_len:
            best_len = length
            best_start = left
    return s[best_start:best_start + best_len]`,
      idea: ["窗口内始终无重复字符，右指针不断扩张。", "窗口长度超过历史最优时才更新最佳起点；因为长度相同不出新答案，并列时自然留下最早出现的那一个。最后按起点和长度切出子串。"],
      time: "O(n)",
      space: "O(|Σ|)",
      methodName: "窗口 + 记录起点"
    },

    /* ==================== 3. 最多 K 个不同字符的最长子串长度 ==================== */
    {
      id: "wv-longest-k-distinct-len",
      title: "最多 K 个不同字符的最长子串长度",
      difficulty: "中等",
      fn: "longest_k_distinct_len",
      params: [["s", "string"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s` 和一个正整数 `k`，返回其中**不同字符种数不超过** `k` 的最长连续子串的长度。若 `s` 为空则返回 `0`。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母", "1 <= k <= 10"],
      notes: ["k = 2 时 \"ece\" 含 e、c 两种字符，长度 3。", "只有一个字符且 k = 1，整串都合规，长度 2。", "\"abcba\" 在 k = 1 时只能取单个字符，长度 1。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const alpha = i % 3 === 0 ? "ab" : (i % 3 === 1 ? "abcde" : "abcdefghij");
        const k = r.int(1, Math.min(6, alpha.length + 2));
        return [r.str(n, alpha), k];
      },
      edges: [
        ["eceba", 2],
        ["aa", 1],
        ["abcba", 1],
        ["a", 1],
        ["abcd", 4]
      ],
      cpp: `int longest_k_distinct_len(string& s, int k) {
    // 窗口内不同字符数不超过 k；一旦超过就不断从左边踢字符
    vector<int> freq(128, 0);
    int distinct = 0, left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        int c = (int)s[right];
        if (freq[c] == 0) distinct++;
        freq[c]++;
        while (distinct > k) {
            int d = (int)s[left];
            freq[d]--;
            if (freq[d] == 0) distinct--;
            left++;
        }
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}`,
      py: `def longest_k_distinct_len(s, k):
    # 窗口内不同字符数不超过 k；超过就收缩左端
    freq = {}
    distinct = 0
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if freq.get(ch, 0) == 0:
            distinct += 1
        freq[ch] = freq.get(ch, 0) + 1
        while distinct > k:
            old = s[left]
            freq[old] -= 1
            if freq[old] == 0:
                distinct -= 1
            left += 1
        if right - left + 1 > best:
            best = right - left + 1
    return best`,
      idea: ["滑动窗口维护窗口内每种字符的出现次数与不同字符种数。", "右端加入字符后，如果种数超过 `k`，就反复从左边移除字符直到种数回到 `k` 以内；此时窗口就是右端固定的最长合法窗口。"],
      time: "O(n)",
      space: "O(|Σ|)",
      methodName: "滑窗 + 频次表"
    },

    /* ==================== 4. 恰好 K 个不同字符的最长子串长度 ==================== */
    {
      id: "wv-longest-exactly-k-distinct-len",
      title: "恰好 K 个不同字符的最长子串长度",
      difficulty: "中等",
      fn: "longest_exactly_k_distinct_len",
      params: [["s", "string"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s` 和一个正整数 `k`，返回其中**不同字符种数恰好等于** `k` 的最长连续子串的长度。不存在这样的子串时返回 `0`。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母", "1 <= k <= 8"],
      notes: ["\"ece\" 恰含 e、c 两种字符，长度 3。", "\"bcb\" 恰含 b、c 两种字符，长度 3。", "整串只有 a 一种字符，凑不出 2 种，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const alpha = i % 3 === 0 ? "ab" : (i % 3 === 1 ? "abc" : "abcde");
        const k = r.int(1, 4);
        return [r.str(n, alpha), k];
      },
      edges: [
        ["eceba", 2],
        ["abcba", 2],
        ["aa", 2],
        ["a", 1],
        ["abac", 2]
      ],
      cpp: `int longest_exactly_k_distinct_len(string& s, int k) {
    // 直接枚举左端点，向右扩展并维护频次；种数超过 k 就停
    int n = (int)s.size();
    int best = 0;
    for (int left = 0; left < n; left++) {
        vector<int> freq(128, 0);
        int distinct = 0;
        for (int right = left; right < n; right++) {
            int c = (int)s[right];
            if (freq[c] == 0) distinct++;
            freq[c]++;
            if (distinct > k) break;
            if (distinct == k && right - left + 1 > best) best = right - left + 1;
        }
    }
    return best;
}`,
      py: `def longest_exactly_k_distinct_len(s, k):
    # 枚举左端点，向右扩；种数超过 k 就停，等于 k 时更新答案
    best = 0
    n = len(s)
    for left in range(n):
        freq = {}
        distinct = 0
        for right in range(left, n):
            ch = s[right]
            if freq.get(ch, 0) == 0:
                distinct += 1
            freq[ch] = freq.get(ch, 0) + 1
            if distinct > k:
                break
            if distinct == k and right - left + 1 > best:
                best = right - left + 1
    return best`,
      idea: ["「恰好 k 种」不具备随时收缩的单调性，所以换一个角度：固定左端点，尽量向右扩。", "扩展过程中维护窗口内不同字符种数，超过 `k` 立刻停；等于 `k` 时用窗口长度更新答案。字符串很短，O(n²) 足够。"],
      time: "O(n^2)",
      space: "O(|Σ|)",
      methodName: "枚举左端点"
    },

    /* ==================== 5. 替换后最长重复字符 ==================== */
    {
      id: "wv-replace-longest-repeat",
      title: "替换后最长重复字符",
      difficulty: "中等",
      fn: "replace_longest_repeat",
      params: [["s", "string"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含大写字母的字符串 `s` 和一个非负整数 `k`，你最多可以把其中 `k` 个字符替换成任意其他大写字母。返回替换后**只含同一种字符**的最长连续子串的长度。",
      constraints: ["1 <= s.length <= 100", "s 只含大写字母", "0 <= k <= 20"],
      notes: ["把两个 B 换成 A 可以得到 AAAA，长度 4。", "把中间那个 B 换掉，可以连成 4 个 A 或 4 个 B，长度 4。", "只有一个 A，不需要替换，长度 1。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const alpha = i % 3 === 0 ? "AB" : (i % 3 === 1 ? "ABC" : "ABCD");
        const k = r.int(0, 6);
        return [r.str(n, alpha), k];
      },
      edges: [
        ["ABAB", 2],
        ["AABABBA", 1],
        ["A", 0],
        ["ABCD", 0],
        ["AAAA", 0]
      ],
      cpp: `int replace_longest_repeat(string& s, int k) {
    // 窗口长度 - 窗口内出现最多的字符频次 = 需要替换的个数，必须 <= k
    vector<int> freq(128, 0);
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        freq[(int)s[right]]++;
        while (true) {
            int maxFreq = 0;
            for (int c = (int)'A'; c <= (int)'Z'; c++) {
                if (freq[c] > maxFreq) maxFreq = freq[c];
            }
            if (right - left + 1 - maxFreq > k) {
                freq[(int)s[left]]--;
                left++;
            } else {
                break;
            }
        }
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}`,
      py: `def replace_longest_repeat(s, k):
    # 需要替换的字符数 = 窗口长度 - 窗口内最多的字符频次
    freq = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        freq[ch] = freq.get(ch, 0) + 1
        while True:
            max_freq = 0
            for v in freq.values():
                if v > max_freq:
                    max_freq = v
            if right - left + 1 - max_freq > k:
                old = s[left]
                freq[old] -= 1
                left += 1
            else:
                break
        if right - left + 1 > best:
            best = right - left + 1
    return best`,
      idea: ["一个窗口能变成全相同字符，当且仅当「窗口长度 - 出现次数最多的字符的频次」不超过 `k`。", "右端不断扩张；不满足条件时从左边踢字符，并重新统计窗口内的最大频次，直到条件成立，再用窗口长度更新答案。"],
      time: "O(n * |Σ|)",
      space: "O(|Σ|)",
      methodName: "滑窗 + 最大频次"
    },

    /* ==================== 6. 和至少为目标的最短子数组长度 ==================== */
    {
      id: "wv-min-subarray-at-least",
      title: "和至少为目标的最短子数组长度",
      difficulty: "中等",
      fn: "min_subarray_at_least",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**全是正整数**的数组 `nums` 和一个正整数 `target`，返回**元素之和至少为** `target` 的最短连续子数组的长度。不存在这样的子数组时返回 `0`。",
      constraints: ["1 <= nums.length <= 100", "1 <= nums[i] <= 100", "1 <= target <= 10000"],
      points: ["数组全是正数，所以窗口和随右端单调不减，可以用左右指针滑动求解。"],
      notes: ["最短窗口是 [4,3]，和为 7，长度 2。", "所有元素和只有 4，达不到 11，返回 0。", "单个 5 就满足，长度 1。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const nums = r.arr(n, 1, 100);
        let sum = 0;
        for (let k = 0; k < n; k++) sum += nums[k];
        const mode = i % 3;
        let target;
        if (mode === 0) target = r.int(1, Math.max(1, Math.floor(sum / 3)));
        else if (mode === 1) target = r.int(1, Math.max(1, sum));
        else target = sum + r.int(1, 500);
        return [nums, target];
      },
      edges: [
        [[2, 3, 1, 2, 4, 3], 7],
        [[1, 1, 1, 1], 11],
        [[5], 5],
        [[1, 4, 4], 4],
        [[10, 1, 1], 10]
      ],
      cpp: `int min_subarray_at_least(vector<int>& nums, int target) {
    // 右端扩张；窗口和 >= target 时，反复尝试去掉左边元素并记录更短的长度
    int n = (int)nums.size();
    int left = 0, best = n + 1;
    long long sum = 0;
    for (int right = 0; right < n; right++) {
        sum += nums[right];
        while (sum >= target) {
            int len = right - left + 1;
            if (len < best) best = len;
            sum -= nums[left];
            left++;
        }
    }
    if (best == n + 1) return 0;
    return best;
}`,
      py: `def min_subarray_at_least(nums, target):
    # 右端扩张；和够了就收紧左端，找到以当前右端结尾的最短窗口
    n = len(nums)
    left = 0
    best = n + 1
    total = 0
    for right in range(n):
        total += nums[right]
        while total >= target:
            length = right - left + 1
            if length < best:
                best = length
            total -= nums[left]
            left += 1
    if best == n + 1:
        return 0
    return best`,
      idea: ["右指针把元素一个个加进窗口和。", "只要窗口和达到 `target`，就尽量把左指针往右挪，因为更短的窗口同样满足要求；每次收缩前用当前长度更新答案。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑窗收缩"
    },

    /* ==================== 7. 和至少为目标的最短子数组本身 ==================== */
    {
      id: "wv-min-subarray-at-least-arr",
      title: "和至少为目标的最短子数组本身",
      difficulty: "中等",
      fn: "min_subarray_at_least_arr",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个**全是正整数**的数组 `nums` 和一个正整数 `target`，返回**元素之和至少为** `target` 的最短连续子数组（按原数组顺序）。如果有多个长度相同的最短子数组，返回**最靠前**的那一个；不存在时返回空数组。",
      constraints: ["1 <= nums.length <= 100", "1 <= nums[i] <= 100", "1 <= target <= 10000"],
      notes: ["最短窗口 [4,3] 的和是 7，返回它本身。", "总和 4 小于 11，不存在这样的子数组，返回空数组。", "单个 5 就够，返回 [5]。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const nums = r.arr(n, 1, 100);
        let sum = 0;
        for (let k = 0; k < n; k++) sum += nums[k];
        const mode = i % 3;
        let target;
        if (mode === 0) target = r.int(1, Math.max(1, Math.floor(sum / 3)));
        else if (mode === 1) target = r.int(1, Math.max(1, sum));
        else target = sum + r.int(1, 500);
        return [nums, target];
      },
      edges: [
        [[2, 3, 1, 2, 4, 3], 7],
        [[1, 1, 1, 1], 11],
        [[5], 5],
        [[1, 4, 4], 4],
        [[2, 3, 1, 1, 1, 1], 6]
      ],
      cpp: `vector<int> min_subarray_at_least_arr(vector<int>& nums, int target) {
    // 滑窗找最短窗口；长度严格变短才更新，保证并列时留下最靠前的
    int n = (int)nums.size();
    int left = 0;
    long long sum = 0;
    int bestLen = n + 1, bestLeft = 0;
    for (int right = 0; right < n; right++) {
        sum += nums[right];
        while (sum >= target) {
            int len = right - left + 1;
            if (len < bestLen) {
                bestLen = len;
                bestLeft = left;
            }
            sum -= nums[left];
            left++;
        }
    }
    vector<int> out;
    if (bestLen == n + 1) return out;
    for (int k = bestLeft; k < bestLeft + bestLen; k++) out.push_back(nums[k]);
    return out;
}`,
      py: `def min_subarray_at_least_arr(nums, target):
    # 滑窗记录最短窗口的起点和长度；长度严格变短才更新，保证取最靠前的
    n = len(nums)
    left = 0
    total = 0
    best_len = n + 1
    best_left = 0
    for right in range(n):
        total += nums[right]
        while total >= target:
            length = right - left + 1
            if length < best_len:
                best_len = length
                best_left = left
            total -= nums[left]
            left += 1
    if best_len == n + 1:
        return []
    return nums[best_left:best_left + best_len]`,
      idea: ["还是右扩左收的滑窗，只是记录的是窗口的起点与长度。", "只有出现严格更短的窗口才更新；长度相同的窗口因为右端更靠后会被自然忽略，所以留下的总是最靠前的那个。最后一次按记录的区间切出子数组。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑窗 + 记录端点"
    },

    /* ==================== 8. 和不超过限制的最长子数组长度 ==================== */
    {
      id: "wv-longest-sum-at-most",
      title: "和不超过限制的最长子数组长度",
      difficulty: "中等",
      fn: "longest_sum_at_most",
      params: [["nums", "int[]"], ["limit", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非负整数**数组 `nums` 和一个非负整数 `limit`，返回**元素之和不超过** `limit` 的最长连续子数组的长度。空数组或没有合法窗口时返回 `0`。",
      constraints: ["0 <= nums.length <= 100", "0 <= nums[i] <= 100", "0 <= limit <= 1000"],
      notes: ["窗口 [1,2] 或 [2,3] 的和都不超过 5，最长长度 2。", "三个 0 加起来还是 0，全取，长度 3。", "5 单独就超过 4，一个元素都放不进窗口，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const nums = r.arr(n, 0, i % 3 === 0 ? 5 : 20);
        const limit = r.int(0, 200);
        return [nums, limit];
      },
      edges: [
        [[1, 2, 3, 4], 5],
        [[0, 0, 0], 0],
        [[5], 4],
        [[1, 1, 1, 1], 3],
        [[100, 2, 3], 0]
      ],
      cpp: `int longest_sum_at_most(vector<int>& nums, int limit) {
    // 非负数组：窗口和超过 limit 就收缩左端，收缩到合法后窗口长度即候选答案
    int left = 0, best = 0;
    long long sum = 0;
    for (int right = 0; right < (int)nums.size(); right++) {
        sum += nums[right];
        while (sum > limit) {
            sum -= nums[left];
            left++;
        }
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}`,
      py: `def longest_sum_at_most(nums, limit):
    # 非负数组：和超过 limit 就从左边收，收到合法再用长度更新答案
    left = 0
    best = 0
    total = 0
    for right, x in enumerate(nums):
        total += x
        while total > limit:
            total -= nums[left]
            left += 1
        if right - left + 1 > best:
            best = right - left + 1
    return best`,
      idea: ["窗口和随着右端扩张只增不减，超过 `limit` 后只有收缩左端才能恢复合法。", "右指针每走一步，就把左指针收到窗口和不超过 `limit` 为止，此时的窗口是以该右端结尾的最长合法窗口。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑窗扩张"
    },

    /* ==================== 9. 最长连续 1 的个数 ==================== */
    {
      id: "wv-max-consecutive-ones",
      title: "最长连续 1 的个数",
      difficulty: "简单",
      fn: "max_consecutive_ones",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含 `0` 和 `1` 的数组 `nums`，返回其中**连续 `1`** 组成的最长一段的长度。空数组返回 `0`。",
      constraints: ["0 <= nums.length <= 100", "nums[i] 是 0 或 1"],
      notes: ["中间三个 1 连在一起，最长长度 3。", "空数组没有 1，返回 0。", "只有一个 0，没有连续的 1，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, 0, 1)];
        if (mode === 1) return [r.arr(n, 1, 1)];
        if (mode === 2) return [r.arr(n, 0, 0)];
        const v = [];
        while (v.length < n) {
          const bit = r.bool() ? 1 : 0;
          const len = Math.min(n - v.length, r.int(1, 10));
          for (let k = 0; k < len; k++) v.push(bit);
        }
        return [v];
      },
      edges: [
        [[1, 1, 0, 1, 1, 1]],
        [[]],
        [[0]],
        [[1, 1, 1]],
        [[1, 0, 1, 1, 1, 0, 1, 1]]
      ],
      cpp: `int max_consecutive_ones(vector<int>& nums) {
    // 一次遍历：遇到 1 就延长当前段，遇到 0 就把当前段清零
    int best = 0, cur = 0;
    for (int x : nums) {
        if (x == 1) {
            cur++;
            if (cur > best) best = cur;
        } else {
            cur = 0;
        }
    }
    return best;
}`,
      py: `def max_consecutive_ones(nums):
    # 一次遍历：遇到 1 延长当前段，遇到 0 清零
    best = 0
    cur = 0
    for x in nums:
        if x == 1:
            cur += 1
            if cur > best:
                best = cur
        else:
            cur = 0
    return best`,
      idea: ["维护「当前连续 1 的长度」与「历史最长」。", "碰到 1 就让当前长度加一并尝试刷新答案；碰到 0 就把当前长度清零。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },

    /* ==================== 10. 最多删一个元素的最长连续 1 个数 ==================== */
    {
      id: "wv-max-ones-after-delete",
      title: "最多删一个元素的最长连续 1 个数",
      difficulty: "中等",
      fn: "max_ones_after_delete",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含 `0` 和 `1` 的数组 `nums`，你**必须删除一个元素**（删除后剩下的部分保持原顺序拼接）。返回删除后数组中**最长连续 `1` 段**的长度。数组至少有一个元素。",
      constraints: ["1 <= nums.length <= 100", "nums[i] 是 0 或 1"],
      points: ["想一想：删除之后能得到的最长全 1 段，和「窗口内最多含一个 0」有什么关系。"],
      notes: ["删掉 0 之后得到三个连续的 1，长度 3。", "全是 1，必须删掉一个，剩下 2 个，长度 2。", "全是 0，删掉也凑不出 1，返回 0。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, 0, 1)];
        if (mode === 1) return [r.arr(n, 1, 1)];
        if (mode === 2) return [r.arr(n, 0, 0)];
        const v = [];
        while (v.length < n) {
          const bit = r.bool() ? 1 : 0;
          const len = Math.min(n - v.length, r.int(1, 8));
          for (let k = 0; k < len; k++) v.push(bit);
        }
        return [v];
      },
      edges: [
        [[1, 1, 0, 1]],
        [[1, 1, 1]],
        [[0, 0, 0]],
        [[1]],
        [[1, 0, 1, 1, 1]]
      ],
      cpp: `int max_ones_after_delete(vector<int>& nums) {
    // 窗口里最多含一个 0：删掉的就是这个 0；答案 = 最长合法窗口长度 - 1
    int n = (int)nums.size();
    int left = 0, zeros = 0, best = 0;
    for (int right = 0; right < n; right++) {
        if (nums[right] == 0) zeros++;
        while (zeros > 1) {
            if (nums[left] == 0) zeros--;
            left++;
        }
        if (right - left > best) best = right - left;
    }
    return best;
}`,
      py: `def max_ones_after_delete(nums):
    # 窗口里最多一个 0，删掉的正是它；答案 = 最长合法窗口长度 - 1
    left = 0
    zeros = 0
    best = 0
    for right, x in enumerate(nums):
        if x == 0:
            zeros += 1
        while zeros > 1:
            if nums[left] == 0:
                zeros -= 1
            left += 1
        if right - left > best:
            best = right - left
    return best`,
      idea: ["删除一个元素后能得到的全 1 段，等价于在一个「最多含一个 0」的窗口里删掉那个 0。", "用滑窗保证窗口内 0 的个数不超过 1；窗口长度减一就是删除后全 1 段的长度，取所有窗口里的最大者。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "最多一个 0 的窗口"
    },

    /* ==================== 11. 乘积小于 K 的子数组个数 ==================== */
    {
      id: "wv-count-product-less-k",
      title: "乘积小于 K 的子数组个数",
      difficulty: "中等",
      fn: "count_product_less_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个**全是正整数**的数组 `nums` 和一个正整数 `k`，统计**元素乘积严格小于** `k` 的连续子数组个数。",
      constraints: ["1 <= nums.length <= 60", "1 <= nums[i] <= 20", "1 <= k <= 1000"],
      points: ["乘积会很快变大，所以答案用 64 位整数接。"],
      notes: ["乘积小于 100 的子数组共 8 个。", "没有子数组的乘积能小于 1，返回 0。", "所有子数组的乘积都是 1，共 6 个。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const mode = i % 3;
        const hi = mode === 0 ? 3 : (mode === 1 ? 10 : 20);
        const nums = r.arr(n, 1, hi);
        const k = r.int(1, mode === 0 ? 20 : (mode === 1 ? 100 : 1000));
        return [nums, k];
      },
      edges: [
        [[10, 5, 2, 6], 100],
        [[1, 2, 3], 1],
        [[1, 1, 1], 2],
        [[2, 2, 2], 8],
        [[5], 5]
      ],
      cpp: `long long count_product_less_k(vector<int>& nums, int k) {
    // 正数乘积：窗口合法时，以 right 结尾的合法子数组数 = right - left + 1
    if (k <= 1) return 0;
    long long ans = 0;
    int left = 0;
    long long prod = 1;
    for (int right = 0; right < (int)nums.size(); right++) {
        prod *= nums[right];
        while (left <= right && prod >= k) {
            prod /= nums[left];
            left++;
        }
        ans += right - left + 1;
    }
    return ans;
}`,
      py: `def count_product_less_k(nums, k):
    # 正数乘积：窗口合法时，以 right 结尾的合法子数组数 = right - left + 1
    if k <= 1:
        return 0
    ans = 0
    left = 0
    prod = 1
    for right, x in enumerate(nums):
        prod *= x
        while left <= right and prod >= k:
            prod //= nums[left]
            left += 1
        ans += right - left + 1
    return ans`,
      idea: ["维护一个乘积小于 `k` 的窗口。", "右端乘进新元素后，如果乘积不再小于 `k`，就把左端元素除掉直到恢复合法。此时以右端结尾、左端从当前 `left` 到 `right` 的每个子数组都合法，一共 `right - left + 1` 个。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑窗 + 乘积除法"
    },

    /* ==================== 12. 绝对差不超过限制的最长子数组长度 ==================== */
    {
      id: "wv-longest-diff-at-most",
      title: "绝对差不超过限制的最长子数组长度",
      difficulty: "中等",
      fn: "longest_diff_at_most",
      params: [["nums", "int[]"], ["limit", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和非负整数 `limit`，返回最长的连续子数组，使得子数组内**任意两个元素的绝对差都不超过** `limit`（等价于最大值减最小值不超过 `limit`）。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 100", "0 <= limit <= 100"],
      notes: ["窗口 [2,4] 的极差是 2，[4,7] 的极差是 3，最长长度 2。", "窗口 [5,3,2] 的极差正好是 3，长度 3。", "全 0 的数组极差始终是 0，长度 3。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const nums = r.arr(n, 0, i % 2 === 0 ? 100 : 10);
        const limit = r.int(0, 30);
        return [nums, limit];
      },
      edges: [
        [[8, 2, 4, 7], 4],
        [[1, 5, 3, 2, 4], 3],
        [[0, 0, 0], 0],
        [[1, 2, 3], 0],
        [[5], 0]
      ],
      cpp: `int longest_diff_at_most(vector<int>& nums, int limit) {
    // 枚举左端点，向右扩展并维护窗口内最大值与最小值
    int n = (int)nums.size();
    int best = 0;
    for (int left = 0; left < n; left++) {
        int mn = nums[left], mx = nums[left];
        for (int right = left; right < n; right++) {
            if (nums[right] < mn) mn = nums[right];
            if (nums[right] > mx) mx = nums[right];
            if (mx - mn > limit) break;
            if (right - left + 1 > best) best = right - left + 1;
        }
    }
    return best;
}`,
      py: `def longest_diff_at_most(nums, limit):
    # 枚举左端点，向右扩展并维护窗口内最大值与最小值
    n = len(nums)
    best = 0
    for left in range(n):
        mn = nums[left]
        mx = nums[left]
        for right in range(left, n):
            if nums[right] < mn:
                mn = nums[right]
            if nums[right] > mx:
                mx = nums[right]
            if mx - mn > limit:
                break
            if right - left + 1 > best:
                best = right - left + 1
    return best`,
      idea: ["窗口内「任意两数之差不超过 limit」等价于「最大值 - 最小值 ≤ limit」。", "固定左端点向右扩展，随时更新窗口极值；极差一旦超限，再往右扩只会更大，于是直接换下一个左端点。数据规模不大，O(n²) 足够。"],
      time: "O(n^2)",
      space: "O(1)",
      challenge: "O(n)（单调队列维护窗口极值）",
      methodName: "枚举左端点维护极值"
    },

    /* ==================== 13. 恰有 K 个不同整数的子数组个数 ==================== */
    {
      id: "wv-count-exactly-k-distinct",
      title: "恰有 K 个不同整数的子数组个数",
      difficulty: "困难",
      fn: "count_exactly_k_distinct",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个正整数数组 `nums` 和一个正整数 `k`，统计**不同整数的种数恰好等于** `k` 的连续子数组个数。",
      constraints: ["0 <= nums.length <= 60", "1 <= nums[i] <= 8", "1 <= k <= 5"],
      points: ["「恰好 k 种」不好直接滑窗，可以改成「至多 k 种」减去「至多 k-1 种」。"],
      notes: ["恰好含 1、2 两种数的子数组共 7 个。", "恰好含 1、2 两种数的子数组是 [1,2]、[2,1]、[1,2,1]，共 3 个。", "全是 1 且 k = 1，所有子数组都合规，共 6 个。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const hi = i % 3 === 0 ? 2 : (i % 3 === 1 ? 4 : 8);
        const nums = r.arr(n, 1, hi);
        const k = r.int(1, 5);
        return [nums, k];
      },
      edges: [
        [[1, 2, 1, 2, 3], 2],
        [[1, 2, 1], 2],
        [[1, 1, 1], 1],
        [[1, 2, 3], 4],
        [[1], 1]
      ],
      cpp: `long long count_exactly_k_distinct(vector<int>& nums, int k) {
    // 恰好 k 种 = 至多 k 种 - 至多 k-1 种，两次滑窗各算一次
    long long ans = 0;
    vector<int> freq(64, 0);
    for (int pass = 0; pass < 2; pass++) {
        int limit = k - pass;
        for (int c = 0; c < 64; c++) freq[c] = 0;
        long long cnt = 0;
        if (limit > 0) {
            int left = 0, distinct = 0;
            for (int right = 0; right < (int)nums.size(); right++) {
                int v = nums[right];
                if (freq[v] == 0) distinct++;
                freq[v]++;
                while (distinct > limit) {
                    int u = nums[left];
                    freq[u]--;
                    if (freq[u] == 0) distinct--;
                    left++;
                }
                cnt += right - left + 1;
            }
        }
        if (pass == 0) ans += cnt;
        else ans -= cnt;
    }
    return ans;
}`,
      py: `def count_exactly_k_distinct(nums, k):
    # 恰好 k 种 = 至多 k 种 - 至多 k-1 种
    ans = 0
    for pass_id in range(2):
        limit = k - pass_id
        freq = {}
        cnt = 0
        if limit > 0:
            left = 0
            distinct = 0
            for right, v in enumerate(nums):
                if freq.get(v, 0) == 0:
                    distinct += 1
                freq[v] = freq.get(v, 0) + 1
                while distinct > limit:
                    u = nums[left]
                    freq[u] -= 1
                    if freq[u] == 0:
                        distinct -= 1
                    left += 1
                cnt += right - left + 1
        if pass_id == 0:
            ans += cnt
        else:
            ans -= cnt
    return ans`,
      idea: ["记 `atMost(k)` 为「不同整数种数不超过 k」的子数组个数，那么「恰好 k 种」= `atMost(k) - atMost(k-1)`。", "`atMost` 用滑窗算：右端扩张，种数超过 limit 就收缩左端，此时以右端结尾的合法子数组恰有 `right - left + 1` 个，累加起来即可。"],
      time: "O(n)",
      space: "O(|Σ|)",
      challenge: "O(n)",
      methodName: "两次滑窗相减"
    },

    /* ==================== 14. 最小覆盖子串 ==================== */
    {
      id: "wv-min-window-substring",
      title: "最小覆盖子串",
      difficulty: "困难",
      fn: "min_window_substring",
      params: [["s", "string"], ["t", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定两个只含小写字母的字符串 `s` 和 `t`，在 `s` 中找出**最短的连续子串**，使得它包含 `t` 中的全部字符（包括重复次数）。如果这样的子串不存在，返回空串；如果有多个长度相同的最短子串，返回**最靠前**的那一个。",
      constraints: ["0 <= s.length <= 100", "1 <= t.length <= 5", "s、t 只含小写字母"],
      notes: ["从下标 9 开始的 \"banc\" 覆盖 a、b、c，长度 4，是最短窗口。", "s 和 t 都是 a，答案就是 \"a\"。", "s 比 t 还短，不可能覆盖，返回空串。"],
      gen: function (r, i) {
        const alpha = i % 3 === 0 ? "ab" : (i % 3 === 1 ? "abcde" : "abcdefghijklmnopqrstuvwxyz");
        const ns = r.int(0, 100);
        const nt = r.int(1, 5);
        const s = r.str(ns, alpha);
        const talpha = i % 4 === 0 ? alpha : "abc";
        const t = r.str(nt, talpha);
        return [s, t];
      },
      edges: [
        ["adobecodebanc", "abc"],
        ["a", "a"],
        ["a", "aa"],
        ["ab", "b"],
        ["abc", "cba"]
      ],
      cpp: `string min_window_substring(string& s, string& t) {
    // need 记录 t 的字符需求；matched 记录已经满足需求的字符种数
    vector<int> need(128, 0), win(128, 0);
    for (int i = 0; i < (int)t.size(); i++) need[(int)t[i]]++;
    int kinds = 0;
    for (int c = 0; c < 128; c++) if (need[c] > 0) kinds++;
    int matched = 0, left = 0;
    int bestLen = (int)s.size() + 1, bestStart = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        int c = (int)s[right];
        win[c]++;
        if (need[c] > 0 && win[c] == need[c]) matched++;
        while (matched == kinds) {
            int len = right - left + 1;
            if (len < bestLen) {
                bestLen = len;
                bestStart = left;
            }
            int d = (int)s[left];
            if (need[d] > 0 && win[d] == need[d]) matched--;
            win[d]--;
            left++;
        }
    }
    if (bestLen > (int)s.size()) return "";
    return s.substr(bestStart, bestLen);
}`,
      py: `def min_window_substring(s, t):
    # need 是 t 的字符需求，win 是窗口内计数，matched 是已满足需求的字符种数
    need = {}
    for ch in t:
        need[ch] = need.get(ch, 0) + 1
    kinds = len(need)
    win = {}
    matched = 0
    left = 0
    best_len = len(s) + 1
    best_start = 0
    for right, ch in enumerate(s):
        win[ch] = win.get(ch, 0) + 1
        if ch in need and win[ch] == need[ch]:
            matched += 1
        while matched == kinds:
            length = right - left + 1
            if length < best_len:
                best_len = length
                best_start = left
            old = s[left]
            if old in need and win[old] == need[old]:
                matched -= 1
            win[old] -= 1
            left += 1
    if best_len > len(s):
        return ""
    return s[best_start:best_start + best_len]`,
      idea: ["先统计 `t` 中每个字符需要多少个，并记下需要多少种字符。", "右端不断加入 `s` 的字符；当所有字符的需求都满足时，就尝试收紧左端，每一步都记录更短的窗口。只有长度严格变短才更新答案，从而在并列时保留最靠前的窗口。"],
      time: "O(|s| + |t|)",
      space: "O(|Σ|)",
      methodName: "滑窗 + 需求计数"
    },

    /* ==================== 15. 和恰好为目标值的子数组个数 ==================== */
    {
      id: "wv-count-exact-sum-subarrays",
      title: "和恰好为目标值的子数组个数",
      difficulty: "中等",
      fn: "count_exact_sum_subarrays",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个**全是正整数**的数组 `nums` 和一个正整数 `target`，统计**元素之和恰好等于** `target` 的连续子数组个数。",
      constraints: ["0 <= nums.length <= 80", "1 <= nums[i] <= 20", "1 <= target <= 2000"],
      points: ["正数数组里，和不超过 `limit` 的子数组个数可以用滑窗 O(n) 数出来；「恰好」可以写成两个「不超过」相减。"],
      notes: ["和为 3 的子数组是 [1,2] 和 [3]，共 2 个。", "两个相邻的 1 和为 2，有两种取法，共 2 个。", "没有子数组和为 10，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        const hi = i % 3 === 0 ? 3 : (i % 3 === 1 ? 10 : 20);
        const nums = r.arr(n, 1, hi);
        let sum = 0;
        for (let k = 0; k < n; k++) sum += nums[k];
        const target = r.int(1, Math.max(1, Math.floor(sum / 2) + 5));
        return [nums, target];
      },
      edges: [
        [[1, 1, 1], 2],
        [[1, 2, 3], 3],
        [[5], 5],
        [[2, 2, 2], 4],
        [[1, 2], 10]
      ],
      cpp: `long long count_exact_sum_subarrays(vector<int>& nums, int target) {
    // 恰好 target = 不超过 target - 不超过 target-1，两次滑窗
    long long ans = 0;
    for (int pass = 0; pass < 2; pass++) {
        long long limit = target - pass;
        long long cnt = 0;
        if (limit >= 0) {
            long long sum = 0;
            int left = 0;
            for (int right = 0; right < (int)nums.size(); right++) {
                sum += nums[right];
                while (sum > limit) {
                    sum -= nums[left];
                    left++;
                }
                cnt += right - left + 1;
            }
        }
        if (pass == 0) ans += cnt;
        else ans -= cnt;
    }
    return ans;
}`,
      py: `def count_exact_sum_subarrays(nums, target):
    # 恰好 target = 不超过 target - 不超过 target-1
    ans = 0
    for pass_id in range(2):
        limit = target - pass_id
        cnt = 0
        if limit >= 0:
            total = 0
            left = 0
            for right, x in enumerate(nums):
                total += x
                while total > limit:
                    total -= nums[left]
                    left += 1
                cnt += right - left + 1
            cnt = cnt
        if pass_id == 0:
            ans += cnt
        else:
            ans -= cnt
    return ans`,
      idea: ["记 `atMost(limit)` 为「元素和不超过 limit」的子数组个数，那么「和恰好等于 target」= `atMost(target) - atMost(target-1)`。", "`atMost` 用滑窗：右端加数，和超出上限就收缩左端；此时以右端结尾的合法子数组数正好是 `right - left + 1`。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "两次滑窗相减"
    },

    /* ==================== 16. 最多含 K 个奇数的最长子数组长度 ==================== */
    {
      id: "wv-longest-at-most-k-odds",
      title: "最多含 K 个奇数的最长子数组长度",
      difficulty: "中等",
      fn: "longest_at_most_k_odds",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非负整数数组 `nums` 和一个非负整数 `k`，返回**奇数个数不超过** `k` 的最长连续子数组的长度。",
      constraints: ["0 <= nums.length <= 100", "0 <= nums[i] <= 100", "0 <= k <= 5"],
      notes: ["窗口 [2,1,2,2] 里只有一个奇数，长度 4。", "三个 1 都是奇数，最多只能取一个，长度 1。", "全是偶数，窗口可以取满，长度 3。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const nums = r.arr(n, 0, i % 2 === 0 ? 100 : 10);
        const k = r.int(0, 4);
        return [nums, k];
      },
      edges: [
        [[2, 1, 2, 2, 1], 1],
        [[1, 1, 1], 1],
        [[2, 2, 2], 0],
        [[2, 4, 1, 6, 8], 0],
        [[1], 1]
      ],
      cpp: `int longest_at_most_k_odds(vector<int>& nums, int k) {
    // 窗口内奇数个数超过 k 就收缩左端，收缩后窗口长度即候选答案
    int left = 0, odds = 0, best = 0;
    for (int right = 0; right < (int)nums.size(); right++) {
        if (nums[right] % 2 != 0) odds++;
        while (odds > k) {
            if (nums[left] % 2 != 0) odds--;
            left++;
        }
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}`,
      py: `def longest_at_most_k_odds(nums, k):
    # 窗口内奇数个数超过 k 就收缩左端
    left = 0
    odds = 0
    best = 0
    for right, x in enumerate(nums):
        if x % 2 != 0:
            odds += 1
        while odds > k:
            if nums[left] % 2 != 0:
                odds -= 1
            left += 1
        if right - left + 1 > best:
            best = right - left + 1
    return best`,
      idea: ["把「进窗口」和「出窗口」都换成一个简单指标：这个数是不是奇数。", "窗口内奇数个数超过 `k` 时收缩左端，最多收到刚好 `k` 个奇数；此时窗口是以右端结尾的最长合法窗口。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑窗 + 奇偶判断"
    },

    /* ==================== 17. 至少包含 K 个 1 的最短子数组长度 ==================== */
    {
      id: "wv-shortest-subarray-k-ones",
      title: "至少包含 K 个 1 的最短子数组长度",
      difficulty: "中等",
      fn: "shortest_subarray_k_ones",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含 `0` 和 `1` 的数组 `nums` 和一个正整数 `k`，返回**至少包含 `k` 个 `1`** 的最短连续子数组的长度。不存在这样的子数组时返回 `-1`。",
      constraints: ["1 <= nums.length <= 100", "nums[i] 是 0 或 1", "1 <= k <= 6"],
      notes: ["[1,0,1] 含两个 1，长度 3，是最短的。", "单个 1 就够，长度 1。", "数组里没有 1，凑不出 k 个，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const nums = r.arr(n, 0, 1);
        const k = r.int(1, 6);
        return [nums, k];
      },
      edges: [
        [[1, 0, 1, 0, 1], 2],
        [[0, 1, 0], 1],
        [[0, 0], 1],
        [[1, 1, 1], 3],
        [[1], 1]
      ],
      cpp: `int shortest_subarray_k_ones(vector<int>& nums, int k) {
    // 窗口里 1 的个数达到 k 后就收紧左端，同时记录最短长度
    int n = (int)nums.size();
    int left = 0, ones = 0, best = n + 1;
    for (int right = 0; right < n; right++) {
        if (nums[right] == 1) ones++;
        while (ones >= k) {
            int len = right - left + 1;
            if (len < best) best = len;
            if (nums[left] == 1) ones--;
            left++;
        }
    }
    if (best == n + 1) return -1;
    return best;
}`,
      py: `def shortest_subarray_k_ones(nums, k):
    # 窗口里 1 的个数达到 k 后就收紧左端，记录最短长度
    n = len(nums)
    left = 0
    ones = 0
    best = n + 1
    for right, x in enumerate(nums):
        if x == 1:
            ones += 1
        while ones >= k:
            length = right - left + 1
            if length < best:
                best = length
            if nums[left] == 1:
                ones -= 1
            left += 1
    if best == n + 1:
        return -1
    return best`,
      idea: ["窗口内只关心 `1` 的个数。", "右端扩张到窗口里有 `k` 个 `1` 后，尽量收缩左端；收缩过程中每步都可能是更短的合法窗口，用长度更新答案。全都试完还没有合法窗口就返回 `-1`。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑窗 + 计数"
    },

    /* ==================== 18. 至少有 K 个重复字符的最长子串长度 ==================== */
    {
      id: "wv-longest-substring-k-repeat",
      title: "至少有 K 个重复字符的最长子串长度",
      difficulty: "困难",
      fn: "longest_substring_k_repeat",
      params: [["s", "string"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s` 和一个正整数 `k`，返回最长的连续子串，要求子串中**每个出现的字符都至少出现 `k` 次**。不存在这样的子串时返回 `0`。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母", "1 <= k <= 5"],
      points: ["不满足条件的字符不可能出现在答案里，可以拿它把字符串切成若干段分别考虑；也可以枚举窗口内字符种数来滑窗。"],
      notes: ["\"aaa\" 里 a 出现 3 次，长度 3。", "\"ababb\" 里 a、b 都至少出现 2 次，长度 5。", "k = 1 时任何子串都合规，整串长度 3。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const alpha = i % 3 === 0 ? "ab" : (i % 3 === 1 ? "abc" : "abcde");
        const k = r.int(1, 4);
        return [r.str(n, alpha), k];
      },
      edges: [
        ["aaabb", 3],
        ["ababbc", 2],
        ["abc", 1],
        ["a", 1],
        ["abab", 3]
      ],
      cpp: `int longest_substring_k_repeat(string& s, int k) {
    // 枚举窗口内允许的不同字符种数 d，每种 d 做一次滑窗
    int n = (int)s.size();
    int best = 0;
    vector<int> freq(128, 0);
    for (int d = 1; d <= 26; d++) {
        for (int c = 0; c < 128; c++) freq[c] = 0;
        int left = 0, distinct = 0, quality = 0;
        for (int right = 0; right < n; right++) {
            int c = (int)s[right];
            if (freq[c] == 0) distinct++;
            freq[c]++;
            if (freq[c] == k) quality++;
            while (distinct > d) {
                int e = (int)s[left];
                if (freq[e] == k) quality--;
                freq[e]--;
                if (freq[e] == 0) distinct--;
                left++;
            }
            if (distinct == d && quality == d) {
                if (right - left + 1 > best) best = right - left + 1;
            }
        }
    }
    return best;
}`,
      py: `def longest_substring_k_repeat(s, k):
    # 枚举窗口内不同字符种数 d，每种 d 滑一次窗
    n = len(s)
    best = 0
    for d in range(1, 27):
        freq = {}
        left = 0
        distinct = 0
        quality = 0
        for right, ch in enumerate(s):
            if freq.get(ch, 0) == 0:
                distinct += 1
            freq[ch] = freq.get(ch, 0) + 1
            if freq[ch] == k:
                quality += 1
            while distinct > d:
                old = s[left]
                if freq[old] == k:
                    quality -= 1
                freq[old] -= 1
                if freq[old] == 0:
                    distinct -= 1
                left += 1
            if distinct == d and quality == d:
                if right - left + 1 > best:
                    best = right - left + 1
    return best`,
      idea: ["先假设答案窗口里恰好有 `d` 种字符，对每个 `d` 分别滑窗。", "窗口里记录「不同字符种数 distinct」和「出现次数已达到 k 的字符种数 quality」；当 distinct == d 且 quality == d 时，窗口内所有字符都满足至少 k 次，可以用窗口长度更新答案。窗口种数超过 d 就收缩左端。"],
      time: "O(26 * n)",
      space: "O(|Σ|)",
      methodName: "枚举字符种数"
    },

    /* ==================== 19. 包含所有种类的最短子数组长度 ==================== */
    {
      id: "wv-shortest-covering-all-types",
      title: "包含所有种类的最短子数组长度",
      difficulty: "中等",
      fn: "shortest_covering_all_types",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个正整数数组 `nums`，返回**包含数组中出现的所有不同整数种类**的最短连续子数组的长度。数组保证非空。",
      constraints: ["1 <= nums.length <= 60", "1 <= nums[i] <= 8", "数组非空"],
      notes: ["覆盖 1、2、3 的最短窗口是 [2,1,3]，长度 3。", "数组只含一种数，最短窗口长度 1。", "三个数各不相同，只能全取，长度 3。"],
      gen: function (r, i) {
        const m = r.int(1, 5);
        const n = r.int(m, 60);
        const base = [];
        for (let v = 1; v <= m; v++) base.push(v);
        const nums = r.shuffle(base);
        while (nums.length < n) nums.push(r.int(1, m));
        return [nums];
      },
      edges: [
        [[1, 2, 1, 3, 2]],
        [[1, 1, 1]],
        [[1, 2, 3]],
        [[2, 1, 2, 3, 1, 2]],
        [[1]]
      ],
      cpp: `int shortest_covering_all_types(vector<int>& nums) {
    // 先数出一共有多少种数，再用滑窗找包含全部种类的最短窗口
    vector<int> all(64, 0), win(64, 0);
    int kinds = 0;
    for (int x : nums) {
        if (all[x] == 0) {
            all[x] = 1;
            kinds++;
        }
    }
    int got = 0, left = 0;
    int best = (int)nums.size() + 1;
    for (int right = 0; right < (int)nums.size(); right++) {
        int v = nums[right];
        if (win[v] == 0) got++;
        win[v]++;
        while (got == kinds) {
            int len = right - left + 1;
            if (len < best) best = len;
            int u = nums[left];
            win[u]--;
            if (win[u] == 0) got--;
            left++;
        }
    }
    return best;
}`,
      py: `def shortest_covering_all_types(nums):
    # 先数出一共有多少种数，再用滑窗找包含全部种类的最短窗口
    kinds = len(set(nums))
    win = {}
    got = 0
    left = 0
    best = len(nums) + 1
    for right, v in enumerate(nums):
        if win.get(v, 0) == 0:
            got += 1
        win[v] = win.get(v, 0) + 1
        while got == kinds:
            length = right - left + 1
            if length < best:
                best = length
            u = nums[left]
            win[u] -= 1
            if win[u] == 0:
                got -= 1
            left += 1
    return best`,
      idea: ["先统计数组里一共出现了多少种不同的整数。", "滑窗维护窗口内已覆盖的种类数：达到总种类数后就尽量收缩左端，每收缩一次都是一次候选答案，取最短的窗口。"],
      time: "O(n)",
      space: "O(|Σ|)",
      methodName: "滑窗 + 种类计数"
    },

    /* ==================== 20. 和恰好为目标值的最长子数组长度 ==================== */
    {
      id: "wv-longest-exact-sum-subarray",
      title: "和恰好为目标值的最长子数组长度",
      difficulty: "中等",
      fn: "longest_exact_sum_subarray",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**全是正整数**的数组 `nums` 和一个正整数 `target`，返回**元素之和恰好等于** `target` 的最长连续子数组的长度。不存在这样的子数组时返回 `0`。",
      constraints: ["0 <= nums.length <= 80", "1 <= nums[i] <= 20", "1 <= target <= 2000"],
      notes: ["和为 3 的窗口有 [3] 和 [1,2]，最长的是 [1,2]，长度 2。", "[1,1] 的和正好是 2，长度 2。", "总和 3 小于 10，不存在，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        const hi = i % 3 === 0 ? 3 : (i % 3 === 1 ? 10 : 20);
        const nums = r.arr(n, 1, hi);
        let sum = 0;
        for (let k = 0; k < n; k++) sum += nums[k];
        const target = r.int(1, Math.max(1, Math.floor(sum / 2) + 3));
        return [nums, target];
      },
      edges: [
        [[1, 2, 3, 4], 3],
        [[1, 1, 1], 2],
        [[5], 5],
        [[2, 3, 5], 8],
        [[1, 2], 10]
      ],
      cpp: `int longest_exact_sum_subarray(vector<int>& nums, int target) {
    // 正数数组：右端扩张后把和压到不超过 target，若正好相等就记录长度
    int n = (int)nums.size();
    int left = 0, best = 0;
    long long sum = 0;
    for (int right = 0; right < n; right++) {
        sum += nums[right];
        while (sum > target) {
            sum -= nums[left];
            left++;
        }
        if (sum == target && right - left + 1 > best) best = right - left + 1;
    }
    return best;
}`,
      py: `def longest_exact_sum_subarray(nums, target):
    # 正数数组：右扩后把和压到不超过 target，正好相等就记录长度
    left = 0
    best = 0
    total = 0
    for right, x in enumerate(nums):
        total += x
        while total > target:
            total -= nums[left]
            left += 1
        if total == target and right - left + 1 > best:
            best = right - left + 1
    return best`,
      idea: ["窗口和超过 `target` 时必须收缩左端；收缩到不超过 `target` 为止。", "此时窗口是和不超过 `target` 的最长窗口，若它恰好等于 `target`，就是当前右端结尾的最佳答案，用长度更新历史最优。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑窗压缩"
    },

    /* ==================== 21. 至多 K 个不同整数的子数组个数 ==================== */
    {
      id: "wv-count-at-most-k-distinct",
      title: "至多 K 个不同整数的子数组个数",
      difficulty: "中等",
      fn: "count_at_most_k_distinct",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个正整数数组 `nums` 和一个正整数 `k`，统计**不同整数的种数不超过** `k` 的连续子数组个数。",
      constraints: ["0 <= nums.length <= 60", "1 <= nums[i] <= 8", "1 <= k <= 5"],
      notes: ["三个 1 且 k = 1，所有子数组都合规，共 6 个。", "[1,2,1,2] 里只有 1、2 两种数，全部 10 个子数组都合规。", "[1,2,3] 里恰好含两种数的窗口共 5 个。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const hi = i % 3 === 0 ? 2 : (i % 3 === 1 ? 4 : 8);
        const nums = r.arr(n, 1, hi);
        const k = r.int(1, 5);
        return [nums, k];
      },
      edges: [
        [[1, 1, 1], 1],
        [[1, 2, 1, 2], 2],
        [[1, 2, 3], 2],
        [[1, 2], 1],
        [[1], 1]
      ],
      cpp: `long long count_at_most_k_distinct(vector<int>& nums, int k) {
    // 窗口内种数不超过 k 时，以 right 结尾的合法子数组数 = right - left + 1
    long long ans = 0;
    vector<int> freq(64, 0);
    int distinct = 0, left = 0;
    for (int right = 0; right < (int)nums.size(); right++) {
        int v = nums[right];
        if (freq[v] == 0) distinct++;
        freq[v]++;
        while (distinct > k) {
            int u = nums[left];
            freq[u]--;
            if (freq[u] == 0) distinct--;
            left++;
        }
        ans += right - left + 1;
    }
    return ans;
}`,
      py: `def count_at_most_k_distinct(nums, k):
    # 窗口内种数不超过 k 时，以 right 结尾的合法子数组数 = right - left + 1
    ans = 0
    freq = {}
    distinct = 0
    left = 0
    for right, v in enumerate(nums):
        if freq.get(v, 0) == 0:
            distinct += 1
        freq[v] = freq.get(v, 0) + 1
        while distinct > k:
            u = nums[left]
            freq[u] -= 1
            if freq[u] == 0:
                distinct -= 1
            left += 1
        ans += right - left + 1
    return ans`,
      idea: ["右端加入新元素后，如果窗口内种数超过 `k`，就收缩左端直到种数合法。", "此时以 `right` 结尾且左端落在 `[left, right]` 的每个子数组都合法，一次性加上 `right - left + 1` 个，避免逐个枚举。"],
      time: "O(n)",
      space: "O(|Σ|)",
      methodName: "滑窗计数"
    },

    /* ==================== 22. 元音字母不超过 K 的最长子串长度 ==================== */
    {
      id: "wv-longest-at-most-k-vowels",
      title: "元音字母不超过 K 的最长子串长度",
      difficulty: "简单",
      fn: "longest_at_most_k_vowels",
      params: [["s", "string"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s` 和一个非负整数 `k`，返回其中**元音字母**（`a`、`e`、`i`、`o`、`u`）个数不超过 `k` 的最长连续子串的长度。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母", "0 <= k <= 5"],
      notes: ["最多 2 个元音时最长窗口是 \"ae\"，长度 2。", "没有元音，整个串都合规，长度 4。", "窗口 \"bcd\" 不含元音，长度 3。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const alpha = i % 3 === 0 ? "aeiou" : (i % 3 === 1 ? "abcdefghij" : "abcdefghijklmnopqrstuvwxyz");
        const k = r.int(0, 5);
        return [r.str(n, alpha), k];
      },
      edges: [
        ["aeiou", 2],
        ["bcdf", 0],
        ["ab", 1],
        ["a", 0],
        ["abcde", 1]
      ],
      cpp: `bool is_vowel_char(char c) {
    // 小写字母里只有 aeiou 是元音
    return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u';
}
int longest_at_most_k_vowels(string& s, int k) {
    // 窗口内元音个数超过 k 就收缩左端
    int left = 0, vowels = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        if (is_vowel_char(s[right])) vowels++;
        while (vowels > k) {
            if (is_vowel_char(s[left])) vowels--;
            left++;
        }
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}`,
      py: `def longest_at_most_k_vowels(s, k):
    # 窗口内元音个数超过 k 就收缩左端
    vowels = set("aeiou")
    left = 0
    count = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in vowels:
            count += 1
        while count > k:
            if s[left] in vowels:
                count -= 1
            left += 1
        if right - left + 1 > best:
            best = right - left + 1
    return best`,
      idea: ["滑窗里只维护一个计数：当前窗口包含多少个元音字母。", "右端每加入一个字符就更新计数；超过 `k` 时从左边移字符直到合规，然后用窗口长度更新答案。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑窗 + 元音计数"
    },

    /* ==================== 23. 至多含 K 个奇数的子数组个数 ==================== */
    {
      id: "wv-count-at-most-k-odds",
      title: "至多含 K 个奇数的子数组个数",
      difficulty: "中等",
      fn: "count_at_most_k_odds",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个非负整数数组 `nums` 和一个非负整数 `k`，统计**奇数个数不超过** `k` 的连续子数组个数。",
      constraints: ["0 <= nums.length <= 60", "0 <= nums[i] <= 100", "0 <= k <= 3"],
      notes: ["[1,2,1] 里最多只有 1 个奇数的子数组共 5 个。", "[2,2] 没有奇数，三个子数组都合规。", "两个 1 都是奇数，k = 0 时一个都取不到，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const nums = r.arr(n, 0, i % 2 === 0 ? 100 : 10);
        const k = r.int(0, 3);
        return [nums, k];
      },
      edges: [
        [[1, 2, 1], 1],
        [[2, 2], 0],
        [[1, 1], 0],
        [[1, 1, 1], 3],
        [[1, 2, 3], 1]
      ],
      cpp: `long long count_at_most_k_odds(vector<int>& nums, int k) {
    // 窗口内奇数不超过 k 时，以 right 结尾的合法子数组数 = right - left + 1
    long long ans = 0;
    int left = 0, odds = 0;
    for (int right = 0; right < (int)nums.size(); right++) {
        if (nums[right] % 2 != 0) odds++;
        while (odds > k) {
            if (nums[left] % 2 != 0) odds--;
            left++;
        }
        ans += right - left + 1;
    }
    return ans;
}`,
      py: `def count_at_most_k_odds(nums, k):
    # 窗口内奇数不超过 k 时，以 right 结尾的合法子数组数 = right - left + 1
    ans = 0
    left = 0
    odds = 0
    for right, x in enumerate(nums):
        if x % 2 != 0:
            odds += 1
        while odds > k:
            if nums[left] % 2 != 0:
                odds -= 1
            left += 1
        ans += right - left + 1
    return ans`,
      idea: ["窗口里只数奇数个数，超过 `k` 就从左边收。", "窗口合法时，任何以右端结尾、左端在窗口内的子数组都合法，所以一次贡献 `right - left + 1` 个。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑窗计数"
    },

    /* ==================== 24. 长度受限且和达标的存在性判断 ==================== */
    {
      id: "wv-exists-short-window-sum",
      title: "长度受限且和达标的存在性判断",
      difficulty: "中等",
      fn: "exists_short_window_sum",
      params: [["nums", "int[]"], ["target", "int"], ["len_limit", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个**全是正整数**的数组 `nums`、一个正整数 `target` 和一个正整数 `len_limit`，判断是否存在**长度不超过 `len_limit` 且元素之和不小于 `target`** 的连续子数组。存在返回 `true`，否则返回 `false`。",
      constraints: ["1 <= nums.length <= 100", "1 <= nums[i] <= 20", "1 <= target <= 2000", "1 <= len_limit <= nums.length"],
      points: ["先求「和至少为 target 的最短子数组长度」，再和 `len_limit` 比一比。"],
      notes: ["长度不超过 2 的窗口里 [3,4] 和为 7，不小于 6，所以存在。", "所有元素和只有 2，达不到 5，不存在。", "单个 5 就满足，长度 1，在限制内。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const mode = i % 3;
        const nums = r.arr(n, 1, mode === 0 ? 5 : 20);
        const target = r.int(1, mode === 0 ? 15 : (mode === 1 ? 100 : 400));
        const len_limit = r.int(1, Math.min(n, 10));
        return [nums, target, len_limit];
      },
      edges: [
        [[1, 2, 3, 4], 6, 2],
        [[1, 1], 5, 2],
        [[5], 5, 1],
        [[10, 1], 5, 1],
        [[1, 2], 3, 2]
      ],
      cpp: `bool exists_short_window_sum(vector<int>& nums, int target, int len_limit) {
    // 先用滑窗求「和至少为 target」的最短长度，再和 len_limit 比较
    int n = (int)nums.size();
    int left = 0, best = n + 1;
    long long sum = 0;
    for (int right = 0; right < n; right++) {
        sum += nums[right];
        while (sum >= target) {
            int len = right - left + 1;
            if (len < best) best = len;
            sum -= nums[left];
            left++;
        }
    }
    return best <= len_limit;
}`,
      py: `def exists_short_window_sum(nums, target, len_limit):
    # 先求「和至少为 target」的最短长度，再和 len_limit 比较
    n = len(nums)
    left = 0
    best = n + 1
    total = 0
    for right, x in enumerate(nums):
        total += x
        while total >= target:
            length = right - left + 1
            if length < best:
                best = length
            total -= nums[left]
            left += 1
    return best <= len_limit`,
      idea: ["把「是否存在长度不超过 len_limit 的达标窗口」转化成求最短达标窗口的问题。", "滑窗求出和至少为 `target` 的最短子数组长度；只要这个最短长度不超过 `len_limit`，答案就是 `true`。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "滑窗 + 最短长度"
    },

    /* ==================== 25. 矩阵每行的最长连续 1 段 ==================== */
    {
      id: "wv-matrix-longest-ones-rows",
      title: "矩阵每行的最长连续 1 段",
      difficulty: "简单",
      fn: "matrix_longest_ones_rows",
      params: [["mat", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个只含 `0` 和 `1` 的矩阵 `mat`，返回一个数组，第 `k` 个数是第 `k` 行里**连续 `1`** 组成的最长一段的长度。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "mat[i][j] 是 0 或 1"],
      notes: ["第一行最长 2 个连续 1，第二行 3 个，第三行没有 1。", "只有一个 1，答案是 [1]。", "全是 0，每行都是 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 8);
        const cols = r.int(1, 8);
        return [r.matrix(rows, cols, 0, 1)];
      },
      edges: [
        [[[1, 1, 0, 1], [0, 1, 1, 1], [0, 0, 0, 0]]],
        [[[1]]],
        [[[0, 0], [0, 0]]],
        [[[1, 1, 1], [0, 1, 0]]],
        [[[1, 0, 1, 0]]]
      ],
      cpp: `vector<int> matrix_longest_ones_rows(vector<vector<int>>& mat) {
    // 逐行扫描，维护当前连续 1 的长度与该行历史最长
    vector<int> out;
    for (int i = 0; i < (int)mat.size(); i++) {
        int best = 0, cur = 0;
        for (int j = 0; j < (int)mat[i].size(); j++) {
            if (mat[i][j] == 1) {
                cur++;
                if (cur > best) best = cur;
            } else {
                cur = 0;
            }
        }
        out.push_back(best);
    }
    return out;
}`,
      py: `def matrix_longest_ones_rows(mat):
    # 逐行扫描，维护当前连续 1 的长度与该行历史最长
    out = []
    for row in mat:
        best = 0
        cur = 0
        for x in row:
            if x == 1:
                cur += 1
                if cur > best:
                    best = cur
            else:
                cur = 0
        out.append(best)
    return out`,
      idea: ["每一行都是一个小型的「最长连续 1 段」问题。", "对每一行做一次扫描：遇到 1 就延长当前段并更新该行最大值，遇到 0 就清零；把每行的结果依次放进答案数组。"],
      time: "O(rows * cols)",
      space: "O(rows)",
      methodName: "逐行计数"
    }
  ]
};
