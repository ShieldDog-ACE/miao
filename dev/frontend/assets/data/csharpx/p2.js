/* 喵站 · C# 精通 正文分部 p2：第 7–12 课
 *
 * 导出 window.MIAO_CSHARPX_P2 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 本机没有 .NET 运行时，代码只做语法与逻辑自查，未声称执行过。 */
window.MIAO_CSHARPX_P2 = {
  chapters: [
    {
      id: `csx07`,
      title: `第 7 课 · 认证：JWT`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：弄懂 JWT 的三段结构与验签过程，分清认证和授权，并把访问令牌与刷新令牌的分工摆清楚。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `JWT 是一张自带签名的门禁卡。三段用点隔开：头说签名算法，载荷放声明——谁、什么时候过期、有什么角色，第三段是前两段加密钥算出来的签名。服务端不存会话，收到令牌只做一件事：用密钥重算签名，对得上就信。类比：游乐园手环，进门验一次，之后每个项目只看手环；封条被撕过就对不上。` },
        { t: `p`, text: `载荷只是 Base64 编码，不是加密，谁都能解开看。所以里面绝不能放密码、身份证号。签名保证内容没被改，不保证别人看不见，这两件事经常被混为一谈。` },
        { t: `p`, text: `认证与授权是两件事：认证回答「你是谁」，靠验令牌；授权回答「你能不能进」，靠角色、声明或策略。令牌过期后不该让用户重新登录，用刷新令牌换一张新的短命访问令牌。` },
        { t: `p`, text: `刷新令牌要单独存、能吊销、一次一换。它比访问令牌活得长，泄露代价更大，通常放 HttpOnly Cookie 或安全存储，不放进前端本地存储。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `给 API 加 Bearer 认证，端点只对登录用户开放。`,
          `用角色或策略限制某些接口只有特定角色能调。`,
          `访问令牌设十五分钟，刷新令牌设七天并支持吊销。`,
          `把租户 id 放进声明，查询时自动按租户过滤。`
        ]},
        { t: `h2`, text: `演示：签发与验签` },
        { t: `p`, text: `先签发一张含用户 id 的令牌，再用同一把密钥验回来。` },
        { t: `code`, lang: `csharp`, code: `using System;\nusing System.Text;\nusing System.Security.Claims;\nusing System.IdentityModel.Tokens.Jwt;\nusing Microsoft.IdentityModel.Tokens;\n\nvar key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));\nvar creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);\nvar token = new JwtSecurityToken("miao", "api",\n    new[] { new Claim("sub", "42") }, expires: DateTime.UtcNow.AddMinutes(15),\n    signingCredentials: creds);\nvar text = new JwtSecurityTokenHandler().WriteToken(token);` },
        { t: `p`, text: `预期输出一串三段用点连接的字符；贴到任意 JWT 解码页，能看到 sub 是 42、exp 是十五分钟后。签名用的 secret 绝不能出现在客户端，一旦泄露，谁都能自己签发令牌。` },
        { t: `code`, lang: `csharp`, code: `var handler = new JwtSecurityTokenHandler();\nvar param = new TokenValidationParameters\n{\n    ValidateIssuer = true, ValidIssuer = "miao",\n    ValidateAudience = true, ValidAudience = "api",\n    IssuerSigningKey = key,\n    ValidateLifetime = true\n};\nvar principal = handler.ValidateToken(text, param, out _);\nConsole.WriteLine(principal.FindFirst("sub")?.Value);` },
        { t: `p`, text: `验签通过才拿到 principal；改一个字符或过期，ValidateToken 直接抛 SecurityTokenException。ValidateLifetime 默认还留五分钟时钟偏移，测过期要把这个偏移算进去。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一张令牌三段，验签只看最后一段</text><rect x="30" y="70" width="160" height="82" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="110" y="96" font-size="15" text-anchor="middle" fill="#1a2233">头部</text><text x="110" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">算法 HS256</text><text x="110" y="140" font-size="14" text-anchor="middle" fill="#5c6a80">类型 JWT</text><rect x="230" y="70" width="180" height="82" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="96" font-size="15" text-anchor="middle" fill="#1a2233">载荷</text><text x="320" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">sub 42  role</text><text x="320" y="140" font-size="14" text-anchor="middle" fill="#8a4308">只是编码，不是加密</text><rect x="450" y="70" width="160" height="82" rx="11" fill="#2456b8"/><text x="530" y="96" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">签名</text><text x="530" y="120" font-size="14" text-anchor="middle" fill="#dce7f8">密钥重算比对</text><text x="530" y="140" font-size="14" text-anchor="middle" fill="#dce7f8">改了就对不上</text><path d="M190 111H226M410 111H446" stroke="#2456b8" stroke-width="3"/><polygon points="228,111 218,105 218,117" fill="#2456b8"/><polygon points="448,111 438,105 438,117" fill="#2456b8"/><rect x="170" y="184" width="300" height="58" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="320" y="208" font-size="14" text-anchor="middle" fill="#1a2233">服务端用密钥重算签名</text><text x="320" y="230" font-size="14" text-anchor="middle" fill="#8a4308">对上放行，对不上抛异常</text><text x="530" y="210" font-size="14" text-anchor="middle" fill="#5c6a80">不存会话</text><text x="530" y="234" font-size="14" text-anchor="middle" fill="#5c6a80">无状态校验</text></svg>`, caption: `载荷能被人看见，签名保证它没被改；两件事不能混。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把 JWT 当加密：载荷解开就是明文，密码写进去等于公开。`,
          `把密钥写进前端配置：谁都能签发，验签等于没有。`,
          `关掉 ValidateLifetime 图省事：过期令牌永久有效。`,
          `刷新令牌不旋转不吊销：泄露一次，攻击者可以一直续。`,
          `端点里硬编码角色字符串：角色一改名，所有接口一起改。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `签发一个含 sub 与 role 的令牌，再用另一把密钥验签，观察抛什么异常。`,
          `把过期时间设成过去，验证 ValidateLifetime 会拒绝。`,
          `写一个刷新端点，让旧刷新令牌用过一次就失效。`,
          `加一条策略，要求 role 为 admin 才能访问某个接口。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：令牌是带封条的手环，验的是签名不是内容；短命访问、可吊销刷新，两头都要管住。` }
      ]
    },
    {
      id: `csx08`,
      title: `第 8 课 · 缓存：Redis 缓存`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：会写读穿缓存，分清进程内缓存与 Redis 的适用边界，并认得穿透、击穿、雪崩三种故障。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `缓存就是拿内存换时间：第一次查数据库，把结果按 key 写进 Redis，下次先问 Redis，命中就直接返回。类比：冰箱里常备的菜，饿了先开冰箱，没有再下楼买。代价是多了一份要维护的副本，数据一改就得让副本过期。` },
        { t: `p`, text: `两种缓存：IMemoryCache 在进程内，最快但每台机器各一份，重启就没了；IDistributedCache 走 Redis，多实例共享，代价是一次网络往返。多副本部署必须用后者，否则用户刷新到另一台机器就看到旧数据。` },
        { t: `p`, text: `失效策略常见三种：设 TTL 让数据自己过期；写数据库后主动删 key；先更新数据库再删缓存。别用先删缓存再写库，中间那段并发读会把旧值又写回去。` },
        { t: `p`, text: `三个经典故障：穿透是查一个根本不存在的 key，每次都打到数据库，用空值缓存或布隆过滤器挡；击穿是热点 key 过期瞬间全挤进来，用互斥锁只放一个回源；雪崩是大量 key 同时过期，给 TTL 加随机抖动。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `首页推荐列表缓存六十秒，后台改数据时主动删 key。`,
          `用 Redis 存会话与验证码，多台 Web 服务器共享。`,
          `给热点商品加互斥回源，过期时只有一个请求查库。`,
          `TTL 加随机秒数，避免整批 key 同时到期。`
        ]},
        { t: `h2`, text: `演示：读穿缓存` },
        { t: `p`, text: `cache 由容器注入成 IDistributedCache，下面这段先问缓存，没有就回源并写回，TTL 五分钟。` },
        { t: `code`, lang: `csharp`, code: `var key = "product:" + id;\nvar hit = await cache.GetStringAsync(key);\nif (hit != null) return hit;\n\nvar value = await LoadFromDb(id);\nvar opt = new DistributedCacheEntryOptions\n{\n    AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5)\n};\nawait cache.SetStringAsync(key, value, opt);\nreturn value;` },
        { t: `p`, text: `预期第一次请求落到数据库，第二次命中 Redis 直接返回；改数据后要么删 key，要么等五分钟。真实项目还要处理序列化与 key 前缀版本，否则字段一改，旧缓存反序列化就炸。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">先开冰箱，没有再下楼买菜</text><rect x="28" y="116" width="112" height="58" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="84" y="142" font-size="14" text-anchor="middle" fill="#1a2233">请求进来</text><text x="84" y="162" font-size="14" text-anchor="middle" fill="#5c6a80">带 key</text><rect x="182" y="116" width="138" height="58" rx="10" fill="#2456b8"/><text x="251" y="142" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">查 Redis</text><text x="251" y="162" font-size="14" text-anchor="middle" fill="#dce7f8">按 key 取</text><rect x="362" y="58" width="180" height="58" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="452" y="84" font-size="14" text-anchor="middle" fill="#1a2233">命中：直接返回</text><text x="452" y="104" font-size="14" text-anchor="middle" fill="#5c6a80">最快的一条路</text><rect x="362" y="176" width="250" height="58" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="487" y="202" font-size="14" text-anchor="middle" fill="#1a2233">未命中：查数据库并写回</text><text x="487" y="222" font-size="14" text-anchor="middle" fill="#8a4308">设 TTL，下次就命中</text><path d="M140 145H178" stroke="#2456b8" stroke-width="3"/><polygon points="180,145 170,139 170,151" fill="#2456b8"/><path d="M320 132V87H358" stroke="#2456b8" stroke-width="3"/><polygon points="360,87 350,81 350,93" fill="#2456b8"/><path d="M320 158V205H358" stroke="#8a4308" stroke-width="3" stroke-dasharray="6 5"/><polygon points="360,205 350,199 350,211" fill="#8a4308"/><text x="320" y="276" font-size="14" text-anchor="middle" fill="#5c6a80">多副本部署用 Redis；单机且只读的数据用进程内缓存就够</text></svg>`, caption: `命中就回，未命中才回源；回源之后一定要把结果写回去。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `先删缓存再写数据库：并发读在中间把旧值写回缓存，脏数据一直留着。`,
          `缓存空值却分不清类型：没法区分「没有这个对象」和「缓存了一个空串」，用哨兵值。`,
          `所有 key 同一秒过期：整批同时回源，数据库瞬间被打满。`,
          `多实例部署却用进程内缓存：用户刷新到另一台机器就看到旧数据。`,
          `缓存里存整个实体：字段一改，旧结构反序列化失败，整个接口 500。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给一个查询接口加读穿缓存，用日志确认命中与未命中。`,
          `写一条改数据的路径，改完主动删 key，验证下一次读是新值。`,
          `给 TTL 加 0 到 60 秒随机抖动，说明它防的是哪种故障。`,
          `用互斥锁把热点 key 的回源限制成一个，压测对比数据库 QPS。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：缓存是冰箱，不是仓库；命中就回，回源就写回，过期时间要错开。` }
      ]
    },
    {
      id: `csx09`,
      title: `第 9 课 · 后台任务：队列`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把不该让请求等待的活挪到后台，会写 IHostedService 与队列，并给消费者补上重试、幂等和停机处理。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `有些活不该让请求等着：发邮件、生成报表、同步第三方。做法是把任务写进队列，请求立刻返回，后台有个常驻服务一直取。ASP.NET Core 里这个常驻服务就是 IHostedService，注册后随应用启动、随应用停止。` },
        { t: `p`, text: `队列可以是进程内的 Channel，也可以放 Redis 或数据库。进程内最简单，但应用重启任务就没了；要跨重启就得落盘。类比：Channel 是出餐口的夹子，厨师下班夹子上的单就丢了；写进 Redis 等于记在账本上，换班也还在。` },
        { t: `p`, text: `消费者要处理三件事：失败重试，退避着来，别一秒重试十次；幂等，同一任务重复消费不能重复扣款；死信，重试到上限就挪走，别堵住队列。类比：做糊了重做，但同一张小票不能出两份菜。` },
        { t: `p`, text: `停机也要顾：收到停止信号时给后台服务一小段时间把手上的活做完，超过再强停。BackgroundService 的停止令牌就是干这个用的。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `注册成功后把发邮件任务丢进队列，接口立刻返回 202。`,
          `用 PeriodicTimer 每小时跑一次对账任务。`,
          `第三方回调失败后按 1、5、30 秒退避重试。`,
          `任务带唯一业务号，重复投递时先查已处理表。`
        ]},
        { t: `h2`, text: `演示：一个常驻消费者` },
        { t: `p`, text: `这个服务随应用启动，从通道里不断读取，读一条处理一条。` },
        { t: `code`, lang: `csharp`, code: `public sealed class MailWorker : BackgroundService\n{\n    private readonly Channel<string> _queue;\n    public MailWorker(Channel<string> queue) => _queue = queue;\n\n    protected override async Task ExecuteAsync(CancellationToken stop)\n    {\n        await foreach (var mail in _queue.Reader.ReadAllAsync(stop))\n            Console.WriteLine("发送 " + mail);\n    }\n}` },
        { t: `p`, text: `往 _queue.Writer 写一个字符串就打印一行；stop 触发时 ReadAllAsync 退出循环，方法返回。通道设了容量上限时，写满会等，天然形成背压，不会把内存撑爆。` },
        { t: `p`, text: `再看失败重试：次数有限、间隔递增，三次都不过就交给死信。` },
        { t: `code`, lang: `csharp`, code: `for (var attempt = 1; attempt <= 3; attempt++)\n{\n    try { await SendAsync(job); break; }\n    catch (Exception) when (attempt < 3)\n    {\n        await Task.Delay(TimeSpan.FromSeconds(Math.Pow(5, attempt)));\n    }\n}` },
        { t: `p`, text: `三次都失败就落到循环外，写进死信表；退避用 5 的幂，别用固定一秒。这个写法只适合可重入的任务，扣款这类要先做幂等，否则重试就是重复扣。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">请求只负责投单，后厨慢慢做</text><rect x="26" y="78" width="122" height="60" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="87" y="104" font-size="14" text-anchor="middle" fill="#1a2233">接口收请求</text><text x="87" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">投单后返回</text><rect x="178" y="78" width="132" height="60" rx="10" fill="#2456b8"/><text x="244" y="104" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">队列</text><text x="244" y="124" font-size="14" text-anchor="middle" fill="#dce7f8">Channel 或 Redis</text><rect x="340" y="78" width="132" height="60" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="406" y="104" font-size="14" text-anchor="middle" fill="#1a2233">后台服务</text><text x="406" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">一直取</text><rect x="502" y="78" width="108" height="60" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="556" y="104" font-size="14" text-anchor="middle" fill="#1a2233">执行</text><text x="556" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">成功出队</text><path d="M148 108H174M310 108H336M472 108H498" stroke="#2456b8" stroke-width="3"/><polygon points="176,108 166,102 166,114" fill="#2456b8"/><polygon points="338,108 328,102 328,114" fill="#2456b8"/><polygon points="500,108 490,102 490,114" fill="#2456b8"/><rect x="300" y="180" width="200" height="56" rx="10" fill="#8a4308"/><text x="400" y="204" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">失败：退避重试</text><text x="400" y="226" font-size="14" text-anchor="middle" fill="#f6e2cf">间隔递增，次数有限</text><rect x="60" y="180" width="200" height="56" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="160" y="204" font-size="14" text-anchor="middle" fill="#1a2233">仍失败：进死信表</text><text x="160" y="226" font-size="14" text-anchor="middle" fill="#8a4308">别堵住后面的单</text><path d="M556 138V156H400V176" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="6 5"/><polygon points="400,178 394,166 406,166" fill="#8a4308"/><path d="M300 208H264" stroke="#8a4308" stroke-width="2.5"/><polygon points="262,208 272,202 272,214" fill="#8a4308"/><text x="320" y="272" font-size="14" text-anchor="middle" fill="#5c6a80">幂等靠业务唯一号：同一张单只出一份菜</text></svg>`, caption: `投单与做菜分开，失败有退路，重复有幂等兜底。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `在请求线程里 Task.Run 发邮件：进程一重启任务就没了，也没有重试。`,
          `消费端不幂等：消息重复投递，用户被扣两次钱。`,
          `重试没有上限也不退避：坏消息把 CPU 和日志刷满。`,
          `队列放进程内又部署多副本：每个副本各跑一份，任务被做多次。`,
          `停机不给缓冲：滚动发布时正在处理的任务被硬切。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 IHostedService，每秒往控制台打一行心跳，验证它随应用启停。`,
          `用 Channel 做一个有界队列，塞满一百条观察写入方会不会被挡住。`,
          `给一个会失败的任务加三次退避重试，记录每次间隔。`,
          `给任务加业务唯一号，重复投递两次，确认只处理一次。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：请求投单、后台做菜；重试要退避，重复要靠幂等，停机要留时间。` }
      ]
    },
    {
      id: `csx10`,
      title: `第 10 课 · Unity：脚本生命周期`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：记住 Unity 脚本的回调顺序，知道每个阶段能安全访问什么，并把物理、输入、相机跟随放到正确的回调里。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `Unity 的脚本不是你自己 new 的，是引擎按场景和预制体创建，再按固定顺序回调。Awake 在对象实例化时调用，用来拿引用、初始化自己；Start 在第一次 Update 之前调用一次，这时其他对象的 Awake 都跑完了，适合访问别人。` },
        { t: `p`, text: `OnEnable 与 OnDisable 是配对开关，启用禁用都会走；Update 每帧一次，帧率不固定；FixedUpdate 按固定时间步长跑，物理计算放这里；LateUpdate 在所有 Update 之后，相机跟随放这里才不会抖。类比：Update 是心跳，FixedUpdate 是节拍器，LateUpdate 是散场后关灯的人。` },
        { t: `p`, text: `组件是挂在 GameObject 上的能力块，预制体是预先配好组件和字段的对象模板。预制体实例改了字段不会回写模板；要批量改就改模板本身。` },
        { t: `p`, text: `Time.deltaTime 是这一帧花了多久，位移乘上它才不受帧率影响；把 Time.timeScale 设 0 会冻结按 deltaTime 走的逻辑，但 Update 本身还在跑。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `用 Awake 缓存刚体与动画组件，避免每帧查找。`,
          `用 Start 订阅别的对象事件，确保对方初始化已完成。`,
          `FixedUpdate 里加力，Update 里读输入，LateUpdate 里跟相机。`,
          `用预制体做子弹与敌人，实例化后只改必要字段。`
        ]},
        { t: `h2`, text: `演示：把力放进固定步长` },
        { t: `p`, text: `这段只在 Awake 取一次引用，之后固定步长里施加力。` },
        { t: `code`, lang: `csharp`, code: `using UnityEngine;\n\npublic class Mover : MonoBehaviour\n{\n    private Rigidbody _body;\n    void Awake() => _body = GetComponent<Rigidbody>();\n\n    void FixedUpdate()\n    {\n        _body.AddForce(Vector3.forward * 10f);\n    }\n}` },
        { t: `p`, text: `Awake 里只拿一次组件引用，之后每帧直接用；力放在 FixedUpdate，步长固定，不同帧率下表现一致。若把 AddForce 写进 Update，帧率高的机器会施加更多次力，速度就不一样了。` },
        { t: `p`, text: `再看回调顺序，这一串决定了「谁能安全访问谁」。` },
        { t: `code`, lang: `csharp`, code: `void Awake() => Debug.Log("Awake");\nvoid OnEnable() => Debug.Log("OnEnable");\nvoid Start() => Debug.Log("Start");\nvoid Update() => Debug.Log("Update");\nvoid LateUpdate() => Debug.Log("LateUpdate");\nvoid OnDisable() => Debug.Log("OnDisable");` },
        { t: `p`, text: `启动后顺序是 Awake、OnEnable、Start，然后每帧 Update、LateUpdate；禁用或销毁时打 OnDisable。记这个顺序是为了知道边界：Start 里访问别人最稳，Awake 里别人可能还没初始化。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 260"><rect x="16" y="16" width="608" height="228" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一帧里的回调顺序</text><rect x="22" y="74" width="108" height="62" rx="10" fill="#2456b8"/><text x="76" y="100" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">Awake</text><text x="76" y="122" font-size="14" text-anchor="middle" fill="#dce7f8">拿引用</text><rect x="142" y="74" width="108" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="196" y="100" font-size="14" text-anchor="middle" fill="#1a2233">OnEnable</text><text x="196" y="122" font-size="14" text-anchor="middle" fill="#5c6a80">每次启用</text><rect x="262" y="74" width="108" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="316" y="100" font-size="14" text-anchor="middle" fill="#1a2233">Start</text><text x="316" y="122" font-size="14" text-anchor="middle" fill="#5c6a80">只调一次</text><rect x="382" y="74" width="108" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="436" y="100" font-size="14" text-anchor="middle" fill="#1a2233">Update</text><text x="436" y="122" font-size="14" text-anchor="middle" fill="#5c6a80">每帧一次</text><rect x="502" y="74" width="108" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="556" y="100" font-size="14" text-anchor="middle" fill="#1a2233">LateUpdate</text><text x="556" y="122" font-size="14" text-anchor="middle" fill="#5c6a80">相机跟随</text><path d="M130 105H138M250 105H258M370 105H378M490 105H498" stroke="#2456b8" stroke-width="3"/><polygon points="140,105 130,99 130,111" fill="#2456b8"/><polygon points="260,105 250,99 250,111" fill="#2456b8"/><polygon points="380,105 370,99 370,111" fill="#2456b8"/><polygon points="500,105 490,99 490,111" fill="#2456b8"/><path d="M556 150V172H382V186" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="6 5"/><polygon points="382,188 376,176 388,176" fill="#8a4308"/><text x="320" y="210" font-size="14" text-anchor="middle" fill="#8a4308">Update 到 LateUpdate 每帧循环一次</text><text x="320" y="234" font-size="14" text-anchor="middle" fill="#5c6a80">物理放 FixedUpdate，它按固定步长单独跑</text></svg>`, caption: `顺序决定边界：Awake 管自己，Start 才敢碰别人，LateUpdate 收尾。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `在 Awake 里访问另一个对象的字段：对方 Awake 还没跑，拿到 null。`,
          `每帧 GetComponent：开销大，Awake 缓存一次就够。`,
          `物理写进 Update：帧率一变，受力次数就变，手感漂移。`,
          `在预制体实例上改字段以为模板也变：实例与模板是两份。`,
          `FixedUpdate 里乘 deltaTime 做位移：固定步长下它已是常数，容易重复缩放。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个脚本按顺序打印六个回调，运行后把实际顺序抄下来。`,
          `让一个物体在 FixedUpdate 受力、另一个在 Update 位移，比较不同帧率下的差异。`,
          `做一个预制体，实例化三份分别改颜色，确认互不影响。`,
          `把相机跟随从 Update 挪到 LateUpdate，观察画面是否更稳。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：Awake 管自己，Start 碰别人，Update 是心跳，FixedUpdate 是节拍器。` }
      ]
    },
    {
      id: `csx11`,
      title: `第 11 课 · 桌面：WPF 数据绑定`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把界面和 ViewModel 用绑定连起来，会发属性变更通知、会用命令，并知道绑定写错时去哪里找线索。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `XAML 描述界面，Binding 把控件属性和 ViewModel 属性连起来。默认单向：源变，界面变。要双向就写 TwoWay，比如输入框。绑定引擎靠反射找属性名，名字写错不会编译报错，只在输出窗口打一行警告。` },
        { t: `p`, text: `源变了界面怎么知道？源对象实现 INotifyPropertyChanged，在 setter 里触发 PropertyChanged，把属性名传出去。不实现也能绑，但改值界面不动。类比：木偶不喊一声，提线的人就不知道要动哪根线。` },
        { t: `p`, text: `命令把按钮点击变成 ViewModel 里的方法：ICommand 的 CanExecute 决定按钮灰不灰，Execute 执行。这样 ViewModel 不引用任何控件，可以单独测试。` },
        { t: `p`, text: `DataContext 是绑定的默认源，通常在窗口构造时设成 ViewModel。集合用 ObservableCollection，增删会自动通知；普通 List 改了界面不刷新。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `登录窗口把用户名密码绑到 ViewModel，按钮用命令触发。`,
          `列表页绑 ObservableCollection，新增一行界面自动出现。`,
          `用 CanExecute 让保存按钮在必填项为空时变灰。`,
          `把 ViewModel 单独跑单元测试，不启动界面。`
        ]},
        { t: `h2`, text: `演示：让属性开口说话` },
        { t: `p`, text: `这个 ViewModel 在 setter 里发通知，界面上的输入框才会跟着变。` },
        { t: `code`, lang: `csharp`, code: `public sealed class LoginVm : INotifyPropertyChanged\n{\n    private string _name = "";\n    public string Name\n    {\n        get => _name;\n        set { _name = value; PropertyChanged?.Invoke(this,\n            new PropertyChangedEventArgs(nameof(Name))); }\n    }\n    public event PropertyChangedEventHandler? PropertyChanged;\n}` },
        { t: `p`, text: `nameof(Name) 拼错编译器会报，比手写字符串安全；PropertyChanged 可能为 null，用 ?. 调。XAML 那一侧只需要一行绑定。` },
        { t: `code`, lang: `text`, code: `<TextBox Text="{Binding Name, Mode=TwoWay, UpdateSourceTrigger=PropertyChanged}" />\n<Button Content="登录" Command="{Binding LoginCommand}" />` },
        { t: `p`, text: `TwoWay 让输入写回源；UpdateSourceTrigger=PropertyChanged 让每敲一个字就回写，默认是失焦才写。Command 绑到 ViewModel 的 ICommand，界面上没有一行事件处理代码。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 260"><rect x="16" y="16" width="608" height="228" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">绑定是线，通知是木偶开口</text><rect x="36" y="80" width="166" height="80" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="119" y="108" font-size="15" text-anchor="middle" fill="#1a2233">XAML 控件</text><text x="119" y="132" font-size="14" text-anchor="middle" fill="#5c6a80">TextBox 文本</text><text x="119" y="152" font-size="14" text-anchor="middle" fill="#5c6a80">Button 命令</text><rect x="246" y="80" width="166" height="80" rx="11" fill="#2456b8"/><text x="329" y="108" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">ViewModel</text><text x="329" y="132" font-size="14" text-anchor="middle" fill="#dce7f8">Name 属性</text><text x="329" y="152" font-size="14" text-anchor="middle" fill="#dce7f8">LoginCommand</text><rect x="456" y="80" width="150" height="80" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="531" y="108" font-size="15" text-anchor="middle" fill="#1a2233">Model 与服务</text><text x="531" y="132" font-size="14" text-anchor="middle" fill="#5c6a80">数据库、接口</text><text x="531" y="152" font-size="14" text-anchor="middle" fill="#5c6a80">被调用</text><path d="M202 100H242" stroke="#2456b8" stroke-width="3"/><polygon points="244,100 234,94 234,106" fill="#2456b8"/><path d="M242 140H206" stroke="#8a4308" stroke-width="3" stroke-dasharray="6 5"/><polygon points="204,140 214,134 214,146" fill="#8a4308"/><text x="223" y="92" font-size="14" text-anchor="middle" fill="#2456b8">绑值</text><text x="223" y="160" font-size="14" text-anchor="middle" fill="#8a4308">通知</text><path d="M412 120H452" stroke="#2456b8" stroke-width="3"/><polygon points="454,120 444,114 444,126" fill="#2456b8"/><text x="320" y="206" font-size="14" text-anchor="middle" fill="#5c6a80">属性变了要发 PropertyChanged，界面才会重读</text><text x="320" y="232" font-size="14" text-anchor="middle" fill="#8a4308">绑定路径写错不报编译错，只去输出窗口找警告</text></svg>`, caption: `绑值是一条线，通知是木偶主动开口；不开口，线就不会动。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `绑定属性名拼错：不报编译错，只在输出窗口打 path error，界面一片空白。`,
          `源不实现 INotifyPropertyChanged：后台改了值，界面一动不动。`,
          `在后台线程改绑定集合：抛 InvalidOperationException，要切回界面线程。`,
          `用 List 绑列表：增删不通知，界面还是旧内容。`,
          `在 ViewModel 里直接引用控件：测试跑不起来，分层也破了。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `做一个登录窗口，两个输入框绑 ViewModel，按钮在都非空时才可点。`,
          `把 List 换成 ObservableCollection，验证新增一行界面自动出现。`,
          `故意把绑定路径写错，去输出窗口找到那条警告并抄下来。`,
          `给 ViewModel 写单元测试，验证 CanExecute 在空输入时为 false。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：绑定是线，通知是木偶开口；ViewModel 不认识控件，界面才会自己跟着变。` }
      ]
    },
    {
      id: `csx12`,
      title: `第 12 课 · 就业方向与后续发展`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把前十一课的本事换成能被验收的东西——五条路线，每条一个能独立做完的项目、一份验收标准和作品集落点。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `前面讲了运行时、GC、并发、Web、数据、游戏与桌面。这些点单独拿出来都不算本事，用人单位看的是你能不能把其中一串接成一个能跑、能被验收的东西。` },
        { t: `p`, text: `五条路线对应五种交付物：服务、游戏 demo、桌面工具、云上任务、开发工具。招聘方像食客，不看你背了多少菜谱，只看端上来的那盘菜；选一条，把项目做到别人克隆下来能跑，再谈别的。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `说得清一个请求从进站到落库经过哪几层，出问题能定位到层。`,
          `能独立把一个小服务从建库、迁移、鉴权做到部署。`,
          `能判断一段代码慢在 JIT、GC 还是数据库往返。`,
          `面试时能拿出仓库与验收数字，而不是只列框架名。`
        ]},
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">五条路线，收在同一个交付物上</text><rect x="30" y="66" width="110" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="85" y="93" font-size="14" text-anchor="middle" fill="#1a2233">.NET 后端</text><rect x="152" y="66" width="110" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="207" y="93" font-size="14" text-anchor="middle" fill="#1a2233">Unity 游戏</text><rect x="274" y="66" width="120" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="334" y="93" font-size="14" text-anchor="middle" fill="#1a2233">桌面与上位机</text><rect x="406" y="66" width="110" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="461" y="93" font-size="14" text-anchor="middle" fill="#1a2233">云与自动化</text><rect x="528" y="66" width="82" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="569" y="93" font-size="14" text-anchor="middle" fill="#1a2233">工具链</text><path d="M85 110L180 158M207 110L250 158M334 110V158M461 110L410 158M569 110L470 158" stroke="#8a4308" stroke-width="2.5"/><rect x="140" y="162" width="360" height="60" rx="10" fill="#2456b8"/><text x="320" y="186" font-size="16" font-weight="700" text-anchor="middle" fill="#ffffff">一个能独立交付的项目</text><text x="320" y="210" font-size="14" text-anchor="middle" fill="#dce7f8">有验收数字，别人能照着跑一遍</text><text x="320" y="250" font-size="14" text-anchor="middle" fill="#5c6a80">简历收口：仓库能跑，README 第一段讲问题与结果</text></svg>`, caption: `路线按你能交付什么来分，不按你会哪个框架来分。` },
        { t: `h2`, text: `五条路线，每条都要有验收` },
        { t: `p`, text: `一、.NET 后端工程师。项目：一个 ASP.NET Core 加 EF Core 的订单服务，带 JWT 鉴权、迁移、分页与缓存。验收：鉴权失败回 401、迁移可回滚、压测有 QPS 与 P99、能讲清一次故障的降级。要补：SQL 调优、容器部署、可观测性。落点：README 放架构图与压测结果。` },
        { t: `p`, text: `二、Unity 游戏工程师。项目：一个可玩的小 demo，两关、存档、设置菜单。验收：玩法闭环能从头玩到尾、存档能读回、目标机型 60 帧、Windows 与 WebGL 都能构建。要补：Shader、资源热更、性能剖析。落点：三十秒实机视频加构建产物。` },
        { t: `p`, text: `三、桌面与工业上位机工程师。项目：一个 WPF 或 Avalonia 工具，串口或 TCP 采数、实时曲线、日志、安装包。验收：断线自动重连、日志按天切分、干净机器一次装好、连续跑 24 小时不崩。要补：多线程采集、协议解析、现场部署。落点：一篇现场踩坑记录。` },
        { t: `p`, text: `四、云服务与自动化工程师。项目：一个云上后台任务或运维工具，队列、重试、监控、成本看板。验收：失败有重试与死信、指标能看、账单有对比、密钥不进代码。要补：容器、CI、云厂商 SDK。落点：一张成本前后对比图。` },
        { t: `p`, text: `五、工具链工程师。项目：一个 Roslyn 分析器或代码生成器。验收：规则有诊断编号与文档、能自动修复、有单元测试、能打包成 NuGet 被别的项目引用。要补：编译器 API、语法树、打包发布。落点：一条被真实项目采用的记录。` },
        { t: `h2`, text: `后续发展` },
        { t: `ul`, items: [
          `往深：读运行时与框架源码，把一次卡顿追到具体子系统。`,
          `往广：补数据库、网络、操作系统，排查不再停在应用层。`,
          `往开源：给用到的库提 PR，学会读别人的设计与测试。`,
          `往证书与深造：系统设计或云厂商认证，配一个真实项目才有用。`,
          `往跨领域：工业、医疗、金融选一个，业务知识才是门槛。`
        ]},
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `简历列十个框架，没有一个仓库能从克隆跑到部署。`,
          `项目只有截图没有数字，说不清 QPS、帧率或安装成功率。`,
          `把教程项目改个名字当作品，面试官一问边界就露。`,
          `只写代码不看线上，出故障时定位不到是哪一层。`,
          `只追新技术不看旧系统，进公司第一年都在维护存量代码。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `选一条路线，写下两周内要交付的项目、三条验收标准与一条演示路径。`,
          `给现有项目补一份可复跑的验收记录：环境、步骤、数字。`,
          `找一个同学从零跑你的仓库，记下卡住的步骤并修掉。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：方向按交付物分，作品按验收说话；仓库能跑、数字能复现，机会才落到你身上。` }
      ]
    }
  ],
};
