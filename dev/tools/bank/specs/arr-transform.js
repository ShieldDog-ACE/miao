/* 喵站 · 题库 spec · 数组的变换（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件围绕「把数组按某种规则重新组织」：
 * 循环移位与周期、按标记 / 符号 / 余数重排、按索引重排、反转区间、替换与填充、
 * 由约束条件重建数组、首尾折叠。每题的任务形状互不相同。
 */
module.exports = {
  topic: "数组",
  problems: [
    /* ---------------- 1. 判断两个数组是否互为循环移位 ---------------- */
    {
      id: "atr-cyclic-shift-check",
      title: "判断两个数组是否互为循环移位",
      difficulty: "简单",
      fn: "is_cyclic_shift",
      params: [["nums", "int[]"], ["other", "int[]"]],
      ret: "bool",
      cases: 32,
      intro: "把数组循环左移若干位（移动 0 位也算）后得到的数组，称为它的**循环移位**。给定两个整数数组 `nums` 与 `other`，判断它们是否互为循环移位。长度不同时直接判定为否；两个空数组视为互为循环移位。",
      constraints: ["0 <= nums.length <= 40", "0 <= other.length <= 40", "-1000 <= nums[i], other[i] <= 1000"],
      notes: ["把 [1,2,3,4] 左移 2 位得到 [3,4,1,2]，所以互为循环移位。", "长度分别是 3 和 2，不可能互为循环移位。", "[1,2] 怎么循环都变不出 [2,2]，答案是 false。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const nums = r.arr(n, -9, 9);
        if (i % 3 === 0) {
          /* other 是 nums 的某个循环移位 */
          const s = n === 0 ? 0 : r.int(0, n - 1);
          const other = [];
          for (let k = 0; k < n; k++) other.push(nums[(s + k) % n]);
          return [nums, other];
        }
        if (i % 3 === 1) {
          /* 长度不同 */
          const m = r.int(0, 40);
          return [nums, r.arr(m, -9, 9)];
        }
        return [nums, r.arr(n, -9, 9)];
      },
      edges: [
        [[1, 2, 3, 4], [3, 4, 1, 2]],
        [[1, 2, 3], [1, 2]],
        [[1, 2], [2, 2]],
        [[], []],
        [[5, 5, 5], [5, 5, 5]]
      ],
      cpp: `bool is_cyclic_shift(vector<int>& nums, vector<int>& other) {
    int n = (int)nums.size();
    if (n != (int)other.size()) return false;
    if (n == 0) return true;
    // 枚举循环左移的位数 s，逐位核对是否与 other 相同
    for (int s = 0; s < n; s++) {
        bool ok = true;
        for (int k = 0; k < n; k++) {
            if (nums[(s + k) % n] != other[k]) { ok = false; break; }
        }
        if (ok) return true;
    }
    return false;
}`,
      py: `def is_cyclic_shift(nums, other):
    # 长度不同一定不是循环移位；长度相同就枚举所有移位起点
    n = len(nums)
    if n != len(other):
        return False
    if n == 0:
        return True
    for s in range(n):
        ok = True
        for k in range(n):
            if nums[(s + k) % n] != other[k]:
                ok = False
                break
        if ok:
            return True
    return False`,
      idea: ["互为循环移位时，一定存在一个起点 `s`，使 `nums` 从 `s` 开始绕着读一圈恰好等于 `other`。", "枚举 `s` 并逐位核对，任何一次全对上就返回 `true`。", "长度不同直接返回 `false`（空数组由循环自然处理成 `true`）。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举起点"
    },
    {
      /* ---------------- 2. 数组的最小循环周期 ---------------- */
      id: "atr-min-cycle-period",
      title: "数组的最小循环周期",
      difficulty: "中等",
      fn: "min_cycle_period",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "对**非空**数组来说，如果存在正整数 `p`（`p` 要能整除数组长度 `n`），使得数组恰好是前 `p` 个元素的不断重复，就称 `p` 是一个循环周期。返回最小的循环周期；如果只能取 `p = n`，就返回 `n`。",
      constraints: ["1 <= nums.length <= 40", "-1000 <= nums[i] <= 1000"],
      notes: ["前两位 1、2 不断重复，最小周期是 2。", "全是同一个数，最小周期是 1。", "1、2、3 找不到更短的重复单元，周期是 3。"],
      gen: function (r, i) {
        if (i % 3 === 0) {
          /* 造一个以 p 为周期的数组：n 是 p 的倍数 */
          const p = r.int(1, 10);
          const times = r.int(1, 40 / p);
          const base = r.arr(p, -9, 9);
          const v = [];
          for (let t = 0; t < times; t++) for (let k = 0; k < p; k++) v.push(base[k]);
          return [v];
        }
        if (i % 3 === 1) {
          const n = r.int(1, 40);
          return [r.arr(n, 0, 0)];
        }
        const n = r.int(1, 40);
        return [r.arr(n, -9, 9)];
      },
      edges: [
        [[1, 2, 1, 2]],
        [[1, 1, 1]],
        [[1, 2, 3]],
        [[5]],
        [[3, 4, 5, 3, 4, 5]]
      ],
      cpp: `int min_cycle_period(vector<int>& nums) {
    int n = (int)nums.size();
    // 周期必须整除 n，从小到大枚举并检查每个位置是否等于 i mod p 上的元素
    for (int p = 1; p <= n; p++) {
        if (n % p != 0) continue;
        bool ok = true;
        for (int i = 0; i < n; i++) {
            if (nums[i] != nums[i % p]) { ok = false; break; }
        }
        if (ok) return p;
    }
    return n;
}`,
      py: `def min_cycle_period(nums):
    # 周期必须整除长度 n，从小往大试第一个满足条件的 p
    n = len(nums)
    for p in range(1, n + 1):
        if n % p != 0:
            continue
        ok = True
        for i in range(n):
            if nums[i] != nums[i % p]:
                ok = False
                break
        if ok:
            return p
    return n`,
      idea: ["循环周期一定整除数组长度，所以只需试 `n` 的每个正因数 `p`。", "对候选 `p`，检查每个 `nums[i]` 是否等于 `nums[i % p]`；全部相等就说明整段是前 `p` 位的循环重复。", "从小到大试，第一个满足的就是最小周期。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "枚举因数"
    },
    {
      /* ---------------- 3. 把指定值循环转到首位 ---------------- */
      id: "atr-rotate-to-value",
      title: "把指定值循环转到数组首位",
      difficulty: "简单",
      fn: "rotate_to_value",
      params: [["nums", "int[]"], ["x", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个非空整数数组 `nums` 和一个值 `x`（保证 `x` 至少出现一次）。请对数组做一次**循环左移**，使得第一个等于 `x` 的元素恰好落在新数组的首位；返回旋转后的数组。",
      constraints: ["1 <= nums.length <= 60", "-1000 <= nums[i] <= 1000", "x 在 nums 中至少出现一次"],
      notes: ["第一个 1 在下标 1，从它开始绕一圈读得到 [1,4,1,5,3]。", "只有一个元素，无论怎么转都是它自己。", "3 在下标 2，左移 2 位得到 [3,1,2]。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const v = r.arr(n, -5, 5);
        /* x 从数组里取，保证至少出现一次 */
        const x = v[r.int(0, n - 1)];
        return [v, x];
      },
      edges: [
        [[3, 1, 4, 1, 5], 1],
        [[7], 7],
        [[1, 2, 3], 3],
        [[2, 2, 9], 2],
        [[4, 5, 6], 4]
      ],
      cpp: `vector<int> rotate_to_value(vector<int>& nums, int x) {
    int n = (int)nums.size();
    // 找到第一个 x 的下标 s，再从 s 开始绕一圈写进答案
    int s = 0;
    while (s < n && nums[s] != x) s++;
    vector<int> out;
    for (int k = 0; k < n; k++) out.push_back(nums[(s + k) % n]);
    return out;
}`,
      py: `def rotate_to_value(nums, x):
    # 第一个 x 的位置 s 就是新的起点
    s = nums.index(x)
    return nums[s:] + nums[:s]`,
      idea: ["先找到第一个等于 `x` 的位置 `s`。", "循环左移 `s` 位，等价于从 `s` 开始绕着原数组读一圈写进新数组。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "找起点后重排"
    },
    {
      /* ---------------- 4. 按标记位把数组稳定分成两段 ---------------- */
      id: "atr-partition-by-flags",
      title: "按标记位把数组稳定分成前后两段",
      difficulty: "中等",
      fn: "partition_by_flags",
      params: [["nums", "int[]"], ["flags", "bool[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个长度相同的布尔数组 `flags`。请把 `nums` 重排成两段：`flags` 为 `true` 的元素全部放在前面，为 `false` 的全部放在后面；同一段内部保持它们在原数组中的**相对顺序**（稳定）。返回重排后的数组。",
      constraints: ["0 <= nums.length <= 50", "flags.length == nums.length", "-1000 <= nums[i] <= 1000"],
      notes: ["标记为真的 10、30 保持顺序排前面，标记为假的 20 排后面。", "所有标记都是 false，顺序完全不变。", "两个空数组重排后还是空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const nums = r.arr(n, -20, 20);
        const flags = [];
        for (let k = 0; k < n; k++) flags.push(r.bool());
        return [nums, flags];
      },
      edges: [
        [[10, 20, 30], [true, false, true]],
        [[1, 2, 3], [false, false, false]],
        [[], []],
        [[7, 8, 9], [true, true, false]],
        [[1, 2, 3, 4], [false, true, false, true]]
      ],
      cpp: `vector<int> partition_by_flags(vector<int>& nums, vector<bool>& flags) {
    // 先把标记为真的按原顺序挑出来，再把标记为假的按原顺序补在后面
    vector<int> out;
    for (int i = 0; i < (int)nums.size(); i++) if (flags[i]) out.push_back(nums[i]);
    for (int i = 0; i < (int)nums.size(); i++) if (!flags[i]) out.push_back(nums[i]);
    return out;
}`,
      py: `def partition_by_flags(nums, flags):
    # 两趟扫描：先取标记为真的元素，再取标记为假的元素
    front = [nums[i] for i in range(len(nums)) if flags[i]]
    back = [nums[i] for i in range(len(nums)) if not flags[i]]
    return front + back`,
      idea: ["稳定划分的关键是「先按原顺序挑一类，再挑另一类」。", "第一趟收集所有标记为 `true` 的元素，第二趟收集标记为 `false` 的元素。", "两趟都按原下标递增，所以每一段内部的相对顺序保持不变。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "两趟稳定划分"
    },
    {
      /* ---------------- 5. 把数组前后两半交错合并 ---------------- */
      id: "atr-interleave-halves",
      title: "把数组前后两半交错合并",
      difficulty: "简单",
      fn: "interleave_halves",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个长度为**偶数**的整数数组 `nums`，把它从中间切成前后两半，然后交错合并：先放前半的第一个，再放后半的第一个，再放前半的第二个……返回合并后的数组。空数组返回空数组。",
      constraints: ["0 <= nums.length <= 64", "nums.length 是偶数", "-1000 <= nums[i] <= 1000"],
      notes: ["切成 [1,2] 和 [3,4]，交错得到 [1,3,2,4]。", "[1,2] 切成 [1] 和 [2]，交错得到 [1,2]。", "空数组没有元素，返回空数组。"],
      gen: function (r, i) {
        const half = r.int(0, 32);
        const n = half * 2;
        if (i % 2 === 0) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, -3, 3)];
      },
      edges: [
        [[1, 2, 3, 4]],
        [[1, 2]],
        [[]],
        [[5, 6, 7, 8, 9, 10]],
        [[1, 1, 2, 2]]
      ],
      cpp: `vector<int> interleave_halves(vector<int>& nums) {
    // 前半是下标 0..h-1，后半是 h..2h-1，交替取两个元素
    int n = (int)nums.size();
    int h = n / 2;
    vector<int> out;
    for (int i = 0; i < h; i++) {
        out.push_back(nums[i]);
        out.push_back(nums[i + h]);
    }
    return out;
}`,
      py: `def interleave_halves(nums):
    # 前后两半各取一个，交替拼起来
    h = len(nums) // 2
    out = []
    for i in range(h):
        out.append(nums[i])
        out.append(nums[i + h])
    return out`,
      idea: ["前半在前 `n/2` 个位置，后半在后 `n/2` 个位置。", "用一个循环同时按下标 `i` 和 `i + n/2` 取数，依次追加即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "按下标交错"
    },
    {
      /* ---------------- 6. 把数组中的指定值整体替换 ---------------- */
      id: "atr-replace-value",
      title: "把数组中的指定值整体替换",
      difficulty: "简单",
      fn: "replace_value",
      params: [["nums", "int[]"], ["old_value", "int"], ["new_value", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和两个整数 `old_value`、`new_value`，把数组里所有等于 `old_value` 的元素都换成 `new_value`，其余元素保持不变，返回替换后的数组。",
      constraints: ["0 <= nums.length <= 60", "-1000 <= nums[i], old_value, new_value <= 1000"],
      notes: ["两个 1 都换成 9，2 和 3 不动。", "所有元素都等于被替换值，于是全部变成 0。", "数组里没有 7，替换后原样返回。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const v = r.arr(n, -5, 5);
        const old_value = i % 2 === 0 ? r.int(-5, 5) : r.pick(v.length ? v : [0]);
        return [v, old_value, r.int(-5, 5)];
      },
      edges: [
        [[1, 2, 1, 3], 1, 9],
        [[5, 5], 5, 0],
        [[1, 2], 7, 8],
        [[0, 0, 0], 0, -1],
        [[], 3, 4]
      ],
      cpp: `vector<int> replace_value(vector<int>& nums, int old_value, int new_value) {
    // 逐位检查，命中的元素直接改成新值
    vector<int> out;
    for (int x : nums) {
        if (x == old_value) out.push_back(new_value);
        else out.push_back(x);
    }
    return out;
}`,
      py: `def replace_value(nums, old_value, new_value):
    # 逐个元素判断，等于旧值的换成新值
    out = []
    for x in nums:
        if x == old_value:
            out.append(new_value)
        else:
            out.append(x)
    return out`,
      idea: ["新建一个结果数组，逐个检查原数组元素。", "等于 `old_value` 就写入 `new_value`，否则原样写入。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逐位替换"
    },
    {
      /* ---------------- 7. 按奇偶把数组改写成 0 和 1 ---------------- */
      id: "atr-odd-even-to-bits",
      title: "按奇偶把数组改写成 0 和 1",
      difficulty: "简单",
      fn: "odd_even_bits",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，把它改写成一个只含 `0` 和 `1` 的数组：原元素是**奇数**写 `1`，是**偶数**写 `0`。负数的奇偶性按它的绝对值判断（例如 `-3` 是奇数）。",
      constraints: ["0 <= nums.length <= 60", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1、3 是奇数写 1，2、4 是偶数写 0。", "0、-2、4 都是偶数，全部写 0。", "-3 和 7 都是奇数，都写 1。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) return [r.arr(n, -9, 9)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[1, 2, 3, 4]],
        [[0, -2, 4]],
        [[-3, 7]],
        [[]],
        [[1000000000, -1000000000]]
      ],
      cpp: `vector<int> odd_even_bits(vector<int>& nums) {
    // C++ 里负数取模可能为负，所以用 x % 2 != 0 判断奇数
    vector<int> out;
    for (int x : nums) {
        if (x % 2 != 0) out.push_back(1);
        else out.push_back(0);
    }
    return out;
}`,
      py: `def odd_even_bits(nums):
    # Python 的 % 结果非负，x % 2 为 1 就是奇数
    out = []
    for x in nums:
        if x % 2 != 0:
            out.append(1)
        else:
            out.append(0)
    return out`,
      idea: ["逐个判断元素能否被 2 整除：不能整除写 `1`，能整除写 `0`。", "负数的奇偶性与它的绝对值一致，`x % 2 != 0` 在两种语言里都能正确判断。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逐位改写"
    },
    {
      /* ---------------- 8. 截断超过上限的元素后求和 ---------------- */
      id: "atr-clamp-and-sum",
      title: "截断超过上限的元素后求和",
      difficulty: "简单",
      fn: "clamp_and_sum",
      params: [["nums", "int[]"], ["limit", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个上限 `limit`。把每个大于 `limit` 的元素截断成 `limit`，小于等于 `limit` 的元素保持不变，然后求所有元素之和并返回。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9", "-10^9 <= limit <= 10^9"],
      notes: ["10 超过上限 7，被截断成 7，于是 5+7+3=15。", "-5、-1 都没超过上限 0，直接相加得 -6。", "没有元素超过 100，总和就是 1+2+3=6。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000), r.int(-300, 300)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000), r.int(-1000000000, 1000000000)];
        return [r.arr(n, 0, 100), r.int(0, 40)];
      },
      edges: [
        [[5, 10, 3], 7],
        [[-5, -1], 0],
        [[1, 2, 3], 100],
        [[1000000000, 1000000000], -1000000000],
        [[], 5]
      ],
      cpp: `long long clamp_and_sum(vector<int>& nums, int limit) {
    // 每个元素先和上限取较小值，再累加；用 long long 防止和溢出
    long long sum = 0;
    for (int x : nums) {
        long long v = x;
        if (v > (long long)limit) v = limit;
        sum += v;
    }
    return sum;
}`,
      py: `def clamp_and_sum(nums, limit):
    # 逐元素取 min(x, limit) 后累加
    total = 0
    for x in nums:
        total += x if x <= limit else limit
    return total`,
      idea: ["对每个元素取 `min(nums[i], limit)`，把超过上限的部分削掉。", "再把处理后的元素全部相加；和可能很负或很大，C++ 用 `long long`。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "逐元素截断"
    },
    {
      /* ---------------- 9. 用末尾元素把数组扩展到指定长度 ---------------- */
      id: "atr-extend-with-last",
      title: "用末尾元素把数组扩展到指定长度",
      difficulty: "简单",
      fn: "extend_with_last",
      params: [["nums", "int[]"], ["length", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个非空整数数组 `nums` 和一个目标长度 `length`（保证 `nums.length <= length`）。保持原数组不动，在末尾重复追加最后一个元素，直到数组长度达到 `length`，返回扩展后的数组。",
      constraints: ["1 <= nums.length <= 40", "nums.length <= length <= 60", "-1000 <= nums[i] <= 1000"],
      notes: ["末尾是 3，补两个 3 得到长度 5。", "目标长度就是原长度，数组不变。", "[1,2] 末尾是 2，补两个 2 得到长度 4。"],
      gen: function (r, i) {
        const n = r.int(1, 20);
        const v = r.arr(n, -9, 9);
        const length = r.int(n, 60);
        return [v, length];
      },
      edges: [
        [[1, 2, 3], 5],
        [[7], 1],
        [[1, 2], 2],
        [[4, 4, 9], 6],
        [[-1, -2], 4]
      ],
      cpp: `vector<int> extend_with_last(vector<int>& nums, int length) {
    // 先把原数组拷进结果，再反复追加最后一个元素
    vector<int> out = nums;
    int last = nums.back();
    while ((int)out.size() < length) out.push_back(last);
    return out;
}`,
      py: `def extend_with_last(nums, length):
    # 先拷贝原数组，再重复补末尾元素直到够长
    out = list(nums)
    last = nums[-1]
    while len(out) < length:
        out.append(last)
    return out`,
      idea: ["结果数组的前半段就是原数组。", "把最后一个元素记下来，循环追加直到长度达到 `length`。"],
      time: "O(length)",
      space: "O(length)",
      methodName: "末尾复制"
    },
    {
      /* ---------------- 10. 补零使数组长度成为 k 的倍数 ---------------- */
      id: "atr-pad-to-multiple",
      title: "补零使数组长度成为 k 的倍数",
      difficulty: "简单",
      fn: "pad_to_multiple",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个正整数 `k`。如果数组长度不是 `k` 的倍数，就在末尾补最少数量的 `0`，使长度变成 `k` 的倍数；已经是倍数则保持不变。返回补完后的数组。",
      constraints: ["0 <= nums.length <= 60", "1 <= k <= 20", "-1000 <= nums[i] <= 1000"],
      notes: ["长度 3 不是 2 的倍数，末尾补 1 个 0。", "长度 2 已经是 2 的倍数，不用补。", "空数组长度 0 是任何数的倍数，返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const k = r.int(1, 12);
        return [r.arr(n, -9, 9), k];
      },
      edges: [
        [[1, 2, 3], 2],
        [[1, 2], 2],
        [[], 3],
        [[7], 4],
        [[1, 2, 3, 4, 5], 5]
      ],
      cpp: `vector<int> pad_to_multiple(vector<int>& nums, int k) {
    // 需要补的个数 = (k - n % k) % k
    vector<int> out = nums;
    int need = (k - (int)nums.size() % k) % k;
    for (int i = 0; i < need; i++) out.push_back(0);
    return out;
}`,
      py: `def pad_to_multiple(nums, k):
    # 余数补到 0 所需的个数就是 (k - n % k) % k
    out = list(nums)
    need = (k - len(nums) % k) % k
    for _ in range(need):
        out.append(0)
    return out`,
      idea: ["数组长度对 `k` 取余得到 `r`：如果 `r == 0` 就不用补。", "否则要补 `k - r` 个 0，这个式子统一写成 `(k - r) % k`，对两种情形都成立。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "取余补零"
    },
    {
      /* ---------------- 11. 把数组重排成峰谷交替的波形 ---------------- */
      id: "atr-wiggle-reorder",
      title: "把数组重排成峰谷交替的波形",
      difficulty: "中等",
      fn: "wiggle_reorder",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "把整数数组 `nums` 重新排列，使结果满足 `b[0] <= b[1] >= b[2] <= b[3] …`（波峰与波谷交替）。为了答案唯一，请按指定构造方式输出：先对 `nums` **升序排序**，再从下标 1 开始，依次交换下标 `(1,2)`、`(3,4)`、`(5,6)`……中相邻的一对（超出末尾的组不处理），返回得到的数组。",
      constraints: ["0 <= nums.length <= 60", "-1000 <= nums[i] <= 1000"],
      notes: ["升序排序是 [1,2,3,4]，交换下标 1 与 2 后得到 [1,3,2,4]：1<=3>=2<=4。", "只有一个元素，不用处理。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) return [r.arr(n, -3, 3)];
        return [r.arr(n, 0, 9)];
      },
      edges: [
        [[1, 2, 3, 4]],
        [[5]],
        [[]],
        [[4, 1, 3, 2, 5, 0]],
        [[2, 2, 2, 2, 2]]
      ],
      cpp: `vector<int> wiggle_reorder(vector<int>& nums) {
    // 先升序排序，再依次交换 (1,2)、(3,4)… 这些相邻对
    vector<int> a = nums;
    sort(a.begin(), a.end());
    int n = (int)a.size();
    for (int i = 1; i + 1 < n; i += 2) {
        int t = a[i]; a[i] = a[i + 1]; a[i + 1] = t;
    }
    return a;
}`,
      py: `def wiggle_reorder(nums):
    # 升序排序后，把下标 1 与 2、3 与 4…… 相邻对交换
    a = sorted(nums)
    n = len(a)
    i = 1
    while i + 1 < n:
        a[i], a[i + 1] = a[i + 1], a[i]
        i += 2
    return a`,
      idea: ["排序后数组是非降的，相邻元素关系本来是 `<= <= <=`。", "把每对 `(1,2)`、`(3,4)`…… 互换后，`a[1]` 被抬成波峰、`a[2]` 被压下去，正好形成 `<= >= <= >=` 的波形。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "排序后相邻交换"
    },
    {
      /* ---------------- 12. 先排序再从两端交替取值 ---------------- */
      id: "atr-alternate-from-ends",
      title: "先排序再从两端交替取值重排",
      difficulty: "简单",
      fn: "alternate_from_ends",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`。先把元素升序排序，然后从两端交替取数：取当前最小、当前最大、次小、次大……直到取完，返回按这个顺序排成的数组。例如 `[1,2,3,4,5]` 会得到 `[1,5,2,4,3]`。",
      constraints: ["0 <= nums.length <= 60", "-1000 <= nums[i] <= 1000"],
      notes: ["排序后是 [1,2,3,4,5]，交替取两端得到 [1,5,2,4,3]。", "只有一个元素，直接返回。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 2 === 0) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, -5, 5)];
      },
      edges: [
        [[3, 1, 2, 4, 5]],
        [[1]],
        [[]],
        [[10, 20, 30, 40]],
        [[7, 7, 7]]
      ],
      cpp: `vector<int> alternate_from_ends(vector<int>& nums) {
    // 排序后用双指针从两端向中间交替取数
    vector<int> a = nums;
    sort(a.begin(), a.end());
    vector<int> out;
    int l = 0, r = (int)a.size() - 1;
    while (l <= r) {
        out.push_back(a[l]);
        l++;
        if (l <= r) {
            out.push_back(a[r]);
            r--;
        }
    }
    return out;
}`,
      py: `def alternate_from_ends(nums):
    # 排序后左右两个指针交替取值
    a = sorted(nums)
    out = []
    l, r = 0, len(a) - 1
    while l <= r:
        out.append(a[l])
        l += 1
        if l <= r:
            out.append(a[r])
            r -= 1
    return out`,
      idea: ["排序后最小值在最左、最大值在最右。", "用左右两个指针，轮流把左端、右端的元素放进答案，指针向中间靠拢直至相遇。"],
      time: "O(n log n)",
      space: "O(n)",
      methodName: "排序 + 双指针"
    },
    {
      /* ---------------- 13. 根据下标数组重排数组元素 ---------------- */
      id: "atr-reorder-by-index",
      title: "根据下标数组重排数组元素",
      difficulty: "简单",
      fn: "reorder_by_index",
      params: [["nums", "int[]"], ["order", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和一个下标数组 `order`（它是 `0..n-1` 的一个排列）。请生成一个新数组 `result`，满足 `result[i] = nums[order[i]]`，也就是按 `order` 指定的顺序重新读取 `nums`。",
      constraints: ["0 <= nums.length <= 40", "order.length == nums.length", "order 是 0..n-1 的排列", "-1000 <= nums[i] <= 1000"],
      notes: ["order 依次指向下标 2、0、1，所以得到 [30,10,20]。", "只有一个元素，下标只能是 0，结果不变。", "两个空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const nums = r.arr(n, -99, 99);
        const base = [];
        for (let k = 0; k < n; k++) base.push(k);
        return [nums, r.shuffle(base)];
      },
      edges: [
        [[10, 20, 30], [2, 0, 1]],
        [[5], [0]],
        [[], []],
        [[1, 2, 3, 4], [3, 2, 1, 0]],
        [[7, 8], [1, 0]]
      ],
      cpp: `vector<int> reorder_by_index(vector<int>& nums, vector<int>& order) {
    // result[i] 直接取 nums[order[i]]
    vector<int> out;
    for (int i = 0; i < (int)order.size(); i++) out.push_back(nums[order[i]]);
    return out;
}`,
      py: `def reorder_by_index(nums, order):
    # 按 order 给出的下标顺序依次读取 nums
    return [nums[i] for i in order]`,
      idea: ["新数组的第 `i` 位由 `nums` 的第 `order[i]` 位决定。", "按下标顺序扫一遍 `order`，逐个取值即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "按下标取值"
    },
    {
      /* ---------------- 14. 按正负号把数组稳定分成三段 ---------------- */
      id: "atr-group-by-sign",
      title: "按正负号把数组稳定分成三段",
      difficulty: "中等",
      fn: "group_by_sign",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，把它重排成三段：先是所有**负数**，然后是所有**零**，最后是所有**正数**。每一段内部保持元素在原数组中的相对顺序（稳定）。返回重排后的数组。",
      constraints: ["0 <= nums.length <= 60", "-1000 <= nums[i] <= 1000"],
      notes: ["负数 -1、-3 保持顺序在前，接着是两个 0，最后是正数 2。", "只有一个正数，返回它自己。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const v = [];
        for (let k = 0; k < n; k++) {
          const t = r.int(0, 9);
          if (t < 3) v.push(r.int(-9, -1));
          else if (t < 5) v.push(0);
          else v.push(r.int(1, 9));
        }
        return [v];
      },
      edges: [
        [[0, -1, 2, -3, 0]],
        [[5]],
        [[]],
        [[-2, -4, 0, 7]],
        [[1, -1, 2, -2]]
      ],
      cpp: `vector<int> group_by_sign(vector<int>& nums) {
    // 三趟扫描：先收负数，再收零，最后收正数，段内自然稳定
    vector<int> out;
    for (int x : nums) if (x < 0) out.push_back(x);
    for (int x : nums) if (x == 0) out.push_back(x);
    for (int x : nums) if (x > 0) out.push_back(x);
    return out;
}`,
      py: `def group_by_sign(nums):
    # 三趟按原顺序收集：负数、零、正数
    neg = [x for x in nums if x < 0]
    zero = [x for x in nums if x == 0]
    pos = [x for x in nums if x > 0]
    return neg + zero + pos`,
      idea: ["稳定分三段最简单的做法是「每一段单独按原顺序扫一遍」。", "第一趟收负数、第二趟收零、第三趟收正数，然后依次拼接。", "三趟都按原下标递增，所以段内相对顺序不变。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "三趟稳定划分"
    },
    {
      /* ---------------- 15. 按模 k 的余数稳定重排数组 ---------------- */
      id: "atr-sort-by-mod",
      title: "按模 k 的余数稳定重排数组",
      difficulty: "中等",
      fn: "sort_by_mod",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个正整数 `k`。把数组按元素对 `k` 取模的**非负余数**从小到大重排：余数小的在前，余数相同的元素保持原来的相对顺序（稳定）。负数的非负余数按 `((x % k) + k) % k` 计算，例如 `-7` 对 3 的非负余数是 2。",
      constraints: ["0 <= nums.length <= 60", "1 <= k <= 10", "-1000 <= nums[i] <= 1000"],
      notes: ["余数依次是 2、1、0、2，按余数分组后得到 [3,-2,5,-7]。", "k 为 1 时所有余数都是 0，顺序完全不变。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const k = r.int(1, 8);
        if (i % 2 === 0) return [r.arr(n, -1000, 1000), k];
        return [r.arr(n, -20, 20), k];
      },
      edges: [
        [[5, -2, 3, -7], 3],
        [[1, 2, 3], 1],
        [[], 4],
        [[9, 4, 7, 2], 5],
        [[-1, -2, -3], 2]
      ],
      cpp: `int nonneg_mod(int x, int k) {
    // C++ 的 % 可能给出负余数，加 k 修正成非负余数
    int r = x % k;
    if (r < 0) r += k;
    return r;
}

vector<int> sort_by_mod(vector<int>& nums, int k) {
    // 余数只有 0..k-1，按余数从小到大逐桶收集，桶内保持原顺序
    vector<int> out;
    for (int rem = 0; rem < k; rem++) {
        for (int x : nums) {
            if (nonneg_mod(x, k) == rem) out.push_back(x);
        }
    }
    return out;
}`,
      py: `def sort_by_mod(nums, k):
    # Python 的 % 已经给出非负余数，直接按余数从 0 到 k-1 分桶收集
    out = []
    for rem in range(k):
        for x in nums:
            if x % k == rem:
                out.append(x)
    return out`,
      idea: ["余数取值范围只有 `0..k-1`，可以直接按余数从小到大「分桶」。", "每遇到一个余数为 `rem` 的元素就追加到结果末尾；外层的 `rem` 递增保证余数有序。", "内层按原数组顺序扫描，所以同余元素保持稳定。"],
      time: "O(n * k)",
      space: "O(n)",
      methodName: "按余数分桶"
    },
    {
      /* ---------------- 16. 反转数组的指定区间 ---------------- */
      id: "atr-reverse-range",
      title: "反转数组的指定区间",
      difficulty: "简单",
      fn: "reverse_range",
      params: [["nums", "int[]"], ["left", "int"], ["right", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和两个下标 `left`、`right`（保证 `0 <= left <= right < nums.length`）。只把闭区间 `[left, right]` 内的元素顺序反转，区间外的元素保持不动，返回结果数组。",
      constraints: ["1 <= nums.length <= 60", "0 <= left <= right < nums.length", "-1000 <= nums[i] <= 1000"],
      notes: ["反转 [1,3] 后，3 和 1 换了位置，其余不动。", "区间只有一个位置，反转后不变。", "整个数组都被反转。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const left = r.int(0, n - 1);
        const right = r.int(left, n - 1);
        if (i % 2 === 0) return [r.arr(n, -1000, 1000), left, right];
        return [r.arr(n, -5, 5), left, right];
      },
      edges: [
        [[1, 2, 3, 4, 5], 1, 3],
        [[1], 0, 0],
        [[1, 2], 0, 1],
        [[9, 8, 7, 6], 1, 2],
        [[1, 2, 3, 4], 0, 0]
      ],
      cpp: `vector<int> reverse_range(vector<int>& nums, int left, int right) {
    // 双指针夹住区间两端，向内交换
    vector<int> a = nums;
    int i = left, j = right;
    while (i < j) {
        int t = a[i]; a[i] = a[j]; a[j] = t;
        i++;
        j--;
    }
    return a;
}`,
      py: `def reverse_range(nums, left, right):
    # 切片赋值：区间内部直接整体反转
    a = list(nums)
    a[left:right + 1] = a[left:right + 1][::-1]
    return a`,
      idea: ["只有区间内的元素参与反转，区间外原样保留。", "用两个指针分别指向 `left` 和 `right`，向中间靠拢并两两交换。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "双指针反转"
    },
    {
      /* ---------------- 17. 每 k 个元素为一组分别反转 ---------------- */
      id: "atr-reverse-groups",
      title: "每 k 个元素为一组分别反转",
      difficulty: "简单",
      fn: "reverse_groups",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个正整数 `k`。从数组开头起，每 `k` 个元素分成一组（最后一组可能不足 `k` 个），把**每一组内部**分别反转后拼回原顺序，返回新数组。",
      constraints: ["0 <= nums.length <= 60", "1 <= k <= 20", "-1000 <= nums[i] <= 1000"],
      notes: ["按每 2 个一组反转：[1,2]→[2,1]、[3,4]→[4,3]，剩下 [5] 单独一组。", "k 正好等于数组长度，整段反转。", "每 3 个一组：[1,2,3]→[3,2,1]，剩下 [4,5]→[5,4]。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const k = r.int(1, 10);
        if (i % 2 === 0) return [r.arr(n, -1000, 1000), k];
        return [r.arr(n, -5, 5), k];
      },
      edges: [
        [[1, 2, 3, 4, 5], 2],
        [[1, 2, 3, 4], 4],
        [[1, 2, 3, 4, 5], 3],
        [[], 2],
        [[7, 8], 1]
      ],
      cpp: `vector<int> reverse_groups(vector<int>& nums, int k) {
    // 从每组的左边界 l 开始，右边界是 min(l + k, n) - 1，反转这一段
    vector<int> a = nums;
    int n = (int)a.size();
    int l = 0;
    while (l < n) {
        int r = l + k - 1;
        if (r >= n) r = n - 1;
        int i = l, j = r;
        while (i < j) {
            int t = a[i]; a[i] = a[j]; a[j] = t;
            i++;
            j--;
        }
        l += k;
    }
    return a;
}`,
      py: `def reverse_groups(nums, k):
    # 每组左端点 l，右端点是 min(l + k, n) - 1
    a = list(nums)
    n = len(a)
    l = 0
    while l < n:
        r = min(l + k, n)
        a[l:r] = a[l:r][::-1]
        l += k
    return a`,
      idea: ["组与组之间的边界是 `0, k, 2k, …`，最后一组可能提前截断。", "对每一组 `[l, min(l+k, n))` 做一次区间反转，然后 `l += k` 处理下一组。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "分组反转"
    },
    {
      /* ---------------- 18. 依次反转多个互不重叠的区间 ---------------- */
      id: "atr-reverse-multiple-ranges",
      title: "依次反转多个互不重叠的区间",
      difficulty: "中等",
      fn: "reverse_ranges",
      params: [["nums", "int[]"], ["ranges", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和若干区间 `ranges`，每个 `ranges[j] = [l, r]` 表示闭区间 `[l, r]`（保证 `0 <= l <= r < nums.length`，且任意两个区间互不重叠）。请按给定顺序依次把每个区间内的元素反转，返回处理后的数组。",
      constraints: ["0 <= nums.length <= 40", "0 <= ranges.length <= 20", "0 <= l <= r < nums.length", "-1000 <= nums[i] <= 1000"],
      notes: ["先反转 [0,1] 得 [2,1,3,4,5]，再反转 [3,4] 得 [2,1,3,5,4]。", "没有给区间，数组保持不变。", "只反转 [1,2]，得到 [1,3,2]。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        const nums = r.arr(n, -99, 99);
        const ranges = [];
        let pos = 0;
        while (pos < n) {
          if (r.next() < 0.35) { pos += 1; continue; }
          const len = r.int(1, Math.min(5, n - pos));
          ranges.push([pos, pos + len - 1]);
          pos += len + (r.next() < 0.5 ? 1 : 0);
        }
        return [nums, ranges];
      },
      edges: [
        [[1, 2, 3, 4, 5], [[0, 1], [3, 4]]],
        [[1, 2, 3], []],
        [[1, 2, 3], [[1, 2]]],
        [[5], [[0, 0]]],
        [[], []]
      ],
      cpp: `vector<int> reverse_ranges(vector<int>& nums, vector<vector<int>>& ranges) {
    // 区间互不重叠，顺序处理即可：每个区间内部双指针交换
    vector<int> a = nums;
    for (int q = 0; q < (int)ranges.size(); q++) {
        int i = ranges[q][0], j = ranges[q][1];
        while (i < j) {
            int t = a[i]; a[i] = a[j]; a[j] = t;
            i++;
            j--;
        }
    }
    return a;
}`,
      py: `def reverse_ranges(nums, ranges):
    # 依次处理每个区间：把 [l, r] 切片反转后写回
    a = list(nums)
    for l, r in ranges:
        a[l:r + 1] = a[l:r + 1][::-1]
    return a`,
      idea: ["每个区间都是一个独立的「反转一段」操作。", "因为区间互不重叠，直接按给定顺序对每一段做双指针交换，互不影响。", "空区间列表时原数组原样返回。"],
      time: "O(n + ranges 长度)",
      space: "O(n)",
      methodName: "逐区间反转"
    },
    {
      /* ---------------- 19. 交换数组的前后两半 ---------------- */
      id: "atr-swap-halves",
      title: "交换数组的前后两半",
      difficulty: "简单",
      fn: "swap_halves",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个长度为**偶数**的整数数组 `nums`，把前一半和后一半整体交换位置：结果数组的前一半是原来的后一半，后一半是原来的前一半。空数组返回空数组。",
      constraints: ["0 <= nums.length <= 64", "nums.length 是偶数", "-1000 <= nums[i] <= 1000"],
      notes: ["切成 [1,2] 和 [3,4]，交换后是 [3,4,1,2]。", "交换 [1] 和 [2]，得到 [2,1]。", "空数组交换后仍为空。"],
      gen: function (r, i) {
        const half = r.int(0, 32);
        const n = half * 2;
        if (i % 2 === 0) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, -4, 4)];
      },
      edges: [
        [[1, 2, 3, 4]],
        [[1, 2]],
        [[]],
        [[5, 6, 7, 8, 9, 10]],
        [[0, 0, 1, 1]]
      ],
      cpp: `vector<int> swap_halves(vector<int>& nums) {
    // 先追加后半段，再追加前半段
    int n = (int)nums.size();
    int h = n / 2;
    vector<int> out;
    for (int i = h; i < n; i++) out.push_back(nums[i]);
    for (int i = 0; i < h; i++) out.push_back(nums[i]);
    return out;
}`,
      py: `def swap_halves(nums):
    # 后半段拼前半段
    h = len(nums) // 2
    return nums[h:] + nums[:h]`,
      idea: ["前后两半的分界点是 `n/2`。", "先输出后半段 `nums[n/2..]`，再输出前半段 `nums[..n/2]` 即可完成整体交换。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "两段拼接"
    },
    {
      /* ---------------- 20. 根据相邻和与首项重建数组 ---------------- */
      id: "atr-rebuild-from-adjacent-sums",
      title: "根据相邻和与首项重建数组",
      difficulty: "中等",
      fn: "rebuild_from_adjacent_sums",
      params: [["first", "int"], ["sums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "有一个整数数组 `a`，已知它的第一项 `a[0] = first`，并且对每个 `i >= 1` 都有 `a[i-1] + a[i] = sums[i-1]`（`sums` 的长度比 `a` 少 1）。请还原整个数组 `a` 并返回。保证还原出的元素都在 `int` 范围内。",
      constraints: ["-10^6 <= first <= 10^6", "0 <= sums.length <= 40", "-10^6 <= sums[i] <= 10^6"],
      notes: ["a[0]=1，a[1]=3-1=2，a[2]=5-2=3，得到 [1,2,3]。", "没有相邻和时，数组只有首项 [10]。", "a[1]=1-0=1，a[2]=(-1)-1=-2，得到 [0,1,-2]。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const a = r.arr(n, -1000, 1000);
        const sums = [];
        for (let k = 0; k + 1 < n; k++) sums.push(a[k] + a[k + 1]);
        return [a[0], sums];
      },
      edges: [
        [1, [3, 5]],
        [10, []],
        [0, [1, -1]],
        [-5, [-3]],
        [1000, []]
      ],
      cpp: `vector<int> rebuild_from_adjacent_sums(int first, vector<int>& sums) {
    // a[0] 已知，之后每一项都由「相邻和 - 前一项」推出来
    vector<int> a;
    a.push_back(first);
    for (int i = 0; i < (int)sums.size(); i++) {
        a.push_back(sums[i] - a[i]);
    }
    return a;
}`,
      py: `def rebuild_from_adjacent_sums(first, sums):
    # 从首项出发，用 sums[i] - a[i] 逐项往后推
    a = [first]
    for s in sums:
        a.append(s - a[-1])
    return a`,
      idea: ["已知 `a[0]`，而 `a[i-1] + a[i] = sums[i-1]` 可以直接解出 `a[i] = sums[i-1] - a[i-1]`。", "所以从前往后逐项递推即可，每一步只依赖前一项。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "正向递推"
    },
    {
      /* ---------------- 21. 由奇偶下标拆出的两段重建原数组 ---------------- */
      id: "atr-rebuild-from-parity-lists",
      title: "由奇偶下标拆出的两段重建原数组",
      difficulty: "中等",
      fn: "rebuild_from_parity_lists",
      params: [["evens", "int[]"], ["odds", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "把一个整数数组按下标拆成两段：偶数下标（0、2、4…）上的元素按顺序组成 `evens`，奇数下标（1、3、5…）上的元素按顺序组成 `odds`。现在只给你这两段，请还原出原数组。保证两段长度相等或 `evens` 比 `odds` 多一个元素。",
      constraints: ["0 <= evens.length <= 63", "evens.length 比 odds.length 大 0 或 1", "-1000 <= evens[i], odds[i] <= 1000"],
      notes: ["原数组是 [1,2,3,4]：偶数下标放 1、3，奇数下标放 2、4。", "原数组是 [1,2]：偶数下标放 1，奇数下标放 2。", "原数组是 [1,2,3,4,5]：偶数下标放 1、3、5，奇数下标放 2、4。"],
      gen: function (r, i) {
        const n = r.int(0, 62);
        const orig = r.arr(n, -1000, 1000);
        const evens = [];
        const odds = [];
        for (let k = 0; k < n; k++) {
          if (k % 2 === 0) evens.push(orig[k]);
          else odds.push(orig[k]);
        }
        return [evens, odds];
      },
      edges: [
        [[1, 3], [2, 4]],
        [[1], [2]],
        [[1, 3, 5], [2, 4]],
        [[7], []],
        [[], []]
      ],
      cpp: `vector<int> rebuild_from_parity_lists(vector<int>& evens, vector<int>& odds) {
    // 偶数下标先放 evens 的下一个元素，奇数下标再放 odds 的下一个元素
    vector<int> out;
    int n = (int)evens.size() + (int)odds.size();
    for (int i = 0; i < n; i++) {
        if (i % 2 == 0) out.push_back(evens[i / 2]);
        else out.push_back(odds[i / 2]);
    }
    return out;
}`,
      py: `def rebuild_from_parity_lists(evens, odds):
    # 偶数位置从 evens 取，奇数位置从 odds 取
    out = []
    n = len(evens) + len(odds)
    for i in range(n):
        if i % 2 == 0:
            out.append(evens[i // 2])
        else:
            out.append(odds[i // 2])
    return out`,
      idea: ["还原时按下标 `i` 从小到大填：`i` 是偶数就用 `evens[i/2]`，是奇数就用 `odds[i/2]`。", "总长度就是两段长度之和，一次循环即可拼完。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "按下标交错填回"
    },
    {
      /* ---------------- 22. 只保留每个值首次出现的元素 ---------------- */
      id: "atr-keep-first-occurrence",
      title: "只保留每个值首次出现的元素",
      difficulty: "简单",
      fn: "keep_first_occurrence",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，删除所有「重复出现」的元素，只保留每个值**第一次**出现的那一个，其余元素保持原来的相对顺序。返回去重后的数组。",
      constraints: ["0 <= nums.length <= 60", "-1000 <= nums[i] <= 1000"],
      notes: ["3 第一次出现在下标 0，后两次出现被删掉，得到 [3,1,2,4]。", "五次 5 只保留第一次，得到 [5]。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 2 === 0) return [r.arr(n, -5, 5)];
        return [r.arr(n, -1000, 1000)];
      },
      edges: [
        [[3, 1, 3, 2, 1, 4]],
        [[5, 5, 5]],
        [[]],
        [[1, 2, 3]],
        [[-2, 7, -2, 7]]
      ],
      cpp: `vector<int> keep_first_occurrence(vector<int>& nums) {
    // 对每个元素检查它左边是否已经出现过，没出现过才保留
    vector<int> out;
    for (int i = 0; i < (int)nums.size(); i++) {
        bool seen = false;
        for (int j = 0; j < i; j++) {
            if (nums[j] == nums[i]) { seen = true; break; }
        }
        if (!seen) out.push_back(nums[i]);
    }
    return out;
}`,
      py: `def keep_first_occurrence(nums):
    # 只有第一次出现的元素才写进结果
    out = []
    for i in range(len(nums)):
        if nums[i] not in out:
            out.append(nums[i])
    return out`,
      idea: ["一个元素该保留，当且仅当在它左边没有出现过相同的值。", "对每个位置 `i`，扫一遍它左边的元素检查是否已经出现过；没有就把 `nums[i]` 收进答案。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "检查左侧是否出现过"
    },
    {
      /* ---------------- 23. 把首尾对应元素相加折叠数组 ---------------- */
      id: "atr-fold-head-tail",
      title: "把首尾对应元素相加折叠数组",
      difficulty: "中等",
      fn: "fold_head_tail",
      params: [["nums", "int[]"]],
      ret: "long long[]",
      cases: 32,
      intro: "把数组 `nums` 从两端向中间「折叠」：最左与最右的元素相加、次左与次右的元素相加……每一对的和按从外向内的顺序组成结果。如果元素个数是奇数，最中间那个元素没有配对，原样放到结果末尾。返回折叠后的数组。",
      constraints: ["0 <= nums.length <= 40", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1+4=5、2+3=5，得到 [5,5]。", "两端 1+3=4，中间 2 单独留下，得到 [4,2]。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        if (i % 2 === 0) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, -99, 99)];
      },
      edges: [
        [[1, 2, 3, 4]],
        [[1, 2, 3]],
        [[]],
        [[1, 2]],
        [[1000000000, 1000000000, 1000000000]]
      ],
      cpp: `vector<long long> fold_head_tail(vector<int>& nums) {
    // 前 n/2 对从两端向中间配对相加，奇数长度时中间元素单独保留
    int n = (int)nums.size();
    vector<long long> out;
    for (int i = 0; i < n / 2; i++) {
        out.push_back((long long)nums[i] + nums[n - 1 - i]);
    }
    if (n % 2 == 1) out.push_back(nums[n / 2]);
    return out;
}`,
      py: `def fold_head_tail(nums):
    # 按 (0, n-1)、(1, n-2)… 配对相加；奇数长度时中间元素单独留下
    n = len(nums)
    out = []
    for i in range(n // 2):
        out.append(nums[i] + nums[n - 1 - i])
    if n % 2 == 1:
        out.append(nums[n // 2])
    return out`,
      idea: ["第 `i` 对是 `nums[i]` 与 `nums[n-1-i]`，一共 `n/2` 对。", "如果 `n` 是奇数，正中间的元素 `nums[n/2]` 没有配对，最后单独追加。", "和可能超过 `int`，C++ 用 `long long` 保存结果。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "两端配对"
    },
    {
      /* ---------------- 24. 用前一个有效值填充数组空缺 ---------------- */
      id: "atr-fill-gaps",
      title: "用前一个有效值填充数组空缺",
      difficulty: "中等",
      fn: "fill_gaps",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，其中的 `0` 表示「空缺」（数组里原本没有合法的 0 值）。请把每个空缺替换成它**左边最近的非零值**；如果空缺左边没有任何非零值，就保持 `0`。返回填好的数组。",
      constraints: ["0 <= nums.length <= 60", "-1000 <= nums[i] <= 1000", "非空缺元素都不为 0"],
      notes: ["第一个 0 左边没有有效值，保持 0；后面的 0 被 5、3 依次填上。", "两个 0 左边都没有有效值，保持 [0,0]。", "0 被左边的 1 填上。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const v = [];
        for (let k = 0; k < n; k++) {
          if (r.next() < 0.5) v.push(0);
          else v.push(r.int(1, 1000) * (r.bool() ? 1 : -1));
        }
        return [v];
      },
      edges: [
        [[0, 5, 0, 0, 3, 0]],
        [[0, 0]],
        [[1, 0]],
        [[0, -2, 0, 4]],
        [[]]
      ],
      cpp: `vector<int> fill_gaps(vector<int>& nums) {
    // 用一个变量记住左边最近的非零值，遇到 0 就写入它
    vector<int> out;
    int last = 0;
    for (int x : nums) {
        if (x != 0) {
            last = x;
            out.push_back(x);
        } else {
            out.push_back(last);
        }
    }
    return out;
}`,
      py: `def fill_gaps(nums):
    # 从左往右扫，last 记录最近的非零值
    out = []
    last = 0
    for x in nums:
        if x != 0:
            last = x
        out.append(last)
    return out`,
      idea: ["从左往右扫，维护「左边最近出现过的非零值」`last`，初始为 0。", "遇到非零值就更新 `last` 并原样写入；遇到 0 就写入 `last`（左边没有有效值时它正好是 0）。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "一次遍历填充"
    },
    {
      /* ---------------- 25. 把每个元素替换为它与最大值之差 ---------------- */
      id: "atr-to-max-gap",
      title: "把每个元素替换为它与最大值之差",
      difficulty: "简单",
      fn: "to_max_gap",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，先把它的最大值记为 `m`，然后把每个元素 `nums[i]` 替换成 `m - nums[i]`，返回替换后的新数组。最大值所在的位置会变成 `0`。空数组返回空数组。",
      constraints: ["0 <= nums.length <= 40", "-10^9 <= nums[i] <= 10^9"],
      notes: ["最大值是 8：8-2=6、8-8=0、8-5=3，得到 [6,0,3]。", "只有一个元素，它与自己的差是 0。", "空数组返回空数组。"],
      gen: function (r, i) {
        const n = r.int(0, 40);
        if (i % 4 === 0) return [r.arr(n, -1000000000, 1000000000)];
        if (i % 4 === 1) return [r.arr(n, -1000, 1000)];
        return [r.arr(n, -99, 99)];
      },
      edges: [
        [[2, 8, 5]],
        [[7]],
        [[]],
        [[-5, -1, -9]],
        [[1000000000, -1000000000]]
      ],
      cpp: `vector<int> to_max_gap(vector<int>& nums) {
    // 先找最大值，再统一替换成 max - nums[i]
    int maxv = 0;
    if (!nums.empty()) maxv = nums[0];
    for (int x : nums) if (x > maxv) maxv = x;
    vector<int> out;
    for (int x : nums) out.push_back(maxv - x);
    return out;
}`,
      py: `def to_max_gap(nums):
    # 没有元素时直接返回空数组，否则先求最大值再逐个做差
    if not nums:
        return []
    maxv = max(nums)
    return [maxv - x for x in nums]`,
      idea: ["第一趟遍历求出数组最大值 `m`。", "第二趟把每个元素写成 `m - nums[i]`；最大值处结果自然是 0，且结果都非负。", "差的最大量级是 `2 * 10^9`，仍在 `int` 范围内。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "两次遍历"
    }
  ]
};
