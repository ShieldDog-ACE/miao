/* 喵站 · C++ 精通 正文分部 p2：第 7–12 课
 *
 * 导出 window.MIAO_CPPX_P2 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 本机没有 g++，代码按标准语义书写，输出为按规则推得的预期结果。 */
window.MIAO_CPPX_P2 = {
  chapters: [
    {
      id: `cpx07`,
      title: `第 7 课 · 性能：内存分配`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把「快」落到内存上——一次分配与一万次小分配差在哪、对象池怎么把零散申请变成批量预支、对齐与伪共享怎么让两个无关变量互相拖慢。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `通用分配器像城市里的公共仓库：每次 new 都要找一块合适的空地、登记、可能还要合并碎片。单次不慢，一万次小对象就是一万次来回跑。对象池换个做法：先一次性租下一整片厂房，之后要对象就从货架上取，用完放回，不经过公共仓库。代价是你得自己知道对象什么时候真的不用了。` },
        { t: `p`, text: `缓存以行（通常 64 字节）为单位搬运，不是按变量搬。两个线程各改一个 int，只要这两个 int 落在同一行，CPU 就得来回抢这一行的所有权，这叫伪共享。解法是对齐：给每个线程的计数器加 alignas(64)，让它独占一行，看起来浪费了 60 字节，实际把互相等待消掉了。` },
        { t: `p`, text: `对齐还影响结构体大小。编译器为了不让一个 int 跨行存放，会在成员之间塞填充字节；把大的成员放前面、小的放后面，常常能省下一截。sizeof 不是成员大小之和，它是「加上填充之后的结果」。` },
        { t: `p`, text: `判断该不该上池子有一条顺序：先用 perf 或简单计时找出分配热点，再看单次对象大小与生命周期是否一致，最后才决定池化。生命周期参差不齐时，池子只是把碎片从堆里挪到你自己的厂房里。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `给一个每秒创建十万个短命对象的服务换池子，把分配次数降到接近零。`,
          `给每个线程的统计变量加对齐，消掉压测里莫名其妙的扩展性瓶颈。`,
          `把一个结构体的成员按大小重排，让数组整体占用少一截。`,
          `给固定上限的连接对象预分配数组，启动后不再向系统要内存。`
        ]},
        { t: `h2`, text: `演示 · 对齐与池子各看一眼` },
        { t: `p`, text: `第一段量两件事：加了 alignas(64) 的计数器会被撑到 64 字节，普通链表节点则远小于一行。这段验证的是「对齐直接改变 sizeof」。` },
        { t: `code`, lang: `cpp`, code: `#include <cstdio>\nstruct alignas(64) Counter { long v; };\nstruct Node { int key; Node* next; };\nint main() {\n  Counter c{};\n  Node n{1, nullptr};\n  std::printf("Counter %zu, Node %zu\\n", sizeof c, sizeof n);\n  std::printf("value %ld, key %d\\n", c.v, n.key);\n}` },
        { t: `p`, text: `预期输出是 Counter 64, Node 16：Counter 只存一个 long，但对齐要求把它撑到一整行；Node 是 4 字节 int 加 8 字节指针，再补 4 字节填充。这就是伪共享的解法与代价，一行只放一个会被多线程争抢的量。` },
        { t: `p`, text: `第二段是最小对象池：厂房在静态区，取用只挪一个下标，归还就是把下标退回去。` },
        { t: `code`, lang: `cpp`, code: `struct Node { int key; Node* next; };\nNode pool[1024];\nint used = 0;\nNode* take() { return used < 1024 ? &pool[used++] : nullptr; }\nvoid give_back() { if (used > 0) --used; }` },
        { t: `p`, text: `take 不调用 new，返回的是静态数组里的地址；give_back 只在「最后取的先还」这种栈式用法下正确。真实池子要按空闲链表回收任意节点，但形状就是这两步：预支、归还。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">同一行上的两个变量，注定要互相等</text><rect x="40" y="76" width="512" height="52" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="52" y="108" font-size="14" fill="#2456b8">缓存行 64 字节</text><rect x="380" y="86" width="70" height="32" rx="6" fill="#8a4308"/><text x="415" y="107" font-size="14" text-anchor="middle" fill="#ffffff">线程 A</text><rect x="458" y="86" width="70" height="32" rx="6" fill="#8a4308"/><text x="493" y="107" font-size="14" text-anchor="middle" fill="#ffffff">线程 B</text><text x="320" y="156" font-size="14" text-anchor="middle" fill="#8a4308">两个线程改不同变量，却争同一行的写权限</text><rect x="40" y="182" width="248" height="48" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="164" y="211" font-size="14" text-anchor="middle" fill="#1a2233">Counter A 独占一行</text><rect x="304" y="182" width="248" height="48" rx="8" fill="#2456b8"/><text x="428" y="211" font-size="14" text-anchor="middle" fill="#ffffff">Counter B 独占一行</text><text x="320" y="256" font-size="14" text-anchor="middle" fill="#5c6a80">alignas(64) 用填充换掉争抢，sizeof 从 8 变 64</text></svg>`, caption: `缓存按行搬：不同变量落在同一行，就会互相拖慢；对齐把一行切成两行。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为 new 只花一次时间，热路径里每次循环都 new 一个小对象，压测时分配器占掉大半采样。`,
          `对象池归还后不清状态，下次取到带着旧数据的对象，表现为随机串数据。`,
          `给每个 int 都加 alignas(64)，结构体膨胀几十倍，缓存装不下，反而更慢。`,
          `手写内存池却不处理析构，池里的对象带着文件句柄被复用，泄漏到进程退出。`,
          `按 sizeof 估算数组内存，忘了对齐填充，分配出来的缓冲区比预期小，写越界。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写两个结构体，成员相同但顺序不同，打印 sizeof 并解释差出来的填充字节。`,
          `实现一个固定容量的对象池，支持取用与归还，用一万次取还验证不泄漏。`,
          `写两个线程各加自己的计数器，一个版本相邻、一个版本 alignas(64)，比较总耗时。`,
          `给一段每秒创建大量小对象的代码做改造，记录改造前后的分配次数与耗时。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：分配次数比分配大小更贵，缓存行比变量更粗；池子省来回，对齐省争抢。` }
      ]
    },
    {
      id: `cpx08`,
      title: `第 8 课 · 构建：CMake`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把「编译一堆文件」升级成描述目标与依赖——库是什么、可执行文件链接谁、头文件往哪找、编译选项挂在哪一层，以及怎样一次配置到处构建。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `CMake 像装修的施工图：你画的是房间与管线的位置，真正砌墙接管的是工人 g++。CMakeLists.txt 描述目标（库或可执行文件）和它们的关系，生成 Makefile 或 Ninja。` },
        { t: `p`, text: `现代 CMake 的核心是 target：add_library 建库目标，add_executable 建程序目标，target_link_libraries 把程序接到库上。依赖顺着 target 传：PUBLIC 的头文件目录会被链接方继承，PRIVATE 的只自己用。全局 include_directories 会把所有目录灌给所有目标，项目一大就互相污染。` },
        { t: `p`, text: `编译选项也挂在 target 上：target_compile_options 加警告，target_compile_definitions 加宏。核心库开严格警告，适配层放宽，不用全局一刀切。` },
        { t: `p`, text: `跨平台差异收进 CMake：统一标准版本、用 find_package 找系统库。源码少写 ifdef _WIN32，构建脚本多一层判断。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `一个仓库同时产出静态库、动态库和命令行程序，共用一份源码。`,
          `新同事 clone 下来两条命令就能构建，不用手抄编译参数。`,
          `换平台只改一句生成器参数，源码与目标定义不动。`,
          `给库加一条公开头文件路径，链接它的程序自动获得。`
        ]},
        { t: `h2`, text: `演示 · 一份最小的目标图` },
        { t: `p`, text: `下面是完整 CMakeLists.txt：core 是静态库，app 是可执行文件，头文件目录以 PUBLIC 挂给 core，再以 PRIVATE 把 app 接到 core 上。` },
        { t: `code`, lang: `text`, code: `cmake_minimum_required(VERSION 3.20)\nproject(miao LANGUAGES CXX)\nset(CMAKE_CXX_STANDARD 20)\nset(CMAKE_CXX_STANDARD_REQUIRED ON)\nadd_library(core STATIC src/core.cpp)\ntarget_include_directories(core PUBLIC include)\ntarget_compile_options(core PRIVATE -Wall -Wextra)\nadd_executable(app src/main.cpp)\ntarget_link_libraries(app PRIVATE core)` },
        { t: `p`, text: `core 编译成 libcore.a 并对链接方公开 include；app 自动拿到那个目录，链接时接上 libcore.a。核心库改动只重编受影响的目标。` },
        { t: `p`, text: `配置与构建分两步，生成物全放进 build 目录，源码目录保持干净。Debug 与 Release 用不同目录，别在同一个目录里来回切。` },
        { t: `code`, lang: `bash`, code: `cmake -S . -B build -DCMAKE_BUILD_TYPE=Release\ncmake --build build -j\n./build/app` },
        { t: `p`, text: `第一条生成构建文件，第二条编译，第三条运行。若报找不到源文件，先检查 add_executable 里的路径。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 290"><rect x="16" y="16" width="608" height="258" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">目标是节点，链接是边，属性顺着边走</text><rect x="52" y="76" width="190" height="80" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="147" y="102" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">core 静态库</text><text x="147" y="126" font-size="14" text-anchor="middle" fill="#5c6a80">src/core.cpp</text><text x="147" y="146" font-size="14" text-anchor="middle" fill="#5c6a80">PUBLIC include</text><rect x="52" y="190" width="190" height="54" rx="10" fill="#e8eef8"/><text x="147" y="222" font-size="14" text-anchor="middle" fill="#1a2233">-Wall -Wextra 只自己用</text><rect x="392" y="76" width="190" height="80" rx="10" fill="#8a4308"/><text x="487" y="102" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">app 可执行文件</text><text x="487" y="126" font-size="14" text-anchor="middle" fill="#f6e2cf">src/main.cpp</text><text x="487" y="146" font-size="14" text-anchor="middle" fill="#f6e2cf">PRIVATE 链接 core</text><path d="M246 116H388" stroke="#2456b8" stroke-width="3"/><polygon points="390,116 380,110 380,122" fill="#2456b8"/><text x="318" y="104" font-size="14" text-anchor="middle" fill="#2456b8">链接</text><text x="320" y="214" font-size="14" text-anchor="middle" fill="#5c6a80">app 自动继承 core 的公开头文件目录，不必重复写</text><text x="320" y="246" font-size="14" text-anchor="middle" fill="#8a4308">编译选项挂 PRIVATE，污染不到别人</text></svg>`, caption: `依赖是边，属性带可见性；PUBLIC 传下去，PRIVATE 留在原地。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `include_directories 全局加路径，项目一大，头文件被别的库同名文件顶掉，报重复定义。`,
          `改了 CMakeLists 只跑 cmake --build，不重新 configure，报 No rule to make target。`,
          `Debug 与 Release 放同一个 build 目录，缓存混在一起，换模式后行为诡异。`,
          `target_link_libraries 里写相对路径的 .a，换台机器路径不对，报 cannot find -lcore。`,
          `给库加 PRIVATE 头文件目录，使用方 include 不到，报 No such file or directory。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `按演示搭一个 core 加 app 的最小工程，两条命令构建并在另一个目录里复现一次。`,
          `把 core 改成 SHARED，观察产物后缀与运行时查找库的差异。`,
          `给 core 加一个 PUBLIC 宏定义，在 app 里用 ifdef 验证它能看见。`,
          `加一个测试目标，用 enable_testing 与 add_test 把 core 的一个函数纳入 ctest。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：CMake 描述的是目标与依赖，不是文件清单；属性带 PUBLIC 或 PRIVATE，依赖才会传对方向。` }
      ]
    },
    {
      id: `cpx09`,
      title: `第 9 课 · 调试：sanitizer`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：让工具替你找内存与未定义行为的错——ASan 在堆块两边放红区，UBSan 在可疑运算前插检查，gdb 看崩溃现场，perf 找热点。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `ASan 像给每块堆内存套一圈警戒线。分配时在数据前后各放一段红区，释放后整块标成毒区；越界读写、释放后访问、重复释放，都会在踩线那一刻被抓住，并打印分配处与越界处的行号。代价是内存涨两三倍、速度慢一倍左右。` },
        { t: `p`, text: `UBSan 盯语言层面的未定义行为：有符号溢出、移位越界、空指针解引用、对齐不合法。它默认打印一行 runtime error 后继续跑，测试脚本仍退出 0；要让 CI 真红，加 -fno-sanitize-recover=all。` },
        { t: `p`, text: `两者的用法是同一条编译命令：-g 保留行号，-fsanitize=address,undefined 一起开，-fno-omit-frame-pointer 保住调用栈。先跑单元测试，再跑集成测试，让每条路径都经过一次。` },
        { t: `p`, text: `gdb 管崩溃现场：bt 看调用栈，frame 切到出错层，print 看变量。perf 管慢：perf record 采样，perf report 按函数排序。三类工具分工不同，别混用。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `在测试环境一次跑出所有越界与释放后使用，不用等线上偶发崩溃。`,
          `让有符号溢出这类「平时没事」的运算在 CI 里直接失败。`,
          `拿到崩溃栈之后，三分钟内定位到是哪个对象被提前释放。`,
          `给一个卡顿的服务做一次采样，确认时间花在锁还是序列化上。`
        ]},
        { t: `h2`, text: `演示 · 两个错误各触发一次` },
        { t: `p`, text: `第一段故意读数组末尾之外的一个 int。正常运行时可能只打印一个垃圾值，ASan 会直接拦下并报 heap-buffer-overflow。` },
        { t: `code`, lang: `cpp`, code: `#include <cstdio>\nint main() {\n  int* p = new int[4]{1, 2, 3, 4};\n  std::printf("%d\\n", p[4]);\n  delete[] p;\n}` },
        { t: `p`, text: `开启 ASan 时会输出一段报告，关键行是 READ of size 4 与 heap-buffer-overflow，并给出分配处与越界处的两段栈。不开 ASan 时可能安静地打印 0 或任意值。` },
        { t: `p`, text: `第二段是纯计算：给最大的 int 加一。C++ 标准把有符号溢出定为未定义行为，编译器有权假设它不发生。` },
        { t: `code`, lang: `cpp`, code: `#include <climits>\nint main() {\n  int x = INT_MAX;\n  return x + 1;\n}` },
        { t: `p`, text: `开启 UBSan 后，预期打印 runtime error: signed integer overflow，并指出文件与行号；加 -fno-sanitize-recover 后以非零码退出。不加时可能打印负数或被优化。` },
        { t: `code`, lang: `bash`, code: `g++ -std=c++20 -g -O1 -fsanitize=address,undefined -fno-omit-frame-pointer bug.cpp -o bug\n./bug` },
        { t: `p`, text: `这两行是日常最常用的一套参数：-g 给行号，-O1 保留可读栈，两个 sanitizer 一起开。看到报告后，按两段栈去对代码里的分配与访问。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">ASan 给每块内存套一圈警戒线</text><rect x="40" y="94" width="92" height="72" rx="8" fill="#f6e2cf" stroke="#8a4308" stroke-width="2"/><text x="86" y="126" font-size="14" text-anchor="middle" fill="#8a4308">红区</text><text x="86" y="148" font-size="14" text-anchor="middle" fill="#8a4308">不可读写</text><rect x="140" y="94" width="360" height="72" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="124" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">你的堆块</text><text x="320" y="148" font-size="14" text-anchor="middle" fill="#5c6a80">p[0] p[1] p[2] p[3]</text><rect x="508" y="94" width="92" height="72" rx="8" fill="#f6e2cf" stroke="#8a4308" stroke-width="2"/><text x="554" y="126" font-size="14" text-anchor="middle" fill="#8a4308">红区</text><text x="554" y="148" font-size="14" text-anchor="middle" fill="#8a4308">不可读写</text><path d="M600 190H470" stroke="#8a4308" stroke-width="2.5"/><polygon points="468,190 478,184 478,196" fill="#8a4308"/><text x="536" y="214" font-size="14" text-anchor="middle" fill="#8a4308">p[4] 踩线</text><text x="320" y="252" font-size="14" text-anchor="middle" fill="#5c6a80">释放后整块标毒，再次访问同样当场报错</text></svg>`, caption: `红区不参与你的逻辑，只在越界那一刻把地址与行号一起交出来。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `只在 Release 上测，sanitizer 没开，越界读到别人的数据，测试全绿，线上崩。`,
          `UBSan 报错后继续跑，CI 仍通过；忘了 -fno-sanitize-recover=all，等于没拦。`,
          `编译不带 -g，报告只有地址没有行号，定位时间翻十倍。`,
          `ASan 与自定义内存池打架，池子绕过 malloc，红区不存在，错误藏起来。`,
          `拿 gdb 查性能，断点一停程序就静了；该用 perf 却单步调试，方向一开始就错。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写三段各带一个错误的程序：越界读、释放后写、重复释放，分别用 ASan 跑出报告，抄下关键行。`,
          `把 UBSan 接到一段整数运算上，用 -fno-sanitize-recover 让它以非零码退出。`,
          `造一个空指针解引用，用 gdb 跑起来，打印 bt 与出错帧的局部变量。`,
          `用 perf record 采样一个忙循环程序，找出最热的函数。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：ASan 管内存边界，UBSan 管语言未定义，gdb 管崩溃现场，perf 管热点；四件工具各管一段。` }
      ]
    },
    {
      id: `cpx10`,
      title: `第 10 课 · 项目：一个 epoll 服务器`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把第 6 课的事件循环长成一个能压测的服务器——连接对象、读缓冲、线程池、协议拆包四层分开，验收看并发连接、吞吐、内存与泄漏。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `整个服务器可以想成一家邮局。主线程是前台，只负责 accept 新连接、把就绪的 fd 分给窗口；线程池是窗口，负责拆包与业务；每个连接有一个自己的信箱（读缓冲与写缓冲）。前台绝不分拣信件，窗口绝不站在门口等人，这样两边都不会被彼此拖住。` },
        { t: `p`, text: `连接对象要能自己活下去：fd、读缓冲、写缓冲、状态、最后活跃时间。所有 fd 用 EPONLY 的 oneshot 注册，事件来了才交给线程池，处理完再重新注册。这样同一个连接不会被两个线程同时碰，省掉一把锁。` },
        { t: `p`, text: `协议层只做一件事：从读缓冲里按分隔符或长度字段切出完整消息，切不出来就留着等下一批数据。业务处理完把响应塞进写缓冲，由事件循环负责发完；发不完就关注可写事件，别在回调里死等。` },
        { t: `p`, text: `验收必须带数字：一万个空闲连接下常驻内存多少、每秒处理多少请求、P99 延迟多少、压测两小时后 fd 数与内存是否回到起点。没有这四个数，「能跑」不算完成。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `用四核机器撑住一万个长连接，同时保持心跳与超时检测。`,
          `把耗时的业务丢进线程池，主循环的 P99 不被单个慢请求拖垮。`,
          `按连接维度限制缓冲上限，防止一个客户端把内存吃光。`,
          `压测后看 fd 数与内存曲线，确认没有连接或缓冲泄漏。`
        ]},
        { t: `h2`, text: `演示 · 连接对象与读回调` },
        { t: `p`, text: `这段是连接层与读回调的骨架：读到数据就追加进缓冲，读到 0 或负数就关掉。真实项目还要在关闭时从 epoll 摘掉 fd、回收连接对象。` },
        { t: `code`, lang: `cpp`, code: `#include <string>\n#include <unistd.h>\nstruct Conn {\n  int fd;\n  std::string in, out;\n};\nvoid on_readable(Conn& c) {\n  char buf[4096];\n  ssize_t n = read(c.fd, buf, sizeof buf);\n  if (n <= 0) { close(c.fd); return; }\n  c.in.append(buf, n);\n}` },
        { t: `p`, text: `预期行为：客户端发来多少字节，in 就追加多少字节；客户端断开时 read 返回 0，走 close 分支。注意这里没有循环读到 EAGAIN——若用边缘触发，必须补上循环，否则一次只读一批，剩下数据永远等不到通知。` },
        { t: `p`, text: `拆包单独一层，输入是连接，输出是一条完整消息。下面按换行切分，切不出来就原样留着。` },
        { t: `code`, lang: `cpp`, code: `void pump(Conn& c) {\n  size_t pos;\n  while ((pos = c.in.find('\\n')) != std::string::npos) {\n    std::string line = c.in.substr(0, pos);\n    c.in.erase(0, pos + 1);\n    c.out += handle(line);\n  }\n}` },
        { t: `p`, text: `pump 的循环条件就是「缓冲里还有完整行」。handle 是你自己的业务函数，返回要回写的字符串。这样拆包与业务互不知道对方细节，测试时可以直接喂字符串给 pump。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">前台只分诊，窗口只处理，信箱各归各</text><rect x="34" y="74" width="140" height="80" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="104" y="100" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">主线程</text><text x="104" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">epoll_wait</text><text x="104" y="144" font-size="14" text-anchor="middle" fill="#5c6a80">accept 分诊</text><rect x="222" y="58" width="180" height="52" rx="10" fill="#2456b8"/><text x="312" y="90" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">线程池</text><rect x="222" y="122" width="180" height="52" rx="10" fill="#2456b8"/><text x="312" y="154" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">拆包与业务</text><rect x="452" y="90" width="150" height="80" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="527" y="116" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">连接对象</text><text x="527" y="140" font-size="14" text-anchor="middle" fill="#5c6a80">读缓冲 写缓冲</text><text x="527" y="160" font-size="14" text-anchor="middle" fill="#5c6a80">最后活跃时间</text><path d="M178 114H218M402 84L448 112M402 148L448 146" stroke="#2456b8" stroke-width="2.5"/><polygon points="220,114 210,108 210,120" fill="#2456b8"/><polygon points="450,112 439,108 441,120" fill="#2456b8"/><polygon points="450,146 439,142 441,154" fill="#2456b8"/><rect x="150" y="214" width="340" height="50" rx="10" fill="#8a4308"/><text x="320" y="244" font-size="14" text-anchor="middle" fill="#ffffff">验收：一万连接、QPS、P99、压测后内存回到起点</text></svg>`, caption: `连接各带信箱，线程池只处理就绪事件；主循环里没有一行阻塞调用。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `主线程里做业务计算，一个慢请求让所有连接一起等，P99 从毫秒涨到秒。`,
          `ET 模式没循环读到 EAGAIN，缓冲只拿到第一批，后续数据永远不来。`,
          `关闭连接时忘了 epoll_ctl DEL，fd 号被复用后旧事件打到新连接上。`,
          `写缓冲无限增长，慢客户端把内存吃光，进程被 OOM killer 杀掉。`,
          `压测只测短连接，长连接的空闲内存与心跳超时问题一个都没暴露。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `实现 accept 加 epoll 注册，用 curl 或 nc 建 10 个连接，打印每个连接的生命周期。`,
          `加入读缓冲与按换行拆包，实现一个 echo 协议，验证半包与粘包都能处理。`,
          `接一个四线程线程池，把业务处理挪进去，比较挪前挪后的 P99。`,
          `写一份压测报告：连接数、QPS、P99、两小时后的内存与 fd 数，各自给出截图或日志。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：主循环只管收发与分诊，业务交给线程池，每个连接自带信箱；验收靠四个数字说话。` }
      ]
    },
    {
      id: `cpx11`,
      title: `第 11 课 · 工程化：发布`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把「我机器上能跑」变成「谁都能复现地跑」——CI 每次提交都编译测试、库对外保持 ABI 兼容、版本号与二进制产物对得上。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `发布像寄贵重快递：打包、称重、贴单、留底单，一步都不能少。它要求三件事同时成立：可重复构建（同一份提交在任何机器上产出同样的东西）、可验证（测试与检查随提交自动跑）、可回溯（每个二进制都能对上某个提交与某个版本号）。缺一件，线上出问题就得靠猜。` },
        { t: `p`, text: `测试分三层：单元测试管函数，集成测试管进程内协作，压测管容量。三层都要进 CI 的前两层，压测放夜间跑。测试之外再加 sanitizer 编译一遍，把第 9 课那套参数固定进构建脚本，别靠人记得加。` },
        { t: `p`, text: `ABI 兼容是 C++ 发布最容易被忽略的一条。类布局、虚表顺序、函数签名、内联函数体，任何一处改动都会让旧的调用方链接到新的库时行为错乱，而且往往不报错。对外暴露的库要把实现藏在指针后面（pimpl），只暴露稳定接口；版本号按「主版本改 ABI、次版本加功能、修订号只修 bug」推进。` },
        { t: `p`, text: `发布产物要能对上账：二进制里嵌版本号，制品库里按版本存，回滚时拿旧版本直接替换。没有版本号的产物等于没有回滚方案。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `每次 push 自动编译三种构建类型，测试挂了当场拦在合并之前。`,
          `给外部团队提供动态库时，升级小版本不用他们重新编译。`,
          `线上崩溃日志里的版本号能直接定位到某个提交与某个制品。`,
          `发版前一条命令跑完全套检查，不用手抄检查清单。`
        ]},
        { t: `h2`, text: `演示 · 一条能落地的 CI` },
        { t: `p`, text: `下面是一份最小的工作流：检出、配置、构建、跑测试。四步各自独立，哪一步失败都能在页面上看到。` },
        { t: `code`, lang: `yaml`, code: `name: ci\non: [push, pull_request]\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: cmake -S . -B build -DCMAKE_BUILD_TYPE=Release\n      - run: cmake --build build -j\n      - run: ctest --test-dir build --output-on-failure` },
        { t: `p`, text: `预期行为：推一次提交，四步依次变绿；把某个测试故意改坏，ctest 那一步变红并打印失败用例名。把 Release 换成 Debug 再加一条 workflow，就得到两套构建的并行验证。` },
        { t: `p`, text: `ABI 这一侧用编译期版本闸门兜底：头文件里写死主版本，使用方编译时就能发现自己拿的是不兼容的版本。` },
        { t: `code`, lang: `cpp`, code: `#define CORE_VERSION_MAJOR 2\n#define CORE_VERSION_MINOR 3\nstatic_assert(CORE_VERSION_MAJOR >= 2, "需要 2.x 以上的 ABI");` },
        { t: `p`, text: `这三行的作用是在编译期拦住「头文件是新版、链接的库是旧版」这类错配。真正的 ABI 检查还要靠符号对比工具，但版本闸门是成本最低的第一道。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">从提交到制品，每一站都留证据</text><rect x="34" y="82" width="104" height="58" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="86" y="106" font-size="14" text-anchor="middle" fill="#1a2233">提交</text><text x="86" y="128" font-size="14" text-anchor="middle" fill="#5c6a80">带版本号</text><rect x="164" y="82" width="104" height="58" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="216" y="106" font-size="14" text-anchor="middle" fill="#1a2233">构建</text><text x="216" y="128" font-size="14" text-anchor="middle" fill="#5c6a80">可重复</text><rect x="294" y="82" width="104" height="58" rx="9" fill="#2456b8"/><text x="346" y="106" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">测试</text><text x="346" y="128" font-size="14" text-anchor="middle" fill="#dce7f8">单元 集成</text><rect x="424" y="82" width="104" height="58" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="476" y="106" font-size="14" text-anchor="middle" fill="#1a2233">ABI 检查</text><text x="476" y="128" font-size="14" text-anchor="middle" fill="#8a4308">符号对比</text><rect x="536" y="82" width="70" height="58" rx="9" fill="#8a4308"/><text x="571" y="106" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">制品</text><text x="571" y="128" font-size="14" text-anchor="middle" fill="#f6e2cf">可回滚</text><path d="M138 111H160M268 111H290M398 111H420M528 111H532" stroke="#2456b8" stroke-width="2.5"/><text x="320" y="190" font-size="14" text-anchor="middle" fill="#5c6a80">任何一站失败就停在原地，不合并不发布</text><text x="320" y="220" font-size="14" text-anchor="middle" fill="#8a4308">制品里嵌版本号，回滚才有落点</text></svg>`, caption: `发布的每一站都留下可核对的东西；少一站，回滚时就得靠记忆。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `CI 只编译不跑测试，红绿全靠本地自觉，合并后才发现 broke。`,
          `对外库直接暴露类定义，加一个成员变量就把使用方的布局全打乱，运行时段错误。`,
          `版本号手工改，制品与源码对不上，回滚到「上一个版本」结果回滚错提交。`,
          `压测放白天与构建抢机器，数字忽高忽低，没人再信这份报告。`,
          `发布脚本依赖某台机器的环境变量，换个人执行就失败，报 command not found。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给第 10 课的服务器加一条 CI，三步：构建、跑单元测试、跑一次带 sanitizer 的构建。`,
          `把一个类的实现挪进 pimpl，只留稳定接口，验证使用方源码不用改。`,
          `给制品嵌入版本号并在启动时打印，造一次回滚演练。`,
          `写一份发布检查单，列出构建、测试、ABI、制品、回滚五项各自的证据在哪。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：可重复构建、可自动验证、可追溯回滚，三件事同时成立才叫发布。` }
      ]
    },
    {
      id: `cpx12`,
      title: `第 12 课 · 就业方向与后续发展`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把前十一课的对象模型、并发、网络、性能与工程化换成可验收的作品——五条路线，每条一个能独立做完的项目、一份验收标准和一处作品集落点。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `C++ 岗位的面试很少问语法细节，更常问「你做过什么、怎么证明它行」。把课程本事换成作品，像盖楼封顶：图纸、材料、验收单三样齐了才算数。第 1 到 5 课给你看懂底层的能力，第 6 到 11 课给你把东西做出来并交付的能力，两半合起来才构成一份能讲的项目。` },
        { t: `p`, text: `五条路线不是五个行业标签，是五种「交付物形状」。游戏看帧率与内存，音视频看同步与延迟，量化看延迟分布，嵌入式看实时性与通信，基础软件看吞吐与崩溃恢复。先选一种交付物，再做深，别同时铺五条。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `拿出一个仓库，README 第一段就写清解决什么问题、关键数字是多少。`,
          `面试时能画出自己项目的架构图，并解释每一层为什么这样切。`,
          `面对「你这个为什么快」的追问，能拿出压测方法与前后对比。`,
          `知道自己的边界在哪，缺的那块能说清补的路径。`
        ]},
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">五条路线，收到同一个可验收的项目上</text><rect x="32" y="64" width="108" height="42" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="86" y="90" font-size="14" text-anchor="middle" fill="#1a2233">游戏引擎</text><rect x="148" y="64" width="108" height="42" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="202" y="90" font-size="14" text-anchor="middle" fill="#1a2233">音视频</text><rect x="264" y="64" width="108" height="42" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="318" y="90" font-size="14" text-anchor="middle" fill="#1a2233">量化低延迟</text><rect x="380" y="64" width="108" height="42" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="434" y="90" font-size="14" text-anchor="middle" fill="#1a2233">嵌入式</text><rect x="496" y="64" width="108" height="42" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="550" y="90" font-size="14" text-anchor="middle" fill="#1a2233">基础软件</text><path d="M86 108L220 158M202 108L270 158M318 108V158M434 108L370 158M550 108L420 158" stroke="#8a4308" stroke-width="2.5"/><rect x="140" y="162" width="360" height="58" rx="10" fill="#2456b8"/><text x="320" y="186" font-size="16" font-weight="700" text-anchor="middle" fill="#ffffff">一个能独立交付的项目</text><text x="320" y="208" font-size="14" text-anchor="middle" fill="#dce7f8">有数字、有复跑脚本、能讲清取舍</text><text x="320" y="256" font-size="14" text-anchor="middle" fill="#5c6a80">简历只写这一句：仓库能跑，README 首段是问题与数字</text></svg>`, caption: `方向按交付物分，不按名词分；每条路都收到同一个仓库上。` },
        { t: `h2`, text: `五条路线，每条都要有验收` },
        { t: `p`, text: `一、游戏与引擎。项目：一个 2D 小引擎加一个示例游戏，含渲染循环、碰撞检测、资源加载，Windows 与 Linux 都能构建。验收：1080p 稳定 60 帧，一千个精灵不掉帧，包体与内存有记录。要补：图形 API、物理、编辑器工具。落点：仓库放帧率曲线与构建脚本，README 讲清分层。` },
        { t: `p`, text: `二、音视频。项目：一个本地播放器或一条转码管线，支持常见容器与两种编码。验收：音画同步误差在 40 毫秒内，丢帧策略有日志，转码速度有对比。要补：编解码库、时间戳、缓冲策略。落点：贴一张同步偏差曲线，讲清卡顿时怎么取舍。` },
        { t: `p`, text: `三、量化与低延迟。项目：行情回放加撮合模拟，从文件回放到成交流水全链路。验收：端到端延迟分布（P50 与 P99）、无锁队列实现、压测报告。要补：市场规则、统计口径、内核旁路。落点：延迟直方图与压测脚本，说明哪一段最贵。` },
        { t: `p`, text: `四、嵌入式与机器人。项目：传感器采集加控制闭环，跑在一块开发板上。验收：控制周期抖动有数据，内存占用有上限，通信协议有文档。要补：实时系统、总线协议、功耗。落点：一段现场视频加一份时序图，讲清中断与主循环的分工。` },
        { t: `p`, text: `五、基础软件。项目：一个 KV 存储或一个 HTTP 服务器，支持并发与崩溃恢复。验收：压测吞吐与 P99、掉电后数据可恢复、代码审查意见全部关闭。要补：日志结构、一致性、性能剖析。落点：压测报告与故障注入记录，讲清最坏情况。` },
        { t: `h2`, text: `后续发展` },
        { t: `ul`, items: [
          `往底层走：读标准、读实现（libstdc++、内核网络栈），把「大概这样」换成「确实这样」。`,
          `往开源走：给一个真实项目提可合并的补丁，学会过审查与维护长期分支。`,
          `往交叉领域走：图形、编译、数据库任选一门，C++ 只是入口，领域知识才是门槛。`,
          `往带人走：定接口、做评审、拆任务，交付从个人产出换成团队产出。`
        ]},
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `作品集只有截图没有数字，面试官问吞吐与延迟就答不上来。`,
          `五个方向各做一个半成品，没有一个能跑满验收标准。`,
          `把课程练习原样贴进仓库，没有自己的改造与取舍记录。`,
          `项目依赖本地特殊环境，别人 clone 下来构建失败，等于没有作品。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `从五条路线里选一条，写下项目名、验收的三个数字、以及你目前缺的那项能力。`,
          `把已有一个项目按第 11 课的标准补齐：CI、测试、版本号、回滚方案。`,
          `写一页项目说明，第一段是问题与数字，第二段是架构图，第三段是取舍与不足。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：C++ 的竞争力不在会多少语法，而在有没有一个能跑、有数字、别人能复跑的项目。` }
      ]
    }
  ],
};
