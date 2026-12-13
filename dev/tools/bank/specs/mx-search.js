/* 喵站 · 题库 spec · 矩阵搜索（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件围绕「在矩阵里找东西」：
 * 有序矩阵二分 / 行列递增矩阵的右上角行走、01 网格的岛屿与连通块、
 * 洪水填充、网格最短路与到最近零的距离。每题任务和输入输出形状都不同。
 */
const TOPIC = "矩阵";

/* 生成一个「按行展开后整体升序」的矩阵，返回矩阵与全部取值 */
function fullSortedValues(r) {
  const rows = r.int(1, 5), cols = r.int(1, 5);
  const total = rows * cols;
  let cur = r.int(-40, 20);
  const vals = [];
  for (let t = 0; t < total; t++) {
    cur += r.int(1, 5);
    vals.push(cur);
  }
  const mat = [];
  for (let i = 0; i < rows; i++) {
    const row = [];
    for (let j = 0; j < cols; j++) row.push(vals[i * cols + j]);
    mat.push(row);
  }
  return { mat: mat, vals: vals, min: vals[0], max: vals[vals.length - 1] };
}

/* 生成行列都非递减的矩阵：值只由 i + j*rows 决定，所以两个方向都单调 */
function ascGrid(r) {
  const rows = r.int(1, 6), cols = r.int(1, 6);
  const base = r.int(0, 15);
  const mat = [];
  const vals = [];
  for (let i = 0; i < rows; i++) {
    const row = [];
    for (let j = 0; j < cols; j++) {
      const v = base + Math.floor((i + j * rows) / 2);
      row.push(v);
      vals.push(v);
    }
    mat.push(row);
  }
  const maxK = (rows - 1) + rows * (cols - 1);
  return { mat: mat, vals: vals, base: base, maxV: base + Math.floor(maxK / 2) };
}

/* 每行各自升序的矩阵 */
function rowsSortedGrid(r) {
  const rows = r.int(1, 6), cols = r.int(1, 6);
  const mat = [];
  const vals = [];
  for (let i = 0; i < rows; i++) {
    const row = [];
    let cur = r.int(-15, 5);
    for (let j = 0; j < cols; j++) {
      row.push(cur);
      vals.push(cur);
      cur += r.int(0, 4);
    }
    mat.push(row);
  }
  return { mat: mat, vals: vals };
}

/* 指定行列数的 01 网格 */
function binaryGrid(r, rows, cols, percent) {
  const g = [];
  for (let i = 0; i < rows; i++) {
    const row = [];
    for (let j = 0; j < cols; j++) row.push(r.int(1, 100) <= percent ? 1 : 0);
    g.push(row);
  }
  return g;
}

/* 颜色网格，颜色取 0..maxColor */
function colorGrid(r, maxColor) {
  const rows = r.int(1, 5), cols = r.int(1, 5);
  const mat = [];
  for (let i = 0; i < rows; i++) {
    const row = [];
    for (let j = 0; j < cols; j++) row.push(r.int(0, maxColor));
    mat.push(row);
  }
  return { mat: mat, rows: rows, cols: cols };
}

module.exports = {
  topic: TOPIC,
  problems: [
    /* ---------------- 1. 完全有序矩阵中查找目标值 ---------------- */
    {
      id: "mxe-sorted-matrix-contains",
      title: "完全有序矩阵中查找目标值",
      difficulty: "简单",
      fn: "sorted_matrix_contains",
      params: [["mat", "int[][]"], ["target", "int"]],
      ret: "bool",
      cases: 32,
      intro: "矩阵 `mat` 的每一行都从左到右升序，并且下一行的第一个元素大于上一行最后一个元素——也就是说把矩阵按行展开后是一个整体升序的数组。给定整数 `target`，判断它是否在矩阵中。",
      constraints: ["1 <= 行数, 列数 <= 5", "-1000 <= mat[i][j], target <= 1000"],
      notes: ["矩阵展开是 1,3,5,7,9,11，目标 5 在其中，返回 true。", "展开后的数组是 1,3,5,7,9,11，没有 4，返回 false。", "只有一个元素的矩阵，目标与它相等，返回 true。"],
      gen: function (r, i) {
        const g = fullSortedValues(r);
        const target = r.bool() ? r.pick(g.vals) : r.int(g.min - 3, g.max + 3);
        return [g.mat, target];
      },
      edges: [
        [[[1, 3, 5], [7, 9, 11]], 5],
        [[[1, 3, 5], [7, 9, 11]], 4],
        [[[2]], 2],
        [[[2]], 3],
        [[[1, 2], [3, 4]], 4]
      ],
      cpp: `bool sorted_matrix_contains(vector<vector<int>>& mat, int target) {
    // 整体升序，等价于一维有序数组，直接二分
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    int lo = 0, hi = rows * cols - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int v = mat[mid / cols][mid % cols];   // 一维下标还原成行列
        if (v == target) return true;
        if (v < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return false;
}`,
      py: `def sorted_matrix_contains(mat, target):
    # 整体升序，等价于一维有序数组，直接二分
    rows = len(mat)
    cols = len(mat[0])
    lo, hi = 0, rows * cols - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        v = mat[mid // cols][mid % cols]   # 一维下标还原成行列
        if v == target:
            return True
        if v < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return False`,
      idea: ["把矩阵按行展开看成一维有序数组，行列下标与一维下标的换算是 `mid / cols` 和 `mid % cols`。", "在这个一维数组上做标准二分，找到目标返回 `true`，循环结束仍没找到返回 `false`。"],
      time: "O(log(rows * cols))",
      space: "O(1)",
      methodName: "一维二分"
    },

    /* ---------------- 2. 完全有序矩阵中目标元素的下标 ---------------- */
    {
      id: "mxe-sorted-matrix-index",
      title: "完全有序矩阵中目标元素的下标",
      difficulty: "简单",
      fn: "sorted_matrix_index",
      params: [["mat", "int[][]"], ["target", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "矩阵 `mat` 按行展开后整体升序。给定 `target`，返回它在矩阵中的位置 `[row, col]`；如果不存在，返回 `[-1, -1]`。矩阵里的元素互不相同。",
      constraints: ["1 <= 行数, 列数 <= 5", "矩阵元素互不相同", "-1000 <= mat[i][j], target <= 1000"],
      notes: ["展开是 1,3,5,7，5 在第二行第一列，返回 [1, 0]。", "8 不在矩阵里，返回 [-1, -1]。", "只有一个元素且相等，下标是 [0, 0]。"],
      gen: function (r, i) {
        const g = fullSortedValues(r);
        const target = r.bool() ? r.pick(g.vals) : r.int(g.min - 3, g.max + 3);
        return [g.mat, target];
      },
      edges: [
        [[[1, 3], [5, 7]], 5],
        [[[1, 3], [5, 7]], 8],
        [[[9]], 9],
        [[[9]], 1],
        [[[1, 2, 3]], 2]
      ],
      cpp: `vector<int> sorted_matrix_index(vector<vector<int>>& mat, int target) {
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    // 在一维有序序列上二分，找到后把下标拆回行列
    int lo = 0, hi = rows * cols - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int v = mat[mid / cols][mid % cols];
        if (v == target) {
            vector<int> ans;
            ans.push_back(mid / cols);
            ans.push_back(mid % cols);
            return ans;
        }
        if (v < target) lo = mid + 1;
        else hi = mid - 1;
    }
    vector<int> miss;
    miss.push_back(-1);
    miss.push_back(-1);
    return miss;
}`,
      py: `def sorted_matrix_index(mat, target):
    rows = len(mat)
    cols = len(mat[0])
    # 在一维有序序列上二分，找到后把下标拆回行列
    lo, hi = 0, rows * cols - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        v = mat[mid // cols][mid % cols]
        if v == target:
            return [mid // cols, mid % cols]
        if v < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return [-1, -1]`,
      idea: ["先把矩阵按行展开的序号当成一维有序数组的下标，二分找目标。", "命中后第 `mid` 个元素在第 `mid / cols` 行、第 `mid % cols` 列；找不到就返回 `[-1, -1]`。"],
      time: "O(log(rows * cols))",
      space: "O(1)",
      methodName: "一维二分定位"
    },

    /* ---------------- 3. 完全有序矩阵中目标的插入位置 ---------------- */
    {
      id: "mxe-sorted-matrix-insert-pos",
      title: "完全有序矩阵中目标的插入位置",
      difficulty: "简单",
      fn: "sorted_matrix_insert_pos",
      params: [["mat", "int[][]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "矩阵 `mat` 按行展开后整体升序。把矩阵按行展开成长度为 `rows * cols` 的序列，若把 `target` 插入其中并保持升序，返回它应该插在下标几的位置（同样的数已存在时插在它们前面，即第一个大于等于它的位置）。",
      constraints: ["1 <= 行数, 列数 <= 5", "-1000 <= mat[i][j], target <= 1000"],
      notes: ["展开是 1,3,5,7，4 应该插在下标 2。", "目标比所有元素都小，插在下标 0。", "目标比所有元素都大，插在末尾下标 4。"],
      gen: function (r, i) {
        const g = fullSortedValues(r);
        const target = r.bool() ? r.pick(g.vals) : r.int(g.min - 3, g.max + 3);
        return [g.mat, target];
      },
      edges: [
        [[[1, 3], [5, 7]], 4],
        [[[1, 3], [5, 7]], 0],
        [[[1, 3], [5, 7]], 9],
        [[[1, 3], [5, 7]], 5],
        [[[2, 4, 6]], 3]
      ],
      cpp: `int sorted_matrix_insert_pos(vector<vector<int>>& mat, int target) {
    // 就是在一维序列里找下界 lower_bound 的位置
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    int lo = 0, hi = rows * cols;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        int v = mat[mid / cols][mid % cols];
        if (v < target) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}`,
      py: `def sorted_matrix_insert_pos(mat, target):
    # 就是在一维序列里找下界 lower_bound 的位置
    rows = len(mat)
    cols = len(mat[0])
    lo, hi = 0, rows * cols
    while lo < hi:
        mid = lo + (hi - lo) // 2
        v = mat[mid // cols][mid % cols]
        if v < target:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
      idea: ["把问题换成「有序一维数组中第一个大于等于目标的下标」。", "二分时如果中间值小于目标就收缩左边界，否则收缩右边界，最后 `lo == hi` 就是插入位置。"],
      time: "O(log(rows * cols))",
      space: "O(1)",
      methodName: "二分下界"
    },

    /* ---------------- 4. 行列均递增矩阵中查找目标 ---------------- */
    {
      id: "mxe-grid-search-exists",
      title: "行列均递增矩阵中查找目标",
      difficulty: "中等",
      fn: "grid_search_exists",
      params: [["mat", "int[][]"], ["target", "int"]],
      ret: "bool",
      cases: 32,
      intro: "矩阵 `mat` 的每一行从左到右非递减，每一列从上到下也非递减（但不同行之间可能交错，按行展开不一定升序）。判断 `target` 是否出现在矩阵中。",
      constraints: ["1 <= 行数, 列数 <= 6", "0 <= mat[i][j], target <= 40"],
      notes: ["从右上角出发：5 的左边是 4 比它小，下边是 8 比它大，沿着阶梯走能找到 5。", "目标 10 比矩阵里最大的 9 还大，找不到，返回 false。", "两个 2，目标 2 能找到。"],
      gen: function (r, i) {
        const g = ascGrid(r);
        let target;
        if (r.bool()) target = r.pick(g.vals);
        else target = r.int(Math.max(0, g.base - 2), g.maxV + 2);
        return [g.mat, target];
      },
      edges: [
        [[[1, 4, 7], [2, 5, 8], [3, 6, 9]], 5],
        [[[1, 4, 7], [2, 5, 8], [3, 6, 9]], 10],
        [[[1, 2], [2, 3]], 2],
        [[[1, 2], [2, 3]], 4],
        [[[5]], 5]
      ],
      cpp: `bool grid_search_exists(vector<vector<int>>& mat, int target) {
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    // 从右上角开始：当前值比目标大就往左走，比目标小就往下走
    int i = 0, j = cols - 1;
    while (i < rows && j >= 0) {
        if (mat[i][j] == target) return true;
        if (mat[i][j] > target) j--;
        else i++;
    }
    return false;
}`,
      py: `def grid_search_exists(mat, target):
    rows = len(mat)
    cols = len(mat[0])
    # 从右上角开始：当前值比目标大就往左走，比目标小就往下走
    i, j = 0, cols - 1
    while i < rows and j >= 0:
        if mat[i][j] == target:
            return True
        if mat[i][j] > target:
            j -= 1
        else:
            i += 1
    return False`,
      idea: ["从右上角 `(0, cols-1)` 出发，这个位置的特点是「左边的都比它小、下边的都比它大」。", "每比较一次就能排除一整行或一整列：当前值大于目标就往左，小于目标就往下。", "走到边界外还没命中就说明不存在。"],
      time: "O(rows + cols)",
      space: "O(1)",
      methodName: "右上角阶梯搜索"
    },

    /* ---------------- 5. 行列递增矩阵中小于目标的元素个数 ---------------- */
    {
      id: "mxe-grid-count-less",
      title: "行列递增矩阵中小于目标的元素个数",
      difficulty: "中等",
      fn: "grid_count_less",
      params: [["mat", "int[][]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "矩阵 `mat` 的每一行、每一列都非递减。请数出矩阵中**严格小于** `target` 的元素个数，要求比直接扫整个矩阵更快。",
      constraints: ["1 <= 行数, 列数 <= 6", "0 <= mat[i][j], target <= 40"],
      notes: ["从右上角往左下扫：遇到 5 不小于目标就左移一行，遇到 4 就把这一列到 4 为止累计上，最后得到 4 个。", "目标 0 比所有元素都小，一个都不算。", "目标 10 比所有元素都大，6 个元素全算。"],
      gen: function (r, i) {
        const g = ascGrid(r);
        const target = r.int(Math.max(0, g.base - 2), g.maxV + 2);
        return [g.mat, target];
      },
      edges: [
        [[[1, 4, 7], [2, 5, 8], [3, 6, 9]], 5],
        [[[1, 4, 7], [2, 5, 8], [3, 6, 9]], 0],
        [[[1, 4, 7], [2, 5, 8], [3, 6, 9]], 10],
        [[[1, 2], [2, 3]], 2],
        [[[5, 5], [5, 5]], 6]
      ],
      cpp: `int grid_count_less(vector<vector<int>>& mat, int target) {
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    // 从右上角走：当前值小于目标时，这一列从 0 到 i 行都小于目标，全部计入
    int i = 0, j = cols - 1, cnt = 0;
    while (i < rows && j >= 0) {
        if (mat[i][j] < target) {
            cnt += i + 1;   // 第 j 列第 0..i 行都满足
            j--;            // 这一列数完了，换左边一列
        } else {
            i++;            // 这一行剩下的都不满足，往下走
        }
    }
    return cnt;
}`,
      py: `def grid_count_less(mat, target):
    rows = len(mat)
    cols = len(mat[0])
    # 从右上角走：当前值小于目标时，这一列从 0 到 i 行都小于目标
    i, j = 0, cols - 1
    cnt = 0
    while i < rows and j >= 0:
        if mat[i][j] < target:
            cnt += i + 1   # 第 j 列第 0..i 行都满足
            j -= 1
        else:
            i += 1
    return cnt`,
      idea: ["仍然从右上角出发，利用「当前值大于它左边所有元素、大于它上面所有元素」这一点。", "如果当前值小于目标，说明这一列从第 0 行到当前行都小于目标，一次性加 `i + 1` 个，然后向左一列。", "否则当前值不小于目标，这一行右边的都更大，直接向下走一行。"],
      time: "O(rows + cols)",
      space: "O(1)",
      methodName: "右上角阶梯计数"
    },

    /* ---------------- 6. 行列递增矩阵中目标的出现次数 ---------------- */
    {
      id: "mxe-grid-count-equal",
      title: "行列递增矩阵中目标的出现次数",
      difficulty: "中等",
      fn: "grid_count_equal",
      params: [["mat", "int[][]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "矩阵 `mat` 的每一行、每一列都非递减，所以同一个值可能重复出现。请统计 `target` 在矩阵里出现了多少次。",
      constraints: ["1 <= 行数, 列数 <= 6", "0 <= mat[i][j], target <= 40"],
      notes: ["目标 2 在矩阵里出现两次，返回 2。", "目标 4 不在矩阵里（最大是 3）。", "目标 1 出现一次。"],
      gen: function (r, i) {
        const g = ascGrid(r);
        let target;
        if (r.bool()) target = r.pick(g.vals);
        else target = r.int(Math.max(0, g.base - 2), g.maxV + 2);
        return [g.mat, target];
      },
      edges: [
        [[[1, 2], [2, 3]], 2],
        [[[1, 2], [2, 3]], 4],
        [[[1, 2], [2, 3]], 1],
        [[[2, 2, 2], [2, 2, 2]], 2],
        [[[0, 1], [1, 1]], 1]
      ],
      cpp: `int grid_count_equal(vector<vector<int>>& mat, int target) {
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    // 第一次走：数出小于等于目标的元素个数
    int i = 0, j = cols - 1, le = 0;
    while (i < rows && j >= 0) {
        if (mat[i][j] <= target) {
            le += i + 1;   // 第 j 列第 0..i 行都满足
            j--;
        } else {
            i++;
        }
    }
    // 第二次走：数出严格小于目标的元素个数
    i = 0;
    j = cols - 1;
    int lt = 0;
    while (i < rows && j >= 0) {
        if (mat[i][j] < target) {
            lt += i + 1;
            j--;
        } else {
            i++;
        }
    }
    return le - lt;
}`,
      py: `def grid_count_equal(mat, target):
    rows = len(mat)
    cols = len(mat[0])
    # 第一次走：数出小于等于目标的元素个数
    i, j, le = 0, cols - 1, 0
    while i < rows and j >= 0:
        if mat[i][j] <= target:
            le += i + 1   # 第 j 列第 0..i 行都满足
            j -= 1
        else:
            i += 1
    # 第二次走：数出严格小于目标的元素个数
    i, j, lt = 0, cols - 1, 0
    while i < rows and j >= 0:
        if mat[i][j] < target:
            lt += i + 1
            j -= 1
        else:
            i += 1
    return le - lt`,
      idea: ["先写一个辅助函数，用右上角阶梯法数出「小于等于某个值」的元素个数。", "那么「等于目标」的个数 = 小于等于目标的个数 - 小于等于目标减一的个数。", "两次阶梯扫描就能得到答案，不必遍历整个矩阵。"],
      time: "O(rows + cols)",
      space: "O(1)",
      methodName: "两次阶梯扫描"
    },

    /* ---------------- 7. 行列递增矩阵中第k小的元素 ---------------- */
    {
      id: "mxe-grid-kth-smallest",
      title: "行列递增矩阵中第k小的元素",
      difficulty: "中等",
      fn: "grid_kth_smallest",
      params: [["mat", "int[][]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "矩阵 `mat` 的每一行、每一列都非递减。把矩阵里所有元素从小到大排列后，返回第 `k` 小的值（`k` 从 1 开始计数，重复的元素各算一个）。",
      constraints: ["1 <= 行数, 列数 <= 6", "1 <= k <= 行数 * 列数", "0 <= mat[i][j] <= 40"],
      notes: ["元素排序是 1,3,5,7，第 2 小是 3。", "元素排序是 1,2,3,4，第 1 小是 1。", "有重复值 2，排序是 2,2,2,2,2,2，第 3 小仍是 2。"],
      gen: function (r, i) {
        const g = ascGrid(r);
        const k = r.int(1, g.vals.length);
        return [g.mat, k];
      },
      edges: [
        [[[1, 5], [3, 7]], 2],
        [[[1, 5], [3, 7]], 1],
        [[[2, 2, 2], [2, 2, 2]], 3],
        [[[1, 2], [2, 3]], 4],
        [[[9]], 1]
      ],
      cpp: `int grid_kth_smallest(vector<vector<int>>& mat, int k) {
    // 矩阵最多 36 个元素，全部收集起来排序后取第 k 个最直观
    vector<int> all;
    for (int i = 0; i < (int)mat.size(); i++) {
        for (int j = 0; j < (int)mat[i].size(); j++) all.push_back(mat[i][j]);
    }
    sort(all.begin(), all.end());
    return all[k - 1];
}`,
      py: `def grid_kth_smallest(mat, k):
    # 矩阵最多 36 个元素，全部收集起来排序后取第 k 个
    all_vals = []
    for row in mat:
        for v in row:
            all_vals.append(v)
    all_vals.sort()
    return all_vals[k - 1]`,
      idea: ["这道题规模很小，最直接的做法是把所有元素倒进一个数组。", "把数组升序排序，第 `k` 小就是排序后下标 `k - 1` 的元素。", "如果规模更大可以改成对值域二分，用阶梯计数判断有多少元素不超过某个值。"],
      time: "O(rows * cols * log(rows * cols))",
      space: "O(rows * cols)",
      methodName: "收集后排序",
      challenge: "O(rows * cols)"
    },

    /* ---------------- 8. 每行升序矩阵中目标所在的最小行号 ---------------- */
    {
      id: "mxe-rows-sorted-find-row",
      title: "每行升序矩阵中目标所在的最小行号",
      difficulty: "简单",
      fn: "rows_sorted_find_row",
      params: [["mat", "int[][]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "矩阵 `mat` 的每一行都各自从左到右非递减，但行与行之间没有关系。请返回包含 `target` 的**最小行号**（行号从 0 开始）；如果没有任何一行含有它，返回 `-1`。",
      constraints: ["1 <= 行数, 列数 <= 6", "-100 <= mat[i][j], target <= 100"],
      notes: ["第一行 1,3,5 含有 4 吗？没有；第二行 2,4,6 含有 4，行号是 1。", "3 在第一行里就有，返回 0。", "8 在所有行里都不存在，返回 -1。"],
      gen: function (r, i) {
        const g = rowsSortedGrid(r);
        let target;
        if (r.bool()) target = r.pick(g.vals);
        else target = r.int(-16, 30);
        return [g.mat, target];
      },
      edges: [
        [[[1, 3, 5], [2, 4, 6]], 4],
        [[[1, 3, 5], [2, 4, 6]], 3],
        [[[1, 3, 5], [2, 4, 6]], 8],
        [[[7], [9], [7]], 9],
        [[[1, 1], [1, 1]], 1]
      ],
      cpp: `int rows_sorted_find_row(vector<vector<int>>& mat, int target) {
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    // 每一行单独二分，从上往下找，第一个找到的行号就是最小的
    for (int i = 0; i < rows; i++) {
        int lo = 0, hi = cols - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (mat[i][mid] == target) return i;
            if (mat[i][mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}`,
      py: `def rows_sorted_find_row(mat, target):
    # 每一行单独二分，从上往下找，第一个找到的行号就是最小的
    for i, row in enumerate(mat):
        lo, hi = 0, len(row) - 1
        while lo <= hi:
            mid = lo + (hi - lo) // 2
            if row[mid] == target:
                return i
            if row[mid] < target:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1`,
      idea: ["每行都有序，可以对每一行单独做二分查找。", "从第 0 行开始往下查，第一次命中的行号天然就是最小的行号。", "所有行都查完没有命中，返回 `-1`。"],
      time: "O(rows * log(cols))",
      space: "O(1)",
      methodName: "逐行二分"
    },

    /* ---------------- 9. 每行升序矩阵中每行首个不小于目标的位置 ---------------- */
    {
      id: "mxe-rows-first-geq",
      title: "每行升序矩阵中每行首个不小于目标的位置",
      difficulty: "简单",
      fn: "rows_first_geq",
      params: [["mat", "int[][]"], ["target", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "矩阵 `mat` 的每一行都从左到右非递减。对每一行，找出该行中**第一个大于等于** `target` 的元素列号；如果该行的元素全都小于 `target`，就记 `-1`。按行顺序返回这些列号组成的数组。",
      constraints: ["1 <= 行数, 列数 <= 6", "-100 <= mat[i][j], target <= 100"],
      notes: ["第一行 1,3,5 中第一个不小于 3 的是下标 1；第二行 3,4,6 中第一个不小于 3 的是下标 0，返回 [1, 0]。", "目标 0 比所有元素都小，每行都返回列号 0。", "目标 99 比所有元素都大，每行都返回 -1。"],
      gen: function (r, i) {
        const g = rowsSortedGrid(r);
        let target;
        if (r.bool()) target = r.pick(g.vals);
        else target = r.int(-16, 30);
        return [g.mat, target];
      },
      edges: [
        [[[1, 3, 5], [3, 4, 6]], 3],
        [[[1, 3, 5], [3, 4, 6]], 0],
        [[[1, 3, 5], [3, 4, 6]], 99],
        [[[2, 2, 2]], 2],
        [[[1, 2], [3, 4]], 2]
      ],
      cpp: `vector<int> rows_first_geq(vector<vector<int>>& mat, int target) {
    vector<int> ans;
    // 每行找下界：第一个 >= target 的位置
    for (int i = 0; i < (int)mat.size(); i++) {
        int cols = (int)mat[i].size();
        int lo = 0, hi = cols;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (mat[i][mid] < target) lo = mid + 1;
            else hi = mid;
        }
        ans.push_back(lo < cols ? lo : -1);
    }
    return ans;
}`,
      py: `def rows_first_geq(mat, target):
    ans = []
    # 每行找下界：第一个 >= target 的位置
    for row in mat:
        lo, hi = 0, len(row)
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if row[mid] < target:
                lo = mid + 1
            else:
                hi = mid
        ans.append(lo if lo < len(row) else -1)
    return ans`,
      idea: ["对每一行求「第一个不小于目标的下标」，就是二分里的下界。", "二分结束时 `lo` 指向下界，若它等于该行长度说明没有元素满足，记 `-1`。", "把所有行的结果依次收进数组返回。"],
      time: "O(rows * log(cols))",
      space: "O(rows)",
      methodName: "逐行二分下界"
    },

    /* ---------------- 10. 每行升序矩阵中每行最后一个不大于目标的位置 ---------------- */
    {
      id: "mxe-rows-last-leq",
      title: "每行升序矩阵中每行最后一个不大于目标的位置",
      difficulty: "简单",
      fn: "rows_last_leq",
      params: [["mat", "int[][]"], ["target", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "矩阵 `mat` 的每一行都从左到右非递减。对每一行，找出该行中**最后一个小于等于** `target` 的元素列号；如果该行所有元素都大于 `target`，就记 `-1`。按行顺序返回这些列号组成的数组。",
      constraints: ["1 <= 行数, 列数 <= 6", "-100 <= mat[i][j], target <= 100"],
      notes: ["第一行 1,3,5 中最后一个不大于 4 的是 3，列号 1；第二行 2,4,6 中不大于 4 的是 4，列号 1，返回 [1, 1]。", "目标 0 比所有元素都小，每行都返回 -1。", "目标很大时每行都返回最后一个列号。"],
      gen: function (r, i) {
        const g = rowsSortedGrid(r);
        let target;
        if (r.bool()) target = r.pick(g.vals);
        else target = r.int(-16, 30);
        return [g.mat, target];
      },
      edges: [
        [[[1, 3, 5], [2, 4, 6]], 4],
        [[[1, 3, 5], [2, 4, 6]], 0],
        [[[1, 3, 5], [2, 4, 6]], 99],
        [[[2, 2, 2]], 2],
        [[[1, 2], [3, 4]], 2]
      ],
      cpp: `vector<int> rows_last_leq(vector<vector<int>>& mat, int target) {
    vector<int> ans;
    // 每行找上界：第一个 > target 的位置再减一
    for (int i = 0; i < (int)mat.size(); i++) {
        int cols = (int)mat[i].size();
        int lo = 0, hi = cols;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (mat[i][mid] <= target) lo = mid + 1;
            else hi = mid;
        }
        ans.push_back(lo == 0 ? -1 : lo - 1);
    }
    return ans;
}`,
      py: `def rows_last_leq(mat, target):
    ans = []
    # 每行找上界：第一个 > target 的位置再减一
    for row in mat:
        lo, hi = 0, len(row)
        while lo < hi:
            mid = lo + (hi - lo) // 2
            if row[mid] <= target:
                lo = mid + 1
            else:
                hi = mid
        ans.append(-1 if lo == 0 else lo - 1)
    return ans`,
      idea: ["「最后一个不大于目标」就是第一个严格大于目标的位置再往左一格。", "对每行二分求出上界（第一个 `>` 目标的位置），减一就是答案。", "若上界是 0，说明该行没有元素满足，记 `-1`。"],
      time: "O(rows * log(cols))",
      space: "O(rows)",
      methodName: "逐行二分上界"
    },

    /* ---------------- 11. 01 网格中岛屿的数量 ---------------- */
    {
      id: "mxe-island-total-count",
      title: "01 网格中岛屿的数量",
      difficulty: "中等",
      fn: "island_total_count",
      params: [["grid", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "网格 `grid` 里 `1` 表示陆地、`0` 表示海水。上下左右四个方向相邻的陆地连成一座岛（斜对角不算）。请返回网格中岛屿的总数。",
      constraints: ["1 <= 行数, 列数 <= 6", "grid[i][j] 只会是 0 或 1"],
      notes: ["左上角三个 1 连成一座岛，右下角单独一个 1 是第二座岛，返回 2。", "四个 1 围成一圈，四连通下是一整座岛，返回 1。", "全是海水时没有任何岛，返回 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 6), cols = r.int(1, 6);
        return [binaryGrid(r, rows, cols, r.pick([25, 40, 55, 70]))];
      },
      edges: [
        [[[1, 1, 0], [0, 1, 0], [0, 0, 1]]],
        [[[1, 1], [1, 1]]],
        [[[0, 0], [0, 0]]],
        [[[1, 0, 1]]],
        [[[1, 1, 1], [1, 1, 1]]]
      ],
      cpp: `int island_total_count(vector<vector<int>>& grid) {
    int rows = (int)grid.size(), cols = (int)grid[0].size();
    int cnt = 0;
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (grid[i][j] != 1) continue;
            cnt++;                          // 找到新岛，计数加一
            // 用手工栈把这座岛整片淹掉
            vector<int> st;
            st.push_back(i * cols + j);
            grid[i][j] = 0;
            while (!st.empty()) {
                int idx = st.back();
                st.pop_back();
                int r = idx / cols, c = idx % cols;
                int dr[4] = {-1, 1, 0, 0};
                int dc[4] = {0, 0, -1, 1};
                for (int k = 0; k < 4; k++) {
                    int nr = r + dr[k], nc = c + dc[k];
                    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == 1) {
                        grid[nr][nc] = 0;
                        st.push_back(nr * cols + nc);
                    }
                }
            }
        }
    }
    return cnt;
}`,
      py: `def island_total_count(grid):
    rows = len(grid)
    cols = len(grid[0])
    cnt = 0
    for i in range(rows):
        for j in range(cols):
            if grid[i][j] != 1:
                continue
            cnt += 1                       # 找到新岛，计数加一
            # 用栈把这座岛整片淹掉
            stack = [(i, j)]
            grid[i][j] = 0
            while stack:
                r, c = stack.pop()
                for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                        grid[nr][nc] = 0
                        stack.append((nr, nc))
    return cnt`,
      idea: ["扫描每个格子，一旦遇到还没被访问过的 `1`，就说明发现了一座新岛，计数器加一。", "从这块陆地出发做一次深度优先搜索，把与它四连通的所有陆地都标记成 `0`（相当于淹掉）。", "继续扫描，剩下的 `1` 一定属于别的岛；扫描结束计数器就是岛屿总数。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "洪水填充计数"
    },

    /* ---------------- 12. 01 网格中最大岛屿的面积 ---------------- */
    {
      id: "mxe-island-largest-area",
      title: "01 网格中最大岛屿的面积",
      difficulty: "中等",
      fn: "island_largest_area",
      params: [["grid", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "网格 `grid` 中 `1` 是陆地、`0` 是海水，上下左右四连通算同一座岛。请返回所有岛屿中**面积最大**的那座岛包含的陆地格子数；如果没有陆地，返回 `0`。",
      constraints: ["1 <= 行数, 列数 <= 7", "grid[i][j] 只会是 0 或 1"],
      notes: ["左边三格竖着连成一座面积为 3 的岛，右边单独一格面积 1，最大是 3。", "整个网格都是陆地，最大面积就是全部 6 格。", "没有陆地，返回 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 7), cols = r.int(1, 7);
        return [binaryGrid(r, rows, cols, r.pick([30, 45, 60, 75]))];
      },
      edges: [
        [[[1, 0, 1], [1, 0, 0], [1, 0, 1]]],
        [[[1, 1, 1], [1, 1, 1]]],
        [[[0, 0], [0, 0]]],
        [[[1]]],
        [[[1, 0], [1, 1]]]
      ],
      cpp: `int island_largest_area(vector<vector<int>>& grid) {
    int rows = (int)grid.size(), cols = (int)grid[0].size();
    int best = 0;
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (grid[i][j] != 1) continue;
            int area = 0;
            vector<int> st;
            st.push_back(i * cols + j);
            grid[i][j] = 0;
            while (!st.empty()) {
                int idx = st.back();
                st.pop_back();
                area++;
                int r = idx / cols, c = idx % cols;
                int dr[4] = {-1, 1, 0, 0};
                int dc[4] = {0, 0, -1, 1};
                for (int k = 0; k < 4; k++) {
                    int nr = r + dr[k], nc = c + dc[k];
                    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == 1) {
                        grid[nr][nc] = 0;
                        st.push_back(nr * cols + nc);
                    }
                }
            }
            if (area > best) best = area;
        }
    }
    return best;
}`,
      py: `def island_largest_area(grid):
    rows = len(grid)
    cols = len(grid[0])
    best = 0
    for i in range(rows):
        for j in range(cols):
            if grid[i][j] != 1:
                continue
            area = 0
            stack = [(i, j)]
            grid[i][j] = 0
            while stack:
                r, c = stack.pop()
                area += 1
                for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                        grid[nr][nc] = 0
                        stack.append((nr, nc))
            if area > best:
                best = area
    return best`,
      idea: ["和数岛屿一样扫描，但这次每遇到一座新岛就统计它的大小。", "用深度优先搜索把整座岛淹掉，同时累加访问到的格子数。", "用这个面积和之前最大的面积比较，最后返回最大值。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "逐岛统计面积"
    },

    /* ---------------- 13. 01 网格中所有岛屿的周长总和 ---------------- */
    {
      id: "mxe-island-perimeter-sum",
      title: "01 网格中所有岛屿的周长总和",
      difficulty: "中等",
      fn: "island_perimeter_sum",
      params: [["grid", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "网格 `grid` 中 `1` 是陆地、`0` 是海水。每座岛的四条边中，贴着海水或贴着网格外边界的那部分算作岛的周长。请返回网格中**所有岛屿周长之和**。",
      constraints: ["1 <= 行数, 列数 <= 7", "grid[i][j] 只会是 0 或 1"],
      notes: ["整块 2x2 陆地的周长是 8。", "只有一格陆地时，四边都贴着海水，周长是 4。", "竖着两格陆地，周长是 6。"],
      gen: function (r, i) {
        const rows = r.int(1, 7), cols = r.int(1, 7);
        return [binaryGrid(r, rows, cols, r.pick([30, 45, 60, 75]))];
      },
      edges: [
        [[[1, 1], [1, 1]]],
        [[[1]]],
        [[[1], [1]]],
        [[[1, 0, 1]]],
        [[[0, 1, 0], [1, 1, 1], [0, 1, 0]]]
      ],
      cpp: `int island_perimeter_sum(vector<vector<int>>& grid) {
    int rows = (int)grid.size(), cols = (int)grid[0].size();
    int total = 0;
    // 每个陆地格先贡献 4 条边，每和一块相邻陆地贴在一起就少 2 条
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (grid[i][j] != 1) continue;
            total += 4;
            if (i > 0 && grid[i - 1][j] == 1) total -= 2;
            if (j > 0 && grid[i][j - 1] == 1) total -= 2;
        }
    }
    return total;
}`,
      py: `def island_perimeter_sum(grid):
    rows = len(grid)
    cols = len(grid[0])
    total = 0
    # 每个陆地格先贡献 4 条边，每和一块相邻陆地贴在一起就少 2 条
    for i in range(rows):
        for j in range(cols):
            if grid[i][j] != 1:
                continue
            total += 4
            if i > 0 and grid[i - 1][j] == 1:
                total -= 2
            if j > 0 and grid[i][j - 1] == 1:
                total -= 2
    return total`,
      idea: ["每块陆地单独看都有 4 条边，所以先把每个陆地格的 4 条边都加上。", "两块陆地上下或左右相邻时，中间那两条边被盖住了，要各减去 2。", "只看右边和下边（或上边和左边）去重，一遍遍历就能算完所有岛屿的周长总和。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "数陆地与相邻边"
    },

    /* ---------------- 14. 与边界不相连的陆地格子数 ---------------- */
    {
      id: "mxe-island-inland-cells",
      title: "与边界不相连的陆地格子数",
      difficulty: "中等",
      fn: "island_inland_cells",
      params: [["grid", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "网格 `grid` 中 `1` 是陆地、`0` 是海水，四连通。请返回**没有通过任何路径与网格边界相连**的陆地格子数。换句话说，把贴着边界的那一圈陆地连出去能到达的陆地都排除，剩下的封闭陆地块里一共有多少格。",
      constraints: ["1 <= 行数, 列数 <= 7", "grid[i][j] 只会是 0 或 1"],
      notes: ["中间的 1 被一圈 0 围住，无法连到边界，返回 1。", "所有陆地都在最外圈，全部与边界相连，返回 0。", "1x1 网格里的陆地本身就贴着边界，返回 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 7), cols = r.int(1, 7);
        return [binaryGrid(r, rows, cols, r.pick([30, 45, 60, 75]))];
      },
      edges: [
        [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]],
        [[[1, 1], [1, 1]]],
        [[[1]]],
        [[[0, 1, 0], [0, 0, 0], [0, 0, 0]]],
        [[[1, 0, 0], [0, 1, 0], [0, 0, 0]]]
      ],
      cpp: `int island_inland_cells(vector<vector<int>>& grid) {
    int rows = (int)grid.size(), cols = (int)grid[0].size();
    vector<vector<int>> mark;
    for (int ti = 0; ti < rows; ti++) {
        vector<int> trow(cols, 0);
        mark.push_back(trow);
    }
    // 先把贴着边界的所有陆地入栈，标记成「和边界连通」
    vector<int> st;
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (i != 0 && i != rows - 1 && j != 0 && j != cols - 1) continue;
            if (grid[i][j] == 1 && mark[i][j] == 0) {
                mark[i][j] = 1;
                st.push_back(i * cols + j);
            }
        }
    }
    while (!st.empty()) {
        int idx = st.back();
        st.pop_back();
        int r = idx / cols, c = idx % cols;
        int dr[4] = {-1, 1, 0, 0};
        int dc[4] = {0, 0, -1, 1};
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols &&
                grid[nr][nc] == 1 && mark[nr][nc] == 0) {
                mark[nr][nc] = 1;
                st.push_back(nr * cols + nc);
            }
        }
    }
    int cnt = 0;
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (grid[i][j] == 1 && mark[i][j] == 0) cnt++;
        }
    }
    return cnt;
}`,
      py: `def island_inland_cells(grid):
    rows = len(grid)
    cols = len(grid[0])
    mark = [[0] * cols for _ in range(rows)]
    # 先把贴着边界的所有陆地入栈，标记成「和边界连通」
    stack = []
    for i in range(rows):
        for j in range(cols):
            if i != 0 and i != rows - 1 and j != 0 and j != cols - 1:
                continue
            if grid[i][j] == 1 and mark[i][j] == 0:
                mark[i][j] = 1
                stack.append((i, j))
    while stack:
        r, c = stack.pop()
        for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1 and mark[nr][nc] == 0:
                mark[nr][nc] = 1
                stack.append((nr, nc))
    cnt = 0
    for i in range(rows):
        for j in range(cols):
            if grid[i][j] == 1 and mark[i][j] == 0:
                cnt += 1
    return cnt`,
      idea: ["题目等价于「先找出所有和边界连通的陆地」。", "从边界上每一块陆地出发做深度优先搜索，把能到达的陆地都打上标记。", "最后统计是陆地但没被打上标记的格子数，它们就是被海水完全围住的内陆块。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "从边界反向搜索"
    },

    /* ---------------- 15. 八连通意义下的连通块个数 ---------------- */
    {
      id: "mxe-island-eight-count",
      title: "八连通意义下的连通块个数",
      difficulty: "中等",
      fn: "island_eight_count",
      params: [["grid", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "网格 `grid` 中 `1` 是陆地、`0` 是海水。这次把**斜对角**也算作相邻：上下左右加四个斜方向共八个方向连通就算同一块陆地。请返回网格中陆地连通块的个数。",
      constraints: ["1 <= 行数, 列数 <= 7", "grid[i][j] 只会是 0 或 1"],
      notes: ["两个 1 只有对角相接，八连通下属于同一块，返回 1。", "两个 1 中间隔着一列海水，不连通，返回 2。", "所有格子都是陆地，八连通下只有 1 块。"],
      gen: function (r, i) {
        const rows = r.int(1, 7), cols = r.int(1, 7);
        return [binaryGrid(r, rows, cols, r.pick([25, 40, 55, 70]))];
      },
      edges: [
        [[[1, 0], [0, 1]]],
        [[[1, 0, 1]]],
        [[[1, 1], [1, 1]]],
        [[[0, 0], [0, 0]]],
        [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]]
      ],
      cpp: `int island_eight_count(vector<vector<int>>& grid) {
    int rows = (int)grid.size(), cols = (int)grid[0].size();
    int cnt = 0;
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (grid[i][j] != 1) continue;
            cnt++;
            vector<int> st;
            st.push_back(i * cols + j);
            grid[i][j] = 0;
            // 这里要枚举 8 个方向
            while (!st.empty()) {
                int idx = st.back();
                st.pop_back();
                int r = idx / cols, c = idx % cols;
                for (int dr = -1; dr <= 1; dr++) {
                    for (int dc = -1; dc <= 1; dc++) {
                        if (dr == 0 && dc == 0) continue;
                        int nr = r + dr, nc = c + dc;
                        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == 1) {
                            grid[nr][nc] = 0;
                            st.push_back(nr * cols + nc);
                        }
                    }
                }
            }
        }
    }
    return cnt;
}`,
      py: `def island_eight_count(grid):
    rows = len(grid)
    cols = len(grid[0])
    cnt = 0
    for i in range(rows):
        for j in range(cols):
            if grid[i][j] != 1:
                continue
            cnt += 1
            stack = [(i, j)]
            grid[i][j] = 0
            # 这里要枚举 8 个方向
            while stack:
                r, c = stack.pop()
                for dr in (-1, 0, 1):
                    for dc in (-1, 0, 1):
                        if dr == 0 and dc == 0:
                            continue
                        nr, nc = r + dr, c + dc
                        if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                            grid[nr][nc] = 0
                            stack.append((nr, nc))
    return cnt`,
      idea: ["整体框架和数岛屿一样：扫描到未被访问的陆地就计数并开始搜索。", "区别只在搜索时要枚举八个方向（行、列各偏移 -1、0、1，去掉原地）。", "搜索会把同一块陆地全部标记掉，扫描结束后计数就是八连通块个数。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "八方向洪水填充"
    },

    /* ---------------- 16. 面积为k的岛屿个数 ---------------- */
    {
      id: "mxe-island-count-of-size",
      title: "面积为k的岛屿个数",
      difficulty: "中等",
      fn: "island_count_of_size",
      params: [["grid", "int[][]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "网格 `grid` 中 `1` 是陆地、`0` 是海水，四连通成岛。给定正整数 `k`，请返回**面积恰好等于 `k`** 的岛屿个数（面积指岛包含的陆地格子数）。",
      constraints: ["1 <= 行数, 列数 <= 7", "1 <= k <= 6", "grid[i][j] 只会是 0 或 1"],
      notes: ["左边两格连成一座面积 2 的岛，k 也是 2，返回 1。", "两座岛面积分别是 2 和 1，没有面积为 3 的岛，返回 0。", "两座 2x2 的岛面积都是 4，k=4 时返回 2。"],
      gen: function (r, i) {
        const rows = r.int(1, 7), cols = r.int(1, 7);
        const k = r.int(1, 6);
        return [binaryGrid(r, rows, cols, r.pick([30, 45, 60, 75])), k];
      },
      edges: [
        [[[1, 0, 0], [1, 0, 1], [0, 0, 0]], 2],
        [[[1, 0, 0], [1, 0, 1], [0, 0, 0]], 3],
        [[[1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 1, 1], [0, 0, 1, 1]], 4],
        [[[0, 0], [0, 0]], 1],
        [[[1, 1, 1]], 2]
      ],
      cpp: `int island_count_of_size(vector<vector<int>>& grid, int k) {
    int rows = (int)grid.size(), cols = (int)grid[0].size();
    int ans = 0;
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (grid[i][j] != 1) continue;
            int area = 0;
            vector<int> st;
            st.push_back(i * cols + j);
            grid[i][j] = 0;
            while (!st.empty()) {
                int idx = st.back();
                st.pop_back();
                area++;
                int r = idx / cols, c = idx % cols;
                int dr[4] = {-1, 1, 0, 0};
                int dc[4] = {0, 0, -1, 1};
                for (int d = 0; d < 4; d++) {
                    int nr = r + dr[d], nc = c + dc[d];
                    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == 1) {
                        grid[nr][nc] = 0;
                        st.push_back(nr * cols + nc);
                    }
                }
            }
            if (area == k) ans++;
        }
    }
    return ans;
}`,
      py: `def island_count_of_size(grid, k):
    rows = len(grid)
    cols = len(grid[0])
    ans = 0
    for i in range(rows):
        for j in range(cols):
            if grid[i][j] != 1:
                continue
            area = 0
            stack = [(i, j)]
            grid[i][j] = 0
            while stack:
                r, c = stack.pop()
                area += 1
                for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                        grid[nr][nc] = 0
                        stack.append((nr, nc))
            if area == k:
                ans += 1
    return ans`,
      idea: ["扫描网格，每发现一座新岛就做一次洪水填充并统计它的面积。", "填充结束后拿面积和 `k` 比较，相等就让答案加一。", "注意一座岛只应该被统计一次，所以填充时要把陆地改掉。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "逐岛比面积"
    },

    /* ---------------- 17. 各岛屿面积升序列表 ---------------- */
    {
      id: "mxe-island-area-list",
      title: "各岛屿面积升序列表",
      difficulty: "中等",
      fn: "island_area_list",
      params: [["grid", "int[][]"]],
      ret: "int[]",
      cases: 32,
      intro: "网格 `grid` 中 `1` 是陆地、`0` 是海水，四连通成岛。请把每座岛的面积记录下来，按**从小到大**排好序返回；网格里没有陆地时返回空数组。",
      constraints: ["1 <= 行数, 列数 <= 7", "grid[i][j] 只会是 0 或 1"],
      notes: ["三格连成一座面积 3 的岛，右下角一格面积 1，升序返回 [1, 3]。", "只有一座 2x2 的岛，返回 [4]。", "没有陆地，返回空数组。"],
      gen: function (r, i) {
        const rows = r.int(1, 7), cols = r.int(1, 7);
        return [binaryGrid(r, rows, cols, r.pick([25, 40, 55, 70]))];
      },
      edges: [
        [[[1, 1, 0], [0, 1, 0], [0, 0, 1]]],
        [[[1, 1], [1, 1]]],
        [[[0, 0], [0, 0]]],
        [[[1]]],
        [[[1, 0, 1], [1, 0, 1], [0, 0, 0]]]
      ],
      cpp: `vector<int> island_area_list(vector<vector<int>>& grid) {
    int rows = (int)grid.size(), cols = (int)grid[0].size();
    vector<int> areas;
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (grid[i][j] != 1) continue;
            int area = 0;
            vector<int> st;
            st.push_back(i * cols + j);
            grid[i][j] = 0;
            while (!st.empty()) {
                int idx = st.back();
                st.pop_back();
                area++;
                int r = idx / cols, c = idx % cols;
                int dr[4] = {-1, 1, 0, 0};
                int dc[4] = {0, 0, -1, 1};
                for (int d = 0; d < 4; d++) {
                    int nr = r + dr[d], nc = c + dc[d];
                    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == 1) {
                        grid[nr][nc] = 0;
                        st.push_back(nr * cols + nc);
                    }
                }
            }
            areas.push_back(area);
        }
    }
    sort(areas.begin(), areas.end());
    return areas;
}`,
      py: `def island_area_list(grid):
    rows = len(grid)
    cols = len(grid[0])
    areas = []
    for i in range(rows):
        for j in range(cols):
            if grid[i][j] != 1:
                continue
            area = 0
            stack = [(i, j)]
            grid[i][j] = 0
            while stack:
                r, c = stack.pop()
                area += 1
                for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                        grid[nr][nc] = 0
                        stack.append((nr, nc))
            areas.append(area)
    areas.sort()
    return areas`,
      idea: ["每发现一座岛就洪水填充一次，同时数出它的面积，塞进结果数组。", "所有岛都统计完后对面积数组升序排序。", "没有陆地时结果数组天然为空。"],
      time: "O(rows * cols + 岛屿数 * log 岛屿数)",
      space: "O(rows * cols)",
      methodName: "收集面积后排序"
    },

    /* ---------------- 18. 把一格海水变陆地后的最大岛屿面积 ---------------- */
    {
      id: "mxe-island-add-one",
      title: "把一格海水变陆地后的最大岛屿面积",
      difficulty: "困难",
      fn: "island_add_one",
      params: [["grid", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "网格 `grid` 中 `1` 是陆地、`0` 是海水，四连通成岛。你**最多**可以把一格海水改成陆地（也可以不改），让某座岛变得尽可能大。请返回操作后网格中岛屿的最大面积。",
      constraints: ["1 <= 行数, 列数 <= 6", "grid[i][j] 只会是 0 或 1"],
      notes: ["把中间那格 0 改成 1，上下左右四块陆地连成面积 5 的岛。", "已经是整片陆地，没有海水可改，最大面积就是 8。", "把 (0,1) 的 0 改成 1，能与三块陆地连成面积 4 的岛。"],
      gen: function (r, i) {
        const rows = r.int(1, 6), cols = r.int(1, 6);
        return [binaryGrid(r, rows, cols, r.pick([30, 45, 60]))];
      },
      edges: [
        [[[0, 1, 0], [1, 0, 1], [0, 1, 0]]],
        [[[1, 1], [1, 1]]],
        [[[1, 0, 1], [0, 1, 0], [1, 0, 1]]],
        [[[0, 0], [0, 0]]],
        [[[1, 1, 0]]]
      ],
      cpp: `int island_add_one(vector<vector<int>>& grid) {
    int rows = (int)grid.size(), cols = (int)grid[0].size();
    // 先给每座岛编号，并记录每个编号的面积
    vector<vector<int>> comp;
    for (int ti = 0; ti < rows; ti++) {
        vector<int> trow(cols, 0);
        comp.push_back(trow);
    }
    vector<int> sizes;
    sizes.push_back(0);                 // 下标 0 占位，编号从 1 开始
    int best = 0;
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (grid[i][j] != 1 || comp[i][j] != 0) continue;
            int id = (int)sizes.size();
            int area = 0;
            vector<int> st;
            st.push_back(i * cols + j);
            comp[i][j] = id;
            while (!st.empty()) {
                int idx = st.back();
                st.pop_back();
                area++;
                int r = idx / cols, c = idx % cols;
                int dr[4] = {-1, 1, 0, 0};
                int dc[4] = {0, 0, -1, 1};
                for (int d = 0; d < 4; d++) {
                    int nr = r + dr[d], nc = c + dc[d];
                    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols &&
                        grid[nr][nc] == 1 && comp[nr][nc] == 0) {
                        comp[nr][nc] = id;
                        st.push_back(nr * cols + nc);
                    }
                }
            }
            sizes.push_back(area);
            if (area > best) best = area;   // 不填海也能取原来的最大岛
        }
    }
    // 再枚举每一格海水，把四周相邻的不同岛的面积加起来，再加上这一格
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (grid[i][j] != 0) continue;
            int sum = 1;
            vector<int> used;
            int dr[4] = {-1, 1, 0, 0};
            int dc[4] = {0, 0, -1, 1};
            for (int d = 0; d < 4; d++) {
                int nr = i + dr[d], nc = j + dc[d];
                if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
                int id = comp[nr][nc];
                if (id == 0) continue;
                bool seen = false;
                for (int t = 0; t < (int)used.size(); t++) if (used[t] == id) seen = true;
                if (seen) continue;          // 同一座岛只加一次
                used.push_back(id);
                sum += sizes[id];
            }
            if (sum > best) best = sum;
        }
    }
    return best;
}`,
      py: `def island_add_one(grid):
    rows = len(grid)
    cols = len(grid[0])
    # 先给每座岛编号，并记录每个编号的面积
    comp = [[0] * cols for _ in range(rows)]
    sizes = [0]                     # 下标 0 占位，编号从 1 开始
    best = 0
    for i in range(rows):
        for j in range(cols):
            if grid[i][j] != 1 or comp[i][j] != 0:
                continue
            cid = len(sizes)
            area = 0
            stack = [(i, j)]
            comp[i][j] = cid
            while stack:
                r, c = stack.pop()
                area += 1
                for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1 and comp[nr][nc] == 0:
                        comp[nr][nc] = cid
                        stack.append((nr, nc))
            sizes.append(area)
            if area > best:
                best = area          # 不填海也能取原来的最大岛
    # 再枚举每一格海水，把四周不同岛的面积加起来
    for i in range(rows):
        for j in range(cols):
            if grid[i][j] != 0:
                continue
            total = 1
            used = []
            for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                nr, nc = i + dr, j + dc
                if not (0 <= nr < rows and 0 <= nc < cols):
                    continue
                cid = comp[nr][nc]
                if cid == 0 or cid in used:
                    continue         # 同一座岛只加一次
                used.append(cid)
                total += sizes[cid]
            if total > best:
                best = total
    return best`,
      idea: ["第一遍给每座岛编号，并记下每个编号对应岛的面积，同时记下「不改任何格子」时的最大面积。", "第二遍枚举每一格海水：把这一格改成陆地后，它会和四周不同编号的岛连起来。", "把四周不同编号岛的面积加起来再加上这一格本身，注意同一座岛只能加一次，和历史最大值比较即可。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "连通块编号 + 枚举合并"
    },

    /* ---------------- 19. 洪水填充后的新网格 ---------------- */
    {
      id: "mxe-flood-fill-paint",
      title: "洪水填充后的新网格",
      difficulty: "简单",
      fn: "flood_fill_paint",
      params: [["image", "int[][]"], ["start", "int[]"], ["color", "int"]],
      ret: "int[][]",
      cases: 32,
      intro: "给一张用整数表示颜色的网格 `image`，以及起点 `start = [sr, sc]` 和新颜色 `color`。从起点开始，把所有与起点颜色相同、且四连通能走到的格子都染成 `color`，返回染色后的网格。",
      constraints: ["1 <= 行数, 列数 <= 6", "0 <= image[i][j] <= 3", "0 <= color <= 3", "起点一定在网格内"],
      notes: ["起点 (0,0) 的上色区域是左上角 4 个 1，把它们染成 2。", "起点颜色本来就是 2，和要染的颜色一样，网格保持不变。", "右下角单独一个 1 与起点不连通，保持原色。"],
      gen: function (r, i) {
        const g = colorGrid(r, 3);
        const sr = r.int(0, g.rows - 1), sc = r.int(0, g.cols - 1);
        const color = r.int(0, 3);
        return [g.mat, [sr, sc], color];
      },
      edges: [
        [[[1, 1, 0], [1, 0, 0], [0, 0, 1]], [0, 0], 2],
        [[[2, 2], [2, 2]], [0, 0], 2],
        [[[1, 0], [0, 1]], [1, 1], 3],
        [[[0, 0, 0]], [0, 1], 1],
        [[[1, 1], [1, 1]], [1, 1], 0]
      ],
      cpp: `vector<vector<int>> flood_fill_paint(vector<vector<int>>& image, vector<int>& start, int color) {
    int rows = (int)image.size(), cols = (int)image[0].size();
    int sr = start[0], sc = start[1];
    int old = image[sr][sc];
    if (old == color) return image;     // 颜色一样，改了也没变化，直接返回，避免死循环
    vector<int> st;
    st.push_back(sr * cols + sc);
    image[sr][sc] = color;
    while (!st.empty()) {
        int idx = st.back();
        st.pop_back();
        int r = idx / cols, c = idx % cols;
        int dr[4] = {-1, 1, 0, 0};
        int dc[4] = {0, 0, -1, 1};
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && image[nr][nc] == old) {
                image[nr][nc] = color;
                st.push_back(nr * cols + nc);
            }
        }
    }
    return image;
}`,
      py: `def flood_fill_paint(image, start, color):
    rows = len(image)
    cols = len(image[0])
    sr, sc = start[0], start[1]
    old = image[sr][sc]
    if old == color:
        return image        # 颜色一样，改了也没变化，直接返回，避免死循环
    stack = [(sr, sc)]
    image[sr][sc] = color
    while stack:
        r, c = stack.pop()
        for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and image[nr][nc] == old:
                image[nr][nc] = color
                stack.append((nr, nc))
    return image`,
      idea: ["从起点开始做洪水填充：把起点颜色记成 `old`，染成新颜色后入栈。", "每次弹出一个格子，检查它四方向的邻居，颜色仍等于 `old` 的就染成新颜色并入栈。", "如果新颜色和起点原色相同，就什么都不用做，直接返回原网格（否则会无限入栈）。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "洪水填充"
    },

    /* ---------------- 20. 洪水填充区域的大小 ---------------- */
    {
      id: "mxe-flood-fill-area",
      title: "洪水填充区域的大小",
      difficulty: "简单",
      fn: "flood_fill_area",
      params: [["image", "int[][]"], ["start", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给一张用整数表示颜色的网格 `image` 和起点 `start = [sr, sc]`。请返回从起点出发、颜色相同且四连通的区域里一共有多少个格子（起点本身也算）。",
      constraints: ["1 <= 行数, 列数 <= 6", "0 <= image[i][j] <= 3", "起点一定在网格内"],
      notes: ["起点 (0,0) 的 0 区域就是左上角 4 个 0，返回 4。", "网格全是同一种颜色，整片都连通，返回 4。", "起点是自己单独一种颜色，返回 1。"],
      gen: function (r, i) {
        const g = colorGrid(r, 3);
        const sr = r.int(0, g.rows - 1), sc = r.int(0, g.cols - 1);
        return [g.mat, [sr, sc]];
      },
      edges: [
        [[[0, 0, 1], [0, 0, 1], [1, 1, 1]], [0, 0]],
        [[[2, 2], [2, 2]], [1, 1]],
        [[[1, 0], [0, 1]], [1, 1]],
        [[[0, 0, 0]], [0, 1]],
        [[[1, 1], [0, 1]], [0, 0]]
      ],
      cpp: `int flood_fill_area(vector<vector<int>>& image, vector<int>& start) {
    int rows = (int)image.size(), cols = (int)image[0].size();
    int sr = start[0], sc = start[1];
    int color = image[sr][sc];
    vector<vector<int>> seen;
    for (int ti = 0; ti < rows; ti++) {
        vector<int> trow(cols, 0);
        seen.push_back(trow);
    }
    vector<int> st;
    st.push_back(sr * cols + sc);
    seen[sr][sc] = 1;
    int area = 0;
    while (!st.empty()) {
        int idx = st.back();
        st.pop_back();
        area++;
        int r = idx / cols, c = idx % cols;
        int dr[4] = {-1, 1, 0, 0};
        int dc[4] = {0, 0, -1, 1};
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols &&
                seen[nr][nc] == 0 && image[nr][nc] == color) {
                seen[nr][nc] = 1;
                st.push_back(nr * cols + nc);
            }
        }
    }
    return area;
}`,
      py: `def flood_fill_area(image, start):
    rows = len(image)
    cols = len(image[0])
    sr, sc = start[0], start[1]
    color = image[sr][sc]
    seen = [[0] * cols for _ in range(rows)]
    stack = [(sr, sc)]
    seen[sr][sc] = 1
    area = 0
    while stack:
        r, c = stack.pop()
        area += 1
        for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and seen[nr][nc] == 0 and image[nr][nc] == color:
                seen[nr][nc] = 1
                stack.append((nr, nc))
    return area`,
      idea: ["记下起点的颜色，用一个访问标记数组防止重复统计。", "从起点出发深度优先搜索，只走向颜色相同且没有访问过的四邻格。", "每弹出一个格子面积就加一，搜索结束后面积就是区域大小。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "洪水填充统计"
    },

    /* ---------------- 21. 起点所在连通区域的周长 ---------------- */
    {
      id: "mxe-flood-fill-perimeter",
      title: "起点所在连通区域的周长",
      difficulty: "中等",
      fn: "flood_fill_perimeter",
      params: [["image", "int[][]"], ["start", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给一张用整数表示颜色的网格 `image` 和起点 `start = [sr, sc]`。颜色相同且四连通的格子组成一块区域，请返回**起点所在区域**的周长：区域中每个格子朝着区域外（不同颜色或网格外）的边都算一条。",
      constraints: ["1 <= 行数, 列数 <= 6", "0 <= image[i][j] <= 3", "起点一定在网格内"],
      notes: ["左上角 3 个 1 组成的 L 形区域，周长是 8。", "整个网格同色，周长等于最外圈的边数 8。", "只有一格时四边都朝外，周长是 4。"],
      gen: function (r, i) {
        const g = colorGrid(r, 3);
        const sr = r.int(0, g.rows - 1), sc = r.int(0, g.cols - 1);
        return [g.mat, [sr, sc]];
      },
      edges: [
        [[[1, 1, 0], [1, 0, 0], [0, 0, 2]], [0, 0]],
        [[[1, 1], [1, 1]], [0, 0]],
        [[[3, 0], [0, 0]], [0, 0]],
        [[[0, 1], [0, 0]], [1, 1]],
        [[[1, 1, 1]], [0, 1]]
      ],
      cpp: `int flood_fill_perimeter(vector<vector<int>>& image, vector<int>& start) {
    int rows = (int)image.size(), cols = (int)image[0].size();
    int sr = start[0], sc = start[1];
    int color = image[sr][sc];
    vector<vector<int>> seen;
    for (int ti = 0; ti < rows; ti++) {
        vector<int> trow(cols, 0);
        seen.push_back(trow);
    }
    vector<int> cells;
    vector<int> st;
    st.push_back(sr * cols + sc);
    seen[sr][sc] = 1;
    while (!st.empty()) {
        int idx = st.back();
        st.pop_back();
        cells.push_back(idx);
        int r = idx / cols, c = idx % cols;
        int dr[4] = {-1, 1, 0, 0};
        int dc[4] = {0, 0, -1, 1};
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols &&
                seen[nr][nc] == 0 && image[nr][nc] == color) {
                seen[nr][nc] = 1;
                st.push_back(nr * cols + nc);
            }
        }
    }
    int perimeter = 0;
    int dr[4] = {-1, 1, 0, 0};
    int dc[4] = {0, 0, -1, 1};
    for (int t = 0; t < (int)cells.size(); t++) {
        int r = cells[t] / cols, c = cells[t] % cols;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) perimeter++;
            else if (image[nr][nc] != color) perimeter++;
        }
    }
    return perimeter;
}`,
      py: `def flood_fill_perimeter(image, start):
    rows = len(image)
    cols = len(image[0])
    sr, sc = start[0], start[1]
    color = image[sr][sc]
    seen = [[0] * cols for _ in range(rows)]
    cells = []
    stack = [(sr, sc)]
    seen[sr][sc] = 1
    while stack:
        r, c = stack.pop()
        cells.append((r, c))
        for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and seen[nr][nc] == 0 and image[nr][nc] == color:
                seen[nr][nc] = 1
                stack.append((nr, nc))
    perimeter = 0
    for r, c in cells:
        for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            nr, nc = r + dr, c + dc
            if not (0 <= nr < rows and 0 <= nc < cols):
                perimeter += 1
            elif image[nr][nc] != color:
                perimeter += 1
    return perimeter`,
      idea: ["先用洪水填充找出起点所在的整块区域，把区域内的格子都收集起来。", "然后逐格检查四个方向：邻居越界或者颜色与区域不同，这条边就算一段周长。", "把所有格子的这些边累加就是区域周长。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "填充后数边界"
    },

    /* ---------------- 22. 同色网格中颜色区域的个数 ---------------- */
    {
      id: "mxe-color-region-count",
      title: "同色网格中颜色区域的个数",
      difficulty: "中等",
      fn: "color_region_count",
      params: [["image", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "网格 `image` 的每个格子有一个颜色（用 0 到 3 的整数表示）。颜色相同且上下左右相邻的格子属于同一块区域。请返回网格中**颜色区域的个数**。",
      constraints: ["1 <= 行数, 列数 <= 6", "0 <= image[i][j] <= 3"],
      notes: ["三个 1 连成一块，右下角的 2 单独一块，共 2 块。", "所有格子颜色都不同，每格各成一块，共 4 块。", "所有格子同色，整张网格只有 1 块。"],
      gen: function (r, i) {
        const g = colorGrid(r, r.int(1, 3));
        return [g.mat];
      },
      edges: [
        [[[1, 1, 0], [1, 0, 2], [0, 0, 2]]],
        [[[0, 1], [2, 3]]],
        [[[3, 3], [3, 3]]],
        [[[1, 2, 1], [2, 1, 2], [1, 2, 1]]],
        [[[0]]]
      ],
      cpp: `int color_region_count(vector<vector<int>>& image) {
    int rows = (int)image.size(), cols = (int)image[0].size();
    vector<vector<int>> seen;
    for (int ti = 0; ti < rows; ti++) {
        vector<int> trow(cols, 0);
        seen.push_back(trow);
    }
    int cnt = 0;
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (seen[i][j]) continue;
            cnt++;                         // 发现一块新区域
            int color = image[i][j];
            vector<int> st;
            st.push_back(i * cols + j);
            seen[i][j] = 1;
            while (!st.empty()) {
                int idx = st.back();
                st.pop_back();
                int r = idx / cols, c = idx % cols;
                int dr[4] = {-1, 1, 0, 0};
                int dc[4] = {0, 0, -1, 1};
                for (int d = 0; d < 4; d++) {
                    int nr = r + dr[d], nc = c + dc[d];
                    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols &&
                        seen[nr][nc] == 0 && image[nr][nc] == color) {
                        seen[nr][nc] = 1;
                        st.push_back(nr * cols + nc);
                    }
                }
            }
        }
    }
    return cnt;
}`,
      py: `def color_region_count(image):
    rows = len(image)
    cols = len(image[0])
    seen = [[0] * cols for _ in range(rows)]
    cnt = 0
    for i in range(rows):
        for j in range(cols):
            if seen[i][j]:
                continue
            cnt += 1                       # 发现一块新区域
            color = image[i][j]
            stack = [(i, j)]
            seen[i][j] = 1
            while stack:
                r, c = stack.pop()
                for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < rows and 0 <= nc < cols and seen[nr][nc] == 0 and image[nr][nc] == color:
                        seen[nr][nc] = 1
                        stack.append((nr, nc))
    return cnt`,
      idea: ["扫描每个格子，如果它还没被访问过，说明发现了一块新区域，计数加一。", "从它出发做洪水填充，把同色且四连通的格子全部标记为已访问。", "继续扫描，直到整张网格都被标记，计数就是颜色区域总数。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "逐块标记"
    },

    /* ---------------- 23. 从左上角到右下角的最少步数 ---------------- */
    {
      id: "mxe-grid-shortest-steps",
      title: "从左上角到右下角的最少步数",
      difficulty: "中等",
      fn: "grid_shortest_steps",
      params: [["grid", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "网格 `grid` 中 `0` 是可以走的空地、`1` 是不可通行的障碍。从左上角 `(0, 0)` 出发，每步只能上下左右移到相邻空地，求到达右下角 `(rows-1, cols-1)` 的**最少步数**；走不到返回 `-1`。",
      constraints: ["1 <= 行数, 列数 <= 7", "grid[i][j] 只会是 0 或 1", "起点和终点都可能是障碍"],
      notes: ["绕过中间的障碍，最短路要走 4 步。", "终点被障碍挡住，走不到，返回 -1。", "3x3 全是空地，最少 4 步。"],
      gen: function (r, i) {
        const rows = r.int(2, 7), cols = r.int(2, 7);
        return [binaryGrid(r, rows, cols, r.pick([15, 25, 35]))];
      },
      edges: [
        [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]],
        [[[0, 0], [1, 1]]],
        [[[0, 0, 0], [0, 0, 0], [0, 0, 0]]],
        [[[0]]],
        [[[0, 1, 0], [0, 1, 0], [0, 0, 0]]]
      ],
      cpp: `int grid_shortest_steps(vector<vector<int>>& grid) {
    int rows = (int)grid.size(), cols = (int)grid[0].size();
    if (grid[0][0] == 1 || grid[rows - 1][cols - 1] == 1) return -1;
    // 广度优先搜索：第一次到达终点的层数就是最少步数
    vector<vector<int>> dist;
    for (int ti = 0; ti < rows; ti++) {
        vector<int> trow(cols, -1);
        dist.push_back(trow);
    }
    vector<int> q;
    q.push_back(0);
    dist[0][0] = 0;
    int head = 0;
    int dr[4] = {-1, 1, 0, 0};
    int dc[4] = {0, 0, -1, 1};
    while (head < (int)q.size()) {
        int idx = q[head];
        head++;
        int r = idx / cols, c = idx % cols;
        if (r == rows - 1 && c == cols - 1) return dist[r][c];
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols &&
                grid[nr][nc] == 0 && dist[nr][nc] == -1) {
                dist[nr][nc] = dist[r][c] + 1;
                q.push_back(nr * cols + nc);
            }
        }
    }
    return -1;
}`,
      py: `def grid_shortest_steps(grid):
    rows = len(grid)
    cols = len(grid[0])
    if grid[0][0] == 1 or grid[rows - 1][cols - 1] == 1:
        return -1
    # 广度优先搜索：第一次到达终点的层数就是最少步数
    dist = [[-1] * cols for _ in range(rows)]
    q = [(0, 0)]
    dist[0][0] = 0
    head = 0
    while head < len(q):
        r, c = q[head]
        head += 1
        if r == rows - 1 and c == cols - 1:
            return dist[r][c]
        for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0 and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1
                q.append((nr, nc))
    return -1`,
      idea: ["每一步的代价都相同，所以用广度优先搜索就能得到最短步数。", "队列里存要访问的格子，`dist` 记录起点到每个格子的步数；扩展时只走空地和没访问过的格子。", "第一次弹出终点时它的步数就是答案；队列空了还没到终点说明走不到，返回 `-1`。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "广度优先搜索"
    },

    /* ---------------- 24. 网格中是否存在通向右下角的路径 ---------------- */
    {
      id: "mxe-grid-path-exists",
      title: "网格中是否存在通向右下角的路径",
      difficulty: "简单",
      fn: "grid_path_exists",
      params: [["grid", "int[][]"]],
      ret: "bool",
      cases: 32,
      intro: "网格 `grid` 中 `0` 是空地、`1` 是障碍。从左上角 `(0, 0)` 出发，每次上下左右走一格，只能踩空地。请判断能否到达右下角 `(rows-1, cols-1)`，能到达返回 `true`，否则返回 `false`（起点或终点是障碍也视为不可达）。",
      constraints: ["1 <= 行数, 列数 <= 7", "grid[i][j] 只会是 0 或 1"],
      notes: ["右侧一列通行，可以从上往下走到右下角，返回 true。", "右下角是障碍，到达不了，返回 false。", "1x1 的空地，起点就是终点，返回 true。"],
      gen: function (r, i) {
        const rows = r.int(2, 7), cols = r.int(2, 7);
        return [binaryGrid(r, rows, cols, r.pick([20, 30, 40]))];
      },
      edges: [
        [[[0, 1], [0, 0]]],
        [[[0, 0], [0, 1]]],
        [[[0]]],
        [[[1]]],
        [[[0, 1, 0], [0, 1, 0], [0, 0, 0]]]
      ],
      cpp: `bool grid_path_exists(vector<vector<int>>& grid) {
    int rows = (int)grid.size(), cols = (int)grid[0].size();
    if (grid[0][0] == 1 || grid[rows - 1][cols - 1] == 1) return false;
    // 从起点开始把能走到的空地都标记掉，看终点是否被标记
    vector<vector<int>> seen;
    for (int ti = 0; ti < rows; ti++) {
        vector<int> trow(cols, 0);
        seen.push_back(trow);
    }
    vector<int> st;
    st.push_back(0);
    seen[0][0] = 1;
    int dr[4] = {-1, 1, 0, 0};
    int dc[4] = {0, 0, -1, 1};
    while (!st.empty()) {
        int idx = st.back();
        st.pop_back();
        int r = idx / cols, c = idx % cols;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols &&
                grid[nr][nc] == 0 && seen[nr][nc] == 0) {
                seen[nr][nc] = 1;
                st.push_back(nr * cols + nc);
            }
        }
    }
    return seen[rows - 1][cols - 1] == 1;
}`,
      py: `def grid_path_exists(grid):
    rows = len(grid)
    cols = len(grid[0])
    if grid[0][0] == 1 or grid[rows - 1][cols - 1] == 1:
        return False
    # 从起点开始把能走到的空地都标记掉，看终点是否被标记
    seen = [[0] * cols for _ in range(rows)]
    stack = [(0, 0)]
    seen[0][0] = 1
    while stack:
        r, c = stack.pop()
        for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0 and seen[nr][nc] == 0:
                seen[nr][nc] = 1
                stack.append((nr, nc))
    return seen[rows - 1][cols - 1] == 1`,
      idea: ["从左上角开始做一次深度优先搜索，只走空地和没到过的格子。", "搜索结束后检查右下角有没有被访问过：访问过说明存在路径。", "起点或终点本身是障碍时直接返回 `false`。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "可达性搜索"
    },

    /* ---------------- 25. 01 矩阵中每个格子到最近零的距离 ---------------- */
    {
      id: "mxe-zero-distance-map",
      title: "01 矩阵中每个格子到最近零的距离",
      difficulty: "困难",
      fn: "zero_distance_map",
      params: [["mat", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个只含 `0` 和 `1` 的矩阵 `mat`（保证至少有一个 `0`）。对每个格子，求它到最近的 `0` 的**曼哈顿距离**（上下左右走一格的步数），返回同样大小的距离矩阵。`0` 到自己的距离是 0。",
      constraints: ["1 <= 行数, 列数 <= 6", "mat[i][j] 只会是 0 或 1", "矩阵中至少有一个 0"],
      notes: ["第一个 0 距离自己是 0。", "右边的 1 紧挨着 0，距离是 1。", "2x2 里对角线上的 1 距离最近的 0 是 2。"],
      gen: function (r, i) {
        const rows = r.int(1, 6), cols = r.int(1, 6);
        const mat = binaryGrid(r, rows, cols, r.pick([25, 40, 55]));
        // 保证至少有一个 0，否则题目无意义
        const rr = r.int(0, rows - 1), cc = r.int(0, cols - 1);
        mat[rr][cc] = 0;
        return [mat];
      },
      edges: [
        [[[0, 1], [1, 1]]],
        [[[0, 0], [0, 0]]],
        [[[1, 0], [0, 1]]],
        [[[0]]],
        [[[1, 1, 1], [1, 0, 1], [1, 1, 1]]]
      ],
      cpp: `vector<vector<int>> zero_distance_map(vector<vector<int>>& mat) {
    int rows = (int)mat.size(), cols = (int)mat[0].size();
    vector<vector<int>> dist;
    for (int ti = 0; ti < rows; ti++) {
        vector<int> trow(cols, -1);
        dist.push_back(trow);
    }
    vector<int> q;
    int head = 0;
    // 多源 BFS：把所有 0 一起当作起点入队
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (mat[i][j] == 0) {
                dist[i][j] = 0;
                q.push_back(i * cols + j);
            }
        }
    }
    int dr[4] = {-1, 1, 0, 0};
    int dc[4] = {0, 0, -1, 1};
    while (head < (int)q.size()) {
        int idx = q[head];
        head++;
        int r = idx / cols, c = idx % cols;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && dist[nr][nc] == -1) {
                dist[nr][nc] = dist[r][c] + 1;
                q.push_back(nr * cols + nc);
            }
        }
    }
    return dist;
}`,
      py: `def zero_distance_map(mat):
    rows = len(mat)
    cols = len(mat[0])
    dist = [[-1] * cols for _ in range(rows)]
    q = []
    head = 0
    # 多源 BFS：把所有 0 一起当作起点入队
    for i in range(rows):
        for j in range(cols):
            if mat[i][j] == 0:
                dist[i][j] = 0
                q.append((i, j))
    while head < len(q):
        r, c = q[head]
        head += 1
        for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1
                q.append((nr, nc))
    return dist`,
      idea: ["如果对每个 1 单独做搜索会很慢，反过来把所有 0 同时放进队列，做一次多源广度优先搜索。", "每个 0 的距离先设为 0，然后一层层向外扩散：邻居的距离是当前格子距离加一。", "因为 BFS 按层推进，某个格子第一次被赋值时就是它到最近 0 的最短距离。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "多源广度优先"
    }
  ]
};
