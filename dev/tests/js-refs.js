/* 喵站 · 算法题库的 JavaScript 参考解（回归测试用，界面不展示）
 *
 * 与 Python（algo-exam-data.js 的 reference）和 C++（cpp-refs.js）共用同一批用例与期望值。
 * TypeScript 的参考解直接复用这一份：合法 JS 就是合法 TS，擦掉类型之后两条路完全相同，
 * 这样 TS 的「参考解能过」验的正是 ts-strip.js 的转译链，而不是另写一份解。
 */
module.exports = {
  "two-sum": [
    "function two_sum(nums, target) {",
    "    const seen = new Map();",
    "    for (let i = 0; i < nums.length; i++) {",
    "        const need = target - nums[i];",
    "        if (seen.has(need)) return [seen.get(need), i];",
    "        seen.set(nums[i], i);",
    "    }",
    "    return [];",
    "}"
  ].join("\n"),

  "palindrome-number": [
    "function is_palindrome(x) {",
    "    if (x < 0) return false;",
    "    const s = String(x);",
    "    return s === s.split('').reverse().join('');",
    "}"
  ].join("\n"),

  "valid-parentheses": [
    "function is_valid(s) {",
    "    const st = [];",
    "    const pair = { ')': '(', ']': '[', '}': '{' };",
    "    for (const c of s) {",
    "        if (c === '(' || c === '[' || c === '{') { st.push(c); continue; }",
    "        if (!st.length || st.pop() !== pair[c]) return false;",
    "    }",
    "    return st.length === 0;",
    "}"
  ].join("\n"),

  "merge-sorted-array": [
    "function merge_sorted(a, b) {",
    "    const out = [];",
    "    let i = 0, j = 0;",
    "    while (i < a.length && j < b.length) {",
    "        if (a[i] <= b[j]) out.push(a[i++]);",
    "        else out.push(b[j++]);",
    "    }",
    "    while (i < a.length) out.push(a[i++]);",
    "    while (j < b.length) out.push(b[j++]);",
    "    return out;",
    "}"
  ].join("\n"),

  "binary-search": [
    "function binary_search(nums, target) {",
    "    let lo = 0, hi = nums.length - 1;",
    "    while (lo <= hi) {",
    "        const mid = (lo + hi) >> 1;",
    "        if (nums[mid] === target) return mid;",
    "        if (nums[mid] < target) lo = mid + 1;",
    "        else hi = mid - 1;",
    "    }",
    "    return -1;",
    "}"
  ].join("\n"),

  "climb-stairs": [
    "function climb_stairs(n) {",
    "    if (n <= 2) return n;",
    "    let a = 1, b = 2;",
    "    for (let i = 3; i <= n; i++) {",
    "        const c = a + b;",
    "        a = b;",
    "        b = c;",
    "    }",
    "    return b;",
    "}"
  ].join("\n"),

  "max-subarray": [
    "function max_subarray(nums) {",
    "    let best = nums[0], cur = nums[0];",
    "    for (let i = 1; i < nums.length; i++) {",
    "        cur = Math.max(nums[i], cur + nums[i]);",
    "        best = Math.max(best, cur);",
    "    }",
    "    return best;",
    "}"
  ].join("\n"),

  "longest-substring": [
    "function length_of_longest_substring(s) {",
    "    const last = new Array(128).fill(-1);",
    "    let best = 0, start = 0;",
    "    for (let i = 0; i < s.length; i++) {",
    "        const c = s.charCodeAt(i);",
    "        if (last[c] >= start) start = last[c] + 1;",
    "        last[c] = i;",
    "        best = Math.max(best, i - start + 1);",
    "    }",
    "    return best;",
    "}"
  ].join("\n"),

  "search-insert": [
    "function search_insert(nums, target) {",
    "    let lo = 0, hi = nums.length;",
    "    while (lo < hi) {",
    "        const mid = (lo + hi) >> 1;",
    "        if (nums[mid] < target) lo = mid + 1;",
    "        else hi = mid;",
    "    }",
    "    return lo;",
    "}"
  ].join("\n"),

  "move-zeroes": [
    "function move_zeroes(nums) {",
    "    const out = [];",
    "    let zeros = 0;",
    "    for (const x of nums) {",
    "        if (x === 0) zeros++;",
    "        else out.push(x);",
    "    }",
    "    for (let i = 0; i < zeros; i++) out.push(0);",
    "    return out;",
    "}"
  ].join("\n"),

  "merge-intervals": [
    "function merge_intervals(intervals) {",
    "    if (!intervals.length) return [];",
    "    const sorted = intervals.slice().sort((a, b) => a[0] - b[0]);",
    "    const out = [sorted[0].slice()];",
    "    for (let i = 1; i < sorted.length; i++) {",
    "        const cur = sorted[i], last = out[out.length - 1];",
    "        if (cur[0] <= last[1]) last[1] = Math.max(last[1], cur[1]);",
    "        else out.push(cur.slice());",
    "    }",
    "    return out;",
    "}"
  ].join("\n"),

  "trapping-rain-water": [
    "function trap(height) {",
    "    const n = height.length;",
    "    if (!n) return 0;",
    "    const left = new Array(n).fill(0), right = new Array(n).fill(0);",
    "    left[0] = height[0];",
    "    for (let i = 1; i < n; i++) left[i] = Math.max(left[i - 1], height[i]);",
    "    right[n - 1] = height[n - 1];",
    "    for (let i = n - 2; i >= 0; i--) right[i] = Math.max(right[i + 1], height[i]);",
    "    let ans = 0;",
    "    for (let i = 0; i < n; i++) ans += Math.min(left[i], right[i]) - height[i];",
    "    return ans;",
    "}"
  ].join("\n"),

  "longest-valid-parentheses": [
    "function longest_valid_parentheses(s) {",
    "    const st = [-1];",
    "    let best = 0;",
    "    for (let i = 0; i < s.length; i++) {",
    "        if (s[i] === '(') { st.push(i); continue; }",
    "        st.pop();",
    "        if (!st.length) st.push(i);",
    "        else best = Math.max(best, i - st[st.length - 1]);",
    "    }",
    "    return best;",
    "}"
  ].join("\n")
};
