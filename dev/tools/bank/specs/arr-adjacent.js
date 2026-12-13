/* 喵站 · 题库 spec · 数组的相邻关系（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件只围绕「元素与它左右邻居」：
 * 相邻差的绝对值、相邻两极值、单步涨跌、相邻和、连续相同段、增减趋势切换、
 * 最少相邻交换、局部峰谷、等差连续段。每题的任务形状互不相同。
 */
module.exports = {
  topic: "数组",
  problems: [
    /* ---------------- 1. 相邻差绝对值总和 ---------------- */
    {
      id: "aj-adjacent-diff-sum",
      title: "相邻元素差的绝对值总和",
      difficulty: "简单",
      fn: "adjacent_abs_sum",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个整数数组 `nums`，把每一对相邻元素之差的**绝对值**全部加起来：`|nums[1]-nums[0]| + |nums[2]-nums[1]| + …`，返回这个总和。长度小于 2 的数组没有相邻对，总和记为 `0`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      points: ["两个元素做差可能得到负值，记得先取绝对值再累加。", "数组很长时总和可能超过 `int`，C++ 请用 `long long` 接。"],
      notes: ["相邻差依次是 |4-1|=3、|9-4|=5、|10-9|=1，合计 9。", "空数组没有任何相邻对，总和是 0。", "只有一个元素，凑不出相邻对，总和是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 5 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 5 === 1) return [r.arr(n, -1000000000, 1000000000)];
        if (i % 5 === 2) return [r.arr(n, -3, 3)];
        if (i % 5 === 3) {
          /* 缓慢爬升的数组，相邻差普遍很小 */
          const v = [];
          let cur = r.int(-100, 100);
          for (let k = 0; k < n; k++) { v.push(cur); cur += r.int(-5, 5); }
          return [v];
        }
        return [r.arr(n, 7, 7)];
      },
      edges: [
        [[1, 4, 9, 10]],
        [[]],
        [[5]],
        [[-3, 3, -3]],
        [[1000000000, -1000000000, 0, 1000000000]]
      ],
      cpp: `long long adjacent_abs_sum(vector<int>& nums) {
    // 从下标 1 开始，和左边元素做差，取绝对值后累加
    long long total = 0;
    for (int i = 1; i < (int)nums.size(); i++) {
        long long d = (long long)nums[i] - nums[i - 1];
        if (d < 0) d = -d;
        total += d;
    }
    return total;
}`,
      py: `def adjacent_abs_sum(nums):
    # 逐个累加相邻两项之差的绝对值
    total = 0
    for i in range(1, len(nums)):
        total += abs(nums[i] - nums[i - 1])
    return total`,
      idea: ["扫描下标 1 到 n-1，每一步计算 `|nums[i] - nums[i-1]|` 并累加。", "答案是「一步一份」的贡献之和，所以空数组和单元素数组自然得到 0。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      /* ---------------- 2. 相邻差最大的下标 ---------------- */
      id: "aj-max-gap-index",
      title: "相邻差绝对值最大的下标",
      difficulty: "简单",
      fn: "max_gap_index",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个长度至少为 `2` 的整数数组 `nums`，找出使 `|nums[i+1] - nums[i]|` 最大的那个下标 `i`（下标从 0 开始，从 0 到 `nums.length - 2`）。如果有多个下标的差一样大，返回**最小的那个下标**。",
      constraints: ["2 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["三个相邻差依次是 4、3、7，最大的是 7，出现在下标 2。", "两个元素相等，差的绝对值是 0，答案是下标 0。", "两个相邻差是 11 和 30，最大在下标 1。"],
      gen: function (r, i) {
        const n = r.int(2, 60);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, -1000000000, 1000000000)];
        if (i % 4 === 2) {
          /* 全相等，所有差都是 0 */
          const x = r.int(-1000, 1000);
          return [r.arr(n, x, x)];
        }
        /* 递减数组，相邻差基本是常数 */
        const v = [];
        let cur = r.int(0, 1000);
        for (let k = 0; k < n; k++) { v.push(cur); cur -= r.int(0, 3); }
        return [v];
      },
      edges: [
        [[1, 5, 2, 9]],
        [[3, 3]],
        [[-1, 10, -20]],
        [[0, 1000000000]],
        [[5, 5, 5]]
      ],
      cpp: `int max_gap_index(vector<int>& nums) {
    // 记录目前最大的绝对差与它最早出现的下标
    int best = -1;
    long long bestGap = -1;
    for (int i = 0; i + 1 < (int)nums.size(); i++) {
        long long d = (long long)nums[i + 1] - nums[i];
        if (d < 0) d = -d;
        if (d > bestGap) { bestGap = d; best = i; }
    }
    return best;
}`,
      py: `def max_gap_index(nums):
    # best 存目前最大的绝对差，idx 存它最早出现的下标
    best = -1
    idx = 0
    for i in range(len(nums) - 1):
        d = abs(nums[i + 1] - nums[i])
        if d > best:
            best = d
            idx = i
    return idx`,
      idea: ["顺序扫描每个相邻对，算绝对差并和当前最大值比较。", "用「严格大于」才更新，就能保证并列时留下的是最小下标。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      /* ---------------- 3. 相邻两数之和为奇数的对数 ---------------- */
      id: "aj-odd-adjacent-sum-pairs",
      title: "相邻两数之和为奇数的对数",
      difficulty: "简单",
      fn: "count_odd_adjacent_sums",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`，统计有多少对相邻元素满足 `nums[i] + nums[i+1]` 是**奇数**。空数组或只有一个元素的数组返回 `0`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["相邻和是 3、5、7，都是奇数，共 3 对。", "相邻和是 6、10，都是偶数，答案是 0。", "相邻和是 2，偶数，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -100, 100)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, 0, 1)];
      },
      edges: [
        [[1, 2, 3, 4]],
        [[2, 4, 6]],
        [[1, 1]],
        [[-1, 2, 3, 4]],
        [[7]]
      ],
      cpp: `int count_odd_adjacent_sums(vector<int>& nums) {
    // 两数之和为奇数 <=> 两个数一奇一偶，所以看和的奇偶即可
    int cnt = 0;
    for (int i = 0; i + 1 < (int)nums.size(); i++) {
        if ((nums[i] + nums[i + 1]) % 2 != 0) cnt++;
    }
    return cnt;
}`,
      py: `def count_odd_adjacent_sums(nums):
    # 和的奇偶性直接由 (a + b) % 2 判断，负数在 Python 里的余数也是非负的
    cnt = 0
    for i in range(len(nums) - 1):
        if (nums[i] + nums[i + 1]) % 2 != 0:
            cnt += 1
    return cnt`,
      idea: ["逐个检查相邻对的和，用对 2 取余判断奇偶。", "目标只是计数，所以不需要保存任何中间数组。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      /* ---------------- 4. 相邻元素大小关系符号串 ---------------- */
      id: "aj-relation-sign-string",
      title: "相邻元素的大小关系符号串",
      difficulty: "简单",
      fn: "relation_signs",
      params: [["nums", "int[]"]],
      ret: "string",
      cases: 32,
      intro: "给定一个整数数组 `nums`，把每一对相邻元素的大小关系写成字符并拼成一个字符串：`nums[i] < nums[i+1]` 写 `<`，`nums[i] > nums[i+1]` 写 `>`，两者相等写 `=`。字符串第 `i` 个字符对应下标 `i` 与 `i+1` 的关系。长度小于 2 时返回空字符串。",
      constraints: ["0 <= nums.length <= 100", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1<3 写 `<`，3>2 写 `>`，2=2 写 `=`，拼起来是 \"<>=\"。", "空数组没有相邻对，返回空串。", "只有一个元素，返回空串。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        if (i % 4 === 0) return [r.arr(n, -2, 2)];
        if (i % 4 === 1) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 2) {
          /* 严格递增，符号串全是 '<' */
          const v = [];
          let cur = r.int(-50, 0);
          for (let k = 0; k < n; k++) { v.push(cur); cur += r.int(1, 9); }
          return [v];
        }
        return [r.arr(n, 0, 0)];
      },
      edges: [
        [[1, 3, 2, 2]],
        [[]],
        [[5]],
        [[1, 2, 3, 4]],
        [[9, 8, 7]]
      ],
      cpp: `string relation_signs(vector<int>& nums) {
    // 从左到右比较相邻元素，把对应符号追加到结果串
    string out = "";
    for (int i = 0; i + 1 < (int)nums.size(); i++) {
        if (nums[i] < nums[i + 1]) out = out + "<";
        else if (nums[i] > nums[i + 1]) out = out + ">";
        else out = out + "=";
    }
    return out;
}`,
      py: `def relation_signs(nums):
    # 逐对比较，按结果拼接一个字符
    parts = []
    for i in range(len(nums) - 1):
        if nums[i] < nums[i + 1]:
            parts.append('<')
        elif nums[i] > nums[i + 1]:
            parts.append('>')
        else:
            parts.append('=')
    return ''.join(parts)`,
      idea: ["扫描每一对相邻元素，按三种情况追加 `<`、`>` 或 `=`。", "输出长度恰好是 `n-1`，空数组和单元素数组会得到空串。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逐对比较"
    },
    {
      /* ---------------- 5. 最大单步涨幅 ---------------- */
      id: "aj-max-step-rise",
      title: "最大单步涨幅",
      difficulty: "简单",
      fn: "max_adjacent_rise",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "把数组看成一串连续的价格，定义「单步涨幅」为 `nums[i+1] - nums[i]`（下跌时是负数）。给定长度至少为 `2` 的整数数组 `nums`，返回所有单步涨幅中的**最大值**。",
      constraints: ["2 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["单步涨幅依次是 6、-4、1，最大是 6。", "一路下跌，涨幅依次是 -1、-1，最大是 -1。", "两个元素相等，涨幅是 0。"],
      gen: function (r, i) {
        const n = r.int(2, 60);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, -1000000000, 1000000000)];
        if (i % 4 === 2) {
          /* 单调递减，答案必为负 */
          const v = [];
          let cur = r.int(1000, 2000);
          for (let k = 0; k < n; k++) { v.push(cur); cur -= r.int(1, 7); }
          return [v];
        }
        return [r.arr(n, 5, 5)];
      },
      edges: [
        [[1, 7, 3, 4]],
        [[5, 4, 3]],
        [[2, 2]],
        [[-1000000000, 1000000000]],
        [[9, 1, 8]]
      ],
      cpp: `int max_adjacent_rise(vector<int>& nums) {
    // 第一个单步涨幅当擂主，后面逐个挑战
    int best = nums[1] - nums[0];
    for (int i = 1; i + 1 < (int)nums.size(); i++) {
        int rise = nums[i + 1] - nums[i];
        if (rise > best) best = rise;
    }
    return best;
}`,
      py: `def max_adjacent_rise(nums):
    # 从第一个相邻差开始，遇到更大的涨幅就替换
    best = nums[1] - nums[0]
    for i in range(1, len(nums) - 1):
        rise = nums[i + 1] - nums[i]
        if rise > best:
            best = rise
    return best`,
      idea: ["把每一对相邻元素做差，得到一个「涨幅序列」。", "在这个序列上跑擂台法取最大值，注意答案允许是负数。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "擂台法"
    },
    {
      /* ---------------- 6. 相邻元素两两之和 ---------------- */
      id: "aj-adjacent-pair-sums",
      title: "相邻元素两两之和",
      difficulty: "简单",
      fn: "adjacent_pair_sums",
      params: [["nums", "int[]"]],
      ret: "long long[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，返回一个新的数组 `b`，其中 `b[i] = nums[i] + nums[i+1]`。结果数组的长度是 `max(0, nums.length - 1)`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["相邻和依次是 1+2=3、2+3=5、3+4=7。", "空数组凑不出相邻对，返回空数组。", "-5 + 5 = 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) return [r.arr(n, -1000000000, 1000000000)];
        return [r.arr(n, -5, 5)];
      },
      edges: [
        [[1, 2, 3, 4]],
        [[]],
        [[-5, 5]],
        [[1000000000, 1000000000]],
        [[7, 1]]
      ],
      cpp: `vector<long long> adjacent_pair_sums(vector<int>& nums) {
    // 第 i 个结果是 nums[i] + nums[i+1]，用 long long 防止两数相加溢出
    vector<long long> out;
    for (int i = 0; i + 1 < (int)nums.size(); i++) {
        out.push_back((long long)nums[i] + nums[i + 1]);
    }
    return out;
}`,
      py: `def adjacent_pair_sums(nums):
    # 相邻两项相加，长度比原数组少 1
    out = []
    for i in range(len(nums) - 1):
        out.append(nums[i] + nums[i + 1])
    return out`,
      idea: ["新数组的第 `i` 位只由原数组第 `i`、`i+1` 位决定，直接顺序生成。", "循环上界写成 `i + 1 < n`，空数组和单元素数组自然返回空结果。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "顺序生成"
    },
    {
      /* ---------------- 7. 相邻和等于目标的对数 ---------------- */
      id: "aj-adjacent-sum-target-count",
      title: "相邻两数之和等于目标的对数",
      difficulty: "简单",
      fn: "count_adjacent_sum_target",
      params: [["nums", "int[]"], ["target", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个目标值 `target`，统计有多少对相邻元素满足 `nums[i] + nums[i+1] == target`。空数组或单元素数组返回 `0`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9", "-2*10^9 <= target <= 2*10^9"],
      notes: ["相邻和是 3、5、7，只有 1+2=3 等于目标 3，答案是 1。", "空数组没有相邻对，答案是 0。", "1+1=2、1+1=2，两对都等于目标 2。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const v = i % 2 === 0 ? r.arr(n, -1000, 1000) : r.arr(n, -4, 4);
        let target;
        if (n >= 2 && i % 3 === 0) target = v[r.int(0, n - 2)] + v[r.int(0, n - 2)]; /* 可能命中 */
        else target = r.int(-2000000000, 2000000000);
        return [v, target];
      },
      edges: [
        [[1, 2, 3, 4], 3],
        [[], 5],
        [[1, 1, 1], 2],
        [[-2, 2, 5], 0],
        [[1000000000, 1000000000], 2000000000]
      ],
      cpp: `int count_adjacent_sum_target(vector<int>& nums, int target) {
    // 遍历相邻对，用 long long 做和再和目标比较，避免相加溢出
    int cnt = 0;
    for (int i = 0; i + 1 < (int)nums.size(); i++) {
        if ((long long)nums[i] + nums[i + 1] == (long long)target) cnt++;
    }
    return cnt;
}`,
      py: `def count_adjacent_sum_target(nums, target):
    # 扫描所有相邻对，和等于目标就计数
    cnt = 0
    for i in range(len(nums) - 1):
        if nums[i] + nums[i + 1] == target:
            cnt += 1
    return cnt`,
      idea: ["逐个检查相邻对的和是否等于 `target`，相等就加一。", "和可能超出 `int` 范围，C++ 里先转成 `long long` 再比较。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      /* ---------------- 8. 连续三个元素之和的最大值 ---------------- */
      id: "aj-max-triple-sum",
      title: "连续三个元素之和的最大值",
      difficulty: "简单",
      fn: "max_triple_sum",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个长度至少为 `3` 的整数数组 `nums`，在所有的「连续三个元素」中，找出和最大的那一组，返回这个**最大的和**。",
      constraints: ["3 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["两个窗口的和分别是 6 和 9，最大是 9。", "只有一个窗口，三个数之和是 -8。", "三个 10^9 相加得到 3000000000，超过 int 范围。"],
      gen: function (r, i) {
        const n = r.int(3, 60);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, -1000000000, 1000000000)];
        if (i % 4 === 2) return [r.arr(n, -1000000000, -1)];
        return [r.arr(n, 0, 3)];
      },
      edges: [
        [[1, 2, 3, 4]],
        [[-5, -1, -2]],
        [[1000000000, 1000000000, 1000000000]],
        [[3, 3, 3, 3]],
        [[7, -100, 7, -100, 7]]
      ],
      cpp: `long long max_triple_sum(vector<int>& nums) {
    // 固定一个大小为 3 的窗口向右滑，维护窗口和的最大值
    long long sum = (long long)nums[0] + nums[1] + nums[2];
    long long best = sum;
    for (int i = 3; i < (int)nums.size(); i++) {
        sum += nums[i];
        sum -= nums[i - 3];
        if (sum > best) best = sum;
    }
    return best;
}`,
      py: `def max_triple_sum(nums):
    # 滑动窗口：每次加入右边一个、移出左边一个
    cur = nums[0] + nums[1] + nums[2]
    best = cur
    for i in range(3, len(nums)):
        cur += nums[i] - nums[i - 3]
        if cur > best:
            best = cur
    return best`,
      idea: ["第一个窗口是 `nums[0..2]`，之后每次把窗口整体右移一格。", "右移时只需要加上新进入的元素、减去刚离开的元素，每个窗口 O(1)。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "定长滑动窗口"
    },
    {
      /* ---------------- 9. 连续相同元素压缩成数对 ---------------- */
      id: "aj-run-length-pairs",
      title: "把连续相同元素压缩成数对",
      difficulty: "中等",
      fn: "compress_runs_to_pairs",
      params: [["nums", "int[]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，把连续的相同元素合并成一段，每段用一个数对 `[元素值, 这一段出现的次数]` 表示。按原顺序返回所有数对。空数组返回空结果。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1 出现 2 次、2 出现 1 次、3 出现 3 次，依次压成三对。", "空数组没有段可压缩，返回空结果。", "只有一个元素，压成 [7,1]。"],
      gen: function (r, i) {
        if (i % 3 === 0) {
          /* 先随机出每段长度，再拼数组，保证段足够多 */
          const segs = r.int(0, 10);
          const v = [];
          for (let k = 0; k < segs; k++) {
            const val = r.int(-9, 9);
            const len = r.int(1, 4);
            for (let t = 0; t < len; t++) v.push(val);
          }
          return [v];
        }
        const n = r.int(0, 40);
        if (i % 3 === 1) return [r.arr(n, -2, 2)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[1, 1, 2, 3, 3, 3]],
        [[]],
        [[7]],
        [[5, 5, 5, 5]],
        [[-1, -1, 0, 2, 2]]
      ],
      cpp: `vector<vector<int>> compress_runs_to_pairs(vector<int>& nums) {
    // 从头扫，遇到和当前段相同的值就计数，不同就收一段、开新段
    vector<vector<int>> out;
    int i = 0;
    while (i < (int)nums.size()) {
        int j = i;
        while (j < (int)nums.size() && nums[j] == nums[i]) j++;
        vector<int> one;
        one.push_back(nums[i]);
        one.push_back(j - i);
        out.push_back(one);
        i = j;
    }
    return out;
}`,
      py: `def compress_runs_to_pairs(nums):
    # 双指针：i 是段首，j 一路走到这一段结束的位置
    out = []
    i = 0
    while i < len(nums):
        j = i
        while j < len(nums) and nums[j] == nums[i]:
            j += 1
        out.append([nums[i], j - i])
        i = j
    return out`,
      idea: ["用两个指针框出一段连续相同元素：`i` 指向段首，`j` 一直走到值发生变化的位置。", "把 `[值, j-i]` 收进答案后，让 `i` 跳到 `j` 继续处理下一段。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "双指针扫描"
    },
    {
      /* ---------------- 10. 每段连续相同元素的起点 ---------------- */
      id: "aj-run-start-indices",
      title: "每段连续相同元素的起点下标",
      difficulty: "简单",
      fn: "run_start_indices",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个整数数组 `nums`，把连续的相同元素看作一段。按原顺序返回**每一段的第一个元素的下标**。空数组返回空结果。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["三段分别是 [1,1]、[2,2,2]、[3]，起点下标是 0、2、5。", "空数组没有段，返回空数组。", "两个 4 组成一段，起点是 0。"],
      gen: function (r, i) {
        if (i % 2 === 0) {
          const segs = r.int(0, 20);
          const v = [];
          for (let k = 0; k < segs; k++) {
            const val = r.int(-50, 50);
            const len = r.int(1, 6);
            for (let t = 0; t < len; t++) v.push(val);
          }
          return [v];
        }
        const n = r.int(0, 60);
        return [r.arr(n, -3, 3)];
      },
      edges: [
        [[1, 1, 2, 2, 2, 3]],
        [[]],
        [[4, 4]],
        [[1, 2, 3]],
        [[9, 9, 9, 9, 1]]
      ],
      cpp: `vector<int> run_start_indices(vector<int>& nums) {
    // 每个位置只要和左边不同，它就是新一段的起点
    vector<int> out;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (i == 0 || nums[i] != nums[i - 1]) out.push_back(i);
    }
    return out;
}`,
      py: `def run_start_indices(nums):
    # 与左邻居不同（或位于开头）就说明这是新一段的起点
    out = []
    for i in range(len(nums)):
        if i == 0 or nums[i] != nums[i - 1]:
            out.append(i)
    return out`,
      idea: ["一段的起点有一个共同特征：它要么是下标 0，要么和左边元素不相等。", "扫一遍把所有这样的下标收集起来即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "一次遍历"
    },
    {
      /* ---------------- 11. 长度恰好为 k 的连续段个数 ---------------- */
      id: "aj-runs-of-exact-length",
      title: "长度恰好为 k 的连续段个数",
      difficulty: "简单",
      fn: "count_runs_of_exact_length",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个正整数 `k`。把数组里连续的相同元素分成若干段，统计**长度恰好为 `k`** 的段有多少个（只看长度，不看元素值）。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9", "1 <= k <= 200"],
      notes: ["三段长度依次是 2、3、1，长度恰好为 2 的只有一段，答案是 1。", "空数组没有任何段，答案是 0。", "[5,5,5] 是一段长度为 3 的段，恰好等于 k。"],
      gen: function (r, i) {
        const k = r.int(1, 8);
        if (i % 2 === 0) {
          const segs = r.int(0, 20);
          const v = [];
          for (let s = 0; s < segs; s++) {
            const val = r.int(-20, 20);
            const len = r.int(1, 10);
            for (let t = 0; t < len; t++) v.push(val);
          }
          return [v, k];
        }
        const n = r.int(0, 60);
        return [r.arr(n, -2, 2), k];
      },
      edges: [
        [[1, 1, 2, 2, 2, 3], 2],
        [[], 1],
        [[5, 5, 5], 3],
        [[1, 2, 3], 1],
        [[7, 7, 7, 7], 2]
      ],
      cpp: `int count_runs_of_exact_length(vector<int>& nums, int k) {
    // 同类元素成段，段长度等于 k 才计入答案
    int cnt = 0;
    int i = 0;
    while (i < (int)nums.size()) {
        int j = i;
        while (j < (int)nums.size() && nums[j] == nums[i]) j++;
        if (j - i == k) cnt++;
        i = j;
    }
    return cnt;
}`,
      py: `def count_runs_of_exact_length(nums, k):
    # 双指针找出每一段的长度，正好是 k 就计数
    cnt = 0
    i = 0
    while i < len(nums):
        j = i
        while j < len(nums) and nums[j] == nums[i]:
            j += 1
        if j - i == k:
            cnt += 1
        i = j
    return cnt`,
      idea: ["用双指针把数组切成一段段连续相同的元素。", "每切出一段就检查长度是否恰好等于 `k`，是就把答案加一。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "双指针分段"
    },
    {
      /* ---------------- 12. 增减趋势的切换次数 ---------------- */
      id: "aj-trend-switch-count",
      title: "增减趋势的切换次数",
      difficulty: "简单",
      fn: "count_trend_switches",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "把相邻元素的关系看作「这一步在上升」或「这一步在下降」。如果一个位置的左右两步**方向相反**（前一上升、后一下降，或者反过来），称此处发生了一次趋势切换。给定整数数组 `nums`，返回趋势切换的总次数。相邻相等的「平步」不算上升也不算下降，不产生切换。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["先升后降，在下标 1 处切换了一次，答案是 1。", "一路上升，方向没变过，没有切换。", "前一步是平步、后一步是上升，不算方向相反，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, -2, 2)];
        if (i % 4 === 2) {
          /* 来回锯齿，切换很多 */
          const v = [];
          let cur = r.int(0, 10);
          for (let k = 0; k < n; k++) { v.push(cur); cur += (k % 2 === 0 ? r.int(1, 5) : -r.int(1, 5)); }
          return [v];
        }
        return [r.arr(n, 5, 5)];
      },
      edges: [
        [[1, 3, 2]],
        [[1, 2, 3]],
        [[2, 2, 3]],
        [[3, 2, 1]],
        [[1, 3, 2, 4, 3]]
      ],
      cpp: `int count_trend_switches(vector<int>& nums) {
    // 只看中间的点：左步和右步必须一升一降（乘积为负）才算切换
    int cnt = 0;
    for (int i = 1; i + 1 < (int)nums.size(); i++) {
        long long a = (long long)nums[i] - nums[i - 1];
        long long b = (long long)nums[i + 1] - nums[i];
        if (a * b < 0) cnt++;
    }
    return cnt;
}`,
      py: `def count_trend_switches(nums):
    # 左步与右步异号（且都不为 0）时乘积小于 0，说明方向反了
    cnt = 0
    for i in range(1, len(nums) - 1):
        a = nums[i] - nums[i - 1]
        b = nums[i + 1] - nums[i]
        if a * b < 0:
            cnt += 1
    return cnt`,
      idea: ["对每个内部位置 `i`，算出左步 `nums[i]-nums[i-1]` 与右步 `nums[i+1]-nums[i]`。", "两步符号相反（乘积小于 0）就是一次趋势切换；平步乘积为 0，不计入。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      /* ---------------- 13. 消除相邻相等的最少修改次数 ---------------- */
      id: "aj-min-changes-no-adjacent-equal",
      title: "消除相邻相等所需的最少修改次数",
      difficulty: "中等",
      fn: "min_changes_no_adjacent_equal",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`，你可以把任意元素改成任意整数。要使数组里**任何两个相邻元素都不相等**，最少需要修改多少个位置？",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      points: ["想想极长的连续相同段：如果一段有 L 个相同元素，至少要改掉几个才能保证两两不相等？", "不同段之间互不影响，因为可以挑不会和隔壁段冲突的新值。"],
      notes: ["四个 1 连在一起，改第 2、4 个即可，最少 2 次。", "1、2、1 已经没有任何相邻相等，答案是 0。", "三个 5 连在一起，改中间那个即可，最少 1 次。"],
      gen: function (r, i) {
        if (i % 2 === 0) {
          const segs = r.int(0, 25);
          const v = [];
          for (let s = 0; s < segs; s++) {
            const val = r.int(-3, 3);
            const len = r.int(1, 9);
            for (let t = 0; t < len; t++) v.push(val);
          }
          return [v];
        }
        const n = r.int(0, 60);
        return [r.arr(n, -2, 2)];
      },
      edges: [
        [[1, 1, 1, 1]],
        [[1, 2, 1]],
        [[5, 5, 5]],
        [[]],
        [[2, 2, 3, 3]],
        [[9, 9, 9, 9, 9]]
      ],
      cpp: `int min_changes_no_adjacent_equal(vector<int>& nums) {
    // 每个连续相同段独立处理：长度为 L 的段至少要改 L/2 个
    int ans = 0;
    int i = 0;
    while (i < (int)nums.size()) {
        int j = i;
        while (j < (int)nums.size() && nums[j] == nums[i]) j++;
        ans += (j - i) / 2;
        i = j;
    }
    return ans;
}`,
      py: `def min_changes_no_adjacent_equal(nums):
    # 连续相同段长度为 L 时，最少改 L//2 个（隔一个改一个）
    ans = 0
    i = 0
    while i < len(nums):
        j = i
        while j < len(nums) and nums[j] == nums[i]:
            j += 1
        ans += (j - i) // 2
        i = j
    return ans`,
      idea: ["一段长度为 `L` 的连续相同元素内部会形成 `L-1` 对相邻相等，隔一个改一个就能全部拆开，代价是 `L // 2`。", "各段之间被不同的元素隔开，互不影响，所以答案就是所有段 `L // 2` 之和。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "分段计数"
    },
    {
      /* ---------------- 14. 把零全部换到前面的最少相邻交换 ---------------- */
      id: "aj-zero-to-front-swaps",
      title: "把零全部换到前面所需的最少相邻交换次数",
      difficulty: "中等",
      fn: "zero_to_front_swaps",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个整数数组 `nums`，一次操作可以交换**相邻**两个元素。要让所有 `0` 都移动到数组最前面（`0` 之间的相对顺序不限，非 `0` 元素之间的相对顺序也不限），最少需要多少次交换？",
      constraints: ["0 <= nums.length <= 200", "-1000 <= nums[i] <= 1000"],
      points: ["从左往右数第 j 个 0（j 从 0 开始）最终应该待在下标 j，它需要跨过的步数就是它现在的下标减去 j。"],
      notes: ["两个 0 在下标 0、2：第一个已经到位，第二个往前挪 1 步，共 1 次。", "数组里没有 0，不用做任何事。", "两个 0 已经在最前面，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) {
          const v = [];
          for (let k = 0; k < n; k++) v.push(r.next() < 0.5 ? 0 : r.int(1, 99));
          return [v];
        }
        if (i % 3 === 1) {
          /* 0 集中在末尾，交换量大 */
          const v = r.arr(n, 1, 9);
          const z = r.int(0, Math.min(n, 10));
          for (let k = n - z; k < n; k++) v[k] = 0;
          return [v];
        }
        return [r.arr(n, 0, 4)];
      },
      edges: [
        [[0, 1, 0, 2]],
        [[1, 2, 3]],
        [[0, 0]],
        [[5, 0, 0, 0, 1]],
        [[]]
      ],
      cpp: `long long zero_to_front_swaps(vector<int>& nums) {
    // 第 j 个 0 应该在下标 j，它要往前跨 p - j 步，累加即可
    long long ans = 0;
    int j = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (nums[i] == 0) {
            ans += (long long)i - j;
            j++;
        }
    }
    return ans;
}`,
      py: `def zero_to_front_swaps(nums):
    # 第 j 个零最终应排在下标 j，代价是它当前下标减去 j
    ans = 0
    j = 0
    for i, x in enumerate(nums):
        if x == 0:
            ans += i - j
            j += 1
    return ans`,
      idea: ["设一共有 `k` 个 0，最终它们占据下标 `0..k-1`，且从左到右的第 `j` 个 0 会落在下标 `j`。", "相邻交换一次正好让某个 0 移动一格，所以每个 0 的代价就是「当前下标 - j」，累加即为答案。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "贪心计数"
    },
    {
      /* ---------------- 15. 让指定值全部相邻的最少相邻交换 ---------------- */
      id: "aj-group-value-swaps",
      title: "让指定值全部相邻的最少相邻交换次数",
      difficulty: "困难",
      fn: "group_value_swaps",
      params: [["nums", "int[]"], ["x", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个整数数组 `nums` 和一个目标值 `x`。一次操作可以交换**相邻**两个元素。请让所有等于 `x` 的元素在数组中连成**一段**（不要求在这些位置上只放 `x`，只要求这些 `x` 彼此相邻），返回最少的交换次数。若 `x` 出现不到两次，答案为 `0`。",
      constraints: ["0 <= nums.length <= 200", "-1000 <= nums[i] <= 1000", "-1000 <= x <= 1000"],
      points: ["把所有 `x` 的位置记作 `p[0] < p[1] < …`。让第 `i` 个 x 落在 `s + i` 上，代价是 `|p[i] - (s + i)|`。", "令 `q[i] = p[i] - i`，代价就变成 `|q[i] - s|`，`s` 取 `q` 的中位数时最小。"],
      notes: ["三个 1 分别在下标 0、2、4，把它们挤到下标 1~3 需要 1 + 0 + 1 = 2 次相邻交换。", "只有一个目标值，它本来就是一段，答案是 0。", "7 在下标 0 和 2，只需 1 次相邻交换就能让它们相邻。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const v = r.arr(n, -5, 5);
        const x = r.int(-3, 3);
        if (i % 2 === 0) {
          /* 保证目标值出现若干次 */
          const times = r.int(1, Math.min(n, 8));
          for (let t = 0; t < times; t++) v[r.int(0, n - 1)] = x;
        }
        return [v, x];
      },
      edges: [
        [[1, 2, 1, 2, 1], 1],
        [[5], 5],
        [[7, 8, 7], 7],
        [[3, 3, 3], 3],
        [[1, 2, 3], 9]
      ],
      cpp: `long long group_value_swaps(vector<int>& nums, int x) {
    // 收集所有 x 的位置 p，令 q[i] = p[i] - i
    vector<long long> q;
    int idx = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (nums[i] == x) {
            q.push_back((long long)i - idx);
            idx++;
        }
    }
    int m = (int)q.size();
    if (m < 2) return 0;
    // s 取中位数时，绝对距离之和最小
    long long mid = q[m / 2];
    long long ans = 0;
    for (int i = 0; i < m; i++) {
        long long d = q[i] - mid;
        if (d < 0) d = -d;
        ans += d;
    }
    return ans;
}`,
      py: `def group_value_swaps(nums, x):
    # 先把所有 x 的位置压成 q[i] = i - i 的序号，目标块起点 s 只需对这些 q 取中位数
    q = []
    for i, val in enumerate(nums):
        if val == x:
            q.append(i - len(q))
    if len(q) < 2:
        return 0
    mid = q[len(q) // 2]
    return sum(abs(v - mid) for v in q)`,
      idea: ["设 `x` 出现 `m` 次、位置为 `p[0..m-1]`。最终它们占一段连续位置 `s, s+1, …, s+m-1`，最少相邻交换数就是 `sum |p[i] - (s + i)|`。", "换元 `q[i] = p[i] - i`，代价化成 `sum |q[i] - s|`；绝对值距离和在中位数处取最小。", "取 `q` 的中位数作为 `s`，扫一遍求和即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "中位数贪心"
    },
    {
      /* ---------------- 16. 相邻交换把数组变成目标数组 ---------------- */
      id: "aj-swaps-to-target",
      title: "相邻交换把数组变成目标数组",
      difficulty: "中等",
      fn: "swaps_to_target",
      params: [["nums", "int[]"], ["target", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定两个长度相同、且包含完全相同元素（含重复元素）的整数数组 `nums` 与 `target`。一次操作可以交换 `nums` 中任意一对**相邻**元素，求把 `nums` 变成 `target` 所需的最少交换次数。保证两个数组互为重排列。",
      constraints: ["1 <= nums.length <= 40", "target.length == nums.length", "-1000 <= nums[i], target[i] <= 1000"],
      points: ["从左往右依次让每个位置对上 `target` 的值：如果当前元素不对，就把它右边第一个相同的元素一路相邻交换过来。"],
      notes: ["把 3 一路换到最前面 2 次、再把 2 换到中间 1 次，共 3 次。", "把下标 2 的 1 换到下标 1，只需 1 次。", "两个数组本来就一样，不用交换。"],
      gen: function (r, i) {
        const n = r.int(1, 40);
        const nums = i % 2 === 0 ? r.arr(n, -5, 5) : r.arr(n, -1000, 1000);
        const target = r.shuffle(nums);
        return [nums, target];
      },
      edges: [
        [[1, 2, 3], [3, 2, 1]],
        [[1, 1, 2], [1, 2, 1]],
        [[5], [5]],
        [[2, 1, 2, 1], [1, 1, 2, 2]],
        [[4, 3, 2, 1], [1, 2, 3, 4]]
      ],
      cpp: `int swaps_to_target(vector<int>& nums, vector<int>& target) {
    // 从左往右对齐；每个位置把右边第一个匹配元素一路换过来，交换次数就是距离
    vector<int> a = nums;
    int ans = 0;
    int n = (int)a.size();
    for (int i = 0; i < n; i++) {
        if (a[i] == target[i]) continue;
        int j = i + 1;
        while (j < n && a[j] != target[i]) j++;
        for (int k = j; k > i; k--) { swap(a[k], a[k - 1]); ans++; }
    }
    return ans;
}`,
      py: `def swaps_to_target(nums, target):
    # 从左往右逐个对位，把该出现的元素从右边一路相邻交换过来
    a = list(nums)
    ans = 0
    for i in range(len(a)):
        if a[i] == target[i]:
            continue
        j = i + 1
        while a[j] != target[i]:
            j += 1
        while j > i:
            a[j], a[j - 1] = a[j - 1], a[j]
            ans += 1
            j -= 1
    return ans`,
      idea: ["从左到右固定每一位：第 `i` 位必须是 `target[i]`。", "若当前不是，就在右边找到最近的 `target[i]`，用相邻交换一路挪过来，移动的距离就是这次的花费。", "每次固定完一位后就不再动它，所以总交换数最少。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "贪心对位"
    },
    {
      /* ---------------- 17. 至多一次相邻交换能否有序 ---------------- */
      id: "aj-one-adjacent-swap-sorted",
      title: "至多一次相邻交换能否使数组非降序",
      difficulty: "中等",
      fn: "can_sort_with_one_adjacent_swap",
      params: [["nums", "int[]"]],
      ret: "bool",
      cases: 32,
      intro: "给定一个整数数组 `nums`，你**最多**可以交换一对相邻元素（也可以一次都不交换）。判断能否让数组变成**非降序**（`nums[0] <= nums[1] <= … <= nums[n-1]`）。空数组和单元素数组视为已经有序。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["交换 3 与 2 得到 [1,2,3,4]，可以。", "无论换哪一对都得不到非降序，答案是 false。", "空数组算是已经有序，答案是 true。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) {
          /* 先造有序数组，再随机交换一对相邻元素，答案多半是 true */
          const v = [];
          let cur = r.int(-100, 0);
          for (let k = 0; k < n; k++) { v.push(cur); cur += r.int(0, 5); }
          if (n >= 2) {
            const p = r.int(0, n - 2);
            const t = v[p]; v[p] = v[p + 1]; v[p + 1] = t;
          }
          return [v];
        }
        return [r.arr(n, -3, 3)];
      },
      edges: [
        [[1, 3, 2, 4]],
        [[3, 2, 1]],
        [[]],
        [[1, 2, 3]],
        [[2, 1, 3, 4, 5]]
      ],
      cpp: `bool can_sort_with_one_adjacent_swap(vector<int>& nums) {
    // 写一个判非降序的小函数
    int n = (int)nums.size();
    vector<int> a = nums;
    // 先看本来就有序的情况（此时一次都不交换即可）
    bool sorted = true;
    for (int i = 0; i + 1 < n; i++) if (a[i] > a[i + 1]) sorted = false;
    if (sorted) return true;
    // 枚举交换哪一对相邻元素
    for (int i = 0; i + 1 < n; i++) {
        swap(a[i], a[i + 1]);
        bool ok = true;
        for (int k = 0; k + 1 < n; k++) if (a[k] > a[k + 1]) { ok = false; break; }
        swap(a[i], a[i + 1]);
        if (ok) return true;
    }
    return false;
}`,
      py: `def can_sort_with_one_adjacent_swap(nums):
    # 先判断本来就非降序的情况
    n = len(nums)
    a = list(nums)
    if all(a[i] <= a[i + 1] for i in range(n - 1)):
        return True
    # 枚举每一对相邻交换，换完检查是否有序
    for i in range(n - 1):
        a[i], a[i + 1] = a[i + 1], a[i]
        ok = all(a[k] <= a[k + 1] for k in range(n - 1))
        a[i], a[i + 1] = a[i + 1], a[i]
        if ok:
            return True
    return False`,
      idea: ["先检查数组本来就非降序的情况，这时不需要任何交换。", "否则暴力枚举每一对相邻元素，交换后检查整个数组是否非降序，再换回来。", "规模只有 200，`O(n^2)` 完全够用。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "枚举 + 检查"
    },
    {
      /* ---------------- 18. 相邻元素乘积的最大值 ---------------- */
      id: "aj-max-adjacent-product",
      title: "相邻元素乘积的最大值",
      difficulty: "简单",
      fn: "max_adjacent_product",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个长度至少为 `2` 的整数数组 `nums`，在所有相邻元素对中，返回乘积 `nums[i] * nums[i+1]` 的**最大值**。元素可以是负数，所以最大乘积也可能来自两个负数。",
      constraints: ["2 <= nums.length <= 200", "-10^6 <= nums[i] <= 10^6"],
      notes: ["两对乘积是 2*3=6 和 3*4=12，最大是 12。", "-5 * 3 = -15。", "两个负数相乘得 12，比 2*(-3) 大。"],
      gen: function (r, i) {
        const n = r.int(2, 60);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, -1000000, 1000000)];
        if (i % 4 === 2) return [r.arr(n, -1000000, -1)];
        return [r.arr(n, 1, 1000000)];
      },
      edges: [
        [[2, 3, 4]],
        [[-5, 3]],
        [[-3, -4, 2]],
        [[1000000, 1000000]],
        [[0, -5, 0]]
      ],
      cpp: `long long max_adjacent_product(vector<int>& nums) {
    // 注意乘积要用 long long，两个 10^6 相乘是 10^12
    long long best = (long long)nums[0] * nums[1];
    for (int i = 1; i + 1 < (int)nums.size(); i++) {
        long long p = (long long)nums[i] * nums[i + 1];
        if (p > best) best = p;
    }
    return best;
}`,
      py: `def max_adjacent_product(nums):
    # 逐个相邻对求积，取最大值；Python 整数不会溢出
    best = nums[0] * nums[1]
    for i in range(1, len(nums) - 1):
        p = nums[i] * nums[i + 1]
        if p > best:
            best = p
    return best`,
      idea: ["遍历所有相邻对，算出乘积并维护最大值。", "乘积量级可达 `10^12`，C++ 必须用 `long long` 接。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "擂台法"
    },
    {
      /* ---------------- 19. 相邻元素的最大公约数之和 ---------------- */
      id: "aj-adjacent-gcd-sum",
      title: "相邻元素的最大公约数之和",
      difficulty: "中等",
      fn: "adjacent_gcd_sum",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "给定一个整数数组 `nums`（元素都是正整数），对每一对相邻元素求最大公约数，再把这些公约数全部加起来返回。长度小于 2 的数组返回 `0`。",
      constraints: ["0 <= nums.length <= 200", "1 <= nums[i] <= 10^9"],
      notes: ["gcd(12,18)=6、gcd(18,8)=2，合计 8。", "只有一个元素，没有相邻对，答案是 0。", "两个相同的数，最大公约数就是它本身。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, 1, 100)];
        if (i % 3 === 1) {
          /* 用同一个底数派生出有公因子的邻居 */
          const base = r.int(1, 1000);
          const v = [];
          for (let k = 0; k < n; k++) v.push(base * r.int(1, 1000));
          return [v];
        }
        return [r.arr(n, 1, 1000000000)];
      },
      edges: [
        [[12, 18, 8]],
        [[7]],
        [[1000000000, 1000000000]],
        [[6, 10, 15, 21]],
        [[]]
      ],
      cpp: `long long gcd_of(long long a, long long b) {
    // 辗转相除法
    while (b) {
        long long t = a % b;
        a = b;
        b = t;
    }
    return a;
}

long long adjacent_gcd_sum(vector<int>& nums) {
    // 对每一对相邻元素求 gcd 后累加
    long long sum = 0;
    for (int i = 0; i + 1 < (int)nums.size(); i++) {
        sum += gcd_of(nums[i], nums[i + 1]);
    }
    return sum;
}`,
      py: `def gcd_of(a, b):
    # 辗转相除法
    while b:
        a, b = b, a % b
    return a


def adjacent_gcd_sum(nums):
    # 依次累加相邻元素的最大公约数
    total = 0
    for i in range(len(nums) - 1):
        total += gcd_of(nums[i], nums[i + 1])
    return total`,
      idea: ["写一个辗转相除的 `gcd`：`gcd(a, b) = gcd(b, a % b)`，直到 `b == 0`。", "扫一遍数组，对每个相邻对求 `gcd` 并累加。"],
      time: "O(n log M)",
      space: "O(1)",
      methodName: "辗转相除"
    },
    {
      /* ---------------- 20. 所有局部极大值之和 ---------------- */
      id: "aj-local-max-total",
      title: "所有局部极大值之和",
      difficulty: "简单",
      fn: "local_max_sum",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "一个位置 `i` 被称为**局部极大值**，当且仅当它既大于左邻居又大于右邻居。只考虑 `1 <= i <= n-2` 的内部位置（数组两端的元素不算）。给定整数数组 `nums`，返回所有局部极大值的元素之和；没有则返回 `0`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["局部极大值是下标 1 的 5 和下标 3 的 4，合计 9。", "严格递增的数组没有内部峰，答案是 0。", "只有一个元素，没有内部位置，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, -1000000000, 1000000000)];
        if (i % 4 === 2) {
          /* 锯齿数组，峰多 */
          const v = [];
          for (let k = 0; k < n; k++) v.push(k % 2 === 0 ? r.int(10, 100) : r.int(-100, -10));
          return [v];
        }
        /* 严格递增：没有峰 */
        const v = [];
        let cur = r.int(-50, 0);
        for (let k = 0; k < n; k++) { v.push(cur); cur += r.int(1, 5); }
        return [v];
      },
      edges: [
        [[2, 5, 1, 4, 3]],
        [[1, 2, 3]],
        [[7]],
        [[5, 1, 5, 1, 5]],
        [[3, 3, 3]]
      ],
      cpp: `long long local_max_sum(vector<int>& nums) {
    // 只看内部位置：比左右邻居都大才算局部极大值
    long long sum = 0;
    for (int i = 1; i + 1 < (int)nums.size(); i++) {
        if (nums[i] > nums[i - 1] && nums[i] > nums[i + 1]) sum += nums[i];
    }
    return sum;
}`,
      py: `def local_max_sum(nums):
    # 内部位置严格大于左右两个邻居时，把它的值加进答案
    total = 0
    for i in range(1, len(nums) - 1):
        if nums[i] > nums[i - 1] and nums[i] > nums[i + 1]:
            total += nums[i]
    return total`,
      idea: ["循环只走内部下标 `1..n-2`，跳过两个端点。", "对每个内部位置检查是否严格大于左右邻居，是就把值累加。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      /* ---------------- 21. 峰顶个数与谷底个数的差 ---------------- */
      id: "aj-peak-minus-valley",
      title: "峰顶个数与谷底个数的差",
      difficulty: "简单",
      fn: "peak_minus_valley",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "在数组的内部位置（两端不算）里，**峰顶**指严格大于左右邻居的元素，**谷底**指严格小于左右邻居的元素。给定整数数组 `nums`，返回「峰顶个数 - 谷底个数」。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["下标 1 是峰顶，没有谷底，答案是 1 - 0 = 1。", "下标 1 是谷底，没有峰顶，答案是 0 - 1 = -1。", "严格递增的数组既没有峰也没有谷，答案是 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) {
          /* 交替高低，峰谷都很多 */
          const v = [];
          const hi = r.int(50, 100), lo = r.int(-100, -50);
          for (let k = 0; k < n; k++) v.push(k % 2 === 0 ? hi : lo);
          return [v];
        }
        return [r.arr(n, -2, 2)];
      },
      edges: [
        [[1, 3, 1]],
        [[3, 1, 3]],
        [[1, 2, 3]],
        [[2, 5, 2, 5, 2]],
        [[]]
      ],
      cpp: `int peak_minus_valley(vector<int>& nums) {
    // 峰顶 +1、谷底 -1，内部位置逐个判断
    int diff = 0;
    for (int i = 1; i + 1 < (int)nums.size(); i++) {
        if (nums[i] > nums[i - 1] && nums[i] > nums[i + 1]) diff++;
        else if (nums[i] < nums[i - 1] && nums[i] < nums[i + 1]) diff--;
    }
    return diff;
}`,
      py: `def peak_minus_valley(nums):
    # 峰顶把答案加一，谷底把答案减一
    diff = 0
    for i in range(1, len(nums) - 1):
        if nums[i] > nums[i - 1] and nums[i] > nums[i + 1]:
            diff += 1
        elif nums[i] < nums[i - 1] and nums[i] < nums[i + 1]:
            diff -= 1
    return diff`,
      idea: ["遍历每个内部位置，判断它是峰顶、谷底还是普通元素。", "峰顶让答案 `+1`，谷底让答案 `-1`，最后返回差值。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      /* ---------------- 22. 总爬升与总下降 ---------------- */
      id: "aj-total-ascent-descent",
      title: "总爬升与总下降",
      difficulty: "简单",
      fn: "total_ascent_descent",
      params: [["nums", "int[]"]],
      ret: "long long[]",
      cases: 32,
      intro: "把数组看成一条高度曲线。相邻两点之间，如果上升，就把高度差加进「总爬升」；如果下降，就把高度差（取正值）加进「总下降」；相等则两种都不加。给定整数数组 `nums`，返回长度为 `2` 的数组 `[总爬升, 总下降]`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1→3 升 2，3→2 降 1，所以是 [2,1]。", "只有一个元素，没有相邻对，返回 [0,0]。", "一路上升，总爬升 2、总下降 0。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, -1000000000, 1000000000)];
        if (i % 4 === 2) {
          /* 严格的先升后降山形 */
          const v = [];
          let cur = r.int(-100, 0);
          const peak = r.int(2, Math.max(2, n - 1));
          for (let k = 0; k < n; k++) { v.push(cur); cur += k < peak ? r.int(1, 6) : -r.int(1, 6); }
          return [v];
        }
        return [r.arr(n, 3, 3)];
      },
      edges: [
        [[1, 3, 2]],
        [[5]],
        [[1, 2, 3]],
        [[4, 4, 4]],
        [[-1000000000, 1000000000]]
      ],
      cpp: `vector<long long> total_ascent_descent(vector<int>& nums) {
    // 爬升和下降分别累加，用 long long 防止和溢出
    long long up = 0, down = 0;
    for (int i = 1; i < (int)nums.size(); i++) {
        long long d = (long long)nums[i] - nums[i - 1];
        if (d > 0) up += d;
        else if (d < 0) down += -d;
    }
    vector<long long> out;
    out.push_back(up);
    out.push_back(down);
    return out;
}`,
      py: `def total_ascent_descent(nums):
    # 上升的差值加进 up，下降的差值取正后加进 down
    up = 0
    down = 0
    for i in range(1, len(nums)):
        d = nums[i] - nums[i - 1]
        if d > 0:
            up += d
        elif d < 0:
            down += -d
    return [up, down]`,
      idea: ["扫一遍相邻对，算出高度差 `d`。", "`d > 0` 累加到总爬升，`d < 0` 取绝对值累加到总下降，`d == 0` 忽略。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      /* ---------------- 23. 波浪形数组判定 ---------------- */
      id: "aj-wiggle-array-check",
      title: "波浪形数组判定",
      difficulty: "简单",
      fn: "is_wiggle_array",
      params: [["nums", "int[]"]],
      ret: "bool",
      cases: 32,
      intro: "如果相邻元素的大小关系严格交替（`< > < > …` 或 `> < > < …`），就称数组是**波浪形**的。注意相邻元素相等会破坏波浪形。给定整数数组 `nums`，判断它是不是波浪形的；长度不超过 1 的数组视为波浪形。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["1<3、3>2、2<4，关系严格交替，是波浪形。", "1<2<3 没有交替，不是波浪形。", "两个元素相等，不满足严格大小关系，不是波浪形。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 4 === 0) {
          /* 造一个真正的波浪数组 */
          const v = [];
          const hi = r.int(50, 100), lo = r.int(-100, -50);
          for (let k = 0; k < n; k++) v.push(k % 2 === 0 ? hi + r.int(0, 5) : lo - r.int(0, 5));
          return [v];
        }
        if (i % 4 === 1) return [r.arr(n, -2, 2)];
        if (i % 4 === 2) return [r.arr(n, -1000, 1000)];
        /* 交替但带相等，多半不是波浪形 */
        const v = [];
        for (let k = 0; k < n; k++) v.push(r.pick([0, 0, 1, -1]));
        return [v];
      },
      edges: [
        [[1, 3, 2, 4]],
        [[1, 2, 3]],
        [[5, 5]],
        [[]],
        [[9, 1, 8, 2, 7]]
      ],
      cpp: `bool is_wiggle_array(vector<int>& nums) {
    // 长度 0 或 1 天然是波浪形；相邻相等直接判否
    int n = (int)nums.size();
    if (n <= 1) return true;
    if (nums[0] == nums[1]) return false;
    bool up = nums[0] < nums[1];
    for (int i = 1; i + 1 < n; i++) {
        if (up) {
            if (!(nums[i] > nums[i + 1])) return false;
        } else {
            if (!(nums[i] < nums[i + 1])) return false;
        }
        up = !up;
    }
    return true;
}`,
      py: `def is_wiggle_array(nums):
    # 长度不超过 1 时视为波浪形
    if len(nums) <= 1:
        return True
    # 第一对决定起始方向，相邻相等就直接失败
    if nums[0] == nums[1]:
        return False
    up = nums[0] < nums[1]
    for i in range(1, len(nums) - 1):
        if up:
            if not (nums[i] > nums[i + 1]):
                return False
        else:
            if not (nums[i] < nums[i + 1]):
                return False
        up = not up
    return True`,
      idea: ["第一对相邻元素决定起始方向（先升还是先降），相等则直接返回 `false`。", "之后每一步都要求和上一步方向相反：该降时必须严格降、该升时必须严格升。", "任何一步不满足（包括相等）就返回 `false`，全部通过则是波浪形。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      /* ---------------- 24. 第一对相邻相等元素的下标 ---------------- */
      id: "aj-first-adjacent-equal-index",
      title: "第一对相邻相等元素的下标",
      difficulty: "简单",
      fn: "first_adjacent_equal_index",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个整数数组 `nums`，从左往右找第一处 `nums[i] == nums[i+1]`，返回下标 `i`。如果数组里不存在相邻相等的元素，返回 `-1`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["下标 1 和 2 都是 2，第一对相邻相等出现在下标 1。", "相邻元素全都不相等，返回 -1。", "空数组没有相邻对，返回 -1。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 3 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 3 === 1) {
          /* 相邻元素刻意互不相同 */
          const v = [];
          let cur = r.int(-100, 0);
          for (let k = 0; k < n; k++) { v.push(cur); cur += r.int(1, 7); }
          return [v];
        }
        return [r.arr(n, -2, 2)];
      },
      edges: [
        [[1, 2, 2, 3]],
        [[1, 2, 3]],
        [[]],
        [[4, 4, 1, 1]],
        [[9, 8, 7, 7]]
      ],
      cpp: `int first_adjacent_equal_index(vector<int>& nums) {
    // 顺序找第一处相邻相等，找不到返回 -1
    for (int i = 0; i + 1 < (int)nums.size(); i++) {
        if (nums[i] == nums[i + 1]) return i;
    }
    return -1;
}`,
      py: `def first_adjacent_equal_index(nums):
    # 从左往右第一个相邻相等的位置就是答案
    for i in range(len(nums) - 1):
        if nums[i] == nums[i + 1]:
            return i
    return -1`,
      idea: ["从左往右扫，检查每一对相邻元素是否相等。", "第一次遇到相等就立刻返回它的下标；扫完都不相等就返回 `-1`。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    },
    {
      /* ---------------- 25. 最长等差连续段 ---------------- */
      id: "aj-longest-ap-run",
      title: "最长等差连续段",
      difficulty: "中等",
      fn: "longest_ap_run",
      params: [["nums", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "如果数组里一段**连续**的元素满足「相邻两数之差都相等」，就称它是一段等差数列。给定整数数组 `nums`，返回最长这样的连续段的长度。只含一个元素的段视为长度为 `1` 的等差段；空数组返回 `0`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["前三个 1、2、3 公差 1，后三个 3、5、7 公差 2，两段长度都是 3，答案是 3。", "1、2 公差 1，2、4 公差 2，4、8 公差 4，最长的段长度为 2。", "只有一个元素，长度为 1。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        if (i % 4 === 0) return [r.arr(n, -1000, 1000)];
        if (i % 4 === 1) return [r.arr(n, -2, 2)];
        if (i % 4 === 2) {
          /* 整段就是等差数列 */
          const d = r.int(-6, 6);
          const v = [];
          let cur = r.int(-100, 100);
          for (let k = 0; k < n; k++) { v.push(cur); cur += d; }
          return [v];
        }
        /* 拼接若干短等差段 */
        const v = [];
        while (v.length < n) {
          const d = r.int(-5, 5);
          let cur = r.int(-50, 50);
          const len = r.int(1, 6);
          for (let k = 0; k < len && v.length < n; k++) { v.push(cur); cur += d; }
        }
        return [v];
      },
      edges: [
        [[1, 2, 3, 5, 7]],
        [[1, 2, 4, 8]],
        [[5]],
        [[]],
        [[4, 4, 4, 4]]
      ],
      cpp: `int longest_ap_run(vector<int>& nums) {
    // 至少两个元素时才有公差；一段内差值不变就继续延长
    int n = (int)nums.size();
    if (n == 0) return 0;
    int best = 1;
    if (n >= 2) {
        long long diff = (long long)nums[1] - nums[0];
        int len = 2;
        best = 2;
        for (int i = 2; i < n; i++) {
            long long d = (long long)nums[i] - nums[i - 1];
            if (d == diff) {
                len++;
            } else {
                diff = d;
                len = 2;
            }
            if (len > best) best = len;
        }
    }
    return best;
}`,
      py: `def longest_ap_run(nums):
    # 维护当前公差 diff 与当前段长度 len
    n = len(nums)
    if n == 0:
        return 0
    best = 1
    if n >= 2:
        diff = nums[1] - nums[0]
        cur = 2
        best = 2
        for i in range(2, n):
            d = nums[i] - nums[i - 1]
            if d == diff:
                cur += 1
            else:
                diff = d
                cur = 2
            if cur > best:
                best = cur
    return best`,
      idea: ["从左往右扫，维护「当前这段的公差」和「当前段长度」。", "新的一步差值仍等于当前公差，段长度加一；否则以新公差重新开一段，长度回到 2。", "全程记录出现过的最大段长度，单元素段按长度 1 处理。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "一次遍历"
    }
  ]
};
