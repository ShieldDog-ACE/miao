/* 喵站 · 题库 spec · 矩阵基础 25 题
 *
 * 覆盖：行列和 / 转置 / 旋转 / 对角线 / 螺旋 / 边界 / 原地修改 / 杨辉三角 / 矩阵置零。
 * 出题口径见 dev/tools/bank/README.md，写完后用 check.js 反复自检到全绿。
 */
module.exports = {
  topic: "矩阵",
  problems: [
    /* ---------------- 1. 行和 ---------------- */
    {
      id: "mx-row-sums",
      title: "逐行求矩阵元素和",
      difficulty: "简单",
      fn: "matrix_row_sums",
      params: [["mat", "int[][]"]],
      ret: "long long[]",
      cases: 48,
      intro: "给定一个整数矩阵 `mat`，返回一个数组，第 `k` 个元素是第 `k` 行所有数字之和。矩阵至少有 1 行 1 列。",
      constraints: ["1 <= rows, cols <= 12", "-10^9 <= mat[i][j] <= 10^9"],
      points: ["一行最多 12 个数，每个数最大 10^9，行和可能超过 int，C++ 请用 `long long` 累加。"],
      notes: ["第一行 1+2+3=6，第二行 4+5+6=15。", "只有一个元素时，行和就是它自己。", "全是 0 的行，和是 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mode = i % 4;
        if (mode === 0) return [r.matrix(rows, cols, -1000, 1000)];
        if (mode === 1) return [r.matrix(rows, cols, -5, 5)];
        if (mode === 2) return [r.matrix(rows, cols, -1000000000, 1000000000)];
        return [r.matrix(rows, cols, 0, 0)];
      },
      edges: [
        [[[1, 2, 3], [4, 5, 6]]],
        [[[7]]],
        [[[0, 0], [0, 0]]],
        [[[-1, -2], [3, 4]]],
        [[[1000000000, 1000000000, 1000000000]]]
      ],
      cpp: `vector<long long> matrix_row_sums(vector<vector<int>>& mat) {
    // 外层扫每一行，内层把这一行累加进 long long
    vector<long long> ans;
    for (int i = 0; i < (int)mat.size(); i++) {
        long long s = 0;
        for (int j = 0; j < (int)mat[i].size(); j++) s += mat[i][j];
        ans.push_back(s);
    }
    return ans;
}`,
      py: `def matrix_row_sums(mat):
    # 每一行单独累加，按行顺序收集
    ans = []
    for row in mat:
        s = 0
        for x in row:
            s += x
        ans.append(s)
    return ans`,
      idea: ["逐行扫描矩阵，把当前行的元素全部加起来放进答案数组。"],
      time: "O(rows * cols)",
      space: "O(rows)",
      methodName: "逐行累加"
    },

    /* ---------------- 2. 列和 ---------------- */
    {
      id: "mx-col-sums",
      title: "逐列求矩阵元素和",
      difficulty: "简单",
      fn: "matrix_col_sums",
      params: [["mat", "int[][]"]],
      ret: "long long[]",
      cases: 48,
      intro: "给定一个整数矩阵 `mat`，返回一个长度为列数的数组，第 `j` 个元素是第 `j` 列所有数字之和。",
      constraints: ["1 <= rows, cols <= 12", "-10^9 <= mat[i][j] <= 10^9"],
      points: ["固定一列，从上往下累加即可；和可能超过 int，C++ 用 `long long`。"],
      notes: ["第一列 1+4=5，第二列 2+5=7，第三列 3+6=9。", "只有一个元素时，列和就是它自己。", "全 0 矩阵的每一列和都是 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mode = i % 4;
        if (mode === 0) return [r.matrix(rows, cols, -1000, 1000)];
        if (mode === 1) return [r.matrix(rows, cols, -5, 5)];
        if (mode === 2) return [r.matrix(rows, cols, -1000000000, 1000000000)];
        return [r.matrix(rows, cols, 0, 0)];
      },
      edges: [
        [[[1, 2, 3], [4, 5, 6]]],
        [[[7]]],
        [[[0, 0], [0, 0]]],
        [[[-1, -2], [3, 4]]],
        [[[1000000000], [1000000000]]]
      ],
      cpp: `vector<long long> matrix_col_sums(vector<vector<int>>& mat) {
    // 外层扫列，内层从上到下把这一列累加
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    vector<long long> ans;
    for (int j = 0; j < cols; j++) {
        long long s = 0;
        for (int i = 0; i < rows; i++) s += mat[i][j];
        ans.push_back(s);
    }
    return ans;
}`,
      py: `def matrix_col_sums(mat):
    # 外层扫列，内层从上到下累加这一列
    rows = len(mat)
    cols = len(mat[0])
    ans = []
    for j in range(cols):
        s = 0
        for i in range(rows):
            s += mat[i][j]
        ans.append(s)
    return ans`,
      idea: ["把外层循环换成列、内层循环换成行，就得到每一列的和。"],
      time: "O(rows * cols)",
      space: "O(cols)",
      methodName: "逐列累加"
    },

    /* ---------------- 3. 全部元素和 ---------------- */
    {
      id: "mx-matrix-total",
      title: "矩阵全部元素求和",
      difficulty: "简单",
      fn: "matrix_total_sum",
      params: [["mat", "int[][]"]],
      ret: "long long",
      cases: 48,
      intro: "给定一个整数矩阵 `mat`，返回它所有元素的总和。",
      constraints: ["1 <= rows, cols <= 12", "-10^9 <= mat[i][j] <= 10^9"],
      points: ["答案可能到 1.44 * 10^11，C++ 必须用 `long long`。"],
      notes: ["1+2+3+4 = 10。", "只有一个元素时，总和就是它自己。", "全 0 矩阵的总和是 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mode = i % 4;
        if (mode === 0) return [r.matrix(rows, cols, -1000, 1000)];
        if (mode === 1) return [r.matrix(rows, cols, -1000000000, 1000000000)];
        if (mode === 2) return [r.matrix(rows, cols, -3, 3)];
        return [r.matrix(rows, cols, 0, 0)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[7]]],
        [[[0, 0], [0, 0]]],
        [[[-1, -2], [3, 4]]],
        [[[1000000000, 1000000000], [1000000000, 1000000000]]]
      ],
      cpp: `long long matrix_total_sum(vector<vector<int>>& mat) {
    // 双层循环把每个元素都加进 long long 总和
    long long s = 0;
    for (int i = 0; i < (int)mat.size(); i++) {
        for (int j = 0; j < (int)mat[i].size(); j++) s += mat[i][j];
    }
    return s;
}`,
      py: `def matrix_total_sum(mat):
    # Python 整数不会溢出，逐个累加即可
    s = 0
    for row in mat:
        for x in row:
            s += x
    return s`,
      idea: ["把矩阵摊平成普通数组来看，做一次完整累加。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "双层遍历"
    },

    /* ---------------- 4. 每行最大值 ---------------- */
    {
      id: "mx-row-max",
      title: "求矩阵每行最大值",
      difficulty: "简单",
      fn: "row_max_values",
      params: [["mat", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数矩阵 `mat`，返回一个数组，第 `k` 个元素是第 `k` 行里的最大值。",
      constraints: ["1 <= rows, cols <= 12", "-10^9 <= mat[i][j] <= 10^9"],
      notes: ["第一行最大值是 5，第二行最大值是 9。", "只有一个元素时，答案就是它自己。", "全是负数时，取其中最大的那个。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mode = i % 4;
        if (mode === 0) return [r.matrix(rows, cols, -1000, 1000)];
        if (mode === 1) return [r.matrix(rows, cols, -1000, -1)];
        if (mode === 2) return [r.matrix(rows, cols, 0, 0)];
        return [r.matrix(rows, cols, -5, 5)];
      },
      edges: [
        [[[1, 5, 3], [9, 2, 8]]],
        [[[7]]],
        [[[-1, -5], [-3, -4]]],
        [[[0, 0], [0, 0]]],
        [[[5, 5, 5]]]
      ],
      cpp: `vector<int> row_max_values(vector<vector<int>>& mat) {
    // 每行用擂台法：先拿第一个元素当擂主，再逐个挑战
    vector<int> ans;
    for (int i = 0; i < (int)mat.size(); i++) {
        int best = mat[i][0];
        for (int j = 1; j < (int)mat[i].size(); j++) {
            if (mat[i][j] > best) best = mat[i][j];
        }
        ans.push_back(best);
    }
    return ans;
}`,
      py: `def row_max_values(mat):
    # 每行先取第一个元素，再和后面每个元素比较
    ans = []
    for row in mat:
        best = row[0]
        for j in range(1, len(row)):
            if row[j] > best:
                best = row[j]
        ans.append(best)
    return ans`,
      idea: ["对每一行独立跑一次擂台法，行与行之间互不影响。"],
      time: "O(rows * cols)",
      space: "O(rows)",
      methodName: "逐行擂台"
    },

    /* ---------------- 5. 每列最大值 ---------------- */
    {
      id: "mx-col-max",
      title: "求矩阵每列最大值",
      difficulty: "简单",
      fn: "col_max_values",
      params: [["mat", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数矩阵 `mat`，返回一个数组，第 `j` 个元素是第 `j` 列里的最大值。",
      constraints: ["1 <= rows, cols <= 12", "-10^9 <= mat[i][j] <= 10^9"],
      notes: ["三列的最大值分别是 9、5、8。", "只有一个元素时，答案就是它自己。", "负数列取其中最大的（最接近 0 的）。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mode = i % 4;
        if (mode === 0) return [r.matrix(rows, cols, -1000, 1000)];
        if (mode === 1) return [r.matrix(rows, cols, -1000, -1)];
        if (mode === 2) return [r.matrix(rows, cols, 0, 0)];
        return [r.matrix(rows, cols, -5, 5)];
      },
      edges: [
        [[[1, 5, 3], [9, 2, 8]]],
        [[[7]]],
        [[[-1, -5], [-3, -4]]],
        [[[0, 0], [0, 0]]],
        [[[5, 5, 5]]]
      ],
      cpp: `vector<int> col_max_values(vector<vector<int>>& mat) {
    // 每一列先取最上面的元素当擂主，再往下逐个比较
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    vector<int> ans;
    for (int j = 0; j < cols; j++) {
        int best = mat[0][j];
        for (int i = 1; i < rows; i++) {
            if (mat[i][j] > best) best = mat[i][j];
        }
        ans.push_back(best);
    }
    return ans;
}`,
      py: `def col_max_values(mat):
    # 逐列从上往下找最大值
    rows = len(mat)
    cols = len(mat[0])
    ans = []
    for j in range(cols):
        best = mat[0][j]
        for i in range(1, rows):
            if mat[i][j] > best:
                best = mat[i][j]
        ans.append(best)
    return ans`,
      idea: ["把擂台法搬到列方向上：固定列号，从上往下比较。"],
      time: "O(rows * cols)",
      space: "O(cols)",
      methodName: "逐列擂台"
    },

    /* ---------------- 6. 转置 ---------------- */
    {
      id: "mx-transpose",
      title: "矩阵转置",
      difficulty: "简单",
      fn: "transpose_matrix",
      params: [["mat", "int[][]"]],
      ret: "int[][]",
      cases: 40,
      intro: "给定一个 `rows x cols` 的整数矩阵 `mat`，返回它的转置矩阵：新矩阵是 `cols x rows`，新矩阵第 `i` 行第 `j` 列等于原矩阵第 `j` 行第 `i` 列。",
      constraints: ["1 <= rows, cols <= 12", "-1000 <= mat[i][j] <= 1000"],
      notes: ["2x3 的矩阵转置后是 3x2：第一列 [1,4] 变成第一行。", "1x1 矩阵转置后还是它自己。", "只有一行的矩阵转置后变成只有一列。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mode = i % 3;
        if (mode === 0) return [r.matrix(rows, cols, -1000, 1000)];
        if (mode === 1) return [r.matrix(rows, cols, -5, 5)];
        return [r.matrix(rows, cols, 0, 0)];
      },
      edges: [
        [[[1, 2, 3], [4, 5, 6]]],
        [[[7]]],
        [[[1, 2]]],
        [[[1], [2], [3]]],
        [[[1, 2], [3, 4]]]
      ],
      cpp: `vector<vector<int>> transpose_matrix(vector<vector<int>>& mat) {
    // 新矩阵的第 j 行就是原矩阵的第 j 列
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    vector<vector<int>> out;
    for (int j = 0; j < cols; j++) {
        vector<int> row;
        for (int i = 0; i < rows; i++) row.push_back(mat[i][j]);
        out.push_back(row);
    }
    return out;
}`,
      py: `def transpose_matrix(mat):
    # 依次把原矩阵的每一列当作新矩阵的一行
    rows = len(mat)
    cols = len(mat[0])
    out = []
    for j in range(cols):
        row = []
        for i in range(rows):
            row.append(mat[i][j])
        out.append(row)
    return out`,
      idea: ["行变列、列变行：新矩阵第 `j` 行收集原矩阵所有行的第 `j` 个元素。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "行列互换"
    },

    /* ---------------- 7. 顺时针旋转 90 度 ---------------- */
    {
      id: "mx-rotate-90",
      title: "矩阵顺时针旋转 90 度",
      difficulty: "中等",
      fn: "rotate_clockwise",
      params: [["mat", "int[][]"]],
      ret: "int[][]",
      cases: 40,
      intro: "给定一个 `rows x cols` 的整数矩阵 `mat`，返回它**顺时针旋转 90 度**后的矩阵（大小为 `cols x rows`）。",
      constraints: ["1 <= rows, cols <= 12", "-1000 <= mat[i][j] <= 1000"],
      notes: ["2x3 旋转后是 3x2：原矩阵最下面一行 [4,5,6] 变成新矩阵最左边一列的一部分。", "只有一个元素时旋转后不变。", "2x2 旋转后 1 到左上角、4 到右上角附近。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mode = i % 3;
        if (mode === 0) return [r.matrix(rows, cols, -1000, 1000)];
        if (mode === 1) return [r.matrix(rows, cols, -5, 5)];
        return [r.matrix(rows, cols, 0, 0)];
      },
      edges: [
        [[[1, 2, 3], [4, 5, 6]]],
        [[[7]]],
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
        [[[1, 2, 3]]]
      ],
      cpp: `vector<vector<int>> rotate_clockwise(vector<vector<int>>& mat) {
    // 原 (i, j) 顺时针转 90 度后落在新矩阵的 (j, rows-1-i)
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    vector<vector<int>> out;
    for (int k = 0; k < cols; k++) {
        vector<int> row;
        for (int t = 0; t < rows; t++) row.push_back(0);
        out.push_back(row);
    }
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) out[j][rows - 1 - i] = mat[i][j];
    }
    return out;
}`,
      py: `def rotate_clockwise(mat):
    # 原 (i, j) 转到新矩阵的 (j, rows-1-i)
    rows = len(mat)
    cols = len(mat[0])
    out = []
    for k in range(cols):
        out.append([0] * rows)
    for i in range(rows):
        for j in range(cols):
            out[j][rows - 1 - i] = mat[i][j]
    return out`,
      idea: ["先想清楚坐标变换：原矩阵最后一行变成新矩阵第一列，所以 `(i, j) -> (j, rows-1-i)`。", "按这个公式把每个元素搬到新位置即可。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "坐标映射"
    },

    /* ---------------- 8. 旋转 180 度 ---------------- */
    {
      id: "mx-rotate-180",
      title: "矩阵旋转 180 度",
      difficulty: "简单",
      fn: "rotate_half_turn",
      params: [["mat", "int[][]"]],
      ret: "int[][]",
      cases: 40,
      intro: "给定一个整数矩阵 `mat`，返回它旋转 180 度后的矩阵。旋转 180 度相当于先上下翻转、再左右翻转。",
      constraints: ["1 <= rows, cols <= 12", "-1000 <= mat[i][j] <= 1000"],
      notes: ["1 和 4 互换、2 和 3 互换，得到 [[4,3],[2,1]]。", "只有一个元素时旋转后不变。", "只有一行时旋转 180 度就是把它反转。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mode = i % 3;
        if (mode === 0) return [r.matrix(rows, cols, -1000, 1000)];
        if (mode === 1) return [r.matrix(rows, cols, -5, 5)];
        return [r.matrix(rows, cols, 0, 0)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[7]]],
        [[[1, 2, 3]]],
        [[[1], [2]]],
        [[[1, 2, 3], [4, 5, 6]]]
      ],
      cpp: `vector<vector<int>> rotate_half_turn(vector<vector<int>>& mat) {
    // 旋转 180 度：原 (i, j) 到新矩阵的 (rows-1-i, cols-1-j)
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    vector<vector<int>> out;
    for (int i = 0; i < rows; i++) {
        vector<int> row;
        for (int j = 0; j < cols; j++) row.push_back(mat[rows - 1 - i][cols - 1 - j]);
        out.push_back(row);
    }
    return out;
}`,
      py: `def rotate_half_turn(mat):
    # 行、列下标都取反：out[i][j] = mat[rows-1-i][cols-1-j]
    rows = len(mat)
    cols = len(mat[0])
    out = []
    for i in range(rows):
        row = []
        for j in range(cols):
            row.append(mat[rows - 1 - i][cols - 1 - j])
        out.append(row)
    return out`,
      idea: ["旋转 180 度后，原来的左上角跑到右下角：`(i, j) -> (rows-1-i, cols-1-j)`。", "直接按公式生成新矩阵，不改变原矩阵。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "坐标映射"
    },

    /* ---------------- 9. 上下翻转 ---------------- */
    {
      id: "mx-flip-vertical",
      title: "矩阵上下翻转",
      difficulty: "简单",
      fn: "flip_up_down",
      params: [["mat", "int[][]"]],
      ret: "int[][]",
      cases: 40,
      intro: "给定一个整数矩阵 `mat`，把它的行顺序完全倒过来（第一行和最后一行交换，依此类推），返回翻转后的矩阵。",
      constraints: ["1 <= rows, cols <= 12", "-1000 <= mat[i][j] <= 1000"],
      notes: ["第一行 [1,2] 和最后一行 [3,4] 互换。", "只有一个元素时翻转后不变。", "只有一行时，上下翻转后保持不变。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mode = i % 3;
        if (mode === 0) return [r.matrix(rows, cols, -1000, 1000)];
        if (mode === 1) return [r.matrix(rows, cols, -5, 5)];
        return [r.matrix(rows, cols, 0, 0)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[7]]],
        [[[1, 2, 3]]],
        [[[1], [2], [3]]],
        [[[1, 2, 3], [4, 5, 6]]]
      ],
      cpp: `vector<vector<int>> flip_up_down(vector<vector<int>>& mat) {
    // 新矩阵第 i 行直接取原矩阵第 rows-1-i 行
    int rows = (int)mat.size();
    vector<vector<int>> out;
    for (int i = 0; i < rows; i++) {
        vector<int> row;
        for (int j = 0; j < (int)mat[i].size(); j++) row.push_back(mat[rows - 1 - i][j]);
        out.push_back(row);
    }
    return out;
}`,
      py: `def flip_up_down(mat):
    # 行顺序整体倒过来，每行内部不动
    out = []
    for i in range(len(mat)):
        out.append(mat[len(mat) - 1 - i][:])
    return out`,
      idea: ["只要把行的顺序倒过来，每行内部的元素顺序保持不变。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "行序反转"
    },

    /* ---------------- 10. 左右翻转 ---------------- */
    {
      id: "mx-flip-horizontal",
      title: "矩阵左右翻转",
      difficulty: "简单",
      fn: "flip_left_right",
      params: [["mat", "int[][]"]],
      ret: "int[][]",
      cases: 40,
      intro: "给定一个整数矩阵 `mat`，把每一行内部的元素顺序倒过来（像照镜子），返回翻转后的矩阵。",
      constraints: ["1 <= rows, cols <= 12", "-1000 <= mat[i][j] <= 1000"],
      notes: ["每一行都反转：第一行变成 [3,2,1]。", "只有一个元素时翻转后不变。", "只有一列时，左右翻转后保持不变。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mode = i % 3;
        if (mode === 0) return [r.matrix(rows, cols, -1000, 1000)];
        if (mode === 1) return [r.matrix(rows, cols, -5, 5)];
        return [r.matrix(rows, cols, 0, 0)];
      },
      edges: [
        [[[1, 2, 3], [4, 5, 6]]],
        [[[7]]],
        [[[1, 2]]],
        [[[1], [2]]],
        [[[1, 2], [3, 4]]]
      ],
      cpp: `vector<vector<int>> flip_left_right(vector<vector<int>>& mat) {
    // 逐行把元素反着放进新行
    vector<vector<int>> out;
    for (int i = 0; i < (int)mat.size(); i++) {
        vector<int> row;
        for (int j = (int)mat[i].size() - 1; j >= 0; j--) row.push_back(mat[i][j]);
        out.push_back(row);
    }
    return out;
}`,
      py: `def flip_left_right(mat):
    # 每一行各自反转
    out = []
    for row in mat:
        out.append(row[::-1])
    return out`,
      idea: ["逐行处理：把这一行的元素从右往左拷进新行。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "逐行反转"
    },

    /* ---------------- 11. 主对角线和 ---------------- */
    {
      id: "mx-main-diagonal-sum",
      title: "主对角线元素之和",
      difficulty: "简单",
      fn: "main_diagonal_sum",
      params: [["mat", "int[][]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个 `n x n` 的整数方阵 `mat`，返回主对角线（从左上到右下，即 `mat[i][i]`）上所有元素之和。",
      constraints: ["1 <= n <= 12", "-10^9 <= mat[i][j] <= 10^9"],
      points: ["只有方阵才有主对角线；和可能超过 int，C++ 用 `long long`。"],
      notes: ["主对角线是 1 和 4，和是 5。", "只有一个元素时，答案就是它自己。", "主对角线 1+5+9 = 15。"],
      gen: function (r, i) {
        const n = r.int(1, 12);
        const mode = i % 3;
        if (mode === 0) return [r.matrix(n, n, -1000000000, 1000000000)];
        if (mode === 1) return [r.matrix(n, n, -1000, 1000)];
        return [r.matrix(n, n, 0, 0)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[7]]],
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
        [[[-1, -2], [-3, -4]]],
        [[[1000000000, 0], [0, 1000000000]]]
      ],
      cpp: `long long main_diagonal_sum(vector<vector<int>>& mat) {
    // 主对角线元素满足行号等于列号
    long long s = 0;
    for (int i = 0; i < (int)mat.size(); i++) s += mat[i][i];
    return s;
}`,
      py: `def main_diagonal_sum(mat):
    # 主对角线就是 mat[i][i]
    s = 0
    for i in range(len(mat)):
        s += mat[i][i]
    return s`,
      idea: ["主对角线的特征是行号等于列号，一次循环取 `mat[i][i]` 累加即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },

    /* ---------------- 12. 副对角线和 ---------------- */
    {
      id: "mx-anti-diagonal-sum",
      title: "副对角线元素之和",
      difficulty: "简单",
      fn: "anti_diagonal_sum",
      params: [["mat", "int[][]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个 `n x n` 的整数方阵 `mat`，返回副对角线（从右上到左下，即 `mat[i][n-1-i]`）上所有元素之和。",
      constraints: ["1 <= n <= 12", "-10^9 <= mat[i][j] <= 10^9"],
      notes: ["副对角线是 2 和 3，和是 5。", "只有一个元素时，副对角线就是它自己。", "副对角线 3+5+7 = 15。"],
      gen: function (r, i) {
        const n = r.int(1, 12);
        const mode = i % 3;
        if (mode === 0) return [r.matrix(n, n, -1000000000, 1000000000)];
        if (mode === 1) return [r.matrix(n, n, -1000, 1000)];
        return [r.matrix(n, n, 0, 0)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[7]]],
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
        [[[-1, -2], [-3, -4]]],
        [[[0, 1000000000], [1000000000, 0]]]
      ],
      cpp: `long long anti_diagonal_sum(vector<vector<int>>& mat) {
    // 副对角线满足 行号 + 列号 = n-1
    int n = (int)mat.size();
    long long s = 0;
    for (int i = 0; i < n; i++) s += mat[i][n - 1 - i];
    return s;
}`,
      py: `def anti_diagonal_sum(mat):
    # 副对角线满足 i + j = n - 1
    n = len(mat)
    s = 0
    for i in range(n):
        s += mat[i][n - 1 - i]
    return s`,
      idea: ["副对角线的列号等于 `n-1-行号`，顺着行号累加即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },

    /* ---------------- 13. 对角线遍历 ---------------- */
    {
      id: "mx-diagonal-order",
      title: "矩阵对角线遍历",
      difficulty: "中等",
      fn: "diagonal_order",
      params: [["mat", "int[][]"]],
      ret: "int[]",
      cases: 40,
      intro: "按之字形顺序遍历矩阵：从左上角 `(0,0)` 出发，先沿右上方向走，走到边界后转向左下方向，如此交替，直到所有元素都被访问。返回遍历到的元素序列。",
      constraints: ["1 <= rows, cols <= 12", "-1000 <= mat[i][j] <= 1000"],
      points: ["关键是每一步走完再判断下一步该往哪拐：右上走不通就改成往下或往右，左下同理。"],
      notes: ["遍历顺序是 1、2、4、5、3、6。", "只有一个元素时，结果就是它自己。", "2x2 的遍历顺序正好是 1、2、3、4。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mode = i % 3;
        if (mode === 0) return [r.matrix(rows, cols, -1000, 1000)];
        if (mode === 1) return [r.matrix(rows, cols, -5, 5)];
        return [r.matrix(rows, cols, 0, 0)];
      },
      edges: [
        [[[1, 2, 3], [4, 5, 6]]],
        [[[7]]],
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3, 4]]],
        [[[1], [2], [3]]]
      ],
      cpp: `vector<int> diagonal_order(vector<vector<int>>& mat) {
    // 从 (0,0) 出发，先右上再左下交替；走完一步后判断下一步该拐向哪里
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    vector<int> ans;
    int i = 0, j = 0;
    bool up = true;
    for (int k = 0; k < rows * cols; k++) {
        ans.push_back(mat[i][j]);
        if (up) {
            if (j + 1 < cols) {
                j++;
                if (i > 0) i--;
                else up = false;
            } else {
                i++;
                up = false;
            }
        } else {
            if (i + 1 < rows) {
                i++;
                if (j > 0) j--;
                else up = true;
            } else {
                j++;
                up = true;
            }
        }
    }
    return ans;
}`,
      py: `def diagonal_order(mat):
    # 先右上、再左下交替；每一步走完再判断下一步方向
    rows = len(mat)
    cols = len(mat[0])
    ans = []
    i = 0
    j = 0
    up = True
    for k in range(rows * cols):
        ans.append(mat[i][j])
        if up:
            if j + 1 < cols:
                j += 1
                if i > 0:
                    i -= 1
                else:
                    up = False
            else:
                i += 1
                up = False
        else:
            if i + 1 < rows:
                i += 1
                if j > 0:
                    j -= 1
                else:
                    up = True
            else:
                j += 1
                up = True
    return ans`,
      idea: ["维护当前坐标和方向（右上 / 左下），每访问一个格子后尝试按当前方向走一步。", "若沿当前方向走不通，就贴着边界拐到下一条对角线，并翻转方向。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "模拟走位"
    },

    /* ---------------- 14. 螺旋遍历 ---------------- */
    {
      id: "mx-spiral-order",
      title: "矩阵螺旋遍历",
      difficulty: "中等",
      fn: "spiral_order",
      params: [["mat", "int[][]"]],
      ret: "int[]",
      cases: 40,
      intro: "从矩阵左上角出发，按顺时针螺旋顺序（向右、向下、向左、向上，一圈圈由外向内）访问所有元素，返回访问顺序组成的数组。",
      constraints: ["1 <= rows, cols <= 12", "-1000 <= mat[i][j] <= 1000"],
      points: ["用四个边界 `top / bottom / left / right` 表示还没访问的矩形区域，每走完一条边就收缩对应的边界。"],
      notes: ["从外圈走到内圈：1、2、3、6、9、8、7、4，最后是中心的 5。", "只有一个元素时直接返回它。", "只有一行时就是从左到右。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mode = i % 3;
        if (mode === 0) return [r.matrix(rows, cols, -1000, 1000)];
        if (mode === 1) return [r.matrix(rows, cols, -5, 5)];
        return [r.matrix(rows, cols, 0, 0)];
      },
      edges: [
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
        [[[7]]],
        [[[1, 2, 3]]],
        [[[1], [2], [3]]],
        [[[1, 2], [3, 4]]]
      ],
      cpp: `vector<int> spiral_order(vector<vector<int>>& mat) {
    // 维护四条边界，每走完一条边就收缩边界
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    vector<int> ans;
    int top = 0, bottom = rows - 1, left = 0, right = cols - 1;
    while (top <= bottom && left <= right) {
        for (int j = left; j <= right; j++) ans.push_back(mat[top][j]);
        top++;
        for (int i = top; i <= bottom; i++) ans.push_back(mat[i][right]);
        right--;
        if (top <= bottom) {
            for (int j = right; j >= left; j--) ans.push_back(mat[bottom][j]);
            bottom--;
        }
        if (left <= right) {
            for (int i = bottom; i >= top; i--) ans.push_back(mat[i][left]);
            left++;
        }
    }
    return ans;
}`,
      py: `def spiral_order(mat):
    # 四条边界向里收缩
    rows = len(mat)
    cols = len(mat[0])
    ans = []
    top = 0
    bottom = rows - 1
    left = 0
    right = cols - 1
    while top <= bottom and left <= right:
        for j in range(left, right + 1):
            ans.append(mat[top][j])
        top += 1
        for i in range(top, bottom + 1):
            ans.append(mat[i][right])
        right -= 1
        if top <= bottom:
            j = right
            while j >= left:
                ans.append(mat[bottom][j])
                j -= 1
            bottom -= 1
        if left <= right:
            i = bottom
            while i >= top:
                ans.append(mat[i][left])
                i -= 1
            left += 1
    return ans`,
      idea: ["把未访问区域看成一个矩形，四条边界分别记录上、下、左、右。", "依次走完上边、右边、下边、左边，每走完一条就把边界向内收一格，直到矩形为空。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "边界收缩"
    },

    /* ---------------- 15. 螺旋填充 ---------------- */
    {
      id: "mx-spiral-fill",
      title: "螺旋填充矩阵",
      difficulty: "中等",
      fn: "build_spiral_matrix",
      params: [["rows", "int"], ["cols", "int"]],
      ret: "int[][]",
      cases: 40,
      intro: "给定行数 `rows` 和列数 `cols`，构造一个 `rows x cols` 的矩阵，并把 `1` 到 `rows*cols` 这些数字按顺时针螺旋顺序从左上角开始依次填入，返回这个矩阵。",
      constraints: ["1 <= rows, cols <= 12"],
      points: ["和第 14 题的螺旋遍历相反：这次是沿着螺旋路径往格子里写数字。"],
      notes: ["3x3 螺旋填充后是 [[1,2,3],[8,9,4],[7,6,5]]。", "只有一行时从左到右填。", "只有一列时从上到下填。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        return [rows, cols];
      },
      edges: [
        [3, 3],
        [1, 4],
        [4, 1],
        [2, 3],
        [5, 5]
      ],
      cpp: `vector<vector<int>> build_spiral_matrix(int rows, int cols) {
    // 先开好 rows x cols 的全 0 矩阵，再沿螺旋路径写入 1, 2, 3...
    vector<vector<int>> out;
    for (int i = 0; i < rows; i++) {
        vector<int> row;
        for (int j = 0; j < cols; j++) row.push_back(0);
        out.push_back(row);
    }
    int top = 0, bottom = rows - 1, left = 0, right = cols - 1;
    int v = 1;
    while (top <= bottom && left <= right) {
        for (int j = left; j <= right; j++) out[top][j] = v++;
        top++;
        for (int i = top; i <= bottom; i++) out[i][right] = v++;
        right--;
        if (top <= bottom) {
            for (int j = right; j >= left; j--) out[bottom][j] = v++;
            bottom--;
        }
        if (left <= right) {
            for (int i = bottom; i >= top; i--) out[i][left] = v++;
            left++;
        }
    }
    return out;
}`,
      py: `def build_spiral_matrix(rows, cols):
    # 先建全 0 矩阵，再沿螺旋路径填入 1..rows*cols
    out = []
    for i in range(rows):
        out.append([0] * cols)
    top = 0
    bottom = rows - 1
    left = 0
    right = cols - 1
    v = 1
    while top <= bottom and left <= right:
        for j in range(left, right + 1):
            out[top][j] = v
            v += 1
        top += 1
        for i in range(top, bottom + 1):
            out[i][right] = v
            v += 1
        right -= 1
        if top <= bottom:
            j = right
            while j >= left:
                out[bottom][j] = v
                v += 1
                j -= 1
            bottom -= 1
        if left <= right:
            i = bottom
            while i >= top:
                out[i][left] = v
                v += 1
                i -= 1
            left += 1
    return out`,
      idea: ["创建一个全 0 矩阵，用与螺旋遍历相同的「上、右、下、左」边界收缩路径。", "路径上的每个格子依次写入递增的数字，填满即得答案。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "螺旋填数"
    },

    /* ---------------- 16. 边界遍历 ---------------- */
    {
      id: "mx-boundary-walk",
      title: "矩阵边界遍历",
      difficulty: "中等",
      fn: "boundary_walk",
      params: [["mat", "int[][]"]],
      ret: "int[]",
      cases: 40,
      intro: "只遍历矩阵最外圈的边界元素，从左上角开始顺时针绕一圈：先走顶行（从左到右），再走右列（从上到下），再走底行（从右到左），最后走左列（从下到上）。返回遍历到的元素序列，内圈元素不参与。",
      constraints: ["1 <= rows, cols <= 12", "-1000 <= mat[i][j] <= 1000"],
      points: ["注意只有一行或只有一列时不要重复输出角上的元素。"],
      notes: ["最外圈依次是 1、2、3、6、9、8、7、4，中间的 5 不算。", "只有一个元素时就是它自己。", "只有一行时边界就是整行。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mode = i % 3;
        if (mode === 0) return [r.matrix(rows, cols, -1000, 1000)];
        if (mode === 1) return [r.matrix(rows, cols, -5, 5)];
        return [r.matrix(rows, cols, 0, 0)];
      },
      edges: [
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
        [[[7]]],
        [[[1, 2, 3]]],
        [[[1], [2], [3]]],
        [[[1, 2], [3, 4]]]
      ],
      cpp: `vector<int> boundary_walk(vector<vector<int>>& mat) {
    // 依次走顶行、右列、底行、左列；只有一行/一列时用条件避免重复
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    vector<int> ans;
    int top = 0, bottom = rows - 1, left = 0, right = cols - 1;
    for (int j = left; j <= right; j++) ans.push_back(mat[top][j]);
    for (int i = top + 1; i <= bottom; i++) ans.push_back(mat[i][right]);
    if (top < bottom) {
        for (int j = right - 1; j >= left; j--) ans.push_back(mat[bottom][j]);
    }
    if (left < right) {
        for (int i = bottom - 1; i > top; i--) ans.push_back(mat[i][left]);
    }
    return ans;
}`,
      py: `def boundary_walk(mat):
    # 顶行 -> 右列 -> 底行 -> 左列，一圈只为最外层
    rows = len(mat)
    cols = len(mat[0])
    ans = []
    top = 0
    bottom = rows - 1
    left = 0
    right = cols - 1
    for j in range(left, right + 1):
        ans.append(mat[top][j])
    for i in range(top + 1, bottom + 1):
        ans.append(mat[i][right])
    if top < bottom:
        j = right - 1
        while j >= left:
            ans.append(mat[bottom][j])
            j -= 1
    if left < right:
        i = bottom - 1
        while i > top:
            ans.append(mat[i][left])
            i -= 1
    return ans`,
      idea: ["按「顶行、右列、底行、左列」的顺序各走一遍，就绕完了最外圈。", "单行或单列要额外判断，否则角上的元素会被重复访问。"],
      time: "O(rows + cols)",
      space: "O(1)",
      methodName: "顺时针一圈"
    },

    /* ---------------- 17. 矩阵置零 ---------------- */
    {
      id: "mx-set-zeroes",
      title: "矩阵置零",
      difficulty: "中等",
      fn: "set_matrix_zeroes",
      params: [["mat", "int[][]"]],
      ret: "int[][]",
      cases: 40,
      intro: "给定一个整数矩阵 `mat`，如果某个元素等于 `0`，就把**它所在的整行和整列**都置为 `0`。返回处理后的新矩阵。注意：置零要基于原始矩阵里的 0 来判断，不能边改边影响判断。",
      constraints: ["1 <= rows, cols <= 12", "-1000 <= mat[i][j] <= 1000"],
      points: ["先扫一遍记录哪些行、哪些列需要清零，再统一生成结果，才不会把新产生的 0 误当成原矩阵的 0。"],
      notes: ["原矩阵的 0 在第 2 行第 1 列，所以第 2 行和第 1 列全变 0。", "只有 0 的矩阵置零后还是全 0。", "没有 0 的矩阵保持不变。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const m = r.matrix(rows, cols, -1000, 1000);
        for (let a = 0; a < rows; a++) {
            for (let b = 0; b < cols; b++) {
                if (r.next() < 0.2) m[a][b] = 0;
            }
        }
        return [m];
      },
      edges: [
        [[[1, 2], [0, 4]]],
        [[[0]]],
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3], [4, 0, 6]]],
        [[[0, 1, 2], [3, 4, 5], [6, 7, 0]]]
      ],
      cpp: `vector<vector<int>> set_matrix_zeroes(vector<vector<int>>& mat) {
    // 第一遍只记录：哪些行、哪些列含 0
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    vector<int> zeroRow, zeroCol;
    for (int i = 0; i < rows; i++) zeroRow.push_back(0);
    for (int j = 0; j < cols; j++) zeroCol.push_back(0);
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (mat[i][j] == 0) {
                zeroRow[i] = 1;
                zeroCol[j] = 1;
            }
        }
    }
    // 第二遍按标记生成新矩阵
    vector<vector<int>> out;
    for (int i = 0; i < rows; i++) {
        vector<int> row;
        for (int j = 0; j < cols; j++) {
            if (zeroRow[i] == 1 || zeroCol[j] == 1) row.push_back(0);
            else row.push_back(mat[i][j]);
        }
        out.push_back(row);
    }
    return out;
}`,
      py: `def set_matrix_zeroes(mat):
    # 先记录含 0 的行和列，再统一置零，避免边改边判断
    rows = len(mat)
    cols = len(mat[0])
    zero_row = [False] * rows
    zero_col = [False] * cols
    for i in range(rows):
        for j in range(cols):
            if mat[i][j] == 0:
                zero_row[i] = True
                zero_col[j] = True
    out = []
    for i in range(rows):
        row = []
        for j in range(cols):
            if zero_row[i] or zero_col[j]:
                row.append(0)
            else:
                row.append(mat[i][j])
        out.append(row)
    return out`,
      idea: ["第一遍遍历：只记录「哪些行含 0」「哪些列含 0」，不修改矩阵。", "第二遍根据这两份标记生成新矩阵：行或列被标记，就填 0。"],
      time: "O(rows * cols)",
      space: "O(rows + cols)",
      methodName: "先行列标记"
    },

    /* ---------------- 18. 负数置零 ---------------- */
    {
      id: "mx-negatives-to-zero",
      title: "负数元素置零",
      difficulty: "简单",
      fn: "negatives_to_zero",
      params: [["mat", "int[][]"]],
      ret: "int[][]",
      cases: 40,
      intro: "给定一个整数矩阵 `mat`，把其中所有**负数**就地改成 `0`（原地修改），返回修改后的矩阵。",
      constraints: ["1 <= rows, cols <= 12", "-1000 <= mat[i][j] <= 1000"],
      points: ["题目要求原地修改：直接改 `mat[i][j]`，不新建矩阵。"],
      notes: ["两个负数都变成 0，非负数保持不变。", "没有负数时矩阵不变。", "只有一个正数时保持不变。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mode = i % 4;
        if (mode === 0) return [r.matrix(rows, cols, -1000, 1000)];
        if (mode === 1) return [r.matrix(rows, cols, -1000, -1)];
        if (mode === 2) return [r.matrix(rows, cols, 0, 1000)];
        return [r.matrix(rows, cols, -5, 5)];
      },
      edges: [
        [[[-1, 2], [-3, 4]]],
        [[[0, 1], [2, 3]]],
        [[[5]]],
        [[[-2, -3]]],
        [[[1, 2, 3], [4, 5, 6]]]
      ],
      cpp: `vector<vector<int>> negatives_to_zero(vector<vector<int>>& mat) {
    // 直接原地改：遇到负数就改成 0
    for (int i = 0; i < (int)mat.size(); i++) {
        for (int j = 0; j < (int)mat[i].size(); j++) {
            if (mat[i][j] < 0) mat[i][j] = 0;
        }
    }
    return mat;
}`,
      py: `def negatives_to_zero(mat):
    # 原地修改：把负数覆盖成 0
    for i in range(len(mat)):
        for j in range(len(mat[i])):
            if mat[i][j] < 0:
                mat[i][j] = 0
    return mat`,
      idea: ["双重循环扫描每个格子，发现负数就把它赋成 0，其它值不动。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "原地修改"
    },

    /* ---------------- 19. 元素乘 k ---------------- */
    {
      id: "mx-scale-matrix",
      title: "矩阵元素乘以 k",
      difficulty: "简单",
      fn: "scale_matrix",
      params: [["mat", "int[][]"], ["k", "int"]],
      ret: "int[][]",
      cases: 40,
      intro: "给定一个整数矩阵 `mat` 和一个整数 `k`，把矩阵中每个元素都乘以 `k` 后返回（可以原地修改）。保证结果仍在 int 范围内。",
      constraints: ["1 <= rows, cols <= 12", "-1000 <= mat[i][j] <= 1000", "-5 <= k <= 5"],
      points: ["原地修改时直接从左上角扫到右下角，每个格子乘一次。"],
      notes: ["每个元素乘 2 得到 [[2,4],[6,8]]。", "乘 0 后所有元素都变成 0。", "乘 -1 相当于所有元素取反。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        let k;
        if (i % 4 === 0) k = r.int(-5, 5);
        else if (i % 4 === 1) k = r.int(1, 5);
        else if (i % 4 === 2) k = r.int(-5, -1);
        else k = 0;
        return [r.matrix(rows, cols, -1000, 1000), k];
      },
      edges: [
        [[[1, 2], [3, 4]], 2],
        [[[5]], 0],
        [[[1, 2]], -1],
        [[[0, 0], [0, 0]], 3],
        [[[-1, -2]], 2]
      ],
      cpp: `vector<vector<int>> scale_matrix(vector<vector<int>>& mat, int k) {
    // 每个元素乘 k，直接写回原矩阵
    for (int i = 0; i < (int)mat.size(); i++) {
        for (int j = 0; j < (int)mat[i].size(); j++) mat[i][j] = mat[i][j] * k;
    }
    return mat;
}`,
      py: `def scale_matrix(mat, k):
    # 每个元素原地乘以 k
    for i in range(len(mat)):
        for j in range(len(mat[i])):
            mat[i][j] = mat[i][j] * k
    return mat`,
      idea: ["遍历矩阵的每个格子，把元素值乘以 `k` 写回原位。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "原地缩放"
    },

    /* ---------------- 20. 杨辉三角第 n 行 ---------------- */
    {
      id: "mx-pascal-row",
      title: "杨辉三角第 n 行",
      difficulty: "简单",
      fn: "pascal_row",
      params: [["n", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "杨辉三角的第 1 行是 `[1]`，之后每一行的第一个和最后一个数都是 `1`，中间的每个数等于上一行相邻两数之和。给定整数 `n`，返回杨辉三角的第 `n` 行。",
      constraints: ["1 <= n <= 34", "第 n 行共有 n 个数", "每个数都在 int 范围内"],
      points: ["同一行内可以用组合数递推：`row[i] = row[i-1] * (n-i) / i`，每一步都能整除。"],
      notes: ["第 4 行是 1、3、3、1。", "第 1 行只有 1 个 1。", "第 5 行是 1、4、6、4、1。"],
      gen: function (r, i) {
        return [r.int(1, 34)];
      },
      edges: [
        [4],
        [1],
        [5],
        [2],
        [34]
      ],
      cpp: `vector<int> pascal_row(int n) {
    // 从 1 开始，按组合数递推 row[i] = row[i-1] * (n-i) / i
    vector<int> row;
    row.push_back(1);
    for (int i = 1; i < n; i++) {
        long long v = (long long)row[i - 1] * (n - i) / i;
        row.push_back((int)v);
    }
    return row;
}`,
      py: `def pascal_row(n):
    # 组合数递推：row[i] = row[i-1] * (n-i) // i
    row = [1]
    for i in range(1, n):
        row.append(row[i - 1] * (n - i) // i)
    return row`,
      idea: ["第 n 行第 i 个数是组合数 C(n-1, i)。", "用递推 `C(n-1, i) = C(n-1, i-1) * (n-i) / i` 逐项算出，避免大数阶乘。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "组合数递推"
    },

    /* ---------------- 21. 杨辉三角前 n 行 ---------------- */
    {
      id: "mx-pascal-triangle",
      title: "杨辉三角前 n 行",
      difficulty: "简单",
      fn: "pascal_triangle",
      params: [["n", "int"]],
      ret: "int[][]",
      cases: 32,
      intro: "返回杨辉三角的前 `n` 行：第 1 行是 `[1]`，之后每行的首尾是 `1`，中间每个数等于上一行相邻两数之和。结果按行从上到下放在一个二维数组里。",
      constraints: ["1 <= n <= 34", "每个数都在 int 范围内"],
      points: ["逐行生成：由上一行相邻两数相加得到下一行，时间复杂度 O(n²)。"],
      notes: ["前三行是 [[1],[1,1],[1,2,1]]。", "n 为 1 时只有第一行。", "第四行是 1、3、3、1。"],
      gen: function (r, i) {
        return [r.int(1, 34)];
      },
      edges: [
        [3],
        [1],
        [4],
        [2],
        [12]
      ],
      cpp: `vector<vector<int>> pascal_triangle(int n) {
    // 逐行构造：首尾为 1，中间由上一行相邻两数相加
    vector<vector<int>> out;
    vector<int> first;
    first.push_back(1);
    out.push_back(first);
    for (int i = 1; i < n; i++) {
        vector<int> row;
        row.push_back(1);
        for (int j = 1; j < i; j++) {
            long long v = (long long)out[i - 1][j - 1] + out[i - 1][j];
            row.push_back((int)v);
        }
        row.push_back(1);
        out.push_back(row);
    }
    return out;
}`,
      py: `def pascal_triangle(n):
    # 逐行生成，下一行由上一行相邻两数相加得到
    out = [[1]]
    for i in range(1, n):
        prev = out[i - 1]
        row = [1]
        for j in range(1, i):
            row.append(prev[j - 1] + prev[j])
        row.append(1)
        out.append(row)
    return out`,
      idea: ["从第一行 `[1]` 开始，一行一行往下推。", "每行的首尾固定为 1，中间第 `j` 个数等于上一行第 `j-1` 与第 `j` 个数之和。"],
      time: "O(n^2)",
      space: "O(n^2)",
      methodName: "逐行递推"
    },

    /* ---------------- 22. 是否对称 ---------------- */
    {
      id: "mx-is-symmetric",
      title: "判断矩阵是否对称",
      difficulty: "简单",
      fn: "is_symmetric_matrix",
      params: [["mat", "int[][]"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个 `n x n` 的整数方阵 `mat`，判断它是否关于主对角线对称，即对所有 `i, j` 都满足 `mat[i][j] == mat[j][i]`。",
      constraints: ["1 <= n <= 12", "-1000 <= mat[i][j] <= 1000"],
      notes: ["[1,2;2,1] 满足 mat[0][1] == mat[1][0]，是对称的。", "[1,2;3,4] 中 mat[0][1]=2 而 mat[1][0]=3，不对称。", "1x1 矩阵一定是对称的。"],
      gen: function (r, i) {
        const n = r.int(1, 12);
        const mode = i % 3;
        const m = r.matrix(n, n, -100, 100);
        if (mode === 0) {
            for (let a = 0; a < n; a++) {
                for (let b = a + 1; b < n; b++) m[b][a] = m[a][b];
            }
            return [m];
        }
        if (mode === 1) {
            for (let a = 0; a < n; a++) {
                for (let b = a + 1; b < n; b++) m[b][a] = m[a][b];
            }
            if (n >= 2) m[0][1] = m[0][1] === 0 ? 1 : -m[0][1];
            return [m];
        }
        return [m];
      },
      edges: [
        [[[1, 2], [2, 1]]],
        [[[1, 2], [3, 4]]],
        [[[5]]],
        [[[1, 2, 3], [2, 4, 5], [3, 5, 6]]],
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]]
      ],
      cpp: `bool is_symmetric_matrix(vector<vector<int>>& mat) {
    // 逐对比较 mat[i][j] 与 mat[j][i]，只要有一对不等就不对称
    int n = (int)mat.size();
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            if (mat[i][j] != mat[j][i]) return false;
        }
    }
    return true;
}`,
      py: `def is_symmetric_matrix(mat):
    # 逐对检查 mat[i][j] 是否等于 mat[j][i]
    n = len(mat)
    for i in range(n):
        for j in range(n):
            if mat[i][j] != mat[j][i]:
                return False
    return True`,
      idea: ["对称的定义就是 `mat[i][j] == mat[j][i]` 在整张表上处处成立。", "发现任何一对不相等就可以立刻返回 `false`。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "逐对比较"
    },

    /* ---------------- 23. 邻域和 ---------------- */
    {
      id: "mx-neighbor-sum",
      title: "矩阵邻域元素求和",
      difficulty: "简单",
      fn: "neighbor_sum_matrix",
      params: [["mat", "int[][]"]],
      ret: "int[][]",
      cases: 40,
      intro: "给定一个整数矩阵 `mat`，返回一个同样大小的新矩阵：每个格子填它周围 8 个相邻格子（上、下、左、右和四个斜角）里数字之和，越界的相邻格子不计，格子自己不算进去。",
      constraints: ["1 <= rows, cols <= 12", "-100 <= mat[i][j] <= 100"],
      points: ["用两层 `-1..1` 的偏移量枚举邻格，跳过 (0,0) 以及越界的坐标。"],
      notes: ["左上角 1 的邻格是 2、3、4，和是 9；其余三个角同理。", "只有一个格子时没有邻格，答案是 0。", "只有一行时，中间的 2 左右各有一个邻格，和是 4。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mode = i % 3;
        if (mode === 0) return [r.matrix(rows, cols, -100, 100)];
        if (mode === 1) return [r.matrix(rows, cols, -5, 5)];
        return [r.matrix(rows, cols, 0, 0)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[5]]],
        [[[1, 2, 3]]],
        [[[1], [2], [3]]],
        [[[1, 2], [3, 4], [5, 6]]]
      ],
      cpp: `vector<vector<int>> neighbor_sum_matrix(vector<vector<int>>& mat) {
    // 对每个格子枚举 8 个方向，越界的不算，自己也不算
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    vector<vector<int>> out;
    for (int i = 0; i < rows; i++) {
        vector<int> row;
        for (int j = 0; j < cols; j++) {
            int s = 0;
            for (int di = -1; di <= 1; di++) {
                for (int dj = -1; dj <= 1; dj++) {
                    if (di == 0 && dj == 0) continue;
                    int ni = i + di, nj = j + dj;
                    if (ni >= 0 && ni < rows && nj >= 0 && nj < cols) s += mat[ni][nj];
                }
            }
            row.push_back(s);
        }
        out.push_back(row);
    }
    return out;
}`,
      py: `def neighbor_sum_matrix(mat):
    # 每个格子枚举 8 邻格，跳过越界和它自己
    rows = len(mat)
    cols = len(mat[0])
    out = []
    for i in range(rows):
        row = []
        for j in range(cols):
            s = 0
            for di in (-1, 0, 1):
                for dj in (-1, 0, 1):
                    if di == 0 and dj == 0:
                        continue
                    ni = i + di
                    nj = j + dj
                    if 0 <= ni < rows and 0 <= nj < cols:
                        s += mat[ni][nj]
            row.append(s)
        out.append(row)
    return out`,
      idea: ["对每个格子，用 `di, dj` 在 `-1..1` 之间枚举周围 8 个位置。", "只累加在矩阵范围内的邻格，最后写进新矩阵。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "八方向枚举"
    },

    /* ---------------- 24. 蛇形遍历 ---------------- */
    {
      id: "mx-snake-order",
      title: "矩阵蛇形遍历",
      difficulty: "简单",
      fn: "snake_order",
      params: [["mat", "int[][]"]],
      ret: "int[]",
      cases: 40,
      intro: "按蛇形顺序遍历矩阵：第 1 行从左到右，第 2 行从右到左，第 3 行再从左到右，如此一行一行交替方向，返回遍历到的元素序列。",
      constraints: ["1 <= rows, cols <= 12", "-1000 <= mat[i][j] <= 1000"],
      notes: ["第一行从左到右是 1、2、3，第二行从右到左是 6、5、4。", "只有一个元素时就是它自己。", "只有一行时就是普通的从左到右。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mode = i % 3;
        if (mode === 0) return [r.matrix(rows, cols, -1000, 1000)];
        if (mode === 1) return [r.matrix(rows, cols, -5, 5)];
        return [r.matrix(rows, cols, 0, 0)];
      },
      edges: [
        [[[1, 2, 3], [4, 5, 6]]],
        [[[7]]],
        [[[1, 2], [3, 4], [5, 6]]],
        [[[1, 2, 3]]],
        [[[1], [2], [3]]]
      ],
      cpp: `vector<int> snake_order(vector<vector<int>>& mat) {
    // 偶数行从左到右，奇数行从右到左
    vector<int> ans;
    for (int i = 0; i < (int)mat.size(); i++) {
        if (i % 2 == 0) {
            for (int j = 0; j < (int)mat[i].size(); j++) ans.push_back(mat[i][j]);
        } else {
            for (int j = (int)mat[i].size() - 1; j >= 0; j--) ans.push_back(mat[i][j]);
        }
    }
    return ans;
}`,
      py: `def snake_order(mat):
    # 偶数行正着走，奇数行倒着走
    ans = []
    for i in range(len(mat)):
        if i % 2 == 0:
            for x in mat[i]:
                ans.append(x)
        else:
            for j in range(len(mat[i]) - 1, -1, -1):
                ans.append(mat[i][j])
    return ans`,
      idea: ["逐行走，行号是偶数就正向扫描，行号是奇数就反向扫描。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "按行交替"
    },

    /* ---------------- 25. 重塑矩阵 ---------------- */
    {
      id: "mx-reshape",
      title: "矩阵重塑",
      difficulty: "中等",
      fn: "reshape_matrix",
      params: [["mat", "int[][]"], ["new_rows", "int"], ["new_cols", "int"]],
      ret: "int[][]",
      cases: 40,
      intro: "给定一个整数矩阵 `mat` 和目标行数 `new_rows`、列数 `new_cols`，把 `mat` 按行优先顺序铺开，再重新按 `new_rows x new_cols` 的形状装回去。保证 `new_rows * new_cols` 恰好等于原矩阵的元素总数。",
      constraints: ["1 <= rows, cols <= 12", "1 <= new_rows, new_cols <= 12", "new_rows * new_cols == rows * cols"],
      points: ["按行优先顺序一维化再重新分行：原矩阵第 `k` 个元素（从 0 数）落在新矩阵的 `(k / new_cols, k % new_cols)`。"],
      notes: ["2 行 3 列铺开后按 3 行 2 列装回，得到 [[1,2],[3,4],[5,6]]。", "1x1 重塑后还是它自己。", "1 行 4 列重塑成 2x2：前两个数一行，后两个数一行。"],
      gen: function (r, i) {
        const oldRows = r.int(1, 12), oldCols = r.int(1, 12);
        const total = oldRows * oldCols;
        const pairs = [];
        for (let a = 1; a <= 12; a++) {
            if (total % a === 0 && total / a <= 12) pairs.push([a, total / a]);
        }
        const pick = r.pick(pairs);
        const mat = [];
        for (let a = 0; a < oldRows; a++) mat.push(r.arr(oldCols, -1000, 1000));
        return [mat, pick[0], pick[1]];
      },
      edges: [
        [[[1, 2, 3], [4, 5, 6]], 3, 2],
        [[[7]], 1, 1],
        [[[1, 2, 3, 4]], 2, 2],
        [[[1, 2], [3, 4]], 1, 4],
        [[[1], [2], [3], [4]], 2, 2]
      ],
      cpp: `vector<vector<int>> reshape_matrix(vector<vector<int>>& mat, int new_rows, int new_cols) {
    // 按行优先顺序一维化，再按新形状装回
    vector<int> flat;
    for (int i = 0; i < (int)mat.size(); i++) {
        for (int j = 0; j < (int)mat[i].size(); j++) flat.push_back(mat[i][j]);
    }
    vector<vector<int>> out;
    int k = 0;
    for (int i = 0; i < new_rows; i++) {
        vector<int> row;
        for (int j = 0; j < new_cols; j++) {
            row.push_back(flat[k]);
            k++;
        }
        out.push_back(row);
    }
    return out;
}`,
      py: `def reshape_matrix(mat, new_rows, new_cols):
    # 先按行优先铺成一维，再按 new_rows x new_cols 装回去
    flat = []
    for i in range(len(mat)):
        for j in range(len(mat[i])):
            flat.append(mat[i][j])
    out = []
    k = 0
    for i in range(new_rows):
        row = []
        for j in range(new_cols):
            row.append(flat[k])
            k += 1
        out.append(row)
    return out`,
      idea: ["先按行优先把矩阵铺成一个一维数组。", "再按目标行列数，每 `new_cols` 个元素组成一行装回去。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "展平重排"
    }
  ]
};
