/* 喵站 · Rust 精通 正文分部 p1：第 1–6 课
 *
 * 导出 window.MIAO_RUSTX_P1 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 代码块按保守写法给出，文中输出是预期结果；抽检过的几段在本机 rustc 1.93 下编过。 */
window.MIAO_RUSTX_P1 = {
  chapters: [
    {
      id: `rux01`,
      title: `第 1 课 · 借用进阶：借用拆分`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：弄清借用的有效期到哪结束、为什么同一个结构体的两个字段能同时可变借，以及重借和拆分失败时编译器到底在护着什么。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `借用规则只有两条：同一时刻要么一个可变借用，要么任意多个不可变借用；可变借用活着时，原变量既不能读也不能动。让人卡住的不是规则，而是活到哪。旧规则按作用域算，出大括号才还；现在按最后一次使用算（NLL），最后用到借条的地方一过就作废。像借车，不是租一整天，而是钥匙交出去到最后一次熄火。` },
        { t: `p`, text: `拆分借用把观察粒度放到了字段。s.x 和 s.y 是两个不同位置，同时各发一把可变借用互不相干——像一根长棍从中间锯开，两个人各拿一段，谁也够不到谁。但这条只对直接写出来的字段路径成立：一旦先调用收 &mut self 的方法，整个 s 就被借走了，再借任何字段都撞车。` },
        { t: `p`, text: `重借是 &mut *r 这层隐式动作：把 &mut T 交给同样要 &mut T 的函数，编译器不会移走 r，而是临时再发一张借条，返回时归还。循环里反复传 &mut 之所以合法靠的就是它；塞进 Vec 就不行，那要求借条活得比 r 还长。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把结构体两个字段分别交给两个函数改，不必给整体加锁。`,
          `写解析器时同时持有输入游标与输出缓冲的可变引用。`,
          `用重借把长借用临时转手，不用改签名或加生命周期。`,
          `判断一段借用报错是真冲突，还是作用域写得比实际使用更宽。`
        ]},
        { t: `h2`, text: `演示 1 · 借用到哪结束` },
        { t: `p`, text: `下面这段把借用的结束点摆在明面上：r 的最后一次使用在 push 之前，所以 push 合法。` },
        { t: `code`, lang: `rust`, code: `fn main() {\n    let mut v = vec![1, 2, 3];\n    let r = &v[0];\n    println!("first = {}", r);\n    v.push(4);\n    println!("len = {}", v.len());\n}` },
        { t: `p`, text: `预期输出 first = 1 与 len = 4。把 println 挪到 push 之后，编译器会报 E0502：cannot borrow v as mutable because it is also borrowed as immutable。不是借用不能太长，而是你把 r 用到了那一步。` },
        { t: `code`, lang: `rust`, code: `struct Pair { left: Vec<i32>, right: Vec<i32> }\nfn main() {\n    let mut p = Pair { left: vec![1], right: vec![2] };\n    let a = &mut p.left;\n    let b = &mut p.right;\n    a.push(10);\n    b.push(20);\n    println!("{} {}", a.len(), b.len());\n}` },
        { t: `p`, text: `预期输出 2 2。两个可变借用能同时存在，因为借的是两个不同字段；把 a、b 换成两次整体借用 p，立刻报 E0499。编译器不看你有没有用到别的字段，只看借用的位置重不重叠。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">规则没变，变的是借条的终点</text><rect x="40" y="70" width="560" height="62" rx="11" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="60" y="96" font-size="15" fill="#1a2233">旧规则：借条活到作用域结束</text><text x="60" y="120" font-size="14" fill="#8a4308">push 落在作用域里，报 E0502</text><rect x="40" y="150" width="560" height="62" rx="11" fill="#2456b8"/><text x="60" y="176" font-size="15" font-weight="700" fill="#ffffff">NLL：借条活到最后一次使用</text><text x="60" y="200" font-size="14" fill="#dce7f8">println 之后借条作废，push 合法</text><text x="320" y="244" font-size="14" text-anchor="middle" fill="#5c6a80">同一段代码，两种判法的差别只在终点画在哪</text></svg>`, caption: `借用的寿命由最后一次使用决定；画错终点，就会把合法代码判成冲突。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `先借字段再调方法，报 E0499，因为方法要整个 s；把方法调用挪到借用之前。`,
          `以为 NLL 能救一切：借用存进结构体后寿命由容器定，不是最后一次读。`,
          `match 分支里借了 s、分支外又想改，先把结果算成值再改。`,
          `v.push(v.len()) 报 E0502，len 的借用跨进了参数求值；先存 n。`,
          `把 &mut 存起来传，签名多出一堆生命周期；能重借就重借。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个结构体，两个字段都是 Vec，用一个函数同时给两边 push，不许整体借两次。`,
          `把演示 1 的 println 挪到 push 之后，抄下报错编号与原文，说明 r 活到了哪一行。`,
          `写一个接收 &mut Vec 的函数，在循环里调十次，观察是否需要生命周期标注并解释原因。`,
          `找一段你为绕开借用报错写下的 clone，改成拆分借用或重借，比较多复制了什么。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：借条的有效期到它最后一次被用到为止；能拆到字段就别借整个结构体，能重借就别存起来。` }
      ]
    },
    {
      id: `rux02`,
      title: `第 2 课 · trait 对象：运行时多态`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清 dyn Trait 与泛型各自把决定推迟到了什么时候，看清胖指针里那两根指针各指向什么，并知道一条 trait 为什么有时候装不进虚表。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `泛型是编译期换装：每传一种类型就复制一份函数体，类型在运行时互不认识。trait 对象是运行期换装：&dyn Shape 只保证能 area、能 name，圆还是方跑到那一刻才知道。两者都叫多态，代价相反——泛型零开销但代码膨胀，dyn 一份代码但每次调用绕一次表。` },
        { t: `p`, text: `拿插座转换头打比方。墙上只有一个口，手里有英标、德标、国标三台电器；转换头不关心里面是哪国电路，只保证插上去能通电。dyn Shape 就是那个转换头，trait 里的方法就是背面焊死的孔位；数据还在原地，转换头只多带一张写着怎么调的对照表。` },
        { t: `p`, text: `落到内存上，&dyn Shape 是胖指针，两个机器字：一个指向数据，一个指向虚表。虚表是函数指针数组，按方法固定顺序排，后面跟着 size、align 和 drop。调用 s.area() 时不看静态类型，而是查第二根指针跳到对应槽位，所以每次都是一次间接跳转，分支预测帮不上忙。` },
        { t: `p`, text: `不是所有 trait 都装得进去。对象安全要求方法不带泛型参数、不返回 Self、没有关联常量。理由很直接：虚表大小固定，泛型方法每种类型一个版本塞不下；返回 Self 要求调用处知道类型多大，dyn 恰恰不知道。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `插件系统：配置里写插件名，运行时造出 Box<dyn Plugin>，主循环只认接口。`,
          `把不同来源的错误塞进同一个 Vec<Box<dyn Error>>，一路向上抛。`,
          `存储层可替换：文件与内存两种实现共用一个 trait，测试时换了不改调用处。`,
          `事件分发：HashMap 里存 Box<dyn Fn(&Event)>，按事件名找处理器。`
        ]},
        { t: `h2`, text: `演示 1 · 一张形状表` },
        { t: `p`, text: `先定义接口与两个实现，impl 块里的方法签名必须与 trait 一模一样。` },
        { t: `code`, lang: `rust`, code: `trait Shape { fn area(&self) -> f64; fn name(&self) -> &str; }\nstruct Circle { r: f64 }\nstruct Rect { w: f64, h: f64 }\nimpl Shape for Circle {\n    fn area(&self) -> f64 { 3.14 * self.r * self.r }\n    fn name(&self) -> &str { "circle" }\n}\nimpl Shape for Rect {\n    fn area(&self) -> f64 { self.w * self.h }\n    fn name(&self) -> &str { "rect" }\n}` },
        { t: `p`, text: `真正把多态跑起来的是下面这段 main：一个 Vec 里装两种类型，靠 Box<dyn Shape> 抹平。` },
        { t: `code`, lang: `rust`, code: `fn main() {\n    let shapes: Vec<Box<dyn Shape>> = vec![\n        Box::new(Circle { r: 1.0 }),\n        Box::new(Rect { w: 2.0, h: 3.0 }),\n    ];\n    for s in &shapes {\n        println!("{} {:.2}", s.name(), s.area());\n    }\n}` },
        { t: `p`, text: `预期输出 circle 3.14 与 rect 6.00。两个 Box 指向堆上形状各异的值，Vec 里装的是两个同样大小的胖指针；循环里 s 的静态类型不暴露背后是谁。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">dyn 是两根指针，不是一根</text><rect x="32" y="100" width="152" height="84" rx="11" fill="#2456b8"/><text x="108" y="128" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">胖指针</text><text x="108" y="154" font-size="14" text-anchor="middle" fill="#dce7f8">第一字 → 数据</text><text x="108" y="174" font-size="14" text-anchor="middle" fill="#dce7f8">第二字 → 虚表</text><rect x="248" y="76" width="140" height="60" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="318" y="100" font-size="15" text-anchor="middle" fill="#1a2233">Circle 实例</text><text x="318" y="122" font-size="14" text-anchor="middle" fill="#5c6a80">r 一个 f64</text><rect x="452" y="64" width="156" height="176" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="530" y="88" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">虚表</text><text x="530" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">area</text><text x="530" y="138" font-size="14" text-anchor="middle" fill="#5c6a80">name</text><text x="530" y="162" font-size="14" text-anchor="middle" fill="#5c6a80">size 与 align</text><text x="530" y="186" font-size="14" text-anchor="middle" fill="#5c6a80">drop</text><text x="530" y="216" font-size="14" text-anchor="middle" fill="#8a4308">顺序固定</text><path d="M186 128H244" stroke="#2456b8" stroke-width="3"/><polygon points="246,128 236,122 236,134" fill="#2456b8"/><path d="M186 162C260 200 380 196 448 168" fill="none" stroke="#8a4308" stroke-width="2.5"/><polygon points="450,166 439,164 443,175" fill="#8a4308"/><text x="320" y="266" font-size="14" text-anchor="middle" fill="#5c6a80">调用 s.area() 时查第二根指针，跳到固定槽位，代价是一次间接跳转</text></svg>`, caption: `数据在左，虚表在右；dyn 只是把「怎么调」这件事推迟到了运行期。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `在 dyn 上调泛型方法，报 the trait cannot be made into an object；把泛型参数挪到 trait 上。`,
          `写 let s: dyn Shape = ...，报 size 未知；dyn 永远得套一层指针。`,
          `trait 里写了返回 Self 的方法，整条 trait 失去对象安全；改成返回 Box<dyn Shape>。`,
          `以为 dyn 很慢：一次虚表跳转而已；真正贵的是每个元素单独 Box 一次。`,
          `对 dyn 直接用 == 比较，报错说无法比较；等值比较要求 Self 大小已知。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给演示加第三个形状，只写 impl，主循环一行不改，说明这份扩展性是虚表给的。`,
          `写一条带泛型方法的 trait，试着放进 Box<dyn ...>，抄下报错再改写通过。`,
          `用枚举重写演示里的形状表，比较两种写法在加第四种形状时各改几处。`,
          `写一个接收 &[Box<dyn Shape>] 的函数返回总面积，说明参数为何不能写成 &[dyn Shape]。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：泛型在编译期把类型摊开，dyn 在运行期查表；表装不下的 trait，就不是对象安全的。` }
      ]
    },
    {
      id: `rux03`,
      title: `第 3 课 · 并发：channel 通信`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：弄清线程闭包为什么要 move、Sender 能克隆而 Receiver 不能是什么用意，以及消息在线程之间是怎么搬家的。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `thread::spawn 要一个 'static 闭包：新线程可能比创建它的函数活得久，所以不能借用栈上的临时值。move 把用到的变量整个搬进去，搬完主线程再用就报 moved。join 返回 Result，线程 panic 时你拿到 Err，panic 不会悄悄消失。` },
        { t: `p`, text: `mpsc 是 multiple producer, single consumer。channel() 造出一对 (Sender, Receiver)。Sender 能 Clone，可以复制任意多份发给不同线程；Receiver 故意不能 Clone。这不是漏做，而是把多个消费者抢同一条消息这类 bug 变成写不出来的代码。` },
        { t: `p`, text: `类比邮局信箱。生产者是投递员，克隆出来的 Sender 都是同一个信箱的投口；只有一个收件人拿钥匙。send 收的是 T 不是 &T，因为投进去的是所有权——信交出去就不再属于你。所有投口关掉（Sender 被 drop），rx 才会收到结束信号，for msg in rx 才会停。` },
        { t: `p`, text: `它和共享状态是两条路：共享状态靠锁排队，channel 让数据搬一次家，谁手里有消息谁说了算。后者更好推理——不用想几个线程在看内存，只想消息躺在谁的队列里。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把一个大文件的解析拆给四个线程，结果发回主线程汇总。`,
          `后台采集线程把日志行投进 channel，主线程空闲时批量落盘。`,
          `用 channel 做优雅停机：主线程发一条 Stop，工作线程收到后退出。`,
          `把回调式接口包一层：回调里 send，外层用 recv 变成阻塞式调用。`
        ]},
        { t: `h2`, text: `演示 1 · 三个线程一个信箱` },
        { t: `p`, text: `三个线程各克隆投口，各发一个数，主线程负责收。注意 drop(tx)：主线程那份不扔掉，接收端的循环就等不到结束。` },
        { t: `code`, lang: `rust`, code: `use std::sync::mpsc;\nuse std::thread;\nfn main() {\n    let (tx, rx) = mpsc::channel();\n    for id in 0..3 {\n        let t = tx.clone();\n        thread::spawn(move || { t.send(id * 10).unwrap(); });\n    }\n    drop(tx);\n    for msg in rx { println!("{}", msg); }\n}` },
        { t: `p`, text: `预期输出 0、10、20 三行，顺序不保证——谁先抢到调度谁先投。只要有一个线程 panic 没发出去，你只看到两个数，循环照样结束，因为那个线程的 Sender 也被 drop 了。` },
        { t: `h2`, text: `演示 2 · 结果回传` },
        { t: `p`, text: `第二段把投口 move 进闭包，闭包结束时自动 drop，接收端因此能自然收尾；join 放在 collect 之前也不会丢消息，因为 channel 是无界缓冲。` },
        { t: `code`, lang: `rust`, code: `use std::sync::mpsc;\nuse std::thread;\nfn main() {\n    let (tx, rx) = mpsc::channel();\n    let h = thread::spawn(move || {\n        for i in 1..=3 { tx.send(i * i).unwrap(); }\n    });\n    h.join().unwrap();\n    let v: Vec<i32> = rx.into_iter().collect();\n    println!("{:?}", v);\n}` },
        { t: `p`, text: `预期输出 [1, 4, 9]。join 在 collect 之前也没问题：队列替你把消息存着。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">多个投口，一个收件人</text><rect x="34" y="66" width="122" height="40" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="95" y="92" font-size="14" text-anchor="middle" fill="#1a2233">线程 A 的投口</text><rect x="34" y="118" width="122" height="40" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="95" y="144" font-size="14" text-anchor="middle" fill="#1a2233">线程 B 的投口</text><rect x="34" y="170" width="122" height="40" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="95" y="196" font-size="14" text-anchor="middle" fill="#1a2233">线程 C 的投口</text><rect x="212" y="92" width="170" height="94" rx="11" fill="#2456b8"/><text x="297" y="118" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">channel 队列</text><text x="297" y="142" font-size="14" text-anchor="middle" fill="#dce7f8">无界缓冲，先到先排</text><text x="297" y="164" font-size="14" text-anchor="middle" fill="#dce7f8">投口可克隆</text><rect x="438" y="104" width="168" height="70" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="522" y="128" font-size="15" text-anchor="middle" fill="#1a2233">Receiver</text><text x="522" y="152" font-size="14" text-anchor="middle" fill="#8a4308">只有一个，不可克隆</text><path d="M158 86L208 112M158 138H208M158 190L208 164" stroke="#2456b8" stroke-width="2.5"/><polygon points="210,112 200,108 201,119" fill="#2456b8"/><polygon points="210,138 200,132 200,144" fill="#2456b8"/><polygon points="210,164 200,160 201,171" fill="#2456b8"/><path d="M384 138H434" stroke="#8a4308" stroke-width="3"/><polygon points="436,138 426,132 426,144" fill="#8a4308"/><text x="320" y="222" font-size="14" text-anchor="middle" fill="#5c6a80">send 传的是所有权：投出去的信不再属于你</text><text x="320" y="248" font-size="14" text-anchor="middle" fill="#8a4308">所有 Sender 被 drop，接收端的循环才会结束</text></svg>`, caption: `投口可以复制很多份，钥匙只有一把；最后一把投口关掉，信箱才算关门。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `忘了 drop 主线程那份 tx，for msg in rx 永远不结束，程序挂住。`,
          `闭包里借用外部变量，报 may outlive the current function；加 move。`,
          `send 失败就 unwrap：接收端已退出时返回 Err，正确做法是 break。`,
          `以为消息按发送顺序到达：多线程谁先 send 不确定，要顺序就只留一个生产者。`,
          `用共享 Vec 代替 channel 又不加锁，编译过不了；硬用 unsafe 就请回了数据竞争。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `改成四个生产者，每个发十条带编号的消息，统计总数并解释为何一定是四十。`,
          `去掉 drop(tx) 跑一次，看会发生什么，再说明接收端靠什么判断结束。`,
          `写两阶段流水线：先解析成数字，再累加，中间用一个 channel 串起来。`,
          `把演示 2 的 collect 换成手动接收，收到第一个偶数就 break，观察发送端拿到什么。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：channel 把数据搬家，所有权随消息转移；投口能复制，钥匙只有一把，全部关掉循环才结束。` }
      ]
    },
    {
      id: `rux04`,
      title: `第 4 课 · 并发：Send 约束`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清 Send 与 Sync 各自在描述什么、为什么 Rc 过不了线程边界，以及 Arc 套 Mutex 之后那把锁到底锁住了什么。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `Send 说的是所有权能不能搬到另一个线程；Sync 说的是 &T 能不能同时被多个线程持有，即 &T: Send 等价于 T: Sync。两者不是一回事：Cell 是 Send 不是 Sync，两个线程同拿 &Cell 会撕裂；MutexGuard 不是 Send，A 线程加锁 B 线程解锁是未定义行为。` },
        { t: `p`, text: `编译器大多靠推导：字段全是 Send，结构体就是 Send。裸指针、Rc、RefCell 这类内部有非原子计数的类型被标成 !Send。unsafe impl Send for X 是你向编译器打保票，保错了就是数据竞争，而且它再不帮你查——这句 unsafe 换来的不是能力，是责任。` },
        { t: `p`, text: `类比：Send 像整机能不能搬走，Sync 像机器留在原地、几个工位能否同时伸手进去。Rc 的计数记在便利贴上，两人同时划一笔就漏账，所以它连搬都不行。Arc 把计数换成原子操作，但只保证计数不错；数据要改还得加锁。` },
        { t: `p`, text: `Arc<Mutex<T>> 是共享可变状态的标准组合：Arc 让多线程各持一份份额，最后一个 drop 的负责释放；Mutex 把访问排成队。lock() 返回 MutexGuard，离开作用域自动解锁——忘了 unlock 这种事故写不出来。代价是锁的粒度就是 guard 的寿命。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `计数器：多个工作线程各加一千次，最后断言总和等于线程数乘一千。`,
          `只读配置：Arc<Config> 分给所有线程，不加锁，因为没人改。`,
          `连接池或缓冲区：Arc<Mutex<Vec<T>>>，谁要谁 lock，用完立刻放。`,
          `替代全局静态变量：统计数字集中一处，靠锁或 channel 汇总。`
        ]},
        { t: `h2`, text: `演示 1 · 共享计数器` },
        { t: `p`, text: `两个线程各加一千次，Arc 负责让 total 活着，Mutex 负责让加法不打架。` },
        { t: `code`, lang: `rust`, code: `use std::sync::{Arc, Mutex};\nuse std::thread;\nfn main() {\n    let total = Arc::new(Mutex::new(0));\n    let a = Arc::clone(&total);\n    let h1 = thread::spawn(move || { for _ in 0..1000 { *a.lock().unwrap() += 1; } });\n    let b = Arc::clone(&total);\n    let h2 = thread::spawn(move || { for _ in 0..1000 { *b.lock().unwrap() += 1; } });\n    h1.join().unwrap();\n    h2.join().unwrap();\n    println!("{}", *total.lock().unwrap());\n}` },
        { t: `p`, text: `预期输出 2000。每次加一都完整走过加锁、读、写、解锁四步，一次都不丢；把 Mutex 去掉只留 Arc，编译就过不去，因为 Arc 只借给你 &T。` },
        { t: `h2`, text: `演示 2 · Rc 过不了边境` },
        { t: `p`, text: `把 Rc 换成 Arc 之前，先看编译器怎么拦。` },
        { t: `code`, lang: `rust`, code: `use std::rc::Rc;\nuse std::thread;\nfn main() {\n    let n = Rc::new(5);\n    let t = Rc::clone(&n);\n    let h = thread::spawn(move || *t * 2);\n    println!("{}", h.join().unwrap());\n}` },
        { t: `p`, text: `预期报 E0277：Rc<i32> cannot be sent between threads safely。这不是嫌写法难看，而是说计数加减不是原子的，两线程同时 clone 就会算错。换成 Arc 后同一段代码直接通过，改的只是那一个字的原子性。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">Send 管搬家，Sync 管共享</text><rect x="40" y="66" width="264" height="58" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="172" y="90" font-size="15" text-anchor="middle" fill="#1a2233">Send：所有权能搬去别的线程</text><text x="172" y="112" font-size="14" text-anchor="middle" fill="#5c6a80">搬走之后只剩新主人</text><rect x="336" y="66" width="264" height="58" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="468" y="90" font-size="15" text-anchor="middle" fill="#1a2233">Sync：&T 能同时被多线程持有</text><text x="468" y="112" font-size="14" text-anchor="middle" fill="#5c6a80">大家看同一块内存</text><rect x="120" y="158" width="400" height="66" rx="11" fill="#2456b8"/><text x="320" y="182" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">Arc 管计数，Mutex 管排队</text><text x="320" y="206" font-size="14" text-anchor="middle" fill="#dce7f8">guard 离开作用域自动解锁</text><path d="M172 126L240 154" stroke="#2456b8" stroke-width="2.5"/><polygon points="242,155 233,148 231,159" fill="#2456b8"/><path d="M468 126L400 154" stroke="#2456b8" stroke-width="2.5"/><polygon points="398,155 407,148 409,159" fill="#2456b8"/><text x="320" y="252" font-size="14" text-anchor="middle" fill="#8a4308">Rc 既不 Send 也不 Sync：计数记在便利贴上，会漏账</text></svg>`, caption: `能不能搬、能不能共享是两个问题；Arc 只解决计数，解决数据要加锁。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把 guard 存进变量跨过一大段代码，其他线程全在排队；用完就掉出作用域。`,
          `两个线程按相反顺序拿两把锁，各自等对方手里那把，死锁。`,
          `以为 Arc 能改内容：它只给 &T，要写必须上 Mutex。`,
          `在锁里调用可能 panic 的函数，锁中毒，后面的 lock 全返回 Err。`,
          `想用 Rc<RefCell> 跨线程共享，编译期就报；这就是数据竞争的定义。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `改成四个线程各加五百次，观察结果是否总是两千，再跑五次确认。`,
          `去掉 Mutex 只留 Arc，抄下报错原文，说明 Arc 为什么不给写权限。`,
          `用 Arc<Vec<String>> 让四个线程读配置，说明这里为什么不需要锁。`,
          `构造一次死锁：两个线程按相反顺序拿两把锁，再改成固定顺序。`,
          `改成每个线程先本地累加，最后只锁一次写回，比较拿锁次数。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：Send 是能搬，Sync 是能共享；Arc 只保住计数，改数据还得靠锁，锁的寿命就是 guard 的寿命。` }
      ]
    },
    {
      id: `rux05`,
      title: `第 5 课 · async：Future 运行时`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：弄清 async fn 调用之后其实什么都没发生、Future 的 poll 有哪几种结果、执行器与 waker 怎么分工，以及取消一个任务时到底取消掉了什么。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `async fn 返回的是实现了 Future 的状态机，不是结果。调用它只是把初始状态造出来，函数体一行没跑。推动它的是 poll：执行器反复调用 Future::poll，推进到下一个 await 点；资源没好就返回 Pending，并把当前任务的 Waker 交给资源方，就绪时由它唤醒。` },
        { t: `p`, text: `类比取餐小票：小票不是饭。poll 就是你拿票去问好了没，好了拿饭（Ready），没好店员说回去坐着、好了叫你（Pending 加留下号码）。执行器就是叫号系统，一个线程服务上千张票。` },
        { t: `p`, text: `状态机由编译器生成：每个 await 点都能暂停并保存现场，跨 await 还活着的局部变量被搬进状态机。这也是需要 Pin 的原因——里面的引用可能指向自己的字段，整体一 move 就悬空。Box::pin 把它钉在堆上，地址不变，才有自己指自己的合法性。` },
        { t: `p`, text: `取消就是 drop。不再 poll，或 select 里另一路先完成把它丢掉，状态机就在当前 await 点析构。副作用不会回滚：写了一半的文件、发了一半的请求都留在那儿。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `一个线程跑几千个连接：每个连接一个 Future，等读写不占线程。`,
          `给每个操作套超时：超时那一路先完成，另一路被 drop 即取消。`,
          `把阻塞的磁盘读写丢进 spawn_blocking，别堵住执行器线程。`
        ]},
        { t: `h2`, text: `演示 1 · 调用不等于执行` },
        { t: `p`, text: `这段只验证一件事：造出 Future 后，函数体那句打印有没有跑。` },
        { t: `code`, lang: `rust`, code: `async fn work() -> i32 {\n    println!("work 真的开始跑了");\n    42\n}\nfn main() {\n    let f = work();\n    println!("future 造好了，还没人 poll");\n    drop(f);\n}` },
        { t: `p`, text: `预期只输出 future 造好了，还没人 poll，work 里那行一次都不打，因为没人调用 poll。很多人第一次写 async 就在这儿误会：以为调用即开始。` },
        { t: `h2`, text: `演示 2 · 手写一个最小执行器` },
        { t: `p`, text: `下面用空唤醒器把 Future 推到完成，没有第三方依赖；Waker::noop 是标准库给的，工具链旧就手搓 RawWaker。` },
        { t: `code`, lang: `rust`, code: `use std::future::Future;\nuse std::task::{Context, Poll, Waker};\nfn block_on<F: Future>(f: F) -> F::Output {\n    let mut f = Box::pin(f);\n    let mut cx = Context::from_waker(Waker::noop());\n    loop {\n        match f.as_mut().poll(&mut cx) {\n            Poll::Ready(v) => return v,\n            Poll::Pending => std::thread::yield_now(),\n        }\n    }\n}` },
        { t: `p`, text: `骨架只有三件事：pin 住、造 context、循环 poll。真实执行器 Pending 时把线程让给别的任务，等 waker 叫醒；这里用空转把等待变成忙等，只为看清 poll 是唯一的推进力。` },
        { t: `code`, lang: `rust`, code: `fn main() {\n    let out = block_on(work());\n    println!("结果 {}", out);\n}` },
        { t: `p`, text: `接上两段，预期先打 work 真的开始跑了，再打 结果 42。同一个 work 在演示 1 里一声不响，这次被 block_on 推了一下就跑完——差别只在有没有人 poll。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">Future 是小票，poll 是去柜台问</text><rect x="34" y="80" width="140" height="60" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="104" y="104" font-size="14" text-anchor="middle" fill="#1a2233">async fn</text><text x="104" y="126" font-size="14" text-anchor="middle" fill="#5c6a80">调用只造票</text><rect x="210" y="80" width="140" height="60" rx="10" fill="#2456b8"/><text x="280" y="104" font-size="14" text-anchor="middle" fill="#ffffff">Future 状态机</text><text x="280" y="126" font-size="14" text-anchor="middle" fill="#dce7f8">初始状态，没动</text><rect x="386" y="80" width="150" height="60" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="461" y="104" font-size="14" text-anchor="middle" fill="#1a2233">执行器 poll</text><text x="461" y="126" font-size="14" text-anchor="middle" fill="#5c6a80">推进到下一个 await</text><path d="M176 110H206M352 110H382" stroke="#2456b8" stroke-width="3"/><polygon points="208,110 198,104 198,116" fill="#2456b8"/><polygon points="384,110 374,104 374,116" fill="#2456b8"/><rect x="290" y="180" width="140" height="46" rx="9" fill="#2456b8"/><text x="360" y="208" font-size="14" text-anchor="middle" fill="#ffffff">Ready：拿到结果</text><rect x="462" y="180" width="146" height="46" rx="9" fill="#8a4308"/><text x="535" y="208" font-size="14" text-anchor="middle" fill="#ffffff">Pending：交 waker</text><path d="M440 142L390 176" stroke="#2456b8" stroke-width="2.5"/><polygon points="388,178 399,175 394,165" fill="#2456b8"/><path d="M490 142L530 176" stroke="#8a4308" stroke-width="2.5"/><polygon points="532,178 527,167 521,177" fill="#8a4308"/><text x="320" y="256" font-size="14" text-anchor="middle" fill="#5c6a80">没有 Ready 说明线程没被占住：它跑去服务别的票了</text></svg>`, caption: `Future 只是单据；poll 才会推进，Pending 时线程被释放给别的任务。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为调用 async fn 就执行，把日志写在第一行，结果一条都没打。`,
          `在 async 函数里调用阻塞 sleep 或同步读写，执行器线程被堵死。`,
          `手写 poll 返回 Pending 却忘了注册 waker，任务不再被叫醒。`,
          `把 Future 存进结构体直接 move 编译不过；要么 Pin，要么 Box::pin。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把演示 1 的 drop 换成 block_on，对比两段输出，说明差异来自哪一次调用。`,
          `给 block_on 加轮询计数，统计 work 被 poll 几次并解释。`,
          `写一个先 Pending 两次再 Ready 的 Future，手动 poll 三次并记录。`,
          `用两个 async fn 组合出并发，说明它们是真同时跑还是交替。`,
          `给一段操作加超时：让另一个 Future 先完成，看被丢下的那个停在哪。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：async 只造小票，poll 才推进；Pending 时交出 waker 让出线程，取消就是 drop，副作用不回滚。` }
      ]
    },
    {
      id: `rux06`,
      title: `第 6 课 · 网络：TCP 服务`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用 TcpListener 起一个能接连接的服务，认清 TCP 是字节流不是一叠消息，并把粘包、半包与超时这三件事处理干净。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `TcpListener::bind 返回时操作系统已在替你排 accept 队列，队列满了新连接被拒或挂起。accept 每成功一次给一个 TcpStream，它同时是读端与写端。accept 是阻塞的，主线程就卡在那儿——只 accept 一次的程序只能服务一个客户端。` },
        { t: `p`, text: `TCP 是字节流，不是一叠信封。write 三次不代表对面 read 三次，内核可能把三次合并成一次，也可能把一次拆成两次。这次 read 拿到 100 字节，下次可能只有 3 字节，最后拿到 0 表示对端关了写方向。粘包与半包是流式协议的定义。` },
        { t: `p`, text: `要还原成一条条消息，得自己定边界。分隔符：每条以换行结束，BufReader::lines 替你切；长度前缀：先读四字节长度，再读那么多。前者简单但正文不能含分隔符；后者能传二进制，代价是处理半包。` },
        { t: `p`, text: `超时是防止慢客户端占住线程的必需品。set_read_timeout 之后等太久 read 返回 WouldBlock 或 TimedOut，而不是永远阻塞；set_write_timeout 防对面不收。read 返回 0 只表示对端关了写方向，你这一侧还能继续写。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `一个行协议服务：客户端每行一条命令，服务端回一行结果。`,
          `本地调试代理：把收到的字节同时打印一份再转发出去。`,
          `心跳检测：定期读，超时就判定连接已死并清理掉。`,
          `最简文件传输：按块写进 TCP，对面按长度前缀落盘。`
        ]},
        { t: `h2`, text: `演示 1 · 最小回显服务` },
        { t: `p`, text: `服务端绑 127.0.0.1:0，端口交给系统分配，再用 local_addr 取回来，测试时不会撞端口。这段只接一个连接、读一行、回一行就退出。` },
        { t: `code`, lang: `rust`, code: `use std::io::{BufRead, BufReader, Write};\nuse std::net::TcpListener;\nfn main() -> std::io::Result<()> {\n    let l = TcpListener::bind("127.0.0.1:0")?;\n    println!("listening on {}", l.local_addr()?);\n    let (mut s, _) = l.accept()?;\n    let mut r = BufReader::new(s.try_clone()?);\n    let mut line = String::new();\n    r.read_line(&mut line)?;\n    s.write_all(format!("echo: {}", line).as_bytes())?;\n    Ok(())\n}` },
        { t: `p`, text: `预期先打 listening on 127.0.0.1:随机端口，客户端连上发一行，服务端回 echo: 那一行。try_clone 出来的是同一个底层 socket 的另一个句柄，因为这里读写要同时借用 stream。` },
        { t: `h2`, text: `演示 2 · 客户端与读超时` },
        { t: `p`, text: `客户端连上去发一行，读之前挂两秒闹钟：服务端不吭声，read 会返回错误而不是吊死线程。` },
        { t: `code`, lang: `rust`, code: `use std::io::prelude::*;\nuse std::io::BufReader;\nuse std::net::TcpStream;\nuse std::time::Duration;\nfn main() {\n    let mut s = TcpStream::connect("127.0.0.1:7878").unwrap();\n    s.set_read_timeout(Some(Duration::from_secs(2))).unwrap();\n    s.write_all(b"ping\\n").unwrap();\n    let mut r = BufReader::new(s); let mut line = String::new();\n    r.read_line(&mut line).unwrap();\n    println!("got {}", line.trim_end());\n}` },
        { t: `p`, text: `把端口改成演示 1 打出来的那个，先后跑两段，客户端会打出 got echo: ping。故意不发数据，两秒后 read 返回 WouldBlock，unwrap 直接 panic——生产代码里这一步要 match 成超时分支。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">三次 write 到对面只是一段字节流</text><rect x="34" y="70" width="112" height="36" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="90" y="94" font-size="14" text-anchor="middle" fill="#1a2233">write 12 字节</text><rect x="34" y="116" width="112" height="36" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="90" y="140" font-size="14" text-anchor="middle" fill="#1a2233">write 5 字节</text><rect x="34" y="162" width="112" height="36" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="90" y="186" font-size="14" text-anchor="middle" fill="#1a2233">write 9 字节</text><rect x="182" y="108" width="238" height="52" rx="8" fill="#2456b8"/><text x="301" y="132" font-size="14" text-anchor="middle" fill="#ffffff">内核缓冲：一段连续字节</text><text x="301" y="152" font-size="13" text-anchor="middle" fill="#dce7f8">边界没了，只剩先后顺序</text><rect x="452" y="82" width="150" height="34" rx="8" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="527" y="105" font-size="14" text-anchor="middle" fill="#1a2233">消息一：到换行为止</text><rect x="452" y="132" width="150" height="34" rx="8" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="527" y="155" font-size="14" text-anchor="middle" fill="#1a2233">消息二：剩下那截</text><path d="M148 88L178 124M148 134H178M148 180L178 144" stroke="#2456b8" stroke-width="2.5"/><polygon points="180,124 171,116 169,127" fill="#2456b8"/><polygon points="180,134 170,128 170,140" fill="#2456b8"/><polygon points="180,144 171,140 172,151" fill="#2456b8"/><path d="M422 130L448 104M422 138L448 146" stroke="#8a4308" stroke-width="2.5"/><polygon points="450,102 439,103 444,113" fill="#8a4308"/><polygon points="450,148 439,143 438,154" fill="#8a4308"/><rect x="60" y="212" width="520" height="52" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="320" y="234" font-size="14" text-anchor="middle" fill="#1a2233">一次 read 可能只拿到半条：先攒着，凑够边界再切</text><text x="320" y="254" font-size="14" text-anchor="middle" fill="#8a4308">边界是协议定的，不是 TCP 送的</text></svg>`, caption: `write 的次数对面看不见；边界得自己在字节流上画出来。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `假设一次 read 就是一条完整消息，把返回值当长度；网络一抖就截断。`,
          `对长连接用 read_to_string，它要读到 EOF 才返回，服务端永远等不到。`,
          `小包不设 set_nodelay，被 Nagle 攒着发，延迟凭空多几十毫秒。`,
          `对端断开后继续 write，拿到 BrokenPipe；read 返回 0 就该当 EOF。`,
          `accept 只调一次就以为在服务，其实只接了一个连接；要循环 accept。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `改演示 1 让它循环 accept，每连接起一个线程，验证两客户端能同时说话。`,
          `给回显协议加长度前缀：先写四字节大端长度再写正文，客户端按长度读满。`,
          `给服务端加五秒读超时，用一个只连不发的客户端试，打印错误类型。`,
          `加一份统计：每连接记录收到字节数与存活时长，断开时打一行。`,
          `让客户端一次发一万行，观察 BufReader 的内存占用为何有上界。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：TCP 只保证字节有序，不保证边界；消息边界自己定，读写都要设超时，read 返回 0 就是 EOF。` }
      ]
    },
  ],
};
