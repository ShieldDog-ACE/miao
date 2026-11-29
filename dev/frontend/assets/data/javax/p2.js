/* 喵站 · Java 精通 正文分部 p2：第 7–12 课
 *
 * 导出 window.MIAO_JAVAX_P2 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 本机没有 Java 运行时，代码只按语法与逻辑自查，未执行。 */
window.MIAO_JAVAX_P2 = {
  chapters: [
    {
      id: `jx07`,
      title: `第 7 课 · 数据访问：事务`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把一次请求里连接从哪来、事务从哪开始到哪结束、隔离级别管住什么、异常怎样触发回滚这四件事串起来。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `每次查库都新建一条连接，握手、认证、发语句，光和数据库打招呼就要几毫秒。连接池预先把若干条连接养着，借出去、还回来，下次接着用。类比共享单车停车桩：桩位固定，骑走再还，不用每次造一辆车；桩满了就得排队，maxPoolSize 就是桩位数。` },
        { t: `p`, text: `事务的本质是把几条语句绑成一个整体，要么全提交、要么全回滚。它靠连接上的自动提交开关实现：关掉 autocommit，执行若干条，最后 commit 或 rollback。所以事务边界跟连接绑定——同一个事务里的所有语句必须走同一条连接，换一条就是另一个事务。` },
        { t: `p`, text: `@Transactional 在 Spring 里靠代理实现：调用方拿到代理对象，它在方法前后开事务、提交或回滚。两个坑由此而来：类内自调用走的是 this，不经过代理，事务不生效；private 方法代理拦不到。异常默认只在 RuntimeException 与 Error 上回滚，受检异常要写 rollbackFor。` },
        { t: `p`, text: `隔离级别解决并发事务之间的可见性：读未提交会读到别人没提交的脏数据；读已提交只读已提交的，但同一事务两次读可能不同；可重复读让多次读结果一致，InnoDB 靠 MVCC 实现；串行化最严，并发度最低。级别越高，版本链和锁的代价越大。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `下单接口里扣库存、写订单、发消息三步要么全成功，要么一条都不留。`,
          `看到连接池等待超时，知道是借出没归还，而不是数据库慢。`,
          `同一事务里查两次余额不一致时，先想到隔离级别，而不是怀疑缓存。`,
          `把长事务拆短，避免它持着连接和行锁拖住整张表。`
        ]},
        { t: `h2`, text: `演示 1 · 两条 update 绑在一起` },
        { t: `p`, text: `这段把两条 update 放进同一个事务，第二条失败时第一条也回滚。代码没在本机运行，验证点是注解挂在 public 方法上、并且由外部调用。` },
        { t: `code`, lang: `java`, code: `@Service
public class PayService {
    private final JdbcTemplate jdbc;
    public PayService(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    @Transactional(rollbackFor = Exception.class)
    public void pay(long orderId) {
        jdbc.update("update account set balance = balance - 100 where id = 1");
        jdbc.update("update orders set status = 1 where id = ?", orderId);
    }
}` },
        { t: `p`, text: `rollbackFor = Exception.class 让受检异常也触发回滚；不写这一行，默认只认运行时异常。把 pay 从本类另一个方法里直接调，事务会悄悄失效，因为调用没经过代理。` },
        { t: `h2`, text: `演示 2 · 看隔离级别与连接水位` },
        { t: `p`, text: `第一条确认数据库按哪个隔离级别跑，后两条看池子里多少连接在用、多少线程在等。` },
        { t: `code`, lang: `bash`, code: `mysql -e "SELECT @@transaction_isolation;"
curl -s localhost:8080/actuator/metrics/hikaricp.connections.active
curl -s localhost:8080/actuator/metrics/hikaricp.connections.pending` },
        { t: `p`, text: `默认多是 REPEATABLE-READ。pending 持续大于零，说明借出没还或池太小；先查有没有手动拿连接忘了关，再考虑加桩位。预期 active 随并发上升、pending 在池满后累积。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 310"><rect x="16" y="16" width="608" height="278" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">事务长在一条连接上</text><rect x="200" y="62" width="240" height="40" rx="8" fill="#2456b8"/><text x="320" y="88" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">从池里借一条连接</text><rect x="200" y="112" width="240" height="40" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="138" font-size="15" text-anchor="middle" fill="#1a2233">关闭 autocommit</text><rect x="200" y="162" width="240" height="40" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="188" font-size="15" text-anchor="middle" fill="#1a2233">执行若干条 SQL</text><rect x="66" y="222" width="210" height="44" rx="8" fill="#2e7d4f"/><text x="171" y="249" font-size="14" text-anchor="middle" fill="#ffffff">全部成功：commit</text><rect x="364" y="222" width="210" height="44" rx="8" fill="#8a4308"/><text x="469" y="249" font-size="14" text-anchor="middle" fill="#ffffff">任一失败：rollback</text><path d="M320 102V108M320 152V158" stroke="#2456b8" stroke-width="2.5"/><polygon points="320,110 314,100 326,100" fill="#2456b8"/><polygon points="320,160 314,150 326,150" fill="#2456b8"/><path d="M290 202L192 218M350 202L448 218" stroke="#5c6a80" stroke-width="2.5"/><polygon points="190,220 202,216 199,226" fill="#5c6a80"/><polygon points="450,220 438,216 441,226" fill="#5c6a80"/><text x="320" y="290" font-size="14" text-anchor="middle" fill="#5c6a80">无论成败，连接都归还池子；换一条连接就是另一个事务</text></svg>`, caption: `同一事务的语句必须共用一条连接，提交与回滚都发生在归还之前。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `在同一个类里用 this 调另一个带 @Transactional 的方法。代理没经过，事务不生效。`,
          `catch 住异常不往外抛。代理收不到异常，事务照常提交。`,
          `把发消息、调远程接口放进事务。远程一慢，连接和行锁一直被占着。`,
          `事务方法里手动 new 线程或丢进线程池。新线程拿另一条连接，不在同一事务。`,
          `长事务里做大批量循环更新。回滚段膨胀，锁等待直线上升。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个转账：A 扣钱、B 加钱，中间故意抛异常，验证两边余额都没变；再去掉 rollbackFor 换成受检异常，看是否提交。`,
          `在事务方法里打印当前连接的 hash，再从类内另一个方法调用同样逻辑，比较两次 hash 是否相同。`,
          `用两个会话交叉执行「读、别人改、再读」，分别在读已提交与可重复读下记录两次结果。`,
          `把连接池设成最大 5 条，用慢 SQL 打满，观察 pending 指标，再定位是谁借了没还。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：事务长在连接上，边界由代理划；注解失效多半是没经过代理，回滚失效多半是异常被吞。` }
      ]
    },
    {
      id: `jx08`,
      title: `第 8 课 · 缓存：一致性`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把先改库还是先动缓存这个顺序讲透，认全穿透、击穿、雪崩三种故障，并知道每种该用什么拦。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `缓存是数据库前面的一层便签。读请求先看便签，有就直接返回，没有就查库再抄一份贴上去。类比前台便签：档案室是数据库，前台贴着常用信息；有人改了档案，必须把旧便签撕掉，否则下一个人读到的还是旧内容。` },
        { t: `p`, text: `常见写法是 Cache Aside：读时先缓存后库，写时先更库再删缓存。为什么是删不是改？因为并发写会把缓存改成旧值；为什么先更库？因为先删缓存、还没更库时，读请求会把旧值重新加载进来。删完再延迟删一次，兜住那段窗口。` },
        { t: `p`, text: `穿透是查一个根本不存在的键，每次都不命中、都打到库，解法是缓存空值或布隆过滤器。击穿是某个热点键过期的一瞬间，大量请求同时涌向库，解法是互斥锁只放一个进去重建，或逻辑过期不真删。雪崩是大量键同时过期，解法是过期时间加随机抖动。` },
        { t: `p`, text: `缓存和库不可能强一致，除非每次读写都加分布式锁。工程上追求最终一致，并把不一致窗口压到可接受：删缓存失败要重试，重试要进消息队列，消息要幂等。能接受几秒旧值的业务，才适合加缓存。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `商品详情这种读多写少的接口，QPS 提上去而库压力不涨。`,
          `命中率突然从 95% 掉到 40%，能按穿透、击穿、雪崩三条线逐个排。`,
          `改价后用户立刻看到新价格，知道该删哪个键而不是等过期。`,
          `给缓存加 TTL 时顺手加随机抖动，避免整点一起失效。`
        ]},
        { t: `h2`, text: `演示 1 · Cache Aside 的读路径` },
        { t: `p`, text: `命中直接返回，未命中查库，查不到也缓存一个空标记，防止同一个不存在的 id 反复打库。代码没在本机运行。` },
        { t: `code`, lang: `java`, code: `public Product get(long id) {
    String key = "product:" + id;
    Product p = cache.get(key);
    if (p != null) return p;
    p = db.find(id);
    if (p == null) { cache.set(key, NULL_MARK, 60); return null; }
    cache.set(key, p, 300 + random.nextInt(60));
    return p;
}` },
        { t: `p`, text: `写路径只有两句：先更新数据库，再删缓存。不要写成先删缓存再更库，中间那段窗口里，任何读请求都会把旧值重新贴回便签。删失败就丢进消息队列重试，别吞掉。` },
        { t: `h2`, text: `演示 2 · 用 redis-cli 看寿命与命中` },
        { t: `p`, text: `前三条看值、看剩余寿命、主动删，最后一条看命中统计。` },
        { t: `code`, lang: `bash`, code: `redis-cli GET product:42
redis-cli TTL product:42
redis-cli DEL product:42
redis-cli INFO stats | grep keyspace` },
        { t: `p`, text: `TTL 返回 -1 说明这个键永不过期，热点数据忘了设过期时间，就是雪崩的伏笔。预期 keyspace_hits 与 keyspace_misses 两个数能算出命中率，命中率骤降时先去查是不是有人批量删了键。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">读一条路，写一条路，顺序不能换</text><rect x="36" y="66" width="160" height="46" rx="8" fill="#2456b8"/><text x="116" y="95" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">读：先查缓存</text><rect x="240" y="66" width="160" height="46" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="95" font-size="15" text-anchor="middle" fill="#1a2233">未命中查库</text><rect x="444" y="66" width="160" height="46" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="524" y="95" font-size="15" text-anchor="middle" fill="#1a2233">回填并设 TTL</text><rect x="36" y="140" width="160" height="46" rx="8" fill="#8a4308"/><text x="116" y="169" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">写：先更新库</text><rect x="240" y="140" width="160" height="46" rx="8" fill="#8a4308"/><text x="320" y="169" font-size="15" text-anchor="middle" fill="#ffffff">再删缓存</text><rect x="444" y="140" width="160" height="46" rx="8" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="524" y="169" font-size="14" text-anchor="middle" fill="#8a4308">失败进队列重试</text><path d="M196 89H236M400 89H440M196 163H236M400 163H440" stroke="#2456b8" stroke-width="2.5"/><polygon points="238,89 228,83 228,95" fill="#2456b8"/><polygon points="442,89 432,83 432,95" fill="#2456b8"/><polygon points="238,163 228,157 228,169" fill="#8a4308"/><polygon points="442,163 432,157 432,169" fill="#8a4308"/><text x="320" y="224" font-size="14" text-anchor="middle" fill="#8a4308">顺序反了，旧值会被读请求重新贴回缓存</text><text x="320" y="252" font-size="14" text-anchor="middle" fill="#5c6a80">穿透缓存空值；击穿互斥重建；雪崩过期时间加抖动</text></svg>`, caption: `读走缓存、写打数据库再删缓存；三步的顺序决定缓存干不干净。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `先删缓存再更库。中间窗口里读请求把旧值重新加载，缓存长期是脏的。`,
          `更新缓存而不是删。两个并发写以不同顺序落库和落缓存，和库对不上。`,
          `所有键设同一个过期时间。整点一起失效，数据库瞬间被打穿。`,
          `空值不缓存。一个不存在的 id 被刷，每次都打到库，穿透把库拖垮。`,
          `缓存里存可变对象，取出来直接改字段。改的是本地副本，序列化后又变回去。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `实现读路径并统计命中率，再故意查一万个不存在的 id，观察命中率和库请求量变化。`,
          `写并发测试：一个线程改价、十个线程读价，记录读到旧值的次数；改成先删后更再跑一次，比较两次结果。`,
          `给热点键加互斥重建：只允许一个线程查库，其余等待，测出重建瞬间的库请求数。`,
          `把一批键的 TTL 设成固定 300 秒，再改成 300 加随机 60 秒，各跑一次过期高峰，比较库的峰值。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：读先缓存、写先更库再删缓存；删不掉就重试，顺序一颠倒，旧值就贴回去了。` }
      ]
    },
    {
      id: `jx09`,
      title: `第 9 课 · 消息队列：Kafka 消费`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把主题、分区、消费者组这三层关系讲清，看懂 offset 怎么提交，再用业务唯一键把至少一次的重复消费挡在门外。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `一条消息先写进主题下的某个分区，分区是追加写的日志文件，每条消息有一个递增的 offset。类比传送带：主题是一条生产线，分区是几条并行车道，每条车道上的包裹按顺序编号，编号就是 offset。同一分区内严格有序，跨分区不保证。` },
        { t: `p`, text: `消费者组是一组工人，每个分区同一时刻只分给组内一个消费者；组里人多了分区会重新分配，有人退出也会再平衡。类比检票口：几个闸机对应几个分区，每个闸机只认一个检票员。offset 是每个组自己记的进度书签，和分区里的物理位置不是一回事。` },
        { t: `p`, text: `默认自动提交，每隔几秒把「拉取到哪」写回 Kafka。问题在于：消息处理完但提交前进程挂了，重启会从上次提交的位置重读，同一条被处理两次。改成手动提交、处理成功再提交，仍可能重复，所以业务侧必须幂等——用订单号做唯一键，重复消息直接丢弃。` },
        { t: `p`, text: `处理失败的消息不能一直重试堵住分区，重试几次后丢进死信主题，人工或补偿任务再处理。积压看每个分区的 lag：最新 offset 减已提交 offset。lag 持续上涨，要么消费者太慢，要么分区数不够；加机器前先确认分区数撑得起并行度。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `订单创建后发一条事件，库存、积分、通知三个服务各自订阅，互不影响。`,
          `看到 lag 曲线抬头，能判断是流量涨了还是某个消费者卡在坏消息上。`,
          `重复消费时用唯一键去重，账不会算两遍。`,
          `按用户 id 当分区键，保证同一个人的事件有序。`
        ]},
        { t: `h2`, text: `演示 1 · 生产者带 key` },
        { t: `p`, text: `这段把订单事件发到 orders 主题，key 用 user-7。key 决定分区：同一个 key 总落同一分区，所以这个用户的事件在分区内有序。代码没在本机运行。` },
        { t: `code`, lang: `java`, code: `Properties p = new Properties();
p.put("bootstrap.servers", "localhost:9092");
p.put("key.serializer", "org.apache.kafka.common.serialization.StringSerializer");
p.put("value.serializer", "org.apache.kafka.common.serialization.StringSerializer");
try (Producer<String, String> producer = new KafkaProducer<>(p)) {
    producer.send(new ProducerRecord<>("orders", "user-7", "order-1001"));
    producer.flush();
}` },
        { t: `p`, text: `预期是消息写成功，flush 返回后关闭生产者。send 是异步的，不 flush 就退出进程，缓冲区里的消息会丢；生产环境还要看回调里的异常，不能发出去就当成功。` },
        { t: `h2`, text: `演示 2 · 消费成功再提交` },
        { t: `p`, text: `消费者创建时设了 group.id 与 enable.auto.commit=false，下面只留循环本体：拉一批、逐条处理、成功再提交。` },
        { t: `code`, lang: `java`, code: `void consume(KafkaConsumer<String, String> c) {
    c.subscribe(List.of("orders"));
    while (true) {
        ConsumerRecords<String, String> rs = c.poll(Duration.ofMillis(500));
        for (ConsumerRecord<String, String> r : rs) {
            if (handle(r)) c.commitSync();
        }
    }
}` },
        { t: `p`, text: `预期效果是进程在提交前挂掉，这批消息会被重读；因为业务侧按订单号去重，重读不会重复扣库存。commitSync 每条都提交会慢，可以按批提交，但批越大，重复窗口越大。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">主题切分区，分区独占给组内一个消费者</text><rect x="30" y="70" width="120" height="132" rx="10" fill="#2456b8"/><text x="90" y="100" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">主题</text><text x="90" y="124" font-size="14" text-anchor="middle" fill="#dce7f8">orders</text><rect x="186" y="66" width="172" height="38" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="272" y="91" font-size="14" text-anchor="middle" fill="#1a2233">P0 offset 0..99</text><rect x="186" y="116" width="172" height="38" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="272" y="141" font-size="14" text-anchor="middle" fill="#1a2233">P1 offset 0..87</text><rect x="186" y="166" width="172" height="38" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="272" y="191" font-size="14" text-anchor="middle" fill="#1a2233">P2 offset 0..93</text><rect x="410" y="62" width="150" height="46" rx="8" fill="#2e7d4f"/><text x="485" y="90" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">C1 消费 P0 P2</text><rect x="410" y="146" width="150" height="46" rx="8" fill="#2e7d4f"/><text x="485" y="174" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">C2 消费 P1</text><path d="M150 108H182M150 135L182 135M150 162L182 166" stroke="#2456b8" stroke-width="2.5"/><polygon points="184,108 174,102 174,114" fill="#2456b8"/><polygon points="184,135 174,129 174,141" fill="#2456b8"/><polygon points="184,166 174,160 174,172" fill="#2456b8"/><path d="M358 85L406 85M358 135L406 169M358 185L406 169" stroke="#5c6a80" stroke-width="2"/><polygon points="408,85 398,79 398,91" fill="#5c6a80"/><polygon points="408,169 398,163 398,175" fill="#5c6a80"/><text x="320" y="238" font-size="14" text-anchor="middle" fill="#5c6a80">同一分区只给组内一个消费者；offset 是组自己的书签</text><text x="320" y="266" font-size="14" text-anchor="middle" fill="#8a4308">跨分区不保证顺序，同 key 落同一分区才有顺序</text></svg>`, caption: `分区是并行单位，也是顺序单位；组内一个分区只能有一个消费者。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `自动提交开着又做耗时处理。提交的是拉取进度，处理没完就挂会丢一批。`,
          `消费逻辑不幂等。至少一次语义下，重复消息会让库存扣两次。`,
          `分区键随机。同一用户的事件散到不同分区，顺序全乱。`,
          `一条坏消息无限重试。分区被堵住，lag 一直涨，后面全等着。`,
          `消费者线程数超过分区数。多出来的线程分不到分区，白占资源。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `建三个分区的主题，按用户 id 当 key 发一百条，打印每条落在哪个分区，验证同 key 同分区。`,
          `写一个会抛异常的消费逻辑，观察 offset 没提交时重启会重读哪几条。`,
          `把自动提交关掉改成手动，模拟处理到一半 kill 进程，统计重复消费的条数。`,
          `给消费逻辑加唯一键去重表，重放同一批消息，验证库存只扣一次。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：分区内有序、组内分区独占；offset 是组的书签，重复靠业务键兜。` }
      ]
    },
    {
      id: `jx10`,
      title: `第 10 课 · 微服务：服务网关`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：说清服务怎么登记和被找到、网关在入口做哪几件事，以及超时和重试为什么必须成对设计。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `微服务拆开之后，调用方不知道对方在哪台机器上。注册中心解决这件事：服务启动时把自己的地址写进去，定期发心跳，下线时注销。类比小区通讯录：住户搬进来登记门牌，搬走划掉；找人就查通讯录，而不是挨家敲门。调用方拿到列表后本地缓存，再按负载均衡挑一个。` },
        { t: `p`, text: `网关是所有外部请求的唯一入口，做四件事：路由，按路径转发到哪个服务；鉴权，校验 token；限流，每秒放多少进来；协议转换，外部 HTTPS 转内部 HTTP。类比小区门卫加总机：外人只能从大门进，门卫查证件，再帮你转接到具体房间。` },
        { t: `p`, text: `超时必须逐层收紧：网关 3 秒、服务 A 调 B 2 秒、B 调库 1 秒。外层比内层短，内层还没算完外层先放弃，等于白算；反过来内层比外层长，线程会一直挂着等一个没人要的结果。类比寄快递：总时限三天，中转站必须留余量，不能也定三天。` },
        { t: `p`, text: `重试只对幂等请求做，只对可恢复错误做，并且要退避加抖动，否则失败瞬间所有客户端一起重试，把下游再打挂一次。重试次数在调用链上会翻倍：A 重试 3 次、B 也 3 次，最坏是 9 次。上游还要熔断：连续失败到阈值就快速失败，给下游喘息。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `新增一个服务只登记到注册中心，网关加一条路由，前端不用改地址。`,
          `某个实例挂了，心跳超时被摘掉，流量自动绕开。`,
          `大促时在网关限流，超出部分挡在入口，而不是让每个服务自己扛。`,
          `下游抖动时熔断快速失败，避免请求堆积把线程池占满。`
        ]},
        { t: `h2`, text: `演示 1 · 一条路由` },
        { t: `p`, text: `这段声明把 /api/orders/** 转给注册中心里的 order-service，lb 表示走负载均衡，StripPrefix 去掉第一段前缀。代码没在本机运行。` },
        { t: `code`, lang: `yaml`, code: `spring:
  cloud:
    gateway:
      routes:
        - id: order
          uri: lb://order-service
          predicates:
            - Path=/api/orders/**
          filters:
            - StripPrefix=1
            - name: RequestRateLimiter` },
        { t: `p`, text: `验证点是路径、目标服务、过滤器三样齐全。别把下游地址写死成 IP：服务扩缩容之后写死的地址会失效，lb 前缀交给注册中心解析才对。` },
        { t: `h2`, text: `演示 2 · 超时与重试成对配` },
        { t: `p`, text: `超时 2 秒、最多三次、间隔 200 毫秒并指数退避。` },
        { t: `code`, lang: `yaml`, code: `resilience4j:
  timelimiter:
    instances:
      order:
        timeoutDuration: 2s
  retry:
    instances:
      order:
        maxAttempts: 3
        waitDuration: 200ms
        enableExponentialBackoff: true` },
        { t: `p`, text: `预期效果是下游抖动 300 毫秒时能自动恢复；持续超时则在第三次后快速失败并触发熔断，不再继续打。如果只配重试不配熔断，下游挂了之后每分钟会有更多请求压上去。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 310"><rect x="16" y="16" width="608" height="278" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">所有外部流量只走一道门</text><rect x="30" y="78" width="110" height="56" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="85" y="102" font-size="15" text-anchor="middle" fill="#1a2233">客户端</text><text x="85" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">HTTPS</text><rect x="180" y="66" width="180" height="80" rx="10" fill="#2456b8"/><text x="270" y="92" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">网关</text><text x="270" y="116" font-size="14" text-anchor="middle" fill="#dce7f8">鉴权 限流 路由</text><text x="270" y="136" font-size="14" text-anchor="middle" fill="#dce7f8">超时 熔断</text><rect x="420" y="60" width="180" height="46" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="510" y="88" font-size="14" text-anchor="middle" fill="#1a2233">order-service</text><rect x="420" y="126" width="180" height="46" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="510" y="154" font-size="14" text-anchor="middle" fill="#1a2233">stock-service</text><rect x="180" y="214" width="420" height="48" rx="8" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="390" y="244" font-size="14" text-anchor="middle" fill="#8a4308">注册中心：登记地址、心跳摘除、下线注销</text><path d="M140 106H176" stroke="#2456b8" stroke-width="3"/><polygon points="178,106 168,100 168,112" fill="#2456b8"/><path d="M360 88L416 82M360 126L416 146" stroke="#2456b8" stroke-width="2.5"/><polygon points="418,82 408,77 409,88" fill="#2456b8"/><polygon points="418,146 408,141 409,152" fill="#2456b8"/><path d="M510 180V210M270 146V210" stroke="#8a4308" stroke-width="2" stroke-dasharray="6 5"/><polygon points="510,208 504,198 516,198" fill="#8a4308"/><polygon points="270,208 264,198 276,198" fill="#8a4308"/><text x="320" y="288" font-size="14" text-anchor="middle" fill="#5c6a80">网关 3 秒、服务 2 秒、数据库 1 秒：外层必须比内层短</text></svg>`, caption: `门卫查证件，总机转房间；地址由通讯录给，不在代码里写死。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `网关超时比下游短。下游还在算，网关已经 504，白烧一次 CPU。`,
          `对非幂等的 POST 无脑重试。重复下单、重复扣款，对账时才发现。`,
          `重试不带退避。故障瞬间所有实例一起重试，把刚恢复的下游再压垮。`,
          `心跳间隔太长。实例已经死了，注册中心还留着地址，流量打过去全是超时。`,
          `把业务逻辑塞进网关。它一改所有服务跟着发版，这里只该做入口的事。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `起两个实例注册同一个服务名，关掉其中一个，观察调用方多久后不再把流量打过去。`,
          `给一条路由加限流，用压测把并发拉过阈值，记录被拒的比例和返回码。`,
          `把网关超时设成比下游短，制造一次 504，从日志里找出两边的时间差。`,
          `给一个幂等查询接口加重试，再给下单接口加同样的重试，说明后者为什么不该加。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：注册中心记地址，网关守入口；超时逐层收紧，重试只给幂等请求并带退避。` }
      ]
    },
    {
      id: `jx11`,
      title: `第 11 课 · 可观测性：一次请求的链路`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把一次请求的日志、指标、链路三样串起来，用 Trace ID 从入口追到最慢的那一段，并把告警定在能行动的阈值上。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `可观测性回答两个问题：线上现在怎么样、刚才那次为什么慢。三样东西分工不同：日志记离散事件，指标记随时间变化的数，链路记一次请求经过哪些服务、各花多久。类比快递：日志是每站的扫描记录，指标是每天件量曲线，Trace ID 是运单号，串起整条路径。` },
        { t: `p`, text: `一次请求进网关时生成一个 Trace ID，往下每调一个服务都带着它；每次调用是一个 Span，记开始时间、耗时、状态。所有服务的日志把 Trace ID 打进同一行，于是拿一个 ID 就能把散在十台机器上的日志拼成一条时间线。` },
        { t: `p`, text: `指标要选能指导动作的。请求量、错误率、延迟分位数三者合起来叫 RED；资源侧看 CPU、内存、连接池。平均值会骗人：一百个请求九十九个 10 毫秒、一个 3 秒，平均只有 40 毫秒，但用户感知到的是那个 3 秒，所以延迟一定看分位数。` },
        { t: `p`, text: `告警要能行动：阈值、持续时间、责任人三样齐。只看瞬时值会误报，改成连续五分钟 P99 超过 800 毫秒才响。告警要带上下文：哪条链路、哪个实例、最近一次发布是什么时候。响了没人能动手的告警，最后会被静音，等于没有。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `用户报下单很慢，拿 Trace ID 一眼看出是库存服务那段占了两秒。`,
          `发布后错误率抬头，五分钟内能回滚，而不是等用户投诉。`,
          `容量规划看 P99 与连接池水位，不再凭 CPU 平均值拍板。`,
          `告警带上实例和最近发布时间，值班的人不用先问一圈。`
        ]},
        { t: `h2`, text: `演示 1 · 日志带上 Trace ID` },
        { t: `p`, text: `MDC 是日志框架的线程上下文，把 traceId 放进去，之后这一行日志都会自动带上它。代码没在本机运行。` },
        { t: `code`, lang: `java`, code: `MDC.put("traceId", traceId);
try {
    log.info("开始扣库存 orderId={}", orderId);
    stockService.deduct(orderId);
    log.info("扣库存完成 orderId={}", orderId);
} finally {
    MDC.remove("traceId");
}` },
        { t: `p`, text: `finally 里必须清掉，否则线程池复用时会把上一个请求的 ID 带给下一个，日志串成别人的链路。预期两条日志前面带同一个 traceId，用 grep 一捞就是完整过程。` },
        { t: `h2`, text: `演示 2 · 按 ID 捞日志、看分位` },
        { t: `p`, text: `第一条把同一请求散在各处的日志按时间拼起来，第二条拿接口的延迟分位。` },
        { t: `code`, lang: `bash`, code: `grep "traceId=7f3a" app.log
curl -s localhost:8080/actuator/metrics/http.server.requests \\
  | jq '.measurements'` },
        { t: `p`, text: `预期能看到每个 Span 的耗时，最长的那个就是瓶颈；指标里 0.99 对应的值才是用户实际感受到的尾巴。P99 高而 P50 正常，说明是少数请求卡住，去查慢 SQL 或下游超时，而不是加机器。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一个 Trace ID 串起四段 Span</text><rect x="30" y="66" width="136" height="56" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="98" y="90" font-size="14" text-anchor="middle" fill="#1a2233">网关</text><text x="98" y="112" font-size="14" text-anchor="middle" fill="#5c6a80">40ms</text><rect x="186" y="66" width="136" height="56" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="254" y="90" font-size="14" text-anchor="middle" fill="#1a2233">订单服务</text><text x="254" y="112" font-size="14" text-anchor="middle" fill="#5c6a80">320ms</text><rect x="342" y="66" width="136" height="56" rx="8" fill="#8a4308"/><text x="410" y="90" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">库存服务</text><text x="410" y="112" font-size="14" text-anchor="middle" fill="#f6e2cf">2100ms</text><rect x="498" y="66" width="112" height="56" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="554" y="90" font-size="14" text-anchor="middle" fill="#1a2233">数据库</text><text x="554" y="112" font-size="14" text-anchor="middle" fill="#5c6a80">1800ms</text><path d="M166 94H182M322 94H338M478 94H494" stroke="#2456b8" stroke-width="2.5"/><polygon points="184,94 174,88 174,100" fill="#2456b8"/><polygon points="340,94 330,88 330,100" fill="#2456b8"/><polygon points="496,94 486,88 486,100" fill="#2456b8"/><text x="320" y="166" font-size="14" text-anchor="middle" fill="#8a4308">最长的一段就是瓶颈，先看它，不要从入口猜</text><text x="320" y="200" font-size="14" text-anchor="middle" fill="#5c6a80">日志记事件，指标看分位，Trace 负责把两样串起来</text><text x="320" y="234" font-size="14" text-anchor="middle" fill="#5c6a80">平均值会骗人：一个 3 秒能藏在一百个 10 毫秒里</text><text x="320" y="268" font-size="14" text-anchor="middle" fill="#8a4308">告警要连续五分钟、带实例与发布信息，并且有人能动</text></svg>`, caption: `运单号只有一个，中转记录却有很多条；拼起来才看得见谁慢。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `日志不打 Trace ID。十台机器的日志各说各话，只能按时间猜。`,
          `Trace 只在入口生成，跨线程池时丢了上下文，异步那段就断了。`,
          `延迟只看平均值。P99 三秒被平均成四十毫秒，还以为服务很快。`,
          `告警阈值拍脑袋且没有持续时间。一有毛刺就响，响多了就被静音。`,
          `指标维度爆炸。给每个用户 id 打标签，时序库直接撑爆。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给接口入口生成 Trace ID 并打进 MDC，跨两个服务各打一条日志，用 grep 拼出完整时间线。`,
          `给接口加 P99 指标，压测后分别看平均延迟和 P99，写出两者差多少倍。`,
          `配一条连续五分钟超阈值的告警，制造一次持续超时，确认它只在第五分钟响。`,
          `把一次慢请求的日志按 traceId 排成时间线，标出最长的三段，写出各自耗时。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：日志记事件、指标看分位、Trace 串链路；告警要连续、要带上下文、要有人能动。` }
      ]
    },
    {
      id: `jx12`,
      title: `第 12 课 · 就业方向与后续发展`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：从五条就业路线里选一条，把能力换成能做、能验收、能讲清的项目，并知道接下来半年补什么。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `选方向不看热度，看两件事：你愿不愿意连续三个月做同一类问题，以及这条路的入门项目能不能一个人做完、被别人验收。能验收的意思是：有明确功能、有技术栈、有可复现的测试或压测数据。` },
        { t: `p`, text: `作品集不是代码堆。面试官看三样：你解决了什么问题、怎么验证解决了、出故障时怎么定位。所以每个项目都要配一份 README，写清架构图、接口约定、压测数字和一次真实的踩坑记录。` },
        { t: `p`, text: `五条路线的底座就是这门课：JVM、并发、Spring、事务、缓存、消息、网关、可观测性。底座像地基，出口像楼层：地基不变，楼层随便选。差别在于把哪块做深：后端把事务与幂等做深，中间件把协议与故障转移做深，大数据把语义与口径做深。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `学完的证明不是笔记，而是一个别人能跑起来、能压出数字的仓库。`,
          `面试时能用一条链路图讲清请求怎么走、慢在哪、你怎么修的。`,
          `换方向时底座能复用，只把要做深的那一块换掉。`
        ]},
        { t: `h2`, text: `五条路线` },
        { t: `ul`, items: [
          `企业后端：独立交付订单与库存服务，Spring Boot 加 MySQL 加 Redis；验收看接口幂等、事务边界、压测报告与故障演练；还要补 SQL 调优与容量估算；作品集放接口文档、压测曲线和一次故障复盘。`,
          `微服务与中间件：独立做一个网关或消息消费服务；验收看限流、重试、死信、链路追踪四项都能演示；还要补注册中心原理与熔断配置；作品集放一张调用链路图和限流命中记录。`,
          `大数据：用 Flink 或 Spark 做一条实时或离线管道；验收看幂等、Exactly-once 语义与指标口径一致；还要补数仓分层与调度；作品集放数据流图、口径文档和一次重跑对比。`,
          `Android：做一个能上架的本地数据应用；验收看离线缓存、权限、发布包与崩溃率；还要补布局性能与后台任务约束；作品集放安装包、商店截图和崩溃监控面板。`,
          `中间件研发：参与或仿写一个 RPC 或注册中心；验收看协议、序列化、故障转移与压测；还要补网络编程与一致性协议；作品集放协议设计文档和一次节点宕机演练。`
        ]},
        { t: `h2`, text: `演示 · 把验收写成清单` },
        { t: `p`, text: `验收标准写成清单，做完一项勾一项。下面是后端方向的通用版，其他方向换掉后两条即可。` },
        { t: `code`, lang: `text`, code: `[ ] 接口有幂等键，重复提交只生效一次
[ ] 事务边界写在 Service，类内自调用已排除
[ ] 压测报告含 P99 与错误率
[ ] 缓存击穿有互斥重建
[ ] 一次故障演练：注入超时并恢复` },
        { t: `p`, text: `清单的价值在于可复现：面试时你能说出每一项怎么测、当时数字多少、后来改了什么。说不出来的项目，等于没做过。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><rect x="16" y="16" width="608" height="288" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">同一套底座，五条出口</text><rect x="30" y="64" width="104" height="54" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="82" y="88" font-size="14" text-anchor="middle" fill="#1a2233">企业后端</text><text x="82" y="108" font-size="14" text-anchor="middle" fill="#5c6a80">订单库存</text><rect x="152" y="64" width="104" height="54" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="204" y="88" font-size="14" text-anchor="middle" fill="#1a2233">微服务</text><text x="204" y="108" font-size="14" text-anchor="middle" fill="#5c6a80">网关消费</text><rect x="274" y="64" width="104" height="54" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="326" y="88" font-size="14" text-anchor="middle" fill="#1a2233">大数据</text><text x="326" y="108" font-size="14" text-anchor="middle" fill="#5c6a80">实时管道</text><rect x="396" y="64" width="104" height="54" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="448" y="88" font-size="14" text-anchor="middle" fill="#1a2233">Android</text><text x="448" y="108" font-size="14" text-anchor="middle" fill="#5c6a80">本地应用</text><rect x="518" y="64" width="92" height="54" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="564" y="88" font-size="14" text-anchor="middle" fill="#1a2233">中间件</text><text x="564" y="108" font-size="14" text-anchor="middle" fill="#5c6a80">RPC</text><rect x="120" y="216" width="400" height="52" rx="10" fill="#2456b8"/><text x="320" y="241" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">共同底座：JVM 并发 Spring 数据 中间件</text><text x="320" y="261" font-size="14" text-anchor="middle" fill="#dce7f8">每一块都能在本书找到对应的一课</text><path d="M300 212L86 122M310 212L204 122M320 212L326 122M330 212L448 122M340 212L560 122" stroke="#2456b8" stroke-width="2"/><text x="320" y="298" font-size="14" text-anchor="middle" fill="#8a4308">先选一条走通，再横向扩；五条同时开工会一条都做不深</text></svg>`, caption: `出口不同，底座相同；先把一条路走完再谈横向。` },
        { t: `h2`, text: `后续发展` },
        { t: `ul`, items: [
          `深入 JVM 与性能调优：独立做一次 GC 调优和内存泄漏定位，输出前后对比报告。`,
          `参与开源：从修文档和一个入门 issue 开始，目标半年内有一次被合并的功能提交。`,
          `补计算机基础：操作系统、网络、数据库原理，面试的深水区全在这里。`,
          `跨领域：把后端能力接到大数据或 Android，做一条端到端的数据链路。`,
          `证书与深造：云厂商架构师认证可以补充简历，但替代不了项目。`
        ]},
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `简历写「熟悉」却不写数字。熟悉 JVM 不如写 Full GC 从 900 毫秒降到 120 毫秒。`,
          `项目全是教程跟做。面试一问哪里最难、怎么改的就露馅。`,
          `只刷题不做系统。算法能过一面，系统设计那轮还要项目撑。`,
          `作品集堆十个半成品。三个能跑、能讲、有数据的项目远胜十个仓库。`,
          `把高并发写进简历却没有压测数据。数字一问就空。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `从五条路线里选一条，写出项目名、三个核心功能、技术栈和五条验收标准。`,
          `给项目补一份 README：架构图、接口约定、压测数字、一次踩坑记录，缺哪样补哪样。`,
          `拿一个已有项目按验收清单逐条打分，标出最弱的一项，写下两周内的补强计划。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：方向选能做三个月的，项目做成能验收的，作品集写成能讲清问题的。` }
      ]
    }
  ]
};
