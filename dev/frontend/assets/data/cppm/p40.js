/* 喵站 · C++ 掌握 正文分部 p40：第 196–198 课（L6-03 二叉搜索树插入 / 查找 / 层序遍历）
 *
 * 源稿：196_二叉搜索树插入.cpp / 197_二叉搜索树查找.cpp / 198_层序遍历.cpp。
 * 款式与规矩同 cppm/p39.js：六栏课式、正文里零反引号、交叉引用只往回指、
 * 树形、查找路径、层序输出均本机 g++ -std=c++23 实跑。
 */
window.MIAO_CPPM_P40 = {
  chapters: [
    {
      id: `m196`, title: `第 196 课 · 二叉搜索树插入：左小右大，一路比着往下挂`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：给二叉树加一条规矩——左边都比根小，右边都比根大；插一个数就从根开始比，比它小往左拐，比它大往右拐，走到空位就挂上去。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `上一课搭起来的二叉树只是一副骨架，谁挂左边、谁挂右边全看你怎么连线，值之间没有任何约定。真要靠它找东西，就得先立一条规矩：任何一个节点，它左子树里每个值都比它小，右子树里每个值都比它大。守住这条的树叫**二叉搜索树**。最顺手的比方是查字典：要找的词排在中间那页前面，就往左半本翻；排在后面，就往右半本翻；每翻一次，剩下要看的页数就少掉一大截。` },
        { t: `p`, text: `插入就是照着这条规矩往下走。拿一个新数，从根开始跟当前节点比：比它小就往左拐，比它大就往右拐；拐到某个空位置——也就是那个指针还是 nullptr——就在那儿挂一个新节点，把数存进去。整个过程只有「比一次、拐一次」两个动作，不用回头，也不用把别的节点挪开。这一点跟数组差别很大：数组中间插一个数，后面所有人都要往后挪；树上插一个数，只动一个空指针。` },
        { t: `p`, text: `拿一串具体数字走一遍。先插 50，树是空的，它直接当根。再插 30：30 比 50 小，往左拐，左边空着，30 就成了 50 的左孩子。再插 70：70 比 50 大，往右拐，右边空着，70 成了右孩子。接着插 20：比 50 小往左到 30，再比 30 小往左，挂成 30 的左孩子。插 60：比 50 大往右到 70，比 70 小往左，挂成 70 的左孩子。最后插 40：50 往左到 30，40 比 30 大往右，挂成 30 的右孩子。` },
        { t: `p`, text: `为什么非要守住左小右大？因为查找、找最小值、从小到大打印这些事全都建立在它上面，下一课就要靠它一路往下找。规矩一破，数还是能塞进去，但往下走的时候你就没法靠一次比较决定该拐哪边了。这棵树还有一个让人安心的性质：每个数的位置只由它和一路上那些节点的大小关系决定，跟插入的早晚无关。先插 20 还是后插 20，最后都落在 30 的左下角，同一个位置。` },
        { t: `p`, text: `不过树长成什么样，跟你插入的顺序关系很大。同样是 50、30、70 这三个数，先插 30 再插 50，形状就换了一副。这个顺序带来的差别，下一课算查找代价时会看得更清楚：规矩管大小，形状管顺序。` },
        { t: `svg`, caption: `依次插入 50、30、70、20、60、40 之后的形状：每个节点的左边都更小、右边都更大，虚线是 60 一路比下来的落点`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300">
  <g font-size="15" fill="#142639">
    <text x="24" y="26" font-weight="700">二叉搜索树：左边全小，右边全大</text>
  </g>
  <g stroke="#5b7a95" stroke-width="2">
    <line x1="320" y1="92" x2="180" y2="150"/>
    <line x1="320" y1="92" x2="460" y2="150"/>
    <line x1="180" y1="172" x2="100" y2="230"/>
    <line x1="180" y1="172" x2="250" y2="230"/>
    <line x1="460" y1="172" x2="380" y2="230" stroke-dasharray="6 4"/>
  </g>
  <g font-size="17" text-anchor="middle">
    <circle cx="320" cy="70" r="22" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/><text x="320" y="77">50</text>
    <circle cx="180" cy="150" r="22" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/><text x="180" y="157">30</text>
    <circle cx="460" cy="150" r="22" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/><text x="460" y="157">70</text>
    <circle cx="100" cy="230" r="22" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/><text x="100" y="237">20</text>
    <circle cx="250" cy="230" r="22" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/><text x="250" y="237">40</text>
    <circle cx="380" cy="230" r="22" fill="#fff6e4" stroke="#b8722b" stroke-width="2" stroke-dasharray="6 4"/><text x="380" y="237" fill="#b8722b">60</text>
  </g>
  <g font-size="13" fill="#33465e">
    <text x="352" y="58">根</text>
    <text x="24" y="272">20 比 30 小在左、40 比 30 大在右；60 比 70 小，也站在左边</text>
    <text x="24" y="292">虚线是 60 的路线：50 往右到 70，再往左，落在 70 的左下角</text>
  </g>
</svg>` },
        { t: `h2`, text: `怎么做` },
        { t: `p`, text: `先写 struct Node，三个成员：int val 存值，Node* left 和 Node* right 存两个孩子，后两个默认 nullptr。插入写成一个递归函数 insert，参数是当前子树的根和要插的数，返回插完之后这棵子树的新根。函数第一句先判空：p 是空指针，说明走到空位了，new 一个节点返回。否则比大小：x 比 p->val 小，就去左边递归，把返回值接回 p->left；x 比 p->val 大，就去右边递归，接回 p->right；相等什么都不做，重复值不进门。最后把 p 原样返回。调用时要写 root = insert(root, x)，不能只写 insert(root, x)——空树那一次，新节点就是新的根，不接回来根还是空指针。` },
        { t: `h2`, text: `演示 1 · 插入 50、30、70` },
        { t: `p`, text: `先插最小的三个数，看看它们各自落在哪。50 当根，30 挂左，70 挂右。打印的时候直接用箭头顺着指针取值：root->val 是根，root->left->val 是左孩子，root->right->val 是右孩子。` },
        { t: `code`, lang: `c++`, code: `#include <print>
struct Node { int val; Node* left = nullptr; Node* right = nullptr; };
Node* insert(Node* p, int x) {
    if (!p) return new Node{x};
    if (x < p->val) p->left = insert(p->left, x);
    else if (x > p->val) p->right = insert(p->right, x);
    return p;
}
int main() {
    Node* root = nullptr;
    for (int x : {50, 30, 70}) root = insert(root, x);
    std::println("根 {} 左 {} 右 {}", root->val, root->left->val, root->right->val);
}` },
        { t: `p`, text: `本机实测输出「根 50 左 30 右 70」。这一行就把左右两条规矩验证完了：30 比 50 小，确实在左边；70 比 50 大，确实在右边。再留意 root = insert(root, 50) 这一句。假如偷懒只写 insert(root, 50)，函数内部确实建好了节点，可它的返回值没地方去，root 还是 nullptr；下一行 root->val 一取，程序当场崩，屏幕上只有 Segmentation fault。第一次插入永远要更新根，这不是风格问题，是正确性问题。` },
        { t: `h2`, text: `演示 2 · 再插 20 和 60，验证左下角` },
        { t: `p`, text: `任务这一条就是接着往下插：再插 20 和 60，然后把 root->left->left->val 打出来。先在纸上推：20 比 50 小、比 30 小，两次向左，正好是 30 的左孩子，也就是 root 往左两格。60 比 50 大、比 70 小，先右后左，落在 70 的左边。` },
        { t: `code`, lang: `c++`, code: `// 接上一段：再插 20 和 60，看看它们各挂到谁下面
root = insert(root, 20);
root = insert(root, 60);
std::println("root->left->left->val = {}", root->left->left->val);
std::println("root->right->left->val = {}", root->right->left->val);` },
        { t: `p`, text: `实测两行：root->left->left->val = 20，root->right->left->val = 60。任务点名要验证的那一格，值就是 20，说明 20 真的挂到了 30 的左边，而不是别处。写这种多层箭头要数清楚拐了几次：root->left->left 读作「根的左孩子的左孩子」，每多一个 ->left 就往下走一层，漏一个或者多一个，取到的就是另一个节点，甚至直接是空指针。` },
        { t: `h2`, text: `演示 3 · 插 40，再重复插一次 30` },
        { t: `p`, text: `最后补一个 40，再故意把 30 重复插一次，看看树会不会乱。40 的路线是 50 往左、30 往右，挂在 30 的右边。重复的 30 走到 30 这一格时相等，函数直接原样返回，既不新建节点，也不改任何指针。` },
        { t: `code`, lang: `c++`, code: `// 接上一段：再插 40，然后故意把 30 重复插一次
root = insert(root, 40);
root = insert(root, 30);            // 相等，什么也不会发生
std::println("root->left->right->val = {}", root->left->right->val);
std::println("root->left->val 还是 {}", root->left->val);` },
        { t: `p`, text: `实测 root->left->right->val = 40；重复插 30 之后，root->left->val 仍然是 30，树一动不动。这正说明「相等」那条分支必须留空：它既是去重，也是防止同一个值在树里出现两次。要是把条件写成 x <= p->val 一路往左递归，重复值就真的会再建一个节点，左子树越来越长，查找时白走冤枉路。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `**第一次插入没接返回值。**只写 insert(root, 50)，函数里节点建好了，root 却还是 nullptr，下一行取 root->val 直接段错误，屏幕上只有一行 Segmentation fault。`,
          `**先取值再判空。**函数上来先碰 p->val，再问 p 是不是空，空树插入的第一步就踩空。判空必须是函数第一句，顺序反过来就崩。`,
          `**递归没接回指针。**写了 insert(p->left, x) 却不写 p->left =，新节点建了却没挂上，打印那一格还是空，数节点时会少一个。`,
          `**左右比较写反。**把 x < p->val 写成 x > p->val，树整个镜像，查找时该往左的往右，明明存在的数也找不到。`,
          `**重复值当新节点插。**用 <= 或 >= 放行相等的情况，同一个值会出现两遍，树的形状被撑歪；相等就停，什么都不做。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `再插入 20 和 60，打印 root->left->left->val 验证。`,
          `延伸：再插入 40，打印 root->left->right->val，说出它为什么挂在 30 的右边。`,
          `延伸：把 50、30、70、20、40、60 全插完，再从小到大念一遍，看看是不是正好升序。`,
          `延伸：把 x < p->val 改成 x > p->val 再插一遍，画出新树，跟原来的图比一比。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：二叉搜索树的规矩是左小右大；插入从根开始一路比，比小了往左、比大了往右，走到空位就挂上，重复值原样放过。` }
      ]
    },
    {
      id: `m197`, title: `第 197 课 · 二叉搜索树查找：每比一次砍掉一半`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：在二叉搜索树上找一个数，从根开始一次一次比，目标小就往左、目标大就往右，每拐一次弯就把另一边整棵子树排除掉。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `有了上一课的左小右大，查找就变成一件很省力的事。还是拿查字典打比方：翻开中间那页，要找的词排在前面就翻左半本，排在后面就翻右半本，绝不会两半都翻一遍。树上也一样。站在一个节点上，只有三种可能：正好相等，找到了；目标比它小，答案只可能在左子树；目标比它大，答案只可能在右子树。于是每比一次，另一边整棵子树连看都不用看。` },
        { t: `p`, text: `拿查找 40 走一遍。50 是根，40 比 50 小，往左到 30，右边那棵以 70 为根的子树整片排除；40 比 30 大，往右到 40，左边那个 20 也排除；第三步正好相等，找到。一共比了三次，走过 50、30、40 三个节点。任务问的就是这三个节点，顺序也是这个顺序，不能只写一个 40 了事。` },
        { t: `p`, text: `「砍掉一半」说的是什么？每比较一次，剩下要继续找的节点大约只剩原来的一半——这个「大约」有前提：树长得比较平衡，左右两边差不多高。平衡的时候，n 个节点排成的树只有 log2(n) 加一那么几层，1000 个节点查一次也就十步左右。这个数量级跟从头扫一遍的 1000 步比，差得非常远。把两种代价放在一起体会：从头扫是「人越多越慢」，树上查是「每翻一页扔掉一半」，节点数翻一倍，树只多加一层，最多多走一步。` },
        { t: `p`, text: `找不到的时候怎么收场？一直比到某个空指针：目标比当前节点小、该往左，而左边是 nullptr；或者目标比当前节点大、该往右，右边却是空的。这时说明树里确实没有这个数，停下、报没有就行。空指针就是查找的终点信号，不需要额外的标记位，也不需要把整棵树扫完再下结论。换句话说，走到空的那一刻，你已经把所有可能藏答案的分支都排除干净了。` },
        { t: `p`, text: `还要补一句实话：上一课那句左小右大只保证顺序正确，不保证树矮。按 10、20、30、40 一个个升序插进去，每个新数都比前一个大，全挂在右边，树退化成一条斜链。这时候查 40 只能一层一层往下挪，走了 4 个节点，跟从头扫一遍数组一样费力。所以「每比一次砍一半」是平衡时的承诺，不是任何形状都成立。` },
        { t: `p`, text: `再补一个直觉：查找和插入走的是同一条路。插入时一路比到空位才挂节点；查找就是走同一条路，只是到了相等就提前停，到了空位就报告没有。上一课写 insert 的那套比较，原样搬过来，把「新建节点」换成「返回 true 或 false」就成。这也解释了为什么插入和查找的代价一样，都是树有多高就走多少步。` },
        { t: `svg`, caption: `查找 40 的路线：50 比 40 大往左，30 比 40 小往右，第三步撞上 40；每拐一次弯，另一边整棵子树都不用看`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300">
  <g font-size="15" fill="#142639">
    <text x="24" y="26" font-weight="700">查找 40：一路比较，一路扔掉半边</text>
  </g>
  <g stroke="#9fb3c6" stroke-width="2" stroke-dasharray="5 4">
    <line x1="320" y1="92" x2="460" y2="150"/>
    <line x1="460" y1="172" x2="390" y2="230"/>
    <line x1="180" y1="172" x2="100" y2="230"/>
  </g>
  <g stroke="#b8722b" stroke-width="3">
    <line x1="320" y1="92" x2="180" y2="150"/>
    <line x1="180" y1="172" x2="250" y2="230"/>
  </g>
  <g font-size="17" text-anchor="middle">
    <circle cx="320" cy="70" r="22" fill="#fff6e4" stroke="#b8722b" stroke-width="2"/><text x="320" y="77" fill="#b8722b">50</text>
    <circle cx="180" cy="150" r="22" fill="#fff6e4" stroke="#b8722b" stroke-width="2"/><text x="180" y="157" fill="#b8722b">30</text>
    <circle cx="250" cy="230" r="22" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/><text x="250" y="237">40</text>
    <circle cx="460" cy="150" r="22" fill="#f4f7fa" stroke="#5b7a95" stroke-width="2"/><text x="460" y="157">70</text>
    <circle cx="390" cy="230" r="22" fill="#f4f7fa" stroke="#5b7a95" stroke-width="2"/><text x="390" y="237">60</text>
    <circle cx="100" cy="230" r="22" fill="#f4f7fa" stroke="#5b7a95" stroke-width="2"/><text x="100" y="237">20</text>
  </g>
  <g font-size="13" fill="#33465e">
    <text x="24" y="272">① 50 比 40 大，往左：右边 70 这一整棵子树直接不看</text>
    <text x="24" y="292">② 30 比 40 小，往右：左边 20 也不看；③ 撞上 40，比了 3 次</text>
  </g>
</svg>` },
        { t: `h2`, text: `怎么做` },
        { t: `p`, text: `循环写法最省事：p 从根开始；只要 p 不空就比，相等返回 true，小就走 p->left，大就走 p->right；循环自然结束说明走到了空指针，返回 false。想记录路线，就再带一个 vector，每踩到一个节点就 push 一次它存的值。递归写法也能做：空返回 false，相等返回 true，小就递归左边，大就递归右边。循环版不占调用栈，树很深时更稳，这一课先用循环把机制走通。` },
        { t: `h2`, text: `演示 1 · 查找 40，把走过的节点记下来` },
        { t: `p`, text: `先把树按上一课的形状搭好：50 为根，30、70 一左一右，30 下面挂 20 和 40，70 下面挂 60。查找用一个 path 收集踩过的值，找到之后把整条路线打出来。` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <vector>
struct Node { int val; Node* left = nullptr; Node* right = nullptr; };
int main() {
    Node n50{50}, n30{30}, n70{70}, n20{20}, n40{40}, n60{60};
    n50.left = &n30; n50.right = &n70;
    n30.left = &n20; n30.right = &n40; n70.left = &n60;
    std::vector<int> path; Node* p = &n50; int x = 40;
    while (p && p->val != x) {
        path.push_back(p->val); p = x < p->val ? p->left : p->right;
    }
    if (p) path.push_back(p->val); std::print("{}: ", p != nullptr);
    for (int v : path) std::print("{} ", v); std::println("");
}` },
        { t: `p`, text: `本机实测输出「true: 50 30 40」。三个值正好是任务要的答案，顺序就是一路踩过去的顺序：先 50，再 30，最后 40。true 说明找到了。注意 path 里连最后那个相等的 40 也收进去了，所以 path 的长度就是比较次数；想知道比了几次，直接取 path.size()，这里是 3，不用另外开计数器。` },
        { t: `h2`, text: `演示 2 · 查一个不存在的 45` },
        { t: `p`, text: `树里没有 45。按规矩走：45 比 50 小往左，比 30 大往右，比 40 大还想往右，可 40 右边是空的，路断了。这一步不是踩到某个节点，而是往空指针拐了一下，程序就在那儿停。` },
        { t: `code`, lang: `c++`, code: `#include <print>
struct Node { int val; Node* left = nullptr; Node* right = nullptr; };
int main() {
    Node n50{50}, n30{30}, n70{70}, n20{20}, n40{40};
    n50.left = &n30; n50.right = &n70; n30.left = &n20; n30.right = &n40;
    Node* p = &n50; int x = 45; int steps = 0;
    while (p && p->val != x) { ++steps; p = x < p->val ? p->left : p->right; }
    std::println("找 {}：{}，比了 {} 次", x, p != nullptr, steps + (p != nullptr));
}` },
        { t: `p`, text: `实测输出「找 45：false，比了 3 次」。三次比较分别发生在 50、30、40 身上；最后往 40 的空右孩子拐那一下不算比较，所以步数停在 3，而不是 4。false 是 p 变成空指针之后算出来的，跟「找到了但值是 0」没有关系——空指针和数值 0 是两回事，别混。` },
        { t: `h2`, text: `演示 3 · 升序插成一条链，查找退化成扫描` },
        { t: `p`, text: `把 10、20、30、40 按从小到大的顺序插进去。每个新数都比前一个大，于是永远往右拐，树长成一条斜着的链，左边全是空的。这时候查找再规矩，也没有半边可砍。` },
        { t: `code`, lang: `c++`, code: `#include <print>
struct Node { int val; Node* left = nullptr; Node* right = nullptr; };
int main() {
    Node n10{10}, n20{20}, n30{30}, n40{40};
    n10.right = &n20; n20.right = &n30; n30.right = &n40;
    Node* p = &n10; int x = 40; int steps = 0;
    while (p && p->val != x) { ++steps; p = x < p->val ? p->left : p->right; }
    std::println("链上找 40 走过 {} 个节点", steps + 1);
}` },
        { t: `p`, text: `实测「链上找 40 走过 4 个节点」，一个不少。这跟拿数组从头扫到尾的代价没有区别。它说明查找的快慢不看节点总数，看的是树高；树高又被插入顺序捏在手里。想稳定地快，就得让树尽量平衡，那是更后面的内容。现在只要记住：同一批数，换个插入顺序，查找的代价可能差出好几倍。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `**循环条件漏判空。**写成 while (p->val != x) 直接解引用，找不到时最后一步踩到空指针，程序当场崩，屏幕上只有 Segmentation fault。条件里必须先 p 非空。`,
          `**左右方向写反。**x < p->val 该走 left，写成 right 就越走越远，明明存在的数也报没有，而且不会报错，只会给你一个 false。`,
          `**相等判断写成赋值。**if (p->val = x) 把值赋了进去，条件按非零当真，找到与否全乱套；比较必须用两个等号。`,
          `**找到后没有立刻停。**相等了还继续往某一边走，会把已经找到的答案走丢；相等那一支要马上 return 或 break。`,
          `**以为任何形状都砍一半。**升序插入会退化成链，查最大要走 n 步。复杂度看树高，不看节点数，别把平衡时的结论套到所有树上。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `说出查找 40 走过了哪几个节点。`,
          `延伸：查 45，说出它在哪一步拐进了空指针，一共比了几次。`,
          `延伸：查 60，先在纸上写出路线 50、70、60，再运行对答案。`,
          `延伸：按 10、20、30、40 升序插成一条链，查 40，数一数走了几个节点，跟平衡的树比一比。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：查找从根开始一次一次比，小往左、大往右，相等就命中；每拐一次弯排除一整边，走到空指针就是没有。` }
      ]
    },
    {
      id: `m198`, title: `第 198 课 · 层序遍历：用队列一层一层扫过去`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：借第 188 课学过的队列，按「一层扫完再下一层」的顺序访问整棵树——根先进队，每轮取队首打印，再把它的左右孩子依次排到队尾。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `前面第 195 课的前序、中序、后序都是往深处走：认准一条路，一直下到叶子再回头。层序遍历换了个方向，像往水里丢一颗石子，波纹从中心一圈一圈往外扩：先把根这一圈扫完，再扫它的两个孩子那一圈，再扫孙子那一圈，越靠外的层越晚出场。` },
        { t: `p`, text: `队列为什么正好合用？队列是先进先出，像排队买饭，先来的先打菜。根先入队；取出根、打印它，然后把它的左孩子、右孩子依次塞到队尾；接着取队首，这时队首是左孩子，处理它，再把它的孩子塞到队尾；然后才轮到右孩子。因为同一层的节点总是比下一层更早进队，它们就会更早出来，一层永远压在下一层前面。你可以把队列想成一条传送带：每处理一个节点，就把它身后的两个孩子放到传送带末端，传送带只从头上取货，先放上去的一定先被取走。` },
        { t: `p`, text: `拿一棵三层的满树走一遍：根 1；第二层 2、3；第三层 4、5、6、7。队列的变化是：先是只有一个 1；弹出 1，塞进 2、3，队里排着 2、3；弹出 2，塞进 4、5，队里是 3、4、5；弹出 3，塞进 6、7，队里是 4、5、6、7；接着 4、5、6、7 依次弹出，它们都没有孩子，队列见底。打印出来正好是 1 2 3 4 5 6 7。` },
        { t: `p`, text: `这个顺序有个直观名字：按层。它跟按深度的三种正好互补。想按层看一棵树有多宽、每层各有多少节点，就非得用层序不可。想让每一层单独占一行，办法很轻巧：每轮开始时先记下队列当前的长度，那个长度就是这一层还剩几个节点，照着这个数循环那么多次，正好扫完一层。比如想知道第 3 层有几个节点，只要在扫第 2 层时顺手数一数孩子；本来要写一堆递归判断，用队列量一下长度就出来了。` },
        { t: `p`, text: `还有一个必须提前说的点：队列里放的是节点的指针，不是节点的值。因为弹出之后还要顺着它去找左右孩子；要是只存一个 int，孩子就丢了，走到第二层就走不下去。这也是前面学过的 Node* 指针第一次派上这种用场——队列负责排队，指针负责认路。指针进队列还有个附带好处：每个节点只会被自己的父亲塞进去一次，既不会重复也不会漏掉。` },
        { t: `svg`, caption: `三层满树的层序输出：1 2 3 4 5 6 7，队列里的顺序正好就是出场顺序，同一层永远排在下一层前面`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320">
  <g font-size="15" fill="#142639">
    <text x="24" y="26" font-weight="700">层序遍历：水波一样，一圈一圈往外扫</text>
  </g>
  <g stroke="#5b7a95" stroke-width="2">
    <line x1="320" y1="84" x2="180" y2="140"/>
    <line x1="320" y1="84" x2="460" y2="140"/>
    <line x1="180" y1="162" x2="100" y2="210"/>
    <line x1="180" y1="162" x2="250" y2="210"/>
    <line x1="460" y1="162" x2="390" y2="210"/>
    <line x1="460" y1="162" x2="530" y2="210"/>
  </g>
  <g font-size="17" text-anchor="middle">
    <circle cx="320" cy="62" r="20" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/><text x="320" y="69">1</text>
    <circle cx="180" cy="140" r="20" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/><text x="180" y="147">2</text>
    <circle cx="460" cy="140" r="20" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/><text x="460" y="147">3</text>
    <circle cx="100" cy="210" r="20" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/><text x="100" y="217">4</text>
    <circle cx="250" cy="210" r="20" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/><text x="250" y="217">5</text>
    <circle cx="390" cy="210" r="20" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/><text x="390" y="217">6</text>
    <circle cx="530" cy="210" r="20" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/><text x="530" y="217">7</text>
  </g>
  <g font-size="12" fill="#33465e">
    <text x="24" y="66">第 1 层</text>
    <text x="24" y="144">第 2 层</text>
    <text x="24" y="214">第 3 层</text>
  </g>
  <g font-size="16" text-anchor="middle">
    <rect x="56" y="250" width="52" height="34" fill="#fff6e4" stroke="#b8722b" stroke-width="2"/><text x="82" y="273" fill="#b8722b">1</text>
    <rect x="118" y="250" width="52" height="34" fill="#fff6e4" stroke="#b8722b" stroke-width="2"/><text x="144" y="273" fill="#b8722b">2</text>
    <rect x="180" y="250" width="52" height="34" fill="#fff6e4" stroke="#b8722b" stroke-width="2"/><text x="206" y="273" fill="#b8722b">3</text>
    <rect x="242" y="250" width="52" height="34" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/><text x="268" y="273">4</text>
    <rect x="304" y="250" width="52" height="34" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/><text x="330" y="273">5</text>
    <rect x="366" y="250" width="52" height="34" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/><text x="392" y="273">6</text>
    <rect x="428" y="250" width="52" height="34" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/><text x="454" y="273">7</text>
  </g>
  <g font-size="13" fill="#33465e">
    <text x="56" y="308">队列里的出场顺序：1 2 3 4 5 6 7，谁先入队谁先打印</text>
  </g>
</svg>` },
        { t: `h2`, text: `怎么做` },
        { t: `p`, text: `先开一个 std::queue<Node*> q，根不空就 push 进去。然后 while (!q.empty())：取 q.front() 当 p，q.pop() 把它请出队列，打印 p->val；再依次写 if (p->left) q.push(p->left); 和 if (p->right) q.push(p->right);。左右顺序不能反，先左后右，打印出来才是从左到右。别忘了先判根是不是空，空树直接不往里推，不然第一轮 front 就踩空。整个骨架只有这一个循环，跟前面栈那几课一样，靠「容器里还剩东西吗」决定要不要继续。顺序上还有个小习惯：先打印这个节点，再把它的孩子入队；反着写程序也能跑，但读的人容易误以为孩子比父亲先出场。` },
        { t: `h2`, text: `演示 1 · 三节点树 1 2 3` },
        { t: `p`, text: `先搭最小的一棵：a 存 1 当根，b 存 2 挂左边，c 存 3 挂右边。按层扫一遍，应该先看到根，再看到左右两个孩子。` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <queue>
struct Node { int val; Node* left = nullptr; Node* right = nullptr; };
int main() {
    Node a{1}, b{2}, c{3};
    a.left = &b; a.right = &c;
    std::queue<Node*> q; q.push(&a);
    while (!q.empty()) {
        Node* p = q.front(); q.pop();
        std::print("{} ", p->val);
        if (p->left) q.push(p->left); if (p->right) q.push(p->right);
    }
    std::println("");
}` },
        { t: `p`, text: `本机实测输出 1 2 3。过程拆开看：a 先入队；弹出 a 打印 1，左右孩子 b、c 依次排到队尾，队里变成 b、c；弹出 b 打印 2，b 没有孩子，什么也不塞；再弹出 c 打印 3。顺序跟层完全一致。注意打印用的是 print 不是 println，三个数挤在一行，最后单独补一个换行，免得跟下一段输出粘在一起。` },
        { t: `h2`, text: `演示 2 · 给 c 加两个孩子 f、g` },
        { t: `p`, text: `任务这一条问的是顺序怎么变：给 c 补上左孩子 f（值 6）和右孩子 g（值 7），这三个新节点落在第三层。重新开一个空队列再扫一遍，看看 6、7 排在哪儿。` },
        { t: `code`, lang: `c++`, code: `// 接上一段：给 c 加两个孩子 f、g，换一个空队列再扫一遍
Node f{6}, g{7};
c.left = &f; c.right = &g;
std::queue<Node*> q2; q2.push(&a);
while (!q2.empty()) {
    Node* p = q2.front(); q2.pop();
    std::print("{} ", p->val);
    if (p->left) q2.push(p->left); if (p->right) q2.push(p->right);
}
std::println("");` },
        { t: `p`, text: `实测输出 1 2 3 6 7。多了 f、g 之后，前三个数一个没动，6、7 接在 3 的后头。为什么不是接在 2 后面？因为 2 弹出时没有孩子，没往队里塞东西；等 3 弹出，才把 6、7 塞进去，那时 2 早就打印完了。所以同一层的人先走完，下一层才轮得到。这就是层序跟深度优先最直观的差别。` },
        { t: `h2`, text: `演示 3 · 每层单独一行` },
        { t: `p`, text: `想在输出里看出「层」的边界，就在每轮开头量一下队列长度。这个长度就是当前这一层还没打印的节点数，照着它循环那么多次，一层正好扫完；循环结束补一个换行，下一层自然另起一行。` },
        { t: `code`, lang: `c++`, code: `// 接上一段：满树 1 到 7，量好一层再扫一层
Node n1{1}, n2{2}, n3{3}, n4{4}, n5{5}, n6{6}, n7{7};
n1.left=&n2; n1.right=&n3; n2.left=&n4; n2.right=&n5; n3.left=&n6; n3.right=&n7;
std::queue<Node*> q; q.push(&n1);
while (!q.empty()) {
    int k = (int)q.size();              // 这一层还剩几个
    while (k--) {
        Node* p = q.front(); q.pop();
        std::print("{} ", p->val);
        if (p->left) q.push(p->left); if (p->right) q.push(p->right);
    }
    std::println("");
}` },
        { t: `p`, text: `实测三行：第一行 1，第二行 2 3，第三行 4 5 6 7。第一轮队列里只有根，k 等于 1；第二轮开始时队里是 2、3，k 等于 2；第三轮是 4、5、6、7，k 等于 4。每轮内层循环只管把 k 个节点处理掉，新塞进来的孩子要等下一轮才被数到，边界就这么自然分开了。要是漏了 k 这一层计数，七个数会糊成一行，看着像队列坏了，其实只是没量长度。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `**忘了 include queue。**只写 std::queue 不请头文件，编译报 'queue' was not declared；把 queue 换成 stack 虽然能编过，输出却会倒着走，因为栈是后进先出。`,
          `**左右孩子入队顺序反了。**先 push 右边再 push 左边，同一层会从右往左打印，1 2 3 变成 1 3 2；顺序不是小事，图的形状会整个反过来。`,
          `**空树没判就 push。**root 是 nullptr 还往里塞，第一轮 front 取到空指针，p->val 一取就 Segmentation fault。先问一句根空不空。`,
          `**只存值不存指针。**队列写成 queue<int> 只能把数打出来，没法顺着节点找孩子，第二层就断了；层序要的是节点地址。`,
          `**取了队首忘了 pop。**队列永远不空，while 一直转，屏幕刷出一长串同一个数；取完 front 必须紧跟 pop。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `只给 c 加两个孩子 f、g，看打印顺序怎么变。`,
          `延伸：把入队顺序改成先右后左，再扫一遍，说出输出变成了什么样。`,
          `延伸：用队列长度控制，让满树 1 到 7 每层单独打印一行，写出三行输出。`,
          `延伸：把 queue 换成 stack 试一次，看结果像不像一条路走到底，说说为什么。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：层序靠队列先进先出，根入队、取队首打印、左右孩子排队尾，同一层永远比下一层先出场，一层一层扫完。` }
      ]
    }
  ]
};
