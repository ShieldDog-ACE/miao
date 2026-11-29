/* 喵站 · C 精通 正文分部 p2：第 7–12 课
 *
 * 导出 window.MIAO_CX_P2 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。 */
window.MIAO_CX_P2 = {
  chapters: [
    {
      id: `cex07`,
      title: `第 7 课 · 网络：epoll 网络`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：从 socket、bind、listen、accept 走一遍，再用 epoll 把等谁就绪从轮询换成事件通知。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `网络编程在系统调用这一层只有五个动作：socket 造一个端点，bind 把地址和端口贴上去，listen 把它变成被动端，accept 取出一个已完成握手的连接并得到全新的 fd，最后 read 与 write 收发字节。监听 fd 本身不传数据，它只负责接客。` },
        { t: `p`, text: `一个监听 fd 可以接出很多连接 fd，每条是一条独立的字节流。三次握手由内核做，完成后连接进接受队列，accept 只是取一个；队列空了，阻塞模式就睡，非阻塞模式返回 -1、errno 是 EAGAIN。` },
        { t: `p`, text: `连接一多，逐个 read 轮询就浪费。epoll 把关心哪些 fd 的哪些事件记在一张表里，内核有事件时放进就绪链表，wait 一次取一批。比方说餐厅取号屏：不是服务员挨桌问，而是厨房做好就把号码挂上屏。` },
        { t: `p`, text: `亮屏有两种规则。电平触发只要还有数据没读完，每次 wait 都提醒；边沿触发只在状态变化时提醒一次，所以必须循环读到 EAGAIN，否则剩下的数据再也不会通知。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个 echo 服务器，多个客户端同时连接互不阻塞。`,
          `用 nc 手工连上去，看清 accept 与 read 的边界在哪。`,
          `把阻塞 accept 改成 epoll 驱动，CPU 占用从空转降下来。`,
          `给空闲连接加超时淘汰，连接表不会无限涨。`
        ]},
        { t: `h2`, text: `演示：先把监听端建起来` },
        { t: `p`, text: `这一段只做前半程：socket、填地址、bind、listen。端口和 IP 要经 htons 与 htonl 转成网络字节序；回环用 INADDR_LOOPBACK，端口 8080。` },
        { t: `code`, lang: `c`, code: `#include <unistd.h>\n#include <arpa/inet.h>\n#include <sys/socket.h>\nint main(void) {\n  int s = socket(AF_INET, SOCK_STREAM, 0);\n  struct sockaddr_in a = { .sin_family = AF_INET, .sin_port = htons(8080),\n                           .sin_addr.s_addr = htonl(INADDR_LOOPBACK) };\n  bind(s, (struct sockaddr *)&a, sizeof a);\n  if (listen(s, 16) < 0) return 1;\n  pause();\n}` },
        { t: `p`, text: `跑起来它停在 listen，用 ss -ltn 能看到 8080 处于 LISTEN 状态；没有输出正说明它在等连接，Ctrl-C 结束它。` },
        { t: `h2`, text: `演示：让 epoll 等 stdin 就绪` },
        { t: `p`, text: `这一段把标准输入注册进 epoll，等三秒。没有输入时 wait 返回 0；从管道喂一行，它返回 1，并且 events 里带 EPOLLIN。注册连接 fd 用的是同一套调用。` },
        { t: `code`, lang: `c`, code: `#include <stdio.h>\n#include <sys/epoll.h>\nint main(void) {\n  int ep = epoll_create1(0);\n  struct epoll_event ev = { .events = EPOLLIN, .data.fd = 0 };\n  epoll_ctl(ep, EPOLL_CTL_ADD, 0, &ev);\n  struct epoll_event out[8];\n  int n = epoll_wait(ep, out, 8, 3000);\n  printf("就绪 %d 个\\n", n);\n}` },
        { t: `p`, text: `本机不带输入跑，输出就绪 0 个；用 echo hi 管道喂进去，输出就绪 1 个。把 0 换成 accept 返回的连接 fd，服务器的事件循环就有了骨架。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">epoll 不是轮询，是就绪名单</text><rect x="40" y="80" width="150" height="50" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="115" y="110" font-size="14" text-anchor="middle" fill="#1a2233">listen fd</text><rect x="240" y="64" width="170" height="150" rx="10" fill="#2456b8"/><text x="325" y="90" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">epoll 实例</text><text x="325" y="116" font-size="14" text-anchor="middle" fill="#dce7f8">登记表</text><text x="325" y="142" font-size="14" text-anchor="middle" fill="#dce7f8">就绪链表</text><text x="325" y="168" font-size="14" text-anchor="middle" fill="#dce7f8">一次取一批</text><path d="M194 105H236" stroke="#2456b8" stroke-width="3"/><polygon points="240,105 230,99 230,111" fill="#2456b8"/><rect x="450" y="64" width="150" height="38" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="525" y="89" font-size="14" text-anchor="middle" fill="#1a2233">新连接可读</text><rect x="450" y="120" width="150" height="38" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="525" y="145" font-size="14" text-anchor="middle" fill="#1a2233">数据可读</text><rect x="450" y="176" width="150" height="38" rx="8" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="525" y="201" font-size="14" text-anchor="middle" fill="#8a4308">可写</text><path d="M414 100L446 84" stroke="#2456b8" stroke-width="2.5"/><polygon points="449,82 439,82 443,91" fill="#2456b8"/><path d="M414 139H446" stroke="#2456b8" stroke-width="2.5"/><polygon points="450,139 440,134 440,144" fill="#2456b8"/><path d="M414 178L446 194" stroke="#8a4308" stroke-width="2.5"/><polygon points="449,196 443,187 439,196" fill="#8a4308"/><text x="320" y="246" font-size="14" text-anchor="middle" fill="#5c6a80">accept 之后把新 fd 加进同一张表，处理逻辑完全一致</text></svg>`, caption: `内核把就绪的事件挂上名单，一次 wait 取一批，省掉逐个询问。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `忘记 htons。8080 在小端机器上按网络字节序读成 36895，客户端连不上，只看到 Connection refused。`,
          `accept 返回 -1 就退出。非阻塞模式下 EAGAIN 表示暂时没有新连接，是正常状态。`,
          `ET 模式不读到 EAGAIN。剩下的一半数据留在缓冲区，epoll 不再提醒，连接像卡死。`,
          `不设 SO_REUSEADDR。进程重启时端口还在 TIME_WAIT，bind 报 Address already in use。`,
          `不处理 SIGPIPE。客户端断开后还写，默认动作直接把进程杀掉。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个单线程 echo 服务器，支持十个客户端同时在线，用 nc 验证。`,
          `把电平触发改成边沿触发，循环读到 EAGAIN，用一次发 1MB 的客户端验证不丢数据。`,
          `加一条空闲超时：六十秒没有数据就关掉连接，并统计被淘汰的数量。`,
          `用 ss 与 strace 观察 accept 的返回，记下 EAGAIN 出现的时刻。`,
          `给服务器加统计：当前连接数、累计字节数、每秒请求数。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：监听 fd 只负责接客，epoll 把谁就绪记成名单；边沿触发必须读到 EAGAIN，否则数据会烂在缓冲区。` }
      ]
    },
    {
      id: `cex08`,
      title: `第 8 课 · 构建：Makefile 链接`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清编译与链接两步，写出带依赖追踪的 Makefile，并说清静态库与动态库在运行时的差别。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `一个 C 程序从源码到可执行要过两步：编译把每个 .c 变成一个 .o，这一步只保证语法和声明对得上，外部符号留成空洞；链接把若干 .o 和库拼起来，把空洞填上地址。头文件在编译期被展开，只提供声明；函数体要到链接期才找来。` },
        { t: `p`, text: `比方说装修：编译是把每个房间单独装好，墙上留好接口；链接是把水电总线接上，接口对上就通。静态库是把要用的房间整体复印一份搬进你家，动态库是小区共用的管道，运行时才接通——所以 .so 改了不用重编程序，但运行环境里必须有它。` },
        { t: `p`, text: `Makefile 的核心只有三样：目标、依赖、命令。make 比较时间戳，依赖比目标新就重跑。自动变量 $@ 是目标，$< 是第一个依赖，$^ 是全部依赖。不写头文件依赖，改了 .h 它不会重编，这是最常见的假成功。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `一条 make 编完整个多目录工程，改一个文件只重编它。`,
          `出静态链接与动态链接两个产物，用 ldd 看差别。`,
          `加 debug 与 release 两套选项，切换不改源码。`,
          `提供 install 与 clean，别人克隆下来两条命令跑起来。`
        ]},
        { t: `h2`, text: `演示：一份带依赖追踪的 Makefile` },
        { t: `p`, text: `这份规则用模式规则把每个 .c 编成 .o，再用 $^ 把所有 .o 链接成 app。-MMD 让编译器顺手生成 .d 依赖文件，末尾 -include 把它们读进来，于是头文件一改，相关的 .o 就会重编。` },
        { t: `code`, lang: `text`, code: `CC = gcc\nCFLAGS = -std=c11 -Wall -Wextra -g -MMD\nOBJ = main.o util.o\napp: $(OBJ)\n\t$(CC) $(CFLAGS) -o $@ $^\n%.o: %.c\n\t$(CC) $(CFLAGS) -c -o $@ $<\n-include $(OBJ:.o=.d)\nclean:\n\trm -f app $(OBJ) *.d\n.PHONY: clean` },
        { t: `p`, text: `命令行前面必须是 Tab，不是四个空格；make 对这一点零容忍，报 missing separator。写好后 make 一次、再 make 一次，第二次应该什么都不做，这证明时间戳在起作用。` },
        { t: `h2`, text: `演示：同一份代码打成两种库` },
        { t: `p`, text: `util.c 编成 .o 之后，可以打静态库，也可以打动态库。静态库在链接时被整体拷进可执行文件；动态库只在可执行文件里留一个名字，运行时由加载器去找。` },
        { t: `code`, lang: `bash`, code: `gcc -c util.c -o util.o\nar rcs libutil.a util.o\ngcc main.o libutil.a -o app_static\ngcc -fPIC -shared util.c -o libutil.so\ngcc main.o -L. -lutil -o app_shared\nldd app_static; ldd app_shared` },
        { t: `p`, text: `ldd 会显示 app_shared 依赖 libutil.so 却标着 not found，app_static 那一栏没有它；把 LD_LIBRARY_PATH 指到当前目录再跑，app_shared 才输出 5。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">编译一间间装，链接才通水电</text><rect x="30" y="60" width="120" height="50" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="90" y="82" font-size="14" text-anchor="middle" fill="#1a2233">源文件</text><text x="90" y="101" font-size="14" text-anchor="middle" fill="#5c6a80">a.c b.c util.c</text><path d="M154 85H186" stroke="#2456b8" stroke-width="2.5"/><polygon points="190,85 180,80 180,90" fill="#2456b8"/><rect x="190" y="56" width="110" height="36" rx="8" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="245" y="79" font-size="14" text-anchor="middle" fill="#1a2233">a.o</text><rect x="190" y="106" width="110" height="36" rx="8" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="245" y="129" font-size="14" text-anchor="middle" fill="#1a2233">b.o</text><rect x="190" y="156" width="110" height="36" rx="8" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="245" y="179" font-size="14" text-anchor="middle" fill="#1a2233">util.o</text><path d="M304 74L336 100" stroke="#2456b8" stroke-width="2.5"/><polygon points="339,103 334,93 330,102" fill="#2456b8"/><path d="M304 124H336" stroke="#2456b8" stroke-width="2.5"/><polygon points="340,124 330,119 330,129" fill="#2456b8"/><path d="M304 174L336 148" stroke="#2456b8" stroke-width="2.5"/><polygon points="339,145 330,146 334,155" fill="#2456b8"/><rect x="340" y="92" width="120" height="64" rx="9" fill="#2456b8"/><text x="400" y="120" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">链接器</text><text x="400" y="140" font-size="14" text-anchor="middle" fill="#dce7f8">填上符号地址</text><path d="M464 124H496" stroke="#2456b8" stroke-width="2.5"/><polygon points="500,124 490,119 490,129" fill="#2456b8"/><rect x="500" y="104" width="104" height="40" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="552" y="129" font-size="14" text-anchor="middle" fill="#1a2233">app</text><text x="320" y="220" font-size="14" text-anchor="middle" fill="#8a4308">静态库 .a：链接时把代码复制进可执行文件</text><text x="320" y="246" font-size="14" text-anchor="middle" fill="#8a4308">动态库 .so：只记名字，运行时按名字去加载</text><text x="320" y="272" font-size="14" text-anchor="middle" fill="#5c6a80">头文件只用于编译期，符号要到链接期才找</text></svg>`, caption: `每个 .c 单独编成 .o，链接器统一填地址；静态库复制进来，动态库运行时接上。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `用空格缩进命令行。make 报 missing separator，第一眼很难看出是缩进问题。`,
          `不生成头文件依赖。改了 .h 只重编了改过的 .c，结构体大小对不上，运行时诡异崩溃。`,
          `库顺序写反。符号从左往右解析，-l 放在源文件前面就找不到符号。`,
          `动态库忘了 -fPIC。链接时报 relocation 相关错误，提示代码不能放进共享对象。`,
          `.PHONY 不声明 clean。目录里恰好有名叫 clean 的文件，make clean 就什么都不做。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把工程拆成 src、include、build 三个目录，一条 make 全编完。`,
          `分别产出静态与动态两个版本，用 ldd 与 nm 说明差别。`,
          `故意改一个头文件里的结构体，验证依赖追踪是否生效。`,
          `加 make debug 与 make release 两个目标，编译选项不同。`,
          `给动态库加 rpath，让它不靠 LD_LIBRARY_PATH 也能找到。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：编译留空洞，链接填地址；静态库复制进来，动态库运行时接上，依赖不写全就会假成功。` }
      ]
    },
    {
      id: `cex09`,
      title: `第 9 课 · 调试：gdb 调试`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：会用断点、栈回溯、观察点定位崩溃，能从 core 文件还原现场，并知道优化会偷走哪些信息。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `gdb 把程序变成可以暂停、单步、查看的进程。断点靠把目标指令临时换成陷阱指令实现，命中后内核把控制权交给调试器；bt 打印的是调用栈，每一帧有返回地址、参数和局部变量，从最里面那一帧往外排。` },
        { t: `p`, text: `比方说给程序装了暂停键和回放：你能停在任意一行，看当时每个变量的值，也能问自己是从哪条路径走到这里的。core dump 则是事故现场照片，进程崩了之后由内核把内存镜像写到文件，事后用 gdb 打开就能看到那一刻的栈。` },
        { t: `p`, text: `优化会偷信息：局部变量可能只活在寄存器里，-O2 下 print 一个变量常得到 optimized out，行号也可能对不上。调试自己的代码先用 -O0 -g，复现用户崩溃用带符号的 release 包，两套构建都要有。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `崩溃时用 bt 一眼看出是空指针还是越界。`,
          `给一个变量下观察点，抓住它被谁改掉。`,
          `从 core 文件恢复现场，不依赖用户复述。`,
          `用 ASan 在越界发生的那一刻报错，而不是等到后面。`
        ]},
        { t: `h2`, text: `演示：一个越界的求和` },
        { t: `p`, text: `pick 的循环写成 i <= n，多读一个元素。这个错误在 -O0 下未必马上崩，因为越界那一格可能正好可读；换 ASan 编译就能在读到它的瞬间报出来。` },
        { t: `code`, lang: `c`, code: `#include <stdio.h>\nint pick(int *a, int n) {\n  int sum = 0;\n  for (int i = 0; i <= n; i++) sum += a[i];\n  return sum;\n}\nint main(void) {\n  int a[3] = { 1, 2, 3 };\n  printf("%d\\n", pick(a, 3));\n  return 0;\n}` },
        { t: `p`, text: `本机普通编译打出一个随栈上残留变化的怪值，这次是负数；加 -fsanitize=address 再跑，它直接指出第 4 行读越了 a 的边界并打印栈。` },
        { t: `h2`, text: `演示：批处理模式抓栈` },
        { t: `p`, text: `批处理模式不用交互：-ex 依次执行命令，break 下断点，run 跑起来，bt 打栈，print 看变量。第二行把断点设在循环那一行，停住后直接查看越界位置上的东西。` },
        { t: `code`, lang: `bash`, code: `gcc -g -O0 -o pick pick.c\ngdb -q -batch -ex "break pick" -ex run -ex "bt" -ex "print n" ./pick\ngdb -q -batch -ex "break pick.c:4" -ex run -ex "print i" -ex next -ex "print a[3]" ./pick` },
        { t: `p`, text: `本机第一行停在 pick 的断点处，打印 n 是 3；第二行停在循环那行，print i 是 0，next 把整轮循环跑完，print a[3] 读到那块越界内存里的残值。要抓 core，先 ulimit -c unlimited，再看 /proc/sys/kernel/core_pattern 把文件写到哪里。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">bt 打印的是这一串栈帧</text><rect x="180" y="64" width="280" height="46" rx="9" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="320" y="92" font-size="15" text-anchor="middle" fill="#1a2233">main 的帧：局部数组 a</text><rect x="180" y="126" width="280" height="46" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="154" font-size="15" text-anchor="middle" fill="#1a2233">pick 的帧：参数 n 与 i</text><rect x="180" y="188" width="280" height="46" rx="9" fill="#8a4308"/><text x="320" y="216" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">出错的那条指令</text><path d="M320 186V176" stroke="#8a4308" stroke-width="3"/><polygon points="320,172 314,182 326,182" fill="#8a4308"/><path d="M320 124V114" stroke="#2456b8" stroke-width="3"/><polygon points="320,110 314,120 326,120" fill="#2456b8"/><text x="320" y="262" font-size="14" text-anchor="middle" fill="#5c6a80">bt 从最里面往外打：崩溃点、pick、main，每帧都能切过去看变量</text></svg>`, caption: `栈帧从崩溃点往外排，bt 一打就知道是谁调用了谁。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `编译没加 -g。gdb 只有地址没有行号，bt 里全是问号，变量也看不见。`,
          `用 -O2 的包调试，变量显示 optimized out，语句顺序也已被重排。`,
          `忘开 core。程序崩了只留一行 Segmentation fault，现场什么都没留下。`,
          `只在主线程上 bt。多线程要 thread apply all bt，崩溃可能发生在别的线程。`,
          `把只在 release 出的问题当偶发。未定义行为在 -O0 下被掩盖，-O2 才现形。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给一个会空指针解引用的程序下断点，用 bt 定位到具体行。`,
          `用 watch 抓住一个被意外改写的全局变量，记录它被改的那次调用。`,
          `打开 core 文件，从里面打印崩溃时的参数与调用链。`,
          `用 ASan 与 valgrind 各跑一次越界程序，对比两份报告。`,
          `写一份 .gdbinit，把常用的打印格式与断点预置进去。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：断点停住时间，bt 还原路径，core 保存现场；调试包要带 -g，优化过的代码会藏起真相。` }
      ]
    },
    {
      id: `cex10`,
      title: `第 10 课 · 项目：一个简易 shell`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把前九课的进程、fd、信号串起来，做一个能解析命令、支持重定向与管道的 shell。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `shell 的主循环只有四步：打印提示符、读一行、切成 argv、fork 加 exec 跑起来，父进程 wait。听起来简单，难点全在边界：内建命令不能 fork，因为 cd 改的是子进程的目录，父进程不受影响；管道要提前建，重定向要在 exec 之前完成。` },
        { t: `p`, text: `比方说餐厅领班：看懂菜单也就是解析，叫厨房做菜也就是 fork 与 exec，盯着出菜也就是 wait，最后收拾桌子也就是关闭 fd。管道像传菜口：前一个进程的 stdout 接后一个的 stdin，靠 pipe 加 dup2 把两个 fd 对调。` },
        { t: `p`, text: `重定向是在 exec 之前改 fd 表：open 出文件，dup2 到 1，再 close 原 fd。顺序错了就出问题——先 dup2 再 open，新 fd 可能正好占了你刚腾出的那个位置，重定向指向自己。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `支持 ls、cat、grep 这类外部命令，参数原样透传。`,
          `支持 > 与 >>，把输出写进文件。`,
          `支持两个命令的管道，前一个的输出进后一个。`,
          `cd 与 exit 作为内建命令，在 shell 自己进程里执行。`
        ]},
        { t: `h2`, text: `演示：把一行切成 argv` },
        { t: `p`, text: `split 把一行切成 argv：先去掉换行，再用 strtok 按空格切，最后补一个空指针。strtok 会就地改字符串，所以传进来的必须是一份可写的副本，不能是字符串字面量。` },
        { t: `code`, lang: `c`, code: `#include <stdio.h>\n#include <string.h>\nint split(char *line, char **argv) {\n  int argc = 0;\n  line[strcspn(line, "\\n")] = 0;\n  for (char *p = strtok(line, " "); p && argc < 15; p = strtok(0, " ")) argv[argc++] = p;\n  argv[argc] = 0;\n  return argc;\n}` },
        { t: `p`, text: `输入 ls -l /tmp，argc 是 3，argv 依次是三个词再加一个空指针。少补那个空指针，execvp 会一直往后读到越界，报 Bad address 或者直接崩。` },
        { t: `h2`, text: `演示：fork 加 exec 跑起来` },
        { t: `p`, text: `run 只负责跑：fork 之后子进程 execvp，失败就 _exit(127)，父进程 waitpid 拿退出码。exec 成功就永不返回，所以 _exit 那一行只有失败时才会走到。` },
        { t: `code`, lang: `c`, code: `#include <unistd.h>\n#include <sys/wait.h>\nint run(char **argv) {\n  pid_t pid = fork();\n  if (pid == 0) { execvp(argv[0], argv); _exit(127); }\n  int st = 0;\n  waitpid(pid, &st, 0);\n  return WEXITSTATUS(st);\n}` },
        { t: `p`, text: `把它接在 split 后面，就得到一个能跑单条命令的 shell。管道在这之上再加一层：pipe 建两个 fd，两个子进程各自 dup2 一头，父进程把两头都关掉再 wait。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一行命令怎么变成进程和管道</text><rect x="30" y="80" width="110" height="48" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="85" y="109" font-size="14" text-anchor="middle" fill="#1a2233">读一行</text><rect x="170" y="80" width="110" height="48" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="225" y="109" font-size="14" text-anchor="middle" fill="#1a2233">切 argv</text><rect x="310" y="80" width="90" height="48" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="355" y="109" font-size="14" text-anchor="middle" fill="#1a2233">fork</text><rect x="430" y="80" width="90" height="48" rx="9" fill="#2456b8"/><text x="475" y="109" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">exec</text><rect x="550" y="80" width="60" height="48" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="580" y="109" font-size="14" text-anchor="middle" fill="#1a2233">wait</text><path d="M144 104H166" stroke="#2456b8" stroke-width="2.5"/><polygon points="170,104 160,99 160,109" fill="#2456b8"/><path d="M284 104H306" stroke="#2456b8" stroke-width="2.5"/><polygon points="310,104 300,99 300,109" fill="#2456b8"/><path d="M404 104H426" stroke="#2456b8" stroke-width="2.5"/><polygon points="430,104 420,99 420,109" fill="#2456b8"/><path d="M524 104H546" stroke="#2456b8" stroke-width="2.5"/><polygon points="550,104 540,99 540,109" fill="#2456b8"/><rect x="150" y="176" width="170" height="48" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="235" y="205" font-size="14" text-anchor="middle" fill="#1a2233">pipe 建两个 fd</text><rect x="350" y="176" width="180" height="48" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="440" y="205" font-size="14" text-anchor="middle" fill="#1a2233">dup2 到 0 和 1</text><path d="M355 132L300 172" stroke="#8a4308" stroke-width="2.5"/><polygon points="297,174 307,171 302,163" fill="#8a4308"/><path d="M485 132L430 172" stroke="#8a4308" stroke-width="2.5"/><polygon points="427,174 437,171 432,163" fill="#8a4308"/><text x="320" y="256" font-size="14" text-anchor="middle" fill="#5c6a80">重定向同样发生在 exec 之前：先 open，再 dup2 到 1，最后关掉原 fd</text></svg>`, caption: `解析、分叉、换程序、等待；管道与重定向都夹在 fork 与 exec 之间。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `内建命令用 fork 跑。cd 只改了子进程的目录，父进程还在原地，用户以为没生效。`,
          `管道不关多余的 fd。读端不关写端，读的进程永远等不到 EOF，命令挂住。`,
          `argv 末尾忘了空指针。execvp 读到栈上的垃圾，报 Bad address 或直接崩。`,
          `解析用的字符串是只读字面量。strtok 往里面写，段错误。`,
          `父进程不处理 EINTR。Ctrl-C 之后 waitpid 返回 -1，循环误判成子进程失败。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `支持分号，一次执行多条命令。`,
          `支持 > 与 >>，并处理 open 失败的情况。`,
          `支持三段的管道，验证数据顺序。`,
          `加 history，能按编号重跑上一条命令。`,
          `让 Ctrl-C 只打断前台命令，shell 自己不退出。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：shell 是领班；解析、fork、exec、wait 四步走顺，管道与重定向都夹在 fork 与 exec 之间。` }
      ]
    },
    {
      id: `cex11`,
      title: `第 11 课 · 安全：整数溢出`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：认清缓冲区越界、整数回绕、格式化字符串这三类老问题，并知道编译器加固能挡到哪一步。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `整数只有固定位数，像一个只有六位的里程表：999999 再加一就归零。无符号运算按 2 的幂回绕，有符号溢出在标准里是未定义行为，编译器可以假设它不发生，于是把检查优化掉。` },
        { t: `p`, text: `缓冲区是一排编号的停车位：你被分到 8 个，写第 9 个字节就停进了别人的位置。栈上越界最危险，因为紧挨着的是保存的返回地址，改掉它，函数返回时就跳到攻击者指定的地方。` },
        { t: `p`, text: `格式化字符串是另一条路：把用户输入当成 printf 的格式串，%x 会把栈上的值打印出来，%n 会往指定地址写数。正确做法永远是把用户输入放进参数：printf("%s", buf)。加固有栈保护金丝雀、ASLR、FORTIFY、ASan，它们抬高门槛，但换不掉写代码时的边界检查。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `审一段拷贝代码，指出长度检查缺在哪。`,
          `用编译器内建函数做安全的乘法与加法。`,
          `让 ASan 在越界写入的瞬间报错，而不是等崩溃。`,
          `说清金丝雀被覆盖时进程收到的是什么信号。`
        ]},
        { t: `h2`, text: `演示：先乘后分配会回绕` },
        { t: `p`, text: `n 是 4，size 是 SIZE_MAX/2+1，两者相乘在 64 位下回绕成 4，malloc 只给四个字节，后面按原尺寸写入就越界。同一段里 n 减一还会回绕成最大值。` },
        { t: `code`, lang: `c`, code: `#include <stdio.h>\n#include <stdlib.h>\n#include <stdint.h>\nint main(void) {\n  size_t n = 4, size = SIZE_MAX / 2 + 1;\n  void *p = malloc(n * size);\n  printf("%p\\n", p);\n  n = 0;\n  size_t len = n - 1;\n  printf("%zu\\n", len);\n  return 0;\n}` },
        { t: `p`, text: `本机打印的指针不是空，说明这次分配表面上成功了；第二行打出 18446744073709551615。这类错误在 32 位时代更常见，64 位只是把门槛抬高，并没有让它消失。` },
        { t: `h2`, text: `演示：先判后乘` },
        { t: `p`, text: `乘法之前先判：n 不为零且 size 大于 SIZE_MAX/n，就一定溢出，直接拒绝。这个判断比乘完再看结果可靠，因为乘完已经回绕，再检查也晚了。` },
        { t: `code`, lang: `c`, code: `#include <stdio.h>\n#include <stdlib.h>\n#include <stdint.h>\nint main(void) {\n  size_t n = 4, size = SIZE_MAX / 2 + 1;\n  if (n && size > SIZE_MAX / n) { puts("拒绝：溢出"); return 1; }\n  void *p = malloc(n * size);\n  printf("%p\\n", p);\n  free(p);\n}` },
        { t: `p`, text: `本机输出拒绝：溢出，程序在分配之前就退出。加上 -fsanitize=undefined 编译，若真的发生有符号溢出，运行时会直接报错停下，不会带着错值继续跑。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><rect x="16" y="16" width="608" height="288" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">越界写会先撞金丝雀，再改返回地址</text><rect x="150" y="70" width="340" height="50" rx="9" fill="#2456b8"/><text x="320" y="101" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">char buf[8] 与相邻变量</text><rect x="150" y="128" width="340" height="44" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="320" y="156" font-size="15" text-anchor="middle" fill="#1a2233">栈保护金丝雀</text><rect x="150" y="180" width="340" height="40" rx="9" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="320" y="206" font-size="15" text-anchor="middle" fill="#1a2233">保存的 rbp</text><rect x="150" y="228" width="340" height="40" rx="9" fill="#8a4308"/><text x="320" y="254" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">返回地址</text><path d="M100 250V78" stroke="#2456b8" stroke-width="3"/><polygon points="100,74 94,84 106,84" fill="#2456b8"/><text x="100" y="286" font-size="14" text-anchor="middle" fill="#2456b8">写入方向</text><text x="320" y="286" font-size="14" text-anchor="middle" fill="#5c6a80">写超八个字节，依次踩过金丝雀、rbp、返回地址</text></svg>`, caption: `栈往上长，越界写依次覆盖金丝雀与返回地址；金丝雀变了，进程就被终止。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `用 int 接 strlen 的结果。超长输入回绕成负数，后面的长度比较全部失效。`,
          `先乘再检查。乘完已经回绕，检查永远通过，分配却小得可怜。`,
          `把用户输入直接当格式串。%n 能写内存，一条输入就能改掉返回地址。`,
          `把 snprintf 的返回值当写入长度。它返回本该写多少，截断时比实际写入的大。`,
          `以为开了栈保护就安全。金丝雀只挡连续溢出，堆溢出和格式化字符串它管不着。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一对 safe_add 与 safe_mul，覆盖所有边界并用断言验证。`,
          `找一段 off-by-one 拷贝，改到 ASan 不再报错。`,
          `用 -fstack-protector-all 编一个越界程序，看它报什么信号、什么信息。`,
          `构造一条只读的格式化字符串输入，说明 %x 泄漏了什么。`,
          `给一个先读文件长度再分配的程序补上上限，防止超大文件拖垮进程。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：整数会绕圈，缓冲区有边界；乘之前先判，写之前先量，用户输入永远只当数据不当格式。` }
      ]
    },
    {
      id: `cex12`,
      title: `第 12 课 · 就业方向与后续发展`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把前十一课的底层本事换成能被验收的东西——五条路线，每条一个能独立完成的项目和一份验收清单。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `C 的岗位很少问你语法，问的是你有没有把某个底层东西从头做到尾：内存怎么排、系统调用怎么用、并发怎么护、崩溃怎么查。这些本事在第 1 到 11 课里都练过，缺的是一件能拿出来给人看的东西。` },
        { t: `p`, text: `路线之间代价不同。内核与嵌入式门槛高、周期长，但人少；协议栈与存储看数据，能被压测和崩溃恢复验证；安全方向只在授权环境里做。选一条，先做出能跑、有数字、别人能复跑的最小版本。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `有一个能对外分享的底层项目，讲得清架构、边界与实测数字。`,
          `拿到一个崩溃现场，能在半小时内定位到具体代码。`,
          `能读懂别人的 C 工程，知道 Makefile 里哪一行在做什么。`,
          `能把一次优化讲成前后对比，而不是一句变快了。`
        ]},
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">五条路线，收到一个能复跑的项目</text><rect x="30" y="66" width="96" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="78" y="93" font-size="14" text-anchor="middle" fill="#1a2233">内核</text><rect x="150" y="66" width="96" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="198" y="93" font-size="14" text-anchor="middle" fill="#1a2233">嵌入式</text><rect x="270" y="66" width="96" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="318" y="93" font-size="14" text-anchor="middle" fill="#1a2233">协议栈</text><rect x="390" y="66" width="96" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="438" y="93" font-size="14" text-anchor="middle" fill="#1a2233">存储</text><rect x="510" y="66" width="96" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="558" y="93" font-size="14" text-anchor="middle" fill="#1a2233">安全</text><path d="M78 112L200 176" stroke="#8a4308" stroke-width="2.5"/><path d="M198 112L280 176" stroke="#8a4308" stroke-width="2.5"/><path d="M318 112V176" stroke="#8a4308" stroke-width="2.5"/><path d="M438 112L360 176" stroke="#8a4308" stroke-width="2.5"/><path d="M558 112L440 176" stroke="#8a4308" stroke-width="2.5"/><rect x="140" y="180" width="360" height="56" rx="10" fill="#2456b8"/><text x="320" y="204" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">一个能独立交付的项目</text><text x="320" y="226" font-size="14" text-anchor="middle" fill="#dce7f8">有数字、有构建脚本、别人能复跑</text><text x="320" y="264" font-size="14" text-anchor="middle" fill="#5c6a80">路线按你要交付的东西分，不按会不会某个框架分</text></svg>`, caption: `五条路线最后都收在同一件事上：一个能被别人复跑的项目。` },
        { t: `h2`, text: `五条路线，每条都要有验收` },
        { t: `p`, text: `一、操作系统与内核。项目：给 Linux 写一个字符设备驱动，或用 qemu 起一个最小内核，做到分页、一个进程、一个系统调用。验收：qemu 里能启动，能读写自己的 /proc 节点，故意触发一次缺页能被处理。要补：汇编、链接脚本、中断与调度。落点：仓库带一键启动脚本和启动日志，README 讲清哪部分是你写的。` },
        { t: `p`, text: `二、嵌入式。项目：一块 MCU 固件，按键中断、定时器、串口协议、低功耗休眠四件齐。验收：逻辑分析仪上能看到完整协议帧，休眠电流有实测数字，断电重启能恢复配置。要补：寄存器手册、时序、RTOS。落点：原理图加固件源码，再附一段波形和一张功耗表。` },
        { t: `p`, text: `三、网络协议栈。项目：一个 TCP echo 服务，或一个带长度前缀与校验的自写协议解析器。验收：抓包能看到完整握手与分片，压测一万连接不掉，畸形包返回错误而不是崩。要补：拥塞控制、TLS、epoll 边界。落点：压测报告，写清 QPS、延迟分位、内存占用，配一张 pcap 截图。` },
        { t: `p`, text: `四、数据库与存储。项目：一个 B+ 树或 LSM 的 KV 引擎，支持 put、get、delete 与 WAL。验收：断电后能恢复，十万条写入的吞吐有数，崩溃注入测试能过。要补：页式存储、日志与恢复、并发控制。落点：仓库带崩溃恢复测试脚本，外加一张与现成库的性能对比表。` },
        { t: `p`, text: `五、安全与逆向。项目：对一个故意带栈溢出的示例程序做完整分析，并写出加固补丁。验收：能稳定复现崩溃，能画出栈布局，补丁让 ASan 与金丝雀都不再报。要补：汇编阅读、调试器脚本、常见缓解机制。落点：漏洞报告加补丁 diff，只在授权环境里做，写清授权范围。` },
        { t: `h2`, text: `后续发展` },
        { t: `ul`, items: [
          `往内核与虚拟化：挑一个子系统读源码，从提交一个文档修正开始。`,
          `往实时与车载：学 Zephyr 或 AUTOSAR，把中断延迟量成微秒数。`,
          `往性能工程：学 perf 与 eBPF，把优化前后的火焰图并排放。`,
          `往开源：给一个 C 项目修一个 issue，走完评审与合并。`
        ]},
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `简历写精通 C，被问虚拟内存与 errno 却说不出细节。`,
          `项目只有截图没有数据：说不出 QPS、恢复时间、功耗，等于没做。`,
          `把课程作业当作品：没有 README、没有构建脚本，别人跑不起来。`,
          `只背八股不读代码：问 malloc 怎么切块，答不出 chunk 结构。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `选一条路线，写下两周内要交付的最小版本与三条验收标准。`,
          `给现有项目补一份可复跑的报告：环境、命令、原始输出。`,
          `找一个陌生人按 README 跑一遍你的仓库，记下他卡住的三步。`,
          `列出还要补的两项能力，各配一个能证明补过的动作。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：C 的岗位不看你会多少语法，看你能不能把一个底层东西做到别人能复跑、数据能验收。` }
      ]
    }
  ]
};
