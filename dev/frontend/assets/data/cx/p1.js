/* 喵站 · C 精通 正文分部 p1：第 1–6 课
 *
 * 导出 window.MIAO_CX_P1 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。 */
window.MIAO_CX_P1 = {
  chapters: [
    {
      id: `cex01`,
      title: `第 1 课 · 内存布局：地址空间`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把进程的地址空间拆成五段，说清每段放什么、往哪边长、虚拟地址怎么落到物理页。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `进程看到的不是物理内存，而是一整套虚拟地址：从 0 到某个上限，每一段都有固定用途。最低处是 .text，放机器指令，只读可执行；上面是 .data 与 .bss，放全局变量；再往上是堆，malloc 从这里切；最高处是栈，函数调用时压局部变量和返回地址。中间一大片留给 mmap：动态库、大块分配、文件映射。` },
        { t: `p`, text: `两个方向要记住：栈从高往低长，堆从低往高长，中间的空隙由内核按需补页。所谓分配，多数时候只是把一个页表项从"未映射"改成"映射到某个物理页"，并没有搬动数据；第一次碰到那一页才触发缺页中断。` },
        { t: `p`, text: `打个比方：地址空间像一栋楼的平面图，你手里只有房间号，也就是虚拟地址；背后是哪栋楼哪间屋，由前台现查，这个前台就是 MMU 加页表。每次运行房间号还可能不同，那是 ASLR；代码只关心相对关系，所以行为不变。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `打印一个函数、一个全局变量、一个 malloc 返回值、一个局部变量的地址，能把五段对上号。`,
          `用 /proc/self/maps 看自己进程真实的分段，确认栈确实待在高地址那一头。`,
          `拿到一个崩溃地址，判断它落在栈、堆还是代码段，缩小排查范围。`,
          `估算一个一百万元素的 int 数组会不会撑爆默认 8MB 栈。`,
          `解释同一个程序两次运行地址不同、行为却一样的原因。`
        ]},
        { t: `h2`, text: `演示：把五类地址打出来` },
        { t: `p`, text: `这一段同时取五个地址：函数属于代码段，g 属于 .data，bss 属于 .bss，malloc 的返回值属于堆，局部变量在栈上，最后再单独映射一页。打印统一用 %p，用 %d 会截断指针。` },
        { t: `code`, lang: `c`, code: `#define _GNU_SOURCE\n#include <stdio.h>\n#include <stdlib.h>\n#include <sys/mman.h>\nint g = 1, bss;\nint main(void) {\n  int local = 2;\n  int *heap = malloc(16);\n  void *map = mmap(0, 4096, PROT_READ | PROT_WRITE, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);\n  printf("text=%p data=%p bss=%p\\n", (void *)main, (void *)&g, (void *)&bss);\n  printf("heap=%p stack=%p mmap=%p\\n", (void *)heap, (void *)&local, map);\n}` },
        { t: `p`, text: `本机跑出来的顺序：text 最小，data 与 bss 紧挨着，heap 更高，stack 最高，mmap 在中间。数值每次不同是 ASLR；看相对位置，别看绝对值。` },
        { t: `h2`, text: `演示：从 /proc 读自己的分段` },
        { t: `p`, text: `第二段读自己的 /proc/self/maps，只挑出标了 [heap] 和 [stack] 的两行。它验证的是：分段不是编出来的，内核把范围和权限写在一张表里。` },
        { t: `code`, lang: `c`, code: `#include <stdio.h>\n#include <string.h>\nint main(void) {\n  char line[256];\n  FILE *f = fopen("/proc/self/maps", "r");\n  if (!f) return 1;\n  while (fgets(line, sizeof line, f))\n    if (strstr(line, "[heap]") || strstr(line, "[stack]")) fputs(line, stdout);\n  fclose(f);\n  return 0;\n}` },
        { t: `p`, text: `每行开头是地址范围，接着是权限：r-xp 是代码段，rw-p 是数据、堆和栈。带 [stack] 的那一行总在最高处。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><rect x="16" y="16" width="608" height="288" rx="16" fill="#eef3fb"/><text x="320" y="46" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">地址空间五段，两个方向</text><rect x="40" y="64" width="210" height="34" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="145" y="86" font-size="15" text-anchor="middle" fill="#1a2233">栈 · 局部变量与返回地址</text><rect x="40" y="104" width="210" height="34" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="145" y="126" font-size="15" text-anchor="middle" fill="#1a2233">mmap · 动态库与文件映射</text><rect x="40" y="144" width="210" height="34" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="145" y="166" font-size="15" text-anchor="middle" fill="#1a2233">堆 · malloc 从这里切</text><rect x="40" y="184" width="210" height="34" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="145" y="206" font-size="15" text-anchor="middle" fill="#1a2233">.data/.bss · 全局变量</text><rect x="40" y="224" width="210" height="34" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="145" y="246" font-size="15" text-anchor="middle" fill="#1a2233">.text · 机器指令</text><path d="M258 150H314" stroke="#2456b8" stroke-width="3"/><polygon points="318,150 308,144 308,156" fill="#2456b8"/><text x="286" y="138" font-size="14" text-anchor="middle" fill="#2456b8">查页表</text><rect x="322" y="96" width="140" height="110" rx="10" fill="#2456b8"/><text x="392" y="124" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">页表</text><text x="392" y="150" font-size="14" text-anchor="middle" fill="#dce7f8">虚拟页号</text><text x="392" y="172" font-size="14" text-anchor="middle" fill="#dce7f8">转物理页号</text><text x="392" y="194" font-size="14" text-anchor="middle" fill="#dce7f8">每进程一张</text><path d="M466 150H502" stroke="#2456b8" stroke-width="3"/><polygon points="506,150 496,144 496,156" fill="#2456b8"/><rect x="510" y="112" width="96" height="76" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="558" y="138" font-size="14" text-anchor="middle" fill="#1a2233">物理内存</text><text x="558" y="160" font-size="14" text-anchor="middle" fill="#5c6a80">4KB 一页</text><text x="320" y="288" font-size="14" text-anchor="middle" fill="#5c6a80">地址只是门牌号；住哪块物理页由页表现查，ASLR 只是换了门牌</text></svg>`, caption: `五段按高低排开，栈往下长、堆往上长，中间由页表现查落到物理页。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `返回局部数组的地址。函数一返回栈帧就作废，调用方拿到的是已被覆盖的地址，读到随机值或段错误。`,
          `认为 malloc 的地址连续。两次之间隔着头信息和空闲块，按地址差算长度必错。`,
          `把 bss 当成没分配。它在文件里不占空间，加载时内核补零，但它确实有地址、确实可读写。`,
          `越界写栈。栈上数组后面紧跟返回地址，写过头会让函数返回到不存在的地址，报错长相是 Segmentation fault，而不是你写的那一行。`,
          `打印指针用 %d。64 位指针 8 字节，%d 只取低 4 字节，地址被截断，看着像变小了。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个程序，打印代码段、.data、.bss、堆、栈、mmap 六类地址，按高低排序，标出哪些段可写。`,
          `用 size 和 readelf -S 看同一个可执行文件的分段大小，说明 .bss 为什么在文件里几乎不占空间。`,
          `在栈上开一个 16MB 的数组，跑一次记下报错原文，再用 ulimit -s 调整后重跑，解释差别。`,
          `写一个函数返回局部数组地址，调用后打印内容；再用 -fsanitize=address 编译一次，对比两种报错。`,
          `连续运行同一个程序三次，记录栈地址，说明变化来自什么。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：地址空间是一张假的平面图，五段各有用途，栈向下、堆向上，真正落在哪块物理页由页表现查。` }
      ]
    },
    {
      id: `cex02`,
      title: `第 2 课 · 分配器：malloc 做了什么`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看清 malloc 与 free 背后的那本账——块头、空闲链表、brk 与 mmap 两条路，以及碎片是怎么攒出来的。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `malloc 不直接向内核讨一小块内存，它先握着一大片，再自己切。glibc 把堆看成一串 chunk：每块前面有十六字节的头，记着上一块多大、这一块多大、有没有被释放。你拿到的指针指向头后面的负载区，所以 free 时把指针减去十六就能找回这个头。` },
        { t: `p`, text: `两条来路：小请求走 brk，把堆顶往上顶一段；超过 128KB 默认改用 mmap，单独映射一块，free 时直接还给内核。free 并不一定还内存，它把块挂回空闲链表，现在多用按尺寸分桶的 tcache 与 bins；下次同样大小的 malloc 先来这里翻，翻到就复用。` },
        { t: `p`, text: `比方说分配器是仓库保管员：手里一大片空地，你要十六个格子，他量一下、划条线，把开头给你，剩下的继续记账。你退租时他不还地给房东，只在登记簿上标成空。碎片就是这么来的——账上空着很多小块，却拼不出一块大的。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `同一个大小反复 malloc 与 free，地址会来回复用，程序跑久了内存不涨。`,
          `看出一次大分配走 mmap，free 之后进程内存立刻降下去。`,
          `解释申请一百个 1KB 和申请一个 100KB，进程占用的内存为什么不一样。`,
          `自己写一个只增不减的分配器，用在生命周期短、要求快的场景。`
        ]},
        { t: `h2`, text: `演示：看地址怎么复用` },
        { t: `p`, text: `连开三块十六字节，打印地址，然后释放中间那块，再要一块同样大小的。glibc 的 tcache 是后进先出，所以第四块大概率拿回第二块的地址。` },
        { t: `code`, lang: `c`, code: `#include <stdio.h>\n#include <stdlib.h>\nint main(void) {\n  void *a = malloc(16);\n  void *b = malloc(16);\n  void *c = malloc(16);\n  printf("a=%p\\nb=%p\\nc=%p\\n", a, b, c);\n  free(b);\n  void *d = malloc(16);\n  printf("d=%p 与 b 相同？%s\\n", d, d == b ? "是" : "否");\n}` },
        { t: `p`, text: `本机输出里 a、b、c 依次相差 32 字节：十六字节负载加十六字节头，对齐到 32。d 与 b 相同，不是巧合，是空闲链表把刚还回来的那块递给了你。` },
        { t: `h2`, text: `演示：十二行写一个 bump 分配器` },
        { t: `p`, text: `把切地这件事抽到最小：一块静态池、一个游标，每次按十六字节对齐往上推，推不下就返回空。它不做回收，正好用来对照 malloc 多出来的那本账——头、链表、分桶，全是为了能复用。` },
        { t: `code`, lang: `c`, code: `#include <stdio.h>\nstatic unsigned char pool[64]; static size_t used;\nstatic void *bump(size_t n) {\n  size_t at = (used + 15) & ~(size_t)15;\n  if (at + n > sizeof pool) return 0;\n  used = at + n;\n  return pool + at;\n}\nint main(void) {\n  int x = (int)((char *)bump(8) - (char *)pool), y = (int)((char *)bump(8) - (char *)pool);\n  printf("%d %d\\n", x, y);\n}` },
        { t: `p`, text: `输出是 0 和 16：两次要八字节，第一次在池子开头，第二次对齐到十六字节边界。没有 free 就没有碎片，代价是只能一路向前。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">malloc 给你负载，free 只挂回链表</text><text x="205" y="80" font-size="14" text-anchor="middle" fill="#8a4308">malloc 返回这里</text><rect x="40" y="88" width="80" height="40" rx="8" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="80" y="113" font-size="14" text-anchor="middle" fill="#1a2233">块头</text><rect x="120" y="88" width="170" height="40" rx="8" fill="#2456b8"/><text x="205" y="113" font-size="14" text-anchor="middle" fill="#ffffff">负载 16 字节</text><rect x="290" y="88" width="90" height="40" rx="8" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="335" y="113" font-size="14" text-anchor="middle" fill="#1a2233">下一块头</text><text x="460" y="113" font-size="14" text-anchor="middle" fill="#5c6a80">头里记着大小</text><text x="320" y="160" font-size="14" text-anchor="middle" fill="#5c6a80">free 之后，这一整块被挂回空闲链表</text><rect x="60" y="180" width="120" height="44" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="120" y="207" font-size="14" text-anchor="middle" fill="#1a2233">空闲块 A</text><rect x="260" y="180" width="120" height="44" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="207" font-size="14" text-anchor="middle" fill="#1a2233">空闲块 B</text><rect x="460" y="180" width="120" height="44" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="520" y="207" font-size="14" text-anchor="middle" fill="#1a2233">空闲块 C</text><path d="M182 202H256" stroke="#2456b8" stroke-width="3"/><polygon points="260,202 250,196 250,208" fill="#2456b8"/><path d="M382 202H456" stroke="#2456b8" stroke-width="3"/><polygon points="460,202 450,196 450,208" fill="#2456b8"/><text x="320" y="250" font-size="14" text-anchor="middle" fill="#5c6a80">下次同尺寸的 malloc 先来这里翻，翻到就复用，不还给内核</text></svg>`, caption: `指针指向负载，头在它前面十六字节；释放只是把整块接回空闲链表。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `free 之后继续用。那块可能已经被别人拿走，读到的是别人的数据，写进去会改坏别人的结构，报错往往出现在很远的地方。`,
          `对同一指针 free 两次。第二次撞上链表校验，报 double free or corruption，进程 abort。`,
          `free 不是 malloc 来的地址，比如栈上数组或数组中间的元素。头信息对不上，同样 abort。`,
          `把 malloc(0) 的返回值和 NULL 比较后判错。标准允许它返回一个可 free 的唯一指针，判空是错的。`,
          `不查 NULL 就直接写。大块分配失败时返回空，解引用就是段错误，错误信息里只有一行地址。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个统计器：包一层 malloc 与 free，记录次数、总字节、当前峰值，跑完打印。`,
          `把演示的循环加到一千次，统计同一地址被复用的比例，解释为什么不是百分之百。`,
          `申请 200KB 再 free，观察 /proc/self/status 里 VmRSS 的变化，说明它走的是哪条路。`,
          `给 bump 分配器加一个 reset，让整块池子一次回收，并说明它适合什么场景。`,
          `写一段 use-after-free，分别用普通编译和 -fsanitize=address 跑，记下两种报错。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：malloc 是从一大片地里切，free 是把块挂回登记簿；地址复用靠链表，碎片来自切得太碎。` }
      ]
    },
    {
      id: `cex03`,
      title: `第 3 课 · 系统调用：文件描述符`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把文件描述符、打开文件描述和 inode 这三层分清，读写返回值与 errno 一次说透。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `打开文件拿到的是一个整数，叫文件描述符。它只是本进程 fd 表的下标；表项指向内核里一份打开文件描述，记着偏移量、打开标志、引用计数；再往下才是 inode，也就是磁盘上那个文件本身。三层各负责一件事，混在一起就解释不了 dup 和重定向。` },
        { t: `p`, text: `比方说取件码：你报号码，柜台按号码取出包裹，包裹上写着这是哪件货。号码是 fd，包裹是打开文件描述，货是 inode。同一个包裹可以有两张取件码，那是 dup；两张码取同一件货，共用同一个"取到哪了"的记录，所以读了一个，另一个的偏移也跟着走。` },
        { t: `p`, text: `read 返回真正读到的字节数，可能少于请求；返回 0 是文件结束，这是正常现象；返回 -1 才是出错，原因在 errno。write 一样可能只写一半，尤其在管道和网络上。errno 是线程局部的，每次调用后要立刻保存再看，别等到 printf 之后。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个只依赖系统调用的 cat，不用 stdio，能处理任意大小文件。`,
          `用 dup2 把子进程的输出接到文件，做出自己的重定向。`,
          `区分读到文件尾和读出错，让程序在两种情况下走不同分支。`,
          `数一个进程开了多少 fd，找出泄漏的那一个。`
        ]},
        { t: `h2`, text: `演示：一个最小的 cat` },
        { t: `p`, text: `这段是最小的 cat：open 拿 fd，循环 read 到返回 0 为止，每次把读到的字节数原样交给 write。注意 write 的第三个参数是 n，不是缓冲区大小——写多了会把栈上的垃圾也发出去。` },
        { t: `code`, lang: `c`, code: `#include <stdio.h>\n#include <unistd.h>\n#include <fcntl.h>\nint main(int argc, char **argv) {\n  char buf[4096];\n  int fd = open(argv[1], O_RDONLY);\n  if (fd < 0) { perror("open"); return 1; }\n  ssize_t n;\n  while ((n = read(fd, buf, sizeof buf)) > 0)\n    if (write(STDOUT_FILENO, buf, n) != n) perror("write");\n  close(fd);\n}` },
        { t: `p`, text: `编译后拿它读一个几 MB 的文件，输出和系统 cat 一致。中途用 Ctrl-C 打断，它不会留下半行乱码，因为每次写的都是一整块读到的内容。` },
        { t: `h2`, text: `演示：fd 只是最小的空位` },
        { t: `p`, text: `先关掉标准输出，再打开一个文件。新 fd 会拿到刚才空出来的 1，于是 printf 的内容跑进了文件——printf 写的从来不是屏幕，而是 fd 1 指向的东西。` },
        { t: `code`, lang: `c`, code: `#include <stdio.h>\n#include <unistd.h>\n#include <fcntl.h>\nint main(void) {\n  close(STDOUT_FILENO);\n  int fd = open("fd-demo.txt", O_WRONLY | O_CREAT | O_TRUNC, 0644);\n  printf("fd=%d\\n", fd);\n  return 0;\n}` },
        { t: `p`, text: `跑完打开 fd-demo.txt，里面是 fd=1。这一手就是重定向的底层：shell 做的事无非是先 fork，再在子进程里 dup2 到 1，然后 exec。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">fd 是取件码，柜台后面才是包裹</text><rect x="36" y="96" width="150" height="96" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="111" y="122" font-size="15" text-anchor="middle" fill="#1a2233">fd 表（下标）</text><text x="111" y="148" font-size="14" text-anchor="middle" fill="#5c6a80">3 指向一个表项</text><text x="111" y="174" font-size="14" text-anchor="middle" fill="#5c6a80">本身只是个整数</text><rect x="246" y="96" width="160" height="96" rx="10" fill="#2456b8"/><text x="326" y="122" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">打开文件描述</text><text x="326" y="148" font-size="14" text-anchor="middle" fill="#dce7f8">偏移量 offset</text><text x="326" y="174" font-size="14" text-anchor="middle" fill="#dce7f8">打开标志 引用数</text><rect x="466" y="96" width="130" height="96" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="531" y="122" font-size="15" text-anchor="middle" fill="#1a2233">inode</text><text x="531" y="150" font-size="14" text-anchor="middle" fill="#5c6a80">磁盘上的文件</text><text x="531" y="176" font-size="14" text-anchor="middle" fill="#5c6a80">真正的内容</text><path d="M190 144H242" stroke="#2456b8" stroke-width="3"/><polygon points="246,144 236,138 236,150" fill="#2456b8"/><text x="216" y="132" font-size="14" text-anchor="middle" fill="#2456b8">查表项</text><path d="M410 144H462" stroke="#2456b8" stroke-width="3"/><polygon points="466,144 456,138 456,150" fill="#2456b8"/><text x="438" y="132" font-size="14" text-anchor="middle" fill="#2456b8">读文件</text><text x="320" y="246" font-size="14" text-anchor="middle" fill="#5c6a80">dup 复制的是表项：两个 fd 共用一个偏移量，读一个另一个也往前走</text></svg>`, caption: `fd 只是下标，偏移量在中间那层；所以 dup 出来的两个 fd 会互相带动。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `不检查返回值。open 失败返回 -1，后面拿 -1 去 read，报 Bad file descriptor，真正的原因在第一行。`,
          `把 read 返回 0 当错误。0 是文件结束，循环该退出而不是报错。`,
          `以为 write 一次写完。管道缓冲区满了只写一部分，剩下的必须接着写。`,
          `在 printf 之后再读 errno。printf 自己也可能改 errno，看到的值早就不是那次失败的了。`,
          `忘了 close。fd 是有限资源，默认上限一千左右，泄漏到顶就是 Too many open files。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给 cat 加一个 -n 选项，按行编号，要求不把整个文件读进内存。`,
          `写一个程序，把标准输出重定向到文件，再恢复回终端，用 dup 保存原 fd。`,
          `故意对一个只写 fd 调用 read，打印 errno 和 strerror，抄下报错原文。`,
          `用 strace 跟一次你的程序，数出 open、read、write、close 各被调了几次。`,
          `写一个循环打开文件不关闭的程序，找到它崩溃时的 fd 数值，和 ulimit -n 对照。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：fd 是取件码，打开文件描述是包裹，inode 是货；读写看返回值，出错看 errno，两者都别猜。` }
      ]
    },
    {
      id: `cex04`,
      title: `第 4 课 · 进程：进程创建`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清 fork 复制、exec 替换、wait 回收这三步，能解释僵尸进程是怎么留下的。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `fork 复制当前进程：地址空间复制一份，但用写时复制，真正改写某页时才分家；fd 表复制一份，父子指向同样的打开文件描述，所以偏移量是共用的；返回值在两个进程里不同——父进程拿到子进程的 pid，子进程拿到 0。正因如此，fork 之后那一行代码会被执行两遍。` },
        { t: `p`, text: `比方说分身术：fork 之后身边多了个一模一样的人，背包看起来一样，改东西时才各自分家；你们从同一句话接着往下走，但从此各走各的。exec 不是再造一个进程，而是把当前这个进程的地址空间整个换掉——代码、数据、堆栈都换成新程序，pid 不变，所以叫换装不换人。` },
        { t: `p`, text: `子进程结束时不会自动消失，它留下一个退出状态等父进程来收；父进程调用 wait 或 waitpid 取走状态，内核才把进程表项清掉。不收，子进程就变成僵尸：已经死了，还占着一个表项；父进程先死，子进程被 init 收养，那是另一种情况。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个只有单条命令的迷你 shell，能跑 ls 和 cat。`,
          `观察父子进程里同一个全局变量的值，验证写时复制。`,
          `用 ps 看到一个 Z 状态的进程，说清它是谁留下的。`,
          `给 fork 出来的子进程换一个程序，并正确传参。`
        ]},
        { t: `h2`, text: `演示：fork 之后各走一边` },
        { t: `p`, text: `父进程 fork 之后立刻判断返回值：等于 0 的是子进程，打印自己的 pid 与父 pid，然后返回 7；父进程走另一条路，用 waitpid 等它，再用 WEXITSTATUS 取出退出码。两个分支必须分开，否则父子会把同一段代码各跑一遍。` },
        { t: `code`, lang: `c`, code: `#include <stdio.h>\n#include <unistd.h>\n#include <sys/wait.h>\nint main(void) {\n  pid_t pid = fork();\n  if (pid == 0) { printf("child pid=%d ppid=%d\\n", getpid(), getppid()); return 7; }\n  int st;\n  waitpid(pid, &st, 0);\n  printf("parent 收到退出码 %d\\n", WEXITSTATUS(st));\n  return 0;\n}` },
        { t: `p`, text: `输出两行：子进程先打印，父进程随后打印收到的退出码 7。子进程的 ppid 就是父进程的 pid，用 ps 对一下能对上。` },
        { t: `h2`, text: `演示：fork 加 exec 换一个程序` },
        { t: `p`, text: `这一段把一个子进程换成 ls：fork 之后在子进程里调 execvp，成功了就永远不会返回；返回只说明失败，所以要 perror 再 _exit(127)。父进程只管 wait，等它结束。` },
        { t: `code`, lang: `c`, code: `#include <stdio.h>\n#include <unistd.h>\n#include <sys/wait.h>\nint main(void) {\n  if (fork() == 0) {\n    char *argv[] = { "ls", "-l", 0 };\n    execvp(argv[0], argv);\n    perror("execvp"); _exit(127);\n  }\n  wait(0);\n  puts("子进程结束");\n}` },
        { t: `p`, text: `跑起来是先看到 ls 的列表，再看到子进程结束。execvp 的第一个参数是程序名，会在 PATH 里找；argv 数组最后必须是空指针，少了它 exec 会读到越界。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><rect x="16" y="16" width="608" height="288" rx="16" fill="#eef3fb"/><text x="320" y="46" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">fork 分身，exec 换装</text><rect x="250" y="66" width="140" height="46" rx="10" fill="#2456b8"/><text x="320" y="94" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">父进程 pid 100</text><path d="M290 114L176 152" stroke="#2456b8" stroke-width="3"/><polygon points="172,154 184,150 181,141" fill="#2456b8"/><path d="M350 114L464 152" stroke="#2456b8" stroke-width="3"/><polygon points="468,154 459,141 456,150" fill="#2456b8"/><text x="320" y="140" font-size="14" text-anchor="middle" fill="#8a4308">fork 复制出两份</text><rect x="60" y="156" width="170" height="46" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="145" y="184" font-size="14" text-anchor="middle" fill="#1a2233">子进程：返回 0</text><rect x="410" y="156" width="170" height="46" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="495" y="184" font-size="14" text-anchor="middle" fill="#1a2233">父进程：返回 100</text><rect x="110" y="228" width="420" height="54" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="320" y="250" font-size="14" text-anchor="middle" fill="#1a2233">exec：pid 不变，代码与数据整个换掉</text><text x="320" y="272" font-size="14" text-anchor="middle" fill="#8a4308">wait：父进程收走退出状态，表项才清掉</text></svg>`, caption: `fork 之后同一行代码跑两遍，exec 之后 pid 还在、内容全换。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `fork 之后不判返回值，父子都往下跑，一个任务被执行两遍，日志里成对出现。`,
          `子进程结束父进程不 wait，僵尸越攒越多，最后进程表满，fork 直接失败。`,
          `fork 之前 printf 过内容，缓冲区被复制一份，父子各刷一次，输出重复。`,
          `exec 失败后继续往下跑，子进程带着父进程的代码又执行一遍后续逻辑；失败必须 _exit。`,
          `在循环里 fork 却不限制数量，机器上瞬间几百个进程，负载飙高。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把演示改成父进程创建三个子进程，分别返回 0、1、2，父进程按结束顺序打印退出码。`,
          `故意不 wait 制造一个僵尸，用 ps 观察，再用 wait 清掉。`,
          `写一个程序，fork 前后各 printf 一次，把输出重定向到文件，解释为什么多了一行。`,
          `用 execvp 跑一个带参数的命令，参数从命令行透传，验证 argv 末尾有空指针。`,
          `统计 fork 一千次再 wait 一千次的总耗时，和直接调用一千次空函数对比。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：fork 复制出分身，exec 给分身换装，wait 收走退出状态；三步各就各位，才没有僵尸。` }
      ]
    },
    {
      id: `cex05`,
      title: `第 5 课 · 信号：异步事件`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：说清信号在什么时刻被处理、handler 为什么只能做很少的事，以及 sigaction 比 signal 多给了什么。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `信号是内核投递给进程的一个编号事件。它落在任意两条指令之间：内核保存现场，跳到 handler，handler 返回后再恢复现场。所以 handler 和主流程共享同一份全局变量、同一个栈——它不是一个新线程，只是插队的一小段。` },
        { t: `p`, text: `比方说门铃：你正在写字，门铃响，你放下笔去开门，回来接着写。问题是回来时那半行可能已经乱了——如果主流程正改一个结构体，handler 又去改同一个，就改坏了。所以 handler 里能做的事必须做到放下笔也不影响结果。` },
        { t: `p`, text: `sigaction 比 signal 可控：能设 SA_RESTART 让被中断的 read 自动重来，能屏蔽嵌套，语义在各平台一致。异步信号安全的函数很有限：write、_exit、给 sig_atomic_t 赋值可以；printf、malloc、free 不行，它们内部有锁和缓冲，在 handler 里调用可能死锁。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `给一个长循环加 Ctrl-C 退出，退出前把进度存到文件。`,
          `写一个带超时的读，时间到了就放弃，不靠阻塞。`,
          `用 SIGCHLD 及时回收子进程，不再留僵尸。`,
          `忽略 SIGPIPE，让写断开的管道返回错误而不是杀掉进程。`
        ]},
        { t: `h2`, text: `演示：handler 只置一个标志` },
        { t: `p`, text: `handler 只做一件事：给一个 volatile sig_atomic_t 变量置 1。主循环用 pause 睡眠，被信号唤醒后检查这个标志，成立就干净退出。变量必须是这个类型，普通 int 可能被编译器缓存进寄存器，循环永远看不到变化。` },
        { t: `code`, lang: `c`, code: `#define _POSIX_C_SOURCE 200809L\n#include <stdio.h>\n#include <signal.h>\n#include <unistd.h>\nstatic volatile sig_atomic_t got;\nstatic void on_int(int sig) { (void)sig; got = 1; }\nint main(void) {\n  struct sigaction sa = { .sa_handler = on_int };\n  sigaction(SIGINT, &sa, 0);\n  while (!got) pause();\n  puts("收到 Ctrl-C，干净退出");\n}` },
        { t: `p`, text: `跑起来按 Ctrl-C，打印一句就退出。如果把变量改成普通 int 并用 -O2 编译，有些平台上循环会卡住不退出——这就是 volatile 存在的理由。` },
        { t: `h2`, text: `演示：慢系统调用被打断` },
        { t: `p`, text: `这一段不设 SA_RESTART，用 alarm 一秒后发 SIGALRM，主流程阻塞在 read 上。信号处理完，read 返回 -1，errno 是 EINTR。这是慢系统调用被打断的标准长相。` },
        { t: `code`, lang: `c`, code: `#define _POSIX_C_SOURCE 200809L\n#include <stdio.h>\n#include <signal.h>\n#include <unistd.h>\nstatic void on_alarm(int s) { (void)s; }\nint main(void) {\n  struct sigaction sa = { .sa_handler = on_alarm };\n  sigaction(SIGALRM, &sa, 0);\n  alarm(1);\n  char buf[64];\n  printf("read 返回 %zd\\n", read(STDIN_FILENO, buf, sizeof buf));\n}` },
        { t: `p`, text: `本机输出 read 返回 -1。若把 sa_flags 设成 SA_RESTART，read 会自动重来，你会看到程序一直等输入——两种语义都合理，取决于你要不要被打断。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">信号插队：处理完回到原处</text><rect x="50" y="66" width="210" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="155" y="94" font-size="14" text-anchor="middle" fill="#1a2233">主流程跑到一半</text><rect x="50" y="124" width="210" height="44" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="155" y="152" font-size="14" text-anchor="middle" fill="#1a2233">保存现场，跳进 handler</text><rect x="50" y="182" width="210" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="155" y="210" font-size="14" text-anchor="middle" fill="#1a2233">恢复现场，从断点继续</text><path d="M155 112V120" stroke="#2456b8" stroke-width="3"/><polygon points="155,124 149,114 161,114" fill="#2456b8"/><path d="M155 170V178" stroke="#2456b8" stroke-width="3"/><polygon points="155,182 149,172 161,172" fill="#2456b8"/><path d="M262 146H326" stroke="#8a4308" stroke-width="3"/><polygon points="330,146 320,140 320,152" fill="#8a4308"/><rect x="330" y="100" width="270" height="110" rx="10" fill="#2456b8"/><text x="465" y="126" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">handler 只做三件事</text><text x="465" y="152" font-size="14" text-anchor="middle" fill="#dce7f8">置 sig_atomic_t 标志</text><text x="465" y="176" font-size="14" text-anchor="middle" fill="#dce7f8">不 printf 不 malloc</text><text x="465" y="200" font-size="14" text-anchor="middle" fill="#dce7f8">尽快返回</text><text x="320" y="250" font-size="14" text-anchor="middle" fill="#5c6a80">handler 与主流程共享全局变量与栈，所以只能做很小的动作</text></svg>`, caption: `信号在两条指令之间插入，处理完回到断点；中间那段不能碰有锁的东西。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `在 handler 里 printf。stdio 的锁可能正被主流程持有，handler 再抢就是死锁，进程卡死。`,
          `标志用普通 int。优化之后循环读寄存器，信号置的值看不见，程序不退出。`,
          `忘了 SA_RESTART，read 返回 -1 被当成出错，日志里一堆 Interrupted system call。`,
          `不处理 SIGPIPE。往已关闭的管道写，默认动作是杀进程，连堆栈都没有。`,
          `在 handler 里改链表或调用 free。主流程可能正改到一半，结构直接被破坏。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个带超时的 read：alarm 三秒，超时就打印超时并退出。`,
          `用 SIGCHLD 写一个自动回收的父进程，连续 fork 十个子进程都不留僵尸。`,
          `统计 Ctrl-C 按了几次，第二次才真正退出。`,
          `用 sigprocmask 在一段临界区屏蔽 SIGINT，进出各一次，验证期间按 Ctrl-C 不响应。`,
          `把演示改成 SA_RESTART，对比两次运行的输出差异。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：信号是插队，不是新线程；handler 里只置标志，重活留给主流程。` }
      ]
    },
    {
      id: `cex06`,
      title: `第 6 课 · 线程：pthread 锁`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：说清线程共享什么、独享什么，用 mutex 护住临界区，用条件变量等一个条件而不是空转。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `线程是同一进程里的多条执行流：全局变量、堆、打开的文件共享，栈、寄存器、errno 各自一份。一个线程改了全局变量，另一个立刻看得见，不需要任何通信——也正因为如此，两个线程同时改，就会互相覆盖。` },
        { t: `p`, text: `比方说同一间屋子的几个人：冰箱共享，每人有自己的书桌。两个人同时伸手进冰箱拿同一盒牛奶，就会打架；mutex 就是冰箱门上的锁，一次只放一个人进去。锁的粒度太粗，大家排队，等于退回单线程；太细，容易漏掉某条路径。` },
        { t: `p`, text: `条件变量解决等某个条件成立：pthread_cond_wait 会原子地释放锁并睡眠，被唤醒后重新拿锁。所以判断条件必须写成 while，不能用 if——唤醒可能来自虚假唤醒，也可能条件又被别人改回去了。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `四个线程分段累加一个大数组，最后合并，结果和单线程一致。`,
          `写一个有界队列，一个线程放、一个线程取，满了就等。`,
          `用两个锁制造一次死锁，再用固定加锁顺序解开。`,
          `比较加锁与不加锁跑一千万次自增的耗时，量出锁的代价。`
        ]},
        { t: `h2`, text: `演示：在锁里做自增` },
        { t: `p`, text: `两个线程各做十万次自增，每次都在锁里完成。跑完打印 n，本机稳定是 200000。锁保护的不是变量本身，而是读出来、加一、写回去这三步不能被拆开。` },
        { t: `code`, lang: `c`, code: `#include <stdio.h>\n#include <pthread.h>\nstatic long n; static pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;\nstatic void *add(void *p) {\n  for (int i = 0; i < 100000; i++) { pthread_mutex_lock(&m); n++; pthread_mutex_unlock(&m); }\n  return p;\n}\nint main(void) {\n  pthread_t a, b;\n  pthread_create(&a, 0, add, 0); pthread_create(&b, 0, add, 0);\n  pthread_join(a, 0); pthread_join(b, 0); printf("%ld\\n", n);\n}` },
        { t: `p`, text: `编译要加 -pthread。把 lock 与 unlock 那一对删掉再跑，数值通常小于 200000，而且每次不一样——这就是丢失更新，两个线程读到同一个旧值，各加一次，只算了一次。` },
        { t: `h2`, text: `演示：去掉锁看竞争` },
        { t: `p`, text: `同一段代码去掉锁，重复跑五次，能得到五个不同的数。它证明竞争不是理论问题：只要两条执行流在中间任何一条指令处交错，就会丢一次加法。` },
        { t: `code`, lang: `c`, code: `#include <stdio.h>\n#include <pthread.h>\nstatic long n;\nstatic void *add(void *p) {\n  for (int i = 0; i < 100000; i++) n++;\n  return p;\n}\nint main(void) {\n  pthread_t a, b;\n  pthread_create(&a, 0, add, 0); pthread_create(&b, 0, add, 0);\n  pthread_join(a, 0); pthread_join(b, 0); printf("%ld\\n", n);\n}` },
        { t: `p`, text: `本机跑五次，数字在十万到十二万之间乱跳，最少的一次只剩一半——两个线程读到同一份旧值，各自加完再写回，其中一份就这么被盖掉了。这类错误在测试环境往往复现不了，一上生产就出，所以只能靠工具和纪律。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">共享的是房间，独享的是书桌</text><rect x="170" y="62" width="300" height="58" rx="10" fill="#2456b8"/><text x="320" y="86" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">共享：全局变量、堆、fd</text><text x="320" y="108" font-size="14" text-anchor="middle" fill="#dce7f8">一个线程改了，另一个立刻看见</text><rect x="50" y="170" width="170" height="60" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="135" y="196" font-size="15" text-anchor="middle" fill="#1a2233">线程 1</text><text x="135" y="218" font-size="14" text-anchor="middle" fill="#5c6a80">自己的栈与寄存器</text><rect x="420" y="170" width="170" height="60" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="505" y="196" font-size="15" text-anchor="middle" fill="#1a2233">线程 2</text><text x="505" y="218" font-size="14" text-anchor="middle" fill="#5c6a80">自己的栈与寄存器</text><rect x="255" y="176" width="130" height="52" rx="10" fill="#8a4308"/><text x="320" y="200" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">mutex 锁</text><text x="320" y="220" font-size="14" text-anchor="middle" fill="#f6e2cf">一次只放一个</text><path d="M135 166L200 124" stroke="#2456b8" stroke-width="2.5"/><polygon points="204,121 194,124 199,132" fill="#2456b8"/><path d="M505 166L440 124" stroke="#2456b8" stroke-width="2.5"/><polygon points="436,121 441,132 446,124" fill="#2456b8"/><path d="M224 202H251" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="6 4"/><polygon points="255,202 245,197 245,207" fill="#8a4308"/><text x="238" y="192" font-size="14" text-anchor="middle" fill="#8a4308">lock</text><path d="M389 202H416" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="6 4"/><polygon points="420,202 410,197 410,207" fill="#8a4308"/><text x="404" y="192" font-size="14" text-anchor="middle" fill="#8a4308">等</text></svg>`, caption: `栈各一份、堆共享一份；锁住在中间，同一时刻只让一个线程进临界区。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `不加锁就自增。看着像原子操作，其实是读改写三步，竞争时必丢。`,
          `加锁后忘了解锁，尤其是中途 return 或 break，后面的线程全卡死。`,
          `pthread_cond_wait 写成 if。虚假唤醒之后条件不成立，照样往下跑，读到空队列。`,
          `两个锁的获取顺序在不同线程里相反，互相等对方，死锁。`,
          `main 直接 return 不等线程。进程一退，线程全被带走，工作没做完。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把演示改成四个线程，各加二十五万次，验证结果仍是整数。`,
          `写一个容量为 8 的环形队列，两个生产者两个消费者，用条件变量等空位和满位。`,
          `构造一次死锁：线程 A 先锁 1 再锁 2，线程 B 反过来，用 gdb 附上去看两个线程卡在哪。`,
          `用 -fsanitize=thread 编译第二个演示，读一遍它报的竞争位置。`,
          `把锁换成每线程一个计数器，最后合并，比较耗时和正确性。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：线程共享房间、独享书桌；临界区用锁护住，等条件用 while 加条件变量。` }
      ]
    }
  ]
};
