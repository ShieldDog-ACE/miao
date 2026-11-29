/* 喵站 · 汇编掌握 正文分部 p2：第 7–12 课
 *
 * 导出 window.MIAO_ASMM_P2 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 本机没有汇编运行时，寄存器与栈的变化都按指令语义推算，未声称实跑。 */
window.MIAO_ASMM_P2 = {
  chapters: [
    {
      id: `amm07`,
      title: `第 7 课 · 栈：栈操作`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看清 push 与 pop 怎样改 rsp 和内存，明白栈为什么向下长，并记住进入函数时 16 字节对齐这条硬规矩。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `栈是一叠盘子，rsp 始终指着最上面那一只。push 先把 rsp 减 8，再把值放到新位置；pop 先把值读出来，再把 rsp 加 8。因为栈向低地址生长，栈顶的数字反而比栈底小，「往上压」在地址上是往下走。函数进来时 rsp 指着返回地址，push 一次就往下挪一格，pop 回去的时候栈恢复原样。栈里没有类型，只有字节，怎么解释由指令决定。` },
        { t: `p`, text: `64 位下几乎只用 8 字节一步的 pushq 与 popq。rsp 还必须保持 16 字节对齐，因为 SSE 的 movaps 一类指令要求操作数落在 16 的倍数上。规矩是：调用前 rsp 是 16 的倍数，call 压入 8 字节返回地址，所以被调函数刚进来时 rsp 是 8 mod 16。函数里 sub $8 或 push 一只寄存器，正好把它补回 0 mod 16。` },
        { t: `p`, text: `栈也常被当草稿纸：subq $32, %rsp 开一块局部空间，用完 addq $32, %rsp 还回去。rsp 往下 128 字节是红色区域，叶子函数可以直接往里写；一旦调用别的函数，那块区域可能被覆盖，信号处理里更不能依赖。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `临时保存一只寄存器：push 进去，用完 pop 回来，不占全局位置。`,
          `给局部数组开空间：一条 sub 就拿到一块连续内存。`,
          `递归函数靠栈保存每一层的中间值与返回地址。`,
          `调函数前把栈对齐到 16 字节，避免 movaps 触发段错误。`
        ]},
        { t: `h2`, text: `演示 1 · push 与 pop 改的是 rsp 和内存` },
        { t: `p`, text: `下面这段先记下进来时的栈顶，压两个值再弹回来，最后比较 rsp 有没有归位。两个弹出值的顺序正好说明后进先出。` },
        { t: `code`, lang: `asm`, code: `    .globl  stack_demo\n    .text\nstack_demo:\n    movq    %rsp, %rax       # 记下原栈顶\n    pushq   $0x11\n    pushq   $0x22\n    popq    %rcx             # rcx = 0x22，后进先出\n    popq    %rdx             # rdx = 0x11\n    cmpq    %rax, %rsp       # 归位则 ZF=1\n    sete    %sil\n    ret` },
        { t: `p`, text: `返回时 rsp 回到进来时的位置，ZF 是 1；rcx 是 0x22，rdx 是 0x11。若把两条 pop 的顺序写反，两只寄存器的值就被对调，函数返回后调用方拿到的参数全乱。` },
        { t: `h2`, text: `演示 2 · 对齐决定会不会崩` },
        { t: `p`, text: `被调函数入口处 rsp 是 8 mod 16，想调别人就得先补齐。push 一只寄存器是最省事的补法，下面的开场把栈拉回 16 的倍数再 call。` },
        { t: `code`, lang: `asm`, code: `    .globl  aligned_call\n    .text\naligned_call:\n    pushq   %rbp             # 进来时 rsp = 8 mod 16\n    movq    %rsp, %rbp       # 现在 rsp = 0 mod 16\n    subq    $16, %rsp        # 仍然对齐\n    call    helper           # 调用时栈是 16 的倍数\n    leave\n    ret\nhelper:\n    ret` },
        { t: `p`, text: `push 把 8 mod 16 变成 0 mod 16，sub 16 不改变余数，于是 call 时栈满足要求。少这一下，helper 里一条 movaps 就可能让程序收到 SIGSEGV，而报错位置看起来和调用处毫无关系。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="40" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">栈往低处长，rsp 只认最上面那只盘子</text><rect x="60" y="64" width="210" height="34" rx="6" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="165" y="86" font-size="15" text-anchor="middle" fill="#1a2233">返回地址</text><text x="278" y="86" font-size="14" fill="#5c6a80">0x7ffd1008</text><rect x="60" y="104" width="210" height="34" rx="6" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="165" y="126" font-size="15" text-anchor="middle" fill="#1a2233">旧 rbp</text><text x="278" y="126" font-size="14" fill="#5c6a80">0x7ffd1000</text><rect x="60" y="144" width="210" height="34" rx="6" fill="#2456b8"/><text x="165" y="166" font-size="15" text-anchor="middle" fill="#ffffff">局部变量</text><text x="278" y="166" font-size="14" fill="#5c6a80">0x7ffd0ff8</text><rect x="60" y="184" width="210" height="34" rx="6" fill="#eef3fb" stroke="#5c6a80" stroke-width="2"/><text x="165" y="206" font-size="15" text-anchor="middle" fill="#5c6a80">空闲区</text><text x="278" y="206" font-size="14" fill="#5c6a80">0x7ffd0ff0</text><path d="M34 201H56" stroke="#8a4308" stroke-width="3"/><polygon points="58,201 48,195 48,207" fill="#8a4308"/><text x="34" y="190" font-size="14" fill="#8a4308">rsp</text><text x="360" y="90" font-size="14" fill="#5c6a80">push：先减 rsp 8</text><text x="360" y="116" font-size="14" fill="#5c6a80">再往新栈顶写值</text><text x="360" y="152" font-size="14" fill="#5c6a80">pop 反过来：先读值</text><text x="360" y="178" font-size="14" fill="#5c6a80">再把 rsp 加 8</text><text x="320" y="250" font-size="14" text-anchor="middle" fill="#5c6a80">进入函数时 rsp 常为 8 mod 16</text><text x="320" y="276" font-size="14" text-anchor="middle" fill="#8a4308">调用前必须让 rsp 是 16 的倍数</text></svg>`, caption: `push 与 pop 各改一格；栈顶地址比栈底小，这就是「向下长」。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `push 与 pop 的顺序写反，两只寄存器的值被对调，参数与返回值全乱。`,
          `sub 开了局部空间却忘了 add 回去，ret 弹出的是局部变量，跳到野地址。`,
          `调用前没对齐，被调函数里 movaps 触发 SIGSEGV，报错位置和调用处看不出关系。`,
          `以为 push 会清空原寄存器。它只是复制到栈，原抽屉里的值还在。`,
          `依赖 128 字节红色区域又调了别的函数，草稿纸被覆盖，局部值莫名改变。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个函数用 push/pop 交换 rdi 与 rsi，再从 C 里调用，验证两个参数的位置有没有换。`,
          `用 sub/add 开 32 字节局部空间，往里写四个 long 再读回，确认每个值的偏移。`,
          `画出进入函数到 ret 之间 rsp 的每一格变化，标出哪一步完成了 16 字节对齐。`,
          `故意去掉对齐那一步，说明在什么情况下会崩、收到的信号是什么。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：栈是叠盘子，push 先减 rsp 再写值，pop 先读值再加 rsp；调用前把栈对齐到 16 的倍数。` }
      ]
    },
    {
      id: `amm08`,
      title: `第 8 课 · 函数：函数调用`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看清 call 与 ret 对栈做了什么，会读标准栈帧那条 rbp 链，并能用 leave 正确收尾。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `call 干两件事：把「下一条指令的地址」压进栈，然后跳到目标。ret 只干一件：从栈顶弹出 8 字节当地址，跳过去。函数能回来，全靠栈里保存的那一个返回地址。中途多 push 了东西却没收干净，或者 sub 的空间没还，ret 就会弹到别处，程序直接崩，报错常常只有一句段错误。` },
        { t: `p`, text: `栈帧是函数给自己划的一块地。标准开场是 push %rbp; mov %rsp, %rbp; sub $N, %rsp：先保存调用者的 rbp，再把 rbp 定在当前位置当锚点，最后往下开局部空间。有了 rbp，局部变量用 -8(%rbp) 这类固定偏移访问，中途 rsp 怎么动都不影响。收尾用 leave，它等于 mov %rbp, %rsp 加 pop %rbp，再 ret。` },
        { t: `p`, text: `帧链是一条链表：每个 rbp 指向上一层保存的 rbp，顺着走就能回到调用者，再往上回到更上一层。调试器的 backtrace 就是沿这条链读出来的。编译器加上省略帧指针的选项之后链会断，回溯得靠额外的展开信息。自己写汇编时保留 rbp 当锚点，读起来会轻松很多。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写递归函数：每层一个栈帧，各自保存参数与返回地址。`,
          `在调试器里 backtrace，顺着 rbp 链一次看完整条调用路径。`,
          `写一个转发函数：接住参数、call 目标、把返回值原样带回去。`,
          `给局部数组开空间，用 rbp 负偏移寻址，不担心中途 push。`
        ]},
        { t: `h2`, text: `演示 1 · call 与 ret 的账` },
        { t: `p`, text: `调用方先把参数放进 rdi，再 call。call 压入返回地址，被调函数算完用 ret 弹回那个地址，执行正好接在 call 的下一行。` },
        { t: `code`, lang: `asm`, code: `    .globl  caller_demo\n    .text\ncaller_demo:\n    movq    $7, %rdi\n    call    add_one          # 压返回地址，跳过去\n    addq    $10, %rax        # 回来后从这里继续\n    ret\nadd_one:\n    leaq    1(%rdi), %rax\n    ret                      # 弹出返回地址，跳回去` },
        { t: `p`, text: `call 时栈顶多出 add_one 返回后那一行的地址；ret 把它弹出来，rip 落回 addq。返回值是 8，再加 10 得 18。把 add_one 里的 ret 删掉，执行会滑进后面的数据或下一个函数，结果完全不可预测。` },
        { t: `h2`, text: `演示 2 · 标准栈帧` },
        { t: `p`, text: `参数先存进自己的局部格，之后无论中间怎么 push，都能按固定偏移找回来；收尾用 leave 一次把 rsp 与 rbp 都还原。` },
        { t: `code`, lang: `asm`, code: `    .globl  frame_demo\n    .text\nframe_demo:\n    pushq   %rbp\n    movq    %rsp, %rbp\n    subq    $16, %rsp\n    movq    %rdi, -8(%rbp)    # 参数存进局部格\n    movq    -8(%rbp), %rax\n    addq    $1, %rax\n    leave                     # rsp 回到 rbp，弹出旧 rbp\n    ret` },
        { t: `p`, text: `进来时 rdi 是参数，存到 -8(%rbp) 之后就有了固定门牌。leave 先把 rsp 拉回 rbp、弹出旧 rbp，ret 再弹返回地址，两层各归各位。函数返回 rdi 加 1，栈也回到调用前的位置。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><rect x="16" y="16" width="608" height="288" rx="16" fill="#eef3fb"/><text x="320" y="40" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一个栈帧的四层，两条指针各管一段</text><rect x="80" y="70" width="210" height="40" rx="6" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="185" y="96" font-size="15" text-anchor="middle" fill="#1a2233">返回地址</text><text x="298" y="96" font-size="14" fill="#5c6a80">call 压入</text><rect x="80" y="116" width="210" height="40" rx="6" fill="#e6eefc" stroke="#2456b8" stroke-width="2"/><text x="185" y="142" font-size="15" text-anchor="middle" fill="#1a2233">旧 rbp</text><text x="298" y="142" font-size="14" fill="#5c6a80">push 保存</text><rect x="80" y="162" width="210" height="40" rx="6" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="185" y="188" font-size="15" text-anchor="middle" fill="#1a2233">局部变量 -8</text><text x="298" y="188" font-size="14" fill="#5c6a80">rbp 负偏移</text><rect x="80" y="208" width="210" height="40" rx="6" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="185" y="234" font-size="15" text-anchor="middle" fill="#1a2233">局部变量 -16</text><text x="298" y="234" font-size="14" fill="#5c6a80">rbp 负偏移</text><path d="M44 136H76" stroke="#8a4308" stroke-width="3"/><polygon points="78,136 68,130 68,142" fill="#8a4308"/><text x="28" y="124" font-size="14" fill="#8a4308">rbp</text><path d="M44 228H76" stroke="#2456b8" stroke-width="3"/><polygon points="78,228 68,222 68,234" fill="#2456b8"/><text x="28" y="216" font-size="14" fill="#2456b8">rsp</text><text x="390" y="94" font-size="14" fill="#5c6a80">高地址在上</text><text x="390" y="122" font-size="14" fill="#5c6a80">rbp 当锚点不动</text><text x="390" y="150" font-size="14" fill="#5c6a80">rsp 随 push 往下走</text><text x="390" y="178" font-size="14" fill="#8a4308">leave 拉回 rsp 弹旧 rbp</text><text x="320" y="278" font-size="14" text-anchor="middle" fill="#5c6a80">局部变量用 rbp 负偏移，返回地址与旧 rbp 在 rbp 正方向</text><text x="320" y="302" font-size="14" text-anchor="middle" fill="#8a4308">ret 只认栈顶那 8 字节，栈没摆对就跳到野地址</text></svg>`, caption: `rbp 定住地址，rsp 管到哪一层；leave 与 ret 各收一半。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `call 之后又手动改 rsp，ret 弹不到返回地址；函数里再调别人时最容易把偏移算错。`,
          `忘写 leave 直接 ret，rsp 停在局部空间里，ret 把局部变量当地址。`,
          `把 rbp 当通用寄存器省着用，又想保留帧链，这两件事不能同时成立。`,
          `以为 ret 会清掉参数区。它只弹 8 字节，栈上参数要调用方自己收。`,
          `递归没有终止条件，每层一个栈帧，很快撞到栈边界，收到段错误。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写两层调用：主函数调 a，a 调 b，用调试器 backtrace，把每一层的返回地址抄下来。`,
          `把演示 2 的 leave 换成 mov 与 pop 两条，确认结果是否一致。`,
          `写一个递归求阶乘的函数，画出 n 等于 3 时栈上同时存在的三个栈帧。`,
          `去掉帧指针、只用 rsp 偏移重写演示 2，说明哪种写法在中间 push 之后仍然安全。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：call 压返回地址，ret 弹它；push rbp 加 mov 定住锚点，leave 与 ret 各收一半，栈摆对了函数才回得来。` }
      ]
    },
    {
      id: `amm09`,
      title: `第 9 课 · 调用约定：参数放在哪`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：记住 System V AMD64 的六个整数参数寄存器、返回值寄存器、保存责任，以及第七个参数从栈上哪里取。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `调用约定是一套交接班的手势：调用方把参数放进约定的抽屉，被调方从同样的抽屉取。System V AMD64 规定前六个整数或指针参数依次放 rdi、rsi、rdx、rcx、r8、r9；浮点参数走 xmm0 到 xmm7；返回值放 rax。两边都照这套动作，哪怕一个用 C 写、一个用汇编写，也能直接接上。` },
        { t: `p`, text: `保存责任照旧：rax、rcx、rdx、rsi、rdi、r8 到 r11 归调用方，被调方可以随便改；rbx、rbp、r12 到 r15 归被调方，要用就先存后还。栈上的参数在进入函数后位于 8(%rbp)、16(%rbp)……因为返回地址与旧 rbp 各占 8 字节。参数超过六个时顺序别记反：最后一个参数最先压，第七个参数离返回地址最近。` },
        { t: `p`, text: `还有两条容易漏的规矩。调用前 rsp 必须是 16 的倍数，上一课已经看过它是硬要求；变参函数还要把 al 设成用到的向量寄存器个数，printf 这类函数靠它决定去读几个 xmm。返回值只有 rax 一个，想返回两个值就塞进 rax 与 rdx，或者让调用方传指针进来写。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `从 C 调汇编函数：按 rdi、rsi 传参，rax 收结果，不需要任何包装。`,
          `用汇编调 printf：参数按序放寄存器，al 清零，栈先对齐。`,
          `写交换函数：两个指针进 rdi 与 rsi，直接改调用方的内存。`,
          `读编译器输出：一眼看出每个参数落在哪个抽屉，栈上还剩几个。`
        ]},
        { t: `h2`, text: `演示 1 · 六个参数全在寄存器里` },
        { t: `p`, text: `六个 long 相加，一个参数一只抽屉，正好用满前六个。这个函数不碰栈，也不保存任何寄存器，因为它只动调用方保存的那几只。` },
        { t: `code`, lang: `asm`, code: `    .globl  sum6\n    .text\nsum6:\n    movq    %rdi, %rax\n    addq    %rsi, %rax\n    addq    %rdx, %rax\n    addq    %rcx, %rax\n    addq    %r8, %rax\n    addq    %r9, %rax\n    ret` },
        { t: `p`, text: `从 C 里按 sum6(1,2,3,4,5,6) 调用，返回值是 21。参数顺序就是寄存器顺序，中间任何一只写错，和会错但程序不报错，这类错只能靠对答案发现。` },
        { t: `h2`, text: `演示 2 · 第七个参数在栈上` },
        { t: `p`, text: `超过六个的参数回到栈上。进函数时 rsp 指着返回地址，第七个参数就在它上面 8 字节处，所以用 8(%rsp) 直接取。` },
        { t: `code`, lang: `asm`, code: `    .globl  sum7\n    .text\nsum7:\n    movq    %rdi, %rax\n    addq    %rsi, %rax\n    addq    %rdx, %rax\n    addq    %rcx, %rax\n    addq    %r8, %rax\n    addq    %r9, %rax\n    addq    8(%rsp), %rax    # 第七个参数在返回地址之上\n    ret` },
        { t: `p`, text: `如果函数开头 push 了 rbp，rsp 又往下挪了 8，第七个参数的偏移就变成 16(%rbp)。偏移算错一个槽，加进去的是返回地址，结果离谱却不会报错。把参数从右往左压栈的顺序也记牢，否则第七与第八会互换。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">六个抽屉，按顺序装参数</text><rect x="50" y="80" width="80" height="50" rx="8" fill="#2456b8"/><text x="90" y="112" font-size="16" font-weight="700" text-anchor="middle" fill="#ffffff">rdi</text><text x="90" y="152" font-size="14" text-anchor="middle" fill="#5c6a80">第 1 个</text><rect x="142" y="80" width="80" height="50" rx="8" fill="#2456b8"/><text x="182" y="112" font-size="16" font-weight="700" text-anchor="middle" fill="#ffffff">rsi</text><text x="182" y="152" font-size="14" text-anchor="middle" fill="#5c6a80">第 2 个</text><rect x="234" y="80" width="80" height="50" rx="8" fill="#2456b8"/><text x="274" y="112" font-size="16" font-weight="700" text-anchor="middle" fill="#ffffff">rdx</text><text x="274" y="152" font-size="14" text-anchor="middle" fill="#5c6a80">第 3 个</text><rect x="326" y="80" width="80" height="50" rx="8" fill="#2456b8"/><text x="366" y="112" font-size="16" font-weight="700" text-anchor="middle" fill="#ffffff">rcx</text><text x="366" y="152" font-size="14" text-anchor="middle" fill="#5c6a80">第 4 个</text><rect x="418" y="80" width="80" height="50" rx="8" fill="#2456b8"/><text x="458" y="112" font-size="16" font-weight="700" text-anchor="middle" fill="#ffffff">r8</text><text x="458" y="152" font-size="14" text-anchor="middle" fill="#5c6a80">第 5 个</text><rect x="510" y="80" width="80" height="50" rx="8" fill="#2456b8"/><text x="550" y="112" font-size="16" font-weight="700" text-anchor="middle" fill="#ffffff">r9</text><text x="550" y="152" font-size="14" text-anchor="middle" fill="#5c6a80">第 6 个</text><rect x="50" y="176" width="150" height="44" rx="8" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="125" y="204" font-size="15" text-anchor="middle" fill="#1a2233">返回值 rax</text><text x="240" y="190" font-size="14" fill="#5c6a80">浮点参数走 xmm0 到 xmm7</text><text x="240" y="216" font-size="14" fill="#5c6a80">返回值只有 rax 一个</text><text x="320" y="252" font-size="14" text-anchor="middle" fill="#8a4308">第 7 个起从右往左压栈，进函数后在 8(%rbp)</text></svg>`, caption: `前六个参数一只抽屉一个；多出来的回栈上，越靠前越接近返回地址。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `参数寄存器顺序记串，rdx 与 rcx 对调，程序不报错但每个结果都偏。`,
          `第七个参数按 8(%rbp) 取，忘了返回地址与旧 rbp 各占一格，实际在 16(%rbp)。`,
          `函数里改了 rbx 不保存，调用方的循环变量莫名改变。`,
          `调 printf 前忘了把 al 清零，向量寄存器个数不对，输出乱码甚至崩溃。`,
          `调用前栈没对齐到 16 字节，被调函数里一条 movaps 直接段错误。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个七参数求和函数，从 C 调它，验证第七个参数确实在栈上并算出正确偏移。`,
          `把 sum6 改成也用 rbx 做累加，说明为什么必须 push 与 pop。`,
          `写一个函数返回商与余数两个值，约定一个放 rax、一个放 rdx，再从 C 里读。`,
          `编译一个带 printf 的 C 函数，对照汇编指出 al 在哪里被清零、为什么在那里。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：前六个参数进 rdi 到 r9，多出来的从右往左压栈；返回值只有 rax，对齐与保存责任两边都不能偷懒。` }
      ]
    },
    {
      id: `amm10`,
      title: `第 10 课 · 系统调用：用户态进内核`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用 syscall 从用户态进内核，记住编号放 rax、参数放哪几只寄存器，并会按返回值符号判断成功与失败。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `用户程序不能直接碰硬件，要请内核代办。系统调用就是这扇门：把调用编号放 rax，参数按顺序放 rdi、rsi、rdx、r10、r8、r9，然后执行 syscall。CPU 切到内核态，内核按编号查表，办完把结果放回 rax，再切回用户态。整个过程你只看见一条指令和一只返回寄存器，中间发生了什么由内核负责。` },
        { t: `p`, text: `参数寄存器与普通函数不同：第四个是 r10 而不是 rcx，因为 syscall 指令自己要占用 rcx 存返回地址、占用 r11 存标记。这条细节写错，第四个参数会莫名其妙变成别的东西，而程序不报错。返回值非负表示成功，常常是写入或读到的字节数；负值表示失败，绝对值就是 errno，例如 -14 对应 EFAULT。` },
        { t: `p`, text: `最常用的三个：write 编号 1，参数是文件描述符、缓冲区地址、长度；read 编号 0；exit 编号 60，参数是退出码。不依赖 libc 的程序入口是 _start，结束时用 exit 系统调用，链接时也就不需要 C 运行时。任何一次调用之后都要先看 rax 的符号，别把 -1 当成长度继续算。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个只靠系统调用的 hello：write 到标准输出，exit 返回 0。`,
          `用 read 从标准输入读一段，不经过 libc 的缓冲。`,
          `用 exit 精确控制退出码，供脚本判断成功与失败。`,
          `直接调内核取时间或改文件权限，不必再包一层库。`
        ]},
        { t: `h2`, text: `演示 1 · 最小 hello` },
        { t: `p`, text: `编号放 rax，三个参数放 rdi、rsi、rdx，syscall 一进内核就把字符串写到标准输出；接着换成 exit 的编号，进程结束。` },
        { t: `code`, lang: `asm`, code: `    .globl  _start\n    .text\n_start:\n    movq    $1, %rax         # write\n    movq    $1, %rdi         # fd = 1\n    leaq    msg(%rip), %rsi  # 缓冲区地址\n    movq    $6, %rdx         # 长度\n    syscall\n    movq    $60, %rax        # exit\n    xorq    %rdi, %rdi       # 退出码 0\n    syscall\n    .section .rodata\nmsg:    .ascii  "hello\\n"` },
        { t: `p`, text: `这段不返回，因为 exit 不会回来。用 as 与 ld 链接后运行，终端出现 hello，退出码 0。把长度改成 5，最后一个换行就留在缓冲区里没被写出去，输出会顶到下一行的提示符上。` },
        { t: `h2`, text: `演示 2 · 返回值要看符号` },
        { t: `p`, text: `故意传一个空缓冲区给 write，内核会拒绝。下面用 test 与 js 判断符号，再用 neg 把 errno 还原成正数。` },
        { t: `code`, lang: `asm`, code: `    .globl  bad_write\n    .text\nbad_write:\n    movq    $1, %rax         # write\n    movq    $1, %rdi\n    movq    $0, %rsi         # 空指针\n    movq    $4, %rdx\n    syscall                  # 失败时 rax 为负\n    testq   %rax, %rax\n    js      .Lerr\n    ret\n.Lerr:\n    negq    %rax             # 取绝对值就是 errno\n    ret` },
        { t: `p`, text: `rax 返回 -14，js 看符号位判断失败，neg 之后得到 14，可以拿去查错误表。把负数当字节数用是这类代码最常见的坑：长度变成天文数字，后面的地址计算全部越界。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="40" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一条 syscall，来回两个世界</text><rect x="50" y="80" width="170" height="120" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="135" y="108" font-size="16" font-weight="700" text-anchor="middle" fill="#1a2233">用户态</text><text x="135" y="136" font-size="14" text-anchor="middle" fill="#5c6a80">rax 放编号</text><text x="135" y="162" font-size="14" text-anchor="middle" fill="#5c6a80">rdi rsi rdx r10</text><text x="135" y="188" font-size="14" text-anchor="middle" fill="#5c6a80">r8 r9 放参数</text><rect x="420" y="80" width="170" height="120" rx="10" fill="#2456b8"/><text x="505" y="108" font-size="16" font-weight="700" text-anchor="middle" fill="#ffffff">内核态</text><text x="505" y="136" font-size="14" text-anchor="middle" fill="#dce7f8">按编号查表</text><text x="505" y="162" font-size="14" text-anchor="middle" fill="#dce7f8">执行并写回 rax</text><path d="M224 112H416" stroke="#2456b8" stroke-width="3"/><polygon points="418,112 408,106 408,118" fill="#2456b8"/><text x="320" y="104" font-size="14" text-anchor="middle" fill="#2456b8">syscall 进入</text><path d="M416 170H228" stroke="#8a4308" stroke-width="3"/><polygon points="226,170 236,164 236,176" fill="#8a4308"/><text x="320" y="190" font-size="14" text-anchor="middle" fill="#8a4308">办完返回</text><text x="320" y="232" font-size="14" text-anchor="middle" fill="#5c6a80">syscall 自己用掉 rcx 与 r11，所以第 4 个参数是 r10</text><text x="320" y="258" font-size="14" text-anchor="middle" fill="#8a4308">返回值非负算成功，负值取绝对值就是 errno</text></svg>`, caption: `编号进、结果出；rcx 与 r11 被指令占用，参数寄存器因此和普通函数不同。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `第四个参数写成 rcx，被 syscall 覆盖，内核收到一个莫名其妙的值。`,
          `把返回的 -1 当成长度或数量，长度变巨大，后续计算全部越界。`,
          `漏掉 exit 就往下执行，进程滑进数据段，报段错误而不是正常退出。`,
          `用 _start 当入口却仍按 main 的方式链接 libc，启动代码重复，行为不确定。`,
          `write 的长度算错，多写或少写几个字节，输出总是差一点。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把 hello 的长度从 6 改成 5，运行后观察最后那个换行有没有被写出去。`,
          `用 read 读最多 16 字节到栈上缓冲区，再用 write 原样输出。`,
          `故意传空缓冲区给 write，读出 rax 的值，换算成 errno 并查到错误名。`,
          `写一个程序用 exit 返回 42，从 shell 里读退出码验证。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：编号进 rax，参数进 rdi 到 r9（第四个是 r10），syscall 一进一出；返回值看符号，负数才是错。` }
      ]
    },
    {
      id: `amm11`,
      title: `第 11 课 · 链接：目标文件怎么拼起来`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：走完 汇编、目标文件、可执行文件 这条路，看懂符号与重定位，会用 nm、objdump、readelf 核对结果。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `汇编器 as 把 .s 翻成 .o，这不是可执行文件，而是半成品：机器码已经生成，但遇到外部符号还空着，旁边记一条重定位，说明「这里要填某个地址」。链接器 ld 把多个 .o 与库拼起来，给每个符号定下最终地址，把空洞填上，写出可执行文件。as 管语法，ld 管符号能不能凑齐。` },
        { t: `p`, text: `符号有全局与局部之分。.globl 导出的符号别人能引用；以 .L 开头的通常是局部标签，链接后不进符号表。未定义的符号在 nm 里标 U，定义在本文档代码里的标 T，数据标 D。链接器最常报的两个错：undefined reference 是有人用了没定义的符号，multiple definition 是同一个全局符号被定义了两次。` },
        { t: `p`, text: `链接分静态与动态。静态链接把库代码复制进可执行文件，体积大但不依赖系统库；动态链接只留一个「运行时去 libc 找」的记录，程序小、库可共享。位置无关可执行文件默认开启，代码里的地址多写成 rip 相对，装到哪都能跑。核对工具三件套：nm 看符号，objdump -d 看机器码，readelf 看段与重定位。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把一段汇编和一段 C 编在一起：C 调汇编函数，符号对上就能链接。`,
          `只改一个 .o 就重新链接，不必重编其他文件。`,
          `用 nm 找出哪个目标文件漏了函数定义。`,
          `用 objdump 对照源码与机器码，验证某条指令真的编成了预期字节。`
        ]},
        { t: `h2`, text: `演示 1 · 从 .s 到可执行` },
        { t: `p`, text: `一个只有 exit 的程序足以看清整条路：as 产出目标文件，ld 链接成可执行文件，运行后用 shell 读退出码。` },
        { t: `code`, lang: `asm`, code: `    .globl  _start\n    .text\n_start:\n    movq    $60, %rax\n    movq    $7, %rdi\n    syscall` },
        { t: `code`, lang: `bash`, code: `as -o demo.o demo.s\nld -o demo demo.o\n./demo; echo $?` },
        { t: `p`, text: `运行没有输出，第二行打印 7。nm demo.o 会看到 _start 标成 T、没有 U，说明不依赖外部符号；readelf -h 看入口地址，objdump -d 看三条指令的机器码。这三样对上，才算真看懂产物。` },
        { t: `h2`, text: `演示 2 · 汇编通过不等于链接通过` },
        { t: `p`, text: `把 call 的目标换成一个不存在的标签。as 照样成功，因为汇编器不需要知道它在哪里；ld 才会报错，而且不产出可执行文件。` },
        { t: `code`, lang: `asm`, code: `    .globl  _start\n    .text\n_start:\n    call    nowhere          # nowhere 没有定义\n    movq    $60, %rax\n    xorq    %rdi, %rdi\n    syscall` },
        { t: `p`, text: `ld 报 undefined reference to nowhere，退出码非零。把 nowhere 换成同文件里定义的标签，链接立刻通过。这条对照说明两关各查一件事，遇到错先判断它出在 as 还是 ld，能省很多时间。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 260"><rect x="16" y="16" width="608" height="228" rx="16" fill="#eef3fb"/><text x="320" y="40" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">三段流水线，中间那步是半成品</text><rect x="40" y="70" width="140" height="70" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="110" y="100" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">demo.s</text><text x="110" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">汇编文本</text><path d="M184 105H236" stroke="#2456b8" stroke-width="3"/><polygon points="238,105 228,99 228,111" fill="#2456b8"/><text x="210" y="94" font-size="14" text-anchor="middle" fill="#2456b8">as</text><rect x="240" y="70" width="140" height="70" rx="10" fill="#8a4308"/><text x="310" y="100" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">demo.o</text><text x="310" y="124" font-size="14" text-anchor="middle" fill="#f6e2cf">机器码加空洞</text><path d="M384 105H436" stroke="#2456b8" stroke-width="3"/><polygon points="438,105 428,99 428,111" fill="#2456b8"/><text x="410" y="94" font-size="14" text-anchor="middle" fill="#2456b8">ld</text><rect x="440" y="70" width="160" height="70" rx="10" fill="#2456b8"/><text x="520" y="100" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">demo</text><text x="520" y="124" font-size="14" text-anchor="middle" fill="#dce7f8">可执行文件</text><text x="320" y="172" font-size="14" text-anchor="middle" fill="#5c6a80">as 只查语法，未定义符号它不管</text><text x="320" y="196" font-size="14" text-anchor="middle" fill="#8a4308">ld 才报 undefined reference</text><text x="320" y="220" font-size="14" text-anchor="middle" fill="#5c6a80">nm 看 T 与 U，objdump -d 看机器码</text></svg>`, caption: `目标文件里符号与空洞同时存在；链接器的工作就是给每个空洞找到地址。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为 as 通过就没问题。未定义符号要等 ld 才报，两关各查一件事。`,
          `同一个全局符号在两个 .o 里都定义，ld 报 multiple definition。`,
          `用 ld 直接链接调了 printf 的程序却没加 libc，报一串 undefined reference。`,
          `把 .L 开头的标签当导出符号，链接后找不到，因为它根本不进符号表。`,
          `反汇编里看的是最终地址，却拿源码偏移去对；PIE 下地址每次加载都可能不同。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个带两个函数的 .s，一个调另一个，先用 nm 看符号，再 ld 出可执行文件并运行。`,
          `把某个 .globl 删掉，观察 ld 报什么错，说明这条指令究竟改了什么。`,
          `用 objdump -d 反汇编演示 1，把三条指令的机器码抄下来，和手册对照。`,
          `写一个 C 文件调你的汇编函数，用 gcc 一起编译链接，再用 nm 找出两个文件各自的符号。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：as 产出带空洞的半成品，ld 给空洞填地址；undefined reference 出在链接这一步，不在汇编。` }
      ]
    },
    {
      id: `amm12`,
      title: `第 12 课 · 项目：汇编命令行工具`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把前十一课拼成一个真能用的工具 sum：读命令行数字、求和、打印十进制、返回退出码，并用反汇编核对每一段。` },
        { t: `h2`, text: `需求与验收` },
        { t: `p`, text: `工具叫 sum，读命令行里的十进制整数求和，按十进制打印并补一个换行，退出码取和的低 8 位。不依赖 libc，入口是 _start，只用 write 与 exit 两个系统调用；参数不是数字就以退出码 2 结束，不打印半截结果。只处理非负整数，负号与溢出留给任务。` },
        { t: `ul`, items: [
          `./sum 10 20 30 打印 60，退出码也是 60。`,
          `./sum 不带参数打印 0，退出码 0。`,
          `./sum 7 x 以 2 退出，没有输出。`,
          `./sum 200 100 打印 300，退出码 44。`,
          `nm sum.o 没有 U；objdump -d 里能看到两条 syscall。`
        ]},
        { t: `h2`, text: `架构` },
        { t: `p`, text: `数据流是一条直线。内核把 argc 与 argv 放在进程栈顶，_start 从 (%rsp) 取个数、从 8(%rsp) 取指针数组；循环从下标 1 开始，逐个交给 parse_u64 转成 64 位无符号数，累加进 r14；结束后把和反复除以 10，从缓冲区末尾往前填数字，最后一次性 write 出去；退出码用和与 255 相与。分工固定：r12 存 argc，r13 存 argv，r14 存和。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 240"><rect x="16" y="16" width="608" height="208" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">参数从栈顶来，结果从缓冲区尾部出去</text><rect x="30" y="86" width="100" height="64" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="80" y="112" font-size="15" text-anchor="middle" fill="#1a2233">argv[]</text><text x="80" y="134" font-size="14" text-anchor="middle" fill="#5c6a80">数字串</text><rect x="146" y="86" width="100" height="64" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="196" y="112" font-size="15" text-anchor="middle" fill="#1a2233">parse</text><text x="196" y="134" font-size="14" text-anchor="middle" fill="#5c6a80">逐位成数</text><rect x="262" y="86" width="100" height="64" rx="9" fill="#2456b8"/><text x="312" y="112" font-size="15" text-anchor="middle" fill="#ffffff">累加</text><text x="312" y="134" font-size="14" text-anchor="middle" fill="#dce7f8">r14</text><rect x="378" y="86" width="100" height="64" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="428" y="112" font-size="15" text-anchor="middle" fill="#1a2233">转十进制</text><text x="428" y="134" font-size="14" text-anchor="middle" fill="#5c6a80">除 10 取余</text><rect x="494" y="86" width="100" height="64" rx="9" fill="#2456b8"/><text x="544" y="112" font-size="15" text-anchor="middle" fill="#ffffff">write</text><text x="544" y="134" font-size="14" text-anchor="middle" fill="#dce7f8">加换行</text><path d="M132 118H142M248 118H258M364 118H374M480 118H490" stroke="#2456b8" stroke-width="3"/><polygon points="144,118 134,112 134,124" fill="#2456b8"/><polygon points="260,118 250,112 250,124" fill="#2456b8"/><polygon points="376,118 366,112 366,124" fill="#2456b8"/><polygon points="492,118 482,112 482,124" fill="#2456b8"/><text x="320" y="192" font-size="14" text-anchor="middle" fill="#8a4308">退出码 = 总和与 255 相与，输出是十进制加一个换行</text><text x="320" y="216" font-size="14" text-anchor="middle" fill="#5c6a80">as 出 .o，ld 出可执行；objdump -d 逐条对照</text></svg>`, caption: `入口取栈顶的 argc 与 argv，中间只有一只累加寄存器，最后从缓冲区尾部倒着填数字。` },
        { t: `h2`, text: `关键代码 · 取参数、解析与输出` },
        { t: `p`, text: `进程刚启动时栈顶是 argc，紧跟其后是 argv 数组。第一段把两者搬进寄存器、从下标 1 开始循环；第二段把每个参数逐字节转成数。` },
        { t: `code`, lang: `asm`, code: `    .globl  _start\n    .text\n_start:\n    movq    (%rsp), %r12        # argc\n    leaq    8(%rsp), %r13       # argv\n    xorq    %r14, %r14          # sum = 0\n    movq    $1, %rbx            # i = 1\n.Larg:\n    cmpq    %r12, %rbx\n    jge     .Lprint\n    movq    (%r13,%rbx,8), %rdi # argv[i]\n    call    parse_u64\n    testq   %rax, %rax\n    js      .Lbad\n    addq    %rax, %r14\n    incq    %rbx\n    jmp     .Larg` },
        { t: `p`, text: `下标从 1 开始，因为 argv[0] 是程序名。parse_u64 只碰调用方保存的寄存器，r12 到 r14 在调用前后都稳。它遇到 0 结束，减 48 得数字，大于 9 返回 -1，每读一位先乘 10 再加。` },
        { t: `code`, lang: `asm`, code: `parse_u64:\n    xorq    %rax, %rax\n    xorq    %rcx, %rcx\n.Lp_loop:\n    movzbl  (%rdi,%rcx), %edx\n    testb   %dl, %dl\n    jz      .Lp_done\n    subb    $48, %dl\n    cmpb    $9, %dl\n    ja      .Lp_bad\n    imulq   $10, %rax, %rax\n    movzbl  %dl, %edx\n    addq    %rdx, %rax\n    incq    %rcx\n    jmp     .Lp_loop\n.Lp_done:\n    ret\n.Lp_bad:\n    movq    $-1, %rax\n    ret` },
        { t: `p`, text: `空字符串会返回 0；命令行不会传空参数，自测时注意。负号与溢出都留进任务。输出从后往前填：每除 10 取余数加 48，指针前移，末尾先放换行。` },
        { t: `code`, lang: `asm`, code: `.Lprint:\n    leaq    buf(%rip), %r15\n    addq    $31, %r15           # 指向缓冲区末尾\n    movb    $10, (%r15)         # 换行\n    movq    %r14, %rax\n    movq    $10, %rcx\n.Ldiv:\n    xorq    %rdx, %rdx\n    divq    %rcx\n    addb    $48, %dl\n    decq    %r15\n    movb    %dl, (%r15)\n    testq   %rax, %rax\n    jnz     .Ldiv\n    movq    $1, %rax\n    movq    $1, %rdi\n    movq    %r15, %rsi\n    leaq    buf+32(%rip), %rdx\n    subq    %r15, %rdx\n    syscall` },
        { t: `p`, text: `divq 前必须清 rdx，否则高位垃圾进入被除数。write 之后接退出段：编号 60，参数是和与 255 相与；错误出口 .Lbad 退出码固定 2。buf 在 bss 里占 32 字节。` },
        { t: `h2`, text: `汇编与链接` },
        { t: `p`, text: `把三段拼进一个 sum.s，文件末尾加一行 .lcomm buf, 32。下面三条命令是本项目的全部构建步骤，第二行读退出码。` },
        { t: `code`, lang: `bash`, code: `as -o sum.o sum.s\nld -o sum sum.o\n./sum 10 20 30; echo $?` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `在读 argc 之前先 push 或 sub，栈顶变了，argc 被当成别的数，循环圈数离谱。`,
          `忘记 argv 从下标 1 开始，把程序名当数字解析，程序一启动就以 2 退出。`,
          `输出长度写死成 32，把缓冲区里没填的字节也写出去，末尾多出垃圾字符。`,
          `把和的低 8 位当成完整结果：300 的退出码是 44，shell 只认 0 到 255。`,
          `divq 之前不清 rdx，高位垃圾进入被除数，结果错或触发除法错误。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `支持负数：参数以减号开头时按负数解析，并把错误标记换成一个不会与正常值冲突的返回值。`,
          `加溢出检查：累加越过 2 的 64 次方时停止，并以退出码 3 结束。`,
          `把输出改成十六进制，复用同一套从缓冲区尾部往前填的写法。`,
          `用 objdump -d 对照源码，数出程序里一共有几条 syscall，分别对应哪两个编号。`,
          `加一个 --help 参数，打印用法后以 0 退出，注意别把它当数字解析。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：参数从栈顶来，数字逐位乘十累加，结果从缓冲区尾部倒着填；as 与 ld 两关都过、objdump 对得上，工具才算交付。` }
      ]
    },
  ],
};
