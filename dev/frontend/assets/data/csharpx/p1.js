/* 喵站 · C# 精通 正文分部 p1：第 1–6 课
 *
 * 导出 window.MIAO_CSHARPX_P1 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 本机没有 .NET 运行时，代码只做语法与逻辑自查，未声称执行过。 */
window.MIAO_CSHARPX_P1 = {
  chapters: [
    {
      id: `csx01`,
      title: `第 1 课 · .NET 运行时：程序集怎么加载`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看清一个 .NET 程序从双击到方法第一次执行之间发生了什么——程序集怎么被找到、IL 怎么变成机器码、依赖解析失败时错误长什么样。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `你编译出的 dll 不是机器码，是一包叫 IL 的中间指令，外加一张清单，写着这个程序集叫什么、引用了谁、版本号多少。运行时里干这活的是 CLR：它先读清单，再去约定位置把依赖找齐，找齐了才让程序跑起来。类比：程序集是一个贴着快递单的箱子，清单就是箱单，CLR 是前台，按箱单上的地址一件件签收。` },
        { t: `p`, text: `方法不是一加载就编译。第一次调用某个方法时，JIT 才把这段 IL 翻译成当前 CPU 能执行的机器码，编译结果留在内存里，第二次调用直接用。这像餐厅现炒：菜谱印在纸上，客人点了才下锅，炒好的菜放到出餐口，下一桌点同样的菜直接端走。所以冷启动那一下会慢，热起来之后就快了。` },
        { t: `p`, text: `依赖解析按顺序找：先看应用目录，再看运行时自带的框架目录，最后看额外的探测路径。找不到会抛两种异常：FileNotFoundException 是根本没这个文件，FileLoadException 是文件在、但版本或架构对不上。看异常名就能分清是漏拷还是版本冲突。` },
        { t: `p`, text: `程序集还带版本号。A 依赖 1.0、B 依赖 2.0 时会做绑定重定向；.NET Core 之后改由 deps.json 和运行时配置决定，规则简单了，但版本冲突仍是部署阶段最常见的坑。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `用 dotnet publish 产出一个自包含目录，客户机上不装运行时也能双击运行。`,
          `把公共代码拆成独立程序集，多个项目引用同一份，改一处全部生效。`,
          `用 AssemblyLoadContext 给插件做隔离，两个插件带不同版本的同一个库互不干扰。`,
          `读 deps.json 排查「本机好好的、服务器上找不到某个 dll」这类事故。`
        ]},
        { t: `h2`, text: `演示：打印当前程序集的名字与版本` },
        { t: `p`, text: `下面这段只用基础库，展示清单里的名字与版本怎么在运行时读出来。` },
        { t: `code`, lang: `csharp`, code: `using System;\nusing System.Reflection;\n\nclass Program\n{\n    static void Main()\n    {\n        var asm = Assembly.GetExecutingAssembly();\n        Console.WriteLine(asm.GetName().Name);\n        Console.WriteLine(asm.GetName().Version);\n    }\n}` },
        { t: `p`, text: `预期输出是程序集名和 1.0.0.0 这样的四段版本号。GetExecutingAssembly 拿到的就是当前跑起来的这个程序集，清单里的名字与版本原样读出来——CLR 加载时看到的就是这份箱单。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">从源码到机器码：折线走完四关</text><rect x="34" y="70" width="150" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="109" y="96" font-size="15" text-anchor="middle" fill="#1a2233">源码 .cs</text><text x="109" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">编译器读入</text><rect x="244" y="70" width="150" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="319" y="96" font-size="15" text-anchor="middle" fill="#1a2233">程序集</text><text x="319" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">IL 加清单</text><rect x="454" y="70" width="150" height="64" rx="11" fill="#2456b8"/><text x="529" y="96" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">CLR</text><text x="529" y="118" font-size="14" text-anchor="middle" fill="#dce7f8">按清单找依赖</text><path d="M184 102H240M394 102H450" stroke="#2456b8" stroke-width="3"/><polygon points="242,102 232,96 232,108" fill="#2456b8"/><polygon points="452,102 442,96 442,108" fill="#2456b8"/><rect x="454" y="172" width="150" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="529" y="198" font-size="15" text-anchor="middle" fill="#1a2233">JIT</text><text x="529" y="220" font-size="14" text-anchor="middle" fill="#5c6a80">首次调用才编译</text><rect x="244" y="172" width="150" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="319" y="198" font-size="15" text-anchor="middle" fill="#1a2233">机器码</text><text x="319" y="220" font-size="14" text-anchor="middle" fill="#5c6a80">缓存后直用</text><path d="M529 136V168" stroke="#2456b8" stroke-width="3"/><polygon points="529,170 523,160 535,160" fill="#2456b8"/><path d="M450 204H398" stroke="#2456b8" stroke-width="3"/><polygon points="396,204 406,198 406,210" fill="#2456b8"/><rect x="34" y="172" width="166" height="64" rx="11" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="117" y="198" font-size="14" text-anchor="middle" fill="#1a2233">找不到 dll</text><text x="117" y="220" font-size="14" text-anchor="middle" fill="#8a4308">停在这一关</text><text x="320" y="268" font-size="14" text-anchor="middle" fill="#5c6a80">冷启动慢在 JIT 那一步；加载失败停在 CLR 那一步</text></svg>`, caption: `清单决定依赖怎么找，JIT 决定方法何时变成机器码。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `报 Could not load file or assembly：文件确实没进输出目录，根因多半是 csproj 里漏了复制到输出的设置。`,
          `报 FileLoadException 且提到版本：两个依赖各自锁了不同版本，绑定只满足了其中一个。`,
          `以为 publish 等于拷贝 bin：bin 里混着调试产物，publish 才按目标运行时整理依赖。`,
          `把插件 dll 直接丢进主目录：同名不同版本的库互相覆盖，要用独立的加载上下文。`,
          `冷启动慢就怀疑代码：先看 JIT 与首次请求，ReadyToRun 或预热能砍掉这一段。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `建一个控制台项目，打印当前程序集名、版本，以及它引用到的所有程序集名。`,
          `故意删掉输出目录里一个依赖 dll，运行并抄下异常类型与消息，判断属于没找到还是加载失败。`,
          `用 dotnet publish 分别产出框架依赖与自包含两种，比较目录大小与目标机是否需要装运行时。`,
          `写两个小项目共用一份类库，把它们发布到同一目录，观察版本冲突时清单里写的是什么。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：程序集是带清单的箱子，CLR 按清单签收，JIT 在第一次调用时才把 IL 炒成机器码。` }
      ]
    },
    {
      id: `csx02`,
      title: `第 2 课 · GC：对象什么时候被收走`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：搞清托管堆上的对象什么时候被收、为什么分代，以及 Dispose 和 using 到底还的是哪部分资源。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `new 出来的对象不归你释放，归 GC。CLR 在托管堆上按顺序分配，堆满一档就触发回收：从根出发——栈上的局部变量、静态字段、寄存器——能走到的对象标为活着，走不到的算垃圾，整块搬走。类比：保洁阿姨手里有一本入住登记，按登记挨个敲门，能对上号的房间保留，对不上号的清空。` },
        { t: `p`, text: `分代是因为大多数对象活不过一次回收。新对象进第 0 代，回收最频繁也最便宜；熬过一次升到第 1 代，再熬到第 2 代。特别大的对象另放 LOH，很少参与第 0 代那一轮。类比：先扫年轻人住的房间，翻两下就知道谁走了；老房间很久才查一次。` },
        { t: `p`, text: `GC 只管托管内存。文件句柄、socket、数据库连接是外面的东西，GC 不知道你什么时候该还。IDisposable 是「我用完了，主动还」的约定，using 保证出了作用域一定调用 Dispose，哪怕中途抛异常。类比：盒子是 GC 借你的，车是你在外面租的，钥匙得你自己还。` },
        { t: `p`, text: `还有一个细节：Dispose 之后对象仍在堆上，只是资源还了；真正被收走要等下一次 GC。反过来，忘了 Dispose 的对象即使被回收，终结器也可能晚一步才跑。GC.Collect 只该出现在诊断里，别拿它当日常手段。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `用 using 包住文件流与数据库连接，异常路径也能按时释放。`,
          `大数组走 ArrayPool 借用与归还，减轻第 2 代和 LOH 的压力。`,
          `长生命周期的静态事件记得退订，否则发布者一直拽着订阅者不放。`,
          `用 dotnet-counters 看第 0 代回收次数与堆大小，判断是不是分配太猛。`
        ]},
        { t: `h2`, text: `演示：using 把释放绑在作用域上` },
        { t: `p`, text: `先看不释放和按时释放的差别，代码只依赖基础库，文件名用相对路径。` },
        { t: `code`, lang: `csharp`, code: `using System;\nusing System.IO;\n\nusing (var w = new StreamWriter("demo.txt"))\n{\n    w.WriteLine("hello");\n}\nConsole.WriteLine("已释放");` },
        { t: `p`, text: `预期输出 已释放；文件在进程退出前就已经落盘并关闭，因为大括号一结束就调用了 Dispose。把 using 去掉直接 new，程序通常也能跑完，但文件要等 GC 或进程退出才关——线上就是这种「看着没事、压测时句柄耗尽」。` },
        { t: `p`, text: `再看一个只有弱引用的对象。弱引用不阻止回收，正好用来验证「没人引用才会被收」。` },
        { t: `code`, lang: `csharp`, code: `using System;\n\nvar obj = new byte[1024];\nvar weak = new WeakReference(obj);\nobj = null;\nGC.Collect();\nConsole.WriteLine(weak.IsAlive);` },
        { t: `p`, text: `预期输出 False：obj 置空后唯一的强引用没了，强制回收后弱引用就探不到对象。这段故意用了 GC.Collect，只为看清时机，生产代码里不该这么催。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 260"><rect x="16" y="16" width="608" height="228" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">对象先住 0 代，熬过去才升房</text><rect x="34" y="72" width="170" height="66" rx="11" fill="#2456b8"/><text x="119" y="98" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">第 0 代</text><text x="119" y="120" font-size="14" text-anchor="middle" fill="#dce7f8">新对象，回收最勤</text><rect x="235" y="72" width="170" height="66" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="98" font-size="15" text-anchor="middle" fill="#1a2233">第 1 代</text><text x="320" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">熬过一次回收</text><rect x="436" y="72" width="170" height="66" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="521" y="98" font-size="15" text-anchor="middle" fill="#1a2233">第 2 代</text><text x="521" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">长期存活，很少扫</text><path d="M204 105H231M405 105H432" stroke="#2456b8" stroke-width="3"/><polygon points="233,105 223,99 223,111" fill="#2456b8"/><polygon points="434,105 424,99 424,111" fill="#2456b8"/><rect x="34" y="166" width="572" height="56" rx="11" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="320" y="190" font-size="14" text-anchor="middle" fill="#1a2233">从根出发标记：能走到的留下，走不到的整块搬走</text><text x="320" y="212" font-size="14" text-anchor="middle" fill="#8a4308">大对象直接进 LOH，很少参与第 0 代那一轮</text></svg>`, caption: `分代的前提是大多数对象活不过第一次回收。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为 Dispose 等于对象被回收：资源还了，内存要等下一次 GC。`,
          `在 using 里 return 一个流对象：出了作用域就被关，调用方拿到已关闭的流。`,
          `静态事件订阅一直不退订：订阅者被发布者引用，第 2 代越堆越大。`,
          `循环里用加号拼字符串：每次新建一个对象，改用 StringBuilder。`,
          `自己实现 Dispose 却不调 GC.SuppressFinalize：终结器白跑一趟，还多熬一轮。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个实现 IDisposable 的类，在 Dispose 里打日志，用 using 与不用各跑一次，比较打印时机。`,
          `造一个会被提升到第 2 代的对象，用 GC.GetGeneration 在回收前后观察代数变化。`,
          `用 WeakReference 缓存一个对象，主引用置空后观察它是否还活着。`,
          `找一个你项目里没退订的事件订阅，改成在 Dispose 里退订。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：GC 收回它借你的盒子，租来的车钥匙得自己用 using 还。` }
      ]
    },
    {
      id: `csx03`,
      title: `第 3 课 · 并发：Task 调度`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清 Task、线程池与 async 三件事，会写能取消、能等齐、能把异常摊开看的并发代码。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `Task 不是线程。Task 是一个「将来会有结果」的凭证，具体在哪个线程上跑由调度器决定。默认走线程池：池里线程数有限，任务排进队列，有空闲线程就领走。类比：餐厅只养固定几个服务员，订单进队列，谁空谁接，而不是你点一单就新招一个人。` },
        { t: `p`, text: `async 与 await 的核心是让出线程。遇到还没完成的 await，方法把控制权交回去，线程回池子接别的单；等的那件事完成后，调度器把后续代码排回去。所以 async 不是「开新线程」，是「不占着线程干等」。` },
        { t: `p`, text: `取消靠 CancellationToken：一个令牌从上层传到下层，任务自己定期检查，超时就抛 OperationCanceledException 退出。异常方面，多个任务并发失败时，await 只把第一个抛出来，其余藏在 InnerExceptions 里，要摊开看。` },
        { t: `p`, text: `还有 Task.Run 与直接 async 的区别：Task.Run 把活丢到线程池，适合 CPU 密集的计算；纯 IO 本身就该 async，外面再包一层 Task.Run 只是多一次排队，白占线程。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把一批独立请求并发发出，用 WhenAll 等齐再汇总结果。`,
          `用 CancellationTokenSource 设超时，用户关页面时取消后台查询。`,
          `把一段重计算交给 Task.Run，别卡住界面线程。`,
          `用 SemaphoreSlim 限制同时打开的连接数，防止把下游打挂。`
        ]},
        { t: `h2`, text: `演示：超时把任务取消掉` },
        { t: `p`, text: `这段演示令牌怎么让一个长任务提前退出，预期两行日志只出现第二行。` },
        { t: `code`, lang: `csharp`, code: `using System;\nusing System.Threading;\nusing System.Threading.Tasks;\n\nvar cts = new CancellationTokenSource(200);\ntry { await Task.Delay(1000, cts.Token); }\ncatch (OperationCanceledException) { Console.WriteLine("已取消"); }` },
        { t: `p`, text: `预期约 200 毫秒后打印 已取消。Task.Delay 收到令牌后不会硬等满一秒，令牌一触发就把等待结束掉并抛异常；这段接住它，程序干净退出。` },
        { t: `p`, text: `再看不那么理想的情况：两个任务一起失败，你只 catch 一个异常就以为只有一个出了问题。` },
        { t: `code`, lang: `csharp`, code: `var a = Task.FromException(new InvalidOperationException("甲"));\nvar b = Task.FromException(new ArgumentException("乙"));\nvar all = Task.WhenAll(a, b);\ntry { await all; } catch { }\nforeach (var e in all.Exception.InnerExceptions)\n    Console.WriteLine(e.Message);` },
        { t: `p`, text: `预期输出 甲 与 乙 两行。await 只抛出第一个异常，剩下的都在 all.Exception 里；日志里只记一条就断定只有一个任务失败，是并发排障最常见的误判。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 260"><rect x="16" y="16" width="608" height="228" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">Task 是取餐号，线程池是固定几个服务员</text><rect x="30" y="76" width="160" height="96" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="110" y="102" font-size="15" text-anchor="middle" fill="#1a2233">任务队列</text><text x="110" y="126" font-size="14" text-anchor="middle" fill="#5c6a80">A B C 排队</text><text x="110" y="148" font-size="14" text-anchor="middle" fill="#5c6a80">先进先出</text><rect x="236" y="76" width="170" height="96" rx="11" fill="#2456b8"/><text x="321" y="102" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">线程池</text><text x="321" y="126" font-size="14" text-anchor="middle" fill="#dce7f8">固定几个线程</text><text x="321" y="148" font-size="14" text-anchor="middle" fill="#dce7f8">谁空谁领</text><rect x="452" y="76" width="156" height="96" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="530" y="102" font-size="15" text-anchor="middle" fill="#1a2233">await 让出</text><text x="530" y="126" font-size="14" text-anchor="middle" fill="#5c6a80">线程回池</text><text x="530" y="148" font-size="14" text-anchor="middle" fill="#5c6a80">不干等</text><path d="M190 124H232M406 124H448" stroke="#2456b8" stroke-width="3"/><polygon points="234,124 224,118 224,130" fill="#2456b8"/><polygon points="450,124 440,118 440,130" fill="#2456b8"/><text x="320" y="208" font-size="14" text-anchor="middle" fill="#5c6a80">等的事完成后，后续代码再排回队列继续跑</text><text x="320" y="232" font-size="14" text-anchor="middle" fill="#8a4308">async 不是开新线程，是不占着线程干等</text></svg>`, caption: `线程数固定，任务数不固定；await 就是把线程先还回去。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `async void：异常没人接，直接进未处理异常，进程可能当场退出。`,
          `在界面线程上 .Result 或 .Wait()：同步等异步，互相等死。`,
          `循环里逐个 await：本来能并发，被写成一串串行，耗时翻几倍。`,
          `取消令牌只传一半：底层还在跑，上层以为已经停了。`,
          `在库代码里忽略 ConfigureAwait：白白多一次回到调用方上下文的调度。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写三个不同延迟的任务，用 WhenAll 与逐个 await 各跑一次，比较总耗时。`,
          `给循环里的下载任务加取消令牌，按 Ctrl+C 能中途停下并打印已完成的条数。`,
          `故意让两个任务各抛一个异常，把 InnerExceptions 全部打出来。`,
          `用 SemaphoreSlim 把并发数限制到 3，验证同时最多三个在跑。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：Task 是号，线程池是固定人手，await 是把人手先还回去，别拿线程去干等。` }
      ]
    },
    {
      id: `csx04`,
      title: `第 4 课 · ASP.NET Core：中间件管线`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把请求管线想成一条洋葱，知道注册顺序为什么等于执行顺序，以及短路和异常处理该放哪一层。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `一个请求进来，先经过一层层中间件。每层有三种选择：直接返回、做点事再交给下一层、或者等下一层返回后再加工。注册顺序就是执行顺序，响应回来时按相反顺序再走一遍。类比：进机场先验票再安检，出来时按相反方向经过同样的门；谁先拦，谁就决定后面的人看不看得到这个请求。` },
        { t: `p`, text: `app.Use 里的 next 是下一层。await next() 之前的代码在请求方向跑，之后的在响应方向跑，这就是洋葱模型：每一层包住里面所有层。端点在最里面，只有走到那里才会执行业务代码。` },
        { t: `p`, text: `顺序错了后果很具体：鉴权写在静态文件之后，静态文件就绕过鉴权；异常处理写在最里面，外层中间件抛的异常它接不到。常见骨架是：异常处理、HTTPS 跳转、静态文件、路由、鉴权、授权、端点。` },
        { t: `p`, text: `短路就是不再调 next。一个健康检查中间件写完响应直接 return，后面的层全都不执行。这也解释了为什么改响应头必须抢在写正文之前——正文一开始写，头就定死了。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `自定义一层给每个请求带上追踪 id，日志能串起来。`,
          `在最外层兜异常，统一返回 problem+json 而不是裸 500。`,
          `用 UseWhen 只对某个路径前缀加限流。`,
          `在开发环境把每个请求的耗时打到控制台，找出慢接口。`
        ]},
        { t: `h2`, text: `演示：同一段代码跑两个方向` },
        { t: `p`, text: `下面这段注册一层日志，再挂一个端点，观察请求方向和响应方向的打印顺序。` },
        { t: `code`, lang: `csharp`, code: `var builder = WebApplication.CreateBuilder(args);\nvar app = builder.Build();\n\napp.Use(async (ctx, next) =>\n{\n    Console.WriteLine("进 " + ctx.Request.Path);\n    await next();\n    Console.WriteLine("出 " + ctx.Response.StatusCode);\n});\n\napp.MapGet("/", () => "hello");\napp.Run();` },
        { t: `p`, text: `请求一次根路径，控制台先打 进 /，再打 出 200——进在前、出在后，正好证明同一段代码在两个方向各跑了一半。把 Use 挪到 MapGet 后面注册，第二行就不会出现。` },
        { t: `p`, text: `再看短路：某条路径直接写完返回，后面的层和端点都不执行。` },
        { t: `code`, lang: `csharp`, code: `app.Use(async (ctx, next) =>\n{\n    if (ctx.Request.Path == "/health")\n    {\n        await ctx.Response.WriteAsync("ok");\n        return;\n    }\n    await next();\n});` },
        { t: `p`, text: `访问 /health 只回一个 ok，端点里那行 hello 不会执行；访问其他路径才走 next。健康检查、静态文件、鉴权失败返回 401，都是这个形状。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 260"><rect x="16" y="16" width="608" height="228" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">请求往里走，响应往外走，同一层跑两遍</text><rect x="28" y="76" width="132" height="60" rx="10" fill="#2456b8"/><text x="94" y="102" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">异常处理</text><text x="94" y="124" font-size="14" text-anchor="middle" fill="#dce7f8">最外层</text><rect x="176" y="76" width="132" height="60" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="242" y="102" font-size="15" text-anchor="middle" fill="#1a2233">静态文件</text><text x="242" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">命中即短路</text><rect x="324" y="76" width="132" height="60" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="390" y="102" font-size="15" text-anchor="middle" fill="#1a2233">鉴权</text><text x="390" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">先认人</text><rect x="472" y="76" width="132" height="60" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="538" y="102" font-size="15" text-anchor="middle" fill="#1a2233">端点</text><text x="538" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">最里面</text><path d="M160 106H172M308 106H320M456 106H468" stroke="#2456b8" stroke-width="3"/><polygon points="174,106 164,100 164,112" fill="#2456b8"/><polygon points="322,106 312,100 312,112" fill="#2456b8"/><polygon points="470,106 460,100 460,112" fill="#2456b8"/><path d="M538 152H94" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="6 5"/><polygon points="92,152 102,146 102,158" fill="#8a4308"/><text x="320" y="176" font-size="14" text-anchor="middle" fill="#8a4308">响应按相反方向返回</text><text x="320" y="210" font-size="14" text-anchor="middle" fill="#5c6a80">先注册的先看到请求，也最后看到响应</text><text x="320" y="234" font-size="14" text-anchor="middle" fill="#5c6a80">短路：不调 next，后面整层都不执行</text></svg>`, caption: `顺序即语义：谁先注册谁先看到请求，也最后看到响应。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `鉴权写在路由之前：端点还没选出来，授权不知道查哪个策略，直接抛异常。`,
          `异常处理放在最里面：外层中间件抛的异常它接不到，用户看到裸 500。`,
          `在 next 之后改响应头：正文已开始写，抛 InvalidOperationException。`,
          `在中间件构造函数里注入 Scoped 服务：中间件是单例，注入的对象会被长期持有。`,
          `以为静态文件会走鉴权：命中文件就直接返回，根本进不到后面的层。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个记录耗时的中间件，把毫秒数写进响应头。`,
          `把异常处理放到最外层，故意在端点里抛异常，确认返回统一格式。`,
          `写一个只对 /api 前缀生效的中间件，用 UseWhen 实现。`,
          `调整顺序让静态文件也经过鉴权，说明这样做的代价。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：管线是一条洋葱，注册顺序就是语义，改写响应要赶在正文之前。` }
      ]
    },
    {
      id: `csx05`,
      title: `第 5 课 · 依赖注入：对象生命周期`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用构造函数声明依赖，分清 Singleton、Scoped、Transient 三种生命周期，并认得作用域错配时那个异常。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `依赖注入就是把「我要什么」写进构造函数，容器负责造好递进来。注册时告诉容器三件事：接口映射到哪个实现、用哪种生命周期、构造时还需要什么。类比：点菜，你只说菜名，后厨按菜单备料端上来，你不用知道灶台在哪。` },
        { t: `p`, text: `三种生命周期：Singleton 整个应用一份，第一次用到时创建，之后一直同一个；Scoped 每个请求一份，同一请求内共享，请求结束就释放；Transient 每次解析都新建。类比：Singleton 是店里唯一那口汤锅，谁盛都是同一锅；Scoped 是一桌一壶茶，这桌人喝完就收；Transient 是一次性筷子，拿一次换一双。` },
        { t: `p`, text: `作用域错配是这套东西最容易踩的：一个 Singleton 构造函数里要 Scoped 的数据库上下文，容器会抛 InvalidOperationException，说不能从单例消费作用域服务。根因是 Singleton 活得比请求长，它抓住的 Scoped 对象永远不会按请求释放。` },
        { t: `p`, text: `释放也跟生命周期绑在一起：容器负责 Dispose 它创建的对象，Scoped 在请求结束时释放。你自己 new 出来的对象容器不管，这部分资源就漏了。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把配置读取、日志、数据库上下文按生命周期注册，端点只声明要什么。`,
          `测试时把真实实现换成内存版，注册一行就切过去。`,
          `用工厂注册需要运行时参数的服务，比如按租户建连接。`,
          `用键控注册给同一接口挂多个实现，按名字取用。`
        ]},
        { t: `h2`, text: `演示：三种注册写在一起` },
        { t: `p`, text: `先看注册表怎么排，再看被注入的类长什么样。` },
        { t: `code`, lang: `csharp`, code: `var builder = WebApplication.CreateBuilder(args);\nbuilder.Services.AddSingleton<Clock>();\nbuilder.Services.AddScoped<Repo>();\nbuilder.Services.AddTransient<Handler>();\nvar app = builder.Build();\n\napp.MapGet("/a", (Clock c, Repo r, Handler h) => "ok");\napp.MapGet("/b", (Clock c, Repo r, Handler h) => "ok");\napp.Run();` },
        { t: `p`, text: `两次请求 /a 与 /b：Clock 是同一个实例，Repo 每个请求换一个，Handler 每注入一次就新建。要验证就在每个类里放一个 Guid 字段打出来，对比两次请求的输出。` },
        { t: `code`, lang: `csharp`, code: `public sealed class Repo\n{\n    public Guid Id { get; } = Guid.NewGuid();\n}\n\npublic sealed class Handler\n{\n    private readonly Repo _repo;\n    public Handler(Repo repo) => _repo = repo;\n}` },
        { t: `p`, text: `Handler 不自己 new Repo，只声明需要，容器按注册表递进来。把 AddScoped 换成 AddTransient，同一请求里两次注入拿到的 Id 就不同了。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 260"><rect x="16" y="16" width="608" height="228" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">三种生命周期，活得长短不同</text><rect x="30" y="72" width="180" height="92" rx="11" fill="#2456b8"/><text x="120" y="98" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">Singleton</text><text x="120" y="122" font-size="14" text-anchor="middle" fill="#dce7f8">全应用一份</text><text x="120" y="144" font-size="14" text-anchor="middle" fill="#dce7f8">唯一那口汤锅</text><rect x="230" y="72" width="180" height="92" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="98" font-size="15" text-anchor="middle" fill="#1a2233">Scoped</text><text x="320" y="122" font-size="14" text-anchor="middle" fill="#5c6a80">每个请求一份</text><text x="320" y="144" font-size="14" text-anchor="middle" fill="#5c6a80">一桌一壶茶</text><rect x="430" y="72" width="180" height="92" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="520" y="98" font-size="15" text-anchor="middle" fill="#1a2233">Transient</text><text x="520" y="122" font-size="14" text-anchor="middle" fill="#5c6a80">每次解析新建</text><text x="520" y="144" font-size="14" text-anchor="middle" fill="#5c6a80">一次性筷子</text><rect x="120" y="186" width="400" height="40" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="320" y="212" font-size="14" text-anchor="middle" fill="#8a4308">请求结束释放 Scoped，Singleton 活到进程退出</text></svg>`, caption: `生命周期决定谁共享、谁及时释放，也决定谁不能依赖谁。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `Singleton 依赖 Scoped：首次请求时抛 InvalidOperationException，说不能从单例消费作用域服务。`,
          `在中间件构造函数里注入 Scoped：中间件是单例，注入的对象被长期持有。`,
          `服务里自己 new 依赖：容器不知道它的存在，Dispose 也不会调。`,
          `Transient 注册了有状态的对象：每次都是新的一份，状态根本没留住。`,
          `到处用容器直接取服务：依赖藏起来，编译期看不出缺什么。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `注册三个不同生命周期的服务，各打印一个 Guid，用两次请求验证谁变谁不变。`,
          `故意让 Singleton 注入 Scoped，抄下异常原文并改对。`,
          `把一个自己 new 出来的依赖改成构造函数注入，确认请求结束时 Dispose 被调用。`,
          `给同一接口注册两个实现，用键控取用，端点里按参数选。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：说清你要什么，剩下的交给容器；生命周期错了，作用域一定用异常提醒你。` }
      ]
    },
    {
      id: `csx06`,
      title: `第 6 课 · EF Core：查询`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看懂 LINQ 怎么变成 SQL，弄清跟踪与不跟踪的差别，并把 Include、分页、原始 SQL 用到该用的地方。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `DbSet 上写 LINQ，EF 把它翻译成 SQL 发到数据库，结果再映射成对象。默认查询是跟踪的：每个读出来的实体都登记在 ChangeTracker 里，改完调 SaveChanges，EF 对比原值生成 UPDATE。类比：给每个进店的客人发一个号牌，谁改了什么它都记着，结账时按号牌对账。` },
        { t: `p`, text: `只读列表页不需要对账，用 AsNoTracking 跳过登记，省内存也快一点。代价是改了这些对象 SaveChanges 不会理你。Include 是显式要求带上关联，不放任懒加载；不写 Include 又访问导航属性，要么拿到 null，要么触发一条条补查。` },
        { t: `p`, text: `N+1 是这里最经典的坑：查 100 条订单，再对每条访问 Customer，没有 Include 就是 1 加 100 条 SQL。打开 EF 的 SQL 日志一眼能看见。分页必须先 OrderBy 再 Skip/Take，没排序的分页数据库不保证顺序，翻页会重复或漏。` },
        { t: `p`, text: `原始 SQL 用参数化接口传值，参数会被正确转义；字符串拼 SQL 就等于开门揖盗。复杂报表可以写 SQL 再映射，但别把业务规则散在两套语言里。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `列表页用 AsNoTracking 加投影，只取要显示的列。`,
          `详情页用 Include 一次带回关联，避免逐条补查。`,
          `分页接口统一排序再 Skip/Take，页大小设上限。`,
          `报表查询写参数化 SQL，再映射到自定义类型。`
        ]},
        { t: `h2`, text: `演示：只读分页与带上关联` },
        { t: `p`, text: `先看一个列表接口：不跟踪、按 Id 排序、只取两列。` },
        { t: `code`, lang: `csharp`, code: `var page = await db.Orders\n    .AsNoTracking()\n    .Where(o => o.Status == "Paid")\n    .OrderBy(o => o.Id)\n    .Skip((pageNo - 1) * size)\n    .Take(size)\n    .Select(o => new { o.Id, o.Total })\n    .ToListAsync();` },
        { t: `p`, text: `这段只取 Id 与 Total 两列，不跟踪，按 Id 排序后分页。用 ToListAsync 而不是 ToList，查询在数据库端异步完成，不占着线程干等。` },
        { t: `p`, text: `再看详情页：关联对象要跟着主查询一起回来。` },
        { t: `code`, lang: `csharp`, code: `var orders = await db.Orders\n    .Include(o => o.Customer)\n    .Where(o => o.Customer.City == "成都")\n    .ToListAsync();\n\nforeach (var o in orders)\n    Console.WriteLine(o.Customer.Name);` },
        { t: `p`, text: `Include 让 Customer 跟主查询一次取回，循环里访问它不再发新 SQL。把 Include 删掉再跑，日志里会多出与订单条数相同的查询，那就是 N+1。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一条查询的路：表达式进，UPDATE 出</text><rect x="30" y="72" width="130" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="95" y="98" font-size="14" text-anchor="middle" fill="#1a2233">LINQ 表达式</text><text x="95" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">C# 里写的</text><rect x="186" y="72" width="140" height="62" rx="10" fill="#2456b8"/><text x="256" y="98" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">翻译成 SQL</text><text x="256" y="120" font-size="14" text-anchor="middle" fill="#dce7f8">按提供程序</text><rect x="352" y="72" width="130" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="417" y="98" font-size="14" text-anchor="middle" fill="#1a2233">数据库执行</text><text x="417" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">回结果集</text><rect x="508" y="72" width="110" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="563" y="98" font-size="14" text-anchor="middle" fill="#1a2233">实体</text><text x="563" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">带上号牌</text><path d="M160 103H182M326 103H348M482 103H504" stroke="#2456b8" stroke-width="3"/><polygon points="184,103 174,97 174,109" fill="#2456b8"/><polygon points="350,103 340,97 340,109" fill="#2456b8"/><polygon points="506,103 496,97 496,109" fill="#2456b8"/><rect x="246" y="172" width="350" height="58" rx="10" fill="#8a4308"/><text x="421" y="196" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">ChangeTracker 记下原值</text><text x="421" y="218" font-size="14" text-anchor="middle" fill="#f6e2cf">SaveChanges 对比后发 UPDATE</text><path d="M563 134V154H421V168" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="6 5"/><polygon points="421,170 415,158 427,158" fill="#8a4308"/><rect x="30" y="172" width="190" height="58" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="125" y="196" font-size="14" text-anchor="middle" fill="#1a2233">AsNoTracking</text><text x="125" y="218" font-size="14" text-anchor="middle" fill="#5c6a80">跳过登记，只读更快</text></svg>`, caption: `跟踪是为对账服务的；只读查询绕开它，改动的对象才需要号牌。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `循环里访问导航属性又不 Include：N+1，一百条数据变成一百零一条 SQL。`,
          `以为 AsNoTracking 后 SaveChanges 能保存：对象没登记，改了也没人管。`,
          `先 ToList 再 Where：过滤在内存里做，整张表都拉回来了。`,
          `Skip/Take 前不排序：返回顺序不保证，翻页重复或漏行。`,
          `用字符串拼 SQL：注入风险，参数类型也全靠猜。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个分页查询，把生成的 SQL 打到控制台，确认 Skip/Take 出现在 SQL 里。`,
          `对比加与不加 AsNoTracking 时同一查询的耗时与内存占用。`,
          `故意去掉 Include，数日志里的查询条数，再补回来对比。`,
          `用投影只取三列，比较与查整个实体的返回体积。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：跟踪是为了对账，只读就绕开；关联要显式 Include，分页要先排序。` }
      ]
    }
  ],
};
