/* 喵站 · C# 掌握 正文分部 p2：第 7–12 课
 *
 * 导出 window.MIAO_CSHARPM_P2 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 本机没有 .NET 运行时，代码只做语法与逻辑自查，运行结果按语义写出预期。 */
window.MIAO_CSHARPM_P2 = {
  chapters: [
    {
      id: `csm07`,
      title: `第 7 课 · 委托：把函数当参数`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把方法当值传递，看懂 Func 与 Action 的签名，会用 lambda 与闭包，并知道闭包捕获的是变量本身而不是当时的值。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `委托是一种类型，它的实例包着两样东西：目标对象与方法指针。指向静态方法时目标为空，指向实例方法时目标就是那个对象，调用时把目标作为隐式 this 传进去。所以同一个方法放在不同对象上，是两份不同的委托，各自记住自己的目标。委托像一张写着找谁办事的便签：它自己不干活，但知道去哪儿找人；多播就是便签背面又写了一串名字，按顺序一个个找。` },
        { t: `p`, text: `Func<T1, TResult> 与 Action<T> 是现成的泛型委托，省得为每种签名各声明一个 delegate。lambda 是写委托实例的简写，编译器把它变成一个方法；不捕获外部变量时通常缓存成静态方法，捕获了就在堆上生成一个闭包对象，把变量搬进去当字段。` },
        { t: `p`, text: `闭包捕获的是变量，不是值，像把家里钥匙配给保洁：她拿的不是当时家里样子的照片，而是能随时进门看现状的钥匙，你后来挪了沙发，她看到的也是新的。编译器把被捕获的局部变量提升为闭包类的字段，lambda 每次执行读的都是这个字段的当前值；变量的生命周期也从方法栈延长到委托被回收为止。多个 lambda 捕获同一个变量，就共享同一个字段。多播委托用 += 串起来，调用按顺序执行，返回值只保留最后一个。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个通用排序方法，比较规则作为 Func 参数传进去。`,
          `把重试策略做成委托，换策略不改主流程。`,
          `用 Action 注册一串回调，按顺序执行。`,
          `用闭包做一个计数器，多次调用共享同一份状态。`
        ]},
        { t: `h2`, text: `演示：把函数当参数` },
        { t: `p`, text: `Apply 接收一个 Func<int, int>，对每个元素施加同一个变换；换函数就换行为，Apply 本身一行不改。` },
        { t: `code`, lang: `csharp`, code: `List<int> Apply(List<int> src, Func<int, int> f)\n{\n    var result = new List<int>();\n    foreach (var x in src) result.Add(f(x));\n    return result;\n}\nvar nums = new List<int> { 1, 2, 3 };\nConsole.WriteLine(string.Join(",", Apply(nums, x => x * x)));` },
        { t: `p`, text: `预期输出 1,4,9。lambda 在这里被转成 Func<int, int>；x => x * x 不含捕获，编译器可以直接把它编成静态方法，不会为每次调用分配闭包对象。下面这段就不同了。` },
        { t: `p`, text: `闭包把变量搬进堆上的对象，两个 lambda 捕获的是同一个 count。` },
        { t: `code`, lang: `csharp`, code: `int count = 0;\nAction hit = () => count++;\nhit();\nhit();\nConsole.WriteLine(count);\nFunc<int> next = () => ++count;\nConsole.WriteLine(next());` },
        { t: `p`, text: `预期先输出 2 再输出 3。count 被两个 lambda 捕获，编译器把它搬进同一个闭包对象，两个委托都持有那个对象，所以改的是同一个字段。方法返回之后 count 仍然活着，直到委托被回收，这就是闭包延长变量生命周期的意思。本机无 .NET 运行时，输出按语义推得。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">委托是便签，闭包把变量搬上堆</text><rect x="28" y="70" width="250" height="110" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="153" y="96" font-size="15" text-anchor="middle" fill="#1a2233">Action 委托实例</text><text x="153" y="122" font-size="14" text-anchor="middle" fill="#5c6a80">Target → 某个对象</text><text x="153" y="148" font-size="14" text-anchor="middle" fill="#5c6a80">Method → Hit()</text><text x="153" y="172" font-size="14" text-anchor="middle" fill="#5c6a80">调用时拿目标当 this</text><path d="M280 124H326" stroke="#2456b8" stroke-width="3"/><polygon points="330,124 320,118 320,130" fill="#2456b8"/><text x="303" y="110" font-size="14" text-anchor="middle" fill="#2456b8">捕获</text><rect x="330" y="70" width="280" height="110" rx="11" fill="#2456b8"/><text x="470" y="96" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">编译器生成的闭包对象</text><text x="470" y="122" font-size="14" text-anchor="middle" fill="#dce7f8">字段 count = 0</text><text x="470" y="148" font-size="14" text-anchor="middle" fill="#dce7f8">多个 lambda 共用一个</text><text x="470" y="172" font-size="14" text-anchor="middle" fill="#dce7f8">变量活到委托被回收</text><rect x="120" y="206" width="400" height="56" rx="11" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="320" y="230" font-size="14" text-anchor="middle" fill="#1a2233">多播：+= 串成链，调用按顺序执行</text><text x="320" y="252" font-size="14" text-anchor="middle" fill="#8a4308">返回值只保留最后一个</text><text x="320" y="284" font-size="14" text-anchor="middle" fill="#5c6a80">闭包捕获变量本身，不是当时的值</text></svg>`, caption: `委托记住目标与方法；捕获的变量被搬进一个共享的闭包对象。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `在 for 循环里创建 lambda 捕获 i：三个委托都读同一个 i，调用时全是最终值；要在循环体内写 int copy = i。`,
          `多播委托返回值只留最后一个：前面的结果被丢掉，要聚合就自己遍历调用列表。`,
          `忘记 -=：委托链一直持有订阅者，对象回收不了，后面单独一课讲事件时会展开。`,
          `直接调用可能为 null 的委托：NullReferenceException；用 ?.Invoke() 先判空。`,
          `在结构体方法里捕获 this：捕获的是一份副本，改它不影响原结构体，值类型语义容易看错。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 Filter 方法接收 Func<int, bool>，从列表里筛出满足条件的元素。`,
          `用 Action<string> 串两个打印方法，验证执行顺序。`,
          `写一个闭包计数器，两次调用共享状态；再写一个每次新建局部变量的版本，对比结果。`,
          `用 Func 实现三种折扣策略，按名字选一个应用到订单上。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：委托是带目标的便签，闭包捕获变量本身，多播只留最后一个返回值。` }
      ]
    },
    {
      id: `csm08`,
      title: `第 8 课 · 事件：发布与订阅`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用 event 把发布者与订阅者解开，认清 += 与 -= 各自改的是哪条链，知道不取消订阅为什么会拖住对象。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `事件是委托字段的受限封装。声明 public event EventHandler Done; 之后，类外面只能 += 与 -=，不能赋空、不能直接调用；只有声明它的类能触发。这一层限制让发布者掌握什么时候喊，订阅者只负责听到之后做什么。` },
        { t: `p`, text: `编译后事件对应一个私有委托字段加 add 与 remove 两个方法，+= 与 -= 编译成对这两个方法的调用。多播委托的调用列表是一条链，+= 接到尾部，-= 从链上摘掉。触发时编译器生成的代码会先把字段读进一个局部变量再判空调用，避免检查和调用之间被别的线程改掉。` },
        { t: `p`, text: `泄漏的根因是引用方向：发布者持有订阅者的委托，委托又持有订阅者对象。发布者活得比订阅者久（比如一个静态服务、一个长生命周期的窗口），订阅者就永远可达，回收不了。所以订阅与取消要成对出现，尤其是短命对象订阅长命对象时。这就像小区广播：物业拿喇叭，住户登记门牌；住户搬走却没销号，名单上还留着，物业一直记着这户，人走了位还占着。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `下载完成后触发事件，进度条与日志各订阅一份。`,
          `订单状态变化时通知多个模块，模块之间互不认识。`,
          `用 EventHandler<T> 传结构化参数，订阅者拿到 sender 与数据。`,
          `一个对象在 Dispose 里统一退订，避免拖住自己。`
        ]},
        { t: `h2`, text: `演示：订阅、触发、退订` },
        { t: `p`, text: `Downloader 完成时触发 Done，两个订阅者各打印一句；第三个订阅者订阅后立刻退订，验证它收不到。` },
        { t: `code`, lang: `csharp`, code: `var d = new Downloader();\nd.Done += (s, e) => Console.WriteLine("日志：完成");\nd.Done += (s, e) => Console.WriteLine("界面：刷新");\nEventHandler handler = (s, e) => Console.WriteLine("临时：不该出现");\nd.Done += handler;\nd.Done -= handler;\nd.Finish();\npublic class Downloader\n{\n    public event EventHandler? Done;\n    public void Finish() => Done?.Invoke(this, EventArgs.Empty);\n}` },
        { t: `p`, text: `预期只输出 日志：完成 与 界面：刷新 两行。第三个处理器虽然加过，但在 Finish 之前就 -= 摘掉了，链上已经没有它。注意这里用同一个委托变量订阅和退订；如果两次都写新的 lambda，它们是两个不同的委托实例，-= 找不到要摘的那个，等于没退。` },
        { t: `p`, text: `标准签名是两个参数：sender 是触发者，e 是数据。自定义数据类继承 EventArgs，属性用 init 或只读，订阅者拿到的就是一份不会中途被改的快照。` },
        { t: `code`, lang: `csharp`, code: `public class ProgressEventArgs : EventArgs\n{\n    public int Percent { get; init; }\n}\npublic class Job\n{\n    public event EventHandler<ProgressEventArgs>? Progress;\n    public void Report(int p) => Progress?.Invoke(this, new ProgressEventArgs { Percent = p });\n}` },
        { t: `p`, text: `.NET 自带的 EventHandler<T> 已经写好泛型，不用自己声明委托类型；触发时用 ?.Invoke 把 sender 与数据一起传出去。本机无 .NET 运行时，上面两段只做语法自查，输出按订阅顺序推得。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">发布者只喊，订阅者各听各的</text><rect x="30" y="72" width="150" height="96" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="105" y="98" font-size="15" text-anchor="middle" fill="#1a2233">发布者</text><text x="105" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">event Done</text><text x="105" y="150" font-size="14" text-anchor="middle" fill="#5c6a80">只有自己能触发</text><path d="M180 118H212" stroke="#2456b8" stroke-width="3"/><polygon points="216,118 206,112 206,124" fill="#2456b8"/><rect x="216" y="72" width="150" height="96" rx="11" fill="#2456b8"/><text x="291" y="98" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">委托链</text><text x="291" y="124" font-size="14" text-anchor="middle" fill="#dce7f8">A → B → C</text><text x="291" y="150" font-size="14" text-anchor="middle" fill="#dce7f8">+= 接在尾部</text><path d="M366 110L406 70" stroke="#8a4308" stroke-width="2.5"/><polygon points="410,67 399,70 405,80" fill="#8a4308"/><path d="M366 120H406" stroke="#8a4308" stroke-width="2.5"/><polygon points="410,120 400,114 400,126" fill="#8a4308"/><path d="M366 130L406 190" stroke="#8a4308" stroke-width="2.5"/><polygon points="409,193 405,182 396,188" fill="#8a4308"/><rect x="410" y="48" width="180" height="44" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="500" y="76" font-size="15" text-anchor="middle" fill="#1a2233">订阅者 A</text><rect x="410" y="108" width="180" height="44" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="500" y="136" font-size="15" text-anchor="middle" fill="#1a2233">订阅者 B</text><rect x="410" y="168" width="180" height="44" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="500" y="196" font-size="15" text-anchor="middle" fill="#1a2233">订阅者 C</text><text x="320" y="242" font-size="14" text-anchor="middle" fill="#5c6a80">-= 从链上摘掉一个，下一次触发就少一个</text><text x="320" y="268" font-size="14" text-anchor="middle" fill="#8a4308">没退订的订阅者被发布者一直引用，回收不了</text></svg>`, caption: `事件只暴露加减两个口子，链上的每个节点都引用着一个订阅者。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `订阅了不取消：短命对象被长命发布者引用，内存一直涨；Dispose 里要 -=。`,
          `用新的 lambda 去退订：两次生成的委托不是同一个实例，-= 无效，链没变短。`,
          `让 public 委托字段代替 event：外部可以赋 null 清空别人的订阅，也能随便触发。`,
          `订阅者抛异常：会打断链上后面的订阅者，必要时每个处理器自己 try 与 catch。`,
          `在事件处理器里增删订阅：本次调用的列表已经取好，改动下一轮才生效，顺序容易看错。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 Timer 类，触发 Tick 事件，两个订阅者分别打印计数与提示。`,
          `订阅一个事件后再退订，验证退订后收不到。`,
          `用 EventHandler<T> 传一个带两个字段的参数类。`,
          `写两个订阅者，第一个抛异常，观察第二个是否执行，并给出一种隔离办法。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：事件只管加减，链上的委托持有订阅者；订阅与退订成对，对象才走得掉。` }
      ]
    },
    {
      id: `csm09`,
      title: `第 9 课 · 异步：async 函数`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看清 async 与 await 在做什么、线程在哪一步被放走，会处理 Task 的异常与取消，并知道 async void 为什么危险。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `async 方法编译后是状态机。方法开始同步执行，遇到没完成的 await，就把剩下的代码登记成续体，返回未完成的 Task，当前线程被放走。任务完成后，续体在线程池上恢复，把结果写进 Task。await 像点外卖：下单后拿到取餐号（Task），不是拿到饭；饭好了叫我，我先干别的，而不是站柜台前干等。` },
        { t: `p`, text: `await 不是开一个线程去跑。它等的是 Task 代表的异步操作，IO 类操作在等待期间不占线程；Task.Run 包起来的 CPU 活才真的占线程池线程。异常被捕获进 Task，await 时重新抛出原始异常，所以 try 与 catch 包住 await 就能接住。` },
        { t: `p`, text: `取消是协作式的：CancellationToken 传下去，被调方在合适的位置检查 ThrowIfCancellationRequested，不检查就一直做完。async void 只该用在事件处理器上：它没有 Task 可等，异常直接抛到同步上下文，调用方接不住。想并发就先收集 Task 再 WhenAll，别一个一个 await。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `界面点按钮后异步读文件，界面不卡。`,
          `同时请求三个接口，等最慢的那个回来再汇总。`,
          `用户点取消，长任务在下一个检查点退出。`,
          `把同步方法改成 async，调用方从阻塞变成 await。`
        ]},
        { t: `h2`, text: `演示：await 让线程先走` },
        { t: `p`, text: `下面用 Task.Delay 模拟 IO：方法打印开始，等一秒，再打印完成并返回数据。` },
        { t: `code`, lang: `csharp`, code: `async Task<string> LoadAsync()\n{\n    Console.WriteLine("开始");\n    await Task.Delay(1000);\n    Console.WriteLine("完成");\n    return "数据";\n}\nConsole.WriteLine(await LoadAsync());` },
        { t: `p`, text: `预期输出 开始、完成、数据 三行，中间隔约一秒，那一秒线程没被占住。await Task.Delay 把续体登记到计时器，方法立刻返回 Task；计时到了，续体在线程池上接着跑。本机无 .NET 运行时，时序按语义推得。` },
        { t: `p`, text: `第二个例子看取消：给 Task.Delay 一个 500 毫秒后触发的 token，等它抛异常。` },
        { t: `code`, lang: `csharp`, code: `var cts = new CancellationTokenSource(500);\ntry\n{\n    await Task.Delay(2000, cts.Token);\n}\ncatch (OperationCanceledException)\n{\n    Console.WriteLine("已取消");\n}` },
        { t: `p`, text: `预期半秒后输出 已取消。Task.Delay 接受 token，取消时抛 OperationCanceledException，await 原样抛出。真实业务里 token 要一路传到最内层的循环或 IO 调用，中间任何一层忘了传，取消就断在那里。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">遇到 await 挂起，线程先被放走</text><rect x="30" y="72" width="160" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="110" y="98" font-size="15" text-anchor="middle" fill="#1a2233">调用 LoadAsync</text><text x="110" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">线程开始执行</text><rect x="230" y="72" width="170" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="315" y="98" font-size="15" text-anchor="middle" fill="#1a2233">遇到 await</text><text x="315" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">把续体登记下来</text><rect x="440" y="72" width="170" height="64" rx="11" fill="#2456b8"/><text x="525" y="98" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">返回未完成 Task</text><text x="525" y="120" font-size="14" text-anchor="middle" fill="#dce7f8">线程被放走</text><path d="M190 104H226" stroke="#2456b8" stroke-width="3"/><polygon points="230,104 220,98 220,110" fill="#2456b8"/><path d="M400 104H436" stroke="#2456b8" stroke-width="3"/><polygon points="440,104 430,98 430,110" fill="#2456b8"/><rect x="30" y="186" width="160" height="58" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="110" y="210" font-size="14" text-anchor="middle" fill="#1a2233">调用方继续</text><text x="110" y="232" font-size="14" text-anchor="middle" fill="#5c6a80">处理别的活</text><rect x="230" y="186" width="170" height="58" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="315" y="210" font-size="14" text-anchor="middle" fill="#1a2233">IO 完成</text><text x="315" y="232" font-size="14" text-anchor="middle" fill="#5c6a80">计时器或网络回调</text><rect x="440" y="186" width="170" height="58" rx="11" fill="#8a4308"/><text x="525" y="210" font-size="14" text-anchor="middle" fill="#ffffff">续体恢复</text><text x="525" y="232" font-size="14" text-anchor="middle" fill="#f6e2cf">结果写进 Task</text><path d="M190 215H226" stroke="#2456b8" stroke-width="3"/><polygon points="230,215 220,209 220,221" fill="#2456b8"/><path d="M400 215H436" stroke="#2456b8" stroke-width="3"/><polygon points="440,215 430,209 430,221" fill="#2456b8"/><path d="M525 140V182" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="6 5"/><polygon points="525,184 519,174 531,174" fill="#8a4308"/><text x="320" y="282" font-size="14" text-anchor="middle" fill="#5c6a80">await 不占线程，续体在线程池上恢复，异常随 Task 回来</text></svg>`, caption: `挂起时把剩下的代码交给续体，线程回去处理别的请求。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `async void 里抛异常：调用方 try 与 catch 接不住，异常直接冲到同步上下文，常见是进程崩。`,
          `在 UI 或旧 ASP.NET 上写 task.Result 或 Wait()：同步阻塞等异步，可能死锁。`,
          `调了 async 方法不 await：编译器警告 CS4014，异常被吞在 Task 里没人看。`,
          `循环里逐个 await：耗时相加；并发要先收集 Task 再 WhenAll。`,
          `忘了把 token 往下传：上层取消，下层还在跑，取消形同虚设。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写 async 方法，先打印开始，await Task.Delay(300)，返回字符串，在入口 await 它。`,
          `用 Stopwatch 对比串行 await 三个 Delay(300) 与 WhenAll 的耗时。`,
          `传一个 500 毫秒后触发的 CancellationToken，捕获 OperationCanceledException 并打印原因。`,
          `写 async void 方法抛异常，说明入口为何接不住，并改成 async Task。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：await 是把线程放走的挂起点，不是开线程；异常随 Task 回来，取消靠 token 一路传。` }
      ]
    },
    {
      id: `csm10`,
      title: `第 10 课 · 文件：Stream 读写`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清字节流与字符流，用 using 保证句柄释放，读写时指定编码，并把常见文件异常接住。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `Stream 是字节序列的抽象：FileStream 连着文件，Read 与 Write 搬的是 byte[]。文字不是字节，中间要编码：StreamReader 按 Encoding 把字节解成 char，StreamWriter 反过来。.NET Core 之后默认编码是 UTF-8，读老文件时对方是 GBK，就要显式传 Encoding.GetEncoding。` },
        { t: `p`, text: `文件句柄有限。FileStream 实现了 IDisposable，using 块结束时调 Dispose，把句柄还回去；不释放时文件会被锁住，别的进程读不了也删不掉。File.ReadAllText 像叫人把整池水抽干端来，小文件省事，大文件端不动；Stream 像水管，一次流一桶，StreamReader 是管口的翻译，按编码把字节翻成字符。` },
        { t: `p`, text: `异常按原因分：路径不存在是 DirectoryNotFoundException，文件不存在是 FileNotFoundException，被占用或磁盘问题是 IOException，权限不够是 UnauthorizedAccessException。捕获时从具体到宽泛排，别一上来就 catch Exception 把真正的 bug 吞掉。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把日志按行追加到文件，重启后还能看。`,
          `逐行读一个几百兆的文本，内存不涨。`,
          `读 CSV 并按分隔符拆成对象。`,
          `写文件前先写临时文件，成功再替换，避免写坏原件。`
        ]},
        { t: `h2`, text: `演示：写进去再读回来` },
        { t: `p`, text: `先用 File.WriteAllLines 写三行，再用 File.ReadAllLines 读回打印行数；这两行内部各自打开、关闭一次文件。` },
        { t: `code`, lang: `csharp`, code: `var path = Path.Combine(Path.GetTempPath(), "miao-demo.txt");\nFile.WriteAllLines(path, new[] { "第一行", "第二行", "第三行" });\nvar lines = File.ReadAllLines(path);\nConsole.WriteLine(lines.Length);\nConsole.WriteLine(lines[1]);` },
        { t: `p`, text: `预期输出 3 与 第二行。Path.Combine 负责拼路径，避免拼斜杠在 Windows 与 Linux 上不一样；GetTempPath 让文件落进临时目录。` },
        { t: `p`, text: `逐行读要用 StreamReader。文件顶部要加 using System.Text; 才能用 Encoding.UTF8。` },
        { t: `code`, lang: `csharp`, code: `using var reader = new StreamReader(path, Encoding.UTF8);\nstring? line;\nint count = 0;\nwhile ((line = reader.ReadLine()) != null)\n{\n    count++;\n    Console.WriteLine(count + ": " + line);\n}` },
        { t: `p`, text: `预期输出三行：1: 第一行、2: 第二行、3: 第三行。using var 在作用域结束时自动 Dispose，中途抛异常也会关文件。峰值内存只有一行加缓冲区，文件多大都不影响。本机无 .NET 运行时，输出按文件内容推得。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">字节过管道，字符过翻译</text><rect x="24" y="84" width="116" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="82" y="110" font-size="15" text-anchor="middle" fill="#1a2233">磁盘文件</text><text x="82" y="134" font-size="14" text-anchor="middle" fill="#5c6a80">tasks.txt</text><rect x="168" y="84" width="140" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="238" y="110" font-size="15" text-anchor="middle" fill="#1a2233">FileStream</text><text x="238" y="134" font-size="14" text-anchor="middle" fill="#5c6a80">搬 byte[]</text><rect x="336" y="84" width="140" height="64" rx="11" fill="#2456b8"/><text x="406" y="110" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">StreamReader</text><text x="406" y="134" font-size="14" text-anchor="middle" fill="#dce7f8">按编码解码</text><rect x="504" y="84" width="112" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="560" y="110" font-size="15" text-anchor="middle" fill="#1a2233">string</text><text x="560" y="134" font-size="14" text-anchor="middle" fill="#5c6a80">程序里用</text><path d="M140 116H164" stroke="#2456b8" stroke-width="3"/><polygon points="168,116 158,110 158,122" fill="#2456b8"/><path d="M308 116H332" stroke="#2456b8" stroke-width="3"/><polygon points="336,116 326,110 326,122" fill="#2456b8"/><path d="M476 116H500" stroke="#2456b8" stroke-width="3"/><polygon points="504,116 494,110 494,122" fill="#2456b8"/><text x="320" y="184" font-size="14" text-anchor="middle" fill="#5c6a80">写回方向相反：string → StreamWriter → FileStream → 文件</text><text x="320" y="212" font-size="14" text-anchor="middle" fill="#8a4308">using 块结束就 Dispose，句柄一定归还</text><text x="320" y="240" font-size="14" text-anchor="middle" fill="#5c6a80">大文件逐行读，峰值内存只有一行</text></svg>`, caption: `字节由 FileStream 搬，字符由 StreamReader 按编码翻译。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `忘了 using 或 Dispose：文件被占用，下一次写入抛 IOException，说文件正被占用。`,
          `用默认编码读 GBK 文件：中文变乱码，不报错，最难查。`,
          `相对路径当绝对路径：调试时能找到，发布后工作目录一变就 FileNotFoundException。`,
          `大文件用 ReadAllText：内存翻几倍，甚至 OutOfMemoryException。`,
          `catch 住所有异常还不记录：磁盘满、权限不足都成了保存失败。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把字符串数组写入临时文件，再逐行读回打印行号。`,
          `用 FileMode.Append 追加一条日志，运行两次，确认原有内容还在。`,
          `读一个不存在的路径，分别捕获 FileNotFoundException 与 DirectoryNotFoundException 打印提示。`,
          `用 StreamWriter 写中文，指定 UTF-8，再用十六进制看前三个字节有没有 BOM。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：字节走 Stream，字符走 Reader 与 Writer；using 管住句柄，编码说清才不会乱码。` }
      ]
    },
    {
      id: `csm11`,
      title: `第 11 课 · EF Core：模型与迁移`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用 DbContext 与 DbSet 把表映射成对象，理解变更跟踪与 SaveChanges 的关系，会生成迁移并写出不下推到内存的查询。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `DbContext 同时是三样：连接、一张表的集合（DbSet<T>）、变更跟踪器。LINQ 查询先被表达式树接住，EF Core 翻成 SQL 发给数据库，回来的行再物化成实体对象，同时被跟踪器记下原始值。` },
        { t: `p`, text: `跟踪器记住每个实体的主键与快照。你改属性时对象只是变了，数据库没动；调用 SaveChanges 时，跟踪器对比快照，生成 INSERT、UPDATE、DELETE，在一个事务里提交。像记账员：你从账本撕下一页，他在旁边记下页码；你在页上改数字，他不吭声，直到你说保存，才把改动誊回总账。AsNoTracking 就是不记页码，只读列表更省内存也更快。` },
        { t: `p`, text: `迁移是模型与库结构之间的版本控制：dotnet ef migrations add 把当前模型和上一份快照对比，生成 Up 与 Down 两份代码；dotnet ef database update 执行它们。迁移文件要进仓库，手改数据库结构而不生成迁移，下一次迁移就会对不上。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `一个待办应用把任务存进 SQLite，重启不丢。`,
          `用 LINQ 写查询，EF Core 翻译成 SQL，分页与排序都在数据库里做。`,
          `改一个字段只生成一条 UPDATE，不用手写 SQL。`,
          `用迁移把开发库的结构同步到测试库与生产库。`
        ]},
        { t: `h2`, text: `演示：实体、上下文与一次保存` },
        { t: `p`, text: `两个类：TodoItem 是实体，TodoContext 持有 DbSet 并配置连接。文件顶部要加 using Microsoft.EntityFrameworkCore;，再引对应数据库提供程序的命名空间。OnConfiguring 里用 SQLite 文件，路径在当前目录。` },
        { t: `code`, lang: `csharp`, code: `public class TodoItem\n{\n    public int Id { get; set; }\n    public string Title { get; set; } = "";\n    public bool Done { get; set; }\n}\npublic class TodoContext : DbContext\n{\n    public DbSet<TodoItem> Todos => Set<TodoItem>();\n    protected override void OnConfiguring(DbContextOptionsBuilder o)\n        => o.UseSqlite("Data Source=todo.db");\n}` },
        { t: `p`, text: `这段只定义形状，不连库。DbSet 用表达式体包一层 Set<T>()，省掉一个字段；连接串写在 OnConfiguring 里只适合学习，真实项目用依赖注入传配置。` },
        { t: `p`, text: `用法是增、存、查三步：Add 只是挂到跟踪器，SaveChanges 才发 INSERT。` },
        { t: `code`, lang: `csharp`, code: `using var db = new TodoContext();\ndb.Database.EnsureCreated();\ndb.Todos.Add(new TodoItem { Title = "写周报" });\ndb.SaveChanges();\nvar open = db.Todos.Where(t => !t.Done).OrderBy(t => t.Id).ToList();\nConsole.WriteLine(open.Count);` },
        { t: `p`, text: `预期输出 1。Add 把实体标成 Added，SaveChanges 发 INSERT 并回填主键；查询那行翻译成带 WHERE 与 ORDER BY 的 SQL，ToList 触发执行。EnsureCreated 建表只适合试验；正式项目走迁移，否则切过去会冲突。本机无 .NET 运行时，输出按数据推得。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">查询翻译成 SQL，保存时比对快照</text><rect x="24" y="68" width="150" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="99" y="94" font-size="15" text-anchor="middle" fill="#1a2233">应用代码</text><text x="99" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">LINQ 查询</text><rect x="206" y="68" width="190" height="64" rx="11" fill="#2456b8"/><text x="301" y="94" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">DbContext</text><text x="301" y="118" font-size="14" text-anchor="middle" fill="#dce7f8">DbSet 加变更跟踪器</text><rect x="430" y="68" width="180" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="520" y="94" font-size="15" text-anchor="middle" fill="#1a2233">数据库</text><text x="520" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">SQLite 表</text><path d="M174 100H202" stroke="#2456b8" stroke-width="3"/><polygon points="206,100 196,94 196,106" fill="#2456b8"/><path d="M396 100H426" stroke="#2456b8" stroke-width="3"/><polygon points="430,100 420,94 420,106" fill="#2456b8"/><text x="320" y="152" font-size="14" text-anchor="middle" fill="#5c6a80">表达式树翻译成 SQL，结果行再物化成实体</text><rect x="120" y="176" width="400" height="80" rx="11" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="320" y="202" font-size="14" text-anchor="middle" fill="#1a2233">改属性只改内存里的快照</text><text x="320" y="226" font-size="14" text-anchor="middle" fill="#8a4308">SaveChanges 比对快照，一个事务提交</text><text x="320" y="250" font-size="14" text-anchor="middle" fill="#5c6a80">AsNoTracking 关掉跟踪，只读更快</text><text x="320" y="286" font-size="14" text-anchor="middle" fill="#5c6a80">迁移是模型与库结构之间的版本控制</text></svg>`, caption: `查询下推成 SQL，写入要等 SaveChanges 把改动一次提交。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `DbContext 当静态单例长期持有：跟踪器越积越大，还会返回过期对象；一次请求一个上下文。`,
          `循环里 SaveChanges：一条一条往返数据库，慢几个数量级；先 Add 完再一次保存。`,
          `查询里先 ToList 再 Where：过滤跑到内存，整表被拉回。`,
          `手改数据库结构不生成迁移：下一次迁移生成失败或悄悄丢字段。`,
          `生产用 EnsureCreated：不管迁移历史，之后切迁移会冲突。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `定义 Author 与 Book 两个实体（一对多），写 DbContext 与连接串。`,
          `生成一次迁移，打开生成的 Up 方法，说出它建了哪几张表、哪些外键。`,
          `写查询只取未完成的任务并按截止日期排序，再用 AsNoTracking 跑一次，比较跟踪器条目数。`,
          `给 Title 加唯一索引，插入重复值时捕获 DbUpdateException，打印内部错误信息。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：查询翻译成 SQL，改对象只改快照，SaveChanges 才落库；结构变化一律走迁移。` }
      ]
    },
    {
      id: `csm12`,
      title: `第 12 课 · 项目：控制台任务清单`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把前 11 课的类、record、接口、泛型、LINQ、委托、异步、文件与 EF Core 拼成一个能跑的 CLI，并给出可验收的命令与异常路径。` },
        { t: `h2`, text: `需求与架构` },
        { t: `p`, text: `做一个控制台任务清单 todo。命令四种：add（标题、优先级、截止日期）、list、done、remove。数据存 JSON，路径可由环境变量指定，默认 tasks.json。非法输入给中文提示、非零码退出，不抛堆栈。` },
        { t: `p`, text: `分四块：TaskItem 是 record，只管数据形状；ITaskStore 定义 All、Add、Complete、Remove 四个方法；JsonTaskStore 实现它，用 System.Text.Json 落盘；Program 只做解析与调用。四块像小馆：Program 是前台，ITaskStore 是传菜口，JsonTaskStore 是后厨，TaskItem 是菜名；换厨师不改菜单，测试用内存替身。` },
        { t: `ul`, items: [
          `每条任务有自增 Id、标题、优先级（低中高）、可空截止日期、完成状态。`,
          `重启程序后数据还在，同一标题允许重复但 Id 不同。`,
          `删除或完成不存在的 Id 要报错，退出码为 1，不能静默成功。`,
          `list 默认只列未完成项，按优先级从高到低、再按 Id 排序。`
        ]},
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">命令层只解析，存储层只管读写</text><rect x="24" y="70" width="150" height="70" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="99" y="96" font-size="15" text-anchor="middle" fill="#1a2233">Program</text><text x="99" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">解析 add / list</text><rect x="210" y="70" width="150" height="70" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="285" y="96" font-size="15" text-anchor="middle" fill="#1a2233">ITaskStore</text><text x="285" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">四个方法</text><rect x="396" y="70" width="150" height="70" rx="11" fill="#2456b8"/><text x="471" y="96" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">JsonTaskStore</text><text x="471" y="120" font-size="14" text-anchor="middle" fill="#dce7f8">读写 JSON</text><path d="M174 105H206" stroke="#2456b8" stroke-width="3"/><polygon points="210,105 200,99 200,111" fill="#2456b8"/><path d="M360 105H392" stroke="#2456b8" stroke-width="3"/><polygon points="396,105 386,99 386,111" fill="#2456b8"/><rect x="24" y="190" width="150" height="60" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="99" y="216" font-size="14" text-anchor="middle" fill="#1a2233">TaskItem 记录</text><text x="99" y="238" font-size="14" text-anchor="middle" fill="#5c6a80">只管形状</text><rect x="210" y="190" width="170" height="60" rx="11" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="295" y="216" font-size="14" text-anchor="middle" fill="#1a2233">验收：四条命令</text><text x="295" y="238" font-size="14" text-anchor="middle" fill="#8a4308">退出码 0 或 1</text><rect x="396" y="190" width="150" height="60" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="471" y="216" font-size="14" text-anchor="middle" fill="#1a2233">tasks.json</text><text x="471" y="238" font-size="14" text-anchor="middle" fill="#5c6a80">先写临时文件</text><path d="M99 144V186" stroke="#2456b8" stroke-width="2.5" stroke-dasharray="6 5"/><polygon points="99,190 93,180 105,180" fill="#2456b8"/><path d="M471 144V186" stroke="#2456b8" stroke-width="2.5" stroke-dasharray="6 5"/><polygon points="471,190 465,180 477,180" fill="#2456b8"/><text x="320" y="282" font-size="14" text-anchor="middle" fill="#5c6a80">换存储只改实现，命令层与模型一行不动</text></svg>`, caption: `命令层、契约、实现、模型四块分开，替换存储不影响命令。` },
        { t: `h2`, text: `关键代码：模型与存储` },
        { t: `p`, text: `模型用 record 加枚举，四个方法返回 Task，因为存取走异步 IO；Id 由存储层给。` },
        { t: `code`, lang: `csharp`, code: `public enum Priority { Low, Normal, High }\npublic record TaskItem(int Id, string Title, Priority Level, DateOnly? Due, bool Done);\npublic interface ITaskStore\n{\n    Task<IReadOnlyList<TaskItem>> AllAsync();\n    Task<TaskItem> AddAsync(string title, Priority level, DateOnly? due);\n    Task<bool> CompleteAsync(int id);\n    Task<bool> RemoveAsync(int id);\n}` },
        { t: `p`, text: `下面两段是同一个类里的方法，_path 由构造函数存入；文件不存在时返回空列表，这是首次运行的正常路径。` },
        { t: `code`, lang: `csharp`, code: `public async Task<IReadOnlyList<TaskItem>> AllAsync()\n{\n    if (!File.Exists(_path)) return Array.Empty<TaskItem>();\n    var json = await File.ReadAllTextAsync(_path);\n    return JsonSerializer.Deserialize<List<TaskItem>>(json) ?? new List<TaskItem>();\n}` },
        { t: `p`, text: `先写 .tmp 再替换，中途被杀也不会留下半个文件；JsonSerializer 能填 record 的 init 属性。` },
        { t: `code`, lang: `csharp`, code: `private async Task SaveAsync(List<TaskItem> items)\n{\n    var tmp = _path + ".tmp";\n    await File.WriteAllTextAsync(tmp, JsonSerializer.Serialize(items));\n    File.Move(tmp, _path, overwrite: true);\n}` },
        { t: `h2`, text: `关键代码：命令分派` },
        { t: `p`, text: `入口只做三件事：取存储、看参数、分派；参数不够先给用法，别让越界先炸。` },
        { t: `code`, lang: `csharp`, code: `var store = new JsonTaskStore("tasks.json");\nif (args.Length < 2) { Console.WriteLine("用法：add 标题 | list"); return; }\nswitch (args[0])\n{\n    case "add":\n        var item = await store.AddAsync(args[1], Priority.High, null);\n        Console.WriteLine("已添加 " + item.Id);\n        break;\n    case "list":\n        foreach (var t in await store.AllAsync()) Console.WriteLine(t.Id + " " + t.Title);\n        break;\n}` },
        { t: `h2`, text: `运行与验收` },
        { t: `code`, lang: `bash`, code: `dotnet new console -o Todo\ncd Todo\ndotnet run -- add "写周报"\ndotnet run -- list\ndotnet run -- done 1\ndotnet run -- remove 9` },
        { t: `p`, text: `.NET 8 自带的 System.Text.Json 不用额外装包。预期结果：add 输出 已添加 1；list 输出 1 写周报；done 1 输出 已完成 1；remove 9 输出 未找到 9，退出码为 1。本机无运行时，结果按代码路径推得。` },
        { t: `ul`, items: [
          `add 三种优先级各一条，list 按优先级排序。`,
          `截止日期写 2026-02-30 这种不存在的日期，程序提示非法，退出码 1。`,
          `把 tasks.json 改成坏 JSON，程序提示损坏，不覆盖原文件。`,
          `连续两次 add 后两条记录都在，JSON 能重新解析。`
        ]},
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `args 直接下标：少传参数抛 IndexOutOfRangeException，用户看到堆栈；先判长度。`,
          `File.WriteAllText 覆盖：写到一半崩溃留下坏文件，下次解析失败；改用临时文件。`,
          `反序列化拿到 null 不判：取 Count 就是 NullReferenceException。`,
          `日期用 DateTime.Parse 不指定区域：不同机器解析不同；用 DateOnly.TryParseExact。`,
          `异常全 catch 成失败：退出码仍是 0，脚本判断不了成败。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `加 edit 命令，能改标题与优先级，改完 list 能看到。`,
          `给 list 加 --all 与 --priority high，用 LINQ 组合筛选。`,
          `写三个测试：add 后数量加一、done 后状态变、remove 不存在返回 false。`,
          `把 JSON 存储换成 EF Core 加 SQLite，接口与命令层不改。`,
          `给所有命令加 --help，输出用法与示例。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：命令层只解析、存储层只管读写、模型只管形状，三层各自可测，项目才算完成。` }
      ]
    }
  ]
};
