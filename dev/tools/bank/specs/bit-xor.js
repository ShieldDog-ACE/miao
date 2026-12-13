/* 喵站 · 题库 spec · 位运算 · 异或应用（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件只围绕「异或」这一个工具：
 * 成对抵消找单身数、异或找缺失/重复、前缀异或与区间/子数组异或、
 * 字符串与数组的异或加密解密、找不同、区间异或公式、最大/最小异或对等。
 *
 * 注意：站内 C++ 模拟器只吃 `>>`、`<<`、`~` 这类位运算，二元的 `&` / `|` / `^`
 * 会解析失败，所以 C++ 参考解统一用「移位 + 取余」手写 `xor_bits` 辅助函数实现同样的异或语义；
 * Python 参考解直接用 `^` 表达同一套思路。两份解口径一致，返回值逐条相同。
 *
 * 所有题都走本机 g++ 与 python3 双实现交叉验证，check.js 全绿才算完成。
 */
module.exports = {
  topic: "位运算",
  problems: [
    /* ------------------------------------------------------------------ 1 */
    {
      id: "bx-xor-all",
      title: "数组异或和",
      difficulty: "简单",
      fn: "xor_all",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非负整数数组 `nums`，返回把其中所有元素**按位异或**起来的结果。空数组没有元素参与运算，异或和记为 `0`。",
      constraints: ["0 <= nums.length <= 60", "0 <= nums[i] <= 10^9"],
      points: ["异或满足交换律和结合律，所以不需要关心元素的顺序。"],
      notes: ["1 ^ 2 = 3，3 ^ 3 = 0，所以结果是 0。", "空数组没有任何元素，答案按约定是 0。", "5 和 5 先相互抵消成 0，再异或 6 得 6。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, 0, 15)];
        if (mode === 1) return [r.arr(n, 0, 1000)];
        if (mode === 2) return [r.arr(n, 0, 1000000000)];
        return [r.arr(n, 0, 7)];
      },
      edges: [
        [[1, 2, 3]],
        [[]],
        [[5, 5, 6]],
        [[0]],
        [[7, 7, 7]]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

int xor_all(vector<int>& nums) {
    // 从左到右把所有元素异或进累加器，成对的数会自动抵消
    int res = 0;
    for (int v : nums) res = xor_bits(res, v);
    return res;
}`,
      py: `def xor_all(nums):
    # 从左到右把所有元素异或进累加器，成对的数会自动抵消
    x = 0
    for v in nums:
        x ^= v
    return x`,
      idea: ["异或的性质：`a ^ a = 0`、`a ^ 0 = a`，并且交换位置不影响结果。", "所以只需一个变量，把每个元素依次异或进去，最后剩下的就是全部元素的异或和。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历异或"
    },

    /* ------------------------------------------------------------------ 2 */
    {
      id: "bx-single-number",
      title: "只出现一次的数",
      difficulty: "简单",
      fn: "single_number_one",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "数组 `nums` 里除了一个数**只出现一次**之外，其余每个数都**恰好出现两次**。请找出这个只出现一次的数。",
      constraints: ["1 <= nums.length <= 60", "nums.length 为奇数", "0 <= nums[i] <= 10^9", "恰好一个数出现一次，其余数都出现两次"],
      points: ["不要用哈希表数频次，想想 `a ^ a = 0`。"],
      notes: ["2 出现两次相互抵消，只剩下 1。", "4 只出现一次；1 和 2 各出现两次都抵消掉了。", "数组里只有一个元素，答案就是它自己。"],
      gen: function (r, i) {
        const k = r.int(0, 25);
        const used = [];
        const pick = function () {
          let v = r.int(0, 1000000000);
          while (used.indexOf(v) >= 0) v = r.int(0, 1000000000);
          used.push(v);
          return v;
        };
        const arr = [];
        for (let t = 0; t < k; t++) {
          const v = pick();
          arr.push(v, v);
        }
        arr.push(pick());
        return [r.shuffle(arr)];
      },
      edges: [
        [[2, 2, 1]],
        [[4, 1, 2, 1, 2]],
        [[8]],
        [[5, 5, 9]],
        [[7, 3, 7]]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

int single_number_one(vector<int>& nums) {
    // 所有出现两次的数两两异或抵消成 0，剩下的就是只出现一次的那个
    int res = 0;
    for (int v : nums) res = xor_bits(res, v);
    return res;
}`,
      py: `def single_number_one(nums):
    # 所有出现两次的数两两异或抵消成 0，剩下的就是只出现一次的那个
    x = 0
    for v in nums:
        x ^= v
    return x`,
      idea: ["把数组里所有数异或起来。", "出现两次的数会在异或中两两抵消为 0（`a ^ a = 0`），只有只出现一次的那个数留了下来。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "全体异或"
    },

    /* ------------------------------------------------------------------ 3 */
    {
      id: "bx-single-number-odd",
      title: "只出现奇数次的数",
      difficulty: "中等",
      fn: "single_odd_times",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "数组 `nums` 里只有一个数的出现次数是**奇数**，其余每个数的出现次数都是**偶数**（可能是 2 次、4 次……）。请找出这个出现奇数次的数。",
      constraints: ["1 <= nums.length <= 60", "0 <= nums[i] <= 10^9", "恰好一个数出现奇数次，其余数都出现偶数次"],
      notes: ["2 出现了三次（奇数次），1 出现两次抵消。", "5 出现三次是奇数次，3 出现两次抵消，答案是 5。", "只有一个元素，它出现 1 次，是奇数。"],
      gen: function (r, i) {
        const used = [];
        const pick = function () {
          let v = r.int(0, 1000000000);
          while (used.indexOf(v) >= 0) v = r.int(0, 1000000000);
          used.push(v);
          return v;
        };
        const groups = r.int(0, 6);
        const arr = [];
        for (let g = 0; g < groups; g++) {
          const v = pick();
          const c = 2 * r.int(1, 3);
          for (let t = 0; t < c; t++) arr.push(v);
        }
        const odd = pick();
        const oc = 2 * r.int(0, 4) + 1;
        for (let t = 0; t < oc; t++) arr.push(odd);
        return [r.shuffle(arr)];
      },
      edges: [
        [[1, 1, 2, 2, 2]],
        [[5, 3, 3, 5, 5]],
        [[9]],
        [[1, 2, 2, 3, 3]],
        [[4, 4, 4, 4, 6]]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

int single_odd_times(vector<int>& nums) {
    // 出现偶数次的数在异或中全部抵消，只有奇数次的数会留下
    int res = 0;
    for (int v : nums) res = xor_bits(res, v);
    return res;
}`,
      py: `def single_odd_times(nums):
    # 出现偶数次的数在异或中全部抵消，只有奇数次的数会留下
    x = 0
    for v in nums:
        x ^= v
    return x`,
      idea: ["异或只看「出现次数的奇偶」：同一个数异或偶数次等于 0，异或奇数次等于它自己。", "所以把所有数异或一遍，偶数次的数全部消失，剩下的就是那个出现奇数次的数。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "全体异或"
    },

    /* ------------------------------------------------------------------ 4 */
    {
      id: "bx-single-number-thrice",
      title: "只出现一次的数（其余三次）",
      difficulty: "困难",
      fn: "single_one_thrice",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "数组 `nums` 里除了一个数**恰好出现一次**之外，其余每个数都**恰好出现三次**。请找出这个只出现一次的数。直接异或会把出现三次的数也留下来，需要换个角度。",
      constraints: ["1 <= nums.length <= 60", "nums.length 除以 3 余 1", "0 <= nums[i] <= 10^9", "恰好一个数出现一次，其余数都出现三次"],
      points: ["对二进制的每一位单独统计这一位出现 1 的次数，再对 3 取余。"],
      notes: ["数字 3 只出现一次，2 出现了三次。", "1 出现三次，0 出现三次，5 只出现一次。", "数组只有一个元素时，答案就是它自己。"],
      gen: function (r, i) {
        const used = [];
        const pick = function () {
          let v = r.int(0, 1000000000);
          while (used.indexOf(v) >= 0) v = r.int(0, 1000000000);
          used.push(v);
          return v;
        };
        const k = r.int(0, 15);
        const arr = [];
        for (let t = 0; t < k; t++) {
          const v = pick();
          arr.push(v, v, v);
        }
        arr.push(pick());
        return [r.shuffle(arr)];
      },
      edges: [
        [[2, 2, 2, 3]],
        [[0, 0, 0, 5]],
        [[6]],
        [[7, 7, 7, 1, 1, 1, 5]],
        [[9, 4, 4, 4]]
      ],
      cpp: `int single_one_thrice(vector<int>& nums) {
    // 逐位统计：某一位上 1 的总次数对 3 取余，就是答案在这一位上的值
    int ans = 0;
    for (int b = 0; b < 31; b++) {
        int cnt = 0;
        for (int v : nums) if ((v >> b) % 2 != 0) cnt++;
        if (cnt % 3 != 0) ans += (1 << b);
    }
    return ans;
}`,
      py: `def single_one_thrice(nums):
    # 逐位统计：某一位上 1 的总次数对 3 取余，就是答案在这一位上的值
    ans = 0
    for b in range(31):
        cnt = 0
        for v in nums:
            if (v >> b) & 1:
                cnt += 1
        if cnt % 3 != 0:
            ans |= (1 << b)
    return ans`,
      idea: ["出现三次的数在每一位上都贡献 3 个 1，对 3 取余后变成 0，于是被「消掉」。", "单独统计每一位上 1 的个数并对 3 取余：余 1 说明答案这一位是 1。", "把 31 个二进制位的结果拼起来就是答案。"],
      time: "O(31n)",
      space: "O(1)",
      methodName: "逐位取余"
    },

    /* ------------------------------------------------------------------ 5 */
    {
      id: "bx-two-singles",
      title: "两个只出现一次的数",
      difficulty: "中等",
      fn: "two_single_numbers",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "数组 `nums` 里有两个数各**只出现一次**，其余每个数都**恰好出现两次**。请找出这两个数，并按**从小到大**的顺序放进数组返回。要求只使用常数级的额外空间。",
      constraints: ["2 <= nums.length <= 60", "0 <= nums[i] <= 10^9", "恰好两个数出现一次，其余数都出现两次"],
      points: ["全体异或的结果是 `a ^ b`，它不为 0；用其中一个为 1 的二进制位就能把 a 和 b 分到两组。"],
      notes: ["全体异或得 3 ^ 5 = 6，按最低的 1 位分成两组分别异或，得到 3 和 5。", "1 和 2 成对抵消，剩下 7 和 9。", "1 出现两次抵消，剩下 4 和 2，排序后是 [2, 4]。"],
      gen: function (r, i) {
        const used = [];
        const pick = function () {
          let v = r.int(0, 1000000000);
          while (used.indexOf(v) >= 0) v = r.int(0, 1000000000);
          used.push(v);
          return v;
        };
        const k = r.int(0, 15);
        const arr = [];
        for (let t = 0; t < k; t++) {
          const v = pick();
          arr.push(v, v);
        }
        const a = pick();
        const b = pick();
        arr.push(a, b);
        return [r.shuffle(arr)];
      },
      edges: [
        [[1, 2, 1, 3, 2, 5]],
        [[2, 2, 7, 9]],
        [[4, 1, 4, 2]],
        [[3, 5]],
        [[1, 1, 2, 3]]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

vector<int> two_single_numbers(vector<int>& nums) {
    // 先全体异或得到 a ^ b；再找它最低的 1 位作为分组依据
    int x = 0;
    for (int v : nums) x = xor_bits(x, v);
    int low = 1;
    int t = x;
    while (t % 2 == 0) { t = t / 2; low = low * 2; }
    int a = 0, b = 0;
    // 这一位为 1 的进第一组，为 0 的进第二组，两组内部分别异或
    for (int v : nums) {
        if ((v / low) % 2 != 0) a = xor_bits(a, v);
        else b = xor_bits(b, v);
    }
    vector<int> ans;
    if (a < b) { ans.push_back(a); ans.push_back(b); }
    else { ans.push_back(b); ans.push_back(a); }
    return ans;
}`,
      py: `def two_single_numbers(nums):
    # 先全体异或得到 a ^ b；取它最低的 1 位作为分组依据
    x = 0
    for v in nums:
        x ^= v
    low = x & (-x)
    a = 0
    b = 0
    # 这一位为 1 的进第一组，为 0 的进第二组，两组内部分别异或
    for v in nums:
        if v & low:
            a ^= v
        else:
            b ^= v
    return [min(a, b), max(a, b)]`,
      idea: ["先把所有数异或起来，成对的数都抵消，结果是 `a ^ b`（两个单身数的异或）。", "由于 `a != b`，`a ^ b` 至少有一位是 1。取最低的那个 1 位，a 和 b 在这一位上必然一个为 1、一个为 0。", "按这一位把数组分成两组，各自做全体异或，就分别得到了 a 和 b；最后排好序返回。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "按最低不同位分组"
    },

    /* ------------------------------------------------------------------ 6 */
    {
      id: "bx-duplicate-twice",
      title: "只出现两次的数",
      difficulty: "简单",
      fn: "duplicate_twice",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "数组 `nums` 里只有一个数**恰好出现两次**，其余每个数都**恰好出现一次**。请找出这个出现两次的数。提示：全体异或的结果里，出现两次的数会自己抵消，所以要再想办法把它「捞」回来。",
      constraints: ["2 <= nums.length <= 60", "0 <= nums[i] <= 10^9", "恰好一个数出现两次，其余数都出现一次"],
      points: ["全体异或 = (所有不同值的异或) ^ 重复值。再把「不同值的异或」异或掉就得到答案。"],
      notes: ["全体异或是 2（重复的 2 自己抵消了），不同值 1、2、3 的异或是 0，2 ^ 0 = 2。", "数组只有两个 7，答案就是 7。", "1 出现两次，其余 5、3、4 各一次，答案是 1。"],
      gen: function (r, i) {
        const used = [];
        const pick = function () {
          let v = r.int(0, 1000000000);
          while (used.indexOf(v) >= 0) v = r.int(0, 1000000000);
          used.push(v);
          return v;
        };
        const m = r.int(1, 30);
        const arr = [];
        for (let t = 0; t < m; t++) arr.push(pick());
        const dup = arr[r.int(0, m - 1)];
        arr.push(dup);
        return [r.shuffle(arr)];
      },
      edges: [
        [[1, 2, 2, 3]],
        [[7, 7]],
        [[5, 1, 3, 1, 4]],
        [[0, 0, 9]],
        [[2, 3, 4, 3, 5]]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

int duplicate_twice(vector<int>& nums) {
    // 全体异或 = 所有不同值的异或 ^ 重复值（重复值出现两次相互抵消）
    int all = 0;
    for (int v : nums) all = xor_bits(all, v);
    // 排序后跳过相邻重复，求出「所有不同值的异或」
    vector<int> v = nums;
    sort(v.begin(), v.end());
    int uniq = 0;
    for (int i = 0; i < (int)v.size(); i++) {
        if (i == 0 || v[i] != v[i - 1]) uniq = xor_bits(uniq, v[i]);
    }
    return xor_bits(all, uniq);
}`,
      py: `def duplicate_twice(nums):
    # 全体异或 = 所有不同值的异或 ^ 重复值（重复值出现两次相互抵消）
    all_x = 0
    for v in nums:
        all_x ^= v
    # 去重后求「所有不同值的异或」
    uniq = 0
    for v in sorted(set(nums)):
        uniq ^= v
    return all_x ^ uniq`,
      idea: ["设重复值为 `d`，所有不同值为 `u1..uk`。", "全体异或 = `d ^ d ^ u1 ^ ... ^ uk` = `u1 ^ ... ^ uk`（d 自己抵消了）。", "再求一遍所有不同值的异或，两者再异或，`u1..uk` 也抵消，只剩下 `d`。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "全体异或 ^ 去重异或"
    },

    /* ------------------------------------------------------------------ 7 */
    {
      id: "bx-missing-number-xor",
      title: "异或找缺失数字",
      difficulty: "中等",
      fn: "missing_number_xor",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "数组 `nums` 由 `0` 到 `n` 这 `n+1` 个整数中**恰好 n 个互不相同**的数组成（少了一个），其中 `n = nums.length`。请用**异或**找出缺失的那个数，不要用求和。",
      constraints: ["1 <= nums.length <= 60", "nums 的元素互不相同，都在 0..nums.length 范围内", "恰好缺少 0..nums.length 中的一个数"],
      points: ["把 0..n 全部异或一遍，再和数组里的数异或一遍，成对的都抵消，剩下缺失的数。"],
      notes: ["0..3 是 0、1、2、3，数组里少了 2。", "长度 1，可选值是 0 和 1，数组是 [0]，缺 1。", "长度 1，可选值是 0 和 1，数组是 [1]，缺 0。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const v = [];
        for (let k = 0; k <= n; k++) v.push(k);
        v.splice(r.int(0, n), 1);
        return [r.shuffle(v)];
      },
      edges: [
        [[3, 0, 1]],
        [[0]],
        [[1]],
        [[0, 1, 2, 4]],
        [[2, 3, 4, 5, 0]]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

int missing_number_xor(vector<int>& nums) {
    // 0..n 全部异或一遍，再异或上数组里的数：出现过的数两两抵消，剩下缺失的
    int n = (int)nums.size();
    int x = 0;
    for (int k = 0; k <= n; k++) x = xor_bits(x, k);
    for (int v : nums) x = xor_bits(x, v);
    return x;
}`,
      py: `def missing_number_xor(nums):
    # 0..n 全部异或一遍，再异或上数组里的数：出现过的数两两抵消，剩下缺失的
    n = len(nums)
    x = 0
    for k in range(n + 1):
        x ^= k
    for v in nums:
        x ^= v
    return x`,
      idea: ["0..n 一共 n+1 个数，数组里只有 n 个，正好少一个。", "把 0..n 全部异或起来，再把数组里的数全部异或进去：出现过的数两两抵消成 0。", "最后留下的就是缺失的那个数；这个做法不涉及求和，也就没有溢出问题。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "两次异或"
    },

    /* ------------------------------------------------------------------ 8 */
    {
      id: "bx-prefix-xor-array",
      title: "前缀异或数组",
      difficulty: "简单",
      fn: "prefix_xor_array",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个非负整数数组 `nums`，返回它的**前缀异或数组**：结果第 `k` 个元素等于 `nums[0] ^ nums[1] ^ ... ^ nums[k]`。空数组返回空数组。",
      constraints: ["0 <= nums.length <= 60", "0 <= nums[i] <= 10^9"],
      notes: ["1、1^2=3、3^3=0，所以是 [1, 3, 0]。", "空数组没有前缀，返回空数组。", "只有一个元素时，前缀异或数组就是它自己。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const mode = i % 3;
        if (mode === 0) return [r.arr(n, 0, 15)];
        if (mode === 1) return [r.arr(n, 0, 1000)];
        return [r.arr(n, 0, 1000000000)];
      },
      edges: [
        [[1, 2, 3]],
        [[]],
        [[5]],
        [[7, 7]],
        [[0, 0, 0]]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

vector<int> prefix_xor_array(vector<int>& nums) {
    // 边扫边异或，每扫过一个元素就把当前累积值存进答案
    vector<int> ans;
    int cur = 0;
    for (int v : nums) {
        cur = xor_bits(cur, v);
        ans.push_back(cur);
    }
    return ans;
}`,
      py: `def prefix_xor_array(nums):
    # 边扫边异或，每扫过一个元素就把当前累积值存进答案
    ans = []
    cur = 0
    for v in nums:
        cur ^= v
        ans.append(cur)
    return ans`,
      idea: ["维护一个「到目前位置为止的异或值」`cur`，每读入一个元素就 `cur ^= nums[k]`。", "把每一步的 `cur` 依次收集起来，就是前缀异或数组。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "一次遍历"
    },

    /* ------------------------------------------------------------------ 9 */
    {
      id: "bx-range-xor-query",
      title: "区间异或查询",
      difficulty: "中等",
      fn: "range_xor_query",
      params: [["nums", "int[]"], ["queries", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定数组 `nums` 和若干查询 `queries`，每个 `queries[k] = [l, r]`（下标从 0 开始，保证 `0 <= l <= r < nums.length`）表示求 `nums[l] ^ nums[l+1] ^ ... ^ nums[r]`。请按查询顺序返回所有答案。",
      constraints: ["1 <= nums.length <= 60", "1 <= queries.length <= 20", "0 <= l <= r < nums.length", "0 <= nums[i] <= 10^9"],
      points: ["和区间求和一样：预处理前缀异或，区间 `[l, r]` 的异或值就是 `pre[r+1] ^ pre[l]`。"],
      notes: ["[0,1] 是 1^2=3，[1,2] 是 2^3=1。", "只有一个元素时，任何查询的答案都是它自己。", "[0,2] 是 7^7^7，前两个抵消，答案是 7。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const nums = r.arr(n, 0, i % 3 === 0 ? 15 : (i % 3 === 1 ? 1000 : 1000000000));
        const q = r.int(1, 15);
        const queries = [];
        for (let t = 0; t < q; t++) {
          const l = r.int(0, n - 1);
          const rr = r.int(l, n - 1);
          queries.push([l, rr]);
        }
        return [nums, queries];
      },
      edges: [
        [[1, 2, 3], [[0, 1], [1, 2]]],
        [[5], [[0, 0]]],
        [[7, 7, 7], [[0, 2]]],
        [[1, 2, 4, 8], [[0, 3], [2, 2]]],
        [[6, 5], [[0, 0]]]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

vector<int> range_xor_query(vector<int>& nums, vector<vector<int>>& queries) {
    // 前缀异或：pre[k] 表示前 k 个元素的异或值
    int n = (int)nums.size();
    vector<int> pre(n + 1, 0);
    for (int k = 0; k < n; k++) pre[k + 1] = xor_bits(pre[k], nums[k]);
    // pre[r+1] ^ pre[l] 会让 [0,l-1] 这段异或两次而抵消，只剩下 [l,r]
    vector<int> ans;
    for (int t = 0; t < (int)queries.size(); t++) {
        int l = queries[t][0], r = queries[t][1];
        ans.push_back(xor_bits(pre[r + 1], pre[l]));
    }
    return ans;
}`,
      py: `def range_xor_query(nums, queries):
    # 前缀异或：pre[k] 表示前 k 个元素的异或值
    n = len(nums)
    pre = [0] * (n + 1)
    for k in range(n):
        pre[k + 1] = pre[k] ^ nums[k]
    # pre[r+1] ^ pre[l] 会让 [0,l-1] 这段异或两次而抵消，只剩下 [l,r]
    return [pre[r + 1] ^ pre[l] for l, r in queries]`,
      idea: ["先花 O(n) 预处理前缀异或：`pre[k]` 是前 k 个元素的异或值。", "区间 `[l, r]` 的异或值 = `pre[r+1] ^ pre[l]`：左边公共部分 `[0, l-1]` 被异或两次抵消掉了。", "这样每个查询 O(1) 回答。如果每个查询都从头异或一遍，最坏是 O(nq)。"],
      time: "O(n + q)",
      space: "O(n)",
      methodName: "前缀异或",
      challenge: "O(n * q)"
    },

    /* ----------------------------------------------------------------- 10 */
    {
      id: "bx-subarray-xor-count-k",
      title: "异或和为K的子数组个数",
      difficulty: "困难",
      fn: "count_subarray_xor_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个非负整数数组 `nums` 和一个整数 `k`，统计有多少个**连续子数组**的异或和恰好等于 `k`。",
      constraints: ["1 <= nums.length <= 40", "0 <= nums[i] <= 10^9", "0 <= k <= 10^9"],
      points: ["子数组 `[l, r]` 的异或和 = `pre[r+1] ^ pre[l]`。要求它等于 k，等价于 `pre[l] = pre[r+1] ^ k`，用哈希表累计前缀异或出现次数即可。"],
      notes: ["等于 6 的子数组有 [4,2]、[4,2,2,6,4]、[2,2,6]、[6]，共 4 个。", "[0,0] 的三个子数组异或和都是 0，共 3 个。", "[1,1] 里只有整个数组异或和为 0，共 1 个。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const big = i % 2 === 0;
        const nums = [];
        for (let t = 0; t < n; t++) nums.push(big ? r.int(0, 1000000000) : r.int(0, 15));
        let target;
        if (i % 3 === 0) target = r.int(0, 15);
        else if (i % 3 === 1) {
          const a = r.int(0, n - 1);
          const b = r.int(a, n - 1);
          let x = 0;
          for (let t = a; t <= b; t++) x ^= nums[t];
          target = x;
        } else target = r.int(0, 1000000000);
        return [nums, target];
      },
      edges: [
        [[4, 2, 2, 6, 4], 6],
        [[0, 0], 0],
        [[1, 1], 0],
        [[5, 3], 6],
        [[1], 0]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

long long count_subarray_xor_k(vector<int>& nums, int k) {
    // 前缀异或 pre，子数组 [l,r] 的异或和 = pre[r+1] ^ pre[l]
    // 要求它等于 k，即 pre[l] = pre[r+1] ^ k，用哈希表统计前面出现过多少次这个前缀值
    unordered_map<int, long long> cnt;
    cnt[0] = 1;
    int pre = 0;
    long long ans = 0;
    for (int v : nums) {
        pre = xor_bits(pre, v);
        ans += cnt[xor_bits(pre, k)];
        cnt[pre] = cnt[pre] + 1;
    }
    return ans;
}`,
      py: `def count_subarray_xor_k(nums, k):
    # 前缀异或 pre，子数组 [l,r] 的异或和 = pre[r+1] ^ pre[l]
    # 要求它等于 k，即 pre[l] = pre[r+1] ^ k，用哈希表统计前面出现过多少次这个前缀值
    cnt = {0: 1}
    pre = 0
    ans = 0
    for v in nums:
        pre ^= v
        ans += cnt.get(pre ^ k, 0)
        cnt[pre] = cnt.get(pre, 0) + 1
    return ans`,
      idea: ["记 `pre[i]` 为前 i 个元素的异或值，那么子数组 `[l, r]` 的异或和 = `pre[r+1] ^ pre[l]`。", "要求 `pre[r+1] ^ pre[l] = k`，等价于 `pre[l] = pre[r+1] ^ k`。", "从左往右扫，用哈希表记录每个前缀异或值出现过多少次；扫到 `r` 时，前面有多少个前缀值等于 `pre[r+1] ^ k`，就新增多少个子数组。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "前缀异或 + 哈希表",
      challenge: "O(n^2)"
    },

    /* ----------------------------------------------------------------- 11 */
    {
      id: "bx-subarray-xor-sum",
      title: "所有子数组异或和之和",
      difficulty: "中等",
      fn: "sum_subarray_xor",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个非负整数数组 `nums`，请把所有**连续子数组**的异或和全部加起来，返回这个总和。空数组没有子数组，答案为 `0`。",
      constraints: ["0 <= nums.length <= 40", "0 <= nums[i] <= 10^9"],
      points: ["数组长度最多 40，两层循环枚举左右端点就足够；规模再大就要按二进制位拆开统计贡献。"],
      notes: ["子数组异或和分别是 1、2、3、3、1、0，总和 10。", "只有一个元素时，总和就是它自己。", "[1,1] 的两个单元素子数组各贡献 1，整个数组异或为 0，总和 2。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        if (i % 3 === 0) return [r.arr(n, 0, 15)];
        if (i % 3 === 1) return [r.arr(n, 0, 1000)];
        return [r.arr(n, 0, 1000000000)];
      },
      edges: [
        [[1, 2, 3]],
        [[5]],
        [[0, 0]],
        [[1, 1]],
        [[1, 2, 4]]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

long long sum_subarray_xor(vector<int>& nums) {
    // 枚举左端点，然后让右端点从 l 开始一路向右，边扩展边维护异或和
    long long ans = 0;
    int n = (int)nums.size();
    for (int l = 0; l < n; l++) {
        int cur = 0;
        for (int r = l; r < n; r++) {
            cur = xor_bits(cur, nums[r]);
            ans += cur;
        }
    }
    return ans;
}`,
      py: `def sum_subarray_xor(nums):
    # 枚举左端点，然后让右端点从 l 开始一路向右，边扩展边维护异或和
    ans = 0
    n = len(nums)
    for l in range(n):
        cur = 0
        for r in range(l, n):
            cur ^= nums[r]
            ans += cur
    return ans`,
      idea: ["最直接的做法是枚举每个左端点 `l`，再从 `l` 开始向右扩展右端点 `r`。", "扩展时只需要把新元素异或进 `cur`，就能 O(1) 得到 `[l, r]` 的异或和，累加到答案里。", "一共约 n²/2 个子数组，长度最多 40，完全跑得动。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举左右端点",
      challenge: "O(n log A)"
    },

    /* ----------------------------------------------------------------- 12 */
    {
      id: "bx-xor-encrypt",
      title: "字符异或加密",
      difficulty: "简单",
      fn: "xor_encrypt",
      params: [["s", "string"], ["key", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s` 和一个整数密钥 `key`，请把每个字符的 ASCII 码与 `key` 按位异或，按顺序放进整数数组返回。这就是最朴素的异或加密。",
      constraints: ["0 <= s.length <= 60", "s 只含小写字母", "0 <= key <= 127"],
      notes: ["键为 1：'a'(97)^1=96，'b'(98)^1=99，'c'(99)^1=98。", "空字符串加密后还是空数组。", "键为 0 时异或不变，'a' 的 ASCII 码是 97。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        return [r.str(n, i % 3 === 0 ? "abc" : "abcdefghijklmnopqrstuvwxyz"), r.int(0, 127)];
      },
      edges: [
        ["abc", 1],
        ["", 5],
        ["a", 0],
        ["xyz", 32],
        ["miao", 7]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

vector<int> xor_encrypt(string& s, int key) {
    // 每个字符的 ASCII 码和 key 异或，结果按原顺序放进数组
    vector<int> out;
    for (int i = 0; i < (int)s.size(); i++) {
        out.push_back(xor_bits((int)(unsigned char)s[i], key));
    }
    return out;
}`,
      py: `def xor_encrypt(s, key):
    # 每个字符的 ASCII 码和 key 异或，结果按原顺序放进数组
    return [ord(c) ^ key for c in s]`,
      idea: ["异或加密：密文 = 明文 ^ key。", "遍历字符串，取每个字符的编码和 `key` 异或，把整数按顺序收集起来即可。", "因为 `x ^ key ^ key = x`，同一把 key 再异或一次就能解密。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逐字符异或"
    },

    /* ----------------------------------------------------------------- 13 */
    {
      id: "bx-xor-decrypt",
      title: "字符异或解密",
      difficulty: "简单",
      fn: "xor_decrypt",
      params: [["data", "int[]"], ["key", "int"]],
      ret: "string",
      cases: 32,
      intro: "`data` 里的每个数都是一个小写字母的 ASCII 码与密钥 `key` 异或后的结果。给定 `data` 和 `key`，请还原出原来的字符串。",
      constraints: ["0 <= data.length <= 60", "0 <= key <= 127", "保证每个元素与 key 异或后都是小写字母的编码"],
      points: ["加密用 `code ^ key`，解密同样再异或一次 `key` 就还原了。"],
      notes: ["96^1=97('a')、99^1=98('b')、98^1=99('c')，还原得 \"abc\"。", "空数组解密后是空字符串。", "97^0=97，还原出 \"a\"。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const s = r.str(n, i % 3 === 0 ? "abc" : "abcdefghijklmnopqrstuvwxyz");
        const key = r.int(0, 127);
        const data = [];
        for (let t = 0; t < n; t++) data.push(s.charCodeAt(t) ^ key);
        return [data, key];
      },
      edges: [
        [[96, 99, 98], 1],
        [[], 3],
        [[97], 0],
        [[88, 89, 90], 32],
        [[106, 110, 102, 104], 7]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

string xor_decrypt(vector<int>& data, int key) {
    // 异或的自反性：再异或一次 key 就还原出原字符
    string out = "";
    for (int v : data) out = out + (char)xor_bits(v, key);
    return out;
}`,
      py: `def xor_decrypt(data, key):
    # 异或的自反性：再异或一次 key 就还原出原字符
    return "".join([chr(v ^ key) for v in data])`,
      idea: ["解密就是加密的逆运算：同一个 key 再异或一次即可。", "把每个整数与 `key` 异或，转回字符拼成字符串。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逐字符异或"
    },

    /* ----------------------------------------------------------------- 14 */
    {
      id: "bx-xor-cyclic-cipher",
      title: "循环密钥异或加密",
      difficulty: "中等",
      fn: "xor_cyclic_encrypt",
      params: [["s", "string"], ["key", "string"]],
      ret: "int[]",
      cases: 32,
      intro: "给定小写字母字符串 `s` 和密钥字符串 `key`（长度至少为 1），用密钥的**循环**方式加密：`s` 的第 `i` 个字符与 `key` 的第 `i % key.length` 个字符异或，把得到的整数按顺序返回。",
      constraints: ["0 <= s.length <= 60", "1 <= key.length <= 8", "s 与 key 都只含小写字母"],
      points: ["密钥比明文短时会被反复使用，下标记得对密钥长度取模。"],
      notes: ["'a'^'k'=10、'b'^'e'=7、'c'^'y'=26、'd'^'k'=15。", "空字符串加密后是空数组。", "'a' 与 'a' 异或是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const m = r.int(1, 8);
        const s = r.str(n, i % 3 === 0 ? "abc" : "abcdefghijklmnopqrstuvwxyz");
        const key = r.str(m, i % 2 === 0 ? "key" : "abcdefghijklmnopqrstuvwxyz");
        const out = [];
        for (let t = 0; t < n; t++) out.push(s.charCodeAt(t) ^ key.charCodeAt(t % m));
        return [s, key];
      },
      edges: [
        ["abcd", "key"],
        ["", "k"],
        ["a", "a"],
        ["abc", "a"],
        ["hello", "xy"]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

vector<int> xor_cyclic_encrypt(string& s, string& key) {
    // 密钥循环使用：第 i 个字符配 key[i % key.size()]
    int m = (int)key.size();
    vector<int> out;
    for (int i = 0; i < (int)s.size(); i++) {
        out.push_back(xor_bits((int)(unsigned char)s[i], (int)(unsigned char)key[i % m]));
    }
    return out;
}`,
      py: `def xor_cyclic_encrypt(s, key):
    # 密钥循环使用：第 i 个字符配 key[i % len(key)]
    m = len(key)
    return [ord(s[i]) ^ ord(key[i % m]) for i in range(len(s))]`,
      idea: ["与固定密钥的异或加密相同，只是每个位置用的密钥字符在循环变化。", "第 `i` 个字符配 `key[i % m]`，其中 `m` 是密钥长度。", "解密时用同样的下标规则再异或一次即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "循环下标异或"
    },

    /* ----------------------------------------------------------------- 15 */
    {
      id: "bx-find-extra-char",
      title: "找不同：多出的字符",
      difficulty: "简单",
      fn: "find_extra_char",
      params: [["s", "string"], ["t", "string"]],
      ret: "string",
      cases: 32,
      intro: "字符串 `t` 由字符串 `s` 的全部字符**打乱顺序**后再额外加入**一个小写字母**得到，因此 `t` 比 `s` 正好多一个字符。请找出这个多出来的字符。",
      constraints: ["0 <= s.length <= 60", "t.length = s.length + 1", "s、t 都只含小写字母"],
      points: ["把两个字符串所有字符的编码都异或起来，成对的字符会抵消，剩下的就是多出来的那个。"],
      notes: ["a、b、c、d 都成对抵消，只剩 e。", "空串里没有字符，多出来的就是 'x'。", "两个 'a' 抵消，剩下多出来的 'a'。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const s = r.str(n, i % 3 === 0 ? "abc" : "abcdefghijklmnopqrstuvwxyz");
        const extra = r.str(1, "abcdefghijklmnopqrstuvwxyz");
        const chars = s.split("");
        chars.push(extra);
        return [s, r.shuffle(chars).join("")];
      },
      edges: [
        ["abcd", "abdce"],
        ["", "x"],
        ["a", "aa"],
        ["xy", "yxz"],
        ["abc", "cabd"]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

string find_extra_char(string& s, string& t) {
    // 两个串所有字符异或起来，成对的字符抵消，剩下多出来的那个
    int x = 0;
    for (int i = 0; i < (int)s.size(); i++) x = xor_bits(x, (int)(unsigned char)s[i]);
    for (int i = 0; i < (int)t.size(); i++) x = xor_bits(x, (int)(unsigned char)t[i]);
    string out = "";
    out = out + (char)x;
    return out;
}`,
      py: `def find_extra_char(s, t):
    # 两个串所有字符异或起来，成对的字符抵消，剩下多出来的那个
    x = 0
    for c in s:
        x ^= ord(c)
    for c in t:
        x ^= ord(c)
    return chr(x)`,
      idea: ["`t` 只比 `s` 多一个字符，其余字符完全一样（只是顺序不同）。", "异或与顺序无关：把所有字符的编码异或起来，成对的字符两两抵消。", "最后没被抵消的值，就是多出来的那个字符的编码。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "全体字符异或"
    },

    /* ----------------------------------------------------------------- 16 */
    {
      id: "bx-find-extra-number",
      title: "找不同：多出的整数",
      difficulty: "简单",
      fn: "find_extra_number",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "数组 `b` 比数组 `a` 正好多一个整数，其余元素完全相同（顺序可能被打乱）。请找出 `b` 里多出来的那个整数。",
      constraints: ["0 <= a.length <= 30", "b.length = a.length + 1", "0 <= 元素 <= 10^9"],
      notes: ["b 里多了 9，其余 1、2、3 都成对抵消。", "a 是空数组，b 里唯一的 5 就是多出来的。", "7 在两边都出现两次，第三次出现的 7 是多出来的那个。"],
      gen: function (r, i) {
        const n = r.int(0, 30);
        const a = r.arr(n, 0, i % 3 === 0 ? 15 : (i % 3 === 1 ? 1000 : 1000000000));
        const b = a.slice();
        b.push(r.int(0, 1000000000));
        return [r.shuffle(a), r.shuffle(b)];
      },
      edges: [
        [[1, 2, 3], [3, 1, 2, 9]],
        [[], [5]],
        [[7, 7], [7, 7, 7]],
        [[1, 2], [3, 2, 1]],
        [[4], [4, 4]]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

int find_extra_number(vector<int>& a, vector<int>& b) {
    // 两个数组所有元素异或起来，成对的元素抵消，剩下多出来的那个
    int x = 0;
    for (int v : a) x = xor_bits(x, v);
    for (int v : b) x = xor_bits(x, v);
    return x;
}`,
      py: `def find_extra_number(a, b):
    # 两个数组所有元素异或起来，成对的元素抵消，剩下多出来的那个
    x = 0
    for v in a:
        x ^= v
    for v in b:
        x ^= v
    return x`,
      idea: ["两个数组只有「多出来的那个元素」不同，其余元素完全成对出现。", "把所有元素放在一起异或，成对的元素全部抵消成 0。", "剩下的就是多出来的那个整数。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "全体异或"
    },

    /* ----------------------------------------------------------------- 17 */
    {
      id: "bx-xor-swap",
      title: "异或交换数组两元素",
      difficulty: "简单",
      fn: "xor_swap_elements",
      params: [["nums", "int[]"], ["i", "int"], ["j", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和两个不同的下标 `i`、`j`，请交换 `nums[i]` 与 `nums[j]`，然后返回整个数组。要求用**异或**完成交换，不借助临时变量。",
      constraints: ["1 <= nums.length <= 60", "0 <= i, j < nums.length", "i != j", "0 <= nums[i] <= 10^9"],
      points: ["交换三步走：`a ^= b`、`b ^= a`、`a ^= b`，可以验证最终两者确实互换了。"],
      notes: ["把下标 0 的 1 和下标 3 的 4 交换，得到 [4, 2, 3, 1]。", "两个元素交换，[5, 8] 变成 [8, 5]。", "三个 7 交换任意两个位置，数组不变。"],
      gen: function (r, i) {
        const n = r.int(2, 40);
        const nums = r.arr(n, 0, i % 3 === 0 ? 15 : (i % 3 === 1 ? 1000 : 1000000000));
        const a = r.int(0, n - 1);
        let b = r.int(0, n - 2);
        if (b >= a) b++;
        return [nums, a, b];
      },
      edges: [
        [[1, 2, 3, 4], 0, 3],
        [[5, 8], 1, 0],
        [[7, 7, 7], 0, 2],
        [[0, 1], 0, 1],
        [[9, 8, 7], 2, 1]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

vector<int> xor_swap_elements(vector<int>& nums, int i, int j) {
    // 异或交换三步：第一步后 nums[i] 变成两者的异或值，后两步把它「分配」回去
    nums[i] = xor_bits(nums[i], nums[j]);
    nums[j] = xor_bits(nums[i], nums[j]);
    nums[i] = xor_bits(nums[i], nums[j]);
    return nums;
}`,
      py: `def xor_swap_elements(nums, i, j):
    # 异或交换三步：第一步后 nums[i] 变成两者的异或值，后两步把它「分配」回去
    nums[i] ^= nums[j]
    nums[j] ^= nums[i]
    nums[i] ^= nums[j]
    return nums`,
      idea: ["设原来的值为 a、b。第一步 `a ^= b`，此时 `a = a ^ b`。", "第二步 `b ^= a`，即 `b = b ^ (a ^ b) = a`，b 已经拿到了原来的 a。", "第三步 `a ^= b`，即 `a = (a ^ b) ^ a = b`，a 也拿到原来的 b。两个位置完成交换，且没有用临时变量。"],
      time: "O(1)",
      space: "O(1)",
      methodName: "异或交换"
    },

    /* ----------------------------------------------------------------- 18 */
    {
      id: "bx-xor-range",
      title: "区间异或值",
      difficulty: "中等",
      fn: "xor_range_value",
      params: [["l", "int"], ["r", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定两个非负整数 `l` 和 `r`（保证 `0 <= l <= r`），返回 `l ^ (l+1) ^ ... ^ r` 的值，也就是从 `l` 到 `r` 所有整数的异或值。",
      constraints: ["0 <= l <= r <= 10^9"],
      points: ["记 `f(n) = 1 ^ 2 ^ ... ^ n`，它按 `n % 4` 呈现 4 步一循环的规律；答案为 `f(r) ^ f(l-1)`。"],
      notes: ["0^1^2^3 = 0。", "只有一个数，答案就是它自己。", "1^2^3 = 0，再异或 4、5、6 依次得到 4、1、7，答案是 7。"],
      gen: function (r, i) {
        const mode = i % 3;
        if (mode === 0) {
          const l = r.int(0, 20);
          return [l, l + r.int(0, 20)];
        }
        if (mode === 1) {
          const l = r.int(0, 1000000);
          return [l, l + r.int(0, 1000)];
        }
        const l = r.int(0, 999000000);
        return [l, l + r.int(0, 1000000)];
      },
      edges: [
        [0, 3],
        [5, 5],
        [1, 6],
        [4, 7],
        [0, 0]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

int xor_upto_n(int n) {
    // 1..n 的异或按 n % 4 循环：n、1、n+1、0
    if (n < 0) return 0;
    int m = n % 4;
    if (m == 0) return n;
    if (m == 1) return 1;
    if (m == 2) return n + 1;
    return 0;
}

int xor_range_value(int l, int r) {
    // [l, r] 的异或 = [1, r] 的异或 ^ [1, l-1] 的异或，公共前缀抵消
    return xor_bits(xor_upto_n(r), xor_upto_n(l - 1));
}`,
      py: `def _xor_upto_n(n):
    # 1..n 的异或按 n % 4 循环：n、1、n+1、0
    if n < 0:
        return 0
    m = n % 4
    if m == 0:
        return n
    if m == 1:
        return 1
    if m == 2:
        return n + 1
    return 0


def xor_range_value(l, r):
    # [l, r] 的异或 = [1, r] 的异或 ^ [1, l-1] 的异或，公共前缀抵消
    return _xor_upto_n(r) ^ _xor_upto_n(l - 1)`,
      idea: ["直接一个一个异或太慢（`r` 可达 10^9），先观察 `f(n) = 1 ^ 2 ^ ... ^ n` 的规律。", "`n % 4 == 0` 时 `f(n) = n`；`n % 4 == 1` 时 `f(n) = 1`；`n % 4 == 2` 时 `f(n) = n+1`；`n % 4 == 3` 时 `f(n) = 0`。", "区间 `[l, r]` 的答案是 `f(r) ^ f(l-1)`：`[1, l-1]` 那段被异或两次抵消，只留下 `[l, r]`。"],
      time: "O(1)",
      space: "O(1)",
      methodName: "二进制找规律"
    },

    /* ----------------------------------------------------------------- 19 */
    {
      id: "bx-max-xor-pair",
      title: "任意两数最大异或值",
      difficulty: "中等",
      fn: "max_xor_pair",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个长度至少为 2 的非负整数数组 `nums`，请从**两个不同下标**的数中选出异或值最大的一对，返回这个最大的异或值。",
      constraints: ["2 <= nums.length <= 30", "0 <= nums[i] <= 10^9"],
      points: ["数组长度只有 30，枚举所有下标对就够用；规模更大时可以用二进制字典树把每个数的匹配降到 O(位数)。"],
      notes: ["5 ^ 25 = 28，是这组数里最大的异或值。", "两个 0 异或还是 0。", "1 ^ 2 = 3。"],
      gen: function (r, i) {
        const n = r.int(2, 26);
        if (i % 3 === 0) return [r.arr(n, 0, 15)];
        if (i % 3 === 1) return [r.arr(n, 0, 1000)];
        return [r.arr(n, 0, 1000000000)];
      },
      edges: [
        [[3, 10, 5, 25, 2, 8]],
        [[0, 0]],
        [[1, 2]],
        [[7, 7]],
        [[1, 2, 4, 8]]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

int max_xor_pair(vector<int>& nums) {
    // 枚举所有 i < j 的下标对，取异或值的最大值
    int best = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        for (int j = i + 1; j < (int)nums.size(); j++) {
            int v = xor_bits(nums[i], nums[j]);
            if (v > best) best = v;
        }
    }
    return best;
}`,
      py: `def max_xor_pair(nums):
    # 枚举所有 i < j 的下标对，取异或值的最大值
    best = 0
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            v = nums[i] ^ nums[j]
            if v > best:
                best = v
    return best`,
      idea: ["最直接的做法是把所有 `i < j` 的两数组合都试一遍。", "数组长度最多 30，一共约 435 对，O(n²) 完全没问题。", "如果想更快，可以把每个数看成二进制串，用字典树贪心地为每个数找异或值最大的搭档。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举下标对",
      challenge: "O(n log A)"
    },

    /* ----------------------------------------------------------------- 20 */
    {
      id: "bx-min-xor-pair",
      title: "任意两数最小异或值",
      difficulty: "中等",
      fn: "min_xor_pair",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个长度至少为 2 的非负整数数组 `nums`，请从**两个不同下标**的数中选出异或值最小的一对，返回这个最小的异或值。",
      constraints: ["2 <= nums.length <= 30", "0 <= nums[i] <= 10^9"],
      points: ["把数组排序后，最小异或值一定出现在某两个相邻元素之间。"],
      notes: ["排序后是 0、2、4、8，相邻异或最小的是 0^2=2。", "两个 5 异或得 0，这是最小值。", "1 ^ 3 = 2。"],
      gen: function (r, i) {
        const n = r.int(2, 26);
        if (i % 3 === 0) return [r.arr(n, 0, 15)];
        if (i % 3 === 1) return [r.arr(n, 0, 1000)];
        return [r.arr(n, 0, 1000000000)];
      },
      edges: [
        [[0, 2, 4, 8]],
        [[5, 5]],
        [[1, 3]],
        [[7, 2, 9]],
        [[1, 2, 4, 8]]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

int min_xor_pair(vector<int>& nums) {
    // 排序后，异或值最小的一对一定是相邻的两个元素
    sort(nums.begin(), nums.end());
    int best = xor_bits(nums[0], nums[1]);
    for (int i = 2; i < (int)nums.size(); i++) {
        int v = xor_bits(nums[i - 1], nums[i]);
        if (v < best) best = v;
    }
    return best;
}`,
      py: `def min_xor_pair(nums):
    # 排序后，异或值最小的一对一定是相邻的两个元素
    v = sorted(nums)
    best = v[0] ^ v[1]
    for i in range(2, len(v)):
        cur = v[i - 1] ^ v[i]
        if cur < best:
            best = cur
    return best`,
      idea: ["对数组排好序。如果两个数之间还夹着别的数，那么它们和中间那个数的异或值只会更小（高位更接近）。", "所以最小异或值一定出现在排序后的某对相邻元素中。", "排序后扫一遍相邻对的异或值取最小即可，复杂度 O(n log n)。"],
      time: "O(n log n)",
      space: "O(1)",
      methodName: "排序后比较相邻",
      challenge: "O(n log A)"
    },

    /* ----------------------------------------------------------------- 21 */
    {
      id: "bx-count-xor-pairs",
      title: "异或等于目标值的数对计数",
      difficulty: "中等",
      fn: "count_xor_pairs",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个非负整数数组 `nums` 和一个整数 `target`，统计有多少对下标 `(i, j)` 满足 `i < j` 且 `nums[i] ^ nums[j] == target`。",
      constraints: ["0 <= nums.length <= 30", "0 <= nums[i] <= 10^6", "0 <= target <= 10^6"],
      points: ["数组长度最多 30，直接枚举所有下标对即可。"],
      notes: ["只有 2 ^ 3 = 1 这一对，答案是 1。", "两个 1 异或得 0，正好是一对。", "三个 0 两两组合，一共 3 对。"],
      gen: function (r, i) {
        const n = r.int(0, 30);
        const nums = r.arr(n, 0, i % 3 === 0 ? 15 : (i % 3 === 1 ? 1000 : 1000000));
        let target;
        if (i % 4 === 0) target = r.int(0, 15);
        else if (i % 4 === 1 && n >= 2) {
          const a = r.int(0, n - 1);
          let b = r.int(0, n - 2);
          if (b >= a) b++;
          target = nums[a] ^ nums[b];
        } else target = r.int(0, i % 3 === 0 ? 15 : 1000);
        return [nums, target];
      },
      edges: [
        [[1, 2, 3], 1],
        [[1, 1], 0],
        [[0, 0, 0], 0],
        [[1, 2, 3, 4], 5],
        [[5], 5]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

long long count_xor_pairs(vector<int>& nums, int target) {
    // 枚举所有 i < j 的下标对，两数异或等于 target 就计数
    long long ans = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        for (int j = i + 1; j < (int)nums.size(); j++) {
            if (xor_bits(nums[i], nums[j]) == target) ans++;
        }
    }
    return ans;
}`,
      py: `def count_xor_pairs(nums, target):
    # 枚举所有 i < j 的下标对，两数异或等于 target 就计数
    ans = 0
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if (nums[i] ^ nums[j]) == target:
                ans += 1
    return ans`,
      idea: ["把每一对下标 `(i, j)`（`i < j`）都看一遍，判断两数的异或是否等于 `target`。", "长度最多 30，枚举所有下标对是 O(n²)，够用。", "若数组很大，可以扫一遍并用哈希表记录「前面出现过多少个 `x`」，每次查 `x ^ target` 的个数。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举下标对",
      challenge: "O(n)"
    },

    /* ----------------------------------------------------------------- 22 */
    {
      id: "bx-xor-bit-count",
      title: "异或结果中的1个数",
      difficulty: "简单",
      fn: "xor_bit_count",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "先把数组 `nums` 里所有元素异或起来，然后数一数结果的**二进制表示**里有多少个 `1`。空数组的异或和记为 `0`，没有 `1`，答案返回 `0`。",
      constraints: ["0 <= nums.length <= 40", "0 <= nums[i] <= 10^9"],
      notes: ["1^2^3 = 0，0 里没有 1，答案是 0。", "7 的二进制是 111，有 3 个 1。", "空数组异或和为 0，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        if (i % 3 === 0) return [r.arr(n, 0, 15)];
        if (i % 3 === 1) return [r.arr(n, 0, 1000)];
        return [r.arr(n, 0, 1000000000)];
      },
      edges: [
        [[1, 2, 3]],
        [[7]],
        [[]],
        [[5, 6]],
        [[15, 0]]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

int xor_bit_count(vector<int>& nums) {
    // 先求全体异或值，再逐位检查有多少个 1
    int x = 0;
    for (int v : nums) x = xor_bits(x, v);
    int cnt = 0;
    for (int b = 0; b < 31; b++) {
        if ((x >> b) % 2 != 0) cnt++;
    }
    return cnt;
}`,
      py: `def xor_bit_count(nums):
    # 先求全体异或值，再逐位检查有多少个 1
    x = 0
    for v in nums:
        x ^= v
    cnt = 0
    for b in range(31):
        if (x >> b) & 1:
            cnt += 1
    return cnt`,
      idea: ["分两步：先做全体异或，得到异或和 `x`。", "再依次检查 `x` 的第 0 到第 30 位，是 1 就让计数加一。", "也可以把 `x` 不断右移一位、每次看最低位，直到 `x` 变成 0。"],
      time: "O(31n)",
      space: "O(1)",
      methodName: "异或后数位"
    },

    /* ----------------------------------------------------------------- 23 */
    {
      id: "bx-hamming-distance",
      title: "两整数的汉明距离",
      difficulty: "简单",
      fn: "hamming_distance_bits",
      params: [["a", "int"], ["b", "int"]],
      ret: "int",
      cases: 32,
      intro: "两个整数的**汉明距离**定义为它们二进制表示中**不同位**的个数。给定两个非负整数 `a` 和 `b`，返回它们的汉明距离。",
      constraints: ["0 <= a, b <= 10^9"],
      points: ["`a ^ b` 中为 1 的位，正好就是 a 和 b 不同的位。"],
      notes: ["1 是 001，4 是 100，不同的位有 2 个。", "两个数相同，没有不同的位，距离是 0。", "7 是 111，0 是 000，正好 3 位不同。"],
      gen: function (r, i) {
        if (i % 3 === 0) return [r.int(0, 15), r.int(0, 15)];
        if (i % 3 === 1) return [r.int(0, 1000), r.int(0, 1000)];
        return [r.int(0, 1000000000), r.int(0, 1000000000)];
      },
      edges: [
        [1, 4],
        [0, 0],
        [7, 0],
        [255, 0],
        [1, 2]
      ],
      cpp: `int hamming_distance_bits(int a, int b) {
    // a ^ b 中为 1 的位就是两者不同的位，逐位比较并计数
    int cnt = 0;
    for (int bit = 0; bit < 31; bit++) {
        int x = (a >> bit) % 2;
        int y = (b >> bit) % 2;
        if (x != y) cnt++;
    }
    return cnt;
}`,
      py: `def hamming_distance_bits(a, b):
    # a ^ b 中为 1 的位就是两者不同的位，数一数这些 1
    x = a ^ b
    cnt = 0
    for bit in range(31):
        if (x >> bit) & 1:
            cnt += 1
    return cnt`,
      idea: ["异或的每一位表示两个数在这一位上是否不同：不同为 1，相同为 0。", "所以先算 `a ^ b`，再数它二进制里 1 的个数，就是汉明距离。"],
      time: "O(31)",
      space: "O(1)",
      methodName: "异或后数位"
    },

    /* ----------------------------------------------------------------- 24 */
    {
      id: "bx-xor-matrix-total",
      title: "矩阵元素异或和",
      difficulty: "简单",
      fn: "matrix_xor_total",
      params: [["mat", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个 `rows x cols` 的非负整数矩阵 `mat`，返回其中**所有元素**按位异或的结果。矩阵的遍历顺序不影响答案。",
      constraints: ["1 <= rows, cols <= 8", "0 <= mat[i][j] <= 10^6"],
      notes: ["1^2^3^0 = 0。", "只有一个元素时，答案就是它自己。", "1 和 1 抵消，2 和 2 抵消，答案是 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 8);
        const cols = r.int(1, 8);
        if (i % 3 === 0) return [r.matrix(rows, cols, 0, 15)];
        if (i % 3 === 1) return [r.matrix(rows, cols, 0, 1000)];
        return [r.matrix(rows, cols, 0, 1000000)];
      },
      edges: [
        [[[1, 2], [3, 0]]],
        [[[5]]],
        [[[1, 1], [2, 2]]],
        [[[7, 8], [9, 10]]],
        [[[0, 0], [0, 0]]]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

int matrix_xor_total(vector<vector<int>>& mat) {
    // 双重循环遍历每个元素，依次异或进累加器
    int x = 0;
    for (int i = 0; i < (int)mat.size(); i++) {
        for (int j = 0; j < (int)mat[i].size(); j++) {
            x = xor_bits(x, mat[i][j]);
        }
    }
    return x;
}`,
      py: `def matrix_xor_total(mat):
    # 双重循环遍历每个元素，依次异或进累加器
    x = 0
    for row in mat:
        for v in row:
            x ^= v
    return x`,
      idea: ["异或满足交换律和结合律，所以按什么顺序遍历矩阵都无所谓。", "把每个元素依次异或进一个变量，最后得到的值就是全部元素的异或和。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "遍历矩阵"
    },

    /* ----------------------------------------------------------------- 25 */
    {
      id: "bx-xor-matrix-rows",
      title: "矩阵每行异或值",
      difficulty: "简单",
      fn: "matrix_row_xor",
      params: [["mat", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个 `rows x cols` 的非负整数矩阵 `mat`，返回一个长度为 `rows` 的数组，其中第 `k` 个元素是第 `k` 行所有元素的**异或值**。",
      constraints: ["1 <= rows, cols <= 8", "0 <= mat[i][j] <= 10^6"],
      notes: ["第一行 1^2^3 = 0，第二行 4^5^6 = 7。", "只有一个元素时，答案就是它自己。", "两行都是成对的数，异或值都是 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 8);
        const cols = r.int(1, 8);
        if (i % 3 === 0) return [r.matrix(rows, cols, 0, 15)];
        if (i % 3 === 1) return [r.matrix(rows, cols, 0, 1000)];
        return [r.matrix(rows, cols, 0, 1000000)];
      },
      edges: [
        [[[1, 2, 3], [4, 5, 6]]],
        [[[7]]],
        [[[1, 1], [2, 2]]],
        [[[5, 0, 5], [9, 9]]],
        [[[1, 2], [4, 8]]]
      ],
      cpp: `int xor_bits(int a, int b) {
    // 站内 C++ 模拟器暂时不认二元的 ^ 运算符，这里用「取位 + 移位」算出同样的异或值
    int res = 0;
    for (int k = 0; k < 31; k++) {
        int x = (a >> k) % 2;
        int y = (b >> k) % 2;
        if (x != y) res += (1 << k);
    }
    return res;
}

vector<int> matrix_row_xor(vector<vector<int>>& mat) {
    // 逐行处理：一层循环扫行，里面对每行的元素依次异或
    vector<int> ans;
    for (int i = 0; i < (int)mat.size(); i++) {
        int cur = 0;
        for (int j = 0; j < (int)mat[i].size(); j++) cur = xor_bits(cur, mat[i][j]);
        ans.push_back(cur);
    }
    return ans;
}`,
      py: `def matrix_row_xor(mat):
    # 逐行处理：对每行的元素依次异或
    ans = []
    for row in mat:
        cur = 0
        for v in row:
            cur ^= v
        ans.append(cur)
    return ans`,
      idea: ["每一行单独求异或值，互不影响。", "外层循环扫行，内层循环把该行元素依次异或进 `cur`，再把 `cur` 追加到答案里。"],
      time: "O(rows * cols)",
      space: "O(rows)",
      methodName: "逐行异或"
    }
  ]
};
