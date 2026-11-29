/* 喵站 · Go 精通 正文分部 p2：第 7–12 课
 *
 * 导出 window.MIAO_GOX_P2 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * Go 代码按 1.22 语法书写，未在本机运行，输出按语义描述。 */
window.MIAO_GOX_P2 = {
  chapters: [
    {
      id: `gox07`,
      title: `第 7 课 · 微服务：服务注册`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：说清服务实例怎样登记自己、调用方怎样找到它、失效的实例怎样被摘掉，并把健康检查的两种做法分开。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `服务注册解决一个朴素问题：实例的地址是变的，调用方不能把 IP 写死在配置里。实例启动后把自己的唯一 id、可达地址、元数据写进注册中心，并周期性续租；调用方从注册中心拉一份列表，或者订阅变更。注册中心因此成了「谁在线」的唯一事实来源。` },
        { t: `p`, text: `把它想成医院大厅的挂号屏。医生上班先签到，屏幕上就多一个诊室；医生每隔一会儿按一次确认键，名字继续亮着；哪天没按，屏幕过一会儿把他的名字撤掉。病人只看屏幕，不关心医生坐在哪栋楼。这里签到的地址必须是别的机器能连上的地址，写 127.0.0.1 等于告诉所有人「来我自己家找我」。` },
        { t: `p`, text: `健康检查有两种常见形态。一种是租约：实例每 10 秒续一次，30 秒没续就过期，实现简单，但实例进程卡死而没退出时，续租可能还在发。另一种是主动探活：注册中心或编排系统定期请求 /healthz，能区分 liveness（进程还活着）与 readiness（现在能不能接流量）。生产上两者常常叠着用，readiness 失败先摘流量，liveness 失败才重启。` },
        { t: `p`, text: `失效条目比想象中难缠。网络分区会让注册中心以为实例死了，其实它还活着；反过来实例已经死了，条目却因为 TTL 没到还挂在列表里。调用方要把「拿到地址」和「连得上」分开：失败能重试到另一个实例，列表有本地缓存与过期时间，注册中心整体不可用时还能顶一阵。下线要先摘流量、等在途请求结束，再注销，别一收到停止信号就退出。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `订单服务扩到五个副本，网关自动从注册中心拿到五个地址，不用改配置。`,
          `灰度发布时给新版本实例打标签，调用方按标签只把百分之一流量导过去。`,
          `机房整体断网，调用方靠本地缓存继续服务，恢复后自动刷新列表。`,
          `实例滚动重启，旧实例先注销再退出，调用方不会把请求打到已关的端口。`
        ]},
        { t: `h2`, text: `演示：一张带过期时间的注册表` },
        { t: `p`, text: `先看写入。每个实例用唯一 id 做键，值里存地址和最后一次见到的时间。NewRegistry 里要先 make 好 map，否则往 nil map 塞值会 panic。` },
        { t: `code`, lang: `go`, code: `type Registry struct {\n\tmu    sync.Mutex\n\titems map[string]entry\n}\ntype entry struct { addr string; seen time.Time }\nfunc (r *Registry) Register(id, addr string) {\n\tr.mu.Lock()\n\tdefer r.mu.Unlock()\n\tr.items[id] = entry{addr, time.Now()}\n}` },
        { t: `p`, text: `再看清理。Sweep 遍历全表，超过 TTL 的条目直接删掉，返回还活着的地址。真实注册中心用 etcd 的 lease 或 Consul 的 TTL 接口做同一件事，思路一样：不续租就消失。` },
        { t: `code`, lang: `go`, code: `func (r *Registry) Sweep(ttl time.Duration) []string {\n\tr.mu.Lock()\n\tdefer r.mu.Unlock()\n\tvar live []string\n\tfor id, e := range r.items {\n\t\tif time.Since(e.seen) < ttl { live = append(live, e.addr); continue }\n\t\tdelete(r.items, id)\n\t}\n\treturn live\n}` },
        { t: `p`, text: `预期行为：注册三个实例，其中两个按间隔续租、一个不续，Sweep 之后只返回两个地址。这里用一把大锁保护整张表，规模到十万级要改成分片。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">实例签到，调用方看屏，租约到期自动摘牌</text><rect x="26" y="64" width="150" height="44" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="101" y="92" font-size="14" text-anchor="middle" fill="#1a2233">订单服务 a</text><rect x="26" y="124" width="150" height="44" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="101" y="152" font-size="14" text-anchor="middle" fill="#1a2233">订单服务 b</text><rect x="26" y="184" width="150" height="44" rx="8" fill="#ffffff" stroke="#8a4308" stroke-width="2" stroke-dasharray="6 4"/><text x="101" y="212" font-size="14" text-anchor="middle" fill="#8a4308">订单服务 c（停租）</text><path d="M176 86H230M176 146H230M176 206H230" stroke="#2456b8" stroke-width="2.5"/><polygon points="234,86 224,80 224,92" fill="#2456b8"/><polygon points="234,146 224,140 224,152" fill="#2456b8"/><polygon points="234,206 224,200 224,212" fill="#8a4308"/><rect x="238" y="58" width="180" height="180" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="328" y="84" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">注册中心</text><text x="328" y="116" font-size="14" text-anchor="middle" fill="#5c6a80">a → 10.0.1.7</text><text x="328" y="146" font-size="14" text-anchor="middle" fill="#5c6a80">b → 10.0.1.8</text><text x="328" y="176" font-size="14" text-anchor="middle" fill="#8a4308">c 已过期删除</text><text x="328" y="212" font-size="14" text-anchor="middle" fill="#1a2233">键 = 实例 id + TTL</text><path d="M418 146H470" stroke="#2456b8" stroke-width="3"/><polygon points="474,146 464,140 464,152" fill="#2456b8"/><rect x="478" y="106" width="134" height="80" rx="10" fill="#2456b8"/><text x="545" y="134" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">调用方</text><text x="545" y="158" font-size="14" text-anchor="middle" fill="#dce7f8">拉列表 / watch</text><text x="320" y="268" font-size="14" text-anchor="middle" fill="#5c6a80">注册地址必须是别人连得上的地址；下线先摘流量再注销</text></svg>`, caption: `注册是写入加续租，发现是读列表；TTL 负责让死实例自己消失。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `注册 127.0.0.1 或容器内的临时地址。别的实例拿到后连自己，报 connection refused。`,
          `实例 id 用主机名加随机数，重启就变一条新记录，旧记录靠 TTL 慢慢烂在表里。`,
          `只做 liveness 不做 readiness，实例还没加载完配置就被导流量。`,
          `拿到地址就直接用，不缓存也不重试。注册中心抖一下，整条调用链全红。`,
          `停止时先关监听再注销，注销请求自己都发不出去，只能等 TTL 过期。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给演示的注册表加一个续租方法，写一个实例每 200 毫秒续一次，跑 2 秒观察条目是否过期。`,
          `把 Sweep 改成返回「被摘掉的 id」，写一条日志说明它最后一次续租是什么时候。`,
          `给调用方加本地缓存与过期时间，模拟注册中心不可用 30 秒，验证仍能选到实例。`,
          `设计一个优雅下线流程，用状态图说明摘流量、等在途请求、注销三步的先后。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：注册中心记的是「谁在线」，靠续租和摘牌维持真相；调用方要缓存、要重试，别把一次查询当成永久事实。` }
      ]
    },
    {
      id: `gox08`,
      title: `第 8 课 · 可观测性：指标`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清日志、指标、链路各回答什么问题，会用计数器与直方图描述服务状态，并避开标签基数这个陷阱。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `可观测性不是「多打日志」，而是三样东西各司其职。指标是聚合后的数字，回答「多少、多快、是否越线」，成本最低，适合画趋势与报警；日志是离散事件，回答「那一刻具体发生了什么」，信息最全但最贵；链路是一次请求的因果树，回答「慢在哪一段、错在哪个调用」。三者用同一个 trace_id 串起来，才是一套。` },
        { t: `p`, text: `指标有几种基本类型。计数器只增不减，适合请求数、错误数；仪表可以上下浮动，适合队列长度、连接数；直方图把观测值落进预设的桶里，能算分位数。看延迟千万别只看平均值：一百个请求里九个 10 毫秒、一个 10 秒，平均才一百多毫秒，可用户感受到的是那一个十秒。P99 才是你要盯的数。` },
        { t: `p`, text: `标签决定指标好不好用，也决定它会不会把监控系统打爆。每个不同的标签组合都是一条独立时间序列。把 user_id、订单号、原始 URL 放进标签，基数会随用户量线性涨，最后内存和写入全崩。标签只放低基数的维度：接口名、状态码、机房、版本。高基数的信息留给日志和链路。` },
        { t: `p`, text: `告警要基于症状，不基于原因。用户感知的是错误率上升、P99 变长、饱和度逼近上限，这些该报；「某个中间件连接数偏高」是排查线索，不该半夜打电话。每条告警配一份处置手册：先看哪个面板、再查哪条日志、什么条件下可以回滚。没有手册的告警，第二次出现时还是从零开始查。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `给每个 HTTP 接口记请求数与耗时直方图，一眼看出哪个接口在拖后腿。`,
          `按状态码拆分错误率，区分「客户端传错」与「服务端真的坏了」。`,
          `把 trace_id 写进每条日志，排查时从一条错误日志直接跳到整条调用链。`,
          `用饱和度指标提前扩容：连接池使用率到八成，比用户报错早十分钟。`
        ]},
        { t: `h2`, text: `演示：中间件里记两个数` },
        { t: `p`, text: `下面用原子计数器记总请求数与慢请求数。原子操作比互斥锁轻，适合这种只增不减的累加；真实项目会把它注册成 Prometheus 的 Counter，这里保留最小结构。` },
        { t: `code`, lang: `go`, code: `var total, slow atomic.Int64\n\nfunc timed(next http.Handler) http.Handler {\n\treturn http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n\t\tstart := time.Now()\n\t\tnext.ServeHTTP(w, r)\n\t\ttotal.Add(1)\n\t\tif time.Since(start) > 200*time.Millisecond {\n\t\t\tslow.Add(1)\n\t\t}\n\t})\n}` },
        { t: `p`, text: `结构化日志则负责留下可检索的细节。slog 的键值对会被编码成 JSON，采集端能直接按字段过滤；把 trace_id 放进去，日志与链路就能对上号。` },
        { t: `code`, lang: `go`, code: `func logReq(r *http.Request, status int) {\n\tid := r.Header.Get("X-Trace-Id")\n\tif id == "" { id = "missing" }\n\tslog.Info("request",\n\t\t"trace_id", id,\n\t\t"path", r.URL.Path,\n\t\t"status", status,\n\t)\n}` },
        { t: `p`, text: `预期输出是一行 JSON，里面有 trace_id、path、status 三个字段。慢请求占比就是 slow 除以 total，这个比值配一个阈值就能报警；但别把它做成标签，否则每次请求都新增一条时间序列。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 290"><rect x="16" y="16" width="608" height="258" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">同一次请求，三种视角，各答一个问题</text><rect x="26" y="96" width="120" height="72" rx="10" fill="#2456b8"/><text x="86" y="126" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">一次请求</text><text x="86" y="150" font-size="14" text-anchor="middle" fill="#dce7f8">带 trace_id</text><path d="M146 132L232 65M146 132H232M146 132L232 193" stroke="#2456b8" stroke-width="2.5" fill="none"/><polygon points="236,64 225,62 228,73" fill="#2456b8"/><polygon points="236,132 226,126 226,138" fill="#2456b8"/><polygon points="236,194 228,183 225,194" fill="#2456b8"/><rect x="240" y="40" width="230" height="50" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="355" y="62" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">指标 Metrics</text><text x="355" y="82" font-size="14" text-anchor="middle" fill="#5c6a80">多少、多快、P99</text><rect x="240" y="104" width="230" height="50" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="355" y="126" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">日志 Logs</text><text x="355" y="146" font-size="14" text-anchor="middle" fill="#5c6a80">当时具体发生了什么</text><rect x="240" y="168" width="230" height="50" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="355" y="190" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">链路 Trace</text><text x="355" y="210" font-size="14" text-anchor="middle" fill="#5c6a80">这一次走了哪条路</text><rect x="240" y="236" width="370" height="30" rx="8" fill="#8a4308"/><text x="425" y="257" font-size="14" text-anchor="middle" fill="#ffffff">告警只看症状：错误率、P99、饱和度</text></svg>`, caption: `指标看趋势，日志看细节，链看因果；三者靠同一个 trace_id 串起来。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把 user_id、订单号塞进标签。时间序列数量爆炸，监控写入先挂，业务跟着失明。`,
          `延迟只看平均值。长尾被平均掉，用户已经在投诉，面板上仍然一片绿。`,
          `日志打成大段拼接字符串。采集端没法按字段查，出问题只能 grep。`,
          `告警按原因配置。CPU 高但服务正常也半夜叫人，几次之后没人再看告警。`,
          `采样率设成百分之百。流量一大，链路系统先被自己压垮；错误与慢请求要强制采样。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给一个 HTTP 服务加中间件，输出请求总数、错误数、慢请求数三个计数器。`,
          `用固定桶统计耗时，写一个函数从桶计数里估算 P95，并说明桶边界怎么选。`,
          `把日志改成结构化输出，要求每条都带 trace_id、路径、状态码、耗时。`,
          `列一份你的服务最该有的五个指标，逐个说明它属于哪种类型、标签放什么。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：指标回答多少与多快，日志回答发生了什么，链路回答慢在哪；标签只放低基数，告警只报症状。` }
      ]
    },
    {
      id: `gox09`,
      title: `第 9 课 · 测试：竞态检测`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：会用 go test 写表驱动测试，用 -race 抓并发冲突，并清楚竞态检测器能证明什么、不能证明什么。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `go test 跑的是同包下的 _test.go 文件，函数名以 Test 开头，参数是 *testing.T。表驱动把输入与期望放进切片循环跑，失败时 t.Errorf 指出哪一行。子测试 t.Run 让每条用例有独立名字，可以只挑一条。` },
        { t: `p`, text: `竞态检测器记录内存访问与同步事件，检查两次访问之间有没有 happens-before 关系；没有就打印 WARNING: DATA RACE。它只报执行到的冲突，没跑到的分支里的竞态看不见。` },
        { t: `p`, text: `代价也要知道：开了 -race，程序通常慢五到十倍，内存涨几倍。CI 里单独开一个任务跑它，日常单测不必常开。并发测试别用 sleep 等结果，用 WaitGroup 或明确的完成信号。测试自己也要避免共享状态，t.Parallel 的用例之间不能改同一个全局变量。` },
        { t: `p`, text: `最容易出的竞态是共享计数器与并发写 map。map 的并发写会直接触发 fatal error: concurrent map writes，连 recover 都接不住；计数器则表现为结果偶尔少几个。修法只有三种：加锁、atomic、把状态收进一个 goroutine 用 channel 串行访问。选哪种看争用强度。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `给一个并发缓存写测试，-race 跑十次都不报，才敢合并。`,
          `用 benchmark 对比加锁与 atomic 两种计数器，按纳秒和分配次数选实现。`,
          `把线上偶发少数的 bug 写成并发测试，复现后再修。`,
          `给解析函数写二十条表驱动用例，覆盖空串、超长、非法字符。`
        ]},
        { t: `h2`, text: `演示：一个必然被 race 抓到的测试` },
        { t: `p`, text: `这段起一百个 G 同时对 n 做自增，没有锁也没有 atomic。go test -race 会报 DATA RACE，并指出 n++ 那一行在两处栈里；不加 -race 时它可能碰巧通过，也可能得到小于 100 的结果。` },
        { t: `code`, lang: `go`, code: `func TestCounter(t *testing.T) {\n\tvar n int\n\tvar wg sync.WaitGroup\n\tfor i := 0; i < 100; i++ {\n\t\twg.Add(1)\n\t\tgo func() { defer wg.Done(); n++ }()\n\t}\n\twg.Wait()\n\tif n != 100 {\n\t\tt.Fatalf("n = %d", n)\n\t}\n}` },
        { t: `p`, text: `修法是把 n 换成 atomic.Int64，自增用 n.Add(1)，读取用 n.Load()。表驱动则把用例写成切片，循环里用 t.Run 起子测试，失败信息带上输入。` },
        { t: `code`, lang: `go`, code: `func TestParse(t *testing.T) {\n\tcases := []struct{ in string; want int }{\n\t\t{"1", 1}, {"", 0}, {"x", 0},\n\t}\n\tfor _, c := range cases {\n\t\tif got := parse(c.in); got != c.want {\n\t\t\tt.Errorf("parse(%q) = %d, want %d", c.in, got, c.want)\n\t\t}\n\t}\n}` },
        { t: `p`, text: `预期：修好之后的计数器测试稳定通过，-race 不再输出警告；表驱动测试一次跑三条，失败时只报具体那条。覆盖率用 go test -cover 看，统计行是否执行，不代表分支与边界都测到。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">两个写者没有先后约定，检测器就报冲突</text><rect x="34" y="62" width="170" height="60" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="119" y="88" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">goroutine 1</text><text x="119" y="110" font-size="14" text-anchor="middle" fill="#5c6a80">n++ 读、改、写</text><rect x="34" y="162" width="170" height="60" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="119" y="188" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">goroutine 2</text><text x="119" y="210" font-size="14" text-anchor="middle" fill="#5c6a80">n++ 读、改、写</text><path d="M204 100L300 126M204 192L300 154" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="7 5"/><polygon points="304,128 293,127 296,138" fill="#8a4308"/><polygon points="304,152 296,140 293,151" fill="#8a4308"/><rect x="308" y="100" width="140" height="80" rx="10" fill="#8a4308"/><text x="378" y="130" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">共享变量 n</text><text x="378" y="154" font-size="14" text-anchor="middle" fill="#f6e2cf">没有锁保护</text><text x="378" y="174" font-size="14" text-anchor="middle" fill="#f6e2cf">DATA RACE</text><path d="M448 140H486" stroke="#2456b8" stroke-width="2.5"/><polygon points="490,140 480,134 480,146" fill="#2456b8"/><rect x="494" y="104" width="118" height="72" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="553" y="130" font-size="14" text-anchor="middle" fill="#1a2233">race 检测器</text><text x="553" y="152" font-size="14" text-anchor="middle" fill="#5c6a80">打印两处栈</text><text x="320" y="252" font-size="14" text-anchor="middle" fill="#5c6a80">-race 只报真正执行到的冲突，不能证明没有竞态</text></svg>`, caption: `竞态是「没有先后约定就并发访问」；检测器靠运行时记录找出它。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `认为单测全绿就没有竞态。没开 -race，冲突可能只是这次没撞上。`,
          `测试里 sleep 等 G 结束，机器一慢就偶发失败。`,
          `只看覆盖率数字。行覆盖到了，分支和并发路径可能一次都没走。`,
          `多个子测试共享一个全局变量还开 t.Parallel，测试之间互相污染。`,
          `用 recover 兜并发写 map。那是 fatal error，recover 接不住，进程直接退出。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把演示里的计数器改成 atomic 实现，让 -race 与结果都稳定通过。`,
          `写一个并发写 map 的测试，观察 fatal error 的原文，再改成加锁版本。`,
          `给一个字符串解析函数写表驱动测试，至少覆盖空串、超长、非法字符三类输入。`,
          `写两个 benchmark：一个加锁计数、一个 atomic 计数，用 -benchmem 比较并说明选型。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：-race 抓的是执行到的冲突，不是全部；并发测试用信号等待，别用 sleep 赌时间。` }
      ]
    },
    {
      id: `gox10`,
      title: `第 10 课 · 容器部署`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用多阶段构建把 Go 服务压成一个小镜像，再把它放进 Kubernetes，配上探针、资源上限与优雅停机。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `Go 编译出静态二进制，运行时不需要解释器，这给容器很大便利：构建阶段用带编译器的镜像，运行阶段只拷一个二进制。前者可能八百兆，后者十几兆。镜像小不只省磁盘，拉取更快、攻击面更小、冷启动更短。` },
        { t: `p`, text: `把镜像想成分层行李箱：每条 Dockerfile 指令是一层，层可复用。COPY go.mod 与 go.sum 单独一层，再跑依赖下载，最后才 COPY 源码——只要依赖没变，改业务代码时前面几层全部命中缓存，构建从几分钟降到几秒。顺序写反，每次改一行代码都要重下一遍依赖。` },
        { t: `p`, text: `容器不是小虚拟机，它只是一个被限制了视野的进程。所以配置从环境变量进，日志写标准输出，别往容器里写文件；镜像里不放密钥。标签用版本号或提交号，不要 latest：同一标签可能指向不同内容，回滚时说不清滚到哪。` },
        { t: `p`, text: `到 Kubernetes，两个探针要分清。readiness 失败只是把 Pod 从 Service 的端点里摘掉，不再接新流量；liveness 失败会重启容器。启动慢的服务应该配 startupProbe，否则还没加载完就被 liveness 判死。资源要写 requests 与 limits，前者决定调度，后者决定上限；不写 requests，节点会被超卖到 OOM。收到 SIGTERM 后先停止接收新请求，再用 Shutdown 等在途请求结束，最后才退出。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `一个 API 服务构建出十五兆的镜像，推拉都在几秒内完成。`,
          `滚动发布时 readiness 没过的 Pod 不接流量，用户无感。`,
          `给容器设内存上限，泄漏时只重启这一个 Pod，不拖垮整台机器。`,
          `把配置与密钥放进环境变量，同一镜像在测试与生产通用。`
        ]},
        { t: `h2`, text: `演示：两阶段构建` },
        { t: `p`, text: `第一段编译，第二段只留二进制。CGO_ENABLED=0 保证静态链接，distroless 里没有 shell，少一大片可被利用的工具。非 root 用户是底线。` },
        { t: `code`, lang: `text`, code: `FROM golang:1.22 AS build\nWORKDIR /src\nCOPY go.mod go.sum ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -trimpath -o /app ./cmd/server\n\nFROM gcr.io/distroless/static-debian12\nCOPY --from=build /app /app\nUSER nonroot:nonroot\nENTRYPOINT ["/app"]` },
        { t: `p`, text: `部署清单至少要副本数、镜像版本与资源；下面是骨架，真实项目还要加命名空间与滚动策略。` },
        { t: `code`, lang: `yaml`, code: `apiVersion: apps/v1\nkind: Deployment\nmetadata: { name: api }\nspec:\n  replicas: 3\n  selector: { matchLabels: { app: api } }\n  template:\n    metadata: { labels: { app: api } }\n    spec:\n      containers:\n      - name: api\n        image: registry.example.com/api:1.4.0` },
        { t: `p`, text: `就绪探针单独加在容器定义里，失败只摘流量、不重启：` },
        { t: `code`, lang: `yaml`, code: `        readinessProbe:\n          httpGet: { path: /ready, port: 8080 }\n          periodSeconds: 5` },
        { t: `p`, text: `预期：kubectl get pods 显示三个 Running 且 Ready 为 1/1；把 readiness 改成错误路径，Pod 仍 Running 但 Ready 变 0/1，Service 不再送流量。这就是「进程活着」与「能接流量」的差别。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">构建阶段很大，运行镜像只留一个二进制</text><rect x="26" y="66" width="110" height="76" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="81" y="94" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">源码</text><text x="81" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">go.mod</text><path d="M136 104H166" stroke="#2456b8" stroke-width="3"/><polygon points="170,104 160,98 160,110" fill="#2456b8"/><rect x="170" y="66" width="170" height="76" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="255" y="94" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">构建阶段</text><text x="255" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">编译器与依赖</text><text x="255" y="138" font-size="14" text-anchor="middle" fill="#8a4308">约 800MB</text><path d="M340 104H376" stroke="#2456b8" stroke-width="3"/><polygon points="380,104 370,98 370,110" fill="#2456b8"/><rect x="380" y="66" width="170" height="76" rx="10" fill="#2456b8"/><text x="465" y="94" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">运行镜像</text><text x="465" y="118" font-size="14" text-anchor="middle" fill="#dce7f8">只拷静态二进制</text><text x="465" y="138" font-size="14" text-anchor="middle" fill="#dce7f8">约 15MB</text><path d="M465 142V186" stroke="#2456b8" stroke-width="3"/><polygon points="465,190 459,180 471,180" fill="#2456b8"/><rect x="160" y="190" width="360" height="56" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="340" y="214" font-size="14" text-anchor="middle" fill="#1a2233">Deployment 3 副本</text><text x="340" y="236" font-size="14" text-anchor="middle" fill="#5c6a80">readiness 通过才接流量</text><text x="320" y="264" font-size="14" text-anchor="middle" fill="#8a4308">先拷 go.mod 再拷源码，依赖层才能命中缓存</text></svg>`, caption: `构建与运行分开，镜像只留下跑起来必需的东西。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `用 latest 标签。回滚时拉到最新而不是上一版，现场失控。`,
          `构建与运行混在一个 Dockerfile 里不清理，镜像接近一吉，拉取先超时。`,
          `把 readiness 写成 liveness。实例还没加载完就被重启，循环十次也起不来。`,
          `不写 resources.requests。调度器以为不占资源，节点超卖到 OOM。`,
          `收到 SIGTERM 立刻退出。流量还没摘完，用户看到一批 502。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给一个最小 HTTP 服务写两阶段 Dockerfile，记录构建前后的镜像大小。`,
          `故意只改一行业务代码，连续构建两次，说明第二次为什么快。`,
          `写一份 Deployment，含 readiness、liveness、资源上限与优雅停机参数。`,
          `用 kubectl 把 readiness 探针改成错误路径，观察 Ready 状态与 Service 端点的变化。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：构建阶段负责产出二进制，运行镜像只负责跑；探针分开、资源写清、停机要给在途请求留时间。` }
      ]
    },
    {
      id: `gox11`,
      title: `第 11 课 · 项目：高并发网关`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把一个反向代理做成能扛压测的网关——限流、超时预算、连接复用各就各位，验收看数字而不是看代码。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `网关是所有流量的唯一入口，职责可以列得很长，但最小可用版本只有四件：转发、限流、超时、可观测。标准库的 httputil.ReverseProxy 已经把请求头改写、跳数头处理、响应流式回传做好了，你要补的是策略。它默认不处理限流，也不会替你把连接池调大，更不会自动设置超时。` },
        { t: `p`, text: `限流像高速收费站的抬杆：杆子按固定频率抬起，车再多也只能一辆辆过。令牌桶是常见实现，桶里按速率补充令牌，来一个请求取一枚，取不到就返回 429 并带上 Retry-After。按 IP 限流挡的是单点刷接口，全局限流保的是后端不被打穿；分布式部署时桶要放进 Redis，否则每个副本各算各的，总量是副本数的倍数。` },
        { t: `p`, text: `超时要排预算，不是随手写三个数。客户端的截止时间必须大于网关的，网关的必须大于上游的：客户端等 2 秒，网关就该在 1.5 秒放弃并返回 504，上游在 1 秒内必须给出结果。反过来的话，客户端已经走了，网关还在等，上游还在算，三段全浪费。ctx 要一路传下去，上游收到取消就停手。` },
        { t: `p`, text: `连接复用是压测里最容易被忽略的一环。http.Transport 的 MaxIdleConnsPerHost 默认只有 2，高并发时请求排队等空闲连接，然后不停新建，端口与握手成本一起涨。把响应体读完并关闭，连接才回池；只看状态码不读 body，连接会被丢掉。验收用压测说话：固定并发下看 QPS、P99、错误率与内存，任何一项随时间持续上涨就是泄漏。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把十个内部服务收在一个域名后面，按路径前缀转发，前端只记一个地址。`,
          `给开放接口按 key 限流，超额返回 429，后端数据库不再被突发流量打穿。`,
          `统一注入 trace_id 与访问日志，所有下游共用一条链路。`,
          `压测时用网关做入口，观察扩容前后 P99 的变化，决定副本数。`
        ]},
        { t: `h2`, text: `演示：限流加反向代理` },
        { t: `p`, text: `先看代理骨架。Transport 的连接池参数被显式调大，限流放在最前面，拒绝的请求根本不进代理。真实代码还要加鉴权、路由匹配与请求 id 注入。` },
        { t: `code`, lang: `go`, code: `func newProxy(target *url.URL, lim *Limiter) http.Handler {\n\tp := httputil.NewSingleHostReverseProxy(target)\n\tp.Transport = &http.Transport{\n\t\tMaxIdleConns:        200,\n\t\tMaxIdleConnsPerHost: 100,\n\t\tIdleConnTimeout:     60 * time.Second,\n\t}\n\treturn http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n\t\tif !lim.Allow() { http.Error(w, "too many", 429); return }\n\t\tp.ServeHTTP(w, r)\n\t})\n}` },
        { t: `p`, text: `令牌桶本身只有十几行。按经过的时间补令牌，上限封顶，取不到就拒绝。这里把速率写死成每秒 20 枚，容量 10 枚，构造时要把 last 设成当前时间，否则第一次会按「从公元零年补到现在」算出一大堆令牌。` },
        { t: `code`, lang: `go`, code: `type Limiter struct { mu sync.Mutex; tokens float64; last time.Time }\nfunc NewLimiter() *Limiter { return &Limiter{tokens: 10, last: time.Now()} }\nfunc (l *Limiter) Allow() bool {\n\tl.mu.Lock()\n\tdefer l.mu.Unlock()\n\tl.tokens += time.Since(l.last).Seconds() * 20\n\tl.last = time.Now()\n\tif l.tokens < 1 { return false }\n\tl.tokens--\n\treturn true\n}` },
        { t: `p`, text: `预期：以每秒 100 次请求打进来，大约八成拿到 429，两成通过；把速率调到 200，通过率明显上升。压测时同时看上游连接数，它应该稳定在池子大小附近，而不是随 QPS 一直涨。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">入口只有一道：先限流，再代理，最后复用连接</text><rect x="24" y="112" width="110" height="70" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="79" y="142" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">客户端</text><text x="79" y="164" font-size="14" text-anchor="middle" fill="#5c6a80">高并发</text><path d="M134 147H162" stroke="#2456b8" stroke-width="3"/><polygon points="166,147 156,141 156,153" fill="#2456b8"/><rect x="170" y="56" width="250" height="190" rx="12" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="295" y="82" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">网关</text><rect x="188" y="94" width="214" height="30" rx="6" fill="#2456b8"/><text x="295" y="114" font-size="14" text-anchor="middle" fill="#ffffff">① 限流：令牌桶，超额 429</text><rect x="188" y="132" width="214" height="30" rx="6" fill="#dce7f8" stroke="#2456b8"/><text x="295" y="152" font-size="14" text-anchor="middle" fill="#1a2233">② 鉴权与路由</text><rect x="188" y="170" width="214" height="30" rx="6" fill="#dce7f8" stroke="#2456b8"/><text x="295" y="190" font-size="14" text-anchor="middle" fill="#1a2233">③ 反向代理与连接池</text><text x="295" y="226" font-size="14" text-anchor="middle" fill="#5c6a80">超时预算：客户端大于网关大于上游</text><path d="M420 116L462 106" stroke="#2456b8" stroke-width="2.5"/><polygon points="466,105 455,101 457,112" fill="#2456b8"/><path d="M420 186L462 196" stroke="#2456b8" stroke-width="2.5"/><polygon points="466,197 457,190 455,201" fill="#2456b8"/><rect x="470" y="78" width="146" height="58" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="543" y="104" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">上游 A</text><text x="543" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">限时 1 秒</text><rect x="470" y="168" width="146" height="58" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="543" y="194" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">上游 B</text><text x="543" y="214" font-size="14" text-anchor="middle" fill="#5c6a80">连接复用</text><text x="320" y="272" font-size="14" text-anchor="middle" fill="#8a4308">验收看压测：QPS、P99、错误率、goroutine 数、内存</text></svg>`, caption: `限流决定谁能进，代理决定往哪送，连接池决定送得多快。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `只按 IP 限流，同一 NAT 后面的正常用户被一起限死；要按 key 或租户做维度。`,
          `令牌桶没有上限，长时间空闲后一次放出巨量请求，等于没限。`,
          `超时写成客户端小于网关。客户端走了网关还在等，上游白算，goroutine 越积越多。`,
          `不读响应体就关闭。连接回不了池，压测时端口耗尽比 QPS 先到顶。`,
          `只看平均延迟不看 P99。压测报告一片漂亮，线上长尾已经把用户拖走。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `实现带路径前缀的转发，至少接两个上游，并给每个上游单独设超时。`,
          `把令牌桶改成可配置速率与容量，写单测验证空闲补充与上限封顶。`,
          `给网关加 trace_id 注入与访问日志，压测后用日志统计各状态码占比。`,
          `用压测工具跑固定并发，记录 QPS、P99、goroutine 数与内存，连续跑十分钟看是否泄漏。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：网关的价值在数字里——限流挡住超额，超时排好预算，连接池稳住上游，压测报告证明它真的扛得住。` }
      ]
    },
    {
      id: `gox12`,
      title: `第 12 课 · 就业方向与后续发展`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把前十一课的并发、网络、部署能力收成五条就业路线，每条给出一个能独立交付的项目、验收标准与作品集落点。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `Go 岗位看的不是「会不会语法」，而是你能独立撑住哪一段系统。招聘方通常从三个信号判断：你写过的并发代码有没有出过事、你部署的服务有没有数字、你排查问题时能不能从指标走到代码。前十一课分别练了这三样，现在要把它们合成一个能被别人复跑的项目。` },
        { t: `p`, text: `路线之间不是难度高低，而是交付物不同。后端交付的是接口与数据，DevOps 交付的是自动化与稳定性，网关交付的是吞吐与延迟，区块链交付的是同步与查询，CLI 交付的是安装与升级。选一条，按它的验收标准做深，比五条都碰一遍更有用。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `拿一个仓库说明你的服务在多少并发下 P99 是多少，瓶颈在哪一层。`,
          `把一次故障从告警、指标、日志到修复完整讲成一条时间线。`,
          `独立完成从代码、镜像、部署到压测的全过程，不依赖别人补最后一段。`,
          `读懂一个开源项目的控制器或代理实现。`
        ]},
        { t: `h2`, text: `五条路线，每条都要有验收` },
        { t: `p`, text: `一、云原生与后端工程师。项目：一个订单微服务加一个网关。栈是 Go、gRPC、Postgres、Redis、Docker 与 K8s。验收：网关限流生效、trace_id 贯穿两端、滚动发布不掉请求、压测报告里有 QPS 与 P99。要补：事务与索引、消息队列、K8s 排障。落点：仓库首页放架构图与压测表。` },
        { t: `p`, text: `二、DevOps 与 K8s 工程师。项目：一个 Operator 或集群 CLI。验收：资源能创建、调和幂等、异常会重新入队、单测覆盖分支、CR 到资源就绪。要补：K8s API 与 controller-runtime、Helm、CI 流水线。落点：一段三分钟的创建到就绪录屏，加测试报告。` },
        { t: `p`, text: `三、网关与代理工程师。项目：一个反向代理或短链服务。验收：固定并发下 QPS 与 P99 有数、超时预算正确、连接池不泄漏、限流可按 key 配置。要补：HTTP/2、负载均衡算法、分布式限流。落点：压测脚本、火焰图与一份瓶颈分析。` },
        { t: `p`, text: `四、区块链工程师。项目：一个轻量节点或链上索引器。验收：能从零同步到最新高度、断点续传、数据可查、重组能回滚。要补：共识与密码学基础、RPC 协议、时序数据库。落点：同步日志、查询接口示例与一张数据模型图。` },
        { t: `p`, text: `五、CLI 与工具工程师。项目：一个跨平台命令行工具。验收：三平台构建、配置优先级清楚、命令有补全、发布自动、升级可回退。要补：cobra 与 viper、交叉编译、签名与发布。落点：release 页面、安装文档与真实使用记录。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">五条路线，收到同一个验收动作上</text><rect x="200" y="62" width="240" height="52" rx="10" fill="#2456b8"/><text x="320" y="84" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">Go 精通：并发、网络、部署</text><text x="320" y="104" font-size="14" text-anchor="middle" fill="#dce7f8">选一条做深</text><path d="M320 114L75 162M320 114L187 162M320 114V162M320 114L453 162M320 114L573 162" stroke="#2456b8" stroke-width="2" fill="none"/><rect x="20" y="166" width="110" height="44" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="75" y="193" font-size="14" text-anchor="middle" fill="#1a2233">云原生后端</text><rect x="142" y="166" width="110" height="44" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="197" y="193" font-size="14" text-anchor="middle" fill="#1a2233">DevOps</text><rect x="264" y="166" width="110" height="44" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="319" y="193" font-size="14" text-anchor="middle" fill="#1a2233">网关代理</text><rect x="386" y="166" width="110" height="44" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="441" y="193" font-size="14" text-anchor="middle" fill="#1a2233">区块链</text><rect x="508" y="166" width="110" height="44" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="563" y="193" font-size="14" text-anchor="middle" fill="#1a2233">CLI 工具</text><text x="320" y="242" font-size="14" text-anchor="middle" fill="#8a4308">每条路线都要落到一个能独立交付、能被验收的项目</text><text x="320" y="270" font-size="14" text-anchor="middle" fill="#5c6a80">验收三件套：跑得起来、有数字、别人能复跑</text></svg>`, caption: `方向按交付物分；共同点是都要有一个能验收的项目。` },
        { t: `h2`, text: `后续发展` },
        { t: `ul`, items: [
          `往运行时与性能：读调度器与 GC 源码，用 pprof 与 trace 定位真实瓶颈。`,
          `往开源：给 K8s、etcd 或你常用的库提交小修复，从 issue 复现开始。`,
          `往证书：CKA 与 CKAD 能补齐集群操作的系统性，但要用项目证明会用。`,
          `往跨领域：金融、物联网、音视频任选一个，把行业约束吃透，技术才成门槛。`
        ]},
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `简历列十个框架，没有一个仓库能从克隆跑到部署。`,
          `项目只有增删改查，没有并发、超时、故障处理的痕迹。`,
          `演示靠截图，没有压测脚本与可复跑的数据。`,
          `把教程跟练当作品，README 里说不清自己改了什么。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `选一条路线，写下两周内交付的项目：功能边界、技术栈、三条可量化验收标准。`,
          `README 第一段写问题与数字，找人从零跑一遍并修掉卡点。`,
          `列出这条路线还要补的两项能力，各配一个能证明补过的动作与截止日期。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：路线只是入口，作品才是证据；一个能跑、有数字、别人能复跑的项目，胜过五份方向清单。` }
      ]
    }
  ]
};
