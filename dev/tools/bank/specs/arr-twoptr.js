/* 喵站 · 题库 spec · 双指针 25 题
 *
 * 覆盖：相向双指针 / 同向快慢指针 / 有序数组去重 / 原地删除元素 / 合并两个有序数组 /
 *       颜色分类 / 判断回文 / 两数之和（有序数组）等。
 * 出题口径见 dev/tools/bank/README.md；自检命令：
 *   node dev/tools/bank/check.js dev/tools/bank/specs/arr-twoptr.js
 */
function sortedVals(r, n, lo, hi) {
  const a = r.arr(n, lo, hi);
  a.sort(function (x, y) { return x - y; });
  return a;
}
function sortedUniqueVals(r, n, lo, hi) {
  const seen = Object.create(null);
  const out = [];
  let guard = 0;
  while (out.length < n && guard < n * 60 + 200) {
    guard++;
    const v = r.int(lo, hi);
    if (!seen[v]) { seen[v] = true; out.push(v); }
  }
  out.sort(function (x, y) { return x - y; });
  return out;
}

module.exports = {
  topic: "双指针",
  problems: [
    {
      id: "at-two-sum-sorted",
      title: "有序数组两数之和",
      difficulty: "简单",
      fn: "two_sum_sorted",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int[]",
      cases: 48,
      intro: "给定一个**按非递减顺序排列**的整数数组 `nums` 和一个整数 `target`，请找出数组里**恰好一对**下标 `i < j`，使 `nums[i] + nums[j] == target`，返回 `[i, j]`（下标从 0 开始）。保证答案恰好存在一对，且同一个元素不能使用两次。",
      constraints: ["2 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9", "nums 严格递增（元素互不相同）", "保证恰好存在一对满足条件的下标"],
      points: ["别写两层循环：数组有序，一个指针在头、一个指针在尾，就能边走边缩。"],
      notes: ["2 + 7 = 9，所以答案是 [0, 1]。", "1 + 2 = 3，答案是 [0, 1]。", "-3 + 4 = 1，答案是 [0, 2]。"],
      gen: function (r, i) {
        const n = r.int(2, 200);
        for (let attempt = 0; attempt < 40; attempt++) {
          const nums = sortedUniqueVals(r, n, -1000000000, 1000000000);
          if (nums.length < 2) continue;
          const a = r.int(0, nums.length - 2);
          const b = r.int(a + 1, nums.length - 1);
          const target = nums[a] + nums[b];
          let pairs = 0, p = 0, q = nums.length - 1;
          while (p < q) {
            const s = nums[p] + nums[q];
            if (s === target) { pairs++; p++; q--; }
            else if (s < target) p++;
            else q--;
          }
          if (pairs === 1) return [nums, target];
        }
        return [[0, 1], 1];
      },
      edges: [
        [[2, 7, 11, 15], 9],
        [[1, 2], 3],
        [[-3, 0, 4], 1],
        [[1, 3, 5, 9], 10],
        [[-1000000000, 1000000000], 0]
      ],
      cpp: `vector<int> two_sum_sorted(vector<int>& nums, int target) {
    // 相向双指针：和偏小就让左指针右移，和偏大就让右指针左移
    int i = 0, j = (int)nums.size() - 1;
    while (i < j) {
        int s = nums[i] + nums[j];
        if (s == target) {
            vector<int> ans;
            ans.push_back(i);
            ans.push_back(j);
            return ans;
        }
        if (s < target) i++;
        else j--;
    }
    vector<int> none;
    return none;
}`,
      py: `def two_sum_sorted(nums, target):
    # 相向双指针：和偏小左指针右移，和偏大右指针左移
    i, j = 0, len(nums) - 1
    while i < j:
        s = nums[i] + nums[j]
        if s == target:
            return [i, j]
        if s < target:
            i += 1
        else:
            j -= 1
    return []`,
      idea: ["数组有序，所以「当前和偏小」意味着左指针需要右移变大；「当前和偏大」意味着右指针需要左移变小。", "两个指针从两端向中间夹，最多走 n 步就结束。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "相向双指针"
    },
    {
      id: "at-three-sum",
      title: "三数之和",
      difficulty: "中等",
      fn: "three_sum",
      params: [["nums", "int[]"]],
      ret: "int[][]",
      cases: 40,
      intro: "给定一个**按非递减顺序排列**的整数数组 `nums`，找出所有和为 `0` 且**下标互不相同**的三元组 `[a, b, c]`（满足 `a <= b <= c`）。答案中不允许出现重复的三元组，三元组按第一个数、再按第二个数从小到大排列。",
      constraints: ["3 <= nums.length <= 60", "-1000 <= nums[i] <= 1000", "nums 已按非递减顺序排列"],
      points: ["固定第一个数后，剩下两个数就是「有序数组两数之和」，用相向双指针即可。"],
      notes: ["两个三元组分别是 [-1,-1,2] 和 [-1,0,1]。", "0+1+2=3，凑不出 0，答案为空。", "只有 -2+0+2=0，答案是 [[-2,0,2]]。"],
      gen: function (r, i) {
        const n = r.int(3, 60);
        const mode = i % 4;
        if (mode === 0) return [sortedVals(r, n, -20, 20)];
        if (mode === 1) return [sortedVals(r, n, -5, 5)];
        if (mode === 2) return [sortedVals(r, n, 0, 30)];
        return [sortedVals(r, n, -30, 0)];
      },
      edges: [
        [[-4, -1, -1, 0, 1, 2]],
        [[0, 1, 2]],
        [[-2, 0, 0, 2, 2]],
        [[0, 0, 0]],
        [[-1, 0, 1]]
      ],
      cpp: `vector<vector<int>> three_sum(vector<int>& nums) {
    // 输入有序：固定第一个数，剩下两个数用相向双指针去找
    vector<vector<int>> ans;
    int n = (int)nums.size();
    for (int i = 0; i < n - 2; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;   // 跳过重复的第一个数
        int l = i + 1, r = n - 1;
        while (l < r) {
            int s = nums[i] + nums[l] + nums[r];
            if (s == 0) {
                vector<int> tri;
                tri.push_back(nums[i]);
                tri.push_back(nums[l]);
                tri.push_back(nums[r]);
                ans.push_back(tri);
                int lv = nums[l], rv = nums[r];
                while (l < r && nums[l] == lv) l++;   // 跳过重复的第二个数
                while (l < r && nums[r] == rv) r--;   // 跳过重复的第三个数
            } else if (s < 0) {
                l++;
            } else {
                r--;
            }
        }
    }
    return ans;
}`,
      py: `def three_sum(nums):
    # 输入有序：固定第一个数，剩下两个数用相向双指针去找
    ans = []
    n = len(nums)
    for i in range(n - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        l, r = i + 1, n - 1
        while l < r:
            s = nums[i] + nums[l] + nums[r]
            if s == 0:
                ans.append([nums[i], nums[l], nums[r]])
                lv, rv = nums[l], nums[r]
                while l < r and nums[l] == lv:
                    l += 1
                while l < r and nums[r] == rv:
                    r -= 1
            elif s < 0:
                l += 1
            else:
                r -= 1
    return ans`,
      idea: ["外层固定第一个数 `nums[i]`，问题变成在 `i+1..n-1` 里找两数之和等于 `-nums[i]`。", "内层用相向双指针，和偏小移左指针、偏大移右指针；找到一组后跳过相同的值，保证不重复。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "排序 + 双指针"
    },
    {
      id: "at-container-water",
      title: "盛最多水的容器",
      difficulty: "中等",
      fn: "max_water",
      params: [["height", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个长度为 `n` 的非负整数数组 `height`，第 `k` 个元素表示竖直线段的高度。任选两条竖线（下标 `i < j`），它们与横轴围成的容器能装的水量为 `min(height[i], height[j]) * (j - i)`。返回能装的最大水量。",
      constraints: ["2 <= height.length <= 200", "0 <= height[i] <= 10^6"],
      points: ["容量由较矮的那根柱子决定，所以每次移动较矮一侧的指针，才有可能让面积变大。"],
      notes: ["选高度 8 和 7 的两根柱子，宽度 7，水量 = 7 × 7 = 49。", "两根柱子高都是 1、宽 1，水量 = 1。", "高度都是 0，装不了水。"],
      gen: function (r, i) {
        const n = r.int(2, 200);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, 0, 10)];
        if (mode === 1) return [r.arr(n, 0, 1000000)];
        if (mode === 2) return [r.arr(n, 0, 1000)];
        const v = r.arr(n, 0, 3);
        v[r.int(0, n - 1)] = 1000000;
        return [v];
      },
      edges: [
        [[1, 8, 6, 2, 5, 4, 8, 3, 7]],
        [[1, 1]],
        [[0, 0]],
        [[1, 2, 1]],
        [[0, 1000000, 0]]
      ],
      cpp: `int max_water(vector<int>& height) {
    // 相向双指针：每次结算当前面积，再移动较矮的一侧
    int i = 0, j = (int)height.size() - 1;
    int best = 0;
    while (i < j) {
        int h = height[i] < height[j] ? height[i] : height[j];
        int area = h * (j - i);
        if (area > best) best = area;
        if (height[i] < height[j]) i++;
        else j--;
    }
    return best;
}`,
      py: `def max_water(height):
    # 相向双指针：每次结算当前面积，再移动较矮的一侧
    i, j = 0, len(height) - 1
    best = 0
    while i < j:
        h = height[i]
        if height[j] < h:
            h = height[j]
        area = h * (j - i)
        if area > best:
            best = area
        if height[i] < height[j]:
            i += 1
        else:
            j -= 1
    return best`,
      idea: ["水量 = 两柱较矮者高度 × 下标距离。", "宽度只会随着指针内移而变小，所以想让面积变大只能指望容器变高，于是每次丢掉较矮的那根柱子。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "相向双指针"
    },
    {
      id: "at-sorted-squares",
      title: "有序数组的平方",
      difficulty: "简单",
      fn: "sorted_squares",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定一个**按非递减顺序排列**的整数数组 `nums`，返回每个元素平方后、再按非递减顺序排列的新数组。",
      constraints: ["0 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "nums 已按非递减顺序排列"],
      points: ["平方以后最大的数只可能来自原数组的最左端（最负）或最右端（最大），从两端往中间取即可。"],
      notes: ["平方后是 [16,1,0,9,100]，排序得到 [0,1,9,16,100]。", "(-1)^2 = 1。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 4;
        if (mode === 0) return [sortedVals(r, n, -1000, 1000)];
        if (mode === 1) return [sortedVals(r, n, -1000, 0)];
        if (mode === 2) return [sortedVals(r, n, 0, 1000)];
        return [sortedVals(r, n, -5, 5)];
      },
      edges: [
        [[-4, -1, 0, 3, 10]],
        [[-1]],
        [[]],
        [[-5, -3, -2]],
        [[1, 2, 3]],
        [[-2, -2, 1, 1]]
      ],
      cpp: `vector<int> sorted_squares(vector<int>& nums) {
    // 相向双指针：平方最大的一定在两端，所以从大到小收集
    int i = 0, j = (int)nums.size() - 1;
    vector<int> desc;
    while (i <= j) {
        int a = nums[i] * nums[i];
        int b = nums[j] * nums[j];
        if (a >= b) { desc.push_back(a); i++; }
        else { desc.push_back(b); j--; }
    }
    vector<int> ans;
    for (int k = (int)desc.size() - 1; k >= 0; k--) ans.push_back(desc[k]);
    return ans;
}`,
      py: `def sorted_squares(nums):
    # 相向双指针：平方最大的一定在两端，所以从大到小收集
    i, j = 0, len(nums) - 1
    desc = []
    while i <= j:
        a = nums[i] * nums[i]
        b = nums[j] * nums[j]
        if a >= b:
            desc.append(a)
            i += 1
        else:
            desc.append(b)
            j -= 1
    # 逆序输出即从小到大
    ans = []
    k = len(desc) - 1
    while k >= 0:
        ans.append(desc[k])
        k -= 1
    return ans`,
      idea: ["原数组有序但可能一端是负数、一端是正数，平方后顺序被打乱。", "但平方最大值只可能出现在两端，于是用两个指针从两端取较大者，从后往前填答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "相向双指针"
    },
    {
      id: "at-reverse-vowels",
      title: "反转元音字母",
      difficulty: "简单",
      fn: "reverse_vowels",
      params: [["s", "string"]],
      ret: "string",
      cases: 48,
      intro: "给定一个只含小写字母的字符串 `s`，把其中所有**元音字母**（`a`、`e`、`i`、`o`、`u`）的位置左右翻转，辅音字母保持原位，返回结果字符串。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      notes: ["元音 e 和 o 交换，得到 \"holle\"。", "两端的元音按顺序镜像：\"leotcede\"。", "没有元音，字符串不变。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 0) return [r.str(n, "aeiouxyz")];
        if (i % 3 === 1) return [r.str(n, "aeiou")];
        return [r.str(n, "abcdefghijklmnopqrstuvwxyz")];
      },
      edges: [
        ["hello"],
        ["leetcode"],
        ["xyz"],
        ["aeiou"],
        [""],
        ["a"]
      ],
      cpp: `string reverse_vowels(string& s) {
    // 先拷贝一份，再用相向双指针：两边都是元音就交换，否则跳过辅音
    string out = "";
    for (int k = 0; k < (int)s.size(); k++) out = out + s[k];
    int i = 0, j = (int)out.size() - 1;
    while (i < j) {
        bool vi = out[i] == 'a' || out[i] == 'e' || out[i] == 'i' || out[i] == 'o' || out[i] == 'u';
        bool vj = out[j] == 'a' || out[j] == 'e' || out[j] == 'i' || out[j] == 'o' || out[j] == 'u';
        if (vi && vj) {
            char t = out[i];
            out[i] = out[j];
            out[j] = t;
            i++;
            j--;
        } else if (!vi) {
            i++;
        } else {
            j--;
        }
    }
    return out;
}`,
      py: `def reverse_vowels(s):
    # 先拷贝一份，再用相向双指针：两边都是元音就交换，否则跳过辅音
    out = list(s)
    vowels = "aeiou"
    i, j = 0, len(out) - 1
    while i < j:
        vi = out[i] in vowels
        vj = out[j] in vowels
        if vi and vj:
            t = out[i]
            out[i] = out[j]
            out[j] = t
            i += 1
            j -= 1
        elif not vi:
            i += 1
        else:
            j -= 1
    res = ""
    for c in out:
        res += c
    return res`,
      idea: ["两个指针分别从头、尾出发，各自跳过辅音。", "当两边都停在元音上时交换它们，然后同时向中间走一步。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "相向双指针"
    },
    {
      id: "at-palindrome-ignore",
      title: "忽略符号的回文判断",
      difficulty: "简单",
      fn: "is_palindrome_loose",
      params: [["s", "string"]],
      ret: "bool",
      cases: 48,
      intro: "给定一个字符串 `s`，判断它是不是回文串。判断时**只考虑小写字母和数字**，空格、标点等其他字符全部忽略；忽略后为空串也视为回文串。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母、数字、空格与 ASCII 标点"],
      notes: ["忽略感叹号后是 \"abcba\"，是回文。", "忽略空格后是 \"aba\"，是回文。", "忽略后是 \"ab\"，不是回文。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 4 === 1) {
          const half = r.str(r.int(0, Math.floor(n / 2)), "abc012");
          const mirror = half.split("").reverse().join("");
          const mid = n % 2 ? "x" : "";
          return [half + mid + mirror];
        }
        return [r.str(n, "abc012 ,.!-")];
      },
      edges: [
        ["abcba!"],
        ["a b a"],
        ["ab"],
        [".,"],
        ["0p"],
        ["ab,ba"]
      ],
      cpp: `bool is_palindrome_loose(string& s) {
    // 相向双指针：碰到非字母数字的字符就跳过，只比较有效字符
    int i = 0, j = (int)s.size() - 1;
    while (i < j) {
        char a = s[i], b = s[j];
        bool oka = (a >= 'a' && a <= 'z') || (a >= '0' && a <= '9');
        bool okb = (b >= 'a' && b <= 'z') || (b >= '0' && b <= '9');
        if (!oka) { i++; continue; }
        if (!okb) { j--; continue; }
        if (a != b) return false;
        i++;
        j--;
    }
    return true;
}`,
      py: `def is_palindrome_loose(s):
    # 相向双指针：碰到非字母数字的字符就跳过，只比较有效字符
    i, j = 0, len(s) - 1
    while i < j:
        a, b = s[i], s[j]
        oka = ('a' <= a and a <= 'z') or ('0' <= a and a <= '9')
        okb = ('a' <= b and b <= 'z') or ('0' <= b and b <= '9')
        if not oka:
            i += 1
            continue
        if not okb:
            j -= 1
            continue
        if a != b:
            return False
        i += 1
        j -= 1
    return True`,
      idea: ["左右两个指针同时向中间走。", "指针停下的字符如果不需要比较就跳过；需要比较时对不上就返回 false。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "相向双指针"
    },
    {
      id: "at-palindrome-one-deletion",
      title: "最多删一个字符成回文",
      difficulty: "中等",
      fn: "can_be_palindrome",
      params: [["s", "string"]],
      ret: "bool",
      cases: 48,
      intro: "给定一个只含小写字母的字符串 `s`，判断能不能**最多删除一个字符**，让它变成回文串。不删也算。",
      constraints: ["1 <= s.length <= 200", "s 只含小写字母"],
      notes: ["\"aba\" 本身就是回文，不用删。", "删掉 b 或 c 都能变成回文，比如删 b 得到 \"aca\"。", "\"abc\" 删一个后是 \"ab\"、\"ac\"、\"bc\"，都不是回文。"],
      gen: function (r, i) {
        const mode = i % 3;
        if (mode === 0) {
          const n = r.int(1, 200);
          return [r.str(n, "abc")];
        }
        if (mode === 1) {
          const n = r.int(1, 199);
          const half = r.str(r.int(0, Math.floor(n / 2)), "ab");
          const base = half + half.split("").reverse().join("");
          const pos = r.int(0, base.length);
          return [base.slice(0, pos) + r.pick(["a", "b", "c"]) + base.slice(pos)];
        }
        const n = r.int(1, 200);
        return [r.str(n, "ab")];
      },
      edges: [
        ["aba"],
        ["abca"],
        ["abc"],
        ["a"],
        ["ab"],
        ["abcda"]
      ],
      cpp: `bool can_be_palindrome(string& s) {
    // 相向双指针：遇到第一处不相等时，试着删掉左边或右边那个字符
    int i = 0, j = (int)s.size() - 1;
    while (i < j) {
        if (s[i] != s[j]) {
            // 方案一：删掉 s[i]，检查剩下的是否回文
            int a = i + 1, b = j;
            bool ok1 = true;
            while (a < b) {
                if (s[a] != s[b]) { ok1 = false; break; }
                a++;
                b--;
            }
            if (ok1) return true;
            // 方案二：删掉 s[j]，检查剩下的是否回文
            a = i;
            b = j - 1;
            bool ok2 = true;
            while (a < b) {
                if (s[a] != s[b]) { ok2 = false; break; }
                a++;
                b--;
            }
            return ok2;
        }
        i++;
        j--;
    }
    return true;
}`,
      py: `def can_be_palindrome(s):
    # 相向双指针：遇到第一处不相等时，试着删掉左边或右边那个字符
    i, j = 0, len(s) - 1
    while i < j:
        if s[i] != s[j]:
            # 方案一：删掉 s[i]
            a, b = i + 1, j
            ok1 = True
            while a < b:
                if s[a] != s[b]:
                    ok1 = False
                    break
                a += 1
                b -= 1
            if ok1:
                return True
            # 方案二：删掉 s[j]
            a, b = i, j - 1
            ok2 = True
            while a < b:
                if s[a] != s[b]:
                    ok2 = False
                    break
                a += 1
                b -= 1
            return ok2
        i += 1
        j -= 1
    return True`,
      idea: ["正常情况下左右指针一路相等，说明本来就是回文。", "一旦遇到第一处失配，就只剩两种选择：删左边这个字符，或删右边这个字符；分别检查剩余区间是否回文即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "双指针 + 一次容错"
    },
    {
      id: "at-trapping-water",
      title: "接雨水",
      difficulty: "困难",
      fn: "trap_water",
      params: [["height", "int[]"]],
      ret: "long long",
      cases: 40,
      intro: "给定一个非负整数数组 `height`，第 `k` 个元素表示宽度为 1 的柱子的高度。按这种形状下雨，返回这些柱子之间能接住的雨水总量。",
      constraints: ["0 <= height.length <= 200", "0 <= height[i] <= 1000"],
      points: ["某个位置能存的水 = min(左边最高, 右边最高) - 自己高度；左右最高值可以用双指针边扫边维护。"],
      notes: ["图示形状一共能接 6 个单位雨水。", "能接 9 个单位雨水。", "高度递增，右边没有挡板，接不到水。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, 0, 10)];
        if (mode === 1) return [r.arr(n, 0, 1000)];
        if (mode === 2) return [r.arr(n, 0, 100)];
        const v = r.arr(n, 0, 1000);
        if (n >= 4) v[r.int(1, n - 2)] = 0;
        return [v];
      },
      edges: [
        [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]],
        [[4, 2, 0, 3, 2, 5]],
        [[1, 2, 3]],
        [[3, 0, 3]],
        [[]],
        [[5]],
        [[0, 0, 0]]
      ],
      cpp: `long long trap_water(vector<int>& height) {
    // 双指针：维护左右两边的最高柱子，哪边最高值小就先结算哪边
    int i = 0, j = (int)height.size() - 1;
    int leftMax = 0, rightMax = 0;
    long long water = 0;
    while (i <= j) {
        if (leftMax <= rightMax) {
            if (height[i] > leftMax) leftMax = height[i];
            else water += leftMax - height[i];
            i++;
        } else {
            if (height[j] > rightMax) rightMax = height[j];
            else water += rightMax - height[j];
            j--;
        }
    }
    return water;
}`,
      py: `def trap_water(height):
    # 双指针：维护左右两边的最高柱子，哪边最高值小就先结算哪边
    i, j = 0, len(height) - 1
    left_max, right_max = 0, 0
    water = 0
    while i <= j:
        if left_max <= right_max:
            if height[i] > left_max:
                left_max = height[i]
            else:
                water += left_max - height[i]
            i += 1
        else:
            if height[j] > right_max:
                right_max = height[j]
            else:
                water += right_max - height[j]
            j -= 1
    return water`,
      idea: ["一个位置的水量由左右两侧最高柱子的较小值决定。", "左右指针各维护一侧的最高值：最高值小的一侧可以先安全结算，因为另一侧一定存在不低于它的挡板。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "双指针维护左右最大值"
    },
    {
      id: "at-merge-palindrome",
      title: "最少合并使数组回文",
      difficulty: "中等",
      fn: "min_merge_ops",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个正整数数组 `nums`，每次操作可以选两个**相邻**元素，把它们的和替换掉这两个元素（数组长度减一）。返回让数组变成回文数组所需的**最少操作次数**。",
      constraints: ["1 <= nums.length <= 200", "1 <= nums[i] <= 1000"],
      points: ["两端和相等就同时向内走；哪端和小就让哪端合并，操作数加一，直到两端相等。"],
      notes: ["已经回文，不需要操作。", "已经回文，不需要操作。", "需要合并 3 次才能让两端完全对上。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 3;
        if (mode === 0) return [r.arr(n, 1, 5)];
        if (mode === 1) return [r.arr(n, 1, 1000)];
        const c = r.int(1, 1000);
        return [Array(n).fill(c)];
      },
      edges: [
        [[1, 1]],
        [[1, 2, 1]],
        [[1, 2, 3, 4]],
        [[1, 3, 5]],
        [[7]],
        [[2, 2, 3]]
      ],
      cpp: `int min_merge_ops(vector<int>& nums) {
    // 双指针从两端向中间：哪端的和更小就先合并哪端，操作数加一
    int i = 0, j = (int)nums.size() - 1;
    int left = nums[i], right = nums[j], ops = 0;
    while (i < j) {
        if (left == right) {
            i++;
            j--;
            if (i < j) {
                left = nums[i];
                right = nums[j];
            }
        } else if (left < right) {
            i++;
            left += nums[i];
            ops++;
        } else {
            j--;
            right += nums[j];
            ops++;
        }
    }
    return ops;
}`,
      py: `def min_merge_ops(nums):
    # 双指针从两端向中间：哪端的和更小就先合并哪端，操作数加一
    i, j = 0, len(nums) - 1
    left, right = nums[i], nums[j]
    ops = 0
    while i < j:
        if left == right:
            i += 1
            j -= 1
            if i < j:
                left = nums[i]
                right = nums[j]
        elif left < right:
            i += 1
            left += nums[i]
            ops += 1
        else:
            j -= 1
            right += nums[j]
            ops += 1
    return ops`,
      idea: ["回文要求首尾两段最终相等，所以把数组看成「左边一段」「右边一段」，各自累加。", "谁的和更小，就必须继续往里合并它；两端和相等时同时向内换下一段。每次合并操作数加一。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "双指针合并"
    },
    {
      id: "at-dedupe-sorted",
      title: "有序数组去重",
      difficulty: "简单",
      fn: "dedupe_sorted",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定一个**按非递减顺序排列**的整数数组 `nums`，删除其中重复的元素（每个值只保留一个），返回去重后的新数组。结果仍然有序。",
      constraints: ["0 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "nums 已按非递减顺序排列"],
      points: ["快慢指针：快指针负责找「新值」，慢指针负责写答案，因为数组有序，只需要比较与前一个写入的值是否相同。"],
      notes: ["两个 1 只保留一个，得到 [1,2]。", "得到 [1,2,3]。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 4;
        if (mode === 0) return [sortedVals(r, n, -3, 3)];
        if (mode === 1) return [sortedVals(r, n, -1000, 1000)];
        if (mode === 2) {
          const c = r.int(-1000, 1000);
          return [Array(n).fill(c)];
        }
        return [sortedVals(r, n, -8, 8)];
      },
      edges: [
        [[1, 1, 2]],
        [[1, 2, 2, 3, 3, 3]],
        [[]],
        [[5, 5, 5]],
        [[-2, -1, -1, 0]]
      ],
      cpp: `vector<int> dedupe_sorted(vector<int>& nums) {
    // 快慢指针：慢指针写答案，快指针向前找新值
    vector<int> ans;
    for (int fast = 0; fast < (int)nums.size(); fast++) {
        int m = (int)ans.size();
        if (m == 0 || nums[fast] != ans[m - 1]) ans.push_back(nums[fast]);
    }
    return ans;
}`,
      py: `def dedupe_sorted(nums):
    # 快慢指针：慢指针写答案，快指针向前找新值
    ans = []
    for x in nums:
        if len(ans) == 0 or ans[-1] != x:
            ans.append(x)
    return ans`,
      idea: ["数组已经有序，所以相同的值一定挨在一起。", "快指针扫过所有元素，只要它不等于答案里最后一个值，就把它追加进答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "快慢指针"
    },
    {
      id: "at-remove-element",
      title: "删除指定元素",
      difficulty: "简单",
      fn: "remove_element_items",
      params: [["nums", "int[]"], ["val", "int"]],
      ret: "int[]",
      cases: 48,
      intro: "给定一个整数数组 `nums` 和一个整数 `val`，原地删除所有等于 `val` 的元素，保持其余元素的相对顺序，返回删除后的新数组。",
      constraints: ["0 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "-1000 <= val <= 1000"],
      points: ["快慢指针：快指针扫全部元素，慢指针只把「要留下的元素」依次往后写。"],
      notes: ["删掉两个 3，剩下 [2,2]。", "删掉所有 2，剩下 [0,1,3,0,4]。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const nums = r.arr(n, -1000, 1000);
        if (i % 3 === 0 && n > 0) return [nums, nums[r.int(0, n - 1)]];
        return [nums, r.int(-1000, 1000)];
      },
      edges: [
        [[3, 2, 2, 3], 3],
        [[0, 1, 2, 2, 3, 0, 4, 2], 2],
        [[], 5],
        [[1], 1],
        [[4, 5], 5]
      ],
      cpp: `vector<int> remove_element_items(vector<int>& nums, int val) {
    // 快慢指针：快指针扫全部元素，慢指针只写不等于 val 的元素
    vector<int> ans;
    for (int fast = 0; fast < (int)nums.size(); fast++) {
        if (nums[fast] != val) ans.push_back(nums[fast]);
    }
    return ans;
}`,
      py: `def remove_element_items(nums, val):
    # 快慢指针：快指针扫全部元素，慢指针只写不等于 val 的元素
    ans = []
    for x in nums:
        if x != val:
            ans.append(x)
    return ans`,
      idea: ["用一个写指针表示「下一个留下的元素该放哪」。", "快指针扫过数组，元素不等于 `val` 就写到写指针处，写指针后移；否则直接跳过。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "快慢指针"
    },
    {
      id: "at-dedupe-twice",
      title: "每个值最多保留两次",
      difficulty: "中等",
      fn: "dedupe_at_most_twice",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定一个**按非递减顺序排列**的整数数组 `nums`，请原地删除多余元素，使每个值在结果中**最多出现两次**，返回结果数组（相对顺序不变）。",
      constraints: ["0 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "nums 已按非递减顺序排列"],
      points: ["仍然用快慢指针：由于数组有序，只要看快指针的值是否等于答案中倒数第二个值，就知道这个值是不是已经写了两次。"],
      notes: ["三个 1 只留两个，得到 [1,1,2,2,3]。", "得到 [0,0,1,1,2,3,3]。", "没有重复，原样返回。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const mode = i % 3;
        if (mode === 0) return [sortedVals(r, n, -3, 3)];
        if (mode === 1) return [sortedVals(r, n, -1000, 1000)];
        const c = r.int(-10, 10);
        return [Array(n).fill(c)];
      },
      edges: [
        [[1, 1, 1, 2, 2, 3]],
        [[0, 0, 1, 1, 1, 1, 2, 3, 3]],
        [[1, 2, 3]],
        [[1, 1, 1, 1]],
        [[]]
      ],
      cpp: `vector<int> dedupe_at_most_twice(vector<int>& nums) {
    // 快慢指针：数组有序，只要当前值不等于答案倒数第二个值，就还能再写一次
    vector<int> ans;
    for (int fast = 0; fast < (int)nums.size(); fast++) {
        int m = (int)ans.size();
        if (m < 2 || nums[fast] != ans[m - 2]) ans.push_back(nums[fast]);
    }
    return ans;
}`,
      py: `def dedupe_at_most_twice(nums):
    # 快慢指针：数组有序，只要当前值不等于答案倒数第二个值，就还能再写一次
    ans = []
    for x in nums:
        m = len(ans)
        if m < 2 or x != ans[m - 2]:
            ans.append(x)
    return ans`,
      idea: ["因为数组有序，同一个值一定连续出现。", "答案里最多保留同一个值的两次：如果当前值和答案倒数第二个值相同，说明这个值已经出现两次，跳过。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "快慢指针"
    },
    {
      id: "at-merge-two-sorted",
      title: "合并两个有序数组",
      difficulty: "简单",
      fn: "merge_sorted",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定两个**非递减**整数数组 `a` 和 `b`，把它们合并成一个仍然非递减的数组并返回。数组可能为空。",
      constraints: ["0 <= a.length <= 100", "0 <= b.length <= 100", "a、b 均已按非递减顺序排列", "-1000 <= a[i], b[i] <= 1000"],
      points: ["两个指针各扫一个数组，每次把较小的那个放进答案，像拉链一样把两个数组咬合起来。"],
      notes: ["合并后是 [1,1,2,3,4,4]。", "b 为空，结果就是 [5]。", "a 为空，结果就是 []。"],
      gen: function (r, i) {
        const n1 = r.int(0, 100), n2 = r.int(0, 100);
        const mode = i % 3;
        if (mode === 0) return [sortedVals(r, n1, -3, 3), sortedVals(r, n2, -3, 3)];
        if (mode === 1) return [sortedVals(r, n1, -1000, 1000), sortedVals(r, n2, -1000, 1000)];
        return [sortedVals(r, n1, 0, 10), sortedVals(r, n2, 0, 10)];
      },
      edges: [
        [[1, 2, 4], [1, 3, 4]],
        [[], [5]],
        [[1, 2, 3], []],
        [[0, 0], [0, 0]],
        [[-5, -1], [2, 10]]
      ],
      cpp: `vector<int> merge_sorted(vector<int>& a, vector<int>& b) {
    // 两个指针各扫一个数组，每次挑较小的放进答案
    vector<int> ans;
    int i = 0, j = 0;
    while (i < (int)a.size() && j < (int)b.size()) {
        if (a[i] <= b[j]) { ans.push_back(a[i]); i++; }
        else { ans.push_back(b[j]); j++; }
    }
    while (i < (int)a.size()) { ans.push_back(a[i]); i++; }
    while (j < (int)b.size()) { ans.push_back(b[j]); j++; }
    return ans;
}`,
      py: `def merge_sorted(a, b):
    # 两个指针各扫一个数组，每次挑较小的放进答案
    ans = []
    i, j = 0, 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            ans.append(a[i])
            i += 1
        else:
            ans.append(b[j])
            j += 1
    while i < len(a):
        ans.append(a[i])
        i += 1
    while j < len(b):
        ans.append(b[j])
        j += 1
    return ans`,
      idea: ["两个指针分别指向两个数组的开头。", "每次比较两指针的值，把较小的放入答案并前移对应指针；其中一个数组走完后，把另一个剩下的全部接上。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "双指针归并"
    },
    {
      id: "at-kth-two-sorted",
      title: "两个有序数组的第 k 小",
      difficulty: "中等",
      fn: "kth_smallest_two",
      params: [["a", "int[]"], ["b", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 48,
      intro: "给定两个**非递减**整数数组 `a`、`b` 和一个整数 `k`，返回把两个数组合在一起后**第 `k` 小**的数（`k` 从 1 开始计数，重复的数按出现次数分别计数）。保证 `1 <= k <= len(a) + len(b)`。",
      constraints: ["0 <= a.length, b.length <= 100", "1 <= k <= a.length + b.length", "a、b 已按非递减顺序排列", "-1000 <= a[i], b[i] <= 1000"],
      points: ["不需要真的合并：像归并排序那样双指针往后数，数到第 k 个就停。"],
      notes: ["归并顺序 1,2,3，第 1 小是 1。", "第 3 小是 3。", "归并顺序 1,2,3,4，第 2 小是 2。"],
      gen: function (r, i) {
        let n1 = r.int(0, 100), n2 = r.int(0, 100);
        if (n1 + n2 === 0) n1 = 1;
        const mode = i % 3;
        let a, b;
        if (mode === 0) {
          a = sortedVals(r, n1, -3, 3);
          b = sortedVals(r, n2, -3, 3);
        } else {
          a = sortedVals(r, n1, -1000, 1000);
          b = sortedVals(r, n2, -1000, 1000);
        }
        const k = r.int(1, n1 + n2);
        return [a, b, k];
      },
      edges: [
        [[1, 3], [2], 1],
        [[1, 3], [2], 3],
        [[1, 2], [3, 4], 2],
        [[5], [], 1],
        [[], [7], 1],
        [[1, 1], [1, 1], 4]
      ],
      cpp: `int kth_smallest_two(vector<int>& a, vector<int>& b, int k) {
    // 双指针归并，数到第 k 个就返回
    int i = 0, j = 0, cnt = 0;
    while (i < (int)a.size() || j < (int)b.size()) {
        int v = 0;
        if (j >= (int)b.size() || (i < (int)a.size() && a[i] <= b[j])) { v = a[i]; i++; }
        else { v = b[j]; j++; }
        cnt++;
        if (cnt == k) return v;
    }
    return 0;
}`,
      py: `def kth_smallest_two(a, b, k):
    # 双指针归并，数到第 k 个就返回
    i, j = 0, 0
    cnt = 0
    while i < len(a) or j < len(b):
        if j >= len(b) or (i < len(a) and a[i] <= b[j]):
            v = a[i]
            i += 1
        else:
            v = b[j]
            j += 1
        cnt += 1
        if cnt == k:
            return v
    return 0`,
      idea: ["把两个数组看成一条待归并的序列，用两个指针模拟归并过程。", "每取出一个较小的数，计数器加一；计数器等于 `k` 时当前数就是答案，不必真的合并出整个数组。"],
      time: "O(k)",
      space: "O(1)",
      methodName: "双指针归并"
    },
    {
      id: "at-intersect-sorted",
      title: "两个有序数组的交集",
      difficulty: "简单",
      fn: "intersect_sorted",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定两个**非递减**整数数组 `a` 和 `b`，返回它们的交集：只保留两个数组都出现过的值，每个值只输出一次，结果按非递减顺序排列。",
      constraints: ["0 <= a.length, b.length <= 200", "-1000 <= a[i], b[i] <= 1000", "a、b 已按非递减顺序排列"],
      points: ["双指针同步前进：谁小谁往前走；相等就收集一次，并把两边相同的值一次跳过。"],
      notes: ["共同的值是 2、3，得到 [2,3]。", "a 为空，交集为空。", "没有共同值，返回空数组。"],
      gen: function (r, i) {
        const n1 = r.int(0, 200), n2 = r.int(0, 200);
        if (i % 3 === 0) return [sortedVals(r, n1, -5, 5), sortedVals(r, n2, -5, 5)];
        return [sortedVals(r, n1, -1000, 1000), sortedVals(r, n2, -1000, 1000)];
      },
      edges: [
        [[1, 2, 2, 3], [2, 2, 3, 4]],
        [[], [1]],
        [[1, 2], [3, 4]],
        [[1, 1, 1], [1, 1]],
        [[-3, 0, 5], [0, 5, 9]]
      ],
      cpp: `vector<int> intersect_sorted(vector<int>& a, vector<int>& b) {
    // 双指针同步前进：小的往前走，相等就收集并跳过两边相同的值
    vector<int> ans;
    int i = 0, j = 0;
    while (i < (int)a.size() && j < (int)b.size()) {
        if (a[i] < b[j]) {
            i++;
        } else if (a[i] > b[j]) {
            j++;
        } else {
            int v = a[i];
            ans.push_back(v);
            while (i < (int)a.size() && a[i] == v) i++;
            while (j < (int)b.size() && b[j] == v) j++;
        }
    }
    return ans;
}`,
      py: `def intersect_sorted(a, b):
    # 双指针同步前进：小的往前走，相等就收集并跳过两边相同的值
    ans = []
    i, j = 0, 0
    while i < len(a) and j < len(b):
        if a[i] < b[j]:
            i += 1
        elif a[i] > b[j]:
            j += 1
        else:
            v = a[i]
            ans.append(v)
            while i < len(a) and a[i] == v:
                i += 1
            while j < len(b) and b[j] == v:
                j += 1
    return ans`,
      idea: ["两数组都有序，所以可以用两个指针同时扫描。", "指针处值不相等时，较小那个值不可能再出现在对方的后面，直接前移；相等时收集该值，并把两边同值的重复项一次跳过，保证答案去重。"],
      time: "O(n + m)",
      space: "O(1)",
      methodName: "双指针"
    },
    {
      id: "at-subsequence",
      title: "判断子序列",
      difficulty: "简单",
      fn: "is_subsequence_of",
      params: [["s", "string"], ["t", "string"]],
      ret: "bool",
      cases: 48,
      intro: "给定两个只含小写字母的字符串 `s` 和 `t`，判断 `s` 是不是 `t` 的子序列。子序列指删掉 `t` 中若干字符（也可以不删）后能得到的字符串，剩余字符相对顺序不能变。空串是任何字符串的子序列。",
      constraints: ["0 <= s.length <= 200", "0 <= t.length <= 200", "s、t 只含小写字母"],
      points: ["快慢指针：慢指针走 `s`、快指针走 `t`，字符对上才让慢指针前进一步。"],
      notes: ["a、b、c 在 t 中按顺序出现，是子序列。", "字母 x 在 t 中不存在，不是子序列。", "空串是任何字符串的子序列。"],
      gen: function (r, i) {
        const nt = r.int(0, 200);
        const t = r.str(nt, "abc");
        if (i % 3 === 0) {
          let s = "";
          for (let k = 0; k < nt; k++) if (r.next() < 0.5) s += t[k];
          return [s, t];
        }
        if (i % 3 === 1) {
          const m = r.int(0, nt);
          return [t.slice(0, m), t];
        }
        return [r.str(r.int(0, 200), "abc"), t];
      },
      edges: [
        ["abc", "ahbgdc"],
        ["axc", "ahbgdc"],
        ["", "abc"],
        ["a", "a"],
        ["abc", "abc"],
        ["abc", "ab"]
      ],
      cpp: `bool is_subsequence_of(string& s, string& t) {
    // 快慢指针：i 走 s，j 走 t，字符对上才推进 i
    int i = 0, j = 0;
    while (i < (int)s.size() && j < (int)t.size()) {
        if (s[i] == t[j]) i++;
        j++;
    }
    return i == (int)s.size();
}`,
      py: `def is_subsequence_of(s, t):
    # 快慢指针：i 走 s，j 走 t，字符对上才推进 i
    i, j = 0, 0
    while i < len(s) and j < len(t):
        if s[i] == t[j]:
            i += 1
        j += 1
    return i == len(s)`,
      idea: ["让指针 `i` 指向 `s` 中待匹配的字符，指针 `j` 从头扫 `t`。", "每扫到一个与 `s[i]` 相同的字符就让 `i` 前进；如果 `j` 走到末尾时 `i` 也走完了，说明 `s` 是子序列。"],
      time: "O(n + m)",
      space: "O(1)",
      methodName: "快慢指针"
    },
    {
      id: "at-backspace-compare",
      title: "含退格字符的字符串比较",
      difficulty: "中等",
      fn: "backspace_equal",
      params: [["s", "string"], ["t", "string"]],
      ret: "bool",
      cases: 48,
      intro: "给定两个只含小写字母和 `#` 的字符串 `s`、`t`。`#` 表示退格：它会删除它**前面**的一个字符（如果前面没有字符，则什么也不做）。判断两个字符串处理完退格后是否相等。",
      constraints: ["0 <= s.length, t.length <= 200", "s、t 只含小写字母和 '#'"],
      points: ["从后往前扫：用两个指针加两个「待抵消次数」，遇到 # 就记账，遇到普通字符时先还账。"],
      notes: ["处理后退格，s 变成 \"ac\"，t 也变成 \"ac\"，相等。", "两个字符串处理后都是空串，相等。", "s 处理后是 \"c\"，t 是 \"b\"，不相等。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 2 === 0) return [r.str(n, "abc#"), r.str(r.int(0, 200), "abc#")];
        return [r.str(n, "abc"), r.str(r.int(0, 200), "abc")];
      },
      edges: [
        ["ab#c", "ad#c"],
        ["ab##", "c#d#"],
        ["a#c", "b"],
        ["a##c", "#a#c"],
        ["a", "b"],
        ["#", ""]
      ],
      cpp: `bool backspace_equal(string& s, string& t) {
    // 从后往前双指针：遇到 # 记下要删几个字符，遇到普通字符先抵消删除再比较
    int i = (int)s.size() - 1, j = (int)t.size() - 1;
    int skipS = 0, skipT = 0;
    while (true) {
        while (i >= 0) {
            if (s[i] == '#') { skipS++; i--; }
            else if (skipS > 0) { skipS--; i--; }
            else break;
        }
        while (j >= 0) {
            if (t[j] == '#') { skipT++; j--; }
            else if (skipT > 0) { skipT--; j--; }
            else break;
        }
        if (i < 0 || j < 0) break;
        if (s[i] != t[j]) return false;
        i--;
        j--;
    }
    return i < 0 && j < 0;
}`,
      py: `def backspace_equal(s, t):
    # 从后往前双指针：遇到 # 记下要删几个字符，遇到普通字符先抵消删除再比较
    i, j = len(s) - 1, len(t) - 1
    skip_s, skip_t = 0, 0
    while True:
        while i >= 0:
            if s[i] == '#':
                skip_s += 1
                i -= 1
            elif skip_s > 0:
                skip_s -= 1
                i -= 1
            else:
                break
        while j >= 0:
            if t[j] == '#':
                skip_t += 1
                j -= 1
            elif skip_t > 0:
                skip_t -= 1
                j -= 1
            else:
                break
        if i < 0 or j < 0:
            break
        if s[i] != t[j]:
            return False
        i -= 1
        j -= 1
    return i < 0 and j < 0`,
      idea: ["正着处理需要不断删字符，很麻烦；反过来从后往前扫，`#` 只是在给「要跳过几个普通字符」记账。", "两个字符串各自用一个指针从末尾往前，跳过所有被退格删掉的字符，然后比较当前字符；任何一处不同就失败。"],
      time: "O(n + m)",
      space: "O(1)",
      methodName: "反向双指针"
    },
    {
      id: "at-rotate-array",
      title: "轮转数组",
      difficulty: "中等",
      fn: "rotate_right",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 40,
      intro: "给定一个整数数组 `nums` 和一个非负整数 `k`，把数组**向右**轮转 `k` 位后返回。例如 `[1,2,3]` 右移 1 位是 `[3,1,2]`。",
      constraints: ["0 <= nums.length <= 200", "0 <= k <= 1000", "-1000 <= nums[i] <= 1000"],
      points: ["三次反转：先整体反转，再反转前 k 个，最后反转后 n-k 个，就得到了右移 k 位的结果。"],
      notes: ["整体反转后分两段再反转，得到 [5,6,7,1,2,3,4]。", "得到 [3,99,-1,-100]。", "空数组怎么轮转都是空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const nums = r.arr(n, -1000, 1000);
        const k = r.int(0, i % 3 === 0 ? n : 1000);
        return [nums, k];
      },
      edges: [
        [[1, 2, 3, 4, 5, 6, 7], 3],
        [[-1, -100, 3, 99], 2],
        [[], 0],
        [[1], 5],
        [[1, 2], 0],
        [[1, 2, 3], 4]
      ],
      cpp: `vector<int> rotate_right(vector<int>& nums, int k) {
    // 三次反转：整体反转 -> 反转前 k 个 -> 反转后 n-k 个
    vector<int> out;
    for (int t = 0; t < (int)nums.size(); t++) out.push_back(nums[t]);
    int n = (int)out.size();
    if (n == 0) return out;
    k = k % n;
    int i = 0, j = n - 1;
    while (i < j) {
        int tmp = out[i]; out[i] = out[j]; out[j] = tmp;
        i++; j--;
    }
    i = 0; j = k - 1;
    while (i < j) {
        int tmp = out[i]; out[i] = out[j]; out[j] = tmp;
        i++; j--;
    }
    i = k; j = n - 1;
    while (i < j) {
        int tmp = out[i]; out[i] = out[j]; out[j] = tmp;
        i++; j--;
    }
    return out;
}`,
      py: `def rotate_right(nums, k):
    # 三次反转：整体反转 -> 反转前 k 个 -> 反转后 n-k 个
    out = []
    for x in nums:
        out.append(x)
    n = len(out)
    if n == 0:
        return out
    k = k % n
    i, j = 0, n - 1
    while i < j:
        t = out[i]
        out[i] = out[j]
        out[j] = t
        i += 1
        j -= 1
    i, j = 0, k - 1
    while i < j:
        t = out[i]
        out[i] = out[j]
        out[j] = t
        i += 1
        j -= 1
    i, j = k, n - 1
    while i < j:
        t = out[i]
        out[i] = out[j]
        out[j] = t
        i += 1
        j -= 1
    return out`,
      idea: ["右移 k 位相当于把末尾 k 个元素整体搬到前面。", "先整体反转，末尾 k 个就到了前面但顺序反了；再分别反转前 k 段和后 n-k 段，两段内部顺序恢复正确。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "三次反转"
    },
    {
      id: "at-reverse-words",
      title: "反转单词顺序",
      difficulty: "中等",
      fn: "reverse_words",
      params: [["s", "string"]],
      ret: "string",
      cases: 40,
      intro: "给定一个由小写字母单词组成的句子 `s`，单词之间用**单个空格**分隔，句首句尾没有空格。返回把单词顺序整体反转后的句子，单词之间仍然只用单个空格。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母和单个空格", "句首、句尾没有空格，也没有连续空格", "s 为空串时返回空串"],
      points: ["从后往前扫：先定位一个单词的结尾，再定位它的开头，拼进答案。"],
      notes: ["单词顺序反转，得到 \"blue is sky the\"。", "只有一个单词，结果不变。", "两个单词互换，得到 \"b a\"。"],
      gen: function (r, i) {
        const cnt = r.int(1, 10);
        const words = [];
        for (let t = 0; t < cnt; t++) words.push(r.str(r.int(1, 10), "abcdefghijklmnopqrstuvwxyz"));
        return [words.join(" ")];
      },
      edges: [
        ["the sky is blue"],
        ["a"],
        ["a b"],
        ["hello"],
        ["one two"],
        ["alpha beta gamma"]
      ],
      cpp: `string reverse_words(string& s) {
    // 从后往前扫：双指针先定位单词结尾，再定位单词开头，依次拼进答案
    string ans = "";
    int i = (int)s.size() - 1;
    while (i >= 0) {
        while (i >= 0 && s[i] == ' ') i--;       // 跳过空格
        int end = i;
        while (i >= 0 && s[i] != ' ') i--;       // 找到单词开头的前一格
        int start = i + 1;
        if ((int)ans.size() > 0) ans = ans + ' ';
        for (int k = start; k <= end; k++) ans = ans + s[k];
    }
    return ans;
}`,
      py: `def reverse_words(s):
    # 从后往前扫：双指针先定位单词结尾，再定位单词开头，依次拼进答案
    ans = ""
    i = len(s) - 1
    while i >= 0:
        while i >= 0 and s[i] == ' ':
            i -= 1
        end = i
        while i >= 0 and s[i] != ' ':
            i -= 1
        start = i + 1
        if len(ans) > 0:
            ans += ' '
        for k in range(start, end + 1):
            ans += s[k]
    return ans`,
      idea: ["正向翻转需要先切分再拼接，直接从末尾往前扫更省事。", "指针先跳过空格定位单词末尾，再往前走到空格定位单词开头，把这段单词接进答案（除第一个外前面补一个空格）。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "反向双指针"
    },
    {
      id: "at-two-sum-closest",
      title: "最接近目标的两数之和",
      difficulty: "中等",
      fn: "two_sum_closest",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "long long",
      cases: 40,
      intro: "给定一个**严格递增**的整数数组 `nums` 和一个整数 `target`，在数组里选两个不同下标的数，使它们的和**最接近** `target`，返回这个和。如果有多个和对 `target` 的距离相同，返回任意一个都可以（参考解取扫描过程中先遇到的）。",
      constraints: ["2 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9", "nums 严格递增", "-10^9 <= target <= 10^9"],
      points: ["相向双指针：和偏小就右移左指针，和偏大就左移右指针，一路记录与 target 距离最近的和。"],
      notes: ["1+4=5 与 2+3=5 都正好等于 5，答案 5。", "1+9=10 差 3，1+5=6 差 1，最接近的是 6。", "只有 2+4=6，差 1，答案 6。"],
      gen: function (r, i) {
        const n = r.int(2, 200);
        const nums = sortedUniqueVals(r, n, -1000000000, 1000000000);
        if (i % 3 === 0) {
          const p = r.int(0, nums.length - 2);
          const q = r.int(p + 1, nums.length - 1);
          return [nums, nums[p] + nums[q] + r.int(-5, 5)];
        }
        return [nums, r.int(-1000000000, 1000000000)];
      },
      edges: [
        [[1, 2, 3, 4], 5],
        [[1, 5, 9], 7],
        [[2, 4], 5],
        [[1, 2], 3],
        [[-1000000000, 1000000000], 0]
      ],
      cpp: `long long two_sum_closest(vector<int>& nums, int target) {
    // 相向双指针：记录当前最接近 target 的和
    int i = 0, j = (int)nums.size() - 1;
    long long best = nums[i] + nums[j];
    long long bestDiff = best - target;
    if (bestDiff < 0) bestDiff = -bestDiff;
    while (i < j) {
        long long s = nums[i] + nums[j];
        long long d = s - target;
        if (d < 0) d = -d;
        if (d < bestDiff) {
            bestDiff = d;
            best = s;
        }
        if (s < target) i++;
        else if (s > target) j--;
        else break;
    }
    return best;
}`,
      py: `def two_sum_closest(nums, target):
    # 相向双指针：记录当前最接近 target 的和
    i, j = 0, len(nums) - 1
    best = nums[i] + nums[j]
    best_diff = abs(best - target)
    while i < j:
        s = nums[i] + nums[j]
        d = abs(s - target)
        if d < best_diff:
            best_diff = d
            best = s
        if s < target:
            i += 1
        elif s > target:
            j -= 1
        else:
            break
    return best`,
      idea: ["数组有序，相向双指针可以把「和」当单调变量来调：和偏小就增大左边，和偏大就减小右边。", "每走一步都把当前和与 target 的距离和已知最优比较，最后留下的就是最接近的和。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "相向双指针"
    },
    {
      id: "at-sort-colors",
      title: "颜色分类",
      difficulty: "中等",
      fn: "sort_colors",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定一个只含 `0`、`1`、`2` 的整数数组 `nums`（把 `0`、`1`、`2` 分别想象成红、白、蓝），把数组排成 `0` 在前、`1` 居中、`2` 在后的顺序并返回。",
      constraints: ["0 <= nums.length <= 200", "nums[i] 只能是 0、1、2"],
      points: ["三指针：low 左边全是 0，high 右边全是 2，mid 是当前考察位置；一趟扫描完成。"],
      notes: ["排序后是 [0,0,1,1,2,2]。", "排序后是 [0,1,2]。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        return [r.arr(n, 0, 2)];
      },
      edges: [
        [[2, 0, 2, 1, 1, 0]],
        [[2, 0, 1]],
        [[]],
        [[0]],
        [[2, 2, 0, 0]],
        [[1, 1, 1]]
      ],
      cpp: `vector<int> sort_colors(vector<int>& nums) {
    // 三指针：low 左边全是 0，high 右边全是 2，mid 扫描中间
    vector<int> out;
    for (int t = 0; t < (int)nums.size(); t++) out.push_back(nums[t]);
    int low = 0, mid = 0, high = (int)out.size() - 1;
    while (mid <= high) {
        if (out[mid] == 0) {
            int tmp = out[low]; out[low] = out[mid]; out[mid] = tmp;
            low++; mid++;
        } else if (out[mid] == 2) {
            int tmp = out[mid]; out[mid] = out[high]; out[high] = tmp;
            high--;
        } else {
            mid++;
        }
    }
    return out;
}`,
      py: `def sort_colors(nums):
    # 三指针：low 左边全是 0，high 右边全是 2，mid 扫描中间
    out = []
    for x in nums:
        out.append(x)
    low, mid, high = 0, 0, len(out) - 1
    while mid <= high:
        if out[mid] == 0:
            t = out[low]
            out[low] = out[mid]
            out[mid] = t
            low += 1
            mid += 1
        elif out[mid] == 2:
            t = out[mid]
            out[mid] = out[high]
            out[high] = t
            high -= 1
        else:
            mid += 1
    return out`,
      idea: ["把数组分成三段：左边已经全是 0，右边已经全是 2，中间是待处理区。", "考察 `mid`：是 0 就和 `low` 交换并同时前移；是 2 就和 `high` 交换、`high` 左移（此时 `mid` 不动，因为换过来的数还没看过）；是 1 就 `mid` 前移。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "三指针（荷兰国旗）"
    },
    {
      id: "at-two-diff-exists",
      title: "两数之差是否存在",
      difficulty: "简单",
      fn: "has_pair_diff",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "bool",
      cases: 48,
      intro: "给定一个**非递减**整数数组 `nums` 和非负整数 `target`，判断是否存在两个不同下标 `i < j`，使 `nums[j] - nums[i] == target`。",
      constraints: ["0 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "0 <= target <= 2000", "nums 已按非递减顺序排列"],
      points: ["同向快慢指针：差值偏小就让快指针右移，偏大就让慢指针右移；注意两个指针不能重合。"],
      notes: ["3 - 1 = 2，存在，返回 true。", "任意两数之差都不是 3，返回 false。", "两个 1 的差是 0，返回 true。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const nums = sortedVals(r, n, -1000, 1000);
        if (i % 3 === 0 && n >= 2) {
          const p = r.int(0, n - 2), q = r.int(p + 1, n - 1);
          return [nums, nums[q] - nums[p]];
        }
        return [nums, r.int(0, 2000)];
      },
      edges: [
        [[1, 2, 3, 5], 2],
        [[1, 5, 9], 3],
        [[1, 1], 0],
        [[1, 2], 0],
        [[-3, -1, 2, 4], 3],
        [[5], 0]
      ],
      cpp: `bool has_pair_diff(vector<int>& nums, int target) {
    // 同向快慢指针：差值偏小让快指针右移，偏大让慢指针右移
    int i = 0, j = 1;
    int n = (int)nums.size();
    while (i < n && j < n) {
        if (i == j) { j++; continue; }
        int d = nums[j] - nums[i];
        if (d == target) return true;
        if (d < target) j++;
        else i++;
    }
    return false;
}`,
      py: `def has_pair_diff(nums, target):
    # 同向快慢指针：差值偏小让快指针右移，偏大让慢指针右移
    i, j = 0, 1
    n = len(nums)
    while i < n and j < n:
        if i == j:
            j += 1
            continue
        d = nums[j] - nums[i]
        if d == target:
            return True
        if d < target:
            j += 1
        else:
            i += 1
    return False`,
      idea: ["数组有序，差值 `nums[j] - nums[i]` 随两个下标一起移动而变化。", "差值小于目标，说明需要更大的差，右移快指针；差值大于目标，说明差太大了，右移慢指针；相等即找到。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "同向双指针"
    },
    {
      id: "at-remove-adjacent-dups",
      title: "删除相邻重复字符",
      difficulty: "简单",
      fn: "remove_adjacent_duplicates",
      params: [["s", "string"]],
      ret: "string",
      cases: 48,
      intro: "给定一个只含小写字母的字符串 `s`，反复删除其中**相邻且相同**的字符对，直到无法再删，返回最终的字符串。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      notes: ["先删 \"bb\" 得 \"aaca\"，再删 \"aa\" 得 \"ca\"。", "先删 \"xx\" 得 \"azzy\"，再删 \"zz\" 得 \"ay\"。", "没有相邻重复字符，原样返回。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        const pool = i % 3 === 0 ? "ab" : (i % 3 === 1 ? "abc" : "aab");
        return [r.str(n, pool)];
      },
      edges: [
        ["abbaca"],
        ["azxxzy"],
        ["a"],
        [""],
        ["aa"],
        ["abba"]
      ],
      cpp: `string remove_adjacent_duplicates(string& s) {
    // 快慢指针模拟栈：结果末尾的字符和新字符相同就回退一格
    vector<char> buf;
    int m = 0;   // 当前有效长度
    for (int i = 0; i < (int)s.size(); i++) {
        if (m > 0 && buf[m - 1] == s[i]) {
            m--;                       // 逻辑上删掉末尾字符
        } else {
            if (m < (int)buf.size()) buf[m] = s[i];
            else buf.push_back(s[i]);
            m++;
        }
    }
    string out = "";
    for (int k = 0; k < m; k++) out = out + buf[k];
    return out;
}`,
      py: `def remove_adjacent_duplicates(s):
    # 快慢指针模拟栈：结果末尾的字符和新字符相同就回退一格
    buf = []
    m = 0   # 当前有效长度
    for c in s:
        if m > 0 and buf[m - 1] == c:
            m -= 1                     # 逻辑上删掉末尾字符
        else:
            if m < len(buf):
                buf[m] = c
            else:
                buf.append(c)
            m += 1
    out = ""
    k = 0
    while k < m:
        out += buf[k]
        k += 1
    return out`,
      idea: ["把答案当成一个栈：新字符和栈顶相同就弹出栈顶，否则压入。", "用「快慢指针」实现同样的效果：一个变量记录有效长度，避免真的删除数组元素。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "快慢指针（栈）"
    },
    {
      id: "at-compress-string",
      title: "字符串压缩",
      difficulty: "简单",
      fn: "compress_string",
      params: [["s", "string"]],
      ret: "string",
      cases: 48,
      intro: "给定一个只含小写字母的字符串 `s`，按连续相同字符分组压缩：某个字符连续出现 `cnt` 次时，若 `cnt > 1` 写成「字符 + 次数（十进制）」，否则只写该字符。返回压缩后的字符串，空串仍返回空串。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      points: ["快慢指针：`i` 标记一组字符的开头，`j` 一直探到这一组的结尾。"],
      notes: ["两个 a、三个 b，压缩成 \"a2b3\"。", "单个字符原样保留。", "空串压缩后仍是空串。"],
      gen: function (r, i) {
        if (i % 2 === 1) {
          const n = r.int(0, 200);
          return [r.str(n, "abc")];
        }
        const groups = r.int(0, 20);
        let s = "";
        for (let g = 0; g < groups; g++) {
          const ch = r.pick(["a", "b", "c"]);
          const len = r.int(1, 10);
          for (let t = 0; t < len; t++) s += ch;
        }
        return [s];
      },
      edges: [
        ["aabbb"],
        ["a"],
        [""],
        ["abc"],
        ["aaaa"],
        ["abb"]
      ],
      cpp: `string compress_string(string& s) {
    // 快慢指针：i 是一组字符的开头，j 探到这一组结尾
    string dig = "0123456789";
    string out = "";
    int i = 0;
    while (i < (int)s.size()) {
        int j = i;
        while (j < (int)s.size() && s[j] == s[i]) j++;
        int cnt = j - i;
        out = out + s[i];
        if (cnt > 1) {
            // 把次数转成十进制（最多三位）
            if (cnt >= 100) out = out + dig[(cnt / 100) % 10];
            if (cnt >= 10) out = out + dig[(cnt / 10) % 10];
            out = out + dig[cnt % 10];
        }
        i = j;
    }
    return out;
}`,
      py: `def compress_string(s):
    # 快慢指针：i 是一组字符的开头，j 探到这一组结尾
    out = ""
    i = 0
    n = len(s)
    while i < n:
        j = i
        while j < n and s[j] == s[i]:
            j += 1
        cnt = j - i
        out += s[i]
        if cnt > 1:
            out += str(cnt)
        i = j
    return out`,
      idea: ["外层指针 `i` 负责每一组的第一个字符，内层指针 `j` 向后找这一组结束的位置。", "这组的长度就是 `j - i`：长度大于 1 时在字符后面拼上十进制次数，然后把 `i` 移到 `j` 开始下一组。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "快慢指针"
    },
    {
      id: "at-count-pairs-sum",
      title: "有序数组和为 target 的对数",
      difficulty: "中等",
      fn: "count_pairs_sum",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "long long",
      cases: 40,
      intro: "给定一个**非递减**整数数组 `nums` 和一个整数 `target`，统计有多少对下标 `i < j` 满足 `nums[i] + nums[j] == target`。相同数值出现在不同下标算不同的对。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9", "-10^9 <= target <= 10^9", "nums 已按非递减顺序排列"],
      points: ["相向双指针：相等时不能只移一步，要把左右两边相同值的个数乘起来，再一起跳过。"],
      notes: ["1+4 和 2+3 两对，答案是 2。", "三个 1 里任取两个都满足，共 3 对。", "只有 1+2=3 一对。"],
      gen: function (r, i) {
        const n = r.int(0, 200);
        if (i % 3 === 0) {
          const nums = sortedVals(r, n, -20, 20);
          return [nums, r.int(-40, 40)];
        }
        const nums = sortedVals(r, n, -1000000000, 1000000000);
        if (n >= 2) {
          const p = r.int(0, n - 2), q = r.int(p + 1, n - 1);
          return [nums, nums[p] + nums[q]];
        }
        return [nums, 0];
      },
      edges: [
        [[1, 2, 3, 4], 5],
        [[1, 1, 1], 2],
        [[1, 2], 3],
        [[], 0],
        [[-2, -1, 0, 1, 2], 0],
        [[1, 1, 1, 1], 2]
      ],
      cpp: `long long count_pairs_sum(vector<int>& nums, int target) {
    // 相向双指针：相等时把左右两边相同值的个数相乘，再一起跳过
    int i = 0, j = (int)nums.size() - 1;
    long long count = 0;
    while (i < j) {
        int s = nums[i] + nums[j];
        if (s == target) {
            if (nums[i] == nums[j]) {
                long long m = j - i + 1;
                count += m * (m - 1) / 2;
                break;
            }
            int li = i, rj = j;
            while (li <= j && nums[li] == nums[i]) li++;
            while (rj >= i && nums[rj] == nums[j]) rj--;
            long long lc = li - i;
            long long rc = j - rj;
            count += lc * rc;
            i = li;
            j = rj;
        } else if (s < target) {
            i++;
        } else {
            j--;
        }
    }
    return count;
}`,
      py: `def count_pairs_sum(nums, target):
    # 相向双指针：相等时把左右两边相同值的个数相乘，再一起跳过
    i, j = 0, len(nums) - 1
    count = 0
    while i < j:
        s = nums[i] + nums[j]
        if s == target:
            if nums[i] == nums[j]:
                m = j - i + 1
                count += m * (m - 1) // 2
                break
            li, rj = i, j
            while li <= j and nums[li] == nums[i]:
                li += 1
            while rj >= i and nums[rj] == nums[j]:
                rj -= 1
            count += (li - i) * (j - rj)
            i = li
            j = rj
        elif s < target:
            i += 1
        else:
            j -= 1
    return count`,
      idea: ["相向双指针扫描：和偏小左指针右移，和偏大右指针左移。", "当和等于 target 时，左边可能有一串相同的值、右边也可能有一串相同的值；这一轮能组成的对数是两边个数的乘积，乘完把两边整段跳过。若两端值相同，说明整段都相等，可以直接用组合数 `m*(m-1)/2` 结算。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "相向双指针"
    }
  ]
};
