/* 喵站 · 题库 spec · 矩阵遍历（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件围绕「把矩阵按不同路线走一遍」：
 * 行 / 列和的统计、副对角线与主对角线方向、按对角线分组、Z 字形交替遍历、
 * 蛇形遍历（按列 / 按下标取）、螺旋遍历前缀、转置（含非方阵）、边界与角、
 * 行优先 / 列优先展平、相邻差与每列首个负数。
 * 题目之间任务、输入输出形状各不相同，不是同一个任务换个数字。
 */
const TOPIC = "矩阵";

module.exports = {
  topic: TOPIC,
  problems: [
    /* ---------------- 1. 矩阵各行元素和的最大值 ---------------- */
    {
      id: "mxt-row-sum-max",
      title: "矩阵各行元素和的最大值",
      difficulty: "简单",
      fn: "mxt_row_sum_max",
      params: [["matrix", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个 `rows x cols` 的整数矩阵 `matrix`，请先算出每一行的元素之和，再返回其中**最大的行和**（行和可以是负数，也可能多行并列最大）。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["两行的行和分别是 3 和 7，最大的是 7。", "两行的行和分别是 -7 和 -10，最大的是 -7。", "只有一个元素 7，它的行和就是 7。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[-5, -2], [-9, -1]]],
        [[[7]]],
        [[[0, 0], [0, 0]]],
        [[[5, -5], [10, -10]]]
      ],
      cpp: `int mxt_row_sum_max(vector<vector<int>>& matrix) {
    // 先把第 0 行的行和当成当前最大值
    int best = 0;
    for (int j = 0; j < (int)matrix[0].size(); j++) best += matrix[0][j];
    // 逐行累加行和，和当前最大值比一比
    for (int i = 1; i < (int)matrix.size(); i++) {
        int sum = 0;
        for (int j = 0; j < (int)matrix[i].size(); j++) sum += matrix[i][j];
        if (sum > best) best = sum;
    }
    return best;
}`,
      py: `def mxt_row_sum_max(matrix):
    # 先把第 0 行的行和当成当前最大值
    best = 0
    for j in range(len(matrix[0])):
        best += matrix[0][j]
    # 逐行累加行和，和当前最大值比一比
    for i in range(1, len(matrix)):
        s = 0
        for j in range(len(matrix[i])):
            s += matrix[i][j]
        if s > best:
            best = s
    return best`,
      idea: ["一行一行地把元素加起来，得到这一行的行和。", "用第 0 行的行和作为初始最大值，后面每算出一行就比较一次，保留较大的那个。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "逐行累加"
    },

    /* ---------------- 2. 矩阵各列元素和的最小值 ---------------- */
    {
      id: "mxt-col-sum-min",
      title: "矩阵各列元素和的最小值",
      difficulty: "简单",
      fn: "mxt_col_sum_min",
      params: [["matrix", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个 `rows x cols` 的整数矩阵 `matrix`，请先算出每一列的元素之和，再返回其中**最小的列和**（列和可以是负数）。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["两列的和分别是 4 和 6，最小的是 4。", "两列的和都是 -10，最小值仍是 -10。", "只有一列，列和是 5，直接返回 5。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[-5, -5], [-5, -5]]],
        [[[5]]],
        [[[1, 1], [2, 2]]],
        [[[9, -9], [-9, 9]]]
      ],
      cpp: `int mxt_col_sum_min(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    // 先把第 0 列的列和当成当前最小值
    int best = 0;
    for (int i = 0; i < rows; i++) best += matrix[i][0];
    // 逐列累加列和，和当前最小值比一比
    for (int j = 1; j < cols; j++) {
        int sum = 0;
        for (int i = 0; i < rows; i++) sum += matrix[i][j];
        if (sum < best) best = sum;
    }
    return best;
}`,
      py: `def mxt_col_sum_min(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    # 先把第 0 列的列和当成当前最小值
    best = 0
    for i in range(rows):
        best += matrix[i][0]
    # 逐列累加列和，和当前最小值比一比
    for j in range(1, cols):
        s = 0
        for i in range(rows):
            s += matrix[i][j]
        if s < best:
            best = s
    return best`,
      idea: ["一列一列地把本列所有行的元素加起来，得到这一列的列和。", "把第 0 列的列和当作初始最小值，之后每列比较一次，保留较小的那个。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "逐列累加"
    },

    /* ---------------- 3. 行和与同下标列和相等的个数 ---------------- */
    {
      id: "mxt-row-col-equal-count",
      title: "行和与同下标列和相等的个数",
      difficulty: "中等",
      fn: "mxt_row_col_equal_count",
      params: [["matrix", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵 `matrix`。对每个同时小于行数和列数的下标 `i`（即 `i < min(rows, cols)`），比较第 `i` 行的行和与第 `i` 列的列和，相等就记一次。返回相等的下标个数。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["第 0 行和是 3、第 0 列和是 4；第 1 行和是 7、第 1 列和是 6，没有相等的，答案是 0。", "两行和都是 2，两列和也都是 2，两个下标都相等，答案是 2。", "只有一个元素 5，行和列和都是 5，计 1 次。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[2, 0], [0, 2]]],
        [[[5]]],
        [[[1, 1], [1, 1]]],
        [[[1, 2, 3], [4, 5, 6]]]
      ],
      cpp: `int mxt_row_col_equal_count(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    int m = rows < cols ? rows : cols;   // 只用行列下标都存在的那些
    int cnt = 0;
    for (int i = 0; i < m; i++) {
        int rowSum = 0, colSum = 0;
        for (int j = 0; j < cols; j++) rowSum += matrix[i][j];
        for (int k = 0; k < rows; k++) colSum += matrix[k][i];
        if (rowSum == colSum) cnt++;
    }
    return cnt;
}`, 
      py: `def mxt_row_col_equal_count(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    m = rows if rows < cols else cols   # 只用行列下标都存在的那些
    cnt = 0
    for i in range(m):
        row_sum = 0
        for j in range(cols):
            row_sum += matrix[i][j]
        col_sum = 0
        for k in range(rows):
            col_sum += matrix[k][i]
        if row_sum == col_sum:
            cnt += 1
    return cnt`,
      idea: ["对每个下标 `i`，分别累加第 `i` 行和第 `i` 列的元素和。", "只处理 `i < min(rows, cols)` 的下标，保证行和列都存在。", "两个和相等就计数加一，最后返回计数。"],
      time: "O(min(rows, cols) * (rows + cols))",
      space: "O(1)",
      methodName: "逐下标比较"
    },

    /* ---------------- 4. 矩阵中行和为奇数的行数 ---------------- */
    {
      id: "mxt-odd-row-sum-count",
      title: "矩阵中行和为奇数的行数",
      difficulty: "简单",
      fn: "mxt_odd_row_sum_count",
      params: [["matrix", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵 `matrix`，统计有多少行的**行和是奇数**。负数也有奇偶性：例如 `-3` 是奇数，`-4` 是偶数。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["两行的行和分别是 3 和 5，都是奇数，答案是 2。", "三行的行和分别是 2、4、6，都是偶数，答案是 0。", "只有一个元素 -3，行和 -3 是奇数，答案是 1。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [2, 3]]],
        [[[1, 1], [2, 2], [3, 3]]],
        [[[-3]]],
        [[[0, 0], [1, 1]]],
        [[[2, 2], [2, 1]]]
      ],
      cpp: `int mxt_odd_row_sum_count(vector<vector<int>>& matrix) {
    int cnt = 0;
    for (int i = 0; i < (int)matrix.size(); i++) {
        int sum = 0;
        for (int j = 0; j < (int)matrix[i].size(); j++) sum += matrix[i][j];
        // 用「除以 2 的余数非 0」判断奇数，负数同样适用
        if (sum % 2 != 0) cnt++;
    }
    return cnt;
}`,
      py: `def mxt_odd_row_sum_count(matrix):
    cnt = 0
    for i in range(len(matrix)):
        s = 0
        for j in range(len(matrix[i])):
            s += matrix[i][j]
        # 余数非 0 就是奇数，负数的余数在 Python 里也是 0 或 1
        if s % 2 != 0:
            cnt += 1
    return cnt`,
      idea: ["逐行累加得到行和。", "把行和对 2 取余，余数不为 0 说明是奇数，计数加一。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "取余判奇偶"
    },

    /* ---------------- 5. 列和严格大于目标值的列数 ---------------- */
    {
      id: "mxt-col-over-target-count",
      title: "列和严格大于目标值的列数",
      difficulty: "简单",
      fn: "mxt_col_over_target_count",
      params: [["matrix", "int[][]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵 `matrix` 和一个整数 `target`，统计有多少列的**列和严格大于** `target`。列和等于 `target` 不算。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20", "-100 <= target <= 100"],
      notes: ["两列的列和是 4 和 6，目标 5，只有 6 > 5，答案是 1。", "两列的列和都是 3，目标也是 3，都不严格大于 3，答案是 0。", "列和 -10 大于目标 -20，答案是 1。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20), r.int(-100, 100)];
      },
      edges: [
        [[[1, 2], [3, 4]], 5],
        [[[1, 1], [2, 2]], 3],
        [[[-5, -5], [-5, -5]], -20],
        [[[0]], 0],
        [[[2, -2], [2, -2]], 1]
      ],
      cpp: `int mxt_col_over_target_count(vector<vector<int>>& matrix, int target) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    int cnt = 0;
    for (int j = 0; j < cols; j++) {
        int sum = 0;
        for (int i = 0; i < rows; i++) sum += matrix[i][j];
        if (sum > target) cnt++;   // 严格大于才算
    }
    return cnt;
}`,
      py: `def mxt_col_over_target_count(matrix, target):
    rows = len(matrix)
    cols = len(matrix[0])
    cnt = 0
    for j in range(cols):
        s = 0
        for i in range(rows):
            s += matrix[i][j]
        if s > target:   # 严格大于才算
            cnt += 1
    return cnt`,
      idea: ["先逐列求出列和。", "把每个列和与 `target` 比较，严格大于就计数加一。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "逐列比较"
    },

    /* ---------------- 6. 矩阵每行最大值的总和 ---------------- */
    {
      id: "mxt-row-max-total",
      title: "矩阵每行最大值的总和",
      difficulty: "简单",
      fn: "mxt_row_max_total",
      params: [["matrix", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵 `matrix`，先找出每一行的最大值，再把这些最大值**加起来**返回。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["第一行最大值是 2，第二行最大值是 4，总和 6。", "两行的最大值都是 -1，总和是 -2。", "只有一个元素 9，总和就是 9。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[-3, -1], [-1, -2]]],
        [[[9]]],
        [[[5, 5], [5, 5]]],
        [[[0, -7], [-2, 0]]]
      ],
      cpp: `int mxt_row_max_total(vector<vector<int>>& matrix) {
    int total = 0;
    for (int i = 0; i < (int)matrix.size(); i++) {
        int best = matrix[i][0];
        for (int j = 1; j < (int)matrix[i].size(); j++) {
            if (matrix[i][j] > best) best = matrix[i][j];
        }
        total += best;
    }
    return total;
}`,
      py: `def mxt_row_max_total(matrix):
    total = 0
    for i in range(len(matrix)):
        best = matrix[i][0]
        for j in range(1, len(matrix[i])):
            if matrix[i][j] > best:
                best = matrix[i][j]
        total += best
    return total`,
      idea: ["逐行扫描，用第一个元素初始化该行最大值。", "沿行内每个元素比较一次，得到这一行的最大值后累加到总和里。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "逐行取最大"
    },

    /* ---------------- 7. 各列最小值里的最大值 ---------------- */
    {
      id: "mxt-col-min-peak",
      title: "各列最小值里的最大值",
      difficulty: "中等",
      fn: "mxt_col_min_peak",
      params: [["matrix", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵 `matrix`，先求出**每一列的最小值**，再返回这些列最小值中的**最大值**。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["两列的最小值分别是 1 和 2，较大的是 2。", "两列的最小值分别是 -5 和 -4，较大的是 -4。", "只有一列，最小值是 9，直接返回 9。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[-5, -2], [-9, -4]]],
        [[[9]]],
        [[[0, 0], [0, 0]]],
        [[[7, -7], [-7, 7]]]
      ],
      cpp: `int mxt_col_min_peak(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    int best = 0;
    for (int j = 0; j < cols; j++) {
        // 先求第 j 列的最小值
        int low = matrix[0][j];
        for (int i = 1; i < rows; i++) {
            if (matrix[i][j] < low) low = matrix[i][j];
        }
        // 第 0 列的最小值直接当作当前最大，后面每列比一次
        if (j == 0 || low > best) best = low;
    }
    return best;
}`,
      py: `def mxt_col_min_peak(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    best = 0
    for j in range(cols):
        # 先求第 j 列的最小值
        low = matrix[0][j]
        for i in range(1, rows):
            if matrix[i][j] < low:
                low = matrix[i][j]
        # 第 0 列的最小值直接当作当前最大，后面每列比一次
        if j == 0 or low > best:
            best = low
    return best`,
      idea: ["外层循环遍历每一列，内层循环求出这一列的最小值。", "把这些列最小值当作一个序列，再求这个序列的最大值即可。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "列最小值再取最大"
    },

    /* ---------------- 8. 各条副对角线上的元素和 ---------------- */
    {
      id: "mxt-anti-diag-sums",
      title: "各条副对角线上的元素和",
      difficulty: "中等",
      fn: "mxt_anti_diag_sums",
      params: [["matrix", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵 `matrix`。把所有满足 `i + j = s` 的格子看作第 `s` 条副对角线。请对 `s = 0, 1, ..., rows + cols - 2` 依次求出这条副对角线上所有元素之和，按顺序返回这个数组。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["s = 0 只有 a[0][0] = 1；s = 1 是 2 + 3 = 5；s = 2 只有 a[1][1] = 4，得到 [1, 5, 4]。", "单行矩阵每一列各是一条副对角线，答案是 [1, 2, 3]。", "只有一个元素 7，只有一个 s，答案是 [7]。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3]]],
        [[[7]]],
        [[[0, 0], [0, 0], [0, 0]]],
        [[[1, -1, 1]]]
      ],
      cpp: `vector<int> mxt_anti_diag_sums(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    vector<int> ans;
    // s 从 0 一路加到 rows + cols - 2，正好覆盖所有副对角线
    for (int s = 0; s <= rows + cols - 2; s++) {
        int sum = 0;
        for (int i = 0; i < rows; i++) {
            int j = s - i;
            if (j >= 0 && j < cols) sum += matrix[i][j];
        }
        ans.push_back(sum);
    }
    return ans;
}`,
      py: `def mxt_anti_diag_sums(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    ans = []
    # s 从 0 一路加到 rows + cols - 2，正好覆盖所有副对角线
    for s in range(rows + cols - 1):
        total = 0
        for i in range(rows):
            j = s - i
            if 0 <= j < cols:
                total += matrix[i][j]
        ans.append(total)
    return ans`,
      idea: ["副对角线由下标和 `i + j = s` 决定，`s` 的取值范围是 `0` 到 `rows + cols - 2`。", "对每个 `s`，枚举行下标 `i`，用 `j = s - i` 算出列下标，越界的跳过。", "把每条副对角线上的元素累加成一项，按 `s` 从小到大的顺序收集即可。"],
      time: "O((rows + cols) * rows)",
      space: "O(rows + cols)",
      methodName: "枚举下标和"
    },

    /* ---------------- 9. 主对角线上方元素的总和 ---------------- */
    {
      id: "mxt-above-main-sum",
      title: "主对角线上方元素的总和",
      difficulty: "简单",
      fn: "mxt_above_main_sum",
      params: [["matrix", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵 `matrix`，返回所有满足**列下标大于行下标**（即位于主对角线右上方）的元素之和。如果没有任何这样的元素，返回 0。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["只有 a[0][1] = 2 位于主对角线上方，答案是 2。", "1x1 矩阵没有主对角线上方的元素，答案是 0。", "单行矩阵的三个元素都在主对角线上方，和是 1 + 2 + 3 = 6。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[7]]],
        [[[1, 2, 3, 4]]],
        [[[0, 0], [0, 0]]],
        [[[-2, -3], [5, -4]]]
      ],
      cpp: `int mxt_above_main_sum(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    int total = 0;
    for (int i = 0; i < rows; i++) {
        for (int j = i + 1; j < cols; j++) {
            total += matrix[i][j];   // 只取列下标大于行下标的位置
        }
    }
    return total;
}`,
      py: `def mxt_above_main_sum(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    total = 0
    for i in range(rows):
        for j in range(i + 1, cols):
            total += matrix[i][j]   # 只取列下标大于行下标的位置
    return total`,
      idea: ["主对角线是 `i == j` 的那些位置，右上方就是 `j > i`。", "逐行枚举 `i`，每行只把列下标从 `i + 1` 开始的部分累加起来。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "只看右上区域"
    },

    /* ---------------- 10. 按副对角线分组收集矩阵元素 ---------------- */
    {
      id: "mxt-anti-diag-groups",
      title: "按副对角线分组收集矩阵元素",
      difficulty: "中等",
      fn: "mxt_anti_diag_groups",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵，把满足 `i + j = s` 的格子按 `s = 0, 1, ..., rows + cols - 2` 分成若干组，**组内元素按行下标从小到大排列**。返回一个二维数组，第 `s` 项就是第 `s` 条副对角线上的元素。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["s = 0 只有 1；s = 1 按行下标从小到大是 a[0][1] = 2、a[1][0] = 3；s = 2 只有 4，得到 [[1], [2, 3], [4]]。", "单行矩阵得到 [[1], [2]]。", "单列矩阵得到 [[1], [2]]。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2]]],
        [[[1], [2]]],
        [[[5]]],
        [[[0, 0], [0, 0]]]
      ],
      cpp: `vector<vector<int>> mxt_anti_diag_groups(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    vector<vector<int>> ans;
    for (int s = 0; s <= rows + cols - 2; s++) {
        vector<int> group;
        // 行下标从小到大放进去，正好满足组内顺序要求
        for (int i = 0; i < rows; i++) {
            int j = s - i;
            if (j >= 0 && j < cols) group.push_back(matrix[i][j]);
        }
        ans.push_back(group);
    }
    return ans;
}`,
      py: `def mxt_anti_diag_groups(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    ans = []
    for s in range(rows + cols - 1):
        group = []
        # 行下标从小到大放进去，正好满足组内顺序要求
        for i in range(rows):
            j = s - i
            if 0 <= j < cols:
                group.append(matrix[i][j])
        ans.append(group)
    return ans`,
      idea: ["按 `i + j = s` 把矩阵元素分组，`s` 从 0 取到 `rows + cols - 2`。", "对每个 `s`，行下标 `i` 从小到大枚举，`j = s - i`，越界的跳过，组内自然就是行下标升序。", "每组作为二维数组的一行返回。"],
      time: "O((rows + cols) * rows)",
      space: "O(rows * cols)",
      methodName: "按对角线编号分组"
    },

    /* ---------------- 11. Z字形交替方向的对角线遍历 ---------------- */
    {
      id: "mxt-zigzag-diag",
      title: "Z字形交替方向的对角线遍历",
      difficulty: "中等",
      fn: "mxt_zigzag_diag",
      params: [["matrix", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵。从 `a[0][0]` 开始，按 `i + j = s` 从小到大逐条访问副对角线：`s` 为**偶数**时从该对角线的左下端走到右上端（行号从大到小），`s` 为**奇数**时从右上端走到左下端（行号从小到大）。把路过的元素依次放进一维数组返回。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["3x3 矩阵中 s = 0 是 a[0][0] = 1；s = 1 是 a[0][1] = 2、a[1][0] = 4；s = 2（偶数，行号从大到小）是 a[2][0] = 7、a[1][1] = 5、a[0][2] = 3。", "2x2 矩阵的遍历顺序是 1、2、3、4。", "单行矩阵没有交替可言，按列从左到右读出 1、2、3。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3]]],
        [[[7]]],
        [[[1, 2], [3, 4], [5, 6]]]
      ],
      cpp: `vector<int> mxt_zigzag_diag(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    vector<int> ans;
    for (int s = 0; s <= rows + cols - 2; s++) {
        if (s % 2 == 0) {
            // 偶数编号：行号从大到小，也就是从左下端走到右上端
            for (int i = rows - 1; i >= 0; i--) {
                int j = s - i;
                if (j >= 0 && j < cols) ans.push_back(matrix[i][j]);
            }
        } else {
            // 奇数编号：行号从小到大，也就是从右上端走到左下端
            for (int i = 0; i < rows; i++) {
                int j = s - i;
                if (j >= 0 && j < cols) ans.push_back(matrix[i][j]);
            }
        }
    }
    return ans;
}`,
      py: `def mxt_zigzag_diag(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    ans = []
    for s in range(rows + cols - 1):
        if s % 2 == 0:
            # 偶数编号：行号从大到小，也就是从左下端走到右上端
            for i in range(rows - 1, -1, -1):
                j = s - i
                if 0 <= j < cols:
                    ans.append(matrix[i][j])
        else:
            # 奇数编号：行号从小到大，也就是从右上端走到左下端
            for i in range(rows):
                j = s - i
                if 0 <= j < cols:
                    ans.append(matrix[i][j])
    return ans`,
      idea: ["仍然按 `i + j = s` 从 0 到 `rows + cols - 2` 逐条访问对角线。", "奇数编号的对角线沿着左下方向看，行号递增；偶数编号反过来走，行号递减。", "把每条对角线上的元素按走的方向依次收集，就得到 Z 字形的整体顺序。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "对角线交替方向"
    },

    /* ---------------- 12. 按行和升序排列的行号序列 ---------------- */
    {
      id: "mxt-row-sum-order",
      title: "按行和升序排列的行号序列",
      difficulty: "中等",
      fn: "mxt_row_sum_order",
      params: [["matrix", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵。请把行号 `0 ~ rows-1` 按对应行的**行和从小到大**排序；行和相同时，**行号小的排在前面**。返回这个行号序列。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["三行的行和依次是 2、1、3，按升序排是第 1 行、第 0 行、第 2 行，得到 [1, 0, 2]。", "三行行和都等于 3，按行号升序得到 [0, 1, 2]。", "只有一行，答案是 [0]。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 1], [0, 1], [1, 2]]],
        [[[1, 1], [1, 1], [1, 1]]],
        [[[5]]],
        [[[0, 0], [0, 0], [1, 0]]],
        [[[3, 3], [2, 2]]]
      ],
      cpp: `vector<int> mxt_row_sum_order(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    vector<int> sums;
    for (int i = 0; i < rows; i++) {
        int s = 0;
        for (int j = 0; j < (int)matrix[i].size(); j++) s += matrix[i][j];
        sums.push_back(s);
    }
    vector<int> idx;
    for (int i = 0; i < rows; i++) idx.push_back(i);
    // 选择排序：按下标对应的行和升序，行和相同按行号升序（只在严格更小时交换）
    for (int a = 0; a < rows; a++) {
        int best = a;
        for (int b = a + 1; b < rows; b++) {
            if (sums[idx[b]] < sums[idx[best]]) best = b;
        }
        int t = idx[a];
        idx[a] = idx[best];
        idx[best] = t;
    }
    return idx;
}`,
      py: `def mxt_row_sum_order(matrix):
    rows = len(matrix)
    sums = []
    for i in range(rows):
        s = 0
        for j in range(len(matrix[i])):
            s += matrix[i][j]
        sums.append(s)
    idx = []
    for i in range(rows):
        idx.append(i)
    # 选择排序：行和升序，行和相同保留原来的行号先后（只在严格更小时交换）
    for a in range(rows):
        best = a
        for b in range(a + 1, rows):
            if sums[idx[b]] < sums[idx[best]]:
                best = b
        idx[a], idx[best] = idx[best], idx[a]
    return idx`,
      idea: ["先算出每一行的行和，存成一维数组。", "再对行号做排序，比较时看对应行的行和；只在行和严格更小时交换，保证相同行和按行号升序。", "行数最多 8，选择排序足够用。"],
      time: "O(rows^2 + rows * cols)",
      space: "O(rows)",
      methodName: "排序行号"
    },

    /* ---------------- 13. 按列方向的蛇形遍历 ---------------- */
    {
      id: "mxt-snake-col",
      title: "按列方向的蛇形遍历",
      difficulty: "中等",
      fn: "mxt_snake_col",
      params: [["matrix", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵，按列蛇形读取：第 0 列**从上往下**，第 1 列**从下往上**，第 2 列又**从上往下**……交替进行。把读到的元素依次放进一维数组返回。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["第 0 列从上往下是 1、3；第 1 列从下往上是 4、2，得到 [1, 3, 4, 2]。", "只有一列时只能从上往下读，结果是 [1, 2]。", "单行矩阵每列只有一个元素，按列依次读出 [1, 2, 3]。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1], [2]]],
        [[[1, 2, 3]]],
        [[[7]]],
        [[[1, 2], [3, 4], [5, 6]]]
      ],
      cpp: `vector<int> mxt_snake_col(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    vector<int> ans;
    for (int j = 0; j < cols; j++) {
        if (j % 2 == 0) {
            // 偶数列从上往下
            for (int i = 0; i < rows; i++) ans.push_back(matrix[i][j]);
        } else {
            // 奇数列从下往上
            for (int i = rows - 1; i >= 0; i--) ans.push_back(matrix[i][j]);
        }
    }
    return ans;
}`,
      py: `def mxt_snake_col(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    ans = []
    for j in range(cols):
        if j % 2 == 0:
            # 偶数列从上往下
            for i in range(rows):
                ans.append(matrix[i][j])
        else:
            # 奇数列从下往上
            for i in range(rows - 1, -1, -1):
                ans.append(matrix[i][j])
    return ans`,
      idea: ["外层循环按列从左到右走。", "列号是偶数就自上而下取元素，列号是奇数就自下而上取元素，两者交替。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "按列交替方向"
    },

    /* ---------------- 14. 行蛇形序列里的第k个元素 ---------------- */
    {
      id: "mxt-snake-kth",
      title: "行蛇形序列里的第k个元素",
      difficulty: "中等",
      fn: "mxt_snake_kth",
      params: [["matrix", "int[][]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "把矩阵按行蛇形读成一维序列：第 0 行从左到右，第 1 行从右到左，第 2 行又从左到右……交替进行。给定下标 `k`（从 0 开始，保证 `0 <= k < rows * cols`），返回这个序列里的第 `k` 个元素。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20", "0 <= k < rows * cols"],
      notes: ["蛇形序列是 1、2、4、3，下标 2 的元素是 4。", "单行矩阵 [1, 2] 的序列还是 1、2，下标 0 的元素是 1。", "序列 1、2、3 中下标 2 的元素是 3。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        const matrix = r.matrix(rows, cols, -20, 20);
        return [matrix, r.int(0, rows * cols - 1)];
      },
      edges: [
        [[[1, 2], [3, 4]], 2],
        [[[1, 2]], 0],
        [[[1, 2, 3]], 2],
        [[[5]], 0],
        [[[1, 2], [3, 4], [5, 6]], 3]
      ],
      cpp: `int mxt_snake_kth(vector<vector<int>>& matrix, int k) {
    int cols = (int)matrix[0].size();
    // 第 k 个元素落在第 k / cols 行
    int row = k / cols;
    int pos = k % cols;
    // 偶数行从左往右，奇数行从右往左
    if (row % 2 == 0) return matrix[row][pos];
    return matrix[row][cols - 1 - pos];
}`,
      py: `def mxt_snake_kth(matrix, k):
    cols = len(matrix[0])
    # 第 k 个元素落在第 k // cols 行
    row = k // cols
    pos = k % cols
    # 偶数行从左往右，奇数行从右往左
    if row % 2 == 0:
        return matrix[row][pos]
    return matrix[row][cols - 1 - pos]`,
      idea: ["行蛇形序列里每一行占用连续的 `cols` 个位置。", "用 `k // cols` 定位所在行、`k % cols` 定位在这行里的第几个。", "偶数行顺序和列号一致，奇数行左右颠倒，把列号换成 `cols - 1 - pos` 即可，不需要真的把整个序列建出来。"],
      time: "O(1)",
      space: "O(1)",
      methodName: "直接定位行列",
      challenge: "O(1)"
    },

    /* ---------------- 15. 顺时针螺旋遍历的前k个元素 ---------------- */
    {
      id: "mxt-spiral-prefix-k",
      title: "顺时针螺旋遍历的前k个元素",
      difficulty: "中等",
      fn: "mxt_spiral_prefix_k",
      params: [["matrix", "int[][]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "从左上角出发，沿「向右、向下、向左、向上」的顺时针方向绕矩阵最外圈走，再逐层向里螺旋推进，把经过的元素依次记下来。给定 `0 <= k <= rows * cols`，返回这个螺旋序列的**前 `k` 个元素**（`k = 0` 时返回空数组）。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20", "0 <= k <= rows * cols"],
      notes: ["螺旋序列是 1、2、4、3，前 3 个是 [1, 2, 4]。", "k = 0 时一个元素都不要，返回空数组。", "单行矩阵的螺旋序列就是 1、2、3，前 2 个是 [1, 2]。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        const matrix = r.matrix(rows, cols, -20, 20);
        return [matrix, r.int(0, rows * cols)];
      },
      edges: [
        [[[1, 2], [3, 4]], 3],
        [[[1, 2], [3, 4]], 0],
        [[[1, 2, 3]], 2],
        [[[5]], 1],
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]], 5]
      ],
      cpp: `vector<int> mxt_spiral_prefix_k(vector<vector<int>>& matrix, int k) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    int top = 0, bottom = rows - 1, left = 0, right = cols - 1;
    vector<int> ans;
    while (top <= bottom && left <= right && (int)ans.size() < k) {
        // 上边：从左到右
        for (int j = left; j <= right && (int)ans.size() < k; j++) ans.push_back(matrix[top][j]);
        top++;
        // 右边：从上到下
        for (int i = top; i <= bottom && (int)ans.size() < k; i++) ans.push_back(matrix[i][right]);
        right--;
        // 下边：从右到左（只有在还有一行时才需要）
        if (top <= bottom) {
            for (int j = right; j >= left && (int)ans.size() < k; j--) ans.push_back(matrix[bottom][j]);
            bottom--;
        }
        // 左边：从下到上（只有在还有一列时才需要）
        if (left <= right) {
            for (int i = bottom; i >= top && (int)ans.size() < k; i--) ans.push_back(matrix[i][left]);
            left++;
        }
    }
    return ans;
}`,
      py: `def mxt_spiral_prefix_k(matrix, k):
    rows = len(matrix)
    cols = len(matrix[0])
    top = 0
    bottom = rows - 1
    left = 0
    right = cols - 1
    ans = []
    while top <= bottom and left <= right and len(ans) < k:
        # 上边：从左到右
        for j in range(left, right + 1):
            if len(ans) >= k:
                break
            ans.append(matrix[top][j])
        top += 1
        # 右边：从上到下
        for i in range(top, bottom + 1):
            if len(ans) >= k:
                break
            ans.append(matrix[i][right])
        right -= 1
        # 下边：从右到左（还有一行时才需要）
        if top <= bottom:
            for j in range(right, left - 1, -1):
                if len(ans) >= k:
                    break
                ans.append(matrix[bottom][j])
            bottom -= 1
        # 左边：从下到上（还有一列时才需要）
        if left <= right:
            for i in range(bottom, top - 1, -1):
                if len(ans) >= k:
                    break
                ans.append(matrix[i][left])
            left += 1
    return ans`,
      idea: ["用 `top / bottom / left / right` 四个边界框住还没走过的区域。", "每一轮依次走上边（左→右）、右边（上→下）、下边（右→左）、左边（下→上），每走完一条就把对应边界收进一格。", "每放一个元素都检查是否已经凑够 `k` 个，够了立刻停下，避免多走。"],
      time: "O(rows * cols)",
      space: "O(k)",
      methodName: "四边界收缩"
    },

    /* ---------------- 16. 非方阵的转置矩阵 ---------------- */
    {
      id: "mxt-transpose-matrix",
      title: "非方阵的转置矩阵",
      difficulty: "简单",
      fn: "mxt_transpose_matrix",
      params: [["matrix", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵 `matrix`，返回它的转置：新矩阵有 `cols` 行、`rows` 列，满足 `result[i][j] = matrix[j][i]`。行数与列数不要求相等。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["2x3 矩阵转置后是 3x2：新矩阵第 0 行是原矩阵第 0 列 1、4；第 1 行是 2、5；第 2 行是 3、6。", "单行矩阵 [1, 2, 3] 转置后变成 3x1 的 [[1], [2], [3]]。", "1x1 矩阵转置后还是它自己。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2, 3], [4, 5, 6]]],
        [[[1, 2, 3]]],
        [[[7]]],
        [[[1], [2]]],
        [[[0, 0], [0, 0], [0, 0]]]
      ],
      cpp: `vector<vector<int>> mxt_transpose_matrix(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    vector<vector<int>> ans;
    // 新矩阵有 cols 行，每行收集原矩阵同一列的所有元素
    for (int j = 0; j < cols; j++) {
        vector<int> row;
        for (int i = 0; i < rows; i++) row.push_back(matrix[i][j]);
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mxt_transpose_matrix(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    ans = []
    # 新矩阵有 cols 行，每行收集原矩阵同一列的所有元素
    for j in range(cols):
        row = []
        for i in range(rows):
            row.append(matrix[i][j])
        ans.append(row)
    return ans`,
      idea: ["转置就是把「行」和「列」互换，新矩阵的行数等于原矩阵的列数。", "新矩阵第 `j` 行按原矩阵第 `j` 列从上往下收集元素即可。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "行列互换"
    },

    /* ---------------- 17. 转置前后不同位置的个数 ---------------- */
    {
      id: "mxt-transpose-diff-count",
      title: "统计转置前后不同的位置数",
      difficulty: "中等",
      fn: "mxt_transpose_diff_count",
      params: [["matrix", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵 `matrix`，记 `m = min(rows, cols)`。只考虑行、列下标都小于 `m` 的位置 `(i, j)`，统计有多少个位置满足 `matrix[i][j] != matrix[j][i]`。每个位置各算一次，因此一对不相等的对称位置会算两次。返回这个个数。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["位置 (0, 1) 是 2、(1, 0) 是 3，两个位置都不同，对角线上两个位置相等，答案是 2。", "矩阵关于主对角线对称，没有任何位置不同，答案是 0。", "2x1 矩阵的 `m = 1`，只有 (0, 0) 一个位置且必然相等，答案是 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2], [2, 1]]],
        [[[1], [2]]],
        [[[5]]],
        [[[1, 2, 3], [4, 5, 6]]]
      ],
      cpp: `int mxt_transpose_diff_count(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    int m = rows < cols ? rows : cols;
    int cnt = 0;
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < m; j++) {
            if (matrix[i][j] != matrix[j][i]) cnt++;
        }
    }
    return cnt;
}`,
      py: `def mxt_transpose_diff_count(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    m = rows if rows < cols else cols
    cnt = 0
    for i in range(m):
        for j in range(m):
            if matrix[i][j] != matrix[j][i]:
                cnt += 1
    return cnt`,
      idea: ["转置后 `a[i][j]` 会挪到 `a[j][i]` 的位置，所以要比较的就是这一对位置上的值。", "只有当行列下标都小于 `min(rows, cols)` 时，这两个位置都存在，直接双重循环比较即可。", "每个位置独立计数，因此一对不同的对称位置会被算两次。"],
      time: "O(min(rows, cols)^2)",
      space: "O(1)",
      methodName: "对称位置比较"
    },

    /* ---------------- 18. 转置矩阵的副对角线元素 ---------------- */
    {
      id: "mxt-transpose-anti-diag",
      title: "转置矩阵的副对角线元素",
      difficulty: "中等",
      fn: "mxt_transpose_anti_diag",
      params: [["matrix", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵 `matrix`，先把它转置成 `cols x rows` 的新矩阵，再按**从右上角到左下角**的顺序返回转置矩阵的副对角线元素。这条副对角线一共有 `min(rows, cols)` 个元素。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["原矩阵转置后是 [[1, 3], [2, 4]]，副对角线从右上是 3、2，得到 [3, 2]。", "单行矩阵转置后是单列矩阵，副对角线只有最上面那个元素 1。", "1x1 矩阵转置后副对角线就是它自己 7。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3]]],
        [[[7]]],
        [[[1], [2], [3]]],
        [[[1, 2], [3, 4], [5, 6]]]
      ],
      cpp: `vector<int> mxt_transpose_anti_diag(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    // 先做转置，新矩阵有 cols 行 rows 列
    vector<vector<int>> t;
    for (int j = 0; j < cols; j++) {
        vector<int> row;
        for (int i = 0; i < rows; i++) row.push_back(matrix[i][j]);
        t.push_back(row);
    }
    int tr = (int)t.size();
    int tc = (int)t[0].size();
    vector<int> ans;
    // 副对角线从右上角 (0, tc-1) 开始，行号加一、列号减一，越界就停
    for (int i = 0; i < tr; i++) {
        int j = tc - 1 - i;
        if (j < 0) break;
        ans.push_back(t[i][j]);
    }
    return ans;
}`,
      py: `def mxt_transpose_anti_diag(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    # 先做转置，新矩阵有 cols 行 rows 列
    t = []
    for j in range(cols):
        row = []
        for i in range(rows):
            row.append(matrix[i][j])
        t.append(row)
    tr = len(t)
    tc = len(t[0])
    ans = []
    # 副对角线从右上角 (0, tc-1) 开始，行号加一、列号减一，越界就停
    for i in range(tr):
        j = tc - 1 - i
        if j < 0:
            break
        ans.append(t[i][j])
    return ans`,
      idea: ["先按转置的定义生成 `cols x rows` 的新矩阵。", "副对角线从新矩阵的右上角 `(0, cols_T - 1)` 开始，每一步行号加一、列号减一。", "列号减到负数就停，元素个数正好是 `min(rows, cols)`。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "先转置再取副对角线"
    },

    /* ---------------- 19. 边界元素和减内部元素和 ---------------- */
    {
      id: "mxt-boundary-sum-diff",
      title: "边界元素和减内部元素和",
      difficulty: "中等",
      fn: "mxt_boundary_sum_diff",
      params: [["matrix", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵。位于第一行、最后一行、第一列或最后一列的格子算「边界」，其余格子算「内部」。请返回**边界元素之和减去内部元素之和**；内部可能为空，此时内部和按 0 计算。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["2x2 矩阵四个格子全在边界上，边界和是 1 + 2 + 3 + 4 = 10，内部和 0，答案是 10。", "3x3 矩阵的边界和是 40、内部只剩中心的 5，答案是 35。", "单行矩阵整行都是边界，答案是这一行的和 1 + 2 + 3 = 6。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
        [[[1, 2, 3]]],
        [[[5]]],
        [[[1, 2], [3, 4], [5, 6]]]
      ],
      cpp: `int mxt_boundary_sum_diff(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    int bound = 0, inner = 0;
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            bool isBound = (i == 0 || i == rows - 1 || j == 0 || j == cols - 1);
            if (isBound) bound += matrix[i][j];
            else inner += matrix[i][j];
        }
    }
    return bound - inner;
}`,
      py: `def mxt_boundary_sum_diff(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    bound = 0
    inner = 0
    for i in range(rows):
        for j in range(cols):
            is_bound = (i == 0 or i == rows - 1 or j == 0 or j == cols - 1)
            if is_bound:
                bound += matrix[i][j]
            else:
                inner += matrix[i][j]
    return bound - inner`,
      idea: ["遍历每个格子，用「在第一行 / 最后一行 / 第一列 / 最后一列」判断它是不是边界。", "分别累加边界元素和与内部元素和。", "返回两者之差即可，内部为空时内部和自然是 0。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "分类累加"
    },

    /* ---------------- 20. 边界元素最大值与最小值之差 ---------------- */
    {
      id: "mxt-boundary-max-min-diff",
      title: "边界元素最大值与最小值之差",
      difficulty: "简单",
      fn: "mxt_boundary_max_min_diff",
      params: [["matrix", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵。位于第一行、最后一行、第一列或最后一列的格子算「边界」，请返回**边界元素的最大值减去边界元素的最小值**。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["2x2 矩阵四个格子全在边界上，最大值 4、最小值 1，差是 3。", "3x3 矩阵边界上的最大值是 9、最小值是 1，差是 8。", "只有一个元素时最大值等于最小值，差是 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
        [[[5]]],
        [[[-3, 0], [0, -3]]],
        [[[0, 7], [7, 0], [0, 7]]]
      ],
      cpp: `int mxt_boundary_max_min_diff(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    int hi = matrix[0][0], lo = matrix[0][0];
    bool first = true;
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            bool isBound = (i == 0 || i == rows - 1 || j == 0 || j == cols - 1);
            if (!isBound) continue;
            if (first) { hi = matrix[i][j]; lo = matrix[i][j]; first = false; }
            else {
                if (matrix[i][j] > hi) hi = matrix[i][j];
                if (matrix[i][j] < lo) lo = matrix[i][j];
            }
        }
    }
    return hi - lo;
}`,
      py: `def mxt_boundary_max_min_diff(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    hi = 0
    lo = 0
    first = True
    for i in range(rows):
        for j in range(cols):
            is_bound = (i == 0 or i == rows - 1 or j == 0 or j == cols - 1)
            if not is_bound:
                continue
            if first:
                hi = matrix[i][j]
                lo = matrix[i][j]
                first = False
            else:
                if matrix[i][j] > hi:
                    hi = matrix[i][j]
                if matrix[i][j] < lo:
                    lo = matrix[i][j]
    return hi - lo`,
      idea: ["遍历矩阵，只处理落在四条边上的格子。", "用第一个遇到的边界元素同时初始化最大值和最小值，之后逐个更新。", "最后返回最大值减最小值。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "边界上取极值"
    },

    /* ---------------- 21. 矩阵四个角上的元素之和 ---------------- */
    {
      id: "mxt-corner-sum",
      title: "矩阵四个角上的元素之和",
      difficulty: "简单",
      fn: "mxt_corner_sum",
      params: [["matrix", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵，返回**处在四个角上的元素之和**。当行数或列数为 1 时，同一个格子可能同时属于多个角，但**每个格子只算一次**。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["四个角分别是 1、2、3、4，和是 10。", "单行矩阵只有首尾两个角，和是 1 + 3 = 4。", "1x1 矩阵只有一个角，和就是它自己 5。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3]]],
        [[[5]]],
        [[[1], [2]]],
        [[[1, 2, 3], [4, 5, 6]]]
      ],
      cpp: `int mxt_corner_sum(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    int ri[4] = {0, 0, rows - 1, rows - 1};
    int ci[4] = {0, cols - 1, 0, cols - 1};
    vector<int> keys;
    int total = 0;
    for (int k = 0; k < 4; k++) {
        int key = ri[k] * 1000 + ci[k];
        bool seen = false;
        for (int t = 0; t < (int)keys.size(); t++) {
            if (keys[t] == key) { seen = true; break; }
        }
        if (seen) continue;         // 同一个角只算一次
        keys.push_back(key);
        total += matrix[ri[k]][ci[k]];
    }
    return total;
}`,
      py: `def mxt_corner_sum(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    rs = [0, 0, rows - 1, rows - 1]
    cs = [0, cols - 1, 0, cols - 1]
    keys = []
    total = 0
    for k in range(4):
        key = rs[k] * 1000 + cs[k]
        seen = False
        for t in range(len(keys)):
            if keys[t] == key:
                seen = True
                break
        if seen:
            continue                # 同一个角只算一次
        keys.append(key)
        total += matrix[rs[k]][cs[k]]
    return total`,
      idea: ["四个角的位置就是 `(0, 0)`、`(0, cols-1)`、`(rows-1, 0)`、`(rows-1, cols-1)`。", "对每个位置算出一个编码，已经加过的位置跳过，保证只在 1 行或 1 列时不会重复累加。"],
      time: "O(1)",
      space: "O(1)",
      methodName: "四角去重"
    },

    /* ---------------- 22. 按行优先顺序展平矩阵 ---------------- */
    {
      id: "mxt-flat-row-major",
      title: "按行优先顺序展平矩阵",
      difficulty: "简单",
      fn: "mxt_flat_row_major",
      params: [["matrix", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵，按**行优先**顺序把所有元素放进一个一维数组返回：先读第 0 行从左到右，再读第 1 行从左到右，依此类推。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["先读出第一行 1、2，再读第二行 3、4，得到 [1, 2, 3, 4]。", "单行矩阵展平后还是 [1, 2, 3]。", "1x1 矩阵展平后只有一个元素 5。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1, 2, 3]]],
        [[[5]]],
        [[[1], [2]]],
        [[[-1, 0], [0, -1]]]
      ],
      cpp: `vector<int> mxt_flat_row_major(vector<vector<int>>& matrix) {
    vector<int> ans;
    for (int i = 0; i < (int)matrix.size(); i++) {
        for (int j = 0; j < (int)matrix[i].size(); j++) ans.push_back(matrix[i][j]);
    }
    return ans;
}`,
      py: `def mxt_flat_row_major(matrix):
    ans = []
    for i in range(len(matrix)):
        for j in range(len(matrix[i])):
            ans.append(matrix[i][j])
    return ans`,
      idea: ["行优先就是最自然的两层循环：外层走行，内层走列。", "按这个顺序把元素逐个追加到一维数组里。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "两层循环"
    },

    /* ---------------- 23. 按列优先顺序展平矩阵 ---------------- */
    {
      id: "mxt-flat-col-major",
      title: "按列优先顺序展平矩阵",
      difficulty: "简单",
      fn: "mxt_flat_col_major",
      params: [["matrix", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵，按**列优先**顺序把所有元素放进一个一维数组返回：先读第 0 列从上到下，再读第 1 列从上到下，依此类推。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["先读出第 0 列 1、3，再读第 1 列 2、4，得到 [1, 3, 2, 4]。", "单列矩阵展平后就是从下到上的顺序 [1, 2]。", "单行矩阵按列优先读还是 [1, 2, 3]。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 2], [3, 4]]],
        [[[1], [2]]],
        [[[1, 2, 3]]],
        [[[5]]],
        [[[1, 2], [3, 4], [5, 6]]]
      ],
      cpp: `vector<int> mxt_flat_col_major(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    vector<int> ans;
    // 外层走列、内层走行，就是列优先
    for (int j = 0; j < cols; j++) {
        for (int i = 0; i < rows; i++) ans.push_back(matrix[i][j]);
    }
    return ans;
}`,
      py: `def mxt_flat_col_major(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    ans = []
    # 外层走列、内层走行，就是列优先
    for j in range(cols):
        for i in range(rows):
            ans.append(matrix[i][j])
    return ans`,
      idea: ["把两层循环的顺序反过来：外层走列，内层走行。", "按这个顺序逐个取出元素，就得到列优先的一维数组。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "内外层互换"
    },

    /* ---------------- 24. 同一行相邻元素差的绝对值之和 ---------------- */
    {
      id: "mxt-row-adj-diff-sum",
      title: "同一行相邻元素差的绝对值之和",
      difficulty: "简单",
      fn: "mxt_row_adj_diff_sum",
      params: [["matrix", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵。对每一行，把它**相邻两个元素的差的绝对值**累加起来（`|a - b|`、`|b - c|`……），再把所有行的结果相加返回。只有一列的矩阵每一行都没有相邻元素，结果为 0。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["第一行 |1 - 4| = 3，第二行 |2 - 3| = 1，总共 4。", "单列矩阵没有相邻元素，答案是 0。", "单行 [1, 2, 4] 的相邻差是 1、2，和是 3。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, 4], [2, 3]]],
        [[[1], [2]]],
        [[[1, 2, 4]]],
        [[[5]]],
        [[[7, -7], [-7, 7]]]
      ],
      cpp: `int mxt_row_adj_diff_sum(vector<vector<int>>& matrix) {
    int total = 0;
    for (int i = 0; i < (int)matrix.size(); i++) {
        for (int j = 1; j < (int)matrix[i].size(); j++) {
            int d = matrix[i][j] - matrix[i][j - 1];
            if (d < 0) d = -d;        // 取绝对值
            total += d;
        }
    }
    return total;
}`,
      py: `def mxt_row_adj_diff_sum(matrix):
    total = 0
    for i in range(len(matrix)):
        for j in range(1, len(matrix[i])):
            d = matrix[i][j] - matrix[i][j - 1]
            if d < 0:
                d = -d                # 取绝对值
            total += d
    return total`,
      idea: ["外层按行走，内层从第 1 列开始，把当前元素和前一个元素作差。", "差取绝对值后累加起来；只有一列时内层循环不会执行，结果为 0。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "逐行相邻作差"
    },

    /* ---------------- 25. 每列第一个负数所在的行号 ---------------- */
    {
      id: "mxt-col-first-negative",
      title: "每列第一个负数所在的行号",
      difficulty: "中等",
      fn: "mxt_col_first_negative",
      params: [["matrix", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定 `rows x cols` 的整数矩阵。对每一列从上往下找**第一个负数**，把它所在的行号放进数组；如果这一列没有负数，就放 `-1`。返回这个长度为 `cols` 的数组。`0` 不是负数。",
      constraints: ["1 <= rows <= 8", "1 <= cols <= 8", "-20 <= matrix[i][j] <= 20"],
      notes: ["第 0 列第一个负数是第 1 行的 -3，第 1 列第一个负数是第 0 行的 -2，得到 [1, 0]。", "两列都没有负数，答案是 [-1, -1]。", "单列矩阵的第一个负数在第 0 行，答案是 [0]。"],
      gen: function (r, i) {
        const rows = r.int(1, 8), cols = r.int(1, 8);
        return [r.matrix(rows, cols, -20, 20)];
      },
      edges: [
        [[[1, -2], [-3, 4]]],
        [[[1, 2], [3, 4]]],
        [[[-1], [-5]]],
        [[[0, -1], [1, 0]]],
        [[[5]]]
      ],
      cpp: `vector<int> mxt_col_first_negative(vector<vector<int>>& matrix) {
    int rows = (int)matrix.size();
    int cols = (int)matrix[0].size();
    vector<int> ans;
    for (int j = 0; j < cols; j++) {
        int found = -1;
        for (int i = 0; i < rows; i++) {
            if (matrix[i][j] < 0) { found = i; break; }   // 第一个负数就停
        }
        ans.push_back(found);
    }
    return ans;
}`,
      py: `def mxt_col_first_negative(matrix):
    rows = len(matrix)
    cols = len(matrix[0])
    ans = []
    for j in range(cols):
        found = -1
        for i in range(rows):
            if matrix[i][j] < 0:
                found = i
                break                 # 第一个负数就停
        ans.append(found)
    return ans`,
      idea: ["外层按列遍历，内层从第 0 行往下扫。", "遇到第一个小于 0 的元素就记下行号并结束这一列；整列扫完都没遇到就记 -1。"],
      time: "O(rows * cols)",
      space: "O(cols)",
      methodName: "逐列向下找"
    }
  ]
};
