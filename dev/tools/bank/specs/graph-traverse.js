/* 喵站 · 题库 spec · 图（邻接矩阵）图遍历 25 题
 *
 * 出题口径见 dev/tools/bank/README.md：
 *   每题 = 题面 + 造图生成器 + C++ / Python 两份独立参考解，
 *   由 check.js 用本机 g++ / python3 逐条交叉验证。
 *
 * 本份文件的所有题都以「无向简单图的邻接矩阵 g」为输入：
 *   n == g.length；g[i][j] == 1 表示 i 与 j 之间有边；矩阵对称且主对角线全 0。
 */
module.exports = {
  topic: "图",
  problems: [
    {
      id: "gt-degree-list",
      title: "每个顶点的度数",
      difficulty: "简单",
      fn: "graph_degrees",
      params: [["g", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，其中 `g[i][j] = 1` 表示顶点 `i` 与顶点 `j` 之间有一条边。返回一个长度为 `n` 的数组，第 `i` 个元素是顶点 `i` 的**度数**（与它相连的边数）。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]（矩阵对称）", "g[i][i] == 0（没有自环）"],
      notes: ["三个点两两相连，每个顶点都与另外两个点相连，度数都是 2。", "只有一个顶点、没有边，它的度数是 0。", "这是一条 0-1-2 的链，两端度数是 1，中间点度数是 2。"],
      gen: function (r, i) {
        return [pickGraph(r, i, 0)];
      },
      edges: [
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]]],
        [[[0]]],
        [[[0, 1, 0], [1, 0, 1], [0, 1, 0]]],
        [[[0, 1, 1, 1], [1, 0, 0, 0], [1, 0, 0, 0], [1, 0, 0, 0]]],
        [[[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]],
        [[[0, 0, 0], [0, 0, 0], [0, 0, 0]]]
      ],
      cpp: `vector<int> graph_degrees(vector<vector<int>>& g) {
    // 无向图的邻接矩阵里，第 u 行 1 的个数就是顶点 u 的度数
    int n = (int)g.size();
    vector<int> deg(n, 0);
    for (int u = 0; u < n; u++)
        for (int v = 0; v < n; v++)
            if (g[u][v]) deg[u]++;
    return deg;
}`,
      py: `def graph_degrees(g):
    # 每一行 1 的个数就是该顶点的度数
    return [sum(row) for row in g]`,
      idea: ["无向图的邻接矩阵按行记录了每个点的全部邻居。", "把每一行的 1 加起来，就得到这一行对应顶点的度数。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "逐行统计"
    },
    {
      id: "gt-max-degree",
      title: "图中最大度数",
      difficulty: "简单",
      fn: "max_degree_value",
      params: [["g", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，返回图中**最大的顶点度数**。只有一个顶点的图，最大度数是 0。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["链 0-1-2 里中间点连着两个邻居，最大度数是 2。", "只有一个顶点时没有边，最大度数是 0。", "星形图中心连着其余三个点，最大度数是 3。"],
      gen: function (r, i) {
        return [pickGraph(r, i, 1)];
      },
      edges: [
        [[[0, 1, 0], [1, 0, 1], [0, 1, 0]]],
        [[[0]]],
        [[[0, 1, 1, 1], [1, 0, 0, 0], [1, 0, 0, 0], [1, 0, 0, 0]]],
        [[[0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 1, 0]]],
        [[[0, 1, 1, 1], [1, 0, 1, 1], [1, 1, 0, 1], [1, 1, 1, 0]]]
      ],
      cpp: `int max_degree_value(vector<vector<int>>& g) {
    // 逐行数 1，记录见过的最大行和
    int n = (int)g.size(), best = 0;
    for (int u = 0; u < n; u++) {
        int deg = 0;
        for (int v = 0; v < n; v++) if (g[u][v]) deg++;
        if (deg > best) best = deg;
    }
    return best;
}`,
      py: `def max_degree_value(g):
    # 每一行的 1 之和是度数，取其中最大的那个
    best = 0
    for row in g:
        deg = sum(row)
        if deg > best:
            best = deg
    return best`,
      idea: ["对每个顶点统计它这一行的 1 的个数，得到它的度数。", "在所有度数里取最大值即可。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "逐行统计"
    },
    {
      id: "gt-max-degree-vertex",
      title: "度数最大的最小编号顶点",
      difficulty: "简单",
      fn: "max_degree_vertex",
      params: [["g", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，返回**度数最大**的顶点编号；如果多个顶点并列最大，返回其中**编号最小**的那个。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["0 号点连着其余三个点，度数 3 最大，答案 0。", "链 0-1-2 里 1 号点度数 2 最大，答案 1。", "只有一个顶点，答案就是 0。"],
      gen: function (r, i) {
        return [pickGraph(r, i, 2)];
      },
      edges: [
        [[[0, 1, 1, 1], [1, 0, 0, 0], [1, 0, 0, 0], [1, 0, 0, 0]]],
        [[[0, 1, 0], [1, 0, 1], [0, 1, 0]]],
        [[[0]]],
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]]],
        [[[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]]
      ],
      cpp: `int max_degree_vertex(vector<vector<int>>& g) {
    // 严格大于才更新，所以并列时自然留下编号更小的顶点
    int n = (int)g.size(), best = -1, bestDeg = -1;
    for (int u = 0; u < n; u++) {
        int deg = 0;
        for (int v = 0; v < n; v++) if (g[u][v]) deg++;
        if (deg > bestDeg) { bestDeg = deg; best = u; }
    }
    return best;
}`,
      py: `def max_degree_vertex(g):
    # 只有严格更大才更新，保证并列时记录的是编号最小的点
    best, best_deg = -1, -1
    for u, row in enumerate(g):
        deg = sum(row)
        if deg > best_deg:
            best_deg = deg
            best = u
    return best`,
      idea: ["按编号从小到大扫描每个顶点并统计度数。", "只在严格更大时替换答案，这样并列时前面的小编号不会被覆盖。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "一次扫描"
    },
    {
      id: "gt-edge-count",
      title: "无向图的边数",
      difficulty: "简单",
      fn: "edge_count",
      params: [["g", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，返回图中**边的条数**。注意无向图的每条边在矩阵里会出现两次（`g[i][j]` 与 `g[j][i]`），别数重了。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["三个点两两相连，共有 0-1、0-2、1-2 三条边，答案 3。", "两个点之间只有一条边，答案 1。", "只有一个顶点时没有边，答案 0。"],
      gen: function (r, i) {
        return [pickGraph(r, i, 3)];
      },
      edges: [
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]]],
        [[[0, 1], [1, 0]]],
        [[[0]]],
        [[[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]]],
        [[[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]],
        [[[0, 1, 1, 1], [1, 0, 1, 1], [1, 1, 0, 1], [1, 1, 1, 0]]]
      ],
      cpp: `int edge_count(vector<vector<int>>& g) {
    // 每条边会被矩阵记两次，所以只统计上三角（u < v）就正好数一次
    int n = (int)g.size(), cnt = 0;
    for (int u = 0; u < n; u++)
        for (int v = u + 1; v < n; v++)
            if (g[u][v]) cnt++;
    return cnt;
}`,
      py: `def edge_count(g):
    # 只数上三角里的 1，每条边恰好被数一次
    n = len(g)
    cnt = 0
    for u in range(n):
        for v in range(u + 1, n):
            if g[u][v] == 1:
                cnt += 1
    return cnt`,
      idea: ["无向边在矩阵中对称出现两次，如果全数会翻倍。", "只枚举 `u < v` 的格子，为 1 就说明有一条边。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "上三角统计"
    },
    {
      id: "gt-isolated-count",
      title: "孤立顶点个数",
      difficulty: "简单",
      fn: "isolated_count",
      params: [["g", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，返回**孤立顶点**（度数为 0，没有任何边与它相连）的个数。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["0 与 1 相连，2 号点没有任何边，孤立的只有一个点，答案 1。", "只有一个顶点，它没有任何边，算作孤立点，答案 1。", "一条 0-1-2 的链，每个点都有边，孤立点个数是 0。"],
      gen: function (r, i) {
        return [pickGraph(r, i, 4)];
      },
      edges: [
        [[[0, 1, 0], [1, 0, 0], [0, 0, 0]]],
        [[[0]]],
        [[[0, 1, 0], [1, 0, 1], [0, 1, 0]]],
        [[[0, 0, 0], [0, 0, 0], [0, 0, 0]]],
        [[[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]]
      ],
      cpp: `int isolated_count(vector<vector<int>>& g) {
    // 整行都是 0 的顶点没有任何邻居，就是孤立点
    int n = (int)g.size(), cnt = 0;
    for (int u = 0; u < n; u++) {
        int deg = 0;
        for (int v = 0; v < n; v++) deg += g[u][v];
        if (deg == 0) cnt++;
    }
    return cnt;
}`,
      py: `def isolated_count(g):
    # 一行全是 0 说明这个顶点没有边
    cnt = 0
    for row in g:
        if sum(row) == 0:
            cnt += 1
    return cnt`,
      idea: ["孤立点就是度数为 0 的点。", "逐行求和，为 0 就说明这一行没有任何边，计数加一。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "逐行判断"
    },
    {
      id: "gt-leaf-count",
      title: "叶子顶点个数",
      difficulty: "简单",
      fn: "leaf_count",
      params: [["g", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，返回**叶子顶点**的个数。这里的叶子顶点指度数恰好为 `1` 的顶点（只连了一条边）。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["链 0-1-2 的两个端点各只连一条边，叶子有 2 个。", "星形图中心连 3 个点，其余 3 个点都是叶子，答案 3。", "只有一个顶点时它度数为 0，不是叶子，答案 0。"],
      gen: function (r, i) {
        return [pickGraph(r, i, 5)];
      },
      edges: [
        [[[0, 1, 0], [1, 0, 1], [0, 1, 0]]],
        [[[0, 1, 1, 1], [1, 0, 0, 0], [1, 0, 0, 0], [1, 0, 0, 0]]],
        [[[0]]],
        [[[0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 1, 0]]],
        [[[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]]]
      ],
      cpp: `int leaf_count(vector<vector<int>>& g) {
    // 度数为 1 的顶点只连了一条边，称为叶子
    int n = (int)g.size(), cnt = 0;
    for (int u = 0; u < n; u++) {
        int deg = 0;
        for (int v = 0; v < n; v++) deg += g[u][v];
        if (deg == 1) cnt++;
    }
    return cnt;
}`,
      py: `def leaf_count(g):
    # 度数为 1 的顶点只连了一条边，称为叶子
    cnt = 0
    for row in g:
        if sum(row) == 1:
            cnt += 1
    return cnt`,
      idea: ["叶子就是度数为 1 的点。", "逐行求度数，等于 1 就把答案加一。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "逐行判断"
    },
    {
      id: "gt-odd-degree-count",
      title: "奇数度顶点个数",
      difficulty: "简单",
      fn: "odd_degree_count",
      params: [["g", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，返回**度数为奇数**的顶点个数。这个数量常用于判断欧拉路径是否存在。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["链 0-1-2 的度数是 1、2、1，奇数度的点有 2 个。", "三角形中每个点度数都是 2，没有奇数度的点，答案 0。", "星形图中心度数为 3、三个叶子度数为 1，四个点都是奇数度，答案 4。"],
      gen: function (r, i) {
        return [pickGraph(r, i, 6)];
      },
      edges: [
        [[[0, 1, 0], [1, 0, 1], [0, 1, 0]]],
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]]],
        [[[0, 1, 1, 1], [1, 0, 0, 0], [1, 0, 0, 0], [1, 0, 0, 0]]],
        [[[0, 1], [1, 0]]],
        [[[0]]],
        [[[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]]]
      ],
      cpp: `int odd_degree_count(vector<vector<int>>& g) {
    // 逐行求和得到度数，判断能不能被 2 整除
    int n = (int)g.size(), cnt = 0;
    for (int u = 0; u < n; u++) {
        int deg = 0;
        for (int v = 0; v < n; v++) deg += g[u][v];
        if (deg % 2 == 1) cnt++;
    }
    return cnt;
}`,
      py: `def odd_degree_count(g):
    # 逐行求度数，看它是不是奇数
    cnt = 0
    for row in g:
        if sum(row) % 2 == 1:
            cnt += 1
    return cnt`,
      idea: ["先统计每个顶点的度数。", "对 2 取余，余 1 说明度数是奇数，计数加一。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "逐行判断"
    },
    {
      id: "gt-component-count",
      title: "连通块个数",
      difficulty: "中等",
      fn: "component_count",
      params: [["g", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，返回它的**连通块个数**。两个顶点若存在一条由边组成的路径相连，就属于同一个连通块；单个顶点也单独算一个连通块。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["0 与 1 相连、2 与 3 相连，两组互不相通，共 2 个连通块。", "只有一个顶点，它自己就是一个连通块，答案 1。", "0 与 1 相连、2 完全孤立，共 2 个连通块。"],
      gen: function (r, i) {
        return [pickGraph(r, i, 7)];
      },
      edges: [
        [[[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]],
        [[[0]]],
        [[[0, 1, 0], [1, 0, 0], [0, 0, 0]]],
        [[[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]]],
        [[[0, 0, 0], [0, 0, 0], [0, 0, 0]]],
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]]]
      ],
      cpp: `int component_count(vector<vector<int>>& g) {
    // 用显式栈代替递归：每从一个未访问点出发，就 flood fill 整块
    int n = (int)g.size();
    vector<int> vis(n, 0);
    int cnt = 0;
    for (int s = 0; s < n; s++) {
        if (vis[s]) continue;
        cnt++;
        vis[s] = 1;
        vector<int> st;
        st.push_back(s);
        while (!st.empty()) {
            int u = st.back();
            st.pop_back();
            for (int v = 0; v < n; v++)
                if (g[u][v] && !vis[v]) { vis[v] = 1; st.push_back(v); }
        }
    }
    return cnt;
}`,
      py: `def gt_mark_component(g, u, vis):
    # 从 u 出发，把同一连通块的点都打上标记
    vis[u] = True
    for v in range(len(g)):
        if g[u][v] == 1 and not vis[v]:
            gt_mark_component(g, v, vis)

def component_count(g):
    n = len(g)
    vis = [False] * n
    cnt = 0
    for s in range(n):
        if vis[s]:
            continue
        cnt += 1
        gt_mark_component(g, s, vis)
    return cnt`,
      idea: ["按编号从小到大扫描，每遇到一个还没访问过的点，就说明发现了一个新的连通块。", "从这个点出发把同一连通块内所有点标记为已访问；扫描结束时计数值就是连通块个数。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "DFS 染色"
    },
    {
      id: "gt-largest-component-size",
      title: "最大连通块的大小",
      difficulty: "中等",
      fn: "largest_component_size",
      params: [["g", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，返回**最大连通块包含的顶点数**。只有一个顶点的图，答案是 1。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["0 与 1 相连、2 号点孤立，最大的连通块是 {0,1}，大小 2。", "只有一个顶点，最大连通块大小是 1。", "两块都是两个点的连通块，最大大小是 2。"],
      gen: function (r, i) {
        return [pickGraph(r, i, 8)];
      },
      edges: [
        [[[0, 1, 0], [1, 0, 0], [0, 0, 0]]],
        [[[0]]],
        [[[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]],
        [[[0, 0, 0], [0, 0, 0], [0, 0, 0]]],
        [[[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]]],
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]]]
      ],
      cpp: `int largest_component_size(vector<vector<int>>& g) {
    // 用显式栈逐块 flood fill，数出每块的大小并取最大值
    int n = (int)g.size();
    vector<int> vis(n, 0);
    int best = 0;
    for (int s = 0; s < n; s++) {
        if (vis[s]) continue;
        int cnt = 0;
        vis[s] = 1;
        vector<int> st;
        st.push_back(s);
        while (!st.empty()) {
            int u = st.back();
            st.pop_back();
            cnt++;
            for (int v = 0; v < n; v++)
                if (g[u][v] && !vis[v]) { vis[v] = 1; st.push_back(v); }
        }
        if (cnt > best) best = cnt;
    }
    return best;
}`,
      py: `def gt_component_size(g, u, vis):
    # 递归统计 u 所在连通块的大小
    vis[u] = True
    cnt = 1
    for v in range(len(g)):
        if g[u][v] == 1 and not vis[v]:
            cnt += gt_component_size(g, v, vis)
    return cnt

def largest_component_size(g):
    n = len(g)
    vis = [False] * n
    best = 0
    for s in range(n):
        if vis[s]:
            continue
        sz = gt_component_size(g, s, vis)
        if sz > best:
            best = sz
    return best`,
      idea: ["对每个未访问的点出发，用 DFS 数出它所在连通块的大小。", "在所有连通块大小中取最大值。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "DFS 统计"
    },
    {
      id: "gt-component-sizes",
      title: "各连通块大小升序",
      difficulty: "中等",
      fn: "component_sizes",
      params: [["g", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，返回每个连通块的大小，并把结果**按从小到大排序**。每个顶点恰好属于一个连通块，所有大小之和等于 `n`。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["两块各有两个点，大小都是 2，升序结果 [2, 2]。", "只有一个顶点，结果 [1]。", "0 与 1 组成大小为 2 的块，2 号点孤立，升序结果 [1, 2]。"],
      gen: function (r, i) {
        return [pickGraph(r, i, 9)];
      },
      edges: [
        [[[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]],
        [[[0]]],
        [[[0, 1, 0], [1, 0, 0], [0, 0, 0]]],
        [[[0, 0, 0], [0, 0, 0], [0, 0, 0]]],
        [[[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]]],
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]]]
      ],
      cpp: `vector<int> component_sizes(vector<vector<int>>& g) {
    // 先用 DFS 把每个连通块的大小收集起来
    int n = (int)g.size();
    vector<int> vis(n, 0), sizes;
    for (int s = 0; s < n; s++) {
        if (vis[s]) continue;
        vector<int> q;
        q.push_back(s);
        vis[s] = 1;
        int head = 0, cnt = 0;
        while (head < (int)q.size()) {
            int u = q[head++];
            cnt++;
            for (int v = 0; v < n; v++)
                if (g[u][v] && !vis[v]) { vis[v] = 1; q.push_back(v); }
        }
        sizes.push_back(cnt);
    }
    // 插入排序：把每个大小插到前面有序部分的正确位置
    for (int i = 1; i < (int)sizes.size(); i++) {
        int key = sizes[i], j = i - 1;
        while (j >= 0 && sizes[j] > key) { sizes[j + 1] = sizes[j]; j--; }
        sizes[j + 1] = key;
    }
    return sizes;
}`,
      py: `def component_sizes(g):
    # BFS 收集每个连通块的大小
    n = len(g)
    vis = [False] * n
    sizes = []
    for s in range(n):
        if vis[s]:
            continue
        vis[s] = True
        stack = [s]
        cnt = 0
        while stack:
            u = stack.pop()
            cnt += 1
            for v in range(n):
                if g[u][v] == 1 and not vis[v]:
                    vis[v] = True
                    stack.append(v)
        sizes.append(cnt)
    # 升序排序后返回
    return sorted(sizes)`,
      idea: ["先求每个连通块的大小：从每个未访问点做一次 DFS/BFS，数出走到多少个点。", "把所有大小收集起来后从小到大排序。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "DFS + 排序"
    },
    {
      id: "gt-component-label",
      title: "顶点所属连通块编号",
      difficulty: "中等",
      fn: "component_labels",
      params: [["g", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，给每个顶点标上它所属连通块的编号：从编号最小的未访问顶点开始依次编号为 `0`、`1`、`2`……返回长度为 `n` 的数组，第 `i` 个元素是顶点 `i` 的连通块编号。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["0 与 1 相连、2 与 3 相连：前两个点编号 0，后两个点编号 1，答案 [0,0,1,1]。", "只有一个顶点，答案是 [0]。", "0 与 1 相连、2 号点孤立：答案 [0,0,1]。"],
      gen: function (r, i) {
        return [pickGraph(r, i, 10)];
      },
      edges: [
        [[[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]],
        [[[0]]],
        [[[0, 1, 0], [1, 0, 0], [0, 0, 0]]],
        [[[0, 0, 0], [0, 0, 0], [0, 0, 0]]],
        [[[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]]],
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]]]
      ],
      cpp: `vector<int> component_labels(vector<vector<int>>& g) {
    int n = (int)g.size();
    vector<int> label(n, -1);
    int comp = 0;
    for (int s = 0; s < n; s++) {
        if (label[s] != -1) continue;
        // 从编号最小的未访问点开一个新块，块编号依次递增
        label[s] = comp;
        vector<int> q;
        q.push_back(s);
        int head = 0;
        while (head < (int)q.size()) {
            int u = q[head++];
            for (int v = 0; v < n; v++) {
                if (g[u][v] && label[v] == -1) {
                    label[v] = comp;
                    q.push_back(v);
                }
            }
        }
        comp++;
    }
    return label;
}`,
      py: `def component_labels(g):
    n = len(g)
    label = [-1] * n
    comp = 0
    for s in range(n):
        if label[s] != -1:
            continue
        # 从编号最小的未访问点开始 flooding 整个连通块
        label[s] = comp
        stack = [s]
        while stack:
            u = stack.pop()
            for v in range(n):
                if g[u][v] == 1 and label[v] == -1:
                    label[v] = comp
                    stack.append(v)
        comp += 1
    return label`,
      idea: ["按编号从小到大扫描：遇到第一个未标记的顶点，就开启一个新连通块。", "从它出发把能走到的点全部标成同一个编号，再继续扫描，编号按发现顺序递增。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "DFS 染色"
    },
    {
      id: "gt-two-connected",
      title: "两点是否连通",
      difficulty: "中等",
      fn: "is_connected_pair",
      params: [["g", "int[][]"], ["a", "int"], ["b", "int"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g` 和两个顶点 `a`、`b`，判断它们是否处于**同一个连通块**（存在一条由边组成的路径从 `a` 走到 `b`）。一个点到它自己总是连通的。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0", "0 <= a, b < n"],
      notes: ["这是一条 0-1-2-3 的链，从 0 能一路走到 3，答案是 true。", "0 与 1 一块、2 与 3 另一块，0 走不到 3，答案是 false。", "三角形里任意两点都直接相连，1 到 2 连通，答案是 true。"],
      gen: function (r, i) {
        return graphWithPair(r, i, 11);
      },
      edges: [
        [[[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]], 0, 3],
        [[[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]], 0, 3],
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]], 1, 2],
        [[[0]], 0, 0],
        [[[0, 1, 0], [1, 0, 0], [0, 0, 0]], 0, 2],
        [[[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]], 0, 2]
      ],
      cpp: `bool is_connected_pair(vector<vector<int>>& g, int a, int b) {
    // 从 a 出发做一次 BFS，看能不能碰到 b
    int n = (int)g.size();
    vector<int> vis(n, 0), q;
    q.push_back(a);
    vis[a] = 1;
    int head = 0;
    while (head < (int)q.size()) {
        int u = q[head++];
        if (u == b) return true;
        for (int v = 0; v < n; v++)
            if (g[u][v] && !vis[v]) { vis[v] = 1; q.push_back(v); }
    }
    return false;
}`,
      py: `def is_connected_pair(g, a, b):
    # 从 a 出发做一次 BFS，看能不能到达 b
    n = len(g)
    vis = [False] * n
    vis[a] = True
    q = [a]
    head = 0
    while head < len(q):
        u = q[head]
        head += 1
        if u == b:
            return True
        for v in range(n):
            if g[u][v] == 1 and not vis[v]:
                vis[v] = True
                q.append(v)
    return False`,
      idea: ["连通性就是「从一个点出发能不能走到另一个点」。", "从 `a` 出发做 BFS/DFS，遍历过程中如果能走到 `b` 就返回 true；搜索结束仍没碰到就是 false。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "BFS 搜索"
    },
    {
      id: "gt-shortest-hops",
      title: "两点间的最少边数",
      difficulty: "中等",
      fn: "shortest_hops",
      params: [["g", "int[][]"], ["a", "int"], ["b", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g` 和两个顶点 `a`、`b`，返回从 `a` 到 `b` 的路径上**最少经过多少条边**。若两点不连通则返回 `-1`；`a == b` 时答案是 `0`。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0", "0 <= a, b < n"],
      notes: ["0-1-2-3 的链上从 0 到 3 要走三条边，答案 3。", "三角形中 0 与 2 直接相连，最少 1 条边。", "两点分属不同连通块，走不到，返回 -1。"],
      gen: function (r, i) {
        return graphWithPair(r, i, 12);
      },
      edges: [
        [[[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]], 0, 3],
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]], 0, 2],
        [[[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]], 0, 3],
        [[[0]], 0, 0],
        [[[0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 1, 0]], 1, 3],
        [[[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]], 0, 0]
      ],
      cpp: `int shortest_hops(vector<vector<int>>& g, int a, int b) {
    // BFS 第一次到达某个点时走的边数就是最少边数
    int n = (int)g.size();
    vector<int> dist(n, -1), q;
    dist[a] = 0;
    q.push_back(a);
    int head = 0;
    while (head < (int)q.size()) {
        int u = q[head++];
        if (u == b) return dist[u];
        for (int v = 0; v < n; v++) {
            if (g[u][v] && dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push_back(v);
            }
        }
    }
    return -1;
}`,
      py: `def shortest_hops(g, a, b):
    # BFS 分层扩展，第一次到达 b 时的层数就是最少边数
    n = len(g)
    dist = [-1] * n
    dist[a] = 0
    q = [a]
    head = 0
    while head < len(q):
        u = q[head]
        head += 1
        if u == b:
            return dist[u]
        for v in range(n):
            if g[u][v] == 1 and dist[v] == -1:
                dist[v] = dist[u] + 1
                q.append(v)
    return -1`,
      idea: ["把边看成单位长度，最少边数就是最短路径长度。", "从 `a` 开始 BFS 分层扩展，`b` 第一次被访问时的层数就是答案；BFS 结束还没访问到说明不连通。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "BFS 最短路"
    },
    {
      id: "gt-graph-diameter",
      title: "连通图的直径",
      difficulty: "中等",
      fn: "graph_diameter",
      params: [["g", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个**连通**无向简单图的邻接矩阵 `g`，返回它的**直径**：任意两个顶点之间最少边数的最大值。只有一个顶点的图直径记为 `0`。",
      constraints: ["1 <= n <= 8，n == g.length", "g 保证连通", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["这是 0-1-2-3 的链，离得最远的是 0 和 3，要走 3 条边，直径 3。", "三角形里任意两点都直接相连，距离最大是 1，直径 1。", "两个点一条边，距离只有 1，直径 1。"],
      gen: function (r, i) {
        if (i % 3 === 0) return [connectedGraph(r, r.int(2, 8), r.pick([0, 0.2, 0.4]))];
        if (i % 3 === 1) return [decorate(r, pathGraph(r.int(2, 8)), 0.3)];
        return [connectedGraph(r, r.int(3, 8), 0.6)];
      },
      edges: [
        [[[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]]],
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]]],
        [[[0, 1], [1, 0]]],
        [[[0, 1, 1, 1], [1, 0, 0, 0], [1, 0, 0, 0], [1, 0, 0, 0]]],
        [[[0, 1, 1, 1], [1, 0, 1, 1], [1, 1, 0, 1], [1, 1, 1, 0]]],
        [[[0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 1, 0]]]
      ],
      cpp: `int graph_diameter(vector<vector<int>>& g) {
    // 以每个点为起点各做一次 BFS，取所有最短路径长度里的最大值
    int n = (int)g.size();
    int best = 0;
    for (int s = 0; s < n; s++) {
        vector<int> dist(n, -1), q;
        dist[s] = 0;
        q.push_back(s);
        int head = 0;
        while (head < (int)q.size()) {
            int u = q[head++];
            for (int v = 0; v < n; v++) {
                if (g[u][v] && dist[v] == -1) {
                    dist[v] = dist[u] + 1;
                    q.push_back(v);
                }
            }
        }
        for (int v = 0; v < n; v++)
            if (dist[v] > best) best = dist[v];
    }
    return best;
}`,
      py: `def graph_diameter(g):
    # 对每个点做一次 BFS 求它到其他点的距离，所有距离的最大值就是直径
    n = len(g)
    best = 0
    for s in range(n):
        dist = [-1] * n
        dist[s] = 0
        q = [s]
        head = 0
        while head < len(q):
            u = q[head]
            head += 1
            for v in range(n):
                if g[u][v] == 1 and dist[v] == -1:
                    dist[v] = dist[u] + 1
                    q.append(v)
        for v in range(n):
            if dist[v] > best:
                best = dist[v]
    return best`,
      idea: ["直径 = 所有点对之间最短距离的最大值。", "依次以每个点为起点做 BFS，得到它到所有点的最短距离，再取全局最大值。"],
      time: "O(n^3)",
      space: "O(n)",
      methodName: "逐点 BFS"
    },
    {
      id: "gt-bfs-order",
      title: "从 0 号点出发的 BFS 顺序",
      difficulty: "中等",
      fn: "bfs_order",
      params: [["g", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，从 `0` 号点开始做广度优先搜索，返回顶点被**第一次访问**的顺序。队列扩展时，同一层的邻居按**编号从小到大**入队；只输出从 `0` 号点能到达的顶点。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["链 0-1-2 从 0 出发先访问 1 再访问 2，顺序 [0,1,2]。", "星形图 0 号点在中心，先访问 0，再依次访问它的三个邻居，顺序 [0,1,2,3]。", "三角形中 0 先入队，接着是邻居 1、2，顺序 [0,1,2]。"],
      gen: function (r, i) {
        return [pickGraph(r, i, 13)];
      },
      edges: [
        [[[0, 1, 0], [1, 0, 1], [0, 1, 0]]],
        [[[0, 1, 1, 1], [1, 0, 0, 0], [1, 0, 0, 0], [1, 0, 0, 0]]],
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]]],
        [[[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]],
        [[[0]]],
        [[[0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 1, 0]]],
        [[[0, 1, 0], [1, 0, 0], [0, 0, 0]]]
      ],
      cpp: `vector<int> bfs_order(vector<vector<int>>& g) {
    // 用数组加队头指针模拟队列：先入队 0，弹出时把未访问的邻居按编号升序入队
    int n = (int)g.size();
    vector<int> vis(n, 0), q, out;
    q.push_back(0);
    vis[0] = 1;
    int head = 0;
    while (head < (int)q.size()) {
        int u = q[head++];
        out.push_back(u);
        for (int v = 0; v < n; v++)
            if (g[u][v] && !vis[v]) { vis[v] = 1; q.push_back(v); }
    }
    return out;
}`,
      py: `def bfs_order(g):
    # 队列里存待访问的点，弹出时按编号升序把新邻居入队
    n = len(g)
    vis = [False] * n
    vis[0] = True
    q = [0]
    out = []
    head = 0
    while head < len(q):
        u = q[head]
        head += 1
        out.append(u)
        for v in range(n):
            if g[u][v] == 1 and not vis[v]:
                vis[v] = True
                q.append(v)
    return out`,
      idea: ["BFS 用队列：先访问起点，再一层一层向外扩展。", "为了让顺序唯一，每个点弹出来时，把还没访问过的邻居按编号从小到大入队。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "BFS"
    },
    {
      id: "gt-dfs-order",
      title: "从 0 号点出发的 DFS 顺序",
      difficulty: "中等",
      fn: "dfs_order",
      params: [["g", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，从 `0` 号点开始做深度优先搜索，返回顶点被**第一次访问**的顺序。每个点都优先走向**编号最小**的未访问邻居；只输出从 `0` 号点能到达的顶点。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["链 0-1-2 从 0 出发一路往深处走，顺序 [0,1,2]。", "星形图先访问中心 0，再依次深入三个叶子，顺序 [0,1,2,3]。", "三角形先访问 0，然后走到 1，再从 1 走到 2，顺序 [0,1,2]。"],
      gen: function (r, i) {
        return [pickGraph(r, i, 14)];
      },
      edges: [
        [[[0, 1, 0], [1, 0, 1], [0, 1, 0]]],
        [[[0, 1, 1, 1], [1, 0, 0, 0], [1, 0, 0, 0], [1, 0, 0, 0]]],
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]]],
        [[[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]],
        [[[0]]],
        [[[0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 1, 0]]],
        [[[0, 1, 0], [1, 0, 0], [0, 0, 0]]]
      ],
      cpp: `vector<int> dfs_order(vector<vector<int>>& g) {
    // 用显式栈精确模拟递归 DFS：每个点记住「下一个要检查的邻居下标」
    int n = (int)g.size();
    vector<int> vis(n, 0), nxt(n, 0), out, st;
    vis[0] = 1;
    out.push_back(0);
    st.push_back(0);
    while (!st.empty()) {
        int u = st.back();
        int v = nxt[u];
        while (v < n && (!g[u][v] || vis[v])) v++;
        if (v == n) { st.pop_back(); continue; }
        nxt[u] = v + 1;
        vis[v] = 1;
        out.push_back(v);
        st.push_back(v);
    }
    return out;
}`,
      py: `def gt_dfs_order(g, u, vis, out):
    # 先记录当前点，再按编号升序递归未访问的邻居
    vis[u] = True
    out.append(u)
    for v in range(len(g)):
        if g[u][v] == 1 and not vis[v]:
            gt_dfs_order(g, v, vis, out)

def dfs_order(g):
    vis = [False] * len(g)
    out = []
    gt_dfs_order(g, 0, vis, out)
    return out`,
      idea: ["DFS 是一条路走到黑：访问当前点后，立刻递归它的第一个未访问邻居。", "为让顺序唯一，每个点都按编号从小到大的顺序尝试邻居，全部访问完再回溯。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "DFS"
    },
    {
      id: "gt-bfs-levels",
      title: "每个点到 0 号点的跳数",
      difficulty: "中等",
      fn: "bfs_levels",
      params: [["g", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，返回长度为 `n` 的数组 `dist`，`dist[i]` 表示从 `0` 号点到顶点 `i` 的**最少边数**；走不到的顶点记为 `-1`，`dist[0] = 0`。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["链 0-1-2 到三个点的跳数分别是 0、1、2。", "0 与 1 一块、2 与 3 另一块：前两个点跳数 0、1，后两个点走不到记 -1，答案 [0,1,-1,-1]。", "三角形里 0 到 1、2 都是一步，答案 [0,1,1]。"],
      gen: function (r, i) {
        return [pickGraph(r, i, 15)];
      },
      edges: [
        [[[0, 1, 0], [1, 0, 1], [0, 1, 0]]],
        [[[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]],
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]]],
        [[[0]]],
        [[[0, 1, 0], [1, 0, 0], [0, 0, 0]]],
        [[[0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 1, 0]]],
        [[[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]]]
      ],
      cpp: `vector<int> bfs_levels(vector<vector<int>>& g) {
    // dist 同时充当访问标记：-1 表示还没到达过
    int n = (int)g.size();
    vector<int> dist(n, -1), q;
    dist[0] = 0;
    q.push_back(0);
    int head = 0;
    while (head < (int)q.size()) {
        int u = q[head++];
        for (int v = 0; v < n; v++) {
            if (g[u][v] && dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push_back(v);
            }
        }
    }
    return dist;
}`,
      py: `def bfs_levels(g):
    # dist[i] 是 0 号点到 i 的最少边数，-1 表示走不到
    n = len(g)
    dist = [-1] * n
    dist[0] = 0
    q = [0]
    head = 0
    while head < len(q):
        u = q[head]
        head += 1
        for v in range(n):
            if g[u][v] == 1 and dist[v] == -1:
                dist[v] = dist[u] + 1
                q.append(v)
    return dist`,
      idea: ["从 0 号点做 BFS，按层向外扩展。", "第一次到达某个点时的层数就是它到 0 的最少边数，没被到达的点保持 -1。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "BFS 分层"
    },
    {
      id: "gt-is-bipartite",
      title: "判断二分图",
      difficulty: "中等",
      fn: "is_bipartite_graph",
      params: [["g", "int[][]"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，判断它是不是**二分图**：能否把所有顶点分成两个集合，使得每条边的两个端点都分属不同集合。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["链 0-1-2 可以按奇偶层分成 {0,2} 与 {1}，是二分图，返回 true。", "三角形中任意两点都相邻，无法二染色，返回 false。", "只有一个顶点，随便分到一边即可，返回 true。"],
      gen: function (r, i) {
        if (i % 2 === 0) return [randomBipartite(r, r.int(2, 8), i % 4 === 0)];
        const mode = i % 5;
        if (mode === 0) return [randomGraph(r, r.int(4, 7), 0.7)];
        if (mode === 1) return [pickGraph(r, i, 3)];
        if (mode === 2) return [randomGraph(r, r.int(5, 8), 0.5)];
        if (mode === 3) return [randomGraph(r, r.int(3, 6), 0.9)];
        return [decorate(r, cycleGraph(r.int(3, 7)), 0.25)];
      },
      edges: [
        [[[0, 1, 0], [1, 0, 1], [0, 1, 0]]],
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]]],
        [[[0]]],
        [[[0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 1, 0]]],
        [[[0, 1, 0, 0, 1], [1, 0, 1, 0, 0], [0, 1, 0, 1, 0], [0, 0, 1, 0, 1], [1, 0, 0, 1, 0]]],
        [[[0, 1, 1, 1], [1, 0, 1, 1], [1, 1, 0, 1], [1, 1, 1, 0]]]
      ],
      cpp: `bool is_bipartite_graph(vector<vector<int>>& g) {
    // 二分图等价于能黑白染色，且每条边的两端颜色不同
    int n = (int)g.size();
    vector<int> color(n, -1);
    for (int s = 0; s < n; s++) {
        if (color[s] != -1) continue;
        color[s] = 0;
        vector<int> q;
        q.push_back(s);
        int head = 0;
        while (head < (int)q.size()) {
            int u = q[head++];
            for (int v = 0; v < n; v++) {
                if (!g[u][v]) continue;
                if (color[v] == -1) {
                    color[v] = 1 - color[u];
                    q.push_back(v);
                } else if (color[v] == color[u]) {
                    return false;
                }
            }
        }
    }
    return true;
}`,
      py: `def is_bipartite_graph(g):
    # 黑白染色：相邻点必须异色，冲突就说明不是二分图
    n = len(g)
    color = [-1] * n
    for s in range(n):
        if color[s] != -1:
            continue
        color[s] = 0
        q = [s]
        head = 0
        while head < len(q):
            u = q[head]
            head += 1
            for v in range(n):
                if g[u][v] == 0:
                    continue
                if color[v] == -1:
                    color[v] = 1 - color[u]
                    q.append(v)
                elif color[v] == color[u]:
                    return False
    return True`,
      idea: ["二分图可以二染色：把点染成 0/1 两色，每条边两端颜色必须不同。", "对每个连通块从任意点开始 BFS 染色；如果遇到一条边两端已经同色，就不是二分图。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "BFS 染色"
    },
    {
      id: "gt-adjacency-list",
      title: "邻接矩阵转邻接表",
      difficulty: "简单",
      fn: "adjacency_lists",
      params: [["g", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，把它转成**邻接表**：返回一个长度为 `n` 的数组，第 `u` 个元素是顶点 `u` 的所有邻居，**按编号从小到大**排列。没有邻居的顶点对应空数组。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["链 0-1-2 的邻接表：[1] 是 0 的邻居，[0,2] 是 1 的邻居，[1] 是 2 的邻居。", "只有一个顶点时没有任何邻居，邻接表是 [[]]。", "星形图中心 0 连着 1、2、3，邻接表是 [[1,2,3],[0],[0],[0]]。"],
      gen: function (r, i) {
        return [pickGraph(r, i, 16)];
      },
      edges: [
        [[[0, 1, 0], [1, 0, 1], [0, 1, 0]]],
        [[[0]]],
        [[[0, 1, 1, 1], [1, 0, 0, 0], [1, 0, 0, 0], [1, 0, 0, 0]]],
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]]],
        [[[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]],
        [[[0, 0, 0], [0, 0, 0], [0, 0, 0]]]
      ],
      cpp: `vector<vector<int>> adjacency_lists(vector<vector<int>>& g) {
    // 每一行里为 1 的列下标，就是该顶点的邻居，按列号升序收集
    int n = (int)g.size();
    vector<vector<int>> out;
    for (int u = 0; u < n; u++) {
        vector<int> row;
        for (int v = 0; v < n; v++)
            if (g[u][v]) row.push_back(v);
        out.push_back(row);
    }
    return out;
}`,
      py: `def adjacency_lists(g):
    # 逐行收集值为 1 的列下标，天然就是升序
    return [[v for v in range(len(g)) if g[u][v] == 1] for u in range(len(g))]`,
      idea: ["邻接矩阵的第 u 行是一个长度为 n 的 0/1 数组。", "把这一行里所有等于 1 的列下标按顺序收集起来，就是顶点 u 的邻居列表。"],
      time: "O(n^2)",
      space: "O(n^2)",
      methodName: "逐行收集"
    },
    {
      id: "gt-neighbors-of",
      title: "指定顶点的邻居列表",
      difficulty: "简单",
      fn: "neighbors_of",
      params: [["g", "int[][]"], ["v", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g` 和一个顶点 `v`，返回顶点 `v` 的**所有邻居**，按编号从小到大排列。如果 `v` 没有邻居，返回空数组。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0", "0 <= v < n"],
      notes: ["三角形中 1 号点的邻居是 0 和 2，返回 [0,2]。", "星形图中中心 0 号点的邻居是 1、2、3，返回 [1,2,3]。", "只有一个顶点时它没有邻居，返回空数组。"],
      gen: function (r, i) {
        return graphWithVertex(r, i, 17);
      },
      edges: [
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]], 1],
        [[[0, 1, 1, 1], [1, 0, 0, 0], [1, 0, 0, 0], [1, 0, 0, 0]], 0],
        [[[0]], 0],
        [[[0, 1, 0], [1, 0, 1], [0, 1, 0]], 0],
        [[[0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 1, 0]], 2],
        [[[0, 1, 0], [1, 0, 0], [0, 0, 0]], 2]
      ],
      cpp: `vector<int> neighbors_of(vector<vector<int>>& g, int v) {
    // 直接扫第 v 行，把值为 1 的列下标按升序收集起来
    int n = (int)g.size();
    vector<int> out;
    for (int u = 0; u < n; u++)
        if (g[v][u]) out.push_back(u);
    return out;
}`,
      py: `def neighbors_of(g, v):
    # 第 v 行里为 1 的列下标就是 v 的邻居
    return [u for u in range(len(g)) if g[v][u] == 1]`,
      idea: ["邻接矩阵中顶点 v 的邻居信息都在第 v 行。", "扫描这一行，遇到 1 就把对应的列下标放进答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "扫描一行"
    },
    {
      id: "gt-common-neighbors",
      title: "两顶点的共同邻居数",
      difficulty: "中等",
      fn: "common_neighbor_count",
      params: [["g", "int[][]"], ["a", "int"], ["b", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g` 和两个顶点 `a`、`b`，返回**同时与 `a` 和 `b` 相邻**的顶点个数（`a`、`b` 自身因为不与自身相邻，不会被算进去）。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0", "0 <= a, b < n"],
      notes: ["链 0-1-2 中 0 和 2 都只与 1 相邻，共同邻居是 1，答案 1。", "三角形中 0 与 1 的共同邻居是 2，答案 1。", "星形图的两个叶子 1、2 互不相连也没有共同邻居，答案 0。"],
      gen: function (r, i) {
        return graphWithPair(r, i, 18);
      },
      edges: [
        [[[0, 1, 0], [1, 0, 1], [0, 1, 0]], 0, 2],
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]], 0, 1],
        [[[0, 1, 1, 1], [1, 0, 0, 0], [1, 0, 0, 0], [1, 0, 0, 0]], 1, 2],
        [[[0]], 0, 0],
        [[[0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 1, 0]], 0, 2],
        [[[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]], 0, 2]
      ],
      cpp: `int common_neighbor_count(vector<vector<int>>& g, int a, int b) {
    // 枚举所有顶点，同时与 a、b 相邻的点才算共同邻居
    int n = (int)g.size(), cnt = 0;
    for (int w = 0; w < n; w++)
        if (g[a][w] && g[b][w]) cnt++;
    return cnt;
}`,
      py: `def common_neighbor_count(g, a, b):
    # 同时满足 g[a][w] == 1 与 g[b][w] == 1 的 w 才是共同邻居
    cnt = 0
    for w in range(len(g)):
        if g[a][w] == 1 and g[b][w] == 1:
            cnt += 1
    return cnt`,
      idea: ["共同邻居是这样一个顶点 w：a 与 w 有边，同时 b 与 w 也有边。", "枚举所有顶点，把同时满足两个条件的点计数即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "枚举顶点"
    },
    {
      id: "gt-component-size-of",
      title: "指定顶点所在连通块大小",
      difficulty: "中等",
      fn: "component_size_of",
      params: [["g", "int[][]"], ["v", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g` 和一个顶点 `v`，返回顶点 `v` 所在**连通块包含的顶点数**（包括 `v` 自己）。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0", "0 <= v < n"],
      notes: ["0 与 1 相连、2 与 3 相连，0 所在连通块是 {0,1}，大小 2。", "0 与 1 相连、2 号点孤立，2 号点所在连通块只有它自己，大小 1。", "三角形中任意一点所在连通块都是三个点，大小 3。"],
      gen: function (r, i) {
        return graphWithVertex(r, i, 19);
      },
      edges: [
        [[[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]], 0],
        [[[0, 1, 0], [1, 0, 0], [0, 0, 0]], 2],
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]], 1],
        [[[0]], 0],
        [[[0, 0, 0], [0, 0, 0], [0, 0, 0]], 1],
        [[[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]], 3]
      ],
      cpp: `int component_size_of(vector<vector<int>>& g, int v) {
    // 从 v 出发做 BFS，能走到的顶点数就是 v 所在连通块的大小
    int n = (int)g.size();
    vector<int> vis(n, 0), q;
    q.push_back(v);
    vis[v] = 1;
    int head = 0, cnt = 0;
    while (head < (int)q.size()) {
        int u = q[head++];
        cnt++;
        for (int w = 0; w < n; w++)
            if (g[u][w] && !vis[w]) { vis[w] = 1; q.push_back(w); }
    }
    return cnt;
}`,
      py: `def component_size_of(g, v):
    # 从 v 出发 flood fill，访问到的点数就是连通块大小
    n = len(g)
    vis = [False] * n
    vis[v] = True
    stack = [v]
    cnt = 0
    while stack:
        u = stack.pop()
        cnt += 1
        for w in range(n):
            if g[u][w] == 1 and not vis[w]:
                vis[w] = True
                stack.append(w)
    return cnt`,
      idea: ["连通块大小等于从 `v` 出发能到达的顶点个数。", "做一次 BFS/DFS，记录访问到的点数即可。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "BFS 搜索"
    },
    {
      id: "gt-has-cycle",
      title: "图中是否存在环",
      difficulty: "中等",
      fn: "has_cycle",
      params: [["g", "int[][]"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，判断图中是否存在**环**（一条首尾相接、且没有重复边的路径）。只有两个顶点一条边的图没有环。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["三角形三条边首尾相接，存在环，返回 true。", "链 0-1-2-3 是一条树，没有环，返回 false。", "只有一个顶点没有边，更不可能有环，返回 false。"],
      gen: function (r, i) {
        return [pickGraph(r, i, 20)];
      },
      edges: [
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]]],
        [[[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]]],
        [[[0]]],
        [[[0, 1], [1, 0]]],
        [[[0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 1, 0]]],
        [[[0, 1, 1, 1], [1, 0, 1, 1], [1, 1, 0, 1], [1, 1, 1, 0]]],
        [[[0, 1, 1, 0], [1, 0, 0, 1], [1, 0, 0, 0], [0, 1, 0, 0]]],
        [[[0, 1, 0, 0, 1], [1, 0, 1, 0, 0], [0, 1, 0, 1, 0], [0, 0, 1, 0, 1], [1, 0, 0, 1, 0]]]
      ],
      cpp: `bool has_cycle(vector<vector<int>>& g) {
    // 无向简单图里，一个连通块是树当且仅当 边数 == 点数 - 1；边数更多就一定有环
    int n = (int)g.size();
    vector<int> vis(n, 0);
    for (int s = 0; s < n; s++) {
        if (vis[s]) continue;
        vector<int> nodes, st;
        vis[s] = 1;
        st.push_back(s);
        while (!st.empty()) {
            int u = st.back();
            st.pop_back();
            nodes.push_back(u);
            for (int v = 0; v < n; v++)
                if (g[u][v] && !vis[v]) { vis[v] = 1; st.push_back(v); }
        }
        int e = 0;
        for (int i = 0; i < (int)nodes.size(); i++)
            for (int j = i + 1; j < (int)nodes.size(); j++)
                if (g[nodes[i]][nodes[j]]) e++;
        if (e >= (int)nodes.size()) return true;
    }
    return false;
}`,
      py: `def gt_has_cycle_dfs(g, u, parent, vis):
    # 无向图 DFS 时要跳过父亲，否则会把「原路返回」误判成环
    vis[u] = True
    for v in range(len(g)):
        if g[u][v] == 0 or v == parent:
            continue
        if vis[v]:
            return True
        if gt_has_cycle_dfs(g, v, u, vis):
            return True
    return False

def has_cycle(g):
    n = len(g)
    vis = [False] * n
    for s in range(n):
        if not vis[s] and gt_has_cycle_dfs(g, s, -1, vis):
            return True
    return False`,
      idea: ["在无向图上 DFS，如果走到一个「已经访问过、又不是当前点父亲」的邻居，就说明存在环。", "图可能不连通，所以要对每个未访问的连通块都跑一次 DFS。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "DFS 判环"
    },
    {
      id: "gt-triangle-count",
      title: "图中三角形个数",
      difficulty: "中等",
      fn: "triangle_count",
      params: [["g", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，返回图中**三角形**的个数。三角形指三个两两之间都有一条边的顶点组成的集合 `{i, j, k}`，同一个集合只数一次。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["三个点两两相连，恰好构成一个三角形，答案 1。", "链 0-1-2 没有三条两两相连的边，答案 0。", "完全图 K4 中任取三个点都是三角形，共 4 个。"],
      gen: function (r, i) {
        if (i % 3 === 0) return [randomGraph(r, r.int(4, 8), 0.6)];
        if (i % 3 === 1) return [randomGraph(r, r.int(5, 8), 0.85)];
        return [pickGraph(r, i, 21)];
      },
      edges: [
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]]],
        [[[0, 1, 0], [1, 0, 1], [0, 1, 0]]],
        [[[0, 1, 1, 1], [1, 0, 1, 1], [1, 1, 0, 1], [1, 1, 1, 0]]],
        [[[0]]],
        [[[0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 1, 0]]],
        [[[0, 1, 1, 1, 1], [1, 0, 1, 0, 0], [1, 1, 0, 0, 0], [1, 0, 0, 0, 1], [1, 0, 0, 1, 0]]],
        [[[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]]]
      ],
      cpp: `int triangle_count(vector<vector<int>>& g) {
    // 只枚举 i < j < k 的三元组，保证每个三角形恰好被数一次
    int n = (int)g.size(), cnt = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (g[i][j])
                for (int k = j + 1; k < n; k++)
                    if (g[i][k] && g[j][k]) cnt++;
    return cnt;
}`,
      py: `def triangle_count(g):
    # 枚举 i < j < k，三条边都在就是一个三角形
    n = len(g)
    cnt = 0
    for i in range(n):
        for j in range(i + 1, n):
            if g[i][j] == 0:
                continue
            for k in range(j + 1, n):
                if g[i][k] == 1 and g[j][k] == 1:
                    cnt += 1
    return cnt`,
      idea: ["三角形由三个两两相邻的顶点组成。", "按 `i < j < k` 的顺序枚举三元组，检查三条边是否都存在，这样每个三角形只会被数一次。"],
      time: "O(n^3)",
      space: "O(1)",
      methodName: "枚举三元组",
      challenge: "O(n^2)"
    },
    {
      id: "gt-max-component-edges",
      title: "边数最多的连通块的边数",
      difficulty: "中等",
      fn: "max_component_edges",
      params: [["g", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个无向简单图的邻接矩阵 `g`，返回所有连通块中**内部边数最多**的那个连通块的边数。孤立的单个顶点作为连通块时边数为 0。",
      constraints: ["1 <= n <= 8，n == g.length", "g[i][j] 只能是 0 或 1", "g[i][j] == g[j][i]", "g[i][i] == 0"],
      notes: ["两个互不相连的连通块，各只有一条边，最多边数是 1。", "三角形内部有 3 条边，答案 3。", "0 与 1 相连、2 号点孤立：{0,1} 有 1 条边，{2} 有 0 条，最大是 1。"],
      gen: function (r, i) {
        return [pickGraph(r, i, 22)];
      },
      edges: [
        [[[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]],
        [[[0, 1, 1], [1, 0, 1], [1, 1, 0]]],
        [[[0, 1, 0], [1, 0, 0], [0, 0, 0]]],
        [[[0, 0, 0], [0, 0, 0], [0, 0, 0]]],
        [[[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]]],
        [[[0, 1, 1, 1], [1, 0, 1, 1], [1, 1, 0, 1], [1, 1, 1, 0]]],
        [[[0, 1, 1, 0], [1, 0, 0, 1], [1, 0, 0, 0], [0, 1, 0, 0]]]
      ],
      cpp: `int max_component_edges(vector<vector<int>>& g) {
    int n = (int)g.size();
    vector<int> vis(n, 0);
    int best = 0;
    for (int s = 0; s < n; s++) {
        if (vis[s]) continue;
        // 先把这个连通块的所有顶点收集到 nodes 里
        vector<int> nodes, q;
        q.push_back(s);
        vis[s] = 1;
        int head = 0;
        while (head < (int)q.size()) {
            int u = q[head++];
            nodes.push_back(u);
            for (int v = 0; v < n; v++)
                if (g[u][v] && !vis[v]) { vis[v] = 1; q.push_back(v); }
        }
        // 再数块内部有多少条边（只数上三角）
        int e = 0;
        for (int i = 0; i < (int)nodes.size(); i++)
            for (int j = i + 1; j < (int)nodes.size(); j++)
                if (g[nodes[i]][nodes[j]]) e++;
        if (e > best) best = e;
    }
    return best;
}`,
      py: `def max_component_edges(g):
    n = len(g)
    vis = [False] * n
    best = 0
    for s in range(n):
        if vis[s]:
            continue
        # 先收集这个连通块的顶点
        nodes = []
        vis[s] = True
        stack = [s]
        while stack:
            u = stack.pop()
            nodes.append(u)
            for v in range(n):
                if g[u][v] == 1 and not vis[v]:
                    vis[v] = True
                    stack.append(v)
        # 再统计块内部的边数
        e = 0
        for i in range(len(nodes)):
            for j in range(i + 1, len(nodes)):
                if g[nodes[i]][nodes[j]] == 1:
                    e += 1
        if e > best:
            best = e
    return best`,
      idea: ["先把每个连通块的顶点集合求出来。", "对每个连通块，在它内部的顶点之间只枚举一次顶点对，统计存在的边数，取所有连通块中的最大值。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "分块统计"
    }
  ]
};

/* ------------------------------------------------------------------ *
 * 造图小工具：全部只依赖传进来的 r（确定性随机），保证同一条用例可复现。
 * 生成的都是「无向简单图」：矩阵对称、主对角线全 0。
 * ------------------------------------------------------------------ */
function zeroMatrix(n) {
  const g = [];
  for (let i = 0; i < n; i++) {
    const row = [];
    for (let j = 0; j < n; j++) row.push(0);
    g.push(row);
  }
  return g;
}
function addEdge(g, u, v) {
  g[u][v] = 1;
  g[v][u] = 1;
}
/* 每个点对以概率 p 连边 */
function randomGraph(r, n, p) {
  const g = zeroMatrix(n);
  for (let u = 0; u < n; u++)
    for (let v = u + 1; v < n; v++)
      if (r.next() < p) addEdge(g, u, v);
  return g;
}
/* 二分图：只在不同部的点之间连边 */
function randomBipartite(r, n, dense) {
  const g = zeroMatrix(n);
  const side = [];
  for (let v = 0; v < n; v++) side.push(dense ? v % 2 : (r.bool() ? 0 : 1));
  const p = dense ? 0.65 : 0.35;
  for (let u = 0; u < n; u++)
    for (let v = u + 1; v < n; v++)
      if (side[u] !== side[v] && r.next() < p) addEdge(g, u, v);
  return g;
}
function pathGraph(n) {
  const g = zeroMatrix(n);
  for (let i = 1; i < n; i++) addEdge(g, i - 1, i);
  return g;
}
function starGraph(n) {
  const g = zeroMatrix(n);
  for (let i = 1; i < n; i++) addEdge(g, 0, i);
  return g;
}
function cycleGraph(n) {
  const g = zeroMatrix(n);
  for (let i = 0; i < n; i++) addEdge(g, i, (i + 1) % n);
  return g;
}
/* 给一张图随机补一些边：让「链 / 星 / 环」这些固定骨架也能产生大量不同用例 */
function decorate(r, g, p) {
  const n = g.length;
  for (let u = 0; u < n; u++)
    for (let v = u + 1; v < n; v++)
      if (!g[u][v] && r.next() < p) addEdge(g, u, v);
  return g;
}
/* 保证连通：先生成一棵随机树，再按概率补边 */
function connectedGraph(r, n, extra) {
  const g = zeroMatrix(n);
  for (let v = 1; v < n; v++) addEdge(g, v, r.int(0, v - 1));
  for (let u = 0; u < n; u++)
    for (let v = u + 1; v < n; v++)
      if (!g[u][v] && r.next() < extra) addEdge(g, u, v);
  return g;
}
/* 按 i 与 salt 轮换出形状不同的图：随机稀疏 / 稀疏链状 / 二分 / 链 / 星 / 稠密 / 环 / 大一点的随机图 */
function pickGraph(r, i, salt) {
  const m = (i + salt) % 8;
  if (m === 0) return randomGraph(r, r.int(2, 7), 0.45);
  if (m === 1) return randomGraph(r, r.int(3, 8), 0.18);
  if (m === 2) return randomBipartite(r, r.int(2, 7), i % 2 === 0);
  if (m === 3) return decorate(r, pathGraph(r.int(3, 8)), 0.25);
  if (m === 4) return decorate(r, starGraph(r.int(3, 8)), 0.25);
  if (m === 5) return randomGraph(r, r.int(4, 7), 0.75);
  if (m === 6) return decorate(r, cycleGraph(r.int(3, 8)), 0.25);
  return randomGraph(r, r.int(6, 8), 0.3);
}
/* 图 + 两个顶点编号 */
function graphWithPair(r, i, salt) {
  const g = pickGraph(r, i, salt);
  const n = g.length;
  return [g, r.int(0, n - 1), r.int(0, n - 1)];
}
/* 图 + 一个顶点编号 */
function graphWithVertex(r, i, salt) {
  const g = pickGraph(r, i, salt);
  return [g, r.int(0, g.length - 1)];
}
