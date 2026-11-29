/* 喵站 · 汇编掌握 正文分部 p1：第 1–6 课
 *
 * 导出 window.MIAO_ASMM_P1 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 语法用 AT&T，本机没有汇编运行时，寄存器变化都按指令语义推算，未声称实跑。 */
window.MIAO_ASMM_P1 = {
  chapters: [
    {
      id: `amm01`,
      title: `第 1 课 · 寄存器：CPU 的临时抽屉`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：认全 x86-64 的十六个通用寄存器，弄清同一只寄存器的几种宽度写法，以及函数调用时谁负责保住它们。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `内存像一排编了号的信箱，取一次要走一趟总线。寄存器是 CPU 手边那排抽屉，伸手就开。x86-64 有十六只通用抽屉：rax、rbx、rcx、rdx、rsi、rdi、rbp、rsp，再加 r8 到 r15。每只 64 位，正好装一个指针或一个 long。抽屉不认类型，类型由写代码的人自己记。` },
        { t: `p`, text: `同一只抽屉有五种开法。rax 是整只 64 位，eax 是低 32 位，ax 是低 16 位，al 与 ah 是最低那个字节的两半。有一条容易吃亏的规则：往 eax 写会顺手把高 32 位清零，避免旧值残留；往 al 写只换最低字节，高 56 位原封不动。所以先写 eax 再读 rax 是干净值，先写 al 再读 rax 是旧值加新字节。` },
        { t: `p`, text: `抽屉分两班。调用者保存的是 rax、rcx、rdx、rsi、rdi、r8 到 r11，被调函数随便改，调用方想留就自己先存。被调用者保存的是 rbx、rbp、r12 到 r15，要用先 push、返回前 pop 回来。rsp 指向栈顶、rip 指向下一条指令，别当普通变量使。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把循环计数放 rcx、累加和放 rax，两个值互不打扰。`,
          `写一个只返回常量的函数，结果放 rax。`,
          `用 r8 到 r11 接临时中间值，不必为一个加法去动内存。`,
          `读反汇编时认出 eax 与 rax 是同一只抽屉，看懂高位为什么被清掉。`
        ]},
        { t: `h2`, text: `演示 1 · 写 32 位与写 8 位的差别` },
        { t: `p`, text: `下面这段不打印任何东西，观察点是两只抽屉。第一段验证「写 eax 清零高半」，第二段验证「写 bl 只改最低字节」，两句注释里写了预期值。` },
        { t: `code`, lang: `asm`, code: `    .globl  demo_width\n    .text\ndemo_width:\n    movq    $-1, %rax       # rax 的 64 位全是 1\n    movl    $7, %eax        # 写 eax，高 32 位被清零\n    # 此时 rax = 0x7，不是 0xffffffff00000007\n    movq    $-1, %rbx\n    movb    $7, %bl         # 只换最低字节\n    # 此时 rbx = 0xffffffffffffff07\n    ret` },
        { t: `p`, text: `在 ret 之前用调试器停住，打印 rax 与 rbx，会看到 0x7 和 0xffffffffffffff07。把 movl 换成 movw，高 48 位就保住原来的 1。这一段没有输出，结论全在两只抽屉的位里。` },
        { t: `h2`, text: `演示 2 · 借别人的抽屉要还` },
        { t: `p`, text: `rbx 属于被调用者保存那一班。下面这个函数借它算一次，返回前放回原处；去掉 push 与 pop 两行，调用方回来就会发现自己的 rbx 变了样，而且这种错往往在几百行之外才炸。` },
        { t: `code`, lang: `asm`, code: `    .globl  borrow_rbx\n    .text\nborrow_rbx:\n    pushq   %rbx            # 先把旧值压进栈\n    movq    $42, %rbx       # 随便用\n    movq    %rbx, %rax      # 结果交给调用方\n    popq    %rbx            # 返回前恢复\n    ret` },
        { t: `p`, text: `函数返回 42，同时把 rbx 还原成进来时的值。约定不是礼貌，是编译器生成代码时的前提：它默认你借了会还，于是把跨调用要用的变量放心放在 rbx 里。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><rect x="16" y="16" width="608" height="288" rx="16" fill="#eef3fb"/><text x="320" y="46" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">同一只抽屉，五种开法</text><text x="320" y="72" font-size="14" text-anchor="middle" fill="#5c6a80">rax rbx rcx rdx rsi rdi rbp rsp 与 r8 到 r15</text><text x="140" y="106" font-size="14" text-anchor="end" fill="#1a2233">rax 64 位</text><rect x="150" y="88" width="400" height="26" rx="6" fill="#2456b8"/><text x="560" y="106" font-size="14" fill="#5c6a80">8 字节</text><text x="140" y="146" font-size="14" text-anchor="end" fill="#1a2233">eax 32 位</text><rect x="150" y="128" width="200" height="26" rx="6" fill="#8a4308"/><text x="362" y="146" font-size="14" fill="#8a4308">写它，高 32 位清零</text><text x="140" y="186" font-size="14" text-anchor="end" fill="#1a2233">ax 16 位</text><rect x="150" y="168" width="100" height="26" rx="6" fill="#2f7d4f"/><text x="262" y="186" font-size="14" fill="#2f7d4f">低 2 字节</text><text x="140" y="226" font-size="14" text-anchor="end" fill="#1a2233">al 8 位</text><rect x="150" y="208" width="50" height="26" rx="6" fill="#5c6a80"/><text x="212" y="226" font-size="14" fill="#5c6a80">只换最低字节</text><text x="320" y="268" font-size="14" text-anchor="middle" fill="#8a4308">写 al 不动高位；写 eax 顺手把高 32 位清零</text><text x="320" y="292" font-size="14" text-anchor="middle" fill="#5c6a80">rbx rbp r12 到 r15 属于被调用者保存，借了要还</text></svg>`, caption: `宽度是从右往左叠的；写 32 位会清高半，写 8 位只碰一字节。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为 movl $7, %eax 只改低 32 位。它会把高半清零，反汇编里常被当成免费的清零手段。`,
          `把 al 与 ah 当两个独立寄存器。先写 ah 再读 ax，得到的是 0x0700 不是 7。`,
          `在函数里随手用 rbx、r12 装中间值又忘了保存，调用方回来拿到脏值。`,
          `拿 rsp 当计数器加减。栈立刻错位，ret 会跳到一个野地址。`,
          `32 位与 64 位混着写。movl 把指针的高 32 位清掉，地址当场废。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把 rax 设成全 1，再用 movb 改最低字节，用调试器读出十六进制值，和推算结果对一遍。`,
          `写两个函数，一个改 rbx 不保存，一个保存后恢复；从 C 里各调一次，解释差别。`,
          `把十六个通用寄存器按调用者保存与被调用者保存各列一张表，标出 rsp 与 rip 的用途。`,
          `反汇编一个简单 C 函数，找出它保存了哪几只被调用者保存寄存器。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：寄存器是手边的抽屉，名字不变宽度可变；写 32 位清零高半，写 8 位只换一字节，借了别人的抽屉要还。` }
      ]
    },
    {
      id: `amm02`,
      title: `第 2 课 · 寻址：操作数从哪里来`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清立即数、寄存器、内存三种操作数，会用 位移+基址+变址×比例 这条公式算地址，并读懂 mov 与 lea 的差别。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `一条指令有两个位置：结果放哪、来源在哪。来源有三种：写在指令里的常数叫立即数，前面加美元符号；抽屉里的值前面加百分号；内存里的值不带前缀，把地址算式包在圆括号里。同一句 mov 动作可能差很远：movq $1, %rax 是把数字放进抽屉，movq %rbx, %rax 是复制抽屉，movq (%rbx), %rax 是拿地址去开信箱。` },
        { t: `p`, text: `内存操作数有一条万能公式：位移(基址, 变址, 比例)。算出来是 地址 = 位移 + 基址 + 变址 × 比例，比例只能取 1、2、4、8，正好对应 char、short、int 与指针的宽度。数组 a[i] 就是 (a 的地址, i 寄存器, 8)：一条指令捞出第 i 个元素。C 的指针算术要乘元素大小，根子在这条公式上。` },
        { t: `p`, text: `还有两种常见写法。rip 相对寻址写成 标号(%rip)，算的是「这条指令往后若干字节」的地址，位置无关代码靠它。绝对地址在 64 位里很少直接用。lea 只算地址不取内存：leaq 8(%rsp), %rax 把门牌号放进 rax，常被当成一条不改标记的加法。分清 mov 与 lea，只看有没有真去开信箱。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `按下标取数组元素：一条 (基址, 变址, 8) 就够，不必先算乘法。`,
          `访问结构体字段：基址加固定位移，布局改了只改位移常量。`,
          `把栈上局部变量的地址交给函数：lea 一行，比先算再加更短。`,
          `读全局常量用 rip 相对寻址，可执行文件装到哪都不会错位。`
        ]},
        { t: `h2`, text: `演示 1 · 一条公式，三种算法` },
        { t: `p`, text: `数据段里放四个 8 字节整数，下面用三种写法取同一个元素：纯位移、基址加变址乘 8、以及故意写错的比例。` },
        { t: `code`, lang: `asm`, code: `    .globl  addr_demo\n    .data\narr:    .quad   10, 20, 30, 40\n    .text\naddr_demo:\n    leaq    arr(%rip), %rbx      # rbx = arr 的地址\n    movq    16(%rbx), %rax       # 位移寻址：第 3 个元素\n    movq    $2, %rcx\n    movq    (%rbx,%rcx,8), %rdx  # 基址+变址*8：也是第 3 个\n    movq    (%rbx,%rcx,4), %rsi  # 比例换 4：只前进 8 字节\n    ret` },
        { t: `p`, text: `前两条都拿到 30，第三条因为比例是 4，地址只走到第 2 个元素，rsi 是 20。比例不是装饰，它决定跨过几个字节；把 8 写成 4 不会报错，只会安静地读错位置。` },
        { t: `h2`, text: `演示 2 · 少一对括号差一次访存` },
        { t: `p`, text: `下面两行是这一课最值钱的区别。mov 带括号是读内存，lea 不带括号是交地址；把它们并排放，寄存器里的东西完全不同。` },
        { t: `code`, lang: `asm`, code: `    .globl  mov_vs_lea\n    .text\nmov_vs_lea:\n    subq    $16, %rsp\n    movq    $5, 8(%rsp)       # 往栈上放一个 5\n    movq    8(%rsp), %rax     # 开信箱：rax = 5\n    leaq    8(%rsp), %rdx     # 只算门牌：rdx 是地址\n    addq    $16, %rsp\n    ret` },
        { t: `p`, text: `rax 是 5，rdx 是一个指向栈的地址，每次运行都可能不同。把 rdx 当整数打印会得到一个很大的数，那不是值。地址传给别的进程也没意义，门牌只在当前进程里有效。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="40" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">地址 = 位移 + 基址 + 变址 × 比例</text><rect x="30" y="70" width="110" height="56" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="85" y="94" font-size="15" text-anchor="middle" fill="#1a2233">位移</text><text x="85" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">16</text><text x="150" y="106" font-size="18" text-anchor="middle" fill="#1a2233">＋</text><rect x="170" y="70" width="110" height="56" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="225" y="94" font-size="15" text-anchor="middle" fill="#1a2233">基址</text><text x="225" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">rbx</text><text x="290" y="106" font-size="18" text-anchor="middle" fill="#1a2233">＋</text><rect x="310" y="70" width="110" height="56" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="365" y="94" font-size="15" text-anchor="middle" fill="#1a2233">变址</text><text x="365" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">rcx</text><text x="430" y="106" font-size="18" text-anchor="middle" fill="#1a2233">×</text><rect x="450" y="70" width="80" height="56" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="490" y="94" font-size="15" text-anchor="middle" fill="#1a2233">比例</text><text x="490" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">8</text><text x="320" y="158" font-size="14" text-anchor="middle" fill="#8a4308">算出来是 arr 后面第 2 个元素的地址</text><rect x="80" y="178" width="110" height="54" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="135" y="200" font-size="15" text-anchor="middle" fill="#1a2233">10</text><text x="135" y="220" font-size="14" text-anchor="middle" fill="#5c6a80">arr[0]</text><rect x="200" y="178" width="110" height="54" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="255" y="200" font-size="15" text-anchor="middle" fill="#1a2233">20</text><text x="255" y="220" font-size="14" text-anchor="middle" fill="#5c6a80">arr[1]</text><rect x="320" y="178" width="110" height="54" rx="8" fill="#2456b8"/><text x="375" y="200" font-size="15" text-anchor="middle" fill="#ffffff">30</text><text x="375" y="220" font-size="14" text-anchor="middle" fill="#dce7f8">arr[2]</text><rect x="440" y="178" width="110" height="54" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="495" y="200" font-size="15" text-anchor="middle" fill="#1a2233">40</text><text x="495" y="220" font-size="14" text-anchor="middle" fill="#5c6a80">arr[3]</text><path d="M375 164V174" stroke="#2456b8" stroke-width="2.5"/><polygon points="375,176 369,166 381,166" fill="#2456b8"/><text x="320" y="258" font-size="14" text-anchor="middle" fill="#5c6a80">比例只能是 1 / 2 / 4 / 8，对应 char / short / int / 指针</text><text x="320" y="282" font-size="14" text-anchor="middle" fill="#8a4308">mov 带括号是开信箱取内容，lea 只把门牌号交给你</text></svg>`, caption: `一条公式把数组下标变成门牌；比例写错不会报错，只会读错位置。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把美元符号与百分号记反。movq %1, %rax 会被当成寄存器 1，汇编器报 bad register name。`,
          `内存操作数漏了括号。movq %rbx, %rax 复制的是地址，加一对括号才是取值。`,
          `比例写 3 或 5。汇编器直接报 invalid scale factor，只认 1、2、4、8。`,
          `拿 rsp 当变址寄存器。它不能被变址，汇编报错，得先挪到别的抽屉。`,
          `以为 lea 会读内存。它只算地址；想取地址却写成 mov，取到的是内容，指针就多错一层。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `用三条不同写法取 int 数组第 5 个元素：纯位移、纯变址、两者合用，比较各用几个字节。`,
          `把结构体 {int id; long size; char tag;} 的字段偏移算出来，各写一条取字段的指令。`,
          `写一个只返回局部变量地址的函数，用 lea 实现；从 C 里调它，说明返回之后那个地址为什么不能再用。`,
          `找一段 C 数组循环，编译成汇编，指出编译器把乘法换成了哪个比例。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：立即数是纸上的数，寄存器是抽屉，内存是信箱；位移加基址加变址乘比例算出门牌，lea 只给门牌不开门。` }
      ]
    },
    {
      id: `amm03`,
      title: `第 3 课 · 算术：加法进位`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看清 add、adc、sub、sbb 怎样改标志位，分清进位 CF 与溢出 OF，并会用 adc 把两个 64 位数接成 128 位。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `add 做的是「目的 = 目的 + 源」，sub 反过来。它们除了写结果，还顺手在 rflags 里记一笔：结果是不是零记 ZF，最高位是不是 1 记 SF，无符号加法有没有越过 64 位记 CF，有符号结果有没有翻面记 OF。所以一条算术指令有两个产出：值，和一组标记。标记不占通用抽屉，却决定跳转往哪走。` },
        { t: `p`, text: `CF 与 OF 最容易被混为一谈。CF 看「当成无符号数，进位有没有掉出 64 位」；OF 看「当成有符号数，正加正得负、负加负得正有没有发生」。0x7fffffffffffffff 加 1：无符号看还没到上限，CF 是 0；有符号看从最大正数翻成最小负数，OF 是 1。看哪个，取决于你把那串位当有符号还是无符号。` },
        { t: `p`, text: `adc 是带进位加法，结果 = 目的 + 源 + CF。它存在的理由只有一个：拼大数。64 位机器要加 128 位，低 64 位用 add，高 64 位用 adc，低位产生的进位自动被高位接住。sbb 同理，把借位也算进去。inc 与 dec 不改 CF，循环里插一条不会踩坏进位。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `两个 64 位数相加得到 65 位结果：低位 add、高位 adc，进位不丢。`,
          `比较大小不必另找指令：sub 之后看 ZF 与 SF 就能判断相等与正负。`,
          `累加数组时用 add 一条条叠，最后看 OF 判断溢出。`,
          `用 neg 求相反数，理解编译器为何把减法改写成加负数。`
        ]},
        { t: `h2`, text: `演示 1 · 128 位加法` },
        { t: `p`, text: `约定第一个 128 位数高半在 rdi、低半在 rsi，第二个高半在 rdx、低半在 rcx。先加低半，再把那一位进位接进高半。` },
        { t: `code`, lang: `asm`, code: `    .globl  add128\n    .text\nadd128:\n    movq    %rsi, %rax\n    addq    %rcx, %rax       # 低半相加，进位落进 CF\n    movq    %rdi, %r8\n    adcq    %rdx, %r8        # 高半再加上那一位\n    movq    %r8, %rdx        # 高半交给 rdx\n    ret                      # 低半留在 rax` },
        { t: `p`, text: `低半加完，CF 就是「有没有向第 65 位进一」；adc 把它加进高半。若把 adc 写成 add，最低那一位进位被吞掉，结果差 2 的 64 次方。返回时低半在 rax、高半在 rdx，拼起来是 rdx:rax。` },
        { t: `h2`, text: `演示 2 · 同一组数，两个标记各答各的` },
        { t: `p`, text: `下面两条加法用的是最大正数与 -1，正好把 CF 与 OF 拆开看。第一段只溢出有符号，第二段只产生无符号进位。` },
        { t: `code`, lang: `asm`, code: `    .globl  flags_demo\n    .text\nflags_demo:\n    movq    $0x7fffffffffffffff, %rax\n    addq    $1, %rax         # 有符号翻面：OF=1，CF=0\n    movq    $-1, %rbx\n    addq    $1, %rbx         # 无符号进位：CF=1，ZF=1\n    ret` },
        { t: `p`, text: `第一段 OF 是 1、CF 是 0，因为无符号意义上 0x7fff 还没顶到 2 的 64 次方；第二段 CF 是 1、ZF 是 1，全 1 加 1 归零并进位，而有符号的 -1 加 1 等于 0 并不翻面。两段对照，两个标记各答各的问题。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="40" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">低半的进位，靠 adc 接到高半</text><rect x="50" y="74" width="200" height="76" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="150" y="98" font-size="15" text-anchor="middle" fill="#1a2233">低半 rsi + rcx</text><text x="150" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">add 结果进 rax</text><text x="150" y="140" font-size="14" text-anchor="middle" fill="#8a4308">进位写进 CF</text><rect x="390" y="74" width="200" height="76" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="490" y="98" font-size="15" text-anchor="middle" fill="#1a2233">高半 rdi + rdx</text><text x="490" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">adc 再加上 CF</text><text x="490" y="140" font-size="14" text-anchor="middle" fill="#5c6a80">结果进 r8</text><path d="M254 112H386" stroke="#8a4308" stroke-width="3"/><polygon points="388,112 378,106 378,118" fill="#8a4308"/><text x="320" y="102" font-size="14" text-anchor="middle" fill="#8a4308">CF</text><rect x="330" y="184" width="250" height="50" rx="10" fill="#2456b8"/><text x="455" y="206" font-size="15" text-anchor="middle" fill="#ffffff">高 64 位 → rdx</text><text x="455" y="226" font-size="14" text-anchor="middle" fill="#dce7f8">后算</text><rect x="60" y="184" width="250" height="50" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="185" y="206" font-size="15" text-anchor="middle" fill="#1a2233">低 64 位 → rax</text><text x="185" y="226" font-size="14" text-anchor="middle" fill="#5c6a80">先算，留下 CF</text><text x="320" y="258" font-size="14" text-anchor="middle" fill="#5c6a80">拼起来是 rdx:rax，低半算完才轮到高半</text><text x="320" y="282" font-size="14" text-anchor="middle" fill="#8a4308">把 adc 写成 add，2 的 64 次方那一位就丢了</text></svg>`, caption: `低位算出的 CF 是高位唯一的输入；少这一位，128 位结果就少 2 的 64 次方。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `高低两半都写 add，低位进位丢了，128 位结果少 2 的 64 次方。`,
          `拿 OF 判断无符号溢出，或反着来，比较两个大数时结论相反。`,
          `以为 inc 会改 CF。它不改，多字长加法里插 inc 安全，也别指望它清 CF。`,
          `对立即数写 0xffffffff 想表示 -1：符号扩展不同，movq 得到 0x00000000ffffffff。`,
          `记错 AT&T 的顺序。源在前、目的在后，写反了结果落在错的抽屉。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 128 位减法，用 sub 与 sbb 拼起来，说明借位从哪一位来。`,
          `读出两种加法之后的 ZF、SF、CF、OF，做成一张四行表。`,
          `写一个函数累加三个 64 位数，用 CF 说明总和有没有越过 64 位。`,
          `把演示 1 的 adc 改成 add，算出结果差多少，解释这个差值为什么正好是 2 的 64 次方。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：add 给你值也给你标记；CF 管无符号的进位，OF 管有符号的翻面，拼大数时低位 add、高位 adc。` }
      ]
    },
    {
      id: `amm04`,
      title: `第 4 课 · 位运算：位掩码`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用 and、or、xor、not 与移位指令按位操作，会造掩码、读位、置位、清位，并分清算术右移与逻辑右移。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `位运算把 64 位当成 64 个独立的小开关，一条指令同时拨 64 个。and 只在两边都是 1 时留 1，所以拿它清位：想保住哪几位，掩码那几位写 1，其余写 0。or 只要有一边是 1 就留 1，拿它置位。xor 两边不同才留 1，拿它翻转，同一个值异或两次回到原样。not 是按位取反，不动标记；neg 是算术取负，会动标记，两者别混。` },
        { t: `p`, text: `移位分三种。shl 左移，低位补 0；shr 逻辑右移，高位补 0，适合无符号数；sar 算术右移，高位补符号位，适合有符号数，-8 右移一位得 -4，而不会变成一个接近 2 的 63 次方的大数。移位次数可以写常数，也可以放在 cl 里；写常数更快，也少一条依赖。移出去的最后一位会落进 CF，可以拿它做逐位扫描。` },
        { t: `p`, text: `位测试有专门指令：bt 把某一位取进 CF，bts 取完顺手置 1，btr 清 0，btc 翻转。它们省掉「先移位再 and」两步，读起来也更像在说「测第几位」。掩码通常写十六进制，一位十六进制正好四位二进制，读掩码时按四位一组看最省力，比如 0xF0 就是高四位全 1、低四位全 0。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `从状态字里取出第 3 位，判断某个开关开没开。`,
          `把颜色值的红绿蓝三段分开，各段单独加减再拼回去。`,
          `用 xor 做简单校验：两份数据一异或，全 0 就说明一样。`,
          `用移位代替乘除 2 的幂：左移 3 位就是乘 8，比乘法指令短。`
        ]},
        { t: `h2`, text: `演示 1 · 清、置、翻三件套` },
        { t: `p`, text: `从 0xF0F0 出发，依次用 and 清、or 置、xor 翻，每一步只动一段位。注释里写了预期值，方便一步步对。` },
        { t: `code`, lang: `asm`, code: `    .globl  mask_demo\n    .text\nmask_demo:\n    movq    $0xF0F0, %rax\n    andq    $0x00FF, %rax    # 只留最低字节：0x00F0\n    orq     $0x0F00, %rax    # 把 8 到 11 位置 1：0x0FF0\n    xorq    $0xFFFF, %rax    # 低 16 位翻转：0xF00F\n    notq    %rax             # 全部取反\n    ret` },
        { t: `p`, text: `and 之后只有最低 8 位还活着，or 把 8 到 11 位点亮，xor 再把低 16 位整体翻过来。这三条是掩码的固定套路：清、置、翻。not 那一步不动任何标记，所以它后面不能直接接条件跳转去判断结果。` },
        { t: `h2`, text: `演示 2 · 右移的两种脾气` },
        { t: `p`, text: `同一份位模式 0xfffffffffffffff8，sar 把它当负数，shr 把它当无符号数，两条指令给出完全不同的结果。` },
        { t: `code`, lang: `asm`, code: `    .globl  shift_demo\n    .text\nshift_demo:\n    movq    $-8, %rax\n    sarq    $1, %rax         # 算术右移：-4\n    movq    $-8, %rbx\n    shrq    $1, %rbx         # 逻辑右移：0x7ffffffffffffffc\n    movq    $1, %rcx\n    shlq    $3, %rcx         # 左移 3 位：8\n    ret` },
        { t: `p`, text: `sar 补的是符号位 1，所以结果仍是负数；shr 补 0，得到一个接近 2 的 63 次方的大数。选哪条取决于这串位你打算怎么解释，编译器也是看变量有没有符号来替你选。左移那一步把 1 变成 8，等价于乘 8，且不设 CF 以外的标记。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">掩码就是一张 64 位的模板</text><text x="84" y="100" font-size="14" text-anchor="end" fill="#1a2233">原值</text><rect x="90" y="78" width="28" height="34" fill="#ffffff" stroke="#2456b8"/><text x="104" y="101" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="118" y="78" width="28" height="34" fill="#ffffff" stroke="#2456b8"/><text x="132" y="101" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="146" y="78" width="28" height="34" fill="#ffffff" stroke="#2456b8"/><text x="160" y="101" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="174" y="78" width="28" height="34" fill="#ffffff" stroke="#2456b8"/><text x="188" y="101" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="202" y="78" width="28" height="34" fill="#ffffff" stroke="#2456b8"/><text x="216" y="101" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="230" y="78" width="28" height="34" fill="#ffffff" stroke="#2456b8"/><text x="244" y="101" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="258" y="78" width="28" height="34" fill="#ffffff" stroke="#2456b8"/><text x="272" y="101" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="286" y="78" width="28" height="34" fill="#ffffff" stroke="#2456b8"/><text x="300" y="101" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="314" y="78" width="28" height="34" fill="#ffffff" stroke="#2456b8"/><text x="328" y="101" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="342" y="78" width="28" height="34" fill="#ffffff" stroke="#2456b8"/><text x="356" y="101" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="370" y="78" width="28" height="34" fill="#ffffff" stroke="#2456b8"/><text x="384" y="101" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="398" y="78" width="28" height="34" fill="#ffffff" stroke="#2456b8"/><text x="412" y="101" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="426" y="78" width="28" height="34" fill="#ffffff" stroke="#2456b8"/><text x="440" y="101" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="454" y="78" width="28" height="34" fill="#ffffff" stroke="#2456b8"/><text x="468" y="101" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="482" y="78" width="28" height="34" fill="#ffffff" stroke="#2456b8"/><text x="496" y="101" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="510" y="78" width="28" height="34" fill="#ffffff" stroke="#2456b8"/><text x="524" y="101" font-size="14" text-anchor="middle" fill="#1a2233">0</text><text x="552" y="101" font-size="14" fill="#5c6a80">0xF0F0</text><text x="84" y="148" font-size="14" text-anchor="end" fill="#1a2233">与掩码</text><rect x="90" y="126" width="28" height="34" fill="#ffffff" stroke="#8a4308"/><text x="104" y="149" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="118" y="126" width="28" height="34" fill="#ffffff" stroke="#8a4308"/><text x="132" y="149" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="146" y="126" width="28" height="34" fill="#ffffff" stroke="#8a4308"/><text x="160" y="149" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="174" y="126" width="28" height="34" fill="#ffffff" stroke="#8a4308"/><text x="188" y="149" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="202" y="126" width="28" height="34" fill="#ffffff" stroke="#8a4308"/><text x="216" y="149" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="230" y="126" width="28" height="34" fill="#ffffff" stroke="#8a4308"/><text x="244" y="149" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="258" y="126" width="28" height="34" fill="#ffffff" stroke="#8a4308"/><text x="272" y="149" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="286" y="126" width="28" height="34" fill="#ffffff" stroke="#8a4308"/><text x="300" y="149" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="314" y="126" width="28" height="34" fill="#ffffff" stroke="#8a4308"/><text x="328" y="149" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="342" y="126" width="28" height="34" fill="#ffffff" stroke="#8a4308"/><text x="356" y="149" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="370" y="126" width="28" height="34" fill="#ffffff" stroke="#8a4308"/><text x="384" y="149" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="398" y="126" width="28" height="34" fill="#ffffff" stroke="#8a4308"/><text x="412" y="149" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="426" y="126" width="28" height="34" fill="#ffffff" stroke="#8a4308"/><text x="440" y="149" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="454" y="126" width="28" height="34" fill="#ffffff" stroke="#8a4308"/><text x="468" y="149" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="482" y="126" width="28" height="34" fill="#ffffff" stroke="#8a4308"/><text x="496" y="149" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="510" y="126" width="28" height="34" fill="#ffffff" stroke="#8a4308"/><text x="524" y="149" font-size="14" text-anchor="middle" fill="#1a2233">1</text><text x="552" y="149" font-size="14" fill="#8a4308">0x00FF</text><text x="84" y="196" font-size="14" text-anchor="end" fill="#1a2233">结果</text><rect x="90" y="174" width="28" height="34" fill="#eef3fb" stroke="#2456b8"/><text x="104" y="197" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="118" y="174" width="28" height="34" fill="#eef3fb" stroke="#2456b8"/><text x="132" y="197" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="146" y="174" width="28" height="34" fill="#eef3fb" stroke="#2456b8"/><text x="160" y="197" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="174" y="174" width="28" height="34" fill="#eef3fb" stroke="#2456b8"/><text x="188" y="197" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="202" y="174" width="28" height="34" fill="#eef3fb" stroke="#2456b8"/><text x="216" y="197" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="230" y="174" width="28" height="34" fill="#eef3fb" stroke="#2456b8"/><text x="244" y="197" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="258" y="174" width="28" height="34" fill="#eef3fb" stroke="#2456b8"/><text x="272" y="197" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="286" y="174" width="28" height="34" fill="#eef3fb" stroke="#2456b8"/><text x="300" y="197" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="314" y="174" width="28" height="34" fill="#eef3fb" stroke="#2456b8"/><text x="328" y="197" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="342" y="174" width="28" height="34" fill="#eef3fb" stroke="#2456b8"/><text x="356" y="197" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="370" y="174" width="28" height="34" fill="#eef3fb" stroke="#2456b8"/><text x="384" y="197" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="398" y="174" width="28" height="34" fill="#eef3fb" stroke="#2456b8"/><text x="412" y="197" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="426" y="174" width="28" height="34" fill="#eef3fb" stroke="#2456b8"/><text x="440" y="197" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="454" y="174" width="28" height="34" fill="#eef3fb" stroke="#2456b8"/><text x="468" y="197" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="482" y="174" width="28" height="34" fill="#eef3fb" stroke="#2456b8"/><text x="496" y="197" font-size="14" text-anchor="middle" fill="#1a2233">0</text><rect x="510" y="174" width="28" height="34" fill="#eef3fb" stroke="#2456b8"/><text x="524" y="197" font-size="14" text-anchor="middle" fill="#1a2233">0</text><text x="552" y="197" font-size="14" fill="#2456b8">0x00F0</text><text x="320" y="238" font-size="14" text-anchor="middle" fill="#5c6a80">一位十六进制正好四位二进制，按四位一组读掩码最省力</text><text x="320" y="262" font-size="14" text-anchor="middle" fill="#5c6a80">and 清 0，or 置 1，xor 翻转</text><text x="320" y="286" font-size="14" text-anchor="middle" fill="#8a4308">shr 高位补 0，sar 高位补符号位，同一份位两种结果</text></svg>`, caption: `掩码写 1 的位被 and 留下；同一份位模式，shr 与 sar 给出的数完全不同。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `掩码写十进制，读的时候看不出哪几位是 1；一律写十六进制，按四位一组读。`,
          `用 sar 处理无符号数，高位补符号位，得到一个巨大的数；无符号要用 shr。`,
          `移位次数超过 63。x86 只取次数的低 6 位，写 64 实际等于没动。`,
          `用 and 置位、用 or 清位，方向反了，该留的位被清掉。`,
          `混用 not 与 neg。not 只翻位不动标记，neg 取负会改标记，后面接跳转结论差很远。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把 rax 的第 3 位到第 7 位取出来，右对齐放回 rax，其余位清零。`,
          `用 bt 与 bts 各写一遍「测试并置位」，数一数两种写法各用几条指令。`,
          `给颜色值 0xRRGGBB 取出红色分量、放大两倍、再拼回去，写出完整函数。`,
          `解释 xor %rax, %rax 与 xor %eax, %eax 都能清零，两者对 rax 的高 32 位分别做了什么。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：掩码是一张模板，and 清、or 置、xor 翻；右移之前先问自己，这串位是有符号还是无符号。` }
      ]
    },
    {
      id: `amm05`,
      title: `第 5 课 · 跳转：cmp 之后的去向`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：读懂 cmp 与 test 留下的标记，按有符号与无符号各选对条件跳转，并能把 if 翻成标签加跳转。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `跳转指令只做一件事：把 rip 改成某个标签的地址。要不要跳，看 rflags 里的标记。cmp 是「只减不存」：算目的减源，把结果扔掉，只留标记，所以它不破坏任何一只抽屉。test 是「只与不存」：算两边的与，同样只留标记。这两条是绝大多数分支的前置动作，本身不产生值，只产生判断依据。` },
        { t: `p`, text: `条件跳转分成两组，名字很像但看的标记不同。无符号组 ja、jae、jb、jbe 看 CF 与 ZF；有符号组 jg、jge、jl、jle 看 SF、OF、ZF。相等只有一条 je，两组通用。选错组的后果很具体：拿 ja 去比 -1 与 1，-1 在位模式上是全 1，无符号里是最大的数，判断会得到「-1 更大」。这不是指令错，是你把有符号的数交给了无符号的比较。` },
        { t: `p`, text: `编译器的套路是「反着跳」：if (a > b) { 体 } 常被翻成 cmp b, a; jle 跳过; 体; 跳过:。这样正常路径不跳，流水线更顺。手写汇编可以照这个思路，先在纸上把条件反过来写成「什么情况下跳过」，再落标签。标签只是汇编器认的名字，链接之后就变成相对位移，运行时并不存在这个字符串。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个取最大值的函数：一次 cmp、一条条件跳转，不用临时变量。`,
          `把 C 的三元表达式翻成两条跳转，看清编译器为什么有时改用了 cmov。`,
          `判断字符是不是数字：cmp 两个边界，用无符号的 ja 一次挡掉两头。`,
          `写状态机：每个状态一个标签，比较链或跳转表都能实现。`
        ]},
        { t: `h2`, text: `演示 1 · 同一条 cmp，两组结论` },
        { t: `p`, text: `拿 -1 与 1 比。有符号看它是负数，无符号看它是最大的数；下面用两组跳转各判一次，把结论分别放进 r8 与 r9。` },
        { t: `code`, lang: `asm`, code: `    .globl  compare_demo\n    .text\ncompare_demo:\n    movq    $-1, %rax\n    cmpq    $1, %rax          # 算 rax - 1\n    jl      .Lsigned          # 有符号：-1 小于 1，会跳\n    jmp     .Ldone\n.Lsigned:\n    movq    $1, %r8\n    cmpq    $1, %rax\n    jb      .Lunsigned        # 无符号：全 1 反而更大，不跳\n    jmp     .Ldone\n.Lunsigned:\n    movq    $3, %r9\n.Ldone:\n    ret` },
        { t: `p`, text: `返回时 r8 是 1、r9 是 0，说明有符号判 -1 小于 1，无符号判 -1 不小于 1。同一条 cmp、同一份位，两个标记都算出来了，只是两组跳转各取了其中几个。` },
        { t: `h2`, text: `演示 2 · if 反着跳` },
        { t: `p`, text: `取两个参数里较大的一个。这里没有花括号，只有一条「不满足就跳过」的条件跳转，跳过去之后正常往下走。` },
        { t: `code`, lang: `asm`, code: `    .globl  max_of\n    .text\nmax_of:                     # 入参 rdi 与 rsi\n    movq    %rdi, %rax\n    cmpq    %rsi, %rax\n    jge     .Lkeep          # rax 不小于 rsi 就保持\n    movq    %rsi, %rax\n.Lkeep:\n    ret` },
        { t: `p`, text: `AT&T 写成 cmpq %rsi, %rax，算的是 rax - rsi，所以 jge 判断的是 rax 不小于 rsi。操作数顺序写反是这一课最常见的错，错完之后大于小于全反过来，单看某一次运行还发现不了。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">同一条 cmp，两组跳转各答各的</text><rect x="240" y="64" width="160" height="52" rx="10" fill="#2456b8"/><text x="320" y="88" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">cmp 源, 目的</text><text x="320" y="108" font-size="14" text-anchor="middle" fill="#dce7f8">只留标记</text><path d="M300 118L170 158" stroke="#2456b8" stroke-width="3"/><polygon points="168,160 179,156 175,167" fill="#2456b8"/><path d="M340 118L470 158" stroke="#8a4308" stroke-width="3"/><polygon points="472,160 465,167 461,156" fill="#8a4308"/><rect x="36" y="162" width="248" height="88" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="160" y="188" font-size="16" font-weight="700" text-anchor="middle" fill="#1a2233">无符号组</text><text x="160" y="212" font-size="15" text-anchor="middle" fill="#5c6a80">ja jae jb jbe</text><text x="160" y="236" font-size="14" text-anchor="middle" fill="#5c6a80">看 CF 与 ZF</text><rect x="356" y="162" width="248" height="88" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="480" y="188" font-size="16" font-weight="700" text-anchor="middle" fill="#1a2233">有符号组</text><text x="480" y="212" font-size="15" text-anchor="middle" fill="#5c6a80">jg jge jl jle</text><text x="480" y="236" font-size="14" text-anchor="middle" fill="#5c6a80">看 SF OF ZF</text><text x="320" y="280" font-size="14" text-anchor="middle" fill="#8a4308">同一对 -1 与 1：无符号说 -1 更大，有符号说 -1 更小</text></svg>`, caption: `cmp 只产生标记；挑哪一组跳转，等于宣布这串位按什么数来解释。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `cmp 操作数顺序写反。AT&T 是 cmp 源, 目的，算目的减源，顺序错，大小全反。`,
          `拿有符号跳转比地址或长度。地址与长度是无符号，高位一亮符号判断就错。`,
          `以为 test 会改操作数。它只算与、只留标记，两只抽屉都不动。`,
          `用整数这套跳转判浮点结果。浮点有自己的一套比较与标记。`,
          `标签重名。同一个文件里出现两个同名标签，汇编器报 symbol already defined。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个三数取最小的函数，只用 cmp 与条件跳转，不许用 cmov。`,
          `把一段带 else 的 C 代码手翻成汇编，要求正常路径不跳转。`,
          `用 jb 写「字符在 0 到 9 之间」的判断，解释一条无符号比较为什么能同时挡住上下界。`,
          `找一个含无符号长度比较的 C 函数，编译后看它用了哪组跳转，说明为什么不能用 jl。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：cmp 只留标记不留结果，跳转只看标记；先问这串位有没有符号，再挑 jg 那组还是 ja 那组。` }
      ]
    },
    {
      id: `amm06`,
      title: `第 6 课 · 循环：循环计数`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用 dec/jnz 与比较跳转写循环，算清计数器的起止与边界，并知道 loop 指令为什么慢、什么时候不该用。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `循环在机器层面没有专门结构，只有「往回跳」。把一段指令的开头记成标签，末尾一条条件跳转指回这个标签，条件成立就再来一遍。计数器通常放一只寄存器，每圈减一，减到零时 dec 顺手把 ZF 置起来，jnz 看到 ZF 是 0 就不再跳。循环结束不是某条指令宣布的，是跳转条件不再成立。` },
        { t: `p`, text: `计数的方向决定边界怎么写。从 n 数到 0 最省：先 dec，再看 ZF，一条跳转就够。从 0 数到 n 要多一条 cmp，因为 inc 跨过 n 时 ZF 不会自己亮。递减写法有一条致命边界：n 等于 0 时如果先 dec 再判断，0 会先变成全 1，按无符号看是 2 的 64 次方减一，循环几乎停不下来。正确做法是先 test 判零，或者把判断放在减之前。` },
        { t: `p`, text: `loop 指令一条顶两条：dec rcx 加 jnz。但它在现代 CPU 上慢，微码拆开、只认 rcx、还容易被分支预测拖住。手写时优先 dec/jnz，把 rcx 让出来当普通计数器。jrcxz 是「rcx 为零就跳」，适合在循环开头挡掉零次的情况。计数器的宽度也要对：写 ecx 会清零 rcx 高半，如果这个值要参与 64 位地址计算，得确认它是零扩展而不是符号扩展。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `累加数组：一个指针每圈加 8，一个计数器每圈减 1，两条指令推进。`,
          `求字符串长度：指针走到 0 字节为止，不必提前知道长度。`,
          `逐位扫描：计数器从 63 递减到 0，配 bt 一位一位看。`,
          `写嵌套循环：外层计数器必须活到内层用完，别共用一个抽屉。`
        ]},
        { t: `h2`, text: `演示 1 · 递减累加` },
        { t: `p`, text: `rdi 指向 long 数组，rsi 是元素个数。进来先挡零个元素，再进循环；这是递减写法最容易被跳过、也最该写的一步。` },
        { t: `code`, lang: `asm`, code: `    .globl  sum_array\n    .text\nsum_array:\n    xorq    %rax, %rax       # 和清零\n    testq   %rsi, %rsi\n    jz      .Ldone           # 零个元素直接返回 0\n.Lloop:\n    addq    (%rdi), %rax\n    addq    $8, %rdi\n    decq    %rsi\n    jnz     .Lloop\n.Ldone:\n    ret` },
        { t: `p`, text: `每圈取一个 long、指针前进 8、计数减 1，rsi 为 3 时正好跑三圈。把 test 与 jz 去掉再传 0，程序不会返回 0，而是从越界处继续读一直加到回绕，这类错在小样本测试里很难暴露。` },
        { t: `h2`, text: `演示 2 · 递增要多一步` },
        { t: `p`, text: `同样的事换成从 0 数到 n，判断就得挪到循环开头，每圈多一次 cmp 与一条无条件跳回。用无符号的 jae，顺便挡住负数被当成巨大长度的输入。` },
        { t: `code`, lang: `asm`, code: `    .globl  fill_zeros\n    .text\nfill_zeros:                 # rdi 缓冲区，rsi 字节数\n    xorq    %rcx, %rcx\n.Lcheck:\n    cmpq    %rsi, %rcx\n    jae     .Lend           # rcx 不小于 rsi 就停\n    movb    $0, (%rdi,%rcx,1)\n    incq    %rcx\n    jmp     .Lcheck\n.Lend:\n    ret` },
        { t: `p`, text: `cmpq %rsi, %rcx 算的是 rcx - rsi，所以 jae 表示计数已经追平长度。递增版每圈比递减版多两条指令，读起来却更接近人话，改成「按索引写」时不容易绕晕。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">循环是一条往回跳的箭头</text><rect x="90" y="64" width="230" height="46" rx="10" fill="#2456b8"/><text x="205" y="92" font-size="15" text-anchor="middle" fill="#ffffff">rsi = n，rax = 0</text><path d="M205 112V124" stroke="#2456b8" stroke-width="3"/><polygon points="205,126 199,116 211,116" fill="#2456b8"/><rect x="90" y="128" width="230" height="52" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="205" y="150" font-size="15" text-anchor="middle" fill="#1a2233">取一个元素累加</text><text x="205" y="170" font-size="14" text-anchor="middle" fill="#5c6a80">指针加 8</text><path d="M205 182V196" stroke="#2456b8" stroke-width="3"/><polygon points="205,198 199,188 211,188" fill="#2456b8"/><rect x="90" y="202" width="230" height="46" rx="10" fill="#8a4308"/><text x="205" y="230" font-size="15" text-anchor="middle" fill="#ffffff">dec rsi，jnz 回去</text><path d="M90 225H48V154H86" fill="none" stroke="#8a4308" stroke-width="2.5"/><polygon points="88,154 78,148 78,160" fill="#8a4308"/><text x="352" y="100" font-size="14" fill="#5c6a80">dec 顺带把 ZF 置起来</text><text x="352" y="128" font-size="14" fill="#5c6a80">jnz 只看 ZF</text><text x="352" y="156" font-size="14" fill="#5c6a80">loop 一条顶两条</text><text x="352" y="184" font-size="14" fill="#8a4308">但比 dec/jnz 慢</text><text x="320" y="282" font-size="14" text-anchor="middle" fill="#8a4308">n 等于 0 时不先判断，dec 会把 0 变成全 1，循环停不下来</text></svg>`, caption: `循环体末尾那条往回的条件跳转，就是循环的全部；边界判断写在进循环之前。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `递减循环不先判零。n 等于 0 时 dec 变全 1，循环几乎跑不完。`,
          `递增循环漏掉 cmp。inc 不会把 ZF 变成「到达边界」，结果是死循环。`,
          `内外层共用 rcx。内层跑完外层计数已归零，外层只跑一圈。`,
          `用 loop 又指望它快。它只认 rcx，且比 dec/jnz 慢，性能敏感处别用。`,
          `指针与下标混着来。一圈里既加指针又加下标，偏移算两遍，元素隔一个跳一个。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `分别用指针递增与计数递减求字符串长度，比较两条路径的指令条数。`,
          `用递减写法求数组最大值，测空数组与单元素两种边界，说明为什么要先判零。`,
          `写一个双层循环填充 3 行 4 列的字节表，确认内外层计数器不共用。`,
          `把演示 1 的 dec/jnz 换成 loop，说明结果是否一致，以及 loop 只认哪只寄存器。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：循环只是一条往回跳的箭头；递减最省但要先挡零，递增多一条 cmp，loop 能不用就不用。` }
      ]
    },
  ],
};
