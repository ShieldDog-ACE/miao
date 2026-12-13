/* 喵站 · 题库 spec · 图 · 最短路 25 题
 *
 * 覆盖：无权图 BFS 单源 / 多源距离、网格最短路（四方向 / 八方向 / 迷宫）、
 * 小权重 Dijkstra、0-1 权最短路、最短路径条数、最短路上的顶点、Floyd 全源矩阵、
 * 恰好 k 条边的最短路、最大边权最小（minimax）、图的直径与中心、单词接龙等。
 * 出题口径见 dev/tools/bank/README.md，写完后用 check.js 反复自检到全绿。
 */

/* ---------------- 本文件内部的生成器小工具 ---------------- */

/* 无向简单图：节点数 2~maxN，边数 0~maxE，返回 [n, edges]，edges[k] = [u, v] */
function randGraph(r, maxN, maxE) {
  const n = r.int(2, maxN);
  const cap = n * (n - 1) / 2;
  const m = r.int(0, Math.min(maxE, cap));
  const edges = [];
  const seen = {};
  let guard = 0;
  while (edges.length < m && guard < 500) {
    guard++;
    let u = r.int(0, n - 1);
    let v = r.int(0, n - 1);
    if (u === v) continue;
    if (u > v) { const t = u; u = v; v = t; }
    const key = u + "-" + v;
    if (seen[key]) continue;
    seen[key] = true;
    edges.push([u, v]);
  }
  return [n, edges];
}

/* 保证连通的无向简单图：先生成一棵随机树，再补 extraMax 条以内的额外边 */
function randConnected(r, maxN, extraMax) {
  const n = r.int(2, maxN);
  const edges = [];
  const seen = {};
  for (let v = 1; v < n; v++) {
    const u = r.int(0, v - 1);
    edges.push([u, v]);
    seen[u + "-" + v] = true;
  }
  const extra = r.int(0, extraMax);
  let guard = 0;
  while (edges.length < n - 1 + extra && guard < 400) {
    guard++;
    let u = r.int(0, n - 1);
    let v = r.int(0, n - 1);
    if (u === v) continue;
    if (u > v) { const t = u; u = v; v = t; }
    const key = u + "-" + v;
    if (seen[key]) continue;
    seen[key] = true;
    edges.push([u, v]);
  }
  return [n, edges];
}

/* 带权简单图：边权 1~9，返回 [n, edges]，edges[k] = [u, v, w] */
function randWeighted(r, maxN, maxE, directed) {
  const n = r.int(2, maxN);
  const cap = directed ? n * (n - 1) : n * (n - 1) / 2;
  const m = r.int(0, Math.min(maxE, cap));
  const edges = [];
  const seen = {};
  let guard = 0;
  while (edges.length < m && guard < 600) {
    guard++;
    let u = r.int(0, n - 1);
    let v = r.int(0, n - 1);
    if (u === v) continue;
    if (!directed && u > v) { const t = u; u = v; v = t; }
    const key = u + "-" + v;
    if (seen[key]) continue;
    seen[key] = true;
    edges.push([u, v, r.int(1, 9)]);
  }
  return [n, edges];
}

/* 0/1 网格：wallPct 是「置 1」的百分比 */
function randGrid(r, maxR, maxC, wallPct) {
  const rows = r.int(2, maxR);
  const cols = r.int(2, maxC);
  const grid = [];
  for (let i = 0; i < rows; i++) {
    const row = [];
    for (let j = 0; j < cols; j++) row.push(r.int(0, 99) < wallPct ? 1 : 0);
    grid.push(row);
  }
  return grid;
}

module.exports = {
  topic: "图",
  problems: [
    /* ---------------- 1. 无权图单源距离 ---------------- */
    {
      id: "gs-bfs-distances",
      title: "无权图单源最短距离",
      difficulty: "简单",
      fn: "bfs_distances",
      params: [["n", "int"], ["edges", "int[][]"], ["src", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一张 `n` 个节点（编号 `0` 到 `n-1`）的**无向无权图**，`edges` 里每条边 `edges[k] = [u, v]` 表示节点 `u` 与 `v` 之间有一条边。再给定源点 `src`，返回长度为 `n` 的数组，第 `i` 项是 `src` 到 `i` 的**最少边数**；走不到记 `-1`，源点到自己是 `0`。",
      constraints: ["2 <= n <= 20", "0 <= edges.length <= 25", "edges[k].length == 2，0 <= edges[k][0] != edges[k][1] < n", "0 <= src < n"],
      points: ["无向边两个方向都能走。", "图不一定连通，孤立点请输出 `-1`。"],
      notes: ["0 到 1、2、3 的最少边数依次是 1、2、3。", "没有任何边，除源点自己外都到不了，输出 -1。", "源点换成 1，到 0 走一条边即可。"],
      gen: function (r, i) {
        if (i % 3 === 0) {
          const g = randConnected(r, 12, 4);
          return [g[0], g[1], r.int(0, g[0] - 1)];
        }
        if (i % 3 === 1) {
          const g = randGraph(r, 10, 8);
          return [g[0], g[1], r.int(0, g[0] - 1)];
        }
        const g = randGraph(r, 16, 13);
        return [g[0], g[1], r.int(0, g[0] - 1)];
      },
      edges: [
        [4, [[0, 1], [1, 2], [2, 3]], 0],
        [3, [], 1],
        [2, [[0, 1]], 1],
        [5, [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]], 0],
        [3, [[0, 1], [1, 2]], 2],
        [2, [[0, 1]], 0]
      ],
      cpp: `vector<int> bfs_distances(int n, vector<vector<int>>& edges, int src) {
    // 无权图上 BFS：第一次到达某点的层数就是最少边数
    vector<int> dist(n, -1);
    vector<int> q(n);
    int head = 0;
    int tail = 0;
    dist[src] = 0;
    q[tail] = src;
    tail++;
    while (head < tail) {
        int u = q[head];
        head++;
        // 不建邻接表，直接扫所有边，找和 u 相邻的点
        for (int k = 0; k < (int)edges.size(); k++) {
            int a = edges[k][0];
            int b = edges[k][1];
            int v = -1;
            if (a == u) v = b;
            if (b == u) v = a;
            if (v >= 0 && dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q[tail] = v;
                tail++;
            }
        }
    }
    return dist;
}`,
      py: `def bfs_distances(n, edges, src):
    # 先建邻接表，再按层 BFS
    adj = [[] for _ in range(n)]
    for e in edges:
        u = e[0]
        v = e[1]
        adj[u].append(v)
        adj[v].append(u)
    dist = [-1] * n
    dist[src] = 0
    q = [src]
    head = 0
    while head < len(q):
        u = q[head]
        head += 1
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                q.append(v)
    return dist`,
      idea: ["把源点放进队列，距离记 0；其余点先记 -1。", "每次取出队头，把还没访问过的邻居距离更新为「队头距离 + 1」并入队。", "队列为空时，所有能到达的点都拿到了最少边数，-1 的就是走不到的。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "BFS 分层"
    },

    /* ---------------- 2. 两点之间最少边数 ---------------- */
    {
      id: "gs-shortest-edges",
      title: "两点之间的最少边数",
      difficulty: "简单",
      fn: "shortest_edge_count",
      params: [["n", "int"], ["edges", "int[][]"], ["st", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一张 `n` 个节点的**无向无权图**（`edges[k] = [u, v]`）和一对端点 `st = [s, t]`，返回从 `s` 走到 `t` 的**最少边数**。若走不到返回 `-1`；若 `s == t` 返回 `0`。",
      constraints: ["2 <= n <= 20", "0 <= edges.length <= 25", "edges[k].length == 2，0 <= edges[k][0] != edges[k][1] < n", "st.length == 2，0 <= st[0], st[1] < n"],
      notes: ["0 → 1 → 2 → 3，一共走 3 条边。", "没有边，两个点互相到不了，返回 -1。", "起点是 1、终点是 0，走一条边。"],
      gen: function (r, i) {
        const g = (i % 2 === 0) ? randGraph(r, 12, 10) : randConnected(r, 11, 3);
        const s = r.int(0, g[0] - 1);
        const t = r.int(0, g[0] - 1);
        return [g[0], g[1], [s, t]];
      },
      edges: [
        [4, [[0, 1], [1, 2], [2, 3]], [0, 3]],
        [3, [], [0, 2]],
        [2, [[0, 1]], [1, 0]],
        [5, [[0, 1], [0, 2], [2, 4]], [0, 4]],
        [3, [[0, 1], [1, 2]], [2, 2]],
        [4, [[0, 1], [2, 3]], [0, 3]]
      ],
      cpp: `int shortest_edge_count(int n, vector<vector<int>>& edges, vector<int>& st) {
    int s = st[0];
    int t = st[1];
    // 从 s 做 BFS，dist[t] 就是答案
    vector<int> dist(n, -1);
    vector<int> q(n);
    int head = 0;
    int tail = 0;
    dist[s] = 0;
    q[tail] = s;
    tail++;
    while (head < tail) {
        int u = q[head];
        head++;
        for (int k = 0; k < (int)edges.size(); k++) {
            int a = edges[k][0];
            int b = edges[k][1];
            int v = -1;
            if (a == u) v = b;
            if (b == u) v = a;
            if (v >= 0 && dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q[tail] = v;
                tail++;
            }
        }
    }
    return dist[t];
}`,
      py: `def shortest_edge_count(n, edges, st):
    s = st[0]
    t = st[1]
    adj = [[] for _ in range(n)]
    for e in edges:
        u = e[0]
        v = e[1]
        adj[u].append(v)
        adj[v].append(u)
    dist = [-1] * n
    dist[s] = 0
    q = [s]
    head = 0
    while head < len(q):
        u = q[head]
        head += 1
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                q.append(v)
    return dist[t]`,
      idea: ["两点之间的最少边数其实就是 BFS 里终点所在的层数。", "从起点开始逐层扩展，第一次碰到终点时停下也能得到答案；这里干脆把整张图的距离都算出来。", "如果终点距离仍是 -1，说明不连通。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "BFS 到终点"
    },

    /* ---------------- 3. 网格左上到右下 ---------------- */
    {
      id: "gs-grid-shortest-steps",
      title: "网格左上到右下的最少步数",
      difficulty: "简单",
      fn: "grid_shortest_steps",
      params: [["grid", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个 0/1 网格 `grid`，`0` 表示可以走的空地，`1` 表示障碍。每一步可以上下左右移动一格，求从左上角 `(0,0)` 走到右下角的最少步数。**保证**左上角与右下角都是 `0`；若走不到返回 `-1`。",
      constraints: ["2 <= rows, cols <= 8", "grid[i][j] 只会是 0 或 1", "grid[0][0] == 0 且 grid[rows-1][cols-1] == 0"],
      points: ["每步只能走一格，不能斜着走。", "0×0 到右下角本身如果就是起点，步数是 0，但这里保证至少 2×2。"],
      notes: ["2×2 全是空地：先向下再向右（或反过来），2 步。", "右上角是障碍，只能先向下再向右，仍是 2 步。", "除了左上角和右下角之外都是障碍，走不到，返回 -1。"],
      gen: function (r, i) {
        const pct = i % 3 === 0 ? 10 : (i % 3 === 1 ? 30 : 45);
        const grid = randGrid(r, 8, 8, pct);
        grid[0][0] = 0;
        grid[grid.length - 1][grid[0].length - 1] = 0;
        return [grid];
      },
      edges: [
        [[[0, 0], [0, 0]]],
        [[[0, 1], [0, 0]]],
        [[[0, 1], [1, 0]]],
        [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]],
        [[[0, 1, 1], [0, 0, 0], [1, 1, 0]]],
        [[[0, 0], [0, 1]]]
      ],
      cpp: `int grid_shortest_steps(vector<vector<int>>& grid) {
    int rows = (int)grid.size();
    int cols = (int)grid[0].size();
    // 网格上无权，BFS 求每格最少步数
    vector<vector<int>> dist;
    for (int i = 0; i < rows; i++) {
        vector<int> row(cols, -1);
        dist.push_back(row);
    }
    vector<int> qr(rows * cols);
    vector<int> qc(rows * cols);
    int head = 0;
    int tail = 0;
    dist[0][0] = 0;
    qr[tail] = 0;
    qc[tail] = 0;
    tail++;
    vector<int> dr(4);
    vector<int> dc(4);
    dr[0] = -1; dr[1] = 1; dr[2] = 0; dr[3] = 0;
    dc[0] = 0; dc[1] = 0; dc[2] = -1; dc[3] = 1;
    while (head < tail) {
        int r = qr[head];
        int c = qc[head];
        head++;
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k];
            int nc = c + dc[k];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            if (grid[nr][nc] == 1) continue;
            if (dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;
            qr[tail] = nr;
            qc[tail] = nc;
            tail++;
        }
    }
    return dist[rows - 1][cols - 1];
}`,
      py: `def grid_shortest_steps(grid):
    rows = len(grid)
    cols = len(grid[0])
    dist = [[-1] * cols for _ in range(rows)]
    dist[0][0] = 0
    qr = [0]
    qc = [0]
    head = 0
    dr = [-1, 1, 0, 0]
    dc = [0, 0, -1, 1]
    while head < len(qr):
        r = qr[head]
        c = qc[head]
        head += 1
        for k in range(4):
            nr = r + dr[k]
            nc = c + dc[k]
            if nr < 0 or nr >= rows or nc < 0 or nc >= cols:
                continue
            if grid[nr][nc] == 1 or dist[nr][nc] != -1:
                continue
            dist[nr][nc] = dist[r][c] + 1
            qr.append(nr)
            qc.append(nc)
    return dist[rows - 1][cols - 1]`,
      idea: ["把左上角当成 BFS 的源点，步数是到源点的曼哈顿式距离。", "队列按步数从近到远扩展，第一次踩到格子时记下的就是最少步数。", "右下角若一直没被访问，就返回 -1。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "网格 BFS"
    },

    /* ---------------- 4. 迷宫起点到终点 ---------------- */
    {
      id: "gs-grid-maze-steps",
      title: "迷宫从起点到终点的最短步数",
      difficulty: "简单",
      fn: "maze_shortest_steps",
      params: [["grid", "int[][]"], ["start", "int[]"], ["goal", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个 0/1 迷宫 `grid`（`0` 能走、`1` 是墙），以及起点 `start = [sr, sc]` 和终点 `goal = [tr, tc]`。每步上下左右移动一格，求从起点到终点的最少步数；走不到返回 `-1`，起点就是终点返回 `0`。**保证**起点和终点都是 `0`。",
      constraints: ["2 <= rows, cols <= 8", "grid[i][j] 只会是 0 或 1", "start.length == goal.length == 2", "grid[start[0]][start[1]] == 0 且 grid[goal[0]][goal[1]] == 0"],
      notes: ["2×2 全空地，从左上到右下走 2 步。", "同一行左端到右端，走 2 步。", "从左上到右下，绕开障碍后是 2 步。"],
      gen: function (r, i) {
        const grid = randGrid(r, 8, 8, i % 2 === 0 ? 20 : 35);
        const rows = grid.length;
        const cols = grid[0].length;
        const sr = r.int(0, rows - 1);
        const sc = r.int(0, cols - 1);
        const tr = r.int(0, rows - 1);
        const tc = r.int(0, cols - 1);
        grid[sr][sc] = 0;
        grid[tr][tc] = 0;
        return [grid, [sr, sc], [tr, tc]];
      },
      edges: [
        [[[0, 0], [0, 0]], [0, 0], [1, 1]],
        [[[0, 0, 0], [0, 0, 0], [0, 0, 0]], [0, 0], [0, 2]],
        [[[0, 1], [0, 0]], [0, 0], [1, 1]],
        [[[0, 1, 1], [0, 1, 0]], [0, 0], [1, 2]],
        [[[0, 0], [0, 0], [0, 0]], [0, 0], [0, 0]],
        [[[0, 0], [1, 0], [0, 0]], [0, 0], [2, 0]]
      ],
      cpp: `int maze_shortest_steps(vector<vector<int>>& grid, vector<int>& start, vector<int>& goal) {
    int rows = (int)grid.size();
    int cols = (int)grid[0].size();
    int sr = start[0];
    int sc = start[1];
    int tr = goal[0];
    int tc = goal[1];
    // 从起点 BFS，dist 记录走到每一格的最少步数
    vector<vector<int>> dist;
    for (int i = 0; i < rows; i++) {
        vector<int> row(cols, -1);
        dist.push_back(row);
    }
    vector<int> qr(rows * cols);
    vector<int> qc(rows * cols);
    int head = 0;
    int tail = 0;
    dist[sr][sc] = 0;
    qr[tail] = sr;
    qc[tail] = sc;
    tail++;
    vector<int> dr(4);
    vector<int> dc(4);
    dr[0] = -1; dr[1] = 1; dr[2] = 0; dr[3] = 0;
    dc[0] = 0; dc[1] = 0; dc[2] = -1; dc[3] = 1;
    while (head < tail) {
        int r = qr[head];
        int c = qc[head];
        head++;
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k];
            int nc = c + dc[k];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            if (grid[nr][nc] == 1) continue;
            if (dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;
            qr[tail] = nr;
            qc[tail] = nc;
            tail++;
        }
    }
    return dist[tr][tc];
}`,
      py: `def maze_shortest_steps(grid, start, goal):
    rows = len(grid)
    cols = len(grid[0])
    sr = start[0]
    sc = start[1]
    tr = goal[0]
    tc = goal[1]
    dist = [[-1] * cols for _ in range(rows)]
    dist[sr][sc] = 0
    qr = [sr]
    qc = [sc]
    head = 0
    dr = [-1, 1, 0, 0]
    dc = [0, 0, -1, 1]
    while head < len(qr):
        r = qr[head]
        c = qc[head]
        head += 1
        for k in range(4):
            nr = r + dr[k]
            nc = c + dc[k]
            if nr < 0 or nr >= rows or nc < 0 or nc >= cols:
                continue
            if grid[nr][nc] == 1 or dist[nr][nc] != -1:
                continue
            dist[nr][nc] = dist[r][c] + 1
            qr.append(nr)
            qc.append(nc)
    return dist[tr][tc]`,
      idea: ["和固定起点的网格最短路一样，只是起点坐标由参数给出。", "从 `start` 入队，按层向外扩展；`dist` 第一次被写入就是最少步数。", "最后直接读 `dist[tr][tc]`，没访问过就是 -1。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "起点 BFS"
    },

    /* ---------------- 5. 每格到最近 0 的距离 ---------------- */
    {
      id: "gs-nearest-zero-matrix",
      title: "每个格子到最近零的距离",
      difficulty: "中等",
      fn: "nearest_zero_distance",
      params: [["mat", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个只含 `0` 和 `1` 的矩阵 `mat`（**至少有一个 0**），返回同样大小的矩阵 `ans`，其中 `ans[i][j]` 是 `(i, j)` 到最近的 `0` 的最少步数（上下左右移动一格算一步）。`0` 所在格子的距离就是 `0`。",
      constraints: ["2 <= rows, cols <= 8", "mat[i][j] 只会是 0 或 1", "矩阵中至少有一个 0"],
      points: ["把所有 0 同时当作源点做多源 BFS，一次就能求出每格到最近 0 的距离。"],
      notes: ["只有左上角是 0，其余格子到它的步数依次是 1、1、2。", "只有右下角是 0，距离矩阵为 [[2,1],[1,0]]。", "全 0 矩阵，每格距离都是 0。"],
      gen: function (r, i) {
        const mat = randGrid(r, 8, 8, i % 2 === 0 ? 62 : 78);
        mat[0][0] = 0;
        return [mat];
      },
      edges: [
        [[[0, 1], [1, 1]]],
        [[[1, 1], [1, 0]]],
        [[[0, 0], [0, 0]]],
        [[[1, 0, 1], [1, 1, 1], [1, 1, 1]]],
        [[[0, 1, 1], [1, 1, 1], [1, 1, 0]]],
        [[[1, 1], [0, 1]]]
      ],
      cpp: `vector<vector<int>> nearest_zero_distance(vector<vector<int>>& mat) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    vector<vector<int>> dist;
    for (int i = 0; i < rows; i++) {
        vector<int> row(cols, -1);
        dist.push_back(row);
    }
    vector<int> qr(rows * cols);
    vector<int> qc(rows * cols);
    int head = 0;
    int tail = 0;
    // 多源 BFS：把所有 0 一起入队，距离都记 0
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (mat[i][j] == 0) {
                dist[i][j] = 0;
                qr[tail] = i;
                qc[tail] = j;
                tail++;
            }
        }
    }
    vector<int> dr(4);
    vector<int> dc(4);
    dr[0] = -1; dr[1] = 1; dr[2] = 0; dr[3] = 0;
    dc[0] = 0; dc[1] = 0; dc[2] = -1; dc[3] = 1;
    while (head < tail) {
        int r = qr[head];
        int c = qc[head];
        head++;
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k];
            int nc = c + dc[k];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            if (dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;
            qr[tail] = nr;
            qc[tail] = nc;
            tail++;
        }
    }
    return dist;
}`,
      py: `def nearest_zero_distance(mat):
    rows = len(mat)
    cols = len(mat[0])
    dist = [[-1] * cols for _ in range(rows)]
    qr = []
    qc = []
    # 多源 BFS：所有 0 一开始就是源点
    for i in range(rows):
        for j in range(cols):
            if mat[i][j] == 0:
                dist[i][j] = 0
                qr.append(i)
                qc.append(j)
    head = 0
    dr = [-1, 1, 0, 0]
    dc = [0, 0, -1, 1]
    while head < len(qr):
        r = qr[head]
        c = qc[head]
        head += 1
        for k in range(4):
            nr = r + dr[k]
            nc = c + dc[k]
            if nr < 0 or nr >= rows or nc < 0 or nc >= cols:
                continue
            if dist[nr][nc] != -1:
                continue
            dist[nr][nc] = dist[r][c] + 1
            qr.append(nr)
            qc.append(nc)
    return dist`,
      idea: ["如果对每个 1 都单独 BFS 会太慢；所有 0 到别的格子的距离可以一起算。", "把全部 0 提前入队、距离设 0，然后跑一次普通 BFS。", "某格第一次被扩展到时，那条路径一定来自最近的 0，所以写下的距离就是答案。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "多源 BFS"
    },

    /* ---------------- 6. 离陆地最远的水格 ---------------- */
    {
      id: "gs-max-distance-to-land",
      title: "离陆地最远的水格距离",
      difficulty: "中等",
      fn: "max_water_distance",
      params: [["mat", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一张 0/1 地图 `mat`，`1` 表示陆地、`0` 表示水（**至少有一块陆地**）。对每个水格算出它到最近陆地的曼哈顿距离（上下左右移动一格算一步），返回这些距离中的**最大值**；如果地图上全是陆地、没有水格，返回 `0`。",
      constraints: ["2 <= rows, cols <= 8", "mat[i][j] 只会是 0 或 1", "矩阵中至少有一个 1"],
      points: ["水格到陆地的距离，可以从所有陆地一起做多源 BFS。"],
      notes: ["只有左上角是陆地，最远的水格是右下角，距离 2。", "全是陆地，没有水格，返回 0。", "只有第一行是陆地，第二行的两个水格到最近陆地都只要 1 步。"],
      gen: function (r, i) {
        const mat = randGrid(r, 8, 8, i % 3 === 0 ? 20 : (i % 3 === 1 ? 30 : 12));
        mat[0][0] = 1;
        return [mat];
      },
      edges: [
        [[[1, 0], [0, 0]]],
        [[[1, 1], [1, 1]]],
        [[[1, 1], [0, 0]]],
        [[[1, 0, 0], [0, 0, 0]]],
        [[[0, 0], [0, 1]]],
        [[[1, 0, 1], [0, 0, 0], [1, 0, 1]]]
      ],
      cpp: `int max_water_distance(vector<vector<int>>& mat) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    vector<vector<int>> dist;
    for (int i = 0; i < rows; i++) {
        vector<int> row(cols, -1);
        dist.push_back(row);
    }
    vector<int> qr(rows * cols);
    vector<int> qc(rows * cols);
    int head = 0;
    int tail = 0;
    // 所有陆地入队，反过来求「每格到最近陆地」
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (mat[i][j] == 1) {
                dist[i][j] = 0;
                qr[tail] = i;
                qc[tail] = j;
                tail++;
            }
        }
    }
    vector<int> dr(4);
    vector<int> dc(4);
    dr[0] = -1; dr[1] = 1; dr[2] = 0; dr[3] = 0;
    dc[0] = 0; dc[1] = 0; dc[2] = -1; dc[3] = 1;
    while (head < tail) {
        int r = qr[head];
        int c = qc[head];
        head++;
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k];
            int nc = c + dc[k];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            if (dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;
            qr[tail] = nr;
            qc[tail] = nc;
            tail++;
        }
    }
    int best = 0;
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (mat[i][j] == 0 && dist[i][j] > best) best = dist[i][j];
        }
    }
    return best;
}`,
      py: `def max_water_distance(mat):
    rows = len(mat)
    cols = len(mat[0])
    dist = [[-1] * cols for _ in range(rows)]
    qr = []
    qc = []
    # 所有陆地都是源点
    for i in range(rows):
        for j in range(cols):
            if mat[i][j] == 1:
                dist[i][j] = 0
                qr.append(i)
                qc.append(j)
    head = 0
    dr = [-1, 1, 0, 0]
    dc = [0, 0, -1, 1]
    while head < len(qr):
        r = qr[head]
        c = qc[head]
        head += 1
        for k in range(4):
            nr = r + dr[k]
            nc = c + dc[k]
            if nr < 0 or nr >= rows or nc < 0 or nc >= cols:
                continue
            if dist[nr][nc] != -1:
                continue
            dist[nr][nc] = dist[r][c] + 1
            qr.append(nr)
            qc.append(nc)
    best = 0
    for i in range(rows):
        for j in range(cols):
            if mat[i][j] == 0 and dist[i][j] > best:
                best = dist[i][j]
    return best`,
      idea: ["把「到最近陆地的距离」倒过来想：从所有陆地同时出发向外扩散。", "多源 BFS 跑完后，每个水格都拿到了到最近陆地的距离。", "扫一遍取最大值；全陆地时没有水格，答案保持 0。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "多源 BFS 取最大"
    },

    /* ---------------- 7. 多源图最短路 ---------------- */
    {
      id: "gs-multi-source-graph-dist",
      title: "多源最短距离",
      difficulty: "中等",
      fn: "multi_source_distances",
      params: [["n", "int"], ["edges", "int[][]"], ["sources", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一张 `n` 个节点的**无向无权图**和一组源点 `sources`（非空，可能有重复）。返回长度为 `n` 的数组，第 `i` 项是节点 `i` 到**最近源点**的最少边数；源点自己记 `0`，走不到任何源点记 `-1`。",
      constraints: ["2 <= n <= 20", "0 <= edges.length <= 25", "1 <= sources.length <= 3，0 <= sources[i] < n", "edges[k].length == 2，0 <= edges[k][0] != edges[k][1] < n"],
      points: ["和单源 BFS 完全一样，只是初始化时把所有源点的距离都设成 0 一起入队。"],
      notes: ["源点是 1 和 3：0、2、4 各走一条边就到最近的源点，答案是 [1,0,1,0,1]。", "两个点都是源点，彼此距离都是 0。", "只有一个源点 2，到 0 要走 2 条边。"],
      gen: function (r, i) {
        const g = i % 2 === 0 ? randConnected(r, 12, 3) : randGraph(r, 10, 8);
        const n = g[0];
        const k = r.int(1, Math.min(3, n));
        const sources = [];
        const seen = {};
        let guard = 0;
        while (sources.length < k && guard < 60) {
          guard++;
          const s = r.int(0, n - 1);
          if (seen[s]) continue;
          seen[s] = true;
          sources.push(s);
        }
        return [n, g[1], sources];
      },
      edges: [
        [5, [[0, 1], [1, 2], [3, 4]], [1, 3]],
        [2, [], [0, 1]],
        [3, [[0, 1], [1, 2]], [2]],
        [4, [[0, 1], [2, 3]], [1, 2]],
        [3, [[0, 1]], [1, 1]],
        [6, [[0, 1], [1, 2], [3, 4], [4, 5]], [2, 4]]
      ],
      cpp: `vector<int> multi_source_distances(int n, vector<vector<int>>& edges, vector<int>& sources) {
    // 多源 BFS：所有源点距离 0，一起放进队列
    vector<int> dist(n, -1);
    vector<int> q(n);
    int head = 0;
    int tail = 0;
    for (int i = 0; i < (int)sources.size(); i++) {
        int s = sources[i];
        if (dist[s] == -1) {
            dist[s] = 0;
            q[tail] = s;
            tail++;
        }
    }
    while (head < tail) {
        int u = q[head];
        head++;
        for (int k = 0; k < (int)edges.size(); k++) {
            int a = edges[k][0];
            int b = edges[k][1];
            int v = -1;
            if (a == u) v = b;
            if (b == u) v = a;
            if (v >= 0 && dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q[tail] = v;
                tail++;
            }
        }
    }
    return dist;
}`,
      py: `def multi_source_distances(n, edges, sources):
    adj = [[] for _ in range(n)]
    for e in edges:
        u = e[0]
        v = e[1]
        adj[u].append(v)
        adj[v].append(u)
    dist = [-1] * n
    q = []
    for s in sources:
        if dist[s] == -1:
            dist[s] = 0
            q.append(s)
    head = 0
    while head < len(q):
        u = q[head]
        head += 1
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                q.append(v)
    return dist`,
      idea: ["单源 BFS 的源点只有一个；多源 BFS 相当于加了一个虚拟超级源点，连向所有真源点。", "把这些源点距离设 0 后一起入队，再按普通 BFS 扩展。", "每个点第一次被访问时，经过的边数就是到最近源点的距离。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "多源 BFS"
    },

    /* ---------------- 8. 有向带权单源最短路 ---------------- */
    {
      id: "gs-dijkstra-distances",
      title: "有向带权图单源最短距离",
      difficulty: "中等",
      fn: "dijkstra_distances",
      params: [["n", "int"], ["edges", "int[][]"], ["src", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一张 `n` 个节点的**有向带权图**，`edges[k] = [u, v, w]` 表示一条从 `u` 指向 `v`、长度为 `w` 的边（`w` 为正整数，无负权）。返回长度为 `n` 的数组，第 `i` 项是从源点 `src` 到 `i` 的最短距离；走不到记 `-1`。",
      constraints: ["2 <= n <= 20", "0 <= edges.length <= 25", "1 <= edges[k][2] <= 9", "edges[k].length == 3，0 <= edges[k][0] != edges[k][1] < n", "0 <= src < n"],
      points: ["边是有方向的，`[u, v, w]` 不能反过来走。", "图可能不连通，不可达的点输出 `-1`。"],
      notes: ["0 → 1 距离 4；到 2 直走 5，走 0 → 1 → 2 也是 5，所以答案是 [0,4,5]。", "源点 1 没有任何出边，只有自己距离 0。", "0 → 1 代价 2，0 → 2 代价 5，但 0 → 1 → 2 只要 4。"],
      gen: function (r, i) {
        const g = randWeighted(r, 10, 12, true);
        return [g[0], g[1], r.int(0, g[0] - 1)];
      },
      edges: [
        [3, [[0, 1, 4], [1, 2, 1], [0, 2, 5]], 0],
        [2, [[0, 1, 7]], 1],
        [3, [[0, 1, 2], [0, 2, 5], [1, 2, 2]], 0],
        [4, [[0, 1, 1], [2, 3, 1]], 0],
        [2, [[0, 1, 9], [1, 0, 2]], 0],
        [5, [[0, 1, 3], [1, 2, 3], [2, 3, 3], [3, 4, 3]], 0]
      ],
      cpp: `vector<int> dijkstra_distances(int n, vector<vector<int>>& edges, int src) {
    int INF = 1000000000;
    vector<int> dist(n, INF);
    vector<int> done(n, 0);
    dist[src] = 0;
    // 每轮挑一个「还没定下来、当前距离最小」的点，把它定下来
    for (int it = 0; it < n; it++) {
        int u = -1;
        int best = INF;
        for (int i = 0; i < n; i++) {
            if (done[i] == 0 && dist[i] < best) {
                best = dist[i];
                u = i;
            }
        }
        if (u == -1) break;
        done[u] = 1;
        // 用 u 去松弛所有从 u 出发的边
        for (int k = 0; k < (int)edges.size(); k++) {
            int a = edges[k][0];
            int b = edges[k][1];
            int w = edges[k][2];
            if (a == u && dist[u] + w < dist[b]) dist[b] = dist[u] + w;
        }
    }
    for (int i = 0; i < n; i++) {
        if (dist[i] >= INF) dist[i] = -1;
    }
    return dist;
}`,
      py: `def dijkstra_distances(n, edges, src):
    INF = 1000000000
    dist = [INF] * n
    done = [False] * n
    dist[src] = 0
    for _ in range(n):
        u = -1
        best = INF
        for i in range(n):
            if not done[i] and dist[i] < best:
                best = dist[i]
                u = i
        if u == -1:
            break
        done[u] = True
        for e in edges:
            a = e[0]
            b = e[1]
            w = e[2]
            if a == u and dist[u] + w < dist[b]:
                dist[b] = dist[u] + w
    for i in range(n):
        if dist[i] >= INF:
            dist[i] = -1
    return dist`,
      idea: ["Dijkstra 的核心是「当前距离最小的未定节点，其最短距离已经确定」。", "每轮在没定下来的点里挑距离最小的，标记为已定，再用它的出边去更新邻居。", "`n` 很小（≤20），用两重循环选点就是 O(n²)；最后把 INF 统一改成 -1。"],
      time: "O(n^2 + n * m)",
      space: "O(n)",
      methodName: "朴素 Dijkstra"
    },

    /* ---------------- 9. 带权无向图两点最短路 ---------------- */
    {
      id: "gs-weighted-two-points",
      title: "带权无向图两点最短路",
      difficulty: "中等",
      fn: "weighted_shortest_path",
      params: [["n", "int"], ["edges", "int[][]"], ["st", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一张 `n` 个节点的**无向带权图**（`edges[k] = [u, v, w]`，`w` 为正整数）和一对端点 `st = [s, t]`。求从 `s` 到 `t` 的最短路径长度；走不到返回 `-1`，`s == t` 返回 `0`。",
      constraints: ["2 <= n <= 20", "0 <= edges.length <= 25", "1 <= edges[k][2] <= 9", "edges[k].length == 3，0 <= edges[k][0] != edges[k][1] < n", "st.length == 2，0 <= st[0], st[1] < n"],
      points: ["无向边两个方向都可以走，权重相同。"],
      notes: ["0 → 1 → 2 → 3，长度 1 + 2 + 3 = 6。", "没有边，两点互相到不了，返回 -1。", "0 → 2 → 1 长度为 2，比直接的 0 → 1 的 9 更短。"],
      gen: function (r, i) {
        const g = randWeighted(r, i % 2 === 0 ? 10 : 16, 14, false);
        const s = r.int(0, g[0] - 1);
        const t = r.int(0, g[0] - 1);
        return [g[0], g[1], [s, t]];
      },
      edges: [
        [4, [[0, 1, 1], [1, 2, 2], [2, 3, 3]], [0, 3]],
        [2, [], [0, 1]],
        [3, [[0, 1, 9], [0, 2, 1], [2, 1, 1]], [0, 1]],
        [4, [[0, 1, 5], [1, 2, 5], [2, 3, 5], [0, 3, 20]], [0, 3]],
        [3, [[0, 1, 4], [1, 2, 4]], [2, 2]],
        [5, [[0, 1, 1], [2, 3, 1]], [0, 4]]
      ],
      cpp: `int weighted_shortest_path(int n, vector<vector<int>>& edges, vector<int>& st) {
    int INF = 1000000000;
    int s = st[0];
    int t = st[1];
    vector<int> dist(n, INF);
    vector<int> done(n, 0);
    dist[s] = 0;
    // 朴素 Dijkstra：每轮确定一个距离最小的节点
    for (int it = 0; it < n; it++) {
        int u = -1;
        int best = INF;
        for (int i = 0; i < n; i++) {
            if (done[i] == 0 && dist[i] < best) {
                best = dist[i];
                u = i;
            }
        }
        if (u == -1) break;
        done[u] = 1;
        for (int k = 0; k < (int)edges.size(); k++) {
            int a = edges[k][0];
            int b = edges[k][1];
            int w = edges[k][2];
            int v = -1;
            if (a == u) v = b;
            if (b == u) v = a;
            if (v == -1) continue;
            if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
        }
    }
    if (dist[t] >= INF) return -1;
    return dist[t];
}`,
      py: `def weighted_shortest_path(n, edges, st):
    INF = 1000000000
    s = st[0]
    t = st[1]
    adj = [[] for _ in range(n)]
    for e in edges:
        u = e[0]
        v = e[1]
        w = e[2]
        adj[u].append([v, w])
        adj[v].append([u, w])
    dist = [INF] * n
    done = [False] * n
    dist[s] = 0
    for _ in range(n):
        u = -1
        best = INF
        for i in range(n):
            if not done[i] and dist[i] < best:
                best = dist[i]
                u = i
        if u == -1:
            break
        done[u] = True
        for e in adj[u]:
            v = e[0]
            w = e[1]
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    if dist[t] >= INF:
        return -1
    return dist[t]`,
      idea: ["带权图上不能再用普通 BFS，要按「当前最短距离」从小到大确定节点。", "每轮挑出还没确定、距离最小的节点标记为已确定，再用它去松弛相邻的边。", "只在起点终点之间求，也可以提前在 t 被确定时结束。"],
      time: "O(n^2 + n * m)",
      space: "O(n + m)",
      methodName: "朴素 Dijkstra"
    },

    /* ---------------- 10. 零一权最短路 ---------------- */
    {
      id: "gs-zero-one-shortest",
      title: "零一权图最短距离",
      difficulty: "中等",
      fn: "zero_one_shortest",
      params: [["n", "int"], ["edges", "int[][]"], ["st", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一张 `n` 个节点的**无向图**，每条边 `edges[k] = [u, v, w]` 的权 `w` 只会是 `0` 或 `1`（可以理解为「免费移动」或「花一步」）。求从 `st[0]` 到 `st[1]` 的最小总权值；走不到返回 `-1`。",
      constraints: ["2 <= n <= 20", "0 <= edges.length <= 25", "edges[k][2] 只会是 0 或 1", "edges[k].length == 3，0 <= edges[k][0] != edges[k][1] < n", "st.length == 2，0 <= st[0], st[1] < n"],
      points: ["权为 0 的边不增加距离，普通 BFS 会算错，需要按边权扩展。"],
      notes: ["前两条边权为 0，最后一条为 1，所以答案是 1。", "两条权 1 的边，总距离 2。", "没有边，走不到，返回 -1。"],
      gen: function (r, i) {
        const g = randWeighted(r, i % 2 === 0 ? 10 : 15, 14, false);
        for (let k = 0; k < g[1].length; k++) g[1][k][2] = r.int(0, 1);
        const s = r.int(0, g[0] - 1);
        const t = r.int(0, g[0] - 1);
        return [g[0], g[1], [s, t]];
      },
      edges: [
        [4, [[0, 1, 0], [1, 2, 0], [2, 3, 1]], [0, 3]],
        [3, [[0, 1, 1], [1, 2, 1]], [0, 2]],
        [2, [], [0, 1]],
        [4, [[0, 1, 1], [0, 2, 0], [2, 3, 1]], [0, 3]],
        [3, [[0, 1, 0], [1, 2, 0]], [2, 0]],
        [5, [[0, 1, 1], [3, 4, 0]], [0, 4]]
      ],
      cpp: `int zero_one_shortest(int n, vector<vector<int>>& edges, vector<int>& st) {
    int INF = 1000000000;
    int s = st[0];
    int t = st[1];
    // 边权只有 0/1，朴素 Dijkstra 一样能算对
    vector<int> dist(n, INF);
    vector<int> done(n, 0);
    dist[s] = 0;
    for (int it = 0; it < n; it++) {
        int u = -1;
        int best = INF;
        for (int i = 0; i < n; i++) {
            if (done[i] == 0 && dist[i] < best) {
                best = dist[i];
                u = i;
            }
        }
        if (u == -1) break;
        done[u] = 1;
        for (int k = 0; k < (int)edges.size(); k++) {
            int a = edges[k][0];
            int b = edges[k][1];
            int w = edges[k][2];
            int v = -1;
            if (a == u) v = b;
            if (b == u) v = a;
            if (v == -1) continue;
            if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
        }
    }
    if (dist[t] >= INF) return -1;
    return dist[t];
}`,
      py: `def zero_one_shortest(n, edges, st):
    INF = 1000000000
    s = st[0]
    t = st[1]
    adj = [[] for _ in range(n)]
    for e in edges:
        u = e[0]
        v = e[1]
        w = e[2]
        adj[u].append([v, w])
        adj[v].append([u, w])
    dist = [INF] * n
    done = [False] * n
    dist[s] = 0
    for _ in range(n):
        u = -1
        best = INF
        for i in range(n):
            if not done[i] and dist[i] < best:
                best = dist[i]
                u = i
        if u == -1:
            break
        done[u] = True
        for e in adj[u]:
            v = e[0]
            w = e[1]
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    if dist[t] >= INF:
        return -1
    return dist[t]`,
      idea: ["0 权边让「边数少」不再等于「距离短」，BFS 的层数口径失效。", "把边权当成真实的长度，用 Dijkstra 按距离从小到大确定节点即可。", "本题 `n` 很小，所以直接用两重循环选最小点就足够快。"],
      time: "O(n^2 + n * m)",
      space: "O(n + m)",
      methodName: "按权 Dijkstra"
    },

    /* ---------------- 11. 最短路径条数 ---------------- */
    {
      id: "gs-count-shortest-paths",
      title: "最短路径的条数",
      difficulty: "中等",
      fn: "count_shortest_paths",
      params: [["n", "int"], ["edges", "int[][]"], ["st", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一张 `n` 个节点的**无向无权图**和一对端点 `st = [s, t]`，返回从 `s` 到 `t` 的**不同最短路径条数**；如果走不到返回 `0`，如果 `s == t` 返回 `1`。两条路径只要经过的边序列不同就算不同。",
      constraints: ["2 <= n <= 20", "0 <= edges.length <= 25", "edges[k].length == 2，0 <= edges[k][0] != edges[k][1] < n", "st.length == 2，0 <= st[0], st[1] < n"],
      points: ["在 BFS 求距离的同时记下「到这个点有多少条最短路」。"],
      notes: ["0 → 2 只有一条最短路 0 → 1 → 2。", "0 → 3 有两条最短路：0 → 1 → 3 和 0 → 2 → 3。", "没有边，走不到，返回 0。"],
      gen: function (r, i) {
        const g = (i % 2 === 0) ? randConnected(r, 9, 3) : randGraph(r, 8, 9);
        const s = r.int(0, g[0] - 1);
        const t = r.int(0, g[0] - 1);
        return [g[0], g[1], [s, t]];
      },
      edges: [
        [3, [[0, 1], [1, 2]], [0, 2]],
        [4, [[0, 1], [0, 2], [1, 3], [2, 3]], [0, 3]],
        [3, [], [0, 2]],
        [5, [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]], [0, 4]],
        [3, [[0, 1], [1, 2], [0, 2]], [0, 2]],
        [5, [[0, 1], [0, 2], [1, 3], [2, 3], [1, 2]], [0, 3]]
      ],
      cpp: `int count_shortest_paths(int n, vector<vector<int>>& edges, vector<int>& st) {
    int s = st[0];
    int t = st[1];
    if (s == t) return 1;
    vector<int> dist(n, -1);
    vector<int> ways(n, 0);
    vector<int> q(n);
    int head = 0;
    int tail = 0;
    dist[s] = 0;
    ways[s] = 1;
    q[tail] = s;
    tail++;
    while (head < tail) {
        int u = q[head];
        head++;
        for (int k = 0; k < (int)edges.size(); k++) {
            int a = edges[k][0];
            int b = edges[k][1];
            int v = -1;
            if (a == u) v = b;
            if (b == u) v = a;
            if (v == -1) continue;
            if (dist[v] == -1) {
                // v 第一次被发现，最短路的方案数先继承 u
                dist[v] = dist[u] + 1;
                ways[v] = ways[u];
                q[tail] = v;
                tail++;
            } else if (dist[v] == dist[u] + 1) {
                // 又多出一条同样短的路
                ways[v] += ways[u];
            }
        }
    }
    return ways[t];
}`,
      py: `def count_shortest_paths(n, edges, st):
    s = st[0]
    t = st[1]
    if s == t:
        return 1
    adj = [[] for _ in range(n)]
    for e in edges:
        u = e[0]
        v = e[1]
        adj[u].append(v)
        adj[v].append(u)
    dist = [-1] * n
    ways = [0] * n
    dist[s] = 0
    ways[s] = 1
    q = [s]
    head = 0
    while head < len(q):
        u = q[head]
        head += 1
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                ways[v] = ways[u]
                q.append(v)
            elif dist[v] == dist[u] + 1:
                ways[v] += ways[u]
    return ways[t]`,
      idea: ["最短路条数可以在求最短距离的 BFS 里顺手统计。", "每个点记 `ways`：从起点到这个点的最短路径有多少条。起点 `ways = 1`。", "第一次发现某点时，它继承上一层父亲的方案数；之后如果又遇到一条同样短的边，就累加。", "因为队列按距离非降序处理，一个点的所有同层父亲都处理完之前它不会被处理，所以累加不会漏。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "BFS 同步计数"
    },

    /* ---------------- 12. 最短路上的顶点个数 ---------------- */
    {
      id: "gs-vertices-on-shortest",
      title: "最短路径上的顶点个数",
      difficulty: "中等",
      fn: "vertices_on_shortest_path",
      params: [["n", "int"], ["edges", "int[][]"], ["st", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一张 `n` 个节点的**无向无权图**和一对端点 `st = [s, t]`。返回**至少出现在一条最短路径上**的顶点个数（包括 `s` 和 `t`）。若 `s` 到 `t` 走不到，返回 `0`。",
      constraints: ["2 <= n <= 20", "0 <= edges.length <= 25", "edges[k].length == 2，0 <= edges[k][0] != edges[k][1] < n", "st.length == 2，0 <= st[0], st[1] < n"],
      points: ["点 `u` 在最短路上当且仅当 `dist(s, u) + dist(u, t) == dist(s, t)`。"],
      notes: ["一条直路，四个点全在最短路上。", "两条长度 2 的路并存，四个点各自都出现在某条最短路上，答案是 4。", "0 到 2 有直边，最短路就是 0 → 2，只有起点和终点在最短路上，答案是 2。"],
      gen: function (r, i) {
        const g = (i % 2 === 0) ? randGraph(r, 12, 10) : randConnected(r, 10, 3);
        const s = r.int(0, g[0] - 1);
        const t = r.int(0, g[0] - 1);
        return [g[0], g[1], [s, t]];
      },
      edges: [
        [4, [[0, 1], [1, 2], [2, 3]], [0, 3]],
        [4, [[0, 1], [0, 2], [1, 3], [2, 3]], [0, 3]],
        [3, [[0, 1], [1, 2], [0, 2]], [0, 2]],
        [5, [[0, 1], [1, 2], [2, 3], [3, 4]], [0, 4]],
        [4, [[0, 1], [2, 3]], [0, 3]],
        [6, [[0, 1], [1, 2], [2, 5], [0, 3], [3, 4], [4, 5]], [0, 5]]
      ],
      cpp: `int vertices_on_shortest_path(int n, vector<vector<int>>& edges, vector<int>& st) {
    int s = st[0];
    int t = st[1];
    // 先从 s 做一次 BFS，得到 ds
    vector<int> ds(n, -1);
    vector<int> q(n);
    int head = 0;
    int tail = 0;
    ds[s] = 0;
    q[tail] = s;
    tail++;
    while (head < tail) {
        int u = q[head];
        head++;
        for (int k = 0; k < (int)edges.size(); k++) {
            int a = edges[k][0];
            int b = edges[k][1];
            int v = -1;
            if (a == u) v = b;
            if (b == u) v = a;
            if (v >= 0 && ds[v] == -1) {
                ds[v] = ds[u] + 1;
                q[tail] = v;
                tail++;
            }
        }
    }
    // 再从 t 做一次 BFS，得到 dt
    vector<int> dt(n, -1);
    head = 0;
    tail = 0;
    dt[t] = 0;
    q[tail] = t;
    tail++;
    while (head < tail) {
        int u = q[head];
        head++;
        for (int k = 0; k < (int)edges.size(); k++) {
            int a = edges[k][0];
            int b = edges[k][1];
            int v = -1;
            if (a == u) v = b;
            if (b == u) v = a;
            if (v >= 0 && dt[v] == -1) {
                dt[v] = dt[u] + 1;
                q[tail] = v;
                tail++;
            }
        }
    }
    if (ds[t] == -1) return 0;
    int d = ds[t];
    int cnt = 0;
    for (int i = 0; i < n; i++) {
        // 能从 s 到 i、也能从 i 到 t，且两段加起来正好是最短距离
        if (ds[i] != -1 && dt[i] != -1 && ds[i] + dt[i] == d) cnt++;
    }
    return cnt;
}`,
      py: `def gs_bfs_dist(n, edges, src):
    adj = [[] for _ in range(n)]
    for e in edges:
        u = e[0]
        v = e[1]
        adj[u].append(v)
        adj[v].append(u)
    dist = [-1] * n
    dist[src] = 0
    q = [src]
    head = 0
    while head < len(q):
        u = q[head]
        head += 1
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                q.append(v)
    return dist

def vertices_on_shortest_path(n, edges, st):
    s = st[0]
    t = st[1]
    ds = gs_bfs_dist(n, edges, s)
    dt = gs_bfs_dist(n, edges, t)
    if ds[t] == -1:
        return 0
    d = ds[t]
    cnt = 0
    for i in range(n):
        if ds[i] != -1 and dt[i] != -1 and ds[i] + dt[i] == d:
            cnt += 1
    return cnt`,
      idea: ["正着从 s 跑一次 BFS 得到 `ds`，反着从 t 跑一次得到 `dt`。", "点 `u` 落在某条最短路上，当且仅当 `ds[u] + dt[u] == ds[t]` 且两端都可达。", "扫一遍统计满足条件的点数；连不通时 `ds[t] == -1`，答案 0。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "双向 BFS 判定"
    },

    /* ---------------- 13. 马的最少步数 ---------------- */
    {
      id: "gs-knight-min-moves",
      title: "国际象棋马的移动步数",
      difficulty: "中等",
      fn: "knight_min_moves",
      params: [["start", "int[]"], ["goal", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "在一个标准的 `8 × 8` 棋盘上，棋子「马」每次走「日」字（横 1 竖 2 或横 2 竖 1，共 8 种走法）。给定起点 `start = [sr, sc]` 和终点 `goal = [tr, tc]`（行、列编号均为 `0` 到 `7`），返回马从起点走到终点的**最少步数**。棋盘上没有障碍。",
      constraints: ["0 <= start[0], start[1], goal[0], goal[1] <= 7", "start.length == goal.length == 2", "棋盘固定为 8 × 8"],
      notes: ["起点就是终点，0 步。", "从 (0,0) 一步可以跳到 (1,2)。", "从 (0,0) 一步也可以跳到 (2,1)。"],
      gen: function (r, i) {
        if (i % 3 === 0) {
          const a = r.int(0, 7);
          const b = r.int(0, 7);
          return [[a, b], [r.int(0, 7), r.int(0, 7)]];
        }
        return [[r.int(0, 7), r.int(0, 7)], [r.int(0, 7), r.int(0, 7)]];
      },
      edges: [
        [[0, 0], [0, 0]],
        [[0, 0], [1, 2]],
        [[0, 0], [2, 1]],
        [[0, 0], [0, 1]],
        [[7, 7], [0, 0]],
        [[3, 3], [3, 3]],
        [[0, 0], [7, 7]]
      ],
      cpp: `int knight_min_moves(vector<int>& start, vector<int>& goal) {
    int sr = start[0];
    int sc = start[1];
    int tr = goal[0];
    int tc = goal[1];
    vector<vector<int>> dist;
    for (int i = 0; i < 8; i++) {
        vector<int> row(8, -1);
        dist.push_back(row);
    }
    vector<int> qr(64);
    vector<int> qc(64);
    int head = 0;
    int tail = 0;
    dist[sr][sc] = 0;
    qr[tail] = sr;
    qc[tail] = sc;
    tail++;
    vector<int> dr(8);
    vector<int> dc(8);
    dr[0] = 1; dr[1] = 1; dr[2] = -1; dr[3] = -1;
    dr[4] = 2; dr[5] = 2; dr[6] = -2; dr[7] = -2;
    dc[0] = 2; dc[1] = -2; dc[2] = 2; dc[3] = -2;
    dc[4] = 1; dc[5] = -1; dc[6] = 1; dc[7] = -1;
    // 棋盘上无权，BFS 第一次到达就是最少步数
    while (head < tail) {
        int r = qr[head];
        int c = qc[head];
        head++;
        for (int k = 0; k < 8; k++) {
            int nr = r + dr[k];
            int nc = c + dc[k];
            if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
            if (dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;
            qr[tail] = nr;
            qc[tail] = nc;
            tail++;
        }
    }
    return dist[tr][tc];
}`,
      py: `def knight_min_moves(start, goal):
    sr = start[0]
    sc = start[1]
    tr = goal[0]
    tc = goal[1]
    dist = [[-1] * 8 for _ in range(8)]
    dist[sr][sc] = 0
    qr = [sr]
    qc = [sc]
    head = 0
    dr = [1, 1, -1, -1, 2, 2, -2, -2]
    dc = [2, -2, 2, -2, 1, -1, 1, -1]
    while head < len(qr):
        r = qr[head]
        c = qc[head]
        head += 1
        for k in range(8):
            nr = r + dr[k]
            nc = c + dc[k]
            if nr < 0 or nr >= 8 or nc < 0 or nc >= 8:
                continue
            if dist[nr][nc] != -1:
                continue
            dist[nr][nc] = dist[r][c] + 1
            qr.append(nr)
            qc.append(nc)
    return dist[tr][tc]`,
      idea: ["把棋盘的每个格子看成一个节点，8 种马步看成 8 条无向边。", "从起点做 BFS，第一次到达某格时的层数就是最少步数。", "棋盘只有 64 格，搜索非常快。"],
      time: "O(64)",
      space: "O(64)",
      methodName: "棋盘 BFS"
    },

    /* ---------------- 14. 八方向网格 ---------------- */
    {
      id: "gs-grid-eight-dir-steps",
      title: "八方向网格最短步数",
      difficulty: "中等",
      fn: "grid_eight_dir_steps",
      params: [["grid", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个 0/1 网格 `grid`（`0` 可走、`1` 是障碍），每一步可以走上下左右，也可以**斜着走**（共 8 个方向）。求从左上角 `(0,0)` 到右下角的最少步数；走不到返回 `-1`。**保证**左上角与右下角都是 `0`。",
      constraints: ["2 <= rows, cols <= 8", "grid[i][j] 只会是 0 或 1", "grid[0][0] == 0 且 grid[rows-1][cols-1] == 0"],
      points: ["斜着走一步可以同时改变行和列，所以障碍物布局很关键。", "只要目标格不是障碍，斜着走是允许的，不要求另外两个角为空。"],
      notes: ["2×2 全空地，斜着一步就到，答案是 1。", "两个障碍都在非对角位置，仍然可以斜着一步到终点。", "左下角也是空地，斜着走一步就能到右下角。"],
      gen: function (r, i) {
        const pct = i % 3 === 0 ? 15 : (i % 3 === 1 ? 30 : 45);
        const grid = randGrid(r, 8, 8, pct);
        grid[0][0] = 0;
        grid[grid.length - 1][grid[0].length - 1] = 0;
        return [grid];
      },
      edges: [
        [[[0, 0], [0, 0]]],
        [[[0, 1], [1, 0]]],
        [[[0, 1], [0, 0]]],
        [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]],
        [[[0, 1, 1], [1, 1, 1], [1, 1, 0]]],
        [[[0, 1], [0, 0]]],
        [[[0, 1, 1], [1, 0, 0], [1, 0, 0]]]
      ],
      cpp: `int grid_eight_dir_steps(vector<vector<int>>& grid) {
    int rows = (int)grid.size();
    int cols = (int)grid[0].size();
    vector<vector<int>> dist;
    for (int i = 0; i < rows; i++) {
        vector<int> row(cols, -1);
        dist.push_back(row);
    }
    vector<int> qr(rows * cols);
    vector<int> qc(rows * cols);
    int head = 0;
    int tail = 0;
    dist[0][0] = 0;
    qr[tail] = 0;
    qc[tail] = 0;
    tail++;
    // 8 个方向：上下左右 + 4 个斜角
    vector<int> dr(8);
    vector<int> dc(8);
    dr[0] = -1; dr[1] = 1; dr[2] = 0; dr[3] = 0;
    dr[4] = -1; dr[5] = -1; dr[6] = 1; dr[7] = 1;
    dc[0] = 0; dc[1] = 0; dc[2] = -1; dc[3] = 1;
    dc[4] = -1; dc[5] = 1; dc[6] = -1; dc[7] = 1;
    while (head < tail) {
        int r = qr[head];
        int c = qc[head];
        head++;
        for (int k = 0; k < 8; k++) {
            int nr = r + dr[k];
            int nc = c + dc[k];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            if (grid[nr][nc] == 1) continue;
            if (dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;
            qr[tail] = nr;
            qc[tail] = nc;
            tail++;
        }
    }
    return dist[rows - 1][cols - 1];
}`,
      py: `def grid_eight_dir_steps(grid):
    rows = len(grid)
    cols = len(grid[0])
    dist = [[-1] * cols for _ in range(rows)]
    dist[0][0] = 0
    qr = [0]
    qc = [0]
    head = 0
    dr = [-1, 1, 0, 0, -1, -1, 1, 1]
    dc = [0, 0, -1, 1, -1, 1, -1, 1]
    while head < len(qr):
        r = qr[head]
        c = qc[head]
        head += 1
        for k in range(8):
            nr = r + dr[k]
            nc = c + dc[k]
            if nr < 0 or nr >= rows or nc < 0 or nc >= cols:
                continue
            if grid[nr][nc] == 1 or dist[nr][nc] != -1:
                continue
            dist[nr][nc] = dist[r][c] + 1
            qr.append(nr)
            qc.append(nc)
    return dist[rows - 1][cols - 1]`,
      idea: ["和四方向网格 BFS 一模一样，只是方向表从 4 个扩成 8 个。", "斜着走不检查中间格，只检查落点是否可以走。", "第一次到达右下角时的层数就是最少步数。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "八方向 BFS"
    },

    /* ---------------- 15. 路径最大边权最小 ---------------- */
    {
      id: "gs-minimax-edge-path",
      title: "路径最大边权的最小值",
      difficulty: "困难",
      fn: "minimax_path_weight",
      params: [["n", "int"], ["edges", "int[][]"], ["st", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一张 `n` 个节点的**无向带权图**（`edges[k] = [u, v, w]`）和一对端点 `st = [s, t]`。在 `s` 到 `t` 的所有路径中，每条路径的「分数」是它经过的最大的边权；返回所有路径分数中的**最小值**。走不到返回 `-1`，`s == t` 返回 `0`。",
      constraints: ["2 <= n <= 20", "0 <= edges.length <= 25", "1 <= edges[k][2] <= 9", "edges[k].length == 3，0 <= edges[k][0] != edges[k][1] < n", "st.length == 2，0 <= st[0], st[1] < n"],
      points: ["每条路径关心的是「最坏的那条边」，所以要最小化路径上的最大边权。"],
      notes: ["唯一的路 0 → 1 → 2，最大边权是 5。", "直接走 0 → 1 → 3 最大边权 9；走 0 → 2 → 1 → 3 最大边权 3，取 3。", "没有边，走不到，返回 -1。"],
      gen: function (r, i) {
        const g = (i % 2 === 0) ? randWeighted(r, 10, 12, false) : randWeighted(r, 16, 16, false);
        const s = r.int(0, g[0] - 1);
        const t = r.int(0, g[0] - 1);
        return [g[0], g[1], [s, t]];
      },
      edges: [
        [3, [[0, 1, 5], [1, 2, 3]], [0, 2]],
        [4, [[0, 1, 9], [0, 2, 2], [2, 1, 3], [1, 3, 1]], [0, 3]],
        [2, [], [0, 1]],
        [3, [[0, 1, 4], [1, 2, 6]], [0, 2]],
        [2, [[0, 1, 9]], [1, 1]],
        [4, [[0, 1, 2], [1, 2, 8], [0, 3, 7], [3, 2, 4]], [0, 2]]
      ],
      cpp: `int minimax_path_weight(int n, vector<vector<int>>& edges, vector<int>& st) {
    int INF = 1000000000;
    int s = st[0];
    int t = st[1];
    // dist[x] 表示「s 到 x 的路径中，最大边权的最小可能值」
    vector<int> dist(n, INF);
    vector<int> done(n, 0);
    dist[s] = 0;
    for (int it = 0; it < n; it++) {
        int u = -1;
        int best = INF;
        for (int i = 0; i < n; i++) {
            if (done[i] == 0 && dist[i] < best) {
                best = dist[i];
                u = i;
            }
        }
        if (u == -1) break;
        done[u] = 1;
        for (int k = 0; k < (int)edges.size(); k++) {
            int a = edges[k][0];
            int b = edges[k][1];
            int w = edges[k][2];
            int v = -1;
            if (a == u) v = b;
            if (b == u) v = a;
            if (v == -1) continue;
            // 走这条边后的分数是 max(原来的分数, 这条边权)
            int cand = dist[u] > w ? dist[u] : w;
            if (cand < dist[v]) dist[v] = cand;
        }
    }
    if (dist[t] >= INF) return -1;
    return dist[t];
}`,
      py: `def minimax_path_weight(n, edges, st):
    INF = 1000000000
    s = st[0]
    t = st[1]
    dist = [INF] * n
    done = [False] * n
    dist[s] = 0
    for _ in range(n):
        u = -1
        best = INF
        for i in range(n):
            if not done[i] and dist[i] < best:
                best = dist[i]
                u = i
        if u == -1:
            break
        done[u] = True
        for e in edges:
            a = e[0]
            b = e[1]
            w = e[2]
            v = -1
            if a == u:
                v = b
            if b == u:
                v = a
            if v == -1:
                continue
            cand = dist[u] if dist[u] > w else w
            if cand < dist[v]:
                dist[v] = cand
    if dist[t] >= INF:
        return -1
    return dist[t]`,
      idea: ["把「路径长度」换成「路径上最大边权」，加法换成取最大值：`cand = max(dist[u], w)`。", "取最大值对每个点仍然满足最优子结构，所以 Dijkstra 的贪心框架照样成立。", "每轮确定当前分数最小的节点，再用它更新邻居；最后 `dist[t]` 就是最小的最大边权。"],
      time: "O(n^2 + n * m)",
      space: "O(n)",
      methodName: "改造 Dijkstra"
    },

    /* ---------------- 16. 恰好 k 条边 ---------------- */
    {
      id: "gs-exactly-k-edges",
      title: "恰好走k条边的最短距离",
      difficulty: "困难",
      fn: "exactly_k_edges",
      params: [["n", "int"], ["edges", "int[][]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一张 `n` 个节点的**有向带权图**（`edges[k] = [u, v, w]`，`w` 为正整数）。求从节点 `0` 走到节点 `n-1`、**恰好经过 `k` 条边**（可以重复经过点和边）的最小总长度；不存在这样的走法返回 `-1`。",
      constraints: ["2 <= n <= 8", "0 <= edges.length <= 12", "1 <= edges[e][2] <= 9", "edges[e].length == 3，0 <= edges[e][0] != edges[e][1] < n", "1 <= k <= 8"],
      points: ["「恰好 k 条边」是多一维的限制，不能只记当前最短路；要按步数一层层推。"],
      notes: ["两步：0 → 1 → 2，长度 1 + 1 = 2。", "一步：0 → 2 直接走，长度 5。", "只有一条 0 → 1 的边，走 1 步直接到达，长度 3。"],
      gen: function (r, i) {
        if (i % 3 === 0) {
          const n = r.int(2, 6);
          const edges = [];
          for (let v = 1; v < n; v++) edges.push([v - 1, v, r.int(1, 9)]);
          return [n, edges, n - 1];
        }
        const g = randWeighted(r, 8, 12, true);
        return [g[0], g[1], r.int(1, 8)];
      },
      edges: [
        [3, [[0, 1, 1], [1, 2, 1], [0, 2, 5]], 2],
        [3, [[0, 1, 1], [1, 2, 1], [0, 2, 5]], 1],
        [2, [[0, 1, 3]], 1],
        [3, [[0, 1, 1], [1, 2, 1]], 3],
        [4, [[0, 1, 2], [1, 2, 2], [2, 3, 2], [0, 3, 100]], 3],
        [2, [[0, 1, 3]], 2],
        [3, [[0, 1, 1], [1, 0, 1], [1, 2, 1]], 2]
      ],
      cpp: `int exactly_k_edges(int n, vector<vector<int>>& edges, int k) {
    int INF = 1000000000;
    // cur[v]：从 0 走「当前步数」条边到达 v 的最小代价
    vector<int> cur(n, INF);
    cur[0] = 0;
    for (int step = 0; step < k; step++) {
        vector<int> nxt(n, INF);
        for (int e = 0; e < (int)edges.size(); e++) {
            int u = edges[e][0];
            int v = edges[e][1];
            int w = edges[e][2];
            if (cur[u] < INF && cur[u] + w < nxt[v]) nxt[v] = cur[u] + w;
        }
        for (int i = 0; i < n; i++) cur[i] = nxt[i];
    }
    if (cur[n - 1] >= INF) return -1;
    return cur[n - 1];
}`,
      py: `def exactly_k_edges(n, edges, k):
    INF = 1000000000
    cur = [INF] * n
    cur[0] = 0
    for _ in range(k):
        nxt = [INF] * n
        for e in edges:
            u = e[0]
            v = e[1]
            w = e[2]
            if cur[u] < INF and cur[u] + w < nxt[v]:
                nxt[v] = cur[u] + w
        for i in range(n):
            cur[i] = nxt[i]
    if cur[n - 1] >= INF:
        return -1
    return cur[n - 1]`,
      idea: ["普通最短路只管「到某点的最小代价」，但这里还要求恰好 `k` 条边，所以状态要带上步数。", "`cur[v]` 表示走满当前步数到 `v` 的最小代价，初始时只有 `cur[0] = 0`。", "每多走一步，就枚举所有边把 `cur` 推到 `nxt`；重复 `k` 轮后看 `cur[n-1]`。", "复杂度 `O(k * m)`，`n`、`k` 都很小，完全够用。"],
      time: "O(k * m)",
      space: "O(n)",
      methodName: "按步数分层 DP"
    },

    /* ---------------- 17. 必须经过某点 ---------------- */
    {
      id: "gs-through-node",
      title: "必须经过某点的最短路径",
      difficulty: "中等",
      fn: "path_through_node",
      params: [["n", "int"], ["edges", "int[][]"], ["c", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一张 `n` 个节点的**无向无权图**和一个中间点 `c`。求从节点 `0` 走到节点 `n-1`、并且**必须经过 `c`** 的最少边数；不存在这样的走法返回 `-1`。同一节点经过多次不算重复，这里只关心长度。",
      constraints: ["2 <= n <= 20", "0 <= edges.length <= 25", "edges[k].length == 2，0 <= edges[k][0] != edges[k][1] < n", "0 <= c < n"],
      points: ["必须经过 `c`，整条路可以拆成 `0 → c` 和 `c → n-1` 两段。"],
      notes: ["0 → 1 用 1 步，1 → 3 用 2 步，合计 3 步。", "0 和 2 不连通，经过 2 的路不可能存在，返回 -1。", "n = 3 时终点就是 2，0 → 2 一条边直达且正好经过 2，长度 1。"],
      gen: function (r, i) {
        const g = (i % 2 === 0) ? randConnected(r, 12, 3) : randGraph(r, 10, 9);
        const n = g[0];
        const c = n >= 3 ? r.int(1, n - 2) : r.int(0, n - 1);
        return [n, g[1], c];
      },
      edges: [
        [4, [[0, 1], [1, 2], [2, 3]], 1],
        [4, [[0, 1], [2, 3]], 2],
        [3, [[0, 2], [2, 1]], 2],
        [5, [[0, 1], [1, 2], [2, 3], [3, 4]], 2],
        [3, [[0, 1], [1, 2]], 1],
        [4, [[0, 1], [0, 2], [2, 3]], 1]
      ],
      cpp: `int path_through_node(int n, vector<vector<int>>& edges, int c) {
    // 先从 0 做一次 BFS
    vector<int> d0(n, -1);
    vector<int> q(n);
    int head = 0;
    int tail = 0;
    d0[0] = 0;
    q[tail] = 0;
    tail++;
    while (head < tail) {
        int u = q[head];
        head++;
        for (int k = 0; k < (int)edges.size(); k++) {
            int a = edges[k][0];
            int b = edges[k][1];
            int v = -1;
            if (a == u) v = b;
            if (b == u) v = a;
            if (v >= 0 && d0[v] == -1) {
                d0[v] = d0[u] + 1;
                q[tail] = v;
                tail++;
            }
        }
    }
    // 再从 c 做一次 BFS
    vector<int> dc(n, -1);
    head = 0;
    tail = 0;
    dc[c] = 0;
    q[tail] = c;
    tail++;
    while (head < tail) {
        int u = q[head];
        head++;
        for (int k = 0; k < (int)edges.size(); k++) {
            int a = edges[k][0];
            int b = edges[k][1];
            int v = -1;
            if (a == u) v = b;
            if (b == u) v = a;
            if (v >= 0 && dc[v] == -1) {
                dc[v] = dc[u] + 1;
                q[tail] = v;
                tail++;
            }
        }
    }
    if (d0[c] == -1 || dc[n - 1] == -1) return -1;
    return d0[c] + dc[n - 1];
}`,
      py: `def path_through_node(n, edges, c):
    adj = [[] for _ in range(n)]
    for e in edges:
        u = e[0]
        v = e[1]
        adj[u].append(v)
        adj[v].append(u)
    def bfs(src):
        dist = [-1] * n
        dist[src] = 0
        q = [src]
        head = 0
        while head < len(q):
            u = q[head]
            head += 1
            for v in adj[u]:
                if dist[v] == -1:
                    dist[v] = dist[u] + 1
                    q.append(v)
        return dist
    d0 = bfs(0)
    dc = bfs(c)
    if d0[c] == -1 or dc[n - 1] == -1:
        return -1
    return d0[c] + dc[n - 1]`,
      idea: ["路径 `0 → c → n-1` 可以看成两段独立的最短路拼起来。", "从 0 做一次 BFS 得到到 `c` 的距离，从 `c` 再做一次 BFS 得到到 `n-1` 的距离。", "两段任意一段不可达，就说明不存在经过 `c` 的走法，返回 -1。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "两次 BFS"
    },

    /* ---------------- 18. 全源最短路矩阵 ---------------- */
    {
      id: "gs-all-pairs-floyd-matrix",
      title: "全源最短距离矩阵",
      difficulty: "困难",
      fn: "all_pairs_shortest",
      params: [["n", "int"], ["edges", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一张 `n` 个节点的**有向带权图**（`edges[k] = [u, v, w]`，`w` 为正整数，可能有重边）。返回 `n × n` 的矩阵 `ans`，`ans[i][j]` 是 `i` 到 `j` 的最短距离；`i` 到 `j` 不可达时记 `-1`，`i == j` 记 `0`。",
      constraints: ["2 <= n <= 8", "0 <= edges.length <= 12", "1 <= edges[k][2] <= 9", "edges[k].length == 3，0 <= edges[k][0] != edges[k][1] < n"],
      points: ["`n` 只有 8，可以用 Floyd 三重循环一次求出所有点对的距离。", "重边取最短的那条即可。"],
      notes: ["只有 0 → 1 一条长度 3 的边：0 到 1 是 3，1 到 0 走不到记 -1。", "0 → 1 → 2 总长 2，比直连的 5 更短。", "没有任何边，除自己外都不可达。"],
      gen: function (r, i) {
        const g = randWeighted(r, 8, 12, true);
        return [g[0], g[1]];
      },
      edges: [
        [2, [[0, 1, 3]]],
        [3, [[0, 1, 1], [1, 2, 1], [0, 2, 5]]],
        [2, []],
        [3, [[1, 2, 4], [0, 2, 9]]],
        [3, [[0, 1, 2], [1, 0, 3], [1, 2, 1]]],
        [4, [[0, 1, 9], [0, 1, 2], [1, 2, 2], [2, 3, 2]]]
      ],
      cpp: `vector<vector<int>> all_pairs_shortest(int n, vector<vector<int>>& edges) {
    int INF = 1000000000;
    vector<vector<int>> d;
    for (int i = 0; i < n; i++) {
        vector<int> row(n, INF);
        d.push_back(row);
    }
    for (int i = 0; i < n; i++) d[i][i] = 0;
    // 先放直接边，重边只保留最短
    for (int k = 0; k < (int)edges.size(); k++) {
        int u = edges[k][0];
        int v = edges[k][1];
        int w = edges[k][2];
        if (w < d[u][v]) d[u][v] = w;
    }
    // Floyd：枚举中间点 k，再枚举起点 i 和终点 j
    for (int k = 0; k < n; k++) {
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (d[i][k] >= INF || d[k][j] >= INF) continue;
                if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
            }
        }
    }
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            if (d[i][j] >= INF) d[i][j] = -1;
        }
    }
    return d;
}`,
      py: `def all_pairs_shortest(n, edges):
    INF = 1000000000
    d = [[INF] * n for _ in range(n)]
    for i in range(n):
        d[i][i] = 0
    for e in edges:
        u = e[0]
        v = e[1]
        w = e[2]
        if w < d[u][v]:
            d[u][v] = w
    # Floyd 三重循环
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if d[i][k] >= INF or d[k][j] >= INF:
                    continue
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
    for i in range(n):
        for j in range(n):
            if d[i][j] >= INF:
                d[i][j] = -1
    return d`,
      idea: ["求所有点对的最短路，`n` 很小时 Floyd 最省事。", "`d[i][j]` 先填直接边的长度，再以每个点 `k` 作为中转站去更新所有 `i → k → j`。", "三重循环结束后，`d[i][j]` 就是全源最短路；把 INF 统一换成 -1，对角线保持 0。"],
      time: "O(n^3)",
      space: "O(n^2)",
      methodName: "Floyd 全源最短路"
    },

    /* ---------------- 19. 恰好 k 步的节点数 ---------------- */
    {
      id: "gs-distance-k-count",
      title: "恰好k步能到达的节点数",
      difficulty: "中等",
      fn: "count_nodes_at_distance",
      params: [["n", "int"], ["edges", "int[][]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一张 `n` 个节点的**无向无权图**，从节点 `0` 出发。返回**最短距离恰好为 `k`** 的节点个数（不包含距离更近的点；`k = 0` 时只有节点 0 自己）。",
      constraints: ["2 <= n <= 20", "0 <= edges.length <= 25", "edges[k].length == 2，0 <= edges[k][0] != edges[k][1] < n", "0 <= k <= 8"],
      points: ["「恰好 k 步能到达」按最短距离算，不是随便走 k 步到得了。"],
      notes: ["从 0 出发走 2 条边只能到 2，答案是 1。", "距离 2 的节点只有 3，答案是 1。", "和 0 相邻的是 1 和 2，答案是 2。"],
      gen: function (r, i) {
        let g;
        if (i % 3 === 0) {
          g = randConnected(r, 14, 3);
        } else if (i % 3 === 1) {
          g = randGraph(r, 12, 10);
        } else {
          const n = r.int(2, 12);
          const edges = [];
          for (let v = 1; v < n; v++) edges.push([0, v]);
          g = [n, edges];
        }
        return [g[0], g[1], r.int(0, 8)];
      },
      edges: [
        [5, [[0, 1], [1, 2], [2, 3], [3, 4]], 2],
        [4, [[0, 1], [0, 2], [1, 3], [2, 3]], 2],
        [3, [[0, 1], [1, 2], [0, 2]], 1],
        [3, [[0, 1], [1, 2]], 0],
        [3, [[0, 1], [1, 2]], 5],
        [5, [[0, 1], [0, 2], [0, 3], [0, 4]], 1]
      ],
      cpp: `int count_nodes_at_distance(int n, vector<vector<int>>& edges, int k) {
    vector<int> dist(n, -1);
    vector<int> q(n);
    int head = 0;
    int tail = 0;
    dist[0] = 0;
    q[tail] = 0;
    tail++;
    while (head < tail) {
        int u = q[head];
        head++;
        for (int e = 0; e < (int)edges.size(); e++) {
            int a = edges[e][0];
            int b = edges[e][1];
            int v = -1;
            if (a == u) v = b;
            if (b == u) v = a;
            if (v >= 0 && dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q[tail] = v;
                tail++;
            }
        }
    }
    int cnt = 0;
    for (int i = 0; i < n; i++) {
        if (dist[i] == k) cnt++;
    }
    return cnt;
}`,
      py: `def count_nodes_at_distance(n, edges, k):
    adj = [[] for _ in range(n)]
    for e in edges:
        u = e[0]
        v = e[1]
        adj[u].append(v)
        adj[v].append(u)
    dist = [-1] * n
    dist[0] = 0
    q = [0]
    head = 0
    while head < len(q):
        u = q[head]
        head += 1
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                q.append(v)
    cnt = 0
    for i in range(n):
        if dist[i] == k:
            cnt += 1
    return cnt`,
      idea: ["从 0 做一次 BFS 求出到每个点的最短距离。", "扫一遍统计距离恰好等于 `k` 的节点数。", "距 0 更近的点即使多绕几步也能走 k 步，但按最短距离口径不算在内。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "BFS 后统计"
    },

    /* ---------------- 20. 无权图的直径 ---------------- */
    {
      id: "gs-farthest-node-distance",
      title: "无权图的直径",
      difficulty: "中等",
      fn: "diameter",
      params: [["n", "int"], ["edges", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一张 `n` 个节点的**连通无向无权图**。定义两个点之间的距离为它们之间的最少边数，图的**直径**是所有点对距离中的最大值。返回这张图的直径。",
      constraints: ["2 <= n <= 16", "n - 1 <= edges.length <= 25", "graph 保证连通", "edges[k].length == 2，0 <= edges[k][0] != edges[k][1] < n"],
      points: ["对每个点各做一次 BFS，取所有距离里的最大值就是直径。"],
      notes: ["一条链 0-1-2-3，最远的两点是 0 和 3，直径 3。", "三角形里任意两点都只差 1 条边，直径 1。", "只有一条边，直径 1。"],
      gen: function (r, i) {
        const g = (i % 2 === 0) ? randConnected(r, 16, 3) : randConnected(r, 10, 5);
        return [g[0], g[1]];
      },
      edges: [
        [4, [[0, 1], [1, 2], [2, 3]]],
        [3, [[0, 1], [1, 2], [0, 2]]],
        [2, [[0, 1]]],
        [5, [[0, 1], [1, 2], [2, 3], [3, 4], [2, 4]]],
        [3, [[0, 1], [1, 2]]],
        [6, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]]]
      ],
      cpp: `int diameter(int n, vector<vector<int>>& edges) {
    int best = 0;
    vector<int> q(n);
    // 枚举每个点作为起点做 BFS，取所有最短距离的最大值
    for (int src = 0; src < n; src++) {
        vector<int> dist(n, -1);
        int head = 0;
        int tail = 0;
        dist[src] = 0;
        q[tail] = src;
        tail++;
        while (head < tail) {
            int u = q[head];
            head++;
            for (int e = 0; e < (int)edges.size(); e++) {
                int a = edges[e][0];
                int b = edges[e][1];
                int v = -1;
                if (a == u) v = b;
                if (b == u) v = a;
                if (v >= 0 && dist[v] == -1) {
                    dist[v] = dist[u] + 1;
                    q[tail] = v;
                    tail++;
                }
            }
        }
        for (int i = 0; i < n; i++) {
            if (dist[i] > best) best = dist[i];
        }
    }
    return best;
}`,
      py: `def diameter(n, edges):
    adj = [[] for _ in range(n)]
    for e in edges:
        u = e[0]
        v = e[1]
        adj[u].append(v)
        adj[v].append(u)
    best = 0
    for src in range(n):
        dist = [-1] * n
        dist[src] = 0
        q = [src]
        head = 0
        while head < len(q):
            u = q[head]
            head += 1
            for v in adj[u]:
                if dist[v] == -1:
                    dist[v] = dist[u] + 1
                    q.append(v)
        for i in range(n):
            if dist[i] > best:
                best = dist[i]
    return best`,
      idea: ["直径是「所有点对最短距离的最大值」，直接枚举起点做 BFS 最稳妥。", "每个起点 BFS 一次得到它到所有点的距离，取其中的最大值作为该起点的偏心率。", "所有偏心率的再取最大，就是图的直径；`n` 很小，O(n × (n+m)) 完全够。"],
      time: "O(n * (n + m))",
      space: "O(n + m)",
      methodName: "逐点 BFS"
    },

    /* ---------------- 21. 到所有点距离之和 ---------------- */
    {
      id: "gs-sum-shortest-distances",
      title: "到所有点最短距离之和",
      difficulty: "中等",
      fn: "sum_of_distances",
      params: [["n", "int"], ["edges", "int[][]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一张 `n` 个节点的**连通无向无权图**，以节点 `0` 为源点。返回 `0` 到其余**所有节点**的最短距离之和（0 到自己的距离是 0）。",
      constraints: ["2 <= n <= 20", "n - 1 <= edges.length <= 25", "graph 保证连通", "edges[k].length == 2，0 <= edges[k][0] != edges[k][1] < n"],
      points: ["只需要从 0 做一次 BFS，把得到的距离全部加起来。"],
      notes: ["链 0-1-2-3 的距离是 0、1、2、3，和是 6。", "0 到 1 和 2 都是 1 步，和是 2。", "只有一个邻居 1，和是 1。"],
      gen: function (r, i) {
        const g = (i % 2 === 0) ? randConnected(r, 20, 4) : randConnected(r, 12, 6);
        return [g[0], g[1]];
      },
      edges: [
        [4, [[0, 1], [1, 2], [2, 3]]],
        [3, [[0, 1], [0, 2], [1, 2]]],
        [2, [[0, 1]]],
        [5, [[0, 1], [1, 2], [2, 3], [3, 4]]],
        [3, [[0, 1], [1, 2]]],
        [6, [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]]]
      ],
      cpp: `long long sum_of_distances(int n, vector<vector<int>>& edges) {
    vector<int> dist(n, -1);
    vector<int> q(n);
    int head = 0;
    int tail = 0;
    dist[0] = 0;
    q[tail] = 0;
    tail++;
    while (head < tail) {
        int u = q[head];
        head++;
        for (int e = 0; e < (int)edges.size(); e++) {
            int a = edges[e][0];
            int b = edges[e][1];
            int v = -1;
            if (a == u) v = b;
            if (b == u) v = a;
            if (v >= 0 && dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q[tail] = v;
                tail++;
            }
        }
    }
    long long total = 0;
    for (int i = 0; i < n; i++) total += dist[i];
    return total;
}`,
      py: `def sum_of_distances(n, edges):
    adj = [[] for _ in range(n)]
    for e in edges:
        u = e[0]
        v = e[1]
        adj[u].append(v)
        adj[v].append(u)
    dist = [-1] * n
    dist[0] = 0
    q = [0]
    head = 0
    while head < len(q):
        u = q[head]
        head += 1
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                q.append(v)
    total = 0
    for i in range(n):
        total += dist[i]
    return total`,
      idea: ["每个点对答案的贡献就是它到 0 的最短距离。", "从 0 做一次 BFS 求出所有距离，再把它们累加。", "图保证连通，所以每个距离都有效；累加用 64 位整数更稳。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "BFS 求和"
    },

    /* ---------------- 22. 单词接龙 ---------------- */
    {
      id: "gs-word-ladder-length",
      title: "单词接龙的最短长度",
      difficulty: "困难",
      fn: "ladder_length",
      params: [["begin_word", "string"], ["end_word", "string"], ["words", "string[]"]],
      ret: "int",
      cases: 32,
      intro: "给定起始词 `begin_word`、目标词 `end_word` 和一个词表 `words`（所有单词长度相同、只含小写字母）。每次可以把当前词的一个字母换成另一个字母，但换出来的词**必须出现在词表里**。求从起始词变到目标词的最短变换序列的**单词个数**（包含起始词和目标词本身）；变不过去返回 `0`，起始词就是目标词返回 `1`。",
      constraints: ["1 <= 单词长度 <= 6", "1 <= words.length <= 20", "所有单词只含小写字母且长度相同", "begin_word 与 end_word 长度相同"],
      points: ["把每个词看成一个节点，能一次换一个字母到达的词之间连一条边。", "目标词不在词表里时通常变不过去（除非它本身就是起始词）。"],
      notes: ["hit → hot → dot → dog → cog，共 5 个词。", "ab → ad → cd，共 3 个词。", "词表里没有 zz，也没有能和 ab 相连的词，返回 0。"],
      gen: function (r, i) {
        const len = r.int(3, 5);
        const alphabet = "abcdefghijklmnopqrstuvwxyz".split("");
        const beginWord = r.str(len);
        let cur = beginWord;
        const chain = [];
        const steps = r.int(1, 3);
        for (let s = 0; s < steps; s++) {
          const pos = r.int(0, len - 1);
          let c = alphabet[r.int(0, alphabet.length - 1)];
          while (c === cur[pos]) c = alphabet[r.int(0, alphabet.length - 1)];
          cur = cur.slice(0, pos) + c + cur.slice(pos + 1);
          chain.push(cur);
        }
        const endWord = cur;
        const words = [];
        const seen = {};
        const includeEnd = i % 3 !== 0;
        for (let k = 0; k < chain.length; k++) {
          if (!includeEnd && k === chain.length - 1) continue;
          if (seen[chain[k]]) continue;
          seen[chain[k]] = true;
          words.push(chain[k]);
        }
        const extra = r.int(0, 5);
        for (let k = 0; k < extra; k++) {
          const w = r.str(len);
          if (w === beginWord || seen[w]) continue;
          seen[w] = true;
          words.push(w);
        }
        if (!words.length) words.push(r.str(len));
        return [beginWord, endWord, words];
      },
      edges: [
        ["hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]],
        ["ab", "cd", ["ad", "cb", "cd"]],
        ["ab", "zz", ["zb"]],
        ["a", "c", ["a", "b", "c"]],
        ["ab", "ab", ["ab"]],
        ["ab", "cd", ["ab", "ad", "cd"]]
      ],
      cpp: `int ladder_length(string begin_word, string end_word, vector<string>& words) {
    int n = (int)words.size();
    // 把起始词放在下标 n，词表 0..n-1 按层 BFS
    vector<int> vis(n + 1, 0);
    vector<int> q(n + 1);
    int head = 0;
    int tail = 0;
    q[tail] = n;
    tail++;
    vis[n] = 1;
    int depth = 1;
    while (head < tail) {
        int level_end = tail;
        while (head < level_end) {
            int idx = q[head];
            head++;
            string cur = begin_word;
            if (idx < n) cur = words[idx];
            if (cur == end_word) return depth;
            for (int j = 0; j < n; j++) {
                if (vis[j] == 1) continue;
                if ((int)words[j].size() != (int)cur.size()) continue;
                int diff = 0;
                for (int k = 0; k < (int)cur.size(); k++) {
                    if (words[j][k] != cur[k]) diff++;
                }
                if (diff == 1) {
                    vis[j] = 1;
                    q[tail] = j;
                    tail++;
                }
            }
        }
        depth++;
    }
    return 0;
}`,
      py: `def ladder_length(begin_word, end_word, words):
    n = len(words)
    visited = [False] * (n + 1)
    q = [n]
    visited[n] = True
    depth = 1
    head = 0
    while head < len(q):
        level_end = len(q)
        while head < level_end:
            idx = q[head]
            head += 1
            if idx == n:
                cur = begin_word
            else:
                cur = words[idx]
            if cur == end_word:
                return depth
            for j in range(n):
                if visited[j]:
                    continue
                if len(words[j]) != len(cur):
                    continue
                diff = 0
                for k in range(len(cur)):
                    if words[j][k] != cur[k]:
                        diff += 1
                if diff == 1:
                    visited[j] = True
                    q.append(j)
        depth += 1
    return 0`,
      idea: ["单词接龙本质是「词表上的无权最短路」，节点是单词，边是一次换一个字母。", "把起始词也当成一个节点，从它开始做分层 BFS。", "每扩展一层，序列就多一个词；第一次遇到目标词时，当前层号就是最短序列长度。", "如果 BFS 结束都没遇到目标词，说明无法接龙，返回 0。"],
      time: "O(words^2 * 单词长度)",
      space: "O(words)",
      methodName: "词图 BFS"
    },

    /* ---------------- 23. 只能向右向下的路径条数 ---------------- */
    {
      id: "gs-grid-path-count",
      title: "只能向右向下走的路径条数",
      difficulty: "中等",
      fn: "grid_path_count",
      params: [["grid", "int[][]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个 0/1 网格 `grid`（`0` 可走、`1` 是障碍），从左上角 `(0,0)` 出发，每一步只能**向右或向下**走一格。返回走到右下角的不同路径条数；走不到返回 `0`。**保证**左上角与右下角都是 `0`。",
      constraints: ["2 <= rows, cols <= 8", "grid[i][j] 只会是 0 或 1", "grid[0][0] == 0 且 grid[rows-1][cols-1] == 0"],
      points: ["因为只能向右向下，任何一条能走到终点的路都是最短路径。"],
      notes: ["2×2 全空地：右下角可以由上面或左边来，一共 2 条。", "右上角是障碍，只能先下再右，1 条。", "两个中间格都是障碍，走不到，返回 0。"],
      gen: function (r, i) {
        const pct = i % 3 === 0 ? 15 : (i % 3 === 1 ? 30 : 45);
        const grid = randGrid(r, 8, 8, pct);
        grid[0][0] = 0;
        grid[grid.length - 1][grid[0].length - 1] = 0;
        return [grid];
      },
      edges: [
        [[[0, 0], [0, 0]]],
        [[[0, 1], [0, 0]]],
        [[[0, 1], [1, 0]]],
        [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]],
        [[[0, 0], [0, 0], [0, 0]]],
        [[[0, 0, 0], [0, 0, 0]]]
      ],
      cpp: `long long grid_path_count(vector<vector<int>>& grid) {
    int rows = (int)grid.size();
    int cols = (int)grid[0].size();
    if (grid[0][0] == 1) return 0;
    vector<vector<long long>> dp;
    for (int i = 0; i < rows; i++) {
        vector<long long> row(cols, 0);
        dp.push_back(row);
    }
    dp[0][0] = 1;
    // dp[i][j] = 从上面来的方案数 + 从左面来的方案数
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (i == 0 && j == 0) continue;
            if (grid[i][j] == 1) continue;
            long long from_top = 0;
            long long from_left = 0;
            if (i > 0) from_top = dp[i - 1][j];
            if (j > 0) from_left = dp[i][j - 1];
            dp[i][j] = from_top + from_left;
        }
    }
    return dp[rows - 1][cols - 1];
}`,
      py: `def grid_path_count(grid):
    rows = len(grid)
    cols = len(grid[0])
    if grid[0][0] == 1:
        return 0
    dp = [[0] * cols for _ in range(rows)]
    dp[0][0] = 1
    for i in range(rows):
        for j in range(cols):
            if i == 0 and j == 0:
                continue
            if grid[i][j] == 1:
                continue
            from_top = dp[i - 1][j] if i > 0 else 0
            from_left = dp[i][j - 1] if j > 0 else 0
            dp[i][j] = from_top + from_left
    return dp[rows - 1][cols - 1]`,
      idea: ["只能向右向下意味着到达 `(i,j)` 的前一步只能是 `(i-1,j)` 或 `(i,j-1)`。", "于是 `dp[i][j] = dp[i-1][j] + dp[i][j-1]`，遇到障碍就把当前格置 0。", "边界的上方 / 左方按 0 处理；按行、列顺序递推，最后返回右下角的值。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "网格路径 DP"
    },

    /* ---------------- 24. 经过 0 号点的最短环 ---------------- */
    {
      id: "gs-shortest-cycle",
      title: "经过零号点的最短环",
      difficulty: "困难",
      fn: "shortest_cycle_through_zero",
      params: [["n", "int"], ["edges", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一张 `n` 个节点的**无向无权简单图**（无自环、无重边）。若存在经过节点 `0` 的环（一个首尾相接、除了起点终点外不重复的走法），返回其中**边数最少**的那个环的长度；不存在这样的环返回 `-1`。环的长度至少是 3。",
      constraints: ["3 <= n <= 20", "0 <= edges.length <= 25", "edges[k].length == 2，0 <= edges[k][0] != edges[k][1] < n", "无自环、无重边"],
      points: ["一个经过 0 的环，可以看成 0 → a → … → b → 0，其中 `a`、`b` 是 0 的两个不同邻居。"],
      notes: ["三角形 0-1-2-0，环长 3。", "只有一条边，无法成环，返回 -1。", "正方形 0-1-2-3-0，环长 4。"],
      gen: function (r, i) {
        const g = i % 3 === 0 ? randConnected(r, 12, 3) : randGraph(r, 12, 12);
        return [g[0], g[1]];
      },
      edges: [
        [3, [[0, 1], [1, 2], [0, 2]]],
        [2, [[0, 1]]],
        [4, [[0, 1], [1, 2], [2, 3], [3, 0]]],
        [5, [[0, 1], [1, 2], [2, 0], [0, 3], [3, 4], [4, 0]]],
        [3, [[1, 2]]],
        [5, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]]]
      ],
      cpp: `int shortest_cycle_through_zero(int n, vector<vector<int>>& edges) {
    // 先收集 0 的所有邻居
    vector<int> nbrs;
    for (int e = 0; e < (int)edges.size(); e++) {
        int a = edges[e][0];
        int b = edges[e][1];
        if (a == 0) nbrs.push_back(b);
        if (b == 0) nbrs.push_back(a);
    }
    int best = -1;
    vector<int> q(n);
    // 枚举 0 的两个邻居 a、b，求「去掉 0 之后」a 到 b 的最短路
    for (int i = 0; i < (int)nbrs.size(); i++) {
        for (int j = i + 1; j < (int)nbrs.size(); j++) {
            int a = nbrs[i];
            int b = nbrs[j];
            vector<int> dist(n, -1);
            int head = 0;
            int tail = 0;
            dist[a] = 0;
            q[tail] = a;
            tail++;
            while (head < tail) {
                int u = q[head];
                head++;
                for (int e = 0; e < (int)edges.size(); e++) {
                    int x = edges[e][0];
                    int y = edges[e][1];
                    if (x == 0 || y == 0) continue;
                    int v = -1;
                    if (x == u) v = y;
                    if (y == u) v = x;
                    if (v >= 0 && dist[v] == -1) {
                        dist[v] = dist[u] + 1;
                        q[tail] = v;
                        tail++;
                    }
                }
            }
            if (dist[b] == -1) continue;
            int len = dist[b] + 2;
            if (best == -1 || len < best) best = len;
        }
    }
    return best;
}`,
      py: `def shortest_cycle_through_zero(n, edges):
    nbrs = []
    for e in edges:
        a = e[0]
        b = e[1]
        if a == 0:
            nbrs.append(b)
        if b == 0:
            nbrs.append(a)
    best = -1
    for i in range(len(nbrs)):
        for j in range(i + 1, len(nbrs)):
            a = nbrs[i]
            b = nbrs[j]
            adj = [[] for _ in range(n)]
            for e in edges:
                x = e[0]
                y = e[1]
                if x == 0 or y == 0:
                    continue
                adj[x].append(y)
                adj[y].append(x)
            dist = [-1] * n
            dist[a] = 0
            q = [a]
            head = 0
            while head < len(q):
                u = q[head]
                head += 1
                for v in adj[u]:
                    if dist[v] == -1:
                        dist[v] = dist[u] + 1
                        q.append(v)
            if dist[b] == -1:
                continue
            length = dist[b] + 2
            if best == -1 or length < best:
                best = length
    return best`,
      idea: ["经过 0 的环拆开看就是 0 → a 加一条 a 到 b 的路，再加 b → 0，其中 `a`、`b` 是 0 的两个不同邻居。", "枚举 0 的邻居对 `(a, b)`，把节点 0 从图里拿掉，求 `a` 到 `b` 的最短距离。", "环长就是 `dist(a, b) + 2`，在所有可行邻居对里取最小值；一个都没有就返回 -1。"],
      time: "O(deg(0)^2 * (n + m))",
      space: "O(n + m)",
      methodName: "枚举邻居对 + BFS"
    },

    /* ---------------- 25. 无权图的中心节点 ---------------- */
    {
      id: "gs-graph-center",
      title: "无权图的中心节点",
      difficulty: "中等",
      fn: "graph_center",
      params: [["n", "int"], ["edges", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一张 `n` 个节点的**连通无向无权图**。一个节点的**偏心率**是它到其他所有节点的最短距离中的最大值。请返回**偏心率最小的节点编号**；如果这样的节点不止一个，返回编号最小的那个。",
      constraints: ["2 <= n <= 16", "n - 1 <= edges.length <= 25", "graph 保证连通", "edges[k].length == 2，0 <= edges[k][0] != edges[k][1] < n"],
      points: ["对每个节点做一次 BFS 就能算出它的偏心率。", "偏心率相同的时候要按编号从小到大取。"],
      notes: ["链 0-1-2：中间点 1 到两端都只需 1 步，偏心率 1 最小，答案是 1。", "链 0-1-2-3：点 1 和点 2 的偏心率都是 2，取编号小的 1。", "环 0-1-2-3：四个点偏心率都是 2，取编号最小的 0。"],
      gen: function (r, i) {
        const g = (i % 2 === 0) ? randConnected(r, 16, 3) : randConnected(r, 10, 5);
        return [g[0], g[1]];
      },
      edges: [
        [3, [[0, 1], [1, 2]]],
        [4, [[0, 1], [1, 2], [2, 3]]],
        [4, [[0, 1], [1, 2], [2, 3], [3, 0]]],
        [2, [[0, 1]]],
        [5, [[0, 1], [0, 2], [0, 3], [0, 4]]],
        [6, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 4]]]
      ],
      cpp: `int graph_center(int n, vector<vector<int>>& edges) {
    int bestId = 0;
    int bestEcc = 1000000000;
    vector<int> q(n);
    for (int src = 0; src < n; src++) {
        vector<int> dist(n, -1);
        int head = 0;
        int tail = 0;
        dist[src] = 0;
        q[tail] = src;
        tail++;
        while (head < tail) {
            int u = q[head];
            head++;
            for (int e = 0; e < (int)edges.size(); e++) {
                int a = edges[e][0];
                int b = edges[e][1];
                int v = -1;
                if (a == u) v = b;
                if (b == u) v = a;
                if (v >= 0 && dist[v] == -1) {
                    dist[v] = dist[u] + 1;
                    q[tail] = v;
                    tail++;
                }
            }
        }
        int ecc = 0;
        for (int i = 0; i < n; i++) {
            if (dist[i] > ecc) ecc = dist[i];
        }
        // 严格小于才替换，天然保证并列时保留编号小的
        if (ecc < bestEcc) {
            bestEcc = ecc;
            bestId = src;
        }
    }
    return bestId;
}`,
      py: `def graph_center(n, edges):
    adj = [[] for _ in range(n)]
    for e in edges:
        u = e[0]
        v = e[1]
        adj[u].append(v)
        adj[v].append(u)
    best_id = 0
    best_ecc = 1000000000
    for src in range(n):
        dist = [-1] * n
        dist[src] = 0
        q = [src]
        head = 0
        while head < len(q):
            u = q[head]
            head += 1
            for v in adj[u]:
                if dist[v] == -1:
                    dist[v] = dist[u] + 1
                    q.append(v)
        ecc = 0
        for i in range(n):
            if dist[i] > ecc:
                ecc = dist[i]
        if ecc < best_ecc:
            best_ecc = ecc
            best_id = src
    return best_id`,
      idea: ["偏心率 = 从该点出发 BFS 后距离数组的最大值。", "对每个点都做一次 BFS，算出各自的偏心率。", "扫描时只在严格更小时才替换，所以偏心率并列时保留的是较小下标。"],
      time: "O(n * (n + m))",
      space: "O(n + m)",
      methodName: "逐点 BFS 取最优"
    }
  ]
};
