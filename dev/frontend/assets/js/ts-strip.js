/* 喵站 · TypeScript → JavaScript 类型擦除（站内转译，零依赖）
 *
 * 为什么要有它：站点的 JavaScript 是浏览器原生跑的，TypeScript 只比它多了「类型」这一层，
 * 而类型在运行前就该被擦掉。这里做的就是把类型标注删干净，剩下的就是合法 JS ——
 * 不引入 7 MB 的 tsc，也不指望 Monaco 的 TS 服务（vendor 里只有高亮，没有编译器）。
 *
 * 只删这几种，别的一概不碰：
 *   interface X { ... } / type X = ...;            整条声明删掉
 *   function f<T>(...)                             泛型参数删掉
 *   (a: T, b?: U)                                  参数类型与可选问号删掉
 *   (...): R { / =>                                返回类型删掉
 *   const x: T = ...                               变量类型删掉
 *   expr as T                                      断言删掉
 *   new Map<K, V>() 这类构造泛型                    实参列表前的 <...> 删掉
 * 字符串、模板串、注释里的内容一个字都不动；三元的 `? :` 也不当成类型。
 *
 * 入口：MIAO_TS_STRIP.run(src) → { code, error }
 *   认不出的写法不会硬删，原样留着交给 JS 解析器报错；error 只在明显残缺时给。
 */
(function (root) {
  "use strict";

  function isIdStart(c) { return /[A-Za-z_$]/.test(c); }
  function isIdPart(c) { return /[A-Za-z0-9_$]/.test(c); }

  /* 扫一遍源码，把字符串 / 注释 / 模板串的区间标出来，后面所有规则都绕开它们 */
  function protectedRanges(s) {
    var n = s.length, i = 0, out = [];
    while (i < n) {
      var c = s.charAt(i), d = s.charAt(i + 1);
      if (c === "/" && d === "/") {
        var e = s.indexOf("\n", i); e = e < 0 ? n : e;
        out.push([i, e]); i = e; continue;
      }
      if (c === "/" && d === "*") {
        var e2 = s.indexOf("*/", i + 2); e2 = e2 < 0 ? n : e2 + 2;
        out.push([i, e2]); i = e2; continue;
      }
      if (c === '"' || c === "'" || c === "`") {
        var q = c, j = i + 1;
        while (j < n) {
          if (s.charAt(j) === "\\") { j += 2; continue; }
          if (s.charAt(j) === q) { j++; break; }
          j++;
        }
        out.push([i, j]); i = j; continue;
      }
      i++;
    }
    return out;
  }
  function inProtected(ranges, pos) {
    for (var i = 0; i < ranges.length; i++) if (pos >= ranges[i][0] && pos < ranges[i][1]) return true;
    return false;
  }

  function stripTypes(src) {
    var s = String(src == null ? "" : src);
    var prot = protectedRanges(s);
    var cuts = [];
    function cut(a, b) { if (a < b) cuts.push([a, b]); }
    function isSpace(ch) { return ch === " " || ch === "\t" || ch === "\n" || ch === "\r"; }

    /* 从 from 开始跳过一个类型：括号/尖括号/中括号都配对，遇到 depth 0 的 stop 字符停 */
    function skipType(from, stops) {
      var i = from, depth = 0;
      while (i < s.length) {
        if (inProtected(prot, i)) { i++; continue; }
        var c = s.charAt(i);
        if (depth === 0) {
          for (var k = 0; k < stops.length; k++) if (s.startsWith(stops[k], i)) return i;
        }
        if (c === "<" || c === "[" || c === "(" || c === "{") { depth++; i++; continue; }
        if (c === ">" || c === "]" || c === ")" || c === "}") {
          if (depth === 0) return i;                       /* 结构的收尾不算类型的收尾 */
          depth--; i++; continue;
        }
        i++;
      }
      return i;
    }
    function skipWs(i) { while (i < s.length && isSpace(s.charAt(i))) i++; return i; }

    /* 参数表：( ... ) —— 把每个 depth 0 的 `?: 类型` 删掉 */
    function cleanParams(open, close) {
      var i = open + 1, depth = 0, ternary = 0;
      while (i < close) {
        if (inProtected(prot, i)) { i++; continue; }
        var c = s.charAt(i);
        if (c === "(" || c === "[" || c === "{" || c === "<") depth++;
        else if (c === ")" || c === "]" || c === "}" || c === ">") depth--;
        else if (c === "?") {
          if (s.charAt(i + 1) === ":" || s.charAt(i + 1) === ".") { i++; continue; }   /* ?. 与 ?? 不算 */
          if (s.charAt(i + 1) === "?") { i += 2; continue; }
          ternary++;
        } else if (c === ":" && depth === 0) {
          if (ternary > 0) { ternary--; i++; continue; }     /* 三元里的冒号 */
          var end = skipType(i + 1, [",", ")"]);
          cut(i, end);
          i = end;
          continue;
        }
        i++;
      }
      if (depth !== 0) return "参数表括号没配平";
      return null;
    }
    function matchingClose(open) {
      var i = open, depth = 0;
      var openCh = s.charAt(open), closeCh = openCh === "(" ? ")" : openCh === "{" ? "}" : "]";
      while (i < s.length) {
        if (inProtected(prot, i)) { i++; continue; }
        var c = s.charAt(i);
        if (c === openCh) depth++;
        else if (c === closeCh) { depth--; if (!depth) return i; }
        i++;
      }
      return -1;
    }

    /* 1. interface / type 声明整条删掉 */
    var reDecl = /(^|[;{}\n])[ \t]*(interface|type)\s+[A-Za-z_$][\w$]*/g, m;
    while ((m = reDecl.exec(s))) {
      var at = m.index + m[1].length;
      if (inProtected(prot, at)) continue;
      if (m[2] === "interface") {
        var brace = s.indexOf("{", at);
        if (brace < 0) continue;
        var endB = matchingClose(brace);
        if (endB < 0) return { code: s, error: "interface 的花括号没配平" };
        var after = skipWs(endB + 1);
        if (s.charAt(after) === ";") after++;
        cut(at, after);
      } else {
        var semi = s.indexOf(";", at);
        if (semi < 0) return { code: s, error: "type 声明缺分号" };
        cut(at, semi + 1);
      }
    }

    /* 2. function 名字后面的泛型参数 + 参数表 + 返回类型 */
    var reFn = /\bfunction\b\s*[A-Za-z_$][\w$]*\s*/g;
    while ((m = reFn.exec(s))) {
      var p = m.index + m[0].length;
      if (inProtected(prot, m.index)) continue;
      if (s.charAt(p) === "<") {
        var gt = skipType(p + 1, [">"]);
        if (s.charAt(gt) === ">") { cut(p, gt + 1); p = gt + 1; }
      }
      p = skipWs(p);
      if (s.charAt(p) !== "(") continue;
      var close = matchingClose(p);
      if (close < 0) return { code: s, error: "函数参数括号没配平" };
      var err = cleanParams(p, close);
      if (err) return { code: s, error: err };
      var q = skipWs(close + 1);
      if (s.charAt(q) === ":" && s.charAt(q + 1) !== ":") {
        var rend = skipType(q + 1, ["{", "=>"]);
        cut(q, rend);
      }
    }

    /* 3. 箭头函数的参数表与返回类型 */
    var reArrow = /=>/g;
    while ((m = reArrow.exec(s))) {
      if (inProtected(prot, m.index)) continue;
      var back = m.index - 1;
      while (back >= 0 && isSpace(s.charAt(back))) back--;
      if (s.charAt(back) !== ")") {
        /* 箭头函数带返回类型：(a: T): R => —— 先把 `: R` 找出来删掉 */
        var colon2 = -1, d2 = 0;
        for (var b = back; b >= 0; b--) {
          if (inProtected(prot, b)) continue;
          var bc = s.charAt(b);
          if (bc === ">" || bc === "]" || bc === "}") d2++;
          else if (bc === "<" || bc === "[" || bc === "{") { if (d2) d2--; else break; }
          else if (bc === ":" && d2 === 0) { colon2 = b; break; }
          else if (d2 === 0 && (bc === ";" || bc === "{" || bc === "(" || bc === ",")) break;
        }
        if (colon2 < 0) continue;
        cut(colon2, back + 1);
        back = colon2 - 1;
        while (back >= 0 && isSpace(s.charAt(back))) back--;
      }
      if (s.charAt(back) !== ")") continue;
      /* 往回找配对的 ( */
      var depth = 0, open = -1;
      for (var k = back; k >= 0; k--) {
        if (inProtected(prot, k)) continue;
        var ch = s.charAt(k);
        if (ch === ")") depth++;
        else if (ch === "(") { depth--; if (!depth) { open = k; break; } }
      }
      if (open < 0) continue;
      var err2 = cleanParams(open, back);
      if (err2) return { code: s, error: err2 };
      /* 箭头函数的返回类型长在 `)` 与 `=>` 之间：(a: T): R => */
      var after = skipWs(back + 1);
      if (s.charAt(after) === ":" && s.charAt(after + 1) !== ":") {
        var rend = skipType(after + 1, ["=>", "{", ";", ")", ","]);
        cut(after, rend);
      }
    }

    /* 4. const / let / var 名字后面的类型 */
    var reVar = /\b(const|let|var)\s+[A-Za-z_$][\w$]*\s*:/g;
    while ((m = reVar.exec(s))) {
      if (inProtected(prot, m.index)) continue;
      var colon = m.index + m[0].length - 1;
      var vend = skipType(colon + 1, ["=", ";", ",", ")", "]"]);
      cut(colon, vend);
    }

    /* 5. expr as Type */
    var reAs = /\bas\s+[A-Za-z_$][\w$]*(?:\s*<[^;=(){}]*>)?(?:\[\])*/g;
    while ((m = reAs.exec(s))) {
      if (inProtected(prot, m.index)) continue;
      var prev = m.index - 1;
      while (prev >= 0 && isSpace(s.charAt(prev))) prev--;
      if (prev >= 0 && !/[)\]\w$.'"`]/.test(s.charAt(prev))) continue;   /* 前面不是表达式结尾就当普通名字 */
      cut(m.index, m.index + m[0].length);
    }

    /* 6. new Map<K, V>() / new Set<T>() 这类构造泛型 */
    var reCtor = /\bnew\s+(Map|Set|Array|Promise|WeakMap|WeakSet|Object)\s*<[^;(){}]*>/g;
    while ((m = reCtor.exec(s))) {
      if (inProtected(prot, m.index)) continue;
      var a = m.index + m[0].indexOf("<"), b = m.index + m[0].length;
      cut(a, b);
    }

    /* 7. 非空断言 x! / f()! —— 只在后面紧跟 . ; , ) ] 时删，!= 与 !== 不碰 */
    var reBang = /([)\]$\w])!(?=[.;,\]):])/g;
    while ((m = reBang.exec(s))) {
      if (inProtected(prot, m.index + 1)) continue;
      cut(m.index + m[0].length - 1, m.index + m[0].length);
    }

    /* 应用删除区间（倒序，互不重叠） */
    cuts.sort(function (x, y) { return y[0] - x[0]; });
    var out = s;
    for (var ci = 0; ci < cuts.length; ci++) {
      if (ci && cuts[ci][1] > cuts[ci - 1][0]) continue;                 /* 重叠就跳过，别删坏 */
      out = out.slice(0, cuts[ci][0]) + out.slice(cuts[ci][1]);
    }
    return { code: out, error: null };
  }

  function run(src) {
    try { return stripTypes(src); }
    catch (e) { return { code: String(src == null ? "" : src), error: String(e && e.message || e) }; }
  }

  root.MIAO_TS_STRIP = { run: run, strip: stripTypes };
  if (typeof module === "object" && module.exports) module.exports = root.MIAO_TS_STRIP;
})(typeof window !== "undefined" ? window : globalThis);
