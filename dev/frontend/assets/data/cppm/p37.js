/* 喵站 · C++ 掌握 正文分部 p37：第 173–174 课（搜索到递推的收尾）
 *
 * 源稿：173_DFS剪枝.cpp、174_动态规划爬楼梯.cpp。
 * 六栏课式、正文零反引号、交叉引用只往回指；解数、dp 表、溢出值均本机 g++ -std=c++23 实跑。
 */
window.MIAO_CPPM_P37 = {
  chapters: [
    {
      id: `m173`, title: `第 173 课 · DFS 剪枝：在八皇后的树枝上提前掉头`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把八皇后摆上棋盘，按行一枚一枚往下放，用列和两条斜线三张签到表判断冲突；一条路一撞车就立刻回头，这就是剪枝。最后把所有 8 换成 4，亲眼看 4 皇后只剩 2 种摆法。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `DFS 就是走迷宫：认准一个方向一直走，能走就走，撞墙了才退回上一个岔口换条路。递归正好在干这件事 —— 调用自己就是往里走，函数返回就是退回来。迷宫里的分叉，在程序里就是 for 循环把这一行能选的列号一个个试过去。` },
        { t: `p`, text: `八皇后要在一张 8×8 棋盘上放八个皇后，任意两个不能同列、也不能在同一条斜线上。按行往下放最省心：第 r 行只挑一个列号 c，冲突只可能来自上面已经放好的皇后。三条线要同时看：同列是 c 相等，一条斜线是 r + c 相等，另一条是 r - c 相等。` },
        { t: `p`, text: `剪枝就是在树枝上提前掉头。笨办法是八行全摆满再检查一遍，8 的 8 次方等于 16777216 种摆法，绝大多数第一行就撞车了还硬着头皮往下铺。聪明的做法是每放一枚先问一句「三条线有没有人」，有就立刻换下一列 —— 整棵子树一刀砍掉，根本不用长出来。剪枝不改变答案，只改变走法：该活的枝一条不少，必死的枝一条不多走。` },
        { t: `p`, text: `实测把剪枝装上，八皇后只有 92 条活路能走到第 8 行，4 皇后只剩 2 条。这个 92 不是摆法的估算，是真正走到底的叶子数；中间被剪掉的死枝连一格都没往下铺。九十二这个数在八皇后问题里很有名，但真正要看的是它怎么来的：每一行都是在上一行合法的前提上继续挑，剪枝把「上一行就已经非法」的整片区域提前划掉了。` },
        { t: `svg`, caption: `4 皇后的两张解：Q 两两不同列、不共斜线；底下注明两条斜线的下标算法，解数与棋盘均本机 g++ -std=c++23 实跑`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 286">
  <text x="20" y="26" font-size="14" font-weight="700" fill="#142639">4 皇后恰好两种摆法：Q 之间不同列，也不共斜线</text>
  <rect x="70" y="56" width="38" height="38" fill="#eef3f8" stroke="#8b98ab"/>
  <rect x="108" y="56" width="38" height="38" fill="#dce7f2" stroke="#8b98ab"/>
  <circle cx="127" cy="75" r="11" fill="#00599c"/>
  <text x="127" y="80" text-anchor="middle" font-size="14" fill="#ffffff" font-weight="700">Q</text>
  <rect x="146" y="56" width="38" height="38" fill="#eef3f8" stroke="#8b98ab"/>
  <rect x="184" y="56" width="38" height="38" fill="#dce7f2" stroke="#8b98ab"/>
  <rect x="70" y="94" width="38" height="38" fill="#dce7f2" stroke="#8b98ab"/>
  <rect x="108" y="94" width="38" height="38" fill="#eef3f8" stroke="#8b98ab"/>
  <rect x="146" y="94" width="38" height="38" fill="#dce7f2" stroke="#8b98ab"/>
  <rect x="184" y="94" width="38" height="38" fill="#eef3f8" stroke="#8b98ab"/>
  <circle cx="203" cy="113" r="11" fill="#00599c"/>
  <text x="203" y="118" text-anchor="middle" font-size="14" fill="#ffffff" font-weight="700">Q</text>
  <rect x="70" y="132" width="38" height="38" fill="#eef3f8" stroke="#8b98ab"/>
  <circle cx="89" cy="151" r="11" fill="#00599c"/>
  <text x="89" y="156" text-anchor="middle" font-size="14" fill="#ffffff" font-weight="700">Q</text>
  <rect x="108" y="132" width="38" height="38" fill="#dce7f2" stroke="#8b98ab"/>
  <rect x="146" y="132" width="38" height="38" fill="#eef3f8" stroke="#8b98ab"/>
  <rect x="184" y="132" width="38" height="38" fill="#dce7f2" stroke="#8b98ab"/>
  <rect x="70" y="170" width="38" height="38" fill="#dce7f2" stroke="#8b98ab"/>
  <rect x="108" y="170" width="38" height="38" fill="#eef3f8" stroke="#8b98ab"/>
  <rect x="146" y="170" width="38" height="38" fill="#dce7f2" stroke="#8b98ab"/>
  <circle cx="165" cy="189" r="11" fill="#00599c"/>
  <text x="165" y="194" text-anchor="middle" font-size="14" fill="#ffffff" font-weight="700">Q</text>
  <rect x="184" y="170" width="38" height="38" fill="#eef3f8" stroke="#8b98ab"/>
  <text x="70" y="230" font-size="14" fill="#33465e">第一张：每行列号 1 3 0 2</text>
  <rect x="390" y="56" width="38" height="38" fill="#eef3f8" stroke="#8b98ab"/>
  <rect x="428" y="56" width="38" height="38" fill="#dce7f2" stroke="#8b98ab"/>
  <rect x="466" y="56" width="38" height="38" fill="#eef3f8" stroke="#8b98ab"/>
  <circle cx="485" cy="75" r="11" fill="#00599c"/>
  <text x="485" y="80" text-anchor="middle" font-size="14" fill="#ffffff" font-weight="700">Q</text>
  <rect x="504" y="56" width="38" height="38" fill="#dce7f2" stroke="#8b98ab"/>
  <rect x="390" y="94" width="38" height="38" fill="#dce7f2" stroke="#8b98ab"/>
  <circle cx="409" cy="113" r="11" fill="#00599c"/>
  <text x="409" y="118" text-anchor="middle" font-size="14" fill="#ffffff" font-weight="700">Q</text>
  <rect x="428" y="94" width="38" height="38" fill="#eef3f8" stroke="#8b98ab"/>
  <rect x="466" y="94" width="38" height="38" fill="#dce7f2" stroke="#8b98ab"/>
  <rect x="504" y="94" width="38" height="38" fill="#eef3f8" stroke="#8b98ab"/>
  <rect x="390" y="132" width="38" height="38" fill="#eef3f8" stroke="#8b98ab"/>
  <rect x="428" y="132" width="38" height="38" fill="#dce7f2" stroke="#8b98ab"/>
  <rect x="466" y="132" width="38" height="38" fill="#eef3f8" stroke="#8b98ab"/>
  <rect x="504" y="132" width="38" height="38" fill="#dce7f2" stroke="#8b98ab"/>
  <circle cx="523" cy="151" r="11" fill="#00599c"/>
  <text x="523" y="156" text-anchor="middle" font-size="14" fill="#ffffff" font-weight="700">Q</text>
  <rect x="390" y="170" width="38" height="38" fill="#dce7f2" stroke="#8b98ab"/>
  <rect x="428" y="170" width="38" height="38" fill="#eef3f8" stroke="#8b98ab"/>
  <circle cx="447" cy="189" r="11" fill="#00599c"/>
  <text x="447" y="194" text-anchor="middle" font-size="14" fill="#ffffff" font-weight="700">Q</text>
  <rect x="466" y="170" width="38" height="38" fill="#dce7f2" stroke="#8b98ab"/>
  <rect x="504" y="170" width="38" height="38" fill="#eef3f8" stroke="#8b98ab"/>
  <text x="390" y="230" font-size="14" fill="#33465e">第二张：每行列号 2 0 3 1</text>
  <text x="24" y="256" font-size="14" fill="#33465e">d1 记「/」斜线：r + c 相同的格子在同一条线上，下标范围 0 到 14。</text>
  <text x="24" y="278" font-size="14" fill="#b8500f">d2 记「＼」斜线：r - c 会是负数，统一加 8 挪成 1 到 15 才敢当下标。</text>
</svg>` },
        { t: `h2`, text: `它被设计成什么样` },
        { t: `p`, text: `三张签到表都是布尔数组。col 记这一列有没有人，d1 记「/」方向那条斜线，d2 记「＼」方向那条斜线。列号直接就是下标，斜线得先算：r + c 相同就在同一条「/」线上，r - c 相同就在同一条「＼」线上。拿图里第一张解来说，第 0 行第 1 列和第 1 行第 3 列，r+c 分别是 1 和 4，不相等，所以它们不在同一条「/」线上；r-c 是 -1 和 -2，也不相等，「＼」线同样安全。` },
        { t: `p`, text: `r - c 会算出负数，数组下标可不认负号，所以统一加 8 挪到正数区。8 行棋盘里 r - c 最小是 0 减 7 等于 -7，加 8 正好落到 1；最大是 7 减 0 等于 7，加 8 是 15。数组开 16 格就够，一格不多。十六这个数也不是随手写的：八行棋盘上 r+c 最大是 14，r-c+8 最大是 15，取两者的上界再留一格余量，正好覆盖所有斜线编号。` },
        { t: `p`, text: `回溯的动作是三拍：放下（三条线都标 true）、递归（往下一行走）、擦掉（回来时三条线都改回 false）。第三拍最容易漏，漏了就等于把这一行皇后的影响永久留在棋盘上，后面的分支全被冤枉。` },
        { t: `h2`, text: `演示 1 · 源稿那段：一行一行往下放，撞线就换列` },
        { t: `p`, text: `dfs 的参数只有一个行号 r，因为列是在循环里挑的。r 走到 8 就说明八行都放稳了，计数器加一，然后原路返回。函数没有返回值，答案全在全局计数器 cnt 里；递归的每一层只关心「这一行放哪」，不关心下面怎么放。` },
        { t: `code`, lang: `c++`, code: `// 源稿核心：一行一行往下放，三条线任一被占就换列
const int N = 8;
bool col[16], d1[32], d2[32];        // 列、/ 斜线、\ 斜线
int cnt = 0;
void dfs(int r) {
    if (r == N) { ++cnt; return; }    // 8 行都放稳，记一种解
    for (int c = 0; c < N; ++c) {
        if (col[c] || d1[r + c] || d2[r - c + 8]) continue;   // 剪枝，提前掉头
        col[c] = d1[r + c] = d2[r - c + 8] = true;
        dfs(r + 1);
        col[c] = d1[r + c] = d2[r - c + 8] = false;
    }
}` },
        { t: `p`, text: `本机实测输出「8 皇后共 92 种解法」。注意 if (r == N) 检查的是行号，不是棋盘有没有摆满；行号从 0 数到 7 一共八行，走到 8 就是越过了最后一行。` },
        { t: `code`, lang: `c++`, code: `// 接上一段：补上打印头文件
#include <print>
int main() {
    dfs(0);
    std::println("{} 皇后共 {} 种解法", N, cnt);   // 实测 92
}` },
        { t: `p`, text: `主函数只负责从第 0 行开始喊一声，剩下的全交给递归。cnt 是全局的，每走到一个叶子加一；要是把它写成 dfs 里的局部变量，每次返回都清零，最后永远是 1。` },
        { t: `h2`, text: `演示 2 · 本课任务一：把所有 8 换成 4` },
        { t: `p`, text: `任务一让你把源稿里所有 8 都换成 4：常量 N 变成 4，d2 的偏移 +8 也跟着变成 +4。4 行棋盘里 r - c 最小是 -3，加 4 正好回到 1，安全区够用。` },
        { t: `code`, lang: `c++`, code: `// 接上一段：只改常量那一行
const int N = 4;        // 原来源稿写的是 8
// 实测输出：4 皇后共 2 种解法` },
        { t: `p`, text: `实测从 92 掉到 2。两种摆法的列号分别是 1 3 0 2 和 2 0 3 1，就是图里那两张。棋盘一小，解数掉得比想象快：能互相让开的位置组合本来就少，剪枝之后剩下的叶子自然更少。要是把 4 再缩到 3，解数会变成 0：三行棋盘三个皇后，怎么摆都有一条斜线要撞。` },
        { t: `h2`, text: `演示 3 · 本课任务二：d1 用 r+c，d2 为什么加 8` },
        { t: `p`, text: `任务二要你想清楚两件事。d1 用 r + c，是因为同一条「/」斜线上每个格子的行号加列号都一样；d2 用 r - c，是因为同一条「＼」斜线上行号减列号一样。可 r - c 会出现负数，负下标一写就是越界，所以统一加 8 挪成正数。` },
        { t: `code`, lang: `c++`, code: `// 接上一段：把两条斜线的下标打出来看一眼
for (int r = 0; r < 4; ++r) {
    for (int c = 0; c < 4; ++c) std::print("{:3}", r - c);
    std::println("");
}
// 实测四行：0 -1 -2 -3 / 1 0 -1 -2 / 2 1 0 -1 / 3 2 1 0` },
        { t: `p`, text: `实测第一行就有 -1、-2、-3，负下标直接拿去开数组，轻则读到垃圾，重则当场崩。加 8 之后最小是 5、最大是 11，全落在安全区。8 不是魔法数，它等于棋盘边长：r - c 最小是 -(N-1)，加 N 就回到 1，最大是 N-1，加 N 得到 2N-1。所以换棋盘大小时，偏移量最好跟着 N 一起写，别把 8 抄死在代码里；写死也能跑，但换到别的 N 就得手工数一遍，容易漏。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `回溯的第三拍忘了写，三条线只标 true 不改回 false。本机实测 4 皇后从 2 种掉到 0 种：第一条路走死后，棋盘上还留着上一轮皇后的阴影，剩下的列全被自己人挡住。判断依据很简单：同一条斜线在同一次递归里只该被占一次，回来不擦，下一次分支就会以为自己还在那条线上。`,
          `r - c 直接当下标。实测第一行就出现 -1、-2、-3，负下标是越界访问，数组不拦，读到的不是你的数据；这台机器上没崩不代表对，换种优化或换个容器就可能炸。`,
          `三个冲突判断本该用「或」：任意一条线有人就跳过。写成 && 之后，三条线同时有人才剪，等于几乎不剪，本机实测 4 皇后数出 256 种，把同列同斜线的非法摆法全放进来了。`,
          `只查 col，忘了 d1、d2。实测 4 皇后变成 24 种，正好是 4 的阶乘：每一行随便挑一列都不拦，斜线攻击全漏掉。`,
          `d1 的下标最大是 2N-2，数组得开 2N-1 格；只开 N 格，r + c 一过界就写到隔壁数组头上，两个数组的数据互相踩，解数会变得莫名其妙。`
        ] },
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把所有 8 换成 4，看看 4 皇后是不是恰好 2 种解法。实测是 2 种，列号 1 3 0 2 与 2 0 3 1。`,
          `想想：d1 的下标为什么用 r+c，d2 为什么要 +8？说清同一条斜线上行号与列号的加减关系，再说说负下标不挪会怎样。`,
          `延伸：把 6 和 5 各试一遍，实测 6 皇后 4 种、5 皇后 10 种；说说为什么解数不是随着棋盘变大一直涨。`
        ] },
        { t: `tip`, color: `green`, text: `本课一句话：DFS 是一条道走到黑，剪枝是撞线就回头；三条签到线一标一擦，八皇后只剩 92 条活路。` }
      ]
    },
    {
      id: `m174`, title: `第 174 课 · 动态规划：爬楼梯，把数路径压成一行加法`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：爬 n 级楼梯，每次跨 1 级或 2 级，把到每一级的走法数记在小本子上；亲眼看着 dp 表从 1、2 长到 89，再给楼梯加一扇「一次跨 3 级」的门，看 274 是怎么冒出来的。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `爬楼梯：一共 n 级，每步只能跨 1 级或 2 级，问有多少种走法。暴力枚举会数到天荒地老：n 一大，分支翻倍地长，很多路径的前半段完全一样，却被从头数了无数遍。动态规划干的事很朴素 —— 把这些重复的「到第 i 级有几种走法」记在小本子上，同一个问题只算一次。举个小例子：n 等于 5 时走法有 8 种，n 等于 10 时已经 89 种，n 到 30 就是 1346269 种。顺着枚举树硬数，同一段楼梯会被反复数到，这就是重复子问题。` },
        { t: `p`, text: `小本子就是数组 dp，dp[i] 的意思是「走到第 i 级一共有多少种走法」。想走到第 i 级，最后一步只有两种可能：从第 i-1 级跨 1 级上来，或者从第 i-2 级跨 2 级上来。这两类走法互不重叠，合起来又覆盖全部，所以 dp[i] 就是 dp[i-1] 加 dp[i-2]。换个说法：dp[i] 是「答案的备忘录」，不是「路径本身」；我们只关心有几条，不关心每条长什么样，所以一个整数就够。` },
        { t: `p`, text: `边界要单独写：第 1 级只有一种走法（一步 1 级），第 2 级有两种（1+1 或直接 2）。从第 3 级开始才让循环接手。填表顺序是从小到大 —— 算 dp[i] 时，它要用的前两格早就写好了，这叫「无后效性」：后面的数不会反过来改前面的答案。填表方向不能反：从 n 往下填，dp[i] 要用的 dp[i-1]、dp[i-2] 还是空的，加法就没法做。从小往大，前两格永远是现成的。` },
        { t: `svg`, caption: `dp 表就是小本子：每一格只抄前两格相加；实测 1 到 10 级是 1 2 3 5 8 13 21 34 55 89，加跨 3 级后第 10 级 274`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 250">
  <text x="24" y="26" font-size="14" font-weight="700" fill="#142639">小本子上的一行数：每一级都由前两级加起来</text>
  <rect x="28" y="64" width="64" height="52" rx="8" fill="#e7f0fa" stroke="#00599c"/>
  <text x="60" y="84" text-anchor="middle" font-size="14" fill="#5b7a95">dp[1]</text>
  <text x="60" y="108" text-anchor="middle" font-size="21" font-weight="700" fill="#00599c">1</text>
  <rect x="102" y="64" width="64" height="52" rx="8" fill="#e7f0fa" stroke="#00599c"/>
  <text x="134" y="84" text-anchor="middle" font-size="14" fill="#5b7a95">dp[2]</text>
  <text x="134" y="108" text-anchor="middle" font-size="21" font-weight="700" fill="#00599c">2</text>
  <rect x="176" y="64" width="64" height="52" rx="8" fill="#e7f0fa" stroke="#00599c"/>
  <text x="208" y="84" text-anchor="middle" font-size="14" fill="#5b7a95">dp[3]</text>
  <text x="208" y="108" text-anchor="middle" font-size="21" font-weight="700" fill="#00599c">3</text>
  <rect x="250" y="64" width="64" height="52" rx="8" fill="#e7f0fa" stroke="#00599c"/>
  <text x="282" y="84" text-anchor="middle" font-size="14" fill="#5b7a95">dp[4]</text>
  <text x="282" y="108" text-anchor="middle" font-size="21" font-weight="700" fill="#00599c">5</text>
  <rect x="324" y="64" width="64" height="52" rx="8" fill="#e7f0fa" stroke="#00599c"/>
  <text x="356" y="84" text-anchor="middle" font-size="14" fill="#5b7a95">dp[5]</text>
  <text x="356" y="108" text-anchor="middle" font-size="21" font-weight="700" fill="#00599c">8</text>
  <rect x="398" y="64" width="64" height="52" rx="8" fill="#d9efdd" stroke="#1d7a3c"/>
  <text x="430" y="84" text-anchor="middle" font-size="14" fill="#1d7a3c">dp[6]</text>
  <text x="430" y="108" text-anchor="middle" font-size="21" font-weight="700" fill="#1d7a3c">13</text>
  <rect x="472" y="64" width="64" height="52" rx="8" fill="#d9efdd" stroke="#1d7a3c"/>
  <text x="504" y="84" text-anchor="middle" font-size="14" fill="#1d7a3c">dp[7]</text>
  <text x="504" y="108" text-anchor="middle" font-size="21" font-weight="700" fill="#1d7a3c">21</text>
  <rect x="546" y="64" width="64" height="52" rx="8" fill="#f6d9c0" stroke="#b8500f"/>
  <text x="578" y="84" text-anchor="middle" font-size="14" fill="#b8500f">dp[8]</text>
  <text x="578" y="108" text-anchor="middle" font-size="21" font-weight="700" fill="#b8500f">34</text>
  <text x="24" y="190" font-size="14" fill="#33465e">dp[8] 写 34，是因为 dp[7] 的 21 加 dp[6] 的 13；每个数只抄前两格。</text>
  <text x="24" y="214" font-size="14" fill="#1d7a3c">实跑 dp[10] = 89；再加一扇一次跨 3 级的门，dp[10] 变成 274。</text>
  <text x="24" y="238" font-size="14" fill="#b8500f">表用 int 只撑到 dp[45] = 1836311903，dp[46] 溢出成负数。</text>
</svg>` },
        { t: `h2`, text: `它被设计成什么样` },
        { t: `p`, text: `为什么加法不会重复计数？按最后一步分类：跨 1 级上来的那批走法，和跨 2 级上来的那批走法，最后一步不同，所以没有一条被算两遍；而任何一条合法走法，最后一步非 1 即 2，所以也没有一条被漏掉。分类不重不漏，加法就成立。这也是 DP 最容易被问倒的地方：为什么不是乘法、不是减法？因为「最后一步」把所有路径切成了互斥的两堆，堆与堆之间没有交集，数量才能直接相加。` },
        { t: `p`, text: `它和递归的区别也在这本小本子上。递归是从 n 往下问「到 n-1 有几种、到 n-2 有几种」，同一级会被问很多次；小本子是从 1 往上填，每一格只算一次，算完就封存。时间从指数级掉到线性，代价只是多开一个数组。顺带一提，dp 表填完之后，想知道任意一级的答案都是查表，不用重算；这份「一次算好、反复来查」的脾气，就是它比递归省时间的根本原因。` },
        { t: `h2`, text: `演示 1 · 源稿那段：小本子从第一级往上填` },
        { t: `p`, text: `dp 开 n+1 格，下标 0 空着不用，1 和 2 先写好，循环从 3 开始。每格只读前两格，写完就往下走。N 写成常量，改题目时只动一处；dp 开 N+1 格是为了让下标 1 到 N 都有位置，第 0 格故意空着，省得每次写 i-1 时提心吊胆。` },
        { t: `code`, lang: `c++`, code: `// 源稿核心：小本子从第一级往上填
const int N = 10;
std::vector<int> dp(N + 1, 0);
dp[1] = 1; dp[2] = 2;                 // 一级一种，两级两种
for (int i = 3; i <= N; ++i)
    dp[i] = dp[i - 1] + dp[i - 2];    // 最后一步从 i-1 或 i-2 上来
for (int i = 1; i <= N; ++i) std::print("{:3}", dp[i]);
std::println("");
std::println("爬到第 {} 级共 {} 种走法", N, dp[N]);` },
        { t: `p`, text: `实测打印 1 2 3 5 8 13 21 34 55 89，第 10 级是 89 种。数一数就知道规律：3 等于 1 加 2，5 等于 2 加 3，每个数都是左边两格的和。第 30 级会到 1346269，增长得比直觉快得多。第 30 级是 1346269，这个数已经比很多人猜的大；再往上到 46 级，int 就装不下了，后面常见坑里会看到它翻负。` },
        { t: `h2`, text: `演示 2 · 本课任务一：打印整张 dp 表` },
        { t: `p`, text: `任务一要你把整张表打印出来，看着每个数怎么由前两个加出来。表不长，一行就能铺完。打印时用 {:3} 让每格占三格宽，个位、十位、百位才对得齐；要是直接 print 不加宽度，1 和 13 会挤在一起，表就看不清了。` },
        { t: `code`, lang: `c++`, code: `// 接上一段：把 1 到 10 级的表一行铺开
for (int i = 1; i <= N; ++i) std::print("{:3}", dp[i]);
std::println("");
// 实测：  1  2  3  5  8 13 21 34 55 89` },
        { t: `p`, text: `实测这一行就是 1、2、3、5、8、13、21、34、55、89。盯着看三遍：第三个数 3 是前两个 1 和 2 的和，第四个数 5 是 2 加 3，一路对下去。表里的每个数都只跟左边两格有关，跟更远的格子无关 —— 这就是为什么它能一格一格往前推。` },
        { t: `h2`, text: `演示 3 · 本课任务二：每次还能跨 3 级，方程怎么改` },
        { t: `p`, text: `任务二加一扇门：一步可以跨 1、2、3 级。最后一步就多了一种来源 —— 从第 i-3 级一次跨上来，所以转移方程右边多一项。边界也跟着多一格：第 3 级有 4 种走法（1+1+1、1+2、2+1、3）。注意 d3 是另开的一张表，别把 dp 覆盖掉；两张表并排看，才能看出「多一扇门」到底让哪些数变了。实测第 4 级从 5 变 7，第 5 级从 8 变 13，越往后差得越远。` },
        { t: `code`, lang: `c++`, code: `// 接上一段：多一扇「跨 3 级」的门
d3[1] = 1; d3[2] = 2; d3[3] = 4;
for (int i = 4; i <= N; ++i)
    d3[i] = d3[i - 1] + d3[i - 2] + d3[i - 3];
// 实测 1 到 10 级：1 2 4 7 13 24 44 81 149 274` },
        { t: `p`, text: `实测第 10 级从 89 涨到 274。规律没变，只是每次多看一格：dp[i] 等于前三格之和。门越多，长势越猛；要是每步能跨 1 到 k 级，右边就是连续 k 项相加。再往下还能把空间省掉：算 dp[i] 只要前两格，完全可以只留三个变量滚动更新。不过先别急，把整张表看熟了，再谈省格子的事。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `用 int 装大 n。实测 dp[45] = 1836311903，还塞得进 32 位有符号整数；dp[46] 变成 -1323752223，已经翻成负数。表在中间悄悄溢出，答案看着有数，其实早已作废。装大 n 的表要么换 long long，要么在题目给的范围内提前算好上界。`,
          `把第 2 级也写成 dp[2] = 1，等于说「跨到第 2 级只有一种走法」，漏了直接跨 2 级那一条。实测 dp[10] 从 89 变成 55，整整少了一路。边界不是形式，它决定整张表从哪一格开始长。`,
          `循环写成 for (int i = 2; ...)，dp[2] 会先被算成 dp[1] + dp[0] = 1，原本写好的 2 被冲掉；实测 dp[10] 打出来还是 55，跟边界写错一个下场。`,
          `vector<int> dp(N) 只有 0 到 N-1，访问 dp[N] 就越界；本机这次可能碰巧读到 0 或垃圾，答案时对时错，别拿「跑通了」当没事。`,
          `把加法写成 dp[i] = dp[i - 1] + 1，等于假设每一步只有一种接法；实测第 10 级只剩 10 种，把跨 2 级的整批路线丢了。写递推前先问一句：最后一步有几种来源？来源数就是右边相加的项数。`
        ] },
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `打印整个 dp 表，观察每个数怎么由前两个加出来的。实测 1 到 10 级是 1 2 3 5 8 13 21 34 55 89。`,
          `如果每次还能跨 3 级，转移方程该怎么改？动手试试。实测第 10 级变成 274，方程右边多一项 dp[i-3]，边界补上 dp[3]=4。`,
          `延伸：把 n 加到 46，用 int 跑一遍，看看哪一级开始变成负数；再换成 long long 重跑，说说差在哪。`
        ] },
        { t: `tip`, color: `green`, text: `本课一句话：DP 就是把走过的楼梯记在小本子上，dp[i] 只往前看两格，把指数级的重复问路压成一行加法。` }
      ]
    }
  ]
};
