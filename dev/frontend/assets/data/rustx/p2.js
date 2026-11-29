/* 喵站 · Rust 精通 正文分部 p2：第 7–12 课
 *
 * 导出 window.MIAO_RUSTX_P2 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 代码块按保守写法给出，文中输出是预期结果；抽检过的几段在本机 rustc 1.93 下编过。 */
window.MIAO_RUSTX_P2 = {
  chapters: [
    {
      id: `rux07`,
      title: `第 7 课 · HTTP：HTTP 路由`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：手工从字节流里解出请求行与头，按路径把请求分给处理函数，再按 HTTP 格式把响应写回去，并给中间件留一个位置。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `HTTP/1.1 是文本协议。一个请求就是一行「方法 路径 版本」，若干行「头: 值」，一个空行，再加可选正文。解析没有魔法：按回车换行切行，第一行拆三段，头按第一个冒号切开，读到空行就停。麻烦全在边界——正文多长由 Content-Length 决定，读到的也可能只有半行，得先攒着。` },
        { t: `p`, text: `路由是把路径变成函数。把 /users/7 按斜杠切成两段，跟注册表逐段比：静态段要求字面相等，占位段吃掉一段并存下来。规则得定死优先级，否则 /users/me 和 /users/:id 谁先谁后就成了玄学；常见做法是静态段先比，再试占位段。` },
        { t: `p`, text: `中间件像门口的安检传送带：请求进来先过一道，能加头、能改路径、能直接拦下返回 401；放行就交给下一道，最后到业务。拆成链之后每道只关心一件事，鉴权、日志、压缩互不干扰。` },
        { t: `p`, text: `响应也得自己拼：状态行、Content-Length、Content-Type、空行、正文。少写 Content-Length，客户端可能一直等到连接关闭；多写一个字节，下一个请求就解析错位。keep-alive 下同一条连接会连续来多个请求，每次读完正文必须把游标停在正好下一条的开头。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `一个只读 JSON API：列表与详情两个路由。`,
          `静态文件服务：路径映射到目录，越界路径要挡住。`,
          `请求日志中间件：记录方法、路径、耗时、状态码。`,
          `简易鉴权：检查 Authorization 头，不合格直接 401。`
        ]},
        { t: `h2`, text: `演示 1 · 拆请求行与头` },
        { t: `p`, text: `先不管网络，直接拿一段原始请求文本练手，看三段与头是怎么被切出来的。` },
        { t: `code`, lang: `rust`, code: `fn main() {\n    let raw = "GET /users/7?page=2 HTTP/1.1\\r\\nHost: x\\r\\nAccept: */*\\r\\n\\r\\n";\n    let mut it = raw.split("\\r\\n");\n    let first = it.next().unwrap();\n    let seg: Vec<&str> = first.split(' ').collect();\n    println!("{} {} {}", seg[0], seg[1], seg[2]);\n    for line in it {\n        if line.is_empty() { break; }\n        let (k, v) = line.split_once(':').unwrap();\n        println!("header {} = {}", k.trim(), v.trim());\n    }\n}` },
        { t: `p`, text: `预期输出 GET /users/7?page=2 HTTP/1.1、header Host = x、header Accept = */*。空行让它提前停下，后面的正文不归这里管；真实的解析器还要从请求行尾部切出查询串。` },
        { t: `h2`, text: `演示 2 · 按段路由` },
        { t: `p`, text: `把路径切成段，用切片模式匹配：字面段与占位段写在同一个 match 里，读起来就是一张路由表。` },
        { t: `code`, lang: `rust`, code: `fn route(path: &str) -> (&'static str, Option<u32>) {\n    let seg: Vec<&str> = path.trim_start_matches('/').split('/').collect();\n    match seg.as_slice() {\n        ["users"] => ("list", None),\n        ["users", id] => ("detail", id.parse::<u32>().ok()),\n        ["health"] => ("health", None),\n        _ => ("404", None),\n    }\n}` },
        { t: `p`, text: `再给一个 main 跑四种路径，预期依次是 list、detail 7、health、404。切片模式天然兼容空段与深浅不一致，比手写索引安全；解析失败时 ok() 给 None，处理函数据此回 400 而不是 panic。` },
        { t: `code`, lang: `rust`, code: `fn main() {\n    for p in ["/users", "/users/7", "/health", "/nope"] {\n        println!("{} -> {:?}", p, route(p));\n    }\n}` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="19" font-weight="700" text-anchor="middle" fill="#1a2233">一个请求从字节到函数再回到字节</text><rect x="28" y="66" width="120" height="54" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="88" y="88" font-size="14" text-anchor="middle" fill="#1a2233">原始字节</text><text x="88" y="108" font-size="13" text-anchor="middle" fill="#5c6a80">请求行 头 空行</text><rect x="172" y="66" width="120" height="54" rx="9" fill="#2456b8"/><text x="232" y="88" font-size="14" text-anchor="middle" fill="#ffffff">解析</text><text x="232" y="108" font-size="13" text-anchor="middle" fill="#dce7f8">按段切开</text><rect x="316" y="66" width="120" height="54" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="376" y="88" font-size="14" text-anchor="middle" fill="#1a2233">路由表</text><text x="376" y="108" font-size="13" text-anchor="middle" fill="#5c6a80">静态段优先</text><rect x="460" y="66" width="150" height="54" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="535" y="88" font-size="14" text-anchor="middle" fill="#1a2233">处理函数</text><text x="535" y="108" font-size="13" text-anchor="middle" fill="#5c6a80">返回响应结构</text><path d="M150 93H168M294 93H312M438 93H456" stroke="#2456b8" stroke-width="2.5"/><polygon points="170,93 160,87 160,99" fill="#2456b8"/><polygon points="314,93 304,87 304,99" fill="#2456b8"/><polygon points="458,93 448,87 448,99" fill="#2456b8"/><rect x="60" y="152" width="520" height="44" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="320" y="180" font-size="14" text-anchor="middle" fill="#1a2233">中间件是一条链：加头 → 鉴权 → 日志 → 业务，任一道可以拦下</text><rect x="140" y="216" width="360" height="48" rx="9" fill="#2456b8"/><text x="320" y="246" font-size="14" text-anchor="middle" fill="#ffffff">响应：状态行 + 长度 + 类型 + 空行 + 正文</text><text x="320" y="278" font-size="13" text-anchor="middle" fill="#8a4308">长度写错一个字节，keep-alive 的下一条请求就错位</text></svg>`, caption: `解析只做切分，路由只做匹配；两条边界（请求与响应）都得自己写对。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `按换行切头却忘了回车，每行尾部多一个字符，头名怎么也对不上。`,
          `不读 Content-Length 就当成没有正文，下一条请求从正文中间开始解析。`,
          `路由按注册顺序匹配，/users/me 被 /users/:id 抢先吃掉。`,
          `响应忘了 Content-Length，客户端一直等连接关闭，长连接上直接卡死。`,
          `一个连接只处理一个请求就关，keep-alive 下客户端第二次请求石沉大海。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给演示 1 加上查询串解析，把 page=2 拆成键值对，缺参数给默认值。`,
          `把路由表扩到三个资源，每个资源各有列表与详情，写一张对照表验证。`,
          `写一个日志中间件：包住处理函数，记录耗时并在超过 100 毫秒时打警告。`,
          `给响应拼一个 404 页面，手工核对字节数，用客户端确认没有多一个换行。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：HTTP 是文本协议，解析就是按行按段切；边界靠 Content-Length，路由靠段匹配，响应靠自己拼准。` }
      ]
    },
    {
      id: `rux08`,
      title: `第 8 课 · 宏：生成重复代码`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用 macro_rules 按形状批量生成代码，看清重复展开那层语法，理解卫生性挡掉了什么，并知道派生宏在什么时候介入。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `宏不是函数。函数在运行时收值，宏在编译早期收语法片段：调用处把一串 token 交进去，宏按模式拆开，再按模板吐出一段新代码。所以宏能接数量不定的参数、能展开成多条语句、能让类型由调用处决定，这三件事函数都做不到。` },
        { t: `p`, text: `拿饼干模具打比方。模具不生产饼干，它规定形状；面团按进去，出来就是同样花纹的一块。macro_rules 的每条规则就是一个模具槽：参数位写零个或多个表达式、用逗号隔开，模板里那层重复会把每个参数逐个铺开。多条规则从上往下匹配，先对上的赢。` },
        { t: `p`, text: `卫生性像模具自带的隔离手套：宏体里造出的变量跟调用处的同名变量不是同一个，外面看不见它，它也遮不住外面。这条规则挡住了宏偷偷改掉你变量的那类事故。但对函数、结构体这类条目不管用——宏里定义的东西会真的出现在调用处的作用域里。` },
        { t: `p`, text: `派生宏是另一条路：挂在 derive 上，编译器看到就去调一个独立的过程宏 crate，输入是整个结构体的 token，输出要接在后面的一段实现。它跑在编译期，也看得见字段名，所以按字段生成代码的活只能它干。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `一个集合初始化宏，少敲一半括号与类型。`,
          `给一组类型批量生成相互转换的实现。`,
          `断言宏：失败时把表达式原文一起打出来。`,
          `用 derive 自动实现 trait，字段改了实现自动跟上。`
        ]},
        { t: `h2`, text: `演示 1 · 一个求和宏` },
        { t: `p`, text: `这个宏吃零个或多个表达式，在调用处展开成一串累加；它不是函数，参数个数在编译期就定下来了。` },
        { t: `code`, lang: `rust`, code: `macro_rules! sum_all {\n    ($($x:expr),*) => {{\n        let mut total = 0;\n        $( total += $x; )*\n        total\n    }};\n}\nfn main() {\n    println!("{}", sum_all!(1, 2, 3));\n    println!("{}", sum_all!());\n}` },
        { t: `p`, text: `预期输出 6 与 0。模板外层那对双大括号是一个代码块，保证宏展开后只留下最后一个表达式的值；重复部分一次铺开三条累加，零参数时整段消失，total 保持 0。` },
        { t: `h2`, text: `演示 2 · 卫生性` },
        { t: `p`, text: `宏体里写 let x = 1，调用处也有一个 x = 2，看它们是不是同一个。` },
        { t: `code`, lang: `rust`, code: `macro_rules! make_x {\n    () => { let x = 1; println!("宏里的 x = {}", x); };\n}\nfn main() {\n    let x = 2;\n    make_x!();\n    println!("外面的 x = {}", x);\n}` },
        { t: `p`, text: `预期输出 宏里的 x = 1 与 外面的 x = 2。两个 x 名字一样却互不相干，这就是卫生性；换成过程宏就得自己处理同名冲突，这也是它更容易出错的原因。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="19" font-weight="700" text-anchor="middle" fill="#1a2233">token 进模具，出来是一段新代码</text><rect x="34" y="72" width="130" height="56" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="99" y="94" font-size="14" text-anchor="middle" fill="#1a2233">调用处</text><text x="99" y="114" font-size="13" text-anchor="middle" fill="#5c6a80">sum_all!(1,2,3)</text><rect x="204" y="62" width="150" height="76" rx="9" fill="#2456b8"/><text x="279" y="88" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">规则匹配</text><text x="279" y="110" font-size="13" text-anchor="middle" fill="#dce7f8">拆成若干 expr</text><text x="279" y="128" font-size="13" text-anchor="middle" fill="#dce7f8">逐条对上才展开</text><rect x="394" y="72" width="150" height="56" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="469" y="94" font-size="14" text-anchor="middle" fill="#1a2233">模板展开</text><text x="469" y="114" font-size="13" text-anchor="middle" fill="#8a4308">重复部分逐个铺开</text><path d="M168 100H200M358 100H390" stroke="#2456b8" stroke-width="2.5"/><polygon points="202,100 192,94 192,106" fill="#2456b8"/><polygon points="392,100 382,94 382,106" fill="#2456b8"/><rect x="150" y="164" width="340" height="52" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="186" font-size="14" text-anchor="middle" fill="#1a2233">展开结果：一段合法代码</text><text x="320" y="206" font-size="13" text-anchor="middle" fill="#5c6a80">let mut total = 0; total += 1; ...</text><path d="M469 132V160" stroke="#8a4308" stroke-width="2.5"/><polygon points="469,162 463,152 475,152" fill="#8a4308"/><rect x="150" y="232" width="340" height="38" rx="9" fill="#8a4308"/><text x="320" y="256" font-size="14" text-anchor="middle" fill="#ffffff">卫生性：宏里的变量与外面同名不同物</text></svg>`, caption: `宏只认形状不认值；卫生性把宏内部的局部名字与调用处分隔开。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `规则顺序写反，宽泛的模式先匹配，具体分支永远轮不到。`,
          `漏写分号或括号导致展开后语法错误，报错却指向调用行，看不出是哪条规则。`,
          `在宏里用相对路径引用类型，调用处换了模块就找不到；改用绝对路径。`,
          `把宏当函数传参，宏名后面不写感叹号，编译器报找不到函数。`,
          `宏里定义 fn 想图省事，它污染调用处作用域；这类需求交给派生宏。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 max_of! 支持任意多个参数，零参数时给出编译期错误。`,
          `给 sum_all 加一条规则，允许末尾多一个逗号，说明两条规则怎么区分。`,
          `写一个 debug_assert_like! 宏，失败时打印表达式原文与值，用 stringify 取原文。`,
          `用 derive 实现一个 Describe，让两个结构体自动得到一句话描述。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：宏在编译早期按形状改代码，重复写进模板，卫生性把内部名字隔开；能写函数就别写宏。` }
      ]
    },
    {
      id: `rux09`,
      title: `第 9 课 · FFI：C FFI`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用 extern "C" 把 Rust 函数交给 C 调，把 C 函数调进 Rust，弄清 unsafe 在担保什么，以及跨边界的内存该由谁释放。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `FFI 的桥是 C ABI：两边都不认对方的类型系统与生命周期，只认这个符号叫什么、参数按什么顺序放、返回值从哪取。所以 extern "C" 不是装饰，它指定调用约定；no_mangle 则是让编译器别给函数名加哈希后缀，C 那边才按原名找得到符号。` },
        { t: `p`, text: `拿报关大厅打比方。两种语言是两国，C ABI 是唯一双方都认的报关单；过了关的裸指针是未报关的货物，unsafe 块就是报关大厅——编译器不再查单据，你得自己保证指针非空、对齐、指向的内存还活着、长度对得上。` },
        { t: `p`, text: `所有权必须白纸黑字。Rust 把一个盒子交给 C，要用 into_raw 放弃所有权；C 用完必须回调一个 Rust 提供的释放函数，里面用 from_raw 收回来。哪一边自作主张释放，另一边就 use-after-free。字符串也一样：String 没有结尾的零字节，传出去要转 CString，收进来要经 CStr。` },
        { t: `p`, text: `panic 不能跨过 C 边界。C 没有栈展开机制，Rust 的 panic 一旦越过 extern "C" 函数就是未定义行为。所以边界函数里要么保证不 panic，要么用 catch_unwind 包住，把错误翻成一个返回码或空指针交给对面。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把一段 Rust 算法编成动态库，给现有 C 程序调用。`,
          `接一个 C 库做一层安全封装，内部 unsafe，外部仍是安全接口。`,
          `给 Python 写扩展模块，热路径换成 Rust。`,
          `逐步替换老项目里的单个模块，其余部分不动。`
        ]},
        { t: `h2`, text: `演示 1 · 导出两个 C 函数` },
        { t: `p`, text: `一个负责造字符串并交出所有权，一个负责收回；C 端拿到指针后必须调用后者，这就是所有权契约。` },
        { t: `code`, lang: `rust`, code: `use std::ffi::CString;\nuse std::os::raw::c_char;\n#[no_mangle]\npub extern "C" fn greet(name: *const c_char) -> *mut c_char {\n    let input = unsafe { std::ffi::CStr::from_ptr(name) };\n    let out = format!("hello, {}", input.to_string_lossy());\n    CString::new(out).unwrap().into_raw()\n}\n#[no_mangle]\npub extern "C" fn free_str(p: *mut c_char) {\n    unsafe { drop(CString::from_raw(p)); }\n}` },
        { t: `p`, text: `这段编成库后，C 侧先 prepare 一个 C 字符串传进来，拿回指针打印，再调 free_str。into_raw 之后这块内存归调用者，Rust 侧的 String 已经被消耗；少写 free_str 就是一次内存泄漏，多写一次就是释放两次。` },
        { t: `h2`, text: `演示 2 · 调一个 C 函数` },
        { t: `p`, text: `反方向只要写一个 extern 块声明签名，调用时套 unsafe：编译器无法验证对面真的存在这个函数。` },
        { t: `code`, lang: `rust`, code: `extern "C" {\n    fn abs(input: i32) -> i32;\n}\nfn main() {\n    let x = -7;\n    let y = unsafe { abs(x) };\n    println!("|{}| = {}", x, y);\n}` },
        { t: `p`, text: `预期输出 |-7| = 7。这段在 Linux 上直接能编，因为 libc 默认参与链接；换成别的平台或别的函数，就要在构建脚本里指定库名与搜索路径。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="19" font-weight="700" text-anchor="middle" fill="#1a2233">过了边境，所有权要写在报关单上</text><rect x="34" y="76" width="180" height="70" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="124" y="100" font-size="14" text-anchor="middle" fill="#1a2233">Rust 侧</text><text x="124" y="122" font-size="13" text-anchor="middle" fill="#5c6a80">String 有长度没零尾</text><text x="124" y="140" font-size="13" text-anchor="middle" fill="#5c6a80">into_raw 放弃所有权</text><rect x="250" y="86" width="140" height="50" rx="9" fill="#2456b8"/><text x="320" y="108" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">C ABI</text><text x="320" y="126" font-size="13" text-anchor="middle" fill="#dce7f8">报关单只认签名</text><rect x="426" y="76" width="180" height="70" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="516" y="100" font-size="14" text-anchor="middle" fill="#1a2233">C 侧</text><text x="516" y="122" font-size="13" text-anchor="middle" fill="#8a4308">拿到裸指针</text><text x="516" y="140" font-size="13" text-anchor="middle" fill="#8a4308">用完必须归还</text><path d="M218 110H246M394 110H422" stroke="#2456b8" stroke-width="3"/><polygon points="248,110 238,104 238,116" fill="#2456b8"/><polygon points="424,110 414,104 414,116" fill="#2456b8"/><rect x="60" y="176" width="520" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="204" font-size="14" text-anchor="middle" fill="#1a2233">unsafe 块是报关大厅：编译器不再查，指针非空对齐全靠你担保</text><rect x="60" y="232" width="520" height="40" rx="9" fill="#8a4308"/><text x="320" y="257" font-size="14" text-anchor="middle" fill="#ffffff">谁 into_raw，谁就负责用 from_raw 收回；panic 不许跨过边境</text></svg>`, caption: `C ABI 只统一调用约定，不统一所有权；跨界的每块内存都要指名归还方。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `忘写 no_mangle，C 端链接时找不到符号，nm 一看名字已经被改过。`,
          `把 String 的 as_ptr 传出去，函数返回后原 String 被 drop，指针悬空。`,
          `不判空指针就 from_ptr，C 传了空值直接段错误。`,
          `在 extern "C" 函数里 unwrap，panic 越过边界，行为未定义。`,
          `两边都以为对方会释放，结果泄漏；或者都释放，结果 double free。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个接收 C 字符串、返回整数长度的函数，再用 CString 从 main 里调它。`,
          `给 greet 加空指针检查，空时返回空指针，并在 C 侧判断。`,
          `写一个结构体指针的创建、使用、释放三件套，注释里写明谁负责哪一步。`,
          `用 catch_unwind 包住边界函数，让 panic 变成 -1 返回码。`,
          `编出动态库后用 nm 看符号表，确认名字没被改。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：FFI 只统一调用约定，不统一所有权；unsafe 是你签字担保，边界上的内存和 panic 都要自己收好。` }
      ]
    },
    {
      id: `rux10`,
      title: `第 10 课 · 性能：基准测试`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用可重复的测量代替感觉，知道延迟要看分布而不是平均值，也看清分配与缓存未命中通常比算式常数更值钱。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `优化第一件事是测，而测的前提是可比：同一台机器、同一份输入、同样的编译开关（release，关掉调试断言），跑够多次，报中位数与最差值。用 debug 版本测出来的数字没有意义——它可能慢十倍，而且慢在完全不同的地方。` },
        { t: `p`, text: `火焰图是采样得到的调用栈，横轴是耗时占比，纵轴是调用深度，倒过来看像一团火。最宽的函数是热点，但别急着改它：先看它是不是只是调用了很多次的外壳。真正该盯的是自己写的代码里哪一段最宽。` },
        { t: `p`, text: `分配是最常见的隐形开销。Vec 每次扩容都要申请更大的内存、把旧数据搬过去；提前 with_capacity 就把这串动作压成一次。字符串同理，循环里每次格式化都新分配，改成往一个 String 里追加，分配次数从 N 降到 1。` },
        { t: `p`, text: `缓存是第二个隐形开销。链表每走一步都可能一次缓存未命中，连续数组是顺序读，硬件预取器最喜欢。所以同样的算法，Vec 常常比链表快一个数量级，不是复杂度变了，是访问模式变了。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `找出一次请求里最慢的那一段，用数字说话。`,
          `比较两种实现的耗时分位数，决定换不换。`,
          `给热路径预分配容量，看分配次数与耗时怎么变。`,
          `在 CI 里跑基准，退化超过阈值就报警。`
        ]},
        { t: `h2`, text: `演示 1 · 先能测` },
        { t: `p`, text: `用 Instant 掐表，用 black_box 防止编译器把整段计算优化掉——这一步不做，测出来的可能是零。` },
        { t: `code`, lang: `rust`, code: `use std::hint::black_box;\nuse std::time::Instant;\nfn work(n: usize) -> u64 {\n    let mut acc = 0u64;\n    for i in 0..n { acc = acc.wrapping_add((i as u64) * 3); }\n    acc\n}\nfn main() {\n    let t = Instant::now();\n    let v = black_box(work(1_000_000));\n    println!("{} {:?}", v, t.elapsed());\n}` },
        { t: `p`, text: `预期打出一个数（一百万项累加的结果）和一段耗时，具体数字看机器。这段只证明能测，不能当结论：单次测量噪声大，要跑多轮取中位数；更正规的做法是 cargo bench 配 criterion，它会预热、做统计并给置信区间。` },
        { t: `h2`, text: `演示 2 · 预分配的证据` },
        { t: `p`, text: `同一个循环，一次从空 Vec 开始，一次先留好容量；把 capacity 一起打出来，扩容次数就摆在眼前。` },
        { t: `code`, lang: `rust`, code: `fn main() {\n    for cap in [false, true] {\n        let t = std::time::Instant::now();\n        let mut v: Vec<u32> = if cap { Vec::with_capacity(200000) } else { Vec::new() };\n        for i in 0..200000 { v.push(i); }\n        println!("cap={} len={} capacity={} {:?}", cap, v.len(), v.capacity(), t.elapsed());\n    }\n}` },
        { t: `p`, text: `预期两行：cap=false 那行 capacity 是 262144，比 200000 大，因为扩容按倍数走；cap=true 那行 capacity 正好 200000。前者中途搬了好几次家，后者一次没搬。耗时差多少看机器，但分配次数是确定的。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="19" font-weight="700" text-anchor="middle" fill="#1a2233">火焰图看宽度，不看高度</text><rect x="40" y="72" width="200" height="26" rx="5" fill="#2456b8"/><text x="140" y="90" font-size="13" text-anchor="middle" fill="#ffffff">main</text><rect x="40" y="104" width="120" height="26" rx="5" fill="#2456b8"/><text x="100" y="122" font-size="13" text-anchor="middle" fill="#ffffff">parse</text><rect x="164" y="104" width="76" height="26" rx="5" fill="#2456b8"/><text x="202" y="122" font-size="13" text-anchor="middle" fill="#ffffff">io</text><rect x="40" y="136" width="72" height="26" rx="5" fill="#8a4308"/><text x="76" y="154" font-size="13" text-anchor="middle" fill="#ffffff">alloc</text><rect x="116" y="136" width="44" height="26" rx="5" fill="#2456b8"/><text x="138" y="154" font-size="13" text-anchor="middle" fill="#ffffff">cmp</text><text x="470" y="96" font-size="14" fill="#1a2233">宽度 = 占比</text><text x="470" y="124" font-size="14" fill="#5c6a80">越宽越值得看</text><text x="470" y="152" font-size="14" fill="#8a4308">alloc 很宽：先查分配</text><rect x="40" y="190" width="560" height="40" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="216" font-size="14" text-anchor="middle" fill="#1a2233">预分配：capacity 一次留够，扩容与搬家都省掉</text><rect x="40" y="242" width="560" height="38" rx="8" fill="#8a4308"/><text x="320" y="266" font-size="14" text-anchor="middle" fill="#ffffff">报中位数与最差值，别只报平均数；debug 版本的数字不作数</text></svg>`, caption: `先看宽度找热点，再看分配与缓存；报告要给分布，不给一个孤零零的平均值。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `用 debug 版本测性能，慢十倍还慢错了地方；一律 release 加相同开关。`,
          `只跑一次就下结论，测到的是运气；至少多轮取中位数。`,
          `被测函数没有副作用，被编译器整体优化掉，测出零耗时。`,
          `只看平均值，忽略最差那一小撮请求，线上超时就出在那里。`,
          `为省一次分配引入复杂缓存，代码变难，收益还没噪声大。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把演示 1 改成跑五轮，输出每轮耗时与中位数，说明波动来自哪里。`,
          `去掉 black_box 再跑，看耗时变成什么样，解释编译器做了什么。`,
          `用 criterion 给一个函数写基准，给出两组实现的对比报告。`,
          `生成一张火焰图，指出自己代码里最宽的那一段并说明原因。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：先让测量可比，再找最宽的那一块；分配与缓存往往比算式更值钱，报告要给分布。` }
      ]
    },
    {
      id: `rux11`,
      title: `第 11 课 · 发布：交叉编译`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把 release 的档位调明白，用交叉编译把同一个程序编给另一个平台，并把产物瘦到能直接发出去。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `cargo build --release 打开优化，但默认配置是折中：优化等级 3、链接期优化关、代码生成单元 16、panic 走展开。发布前值得动四件事：开链接期优化让跨 crate 内联、把生成单元降到 1 换更好的整体优化、剥掉符号、按需让 panic 直接 abort。换来的是体积与速度，代价是编译更慢、调试更难。` },
        { t: `p`, text: `交叉编译像在自家厨房按外地口味做菜再冷链打包：你的机器是厨房，目标机是客人，工具链要装对应口味的模具。目标三元组三段分别说 CPU 架构、厂商、操作系统与 ABI；里面写 musl 意味着静态链接 C 库，产物丢到任何 Linux 上都能跑。` },
        { t: `p`, text: `纯 Rust 的 crate 交叉编译只要装目标再加一个参数就够；一旦依赖 C 库，就得为那个目标准备交叉编译器与链接器，在配置里指过去。这一步失败通常报链接阶段找不到某个库，问题不在 Rust 代码。` },
        { t: `p`, text: `发布还包括可重复与验收：产物体积、启动耗时、在目标机上真跑一次、版本号与变更记录。别只在本机跑通就发，glibc 版本不一致导致的「我这里能跑」是这类事故的常客。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把命令行工具编成单个静态二进制，丢到服务器直接跑。`,
          `给 ARM 开发板编一个版本，验证能启动。`,
          `用容器做可重复构建，锁死工具链版本。`,
          `发布页自动产出三平台压缩包。`
        ]},
        { t: `h2`, text: `演示 1 · 四个旋钮` },
        { t: `p`, text: `发布配置写在清单文件里，四个旋钮各管一件事，注释写清取舍再动手。` },
        { t: `code`, lang: `toml`, code: `[profile.release]\nopt-level = 3\nlto = "thin"\ncodegen-units = 1\nstrip = true\npanic = "abort"` },
        { t: `p`, text: `打开之后重新编译，对比前后体积：剥符号与开链接期优化通常能省下可观的一块。panic 设成 abort 会让依赖栈展开的库失效，用之前先确认没有这种依赖。` },
        { t: `h2`, text: `演示 2 · 编给另一个平台` },
        { t: `p`, text: `装目标、指定目标编译、再用 file 与 ls 验收，这三步是每次发布都要走的。` },
        { t: `code`, lang: `bash`, code: `rustup target add x86_64-unknown-linux-musl\ncargo build --release --target x86_64-unknown-linux-musl\nfile target/x86_64-unknown-linux-musl/release/mytool\nls -lh target/x86_64-unknown-linux-musl/release/mytool` },
        { t: `p`, text: `预期 file 显示 statically linked，ls 给出体积。把产物复制到一台没有 Rust 的机器上直接执行，能跑才算发布成功；在构建机上跑通不代表目标机上能跑。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="19" font-weight="700" text-anchor="middle" fill="#1a2233">厨房、模具、餐盒：三个角色要对齐</text><rect x="34" y="76" width="150" height="64" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="109" y="100" font-size="14" text-anchor="middle" fill="#1a2233">你的机器</text><text x="109" y="122" font-size="13" text-anchor="middle" fill="#5c6a80">x86_64 Linux</text><rect x="212" y="70" width="180" height="76" rx="10" fill="#2456b8"/><text x="302" y="94" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">目标三元组</text><text x="302" y="116" font-size="13" text-anchor="middle" fill="#dce7f8">架构 厂商 系统 ABI</text><text x="302" y="136" font-size="13" text-anchor="middle" fill="#dce7f8">musl 等于静态链接</text><rect x="420" y="76" width="186" height="64" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="513" y="100" font-size="14" text-anchor="middle" fill="#1a2233">目标机</text><text x="513" y="122" font-size="13" text-anchor="middle" fill="#8a4308">没有工具链也能跑</text><path d="M188 108H208M396 108H416" stroke="#2456b8" stroke-width="3"/><polygon points="210,108 200,102 200,114" fill="#2456b8"/><polygon points="418,108 408,102 408,114" fill="#8a4308"/><rect x="40" y="170" width="270" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="175" y="198" font-size="14" text-anchor="middle" fill="#1a2233">profile：优化 链接 单元 剥符号</text><rect x="330" y="170" width="276" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="468" y="198" font-size="14" text-anchor="middle" fill="#1a2233">验收：体积 启动 真跑一次</text><rect x="40" y="232" width="566" height="40" rx="9" fill="#8a4308"/><text x="323" y="257" font-size="14" text-anchor="middle" fill="#ffffff">构建机上跑通不算发布；glibc 版本不一致是这类事故的常客</text></svg>`, caption: `你的机器只是厨房；模具对准目标机，餐盒（验收）里装体积与真跑记录。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `只在构建机上试跑，到目标机报缺共享库；该用静态链接。`,
          `开了 abort 却依赖需要栈展开的库，运行时直接崩溃。`,
          `忘了剥符号，产物体积翻几倍，还泄漏了内部函数名。`,
          `依赖 C 库时没配交叉链接器，链接阶段报找不到库，误以为是 Rust 的错。`,
          `版本号与变更记录没跟上，出问题无法复现当时发布的是哪一版。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个最小命令行程序，分别用默认配置与四个旋钮编译，对比体积。`,
          `装一个 musl 目标编出静态二进制，丢进精简容器里跑一次。`,
          `给一个 ARM 目标编一版，记录卡在哪一步、怎么解决。`,
          `把构建与验收写成一个脚本，输出体积、启动耗时、退出码三行。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：发布是配置加验证，三元组对准目标机，产物要到真机上跑一次才算数。` }
      ]
    },
    {
      id: `rux12`,
      title: `第 12 课 · 就业方向与后续发展`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把前十一课的本事落到五条路线上，每条给一个能独立交付、能被验收的项目，再补上作品集落点与后续发展。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `Rust 岗位看两件事：能不能在无垃圾回收的前提下把内存与并发边界说清楚，能不能把这份能力变成别人能运行的东西。前十一课拆开看是零散技巧，合起来是一条链：所有权与借用定住内存布局，trait 对象与宏控制抽象成本，async 与网络把它推到线上，FFI 与交叉编译决定它能不能接进现有世界。` },
        { t: `p`, text: `五条路线不是五个头衔，是五种交付物。选一条，先做出能被人复跑的项目；面试讲清三件事：边界在哪、怎么验证、失败时看到什么。讲不出这三件，项目就只是演示。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="19" font-weight="700" text-anchor="middle" fill="#1a2233">五条路线，收口到同一个证据</text><rect x="26" y="66" width="112" height="42" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="82" y="92" font-size="13" text-anchor="middle" fill="#1a2233">系统与 CLI</text><rect x="146" y="66" width="112" height="42" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="202" y="92" font-size="13" text-anchor="middle" fill="#1a2233">网络服务</text><rect x="266" y="66" width="112" height="42" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="322" y="92" font-size="13" text-anchor="middle" fill="#1a2233">WebAssembly</text><rect x="386" y="66" width="112" height="42" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="442" y="92" font-size="13" text-anchor="middle" fill="#1a2233">嵌入式</text><rect x="506" y="66" width="108" height="42" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="560" y="86" font-size="13" text-anchor="middle" fill="#1a2233">区块链与</text><text x="560" y="104" font-size="13" text-anchor="middle" fill="#1a2233">数据库</text><path d="M82 110L200 164M202 110L250 164M322 110V164M442 110L392 164M560 110L442 164" stroke="#8a4308" stroke-width="2.5"/><rect x="150" y="166" width="340" height="56" rx="10" fill="#2456b8"/><text x="320" y="190" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">一个能独立交付的项目</text><text x="320" y="212" font-size="13" text-anchor="middle" fill="#dce7f8">有验收标准、有数字、别人能照着复跑</text><text x="320" y="252" font-size="13" text-anchor="middle" fill="#5c6a80">简历收口在一句：仓库能跑，README 第一段写问题与数字</text><text x="320" y="274" font-size="13" text-anchor="middle" fill="#8a4308">说清边界、验证方式、失败时看到什么</text></svg>`, caption: `路线按交付物分，不按会不会某个库分；五条路最后都落在同一个仓库上。` },
        { t: `h2`, text: `五条路线，每条都要有验收` },
        { t: `p`, text: `一、系统与 CLI 工程师。项目：一个跨平台命令行工具，比如按规则批量重命名并支持干跑。栈是前九课：借用拆分遍历文件，错误类型统一，FFI 可选接系统调用。验收：三平台编出产物、单测覆盖错误分支、非法输入有明确退出码、发布包含体积与启动耗时。要补：进程与信号、终端交互、打包分发。落点：仓库放发行页与一份「它比同类工具快在哪」的对比表。` },
        { t: `p`, text: `二、网络服务工程师。项目：一个 TCP 或 HTTP 服务，比如带过期的键值存储。栈是第 3 课到第 7 课：channel 做队列，Arc 与锁护共享表，async 扛连接，路由分层。验收：并发压测的连接数与延迟分位数、读超时与优雅停机、故障注入后能恢复。要补：连接池、限流、可观测性。落点：仓库放手写压测脚本与一页延迟分布图。` },
        { t: `p`, text: `三、WebAssembly 工程师。项目：把 Rust 模块编译成 wasm 接到前端，比如图像滤镜。验收：产物体积、与 JS 实现的速度对比、边界拷贝次数、内存是否按需增长。要补：wasm 绑定生成、内存视图、前端构建。落点：一个能在线试用的页面加一张「JS 与 wasm 各跑多久」的表。` },
        { t: `p`, text: `四、嵌入式工程师。项目：一个单片机上真跑的项目，比如带中断的传感器采集。验收：中断延迟、静态内存占用、低功耗电流、断点调试记录。要补：寄存器与外设、实时调度、硬件调试工具。落点：仓库放接线图、示波器截图与功耗对比。` },
        { t: `p`, text: `五、区块链与数据库工程师。项目：一个存储或共识原型，比如带日志与快照的键值引擎。验收：崩溃后从日志恢复、写入吞吐与放大比、并发读写一致性。要补：持久化格式、事务与隔离级别、分布式共识。落点：仓库放故障注入脚本与恢复过程的时间线。` },
        { t: `h2`, text: `后续发展` },
        { t: `ul`, items: [
          `往底层走：读标准库与分配器实现，能手写一个能跑的小分配器。`,
          `往异步运行时走：实现一个最小执行器与定时器，理解 waker 与调度。`,
          `往开源走：给常用 crate 提一个被合并的修复，学会过审查与写变更记录。`,
          `往跨语言走：把 Rust 模块嵌进 Python 或 C 项目，练习边界设计。`,
          `往教学走：把坑写成可复现的最小例子，这是最硬的能力证明。`
        ]},
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `简历写满框架名，没一个仓库能从克隆跑到出结果。`,
          `项目只有演示没有数字，说不出延迟分位数、体积、崩溃恢复时间。`,
          `把 unsafe 当捷径，边界没写下谁负责释放，审阅时一问就露。`,
          `路线选五个同时开工，每个都停在脚手架阶段。`,
          `README 只写怎么装，不写解决什么问题、验收标准是什么。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `选一条路线，写下两周内交付的项目：边界、技术栈、三条可量化验收标准。`,
          `给这个项目补一页测量记录：体积、延迟或功耗任选两项，写清测法。`,
          `找一个同学从零克隆并跑一次你的仓库，记下他卡住的步骤并修掉。`,
          `列出这条路线还要补的两项能力，各配一个能证明补过的动作。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：路线按交付物选；把边界、验证、失败现场讲清楚，一个能复跑的仓库比十个头衔有用。` }
      ]
    },
  ],
};
