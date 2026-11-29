/* 喵站 · 汇编精通 正文分部 p1：第 1–6 课
 *
 * 导出 window.MIAO_ASMX_P1 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 语法用 AT&T，本机没有汇编运行时与 perf，寄存器变化、缓存与流水线行为都按指令语义推算，
 * 未声称实跑；C 代码只做结构自查。 */
window.MIAO_ASMX_P1 = {
  chapters: [
    {
      id: `amx01`,
      title: `第 1 课 · ABI：函数调用的硬规则`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把函数调用当成一次交接班，记住谁把参数放进哪几个格子、返回值去哪接、栈在什么时候必须对齐，以及红区这块免手续的小地方。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `两个函数互相调用时没有第三方裁判，靠的是一套约定：System V ABI。它规定整数与指针参数依次放进 rdi、rsi、rdx、rcx、r8、r9，浮点参数走 xmm0 到 xmm7，多出来的压栈；返回值放 rax，需要第二个返回值时用 rdx。编译器按这套规矩生成代码，你手写的汇编只要照做，就能和 C 函数直接互调。把它想成交接班手势：上一班把货放在固定的六个格子，下一班不用问就知道去哪个格子取。` },
        { t: `p`, text: `栈对齐是这套手势里最容易踩的一条。call 先把返回地址压进栈，rsp 因此减 8；所以刚进函数时 rsp 是 16 的倍数加 8。再 push 一个寄存器就正好落回 16 的倍数，这时候 call 别人是安全的。如果函数里要用 movaps 这类要求 16 字节对齐的指令去碰栈上的数据，对齐错了就是一次段错误，报错位置常在几百行之外。` },
        { t: `p`, text: `红区是 ABI 给的一小块自留地：rsp 往下 128 字节，叶子函数（不再调用别人的函数）可以直接往那里写临时数据，不必先减 rsp。省下两条指令，代价是一旦你 call 了谁，那块地就可能被对方的栈帧盖掉，写进去的值全部作废。` },
        { t: `p`, text: `可变参数函数多两条规则：al 里要放用到的向量寄存器个数（一个都不用就写 0），被调函数要靠它决定是否把 xmm 存进保存区；六个整数寄存器用完之后，参数从右往左压栈。printf 这类函数全靠这两条才能取到后面的参数。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `手写一个能直接被 C 调用的加法函数，参数顺序对上就不用写任何包装。`,
          `在汇编里调 printf 打印一行结果，自己按规则填 al 与参数。`,
          `给性能敏感的叶子函数省掉栈帧，靠红区放两个临时值。`,
          `读反汇编时一眼看出哪段是在做对齐、哪段是在保存寄存器。`
        ]},
        { t: `h2`, text: `演示：一个能直接连 C 的叶子函数` },
        { t: `p`, text: `下面这段是纯叶子函数，不调用任何人：三个整数相加，结果放进 rax。用 .globl 导出符号，C 那边就能按 long sum3(long, long, long) 声明并直接调用。` },
        { t: `code`, lang: `asm`, code: `    .globl  sum3\n    .text\nsum3:\n    addq    %rdx, %rdi      # 第 1 个参数加第 3 个\n    addq    %rsi, %rdi      # 再加第 2 个\n    movq    %rdi, %rax      # 返回值固定放 rax\n    ret` },
        { t: `p`, text: `预期 rax 是 21。这里刻意没写 push 与 sub，因为叶子函数不需要：三个数全在寄存器里，连红区都用不上；一旦加上一句 call，这段就得重新算对齐。` },
        { t: `p`, text: `再看调用方的义务。它先 push rbp，让 rsp 从 16 的倍数加 8 变成 16 的倍数，然后才填参数、发 call。被调函数借走的 rbx、r12 这类寄存器由被调方自己保存，调用方回来只管从 rax 取结果。` },
        { t: `code`, lang: `asm`, code: `    .globl  calls_sum3\n    .text\ncalls_sum3:\n    pushq   %rbp            # 先补一个 8 字节，rsp 变回 16 的倍数\n    movq    $5, %rdi        # 第 1 个参数\n    movq    $7, %rsi        # 第 2 个参数\n    movq    $9, %rdx        # 第 3 个参数\n    call    sum3            # 此时调用是安全的\n    popq    %rbp\n    ret` },
        { t: `p`, text: `照这段顺序执行，rax 是 21。把 pushq %rbp 删掉，sum3 里没有 movaps 时可能一声不响地跑完，换成一个用 SSE 的版本就会在 movaps 上崩——这类错在测试里时隐时现，最难查。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="46" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一次调用就是一次交接班</text><rect x="24" y="66" width="170" height="96" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="109" y="90" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">调用方</text><text x="109" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">rdi rsi rdx rcx</text><text x="109" y="136" font-size="14" text-anchor="middle" fill="#5c6a80">r8 r9 依次传参</text><text x="109" y="158" font-size="14" text-anchor="middle" fill="#8a4308">先垫到 16 字节对齐</text><path d="M198 114H240" stroke="#2456b8" stroke-width="3"/><polygon points="244,114 234,108 234,120" fill="#2456b8"/><text x="220" y="100" font-size="14" text-anchor="middle" fill="#2456b8">传参</text><rect x="246" y="66" width="170" height="96" rx="11" fill="#2456b8"/><text x="331" y="90" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">被调函数</text><text x="331" y="114" font-size="14" text-anchor="middle" fill="#dce7f8">保留 rbx rbp r12</text><text x="331" y="136" font-size="14" text-anchor="middle" fill="#dce7f8">其余寄存器随便改</text><text x="331" y="158" font-size="14" text-anchor="middle" fill="#dce7f8">结果写进 rax</text><path d="M420 114H462" stroke="#2456b8" stroke-width="3"/><polygon points="466,114 456,108 456,120" fill="#2456b8"/><text x="441" y="100" font-size="14" text-anchor="middle" fill="#2456b8">返回</text><rect x="468" y="66" width="148" height="96" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="542" y="90" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">结果</text><text x="542" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">第一个看 rax</text><text x="542" y="136" font-size="14" text-anchor="middle" fill="#5c6a80">第二个看 rdx</text><rect x="24" y="182" width="592" height="46" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="320" y="202" font-size="14" text-anchor="middle" fill="#1a2233">红区：rsp 往下 128 字节，叶子函数可直接用，不必先减 rsp</text><text x="320" y="222" font-size="14" text-anchor="middle" fill="#8a4308">函数里一旦有 call，这块地就可能被别人的栈帧盖掉</text><text x="320" y="254" font-size="14" text-anchor="middle" fill="#5c6a80">call 压入返回地址后 rsp 减 8，所以进函数时栈差 8 才对齐</text><text x="320" y="276" font-size="14" text-anchor="middle" fill="#5c6a80">再 push 一个寄存器就补平，调用前必须凑成 16 的倍数</text></svg>`, caption: `参数按格子交接，返回值认 rax；栈差 8，push 一次补平，红区只属于叶子函数。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `对齐只算到 8。进函数时 rsp 是 16 的倍数加 8，这时直接 call 别人，被调方的 movaps 就崩，报 Segmentation fault 而不是编译错误。`,
          `以为红区随便用。函数里只要有一条 call，红区里的临时值就可能被覆盖，表现为一个只在优化后才出现的怪值。`,
          `返回值放错寄存器。放到 rdx 或栈上，C 调用方只看 rax，拿到的是上一次的垃圾。`,
          `可变参数函数不设 al。printf 读到错误的向量个数，浮点参数打印成 0 或乱码。`,
          `自己多保存一堆调用者保存寄存器来「保险」。多出的 push 破坏对齐，还拖慢每次调用。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `手写一个把三个参数相乘的叶子函数，从 C 里调用，先用寄存器知识推一遍 rax 的预期值。`,
          `写一个故意少 push 一格的调用方，在函数里用 movaps 写栈，记录崩在哪条指令。`,
          `给一个可变参数函数写调用点，把 al 设成 0 与设成 1 各试一次，比较浮点参数的输出。`,
          `找一段编译器生成的函数入口，数清它为了对齐做了几次 push 与 sub，逐次说明目的。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：参数按固定顺序进六个格子，返回值认 rax，进函数时栈差 8，对齐与红区这两条决定它能不能安全跑下去。` }
      ]
    },
    {
      id: `amx02`,
      title: `第 2 课 · 栈帧：局部变量怎么摆`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看清一个函数被调用后栈上长出的那块地——rbp 怎么把它框住、局部变量为什么是负偏移、返回地址和 canary 又凭什么排在变量后面。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `栈像一摞往上码的抽屉，只不过新抽屉往低地址长。每进一个函数就多一层：先压返回地址，再压旧的帧底，最后按需要往下让出一段给局部变量。这一段就是帧，函数里的每个变量都在这一段里有固定门牌。` },
        { t: `p`, text: `rbp 是这一帧的门框。函数开头把调用者的 rbp 压栈，留一条回去的路，再把 rbp 指到当前栈顶；之后所有局部变量都用负偏移访问，-8(%rbp) 是第一个，-16 是第二个。函数返回时 leave 一步做完两件事：把 rsp 拉回 rbp，再弹出旧 rbp，于是 rbp 顺着这条链退回上一层。调试器能一路打印调用栈，靠的就是这根绳子。` },
        { t: `p`, text: `编译器还会在局部变量和旧 rbp 之间塞一个 canary：开头从 fs:0x28 取一个随机数存进去，返回前读回来比对，不对就调 __stack_chk_fail 直接 abort。它像车厢之间的一根封印线：谁写越界，先踩断的是它，而不是直接篡改返回地址。后面单独一课讲绕过与加固，这里先认清它在帧里的位置。` },
        { t: `p`, text: `帧大小由局部变量总宽、对齐要求和保存的寄存器数共同决定，一般取 16 的倍数。所以三个 int 不一定只让 12 字节，可能让出 16 或 32。手写汇编时这个数由你自己定，只要保证 rsp 落回 16 的倍数，别为了省 8 字节把对齐弄丢。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `照着 rbp 链在调试器里逐帧打印，确认每一层是谁调的谁。`,
          `把局部数组故意写越界一格，看 canary 在哪一行把它拦下来。`,
          `数一个函数的帧有多大，算出编译器为什么取这个数。`,
          `读崩溃转储时用 rbp 链还原调用路径，不依赖符号表。`
        ]},
        { t: `h2`, text: `演示：帧的开场白与封印线` },
        { t: `p`, text: `开场白只有三条：push rbp、把 rsp 抄给 rbp、再减一个数。下面这段让出 32 字节，两个局部变量各占 8 字节，剩下的留给对齐与临时数据。` },
        { t: `code`, lang: `asm`, code: `    .globl  frame_demo\n    .text\nframe_demo:\n    pushq   %rbp\n    movq    %rsp, %rbp\n    subq    $32, %rsp       # 让出 32 字节给局部变量\n    movq    $1, -8(%rbp)    # 第一个局部变量\n    movq    $2, -16(%rbp)   # 第二个，地址更低\n    movq    -8(%rbp), %rax  # 读回来验证\n    leave                   # 等价于 mov rbp,rsp 再 pop rbp\n    ret` },
        { t: `p`, text: `两个变量分别在 -8 与 -16，数值 1 与 2 能原样读回；leave 收掉整帧，而 rax 在收之前已经取好，所以不受影响。sub 用 32 而不是 16：进函数时栈差 8，push 之后对齐，再减 32 仍是对齐的。` },
        { t: `p`, text: `加保护之后帧里多出一个格子。canary 放在 -8，真正的变量被挤到 -16；返回前那段 xor 就是在比较，相等则结果为 0，jne 不跳。` },
        { t: `code`, lang: `asm`, code: `    .globl  guarded\n    .text\nguarded:\n    pushq   %rbp\n    movq    %rsp, %rbp\n    subq    $32, %rsp\n    movq    %fs:0x28, %rax    # 取本线程的 canary\n    movq    %rax, -8(%rbp)    # 放在变量与旧 rbp 之间\n    movq    $7, -16(%rbp)     # 真正的局部变量\n    movq    -8(%rbp), %rax    # 返回前读回来比\n    xorq    %fs:0x28, %rax\n    jne     .Lbad\n    leave\n    ret\n.Lbad:\n    call    __stack_chk_fail` },
        { t: `p`, text: `正常情况下 jne 不跳，函数返回 7。把 -16(%rbp) 改成一次越界写入（比如往 -8 附近写 16 个字节），xor 结果就不为 0，程序在 __stack_chk_fail 里终止，报 stack smashing detected。这条信息比一个野指针崩溃好查得多。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><rect x="16" y="16" width="608" height="288" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">栈帧是往低地址长的一摞抽屉</text><rect x="40" y="58" width="320" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="200" y="86" font-size="14" text-anchor="middle" fill="#1a2233">调用者的帧</text><rect x="40" y="110" width="320" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="200" y="138" font-size="14" text-anchor="middle" fill="#1a2233">返回地址：call 压进来的</text><rect x="40" y="162" width="320" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="200" y="190" font-size="14" text-anchor="middle" fill="#1a2233">保存的旧 rbp，rbp 指着它</text><rect x="40" y="214" width="320" height="52" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="200" y="236" font-size="14" text-anchor="middle" fill="#1a2233">局部变量 -8(%rbp) -16(%rbp)</text><text x="200" y="256" font-size="14" text-anchor="middle" fill="#8a4308">canary 就夹在这一层的顶上</text><path d="M374 188H392" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="6 5"/><rect x="396" y="110" width="212" height="108" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="502" y="134" font-size="14" text-anchor="middle" fill="#1a2233">canary 的三个动作</text><text x="502" y="158" font-size="14" text-anchor="middle" fill="#5c6a80">开头从 fs:0x28 取数</text><text x="502" y="180" font-size="14" text-anchor="middle" fill="#5c6a80">返回前读回 xor 一比</text><text x="502" y="202" font-size="14" text-anchor="middle" fill="#8a4308">不对就 abort，不再 ret</text><text x="320" y="288" font-size="14" text-anchor="middle" fill="#5c6a80">rbp 链：每帧开头 push 旧 rbp，再把 rbp 指到当前 rsp；越低越新</text></svg>`, caption: `越界的写入先踩 canary 再踩返回地址；rbp 链是返回去的那根绳子。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为局部变量按声明顺序从 -8 往上排。编译器会重排、合并、留空洞，别拿偏移推源码顺序。`,
          `省略 push rbp 直接 sub，调试器只能看到一帧，崩溃回溯断在半路。`,
          `帧大小随手写 8 或 24。rsp 没落回 16 的倍数，后面一条 movaps 就崩。`,
          `把 canary 当成防越界的全部。它只挡写到返回地址那一步，堆上的越界它一点都看不见。`,
          `在函数中间改 rbp 又忘了还原，leave 会把 rsp 拉到一个错位置，ret 直接跳到野地址。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个三级调用链，在调试器里用回溯命令看帧，再把每层的 rbp 值对照一遍。`,
          `写一个带 8 字节数组的函数，故意写下标 8，观察 canary 与返回地址谁先被踩。`,
          `把一个函数的帧从 32 改成 24，找出哪条指令开始崩，解释对齐差在哪。`,
          `用反汇编工具看一个函数的收尾，指出 leave 与单独 mov/pop 两种写法的等价关系。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：rbp 是门框，负偏移是门牌；帧往低处长，canary 站在变量和返回地址之间当封印线。` }
      ]
    },
    {
      id: `amx03`,
      title: `第 3 课 · SIMD：一条指令算多个数`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：弄清 SIMD 为什么能一条指令算多个数，认识 xmm 与 ymm 这些寄存器、分段运算和对齐要求，并知道它什么时候并不快。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `一条指令算多个数，做法是把数据装进一节集装箱：一个 paddd 同时对车里的四箱各做一次加法，箱子互不相干，不会进位串到隔壁。寄存器叫 xmm，128 位，正好四个 int32 或两个 int64；叫法跟着数据走，paddd 按 32 位分段，paddq 按 64 位分段。` },
        { t: `p`, text: `AVX2 把车加长到 256 位（ymm，八个 int32），AVX-512 到 512 位（zmm，十六个 int32，还带掩码）。xmm 就是 ymm 的低半截，同一只寄存器的两种看法，和 eax 与 rax 的关系一样。用 256 位指令时最好全程用 v 开头的版本，混着写会在状态切换上吃亏。` },
        { t: `p`, text: `装车有个硬要求：对齐。movaps 要求地址是 16 的倍数，vmovdqa 要求 32 的倍数，不对就是一次通用保护异常，程序直接死。movups 与 vmovdqu 不挑地址，代价可能是多一次内部拆分。分缓冲区时用 aligned_alloc 或给变量加 32 字节对齐属性，比自己加偏移省心。` },
        { t: `p`, text: `SIMD 不等于四倍。一条 paddd 的吞吐受执行端口限制，四个 int32 的加法在一代核上大约每周期两条；还要算上加载、存储与收尾的横向求和。真正值得动手的是「大数组、纯算术、无分支」三样齐了的热点，其余先交给编译器试 -O3 与 -march=native。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `给图像里每个像素乘一个系数，一次处理四路通道。`,
          `求一个几千个元素的数组和，把循环体压成几条打包指令。`,
          `比较两段字节串是否相等，用 pcmpeqb 加 pmovmskb 一次看 16 字节。`,
          `把浮点向量做点积，收尾时只做一次横向求和。`
        ]},
        { t: `h2`, text: `演示：一次装八个数求和` },
        { t: `p`, text: `这段求 8 个 int32 的和：两条未对齐加载把八个数装进两辆车，paddd 让对应 lane 各自相加，再用两次 psrldq 把高半截挪下来相加，最后 movd 把最低 lane 取进 eax。` },
        { t: `code`, lang: `asm`, code: `    .globl  sum8\n    .text\nsum8:\n    movdqu  (%rdi), %xmm0    # 读进前 4 个 int32\n    movdqu  16(%rdi), %xmm1  # 读进后 4 个\n    paddd   %xmm1, %xmm0     # 每个 lane 各自相加\n    movdqa  %xmm0, %xmm1\n    psrldq  $8, %xmm1        # 高 64 位挪到低位\n    paddd   %xmm1, %xmm0\n    movdqa  %xmm0, %xmm1\n    psrldq  $4, %xmm1        # 高 32 位挪下来\n    paddd   %xmm1, %xmm0\n    movd    %xmm0, %eax\n    ret` },
        { t: `p`, text: `前提是 rdi 指向 8 个连续的 int32，结果与逐元素相加一致。如果数组只有 4 个，第二条 movdqu 就读到界外，所以函数签名里必须写清长度，别让调用方以为它能自己数。` },
        { t: `p`, text: `同一地址交给两条加载指令，结果完全不同。movups 不挑，movaps 只在 16 的倍数上安全；下面第二句用 16(%rdi)，要求 rdi 本身也是 16 的倍数。` },
        { t: `code`, lang: `asm`, code: `    .globl  aligned_or_not\n    .text\naligned_or_not:\n    movups  (%rdi), %xmm0    # 未对齐也能读，慢一档\n    movaps  16(%rdi), %xmm1  # rdi+16 不是 16 的倍数就崩\n    paddd   %xmm1, %xmm0\n    movd    %xmm0, %eax\n    ret` },
        { t: `p`, text: `预期：rdi 由 aligned_alloc 给出时正常出结果；rdi 等于对齐地址加 8 时，第二句触发 SIGSEGV，报错正好落在 movaps 那一行。这类假设往往是第三方库里唯一没写清楚的一条。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">装箱之后，一个动作扫过四箱</text><text x="112" y="66" font-size="14" text-anchor="middle" fill="#5c6a80">标量路径</text><rect x="40" y="74" width="56" height="34" rx="7" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="68" y="96" font-size="14" text-anchor="middle" fill="#1a2233">a0</text><rect x="110" y="74" width="56" height="34" rx="7" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="138" y="96" font-size="14" text-anchor="middle" fill="#1a2233">a1</text><rect x="180" y="74" width="56" height="34" rx="7" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="208" y="96" font-size="14" text-anchor="middle" fill="#1a2233">a2</text><rect x="250" y="74" width="56" height="34" rx="7" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="278" y="96" font-size="14" text-anchor="middle" fill="#1a2233">a3</text><path d="M330 91H392" stroke="#2456b8" stroke-width="3"/><polygon points="396,91 386,85 386,97" fill="#2456b8"/><text x="361" y="82" font-size="14" text-anchor="middle" fill="#2456b8">4 条 add</text><rect x="400" y="74" width="50" height="34" rx="7" fill="#2456b8"/><text x="425" y="96" font-size="14" text-anchor="middle" fill="#ffffff">r0</text><rect x="455" y="74" width="50" height="34" rx="7" fill="#2456b8"/><text x="480" y="96" font-size="14" text-anchor="middle" fill="#ffffff">r1</text><rect x="510" y="74" width="50" height="34" rx="7" fill="#2456b8"/><text x="535" y="96" font-size="14" text-anchor="middle" fill="#ffffff">r2</text><rect x="565" y="74" width="50" height="34" rx="7" fill="#2456b8"/><text x="590" y="96" font-size="14" text-anchor="middle" fill="#ffffff">r3</text><text x="112" y="148" font-size="14" text-anchor="middle" fill="#5c6a80">SIMD 路径</text><rect x="40" y="156" width="266" height="44" rx="8" fill="#ffffff" stroke="#2f7d4f" stroke-width="2"/><text x="173" y="183" font-size="14" text-anchor="middle" fill="#1a2233">xmm：a0 a1 a2 a3 装一车</text><path d="M330 178H392" stroke="#2f7d4f" stroke-width="3"/><polygon points="396,178 386,172 386,184" fill="#2f7d4f"/><text x="361" y="169" font-size="14" text-anchor="middle" fill="#2f7d4f">1 条</text><rect x="400" y="156" width="196" height="44" rx="8" fill="#2f7d4f"/><text x="498" y="183" font-size="14" text-anchor="middle" fill="#ffffff">paddd 一次出四箱</text><text x="320" y="232" font-size="14" text-anchor="middle" fill="#5c6a80">128 位装 4 个 int32；AVX2 装 8 个，AVX-512 装 16 个</text><text x="320" y="256" font-size="14" text-anchor="middle" fill="#8a4308">movaps 要 16 字节对齐，vmovdqa 要 32 字节</text><text x="320" y="278" font-size="14" text-anchor="middle" fill="#5c6a80">收尾时把四箱倒回一个标量，叫横向求和</text></svg>`, caption: `标量四趟，SIMD 一趟；箱子之间不会互相进位，末尾要自己倒出来。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为 SIMD 一定快。数据量小、要收尾、地址不对齐，三条凑齐可能比标量还慢。`,
          `movaps 用在栈上临时数组。编译器按 16 对齐分配才安全，自己拿 char 数组硬转就崩。`,
          `只做加法忘了横向求和。结果是四个部分和，末尾取最低 lane 得到一个错答案。`,
          `混用 SSE 与 AVX 不收尾。从 AVX 代码回到旧 SSE 代码时出现性能断崖，不崩却更难受。`,
          `按浮点解释整数。paddd 与 addps 位模式不同，数值看起来完全不合理。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个求 16 个 int32 和的函数：标量版与 SSE 版各一份，输入相同，比较结果。`,
          `把 movaps 换成 movups，构造一个未对齐指针，记录哪一种崩、崩在哪条指令。`,
          `给一个 int32 数组每个元素乘 3，用打包乘法与移位加法各写一版，说明限制。`,
          `看一段循环的优化报告，确认它有没有被向量化，找出阻止它的那一行。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：SIMD 是把数据装成一车多箱，一条指令对每箱各做一次；装车前看对齐，收车后别忘横向求和。` }
      ]
    },
    {
      id: `amx04`,
      title: `第 4 课 · 缓存：缓存命中`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：弄懂 CPU 为什么按行搬数据、L1 到内存各差多少周期，以及局部性怎么让同一段代码快出几倍。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `缓存像书架最常用的那一层：最常翻的几本放手边，次常用的放隔壁柜子，剩下在仓库。CPU 取内存不是拿一个字节，是按行搬，一行 64 字节；你读一个 int，整行一起上楼。所以「读过的附近马上再读」几乎不要钱，这叫空间局部性；「刚读过的马上再读」也便宜，这叫时间局部性。` },
        { t: `p`, text: `一层一层看代价：L1 每核三四十 KB，取一次四五个周期；L2 一兆上下，十几周期；L3 几 MB 共享，几十周期；到内存两百周期往上。差一个数量级，程序快慢常常不取决于指令数，而取决于这一步的数据是在哪一层拿到的。` },
        { t: `p`, text: `缓存按组划分，每个地址固定映射到某一组。两个常用地址恰好落在同一组，就会互相把对方踢出去，叫冲突未命中；这就是为什么把数组补齐到 2 的幂有时反而变慢。容量不够导致的未命中靠分块缓解，把大矩阵切成能装进 L1 的小块再算。` },
        { t: `p`, text: `预取器盯着访问步长，发现你按固定间隔走，就提前把下一行搬上来。顺序扫描几乎白拿这个好处，随机跳指针的链表就吃不到。手写汇编时可以插 prefetcht0，但那是在量过之后才做的事，不是默认动作。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把二维数组的遍历顺序改一行，用秒表量出几倍差距。`,
          `用性能工具的缓存事件看一段循环的未命中率，判断它卡在哪一层。`,
          `把一个大矩阵切成 32 乘 32 的小块，让每块在 L1 里算完再换下一块。`,
          `给链表与数组各写一版同样的求和，比较相同元素个数差多少时间。`
        ]},
        { t: `h2`, text: `演示：只换循环顺序，快慢差几倍` },
        { t: `p`, text: `两段只换了循环顺序。第一段最内层是 k，读 b[k][j] 时每一步 k 加一，地址跨 512 个 double，等于每一步都换一行。` },
        { t: `code`, lang: `c`, code: `#define N 512\nvoid col_major(double a[N][N], double b[N][N], double c[N][N]) {\n  for (int i = 0; i < N; i++)\n    for (int j = 0; j < N; j++) {\n      double s = 0;\n      for (int k = 0; k < N; k++)\n        s += a[i][k] * b[k][j];   /* b 每步跨一整行 */\n      c[i][j] = s;\n    }\n}` },
        { t: `p`, text: `第二段把 j 放到最内层：a[i][k] 一次取好，b[k][j] 与 c[i][j] 都沿着一行往下走，一步一个元素，装进来的一行被用满 16 个 double。` },
        { t: `code`, lang: `c`, code: `#define N 512\nvoid row_friendly(double a[N][N], double b[N][N], double c[N][N]) {\n  for (int i = 0; i < N; i++)\n    for (int k = 0; k < N; k++) {\n      double r = a[i][k];\n      for (int j = 0; j < N; j++)\n        c[i][j] += r * b[k][j];  /* 三个数组都沿着行走 */\n    }\n}` },
        { t: `p`, text: `512 阶时两者结果完全相同，耗时能差几倍，缓存小的机器上差距更大。编译器不能替你改：浮点加法顺序一动结果就可能变，循环顺序必须自己写对。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">取一个字节，电梯搬一整行</text><rect x="40" y="58" width="250" height="40" rx="9" fill="#2456b8"/><text x="165" y="84" font-size="14" text-anchor="middle" fill="#ffffff">L1 三四十 KB，四五个周期</text><rect x="65" y="104" width="200" height="40" rx="9" fill="#3d6fc4"/><text x="165" y="130" font-size="14" text-anchor="middle" fill="#ffffff">L2 一兆，十几周期</text><rect x="90" y="150" width="150" height="40" rx="9" fill="#6a90cf"/><text x="165" y="176" font-size="14" text-anchor="middle" fill="#1a2233">L3 共享，几十周期</text><rect x="115" y="196" width="100" height="40" rx="9" fill="#9fb4d4"/><text x="165" y="222" font-size="14" text-anchor="middle" fill="#1a2233">内存两百周期</text><rect x="320" y="58" width="288" height="152" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="464" y="82" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">一行 64 字节</text><text x="464" y="106" font-size="14" text-anchor="middle" fill="#5c6a80">取 a[0] 一个 int</text><text x="464" y="128" font-size="14" text-anchor="middle" fill="#5c6a80">整行 a[0] 到 a[15] 一起进 L1</text><text x="464" y="150" font-size="14" text-anchor="middle" fill="#2f7d4f">接着取 a[1]，命中</text><text x="464" y="172" font-size="14" text-anchor="middle" fill="#8a4308">走到 a[16] 才再搬一行</text><text x="464" y="194" font-size="14" text-anchor="middle" fill="#5c6a80">未命中就整行换上</text><text x="320" y="240" font-size="14" text-anchor="middle" fill="#5c6a80">顺序访问一行一行走，随机访问每一步都可能换行</text><text x="320" y="264" font-size="14" text-anchor="middle" fill="#8a4308">两个热点地址落在同一组会互相踢出，叫冲突未命中</text><text x="320" y="286" font-size="14" text-anchor="middle" fill="#5c6a80">预取器看连续步长，提前把下一行搬上来</text></svg>`, caption: `按行换入，所以「用满这一行」比「少几条指令」更值钱。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为缓存按字节换入。实际是 64 字节整行，跨行访问等于每一步都在搬新数据。`,
          `按 2 的幂分配大数组又不留空隙。两个热点数组映射到同一组，互相踢，越优化越慢。`,
          `结构体数组只读一个字段却搬进整行，剩下的字节全白搬，该改成按字段分列。`,
          `盯着指令数判断快慢。少几条指令但每次跨行，实际更慢。`,
          `在链表上做预取。下一个地址要等上一节点解出来才知道，预取器和人都猜不到。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写同一道矩阵乘的两种循环顺序，各跑三次取中位数，把耗时与未命中率一起记下来。`,
          `构造两个相距 4 KB 倍数的数组，让它们争同一组缓存，量出与相邻分配时的差距。`,
          `把一个结构体数组改成按字段分列的布局，重跑求和，算清每行原来浪费多少字节。`,
          `用性能工具列出未命中最多的一行源码，判断它属于容量、冲突还是首次访问。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：CPU 按 64 字节一行搬数据，命中就在手边；让下一次访问落在这行里，比少写几条指令更划算。` }
      ]
    },
    {
      id: `amx05`,
      title: `第 5 课 · 流水线：分支预测的代价`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把流水线想成高速公路，弄清分支猜错要付多少拍，以及依赖链为什么让同一条路上的车只能排队。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `流水线像高速公路：每条指令不独占 CPU，而是被拆成取指、译码、执行、访存、写回五段。前一条还在写回，后一条已经在执行，路上同时有好几辆车各占一段，理想情况每拍完成一条。` },
        { t: `p`, text: `遇到条件跳转，公路岔成两条，CPU 不等你算完就按预测器的方向先开。猜对什么也不发生；猜错要把已进站的车全部作废，从正确方向重新取指，代价十几到二十拍。预测器靠历史学习，循环条件这种千次同向的分支几乎全中；真正贵的是随输入变化的分支，比如按字符分派。` },
        { t: `p`, text: `还有一条与分支无关的限制：依赖链。add 的结果要到下一拍才可用，下一条 add 若要用它只能等，这叫延迟。四条互相独立的 add 可以在不同端口上并行，一拍出四条，这叫吞吐。同一段代码写成一条长链还是四条短链，理论差距就是四倍，实际会被访存和取指拉回一些。` },
        { t: `p`, text: `乱序执行把互不相关的指令提到前面填满空档，但它只改顺序不改结果，骗不过依赖链。编译器也知道这件事，所以会展开循环、用多个累加器拆链；你手写热点时可以照着做同一件事。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把一段求和改成四个累加器，量出加速比，确认瓶颈是不是依赖链。`,
          `用条件传送改写按条件选最大值的分支，比较随机输入下的耗时。`,
          `在性能工具里看分支未命中率，判断热点是被预测器坑还是被访存坑。`,
          `读编译器生成的循环，数出它已经把链拆成了几路。`
        ]},
        { t: `h2`, text: `演示：一条长链与四条短链` },
        { t: `p`, text: `下面这段循环跑一百万次，体内四条 add 全部串在 rax 上：第二条要等第一条的结果，四条就是四拍的延迟，跑多少遍都一样。` },
        { t: `code`, lang: `asm`, code: `    .globl  chain\n    .text\nchain:\n    movl    $1000000, %ecx\n    xorq    %rax, %rax\n.Lloop:\n    addq    $1, %rax        # 四条挤在同一条链上\n    addq    $1, %rax\n    addq    $1, %rax\n    addq    $1, %rax\n    decl    %ecx\n    jne     .Lloop\n    ret` },
        { t: `p`, text: `换成四只不同的寄存器，四条链互相独立，端口够用就能一拍发出四条，最后取一次和。结果同样是四百万，耗时明显不同。` },
        { t: `code`, lang: `asm`, code: `    .globl  parallel\n    .text\nparallel:\n    movl    $1000000, %ecx\n    xorq    %rax, %rax\n    xorq    %rdx, %rdx\n.Lloop:\n    addq    $1, %rax        # 四条各走各的\n    addq    $1, %rdx\n    addq    $1, %rsi\n    addq    $1, %rdi\n    decl    %ecx\n    jne     .Lloop\n    addq    %rdx, %rax\n    addq    %rsi, %rax\n    addq    %rdi, %rax\n    ret` },
        { t: `p`, text: `预期：两个函数返回的都是 4000000；在现代核上第二段通常快两到三倍，拿不到四倍是因为前端每拍能取的指令数有限。循环末尾的分支只在一百万次结束时猜错一次，代价可以忽略。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">猜错方向，整段路要清空</text><rect x="36" y="64" width="96" height="40" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="84" y="90" font-size="15" text-anchor="middle" fill="#1a2233">取指</text><rect x="146" y="64" width="96" height="40" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="194" y="90" font-size="15" text-anchor="middle" fill="#1a2233">译码</text><rect x="256" y="64" width="96" height="40" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="304" y="90" font-size="15" text-anchor="middle" fill="#1a2233">执行</text><rect x="366" y="64" width="96" height="40" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="414" y="90" font-size="15" text-anchor="middle" fill="#1a2233">访存</text><rect x="476" y="64" width="96" height="40" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="524" y="90" font-size="15" text-anchor="middle" fill="#1a2233">写回</text><text x="320" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">理想情况每拍推进一格，一趟接一趟</text><rect x="36" y="140" width="196" height="56" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="134" y="163" font-size="14" text-anchor="middle" fill="#1a2233">cmp 加条件跳转</text><text x="134" y="184" font-size="14" text-anchor="middle" fill="#8a4308">先猜一个方向就开</text><path d="M234 152H306" stroke="#2f7d4f" stroke-width="3"/><polygon points="310,152 300,146 300,158" fill="#2f7d4f"/><path d="M234 194H306" stroke="#8a4308" stroke-width="3"/><polygon points="310,194 300,188 300,200" fill="#8a4308"/><rect x="314" y="132" width="286" height="40" rx="8" fill="#2f7d4f"/><text x="457" y="158" font-size="14" text-anchor="middle" fill="#ffffff">猜对：顺路继续，几乎不要钱</text><rect x="314" y="180" width="286" height="40" rx="8" fill="#8a4308"/><text x="457" y="206" font-size="14" text-anchor="middle" fill="#ffffff">猜错：作废重取，十五到二十拍</text><text x="320" y="244" font-size="14" text-anchor="middle" fill="#5c6a80">预测器按历史学习，循环末尾那一次猜错几乎必然发生</text><text x="320" y="268" font-size="14" text-anchor="middle" fill="#5c6a80">乱序能提独立指令，依赖链只能排队；拆链比换分支更管用</text></svg>`, caption: `每拍推进一格，猜错就清空；依赖链是另一条单独的队列。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为指令数少就快。一条长依赖链上的十次加法，可能比三十条独立指令还慢。`,
          `用条件传送处理有副作用的表达式。两个分支都会算，除零或越界读照样发生。`,
          `循环展开八路却只留一个累加器，展开完还是同一条链。`,
          `看静态代码猜预测结果。预测器看运行历史，得用计数器量。`,
          `在热点里用分支处理罕见情况。把罕见路径挪出主循环，主路径才顺。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写同一段循环的两版，一个单累加器一个四累加器，各跑三次，把耗时记下来。`,
          `找一个按字符分派的函数，改成查表实现，比较随机输入下的分支未命中数。`,
          `把一个条件选值的分支换条件传送写法，构造可预测与随机两种输入各测一次。`,
          `用反汇编看编译器展开后的循环，数清它用了几只累加寄存器。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：流水线靠猜，猜错清空十几拍；乱序能填空档却拆不开依赖链，想快就把链拆短。` }
      ]
    },
    {
      id: `amx06`,
      title: `第 6 课 · 性能：手写热点的步骤`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把调优当成一套固定工序——基准、采样、读计数、只改一处、复测，并学会用加速比说话。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `调优像修车：先听异响定位到哪个轮子，再决定换什么，别一上来就换发动机。顺序是固定的：先有能重复的基准，再用采样找到热点，读计数说明它卡在哪，只改一处，最后用同一套基准复测。跳步的代价是归因失败——改了五处快两倍，却不知道哪一处有用，下次照样不会。` },
        { t: `p`, text: `基准要满足三条：同一份输入、预热过、跑多次取最小值或中位数。最小值最接近这台机器没被打扰时的水平，中位数能看出抖动。单次跑出来的数字会被页错误、后台进程和缓存冷启动一起搅乱，拿它当基线，后面全是噪声。` },
        { t: `p`, text: `采样工具每隔一小段时间中断一次，记下当前指令地址，累计成直方图，火焰图的横条宽度就是占比。它开销小，适合先看全局。计数工具则直接读硬件计数器：周期数、指令数、缓存未命中、分支未命中。两者合起来回答两个问题：哪段代码占时间，它为什么占。` },
        { t: `p`, text: `拿到数字先算 IPC：指令数除以周期数。IPC 高说明前端喂得饱，瓶颈在访存或分支；IPC 低说明在等，去看未命中率与停顿原因。改完一处再量，加速比等于旧时间除以新时间；没超过噪声就回退，别留着看起来更优雅的改动。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `给一个命令行程序建基准，稳定复现「慢」这个现象。`,
          `从火焰图里挑出占一半时间的那个函数，而不是靠猜。`,
          `用周期数与指令数算出 IPC，判断该往访存还是往分支上查。`,
          `在报告里写出加速比与回归结果，让别人能复跑。`
        ]},
        { t: `h2`, text: `演示：一条完整的测量链` },
        { t: `p`, text: `先是命令序列。stat 负责读计数，重复几次取稳定值；record 与 report 负责采样，找出占比最高的几个函数。` },
        { t: `code`, lang: `sh`, code: `# 固定输入，跑 5 轮看计数波动\nperf stat -r 5 -e cycles,instructions,cache-misses ./app input.txt\n# 采样调用栈，找热点函数\nperf record -g ./app input.txt\nperf report --stdio | head -20` },
        { t: `p`, text: `这些命令要在装了 perf 的 Linux 上跑；本机没有 perf，所以只写清预期输出：stat 会给 cycles、instructions、cache-misses 三行，report 第一屏通常是那个占了一半以上时间的函数。` },
        { t: `p`, text: `定位到热点后，先把基准写成能重复调用的函数。下面这段只量时间，输出中位数与最小值两个加速比；old 与 new 暂时是同一个实现，结果接近 1，换成真实两版才有意义。` },
        { t: `code`, lang: `python`, code: `import time, statistics\n\ndef bench(fn, n=7):\n    ts = []\n    for _ in range(n):\n        t = time.perf_counter(); fn(); ts.append(time.perf_counter() - t)\n    return min(ts), statistics.median(ts)\n\ndef old(): sum(range(1000000))\ndef new(): sum(range(1000000))\nb = bench(old); c = bench(new)\nprint(round(b[1] / c[1], 2), round(b[0] / c[0], 2))` },
        { t: `p`, text: `本机 python3 可直接跑，结果每次略有波动，这正是要取多次最小值的原因。把 new 换成优化版，比值大于 1 才算变快；小于 1 就回退并记录，不要靠感觉。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="244" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一轮调优就是这五步，走完再决定下一轮</text><rect x="28" y="70" width="104" height="56" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="80" y="104" font-size="15" text-anchor="middle" fill="#1a2233">基准</text><rect x="148" y="70" width="104" height="56" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="200" y="104" font-size="15" text-anchor="middle" fill="#1a2233">剖面</text><rect x="268" y="70" width="104" height="56" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="104" font-size="15" text-anchor="middle" fill="#1a2233">读计数</text><rect x="388" y="70" width="104" height="56" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="440" y="104" font-size="15" text-anchor="middle" fill="#1a2233">改一处</text><rect x="508" y="70" width="104" height="56" rx="9" fill="#2456b8"/><text x="560" y="104" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">复测</text><path d="M132 98H144M252 98H264M372 98H384M492 98H504" stroke="#2456b8" stroke-width="3"/><polygon points="146,98 136,92 136,104" fill="#2456b8"/><polygon points="266,98 256,92 256,104" fill="#2456b8"/><polygon points="386,98 376,92 376,104" fill="#2456b8"/><polygon points="506,98 496,92 496,104" fill="#2456b8"/><path d="M560 126V152H80V126" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="6 5" fill="none"/><polygon points="80,124 74,136 86,136" fill="#8a4308"/><text x="320" y="172" font-size="14" text-anchor="middle" fill="#8a4308">没达标就回到基准，再来一轮</text><text x="320" y="204" font-size="14" text-anchor="middle" fill="#5c6a80">加速比 = 旧时间除以新时间；一次只改一处才归因得清</text><text x="320" y="232" font-size="14" text-anchor="middle" fill="#5c6a80">复测要跑同一套输入，确认没有把别处拖慢</text></svg>`, caption: `五步一轮，虚线是回环；加速比是唯一能写进报告的结论。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `拿一次计时当结论。首次运行含页错误与缓存冷启动，数字偏大，加速比被吹高。`,
          `同时改三处再比较。快了不知道是谁的功劳，慢了也不知道回退哪一处。`,
          `新旧版本用不同输入。工作集变了，缓存行为跟着变，比出来的不是算法差异。`,
          `只看平均耗时。偶尔一次卡顿在平均值里被抹平，用户仍然能感觉到。`,
          `优化没被验证就留在代码里。多出来的复杂度没换来数字，是纯负债。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给一段真实程序建基准：固定输入、预热一轮、跑七次，记下最小值与中位数。`,
          `用采样工具找出占比前三的函数，画出调用关系，指出最该动的一个。`,
          `对那个热点只改一处，算出加速比，再跑基准确认别处没变慢。`,
          `写一页记录：改动前后指令数、周期数、未命中率各是多少，结论是什么。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：先量后改，一次只动一处；没有基线的加速比不算成绩，没有复测的优化不算完成。` }
      ]
    },
  ],
};
