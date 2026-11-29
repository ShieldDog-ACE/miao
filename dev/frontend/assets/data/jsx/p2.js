/* 喵站 · JavaScript 精通 正文分部 p2：第 7–12 课
 *
 * 导出 window.MIAO_JSX_P2 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。 */
window.MIAO_JSX_P2 = {
  chapters: [
    {
      id: `jsx07`,
      title: `第 7 课 · Node：HTTP 服务`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用内置模块起一个能用的服务，弄清请求体为什么是流、路由该在哪一步匹配、响应为什么只能收尾一次，以及异步异常该怎么接住。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `http 模块给你一个回调，每来一个请求调一次。req 是可读流：请求行和头先到，body 按块陆续到达，所以不能假设一次 data 事件就拿到完整内容。res 是可写流，状态码、头、body 都从它出去，而且一次请求只能收尾一次。` },
        { t: `p`, text: `路由就是拿方法与路径去匹配处理器。方法不对回 405，路径没有回 404，请求体解析失败回 400，处理器里抛错回 500。状态码是给机器看的，响应体是给人看的，两者要同时正确；只改文案不改状态码，监控永远发现不了异常。` },
        { t: `p`, text: `错误处理有一条铁律：异步回调里抛出的异常没人接，整个进程会退出。所以每个处理器要么用 try/catch 包住异步段，要么在末尾挂 catch，把错误翻成 500 并记日志，不要把堆栈原样发给客户端，那等于把目录结构送给攻击者。` },
        { t: `p`, text: `打个比方：服务像餐馆的点单窗口。req 是顾客递进来的单子，还可能分几次递；res 是你递出去的托盘，一单只能上一次菜，上完再上就报错。后厨着火必须有人接住，否则整个窗口停摆。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `起一个只有健康检查与两条业务路由的服务，能分清 404 与 405。`,
          `给接口加请求体上限，超大请求直接拒绝而不是拖垮进程。`,
          `用统一错误结构，让前端与监控都能读懂失败原因。`,
          `给每个请求记一条日志：方法、路径、状态码、耗时。`
        ]},
        { t: `h2`, text: `演示：一个最小服务与一段读体逻辑` },
        { t: `p`, text: `下面只有健康检查，其余路径统一 404。用 node server.mjs 启动，再用 curl 访问本地 3000 端口的 /health。` },
        { t: `code`, lang: `javascript`, code: `import http from "node:http";
const server = http.createServer(function (req, res) {
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end('{"ok":true}');
    return;
  }
  res.writeHead(404, { "content-type": "application/json" });
  res.end('{"error":"not found"}');
});
server.listen(3000);` },
        { t: `p`, text: `两个分支都以 res.end 收尾。漏掉它，客户端会一直挂着直到超时；第二次调用则报 ERR_STREAM_WRITE_AFTER_END。下一段读请求体：分块到达要自己拼，并设上限。` },
        { t: `code`, lang: `javascript`, code: `function readBody(req, limit) {
  return new Promise(function (resolve, reject) {
    let size = 0; const chunks = [];
    req.on("data", function (c) {
      size += c.length;
      if (size > limit) { reject(new Error("body too large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", function () { resolve(Buffer.concat(chunks).toString("utf8")); });
    req.on("error", reject);
  });
}` },
        { t: `p`, text: `上限先判再拼，超大请求立刻断开，内存不会被一个恶意的 POST 拖爆。拼完统一解码成字符串，再交给 JSON 解析与字段校验。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">头先到，body 流式到达，响应只能写一次</text><rect x="32" y="76" width="138" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="101" y="100" font-size="15" text-anchor="middle" fill="#1a2233">请求行与头</text><text x="101" y="122" font-size="14" text-anchor="middle" fill="#5c6a80">方法 路径</text><rect x="186" y="76" width="138" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="255" y="100" font-size="15" text-anchor="middle" fill="#1a2233">路由匹配</text><text x="255" y="122" font-size="14" text-anchor="middle" fill="#5c6a80">404 与 405</text><rect x="340" y="76" width="138" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="409" y="100" font-size="15" text-anchor="middle" fill="#1a2233">处理器</text><text x="409" y="122" font-size="14" text-anchor="middle" fill="#5c6a80">业务逻辑</text><rect x="494" y="76" width="138" height="62" rx="10" fill="#2456b8"/><text x="563" y="100" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">res.end</text><text x="563" y="122" font-size="14" text-anchor="middle" fill="#dce7f8">只写一次</text><path d="M172 107H182M324 107H336M480 107H490" stroke="#2456b8" stroke-width="3"/><polygon points="184,107 174,101 174,113" fill="#2456b8"/><polygon points="338,107 328,101 328,113" fill="#2456b8"/><polygon points="492,107 482,101 482,113" fill="#2456b8"/><text x="320" y="182" font-size="14" text-anchor="middle" fill="#8a4308">body 是流：分块到达，自己拼起来并设上限，否则一个大请求能打满内存</text><text x="320" y="214" font-size="14" text-anchor="middle" fill="#5c6a80">忘写 end 连接挂到超时；写两次报 ERR_STREAM_WRITE_AFTER_END</text><text x="320" y="246" font-size="14" text-anchor="middle" fill="#5c6a80">异步回调抛错没人接，进程退出，线上表现为服务反复重启</text><text x="320" y="276" font-size="14" text-anchor="middle" fill="#5c6a80">状态码给机器看，响应体给人看，两者都要对</text></svg>`, caption: `请求头先到、body 后到、响应只能收尾一次，三道边界都要守住。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `忘写 res.end()，浏览器一直转圈到超时，服务端连接被占住。`,
          `处理器里的异步操作抛错没人接，进程直接退出，表现为服务反复重启。`,
          `不限制 body 大小，一个超大 POST 把内存打满。`,
          `所有错误都回 200 带一句提示，监控与前端都当成功。`,
          `路径匹配用前缀判断，/api/users 会误命中 /api/users/1/delete 这类长路径。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给最小服务加两条路由：GET /items 与 POST /items，POST 收 JSON 并校验必填字段。`,
          `写一个统一错误响应函数，让 400、404、405、500 结构一致。`,
          `用 curl 打三种异常：超大 body、非法 JSON、不存在路径，记录状态码。`,
          `加一层请求日志，输出方法、路径、状态码与耗时。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：请求是流，响应只能收尾一次，异步错误必须自己接住；状态码错了，日志再漂亮也没用。` }
      ]
    },
    {
      id: `jsx08`,
      title: `第 8 课 · 数据库：SQL 事务`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：说清事务为什么必须锁在同一条连接上、参数化查询挡住了什么、回滚靠什么生效，并写出一个能重复执行的迁移脚本。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `连接是昂贵资源，所以用连接池复用：每次借一条，用完归还。事务必须固定在同一个连接上，因为 BEGIN 与 COMMIT 是连接级的状态；两条语句如果落在不同连接，回滚就落空，前面改的数据留在库里。` },
        { t: `p`, text: `参数化查询把 SQL 文本和参数分开发给数据库，由驱动绑定，用户输入永远只是值，不会变成语法。字符串拼接则相反：引号一闭合，后面的内容就成了新语句，注入就是这么来的。` },
        { t: `p`, text: `事务的骨架是 BEGIN、若干语句、COMMIT 或 ROLLBACK。中途任何一步失败都要回滚，否则改了一半的数据留在库里。长事务会长时间持锁，其他写入只能排队，所以事务里不要调外部接口。` },
        { t: `p`, text: `打个比方：事务像快递打包，所有东西装进同一个箱子，封箱才发出去，中途发现装错就整箱退回。连接池像共享单车桩，你必须从同一个桩取车还车，这趟行程才算完整。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一段转账：扣款与入账要么都成，要么都不成。`,
          `看到拼接 SQL 的代码，能立刻改成参数化写法。`,
          `把表结构变更做成可回放的迁移，而不是手改线上。`,
          `排查连接池耗尽时，知道先查没提交的事务。`
        ]},
        { t: `h2`, text: `演示：先看语句，再看绑定` },
        { t: `p`, text: `下面三条语句必须在同一个连接里顺序执行。把 COMMIT 换成 ROLLBACK，两条 UPDATE 的效果一起消失。` },
        { t: `code`, lang: `text`, code: `BEGIN;
UPDATE account SET balance = balance - 100 WHERE id = 1;
UPDATE account SET balance = balance + 100 WHERE id = 2;
COMMIT;` },
        { t: `p`, text: `回滚之所以有效，是因为改动还没成为最终状态，数据库靠日志把它撤销。如果第二条语句跑在另一条连接上，那条连接根本不知道这边开过事务。` },
        { t: `p`, text: `第二段用 Node 22 以上内置的 sqlite 模块，演示预编译语句与占位符：问号只接值，接不了语法。` },
        { t: `code`, lang: `javascript`, code: `import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE t (id INTEGER, v TEXT)");
const ins = db.prepare("INSERT INTO t VALUES (?, ?)");
ins.run(1, "a");
const row = db.prepare("SELECT v FROM t WHERE id = ?").get(1);
console.log(row.v);` },
        { t: `p`, text: `输出 a。把最后一句换成拼接字符串，只要参数里带一个引号，语句结构就被改写，这就是注入的入口；绑定参数则永远只是值。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">事务必须锁在同一条连接上</text><rect x="32" y="64" width="160" height="150" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="112" y="88" font-size="15" text-anchor="middle" fill="#1a2233">连接池</text><rect x="48" y="102" width="128" height="24" rx="6" fill="#eef3fb" stroke="#2456b8" stroke-width="1.5"/><text x="112" y="119" font-size="14" text-anchor="middle" fill="#1a2233">连接 A</text><rect x="48" y="134" width="128" height="24" rx="6" fill="#2456b8"/><text x="112" y="151" font-size="14" text-anchor="middle" fill="#ffffff">连接 B</text><rect x="48" y="166" width="128" height="24" rx="6" fill="#eef3fb" stroke="#2456b8" stroke-width="1.5"/><text x="112" y="183" font-size="14" text-anchor="middle" fill="#1a2233">连接 C</text><path d="M194 146H216" stroke="#2456b8" stroke-width="3"/><polygon points="218,146 208,140 208,152" fill="#2456b8"/><rect x="220" y="72" width="150" height="48" rx="10" fill="#2456b8"/><text x="295" y="102" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">BEGIN</text><rect x="220" y="136" width="150" height="48" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="295" y="166" font-size="15" text-anchor="middle" fill="#1a2233">两条 UPDATE</text><rect x="220" y="200" width="150" height="48" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="295" y="230" font-size="14" text-anchor="middle" fill="#8a4308">COMMIT 或 ROLLBACK</text><path d="M295 122V132M295 186V196" stroke="#5c6a80" stroke-width="2.5"/><polygon points="295,134 289,124 301,124" fill="#5c6a80"/><polygon points="295,198 289,188 301,188" fill="#5c6a80"/><text x="454" y="104" font-size="14" fill="#5c6a80">同一条连接，才能保证</text><text x="454" y="130" font-size="14" fill="#5c6a80">BEGIN 与 COMMIT 成对</text><text x="454" y="164" font-size="14" fill="#8a4308">中途失败就整箱退回</text><text x="454" y="190" font-size="14" fill="#8a4308">换条连接，回滚落空</text><text x="454" y="224" font-size="14" fill="#5c6a80">占位符只接值</text><text x="454" y="250" font-size="14" fill="#5c6a80">不接语法</text></svg>`, caption: `连接 B 借出来跑完整段事务；换一条连接，BEGIN 与回滚都失效。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `用连接池的 query 方法跑事务，每条语句可能拿不同连接，BEGIN 白写，回滚不掉。`,
          `拼接 SQL 字符串，参数里一个引号就能改写语句，报语法错或绕过条件。`,
          `忘 COMMIT 又没 ROLLBACK，连接被占住，池耗尽后所有请求超时。`,
          `长事务里调外部接口，锁持有几秒，其他写入全部排队。`,
          `直接改线上表结构不做迁移，回滚无路，各环境结构漂移。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `用 sqlite3 写一个转账事务，中途故意抛错，验证两边余额都没变。`,
          `写注入样例与参数化样例各一份，对比返回的行数。`,
          `写一个最小迁移脚本：按版本顺序执行、失败即停、记录已应用版本。`,
          `模拟池耗尽：开五个事务不提交，观察第六个请求等多久。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：事务是一条连接上的连续动作，参数化让输入只当值；封箱才发，出错整箱退回。` }
      ]
    },
    {
      id: `jsx09`,
      title: `第 9 课 · 全栈：前后端联调`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把契约、鉴权、跨域、错误码四件事一次说清，能判断一次联调失败到底卡在哪一层，并写出统一的请求封装。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `联调第一步不是写代码，是定契约：路径、方法、请求体、响应体、错误码写在一处，前后端照着同一份写。契约漂移是联调最大的时间黑洞，字段名差一个字母，能查一整个下午。` },
        { t: `p`, text: `鉴权有两种常见做法：Cookie 或 Authorization 头。Cookie 加 HttpOnly 与 SameSite 后，脚本读不到，跨站请求也带不出去，比把 token 放本地存储更稳。服务端只校验签名与过期时间；前端判断权限只是体验，不是安全。` },
        { t: `p`, text: `跨域是浏览器的同源策略在拦。跨域请求先发 OPTIONS 预检，服务端回允许的来源、方法与头，浏览器才发真正的请求；带 Cookie 时允许来源不能写星号，还要显式允许凭据。` },
        { t: `p`, text: `打个比方：联调像两家公司对接发货。契约是合同，鉴权是门禁卡，跨域是海关——浏览器先问一句这批货允许进吗，错误码是退货单上写的原因。合同不对，货到了也入不了库。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `定一份接口文档，前后端各写各的也不打架。`,
          `看到跨域报错，能立刻定位是预检没过还是凭据配置错。`,
          `写请求封装统一处理 401、超时与业务错误码。`,
          `设计错误码表，前端能按码给不同提示。`
        ]},
        { t: `h2`, text: `演示：一次请求封装与一次预检响应` },
        { t: `p`, text: `封装把三件事收在一处：带上凭据、解析统一响应体、非 2xx 抛错。调用处只关心数据，不重复判断。` },
        { t: `code`, lang: `javascript`, code: `async function api(path, options) {
  const res = await fetch("/api" + path, Object.assign({ credentials: "include" }, options));
  const body = await res.json();
  if (!res.ok) throw new Error(body.code + " " + body.message);
  return body.data;
}` },
        { t: `p`, text: `预检请求要在路由之前处理，回 204 加几个头就结束。漏了它，浏览器直接判定失败，真正的请求根本不会发出。` },
        { t: `code`, lang: `javascript`, code: `if (req.method === "OPTIONS") {
  res.writeHead(204, {
    "access-control-allow-origin": "https://app.example.com",
    "access-control-allow-credentials": "true",
    "access-control-allow-methods": "GET,POST,PATCH,DELETE",
    "access-control-allow-headers": "content-type,authorization",
  });
  res.end();
  return;
}` },
        { t: `p`, text: `来源写具体域名而不是星号，才允许带凭据；方法与头要列全，否则浏览器会因为某个自定义头不在名单里而拦下真实请求。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">跨域请求：先问一句，再发货</text><rect x="40" y="70" width="150" height="70" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="115" y="96" font-size="15" text-anchor="middle" fill="#1a2233">浏览器</text><text x="115" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">同源策略</text><rect x="450" y="70" width="150" height="70" rx="10" fill="#2456b8"/><text x="525" y="96" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">服务端</text><text x="525" y="118" font-size="14" text-anchor="middle" fill="#dce7f8">允许的来源</text><path d="M192 88H446" stroke="#2456b8" stroke-width="3"/><polygon points="448,88 438,82 438,94" fill="#2456b8"/><text x="320" y="78" font-size="14" text-anchor="middle" fill="#2456b8">① OPTIONS 预检</text><path d="M446 118H192" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="7 5"/><polygon points="190,118 200,112 200,124" fill="#8a4308"/><text x="320" y="138" font-size="14" text-anchor="middle" fill="#8a4308">② 204 加允许的头</text><path d="M192 168H446" stroke="#2456b8" stroke-width="3"/><polygon points="448,168 438,162 438,174" fill="#2456b8"/><text x="320" y="158" font-size="14" text-anchor="middle" fill="#2456b8">③ 真请求，带 Cookie</text><text x="320" y="206" font-size="14" text-anchor="middle" fill="#5c6a80">带凭据时允许来源不能写星号，还要显式允许凭据</text><text x="320" y="236" font-size="14" text-anchor="middle" fill="#8a4308">预检没过，第三条根本不会发出去</text><text x="320" y="266" font-size="14" text-anchor="middle" fill="#5c6a80">401 先刷新一次凭据再重放，不要直接重试</text></svg>`, caption: `预检是海关问话，答对了才发真请求；凭据与来源必须写具体。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `服务端回允许来源星号又要求带 Cookie，浏览器直接拒绝，控制台报 CORS policy。`,
          `不处理 OPTIONS，预检回 405，实际请求根本没发出去。`,
          `401 也自动重试，登录接口被打成重试风暴。`,
          `token 放本地存储又用 innerHTML 渲染用户名，一个注入就全丢。`,
          `各接口错误结构不同，前端写五套分支，新接口又加一套。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `用两个端口起前端与后端，故意触发一次跨域错误，抄下控制台原文再修好。`,
          `设计一份统一响应结构与错误码表，覆盖 400、401、403、404、409、500。`,
          `写一个带续期的请求封装：401 时刷新一次凭据再重放，并防并发重复刷新。`,
          `用 curl 分别验证预检与实际请求，对比两次响应的头。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：契约先定、凭据别让脚本读、预检要答、错误码要统一；四件事缺一件，联调就靠猜。` }
      ]
    },
    {
      id: `jsx10`,
      title: `第 10 课 · 测试：端到端`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把单元、集成、端到端三层各管什么排清楚，学会写可重复的用例，并用条件等待替掉固定 sleep。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `测试分三层：单元测纯函数，毫秒级，数量最多；集成测模块与真实依赖的边界，秒级；端到端起真浏览器走用户路径，十秒级，只覆盖关键流程。三层不是替代关系，越往下越便宜，越往上越接近真实。` },
        { t: `p`, text: `单元测试要隔离：不联网、不读真实时间、不依赖执行顺序。做法是把依赖从参数传进来，测试时换成假实现。集成测试的重点是边界：HTTP 层收到什么、数据库里留下什么。一次只断言一件事，失败信息才指向明确的位置。` },
        { t: `p`, text: `端到端的稳定性全在等待方式上。固定等待在慢机器上照样失败，在快机器上白等；正确做法是轮询条件，元素出现、文字变化、请求完成，满足就继续，超时才判失败。同一个用例连跑三遍都绿，才算稳定。` },
        { t: `p`, text: `打个比方：单元测试像零件质检，每颗螺丝单独量；集成像装配后通电试机；端到端像整车路试。零件不合格别急着路试，但只有路试能发现方向盘装反。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `改一个工具函数，跑一次测试就知道有没有弄坏别处。`,
          `新接口上线前，用集成测试锁住状态码与响应结构。`,
          `端到端只留登录、下单、支付三条主路径，几分钟跑完。`,
          `测试失败时，一眼看出是断言错还是环境没起来。`
        ]},
        { t: `h2`, text: `演示：最小断言与条件等待` },
        { t: `p`, text: `下面手写一个最小断言与一条表驱动用例，不依赖任何测试框架，先看清结构：输入、期望、比较。` },
        { t: `code`, lang: `javascript`, code: `function expect(actual, want) {
  if (actual !== want) throw new Error("期望 " + want + "，实际 " + actual);
}
function slug(s) {
  return s.trim().toLowerCase().split(/[ ]+/).join("-");
}
const cases = [[" Hello World ", "hello-world"], ["A  B", "a-b"]];
for (const c of cases) expect(slug(c[0]), c[1]);
console.log("通过 " + cases.length + " 条");` },
        { t: `p`, text: `输出 通过 2 条。真实项目里把 expect 换成框架断言，把 cases 换成用例文件，骨架完全一样；先跑通骨架，再往用例里填边界。下一段是端到端通用的条件等待：每 50 毫秒查一次，成立就返回，超时就抛错。` },
        { t: `code`, lang: `javascript`, code: `async function waitFor(check, timeout) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await check()) return true;
    await new Promise(function (r) { setTimeout(r, 50); });
  }
  throw new Error("等待超时");
}` },
        { t: `p`, text: `所有等待都走它，测试就不会因为机器快慢而时红时绿；失败信息也能说清是哪个条件没等到。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">测试金字塔：越往上越慢，数量越少</text><rect x="235" y="62" width="170" height="52" rx="10" fill="#2456b8"/><text x="320" y="84" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">端到端 几条</text><text x="320" y="104" font-size="14" text-anchor="middle" fill="#dce7f8">十秒级 真浏览器</text><rect x="170" y="126" width="300" height="52" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="148" font-size="15" text-anchor="middle" fill="#1a2233">集成 几十条</text><text x="320" y="168" font-size="14" text-anchor="middle" fill="#5c6a80">秒级 接口与数据库边界</text><rect x="100" y="190" width="440" height="52" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="212" font-size="15" text-anchor="middle" fill="#1a2233">单元 数百条</text><text x="320" y="232" font-size="14" text-anchor="middle" fill="#5c6a80">毫秒级 纯函数与假依赖</text><text x="320" y="268" font-size="14" text-anchor="middle" fill="#8a4308">端到端只覆盖关键路径：登录、下单、支付</text></svg>`, caption: `三层各管一段：单元最便宜、端到端最像真实用户。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `用固定等待等元素，慢机器上照样失败，快机器上白等。`,
          `测试之间共享数据库状态，单跑绿、全跑红，顺序一变就崩。`,
          `只测正常路径，线上第一次 401 就白屏。`,
          `断言内部函数被调用几次，重构就红，测试变成负担。`,
          `端到端铺得太宽，跑十分钟，没人愿意在提交前跑。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给演示里的 slug 函数补六条边界用例，含空串、连续空格、中文与超长输入。`,
          `写一条集成测试：起 HTTP 服务，真实发一次 POST，断言状态码与响应体。`,
          `用浏览器自动化写一条登录路径：先错一次密码，再一次正确。`,
          `把一条用固定等待的测试改成条件等待，对比耗时。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：单元求快、集成守边界、端到端只走主路径；等待要等条件，不等时间。` }
      ]
    },
    {
      id: `jsx11`,
      title: `第 11 课 · 安全：XSS`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看清 XSS 的唯一根因与三条入口，会用按上下文的转义、会用 CSP 兜底，并知道 CSRF 与依赖审计各防什么。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `XSS 只有一个根因：把数据当代码执行。三条常见入口：存储型是脏数据进了库，谁访问谁中；反射型是链接参数被直接回显；DOM 型是前端自己把不可信字符串塞进 innerHTML。三种入口，同一条防线。` },
        { t: `p`, text: `防线分两层。第一层是输出转义：文本、属性、地址、脚本字符串各有各的规则，把尖括号与引号换成实体，数据就只是数据。第二层是兜底：内容安全策略禁止内联脚本与未知来源，就算漏了一处，攻击者也跑不起来。Cookie 加 HttpOnly，脚本读不到凭据。` },
        { t: `p`, text: `CSRF 借的是浏览器自动带 Cookie：用户登录着你的站，另一个页面偷偷提交一个表单，Cookie 照样带上。防御靠 SameSite 限制跨站携带，加上一次性令牌或校验来源头。` },
        { t: `p`, text: `打个比方：XSS 像把陌生人写的纸条直接当广播稿念出去，纸条上写着把钥匙交给门口的人，听众照做了。转义就是把纸条当引用念：他说……，让它失去指令的效力。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `看到 innerHTML 拼用户输入，能立刻判断风险并改掉。`,
          `按上下文写转义，而不是一刀切。`,
          `给站点加内容安全策略后，能读懂控制台每一条拦截。`,
          `用锁文件与审计命令挡住有已知漏洞的依赖。`
        ]},
        { t: `h2`, text: `演示：同一份数据，两扇门` },
        { t: `p`, text: `同一份链接参数，写进 textContent 只是文字，写进 innerHTML 就变成 HTML，onerror 这类属性会被执行。差别不在数据，在接收它的那扇门。` },
        { t: `code`, lang: `javascript`, code: `const box = document.querySelector("#box");
const name = new URLSearchParams(location.search).get("name");
box.textContent = name;
// box.innerHTML = name;` },
        { t: `p`, text: `第二段是转义函数，把五个有语法意义的字符换成实体。下面这段能在 Node 里直接跑，输出一串失去语法意义的文本。` },
        { t: `code`, lang: `javascript`, code: `const MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return MAP[c]; });
}
console.log(escapeHtml('<img src=x onerror="alert(1)">'));` },
        { t: `p`, text: `注意这条只适用于 HTML 文本上下文。放进属性要连引号一起处理，放进地址还要校验协议，放进脚本字符串又要另一套规则；用错上下文等于没转义。` },
        { t: `p`, text: `兜底用响应头下发内容安全策略，一条就够挡住大部分内联注入。上线前先开只报告不拦截的模式跑几天，看清哪些旧代码会被打到。` },
        { t: `code`, lang: `javascript`, code: `res.setHeader("content-security-policy",
  "default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'");` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">脏数据进 HTML 有三条路，两道闸</text><rect x="28" y="72" width="160" height="40" rx="8" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="108" y="98" font-size="14" text-anchor="middle" fill="#1a2233">存储型：脏数据进库</text><rect x="28" y="122" width="160" height="40" rx="8" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="108" y="148" font-size="14" text-anchor="middle" fill="#1a2233">反射型：地址回显</text><rect x="28" y="172" width="160" height="40" rx="8" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="108" y="198" font-size="14" text-anchor="middle" fill="#1a2233">DOM 型：前端拼串</text><rect x="250" y="72" width="150" height="140" rx="10" fill="#2456b8"/><text x="325" y="124" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">输出转义</text><text x="325" y="148" font-size="14" text-anchor="middle" fill="#dce7f8">按上下文</text><text x="325" y="170" font-size="14" text-anchor="middle" fill="#dce7f8">文本 属性 地址</text><path d="M190 92H246M190 142H246M190 192H246" stroke="#8a4308" stroke-width="2.5"/><polygon points="248,92 238,86 238,98" fill="#8a4308"/><polygon points="248,142 238,136 238,148" fill="#8a4308"/><polygon points="248,192 238,186 238,198" fill="#8a4308"/><rect x="452" y="104" width="150" height="72" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="527" y="132" font-size="15" text-anchor="middle" fill="#1a2233">页面</text><text x="527" y="154" font-size="14" text-anchor="middle" fill="#5c6a80">只当数据</text><path d="M402 140H448" stroke="#2456b8" stroke-width="3"/><polygon points="450,140 440,134 440,146" fill="#2456b8"/><rect x="250" y="236" width="150" height="40" rx="8" fill="#8a4308"/><text x="325" y="262" font-size="14" text-anchor="middle" fill="#ffffff">CSP 兜底</text><path d="M325 234V216" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="6 5"/><polygon points="325,214 319,226 331,226" fill="#8a4308"/><text x="452" y="240" font-size="14" fill="#5c6a80">Cookie 加 HttpOnly</text><text x="452" y="266" font-size="14" fill="#5c6a80">SameSite 挡 CSRF</text></svg>`, caption: `三条入口汇到转义这一道闸，CSP 是第二道兜底；Cookie 别让脚本读到。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `用 innerHTML 拼用户昵称，一个图片标签的 onerror 就能偷走凭据。`,
          `只转义尖括号不转义引号，属性上下文里照样逃逸。`,
          `前后端都以为对方会转义，结果谁都没转。`,
          `内容安全策略里允许内联脚本，兜底等于没开。`,
          `依赖不锁版本，供应链投毒，安装脚本直接执行。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `在本地页面复现一次 DOM 型 XSS（只弹提示），再用 textContent 修掉。`,
          `写三个转义函数，分别对应 HTML 文本、属性值、地址参数。`,
          `给演示服务加内容安全策略头，观察控制台拦下什么，再逐个修到干净。`,
          `写一个同源自动提交表单的复现页，再用 SameSite 与令牌挡掉。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：数据只能当数据；转义按上下文来，CSP 做兜底，凭据别让脚本摸到。` }
      ]
    },
    {
      id: `jsx12`,
      title: `第 12 课 · 就业方向与后续发展`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把前面十一课的机制与工程本事换成能验收的作品——五条路线，每条一个能独立做完的项目、一份验收清单、一个作品集落点。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `JS 岗位看你两件事：能不能把运行时、渲染与模块这些机制用在真实工程里，能不能独立把一个东西从开发做到上线。前者靠第 1 到第 5 课，后者靠第 6 到第 11 课。面试听懂你讲机制，作品证明你交付过。` },
        { t: `p`, text: `五条路线代价不同。前端岗需求最大、竞争也最挤；Node 后端看你能不能扛住并发与故障；全栈要一个人撑住部署、备份与监控；桌面端冷门但门槛明确；可视化与低代码看重数据量与交互。打个比方，五条路线像五个工地入口，进去干的活不同，交房标准一样：能住、能验收。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `有一个能对外分享的项目，讲得清技术选型与踩过的坑。`,
          `能给一个中型前端定性能预算，并拿数据证明达标。`,
          `能独立部署一个带数据库与鉴权的服务。`,
          `能读懂别人的工程配置，知道哪一层是关键。`
        ]},
        { t: `h2`, text: `五条路线，每条都要有验收` },
        { t: `p`, text: `一、前端工程师。项目：一个响应式 Web 应用，带路由、状态维护、无障碍与性能预算，手段来自第 4 与第 5 课。验收：首屏性能分数达标、键盘能走完全流程、移动端不横向滚动、能一键部署。要补：构建工具与设计系统。落点：仓库首页放性能报告截图与线上地址。` },
        { t: `p`, text: `二、Node 后端工程师。项目：一个 REST 或实时服务，带鉴权、限流、日志与测试，用第 6 到第 8 课的底子。验收：压测下有明确的每秒请求数与延迟分位、异常有结构化日志、关键路径有集成测试、退出码正确。要补：缓存、消息队列、容器化。落点：一份压测报告加一次故障演练记录。` },
        { t: `p`, text: `三、全栈工程师。项目：一个带后台的完整产品，从注册到支付跑通一条业务闭环。验收：部署脚本可重复执行、数据库有备份与恢复演练、监控有一屏、回滚有步骤。要补：SQL 调优、对象存储、支付对接。落点：一张从提交到上线的流水线图。` },
        { t: `p`, text: `四、桌面应用工程师。项目：用 Electron 或 Tauri 做一个跨平台工具，带本地文件读写与离线能力。验收：三平台能打包、自动更新能跑通、断网可用、安装包体积有数。要补：原生能力边界、签名与公证。落点：一次真实用户的崩溃定位记录。` },
        { t: `p`, text: `五、可视化与低代码工程师。项目：一个图表编辑器或拖拽搭建器，支持一万条数据与导出。验收：拖拽稳定在 60 帧、万级数据渲染不卡、配置能导出成 JSON、撤销重做正确。要补：图形学基础、状态维护方案、导出与打印。落点：一个可在线试玩的演示页。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">五条路线，收到同一件证据上</text><rect x="27" y="62" width="106" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="80" y="89" font-size="14" text-anchor="middle" fill="#1a2233">前端</text><rect x="147" y="62" width="106" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="200" y="89" font-size="14" text-anchor="middle" fill="#1a2233">Node 后端</text><rect x="267" y="62" width="106" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="89" font-size="14" text-anchor="middle" fill="#1a2233">全栈</text><rect x="387" y="62" width="106" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="440" y="89" font-size="14" text-anchor="middle" fill="#1a2233">桌面</text><rect x="507" y="62" width="106" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="560" y="89" font-size="14" text-anchor="middle" fill="#1a2233">可视化</text><path d="M80 108L250 172M200 108L280 172M320 108V172M440 108L360 172M560 108L390 172" stroke="#8a4308" stroke-width="2.5"/><polygon points="252,174 240,172 245,161" fill="#8a4308"/><polygon points="282,174 270,172 275,161" fill="#8a4308"/><polygon points="320,174 314,162 326,162" fill="#8a4308"/><polygon points="358,174 350,161 365,172" fill="#8a4308"/><polygon points="388,174 380,161 395,172" fill="#8a4308"/><rect x="150" y="176" width="340" height="64" rx="10" fill="#2456b8"/><text x="320" y="202" font-size="16" font-weight="700" text-anchor="middle" fill="#ffffff">一个能验收的项目</text><text x="320" y="224" font-size="14" text-anchor="middle" fill="#dce7f8">功能完整、有数字、别人能复跑</text><text x="320" y="268" font-size="14" text-anchor="middle" fill="#5c6a80">路线按交付物分，不按会不会某个框架分</text></svg>`, caption: `五条路线分的是交付物，最后都收在一个能被人复跑的项目上。` },
        { t: `h2`, text: `后续发展` },
        { t: `ul`, items: [
          `往架构：把性能预算、部署与故障恢复串成一套可复用的规范。`,
          `往底层：读引擎与浏览器的实现，知道优化为什么有效。`,
          `往业务：选一个行业把数据与流程吃透，技术才换成门槛。`,
          `往开源：把内部工具做成公共包，处理版本与迁移。`,
          `往带人：定接口、做评审、拆任务，交付从个人换成小组。`
        ]},
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `简历写十个框架，没有一个仓库能从克隆跑到上线。`,
          `项目只有截图没有数字，说不出性能、并发与成本。`,
          `把背题当懂机制，一问为什么就接不上。`,
          `只做界面不管部署，交付时卡在环境上。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `选一条路线，写下两周内要交付的项目、技术栈与三条验收标准。`,
          `给现有项目补一份性能记录：首屏时间、最长一帧、包体积。`,
          `找一个同学从零跑一次你的仓库，记下卡住的步骤并修掉。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：路线按交付物选，能力用项目证明；一个能复跑、有数字的仓库，胜过一页堆满名词的简历。` }
      ]
    },
  ],
};
