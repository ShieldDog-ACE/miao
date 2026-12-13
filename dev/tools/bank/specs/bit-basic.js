/* 喵站 · 题库 spec · 位运算基础（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。本题型围绕二进制位的基础操作：
 * 数 1 / 0 的个数、2 与 4 的幂判断、二进制串与整数互转、二进制串相加、
 * 最低位 / 最高位定位、交换与反转位、交替位判断、按位异或等。
 *
 * 注意：站内 C++ 模拟器只吃 `>>`、`<<`、`~` 这类位运算，二元的 `&` / `|` / `^`
 * 会解析失败，所以 C++ 参考解统一用「移位 + 取余 + 加减」实现同样的位语义；
 * Python 参考解按位运算符表达同一套思路。两份解口径一致，返回值逐条相同。
 */
module.exports = {
  topic: "位运算",
  problems: [
    {
      id: "bb-count-ones",
      title: "二进制中 1 的个数",
      difficulty: "简单",
      fn: "count_ones",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非负整数 `n`，返回它的二进制表示中 **1 的个数**。约定 `n = 0` 时返回 `0`。",
      constraints: ["0 <= n <= 1000000000"],
      notes: ["5 的二进制是 `101`，有两个 1。", "7 的二进制是 `111`，有三个 1。", "0 的二进制是 `0`，没有 1。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.int(0, 15)];
        if (mode === 1) return [r.int(0, 1023)];
        if (mode === 2) return [Math.pow(2, r.int(0, 29))];
        return [r.int(0, 1000000000)];
      },
      edges: [
        [5],
        [7],
        [0],
        [1023],
        [1000000000],
        [1],
        [1024]
      ],
      cpp: `int count_ones(int n) {
    // 每次取出最低位（对 2 取余），再除以 2 右移，逐位统计 1
    int cnt = 0;
    while (n > 0) {
        if (n % 2 == 1) cnt++;
        n = n / 2;
    }
    return cnt;
}`,
      py: `def count_ones(n):
    # 每次取最低位再右移一位，逐位统计 1
    cnt = 0
    while n > 0:
        cnt += n & 1
        n >>= 1
    return cnt`,
      idea: ["一个数的二进制最低位就是它对 2 取余的结果。", "每轮判断最低位是否为 1，然后把数除以 2（右移一位），直到数变成 0；判断为 1 的次数就是答案。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "逐位扫描"
    },
    {
      id: "bb-zero-bits",
      title: "二进制中 0 的个数",
      difficulty: "简单",
      fn: "zero_bits",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个正整数 `n`，返回它二进制表示中 **0 的个数**（不计前导零）。",
      constraints: ["1 <= n <= 1000000000"],
      notes: ["2 的二进制是 `10`，有一个 0。", "9 的二进制是 `1001`，有两个 0。", "1 的二进制是 `1`，没有 0。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.int(1, 15)];
        if (mode === 1) return [r.int(1, 1023)];
        if (mode === 2) return [Math.pow(2, r.int(0, 29))];
        return [r.int(1, 1000000000)];
      },
      edges: [
        [2],
        [9],
        [1],
        [10],
        [8],
        [1000000000]
      ],
      cpp: `int zero_bits(int n) {
    // 从最低位往高位看，最低位是 0 就计数，然后右移一位
    int cnt = 0;
    while (n > 0) {
        if (n % 2 == 0) cnt++;
        n = n / 2;
    }
    return cnt;
}`,
      py: `def zero_bits(n):
    # 从最低位往高位看，最低位是 0 就计数，然后右移一位
    cnt = 0
    while n > 0:
        if (n & 1) == 0:
            cnt += 1
        n >>= 1
    return cnt`,
      idea: ["和数 1 的个数完全对称：数出二进制里 0 出现的次数即可。", "注意只看有效位，所以循环在 `n` 变成 0 时结束，前导零不会被算进去。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "逐位扫描"
    },
    {
      id: "bb-ones-in-array",
      title: "数组元素二进制 1 的总数",
      difficulty: "简单",
      fn: "ones_in_array",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非负整数数组 `nums`，返回**所有元素的二进制表示中 1 的总个数**。空数组返回 `0`。",
      constraints: ["0 <= nums.length <= 60", "0 <= nums[i] <= 1048575"],
      notes: ["7、8、15 的二进制分别是 111、1000、1111，一共 3 + 1 + 4 = 8 个 1。", "空数组没有元素，答案是 0。", "0 的二进制里没有 1。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.arr(r.int(0, 60), 0, 15)];
        if (mode === 1) return [r.arr(r.int(0, 60), 0, 1023)];
        if (mode === 2) return [r.arr(r.int(0, 24), 0, 1048575)];
        return [r.arr(r.int(0, 60), 0, 1)];
      },
      edges: [
        [[7, 8, 15]],
        [[]],
        [[0]],
        [[1, 2, 4, 8]],
        [[1023]],
        [[1048575, 0]]
      ],
      cpp: `int bits_of(int x) {
    // 数出单个整数二进制里的 1 个数
    int c = 0;
    while (x > 0) {
        if (x % 2 == 1) c++;
        x = x / 2;
    }
    return c;
}

int ones_in_array(vector<int>& nums) {
    // 把每个元素的 1 个数累加起来
    int total = 0;
    for (int k = 0; k < (int)nums.size(); k++) {
        total += bits_of(nums[k]);
    }
    return total;
}`,
      py: `def bits_of(x):
    # 数出单个整数二进制里的 1 个数
    c = 0
    while x > 0:
        c += x & 1
        x >>= 1
    return c


def ones_in_array(nums):
    # 把每个元素的 1 个数累加起来
    total = 0
    for x in nums:
        total += bits_of(x)
    return total`,
      idea: ["把「数一个数的 1」包装成一个函数，再对数组逐元素调用并累加。", "每个元素最多 20 位，所以整体是元素个数乘以位数，规模很小。"],
      time: "O(n log V)",
      space: "O(1)",
      methodName: "逐元素逐位"
    },
    {
      id: "bb-ones-upto-n",
      title: "0 到 n 的二进制 1 总数",
      difficulty: "中等",
      fn: "ones_upto_n",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非负整数 `n`，把 `0` 到 `n`（含两端）每个整数的二进制表示中 1 的个数都算出来，返回它们的**总和**。",
      constraints: ["0 <= n <= 300"],
      notes: ["0 到 5 的 1 个数分别是 0、1、1、2、1、2，总和是 7。", "只有 0 一个数时，它没有 1，答案是 0。", "1 的二进制是 1，所以总和是 1。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.int(0, 20)];
        if (mode === 1) return [r.int(0, 300)];
        if (mode === 2) return [Math.pow(2, r.int(0, 8))];
        return [r.int(0, 100)];
      },
      edges: [
        [5],
        [0],
        [1],
        [3],
        [10],
        [300],
        [255]
      ],
      cpp: `int ones_upto_n(int n) {
    // 对 0..n 每个数逐位统计 1，再把结果累加
    int total = 0;
    for (int x = 0; x <= n; x++) {
        int v = x;
        while (v > 0) {
            total += v % 2;
            v = v / 2;
        }
    }
    return total;
}`,
      py: `def ones_upto_n(n):
    # 对 0..n 每个数逐位统计 1，再把结果累加
    total = 0
    for x in range(n + 1):
        v = x
        while v > 0:
            total += v & 1
            v >>= 1
    return total`,
      idea: ["最直接的做法：枚举 `0` 到 `n`，对每个数单独数一遍 1 的个数。", "`n` 最多 300，每个数最多 9 位，整体运算量不到 3000 次，完全够用。也可以按数位做公式统计，但没必要。"],
      time: "O(n log n)",
      space: "O(1)",
      methodName: "逐个统计"
    },
    {
      id: "bb-parity-of-ones",
      title: "二进制 1 的个数奇偶",
      difficulty: "简单",
      fn: "parity_of_ones",
      params: [["n", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个非负整数 `n`，如果它二进制表示中 1 的个数是**奇数**则返回 `true`，否则返回 `false`。`0` 也算偶数个 1。",
      constraints: ["0 <= n <= 1000000000"],
      notes: ["1 的二进制是 `1`，有 1 个 1，是奇数，返回 true。", "3 的二进制是 `11`，有 2 个 1，是偶数，返回 false。", "7 的二进制是 `111`，有 3 个 1，是奇数，返回 true。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.int(0, 15)];
        if (mode === 1) return [r.int(0, 1023)];
        if (mode === 2) return [Math.pow(2, r.int(0, 29))];
        return [r.int(0, 1000000000)];
      },
      edges: [
        [1],
        [3],
        [7],
        [0],
        [1023],
        [1024],
        [1000000000]
      ],
      cpp: `bool parity_of_ones(int n) {
    // 先数出 1 的个数，再判断这个计数能不能被 2 整除
    int cnt = 0;
    while (n > 0) {
        if (n % 2 == 1) cnt++;
        n = n / 2;
    }
    return cnt % 2 == 1;
}`,
      py: `def parity_of_ones(n):
    # 先数出 1 的个数，再看它是奇数还是偶数
    cnt = 0
    while n > 0:
        cnt += n & 1
        n >>= 1
    return cnt % 2 == 1`,
      idea: ["先逐位数出一共有多少个 1。", "最后只看这个计数的奇偶性：除以 2 余 1 就是奇数。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "计数取奇偶"
    },
    {
      id: "bb-lowest-one-index",
      title: "最低位 1 的下标",
      difficulty: "简单",
      fn: "lowest_one_index",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个正整数 `n`，返回它二进制表示中**最低位（最靠右）的 1** 的下标。位下标从最低位（个位）开始从 `0` 计。",
      constraints: ["1 <= n <= 1000000000"],
      notes: ["1 的二进制是 `1`，最低位的 1 在下标 0。", "2 的二进制是 `10`，最低位的 1 在下标 1。", "8 的二进制是 `1000`，最低位的 1 在下标 3。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.int(1, 15)];
        if (mode === 1) return [r.arr(1, 1, 1000000000)[0]];
        if (mode === 2) return [Math.pow(2, r.int(0, 29))];
        return [r.int(1, 1023)];
      },
      edges: [
        [1],
        [2],
        [8],
        [12],
        [7],
        [1000000000]
      ],
      cpp: `int lowest_one_index(int n) {
    // 只要最低位是 0 就右移一位，移了多少次，最低位的 1 就在哪个下标
    int idx = 0;
    while (n % 2 == 0) {
        n = n / 2;
        idx++;
    }
    return idx;
}`,
      py: `def lowest_one_index(n):
    # 只要最低位是 0 就右移一位，移的次数就是最低位 1 的下标
    idx = 0
    while n % 2 == 0:
        n >>= 1
        idx += 1
    return idx`,
      idea: ["最低位如果是 0，说明这个 1 还在更靠左的位置，把数右移一位再看。", "右移的次数，正好是最低位 1 与最右边的距离，也就是它的下标。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "移位定位"
    },
    {
      id: "bb-lowest-one-value",
      title: "最低位 1 的值",
      difficulty: "简单",
      fn: "lowest_one_value",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个正整数 `n`，返回它**最低位（最靠右）的 1** 所代表的十进制数值，也就是最大的 2 的幂因子。",
      constraints: ["1 <= n <= 1000000000"],
      notes: ["1 的最低位 1 是 1。", "2 的最低位 1 是 2。", "12 的二进制是 `1100`，最低位的 1 表示 4。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.int(1, 15)];
        if (mode === 1) return [r.int(1, 1000000000)];
        if (mode === 2) return [Math.pow(2, r.int(0, 29))];
        return [r.int(1, 1023)];
      },
      edges: [
        [1],
        [2],
        [12],
        [7],
        [1024],
        [1000000000]
      ],
      cpp: `int lowest_one_value(int n) {
    // 一边右移一边把 2 的幂翻倍，移到位时 v 就是最低位 1 的数值
    int v = 1;
    while (n % 2 == 0) {
        n = n / 2;
        v = v * 2;
    }
    return v;
}`,
      py: `def lowest_one_value(n):
    # 一边右移一边把 2 的幂翻倍，末位为 1 时 v 就是最低位 1 的数值
    v = 1
    while n % 2 == 0:
        n >>= 1
        v *= 2
    return v`,
      idea: ["从 1 开始，每次把数右移一位就把当前幂乘 2。", "第一个使最低位变成 1 的时刻，手里的 2 的幂就是答案。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "移位翻倍"
    },
    {
      id: "bb-highest-one-index",
      title: "最高位 1 的下标",
      difficulty: "简单",
      fn: "highest_one_index",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个正整数 `n`，返回它二进制表示中**最高位（最靠左）的 1** 的下标。位下标从最低位开始从 `0` 计。",
      constraints: ["1 <= n <= 1000000000"],
      notes: ["1 的二进制是 `1`，最高位的 1 在下标 0。", "2 的二进制是 `10`，最高位的 1 在下标 1。", "7 的二进制是 `111`，最高位的 1 在下标 2。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.int(1, 15)];
        if (mode === 1) return [r.int(1, 1000000000)];
        if (mode === 2) return [Math.pow(2, r.int(0, 29))];
        return [r.int(1, 1023)];
      },
      edges: [
        [1],
        [2],
        [7],
        [8],
        [1024],
        [1000000000]
      ],
      cpp: `int highest_one_index(int n) {
    // 不断除以 2，直到只剩最高位那一个 1（n 变成 1），除的次数就是下标
    int idx = 0;
    while (n > 1) {
        n = n / 2;
        idx++;
    }
    return idx;
}`,
      py: `def highest_one_index(n):
    # 不断右移直到只剩最高位那一个 1，移的次数就是下标
    idx = 0
    while n > 1:
        n >>= 1
        idx += 1
    return idx`,
      idea: ["最高位的 1 决定这个数有多少位：位数减一就是它的下标。", "不断右移直到数变成 1，右移次数就是二进制位数减一。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "右移到 1"
    },
    {
      id: "bb-strip-lowest-one",
      title: "去掉最低位的 1",
      difficulty: "简单",
      fn: "strip_lowest_one",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个正整数 `n`，把它二进制表示中**最低位（最靠右）的 1 变成 0**，其余位不变，返回得到的新整数。",
      constraints: ["1 <= n <= 1000000000"],
      notes: ["12 的二进制是 `1100`，去掉最低位的 1 变成 `1000`，即 8。", "1 只有最低位一个 1，去掉后变成 0。", "7 的二进制是 `111`，去掉最低位的 1 变成 `110`，即 6。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.int(1, 15)];
        if (mode === 1) return [r.int(1, 1000000000)];
        if (mode === 2) return [Math.pow(2, r.int(0, 29))];
        return [r.int(1, 1023)];
      },
      edges: [
        [12],
        [1],
        [7],
        [8],
        [10],
        [1000000000]
      ],
      cpp: `int strip_lowest_one(int n) {
    // 先求出最低位 1 的值 v，再用 n - v 把它清掉
    int v = 1;
    int t = n;
    while (t % 2 == 0) {
        t = t / 2;
        v = v * 2;
    }
    return n - v;
}`,
      py: `def strip_lowest_one(n):
    # 先求出最低位 1 的值 v，再把它从 n 里减掉
    v = 1
    t = n
    while t % 2 == 0:
        t //= 2
        v *= 2
    return n - v`,
      idea: ["先把最低位的 1 的值求出来（它一定是 2 的幂）。", "把原数减去这个 2 的幂，最低位的 1 就变成了 0，更高位不受影响。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "减去最低位"
    },
    {
      id: "bb-bit-length",
      title: "二进制位数",
      difficulty: "简单",
      fn: "bit_length",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个正整数 `n`，返回它的二进制表示共有多少位（不计前导零）。",
      constraints: ["1 <= n <= 1000000000"],
      notes: ["5 的二进制是 `101`，一共 3 位。", "1 的二进制是 `1`，一共 1 位。", "8 的二进制是 `1000`，一共 4 位。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.int(1, 15)];
        if (mode === 1) return [r.int(1, 1023)];
        if (mode === 2) return [Math.pow(2, r.int(0, 29))];
        return [r.int(1, 1000000000)];
      },
      edges: [
        [5],
        [1],
        [8],
        [1000000000],
        [1024],
        [1023]
      ],
      cpp: `int bit_length(int n) {
    // 每除一次 2 就少一位，除到 0 为止，除的次数就是位数
    int len = 0;
    while (n > 0) {
        len++;
        n = n / 2;
    }
    return len;
}`,
      py: `def bit_length(n):
    # 每右移一次就少一位，移到 0 为止，右移次数就是位数
    length = 0
    while n > 0:
        length += 1
        n >>= 1
    return length`,
      idea: ["二进制位数就是「这个数能被 2 除多少次直到变成 0」。", "每次除以 2 去掉最低位，去掉了多少位就数多少次。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "反复折半"
    },
    {
      id: "bb-is-power-two",
      title: "判断 2 的幂",
      difficulty: "简单",
      fn: "is_power_two",
      params: [["n", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个非负整数 `n`，判断它是否是 2 的幂。约定 `1 = 2^0` 也算作 2 的幂，`0` 不是。",
      constraints: ["0 <= n <= 1000000000"],
      notes: ["1 是 2 的 0 次幂，返回 true。", "16 是 2 的 4 次幂，返回 true。", "3 不是 2 的幂，返回 false。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [Math.pow(2, r.int(0, 29))];
        if (mode === 1) return [r.int(0, 30)];
        if (mode === 2) return [Math.pow(2, r.int(1, 28)) + r.int(1, 5)];
        return [r.int(0, 1000000000)];
      },
      edges: [
        [1],
        [16],
        [3],
        [0],
        [1000000000],
        [1024]
      ],
      cpp: `bool is_power_two(int n) {
    // 2 的幂不断除以 2 最终一定变成 1；0 和负数直接排除
    if (n <= 0) return false;
    while (n % 2 == 0) {
        n = n / 2;
    }
    return n == 1;
}`,
      py: `def is_power_two(n):
    # 2 的幂不断右移最终一定变成 1；0 直接排除
    if n <= 0:
        return False
    while n % 2 == 0:
        n >>= 1
    return n == 1`,
      idea: ["2 的幂的二进制里只有一个 1，其余全是 0。", "不断除以 2，如果能一路整除到 1，说明只有一个 1；否则中途会出现奇数大于 1。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "反复折半"
    },
    {
      id: "bb-is-power-four",
      title: "判断 4 的幂",
      difficulty: "简单",
      fn: "is_power_four",
      params: [["n", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个非负整数 `n`，判断它是否是 4 的幂。约定 `1 = 4^0` 也算作 4 的幂，`0` 不是。",
      constraints: ["0 <= n <= 1000000000"],
      notes: ["1 是 4 的 0 次幂，返回 true。", "16 是 4 的 2 次幂，返回 true。", "8 不是 4 的幂，返回 false。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [Math.pow(4, r.int(0, 14))];
        if (mode === 1) return [r.int(0, 40)];
        if (mode === 2) return [Math.pow(4, r.int(1, 12)) + r.int(1, 3)];
        return [r.int(0, 1000000000)];
      },
      edges: [
        [1],
        [16],
        [8],
        [4],
        [0],
        [1000000000]
      ],
      cpp: `bool is_power_four(int n) {
    // 4 的幂不断除以 4 最终会变成 1；0 和负数直接排除
    if (n <= 0) return false;
    while (n % 4 == 0) {
        n = n / 4;
    }
    return n == 1;
}`,
      py: `def is_power_four(n):
    # 4 的幂不断整除 4 最终会变成 1；0 直接排除
    if n <= 0:
        return False
    while n % 4 == 0:
        n //= 4
    return n == 1`,
      idea: ["4 的幂一定是 2 的幂，但 2 的幂不一定是 4 的幂（比如 2、8、32）。", "直接反复除以 4，能整除到 1 的才是 4 的幂；中途出现不能被 4 整除且大于 1 的数就说明不是。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "反复除以 4"
    },
    {
      id: "bb-next-power-two",
      title: "不小于 n 的最小 2 的幂",
      difficulty: "简单",
      fn: "next_power_two",
      params: [["n", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个正整数 `n`，返回**大于或等于** `n` 的最小的 2 的幂。`n` 本身是 2 的幂时答案就是它自己。",
      constraints: ["1 <= n <= 1000000000"],
      notes: ["1 本身是 2 的幂，答案是 1。", "3 不小于它的最小 2 的幂是 4。", "16 本身是 2 的幂，答案是 16。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.int(1, 16)];
        if (mode === 1) return [Math.pow(2, r.int(0, 29))];
        if (mode === 2) return [r.int(1, 1000000000)];
        return [Math.pow(2, r.int(0, 29)) + r.int(0, 100)];
      },
      edges: [
        [1],
        [3],
        [16],
        [1000000000],
        [5],
        [1024]
      ],
      cpp: `long long next_power_two(int n) {
    // 从 1 开始不断翻倍，第一次不小于 n 时就是答案
    long long p = 1;
    while (p < n) {
        p = p * 2;
    }
    return p;
}`,
      py: `def next_power_two(n):
    # 从 1 开始不断翻倍，第一次不小于 n 时就是答案
    p = 1
    while p < n:
        p *= 2
    return p`,
      idea: ["2 的幂依次是 1、2、4、8、16……，从 1 开始不断乘 2。", "第一个大于或等于 `n` 的 2 的幂就是答案；最大到 2^30，用 64 位整数接更稳妥。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "不断翻倍"
    },
    {
      id: "bb-bin-to-int",
      title: "二进制字符串转整数",
      difficulty: "简单",
      fn: "bin_to_int",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含字符 `0` 和 `1` 的字符串 `s`，它表示一个不含前导零的二进制数（`\"0\"` 除外），返回这个二进制数对应的十进制整数。",
      constraints: ["1 <= s.length <= 30", "s 只包含 '0' 和 '1'", "s 不含前导零，除非 s 就是 \"0\""],
      notes: ["`101` 对应 1×4 + 0×2 + 1 = 5。", "`1111` 对应 15。", "`0` 对应 0。"],
      gen: function (r, i) {
        const build = function (len) {
          let out = "";
          for (let k = 0; k < len; k++) {
            if (k === 0 && len > 1) out += "1";
            else out += (r.bool() ? "1" : "0");
          }
          return out;
        };
        const mode = i % 4;
        if (mode === 0) return [build(r.int(1, 6))];
        if (mode === 1) return [build(r.int(1, 30))];
        if (mode === 2) return [build(r.int(1, 15))];
        return [build(r.int(10, 30))];
      },
      edges: [
        ["0"],
        ["101"],
        ["1111"],
        ["1"],
        ["1000000000"],
        ["1010"]
      ],
      cpp: `int bin_to_int(string s) {
    // 从左到右读每一位：当前值乘 2 再加上这一位（'0' / '1' 的字符差得到 0 / 1）
    int v = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        v = v * 2 + ((int)s[i] - 48);
    }
    return v;
}`,
      py: `def bin_to_int(s):
    # 从左到右读每一位：当前值乘 2，再按这一位是不是 '1' 加 0 或 1
    v = 0
    for c in s:
        v = v * 2
        if c == "1":
            v += 1
    return v`,
      idea: ["二进制每一位的权重是 2 的幂，从高位往低位读就是「乘 2 再累加」。", "字符 `'1'` 的 ASCII 比 `'0'` 大 1，所以 `s[i] - '0'` 直接得到这一位的 0 / 1。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "高位优先累加"
    },
    {
      id: "bb-int-to-bin8",
      title: "整数转 8 位二进制串",
      difficulty: "简单",
      fn: "int_to_bin8",
      params: [["n", "int"]],
      ret: "string",
      cases: 32,
      intro: "给定一个 `0` 到 `255` 之间的整数 `n`，返回它**固定 8 位**的二进制表示字符串，不足 8 位时在高位补 `0`。",
      constraints: ["0 <= n <= 255"],
      notes: ["5 的二进制是 `101`，补足 8 位后是 `00000101`。", "0 的二进制是 `0`，补足 8 位后是 `00000000`。", "255 的 8 位二进制是 `11111111`。"],
      gen: function (r, i) {
        // 这里用例空间只有 0..255，模式用 r 抽，避免 i 卡住时反复走同一个小空间
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(0, 255)];
        if (mode === 1) return [Math.pow(2, r.int(0, 7))];
        if (mode === 2) return [r.int(0, 15)];
        return [r.int(0, 15) * 16 + r.int(0, 15)];
      },
      edges: [
        [5],
        [0],
        [255],
        [1],
        [128],
        [170]
      ],
      cpp: `string int_to_bin8(int n) {
    // 固定循环 8 次：每次取最低位拼到最前面，再右移一位
    string s = "";
    for (int i = 0; i < 8; i++) {
        char c = (char)(48 + n % 2);
        s = c + s;
        n = n / 2;
    }
    return s;
}`,
      py: `def int_to_bin8(n):
    # 固定循环 8 次：每次取最低位拼到最前面，再右移一位
    s = ""
    for _ in range(8):
        s = str(n % 2) + s
        n //= 2
    return s`,
      idea: ["每次取 `n % 2` 得到当前最低位，拼到已生成字符串的最前面，然后 `n = n / 2`。", "循环固定 8 次而不是等到 `n` 变成 0，这样不足 8 位时高位自然补的是 0。"],
      time: "O(1)",
      space: "O(1)",
      methodName: "定长循环"
    },
    {
      id: "bb-bin-add",
      title: "二进制字符串相加",
      difficulty: "中等",
      fn: "bin_add",
      params: [["a", "string"], ["b", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定两个只含 `0` 和 `1` 的字符串 `a`、`b`，它们表示不含前导零的二进制数（`\"0\"` 除外），返回二者之和的二进制表示字符串（同样不含前导零）。",
      constraints: ["1 <= a.length, b.length <= 30", "a、b 只包含 '0' 和 '1'", "结果不含前导零（结果为 0 时返回 \"0\"）"],
      notes: ["`1 + 1 = 10`，逢二进一。", "`101 + 11 = 1000`。", "`0 + 0 = 0`。"],
      gen: function (r, i) {
        const build = function (len) {
          let out = "";
          for (let k = 0; k < len; k++) {
            if (k === 0 && len > 1) out += "1";
            else out += (r.bool() ? "1" : "0");
          }
          return out;
        };
        const mode = i % 4;
        if (mode === 0) return [build(r.int(1, 4)), build(r.int(1, 4))];
        if (mode === 1) return [build(r.int(1, 15)), build(r.int(1, 15))];
        if (mode === 2) return [build(r.int(1, 30)), build(r.int(1, 30))];
        return [build(r.int(8, 30)), build(r.int(1, 8))];
      },
      edges: [
        ["1", "1"],
        ["101", "11"],
        ["0", "0"],
        ["1111", "1"],
        ["1010", "101"]
      ],
      cpp: `string bin_add(string a, string b) {
    // 从两个串的末尾开始按位相加，carry 记录进位，结果从低位往高位拼
    int i = (int)a.size() - 1;
    int j = (int)b.size() - 1;
    int carry = 0;
    string out = "";
    while (i >= 0 || j >= 0 || carry > 0) {
        int sum = carry;
        if (i >= 0) { sum += (int)a[i] - 48; i--; }
        if (j >= 0) { sum += (int)b[j] - 48; j--; }
        char c = (char)(48 + sum % 2);
        out = c + out;
        carry = sum / 2;
    }
    // 全是 0 的情况会拼出 "0"，这里不用额外处理前导零
    return out;
}`,
      py: `def bin_add(a, b):
    # 从两个串的末尾开始按位相加，carry 记录进位，结果拼到最前面
    i = len(a) - 1
    j = len(b) - 1
    carry = 0
    out = ""
    while i >= 0 or j >= 0 or carry > 0:
        total = carry
        if i >= 0:
            if a[i] == "1":
                total += 1
            i -= 1
        if j >= 0:
            if b[j] == "1":
                total += 1
            j -= 1
        out = str(total % 2) + out
        carry = total // 2
    return out`,
      idea: ["模拟竖式加法：两个串都从最低位（末尾）开始对齐相加。", "每一位的和可能是 0、1、2，`总和 % 2` 是这一位的结果，`总和 / 2` 是进给高位的进位；循环到没有位且没有进位为止。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "模拟竖式"
    },
    {
      id: "bb-bin-palindrome",
      title: "二进制表示是否回文",
      difficulty: "中等",
      fn: "bin_palindrome",
      params: [["n", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个正整数 `n`，判断它的二进制表示（不含前导零）**是否回文**：从左往右读和从右往左读完全一样。",
      constraints: ["1 <= n <= 1000000000"],
      notes: ["5 的二进制是 `101`，正反读一样，返回 true。", "4 的二进制是 `100`，反过来是 `001`，不是回文，返回 false。", "3 的二进制是 `11`，是回文，返回 true。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.int(1, 1000000000)];
        if (mode === 1) return [r.int(1, 1023)];
        // 构造二进制回文：先造一半，再镜像
        const L = r.int(2, 12);
        let half = "1";
        for (let k = 1; k < L; k++) half += (r.bool() ? "1" : "0");
        let p = half;
        if (r.bool()) {
          for (let k = L - 1; k >= 0; k--) p += half[k];
        } else {
          for (let k = L - 2; k >= 0; k--) p += half[k];
        }
        return [parseInt(p, 2)];
      },
      edges: [
        [5],
        [4],
        [3],
        [9],
        [10],
        [1]
      ],
      cpp: `bool bin_palindrome(int n) {
    // 先把 n 转成二进制字符串（低位往高位拼，再反转或直接头插）
    string s = "";
    while (n > 0) {
        char c = (char)(48 + n % 2);
        s = c + s;
        n = n / 2;
    }
    // 双指针从两端向中间比较
    int i = 0;
    int j = (int)s.size() - 1;
    while (i < j) {
        if (s[i] != s[j]) return false;
        i++;
        j--;
    }
    return true;
}`,
      py: `def bin_palindrome(n):
    # 先把 n 转成二进制字符串（低位往高位拼到前面）
    s = ""
    while n > 0:
        if n % 2 == 1:
            s = "1" + s
        else:
            s = "0" + s
        n //= 2
    # 双指针从两端向中间比较
    i = 0
    j = len(s) - 1
    while i < j:
        if s[i] != s[j]:
            return False
        i += 1
        j -= 1
    return True`,
      idea: ["先得到 `n` 的二进制字符串。", "用双指针分别从两端向中间走，一旦发现两个字符不同就不是回文；全部通过就是回文。"],
      time: "O(log n)",
      space: "O(log n)",
      methodName: "转字符串双指针"
    },
    {
      id: "bb-longest-ones-run",
      title: "二进制串中最长连续 1",
      difficulty: "简单",
      fn: "longest_ones_run",
      params: [["s", "string"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含 `0` 和 `1` 的字符串 `s`，返回其中**最长的连续 `1` 段**的长度。没有 `1` 时返回 `0`。",
      constraints: ["1 <= s.length <= 100", "s 只包含 '0' 和 '1'"],
      notes: ["`10111` 末尾有三个连续的 1，长度 3。", "`0` 里没有 1，答案是 0。", "`1111` 全是 1，长度 4。"],
      gen: function (r, i) {
        const mode = i % 4;
        const n = r.int(1, 100);
        let s = "";
        if (mode === 0) {
          for (let k = 0; k < n; k++) s += (r.bool() ? "1" : "0");
        } else if (mode === 1) {
          for (let k = 0; k < n; k++) s += "1";
        } else if (mode === 2) {
          let cur = r.bool() ? "1" : "0";
          for (let k = 0; k < n; k++) {
            s += cur;
            cur = (cur === "1") ? "0" : "1";
          }
        } else {
          while (s.length < n) {
            const ch = r.bool() ? "1" : "0";
            const len = Math.min(n - s.length, r.int(1, 12));
            for (let k = 0; k < len; k++) s += ch;
          }
        }
        return [s];
      },
      edges: [
        ["10111"],
        ["0"],
        ["1111"],
        ["1010101"],
        ["1100111"],
        ["1"]
      ],
      cpp: `int longest_ones_run(string s) {
    // cur 记录当前连续 1 的长度，best 记录历史最大
    int best = 0;
    int cur = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        if (s[i] == '1') {
            cur++;
            if (cur > best) best = cur;
        } else {
            cur = 0;
        }
    }
    return best;
}`,
      py: `def longest_ones_run(s):
    # cur 记录当前连续 1 的长度，best 记录历史最大
    best = 0
    cur = 0
    for c in s:
        if c == "1":
            cur += 1
            if cur > best:
                best = cur
        else:
            cur = 0
    return best`,
      idea: ["顺序扫描字符串，遇到 `1` 就让当前长度加一。", "遇到 `0` 就把当前长度清零；每一步都尝试用当前长度刷新历史最大值。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      id: "bb-swap-bits",
      title: "交换整数中的两个位",
      difficulty: "中等",
      fn: "swap_bits",
      params: [["n", "int"], ["i", "int"], ["j", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非负整数 `n` 和两个不同的位下标 `i`、`j`（`0 <= i < j <= 9`），把 `n` 的第 `i` 位和第 `j` 位**互换**，其余位不变，返回新整数。若两位本来就相同则原样返回。",
      constraints: ["0 <= n <= 1023", "0 <= i < j <= 9"],
      notes: ["5 的二进制是 `101`，第 0 位是 1、第 1 位是 0，交换后是 `110`，即 6。", "1 的二进制是 `1`，交换第 0、1 位后是 `10`，即 2。", "10 的二进制是 `1010`，交换第 0、1 位后是 `1001`，即 9。"],
      gen: function (r, i) {
        const mode = i % 4;
        let n;
        if (mode === 0) n = r.int(0, 15);
        else if (mode === 1) n = r.int(0, 1023);
        else if (mode === 2) n = Math.pow(2, r.int(0, 9));
        else n = r.int(0, 63);
        const lo = r.int(0, 8);
        const hi = r.int(lo + 1, 9);
        return [n, lo, hi];
      },
      edges: [
        [5, 0, 1],
        [1, 0, 1],
        [10, 0, 1],
        [0, 3, 7],
        [7, 1, 2],
        [255, 0, 7]
      ],
      cpp: `int swap_bits(int n, int i, int j) {
    // 分别取出第 i 位和第 j 位的值
    int bi = (n >> i) % 2;
    int bj = (n >> j) % 2;
    // 两位不同才需要调整：原来 0 的位加上 2^i，原来 1 的位减去 2^j
    if (bi != bj) {
        n = n + (bj - bi) * (1 << i) + (bi - bj) * (1 << j);
    }
    return n;
}`,
      py: `def swap_bits(n, i, j):
    # 分别取出第 i 位和第 j 位的值
    bi = (n >> i) & 1
    bj = (n >> j) & 1
    # 两位不同才需要调整：一个位加 2^i，另一个位减 2^j
    if bi != bj:
        n += (bj - bi) * (1 << i) + (bi - bj) * (1 << j)
    return n`,
      idea: ["先取出第 `i` 位和第 `j` 位的值。", "如果两位相同，交换没有影响；如果不同，就把「原来是 0 的那一位」加上 `2^i` 或 `2^j`，把「原来是 1 的那一位」减掉，实现互换。"],
      time: "O(1)",
      space: "O(1)",
      methodName: "取出再回填"
    },
    {
      id: "bb-swap-adjacent-bits",
      title: "交换相邻的奇偶位",
      difficulty: "中等",
      fn: "swap_adjacent_bits",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非负整数 `n`，把它的二进制表示按位两两分组（第 0 位与第 1 位、第 2 位与第 3 位……），在每一组内部交换这两位，返回得到的新整数。",
      constraints: ["0 <= n <= 1000000000"],
      notes: ["0 怎么交换都还是 0。", "1 的二进制是 `1`，交换后 1 跑到第 1 位，结果是 `10`，即 2。", "2 的二进制是 `10`，交换后 1 跑到第 0 位，结果是 1。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.int(0, 15)];
        if (mode === 1) return [r.int(0, 1023)];
        if (mode === 2) return [Math.pow(2, r.int(0, 29))];
        return [r.int(0, 1000000000)];
      },
      edges: [
        [0],
        [1],
        [2],
        [3],
        [5],
        [1000000000]
      ],
      cpp: `int swap_adjacent_bits(int n) {
    // 逐组看第 (2i) 位和第 (2i+1) 位，把它们的值交换后累加到结果里
    int res = 0;
    for (int i = 0; i < 15; i++) {
        int b0 = (n >> (2 * i)) % 2;
        int b1 = (n >> (2 * i + 1)) % 2;
        res += b1 * (1 << (2 * i)) + b0 * (1 << (2 * i + 1));
    }
    return res;
}`,
      py: `def swap_adjacent_bits(n):
    # 逐组看第 (2i) 位和第 (2i+1) 位，交换后累加到结果里
    res = 0
    for i in range(15):
        b0 = (n >> (2 * i)) & 1
        b1 = (n >> (2 * i + 1)) & 1
        res += b1 * (1 << (2 * i)) + b0 * (1 << (2 * i + 1))
    return res`,
      idea: ["把结果从 0 开始一位一位搭起来。", "对每一组相邻位 `(2i, 2i+1)`，取出两个位的值，低位的值放到高位、高位的值放到低位，累加到答案里。`n` 最多 30 位，循环 15 组即可。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "逐组取位重组"
    },
    {
      id: "bb-common-one-bits",
      title: "两整数共同为 1 的位数",
      difficulty: "简单",
      fn: "common_one_bits",
      params: [["a", "int"], ["b", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定两个非负整数 `a`、`b`，统计有多少个二进制位在 `a` 和 `b` 中**同时为 1**。",
      constraints: ["0 <= a, b <= 1000000000"],
      notes: ["6 的二进制是 `110`，3 是 `011`，只有第 1 位同时为 1，答案是 1。", "5 和 5 相同，二进制 `101` 的两位都为 1，答案是 2。", "0 和任何数都没有同时为 1 的位，答案是 0。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.int(0, 15), r.int(0, 15)];
        if (mode === 1) return [r.int(0, 1023), r.int(0, 1023)];
        if (mode === 2) { const v = Math.pow(2, r.int(0, 29)); return [v, v]; }
        return [r.int(0, 1000000000), r.int(0, 1000000000)];
      },
      edges: [
        [6, 3],
        [5, 5],
        [0, 7],
        [15, 15],
        [12, 10],
        [1000000000, 1000000000]
      ],
      cpp: `int common_one_bits(int a, int b) {
    // 同时从最低位往高位看，两个数这一位都为 1 就计数
    int cnt = 0;
    while (a > 0 && b > 0) {
        if (a % 2 == 1 && b % 2 == 1) cnt++;
        a = a / 2;
        b = b / 2;
    }
    return cnt;
}`,
      py: `def common_one_bits(a, b):
    # 同时从最低位往高位看，两个数这一位都为 1 就计数
    cnt = 0
    while a > 0 and b > 0:
        if (a & 1) == 1 and (b & 1) == 1:
            cnt += 1
        a >>= 1
        b >>= 1
    return cnt`,
      idea: ["把两个数按位对齐，同时从最低位往高位逐位检查。", "某一位在两个数里都是 1 就计数加一；任意一个数已经变成 0 后，更高位不可能再同时为 1，循环可以结束。"],
      time: "O(log max(a, b))",
      space: "O(1)",
      methodName: "同步逐位"
    },
    {
      id: "bb-hamming-ints",
      title: "两个整数的二进制汉明距离",
      difficulty: "简单",
      fn: "hamming_ints",
      params: [["a", "int"], ["b", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定两个非负整数 `a`、`b`，返回它们的**二进制汉明距离**：有多少个二进制位在 `a` 和 `b` 中不同。",
      constraints: ["0 <= a, b <= 1000000000"],
      notes: ["1 是 `01`，2 是 `10`，两位都不同，答案是 2。", "5 和 5 相同，没有不同的位，答案是 0。", "0 是 `000`，7 是 `111`，三位都不同，答案是 3。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.int(0, 15), r.int(0, 15)];
        if (mode === 1) { const v = r.int(0, 1023); return [v, v]; }
        if (mode === 2) return [r.int(0, 1023), r.int(0, 1023)];
        return [r.int(0, 1000000000), r.int(0, 1000000000)];
      },
      edges: [
        [1, 2],
        [5, 5],
        [0, 7],
        [8, 1],
        [1023, 0],
        [1000000000, 0]
      ],
      cpp: `int hamming_ints(int a, int b) {
    // 两个数一起右移，逐位比较最低位是否不同
    int cnt = 0;
    while (a > 0 || b > 0) {
        if (a % 2 != b % 2) cnt++;
        a = a / 2;
        b = b / 2;
    }
    return cnt;
}`,
      py: `def hamming_ints(a, b):
    # 两个数一起右移，逐位比较最低位是否不同
    cnt = 0
    while a > 0 or b > 0:
        if (a & 1) != (b & 1):
            cnt += 1
        a >>= 1
        b >>= 1
    return cnt`,
      idea: ["把两个数看作二进制串，逐位比较。", "每轮同时检查最低位、然后两者都右移一位；只要还有一个数没变成 0 就继续，最低位不同的次数就是汉明距离。"],
      time: "O(log max(a, b))",
      space: "O(1)",
      methodName: "同步逐位"
    },
    {
      id: "bb-alternating-bits",
      title: "交替位判断",
      difficulty: "中等",
      fn: "alternating_bits",
      params: [["n", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个非负整数 `n`，如果它的二进制表示中**任意两个相邻位都不相同**，返回 `true`，否则返回 `false`。只有一位的数（包括 `0`）视为交替位。",
      constraints: ["0 <= n <= 1000000000"],
      notes: ["5 的二进制是 `101`，相邻两位都不同，返回 true。", "7 的二进制是 `111`，有相邻的 1，不是交替位，返回 false。", "10 的二进制是 `1010`，相邻两位都不同，返回 true。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.int(0, 1000000000)];
        if (mode === 1) return [r.int(0, 31)];
        // 构造交替位整数，如 1010... 或 101... 
        const L = r.int(1, 29);
        let s = "";
        let cur = 1;
        for (let k = 0; k < L; k++) {
          s += (cur === 1 ? "1" : "0");
          cur = 1 - cur;
        }
        let v = parseInt(s, 2);
        if (mode === 3 && L >= 2) {
          // 故意把某一位改成和右邻居一样，破坏交替性
          const k = r.int(0, L - 2);
          const bit = (v >> k) & 1;
          const bitAt = (v >> (k + 1)) & 1;
          if (bit !== bitAt) {
            v = v + (bit - bitAt) * (1 << (k + 1));
          }
        }
        return [v];
      },
      edges: [
        [5],
        [7],
        [10],
        [3],
        [1],
        [0]
      ],
      cpp: `bool alternating_bits(int n) {
    // 每次比较最低位和它右边一位（也就是右移后新的最低位）
    while (n > 1) {
        if (n % 2 == (n / 2) % 2) return false;
        n = n / 2;
    }
    return true;
}`,
      py: `def alternating_bits(n):
    # 每次比较最低位和它右边一位（也就是右移后新的最低位）
    while n > 1:
        if (n & 1) == ((n >> 1) & 1):
            return False
        n >>= 1
    return True`,
      idea: ["交替位就是相邻两位始终不一样，等价于「没有相邻的两位相同」。", "反复看最低两位：如果它们相同就返回 `false`，否则右移一位继续检查；只剩下一位或没有位时说明检查通过。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "逐对比较相邻位"
    },
    {
      id: "bb-reverse-low-8",
      title: "反转低 8 位二进制",
      difficulty: "中等",
      fn: "reverse_low_8",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个 `0` 到 `255` 之间的整数 `n`，把它的 8 位二进制表示**整体反转**（第 0 位变第 7 位，第 1 位变第 6 位……），返回反转后的整数。",
      constraints: ["0 <= n <= 255"],
      notes: ["1 的 8 位二进制是 `00000001`，反转后是 `10000000`，即 128。", "8 的 8 位二进制是 `00001000`，反转后是 `00010000`，即 16。", "0 怎么反转都是 0。"],
      gen: function (r, i) {
        // 这里用例空间只有 0..255，模式用 r 抽，避免 i 卡住时反复走同一个小空间
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(0, 255)];
        if (mode === 1) return [Math.pow(2, r.int(0, 7))];
        if (mode === 2) return [r.int(0, 15)];
        return [r.int(0, 15) * 16 + r.int(0, 15)];
      },
      edges: [
        [0],
        [1],
        [8],
        [255],
        [5],
        [170]
      ],
      cpp: `int reverse_low_8(int n) {
    // 从最低位开始往结果里塞：每取出一位，就把结果左移一位再加进去
    int res = 0;
    for (int i = 0; i < 8; i++) {
        res = res * 2 + (n >> i) % 2;
    }
    return res;
}`,
      py: `def reverse_low_8(n):
    # 从最低位开始往结果里塞：每取出一位，就把结果乘 2 再加进去
    res = 0
    for i in range(8):
        res = res * 2 + ((n >> i) & 1)
    return res`,
      idea: ["反转 8 位就是把原来的第 `i` 位放到结果的第 `7-i` 位。", "从 `i = 0` 开始依次取出原数第 `i` 位，每次把结果乘 2 再加上这一位，8 轮之后最先取出的最低位就落在了最高位。"],
      time: "O(1)",
      space: "O(1)",
      methodName: "逐位取出重排"
    },
    {
      id: "bb-array-xor",
      title: "数组所有元素的按位异或",
      difficulty: "简单",
      fn: "array_xor",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个非负整数数组 `nums`，返回所有元素**按位异或**的结果。空数组的异或结果约定为 `0`。",
      constraints: ["0 <= nums.length <= 60", "0 <= nums[i] <= 1023"],
      notes: ["1 ^ 2 ^ 3 = 0：先 1 ^ 2 = 3，再 3 ^ 3 = 0。", "空数组没有元素，结果约定为 0。", "只有一个元素时，异或结果就是它自己。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 0) return [r.arr(r.int(0, 60), 0, 1023)];
        if (mode === 1) {
          // 成对重复元素，方便观察异或相互抵消
          const n = r.int(0, 20);
          const v = [];
          for (let k = 0; k < n; k++) {
            const x = r.int(0, 1023);
            v.push(x);
            v.push(x);
          }
          return [v];
        }
        if (mode === 2) return [r.arr(r.int(0, 60), 0, 7)];
        return [r.arr(r.int(0, 60), 0, 1023)];
      },
      edges: [
        [[1, 2, 3]],
        [[]],
        [[5]],
        [[7, 7]],
        [[1, 1, 2, 2, 3]],
        [[1023, 1]]
      ],
      cpp: `int array_xor(vector<int>& nums) {
    // 逐个元素把它的每一位「合并」进结果：同一位不同才置 1
    int res = 0;
    for (int k = 0; k < (int)nums.size(); k++) {
        int x = nums[k];
        int nres = 0;
        for (int i = 0; i < 10; i++) {
            int rb = (res >> i) % 2;
            int xb = (x >> i) % 2;
            if (rb != xb) nres += (1 << i);
        }
        res = nres;
    }
    return res;
}`,
      py: `def array_xor(nums):
    # 异或满足交换律和结合律，直接从头到尾累异或即可
    res = 0
    for x in nums:
        res = res ^ x
    return res`,
      idea: ["异或的规则是「同一位相同得 0、不同得 1」，并且满足交换律、结合律。", "把数组元素从头到尾依次异或起来就是答案；相同元素成对出现时会互相抵消，这也是很多异或题的出发点。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "逐个异或"
    }
  ]
};
