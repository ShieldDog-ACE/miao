/* 喵站 · 题库 spec · 排序过程模拟（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件围绕「照着排序算法一步步走」：
 * 冒泡排序的交换 / 比较次数与每轮状态、插入排序的移动 / 比较次数与每步状态、
 * 选择排序的比较 / 交换次数与每轮状态，以及排序完成后与原数组的对照。
 * 每题的任务与输入输出形状都不同，互不重复。
 */
const TOPIC = "排序";

/* 升序冒泡排序（提前结束版）：直接改传入的数组 */
function bub(nums) {
  const n = nums.length;
  for (let p = 0; p + 1 < n; p++) {
    let moved = false;
    for (let j = 0; j + 1 < n - p; j++) {
      if (nums[j] > nums[j + 1]) {
        const t = nums[j]; nums[j] = nums[j + 1]; nums[j + 1] = t;
        moved = true;
      }
    }
    if (!moved) break;
  }
  return nums;
}

module.exports = {
  topic: TOPIC,
  problems: [
    /* ---------------- 1. 冒泡排序的交换总次数 ---------------- */
    {
      id: "sab-bubble-swap-count",
      title: "冒泡排序的交换总次数",
      difficulty: "简单",
      fn: "bubble_swap_count",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定整数数组 `nums`，按**升序**做标准冒泡排序：每一轮从左到右比较相邻两个元素，如果左边比右边大就交换它们。返回整个过程中执行的**交换总次数**（数组是空数组时返回 0）。",
      constraints: ["0 <= nums.length <= 100", "-100 <= nums[i] <= 100"],
      notes: ["5>1、5>4、5>2、4>2，一共交换 4 次。", "数组本身已经升序，不会发生任何交换，返回 0。", "逆序数组 3,2,1 要交换 (3,2)、(3,1)、(2,1)，共 3 次。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 6 === 0) return [bub(r.arr(n, -100, 100))];
        if (i % 6 === 3) {
          const a = r.arr(n, -100, 100);
          a.sort(function (x, y) { return y - x; });
          return [a];
        }
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[5, 1, 4, 2, 8]],
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[]],
        [[2, 2, 2]],
        [[5, 4, 3, 2, 1]]
      ],
      cpp: `int bubble_swap_count(vector<int>& nums) {
    int n = (int)nums.size();
    int cnt = 0;
    // 标准冒泡：每交换一对相邻逆序元素，交换次数就加一
    for (int pass = 0; pass + 1 < n; pass++) {
        bool moved = false;
        for (int j = 0; j + 1 < n - pass; j++) {
            if (nums[j] > nums[j + 1]) {
                int t = nums[j];
                nums[j] = nums[j + 1];
                nums[j + 1] = t;
                cnt++;
                moved = true;
            }
        }
        if (!moved) break;          // 提前结束不会漏数交换
    }
    return cnt;
}`,
      py: `def bubble_swap_count(nums):
    n = len(nums)
    cnt = 0
    # 标准冒泡：每交换一对相邻逆序元素，交换次数就加一
    for p in range(n - 1):
        moved = False
        for j in range(n - 1 - p):
            if nums[j] > nums[j + 1]:
                nums[j], nums[j + 1] = nums[j + 1], nums[j]
                cnt += 1
                moved = True
        if not moved:
            break
    return cnt`,
      idea: ["每一轮从左到右扫一遍，遇到左边大于右边的相邻对就交换，并让计数器加一。", "某一轮如果没有发生交换，说明数组已经有序，可以提前结束。", "最后的计数器就是整个排序过程发生的交换总数。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "模拟冒泡"
    },

    /* ---------------- 2. 提前结束冒泡排序的比较次数 ---------------- */
    {
      id: "sab-bubble-compare-count",
      title: "提前结束冒泡排序的比较次数",
      difficulty: "中等",
      fn: "bubble_compare_count",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "对 `nums` 做升序冒泡排序的**提前结束版**：第 `i` 轮（`i` 从 0 开始）只比较下标 `0` 到 `n-2-i` 的相邻元素；只要一轮里发生过交换就继续下一轮，某一轮一次交换都没发生就立刻结束。返回过程中**实际做过的比较次数**（最后一轮没有交换的那轮也要算）。",
      constraints: ["0 <= nums.length <= 100", "-100 <= nums[i] <= 100"],
      notes: ["第一轮比较 3 次，没有发生交换，排序直接结束，共 3 次比较。", "第一轮比较 2 次（交换过一次），第二轮再比较 1 次也没交换，共 3 次。", "第一轮比较 2 次、第二轮比较 1 次，共 3 次比较。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 5 === 0) return [bub(r.arr(n, -100, 100))];
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[1, 2, 3, 4]],
        [[2, 1, 3]],
        [[3, 2, 1]],
        [[]],
        [[1]],
        [[2, 3, 1]]
      ],
      cpp: `int bubble_compare_count(vector<int>& nums) {
    int n = (int)nums.size();
    int cmp = 0;
    // 第 pass 轮只比较下标 0 到 n-2-pass 的相邻对
    for (int pass = 0; pass < n; pass++) {
        bool swapped = false;
        for (int j = 0; j + 1 < n - pass; j++) {
            cmp++;
            if (nums[j] > nums[j + 1]) {
                int t = nums[j];
                nums[j] = nums[j + 1];
                nums[j + 1] = t;
                swapped = true;
            }
        }
        if (!swapped) break;        // 一整轮没交换就提前结束
    }
    return cmp;
}`,
      py: `def bubble_compare_count(nums):
    n = len(nums)
    cmp = 0
    # 第 p 轮只比较下标 0 到 n-2-p 的相邻对
    for p in range(n):
        swapped = False
        for j in range(n - 1 - p):
            cmp += 1
            if nums[j] > nums[j + 1]:
                nums[j], nums[j + 1] = nums[j + 1], nums[j]
                swapped = True
        if not swapped:
            break
    return cmp`,
      idea: ["外层是轮次，内层从左边扫到 `n-2-pass`，每比较一次就把计数加一。", "每轮末尾检查本轮是否发生过交换，没交换就提前结束。", "注意最后一轮（没有交换的那轮）的比较次数也要算进答案。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "模拟提前结束"
    },

    /* ---------------- 3. 冒泡排序第一轮结束后的数组 ---------------- */
    {
      id: "sab-bubble-first-pass",
      title: "冒泡排序第一轮结束后的数组",
      difficulty: "简单",
      fn: "bubble_first_pass",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "对 `nums` 做升序冒泡排序，但**只做第一轮**：从左到右依次比较相邻两个元素，左边比右边大就交换。返回第一轮结束后的数组（不要继续排下去，也不要提前判断是否有序）。",
      constraints: ["0 <= nums.length <= 60", "-100 <= nums[i] <= 100"],
      notes: ["3 和 1 交换得 1,3,2，再 3 和 2 交换，第一轮结束是 1,2,3。", "第一轮会把最大的 5 一路换到末尾，结果是 4,3,2,1,5。", "本来就升序的数组，第一轮不会发生交换，结果不变。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 4 === 0) return [bub(r.arr(n, -100, 100))];
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[3, 1, 2]],
        [[5, 4, 3, 2, 1]],
        [[1, 2, 3]],
        [[]],
        [[2, 2, 1]],
        [[1]]
      ],
      cpp: `vector<int> bubble_first_pass(vector<int>& nums) {
    int n = (int)nums.size();
    // 只做一轮：把相邻的逆序对依次交换掉
    for (int j = 0; j + 1 < n; j++) {
        if (nums[j] > nums[j + 1]) {
            int t = nums[j];
            nums[j] = nums[j + 1];
            nums[j + 1] = t;
        }
    }
    return nums;
}`,
      py: `def bubble_first_pass(nums):
    n = len(nums)
    # 只做一轮：把相邻的逆序对依次交换掉
    for j in range(n - 1):
        if nums[j] > nums[j + 1]:
            nums[j], nums[j + 1] = nums[j + 1], nums[j]
    return nums`,
      idea: ["这一轮里指针从左往右移动，每次比较位置 `j` 和 `j+1`。", "若左边更大就交换，然后指针右移；交换不会回头重扫。", "扫到末尾时数组最后一位一定是当前最大值，这就是第一轮的结果。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "单轮冒泡"
    },

    /* ---------------- 4. 冒泡排序进行k轮后的数组 ---------------- */
    {
      id: "sab-bubble-after-k-passes",
      title: "冒泡排序进行k轮后的数组",
      difficulty: "中等",
      fn: "bubble_after_k_passes",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "对 `nums` 做升序冒泡排序，但只进行**前 `k` 轮**就停下，返回此时的数组。每一轮的比较范围都随轮次缩小（末尾已就位的元素不再参与比较）。若 `k` 大于等于 `n-1`，返回完全排好序的数组。",
      constraints: ["0 <= nums.length <= 50", "0 <= k <= 60", "-100 <= nums[i] <= 100"],
      notes: ["k = 0 表示一轮都不做，数组保持原样。", "做 1 轮后最大的数冒到末尾，数组变成 1,2,3。", "4,3,2,1 做 2 轮：第一轮得 3,2,1,4，第二轮得 2,1,3,4。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const k = r.int(0, 60);
        if (i % 5 === 0) return [bub(r.arr(n, -100, 100)), k];
        return [r.arr(n, -100, 100), k];
      },
      edges: [
        [[3, 1, 2], 0],
        [[3, 1, 2], 1],
        [[4, 3, 2, 1], 2],
        [[2, 1], 5],
        [[], 2],
        [[5, 5, 1], 2]
      ],
      cpp: `vector<int> bubble_after_k_passes(vector<int>& nums, int k) {
    int n = (int)nums.size();
    // 朴实地跑 k 轮，每轮比较前 n-pass 个位置里的相邻对
    for (int pass = 0; pass < k && pass + 1 < n; pass++) {
        for (int j = 0; j + 1 < n - pass; j++) {
            if (nums[j] > nums[j + 1]) {
                int t = nums[j];
                nums[j] = nums[j + 1];
                nums[j + 1] = t;
            }
        }
    }
    return nums;
}`,
      py: `def bubble_after_k_passes(nums, k):
    n = len(nums)
    # 朴实地跑 k 轮，每轮比较前 n-pass 个位置里的相邻对
    for p in range(min(k, max(0, n - 1))):
        for j in range(n - 1 - p):
            if nums[j] > nums[j + 1]:
                nums[j], nums[j + 1] = nums[j + 1], nums[j]
    return nums`,
      idea: ["外层跑 `min(k, n-1)` 轮，内层每轮扫 `0` 到 `n-2-pass`。", "每轮结束数组末尾会多就位一个元素，所以内层范围逐轮缩小。", "跑满 k 轮后返回数组本身即可。"],
      time: "O(kn)",
      space: "O(1)",
      methodName: "限定轮数"
    },

    /* ---------------- 5. 冒泡排序每一轮的交换次数 ---------------- */
    {
      id: "sab-bubble-swaps-per-pass",
      title: "冒泡排序每一轮的交换次数",
      difficulty: "中等",
      fn: "bubble_swaps_per_pass",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "对 `nums` 做**固定 `n-1` 轮**的升序冒泡排序（不做提前结束）。返回一个长度为 `n-1` 的数组，第 `i` 项是第 `i+1` 轮（`i` 从 0 开始）发生的交换次数。若 `n < 2`，返回空数组。",
      constraints: ["0 <= nums.length <= 50", "-100 <= nums[i] <= 100"],
      notes: ["3,2,1 第一轮交换 2 次（3 分别和 2、1 交换），第二轮交换 1 次，返回 [2,1]。", "已经升序的数组每一轮都不会交换，返回 [0,0]。", "只有两个元素时只有一轮，第一轮交换 1 次，返回 [1]。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        if (i % 5 === 0) return [bub(r.arr(n, -100, 100))];
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[3, 2, 1]],
        [[1, 2, 3]],
        [[2, 1]],
        [[]],
        [[1]],
        [[5, 5, 1]]
      ],
      cpp: `vector<int> bubble_swaps_per_pass(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> out;
    if (n < 2) return out;
    // 固定做 n-1 轮，记录每一轮的交换次数
    for (int pass = 0; pass + 1 < n; pass++) {
        int cnt = 0;
        for (int j = 0; j + 1 < n - pass; j++) {
            if (nums[j] > nums[j + 1]) {
                int t = nums[j];
                nums[j] = nums[j + 1];
                nums[j + 1] = t;
                cnt++;
            }
        }
        out.push_back(cnt);
    }
    return out;
}`,
      py: `def bubble_swaps_per_pass(nums):
    n = len(nums)
    out = []
    if n < 2:
        return out
    # 固定做 n-1 轮，记录每一轮的交换次数
    for p in range(n - 1):
        cnt = 0
        for j in range(n - 1 - p):
            if nums[j] > nums[j + 1]:
                nums[j], nums[j + 1] = nums[j + 1], nums[j]
                cnt += 1
        out.append(cnt)
    return out`,
      idea: ["外层固定循环 `n-1` 轮，内层每轮清空一个局部计数器。", "内层遇到逆序相邻对就交换并让计数器加一。", "每轮结束后把计数器的值追加到答案数组里。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "逐轮计数"
    },

    /* ---------------- 6. 冒泡排序第一次交换的两个下标 ---------------- */
    {
      id: "sab-bubble-first-swap-pair",
      title: "冒泡排序第一次交换的两个下标",
      difficulty: "简单",
      fn: "bubble_first_swap_pair",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "对 `nums` 做升序冒泡排序。返回**第一次发生交换**时那两个相邻元素的下标：先是被交换对中较小的下标，再是较大的下标（交换前的位置）。如果整个排序过程一次交换都没有发生，返回 `[-1, -1]`。",
      constraints: ["0 <= nums.length <= 60", "-50 <= nums[i] <= 50"],
      notes: ["2 比 1 大，第一轮第一次比较就交换下标 0 和 1 的元素，返回 [0,1]。", "数组已经升序，一次交换都没有，返回 [-1,-1]。", "3 和 4 不用换，接着 4 比 1 大要交换下标 1 和 2，返回 [1,2]。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 5 === 0) return [bub(r.arr(n, -50, 50))];
        return [r.arr(n, -50, 50)];
      },
      edges: [
        [[2, 1, 3]],
        [[1, 2, 3]],
        [[3, 4, 1]],
        [[]],
        [[1]],
        [[5, 1, 2]]
      ],
      cpp: `vector<int> bubble_first_swap_pair(vector<int>& nums) {
    vector<int> ans;
    // 第一次交换一定出现在第一轮里第一个「左边大于右边」的位置
    for (int j = 0; j + 1 < (int)nums.size(); j++) {
        if (nums[j] > nums[j + 1]) {
            ans.push_back(j);
            ans.push_back(j + 1);
            return ans;
        }
    }
    ans.push_back(-1);
    ans.push_back(-1);
    return ans;
}`,
      py: `def bubble_first_swap_pair(nums):
    # 第一次交换一定出现在第一轮里第一个「左边大于右边」的位置
    for j in range(len(nums) - 1):
        if nums[j] > nums[j + 1]:
            return [j, j + 1]
    return [-1, -1]`,
      idea: ["排序开始前扫描第一轮：找到第一个满足 `nums[j] > nums[j+1]` 的位置。", "这个位置就是第一次交换发生的相邻下标对，直接返回 `[j, j+1]`。", "扫描完都没有逆序对，说明数组已有序，返回 `[-1, -1]`。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "找首个逆序对"
    },

    /* ---------------- 7. 冒泡排序每一轮结束的快照 ---------------- */
    {
      id: "sab-bubble-all-passes",
      title: "冒泡排序每一轮结束的快照",
      difficulty: "中等",
      fn: "bubble_all_passes",
      params: [["nums", "int[]"]],
      ret: "int[][]",
      cases: 32,
      intro: "对 `nums` 做**固定 `n-1` 轮**的升序冒泡排序（不做提前结束）。返回每一轮结束后的数组快照组成的二维数组：第 0 项是第 1 轮结束后的数组。若 `n < 2`，返回空数组。",
      constraints: ["0 <= nums.length <= 8", "-20 <= nums[i] <= 20"],
      notes: ["只有一轮，交换完得到 [1,2]。", "3,2,1 第一轮结束时是 [2,1,3]，第二轮结束时是 [1,2,3]。", "已经升序的数组每轮结束都不变，得到两个相同快照。"],
      gen: function (r, i) {
        const n = r.int(0, 8);
        return [r.arr(n, -20, 20)];
      },
      edges: [
        [[2, 1]],
        [[3, 2, 1]],
        [[1, 2, 3]],
        [[]],
        [[1]],
        [[4, 3, 2, 1]]
      ],
      cpp: `vector<vector<int>> bubble_all_passes(vector<int>& nums) {
    int n = (int)nums.size();
    vector<vector<int>> ans;
    if (n < 2) return ans;
    // 每跑完一轮就把当前数组整体复印一份存进答案
    for (int pass = 0; pass + 1 < n; pass++) {
        for (int j = 0; j + 1 < n - pass; j++) {
            if (nums[j] > nums[j + 1]) {
                int t = nums[j];
                nums[j] = nums[j + 1];
                nums[j + 1] = t;
            }
        }
        // 手动复制一份快照，避免和原数组共用同一块数据
        vector<int> snap(n);
        for (int k = 0; k < n; k++) snap[k] = nums[k];
        ans.push_back(snap);
    }
    return ans;
}`,
      py: `def bubble_all_passes(nums):
    n = len(nums)
    ans = []
    if n < 2:
        return ans
    # 每跑完一轮就把当前数组整体复印一份存进答案
    for p in range(n - 1):
        for j in range(n - 1 - p):
            if nums[j] > nums[j + 1]:
                nums[j], nums[j + 1] = nums[j + 1], nums[j]
        ans.append(nums[:])
    return ans`,
      idea: ["外层固定 `n-1` 轮，内层每轮把剩余部分的逆序相邻对交换掉。", "一轮结束后把数组复制一份追加到二维答案里（必须复制，否则后面会被改）。", "数组元素少于 2 个时没有任何一轮，返回空数组。"],
      time: "O(n^2)",
      space: "O(n^2)",
      methodName: "逐轮拍照"
    },

    /* ---------------- 8. 冒泡排序中每个元素右移的次数 ---------------- */
    {
      id: "sab-bubble-element-right-moves",
      title: "冒泡排序中每个元素右移的次数",
      difficulty: "中等",
      fn: "bubble_element_right_moves",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "对 `nums` 做升序冒泡排序（提前结束版）。交换相邻两个元素时，左边那个会**向右移动一位**。请返回长度为 `n` 的数组，第 `i` 项是**原数组下标 `i` 的元素**在整个排序过程中一共向右移动了多少位。",
      constraints: ["0 <= nums.length <= 60", "-50 <= nums[i] <= 50"],
      notes: ["3 先和 1 交换、再和 2 交换，共右移 2 位，其余元素不动，返回 [2,0,0]。", "数组已经升序，没有任何交换，所有元素右移 0 次。", "3 右移 2 位；2 在第二轮和 1 交换右移 1 位；1 只左移。返回 [2,1,0]。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 4 === 0 && n > 1) {
          const a = r.arr(n, -50, 50);
          a.sort(function (x, y) { return y - x; });
          return [a];
        }
        return [r.arr(n, -50, 50)];
      },
      edges: [
        [[3, 1, 2]],
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[]],
        [[2, 2, 1]],
        [[4, 3, 2, 1]]
      ],
      cpp: `vector<int> bubble_element_right_moves(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> cnt(n, 0);
    // pos[k] 记录当前下标 k 上站着的是原数组第几个元素
    vector<int> pos(n);
    for (int i = 0; i < n; i++) pos[i] = i;
    for (int pass = 0; pass + 1 < n; pass++) {
        bool moved = false;
        for (int j = 0; j + 1 < n - pass; j++) {
            if (nums[j] > nums[j + 1]) {
                int t = nums[j];
                nums[j] = nums[j + 1];
                nums[j + 1] = t;
                int p = pos[j];
                pos[j] = pos[j + 1];
                pos[j + 1] = p;
                cnt[pos[j + 1]]++;     // 换到右边这位的元素右移了一次
                moved = true;
            }
        }
        if (!moved) break;
    }
    return cnt;
}`,
      py: `def bubble_element_right_moves(nums):
    n = len(nums)
    cnt = [0] * n
    # pos[k] 记录当前下标 k 上站着的是原数组第几个元素
    pos = list(range(n))
    for p in range(n - 1):
        moved = False
        for j in range(n - 1 - p):
            if nums[j] > nums[j + 1]:
                nums[j], nums[j + 1] = nums[j + 1], nums[j]
                pos[j], pos[j + 1] = pos[j + 1], pos[j]
                cnt[pos[j + 1]] += 1   # 换到右边这位的元素右移了一次
                moved = True
        if not moved:
            break
    return cnt`,
      idea: ["只交换值不够，还要知道「现在这个位置上是原来哪个元素」，所以额外维护一个下标映射数组。", "每次交换相邻元素时，被换到右边的那个元素就是向右移动了一位，给它的原下标计数加一。", "排序结束后按下标输出每个原始元素的右移总次数。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "带身份模拟"
    },

    /* ---------------- 9. 插入排序的元素移动总次数 ---------------- */
    {
      id: "sab-insert-shift-count",
      title: "插入排序的元素移动总次数",
      difficulty: "中等",
      fn: "insertion_shift_count",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "对 `nums` 做**升序插入排序**：从下标 1 起，把当前元素向左插入到前面已排好序的前缀里；只要有元素向右挪一位，就算一次移动。返回整个过程的**移动总次数**。",
      constraints: ["0 <= nums.length <= 100", "-100 <= nums[i] <= 100"],
      notes: ["处理 1 时 2 向右挪一位，共 1 次移动。", "数组已经升序，每一步都不用挪动，返回 0。", "3,2,1 共移动 3 次：插入 2 时挪 3；插入 1 时挪 2、3。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 6 === 0) return [bub(r.arr(n, -100, 100))];
        if (i % 6 === 3) {
          const a = r.arr(n, -100, 100);
          a.sort(function (x, y) { return y - x; });
          return [a];
        }
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[2, 1, 3]],
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[]],
        [[2, 2, 1]],
        [[4, 3, 2, 1]]
      ],
      cpp: `int insertion_shift_count(vector<int>& nums) {
    int n = (int)nums.size();
    int shifts = 0;
    // 挨个把元素向左插入有序前缀，每挪一个元素算一次移动
    for (int i = 1; i < n; i++) {
        int cur = nums[i];
        int j = i - 1;
        while (j >= 0 && nums[j] > cur) {
            nums[j + 1] = nums[j];
            shifts++;
            j--;
        }
        nums[j + 1] = cur;
    }
    return shifts;
}`,
      py: `def insertion_shift_count(nums):
    n = len(nums)
    shifts = 0
    # 挨个把元素向左插入有序前缀，每挪一个元素算一次移动
    for i in range(1, n):
        cur = nums[i]
        j = i - 1
        while j >= 0 and nums[j] > cur:
            nums[j + 1] = nums[j]
            shifts += 1
            j -= 1
        nums[j + 1] = cur
    return shifts`,
      idea: ["维护一个已经升序的前缀，从下标 1 开始逐个处理新元素。", "新元素 `cur` 与左边相邻元素比较，左边更大就把它右挪一位，并把移动计数加一。", "直到左边不大于 `cur` 或到达数组开头，把 `cur` 放到空出来的位置。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "模拟插入"
    },

    /* ---------------- 10. 插入排序的比较总次数 ---------------- */
    {
      id: "sab-insert-compare-count",
      title: "插入排序的比较总次数",
      difficulty: "中等",
      fn: "insertion_compare_count",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "对 `nums` 做升序插入排序。每轮把当前元素和它左边相邻的元素比较一次，若左边更大就继续往左比，否则停止。返回整个过程中**元素之间的比较总次数**（到达数组最左端时就自然停下，不算额外比较）。",
      constraints: ["0 <= nums.length <= 100", "-100 <= nums[i] <= 100"],
      notes: ["插入 2 时和 1 比一次（不大于就停），插入 3 时和 2 比一次，共 2 次。", "插入 1 时和左边比一次就发现要挪，停在开头，插入 3 时比一次，共 2 次。", "3,2,1 共比较 3 次：插入 2 比 1 次；插入 1 依次和 2、3 比两次。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 6 === 0) return [bub(r.arr(n, -100, 100))];
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[1, 2, 3]],
        [[2, 1, 3]],
        [[3, 2, 1]],
        [[]],
        [[2, 2, 1]],
        [[1]]
      ],
      cpp: `int insertion_compare_count(vector<int>& nums) {
    int n = (int)nums.size();
    int cmp = 0;
    for (int i = 1; i < n; i++) {
        int cur = nums[i];
        int j = i - 1;
        while (j >= 0) {
            cmp++;                     // 每和左边相邻元素比一次就计数
            if (nums[j] > cur) {
                nums[j + 1] = nums[j];
                j--;
            } else {
                break;
            }
        }
        nums[j + 1] = cur;
    }
    return cmp;
}`,
      py: `def insertion_compare_count(nums):
    n = len(nums)
    cmp = 0
    for i in range(1, n):
        cur = nums[i]
        j = i - 1
        while j >= 0:
            cmp += 1               # 每和左边相邻元素比一次就计数
            if nums[j] > cur:
                nums[j + 1] = nums[j]
                j -= 1
            else:
                break
        nums[j + 1] = cur
    return cmp`,
      idea: ["外层从下标 1 开始逐个把元素插入有序前缀。", "内层每次比较前先让比较计数加一，再判断左边元素是否比 `cur` 大。", "左边不大于 `cur` 就停止比较；走到数组开头时直接停，不再产生比较。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "逐步计数"
    },

    /* ---------------- 11. 插入排序每一步的移动次数 ---------------- */
    {
      id: "sab-insert-shifts-per-step",
      title: "插入排序每一步的移动次数",
      difficulty: "简单",
      fn: "insertion_shifts_per_step",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "对 `nums` 做升序插入排序，把「处理下标 `i`（`i` 从 1 开始）的元素」算作一步。返回长度为 `n-1` 的数组，第 `i-1` 项是处理下标 `i` 的元素时发生的移动（把它左边较大的元素向右挪）次数。若 `n < 2` 返回空数组。",
      constraints: ["0 <= nums.length <= 50", "-100 <= nums[i] <= 100"],
      notes: ["处理 1 时挪动 3 一位（1 次），处理 2 时挪动 3 一位（1 次），返回 [1,1]。", "数组已经升序，每一步都不移动，返回 [0,0]。", "3,2,1：插入 2 移动 1 次，插入 1 移动 2 次，返回 [1,2]。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        if (i % 5 === 0) return [bub(r.arr(n, -100, 100))];
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[3, 1, 2]],
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[]],
        [[2, 2, 1]],
        [[1]]
      ],
      cpp: `vector<int> insertion_shifts_per_step(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> out;
    for (int i = 1; i < n; i++) {
        int cur = nums[i];
        int j = i - 1;
        int cnt = 0;
        while (j >= 0 && nums[j] > cur) {
            nums[j + 1] = nums[j];
            cnt++;
            j--;
        }
        nums[j + 1] = cur;
        out.push_back(cnt);
    }
    return out;
}`,
      py: `def insertion_shifts_per_step(nums):
    n = len(nums)
    out = []
    for i in range(1, n):
        cur = nums[i]
        j = i - 1
        cnt = 0
        while j >= 0 and nums[j] > cur:
            nums[j + 1] = nums[j]
            cnt += 1
            j -= 1
        nums[j + 1] = cur
        out.append(cnt)
    return out`,
      idea: ["每一步都先把局部计数器清零，再让 `cur` 与左边元素比较并挪动。", "每挪动一个元素计数器加一；停下后把 `cur` 归位。", "把这一步的计数器值追加到答案数组，处理完所有元素即可。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "逐步统计"
    },

    /* ---------------- 12. 插入排序每一步的比较次数 ---------------- */
    {
      id: "sab-insert-compares-per-step",
      title: "插入排序每一步的比较次数",
      difficulty: "中等",
      fn: "insertion_compares_per_step",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "对 `nums` 做升序插入排序，把「处理下标 `i`（`i` 从 1 开始）的元素」算作一步。返回长度为 `n-1` 的数组，第 `i-1` 项是处理下标 `i` 的元素时发生的**比较次数**。若 `n < 2` 返回空数组。",
      constraints: ["0 <= nums.length <= 50", "-100 <= nums[i] <= 100"],
      notes: ["处理 1 时先和 3 比一次（要挪），再和 2 比一次（要挪），共 2 次；处理 2 时和 3 比一次就停，返回 [2,1]。", "已经升序时每一步都只和左边比一次就停，返回 [1,1]。", "3,2,1：插入 2 比 1 次；插入 1 比 2 次，返回 [1,2]。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        if (i % 5 === 0) return [bub(r.arr(n, -100, 100))];
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[3, 1, 2]],
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[]],
        [[2, 2, 1]],
        [[1]]
      ],
      cpp: `vector<int> insertion_compares_per_step(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> out;
    for (int i = 1; i < n; i++) {
        int cur = nums[i];
        int j = i - 1;
        int cnt = 0;
        while (j >= 0) {
            cnt++;                     // 和左边相邻元素比较一次
            if (nums[j] > cur) {
                nums[j + 1] = nums[j];
                j--;
            } else {
                break;
            }
        }
        nums[j + 1] = cur;
        out.push_back(cnt);
    }
    return out;
}`,
      py: `def insertion_compares_per_step(nums):
    n = len(nums)
    out = []
    for i in range(1, n):
        cur = nums[i]
        j = i - 1
        cnt = 0
        while j >= 0:
            cnt += 1               # 和左边相邻元素比较一次
            if nums[j] > cur:
                nums[j + 1] = nums[j]
                j -= 1
            else:
                break
        nums[j + 1] = cur
        out.append(cnt)
    return out`,
      idea: ["每一步单独统计比较次数：先清零，再与左边元素逐个比较。", "比较后若左边更大就继续往左，否则停下（这一步结束）。", "把每一步的比较次数按顺序收集成数组返回。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "逐步统计"
    },

    /* ---------------- 13. 插入排序最后一步的移动次数 ---------------- */
    {
      id: "sab-insert-last-step-shifts",
      title: "插入排序最后一步的移动次数",
      difficulty: "简单",
      fn: "insertion_last_step_shifts",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "对 `nums` 做升序插入排序。请只关注**最后一步**（处理原数组最后一个元素）：返回这一步里有多少个元素被向右挪动。若 `nums` 长度小于 2，返回 0。",
      constraints: ["0 <= nums.length <= 100", "-100 <= nums[i] <= 100"],
      notes: ["最后一步处理 2：它左边有序部分是 1,3，3 要向右挪一位，共移动 1 次。", "数组已经升序，最后一步不用挪动任何元素，返回 0。", "3,2,1 最后一步处理 1，2、3 都要向右挪，共移动 2 次。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 5 === 0) return [bub(r.arr(n, -100, 100))];
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[1, 3, 2]],
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[]],
        [[2, 2, 1]],
        [[5]]
      ],
      cpp: `int insertion_last_step_shifts(vector<int>& nums) {
    int n = (int)nums.size();
    int ans = 0;
    // 完整走一遍插入排序，只保留最后一步的移动次数
    for (int i = 1; i < n; i++) {
        int cur = nums[i];
        int j = i - 1;
        int cnt = 0;
        while (j >= 0 && nums[j] > cur) {
            nums[j + 1] = nums[j];
            cnt++;
            j--;
        }
        nums[j + 1] = cur;
        ans = cnt;
    }
    return ans;
}`,
      py: `def insertion_last_step_shifts(nums):
    n = len(nums)
    ans = 0
    # 完整走一遍插入排序，只保留最后一步的移动次数
    for i in range(1, n):
        cur = nums[i]
        j = i - 1
        cnt = 0
        while j >= 0 and nums[j] > cur:
            nums[j + 1] = nums[j]
            cnt += 1
            j -= 1
        nums[j + 1] = cur
        ans = cnt
    return ans`,
      idea: ["照常从左往右执行插入排序，每一步记录本次移动了多少个元素。", "因为只要最后一步，循环结束时把答案覆盖成当前步的移动次数即可。", "数组不足两个元素时没有任何一步，返回 0。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "跑到最后一步"
    },

    /* ---------------- 14. 插入排序单步移动次数的最大值 ---------------- */
    {
      id: "sab-insert-max-step-shifts",
      title: "插入排序单步移动次数的最大值",
      difficulty: "简单",
      fn: "insertion_max_step_shifts",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "对 `nums` 做升序插入排序，把处理每个元素算作一步。请返回所有步骤里**单步移动次数的最大值**（没有步骤或都不移动时返回 0）。",
      constraints: ["0 <= nums.length <= 100", "-100 <= nums[i] <= 100"],
      notes: ["两步的移动次数分别是 1 和 1，最大值是 1。", "数组已经升序，每一步都移动 0 次，最大值是 0。", "逆序数组 5,4,3,2,1 的四步移动次数是 1,2,3,4，最大值是 4。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 5 === 0) return [bub(r.arr(n, -100, 100))];
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[3, 1, 2]],
        [[1, 2, 3]],
        [[5, 4, 3, 2, 1]],
        [[]],
        [[2, 2, 1]],
        [[1]]
      ],
      cpp: `int insertion_max_step_shifts(vector<int>& nums) {
    int n = (int)nums.size();
    int best = 0;
    for (int i = 1; i < n; i++) {
        int cur = nums[i];
        int j = i - 1;
        int cnt = 0;
        while (j >= 0 && nums[j] > cur) {
            nums[j + 1] = nums[j];
            cnt++;
            j--;
        }
        nums[j + 1] = cur;
        if (cnt > best) best = cnt;   // 保留所有步骤里的最大值
    }
    return best;
}`,
      py: `def insertion_max_step_shifts(nums):
    n = len(nums)
    best = 0
    for i in range(1, n):
        cur = nums[i]
        j = i - 1
        cnt = 0
        while j >= 0 and nums[j] > cur:
            nums[j + 1] = nums[j]
            cnt += 1
            j -= 1
        nums[j + 1] = cur
        if cnt > best:
            best = cnt
    return best`,
      idea: ["照常执行插入排序，每一步数清楚移动了几个元素。", "每步结束后用当前步的移动次数更新历史最大值。", "所有步骤跑完，最大值就是答案；没有步骤时是 0。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "逐步取最大"
    },

    /* ---------------- 15. 选择排序的比较总次数 ---------------- */
    {
      id: "sab-select-compare-count",
      title: "选择排序的比较总次数",
      difficulty: "简单",
      fn: "selection_compare_count",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "对 `nums` 做升序选择排序：第 `i` 轮在未排序部分 `[i, n-1]` 中找最小值，找的时候用 `nums[i+1]` 到 `nums[n-1]` 逐个与当前最小值比较一次。返回整个过程的**比较总次数**。",
      constraints: ["0 <= nums.length <= 100", "-100 <= nums[i] <= 100"],
      notes: ["长度为 3：第一轮比较 2 次，第二轮比较 1 次，共 3 次。", "只有一个元素，没有未排序部分可比，返回 0。", "长度为 5 时比较次数是 4+3+2+1 = 10。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[3, 1, 2]],
        [[1]],
        [[]],
        [[1, 2]],
        [[5, 4, 3, 2, 1]],
        [[2, 2, 2, 2]]
      ],
      cpp: `int selection_compare_count(vector<int>& nums) {
    int n = (int)nums.size();
    int cmp = 0;
    // 第 i 轮在 [i+1, n-1] 里逐个比较，比较次数与元素值无关
    for (int i = 0; i + 1 < n; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            cmp++;
            if (nums[j] < nums[minIdx]) minIdx = j;
        }
        int t = nums[i];
        nums[i] = nums[minIdx];
        nums[minIdx] = t;
    }
    return cmp;
}`,
      py: `def selection_compare_count(nums):
    n = len(nums)
    cmp = 0
    # 第 i 轮在 [i+1, n-1] 里逐个比较，比较次数与元素值无关
    for i in range(n - 1):
        minIdx = i
        for j in range(i + 1, n):
            cmp += 1
            if nums[j] < nums[minIdx]:
                minIdx = j
        nums[i], nums[minIdx] = nums[minIdx], nums[i]
    return cmp`,
      idea: ["每轮固定扫描一遍未排序部分，找出最小值。", "扫描时每看一个元素就和当前最小值比较一次，比较次数只和长度有关。", "一共 `(n-1)+(n-2)+…+1 = n(n-1)/2` 次，逐轮累加也能得到同样结果。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "逐轮统计"
    },

    /* ---------------- 16. 选择排序的交换总次数 ---------------- */
    {
      id: "sab-select-swap-count",
      title: "选择排序的交换总次数",
      difficulty: "中等",
      fn: "selection_swap_count",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "对 `nums` 做升序选择排序：第 `i` 轮在未排序部分 `[i, n-1]` 里找最小元素（有多个相同最小值时取下标最小的那个）；如果它不在下标 `i`，就与 `nums[i]` 交换一次。返回整个过程**实际发生的交换次数**。",
      constraints: ["0 <= nums.length <= 100", "-100 <= nums[i] <= 100"],
      notes: ["第一轮把 1 换到最前面，第二轮把 2 换到下标 1，共交换 2 次。", "数组已经升序，每轮最小值就在当前位置，一次都不用交换。", "3,2,1 第一轮把 1 换到最前面后已经有序，只交换 1 次。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 6 === 0) return [bub(r.arr(n, -100, 100))];
        if (i % 6 === 3) {
          const a = r.arr(n, -100, 100);
          a.sort(function (x, y) { return y - x; });
          return [a];
        }
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[3, 1, 2]],
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[]],
        [[2, 2, 2]],
        [[2, 1]]
      ],
      cpp: `int selection_swap_count(vector<int>& nums) {
    int n = (int)nums.size();
    int swaps = 0;
    for (int i = 0; i + 1 < n; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (nums[j] < nums[minIdx]) minIdx = j;   // 严格小于，并列时保留靠前的
        }
        if (minIdx != i) {
            int t = nums[i];
            nums[i] = nums[minIdx];
            nums[minIdx] = t;
            swaps++;
        }
    }
    return swaps;
}`,
      py: `def selection_swap_count(nums):
    n = len(nums)
    swaps = 0
    for i in range(n - 1):
        minIdx = i
        for j in range(i + 1, n):
            if nums[j] < nums[minIdx]:   # 严格小于，并列时保留靠前的
                minIdx = j
        if minIdx != i:
            nums[i], nums[minIdx] = nums[minIdx], nums[i]
            swaps += 1
    return swaps`,
      idea: ["每轮先扫出未排序部分最小值所在的下标（相等时保留最靠前的）。", "只有下标不是 `i` 时才交换，并让交换计数加一。", "最后一个元素不用再找，交换次数就是答案。"],
      time: "O(n^2)",
      space: "O(1)",
      methodName: "按需交换"
    },

    /* ---------------- 17. 选择排序每轮选中的最小值下标 ---------------- */
    {
      id: "sab-select-min-indices",
      title: "选择排序每轮选中的最小值下标",
      difficulty: "中等",
      fn: "selection_min_indices",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "对 `nums` 做升序选择排序：第 `i` 轮（`i` 从 0 到 `n-2`）在未排序部分 `[i, n-1]` 中选出最小值，若有多个相同最小值就取**下标最小**的那个。返回长度为 `n-1` 的数组，第 `i` 项是第 `i+1` 轮选中的最小值下标。若 `n < 2` 返回空数组。",
      constraints: ["0 <= nums.length <= 50", "-100 <= nums[i] <= 100"],
      notes: ["第一轮最小值 1 在下标 1，第二轮在剩下的 [3,2] 里最小值 2 在下标 2，返回 [1,2]。", "已经升序，每轮最小值就在本轮起点，返回 [0,1]。", "两个元素时只有一轮，最小值在下标 1，返回 [1]。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        if (i % 5 === 0) return [bub(r.arr(n, -100, 100))];
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[3, 1, 2]],
        [[1, 2, 3]],
        [[2, 1]],
        [[]],
        [[2, 2, 2]],
        [[3, 2, 1]]
      ],
      cpp: `vector<int> selection_min_indices(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> out;
    for (int i = 0; i + 1 < n; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (nums[j] < nums[minIdx]) minIdx = j;
        }
        out.push_back(minIdx);
        // 模拟真实的选择排序：把最小值换到 i 位置，下一轮基于新状态继续
        int t = nums[i];
        nums[i] = nums[minIdx];
        nums[minIdx] = t;
    }
    return out;
}`,
      py: `def selection_min_indices(nums):
    n = len(nums)
    out = []
    for i in range(n - 1):
        minIdx = i
        for j in range(i + 1, n):
            if nums[j] < nums[minIdx]:
                minIdx = j
        out.append(minIdx)
        # 模拟真实的选择排序：把最小值换到 i 位置，下一轮基于新状态继续
        nums[i], nums[minIdx] = nums[minIdx], nums[i]
    return out`,
      idea: ["每轮从下标 `i` 开始扫未排序部分，记住最小值所在的下标。", "选完先记录下标，再真正交换到位置 `i`，保证下一轮的状态和算法一致。", "把每轮选中的下标按顺序收集起来。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "逐轮记录"
    },

    /* ---------------- 18. 选择排序进行k轮后的数组 ---------------- */
    {
      id: "sab-select-after-k",
      title: "选择排序进行k轮后的数组",
      difficulty: "简单",
      fn: "selection_after_k",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "对 `nums` 做升序选择排序，但只完成**前 `k` 轮**就停下，返回此时的数组。`k` 为 0 表示不动；`k` 大于等于 `n-1` 时返回完全排好序的数组。每轮都把未排序部分的最小值换到本轮起点。",
      constraints: ["0 <= nums.length <= 50", "0 <= k <= 60", "-100 <= nums[i] <= 100"],
      notes: ["k = 0 什么都不做，数组保持 3,1,2。", "做完 1 轮，最小值 1 被换到最前面，得到 1,3,2。", "4,3,2,1 做 2 轮：第一轮得 1,3,2,4，第二轮得 1,2,3,4。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const k = r.int(0, 60);
        if (i % 5 === 0) return [bub(r.arr(n, -100, 100)), k];
        return [r.arr(n, -100, 100), k];
      },
      edges: [
        [[3, 1, 2], 0],
        [[3, 1, 2], 1],
        [[4, 3, 2, 1], 2],
        [[2, 1], 5],
        [[], 1],
        [[5, 5, 1], 2]
      ],
      cpp: `vector<int> selection_after_k(vector<int>& nums, int k) {
    int n = (int)nums.size();
    for (int i = 0; i < k && i + 1 < n; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (nums[j] < nums[minIdx]) minIdx = j;
        }
        int t = nums[i];
        nums[i] = nums[minIdx];
        nums[minIdx] = t;
    }
    return nums;
}`,
      py: `def selection_after_k(nums, k):
    n = len(nums)
    for i in range(min(k, max(0, n - 1))):
        minIdx = i
        for j in range(i + 1, n):
            if nums[j] < nums[minIdx]:
                minIdx = j
        nums[i], nums[minIdx] = nums[minIdx], nums[i]
    return nums`,
      idea: ["外层只循环 `min(k, n-1)` 轮。", "每轮在未排序部分找最小值，与位置 `i` 的元素交换。", "循环结束返回当前数组即可。"],
      time: "O(kn)",
      space: "O(1)",
      methodName: "限定轮数"
    },

    /* ---------------- 19. 选择排序每一轮结束的快照 ---------------- */
    {
      id: "sab-select-snapshots",
      title: "选择排序每一轮结束的快照",
      difficulty: "中等",
      fn: "selection_snapshots",
      params: [["nums", "int[]"]],
      ret: "int[][]",
      cases: 32,
      intro: "对 `nums` 做升序选择排序，每轮结束都把当时的数组复制一份留下来。返回这些快照组成的二维数组（第 0 项是第 1 轮结束后的数组）。若 `n < 2` 返回空数组。",
      constraints: ["0 <= nums.length <= 8", "-20 <= nums[i] <= 20"],
      notes: ["3,1,2 第一轮结束是 1,3,2，第二轮结束是 1,2,3，返回两份快照。", "只有一轮，最小值换到前面，得到 [1,2]。", "4,3,2,1 共三轮，依次得到 1,3,2,4、1,2,3,4、1,2,3,4。"],
      gen: function (r, i) {
        const n = r.int(0, 8);
        return [r.arr(n, -20, 20)];
      },
      edges: [
        [[3, 1, 2]],
        [[2, 1]],
        [[4, 3, 2, 1]],
        [[]],
        [[1]],
        [[5, 5, 1]]
      ],
      cpp: `vector<vector<int>> selection_snapshots(vector<int>& nums) {
    int n = (int)nums.size();
    vector<vector<int>> ans;
    if (n < 2) return ans;
    for (int i = 0; i + 1 < n; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (nums[j] < nums[minIdx]) minIdx = j;
        }
        int t = nums[i];
        nums[i] = nums[minIdx];
        nums[minIdx] = t;
        // 每轮结束手动复制一份当前数组，避免所有快照指向同一块数据
        vector<int> snap(n);
        for (int k = 0; k < n; k++) snap[k] = nums[k];
        ans.push_back(snap);
    }
    return ans;
}`,
      py: `def selection_snapshots(nums):
    n = len(nums)
    ans = []
    if n < 2:
        return ans
    for i in range(n - 1):
        minIdx = i
        for j in range(i + 1, n):
            if nums[j] < nums[minIdx]:
                minIdx = j
        nums[i], nums[minIdx] = nums[minIdx], nums[i]
        ans.append(nums[:])        # 每轮结束复制一份当前数组
    return ans`,
      idea: ["每轮在未排序部分找最小值并换到本轮起点。", "交换完成后立刻把当前数组复制一份追加到答案里。", "共 `n-1` 轮；`n < 2` 时没有任何轮次，返回空数组。"],
      time: "O(n^2)",
      space: "O(n^2)",
      methodName: "逐轮拍照"
    },

    /* ---------------- 20. 排序后各元素在原数组中的下标 ---------------- */
    {
      id: "sab-sorted-origin-indices",
      title: "排序后各元素在原数组中的下标",
      difficulty: "中等",
      fn: "sorted_origin_indices",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "把 `nums` 按升序排成一个新数组。请返回新数组里每个元素**在原数组中的下标**；值相同时要求下表小的排在前面（即稳定排序的顺序）。`nums` 为空时返回空数组。",
      constraints: ["0 <= nums.length <= 60", "-20 <= nums[i] <= 20"],
      notes: ["升序结果是 1,2,3，它们原来分别在下标 1、2、0，返回 [1,2,0]。", "排序结果是 1,2,2，两个 2 原来在下标 0 和 1，顺序不变，返回 [2,0,1]。", "已经升序，原下标顺序就是 0,1,2。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        return [r.arr(n, -20, 20)];
      },
      edges: [
        [[3, 1, 2]],
        [[2, 2, 1]],
        [[1, 2, 3]],
        [[]],
        [[5, 5, 5]],
        [[3, 1, 1]]
      ],
      cpp: `vector<int> sorted_origin_indices(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> idx(n);
    for (int i = 0; i < n; i++) idx[i] = i;
    // 按下标排序：先比 nums 的值，值相同再比原下标，保证稳定
    for (int pass = 0; pass + 1 < n; pass++) {
        bool moved = false;
        for (int j = 0; j + 1 < n - pass; j++) {
            int a = idx[j];
            int b = idx[j + 1];
            bool bigger = nums[a] > nums[b] || (nums[a] == nums[b] && a > b);
            if (bigger) {
                idx[j] = b;
                idx[j + 1] = a;
                moved = true;
            }
        }
        if (!moved) break;
    }
    return idx;
}`,
      py: `def sorted_origin_indices(nums):
    n = len(nums)
    idx = list(range(n))
    # 按下标排序：先比 nums 的值，值相同再比原下标，保证稳定
    for p in range(n - 1):
        moved = False
        for j in range(n - 1 - p):
            a = idx[j]
            b = idx[j + 1]
            bigger = nums[a] > nums[b] or (nums[a] == nums[b] and a > b)
            if bigger:
                idx[j] = b
                idx[j + 1] = a
                moved = True
        if not moved:
            break
    return idx`,
      idea: ["不要直接排值，而是排「原下标」，比较时通过 `nums[下标]` 取值。", "比较规则是值小的在前；值相等时原下标小的在前，这正好对应稳定排序。", "排完返回下标数组，就是答案。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "排下标"
    },

    /* ---------------- 21. 排序后位置没有变化的元素个数 ---------------- */
    {
      id: "sab-sort-fixed-points",
      title: "排序后位置没有变化的元素个数",
      difficulty: "简单",
      fn: "sort_fixed_points",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "先把 `nums` 按升序排成新数组，再逐个下标比较两个数组。请返回有多少个下标 `i` 满足排序后的值等于原数组在 `i` 位置的值（重复值按位置逐一比较）。",
      constraints: ["0 <= nums.length <= 100", "-100 <= nums[i] <= 100"],
      notes: ["升序结果 1,2,3 和原数组完全一致，三个位置都没变，返回 3。", "升序结果 1,2,3 只有下标 2 上的 3 没变，返回 1。", "升序结果 1,2,3 和 3,1,2 每一位都不同，返回 0。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 5 === 0) return [bub(r.arr(n, -100, 100))];
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[1, 2, 3]],
        [[2, 1, 3]],
        [[3, 1, 2]],
        [[]],
        [[2, 2, 2]],
        [[1, 3, 2]]
      ],
      cpp: `int sort_fixed_points(vector<int>& nums) {
    int n = (int)nums.size();
    // 手动复制一份数组再排序，避免直接给 vector 赋值
    vector<int> sorted(n);
    for (int i = 0; i < n; i++) sorted[i] = nums[i];
    // 先冒泡排好序
    for (int pass = 0; pass + 1 < n; pass++) {
        bool moved = false;
        for (int j = 0; j + 1 < n - pass; j++) {
            if (sorted[j] > sorted[j + 1]) {
                int t = sorted[j];
                sorted[j] = sorted[j + 1];
                sorted[j + 1] = t;
                moved = true;
            }
        }
        if (!moved) break;
    }
    int cnt = 0;
    for (int i = 0; i < n; i++) if (sorted[i] == nums[i]) cnt++;
    return cnt;
}`,
      py: `def sort_fixed_points(nums):
    n = len(nums)
    sorted_nums = nums[:]
    # 先冒泡排好序
    for p in range(n - 1):
        moved = False
        for j in range(n - 1 - p):
            if sorted_nums[j] > sorted_nums[j + 1]:
                sorted_nums[j], sorted_nums[j + 1] = sorted_nums[j + 1], sorted_nums[j]
                moved = True
        if not moved:
            break
    cnt = 0
    for i in range(n):
        if sorted_nums[i] == nums[i]:
            cnt += 1
    return cnt`,
      idea: ["复制一份数组，把它排成升序。", "逐位对比原数组和升序数组，相同就让计数加一。", "重复值按位置比较，不需要特殊处理。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "排序后逐位对比"
    },

    /* ---------------- 22. 排序前后逐位位移绝对值之和 ---------------- */
    {
      id: "sab-sort-displacement-sum",
      title: "排序前后逐位位移绝对值之和",
      difficulty: "中等",
      fn: "sort_displacement_sum",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "把 `nums` 按升序排成新数组，然后逐位计算 `|排序后[i] - 原数组[i]|`，返回这些绝对差值的总和。空数组返回 0。",
      constraints: ["0 <= nums.length <= 100", "-100 <= nums[i] <= 100"],
      notes: ["升序结果 1,2,3 与原数组相同，逐位差都是 0，总和 0。", "升序结果 1,2,3，与原数组逐位差是 2、0、2，总和 4。", "升序结果 1,2,3，与原数组逐位差是 1、1、0，总和 2。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 5 === 0) return [bub(r.arr(n, -100, 100))];
        return [r.arr(n, -100, 100)];
      },
      edges: [
        [[1, 2, 3]],
        [[3, 2, 1]],
        [[2, 1, 3]],
        [[]],
        [[5, 1]],
        [[2, 2, 2]]
      ],
      cpp: `int sort_displacement_sum(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> sorted(n);
    for (int i = 0; i < n; i++) sorted[i] = nums[i];
    for (int pass = 0; pass + 1 < n; pass++) {
        bool moved = false;
        for (int j = 0; j + 1 < n - pass; j++) {
            if (sorted[j] > sorted[j + 1]) {
                int t = sorted[j];
                sorted[j] = sorted[j + 1];
                sorted[j + 1] = t;
                moved = true;
            }
        }
        if (!moved) break;
    }
    int sum = 0;
    for (int i = 0; i < n; i++) {
        int d = sorted[i] - nums[i];
        if (d < 0) d = -d;
        sum += d;
    }
    return sum;
}`,
      py: `def sort_displacement_sum(nums):
    n = len(nums)
    sorted_nums = nums[:]
    for p in range(n - 1):
        moved = False
        for j in range(n - 1 - p):
            if sorted_nums[j] > sorted_nums[j + 1]:
                sorted_nums[j], sorted_nums[j + 1] = sorted_nums[j + 1], sorted_nums[j]
                moved = True
        if not moved:
            break
    total = 0
    for i in range(n):
        total += abs(sorted_nums[i] - nums[i])
    return total`,
      idea: ["先复制并升序排序数组。", "逐位求排序后值与原值的差的绝对值并累加。", "数值范围不大，用普通整数累加即可。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "排序后逐位累加"
    },

    /* ---------------- 23. 数组排序后每个元素的升序名次 ---------------- */
    {
      id: "sab-sort-ranks",
      title: "数组排序后每个元素的升序名次",
      difficulty: "简单",
      fn: "sort_ranks",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "对 `nums` 中每个元素求**升序名次**：名次 = 1 + 数组中比它小的元素个数。相同值的名次相同。返回与 `nums` 等长的名次数组（空数组返回空数组）。",
      constraints: ["0 <= nums.length <= 60", "-20 <= nums[i] <= 20"],
      notes: ["3 的比它小的元素有 1、2 两个，名次 3；1 名次 1；2 名次 2，返回 [3,1,2]。", "两个 2 都只有 1 比它们小，名次都是 2；1 的名次是 1，返回 [2,2,1]。", "已经升序，名次依次是 1、2、3。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        return [r.arr(n, -20, 20)];
      },
      edges: [
        [[3, 1, 2]],
        [[2, 2, 1]],
        [[1, 2, 3]],
        [[]],
        [[5, 5, 5]],
        [[2, 1, 2]]
      ],
      cpp: `vector<int> sort_ranks(vector<int>& nums) {
    int n = (int)nums.size();
    vector<int> ans(n, 0);
    // 每个元素的名次 = 1 + 严格比它小的元素个数
    for (int i = 0; i < n; i++) {
        int smaller = 0;
        for (int j = 0; j < n; j++) {
            if (nums[j] < nums[i]) smaller++;
        }
        ans[i] = smaller + 1;
    }
    return ans;
}`,
      py: `def sort_ranks(nums):
    n = len(nums)
    ans = [0] * n
    # 每个元素的名次 = 1 + 严格比它小的元素个数
    for i in range(n):
        smaller = 0
        for j in range(n):
            if nums[j] < nums[i]:
                smaller += 1
        ans[i] = smaller + 1
    return ans`,
      idea: ["不需要真的排序：名次只取决于有多少个严格更小的元素。", "对每个位置扫一遍数组，统计比它小的元素个数。", "这个个数加一就是名次，相同值自然得到相同名次。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "计数定名次"
    },

    /* ---------------- 24. 最少取出插入多少次能变有序 ---------------- */
    {
      id: "sab-min-insert-ops",
      title: "最少取出插入多少次能变有序",
      difficulty: "困难",
      fn: "min_insert_ops",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "一次操作是：从数组中**取出任意一个元素**，再把它插入到任意位置。请问最少需要多少次操作才能把 `nums` 变成升序数组？返回最少操作次数。",
      constraints: ["0 <= nums.length <= 100", "-50 <= nums[i] <= 50"],
      notes: ["数组已经升序，不需要任何操作，返回 0。", "保留 1、2 两个元素不动，把 3 取出来插到最前面，一次操作即可，返回 1。", "逆序数组最长非降子序列只有 1 个元素，其余 2 个都要各移动一次，返回 2。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 6 === 0) return [bub(r.arr(n, -50, 50))];
        if (i % 6 === 3) {
          const a = r.arr(n, -50, 50);
          a.sort(function (x, y) { return y - x; });
          return [a];
        }
        return [r.arr(n, -50, 50)];
      },
      edges: [
        [[1, 2, 3]],
        [[3, 1, 2]],
        [[3, 2, 1]],
        [[]],
        [[2, 2, 1]],
        [[1, 3, 2]]
      ],
      cpp: `int min_insert_ops(vector<int>& nums) {
    int n = (int)nums.size();
    // 能原地不动的元素必须构成一个非降子序列，留下最长的那个，其余逐个取出插入
    vector<int> dp(n, 1);
    int best = 0;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if (nums[j] <= nums[i] && dp[j] + 1 > dp[i]) dp[i] = dp[j] + 1;
        }
        if (dp[i] > best) best = dp[i];
    }
    return n - best;
}`,
      py: `def min_insert_ops(nums):
    n = len(nums)
    # 能原地不动的元素必须构成一个非降子序列，留下最长的那个，其余逐个取出插入
    dp = [1] * n
    best = 0
    for i in range(n):
        for j in range(i):
            if nums[j] <= nums[i] and dp[j] + 1 > dp[i]:
                dp[i] = dp[j] + 1
        if dp[i] > best:
            best = dp[i]
    return n - best`,
      idea: ["被移动过的元素可以用一次操作放到正确位置；所以答案是「总元素数 - 可以完全不动的元素数」。", "完全不动的元素必须按原顺序就已经非降，也就是数组的一个非降子序列。", "要使操作次数最少，就让不动的元素尽量多，即求最长非降子序列长度，答案 = n - 该长度。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "最长非降子序列"
    },

    /* ---------------- 25. 排序后目标值首次出现的下标 ---------------- */
    {
      id: "sab-sort-target-first-index",
      title: "排序后目标值首次出现的下标",
      difficulty: "简单",
      fn: "sort_target_first_index",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "先把 `nums` 按升序排成新数组，然后返回 `target` 在这个升序数组中**第一次出现的下标**；如果 `target` 不在数组里，返回 `-1`。空数组返回 `-1`。",
      constraints: ["0 <= nums.length <= 100", "-50 <= nums[i] <= 50", "-60 <= target <= 60"],
      notes: ["升序结果是 1,2,3，2 第一次出现在下标 1。", "升序结果 1,2,3 里没有 5，返回 -1。", "升序结果是 1,2,2，2 第一次出现在下标 1。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        const nums = r.arr(n, -50, 50);
        let target;
        if (n > 0 && r.bool()) target = nums[r.int(0, n - 1)];
        else target = r.int(-60, 60);
        return [nums, target];
      },
      edges: [
        [[3, 1, 2], 2],
        [[1, 2, 3], 5],
        [[2, 2, 1], 2],
        [[], 1],
        [[5, 5, 5], 5],
        [[-1, -3], -3]
      ],
      cpp: `int sort_target_first_index(vector<int>& nums, int target) {
    int n = (int)nums.size();
    vector<int> sorted(n);
    for (int i = 0; i < n; i++) sorted[i] = nums[i];
    for (int pass = 0; pass + 1 < n; pass++) {
        bool moved = false;
        for (int j = 0; j + 1 < n - pass; j++) {
            if (sorted[j] > sorted[j + 1]) {
                int t = sorted[j];
                sorted[j] = sorted[j + 1];
                sorted[j + 1] = t;
                moved = true;
            }
        }
        if (!moved) break;
    }
    for (int i = 0; i < n; i++) {
        if (sorted[i] == target) return i;   // 从左往右第一个就是首次出现
    }
    return -1;
}`,
      py: `def sort_target_first_index(nums, target):
    n = len(nums)
    sorted_nums = nums[:]
    for p in range(n - 1):
        moved = False
        for j in range(n - 1 - p):
            if sorted_nums[j] > sorted_nums[j + 1]:
                sorted_nums[j], sorted_nums[j + 1] = sorted_nums[j + 1], sorted_nums[j]
                moved = True
        if not moved:
            break
    for i in range(n):
        if sorted_nums[i] == target:
            return i           # 从左往右第一个就是首次出现
    return -1`,
      idea: ["先复制一份数组并升序排序。", "从左往右扫描升序数组，遇到的第一个等于 `target` 的位置就是首次出现的下标。", "扫完都没有就返回 -1。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "排序后线性扫描"
    }
  ]
};
