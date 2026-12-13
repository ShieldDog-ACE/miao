/* 喵站 · 题库 spec · 数学质数（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件把「质数」这个主题摊开：
 * 判质数、区间质数统计、第 k 个质数、质因数分解家族、埃氏筛的几种用法、
 * 哥德巴赫分解、孪生质数与质数间隔、可加质数与回文质数。每题任务都不同。
 */
const TOPIC = "数学";

/* 判断质数的辅助函数，参考解里用试除法 */
function isPrimeInt(n) {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

module.exports = {
  topic: TOPIC,
  problems: [
    /* ---------------- 1. 单个整数是否为质数 ---------------- */
    {
      id: "mtp-single-prime-check",
      title: "单个整数是否为质数",
      difficulty: "简单",
      fn: "single_prime_check",
      params: [["n", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个整数 `n`，判断它是否为质数。质数是大于 1、且除了 1 和它本身之外没有其他正因数的整数。",
      constraints: ["0 <= n <= 10000000"],
      notes: ["2 只有 1 和 2 两个正因数，是质数。", "1 不是质数（质数必须大于 1）。", "9 = 3 * 3，能被 3 整除，不是质数。"],
      gen: function (r, i) {
        const mode = r.int(0, 5);
        if (mode === 0) return [r.int(0, 10000000)];
        if (mode === 1) return [r.int(0, 1000)];
        if (mode === 2) { const k = r.int(2, 3162); return [k * k]; }
        if (mode === 3) return [r.int(9990000, 10000000)];
        if (mode === 4) return [2 * r.int(1, 5000000)];
        return [r.int(0, 6)];
      },
      edges: [
        [2],
        [1],
        [9],
        [0],
        [9999991],
        [4],
        [97]
      ],
      cpp: `bool single_prime_check(int n) {
    // 小于 2 的数都不是质数
    if (n < 2) return false;
    // 只需试除到平方根：若 d 是因数，n/d 也是，必有一个不超过 sqrt(n)
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}`,
      py: `def single_prime_check(n):
    # 小于 2 的数都不是质数
    if n < 2:
        return False
    # 只需试除到平方根：若 d 是因数，n//d 也是，必有一个不超过 sqrt(n)
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True`,
      idea: ["质数必须大于 1，所以先把 `n < 2` 的情况直接判掉。", "如果 `n` 有因数，那么一定有一个因数不超过 `sqrt(n)`，所以只需从 2 试除到 `sqrt(n)`。", "试除过程中一旦整除就返回 `false`，全部试完都没整除就是质数。"],
      time: "O(sqrt(n))",
      space: "O(1)",
      methodName: "试除法"
    },

    /* ---------------- 2. 区间内是否存在质数 ---------------- */
    {
      id: "mtp-range-has-prime",
      title: "区间内是否存在质数",
      difficulty: "简单",
      fn: "range_has_prime",
      params: [["lo", "int"], ["hi", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定闭区间 `[lo, hi]`，判断区间里**是否至少有一个质数**。区间里没有质数时返回 `false`。",
      constraints: ["1 <= lo <= hi <= 30000"],
      notes: ["[2, 2] 里只有 2，它是质数，返回 true。", "[4, 4] 里只有 4 = 2 * 2，没有质数，返回 false。", "[1, 1] 里只有 1，1 不是质数，返回 false。"],
      gen: function (r, i) {
        const lo = r.int(1, 15000);
        const hi = Math.min(30000, lo + r.int(0, 15000));
        return [lo, hi];
      },
      edges: [
        [2, 2],
        [4, 4],
        [1, 1],
        [14, 16],
        [10, 11],
        [1, 2]
      ],
      cpp: `bool range_has_prime(int lo, int hi) {
    // 用埃氏筛把 [0, hi] 的质数情况全部标出来：comp[v] = 1 表示合数或 0/1
    vector<int> comp(hi + 1, 0);
    comp[0] = 1;
    comp[1] = 1;
    for (int i = 2; i * i <= hi; i++) {
        if (comp[i]) continue;
        for (int j = i * i; j <= hi; j += i) comp[j] = 1;
    }
    for (int v = lo; v <= hi; v++) {
        if (comp[v] == 0) return true;   // 找到区间内的质数
    }
    return false;
}`,
      py: `def range_has_prime(lo, hi):
    # 用埃氏筛把 [0, hi] 的质数情况全部标出来
    comp = []
    for v in range(hi + 1):
        comp.append(0)
    comp[0] = 1
    comp[1] = 1
    i = 2
    while i * i <= hi:
        if comp[i] == 0:
            j = i * i
            while j <= hi:
                comp[j] = 1
                j += i
        i += 1
    for v in range(lo, hi + 1):
        if comp[v] == 0:
            return True          # 找到区间内的质数
    return False`,
      idea: ["先把 `0` 到 `hi` 每个数是不是合数用埃氏筛标出来。", "筛法从 2 开始，遇到质数就把它的倍数都标成合数，这样复杂度是 `O(hi log log hi)`。", "最后检查 `[lo, hi]` 里有没有没被标记的数，有就是存在质数。"],
      time: "O(hi log log hi)",
      space: "O(hi)",
      methodName: "埃氏筛标记"
    },

    /* ---------------- 3. 区间内质数的个数 ---------------- */
    {
      id: "mtp-range-prime-count",
      title: "区间内质数的个数",
      difficulty: "简单",
      fn: "range_prime_count",
      params: [["lo", "int"], ["hi", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定闭区间 `[lo, hi]`，返回区间内质数的个数。注意 1 不是质数。",
      constraints: ["1 <= lo <= hi <= 30000"],
      notes: ["[2, 7] 里的质数是 2、3、5、7，共 4 个。", "[8, 10] 里 8、9、10 全是合数，返回 0。", "[1, 2] 里只有 2 是质数，返回 1。"],
      gen: function (r, i) {
        const lo = r.int(1, 15000);
        const hi = Math.min(30000, lo + r.int(0, 15000));
        return [lo, hi];
      },
      edges: [
        [2, 7],
        [8, 10],
        [1, 2],
        [9990, 10000],
        [2, 2],
        [1, 1]
      ],
      cpp: `int range_prime_count(int lo, int hi) {
    vector<int> comp(hi + 1, 0);
    comp[0] = 1;
    comp[1] = 1;
    // 埃氏筛
    for (int i = 2; i * i <= hi; i++) {
        if (comp[i]) continue;
        for (int j = i * i; j <= hi; j += i) comp[j] = 1;
    }
    int cnt = 0;
    for (int v = lo; v <= hi; v++) {
        if (comp[v] == 0) cnt++;
    }
    return cnt;
}`,
      py: `def range_prime_count(lo, hi):
    comp = []
    for v in range(hi + 1):
        comp.append(0)
    comp[0] = 1
    comp[1] = 1
    # 埃氏筛
    i = 2
    while i * i <= hi:
        if comp[i] == 0:
            j = i * i
            while j <= hi:
                comp[j] = 1
                j += i
        i += 1
    cnt = 0
    for v in range(lo, hi + 1):
        if comp[v] == 0:
            cnt += 1
    return cnt`,
      idea: ["先把 `0` 到 `hi` 的质数情况用埃氏筛标好。", "再遍历一遍 `[lo, hi]`，数一数没被标成合数的位置有多少个。", "1 和 0 要单独标成非质数，否则会被错误计入。"],
      time: "O(hi log log hi)",
      space: "O(hi)",
      methodName: "埃氏筛统计"
    },

    /* ---------------- 4. 从小到大第k个质数的值 ---------------- */
    {
      id: "mtp-nth-prime-value",
      title: "从小到大第k个质数的值",
      difficulty: "简单",
      fn: "nth_prime_value",
      params: [["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "质数序列按从小到大排列是 2、3、5、7、11……。给定正整数 `k`，返回序列里第 `k` 个质数的值（`k = 1` 时返回 2）。",
      constraints: ["1 <= k <= 400"],
      notes: ["第 1 个质数是 2。", "第 2 个质数是 3。", "第 5 个质数是 11。"],
      gen: function (r, i) {
        if (r.bool()) return [r.int(1, 400)];
        return [r.int(1, 20)];
      },
      edges: [
        [1],
        [2],
        [5],
        [400],
        [100],
        [300]
      ],
      cpp: `int nth_prime_value(int k) {
    // 第 400 个质数是 2741，筛到 4000 足够覆盖
    int limit = 4000;
    vector<int> comp(limit + 1, 0);
    comp[0] = 1;
    comp[1] = 1;
    for (int i = 2; i * i <= limit; i++) {
        if (comp[i]) continue;
        for (int j = i * i; j <= limit; j += i) comp[j] = 1;
    }
    int cnt = 0;
    for (int v = 2; v <= limit; v++) {
        if (comp[v] == 0) {
            cnt++;
            if (cnt == k) return v;    // 数到第 k 个就返回
        }
    }
    return -1;
}`,
      py: `def nth_prime_value(k):
    # 第 400 个质数是 2741，筛到 4000 足够覆盖
    limit = 4000
    comp = []
    for v in range(limit + 1):
        comp.append(0)
    comp[0] = 1
    comp[1] = 1
    i = 2
    while i * i <= limit:
        if comp[i] == 0:
            j = i * i
            while j <= limit:
                comp[j] = 1
                j += i
        i += 1
    cnt = 0
    for v in range(2, limit + 1):
        if comp[v] == 0:
            cnt += 1
            if cnt == k:
                return v           # 数到第 k 个就返回
    return -1`,
      idea: ["先用埃氏筛求出足够大范围内的所有质数；因为 `k <= 400`，筛到 4000 一定够。", "从小到大扫一遍，用一个计数器数已经遇到几个质数。", "计数器到 `k` 时当前值就是第 `k` 个质数。"],
      time: "O(limit log log limit)",
      space: "O(limit)",
      methodName: "筛法取第k个"
    },

    /* ---------------- 5. 前k个质数之和 ---------------- */
    {
      id: "mtp-sum-first-primes",
      title: "前k个质数之和",
      difficulty: "简单",
      fn: "sum_first_primes",
      params: [["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "质数序列是 2、3、5、7、11……。给定正整数 `k`，返回序列里**前 `k` 个质数的和**。",
      constraints: ["1 <= k <= 800"],
      notes: ["前 1 个质数只有 2，和是 2。", "前 3 个质数是 2、3、5，和是 10。", "前 5 个质数是 2、3、5、7、11，和是 28。"],
      gen: function (r, i) {
        if (r.bool()) return [r.int(1, 800)];
        return [r.int(1, 30)];
      },
      edges: [
        [1],
        [3],
        [5],
        [800],
        [100],
        [10]
      ],
      cpp: `long long sum_first_primes(int k) {
    // 第 800 个质数是 6133，筛到 8000 足够
    int limit = 8000;
    vector<int> comp(limit + 1, 0);
    comp[0] = 1;
    comp[1] = 1;
    for (int i = 2; i * i <= limit; i++) {
        if (comp[i]) continue;
        for (int j = i * i; j <= limit; j += i) comp[j] = 1;
    }
    long long sum = 0;
    int cnt = 0;
    for (int v = 2; v <= limit; v++) {
        if (comp[v] == 0) {
            sum += v;
            cnt++;
            if (cnt == k) break;       // 加满前 k 个就停
        }
    }
    return sum;
}`,
      py: `def sum_first_primes(k):
    # 第 800 个质数是 6133，筛到 8000 足够
    limit = 8000
    comp = []
    for v in range(limit + 1):
        comp.append(0)
    comp[0] = 1
    comp[1] = 1
    i = 2
    while i * i <= limit:
        if comp[i] == 0:
            j = i * i
            while j <= limit:
                comp[j] = 1
                j += i
        i += 1
    total = 0
    cnt = 0
    for v in range(2, limit + 1):
        if comp[v] == 0:
            total += v
            cnt += 1
            if cnt == k:
                break              # 加满前 k 个就停
    return total`,
      idea: ["先把足够范围内的质数用筛法标出来，`k` 最大 800，筛到 8000 一定够。", "从小到大遍历质数，一边累加它们的和，一边数已经加了多少个。", "加满 `k` 个就停止，直接返回累加和。"],
      time: "O(limit log log limit)",
      space: "O(limit)",
      methodName: "筛法累加"
    },

    /* ---------------- 6. 整数分解成的质因数列表 ---------------- */
    {
      id: "mtp-prime-factors-list",
      title: "整数分解成的质因数列表",
      difficulty: "中等",
      fn: "prime_factors_list",
      params: [["n", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "把整数 `n` 分解成质因数并**按从小到大**列出，重复的质因数要重复写。例如 `12 = 2 * 2 * 3`，返回 `[2, 2, 3]`；`n` 本身是质数时返回只含它自己的数组。",
      constraints: ["2 <= n <= 10000000"],
      notes: ["12 = 2 * 2 * 3，返回 [2, 2, 3]。", "7 本身是质数，返回 [7]。", "100 = 2 * 2 * 5 * 5，返回 [2, 2, 5, 5]。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(2, 10000000)];
        if (mode === 1) return [r.int(2, 1000)];
        if (mode === 2) {
          let n = 1;
          for (let t = 0; t < r.int(2, 10); t++) n *= r.pick([2, 3, 5, 7, 11]);
          return [Math.min(n, 10000000)];
        }
        const p = r.pick([2, 3, 5, 7, 13, 17, 19, 23]);
        return [p * p * p];
      },
      edges: [
        [12],
        [7],
        [100],
        [2],
        [9999991],
        [97],
        [360]
      ],
      cpp: `vector<int> prime_factors_list(int n) {
    vector<int> ans;
    int x = n;
    // 从小到大试除，能整除就一直除，除到不能整除为止
    for (int d = 2; d * d <= x; d++) {
        while (x % d == 0) {
            ans.push_back(d);
            x /= d;
        }
    }
    // 循环结束后若 x 还大于 1，它自己就是最后一个质因数
    if (x > 1) ans.push_back(x);
    return ans;
}`,
      py: `def prime_factors_list(n):
    ans = []
    x = n
    # 从小到大试除，能整除就一直除，除到不能整除为止
    d = 2
    while d * d <= x:
        while x % d == 0:
            ans.append(d)
            x //= d
        d += 1
    # 循环结束后若 x 还大于 1，它自己就是最后一个质因数
    if x > 1:
        ans.append(x)
    return ans`,
      idea: ["从最小的质数 2 开始试除，只要还能整除就继续除，把因数一个个记下来。", "除完一个因数后 `n` 变小了，循环条件 `d * d <= n` 会自动收缩。", "结束时如果剩下的大于 1，它就是最大的那个质因数，也要记进去。"],
      time: "O(sqrt(n))",
      space: "O(log n)",
      methodName: "试除分解"
    },

    /* ---------------- 7. 整数不同质因数的个数 ---------------- */
    {
      id: "mtp-distinct-prime-factor-count",
      title: "整数不同质因数的个数",
      difficulty: "简单",
      fn: "distinct_prime_factor_count",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "把整数 `n` 分解成质因数后，数一数**出现了多少种不同的质因数**（同一个质因数出现多次只算一种）。例如 `12 = 2 * 2 * 3`，不同质因数有 2 和 3，返回 2。",
      constraints: ["2 <= n <= 10000000"],
      notes: ["12 = 2 * 2 * 3，不同质因数有 2、3，返回 2。", "7 只有一个质因数 7，返回 1。", "30 = 2 * 3 * 5，返回 3。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(2, 10000000)];
        if (mode === 1) return [r.int(2, 1000)];
        if (mode === 2) {
          let n = 1;
          for (let t = 0; t < r.int(1, 5); t++) n *= r.pick([2, 3, 5, 7, 11, 13]);
          return [n];
        }
        return [r.pick([2, 3, 5, 7]) ** r.int(2, 8)];
      },
      edges: [
        [12],
        [7],
        [30],
        [2],
        [9999991],
        [1024]
      ],
      cpp: `int distinct_prime_factor_count(int n) {
    int x = n, cnt = 0;
    // 每试出一个新的质因数，计数器加一，然后把它除干净
    for (int d = 2; d * d <= x; d++) {
        if (x % d != 0) continue;
        cnt++;
        while (x % d == 0) x /= d;
    }
    if (x > 1) cnt++;      // 剩下的大于 1 的部分是另一个质因数
    return cnt;
}`,
      py: `def distinct_prime_factor_count(n):
    x = n
    cnt = 0
    # 每试出一个新的质因数，计数器加一，然后把它除干净
    d = 2
    while d * d <= x:
        if x % d != 0:
            d += 1
            continue
        cnt += 1
        while x % d == 0:
            x //= d
        d += 1
    if x > 1:
        cnt += 1           # 剩下的大于 1 的部分是另一个质因数
    return cnt`,
      idea: ["从 2 开始试除，只有当 `d` 能整除当前 `x` 时，它才是一个新的质因数。", "找到一个新质因数后计数加一，并把 `x` 里所有这个因数都除掉，避免重复计数。", "最后若 `x` 大于 1，说明还剩一个质因数没被统计，要再补一次。"],
      time: "O(sqrt(n))",
      space: "O(1)",
      methodName: "试除去重计数"
    },

    /* ---------------- 8. 整数所有质因数之和 ---------------- */
    {
      id: "mtp-prime-factor-sum",
      title: "整数所有质因数之和",
      difficulty: "简单",
      fn: "prime_factor_sum",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "把整数 `n` 分解成质因数，把**所有质因数（重复出现的也各算一次）**加起来返回。例如 `12 = 2 * 2 * 3`，和是 `2 + 2 + 3 = 7`。",
      constraints: ["2 <= n <= 10000000"],
      notes: ["12 = 2 * 2 * 3，质因数之和是 2 + 2 + 3 = 7。", "7 只有一个质因数，和就是 7。", "100 = 2 * 2 * 5 * 5，和是 2 + 2 + 5 + 5 = 14。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(2, 10000000)];
        if (mode === 1) return [r.int(2, 1000)];
        if (mode === 2) {
          let n = 1;
          for (let t = 0; t < r.int(2, 10); t++) n *= r.pick([2, 3, 5, 7]);
          return [Math.min(n, 10000000)];
        }
        const p = r.pick([2, 3, 5, 7, 11, 13]);
        return [p * p * p * p];
      },
      edges: [
        [12],
        [7],
        [100],
        [2],
        [9999991],
        [1024]
      ],
      cpp: `int prime_factor_sum(int n) {
    int x = n, sum = 0;
    // 每除出一个质因数就把它加到总和里
    for (int d = 2; d * d <= x; d++) {
        while (x % d == 0) {
            sum += d;
            x /= d;
        }
    }
    if (x > 1) sum += x;   // 剩余的大于 1 的部分也是质因数
    return sum;
}`,
      py: `def prime_factor_sum(n):
    x = n
    total = 0
    # 每除出一个质因数就把它加到总和里
    d = 2
    while d * d <= x:
        while x % d == 0:
            total += d
            x //= d
        d += 1
    if x > 1:
        total += x         # 剩余的大于 1 的部分也是质因数
    return total`,
      idea: ["从小到大试除，能整除 `d` 就说明 `d` 是质因数，把它加进总和。", "同一个质因数可能出现多次，每除一次就加一次，所以用 `while` 一直除。", "最后如果剩下大于 1 的数，它本身是质因数，也要加进去。"],
      time: "O(sqrt(n))",
      space: "O(1)",
      methodName: "试除累加"
    },

    /* ---------------- 9. 整数的最大质因数 ---------------- */
    {
      id: "mtp-largest-prime-factor",
      title: "整数的最大质因数",
      difficulty: "简单",
      fn: "largest_prime_factor",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "返回整数 `n` 的质因数中**最大的那个**。例如 `12 = 2 * 2 * 3`，最大质因数是 3；`n` 本身是质数时答案就是 `n`。",
      constraints: ["2 <= n <= 10000000"],
      notes: ["12 = 2 * 2 * 3，最大质因数是 3。", "7 是质数，最大质因数就是 7。", "100 = 2 * 2 * 5 * 5，最大质因数是 5。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(2, 10000000)];
        if (mode === 1) return [r.int(2, 1000)];
        if (mode === 2) {
          let n = 1;
          for (let t = 0; t < r.int(1, 6); t++) n *= r.pick([2, 3, 5, 7, 13]);
          return [Math.min(n, 10000000)];
        }
        return [2 * r.int(2, 4000000)];
      },
      edges: [
        [12],
        [7],
        [100],
        [2],
        [9999991],
        [360]
      ],
      cpp: `int largest_prime_factor(int n) {
    int x = n, best = 1;
    // 从小到大试除，最后被记录下来的质因数就是最大的
    for (int d = 2; d * d <= x; d++) {
        while (x % d == 0) {
            best = d;
            x /= d;
        }
    }
    if (x > 1) best = x;   // 剩余部分比之前所有因数都大
    return best;
}`,
      py: `def largest_prime_factor(n):
    x = n
    best = 1
    # 从小到大试除，最后被记录下来的质因数就是最大的
    d = 2
    while d * d <= x:
        while x % d == 0:
            best = d
            x //= d
        d += 1
    if x > 1:
        best = x          # 剩余部分比之前所有因数都大
    return best`,
      idea: ["从小到大试除质因数，每除出一个就把答案更新成它。", "因为除数是从小到大增加的，最后记录下的因数就是最大的。", "循环结束后如果还剩大于 1 的部分，它比前面所有因数都大，直接作为答案。"],
      time: "O(sqrt(n))",
      space: "O(1)",
      methodName: "试除取最大"
    },

    /* ---------------- 10. 最大质因数的指数 ---------------- */
    {
      id: "mtp-largest-prime-factor-exp",
      title: "最大质因数的指数",
      difficulty: "中等",
      fn: "largest_prime_factor_exp",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "把整数 `n` 质因数分解，找到其中**最大的那个质因数**，返回它在分解式里的指数（出现次数）。例如 `12 = 2^2 * 3^1`，最大质因数是 3，出现 1 次，返回 1；`100 = 2^2 * 5^2`，返回 2。",
      constraints: ["2 <= n <= 10000000"],
      notes: ["12 = 2^2 * 3^1，最大质因数是 3，指数是 1。", "7 是质数，最大质因数是 7 本身，指数是 1。", "100 = 2^2 * 5^2，最大质因数是 5，指数是 2。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(2, 10000000)];
        if (mode === 1) return [r.int(2, 1000)];
        if (mode === 2) {
          const p = r.pick([2, 3, 5, 7, 11]);
          return [p * p * p * p * p];
        }
        return [r.pick([2, 3, 5, 7]) ** r.int(2, 10)];
      },
      edges: [
        [12],
        [7],
        [100],
        [1024],
        [9999991],
        [360]
      ],
      cpp: `int largest_prime_factor_exp(int n) {
    int x = n, expo = 1;
    // d 从小到大，每次记录「当前质因数」的出现次数，最后留下的就是最大质因数的指数
    for (int d = 2; d * d <= x; d++) {
        if (x % d != 0) continue;
        int e = 0;
        while (x % d == 0) {
            x /= d;
            e++;
        }
        expo = e;
    }
    if (x > 1) expo = 1;   // 剩余部分只出现一次
    return expo;
}`,
      py: `def largest_prime_factor_exp(n):
    x = n
    expo = 1
    # d 从小到大，每次记录当前质因数的出现次数，最后留下的就是最大质因数的指数
    d = 2
    while d * d <= x:
        if x % d != 0:
            d += 1
            continue
        e = 0
        while x % d == 0:
            x //= d
            e += 1
        expo = e
        d += 1
    if x > 1:
        expo = 1          # 剩余部分只出现一次
    return expo`,
      idea: ["试除时对每个新质因数数出它的出现次数，并覆盖式地记下来。", "因为除数从小到大，最后记录的就是最大质因数的指数。", "如果循环结束后还剩大于 1 的部分，它是一个只出现一次的质因数，指数直接是 1。"],
      time: "O(sqrt(n))",
      space: "O(1)",
      methodName: "试除记指数"
    },

    /* ---------------- 11. 不超过n的所有质数列表 ---------------- */
    {
      id: "mtp-primes-up-to-list",
      title: "不超过n的所有质数列表",
      difficulty: "简单",
      fn: "primes_up_to_list",
      params: [["n", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定正整数 `n`，按从小到大的顺序返回 **不超过 `n` 的所有质数**组成的数组。`n < 2` 时返回空数组。",
      constraints: ["1 <= n <= 300"],
      notes: ["不超过 10 的质数是 2、3、5、7，返回 [2, 3, 5, 7]。", "1 以内没有质数，返回空数组。", "2 是质数且不超过 2，返回 [2]。"],
      gen: function (r, i) {
        const mode = r.int(0, 2);
        if (mode === 0) return [r.int(1, 300)];
        if (mode === 1) return [r.int(1, 30)];
        return [r.int(250, 300)];
      },
      edges: [
        [10],
        [1],
        [2],
        [300],
        [100],
        [4]
      ],
      cpp: `vector<int> primes_up_to_list(int n) {
    vector<int> ans;
    if (n < 2) return ans;          // 没有质数
    vector<int> comp(n + 1, 0);
    comp[0] = 1;
    comp[1] = 1;
    for (int i = 2; i * i <= n; i++) {
        if (comp[i]) continue;
        for (int j = i * i; j <= n; j += i) comp[j] = 1;
    }
    for (int v = 2; v <= n; v++) {
        if (comp[v] == 0) ans.push_back(v);
    }
    return ans;
}`,
      py: `def primes_up_to_list(n):
    ans = []
    if n < 2:
        return ans                  # 没有质数
    comp = []
    for v in range(n + 1):
        comp.append(0)
    comp[0] = 1
    comp[1] = 1
    i = 2
    while i * i <= n:
        if comp[i] == 0:
            j = i * i
            while j <= n:
                comp[j] = 1
                j += i
        i += 1
    for v in range(2, n + 1):
        if comp[v] == 0:
            ans.append(v)
    return ans`,
      idea: ["用埃氏筛把 `0` 到 `n` 的合数标记出来。", "筛法是：从 2 开始，如果当前数没被标记，它一定是质数，把它的倍数都标记掉。", "最后按顺序收集所有没被标记的、大于等于 2 的数即可。"],
      time: "O(n log log n)",
      space: "O(n)",
      methodName: "埃氏筛"
    },

    /* ---------------- 12. 不超过n的质数之和 ---------------- */
    {
      id: "mtp-prime-sum-up-to",
      title: "不超过n的质数之和",
      difficulty: "简单",
      fn: "prime_sum_up_to",
      params: [["n", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定正整数 `n`，返回**所有不超过 `n` 的质数之和**。`n < 2` 时和记为 0。",
      constraints: ["1 <= n <= 20000"],
      notes: ["不超过 10 的质数是 2、3、5、7，和是 17。", "1 以内没有质数，和是 0。", "不超过 2 的质数只有 2，和是 2。"],
      gen: function (r, i) {
        const mode = r.int(0, 2);
        if (mode === 0) return [r.int(1, 20000)];
        if (mode === 1) return [r.int(1, 100)];
        return [r.int(15000, 20000)];
      },
      edges: [
        [10],
        [1],
        [2],
        [20000],
        [100],
        [3]
      ],
      cpp: `long long prime_sum_up_to(int n) {
    if (n < 2) return 0;
    vector<int> comp(n + 1, 0);
    comp[0] = 1;
    comp[1] = 1;
    for (int i = 2; i * i <= n; i++) {
        if (comp[i]) continue;
        for (int j = i * i; j <= n; j += i) comp[j] = 1;
    }
    long long sum = 0;
    for (int v = 2; v <= n; v++) {
        if (comp[v] == 0) sum += v;
    }
    return sum;
}`,
      py: `def prime_sum_up_to(n):
    if n < 2:
        return 0
    comp = []
    for v in range(n + 1):
        comp.append(0)
    comp[0] = 1
    comp[1] = 1
    i = 2
    while i * i <= n:
        if comp[i] == 0:
            j = i * i
            while j <= n:
                comp[j] = 1
                j += i
        i += 1
    total = 0
    for v in range(2, n + 1):
        if comp[v] == 0:
            total += v
    return total`,
      idea: ["用埃氏筛标出所有不超过 `n` 的合数。", "遍历 2 到 `n`，把没被标记的数（质数）相加。", "和可能超出 32 位整数，所以返回值用 64 位整数。"],
      time: "O(n log log n)",
      space: "O(n)",
      methodName: "埃氏筛求和"
    },

    /* ---------------- 13. 不超过n的合数个数 ---------------- */
    {
      id: "mtp-composite-count-up-to",
      title: "不超过n的合数个数",
      difficulty: "简单",
      fn: "composite_count_up_to",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定正整数 `n`，返回 **2 到 `n` 之间（含两端）合数的个数**。合数是大于 1 且不是质数的整数，1 既不是质数也不是合数。",
      constraints: ["2 <= n <= 20000"],
      notes: ["2 到 10 之间的合数是 4、6、8、9、10，共 5 个。", "2 到 2 之间没有合数，返回 0。", "2 到 20 之间有 11 个合数。"],
      gen: function (r, i) {
        const mode = r.int(0, 2);
        if (mode === 0) return [r.int(2, 20000)];
        if (mode === 1) return [r.int(2, 100)];
        return [r.int(15000, 20000)];
      },
      edges: [
        [10],
        [2],
        [20],
        [20000],
        [100],
        [3]
      ],
      cpp: `int composite_count_up_to(int n) {
    vector<int> comp(n + 1, 0);
    comp[0] = 1;
    comp[1] = 1;
    for (int i = 2; i * i <= n; i++) {
        if (comp[i]) continue;
        for (int j = i * i; j <= n; j += i) comp[j] = 1;
    }
    int cnt = 0;
    for (int v = 2; v <= n; v++) {
        if (comp[v] == 1) cnt++;   // 被标记的是合数
    }
    return cnt;
}`,
      py: `def composite_count_up_to(n):
    comp = []
    for v in range(n + 1):
        comp.append(0)
    comp[0] = 1
    comp[1] = 1
    i = 2
    while i * i <= n:
        if comp[i] == 0:
            j = i * i
            while j <= n:
                comp[j] = 1
                j += i
        i += 1
    cnt = 0
    for v in range(2, n + 1):
        if comp[v] == 1:
            cnt += 1          # 被标记的是合数
    return cnt`,
      idea: ["用埃氏筛把 0 和 1 先标成非质数，再把质数的倍数都标成合数。", "标记完成后，`comp[v] == 1` 且 `v >= 2` 的就是合数。", "遍历 2 到 `n` 统计这样的数有多少个。"],
      time: "O(n log log n)",
      space: "O(n)",
      methodName: "筛法数合数"
    },

    /* ---------------- 14. 不超过n的最大质数 ---------------- */
    {
      id: "mtp-largest-prime-at-most",
      title: "不超过n的最大质数",
      difficulty: "简单",
      fn: "largest_prime_at_most",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定整数 `n >= 2`，返回**不超过 `n` 的最大质数**。因为题目保证 `n >= 2`，所以答案一定存在。",
      constraints: ["2 <= n <= 20000"],
      notes: ["不超过 10 的最大质数是 7。", "不超过 2 的最大质数就是 2。", "不超过 20 的最大质数是 19。"],
      gen: function (r, i) {
        const mode = r.int(0, 2);
        if (mode === 0) return [r.int(2, 20000)];
        if (mode === 1) return [r.int(2, 100)];
        return [r.int(15000, 20000)];
      },
      edges: [
        [10],
        [2],
        [20],
        [20000],
        [100],
        [3]
      ],
      cpp: `int largest_prime_at_most(int n) {
    vector<int> comp(n + 1, 0);
    comp[0] = 1;
    comp[1] = 1;
    for (int i = 2; i * i <= n; i++) {
        if (comp[i]) continue;
        for (int j = i * i; j <= n; j += i) comp[j] = 1;
    }
    // 从 n 往下找第一个质数
    for (int v = n; v >= 2; v--) {
        if (comp[v] == 0) return v;
    }
    return -1;
}`,
      py: `def largest_prime_at_most(n):
    comp = []
    for v in range(n + 1):
        comp.append(0)
    comp[0] = 1
    comp[1] = 1
    i = 2
    while i * i <= n:
        if comp[i] == 0:
            j = i * i
            while j <= n:
                comp[j] = 1
                j += i
        i += 1
    # 从 n 往下找第一个质数
    for v in range(n, 1, -1):
        if comp[v] == 0:
            return v
    return -1`,
      idea: ["先用埃氏筛标出所有合数。", "从 `n` 开始往下看，第一个没被标记的数就是不超过 `n` 的最大质数。", "题目保证 `n >= 2`，所以一定能找到。"],
      time: "O(n log log n)",
      space: "O(n)",
      methodName: "筛法后向下找"
    },

    /* ---------------- 15. 不小于n的最小质数 ---------------- */
    {
      id: "mtp-smallest-prime-at-least",
      title: "不小于n的最小质数",
      difficulty: "简单",
      fn: "smallest_prime_at_least",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定正整数 `n`，返回**大于等于 `n` 的最小质数**。例如 `n = 10` 时答案是 11，`n = 7` 时答案就是 7。",
      constraints: ["1 <= n <= 20000"],
      notes: ["10 往后第一个质数是 11。", "7 本身就是质数，答案是 7。", "1 往后第一个质数是 2。"],
      gen: function (r, i) {
        const mode = r.int(0, 2);
        if (mode === 0) return [r.int(1, 20000)];
        if (mode === 1) return [r.int(1, 100)];
        return [r.int(15000, 20000)];
      },
      edges: [
        [10],
        [7],
        [1],
        [20000],
        [100],
        [2]
      ],
      cpp: `bool is_prime_int(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}

int smallest_prime_at_least(int n) {
    // 从 n 开始往上逐个测试，质数间隔很小，很快就能找到
    int v = n;
    if (v < 2) v = 2;
    while (!is_prime_int(v)) v++;
    return v;
}`,
      py: `def is_prime_int(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True


def smallest_prime_at_least(n):
    # 从 n 开始往上逐个测试，质数间隔很小，很快就能找到
    v = n
    if v < 2:
        v = 2
    while not is_prime_int(v):
        v += 1
    return v`,
      idea: ["从 `n` 开始逐个往上试，判断每个数是不是质数。", "质数之间的间隔很小，所以这种逐个试的方法在给定范围内足够快。", "遇到的第一个质数就是答案；`n < 2` 时从 2 开始试。"],
      time: "O((答案 - n) * sqrt(答案))",
      space: "O(1)",
      methodName: "向上逐个试验"
    },

    /* ---------------- 16. 质数在质数表中的序号 ---------------- */
    {
      id: "mtp-prime-index-of-number",
      title: "质数在质数表中的序号",
      difficulty: "简单",
      fn: "prime_index_of_number",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "质数表按从小到大排列：2 是第 1 个，3 是第 2 个，5 是第 3 个……。给定整数 `n`，如果它是质数，返回它在质数表中的**序号**（从 1 开始）；如果它不是质数，返回 `-1`。",
      constraints: ["1 <= n <= 20000"],
      notes: ["5 是第 3 个质数，返回 3。", "2 是第 1 个质数，返回 1。", "4 不是质数，返回 -1。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(1, 20000)];
        if (mode === 1) return [r.int(2, 200)];
        if (mode === 2) return [r.int(9990, 10000)];
        return [r.pick([2, 3, 5, 7, 11, 13, 17, 19, 23])];
      },
      edges: [
        [5],
        [2],
        [4],
        [19997],
        [1],
        [100]
      ],
      cpp: `int prime_index_of_number(int n) {
    vector<int> comp(n + 1, 0);
    comp[0] = 1;
    comp[1] = 1;
    for (int i = 2; i * i <= n; i++) {
        if (comp[i]) continue;
        for (int j = i * i; j <= n; j += i) comp[j] = 1;
    }
    if (comp[n] != 0) return -1;   // n 不是质数
    int idx = 0;
    for (int v = 2; v <= n; v++) {
        if (comp[v] == 0) idx++;
    }
    return idx;
}`,
      py: `def prime_index_of_number(n):
    comp = []
    for v in range(n + 1):
        comp.append(0)
    comp[0] = 1
    comp[1] = 1
    i = 2
    while i * i <= n:
        if comp[i] == 0:
            j = i * i
            while j <= n:
                comp[j] = 1
                j += i
        i += 1
    if comp[n] != 0:
        return -1              # n 不是质数
    idx = 0
    for v in range(2, n + 1):
        if comp[v] == 0:
            idx += 1
    return idx`,
      idea: ["先用埃氏筛得到 `0` 到 `n` 的质数标记。", "如果 `n` 被标成合数（或小于 2），直接返回 `-1`。", "否则数一数 2 到 `n` 一共有多少个质数，这个个数就是 `n` 的序号。"],
      time: "O(n log log n)",
      space: "O(n)",
      methodName: "筛法数序号"
    },

    /* ---------------- 17. 偶数的哥德巴赫分解 ---------------- */
    {
      id: "mtp-goldbach-partition",
      title: "偶数的哥德巴赫分解",
      difficulty: "中等",
      fn: "goldbach_partition",
      params: [["n", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个不小于 4 的偶数 `n`，把它写成两个质数之和：`n = p + q`。如果有很多种写法，请返回**第一个质数 `p` 最小**的那种，答案按 `[p, q]` 返回，保证 `p <= q`。",
      constraints: ["4 <= n <= 10000", "n 是偶数"],
      notes: ["4 = 2 + 2，返回 [2, 2]。", "10 可以写成 3 + 7 或 5 + 5，p 最小的是 3，返回 [3, 7]。", "6 = 3 + 3，返回 [3, 3]。"],
      gen: function (r, i) {
        return [2 * r.int(2, 5000)];
      },
      edges: [
        [4],
        [10],
        [6],
        [100],
        [10000],
        [20]
      ],
      cpp: `vector<int> goldbach_partition(int n) {
    vector<int> comp(n + 1, 0);
    comp[0] = 1;
    comp[1] = 1;
    for (int i = 2; i * i <= n; i++) {
        if (comp[i]) continue;
        for (int j = i * i; j <= n; j += i) comp[j] = 1;
    }
    // p 从小到大试，第一个满足 p 和 n-p 都是质数的就是答案
    for (int p = 2; p <= n / 2; p++) {
        if (comp[p] == 0 && comp[n - p] == 0) {
            vector<int> ans;
            ans.push_back(p);
            ans.push_back(n - p);
            return ans;
        }
    }
    return {};
}`,
      py: `def goldbach_partition(n):
    comp = []
    for v in range(n + 1):
        comp.append(0)
    comp[0] = 1
    comp[1] = 1
    i = 2
    while i * i <= n:
        if comp[i] == 0:
            j = i * i
            while j <= n:
                comp[j] = 1
                j += i
        i += 1
    # p 从小到大试，第一个满足 p 和 n-p 都是质数的就是答案
    p = 2
    while p <= n // 2:
        if comp[p] == 0 and comp[n - p] == 0:
            return [p, n - p]
        p += 1
    return []`,
      idea: ["先用埃氏筛判断出 `0` 到 `n` 里哪些数是质数。", "让 `p` 从 2 开始递增到 `n / 2`，检查 `p` 和 `n - p` 是否同时为质数。", "第一个满足条件的 `p` 就是最小的那个，直接返回 `[p, n - p]`；哥德巴赫猜想保证偶数一定有解。"],
      time: "O(n log log n)",
      space: "O(n)",
      methodName: "筛法 + 从小到大配对"
    },

    /* ---------------- 18. 偶数哥德巴赫分解的方案数 ---------------- */
    {
      id: "mtp-goldbach-pair-count",
      title: "偶数哥德巴赫分解的方案数",
      difficulty: "中等",
      fn: "goldbach_pair_count",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个不小于 4 的偶数 `n`，统计把它拆成**两个质数之和**有多少种不同方案。方案按无序对计，即 `3 + 7` 和 `7 + 3` 只算一种，且要求第一个数不超过第二个数。",
      constraints: ["4 <= n <= 5000", "n 是偶数"],
      notes: ["4 = 2 + 2，只有 1 种方案。", "10 = 3 + 7 = 5 + 5，共 2 种方案。", "6 = 3 + 3，共 1 种方案。"],
      gen: function (r, i) {
        return [2 * r.int(2, 2500)];
      },
      edges: [
        [4],
        [10],
        [6],
        [100],
        [5000],
        [20]
      ],
      cpp: `int goldbach_pair_count(int n) {
    vector<int> comp(n + 1, 0);
    comp[0] = 1;
    comp[1] = 1;
    for (int i = 2; i * i <= n; i++) {
        if (comp[i]) continue;
        for (int j = i * i; j <= n; j += i) comp[j] = 1;
    }
    int cnt = 0;
    // 只枚举 p <= n/2，天然把每对无序方案只数一次
    for (int p = 2; p <= n / 2; p++) {
        if (comp[p] == 0 && comp[n - p] == 0) cnt++;
    }
    return cnt;
}`,
      py: `def goldbach_pair_count(n):
    comp = []
    for v in range(n + 1):
        comp.append(0)
    comp[0] = 1
    comp[1] = 1
    i = 2
    while i * i <= n:
        if comp[i] == 0:
            j = i * i
            while j <= n:
                comp[j] = 1
                j += i
        i += 1
    cnt = 0
    # 只枚举 p <= n//2，天然把每对无序方案只数一次
    p = 2
    while p <= n // 2:
        if comp[p] == 0 and comp[n - p] == 0:
            cnt += 1
        p += 1
    return cnt`,
      idea: ["用埃氏筛得到 `0` 到 `n` 的质数标记。", "枚举第一个加数 `p`，范围只到 `n / 2`，这样 `3 + 7` 和 `7 + 3` 不会重复计数。", "每当 `p` 和 `n - p` 都是质数，方案数加一。"],
      time: "O(n log log n)",
      space: "O(n)",
      methodName: "筛法 + 半区间枚举"
    },

    /* ---------------- 19. 不超过n的孪生质数对数 ---------------- */
    {
      id: "mtp-twin-prime-pairs",
      title: "不超过n的孪生质数对数",
      difficulty: "简单",
      fn: "twin_prime_pairs",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "相差 2 的两个质数称为一对孪生质数，例如 (3, 5)、(5, 7)、(11, 13)。给定整数 `n`，返回**两个数都不超过 `n`** 的孪生质数对有多少对。",
      constraints: ["2 <= n <= 20000"],
      notes: ["不超过 5 的孪生质数对只有 (3, 5)，返回 1。", "不超过 10 的有 (3, 5) 和 (5, 7)，返回 2。", "不超过 30 的有 (3,5)、(5,7)、(11,13)、(17,19)，返回 4。"],
      gen: function (r, i) {
        const mode = r.int(0, 2);
        if (mode === 0) return [r.int(2, 20000)];
        if (mode === 1) return [r.int(2, 100)];
        return [r.int(15000, 20000)];
      },
      edges: [
        [5],
        [10],
        [30],
        [20000],
        [100],
        [2]
      ],
      cpp: `int twin_prime_pairs(int n) {
    vector<int> comp(n + 3, 0);
    comp[0] = 1;
    comp[1] = 1;
    for (int i = 2; i * i <= n + 2; i++) {
        if (comp[i]) continue;
        for (int j = i * i; j <= n + 2; j += i) comp[j] = 1;
    }
    int cnt = 0;
    for (int p = 2; p + 2 <= n; p++) {
        if (comp[p] == 0 && comp[p + 2] == 0) cnt++;
    }
    return cnt;
}`,
      py: `def twin_prime_pairs(n):
    comp = []
    for v in range(n + 3):
        comp.append(0)
    comp[0] = 1
    comp[1] = 1
    i = 2
    while i * i <= n + 2:
        if comp[i] == 0:
            j = i * i
            while j <= n + 2:
                comp[j] = 1
                j += i
        i += 1
    cnt = 0
    p = 2
    while p + 2 <= n:
        if comp[p] == 0 and comp[p + 2] == 0:
            cnt += 1
        p += 1
    return cnt`,
      idea: ["筛出 `0` 到 `n + 2` 的质数标记，注意 `p + 2` 可能比 `n` 大一点。", "枚举较小那个质数 `p`，只要求 `p + 2 <= n` 保证两个数都不超过 `n`。", "`p` 和 `p + 2` 都为质数时计数加一。"],
      time: "O(n log log n)",
      space: "O(n)",
      methodName: "筛法数相邻对"
    },

    /* ---------------- 20. 不超过n的相邻质数最大间隔 ---------------- */
    {
      id: "mtp-max-prime-gap",
      title: "不超过n的相邻质数最大间隔",
      difficulty: "简单",
      fn: "max_prime_gap",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "把所有不超过 `n` 的质数按从小到大排好，求**相邻两个质数之差的最大值**。如果不超过 `n` 的质数少于 2 个，返回 0。",
      constraints: ["2 <= n <= 20000"],
      notes: ["不超过 3 的质数是 2、3，间隔 1。", "不超过 10 的质数是 2、3、5、7，相邻差是 1、2、2，最大值是 2。", "不超过 30 的质数中 23 到 29 相差 6，是最大间隔。"],
      gen: function (r, i) {
        const mode = r.int(0, 2);
        if (mode === 0) return [r.int(2, 20000)];
        if (mode === 1) return [r.int(2, 100)];
        return [r.int(15000, 20000)];
      },
      edges: [
        [3],
        [10],
        [30],
        [20000],
        [100],
        [2]
      ],
      cpp: `int max_prime_gap(int n) {
    vector<int> comp(n + 1, 0);
    comp[0] = 1;
    comp[1] = 1;
    for (int i = 2; i * i <= n; i++) {
        if (comp[i]) continue;
        for (int j = i * i; j <= n; j += i) comp[j] = 1;
    }
    int prev = -1, best = 0;
    for (int v = 2; v <= n; v++) {
        if (comp[v] != 0) continue;
        if (prev != -1) {
            int gap = v - prev;
            if (gap > best) best = gap;
        }
        prev = v;
    }
    return best;
}`,
      py: `def max_prime_gap(n):
    comp = []
    for v in range(n + 1):
        comp.append(0)
    comp[0] = 1
    comp[1] = 1
    i = 2
    while i * i <= n:
        if comp[i] == 0:
            j = i * i
            while j <= n:
                comp[j] = 1
                j += i
        i += 1
    prev = -1
    best = 0
    for v in range(2, n + 1):
        if comp[v] != 0:
            continue
        if prev != -1:
            gap = v - prev
            if gap > best:
                best = gap
        prev = v
    return best`,
      idea: ["先用筛法得到所有质数标记。", "从上到下遍历，用 `prev` 记住上一个遇到的质数，遇到新质数就算一次差值。", "所有相邻差里取最大值；质数少于两个时 `best` 保持 0。"],
      time: "O(n log log n)",
      space: "O(n)",
      methodName: "筛法后扫相邻差"
    },

    /* ---------------- 21. 判断整数是否为质数的正整数次幂 ---------------- */
    {
      id: "mtp-is-prime-power",
      title: "判断整数是否为质数的正整数次幂",
      difficulty: "中等",
      fn: "is_prime_power",
      params: [["n", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定整数 `n >= 1`，判断它能不能写成一个质数的正整数次幂，即存在质数 `p` 和正整数 `k` 使得 `n = p^k`。注意 `k = 1` 也算，所以质数本身也是质数的 1 次幂。",
      constraints: ["1 <= n <= 100000"],
      notes: ["8 = 2^3，是质数的正整数次幂。", "6 = 2 * 3，不能写成单个质数的幂。", "1 不是任何质数的正整数次幂。"],
      gen: function (r, i) {
        const mode = r.int(0, 3);
        if (mode === 0) return [r.int(1, 100000)];
        if (mode === 1) return [r.pick([2, 3, 5, 7]) ** r.int(1, 10)];
        if (mode === 2) return [r.int(2, 100)];
        return [r.pick([2, 3, 5, 7, 11]) * r.pick([2, 3, 5, 7, 11]) + r.int(1, 5)];
      },
      edges: [
        [8],
        [6],
        [1],
        [49],
        [12],
        [2],
        [1024]
      ],
      cpp: `bool is_prime_power(int n) {
    if (n < 2) return false;
    // 先判断 n 本身是不是质数：质数可以看成它自己的 1 次幂
    bool self_prime = true;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) { self_prime = false; break; }
    }
    if (self_prime) return true;
    // 再枚举质数底数 p，看 n 能不能被 p 除到只剩 1
    for (int p = 2; p * p <= n; p++) {
        bool p_prime = true;
        for (int d = 2; d * d <= p; d++) {
            if (p % d == 0) { p_prime = false; break; }
        }
        if (!p_prime) continue;
        if (n % p != 0) continue;
        int x = n;
        while (x % p == 0) x /= p;
        if (x == 1) return true;
    }
    return false;
}`,
      py: `def is_prime_power(n):
    if n < 2:
        return False
    # 先判断 n 本身是不是质数：质数可以看成它自己的 1 次幂
    self_prime = True
    d = 2
    while d * d <= n:
        if n % d == 0:
            self_prime = False
            break
        d += 1
    if self_prime:
        return True
    # 再枚举质数底数 p，看 n 能不能被 p 除到只剩 1
    p = 2
    while p * p <= n:
        p_prime = True
        d = 2
        while d * d <= p:
            if p % d == 0:
                p_prime = False
                break
            d += 1
        if p_prime and n % p == 0:
            x = n
            while x % p == 0:
                x //= p
            if x == 1:
                return True
        p += 1
    return False`,
      idea: ["质数的一次幂仍算，所以先判断 `n` 本身是不是质数，是就直接返回 `true`。", "否则枚举可能的质数底数 `p`（只需到 `sqrt(n)`），把 `n` 里所有 `p` 因子除干净。", "除完只剩 1 说明 `n` 就是 `p` 的若干次幂；所有底数都不行则返回 `false`。"],
      time: "O(sqrt(n) * sqrt(n))",
      space: "O(1)",
      methodName: "枚举质数底数"
    },

    /* ---------------- 22. 不超过n的可加质数个数 ---------------- */
    {
      id: "mtp-additive-primes",
      title: "不超过n的可加质数个数",
      difficulty: "中等",
      fn: "additive_primes",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "一个质数如果**它各位数字之和也是质数**，就称为「可加质数」。例如 23 是质数，2 + 3 = 5 也是质数，所以 23 是可加质数；11 是质数但 1 + 1 = 2，2 是质数，也是。给定 `n`，返回不超过 `n` 的可加质数个数。",
      constraints: ["1 <= n <= 3000"],
      notes: ["不超过 10 的质数 2、3、5、7 的数位和就是它们自己，都是质数，所以有 4 个。", "11 的数位和是 2（质数），所以 11 也算；不超过 20 时共有 5 个可加质数。", "不超过 50 时共有 10 个可加质数，13 因为数位和是 4 被排除。"],
      gen: function (r, i) {
        const mode = r.int(0, 2);
        if (mode === 0) return [r.int(1, 3000)];
        if (mode === 1) return [r.int(1, 100)];
        return [r.int(2500, 3000)];
      },
      edges: [
        [10],
        [20],
        [50],
        [3000],
        [100],
        [1]
      ],
      cpp: `bool is_prime_int(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}

int additive_primes(int n) {
    if (n < 2) return 0;
    vector<int> comp(n + 1, 0);
    comp[0] = 1;
    comp[1] = 1;
    for (int i = 2; i * i <= n; i++) {
        if (comp[i]) continue;
        for (int j = i * i; j <= n; j += i) comp[j] = 1;
    }
    int cnt = 0;
    for (int p = 2; p <= n; p++) {
        if (comp[p] != 0) continue;
        // 求各位数字之和再判断是否为质数
        int sum = 0, t = p;
        while (t > 0) {
            sum += t % 10;
            t /= 10;
        }
        if (is_prime_int(sum)) cnt++;
    }
    return cnt;
}`,
      py: `def is_prime_int(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True


def additive_primes(n):
    if n < 2:
        return 0
    comp = []
    for v in range(n + 1):
        comp.append(0)
    comp[0] = 1
    comp[1] = 1
    i = 2
    while i * i <= n:
        if comp[i] == 0:
            j = i * i
            while j <= n:
                comp[j] = 1
                j += i
        i += 1
    cnt = 0
    for p in range(2, n + 1):
        if comp[p] != 0:
            continue
        # 求各位数字之和再判断是否为质数
        s = 0
        t = p
        while t > 0:
            s += t % 10
            t //= 10
        if is_prime_int(s):
            cnt += 1
    return cnt`,
      idea: ["先用筛法找出不超过 `n` 的所有质数。", "对每个质数求它的各位数字之和，数字和很小（最多二十几），用试除法判质数即可。", "数字和也是质数时计数器加一。"],
      time: "O(n log log n + 质数个数 * log n)",
      space: "O(n)",
      methodName: "筛法 + 数位和判定"
    },

    /* ---------------- 23. 不超过n的回文质数个数 ---------------- */
    {
      id: "mtp-palindromic-primes",
      title: "不超过n的回文质数个数",
      difficulty: "中等",
      fn: "palindromic_primes",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "回文质数是指既是质数、从左往右读和从右往左读又一样的数，例如 11、101、131。给定 `n`，返回不超过 `n` 的回文质数个数。",
      constraints: ["1 <= n <= 20000"],
      notes: ["不超过 20 的回文质数有 2、3、5、7、11，共 5 个。", "23 是质数但反过来是 32，不是回文数，不算。", "101 正反读都是 101 且是质数，算一个。"],
      gen: function (r, i) {
        const mode = r.int(0, 2);
        if (mode === 0) return [r.int(1, 20000)];
        if (mode === 1) return [r.int(1, 200)];
        return [r.int(15000, 20000)];
      },
      edges: [
        [20],
        [100],
        [500],
        [20000],
        [1],
        [10]
      ],
      cpp: `int palindromic_primes(int n) {
    if (n < 2) return 0;
    vector<int> comp(n + 1, 0);
    comp[0] = 1;
    comp[1] = 1;
    for (int i = 2; i * i <= n; i++) {
        if (comp[i]) continue;
        for (int j = i * i; j <= n; j += i) comp[j] = 1;
    }
    int cnt = 0;
    for (int p = 2; p <= n; p++) {
        if (comp[p] != 0) continue;
        // 把数字反着拼出来，和原数比是否相同
        int rev = 0, t = p;
        while (t > 0) {
            rev = rev * 10 + t % 10;
            t /= 10;
        }
        if (rev == p) cnt++;
    }
    return cnt;
}`,
      py: `def palindromic_primes(n):
    if n < 2:
        return 0
    comp = []
    for v in range(n + 1):
        comp.append(0)
    comp[0] = 1
    comp[1] = 1
    i = 2
    while i * i <= n:
        if comp[i] == 0:
            j = i * i
            while j <= n:
                comp[j] = 1
                j += i
        i += 1
    cnt = 0
    for p in range(2, n + 1):
        if comp[p] != 0:
            continue
        # 把数字反着拼出来，和原数比是否相同
        rev = 0
        t = p
        while t > 0:
            rev = rev * 10 + t % 10
            t //= 10
        if rev == p:
            cnt += 1
    return cnt`,
      idea: ["先筛出不超过 `n` 的所有质数。", "判断回文可以用整数反转：把每位数字倒着拼成一个新数，和新数比较是否相等。", "既是质数又是回文数时计数加一。"],
      time: "O(n log log n + 质数个数 * log n)",
      space: "O(n)",
      methodName: "筛法 + 整数反转"
    },

    /* ---------------- 24. 区间内相邻质数的最小间隔 ---------------- */
    {
      id: "mtp-min-prime-gap-in-range",
      title: "区间内相邻质数的最小间隔",
      difficulty: "中等",
      fn: "min_prime_gap_in_range",
      params: [["lo", "int"], ["hi", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定闭区间 `[lo, hi]`，把区间内的质数按从小到大排好，求**相邻两个质数之差的最小值**。如果区间内质数少于 2 个，返回 `-1`。",
      constraints: ["1 <= lo <= hi <= 30000"],
      notes: ["[10, 20] 里的质数是 11、13、17、19，相邻差是 2、4、2，最小是 2。", "[4, 4] 里没有质数，返回 -1。", "[2, 3] 里只有两个质数，差是 1。"],
      gen: function (r, i) {
        const lo = r.int(1, 15000);
        const hi = Math.min(30000, lo + r.int(0, 15000));
        return [lo, hi];
      },
      edges: [
        [10, 20],
        [4, 4],
        [2, 3],
        [1, 30000],
        [2, 10],
        [100, 110]
      ],
      cpp: `int min_prime_gap_in_range(int lo, int hi) {
    vector<int> comp(hi + 1, 0);
    comp[0] = 1;
    comp[1] = 1;
    for (int i = 2; i * i <= hi; i++) {
        if (comp[i]) continue;
        for (int j = i * i; j <= hi; j += i) comp[j] = 1;
    }
    int prev = -1, best = -1;
    for (int v = lo; v <= hi; v++) {
        if (comp[v] != 0) continue;
        if (prev != -1) {
            int gap = v - prev;
            if (best == -1 || gap < best) best = gap;
        }
        prev = v;
    }
    return best;
}`,
      py: `def min_prime_gap_in_range(lo, hi):
    comp = []
    for v in range(hi + 1):
        comp.append(0)
    comp[0] = 1
    comp[1] = 1
    i = 2
    while i * i <= hi:
        if comp[i] == 0:
            j = i * i
            while j <= hi:
                comp[j] = 1
                j += i
        i += 1
    prev = -1
    best = -1
    for v in range(lo, hi + 1):
        if comp[v] != 0:
            continue
        if prev != -1:
            gap = v - prev
            if best == -1 or gap < best:
                best = gap
        prev = v
    return best`,
      idea: ["先用筛法把 `0` 到 `hi` 的质数标出来（区间下界从 `lo` 开始扫）。", "在 `[lo, hi]` 内从上到下扫，用 `prev` 记住上一个质数，遇到新质数就更新最小间隔。", "一个质数都没遇到或者只有一个时，`best` 保持 `-1`。"],
      time: "O(hi log log hi)",
      space: "O(hi)",
      methodName: "筛法后扫相邻差"
    },

    /* ---------------- 25. 整数的最小质因数 ---------------- */
    {
      id: "mtp-smallest-prime-factor",
      title: "整数的最小质因数",
      difficulty: "简单",
      fn: "smallest_prime_factor",
      params: [["n", "int"]],
      ret: "int",
      cases: 32,
      intro: "返回整数 `n >= 2` 的**最小质因数**。如果 `n` 本身是质数，那么它的最小质因数就是它自己。",
      constraints: ["2 <= n <= 10000000"],
      notes: ["12 = 2 * 2 * 3，最小质因数是 2。", "7 是质数，最小质因数是它自己 7。", "9 = 3 * 3，最小质因数是 3。"],
      gen: function (r, i) {
        const mode = r.int(0, 4);
        if (mode === 0) return [r.int(2, 10000000)];
        if (mode === 1) return [r.int(2, 1000)];
        if (mode === 2) return [2 * r.int(1, 5000000)];
        if (mode === 3) { const k = r.int(2, 3162); return [k * k]; }
        return [r.int(5000000, 10000000)];
      },
      edges: [
        [12],
        [7],
        [9],
        [2],
        [9999991],
        [1000000]
      ],
      cpp: `int smallest_prime_factor(int n) {
    // 从 2 开始试除，第一个能整除 n 的数一定是质数，也就是最小质因数
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return d;
    }
    // 没有不超过 sqrt(n) 的因数，说明 n 本身是质数
    return n;
}`,
      py: `def smallest_prime_factor(n):
    # 从 2 开始试除，第一个能整除 n 的数一定是质数，也就是最小质因数
    d = 2
    while d * d <= n:
        if n % d == 0:
            return d
        d += 1
    # 没有不超过 sqrt(n) 的因数，说明 n 本身是质数
    return n`,
      idea: ["从 2 开始逐个试除，第一个能整除 `n` 的 `d` 就是最小质因数。", "之所以不用关心 `d` 是不是质数：如果 `d` 是合数，它更小的质因数会更早整除 `n`。", "试到 `sqrt(n)` 都没有因数，说明 `n` 是质数，答案就是 `n` 自己。"],
      time: "O(sqrt(n))",
      space: "O(1)",
      methodName: "从小到大试除"
    }
  ]
};
