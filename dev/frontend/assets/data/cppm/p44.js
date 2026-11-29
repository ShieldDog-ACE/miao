/* 喵站 · C++ 掌握 正文分部 p44：第 212–213 课（L6-06 堆收尾）
 *
 * 源稿：212_Top-K问题.cpp / 213_堆排序.cpp。
 * 款式与规矩同 cppm/p43.js：六栏课式、正文里零反引号、交叉引用只往回指、
 * 前十名、前五名、100 万数据的用时、堆排序每趟数组均本机 g++ -std=c++23 实跑。
 */
window.MIAO_CPPM_P44 = {
  chapters: [
    {
      id: `m212`, title: `第 212 课 · Top-K 问题：只要前 K 名，就养一个 K 人的小顶堆`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：一堆成绩里只想要前 K 名，别把整排排完再取头几个；只开 K 个座位，让最弱的那个守在门口，谁比它强就请它让位，最后剩下的一批就是前 K 名。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `上一课把整批人按从大到小吐了一遍。可现实里的排行榜很少要全部：热搜只挂前十，晋级只看前八，招聘只看前三个。把一万条数据整排一遍再取头三个，等于为了喝一口水把整口井抽干。这一课要的是一边看一边筛，看完之后手里只剩下有用的那几个，多余的当场扔掉。` },
        { t: `p`, text: `Top-K 的比方是只留 K 个座位。门口摆三把椅子，来一个人先坐空位；三把坐满之后，谁想进来都得先跟门口那位比一比。门口坐的是当前这三个里最弱的——这样一来，最弱的那位永远在最显眼的位置，抬眼就知道该不该换人，这正是堆顶的用处。` },
        { t: `p`, text: `所以这个座位堆必须是小顶堆，不能是大顶堆。小顶堆的台口站着最小值，也就是三个候选里垫底的那个；新来的人只要比它强，就把垫底的请走、自己坐进去，堆再顺手把新的垫底推到台口。要是用大顶堆，门口站着最强的，你一比就先把最强的赶走，留下的反而是最弱的那三个。` },
        { t: `p`, text: `为什么这么筛就一定对，一句话能说清：任何时刻，堆里装的都是「到目前为止见过的最好的 K 个」。来一个新数，它连这 K 个里最差的都比不过，就没资格进来；它比得过，被挤掉的只能是那个最差的。每一步都保住这条性质，整批走完，手里自然就是前 K 名。这是个不变量，不是碰运气。` },
        { t: `svg`, caption: `十个成绩、三个座位：99 进门把最弱的 72 挤走，座位换成 88 95 99，门口升到 88`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300">
  <g font-size="15" fill="#142639">
    <text x="24" y="26" font-weight="700">Top-K：只开 K 个座位，最弱的守在门口</text>
  </g>
  <g font-size="14" text-anchor="middle">
    <rect x="24" y="52" width="48" height="32" fill="#f4f7fa" stroke="#5b7a95"/><text x="48" y="74">88</text>
    <rect x="80" y="52" width="48" height="32" fill="#f4f7fa" stroke="#5b7a95"/><text x="104" y="74">72</text>
    <rect x="136" y="52" width="48" height="32" fill="#f4f7fa" stroke="#5b7a95"/><text x="160" y="74">95</text>
    <rect x="192" y="52" width="48" height="32" fill="#f4f7fa" stroke="#5b7a95"/><text x="216" y="74">61</text>
    <rect x="248" y="52" width="48" height="32" fill="#f4f7fa" stroke="#5b7a95"/><text x="272" y="74">84</text>
    <rect x="304" y="52" width="48" height="32" fill="#f4f7fa" stroke="#5b7a95"/><text x="328" y="74">90</text>
    <rect x="360" y="52" width="48" height="32" fill="#f4f7fa" stroke="#5b7a95"/><text x="384" y="74">55</text>
    <rect x="416" y="52" width="48" height="32" fill="#f4f7fa" stroke="#5b7a95"/><text x="440" y="74">78</text>
    <rect x="472" y="52" width="48" height="32" fill="#fffdf5" stroke="#b8722b" stroke-width="2"/><text x="496" y="74" fill="#b8722b">99</text>
    <rect x="528" y="52" width="48" height="32" fill="#f4f7fa" stroke="#5b7a95"/><text x="552" y="74">67</text>
  </g>
  <g font-size="14" fill="#7a8a9a" text-anchor="middle">
    <text x="48" y="104">1</text><text x="104" y="104">2</text><text x="160" y="104">3</text>
    <text x="216" y="104">4</text><text x="272" y="104">5</text><text x="328" y="104">6</text>
    <text x="384" y="104">7</text><text x="440" y="104">8</text><text x="496" y="104">9</text>
    <text x="552" y="104">10</text>
  </g>
  <polyline points="496,88 496,118 60,118 60,146" fill="none" stroke="#b8722b" stroke-width="2"/>
  <polygon points="60,154 54,142 66,142" fill="#b8722b"/>
  <text x="330" y="112" font-size="14" fill="#b8722b">99 来挑战</text>
  <g font-size="14" text-anchor="middle">
    <rect x="28" y="156" width="64" height="32" fill="#fffdf5" stroke="#b8722b" stroke-width="2" stroke-dasharray="6 4"/><text x="60" y="178" fill="#b8722b">72</text>
    <rect x="100" y="156" width="64" height="32" fill="#eaf3fb" stroke="#00599c"/><text x="132" y="178">88</text>
    <rect x="172" y="156" width="64" height="32" fill="#eaf3fb" stroke="#00599c"/><text x="204" y="178">95</text>
  </g>
  <text x="60" y="210" font-size="14" fill="#b8722b" text-anchor="middle">门口</text>
  <g font-size="14" fill="#142639">
    <text x="300" y="158">现在三个座位：</text>
    <text x="300" y="182">72 88 95，门口 72</text>
    <text x="300" y="216">99 换掉 72 之后：</text>
    <text x="300" y="240">88 95 99，门口 88</text>
    <text x="24" y="272">比门口那位弱的人连门都进不来，因为座位只有 K 个</text>
  </g>
</svg>` },
        { t: `h2`, text: `怎么做` },
        { t: `p`, text: `动手就四件事：声明一个小顶堆 seat；用 for 把数据走一遍；人数没到 K 就直接 push 把座位坐满；坐满之后，只有比台口强的人才享受 pop 掉旧的、push 进新的这一套动作。判断顺序别弄反——先问人数够不够，再问大小，颠倒过来就会在空堆上取台口。` },
        { t: `p`, text: `看完之后，手里那 K 个座位就是答案。小顶堆吐出来是从小到大，所以第一名排在最后面；要按名次念，就先把它们倒进一个 vector，再从后往前打。后面三个演示都用同一批十个成绩：88 72 95 61 84 90 55 78 99 67，三个座位。` },
        { t: `h2`, text: `演示 1 · 三个座位筛出前 3 名` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <queue>
#include <vector>
int main() {
    std::vector<int> score{88,72,95,61,84,90,55,78,99,67};
    std::priority_queue<int,std::vector<int>,std::greater<int>> seat;
    for (int x : score) {
        if ((int)seat.size()<3) seat.push(x);                  // 先坐满三把
        else if (x>seat.top()) { seat.pop(); seat.push(x); }   // 比门口强就换人
    }
    std::print("前 3 名:");
    while (!seat.empty()) { std::print(" {}", seat.top()); seat.pop(); }
    std::println("");
}` },
        { t: `p`, text: `本机实测输出一行：前 3 名: 90 95 99。十个成绩里 99、95、90 正好是最大的三个。打印出来是从小到大，这是小顶堆的本性，要念「第一名 99」得倒着看。整批只扫了一遍，路上只换了三次人——84 挤掉 72、90 挤掉 84、99 挤掉 88，其余七个连门都没进。` },
        { t: `p`, text: `有人会问，为什么不先 sort 一遍再取前三个。十个成绩当然看不出差别，可数据量一大，差距就出来了。整排要把每个数都挪到它该待的位置，前 K 名之外的那几百万个也得认真排；座位法压根不管后面那些人，比门口弱就直接扔掉。只做必要的事，这就是它快的根本原因。` },
        { t: `p`, text: `还有一处内存上的便宜：座位堆里永远只有 K 个元素，跟数据总量无关。一千万条数据配十把椅子，只占十个格子的地方；整排则要先有一千万个格子，还得在原地搬来搬去。要是数据一条一条流进来，座位法连存都不用存，来一条看一眼就够。` },
        { t: `h2`, text: `演示 2 · 两处 3 都改成 5` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <queue>
#include <vector>
int main() {
    std::vector<int> score{88,72,95,61,84,90,55,78,99,67};
    std::priority_queue<int,std::vector<int>,std::greater<int>> seat;
    for (int x : score) {
        if ((int)seat.size()<5) seat.push(x);
        else if (x>seat.top()) { seat.pop(); seat.push(x); }
    }
    std::print("前 5 名:");
    while (!seat.empty()) { std::print(" {}", seat.top()); seat.pop(); }
    std::println("");
}` },
        { t: `p`, text: `本机实测输出：前 5 名: 84 88 90 95 99，倒过来就是 99 95 90 88 84。座位多开两把，第五名 84 挤掉的正是原来坐在门口的 72。两处都得改：只改判断不改打印，屏幕上写着前 3 名、后面却跟着五个数，回头核对的人会被自己骗过去。` },
        { t: `p`, text: `再窄一点看：第 5 名 84 其实就是一条分数线。任何比 84 小的成绩，连进这五个座位的资格都没有；而门口那个数，就是随数据一路上涨的分数线。排行榜类需求真正要的往往不是完整名次，而是这条线——线以上的进来，线以下的出去，判断只用一次比较。` },
        { t: `h2`, text: `演示 3 · 每进来一个，看一眼门口` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <queue>
#include <vector>
int main() {
    std::vector<int> score{88,72,95,61,84,90,55,78,99,67};
    std::priority_queue<int,std::vector<int>,std::greater<int>> seat;
    for (int x : score) {
        if ((int)seat.size()<3) seat.push(x);
        else if (x>seat.top()) { seat.pop(); seat.push(x); }
        std::print(" [{}|{}]", x, seat.top());
    }
    std::println("");
}` },
        { t: `p`, text: `本机实测：方括号里前一个是这次进来的数，后一个是进门之后的台口。顺序是 [88|88] [72|72] [95|72] [61|72] [84|84] [90|88] [55|88] [78|88] [99|90] [67|90]。72 一进来就守在门口，直到 84 把它挤走；88 接着守了三轮，又被 90 挤走；最后 90 守在门口，等来了 99。台口那串数字是单调不减的，这就是「每换一次，门槛抬高一点」的直接证据，也是本课那条不变量在屏幕上的样子。` },
        { t: `p`, text: `盯着这串台口看，还能得到一个很实用的结论：门口那个数只会往上走，绝不会往回退。所以它是可以边看边报的——数据流到一半，你就能说出当前前三名大概是什么水平；后面再来多少人，这个答案只会更好，不会更差。实时榜单要的就是这种随时能答话的本事。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `**堆的方向弄反。**用 priority_queue 的大顶堆去挤人，人满就 pop 掉台口，被赶走的恰恰是最强的。本机实测同样十个成绩，留下的是 67 61 55 三个最小的，跟要找的前三名正好反着，跑起来一声不响。`,
          `**座位没坐满就去比台口。**先写 if (x > seat.top()) 再判人数，前三个人还没进去时堆是空的，空堆取台口属于未定义行为，本机跑出来直接崩，屏幕上往往只剩一句段错误。`,
          `**比较符号写成小于。**门口站的是最弱的，只有比它强的人才有资格进来；写成 x < seat.top() 就成了专收更弱的，最后剩下的是三个垫底的，数字还都挺小，特别容易被当成「前几名」。`,
          `**按吐出来的顺序念名次。**小顶堆先吐最小值，直接打印是从小到大，看着像倒数三名。要第一名在前，得把答案倒进 vector 再从后往前打，别让顺序把结论带偏。`,
          `**K 比人数还大。**座位永远坐不满，换人那个分支一次都进不去，最后把所有人原样吐出来，标签还写着前 K 名。开座位之前先确认 K 不超过数据量，或者干脆在开头判一句。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把两处 3 改成 5，找出前 5 名。先在纸上猜一个答案，再运行对答案，本机实测是 99 95 90 88 84。`,
          `延伸：把十个成绩换成一千万个随机数、座位开 10 个，量一下这一步和整排各花多久。本机实测 100 万个数据是 1 毫秒对 69 毫秒。`,
          `延伸：故意换成大顶堆再挤人，看留下的是哪三个，再解释为什么方向一反结果就反了。`,
          `延伸：把最后打印的顺序改成从第一名开始，验证倒着打的循环没有漏掉第一个，也没有多打一个。`,
          `延伸：把 K 设成 1，看座位法退化成什么样，再想想它和你自己写一次遍历找最大值是不是同一件事。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：Top-K 就是只开 K 个座位，让最弱的守在门口，比它强的才有资格进来；扫一遍就够，不必整排。` }
      ]
    },
    {
      id: `m213`, title: `第 213 课 · 堆排序：把堆顶一个个换到队尾，原地排好`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把全部数据都请上台，再一个个请下去，出来天然有序；再把这场擂台搬回原数组，让冠军一趟趟换到队尾，就是原地不动的堆排序。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `上一课只开 K 把椅子，这一课把椅子撤掉，所有人都上台。全部进堆、再全部出堆，出来的顺序就是有序的。这不是巧合，而是堆顶的定义直接推出来的：每一次 pop 取走的都是「剩下的人里最厉害的那个」，所以第一次取走全体的最大，第二次取走剩下的最大，也就是全体第二大。第几次取走，就是全体第几大。` },
        { t: `p`, text: `比方是擂台冠军换到队尾。冠军站在台口，你不用再问他排第几，直接把他领到队伍最后一格钉住；剩下的人重新比出冠军，再领到倒数第二格；一轮一轮钉下去，尾巴越来越长，等台口只剩最后一个人，整排从后往前都站好了。` },
        { t: `p`, text: `这个「钉住」在数组里就是一次交换：把 v[0] 和 v[end] 对调，end 往左挪一格，再让新的台口那位往下沉到合适的位置。已经钉在尾巴上的那几位不许再参与比较——他们早就是最终名次，再动就白费了。所以每一趟要排的范围都小一格，n 趟之后整排排完。` },
        { t: `p`, text: `代价分两段。建堆那一步看着要动 n 个人，其实只有一半节点有孩子，越往下越多、也越不用沉，合起来是线性的；后面 n 趟，每趟让台口沉一次，走的是树高 log n。两段加起来是 n log n，而且全程不用另开数组，额外空间是常数。建堆之所以便宜，是因为绝大多数节点都躺在最底下两层，一出生就已经是合法的堆形，压根不用动。` },
        { t: `svg`, caption: `同一排格子走了三趟：99 先钉到末格，95 再钉到倒数第二格，三趟之后尾巴 90 95 99 都是定死的名次`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300">
  <g font-size="15" fill="#142639">
    <text x="24" y="26" font-weight="700">堆排序：冠军换到队尾，尾巴一格一格钉住</text>
  </g>
  <g font-size="14" fill="#33465e" text-anchor="end">
    <text x="106" y="79">建堆后</text>
    <text x="106" y="157">第 1 趟</text>
    <text x="106" y="235">第 3 趟</text>
  </g>
  <g font-size="14" text-anchor="middle">
    <rect x="120" y="56" width="46" height="34" fill="#eaf3fb" stroke="#00599c"/><text x="143" y="79">99</text>
    <rect x="170" y="56" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="193" y="79">88</text>
    <rect x="220" y="56" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="243" y="79">95</text>
    <rect x="270" y="56" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="293" y="79">78</text>
    <rect x="320" y="56" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="343" y="79">84</text>
    <rect x="370" y="56" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="393" y="79">90</text>
    <rect x="420" y="56" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="443" y="79">55</text>
    <rect x="470" y="56" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="493" y="79">72</text>
    <rect x="520" y="56" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="543" y="79">61</text>
    <rect x="570" y="56" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="593" y="79">67</text>
  </g>
  <g font-size="14" text-anchor="middle">
    <rect x="120" y="134" width="46" height="34" fill="#eaf3fb" stroke="#00599c"/><text x="143" y="157">95</text>
    <rect x="170" y="134" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="193" y="157">88</text>
    <rect x="220" y="134" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="243" y="157">90</text>
    <rect x="270" y="134" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="293" y="157">78</text>
    <rect x="320" y="134" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="343" y="157">84</text>
    <rect x="370" y="134" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="393" y="157">67</text>
    <rect x="420" y="134" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="443" y="157">55</text>
    <rect x="470" y="134" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="493" y="157">72</text>
    <rect x="520" y="134" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="543" y="157">61</text>
    <rect x="570" y="134" width="46" height="34" fill="#fffdf5" stroke="#b8722b" stroke-width="2"/><text x="593" y="157" fill="#b8722b">99</text>
  </g>
  <g font-size="14" text-anchor="middle">
    <rect x="120" y="212" width="46" height="34" fill="#eaf3fb" stroke="#00599c"/><text x="143" y="235">88</text>
    <rect x="170" y="212" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="193" y="235">84</text>
    <rect x="220" y="212" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="243" y="235">67</text>
    <rect x="270" y="212" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="293" y="235">78</text>
    <rect x="320" y="212" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="343" y="235">72</text>
    <rect x="370" y="212" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="393" y="235">61</text>
    <rect x="420" y="212" width="46" height="34" fill="#f4f7fa" stroke="#5b7a95"/><text x="443" y="235">55</text>
    <rect x="470" y="212" width="46" height="34" fill="#fffdf5" stroke="#b8722b" stroke-width="2"/><text x="493" y="235" fill="#b8722b">90</text>
    <rect x="520" y="212" width="46" height="34" fill="#fffdf5" stroke="#b8722b" stroke-width="2"/><text x="543" y="235" fill="#b8722b">95</text>
    <rect x="570" y="212" width="46" height="34" fill="#fffdf5" stroke="#b8722b" stroke-width="2"/><text x="593" y="235" fill="#b8722b">99</text>
  </g>
  <text x="24" y="272" font-size="14" fill="#33465e">橙色尾巴是钉死的名次，蓝色前缀还要接着比，每趟少一格</text>
</svg>` },
        { t: `h2`, text: `怎么做` },
        { t: `p`, text: `第一版最直白：把数据一个个 push 进优先队列，再用 while 把 top 打出来、pop 掉，出来就有序。小顶堆给你从小到大，默认的大顶堆给你从大到小，换的只是声明那一行。` },
        { t: `p`, text: `第二版是原地：先用 make_heap 把整段数组整理成一个大顶堆，然后从末尾往前走，每一趟把 a[0] 和 a[end] 对调，再对 a[0] 到 a[end-1] 这一段重新 make_heap。落在 end 右边的格子不参与，等 end 走到 1，整排就好了。` },
        { t: `p`, text: `两版的分工要分清：第一版是「看得见的堆排序」，讲的是原理；第二版才是真正交作业的写法，数组自己就是堆，连一个额外格子都不占。问堆排序，问的是第二版；问 Top-K，问的是上一课那个座位法，别把两个混成一锅。` },
        { t: `h2`, text: `演示 1 · 全部进堆，再全部出堆` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <queue>
#include <vector>
#include <functional>
int main() {
    std::vector<int> a{88,72,95,61,84,90,55,78,99,67};
    std::priority_queue<int,std::vector<int>,std::greater<int>> h;
    for (int x : a) h.push(x);
    std::print("出堆顺序:");
    while (!h.empty()) { std::print(" {}", h.top()); h.pop(); }
    std::println("");
}` },
        { t: `p`, text: `本机实测一行：出堆顺序: 55 61 67 72 78 84 88 90 95 99，正好从小到大。十个数一个个进去、一个个出来，没有额外的比较，也没有排序函数的影子，顺序是自己长出来的。` },
        { t: `p`, text: `这里没有任何排序函数参与，全靠进堆时的一路向上、出堆时的一路向下把秩序维持住。十个数看不出差别，可这条路对任意数据都成立：进去的是一袋乱数，出来的一定是一条从台口排到队尾的阶梯。` },
        { t: `h2`, text: `演示 2 · 换成默认的大顶堆` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <queue>
#include <vector>
int main() {
    std::vector<int> a{88,72,95,61,84,90,55,78,99,67};
    std::priority_queue<int> h;
    for (int x : a) h.push(x);
    std::print("出堆顺序:");
    while (!h.empty()) { std::print(" {}", h.top()); h.pop(); }
    std::println("");
}` },
        { t: `p`, text: `把声明里的后两个模板参数删掉，退回默认大顶堆，本机实测输出：出堆顺序: 99 95 90 88 84 78 72 67 61 55，整个翻了个面。这就是任务第 1 条——代码只改了一小截，方向全反，编译一声不响。要从小到大就留小顶堆，要从大到小就用默认的，先想清楚再动那行声明。` },
        { t: `p`, text: `顺便留意一件事：出堆虽然有序，代价却是每个数都真从堆里搬出去一次，堆最后被掏空。想保留原数据，就得另开一个容器接着；想连这块内存都省下来，就往下看原地那一版。` },
        { t: `h2`, text: `演示 3 · 原地版：冠军换到队尾` },
        { t: `code`, lang: `c++`, code: `#include <print>
#include <vector>
#include <algorithm>
int main() {
    std::vector<int> a{88,72,95,61,84,90,55,78,99,67};
    std::make_heap(a.begin(), a.end());
    for (int end = (int)a.size()-1; end > 0; --end) {
        std::swap(a[0], a[end]);
        std::make_heap(a.begin(), a.begin()+end);
    }
    std::print("原地排好:");
    for (int x : a) std::print(" {}", x);
    std::println("");
}` },
        { t: `p`, text: `本机实测：原地排好: 55 61 67 72 78 84 88 90 95 99，跟第一个演示一字不差，可这一版只用了原来那个数组，没开第二个容器。make_heap 之后数组是 99 88 95 78 84 90 55 72 61 67——台口 99，两个孩子是 88 和 95，再往下 78、84、90、55，最后一行 72、61、67。看着乱，但每条从根往下的路都不上升，这就是堆形。` },
        { t: `p`, text: `把每一趟都打出来看，同一批数据本机实测：第一趟换完是 95 88 90 78 84 67 55 72 61 99，99 已经钉在最后一格；第二趟 90 88 67 78 84 61 55 72 95 99；第三趟 88 84 67 78 72 61 55 90 95 99。尾巴越来越长，前面还能动的格子越来越少，图上那三行就是这三次的样子。` },
        { t: `p`, text: `这一版每趟都重排前缀，写起来短，却把已经建好的堆推倒重来，比手写一次下沉慢一截。用来理解结构足够；真要上场，本机实测 100 万个整数，sort 是 59 毫秒、make_heap 加 sort_heap 是 98 毫秒，两版结果完全一样，快慢还是差着一截。所以它常被当成「原地排序的教科书例子」，而不是日常首选。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `**原地版忘了缩小范围。**每趟都对整段重新 make_heap，刚钉在尾上的冠军又被搬回台口，跑完数组照样没序，程序还一声不响。范围必须跟着 end 一起缩。`,
          `**小顶堆硬塞进原地版。**换到队尾的成了最小值，尾巴从末格往前是从小到大，最后整排是从大到小，跟你嘴里的「排好」刚好相反。要从小到大，必须让最大的先钉到队尾。`,
          `**出堆循环忘了 pop。**台口那位一直站着，while 永远不结束，屏幕刷满同一个数，看着像卡死。先打再删，两句都得在。`,
          `**sort_heap 之前堆建错了方向。**用 greater 建出来的是小顶堆，sort_heap 要的是大顶堆，标准里这种情况结果不作保证，本机跑出来是一串乱序。建堆和排序必须同一个方向。`,
          `**以为堆排序一定比 sort 快。**堆排序跳着访问内存，常数大；本机实测 100 万个整数，sort 59 毫秒、堆排那版 98 毫秒。它的长处是原地和只要前几名，不是绝对速度。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `换成默认大顶堆，验证输出变成从大到小。先写下你猜的顺序，再运行对答案，本机实测是 99 95 90 88 84 78 72 67 61 55。`,
          `想一想：为什么出堆的顺序一定是有序的？用「第几次取出的就是全体第几大」这句话把你的理由写完整。`,
          `延伸：把原地版每一趟的数组打出来，数一数尾巴上那几位是不是从末格往前越来越大。`,
          `延伸：把十个成绩换成 100 万个随机数，分别用 sort 和堆排各跑一遍，量一下差多少。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：全部进堆再全部出堆就是排序；原地那版只是把「出堆」换成「和队尾换个位置」，多出来的只有一次下沉，少掉的是一个额外数组。` }
      ]
    }
  ]
};
