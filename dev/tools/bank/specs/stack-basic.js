/* 喵站 · 题库 spec · 栈基础 25 题
 *
 * 主题：括号匹配 / 最小栈 / 单调栈（下一个更大元素）/ 相邻相同元素消除 /
 *       栈模拟退格 / 栈排序 / 表达式求值 / 柱状图最大矩形
 *
 * 出题口径见 dev/tools/bank/README.md。每题都由 check.js 用本机 g++ 与 python3
 * 两份独立参考解逐条交叉验证。
 */

/* ---------------- 生成器公用小工具 ---------------- */

/* 随机生成一个合法的纯圆括号串（长度不超过 maxLen） */
function randomValidParens(r, maxLen) {
  const n = r.int(0, maxLen);
  const out = [];
  const st = [];
  for (let k = 0; k < n; k++) {
    if (st.length > 0 && (st.length >= n - k || r.next() < 0.5)) { st.pop(); out.push(")"); }
    else { st.push("("); out.push("("); }
  }
  while (st.length) out.push(st.pop());
  return out.join("");
}

/* 随机生成一个合法的混合括号串（三种括号，长度不超过 2 * maxLen） */
function randomValidBrackets(r, maxLen) {
  const opens = ["(", "[", "{"];
  const close = { "(": ")", "[": "]", "{": "}" };
  const n = r.int(0, maxLen);
  const out = [];
  const st = [];
  for (let k = 0; k < n; k++) {
    if (st.length > 0 && (st.length >= n - k || r.next() < 0.5)) out.push(close[st.pop()]);
    else { const o = r.pick(opens); st.push(o); out.push(o); }
  }
  while (st.length) out.push(close[st.pop()]);
  return out.join("");
}

/* 生成一段「字母 + 退格符 #」的随机串 */
function randomBackspaceString(r, maxLen) {
  const n = r.int(0, maxLen);
  let s = "";
  for (let k = 0; k < n; k++) s += (r.next() < 0.35 ? "#" : r.pick(["a", "b", "c"]));
  return s;
}

/* 生成一个长度 0~200 的整数数组，随机穿插有序 / 逆序 / 重复 / 极值 */
function randomNumArray(r, i) {
  const n = r.int(0, 200);
  const mode = i % 6;
  if (mode === 0) return r.arr(n, -1000, 1000);
  if (mode === 1) {
    const a = r.arr(n, -1000, 1000);
    a.sort(function (x, y) { return x - y; });
    return a;
  }
  if (mode === 2) {
    const a = r.arr(n, -1000, 1000);
    a.sort(function (x, y) { return y - x; });
    return a;
  }
  if (mode === 3) return r.arr(n, 1, 1);
  if (mode === 4) return r.arr(n, -5, 5);
  return r.arr(n, -1000000000, 1000000000);
}

/* 递归造一棵小表达式树：叶子是 1~99 的整数，value 是它的值 */
function buildExprTree(r, leaves) {
  if (leaves <= 1) {
    const v = r.int(1, 99);
    return { leaf: true, val: v };
  }
  const ll = r.int(1, leaves - 1);
  const left = buildExprTree(r, ll);
  const right = buildExprTree(r, leaves - ll);
  let op = r.pick(["+", "-", "*", "/"]);
  if (op === "/" && right.val === 0) op = "+";
  let val;
  if (op === "+") val = left.val + right.val;
  else if (op === "-") val = left.val - right.val;
  else if (op === "*") val = left.val * right.val;
  else val = Math.trunc(left.val / right.val);
  return { leaf: false, op: op, left: left, right: right, val: val };
}

/* 反复造树，直到整体结果能装进 int；失败时退化成单个数字 */
function randomExprTree(r, maxLeaves) {
  for (let t = 0; t < 100; t++) {
    const leaves = r.int(1, maxLeaves);
    const cand = buildExprTree(r, leaves);
    if (Math.abs(cand.val) <= 1000000) return cand;
  }
  return { leaf: true, val: 7 };
}

/* 后序遍历 → 后缀表达式 token 列表 */
function exprPostorder(node, out) {
  if (node.leaf) { out.push(String(node.val)); return out; }
  exprPostorder(node.left, out);
  exprPostorder(node.right, out);
  out.push(node.op);
  return out;
}

/* 前序遍历 → 前缀表达式 token 列表 */
function exprPreorder(node, out) {
  if (node.leaf) { out.push(String(node.val)); return out; }
  out.push(node.op);
  exprPreorder(node.left, out);
  exprPreorder(node.right, out);
  return out;
}

/* 中序遍历 → 带括号的中缀表达式文本 */
function exprInfixRaw(node) {
  if (node.leaf) return String(node.val);
  return "(" + exprInfixRaw(node.left) + node.op + exprInfixRaw(node.right) + ")";
}
function exprInfixText(node) {
  const t = exprInfixRaw(node);
  return t[0] === "(" ? t.slice(1, -1) : t;
}

module.exports = {
  topic: "栈",
  problems: [
    /* ================= 1. 括号匹配 ================= */
    {
      id: "stk-valid-brackets",
      title: "括号匹配校验",
      difficulty: "简单",
      fn: "valid_brackets",
      params: [["s", "string"]],
      ret: "bool",
      cases: 64,
      intro: "给定一个只包含 `()`、`[]`、`{}` 三种括号的字符串 `s`，判断它是否**合法**：每个右括号都要和它前面最近的、尚未配对的同类型左括号配对，且不同类括号不能交叉嵌套。空串视为合法。",
      constraints: ["0 <= s.length <= 200", "s 只含 ()[]{} 六种字符"],
      points: ["左括号先入栈，右括号必须和栈顶的左括号是同一类；扫完后栈必须为空。"],
      notes: ["\"()\" 里左右括号正好配对，合法。", "\"([{}])\" 三种括号层层嵌套、各自配对，合法。", "\"(]\" 的右括号类型和栈顶的 `(` 对不上，不合法。"],
      gen: function (r, i) {
        const mode = i % 4;
        if (mode === 1) return [r.str(r.int(0, 50), "()[]{}")];
        if (mode === 2) return [r.str(r.int(0, 200), "()")];
        if (mode === 3) return [randomValidBrackets(r, r.int(0, 100))];
        return [randomValidParens(r, r.int(0, 100))];
      },
      edges: [
        ["()"],
        ["([{}])"],
        ["(]"],
        ["(()"],
        ["]["],
        [""],
        ["{[()]}"],
        ["([]{})"]
      ],
      cpp: `bool valid_brackets(string& s) {
    // 左括号入栈；右括号必须和栈顶的左括号配对，配不上就不合法
    string st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') {
            st.push_back(c);
        } else {
            if (st.empty()) return false;
            char t = st.back();
            if ((c == ')' && t != '(') || (c == ']' && t != '[') || (c == '}' && t != '{')) return false;
            st.pop_back();
        }
    }
    return st.empty();
}`,
      py: `def valid_brackets(s):
    # 列表当栈：左括号入栈，右括号必须和栈顶配对
    st = []
    for c in s:
        if c in "([{":
            st.append(c)
        else:
            if not st:
                return False
            if (c == ")" and st[-1] != "(") or (c == "]" and st[-1] != "[") or (c == "}" and st[-1] != "{"):
                return False
            st.pop()
    return len(st) == 0`,
      idea: ["从左往右扫描：遇到左括号就压栈。", "遇到右括号时，栈顶必须是同类型的左括号；否则立即判定不合法。", "扫描结束后栈必须为空，否则还有没被配对的左括号。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "栈模拟配对"
    },

    /* ================= 2. 最长有效括号 ================= */
    {
      id: "stk-longest-valid-parentheses",
      title: "最长有效括号",
      difficulty: "困难",
      fn: "longest_valid_parentheses",
      params: [["s", "string"]],
      ret: "int",
      cases: 64,
      intro: "给定一个只含 `(` 和 `)` 的字符串 `s`，返回其中最长的**连续有效括号子串**的长度。子串必须由左右括号正确配对组成，空串长度为 `0`。",
      constraints: ["0 <= s.length <= 200", "s 只含 ( 和 )"],
      points: ["栈里存下标，栈底放一个 `-1` 当作「上一个无法配对的位置」。", "每配上一对，用当前下标减去新的栈顶，就得到以这里结尾的有效长度。"],
      notes: ["\"(()\" 的最长有效子串是 \"()\"，长度 2。", "\")()())\" 中 \"()()\" 有效，长度 4。", "空串没有有效括号，长度 0。"],
      gen: function (r, i) {
        if (i % 3 === 0) return [randomValidParens(r, r.int(0, 100))];
        return [r.str(r.int(0, 200), "()")];
      },
      edges: [
        ["(()"],
        [")()())"],
        [""],
        ["()(()"],
        ["()"],
        [")("]
      ],
      cpp: `int longest_valid_parentheses(string& s) {
    // 栈里存下标，栈底放 -1 表示「上一个不可能配对的位置」
    vector<int> st;
    st.push_back(-1);
    int best = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        if (s[i] == '(') {
            st.push_back(i);
        } else {
            st.pop_back();
            if (st.empty()) st.push_back(i);          // 这个右括号没法配对，成为新的分界
            else {
                int len = i - st.back();              // 以 i 结尾的有效长度
                if (len > best) best = len;
            }
        }
    }
    return best;
}`,
      py: `def longest_valid_parentheses(s):
    # 栈存下标，栈底 -1 表示上一个无法配对的位置
    st = [-1]
    best = 0
    for i in range(len(s)):
        if s[i] == "(":
            st.append(i)
        else:
            st.pop()
            if not st:
                st.append(i)
            else:
                length = i - st[-1]
                if length > best:
                    best = length
    return best`,
      idea: ["用栈保存还没被配对的左括号下标，并在栈底预置 `-1` 作为参照。", "遇到右括号时弹出一个下标；弹空说明这个右括号多余，把它当作新的参照压回去。", "否则当前下标减去栈顶就是一段以当前字符结尾的有效长度，取最大值。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "下标栈"
    },

    /* ================= 3. 最少删除使括号合法 ================= */
    {
      id: "stk-min-remove-parentheses",
      title: "最少删除使括号合法",
      difficulty: "中等",
      fn: "min_remove_to_valid",
      params: [["s", "string"]],
      ret: "int",
      cases: 64,
      intro: "给定一个只含 `(` 和 `)` 的字符串 `s`，你可以删掉任意位置的括号。返回让剩下的括号串**合法**所需删除的最少括号个数。合法指每个右括号都有在它前面配对的左括号。",
      constraints: ["0 <= s.length <= 200", "s 只含 ( 和 )"],
      points: ["配不上对的右括号必须删；最后还剩下的左括号也必须删。"],
      notes: ["\"())\" 里多了一个右括号，删 1 个即可。", "\"(((\" 没有右括号，三个左括号都得删，答案是 3。", "空串已经合法，不用删，答案是 0。"],
      gen: function (r, i) {
        const mode = i % 3;
        if (mode === 0) return [r.str(r.int(0, 200), "()")];
        if (mode === 1) return [r.str(r.int(0, 100), "(")];
        return [r.str(r.int(0, 100), ")")];
      },
      edges: [
        ["())"],
        ["((("],
        [""],
        ["()"],
        [")("],
        ["(()))("]
      ],
      cpp: `int min_remove_to_valid(string& s) {
    // open 记录还能被配对的左括号数量；配不上的右括号直接算作必删
    int open = 0, removeRight = 0;
    for (char c : s) {
        if (c == '(') open++;
        else if (open > 0) open--;
        else removeRight++;
    }
    return open + removeRight;   // 剩下的左括号也都要删
}`,
      py: `def min_remove_to_valid(s):
    # open 记录还能被配对的左括号；配不上的右括号直接算作必删
    open_count = 0
    remove_right = 0
    for c in s:
        if c == "(":
            open_count += 1
        elif open_count > 0:
            open_count -= 1
        else:
            remove_right += 1
    return open_count + remove_right`,
      idea: ["扫字符串，维护「当前还能配对几个左括号」。", "遇到配不上的右括号就记一次必删；扫完后仍剩余的左括号也只能删掉。", "两部分加起来就是最少删除数。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "计数模拟"
    },

    /* ================= 4. 括号串最大嵌套深度 ================= */
    {
      id: "stk-max-nesting-depth",
      title: "括号串最大嵌套深度",
      difficulty: "简单",
      fn: "max_nesting_depth",
      params: [["s", "string"]],
      ret: "int",
      cases: 64,
      intro: "给定一个**合法**的括号串 `s`（只含 `(` 和 `)`），返回它任意时刻的最大嵌套深度，也就是扫描过程中同时打开的左括号数量的最大值。空串深度为 `0`。",
      constraints: ["0 <= s.length <= 200", "s 是合法的括号串，只含 ( 和 )"],
      notes: ["\"(())\" 最深时同时打开 2 个左括号，深度是 2。", "\"()()\" 只有一层嵌套，深度是 1。", "空串没有括号，深度是 0。"],
      gen: function (r, i) {
        return [randomValidParens(r, r.int(0, 100))];
      },
      edges: [
        ["(())"],
        ["()()"],
        [""],
        ["((()))"],
        ["(()())"],
        ["()((()))"]
      ],
      cpp: `int max_nesting_depth(string& s) {
    // 数一下当前有几个没闭合的左括号，全程最大值就是最大嵌套深度
    int cur = 0, best = 0;
    for (char c : s) {
        if (c == '(') {
            cur++;
            if (cur > best) best = cur;
        } else {
            cur--;
        }
    }
    return best;
}`,
      py: `def max_nesting_depth(s):
    # 当前未闭合的左括号数量，全程最大值就是答案
    cur = 0
    best = 0
    for c in s:
        if c == "(":
            cur += 1
            if cur > best:
                best = cur
        else:
            cur -= 1
    return best`,
      idea: ["遍历字符串：左括号让当前深度加一，右括号让当前深度减一。", "每次加一之后更新历史最大值即可。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "计数模拟"
    },

    /* ================= 5. 删除最外层括号 ================= */
    {
      id: "stk-remove-outer-parentheses",
      title: "删除最外层括号",
      difficulty: "中等",
      fn: "remove_outer_parentheses",
      params: [["s", "string"]],
      ret: "string",
      cases: 64,
      intro: "一个合法括号串可以拆成若干个「原语」：每个原语本身合法，且不能被继续拆成两个合法串。给定合法括号串 `s`，请删掉**每个原语最外层的那对括号**，返回剩下的字符串。",
      constraints: ["0 <= s.length <= 200", "s 是合法的括号串，只含 ( 和 )"],
      points: ["用一个计数器记录当前处在第几层：只有进入内层（层号大于 0）的字符才要保留。"],
      notes: ["\"(()())(())\" 拆成 (()()) 和 (()) 两个原语，删掉各自最外层后得到 \"()()()\"。", "\"()()\" 拆成 () 和 ()，删掉最外层后什么都不剩。", "空串删除后还是空串。"],
      gen: function (r, i) {
        return [randomValidParens(r, r.int(0, 100))];
      },
      edges: [
        ["(()())(())"],
        ["()()"],
        [""],
        ["(())"],
        ["(()(())())"]
      ],
      cpp: `string remove_outer_parentheses(string& s) {
    // depth 是进入字符时的层号：层号大于 0 才属于内层，保留下该字符
    string out;
    int depth = 0;
    for (char c : s) {
        if (c == '(') {
            if (depth > 0) out.push_back(c);
            depth++;
        } else {
            depth--;
            if (depth > 0) out.push_back(c);
        }
    }
    return out;
}`,
      py: `def remove_outer_parentheses(s):
    # depth 是进入字符时的层号：大于 0 的内层字符才保留
    out = ""
    depth = 0
    for c in s:
        if c == "(":
            if depth > 0:
                out += c
            depth += 1
        else:
            depth -= 1
            if depth > 0:
                out += c
    return out`,
      idea: ["维护当前层号：遇到左括号时先判断再进入下一层，遇到右括号时先退出再判断。", "只有层号大于 0 的字符才属于某个原语的内层，保留下来即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "层号模拟"
    },

    /* ================= 6. 括号匹配位置 ================= */
    {
      id: "stk-match-pairs",
      title: "括号匹配位置",
      difficulty: "简单",
      fn: "match_pairs",
      params: [["s", "string"]],
      ret: "int[][]",
      cases: 48,
      intro: "给定一个合法的纯圆括号串 `s`，请找出每一对互相匹配的括号下标。按**右括号出现的先后顺序**输出匹配对 `[左下标, 右下标]`，下标从 0 开始。空串返回空数组。",
      constraints: ["0 <= s.length <= 200", "s 是合法的括号串，只含 ( 和 )"],
      points: ["左括号下标入栈；每遇到一个右括号，弹出的栈顶就是它的左括号。"],
      notes: ["\"(())\" 里下标 1 的 ( 和下标 2 的 ) 先配对，再是 0 和 3。", "\"()()\" 先配对 0-1，再配对 2-3。", "空串没有任何配对，返回空数组。"],
      gen: function (r, i) {
        return [randomValidParens(r, r.int(0, 100))];
      },
      edges: [
        ["(())"],
        ["()()"],
        [""],
        ["(()())"]
      ],
      cpp: `vector<vector<int>> match_pairs(string& s) {
    // 左括号下标入栈，遇到右括号时栈顶就是与它配对的左括号
    vector<int> st;
    vector<vector<int>> ans;
    for (int i = 0; i < (int)s.size(); i++) {
        if (s[i] == '(') {
            st.push_back(i);
        } else {
            int l = st.back();
            st.pop_back();
            vector<int> p;
            p.push_back(l);
            p.push_back(i);
            ans.push_back(p);
        }
    }
    return ans;
}`,
      py: `def match_pairs(s):
    # 左括号下标入栈，右括号弹出栈顶组成一对
    st = []
    ans = []
    for i in range(len(s)):
        if s[i] == "(":
            st.append(i)
        else:
            ans.append([st.pop(), i])
    return ans`,
      idea: ["扫描字符串，把左括号的下标压栈。", "遇到右括号时，栈顶下标就是它的配对左括号，组成 `[l, r]` 加入答案。", "合法串保证扫描结束时栈一定为空。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "下标栈"
    },

    /* ================= 7. 最小栈操作记录 ================= */
    {
      id: "stk-min-stack-ops",
      title: "最小栈操作记录",
      difficulty: "中等",
      fn: "min_stack_ops",
      params: [["ops", "string[]"]],
      ret: "int[]",
      cases: 40,
      intro: "请你模拟一个支持三种操作的栈，操作序列由字符串数组 `ops` 给出：`\"push x\"` 把整数 x 压入栈顶，`\"pop\"` 弹出栈顶，`\"min\"` 查询当前栈里的最小值。请按顺序返回每次 `\"min\"` 查询的结果。保证 `pop` 与 `min` 只在栈非空时出现。",
      constraints: ["1 <= ops.length <= 60", "push 的整数在 -1000 ~ 1000 之间", "pop、min 只在栈非空时出现"],
      points: ["再开一个辅助栈：它和主栈同步增长，栈顶永远是主栈里的最小值。"],
      notes: ["压入 5、3 后查询最小值是 3；再压入 1 后最小值变成 1。", "只压入 2 再查询最小值，答案是 2。"],
      gen: function (r, i) {
        const n = r.int(1, 60);
        const ops = [];
        let size = 0;
        for (let k = 0; k < n; k++) {
          const t = r.next();
          if (size === 0 || t < 0.5) {
            ops.push("push " + r.int(-1000, 1000));
            size++;
          } else if (t < 0.75) {
            ops.push("pop");
            size--;
          } else {
            ops.push("min");
          }
        }
        if (ops.indexOf("min") < 0) {
          if (size === 0) ops.push("push 0");
          ops.push("min");
        }
        return [ops];
      },
      edges: [
        [["push 5", "push 3", "min", "push 1", "min"]],
        [["push 2", "min"]],
        [["push 4", "pop", "push 1", "min", "push 0", "min"]],
        [["push -3", "min", "push -7", "min", "pop", "min"]]
      ],
      cpp: `vector<int> min_stack_ops(vector<string>& ops) {
    // vals 存真实元素；mins 与它同步，栈顶永远是当前最小值
    vector<int> vals, mins, ans;
    for (int k = 0; k < (int)ops.size(); k++) {
        string op = ops[k];
        if (op[0] == 'p' && op[1] == 'u') {
            // 把 "push x" 里第 5 位开始的数字解析出来（允许负号）
            int i = 5, sign = 1, x = 0;
            if (op[i] == '-') { sign = -1; i++; }
            while (i < (int)op.size()) {
                x = x * 10 + (op[i] - '0');
                i++;
            }
            x *= sign;
            vals.push_back(x);
            if (mins.empty() || x < mins.back()) mins.push_back(x);
            else mins.push_back(mins.back());
        } else if (op[0] == 'p') {
            vals.pop_back();
            mins.pop_back();
        } else {
            ans.push_back(mins.back());
        }
    }
    return ans;
}`,
      py: `def min_stack_ops(ops):
    # vals 存真实元素，mins 同步记录每个位置的最小值
    vals = []
    mins = []
    ans = []
    for op in ops:
        if op[:4] == "push":
            x = int(op[5:])
            vals.append(x)
            if not mins or x < mins[-1]:
                mins.append(x)
            else:
                mins.append(mins[-1])
        elif op == "pop":
            vals.pop()
            mins.pop()
        else:
            ans.append(mins[-1])
    return ans`,
      idea: ["主栈照常存元素，辅助栈 `mins` 的栈顶同步保存主栈当前的最小值。", "压栈时把 `min(新元素, 旧最小值)` 压进辅助栈；弹栈时两个栈一起弹。", "查询最小值直接看辅助栈顶，O(1)。"],
      time: "O(m)",
      space: "O(m)",
      methodName: "辅助最小栈"
    },

    /* ================= 8. 每次入栈后的最小值 ================= */
    {
      id: "stk-stack-min-history",
      title: "每次入栈后的最小值",
      difficulty: "简单",
      fn: "stack_min_history",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定一个非空整数数组 `nums`，按顺序把它们依次压入一个初始为空的栈。请返回一个同样长度的数组，第 k 个元素表示**压入第 k 个数之后**栈里的最小元素。",
      constraints: ["1 <= nums.length <= 200", "-1000 <= nums[i] <= 1000"],
      points: ["每压入一个数，当前最小值只可能变小或不变。"],
      notes: ["依次压入 3、1、4、1、5，最小值序列是 3、1、1、1、1。", "只有一个元素时，答案就是它自己。", "依次压入 -1、-2、-3，最小值不断变小。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, -1000, 1000)];
        if (mode === 1) return [r.arr(n, -5, 5)];
        if (mode === 2) return [r.arr(n, 1, 1)];
        return [r.arr(n, -1000000000, 1000000000)];
      },
      edges: [
        [[3, 1, 4, 1, 5]],
        [[5]],
        [[-1, -2, -3]],
        [[2, 2, 2]],
        [[1000000000, -1000000000]]
      ],
      cpp: `vector<int> stack_min_history(vector<int>& nums) {
    // 边入栈边维护当前最小值，就是每个位置的前缀最小值
    vector<int> ans;
    int cur = nums[0];
    for (int x : nums) {
        if (x < cur) cur = x;
        ans.push_back(cur);
    }
    return ans;
}`,
      py: `def stack_min_history(nums):
    # 边压栈边维护当前最小值
    ans = []
    cur = nums[0]
    for x in nums:
        if x < cur:
            cur = x
        ans.append(cur)
    return ans`,
      idea: ["用一个变量记录「压入到目前为止的最小值」，初值为第一个元素。", "每来一个新元素就尝试更新它，然后追加到答案数组。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "一次遍历"
    },

    /* ================= 9. 下一个更大元素 ================= */
    {
      id: "stk-next-greater",
      title: "下一个更大元素",
      difficulty: "中等",
      fn: "next_greater",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 64,
      intro: "给定一个整数数组 `nums`，请返回一个同样长度的数组 `ans`：`ans[i]` 是 `nums[i]` 右边**第一个严格大于它**的元素值；如果右边不存在这样的元素，就记为 `-1`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      points: ["从右往左扫描，用一个单调递减的栈保存「还有可能是答案」的下标。"],
      notes: ["2 的右边第一个更大元素是 4；1 的是 2；最后一个 4 没有更大元素，记 -1。", "递减数组里每个元素右边都没有更大元素，答案全是 -1。", "空数组返回空数组。"],
      gen: function (r, i) {
        return [randomNumArray(r, i)];
      },
      edges: [
        [[2, 1, 2, 4, 3]],
        [[5, 4, 3, 2, 1]],
        [[]],
        [[1, 3, 2, 4]],
        [[3, 3, 3]]
      ],
      cpp: `vector<int> next_greater(vector<int>& nums) {
    // 从右往左扫：栈里放「还没找到更大元素」的下标，栈内值从底到顶递减
    int n = (int)nums.size();
    vector<int> ans(n, -1);
    vector<int> st;
    for (int i = n - 1; i >= 0; i--) {
        while (!st.empty() && nums[st.back()] <= nums[i]) st.pop_back();
        if (!st.empty()) ans[i] = nums[st.back()];
        st.push_back(i);
    }
    return ans;
}`,
      py: `def next_greater(nums):
    # 从右往左扫，栈内下标对应的值从底到顶递减
    n = len(nums)
    ans = [-1] * n
    st = []
    for i in range(n - 1, -1, -1):
        while st and nums[st[-1]] <= nums[i]:
            st.pop()
        if st:
            ans[i] = nums[st[-1]]
        st.append(i)
    return ans`,
      idea: ["从右往左处理，用单调栈保存右边「可能成为答案」的元素下标。", "当前元素把栈里所有不大于它的值弹掉，剩下的栈顶就是右边第一个更大元素。", "然后把自己压栈，继续往左处理。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "单调栈"
    },

    /* ================= 10. 下一个更大元素的距离 ================= */
    {
      id: "stk-next-greater-distance",
      title: "下一个更大元素的距离",
      difficulty: "中等",
      fn: "next_greater_distance",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 64,
      intro: "给定一个整数数组 `nums`，返回一个同样长度的数组 `ans`：`ans[i]` 表示从 `nums[i]` 往右要走几步才能遇到第一个严格大于它的元素；如果右边没有更大的元素，就记为 `0`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      notes: ["2 往右一步到 1、两步到 4，所以距离是 2；1 的下一个更大元素紧挨着，距离 1。", "递减数组里没有更大的元素，答案全是 0。", "空数组返回空数组。"],
      gen: function (r, i) {
        return [randomNumArray(r, i)];
      },
      edges: [
        [[2, 1, 2, 4, 3]],
        [[5, 4, 3]],
        [[]],
        [[1, 2, 3]],
        [[4, 3, 2, 1]]
      ],
      cpp: `vector<int> next_greater_distance(vector<int>& nums) {
    // 和「下一个更大元素」同样的单调栈，但答案是下标差（距离）
    int n = (int)nums.size();
    vector<int> ans(n, 0);
    vector<int> st;
    for (int i = n - 1; i >= 0; i--) {
        while (!st.empty() && nums[st.back()] <= nums[i]) st.pop_back();
        if (!st.empty()) ans[i] = st.back() - i;
        st.push_back(i);
    }
    return ans;
}`,
      py: `def next_greater_distance(nums):
    # 单调栈里存下标，栈顶下标减去当前位置就是距离
    n = len(nums)
    ans = [0] * n
    st = []
    for i in range(n - 1, -1, -1):
        while st and nums[st[-1]] <= nums[i]:
            st.pop()
        if st:
            ans[i] = st[-1] - i
        st.append(i)
    return ans`,
      idea: ["栈里存下标而不是值，这样才方便算距离。", "从右往左弹掉所有不大于当前元素的下标，栈顶下标与当前下标之差就是答案。", "没有更大的元素时保持 0。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "单调栈"
    },

    /* ================= 11. 上一个更大元素 ================= */
    {
      id: "stk-previous-greater",
      title: "上一个更大元素",
      difficulty: "中等",
      fn: "previous_greater",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 64,
      intro: "给定一个整数数组 `nums`，返回一个同样长度的数组 `ans`：`ans[i]` 是 `nums[i]` 左边**第一个严格大于它**的元素值；左边没有更大的元素就记为 `-1`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      points: ["把「下一个更大元素」的做法反过来：从左往右扫即可。"],
      notes: ["3 的左边没有元素，记 -1；1 的左边第一个更大元素是 3。", "递减数组里每个元素左边第一个更大元素就是紧挨着的那个。", "空数组返回空数组。"],
      gen: function (r, i) {
        return [randomNumArray(r, i)];
      },
      edges: [
        [[3, 1, 2]],
        [[5, 4, 3, 2, 1]],
        [[]],
        [[1, 3, 2, 4]],
        [[2, 2, 2]]
      ],
      cpp: `vector<int> previous_greater(vector<int>& nums) {
    // 从左往右扫，单调递减栈；弹掉不大于当前值的元素后，栈顶就是左边第一个更大元素
    int n = (int)nums.size();
    vector<int> ans(n, -1);
    vector<int> st;
    for (int i = 0; i < n; i++) {
        while (!st.empty() && nums[st.back()] <= nums[i]) st.pop_back();
        if (!st.empty()) ans[i] = nums[st.back()];
        st.push_back(i);
    }
    return ans;
}`,
      py: `def previous_greater(nums):
    # 从左往右扫，栈内值从底到顶递减
    n = len(nums)
    ans = [-1] * n
    st = []
    for i in range(n):
        while st and nums[st[-1]] <= nums[i]:
            st.pop()
        if st:
            ans[i] = nums[st[-1]]
        st.append(i)
    return ans`,
      idea: ["方向改成从左往右：栈里保存「左边还没被更大元素挡住」的下标。", "弹掉所有不大于当前元素的栈顶，剩下的栈顶就是答案。", "再把当前下标压栈。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "单调栈"
    },

    /* ================= 12. 下一个更小元素 ================= */
    {
      id: "stk-next-smaller",
      title: "下一个更小元素",
      difficulty: "中等",
      fn: "next_smaller",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 64,
      intro: "给定一个整数数组 `nums`，返回一个同样长度的数组 `ans`：`ans[i]` 是 `nums[i]` 右边**第一个严格小于它**的元素值；右边没有更小的元素就记为 `-1`。",
      constraints: ["0 <= nums.length <= 200", "-10^9 <= nums[i] <= 10^9"],
      points: ["把单调栈的比较方向翻过来：栈里改成从底到顶递增。"],
      notes: ["3 右边第一个更小元素是 1；1 右边没有更小元素，记 -1。", "递增数组里没有更小的元素，答案全是 -1。", "空数组返回空数组。"],
      gen: function (r, i) {
        return [randomNumArray(r, i)];
      },
      edges: [
        [[3, 1, 2, 4]],
        [[1, 2, 3]],
        [[]],
        [[4, 2, 3, 1]],
        [[2, 2, 2]]
      ],
      cpp: `vector<int> next_smaller(vector<int>& nums) {
    // 从右往左扫，栈内值从底到顶递增；弹掉不小于当前值的元素
    int n = (int)nums.size();
    vector<int> ans(n, -1);
    vector<int> st;
    for (int i = n - 1; i >= 0; i--) {
        while (!st.empty() && nums[st.back()] >= nums[i]) st.pop_back();
        if (!st.empty()) ans[i] = nums[st.back()];
        st.push_back(i);
    }
    return ans;
}`,
      py: `def next_smaller(nums):
    # 从右往左扫，栈内值从底到顶递增
    n = len(nums)
    ans = [-1] * n
    st = []
    for i in range(n - 1, -1, -1):
        while st and nums[st[-1]] >= nums[i]:
            st.pop()
        if st:
            ans[i] = nums[st[-1]]
        st.append(i)
    return ans`,
      idea: ["与「下一个更大元素」对称：比较符号反过来即可。", "从右往左，弹掉所有大于等于当前元素的值，栈顶就是右边第一个更小元素。", "最后把当前下标压栈。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "单调栈"
    },

    /* ================= 13. 所有子数组最小值之和 ================= */
    {
      id: "stk-sum-subarray-mins",
      title: "所有子数组最小值之和",
      difficulty: "困难",
      fn: "sum_subarray_mins",
      params: [["nums", "int[]"]],
      ret: "long long",
      cases: 48,
      intro: "给定一个整数数组 `nums`，枚举它所有的非空连续子数组，把每个子数组的最小值加起来，返回这个总和。答案可能很大，请用 64 位整数保存。",
      constraints: ["1 <= nums.length <= 200", "-1000 <= nums[i] <= 1000"],
      points: ["不要枚举子数组。反过来想：每个元素在多少个以它为最小值的子数组里出现。", "用单调栈分别求左边、右边的边界，两边跨度相乘就是出现次数。"],
      notes: ["[3,1,2,4] 的所有子数组最小值之和是 17。", "[1,1] 的三个子数组最小值之和是 1+1+1=3。", "只有一个元素时，只有它自己一个子数组，答案是 5。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 4;
        if (mode === 0) return [r.arr(n, -1000, 1000)];
        if (mode === 1) return [r.arr(n, -10, 10)];
        if (mode === 2) return [r.arr(n, 0, 5)];
        return [r.arr(n, -1, 1)];
      },
      edges: [
        [[3, 1, 2, 4]],
        [[1, 1]],
        [[5]],
        [[-1, -2]],
        [[2, 2, 2, 2]]
      ],
      cpp: `long long sum_subarray_mins(vector<int>& nums) {
    // 对每个元素，求出「以它为最小值的子数组」的左右边界，再用乘法原理计数
    int n = (int)nums.size();
    vector<int> left(n), right(n), st;
    for (int i = 0; i < n; i++) {
        // 左边最近一个「小于等于它」的位置
        while (!st.empty() && nums[st.back()] > nums[i]) st.pop_back();
        left[i] = st.empty() ? -1 : st.back();
        st.push_back(i);
    }
    st.clear();
    for (int i = n - 1; i >= 0; i--) {
        // 右边最近一个「严格小于它」的位置
        while (!st.empty() && nums[st.back()] >= nums[i]) st.pop_back();
        right[i] = st.empty() ? n : st.back();
        st.push_back(i);
    }
    long long total = 0;
    for (int i = 0; i < n; i++) {
        long long lcnt = i - left[i];
        long long rcnt = right[i] - i;
        total += lcnt * rcnt * nums[i];
    }
    return total;
}`,
      py: `def sum_subarray_mins(nums):
    # 单调栈求出每个元素作为最小值时的左右边界
    n = len(nums)
    left = [0] * n
    right = [0] * n
    st = []
    for i in range(n):
        while st and nums[st[-1]] > nums[i]:
            st.pop()
        left[i] = st[-1] if st else -1
        st.append(i)
    st = []
    for i in range(n - 1, -1, -1):
        while st and nums[st[-1]] >= nums[i]:
            st.pop()
        right[i] = st[-1] if st else n
        st.append(i)
    total = 0
    for i in range(n):
        total += nums[i] * (i - left[i]) * (right[i] - i)
    return total`,
      idea: ["换一种计数方式：让每个元素只负责「以它为最小值」的那些子数组。", "用单调栈求左边最近一个小于等于它的位置、右边最近一个严格小于它的位置，得到它作为最小值的最大区间。", "区间内任选左端点 × 任选右端点就是它出现在多少个子数组里，乘上它自己再累加。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "单调栈计数",
      challenge: "O(n^2)"
    },

    /* ================= 14. 消除相邻相同字符 ================= */
    {
      id: "stk-remove-adjacent-dups",
      title: "消除相邻相同字符",
      difficulty: "简单",
      fn: "remove_adjacent_dups",
      params: [["s", "string"]],
      ret: "string",
      cases: 64,
      intro: "给定一个只含小写字母的字符串 `s`，反复做这样的操作：如果存在两个相邻且相同的字符，就把它们一起删掉。删除后新相邻的字符可能再次相同，要继续删，直到不存在相邻相同字符为止。返回最终的字符串。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      points: ["用字符串本身当栈：新字符和栈顶相同就一起弹掉，否则压栈。"],
      notes: ["\"abbaca\" 先删 bb 得 aaca，再删 aa 得 ca。", "\"azxxzy\" 删 xx 得 azzy，再删 zz 得 ay。", "空串没有字符可删，结果还是空串。"],
      gen: function (r, i) {
        return [r.str(r.int(0, 200), i % 2 ? "ab" : "abc")];
      },
      edges: [
        ["abbaca"],
        ["azxxzy"],
        [""],
        ["aa"],
        ["abba"],
        ["abc"]
      ],
      cpp: `string remove_adjacent_dups(string& s) {
    // 字符串当栈：新字符和栈顶相同就一起消掉，否则压栈
    string st;
    for (char c : s) {
        if (!st.empty() && st.back() == c) st.pop_back();
        else st.push_back(c);
    }
    return st;
}`,
      py: `def remove_adjacent_dups(s):
    # 列表当栈：新字符和栈顶相同就弹掉，否则入栈
    st = []
    for c in s:
        if st and st[-1] == c:
            st.pop()
        else:
            st.append(c)
    out = ""
    for c in st:
        out += c
    return out`,
      idea: ["从左往右扫，用一个栈保存「消除后的前缀」。", "新字符如果等于栈顶，说明它们又凑成了一对相邻相同字符，直接弹掉栈顶。", "否则把新字符压栈；扫完栈里就是答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "栈"
    },

    /* ================= 15. 消除连续 k 个相同字符 ================= */
    {
      id: "stk-remove-k-adjacent",
      title: "消除连续 k 个相同字符",
      difficulty: "中等",
      fn: "remove_k_duplicates",
      params: [["s", "string"], ["k", "int"]],
      ret: "string",
      cases: 48,
      intro: "给定字符串 `s` 和整数 `k`，反复做这样的操作：一旦出现连续 k 个相同的字符，就把这 k 个字符一起删掉，被删位置两侧的字符会拼到一起，可能又形成新的 k 连。不断删除直到无法继续，返回最终的字符串。",
      constraints: ["0 <= s.length <= 200", "2 <= k <= 4", "s 只含小写字母"],
      points: ["栈里只存「字符 + 这个字符连续出现的次数」，凑满 k 就整段弹掉。"],
      notes: ["\"deeedbbcccbdaa\"、k=3：先删 eee、ccc、bbb，再删 ddd，最后剩 aa。", "\"pbbcggttciiippooaais\"、k=2 逐个消除后剩 ps。", "空串无论 k 是多少，结果都是空串。"],
      gen: function (r, i) {
        const k = r.pick([2, 2, 3, 3, 4]);
        return [r.str(r.int(0, 200), i % 2 ? "ab" : "abc"), k];
      },
      edges: [
        ["deeedbbcccbdaa", 3],
        ["pbbcggttciiippooaais", 2],
        ["", 2],
        ["aaaa", 2],
        ["aabbbcc", 3]
      ],
      cpp: `string remove_k_duplicates(string& s, int k) {
    // 栈里存「字符」和「它当前连续出现的次数」，凑满 k 个就把这一段整个弹掉
    string stc;
    vector<int> cnt;
    for (char c : s) {
        if (!stc.empty() && stc.back() == c) {
            int v = cnt.back() + 1;
            cnt.pop_back();
            cnt.push_back(v);
            if (v == k) {
                stc.pop_back();
                cnt.pop_back();
            }
        } else {
            stc.push_back(c);
            cnt.push_back(1);
        }
    }
    // 把栈里的字符按次数展开
    string out;
    for (int i = 0; i < (int)stc.size(); i++) {
        for (int t = 0; t < cnt[i]; t++) out.push_back(stc[i]);
    }
    return out;
}`,
      py: `def remove_k_duplicates(s, k):
    # 栈里存字符和它的连续次数，凑满 k 个就整段弹掉
    stc = []
    cnt = []
    for c in s:
        if stc and stc[-1] == c:
            cnt[-1] += 1
            if cnt[-1] == k:
                stc.pop()
                cnt.pop()
        else:
            stc.append(c)
            cnt.append(1)
    out = ""
    for i in range(len(stc)):
        for t in range(cnt[i]):
            out += stc[i]
    return out`,
      idea: ["用两个栈同步记录：字符栈 + 该字符的连续次数栈。", "新字符与栈顶相同时次数加一；一旦达到 k 就把这一整段弹掉。", "弹掉后新相邻的字符由后续入栈自然处理；最后把栈内内容按次数展开。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "计数栈"
    },

    /* ================= 16. 连续相同字符压缩 ================= */
    {
      id: "stk-run-length-encode",
      title: "连续相同字符压缩",
      difficulty: "简单",
      fn: "run_length_encode",
      params: [["s", "string"]],
      ret: "string",
      cases: 64,
      intro: "给定一个只含小写字母的字符串 `s`，把每一段连续相同的字符压缩成「字符 + 这一段长度」的形式并按原顺序拼接。例如连续三个 a 写成 `a3`。空串返回空串。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母"],
      notes: ["\"aaabbc\" 有三段：a 连续 3 个、b 连续 2 个、c 连续 1 个，压缩成 \"a3b2c1\"。", "\"abc\" 每段长度都是 1，压缩成 \"a1b1c1\"。", "空串没有字符段，压缩后还是空串。"],
      gen: function (r, i) {
        return [r.str(r.int(0, 200), i % 2 ? "ab" : "abc")];
      },
      edges: [
        ["aaabbc"],
        ["abc"],
        [""],
        ["aaaa"],
        ["aabbaa"]
      ],
      cpp: `string run_length_encode(string& s) {
    // 两个栈同步记录「当前这一段」的字符与长度
    string stc;
    vector<int> cnt;
    for (char c : s) {
        if (!stc.empty() && stc.back() == c) {
            int v = cnt.back() + 1;
            cnt.pop_back();
            cnt.push_back(v);
        } else { stc.push_back(c); cnt.push_back(1); }
    }
    // 按「字符 + 长度」依次拼接
    string out;
    for (int i = 0; i < (int)stc.size(); i++) {
        out.push_back(stc[i]);
        string num = to_string(cnt[i]);
        for (char d : num) out.push_back(d);
    }
    return out;
}`,
      py: `def run_length_encode(s):
    # 栈记录当前字符段：stc 存字符，cnt 存这一段的长度
    stc = []
    cnt = []
    for c in s:
        if stc and stc[-1] == c:
            cnt[-1] += 1
        else:
            stc.append(c)
            cnt.append(1)
    out = ""
    for i in range(len(stc)):
        out += stc[i]
        out += str(cnt[i])
    return out`,
      idea: ["扫描字符串，用栈维护「当前这一段」：字符和它已出现的次数。", "字符变了就开新的一段，相同就累加次数。", "最后把每段写成字符 + 长度拼起来。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "计数栈"
    },

    /* ================= 17. 退格后的字符串 ================= */
    {
      id: "stk-backspace-string",
      title: "退格后的字符串",
      difficulty: "简单",
      fn: "backspace_string",
      params: [["s", "string"]],
      ret: "string",
      cases: 64,
      intro: "给定一个由小写字母和退格符 `#` 组成的字符串 `s`，模拟文本编辑器的退格：每遇到一个 `#` 就删掉它前面最近的一个字母；如果当前没有字母可删，这个 `#` 被忽略。返回最终文本。",
      constraints: ["0 <= s.length <= 200", "s 只含小写字母和 #"],
      notes: ["\"ab#c\"：b 被退格删掉，剩下 \"ac\"。", "\"a#b#c#\"：a、b、c 都被各自后面的 # 删掉，最终是空串。", "空串退格后还是空串。"],
      gen: function (r, i) {
        return [randomBackspaceString(r, r.int(0, 200))];
      },
      edges: [
        ["ab#c"],
        ["a#b#c#"],
        [""],
        ["abc##"],
        ["###"]
      ],
      cpp: `string backspace_string(string& s) {
    // 字母入栈；遇到 # 就弹掉栈顶（栈空时忽略）
    string st;
    for (char c : s) {
        if (c == '#') {
            if (!st.empty()) st.pop_back();
        } else {
            st.push_back(c);
        }
    }
    return st;
}`,
      py: `def backspace_string(s):
    # 列表当栈：字母入栈，# 弹掉栈顶
    st = []
    for c in s:
        if c == "#":
            if st:
                st.pop()
        else:
            st.append(c)
    out = ""
    for c in st:
        out += c
    return out`,
      idea: ["把已输入的内容放进栈。", "普通字母压栈；`#` 就是一次退格，弹掉栈顶；栈空时忽略。", "扫完之后栈里的内容就是最终文本。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "栈模拟"
    },

    /* ================= 18. 比较退格后的字符串 ================= */
    {
      id: "stk-backspace-compare",
      title: "比较退格后的字符串",
      difficulty: "简单",
      fn: "backspace_compare",
      params: [["s", "string"], ["t", "string"]],
      ret: "bool",
      cases: 64,
      intro: "给定两个由小写字母和退格符 `#` 组成的字符串 `s` 与 `t`。请分别模拟退格：每遇到一个 `#` 就删掉它前面最近的一个字母（没有字母可删时忽略）。判断两个字符串最终是否完全相同。",
      constraints: ["0 <= s.length, t.length <= 200", "两个串都只含小写字母和 #"],
      points: ["可以先用栈分别求出两个最终字符串，再比较。"],
      notes: ["\"ab#c\" 和 \"ad#c\" 退格后都变成 \"ac\"，相同。", "\"ab##\" 和 \"c#d#\" 退格后都是空串，相同。", "\"a#c\" 变成 \"c\"，而 \"b\" 还是 \"b\"，不相同。"],
      gen: function (r, i) {
        const mode = i % 3;
        if (mode === 0) {
          // 造两个退格后相同（甚至原样相同）的串
          const base = r.str(r.int(0, 40), "abc");
          return [base + "a#", base];
        }
        return [randomBackspaceString(r, r.int(0, 200)), randomBackspaceString(r, r.int(0, 200))];
      },
      edges: [
        ["ab#c", "ad#c"],
        ["ab##", "c#d#"],
        ["a#c", "b"],
        ["a", "a"],
        ["a##c", "#a#c"]
      ],
      cpp: `bool backspace_compare(string& s, string& t) {
    // 分别用栈模拟两个串的退格过程
    string a;
    for (char c : s) {
        if (c == '#') {
            if (!a.empty()) a.pop_back();
        } else {
            a.push_back(c);
        }
    }
    string b;
    for (char c : t) {
        if (c == '#') {
            if (!b.empty()) b.pop_back();
        } else {
            b.push_back(c);
        }
    }
    // 比较两个最终文本是否相同
    return a == b;
}`,
      py: `def _backspace_build(s):
    # 用栈模拟退格
    st = []
    for c in s:
        if c == "#":
            if st:
                st.pop()
        else:
            st.append(c)
    out = ""
    for c in st:
        out += c
    return out


def backspace_compare(s, t):
    # 两边分别求出退格后的文本，再比较
    return _backspace_build(s) == _backspace_build(t)`,
      idea: ["写一个辅助函数：用栈模拟一个字符串的退格过程。", "对 `s` 和 `t` 分别求出最终文本，然后比较是否相等。"],
      time: "O(n + m)",
      space: "O(n + m)",
      methodName: "栈模拟"
    },

    /* ================= 19. 用栈排序数组 ================= */
    {
      id: "stk-sort-stack",
      title: "用栈排序数组",
      difficulty: "中等",
      fn: "sort_with_stack",
      params: [["nums", "int[]"]],
      ret: "int[]",
      cases: 48,
      intro: "给定一个整数数组 `nums`。请你只用栈（压栈、弹栈、看栈顶）维护一个有序栈：栈顶始终是当前所有元素里的最小值。把所有元素依次处理后，再从栈顶弹到栈底，就得到升序数组。返回这个升序数组。",
      constraints: ["0 <= nums.length <= 200", "-1000 <= nums[i] <= 1000"],
      points: ["来一个新元素时，先把有序栈里比它小的元素临时挪到另一个栈，放好它再挪回来。"],
      notes: ["[3,1,2] 处理完后从栈顶弹到栈底是 [1,2,3]。", "空数组排序后还是空数组。", "只有一个元素时，结果是它自己。"],
      gen: function (r, i) {
        return [randomNumArray(r, i)];
      },
      edges: [
        [[3, 1, 2]],
        [[]],
        [[5]],
        [[-1, 0, -1]],
        [[2, 2, 1]]
      ],
      cpp: `vector<int> sort_with_stack(vector<int>& nums) {
    // 有序栈：栈顶始终是当前最小值
    vector<int> sorted;
    vector<int> temp;
    for (int x : nums) {
        // 比 x 小的元素先挪到临时栈，保证它们压在 x 上面
        while (!sorted.empty() && sorted.back() < x) {
            temp.push_back(sorted.back());
            sorted.pop_back();
        }
        sorted.push_back(x);
        while (!temp.empty()) {
            sorted.push_back(temp.back());
            temp.pop_back();
        }
    }
    // 从栈顶弹到栈底就是升序
    vector<int> ans;
    while (!sorted.empty()) {
        ans.push_back(sorted.back());
        sorted.pop_back();
    }
    return ans;
}`,
      py: `def sort_with_stack(nums):
    # 有序栈：栈顶始终是当前最小值
    sorted_st = []
    temp = []
    for x in nums:
        # 比 x 小的元素先挪走，保证它们最后压在 x 上面
        while sorted_st and sorted_st[-1] < x:
            temp.append(sorted_st.pop())
        sorted_st.append(x)
        while temp:
            sorted_st.append(temp.pop())
    ans = []
    while sorted_st:
        ans.append(sorted_st.pop())
    return ans`,
      idea: ["维护一个有序栈，约定栈顶是最小值。", "每来一个新元素 x，先把栈里比 x 小的元素临时挪到辅助栈，再把 x 压进去，最后把临时栈里的元素挪回来。", "全部处理完后从栈顶逐个弹出就是升序结果。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "辅助栈插入",
      challenge: "O(n log n)"
    },

    /* ================= 20. 后缀表达式求值 ================= */
    {
      id: "stk-eval-rpn",
      title: "后缀表达式求值",
      difficulty: "中等",
      fn: "eval_rpn",
      params: [["tokens", "string[]"]],
      ret: "int",
      cases: 48,
      intro: "给定一个后缀表达式（逆波兰表达式），`tokens` 里每个元素要么是一个整数（可能带负号），要么是 `+`、`-`、`*`、`/` 之一。请计算表达式的值。除法一律向 0 取整，保证除数为 0 的情况不出现，保证最终结果在 `int` 范围内。",
      constraints: ["1 <= tokens.length <= 40", "每个 token 是整数或 + - * / 之一", "保证表达式合法，结果在 int 范围内", "除法向 0 取整"],
      points: ["数字压栈；遇到运算符就弹出两个数，先弹出的是右操作数。"],
      notes: ["\"2 1 + 3 *\" 等价于 (2+1)*3 = 9。", "\"4 2 /\" 等于 2。", "单独一个 \"5\" 的值就是 5。"],
      gen: function (r, i) {
        return [exprPostorder(randomExprTree(r, 5), [])];
      },
      edges: [
        [["2", "1", "+", "3", "*"]],
        [["4", "2", "/"]],
        [["5"]],
        [["3", "4", "-"]],
        [["7", "2", "/"]],
        [["-3", "2", "/"]]
      ],
      cpp: `int eval_rpn(vector<string>& tokens) {
    // 数字入栈；遇到运算符弹出右、左两个操作数，算完再压回去
    vector<long long> st;
    for (int k = 0; k < (int)tokens.size(); k++) {
        string tk = tokens[k];
        if (tk.size() == 1 && (tk[0] == '+' || tk[0] == '-' || tk[0] == '*' || tk[0] == '/')) {
            long long b = st.back();
            st.pop_back();
            long long a = st.back();
            st.pop_back();
            long long v = 0;
            if (tk[0] == '+') v = a + b;
            else if (tk[0] == '-') v = a - b;
            else if (tk[0] == '*') v = a * b;
            else v = a / b;                      // C++ 的整数除法就是向 0 取整
            st.push_back(v);
        } else {
            // 解析可能带负号的整数
            long long x = 0, sign = 1;
            int i = 0;
            if (tk[0] == '-') { sign = -1; i = 1; }
            while (i < (int)tk.size()) {
                x = x * 10 + (tk[i] - '0');
                i++;
            }
            st.push_back(x * sign);
        }
    }
    return (int)st.back();
}`,
      py: `def eval_rpn(tokens):
    # 数字入栈；遇到运算符弹出右、左两个操作数
    st = []
    for tk in tokens:
        if len(tk) == 1 and tk in "+-*/":
            b = st.pop()
            a = st.pop()
            if tk == "+":
                st.append(a + b)
            elif tk == "-":
                st.append(a - b)
            elif tk == "*":
                st.append(a * b)
            else:
                # 除法向 0 取整，和 C++ 的整数除法保持一致
                q = abs(a) // abs(b)
                if (a < 0) != (b < 0):
                    q = -q
                st.append(q)
        else:
            st.append(int(tk))
    return st[-1]`,
      idea: ["后缀表达式没有优先级问题，从左往右扫即可。", "数字压栈；遇到运算符时弹出两个数（先弹出右操作数、后弹出左操作数），计算后压回。", "扫完后栈里只剩一个数，就是答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "栈求值"
    },

    /* ================= 21. 含括号表达式求值 ================= */
    {
      id: "stk-eval-infix",
      title: "含括号表达式求值",
      difficulty: "困难",
      fn: "eval_infix",
      params: [["expr", "string"]],
      ret: "int",
      cases: 48,
      intro: "给定一个由非负整数、`+`、`-`、`*`、`/` 和圆括号组成的表达式字符串 `expr`（不含空格）。请按正常的运算优先级和括号求值，除法一律向 0 取整。保证表达式合法、除数为 0 的情况不出现、结果在 `int` 范围内。",
      constraints: ["1 <= expr.length <= 60", "expr 只含数字、+ - * / 和括号", "保证表达式合法，结果在 int 范围内", "除法向 0 取整"],
      points: ["经典做法是「调度场算法」：用栈把中缀表达式转成后缀，再对后缀求值。", "乘除优先级高于加减；同优先级从左往右结合。"],
      notes: ["\"1+2*3\" 先算乘法，结果是 7。", "\"(1+2)*3\" 括号先算，结果是 9。", "\"10-4/3\" 中 4/3 向 0 取整得 1，结果是 9。"],
      gen: function (r, i) {
        return [exprInfixText(randomExprTree(r, 5))];
      },
      edges: [
        ["1+2*3"],
        ["(1+2)*3"],
        ["10-4/3"],
        ["2*(3+4)"],
        ["100/7"],
        ["1-2-3"],
        ["(1-2)*3"],
        ["6/(1-3)"]
      ],
      cpp: `int eval_infix(string& expr) {
    // 调度场算法：中缀 → 后缀（用运算符栈处理优先级和括号）
    vector<string> out;
    vector<char> ops;
    int i = 0, n = (int)expr.size();
    while (i < n) {
        char c = expr[i];
        if (c >= '0' && c <= '9') {
            long long v = 0;
            while (i < n && expr[i] >= '0' && expr[i] <= '9') {
                v = v * 10 + (expr[i] - '0');
                i++;
            }
            out.push_back(to_string(v));
            continue;
        }
        if (c == '(') {
            ops.push_back(c);
        } else if (c == ')') {
            while (!ops.empty() && ops.back() != '(') {
                string tk = "";
                tk.push_back(ops.back());
                out.push_back(tk);
                ops.pop_back();
            }
            ops.pop_back();
        } else {
            int p = (c == '+' || c == '-') ? 1 : 2;
            while (!ops.empty() && ops.back() != '(') {
                char top = ops.back();
                int tp = (top == '+' || top == '-') ? 1 : 2;
                if (tp < p) break;               // 栈顶优先级更低就停止
                string tk = "";
                tk.push_back(top);
                out.push_back(tk);
                ops.pop_back();
            }
            ops.push_back(c);
        }
        i++;
    }
    while (!ops.empty()) {
        string tk = "";
        tk.push_back(ops.back());
        out.push_back(tk);
        ops.pop_back();
    }
    // 后缀表达式求值
    vector<long long> st;
    for (int k = 0; k < (int)out.size(); k++) {
        string tk = out[k];
        if (tk.size() == 1 && (tk[0] < '0' || tk[0] > '9')) {
            long long b = st.back();
            st.pop_back();
            long long a = st.back();
            st.pop_back();
            long long v = 0;
            if (tk[0] == '+') v = a + b;
            else if (tk[0] == '-') v = a - b;
            else if (tk[0] == '*') v = a * b;
            else v = a / b;
            st.push_back(v);
        } else {
            long long v = 0;
            for (int j = 0; j < (int)tk.size(); j++) v = v * 10 + (tk[j] - '0');
            st.push_back(v);
        }
    }
    return (int)st.back();
}`,
      py: `def eval_infix(expr):
    # 第一步：调度场算法，中缀表达式转后缀表达式
    out = []
    ops = []
    i = 0
    n = len(expr)
    while i < n:
        c = expr[i]
        if c.isdigit():
            v = 0
            while i < n and expr[i].isdigit():
                v = v * 10 + int(expr[i])
                i += 1
            out.append(str(v))
            continue
        if c == "(":
            ops.append(c)
        elif c == ")":
            while ops and ops[-1] != "(":
                out.append(ops.pop())
            ops.pop()
        else:
            p = 1 if (c == "+" or c == "-") else 2
            while ops and ops[-1] != "(":
                top = ops[-1]
                tp = 1 if (top == "+" or top == "-") else 2
                if tp < p:
                    break
                out.append(ops.pop())
            ops.append(c)
        i += 1
    while ops:
        out.append(ops.pop())
    # 第二步：后缀表达式求值
    st = []
    for tk in out:
        if len(tk) == 1 and (tk[0] < "0" or tk[0] > "9"):
            b = st.pop()
            a = st.pop()
            if tk == "+":
                st.append(a + b)
            elif tk == "-":
                st.append(a - b)
            elif tk == "*":
                st.append(a * b)
            else:
                q = abs(a) // abs(b)
                if (a < 0) != (b < 0):
                    q = -q
                st.append(q)
        else:
            st.append(int(tk))
    return st[-1]`,
      idea: ["第一步用调度场算法把中缀写成后缀：数字直接输出，左括号入运算符栈，右括号把栈内运算符弹到左括号为止。", "普通运算符入栈前，先把栈顶优先级不更低的运算符弹出去，保证同优先级从左到右。", "第二步对后缀表达式用数字栈求值，遇到运算符弹两个数计算再压回。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "调度场算法"
    },

    /* ================= 22. 前缀表达式求值 ================= */
    {
      id: "stk-eval-prefix",
      title: "前缀表达式求值",
      difficulty: "中等",
      fn: "eval_prefix",
      params: [["tokens", "string[]"]],
      ret: "int",
      cases: 48,
      intro: "给定一个前缀表达式（波兰表达式），`tokens` 里每个元素要么是一个正整数，要么是 `+`、`-`、`*`、`/` 之一，运算符写在两个操作数的前面。请计算表达式的值。除法一律向 0 取整，保证表达式合法且结果在 `int` 范围内。",
      constraints: ["1 <= tokens.length <= 40", "每个 token 是正整数或 + - * / 之一", "保证表达式合法，结果在 int 范围内", "除法向 0 取整"],
      points: ["从右往左扫，就变成了「后缀表达式求值」的同款问题。"],
      notes: ["\"+ 2 3\" 等于 5。", "\"* + 1 2 3\" 等价于 (1+2)*3 = 9。", "\"- 10 4\" 等于 6。"],
      gen: function (r, i) {
        return [exprPreorder(randomExprTree(r, 5), [])];
      },
      edges: [
        [["+", "2", "3"]],
        [["*", "+", "1", "2", "3"]],
        [["-", "10", "4"]],
        [["/", "7", "2"]],
        [["-", "3", "4"]]
      ],
      cpp: `int eval_prefix(vector<string>& tokens) {
    // 从右往左扫：数字入栈，遇到运算符弹出「左、右」两个操作数
    vector<long long> st;
    for (int k = (int)tokens.size() - 1; k >= 0; k--) {
        string tk = tokens[k];
        if (tk.size() == 1 && (tk[0] == '+' || tk[0] == '-' || tk[0] == '*' || tk[0] == '/')) {
            long long a = st.back();             // 先弹出的在这里是左操作数
            st.pop_back();
            long long b = st.back();             // 后弹出的是右操作数
            st.pop_back();
            long long v = 0;
            if (tk[0] == '+') v = a + b;
            else if (tk[0] == '-') v = a - b;
            else if (tk[0] == '*') v = a * b;
            else v = a / b;
            st.push_back(v);
        } else {
            long long x = 0;
            for (int i = 0; i < (int)tk.size(); i++) x = x * 10 + (tk[i] - '0');
            st.push_back(x);
        }
    }
    return (int)st.back();
}`,
      py: `def eval_prefix(tokens):
    # 从右往左扫：数字入栈，遇到运算符弹出左、右两个操作数
    st = []
    for idx in range(len(tokens) - 1, -1, -1):
        tk = tokens[idx]
        if len(tk) == 1 and tk in "+-*/":
            a = st.pop()                         # 先弹出的是左操作数
            b = st.pop()                         # 后弹出的是右操作数
            if tk == "+":
                st.append(a + b)
            elif tk == "-":
                st.append(a - b)
            elif tk == "*":
                st.append(a * b)
            else:
                q = abs(a) // abs(b)
                if (a < 0) != (b < 0):
                    q = -q
                st.append(q)
        else:
            st.append(int(tk))
    return st[-1]`,
      idea: ["前缀表达式从右往左读，运算顺序就变成了后缀式的样子。", "数字压栈；遇到运算符时弹出两个数：先弹出的是左操作数，后弹出的是右操作数。", "计算完压回栈里，最后栈中剩下的数就是答案。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "栈求值"
    },

    /* ================= 23. 直方图最大矩形面积 ================= */
    {
      id: "stk-largest-rectangle",
      title: "直方图最大矩形面积",
      difficulty: "困难",
      fn: "largest_rectangle_area",
      params: [["heights", "int[]"]],
      ret: "int",
      cases: 48,
      intro: "给定一个非负整数数组 `heights`，它表示一个直方图：第 i 根柱子的高度是 `heights[i]`、宽度都是 1。请找出这个直方图内部能画出的**面积最大的矩形**，返回它的面积。",
      constraints: ["1 <= heights.length <= 200", "0 <= heights[i] <= 1000"],
      points: ["单调递增栈：某根柱子被弹出时，它左右两侧第一个比它矮的位置都已经确定。", "在数组末尾想象一根高度为 0 的柱子，可以保证所有柱子最后都被弹出。"],
      notes: ["[2,1,5,6,2,3] 的最大矩形是高度 5、宽 2 的那一个，面积 10。", "两根高度 2、4 的柱子，最大矩形是高度 2、宽 2，面积 4。", "只有一根高度 1 的柱子，最大矩形面积是 1。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const mode = i % 5;
        if (mode === 0) return [r.arr(n, 0, 1000)];
        if (mode === 1) return [r.arr(n, 0, 10)];
        if (mode === 2) {
          const a = r.arr(n, 0, 1000);
          a.sort(function (x, y) { return x - y; });
          return [a];
        }
        if (mode === 3) {
          const a = r.arr(n, 0, 1000);
          a.sort(function (x, y) { return y - x; });
          return [a];
        }
        return [r.arr(n, 0, 0)];
      },
      edges: [
        [[2, 1, 5, 6, 2, 3]],
        [[2, 4]],
        [[1]],
        [[0, 0, 0]],
        [[6, 2, 5, 4, 5, 1, 6]]
      ],
      cpp: `int largest_rectangle_area(vector<int>& heights) {
    // 单调递增栈存下标；某根柱子被弹出时，左右边界都已经确定
    int n = (int)heights.size();
    vector<int> st;
    int best = 0;
    for (int i = 0; i <= n; i++) {
        int cur = (i < n) ? heights[i] : 0;      // 末尾补一根高度 0 的虚拟柱子
        while (!st.empty() && heights[st.back()] >= cur) {
            int h = heights[st.back()];
            st.pop_back();
            int left = st.empty() ? -1 : st.back();
            int area = h * (i - left - 1);
            if (area > best) best = area;
        }
        if (i < n) st.push_back(i);
    }
    return best;
}`,
      py: `def largest_rectangle_area(heights):
    # 单调递增栈存下标，末尾补一根高度 0 的虚拟柱子
    n = len(heights)
    st = []
    best = 0
    for i in range(n + 1):
        cur = heights[i] if i < n else 0
        while st and heights[st[-1]] >= cur:
            h = heights[st.pop()]
            left = st[-1] if st else -1
            area = h * (i - left - 1)
            if area > best:
                best = area
        if i < n:
            st.append(i)
    return best`,
      idea: ["维护一个高度单调递增的下标栈。", "遇到更矮的柱子时，不断弹出栈顶：被弹出的柱子此时左右第一个更矮的位置都已确定，宽度就能算出来。", "在末尾追加一根高度 0 的柱子，让所有柱子都被弹出并结算一次。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "单调栈",
      challenge: "O(n^2)"
    },

    /* ================= 24. 全 1 矩形最大面积 ================= */
    {
      id: "stk-maximal-rectangle",
      title: "全 1 矩形最大面积",
      difficulty: "困难",
      fn: "maximal_rectangle",
      params: [["mat", "int[][]"]],
      ret: "int",
      cases: 40,
      intro: "给定一个只含 `0` 和 `1` 的二进制矩阵 `mat`，请找出其中面积最大的、只包含 `1` 的矩形，返回它的面积。矩形必须由矩阵中连续的若干行与若干列组成。",
      constraints: ["1 <= rows, cols <= 12", "mat[i][j] 只可能是 0 或 1"],
      points: ["逐行把「以当前行为底、往上连续 1 的个数」看成直方图的高度。", "每一行都套一次「直方图最大矩形」的单调栈算法。"],
      notes: ["示例矩阵的最大全 1 矩形面积是 6。", "全 0 矩阵没有全 1 矩形，面积是 0。", "只有单个 1 的矩阵，面积是 1。"],
      gen: function (r, i) {
        const rows = r.int(1, 12), cols = r.int(1, 12);
        const mode = i % 4;
        if (mode === 0) return [r.matrix(rows, cols, 0, 1)];
        if (mode === 1) return [r.matrix(rows, cols, 1, 1)];
        if (mode === 2) return [r.matrix(rows, cols, 0, 0)];
        const m = r.matrix(rows, cols, 0, 3);
        for (let a = 0; a < rows; a++) for (let b = 0; b < cols; b++) m[a][b] = m[a][b] > 0 ? 1 : 0;
        return [m];
      },
      edges: [
        [[[1, 0, 1, 0, 0], [1, 0, 1, 1, 1], [1, 1, 1, 1, 1], [1, 0, 0, 1, 0]]],
        [[[0]]],
        [[[1]]],
        [[[1, 1], [1, 1]]],
        [[[0, 1, 0], [1, 1, 1], [0, 1, 0]]]
      ],
      cpp: `int miao_largest_rect(vector<int>& h) {
    // 直方图最大矩形：单调递增栈 + 末尾虚拟 0 高度柱子
    int n = (int)h.size();
    vector<int> st;
    int best = 0;
    for (int i = 0; i <= n; i++) {
        int cur = (i < n) ? h[i] : 0;
        while (!st.empty() && h[st.back()] >= cur) {
            int height = h[st.back()];
            st.pop_back();
            int left = st.empty() ? -1 : st.back();
            int area = height * (i - left - 1);
            if (area > best) best = area;
        }
        if (i < n) st.push_back(i);
    }
    return best;
}

int maximal_rectangle(vector<vector<int>>& mat) {
    // 逐行更新「以当前行为底向上连续 1 的高度」，每行转成一次直方图问题
    int rows = (int)mat.size();
    int cols = (int)mat[0].size();
    vector<int> heights(cols, 0);
    int best = 0;
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (mat[i][j] == 1) heights[j]++;
            else heights[j] = 0;
        }
        int cur = miao_largest_rect(heights);
        if (cur > best) best = cur;
    }
    return best;
}`,
      py: `def _largest_rect(h):
    # 直方图最大矩形：单调递增栈，末尾补虚拟 0 高度
    n = len(h)
    st = []
    best = 0
    for i in range(n + 1):
        cur = h[i] if i < n else 0
        while st and h[st[-1]] >= cur:
            height = h[st.pop()]
            left = st[-1] if st else -1
            area = height * (i - left - 1)
            if area > best:
                best = area
        if i < n:
            st.append(i)
    return best


def maximal_rectangle(mat):
    # 逐行把矩阵压成直方图，每行调用一次直方图最大矩形
    cols = len(mat[0])
    heights = [0] * cols
    best = 0
    for row in mat:
        for j in range(cols):
            if row[j] == 1:
                heights[j] += 1
            else:
                heights[j] = 0
        cur = _largest_rect(heights)
        if cur > best:
            best = cur
    return best`,
      idea: ["单独看某一行时，「以这一行为底、向上连续 1 的个数」可以当作一根柱子的高度。", "把每一行都换算成一个直方图，再用「直方图最大矩形」的单调栈方法求面积。", "所有行结果取最大值就是整个矩阵的答案。"],
      time: "O(rows * cols)",
      space: "O(cols)",
      methodName: "逐行直方图",
      challenge: "O(rows * cols^2)"
    },

    /* ================= 25. 批量出栈后的最小值 ================= */
    {
      id: "stk-min-after-pops",
      title: "批量出栈后的最小值",
      difficulty: "简单",
      fn: "min_after_pops",
      params: [["nums", "int[]"], ["pops", "int[]"]],
      ret: "int[]",
      cases: 48,
      intro: "一个栈从栈底到栈顶依次放着 `nums` 里的元素。按顺序处理 `pops`：`pops[k]` 表示第 k 次查询前先从栈顶连续弹出这么多个元素（保证累计弹出数不超过栈内元素个数减一，即栈永远不会被弹空）。请返回每次弹出后栈中剩余元素的最小值。",
      constraints: ["1 <= nums.length <= 200", "1 <= pops.length <= 30", "0 <= pops[k] 且累计弹出数 <= nums.length - 1", "-10^9 <= nums[i] <= 10^9"],
      points: ["从栈顶弹出元素只会留下栈底开始的一段前缀，所以答案就是这段前缀的最小值。"],
      notes: ["栈 [5,3,8,2]（2 在栈顶）：弹 1 个后剩 [5,3,8]，最小值是 3；再弹 2 个后剩 [5]，最小值是 5。", "弹出 0 个后剩余最小值就是整个栈的最小值 2。", "栈里只有一个 7，弹 0 个后最小值还是 7。"],
      gen: function (r, i) {
        const n = r.int(1, 200);
        const nums = r.arr(n, -1000, 1000);
        const q = r.int(1, 30);
        const pops = [];
        let remaining = n - 1;
        for (let k = 0; k < q; k++) {
          const p = r.int(0, remaining);
          pops.push(p);
          remaining -= p;
        }
        return [nums, pops];
      },
      edges: [
        [[5, 3, 8, 2], [1, 2]],
        [[5, 3, 8, 2], [0, 0]],
        [[7], [0]],
        [[-1, -5, 2], [1, 1]]
      ],
      cpp: `vector<int> min_after_pops(vector<int>& nums, vector<int>& pops) {
    // 先算前缀最小值：弹出栈顶后剩下的就是一段前缀
    int n = (int)nums.size();
    vector<int> pre(n);
    int cur = nums[0];
    for (int i = 0; i < n; i++) {
        if (nums[i] < cur) cur = nums[i];
        pre[i] = cur;
    }
    vector<int> ans;
    int total = 0;
    for (int k = 0; k < (int)pops.size(); k++) {
        total += pops[k];
        ans.push_back(pre[n - 1 - total]);
    }
    return ans;
}`,
      py: `def min_after_pops(nums, pops):
    # 前缀最小值数组：弹出若干栈顶后，剩下的就是一段前缀
    n = len(nums)
    pre = [0] * n
    cur = nums[0]
    for i in range(n):
        if nums[i] < cur:
            cur = nums[i]
        pre[i] = cur
    ans = []
    total = 0
    for p in pops:
        total += p
        ans.append(pre[n - 1 - total])
    return ans`,
      idea: ["栈只能从栈顶弹出，所以任意时刻栈里剩下的永远是 `nums` 的一段前缀。", "预处理前缀最小值：`pre[i]` 表示前 i+1 个元素的最小值。", "累计弹出总数 total 后，剩余前缀的末位下标是 `n-1-total`，查表即得。"],
      time: "O(n + q)",
      space: "O(n)",
      methodName: "前缀最小值"
    }
  ]
};
