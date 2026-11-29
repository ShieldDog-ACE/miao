/* 喵站 · Java 精通 正文分部 p1：第 1–6 课
 *
 * 导出 window.MIAO_JAVAX_P1 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 本机没有 Java 运行时，代码只按语法与逻辑自查，未执行。 */
window.MIAO_JAVAX_P1 = {
  chapters: [
    {
      id: `jx01`,
      title: `第 1 课 · JVM 内存：对象放在哪`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把对象、引用、类元数据分别安置到堆、栈、方法区，打开对象头看那 12 字节，再用 jmap 读一次分区。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `JVM 把内存划成职责不同的几块，像一间仓库：堆是货架区，new 出来的对象都摆架上；栈是每个线程的工作台，只放局部变量和调用现场；方法区是墙上的规格表，存类结构、常量池和静态字段；程序计数器是书签，记着下一条指令。` },
        { t: `p`, text: `关键区别在值和引用。int a = 3 的 3 直接放在局部变量表里；User u = new User() 先在堆上划地放对象，栈里的 u 只存门牌号。把 u 传给方法，传的是门牌号复印件：让 u 指向别人外面不受影响，顺着门牌号改字段外面看得见。` },
        { t: `p`, text: `对象头是对象开头的一段固定数据，64 位机器上通常 12 字节：前 8 字节是 Mark Word，记哈希码、分代年龄、锁状态；后 4 字节是类型指针，指向方法区里的类元数据，JVM 靠它知道按哪个类解释这块内存。` },
        { t: `p`, text: `堆再分新生代和老年代，新生代又分 Eden 和两块 Survivor。对象在 Eden 出生，第一次回收活下来的挪进 Survivor，年龄到阈值再晋升。这套分区直接决定下一课要讲的停顿长短。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `排查 OOM 先分清是堆满、元空间满还是栈太深，三者报错文案不同，处理也不同。`,
          `读 jstat 或 jmap 时知道 Eden、Survivor、Old 各占多少，判断是对象造得太快还是老年代漏了。`,
          `解释大对象当局部变量为什么安全：方法一返回就没人可达。`,
          `看懂逃逸分析后的小对象栈上分配：有些 new 根本没进堆，快照里找不到属正常。`
        ]},
        { t: `h2`, text: `演示 1 · 三种存放位置摆在一起` },
        { t: `p`, text: `下面这段把基本类型的值、对象引用和静态字段放在同一屏，代码没在本机运行。` },
        { t: `code`, lang: `java`, code: `public class Where {
    static int counter = 7;          // 方法区：随类一起加载
    public static void main(String[] args) {
        int n = 3;                   // 栈帧：局部变量表直接存 3
        int[] box = new int[2];      // 栈里存引用，数组本体在堆
        box[0] = n;
        System.out.println(counter + " " + box[0]);
    }
}` },
        { t: `p`, text: `counter 随类进方法区，n 和 box 这个引用躺在 main 的栈帧里，数组本体在堆。预期打印 7 3。把 box 传出去，那边改 box[0] 外面也变；把 n 传出去，改的只是复印件。` },
        { t: `h2`, text: `演示 2 · 用 jmap 读一次堆` },
        { t: `p`, text: `jmap 随 JDK 一起装，用进程号把堆分区和对象直方图打出来，输出按 JDK 17 描述。` },
        { t: `code`, lang: `bash`, code: `jps -l
jmap -heap 12345
jmap -histo:live 12345 | head -20` },
        { t: `p`, text: `jps -l 拿到 pid；jmap -heap 打 Eden、Survivor、Old 的容量与使用量；-histo:live 先触发一次 Full GC 再按类统计，排前面的往往是泄漏嫌疑。线上直接跑会停顿，先用 jcmd。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一块对象，三处地址</text><rect x="36" y="66" width="160" height="150" rx="12" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="116" y="90" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">线程栈</text><text x="116" y="112" font-size="14" text-anchor="middle" fill="#5c6a80">每个线程一份</text><text x="116" y="146" font-size="14" text-anchor="middle" fill="#1a2233">局部变量 u</text><text x="116" y="170" font-size="14" text-anchor="middle" fill="#8a4308">存的是地址</text><rect x="240" y="66" width="200" height="150" rx="12" fill="#2456b8"/><text x="340" y="90" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">堆</text><text x="340" y="114" font-size="14" text-anchor="middle" fill="#dce7f8">new User 对象本体</text><text x="340" y="142" font-size="14" text-anchor="middle" fill="#dce7f8">对象头 12 字节</text><text x="340" y="166" font-size="14" text-anchor="middle" fill="#dce7f8">Mark Word 8 字节</text><text x="340" y="190" font-size="14" text-anchor="middle" fill="#dce7f8">类型指针 4 字节</text><rect x="484" y="66" width="120" height="150" rx="12" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="544" y="90" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">方法区</text><text x="544" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">类元数据</text><text x="544" y="144" font-size="14" text-anchor="middle" fill="#5c6a80">常量池</text><text x="544" y="170" font-size="14" text-anchor="middle" fill="#5c6a80">静态字段</text><path d="M200 152H236" stroke="#2456b8" stroke-width="3"/><polygon points="238,152 228,146 228,158" fill="#2456b8"/><path d="M444 142H480" stroke="#2456b8" stroke-width="2.5" stroke-dasharray="6 5"/><polygon points="482,142 472,136 472,148" fill="#2456b8"/><text x="320" y="246" font-size="14" text-anchor="middle" fill="#5c6a80">栈里只放门牌号；对象本体和对象头都在堆上</text><text x="320" y="272" font-size="14" text-anchor="middle" fill="#8a4308">类型指针指回方法区，JVM 靠它知道按哪个类解释这块内存</text></svg>`, caption: `引用在栈、对象在堆、类在方法区，三处靠地址串起来。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把对象和引用混成一件事，说「把对象传给方法」。传的永远是值或引用。`,
          `以为方法区在堆里。JDK 8 后类元数据进了元空间，报错写 Metaspace 而不是 Java heap space。`,
          `只看堆总量不看分区。老年代缓慢上涨说明有对象被长期持有，调大堆只把崩溃往后推。`,
          `线上直接跑 jmap -histo:live。它触发一次 Full GC，接口延迟当场抖一下。`,
          `忽略对象头开销。一百万个只含一个 int 的对象，光对象头就吃掉十几兆。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `造一百万个只含一个 int 的对象放进 ArrayList，用 jmap -histo 看它排第几、平均多少字节，再和手算值比。`,
          `把同一对象分别交给局部变量和静态字段，在方法返回前后各打一次 -histo，说明实例数为什么只减一次。`,
          `造一个 OOM：不断往静态 Map 塞对象，分别用 -Xmx64m 和不设上限跑，抄下两次报错第一行。`,
          `画一张自己项目启动后的内存分区草图，标出哪些数据在栈、哪些在堆、哪些在方法区。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：对象本体住堆，变量里存门牌号，对象头记着我是谁、现在什么状态。` }
      ]
    },
    {
      id: `jx02`,
      title: `第 2 课 · 垃圾回收：分代与停顿`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：从「哪些对象算垃圾」讲到分代回收为什么能缩短停顿，再认识几种收集器的取舍，最后读一份 GC 日志。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `判定垃圾不用引用计数，用可达性分析：从一组 GC Roots 出发，像探照灯一样顺着引用链照过去，照不到的对象就可以回收。两个对象互相引用、但整体谁都到不了，照样一起被收掉。` },
        { t: `p`, text: `分代假设只有一句：绝大多数对象朝生夕死，极少数活得很久。于是把堆切成新生代和老年代，新生代小、回收勤、每次只扫一小片，停顿就短。新生代用复制算法：Eden 加两块 Survivor，活下来的整体搬到空的 Survivor，其余整片清掉，代价只和存活数有关。` },
        { t: `p`, text: `收集器是在吞吐和停顿之间选边。Serial 单线程，小堆够用；Parallel 多线程扫，吞吐高但停顿随堆涨；CMS 并发标记，尽量不停，代价是碎片；G1 把堆切成等大的 Region，能设目标停顿；ZGC 靠染色指针把停顿压到毫秒级，代价是更多内存。` },
        { t: `p`, text: `一次新生代回收通常是复制：Eden 和 From 里活的对象进 To，年龄加一，到阈值晋升老年代。老年代满了才触发 Full GC。日志里该看每次停了多久、回收后还剩多少，而不是只数次数。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `服务偶发卡顿，能从日志里分清是 Minor GC 太频繁，还是 Full GC 一次就停了八百毫秒。`,
          `定堆大小时能估算每秒产生多少对象、新生代多久填满，而不是拍脑袋给 8G。`,
          `看到老年代回收后占用不降，判断是内存泄漏而不是堆不够，直接去抓快照。`,
          `选收集器有依据：低延迟接口用 G1 或 ZGC，批处理跑分用 Parallel。`
        ]},
        { t: `h2`, text: `演示 1 · 打开 GC 日志` },
        { t: `p`, text: `JDK 9 之后统一用 -Xlog 系列参数，老的 -XX:+PrintGCDetails 已经废弃。下面一条负责记录，一条负责筛选。` },
        { t: `code`, lang: `bash`, code: `java -Xms512m -Xmx512m \\
  -Xlog:gc*:file=gc.log:time,uptime:filecount=3,filesize=20m \\
  -jar app.jar
grep "Pause" gc.log | tail -20` },
        { t: `p`, text: `第一条把每次 GC 的时间、停顿、前后占用写进滚动文件，最多三个、每个二十兆；第二条只挑停顿行。预期看到 Pause Young 条目，后面跟 12M->3M(64M)：左回收前、右回收后、括号里总容量。` },
        { t: `h2`, text: `演示 2 · 制造短命对象` },
        { t: `p`, text: `这段每轮新建一个立刻丢弃的字符串，是最典型的新生代压力。代码没在本机运行，预期输出是累加后的长度和。` },
        { t: `code`, lang: `java`, code: `public class Churn {
    public static void main(String[] args) {
        long sum = 0;
        for (int i = 0; i < 5000000; i++) {
            String s = "v" + i;      // 每轮一个新串，马上变垃圾
            sum += s.length();
        }
        System.out.println(sum);
    }
}` },
        { t: `p`, text: `用 -Xmn32m 跑，Eden 很快填满，Young 条目密集成串，但每次存活极少、停得短。改成往静态 List 里 add，存活对象变多，很快能看到老年代上涨和 Full GC。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">新生代搬一次，老年代熬很多次</text><rect x="36" y="78" width="150" height="58" rx="10" fill="#2456b8"/><text x="111" y="102" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">Eden</text><text x="111" y="124" font-size="14" text-anchor="middle" fill="#dce7f8">新对象出生地</text><rect x="206" y="78" width="100" height="58" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="256" y="102" font-size="15" text-anchor="middle" fill="#1a2233">S0</text><text x="256" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">幸存区</text><rect x="326" y="78" width="100" height="58" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="376" y="102" font-size="15" text-anchor="middle" fill="#1a2233">S1</text><text x="376" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">幸存区</text><rect x="456" y="78" width="148" height="58" rx="10" fill="#8a4308"/><text x="530" y="102" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">老年代</text><text x="530" y="124" font-size="14" text-anchor="middle" fill="#f6e2cf">活得久的归宿</text><path d="M186 116H202" stroke="#2456b8" stroke-width="3"/><polygon points="204,116 194,110 194,122" fill="#2456b8"/><path d="M306 116H322" stroke="#2456b8" stroke-width="2.5" stroke-dasharray="6 5"/><polygon points="324,116 314,110 314,122" fill="#2456b8"/><path d="M426 116H452" stroke="#8a4308" stroke-width="3"/><polygon points="454,116 444,110 444,122" fill="#8a4308"/><text x="320" y="172" font-size="14" text-anchor="middle" fill="#5c6a80">存活对象整体复制到空的那块 Survivor，其余整片清掉</text><text x="320" y="204" font-size="14" text-anchor="middle" fill="#8a4308">每熬过一次回收年龄加一，到阈值晋升老年代</text><text x="320" y="240" font-size="14" text-anchor="middle" fill="#5c6a80">新生代小、回收勤，所以每次停顿短</text><text x="320" y="270" font-size="14" text-anchor="middle" fill="#5c6a80">老年代大、回收少，一次 Full GC 就是一次长停顿</text></svg>`, caption: `复制算法只看存活数：活下来的搬走，剩下的整片扔。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把 System.gc() 当清理手段。它只是建议，线上还可能被 -XX:+DisableExplicitGC 忽略。`,
          `以为调大堆能治卡顿。堆越大，一次 Full GC 扫得越久，停顿反而更长。`,
          `只看次数不看停顿分布。一百次 5 毫秒，远好过一次 900 毫秒。`,
          `新生代给得太小，对象没熬过一轮就被塞进老年代，老年代提前满。`,
          `用 finalize 兜底释放资源。时机不确定，JDK 9 起已废弃，改用 try-with-resources。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `用 -Xlog:gc 跑一段制造短命对象的循环，数出 Minor GC 次数；再把 -Xmn 减半，比较变化并解释。`,
          `写一个把对象持续放进静态 List 的程序，跑到 OOM，从日志里找 Full GC 前后老年代占用不降的证据。`,
          `同一份代码分别用 Serial、G1、ZGC 跑，记录平均停顿，做一张三行对比表。`,
          `给一个每秒创建十万个对象的接口估新生代大小，写出过程：单对象字节数乘速率乘期望存活时间。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：垃圾靠可达性找，新生代靠复制搬；停顿长短由一次要扫多大一片决定。` }
      ]
    },
    {
      id: `jx03`,
      title: `第 3 课 · 并发：线程池的参数`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把 corePoolSize、maximumPoolSize、队列、拒绝策略这四个参数的执行顺序讲清，再用一次压测看出队列长度怎样把任务拖成超时。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `线程池本质是任务缓冲区加一组工人。提交任务时先看线程数够不够 core，不够就新建；够了就进队列；队列满了才扩到 max；max 也满了才交给拒绝策略。反直觉的是队列比 max 先用上，无界队列会让 max 永远不生效。` },
        { t: `p`, text: `拿餐厅取号打比方：core 是常驻厨师，队列是候餐区的椅子，max 是忙时临时加的灶台，拒绝策略是客满时门口那句话。椅子一百把、灶台只加两个，高峰时所有人都在排队等椅子，加灶形同虚设。newFixedThreadPool 用的就是无界队列。` },
        { t: `p`, text: `拒绝策略有四种：AbortPolicy 抛 RejectedExecutionException；CallerRunsPolicy 让提交线程自己跑，形成背压；DiscardPolicy 静默丢；DiscardOldestPolicy 丢最老的。最危险的是静默丢，任务没了日志也没一行。` },
        { t: `p`, text: `线程数怎么定：CPU 密集型取核数加一，IO 密集型按核数乘「1 加等待时间比计算时间」估，再用压测校正。线程不是越多越好，每次切换要存寄存器，每个线程栈默认 1M，一千个线程光栈就一G。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `接口高峰不再无限堆积，队列一满就明确报错或降级，而不是拖到全部超时。`,
          `给每个业务单独一个池，慢任务不会把快任务的线程占光。`,
          `看得见线程数、活跃数、队列长度三个指标，扩容有依据而不是凭感觉。`,
          `关机时能优雅停：先停止收新任务，再等存量跑完。`
        ]},
        { t: `h2`, text: `演示 1 · 参数决定第几个任务被拒` },
        { t: `p`, text: `下面这个池：核心 2、上限 4、队列容量 2，拒绝策略用默认的抛异常。代码没在本机运行，预期输出按下面说明推。` },
        { t: `code`, lang: `java`, code: `ThreadPoolExecutor pool = new ThreadPoolExecutor(
    2, 4, 60L, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(2),
    new ThreadPoolExecutor.AbortPolicy());
for (int i = 0; i < 7; i++) {
    int id = i;
    pool.execute(() -> System.out.println("task " + id));
}
pool.shutdown();` },
        { t: `p`, text: `前两个任务各占一个核心线程；第三、四个进队列；第五、六个把线程扩到 4；第七个队列满、线程也满，execute 当场抛 RejectedExecutionException。预期四行 task 加一段异常栈。把队列换成不传容量的 LinkedBlockingQueue，第七个任务会静静排队，问题就这样被藏起来。` },
        { t: `h2`, text: `演示 2 · 压测看排队` },
        { t: `p`, text: `用 wrk 压一个会阻塞的小接口，重点不是 QPS，而是延迟分布和池内指标。` },
        { t: `code`, lang: `bash`, code: `wrk -t2 -c20 -d30s --latency http://localhost:8080/api/slow
# 同时看池子：活跃线程、队列长度
curl -s localhost:8080/actuator/metrics/executor.queue.size` },
        { t: `p`, text: `若活跃线程一直贴着 core、队列长度持续上涨，瓶颈在排队而不在 CPU，这时候调 max 没用。把队列改小、core 调到与核数匹配再压一次，P99 应该下降；不降就去查下游依赖，别在池参数上反复试。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">提交一个任务，它只会走其中一条路</text><rect x="36" y="86" width="104" height="76" rx="10" fill="#2456b8"/><text x="88" y="114" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">提交任务</text><text x="88" y="138" font-size="14" text-anchor="middle" fill="#dce7f8">execute</text><rect x="160" y="86" width="104" height="76" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="212" y="110" font-size="14" text-anchor="middle" fill="#1a2233">core 未满</text><text x="212" y="134" font-size="14" text-anchor="middle" fill="#5c6a80">新建线程</text><rect x="284" y="86" width="104" height="76" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="336" y="110" font-size="14" text-anchor="middle" fill="#1a2233">否则</text><text x="336" y="134" font-size="14" text-anchor="middle" fill="#5c6a80">进队列排队</text><rect x="408" y="86" width="104" height="76" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="460" y="110" font-size="14" text-anchor="middle" fill="#1a2233">队列满</text><text x="460" y="134" font-size="14" text-anchor="middle" fill="#5c6a80">扩到 max</text><rect x="532" y="86" width="72" height="76" rx="10" fill="#8a4308"/><text x="568" y="110" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">仍满</text><text x="568" y="134" font-size="14" text-anchor="middle" fill="#f6e2cf">拒绝</text><path d="M140 124H156M264 124H280M388 124H404M512 124H528" stroke="#2456b8" stroke-width="3"/><polygon points="158,124 148,118 148,130" fill="#2456b8"/><polygon points="282,124 272,118 272,130" fill="#2456b8"/><polygon points="406,124 396,118 396,130" fill="#2456b8"/><polygon points="530,124 520,118 520,130" fill="#8a4308"/><text x="320" y="196" font-size="14" text-anchor="middle" fill="#8a4308">队列比 max 先用上，无界队列让上限永远轮不到</text><text x="320" y="226" font-size="14" text-anchor="middle" fill="#5c6a80">拒绝策略必须留日志，静默丢是最坏的默认</text><text x="320" y="256" font-size="14" text-anchor="middle" fill="#5c6a80">线程数按核数与等待比估，再用压测校正</text></svg>`, caption: `先 core、再队列、后 max、最后拒绝，四道门按这个次序过一次。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `直接用 Executors.newFixedThreadPool。它内部是无界队列，任务堆到内存撑爆才报 OOM。`,
          `max 设得很大但队列无界。按执行顺序，max 根本轮不到。`,
          `拒绝策略选 DiscardPolicy。任务丢了连一行日志都没有，对账时才发现少单。`,
          `线程池用完不 shutdown。应用停不下来，测试进程也退不掉。`,
          `在池里再提交任务并同步等结果。线程全被占住互相等，直接死锁。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把演示 1 的队列容量依次改成 0、2、10，记录每种情况下第几个任务被拒，画一张表。`,
          `写一个自定义拒绝策略：打印队列长度和活跃线程数，再把任务交给调用线程跑，压测看 P99。`,
          `给一个 IO 密集型任务按公式估线程数，再用压测找实际最优值，写出两者差多少、差在哪。`,
          `把两个业务共用的池拆成两个，各配独立队列与拒绝策略，说明拆分后哪类故障被隔离了。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：先 core 再队列再 max 最后拒绝；队列一长，max 就是摆设。` }
      ]
    },
    {
      id: `jx04`,
      title: `第 4 课 · 并发：CAS`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看懂比较并交换这一条 CPU 指令怎样替代锁，认出 ABA 这个陷阱，并知道 synchronized 从偏向锁到重量级锁的升级路径。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `CAS 是一条原子指令：compareAndSwap(地址, 期望旧值, 新值)。内存里的值还等于期望值就换成新值并成功，否则什么都不做。比对和写入由硬件保证不被打断，不用加锁。AtomicInteger 在循环里反复 CAS，失败重读再试，这叫自旋。` },
        { t: `p`, text: `拿共享储物柜打比方：柜门写着「里面是 3 号包」。你要换成 5 号，先确认门上还是 3 号，是才换。两人同时来只有一个成功，另一个看到数字变了就退回去重来。加锁像把整个柜子锁上慢慢换，CAS 像盯着那一格快速比对。` },
        { t: `p`, text: `ABA 是盲点：值从 A 换成 B 又换回 A，你再比对仍然相等，写入成功，可中间状态变过。办法是加版本号，AtomicStampedReference 每次改动把 stamp 加一，值和版本一起比。` },
        { t: `p`, text: `synchronized 的优化路径是锁升级：无竞争时是偏向锁，把线程 ID 写进 Mark Word；第二个线程来了就撤销偏向、升为轻量级锁，靠 CAS 抢；自旋失败再膨胀成重量级锁。JDK 15 后偏向锁已废弃，只剩轻量到重量级。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `计数、限流这类热点字段用原子类替代 synchronized，读多写少时开销更低。`,
          `LongAdder 把热点拆成多个格子，高并发下比 AtomicLong 快。`,
          `排查「加了判断还是超卖」时，先想到判断和修改不是一步，中间被插了队。`,
          `看 Mark Word 的锁标志位，能判断当前对象处在哪种锁状态。`
        ]},
        { t: `h2`, text: `演示 1 · 无锁计数器` },
        { t: `p`, text: `这段就是 CAS 的标准写法：读旧值、算新值、比对写回，失败重来。代码没在本机运行，单线程调一千次 inc，get 应返回 1000。` },
        { t: `code`, lang: `java`, code: `public class Counter {
    private final AtomicInteger value = new AtomicInteger(0);
    public void inc() {
        int old;
        do {
            old = value.get();
        } while (!value.compareAndSet(old, old + 1));
    }
    public int get() { return value.get(); }
}` },
        { t: `p`, text: `多线程同时 inc 不会丢更新，因为每一轮只有一个人能比对成功，输的人重读后拿新值再算。循环体里只有读和算，没有耗时操作——这是自旋能成立的前提；一旦塞进数据库调用，重试会把耗时成倍放大。` },
        { t: `h2`, text: `演示 2 · 值回到原样，版本回不去` },
        { t: `p`, text: `下面这段把 100 换成 50、再换回 100，最后拿最早读到的 stamp 去写 200。` },
        { t: `code`, lang: `java`, code: `AtomicStampedReference<Integer> ref =
        new AtomicStampedReference<>(100, 0);
int s = ref.getStamp();
ref.compareAndSet(100, 50, s, s + 1);
ref.compareAndSet(50, 100, s + 1, s + 2);
ref.compareAndSet(100, 200, s, s + 1);   // 拿旧版本，失败
System.out.println(ref.getReference() + " @" + ref.getStamp());` },
        { t: `p`, text: `前两次把值换出去又换回来，表面还是 100，stamp 已从 0 走到 2；第三次拿旧 stamp 0 去换，被拒。预期输出 100 @2。换成 AtomicReference，第三次会写入 200，这就是 ABA 的后果。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">CAS 一轮：读、比、写，一次做完</text><rect x="36" y="74" width="140" height="60" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="106" y="98" font-size="15" text-anchor="middle" fill="#1a2233">内存里的值</text><text x="106" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">当前是 3</text><rect x="216" y="74" width="140" height="60" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="286" y="98" font-size="15" text-anchor="middle" fill="#1a2233">读进寄存器</text><text x="286" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">旧值 3</text><rect x="396" y="74" width="204" height="60" rx="10" fill="#2456b8"/><text x="498" y="98" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">比对并写入</text><text x="498" y="120" font-size="14" text-anchor="middle" fill="#dce7f8">仍是 3 才写 5</text><path d="M176 104H212" stroke="#2456b8" stroke-width="3"/><polygon points="214,104 204,98 204,110" fill="#2456b8"/><path d="M356 104H392" stroke="#2456b8" stroke-width="3"/><polygon points="394,104 384,98 384,110" fill="#2456b8"/><rect x="236" y="188" width="150" height="56" rx="10" fill="#ffffff" stroke="#2e7d4f" stroke-width="2"/><text x="311" y="212" font-size="14" text-anchor="middle" fill="#1a2233">成功：返回 true</text><text x="311" y="234" font-size="14" text-anchor="middle" fill="#2e7d4f">写入新值 5</text><rect x="416" y="188" width="180" height="56" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="506" y="212" font-size="14" text-anchor="middle" fill="#1a2233">失败：返回 false</text><text x="506" y="234" font-size="14" text-anchor="middle" fill="#8a4308">重读旧值再自旋</text><path d="M498 138V184" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="6 5"/><polygon points="498,186 492,176 504,176" fill="#8a4308"/><text x="320" y="278" font-size="14" text-anchor="middle" fill="#8a4308">ABA：值回到 3 但历史变了，要靠 stamp 版本号认出来</text></svg>`, caption: `比对与写入是一条指令；失败不自锁，只是重读再试。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把「先判断再修改」当原子。if (x == 1) x = 2 中间可能被插队。`,
          `高竞争下用 AtomicLong。自旋失败率高，换 LongAdder 更快。`,
          `忽略 ABA。值回原样但语义变了的场景必须带版本号。`,
          `以为 synchronized 一定慢。无竞争时它只改几个标志位。`,
          `在 CAS 循环里做耗时操作。重试会成倍放大耗时，循环体只放读和算。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `用 AtomicInteger 写计数器，八个线程各加十万次，验证结果恰好八十万；换成普通 int，看少了多少。`,
          `复现演示 2：先用 AtomicReference 看它成功，再换 AtomicStampedReference 看它失败，写下输出。`,
          `实现基于 CAS 的自旋锁，两个线程各加一千万次，测吞吐并与 synchronized 版比。`,
          `两线程竞争同一个 synchronized 方法，竞争时打一次 jstack，找出 BLOCKED 的线程。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：CAS 是确认没变才改的一条指令；值可能回到原样，所以要拿版本号认历史。` }
      ]
    },
    {
      id: `jx05`,
      title: `第 5 课 · Spring Boot：依赖注入`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：说清 Spring 容器怎样从「我要什么」走到「给你一个现成对象」，Bean 从创建到销毁经过哪几步，以及为什么构造器注入比字段注入可靠。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `依赖注入解决的是谁来 new。不用容器时，Service 里自己 new Repository，Repository 又要 new DataSource，一层层往下传，测试想换假实现得改代码。容器把这活接过来：你只声明需要什么，启动时它按类型找到匹配的 Bean 塞进构造器。` },
        { t: `p`, text: `拿开餐厅打比方：每桌不需要自己种菜。厨房统一采购、备料、配送，服务员说「三号桌要一份」，菜就到位。容器就是中央厨房，Bean 定义是菜单，依赖是配料表，启动时的实例化就是备料。` },
        { t: `p`, text: `Bean 的一生有固定几步：读定义、实例化、属性填充、Aware 回调、前置处理、初始化方法、后置处理、投入使用、关闭时销毁。最有用的点是：事务、缓存、异步这些代理都在后置处理阶段才织入。` },
        { t: `p`, text: `注入方式有三种。字段注入写起来最短，但对象能被绕过容器 new 出来、依赖藏起来；setter 注入适合可选依赖；构造器注入把依赖写成 final 字段，缺一个就编译不过，测试直接传假对象，是官方推荐。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `换一个数据库实现只改一处 @Bean 或配置，业务代码一行不动。`,
          `单元测试里直接 new Service(假仓库)，不用启动整个容器。`,
          `需要事务或缓存时，知道拿到的必须是代理对象，private 方法和类内自调用不走代理。`,
          `启动慢时能按生命周期定位：是哪个 @PostConstruct 里在连远程。`
        ]},
        { t: `h2`, text: `演示 1 · 构造器注入` },
        { t: `p`, text: `只有一个构造器时 @Autowired 可以省略，Spring 4.3 起会自动选它。代码没在本机运行，它验证的是依赖在编译期就固定，不靠反射后期塞。` },
        { t: `code`, lang: `java`, code: `@Service
public class OrderService {
    private final OrderRepository repo;
    private final PayClient pay;
    public OrderService(OrderRepository repo, PayClient pay) {
        this.repo = repo;
        this.pay = pay;
    }
    public String place(long id) {
        return pay.charge(repo.find(id).total());
    }
}` },
        { t: `p`, text: `两个依赖都是 final，谁想偷偷 new 一个 OrderService 就必须把依赖备齐，测试里传假对象即可。字段注入做不到：反射能塞值，也能在没塞时留下一个 null。` },
        { t: `h2`, text: `演示 2 · 生命周期钩子` },
        { t: `p`, text: `把耗时初始化放在 @PostConstruct，比放构造器安全——构造器执行时依赖还没填完，字段可能是 null。` },
        { t: `code`, lang: `java`, code: `@Component
public class WarmUp {
    @PostConstruct
    public void init() {
        System.out.println("bean 就绪，开始预热");
    }
    @PreDestroy
    public void close() {
        System.out.println("容器关闭，释放连接");
    }
}` },
        { t: `p`, text: `启动日志里 init 打印在所有依赖注入完成之后、Bean 对外可用之前；关闭时 close 在销毁阶段打印。预期两行，顺序与上面一致。把建连接池的代码放这里，启动失败能一眼定位到是哪个 Bean 卡住。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><rect x="16" y="16" width="608" height="288" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一个 Bean 从出生到销毁</text><rect x="36" y="62" width="250" height="40" rx="8" fill="#2456b8"/><text x="161" y="88" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">1 实例化：调构造器</text><text x="304" y="88" font-size="14" fill="#5c6a80">此时依赖字段还是 null</text><rect x="36" y="112" width="250" height="40" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="161" y="138" font-size="15" text-anchor="middle" fill="#1a2233">2 属性填充：注入依赖</text><text x="304" y="138" font-size="14" fill="#5c6a80">构造器注入在这之前已完成</text><rect x="36" y="162" width="250" height="40" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="161" y="188" font-size="15" text-anchor="middle" fill="#1a2233">3 初始化：@PostConstruct</text><text x="304" y="188" font-size="14" fill="#5c6a80">适合预热、建连接池</text><rect x="36" y="212" width="250" height="40" rx="8" fill="#8a4308"/><text x="161" y="238" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">4 后置处理：织入代理</text><text x="304" y="238" font-size="14" fill="#8a4308">事务、缓存、异步在这里生效</text><rect x="36" y="262" width="250" height="40" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="161" y="288" font-size="15" text-anchor="middle" fill="#1a2233">5 使用，关闭时销毁</text><text x="304" y="288" font-size="14" fill="#5c6a80">容器按依赖逆序释放</text><path d="M161 102V108M161 152V158M161 202V208M161 252V258" stroke="#2456b8" stroke-width="2.5"/><polygon points="161,110 155,100 167,100" fill="#2456b8"/><polygon points="161,160 155,150 167,150" fill="#2456b8"/><polygon points="161,210 155,200 167,200" fill="#8a4308"/><polygon points="161,260 155,250 167,250" fill="#2456b8"/></svg>`, caption: `代理在第四步才出现，所以前面的初始化里写事务注解也不会生效。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `字段注入写惯了，测试只能起容器或反射塞值，跑一个单元测试要五秒。`,
          `在 @PostConstruct 里做远程调用。一个依赖慢，整个应用启动卡住。`,
          `两个同类型 Bean 不指定名字。启动直接报 NoUniqueBeanDefinitionException。`,
          `以为 private 方法加 @Transactional 也生效。代理拦不到，事务悄悄没有。`,
          `在构造器里调用依赖的方法。这时依赖字段可能还没赋值，空指针。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把一段字段注入的 Service 改成构造器注入，字段加 final，写出改造后测试代码少了几行。`,
          `定义两个同类型 Bean，用 @Qualifier 指定一个，再故意不指定跑一次，把报错原文抄下来。`,
          `在 @PostConstruct 里打印当前 Bean 名字和依赖是否为空，验证注入发生在它之前。`,
          `给一个 Service 加 @Transactional，分别从外部调用和类内自调用各触发一次，用日志证明哪次没有事务。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：容器负责 new 和装配；构造器注入把依赖写死成 final，代理只在后置处理之后才存在。` }
      ]
    },
    {
      id: `jx06`,
      title: `第 6 课 · Spring MVC：参数校验`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把一次请求从 URL 到方法参数的路径走通，用 DTO 加校验注解把脏输入挡在业务层之外，再用统一异常处理把错误变成固定形状的响应。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `Spring MVC 的入口是 DispatcherServlet：按路径在 HandlerMapping 里找到方法，再把 HTTP 参数按名字和类型绑到方法参数上，执行完由消息转换器写成 JSON。` },
        { t: `p`, text: `参数绑定像快递分拣，地址对得上格子才放得进去。写法有两种：每个字段一个 @RequestParam，或者用一个 DTO 接整段 JSON。DTO 的好处是校验跟着对象走：字段上写 @NotBlank、@Min、@Pattern，参数前加 @Valid，失败就不进方法体，直接抛 MethodArgumentNotValidException。` },
        { t: `p`, text: `校验分两层。第一层是格式：非空、长度、范围、正则，注解能覆盖。第二层是业务：用户存不存在、库存够不够，注解管不了，要在 Service 里查完再抛业务异常。两层都做完，Controller 里就不该有判空的 if。` },
        { t: `p`, text: `统一异常用 @RestControllerAdvice 加 @ExceptionHandler，把校验、业务、兜底三类异常映射成固定结构：code、message、字段错误表。前端只认这一份。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `新增接口只写 DTO 和方法签名，校验规则全在 DTO，Controller 十行以内。`,
          `前端拿到的错误能落到具体字段，表单直接高亮那一格。`,
          `业务异常和参数异常用不同 code，前端能区分改输入还是提示用户。`,
          `抓包看到 400 时，日志里有完整字段路径，不用猜哪个参数错了。`
        ]},
        { t: `h2`, text: `演示 1 · DTO 上挂校验` },
        { t: `p`, text: `record 上的注解写在组件位置，Spring 6 能读到；挂了 @Valid，任一条不满足，方法体不执行。` },
        { t: `code`, lang: `java`, code: `public record CreateOrder(
        @NotNull Long userId,
        @Min(1) @Max(99) int quantity,
        @NotBlank @Size(max = 200) String remark) {}

@PostMapping("/orders")
public Long create(@Valid @RequestBody CreateOrder body) {
    return orderService.create(body);
}` },
        { t: `p`, text: `quantity 传 0 时预期返回 400，响应里带字段名 quantity 和「最小不能小于 1」。只在 DTO 字段写注解、参数前漏了 @Valid，校验一条都不跑。` },
        { t: `h2`, text: `演示 2 · 把异常翻成固定形状` },
        { t: `p`, text: `这段把 Spring 的校验异常翻成自己的结构，fields 的键是字段名、值是注解上的 message。` },
        { t: `code`, lang: `java`, code: `@RestControllerAdvice
public class ApiErrors {
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public Map<String, Object> onInvalid(
            MethodArgumentNotValidException e) {
        Map<String, String> fields = new HashMap<>();
        e.getBindingResult().getFieldErrors()
            .forEach(f -> fields.put(f.getField(), f.getDefaultMessage()));
        return Map.of("code", 40001, "message", "参数不合法",
                "fields", fields);
    }
}` },
        { t: `p`, text: `预期响应是 {"code":40001,"message":"参数不合法","fields":{"quantity":"最小不能小于 1"}}。前端按 fields 的键给输入框标红，不用解析笼统的「请求失败」。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一次请求的四道关</text><rect x="36" y="62" width="290" height="42" rx="8" fill="#2456b8"/><text x="181" y="89" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">HTTP 请求 → DispatcherServlet</text><text x="344" y="89" font-size="14" fill="#5c6a80">按路径找方法，不写 if 分发</text><rect x="36" y="120" width="290" height="42" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="181" y="147" font-size="15" text-anchor="middle" fill="#1a2233">参数绑定 + @Valid 校验</text><text x="344" y="147" font-size="14" fill="#5c6a80">不通过就不进方法体</text><rect x="36" y="178" width="290" height="42" rx="8" fill="#8a4308"/><text x="181" y="205" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">失败 → 统一异常 → 400</text><text x="344" y="205" font-size="14" fill="#8a4308">字段名加规则，前端可高亮</text><rect x="36" y="236" width="290" height="42" rx="8" fill="#ffffff" stroke="#2e7d4f" stroke-width="2"/><text x="181" y="263" font-size="15" text-anchor="middle" fill="#1a2233">通过 → Controller → Service</text><text x="344" y="263" font-size="14" fill="#2e7d4f">只转发，业务判断留在 Service</text><path d="M181 104V114M181 162V172M181 220V230" stroke="#2456b8" stroke-width="2.5"/><polygon points="181,116 175,106 187,106" fill="#2456b8"/><polygon points="181,174 175,164 187,164" fill="#2456b8"/><polygon points="181,232 175,222 187,222" fill="#8a4308"/></svg>`, caption: `格式校验在第二关拦，业务校验在最后一关拦，两者不能互相替代。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `DTO 写了注解但参数前忘了 @Valid。校验一条不跑，脏数据直接进 Service。`,
          `把业务校验塞进注解。查库才知道的规则做不成注解，最后 Controller 里一堆 if。`,
          `统一异常只兜 Exception。校验异常被更具体的处理器抢走，形状不一致。`,
          `把异常栈返回前端。泄露细节，前端也没法按字段提示。`,
          `用 Map 接 JSON 再手动取字段。类型靠运行时转，字段改名编译器不管。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个带三个字段的 DTO，分别用 @NotBlank、@Email、@Min 约束，构造五次非法请求，抄下每次返回的 fields。`,
          `加一个「库存不足」业务异常和处理器，响应带 code 与剩余库存，和参数错误区分开。`,
          `把某个接口的散装 @RequestParam 改成 DTO，比较改造前后 Controller 的行数。`,
          `故意去掉 @Valid 跑同样的非法请求，说明它为什么一路穿到 Service。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：格式校验写在 DTO 上，业务校验留在 Service；错误形状只定义一次，前端只认一份。` }
      ]
    }
  ]
};
