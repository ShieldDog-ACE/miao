/* 喵站 · 题库 spec · 矩阵变换（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件围绕「把矩阵整体改成另一个矩阵」：
 * 旋转（顺 / 逆 / 180 度 / 转 k 次）、上下左右翻转、沿副对角线翻转、行循环移位、
 * 相邻行互换、重塑（矩阵 → 新形状 / 一维数组 → 矩阵）、按规则置零、按规则改值、
 * 把下三角复制到上三角、沿副对角线 / 中心对称的判断。
 * 每题规则与输出形状都不同，不是同一个任务换个数字。
 */
const TOPIC = "矩阵";

module.exports = {
  topic: TOPIC,
  problems: [
    /* ---------------- 1. 矩阵顺时针旋转九十度 ---------------- */
    {
      id: "mxr-rotate-cw90",
      title: "矩阵顺时针旋转九十度",
      difficulty: "简单",
      fn: "mxr_rotate_cw90",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个 `rows x cols` 的整数矩阵 `matrix`，把它整体**顺时针旋转 90 度**后返回。旋转后的矩阵有 `cols` 行、`rows` 列，满足 `result[i][j] = matrix[rows - 1 - j][i]`。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["顺时针转 90 度后，原来的左列从下往上变成新的第一行：3、1，结果是 [[3, 1], [4, 2]]。", "2x3 矩阵旋转后是 3x2：第一行取原矩阵第一列从下往上 4、1。", "单个元素旋转后还是它自己。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3], [4, 5, 6]]],
        [[[7]]],
        [[[1], [2]]],
        [[[0, 0], [0, 0]]]
      ],
      cpp: `vector<vector<int>> mxr_rotate_cw90(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    vector<vector<int>> ans;
    // 新矩阵有 cols 行：第 i 行沿 j 递增，取原矩阵的 (rows-1-j, i)
    for (int i = 0; i < cols; i++) {
        vector<int> row;
        for (int j = 0; j < rows; j++) {
            // 顺时针旋转：新 (i, j) 对应原 (rows-1-j, i)
            row.push_back(matrix[rows - 1 - j][i]);
        }
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mxr_rotate_cw90(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    ans = []
    for i in range(cols):
        row = []
        for j in range(rows):
            # 顺时针旋转：新 (i, j) 对应原 (rows-1-j, i)
            row.append(matrix[rows - 1 - j][i])
        ans.append(row)
    return ans`,
      idea: ["顺时针旋转 90 度后，新矩阵的行数等于原矩阵的列数。", "新矩阵第 `i` 行对应原矩阵从左往右数的第 `i` 列，但顺序是从下往上。", "套用坐标映射 `(i, j) -> (rows-1-j, i)` 直接构造新矩阵即可。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "坐标映射"
    },

    /* ---------------- 2. 矩阵逆时针旋转九十度 ---------------- */
    {
      id: "mxr-rotate-ccw90",
      title: "把矩阵逆时针旋转九十度",
      difficulty: "简单",
      fn: "mxr_rotate_ccw90",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个 `rows x cols` 的整数矩阵 `matrix`，把它整体**逆时针旋转 90 度**后返回。旋转后的矩阵有 `cols` 行、`rows` 列，满足 `result[i][j] = matrix[j][cols - 1 - i]`。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["逆时针转 90 度后，原来的右列从上往下变成新的第一行：2、4，结果是 [[2, 4], [1, 3]]。", "2x3 矩阵逆时针旋转后是 3x2，第一行取原矩阵最后一列从上往下 3、6。", "单个元素旋转后还是它自己。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3], [4, 5, 6]]],
        [[[7]]],
        [[[1], [2]]],
        [[[0, 0], [0, 0]]]
      ],
      cpp: `vector<vector<int>> mxr_rotate_ccw90(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    vector<vector<int>> ans;
    for (int i = 0; i < cols; i++) {
        vector<int> row;
        for (int j = 0; j < rows; j++) {
            // 逆时针旋转：新 (i, j) 对应原 (j, cols-1-i)
            row.push_back(matrix[j][cols - 1 - i]);
        }
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mxr_rotate_ccw90(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    ans = []
    for i in range(cols):
        row = []
        for j in range(rows):
            # 逆时针旋转：新 (i, j) 对应原 (j, cols-1-i)
            row.append(matrix[j][cols - 1 - i])
        ans.append(row)
    return ans`,
      idea: ["逆时针旋转 90 度同样把行、列数交换，新矩阵有 `cols` 行。", "新矩阵第 `i` 行来自原矩阵最右一列往左数的第 `i` 列，从上往下读。", "套用坐标映射 `(i, j) -> (j, cols-1-i)` 构造新矩阵。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "坐标映射"
    },

    /* ---------------- 3. 矩阵旋转一百八十度 ---------------- */
    {
      id: "mxr-rotate-180",
      title: "矩阵旋转一百八十度",
      difficulty: "简单",
      fn: "mxr_rotate_180",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个 `rows x cols` 的整数矩阵 `matrix`，把它整体**旋转 180 度**后返回：形状不变，元素位置满足 `result[i][j] = matrix[rows - 1 - i][cols - 1 - j]`。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["旋转 180 度相当于把首尾两个元素对调：[[1, 2], [3, 4]] 变成 [[4, 3], [2, 1]]。", "2x3 矩阵旋转后还是 2x3，只是每行左右颠倒、行序也颠倒。", "单个元素旋转后还是它自己。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3], [4, 5, 6]]],
        [[[7]]],
        [[[1], [2]]],
        [[[0, 0], [0, 0]]]
      ],
      cpp: `vector<vector<int>> mxr_rotate_180(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    vector<vector<int>> ans;
    for (int i = 0; i < rows; i++) {
        vector<int> row;
        for (int j = 0; j < cols; j++) {
            // 180 度：行、列都取反方向
            row.push_back(matrix[rows - 1 - i][cols - 1 - j]);
        }
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mxr_rotate_180(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    ans = []
    for i in range(rows):
        row = []
        for j in range(cols):
            # 180 度：行、列都取反方向
            row.append(matrix[rows - 1 - i][cols - 1 - j])
        ans.append(row)
    return ans`,
      idea: ["旋转 180 度等于「上下翻转 + 左右翻转」，形状不变。", "每个位置的新值取自原矩阵关于中心对称的那个位置。", "直接按 `(i, j) -> (rows-1-i, cols-1-j)` 映射构造即可。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "中心对称映射"
    },

    /* ---------------- 4. 矩阵顺时针旋转k次九十度 ---------------- */
    {
      id: "mxr-rotate-k90",
      title: "矩阵顺时针旋转k次九十度",
      difficulty: "中等",
      fn: "mxr_rotate_k90",
      params: [["matrix", "int[][]"], ["k", "int"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个 `rows x cols` 的整数矩阵 `matrix` 和非负整数 `k`，把它**连续顺时针旋转 90 度共 `k` 次**后返回。注意转 4 次就回到原样，所以实际只需要转 `k % 4` 次。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20", "0 <= k <= 100"],
      notes: ["k = 1，顺时针转一次得到 [[3, 1], [4, 2]]。", "k = 0，不用旋转，原样返回 [[1, 2], [3, 4]]。", "k = 2 相当于旋转 180 度，得到 [[4, 3], [2, 1]]。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20), r.int(0, 100)];
      },
      edges: [
        [[[1, 2], [3, 4]], 1],
        [[[1, 2], [3, 4]], 0],
        [[[1, 2], [3, 4]], 2],
        [[[1, 2], [3, 4]], 3],
        [[[1, 2], [3, 4]], 4]
      ],
      cpp: `vector<vector<int>> mxr_rot_once(vector<vector<int>>& m) {
    // 顺时针旋转 90 度：新 (i, j) 取原 (rows-1-j, i)，行数变成原来的列数
    int rows = (int)m.size();
    int cols = (int)m[0].size();
    vector<vector<int>> ans;
    for (int i = 0; i < cols; i++) {
        vector<int> row;
        for (int j = 0; j < rows; j++) row.push_back(m[rows - 1 - j][i]);
        ans.push_back(row);
    }
    return ans;
}

vector<vector<int>> mxr_rotate_k90(vector<vector<int>>& matrix, int k) {
    // 每转 4 次回到原样，所以只做 k % 4 次
    int times = k % 4;
    vector<vector<int>> cur = matrix;
    for (int t = 0; t < times; t++) cur = mxr_rot_once(cur);
    return cur;
}`,
      py: `def mxr_rot_once(m):
    # 顺时针旋转 90 度：新 (i, j) 取原 (rows-1-j, i)，行数变成原来的列数
    rows = len(m)
    cols = len(m[0])
    ans = []
    for i in range(cols):
        row = []
        for j in range(rows):
            row.append(m[rows - 1 - j][i])
        ans.append(row)
    return ans


def mxr_rotate_k90(matrix, k):
    # 每转 4 次回到原样，所以只做 k % 4 次
    times = k % 4
    cur = matrix
    for t in range(times):
        cur = mxr_rot_once(cur)
    return cur`,
      idea: ["先写一个「顺时针旋转 90 度一次」的小函数。", "4 次旋转会让矩阵回到原样，所以真正要转的次数是 `k % 4`。", "循环调用小函数 `k % 4` 次即可。"],
      time: "O((k % 4) * rows * cols)",
      space: "O(rows * cols)",
      methodName: "旋转四次为周期"
    },

    /* ---------------- 5. 顺时针旋转九十度后的主对角线 ---------------- */
    {
      id: "mxr-rotate-cw90-diag",
      title: "顺时针旋转九十度后的主对角线",
      difficulty: "中等",
      fn: "mxr_rotate_cw90_diag",
      params: [["matrix", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个 `n x n` 的整数方阵 `matrix`，先把它**顺时针旋转 90 度**，再返回旋转后矩阵的**主对角线元素**（从左上角到右下角，长度是 `n`）。",
      constraints: ["1 <= n <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["顺时针旋转得到 [[3, 1], [4, 2]]，主对角线是 3、2，答案是 [3, 2]。", "3x3 矩阵旋转后主对角线是 7、5、3。", "只有一个元素 7，转完对角线还是 [7]。"],
      gen: function (r, i) {
        const n = r.int(1, 8);
        return [r.matrix(n, n, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
        [[[7]]],
        [[[1, 2], [2, 1]]],
        [[[0, 0], [0, 0]]]
      ],
      cpp: `vector<int> mxr_rotate_cw90_diag(vector<vector<int>>& matrix) {
    int n = (int)matrix.size();
    vector<int> ans;
    // 顺时针旋转后 (i, i) 上的元素就是原矩阵的 (n-1-i, i)
    for (int i = 0; i < n; i++) ans.push_back(matrix[n - 1 - i][i]);
    return ans;
}`,
      py: `def mxr_rotate_cw90_diag(matrix):
    n = len(matrix)
    ans = []
    # 顺时针旋转后 (i, i) 上的元素就是原矩阵的 (n-1-i, i)
    for i in range(n):
        ans.append(matrix[n - 1 - i][i])
    return ans`,
      idea: ["顺时针旋转 90 度时，新矩阵的 `(i, j)` 取自原矩阵的 `(n-1-j, i)`。", "主对角线要求 `i == j`，代入后就是原矩阵的 `(n-1-i, i)`。", "按这个映射直接取 `n` 个元素，不必真的把旋转后的矩阵建出来。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "直接取对应元素"
    },

    /* ---------------- 6. 矩阵上下翻转后的新矩阵 ---------------- */
    {
      id: "mxr-flip-vertical",
      title: "矩阵上下翻转后的新矩阵",
      difficulty: "简单",
      fn: "mxr_flip_vertical",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵 `matrix`，返回把它**上下翻转**（第一行换到最后一行、第二行换到倒数第二行……）得到的新矩阵。形状保持不变，满足 `result[i][j] = matrix[rows - 1 - i][j]`。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["两行上下对调，得到 [[3, 4], [1, 2]]。", "3x3 矩阵上下翻转后行序完全反过来。", "只有一行时上下翻转没有变化。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
        [[[7]]],
        [[[1], [2]]],
        [[[1, 2], [3, 4], [5, 6]]]
      ],
      cpp: `vector<vector<int>> mxr_flip_vertical(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    vector<vector<int>> ans;
    // 行序倒过来，每一行内部不动
    for (int i = rows - 1; i >= 0; i--) ans.push_back(matrix[i]);
    return ans;
}`,
      py: `def mxr_flip_vertical(matrix):
    rows = len(matrix)
    ans = []
    # 行序倒过来，每一行内部不动
    for i in range(rows - 1, -1, -1):
        ans.append(matrix[i])
    return ans`,
      idea: ["上下翻转只改变行的顺序，行内元素顺序不变。", "从最后一行往上依次把整行搬进新矩阵即可。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "行序颠倒"
    },

    /* ---------------- 7. 矩阵左右翻转后的新矩阵 ---------------- */
    {
      id: "mxr-flip-horizontal",
      title: "矩阵左右翻转后的新矩阵",
      difficulty: "简单",
      fn: "mxr_flip_horizontal",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵 `matrix`，返回把它**左右翻转**（每一行都首尾颠倒）得到的新矩阵。形状保持不变，满足 `result[i][j] = matrix[i][cols - 1 - j]`。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["每一行首尾颠倒，得到 [[2, 1], [4, 3]]。", "3x3 矩阵每一行都倒过来写。", "只有一列时左右翻转没有变化。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
        [[[7]]],
        [[[1], [2]]],
        [[[1, 2, 3]]]
      ],
      cpp: `vector<vector<int>> mxr_flip_horizontal(vector<vector<int>>& matrix) {
    vector<vector<int>> ans;
    for (int i = 0; i < (int)matrix.size(); i++) {
        vector<int> row;
        // 每一行从右往左搬
        for (int j = (int)matrix[i].size() - 1; j >= 0; j--) row.push_back(matrix[i][j]);
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mxr_flip_horizontal(matrix):
    ans = []
    for i in range(len(matrix)):
        row = []
        # 每一行从右往左搬
        for j in range(len(matrix[i]) - 1, -1, -1):
            row.append(matrix[i][j])
        ans.append(row)
    return ans`,
      idea: ["左右翻转只改变行内元素的顺序，行与行之间的先后不变。", "逐行倒着读出元素，放进新矩阵的对应行即可。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "逐行倒读"
    },

    /* ---------------- 8. 沿副对角线翻转矩阵 ---------------- */
    {
      id: "mxr-flip-anti-diagonal",
      title: "沿副对角线翻转矩阵",
      difficulty: "中等",
      fn: "mxr_flip_anti_diagonal",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个 `n x n` 的整数方阵 `matrix`，把它**沿副对角线**（从右上角到左下角的那条线）翻转后返回：形状不变，满足 `result[i][j] = matrix[n - 1 - j][n - 1 - i]`。",
      constraints: ["1 <= n <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["沿着右上到左下的线翻折，(0, 0) 与 (1, 1) 互换，结果是 [[4, 2], [3, 1]]。", "3x3 矩阵沿副对角线翻转后是 [[9, 6, 3], [8, 5, 2], [7, 4, 1]]。", "单个元素翻转后还是它自己。"],
      gen: function (r, i) {
        const n = r.int(1, 8);
        return [r.matrix(n, n, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
        [[[7]]],
        [[[1, 2], [2, 1]]],
        [[[0, 0], [0, 0]]]
      ],
      cpp: `vector<vector<int>> mxr_flip_anti_diagonal(vector<vector<int>>& matrix) {
    int n = (int)matrix.size();
    vector<vector<int>> ans;
    for (int i = 0; i < n; i++) {
        vector<int> row;
        for (int j = 0; j < n; j++) {
            // 沿副对角线翻折：(i, j) 取原矩阵的 (n-1-j, n-1-i)
            row.push_back(matrix[n - 1 - j][n - 1 - i]);
        }
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mxr_flip_anti_diagonal(matrix):
    n = len(matrix)
    ans = []
    for i in range(n):
        row = []
        for j in range(n):
            # 沿副对角线翻折：(i, j) 取原矩阵的 (n-1-j, n-1-i)
            row.append(matrix[n - 1 - j][n - 1 - i])
        ans.append(row)
    return ans`,
      idea: ["沿副对角线翻折时，行下标和列下标会同时被镜像：`i -> n-1-j`、`j -> n-1-i`。", "把每个新位置映射回原矩阵的对应位置，直接取值填进新矩阵。"],
      time: "O(n^2)",
      space: "O(n^2)",
      methodName: "副对角线镜像"
    },

    /* ---------------- 9. 矩阵每一行循环右移一位 ---------------- */
    {
      id: "mxr-shift-row-right",
      title: "矩阵每一行循环右移一位",
      difficulty: "简单",
      fn: "mxr_shift_row_right",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵 `matrix`，把**每一行都循环右移一位**后返回：每行最后一个元素挪到该行第一个位置，其余元素依次右移一格。形状保持不变。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["每一行右移一位：第一行 1、2、3 变成 3、1、2。", "只有一列时循环右移一位没有任何变化。", "单个元素的行右移后还是它自己。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2, 3]]],
        [[[1], [2]]],
        [[[7]]],
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3], [4, 5, 6]]]
      ],
      cpp: `vector<vector<int>> mxr_shift_row_right(vector<vector<int>>& matrix) {
    vector<vector<int>> ans;
    for (int i = 0; i < (int)matrix.size(); i++) {
        int cols = (int)matrix[i].size();
        vector<int> row;
        // 新行的第 0 位放原来的最后一位，其余位置依次错开一格
        for (int j = 0; j < cols; j++) row.push_back(matrix[i][(j - 1 + cols) % cols]);
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mxr_shift_row_right(matrix):
    ans = []
    for i in range(len(matrix)):
        cols = len(matrix[i])
        row = []
        # 新行的第 0 位放原来的最后一位，其余位置依次错开一格
        for j in range(cols):
            row.append(matrix[i][(j - 1 + cols) % cols])
        ans.append(row)
    return ans`,
      idea: ["循环右移一位后，新行的第 `j` 个元素来自原行的第 `(j - 1 + cols) % cols` 个位置。", "按这个下标关系逐行生成新行即可；只有一列时取模后下标不变。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "取模错位"
    },

    /* ---------------- 10. 两两互换矩阵的相邻行 ---------------- */
    {
      id: "mxr-swap-adjacent-rows",
      title: "两两互换矩阵的相邻行",
      difficulty: "简单",
      fn: "mxr_swap_adjacent_rows",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵，把第 0 行与第 1 行互换、第 2 行与第 3 行互换、……两两一组交换相邻行。如果行数是奇数，最后剩下的一行保持不变。返回交换后的新矩阵。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["三行时只交换前两行，第三行不动，得到 [[3, 4], [1, 2], [5, 6]]。", "四行时两组都交换，得到 [[3, 4], [1, 2], [7, 8], [5, 6]]。", "只有一行时没有任何相邻行可以换，原样返回。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4], [5, 6]]],
        [[[1, 2], [3, 4], [5, 6], [7, 8]]],
        [[[7]]],
        [[[1], [2], [3]]],
        [[[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]]]
      ],
      cpp: `vector<vector<int>> mxr_swap_adjacent_rows(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    vector<vector<int>> ans;
    for (int i = 0; i < rows; i++) {
        // 偶数列的行和它后面一行交换，奇数下标的行已经被换到前面了
        if (i % 2 == 0 && i + 1 < rows) ans.push_back(matrix[i + 1]);
        else if (i % 2 == 1) ans.push_back(matrix[i - 1]);
        else ans.push_back(matrix[i]);       // 奇数行数时最后一行保持不动
    }
    return ans;
}`,
      py: `def mxr_swap_adjacent_rows(matrix):
    rows = len(matrix)
    ans = []
    for i in range(rows):
        # 偶数下标的行和后面一行交换，奇数下标的行已经被换到前面了
        if i % 2 == 0 and i + 1 < rows:
            ans.append(matrix[i + 1])
        elif i % 2 == 1:
            ans.append(matrix[i - 1])
        else:
            ans.append(matrix[i])            # 奇数行数时最后一行保持不动
    return ans`,
      idea: ["把行按 `(0, 1)`、`(2, 3)`、…… 两两分组。", "每组内交换两行的位置；如果总行数是奇数，最后一组只有一个元素，直接抄过来。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "成对交换"
    },

    /* ---------------- 11. 按列优先顺序重塑矩阵 ---------------- */
    {
      id: "mxr-reshape-col-major",
      title: "按列优先顺序重塑矩阵",
      difficulty: "中等",
      fn: "mxr_reshape_col_major",
      params: [["matrix", "int[][]"], ["rows", "int"], ["cols", "int"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个整数矩阵 `matrix`，先按**列优先**顺序（一列一列从上往下）把所有元素读成一维序列，再按**行优先**顺序把这个序列填进一个 `rows x cols` 的新矩阵。保证原矩阵的元素总数正好等于 `rows * cols`。",
      constraints: ["1 <= 原矩阵行数、列数 <= 8", "1 <= rows, cols <= 8", "rows * cols 等于原矩阵元素总数", "-20 <= matrix[i][j] <= 20"],
      notes: ["1x4 的矩阵 [1, 2, 3, 4] 列优先读还是 1、2、3、4，填进 2x2 得到 [[1, 2], [3, 4]]。", "原矩阵 2x2 列优先读是 1、3、2、4，填进 1x4 得到 [[1, 3, 2, 4]]。", "总元素为 4 时也可以填成 4x1，得到 [[1], [3], [2], [4]]。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        const total = rows * cols;
        // 找一个能整除 total、且商也不超过 8 的因子当作原矩阵的行数
        const divisors = [];
        for (let a = 1; a <= 8; a++) {
          if (total % a === 0 && total / a <= 8) divisors.push(a);
        }
        const a = r.pick(divisors);
        return [r.matrix(a, total / a, -20, 20), rows, cols];
      },
      edges: [
        [[[1, 2, 3, 4]], 2, 2],
        [[[1, 2], [3, 4]], 1, 4],
        [[[1, 2], [3, 4]], 4, 1],
        [[[5]], 1, 1],
        [[[1, 2, 3], [4, 5, 6]], 2, 3]
      ],
      cpp: `vector<vector<int>> mxr_reshape_col_major(vector<vector<int>>& matrix, int rows, int cols) {
    int a = (int)matrix.size();
    int b = (int)matrix[0].size();
    // 先按列优先把元素收进一维序列
    vector<int> flat;
    for (int j = 0; j < b; j++) {
        for (int i = 0; i < a; i++) flat.push_back(matrix[i][j]);
    }
    // 再按行优先填进 rows x cols 的新矩阵
    vector<vector<int>> ans;
    int p = 0;
    for (int i = 0; i < rows; i++) {
        vector<int> row;
        for (int j = 0; j < cols; j++) row.push_back(flat[p++]);
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mxr_reshape_col_major(matrix, rows, cols):
    a = len(matrix)
    b = len(matrix[0])
    # 先按列优先把元素收进一维序列
    flat = []
    for j in range(b):
        for i in range(a):
            flat.append(matrix[i][j])
    # 再按行优先填进 rows x cols 的新矩阵
    ans = []
    p = 0
    for i in range(rows):
        row = []
        for j in range(cols):
            row.append(flat[p])
            p += 1
        ans.append(row)
    return ans`,
      idea: ["重塑不改变元素，只改变它们的排列顺序。", "第一步按列优先把原矩阵摊成一维序列（外层走列、内层走行）。", "第二步按行优先逐行填进新矩阵（外层走行、内层走列），填满 `rows * cols` 个元素。"],
      time: "O(原矩阵元素数)",
      space: "O(原矩阵元素数)",
      methodName: "先摊平再填回"
    },

    /* ---------------- 12. 把一维数组按行优先重塑成矩阵 ---------------- */
    {
      id: "mxr-reshape-from-flat",
      title: "把一维数组按行优先重塑成矩阵",
      difficulty: "简单",
      fn: "mxr_reshape_from_flat",
      params: [["flat", "int[]"], ["rows", "int"], ["cols", "int"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个长度为 `rows * cols` 的一维整数数组 `flat`，按**行优先**顺序把它填进一个 `rows x cols` 的矩阵：先填满第 0 行，再填第 1 行……返回这个矩阵。",
      constraints: ["1 <= rows, cols <= 8", "flat 的长度正好是 rows * cols", "-20 <= flat[i] <= 20"],
      notes: ["4 个元素填进 2x2：[[1, 2], [3, 4]]。", "只有 1 个元素填进 1x1：[[5]]。", "3 个元素填进 1x3：[[1, 2, 3]]。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.arr(rows * cols, -20, 20), rows, cols];
      },
      edges: [
        [[1, 2, 3, 4], 2, 2],
        [[5], 1, 1],
        [[1, 2, 3], 1, 3],
        [[1, 2], 2, 1],
        [[1, 2, 3, 4, 5, 6], 2, 3]
      ],
      cpp: `vector<vector<int>> mxr_reshape_from_flat(vector<int>& flat, int rows, int cols) {
    vector<vector<int>> ans;
    int p = 0;
    // 按行优先一行一行地填，指针一路往后走
    for (int i = 0; i < rows; i++) {
        vector<int> row;
        for (int j = 0; j < cols; j++) row.push_back(flat[p++]);
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mxr_reshape_from_flat(flat, rows, cols):
    ans = []
    p = 0
    # 按行优先一行一行地填，指针一路往后走
    for i in range(rows):
        row = []
        for j in range(cols):
            row.append(flat[p])
            p += 1
        ans.append(row)
    return ans`,
      idea: ["用一个下标 `p` 指向一维数组里还没用的位置。", "外层走行的同时内层走列，每填一个格子就取 `flat[p]` 并让 `p` 加一。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "顺序填格"
    },

    /* ---------------- 13. 零元素所在行与列全部置零 ---------------- */
    {
      id: "mxr-zero-row-col",
      title: "零元素所在行与列全部置零",
      difficulty: "中等",
      fn: "mxr_zero_row_col",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵。只要**原矩阵**里某个位置的值是 `0`，就把它的整行和整列都改成 `0`。注意判断要基于原矩阵：被改成 0 之后新出现的 0 不再扩散。返回修改后的矩阵。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["原矩阵的 0 在第 0 行第 1 列，于是第 0 行和第 1 列全变 0，得到 [[0, 0], [0, 0]]。", "矩阵里没有 0，原样返回 [[1, 2], [3, 4]]。", "0 在第 0 行第 0 列，第 0 行和第 0 列都变 0，得到 [[0, 0, 0], [0, 4, 5]]。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, 0, 9)];
      },
      edges: [
        [[[1, 0], [2, 3]]],
        [[[1, 2], [3, 4]]],
        [[[0, 1, 2], [3, 4, 5]]],
        [[[5]]],
        [[[0], [1]]]
      ],
      cpp: `vector<vector<int>> mxr_zero_row_col(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    // 先记录哪些行、哪些列需要置零（基于原矩阵判断）
    vector<bool> zeroRow(rows, false), zeroCol(cols, false);
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (matrix[i][j] == 0) { zeroRow[i] = true; zeroCol[j] = true; }
        }
    }
    vector<vector<int>> ans;
    for (int i = 0; i < rows; i++) {
        vector<int> row;
        for (int j = 0; j < cols; j++) {
            if (zeroRow[i] || zeroCol[j]) row.push_back(0);
            else row.push_back(matrix[i][j]);
        }
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mxr_zero_row_col(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    # 先记录哪些行、哪些列需要置零（基于原矩阵判断）
    zero_row = [False] * rows
    zero_col = [False] * cols
    for i in range(rows):
        for j in range(cols):
            if matrix[i][j] == 0:
                zero_row[i] = True
                zero_col[j] = True
    ans = []
    for i in range(rows):
        row = []
        for j in range(cols):
            if zero_row[i] or zero_col[j]:
                row.append(0)
            else:
                row.append(matrix[i][j])
        ans.append(row)
    return ans`,
      idea: ["先扫一遍原矩阵，用两个布尔数组分别记下「哪一行有 0」「哪一列有 0」。", "再生成新矩阵：只要所在行或所在列被标记过，就写 0，否则保留原值。", "因为标记是在改值之前做完的，新产生的 0 不会继续扩散。"],
      time: "O(rows * cols)",
      space: "O(rows + cols)",
      methodName: "行列标记"
    },

    /* ---------------- 14. 零元素的上下左右邻居置零 ---------------- */
    {
      id: "mxr-zero-neighbor4",
      title: "零元素的上下左右邻居置零",
      difficulty: "中等",
      fn: "mxr_zero_neighbor4",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵。对**原矩阵**里每个值为 `0` 的格子，把它**上、下、左、右**四个方向上的邻居（存在的才算）都改成 `0`。返回修改后的矩阵。被改出来的 0 不会再影响它自己的邻居。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["0 在 (0, 1)，它的邻居 (0, 0) 和 (1, 1) 变成 0，得到 [[0, 0], [2, 0]]。", "0 在 (0, 0)，它的邻居 (0, 1) 和 (1, 0) 变成 0，得到 [[0, 0], [0, 3]]。", "没有 0 时矩阵保持不变。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, 0, 9)];
      },
      edges: [
        [[[1, 0], [2, 3]]],
        [[[0, 1], [2, 3]]],
        [[[1, 2], [3, 4]]],
        [[[5]]],
        [[[1, 0, 2], [3, 4, 5], [6, 7, 8]]]
      ],
      cpp: `vector<vector<int>> mxr_zero_neighbor4(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    // 先手工复制出一份结果矩阵（逐行复制，避免改动影响原矩阵）
    vector<vector<int>> ans;
    for (int i = 0; i < rows; i++) {
        vector<int> row;
        for (int j = 0; j < cols; j++) row.push_back(matrix[i][j]);
        ans.push_back(row);
    }
    int di[4] = {-1, 1, 0, 0};
    int dj[4] = {0, 0, -1, 1};
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (matrix[i][j] != 0) continue;
            for (int d = 0; d < 4; d++) {
                int ni = i + di[d], nj = j + dj[d];
                if (ni >= 0 && ni < rows && nj >= 0 && nj < cols) ans[ni][nj] = 0;
            }
        }
    }
    return ans;
}`,
      py: `def mxr_zero_neighbor4(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    # 先在副本上改，判断仍然看原矩阵，避免新 0 继续扩散
    ans = []
    for i in range(rows):
        row = []
        for j in range(cols):
            row.append(matrix[i][j])
        ans.append(row)
    di = [-1, 1, 0, 0]
    dj = [0, 0, -1, 1]
    for i in range(rows):
        for j in range(cols):
            if matrix[i][j] != 0:
                continue
            for d in range(4):
                ni = i + di[d]
                nj = j + dj[d]
                if 0 <= ni < rows and 0 <= nj < cols:
                    ans[ni][nj] = 0
    return ans`,
      idea: ["先把结果矩阵复制一份，判断是否为 0 时只看原矩阵。", "对每个原矩阵中的 0，把上下左右四个方向上存在的邻居改成 0。", "因为判断依据始终是原矩阵，新写进去的 0 不会继续向外扩散。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "副本上修改"
    },

    /* ---------------- 15. 矩阵最外圈元素置零 ---------------- */
    {
      id: "mxr-zero-border-ring",
      title: "矩阵最外圈元素置零",
      difficulty: "简单",
      fn: "mxr_zero_border_ring",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵，把**最外圈**（第一行、最后一行、第一列、最后一列）的所有元素都改成 `0`，内部元素保持不变，返回修改后的矩阵。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["2x2 矩阵的四个格子都在最外圈，全部变成 0。", "3x3 矩阵只有中心那个 5 不在最外圈，得到 [[0, 0, 0], [0, 5, 0], [0, 0, 0]]。", "单个元素就在最外圈，变成 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
        [[[7]]],
        [[[1, 2, 3]]],
        [[[1], [2]]]
      ],
      cpp: `vector<vector<int>> mxr_zero_border_ring(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    vector<vector<int>> ans;
    for (int i = 0; i < rows; i++) {
        vector<int> row;
        for (int j = 0; j < cols; j++) {
            bool isBorder = (i == 0 || i == rows - 1 || j == 0 || j == cols - 1);
            row.push_back(isBorder ? 0 : matrix[i][j]);
        }
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mxr_zero_border_ring(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    ans = []
    for i in range(rows):
        row = []
        for j in range(cols):
            is_border = (i == 0 or i == rows - 1 or j == 0 or j == cols - 1)
            row.append(0 if is_border else matrix[i][j])
        ans.append(row)
    return ans`,
      idea: ["逐个格子判断它是否落在第一行、最后一行、第一列或最后一列。", "在四条边上的写 0，其余位置保留原值。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "按边界判断"
    },

    /* ---------------- 16. 把等于指定值的元素置零 ---------------- */
    {
      id: "mxr-zero-equal-value",
      title: "把等于指定值的元素置零",
      difficulty: "简单",
      fn: "mxr_zero_equal_value",
      params: [["matrix", "int[][]"], ["value", "int"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵和一个整数 `value`，把矩阵中所有**等于 `value`** 的元素改成 `0`，其余元素保持不变，返回修改后的矩阵。形状不变。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20", "-20 <= value <= 20"],
      notes: ["等于 2 的元素被置零，得到 [[1, 0], [0, 3]]。", "矩阵里没有等于 9 的元素，原样返回。", "单个元素 5 等于 5，置零后是 [[0]]。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -5, 5), r.int(-5, 5)];
      },
      edges: [
        [[[1, 2], [2, 3]], 2],
        [[[1, 2], [3, 4]], 9],
        [[[5]], 5],
        [[[0, 2], [2, 0]], 0],
        [[[1, 2, 3]], 2]
      ],
      cpp: `vector<vector<int>> mxr_zero_equal_value(vector<vector<int>>& matrix, int value) {
    vector<vector<int>> ans;
    for (int i = 0; i < (int)matrix.size(); i++) {
        vector<int> row;
        for (int j = 0; j < (int)matrix[i].size(); j++) {
            if (matrix[i][j] == value) row.push_back(0);   // 命中目标值就置零
            else row.push_back(matrix[i][j]);
        }
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mxr_zero_equal_value(matrix, value):
    ans = []
    for i in range(len(matrix)):
        row = []
        for j in range(len(matrix[i])):
            if matrix[i][j] == value:
                row.append(0)          # 命中目标值就置零
            else:
                row.append(matrix[i][j])
        ans.append(row)
    return ans`,
      idea: ["遍历每个格子，和 `value` 比较一次。", "相等就写 0，否则原样保留，逐行拼成新矩阵返回。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "逐格替换"
    },

    /* ---------------- 17. 每个元素加上所在行号 ---------------- */
    {
      id: "mxr-add-row-index",
      title: "每个元素加上所在行号",
      difficulty: "简单",
      fn: "mxr_add_row_index",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵，把**第 `i` 行的每个元素都加上 `i`**（行号从 0 开始计），返回修改后的新矩阵。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["第 0 行不变，第 1 行每个元素加 1，得到 [[1, 2], [4, 5]]。", "全 0 矩阵加完之后第 1 行变成 1，得到 [[0, 0], [1, 1]]。", "只有一个元素时它在第 0 行，加 0 后不变。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[0, 0], [0, 0]]],
        [[[5]]],
        [[[1, 2, 3]]],
        [[[1], [2], [3]]]
      ],
      cpp: `vector<vector<int>> mxr_add_row_index(vector<vector<int>>& matrix) {
    vector<vector<int>> ans;
    for (int i = 0; i < (int)matrix.size(); i++) {
        vector<int> row;
        for (int j = 0; j < (int)matrix[i].size(); j++) row.push_back(matrix[i][j] + i);
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mxr_add_row_index(matrix):
    ans = []
    for i in range(len(matrix)):
        row = []
        for j in range(len(matrix[i])):
            row.append(matrix[i][j] + i)
        ans.append(row)
    return ans`,
      idea: ["遍历时外层循环的变量 `i` 正好就是行号。", "把每个元素加上 `i` 写进新矩阵即可。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "按行号偏移"
    },

    /* ---------------- 18. 每个元素变成四邻居元素之和 ---------------- */
    {
      id: "mxr-neighbor4-sum",
      title: "每个元素变成四邻居元素之和",
      difficulty: "中等",
      fn: "mxr_neighbor4_sum",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵，请返回一个同样大小的新矩阵，其中每个位置的值等于**原矩阵**里它**上、下、左、右**四个方向的邻居元素之和（越界的邻居不加，`1x1` 矩阵的值是 0）。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["2x2 时每格的邻居是它的对角两格：(0, 0) 的邻居是 2 和 3，和是 5，四格都是 5。", "2x3 矩阵的 (1, 1) 邻居是上 2、左 4、右 6，和是 12。", "只有 1 个元素时没有邻居，结果是 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3], [4, 5, 6]]],
        [[[7]]],
        [[[0, 0], [0, 0]]],
        [[[1, 2], [3, 4], [5, 6]]]
      ],
      cpp: `vector<vector<int>> mxr_neighbor4_sum(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    int di[4] = {-1, 1, 0, 0};
    int dj[4] = {0, 0, -1, 1};
    vector<vector<int>> ans;
    for (int i = 0; i < rows; i++) {
        vector<int> row;
        for (int j = 0; j < cols; j++) {
            int sum = 0;
            for (int d = 0; d < 4; d++) {
                int ni = i + di[d], nj = j + dj[d];
                if (ni >= 0 && ni < rows && nj >= 0 && nj < cols) sum += matrix[ni][nj];
            }
            row.push_back(sum);
        }
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mxr_neighbor4_sum(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    di = [-1, 1, 0, 0]
    dj = [0, 0, -1, 1]
    ans = []
    for i in range(rows):
        row = []
        for j in range(cols):
            total = 0
            for d in range(4):
                ni = i + di[d]
                nj = j + dj[d]
                if 0 <= ni < rows and 0 <= nj < cols:
                    total += matrix[ni][nj]
            row.append(total)
        ans.append(row)
    return ans`,
      idea: ["对每个位置，枚举上下左右四个方向。", "落在矩阵范围内的邻居才累加，越界的直接跳过。", "把得到的和写进新矩阵的同名位置；1x1 矩阵没有邻居，自然是 0。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "四方向统计"
    },

    /* ---------------- 19. 超过上限的元素截断成上限 ---------------- */
    {
      id: "mxr-cap-above-limit",
      title: "超过上限的元素截断成上限",
      difficulty: "简单",
      fn: "mxr_cap_above_limit",
      params: [["matrix", "int[][]"], ["limit", "int"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵和一个整数 `limit`，把矩阵里**所有严格大于 `limit`** 的元素都改成 `limit`，其余元素保持不变，返回修改后的矩阵。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20", "-20 <= limit <= 20"],
      notes: ["上限是 5，9 被截断成 5，其余不变，得到 [[1, 5], [5, 3]]。", "上限是 -2，-1 被截断成 -2，-3 本来就小于 -2 不变，得到 [[-3, -2]]。", "上限是 7，7 不严格大于 7，原样返回 [[7]]。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20), r.int(-20, 20)];
      },
      edges: [
        [[[1, 5], [9, 3]], 5],
        [[[-3, -1]], -2],
        [[[7]], 7],
        [[[0, 1], [2, 3]], 0],
        [[[1, 2, 3]], 2]
      ],
      cpp: `vector<vector<int>> mxr_cap_above_limit(vector<vector<int>>& matrix, int limit) {
    vector<vector<int>> ans;
    for (int i = 0; i < (int)matrix.size(); i++) {
        vector<int> row;
        for (int j = 0; j < (int)matrix[i].size(); j++) {
            int v = matrix[i][j];
            if (v > limit) v = limit;      // 超过上限就压到上限
            row.push_back(v);
        }
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mxr_cap_above_limit(matrix, limit):
    ans = []
    for i in range(len(matrix)):
        row = []
        for j in range(len(matrix[i])):
            v = matrix[i][j]
            if v > limit:               # 超过上限就压到上限
                v = limit
            row.append(v)
        ans.append(row)
    return ans`,
      idea: ["遍历每个元素，和 `limit` 比较。", "严格大于就换成 `limit`，否则保留原值，最后返回新矩阵。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "逐格截断"
    },

    /* ---------------- 20. 棋盘格规则对元素取负 ---------------- */
    {
      id: "mxr-negate-chess",
      title: "棋盘格规则对元素取负",
      difficulty: "中等",
      fn: "mxr_negate_chess",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵。把矩阵看成一个棋盘：位置 `(i, j)` 的「格子颜色」由 `i + j` 的奇偶决定。请把所有满足 **`(i + j)` 为奇数** 的元素取相反数（`x` 变成 `-x`），其余元素不变，返回新矩阵。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["2x2 矩阵里 (0, 1) 和 (1, 0) 的 `i + j` 是奇数，这两个位置的 2 和 3 变成 -2、-3，得到 [[1, -2], [-3, 4]]。", "0 取负还是 0，所以 [[0, 5], [6, 0]] 变成 [[0, -5], [-6, 0]]。", "单个元素在 (0, 0)，`i + j` 是偶数，不变。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[0, 5], [6, 0]]],
        [[[7]]],
        [[[1, 2, 3]]],
        [[[1], [2]]]
      ],
      cpp: `vector<vector<int>> mxr_negate_chess(vector<vector<int>>& matrix) {
    vector<vector<int>> ans;
    for (int i = 0; i < (int)matrix.size(); i++) {
        vector<int> row;
        for (int j = 0; j < (int)matrix[i].size(); j++) {
            // (i + j) 为奇数的位置取负
            if ((i + j) % 2 == 1) row.push_back(-matrix[i][j]);
            else row.push_back(matrix[i][j]);
        }
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mxr_negate_chess(matrix):
    ans = []
    for i in range(len(matrix)):
        row = []
        for j in range(len(matrix[i])):
            # (i + j) 为奇数的位置取负
            if (i + j) % 2 == 1:
                row.append(-matrix[i][j])
            else:
                row.append(matrix[i][j])
        ans.append(row)
    return ans`,
      idea: ["棋盘色的判据就是行号加列号的奇偶性。", "对每个格子算一次 `(i + j) % 2`，是 1 就取负，是 0 就保留。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "奇偶染色"
    },

    /* ---------------- 21. 每行变成行内前缀和 ---------------- */
    {
      id: "mxr-row-prefix",
      title: "每行变成行内前缀和",
      difficulty: "中等",
      fn: "mxr_row_prefix",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵。请把每一行都改成它的**前缀和**：新矩阵中 `result[i][j]` 等于原矩阵第 `i` 行前 `j + 1` 个元素之和。返回这个新矩阵，形状不变。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["第一行 1、2、3 的前缀和是 1、3、6；第二行 4、5、6 是 4、9、15。", "单行 [1, -1] 的前缀和是 1、0。", "只有一个元素 5 时前缀和就是 5。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2, 3], [4, 5, 6]]],
        [[[5]]],
        [[[1, -1], [2, -2]]],
        [[[1, 2], [3, 4]]],
        [[[-3, 4, -5]]]
      ],
      cpp: `vector<vector<int>> mxr_row_prefix(vector<vector<int>>& matrix) {
    vector<vector<int>> ans;
    for (int i = 0; i < (int)matrix.size(); i++) {
        vector<int> row;
        int run = 0;
        for (int j = 0; j < (int)matrix[i].size(); j++) {
            run += matrix[i][j];     // 累加当前行前面所有元素（含自己）
            row.push_back(run);
        }
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mxr_row_prefix(matrix):
    ans = []
    for i in range(len(matrix)):
        row = []
        run = 0
        for j in range(len(matrix[i])):
            run += matrix[i][j]      # 累加当前行前面所有元素（含自己）
            row.append(run)
        ans.append(row)
    return ans`,
      idea: ["每一行单独处理，互不影响。", "用一个累加变量在行内一路往后加，每加一个元素就是这一位的前缀和。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "行内累加"
    },

    /* ---------------- 22. 把下三角元素复制到上三角 ---------------- */
    {
      id: "mxr-mirror-lower-to-upper",
      title: "把下三角元素复制到上三角",
      difficulty: "中等",
      fn: "mxr_mirror_lower_to_upper",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个 `n x n` 的整数方阵 `matrix`，把主对角线**左下方**的元素复制到右上方的对称位置：对每个 `i > j`，令 `result[i][j] = matrix[i][j]`，并令 `result[j][i] = matrix[i][j]`。主对角线元素保持不变。返回修改后的矩阵。",
      constraints: ["1 <= n <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["左下角的 3 被复制到右上角，得到 [[1, 3], [3, 4]]。", "3x3 矩阵左下角的 4、7、8 分别复制到右上角，得到 [[1, 4, 7], [4, 5, 8], [7, 8, 9]]。", "只有一个元素时没有下三角，原样返回。"],
      gen: function (r, i) {
        const n = r.int(1, 8);
        return [r.matrix(n, n, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
        [[[7]]],
        [[[1, 0], [0, 1]]],
        [[[0, 0], [0, 0]]]
      ],
      cpp: `vector<vector<int>> mxr_mirror_lower_to_upper(vector<vector<int>>& matrix) {
    int n = (int)matrix.size();
    // 逐行复制，读的一直是原矩阵，写的是副本
    vector<vector<int>> ans;
    for (int i = 0; i < n; i++) {
        vector<int> row;
        for (int j = 0; j < n; j++) row.push_back(matrix[i][j]);
        ans.push_back(row);
    }
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++) {
            // 把左下方的值写到右上方的对称位置，左下方自己不变
            ans[j][i] = matrix[i][j];
        }
    }
    return ans;
}`,
      py: `def mxr_mirror_lower_to_upper(matrix):
    n = len(matrix)
    ans = []
    for i in range(n):
        row = []
        for j in range(n):
            row.append(matrix[i][j])
        ans.append(row)
    for i in range(n):
        for j in range(i):
            # 把左下方的值写到右上方的对称位置，左下方自己不变
            ans[j][i] = matrix[i][j]
    return ans`,
      idea: ["主对角线以下的区域满足 `i > j`，把它镜像到 `(j, i)` 就落到了主对角线以上。", "先复制一份矩阵，再对每个 `i > j` 执行 `ans[j][i] = matrix[i][j]`。", "读的始终是原矩阵，所以不会因为写了一半而读到被覆盖的值。"],
      time: "O(n^2)",
      space: "O(n^2)",
      methodName: "下三角镜像"
    },

    /* ---------------- 23. 主对角线元素统一加上k ---------------- */
    {
      id: "mxr-add-diag-k",
      title: "主对角线元素统一加上k",
      difficulty: "简单",
      fn: "mxr_add_diag_k",
      params: [["matrix", "int[][]"], ["k", "int"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个 `n x n` 的整数方阵 `matrix` 和一个整数 `k`，把**主对角线**（从左上角到右下角）上的每个元素都加上 `k`，其余元素不变，返回修改后的矩阵。",
      constraints: ["1 <= n <= 8", "-20 <= matrix[i][j] <= 20", "-20 <= k <= 20"],
      notes: ["主对角线上的 1 和 4 各加 10，得到 [[11, 2], [3, 14]]。", "k = 0 时矩阵不变。", "单个元素 5 加上 -5 变成 0。"],
      gen: function (r, i) {
        const n = r.int(1, 8);
        return [r.matrix(n, n, -20, 20), r.int(-20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]], 10],
        [[[1, 2], [3, 4]], 0],
        [[[5]], -5],
        [[[1, 0], [0, 1]], 1],
        [[[-1, 2], [3, -4]], 2]
      ],
      cpp: `vector<vector<int>> mxr_add_diag_k(vector<vector<int>>& matrix, int k) {
    int n = (int)matrix.size();
    // 逐行复制出新矩阵
    vector<vector<int>> ans;
    for (int i = 0; i < n; i++) {
        vector<int> row;
        for (int j = 0; j < n; j++) row.push_back(matrix[i][j]);
        ans.push_back(row);
    }
    // 主对角线上行列下标相等，只有这 n 个位置需要加 k
    for (int i = 0; i < n; i++) ans[i][i] += k;
    return ans;
}`,
      py: `def mxr_add_diag_k(matrix, k):
    n = len(matrix)
    ans = []
    for i in range(n):
        row = []
        for j in range(n):
            row.append(matrix[i][j])
        ans.append(row)
    # 主对角线上行列下标相等，只有这 n 个位置需要加 k
    for i in range(n):
        ans[i][i] += k
    return ans`,
      idea: ["主对角线上的位置都满足行下标等于列下标。", "复制一份矩阵，然后只对 `(i, i)` 这些位置加上 `k` 即可。"],
      time: "O(n^2)",
      space: "O(n^2)",
      methodName: "只改对角线"
    },

    /* ---------------- 24. 判断矩阵是否关于副对角线对称 ---------------- */
    {
      id: "mxr-symmetric-anti-diag",
      title: "判断矩阵是否关于副对角线对称",
      difficulty: "中等",
      fn: "mxr_symmetric_anti_diag",
      params: [["matrix", "int[][]"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个 `n x n` 的整数方阵 `matrix`，判断它是否**关于副对角线对称**：也就是对每个位置 `(i, j)`，都有 `matrix[i][j] == matrix[n - 1 - j][n - 1 - i]`。对称返回 `true`，否则返回 `false`。",
      constraints: ["1 <= n <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["(0, 0) 与 (1, 1) 都是 1，(0, 1) 和 (1, 0) 都在副对角线上，整体对称，返回 true。", "3x3 矩阵里 (0, 0) 是 1、(2, 2) 是 9，不对称，返回 false。", "只有一个元素时它自己和自己相等，返回 true。"],
      gen: function (r, i) {
        const n = r.int(1, 8);
        const m = r.matrix(n, n, -5, 5);
        if (i % 3 === 0) {
          for (let a = 0; a < n; a++) {
            for (let b = 0; b < n; b++) m[n - 1 - b][n - 1 - a] = m[a][b];
          }
        }
        return [m];
      },
      edges: [
        [[[1, 2], [2, 1]]],
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
        [[[7]]],
        [[[1, 2], [3, 4]]],
        [[[0, -1], [-1, 0]]]
      ],
      cpp: `bool mxr_symmetric_anti_diag(vector<vector<int>>& matrix) {
    int n = (int)matrix.size();
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            // 关于副对角线对称的位置是 (n-1-j, n-1-i)
            if (matrix[i][j] != matrix[n - 1 - j][n - 1 - i]) return false;
        }
    }
    return true;
}`,
      py: `def mxr_symmetric_anti_diag(matrix):
    n = len(matrix)
    for i in range(n):
        for j in range(n):
            # 关于副对角线对称的位置是 (n-1-j, n-1-i)
            if matrix[i][j] != matrix[n - 1 - j][n - 1 - i]:
                return False
    return True`,
      idea: ["沿副对角线翻折时，位置 `(i, j)` 会落在 `(n-1-j, n-1-i)`。", "逐对检查这两个位置的值是否相等，一旦发现不等就立刻返回 `false`。", "全部检查完都相等，说明矩阵关于副对角线对称。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "逐对校验"
    },

    /* ---------------- 25. 判断矩阵是否关于中心对称 ---------------- */
    {
      id: "mxr-symmetric-center",
      title: "判断矩阵是否关于中心对称",
      difficulty: "中等",
      fn: "mxr_symmetric_center",
      params: [["matrix", "int[][]"]],
      ret: "bool",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵，判断它是否**关于中心对称**：也就是把矩阵旋转 180 度后和原来完全相同，对每个位置 `(i, j)` 都要求 `matrix[i][j] == matrix[rows - 1 - i][cols - 1 - j]`。对称返回 `true`，否则返回 `false`。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["[[1, 2], [2, 1]] 旋转 180 度还是自己，返回 true。", "3x3 矩阵中心是 5，但 (0, 0) 是 1、(2, 2) 是 9，不对称，返回 false。", "只有一个元素时一定关于中心对称，返回 true。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        const m = r.matrix(rows, cols, -5, 5);
        if (i % 3 === 0) {
          for (let a = 0; a < rows; a++) {
            for (let b = 0; b < cols; b++) m[rows - 1 - a][cols - 1 - b] = m[a][b];
          }
        }
        return [m];
      },
      edges: [
        [[[1, 2], [2, 1]]],
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
        [[[7]]],
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3], [4, 5, 6]]]
      ],
      cpp: `bool mxr_symmetric_center(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            // 中心对称的位置就是行列都取反方向
            if (matrix[i][j] != matrix[rows - 1 - i][cols - 1 - j]) return false;
        }
    }
    return true;
}`,
      py: `def mxr_symmetric_center(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    for i in range(rows):
        for j in range(cols):
            # 中心对称的位置就是行列都取反方向
            if matrix[i][j] != matrix[rows - 1 - i][cols - 1 - j]:
                return False
    return True`,
      idea: ["关于中心对称等价于「旋转 180 度不变」，位置映射是 `(i, j) -> (rows-1-i, cols-1-j)`。", "逐对比较对称的两个位置，发现不等就直接返回 `false`。", "全部检查通过就返回 `true`；单个元素的矩阵必然对称。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "中心对称校验"
    }
  ]
};
