/* 喵站 · Rust 掌握 正文分部 p1：第 1–6 课
 *
 * 导出 window.MIAO_RUSTM_P1 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 本机没有跑 rustc，代码按语言规则保守书写，正文只描述预期行为。 */
window.MIAO_RUSTM_P1 = {
  chapters: [
    {
      id: `rum01`,
      title: `第 1 课 · 所有权：值的移动`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看清一个值在 Rust 里只归一个变量所有，赋值到底是搬家还是复印，以及变量离开作用域时到底发生了什么。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `先立一条规矩：每个值都有一个主人，主人就是持有它的那个变量。主人离开作用域那一刻，值被回收。这里没有垃圾回收器巡逻，全部在编译期算清楚：编译器给每个变量标好作用域，谁在哪一行出生、在哪一行消失都清楚，释放代码自动插在那些点上。` },
        { t: `p`, text: `赋值或传参，值要么被搬走，要么被复印。String 这类在堆上存数据的类型，赋值做的是搬家：新变量接过那把唯一的钥匙，旧变量立刻作废，再读它报 borrow of moved value。若两个变量指向同一块堆内存，两人都觉得自己该释放，作用域结束就会释放两次。搬家把责任一次交接清楚。` },
        { t: `p`, text: `i32、bool、char 这类能整个放进栈里的小类型，赋值是复印，旧变量还能用。复印不涉及堆，没有归属争议。判据是有没有实现 Copy。结构体默认不实现，字段全是 Copy 也照样不实现，除非手动派生。要不要 Copy 是设计决定：复制成两份各自独立会不会出问题。` },
        { t: `p`, text: `打个比方。String 像一本登记在名下的书，只有一张借书证，交出去就查不到这本书了；i32 像写着一个数字的便签，抄一份给谁都行。搬家还是复印，看背后有没有唯一的东西要交接。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `函数拿走 String 所有权，调用处再也碰不到它——签名上就是一次交接。`,
          `让编译器替你安排释放时机，不写任何清理代码，也不会漏。`,
          `通过让类型不实现 Copy，逼调用方想清楚「这个值被复制成两份」是否真的安全。`,
          `要保留原值就用克隆，把开销写在明面上。`,
          `把资源（文件句柄、锁）绑在变量上，变量一消失资源必然释放。`
        ]},
        { t: `h2`, text: `演示：搬家与复印各跑一次` },
        { t: `p`, text: `先看 String 的搬家。s1 交给 s2 之后，s1 在编译器眼里已经作废。预期结果：编译不通过，错误原文是 borrow of moved value: s1，指出 s1 被搬走之后还被打印。` },
        { t: `code`, lang: `rust`, code: `fn main() {\n    let s1 = String::from("喵站");\n    let s2 = s1;\n    println!("{}", s2);\n    println!("{}", s1);\n}` },
        { t: `p`, text: `删掉最后那一行就编得过，输出 喵站。s2 没有复制堆上的字符，它接过来的是同一份数据的所有权；s1 失效不是运行时规定，而是编译器在借用检查阶段把它标成已搬走。` },
        { t: `h2`, text: `演示 2 · 复印与显式克隆` },
        { t: `code`, lang: `rust`, code: `fn main() {\n    let a: i32 = 42;\n    let b = a;\n    println!("{} {}", a, b);\n    let c = String::from("笔记");\n    let d = c.clone();\n    println!("{} {}", c, d);\n}` },
        { t: `p`, text: `a 与 b 都能打印，因为 i32 实现了 Copy。String 想留两份必须显式 clone，这一句在堆上真的又分配了一份字符。编译器不替你把 clone 藏起来：复制堆数据，代码里一定看得见这个词。预期输出 42 42 和 笔记 笔记。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">搬家换主人，复印留两份</text><rect x="34" y="66" width="274" height="212" rx="12" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="171" y="92" font-size="16" font-weight="700" text-anchor="middle" fill="#2456b8">搬家：String</text><rect x="56" y="112" width="76" height="44" rx="8" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="94" y="140" font-size="16" text-anchor="middle" fill="#8a4308">s1</text><path d="M62 118L126 150" stroke="#8a4308" stroke-width="2.5"/><path d="M126 118L62 150" stroke="#8a4308" stroke-width="2.5"/><path d="M138 134H204" stroke="#2456b8" stroke-width="3"/><polygon points="208,134 198,128 198,140" fill="#2456b8"/><text x="172" y="124" font-size="14" text-anchor="middle" fill="#2456b8">赋值</text><rect x="212" y="112" width="76" height="44" rx="8" fill="#2456b8"/><text x="250" y="140" font-size="16" text-anchor="middle" fill="#ffffff">s2</text><rect x="56" y="196" width="232" height="52" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="172" y="218" font-size="14" text-anchor="middle" fill="#1a2233">堆上只有一份字符</text><text x="172" y="238" font-size="14" text-anchor="middle" fill="#5c6a80">钥匙交出去，s1 就作废</text><path d="M250 158V192" stroke="#2456b8" stroke-width="2.5"/><polygon points="250,194 244,184 256,184" fill="#2456b8"/><rect x="330" y="66" width="276" height="212" rx="12" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="468" y="92" font-size="16" font-weight="700" text-anchor="middle" fill="#8a4308">复印：i32</text><rect x="356" y="112" width="86" height="52" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="399" y="136" font-size="15" text-anchor="middle" fill="#1a2233">a</text><text x="399" y="156" font-size="14" text-anchor="middle" fill="#5c6a80">42</text><rect x="496" y="112" width="86" height="52" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="539" y="136" font-size="15" text-anchor="middle" fill="#1a2233">b</text><text x="539" y="156" font-size="14" text-anchor="middle" fill="#5c6a80">42</text><path d="M446 138H492" stroke="#8a4308" stroke-width="3"/><polygon points="494,138 484,132 484,144" fill="#8a4308"/><text x="469" y="126" font-size="14" text-anchor="middle" fill="#8a4308">复印</text><text x="468" y="204" font-size="14" text-anchor="middle" fill="#1a2233">栈上两份，各用各的</text><text x="468" y="228" font-size="14" text-anchor="middle" fill="#5c6a80">a 和 b 都还能读</text></svg>`, caption: `有堆数据要交接就是搬家，整块在栈上就是复印；判据是类型有没有实现 Copy。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `搬走之后继续用原变量，报 borrow of moved value；根因是所有权已经交接，原变量名下已经没有值了。`,
          `以为 clone 是免费的，它会在堆上真分配；循环里每轮克隆一次就是性能事故。`,
          `给结构体随手派生 Copy，里面藏着 String 就编不过：Copy 要求每个字段都是 Copy。`,
          `函数参数拿走所有权却不还回来，调用方后面还要用，只能提前克隆一份。`,
          `想手动调用 drop 提前释放，之后变量又被自动释放一次，编译器直接拒绝。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 takes(s: String) 函数，调用后接着用原变量，把报错原文抄下来，再改成传引用让它能继续用。`,
          `造一个含 String 字段的结构体，分别试派生 Copy 与不派生，说明各自能不能编过。`,
          `用 clone 修好一段被搬走的代码，数一下多分配了几次堆内存。`,
          `写一个函数，把收到的 String 原样返回，观察所有权怎么绕一圈回到调用方。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：赋值不是复制数据，而是交接钥匙；Copy 类型复印整张便签，String 交出去的是唯一那张借书证。` }
      ]
    },
    {
      id: `rum02`,
      title: `第 2 课 · 借用：借用规则`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：弄懂 & 与 &mut 的借用规则，知道同一时刻为什么只能有一个可变借用，以及编译器靠什么把这条规则查出来。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `借用就是不交出所有权，只把访问权临时借出去。&T 是只读借用，&mut T 是可变借用。关键差别不在你能不能改，而在同一时刻能有几个：只读借用可以有任意多个，因为它们互不干扰；可变借用同一时刻只能有一个，而且它存在期间不能有任何只读借用。` },
        { t: `p`, text: `理由很实在。假如一份数据同时有一个可变借用和几个只读借用，读的人可能正读到改了一半的状态，这就是数据竞争。Rust 把这条在编译期掐死，宁可让你多写几行作用域，也不让这种 bug 上线。检查发生在借用检查器里：它沿代码往下看，每个借用的有效期到哪结束，重叠就报错。` },
        { t: `p`, text: `借用有效期按最后一次使用算，不必死抠作用域的花括号。借用在最后一次打印之后就结束了，后面再借可变就没问题。可一旦让只读借用活过那次打印，冲突立刻出现。记住「用到哪算到哪」，能省掉一大半莫名其妙的报错。` },
        { t: `p`, text: `再打个比方。只读借用像图书馆里同时发出去好几张阅览证，大家都能看同一本书，谁也不许动笔；可变借用像把书借回家，借书证只有一张，别人这段时间连翻都不能翻。你要动笔改，就得等所有阅览的人把证还回来。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `函数只读大结构体时传引用，避免把整块数据搬进搬出。`,
          `在同一作用域里轮流用 &mut 修改不同字段，让借用区间互不重叠。`,
          `写一个只读统计函数，调用方保留所有权，函数返回后数据还能继续用。`,
          `让函数签名一眼说清「这个函数会不会改你的数据」。`,
          `在循环里反复借用同一份缓冲区，避免每轮都克隆。`
        ]},
        { t: `h2`, text: `演示：读完再借可变就合法` },
        { t: `p`, text: `先把两个只读借用的最后一次使用放在最前面，等它们都结束，再拿可变借用。这段编得过，预期输出 3 和 4：a 打印长度之后就不再被用到，m 的借用从下一行才开始。` },
        { t: `code`, lang: `rust`, code: `fn main() {\n    let mut v = vec![1, 2, 3];\n    let a = &v;\n    println!("{}", a.len());\n    let m = &mut v;\n    m.push(4);\n    println!("{}", m.len());\n}` },
        { t: `p`, text: `现在把 a 的最后一次使用挪到可变借用之后，让两个区间重叠。这段的预期结果是不通过，报 cannot borrow v as mutable because it is also borrowed as immutable，并指出 a 在后面还被打印。` },
        { t: `code`, lang: `rust`, code: `fn main() {\n    let mut v = vec![1, 2, 3];\n    let a = &v;\n    let m = &mut v;\n    m.push(4);\n    println!("{} {}", a.len(), m.len());\n}` },
        { t: `p`, text: `根因不是编译器小气：a 还活着时 v 可能被改，a 读到的未必是它借走时的样子。修法两种：提前把 a 用完，或克隆一份独立数据；前者不花时间，后者花内存。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 260"><rect x="16" y="16" width="608" height="228" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">借用靠时间重叠判断冲突</text><text x="176" y="74" font-size="15" font-weight="700" text-anchor="middle" fill="#8a4308">时间重叠</text><rect x="52" y="88" width="180" height="26" rx="6" fill="#2456b8"/><text x="142" y="107" font-size="14" text-anchor="middle" fill="#ffffff">只读借用 &amp;v</text><rect x="132" y="126" width="180" height="26" rx="6" fill="#8a4308"/><text x="222" y="145" font-size="14" text-anchor="middle" fill="#ffffff">可变借用 &amp;mut v</text><rect x="132" y="84" width="100" height="72" rx="6" fill="none" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="7 5"/><text x="176" y="196" font-size="14" text-anchor="middle" fill="#8a4308">两个借用同时在世，报错</text><text x="468" y="74" font-size="15" font-weight="700" text-anchor="middle" fill="#2456b8">时间错开</text><rect x="356" y="88" width="136" height="26" rx="6" fill="#2456b8"/><text x="424" y="107" font-size="14" text-anchor="middle" fill="#ffffff">只读借用</text><rect x="520" y="126" width="80" height="26" rx="6" fill="#8a4308"/><text x="560" y="145" font-size="14" text-anchor="middle" fill="#ffffff">可变</text><text x="468" y="196" font-size="14" text-anchor="middle" fill="#2456b8">读完再借，通过</text><text x="320" y="226" font-size="14" text-anchor="middle" fill="#5c6a80">借用检查器按最后一次使用划线，区间重叠就拒绝</text></svg>`, caption: `不是看名字，是看两段借用的时间区间有没有交叠。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `同时持有只读与可变借用，报 cannot borrow as mutable；根因是那个只读借用还没结束。`,
          `一边遍历一边 push，报 cannot borrow v as mutable more than once；遍历本身占着一个借用。`,
          `想让函数改参数却传了 &T，报 cannot assign to data behind a reference。`,
          `借了某个字段又在同一段里整体可变借用，一样冲突；这时该分开借两个字段。`,
          `把引用存进结构体却不管生命周期，报 missing lifetime specifier，后面单独一课讲。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 sum(&[i32]) 只读函数，调用后原 Vec 还能继续 push。`,
          `写一个 add_one(&mut i32)，在调用处验证值真的被改了。`,
          `造一段只读与可变借用重叠的代码，把报错原文抄下来，再用缩小使用范围的办法修好。`,
          `写一个函数同时接收 &mut Vec 与 &str，说明这两个参数为什么不能指向同一块数据。`,
          `找出你写过的最频繁克隆的那个循环，改成借用版本，比较改动量。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：借用不换主人，只临时借钥匙；只读可以很多人同时在读，可变只许一个人拿，而且他要等最后一个读者离开。` }
      ]
    },
    {
      id: `rum03`,
      title: `第 3 课 · 生命周期：引用能活多久`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：明白生命周期标注不是延长或缩短借用，而是把「这份引用至少能活多久」写进签名，让编译器拿它和调用方对账。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `生命周期回答一个问题：这个引用指向的数据，在我用它的时候还活着吗。绝大多数时候编译器自己算得出来，你什么都不用写，这叫生命周期省略。规则有三条：每个输入引用各得一个生命周期参数；只有一个输入引用时，输出引用跟它同寿命；有 &self 时，输出跟 self 同寿命。三条用完还推不出来，就必须手写标注。` },
        { t: `p`, text: `标注长这样：fn longest<'a>(x: &'a str, y: &'a str) -> &'a str。它不改变任何值的实际存活时间，只声明一个契约——返回的引用活得不会超过 a，而 a 是 x 与 y 里较短的那个。编译器拿这条契约去检查函数体，调用方拿它去检查返回值能用多久。标注是对编译器说话，不对运行时说话。` },
        { t: `p`, text: `结构体里存引用必须带标注：struct Parser<'a> { text: &'a str }。意思是这个实例不能比它借的那段文本活得久。没有这条，编译器不知道实例该在什么时候失效，也就没法保证里面的引用始终有效。` },
        { t: `p`, text: `比方：生命周期像租房合同上的租期。标注不是让房子多盖几层，而是在合同上写明「我这串钥匙只在租期内有效」，让中介替你跟房东对日期。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个返回较长字符串切片的函数，靠标注让调用方知道返回值依赖哪个入参。`,
          `结构体里直接借一段文本而不复制，省掉一次字符串分配。`,
          `让编译器替你挡住「引用比数据活得久」这类悬垂指针。`,
          `在解析器、迭代器这类零复制组件里，把借用关系写进类型。`,
          `看别人的签名就能判断返回值是不是借了某个参数。`
        ]},
        { t: `h2`, text: `演示：省略规则先兜住` },
        { t: `p`, text: `这里一个标注都没写。因为只有一个输入引用，输出按省略规则自动跟它同寿命，编译器知道返回值借的是 s。这段编得过，预期输出 hello。` },
        { t: `code`, lang: `rust`, code: `fn first_word(s: &str) -> &str {\n    match s.find(' ') {\n        Some(i) => &s[..i],\n        None => s,\n    }\n}\nfn main() {\n    let line = String::from("hello rust");\n    println!("{}", first_word(&line));\n}` },
        { t: `h2`, text: `演示 2 · 两个输入就得写明` },
        { t: `p`, text: `两个输入引用时，省略规则推不出该跟谁，必须写 a 这个参数。它的含义是：返回值的有效期不超过 x、不超过 y，也就是不超过两者中较短的那一个。预期输出 喵站。` },
        { t: `code`, lang: `rust`, code: `fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {\n    if x.len() >= y.len() { x } else { y }\n}\nfn main() {\n    let a = String::from("喵站");\n    let b = "rust";\n    println!("{}", longest(&a, b));\n}` },
        { t: `p`, text: `如果把 longest 的结果存起来，却让较短的输入先失效，编译器会在使用结果的那一行报 does not live long enough。它没有延长任何东西，只是照着契约核对了日期。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">标注写的是契约：不长于较短的那一头</text><text x="52" y="100" font-size="15" fill="#1a2233">x</text><rect x="76" y="80" width="300" height="30" rx="6" fill="#2456b8"/><text x="226" y="101" font-size="14" text-anchor="middle" fill="#ffffff">x 的存活区间</text><text x="52" y="146" font-size="15" fill="#1a2233">y</text><rect x="76" y="126" width="450" height="30" rx="6" fill="#2456b8"/><text x="301" y="147" font-size="14" text-anchor="middle" fill="#ffffff">y 的存活区间更长</text><rect x="76" y="188" width="300" height="30" rx="6" fill="#8a4308"/><text x="226" y="209" font-size="14" text-anchor="middle" fill="#ffffff">返回的引用只能活到这里</text><path d="M376 74V222" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="7 5"/><text x="470" y="204" font-size="14" fill="#8a4308">两者较短的一头</text><text x="320" y="250" font-size="14" text-anchor="middle" fill="#5c6a80">标注不改变真实寿命，只让编译器按这条契约核对调用处</text></svg>`, caption: `返回值活得不会超过最短的那个入参，这就是标注的全部含义。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为加一个标注能让引用活得更久，它只是声明契约，实际寿命由数据决定。`,
          `两个输入写同一个标注却返回函数内部的局部变量，报 does not live long enough。`,
          `结构体存引用忘了标注，报 missing lifetime specifier，然后随手改成拥有的 String。`,
          `给每个引用都写全局寿命，调用处立刻因为「借得太久」被拒。`,
          `函数返回内部创建的 String 的引用，报 cannot return reference to local variable。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把 first_word 改成返回最后一个单词，验证省略规则仍然够用。`,
          `写一个 pick 函数，接收两个 &str 返回较长的那个，手写生命周期标注。`,
          `造一个存 &str 的结构体，实例化后让原字符串提前失效，抄下报错原文。`,
          `把演示 2 的返回值存进变量，让较短的输入先失效，说明编译器在哪一行报错。`,
          `找一个返回引用的函数，判断它能不能靠省略规则省掉标注。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：生命周期标注是对编译器立契约，说明返回值不许活得比谁更久，而不是给数据续命。` }
      ]
    },
    {
      id: `rum04`,
      title: `第 4 课 · 结构体：把数据装起来`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：会用 struct 把相关字段打包，分清方法与关联函数，并弄懂 &self、&mut self、self 在所有权上的差别。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `结构体是有名字的字段集合，每个字段有自己的类型。定义只描述形状，不分配内存；创建实例时每个字段都得给值，少一个编不过。字段默认私有，模块外看不见，需要 pub 才能暴露。` },
        { t: `p`, text: `impl 块里放两类东西。关联函数不带 self，用类型名加双冒号调用，常用来做构造器，比如 new；方法第一个参数是 self、&self 或 &mut self，用实例点号调用。&self 是只读借用，调用完实例还在；&mut self 能改字段；直接写 self 会拿走所有权，调用之后原实例不能再用。` },
        { t: `p`, text: `还有一个实用语法叫结构体更新：在字面量里写 ..other，没写的字段从另一个实例搬过来。注意它搬的是字段所有权，用了之后 other 里被搬走的那些字段也就不能用了。` },
        { t: `p`, text: `比方：结构体像一张表格，字段是表头；关联函数像表格的印刷模板，还没填内容；方法像已经填好的那张表上的操作，你指哪张表，它就改哪张。第一个参数写什么，等于说这次操作是看一眼、动笔改，还是把整张表拿走。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把一组总是一起出现的字段打包，函数签名从五个参数变成一个。`,
          `用关联函数做校验式构造，非法值在 new 里就被拒掉。`,
          `&self 方法做只读查询，一个实例能被多次查询而不用复制。`,
          `&mut self 方法做累加、更新这类原地修改。`,
          `用更新语法复制大部分字段，只改其中一两个。`
        ]},
        { t: `h2`, text: `演示：定义、构造与方法` },
        { t: `p`, text: `Book::new 是关联函数，用类型名调用；is_long 带 &self，用实例调用且只读。字段简写 pages 等价于 pages: pages。这段预期输出 Rust 笔记 true。` },
        { t: `code`, lang: `rust`, code: `struct Book {\n    title: String,\n    pages: u32,\n}\nimpl Book {\n    fn new(title: &str, pages: u32) -> Book {\n        Book { title: String::from(title), pages }\n    }\n    fn is_long(&self) -> bool {\n        self.pages > 300\n    }\n}` },
        { t: `code`, lang: `rust`, code: `fn main() {\n    let b = Book::new("Rust 笔记", 420);\n    println!("{} {}", b.title, b.is_long());\n}` },
        { t: `h2`, text: `演示 2 · 借来改与直接拿走` },
        { t: `p`, text: `add 借 &mut self，改完实例还在；into_total 拿了 self，调用之后 c 就不能再用。把最后一行换成打印 c.n，会报 borrow of moved value。预期输出 5。` },
        { t: `code`, lang: `rust`, code: `struct Counter { n: u32 }\nimpl Counter {\n    fn add(&mut self, step: u32) { self.n += step; }\n    fn into_total(self) -> u32 { self.n }\n}\nfn main() {\n    let mut c = Counter { n: 0 };\n    c.add(5);\n    println!("{}", c.into_total());\n}` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">同一个实例，三种拿法</text><rect x="40" y="74" width="190" height="160" rx="12" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="135" y="100" font-size="16" font-weight="700" text-anchor="middle" fill="#2456b8">Book 实例</text><rect x="56" y="112" width="158" height="38" rx="7" fill="#eef3fb" stroke="#2456b8" stroke-width="1.5"/><text x="135" y="137" font-size="14" text-anchor="middle" fill="#1a2233">title: String</text><rect x="56" y="158" width="158" height="38" rx="7" fill="#eef3fb" stroke="#2456b8" stroke-width="1.5"/><text x="135" y="183" font-size="14" text-anchor="middle" fill="#1a2233">pages: u32</text><text x="135" y="218" font-size="14" text-anchor="middle" fill="#5c6a80">字段一起放在一块</text><rect x="300" y="72" width="300" height="46" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="450" y="101" font-size="14" text-anchor="middle" fill="#1a2233">&amp;self 只读，用完还回来</text><rect x="300" y="132" width="300" height="46" rx="8" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="450" y="161" font-size="14" text-anchor="middle" fill="#1a2233">&amp;mut self 可改，用完还回来</text><rect x="300" y="192" width="300" height="46" rx="8" fill="#8a4308"/><text x="450" y="221" font-size="14" text-anchor="middle" fill="#ffffff">self 拿走，调用后实例失效</text><path d="M234 96H296M234 156H296M234 216H296" stroke="#2456b8" stroke-width="2.5"/><polygon points="298,96 288,90 288,102" fill="#2456b8"/><polygon points="298,156 288,150 288,162" fill="#2456b8"/><polygon points="298,216 288,210 288,222" fill="#2456b8"/><text x="320" y="268" font-size="14" text-anchor="middle" fill="#5c6a80">方法写在 impl 里，第一个参数决定它拿的是什么</text></svg>`, caption: `同一份字段，三种方法签名对应看、改、拿走三件事。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `构造时漏字段，报 missing field，然后拿默认值掩盖了本该填的那个值。`,
          `在 &self 方法里改字段，报 cannot assign to field, as it is behind a shared reference。`,
          `调用完 self 方法还想用原实例，报 borrow of moved value。`,
          `用更新语法搬走字段，之后又去读旧实例的那个字段。`,
          `方法名和字段名撞车，调用处看不出哪个是动作哪个是数据。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `定义一个 Rectangle，两个字段，写 area(&self) 与 scale(&mut self, f64)。`,
          `给上一题加一个关联函数 square(side: f64) 作为构造器。`,
          `写一个方法链，每一步都 &mut self 并返回 &mut Self，验证能连续调用。`,
          `造一个用结构体更新语法的例子，指出哪个字段被搬走后再也用不了。`,
          `把一个有五个参数的函数改成接收结构体，比较调用处的可读性。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：结构体把一起用的字段绑成一个名字；&self 是借来看，&mut self 是借来改，self 是直接拿走。` }
      ]
    },
    {
      id: `rum05`,
      title: `第 5 课 · 枚举：几种可能的状态`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用枚举把「只会是这几种情况之一」写进类型，用 match 一次处理全，并搞清 Option 与 Result 为什么值得天天用。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `枚举的每个变体就是候选之一，一个值在任一时刻只能属于一个变体。和很多语言不同，Rust 的变体可以带数据，而且每个变体带的数据可以不一样。这让你把「状态」和「这个状态需要的信息」绑在一起，而不是字段全开、再靠 if 判断哪个字段此刻有效。` },
        { t: `p`, text: `match 是处理枚举的主力：它按变体展开，每个分支只在那一个变体下能读对应字段。编译器要求穷尽——少写一个变体直接报错，这比运行到一半才遇到没处理的情况强得多。不想列全时可以用下划线兜底，但那等于主动关掉编译器的提醒。` },
        { t: `p`, text: `Option 是「可能有值」的标准枚举：Some 带着值，None 什么都没有。标准库用 Option 取代了空指针，调用方必须先 match 或显式取出才能用里面的东西。Result 是它的兄弟，Ok 带成功值，Err 带错误值，专门处理会失败的操作，下一课接着用。` },
        { t: `p`, text: `比方：枚举像电器的档位旋钮，物理上只可能停在其中一个档；旋钮上的标签是变体，标签旁写的功率范围就是变体携带的数据。match 像一张按档位列好的操作表，少写一档，这张表就不完整。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `用枚举表示订单状态，待支付、已支付、已发货各带自己的时间戳。`,
          `用 Option 表示「可能查不到」，调用处必须处理没找到。`,
          `用 match 把一组变体各走一条路径，新增变体时编译器提醒你补分支。`,
          `用 Result 把成功值和失败原因放进同一个返回值。`,
          `用枚举代替一串布尔开关，非法组合直接写不出来。`
        ]},
        { t: `h2`, text: `演示：带数据的变体与 match` },
        { t: `p`, text: `Circle 带一个半径，Rect 带宽高，两个变体的数据形状完全不同。match 按变体展开，每个分支里拿到的字段就是那个变体真正携带的。这段预期输出 12.56。` },
        { t: `code`, lang: `rust`, code: `enum Shape { Circle(f64), Rect { w: f64, h: f64 } }\nfn area(s: &Shape) -> f64 {\n    match s {\n        Shape::Circle(r) => 3.14 * r * r,\n        Shape::Rect { w, h } => w * h,\n    }\n}\nfn main() { println!("{}", area(&Shape::Circle(2.0))); }` },
        { t: `h2`, text: `演示 2 · Option 逼你把没有也写上` },
        { t: `p`, text: `find_user 在找不到时返回 None。调用处用 match 分开处理，两个分支都写了才不会漏。把 None 分支删掉，编译器会当场报非穷尽。这段预期输出 找到 小北。` },
        { t: `code`, lang: `rust`, code: `fn find_user(id: u32) -> Option<String> {\n    if id == 7 { Some(String::from("小北")) } else { None }\n}\nfn main() {\n    match find_user(7) {\n        Some(name) => println!("找到 {}", name),\n        None => println!("没找到"),\n    }\n}` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一个值只能停在一个变体上</text><rect x="40" y="76" width="176" height="164" rx="12" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="128" y="102" font-size="16" font-weight="700" text-anchor="middle" fill="#2456b8">Shape</text><rect x="56" y="114" width="144" height="34" rx="7" fill="#eef3fb" stroke="#2456b8" stroke-width="1.5"/><text x="128" y="136" font-size="14" text-anchor="middle" fill="#1a2233">Circle(f64)</text><rect x="56" y="154" width="144" height="34" rx="7" fill="#eef3fb" stroke="#2456b8" stroke-width="1.5"/><text x="128" y="176" font-size="14" text-anchor="middle" fill="#1a2233">Rect w h</text><rect x="56" y="194" width="144" height="34" rx="7" fill="#ffffff" stroke="#5c6a80" stroke-width="1.5" stroke-dasharray="6 4"/><text x="128" y="216" font-size="14" text-anchor="middle" fill="#5c6a80">Empty</text><rect x="286" y="86" width="322" height="40" rx="8" fill="#2456b8"/><text x="447" y="112" font-size="14" text-anchor="middle" fill="#ffffff">Circle(r) =&gt; 3.14 * r * r</text><rect x="286" y="140" width="322" height="40" rx="8" fill="#2456b8"/><text x="447" y="166" font-size="14" text-anchor="middle" fill="#ffffff">Rect w h =&gt; w * h</text><rect x="286" y="194" width="322" height="40" rx="8" fill="#8a4308"/><text x="447" y="220" font-size="14" text-anchor="middle" fill="#ffffff">Empty =&gt; 0.0（少写就报错）</text><path d="M222 131H282M222 171H282M222 211H282" stroke="#2456b8" stroke-width="2.5"/><polygon points="284,131 274,125 274,137" fill="#2456b8"/><polygon points="284,171 274,165 274,177" fill="#2456b8"/><polygon points="284,211 274,205 274,217" fill="#2456b8"/><text x="320" y="268" font-size="14" text-anchor="middle" fill="#5c6a80">match 少一个变体就编不过：编译器替你数全</text></svg>`, caption: `枚举约束的是「只可能是哪几种」，match 负责把每种都交代清楚。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `match 漏变体，报 non-exhaustive patterns，然后随手加下划线把提醒关掉。`,
          `对 Option 直接 unwrap，遇到 None 时 panic，进程当场挂。`,
          `以为 Option 就是空指针，忘了它必须显式取出才能用里面的值。`,
          `用多个布尔字段表示状态，出现了两个都为真的非法组合。`,
          `在 match 分支里把值当引用用，报 mismatched types，多一层解引用就好。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `定义 Message 枚举，三种变体各带不同数据，写一个函数返回它的摘要。`,
          `给演示 1 的 Shape 加一个 Triangle，先看编译报错，再补分支。`,
          `写一个返回 Option 的查找函数，调用处分别处理 Some 与 None。`,
          `把一段用两个布尔值表示的状态改成枚举，列出原来能构造出的非法组合。`,
          `把 match 改成 if let，说明哪些情况不适合这么改。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：枚举把「几种可能」写成一个类型，match 逼你把每种可能都交代清楚，Option 让没有也变成必须处理的情况。` }
      ]
    },
    {
      id: `rum06`,
      title: `第 6 课 · trait：共享行为的契约`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用 trait 描述一组类型共同会做的事，给类型实现它，并会用 trait bound 让泛型函数只接受具备该行为的类型。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `trait 是一份行为契约：它列出若干方法签名，谁实现它，谁就得提供这些方法。和继承不同，trait 不描述「是什么」，只描述「能做什么」，而且一个类型可以实现任意多个 trait，不受单继承限制。` },
        { t: `p`, text: `实现写在 impl Trait for Type 里。trait 可以带默认方法：方法体先给一份通用实现，实现者不覆盖就直接用，需要特化时再覆盖。默认方法里还能调用同一 trait 的其他方法，于是你只要求实现者提供最少的那一两个方法，其余自动获得。` },
        { t: `p`, text: `trait bound 写在泛型签名里：fn notify<T: Summary>(item: &T)。意思是「我不关心 T 是什么，只要它会 summarize」。编译器据此允许你在函数体里调用这个方法；传进来的类型没实现，调用处直接报错。后面单独一课讲泛型时会反复用到这套写法。` },
        { t: `p`, text: `比方：trait 像招聘启事上的岗位要求——会开车、会报账，不问你毕业于哪所学校；impl 就是这个人来证明自己会；trait bound 是门卫手里的清单，清单上没有的能力，连门都进不来。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `给多种类型写同一个摘要方法，循环里统一调用。`,
          `用默认方法提供通用实现，实现者只写真正不同的那部分。`,
          `用 trait bound 让排序、打印、序列化这类函数只接受能胜任的类型。`,
          `给第三方类型实现自己的 trait，扩展行为而不改原类型。`,
          `把「必须能比较」写进签名，调用方传错类型当场报错。`
        ]},
        { t: `h2`, text: `演示：一个 trait 两份实现` },
        { t: `p`, text: `Summary 只要求一个方法，Post 提供了自己的写法。调用处不关心 p 是结构体还是别的，只要它实现了 Summary 就能 summarize。这段预期输出 所有权 有 12 个赞。` },
        { t: `code`, lang: `rust`, code: `trait Summary {\n    fn summarize(&self) -> String;\n}\nstruct Post { title: String, likes: u32 }\nimpl Summary for Post {\n    fn summarize(&self) -> String { format!("{} 有 {} 个赞", self.title, self.likes) }\n}\nfn main() {\n    let p = Post { title: String::from("所有权"), likes: 12 };\n    println!("{}", p.summarize());\n}` },
        { t: `h2`, text: `演示 2 · 默认方法与 bound` },
        { t: `p`, text: `Note 只实现了 title，summary 用 trait 里的默认实现，拼出来的句子是自动获得的。show 的签名写了 T: Summary，所以函数体里能放心调用 summary。这段预期输出 《借用规则》。` },
        { t: `code`, lang: `rust`, code: `trait Summary {\n    fn title(&self) -> String;\n    fn summary(&self) -> String { format!("《{}》", self.title()) }\n}\nstruct Note;\nimpl Summary for Note {\n    fn title(&self) -> String { String::from("借用规则") }\n}\nfn show<T: Summary>(item: &T) { println!("{}", item.summary()); }\nfn main() { show(&Note); }` },
        { t: `p`, text: `把 show 的 bound 删掉再编，函数体里调用 summary 那一行会报 method not found。bound 不是装饰，它是函数体里那些方法调用的许可证。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">实现是证明，bound 是门槛</text><rect x="34" y="80" width="126" height="48" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="97" y="110" font-size="15" text-anchor="middle" fill="#1a2233">Post</text><rect x="34" y="150" width="126" height="48" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="97" y="180" font-size="15" text-anchor="middle" fill="#1a2233">Note</text><rect x="212" y="88" width="188" height="102" rx="10" fill="#2456b8"/><text x="306" y="114" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">trait Summary</text><text x="306" y="140" font-size="14" text-anchor="middle" fill="#dce7f8">title 必须实现</text><text x="306" y="164" font-size="14" text-anchor="middle" fill="#dce7f8">summary 有默认实现</text><path d="M164 104L208 120M164 174L208 158" stroke="#2456b8" stroke-width="2.5"/><polygon points="210,120 199,117 202,128" fill="#2456b8"/><polygon points="210,158 199,155 202,166" fill="#2456b8"/><text x="186" y="98" font-size="14" text-anchor="middle" fill="#2456b8">impl</text><rect x="450" y="104" width="158" height="70" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="529" y="130" font-size="14" text-anchor="middle" fill="#1a2233">fn show</text><text x="529" y="154" font-size="14" text-anchor="middle" fill="#8a4308">T: Summary</text><path d="M404 138H446" stroke="#8a4308" stroke-width="3"/><polygon points="448,138 438,132 438,144" fill="#8a4308"/><text x="320" y="226" font-size="14" text-anchor="middle" fill="#8a4308">没实现 Summary 的类型，连 show 的门都进不来</text><text x="320" y="252" font-size="14" text-anchor="middle" fill="#5c6a80">默认方法省掉重复实现，bound 换来函数体里调用的许可</text></svg>`, caption: `trait 只管会做什么；impl 是证明，bound 是进门的清单。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `实现 trait 时方法签名对不上，报 method has an incompatible type for trait。`,
          `默认方法里调用了没声明的方法，报 no method found。`,
          `trait 方法忘了加 &self，调用处报 cannot call method。`,
          `泛型函数忘写 bound，函数体里调方法时报 method not found，只能改签名补上。`,
          `给外部类型实现外部 trait，孤儿规则不允许，编译直接拒绝。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `定义 trait Greet 带默认方法，给两个结构体实现，其中一个覆盖默认实现。`,
          `写一个接收 trait bound 的函数，分别传两个不同类型验证都能用。`,
          `故意漏实现一个方法，抄下编译器报错，说出它要求你补哪个。`,
          `给标准库类型实现一个自己的 trait，说明孤儿规则允许的边界在哪。`,
          `把演示 2 的 bound 改成同时要求两个 trait，观察调用处的约束变化。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：trait 只问会不会做，不问是什么；impl 是证明，bound 是门槛，默认方法让证明尽量短。` }
      ]
    }
  ]
};
