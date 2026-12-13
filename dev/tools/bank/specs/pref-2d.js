/* 喵站 · 题库 spec · 前缀和 · 二维前缀和 / 二维差分（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md：
 *   - 每题包含题面、输入生成器、C++ / Python 两份独立参考解；
 *   - 双语言参考解逐条交叉验证，check.js 全绿才算完成。
 *
 * 主题：子矩阵和查询、子矩阵计数 / 符号 / 奇偶、最大子矩阵和、全 1 子矩阵、
 *      二维差分与矩形区域更新。矩阵规模一律 <= 8 x 8。
 */
const TOPIC = "前缀和";

/* 在 rows x cols 的矩阵里随机取一个合法子矩阵 [r1, c1, r2, c2] */
function randRect(r, rows, cols) {
  const r1 = r.int(0, rows - 1);
  const r2 = r.int(r1, rows - 1);
  const c1 = r.int(0, cols - 1);
  const c2 = r.int(c1, cols - 1);
  return [r1, c1, r2, c2];
}

module.exports = {
  topic: TOPIC,
  problems: [
    /* ================= 1. 指定子矩阵的元素和 ================= */
    {
      id: "p2-submatrix-total",
      title: "指定子矩阵的元素和",
      difficulty: "简单",
      fn: "submatrix_total",
      params: [["mat", "int[][]"], ["query", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个 `rows x cols` 的整数矩阵 `mat`，以及一个查询 `query = [r1, c1, r2, c2]`。请返回左上角为 `(r1, c1)`、右下角为 `(r2, c2)` 的子矩阵（含边界）内所有元素之和。",
      constraints: ["1 <= rows, cols <= 8", "0 <= r1 <= r2 < rows", "0 <= c1 <= c2 < cols", "-10^9 <= mat[i][j] <= 10^9"],
      points: ["每次查询都重新累加会很慢；先做一遍二维前缀和，一次查询就是 O(1)。"],
      notes: ["整个 2 x 2 矩阵的和是 1 + 2 + 3 + 4 = 10。", "只有一个元素时，任何查询都返回它自己。", "子矩阵取的是 mat[0][1] 与 mat[1][1]，即 -2 + 4 = 2。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        let mat;
        if (i % 3 === 0) mat = r.matrix(rows, cols, -1000000000, 1000000000);
        else if (i % 3 === 1) mat = r.matrix(rows, cols, -1000, 1000);
        else mat = r.matrix(rows, cols, 0, 9);
        return [mat, randRect(r, rows, cols)];
      },
      edges: [
        [[[1, 2], [3, 4]], [0, 0, 1, 1]],
        [[[5]], [0, 0, 0, 0]],
        [[[1, -2], [-3, 4]], [0, 1, 1, 1]],
        [[[1000000000, 1000000000], [1000000000, 1000000000]], [0, 0, 1, 1]],
        [[[-5, -6, -7]], [0, 0, 0, 2]]
      ],
      cpp: `long long submatrix_total(vector<vector<int>>& mat, vector<int>& query) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    int w = cols + 1;
    // 二维前缀和压成一维：pre[i*w+j] 表示左上角 i 行 j 列的元素和
    vector<long long> pre((rows + 1) * w, 0);
    for (int i = 1; i <= rows; i++)
        for (int j = 1; j <= cols; j++)
            pre[i * w + j] = mat[i - 1][j - 1] + pre[(i - 1) * w + j] + pre[i * w + j - 1] - pre[(i - 1) * w + j - 1];
    int r1 = query[0], c1 = query[1], r2 = query[2], c2 = query[3];
    // 容斥：整块 - 上方 - 左方 + 被减两次的左上角
    return pre[(r2 + 1) * w + c2 + 1] - pre[r1 * w + c2 + 1] - pre[(r2 + 1) * w + c1] + pre[r1 * w + c1];
}`,
      py: `def submatrix_total(mat, query):
    rows = len(mat)
    cols = len(mat[0])
    # 多开一行一列的二维前缀和
    pre = [[0] * (cols + 1) for _ in range(rows + 1)]
    for i in range(1, rows + 1):
        for j in range(1, cols + 1):
            pre[i][j] = mat[i - 1][j - 1] + pre[i - 1][j] + pre[i][j - 1] - pre[i - 1][j - 1]
    r1, c1, r2, c2 = query
    # 容斥：大矩形减上方减左方，再加回被减两次的左上角
    return pre[r2 + 1][c2 + 1] - pre[r1][c2 + 1] - pre[r2 + 1][c1] + pre[r1][c1]`,
      idea: ["先花 O(rows * cols) 预处理二维前缀和。", "子矩阵和 = 右下角前缀 - 上方前缀 - 左方前缀 + 左上角前缀，一次查询 O(1)。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "二维前缀和 + 容斥"
    },

    /* ================= 2. 子矩阵乘积的符号 ================= */
    {
      id: "p2-submatrix-sign",
      title: "子矩阵乘积的符号",
      difficulty: "中等",
      fn: "submatrix_product_sign",
      params: [["mat", "int[][]"], ["queries", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数矩阵 `mat` 和若干查询 `queries`，每个查询 `[r1, c1, r2, c2]` 指定一个子矩阵。请按顺序返回每个子矩阵中所有元素**乘积的符号**：乘积为正返回 `1`，为负返回 `-1`，只要含 `0` 就返回 `0`。",
      constraints: ["1 <= rows, cols <= 8", "1 <= queries.length <= 8", "0 <= r1 <= r2 < rows", "0 <= c1 <= c2 < cols", "-3 <= mat[i][j] <= 3"],
      points: ["不用真把乘积算出来：区间里有 0 就是 0；否则看负数个数，偶数个为正、奇数个为负。"],
      notes: ["第一行的乘积 1 x (-1) = -1；整个矩阵乘积 1 x (-1) x 2 x 3 = -6；第二行是 2 x 3 = 6。", "含 0 的子矩阵乘积一定是 0。", "单个 -2 是负数，单个 -3 也是负数，符号都是 -1。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        let mat;
        if (i % 3 === 0) mat = r.matrix(rows, cols, -3, 3);
        else if (i % 3 === 1) mat = r.matrix(rows, cols, -2, 2);
        else mat = r.matrix(rows, cols, -1, 1);
        const q = r.int(1, 8);
        const queries = [];
        for (let k = 0; k < q; k++) queries.push(randRect(r, rows, cols));
        return [mat, queries];
      },
      edges: [
        [[[1, -1], [2, 3]], [[0, 0, 0, 1], [0, 0, 1, 1], [1, 0, 1, 1]]],
        [[[0, 5]], [[0, 0, 0, 1]]],
        [[[-2, -3]], [[0, 0, 0, 0], [0, 1, 0, 1]]],
        [[[2, 2], [2, 2]], [[0, 0, 1, 1]]],
        [[[-1, 2], [-3, 4]], [[0, 0, 1, 0], [0, 1, 1, 1]]]
      ],
      cpp: `vector<int> submatrix_product_sign(vector<vector<int>>& mat, vector<vector<int>>& queries) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    int w = cols + 1;
    // 需要两个前缀计数：区间里 0 的个数、负数的个数
    vector<int> cz((rows + 1) * w, 0);
    vector<int> cn((rows + 1) * w, 0);
    for (int i = 1; i <= rows; i++) {
        for (int j = 1; j <= cols; j++) {
            int z = (mat[i - 1][j - 1] == 0) ? 1 : 0;
            int n = (mat[i - 1][j - 1] < 0) ? 1 : 0;
            cz[i * w + j] = cz[(i - 1) * w + j] + cz[i * w + j - 1] - cz[(i - 1) * w + j - 1] + z;
            cn[i * w + j] = cn[(i - 1) * w + j] + cn[i * w + j - 1] - cn[(i - 1) * w + j - 1] + n;
        }
    }
    vector<int> ans;
    for (int k = 0; k < (int)queries.size(); k++) {
        int r1 = queries[k][0], c1 = queries[k][1], r2 = queries[k][2], c2 = queries[k][3];
        int zeros = cz[(r2 + 1) * w + c2 + 1] - cz[r1 * w + c2 + 1] - cz[(r2 + 1) * w + c1] + cz[r1 * w + c1];
        int negs = cn[(r2 + 1) * w + c2 + 1] - cn[r1 * w + c2 + 1] - cn[(r2 + 1) * w + c1] + cn[r1 * w + c1];
        if (zeros > 0) ans.push_back(0);
        else if (negs % 2 == 1) ans.push_back(-1);
        else ans.push_back(1);
    }
    return ans;
}`,
      py: `def submatrix_product_sign(mat, queries):
    rows = len(mat)
    cols = len(mat[0])
    # 两个二维前缀计数：0 的个数、负数的个数
    cz = [[0] * (cols + 1) for _ in range(rows + 1)]
    cn = [[0] * (cols + 1) for _ in range(rows + 1)]
    for i in range(1, rows + 1):
        for j in range(1, cols + 1):
            x = mat[i - 1][j - 1]
            cz[i][j] = cz[i - 1][j] + cz[i][j - 1] - cz[i - 1][j - 1] + (1 if x == 0 else 0)
            cn[i][j] = cn[i - 1][j] + cn[i][j - 1] - cn[i - 1][j - 1] + (1 if x < 0 else 0)
    ans = []
    for r1, c1, r2, c2 in queries:
        zeros = cz[r2 + 1][c2 + 1] - cz[r1][c2 + 1] - cz[r2 + 1][c1] + cz[r1][c1]
        negs = cn[r2 + 1][c2 + 1] - cn[r1][c2 + 1] - cn[r2 + 1][c1] + cn[r1][c1]
        if zeros > 0:
            ans.append(0)
        elif negs % 2 == 1:
            ans.append(-1)
        else:
            ans.append(1)
    return ans`,
      idea: ["乘积的符号只取决于两件事：有没有 0、负数个数是奇还是偶。", "分别对「是否为 0」和「是否为负」做二维前缀计数，就能 O(1) 回答每个查询。"],
      time: "O(rows * cols + q)",
      space: "O(rows * cols)",
      methodName: "二维前缀计数"
    },

    /* ================= 3. 子矩阵中 1 的个数 ================= */
    {
      id: "p2-count-ones-region",
      title: "子矩阵中 1 的个数",
      difficulty: "简单",
      fn: "count_ones_in_region",
      params: [["mat", "int[][]"], ["queries", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个只含 `0` 和 `1` 的矩阵 `mat` 以及若干查询 `queries`，每个查询 `[r1, c1, r2, c2]` 指定一个子矩阵。请按顺序返回每个子矩阵中 `1` 的个数。",
      constraints: ["1 <= rows, cols <= 8", "1 <= queries.length <= 8", "0 <= r1 <= r2 < rows", "0 <= c1 <= c2 < cols", "mat[i][j] 只会是 0 或 1"],
      points: ["把二维前缀和建立在 0/1 矩阵上，得到的每个前缀值就是「这块区域里有几个 1」。"],
      notes: ["矩阵里一共 3 个 1；第一行有 2 个；右下角 2 x 2 区域有 2 个。", "全是 0 的矩阵，任何查询都返回 0。", "只有一行三个 1，取整行返回 3。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        const mat = r.matrix(rows, cols, 0, 1);
        const q = r.int(1, 8);
        const queries = [];
        for (let k = 0; k < q; k++) queries.push(randRect(r, rows, cols));
        return [mat, queries];
      },
      edges: [
        [[[1, 0], [1, 1]], [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0, 1, 1]]],
        [[[0]], [[0, 0, 0, 0]]],
        [[[1, 1, 1]], [[0, 0, 0, 2]]],
        [[[1, 0, 1], [0, 1, 0]], [[0, 1, 1, 1]]],
        [[[0, 0], [0, 0]], [[0, 0, 1, 1]]]
      ],
      cpp: `vector<int> count_ones_in_region(vector<vector<int>>& mat, vector<vector<int>>& queries) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    int w = cols + 1;
    // 二维前缀和：pre 里存的就是 1 的个数
    vector<int> pre((rows + 1) * w, 0);
    for (int i = 1; i <= rows; i++)
        for (int j = 1; j <= cols; j++)
            pre[i * w + j] = mat[i - 1][j - 1] + pre[(i - 1) * w + j] + pre[i * w + j - 1] - pre[(i - 1) * w + j - 1];
    vector<int> ans;
    for (int k = 0; k < (int)queries.size(); k++) {
        int r1 = queries[k][0], c1 = queries[k][1], r2 = queries[k][2], c2 = queries[k][3];
        ans.push_back(pre[(r2 + 1) * w + c2 + 1] - pre[r1 * w + c2 + 1] - pre[(r2 + 1) * w + c1] + pre[r1 * w + c1]);
    }
    return ans;
}`,
      py: `def count_ones_in_region(mat, queries):
    rows = len(mat)
    cols = len(mat[0])
    # 二维前缀和，值就是 1 的个数
    pre = [[0] * (cols + 1) for _ in range(rows + 1)]
    for i in range(1, rows + 1):
        for j in range(1, cols + 1):
            pre[i][j] = mat[i - 1][j - 1] + pre[i - 1][j] + pre[i][j - 1] - pre[i - 1][j - 1]
    ans = []
    for r1, c1, r2, c2 in queries:
        ans.append(pre[r2 + 1][c2 + 1] - pre[r1][c2 + 1] - pre[r2 + 1][c1] + pre[r1][c1])
    return ans`,
      idea: ["对 0/1 矩阵求二维前缀和，前缀值天然就是 1 的个数。", "每个查询用容斥一减一加得到答案。"],
      time: "O(rows * cols + q)",
      space: "O(rows * cols)",
      methodName: "二维前缀计数"
    },

    /* ================= 4. 子矩阵中指定值的出现次数 ================= */
    {
      id: "p2-count-value-region",
      title: "子矩阵中指定值的出现次数",
      difficulty: "中等",
      fn: "count_value_in_region",
      params: [["mat", "int[][]"], ["queries", "int[][]"], ["target", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数矩阵 `mat`、若干查询 `queries` 和目标值 `target`。每个查询 `[r1, c1, r2, c2]` 指定一个子矩阵，请按顺序返回该子矩阵中**等于 `target` 的元素个数**。",
      constraints: ["1 <= rows, cols <= 8", "1 <= queries.length <= 8", "0 <= r1 <= r2 < rows", "0 <= c1 <= c2 < cols", "-3 <= mat[i][j] <= 3"],
      points: ["把矩阵改写成「这个格子等不等于 target」的 0/1 矩阵，再做二维前缀和。"],
      notes: ["整个矩阵里 2 出现了 2 次，第一行里出现 1 次。", "单元素矩阵里正好是目标值，返回 1。", "三个 -1 都在查询范围内，返回 3。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        const mat = r.matrix(rows, cols, -3, 3);
        const q = r.int(1, 8);
        const queries = [];
        for (let k = 0; k < q; k++) queries.push(randRect(r, rows, cols));
        return [mat, queries, r.int(-3, 3)];
      },
      edges: [
        [[[1, 2], [2, 3]], [[0, 0, 1, 1], [0, 0, 0, 0]], 2],
        [[[5]], [[0, 0, 0, 0]], 5],
        [[[-1, -1, -1]], [[0, 0, 0, 2]], -1],
        [[[7, 7], [7, 7]], [[0, 0, 1, 1]], 7],
        [[[0, 1, 0], [1, 0, 1]], [[0, 0, 1, 2], [0, 0, 0, 0]], 0]
      ],
      cpp: `vector<int> count_value_in_region(vector<vector<int>>& mat, vector<vector<int>>& queries, int target) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    int w = cols + 1;
    // 前缀计数：只统计等于 target 的格子
    vector<int> pre((rows + 1) * w, 0);
    for (int i = 1; i <= rows; i++)
        for (int j = 1; j <= cols; j++)
            pre[i * w + j] = pre[(i - 1) * w + j] + pre[i * w + j - 1] - pre[(i - 1) * w + j - 1] + (mat[i - 1][j - 1] == target ? 1 : 0);
    vector<int> ans;
    for (int k = 0; k < (int)queries.size(); k++) {
        int r1 = queries[k][0], c1 = queries[k][1], r2 = queries[k][2], c2 = queries[k][3];
        ans.push_back(pre[(r2 + 1) * w + c2 + 1] - pre[r1 * w + c2 + 1] - pre[(r2 + 1) * w + c1] + pre[r1 * w + c1]);
    }
    return ans;
}`,
      py: `def count_value_in_region(mat, queries, target):
    rows = len(mat)
    cols = len(mat[0])
    # 前缀计数：只统计等于 target 的格子
    pre = [[0] * (cols + 1) for _ in range(rows + 1)]
    for i in range(1, rows + 1):
        for j in range(1, cols + 1):
            hit = 1 if mat[i - 1][j - 1] == target else 0
            pre[i][j] = pre[i - 1][j] + pre[i][j - 1] - pre[i - 1][j - 1] + hit
    ans = []
    for r1, c1, r2, c2 in queries:
        ans.append(pre[r2 + 1][c2 + 1] - pre[r1][c2 + 1] - pre[r2 + 1][c1] + pre[r1][c1])
    return ans`,
      idea: ["先把「是否等于 target」变成 0/1 矩阵。", "对这个 0/1 矩阵做二维前缀和，查询时容斥相减，得到出现次数。"],
      time: "O(rows * cols + q)",
      space: "O(rows * cols)",
      methodName: "二维前缀计数"
    },

    /* ================= 5. 每行的区间和查询 ================= */
    {
      id: "p2-row-range-sum",
      title: "每行的区间和查询",
      difficulty: "中等",
      fn: "row_range_sum",
      params: [["mat", "int[][]"], ["queries", "int[][]"]],
      ret: "long long[]",
      cases: 32,
      intro: "给定整数矩阵 `mat` 和若干查询 `queries`，每个查询 `queries[k] = [row, l, r]`，表示问第 `row` 行里从第 `l` 列到第 `r` 列（含两端）的元素之和。请按查询顺序返回所有答案。",
      constraints: ["1 <= rows, cols <= 8", "1 <= queries.length <= 8", "0 <= row < rows", "0 <= l <= r < cols", "-10^9 <= mat[i][j] <= 10^9"],
      points: ["每一行各自做一份一维前缀和，同一个查询就是两个前缀相减。"],
      notes: ["第 0 行第 1 列到第 2 列是 2 + 3 = 5；第 1 行第 0 列到第 1 列是 4 + 5 = 9。", "只有一列时，查询只能取这个元素本身。", "两行都是负数时，区间和也是负数。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        let mat;
        if (i % 3 === 0) mat = r.matrix(rows, cols, -1000000000, 1000000000);
        else if (i % 3 === 1) mat = r.matrix(rows, cols, -1000, 1000);
        else mat = r.matrix(rows, cols, -9, 9);
        const q = r.int(1, 8);
        const queries = [];
        for (let k = 0; k < q; k++) {
          const row = r.int(0, rows - 1);
          const l = r.int(0, cols - 1);
          const rr = r.int(l, cols - 1);
          queries.push([row, l, rr]);
        }
        return [mat, queries];
      },
      edges: [
        [[[1, 2, 3], [4, 5, 6]], [[0, 1, 2], [1, 0, 1]]],
        [[[5]], [[0, 0, 0]]],
        [[[-1, -2], [3, 4]], [[0, 0, 1], [1, 1, 1], [0, 0, 0]]],
        [[[1000000000, 1000000000]], [[0, 0, 1]]],
        [[[1, 2], [3, 4], [5, 6]], [[2, 0, 1], [1, 0, 0]]]
      ],
      cpp: `vector<long long> row_range_sum(vector<vector<int>>& mat, vector<vector<int>>& queries) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    int w = cols + 1;
    // 每行一份一维前缀和，压进一块连续内存 pre[row*w + j]
    vector<long long> pre(rows * w, 0);
    for (int i = 0; i < rows; i++)
        for (int j = 0; j < cols; j++)
            pre[i * w + j + 1] = pre[i * w + j] + mat[i][j];
    vector<long long> ans;
    for (int k = 0; k < (int)queries.size(); k++) {
        int row = queries[k][0], l = queries[k][1], r = queries[k][2];
        ans.push_back(pre[row * w + r + 1] - pre[row * w + l]);
    }
    return ans;
}`,
      py: `def row_range_sum(mat, queries):
    rows = len(mat)
    cols = len(mat[0])
    # 每行一份一维前缀和
    pre = [[0] * (cols + 1) for _ in range(rows)]
    for i in range(rows):
        for j in range(cols):
            pre[i][j + 1] = pre[i][j] + mat[i][j]
    ans = []
    for row, l, r in queries:
        ans.append(pre[row][r + 1] - pre[row][l])
    return ans`,
      idea: ["对矩阵的每一行单独求一维前缀和。", "查询第 row 行的 [l, r] 就是该行前缀的 `pre[r+1] - pre[l]`。"],
      time: "O(rows * cols + q)",
      space: "O(rows * cols)",
      methodName: "行内前缀和"
    },

    /* ================= 6. 子矩阵边框元素之和 ================= */
    {
      id: "p2-submatrix-border-sum",
      title: "子矩阵边框元素之和",
      difficulty: "中等",
      fn: "submatrix_border_sum",
      params: [["mat", "int[][]"], ["queries", "int[][]"]],
      ret: "long long[]",
      cases: 32,
      intro: "给定整数矩阵 `mat` 和若干查询 `queries`，每个查询 `[r1, c1, r2, c2]` 指定一个子矩阵。请按顺序返回每个子矩阵**最外一圈**（边框）元素之和；如果子矩阵只有一行或一列，那么整块都算边框。",
      constraints: ["1 <= rows, cols <= 8", "1 <= queries.length <= 8", "0 <= r1 <= r2 < rows", "0 <= c1 <= c2 < cols", "-10^9 <= mat[i][j] <= 10^9"],
      points: ["边框和 = 整个子矩阵的和 - 去掉一圈后的内部子矩阵的和；内部为空时边框就是整块。"],
      notes: ["2 x 2 子矩阵的边框就是全部元素，和是 10。", "单个格子的边框就是它自己。", "3 x 3 矩阵的边框是 1+2+3+6+9+8+7+4 = 40，中间 5 不算。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        let mat;
        if (i % 3 === 0) mat = r.matrix(rows, cols, -1000000000, 1000000000);
        else if (i % 3 === 1) mat = r.matrix(rows, cols, -1000, 1000);
        else mat = r.matrix(rows, cols, -9, 9);
        const q = r.int(1, 8);
        const queries = [];
        for (let k = 0; k < q; k++) queries.push(randRect(r, rows, cols));
        return [mat, queries];
      },
      edges: [
        [[[1, 2], [3, 4]], [[0, 0, 1, 1]]],
        [[[5]], [[0, 0, 0, 0]]],
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]], [[0, 0, 1, 1], [1, 1, 2, 2], [0, 0, 2, 2]]],
        [[[1, 2, 3]], [[0, 0, 0, 2]]],
        [[[-1, 0, 1], [2, 3, 4]], [[0, 0, 1, 1]]]
      ],
      cpp: `long long p2_rect_sum(vector<long long>& pre, int w, int r1, int c1, int r2, int c2) {
    // 二维前缀和 + 容斥求任意子矩阵和
    return pre[(r2 + 1) * w + c2 + 1] - pre[r1 * w + c2 + 1] - pre[(r2 + 1) * w + c1] + pre[r1 * w + c1];
}

vector<long long> submatrix_border_sum(vector<vector<int>>& mat, vector<vector<int>>& queries) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    int w = cols + 1;
    vector<long long> pre((rows + 1) * w, 0);
    for (int i = 1; i <= rows; i++)
        for (int j = 1; j <= cols; j++)
            pre[i * w + j] = mat[i - 1][j - 1] + pre[(i - 1) * w + j] + pre[i * w + j - 1] - pre[(i - 1) * w + j - 1];
    vector<long long> ans;
    for (int k = 0; k < (int)queries.size(); k++) {
        int r1 = queries[k][0], c1 = queries[k][1], r2 = queries[k][2], c2 = queries[k][3];
        long long all = p2_rect_sum(pre, w, r1, c1, r2, c2);
        // 内部子矩阵（去掉上下左右各一圈）若存在，就从整块里减掉
        if (r2 - r1 >= 2 && c2 - c1 >= 2) all -= p2_rect_sum(pre, w, r1 + 1, c1 + 1, r2 - 1, c2 - 1);
        ans.push_back(all);
    }
    return ans;
}`,
      py: `def submatrix_border_sum(mat, queries):
    rows = len(mat)
    cols = len(mat[0])
    # 二维前缀和
    pre = [[0] * (cols + 1) for _ in range(rows + 1)]
    for i in range(1, rows + 1):
        for j in range(1, cols + 1):
            pre[i][j] = mat[i - 1][j - 1] + pre[i - 1][j] + pre[i][j - 1] - pre[i - 1][j - 1]

    def rect_sum(r1, c1, r2, c2):
        return pre[r2 + 1][c2 + 1] - pre[r1][c2 + 1] - pre[r2 + 1][c1] + pre[r1][c1]

    ans = []
    for r1, c1, r2, c2 in queries:
        total = rect_sum(r1, c1, r2, c2)
        # 去掉一圈后的内部子矩阵若存在，就从整块里减掉
        if r2 - r1 >= 2 and c2 - c1 >= 2:
            total -= rect_sum(r1 + 1, c1 + 1, r2 - 1, c2 - 1)
        ans.append(total)
    return ans`,
      idea: ["边框和 = 整个子矩阵和 - 内部子矩阵和。", "内部子矩阵是上下左右各缩进一格，若缩完为空（只有一行或一列）则整块都是边框。", "两次二维前缀和容斥就能 O(1) 回答一个查询。"],
      time: "O(rows * cols + q)",
      space: "O(rows * cols)",
      methodName: "二维前缀和"
    },

    /* ================= 7. 前缀和表的单点查询 ================= */
    {
      id: "p2-prefix-table-point",
      title: "前缀和表的单点查询",
      difficulty: "中等",
      fn: "prefix_table_point",
      params: [["mat", "int[][]"], ["queries", "int[][]"]],
      ret: "long long[]",
      cases: 32,
      intro: "给定整数矩阵 `mat` 和若干查询 `queries`，每个查询 `queries[k] = [i, j]`（`1 <= i <= rows`、`1 <= j <= cols`）。请返回矩阵中**前 `i` 行与前 `j` 列**交出的左上角子矩阵的元素之和，即 `mat[0][0]` 到 `mat[i-1][j-1]` 的和。",
      constraints: ["1 <= rows, cols <= 8", "1 <= queries.length <= 8", "1 <= i <= rows", "1 <= j <= cols", "-10^9 <= mat[i][j] <= 10^9"],
      points: ["这题问的就是二维前缀和表 `pre[i][j]` 本身的值。"],
      notes: ["前 1 行 1 列只有 1；前 2 行 2 列是 1+2+3+4 = 10；前 1 行 2 列是 1+2 = 3。", "单元素矩阵的任何合法查询都返回 5。", "矩阵元素有正有负，前缀和可能相消成 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        let mat;
        if (i % 3 === 0) mat = r.matrix(rows, cols, -1000000000, 1000000000);
        else if (i % 3 === 1) mat = r.matrix(rows, cols, -1000, 1000);
        else mat = r.matrix(rows, cols, -9, 9);
        const q = r.int(1, 8);
        const queries = [];
        for (let k = 0; k < q; k++) queries.push([r.int(1, rows), r.int(1, cols)]);
        return [mat, queries];
      },
      edges: [
        [[[1, 2], [3, 4]], [[1, 1], [2, 2], [1, 2]]],
        [[[5]], [[1, 1]]],
        [[[1, -1], [-1, 1]], [[2, 2], [1, 2]]],
        [[[-2, -3]], [[1, 2]]],
        [[[1, 2, 3], [4, 5, 6]], [[2, 1], [1, 3], [2, 2]]]
      ],
      cpp: `vector<long long> prefix_table_point(vector<vector<int>>& mat, vector<vector<int>>& queries) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    int w = cols + 1;
    // 直接建二维前缀和表，查询就是查表
    vector<long long> pre((rows + 1) * w, 0);
    for (int i = 1; i <= rows; i++)
        for (int j = 1; j <= cols; j++)
            pre[i * w + j] = mat[i - 1][j - 1] + pre[(i - 1) * w + j] + pre[i * w + j - 1] - pre[(i - 1) * w + j - 1];
    vector<long long> ans;
    for (int k = 0; k < (int)queries.size(); k++) ans.push_back(pre[queries[k][0] * w + queries[k][1]]);
    return ans;
}`,
      py: `def prefix_table_point(mat, queries):
    rows = len(mat)
    cols = len(mat[0])
    # 直接建二维前缀和表
    pre = [[0] * (cols + 1) for _ in range(rows + 1)]
    for i in range(1, rows + 1):
        for j in range(1, cols + 1):
            pre[i][j] = mat[i - 1][j - 1] + pre[i - 1][j] + pre[i][j - 1] - pre[i - 1][j - 1]
    return [pre[i][j] for i, j in queries]`,
      idea: ["先把二维前缀和表整体算出来。", "查询 [i, j] 的答案就是表里的 `pre[i][j]`，直接取用。"],
      time: "O(rows * cols + q)",
      space: "O(rows * cols)",
      methodName: "建表查表"
    },

    /* ================= 8. 小矩阵的最大子矩阵和 ================= */
    {
      id: "p2-max-submatrix-sum",
      title: "小矩阵的最大子矩阵和",
      difficulty: "困难",
      fn: "max_submatrix_sum",
      params: [["mat", "int[][]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个 `rows x cols` 的整数矩阵 `mat`（行、列都不超过 8），请找出一个**非空**子矩阵，使它的元素之和最大，返回这个最大和。子矩阵由连续的若干行与连续的若干列构成。",
      constraints: ["1 <= rows, cols <= 8", "-10^9 <= mat[i][j] <= 10^9"],
      points: ["枚举上下两条行边界，把两行之间每一列的元素加起来压成一维数组，问题就变成一维的「最大连续子段和」。"],
      notes: ["最大的子矩阵是右下角单个 4（整块和也是 4，并列）。", "全负数时只能选一个元素，答案是最大的 -2。", "整行加起来是 3 - 1 + 4 = 6，是最大和。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        let mat;
        if (i % 3 === 0) mat = r.matrix(rows, cols, -9, 9);
        else if (i % 3 === 1) mat = r.matrix(rows, cols, -1000000000, 1000000000);
        else mat = r.matrix(rows, cols, -1000, 1000);
        return [mat];
      },
      edges: [
        [[[1, 2], [-3, 4]]],
        [[[-5, -2], [-3, -9]]],
        [[[3, -1, 4]]],
        [[[1, 1], [1, 1]]],
        [[[-1, -1, -1], [-1, -1, -1]]]
      ],
      cpp: `long long max_submatrix_sum(vector<vector<int>>& mat) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    long long best = mat[0][0];
    // 枚举子矩阵的上下边界
    for (int top = 0; top < rows; top++) {
        vector<long long> colsum(cols, 0);
        for (int bottom = top; bottom < rows; bottom++) {
            for (int j = 0; j < cols; j++) colsum[j] += mat[bottom][j];
            // 一维最大连续子段和：cur 必须以当前列结尾
            long long cur = colsum[0];
            if (cur > best) best = cur;
            for (int j = 1; j < cols; j++) {
                if (cur < 0) cur = colsum[j];
                else cur += colsum[j];
                if (cur > best) best = cur;
            }
        }
    }
    return best;
}`,
      py: `def max_submatrix_sum(mat):
    rows = len(mat)
    cols = len(mat[0])
    best = mat[0][0]
    # 枚举上下行边界
    for top in range(rows):
        colsum = [0] * cols
        for bottom in range(top, rows):
            for j in range(cols):
                colsum[j] += mat[bottom][j]
            # 一维最大连续子段和
            cur = colsum[0]
            if cur > best:
                best = cur
            for j in range(1, cols):
                if cur < 0:
                    cur = colsum[j]
                else:
                    cur += colsum[j]
                if cur > best:
                    best = cur
    return best`,
      idea: ["枚举上下两条行边界，把之间的列和压缩成一维数组 colsum。", "对 colsum 求最大连续子段和（Kadane）：cur 表示「以当前列为结尾的最大和」。", "所有行边界组合里取最大，就是最大子矩阵和。"],
      time: "O(rows^2 * cols)",
      space: "O(cols)",
      methodName: "降维 + Kadane"
    },

    /* ================= 9. 绝对值最大的子矩阵和 ================= */
    {
      id: "p2-max-abs-submatrix-sum",
      title: "绝对值最大的子矩阵和",
      difficulty: "困难",
      fn: "max_abs_submatrix_sum",
      params: [["mat", "int[][]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个 `rows x cols` 的整数矩阵 `mat`（行、列都不超过 8），在所有**非空**子矩阵里，找出元素之和的绝对值最大的那个，返回该绝对值。",
      constraints: ["1 <= rows, cols <= 8", "-10^9 <= mat[i][j] <= 10^9"],
      points: ["和绝对值最大，要么是最「正」的子矩阵，要么是最「负」的子矩阵；同一套降维技巧里同时维护最大子段和与最小子段和。"],
      notes: ["子矩阵 [1, 3] 的和是 7，绝对值最大。", "单元素 5 的绝对值是 5。", "整个 2 x 2 矩阵的和是 0，但单独取一列 -5 + -5 = -10，绝对值 10 更大。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        let mat;
        if (i % 3 === 0) mat = r.matrix(rows, cols, -9, 9);
        else if (i % 3 === 1) mat = r.matrix(rows, cols, -1000, 1000);
        else mat = r.matrix(rows, cols, -100, 100);
        return [mat];
      },
      edges: [
        [[[1, -2], [3, 4]]],
        [[[5]]],
        [[[-5, 5], [-5, 5]]],
        [[[1, 2, 3]]],
        [[[0, 0], [0, 0]]]
      ],
      cpp: `long long max_abs_submatrix_sum(vector<vector<int>>& mat) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    long long best = 0;
    for (int top = 0; top < rows; top++) {
        vector<long long> colsum(cols, 0);
        for (int bottom = top; bottom < rows; bottom++) {
            for (int j = 0; j < cols; j++) colsum[j] += mat[bottom][j];
            // 同时求一维的最大子段和与最小子段和
            long long curMax = colsum[0], bestMax = colsum[0];
            long long curMin = colsum[0], bestMin = colsum[0];
            for (int j = 1; j < cols; j++) {
                if (curMax < 0) curMax = colsum[j]; else curMax += colsum[j];
                if (curMax > bestMax) bestMax = curMax;
                if (curMin > 0) curMin = colsum[j]; else curMin += colsum[j];
                if (curMin < bestMin) bestMin = curMin;
            }
            if (bestMax < 0) bestMax = -bestMax;
            if (bestMin < 0) bestMin = -bestMin;
            if (bestMax > best) best = bestMax;
            if (bestMin > best) best = bestMin;
        }
    }
    return best;
}`,
      py: `def max_abs_submatrix_sum(mat):
    rows = len(mat)
    cols = len(mat[0])
    best = 0
    for top in range(rows):
        colsum = [0] * cols
        for bottom in range(top, rows):
            for j in range(cols):
                colsum[j] += mat[bottom][j]
            # 同时求一维最大子段和与最小子段和
            cur_max = best_max = colsum[0]
            cur_min = best_min = colsum[0]
            for j in range(1, cols):
                cur_max = colsum[j] if cur_max < 0 else cur_max + colsum[j]
                if cur_max > best_max:
                    best_max = cur_max
                cur_min = colsum[j] if cur_min > 0 else cur_min + colsum[j]
                if cur_min < best_min:
                    best_min = cur_min
            best = max(best, abs(best_max), abs(best_min))
    return best`,
      idea: ["枚举上下行边界，把列和压成一维数组。", "一维数组的最大子段和给出最「正」的子矩阵，最小子段和给出最「负」的子矩阵。", "两者取绝对值后与答案比较即可。"],
      time: "O(rows^2 * cols)",
      space: "O(cols)",
      methodName: "降维 + 最大/最小子段和"
    },

    /* ================= 10. 全 1 子矩阵的最大面积 ================= */
    {
      id: "p2-max-ones-rect-area",
      title: "全 1 子矩阵的最大面积",
      difficulty: "困难",
      fn: "max_ones_rectangle_area",
      params: [["mat", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含 `0` 和 `1` 的矩阵 `mat`（行、列都不超过 8），请找出一个全部由 `1` 组成的子矩阵，返回它最大的**面积**（格子数）。如果矩阵里没有 1，返回 `0`。",
      constraints: ["1 <= rows, cols <= 8", "mat[i][j] 只会是 0 或 1"],
      points: ["先用二维前缀和让「某个子矩阵是否全 1」变成 O(1) 判断：区域里 1 的个数等于格子数即可。"],
      notes: ["2 x 2 的全 1 块面积是 4，是最大的。", "全是 0 的矩阵没有全 1 子矩阵，返回 0。", "单元素 1 的面积是 1。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        let mat;
        if (i % 3 === 0) mat = r.matrix(rows, cols, 0, 1);
        else if (i % 3 === 1) {
          mat = [];
          for (let a = 0; a < rows; a++) {
            const row = [];
            for (let b = 0; b < cols; b++) row.push(r.next() < 0.7 ? 1 : 0);
            mat.push(row);
          }
        } else {
          mat = [];
          for (let a = 0; a < rows; a++) {
            const row = [];
            for (let b = 0; b < cols; b++) row.push(r.next() < 0.3 ? 1 : 0);
            mat.push(row);
          }
        }
        return [mat];
      },
      edges: [
        [[[1, 1, 0], [1, 1, 0], [0, 0, 1]]],
        [[[0, 0], [0, 0]]],
        [[[1]]],
        [[[1, 0, 1], [1, 0, 1]]],
        [[[1, 1, 1], [1, 1, 1]]]
      ],
      cpp: `int max_ones_rectangle_area(vector<vector<int>>& mat) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    int w = cols + 1;
    // 二维前缀和：快速判断一块区域是不是全 1
    vector<int> pre((rows + 1) * w, 0);
    for (int i = 1; i <= rows; i++)
        for (int j = 1; j <= cols; j++)
            pre[i * w + j] = mat[i - 1][j - 1] + pre[(i - 1) * w + j] + pre[i * w + j - 1] - pre[(i - 1) * w + j - 1];
    int best = 0;
    for (int r1 = 0; r1 < rows; r1++) {
        for (int r2 = r1; r2 < rows; r2++) {
            for (int c1 = 0; c1 < cols; c1++) {
                for (int c2 = c1; c2 < cols; c2++) {
                    int ones = pre[(r2 + 1) * w + c2 + 1] - pre[r1 * w + c2 + 1] - pre[(r2 + 1) * w + c1] + pre[r1 * w + c1];
                    int area = (r2 - r1 + 1) * (c2 - c1 + 1);
                    if (ones == area && area > best) best = area;
                }
            }
        }
    }
    return best;
}`,
      py: `def max_ones_rectangle_area(mat):
    rows = len(mat)
    cols = len(mat[0])
    # 二维前缀和：快速判断一块区域是不是全 1
    pre = [[0] * (cols + 1) for _ in range(rows + 1)]
    for i in range(1, rows + 1):
        for j in range(1, cols + 1):
            pre[i][j] = mat[i - 1][j - 1] + pre[i - 1][j] + pre[i][j - 1] - pre[i - 1][j - 1]
    best = 0
    for r1 in range(rows):
        for r2 in range(r1, rows):
            for c1 in range(cols):
                for c2 in range(c1, cols):
                    ones = pre[r2 + 1][c2 + 1] - pre[r1][c2 + 1] - pre[r2 + 1][c1] + pre[r1][c1]
                    area = (r2 - r1 + 1) * (c2 - c1 + 1)
                    if ones == area and area > best:
                        best = area
    return best`,
      idea: ["枚举所有子矩阵（最多 8 x 8，子矩阵个数约 1300 个）。", "用二维前缀和 O(1) 算出区域里 1 的个数，等于区域面积就说明全 1。", "在所有全 1 子矩阵里取最大面积。"],
      time: "O(rows^2 * cols^2)",
      space: "O(rows * cols)",
      methodName: "前缀和 + 枚举"
    },

    /* ================= 11. 全 1 子矩阵的个数 ================= */
    {
      id: "p2-count-ones-rect",
      title: "全 1 子矩阵的个数",
      difficulty: "中等",
      fn: "count_all_ones_submatrices",
      params: [["mat", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含 `0` 和 `1` 的矩阵 `mat`（行、列都不超过 8），统计一共有多少个**非空子矩阵**全部由 `1` 组成，返回这个数量。",
      constraints: ["1 <= rows, cols <= 8", "mat[i][j] 只会是 0 或 1"],
      points: ["同样用二维前缀和判断「是否全 1」，子矩阵总数最多约 1300 个，逐个检查即可。"],
      notes: ["2 x 2 全 1 矩阵有 4 个单格 + 2 个横条 + 2 个竖条 + 1 个整块 = 9 个。", "只有一个 0，没有任何全 1 子矩阵，返回 0。", "一行 1、1、1 里有 3 个单格 + 2 个长度 2 + 1 个长度 3 = 6 个。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        let mat;
        if (i % 3 === 0) mat = r.matrix(rows, cols, 0, 1);
        else if (i % 3 === 1) {
          mat = [];
          for (let a = 0; a < rows; a++) {
            const row = [];
            for (let b = 0; b < cols; b++) row.push(r.next() < 0.65 ? 1 : 0);
            mat.push(row);
          }
        } else {
          mat = [];
          for (let a = 0; a < rows; a++) {
            const row = [];
            for (let b = 0; b < cols; b++) row.push(r.next() < 0.4 ? 1 : 0);
            mat.push(row);
          }
        }
        return [mat];
      },
      edges: [
        [[[1, 1], [1, 1]]],
        [[[0]]],
        [[[1, 0], [0, 1]]],
        [[[1, 1, 1]]],
        [[[1, 0, 1], [1, 0, 1]]]
      ],
      cpp: `int count_all_ones_submatrices(vector<vector<int>>& mat) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    int w = cols + 1;
    vector<int> pre((rows + 1) * w, 0);
    for (int i = 1; i <= rows; i++)
        for (int j = 1; j <= cols; j++)
            pre[i * w + j] = mat[i - 1][j - 1] + pre[(i - 1) * w + j] + pre[i * w + j - 1] - pre[(i - 1) * w + j - 1];
    int ans = 0;
    for (int r1 = 0; r1 < rows; r1++) {
        for (int r2 = r1; r2 < rows; r2++) {
            for (int c1 = 0; c1 < cols; c1++) {
                for (int c2 = c1; c2 < cols; c2++) {
                    int ones = pre[(r2 + 1) * w + c2 + 1] - pre[r1 * w + c2 + 1] - pre[(r2 + 1) * w + c1] + pre[r1 * w + c1];
                    int area = (r2 - r1 + 1) * (c2 - c1 + 1);
                    if (ones == area) ans++;
                }
            }
        }
    }
    return ans;
}`,
      py: `def count_all_ones_submatrices(mat):
    rows = len(mat)
    cols = len(mat[0])
    pre = [[0] * (cols + 1) for _ in range(rows + 1)]
    for i in range(1, rows + 1):
        for j in range(1, cols + 1):
            pre[i][j] = mat[i - 1][j - 1] + pre[i - 1][j] + pre[i][j - 1] - pre[i - 1][j - 1]
    ans = 0
    for r1 in range(rows):
        for r2 in range(r1, rows):
            for c1 in range(cols):
                for c2 in range(c1, cols):
                    ones = pre[r2 + 1][c2 + 1] - pre[r1][c2 + 1] - pre[r2 + 1][c1] + pre[r1][c1]
                    area = (r2 - r1 + 1) * (c2 - c1 + 1)
                    if ones == area:
                        ans += 1
    return ans`,
      idea: ["枚举子矩阵的上下左右边界。", "用二维前缀和判断这个区域里的 1 的个数是否等于区域面积。", "相等就说明全 1，计数加一。"],
      time: "O(rows^2 * cols^2)",
      space: "O(rows * cols)",
      methodName: "前缀和 + 枚举"
    },

    /* ================= 12. 最大子矩阵和的位置 ================= */
    {
      id: "p2-max-submatrix-rect",
      title: "最大子矩阵和的位置",
      difficulty: "困难",
      fn: "max_submatrix_sum_rect",
      params: [["mat", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个 `rows x cols` 的整数矩阵 `mat`（行、列都不超过 8），请返回**元素和最大的非空子矩阵**的位置 `[r1, c1, r2, c2]`（左上角与右下角，含边界）。若存在多个和相同的最大子矩阵，依次比较 `r1`、`c1`、`r2`、`c2`，取字典序最小的那个。",
      constraints: ["1 <= rows, cols <= 8", "-9 <= mat[i][j] <= 9"],
      points: ["枚举所有子矩阵并用二维前缀和 O(1) 求和；记录最大值时按题目规定的顺序处理并列。"],
      notes: ["整个 2 x 2 矩阵和最大，是 10，所以返回它的两个角 [0,0,1,1]。", "全负数时最大和是 -2，对应的就是那个格子 [0,1,0,1]。", "只有一个元素，返回 [0,0,0,0]。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        let mat;
        if (i % 3 === 0) mat = r.matrix(rows, cols, -9, 9);
        else if (i % 3 === 1) mat = r.matrix(rows, cols, -3, 3);
        else mat = r.matrix(rows, cols, 0, 4);
        return [mat];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[-5, -2], [-3, -9]]],
        [[[7]]],
        [[[1, -1], [1, -1]]],
        [[[0, 0], [0, 0]]]
      ],
      cpp: `vector<int> max_submatrix_sum_rect(vector<vector<int>>& mat) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    int w = cols + 1;
    vector<long long> pre((rows + 1) * w, 0);
    for (int i = 1; i <= rows; i++)
        for (int j = 1; j <= cols; j++)
            pre[i * w + j] = mat[i - 1][j - 1] + pre[(i - 1) * w + j] + pre[i * w + j - 1] - pre[(i - 1) * w + j - 1];
    long long best = 0;
    bool has = false;
    vector<int> ans(4, 0);
    // 按 r1、c1、r2、c2 的字典序枚举，严格更大才更新，天然满足并列规则
    for (int r1 = 0; r1 < rows; r1++) {
        for (int c1 = 0; c1 < cols; c1++) {
            for (int r2 = r1; r2 < rows; r2++) {
                for (int c2 = c1; c2 < cols; c2++) {
                    long long s = pre[(r2 + 1) * w + c2 + 1] - pre[r1 * w + c2 + 1] - pre[(r2 + 1) * w + c1] + pre[r1 * w + c1];
                    if (!has || s > best) {
                        has = true;
                        best = s;
                        ans[0] = r1; ans[1] = c1; ans[2] = r2; ans[3] = c2;
                    }
                }
            }
        }
    }
    return ans;
}`,
      py: `def max_submatrix_sum_rect(mat):
    rows = len(mat)
    cols = len(mat[0])
    pre = [[0] * (cols + 1) for _ in range(rows + 1)]
    for i in range(1, rows + 1):
        for j in range(1, cols + 1):
            pre[i][j] = mat[i - 1][j - 1] + pre[i - 1][j] + pre[i][j - 1] - pre[i - 1][j - 1]
    best = None
    ans = [0, 0, 0, 0]
    # 按 r1、c1、r2、c2 的字典序枚举，严格更大才更新
    for r1 in range(rows):
        for c1 in range(cols):
            for r2 in range(r1, rows):
                for c2 in range(c1, cols):
                    s = pre[r2 + 1][c2 + 1] - pre[r1][c2 + 1] - pre[r2 + 1][c1] + pre[r1][c1]
                    if best is None or s > best:
                        best = s
                        ans = [r1, c1, r2, c2]
    return ans`,
      idea: ["枚举子矩阵的四个边界，用二维前缀和 O(1) 求和。", "按 r1、c1、r2、c2 从小到大的顺序枚举，只在严格更大时更新，并列时自然保留字典序最小的位置。", "复杂度 O(rows^2 * cols^2)，8 x 8 也只要约 1300 次。"] ,
      time: "O(rows^2 * cols^2)",
      space: "O(rows * cols)",
      methodName: "前缀和 + 枚举"
    },

    /* ================= 13. 矩形区域整体加 ================= */
    {
      id: "p2-rect-add-result",
      title: "矩形区域整体加",
      difficulty: "中等",
      fn: "apply_rectangle_add",
      params: [["n", "int"], ["m", "int"], ["ops", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "一开始有一个 `n x m`、元素全为 `0` 的矩阵。按顺序执行 `ops` 中的操作，每个操作 `[r1, c1, r2, c2, v]` 表示把左上角 `(r1,c1)`、右下角 `(r2,c2)` 的矩形（含边界）内每个元素都加上 `v`。请返回全部操作完成后的矩阵。",
      constraints: ["1 <= n, m <= 8", "1 <= ops.length <= 10", "0 <= r1 <= r2 < n", "0 <= c1 <= c2 < m", "-100 <= v <= 100"],
      points: ["每次操作都循环矩形是 O(n*m*ops)；用二维差分，每次只改 4 个点，最后求一次二维前缀和。"],
      notes: ["2 x 3 的矩阵，只有左上 2 x 2 区域加 5，所以左上四个格子是 5。", "1 x 1 的矩阵加 -7，结果就是 [[-7]]。", "整个 2 x 2 矩阵先加 1，再给右下角单独加 2，得到 [[1,1],[1,3]]。"],
      gen: function (r, i) {
        const n = r.int(1, 8), m = r.int(1, 8);
        const cnt = r.int(1, 10);
        const ops = [];
        for (let k = 0; k < cnt; k++) {
          const r1 = r.int(0, n - 1), r2 = r.int(r1, n - 1);
          const c1 = r.int(0, m - 1), c2 = r.int(c1, m - 1);
          ops.push([r1, c1, r2, c2, r.int(-100, 100)]);
        }
        return [n, m, ops];
      },
      edges: [
        [2, 3, [[0, 0, 1, 1, 5]]],
        [1, 1, [[0, 0, 0, 0, -7]]],
        [2, 2, [[0, 0, 1, 1, 1], [1, 1, 1, 1, 2]]],
        [1, 3, [[0, 0, 0, 2, 10], [0, 1, 0, 1, -4]]],
        [3, 2, [[0, 0, 2, 1, 3], [1, 0, 1, 1, -8]]]
      ],
      cpp: `vector<vector<int>> apply_rectangle_add(int n, int m, vector<vector<int>>& ops) {
    int w = m + 1;
    // 二维差分：矩形加 v 等价于四个角上的单点修改
    vector<int> diff((n + 1) * w, 0);
    for (int k = 0; k < (int)ops.size(); k++) {
        int r1 = ops[k][0], c1 = ops[k][1], r2 = ops[k][2], c2 = ops[k][3], v = ops[k][4];
        diff[r1 * w + c1] += v;
        diff[r1 * w + c2 + 1] -= v;
        diff[(r2 + 1) * w + c1] -= v;
        diff[(r2 + 1) * w + c2 + 1] += v;
    }
    // 对差分求二维前缀和就是最终矩阵
    vector<vector<int>> ans;
    for (int i = 0; i < n; i++) {
        vector<int> row;
        for (int j = 0; j < m; j++) {
            int up = (i > 0) ? diff[(i - 1) * w + j] : 0;
            int left = (j > 0) ? diff[i * w + j - 1] : 0;
            int diag = (i > 0 && j > 0) ? diff[(i - 1) * w + j - 1] : 0;
            diff[i * w + j] = diff[i * w + j] + up + left - diag;
            row.push_back(diff[i * w + j]);
        }
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def apply_rectangle_add(n, m, ops):
    # 二维差分：矩形加 v 等价于四个角上的单点修改
    diff = [[0] * (m + 1) for _ in range(n + 1)]
    for r1, c1, r2, c2, v in ops:
        diff[r1][c1] += v
        diff[r1][c2 + 1] -= v
        diff[r2 + 1][c1] -= v
        diff[r2 + 1][c2 + 1] += v
    # 对差分求二维前缀和就是最终矩阵
    ans = []
    for i in range(n):
        row = []
        for j in range(m):
            if i > 0:
                diff[i][j] += diff[i - 1][j]
            if j > 0:
                diff[i][j] += diff[i][j - 1]
            if i > 0 and j > 0:
                diff[i][j] -= diff[i - 1][j - 1]
            row.append(diff[i][j])
        ans.append(row)
    return ans`,
      idea: ["给矩形整体加 v 时，在二维差分数组的四个角做 `+v, -v, -v, +v` 的单点修改。", "所有操作做完后，对差分数组求二维前缀和，就得到每个格子的最终值。"],
      time: "O(n * m + ops)",
      space: "O(n * m)",
      methodName: "二维差分"
    },

    /* ================= 14. 矩形加后的最大值 ================= */
    {
      id: "p2-rect-add-max",
      title: "矩形加后的最大值",
      difficulty: "中等",
      fn: "max_after_rectangle_add",
      params: [["n", "int"], ["m", "int"], ["ops", "int[][]"]],
      ret: "long long",
      cases: 32,
      intro: "一开始有一个 `n x m`、元素全为 `0` 的矩阵。按顺序执行 `ops` 中的操作，每个操作 `[r1, c1, r2, c2, v]` 表示把对应矩形（含边界）内的元素都加上 `v`。请返回全部操作完成后矩阵里的**最大值**。",
      constraints: ["1 <= n, m <= 8", "1 <= ops.length <= 10", "0 <= r1 <= r2 < n", "0 <= c1 <= c2 < m", "-100 <= v <= 100"],
      points: ["用二维差分把操作记成 4 个单点修改，最后边求二维前缀和边更新最大值。"],
      notes: ["左上 2 x 2 被加了 5，最大值就是 5。", "只有一个格子且加 -7，最大值是 -7。", "右下角是 1 + 2 = 3，比其他位置的 1 都大。"],
      gen: function (r, i) {
        const n = r.int(1, 8), m = r.int(1, 8);
        const cnt = r.int(1, 10);
        const ops = [];
        for (let k = 0; k < cnt; k++) {
          const r1 = r.int(0, n - 1), r2 = r.int(r1, n - 1);
          const c1 = r.int(0, m - 1), c2 = r.int(c1, m - 1);
          ops.push([r1, c1, r2, c2, r.int(-100, 100)]);
        }
        return [n, m, ops];
      },
      edges: [
        [2, 3, [[0, 0, 1, 1, 5]]],
        [1, 1, [[0, 0, 0, 0, -7]]],
        [2, 2, [[0, 0, 1, 1, 1], [1, 1, 1, 1, 2]]],
        [1, 3, [[0, 0, 0, 2, 10], [0, 1, 0, 1, -4]]],
        [3, 2, [[0, 0, 2, 1, 3], [1, 0, 1, 1, -8]]]
      ],
      cpp: `long long max_after_rectangle_add(int n, int m, vector<vector<int>>& ops) {
    int w = m + 1;
    vector<int> diff((n + 1) * w, 0);
    for (int k = 0; k < (int)ops.size(); k++) {
        int r1 = ops[k][0], c1 = ops[k][1], r2 = ops[k][2], c2 = ops[k][3], v = ops[k][4];
        diff[r1 * w + c1] += v;
        diff[r1 * w + c2 + 1] -= v;
        diff[(r2 + 1) * w + c1] -= v;
        diff[(r2 + 1) * w + c2 + 1] += v;
    }
    long long best = 0;
    bool has = false;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {
            int up = (i > 0) ? diff[(i - 1) * w + j] : 0;
            int left = (j > 0) ? diff[i * w + j - 1] : 0;
            int diag = (i > 0 && j > 0) ? diff[(i - 1) * w + j - 1] : 0;
            diff[i * w + j] = diff[i * w + j] + up + left - diag;
            if (!has || diff[i * w + j] > best) {
                has = true;
                best = diff[i * w + j];
            }
        }
    }
    return best;
}`,
      py: `def max_after_rectangle_add(n, m, ops):
    diff = [[0] * (m + 1) for _ in range(n + 1)]
    for r1, c1, r2, c2, v in ops:
        diff[r1][c1] += v
        diff[r1][c2 + 1] -= v
        diff[r2 + 1][c1] -= v
        diff[r2 + 1][c2 + 1] += v
    best = None
    for i in range(n):
        for j in range(m):
            if i > 0:
                diff[i][j] += diff[i - 1][j]
            if j > 0:
                diff[i][j] += diff[i][j - 1]
            if i > 0 and j > 0:
                diff[i][j] -= diff[i - 1][j - 1]
            if best is None or diff[i][j] > best:
                best = diff[i][j]
    return best`,
      idea: ["把所有矩形加操作转成二维差分上的单点修改。", "求二维前缀和时每个位置的值就是最终矩阵元素，边算边更新最大值。"],
      time: "O(n * m + ops)",
      space: "O(n * m)",
      methodName: "二维差分"
    },

    /* ================= 15. 矩形加后的元素总和 ================= */
    {
      id: "p2-rect-add-total",
      title: "矩形加后的元素总和",
      difficulty: "中等",
      fn: "total_after_rectangle_add",
      params: [["n", "int"], ["m", "int"], ["ops", "int[][]"]],
      ret: "long long",
      cases: 32,
      intro: "一开始有一个 `n x m`、元素全为 `0` 的矩阵。按顺序执行 `ops` 中的操作，每个操作 `[r1, c1, r2, c2, v]` 表示把对应矩形（含边界）内的元素都加上 `v`。请返回全部操作完成后矩阵中所有元素的**总和**。",
      constraints: ["1 <= n, m <= 8", "1 <= ops.length <= 10", "0 <= r1 <= r2 < n", "0 <= c1 <= c2 < m", "-100 <= v <= 100"],
      points: ["也可以直接用「每个操作贡献 v x 矩形面积」来算，但标准做法是二维差分后求一次前缀和再汇总。"],
      notes: ["左上 2 x 2 区域共 4 个格子各加 5，总和是 20。", "单个格子加 -7，总和就是 -7。", "整块加 1 得到总和 4，再给右下角加 2，总和是 6。"],
      gen: function (r, i) {
        const n = r.int(1, 8), m = r.int(1, 8);
        const cnt = r.int(1, 10);
        const ops = [];
        for (let k = 0; k < cnt; k++) {
          const r1 = r.int(0, n - 1), r2 = r.int(r1, n - 1);
          const c1 = r.int(0, m - 1), c2 = r.int(c1, m - 1);
          ops.push([r1, c1, r2, c2, r.int(-100, 100)]);
        }
        return [n, m, ops];
      },
      edges: [
        [2, 3, [[0, 0, 1, 1, 5]]],
        [1, 1, [[0, 0, 0, 0, -7]]],
        [2, 2, [[0, 0, 1, 1, 1], [1, 1, 1, 1, 2]]],
        [1, 3, [[0, 0, 0, 2, 10], [0, 1, 0, 1, -4]]],
        [3, 2, [[0, 0, 2, 1, 3], [1, 0, 1, 1, -8]]]
      ],
      cpp: `long long total_after_rectangle_add(int n, int m, vector<vector<int>>& ops) {
    int w = m + 1;
    vector<int> diff((n + 1) * w, 0);
    for (int k = 0; k < (int)ops.size(); k++) {
        int r1 = ops[k][0], c1 = ops[k][1], r2 = ops[k][2], c2 = ops[k][3], v = ops[k][4];
        diff[r1 * w + c1] += v;
        diff[r1 * w + c2 + 1] -= v;
        diff[(r2 + 1) * w + c1] -= v;
        diff[(r2 + 1) * w + c2 + 1] += v;
    }
    long long total = 0;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {
            int up = (i > 0) ? diff[(i - 1) * w + j] : 0;
            int left = (j > 0) ? diff[i * w + j - 1] : 0;
            int diag = (i > 0 && j > 0) ? diff[(i - 1) * w + j - 1] : 0;
            diff[i * w + j] = diff[i * w + j] + up + left - diag;
            total += diff[i * w + j];
        }
    }
    return total;
}`,
      py: `def total_after_rectangle_add(n, m, ops):
    diff = [[0] * (m + 1) for _ in range(n + 1)]
    for r1, c1, r2, c2, v in ops:
        diff[r1][c1] += v
        diff[r1][c2 + 1] -= v
        diff[r2 + 1][c1] -= v
        diff[r2 + 1][c2 + 1] += v
    total = 0
    for i in range(n):
        for j in range(m):
            if i > 0:
                diff[i][j] += diff[i - 1][j]
            if j > 0:
                diff[i][j] += diff[i][j - 1]
            if i > 0 and j > 0:
                diff[i][j] -= diff[i - 1][j - 1]
            total += diff[i][j]
    return total`,
      idea: ["把矩形加操作转成二维差分上的 4 个单点修改。", "求出二维前缀和得到最终每个格子的值，同时累加总和。"],
      time: "O(n * m + ops)",
      space: "O(n * m)",
      methodName: "二维差分"
    },

    /* ================= 16. 矩形覆盖后清零 ================= */
    {
      id: "p2-zero-covered-cells",
      title: "矩形覆盖后清零",
      difficulty: "中等",
      fn: "zero_covered_cells",
      params: [["grid", "int[][]"], ["ops", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个整数矩阵 `grid` 和若干矩形 `ops`，每个矩形 `[r1, c1, r2, c2]`（含边界）。请把所有**至少被一个矩形覆盖**的格子置为 `0`，返回处理后的矩阵；没被覆盖的格子保持原值。",
      constraints: ["1 <= rows, cols <= 8", "1 <= ops.length <= 10", "0 <= r1 <= r2 < rows", "0 <= c1 <= c2 < cols", "-1000 <= grid[i][j] <= 1000"],
      points: ["只需知道每个格子被覆盖了几次：矩形覆盖计数正是二维差分的拿手场景，计数 > 0 就清零。"],
      notes: ["矩形 [0,0,0,0] 只覆盖左上角，它变成 0，其他格子不变。", "两个矩形覆盖同一个格子，覆盖次数是 2，照样清零。", "只覆盖第 2 列，该列全变 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        const grid = r.matrix(rows, cols, -1000, 1000);
        const cnt = r.int(1, 10);
        const ops = [];
        for (let k = 0; k < cnt; k++) {
          const r1 = r.int(0, rows - 1), r2 = r.int(r1, rows - 1);
          const c1 = r.int(0, cols - 1), c2 = r.int(c1, cols - 1);
          ops.push([r1, c1, r2, c2]);
        }
        return [grid, ops];
      },
      edges: [
        [[[1, 2], [3, 4]], [[0, 0, 0, 0]]],
        [[[5]], [[0, 0, 0, 0], [0, 0, 0, 0]]],
        [[[1, 2, 3], [4, 5, 6]], [[0, 1, 1, 1]]],
        [[[1, -2], [3, 4]], [[0, 0, 1, 0]]],
        [[[-1, -2, -3]], [[0, 1, 0, 2]]]
      ],
      cpp: `vector<vector<int>> zero_covered_cells(vector<vector<int>>& grid, vector<vector<int>>& ops) {
    int rows = (int)grid.size();
    int cols = (int)grid[0].size();
    int w = cols + 1;
    // 二维差分统计每个格子被覆盖的次数
    vector<int> diff((rows + 1) * w, 0);
    for (int k = 0; k < (int)ops.size(); k++) {
        int r1 = ops[k][0], c1 = ops[k][1], r2 = ops[k][2], c2 = ops[k][3];
        diff[r1 * w + c1] += 1;
        diff[r1 * w + c2 + 1] -= 1;
        diff[(r2 + 1) * w + c1] -= 1;
        diff[(r2 + 1) * w + c2 + 1] += 1;
    }
    vector<vector<int>> ans;
    for (int i = 0; i < rows; i++) {
        vector<int> row;
        for (int j = 0; j < cols; j++) {
            int up = (i > 0) ? diff[(i - 1) * w + j] : 0;
            int left = (j > 0) ? diff[i * w + j - 1] : 0;
            int diag = (i > 0 && j > 0) ? diff[(i - 1) * w + j - 1] : 0;
            diff[i * w + j] = diff[i * w + j] + up + left - diag;
            if (diff[i * w + j] > 0) row.push_back(0);
            else row.push_back(grid[i][j]);
        }
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def zero_covered_cells(grid, ops):
    rows = len(grid)
    cols = len(grid[0])
    # 二维差分统计覆盖次数
    diff = [[0] * (cols + 1) for _ in range(rows + 1)]
    for r1, c1, r2, c2 in ops:
        diff[r1][c1] += 1
        diff[r1][c2 + 1] -= 1
        diff[r2 + 1][c1] -= 1
        diff[r2 + 1][c2 + 1] += 1
    ans = []
    for i in range(rows):
        row = []
        for j in range(cols):
            if i > 0:
                diff[i][j] += diff[i - 1][j]
            if j > 0:
                diff[i][j] += diff[i][j - 1]
            if i > 0 and j > 0:
                diff[i][j] -= diff[i - 1][j - 1]
            row.append(0 if diff[i][j] > 0 else grid[i][j])
        ans.append(row)
    return ans`,
      idea: ["用二维差分给每个矩形做「覆盖 +1」，再求二维前缀和得到每个格子的覆盖次数。", "覆盖次数大于 0 的格子置为 0，其余保持原值。"],
      time: "O(rows * cols + ops)",
      space: "O(rows * cols)",
      methodName: "二维差分"
    },

    /* ================= 17. 矩形覆盖次数矩阵 ================= */
    {
      id: "p2-rect-cover-counts",
      title: "矩形覆盖次数矩阵",
      difficulty: "中等",
      fn: "rectangle_cover_counts",
      params: [["n", "int"], ["m", "int"], ["ops", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "有一个 `n x m` 的矩阵，初始全为 `0`。给定若干矩形 `ops`，每个 `[r1, c1, r2, c2]`（含边界）表示它覆盖的区域。请返回一个同样大小的矩阵，第 `(i, j)` 个元素是**覆盖了格子 `(i, j)` 的矩形个数**。",
      constraints: ["1 <= n, m <= 8", "1 <= ops.length <= 10", "0 <= r1 <= r2 < n", "0 <= c1 <= c2 < m"],
      points: ["经典二维差分：矩形起点 +1、右边和下边各 -1、右下角再 +1，最后二维前缀和就是覆盖次数。"],
      notes: ["单个矩形覆盖整个 2 x 2 矩阵，每个格子都被覆盖 1 次。", "两个矩形叠加处覆盖 2 次。", "两个完全相同的小矩形都盖住同一个格子，次数为 2。"],
      gen: function (r, i) {
        const n = r.int(1, 8), m = r.int(1, 8);
        const cnt = r.int(1, 10);
        const ops = [];
        for (let k = 0; k < cnt; k++) {
          const r1 = r.int(0, n - 1), r2 = r.int(r1, n - 1);
          const c1 = r.int(0, m - 1), c2 = r.int(c1, m - 1);
          ops.push([r1, c1, r2, c2]);
        }
        return [n, m, ops];
      },
      edges: [
        [2, 2, [[0, 0, 1, 1]]],
        [2, 3, [[0, 0, 1, 0], [0, 0, 0, 2]]],
        [1, 1, [[0, 0, 0, 0], [0, 0, 0, 0]]],
        [3, 1, [[0, 0, 0, 0], [1, 0, 2, 0]]],
        [2, 2, [[1, 1, 1, 1], [0, 0, 1, 0]]]
      ],
      cpp: `vector<vector<int>> rectangle_cover_counts(int n, int m, vector<vector<int>>& ops) {
    int w = m + 1;
    // 二维差分：矩形覆盖 +1 的四个角
    vector<int> diff((n + 1) * w, 0);
    for (int k = 0; k < (int)ops.size(); k++) {
        int r1 = ops[k][0], c1 = ops[k][1], r2 = ops[k][2], c2 = ops[k][3];
        diff[r1 * w + c1] += 1;
        diff[r1 * w + c2 + 1] -= 1;
        diff[(r2 + 1) * w + c1] -= 1;
        diff[(r2 + 1) * w + c2 + 1] += 1;
    }
    vector<vector<int>> ans;
    for (int i = 0; i < n; i++) {
        vector<int> row;
        for (int j = 0; j < m; j++) {
            int up = (i > 0) ? diff[(i - 1) * w + j] : 0;
            int left = (j > 0) ? diff[i * w + j - 1] : 0;
            int diag = (i > 0 && j > 0) ? diff[(i - 1) * w + j - 1] : 0;
            diff[i * w + j] = diff[i * w + j] + up + left - diag;
            row.push_back(diff[i * w + j]);
        }
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def rectangle_cover_counts(n, m, ops):
    # 二维差分
    diff = [[0] * (m + 1) for _ in range(n + 1)]
    for r1, c1, r2, c2 in ops:
        diff[r1][c1] += 1
        diff[r1][c2 + 1] -= 1
        diff[r2 + 1][c1] -= 1
        diff[r2 + 1][c2 + 1] += 1
    ans = []
    for i in range(n):
        row = []
        for j in range(m):
            if i > 0:
                diff[i][j] += diff[i - 1][j]
            if j > 0:
                diff[i][j] += diff[i][j - 1]
            if i > 0 and j > 0:
                diff[i][j] -= diff[i - 1][j - 1]
            row.append(diff[i][j])
        ans.append(row)
    return ans`,
      idea: ["每个矩形在差分数组的左上角 +1、右上和左下各 -1、右下角再 +1。", "所有矩形处理完后求二维前缀和，每个位置的值就是覆盖它的矩形个数。"],
      time: "O(n * m + ops)",
      space: "O(n * m)",
      methodName: "二维差分"
    },

    /* ================= 18. 构造二维差分矩阵 ================= */
    {
      id: "p2-build-2d-difference",
      title: "构造二维差分矩阵",
      difficulty: "中等",
      fn: "build_2d_difference",
      params: [["mat", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个 `rows x cols` 的整数矩阵 `mat`，返回它的**二维差分矩阵** `diff`：`diff[i][j] = mat[i][j] - mat[i-1][j] - mat[i][j-1] + mat[i-1][j-1]`，越界的位置（下标小于 0）按 `0` 处理。",
      constraints: ["1 <= rows, cols <= 8", "-100 <= mat[i][j] <= 100"],
      points: ["二维差分是二维前缀和的逆运算：把差分矩阵做一遍二维前缀和就还原回原矩阵。"],
      notes: ["[[1,2],[3,4]] 的差分是 [[1,1],[2,0]]：1、2-1=1、3-1=2、4-2-3+1=0。", "只有一个元素时，差分就是它自己。", "一行 [1,2,3] 的差分是 [1,1,1]。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        const mat = r.matrix(rows, cols, -100, 100);
        return [mat];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[5]]],
        [[[0, 0], [0, 0]]],
        [[[1, 2, 3]]],
        [[[2, 2], [2, 2]]]
      ],
      cpp: `vector<vector<int>> build_2d_difference(vector<vector<int>>& mat) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    vector<vector<int>> diff;
    for (int i = 0; i < rows; i++) {
        vector<int> row;
        for (int j = 0; j < cols; j++) {
            // 差分 = 自己 - 上方 - 左方 + 左上，越界项按 0 处理
            int v = mat[i][j];
            if (i > 0) v -= mat[i - 1][j];
            if (j > 0) v -= mat[i][j - 1];
            if (i > 0 && j > 0) v += mat[i - 1][j - 1];
            row.push_back(v);
        }
        diff.push_back(row);
    }
    return diff;
}`,
      py: `def build_2d_difference(mat):
    rows = len(mat)
    cols = len(mat[0])
    diff = []
    for i in range(rows):
        row = []
        for j in range(cols):
            # 差分 = 自己 - 上方 - 左方 + 左上，越界项按 0 处理
            v = mat[i][j]
            if i > 0:
                v -= mat[i - 1][j]
            if j > 0:
                v -= mat[i][j - 1]
            if i > 0 and j > 0:
                v += mat[i - 1][j - 1]
            row.append(v)
        diff.append(row)
    return diff`,
      idea: ["按定义逐格计算差分的四个项。", "边界不存在的邻居直接忽略，等价于按 0 处理。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "按定义作差"
    },

    /* ================= 19. 由二维差分还原矩阵 ================= */
    {
      id: "p2-restore-2d-difference",
      title: "由二维差分还原矩阵",
      difficulty: "中等",
      fn: "restore_from_2d_difference",
      params: [["diff", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个 `rows x cols` 的二维差分矩阵 `diff`（它由某个原矩阵按 `diff[i][j] = mat[i][j] - mat[i-1][j] - mat[i][j-1] + mat[i-1][j-1]` 得到），请还原出原矩阵 `mat` 并返回。",
      constraints: ["1 <= rows, cols <= 8", "-100 <= diff[i][j] <= 100"],
      points: ["二维差分的前缀和就是原矩阵：`mat[i][j] = diff[0..i][0..j]` 的二维前缀和。"],
      notes: ["差分 [[1,1],[2,0]] 还原出 [[1,2],[3,4]]。", "单个元素的差分就是原矩阵本身。", "一行差分 [1,1,1] 的前缀和是 [1,2,3]。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        const diff = r.matrix(rows, cols, -100, 100);
        return [diff];
      },
      edges: [
        [[[1, 1], [2, 0]]],
        [[[5]]],
        [[[1, 1, 1]]],
        [[[2, 0], [0, 0]]],
        [[[-3, 1], [2, -1]]]
      ],
      cpp: `vector<vector<int>> restore_from_2d_difference(vector<vector<int>>& diff) {
    int rows = (int)diff.size();
    int cols = (int)diff[0].size();
    // 直接在差分矩阵上原地做二维前缀和
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (i > 0) diff[i][j] += diff[i - 1][j];
            if (j > 0) diff[i][j] += diff[i][j - 1];
            if (i > 0 && j > 0) diff[i][j] -= diff[i - 1][j - 1];
        }
    }
    return diff;
}`,
      py: `def restore_from_2d_difference(diff):
    rows = len(diff)
    cols = len(diff[0])
    # 原地做二维前缀和，就还原出原矩阵
    for i in range(rows):
        for j in range(cols):
            if i > 0:
                diff[i][j] += diff[i - 1][j]
            if j > 0:
                diff[i][j] += diff[i][j - 1]
            if i > 0 and j > 0:
                diff[i][j] -= diff[i - 1][j - 1]
    return diff`,
      idea: ["二维差分和二维前缀和互为逆运算。", "对差分矩阵从左到右、从上到下做二维前缀和，得到的就是原矩阵。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "二维前缀和还原"
    },

    /* ================= 20. 矩形加后值最大的格子数 ================= */
    {
      id: "p2-count-max-cells-after-add",
      title: "矩形加后值最大的格子数",
      difficulty: "中等",
      fn: "count_max_cells_after_add",
      params: [["n", "int"], ["m", "int"], ["ops", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "一开始有一个 `n x m`、元素全为 `0` 的矩阵。按顺序执行 `ops` 中的操作，每个操作 `[r1, c1, r2, c2, v]` 表示把对应矩形（含边界）内的元素都加上 `v`。请返回全部操作完成后，矩阵中**值等于最大值的格子个数**。",
      constraints: ["1 <= n, m <= 8", "1 <= ops.length <= 10", "0 <= r1 <= r2 < n", "0 <= c1 <= c2 < m", "-100 <= v <= 100"],
      points: ["先二维差分求出最终矩阵，再扫两遍：第一遍找最大值，第二遍数它出现了几次。"],
      notes: ["左上 2 x 2 区域都是 5，其他是 0，最大值出现 4 次。", "只有一格时最大值只出现 1 次。", "矩阵值是 [[1,1],[1,3]]，最大值 3 只出现 1 次。"],
      gen: function (r, i) {
        const n = r.int(1, 8), m = r.int(1, 8);
        const cnt = r.int(1, 10);
        const ops = [];
        for (let k = 0; k < cnt; k++) {
          const r1 = r.int(0, n - 1), r2 = r.int(r1, n - 1);
          const c1 = r.int(0, m - 1), c2 = r.int(c1, m - 1);
          ops.push([r1, c1, r2, c2, r.int(-100, 100)]);
        }
        return [n, m, ops];
      },
      edges: [
        [2, 3, [[0, 0, 1, 1, 5]]],
        [1, 1, [[0, 0, 0, 0, -7]]],
        [2, 2, [[0, 0, 1, 1, 1], [1, 1, 1, 1, 2]]],
        [1, 3, [[0, 0, 0, 2, 10], [0, 1, 0, 1, -4]]],
        [3, 2, [[0, 0, 2, 1, 3], [1, 0, 1, 1, -8]]]
      ],
      cpp: `int count_max_cells_after_add(int n, int m, vector<vector<int>>& ops) {
    int w = m + 1;
    vector<int> diff((n + 1) * w, 0);
    for (int k = 0; k < (int)ops.size(); k++) {
        int r1 = ops[k][0], c1 = ops[k][1], r2 = ops[k][2], c2 = ops[k][3], v = ops[k][4];
        diff[r1 * w + c1] += v;
        diff[r1 * w + c2 + 1] -= v;
        diff[(r2 + 1) * w + c1] -= v;
        diff[(r2 + 1) * w + c2 + 1] += v;
    }
    // 先求出最终的每个格子的值
    vector<int> grid(n * m, 0);
    int best = 0;
    bool has = false;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {
            int up = (i > 0) ? diff[(i - 1) * w + j] : 0;
            int left = (j > 0) ? diff[i * w + j - 1] : 0;
            int diag = (i > 0 && j > 0) ? diff[(i - 1) * w + j - 1] : 0;
            diff[i * w + j] = diff[i * w + j] + up + left - diag;
            grid[i * m + j] = diff[i * w + j];
            if (!has || grid[i * m + j] > best) {
                has = true;
                best = grid[i * m + j];
            }
        }
    }
    // 再数一遍最大值出现了几次
    int cnt = 0;
    for (int k = 0; k < n * m; k++) if (grid[k] == best) cnt++;
    return cnt;
}`,
      py: `def count_max_cells_after_add(n, m, ops):
    diff = [[0] * (m + 1) for _ in range(n + 1)]
    for r1, c1, r2, c2, v in ops:
        diff[r1][c1] += v
        diff[r1][c2 + 1] -= v
        diff[r2 + 1][c1] -= v
        diff[r2 + 1][c2 + 1] += v
    # 先求出最终的每个格子的值
    grid = []
    for i in range(n):
        row = []
        for j in range(m):
            if i > 0:
                diff[i][j] += diff[i - 1][j]
            if j > 0:
                diff[i][j] += diff[i][j - 1]
            if i > 0 and j > 0:
                diff[i][j] -= diff[i - 1][j - 1]
            row.append(diff[i][j])
        grid.append(row)
    best = max(max(row) for row in grid)
    # 再数一遍最大值出现了几次
    cnt = 0
    for row in grid:
        for x in row:
            if x == best:
                cnt += 1
    return cnt`,
      idea: ["用二维差分 + 二维前缀和求出最终矩阵。", "先扫描一遍找到最大值，再扫描一遍统计等于最大值的格子数。"],
      time: "O(n * m + ops)",
      space: "O(n * m)",
      methodName: "二维差分 + 两遍扫描"
    },

    /* ================= 21. 子矩阵翻转后的 01 矩阵 ================= */
    {
      id: "p2-flip-submatrices",
      title: "子矩阵翻转后的 01 矩阵",
      difficulty: "中等",
      fn: "flip_submatrices",
      params: [["n", "int"], ["m", "int"], ["ops", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "有一个 `n x m` 的 `01` 矩阵，初始全为 `0`。按顺序执行 `ops` 中的操作，每个操作 `[r1, c1, r2, c2]` 把对应矩形（含边界）里的每个格子**翻转**（0 变 1、1 变 0）。请返回全部操作完成后的矩阵。",
      constraints: ["1 <= n, m <= 8", "1 <= ops.length <= 10", "0 <= r1 <= r2 < n", "0 <= c1 <= c2 < m"],
      points: ["翻转只关心次数的奇偶：二维差分记下每个格子被翻转多少次，最后对 2 取余即可。"],
      notes: ["整个 2 x 2 翻转一次，全变 1。", "先翻转第一行，再翻转中间一列，得到 [[1,0,1],[0,1,0]]。", "同一块区域翻转两次等于没翻，结果全 0。"],
      gen: function (r, i) {
        const n = r.int(1, 8), m = r.int(1, 8);
        const cnt = r.int(1, 10);
        const ops = [];
        for (let k = 0; k < cnt; k++) {
          const r1 = r.int(0, n - 1), r2 = r.int(r1, n - 1);
          const c1 = r.int(0, m - 1), c2 = r.int(c1, m - 1);
          ops.push([r1, c1, r2, c2]);
        }
        return [n, m, ops];
      },
      edges: [
        [2, 2, [[0, 0, 1, 1]]],
        [2, 3, [[0, 0, 0, 2], [0, 1, 1, 1]]],
        [1, 1, [[0, 0, 0, 0]]],
        [1, 3, [[0, 0, 0, 2], [0, 0, 0, 2]]],
        [2, 2, [[0, 0, 0, 0], [0, 0, 1, 1]]]
      ],
      cpp: `vector<vector<int>> flip_submatrices(int n, int m, vector<vector<int>>& ops) {
    int w = m + 1;
    // 二维差分记翻转次数，最后只关心次数的奇偶
    vector<int> diff((n + 1) * w, 0);
    for (int k = 0; k < (int)ops.size(); k++) {
        int r1 = ops[k][0], c1 = ops[k][1], r2 = ops[k][2], c2 = ops[k][3];
        diff[r1 * w + c1] += 1;
        diff[r1 * w + c2 + 1] -= 1;
        diff[(r2 + 1) * w + c1] -= 1;
        diff[(r2 + 1) * w + c2 + 1] += 1;
    }
    vector<vector<int>> ans;
    for (int i = 0; i < n; i++) {
        vector<int> row;
        for (int j = 0; j < m; j++) {
            int up = (i > 0) ? diff[(i - 1) * w + j] : 0;
            int left = (j > 0) ? diff[i * w + j - 1] : 0;
            int diag = (i > 0 && j > 0) ? diff[(i - 1) * w + j - 1] : 0;
            diff[i * w + j] = diff[i * w + j] + up + left - diag;
            row.push_back(diff[i * w + j] % 2);
        }
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def flip_submatrices(n, m, ops):
    # 二维差分记翻转次数
    diff = [[0] * (m + 1) for _ in range(n + 1)]
    for r1, c1, r2, c2 in ops:
        diff[r1][c1] += 1
        diff[r1][c2 + 1] -= 1
        diff[r2 + 1][c1] -= 1
        diff[r2 + 1][c2 + 1] += 1
    ans = []
    for i in range(n):
        row = []
        for j in range(m):
            if i > 0:
                diff[i][j] += diff[i - 1][j]
            if j > 0:
                diff[i][j] += diff[i][j - 1]
            if i > 0 and j > 0:
                diff[i][j] -= diff[i - 1][j - 1]
            row.append(diff[i][j] % 2)
        ans.append(row)
    return ans`,
      idea: ["翻转奇数次等于翻一次、偶数次等于没翻，只关心次数奇偶。", "用二维差分统计每个格子的翻转次数，求二维前缀和后再对 2 取余。"],
      time: "O(n * m + ops)",
      space: "O(n * m)",
      methodName: "二维差分 + 奇偶"
    },

    /* ================= 22. 区域更新后的单点值 ================= */
    {
      id: "p2-point-values-after-add",
      title: "区域更新后的单点值",
      difficulty: "中等",
      fn: "point_values_after_add",
      params: [["n", "int"], ["ops", "int[][]"], ["points", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "有一个 `n x n` 的矩阵，初始全为 `0`。执行 `ops` 中的操作，每个操作 `[r1, c1, r2, c2, v]` 表示把对应矩形（含边界）内的元素都加上 `v`。最后按顺序回答 `points` 中的每个点 `[r, c]`：请返回这些位置上的最终值。",
      constraints: ["1 <= n <= 8", "1 <= ops.length <= 10", "1 <= points.length <= 8", "0 <= r1 <= r2 < n", "0 <= c1 <= c2 < n", "0 <= r, c < n", "-100 <= v <= 100"],
      points: ["所有更新做完后再统一求前缀和；对每个查询点直接查表即可。"],
      notes: ["整个 2 x 2 矩阵加 5，三个查询点都返回 5。", "先整块减 2，再给中心加 7，中心是 5，其余位置是 -2。", "矩形只盖住 (1,1) 到 (2,2)，四个点里只有中间两个非 0。"],
      gen: function (r, i) {
        const n = r.int(1, 8);
        const cnt = r.int(1, 10);
        const ops = [];
        for (let k = 0; k < cnt; k++) {
          const r1 = r.int(0, n - 1), r2 = r.int(r1, n - 1);
          const c1 = r.int(0, n - 1), c2 = r.int(c1, n - 1);
          ops.push([r1, c1, r2, c2, r.int(-100, 100)]);
        }
        const q = r.int(1, 8);
        const points = [];
        for (let k = 0; k < q; k++) points.push([r.int(0, n - 1), r.int(0, n - 1)]);
        return [n, ops, points];
      },
      edges: [
        [2, [[0, 0, 1, 1, 5]], [[0, 0], [1, 1], [1, 0]]],
        [3, [[0, 0, 2, 2, -2], [1, 1, 1, 1, 7]], [[1, 1], [0, 0], [2, 2]]],
        [1, [[0, 0, 0, 0, 5]], [[0, 0]]],
        [4, [[1, 1, 2, 2, 3]], [[0, 0], [1, 1], [2, 2], [3, 3]]],
        [2, [[0, 0, 0, 1, -1], [1, 0, 1, 1, 1]], [[0, 0], [0, 1], [1, 0], [1, 1]]]
      ],
      cpp: `vector<int> point_values_after_add(int n, vector<vector<int>>& ops, vector<vector<int>>& points) {
    int w = n + 1;
    vector<int> diff((n + 1) * w, 0);
    for (int k = 0; k < (int)ops.size(); k++) {
        int r1 = ops[k][0], c1 = ops[k][1], r2 = ops[k][2], c2 = ops[k][3], v = ops[k][4];
        diff[r1 * w + c1] += v;
        diff[r1 * w + c2 + 1] -= v;
        diff[(r2 + 1) * w + c1] -= v;
        diff[(r2 + 1) * w + c2 + 1] += v;
    }
    // 统一求二维前缀和，得到整个矩阵的最终值
    vector<int> grid(n * n, 0);
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            int up = (i > 0) ? diff[(i - 1) * w + j] : 0;
            int left = (j > 0) ? diff[i * w + j - 1] : 0;
            int diag = (i > 0 && j > 0) ? diff[(i - 1) * w + j - 1] : 0;
            diff[i * w + j] = diff[i * w + j] + up + left - diag;
            grid[i * n + j] = diff[i * w + j];
        }
    }
    vector<int> ans;
    for (int k = 0; k < (int)points.size(); k++) ans.push_back(grid[points[k][0] * n + points[k][1]]);
    return ans;
}`,
      py: `def point_values_after_add(n, ops, points):
    diff = [[0] * (n + 1) for _ in range(n + 1)]
    for r1, c1, r2, c2, v in ops:
        diff[r1][c1] += v
        diff[r1][c2 + 1] -= v
        diff[r2 + 1][c1] -= v
        diff[r2 + 1][c2 + 1] += v
    # 统一求二维前缀和
    grid = [[0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            if i > 0:
                diff[i][j] += diff[i - 1][j]
            if j > 0:
                diff[i][j] += diff[i][j - 1]
            if i > 0 and j > 0:
                diff[i][j] -= diff[i - 1][j - 1]
            grid[i][j] = diff[i][j]
    return [grid[r][c] for r, c in points]`,
      idea: ["所有矩形加操作先在二维差分上做完。", "求一次二维前缀和得到最终矩阵，再按查询点直接取答案。"],
      time: "O(n^2 + ops + q)",
      space: "O(n^2)",
      methodName: "二维差分 + 查表"
    },

    /* ================= 23. 子矩阵和的奇偶性 ================= */
    {
      id: "p2-submatrix-sum-parity",
      title: "子矩阵和的奇偶性",
      difficulty: "中等",
      fn: "submatrix_sum_is_odd",
      params: [["mat", "int[][]"], ["queries", "int[][]"]],
      ret: "bool[]",
      cases: 32,
      intro: "给定整数矩阵 `mat` 和若干查询 `queries`，每个查询 `[r1, c1, r2, c2]` 指定一个子矩阵。请按顺序返回每个子矩阵元素之和是否为**奇数**：是奇数返回 `true`，否则返回 `false`。",
      constraints: ["1 <= rows, cols <= 8", "1 <= queries.length <= 8", "0 <= r1 <= r2 < rows", "0 <= c1 <= c2 < cols", "-10^9 <= mat[i][j] <= 10^9"],
      points: ["和的奇偶只取决于区间里奇数的个数：把「是否为奇数」变成 0/1 矩阵做二维前缀和。"],
      notes: ["第一行和是 3（奇数）；整块和是 10（偶数）；右下 2 x 2 和是 7（奇数）。", "单个 0 的和是偶数。", "四个 1 的和是 4，偶数。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        let mat;
        if (i % 3 === 0) mat = r.matrix(rows, cols, -1000000000, 1000000000);
        else if (i % 3 === 1) mat = r.matrix(rows, cols, -1000, 1000);
        else mat = r.matrix(rows, cols, -1, 1);
        const q = r.int(1, 8);
        const queries = [];
        for (let k = 0; k < q; k++) queries.push(randRect(r, rows, cols));
        return [mat, queries];
      },
      edges: [
        [[[1, 2], [3, 4]], [[0, 0, 0, 1], [0, 0, 1, 1], [1, 0, 1, 1]]],
        [[[0]], [[0, 0, 0, 0]]],
        [[[1, 1], [1, 1]], [[0, 0, 1, 1]]],
        [[[1, 2, 3]], [[0, 0, 0, 1], [0, 1, 0, 2]]],
        [[[-1, -2, -3], [4, 5, 6]], [[0, 0, 0, 2], [0, 1, 1, 2]]]
      ],
      cpp: `vector<bool> submatrix_sum_is_odd(vector<vector<int>>& mat, vector<vector<int>>& queries) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    int w = cols + 1;
    // 只记录「奇数个数」的前缀和，最后看奇偶
    vector<int> pre((rows + 1) * w, 0);
    for (int i = 1; i <= rows; i++) {
        for (int j = 1; j <= cols; j++) {
            int odd = 0;
            int x = mat[i - 1][j - 1];
            if (x % 2 != 0) odd = 1;
            pre[i * w + j] = pre[(i - 1) * w + j] + pre[i * w + j - 1] - pre[(i - 1) * w + j - 1] + odd;
        }
    }
    vector<bool> ans;
    for (int k = 0; k < (int)queries.size(); k++) {
        int r1 = queries[k][0], c1 = queries[k][1], r2 = queries[k][2], c2 = queries[k][3];
        int odd = pre[(r2 + 1) * w + c2 + 1] - pre[r1 * w + c2 + 1] - pre[(r2 + 1) * w + c1] + pre[r1 * w + c1];
        ans.push_back(odd % 2 == 1);
    }
    return ans;
}`,
      py: `def submatrix_sum_is_odd(mat, queries):
    rows = len(mat)
    cols = len(mat[0])
    # 二维前缀和：统计奇数个数
    pre = [[0] * (cols + 1) for _ in range(rows + 1)]
    for i in range(1, rows + 1):
        for j in range(1, cols + 1):
            odd = 1 if mat[i - 1][j - 1] % 2 != 0 else 0
            pre[i][j] = pre[i - 1][j] + pre[i][j - 1] - pre[i - 1][j - 1] + odd
    ans = []
    for r1, c1, r2, c2 in queries:
        odd = pre[r2 + 1][c2 + 1] - pre[r1][c2 + 1] - pre[r2 + 1][c1] + pre[r1][c1]
        ans.append(odd % 2 == 1)
    return ans`,
      idea: ["一个子矩阵的和是奇数，当且仅当它里面奇数个数的个数是奇数。", "对「是否为奇数」的 0/1 矩阵做二维前缀和，查询时容斥得到奇数个数，再判奇偶。"],
      time: "O(rows * cols + q)",
      space: "O(rows * cols)",
      methodName: "二维前缀 + 奇偶"
    },

    /* ================= 24. 子矩阵和的绝对值之和 ================= */
    {
      id: "p2-sum-abs-submatrix-sums",
      title: "子矩阵和的绝对值之和",
      difficulty: "中等",
      fn: "sum_abs_submatrix_sums",
      params: [["mat", "int[][]"], ["queries", "int[][]"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数矩阵 `mat` 和若干查询 `queries`，每个查询 `[r1, c1, r2, c2]` 指定一个子矩阵。请先算出每个子矩阵的元素和，再把它们的**绝对值**累加起来返回。",
      constraints: ["1 <= rows, cols <= 8", "1 <= queries.length <= 8", "0 <= r1 <= r2 < rows", "0 <= c1 <= c2 < cols", "-10^9 <= mat[i][j] <= 10^9"],
      points: ["先二维前缀和 O(1) 求出每个子矩阵和，再对结果取绝对值累加。"],
      notes: ["第一行和是 -1，绝对值 1；整块和是 -2，绝对值 2；总和 3。", "单元素 5 的绝对值是 5。", "两个查询分别得到 2 和 4，答案 6。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        let mat;
        if (i % 3 === 0) mat = r.matrix(rows, cols, -1000000000, 1000000000);
        else if (i % 3 === 1) mat = r.matrix(rows, cols, -1000, 1000);
        else mat = r.matrix(rows, cols, -9, 9);
        const q = r.int(1, 8);
        const queries = [];
        for (let k = 0; k < q; k++) queries.push(randRect(r, rows, cols));
        return [mat, queries];
      },
      edges: [
        [[[1, -2], [3, -4]], [[0, 0, 0, 1], [0, 0, 1, 1]]],
        [[[5]], [[0, 0, 0, 0]]],
        [[[-1, -1], [-1, -1]], [[0, 0, 0, 1], [0, 0, 1, 1]]],
        [[[3, -3]], [[0, 0, 0, 0], [0, 1, 0, 1]]],
        [[[0, 0], [0, 0]], [[0, 0, 1, 1]]]
      ],
      cpp: `long long sum_abs_submatrix_sums(vector<vector<int>>& mat, vector<vector<int>>& queries) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    int w = cols + 1;
    vector<long long> pre((rows + 1) * w, 0);
    for (int i = 1; i <= rows; i++)
        for (int j = 1; j <= cols; j++)
            pre[i * w + j] = mat[i - 1][j - 1] + pre[(i - 1) * w + j] + pre[i * w + j - 1] - pre[(i - 1) * w + j - 1];
    long long total = 0;
    for (int k = 0; k < (int)queries.size(); k++) {
        int r1 = queries[k][0], c1 = queries[k][1], r2 = queries[k][2], c2 = queries[k][3];
        long long s = pre[(r2 + 1) * w + c2 + 1] - pre[r1 * w + c2 + 1] - pre[(r2 + 1) * w + c1] + pre[r1 * w + c1];
        if (s < 0) s = -s;
        total += s;
    }
    return total;
}`,
      py: `def sum_abs_submatrix_sums(mat, queries):
    rows = len(mat)
    cols = len(mat[0])
    pre = [[0] * (cols + 1) for _ in range(rows + 1)]
    for i in range(1, rows + 1):
        for j in range(1, cols + 1):
            pre[i][j] = mat[i - 1][j - 1] + pre[i - 1][j] + pre[i][j - 1] - pre[i - 1][j - 1]
    total = 0
    for r1, c1, r2, c2 in queries:
        s = pre[r2 + 1][c2 + 1] - pre[r1][c2 + 1] - pre[r2 + 1][c1] + pre[r1][c1]
        total += abs(s)
    return total`,
      idea: ["用二维前缀和容斥 O(1) 求出每个子矩阵的和。", "对每个和取绝对值再累加。"],
      time: "O(rows * cols + q)",
      space: "O(rows * cols)",
      methodName: "二维前缀和"
    },

    /* ================= 25. 所有子矩阵元素和的总和 ================= */
    {
      id: "p2-total-all-submatrix-sums",
      title: "所有子矩阵元素和的总和",
      difficulty: "困难",
      fn: "total_of_all_submatrix_sums",
      params: [["mat", "int[][]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个 `rows x cols` 的整数矩阵 `mat`（行、列都不超过 8），请计算它**所有非空子矩阵**元素和的总和。子矩阵由连续的若干行与连续的若干列构成。",
      constraints: ["1 <= rows, cols <= 8", "-10^9 <= mat[i][j] <= 10^9"],
      points: ["换个角度数贡献：格子 `(i, j)` 会被多少个不同的子矩阵包含？答案是 `(i+1) * (rows-i) * (j+1) * (cols-j)`。"],
      notes: ["[[1,2],[3,4]] 所有子矩阵和是 1+2+3+4+3+7+4+6+10 = 40。", "单元素 5 只有一个子矩阵，总和是 5。", "每个格子都被 4 个子矩阵包含，1 x 4 = 16。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        let mat;
        if (i % 3 === 0) mat = r.matrix(rows, cols, -1000000000, 1000000000);
        else if (i % 3 === 1) mat = r.matrix(rows, cols, -1000, 1000);
        else mat = r.matrix(rows, cols, -9, 9);
        return [mat];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[5]]],
        [[[1, 1], [1, 1]]],
        [[[-2, 3]]],
        [[[1, 2, 3], [4, 5, 6]]]
      ],
      cpp: `long long total_of_all_submatrix_sums(vector<vector<int>>& mat) {
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    long long total = 0;
    // 统计每个格子的贡献：它被 (i+1)*(rows-i)*(j+1)*(cols-j) 个非空子矩阵包含
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            long long times = (long long)(i + 1) * (rows - i) * (j + 1) * (cols - j);
            total += (long long)mat[i][j] * times;
        }
    }
    return total;
}`,
      py: `def total_of_all_submatrix_sums(mat):
    rows = len(mat)
    cols = len(mat[0])
    total = 0
    # 统计每个格子的贡献：它被 (i+1)*(rows-i)*(j+1)*(cols-j) 个非空子矩阵包含
    for i in range(rows):
        for j in range(cols):
            times = (i + 1) * (rows - i) * (j + 1) * (cols - j)
            total += mat[i][j] * times
    return total`,
      idea: ["枚举所有子矩阵太慢（虽然 8 x 8 也勉强能过），更好的方法是按元素数贡献。", "固定格子 `(i, j)`：上边界有 `i+1` 种选法、下边界有 `rows-i` 种、左边界有 `j+1` 种、右边界有 `cols-j` 种。", "把每个格子的值乘以它被包含的子矩阵个数再累加即可。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "按格子的贡献计数"
    }
  ]
};
