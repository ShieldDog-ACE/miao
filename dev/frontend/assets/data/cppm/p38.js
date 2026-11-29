/* 喵站 · C++ 掌握 正文分部 p38：第 187–190 课（L6-02 栈与队列，四篇）
 *
 * 源稿：187_栈是什么.cpp / 188_栈实战括号配对检查.cpp / 189_队列是什么.cpp / 190_循环队列治好"假溢出".cpp。
 * 款式与规矩同 cppm/p01.js：六栏课式、正文里零反引号、交叉引用只往回指、
 * 栈顶序列、配对结果、假溢出与取模下标等数字均本机 g++ -std=c++23 实跑。
 */
window.MIAO_CPPM_P38 = {
  chapters: [
    {
      id: `m187`, title: `第 187 课 · 栈是什么：食堂摞盘子，最后放的最先拿`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：弄明白后进先出是怎么回事，拿 vector 的尾巴当栈口，把放一个、拿走一个、看栈顶这三件事写顺手。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `食堂窗口旁边总有一摞盘子。阿姨洗完一个就往最上面摞一个，同学来拿的时候也是从最上面拿。谁都够不着中间那只，更够不着最底下那只。于是这摞盘子天然守一条规矩：**最后放上去的，最先被拿走**。这条规矩有个正经名字叫后进先出，英文缩写 LIFO。栈就是把这条规矩做成的一种数据摆放方式。` },
        { t: `p`, text: `栈的关键不在「能装东西」，而在**只开一个口**。进从这里进，出也从这里出，中间和底下不许碰。你可以想一想，如果允许从底下抽盘子，上面一摞就会整片塌下来；栈正是靠「只动一头」才稳。所以栈上只允许三个动作：往顶上放一个、把顶上拿走、看看顶上是谁。就这三样，多一样都没有。` },
        { t: `ul`, items: [
          `**后进先出**：最后放上去的那只，最先被拿走，和排队买饭正好相反。`,
          `**只动一头**：放、拿、看全在同一端，另一头永远封死。`,
          `**数量随时变**：摞了几只就是几只，函数上叫 size()，空了就不能再拿。`
        ]},
        { t: `p`, text: `为什么值得为这么简单的规矩单开一课？因为生活里很多事情的天然形状就是一摞盘子：浏览器点后退，退回的是刚刚看过的那一页，不是最早那一页；编辑器按撤销，撤掉的是上一步操作；程序里函数一个调一个，返回时也是后进去的先出来。它们共有的特点就是「最近发生的，先处理」。认出这个形状，你就知道该请栈出场了。` },
        { t: `p`, text: `在 C++ 里，你手上的 vector 天生就能当这摞盘子用，一行新东西都不用学：尾部 push_back 就是往上摞一只，back() 就是看看顶上是谁，pop_back() 就是把顶上那只拿走。栈口开在 vector 的尾巴上，而下标 0 那一头是盘底，永远不动。` },
        { t: `svg`, caption: `左边一摞盘子只从顶上进出，右边是同一个栈在 vector 里的样子：下标 0 是盘底，back() 才是栈顶`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 270">
  <g font-size="16" fill="#142639">
    <text x="24" y="26" font-weight="700">一摞盘子就是一个栈：只从顶上加、只从顶上拿</text>
  </g>
  <g fill="#eaf3fb" stroke="#00599c" stroke-width="2">
    <ellipse cx="140" cy="232" rx="74" ry="15"/>
    <ellipse cx="140" cy="200" rx="74" ry="15"/>
  </g>
  <ellipse cx="140" cy="164" rx="74" ry="15" fill="#fff1d9" stroke="#b8722b" stroke-width="2"/>
  <g font-size="15" text-anchor="middle" fill="#142639">
    <text x="140" y="237">1</text><text x="140" y="205">2</text><text x="140" y="169" fill="#b8722b">3</text>
  </g>
  <g font-size="15" fill="#33465e">
    <text x="42" y="258">盘底，不动</text>
    <text x="222" y="160" fill="#b8722b">栈顶</text>
  </g>
  <g stroke="#b8722b" stroke-width="2" fill="none">
    <line x1="268" y1="118" x2="268" y2="142"/>
    <polygon points="268,150 261,138 275,138" fill="#b8722b" stroke="none"/>
  </g>
  <text x="230" y="106" font-size="15" fill="#b8722b">push 4</text>
  <g font-size="15" fill="#142639">
    <rect x="330" y="72" width="280" height="34" fill="#fff1d9" stroke="#b8722b"/>
    <rect x="330" y="116" width="280" height="34" fill="#eaf3fb" stroke="#00599c"/>
    <rect x="330" y="160" width="280" height="34" fill="#eaf3fb" stroke="#00599c"/>
  </g>
  <g font-size="15" fill="#142639">
    <text x="344" y="94">st.back() 是 3，栈顶</text>
    <text x="344" y="138">st[1] 是 2，中间摸不到</text>
    <text x="344" y="182">st[0] 是 1，盘底</text>
  </g>
  <text x="330" y="222" font-size="15" fill="#33465e">拿走只能从顶上：先 back() 看，再 pop_back() 拿</text>
  <text x="330" y="250" font-size="15" fill="#33465e">size() 是 3，说明摞着三只盘子</text>
</svg>` },
        { t: `h2`, text: `怎么做` },
        { t: `p`, text: `动手就三步，和摞盘子一模一样。**第一步摞**：要放谁，就 push_back 谁，新来的永远压在最上面。**第二步看**：想知道现在顶上是几号，读 back()，它只看不动，盘子还在。**第三步拿**：pop_back() 把顶上那只撤掉，数量减一。三步合起来就是一次完整的进出，写熟了闭着眼也不会错。` },
        { t: `p`, text: `标准库另外还准备了一个叫 std::stack 的现成货架，接口换成 push、top、pop 三个词，意思和上面完全一样。它的底盘默认不是 vector，而是双端队列，但那属于实现细节；对你来说重要的差别是：std::stack 故意不给下标、不给遍历，就是怕你伸手去够中间。想要「规矩的栈」用它，想要「随手能翻的 vector」就用尾巴。` },
        { t: `p`, text: `什么时候该请栈出场？看两条：数据是不是一个一个进来、又一个一个出去；出去的顺序是不是恰好倒过来。两条都中，基本就是栈。反过来，如果你需要按编号随机取、需要从头到尾扫一遍，那就是 vector 的活，别硬塞给栈。选错结构的代价不在写不出来，而在写出来之后每一步都别扭——想取中间那只盘子，只能把上面的全搬走再搬回来。` },
        { t: `h2`, text: `演示 1 · vector 当一摞盘子` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <vector>
int main() {
    std::vector<int> st;
    st.push_back(1);                     // 摞上 1，在最底下
    st.push_back(2);                     // 摞上 2
    st.push_back(3);                     // 摞上 3，变成栈顶
    std::println("栈顶 {} 大小 {}", st.back(), st.size());
    st.pop_back();                       // 把栈顶 3 拿走
    std::println("弹掉一个后栈顶 {} 大小 {}", st.back(), st.size());
    return 0;
}` },
        { t: `p`, text: `本机实测两行：栈顶 3 大小 3；弹掉一个后栈顶 2 大小 2。三只盘子摞好之后，back() 报的是最后放进去的 3；pop_back 一撤，顶上立刻换成 2，数量也从 3 掉到 2。整段没有一处下标运算，全靠尾巴进出，这就是栈的写法。` },
        { t: `p`, text: `有一个细节必须现在说清：pop_back() **只负责拿走，不负责告诉你拿的是谁**。它的返回值是空的，想边拿边知道，得先 back() 读一眼，再 pop_back() 撤掉。很多人第一次写 int x = st.pop_back() 会直接编译不过，不是编译器刁难你，是设计上就不打算给。` },
        { t: `h2`, text: `演示 2 · 浏览器后退，就是 pop 一次` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <string>
#include <vector>
int main() {
    std::vector<std::string> pages;
    for (const std::string& p : {"首页", "课程", "详情"}) {
        pages.push_back(p);              // 每打开一页就摞一只
        std::println("进入 {} 栈顶 {}", p, pages.back());
    }
    pages.pop_back();                    // 按一次后退
    std::println("返回一次后栈顶 {} 大小 {}", pages.back(), pages.size());
    return 0;
}` },
        { t: `p`, text: `实测四行：进入 首页 栈顶 首页；进入 课程 栈顶 课程；进入 详情 栈顶 详情；返回一次后栈顶 课程 大小 2。连着开三页，后退一次回到的是课程，不是首页——栈只认最后放进去的那一页。要是浏览器把历史做成一排数组、后退时去数「当前是第几页」，那也能做，只是每退一次都得自己维护那个计数器；用栈就省了这本账，退一步就是 pop 一次。` },
        { t: `p`, text: `这也解释了为什么后退之后一旦打开新页面，原来的前进记录就没了：新页面摞在顶上，旧的那条被压住，再往后只能从新页面接着走。浏览器的前进后退把两摞都留着，一摞装退路一摞装去路，但每一摞本身的规矩还是后进先出。你写程序时遇到「最近一次」「上一步」「回退」这类词，先想想是不是一摞盘子。` },
        { t: `h2`, text: `演示 3 · 换成 std::stack，接口换三个词` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <stack>
int main() {
    std::stack<int> st;
    for (int x : {1, 2, 3}) st.push(x);
    std::println("顶 {} 大小 {}", st.top(), st.size());
    st.pop();
    std::println("pop 之后顶 {} 大小 {}", st.top(), st.size());
    st.push(9);
    std::println("再 push 9 之后顶 {}", st.top());
    return 0;
}` },
        { t: `p`, text: `实测三行：顶 3 大小 3；pop 之后顶 2 大小 2；再 push 9 之后顶 9。同一摞盘子换个壳，行为一模一样：push 往上摞，top 看顶上，pop 撤顶上。9 是最后进去的，所以它立刻成了栈顶——后进先出这条规矩不认数字大小，只认先后。注意 size() 报的始终是当前摞着几只，撤一只少一只，再摞一只又加回来，这个数字就是判断空不空的唯一依据。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `**以为 pop 会把值交出来。**写 int x = st.pop_back() 直接编译报错，因为 pop 返回的是空类型；要值就先 back() 存一份，再 pop_back()。`,
          `**空栈上取栈顶。**栈空的时候 back() 或 top() 没有任何保证，本机实测轻则读数乱、重则当场崩；取之前先用 empty() 问一句，这是硬规矩。`,
          `**把下标 0 当栈顶。**st[0] 是盘底，只有一只盘子时它俩碰巧一样，一摞起来就错了；栈顶永远是 back()。`,
          `**想用范围 for 遍历 std::stack。**它压根不提供 begin 和 end，编译直接报找不到成员；要挨个看，用 vector 那套。`,
          `**pop 完接着用旧栈顶。**撤掉之后那个值已经不在栈里，却还拿变量里的副本当栈顶用，逻辑上就错位了。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `再 push 两个页面、pop 一次，打印每次的栈顶。`,
          `思考：食堂摞盘子为什么天然是个栈？`,
          `延伸：把摞的顺序换成 5、4、3，先在纸上写出三次栈顶，再运行对答案。`,
          `延伸：故意对空栈 pop_back 一次，把看到的现象记下来；这行别留在要交的作业里。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：栈只开一个口，最后放进去的最先拿出来；vector 的尾巴就是那个口。` }
      ]
    },
    {
      id: `m188`, title: `第 188 课 · 括号配对：开一个栈，左括号进右括号出`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：拿一个栈从左往右扫一遍式子，左括号进栈、右括号跟栈顶对暗号，把括号是否配对一次判准。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `括号配对的规矩有两条：左右数量得一样，而且不许交叉。第二条最容易被忽略。看 "([)]"：两个左括号、两个右括号，数量完全对得上，可它就是错的。错在哪？最里层先开的是圆括号，按理该由右圆括号来关，结果方括号抢在它前头先关了。换句话讲：**最后打开的那一层，必须最先关上**。这句话你上一课刚背过——后进先出，正是栈的规矩。` },
        { t: `p`, text: `所以配对这件事，交给栈来模拟最自然。从左往右扫每一个字符：碰上左括号就 push 进栈，它变成当前最里层、也是最近打开的那一层；碰上右括号，它必须和栈顶配成一对，配上了就 pop，表示这一层关好了、退回外面一层；配不上，或者栈里根本没有东西可配，当场就能判不配对。` },
        { t: `p`, text: `拿 "{[()]}" 亲手走一遍：{ 进栈，[ 进栈，( 进栈，此刻从底到顶是 { [ (，最里层就是 (；读到 )，栈顶正是 (，弹掉；读到 ]，栈顶是 [，弹掉；读到 }，栈顶是 {，弹掉；扫完，栈空。整趟下来只动过栈顶，底下那几只从头到尾没被翻出来过——这不是巧合，正是因为配对永远发生在最里层，而最里层恰好就是栈顶。` },
        { t: `ul`, items: [
          `**左括号进**：读到 ( [ { 就 push，进一层。`,
          `**右括号对**：拿栈顶比类型，对不上立刻判失败。`,
          `**收尾查空**：扫完全部字符，栈必须空，非空就说明还有层没关。`
        ]},
        { t: `p`, text: `为什么开头和结尾两头都要查？先看 ")( "，第一个字符就是右括号，此时栈里空的，压根没有左括号能跟它配，这是「右括号多了一个」，在开头就暴露。再看 "(()"，一路扫下来顺顺当当，扫完栈里还剩一个左括号没人关，这是「左括号少了右括号」，只有结尾查空才抓得住。一头管多出来的右括号，一头管没人关的左括号，漏掉哪头都有一类错会被放过去。写的时候把这三件事当清单逐条勾，别凭手感，三件都过才算过关。` },
        { t: `svg`, caption: `扫描 "{[()]}" 的六步：左括号一路压进栈，右括号每次只跟栈顶对暗号，最后栈空才算配对`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320">
  <text x="24" y="24" font-size="16" font-weight="700" fill="#142639">栈顶永远是最里层：读一个字符，栈只动顶上那一格</text>
  <g font-size="15" fill="#33465e">
    <text x="54" y="56">读到</text>
    <text x="120" y="56">栈里的样子（右边是栈顶）</text>
    <text x="400" y="56">这一步在做什么</text>
  </g>
  <g font-size="15" fill="#142639">
    <rect x="54" y="66" width="52" height="32" fill="#eaf3fb" stroke="#00599c"/><text x="72" y="88">{</text>
    <rect x="120" y="66" width="250" height="32" fill="#f4f7fa" stroke="#5b7a95"/><text x="132" y="88">{</text>
    <text x="400" y="88">push，开一层</text>
    <rect x="54" y="102" width="52" height="32" fill="#eaf3fb" stroke="#00599c"/><text x="72" y="124">[</text>
    <rect x="120" y="102" width="250" height="32" fill="#f4f7fa" stroke="#5b7a95"/><text x="132" y="124">{&#160;&#160;[</text>
    <text x="400" y="124">push，再开一层</text>
    <rect x="54" y="138" width="52" height="32" fill="#eaf3fb" stroke="#00599c"/><text x="72" y="160">(</text>
    <rect x="120" y="138" width="250" height="32" fill="#f4f7fa" stroke="#5b7a95"/><text x="132" y="160">{&#160;&#160;[&#160;&#160;(</text>
    <text x="400" y="160">push，最里层</text>
    <rect x="54" y="174" width="52" height="32" fill="#fff1d9" stroke="#b8722b"/><text x="72" y="196">)</text>
    <rect x="120" y="174" width="250" height="32" fill="#fffdf5" stroke="#b8722b"/><text x="132" y="196">{&#160;&#160;[</text>
    <text x="400" y="196">栈顶是 (，对上，pop</text>
    <rect x="54" y="210" width="52" height="32" fill="#fff1d9" stroke="#b8722b"/><text x="72" y="232">]</text>
    <rect x="120" y="210" width="250" height="32" fill="#fffdf5" stroke="#b8722b"/><text x="132" y="232">{</text>
    <text x="400" y="232">栈顶是 [，对上，pop</text>
    <rect x="54" y="246" width="52" height="32" fill="#fff1d9" stroke="#b8722b"/><text x="72" y="268">}</text>
    <rect x="120" y="246" width="250" height="32" fill="#fffdf5" stroke="#b8722b"/><text x="132" y="268">空</text>
    <text x="400" y="268">栈顶是 {，对上，pop</text>
  </g>
  <text x="54" y="306" font-size="15" fill="#b8722b">六步走完栈是空的：每一层都关上了，判配对</text>
</svg>` },
        { t: `h2`, text: `怎么做` },
        { t: `p`, text: `落地三步。**第一步备栈**：开一个 vector<char> 当栈，一个字符类型就够，不用管括号之外的东西。**第二步扫**：一趟 for 走过字符串里每个字符；左括号那支只做 push，右括号那支要做三件事——先问栈空不空、再比栈顶对不对、最后 pop。**第三步收尾**：循环走完，看栈空不空，空就是配对，不空就是不配对。` },
        { t: `p`, text: `比栈顶别写一长串 if。最省事的是用一个字符记住「这个右括号要的另一半」：右圆括号要左圆括号，右方括号要左方括号，右花括号要左花括号。一行三目就能表达，还不容易漏。写成 if 链也能跑，但三种括号一展开就是五六个分支，少写一个，那一类括号就永远判错。栈里只存左括号字符本身就够了，位置、配对关系这些信息，栈用进出的先后替你记着；要是还想报告错在第几个字符，那才需要让栈里存下标。` },
        { t: `h2`, text: `演示 1 · 先只认圆括号` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <string>
#include <vector>
bool ok(const std::string& s) {
    std::vector<char> st;
    for (char c : s) {
        if (c == '(') st.push_back(c);
        else if (c == ')') {
            if (st.empty() || st.back() != '(') return false;
            st.pop_back();
        }
    }
    return st.empty();
}` },
        { t: `code`, lang: `c++`, code: `// 接上一段：判定写好了，四个式子一次跑完
#include <print>
#include <string>
int main() {
    for (const std::string& s : {"()()", "(())", "(()", "())"})
        std::println("{} -> {}", s, ok(s) ? "配对" : "不配对");
    return 0;
}` },
        { t: `p`, text: `本机实测四行：()() -> 配对；(()) -> 配对；(() -> 不配对；()) -> 不配对。前两个写得都对，一个好在一来一回，一个好在一层套一层；后两个各露一种破绽：(()) 减掉一个右括号变成 (()，扫完剩一个左括号没人关；()() 减掉一个左括号变成 ())，右括号多出来一个。` },
        { t: `p`, text: `注意 ()() 中间那一段：第一个 ( 刚进栈就被 ) 弹掉，栈一度是空的。这不是错——空栈只说明当前这一层关完了，不代表整个式子到此结束，后面还能再开一层。所以判空必须放在整个循环之后，不能放在中途：中途见空就判失败的话，()() 反而会被误杀。这类边界条件最磨人，写完别急着相信，拿 ()()、(() 两头各跑一遍再收工。` },
        { t: `h2`, text: `演示 2 · 三种括号，让 "{[()]}" 通过` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <string>
#include <vector>
int main() {
    std::string s = "{[()]}";
    std::vector<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') { st.push_back(c); continue; }
        char need = c == ')' ? '(' : c == ']' ? '[' : '{';
        if (st.empty() || st.back() != need) { std::println("不配对 ✗"); return 0; }
        st.pop_back();
    }
    std::println("{}", st.empty() ? "配对 ✓" : "不配对 ✗");
}` },
        { t: `p`, text: `实测这一版输出一行：配对 ✓。三个左括号依次压进栈，读到 ) 时栈顶正是 (，弹掉；读到 ] 时栈顶是 [，弹掉；读到 } 时栈顶是 {，弹掉；最后栈空。把 s 换成 "([)]" 再跑，实测立刻变成 不配对 ✗——数量一样、种类也一样，坏在顺序：圆括号还压在栈里没关，方括号就想先关，栈顶对不上，当场失败。也正因为暗号是「栈顶那一个」而不是「栈里任意一个」，交错嵌套才藏不住。` },
        { t: `h2`, text: `演示 3 · 两种坏式子各踩一个坑` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <string>
#include <vector>
bool ok(const std::string& s) {
    std::vector<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') { st.push_back(c); continue; }
        if (st.empty() || st.back() != (c == ')' ? '(' : c == ']' ? '[' : '{')) return false;
        st.pop_back();
    }
    return st.empty();
}` },
        { t: `code`, lang: `c++`, code: `// 接上一段：一个坏在开头，一个坏在交叉
#include <print>
int main() {
    std::println(")( -> {}", ok(")(") ? "配对" : "不配对");
    std::println("([)] -> {}", ok("([)]") ? "配对" : "不配对");
}` },
        { t: `p`, text: `实测两行：)( -> 不配对；([)] -> 不配对。第一个在循环第一圈就出事：栈是空的，来的却是右括号，没有暗号可对，后面的左括号根本没机会进栈。第二个一路把三个左括号压进去，读到 ) 时栈顶是 [，暗号对不上。假如你只在最后查一次栈空、中途完全不做比对，"([)]" 会被判成配对——数量确实一样，错就错在没人检查顺序。` },
        { t: `p`, text: `这时可能有人想：那我干脆数一数左括号几个、右括号几个，相等就算配对，岂不省事？只认一种括号时它确实凑合，一加上方括号、花括号就立刻失效："([)]" 左右各两个，计数器毫无怨言，栈却一眼看出问题。类型和顺序这两件事，光靠计数器记不住，还是得靠栈一层一层对暗号。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `**忘了最后查栈空。**"(()" 中途每次都顺，扫完还剩一个左括号没关；不查空就直接打印配对，错得很自然，等于只看开头、不看结尾。`,
          `**只数括号个数。**数量相等不等于配对，"([)]" 左右各两个，照样是错的；必须比栈顶的类型，数量只是最粗的一道筛子。`,
          `**栈空还敢取栈顶。**")(" 的第一个字符就会去读 st.back()，空 vector 上取 back 没有任何保证，本机实测当场崩；先判 empty()。`,
          `**暗号表写反。**把右圆括号要的另一半写成方括号，所有输入都判不配对，而且程序不报错，只是答案全反；三目写得再短，也要把每个分支对着括号念一遍。`,
          `**else 分支兜住了普通字符。**空格、字母被当成右括号处理，一进来就失败；先认左括号，再认三种右括号，剩下的字符一律跳过，别用 else 一把兜住。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `支持 '{' '}'：让 "{[()]}" 输出配对 ✓`,
          `试试 ")("：为什么开头结尾两头都要查？`,
          `延伸：把 "([)]" 和 "([]{})" 都过一遍，先在纸上写答案再运行。`,
          `延伸：往式子里塞几个空格，看判定结果受不受影响。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：左括号进栈，右括号跟栈顶对暗号，扫完栈空才算真配对。` }
      ]
    },
    {
      id: `m189`, title: `第 189 课 · 队列是什么：排队买饭，先来的先打菜`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：认清先进先出这条规矩，用 vector 从尾巴进、从脑袋出模拟排队，再用 std::queue 把同一件事写短。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `食堂中午的队伍，谁都见过。新来的同学老老实实站到队尾，打饭阿姨只从队首叫人。谁先进队，谁就先打到饭；后来的只能排在后面等。这条规矩叫先进先出，英文缩写 FIFO。队列就是把这条规矩做成的一种数据摆放方式。` },
        { t: `p`, text: `和栈比一比，差别就在开几个口。栈只开一个口，进和出挤在同一头；队列开两个口，**一头只进、另一头只出**，两个口各管各的，谁也别想从入口出去，谁也别想从出口插进来。所以栈是「最后来的先走」，队列是「最早来的先走」，两句话正好相反。正因为两个口分得清，队列才敢承诺公平：谁先到谁先被服务，后来的人插不到前面去。` },
        { t: `p`, text: `两条纪律带出一个好性质：队首那个人，永远是等得最久的那个。队伍不会因为谁嗓门大就换人，也不会让谁从中间挤进去。程序里凡是「先来先服务」的活儿，排的都是这种队：打印任务按提交顺序打、消息按到达顺序处理、宽度优先搜索按层一圈圈往外走，背后都是一条队列。` },
        { t: `p`, text: `拿两个常见场景对照一下就清楚了。浏览器后退是一摞盘子，你退的永远是最新的那一页，所以用栈；食堂叫号是排队，叫到的永远是最早来的那一位，所以用队列。再把话说绝一点：凡是「越新越优先」的，往栈上想；凡是「越老越优先」的，往队列上想。这一条判断标准比背定义管用，因为它是从规矩本身推出来的，而不是从名字猜的。` },
        { t: `ul`, items: [
          `**尾巴进**：新来的站队尾，一步也不许插到前面。`,
          `**脑袋出**：只有队首能走，走完后面的人自动补上来。`,
          `**长度就是人数**：size() 报几个人在等，空了就没法再叫人。`
        ]},
        { t: `svg`, caption: `队列开两个口：新同学从队尾进，打饭从队首出，中间的人只能往前走，不能横插`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 270">
  <text x="24" y="26" font-size="16" font-weight="700" fill="#142639">队列两头各开一个口：尾巴进、脑袋出</text>
  <g font-size="15">
    <rect x="130" y="96" width="100" height="54" rx="6" fill="#fff1d9" stroke="#b8722b" stroke-width="2"/>
    <rect x="238" y="96" width="100" height="54" rx="6" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/>
    <rect x="346" y="96" width="100" height="54" rx="6" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/>
    <text x="180" y="130" text-anchor="middle" fill="#b8722b">小明</text>
    <text x="288" y="130" text-anchor="middle" fill="#142639">小红</text>
    <text x="396" y="130" text-anchor="middle" fill="#142639">小刚</text>
  </g>
  <g font-size="15" fill="#33465e">
    <text x="154" y="82">队首</text>
    <text x="370" y="82">队尾</text>
    <text x="46" y="128">打饭出口</text>
    <text x="466" y="128">新同学入口</text>
  </g>
  <g stroke="#b8722b" stroke-width="2" fill="none">
    <line x1="118" y1="123" x2="62" y2="123"/>
    <polygon points="54,123 68,116 68,130" fill="#b8722b" stroke="none"/>
  </g>
  <g stroke="#00599c" stroke-width="2" fill="none">
    <line x1="460" y1="123" x2="600" y2="123"/>
    <polygon points="608,123 594,116 594,130" fill="#00599c" stroke="none"/>
  </g>
  <text x="130" y="186" font-size="15" fill="#33465e">小明只等过零个人，先走；小红接着变成队首</text>
  <text x="130" y="216" font-size="15" fill="#33465e">栈只开一个口，队列开两个口，这是它们最大的分别</text>
  <text x="130" y="246" font-size="15" fill="#33465e">中间的人不会横着插进来，只会一步一步往前挪</text>
</svg>` },
        { t: `h2`, text: `怎么做` },
        { t: `p`, text: `用 vector 当队伍，三个动作对应三个词。**排队**：push_back 把新名字加到末尾，等于站到队尾。**看队首**：front() 就是第一格的那个人，只看不叫号。**出队**：erase(line.begin()) 把第一格删掉，后面所有名字整体往前挪一格，第二个人自动变成队首。三步连着写，就是一次完整的「来一个人、走一个人」。` },
        { t: `p`, text: `标准库另外有个 std::queue，接口换成 push、front、pop，意思和上面一样。它不给下标、不给遍历，也不让你往中间伸手，就是逼你老老实实从两头操作。底盘默认是双端队列，这是实现细节；你需要记住的是：std::queue 上的 pop 只把人送走，不把名字交给你，想知道是谁，得先 front() 看一眼。` },
        { t: `p`, text: `erase(line.begin()) 这句话，第一次看容易犯迷糊：为什么不能直接写 line.erase(0)？因为 erase 要的是「哪一格」的位置，不是一个序号，而 line.begin() 正是第一格的位置。删完之后那个位置上的名字换了人，后面的整体往前补位，长度减一。你可以把它想成队伍往前挪了一步：不是把某个人拎走就完事，而是每个人都得跟上一步。` },
        { t: `h2`, text: `演示 1 · vector 排一队，一个个打饭` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <string>
#include <vector>
int main() {
    std::vector<std::string> line{"小明", "小红", "小刚"};
    while (!line.empty()) {
        std::println("{} 打到饭，队伍还剩 {} 人", line.front(), line.size());
        line.erase(line.begin());        // 队首走人，后面整体前移
    }
    std::println("窗口空了，队伍长度 {}", line.size());
}` },
        { t: `p`, text: `本机实测四行：小明 打到饭，队伍还剩 3 人；小红 打到饭，队伍还剩 2 人；小刚 打到饭，队伍还剩 1 人；窗口空了，队伍长度 0。顺序和进队时一模一样，一个都没插队。关键在 erase(line.begin()) 那一行：删掉第一格之后，后面的人整体前移，下一次 front() 自动变成下一个人——你不需要自己记「轮到谁了」，队伍自己会往前挪。` },
        { t: `p`, text: `还有一点值得注意：循环条件写的是 !line.empty()，不是固定跑三次。队伍有几个人就跑几圈，将来加人减人，这个循环一个字都不用改。这也是容器比数组顺手的地方：长度是问出来的，不是背下来的。` },
        { t: `h2`, text: `演示 2 · 再来两位同学，看队首要等几个人` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <string>
#include <vector>
int main() {
    std::vector<std::string> line{"小红", "小刚"};
    line.push_back("小美");
    line.push_back("小强");
    std::println("队伍 {} 人，队首 {} 前面等 {} 人", line.size(), line.front(), line.size() - 1);
    line.erase(line.begin());
    std::println("走一个后队首 {}，前面等 {} 人", line.front(), line.size() - 1);
}` },
        { t: `p`, text: `实测两行：队伍 4 人，队首 小红 前面等 3 人；走一个后队首 小刚，前面等 2 人。两位新同学 push_back 之后排在队尾，队首一点没变，还是最早来的小红。用 size() 减一算前面等的人数，是因为队伍长度把队首本人也算进去了；要报「他前面还有几个」，就得把这一个减掉。` },
        { t: `p`, text: `这也是任务里那个问法的用意：size() 报的是整条队伍的人数，含队首自己。写界面时这两种数字都得会算——「还有几个人在等」用 size()，「队首前面还有几位」用 size() 减一，差一位看着小事，报错了就是少一个人多一个人。队伍走空的时候两个数都是 0，减一可得留个心眼，别在空队伍上算。` },
        { t: `h2`, text: `演示 3 · 换成 std::queue，三个词搞定` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <queue>
#include <string>
int main() {
    std::queue<std::string> q;
    for (const std::string& name : {"小明", "小红", "小刚"}) q.push(name);
    std::println("队首 {}，队伍 {} 人", q.front(), q.size());
    q.pop();
    std::println("走一个后队首 {}，队伍 {} 人", q.front(), q.size());
    q.push("小美");
    std::println("小美排到队尾，队首还是 {}", q.front());
}` },
        { t: `p`, text: `实测三行：队首 小明，队伍 3 人；走一个后队首 小红，队伍 2 人；小美排到队尾，队首还是 小红。push 只往队尾加，pop 只从队首拿，谁先来谁先走，全程没有一处下标。队伍空着的时候别叫 front，先问一句 empty，这是和栈一样的保命习惯。队列只认先后、不认大小，这一点也和栈一样。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `**erase 里写了个 0。**line.erase(0) 编译不过，因为它要的是位置（迭代器），不是序号；队首的位置写 line.begin()。`,
          `**拿 pop_back 当出队。**pop_back 删的是最后一个人，删着删着队列就变成栈了，顺序整个反过来；本课那队人按这个写法会变成小刚、小红、小明。`,
          `**空队伍上叫队首。**line.front() 在空 vector 上没有任何保证，本机实测直接崩；先 !empty() 再取。`,
          `**以为 erase 不要钱。**删第一格要把后面所有人整体前移一格，队伍越长越费；一百人的队伍每走一个人就要搬九十九次，队伍一长这笔账就压得人喘不过气，下一篇就治它。`,
          `**在 std::queue 上写下标。**q[0] 编译不过，它压根不提供这个口；要随机访问，说明你该用 vector 或双端队列，别跟接口较劲。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `再来 2 个同学排队，输出队首要等几个人（line.size()）`,
          `想想：erase 头部要挪动后面所有人，有没有更快的方式？（下一篇揭晓）`,
          `延伸：把队伍换成五个名字，先猜打饭顺序，再运行对答案。`,
          `延伸：故意用 pop_back 出队一次，看看顺序乱成什么样。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：队列两个口，尾巴进、脑袋出；先来的先走，谁也插不了队。` }
      ]
    },
    {
      id: `m190`, title: `第 190 课 · 循环队列：跑道跑到底，从 0 接着来`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看穿假溢出是怎么来的，用取模把数组首尾接成一个圈，让固定的几格反复用下去。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `上一课收尾留了个问题：vector 出队一次，后面所有人整体前移一格，队伍一长就费得厉害。这回换个思路——人不动，动的是两个记号。开一排固定格子的数组，head 记住队首在第几格，size 记住排了几个人，队尾在哪一格现算。出队不搬人，只把 head 往右挪一格；入队不搬人，只往算出来的空格里放。` },
        { t: `p`, text: `可一排格子有头有尾。人数一多，队尾迟早走到最后一格；队首再往右挪，前面空出来的格子就永远用不上了。这种「明明有空位，却因为下标走到尽头而进不来」的情况，就叫**假溢出**：假在数组没满，溢出在下标越界。` },
        { t: `p`, text: `治它只要一个动作：下标走到头，就回到 0 重来。5 格的数组，走到 5 就等于 0，等于 6 就当 1——这正是取余数在做的事。于是第 5 格后面接的不是墙，而是第 0 格；整排格子首尾相接，变成一条环形的跑道。` },
        { t: `ul`, items: [
          `**人不动，记号动**：出队只挪 head，入队只改 size，谁也不用搬家。`,
          `**下标全取模**：(head + size) % 5 算出下一个空位，走到头自动回 0。`,
          `**满不满看 size**：size 等于容量就是满，别拿 head 和队尾相等去猜，那个条件空和满都成立。`
        ]},
        { t: `svg`, caption: `五格排成一圈：head 在 2 号格，三个人占着 2、3、4，下一个空位绕回 0 号格`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280">
  <text x="24" y="26" font-size="16" font-weight="700" fill="#142639">下标取模之后，第 5 格后面接的是第 0 格</text>
  <g font-size="15">
    <rect x="40" y="96" width="84" height="52" fill="#fff1d9" stroke="#b8722b" stroke-width="2"/>
    <rect x="140" y="96" width="84" height="52" fill="#f4f7fa" stroke="#5b7a95" stroke-width="2"/>
    <rect x="240" y="96" width="84" height="52" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/>
    <rect x="340" y="96" width="84" height="52" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/>
    <rect x="440" y="96" width="84" height="52" fill="#eaf3fb" stroke="#00599c" stroke-width="2"/>
    <text x="82" y="128" text-anchor="middle" fill="#b8722b">4</text>
    <text x="182" y="128" text-anchor="middle" fill="#33465e">空</text>
    <text x="282" y="128" text-anchor="middle" fill="#142639">1</text>
    <text x="382" y="128" text-anchor="middle" fill="#142639">2</text>
    <text x="482" y="128" text-anchor="middle" fill="#142639">3</text>
    <text x="82" y="170" text-anchor="middle" fill="#33465e">0 号格</text>
    <text x="182" y="170" text-anchor="middle" fill="#33465e">1 号格</text>
    <text x="282" y="170" text-anchor="middle" fill="#33465e">2 号格</text>
    <text x="382" y="170" text-anchor="middle" fill="#33465e">3 号格</text>
    <text x="482" y="170" text-anchor="middle" fill="#33465e">4 号格</text>
  </g>
  <g stroke="#00599c" stroke-width="2" fill="none">
    <line x1="282" y1="88" x2="282" y2="66"/>
    <polygon points="282,58 275,72 289,72" fill="#00599c" stroke="none"/>
    <line x1="82" y1="88" x2="82" y2="66"/>
    <polygon points="82,58 75,72 89,72" fill="#b8722b" stroke="none"/>
  </g>
  <g font-size="15" fill="#00599c">
    <text x="300" y="50">head = 2，队首</text>
  </g>
  <g font-size="15" fill="#b8722b">
    <text x="20" y="50">下一个空位 = (2 + 3) % 5 = 0</text>
  </g>
  <path d="M 482 156 C 482 226, 82 226, 82 182" stroke="#b8722b" stroke-width="2" fill="none" stroke-dasharray="6 4"/>
  <polygon points="82,174 75,188 89,188" fill="#b8722b" stroke="none"/>
  <text x="230" y="222" font-size="15" fill="#b8722b">4 号格后面不是墙，绕回 0 号格</text>
  <text x="60" y="262" font-size="15" fill="#33465e">队尾不是固定位置：它永远在 (head + size - 1) % 5 这一格</text>
</svg>` },
        { t: `h2`, text: `怎么做` },
        { t: `p`, text: `开口决就三步。**备料**：开一个固定容量的数组，head 记队首下标，size 记人数，两个都从 0 开始。**入队**：先看 size 是否等于容量，满了就拒绝；没满就把新值放进 (head + size) % 容量 这一格，再把 size 加一。**出队**：先取出 a[head] 存好，把 head 挪到 (head + 1) % 容量，最后 size 减一。三步里每一次下标运算都带取模，一个都不能漏。这套写法里没有一个循环在搬人，不管排多少人，入队出队都只是固定的几步，这正是它比 erase 快的地方。` },
        { t: `p`, text: `为什么满不满只看 size？因为在这条环上，队尾和队首重合有两种意思：一个人都没有，或者转了一整圈塞满了。光看两个下标分不出来，所以另外拿 size 记着人数，让「空」和「满」各有一个明确的数字。这也是循环队列比裸数组多一个变量的原因。` },
        { t: `p`, text: `把它想成操场跑道就顺了。五条格子是五个弯道，head 是你脚下这一格，size 是这一圈里排着的人数。跑到第五格不撞墙，抬脚就回到第一格；用掉几格，size 减几，跑过的格重新算空位。只要人数不超过格子数，这条跑道就能一直转下去，先来的先走、后来的补位，一格格转圈，永远不用把整队人往前搬。` },
        { t: `h2`, text: `演示 1 · 假溢出长什么样` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <vector>
int main() {
    std::vector<int> a(5, 0);
    int head = 2, size = 3;
    std::println("head {} size {} 队尾下标 {}", head, size, head + size);
    int tail = head + size;
    if (tail == 5) std::println("tail 撞到 {}，可 0、1 两格还空着", tail);
    std::println("取模写法 ({} + {}) % 5 = {}", head, size, (head + size) % 5);
}` },
        { t: `p`, text: `本机实测三行：head 2 size 3 队尾下标 5；tail 撞到 5，可 0、1 两格还空着；取模写法 (2 + 3) % 5 = 0。三个人占着 2、3、4 号格，下一个空位按老写法是 5——五格的数组根本没有 5 号格，可 0、1 明明空着。这一撞就是假溢出：不是没地方，是下标不肯回头。加上取模，5 变 0，正好落进空着的那一格。队伍要是一直这么单向走下去，空位会越攒越多，能排进来的人却越来越少。` },
        { t: `h2`, text: `演示 2 · 心算队尾在哪一格` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <vector>
int main() {
    std::vector<int> a(5, 0);
    int head = 3, size = 4;
    for (int i = 0; i < size; ++i) {
        int idx = (head + i) % 5;
        a[idx] = 10 + i;
        std::println("第 {} 号坐进 {} 号格", 10 + i, idx);
    }
    std::println("队尾元素在 {} 号格，值是 {}", (head + size - 1) % 5, a[(head + size - 1) % 5]);
}` },
        { t: `p`, text: `实测五行：第 10 号坐进 3 号格；第 11 号坐进 4 号格；第 12 号坐进 0 号格；第 13 号坐进 1 号格；队尾元素在 1 号格，值是 13。head 是 3，四个人依次占 3、4、0、1——走到 4 就绕回 0，绕完再到 1。队尾下标用 (head + size - 1) % 5 算，也就是 (3 + 4 - 1) % 5 等于 1，和数出来的最后一格对得上。` },
        { t: `p`, text: `这个减一是必须的：head + size 指的是「下一个空位」，队尾那个人坐在它前面一格。往前数一格也可能绕圈，所以外面还得套一层取模。心算的时候别死背公式，顺着环数四个人，落到哪格就是哪格，再用公式验一遍，两个结果对上了才说明真懂。` },
        { t: `h2`, text: `演示 3 · 包成 enqueue 和 dequeue` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <vector>
void enqueue(std::vector<int>& a, int& head, int& size, int x) {
    if (size == 5) { std::println("满了，{} 进不来", x); return; }
    a[(head + size) % 5] = x;
    ++size;
}
int dequeue(std::vector<int>& a, int& head, int& size) {
    int x = a[head];
    head = (head + 1) % 5;
    --size;
    return x;
}` },
        { t: `code`, lang: `c++`, code: `// 接上一段：两个函数写好了，拿固定的五格跑一轮
#include <print>
#include <vector>
int main() {
    std::vector<int> a(5, 0);
    int head = 0, size = 0;
    for (int x : {1, 2, 3, 4}) enqueue(a, head, size, x);
    int first = dequeue(a, head, size);
    int second = dequeue(a, head, size);
    std::println("出队 {} 和 {}", first, second);
    enqueue(a, head, size, 5); enqueue(a, head, size, 6);
    std::println("head {} size {}", head, size);
    std::println("队尾元素在 {} 号格", (head + size - 1) % 5);
}` },
        { t: `p`, text: `实测三行：出队 1 和 2；head 2 size 4；队尾元素在 0 号格。四个数塞进 0 到 3；出队两次，head 走到 2，队伍只剩 3 和 4；再入队 5、6，一个落在 (2 + 2) % 5 等于 4 号格，一个落在 (2 + 3) % 5 等于 0 号格——前面刚空出来的格子立刻被用上，一次也没搬过家。` },
        { t: `p`, text: `两次出队的顺序要留意：先 dequeue 拿到的 1 存进 first，后一次存进 second，打印才是 1 和 2。要是把两次调用直接塞进同一行 println 的两个空里，谁先算没有规定，打印顺序可能颠倒——这种坑编译器不报，只能自己把话拆开写。` },
        { t: `p`, text: `循环队列的这套算法，真正跑起来比搬家的版本省得多：入队出队都只用几步运算，跟队伍多长无关。所以固定容量的缓冲区几乎都这么写——键盘输入、网络收包、播放器缓冲，都是开一圈格子，进一个出一个。代价是容量必须事先定死，塞满了要么拒绝、要么覆盖最老的；要能无限长，就得换回动态数组并按需扩容。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `**忘了取模。**a[head + size] = x 写着顺手，跑到最后一格就越界；本课 5 格时 tail 撞到 5，实测直接错位，+size 之后一定要 % 容量。`,
          `**先加 size 再放数。**入队顺序必须是先算 (head + size) % 5 放进去，再把 size 加一；反过来会把新元素放到下下格，中间留个洞，取出来就是错的。`,
          `**拿 head 和队尾相等判满。**这条在环上空和满都成立，分不出来；人数用 size 单独记，满了看 size == 容量。`,
          `**减一时忘了负数。**head 回退写成 head - 1，走到 0 再减就是 -1，取模在负数上仍是负的；要写 (head - 1 + 5) % 5。`,
          `**遍历从 0 开始。**环形队列的第一个人在第 head 格，按 0、1、2 扫会把顺序打乱；要从 head 起走 size 步，每步对容量取模，走完正好绕一圈。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `心算：head=3、size=4 时，队尾元素存在哪个下标？`,
          `把入队、出队包装成 enqueue()/dequeue() 两个函数，让代码更像队列`,
          `延伸：把容量改成 8，head 和 size 各换三组值，先算队尾下标再运行对答案。`,
          `延伸：故意不取模跑一次入队，把越界那一刻的下标记下来。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：人不动，记号动；下标一取模，数组首尾相接，假溢出就没地方藏了。` }
      ]
    }
  ]
};



