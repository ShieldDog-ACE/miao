/* 喵站 · C++ 精通 正文分部 p1：第 1–6 课
 *
 * 导出 window.MIAO_CPPX_P1 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 本机没有 g++，代码按标准语义书写，输出为按规则推得的预期结果。 */
window.MIAO_CPPX_P1 = {
  chapters: [
    {
      id: `cpx01`,
      title: `第 1 课 · 对象模型：构造与析构的顺序`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把对象的出生到死亡看清——先搭子对象再进函数体，先跑函数体再拆子对象，多层继承逐层套娃；再用 sizeof 与指针验证布局和虚表。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `把对象想成盖房子。new 一块内存只是拿地皮；构造函数先按声明顺序把成员一个个盖起来（基类、成员变量），最后才进函数体刷墙。析构反过来：先拆函数体里的收尾，再把成员按声明顺序的逆序拆掉，最后基类。顺序反了就出事——先撤了地基再拆梁，梁没地方站。` },
        { t: `p`, text: `构造函数体内打日志最容易骗自己。log 写在函数体里，看到的是「函数体先跑」；其实成员早就建好了。要验证真正顺序，就在成员的构造函数里打 log，或者在成员初始化列表里做文章。成员初始化列表里的条目按声明顺序执行，不按你写的顺序执行，编译器对此只给一条警告。` },
        { t: `p`, text: `对象的布局更像一排带标签的盒子。没有虚函数时，对象的地址就是首成员地址，中间为对齐塞进的空隙不算成员。有虚函数时，对象开头会多一根暗线——虚表指针 vptr，指向一张函数地址表；sizeof 会多出一个指针的宽度。typeid 与 dynamic_cast 靠的就是 vptr 里记的类型信息，所以运行时的类型识别是有成本的。` },
        { t: `p`, text: `析构顺序还有一条容易忽略：局部对象在函数返回时逆序销毁，new 出来的对象只认 delete 那一行。把这两条画在一张时间轴上，99% 的双重释放与悬垂引用都能提前看出来。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `推断一个类到底占多少字节：多少是成员，多少是对齐填充，多少是 vptr。`,
          `解释为什么删基类指针只跑了基类析构，派生类的资源全漏了。`,
          `把初始化列表写错顺序导致「成员 A 读到未初始化的成员 B」这类事故定位出来。`,
          `给一个带虚函数的类算出缓存行占用，判断一个数组会不会踩同一行。`
        ]},
        { t: `h2`, text: `演示 · 构造与析构各走一遍` },
        { t: `p`, text: `下面这段把基类、成员、派生类的构造与析构全打进日志，用 g++ -std=c++23 编译后运行。看输出就能确认顺序，不用再背。` },
        { t: `code`, lang: `cpp`, code: `#include <cstdio>\nstruct Part {\n  const char* n;\n  explicit Part(const char* s) : n(s) { std::printf("build %s\\n", n); }\n  ~Part() { std::printf("drop %s\\n", n); }\n};` },
        { t: `code`, lang: `cpp`, code: `struct Base {\n  Base() { std::printf("build Base\\n"); }\n  virtual ~Base() { std::printf("drop Base\\n"); }\n};\nstruct Derived : Base {\n  Part a{"a"}, b{"b"};\n  Derived() { std::printf("build Derived body\\n"); }\n  ~Derived() { std::printf("drop Derived body\\n"); }\n};` },
        { t: `p`, text: `两段拼起来是一个完整程序。预期输出依次是 build Base、build a、build b、build Derived body；析构时 drop Derived body、drop b、drop a、drop Base。成员按声明顺序建、按逆序拆，函数体夹在最里层，这就是全部规则。基类析构写成 virtual，是为了 delete 基类指针时能落到派生类那一段。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">出生与死亡各自走一条单向道</text><rect x="34" y="74" width="270" height="46" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="169" y="102" font-size="15" text-anchor="middle" fill="#1a2233">1 基类构造</text><rect x="34" y="130" width="270" height="46" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="169" y="158" font-size="15" text-anchor="middle" fill="#1a2233">2 成员按声明顺序构造</text><rect x="34" y="186" width="270" height="46" rx="9" fill="#2456b8"/><text x="169" y="214" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">3 构造函数体</text><path d="M169 120V128M169 176V184" stroke="#2456b8" stroke-width="3"/><polygon points="169,129 163,121 175,121" fill="#2456b8"/><polygon points="169,185 163,177 175,177" fill="#2456b8"/><rect x="336" y="74" width="270" height="46" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="471" y="102" font-size="15" text-anchor="middle" fill="#1a2233">1 析构函数体</text><rect x="336" y="130" width="270" height="46" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="471" y="158" font-size="15" text-anchor="middle" fill="#1a2233">2 成员按逆序析构</text><rect x="336" y="186" width="270" height="46" rx="9" fill="#8a4308"/><text x="471" y="214" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">3 基类析构</text><path d="M471 120V128M471 176V184" stroke="#8a4308" stroke-width="3"/><polygon points="471,129 465,121 477,121" fill="#8a4308"/><polygon points="471,185 465,177 477,177" fill="#8a4308"/><text x="320" y="262" font-size="14" text-anchor="middle" fill="#5c6a80">构造先地基后梁、最后刷墙；析构把顺序整条倒过来</text></svg>`, caption: `成员与基类永远先进后出，函数体只是夹在中间的一层。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `基类析构没写 virtual，delete 基类指针只跑基类那一段，编译不报错，运行起来资源漏一部分——报错长相是没有任何报错。`,
          `初始化列表按书写顺序猜语义。成员实际按声明顺序初始化，后写的可能先执行。`,
          `在构造函数里调虚函数，此时 vptr 还指向基类，调用落在基类版本，代码看着没问题、行为不对。`,
          `用 sizeof 推算字段偏移，忘了对齐填充，得到 24 而不是 20，把多出来的 4 字节当数据读。`,
          `对多继承对象做 reinterpret_cast，指针调整没发生，访问第二个基类的字段时读到别的数据。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写三个类：一个只有 int，一个 int 加 double，一个带虚函数，各打印 sizeof，并解释每一字节的来源。`,
          `把一个类的成员初始化列表故意写反，观察编译器警告与运行结果，再改成声明顺序。`,
          `写一个基类加派生类的资源类，分别用基类指针和派生类指针 delete，记录两次输出差异。`,
          `设计一个含 vptr 的小对象，把它放进数组，估算数组元素对缓存行的占用。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：构造从地基往上、析构从上往下，顺序由声明决定而不是由你写的初始化列表决定。` }
      ]
    },
    {
      id: `cpx02`,
      title: `第 2 课 · 移动语义：右值与转移`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：说清拷贝与移动的差别，会写移动构造与移动赋值，知道什么时候该 std::move、什么时候它反而拖慢，以及返回值优化为什么常常不需要你插手。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `拷贝像复印一摞文件：新的纸、新的内容，原件还在。移动像搬家换门牌：家具不搬，只把钥匙和一串登记从旧房子挪到新房子，旧房子标成已搬空。所以移动构造不分配新缓冲区，只把指针接过来，再把源对象的指针清空——不清空就会两边都指向同一块内存，析构时 double free。` },
        { t: `p`, text: `std::move 本身不移动任何东西，它只是一个 static_cast 到右值引用，等于贴一张「这东西我不要了」的标签。真正搬东西的是被选中的移动构造或移动赋值。贴了标签却没写移动函数，编译器就退回拷贝构造，标签白贴还多了个误导。` },
        { t: `p`, text: `返回值优化（RVO）比移动更彻底：返回局部对象时，编译器直接在调用方的位置构造它，连一次移动都省了。所以「返回局部变量要写 std::move」是错的，写了反而关掉 RVO，多一次构造。另一个坑是 move 之后还去读源对象：标准只保证它「有效但未指定」，多数实现里是空壳。` },
        { t: `p`, text: `五法则是一条判断线：手写了析构、拷贝构造、拷贝赋值中的任何一个，另外两个和移动两个都该重新审视。只写析构不写移动，编译器不会替你生成移动，容器扩容时全走深拷贝。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `让一个持有大缓冲区的类在 vector 扩容时只换指针，不再整块复制。`,
          `把工厂函数返回的对象直接放进容器，全程零拷贝。`,
          `从容器里取出元素后立刻 std::move 进新位置，省一次深拷贝。`,
          `识别出「写了 move 却还是慢」的类：多半是没标 noexcept，vector 不敢用它。`
        ]},
        { t: `h2`, text: `演示 · 拷贝与移动各走一次` },
        { t: `p`, text: `下面这个 Buffer 只有一根裸指针和长度，拷贝构造真分配内存，移动构造只接手指针。日志里能直接看出谁分配了。` },
        { t: `code`, lang: `cpp`, code: `#include <cstdio>\n#include <utility>\nstruct Buffer {\n  int* p; int n;\n  explicit Buffer(int k) : p(new int[k]{}), n(k) { std::printf("alloc %d\\n", n); }\n  Buffer(const Buffer& o) : p(new int[o.n]), n(o.n) {\n    for (int i = 0; i < n; ++i) p[i] = o.p[i];\n    std::printf("copy %d\\n", n);\n  }\n  Buffer(Buffer&& o) noexcept : p(o.p), n(o.n) { o.p = nullptr; o.n = 0; std::printf("move %d\\n", n); }\n  ~Buffer() { delete[] p; }\n};` },
        { t: `p`, text: `预期输出：先 alloc 4，再 copy 4；把拷贝那行改成 Buffer b(std::move(a))，输出变成 move 4，且没有第二次 alloc。移动构造后面的 noexcept 不是装饰：vector 扩容时只有在移动构造被标为不抛出时，才敢用移动而不是拷贝。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">拷贝多一块地，移动只换门牌</text><rect x="40" y="72" width="150" height="58" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="115" y="96" font-size="15" text-anchor="middle" fill="#1a2233">源对象 a</text><text x="115" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">p 指向堆块</text><rect x="40" y="158" width="150" height="58" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="115" y="182" font-size="15" text-anchor="middle" fill="#1a2233">目标 b 拷贝</text><text x="115" y="204" font-size="14" text-anchor="middle" fill="#5c6a80">p 指向新堆块</text><rect x="230" y="72" width="120" height="58" rx="9" fill="#2456b8"/><text x="290" y="96" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">堆块 1</text><text x="290" y="118" font-size="14" text-anchor="middle" fill="#dce7f8">原数据</text><rect x="230" y="158" width="120" height="58" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="290" y="182" font-size="15" text-anchor="middle" fill="#1a2233">堆块 2</text><text x="290" y="204" font-size="14" text-anchor="middle" fill="#5c6a80">逐字节复制</text><path d="M190 100H226M190 186H226" stroke="#2456b8" stroke-width="3"/><polygon points="228,100 218,94 218,106" fill="#2456b8"/><polygon points="228,186 218,180 218,192" fill="#2456b8"/><rect x="400" y="72" width="150" height="58" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="475" y="96" font-size="15" text-anchor="middle" fill="#1a2233">移动后 a</text><text x="475" y="118" font-size="14" text-anchor="middle" fill="#8a4308">p 置空</text><rect x="400" y="158" width="150" height="58" rx="9" fill="#8a4308"/><text x="475" y="182" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">移动后 b</text><text x="475" y="204" font-size="14" text-anchor="middle" fill="#f6e2cf">p 接管同一块</text><path d="M360 186H396" stroke="#8a4308" stroke-width="3"/><polygon points="398,186 388,180 388,192" fill="#8a4308"/><text x="320" y="252" font-size="14" text-anchor="middle" fill="#5c6a80">移动必须把源指针清空，否则两次析构释放同一块内存</text></svg>`, caption: `移动的全部动作是交指针加清源，堆内存一个字节都没搬。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `return 局部变量时写 std::move，编译器报 no matching 之类的怪错，或悄悄关掉 RVO 变成一次多余移动。`,
          `移动构造忘了把源指针置空，程序在析构阶段 double free，报的是 free(): double free detected。`,
          `移动构造不标 noexcept，vector 扩容仍走拷贝，性能测试里表现为「换了 C++11 还是慢」。`,
          `move 之后再读源对象，读到空指针解引用，崩溃位置离出错行很远。`,
          `只写了移动构造没写移动赋值，对象赋值时悄悄回退到拷贝，编译器一声不响。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给演示里的 Buffer 补上移动赋值与拷贝赋值，用自赋值场景验证不崩。`,
          `把 Buffer 放进 vector，push 若干次，统计 alloc、copy、move 各发生几次，再对比去掉 noexcept 的结果。`,
          `写一个返回 Buffer 的函数，分别在加与不加 std::move 的情况下打印日志，解释差异。`,
          `找一个你自己写的持有裸指针的类，按五法则补全，并用 AddressSanitizer 之外的手段先自查源对象是否置空。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：move 只是贴标签，真正干活的是移动构造；它要接指针、清源、标 noexcept，三件事缺一不可。` }
      ]
    },
    {
      id: `cpx03`,
      title: `第 3 课 · 模板：编译期计算`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把模板看成印刷模板——同一套版子浇出不同材质；再说清函数模板怎么推参数、类模板怎么显式写实参、constexpr 与 if constexpr 怎么把工作挪到编译期。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `模板不是运行时的函数，是编译期的印刷模板。你写一次版子，编译器在遇到具体类型时才浇一份：写 twice(3) 就生成一份 int 版，写 twice(1.5) 再生成一份 double 版。这些副本叫实例化，全部在编译期完成，生成的目标文件里是两份独立函数。` },
        { t: `p`, text: `函数模板的参数可以从实参推导，但推导不做隐式转换：传 int 推不出 long，要显式写 twice<long>(3)。类模板 C++17 后能从构造函数推导，但多数时候写 Box<int> 更清楚。` },
        { t: `p`, text: `constexpr 把计算从运行时搬到编译期。一个 constexpr 函数在实参是常量时于编译期求值，实参是变量时退回运行时，一份代码两种用法。if constexpr 则是编译期的分岔：条件为假的那一支直接被丢掉，不参与类型检查，所以能在同一份模板里写只对某些类型合法的代码。` },
        { t: `p`, text: `模板的代价在编译时间和报错长度。一个深度递归的模板实例化几十层，报错能刷满屏幕；把递归改成 constexpr 循环，既快又好读。模板也不是越多越好，能用普通函数解决的别上模板。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个只依赖算术的类型无关函数，int、double、甚至自定义数值类型共用一份源码。`,
          `用 constexpr 在编译期算出表，运行时不花一次乘法。`,
          `用 if constexpr 给指针类型和值类型各写一条分支，编译后只剩一条。`,
          `用类模板把「长度固定」编进类型，两个不同长度的向量相加直接编译不过。`
        ]},
        { t: `h2`, text: `演示 · 一份模板浇出三种实例` },
        { t: `p`, text: `下面这段同时用到类模板递归、constexpr 函数与函数模板，三者在编译期各自算完，main 里只剩两次打印。` },
        { t: `code`, lang: `cpp`, code: `#include <cstdio>\ntemplate <int N>\nstruct Fib { static constexpr int value = Fib<N - 1>::value + Fib<N - 2>::value; };\ntemplate <> struct Fib<0> { static constexpr int value = 0; };\ntemplate <> struct Fib<1> { static constexpr int value = 1; };\nconstexpr int fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }\ntemplate <typename T> T twice(const T& x) { return x + x; }\nint main() {\n  std::printf("%d %d\\n", Fib<10>::value, fact(5));\n  std::printf("%d\\n", twice(21));\n}` },
        { t: `p`, text: `预期输出第一行是 55 120，第二行是 42。Fib<10> 靠模板递归在编译期展开成常量，fact(5) 由 constexpr 求值，twice(21) 推成 int 版；把 21 换成 2.5 就自动实例化出 double 版，源码不改。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 290"><rect x="16" y="16" width="608" height="258" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一块版子，浇出几份不同的件</text><rect x="40" y="72" width="180" height="76" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="130" y="96" font-size="15" text-anchor="middle" fill="#1a2233">模板源码</text><text x="130" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">template typename T</text><text x="130" y="138" font-size="14" text-anchor="middle" fill="#5c6a80">只写一次</text><rect x="286" y="64" width="120" height="44" rx="9" fill="#2456b8"/><text x="346" y="92" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">T = int</text><rect x="286" y="120" width="120" height="44" rx="9" fill="#2456b8"/><text x="346" y="148" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">T = double</text><rect x="286" y="176" width="120" height="44" rx="9" fill="#2456b8"/><text x="346" y="204" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">T = long</text><rect x="454" y="64" width="150" height="44" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="529" y="92" font-size="14" text-anchor="middle" fill="#1a2233">int 版函数</text><rect x="454" y="120" width="150" height="44" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="529" y="148" font-size="14" text-anchor="middle" fill="#1a2233">double 版函数</text><rect x="454" y="176" width="150" height="44" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="529" y="204" font-size="14" text-anchor="middle" fill="#1a2233">long 版函数</text><path d="M220 110L282 88M220 110L282 148M220 110L282 198" stroke="#2456b8" stroke-width="2.5"/><path d="M406 86H450M406 142H450M406 198H450" stroke="#8a4308" stroke-width="2.5"/><polygon points="452,86 442,80 442,92" fill="#8a4308"/><polygon points="452,142 442,136 442,148" fill="#8a4308"/><polygon points="452,198 442,192 442,204" fill="#8a4308"/><text x="320" y="254" font-size="14" text-anchor="middle" fill="#5c6a80">实例化全在编译期完成，运行时的目标文件里是三份独立代码</text></svg>`, caption: `模板是版子，实参是材质；编译器按材质各浇一件，运行时不参与。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把模板定义写进 .cpp、声明写进头文件，链接时报 undefined reference to int twice(int)，因为实例化没在调用方可见。`,
          `以为推导会做隐式转换，传 int 给 T 期望推成 long，报的是 no matching function。`,
          `模板递归没有特化终止条件，报 template instantiation depth exceeds maximum。`,
          `if constexpr 写成普通 if，两边分支都要能编译，某个类型不支持的操作直接报错。`,
          `同一份模板被几十个编译单元各实例化一次，链接期体积膨胀，最后查不出是哪份重复。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 constexpr 的 gcd 与 lcm，在 static_assert 里验证三个值，确认它们真是编译期算的。`,
          `把 Fib 的模板递归改写成 constexpr 循环版本，比较两者的编译耗时感受与报错长度。`,
          `写一个 FixedVec<T, N>，让 FixedVec<int, 3> 与 FixedVec<int, 4> 不能互相赋值。`,
          `用 if constexpr 写一个 describe 模板，对整数返回「整数」、对浮点返回「小数」、其他返回「其它」。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：模板是编译期的版子，用一次浇一份；constexpr 与 if constexpr 把计算和分支也搬到编译期。` }
      ]
    },
    {
      id: `cpx04`,
      title: `第 4 课 · STL：容器选择的代价`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：按内存布局而不是按名字挑容器——连续数组、双向链表、平衡树、哈希桶各自付出什么、换来什么，查询与插入的复杂度怎么落到真实机器上。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `vector 是一块连续的地皮，所有元素挨着住。好处是遍历时 CPU 预取一路顺风，坏处是中间插一个要把它右边的人整体搬家。capacity 是已征地面积，size 是实际住户；一旦住户超过面积，就征一块更大的地、全员迁移，原来的迭代器与指针全部作废。` },
        { t: `p`, text: `list 是双向链表，每个节点单独一块小地，前后各存一根指针。插入删除只改几根指针，代价是每次访问都要跳一次，缓存命中率极低；一个 int 节点光指针就占 16 字节。map 是红黑树，查找 O(log n)，节点之间同样不连续；unordered_map 是哈希桶，平均 O(1)，但桶数组要预留、哈希冲突时要拉链，最坏退化到 O(n)。` },
        { t: `p`, text: `选择顺序可以固定成三步：先问「要不要按序遍历」，要就优先 vector；再问「是不是频繁在中间插删」，是才考虑 list；最后问「是不是按键查找」，有序范围查询用 map，纯点查用 unordered_map。三步问完，绝大多数选择都不用纠结。` },
        { t: `p`, text: `还有迭代器失效规则：vector 扩容后全部失效，list 只有被删节点失效，map 与 unordered_map 只有被删元素失效（rehash 时引用仍有效）。这条规则决定能否在遍历中安全改容器。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `给一个百万级点云选容器，用遍历耗时而不是教科书复杂度做决定。`,
          `预知元素数量时一次性 reserve，避免扩容迁移带来的指针失效。`,
          `判断一段代码在 for 循环里 erase 会不会踩到已失效的迭代器。`,
          `给「按时间有序 + 按 id 点查」两种访问各配一个容器，而不是硬塞进一个。`
        ]},
        { t: `h2`, text: `演示 · 同样的数据，不同的住法` },
        { t: `p`, text: `下面把同一组整数分别放进四种容器，只观察容量与查找这两件最直观的事。编译运行后看输出的数字，再回头对照前面的布局说明。` },
        { t: `code`, lang: `cpp`, code: `#include <cstdio>\n#include <vector>\n#include <list>\n#include <map>\n#include <unordered_map>\nint main() {\n  std::vector<int> v{1, 2, 3, 4};\n  std::list<int> l{1, 2, 3, 4};\n  std::map<int, int> m{{1, 10}, {2, 20}};\n  std::unordered_map<int, int> u{{1, 10}, {2, 20}};\n  std::printf("cap %zu size %zu %d %d\\n", v.capacity(), l.size(), m.at(2), u.at(2));\n}` },
        { t: `p`, text: `预期输出是 cap 4 size 4 20 20。容量这一项只有 vector 有，因为它得记着自己征了多大地；list 只记节点数。真正拉开差距的是遍历十万次时的耗时，那要靠你自己压测，而不是看这行输出。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">同样四个元素，四种住法</text><text x="44" y="82" font-size="14" fill="#1a2233">vector</text><rect x="120" y="64" width="64" height="30" rx="6" fill="#2456b8"/><rect x="184" y="64" width="64" height="30" rx="6" fill="#2456b8"/><rect x="248" y="64" width="64" height="30" rx="6" fill="#2456b8"/><rect x="312" y="64" width="64" height="30" rx="6" fill="#2456b8"/><text x="392" y="84" font-size="14" fill="#5c6a80">连续，遍历最快</text><text x="44" y="132" font-size="14" fill="#1a2233">list</text><rect x="120" y="114" width="48" height="30" rx="6" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><rect x="208" y="114" width="48" height="30" rx="6" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><rect x="296" y="114" width="48" height="30" rx="6" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><rect x="384" y="114" width="48" height="30" rx="6" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><path d="M168 129H204M256 129H292M344 129H380" stroke="#8a4308" stroke-width="2.5"/><text x="446" y="134" font-size="14" fill="#5c6a80">节点分散，指针串起来</text><text x="44" y="182" font-size="14" fill="#1a2233">map</text><rect x="120" y="162" width="56" height="30" rx="6" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><rect x="198" y="140" width="56" height="30" rx="6" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><rect x="276" y="162" width="56" height="30" rx="6" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><path d="M176 172L198 158M254 158L276 172" stroke="#8a4308" stroke-width="2.5"/><text x="352" y="182" font-size="14" fill="#5c6a80">红黑树，有序，O(log n)</text><text x="44" y="232" font-size="14" fill="#1a2233">unordered</text><rect x="120" y="212" width="56" height="30" rx="6" fill="#2456b8"/><rect x="198" y="212" width="56" height="30" rx="6" fill="#2456b8"/><rect x="276" y="212" width="56" height="30" rx="6" fill="#2456b8"/><text x="352" y="232" font-size="14" fill="#5c6a80">哈希桶，点查 O(1) 平均</text><text x="320" y="268" font-size="14" text-anchor="middle" fill="#8a4308">中间插入多就看链表，范围查询多就看有序树</text></svg>`, caption: `四种容器不是快慢之分，是数据住在哪、怎么串起来之分。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `在 for 循环里对 vector 做 erase，迭代器当场失效，崩溃报的是 Segmentation fault 且位置飘忽。`,
          `拿 list 当「插入快」的万能药，遍历时缓存全不命中，耗时常比 vector 慢一个数量级。`,
          `unordered_map 的键类型没提供 hash，报的是 no matching function for call to hash。`,
          `遍历 unordered_map 时以为顺序稳定，两次运行输出顺序不同，测试随机挂。`,
          `vector 扩容后还留着元素的指针或引用，读到的是已释放内存，AddressSanitizer 报 heap-use-after-free。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `造一千万个 int，分别放进 vector 与 list，测一次完整遍历的耗时并解释差距来源。`,
          `写一段在 vector 中间插入一万次的代码，先 reserve 再跑一次，比较耗时。`,
          `用 map 与 unordered_map 各存十万条键值，测点查一万次的耗时，并打印桶数量。`,
          `实现「按时间有序遍历 + 按 id 点查」两个需求，说出你为什么选两个容器而不是一个。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：选容器先问数据怎么住、怎么走；连续、有序、哈希三种住法各有各的账。` }
      ]
    },
    {
      id: `cpx05`,
      title: `第 5 课 · 并发：内存序`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：理解编译器与 CPU 都会重排指令，atomic 只保证单条操作不可分割，真正的顺序要靠 memory_order 画出来；再知道无锁队列的边界在哪。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `内存序像路口的交通信号灯。relaxed 是只保证这条道上不撞车，谁先谁后不管；acquire 是「我这边看到绿灯之后，才放行后面所有读」；release 是「我前面所有写都完成后，才亮这盏灯」。acquire 与 release 成对出现，才建立一条跨线程的先后关系。` },
        { t: `p`, text: `没有这层关系时，CPU 可以把写 value 挪到写 ready 之后，编译器也能把读提前。你看到的结果就是 ready 已经是 true、value 还是旧值，而且这个 bug 在 x86 上可能永远复现不了，到 ARM 上换个频率就炸。` },
        { t: `p`, text: `默认的 seq_cst 给所有原子操作排一条全局顺序，最安全也最慢；acquire/release 够用就别上 seq_cst；relaxed 只用于纯计数器。判断标准很简单：这条原子量后面有没有别人要读的数据，有就用 release 写、acquire 读。` },
        { t: `p`, text: `无锁队列不是第一选择。它要处理 ABA、节点回收（一个线程还在读，另一个已经 delete）、伪共享。边界是：先用互斥量把功能做对，压测证明锁是瓶颈，再考虑无锁；还要有 ThreadSanitizer 能跑干净的测试。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个生产者备好数据再置标志、消费者等标志再读数据的握手。`,
          `给计数器用 relaxed，发布数据用 release，消费数据用 acquire。`,
          `解释一次只在 ARM 机器上出现的撕裂读，定位到缺了哪一对内存序。`,
          `判断一个自研无锁队列该不该上生产：先看回收策略，再看压测与检测器结果。`
        ]},
        { t: `h2`, text: `演示 · 一对 release 与 acquire` },
        { t: `p`, text: `第一段是生产者：先把 42 写进普通变量，再用 release 把 ready 置真，保证那笔写在灯亮之前完成。` },
        { t: `code`, lang: `cpp`, code: `#include <atomic>\n#include <thread>\n#include <cstdio>\nstd::atomic<bool> ready{false};\nint value = 0;\nvoid producer() {\n  value = 42;\n  ready.store(true, std::memory_order_release);\n}` },
        { t: `p`, text: `第二段是消费者与主函数：acquire 读到 true 之后，才允许读 value。这条链一建立，value 必然是 42，不会读到 0。` },
        { t: `code`, lang: `cpp`, code: `void consumer() {\n  while (!ready.load(std::memory_order_acquire)) {}\n  std::printf("got %d\\n", value);\n}\nint main() {\n  std::thread c(consumer), p(producer);\n  p.join(); c.join();\n}` },
        { t: `p`, text: `预期输出是 got 42。把 release 改成 relaxed，x86 上多半还是 42，但 ARM 或高优化等级下可能变成 got 0；内存序 bug 最讨厌的地方是它不报错，只在别人的机器上错。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 290"><rect x="16" y="16" width="608" height="258" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">release 放行前面的写，acquire 拦下后面的读</text><rect x="40" y="76" width="210" height="120" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="145" y="100" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">生产者线程</text><rect x="62" y="114" width="166" height="30" rx="6" fill="#e8eef8"/><text x="145" y="135" font-size="14" text-anchor="middle" fill="#1a2233">value = 42</text><rect x="62" y="154" width="166" height="30" rx="6" fill="#2456b8"/><text x="145" y="175" font-size="14" text-anchor="middle" fill="#ffffff">ready 置真 release</text><rect x="390" y="76" width="210" height="120" rx="11" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="495" y="100" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">消费者线程</text><rect x="412" y="114" width="166" height="30" rx="6" fill="#8a4308"/><text x="495" y="135" font-size="14" text-anchor="middle" fill="#ffffff">ready 读到真 acquire</text><rect x="412" y="154" width="166" height="30" rx="6" fill="#f6e2cf"/><text x="495" y="175" font-size="14" text-anchor="middle" fill="#1a2233">读到 value = 42</text><path d="M252 169H386" stroke="#2456b8" stroke-width="3" stroke-dasharray="7 5"/><polygon points="388,169 378,163 378,175" fill="#2456b8"/><text x="320" y="154" font-size="14" text-anchor="middle" fill="#2456b8">同步边</text><text x="320" y="228" font-size="14" text-anchor="middle" fill="#5c6a80">这条边建立之前，消费者看不到生产者的任何普通写</text><text x="320" y="254" font-size="14" text-anchor="middle" fill="#8a4308">relaxed 不建立这条边，读到的值由硬件决定</text></svg>`, caption: `release 与 acquire 是一对门闩，缺一边，另一边的数据就没有保证。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `两个线程都用 relaxed，看到 ready 为真却读到旧 value；报错长相是没有报错，结果是错的。`,
          `以为 volatile 能替代 atomic，编译器不重排了，CPU 照样重排，多核下还是错。`,
          `无锁代码里用 new/delete 做节点回收，一个线程还在读、另一个已经释放，崩溃在随机位置。`,
          `拿 x86 上的压测结果证明无锁实现正确，换 ARM 服务器上线当天出问题。`,
          `所有原子量一律 seq_cst，功能对了但吞吐掉一半，还把真正的瓶颈掩盖过去。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把演示改成两个生产者、一个消费者，验证计数不丢，再用 ThreadSanitizer 跑一遍看报告。`,
          `写一个自旋锁（atomic_flag），在临界区里改一个计数器，用四线程各加一百万次验证结果。`,
          `对比 relaxed、acquire/release、seq_cst 三种写法在一千万次自增下的耗时，记录数量级。`,
          `给一个无锁的单生产者单消费者环形队列画出内存布局，标出哪一处需要 acquire、哪一处需要 release。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：atomic 管住一条指令不撕裂，memory_order 管住两条指令谁先谁后；两者缺一，多核上就会出错。` }
      ]
    },
    {
      id: `cpx06`,
      title: `第 6 课 · 网络：epoll 事件循环`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：说清一个线程怎么同时盯住上万个连接——socket 设非阻塞、epoll 只报告就绪的 fd、事件循环把读写派发给处理函数，以及水平触发与边缘触发的差别。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `传统阻塞模型是一人盯一扇门，来一个连接开一个线程，上万个连接就是上万个线程，光栈空间就吃掉几个 G。Reactor 模型反过来：一个门卫拿着登记簿，把所有门都登记进 epoll，自己坐在大厅等；哪扇门有动静，内核只把有动静的那几扇报上来，门卫挨个处理，处理完继续坐回去等。` },
        { t: `p`, text: `这要求每扇门都不能「站着不动等人」。socket 必须设成非阻塞，read 没数据时立刻返回 EAGAIN 而不是挂住线程；否则一个慢连接就能把整个门卫卡死。事件循环就是这样一个死循环：epoll_wait 拿就绪列表，按 fd 找到对应的连接对象，调它的读或写回调，回调里绝不做长时间计算。` },
        { t: `p`, text: `水平触发（LT）是「只要还有数据没读完，下次还报你」；边缘触发（ET）是「只在状态变化那一刻报一次」。ET 更快，但要求你必须一次把缓冲区读到 EAGAIN，漏读就会永远等不到下一次通知。新手先用 LT 把逻辑写对，确认压测没问题再考虑 ET。` },
        { t: `p`, text: `还有一条硬边界：事件循环里不能做阻塞调用。一次磁盘读写、一次 DNS 查询、一次大文件 send，都会让所有连接一起等。重活要丢给线程池，循环只负责收发与拆包。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `用单线程撑住几千个空闲长连接，内存只随连接数线性涨，不随线程数涨。`,
          `给每个连接维护读缓冲，把半包数据攒够再交给协议解析。`,
          `用 epoll 的 oneshot 模式把同一个 fd 的读写分到不同线程。`,
          `把耗时任务挪出循环，保证心跳与超时检测不被拖慢。`
        ]},
        { t: `h2`, text: `演示 · 事件循环的骨架` },
        { t: `p`, text: `下面只保留最关键的形状：一个读回调，加一个建 epoll、注册、等事件的循环。真实服务器还要加上 accept、读缓冲与写队列，但主干就是这两段。` },
        { t: `code`, lang: `cpp`, code: `#include <sys/epoll.h>\n#include <unistd.h>\nstatic void on_read(int fd) {\n  char buf[64];\n  ssize_t k = read(fd, buf, sizeof buf);\n  if (k > 0) write(1, buf, k);\n}` },
        { t: `p`, text: `第一段是读回调：读到多少写多少，读到 0 或负数时什么都不做。它被事件循环调用，本身不知道 fd 从哪来。` },
        { t: `code`, lang: `cpp`, code: `int main() {\n  int ep = epoll_create1(0);\n  epoll_event ev{}, out[8];\n  ev.events = EPOLLIN;\n  ev.data.fd = 0;\n  epoll_ctl(ep, EPOLL_CTL_ADD, 0, &ev);\n  int n = epoll_wait(ep, out, 8, 1000);\n  for (int i = 0; i < n; ++i) on_read(out[i].data.fd);\n  close(ep);\n}` },
        { t: `p`, text: `两段拼起来监听标准输入：运行后敲一行字回车，它把这行原样打回来，一秒没动静就退出。epoll_wait 的返回值 n 就是这一轮就绪的 fd 个数，事件循环每次迭代都围绕这个 n 展开。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一个门卫，一本登记簿，只管有动静的门</text><rect x="36" y="78" width="150" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="111" y="106" font-size="14" text-anchor="middle" fill="#1a2233">连接 1</text><rect x="36" y="132" width="150" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="111" y="160" font-size="14" text-anchor="middle" fill="#1a2233">连接 2</text><rect x="36" y="186" width="150" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="111" y="214" font-size="14" text-anchor="middle" fill="#1a2233">连接 3</text><rect x="246" y="112" width="150" height="86" rx="10" fill="#2456b8"/><text x="321" y="142" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">epoll 登记簿</text><text x="321" y="166" font-size="14" text-anchor="middle" fill="#dce7f8">只报就绪的 fd</text><text x="321" y="186" font-size="14" text-anchor="middle" fill="#dce7f8">不遍历全部</text><rect x="456" y="112" width="150" height="86" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="531" y="140" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">事件循环</text><text x="531" y="164" font-size="14" text-anchor="middle" fill="#5c6a80">取事件 调回调</text><text x="531" y="184" font-size="14" text-anchor="middle" fill="#5c6a80">回去再等</text><path d="M190 134H242M190 206L242 168" stroke="#2456b8" stroke-width="2.5"/><path d="M400 155H452" stroke="#8a4308" stroke-width="2.5"/><polygon points="454,155 444,149 444,161" fill="#8a4308"/><path d="M531 204V238H111V232" fill="none" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="7 5"/><text x="320" y="262" font-size="14" text-anchor="middle" fill="#5c6a80">所有连接都要先设非阻塞，否则一扇门卡住全部门</text></svg>`, caption: `连接只是登记项，循环只处理内核报上来的那几个；线程数与连接数脱钩。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `socket 忘了设非阻塞，一个慢客户端让 epoll_wait 回来的线程卡在 read 上，全站失去响应。`,
          `ET 模式下 read 只读一次没读到 EAGAIN，剩下的数据永远等不到下一次通知，表现为连接挂死。`,
          `事件循环里做同步磁盘写，延迟从微秒涨到几十毫秒，压测时 P99 直接爆表。`,
          `accept 后忘了把新 fd 注册进 epoll，连接建立成功但永远收不到数据。`,
          `对同一个 fd 在多线程里同时读写却没设 oneshot，两个线程处理同一连接，数据错乱。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把演示改成监听 8080 端口，收到任意请求就回一行 HTTP 200，用 curl 验证。`,
          `给每个连接加读缓冲，实现「读到换行符才算一条消息」的拆包。`,
          `把水平触发改成边缘触发，并用一个循环读到 EAGAIN，比较两种模式的代码差异。`,
          `统计事件循环每轮处理的事件数，加一个每秒打印一次的数字，观察空闲与压力下的差别。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：epoll 只告诉你谁有动静，非阻塞保证你不被一扇门拖住，循环本身绝不能干重活。` }
      ]
    }
  ],
};
