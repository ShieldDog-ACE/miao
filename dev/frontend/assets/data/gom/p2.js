/* 喵站 · Go 掌握 正文分部 p2：第 7–12 课
 *
 * 导出 window.MIAO_GOM_P2 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 本机未安装 Go 运行时，代码按 Go 1.22 的语法与语义自查，正文所写输出为按语义推得。 */
window.MIAO_GOM_P2 = {
  chapters: [
    {
      id: `gom07`,
      title: `第 7 课 · goroutine：并发任务`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看清 go 关键字背后那套调度，知道主函数不会等人，会用 WaitGroup 收口，并认得共享变量的竞态长什么样。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `写 go f()，运行时替你开一个 goroutine：它不是操作系统线程，初始栈只有两 KB，用完还能长。真正跑活的是内核线程，goroutine 只是排队的任务，运行时把成千上万个任务轮着塞进几十个线程里跑。所以开一万个 goroutine 往往没事，开一万个线程会先把内存吃光。` },
        { t: `p`, text: `调度像餐厅：G 是订单，M 是服务员（内核线程），P 是工作台（同时开几个窗口，默认等于 CPU 核数）。每个工作台有一摞待办订单，服务员做完自己这摞就去别的台子拿，叫工作窃取。一个订单卡在等网络时，服务员不会干等，他先去端别的菜。` },
        { t: `p`, text: `main 函数一返回，整个进程就结束，所有 goroutine 当场消失，不管它们做到哪一步。这就是为什么并发代码必须有收口：WaitGroup 记着还有几单没完，Add 在启动前加，Done 在任务里减，Wait 在 main 里等计数归零。顺序错一步，要么提前退出，要么永远卡住。` },
        { t: `p`, text: `还有一条：多个 goroutine 同时写同一个变量，n++ 会被拆成读、加、写三步，两个任务交错执行就丢更新。这种错误不会每次都出现，跑一百次可能只错三次。用 go run -race 能把交错的现场打出来，别等线上才发现。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `同时请求五个下游接口，总耗时从五段相加变成最慢那一段。`,
          `后台起一个清理任务，按间隔扫过期数据，不阻塞请求处理。`,
          `批量处理一万条记录，用固定数量的工作协程分摊，内存不随数据量涨。`,
          `给每个连接开一个读循环，一个连接卡住不影响其他连接。`
        ]},
        { t: `h2`, text: `演示 1 · 用 WaitGroup 等三单做完` },
        { t: `code`, lang: `go`, code: `package main
import ("fmt"; "sync")
func main() {
	var wg sync.WaitGroup
	for i := 1; i <= 3; i++ {
		wg.Add(1)
		go func(n int) { defer wg.Done(); fmt.Println("任务", n) }(i)
	}
	wg.Wait()
	fmt.Println("全部完成")
}` },
        { t: `p`, text: `预期最后一行一定是 全部完成，上面三行的顺序每次可能不同——调度器不保证谁先跑。把 i 作为参数传进去而不是直接闭包引用，是为了让每个任务拿到自己那一份，这个习惯在旧版本里是必须的。` },
        { t: `h2`, text: `演示 2 · 一千次自增，结果对不上` },
        { t: `code`, lang: `go`, code: `package main
import ("fmt"; "sync")
func main() {
	n := 0
	var wg sync.WaitGroup
	for i := 0; i < 1000; i++ {
		wg.Add(1)
		go func() { defer wg.Done(); n++ }()
	}
	wg.Wait()
	fmt.Println(n)
}` },
        { t: `p`, text: `预期打印的数通常小于 1000，而且每次不一样；加 -race 运行会额外打印 WARNING: DATA RACE，指出读写冲突的那两行。WaitGroup 只保证任务都结束了，不保证它们之间互斥——这是两件事，别混。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">订单、工作台、服务员：G 在 P 的队列里等 M</text><rect x="34" y="72" width="150" height="120" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="109" y="96" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">P 的本地队列</text><rect x="50" y="108" width="118" height="24" rx="5" fill="#dce7f8"/><text x="109" y="126" font-size="14" text-anchor="middle" fill="#1a2233">G1 任务</text><rect x="50" y="138" width="118" height="24" rx="5" fill="#dce7f8"/><text x="109" y="156" font-size="14" text-anchor="middle" fill="#1a2233">G2 任务</text><rect x="50" y="168" width="118" height="18" rx="5" fill="#ffffff" stroke="#5c6a80" stroke-width="1.5"/><text x="109" y="182" font-size="14" text-anchor="middle" fill="#5c6a80">更多</text><path d="M188 132H260" stroke="#2456b8" stroke-width="3"/><polygon points="264,132 254,126 254,138" fill="#2456b8"/><text x="226" y="118" font-size="14" text-anchor="middle" fill="#2456b8">取一单</text><rect x="270" y="92" width="140" height="80" rx="10" fill="#2456b8"/><text x="340" y="118" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">M 服务员</text><text x="340" y="142" font-size="14" text-anchor="middle" fill="#dce7f8">一个内核线程</text><text x="340" y="162" font-size="14" text-anchor="middle" fill="#dce7f8">阻塞时先去干别的</text><path d="M414 132H486" stroke="#2456b8" stroke-width="3"/><polygon points="490,132 480,126 480,138" fill="#2456b8"/><rect x="498" y="104" width="110" height="56" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="553" y="128" font-size="14" text-anchor="middle" fill="#8a4308">CPU 执行</text><text x="553" y="150" font-size="14" text-anchor="middle" fill="#5c6a80">真的在跑</text><rect x="34" y="214" width="574" height="48" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="321" y="236" font-size="14" text-anchor="middle" fill="#1a2233">main 一返回，所有 G 立即终止，不等任务做完</text><text x="321" y="256" font-size="14" text-anchor="middle" fill="#8a4308">所以要有 WaitGroup：Add 先加、defer Done、最后 Wait</text></svg>`, caption: `G 是任务，P 是工作台，M 是线程；main 退出会直接清场。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `没写 Wait 就打印结果：主函数先跑完，goroutine 还没开始就被进程带走。`,
          `wg.Add(1) 写在 go 语句里面：主函数可能已经 Wait 过了，报 negative WaitGroup counter。`,
          `循环里直接闭包用循环变量，老版本会所有任务都读到最后那个值；传参数最稳。`,
          `用共享变量加锁都不加就统计，结果偶发偏小，-race 一跑满屏警告。`,
          `无限制地 go f()，十万个任务同时打下游，把对方和自己一起拖垮。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `起五个 goroutine 各打印自己的编号，用 WaitGroup 等齐，重复跑十次记录顺序变化。`,
          `把演示 2 改成用互斥锁保护自增，确认结果稳定在一千，再用 -race 验证没有警告。`,
          `写一个固定三个工作协程的消费者，从切片里取任务处理，统计每人处理了多少条。`,
          `故意去掉 Wait 并加一段耗时打印，观察输出丢失，把现象与原因写下来。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：goroutine 是运行时排队的轻任务，main 不等任何人；要收口靠 WaitGroup，要正确靠锁。` }
      ]
    },
    {
      id: `gom08`,
      title: `第 8 课 · channel：任务之间传值`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清无缓冲与有缓冲各自什么时候阻塞，弄懂 close 之后接收端看到什么，并会用 range 与 select 收尾。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `channel 是带类型的交接窗口。无缓冲的像两人面对面递箱子：发送方伸手时必须有人接，接收方伸手时必须有人递，谁先到谁就站着等。这个「等」不是忙等，运行时把当前 goroutine 挂起，让出线程去干别的活。所以无缓冲通道天然是一道同步点。` },
        { t: `p`, text: `有缓冲的像窗口后面加了个货架，容量就是货架格数。发送方把箱子放上货架就走，只有货架满了才等；接收方从货架上拿，只有空了才等。缓冲把「必须同时在场」松成了「先后到场也行」，代价是数据在内存里多待一会儿，且容量写死之后不能改。` },
        { t: `p`, text: `close 是挂出「今天没货了」的牌子。接收方把货架上的取完之后，再取会立刻拿到零值，第二个返回值是 false；range 读到牌子就自己结束循环。向已关闭的通道发送会 panic，重复关闭也 panic，所以关闭权只属于发送方，接收方永远不关。` },
        { t: `p`, text: `select 是同时盯几个窗口：哪个先有货就走哪个分支，全都没货就阻塞；加 default 则变成「都不等，先干别的」。nil 通道在 select 里永远不就绪，可以拿它当开关，把某个分支临时关掉。多个分支同时就绪时随机挑一个，别写出依赖顺序的逻辑。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `一个采集协程把结果交给处理协程，两边节奏不同也不会互相踩。`,
          `把并发的多个请求结果汇聚到一个通道，谁先回来先处理谁。`,
          `用带缓冲的通道当计数信号量，限制同时打下游的请求数。`,
          `任务全部发出后关闭通道，消费端用 range 自然结束，不用额外约定结束标记。`
        ]},
        { t: `h2`, text: `演示 1 · 无缓冲：一手交一手接` },
        { t: `code`, lang: `go`, code: `package main
import "fmt"
func main() {
	ch := make(chan string)
	go func() { ch <- "完成" }()
	msg := <-ch
	fmt.Println(msg)
}` },
        { t: `p`, text: `预期输出 完成。主协程在 <-ch 上停住，直到那边把值递过来；如果把 go 去掉直接 ch <- "完成"，就没有人接，运行时报 all goroutines are asleep - deadlock!。` },
        { t: `h2`, text: `演示 2 · 有缓冲、关闭与 range` },
        { t: `code`, lang: `go`, code: `package main
import "fmt"
func main() {
	ch := make(chan int, 2)
	ch <- 1; ch <- 2
	close(ch)
	for v := range ch {
		fmt.Println(v)
	}
	v, ok := <-ch
	fmt.Println(v, ok)
}` },
        { t: `p`, text: `预期输出 1、2，最后一行 0 false。容量为 2，前两次发送不必等人接；close 之后 range 取完就退出，再取一次拿到零值与 false。若在 close 后再写 ch <- 3，报 panic: send on closed channel。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">无缓冲是手递手，有缓冲是货架，close 是收摊牌</text><rect x="34" y="70" width="140" height="56" rx="9" fill="#2456b8"/><text x="104" y="94" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">发送方</text><text x="104" y="114" font-size="14" text-anchor="middle" fill="#dce7f8">伸手等接</text><path d="M178 98H274" stroke="#2456b8" stroke-width="3"/><polygon points="278,98 268,92 268,104" fill="#2456b8"/><rect x="286" y="70" width="140" height="56" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="356" y="94" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">接收方</text><text x="356" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">伸手等递</text><text x="520" y="92" font-size="14" text-anchor="middle" fill="#2456b8">无缓冲</text><text x="520" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">两边必须同时在场</text><rect x="34" y="156" width="140" height="56" rx="9" fill="#2456b8"/><text x="104" y="180" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">发送方</text><text x="104" y="200" font-size="14" text-anchor="middle" fill="#dce7f8">放上货架就走</text><rect x="206" y="156" width="70" height="56" rx="7" fill="#dce7f8"/><text x="241" y="190" font-size="14" text-anchor="middle" fill="#1a2233">格子</text><rect x="284" y="156" width="70" height="56" rx="7" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="319" y="190" font-size="14" text-anchor="middle" fill="#5c6a80">空位</text><path d="M358 184H424" stroke="#8a4308" stroke-width="3"/><polygon points="428,184 418,178 418,190" fill="#8a4308"/><rect x="436" y="156" width="150" height="56" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="511" y="180" font-size="14" text-anchor="middle" fill="#1a2233">接收方</text><text x="511" y="200" font-size="14" text-anchor="middle" fill="#8a4308">空了才等</text><rect x="34" y="236" width="574" height="34" rx="8" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="321" y="258" font-size="14" text-anchor="middle" fill="#5c6a80">close 之后：取完得零值与 false，range 自动结束，再发送就 panic</text></svg>`, caption: `缓冲改变的是「能不能先后到场」；close 只由发送方挂出，接收方只读。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `接收方也去 close，或两个协程各关一次：panic: close of closed channel。`,
          `同一个协程里先发后收无缓冲通道，没人接，运行时报 all goroutines are asleep - deadlock!。`,
          `生产者忘了 close 却让消费端 range，循环永远等不到结束，进程挂住。`,
          `把缓冲开得很大来「解决」积压：内存涨上去，消费者慢了反而看不出来。`,
          `以为加了 select 就是非阻塞，没写 default 时所有分支未就绪照样阻塞。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写两个协程，一个发三个数，一个收并打印，分别用无缓冲与容量三的通道各跑一次。`,
          `用 close 加 range 把生产者消费者的结束条件写清，去掉人工计数的变量。`,
          `用 select 同时监听两个通道，加 default 做非阻塞尝试，记录哪一路先就绪。`,
          `造一个 nil 通道放进 select，观察那个分支永远不走，再说明它适合当什么开关。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：无缓冲要两人同时在场，有缓冲先放货架；close 是发送方的收摊牌，接收方拿到零值和 false。` }
      ]
    },
    {
      id: `gom09`,
      title: `第 9 课 · context：context 取消`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把 context 当成一条请求的生命线，会用取消与超时让下游及时收手，也知道值该放什么、不该放什么。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `context 解决一个很具体的问题：一次请求会分叉成数据库查询、下游 HTTP、缓存读取好几条线，用户关掉页面之后，这些活还在跑。它把「这次请求还算不算数」做成一个可以被所有下游看见的信号，谁收到谁停手。` },
        { t: `p`, text: `它是一棵树。Background 是根，WithCancel、WithTimeout、WithDeadline 各自生出一个子节点，子节点再往下生。父节点被取消，整条分支上的所有子孙同时收到；子节点取消不影响父亲和兄弟。像总闸拉下整层断电，分闸只关自己那一间。` },
        { t: `p`, text: `取消的信号是 Done() 返回的通道被关闭，Err() 说明原因：主动取消是 context canceled，到点是 context deadline exceeded。下游的标准写法是 select 同时等业务结果和 ctx.Done()，谁先到走谁。阻塞在别处的调用则要把 ctx 一路传下去，让最底层的驱动替你中断。` },
        { t: `p`, text: `三条使用纪律：作为函数第一个参数，别塞进结构体；每个 With 调用都 defer cancel()，即使超时会自己触发，也要靠它释放计时器和父节点的引用；需要传值只放请求级元数据，比如追踪号、调用方身份，别拿它代替正常参数。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `给一次请求设三秒总预算，数据库慢查询到点自动放弃，不拖住整个连接。`,
          `用户关掉页面，服务端从请求上下文收到取消，停下正在算的报表。`,
          `在网关层统一注入追踪号，下游每层日志都带上同一个编号。`,
          `批量任务里给每个子任务派生带超时的上下文，一个卡住不影响其他。`
        ]},
        { t: `h2`, text: `演示 1 · 五十毫秒的预算，等不到两百毫秒的活` },
        { t: `code`, lang: `go`, code: `package main
import ("context"; "fmt"; "time")
func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 50*time.Millisecond)
	defer cancel()
	select {
	case <-time.After(200 * time.Millisecond):
		fmt.Println("任务完成")
	case <-ctx.Done():
		fmt.Println("被取消:", ctx.Err())
	}
}` },
        { t: `p`, text: `预期输出 被取消: context deadline exceeded。两个分支一个两百毫秒、一个五十毫秒，先到的是超时。把预算改成三百毫秒，输出变成 任务完成，这就是预算在决定谁先说话。` },
        { t: `h2`, text: `演示 2 · 用自定义键传追踪号` },
        { t: `code`, lang: `go`, code: `package main
import ("context"; "fmt")
type key struct{}
func main() {
	ctx := context.WithValue(context.Background(), key{}, "trace-7")
	v := ctx.Value(key{})
	fmt.Println(v)
}` },
        { t: `p`, text: `预期输出 trace-7。键用自定义的空结构体而不是字符串，是为了避免两个包都写 "id" 时互相覆盖；取不到值时返回 nil，用之前要判一下。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">取消沿树往下走，子节点关不掉父亲</text><rect x="262" y="66" width="116" height="46" rx="9" fill="#2456b8"/><text x="320" y="94" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">Background</text><path d="M290 116L196 156M350 116L444 156" stroke="#2456b8" stroke-width="3"/><polygon points="192,158 203,155 199,166" fill="#2456b8"/><polygon points="448,158 437,155 441,166" fill="#2456b8"/><rect x="96" y="164" width="190" height="52" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="191" y="186" font-size="14" text-anchor="middle" fill="#1a2233">WithTimeout 3 秒</text><text x="191" y="206" font-size="14" text-anchor="middle" fill="#5c6a80">超时自动取消</text><rect x="354" y="164" width="190" height="52" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="449" y="186" font-size="14" text-anchor="middle" fill="#1a2233">WithCancel</text><text x="449" y="206" font-size="14" text-anchor="middle" fill="#5c6a80">手动取消</text><path d="M191 220V244M449 220V244" stroke="#8a4308" stroke-width="2.5"/><polygon points="191,248 185,238 197,238" fill="#8a4308"/><polygon points="449,248 443,238 455,238" fill="#8a4308"/><rect x="96" y="252" width="190" height="26" rx="6" fill="#dce7f8"/><text x="191" y="270" font-size="14" text-anchor="middle" fill="#1a2233">数据库查询收到 Done</text><rect x="354" y="252" width="190" height="26" rx="6" fill="#dce7f8"/><text x="449" y="270" font-size="14" text-anchor="middle" fill="#1a2233">下游请求收到 Done</text></svg>`, caption: `context 是树：取消向下传播，Done 通道关闭就是信号，Err 说明原因。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `拿了 WithTimeout 不 defer cancel，计时器和父节点引用留到超时才释放，长跑服务内存慢慢涨。`,
          `把 ctx 存进结构体字段，生命周期说不清，一个请求的取消状态被另一个请求复用。`,
          `只把 ctx 往下传却没人 select 它，信号传到了，活照跑，等于没接。`,
          `用字符串当 Value 的键，两个包撞名互相覆盖，取出来是别人的值。`,
          `给 ctx 传 nil，直接 panic: cannot create context from nil parent；没有父就用 Background。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个函数模拟三秒的慢查询，用两百毫秒超时的 ctx 打断它，打印 Err 的结果。`,
          `造一棵两层 context 树，取消父节点，验证两个子节点的 Done 都关闭，再验证取消子节点不影响父。`,
          `用自定义键在 ctx 里放一个请求编号，写两层函数把它取出来拼进日志。`,
          `把演示 1 改成收到取消后清理临时文件再返回，说明清理代码该放哪。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：context 是请求的生命线，取消沿树向下传；下游要么 select 它，要么把信号继续往下交。` }
      ]
    },
    {
      id: `gom10`,
      title: `第 10 课 · 泛型：类型参数`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：会写带类型参数的函数，用约束划出能接受的材料范围，并判断什么时候根本不该上泛型。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `泛型是编译期的模具。签名里留一个类型槽位 func Sum[T Number](xs []T) T，调用时把 int 或 float64 倒进去，编译器替你生成对应的那份代码。运行时不查类型、不做装箱，类型参数在编译完就消失了，所以它不会带来反射那种开销。` },
        { t: `p`, text: `约束是模具能接受的材料清单。interface{ ~int | ~float64 } 用竖线列可选类型，波浪号表示「底层类型是它也算」——你自己定义的 type Celsius float64 也能倒进去。any 等于空约束，什么都能进；comparable 保证能用 == 比较、能当 map 的键。` },
        { t: `p`, text: `约束里还可以写方法，比如要求材料必须有 Size() int，函数体里就能直接调。但方法本身不能新增类型参数：你不能给一个类型加 func (s Store) Get[T any]()，需要泛型方法时改成泛型函数，把接收者当第一个参数传。` },
        { t: `p`, text: `不用它的场合比用它的场合更多：只有一种具体类型、接口已经能表达、或者参数一多签名变成天书，都该退回普通写法。泛型适合「同一套逻辑、多种类型、且逻辑里要用到运算符或元素类型」这一类问题，比如求和、查找、映射、并发安全的容器。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个 Map 函数，把任意切片按规则转成另一种切片，调用处不用重复循环。`,
          `给缓存容器一套类型参数，键和值都由使用方决定，取出来不用断言。`,
          `写一个去重函数，约束到 comparable，字符串和整数都能直接用。`,
          `给「取最大值」加约束，只接受有序类型，传结构体当场编译失败。`
        ]},
        { t: `h2`, text: `演示 1 · 一套模具，两种材料` },
        { t: `code`, lang: `go`, code: `package main
import "fmt"
type Number interface{ ~int | ~float64 }
func Sum[T Number](xs []T) T {
	var s T
	for _, x := range xs { s += x }
	return s
}
func main() {
	fmt.Println(Sum([]int{1, 2, 3}), Sum([]float64{1.5, 2.5}))
}` },
        { t: `p`, text: `预期输出 6 4。两次调用各实例化一份 Sum，加号在 int 与 float64 上都成立；如果把 string 切片传进去，编译报 string does not satisfy Number，错误落在调用处。` },
        { t: `h2`, text: `演示 2 · comparable 让键能比较` },
        { t: `code`, lang: `go`, code: `package main
import "fmt"
func Keys[K comparable, V any](m map[K]V) []K {
	out := make([]K, 0, len(m))
	for k := range m { out = append(out, k) }
	return out
}
func main() {
	ks := Keys(map[string]int{"a": 1, "b": 2})
	fmt.Println(len(ks))
}` },
        { t: `p`, text: `预期输出 2。K 被约束成 comparable，才能拿来当 map 的键；V 是 any，值爱是什么是什么。返回切片的顺序仍是随机的，这点和上一课的 map 一致。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一套模具，按约束收料，编译期浇出具体版本</text><rect x="38" y="76" width="180" height="92" rx="10" fill="#2456b8"/><text x="128" y="100" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">泛型函数</text><text x="128" y="124" font-size="14" text-anchor="middle" fill="#dce7f8">Sum[T Number]</text><text x="128" y="148" font-size="14" text-anchor="middle" fill="#dce7f8">类型槽位先空着</text><path d="M222 110H286M222 142H286" stroke="#2456b8" stroke-width="3"/><polygon points="290,110 280,104 280,116" fill="#2456b8"/><polygon points="290,142 280,136 280,148" fill="#2456b8"/><rect x="298" y="66" width="150" height="44" rx="8" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="373" y="93" font-size="14" text-anchor="middle" fill="#8a4308">T = int</text><rect x="298" y="122" width="150" height="44" rx="8" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="373" y="149" font-size="14" text-anchor="middle" fill="#8a4308">T = float64</text><rect x="468" y="66" width="138" height="44" rx="8" fill="#dce7f8"/><text x="537" y="93" font-size="14" text-anchor="middle" fill="#1a2233">一份 int 版</text><rect x="468" y="122" width="138" height="44" rx="8" fill="#dce7f8"/><text x="537" y="149" font-size="14" text-anchor="middle" fill="#1a2233">一份 float 版</text><rect x="38" y="190" width="270" height="56" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="173" y="212" font-size="14" text-anchor="middle" fill="#1a2233">约束：~int | ~float64</text><text x="173" y="234" font-size="14" text-anchor="middle" fill="#5c6a80">底层类型对上就能进</text><rect x="330" y="190" width="276" height="56" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="468" y="212" font-size="14" text-anchor="middle" fill="#1a2233">传 string 进不来</text><text x="468" y="234" font-size="14" text-anchor="middle" fill="#8a4308">编译期就报，运行时零成本</text><text x="320" y="270" font-size="14" text-anchor="middle" fill="#5c6a80">运行时不查类型：类型参数在编译完就消失了</text></svg>`, caption: `类型参数是空槽位，约束是收料标准，具体版本在编译期就浇好。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `约束写 any 却在函数体里用 + 或 >，报 invalid operation，因为 any 不保证有运算符。`,
          `忘写 comparable 就做 map 键，编译报 K does not satisfy comparable。`,
          `想给方法加类型参数：Go 不支持，只能把方法改成泛型函数，接收者变成第一个参数。`,
          `用泛型包一个本来就只需接口的场景，签名多出三层方括号，读的人先迷路。`,
          `以为泛型能省掉断言：约束是 any 时，取出来还是 any，该断言还得断言。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 Filter 泛型函数，按条件筛出子切片，用字符串和整数各调一次。`,
          `给自定义的摄氏度类型套用求和函数，验证波浪号约束让它也能进。`,
          `写一个 Max 泛型函数，约束为有序类型，故意传结构体验证编译报错。`,
          `把一段重复的「切片转 map」代码改成泛型函数，先写下它的类型参数与约束再动手。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：泛型是编译期模具，约束决定谁能进；能用普通函数或接口写清的，就别开模具。` }
      ]
    },
    {
      id: `gom11`,
      title: `第 11 课 · HTTP：HTTP 中间件`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把处理函数包成一层层的中间件，理解请求与响应为什么反向穿过它们，并给服务器补上超时与优雅关闭。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `net/http 的核心只有一个接口：Handler，要求一个方法 ServeHTTP(w, r)。HandlerFunc 把普通函数适配成 Handler，路由表本质上就是「路径到 Handler」的映射。` },
        { t: `p`, text: `中间件的签名是 func(http.Handler) http.Handler：收一个处理者，返回一个包了壳的处理者。它像洋葱，请求从最外层往里走，响应从最里层往外传。所以包在 next.ServeHTTP 之前的代码处理请求，写在它之后（或 defer 里）的代码处理响应。` },
        { t: `p`, text: `这一层能做的事很集中：加公共响应头、记耗时、recover 掉 panic、校验令牌、限流。链的顺序就是包装顺序，最外层最先看到请求、最后看到响应。写日志的中间件放最外层，才能把后面的 panic 也记下来。` },
        { t: `p`, text: `响应只能写一次：WriteHeader 第二次会打印 superfluous response.WriteHeader，头在第一次 Write 之后就发出去了；中间件先写内容再调 next，业务的状态码就发不出去。线上还必须设超时，ReadHeaderTimeout、ReadTimeout、WriteTimeout、IdleTimeout 默认是零即永不超时，慢客户端能占住连接；收尾用 Shutdown(ctx) 停收新连接，等在途请求完成。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `全站响应统一加安全头与请求编号，业务函数不用各写一遍。`,
          `一个 recover 中间件把 panic 变成 500 和一条带堆栈的日志，进程不退出。`,
          `按路径前缀挂鉴权中间件，公开接口与后台接口各走各的链。`
        ]},
        { t: `h2`, text: `演示 1 · 包一层，只加一个响应头` },
        { t: `code`, lang: `go`, code: `package main
import ("fmt"; "net/http")
func tag(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-App", "miao")
		next.ServeHTTP(w, r)
	})
}
func main() {
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { fmt.Fprintln(w, "ok") })
	http.ListenAndServe(":8080", tag(h))
}` },
        { t: `p`, text: `启动后访问 localhost:8080，响应体是 ok，响应头里多一行 X-App: miao。tag 没有碰正文，只在 next 之前改头；要再包一层日志，就写 tag(log(h))，外层的日志会同时罩住 tag 和业务。` },
        { t: `h2`, text: `演示 2 · 超时四件套` },
        { t: `code`, lang: `go`, code: `package main
import ("net/http"; "time")
func main() {
	srv := &http.Server{
		Addr:              ":8080",
		ReadHeaderTimeout: 3 * time.Second,
		WriteTimeout:      10 * time.Second,
		IdleTimeout:       60 * time.Second,
	}
	srv.ListenAndServe()
}` },
        { t: `p`, text: `这段起来之后，读请求头超过三秒、写响应超过十秒、空闲连接超过六十秒都会被断开。ListenAndServe 返回的错误在正常关闭时是 http.ErrServerClosed，判断时要放行，别当故障上报。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">请求由外向内，响应由内向外：中间件是洋葱</text><rect x="34" y="84" width="104" height="86" rx="9" fill="#2456b8"/><text x="86" y="112" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">日志</text><text x="86" y="136" font-size="14" text-anchor="middle" fill="#dce7f8">最外层</text><text x="86" y="156" font-size="14" text-anchor="middle" fill="#dce7f8">记耗时</text><rect x="166" y="84" width="104" height="86" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="218" y="112" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">鉴权</text><text x="218" y="136" font-size="14" text-anchor="middle" fill="#5c6a80">验令牌</text><text x="218" y="156" font-size="14" text-anchor="middle" fill="#5c6a80">不合格即返</text><rect x="298" y="84" width="104" height="86" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="350" y="112" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">recover</text><text x="350" y="136" font-size="14" text-anchor="middle" fill="#5c6a80">接住 panic</text><text x="350" y="156" font-size="14" text-anchor="middle" fill="#5c6a80">转 500</text><rect x="430" y="84" width="104" height="86" rx="9" fill="#8a4308"/><text x="482" y="112" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">业务</text><text x="482" y="136" font-size="14" text-anchor="middle" fill="#f6e2cf">最内层</text><text x="482" y="156" font-size="14" text-anchor="middle" fill="#f6e2cf">真正干活</text><path d="M138 108H162M270 108H294M402 108H426" stroke="#2456b8" stroke-width="3"/><polygon points="162,108 152,102 152,114" fill="#2456b8"/><polygon points="294,108 284,102 284,114" fill="#2456b8"/><polygon points="426,108 416,102 416,114" fill="#2456b8"/><text x="320" y="76" font-size="14" text-anchor="middle" fill="#2456b8">请求方向</text><path d="M430 144H406M298 144H274M166 144H142" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="5 4"/><polygon points="140,144 150,138 150,150" fill="#8a4308"/><polygon points="272,144 282,138 282,150" fill="#8a4308"/><polygon points="404,144 414,138 414,150" fill="#8a4308"/><text x="320" y="182" font-size="14" text-anchor="middle" fill="#8a4308">响应方向</text><rect x="34" y="206" width="250" height="56" rx="9" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="159" y="228" font-size="14" text-anchor="middle" fill="#1a2233">超时默认是零 = 永不超时</text><text x="159" y="250" font-size="14" text-anchor="middle" fill="#8a4308">慢连接能占住线程</text><rect x="306" y="206" width="300" height="56" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="456" y="228" font-size="14" text-anchor="middle" fill="#1a2233">Shutdown(ctx) 停收新连接</text><text x="456" y="250" font-size="14" text-anchor="middle" fill="#5c6a80">等在途请求跑完再退出</text></svg>`, caption: `请求穿过每一层，响应原路返回；中间件只加壳，别抢着写正文。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `中间件先 w.Write 再 next，日志里出现 superfluous response.WriteHeader，状态码已经不是业务定的那个。`,
          `recover 写在业务函数自己里面，panic 发生在更内层时接不住；要放在链的外层。`,
          `忘记设超时，压测正常，线上被几个慢连接拖住，线程全占满。`,
          `Shutdown 之后还把 ErrServerClosed 当错误上报，每次发布都多一条假告警。`,
          `中间件顺序随意，鉴权包在日志里面，未授权的请求连一条访问日志都没有。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个计时中间件，把每个请求的方法、路径、耗时打到标准输出。`,
          `写一个 recover 中间件，故意让处理函数 panic，确认返回 500 且进程还在。`,
          `把两个中间件按不同顺序包同一个处理函数，观察日志与响应头的先后差别。`,
          `用信号触发 Shutdown，起一个耗时两秒的请求，验证它在关闭过程中仍能返回。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：中间件是包在 Handler 外面的壳，请求进、响应出；壳只加头与兜底，超时和关闭要单独配。` }
      ]
    },
    {
      id: `gom12`,
      title: `第 12 课 · 项目：短链服务`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把前面十一课拼成一个能跑、能测、能压的短链服务：两个接口、一层存储、一把锁，外加一份可验收的清单。` },
        { t: `h2`, text: `需求：两个接口，一条存储` },
        { t: `p`, text: `服务只做两件事：收到长网址返回六位短码；访问短码 302 跳回原网址。创建用 POST 表单，跳转用 GET /短码。短码只含数字与大小写字母，固定六位。存储先做内存版，接口留好，可换 SQLite 而不改 HTTP 层。` },
        { t: `ul`, items: [
          `创建成功返回短码纯文本，状态码 200；url 为空返回 400，并说明缺哪个字段。`,
          `跳转返回 302，Location 是原网址；短码不存在返回 404，不能是 500。`,
          `一百个并发创建不丢记录，go run -race 没有任何 DATA RACE 警告。`,
          `同一个短码重复创建时不能覆盖旧地址，要么拒绝要么重新生成。`
        ]},
        { t: `h2`, text: `架构：三段各管一件事` },
        { t: `p`, text: `HTTP 层只做解析与状态码，不碰存储；服务层做校验与生成，只放行 http 与 https，撞码重试三次；存储层只认一个接口，内存版是 map 加读写锁，之后可换 SQLite。数据流是请求进 handler，再调 service，service 读写 store，原路返回。三层像单向水管，请求往下流，结果原路返回。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一次创建：请求进来，短码出去</text><rect x="34" y="72" width="108" height="60" rx="9" fill="#2456b8"/><text x="88" y="98" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">客户端</text><text x="88" y="120" font-size="14" text-anchor="middle" fill="#dce7f8">POST url</text><path d="M146 102H208" stroke="#2456b8" stroke-width="3"/><polygon points="212,102 202,96 202,108" fill="#2456b8"/><rect x="220" y="72" width="120" height="60" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="280" y="98" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">HTTP 层</text><text x="280" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">解析与状态码</text><path d="M344 102H406" stroke="#2456b8" stroke-width="3"/><polygon points="410,102 400,96 400,108" fill="#2456b8"/><rect x="418" y="72" width="120" height="60" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="478" y="98" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">服务层</text><text x="478" y="120" font-size="14" text-anchor="middle" fill="#8a4308">校验 生成 重试</text><path d="M482 136V182" stroke="#8a4308" stroke-width="3"/><polygon points="482,186 476,176 488,176" fill="#8a4308"/><rect x="378" y="192" width="208" height="56" rx="9" fill="#dce7f8"/><text x="482" y="216" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">存储接口 Put / Get</text><text x="482" y="238" font-size="14" text-anchor="middle" fill="#5c6a80">内存版加锁，SQLite 可换</text><rect x="34" y="192" width="290" height="56" rx="9" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="179" y="216" font-size="14" text-anchor="middle" fill="#1a2233">GET /短码：查不到走 404</text><text x="179" y="238" font-size="14" text-anchor="middle" fill="#5c6a80">查到回 302 与 Location</text><text x="320" y="272" font-size="14" text-anchor="middle" fill="#5c6a80">三层各管一件事：改存储不动 HTTP，改状态码不动短码生成</text></svg>`, caption: `HTTP、服务、存储三层单向依赖；短码生成是纯函数，测试可以单独打。` },
        { t: `h2`, text: `关键代码 1 · 短码生成` },
        { t: `p`, text: `第一块放依赖与短码函数：从随机字节取六位，用 62 个字符映射。它验证的是每次产出不同、字符集固定。` },
        { t: `code`, lang: `go`, code: `package main
import ("crypto/rand"; "net/http"; "strings"; "sync")
const abc = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
func newCode(n int) string {
	b := make([]byte, n)
	rand.Read(b)
	for i := range b { b[i] = abc[int(b[i])%62] }
	return string(b)
}` },
        { t: `h2`, text: `关键代码 2 · 存储：一把读写锁` },
        { t: `p`, text: `内存存储只有两个方法，读加读锁、写加写锁，临界区里只有 map 操作。它验证并发安全：一百个协程同时 Put，不触发 concurrent map writes，也不丢记录。` },
        { t: `code`, lang: `go`, code: `type MemStore struct {
	mu sync.RWMutex
	m  map[string]string
}
func NewStore() *MemStore { return &MemStore{m: map[string]string{}} }
func (s *MemStore) Put(code, url string) { s.mu.Lock(); s.m[code] = url; s.mu.Unlock() }
func (s *MemStore) Get(code string) (string, bool) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	u, ok := s.m[code]
	return u, ok
}` },
        { t: `h2`, text: `关键代码 3 · HTTP：一个处理函数管两条路` },
        { t: `p`, text: `同一个处理函数先看方法：POST 读表单、生成短码、写回纯文本；其余当短码查询，查到 302，查不到 404。它验证错误路径先返回，正文与状态码只写一次。` },
        { t: `code`, lang: `go`, code: `func main() {
	s := NewStore()
	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.Method == "POST" {
			c := newCode(6); s.Put(c, r.FormValue("url")); w.Write([]byte(c)); return
		}
		u, ok := s.Get(strings.TrimPrefix(r.URL.Path, "/"))
		if !ok { http.Error(w, "短链不存在", 404); return }
		http.Redirect(w, r, u, http.StatusFound)
	})
	http.ListenAndServe(":8080", nil)
}` },
        { t: `h2`, text: `运行方式与验收` },
        { t: `p`, text: `三块拼成 main.go 后启动；先 POST 拿到六位短码，再填进第二条请求。预期先回 200 与六位码，第二条回 302 且 Location 指向原网址，不存在的短码回 404。` },
        { t: `code`, lang: `bash`, code: `go mod init miao/link
go run . &
curl -i -X POST localhost:8080/ -d 'url=https://example.com'
curl -i localhost:8080/把上一步的短码填这里` },
        { t: `ul`, items: [
          `创建：合法网址拿到六位码，字符只在数字与字母，重复请求码不同。`,
          `跳转：Location 与原网址一致，状态码 302 不是 301。`,
          `错误：空 url 回 400，短码不存在回 404，响应体无堆栈。`,
          `并发：一百个创建请求全部成功，记录数等于成功数，-race 无警告。`,
          `持久化：换 SQLite 后重启，旧短码仍能跳转，原验收重跑一遍。`
        ]},
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `rand.Read 的错误直接丢掉，熵源失败时拿到一串零字节，短码全变成同一个字符。`,
          `取模 62 有偏置：256 除不尽 62，前几个字符概率略高；生产用拒绝采样或随机整数。`,
          `生成后不查重直接 Put，撞码会覆盖别人的网址；先 Get 再写，或只在键不存在时写入。`,
          `不校验协议，javascript: 开头的地址被 302 出去，短链变成钓鱼跳板；只放行 http 与 https。`,
          `把业务整个放进锁里，含网络与序列化，QPS 掉一个数量级；锁只包 map 那两行。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `补一个服务层：校验协议与长度、生成短码、撞码重试三次，HTTP 层只调它。`,
          `把存储换成 SQLite，接口保持不变，建唯一索引，写一个冲突时不覆盖的插入。`,
          `用 httptest 写表驱动测试：正常创建、空 url、非法协议、不存在短码、重复短码五条用例。`,
          `写一个并发测试与基准：一百个协程各创建一条，核对数量；再压一千次跳转记录耗时。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：三层单向依赖加一把锁，先把错误路径写对，再谈压测数字。` }
      ]
    }
  ]
};
