/* 喵站 · 汇编精通 正文分部 p2：第 7–12 课
 *
 * 导出 window.MIAO_ASMX_P2 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 语法用 AT&T，本机没有汇编运行时与 perf，行为按指令语义推算，未声称实跑；
 * C 与 Python 只做结构自查。 */
window.MIAO_ASMX_P2 = {
  chapters: [
    {
      id: `amx07`,
      title: `第 7 课 · 内联汇编：编译器配合`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把内联汇编当成与编译器签的一份合同——占位符说清进出的值，约束说清要寄存器还是内存，clobbers 说清弄脏了什么。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `内联汇编不是把一段汇编硬塞进去，而是一份合同：你写模板，编译器负责分配真实寄存器、决定前后插什么保存指令。合同条款就是约束字符串。%0 到 %9 是占位符，按输出、输入的顺序编号；每个占位符配一个字母，说明它要寄存器、内存还是编译期常量。` },
        { t: `p`, text: `常用约束有五种：r 要任意通用寄存器，m 要内存操作数，i 要立即数，g 让编译器在寄存器与内存之间挑；= 表示只写，+ 表示读写同一格，数字表示和某个操作数共用位置。约束写错不会报语法错，只会生成错代码，这比编译失败难查得多。` },
        { t: `p`, text: `clobbers 那一栏是「我会弄脏这些东西」：写 cc 表示标志位被改，写 memory 表示内存可能变了，编译器就会把缓存在寄存器里的内存值丢掉重读。volatile 只负责别把这段优化掉或挪走，它不管 CPU 的乱序。` },
        { t: `p`, text: `真正的顺序保证要用硬件指令：sfence 让之前的存储先完成，lfence 管加载，mfence 两边都管；lock 前缀的读改写自带完整屏障。写驱动或环形队列时，编译屏障与硬件屏障两个都要，缺一个就有一个平台出问题。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `读时间戳计数器，给一段代码量出周期数。`,
          `实现原子加一，多线程同时自增不丢更新。`,
          `在环形缓冲区里插入编译屏障，防止编译器把读写挪过边界。`,
          `把一条只有新指令集才有的操作包进函数，旧代码照常调用。`
        ]},
        { t: `h2`, text: `演示：两段带约束的内联汇编` },
        { t: `p`, text: `第一段用 leal 做加一，结果直接写回输出。%1 是输入 x，%0 是输出 r；两个都声明成 r，编译器自己挑两只空闲寄存器，用完不必你保存。` },
        { t: `code`, lang: `c`, code: `static inline unsigned add_one(unsigned x) {\n  unsigned r;\n  __asm__ volatile ("leal 1(%1), %0" : "=r"(r) : "r"(x));\n  return r;\n}` },
        { t: `p`, text: `这一手编译器自己就会生成，价值在于看清约束链：只写输出用 =，读写同一格用 +，漏了编译器就可能把输入当成不需要。` },
        { t: `p`, text: `第二段是原子加一。普通 add 在硬件层不保证原子，要加 lock 前缀；同时告诉编译器两件事：内存变了用 memory，标志位变了用 cc。` },
        { t: `code`, lang: `c`, code: `static inline void bump(volatile int *p) {\n  __asm__ volatile ("lock addl $1, %0"\n                    : "+m"(*p)\n                    : : "cc", "memory");\n}` },
        { t: `p`, text: `+m 表示这个内存操作数既读又写，编译器把 p 指向的地址算好交给你；lock 在硬件层保证这条加法原子完成。去掉 memory 约束，编译器可能把别的内存读提到这条之前，在弱内存模型上就出错。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">写内联汇编，就是和编译器签一份合同</text><rect x="24" y="64" width="180" height="112" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="114" y="90" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">你的模板</text><text x="114" y="116" font-size="14" text-anchor="middle" fill="#5c6a80">leal 1(%1), %0</text><text x="114" y="140" font-size="14" text-anchor="middle" fill="#5c6a80">%0 %1 是占位符</text><text x="114" y="162" font-size="14" text-anchor="middle" fill="#8a4308">寄存器名由别人填</text><path d="M208 120H226" stroke="#2456b8" stroke-width="3"/><polygon points="230,120 220,114 220,126" fill="#2456b8"/><rect x="230" y="64" width="180" height="112" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="90" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">约束表</text><text x="320" y="116" font-size="14" text-anchor="middle" fill="#5c6a80">r 任意寄存器 m 内存</text><text x="320" y="140" font-size="14" text-anchor="middle" fill="#5c6a80">= 只写 + 读写同一格</text><text x="320" y="162" font-size="14" text-anchor="middle" fill="#8a4308">memory 与 cc 是脏标记</text><path d="M414 120H432" stroke="#2456b8" stroke-width="3"/><polygon points="436,120 426,114 426,126" fill="#2456b8"/><rect x="436" y="64" width="180" height="112" rx="10" fill="#2456b8"/><text x="526" y="90" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">编译器接手</text><text x="526" y="116" font-size="14" text-anchor="middle" fill="#dce7f8">分配真实寄存器</text><text x="526" y="140" font-size="14" text-anchor="middle" fill="#dce7f8">按脏标记重读内存</text><text x="526" y="162" font-size="14" text-anchor="middle" fill="#dce7f8">前后插保存与恢复</text><rect x="24" y="190" width="592" height="44" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="320" y="218" font-size="14" text-anchor="middle" fill="#1a2233">volatile：别删掉这段、别挪走它，但不管 CPU 的乱序</text><text x="320" y="254" font-size="14" text-anchor="middle" fill="#8a4308">memory 约束管编译器，mfence 与 lock 管 CPU，两件事不能互相替代</text><text x="320" y="276" font-size="14" text-anchor="middle" fill="#5c6a80">硬编码寄存器名等于绕过合同，冲突时静默出错</text></svg>`, caption: `模板写动作，约束写进出，脏标记写后果；三方都对齐，生成的代码才可信。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `约束写成 r 却用内存语法。编译器分配的寄存器被当成地址，生成的代码直接错。`,
          `忘写 = 或 +。编译器认为你不写这个操作数，把它优化掉，结果读回旧值。`,
          `该写 memory 时不写。编译器把循环里的内存读提到汇编块外，读到的永远是旧值。`,
          `以为 volatile 能当内存屏障。它只阻止编译器优化，不管 CPU 乱序，弱内存架构上照样出错。`,
          `在模板里硬编码寄存器名。编译器不知道你占了那只寄存器，冲突时静默出错。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个交换两个整数的内联汇编，用 +r 约束，验证交换后的值。`,
          `写一个原子加一，去掉 memory 与 cc 各试一次，说明为什么危险。`,
          `把一个循环计数器改成内联汇编累加，对比加与不加 volatile 的汇编输出。`,
          `查一次所用编译器的内联汇编文档，抄下 r、m、i、g 四个约束的含义。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：内联汇编是合同——占位符说清谁进谁出，约束说清要寄存器还是内存，memory 管编译器，fence 管 CPU。` }
      ]
    },
    {
      id: `amx08`,
      title: `第 8 课 · 反汇编：从机器码读回逻辑`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：学会按函数边界、跳转、字符串、调用点这四类路标读反汇编，把一串十六进制还原成能讲清楚的逻辑。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `反汇编像拿到一份被压扁的菜谱：步骤还在，食材名与注释全没了。工具按指令表把机器码翻回助记符。objdump -d 做线性扫描，符号还在就带名字，被剥离过就只剩地址。读的时候先找边界：函数入口常见 push rbp 或 endbr64，结尾是 ret；中间夹的 nop 是编译器为对齐塞的，不是逻辑。` },
        { t: `p`, text: `控制流有三条线索：条件跳转前的 cmp 或 test 决定走哪边；无条件 jmp 常是循环回边或 switch 分派；一串 jmp *偏移(基址,索引,8) 说明源码里是 switch 跳转表。把跳转目标标出来，一张图就成形了。` },
        { t: `p`, text: `数据与字符串从引用处反推：lea 常量(%rip), %rdi 后面跟着 call puts，那段地址多半是字符串；.rodata 段里能直接读到文字。全局变量常用 rip 相对寻址，结构体字段则是基址加固定位移。` },
        { t: `p`, text: `调用关系看 call 的目标：同文件内是直接地址，动态库则经 PLT 跳板，符号名常在。把 call 目标与调用前填进参数寄存器的值连起来，函数签名就八九不离十。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把一个剥离符号的小程序还原出 main，并给它标上名字。`,
          `从一段跳转表认出源码里的 switch，数出有几个分支。`,
          `找出程序里所有字符串，按引用关系判断哪条是错误提示。`,
          `给一个函数标出参数、局部变量与返回值分别落在哪。`
        ]},
        { t: `h2`, text: `演示：先框边界，再读跳转表` },
        { t: `p`, text: `先看命令。第一行只打印 main 这一段，区间从符号行到下一个空行；第二行看只读数据段里的字符；第三行列函数符号，剥离过的程序这里可能是空的。` },
        { t: `code`, lang: `sh`, code: `objdump -d -M intel ./app | sed -n '/<main>:/,/^$/p'\nobjdump -s -j .rodata ./app | head\nreadelf -s ./app | grep FUNC` },
        { t: `p`, text: `本机没有这些样本程序，所以不声称跑过。预期：main 段里能看到 push 与 sub rsp 这类开场白，以及几次 lea 加 call；.rodata 里是连续 ASCII，strings 命令也能直接捞出来。` },
        { t: `p`, text: `再看一段 switch 的典型形态。它先比较上界，再从一张 4 字节偏移表里取值加到表基址上，最后间接跳转。` },
        { t: `code`, lang: `asm`, code: `    cmp     $2, %edi\n    ja      .Ldefault\n    lea     table(%rip), %rax\n    movslq  (%rax,%rdi,4), %rdx\n    add     %rax, %rdx\n    jmp     *%rdx` },
        { t: `p`, text: `读法：cmp 加 ja 是越界检查，movslq 说明表项是 32 位有符号偏移，jmp *%rdx 是分派。表里每项指向一个 case 块，工具不会替你展开，得自己顺着偏移算目标地址。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><rect x="16" y="16" width="608" height="292" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">名字被剥离，路标还在</text><rect x="24" y="64" width="180" height="110" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="114" y="88" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">机器码</text><text x="114" y="112" font-size="14" text-anchor="middle" fill="#5c6a80">8b 07</text><text x="114" y="134" font-size="14" text-anchor="middle" fill="#5c6a80">85 c0</text><text x="114" y="156" font-size="14" text-anchor="middle" fill="#5c6a80">74 0a</text><path d="M208 120H244" stroke="#2456b8" stroke-width="3"/><polygon points="248,120 238,114 238,126" fill="#2456b8"/><rect x="252" y="64" width="200" height="110" rx="10" fill="#2456b8"/><text x="352" y="88" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">助记符</text><text x="352" y="112" font-size="14" text-anchor="middle" fill="#dce7f8">mov (%rdi), %eax</text><text x="352" y="134" font-size="14" text-anchor="middle" fill="#dce7f8">test %eax, %eax</text><text x="352" y="156" font-size="14" text-anchor="middle" fill="#dce7f8">je .Lskip</text><text x="536" y="92" font-size="14" text-anchor="middle" fill="#8a4308">字节与助记符</text><text x="536" y="116" font-size="14" text-anchor="middle" fill="#8a4308">一条条对应</text><text x="536" y="146" font-size="14" text-anchor="middle" fill="#5c6a80">跳转要去哪</text><text x="536" y="168" font-size="14" text-anchor="middle" fill="#5c6a80">看目标地址</text><rect x="24" y="196" width="140" height="48" rx="9" fill="#ffffff" stroke="#2f7d4f" stroke-width="2"/><text x="94" y="218" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">边界</text><text x="94" y="238" font-size="14" text-anchor="middle" fill="#5c6a80">push 到 ret</text><rect x="172" y="196" width="140" height="48" rx="9" fill="#ffffff" stroke="#2f7d4f" stroke-width="2"/><text x="242" y="218" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">跳转</text><text x="242" y="238" font-size="14" text-anchor="middle" fill="#5c6a80">cmp 加 jcc</text><rect x="320" y="196" width="140" height="48" rx="9" fill="#ffffff" stroke="#2f7d4f" stroke-width="2"/><text x="390" y="218" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">字符串</text><text x="390" y="238" font-size="14" text-anchor="middle" fill="#5c6a80">.rodata 里的 ASCII</text><rect x="468" y="196" width="140" height="48" rx="9" fill="#ffffff" stroke="#2f7d4f" stroke-width="2"/><text x="538" y="218" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">调用点</text><text x="538" y="238" font-size="14" text-anchor="middle" fill="#5c6a80">call 与 PLT</text><text x="320" y="272" font-size="14" text-anchor="middle" fill="#5c6a80">先框住函数，再顺跳转画图，最后用字符串和调用点命名</text><text x="320" y="294" font-size="14" text-anchor="middle" fill="#8a4308">从数据段中间开始读，会把常量当指令，越读越乱</text></svg>`, caption: `字节到助记符一一对应，剩下的靠四类路标把逻辑拼回来。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `从函数中间开始读。把数据当指令，越读越乱；先找 ret 与对齐填充确定边界。`,
          `把 PLT 跳板当真实函数。call 到 plt 只是转去动态链接，逻辑在库里。`,
          `只读代码段不看数据段。常量字符串与跳转表在那里，缺了逻辑对不上。`,
          `AT&T 与 Intel 语法混着读。操作数顺序相反，源和目的会看反。`,
          `以为符号被剥离就没法读。字符串、系统调用号、库函数调用点都是路标。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `编译一个带 switch 的小程序，去掉调试信息后还原每个 case 做了什么。`,
          `找一个动态链接的函数调用，从 PLT 一路追到库里的实现，写出跳转链。`,
          `把一段反汇编里的局部变量按 rbp 负偏移列成表，猜出各自宽度。`,
          `用十六进制查看器手工解一条指令的字节，和反汇编结果对一遍。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：机器码只留步骤不留名字，靠边界、跳转、字符串和调用点四样路标，把逻辑一段段拼回来。` }
      ]
    },
    {
      id: `amx09`,
      title: `第 9 课 · 逆向：识别数据结构`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：从访问偏移、步长与解引用次数反推数据结构——结构体、数组、虚表、链表各有一套可复用的识别特征。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `结构体在内存里就是字段首尾相接，中间按对齐规则塞填充。识别靠偏移表：同一个基址寄存器上反复出现 0、8、16 这些偏移，逐个记下被读还是被写、是 4 字节还是 8 字节，列出来就是字段表。像看一间屋子的家具摆放推户型，尺寸和间距会自己说话。` },
        { t: `p`, text: `数组与结构体的区分看步长：同一条指令每次基址加 8，那是一排 double；加 24，就是每项 24 字节的结构体数组；外层再套一层加 8 的指针，就是指针数组。步长等于元素大小，这是逆向里最可靠的一条线索。` },
        { t: `p`, text: `虚表在对象开头：第一个 8 字节指向一张函数指针表，调用写成先取首格再按固定偏移取表项，最后间接调用。表里第几项对应源码里第几个虚函数，顺序由声明决定。看到 jmp *%rax 且 rax 来自两次解引用，基本就是虚调用。` },
        { t: `p`, text: `链表看访问模式：mov (%rax), %rax 反复出现，偏移 0 是 next，偏移 8 或 16 是数据；循环跟着这个指针走，直到 test 判空。双向链表会多一个偏移 8 的 prev，往回走的那条分支就是它在用。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `从一个结构体指针的访问反推字段表，再和源码对一遍。`,
          `区分一个循环在遍历数组还是链表，只看步长与解引用次数。`,
          `找出对象里的 vptr，顺着表还原虚函数顺序。`,
          `给二进制里的全局数组标出元素类型与长度。`
        ]},
        { t: `h2`, text: `演示：从偏移读出字段与虚表` },
        { t: `p`, text: `这段按偏移访问一个 24 字节的结构体。id 在 0 占 4 字节；double 要对齐到 8，所以中间空 4 字节；name 在 16。` },
        { t: `code`, lang: `asm`, code: `# struct item { int id; double score; char *name; };  每项 24 字节\n    movl    (%rdi), %eax        # id：偏移 0\n    movsd   8(%rdi), %xmm0      # score：偏移 8，前面有 4 字节填充\n    movq    16(%rdi), %rdx      # name：偏移 16` },
        { t: `p`, text: `三个偏移不用猜：源码字段顺序决定偏移，对齐规则决定空洞。读到 8(%rdi) 就该想到前 4 个字节之后还有 4 个字节没人用，而不是有个隐藏字段。` },
        { t: `p`, text: `虚调用分两步：先取对象首格的 vptr，再从表里按偏移取函数指针，最后跳过去。参数一个没动，因为虚函数签名和调用点一致。` },
        { t: `code`, lang: `asm`, code: `    movq    (%rdi), %rax        # 对象首格是 vptr\n    movq    16(%rax), %rax      # 虚表第 3 项\n    jmp     *%rax               # 尾调用，参数不动` },
        { t: `p`, text: `预期：这段自己不返回，跳进目标函数后由对方 ret 回到最外层调用者，属于尾调用优化。读的时候分清取表与取字段：第一次解引用得到表基址，第二次才是函数地址。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="276" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">布局从偏移和步长里读出来</text><rect x="40" y="64" width="56" height="44" rx="7" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="68" y="84" font-size="14" text-anchor="middle" fill="#1a2233">id</text><text x="68" y="102" font-size="14" text-anchor="middle" fill="#5c6a80">偏移 0</text><rect x="96" y="64" width="56" height="44" rx="7" fill="#d8e0ee" stroke="#5c6a80" stroke-width="2"/><text x="124" y="84" font-size="14" text-anchor="middle" fill="#1a2233">填充</text><text x="124" y="102" font-size="14" text-anchor="middle" fill="#5c6a80">4 字节</text><rect x="152" y="64" width="112" height="44" rx="7" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="208" y="84" font-size="14" text-anchor="middle" fill="#1a2233">score</text><text x="208" y="102" font-size="14" text-anchor="middle" fill="#5c6a80">偏移 8</text><rect x="264" y="64" width="112" height="44" rx="7" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="84" font-size="14" text-anchor="middle" fill="#1a2233">name</text><text x="320" y="102" font-size="14" text-anchor="middle" fill="#5c6a80">偏移 16</text><text x="208" y="128" font-size="14" text-anchor="middle" fill="#8a4308">24 字节一项，中间那 4 字节是编译器塞的对齐空隙</text><text x="568" y="62" font-size="14" text-anchor="middle" fill="#5c6a80">虚表</text><rect x="400" y="64" width="80" height="44" rx="7" fill="#2456b8"/><text x="440" y="84" font-size="14" text-anchor="middle" fill="#ffffff">对象</text><text x="440" y="102" font-size="14" text-anchor="middle" fill="#dce7f8">vptr</text><path d="M484 86H512" stroke="#2456b8" stroke-width="2.5"/><polygon points="516,86 506,80 506,92" fill="#2456b8"/><rect x="520" y="72" width="104" height="28" rx="6" fill="#ffffff" stroke="#2f7d4f" stroke-width="2"/><text x="572" y="91" font-size="14" text-anchor="middle" fill="#1a2233">虚函数 1</text><rect x="520" y="104" width="104" height="28" rx="6" fill="#ffffff" stroke="#2f7d4f" stroke-width="2"/><text x="572" y="123" font-size="14" text-anchor="middle" fill="#1a2233">虚函数 2</text><rect x="520" y="136" width="104" height="28" rx="6" fill="#ffffff" stroke="#2f7d4f" stroke-width="2"/><text x="572" y="155" font-size="14" text-anchor="middle" fill="#1a2233">虚函数 3</text><text x="320" y="180" font-size="14" text-anchor="middle" fill="#5c6a80">虚调用：取首格 vptr，再按偏移取表项，最后间接跳转</text><text x="320" y="206" font-size="14" text-anchor="middle" fill="#5c6a80">链表：mov (%rax), %rax 反复出现，偏移 0 是 next，偏移 8 是数据</text><text x="320" y="232" font-size="14" text-anchor="middle" fill="#5c6a80">数组：同一条指令，步长 8 是 double，步长 24 是结构体元素</text><text x="320" y="258" font-size="14" text-anchor="middle" fill="#5c6a80">双向链表多一个偏移 8 的 prev，往回走的分支就是它在用</text><text x="320" y="282" font-size="14" text-anchor="middle" fill="#8a4308">别急着重命名，先把每个偏移被谁读写列成表</text></svg>`, caption: `结构体看偏移，数组看步长，虚表看两层解引用，链表看反复跟随的指针。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把填充当字段。中间那几个字节没人读写，是编译器塞的对齐空隙。`,
          `把数组步长当字段偏移。加 8 是下一个元素，不是同一元素的第 8 字节。`,
          `见到两层解引用就喊虚表。也可能是二级指针或数组的数组，要看表里存的是不是代码地址。`,
          `用源码字段顺序推内存顺序。优化与对齐会重排，以访问偏移为准。`,
          `忽略 this 指针。成员函数第一个参数是对象地址，常放 rdi，认错就把字段全推错一位。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个含 char、int、double、指针的结构体，打印 sizeof 与每个字段偏移，解释每个空洞。`,
          `造一个 24 字节元素的数组，反汇编遍历循环，从步长确认元素大小。`,
          `写一个带三个虚函数的类，找出 vptr 与表，按顺序列出三个函数地址。`,
          `拿一段链表遍历的汇编，标出 next 与数据各在哪个偏移。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：结构体看偏移表，数组看步长，虚表看两层解引用，链表看反复跟着的那个指针。` }
      ]
    },
    {
      id: `amx10`,
      title: `第 10 课 · 逆向：定位关键判断`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：从程序的输出往回找那一次比较，用断点与观察点缩小范围，并分清长度检查、逐字符比较与校验值比较。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `定位关键判断的思路是从结果往回找。程序要么打印密码错误，要么走向成功分支；先在只读数据里找到那句话，再找谁引用它，引用点前面那次比较就是关键判断。这比从头单步快得多，因为你要找的是分支，不是全部代码。像查监控：先锁定事故发生的那个出口，再倒推谁在这个口递过票。` },
        { t: `p`, text: `断点要下在有用的地方：字符串比较函数、读输入的系统调用、以及错误提示的引用点。条件断点能把第几次输入、哪个字符筛出来，避免每次循环都停。观察点盯住一块内存，谁写它谁停，适合找校验和与标志位。` },
        { t: `p`, text: `拿到比较点要分清三种：长度检查、逐字符比较、算出来的校验值比较。前两种改一个跳转就能绕过，第三种得先弄清算法。别急着改，先把比较的两个操作数打印出来，确认哪边是输入、哪边是常量。` },
        { t: `p`, text: `算法识别靠常量与形状：循环里反复出现的魔数、一张 64 项的字符表、每字节一次的异或，都是指纹。认出算法后就能正向构造输入，而不是硬试。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `从一个失败提示反查到唯一的分支。`,
          `用条件断点只停在某个字符上，观察寄存器变化。`,
          `给一个校验函数标出输入、常量与输出三者的关系。`,
          `认出简单异或这类编码，写出等价的 Python 复现。`
        ]},
        { t: `h2`, text: `演示：在比较点停住再动手` },
        { t: `p`, text: `先下断点到错误提示的引用点，跑到那里，把两个比较操作数按字符串打印出来。rdi 与 rsi 是第 1 课说的前两个参数寄存器，比较函数多半直接拿它们当输入。` },
        { t: `code`, lang: `sh`, code: `gdb ./app\nb *0x4011a0          # 错误提示的引用点\nrun input.txt\ninfo registers rdi rsi\nx/s $rdi\nx/s $rsi` },
        { t: `p`, text: `预期：停在错误分支入口，x/s 打出你输入的内容与程序内藏的常量。两者一比，就知道校验比的是整串还是前几位；这一步不做，后面所有修改都是猜。` },
        { t: `p`, text: `如果比的是算出来的值，就把那段算法抄成脚本复现。下面是最常见的逐字节异或，先确认密钥，再从密文反推明文。` },
        { t: `code`, lang: `python`, code: `data = bytes.fromhex("1f2a3b")\nkey = 0x5a\nprint(bytes(b ^ key for b in data))` },
        { t: `p`, text: `预期输出三个字节。真实样本里密钥可能来自输入长度或另一段常量，先在小样本上验证脚本与程序结果一致，再去处理完整数据。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="276" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">从结果往回，四步就能摸到判断</text><rect x="24" y="74" width="132" height="60" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="90" y="98" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">错误提示</text><text x="90" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">在 .rodata</text><path d="M160 104H172" stroke="#2456b8" stroke-width="3"/><polygon points="176,104 166,98 166,110" fill="#2456b8"/><rect x="180" y="74" width="132" height="60" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="246" y="98" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">引用点</text><text x="246" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">谁 lea 了它</text><path d="M316 104H328" stroke="#2456b8" stroke-width="3"/><polygon points="332,104 322,98 322,110" fill="#2456b8"/><rect x="336" y="74" width="132" height="60" rx="9" fill="#2456b8"/><text x="402" y="98" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">比较点</text><text x="402" y="118" font-size="14" text-anchor="middle" fill="#dce7f8">cmp 与条件跳转</text><path d="M472 104H484" stroke="#2456b8" stroke-width="3"/><polygon points="488,104 478,98 478,110" fill="#2456b8"/><rect x="492" y="74" width="124" height="60" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="554" y="98" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">两个操作数</text><text x="554" y="118" font-size="14" text-anchor="middle" fill="#8a4308">输入 与 常量</text><text x="320" y="172" font-size="14" text-anchor="middle" fill="#5c6a80">断点下在比较点，不要从入口一路单步</text><text x="320" y="198" font-size="14" text-anchor="middle" fill="#8a4308">先打印两边：哪边是输入，哪边是程序内藏的常量</text><text x="320" y="224" font-size="14" text-anchor="middle" fill="#5c6a80">长度检查、逐字符比较、校验值比较，三种改法完全不同</text><text x="320" y="250" font-size="14" text-anchor="middle" fill="#5c6a80">算法识别靠常量：哈希初值、64 项字符表、每字节一次异或</text><text x="320" y="276" font-size="14" text-anchor="middle" fill="#5c6a80">改跳转前先想副作用：绕过的可能不只是一次检查</text></svg>`, caption: `输出指向字符串，字符串指向引用点，引用点前面才是判断。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `从程序入口一路单步。几万条指令之后迷失，重要分支早走过了。`,
          `断点下在循环里。每次迭代都停，真正关心的那一次被淹掉。`,
          `改完跳转不验证副作用。绕过检查的同时跳过了初始化，后面崩在别处。`,
          `把长度检查当字符检查。只改长度比较，逐字符那关仍然拦你。`,
          `常量抄错一位。十六进制少写一个字符，复现结果与程序永远对不上。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给一个自带口令的小程序，从失败提示反查到比较点，写出两边各是什么。`,
          `用条件断点只停在输入第三个字符的处理处，记录当次寄存器值。`,
          `把一个逐字符比较改成恒真，观察程序行为，说明它绕过的到底是哪一关。`,
          `认出样本里的一个简单编码，用 Python 写出正向与反向两个函数。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：从结果反查分支，在比较点打印两边；看清是长度、逐字节还是比较值，再决定怎么动。` }
      ]
    },
    {
      id: `amx11`,
      title: `第 11 课 · 安全：栈溢出缓解`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：讲清栈溢出怎么一路盖到返回地址，以及 canary、NX、ASLR 这三道闸各拦哪一步，最后落到能写进报告的加固清单。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `栈溢出来自把长度当信任：函数按固定大小开缓冲区，拷贝时用了外部给的字节数，多出来的部分顺着高地址写，先盖 canary，再盖旧 rbp，最后盖返回地址。返回时 ret 从栈上取地址跳走，控制流就落到别人手里。像往一列车厢里塞货，塞过头先压坏封印线，再压坏挂钩。` },
        { t: `p`, text: `三道闸：canary 在返回前比对，位置在第 2 课的帧里见过；NX 把栈标成不可执行，跳过去也只能读到数据；ASLR 每次加载换基址，让地址猜不准。它们互相补位：绕过 canary 拿到返回地址，还得知道往哪跳，还得有能执行的地方。` },
        { t: `p`, text: `加固分编译选项与编码习惯两条腿：-fstack-protector-strong、-D_FORTIFY_SOURCE=2、-Wl,-z,relro,-z,now、-fPIE -pie。编码上不用 gets、strcpy、sprintf，改用带长度的版本，并且先检查再拷贝。` },
        { t: `p`, text: `检测机制有没有开，用 readelf 看 GNU_STACK 与 GNU_RELRO 段，再看符号里有没有 __stack_chk_fail。写报告时把开了什么、缺什么、怎么补列成表，比一句有漏洞有用得多。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `用编译选项给自己程序开齐四道闸，并逐项验证。`,
          `把一个不限长拷贝换成带长度检查的读入，说明差在哪。`,
          `读 ELF 头判断 NX 与 PIE 是否开启。`,
          `写一份加固建议表，列出风险与对应选项。`
        ]},
        { t: `h2`, text: `演示：一段有洞的拷贝与修好的版本` },
        { t: `p`, text: `第一段是教科书式漏洞：buf 只有 16 字节，strcpy 不管来源多长。开启栈保护后，输入 40 个字符会看到 stack smashing detected 并 abort，这是 canary 在起作用。` },
        { t: `code`, lang: `c`, code: `#include <stdio.h>\n#include <string.h>\n\nvoid greet(char *name) {\n  char buf[16];\n  strcpy(buf, name);   /* 名字超过 15 字节就溢出 */\n  printf("hello %s\\n", buf);\n}` },
        { t: `p`, text: `第二段先量长度再拷贝，超长就返回；snprintf 再限一次上界。注意 strlen 遇到没有结尾符的输入也会读越界，真实场景要用 read 返回的字节数这类带长度的接口。` },
        { t: `code`, lang: `c`, code: `#include <stdio.h>\n#include <string.h>\n\nvoid greet(const char *name) {\n  char buf[16];\n  if (strlen(name) >= sizeof buf) {\n    puts("名字太长");\n    return;\n  }\n  snprintf(buf, sizeof buf, "%s", name);\n  printf("hello %s\\n", buf);\n}` },
        { t: `p`, text: `两段在正常输入下输出相同。差别只在那道长度检查：一个有上界，一个没有。加固不是把 strcpy 换成更快的版本，而是让拷贝的字节数从头到尾都可控。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><rect x="16" y="16" width="608" height="292" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">溢出一路向上，三道闸各拦一段</text><rect x="40" y="60" width="280" height="34" rx="7" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="180" y="82" font-size="14" text-anchor="middle" fill="#1a2233">buf[16]，写入从这里往上长</text><rect x="40" y="98" width="280" height="34" rx="7" fill="#f6e2cf" stroke="#8a4308" stroke-width="2"/><text x="180" y="120" font-size="14" text-anchor="middle" fill="#1a2233">canary：返回前要核对</text><rect x="40" y="136" width="280" height="34" rx="7" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="180" y="158" font-size="14" text-anchor="middle" fill="#1a2233">保存的旧 rbp</text><rect x="40" y="174" width="280" height="34" rx="7" fill="#ffffff" stroke="#a33" stroke-width="2"/><text x="180" y="196" font-size="14" text-anchor="middle" fill="#1a2233">返回地址，ret 从这里取</text><rect x="40" y="212" width="280" height="34" rx="7" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="180" y="234" font-size="14" text-anchor="middle" fill="#5c6a80">调用者的帧</text><rect x="350" y="56" width="274" height="52" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="487" y="78" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">canary：返回前比一次</text><text x="487" y="98" font-size="14" text-anchor="middle" fill="#8a4308">不对就 abort，不再 ret</text><rect x="350" y="120" width="274" height="52" rx="9" fill="#ffffff" stroke="#2f7d4f" stroke-width="2"/><text x="487" y="142" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">NX：栈页不可执行</text><text x="487" y="162" font-size="14" text-anchor="middle" fill="#2f7d4f">跳过去也只能读到数据</text><rect x="350" y="184" width="274" height="52" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="487" y="206" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">ASLR 与 PIE：基址每次都变</text><text x="487" y="226" font-size="14" text-anchor="middle" fill="#2456b8">地址猜不准，跳不过去</text><text x="320" y="270" font-size="14" text-anchor="middle" fill="#5c6a80">写入顺序：先踩 canary，再踩旧 rbp，最后才是返回地址</text><text x="320" y="294" font-size="14" text-anchor="middle" fill="#8a4308">编译选项：-fstack-protector-strong、-pie、-Wl,-z,relro,-z,now</text></svg>`, caption: `三道闸按顺序拦：先改到 canary 就停，跳出去也没有可执行的栈。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `只开 canary 就当加固完成。没有 NX 与 ASLR，地址固定还有可执行栈，照样能打。`,
          `用 gets 或 strcpy，把长度检查写在别处。检查点与拷贝点不是同一处，等于没查。`,
          `把 -fstack-protector 全开当默认。性能敏感路径会多一次读与比对，量过再选。`,
          `以为 ASLR 是编译器选项。它是内核行为，PIE 只是前提，用系统设置控制。`,
          `报告只写存在溢出。没有触发条件、影响范围与加固选项，开发没法改。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 16 字节缓冲区加不限长拷贝的函数，输入 40 字节，记录报错原文。`,
          `分别关掉 canary 与 NX 重跑同一个样本，说明两次崩溃点哪里不同。`,
          `用 readelf 检查一个二进制的栈权限与重定位段，列出还缺哪道闸。`,
          `把一段 get 风格读入改成带长度上限的版本，写出三组边界用例。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：溢出是信任了长度，canary 拦写入、NX 拦执行、ASLR 拦猜地址，三道闸缺一道都别写进报告。` }
      ]
    },
    {
      id: `amx12`,
      title: `第 12 课 · 就业方向与后续发展`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把前面十一课的本事换成能被验收的东西——五条路线，每条一个能独立做完的项目、一份验收清单和一处作品集落点。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `精通课的落点不是再背指令，而是能独立交付一件别人能验收的东西。上到这里你手里有五样工具：ABI 与栈帧让你看得懂调用，SIMD 与缓存让你改得动热点，反汇编与逆向让你读得懂别人的代码，安全那课让你说得清风险。现在要做的是把它们收进一个项目里。` },
        { t: `p`, text: `选路线别只看岗位名称热不热，看你要交付的东西自己能不能独立做完。下面五条每条都给项目、验收清单、还要补的能力和作品集落点。五条路线像五个不同的作品，最后都要摆到同一张展台上：一个能跑、有数字、别人能照着复跑的项目。做完一个再挑第二条，比同时开五个强。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `能对一个陌生二进制说出它做了什么、用了哪些保护。`,
          `能对一个慢程序给出加速比与回归结果。`,
          `能在一块板子上让灯按预期闪，并说清时钟怎么配的。`,
          `能写出一段从源码到机器码或字节码的完整链路。`
        ]},
        { t: `h2`, text: `五条路线，每条都要有验收` },
        { t: `p`, text: `一、逆向与安全工程师。项目：独立分析一个未知二进制，用 objdump、gdb 与 readelf 写出报告。验收：关键函数、数据结构、保护机制三项齐全，每项都能指到具体地址，加固建议可直接执行。要补：脱壳与动态插桩。落点：仓库放脱敏样本的分析笔记与复现脚本。` },
        { t: `p`, text: `二、性能工程师。项目：给一个开源程序定位并优化一个热点，栈是 perf、火焰图与第 6 课的基准流程。验收：基准可复跑、加速比有数字、回归测试通过。要补：内存模型与并行编程。落点：一页改动前后的计数对比，附可复跑脚本。` },
        { t: `p`, text: `三、嵌入式底层工程师。项目：给一块开发板写启动代码或一个字符设备驱动。验收：时钟配置正确、中断能进能出、串口收发稳定、空闲功耗有测量值。要补：读硬件手册与用调试器。落点：仓库放原理图笔记与示波器截图，README 写清每个时钟域。` },
        { t: `p`, text: `四、编译器与虚拟机工程师。项目：写一个玩具语言的后端，从语法树生成汇编或字节码。验收：指令选择有对照表、寄存器分配能过测试集、二十个以上用例全绿。要补：静态单赋值与优化流程。落点：仓库放测试集与一份指令选择说明。` },
        { t: `p`, text: `五、游戏与模拟器工程师。项目：写一个 CHIP-8 或 6502 模拟器，能跑通公开测试 ROM。验收：指令覆盖完整、时序按周期计、键盘与显示可用。要补：图形后端与调试器。落点：浏览器可玩的构建加一份指令覆盖表。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="260" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">五条路线，收在同一个交付物上</text><rect x="24" y="64" width="112" height="42" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="80" y="90" font-size="14" text-anchor="middle" fill="#1a2233">逆向安全</text><rect x="140" y="64" width="112" height="42" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="196" y="90" font-size="14" text-anchor="middle" fill="#1a2233">性能工程</text><rect x="256" y="64" width="112" height="42" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="312" y="90" font-size="14" text-anchor="middle" fill="#1a2233">嵌入式</text><rect x="372" y="64" width="112" height="42" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="428" y="90" font-size="14" text-anchor="middle" fill="#1a2233">编译器</text><rect x="488" y="64" width="112" height="42" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="544" y="90" font-size="14" text-anchor="middle" fill="#1a2233">模拟器</text><path d="M80 106L200 148M196 106L248 148M312 106V148M428 106L392 148M544 106L440 148" stroke="#8a4308" stroke-width="2.5"/><rect x="150" y="148" width="340" height="54" rx="10" fill="#2456b8"/><text x="320" y="172" font-size="16" font-weight="700" text-anchor="middle" fill="#ffffff">一个能独立交付的项目</text><text x="320" y="194" font-size="14" text-anchor="middle" fill="#dce7f8">有验收数字，别人能照着复跑</text><text x="320" y="238" font-size="14" text-anchor="middle" fill="#5c6a80">作品集只放三样：仓库、报告、一次能复述的定位过程</text><text x="320" y="262" font-size="14" text-anchor="middle" fill="#8a4308">先做完一条，再开第二条；每条都要有人按说明跑通</text></svg>`, caption: `路线按能交付什么分，不按会不会某个工具分。` },
        { t: `h2`, text: `后续发展` },
        { t: `ul`, items: [
          `往漏洞研究：从练习靶场过渡到真实组件的崩溃复现与修复建议。`,
          `往体系结构：读处理器手册与性能计数器文档，做微架构层面的实验。`,
          `往开源：给反汇编器或模拟器提一个能合并的补丁，学会读别人的汇编输出。`,
          `往深造：系统方向的研究生课程或厂商的底层认证，选一个能交作业的。`,
          `往跨领域：把底层能力带到数据库、图形或车载，行业知识比指令更稀缺。`
        ]},
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `简历写精通汇编，却拿不出一个能跑的分析报告或模拟器。`,
          `项目只有代码没有结论：没有加速比、没有覆盖率、没有复现步骤。`,
          `路线开太多，五个都起了头，一个都没过验收。`,
          `把比赛分数当工程能力，讲不清真实组件里怎么定位与修复。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `选一条路线，写出两周内可交付的项目名、技术栈与三条验收标准。`,
          `给选中的项目建仓库，第一次提交就放 README：问题、跑法、预期数字。`,
          `找一个人按 README 从零跑一遍，记下他卡住的每一步并修掉。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：路线选一条，项目做完一个；能被人复跑的仓库、带数字的报告，比会多少指令都有说服力。` }
      ]
    },
  ],
};
