/* 喵站 · 题库 spec · 二分查找 · 二分答案求最小（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这一份全是「猜一个答案，再检查这个答案可不可行」：
 * 最小覆盖半径、最小速度 / 最少天数、最小容量、最小化最大值，以及各种带条件的最优值。
 * 每题都是「可行性关于答案单调」的结构，所以参考解统一用二分答案 + 一次可行性判定。
 */
const TOPIC = "二分查找";

/* n 个互不相同的整数，升序返回（值域 [lo, hi] 要装得下） */
function sortedDistinct(r, n, lo, hi) {
  const used = new Set();
  const out = [];
  while (out.length < n) {
    const v = r.int(lo, hi);
    if (!used.has(v)) { used.add(v); out.push(v); }
  }
  out.sort(function (a, b) { return a - b; });
  return out;
}

/* 生成一个「可行答案不会太难找」的小规模随机数组 */
function randArr(r, n, lo, hi) {
  const out = [];
  for (let k = 0; k < n; k++) out.push(r.int(lo, hi));
  return out;
}

function sumOf(a) { let s = 0; for (let k = 0; k < a.length; k++) s += a[k]; return s; }

module.exports = {
  topic: TOPIC,
  problems: [
    /* ---------------- 1. 加热器的最小覆盖半径 ---------------- */
    {
      id: "bm-heater-radius",
      title: "加热器的最小覆盖半径",
      difficulty: "中等",
      fn: "heater_min_radius",
      params: [["houses", "int[]"], ["heaters", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "在一条直线上有若干房子 `houses` 和若干加热器 `heaters`（位置都互不相同，数组按坐标升序给出）。每个加热器可以覆盖与它距离不超过 `r` 的所有房子。求能让**所有房子**都被覆盖的最小整数半径 `r`。",
      constraints: ["1 <= houses.length, heaters.length <= 100", "0 <= houses[i], heaters[i] <= 1000", "houses 与 heaters 都严格递增"],
      notes: ["加热器在 2，左右两边的房子 1 和 3 都恰好差 1，半径 1 就够。", "房子位置正好都有加热器，半径 0 即可。", "只有一台加热器在 5，两栋房子各差 5，半径是 5。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const m = r.int(1, 60);
        return [sortedDistinct(r, n, 0, 1000), sortedDistinct(r, m, 0, 1000)];
      },
      edges: [
        [[1, 2, 3], [2]],
        [[1, 5], [1, 5]],
        [[0, 10], [5]],
        [[1, 2, 3, 4, 5], [3]],
        [[10], [3]],
        [[1, 10], [4, 7]]
      ],
      cpp: `int heater_min_radius(vector<int>& houses, vector<int>& heaters) {
    // 对半径 r 二分：判定「每个房子附近 r 内都有加热器」
    int n = (int)houses.size(), m = (int)heaters.size();
    int lo = 0, hi = 1000;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        bool ok = true;
        int j = 0;                       // 双指针：heaters 也是升序的
        for (int i = 0; i < n; i++) {
            while (j + 1 < m) {
                int d1 = heaters[j + 1] - houses[i], d0 = heaters[j] - houses[i];
                if (d1 < 0) d1 = -d1;
                if (d0 < 0) d0 = -d0;
                if (d1 <= d0) j++;
                else break;
            }
            int d = heaters[j] - houses[i];
            if (d < 0) d = -d;
            if (d > mid) { ok = false; break; }
        }
        if (ok) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def heater_min_radius(houses, heaters):
    # 对半径 r 二分：判定「每个房子附近 r 内都有加热器」
    n, m = len(houses), len(heaters)
    lo, hi = 0, 1000
    while lo < hi:
        mid = (lo + hi) // 2
        ok = True
        j = 0                        # 双指针：heaters 也是升序的
        for i in range(n):
            while j + 1 < m:
                if abs(heaters[j + 1] - houses[i]) <= abs(heaters[j] - houses[i]):
                    j += 1
                else:
                    break
            if abs(heaters[j] - houses[i]) > mid:
                ok = False
                break
        if ok:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["答案半径越大越容易覆盖，关于 `r` 单调，所以可以二分半径。", "判定时用双指针：对每个房子，让加热器指针挪到离它最近的那台，再看距离是否不超过 `r`。", "第一个可行的半径就是答案。"],
      time: "O((n + m) log C)",
      space: "O(1)",
      methodName: "二分半径 + 双指针判定"
    },

    /* ---------------- 2. 连锁引爆所有炸弹的最小半径 ---------------- */
    {
      id: "bm-bomb-chain-radius",
      title: "连锁引爆所有炸弹的最小半径",
      difficulty: "困难",
      fn: "bomb_chain_radius",
      params: [["bombs", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "平面上有若干炸弹，`bombs[i] = [x, y]`。先引爆 0 号炸弹，爆炸半径 `r` 内（曼哈顿距离不超过 `r`）的炸弹会被引燃，被引燃的炸弹又会以同样半径继续引燃其他炸弹。求能**连锁引爆全部炸弹**的最小整数半径 `r`。",
      constraints: ["1 <= bombs.length <= 100", "0 <= bombs[i][0], bombs[i][1] <= 30", "bombs 中坐标互不相同"],
      notes: ["0 号先引爆 1 号，1 号再引爆 2 号，半径 2 就够。", "只有一枚炸弹，半径 0。", "两枚炸弹曼哈顿距离是 10，半径要 10。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const used = new Set();
        const bombs = [];
        while (bombs.length < n) {
          const x = r.int(0, 30), y = r.int(0, 30);
          const key = x * 100 + y;
          if (used.has(key)) continue;
          used.add(key);
          bombs.push([x, y]);
        }
        return [bombs];
      },
      edges: [
        [[[0, 0], [1, 0], [3, 0]]],
        [[[0, 0]]],
        [[[0, 0], [5, 5]]],
        [[[0, 0], [2, 0], [1, 1]]],
        [[[0, 0], [0, 3], [0, 6]]]
      ],
      cpp: `int bomb_chain_radius(vector<vector<int>>& bombs) {
    // 对半径 r 二分：判定「从 0 号出发能不能连锁到所有炸弹」
    int n = (int)bombs.size();
    int lo = 0, hi = 60;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        vector<int> vis(n, 0), stack;
        stack.push_back(0);
        vis[0] = 1;
        int head = 0, reached = 1;
        while (head < (int)stack.size()) {
            int u = stack[head];
            head++;
            for (int v = 0; v < n; v++) {
                if (vis[v]) continue;
                int dx = bombs[u][0] - bombs[v][0];
                int dy = bombs[u][1] - bombs[v][1];
                if (dx < 0) dx = -dx;
                if (dy < 0) dy = -dy;
                if (dx + dy <= mid) {
                    vis[v] = 1;
                    reached++;
                    stack.push_back(v);
                }
            }
        }
        if (reached == n) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def bomb_chain_radius(bombs):
    # 对半径 r 二分：判定「从 0 号出发能不能连锁到所有炸弹」
    n = len(bombs)
    lo, hi = 0, 60
    while lo < hi:
        mid = (lo + hi) // 2
        vis = [0] * n
        stack = [0]
        vis[0] = 1
        head = 0
        while head < len(stack):
            u = stack[head]
            head += 1
            for v in range(n):
                if vis[v]:
                    continue
                if abs(bombs[u][0] - bombs[v][0]) + abs(bombs[u][1] - bombs[v][1]) <= mid:
                    vis[v] = 1
                    stack.append(v)
        if len(stack) == n:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["半径越大能连到的炸弹越多，答案关于半径单调，可以二分。", "判定时从 0 号炸弹出发做一次栈式遍历：曼哈顿距离不超过 `r` 的未访问炸弹都入栈。", "能访问到全部 `n` 枚炸弹就说明半径可行。"],
      time: "O(n^2 log C)",
      space: "O(n)",
      methodName: "二分半径 + 连通性判定"
    },

    /* ---------------- 3. 基站覆盖所有房屋的最小半径 ---------------- */
    {
      id: "bm-base-station-radius",
      title: "用k个基站覆盖所有房屋的最小半径",
      difficulty: "中等",
      fn: "base_station_radius",
      params: [["houses", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "一条直线上有若干房子，位置在升序数组 `houses` 里。可以架设 `k` 个基站，每个基站可以放在任意位置，覆盖范围是一个半径 `r` 的连续区间。求能让所有房子都被覆盖的最小整数半径 `r`。",
      constraints: ["1 <= houses.length <= 100", "0 <= houses[i] <= 1000", "houses 严格递增", "1 <= k <= houses.length"],
      notes: ["1 个基站要覆盖 1 到 3，半径 1 的区间 [1,3] 正好够。", "2 个基站可以每个覆盖一栋房子，半径 0。", "两栋房子相距 99，一个基站的半径至少要 50。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        return [sortedDistinct(r, n, 0, 1000), r.int(1, n)];
      },
      edges: [
        [[1, 2, 3], 1],
        [[1, 2, 3], 2],
        [[1, 100], 1],
        [[1, 2, 3, 4, 5], 2],
        [[5], 1],
        [[1, 4, 9], 2]
      ],
      cpp: `int base_station_radius(vector<int>& houses, int k) {
    // 对半径 r 二分：判定「用不超过 k 个长度 2r 的区间盖住所有房子」
    int n = (int)houses.size();
    int lo = 0, hi = houses[n - 1] - houses[0];
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        int used = 0, i = 0;
        while (i < n) {
            int reach = houses[i] + 2 * mid;   // 贪心：区间左端贴住最左边的未覆盖房子
            used++;
            while (i < n && houses[i] <= reach) i++;
        }
        if (used <= k) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def base_station_radius(houses, k):
    # 对半径 r 二分：判定「用不超过 k 个长度 2r 的区间盖住所有房子」
    n = len(houses)
    lo, hi = 0, houses[-1] - houses[0]
    while lo < hi:
        mid = (lo + hi) // 2
        used = 0
        i = 0
        while i < n:
            reach = houses[i] + 2 * mid   # 贪心：区间左端贴住最左边的未覆盖房子
            used += 1
            while i < n and houses[i] <= reach:
                i += 1
        if used <= k:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["半径越大需要的基站越少，答案单调，可以二分半径。", "判定用贪心：每次把区间左端点放在最左边还没被覆盖的房子上，这样这一段能尽量往右盖。", "数出需要的区间个数，不超过 `k` 即可行。"],
      time: "O(n log C)",
      space: "O(1)",
      methodName: "二分半径 + 贪心覆盖"
    },

    /* ---------------- 4. 覆盖至少 m 个点的最小半径 ---------------- */
    {
      id: "bm-cover-points-radius",
      title: "覆盖至少m个点的最小半径",
      difficulty: "中等",
      fn: "cover_points_radius",
      params: [["nums", "int[]"], ["m", "int"]],
      ret: "int",
      cases: 32,
      intro: "数轴上有若干点，位置在升序数组 `nums` 里。可以放一个半径为 `r` 的覆盖区间（长度 `2r`，中心任意）。求能覆盖**至少 `m` 个点**的最小整数半径 `r`。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 1000", "nums 严格递增", "1 <= m <= nums.length"],
      notes: ["要盖住 1、2、3 三个点，区间长度至少 2，半径 1。", "两个点相差 9，半径至少 5。", "只有 1 个点时半径可以是 0。"],
      gen: function (r, i) {
        const n = r.int(2, 80);
        return [sortedDistinct(r, n, 0, 1000), r.int(1, n)];
      },
      edges: [
        [[1, 2, 3, 4, 5], 3],
        [[1, 10, 20], 2],
        [[1, 2, 3], 3],
        [[5], 1],
        [[1, 4, 7, 10], 3]
      ],
      cpp: `int cover_points_radius(vector<int>& nums, int m) {
    // 对半径 r 二分：判定「存在长度 2r 的区间盖住至少 m 个点」
    int n = (int)nums.size();
    int lo = 0, hi = (nums[n - 1] - nums[0] + 1) / 2;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        bool ok = false;
        int i = 0;
        for (int j = 0; j < n; j++) {
            while (nums[j] - nums[i] > 2 * mid) i++;
            if (j - i + 1 >= m) { ok = true; break; }
        }
        if (ok) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def cover_points_radius(nums, m):
    # 对半径 r 二分：判定「存在长度 2r 的区间盖住至少 m 个点」
    n = len(nums)
    lo, hi = 0, (nums[-1] - nums[0] + 1) // 2
    while lo < hi:
        mid = (lo + hi) // 2
        ok = False
        i = 0
        for j in range(n):
            while nums[j] - nums[i] > 2 * mid:
                i += 1
            if j - i + 1 >= m:
                ok = True
                break
        if ok:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["半径越大越容易盖住足够多的点，答案单调。", "判定时用滑动窗口：右端点扫一遍，左端点缩到窗口跨度不超过 `2r`，窗口长度就是能盖住的点数。", "只要某次窗口长度达到 `m` 就说明半径可行。"],
      time: "O(n log C)",
      space: "O(1)",
      methodName: "二分半径 + 滑动窗口"
    },

    /* ---------------- 5. 拆分袋子后的最小球数上限 ---------------- */
    {
      id: "bm-ball-bag-limit",
      title: "拆分袋子后的最小球数上限",
      difficulty: "中等",
      fn: "ball_bag_limit",
      params: [["balls", "int[]"], ["max_ops", "int"]],
      ret: "int",
      cases: 32,
      intro: "有若干袋子，第 `i` 个袋子里有 `balls[i]` 个球。每次操作可以选一个球数大于 1 的袋子，把它拆成两个袋子（两袋球数加起来等于原袋）。最多操作 `max_ops` 次，求操作后**单个袋子最多有多少个球**的最小可能值。",
      constraints: ["1 <= balls.length <= 100", "1 <= balls[i] <= 100", "0 <= max_ops <= 100"],
      notes: ["球数 7 和 17 两个袋子，2 次操作可以把 17 拆到每袋 7，上限 7。", "只有 1 个球，不需要操作，上限 1。", "2、4、8 三个袋子用 4 次操作后单袋最多 2 个。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        return [randArr(r, n, 1, 100), r.int(0, 30)];
      },
      edges: [
        [[7, 17], 2],
        [[1], 0],
        [[2, 4, 8], 4],
        [[9, 9], 0],
        [[100], 10]
      ],
      cpp: `int ball_bag_limit(vector<int>& balls, int max_ops) {
    // 对上限 x 二分：把 b 个球拆到每袋不超过 x，需要 ceil(b/x)-1 次操作
    int maxv = 0;
    for (int b : balls) if (b > maxv) maxv = b;
    int lo = 1, hi = maxv;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        long long ops = 0;
        for (int b : balls) ops += (b - 1) / mid;   // ceil(b/mid) - 1
        if (ops <= max_ops) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def ball_bag_limit(balls, max_ops):
    # 对上限 x 二分：把 b 个球拆到每袋不超过 x，需要 ceil(b/x)-1 次操作
    lo, hi = 1, max(balls)
    while lo < hi:
        mid = (lo + hi) // 2
        ops = 0
        for b in balls:
            ops += (b - 1) // mid   # ceil(b/mid) - 1
        if ops <= max_ops:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["上限越大需要的操作越少，答案单调。", "对一个上限 `x`，每个袋子要拆成 `ceil(b/x)` 袋，需要 `ceil(b/x)-1` 次操作。", "总操作数不超过 `max_ops` 就可行，二分找最小可行上限。"],
      time: "O(n log C)",
      space: "O(1)",
      methodName: "二分上限 + 求和判定"
    },

    /* ---------------- 6. 分发商品的最小最大商店负载 ---------------- */
    {
      id: "bm-store-max-load",
      title: "分发商品的最小最大商店负载",
      difficulty: "困难",
      fn: "store_max_load",
      params: [["amounts", "int[]"], ["stores", "int"]],
      ret: "int",
      cases: 32,
      intro: "有若干种商品，第 `i` 种有 `amounts[i]` 件。要把它们分给 `stores` 个商店：同一种商品必须整批放在**同一个**商店（不同商品可以放同一家），求所有商店里**单个商店最多拿到多少件**的最小可能值。",
      constraints: ["1 <= amounts.length <= 100", "1 <= amounts[i] <= 100", "1 <= stores <= 100"],
      notes: ["3 种商品各有 6 件，4 家商店：一种商品占一家，最多 6 件。", "只有 1 种 1 件商品，上限 1。", "10 件和 10 件分给 1 家商店，上限 20。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        return [randArr(r, n, 1, 100), r.int(1, Math.max(1, n))];
      },
      edges: [
        [[6, 6, 6], 4],
        [[1], 1],
        [[10, 10], 1],
        [[3, 7], 2],
        [[2, 2, 2], 2]
      ],
      cpp: `int store_max_load(vector<int>& amounts, int stores) {
    // 对商店负载上限 x 二分：每种商品占 ceil(a/x) 家商店，总占用量不能超过商店数
    int maxv = 0;
    for (int a : amounts) if (a > maxv) maxv = a;
    int lo = 1, hi = maxv;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        long long need = 0;
        for (int a : amounts) need += (a + mid - 1) / mid;
        if (need <= stores) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def store_max_load(amounts, stores):
    # 对商店负载上限 x 二分：每种商品占 ceil(a/x) 家商店，总占用量不能超过商店数
    lo, hi = 1, max(amounts)
    while lo < hi:
        mid = (lo + hi) // 2
        need = 0
        for a in amounts:
            need += (a + mid - 1) // mid
        if need <= stores:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["上限越大，每种商品占用的商店越少，答案单调。", "上限为 `x` 时，一种 `a` 件的商品会被拆成 `ceil(a/x)` 份放到不同商店（同一种商品允许拆开分到多家商店，但每份不能超过上限）。", "所有商品占用的商店总数不超过 `stores` 即可行。"],
      time: "O(n log C)",
      space: "O(1)",
      methodName: "二分负载上限"
    },

    /* ---------------- 7. 完成全部班次的最少总时间 ---------------- */
    {
      id: "bm-trip-total-time",
      title: "完成全部班次的最少总时间",
      difficulty: "中等",
      fn: "trip_total_time",
      params: [["times", "int[]"], ["total_trips", "int"]],
      ret: "long long",
      cases: 32,
      intro: "有若干辆班车，第 `i` 辆车跑一趟需要 `times[i]` 分钟。每辆车在这段时间内会不停地往返跑。求至少跑完 `total_trips` 趟所需的最少总分钟数。",
      constraints: ["1 <= times.length <= 50", "1 <= times[i] <= 100", "1 <= total_trips <= 100"],
      notes: ["三辆车分别 1、2、3 分钟一趟，3 分钟时一共跑了 3+1+1=5 趟，正好够。", "只有一辆 5 分钟一趟的车，跑 1 趟要 5 分钟。", "只有一个班次需求，1 分钟一趟的车 1 分钟就够。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        return [randArr(r, n, 1, 100), r.int(1, 100)];
      },
      edges: [
        [[1, 2, 3], 5],
        [[5], 1],
        [[1], 10],
        [[2, 3], 4],
        [[4, 4], 3]
      ],
      cpp: `long long trip_total_time(vector<int>& times, int total_trips) {
    // 对时间 T 二分：每辆车能跑 floor(T/t) 趟，加起来不少于 total_trips 即可
    int minv = times[0];
    for (int t : times) if (t < minv) minv = t;
    long long lo = 1, hi = (long long)total_trips * minv;
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        long long done = 0;
        for (int t : times) done += mid / t;
        if (done >= total_trips) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def trip_total_time(times, total_trips):
    # 对时间 T 二分：每辆车能跑 floor(T/t) 趟，加起来不少于 total_trips 即可
    lo, hi = 1, total_trips * min(times)
    while lo < hi:
        mid = (lo + hi) // 2
        done = 0
        for t in times:
            done += mid // t
        if done >= total_trips:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["时间越长能跑的班次越多，答案单调。", "给定时间 `T`，一辆 `t` 分钟一趟的车能跑 `floor(T/t)` 趟，所有车加起来就是总趟数。", "总趟数达到 `total_trips` 就是可行，二分最小时间；答案可能较大用 `long long`。"],
      time: "O(n log C)",
      space: "O(1)",
      methodName: "二分时间"
    },

    /* ---------------- 8. 偷到至少 k 间房的最小能力 ---------------- */
    {
      id: "bm-robber-capability",
      title: "偷到至少k间房的最小能力",
      difficulty: "困难",
      fn: "robber_capability",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "一条街上的房子按顺序排列，第 `i` 间房里有 `nums[i]` 元。小偷的能力值为 `c` 时只能偷金额不超过 `c` 的房子，并且不能偷相邻的两间。求能偷到**至少 `k` 间房**所需的最小能力值 `c`。",
      constraints: ["1 <= nums.length <= 100", "1 <= nums[i] <= 100", "1 <= k <= (nums.length + 1) / 2"],
      notes: ["能力 2 时可以偷第 0、2 间（金额都是 2），正好 2 间。", "只有 1 间房，能力要等于它的金额 5。", "能力 2 时 4 间房都是 2，最多偷 2 间。"],
      gen: function (r, i) {
        const n = r.int(1, 80);
        return [randArr(r, n, 1, 100), r.int(1, Math.floor((n + 1) / 2))];
      },
      edges: [
        [[2, 3, 2], 2],
        [[5], 1],
        [[2, 2, 2, 2], 2],
        [[1, 10, 1, 10, 1], 2],
        [[5, 1, 5], 2]
      ],
      cpp: `int robber_capability(vector<int>& nums, int k) {
    // 对能力 c 二分：只能偷金额 <= c 的房子，求不相邻最多能偷几间（01 打家劫舍 DP）
    int minv = nums[0], maxv = nums[0];
    for (int v : nums) { if (v < minv) minv = v; if (v > maxv) maxv = v; }
    int lo = minv, hi = maxv;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        int prev2 = 0, prev1 = 0;   // 隔一间 / 不多于当前这一间 的最多间数
        for (int v : nums) {
            int cur = prev1;
            if (v <= mid && prev2 + 1 > cur) cur = prev2 + 1;
            prev2 = prev1;
            prev1 = cur;
        }
        if (prev1 >= k) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def robber_capability(nums, k):
    # 对能力 c 二分：只能偷金额 <= c 的房子，求不相邻最多能偷几间（01 打家劫舍 DP）
    lo, hi = min(nums), max(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        prev2 = prev1 = 0   # 隔一间 / 不多于当前这一间 的最多间数
        for v in nums:
            cur = prev1
            if v <= mid and prev2 + 1 > cur:
                cur = prev2 + 1
            prev2, prev1 = prev1, cur
        if prev1 >= k:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["能力越高能偷的房子越多，答案单调。", "给定能力 `c`，能做的是「只考虑金额不超过 `c` 的房子，在不偷相邻的前提下最多能偷几间」，用打家劫舍的一维 DP 求。", "最多间数达到 `k` 即能力可行，二分最小能力。"],
      time: "O(n log C)",
      space: "O(1)",
      methodName: "二分能力 + 打家劫舍判定"
    },

    /* ---------------- 9. 选出 p 对的最小最大差值 ---------------- */
    {
      id: "bm-pair-max-diff",
      title: "选出p对的最小最大差值",
      difficulty: "困难",
      fn: "pair_max_diff",
      params: [["nums", "int[]"], ["p", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`，要从中选出 `p` 对互不重叠的下标（共 `2p` 个元素），一对的「差值」是两数之差的绝对值，一对的「代价」是两数之差。求所有选法中**最大代价**的最小可能值。",
      constraints: ["1 <= nums.length <= 100", "2p <= nums.length", "0 <= nums[i] <= 1000", "1 <= p <= nums.length / 2"],
      notes: ["排序后 (1,2) 差 1、(7,10) 差 3，最大代价 3。", "排序后相邻配对 (1,2)、(3,4)，最大代价 1。", "四个数都相同，最大代价 0。"],
      gen: function (r, i) {
        const n = r.int(2, 80);
        return [randArr(r, n, 0, 1000), r.int(1, Math.floor(n / 2))];
      },
      edges: [
        [[10, 1, 2, 7], 2],
        [[4, 2, 1, 3], 2],
        [[5, 5, 5, 5], 2],
        [[1, 100, 2, 101], 2],
        [[1, 2], 1]
      ],
      cpp: `int pair_max_diff(vector<int>& nums, int p) {
    // 对最大代价 x 二分：排序后贪心，能凑够 p 对相邻差值不超过 x 的数对即可行
    vector<int> a = nums;
    sort(a.begin(), a.end());
    int n = (int)a.size();
    int lo = 0, hi = a[n - 1] - a[0];
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        int cnt = 0, i = 0;
        while (i + 1 < n) {
            if (a[i + 1] - a[i] <= mid) { cnt++; i += 2; }
            else i++;
        }
        if (cnt >= p) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def pair_max_diff(nums, p):
    # 对最大代价 x 二分：排序后贪心，能凑够 p 对相邻差值不超过 x 的数对即可行
    a = sorted(nums)
    n = len(a)
    lo, hi = 0, a[-1] - a[0]
    while lo < hi:
        mid = (lo + hi) // 2
        cnt = 0
        i = 0
        while i + 1 < n:
            if a[i + 1] - a[i] <= mid:
                cnt += 1
                i += 2
            else:
                i += 1
        if cnt >= p:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["最大代价越小越难凑够 `p` 对，答案单调。", "排序后最优方案一定是相邻元素配对，于是判定变成：从左往右贪心，能配就配，数能配出几对。", "对数达到 `p` 即代价上限可行。"],
      time: "O(n log n + n log C)",
      space: "O(n)",
      methodName: "二分代价 + 排序后贪心配对"
    },

    /* ---------------- 10. 跳过若干元素后的最小最大相邻差 ---------------- */
    {
      id: "bm-skip-adjacent-gap",
      title: "跳过若干元素后的最小最大相邻差",
      difficulty: "中等",
      fn: "skip_adjacent_gap",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个严格递增的整数数组 `nums`。最多可以删除 `k` 个元素，剩下元素按原顺序排列，求剩下序列里**相邻元素差的最大值**的最小可能值。如果删得只剩一个元素，最大相邻差记为 0。",
      constraints: ["2 <= nums.length <= 100", "0 <= nums[i] <= 1000", "nums 严格递增", "0 <= k <= nums.length - 1"],
      notes: ["删掉 1 或 9 后剩下 3、8、10 或 1、3、8，最大间隔都能降到 5。", "不删元素时两个间隔都是 1。", "删掉 5 后剩 1、9，间隔 8，不如删 1 剩 5、9。"],
      gen: function (r, i) {
        const n = r.int(2, 60);
        return [sortedDistinct(r, n, 0, 1000), r.int(0, n - 1)];
      },
      edges: [
        [[1, 3, 8, 10], 1],
        [[1, 2, 3], 0],
        [[1, 5, 9], 1],
        [[1, 2], 0],
        [[1, 4, 7], 2],
        [[5, 10], 1]
      ],
      cpp: `int skip_adjacent_gap(vector<int>& nums, int k) {
    // 对最大相邻差 x 二分：贪心保留，能保留的相邻差都不超过 x 时删掉的元素不超过 k 即可行
    int n = (int)nums.size();
    int lo = 0, hi = nums[n - 1] - nums[0];
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        int prev = nums[0], removed = 0;
        for (int i = 1; i < n; i++) {
            if (nums[i] - prev > mid) removed++;
            else prev = nums[i];
        }
        if (removed <= k) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def skip_adjacent_gap(nums, k):
    # 对最大相邻差 x 二分：贪心保留，能保留的相邻差都不超过 x 时删掉的元素不超过 k 即可行
    n = len(nums)
    lo, hi = 0, nums[-1] - nums[0]
    while lo < hi:
        mid = (lo + hi) // 2
        prev = nums[0]
        removed = 0
        for i in range(1, n):
            if nums[i] - prev > mid:
                removed += 1
            else:
                prev = nums[i]
        if removed <= k:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["最大相邻差越小越难做到，答案单调。", "判定时贪心：从第一个元素开始尽量往后保留，只有「与上一个保留元素之差超过 x」时才删掉当前元素。", "这样留下的元素相邻差都合法，且删得最少；删掉的个数不超过 `k` 就可行。"],
      time: "O(n log C)",
      space: "O(1)",
      methodName: "二分间隔 + 贪心保留"
    },

    /* ---------------- 11. 网格路径的最小体力消耗 ---------------- */
    {
      id: "bm-grid-effort",
      title: "网格路径的最小体力消耗",
      difficulty: "困难",
      fn: "grid_effort",
      params: [["heights", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个 `rows x cols` 的高度矩阵 `heights`。从左上角走到右下角，每次只能上下左右走一格。一条路径的体力消耗定义为路径上**相邻两格高度差的绝对值的最大值**。求所有路径中体力消耗的最小值。",
      constraints: ["1 <= rows, cols <= 8", "0 <= heights[i][j] <= 100"],
      notes: ["先到 (0,1) 再到 (1,1)，高度变化 1 和 2，消耗 2。", "只有一个格子，不用移动，消耗 0。", "直接走上一行差 100，绕下面的 0 差 0，消耗 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, 0, 100)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[5]]],
        [[[1, 10], [10, 1]]],
        [[[0, 100], [0, 0]]],
        [[[0, 1, 2], [1, 2, 3], [2, 3, 4]]]
      ],
      cpp: `int grid_effort(vector<vector<int>>& heights) {
    // 对体力消耗 x 二分：判定「只走高度差不超过 x 的边能否从左上走到右下」
    int R = (int)heights.size(), C = (int)heights[0].size();
    int lo = 0, hi = 100;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        int total = R * C;
        vector<int> vis(total, 0);
        vector<int> qr;
        vector<int> qc;
        qr.push_back(0);
        qc.push_back(0);
        vis[0] = 1;
        int head = 0;
        while (head < (int)qr.size()) {
            int r = qr[head], c = qc[head];
            head++;
            for (int d = 0; d < 4; d++) {
                int nr = r, nc = c;
                if (d == 0) nr = r + 1;
                if (d == 1) nr = r - 1;
                if (d == 2) nc = c + 1;
                if (d == 3) nc = c - 1;
                if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
                if (vis[nr * C + nc]) continue;
                int diff = heights[nr][nc] - heights[r][c];
                if (diff < 0) diff = -diff;
                if (diff <= mid) {
                    vis[nr * C + nc] = 1;
                    qr.push_back(nr);
                    qc.push_back(nc);
                }
            }
        }
        if (vis[total - 1]) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def grid_effort(heights):
    # 对体力消耗 x 二分：判定「只走高度差不超过 x 的边能否从左上走到右下」
    R, C = len(heights), len(heights[0])
    lo, hi = 0, 100
    while lo < hi:
        mid = (lo + hi) // 2
        vis = [0] * (R * C)
        qr, qc = [0], [0]
        vis[0] = 1
        head = 0
        while head < len(qr):
            r, c = qr[head], qc[head]
            head += 1
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if nr < 0 or nr >= R or nc < 0 or nc >= C:
                    continue
                if vis[nr * C + nc]:
                    continue
                if abs(heights[nr][nc] - heights[r][c]) <= mid:
                    vis[nr * C + nc] = 1
                    qr.append(nr)
                    qc.append(nc)
        if vis[R * C - 1]:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["消耗上限越大越容易走通，答案单调。", "判定时把所有高度差不超过 `x` 的相邻格连边，做一次 BFS/DFS 看右下角能否到达。", "第一个能走通的 `x` 就是最小体力消耗。"],
      time: "O(rows * cols * log C)",
      space: "O(rows * cols)",
      methodName: "二分消耗 + 网格可达性"
    },

    /* ---------------- 12. 分段后最小最大极差 ---------------- */
    {
      id: "bm-split-max-range",
      title: "分段后最小最大极差",
      difficulty: "中等",
      fn: "split_max_range",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个严格递增的整数数组 `nums`，要把它切成**至多 `k` 段连续子数组**。一段的「极差」是这段里最大值减最小值。求所有切法中「最大极差」的最小可能值。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 1000", "nums 严格递增", "1 <= k <= nums.length"],
      notes: ["切成 [1,2,3] 与 [4,5]，极差分别是 2 和 1，最大是 2。", "只有一段，极差是 3-1=2。", "切 3 段每段一个数，极差都是 0。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        return [sortedDistinct(r, n, 0, 1000), r.int(1, n)];
      },
      edges: [
        [[1, 2, 3, 4, 5], 2],
        [[1, 2, 3], 1],
        [[1, 2, 3], 3],
        [[1, 5, 9], 2],
        [[1, 2], 2]
      ],
      cpp: `int split_max_range(vector<int>& nums, int k) {
    // 对最大极差 x 二分：从前往后贪心切段，每段极差不超过 x，段数不超过 k 即可行
    int n = (int)nums.size();
    int lo = 0, hi = nums[n - 1] - nums[0];
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        int segs = 1, segMin = nums[0];
        for (int i = 1; i < n; i++) {
            if (nums[i] - segMin > mid) { segs++; segMin = nums[i]; }
        }
        if (segs <= k) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def split_max_range(nums, k):
    # 对最大极差 x 二分：从前往后贪心切段，每段极差不超过 x，段数不超过 k 即可行
    n = len(nums)
    lo, hi = 0, nums[-1] - nums[0]
    while lo < hi:
        mid = (lo + hi) // 2
        segs = 1
        segMin = nums[0]
        for i in range(1, n):
            if nums[i] - segMin > mid:
                segs += 1
                segMin = nums[i]
        if segs <= k:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["允许的最大极差越大，需要的段数越少，答案单调。", "判定时从前往后贪心切：只要当前这段的极差（末元素减首元素）不超过 `x` 就继续收，否则另起一段。", "段数不超过 `k` 就可行。"],
      time: "O(n log C)",
      space: "O(1)",
      methodName: "二分极差 + 贪心切段"
    },

    /* ---------------- 13. 总产量达标的最少天数 ---------------- */
    {
      id: "bm-output-days",
      title: "总产量达标的最少天数",
      difficulty: "中等",
      fn: "output_days",
      params: [["rates", "int[]"], ["limits", "int[]"], ["target", "long long"]],
      ret: "int",
      cases: 32,
      intro: "有若干台机器，第 `i` 台每天能生产 `rates[i]` 件，但最多只能生产 `limits[i]` 天（之后报废）。求总产量达到 `target` 件所需的**最少天数**。保证在机器全部报废前一定能达到目标。",
      constraints: ["1 <= rates.length == limits.length <= 100", "1 <= rates[i] <= 60", "1 <= limits[i] <= 40", "1 <= target <= 所有机器满负荷总产量"],
      notes: ["2 天时第一台产 1×2=2 件、第二台产 2×2=4 件，总共 6 件，但 3 件 1 天就够。", "只有一台每天 5 件的机器，要产 20 件需 4 天。", "两台机器一天就能产 2+3=5 件。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const rates = randArr(r, n, 1, 60);
        const limits = randArr(r, n, 1, 40);
        let total = 0;
        for (let k = 0; k < n; k++) total += rates[k] * limits[k];
        return [rates, limits, r.int(1, total)];
      },
      edges: [
        [[1, 2], [2, 3], 3],
        [[5], [10], 20],
        [[1], [1], 1],
        [[2, 3], [1, 1], 5],
        [[1, 1], [1, 1], 2]
      ],
      cpp: `int output_days(vector<int>& rates, vector<int>& limits, long long target) {
    // 对天数 d 二分：每台机器的产量是 rates[i] * min(d, limits[i])
    int n = (int)rates.size();
    int maxLim = 0;
    for (int v : limits) if (v > maxLim) maxLim = v;
    int lo = 0, hi = maxLim;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        long long total = 0;
        for (int i = 0; i < n; i++) {
            int d = mid < limits[i] ? mid : limits[i];
            total += (long long)rates[i] * d;
            if (total >= target) break;
        }
        if (total >= target) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def output_days(rates, limits, target):
    # 对天数 d 二分：每台机器的产量是 rates[i] * min(d, limits[i])
    n = len(rates)
    lo, hi = 0, max(limits)
    while lo < hi:
        mid = (lo + hi) // 2
        total = 0
        for i in range(n):
            total += rates[i] * min(mid, limits[i])
            if total >= target:
                break
        if total >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["天数越多总产量越高，答案单调。", "给定天数 `d`，第 `i` 台机器实际工作了 `min(d, limits[i])` 天，产量就是 `rates[i]` 乘以它。", "总产量达到 `target` 即可行，二分最少天数；注意机器报废上限让天数不会超过 `limits` 的最大值。"],
      time: "O(n log C)",
      space: "O(1)",
      methodName: "二分天数"
    },

    /* ---------------- 14. 机器启动后达标的最少天数 ---------------- */
    {
      id: "bm-machine-startup-days",
      title: "机器启动后达标的最少天数",
      difficulty: "中等",
      fn: "machine_startup_days",
      params: [["startup", "int[]"], ["rates", "int[]"], ["target", "long long"]],
      ret: "int",
      cases: 32,
      intro: "有若干台机器，第 `i` 台需要先花 `startup[i]` 天启动（启动期间不产出），之后每天生产 `rates[i]` 件。求总产量达到 `target` 件所需的**最少天数**。",
      constraints: ["1 <= startup.length == rates.length <= 100", "0 <= startup[i] <= 30", "1 <= rates[i] <= 40", "1 <= target <= 800"],
      notes: ["第一台第 0 天就产，第二台第 2 天才启动；3 天时共产 3+1=4 件，够 3 件。", "一台 2 件/天、启动 0 天的机器，5 件要 3 天。", "一台 1 件/天、启动 1 天的机器，第 2 天才有 1 件。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        return [randArr(r, n, 0, 30), randArr(r, n, 1, 40), r.int(1, 600)];
      },
      edges: [
        [[0, 2], [1, 1], 3],
        [[0], [2], 5],
        [[1], [1], 1],
        [[0, 0], [1, 1], 4],
        [[2], [5], 15]
      ],
      cpp: `int machine_startup_days(vector<int>& startup, vector<int>& rates, long long target) {
    // 对天数 d 二分：第 i 台机器实际生产 max(0, d - startup[i]) 天
    int n = (int)startup.size();
    int maxS = 0;
    for (int v : startup) if (v > maxS) maxS = v;
    long long lo = 0, hi = (long long)maxS + target;
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        long long total = 0;
        for (int i = 0; i < n; i++) {
            long long days = mid > startup[i] ? mid - startup[i] : 0;
            total += (long long)rates[i] * days;
            if (total >= target) break;
        }
        if (total >= target) hi = mid;
        else lo = mid + 1;
    }
    return (int)lo;
}`,
      py: `def machine_startup_days(startup, rates, target):
    # 对天数 d 二分：第 i 台机器实际生产 max(0, d - startup[i]) 天
    n = len(startup)
    lo, hi = 0, max(startup) + target
    while lo < hi:
        mid = (lo + hi) // 2
        total = 0
        for i in range(n):
            days = mid - startup[i] if mid > startup[i] else 0
            total += rates[i] * days
            if total >= target:
                break
        if total >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["天数越多总产量越高，答案单调。", "给定天数 `d`，第 `i` 台机器有效生产天数是 `max(0, d - startup[i])`。", "所有机器产量之和达到 `target` 即可行；上界取「最晚启动时间 + target」一定够（每台至少每天 1 件）。"],
      time: "O(n log C)",
      space: "O(1)",
      methodName: "二分天数"
    },

    /* ---------------- 15. 移除石头后过河的最小跳跃能力 ---------------- */
    {
      id: "bm-stone-crossing",
      title: "移除石头后过河的最小跳跃能力",
      difficulty: "中等",
      fn: "stone_crossing",
      params: [["stones", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "一条河里有若干石头，位置在升序数组 `stones` 里，起点 `stones[0] = 0`，终点是最后一块石头。最多可以移除 `k` 块**中间的**石头（起点和终点不能移）。青蛙每次最多跳 `d` 格，求能跳过河的最小跳跃能力 `d`。",
      constraints: ["2 <= stones.length <= 100", "1 <= 终点坐标 <= 1000", "0 <= stones[i] <= 1000", "stones 严格递增", "0 <= k <= stones.length - 2"],
      notes: ["移走 5 后要一跳 10 格，不移的话最大跳 5 格，所以不移更好。", "移走 2 后剩 0、4，最大跳 4。", "不删元素时最大间隔是 2。"],
      gen: function (r, i) {
        const n = r.int(2, 60);
        const stones = [0];
        let cur = 0;
        for (let j = 1; j < n; j++) { cur += r.int(1, 8); stones.push(cur); }
        return [stones, r.int(0, Math.min(n - 2, 20))];
      },
      edges: [
        [[0, 5, 10], 1],
        [[0, 2, 4], 1],
        [[0, 3], 0],
        [[0, 1, 83], 1],
        [[0, 4, 9], 2],
        [[0, 6, 12], 1]
      ],
      cpp: `int stone_crossing(vector<int>& stones, int k) {
    // 对跳跃能力 d 二分：贪心保留，相邻保留石头的距离都不超过 d 时删掉的石头不超过 k 即可行
    int n = (int)stones.size();
    int lo = 1, hi = stones[n - 1];
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        int prev = 0, removed = 0;
        bool ok = true;
        for (int i = 1; i < n; i++) {
            if (stones[i] - prev > mid) {
                if (i == n - 1) { ok = false; break; }   // 终点不能移，直接失败
                removed++;
                if (removed > k) { ok = false; break; }
            } else {
                prev = stones[i];
            }
        }
        if (ok) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def stone_crossing(stones, k):
    # 对跳跃能力 d 二分：贪心保留，相邻保留石头的距离都不超过 d 时删掉的石头不超过 k 即可行
    n = len(stones)
    lo, hi = 1, stones[-1]
    while lo < hi:
        mid = (lo + hi) // 2
        prev = 0
        removed = 0
        ok = True
        for i in range(1, n):
            if stones[i] - prev > mid:
                if i == n - 1:          # 终点不能移，直接失败
                    ok = False
                    break
                removed += 1
                if removed > k:
                    ok = False
                    break
            else:
                prev = stones[i]
        if ok:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["跳跃能力越大越容易过河，答案单调。", "判定时贪心：从起点出发尽量跳得远，只有当下一块保留石头与当前脚底的距离超过 `d` 时才把它移掉。", "被移掉的石头不超过 `k` 且最后一块（终点）始终能到达就可行。"],
      time: "O(n log C)",
      space: "O(1)",
      methodName: "二分跳跃能力 + 贪心移除"
    },

    /* ---------------- 16. 生产消费缓冲的最小容量 ---------------- */
    {
      id: "bm-buffer-size",
      title: "生产消费缓冲的最小容量",
      difficulty: "困难",
      fn: "buffer_size",
      params: [["produce", "int[]"], ["consume", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "一条流水线按分钟运作：第 `i` 分钟先生产 `produce[i]` 件（缓冲区满了就溢出丢弃），再消费 `consume[i]` 件（不够就消费现有全部）。求让**总消费量至少达到 `target`** 的最小缓冲区容量。",
      constraints: ["1 <= produce.length == consume.length <= 100", "1 <= produce[i], consume[i] <= 100", "1 <= target <= 总可消费量"],
      notes: ["容量 1 时第一分钟先存 1 件再被消费掉，第二分钟同理，两分钟共消费 2 件。", "要一次消费 5 件，容量至少 5。", "容量 1 就够了，每分钟各存 1 件再消费 1 件。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const produce = randArr(r, n, 1, 100);
        const consume = randArr(r, n, 1, 100);
        const cap = Math.min(sumOf(produce), sumOf(consume));
        return [produce, consume, r.int(1, cap)];
      },
      edges: [
        [[2, 3], [1, 1], 2],
        [[5], [5], 5],
        [[1, 1], [1, 1], 2],
        [[3, 0], [0, 3], 3],
        [[4, 4], [2, 2], 4]
      ],
      cpp: `int buffer_size(vector<int>& produce, vector<int>& consume, int target) {
    // 对容量 c 二分：按题意模拟一遍，统计总消费量
    int n = (int)produce.size();
    int sumP = 0;
    for (int p : produce) sumP += p;
    int lo = 0, hi = sumP;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        long long inv = 0, got = 0;
        for (int i = 0; i < n; i++) {
            inv += produce[i];
            if (inv > mid) inv = mid;              // 缓冲区满了，溢出丢弃
            int take = inv > consume[i] ? consume[i] : (int)inv;
            inv -= take;
            got += take;
            if (got >= target) break;
        }
        if (got >= target) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def buffer_size(produce, consume, target):
    # 对容量 c 二分：按题意模拟一遍，统计总消费量
    n = len(produce)
    lo, hi = 0, sum(produce)
    while lo < hi:
        mid = (lo + hi) // 2
        inv = 0
        got = 0
        for i in range(n):
            inv += produce[i]
            if inv > mid:              # 缓冲区满了，溢出丢弃
                inv = mid
            take = min(inv, consume[i])
            inv -= take
            got += take
            if got >= target:
                break
        if got >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["缓冲区越大，能留下来的货越多，总消费量不会减少，答案单调。", "判定时按时间顺序模拟：先入库（超过容量就溢出丢弃），再出库消费。", "模拟结束总消费量达到 `target` 即可行，二分最小容量。"],
      time: "O(n log S)",
      space: "O(1)",
      methodName: "二分容量 + 模拟判定"
    },

    /* ---------------- 17. 缓存命中达标的最小容量 ---------------- */
    {
      id: "bm-lru-capacity",
      title: "缓存命中达标的最小容量",
      difficulty: "中等",
      fn: "lru_capacity",
      params: [["pages", "int[]"], ["need", "int"]],
      ret: "int",
      cases: 32,
      intro: "有一个 **LRU 缓存**：访问一个页面时，命中则把它移到最前面；未命中则把它插到最前面，缓存满了就淘汰最久未使用的那一个。给定访问序列 `pages`，求让命中次数至少达到 `need` 的**最小缓存容量**。容量为 0 表示什么都缓存不了。",
      constraints: ["1 <= pages.length <= 100", "0 <= pages[i] <= 19", "0 <= need <= 全部命中次数（容量足够大时）"],
      notes: ["容量 2 时第三、第五次访问都命中，共 2 次。", "容量 1 时只有重复访问同一个页面才命中。", "访问序列里全是 1，容量 1 就能命中两次。"],
      gen: function (r, i) {
        const n = r.int(1, 80);
        const pages = randArr(r, n, 0, 19);
        const seen = new Set();
        let distinct = 0;
        for (let k = 0; k < n; k++) { if (!seen.has(pages[k])) { seen.add(pages[k]); distinct++; } }
        const maxHits = n - distinct;
        return [pages, r.int(0, maxHits)];
      },
      edges: [
        [[1, 2, 1, 3, 1], 2],
        [[1, 2, 1], 1],
        [[1, 1, 1], 1],
        [[1, 2, 3], 0],
        [[1, 2, 3, 1, 2, 3], 3]
      ],
      cpp: `int lru_capacity(vector<int>& pages, int need) {
    // 先数不同页面个数（容量再大也不会超过它），再对容量二分
    int n = (int)pages.size();
    int distinct = 0;
    for (int i = 0; i < n; i++) {
        bool seen = false;
        for (int j = 0; j < i; j++) if (pages[j] == pages[i]) { seen = true; break; }
        if (!seen) distinct++;
    }
    int lo = 0, hi = distinct;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        vector<int> cache;               // 下标 0 是最新使用
        int hits = 0;
        for (int p : pages) {
            int pos = -1;
            for (int t = 0; t < (int)cache.size(); t++) if (cache[t] == p) { pos = t; break; }
            if (pos >= 0) {
                hits++;
                for (int t = pos; t > 0; t--) cache[t] = cache[t - 1];
                cache[0] = p;
            } else {
                cache.push_back(p);
                for (int t = (int)cache.size() - 1; t > 0; t--) cache[t] = cache[t - 1];
                cache[0] = p;
                if ((int)cache.size() > mid) cache.pop_back();
            }
        }
        if (hits >= need) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def lru_capacity(pages, need):
    # 先数不同页面个数（容量再大也不会超过它），再对容量二分
    n = len(pages)
    distinct = len(set(pages))
    lo, hi = 0, distinct
    while lo < hi:
        mid = (lo + hi) // 2
        cache = []                       # 下标 0 是最新使用
        hits = 0
        for p in pages:
            if p in cache:
                hits += 1
                cache.remove(p)
                cache.insert(0, p)
            else:
                cache.insert(0, p)
                if len(cache) > mid:
                    cache.pop()
        if hits >= need:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["LRU 的命中次数随容量单调不减（容量变大，缓存里保留的页面只多不少）。", "判定时按访问序列模拟 LRU：命中移到最前，未命中插到最前并淘汰尾部。", "命中次数达到 `need` 即可行，二分最小容量；容量上界取不同页面的个数。"],
      time: "O(n^2 log n)",
      space: "O(n)",
      methodName: "二分容量 + LRU 模拟"
    },

    /* ---------------- 18. 替换后最小化最高字符频次 ---------------- */
    {
      id: "bm-replace-frequency",
      title: "替换后最小化最高字符频次",
      difficulty: "困难",
      fn: "replace_frequency",
      params: [["s", "string"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含小写字母的字符串 `s`，最多可以把 `k` 个字符替换成任意其他小写字母。求替换后**出现次数最多的字符的频次**的最小可能值。",
      constraints: ["1 <= s.length <= 100", "s 只含小写字母", "0 <= k <= 100"],
      notes: ["把 1 个 a 换成 b，a 剩 3 个，最高频次 3。", "没有重复字符，最高频次已经是 1。", "a 出现 4 次、不能替换，最高频次只能是 4。"],
      gen: function (r, i) {
        const n = r.int(1, 80);
        return [r.str(n, "abcde"), r.int(0, 20)];
      },
      edges: [
        ["aaaa", 1],
        ["abc", 0],
        ["aaaa", 0],
        ["aabb", 1],
        ["zzzzz", 2],
        ["abcdef", 3]
      ],
      cpp: `int replace_frequency(string& s, int k) {
    // 对目标最高频次 f 二分：超出 f 的字符要换走，换走的总数不超过 k，
    // 且 26 个字母一共能提供 26f 个位置，必须装得下 n 个字符
    int n = (int)s.size();
    vector<int> cnt(26, 0);
    for (int i = 0; i < n; i++) {
        int k = (int)s[i];          // 字符转编号：'a' 的 ASCII 是 97
        cnt[k - 97]++;
    }
    int lo = 1, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        long long excess = 0;
        for (int i = 0; i < 26; i++) if (cnt[i] > mid) excess += cnt[i] - mid;
        bool ok = (excess <= k) && ((long long)26 * mid >= n);
        if (ok) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def replace_frequency(s, k):
    # 对目标最高频次 f 二分：超出 f 的字符要换走，换走的总数不超过 k，
    # 且 26 个字母一共能提供 26f 个位置，必须装得下 n 个字符
    n = len(s)
    cnt = [0] * 26
    for c in s:
        cnt[ord(c) - ord('a')] += 1
    lo, hi = 1, n
    while lo < hi:
        mid = (lo + hi) // 2
        excess = 0
        for i in range(26):
            if cnt[i] > mid:
                excess += cnt[i] - mid
        ok = excess <= k and 26 * mid >= n
        if ok:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["最高频次上限越小越难做到，答案单调。", "给定上限 `f`，每个超标的字符必须把多出来的部分替换掉，需要替换的总数不超过 `k` 才可能。", "另外 26 个字母总共只能放下 `26f` 个字符，所以还要保证 `26f >= n`；两个条件都满足即可行。"],
      time: "O(n + log n)",
      space: "O(1)",
      methodName: "二分频次 + 计数判定"
    },

    /* ---------------- 19. 维修所有汽车的最少总时间 ---------------- */
    {
      id: "bm-car-repair-time",
      title: "维修所有汽车的最少总时间",
      difficulty: "困难",
      fn: "car_repair_time",
      params: [["ranks", "int[]"], ["cars", "int"]],
      ret: "long long",
      cases: 32,
      intro: "有若干名修理工，第 `i` 名的等级是 `ranks[i]`：等级为 `r` 的修理工修 `x` 辆车需要 `r * x * x` 分钟。所有修理工同时开工，求修完全部 `cars` 辆车所需的最少总分钟数。",
      constraints: ["1 <= ranks.length <= 50", "1 <= ranks[i] <= 100", "1 <= cars <= 100"],
      notes: ["唯一一名等级 1 的修理工，5 辆车要 1×5×5=25 分钟。", "唯一一名等级 2 的修理工，3 辆车要 2×3×3=18 分钟。", "等级 1 和 2 的修理工各修一部分，4 分钟时一共能修 2+1=3 辆。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        return [randArr(r, n, 1, 100), r.int(1, 60)];
      },
      edges: [
        [[1], 5],
        [[2], 3],
        [[1, 2], 3],
        [[5], 1],
        [[1, 1, 1], 1]
      ],
      cpp: `long long car_repair_time(vector<int>& ranks, int cars) {
    // 对总时间 T 二分：等级 r 的修理工在 T 分钟内最多修 floor(sqrt(T/r)) 辆
    int n = (int)ranks.size();
    int maxRank = 0;
    for (int r : ranks) if (r > maxRank) maxRank = r;
    long long lo = 1, hi = (long long)maxRank * cars * cars;
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        long long done = 0;
        for (int r : ranks) {
            long long x = mid / r;               // 求 floor(sqrt(x))，用整数二分避免浮点误差
            long long a = 0, b = 1;
            while (b * b <= x) b *= 2;
            while (a < b) {
                long long c = (a + b + 1) / 2;
                if (c * c <= x) a = c;
                else b = c - 1;
            }
            done += a;
            if (done >= cars) break;
        }
        if (done >= cars) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def car_repair_time(ranks, cars):
    # 对总时间 T 二分：等级 r 的修理工在 T 分钟内最多修 floor(sqrt(T/r)) 辆
    lo, hi = 1, max(ranks) * cars * cars
    while lo < hi:
        mid = (lo + hi) // 2
        done = 0
        for r in ranks:
            x = mid // r                     # 整数开方，向下取整
            a, b = 0, 1
            while b * b <= x:
                b *= 2
            while a < b:
                c = (a + b + 1) // 2
                if c * c <= x:
                    a = c
                else:
                    b = c - 1
            done += a
            if done >= cars:
                break
        if done >= cars:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["总时间越长能修的车越多，答案单调。", "给定时间 `T`，等级 `r` 的修理工能修 `floor(sqrt(T/r))` 辆（因为 `r*x^2 <= T`）。", "所有修理工能修的数量加起来达到 `cars` 即可行，二分最小时间；开方用整数二分避免浮点误差。"],
      time: "O(n log^2 C)",
      space: "O(1)",
      methodName: "二分时间 + 整数开方"
    },

    /* ---------------- 20. 选出 m 个数的最小极差 ---------------- */
    {
      id: "bm-select-m-range",
      title: "选出m个数的最小极差",
      difficulty: "中等",
      fn: "select_m_range",
      params: [["nums", "int[]"], ["m", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`，从中选出 `m` 个数（下标不同即可，和顺序无关），一组的「极差」是这 `m` 个数里最大值减最小值。求所有选法中最小的极差。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 1000", "1 <= m <= nums.length"],
      notes: ["选 1 和 4 极差是 3，选 4 和 7 也是 3，最小是 3。", "选 1 和 2，极差 1。", "三个数都相同，极差 0。"],
      gen: function (r, i) {
        const n = r.int(2, 80);
        return [randArr(r, n, 0, 1000), r.int(1, n)];
      },
      edges: [
        [[1, 4, 7, 10], 2],
        [[1, 2, 100], 2],
        [[5, 5, 5], 3],
        [[1, 10, 20, 30], 3],
        [[0, 1000], 2]
      ],
      cpp: `int select_m_range(vector<int>& nums, int m) {
    // 排序后答案一定来自某个连续窗口；对极差 x 二分，检查是否存在长度 m 的窗口跨度不超过 x
    vector<int> a = nums;
    sort(a.begin(), a.end());
    int n = (int)a.size();
    int lo = 0, hi = a[n - 1] - a[0];
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        bool ok = false;
        int i = 0;
        for (int j = 0; j < n; j++) {
            while (a[j] - a[i] > mid) i++;
            if (j - i + 1 >= m) { ok = true; break; }
        }
        if (ok) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def select_m_range(nums, m):
    # 排序后答案一定来自某个连续窗口；对极差 x 二分，检查是否存在长度 m 的窗口跨度不超过 x
    a = sorted(nums)
    n = len(a)
    lo, hi = 0, a[-1] - a[0]
    while lo < hi:
        mid = (lo + hi) // 2
        ok = False
        i = 0
        for j in range(n):
            while a[j] - a[i] > mid:
                i += 1
            if j - i + 1 >= m:
                ok = True
                break
        if ok:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["选出 `m` 个数后，最大最小都在里面，极差只看这两个值；排序后最优的一定是连续的一段。", "对极差上限 `x` 二分，用滑动窗口检查是否存在长度至少 `m`、跨度不超过 `x` 的连续段。", "存在这样的窗口就说明 `x` 可行。"],
      time: "O(n log n + n log C)",
      space: "O(n)",
      methodName: "二分极差 + 滑动窗口"
    },

    /* ---------------- 21. 等待时间达标的最少窗口数 ---------------- */
    {
      id: "bm-window-count-wait",
      title: "等待时间达标的最少窗口数",
      difficulty: "困难",
      fn: "window_count_wait",
      params: [["service", "int[]"], ["limit", "int"]],
      ret: "int",
      cases: 32,
      intro: "有 `n` 位顾客依次排队办理业务，第 `i` 位需要 `service[i]` 分钟。开了若干个窗口：每位顾客都去当前**最早空闲**的窗口，等待时间是该窗口的空闲时刻。求让所有顾客等待时间都不超过 `limit` 所需的**最少窗口数**。",
      constraints: ["1 <= service.length <= 100", "1 <= service[i] <= 100", "0 <= limit <= 1000"],
      notes: ["一个窗口时第二位要等 5 分钟，正好等于限制。", "一位顾客永远不用等，1 个窗口。", "两个窗口时第三位等 3 分钟；一个窗口要等 6 分钟。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        return [randArr(r, n, 1, 100), r.int(0, 300)];
      },
      edges: [
        [[5, 5], 5],
        [[10], 0],
        [[3, 3, 3], 3],
        [[1, 1, 1, 1], 2],
        [[7, 7], 0]
      ],
      cpp: `int window_count_wait(vector<int>& service, int limit) {
    // 对窗口数 k 二分：模拟「每个人去最早空闲的窗口」，看最大等待时间
    int n = (int)service.size();
    int lo = 1, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        vector<long long> fin(mid, 0);
        long long maxWait = 0;
        for (int s : service) {
            int idx = 0;
            for (int t = 1; t < mid; t++) if (fin[t] < fin[idx]) idx = t;
            if (fin[idx] > maxWait) maxWait = fin[idx];
            if (maxWait > limit) break;
            fin[idx] += s;
        }
        if (maxWait <= limit) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def window_count_wait(service, limit):
    # 对窗口数 k 二分：模拟「每个人去最早空闲的窗口」，看最大等待时间
    n = len(service)
    lo, hi = 1, n
    while lo < hi:
        mid = (lo + hi) // 2
        fin = [0] * mid
        maxWait = 0
        for s in service:
            idx = 0
            for t in range(1, mid):
                if fin[t] < fin[idx]:
                    idx = t
            if fin[idx] > maxWait:
                maxWait = fin[idx]
            if maxWait > limit:
                break
            fin[idx] += s
        if maxWait <= limit:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["窗口越多等待越短，答案单调。", "判定时按题意模拟：维护每个窗口的空闲时刻，每位顾客选最早空闲的那个窗口，等待时间就是该时刻。", "最大等待时间不超过 `limit` 即可行，窗口数上界取顾客人数（每人一个窗口等待都是 0）。"],
      time: "O(n^2 log n)",
      space: "O(n)",
      methodName: "二分窗口数 + 排队模拟"
    },

    /* ---------------- 22. 删除后最小化最高元素频次 ---------------- */
    {
      id: "bm-remove-frequency",
      title: "删除后最小化最高元素频次",
      difficulty: "中等",
      fn: "remove_frequency",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`，最多可以删除 `k` 个元素。求删除后**出现次数最多的那个值**的频次的最小可能值。",
      constraints: ["1 <= nums.length <= 100", "0 <= nums[i] <= 200", "0 <= k <= nums.length"],
      notes: ["删 1 个元素后频次最多是 2（比如删掉 3，剩下两个 1、两个 2）。", "删掉一个 1，剩两个 1，最高频次 2。", "全删光之后最高频次记为 0。"],
      gen: function (r, i) {
        const n = r.int(1, 80);
        return [randArr(r, n, 0, 20), r.int(0, n)];
      },
      edges: [
        [[1, 1, 2, 2, 3], 1],
        [[1, 1, 1], 1],
        [[1, 1, 1], 3],
        [[1, 2, 3, 4], 2],
        [[5, 5, 5, 5], 4]
      ],
      cpp: `int remove_frequency(vector<int>& nums, int k) {
    // 对目标最高频次 f 二分：每个值多出来的 cnt-f 个都要删掉，总数不超过 k 即可行
    int n = (int)nums.size();
    vector<int> freq(201, 0);
    for (int v : nums) freq[v]++;
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        long long removed = 0;
        for (int i = 0; i <= 200; i++) if (freq[i] > mid) removed += freq[i] - mid;
        if (removed <= k) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def remove_frequency(nums, k):
    # 对目标最高频次 f 二分：每个值多出来的 cnt-f 个都要删掉，总数不超过 k 即可行
    n = len(nums)
    freq = [0] * 201
    for v in nums:
        freq[v] += 1
    lo, hi = 0, n
    while lo < hi:
        mid = (lo + hi) // 2
        removed = 0
        for i in range(201):
            if freq[i] > mid:
                removed += freq[i] - mid
        if removed <= k:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["目标最高频次越小，要删的元素越多，答案单调。", "给定目标 `f`，每个出现次数超过 `f` 的值都要删到只剩 `f` 个，需要删的总数就是「超出部分之和」。", "如果这个总数不超过 `k` 就可行；`0` 表示把所有元素都删掉。"],
      time: "O(n + V log n)",
      space: "O(V)",
      methodName: "二分频次 + 频次表判定"
    },

    /* ---------------- 23. 配对后最小的最大数对和 ---------------- */
    {
      id: "bm-pair-sum-max",
      title: "配对后最小的最大数对和",
      difficulty: "中等",
      fn: "pair_sum_max",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个长度为偶数的整数数组 `nums`，要把元素两两配对（每个元素恰好用一次）。一对的「和」是两个元素之和，求所有配对方案中**最大数对和**的最小可能值。",
      constraints: ["2 <= nums.length <= 100", "nums.length 是偶数", "0 <= nums[i] <= 1000"],
      notes: ["配对成 (2,5) 和 (3,3)，两对和分别是 7 和 6，最大是 7。", "配对成 (1,4) 和 (2,3)，两对和都是 5。", "两个 7 配对，和是 14。"],
      gen: function (r, i) {
        const n = 2 * r.int(1, 40);
        return [randArr(r, n, 0, 1000)];
      },
      edges: [
        [[3, 5, 2, 3]],
        [[1, 2, 3, 4]],
        [[7, 7]],
        [[1, 100, 100, 1]],
        [[0, 1000, 500, 500]]
      ],
      cpp: `bool pair_sum_feasible(vector<int> a, int x) {
    // 排序后判定：最大的数必须和最小的数配对，两指针向中间夹
    int i = 0, j = (int)a.size() - 1;
    while (i < j) {
        if (a[i] + a[j] > x) return false;
        i++;
        j--;
    }
    return true;
}

int pair_sum_max(vector<int>& nums) {
    // 对最大数对和 x 二分
    vector<int> a = nums;
    sort(a.begin(), a.end());
    int n = (int)a.size();
    int lo = 0, hi = a[n - 1] + a[n - 2];
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (pair_sum_feasible(a, mid)) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def pair_sum_feasible(a, x):
    # 排序后判定：最大的数必须和最小的数配对，两指针向中间夹
    i, j = 0, len(a) - 1
    while i < j:
        if a[i] + a[j] > x:
            return False
        i += 1
        j -= 1
    return True


def pair_sum_max(nums):
    # 对最大数对和 x 二分
    a = sorted(nums)
    n = len(a)
    lo, hi = 0, a[-1] + a[-2]
    while lo < hi:
        mid = (lo + hi) // 2
        if pair_sum_feasible(a, mid):
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["最大数对和越小越难配，答案单调。", "排序后有一个经典结论：最大数配最小数、次大配次小……这样配能把最大和压到最小。", "于是判定「能不能让所有数对和不超过 `x`」只需双指针从两端向中间夹；二分最小可行的 `x`。"],
      time: "O(n log n + n log C)",
      space: "O(n)",
      methodName: "二分数对和 + 双指针判定"
    },

    /* ---------------- 24. 插入 k 个点后的最小最大间隔 ---------------- */
    {
      id: "bm-insert-points-gap",
      title: "插入k个点后的最小最大间隔",
      difficulty: "中等",
      fn: "insert_points_gap",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "数轴上有若干整数点，位置在严格递增数组 `nums` 里。可以在任意位置插入**至多 `k` 个整数点**，插入后按坐标排好序，求相邻两点距离的最大值的最小可能值。",
      constraints: ["2 <= nums.length <= 60", "0 <= nums[i] <= 500", "nums 严格递增", "0 <= k <= 100"],
      notes: ["间隔只有 2 和 4，插 1 个点拆开 4 那一段后最大间隔是 2。", "9 格间隔里插 3 个点，每段至少 3 格。", "间隔本来就是 1，插不插都一样。"],
      gen: function (r, i) {
        const n = r.int(2, 50);
        return [sortedDistinct(r, n, 0, 500), r.int(0, 40)];
      },
      edges: [
        [[1, 3, 7], 2],
        [[1, 10], 3],
        [[1, 2], 0],
        [[1, 2], 5],
        [[1, 6, 11], 0],
        [[0, 20], 9]
      ],
      cpp: `int insert_points_gap(vector<int>& nums, int k) {
    // 对最大相邻间隔 x 二分：一个长度 g 的空隙需要 floor((g-1)/x) 个点拆开
    int n = (int)nums.size();
    int lo = 1, hi = nums[n - 1] - nums[0];
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        long long need = 0;
        for (int i = 1; i < n; i++) need += (nums[i] - nums[i - 1] - 1) / mid;
        if (need <= k) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def insert_points_gap(nums, k):
    # 对最大相邻间隔 x 二分：一个长度 g 的空隙需要 floor((g-1)/x) 个点拆开
    n = len(nums)
    lo, hi = 1, nums[-1] - nums[0]
    while lo < hi:
        mid = (lo + hi) // 2
        need = 0
        for i in range(1, n):
            need += (nums[i] - nums[i - 1] - 1) // mid
        if need <= k:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["最大间隔越小，需要插入的点越多，答案单调。", "一个长度 `g` 的相邻空隙，要让每小段不超过 `x`，需要插入 `ceil(g/x)-1` 个点，即 `floor((g-1)/x)` 个。", "把所有空隙需要的点数加起来不超过 `k` 就可行，二分最小最大间隔（最小为 1，因为点都是整数且互不相同）。"],
      time: "O(n log C)",
      space: "O(1)",
      methodName: "二分间隔 + 空隙拆分计数"
    },

    /* ---------------- 25. 限定步长跳跃的最小高度差 ---------------- */
    {
      id: "bm-jump-height-diff",
      title: "限定步长跳跃的最小高度差",
      difficulty: "困难",
      fn: "jump_height_diff",
      params: [["heights", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个高度数组 `heights`。从下标 0 出发跳到最后一个下标，每次**最多向右跳 `k` 个位置**（可以少跳，但不能往回跳）。一条路径的「代价」是路径上相邻两格高度差的绝对值的最大值。求所有可行路径中最小的代价。",
      constraints: ["2 <= heights.length <= 100", "0 <= heights[i] <= 200", "1 <= k <= heights.length - 1"],
      notes: ["k=1 只能一步一步走，高度差是 2 和 1，代价 2。", "k=2 时可以一步从 0 跳到末尾，高度差 1。", "一步一步走，两步的高度差都是 4。"],
      gen: function (r, i) {
        const n = r.int(2, 80);
        return [randArr(r, n, 0, 200), r.int(1, Math.min(10, n - 1))];
      },
      edges: [
        [[1, 3, 2], 1],
        [[1, 3, 2], 2],
        [[5, 1, 5], 1],
        [[1, 1, 1], 1],
        [[0, 100, 0, 100, 0], 2]
      ],
      cpp: `int jump_height_diff(vector<int>& heights, int k) {
    // 对代价 x 二分：只允许「高度差不超过 x 且跳跃距离不超过 k」的转移，看能否到达末尾
    int n = (int)heights.size();
    int lo = 0, hi = 200;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        vector<int> reach(n, 0);
        reach[0] = 1;
        for (int i = 0; i < n; i++) {
            if (!reach[i]) continue;
            int jmax = i + k < n ? i + k : n - 1;
            for (int j = i + 1; j <= jmax; j++) {
                int d = heights[j] - heights[i];
                if (d < 0) d = -d;
                if (d <= mid) reach[j] = 1;
            }
        }
        if (reach[n - 1]) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      py: `def jump_height_diff(heights, k):
    # 对代价 x 二分：只允许「高度差不超过 x 且跳跃距离不超过 k」的转移，看能否到达末尾
    n = len(heights)
    lo, hi = 0, 200
    while lo < hi:
        mid = (lo + hi) // 2
        reach = [0] * n
        reach[0] = 1
        for i in range(n):
            if not reach[i]:
                continue
            jmax = i + k if i + k < n else n - 1
            for j in range(i + 1, jmax + 1):
                if abs(heights[j] - heights[i]) <= mid:
                    reach[j] = 1
        if reach[n - 1]:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      idea: ["代价上限越大越容易跳过去，答案单调。", "给定上限 `x`，把所有「跳跃距离不超过 `k` 且高度差不超过 `x`」的转移连边，看从下标 0 能否到达末尾。", "从前往后扫一遍做可达性 DP 即可；第一个可达的 `x` 就是最小代价。"],
      time: "O(n * k * log C)",
      space: "O(n)",
      methodName: "二分代价 + 可达性 DP"
    }
  ]
};
