/* 喵站 · 题库 spec · 队列模拟（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。本题型围绕「先进先出」这一条主线：
 * 数组模拟队列的入队出队、排队等待时间、任务调度、循环队列、最近请求次数、
 * 队列反转 / 轮转、按到达顺序处理、单调队列、约瑟夫环等经典模拟任务。
 */
module.exports = {
  topic: "队列",
  problems: [
    {
      id: "qs-fifo-pop-order",
      title: "先进先出出队序列",
      difficulty: "简单",
      fn: "queue_pop_order",
      params: [["ops", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "有一支空队列和若干条操作。`ops[i] > 0` 表示把整数 `ops[i]` 入队；`ops[i] == 0` 表示执行一次出队（队列为空时这次操作什么也不做）。按顺序执行全部操作，返回**成功出队**的元素序列（按出队先后）。",
      constraints: ["1 <= ops.length <= 100", "0 <= ops[i] <= 1000"],
      notes: ["入队 1、2、3 后连续出队两次，得到 [2, 3]。", "第一次出队时队列为空，被忽略；5 入队后再出队，得到 [5]。", "7 入队后立刻出队，答案是 [7]。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const ops = [];
        let size = 0;
        for (let k = 0; k < n; k++) {
          if (size > 0 && r.int(0, 2) === 0) { ops.push(0); size--; }
          else { ops.push(r.int(1, 1000)); size++; }
        }
        if (i % 5 === 0) { ops.length = 0; for (let k = 0; k < n; k++) ops.push(0); }
        return [ops];
      },
      edges: [
        [[1, 2, 3, 0, 0]],
        [[0, 5, 0]],
        [[7, 0]],
        [[0, 0, 0]],
        [[1, 0, 2, 0, 3, 0]]
      ],
      cpp: `vector<int> queue_pop_order(vector<int>& ops) {
    // 数组加队头指针模拟队列：入队是尾插，出队是队头指针后移
    vector<int> q;
    int head = 0;
    vector<int> out;
    for (int x : ops) {
        if (x > 0) {
            q.push_back(x);
        } else if (head < (int)q.size()) {
            out.push_back(q[head]);
            head++;
        }
    }
    return out;
}`,
      py: `def queue_pop_order(ops):
    # 列表加队头指针模拟队列：入队 append，出队就是取值后指针后移
    q = []
    head = 0
    out = []
    for x in ops:
        if x > 0:
            q.append(x)
        elif head < len(q):
            out.append(q[head])
            head += 1
    return out`,
      idea: ["用一个数组当队列，另设一个队头指针 `head`。", "入队就是把元素追加到数组末尾；出队就是读取 `q[head]` 后把 `head` 加一；队列空（`head` 到末尾）时出队直接跳过。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "数组模拟队列"
    },
    {
      id: "qs-fifo-leftover",
      title: "出队若干次后剩下的队列",
      difficulty: "简单",
      fn: "queue_leftover",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定一个按到达顺序存放的队列 `nums`（`nums[0]` 是队头）和出队次数 `k`。按先进先出规则连续出队 `k` 次；如果队列中途已经为空，后续出队不产生效果但次数照算。返回剩下的元素（队头到队尾，若已空则返回空数组）。",
      constraints: ["0 <= nums.length <= 100", "0 <= k <= 100", "-1000 <= nums[i] <= 1000"],
      notes: ["出队一次后，剩下的 2、3 依次排在队头到队尾。", "队列只有 1 个元素，出队 2 次后队列为空。", "出队 0 次，队列保持原样。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        const nums = r.arr(n, -1000, 1000);
        const k = r.int(0, n + 5);
        return [nums, k];
      },
      edges: [
        [[1, 2, 3], 1],
        [[5], 2],
        [[1, 2, 3], 0],
        [[], 4],
        [[7, 8], 2]
      ],
      cpp: `vector<int> queue_leftover(vector<int>& nums, int k) {
    // 出队 k 次等于把队头指针后移 k 位；越界之后队列就是空的
    vector<int> out;
    int n = (int)nums.size();
    for (int i = k; i < n; i++) out.push_back(nums[i]);
    return out;
}`,
      py: `def queue_leftover(nums, k):
    # 出队 k 次等价于丢掉前 k 个元素；k 超过长度时结果为空
    out = []
    n = len(nums)
    for i in range(k, n):
        out.append(nums[i])
    return out`,
      idea: ["先进先出意味着出队一定从最前面开始，出队 `k` 次就是丢掉 `nums[0..k-1]`。", "如果 `k` 不小于数组长度，队列已经空了，直接返回空数组即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "队头指针"
    },
    {
      id: "qs-fifo-peak-size",
      title: "队列长度的历史峰值",
      difficulty: "简单",
      fn: "queue_peak_size",
      params: [["ops", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "有一支空队列和若干条操作。`ops[i] > 0` 表示把一个元素入队；`ops[i] == 0` 表示出队（队列为空时忽略）。按顺序执行全部操作，返回整个过程中队列内元素个数的**最大值**。",
      constraints: ["1 <= ops.length <= 100", "0 <= ops[i] <= 1000"],
      notes: ["先连续入队三次，队列长度达到 3，这是整个过程的最大值。", "两次出队都被忽略，队列始终为空，最大长度是 0。", "队列长度在 0 和 1 之间反复，峰值是 1。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const ops = [];
        let size = 0;
        for (let k = 0; k < n; k++) {
          if (size > 0 && r.int(0, 1) === 0) { ops.push(0); size--; }
          else { ops.push(r.int(1, 1000)); size++; }
        }
        return [ops];
      },
      edges: [
        [[1, 1, 1, 0]],
        [[0, 0]],
        [[1, 0, 1, 0]],
        [[1, 0, 0, 1, 1]],
        [[0]]
      ],
      cpp: `int queue_peak_size(vector<int>& ops) {
    // 维护当前长度，入队加一、非空时出队减一，随时更新历史最大值
    int size = 0;
    int best = 0;
    for (int x : ops) {
        if (x > 0) {
            size++;
            if (size > best) best = size;
        } else if (size > 0) {
            size--;
        }
    }
    return best;
}`,
      py: `def queue_peak_size(ops):
    # 维护当前长度，入队加一、非空时出队减一，随时更新历史最大值
    size = 0
    best = 0
    for x in ops:
        if x > 0:
            size += 1
            if size > best:
                best = size
        elif size > 0:
            size -= 1
    return best`,
      idea: ["不需要真的存元素，只需要维护队列当前的长度。", "每入队一次长度加一并尝试刷新最大值；每出队一次（队列非空时）长度减一。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "长度计数"
    },
    {
      id: "qs-fifo-front-log",
      title: "每次出队后的队头元素",
      difficulty: "简单",
      fn: "queue_front_log",
      params: [["ops", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "有一支空队列和若干条操作。`ops[i] > 0` 表示入队；`ops[i] == 0` 表示出队（队列为空时忽略）。每完成一次**成功的出队**，就记录下当时的队头元素；如果出队后队列已经空了，就记录 `-1`。返回所有这些记录按时间先后组成的数组。",
      constraints: ["1 <= ops.length <= 100", "0 <= ops[i] <= 1000"],
      notes: ["出队 1 之后队头是 2。", "出队后队列为空，记录 -1。", "第一次出队（1）后队头 2，第二次出队（2）后队头 3。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const ops = [];
        let size = 0;
        for (let k = 0; k < n; k++) {
          if (size > 0 && r.int(0, 2) === 0) { ops.push(0); size--; }
          else { ops.push(r.int(1, 1000)); size++; }
        }
        return [ops];
      },
      edges: [
        [[1, 2, 0]],
        [[1, 0]],
        [[1, 2, 3, 0, 0]],
        [[0, 0]],
        [[2, 0, 3, 0]]
      ],
      cpp: `vector<int> queue_front_log(vector<int>& ops) {
    // 出队后队头指针后移，若还剩下元素就记录新队头，否则记录 -1
    vector<int> q;
    int head = 0;
    vector<int> log;
    for (int x : ops) {
        if (x > 0) {
            q.push_back(x);
        } else if (head < (int)q.size()) {
            head++;
            if (head < (int)q.size()) log.push_back(q[head]);
            else log.push_back(-1);
        }
    }
    return log;
}`,
      py: `def queue_front_log(ops):
    # 出队后队头指针后移，还剩下元素就记录新队头，否则记录 -1
    q = []
    head = 0
    log = []
    for x in ops:
        if x > 0:
            q.append(x)
        elif head < len(q):
            head += 1
            if head < len(q):
                log.append(q[head])
            else:
                log.append(-1)
    return log`,
      idea: ["仍然用数组加队头指针模拟队列。", "出队操作只有在队列非空时才真正生效，生效后立刻看队头：还有元素就记录它的值，空了就记录 `-1`。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "数组模拟队列"
    },
    {
      id: "qs-queue-reverse",
      title: "借助数组反转队列",
      difficulty: "简单",
      fn: "queue_reverse",
      params: [["q", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "给定队列中的元素（按队头到队尾排列）`q`。请借助数组模拟这个队列，并把整个队列反转：原来的队尾成为新队头。返回反转后的队列内容（队头到队尾）。",
      constraints: ["0 <= q.length <= 100", "-1000 <= q[i] <= 1000"],
      notes: ["队头 1 变队尾，队尾 3 变队头。", "空队列反转后还是空。", "只有一个元素，反转后不变。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        return [r.arr(n, -1000, 1000)];
      },
      edges: [
        [[1, 2, 3]],
        [[]],
        [[7]],
        [[4, 5, 6, 7]],
        [[-1, -2]]
      ],
      cpp: `vector<int> queue_reverse(vector<int>& q) {
    // 从队尾往队头依次取出元素重新入队，就得到反转后的队列
    vector<int> out;
    for (int i = (int)q.size() - 1; i >= 0; i--) out.push_back(q[i]);
    return out;
}`,
      py: `def queue_reverse(q):
    # 从队尾往队头依次取出元素，就得到反转后的队列
    out = []
    for i in range(len(q) - 1, -1, -1):
        out.append(q[i])
    return out`,
      idea: ["队列反转就是让元素顺序整体倒过来。", "从原数组最后一位往前扫，依次把元素放进新队列的尾部，得到的就是反转结果。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "逆序取出"
    },
    {
      id: "qs-queue-reverse-front-k",
      title: "队列前 k 个元素反转",
      difficulty: "简单",
      fn: "reverse_front_k",
      params: [["q", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定队列内容 `q`（队头到队尾）和整数 `k`（保证 `1 <= k <= q.length`）。把队列**最前面的 `k` 个元素**整体反转，后面的元素保持原顺序。返回操作后的队列内容（队头到队尾）。可以想象成：把这 `k` 个元素依次出队压入一个栈，再从栈里弹出重新入队。",
      constraints: ["1 <= q.length <= 100", "1 <= k <= q.length", "-1000 <= q[i] <= 1000"],
      notes: ["前 3 个元素 [1,2,3] 反转成 [3,2,1]，后面不动。", "k 等于长度，相当于整个队列反转。", "k = 1 时只反转第一个元素，等于没变。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const k = r.int(1, n);
        return [r.arr(n, -1000, 1000), k];
      },
      edges: [
        [[1, 2, 3, 4, 5], 3],
        [[1, 2], 2],
        [[1, 2, 3], 1],
        [[9, 8, 7, 6], 4],
        [[5], 1]
      ],
      cpp: `vector<int> reverse_front_k(vector<int>& q, int k) {
    // 前 k 个元素倒着放进结果，后面元素原样接上
    vector<int> out;
    for (int i = k - 1; i >= 0; i--) out.push_back(q[i]);
    for (int i = k; i < (int)q.size(); i++) out.push_back(q[i]);
    return out;
}`,
      py: `def reverse_front_k(q, k):
    # 前 k 个元素倒着放进结果，后面元素原样接上
    out = []
    for i in range(k - 1, -1, -1):
        out.append(q[i])
    for i in range(k, len(q)):
        out.append(q[i])
    return out`,
      idea: ["题目等价于「前 k 个元素先入栈再全部弹出」，弹出顺序正好是反的。", "把下标 `k-1` 到 `0` 的元素依次接到结果尾部，再从下标 `k` 开始原序接上剩余元素。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "栈辅助反转"
    },
    {
      id: "qs-wait-total",
      title: "单服务台排队总等待时间",
      difficulty: "简单",
      fn: "total_wait_time",
      params: [["serve", "int[]"]],
      ret: "long long",
      cases: 32,
      intro: "有 `n` 个人同时到达一个服务台，服务台一次只能服务一个人。他们按数组下标从小到大依次接受服务，`serve[i]` 是第 `i` 个人的服务时长。第 `i` 个人的等待时长等于前面 `i` 个人的服务时长之和（他从 0 时刻开始等到轮到自己）。返回所有等待时长之和。",
      constraints: ["0 <= serve.length <= 100", "0 <= serve[i] <= 1000"],
      notes: ["等待时长依次是 0、3、4，总和 7。", "只有一个人，不用等。", "等待时长依次是 0、1、2，总和 3。"],
      gen: function (r, i) {
        const n = r.int(0, 80);
        if (i % 4 === 1) {
          const v = [];
          const x = r.int(0, 1000);
          for (let k = 0; k < n; k++) v.push(x);
          return [v];
        }
        return [r.arr(n, 0, 1000)];
      },
      edges: [
        [[3, 1, 2]],
        [[5]],
        [[1, 1, 1]],
        [[0, 0]],
        [[10, 0, 10, 0]]
      ],
      cpp: `long long total_wait_time(vector<int>& serve) {
    // prefix 是前面所有人的服务时长之和，也就是当前这个人的等待时长
    long long total = 0;
    long long prefix = 0;
    for (int s : serve) {
        total += prefix;
        prefix += s;
    }
    return total;
}`,
      py: `def total_wait_time(serve):
    # prefix 是前面所有人的服务时长之和，也就是当前这个人的等待时长
    total = 0
    prefix = 0
    for s in serve:
        total += prefix
        prefix += s
    return total`,
      idea: ["第一个人不用等；第二个人的等待时间就是第一个人的服务时长；第三个人是前两人之和……", "边遍历边维护「前面所有人服务时长之和」`prefix`，把每一轮的 `prefix` 累加到答案里，再把它加上当前服务时长供下一个人使用。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "前缀和"
    },
    {
      id: "qs-wait-each-arrive",
      title: "按到达时间排队时每人的等待时长",
      difficulty: "简单",
      fn: "wait_time_each",
      params: [["arrive", "int[]"], ["serve", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "服务台一次只服务一个人，人们按到达顺序排队。`arrive[i]` 是第 `i` 个人的到达时刻（保证非降序），`serve[i]` 是他的服务时长。服务台空闲时立刻开始服务队头；第 `i` 个人的**等待时长**等于「他开始服务的时刻 − 到达时刻」。返回每个人等待时长组成的数组。",
      constraints: ["1 <= arrive.length <= 80", "1 <= serve.length <= 80", "arrive.length == serve.length", "0 <= arrive[i] <= 1000 且非降序", "1 <= serve[i] <= 100"],
      notes: ["第 1 人 0 时刻开始；第 2 人到 1 时刻来但要等到 3，等 2；第 3 人同理等 2。", "两人同时到达，第 2 人必须等第 1 人服务完的 2 个单位。", "服务台空闲，第 1 人到达就开始，不用等。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const arrive = [];
        let cur = r.int(0, 50);
        for (let k = 0; k < n; k++) {
          arrive.push(cur);
          cur += r.int(0, 10);
        }
        return [arrive, r.arr(n, 1, 100)];
      },
      edges: [
        [[0, 1, 2], [3, 1, 1]],
        [[0, 0], [2, 3]],
        [[5], [2]],
        [[0, 0, 0, 0], [1, 1, 1, 1]],
        [[0, 100], [50, 50]]
      ],
      cpp: `vector<int> wait_time_each(vector<int>& arrive, vector<int>& serve) {
    // freeAt 是服务台下一次空闲的时刻；开始时间取「到达」与「空闲」的较大者
    vector<int> out;
    int freeAt = 0;
    for (int i = 0; i < (int)arrive.size(); i++) {
        int start = arrive[i];
        if (freeAt > start) start = freeAt;
        out.push_back(start - arrive[i]);
        freeAt = start + serve[i];
    }
    return out;
}`,
      py: `def wait_time_each(arrive, serve):
    # freeAt 是服务台下一次空闲的时刻；开始时间取到达与空闲的较大者
    out = []
    freeAt = 0
    for i in range(len(arrive)):
        start = arrive[i]
        if freeAt > start:
            start = freeAt
        out.append(start - arrive[i])
        freeAt = start + serve[i]
    return out`,
      idea: ["维护一个变量 `freeAt`，表示服务台处理完目前所有人之后的空闲时刻。", "第 `i` 个人开始服务的时刻是 `max(arrive[i], freeAt)`，等待时长就是开始时刻减去到达时刻；服务结束后把 `freeAt` 更新成开始时刻加服务时长。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "模拟服务台"
    },
    {
      id: "qs-batch-completion",
      title: "按批处理队列的完成时刻",
      difficulty: "中等",
      fn: "batch_finish_times",
      params: [["serve", "int[]"], ["size", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "任务按数组顺序排队，每批最多取 `size` 个任务一起处理。这一批的耗时等于这批任务中**最大的服务时长**，批与批之间必须串行。从 0 时刻开始，返回每一批处理结束的时刻组成的数组（按批的先后）。",
      constraints: ["0 <= serve.length <= 80", "1 <= size <= 10", "1 <= serve[i] <= 100"],
      notes: ["第一批耗时 3，第二批耗时 5，第三批耗时 4，完成时刻分别是 3、8、12。", "只有一个任务，一批处理完，完成时刻 4。", "每批一个任务，完成时刻依次累加。"],
      gen: function (r, i) {
        const n = r.int(0, 60);
        const size = r.int(1, 10);
        return [r.arr(n, 1, 100), size];
      },
      edges: [
        [[3, 1, 2, 5, 4], 2],
        [[4], 3],
        [[1, 2, 3], 1],
        [[], 2],
        [[5, 5, 5, 5], 2]
      ],
      cpp: `vector<int> batch_finish_times(vector<int>& serve, int size) {
    // 每 size 个任务成一批，批耗时是批内最大服务时长，完成时刻不断累加
    vector<int> out;
    int now = 0;
    int n = (int)serve.size();
    int i = 0;
    while (i < n) {
        int end = i + size;
        if (end > n) end = n;
        int mx = serve[i];
        for (int t = i + 1; t < end; t++) {
            if (serve[t] > mx) mx = serve[t];
        }
        now += mx;
        out.push_back(now);
        i = end;
    }
    return out;
}`,
      py: `def batch_finish_times(serve, size):
    # 每 size 个任务成一批，批耗时是批内最大服务时长，完成时刻不断累加
    out = []
    now = 0
    n = len(serve)
    i = 0
    while i < n:
        end = i + size
        if end > n:
            end = n
        mx = serve[i]
        for t in range(i + 1, end):
            if serve[t] > mx:
                mx = serve[t]
        now += mx
        out.append(now)
        i = end
    return out`,
      idea: ["从队头开始，每次取最多 `size` 个任务算作一批。", "这一批的耗时是这组里的最大值；把耗时累加到全局时钟上，就是这一批的完成时刻，然后继续取下一批。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "分批模拟"
    },
    {
      id: "qs-recent-requests-3000",
      title: "最近 3000 毫秒内的请求数",
      difficulty: "中等",
      fn: "recent_request_counts",
      params: [["t", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "请求时间数组 `t` **严格递增**（单位毫秒）。对每个请求时刻 `t[i]`，统计时间落在闭区间 `[t[i] - 3000, t[i]]` 内的请求个数（包含它自己）。返回这些计数组成的数组。这是典型的需要用队列维护「最近窗口」的问题：新请求入队，过期请求从队头出队。",
      constraints: ["1 <= t.length <= 100", "0 <= t[i] <= 10^9", "t 严格递增"],
      notes: ["t=100 时窗口是 [-2900,100]，包含前两个请求；t=3001 时窗口 [1,3001] 包含前三个；t=3002 时 1 已经过期。", "只有一个请求，计数 1。", "只有一个请求，计数 1。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const t = [];
        const big = i % 12 === 0;
        let cur = r.int(0, 100);
        for (let k = 0; k < n; k++) {
          t.push(cur);
          cur += big ? r.int(1000000, 10000000) : r.int(1, 1500);
        }
        return [t];
      },
      edges: [
        [[1, 100, 3001, 3002]],
        [[0]],
        [[10000]],
        [[0, 3000, 3001, 6001]],
        [[5, 6, 7]]
      ],
      cpp: `vector<int> recent_request_counts(vector<int>& t) {
    // head 指向窗口内最早的那个请求，过期就从队头移出
    vector<int> out;
    int head = 0;
    for (int i = 0; i < (int)t.size(); i++) {
        while (t[i] - t[head] > 3000) head++;
        out.push_back(i - head + 1);
    }
    return out;
}`,
      py: `def recent_request_counts(t):
    # head 指向窗口内最早的那个请求，过期就从队头移出
    out = []
    head = 0
    for i in range(len(t)):
        while t[i] - t[head] > 3000:
            head += 1
        out.append(i - head + 1)
    return out`,
      idea: ["把请求按时间顺序看成一支队列。", "对每个时刻 `t[i]`，凡是早于 `t[i]-3000` 的请求都过期，从队头依次移出；此时队列里剩下的个数就是答案。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "队列维护窗口"
    },
    {
      id: "qs-recent-requests-window",
      title: "自定义时间窗内的请求数",
      difficulty: "中等",
      fn: "window_request_counts",
      params: [["t", "int[]"], ["w", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "和「最近请求次数」类似的窗口计数，但窗口长度由参数 `w` 指定。请求时间 `t` 严格递增；对每个请求时刻 `t[i]`，统计落在闭区间 `[t[i] - w, t[i]]` 内的请求个数。返回计数数组。",
      constraints: ["1 <= t.length <= 100", "1 <= w <= 10000", "0 <= t[i] <= 10^9", "t 严格递增"],
      notes: ["t=2 时窗口 [-3,2] 里有两个请求；t=10 时窗口 [5,10] 只剩它自己。", "窗口长度为 1，t=1 时窗口 [0,1] 包含两个请求，t=2 时窗口 [1,2] 也包含两个。", "只有一个请求，窗口再小也包含它自己。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const w = r.int(1, 10000);
        const t = [];
        const big = i % 12 === 0;
        let cur = r.int(0, 100);
        for (let k = 0; k < n; k++) {
          t.push(cur);
          cur += big ? r.int(50000, 200000) : r.int(1, 500);
        }
        return [t, w];
      },
      edges: [
        [[1, 2, 10], 5],
        [[0, 1, 2], 1],
        [[5], 100],
        [[0, 4, 8, 12], 4],
        [[0, 1, 2], 10000]
      ],
      cpp: `vector<int> window_request_counts(vector<int>& t, int w) {
    // 窗口长度换成参数 w：队头与当前时刻相差超过 w 就出队
    vector<int> out;
    int head = 0;
    for (int i = 0; i < (int)t.size(); i++) {
        while (t[i] - t[head] > w) head++;
        out.push_back(i - head + 1);
    }
    return out;
}`,
      py: `def window_request_counts(t, w):
    # 窗口长度换成参数 w：队头与当前时刻相差超过 w 就出队
    out = []
    head = 0
    for i in range(len(t)):
        while t[i] - t[head] > w:
            head += 1
        out.append(i - head + 1)
    return out`,
      idea: ["思路与固定 3000 毫秒的版本一模一样，只是判断过期时用参数 `w`。", "队头指针只会向右移动，所以整个算法是线性的。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "队列维护窗口"
    },
    {
      id: "qs-circular-queue-contents",
      title: "循环队列操作后的内容",
      difficulty: "中等",
      fn: "circular_queue_contents",
      params: [["capacity", "int"], ["ops", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "有一个容量为 `capacity` 的循环队列，初始为空。`ops[i] > 0` 表示把 `ops[i]` 入队（队列已满时这次入队被丢弃）；`ops[i] == 0` 表示出队（队列为空时忽略）。执行完所有操作后，返回队列中剩余的元素（队头到队尾，保持入队先后顺序）。",
      constraints: ["1 <= capacity <= 10", "1 <= ops.length <= 100", "0 <= ops[i] <= 1000"],
      notes: ["容量 3，第 4 个元素入队时队列已满，被丢弃。", "先入队 1、2，出队 1，再入队 3。", "队列为空时出队被忽略，最终队列为空。"],
      gen: function (r, i) {
        const capacity = r.int(1, 6);
        const n = r.int(1, 60);
        const ops = [];
        let cnt = 0;
        for (let k = 0; k < n; k++) {
          if (cnt > 0 && r.int(0, 2) === 0) { ops.push(0); cnt--; }
          else { ops.push(r.int(1, 1000)); if (cnt < capacity) cnt++; }
        }
        return [capacity, ops];
      },
      edges: [
        [3, [1, 2, 3, 4]],
        [2, [1, 2, 0, 3]],
        [1, [0]],
        [1, [5, 6, 7]],
        [4, [1, 0, 2, 0]]
      ],
      cpp: `vector<int> circular_queue_contents(int capacity, vector<int>& ops) {
    // 环形缓冲区：head 是队头位置，cnt 是当前元素个数
    vector<int> buf;
    for (int i = 0; i < capacity; i++) buf.push_back(0);
    int head = 0;
    int cnt = 0;
    for (int x : ops) {
        if (x > 0) {
            if (cnt < capacity) {
                buf[(head + cnt) % capacity] = x;
                cnt++;
            }
        } else if (cnt > 0) {
            head = (head + 1) % capacity;
            cnt--;
        }
    }
    vector<int> out;
    for (int i = 0; i < cnt; i++) out.push_back(buf[(head + i) % capacity]);
    return out;
}`,
      py: `def circular_queue_contents(capacity, ops):
    # 环形缓冲区：head 是队头位置，cnt 是当前元素个数
    buf = []
    for i in range(capacity):
        buf.append(0)
    head = 0
    cnt = 0
    for x in ops:
        if x > 0:
            if cnt < capacity:
                buf[(head + cnt) % capacity] = x
                cnt += 1
        elif cnt > 0:
            head = (head + 1) % capacity
            cnt -= 1
    out = []
    for i in range(cnt):
        out.append(buf[(head + i) % capacity])
    return out`,
      idea: ["用长度等于容量的数组当环形缓冲区，队头位置记为 `head`，元素个数记为 `cnt`。", "入队时把元素写在第 `(head+cnt) % capacity` 个位置；出队时把 `head` 循环后移一格，`cnt` 减一；最后从 `head` 开始依次取出 `cnt` 个元素即可。"],
      time: "O(n)",
      space: "O(capacity)",
      methodName: "环形缓冲区"
    },
    {
      id: "qs-circular-queue-fronts",
      title: "循环队列每次操作后的队头值",
      difficulty: "中等",
      fn: "circular_queue_front_values",
      params: [["capacity", "int"], ["ops", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "容量为 `capacity` 的循环队列，初始为空。`ops[i] > 0` 表示入队（队列已满则丢弃这次入队）；`ops[i] == 0` 表示出队（队列为空则忽略）。请在**每一条操作执行完之后**记录当时的队头元素；队列为空时记录 `-1`。返回这些记录组成的数组。",
      constraints: ["1 <= capacity <= 10", "1 <= ops.length <= 100", "0 <= ops[i] <= 1000"],
      notes: ["入队 1 之后队头就是 1。", "入队后队头 1；出队后队列为空，记 -1。", "一开始队列就是空的，出队被忽略，队头记 -1。"],
      gen: function (r, i) {
        const capacity = r.int(1, 6);
        const n = r.int(1, 50);
        const ops = [];
        let cnt = 0;
        for (let k = 0; k < n; k++) {
          if (cnt > 0 && r.int(0, 2) === 0) { ops.push(0); cnt--; }
          else { ops.push(r.int(1, 1000)); if (cnt < capacity) cnt++; }
        }
        return [capacity, ops];
      },
      edges: [
        [2, [1]],
        [1, [1, 0]],
        [2, [0]],
        [3, [1, 2, 0, 0]],
        [1, [0, 1, 0]]
      ],
      cpp: `vector<int> circular_queue_front_values(int capacity, vector<int>& ops) {
    // 每条操作后看 cnt：非空就记录 buf[head]，否则记录 -1
    vector<int> buf;
    for (int i = 0; i < capacity; i++) buf.push_back(0);
    int head = 0;
    int cnt = 0;
    vector<int> out;
    for (int x : ops) {
        if (x > 0) {
            if (cnt < capacity) {
                buf[(head + cnt) % capacity] = x;
                cnt++;
            }
        } else if (cnt > 0) {
            head = (head + 1) % capacity;
            cnt--;
        }
        if (cnt > 0) out.push_back(buf[head]);
        else out.push_back(-1);
    }
    return out;
}`,
      py: `def circular_queue_front_values(capacity, ops):
    # 每条操作后看 cnt：非空就记录 buf[head]，否则记录 -1
    buf = []
    for i in range(capacity):
        buf.append(0)
    head = 0
    cnt = 0
    out = []
    for x in ops:
        if x > 0:
            if cnt < capacity:
                buf[(head + cnt) % capacity] = x
                cnt += 1
        elif cnt > 0:
            head = (head + 1) % capacity
            cnt -= 1
        if cnt > 0:
            out.append(buf[head])
        else:
            out.append(-1)
    return out`,
      idea: ["每次操作后队头的位置都是 `head`（只要队列非空）。", "所以只需在入队 / 出队更新 `head` 和 `cnt` 之后，判断 `cnt` 是否大于 0，决定记录 `buf[head]` 还是 `-1`。"],
      time: "O(n)",
      space: "O(capacity)",
      methodName: "环形缓冲区"
    },
    {
      id: "qs-josephus-order",
      title: "报数出队顺序",
      difficulty: "中等",
      fn: "josephus_order",
      params: [["n", "int"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "`n` 个人排成一圈，编号 `1` 到 `n`。从 1 号开始报数，报到 `k` 的人离开队列，然后由他的下一个人重新从 1 开始报数，如此重复直到所有人都离开。请用**队列**模拟这个过程：把队头的人移到队尾，做 `k-1` 次，此时队头就是该离开的人。返回离开的先后顺序。",
      constraints: ["1 <= n <= 60", "1 <= k <= 20"],
      notes: ["报到 2 的人依次离开：2、4、1、5，最后 3。", "k = 1 时每次都是队头离开，顺序就是 1、2、3。", "只有一个人，直接离开。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const k = r.int(1, 20);
        return [n, k];
      },
      edges: [
        [5, 2],
        [3, 1],
        [1, 5],
        [7, 3],
        [6, 2]
      ],
      cpp: `vector<int> josephus_order(int n, int k) {
    // 队列模拟：把队头搬到队尾 k-1 次，然后让队头出队
    vector<int> q;
    for (int i = 1; i <= n; i++) q.push_back(i);
    vector<int> ans;
    int head = 0;
    while (head < (int)q.size()) {
        int rem = (int)q.size() - head;
        int step = (k - 1) % rem;
        for (int t = 0; t < step; t++) {
            q.push_back(q[head]);
            head++;
        }
        ans.push_back(q[head]);
        head++;
    }
    return ans;
}`,
      py: `def josephus_order(n, k):
    # 队列模拟：把队头搬到队尾 k-1 次，然后让队头出队
    q = []
    for i in range(1, n + 1):
        q.append(i)
    ans = []
    head = 0
    while head < len(q):
        rem = len(q) - head
        step = (k - 1) % rem
        for t in range(step):
            q.append(q[head])
            head += 1
        ans.append(q[head])
        head += 1
    return ans`,
      idea: ["用数组模拟队列，只维护队头指针 `head`，搬动元素时把它追加到数组尾部。", "每一轮把队头搬到队尾 `k-1` 次，现在队头正是报到 `k` 的人，记录他并让他出队，直到队列为空。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "队列模拟",
      challenge: "O(n log n) 或 O(n)"
    },
    {
      id: "qs-josephus-survivor",
      title: "报数后最后留下的人",
      difficulty: "中等",
      fn: "josephus_survivor",
      params: [["n", "int"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "`n` 个人围成一圈，编号 `1` 到 `n`。从 1 号开始报数，报到 `k` 的人离开，下一个人重新从 1 报数，直到只剩一个人。请用队列模拟（把队头搬到队尾 `k-1` 次再出队），返回最后留下的人的编号。",
      constraints: ["1 <= n <= 60", "1 <= k <= 20"],
      notes: ["出队顺序是 2、4、1、5，最后留下 3。", "只有 1 个人，留下 1。", "出队顺序 3、6、2、7、5、1，最后留下 4。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const k = r.int(1, 20);
        return [n, k];
      },
      edges: [
        [5, 2],
        [1, 1],
        [7, 3],
        [2, 1],
        [6, 5]
      ],
      cpp: `int josephus_survivor(int n, int k) {
    // 队列模拟：搬到队尾 k-1 次后，队头离开；只剩一个时它就是答案
    vector<int> q;
    for (int i = 1; i <= n; i++) q.push_back(i);
    int head = 0;
    while ((int)q.size() - head > 1) {
        int rem = (int)q.size() - head;
        int step = (k - 1) % rem;
        for (int t = 0; t < step; t++) {
            q.push_back(q[head]);
            head++;
        }
        head++;
    }
    return q[head];
}`,
      py: `def josephus_survivor(n, k):
    # 队列模拟：搬到队尾 k-1 次后队头离开；只剩一个时它就是答案
    q = []
    for i in range(1, n + 1):
        q.append(i)
    head = 0
    while len(q) - head > 1:
        rem = len(q) - head
        step = (k - 1) % rem
        for t in range(step):
            q.append(q[head])
            head += 1
        head += 1
    return q[head]`,
      idea: ["和求报数出队顺序是同一个模拟，只是不需要记录离开的人。", "不断把队头搬到队尾 `k-1` 次、再让队头出队，直到队列里只剩一个元素，它的编号就是答案。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "队列模拟",
      challenge: "O(n)"
    },
    {
      id: "qs-window-max-monotonic",
      title: "滑动窗口最大值（单调队列）",
      difficulty: "中等",
      fn: "window_maximum",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定整数数组 `nums` 和窗口长度 `k`（`1 <= k <= nums.length`）。窗口从数组最左端开始，每次向右移动一格，返回每个窗口内最大值组成的数组。请用**单调队列**做，把总复杂度控制在 `O(n)`。",
      constraints: ["1 <= nums.length <= 80", "1 <= k <= nums.length", "-1000 <= nums[i] <= 1000"],
      notes: ["长度为 3 的六个窗口，最大值依次是 3、3、5、5、6、7。", "只有一个窗口，最大值就是 1。", "窗口 [4,2] 最大值 4，[2,12] 最大值 12。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const k = r.int(1, n);
        return [r.arr(n, -1000, 1000), k];
      },
      edges: [
        [[1, 3, -1, -3, 5, 3, 6, 7], 3],
        [[1], 1],
        [[4, 2, 12], 2],
        [[5, 4, 3, 2, 1], 2],
        [[2, 2, 2, 2], 3]
      ],
      cpp: `vector<int> window_maximum(vector<int>& nums, int k) {
    // 单调队列存下标，对应的值从队头到队尾递减；队头就是窗口最大值
    vector<int> dq;
    int head = 0;
    vector<int> out;
    for (int i = 0; i < (int)nums.size(); i++) {
        while (head < (int)dq.size() && dq[head] <= i - k) head++;
        while (head < (int)dq.size() && nums[dq.back()] <= nums[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) out.push_back(nums[dq[head]]);
    }
    return out;
}`,
      py: `def window_maximum(nums, k):
    # 单调队列存下标，对应的值从队头到队尾递减；队头就是窗口最大值
    dq = []
    head = 0
    out = []
    for i in range(len(nums)):
        while head < len(dq) and dq[head] <= i - k:
            head += 1
        while head < len(dq) and nums[dq[len(dq) - 1]] <= nums[i]:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            out.append(nums[dq[head]])
    return out`,
      idea: ["维护一个存下标的队列，队列里的下标对应的值从队头到队尾**单调递减**。", "新元素入队前，把队尾所有不大于它的元素弹掉（它们不可能再成为最大值）；队头下标滑出窗口时就出队。这样队头始终是当前窗口最大值。"],
      time: "O(n)",
      space: "O(k)",
      methodName: "单调队列"
    },
    {
      id: "qs-window-max-sum",
      title: "各窗口最大值的总和",
      difficulty: "中等",
      fn: "window_max_sum",
      params: [["nums", "int[]"], ["k", "int"]],
      ret: "long long",
      cases: 32,
      intro: "给定整数数组 `nums` 和窗口长度 `k`。把长度固定为 `k` 的窗口从左向右每次移动一格，求所有窗口内最大值的**总和**。数据规模允许 `O(nk)`，但用单调队列可以做到 `O(n)`。",
      constraints: ["1 <= nums.length <= 100", "1 <= k <= nums.length", "-1000 <= nums[i] <= 1000"],
      notes: ["各窗口最大值是 3、3、5、5、6、7，总和 29。", "只有一个窗口，总和就是 1。", "两个窗口的最大值都是 2，总和 4。"],
      gen: function (r, i) {
        const n = r.int(1, 100);
        const k = r.int(1, n);
        return [r.arr(n, -1000, 1000), k];
      },
      edges: [
        [[1, 3, -1, -3, 5, 3, 6, 7], 3],
        [[1], 1],
        [[2, 2, 2], 2],
        [[9, 1, 9], 2],
        [[-5, -2, -9], 2]
      ],
      cpp: `long long window_max_sum(vector<int>& nums, int k) {
    // 单调队列求每个窗口的最大值，边求边累加
    vector<int> dq;
    int head = 0;
    long long sum = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        while (head < (int)dq.size() && dq[head] <= i - k) head++;
        while (head < (int)dq.size() && nums[dq.back()] <= nums[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) sum += nums[dq[head]];
    }
    return sum;
}`,
      py: `def window_max_sum(nums, k):
    # 单调队列求每个窗口的最大值，边求边累加
    dq = []
    head = 0
    total = 0
    for i in range(len(nums)):
        while head < len(dq) and dq[head] <= i - k:
            head += 1
        while head < len(dq) and nums[dq[len(dq) - 1]] <= nums[i]:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            total += nums[dq[head]]
    return total`,
      idea: ["先用单调队列求出每个窗口的最大值，这一步是 `O(n)`。", "把每个窗口的最大值直接累加到 `long long` 类型的答案里即可；元素绝对值不超过 1000、窗口个数不超过 100，总和不会溢出。"],
      time: "O(n)",
      space: "O(k)",
      methodName: "单调队列"
    },
    {
      id: "qs-two-window-finish",
      title: "两个窗口的最短完成时刻",
      difficulty: "简单",
      fn: "two_window_finish",
      params: [["serve", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "有 `n` 个任务同时到达，两个服务窗口。任务按数组顺序逐个分配：每个任务交给**当前空闲时间更早**的窗口（两个窗口一样早就交给 1 号窗口），并把它的服务时长累加到该窗口上。返回所有任务处理完毕的时刻（两个窗口最终空闲时间的较大者）。",
      constraints: ["0 <= serve.length <= 100", "1 <= serve[i] <= 1000"],
      notes: ["第一个任务给窗口 1（3），第二个给更早空闲的窗口 2（1），第三个仍给窗口 2（3），最终完成时刻 3。", "窗口 1 得 1，窗口 2 得 2，最后一个任务交给空闲更早的窗口 1，变成 4。", "只有一个任务，完成时刻就是它的服务时长。"],
      gen: function (r, i) {
        const n = r.int(0, 100);
        return [r.arr(n, 1, 1000)];
      },
      edges: [
        [[3, 1, 2]],
        [[1, 2, 3]],
        [[5]],
        [[]],
        [[2, 2, 2, 2]]
      ],
      cpp: `int two_window_finish(vector<int>& serve) {
    // a、b 是两个窗口当前的空闲时刻，始终把任务交给更早空闲的那个
    int a = 0;
    int b = 0;
    for (int s : serve) {
        if (a <= b) a += s;
        else b += s;
    }
    if (a > b) return a;
    return b;
}`,
      py: `def two_window_finish(serve):
    # a、b 是两个窗口当前的空闲时刻，始终把任务交给更早空闲的那个
    a = 0
    b = 0
    for s in serve:
        if a <= b:
            a += s
        else:
            b += s
    if a > b:
        return a
    return b`,
      idea: ["两个窗口各自维护一个「何时空闲」的时刻，初始都是 0。", "每个任务都交给空闲时刻更小的那个窗口（并列时给 1 号），然后把它推后相应的服务时长；最后一个任务的分配结束后，较大的空闲时刻就是全部完成的时刻。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "贪心模拟"
    },
    {
      id: "qs-k-window-loads",
      title: "k 个窗口的最终负载",
      difficulty: "中等",
      fn: "window_final_loads",
      params: [["serve", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "`n` 个任务同时到达，有 `k` 个服务窗口（编号 0 到 k-1）。任务按数组顺序分配：每个任务交给**当前负载最小**的窗口（负载相同则选编号最小的），并把它的服务时长累加到该窗口的负载上。返回每个窗口最终负载组成的数组（下标 0 到 k-1）。",
      constraints: ["1 <= k <= 10", "0 <= serve.length <= 100", "1 <= serve[i] <= 100"],
      notes: ["任务依次交给负载更小的窗口：窗口 0 得 1，窗口 1 得 2，窗口 0 得 3，窗口 1 得 4，最终负载 [4, 6]。", "只有一个窗口，两个任务都给它。", "三个窗口都空着，任务按编号顺序各进一个。"],
      gen: function (r, i) {
        const k = r.int(1, 8);
        const n = r.int(0, 80);
        return [r.arr(n, 1, 100), k];
      },
      edges: [
        [[1, 2, 3, 4], 2],
        [[5, 5], 1],
        [[2, 1, 3], 3],
        [[], 4],
        [[10, 1, 1], 2]
      ],
      cpp: `vector<int> window_final_loads(vector<int>& serve, int k) {
    // 每个任务找当前负载最小的窗口（并列取编号小的），把时长累加上去
    vector<int> load;
    for (int i = 0; i < k; i++) load.push_back(0);
    for (int s : serve) {
        int best = 0;
        for (int j = 1; j < k; j++) {
            if (load[j] < load[best]) best = j;
        }
        load[best] += s;
    }
    return load;
}`,
      py: `def window_final_loads(serve, k):
    # 每个任务找当前负载最小的窗口（并列取编号小的），把时长累加上去
    load = []
    for i in range(k):
        load.append(0)
    for s in serve:
        best = 0
        for j in range(1, k):
            if load[j] < load[best]:
                best = j
        load[best] += s
    return load`,
      idea: ["用长度 `k` 的数组记录每个窗口的当前负载。", "每个任务扫描一遍负载数组，找到最小值的第一个位置，把服务时长加进去；数据规模很小，`O(nk)` 完全够用。"],
      time: "O(nk)",
      space: "O(k)",
      methodName: "贪心模拟"
    },
    {
      id: "qs-interleave-two-queues",
      title: "两个队列交替出队合并",
      difficulty: "简单",
      fn: "interleave_queues",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "队列 A 和队列 B 分别按数组顺序存放元素（下标 0 是队头）。反复执行：先从 A 出队一个元素接到结果尾部，再从 B 出队一个元素接到结果尾部。某个队列先空之后，把另一个队列剩下的元素依次接到结果尾部。返回最终合并后的序列。",
      constraints: ["0 <= a.length <= 60", "0 <= b.length <= 60", "-1000 <= 元素 <= 1000"],
      notes: ["交替取：A 的 1、B 的 2、A 的 3、B 的 4。", "A 为空，只剩 B 的 9。", "B 为空，A 剩下的依次接上。"],
      gen: function (r, i) {
        const la = r.int(0, 30);
        const lb = r.int(0, 30);
        return [r.arr(la, -99, 99), r.arr(lb, -99, 99)];
      },
      edges: [
        [[1, 3], [2, 4]],
        [[], [9]],
        [[1, 2, 3], []],
        [[5], [6, 7, 8]],
        [[1, 2, 3], [4, 5]]
      ],
      cpp: `vector<int> interleave_queues(vector<int>& a, vector<int>& b) {
    // 两个队头指针交替前进：先取 A，再取 B，直到两边都取空
    vector<int> out;
    int i = 0;
    int j = 0;
    while (i < (int)a.size() || j < (int)b.size()) {
        if (i < (int)a.size()) {
            out.push_back(a[i]);
            i++;
        }
        if (j < (int)b.size()) {
            out.push_back(b[j]);
            j++;
        }
    }
    return out;
}`,
      py: `def interleave_queues(a, b):
    # 两个队头指针交替前进：先取 A，再取 B，直到两边都取空
    out = []
    i = 0
    j = 0
    while i < len(a) or j < len(b):
        if i < len(a):
            out.append(a[i])
            i += 1
        if j < len(b):
            out.append(b[j])
            j += 1
    return out`,
      idea: ["这就是把两个队列合并成一个队列，规则是「轮流各出一个」。", "两个指针 `i`、`j` 分别指向两个队头；每一轮先尝试从 A 取，再从 B 取，取到空的队列自然被跳过，循环结束时两边都空。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "双指针交替"
    },
    {
      id: "qs-queue-remove-all",
      title: "按队列顺序删除指定值",
      difficulty: "简单",
      fn: "queue_remove_all",
      params: [["q", "int[]"], ["target", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "队列中按顺序存放着若干整数（下标 0 是队头），另有一个目标值 `target`。依次处理原队列里的每个元素：把它出队，如果它的值**不等于** `target`，就重新入队到队尾；等于 `target` 的则直接丢弃。处理完原队列的 `n` 个元素后停止，返回剩下的队列内容（队头到队尾）。",
      constraints: ["0 <= q.length <= 80", "-1000 <= q[i] <= 1000", "-1000 <= target <= 1000"],
      notes: ["值为 1 的元素被丢弃，2 和 3 保留原顺序。", "所有元素都等于目标，队列清空。", "没有元素等于目标，队列不变。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const v = r.arr(n, -100, 100);
        let target = r.int(-100, 100);
        if (i % 2 === 0 && n > 0) target = v[r.int(0, n - 1)];
        return [v, target];
      },
      edges: [
        [[1, 2, 1, 3], 1],
        [[5, 5], 5],
        [[1, 2], 9],
        [[], 3],
        [[-1, -1, 2, -1], -1]
      ],
      cpp: `vector<int> queue_remove_all(vector<int>& q, int target) {
    // 出队再入队的模拟等价于：把不等于 target 的元素按原顺序留下来
    vector<int> out;
    int head = 0;
    int n = (int)q.size();
    for (int t = 0; t < n; t++) {
        int x = q[head];
        head++;
        if (x != target) out.push_back(x);
    }
    return out;
}`,
      py: `def queue_remove_all(q, target):
    # 出队再入队的模拟等价于：把不等于 target 的元素按原顺序留下来
    out = []
    head = 0
    n = len(q)
    for t in range(n):
        x = q[head]
        head += 1
        if x != target:
            out.append(x)
    return out`,
      idea: ["按题意逐个把原队列元素出队：不匹配的重新入队，匹配的丢弃。", "因为重新入队的顺序和出队顺序一致，最终队列就是「原队列中所有不等于 `target` 的元素按原顺序排列」，所以用一次扫描就能得到答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "一次扫描"
    },
    {
      id: "qs-queue-even-odd-split",
      title: "队列中奇偶元素重新排列",
      difficulty: "简单",
      fn: "even_odd_reorder",
      params: [["q", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "队列中按顺序存放着若干整数（下标 0 是队头）。依次把每个元素出队：偶数放到偶队列的队尾，奇数放到奇队列的队尾。全部处理完之后，把偶队列在前、奇队列在后拼成一个新队列。返回新队列的内容（队头到队尾）。偶数指能被 2 整除的整数。",
      constraints: ["0 <= q.length <= 80", "-1000 <= q[i] <= 1000"],
      notes: ["偶数 2、4 在前，奇数 1、3 在后。", "空队列还是空。", "全是偶数，顺序不变。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        return [r.arr(n, -99, 99)];
      },
      edges: [
        [[1, 2, 3, 4]],
        [[]],
        [[2, 4]],
        [[3, 5, 7]],
        [[-2, -3, 0, 7]]
      ],
      cpp: `vector<int> even_odd_reorder(vector<int>& q) {
    // 按顺序分拣到偶数队列和奇数队列，最后偶数在前、奇数在后拼起来
    vector<int> even;
    vector<int> odd;
    for (int x : q) {
        if (x % 2 == 0) even.push_back(x);
        else odd.push_back(x);
    }
    vector<int> out;
    for (int x : even) out.push_back(x);
    for (int x : odd) out.push_back(x);
    return out;
}`,
      py: `def even_odd_reorder(q):
    # 按顺序分拣到偶数队列和奇数队列，最后偶数在前、奇数在后拼起来
    even = []
    odd = []
    for x in q:
        if x % 2 == 0:
            even.append(x)
        else:
            odd.append(x)
    out = []
    for x in even:
        out.append(x)
    for x in odd:
        out.append(x)
    return out`,
      idea: ["准备两个空队列，一个放偶数、一个放奇数。", "按原队列顺序逐个出队分拣，两个队列内部的顺序都会保持原来的相对顺序；最后把偶队列整体接到奇队列前面。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "分拣队列"
    },
    {
      id: "qs-round-robin-completion",
      title: "时间片轮转调度的完成时刻",
      difficulty: "困难",
      fn: "round_robin_complete",
      params: [["serve", "int[]"], ["quantum", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "`n` 个任务同时到达（编号 0 到 n-1），按编号顺序进入就绪队列。CPU 采用时间片轮转：每次从队头取一个任务，执行 `quantum` 个时间单位（若剩余时间不足 `quantum` 就只执行剩余的）；没执行完的任务放回队尾。时间从 0 开始连续计时。返回每个任务**完成时的时刻**（按原编号顺序）。",
      constraints: ["1 <= serve.length <= 80", "1 <= serve[i] <= 100", "1 <= quantum <= 10"],
      notes: ["时间片为 1：任务 1 在 2 完成，任务 2 在 3 完成，任务 0 最后在 5 完成。", "两个任务各用一个完整时间片，分别在 2 和 4 完成。", "只有一个任务，1 个时间单位就完成。"],
      gen: function (r, i) {
        const n = r.int(1, 50);
        const serve = r.arr(n, 1, 100);
        const quantum = r.int(1, 10);
        return [serve, quantum];
      },
      edges: [
        [[3, 1, 2], 1],
        [[2, 2], 2],
        [[1], 5],
        [[4, 4, 4], 3],
        [[5, 1], 2]
      ],
      cpp: `vector<int> round_robin_complete(vector<int>& serve, int quantum) {
    // 用队列存任务编号；每轮执行 min(剩余, quantum)，时间累加，未完成就回到队尾
    int n = (int)serve.size();
    vector<int> rem;
    for (int x : serve) rem.push_back(x);
    vector<int> done;
    for (int i = 0; i < n; i++) done.push_back(0);
    vector<int> q;
    for (int i = 0; i < n; i++) q.push_back(i);
    int head = 0;
    int now = 0;
    while (head < (int)q.size()) {
        int id = q[head];
        head++;
        int run = quantum;
        if (rem[id] < run) run = rem[id];
        now += run;
        rem[id] -= run;
        if (rem[id] == 0) done[id] = now;
        else q.push_back(id);
    }
    return done;
}`,
      py: `def round_robin_complete(serve, quantum):
    # 用队列存任务编号；每轮执行 min(剩余, quantum)，时间累加，未完成就回到队尾
    n = len(serve)
    rem = []
    for x in serve:
        rem.append(x)
    done = []
    for i in range(n):
        done.append(0)
    q = []
    for i in range(n):
        q.append(i)
    head = 0
    now = 0
    while head < len(q):
        idx = q[head]
        head += 1
        run = quantum
        if rem[idx] < run:
            run = rem[idx]
        now += run
        rem[idx] -= run
        if rem[idx] == 0:
            done[idx] = now
        else:
            q.append(idx)
    return done`,
      idea: ["用数组模拟队列，元素是任务编号；另外用 `rem` 记录每个任务的剩余执行时间。", "每轮弹出队头任务，执行 `min(剩余, quantum)` 个时间单位，把这段时间加到全局时钟 `now` 上；任务剩余时间归零就记下它的完成时刻，否则放回队尾。"],
      time: "O(n * total / quantum)",
      space: "O(n)",
      methodName: "队列模拟调度",
      challenge: "O(n log n)"
    },
    {
      id: "qs-queue-as-stack",
      title: "用队列模拟栈的弹出顺序",
      difficulty: "中等",
      fn: "queue_stack_pops",
      params: [["ops", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "要求只用一个队列来实现一个**后进先出**的栈。`ops[i] > 0` 表示压栈；`ops[i] == 0` 表示弹栈（栈为空时什么也不做）。压栈时直接把元素入队；弹栈时，先把队头元素依次移到队尾，一共移动 `size-1` 次，此时队头正好是栈顶元素，再把它出队。返回所有成功弹出的元素（按弹出顺序）。",
      constraints: ["1 <= ops.length <= 100", "0 <= ops[i] <= 1000"],
      notes: ["压入 1、2 后弹出栈顶 2。", "后进先出：先弹 2 再弹 1。", "栈空时弹出的操作被忽略。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const ops = [];
        let size = 0;
        for (let k = 0; k < n; k++) {
          if (size > 0 && r.int(0, 1) === 0) { ops.push(0); size--; }
          else { ops.push(r.int(1, 1000)); size++; }
        }
        return [ops];
      },
      edges: [
        [[1, 2, 0]],
        [[1, 2, 0, 0]],
        [[0, 0]],
        [[1, 0, 2, 0]],
        [[3, 4, 5, 0, 0, 0]]
      ],
      cpp: `vector<int> queue_stack_pops(vector<int>& ops) {
    // 弹栈时把队头搬到队尾 size-1 次，队头就变成了栈顶
    vector<int> q;
    int head = 0;
    vector<int> out;
    for (int x : ops) {
        if (x > 0) {
            q.push_back(x);
        } else {
            int cnt = (int)q.size() - head;
            if (cnt > 0) {
                for (int t = 0; t < cnt - 1; t++) {
                    q.push_back(q[head]);
                    head++;
                }
                out.push_back(q[head]);
                head++;
            }
        }
    }
    return out;
}`,
      py: `def queue_stack_pops(ops):
    # 弹栈时把队头搬到队尾 size-1 次，队头就变成了栈顶
    q = []
    head = 0
    out = []
    for x in ops:
        if x > 0:
            q.append(x)
        else:
            cnt = len(q) - head
            if cnt > 0:
                for t in range(cnt - 1):
                    q.append(q[head])
                    head += 1
                out.append(q[head])
                head += 1
    return out`,
      idea: ["队列只能从队头取，而栈要取最后进来的元素。", "每次弹栈前，把队头 `size-1` 个元素依次搬到队尾，原本的队尾（也就是最后压入的元素）就转到了队头，直接出队即可实现后进先出。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "队列旋转"
    },
    {
      id: "qs-queue-rotate-left",
      title: "队列循环左移 k 位",
      difficulty: "简单",
      fn: "queue_rotate_left",
      params: [["q", "int[]"], ["k", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定队列内容 `q`（队头到队尾）和非负整数 `k`。执行 `k` 次「队头出队后立刻入队到队尾」的操作，返回操作后的队列内容。`k` 可能大于队列长度，此时实际移动次数是 `k % q.length`。",
      constraints: ["0 <= q.length <= 100", "0 <= k <= 10000", "-1000 <= q[i] <= 1000"],
      notes: ["队头 1 出队后入队到队尾。", "6 次移动等价于移动 6 % 4 = 2 次。", "空队列无论移动多少次都是空的。"],
      gen: function (r, i) {
        const n = r.int(0, 50);
        const k = r.int(0, 10000);
        return [r.arr(n, -1000, 1000), k];
      },
      edges: [
        [[1, 2, 3], 1],
        [[1, 2, 3, 4], 6],
        [[], 3],
        [[5], 4],
        [[1, 2, 3, 4, 5], 5]
      ],
      cpp: `vector<int> queue_rotate_left(vector<int>& q, int k) {
    // 移动 k 次等于把前 k % n 个元素搬到队尾
    vector<int> out;
    int n = (int)q.size();
    if (n == 0) return out;
    int s = k % n;
    for (int i = 0; i < n; i++) out.push_back(q[(s + i) % n]);
    return out;
}`,
      py: `def queue_rotate_left(q, k):
    # 移动 k 次等于把前 k % n 个元素搬到队尾
    out = []
    n = len(q)
    if n == 0:
        return out
    s = k % n
    for i in range(n):
        out.append(q[(s + i) % n])
    return out`,
      idea: ["每次操作都在把队头搬到队尾，所以移动 `k` 次后，原来的第 `k % n` 个元素成为新队头。", "直接用取模得到起点 `s`，从 `q[s]` 开始循环读取 `n` 个元素就是结果，不必真的模拟 `k` 次。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "取模定位"
    }
  ]
};
