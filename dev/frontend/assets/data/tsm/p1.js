/* 喵站 · TypeScript 掌握 · 第 1–6 课 */
window.MIAO_TSM_P1 = {
  chapters: [
    {
      id: `tsm01`,
      title: `第 1 课 · 类型注解：给值贴上标签`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：说清注解和推断各自在什么时候起作用，再认识 any、unknown、never 这三个特殊标签。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `类型注解就是在值旁边写一句话：这个位置以后只准装这一类东西。编译器读到它，先贴一张标签，再把标签记进自己的账本。之后每次读写、传参、返回，它都翻账本核对。这像签合同：规格写死在纸上，货不对版当场拒收；但合同不会替你搬货，运行时该写的判断一行都少不了。` },
        { t: `p`, text: `不写注解不等于没有类型。编译器会从初始值反推：let 声明得到宽松的 number，const 字符串得到窄的字面量类型。局部变量让推断干活更省事。真正要手写注解的是边界：函数参数、返回值、导出的常量、模块对外的形状。边界一旦漏签，推断往往退化成 any 或很宽的类型。` },
        { t: `p`, text: `any 与 unknown 是两个极端。any 的意思是别管我，编译器彻底放弃检查，它流到哪里就把哪里的类型染成 any。unknown 的意思是我先不确认，用之前你得证明。JSON.parse、catch 里的 err、外部回调参数，天然都是 unknown；先用 typeof 或校验收窄，才允许读属性。never 是空集：永远抛异常的函数返回 never，穷尽检查也靠它兜底。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `给函数参数和返回值写注解，调用处类型传错当场红，不用等运行时。`,
          `导出常量时写显式类型，改初值不会悄悄改变对外的形状。`,
          `从 JSON.parse 拿到的数据先标 unknown，读字段前先用 typeof 验一遍。`,
          `给永远抛错的函数标 never，调用处的分支就知道它不会正常返回。`,
          `写一个只接受字符串的函数，靠注解把数字挡在编译期。`
        ]},
        { t: `h2`, text: `演示：注解与推断各管一段` },
        { t: `p`, text: `下面把三种写法摆在一起：显式注解、靠推断、以及从 unknown 往下收窄。看编译器在哪里放行、在哪里报红。` },
        { t: `code`, lang: `ts`, code: `function greet(name: string): string {\n  return "你好，" + name;\n}\nconst count = 3;\n// const bad: number = "三";\nconst raw: unknown = JSON.parse('{"age":18}');\nif (typeof raw === "object" && raw !== null && "age" in raw) {\n  console.log(greet("小北"), count, (raw as { age: number }).age);\n}` },
        { t: `p`, text: `greet 的参数与返回值都被贴成 string；count 靠推断拿到 number。把 bad 那一行的注释去掉，tsc 报 string 不能赋给 number，合同当场拒收。raw 从 JSON.parse 出来是 unknown，先过 typeof 与 in 两道门，再在确认过的形状上读 age，最后一行才敢执行。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">注解给值贴标签，推断替你先猜一步</text><rect x="36" y="76" width="150" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="111" y="100" font-size="15" text-anchor="middle" fill="#1a2233">源码里的值</text><text x="111" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">42、字符串、null</text><path d="M190 108H242" stroke="#2456b8" stroke-width="3"/><polygon points="246,108 236,102 236,114" fill="#2456b8"/><rect x="250" y="76" width="150" height="64" rx="11" fill="#2456b8"/><text x="325" y="100" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">注解或推断</text><text x="325" y="124" font-size="14" text-anchor="middle" fill="#dce7f8">得到一张标签</text><path d="M404 108H456" stroke="#2456b8" stroke-width="3"/><polygon points="460,108 450,102 450,114" fill="#2456b8"/><rect x="464" y="76" width="140" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="534" y="100" font-size="15" text-anchor="middle" fill="#1a2233">标签 number</text><text x="534" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">之后只认这个</text><rect x="110" y="176" width="420" height="64" rx="11" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="320" y="202" font-size="14" text-anchor="middle" fill="#1a2233">检查器：标签说 number，塞字符串就报红</text><text x="320" y="226" font-size="14" text-anchor="middle" fill="#8a4308">标签说 never，说明这条分支永远到不了</text><text x="320" y="270" font-size="14" text-anchor="middle" fill="#5c6a80">any 让标签失效，unknown 要求先验货，never 表示不可达</text></svg>`, caption: `值先被贴标签，检查器再按标签核对；any 撕掉标签，unknown 让你先证明。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把注解当运行时保险：编译完标签全消失，接口返回的字符串照样冒充数字。`,
          `到处写 any 图省事：它会顺着赋值、返回、泛型参数一路传染，整条链没人查。`,
          `把 unknown 直接当对象点属性：它没验证过，tsc 报 Object is of type unknown。`,
          `函数返回类型省略，推断出很宽的联合，调用处被迫处理所有分支。`,
          `拿 never 当随便什么类型：它是空集，除了 never 自己没有值塞得进去。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给一个已有函数补齐参数与返回注解，再传一个错误类型的实参，抄下报错原文。`,
          `把一个 any 改成 unknown，顺着报错逐处收窄，记录一共改了几处。`,
          `写一个永远抛异常的函数，返回类型标 never，说明它对调用处的分支有什么帮助。`,
          `比较 let 与 const 用同一个字符串初始值时推断出的类型差异，各举一例。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：注解是编译期的合同，推断替你省笔，any 撕合同，unknown 让你先验货。` }
      ]
    },
    {
      id: `tsm02`,
      title: `第 2 课 · 联合类型：一个值几种可能`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：会用竖线写联合，用字面量把取值钉死，再用一个共同标记把分支切开。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `联合类型写法是 A | B，意思很直白：这个位置的值属于 A 或 B 之一，是并集不是混合。在没确定是哪一支之前，编译器只放行两支共有的成员；想读某一支独有的字段，得先把它收窄。像一个抽屉里可能放钥匙也可能放收据，你伸手之前得先看清是哪一样；不确定就只能在两边都有的东西上操作。` },
        { t: `p`, text: `与其把状态写成 string，不如写 "todo" | "doing" | "done"。这叫字面量类型：取值范围从无限多个字符串缩到几个具体值。它是最省事的枚举替代，编译期能穷举，运行时还是普通字符串，不额外生成任何东西。写错拼写或漏掉一支，编译器当场指出来。` },
        { t: `p`, text: `当联合的每个成员都带同一个标记字段，且标记取值互不相同，编译器就能靠它精确判断你进的是哪一支。这叫可辨识联合。状态机、接口结果、消息协议都该这么写：标记负责分流，各支带各自需要的数据，switch 进去读字段不会串台。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `用字面量联合描述订单状态，拼写错了或漏了分支，编译期就红。`,
          `用可辨识联合表示接口结果，成功带 data，失败带 message，调用处各取所需。`,
          `把函数允许的字符串参数限定成几个合法值，避免运行时才炸。`,
          `用一个字段既接单个值又接数组，处理逻辑统一收在一处。`
        ]},
        { t: `h2`, text: `演示：用 status 把分支切开` },
        { t: `p`, text: `下面是一份任务状态，三支各带自己的字段。switch 进到哪个 case，编译器就只放行那个成员的字段。` },
        { t: `code`, lang: `ts`, code: `type Task =\n  | { status: "todo"; title: string }\n  | { status: "doing"; title: string; owner: string }\n  | { status: "done"; title: string; score: number };\nfunction describe(t: Task): string {\n  switch (t.status) {\n    case "todo": return t.title + " 待开始";\n    case "doing": return t.title + " 由 " + t.owner + " 处理";\n    case "done": return t.title + " 得分 " + t.score;\n  }\n}\nconsole.log(describe({ status: "doing", title: "排期", owner: "小北" }));` },
        { t: `p`, text: `tsc 通过，node 跑出 排期 由 小北 处理。关键在 status：进 case "doing" 时 t 被收窄成第二支，owner 才可读。把 doing 那一支删掉也照样编译，只是运行时那条路径没有返回值——这正是下一课要补穷尽检查的理由。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一个标记字段，把联合切成三条路</text><rect x="32" y="72" width="176" height="152" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="120" y="98" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">联合类型 Task</text><text x="120" y="126" font-size="14" text-anchor="middle" fill="#5c6a80">todo 带 title</text><text x="120" y="150" font-size="14" text-anchor="middle" fill="#5c6a80">doing 带 owner</text><text x="120" y="174" font-size="14" text-anchor="middle" fill="#5c6a80">done 带 score</text><text x="120" y="202" font-size="14" text-anchor="middle" fill="#2456b8">共同标记 status</text><path d="M212 108H246M212 154H246M212 200H246" stroke="#2456b8" stroke-width="2.5"/><polygon points="248,108 238,102 238,114" fill="#2456b8"/><polygon points="248,154 238,148 238,160" fill="#2456b8"/><polygon points="248,200 238,194 238,206" fill="#2456b8"/><rect x="252" y="86" width="200" height="44" rx="10" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="352" y="113" font-size="14" text-anchor="middle" fill="#1a2233">case todo 读 title</text><rect x="252" y="132" width="200" height="44" rx="10" fill="#2456b8"/><text x="352" y="159" font-size="14" text-anchor="middle" fill="#ffffff">case doing 读 owner</text><rect x="252" y="178" width="200" height="44" rx="10" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="352" y="205" font-size="14" text-anchor="middle" fill="#1a2233">case done 读 score</text><text x="320" y="252" font-size="14" text-anchor="middle" fill="#5c6a80">标记取值互不相同，编译器才认得出你进的是哪一支</text><text x="320" y="276" font-size="14" text-anchor="middle" fill="#8a4308">少写一支不报错，运行时那条路径会掉出来</text></svg>`, caption: `标记字段负责分流，各支只带自己的数据，读错字段编译器当场拦。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `联合里少处理一支，switch 不报错，运行时那条路径返回 undefined。`,
          `标记字段写成 string 而不是字面量，收窄失效，读任何独有字段都报错。`,
          `以为联合会做交集：A 与 B 的并集，只有公共成员才在不收窄时安全。`,
          `if 里只判断真假而不判断具体取值，编译器无法收窄。`,
          `用 as 强转绕过收窄：值没变，分支里读的字段可能根本不存在。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给一个接口结果写成功与失败两支的可辨识联合，失败支带错误码。`,
          `把订单状态的字符串字段改成字面量联合，找出项目里所有拼错的地方。`,
          `给演示的 describe 补 default 分支，用 never 做穷尽检查，验证漏一支会报错。`,
          `写一个函数接收单个值或数组，内部统一成数组再处理。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：联合是并集，字面量把取值钉死，可辨识联合让每个分支只读自己那一支的字段。` }
      ]
    },
    {
      id: `tsm03`,
      title: `第 3 课 · 交叉类型：把几份形状叠起来`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清交叉与联合，知道 extends 和 & 各自怎么组合，也认得同名属性冲突时变成 never 这件事。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `交叉类型写成 A & B，意思是这个值必须同时满足 A 和 B，取的是交集。像几份合同叠在一起：每一份的条款都得遵守，缺一条就不合格。也像往同一个脑袋上扣几顶帽子，每顶都得戴稳。它描述的仍是同一个值，不是把两个对象粘成一份新数据。` },
        { t: `p`, text: `interface 可以用 extends 一次继承多个，效果接近交叉；type 用 & 直接组合。两者有细微差别：interface 能声明合并，同名接口写两次会并起来；type 不行。extends 时成员冲突直接报错，而 & 冲突会把那个属性变成 never，报错往往落在赋值处。描述对象形状用 interface 顺手，需要在类型层做运算就用 type。` },
        { t: `p`, text: `交叉不生成任何运行时动作。它只保证「这个位置的值同时符合几套要求」，不会帮你合并两个对象，也不会深合并嵌套结构。真要把值拼起来，得写对象展开；真要把每层嵌套都交叉，得靠递归的映射类型，那是后面单独一课的内容。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `给基础实体补上 id 与 createdAt 两个审计字段，用交叉拼出完整类型。`,
          `把权限、资料、偏好几份小形状拼成一个账户类型，每份单独维护。`,
          `描述一个既可调用又带 cache 字段的工具，函数签名和属性一起写。`,
          `把第三方库的选项类型与本项目的扩展项叠起来，少写一份重复定义。`
        ]},
        { t: `h2`, text: `演示：两份形状叠成一个` },
        { t: `p`, text: `先看两个互不冲突的成员合起来，再看同名属性类型打架时会发生什么。` },
        { t: `code`, lang: `ts`, code: `type Person = { name: string; age: number };\ntype Staff = { company: string; age: number };\ntype StaffPerson = Person & Staff;\nconst s: StaffPerson = { name: "小北", age: 18, company: "喵站" };\ntype Bad = { id: string } & { id: number };\n// const b: Bad = { id: 1 };` },
        { t: `p`, text: `前两行合法：s 同时满足两份形状，age 在两边都是 number，不打架。Bad 把 string 与 number 两个 id 叠在一起，id 变成 never，任何值都塞不进去；去掉注释，tsc 报 number 不能赋给 never。交叉遇到冲突不会替你挑一个，它直接让这个属性无值可用。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">交叉：同一份值，两套要求都得满足</text><rect x="40" y="96" width="204" height="106" rx="12" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="142" y="122" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">Person</text><text x="142" y="148" font-size="14" text-anchor="middle" fill="#5c6a80">name: string</text><text x="142" y="174" font-size="14" text-anchor="middle" fill="#5c6a80">age: number</text><rect x="396" y="96" width="204" height="106" rx="12" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="498" y="122" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">Staff</text><text x="498" y="148" font-size="14" text-anchor="middle" fill="#5c6a80">company: string</text><text x="498" y="174" font-size="14" text-anchor="middle" fill="#5c6a80">age: number</text><path d="M246 149H258M394 149H382" stroke="#2456b8" stroke-width="2.5"/><polygon points="260,149 250,143 250,155" fill="#2456b8"/><polygon points="380,149 390,143 390,155" fill="#2456b8"/><rect x="262" y="112" width="116" height="76" rx="10" fill="#dbe7fa" stroke="#2456b8" stroke-width="2"/><text x="320" y="136" font-size="14" text-anchor="middle" fill="#1a2233">age 与 age</text><text x="320" y="160" font-size="14" text-anchor="middle" fill="#2456b8">类型同才通过</text><rect x="150" y="224" width="340" height="54" rx="11" fill="#2456b8"/><text x="320" y="248" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">StaffPerson = Person &amp; Staff</text><text x="320" y="268" font-size="14" text-anchor="middle" fill="#dce7f8">同一个值同时满足两边</text><text x="560" y="262" font-size="14" text-anchor="middle" fill="#8a4308">冲突变 never</text></svg>`, caption: `交叉不合并对象，只要求同一个值同时符合两套形状；同名且类型不同就无值可用。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把交叉当对象合并：运行时两边的字段不会自动拼在一起，值仍要你自己组装。`,
          `同名属性类型不同会变成 never，报错常落在赋值处，看不出是类型定义的问题。`,
          `interface extends 冲突会直接报，交叉却静默变 never，排查时要逐个看属性类型。`,
          `交叉套交叉越写越长，读的人不知道最终形状；该起名字就起名字。`,
          `以为交叉能深合并嵌套对象，它只保证每层形状满足，不会把两层值并起来。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `用交叉给一个用户类型补上 id 与 createdAt 两个审计字段。`,
          `写一个既可调用又带 version 属性的类型，并真正构造出一个值。`,
          `构造一个同名属性类型冲突的交叉，观察报错落在哪一行，说明原因。`,
          `把一个多层嵌套的交叉拆成几个具名类型，比较改动前后的可读性。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：交叉是同时满足，不是拼在一起；同名属性类型不一致就变 never。` }
      ]
    },
    {
      id: `tsm04`,
      title: `第 4 课 · 接口：描述对象的形状`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：会给对象形状起名字，分清可选属性带来的 undefined，也知道只读属性只锁第一层。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `interface 是给一份对象形状起名字：有哪些键、每个键是什么类型。它像图纸，规定房间数量和用途，房子还得自己盖；接口规定字段与类型，值还要自己创建。声明一次，多处引用，改一处所有使用点同步。编译之后接口整个消失，不占运行时一个字节。` },
        { t: `p`, text: `可选属性用问号。它表示这个键可能存在也可能不存在，读出来的类型自动带上 undefined，用之前必须判断。可选不等于默认值，别指望它替你填一个数。某些严格选项下，显式写 undefined 也会被挡，那是后面单独一课的内容。现在只需记住：问号管的是「存在与否」。` },
        { t: `p`, text: `readonly 只读：只禁止通过这个类型去改属性，编译期拦下，运行时拦不住。它适合配置、常量、函数入参，等于告诉调用方「别在这里改我」。注意它是浅的，只锁第一层，嵌套对象里的字段照样能改；要深只读得用递归的映射类型。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `给接口返回值定一个形状，字段改名后所有使用点立刻报红。`,
          `用可选属性描述分页参数，只传这次需要的部分。`,
          `给配置对象加 readonly，防止函数内部顺手改调用方的数据。`,
          `把同一个形状用于多个函数参数，改一处全部同步。`,
          `用接口描述回调参数，编辑器里能直接看到每个字段的含义。`
        ]},
        { t: `h2`, text: `演示：可选与只读各挡住什么` },
        { t: `p`, text: `下面定义一个带可选字段和只读字段的配置，试着在几个地方越界。` },
        { t: `code`, lang: `ts`, code: `interface ServerConfig {\n  readonly host: string;\n  port: number;\n  timeout?: number;\n}\nconst cfg: ServerConfig = { host: "api.example.com", port: 8080 };\n// cfg.host = "evil.example.com";\nconsole.log(cfg.host, cfg.timeout);\nfunction wait(ms?: number): number {\n  return ms ?? 1000;\n}\nconsole.log(wait(), wait(250));` },
        { t: `p`, text: `去掉那行注释会报 Cannot assign to host because it is a read-only property。cfg.timeout 的类型是 number 与 undefined 的联合，直接打印没事，拿去做加法就得先判空。wait 的参数可选，函数体里用 ?? 给默认值，调用处不传也合法。可选属性带来的 undefined 不是麻烦，它在提醒你这个值可能没有。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">图纸写字段，规则写边上，越界在编译期拦</text><rect x="30" y="80" width="182" height="146" rx="12" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="121" y="106" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">interface 图纸</text><text x="121" y="134" font-size="14" text-anchor="middle" fill="#5c6a80">host: string</text><text x="121" y="158" font-size="14" text-anchor="middle" fill="#5c6a80">port: number</text><text x="121" y="182" font-size="14" text-anchor="middle" fill="#5c6a80">timeout?: number</text><text x="121" y="208" font-size="14" text-anchor="middle" fill="#2456b8">readonly 标在 host</text><path d="M216 118H246M216 176H246" stroke="#2456b8" stroke-width="2.5"/><polygon points="248,118 238,112 238,124" fill="#2456b8"/><polygon points="248,176 238,170 238,182" fill="#2456b8"/><rect x="250" y="88" width="160" height="60" rx="10" fill="#2456b8"/><text x="330" y="112" font-size="14" text-anchor="middle" fill="#ffffff">必填必须给</text><text x="330" y="134" font-size="14" text-anchor="middle" fill="#dce7f8">缺了当场报</text><rect x="250" y="160" width="160" height="66" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="330" y="184" font-size="14" text-anchor="middle" fill="#1a2233">问号可缺席</text><text x="330" y="206" font-size="14" text-anchor="middle" fill="#8a4308">读出来带 undefined</text><rect x="440" y="88" width="164" height="60" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="522" y="112" font-size="14" text-anchor="middle" fill="#1a2233">readonly 禁止改写</text><text x="522" y="134" font-size="14" text-anchor="middle" fill="#5c6a80">只锁第一层</text><rect x="440" y="160" width="164" height="66" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="522" y="184" font-size="14" text-anchor="middle" fill="#1a2233">运行时拦不住</text><text x="522" y="206" font-size="14" text-anchor="middle" fill="#8a4308">它只是编译期约定</text><text x="320" y="256" font-size="14" text-anchor="middle" fill="#5c6a80">问号管有没有，readonly 管能不能写，两者都只在编译期生效</text><text x="320" y="280" font-size="14" text-anchor="middle" fill="#8a4308">可选字段参与运算前先判空，否则拿到的是 NaN</text></svg>`, caption: `图纸管字段与规则，值和运行时的行为还得自己写；只读只锁第一层。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把可选属性当默认值，读出来是 undefined，参与运算得到 NaN。`,
          `只读只防第一层，嵌套对象里的字段照样能改，误以为整份数据被锁。`,
          `用 interface 描述函数类型，写法别扭；函数形状用类型别名更直接。`,
          `同一个形状在两个文件各写一份，改动漏一处，结构兼容把问题盖住了。`,
          `可选字段写成必填再到处传 undefined，严格选项下反而报错。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给一份用户资料写 interface，包含两个必填、一个可选、一个只读字段。`,
          `写一个函数接收该资料，尝试修改只读字段，抄下报错原文。`,
          `把可选字段读出来直接参与加法，故意不判空，观察 tsc 的提示。`,
          `把重复定义在两处的 interface 合并成一处引用，记录改了哪些调用点。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：interface 是图纸不是房子；问号管有没有，readonly 管能不能改，两者都只管编译期。` }
      ]
    },
    {
      id: `tsm05`,
      title: `第 5 课 · 泛型：类型也当参数`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：会写泛型函数，看得懂类型推断，会用 extends 加约束、用等号给默认类型。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `泛型就是把类型当参数传。普通函数的参数是值，泛型的参数是类型。像一副模具：换不同的材料进去，出来的形状一样、材质不同。identity 这类函数换个类型进去就原样出来，逻辑只有一份，类型关系却跟着实参走。泛型解决的是「逻辑一样、类型不同」的重复。` },
        { t: `p`, text: `调用时通常不用手写类型，编译器从实参推断：传数字就得到数字，返回值也还是数字。这条关系是 any 给不了的——any 也能进能出，但出口类型全丢了，调用处没有任何提示。泛型的核心价值就是让输入与输出之间保持一根可追踪的线，改一头另一头跟着变。` },
        { t: `p`, text: `约束用 extends，把 T 限定在能安全操作的范围里；默认类型用等号，调用方推断不出来时兜底。例如 T extends { id: number } = { id: number }。约束不是为难调用方，而是给函数体争取到读属性的资格；默认值则在泛型实参缺席时给一个可用形状。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个 identity 或 first，输入什么类型输出什么类型，不用每种类型各写一份。`,
          `封装请求函数，让返回类型跟着响应形状走，改字段调用处就红。`,
          `写数组分组函数，键的类型从元素形状里推出来。`,
          `给配置合并函数加默认类型，不传类型实参时也有可用形状。`,
          `为列表组件绑定行类型，回调和渲染都能拿到真实字段。`
        ]},
        { t: `h2`, text: `演示：一条被保留的类型关系` },
        { t: `p`, text: `identity 看起来什么都没做，但它保住了输入与输出的关系；配上约束，函数体里就能安全读字段。` },
        { t: `code`, lang: `ts`, code: `function identity<T>(x: T): T {\n  return x;\n}\nconst n = identity(42);\nconst s = identity("小北");\nfunction firstId<T extends { id: number }>(list: T[]): number {\n  return list.length ? list[0].id : -1;\n}\nconsole.log(n, s, firstId([{ id: 7, name: "甲" }]));` },
        { t: `p`, text: `n 推出 number，s 推出字符串字面量类型的值，两者都没有退化成 any。firstId 的元素类型被约束成带 id 的形状，函数体才能直接读 list[0].id；传一个没有 id 的对象，调用处当场报错。node 跑这段输出 42 小北 7。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一副模具，换材料不换形状</text><rect x="230" y="112" width="180" height="78" rx="12" fill="#2456b8"/><text x="320" y="140" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">identity&lt;T&gt;</text><text x="320" y="164" font-size="14" text-anchor="middle" fill="#dce7f8">逻辑只写一份</text><rect x="36" y="70" width="160" height="58" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="116" y="96" font-size="14" text-anchor="middle" fill="#1a2233">传入 number</text><text x="116" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">T 换成 number</text><rect x="444" y="70" width="160" height="58" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="524" y="96" font-size="14" text-anchor="middle" fill="#1a2233">返回 number</text><text x="524" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">关系被保留</text><rect x="36" y="174" width="160" height="58" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="116" y="200" font-size="14" text-anchor="middle" fill="#1a2233">传入 string</text><text x="116" y="222" font-size="14" text-anchor="middle" fill="#8a4308">T 换成 string</text><rect x="444" y="174" width="160" height="58" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="524" y="200" font-size="14" text-anchor="middle" fill="#1a2233">返回 string</text><text x="524" y="222" font-size="14" text-anchor="middle" fill="#8a4308">关系被保留</text><path d="M198 102L226 128M414 128H440M198 200L226 174M414 172H440" stroke="#2456b8" stroke-width="2.5"/><polygon points="228,130 217,127 223,118" fill="#2456b8"/><polygon points="442,128 432,122 432,134" fill="#2456b8"/><polygon points="228,172 217,175 223,184" fill="#8a4308"/><polygon points="442,172 432,166 432,178" fill="#8a4308"/><text x="320" y="256" font-size="14" text-anchor="middle" fill="#5c6a80">每次调用都把 T 换成实参类型，输入输出的关系不丢</text><text x="320" y="280" font-size="14" text-anchor="middle" fill="#8a4308">约束用 extends，默认类型用等号兜底</text></svg>`, caption: `模具只有一副，材料换了，出口类型跟着材料走——这就是泛型保住的关系。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把所有参数写成 any，看着通用，返回类型全丢，调用处没有提示。`,
          `泛型参数只出现一次，比如参数是 T、返回 void，这个 T 没约束任何关系。`,
          `忘写约束就在函数体里读属性，报 T 上不存在该属性。`,
          `类型参数起名 a、b、c，读的人不知道谁是谁；用 T、K、V 或语义化名字。`,
          `调用时手写泛型实参与推断冲突，明明能推断却写错，报错落在调用处。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 first 函数，返回数组第一个元素或 undefined，保留元素类型。`,
          `给一个已有函数加泛型约束，让函数体能安全读取某个字段。`,
          `写一个 pair 函数，接收两个不同类型的值，返回一个二元组。`,
          `给泛型加默认类型，验证不传类型实参时也能通过编译。`,
          `把一个用 any 写的工具函数改成泛型，比较调用处的提示差异。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：泛型传的是类型，保住的是输入与输出之间的关系；约束决定函数体能用什么，默认值负责兜底。` }
      ]
    },
    {
      id: `tsm06`,
      title: `第 6 课 · 类型收窄：让编译器相信你`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：会用 typeof、in、instanceof 和等值比较收窄类型，会写自定义守卫，也知道收窄在什么时候失效。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `收窄就是让编译器把宽类型一点点变小。typeof 看原始类型，in 看某个键在不在，instanceof 看原型链，等值比较直接把字面量联合切出一支。像过安检：你带着一个不透明的包，先用 X 光确认里面是固体不是液体，再打开看有没有某个标签，每过一道，允许你做的事就多一分。` },
        { t: `p`, text: `自定义类型守卫把检查收成一个函数，返回类型写成 arg is SomeType。调用方在 if 块里就信这个结论，不必每次 as。但守卫生效的前提是内部真的检查过：返回 is 只是给编译器的承诺，运行时它不会替你验证一个字节。这一条是这一课最容易被忽略的地方。` },
        { t: `p`, text: `收窄也有边界。闭包或回调里读外层变量，编译器担心值被改过，会放弃收窄；先存进 const 通常能保住。跨函数调用之后，编译器也不保证值没变。理解这一点，很多「明明判断过了还报错」就说得通了——不是编译器固执，是它不愿意替你担保。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `处理 unknown 的外部数据，逐层 typeof 判断后再读字段。`,
          `用 in 区分两种都带 kind 但字段不完全相同的对象。`,
          `用 instanceof 收窄 Error 子类，拿到 message 与自定义字段。`,
          `把一长串判断抽成 isUser 守卫，多处复用，改一处全部同步。`,
          `用等值比较把字符串联合切成一支持，分支里只读该支字段。`
        ]},
        { t: `h2`, text: `演示：三道门把 unknown 收窄` },
        { t: `p`, text: `下面是一个从外部拿到的值，先过 typeof，再过 in，最后核对字段类型，才敢读属性。` },
        { t: `code`, lang: `ts`, code: `type User = { name: string; age: number };\nfunction isUser(v: unknown): v is User {\n  return typeof v === "object" && v !== null\n    && "name" in v && "age" in v\n    && typeof (v as User).name === "string"\n    && typeof (v as User).age === "number";\n}\nfunction show(v: unknown): string {\n  if (isUser(v)) return v.name + " " + v.age;\n  return "不是用户";\n}\nconsole.log(show({ name: "小北", age: 18 }), show({ name: "小北" }));` },
        { t: `p`, text: `isUser 每一步都在缩小范围：typeof 排除非对象，null 单独挡掉，in 确认键存在，最后核对字段类型。返回类型 v is User 让 show 的 if 块里 v 直接变成 User。node 跑出 小北 18 与 不是用户。把返回类型改成 boolean，if 里 v 还是 unknown，读 name 会立刻报错——守卫的承诺写在返回类型上。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">每过一道安检，允许做的操作就多一分</text><rect x="26" y="108" width="106" height="58" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="79" y="134" font-size="14" text-anchor="middle" fill="#1a2233">unknown</text><text x="79" y="156" font-size="14" text-anchor="middle" fill="#5c6a80">什么都不能读</text><rect x="158" y="108" width="126" height="58" rx="10" fill="#2456b8"/><text x="221" y="134" font-size="14" text-anchor="middle" fill="#ffffff">typeof 是对象</text><text x="221" y="156" font-size="14" text-anchor="middle" fill="#dce7f8">排掉原始值与 null</text><rect x="310" y="108" width="126" height="58" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="373" y="134" font-size="14" text-anchor="middle" fill="#1a2233">in 查键</text><text x="373" y="156" font-size="14" text-anchor="middle" fill="#5c6a80">name 与 age 在</text><rect x="462" y="108" width="126" height="58" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="525" y="134" font-size="14" text-anchor="middle" fill="#1a2233">字段类型对</text><text x="525" y="156" font-size="14" text-anchor="middle" fill="#5c6a80">string 与 number</text><path d="M136 137H154M288 137H306M440 137H458" stroke="#2456b8" stroke-width="2.5"/><polygon points="156,137 146,131 146,143" fill="#2456b8"/><polygon points="308,137 298,131 298,143" fill="#2456b8"/><polygon points="460,137 450,131 450,143" fill="#2456b8"/><rect x="430" y="206" width="190" height="56" rx="10" fill="#2456b8"/><text x="525" y="230" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">得到 User</text><text x="525" y="250" font-size="14" text-anchor="middle" fill="#dce7f8">name 与 age 可读</text><path d="M525 170V202" stroke="#2456b8" stroke-width="2.5"/><polygon points="525,204 519,194 531,194" fill="#2456b8"/><text x="220" y="236" font-size="14" text-anchor="middle" fill="#5c6a80">v is User 把结论写进返回类型</text><text x="220" y="260" font-size="14" text-anchor="middle" fill="#8a4308">守卫内部要真检查，否则只是骗过编译器</text></svg>`, caption: `unknown 过三道检查才变成 User；守卫函数把这三道打包，结论写进返回类型。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `守卫函数返回 v is User 但内部没真检查，编译器信了，运行时照样崩。`,
          `在回调里读外层变量，编译器放弃收窄，报 possibly undefined。`,
          `只判断真假不判断具体类型，收窄不到想要的那一支。`,
          `用 as 代替判断，类型层安静了，运行时没有验证。`,
          `把 in 用在可能为 null 的值上，先挡掉 null 再查键。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 isStringArray 守卫，判断 unknown 是否为字符串数组。`,
          `写一个函数接收 Error 或 string，用 instanceof 取出消息文本。`,
          `给一个联合加第四支，找出所有没收窄到位的分支。`,
          `把一段重复的字段检查抽成守卫，比较抽前抽后的调用处。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：收窄是一道道安检，每过一道允许的操作就多一分；守卫的承诺要真检查，否则编译器被骗，运行时吃亏。` }
      ]
    }
  ],
};
