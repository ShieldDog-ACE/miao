/* 喵站 · 题库 spec · 双指针（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件只收「同向双指针 / 快慢指针」：
 * 快慢找中点、数组模拟环与追赶、游程压缩与分段、删除后保留、移动与稳定分区、
 * 贪心配对、最短分段等。每题的任务与输出形状都不同。
 */
module.exports = {
  topic: "双指针",
  problems: [
    /* ---------------- 1. 数组模拟快慢指针求中点下标 ---------------- */
    {
      id: "ts2-mid-index",
      title: "数组模拟快慢指针求中点下标",
      difficulty: "简单",
      fn: "middle_index",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "把数组下标 `0, 1, ..., n-1` 想象成一条链。慢指针每次走 1 步、快指针每次走 2 步，都从 0 出发；当快指针再走一步就会越界时停下。返回此时慢指针所在的下标（也就是链表中点）。",
      constraints: ["1 <= nums.length <= 100", "-1000 <= nums[i] <= 1000"],
      points: ["快指针每次走 2 步、慢指针走 1 步，快指针走到头时慢指针正好在中点。"],
      notes: ["只有一个元素，慢指针不用动，答案是 0。", "四个元素：慢指针依次走到 1、2，答案 2。", "三个元素：慢指针走到 1 时快指针已到末尾，答案 1。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        return [r.arr(n, -1000, 1000)];
      },
      edges: [
        [[5]],
        [[1, 2, 3, 4]],
        [[1, 2, 3]],
        [[1, 2]],
        [[7, 8, 9, 10, 11]],
        [[0, 0, 0]]
      ],
      cpp: `int middle_index(vector<int>& nums) {
    // 快慢指针都从下标 0 出发
    int slow = 0, fast = 0;
    int n = (int)nums.size();
    // 快指针还能走两步时，慢指针走一步、快指针走两步
    while (fast + 1 < n) {
        slow += 1;
        fast += 2;
    }
    return slow;
}`,
      py: `def middle_index(nums):
    # 快慢指针都从下标 0 出发
    slow = 0
    fast = 0
    n = len(nums)
    # 快指针还能走两步时，慢指针走一步、快指针走两步
    while fast + 1 < n:
        slow += 1
        fast += 2
    return slow`,
      idea: ["快指针每次走 2 步、慢指针每次走 1 步，两者同时出发。", "当快指针再走一步就会越界时，快指针大约走完了全程，慢指针正好停在中点。", "返回慢指针所在下标，就是 `n / 2` 向下取整。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "快慢指针"
    },

    /* ---------------- 2. 按箭头跳转是否进入环 ---------------- */
    {
      id: "ts2-has-cycle",
      title: "按箭头跳转是否进入环",
      difficulty: "中等",
      fn: "has_cycle",
      params: [["next", "int[]"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个整数数组 `next`，`next[i]` 表示从位置 `i` 下一步会跳到哪个位置；`-1` 表示到此为止、不能再跳。从位置 0 出发一直往下跳，请判断会**永远循环**（进入环）还是最终停在 `-1`。",
      constraints: ["1 <= next.length <= 100", "next[i] 是 -1 或范围 [0, next.length-1] 内的下标"],
      points: ["这就是链表判环：快指针每次跳两下、慢指针跳一下，相遇就说明有环。"],
      notes: ["位置 0 直接就是终点，跳一步就停，没有环。", "0 号位置指向自己，会原地无限循环，有环。", "0 跳到 1、1 跳到终点，没有环。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const v = [];
        if (i % 3 === 0) {
          for (let k = 0; k < n - 1; k++) v.push(k + 1);
          v.push(-1);
        } else if (i % 3 === 1) {
          for (let k = 0; k < n - 1; k++) v.push(k + 1);
          v.push(r.int(0, n - 1));
        } else {
          for (let k = 0; k < n; k++) v.push(r.bool() ? -1 : r.int(0, n - 1));
          v[0] = r.int(0, n - 1);
        }
        return [v];
      },
      edges: [
        [[-1]],
        [[0]],
        [[1, -1]],
        [[1, 0]],
        [[1, 2, 3, -1]],
        [[1, 2, 0]]
      ],
      cpp: `bool has_cycle(vector<int>& next) {
    // 快慢指针：慢的每次跳一步，快的每次跳两步
    int slow = 0, fast = 0;
    while (true) {
        if (fast == -1) return false;
        fast = next[fast];
        if (fast == -1) return false;
        fast = next[fast];             // 快指针走第二步
        slow = next[slow];             // 慢指针走一步
        if (slow == -1) return false;
        if (slow == fast) return true; // 相遇说明有环
    }
}`,
      py: `def has_cycle(next):
    # 快慢指针：慢的每次跳一步，快的每次跳两步
    slow = 0
    fast = 0
    while True:
        if fast == -1:
            return False
        fast = next[fast]
        if fast == -1:
            return False
        fast = next[fast]              # 快指针走第二步
        slow = next[slow]              # 慢指针走一步
        if slow == -1:
            return False
        if slow == fast:
            return True                # 相遇说明有环`,
      idea: ["把每个位置看成一个链表结点，`next[i]` 就是下一个结点。", "用快慢指针：慢指针一次跳一步，快指针一次跳两步。", "如果存在环，快指针一定会在环里追上慢指针；如果快指针先遇到 `-1`，说明路径会结束、没有环。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "快慢指针判环"
    },

    /* ---------------- 3. 按箭头跳转的环入口下标 ---------------- */
    {
      id: "ts2-cycle-entry",
      title: "按箭头跳转的环入口下标",
      difficulty: "困难",
      fn: "cycle_entry",
      params: [["next", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `next`，`next[i]` 是从位置 `i` 出发下一步跳到的位置，`-1` 表示终止。从位置 0 出发，若路径会进入环，返回**环的入口下标**；若最终停在 `-1` 或根本没有环，返回 `-1`。",
      constraints: ["1 <= next.length <= 100", "next[i] 是 -1 或范围 [0, next.length-1] 内的下标"],
      points: ["先用快慢指针找到相遇点，再把一个指针放回起点，两个指针每次各走一步，相遇处就是环入口。"],
      notes: ["0 指向自己，环入口就是 0。", "路径是 0 → 1 → 2 → 3 → 1，环入口是 1。", "路径 0 → 1 → 终点，没有环，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const v = [];
        if (i % 3 === 0) {
          /* 无环：一条到 -1 的链 */
          for (let k = 0; k < n - 1; k++) v.push(k + 1);
          v.push(-1);
        } else if (i % 3 === 1) {
          /* 有环：走到末尾再跳回中间的某个位置 */
          let back = r.int(0, n - 1);
          for (let k = 0; k < n - 1; k++) v.push(k + 1);
          v.push(back);
        } else {
          /* 随机图，但 0 一定继续跳 */
          for (let k = 0; k < n; k++) {
            if (k === 0) v.push(r.int(0, n - 1));
            else v.push(r.bool() ? -1 : r.int(0, n - 1));
          }
        }
        return [v];
      },
      edges: [
        [[0]],
        [[1, 2, 3, 1]],
        [[1, -1]],
        [[1, 2, 0]],
        [[1, 2, 3, -1]],
        [[1, 1]]
      ],
      cpp: `int cycle_entry(vector<int>& next) {
    // 第一步：快慢指针找相遇点
    int slow = 0, fast = 0;
    bool found = false;
    while (fast != -1) {
        fast = next[fast];
        if (fast == -1) break;
        fast = next[fast];
        if (fast == -1) break;
        slow = next[slow];
        if (slow == -1) break;
        if (slow == fast) {
            found = true;
            break;
        }
    }
    if (!found) return -1;
    // 第二步：一个指针回起点，两个都每次走一步，相遇处就是环入口
    slow = 0;
    while (slow != fast) {
        slow = next[slow];
        fast = next[fast];
    }
    return slow;
}`,
      py: `def cycle_entry(next):
    # 第一步：快慢指针找相遇点
    slow = 0
    fast = 0
    found = False
    while fast != -1:
        fast = next[fast]
        if fast == -1:
            break
        fast = next[fast]
        if fast == -1:
            break
        slow = next[slow]
        if slow == -1:
            break
        if slow == fast:
            found = True
            break
    if not found:
        return -1
    # 第二步：一个指针回起点，两个都每次走一步，相遇处就是环入口
    slow = 0
    while slow != fast:
        slow = next[slow]
        fast = next[fast]
    return slow`,
      idea: ["先用快慢指针判断有没有环，并让两者在环内某处相遇。", "设起点到环入口距离为 `a`、入口到相遇点为 `b`、环长为 `c`，可以推出 `a` 与 `c - b` 同余。", "所以把慢指针放回起点、两个指针都每次走一步，它们一定在环入口相遇。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "Floyd 判环 + 找入口"
    },

    /* ---------------- 4. 最长连续相同段的起始下标 ---------------- */
    {
      id: "ts2-longest-run-start",
      title: "最长连续相同段的起始下标",
      difficulty: "简单",
      fn: "longest_run_start",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非空字符串 `s`（只含小写字母），把连续相同的字符看成一段。返回**最长的一段**的起始下标；若最长段有并列，返回最左边那一段的起点。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母"],
      notes: ["最长的一段是三个 a，起点是 0。", "四个 b 最长，起点是 1。", "三段都只有一个字符，并列时取最左边的起点 0。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        return [r.str(n, i % 3 === 0 ? "ab" : "abc")];
      },
      edges: [
        ["aaabb"],
        ["abbbbc"],
        ["abc"],
        ["a"],
        ["aabbaa"],
        ["zzzz"]
      ],
      cpp: `int longest_run_start(string& s) {
    int n = (int)s.size();
    int bestLen = 0, bestStart = 0;
    int i = 0;
    while (i < n) {
        int j = i;
        // 向右找到本段连续相同字符的末尾
        while (j + 1 < n && s[j + 1] == s[i]) j++;
        int len = j - i + 1;
        if (len > bestLen) {       // 严格更大才换，并列自然保留最左段
            bestLen = len;
            bestStart = i;
        }
        i = j + 1;
    }
    return bestStart;
}`,
      py: `def longest_run_start(s):
    n = len(s)
    best_len = 0
    best_start = 0
    i = 0
    while i < n:
        j = i
        # 向右找到本段连续相同字符的末尾
        while j + 1 < n and s[j + 1] == s[i]:
            j += 1
        length = j - i + 1
        if length > best_len:          # 严格更大才换，并列自然保留最左段
            best_len = length
            best_start = i
        i = j + 1
    return best_start`,
      idea: ["用两个指针：`i` 指向当前段起点，`j` 一路向右找本段的末尾。", "本段长度是 `j - i + 1`，与历史最长比较（严格更大才更新，保证并列取最左）。", "然后把 `i` 挪到 `j + 1`，开始下一段。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "同向双指针扫段"
    },

    /* ---------------- 5. 数位平方和迭代是否到达1 ---------------- */
    {
      id: "ts2-square-sum-one",
      title: "数位平方和迭代是否到达1",
      difficulty: "中等",
      fn: "reaches_one",
      params: [["n", "int"]],
      ret: "bool",
      cases: 32,
      intro: "对一个正整数 `n`，反复做「把各位数字的平方加起来」得到新数。例如 19 → 1²+9² = 82 → 8²+2² = 68 → 100 → 1。请判断这个过程最终会不会到达 `1`（到达 1 后继续算也一直是 1）。这类数叫快乐数。",
      constraints: ["1 <= n <= 9999"],
      points: ["这个过程要么到 1，要么进入一个不含 1 的循环，用快慢指针判环即可。"],
      notes: ["1 本身直接就是 1，答案是 true。", "19 的迭代过程最终到达 1，答案是 true。", "2 会进入 4 → 16 → 37 → 58 → 89 → 145 → 42 → 20 → 4 的循环，永远到不了 1。"],
      gen: function (r, i) {
        return [r.int(1, 9999)];
      },
      edges: [
        [1],
        [19],
        [2],
        [7],
        [4],
        [100]
      ],
      cpp: `int square_digit_sum(int n) {
    // 把每一位数字平方后累加
    int s = 0;
    while (n > 0) {
        int d = n % 10;
        s += d * d;
        n /= 10;
    }
    return s;
}

bool reaches_one(int n) {
    // 快慢指针：慢的迭代一次，快的迭代两次
    int slow = n, fast = n;
    while (true) {
        slow = square_digit_sum(slow);
        fast = square_digit_sum(square_digit_sum(fast));
        if (slow == 1 || fast == 1) return true;   // 到达 1
        if (slow == fast) return false;            // 进入非 1 循环
    }
}`,
      py: `def square_digit_sum(n):
    # 把每一位数字平方后累加
    s = 0
    while n > 0:
        d = n % 10
        s += d * d
        n //= 10
    return s


def reaches_one(n):
    # 快慢指针：慢的迭代一次，快的迭代两次
    slow = n
    fast = n
    while True:
        slow = square_digit_sum(slow)
        fast = square_digit_sum(square_digit_sum(fast))
        if slow == 1 or fast == 1:
            return True                        # 到达 1
        if slow == fast:
            return False                       # 进入非 1 循环`,
      idea: ["把「数位平方和」看成一个状态转移函数，整个过程就是一条可能成环的路径。", "用快慢指针同时迭代：慢的算一次、快的算两次。", "如果快的先到 1，答案是 true；如果两者相遇却都不是 1，说明进入了非 1 的循环，答案是 false。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "快慢指针判环"
    },

    /* ---------------- 6. 按值跳转找出重复的编号 ---------------- */
    {
      id: "ts2-find-duplicate",
      title: "按值跳转找出重复的编号",
      difficulty: "困难",
      fn: "find_duplicate",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个长度为 `n + 1` 的整数数组 `nums`，每个元素都是 `1` 到 `n` 之间的编号。其中**恰好有一个编号出现了两次**，其余编号各出现一次。要求不修改数组、不用额外哈希表，找出这个重复的编号。",
      constraints: ["2 <= nums.length <= 100", "nums[i] 在 1 到 nums.length-1 之间", "恰好有一个值出现两次，其余各一次"],
      points: ["把下标想象成结点、`nums[i]` 当成下一个结点，重复的编号就是环入口。"],
      notes: ["数组里 2 出现了两次，答案是 2。"],
      gen: function (r, i) {
        const n = r.int(2, 60);
        /* 先生成 1..n 的一个排列，再插入一个重复的编号，最后打乱 */
        const perm = [];
        for (let k = 1; k <= n; k++) perm.push(k);
        const dup = r.int(1, n);
        const v = r.shuffle(perm);
        v.push(dup);
        return [r.shuffle(v)];
      },
      edges: [
        [[1, 3, 4, 2, 2]],
        [[3, 1, 3, 4, 2]],
        [[1, 1]],
        [[2, 2, 1]],
        [[1, 4, 4, 2, 3]],
        [[2, 1, 2]]
      ],
      cpp: `int find_duplicate(vector<int>& nums) {
    // 把下标 i 指向 nums[i]，重复的编号就是环入口
    int slow = nums[0], fast = nums[nums[0]];
    while (slow != fast) {
        slow = nums[slow];
        fast = nums[nums[fast]];
    }
    // 一个指针回起点，两个都每次走一步
    slow = 0;
    while (slow != fast) {
        slow = nums[slow];
        fast = nums[fast];
    }
    return slow;
}`,
      py: `def find_duplicate(nums):
    # 把下标 i 指向 nums[i]，重复的编号就是环入口
    slow = nums[0]
    fast = nums[nums[0]]
    while slow != fast:
        slow = nums[slow]
        fast = nums[nums[fast]]
    # 一个指针回起点，两个都每次走一步
    slow = 0
    while slow != fast:
        slow = nums[slow]
        fast = nums[fast]
    return slow`,
      idea: ["定义映射 `i → nums[i]`，因为每个值都在 `1..n` 内，所以从任意下标出发都能一直跳下去，必然进入环。", "重复的那个编号会被两个不同下标指向，它正好是进入环的入口。", "先用快慢指针在环内相遇，再把慢指针放回起点、两个指针都每次走一步，相遇处就是重复编号。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "Floyd 找重复数"
    },

    /* ---------------- 7. 游程压缩后的字符串长度 ---------------- */
    {
      id: "ts2-rle-length",
      title: "游程压缩后的字符串长度",
      difficulty: "简单",
      fn: "rle_length",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`。按游程压缩：把每一段连续相同的字符写成「该字符 + 这一段的长度（十进制、不补零）」，例如 `aaab` 压缩为 `a3b1`。请返回压缩后字符串的**长度**（字符数）。空串压缩后长度记为 0。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母"],
      points: ["每段贡献「1 个字符 + 段长度的十进制位数」，段长度最多 3 位数。"],
      notes: ["aaab 压缩成 a3b1，共 4 个字符。", "abc 压缩成 a1b1c1，共 6 个字符。", "空串压缩后还是空串，长度是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        return [r.str(n, i % 3 === 0 ? "ab" : "abc")];
      },
      edges: [
        ["aaab"],
        ["abc"],
        [""],
        ["a"],
        ["aaaaaaaaaa"],
        ["aabbbbbbbb"]
      ],
      cpp: `int rle_length(string& s) {
    int n = (int)s.size();
    int total = 0;
    int i = 0;
    while (i < n) {
        int j = i;
        while (j + 1 < n && s[j + 1] == s[i]) j++;
        int len = j - i + 1;              // 本段长度
        int digits = 0;                   // 段长度写成十进制要几位
        int t = len;
        while (t > 0) {
            digits++;
            t /= 10;
        }
        total += 1 + digits;              // 1 个字符 + 若干位长度
        i = j + 1;
    }
    return total;
}`,
      py: `def rle_length(s):
    n = len(s)
    total = 0
    i = 0
    while i < n:
        j = i
        while j + 1 < n and s[j + 1] == s[i]:
            j += 1
        length = j - i + 1               # 本段长度
        total += 1 + len(str(length))    # 1 个字符 + 段长度的十进制位数
        i = j + 1
    return total`,
      idea: ["用两个指针扫出每一段连续相同的字符。", "每一段在压缩串里占「1 个字符 + 段长度的十进制位数」个位置。", "把各段贡献累加即可；空串没有段，长度自然是 0。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "同向双指针扫段"
    },

    /* ---------------- 8. 连续相同值分段的段长数组 ---------------- */
    {
      id: "ts2-run-lengths",
      title: "连续相同值分段的段长数组",
      difficulty: "简单",
      fn: "run_lengths",
      params: [["s", "string"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，把连续相同的字符切分成若干段。按从左到右的顺序，返回每一段的长度组成的数组。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母"],
      notes: ["aaabb 切分成 aaa 和 bb 两段，长度是 [3,2]。", "abc 是三个长度 1 的段，返回 [1,1,1]。", "aaaa 只有一段，长度 [4]。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        return [r.str(n, i % 3 === 0 ? "ab" : "abc")];
      },
      edges: [
        ["aaabb"],
        ["abc"],
        ["aaaa"],
        ["a"],
        ["aabbaa"],
        ["abbcccdddd"]
      ],
      cpp: `vector<int> run_lengths(string& s) {
    vector<int> ans;
    int n = (int)s.size();
    int i = 0;
    while (i < n) {
        int j = i;
        while (j + 1 < n && s[j + 1] == s[i]) j++;
        ans.push_back(j - i + 1);         // 本段长度
        i = j + 1;
    }
    return ans;
}`,
      py: `def run_lengths(s):
    ans = []
    n = len(s)
    i = 0
    while i < n:
        j = i
        while j + 1 < n and s[j + 1] == s[i]:
            j += 1
        ans.append(j - i + 1)            # 本段长度
        i = j + 1
    return ans`,
      idea: ["指针 `i` 指向当前段起点，指针 `j` 向右找本段末尾。", "`j - i + 1` 就是本段长度，依次收集。", "把 `i` 移到 `j + 1` 继续下一段，直到字符串结束。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "同向双指针分段"
    },

    /* ---------------- 9. 比较两段游程编码的展开结果 ---------------- */
    {
      id: "ts2-compare-rle",
      title: "比较两段游程编码的展开结果",
      difficulty: "困难",
      fn: "same_rle_expansion",
      params: [["a", "string"], ["b", "string"]],
      ret: "bool",
      cases: 32,
      intro: "游程编码把连续相同字符写成「一个字母 + 一位数字」，例如 `a3b2` 表示 `aaabb`。给定两段合法的游程编码 `a` 和 `b`，判断它们展开后是不是**完全相同的字符串**。不需要真的把字符串展开出来，用两个指针逐段对比即可。",
      constraints: ["2 <= a.length, b.length <= 12", "编码由「字母 + 1~9 的一位数字」成对组成"],
      points: ["两个指针各扫一段编码，按「还能消费几个字符」同步前进。"],
      notes: ["a3b2 展开成 aaabb，a4b1 展开成 aaaab，两者不同，答案是 false。", "两段编码完全一样，展开结果当然相同，答案是 true。", "a1 展开成 a，b1 展开成 b，答案 false。"],
      gen: function (r, i) {
        /* 先造展开串，再按随机切块编码；若 i%2==0 让 b 用同一切法，否则另造一段 */
        function encode(expansion) {
          let out = "";
          let k = 0;
          while (k < expansion.length) {
            let cnt = 1;
            while (cnt < 4 && k + cnt < expansion.length && expansion[k + cnt] === expansion[k]) cnt++;
            out += expansion[k] + String(cnt);
            k += cnt;
          }
          return out;
        }
        function randomExpansion(len) {
          let s = "";
          for (let k = 0; k < len; k++) s += r.pick("ab");
          return s;
        }
        if (i % 2 === 0) {
          const exp = randomExpansion(r.int(1, 18));
          const segs = [];
          let k = 0;
          while (k < exp.length) {
            let cnt = 1;
            while (cnt < 4 && k + cnt < exp.length && exp[k + cnt] === exp[k]) cnt++;
            segs.push([exp[k], cnt]);
            k += cnt;
          }
          const cut = r.int(1, segs.length);
          let pa = "";
          let pb = "";
          for (let t = 0; t < segs.length; t++) {
            if (t < cut) pa += segs[t][0] + String(segs[t][1]);
            else pb += segs[t][0] + String(segs[t][1]);
          }
          return [pa, pb];
        }
        const ea = randomExpansion(r.int(1, 18));
        const eb = randomExpansion(r.int(1, 18));
        return [encode(ea), encode(eb)];
      },
      edges: [
        ["a3b2", "a4b1"],
        ["a3b2", "a3b2"],
        ["a1", "b1"],
        ["a2", "a1a1"],
        ["a9", "a9"],
        ["a2b3", "a2b3"]
      ],
      cpp: `bool same_rle_expansion(string& a, string& b) {
    // ia / jb 是两段编码的读取位置，ra / rb 是当前段还剩几个字符
    int ia = 0, jb = 0;
    int ra = 0, rb = 0;
    char ca = ' ', cb = ' ';
    while (true) {
        if (ra == 0) {
            if (ia >= (int)a.size()) break;   // a 已经展开完
            ca = a[ia];
            ra = a[ia + 1] - '0';
            ia += 2;
        }
        if (rb == 0) {
            if (jb >= (int)b.size()) break;   // b 已经展开完
            cb = b[jb];
            rb = b[jb + 1] - '0';
            jb += 2;
        }
        if (ca != cb) return false;           // 当前字符不同
        int take = ra < rb ? ra : rb;         // 两边一起吃掉的字符数
        ra -= take;
        rb -= take;
    }
    // 两边都必须正好消费完
    return ra == 0 && rb == 0 && ia >= (int)a.size() && jb >= (int)b.size();
}`,
      py: `def same_rle_expansion(a, b):
    # ia / jb 是两段编码的读取位置，ra / rb 是当前段还剩几个字符
    ia = 0
    jb = 0
    ra = 0
    rb = 0
    ca = ""
    cb = ""
    while True:
        if ra == 0:
            if ia >= len(a):
                break                      # a 已经展开完
            ca = a[ia]
            ra = int(a[ia + 1])
            ia += 2
        if rb == 0:
            if jb >= len(b):
                break                      # b 已经展开完
            cb = b[jb]
            rb = int(b[jb + 1])
            jb += 2
        if ca != cb:
            return False                   # 当前字符不同
        take = min(ra, rb)                 # 两边一起吃掉的字符数
        ra -= take
        rb -= take
    # 两边都必须正好消费完
    return ra == 0 and rb == 0 and ia >= len(a) and jb >= len(b)`,
      idea: ["不展开字符串，直接让两个指针各自读自己那段编码。", "每次取出当前段还剩的字符数，比较当前字符是否相同，然后一起吃掉两边较小的一部分。", "直到两边都展开完；任何一处字符不同、或最后有一边多出剩余段，都说明展开结果不同。"],
      time: "O(段数)",
      space: "O(1)",
      methodName: "双指针逐段对比"
    },

    /* ---------------- 10. 删除指定值后的有效长度 ---------------- */
    {
      id: "ts2-remove-value-len",
      title: "删除指定值后的有效长度",
      difficulty: "简单",
      fn: "remove_value_len",
      params: [["nums", "int[]"], ["val", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和整数 `val`，把数组里所有等于 `val` 的元素「删掉」，其余元素保持原来的相对顺序。返回删除后剩下的元素个数（不需要真的返回新数组）。",
      constraints: ["0 <= nums.length <= 100", "-100 <= nums[i] <= 100", "-100 <= val <= 100"],
      notes: ["两个 3 被删掉，剩下 2 和 2，个数是 2。", "两个 2 被删掉，剩下 0、1、3、0、4，个数是 5。", "空数组没有元素，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        return [r.arr(n, -100, 100), r.int(-5, 5)];
      },
      edges: [
        [[3, 2, 2, 3], 3],
        [[0, 1, 2, 2, 3, 0, 4, 2], 2],
        [[], 3],
        [[1, 1, 1], 1],
        [[5], 4],
        [[-1, 0, -1], -1]
      ],
      cpp: `int remove_value_len(vector<int>& nums, int val) {
    // write 指向下一个「要保留的元素」应该写到的位置
    int write = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (nums[i] != val) {
            nums[write] = nums[i];
            write++;
        }
    }
    return write;
}`,
      py: `def remove_value_len(nums, val):
    # write 指向下一个「要保留的元素」应该写到的位置
    write = 0
    for x in nums:
        if x != val:
            nums[write] = x
            write += 1
    return write`,
      idea: ["用同向双指针：`write` 指向下一个可写位置，`i` 依次扫过全部元素。", "遇到不等于 `val` 的元素就写进 `write` 处，然后 `write` 前移。", "扫完后 `write` 的值就是保留下来的元素个数。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "同向双指针原地删除"
    },

    /* ---------------- 11. 有序数组去重后的剩余长度 ---------------- */
    {
      id: "ts2-dedupe-len",
      title: "有序数组去重后的剩余长度",
      difficulty: "简单",
      fn: "dedupe_len",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**非递减**整数数组 `nums`，原地删掉重复元素：每个值只保留一个，剩下的元素保持相对顺序。返回去重后剩下的元素个数。",
      constraints: ["0 <= nums.length <= 100", "-100 <= nums[i] <= 100", "nums 非递减"],
      notes: ["去重后是 [1,2]，个数是 2。", "全是 0，去重后只剩一个 0，个数是 1。", "没有重复元素，个数是 3。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const v = [];
        let cur = r.int(-100, 50);
        for (let k = 0; k < n; k++) {
          if (k > 0) cur += r.int(0, 3);
          v.push(cur);
        }
        return [v];
      },
      edges: [
        [[1, 1, 2]],
        [[0, 0, 0, 0]],
        [[1, 2, 3]],
        [[-1, -1, 0]],
        [[7]],
        [[-3, -3, -2, -2, -2]]
      ],
      cpp: `int dedupe_len(vector<int>& nums) {
    int n = (int)nums.size();
    if (n == 0) return 0;
    // write 是去重后最后一个有效元素的下一个位置
    int write = 1;
    for (int i = 1; i < n; i++) {
        if (nums[i] != nums[write - 1]) {
            nums[write] = nums[i];
            write++;
        }
    }
    return write;
}`,
      py: `def dedupe_len(nums):
    n = len(nums)
    if n == 0:
        return 0
    # write 是去重后最后一个有效元素的下一个位置
    write = 1
    for i in range(1, n):
        if nums[i] != nums[write - 1]:
            nums[write] = nums[i]
            write += 1
    return write`,
      idea: ["数组已经有序，所以重复值一定挨在一起。", "用同向双指针：`write` 记录当前保留区末尾，`i` 往后扫。", "只要 `nums[i]` 与保留区最后一个值不同，就把它接到保留区末尾。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "同向双指针去重"
    },

    /* ---------------- 12. 每个值只保留最后一次出现的数组 ---------------- */
    {
      id: "ts2-keep-last",
      title: "每个值只保留最后一次出现的数组",
      difficulty: "中等",
      fn: "keep_last",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums`，对每个出现过的值，只保留它**最后一次出现**的那个位置，按这些位置在数组中的先后顺序返回保留下来的值。",
      constraints: ["0 <= nums.length <= 100", "-50 <= nums[i] <= 50"],
      notes: ["1 的最后一次出现在下标 2，2 的最后一次出现在下标 1，3 在最后，所以返回 [2,1,3]。", "所有元素都是 1，只保留下标 2 上的那个 1，返回 [1]。", "没有重复值，原样返回 [1,2,3]。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.arr(n, -50, 50)];
        return [r.arr(n, 0, 5)];
      },
      edges: [
        [[1, 2, 1, 3]],
        [[1, 1, 1]],
        [[1, 2, 3]],
        [[3, 1, 3, 1]],
        [[-1, 0, -1]],
        [[2, 2, 1, 1, 2]]
      ],
      cpp: `vector<int> keep_last(vector<int>& nums) {
    int n = (int)nums.size();
    // 先记录每个值最后一次出现的下标
    unordered_map<int, int> last;
    for (int i = 0; i < n; i++) last[nums[i]] = i;
    // 再按顺序扫，只有「最后一次出现」才保留，顺序天然正确
    vector<int> ans;
    for (int i = 0; i < n; i++) {
        if (last[nums[i]] == i) ans.push_back(nums[i]);
    }
    return ans;
}`,
      py: `def keep_last(nums):
    n = len(nums)
    # 先记录每个值最后一次出现的下标
    last = {}
    for i in range(n):
        last[nums[i]] = i
    # 再按顺序扫，只有「最后一次出现」才保留，顺序天然正确
    ans = []
    for i in range(n):
        if last[nums[i]] == i:
            ans.append(nums[i])
    return ans`,
      idea: ["先用哈希表记下每个值最后一次出现的下标。", "再从前往后扫一遍原数组，只把「当前下标刚好是这个值最后一次出现的位置」的元素收进答案。", "这样保留下来的元素天然按位置升序排列。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "记录最后位置 + 顺序保留"
    },

    /* ---------------- 13. 偶数集中在左端的稳定分区 ---------------- */
    {
      id: "ts2-evens-first",
      title: "偶数集中在左端的稳定分区",
      difficulty: "简单",
      fn: "evens_first",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums`，把所有**偶数**移到数组左边、所有**奇数**移到右边，并且两类元素各自保持原来的相对顺序（稳定分区）。返回分区后的数组。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000", "0 算偶数"],
      notes: ["偶数 2、4 按原顺序在前，奇数 3、1 按原顺序在后，得到 [2,4,3,1]。", "全是奇数，顺序不变，仍是 [1,3,5]。", "全是偶数，顺序不变，仍是 [2,4]。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        return [r.arr(n, -20, 20)];
      },
      edges: [
        [[3, 1, 2, 4]],
        [[1, 3, 5]],
        [[2, 4]],
        [[0, 1]],
        [[-2, 3]],
        [[5, -4, 7, -6]]
      ],
      cpp: `vector<int> evens_first(vector<int>& nums) {
    vector<int> ans;
    // 第一趟只挑偶数，天然保持相对顺序
    for (int x : nums) {
        if (x % 2 == 0) ans.push_back(x);
    }
    // 第二趟只挑奇数，接在偶数后面
    for (int x : nums) {
        if (x % 2 != 0) ans.push_back(x);
    }
    return ans;
}`,
      py: `def evens_first(nums):
    ans = []
    # 第一趟只挑偶数，天然保持相对顺序
    for x in nums:
        if x % 2 == 0:
            ans.append(x)
    # 第二趟只挑奇数，接在偶数后面
    for x in nums:
        if x % 2 != 0:
            ans.append(x)
    return ans`,
      idea: ["稳定分区要求同一类元素的相对顺序不变，所以不能随意交换两端的元素。", "用两趟扫描：第一趟把偶数按顺序收集，第二趟把奇数按顺序接在后面。", "两趟都只从头扫一遍，结果就是稳定的偶数在前、奇数在后。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "两趟扫描稳定分区"
    },

    /* ---------------- 14. 按阈值分区的分界下标 ---------------- */
    {
      id: "ts2-partition-count",
      title: "按阈值分区的分界下标",
      difficulty: "简单",
      fn: "partition_count",
      params: [["nums", "int[]"], ["threshold", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums` 和阈值 `threshold`。把所有**严格小于** `threshold` 的元素都挪到左边后，返回分界线的下标——也就是严格小于 `threshold` 的元素个数。",
      constraints: ["0 <= nums.length <= 100", "-100 <= nums[i] <= 100", "-100 <= threshold <= 100"],
      notes: ["小于 4 的元素是 1 和 2，共 2 个，分界下标是 2。", "没有元素严格小于 1，分界下标是 0。", "两个元素都小于 3，分界下标是 2。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        return [r.arr(n, -100, 100), r.int(-50, 50)];
      },
      edges: [
        [[1, 5, 2, 8], 4],
        [[5, 6], 1],
        [[1, 2], 3],
        [[], 0],
        [[1, 1, 1], 1],
        [[-3, 4, -5], 0]
      ],
      cpp: `int partition_count(vector<int>& nums, int threshold) {
    // 用左右两个指针从两端往中间扫描，统计严格小于阈值的元素个数
    int left = 0;
    int right = (int)nums.size() - 1;
    int count = 0;
    while (left <= right) {
        if (nums[left] < threshold) {
            count++;
            left++;
        } else if (nums[right] >= threshold) {
            right--;
        } else {
            // 左端不小、右端不小，说明左右可以互换，分界计数里左端让开
            count++;
            left++;
            right--;
        }
    }
    return count;
}`,
      py: `def partition_count(nums, threshold):
    # 用左右两个指针从两端往中间扫描，统计严格小于阈值的元素个数
    left = 0
    right = len(nums) - 1
    count = 0
    while left <= right:
        if nums[left] < threshold:
            count += 1
            left += 1
        elif nums[right] >= threshold:
            right -= 1
        else:
            # 左端不小、右端不小，说明左右可以互换，分界计数里左端让开
            count += 1
            left += 1
            right -= 1
    return count`,
      idea: ["分界下标就是严格小于阈值的元素个数，所以本质上是统计数量。", "用左右两个指针从两端向中间夹：左边的元素若小于阈值就计入并前移，否则尝试把右端不小于阈值的元素排除。", "两端都停住时，把左端计入、两个指针同时内收，扫描完就能得到总数。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "左右指针夹逼计数"
    },

    /* ---------------- 15. 身高差不超过k的最大配对数 ---------------- */
    {
      id: "ts2-max-pairs",
      title: "身高差不超过k的最大配对数",
      difficulty: "中等",
      fn: "max_pairs",
      params: [["heights", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定 `n` 个人的身高数组 `heights` 和非负整数 `k`。把这些人两两配对，要求每一对两人的身高差**不超过 `k`**，每个人最多属于一对。最多能配出多少对？",
      constraints: ["0 <= heights.length <= 100", "1 <= heights[i] <= 100", "0 <= k <= 20"],
      points: ["先按身高排序，再用两个指针从前往后做贪心配对。"],
      notes: ["排序后是 1、2、3、4，可以配成 (1,2) 和 (3,4)，共 2 对。", "排序后是 1、2、5，(1,2) 差 1 可以配，5 落单，共 1 对。", "三个 10 的身高差都是 0，只能配一对，共 1 对。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        return [r.arr(n, 1, 100), r.int(0, 20)];
      },
      edges: [
        [[1, 2, 3, 4], 1],
        [[1, 5, 2], 2],
        [[10, 10, 10], 0],
        [[1, 4, 7], 3],
        [[], 0],
        [[1, 2], 5]
      ],
      cpp: `int max_pairs(vector<int>& heights, int k) {
    // 先复制一份并做插入排序（原数组保持不动）
    vector<int> a;
    for (int x : heights) a.push_back(x);
    for (int i = 1; i < (int)a.size(); i++) {
        int key = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
    // 贪心：从最小的人开始，能和后面一个人配上就配掉，两个指针各跳两格
    int i = 0;
    int pairs = 0;
    while (i + 1 < (int)a.size()) {
        if (a[i + 1] - a[i] <= k) {
            pairs++;
            i += 2;
        } else {
            i += 1;
        }
    }
    return pairs;
}`,
      py: `def max_pairs(heights, k):
    # 先复制一份并排序（原数组保持不动）
    a = sorted(heights)
    # 贪心：从最小的人开始，能和后面一个人配上就配掉，两个指针各跳两格
    i = 0
    pairs = 0
    while i + 1 < len(a):
        if a[i + 1] - a[i] <= k:
            pairs += 1
            i += 2
        else:
            i += 1
    return pairs`,
      idea: ["先把身高排序，这样「身高接近」的人会挨在一起。", "从最小的人开始：如果它和紧跟其后的人身高差不超过 `k`，就配成一对；否则这个人注定无法和任何人配对，直接跳过。", "配对成功后两个人都用掉，指针前进两格；否则只前进一格。这样贪心能得到最大配对数。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "排序 + 同向双指针贪心"
    },

    /* ---------------- 16. 无序数组按首次出现去重 ---------------- */
    {
      id: "ts2-unsorted-dedupe",
      title: "无序数组按首次出现去重",
      difficulty: "简单",
      fn: "unsorted_dedupe",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个无序的整数数组 `nums`，其中每个元素都在 `0` 到 `50` 之间。请删除重复元素，但保留每个值**第一次出现**的位置，返回顺序与原数组一致的去重结果。",
      constraints: ["0 <= nums.length <= 100", "0 <= nums[i] <= 50"],
      notes: ["3、1 是第一次出现，第二个 3 和第二个 1 都是重复的，返回 [3,1,2]。", "所有元素都是 5，只保留第一个，返回 [5]。", "没有重复元素，原样返回 [0,1,2]。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 3 === 0) return [r.arr(n, 0, 50)];
        return [r.arr(n, 0, 6)];
      },
      edges: [
        [[3, 1, 3, 2, 1]],
        [[5, 5, 5]],
        [[0, 1, 2]],
        [[1, 2, 1, 2]],
        [[7, 7, 8, 7]],
        [[4, 3, 4]]
      ],
      cpp: `vector<int> unsorted_dedupe(vector<int>& nums) {
    // seen 记录一个值是否已经出现过
    unordered_map<int, int> seen;
    vector<int> ans;
    for (int x : nums) {
        if (!seen.count(x)) {         // 第一次出现才保留
            seen[x] = 1;
            ans.push_back(x);
        }
    }
    return ans;
}`,
      py: `def unsorted_dedupe(nums):
    # 用集合记录已经出现过的值
    seen = set()
    ans = []
    for x in nums:
        if x not in seen:             # 第一次出现才保留
            seen.add(x)
            ans.append(x)
    return ans`,
      idea: ["顺序扫描数组，用一个集合记录已经出现过的值。", "遇到没出现过的值就把它追加到答案里并记入集合。", "重复出现的值直接跳过，这样答案保持了每个值的首次出现顺序。"],
      time: "O(n)",
      space: "O(值域)",
      methodName: "集合去重 + 顺序保留"
    },

    /* ---------------- 17. 按原顺序挑出只出现一次的元素 ---------------- */
    {
      id: "ts2-keep-singletons",
      title: "按原顺序挑出只出现一次的元素",
      difficulty: "中等",
      fn: "keep_singletons",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums`，请挑出所有**恰好只出现一次**的元素，并按它们在原数组中出现的先后顺序返回。",
      constraints: ["0 <= nums.length <= 100", "-10 <= nums[i] <= 10"],
      notes: ["1 出现两次、2 出现两次，只有 3 和 4 各出现一次，返回 [3,4]。", "三个 1 都不是唯一的，返回空数组。", "每个元素都只出现一次，原样返回 [1,2,3]。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 2 === 0) return [r.arr(n, -10, 10)];
        return [r.arr(n, 0, 3)];
      },
      edges: [
        [[1, 2, 2, 3, 1, 4]],
        [[1, 1, 1]],
        [[5]],
        [[1, 2, 3]],
        [[2, 3, 2, 4, 4]],
        [[0, 0, 1]]
      ],
      cpp: `vector<int> keep_singletons(vector<int>& nums) {
    // 第一趟统计每个值出现的次数
    unordered_map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    // 第二趟按原顺序挑出次数恰好为 1 的元素
    vector<int> ans;
    for (int x : nums) {
        if (cnt[x] == 1) ans.push_back(x);
    }
    return ans;
}`,
      py: `def keep_singletons(nums):
    # 第一趟统计每个值出现的次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    # 第二趟按原顺序挑出次数恰好为 1 的元素
    ans = []
    for x in nums:
        if cnt[x] == 1:
            ans.append(x)
    return ans`,
      idea: ["第一趟统计每个值出现的次数。", "第二趟按原顺序扫描，只保留出现次数恰好为 1 的元素。", "两趟都是 `O(n)`，结果天然保持原数组顺序。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "计数 + 顺序筛选"
    },

    /* ---------------- 18. 删除出现次数超过k次的元素 ---------------- */
    {
      id: "ts2-remove-over-k",
      title: "删除出现次数超过k次的元素",
      difficulty: "中等",
      fn: "remove_over_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和非负整数 `k`。如果某个值的**总出现次数超过 `k`**，就把这个值的所有元素全部删掉；否则保留。请返回删除后剩下的数组，顺序不变。",
      constraints: ["0 <= nums.length <= 100", "0 <= nums[i] <= 20", "0 <= k <= 3"],
      notes: ["2 出现了 3 次，超过 k=2，全部删掉；1 出现 2 次保留，3 出现 1 次保留，返回 [1,1,3]。", "1 出现 3 次超过 k=2，全部删掉，返回空数组。", "k=0 时所有出现过的值都算超标，全部删掉，返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        return [r.arr(n, 0, 5), r.int(0, 3)];
      },
      edges: [
        [[1, 1, 2, 2, 2, 3], 2],
        [[1, 1, 1], 2],
        [[1, 2, 3], 0],
        [[4, 4, 5], 1],
        [[1, 2, 2, 1], 2],
        [[7, 7, 7, 8], 3]
      ],
      cpp: `vector<int> remove_over_k(vector<int>& nums, int k) {
    // 先统计每个值的总出现次数
    unordered_map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    // 再按原顺序保留「总次数不超过 k」的元素
    vector<int> ans;
    for (int x : nums) {
        if (cnt[x] <= k) ans.push_back(x);
    }
    return ans;
}`,
      py: `def remove_over_k(nums, k):
    # 先统计每个值的总出现次数
    cnt = {}
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    # 再按原顺序保留「总次数不超过 k」的元素
    ans = []
    for x in nums:
        if cnt[x] <= k:
            ans.append(x)
    return ans`,
      idea: ["第一趟统计每个值在整个数组中出现的总次数。", "第二趟按原顺序扫描，只保留总次数不超过 `k` 的值。", "注意判断依据是整个数组里的总次数，而不是到当前位置为止的次数。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "计数 + 顺序筛选"
    },

    /* ---------------- 19. 把指定值全部移到数组开头 ---------------- */
    {
      id: "ts2-move-target-front",
      title: "把指定值全部移到数组开头",
      difficulty: "简单",
      fn: "move_target_front",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和整数 `target`，把所有等于 `target` 的元素移到数组开头，其余元素保持原来的相对顺序放在后面。返回移动后的数组。",
      constraints: ["0 <= nums.length <= 100", "-50 <= nums[i] <= 50", "-50 <= target <= 50"],
      notes: ["两个 0 都移到前面，1 和 3 保持顺序跟在后面，得到 [0,0,1,3]。", "没有元素等于 4，数组不变，仍是 [1,2,3]。", "两个 2 已经在前面，保持顺序，仍是 [2,2,1]。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        return [r.arr(n, -50, 50), r.int(-5, 5)];
      },
      edges: [
        [[0, 1, 0, 3], 0],
        [[1, 2, 3], 4],
        [[2, 2, 1], 2],
        [[], 0],
        [[1, 0, 1, 0], 1],
        [[3, 1, 3], 3]
      ],
      cpp: `vector<int> move_target_front(vector<int>& nums, int target) {
    vector<int> ans;
    // 第一趟收集所有 target，保持相对顺序
    for (int x : nums) {
        if (x == target) ans.push_back(x);
    }
    // 第二趟收集其余元素，保持相对顺序
    for (int x : nums) {
        if (x != target) ans.push_back(x);
    }
    return ans;
}`,
      py: `def move_target_front(nums, target):
    ans = []
    # 第一趟收集所有 target，保持相对顺序
    for x in nums:
        if x == target:
            ans.append(x)
    # 第二趟收集其余元素，保持相对顺序
    for x in nums:
        if x != target:
            ans.append(x)
    return ans`,
      idea: ["要稳定地把 target 全部挪到前面，可以两趟扫描。", "第一趟只挑等于 `target` 的元素，按原顺序排成前半段。", "第二趟只挑不等于 `target` 的元素，按原顺序接在后面。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "两趟扫描重排"
    },

    /* ---------------- 20. 最长连续严格递增段的长度 ---------------- */
    {
      id: "ts2-longest-increasing-run",
      title: "最长连续严格递增段的长度",
      difficulty: "简单",
      fn: "longest_increasing_run",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，求**连续且严格递增**的子数组的最长长度。相邻两个元素必须满足前者严格小于后者。空数组返回 `0`。",
      constraints: ["0 <= nums.length <= 100", "-1000 <= nums[i] <= 1000"],
      notes: ["1、2、3 严格递增，长度是 3。", "整个数组是递减的，任何一段最长只有 1。", "1、1 不严格递增，但 1、2 严格递增，最长长度是 2。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        return [r.arr(n, -20, 20)];
      },
      edges: [
        [[1, 2, 3, 2]],
        [[3, 2, 1]],
        [[1, 1, 2]],
        [[]],
        [[5]],
        [[1, 2, 2, 3, 4]]
      ],
      cpp: `int longest_increasing_run(vector<int>& nums) {
    int n = (int)nums.size();
    if (n == 0) return 0;
    int best = 1;
    int cur = 1;                      // 当前严格递增段的长度
    for (int i = 1; i < n; i++) {
        if (nums[i] > nums[i - 1]) {
            cur++;
        } else {
            cur = 1;                  // 断了，重新开始
        }
        if (cur > best) best = cur;
    }
    return best;
}`,
      py: `def longest_increasing_run(nums):
    n = len(nums)
    if n == 0:
        return 0
    best = 1
    cur = 1                           # 当前严格递增段的长度
    for i in range(1, n):
        if nums[i] > nums[i - 1]:
            cur += 1
        else:
            cur = 1                   # 断了，重新开始
        best = max(best, cur)
    return best`,
      idea: ["从左往右扫描，用一个变量记录当前严格递增段已经有多长。", "如果当前元素比前一个大，就把当前长度加一；否则当前段结束，长度重置为 1。", "过程中取到的最大值就是答案。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次扫描累计段长"
    },

    /* ---------------- 21. 使两段元素和之差最小的分界下标 ---------------- */
    {
      id: "ts2-min-split-diff",
      title: "使两段元素和之差最小的分界下标",
      difficulty: "中等",
      fn: "min_split_index",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，选一个分界下标 `l`（`0 <= l <= n`），把数组切成前缀 `nums[0..l-1]` 和后缀 `nums[l..n-1]`。返回使两段元素和之差的**绝对值最小**的 `l`；若有并列，返回较小的 `l`。",
      constraints: ["0 <= nums.length <= 100", "-100 <= nums[i] <= 100"],
      points: ["先算出总和，再从左往右移动分割点，前缀和每步只变一个元素。"],
      notes: ["总和是 10：l=3 时前缀和 6、后缀和 4，差 2 最小，所以返回 3。", "只有一个元素：l=0 与 l=1 的差都是 5，并列取较小的 0。", "总和是 0，不切时两段和都是 0，差也是 0，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[1, 2, 3, 4]],
        [[5]],
        [[-1, 1]],
        [[2, 2, 2]],
        [[1, 2]],
        [[-5, 5, 5]]
      ],
      cpp: `int min_split_index(vector<int>& nums) {
    int n = (int)nums.size();
    long long total = 0;
    for (int x : nums) total += x;
    long long left = 0;
    long long bestDiff = -1;
    int bestL = 0;
    for (int l = 0; l <= n; l++) {
        long long right = total - left;
        long long diff = left - right;
        if (diff < 0) diff = -diff;   // 取绝对值
        if (bestDiff == -1 || diff < bestDiff) {
            bestDiff = diff;          // 严格更小才换，并列保留较小的 l
            bestL = l;
        }
        if (l < n) left += nums[l];   // 前缀和右移一格
    }
    return bestL;
}`,
      py: `def min_split_index(nums):
    n = len(nums)
    total = sum(nums)
    left = 0
    best_diff = -1
    best_l = 0
    for l in range(n + 1):
        right = total - left
        diff = abs(left - right)
        if best_diff == -1 or diff < best_diff:
            best_diff = diff          # 严格更小才换，并列保留较小的 l
            best_l = l
        if l < n:
            left += nums[l]           # 前缀和右移一格
    return best_l`,
      idea: ["先求整个数组的总和 `total`。", "从 `l = 0` 开始向右移动分界点，维护前缀和 `left`；后缀和就是 `total - left`。", "每一步比较两段和之差的绝对值，严格更小才更新答案（保证并列时取较小的 `l`）。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "前缀和移动分界点"
    },

    /* ---------------- 22. 每段和不超过k的最少分段数 ---------------- */
    {
      id: "ts2-min-segments",
      title: "每段和不超过k的最少分段数",
      difficulty: "中等",
      fn: "min_segments",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**正整数**数组 `nums` 和正整数 `k`（保证每个元素都不超过 `k`）。请把数组按原顺序切成尽量少的连续段，使**每一段的元素和都不超过 `k`**，返回最少段数。",
      constraints: ["1 <= nums.length <= 100", "1 <= nums[i] <= 20", "1 <= k <= 100", "nums[i] <= k"],
      points: ["每段装到「再装一个就超」为止，这样段数最少。"],
      notes: ["1 + 2 = 3 不超过 3，再加 3 就超了，所以切成 [1,2] 和 [3]，共 2 段。", "每个元素都是 1、k 也是 1，只能一个元素一段，共 3 段。", "只有一个元素 5，恰好不超过 5，一段就够。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const k = r.int(20, 100);
        return [r.arr(n, 1, 20), k];
      },
      edges: [
        [[1, 2, 3], 3],
        [[1, 1, 1], 1],
        [[5], 5],
        [[2, 3, 1], 4],
        [[2, 2], 3],
        [[1, 1, 1, 1], 2]
      ],
      cpp: `int min_segments(vector<int>& nums, int k) {
    int segments = 1;                 // 至少一段
    int cur = 0;                      // 当前段的和
    for (int x : nums) {
        if (cur + x > k) {
            segments++;               // 装不下就另起一段
            cur = x;
        } else {
            cur += x;
        }
    }
    return segments;
}`,
      py: `def min_segments(nums, k):
    segments = 1                      # 至少一段
    cur = 0                           # 当前段的和
    for x in nums:
        if cur + x > k:
            segments += 1             # 装不下就另起一段
            cur = x
        else:
            cur += x
    return segments`,
      idea: ["元素都是正数，所以段越长和越大；要让段数最少，每一段都应该尽量装满。", "从左往右贪心：能接着装就把当前元素放进当前段。", "一旦加入会超过 `k`，就另起一段，把当前元素作为新段的第一项。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "贪心同向累加"
    },

    /* ---------------- 23. 判断字符串是否为循环移位 ---------------- */
    {
      id: "ts2-rotate-check",
      title: "判断字符串是否为循环移位",
      difficulty: "中等",
      fn: "is_rotation",
      params: [["a", "string"], ["b", "string"]],
      ret: "bool",
      cases: 32,
      intro: "给定两个只含小写字母、长度相同的非空字符串 `a` 和 `b`。`b` 是否可以通过把 `a` 的某个前缀搬到末尾（循环移位）得到？完全相同也算循环移位。",
      constraints: ["1 <= a.length = b.length <= 100", "a、b 只含小写字母"],
      points: ["枚举循环移位的起点，用双指针逐字符比较。"],
      notes: ["abc 往前循环移位一格得到 bca，答案是 true。", "abc 和 acb 字符顺序不同，任何循环移位都得不到 acb，答案是 false。", "只有一个字符，和它自己相同，答案是 true。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const a = r.str(n, "abc");
        if (i % 3 !== 2) {
          const shift = r.int(0, n - 1);
          return [a, a.slice(shift) + a.slice(0, shift)];
        }
        return [a, r.str(n, "abc")];
      },
      edges: [
        ["abc", "bca"],
        ["abc", "acb"],
        ["a", "a"],
        ["abc", "abc"],
        ["ab", "ba"],
        ["abc", "cab"]
      ],
      cpp: `bool is_rotation(string& a, string& b) {
    int n = (int)a.size();
    if (n != (int)b.size()) return false;
    // 枚举 b 对应 a 的循环起点 start，逐字符比较
    for (int start = 0; start < n; start++) {
        bool ok = true;
        for (int k = 0; k < n; k++) {
            int pos = start + k;
            if (pos >= n) pos -= n;         // 循环取下标
            if (a[pos] != b[k]) {
                ok = false;
                break;
            }
        }
        if (ok) return true;
    }
    return false;
}`,
      py: `def is_rotation(a, b):
    n = len(a)
    if n != len(b):
        return False
    # 枚举 b 对应 a 的循环起点 start，逐字符比较
    for start in range(n):
        ok = True
        for k in range(n):
            pos = (start + k) % n        # 循环取下标
            if a[pos] != b[k]:
                ok = False
                break
        if ok:
            return True
    return False`,
      idea: ["循环移位只是换了一个「从哪里开始读」的起点。", "枚举 `b` 的第一个字符对应 `a` 的哪个起点，再从该起点开始逐个字符比较。", "所有起点都对不上就说明 `b` 不是 `a` 的循环移位。"],
      time: "O(n²)",
      space: "O(1)",
      methodName: "枚举起点 + 双指针比较"
    },

    /* ---------------- 24. 删除字符串中的全部空格 ---------------- */
    {
      id: "ts2-remove-spaces",
      title: "删除字符串中的全部空格",
      difficulty: "简单",
      fn: "remove_spaces",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定一个只含小写字母和空格的字符串 `s`，删掉其中**所有的空格**，其余字符保持原来的顺序。返回删除后的字符串。",
      constraints: ["0 <= s.length <= 100", "s 只含小写字母和空格"],
      notes: ["删掉中间的空格后得到 abc。", "全是空格，删完变成空串。", "没有空格，原样返回 abc。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        return [r.str(n, "abc ")];
      },
      edges: [
        ["a b c"],
        ["   "],
        ["abc"],
        [""],
        [" a"],
        ["a  b"]
      ],
      cpp: `string remove_spaces(string& s) {
    // 同向双指针：只把非空格字符按顺序接进答案
    string out = "";
    for (char c : s) {
        if (c != ' ') out.push_back(c);
    }
    return out;
}`,
      py: `def remove_spaces(s):
    # 只把非空格字符按顺序接进答案
    out = []
    for c in s:
        if c != " ":
            out.append(c)
    return "".join(out)`,
      idea: ["用同向双指针的思路：读指针扫过原字符串，写指针只管把非空格字符接起来。", "遇到非空格字符就追加到答案末尾，遇到空格直接跳过。", "扫描结束，答案就是删除全部空格后的字符串。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "同向双指针筛选"
    },

    /* ---------------- 25. 按箭头跳转能到达的不同位置数 ---------------- */
    {
      id: "ts2-reachable-count",
      title: "按箭头跳转能到达的不同位置数",
      difficulty: "中等",
      fn: "reachable_count",
      params: [["next", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `next`，`next[i]` 是从位置 `i` 出发下一步跳到的位置，`-1` 表示终止。从位置 0 出发一直跳，**重复到达某个位置或遇到 `-1`** 就停下。返回这个过程中一共访问了多少个**不同**的位置（起点也算）。",
      constraints: ["1 <= next.length <= 100", "next[i] 是 -1 或范围 [0, next.length-1] 内的下标"],
      notes: ["0 号位置就是终点，只访问了 1 个位置。", "0 跳到 1、1 跳到终点，共访问 2 个位置。", "路径是 0 → 1 → 2 → 0，三个位置都不同，共 3 个。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const v = [];
        if (i % 3 === 0) {
          for (let k = 0; k < n; k++) v.push(r.bool() ? -1 : r.int(0, n - 1));
        } else if (i % 3 === 1) {
          for (let k = 0; k < n - 1; k++) v.push(k + 1);
          v.push(-1);
        } else {
          for (let k = 0; k < n - 1; k++) v.push(k + 1);
          v.push(r.int(0, n - 1));
        }
        return [v];
      },
      edges: [
        [[-1]],
        [[1, -1]],
        [[1, 2, 0]],
        [[0]],
        [[1, 2, 3, 1]],
        [[1, 2, -1]]
      ],
      cpp: `int reachable_count(vector<int>& next) {
    // seen 记录已经到过的位置
    unordered_map<int, int> seen;
    int cur = 0;
    int count = 0;
    while (cur != -1 && !seen.count(cur)) {
        seen[cur] = 1;                // 标记到过
        count++;
        cur = next[cur];              // 继续往下跳
    }
    return count;
}`,
      py: `def reachable_count(next):
    # seen 记录已经到过的位置
    seen = set()
    cur = 0
    count = 0
    while cur != -1 and cur not in seen:
        seen.add(cur)                 # 标记到过
        count += 1
        cur = next[cur]               # 继续往下跳
    return count`,
      idea: ["从位置 0 出发，沿 `next` 一直往下跳。", "每到一个没访问过的位置就计数加一并标记；遇到 `-1` 或重复位置就停止。", "用集合记录访问过的位置，计数就是不同位置的个数。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "跳转模拟 + 去重"
    }
  ]
};
