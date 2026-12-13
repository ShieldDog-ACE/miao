/* 喵站 · 题库 spec · 数学基础 25 题
 *
 * 覆盖：质数判断与筛选、gcd/lcm、约数个数、进制转换、数字各位和、
 *       快速幂取模、回文数、完全平方数、阶乘末尾零。
 *
 * 出题口径见 dev/tools/bank/README.md。每题两份独立参考解：
 * 本机 g++ 编译 C++、本机 python3 跑 Python，逐条用例交叉验证返回值。
 */
module.exports = {
  topic: "数学",
  problems: [
    {
      id: "mth-is-prime",
      title: "判断质数",
      difficulty: "简单",
      fn: "is_prime_num",
      params: [["n", "int"]],
      ret: "bool",
      cases: 48,
      intro: "给定一个非负整数 `n`，判断它是不是**质数**。质数是大于 `1` 且只能被 `1` 和自身整除的整数，`0` 和 `1` 都不是质数。",
      constraints: ["0 <= n <= 1000000000"],
      points: ["不要逐个试除到 `n`：只要试到 `sqrt(n)` 就够了，否则 10 亿的数据会超时。"],
      notes: ["2 是质数。", "1 不是质数。", "9 = 3 × 3，是合数。"],
      gen: function (r, i) {
        const mode = r.int(0, 4);
        if (mode === 0) return [r.int(0, 1000000000)];
        if (mode === 1) { const k = r.int(1, 31622); return [k * k]; }
        if (mode === 2) return [2 * r.int(1, 31622)];
        if (mode === 3) return [r.int(0, 1000)];
        return [r.int(999000000, 1000000000)];
      },
      edges: [[2], [1], [9], [0], [1000000000], [999999937], [999999999]],
      cpp: "bool is_prime_num(int n) {\n"
        + "    // 小于 2 的整数既不是质数也不是合数\n"
        + "    if (n < 2) return false;\n"
        + "    // 只需试除到 sqrt(n)：若 i 是因子，n / i 一定也是因子\n"
        + "    for (long long i = 2; i * i <= n; i++) {\n"
        + "        if (n % i == 0) return false;\n"
        + "    }\n"
        + "    return true;\n"
        + "}",
      py: "def is_prime_num(n):\n"
        + "    # 小于 2 的整数不是质数\n"
        + "    if n < 2:\n"
        + "        return False\n"
        + "    i = 2\n"
        + "    # 只试除到 sqrt(n)\n"
        + "    while i * i <= n:\n"
        + "        if n % i == 0:\n"
        + "            return False\n"
        + "        i += 1\n"
        + "    return True",
      idea: ["质数的定义是「只有 1 和自身两个正约数」，于是从小到大试除即可。", "试除只需要到 `sqrt(n)`：若存在大于 `sqrt(n)` 的因子 `d`，那么 `n / d` 一定小于 `sqrt(n)`，早就被发现过了。"],
      time: "O(sqrt(n))",
      space: "O(1)",
      methodName: "试除法"
    },
    {
      id: "mth-count-primes",
      title: "统计质数个数",
      difficulty: "简单",
      fn: "count_primes_upto",
      params: [["n", "int"]],
      ret: "int",
      cases: 40,
      intro: "给定一个非负整数 `n`，返回区间 `[1, n]` 内**质数的个数**。",
      constraints: ["0 <= n <= 2000"],
      points: ["用埃氏筛：从 `2` 开始，把每个质数的倍数都标记成合数，没被标记过的就是质数。"],
      notes: ["[1, 10] 里有 2、3、5、7 共 4 个质数。", "n = 2 时只有 2 一个质数。", "n = 0 时区间为空，答案是 0。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(0, 2000)];
        if (mode === 1) return [r.int(0, 30)];
        if (mode === 2) return [r.int(1900, 2000)];
        return [r.int(0, 300)];
      },
      edges: [[10], [2], [0], [1], [2000], [100]],
      cpp: "int count_primes_upto(int n) {\n"
        + "    if (n < 2) return 0;\n"
        + "    // 埃氏筛：comp[i] 标记 i 是不是合数\n"
        + "    vector<int> comp(n + 1, 0);\n"
        + "    int cnt = 0;\n"
        + "    for (int i = 2; i <= n; i++) {\n"
        + "        if (comp[i]) continue;\n"
        + "        cnt++;\n"
        + "        // 把 i 的倍数都标记成合数，从 i * i 开始\n"
        + "        for (int j = i * i; j <= n; j += i) comp[j] = 1;\n"
        + "    }\n"
        + "    return cnt;\n"
        + "}",
      py: "def count_primes_upto(n):\n"
        + "    if n < 2:\n"
        + "        return 0\n"
        + "    # 埃氏筛，comp[i] 为 True 表示 i 是合数\n"
        + "    comp = [False] * (n + 1)\n"
        + "    cnt = 0\n"
        + "    for i in range(2, n + 1):\n"
        + "        if comp[i]:\n"
        + "            continue\n"
        + "        cnt += 1\n"
        + "        j = i * i\n"
        + "        while j <= n:\n"
        + "            comp[j] = True\n"
        + "            j += i\n"
        + "    return cnt",
      idea: ["从小到大扫每个数：如果它还没被标记，说明它没有更小的约数，一定是质数。", "把这个质数的所有倍数（从 `i * i` 起）都标记掉，最后统计没被标记的个数。"],
      time: "O(n log log n)",
      space: "O(n)",
      methodName: "埃氏筛"
    },
    {
      id: "mth-nth-prime",
      title: "第 n 个质数",
      difficulty: "简单",
      fn: "nth_prime_value",
      params: [["k", "int"]],
      ret: "int",
      cases: 40,
      intro: "质数序列从 `2, 3, 5, 7, 11, ...` 开始。给定正整数 `k`，返回第 `k` 个质数（`k` 从 1 开始计数）。",
      constraints: ["1 <= k <= 300"],
      points: ["先筛出足够多的质数再按下标取。第 300 个质数不超过 2000，筛到 2000 足够。"],
      notes: ["第 1 个质数是 2。", "第 2 个质数是 3。", "第 5 个质数是 11。"],
      gen: function (r, i) {
        const mode = r.int(0, 2);
        if (mode === 0) return [r.int(1, 300)];
        if (mode === 1) return [r.int(1, 20)];
        return [r.int(280, 300)];
      },
      edges: [[1], [2], [5], [300], [299], [100]],
      cpp: "int nth_prime_value(int k) {\n"
        + "    // 第 300 个质数小于 2000，筛这么大就够用\n"
        + "    const int LIM = 2000;\n"
        + "    vector<int> comp(LIM + 1, 0);\n"
        + "    int cnt = 0;\n"
        + "    for (int i = 2; i <= LIM; i++) {\n"
        + "        if (comp[i]) continue;\n"
        + "        cnt++;\n"
        + "        if (cnt == k) return i;\n"
        + "        for (int j = i * i; j <= LIM; j += i) comp[j] = 1;\n"
        + "    }\n"
        + "    return -1;\n"
        + "}",
      py: "def nth_prime_value(k):\n"
        + "    # 埃氏筛到 2000，边筛边数到第 k 个\n"
        + "    LIM = 2000\n"
        + "    comp = [False] * (LIM + 1)\n"
        + "    cnt = 0\n"
        + "    for i in range(2, LIM + 1):\n"
        + "        if comp[i]:\n"
        + "            continue\n"
        + "        cnt += 1\n"
        + "        if cnt == k:\n"
        + "            return i\n"
        + "        j = i * i\n"
        + "        while j <= LIM:\n"
        + "            comp[j] = True\n"
        + "            j += i\n"
        + "    return -1",
      idea: ["用埃氏筛从小到大生成质数。", "每发现一个质数就把计数器加一，数到第 `k` 个时直接返回它。"],
      time: "O(LIM log log LIM)",
      space: "O(LIM)",
      methodName: "埃氏筛"
    },
    {
      id: "mth-prime-factors",
      title: "质因数分解",
      difficulty: "中等",
      fn: "prime_factor_list",
      params: [["n", "int"]],
      ret: "int[]",
      cases: 40,
      intro: "给定正整数 `n`，把它分解成质因数的乘积，返回**按升序排列**的质因数列表（相同的质因数重复出现）。特别地，`n = 1` 的分解结果为空列表。",
      constraints: ["1 <= n <= 1000000000"],
      points: ["从 `2` 开始试除，除尽一个因子后 `n` 会变小，所以循环到 `i * i > n` 即可。", "最后如果 `n > 1`，它自己就是剩下的那个质因数。"],
      notes: ["12 = 2 × 2 × 3，所以返回 [2, 2, 3]。", "1 没有质因数，返回空列表。", "97 本身是质数，返回 [97]。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(1, 1000000000)];
        if (mode === 1) {
          let n = 1;
          const times = r.int(1, 9);
          for (let t = 0; t < times; t++) n *= r.pick([2, 3, 5, 7]);
          return [n];
        }
        if (mode === 2) {
          const p = r.pick([2, 3, 5, 7, 11, 13, 17, 19, 23]);
          return [p * p * p];
        }
        return [r.int(999000000, 1000000000)];
      },
      edges: [[12], [1], [97], [1000000000], [999999937], [360]],
      cpp: "vector<int> prime_factor_list(int n) {\n"
        + "    // 从小到大试除，除尽的因子按顺序记录\n"
        + "    vector<int> out;\n"
        + "    long long x = n;\n"
        + "    for (long long i = 2; i * i <= x; i++) {\n"
        + "        while (x % i == 0) {\n"
        + "            out.push_back((int)i);\n"
        + "            x /= i;\n"
        + "        }\n"
        + "    }\n"
        + "    // 剩下的 x 若大于 1，它自己一定是质数\n"
        + "    if (x > 1) out.push_back((int)x);\n"
        + "    return out;\n"
        + "}",
      py: "def prime_factor_list(n):\n"
        + "    # 从小到大试除，除尽就记录一次\n"
        + "    out = []\n"
        + "    x = n\n"
        + "    i = 2\n"
        + "    while i * i <= x:\n"
        + "        while x % i == 0:\n"
        + "            out.append(i)\n"
        + "            x //= i\n"
        + "        i += 1\n"
        + "    if x > 1:\n"
        + "        out.append(x)\n"
        + "    return out",
      idea: ["从最小的质数 2 开始试除，能整除就一直除，每除一次记录一个因子。", "除过小因子之后 `n` 会迅速变小，循环条件 `i * i <= n` 很快就结束；若最后剩 `n > 1`，说明它就是最大的质因数。"],
      time: "O(sqrt(n))",
      space: "O(log n)",
      methodName: "试除法"
    },
    {
      id: "mth-gcd",
      title: "最大公约数",
      difficulty: "简单",
      fn: "gcd_of_two",
      params: [["a", "int"], ["b", "int"]],
      ret: "int",
      cases: 48,
      intro: "给定两个非负整数 `a` 和 `b`，返回它们的**最大公约数**。规定 `gcd(0, 0) = 0`，并且 `gcd(0, x) = x`。",
      constraints: ["0 <= a, b <= 1000000000"],
      points: ["用辗转相除法：`gcd(a, b) = gcd(b, a % b)`，直到 `b` 变成 0。"],
      notes: ["gcd(12, 18)：18 % 12 = 6，12 % 6 = 0，答案是 6。", "gcd(0, 5) = 5。", "gcd(7, 13) = 1，两数互质。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(0, 1000000000), r.int(0, 1000000000)];
        if (mode === 1) return [r.int(0, 100), r.int(0, 100)];
        if (mode === 2) {
          const g = r.int(1, 1000000);
          return [g * r.int(1, 999), g * r.int(1, 999)];
        }
        return [r.int(0, 1000000000), 0];
      },
      edges: [[12, 18], [0, 5], [7, 13], [0, 0], [1000000000, 999999999], [36, 60]],
      cpp: "int gcd_of_two(int a, int b) {\n"
        + "    // 辗转相除：把 a % b 当作新的 b，直到 b 为 0\n"
        + "    while (b != 0) {\n"
        + "        int t = a % b;\n"
        + "        a = b;\n"
        + "        b = t;\n"
        + "    }\n"
        + "    return a;\n"
        + "}",
      py: "def gcd_of_two(a, b):\n"
        + "    # 辗转相除，b 为 0 时 a 就是最大公约数\n"
        + "    while b != 0:\n"
        + "        a, b = b, a % b\n"
        + "    return a",
      idea: ["辗转相除法的依据：`a` 和 `b` 的公约数集合与 `b` 和 `a % b` 的公约数集合相同。", "反复把「较小数、余数」当作新的一对，直到余数为 0，此时的 `a` 就是最大公约数。"],
      time: "O(log min(a, b))",
      space: "O(1)",
      methodName: "辗转相除法"
    },
    {
      id: "mth-lcm",
      title: "最小公倍数",
      difficulty: "简单",
      fn: "lcm_of_two",
      params: [["a", "int"], ["b", "int"]],
      ret: "long long",
      cases: 40,
      intro: "给定两个正整数 `a` 和 `b`，返回它们的**最小公倍数**。保证答案不超过 `10^12`。",
      constraints: ["1 <= a, b <= 1000000"],
      points: ["先求最大公约数 `g`，最小公倍数就是 `a / g * b`；先除后乘能减小中间结果。"],
      notes: ["4 和 6 的最小公倍数是 12。", "1 和 1 的最小公倍数是 1。", "7 和 14 的最小公倍数是 14。"],
      gen: function (r, i) {
        const mode = r.int(0, 2);
        if (mode === 0) return [r.int(1, 1000000), r.int(1, 1000000)];
        if (mode === 1) {
          const g = r.int(2, 1000);
          const cap = Math.floor(1000000 / g);
          return [g * r.int(1, cap), g * r.int(1, cap)];
        }
        const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
        return [r.pick(primes), r.pick(primes)];
      },
      edges: [[4, 6], [1, 1], [7, 14], [999983, 999979], [1000000, 999999], [12, 18]],
      cpp: "long long lcm_of_two(int a, int b) {\n"
        + "    // 先辗转相除求最大公约数\n"
        + "    int x = a, y = b;\n"
        + "    while (y != 0) {\n"
        + "        int t = x % y;\n"
        + "        x = y;\n"
        + "        y = t;\n"
        + "    }\n"
        + "    // 最小公倍数 = a / gcd * b，先除后乘避免溢出\n"
        + "    long long g = x;\n"
        + "    return (long long)a / g * b;\n"
        + "}",
      py: "def lcm_of_two(a, b):\n"
        + "    # 先辗转相除求最大公约数\n"
        + "    x, y = a, b\n"
        + "    while y != 0:\n"
        + "        x, y = y, x % y\n"
        + "    # 最小公倍数 = a // gcd * b\n"
        + "    return a // x * b",
      idea: ["两个数的最大公约数与最小公倍数满足 `gcd(a, b) * lcm(a, b) = a * b`。", "所以先辗转相除求 `gcd`，再算 `a / gcd * b`；先做除法可以避免中间乘积越过 `long long` 之前的风险。"],
      time: "O(log min(a, b))",
      space: "O(1)",
      methodName: "gcd 公式"
    },
    {
      id: "mth-gcd-of-array",
      title: "数组的最大公约数",
      difficulty: "简单",
      fn: "gcd_of_array",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个非负整数数组 `nums`，返回所有元素的**最大公约数**。如果数组里全是 `0`，答案是 `0`。",
      constraints: ["1 <= nums.length <= 200", "0 <= nums[i] <= 1000000000"],
      points: ["多个数的最大公约数可以两两合并：先算前两个的 gcd，再和第三个数算 gcd，依次类推。"],
      notes: ["gcd(12, 18, 24)：先 gcd(12, 18) = 6，再 gcd(6, 24) = 6。", "[0, 0] 的最大公约数规定为 0。", "只有一个元素时，答案就是它自己。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = r.int(0, 3);
        if (mode === 0) return [r.arr(n, 0, 1000000000)];
        if (mode === 1) {
          const g = r.int(1, 1000000);
          const out = [];
          for (let k = 0; k < n; k++) out.push(g * r.int(1, 900));
          return [out];
        }
        if (mode === 2) return [r.arr(n, 0, 20)];
        const out = [];
        for (let k = 0; k < n; k++) out.push(r.bool() ? 0 : r.int(1, 1000000000));
        return [out];
      },
      edges: [[[12, 18, 24]], [[0, 0]], [[7]], [[0, 5]], [[36, 60, 84]], [[0, 0, 0]]],
      cpp: "int gcd_pair_impl(int a, int b) {\n"
        + "    // 辗转相除求两个数的最大公约数\n"
        + "    while (b != 0) {\n"
        + "        int t = a % b;\n"
        + "        a = b;\n"
        + "        b = t;\n"
        + "    }\n"
        + "    return a;\n"
        + "}\n"
        + "\n"
        + "int gcd_of_array(vector<int>& nums) {\n"
        + "    // 从左到右两两合并：gcd 越并越小，最后就是全体的最大公约数\n"
        + "    int g = 0;\n"
        + "    for (int x : nums) g = gcd_pair_impl(g, x);\n"
        + "    return g;\n"
        + "}",
      py: "def gcd_pair_impl(a, b):\n"
        + "    # 辗转相除求两个数的最大公约数，gcd(0, x) = x\n"
        + "    while b != 0:\n"
        + "        a, b = b, a % b\n"
        + "    return a\n"
        + "\n"
        + "def gcd_of_array(nums):\n"
        + "    # 依次把每个元素并进已有的最大公约数\n"
        + "    g = 0\n"
        + "    for x in nums:\n"
        + "        g = gcd_pair_impl(g, x)\n"
        + "    return g",
      idea: ["多个数的最大公约数等于「前一部分的最大公约数」和「下一个数」的最大公约数。", "初始值取 0（`gcd(0, x) = x`），从左往右合并一遍即可。"],
      time: "O(n log M)",
      space: "O(1)",
      methodName: "两两合并"
    },
    {
      id: "mth-gcd-pair-sum",
      title: "数对最大公约数之和",
      difficulty: "中等",
      fn: "gcd_pair_sum",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个长度为 `n` 的正整数数组 `nums`，考虑所有满足 `i < j` 的下标对 `(i, j)`，求每一对的最大公约数之和，即返回 `gcd(nums[0], nums[1]) + gcd(nums[0], nums[2]) + ...` 的总和。",
      constraints: ["2 <= nums.length <= 60", "1 <= nums[i] <= 1000000"],
      points: ["数据规模只到 60，直接双重循环枚举所有数对，再对每一对求最大公约数即可。"],
      notes: ["[2, 3, 4]：gcd(2, 3) = 1，gcd(2, 4) = 2，gcd(3, 4) = 1，和为 4。", "[6, 10] 只有一对，答案是 2。", "[1, 1] 只有一对，答案是 1。"],
      gen: function (r, i) {
        const n = r.int(2, 60);
        const mode = r.int(0, 3);
        if (mode === 0) return [r.arr(n, 1, 1000000)];
        if (mode === 1) {
          const v = r.int(1, 1000000);
          const out = [];
          for (let k = 0; k < n; k++) out.push(v);
          return [out];
        }
        if (mode === 2) return [r.arr(n, 1, 10)];
        const g = r.int(1, 1000);
        const out = [];
        for (let k = 0; k < n; k++) out.push(g * r.int(1, 1000));
        return [out];
      },
      edges: [[[2, 3, 4]], [[6, 10]], [[1, 1]], [[12, 18, 24, 36]], [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1]], [[1000000, 999999, 500000]]],
      cpp: "long long gcd_pair_impl2(int a, int b) {\n"
        + "    // 辗转相除求最大公约数\n"
        + "    while (b != 0) {\n"
        + "        int t = a % b;\n"
        + "        a = b;\n"
        + "        b = t;\n"
        + "    }\n"
        + "    return a;\n"
        + "}\n"
        + "\n"
        + "long long gcd_pair_sum(vector<int>& nums) {\n"
        + "    // 规模只有 60，直接枚举所有 i < j 的数对\n"
        + "    long long total = 0;\n"
        + "    int n = (int)nums.size();\n"
        + "    for (int i = 0; i < n; i++) {\n"
        + "        for (int j = i + 1; j < n; j++) {\n"
        + "            total += gcd_pair_impl2(nums[i], nums[j]);\n"
        + "        }\n"
        + "    }\n"
        + "    return total;\n"
        + "}",
      py: "def gcd_pair_impl2(a, b):\n"
        + "    # 辗转相除求最大公约数\n"
        + "    while b != 0:\n"
        + "        a, b = b, a % b\n"
        + "    return a\n"
        + "\n"
        + "def gcd_pair_sum(nums):\n"
        + "    # 双重循环枚举所有数对\n"
        + "    total = 0\n"
        + "    n = len(nums)\n"
        + "    for i in range(n):\n"
        + "        for j in range(i + 1, n):\n"
        + "            total += gcd_pair_impl2(nums[i], nums[j])\n"
        + "    return total",
      idea: ["题目要求的是所有数对的最大公约数之和，而数组长度最多只有 60。", "数对数量最多 `60 × 59 / 2 = 1770`，直接枚举并逐对求最大公约数完全跑得动。"],
      time: "O(n^2 log M)",
      space: "O(1)",
      methodName: "枚举数对"
    },
    {
      id: "mth-divisor-count",
      title: "约数个数",
      difficulty: "简单",
      fn: "count_divisors",
      params: [["n", "int"]],
      ret: "int",
      cases: 40,
      intro: "给定正整数 `n`，返回它**正约数**的个数。例如 `12` 的约数是 `1, 2, 3, 4, 6, 12`，共 6 个。",
      constraints: ["1 <= n <= 1000000000"],
      points: ["约数总是成对出现：若 `i` 整除 `n`，那么 `n / i` 也整除 `n`，所以只需枚举到 `sqrt(n)`。"],
      notes: ["12 有 6 个约数。", "1 只有一个约数 1。", "97 是质数，只有 2 个约数。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(1, 1000000000)];
        if (mode === 1) return [r.pick([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 997])];
        if (mode === 2) { const k = r.int(1, 31622); return [k * k]; }
        return [r.pick([720720, 831600, 997920, 735134400, 963460800, 977728752, 997920000])];
      },
      edges: [[12], [1], [97], [1000000000], [999999937], [36]],
      cpp: "int count_divisors(int n) {\n"
        + "    // 约数成对出现，枚举到 sqrt(n) 即可；i == n / i 时只算一个\n"
        + "    int cnt = 0;\n"
        + "    for (long long i = 1; i * i <= n; i++) {\n"
        + "        if (n % i == 0) {\n"
        + "            if (i * i == n) cnt += 1;\n"
        + "            else cnt += 2;\n"
        + "        }\n"
        + "    }\n"
        + "    return cnt;\n"
        + "}",
      py: "def count_divisors(n):\n"
        + "    # 枚举到 sqrt(n)，成对计数\n"
        + "    cnt = 0\n"
        + "    i = 1\n"
        + "    while i * i <= n:\n"
        + "        if n % i == 0:\n"
        + "            if i * i == n:\n"
        + "                cnt += 1\n"
        + "            else:\n"
        + "                cnt += 2\n"
        + "        i += 1\n"
        + "    return cnt",
      idea: ["正约数关于 `sqrt(n)` 对称：`i` 是约数时 `n / i` 也是约数。", "枚举 `i` 从 1 到 `sqrt(n)`，每找到一个就加 2；完全平方数在 `i == n / i` 时只加 1。"],
      time: "O(sqrt(n))",
      space: "O(1)",
      methodName: "成对枚举"
    },
    {
      id: "mth-divisors-list",
      title: "列出所有约数",
      difficulty: "简单",
      fn: "list_divisors",
      params: [["n", "int"]],
      ret: "int[]",
      cases: 40,
      intro: "给定正整数 `n`，返回它所有**正约数**，按**从小到大**排序。",
      constraints: ["1 <= n <= 1000000"],
      notes: ["12 的约数按序是 [1, 2, 3, 4, 6, 12]。", "1 只有一个约数 [1]。", "36 的约数是 [1, 2, 3, 4, 6, 9, 12, 18, 36]。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(1, 1000000)];
        if (mode === 1) return [r.int(1, 60)];
        if (mode === 2) return [r.pick([720720, 831600, 997920, 55440, 982800])];
        return [r.int(900000, 1000000)];
      },
      edges: [[12], [1], [36], [1000000], [2], [9973]],
      cpp: "vector<int> list_divisors(int n) {\n"
        + "    // 成对收集约数，最后排序\n"
        + "    vector<int> out;\n"
        + "    for (long long i = 1; i * i <= n; i++) {\n"
        + "        if (n % i == 0) {\n"
        + "            out.push_back((int)i);\n"
        + "            if (i * i != n) out.push_back((int)(n / i));\n"
        + "        }\n"
        + "    }\n"
        + "    sort(out.begin(), out.end());\n"
        + "    return out;\n"
        + "}",
      py: "def list_divisors(n):\n"
        + "    # 成对收集，最后统一排序\n"
        + "    out = []\n"
        + "    i = 1\n"
        + "    while i * i <= n:\n"
        + "        if n % i == 0:\n"
        + "            out.append(i)\n"
        + "            if i * i != n:\n"
        + "                out.append(n // i)\n"
        + "        i += 1\n"
        + "    return sorted(out)",
      idea: ["枚举 `i` 从 1 到 `sqrt(n)`，`i` 和 `n / i` 都是约数，成对收进列表。", "收集完顺序是乱的（小的约数在前、大的约数倒序），最后整体排序即可。"],
      time: "O(sqrt(n) + d log d)",
      space: "O(d)",
      methodName: "成对收集后排序"
    },
    {
      id: "mth-most-divisors",
      title: "约数最多的最小数",
      difficulty: "中等",
      fn: "most_divisors_upto",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定正整数 `n`，在 `1` 到 `n` 的所有整数中，找出**约数个数最多**的那个数；如果有多个数约数个数并列最多，返回其中**最小**的一个。",
      constraints: ["1 <= n <= 2000"],
      points: ["对 1 到 `n` 的每个数分别算一遍约数个数，边算边更新答案。"],
      notes: ["1 到 10 中，6、8、10 都有 4 个约数，取最小的 6。", "n = 1 时答案是 1。", "n = 2 时答案是 2。"],
      gen: function (r, i) {
        const mode = r.int(0, 2);
        if (mode === 0) return [r.int(1, 2000)];
        if (mode === 1) return [r.int(1, 100)];
        return [r.int(1500, 2000)];
      },
      edges: [[1], [2], [10], [2000], [100], [500]],
      cpp: "int most_divisors_upto(int n) {\n"
        + "    int best = 1;\n"
        + "    int bestCnt = 0;\n"
        + "    for (int i = 1; i <= n; i++) {\n"
        + "        // 数 i 的约数个数\n"
        + "        int cnt = 0;\n"
        + "        for (long long d = 1; d * d <= i; d++) {\n"
        + "            if (i % d == 0) {\n"
        + "                if (d * d == i) cnt += 1;\n"
        + "                else cnt += 2;\n"
        + "            }\n"
        + "        }\n"
        + "        // 严格大于才替换，保证并列时保留更小的数\n"
        + "        if (cnt > bestCnt) {\n"
        + "            bestCnt = cnt;\n"
        + "            best = i;\n"
        + "        }\n"
        + "    }\n"
        + "    return best;\n"
        + "}",
      py: "def most_divisors_upto(n):\n"
        + "    # 逐个数字数约数，严格变大才替换，保证并列时取最小\n"
        + "    best = 1\n"
        + "    best_cnt = 0\n"
        + "    for i in range(1, n + 1):\n"
        + "        cnt = 0\n"
        + "        d = 1\n"
        + "        while d * d <= i:\n"
        + "            if i % d == 0:\n"
        + "                if d * d == i:\n"
        + "                    cnt += 1\n"
        + "                else:\n"
        + "                    cnt += 2\n"
        + "            d += 1\n"
        + "        if cnt > best_cnt:\n"
        + "            best_cnt = cnt\n"
        + "            best = i\n"
        + "    return best",
      idea: ["`n` 最多 2000，直接枚举 1 到 `n`，对每个数用成对枚举数出约数个数。", "用「严格大于」才更新答案，这样并列最多时保留的是更小的那个数。"],
      time: "O(n sqrt(n))",
      space: "O(1)",
      methodName: "逐个统计"
    },
    {
      id: "mth-to-binary",
      title: "十进制转二进制",
      difficulty: "简单",
      fn: "to_binary_string",
      params: [["n", "int"]],
      ret: "string",
      cases: 40,
      intro: "给定一个非负整数 `n`，返回它的**二进制表示**（字符串形式，不含前导零）。`n = 0` 时返回 `\"0\"`。",
      constraints: ["0 <= n <= 1000000000"],
      notes: ["5 的二进制是 \"101\"。", "0 的二进制是 \"0\"。", "255 的二进制是 \"11111111\"。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(0, 1000000000)];
        if (mode === 1) return [r.int(0, 20)];
        if (mode === 2) return [Math.floor(Math.pow(2, r.int(0, 29)))];
        return [r.int(0, 1000)];
      },
      edges: [[5], [0], [255], [1], [1000000000], [1024]],
      cpp: "string to_binary_string(int n) {\n"
        + "    // 不断取最低位拼到后面，最后再整体反转\n"
        + "    if (n == 0) return \"0\";\n"
        + "    string s = \"\";\n"
        + "    while (n > 0) {\n"
        + "        if (n % 2 == 0) s = s + \"0\";\n"
        + "        else s = s + \"1\";\n"
        + "        n /= 2;\n"
        + "    }\n"
        + "    string r = \"\";\n"
        + "    for (int i = (int)s.size() - 1; i >= 0; i--) r = r + s[i];\n"
        + "    return r;\n"
        + "}",
      py: "def to_binary_string(n):\n"
        + "    # 取余得到最低位，不断除以 2，最后反转字符串\n"
        + "    if n == 0:\n"
        + "        return \"0\"\n"
        + "    s = \"\"\n"
        + "    while n > 0:\n"
        + "        s += str(n % 2)\n"
        + "        n //= 2\n"
        + "    return s[::-1]",
      idea: ["二进制表示的最低位就是 `n % 2`，然后 `n` 除以 2 继续处理下一位。", "这样得到的是从低位到高位的顺序，最后把拼出来的字符串反转即可。"],
      time: "O(log n)",
      space: "O(log n)",
      methodName: "除 2 取余"
    },
    {
      id: "mth-to-base",
      title: "十进制转任意进制",
      difficulty: "中等",
      fn: "to_base_string",
      params: [["n", "int"], ["base", "int"]],
      ret: "string",
      cases: 40,
      intro: "给定非负整数 `n` 和进制 `base`（`2 <= base <= 16`），返回 `n` 在 `base` 进制下的表示。大于 9 的数字用大写字母 `A` 到 `F` 表示，不含前导零，`n = 0` 时返回 `\"0\"`。",
      constraints: ["0 <= n <= 1000000000", "2 <= base <= 16"],
      notes: ["255 的十六进制表示是 \"FF\"。", "10 的二进制表示是 \"1010\"。", "0 在任何进制下都写作 \"0\"。"],
      gen: function (r, i) {
        const bases = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
        const mode = r.int(0, 2);
        const base = r.pick(bases);
        if (mode === 0) return [r.int(0, 1000000000), base];
        if (mode === 1) return [r.int(0, 1000), base];
        return [r.int(999000000, 1000000000), base];
      },
      edges: [[255, 16], [10, 2], [0, 2], [1000000000, 7], [12345, 16], [8, 8]],
      cpp: "string to_base_string(int n, int base) {\n"
        + "    // 0~9 与 A~F 的字符表\n"
        + "    string digits = \"0123456789ABCDEF\";\n"
        + "    if (n == 0) return \"0\";\n"
        + "    string s = \"\";\n"
        + "    while (n > 0) {\n"
        + "        s = s + digits[n % base];\n"
        + "        n /= base;\n"
        + "    }\n"
        + "    string r = \"\";\n"
        + "    for (int i = (int)s.size() - 1; i >= 0; i--) r = r + s[i];\n"
        + "    return r;\n"
        + "}",
      py: "def to_base_string(n, base):\n"
        + "    # 0~9 与 A~F 的字符表\n"
        + "    digits = \"0123456789ABCDEF\"\n"
        + "    if n == 0:\n"
        + "        return \"0\"\n"
        + "    s = \"\"\n"
        + "    while n > 0:\n"
        + "        s += digits[n % base]\n"
        + "        n //= base\n"
        + "    return s[::-1]",
      idea: ["和转二进制完全同一个套路：每次取 `n % base` 得到一个数字，再 `n / base`。", "每一位映射到字符 `0`~`9`、`A`~`F`，拼完反转就是结果。"],
      time: "O(log_base n)",
      space: "O(log_base n)",
      methodName: "除基取余"
    },
    {
      id: "mth-from-base",
      title: "任意进制转十进制",
      difficulty: "中等",
      fn: "from_base_string",
      params: [["s", "string"], ["base", "int"]],
      ret: "long long",
      cases: 40,
      intro: "给定一个 `base` 进制下的非负整数字符串 `s`（`2 <= base <= 16`，数字用 `0`~`9` 与字母 `A`~`F`，不含前导零），返回它对应的十进制值。",
      constraints: ["1 <= s.length <= 10", "2 <= base <= 16", "s 是合法的 base 进制表示，最高位不为 0（s = \"0\" 除外）"],
      notes: ["\"1010\" 的二进制值是 10。", "\"FF\" 的十六进制值是 255。", "\"777\" 的八进制值是 511。"],
      gen: function (r, i) {
        const base = r.pick([2, 3, 8, 10, 16]);
        const len = r.int(1, 10);
        const digits = "0123456789ABCDEF";
        let s = "";
        for (let k = 0; k < len; k++) {
          let d;
          if (k === 0 && len > 1) d = r.int(1, base - 1);
          else d = r.int(0, base - 1);
          s += digits[d];
        }
        return [s, base];
      },
      edges: [["1010", 2], ["FF", 16], ["777", 8], ["0", 2], ["ABCDEF", 16], ["1000000000", 10]],
      cpp: "long long from_base_string(string& s, int base) {\n"
        + "    string digits = \"0123456789ABCDEF\";\n"
        + "    // 从左到右：value = value * base + 当前位的数值\n"
        + "    long long val = 0;\n"
        + "    for (int i = 0; i < (int)s.size(); i++) {\n"
        + "        int d = 0;\n"
        + "        while (digits[d] != s[i]) d++;\n"
        + "        val = val * base + d;\n"
        + "    }\n"
        + "    return val;\n"
        + "}",
      py: "def from_base_string(s, base):\n"
        + "    digits = \"0123456789ABCDEF\"\n"
        + "    # 逐位累乘：value = value * base + 当前位\n"
        + "    val = 0\n"
        + "    for ch in s:\n"
        + "        d = 0\n"
        + "        while digits[d] != ch:\n"
        + "            d += 1\n"
        + "        val = val * base + d\n"
        + "    return val",
      idea: ["`base` 进制数的每一位权重是 `base` 的幂，从左往右读时每读一位就把已有值乘一次 `base` 再加新数字。", "例如 \"FF\"：先得 15，再 `15 * 16 + 15 = 255`。"],
      time: "O(|s|)",
      space: "O(1)",
      methodName: "按位累乘"
    },
    {
      id: "mth-digit-sum",
      title: "各位数字之和",
      difficulty: "简单",
      fn: "digit_sum_of",
      params: [["n", "int"]],
      ret: "int",
      cases: 40,
      intro: "给定非负整数 `n`，返回它十进制表示下**每个数字之和**。`n = 0` 时数字之和为 `0`。",
      constraints: ["0 <= n <= 1000000000"],
      notes: ["123 的各位数字之和是 1 + 2 + 3 = 6。", "0 的数字和是 0。", "999999999 的数字和是 81。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(0, 1000000000)];
        if (mode === 1) return [r.int(0, 100)];
        if (mode === 2) {
          const d = r.int(1, 9);
          const len = r.int(1, 9);
          let n = 0;
          for (let k = 0; k < len; k++) n = n * 10 + d;
          return [n];
        }
        return [r.int(999000000, 1000000000)];
      },
      edges: [[123], [0], [999999999], [1000000000], [7], [45678]],
      cpp: "int digit_sum_of(int n) {\n"
        + "    // 每次取出最低位累加，然后去掉最低位\n"
        + "    int sum = 0;\n"
        + "    while (n > 0) {\n"
        + "        sum += n % 10;\n"
        + "        n /= 10;\n"
        + "    }\n"
        + "    return sum;\n"
        + "}",
      py: "def digit_sum_of(n):\n"
        + "    # 取最低位累加，再整除 10\n"
        + "    total = 0\n"
        + "    while n > 0:\n"
        + "        total += n % 10\n"
        + "        n //= 10\n"
        + "    return total",
      idea: ["`n % 10` 取出最低位，`n / 10` 把它去掉，循环到 `n` 变成 0 为止。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "逐位取模"
    },
    {
      id: "mth-digital-root",
      title: "数字的数根",
      difficulty: "简单",
      fn: "digit_root",
      params: [["n", "int"]],
      ret: "int",
      cases: 40,
      intro: "把一个数的各位数字相加，如果结果不止一位，就继续把结果的各位数字相加，直到只剩一位。这个最终的一位数叫做**数根**。给定非负整数 `n`，返回它的数根（`n = 0` 的数根规定为 `0`）。",
      constraints: ["0 <= n <= 1000000000"],
      points: ["不必真的反复求和：除 0 以外，数根等于 `1 + (n - 1) % 9`。", "也可以老老实实用循环反复求各位数字和，结果一样。"],
      notes: ["0 的数根规定为 0。", "9 的数根是 9。", "12345 → 1+2+3+4+5 = 15 → 1+5 = 6。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(0, 1000000000)];
        if (mode === 1) {
          const d = r.int(1, 9);
          const len = r.int(1, 9);
          let n = 0;
          for (let k = 0; k < len; k++) n = n * 10 + d;
          return [n];
        }
        if (mode === 2) return [9 * r.int(0, 111111111)];
        return [r.int(0, 100)];
      },
      edges: [[0], [9], [12345], [1000000000], [99], [7]],
      cpp: "int digit_root(int n) {\n"
        + "    // 数根就是 n 对 9 取余的结果，但 9 的倍数（除 0）数根是 9\n"
        + "    if (n == 0) return 0;\n"
        + "    return 1 + (n - 1) % 9;\n"
        + "}",
      py: "def digit_root(n):\n"
        + "    # 除 0 以外，数根 = 1 + (n - 1) % 9\n"
        + "    if n == 0:\n"
        + "        return 0\n"
        + "    return 1 + (n - 1) % 9",
      idea: ["一个数和它的各位数字和对 9 同余，所以反复求和直到一位数，结果只可能是 `1`~`9`（0 除外）。", "于是数根可以直接用公式 `1 + (n - 1) % 9` 算，`n = 0` 时单独返回 0。"],
      time: "O(1)",
      space: "O(1)",
      methodName: "同余公式"
    },
    {
      id: "mth-digit-product",
      title: "各位数字之积",
      difficulty: "简单",
      fn: "digit_product_of",
      params: [["n", "int"]],
      ret: "int",
      cases: 40,
      intro: "给定非负整数 `n`，返回它十进制表示下**每个数字的乘积**。只要数字中出现 `0`，乘积就是 `0`；`n = 0` 的乘积也记为 `0`。",
      constraints: ["0 <= n <= 1000000000"],
      notes: ["123 的各位数字之积是 1 × 2 × 3 = 6。", "0 的乘积规定为 0。", "200 含有数字 0，乘积为 0。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(0, 1000000000)];
        if (mode === 1) {
          const len = r.int(1, 9);
          let n = 0;
          for (let k = 0; k < len; k++) n = n * 10 + r.int(1, 9);
          return [n];
        }
        if (mode === 2) {
          const len = r.int(1, 9);
          let n = 0;
          for (let k = 0; k < len; k++) n = n * 10 + r.int(0, 9);
          return [n];
        }
        return [r.int(0, 100)];
      },
      edges: [[123], [0], [200], [7], [999999999], [10]],
      cpp: "int digit_product_of(int n) {\n"
        + "    // 0 的乘积规定为 0；否则逐位相乘\n"
        + "    if (n == 0) return 0;\n"
        + "    int prod = 1;\n"
        + "    while (n > 0) {\n"
        + "        prod *= n % 10;\n"
        + "        n /= 10;\n"
        + "    }\n"
        + "    return prod;\n"
        + "}",
      py: "def digit_product_of(n):\n"
        + "    # 0 的乘积规定为 0；否则逐位相乘\n"
        + "    if n == 0:\n"
        + "        return 0\n"
        + "    prod = 1\n"
        + "    while n > 0:\n"
        + "        prod *= n % 10\n"
        + "        n //= 10\n"
        + "    return prod",
      idea: ["逐位取出数字，把它们乘在一起。", "只要有一位是 0，乘积就会变成 0；`n = 0` 本身没有数字，规定乘积为 0。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "逐位相乘"
    },
    {
      id: "mth-pow-mod",
      title: "快速幂取模",
      difficulty: "中等",
      fn: "pow_mod",
      params: [["base", "int"], ["exp", "int"], ["mod", "int"]],
      ret: "long long",
      cases: 40,
      intro: "给定整数 `base`、非负整数 `exp` 和正整数 `mod`，计算 `base` 的 `exp` 次方对 `mod` 取余的结果。规定 `exp = 0` 时结果是 `1 % mod`（`base = 0` 也一样）。",
      constraints: ["0 <= base <= 1000000000", "0 <= exp <= 1000000000", "1 <= mod <= 1000000"],
      points: ["指数很大不能直接乘，用**快速幂**把指数按二进制拆开，每一步都取模。", "C++ 里乘法会超过 `int`，中间结果要用 `long long`。"],
      notes: ["2^10 = 1024，1024 % 1000 = 24。", "任何数的 0 次方都是 1，1 % 7 = 1。", "mod = 1 时余数一定是 0。"],
      gen: function (r, i) {
        const mode = r.int(0, 4);
        if (mode === 0) return [r.int(0, 1000000000), r.int(0, 1000000000), r.int(1, 1000000)];
        if (mode === 1) return [r.int(0, 1000), r.int(0, 1000), r.int(1, 1000)];
        if (mode === 2) return [r.int(0, 1000000000), r.int(0, 1000000000), 1];
        if (mode === 3) return [r.int(0, 1000000000), 0, r.int(1, 1000000)];
        return [r.int(0, 1000000000), r.int(0, 1000000000), r.int(990000, 1000000)];
      },
      edges: [[2, 10, 1000], [2, 0, 7], [5, 3, 1], [1000000000, 1000000000, 999983], [0, 0, 5], [3, 13, 100]],
      cpp: "long long pow_mod(int base, int exp, int mod) {\n"
        + "    // 快速幂：指数二进制为 1 的位，把对应的幂乘进答案\n"
        + "    long long r = 1 % mod;\n"
        + "    long long b = base % mod;\n"
        + "    long long e = exp;\n"
        + "    while (e > 0) {\n"
        + "        if (e % 2 == 1) r = r * b % mod;\n"
        + "        b = b * b % mod;\n"
        + "        e = e / 2;\n"
        + "    }\n"
        + "    return r;\n"
        + "}",
      py: "def pow_mod(base, exp, mod):\n"
        + "    # 快速幂：逐位处理指数\n"
        + "    r = 1 % mod\n"
        + "    b = base % mod\n"
        + "    while exp > 0:\n"
        + "        if exp % 2 == 1:\n"
        + "            r = r * b % mod\n"
        + "        b = b * b % mod\n"
        + "        exp //= 2\n"
        + "    return r",
      idea: ["把指数 `exp` 写成二进制，例如 `13 = 1101`，那么 `base^13 = base^8 * base^4 * base^1`。", "从低到高逐位看指数：当前位是 1 就把当前的幂乘进答案；每一步把底数平方、指数减半，全程取模。"],
      time: "O(log exp)",
      space: "O(1)",
      methodName: "快速幂"
    },
    {
      id: "mth-big-exp-mod",
      title: "超大指数取模",
      difficulty: "困难",
      fn: "big_exp_mod",
      params: [["base", "int"], ["exp", "string"], ["mod", "int"]],
      ret: "long long",
      cases: 36,
      intro: "给定整数 `base`、正整数 `mod`，以及一个用十进制字符串表示的**非常大的指数** `exp`（最多 200 位），计算 `base` 的 `exp` 次方对 `mod` 取余的结果。`exp = \"0\"` 时结果是 `1 % mod`。",
      constraints: ["0 <= base <= 1000000000", "1 <= exp.length <= 200", "1 <= mod <= 1000000", "exp 是合法的十进制非负整数字符串，无前导零"],
      points: ["指数读不进普通整数，但可以逐位处理：每读入一位 `d`，就把当前结果做 10 次方，再乘上 `base^d`。", "里面的两次幂都用快速幂完成，每步都取模。"],
      notes: ["2^10 = 1024，对 1000 取余是 24。", "3^0 = 1，1 % 7 = 1。", "10^5 = 100000，对 3 取余是 1。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        const base = mode === 0 ? r.int(0, 1000000000) : r.int(0, 1000);
        const mod = mode === 2 ? 1 : r.int(1, 1000000);
        const len = mode === 1 ? r.int(1, 3) : r.int(1, 200);
        let exp = "";
        for (let k = 0; k < len; k++) {
          const d = (k === 0 && len > 1) ? r.int(1, 9) : r.int(0, 9);
          exp += String(d);
        }
        return [base, exp, mod];
      },
      edges: [[2, "10", 1000], [3, "0", 7], [10, "5", 3], [2, "100", 999983], [123456789, "987654321012345678901234567890", 1000000], [7, "1111111111111111111111111111111111111111", 999983]],
      cpp: "long long big_pow_mod(long long b, long long e, long long m) {\n"
        + "    // 普通快速幂，供大指数逐位处理时调用\n"
        + "    long long r = 1 % m;\n"
        + "    b = b % m;\n"
        + "    while (e > 0) {\n"
        + "        if (e % 2 == 1) r = r * b % m;\n"
        + "        b = b * b % m;\n"
        + "        e = e / 2;\n"
        + "    }\n"
        + "    return r;\n"
        + "}\n"
        + "\n"
        + "long long big_exp_mod(int base, string& exp, int mod) {\n"
        + "    string digits = \"0123456789\";\n"
        + "    long long m = mod;\n"
        + "    // 从最高位开始：当前值先做 10 次方，再乘上 base 的这一位数字\n"
        + "    long long r = 1 % m;\n"
        + "    for (int i = 0; i < (int)exp.size(); i++) {\n"
        + "        int d = 0;\n"
        + "        while (digits[d] != exp[i]) d++;\n"
        + "        r = big_pow_mod(r, 10, m);\n"
        + "        r = r * big_pow_mod(base % m, d, m) % m;\n"
        + "    }\n"
        + "    return r;\n"
        + "}",
      py: "def big_pow_mod(b, e, m):\n"
        + "    # 普通快速幂，供大指数逐位处理时调用\n"
        + "    r = 1 % m\n"
        + "    b = b % m\n"
        + "    while e > 0:\n"
        + "        if e % 2 == 1:\n"
        + "            r = r * b % m\n"
        + "        b = b * b % m\n"
        + "        e //= 2\n"
        + "    return r\n"
        + "\n"
        + "def big_exp_mod(base, exp, mod):\n"
        + "    digits = \"0123456789\"\n"
        + "    # 逐位处理十进制指数\n"
        + "    r = 1 % mod\n"
        + "    for ch in exp:\n"
        + "        d = 0\n"
        + "        while digits[d] != ch:\n"
        + "            d += 1\n"
        + "        r = big_pow_mod(r, 10, mod)\n"
        + "        r = r * big_pow_mod(base % mod, d, mod) % mod\n"
        + "    return r",
      idea: ["设当前已读入的指数前缀为 `E`，读到新的一位 `d` 后指数变成 `E * 10 + d`。", "所以 `base^(E*10+d) = (base^E)^10 * base^d`，两部分都用快速幂取模，逐位推进即可。"],
      time: "O(|exp| log mod)",
      space: "O(1)",
      methodName: "逐位快速幂"
    },
    {
      id: "mth-palindrome-number",
      title: "判断回文数",
      difficulty: "简单",
      fn: "is_palindrome_number",
      params: [["n", "int"]],
      ret: "bool",
      cases: 48,
      intro: "给定一个非负整数 `n`，判断它的十进制表示是否**回文**：从左往右读和从右往左读完全相同。`0` 到 `9` 的一位数都是回文数。",
      constraints: ["0 <= n <= 1000000000"],
      points: ["把整数逐位反转再和原数比较即可；反转结果用 `long long` 承接更稳。"],
      notes: ["121 反过来还是 121，是回文数。", "123 反过来是 321，不是回文数。", "0 是回文数。"],
      gen: function (r, i) {
        const mode = r.int(0, 2);
        if (mode === 0) {
          const L = r.int(1, 9);
          const h = Math.ceil(L / 2);
          const half = String(r.int(Math.pow(10, h - 1), Math.pow(10, h) - 1));
          const mirror = half.slice(0, L - h).split("").reverse().join("");
          return [Number(half + mirror)];
        }
        if (mode === 1) return [r.int(0, 1000000000)];
        const L = r.int(1, 9);
        const h = Math.ceil(L / 2);
        const half = String(r.int(Math.pow(10, h - 1), Math.pow(10, h) - 1));
        const mirror = half.slice(0, L - h).split("").reverse().join("");
        const p = Number(half + mirror);
        const d = r.pick([-10, -1, 1, 10, 100]);
        return [Math.min(1000000000, Math.max(0, p + d))];
      },
      edges: [[121], [123], [0], [999999999], [10], [7]],
      cpp: "bool is_palindrome_number(int n) {\n"
        + "    // 逐位反转原数，再比较是否相等\n"
        + "    long long rev = 0;\n"
        + "    long long x = n;\n"
        + "    while (x > 0) {\n"
        + "        rev = rev * 10 + x % 10;\n"
        + "        x /= 10;\n"
        + "    }\n"
        + "    return rev == n;\n"
        + "}",
      py: "def is_palindrome_number(n):\n"
        + "    # 逐位反转原数，再比较\n"
        + "    rev = 0\n"
        + "    x = n\n"
        + "    while x > 0:\n"
        + "        rev = rev * 10 + x % 10\n"
        + "        x //= 10\n"
        + "    return rev == n",
      idea: ["把整数从个位开始逐位取出，拼成一个反转后的整数。", "如果反转结果等于原数，它就是回文数；一位数和 0 自然满足。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "数字反转"
    },
    {
      id: "mth-next-palindrome",
      title: "下一个回文数",
      difficulty: "困难",
      fn: "next_palindrome_after",
      params: [["n", "int"]],
      ret: "long long",
      cases: 40,
      intro: "给定一个非负整数 `n`，返回**严格大于** `n` 的最小回文整数。",
      constraints: ["0 <= n <= 1000000000"],
      points: ["取 `n` 的前一半镜像到后一半，就得到一个同量级的回文数；若它不大于 `n`，则把前一半加一再镜像。", "注意 `99...9` 这种全 9 的数：它的下一个回文数是 `100...001`，位数会多一位。"],
      notes: ["121 的下一个回文数是 131。", "9 的下一个回文数是 11。", "999 的下一个回文数是 1001。"],
      gen: function (r, i) {
        const mode = r.int(0, 2);
        if (mode === 0) return [r.int(0, 1000000000)];
        if (mode === 1) {
          const L = r.int(1, 9);
          const h = Math.ceil(L / 2);
          const half = String(r.int(Math.pow(10, h - 1), Math.pow(10, h) - 1));
          const mirror = half.slice(0, L - h).split("").reverse().join("");
          const p = Number(half + mirror);
          return [Math.max(0, Math.min(1000000000, p - r.int(0, 100)))];
        }
        const len = r.int(1, 9);
        let n = 0;
        for (let k = 0; k < len; k++) n = n * 10 + 9;
        return [n];
      },
      edges: [[121], [9], [999], [1000000000], [123], [1234], [999999999]],
      cpp: "long long next_palindrome_after(int n) {\n"
        + "    // 数出位数 L，和前一半的位数 h\n"
        + "    long long x = n;\n"
        + "    int L = 1;\n"
        + "    long long pw = 1;              // pw = 10^(L-1)\n"
        + "    while (x >= 10) {\n"
        + "        x /= 10;\n"
        + "        pw *= 10;\n"
        + "        L++;\n"
        + "    }\n"
        + "    int h = (L + 1) / 2;\n"
        + "    long long div = 1;             // div = 10^(L-h)，用来取前一半也用来还原\n"
        + "    for (int i = 0; i < L - h; i++) div *= 10;\n"
        + "    long long p10h;\n"
        + "    if (L % 2 == 1) p10h = div * 10;\n"
        + "    else p10h = div;\n"
        + "    long long left = n / div;      // 前 h 位\n"
        + "    // 把前一半镜像到后一半\n"
        + "    long long t = left;\n"
        + "    if (L % 2 == 1) t = left / 10;   // 奇数位时中间那位不参与反转\n"
        + "    long long rev = 0;\n"
        + "    while (t > 0) {\n"
        + "        rev = rev * 10 + t % 10;\n"
        + "        t /= 10;\n"
        + "    }\n"
        + "    long long pal = left * div + rev;\n"
        + "    if (pal > n) return pal;\n"
        + "    // 镜像得到的数还不够大：前一半加一后再镜像一次\n"
        + "    left += 1;\n"
        + "    if (left >= p10h) return pw * 10 + 1;   // 全是 9，位数要加一\n"
        + "    t = left;\n"
        + "    if (L % 2 == 1) t = left / 10;\n"
        + "    rev = 0;\n"
        + "    while (t > 0) {\n"
        + "        rev = rev * 10 + t % 10;\n"
        + "        t /= 10;\n"
        + "    }\n"
        + "    return left * div + rev;\n"
        + "}",
      py: "def next_palindrome_after(n):\n"
        + "    # 数出位数 L 和前一半位数 h\n"
        + "    x = n\n"
        + "    L = 1\n"
        + "    pw = 1\n"
        + "    while x >= 10:\n"
        + "        x //= 10\n"
        + "        pw *= 10\n"
        + "        L += 1\n"
        + "    h = (L + 1) // 2\n"
        + "    div = 1\n"
        + "    for _ in range(L - h):\n"
        + "        div *= 10\n"
        + "    if L % 2 == 1:\n"
        + "        p10h = div * 10\n"
        + "    else:\n"
        + "        p10h = div\n"
        + "    left = n // div\n"
        + "    # 把前一半镜像成回文数，奇数位时中间那位不参与反转\n"
        + "    t = left\n"
        + "    if L % 2 == 1:\n"
        + "        t = left // 10\n"
        + "    rev = 0\n"
        + "    while t > 0:\n"
        + "        rev = rev * 10 + t % 10\n"
        + "        t //= 10\n"
        + "    pal = left * div + rev\n"
        + "    if pal > n:\n"
        + "        return pal\n"
        + "    # 不够大：前一半加一再镜像\n"
        + "    left += 1\n"
        + "    if left >= p10h:\n"
        + "        return pw * 10 + 1\n"
        + "    t = left\n"
        + "    if L % 2 == 1:\n"
        + "        t = left // 10\n"
        + "    rev = 0\n"
        + "    while t > 0:\n"
        + "        rev = rev * 10 + t % 10\n"
        + "        t //= 10\n"
        + "    return left * div + rev",
      idea: ["回文数只由前一半决定，所以取 `n` 的前一半镜像到后一半，得到同量级里最接近的回文候选。", "候选若大于 `n` 就是答案；否则把前一半加一重新镜像。全 9 的情况会进位成多一位，答案是 `10^L + 1`。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "前一半镜像"
    },
    {
      id: "mth-is-perfect-square",
      title: "判断完全平方数",
      difficulty: "简单",
      fn: "is_perfect_square",
      params: [["n", "int"]],
      ret: "bool",
      cases: 40,
      intro: "给定一个非负整数 `n`，判断它是不是**完全平方数**：存在整数 `k` 使得 `k * k = n`。`0` 是完全平方数。",
      constraints: ["0 <= n <= 2147483647"],
      points: ["不要依赖浮点 `sqrt`，它在大数上可能因为精度出错；用整数二分找最大的 `k` 满足 `k * k <= n`。"],
      notes: ["9 = 3 × 3，是完全平方数。", "8 不是完全平方数。", "0 = 0 × 0，是完全平方数。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) { const k = r.int(0, 46340); return [k * k]; }
        if (mode === 1) return [r.int(0, 2147483647)];
        if (mode === 2) { const k = r.int(1, 46340); return [k * k - 1]; }
        const k = r.int(1, 46340);
        return [Math.min(2147483647, k * k + 1)];
      },
      edges: [[9], [8], [0], [2147395600], [2147483647], [1]],
      cpp: "bool is_perfect_square(int n) {\n"
        + "    // 整数二分找最大的 k 使 k * k <= n\n"
        + "    long long lo = 0, hi = 50000, ans = 0;\n"
        + "    while (lo <= hi) {\n"
        + "        long long mid = (lo + hi) / 2;\n"
        + "        if (mid * mid <= n) {\n"
        + "            ans = mid;\n"
        + "            lo = mid + 1;\n"
        + "        } else {\n"
        + "            hi = mid - 1;\n"
        + "        }\n"
        + "    }\n"
        + "    return ans * ans == n;\n"
        + "}",
      py: "def is_perfect_square(n):\n"
        + "    # 整数二分找最大的 k 使 k * k <= n\n"
        + "    lo, hi, ans = 0, 50000, 0\n"
        + "    while lo <= hi:\n"
        + "        mid = (lo + hi) // 2\n"
        + "        if mid * mid <= n:\n"
        + "            ans = mid\n"
        + "            lo = mid + 1\n"
        + "        else:\n"
        + "            hi = mid - 1\n"
        + "    return ans * ans == n",
      idea: ["完全平方数的平方根是整数，所以只要判断 `floor(sqrt(n))` 的平方是否等于 `n`。", "用整数二分求 `floor(sqrt(n))`，避免浮点运算的精度问题。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "整数二分"
    },
    {
      id: "mth-count-perfect-squares",
      title: "统计完全平方数",
      difficulty: "简单",
      fn: "count_perfect_squares",
      params: [["lo", "int"], ["hi", "int"]],
      ret: "int",
      cases: 40,
      intro: "给定两个非负整数 `lo` 和 `hi`（`lo <= hi`），返回闭区间 `[lo, hi]` 内**完全平方数**的个数。",
      constraints: ["0 <= lo <= hi <= 1000000000"],
      points: ["区间内完全平方数的个数等于 `floor(sqrt(hi)) - floor(sqrt(lo - 1))`，注意 `lo = 0` 时 `lo - 1` 要当作 -1 处理。"],
      notes: ["[1, 10] 内的完全平方数是 1、4、9，共 3 个。", "[0, 0] 内只有 0，答案是 1。", "[10, 20] 内只有 16，答案是 1。"],
      gen: function (r, i) {
        const lo = r.int(0, 1000000000);
        const mode = r.int(0, 2);
        let hi;
        if (mode === 0) hi = r.int(lo, Math.min(1000000000, lo + 1000));
        else if (mode === 1) hi = r.int(lo, 1000000000);
        else hi = Math.min(1000000000, lo + r.int(0, 1000000));
        return [lo, hi];
      },
      edges: [[1, 10], [0, 0], [10, 20], [0, 1000000000], [999999999, 1000000000], [2, 3]],
      cpp: "long long floor_sqrt_of(long long n) {\n"
        + "    // 整数二分求 floor(sqrt(n))，n 为负数时返回 -1\n"
        + "    if (n < 0) return -1;\n"
        + "    long long lo = 0, hi = 40000, ans = 0;\n"
        + "    while (lo <= hi) {\n"
        + "        long long mid = (lo + hi) / 2;\n"
        + "        if (mid * mid <= n) {\n"
        + "            ans = mid;\n"
        + "            lo = mid + 1;\n"
        + "        } else {\n"
        + "            hi = mid - 1;\n"
        + "        }\n"
        + "    }\n"
        + "    return ans;\n"
        + "}\n"
        + "\n"
        + "int count_perfect_squares(int lo, int hi) {\n"
        + "    // 用两个前缀计数相减\n"
        + "    long long a = floor_sqrt_of(hi);\n"
        + "    long long b = floor_sqrt_of(lo - 1);\n"
        + "    return (int)(a - b);\n"
        + "}",
      py: "def floor_sqrt_of(n):\n"
        + "    # 整数二分求 floor(sqrt(n))，负数返回 -1\n"
        + "    if n < 0:\n"
        + "        return -1\n"
        + "    lo, hi, ans = 0, 40000, 0\n"
        + "    while lo <= hi:\n"
        + "        mid = (lo + hi) // 2\n"
        + "        if mid * mid <= n:\n"
        + "            ans = mid\n"
        + "            lo = mid + 1\n"
        + "        else:\n"
        + "            hi = mid - 1\n"
        + "    return ans\n"
        + "\n"
        + "def count_perfect_squares(lo, hi):\n"
        + "    # 前缀计数相减\n"
        + "    return floor_sqrt_of(hi) - floor_sqrt_of(lo - 1)",
      idea: ["不超过 `x` 的完全平方数个数正好是 `floor(sqrt(x)) + 1`（把 0 也算上），所以区间计数可以拆成两个前缀相减。", "`[lo, hi]` 内的个数 = `floor(sqrt(hi)) - floor(sqrt(lo - 1))`。"],
      time: "O(log hi)",
      space: "O(1)",
      methodName: "前缀计数"
    },
    {
      id: "mth-factorial-trailing-zeros",
      title: "阶乘末尾零",
      difficulty: "中等",
      fn: "trailing_zeros",
      params: [["n", "int"]],
      ret: "int",
      cases: 40,
      intro: "给定非负整数 `n`，返回 `n!`（`n` 的阶乘）末尾**连续零**的个数。例如 `5! = 120`，末尾有 1 个零。",
      constraints: ["0 <= n <= 1000000000"],
      points: ["末尾的零来自因子 `10 = 2 × 5`，阶乘里因子 2 远多于 5，所以只需要数因子 5 的个数。", "`n!` 中因子 5 的个数是 `n/5 + n/25 + n/125 + ...`（勒让德公式）。"],
      notes: ["5! = 120，末尾有 1 个零。", "0! = 1，末尾没有零。", "25! 的末尾有 6 个零：5、10、15、20 各贡献 1 个，25 贡献 2 个。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(0, 1000000000)];
        if (mode === 1) return [r.int(0, 100)];
        if (mode === 2) {
          const k = r.int(0, 11);
          return [Math.min(1000000000, Math.pow(5, k) * r.int(1, 15))];
        }
        return [r.int(999000000, 1000000000)];
      },
      edges: [[5], [0], [25], [1000000000], [10], [100]],
      cpp: "int trailing_zeros(int n) {\n"
        + "    // 勒让德公式：n! 中因子 5 的个数 = n/5 + n/25 + n/125 + ...\n"
        + "    long long cnt = 0;\n"
        + "    long long p = 5;\n"
        + "    while (p <= n) {\n"
        + "        cnt += n / p;\n"
        + "        p *= 5;\n"
        + "    }\n"
        + "    return (int)cnt;\n"
        + "}",
      py: "def trailing_zeros(n):\n"
        + "    # 勒让德公式：累加 n // 5 + n // 25 + ...\n"
        + "    cnt = 0\n"
        + "    p = 5\n"
        + "    while p <= n:\n"
        + "        cnt += n // p\n"
        + "        p *= 5\n"
        + "    return cnt",
      idea: ["阶乘末尾每一个零都需要一个因子 2 和一个因子 5 配对，而因子 2 的个数总是多于因子 5。", "所以问题变成统计 `1..n` 中一共有多少个因子 5：每 5 个数贡献一个，每 25 个数再多贡献一个，依此类推。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "勒让德公式"
    },
    {
      id: "mth-sum-trailing-zeros",
      title: "阶乘末尾零之和",
      difficulty: "中等",
      fn: "sum_trailing_zeros",
      params: [["n", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定正整数 `n`，返回 `1!`、`2!`、…、`n!` 这 `n` 个阶乘**末尾零个数之和**。例如 `n = 5` 时，各阶乘末尾零依次是 `0, 0, 0, 0, 1`，和为 `1`。",
      constraints: ["1 <= n <= 2000"],
      points: ["`k!` 末尾零的个数就是 `1` 到 `k` 这些数里因子 5 的总个数，可以对每个 `k` 单独用勒让德公式累加。"],
      notes: ["n = 1 时只有 1! = 1，和为 0。", "n = 5 时只有 5! 末尾有 1 个零，和为 1。", "n = 6 时 5! 和 6! 各有 1 个零，和为 2。"],
      gen: function (r, i) {
        const mode = r.int(0, 2);
        if (mode === 0) return [r.int(1, 2000)];
        if (mode === 1) return [r.int(1, 20)];
        return [r.int(1900, 2000)];
      },
      edges: [[1], [5], [6], [2000], [25], [100]],
      cpp: "long long sum_trailing_zeros(int n) {\n"
        + "    // 对每个 k 用勒让德公式求 k! 末尾零的个数，再累加\n"
        + "    long long total = 0;\n"
        + "    for (int k = 1; k <= n; k++) {\n"
        + "        long long p = 5;\n"
        + "        while (p <= k) {\n"
        + "            total += k / p;\n"
        + "            p *= 5;\n"
        + "        }\n"
        + "    }\n"
        + "    return total;\n"
        + "}",
      py: "def sum_trailing_zeros(n):\n"
        + "    # 逐个 k 计算 k! 末尾零的个数再累加\n"
        + "    total = 0\n"
        + "    for k in range(1, n + 1):\n"
        + "        p = 5\n"
        + "        while p <= k:\n"
        + "            total += k // p\n"
        + "            p *= 5\n"
        + "    return total",
      idea: ["单个阶乘的末尾零个数用勒让德公式 `k/5 + k/25 + ...` 就能算出来。", "题目要的是 `1!` 到 `n!` 的和，直接对每个 `k` 求一次再累加，`n` 只有 2000，`O(n log n)` 完全够。"],
      time: "O(n log n)",
      space: "O(1)",
      methodName: "逐项累加"
    }
  ]
};
