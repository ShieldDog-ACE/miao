/* 喵站 · Go 精通 正文分部 p1：第 1–6 课
 *
 * 导出 window.MIAO_GOX_P1 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * Go 代码按 1.22 语法书写，未在本机运行，输出按语义描述。 */
window.MIAO_GOX_P1 = {
  chapters: [
    {
      id: `gox01`,
      title: `第 1 课 · 调度器：goroutine 怎么跑`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把 goroutine 从「一个关键字」还原成 G、M、P 三个角色，说清它在哪里排队、什么时候让出线程、为什么十万个也不怕。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `先摆三个角色。G 是 goroutine，带着自己的栈和状态；M 是操作系统线程，真正被内核调度去占 CPU 的那个；P 是执行上下文，里面装着本地队列、分配缓存这些家当。一条规则：M 必须持有 P 才能执行 G。` },
        { t: `p`, text: `把调度器想成银行大厅。M 是柜员，P 是柜员工位上的号牌和手边那叠待办单，G 是客户递进来的业务。客户进门先在当前柜员的单子上排（本地队列，最多 256 张）；单子堆满了就分一半放到大厅中央的总筐（全局队列）；某个柜员手边空了，会去总筐拿，也会去别的柜员那儿顺手抽几张，这叫工作窃取。所以一个 G 不绑定任何线程，它只是在某个队列里等。` },
        { t: `p`, text: `G 一开始只有 2KB 栈，需要更多就申请一块更大的、把旧内容搬过去，栈里的指针由运行时改写到新位置。这就是它比线程轻的原因：线程栈通常按 MB 预留，而 G 的栈按需长大，十万人同时在线，开销也按实际用量算。` },
        { t: `p`, text: `两条让出路径要分清。G 做阻塞系统调用（读文件、同步 socket）时，M 被内核挂住，运行时会把这个 P 交给另一个 M，让别的 G 继续跑；G 等网络时根本不进系统调用，文件描述符交给 netpoller，M 立刻回去跑队列里的下一个。CPU 密集的 G 由 sysmon 每 10 毫秒左右检查一次，超时发信号抢占；1.14 之后是异步抢占，不必等安全点。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `一个 HTTP 服务里每个请求一个 G，代码按顺序写，运行时帮你铺到多个核上。`,
          `爬虫对一千个网址并发抓取，用 channel 收结果，不用手写线程池。`,
          `定时任务里起一个后台 G 做清理，主流程照常返回。`,
          `把一个大数组切段，每段一个 G 求和，最后合并。`
        ]},
        { t: `h2`, text: `演示：看 P 的数量与并发起跑` },
        { t: `p`, text: `下面这段起两个 G，各自打印一行。GOMAXPROCS(0) 读的是当前 P 的数量，默认等于 CPU 核数，容器里可能受配额限制。` },
        { t: `code`, lang: `go`, code: `package main\n\nimport ("fmt"; "runtime"; "sync")\n\nfunc main() {\n\tfmt.Println("P =", runtime.GOMAXPROCS(0))\n\tvar wg sync.WaitGroup\n\twg.Add(2)\n\tgo func() { defer wg.Done(); fmt.Println("G1 起跑") }()\n\tgo func() { defer wg.Done(); fmt.Println("G2 起跑") }()\n\twg.Wait()\n}` },
        { t: `p`, text: `预期先输出 P 等于你的核数，然后两行 G1、G2，顺序可能互换——谁先被 M 取到谁先跑，这正说明调度不由代码书写顺序决定。wg.Wait 保证主 G 不提前退出；没有它，main 一返回进程就结束。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一个 G 的三段路：进队列、被取走、跑起来</text><rect x="36" y="70" width="156" height="74" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="114" y="98" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">go func()</text><text x="114" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">新建 G</text><text x="114" y="142" font-size="14" text-anchor="middle" fill="#5c6a80">栈 2KB 起</text><path d="M192 107H236" stroke="#2456b8" stroke-width="3"/><polygon points="240,107 230,101 230,113" fill="#2456b8"/><rect x="244" y="70" width="172" height="74" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="330" y="98" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">P 的本地队列</text><text x="330" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">最多 256 个</text><text x="330" y="142" font-size="14" text-anchor="middle" fill="#5c6a80">满了分一半去全局</text><path d="M416 107H460" stroke="#2456b8" stroke-width="3"/><polygon points="464,107 454,101 454,113" fill="#2456b8"/><rect x="468" y="70" width="136" height="74" rx="10" fill="#2456b8"/><text x="536" y="98" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">M 持有 P</text><text x="536" y="120" font-size="14" text-anchor="middle" fill="#dce7f8">取出一个 G</text><text x="536" y="142" font-size="14" text-anchor="middle" fill="#dce7f8">占 CPU 执行</text><rect x="36" y="190" width="250" height="76" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="161" y="218" font-size="14" text-anchor="middle" fill="#1a2233">本地空、全局也空</text><text x="161" y="242" font-size="14" text-anchor="middle" fill="#8a4308">去别的 P 偷一半</text><rect x="306" y="190" width="298" height="76" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="455" y="218" font-size="14" text-anchor="middle" fill="#1a2233">阻塞系统调用：M 被挂住</text><text x="455" y="242" font-size="14" text-anchor="middle" fill="#2456b8">P 交给另一个 M 继续跑</text><text x="320" y="290" font-size="14" text-anchor="middle" fill="#5c6a80">网络等待交给 netpoller，不占线程；CPU 密集由 sysmon 抢占</text></svg>`, caption: `G 在队列里等，M 拿着 P 去取；系统调用与网络等待走两条不同的让出路径。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为 go 关键字一写就并行。GOMAXPROCS 为 1 时它们仍在一个 P 上轮流跑，只是并发不是并行。`,
          `主函数直接结束，后台 G 一行都没跑。main 返回时进程退出，不等任何 G；要等就用 WaitGroup 或阻塞读 channel。`,
          `在循环里用闭包直接捕获循环变量，所有 G 最后看到同一个值；把值当参数传进去更稳。`,
          `以为 runtime.Gosched() 能把 CPU 让给某个指定 G。它只是把当前 G 放回队列，选谁由调度器决定。`,
          `把阻塞文件 IO 当免费。大量同步调用会不断创建新 M，线程数照样涨；这类活要限并发。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个程序起 1000 个 G，每个随机睡几毫秒后把编号写进 channel，主 G 收齐后统计最大值与最小值。`,
          `用 runtime.NumGoroutine 在起 G 前后各打印一次，解释数字为什么这样变。`,
          `把 GOMAXPROCS 设成 1 与核数各跑一次上面的程序，记录耗时差异并说明原因。`,
          `画一张图：一个 G 从 go func 到被执行经过哪几个队列，标出系统调用时 P 去了哪里。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：G 是轻量任务，M 是线程，P 是执行上下文；队列、窃取、抢占与 netpoller 一起把十万个 G 铺到少量线程上。` }
      ]
    },
    {
      id: `gox02`,
      title: `第 2 课 · 并发模式：工作池`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用固定数量的 worker 消费一条任务 channel，把并发度锁在能承受的范围内，并让 channel 的容量替你表达背压。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `工作池的结构只有三样：一条 jobs channel 装任务，N 个 worker 循环从里面取，一条 out channel 装结果。worker 数量启动时定死。任务再多也只是在 channel 里排队，不会凭空多出一个 goroutine。` },
        { t: `p`, text: `把它想成银行只开四个窗口。客户从同一条队列往前挪。如果不设上限，任务无限制地涌进来，内存先被任务本身撑爆。` },
        { t: `p`, text: `channel 的缓冲就是那条等候区的座位数。无缓冲 channel 等于零座位：发送方必须等到有 worker 伸手接；缓冲为 10 就是允许提前排 10 个。别用 len(ch) 判断还有没有活，它只是瞬间快照。` },
        { t: `p`, text: `收尾有两个动作。生产者提交完所有任务后 close(jobs)，worker 的 range 循环读到关闭且取空才退出；再用 WaitGroup 等所有 worker 结束，由最后一个统一关 out。顺序反过来就会 panic：向已关闭的 channel 发送会当场崩，重复关闭也会崩。错误单独一条 errs channel 更清楚。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `批量发邮件：一千个收件人进队列，八个 worker 发，SMTP 连接数始终不超过八。`,
          `图片转码：上传接口只负责入队，后台按 CPU 核数消费，接口响应不被转码拖住。`,
          `爬虫抓取：URL 进 jobs，结果进 out，遇到限速就调小缓冲，让抓取自然变慢。`,
          `数据库迁移：一批批读旧表，固定 worker 写新表，失败任务单独收集重试。`
        ]},
        { t: `h2`, text: `演示：两个 worker 消费一条队列` },
        { t: `p`, text: `先看 worker 本身：它不关心任务从哪来，只从 jobs 里 range，算完往 out 送。range 在 channel 关闭且取空后自动结束，这是它的退出条件。` },
        { t: `code`, lang: `go`, code: `package main\n\nimport "fmt"\n\nfunc worker(id int, jobs <-chan int, out chan<- int) {\n\tfor j := range jobs {\n\t\tout <- j * j\n\t}\n}` },
        { t: `p`, text: `再接上主函数：起两个 worker，投四个任务，关掉 jobs，最后按数量收结果。` },
        { t: `code`, lang: `go`, code: `func main() {\n\tjobs := make(chan int, 3)\n\tout := make(chan int, 4)\n\tfor w := 1; w <= 2; w++ {\n\t\tgo worker(w, jobs, out)\n\t}\n\tfor i := 1; i <= 4; i++ { jobs <- i }\n\tclose(jobs)\n\tfor i := 0; i < 4; i++ { fmt.Println(<-out) }\n}` },
        { t: `p`, text: `预期输出四个平方数 1、4、9、16，顺序不保证——先被哪个 worker 接走就先算完。把 jobs 的缓冲改成 0 再跑，主 G 会在第三次发送时停住等 worker 伸手，这就是背压；程序仍然正确，只是节奏被下游牵住。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">固定窗口数，队列长度就是刹车距离</text><rect x="24" y="76" width="112" height="70" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="80" y="104" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">生产者</text><text x="80" y="126" font-size="14" text-anchor="middle" fill="#5c6a80">提交 4 个任务</text><path d="M136 110H160" stroke="#2456b8" stroke-width="3"/><polygon points="164,110 154,104 154,116" fill="#2456b8"/><rect x="164" y="70" width="190" height="82" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="259" y="94" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">jobs（缓冲 3）</text><rect x="178" y="104" width="50" height="26" rx="5" fill="#dce7f8" stroke="#2456b8"/><rect x="234" y="104" width="50" height="26" rx="5" fill="#dce7f8" stroke="#2456b8"/><rect x="290" y="104" width="50" height="26" rx="5" fill="#dce7f8" stroke="#2456b8"/><text x="259" y="146" font-size="14" text-anchor="middle" fill="#8a4308">满了就阻塞发送</text><path d="M354 110H378" stroke="#2456b8" stroke-width="3"/><polygon points="382,110 372,104 372,116" fill="#2456b8"/><rect x="382" y="64" width="160" height="100" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="462" y="86" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">2 个 worker</text><rect x="396" y="96" width="132" height="26" rx="5" fill="#2456b8"/><text x="462" y="114" font-size="14" text-anchor="middle" fill="#ffffff">worker 1 取一个</text><rect x="396" y="128" width="132" height="26" rx="5" fill="#2456b8"/><text x="462" y="146" font-size="14" text-anchor="middle" fill="#ffffff">worker 2 取一个</text><rect x="24" y="196" width="330" height="56" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="189" y="220" font-size="14" text-anchor="middle" fill="#1a2233">队列满 → 生产者停住（背压）</text><text x="189" y="240" font-size="14" text-anchor="middle" fill="#8a4308">不会无限堆任务把内存顶穿</text><rect x="382" y="196" width="160" height="56" rx="10" fill="#2456b8"/><text x="462" y="220" font-size="14" text-anchor="middle" fill="#ffffff">out channel</text><text x="462" y="240" font-size="14" text-anchor="middle" fill="#dce7f8">平方结果</text><path d="M462 164V192" stroke="#2456b8" stroke-width="3"/><polygon points="462,196 456,186 468,186" fill="#2456b8"/><text x="320" y="284" font-size="14" text-anchor="middle" fill="#5c6a80">close(jobs) 之后 range 结束，worker 自己退出，再由 WaitGroup 收尾</text></svg>`, caption: `并发度由 worker 数决定，吞吐由下游决定；缓冲只是把等待放在队列里。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `每个任务都 go 一次。突发流量一来就是几万个 goroutine，内存与调度开销一起爆，池子等于没建。`,
          `worker 里 panic 没 recover。一个任务崩掉整个进程；要么在 worker 顶层 recover。`,
          `结果 channel 没人关，主 G 用它 range 收结果，程序永久卡住。关闭责任放在 wg.Wait 之后的那一个 goroutine。`,
          `用 len(ch) 判断任务是否做完。瞬间值不是完成条件，正确信号是 close 加 range 结束。`,
          `缓冲区开得极大当性能优化，等于把背压拆掉；队列越深，故障时积压越多、恢复越慢。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把演示改成带错误返回：任务函数返回 error，失败的任务进单独 channel，主 G 最后统一打印。`,
          `给工作池加优雅停机：收到信号后不再收新任务，等在途任务跑完再退出。`,
          `分别用 1、2、4、8 个 worker 跑同一批任务，记录总耗时，找出收益开始变平的那一档。`,
          `写一个带缓冲上限的提交函数，缓冲满时返回「忙」而不是无限阻塞，说明它和直接阻塞的差别。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：工作池用固定的 worker 数锁住并发，用 channel 容量表达背压；关闭只有一个负责人。` }
      ]
    },
    {
      id: `gox03`,
      title: `第 3 课 · 并发模式：扇出`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：让多个 goroutine 从同一条 channel 分流干活（扇出），再把多路结果合回一条（扇入），并给整条流水线装上取消开关。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `扇出是「一个入口，多个出口」：N 个 worker 同时从同一个 in channel 读，谁先抢到谁处理。扇入反过来，把 N 条结果 channel 接到一个 merge 函数里，对外只暴露一条。两条合起来就是最常见的并行流水线：任务进来被摊开，结果出去被收拢。` },
        { t: `p`, text: `拿水管打比方：一根总进水管，中途接出三个龙头同时放水，三个桶接满之后再倒回一根总出水管。总进水量固定时，龙头越多单个流量越小；超过管道能供的量，只是轮流等，不会更快。所以扇出的度要看下游：CPU 密集看核数，IO 密集看目标服务的承受力。` },
        { t: `p`, text: `合流之后顺序一定乱。哪个 worker 先完成，它的结果就先到。顺序重要时，让每个结果带一个序号，收齐后按序号排一次；顺序不重要时——比如求和、计数、写日志——就别排，排序是白白多出来的一道串行瓶颈。` },
        { t: `p`, text: `取消是生命线。上游用 context 发信号，worker 在取任务和送结果两处都要 select ctx.Done()，只在取任务时检查会卡在 send。需要取消时，merge 那边由 WaitGroup 计数，等所有输入 channel 都关了，再由一个专门的 goroutine 关 out。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把一个城市的商户列表切成八份，八个 G 各自调地图接口补经纬度，最后合回一张表。`,
          `图片批处理：原图流进，多个 G 分别生成缩略图、水印图、压缩图。`,
          `日志聚合：多个采集 G 各读一个文件，统一汇入一条 channel 交给写盘 G。`,
          `搜索聚合：同时查三个数据源，谁先返回先展示，全部到齐再标记完成。`
        ]},
        { t: `h2`, text: `演示：先扇出，再合流` },
        { t: `p`, text: `fanOut 为每个 worker 建一条独立的结果 channel，并让 worker 在退出时关掉自己那条。` },
        { t: `code`, lang: `go`, code: `func fanOut(in <-chan int, n int) []<-chan int {\n\touts := make([]<-chan int, n)\n\tfor i := 0; i < n; i++ {\n\t\tch := make(chan int)\n\t\touts[i] = ch\n\t\tgo func(c chan int) {\n\t\t\tdefer close(c)\n\t\t\tfor v := range in { c <- v * 2 }\n\t\t}(ch)\n\t}\n\treturn outs\n}` },
        { t: `p`, text: `merge 负责把多条结果并成一条。它不急着关 out，而是先等所有输入都结束；这个「等」由 WaitGroup 完成，关闭动作放在最后一个退出的 goroutine 里。` },
        { t: `code`, lang: `go`, code: `func merge(cs ...<-chan int) <-chan int {\n\tout := make(chan int)\n\tvar wg sync.WaitGroup\n\twg.Add(len(cs))\n\tfor _, c := range cs {\n\t\tgo func(ch <-chan int) { defer wg.Done(); for v := range ch { out <- v } }(c)\n\t}\n\tgo func() { wg.Wait(); close(out) }()\n\treturn out\n}` },
        { t: `p`, text: `把 fanOut 的返回值交给 merge，再 range 那条 out 就能收齐结果。若在 worker 的发送处加上 select 与 ctx.Done()，主流程一取消，所有 worker 会在下一次发送时退出。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一根进水管，三个龙头，再汇回一根</text><rect x="24" y="80" width="120" height="70" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="84" y="108" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">输入 channel</text><text x="84" y="130" font-size="14" text-anchor="middle" fill="#5c6a80">任务流</text><path d="M144 115H166V78M166 132H196M166 186H196" stroke="#2456b8" stroke-width="2.5" fill="none"/><polygon points="200,78 190,72 190,84" fill="#2456b8"/><polygon points="200,132 190,126 190,138" fill="#2456b8"/><polygon points="200,186 190,180 190,192" fill="#2456b8"/><rect x="200" y="58" width="160" height="40" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="280" y="83" font-size="14" text-anchor="middle" fill="#1a2233">worker 1 变换</text><rect x="200" y="112" width="160" height="40" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="280" y="137" font-size="14" text-anchor="middle" fill="#1a2233">worker 2 变换</text><rect x="200" y="166" width="160" height="40" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="280" y="191" font-size="14" text-anchor="middle" fill="#1a2233">worker 3 变换</text><path d="M360 78H412M360 132H412M360 186H412" stroke="#2456b8" stroke-width="2.5"/><polygon points="416,78 406,72 406,84" fill="#2456b8"/><polygon points="416,132 406,126 406,138" fill="#2456b8"/><polygon points="416,186 406,180 406,192" fill="#2456b8"/><rect x="416" y="76" width="100" height="118" rx="10" fill="#2456b8"/><text x="466" y="108" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">merge</text><text x="466" y="134" font-size="14" text-anchor="middle" fill="#dce7f8">等全部结束</text><text x="466" y="158" font-size="14" text-anchor="middle" fill="#dce7f8">再关 out</text><path d="M516 135H544" stroke="#2456b8" stroke-width="3"/><polygon points="548,135 538,129 538,141" fill="#2456b8"/><rect x="548" y="100" width="68" height="70" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="582" y="130" font-size="15" text-anchor="middle" fill="#1a2233">结果</text><text x="582" y="152" font-size="14" text-anchor="middle" fill="#5c6a80">一条</text><text x="320" y="238" font-size="14" text-anchor="middle" fill="#5c6a80">完成顺序取决于谁先抢到任务，合并后不保证有序</text><text x="320" y="268" font-size="14" text-anchor="middle" fill="#8a4308">下游不接时要在 send 处 select ctx.Done()，否则 worker 永远卡住</text></svg>`, caption: `扇出把任务摊开，扇入把结果收拢；关闭 out 只能有一个负责人。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `所有 worker 共用一个结果 channel，还各自 close。第二个 close 直接 panic：close of closed channel。`,
          `merge 在返回前就 close(out)，后面的结果无处可去，worker 全部卡在 send。`,
          `只在下游不读时才发现泄漏。调用方提前 return，几十个 G 永远挂在那里。`,
          `扇出的度按「越大越快」定。下游是数据库时，连接池会被打满，延迟反而上升。`,
          `结果顺序被默认当成输入顺序。要顺序就带序号并显式重排，不要赌调度。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把 fanOut 与 merge 接起来跑 20 个任务，连续跑五次，观察输出顺序每次是否不同。`,
          `给结果结构体加序号，在 merge 之后按序号重排，比较重排前后的总耗时。`,
          `加 context 取消：主流程收到取消后，确认所有 worker 在限定时间内退出，用 NumGoroutine 验证没有残留。`,
          `把 worker 数从 1 调到 16，记录吞吐变化，指出哪一档开始出现收益递减。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：扇出决定并行度，扇入负责收口；顺序靠自己带，取消靠 select，关闭只能有一个主人。` }
      ]
    },
    {
      id: `gox04`,
      title: `第 4 课 · 内存：逃逸分析`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清栈与堆的分工，看懂编译器为什么把某个变量挪到堆上，并会用编译参数把逃逸结论查出来。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `Go 的变量默认跟着函数栈走：函数一进，栈帧分配；函数一退，整块回收，不需要 GC 插手。只有当编译器判断「这个变量的地址会活过当前函数」时，才把它挪到堆上。这个判断就叫逃逸分析，发生在编译期，看的是代码结构，不看你这次运行的实际数据。` },
        { t: `p`, text: `打个比方：栈是工位上的便签，写完这一班就撕掉，谁也不用登记；堆是走廊里的公共储物柜，谁都能拿走，所以每次清理都得挨个开柜检查。变量一旦逃逸，等于把便签贴进了公共柜：分配更慢，回收还得等 GC 扫到。逃逸本身不是错误，它只是成本。` },
        { t: `p`, text: `最常见的四种外泄。返回局部变量的指针，调用方拿到地址，函数栈已经没了，只能放堆；闭包捕获了局部变量，闭包活得比函数久；把值装进 interface，编译器不知道后续会被谁拿到；对象太大，超过栈帧能承受的尺寸。另外把指针塞进 channel、存进全局 map，都算外泄。` },
        { t: `p`, text: `要强调一点：取地址不等于逃逸。函数里 p := Point{} 然后只看 &p 的字段、地址没出函数，编译器仍可能让它留在栈上。反过来说，栈也不是固定地址：Go 的栈会增长，增长时整块搬到新位置，指针会被改写。所以「在栈上」描述的是生命周期归属，不是地址永远不变。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `热点循环里避免不必要的指针返回，让临时对象留在栈上，GC 次数明显下降。`,
          `给高频调用的解析函数改成传值返回小结构体，减少堆分配。`,
          `用编译参数核对一次重构：改之前逃逸 3 处，改之后只剩 1 处。`,
          `判断一个缓存该存值还是存指针：大对象存指针省复制，小对象存值省解引用。`
        ]},
        { t: `h2`, text: `演示：两种返回，两种归宿` },
        { t: `p`, text: `onStack 返回结构体的副本，调用方拿到的是一份新值，原变量随栈帧消失；onHeap 返回地址，调用方之后还能通过它改数据，编译器只能把 p 放到堆上。` },
        { t: `code`, lang: `go`, code: `package main\n\nimport "fmt"\n\ntype Point struct{ X, Y int }\n\nfunc onStack() Point {\n\tp := Point{1, 2}\n\treturn p\n}\n\nfunc onHeap() *Point { p := Point{1, 2}; return &p }` },
        { t: `p`, text: `再看一次 interface 装箱。sink 的参数是 any，p 被装进去之后，编译器无法证明这个盒子不会被别人长期持有，于是通常把 p 放到堆上。把 sink 改成接收 Point，逃逸报告里这一条往往就消失了。` },
        { t: `code`, lang: `go`, code: `func sink(v any) { fmt.Println(v) }\n\nfunc main() {\n\tp := Point{3, 4}\n\tsink(p)\n\tfmt.Println(onStack(), *onHeap())\n}` },
        { t: `p`, text: `用 go build -gcflags=-m main.go 能看到 moved to heap: p 与 escapes to heap 这样的行。预期输出里 onStack 打印 {1 2}，onHeap 解引用后也是 {1 2}；差别不在结果，而在 p 到底被分配在哪。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">地址出不出函数，决定便签还是储物柜</text><rect x="40" y="76" width="220" height="150" rx="12" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="150" y="102" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">栈：返回就整块销毁</text><rect x="70" y="122" width="160" height="44" rx="8" fill="#dce7f8" stroke="#2456b8"/><text x="150" y="150" font-size="14" text-anchor="middle" fill="#1a2233">p Point{1, 2}</text><text x="150" y="196" font-size="14" text-anchor="middle" fill="#5c6a80">地址不外泄就留在这里</text><path d="M260 156H336" stroke="#8a4308" stroke-width="3"/><polygon points="340,156 330,150 330,162" fill="#8a4308"/><text x="300" y="144" font-size="14" text-anchor="middle" fill="#8a4308">逃逸</text><rect x="340" y="76" width="260" height="150" rx="12" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="470" y="102" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">堆：交给 GC 回收</text><rect x="370" y="122" width="200" height="44" rx="8" fill="#f6e2cf" stroke="#8a4308"/><text x="470" y="150" font-size="14" text-anchor="middle" fill="#1a2233">p 的新家</text><text x="470" y="196" font-size="14" text-anchor="middle" fill="#5c6a80">被指针或 interface 持有</text><text x="320" y="252" font-size="14" text-anchor="middle" fill="#5c6a80">编译期判定；go build -gcflags=-m 能打印 moved to heap</text></svg>`, caption: `返回副本留栈，返回地址进堆；interface 装箱通常也算一次外泄。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为取地址一定逃逸，于是所有函数都改成传值。大结构体复制一遍，可能比一次堆分配更贵。`,
          `在热点路径里返回指针图省事。每秒百万次调用，就是百万次堆分配与 GC 压力。`,
          `把 -m 的输出当成绝对结论。它依赖内联与版本，升级编译器后同一段代码结论可能变。`,
          `为了零逃逸把代码拧成一团。可读性换来的那点分配，常常不值。`,
          `忽略切片与 map 的增长。超出容量时底层数组重新分配，旧数据整块复制，这比逃逸更伤。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写三个函数：返回值、返回指针、把值装进 any，用 -gcflags=-m 逐一记录逃逸结论。`,
          `把演示里的 sink 改成接收 Point，对比编译输出，指出哪一条 escapes to heap 消失了。`,
          `造一个闭包捕获局部变量的例子，让变量逃逸，再改成显式传参，观察结论变化。`,
          `用 testing.AllocsPerRun 测一个函数的每次调用分配次数，再试着把它降到 0。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：栈管生命周期，堆管共享；逃逸是编译器对「地址会不会外泄」的判定，少一次逃逸就少一份 GC 账单。` }
      ]
    },
    {
      id: `gox05`,
      title: `第 5 课 · 网络：TCP 超时`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把 TCP 当成没有边界的字节流来处理，给每次读写设对截止时间，并知道连接池与超时参数各自管哪一段。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `TCP 是字节流，一次 Read 不保证正好读到一条消息。发送方连写两条，接收方可能一次全收到，也可能第一条只到一半，这就是粘包与拆包。解决办法在应用层：要么每条消息前面加固定长度的长度字段，要么用不会出现在正文里的分隔符。` },
        { t: `p`, text: `超时要分清「等多久」和「到几点」：SetDeadline 收的是绝对时刻。就像打电话说「我等到八点半」，而不是「再等五分钟」。所以每次操作前要用 time.Now().Add(d) 重新算一遍。` },
        { t: `p`, text: `一条请求链上有几段超时：拨号、TLS 握手、等响应头、整体 context，各管各的。服务端同样要设 ReadTimeout、WriteTimeout、IdleTimeout，否则一个慢慢发字节的连接能占住文件描述符很久。超时值从外到内收紧，内层必须小于外层。` },
        { t: `p`, text: `连接池解决的是「别每次都重新握手」。http.Transport 的 MaxIdleConnsPerHost 默认只有 2，高并发下大量请求排队等这两个空闲连接，然后再新建，TLS 握手成本全暴露出来。把响应体读完并关闭，连接才会回到池里；只 close 不读，连接会被丢弃。池子大小要和服务端承受力一起定。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个文件传输协议，每条消息带四字节长度头。`,
          `给内部 RPC 客户端设 3 秒整体超时，慢下游不拖住调用方。`,
          `压测时把 MaxIdleConnsPerHost 调到 100，观察 TLS 握手次数与 P99 的变化。`
        ]},
        { t: `h2`, text: `演示：给连接设一个绝对截止时间` },
        { t: `p`, text: `下面这段先限拨号 2 秒，再给整条连接设 3 秒后的截止时间，然后用 io.ReadFull 精确读 4 字节。超时返回的错误实现 net.Error，可用 Timeout() 判断；超时后的连接不要复用。` },
        { t: `code`, lang: `go`, code: `func fetch(addr string) ([]byte, error) {\n\tconn, err := net.DialTimeout("tcp", addr, 2*time.Second)\n\tif err != nil { return nil, err }\n\tdefer conn.Close()\n\tconn.SetDeadline(time.Now().Add(3 * time.Second))\n\tbuf := make([]byte, 4)\n\tif _, err := io.ReadFull(conn, buf); err != nil {\n\t\treturn nil, err\n\t}\n\treturn buf, nil\n}` },
        { t: `p`, text: `再看按长度前缀拆消息：先读 4 字节，按大端解出长度，再读正好这么多字节。长度上限必须校验，否则对面发一个 40 亿，你的 make 会当场把内存吃光。` },
        { t: `code`, lang: `go`, code: `func readMsg(r io.Reader) ([]byte, error) {\n\tvar n uint32\n\tif err := binary.Read(r, binary.BigEndian, &n); err != nil {\n\t\treturn nil, err\n\t}\n\tif n > 1<<20 {\n\t\treturn nil, fmt.Errorf("消息过大: %d", n)\n\t}\n\tbuf := make([]byte, n)\n\t_, err := io.ReadFull(r, buf)\n\treturn buf, err\n}` },
        { t: `p`, text: `这段在验证两件事：长度头让接收端知道该读多少，ReadFull 保证读满而不是读多少算多少。预期一条 5 字节消息会先读到长度 5，再读 5 字节正文。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">字节流没有边界，长度前缀把边界画出来</text><text x="320" y="68" font-size="14" text-anchor="middle" fill="#5c6a80">收到的字节（一次 Read 可能读到任意一段）</text><rect x="40" y="78" width="70" height="48" rx="6" fill="#2456b8"/><text x="75" y="107" font-size="14" text-anchor="middle" fill="#ffffff">长度 5</text><rect x="110" y="78" width="180" height="48" rx="6" fill="#dce7f8" stroke="#2456b8"/><text x="200" y="107" font-size="14" text-anchor="middle" fill="#1a2233">hello</text><rect x="290" y="78" width="70" height="48" rx="6" fill="#8a4308"/><text x="325" y="107" font-size="14" text-anchor="middle" fill="#ffffff">长度 3</text><rect x="360" y="78" width="140" height="48" rx="6" fill="#f6e2cf" stroke="#8a4308"/><text x="430" y="107" font-size="14" text-anchor="middle" fill="#1a2233">abc</text><path d="M200 130V162" stroke="#2456b8" stroke-width="2.5"/><polygon points="200,166 194,156 206,156" fill="#2456b8"/><path d="M430 130V162" stroke="#8a4308" stroke-width="2.5"/><polygon points="430,166 424,156 436,156" fill="#8a4308"/><rect x="70" y="170" width="200" height="64" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="170" y="196" font-size="14" text-anchor="middle" fill="#1a2233">消息 A：读 4 字节头</text><text x="170" y="218" font-size="14" text-anchor="middle" fill="#5c6a80">再 ReadFull 5 字节</text><rect x="370" y="170" width="200" height="64" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="470" y="196" font-size="14" text-anchor="middle" fill="#1a2233">消息 B：读 4 字节头</text><text x="470" y="218" font-size="14" text-anchor="middle" fill="#5c6a80">再 ReadFull 3 字节</text><text x="320" y="260" font-size="14" text-anchor="middle" fill="#5c6a80">SetDeadline 收的是绝对时刻，每次读写前重算 Now 加时长</text><text x="320" y="282" font-size="14" text-anchor="middle" fill="#8a4308">长度上限必须校验，否则一个伪造的头就能把内存吃光</text></svg>`, caption: `按长度切消息，按绝对时刻设超时；两件事都不是 TCP 自动帮你做的。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `用 SetReadDeadline 的形式传时长。编译可能过，语义全错，截止时间落到几十年前。`,
          `超时后继续复用这条连接。截止时间仍然有效，下一次读写立刻失败，错误还会伪装成业务错误。`,
          `只 close 不读响应体，连接回不了池，压测时端口先耗尽。`,
          `把缓冲开得越大越好。bufio.Scanner 默认单行上限 64KB，超长一行直接报 token too long。`,
          `服务端只设 ReadTimeout 不设 IdleTimeout，慢连接占着 goroutine 与 fd。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `实现一个长度前缀的 echo 服务端与客户端，故意分两次发送正文，验证接收端仍能拼回一条完整消息。`,
          `写一个函数，把 net.Error 的 Timeout 与 Temporary 分开处理，并说明哪些情况应该重试。`,
          `用 httptrace 统计一次请求里拨号、TLS、首字节各花了多久，找出最慢的一段。`,
          `把 MaxIdleConnsPerHost 从 2 调到 100，跑同一压测脚本，对比 QPS 与新建连接数。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：TCP 是字节流，边界得自己画；deadline 是墙上的时刻，不是手表的倒计时；连接复用要靠读干净再关。` }
      ]
    },
    {
      id: `gox06`,
      title: `第 6 课 · gRPC：gRPC 流`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：从 proto 定义看懂四种 RPC 形态，写一个服务端流，并说清 stream 的结束信号、取消传播和并发限制。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `gRPC 把一次调用压成 HTTP/2 上的一个 stream，消息按帧发送，帧里带长度前缀，所以应用层不用自己处理粘包。proto 里在返回值或参数前加 stream，就得到流式方法：服务端流是「一次请求、多次响应」，客户端流反过来，双向流两边都能随时发。不加 stream 就是最简单的一问一答。` },
        { t: `p`, text: `把一条 HTTP/2 连接想成一条多车道高速：连接只有一条，stream 是车道，frame 是车厢。HTTP/1.1 一次只能跑一辆车，前面慢后面全堵；HTTP/2 让多条车道并行，互不排队。每条车道还有自己的流控窗口，接收方不消费，窗口不释放，发送方就得停，这就是 gRPC 自带的背压。` },
        { t: `p`, text: `流的结束不是靠某个特殊消息，而是靠 half-close 与状态码。客户端读服务端流时，Recv 返回 io.EOF 表示服务端正常发完了，不是错误；服务端在客户端断开后继续 Send 会拿到错误，应当直接 return。ctx 的取消会顺着连接传到对端，所以长流一定要监听 ctx.Done()，否则对端早走了你还在算。` },
        { t: `p`, text: `一个容易踩的限制：同一个 stream 上并发调用 Send 不是并发安全的。多个 goroutine 同时往一条流写，帧会交错，接收端解析直接乱。要并行产出就加一把锁串行化写入，或者干脆开多条流。流适合持续推送与大结果分页；一次算完的小请求仍用一元调用，简单好重试。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `行情推送：客户端订阅一次，服务端持续把价格变化写回同一条流。`,
          `大文件上传：客户端分块 Send，服务端边收边落盘，最后回一个汇总结果。`,
          `实时协作：双向流让两端随时发编辑事件，不必反复建连接。`,
          `长任务进度：提交任务后服务端按阶段推送进度，前端进度条不用轮询。`
        ]},
        { t: `h2`, text: `演示：定义一个服务端流` },
        { t: `p`, text: `proto 里的 stream 关键字写在返回类型前，表示这个方法可以回多条消息。` },
        { t: `code`, lang: `text`, code: `service Feed {\n  rpc List (Query) returns (stream Item);\n}\n\nmessage Query { string user = 1; }\nmessage Item { string id = 1; string body = 2; }` },
        { t: `p`, text: `服务端实现里循环调用 Send。每次 Send 出错都要立刻返回，最常见的原因是客户端取消或断开。返回 nil 表示正常结束，客户端那边会读到 io.EOF。` },
        { t: `code`, lang: `go`, code: `func (s *feedServer) List(q *pb.Query, st pb.Feed_ListServer) error {\n\tfor i := 0; i < 3; i++ {\n\t\titem := &pb.Item{Id: fmt.Sprint(i), Body: q.User}\n\t\tif err := st.Send(item); err != nil {\n\t\t\treturn err\n\t\t}\n\t}\n\treturn nil\n}` },
        { t: `p`, text: `客户端侧是 for 循环 Recv，直到 io.EOF 才退出；每收到一条就处理一条，不要先全收进切片再统一处理，否则流式省下的内存又还回去了。预期客户端打印三条 Item，随后循环因 io.EOF 自然结束。真实项目还要在 ctx 上设截止时间。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一条连接，多条车道，各自流控</text><rect x="24" y="70" width="110" height="140" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="79" y="100" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">客户端</text><text x="79" y="126" font-size="14" text-anchor="middle" fill="#5c6a80">一个连接</text><text x="79" y="150" font-size="14" text-anchor="middle" fill="#5c6a80">多个 stream</text><rect x="506" y="70" width="110" height="140" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="561" y="100" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">服务端</text><text x="561" y="126" font-size="14" text-anchor="middle" fill="#5c6a80">按 stream</text><text x="561" y="150" font-size="14" text-anchor="middle" fill="#5c6a80">分发处理</text><rect x="160" y="78" width="320" height="124" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="100" font-size="14" text-anchor="middle" fill="#1a2233">HTTP/2 连接（多路复用）</text><rect x="175" y="108" width="290" height="24" rx="5" fill="#dce7f8" stroke="#2456b8"/><text x="320" y="125" font-size="14" text-anchor="middle" fill="#1a2233">stream 1：请求帧与响应帧</text><rect x="175" y="138" width="290" height="24" rx="5" fill="#dce7f8" stroke="#2456b8"/><text x="320" y="155" font-size="14" text-anchor="middle" fill="#1a2233">stream 2：另一条独立流</text><rect x="175" y="168" width="290" height="24" rx="5" fill="#f6e2cf" stroke="#8a4308"/><text x="320" y="185" font-size="14" text-anchor="middle" fill="#1a2233">每条流有自己的流控窗口</text><text x="320" y="234" font-size="14" text-anchor="middle" fill="#5c6a80">客户端 Recv 返回 io.EOF 表示正常发完，不是错误</text><text x="320" y="262" font-size="14" text-anchor="middle" fill="#8a4308">同一 stream 并发 Send 不安全：加锁串行，或另开一条流</text></svg>`, caption: `流是 HTTP/2 上的车道；结束靠 io.EOF，取消靠 ctx 传播。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把 io.EOF 当故障上报。客户端正常结束流时就是它，日志里会刷满假告警。`,
          `服务端 Send 报错后继续循环。客户端已经走了，后面每次都失败，白烧 CPU。`,
          `多个 goroutine 共用一条 stream 写。帧交错，接收端报协议错误，还很难复现。`,
          `流里不设截止时间。对端不发也不关，接收方永远阻塞，连接一直占着。`,
          `拿流式替代所有一元调用。小请求失去重试与负载均衡的简单性，复杂度白涨。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个服务端流：收到一个整数 n，依次推送 1 到 n 的平方，客户端边收边打印。`,
          `给上面的服务加取消：客户端收到第三条就取消，服务端要能在下一次 Send 时退出。`,
          `改成双向流做一个简易聊天，两个客户端各发一句，验证消息不会串到别的流。`,
          `用 grpcurl 或自带客户端列出服务，观察 stream 的元数据与状态码。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：流是 HTTP/2 车道上的一组帧；Send 要串行，Recv 读到 io.EOF 才算正常收尾，取消靠 ctx 一路传下去。` }
      ]
    }
  ]
};
