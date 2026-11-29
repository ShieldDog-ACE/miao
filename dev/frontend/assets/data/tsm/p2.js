/* 喵站 · TypeScript 掌握 · 第 7–12 课 */
window.MIAO_TSM_P2 = {
  chapters: [
    {
      id: `tsm07`,
      title: `第 7 课 · 工具类型：从旧类型造新类型`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：认得 Partial、Pick、Omit、Record、ReturnType 各自改哪一刀，也知道它们都只作用第一层。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `工具类型是 TypeScript 自带的类型函数：塞一个类型进去，得到一个新类型。它们不是魔法，全是用映射类型和条件类型写出来的。像一间改装厂：原车进去，Partial 把所有座位改成可拆的，Pick 只留你点名的那几个部件，Omit 反过来拆掉几个，Record 则按一张键值表重新焊一辆。` },
        { t: `p`, text: `四个最常用的：Partial 全变可选，Pick 选键，Omit 去键，Record 造字典。它们能覆盖大部分请求形状与表单形状。要注意它们都只改一层：Partial 只让第一层可选，嵌套对象仍然必填；Pick 与 Omit 也只处理第一层的键。想深层改，得配合映射类型递归，那是后面单独一课的内容。` },
        { t: `p`, text: `ReturnType 从函数类型里取返回值，Parameters 取参数元组，两个都靠条件类型加 infer 实现。用的时候传的是 typeof fn，不是 fn 本身——类型位置和值位置不能混。它们让「实现改了、类型自动跟着变」成立，别手抄一份返回形状再指望它同步。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `用 Partial 造 PATCH 请求体，所有字段可选，只传这次改的。`,
          `用 Pick 只暴露列表需要的三个字段，敏感字段不带到前端。`,
          `用 Omit 去掉服务端生成的 id 与时间戳，得到创建请求的形状。`,
          `用 Record 造枚举到文案的查表，缺一个键编译期就报。`,
          `用 ReturnType 让包装函数的返回类型跟着原函数走，不再手抄。`
        ]},
        { t: `h2`, text: `演示：同一份定义，四种请求形状` },
        { t: `p`, text: `先定义一个实体，再用四个工具类型各裁一份，对比它们要求的字段。` },
        { t: `code`, lang: `ts`, code: `type User = { id: number; name: string; email: string; age: number };\ntype Patch = Partial<User>;\ntype Card = Pick<User, "id" | "name">;\ntype Create = Omit<User, "id">;\ntype ById = Record<number, User>;\nconst patch: Patch = { name: "小北" };\nconst card: Card = { id: 1, name: "小北" };\nconst create: Create = { name: "小北", email: "a@b.c", age: 18 };\nconst byId: ById = { 1: { id: 1, name: "小北", email: "a@b.c", age: 18 } };\nconsole.log(patch, card, create, byId[1].name);` },
        { t: `p`, text: `patch 只给一个字段就合法；card 只允许 id 与 name，写 email 会报多余属性；create 不许带 id，带了就红；ById 的键是 number，值是完整 User。四份形状全从同一个 User 长出来，改 User 一处，四份一起变。node 跑这段输出四个对象与 小北。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><rect x="16" y="16" width="608" height="288" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一份原形状，四把刀各裁一份</text><rect x="250" y="62" width="140" height="56" rx="11" fill="#2456b8"/><text x="320" y="86" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">User</text><text x="320" y="108" font-size="14" text-anchor="middle" fill="#dce7f8">id name email age</text><path d="M300 118L92 148M308 118L236 148M332 118L384 148M340 118L528 148" stroke="#2456b8" stroke-width="2.5"/><polygon points="94,150 86,140 100,144" fill="#2456b8"/><polygon points="238,150 232,140 246,142" fill="#2456b8"/><polygon points="382,150 376,140 390,142" fill="#2456b8"/><polygon points="526,150 520,140 534,144" fill="#2456b8"/><rect x="24" y="152" width="132" height="76" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="90" y="178" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">Partial</text><text x="90" y="200" font-size="14" text-anchor="middle" fill="#5c6a80">全部可选</text><text x="90" y="220" font-size="14" text-anchor="middle" fill="#5c6a80">只改第一层</text><rect x="172" y="152" width="132" height="76" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="238" y="178" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">Pick</text><text x="238" y="200" font-size="14" text-anchor="middle" fill="#5c6a80">只留点名的键</text><text x="238" y="220" font-size="14" text-anchor="middle" fill="#5c6a80">键拼错就报</text><rect x="320" y="152" width="132" height="76" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="386" y="178" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">Omit</text><text x="386" y="200" font-size="14" text-anchor="middle" fill="#5c6a80">拆掉几个键</text><text x="386" y="220" font-size="14" text-anchor="middle" fill="#5c6a80">如去掉 id</text><rect x="468" y="152" width="132" height="76" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="534" y="178" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">Record</text><text x="534" y="200" font-size="14" text-anchor="middle" fill="#5c6a80">键到值的字典</text><text x="534" y="220" font-size="14" text-anchor="middle" fill="#5c6a80">键类型要写死</text><text x="320" y="266" font-size="14" text-anchor="middle" fill="#5c6a80">四个工具都只改第一层，嵌套形状原样不动</text><text x="320" y="290" font-size="14" text-anchor="middle" fill="#8a4308">ReturnType 与 Parameters 从函数类型上取两头，传 typeof fn</text></svg>`, caption: `同一份 User 裁出四份形状；四个工具都只动第一层。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `Partial 只作用第一层，嵌套对象仍必填，误以为整棵树都可选。`,
          `Omit 的键拼错有时不报错，等于没去掉；用类型测试把它钉住。`,
          `Pick 的键拼错会直接报，别把键写成变量绕过检查。`,
          `Record 的键写成 string，任意键都能塞，字典失去约束。`,
          `ReturnType 传函数值而不是 typeof 函数值，报类型不是函数。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `用 Partial 与 Omit 组合出更新请求类型，只允许改其中两个字段。`,
          `用 Pick 造一个列表项类型，确保不含 email。`,
          `用 Record 造状态到中文文案的映射，故意漏一个键看报错。`,
          `用 ReturnType 与 Parameters 描述一个现有函数，不改实现。`,
          `把一份手写的请求类型换成工具类型，比较改动量。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：工具类型是类型层的改装厂，进去一份旧形状，出来一份新形状，但都只改第一层。` }
      ]
    },
    {
      id: `tsm08`,
      title: `第 8 课 · 声明文件：给第三方库补类型`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：会写 declare 与模块声明，知道声明文件不产生运行时代码，也清楚 @types 与自建声明的分工。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `声明文件以 .d.ts 结尾，只放类型，不产生任何运行时代码。它的作用是告诉编译器：别的地方存在这样一个值，形状如此。像给一本没有目录的外文书补一张索引卡，卡片不改变书的内容，只让你查得到章节。declare 就是卡上那句「此处应有」。` },
        { t: `p`, text: `常见写法有三类：全局补 declare const 或 declare function；模块声明 declare module "包名" 里写导出形状；给已有模块扩展时，在模块声明里补 interface。模块声明只描述形状，实现仍在那个 JS 包里。要留意模块名必须与 import 的字符串完全一致，差一个字符声明就静默不生效。` },
        { t: `p`, text: `DefinitelyTyped 是社区类型仓库，装到项目里通常叫 @types 加包名。没有现成类型时，先看依赖自己的 package.json 有没有 types 字段；有就自带，没有才轮到自己补。自己写的声明要落在 tsconfig 的 include 范围内，否则编译器根本读不到这份卡。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `给没有类型的老 JS 工具包写一份最小模块声明，编辑器恢复提示。`,
          `给全局注入的 window 属性补声明，代码里不再报红。`,
          `给第三方库的配置对象扩展一个自定义字段。`,
          `用 @types 包替换手写的粗略声明，拿到更完整的提示。`,
          `给内部私有包附一份 .d.ts 一起发布，使用方无需额外配置。`
        ]},
        { t: `h2`, text: `演示：一张最小的索引卡` },
        { t: `p`, text: `假设有一个只导出 format 与 version 的 JS 包，没有类型。下面这张声明只描述形状，一句实现都没有，用 tsc 做类型检查。` },
        { t: `code`, lang: `ts`, code: `declare module "tiny-date" {\n  export function format(date: Date, pattern: string): string;\n  export const version: string;\n}\ndeclare global {\n  interface Window { __APP_VERSION__: string; }\n}` },
        { t: `p`, text: `第一块让编译器相信 tiny-date 存在并导出两个成员；declare global 那一块给 window 补一个属性。有了它，下面这段使用代码才通得过类型检查；删掉声明，import 立刻报找不到模块。运行时仍是那个 JS 包在干活，声明只是让编译器认识它。` },
        { t: `code`, lang: `ts`, code: `import { format } from "tiny-date";\nconst text = format(new Date(), "YYYY-MM-DD");\nconsole.log(window.__APP_VERSION__, text);` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">实现归 JS 包，索引卡归编译器</text><rect x="26" y="98" width="152" height="82" rx="11" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="102" y="124" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">第三方 JS 包</text><text x="102" y="148" font-size="14" text-anchor="middle" fill="#5c6a80">只有实现</text><text x="102" y="168" font-size="14" text-anchor="middle" fill="#8a4308">编译器不认识</text><path d="M182 139H236" stroke="#2456b8" stroke-width="3"/><polygon points="240,139 230,133 230,145" fill="#2456b8"/><rect x="242" y="84" width="168" height="110" rx="11" fill="#2456b8"/><text x="326" y="110" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">.d.ts 索引卡</text><text x="326" y="136" font-size="14" text-anchor="middle" fill="#dce7f8">declare 形状</text><text x="326" y="158" font-size="14" text-anchor="middle" fill="#dce7f8">模块名要对上</text><text x="326" y="180" font-size="14" text-anchor="middle" fill="#dce7f8">没有实现</text><path d="M414 139H458" stroke="#2456b8" stroke-width="3"/><polygon points="462,139 452,133 452,145" fill="#2456b8"/><rect x="464" y="98" width="150" height="82" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="539" y="124" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">编译器</text><text x="539" y="148" font-size="14" text-anchor="middle" fill="#5c6a80">认得了这个包</text><text x="539" y="168" font-size="14" text-anchor="middle" fill="#5c6a80">开始给提示</text><text x="320" y="228" font-size="14" text-anchor="middle" fill="#5c6a80">声明文件不产生运行时代码，删掉它程序照跑，只是编译器不认识</text><text x="320" y="254" font-size="14" text-anchor="middle" fill="#8a4308">模块名与 import 字符串差一个字符，声明就静默失效</text><text x="320" y="280" font-size="14" text-anchor="middle" fill="#5c6a80">缺类型先找 @types 包名，再决定自己补</text></svg>`, caption: `运行时靠 JS 包，编译期靠声明卡；两者形状对上，类型才生效。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把 .d.ts 当实现写，里面写函数体，报 ambient 上下文里不能有实现。`,
          `模块名与 import 字符串不一致，声明不生效，报找不到模块。`,
          `声明文件不在 tsconfig 的 include 里，编译器根本读不到。`,
          `用 any 填满声明，等于放弃类型，后续整条链没有提示。`,
          `自建声明与 @types 包重复，同名成员冲突报 Duplicate identifier。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给一个只有 JS 的本地工具文件写 .d.ts，导出两个函数。`,
          `给 window 补一个全局属性声明，并在代码里真正使用。`,
          `查一个依赖的 package.json 有没有 types 字段，判断要不要装 @types。`,
          `把一份用 any 写满的声明改成具体形状，记录哪些调用点开始报错。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：声明文件是给编译器看的索引卡，只说形状不给实现；模块名对不上，卡就白写。` }
      ]
    },
    {
      id: `tsm09`,
      title: `第 9 课 · 严格模式：把漏洞关掉`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清 strict 这组开关各管什么，会读 strictNullChecks 与 noImplicitAny 的报错，也知道 exactOptionalPropertyTypes 的细节。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `严格模式不是一个开关，是一组开关的集合。打开后，编译器把以前默认放过的可疑写法逐条列成错误。像安检升级：以前只看大件，现在口袋里的硬币也要过机；程序一个字没改，被查出来的问题却变多了。这不是编译器变严，是漏洞本来就在。` },
        { t: `p`, text: `strictNullChecks 是这组里最要紧的：null 与 undefined 不再能悄悄赋给任意类型。每个可能为空的值都必须显式写成联合，读之前必须判断。它把线上最常见的 Cannot read properties of undefined 从运行时提前到编译期，代价是要补一些判空分支。` },
        { t: `p`, text: `noImplicitAny 禁止推断不出来时静默变成 any；exactOptionalPropertyTypes 则区分「可选但存在时不许是 undefined」与「可以显式写 undefined」。后者很细，常和请求体形状一起用。strict 是一次打开全家桶，新项目建议全开；老项目逐项开，按错误数量排优先级，才不会一次被几千条红压回去。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `新项目在 tsconfig 里直接 strict: true，省得以后补。`,
          `老项目先开 noImplicitAny，把隐式 any 清干净。`,
          `接口返回值统一写成 T 与 null 的联合，调用处被迫判空。`,
          `用 exactOptionalPropertyTypes 区分没传与传了 undefined。`,
          `用 strictPropertyInitialization 逼类字段在构造函数里初始化。`
        ]},
        { t: `h2`, text: `演示：同一个值，两套开关两种命运` },
        { t: `p`, text: `下面这段在关闭 strictNullChecks 时能过，打开后立刻报错；可选属性那一行则受 exactOptionalPropertyTypes 管。` },
        { t: `code`, lang: `ts`, code: `interface Box { value?: number }\nfunction half(x: number): number {\n  return x / 2;\n}\nconst maybe: number | undefined = undefined;\n// half(maybe);\n// const b: Box = { value: undefined };\nconst ok: Box = {};\nconsole.log(half(10), ok.value);` },
        { t: `p`, text: `打开 strictNullChecks 后，half(maybe) 报 number 与 undefined 不能赋给 number；打开 exactOptionalPropertyTypes 后，给可选属性显式写 undefined 也报，只能干脆不写这个键，ok 那种写法才合法。两行注释对应两套开关，报错都发生在编译期，运行时那份数据一个字节都没变。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一组开关，各堵一类漏洞</text><rect x="28" y="70" width="252" height="56" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="154" y="94" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">strictNullChecks</text><text x="154" y="115" font-size="14" text-anchor="middle" fill="#5c6a80">null 不能乱塞给任何类型</text><rect x="28" y="138" width="252" height="56" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="154" y="162" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">noImplicitAny</text><text x="154" y="183" font-size="14" text-anchor="middle" fill="#5c6a80">推不出就报，不静默变 any</text><rect x="28" y="206" width="252" height="56" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="154" y="230" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">exactOptional</text><text x="154" y="251" font-size="14" text-anchor="middle" fill="#8a4308">没传不等于传 undefined</text><path d="M284 98L314 118M284 166H314M284 234L314 214" stroke="#2456b8" stroke-width="2.5"/><polygon points="316,120 305,115 309,127" fill="#2456b8"/><polygon points="316,166 306,160 306,172" fill="#2456b8"/><polygon points="316,212 305,217 309,205" fill="#8a4308"/><rect x="318" y="70" width="294" height="192" rx="12" fill="#2456b8"/><text x="465" y="102" font-size="16" font-weight="700" text-anchor="middle" fill="#ffffff">打开之后</text><text x="465" y="132" font-size="14" text-anchor="middle" fill="#dce7f8">同一份代码，报错变多</text><text x="465" y="160" font-size="14" text-anchor="middle" fill="#dce7f8">因为漏洞本来就在</text><text x="465" y="188" font-size="14" text-anchor="middle" fill="#dce7f8">线上崩溃提前到编译期</text><text x="465" y="216" font-size="14" text-anchor="middle" fill="#dce7f8">代价是补判空与注解</text><text x="465" y="244" font-size="14" text-anchor="middle" fill="#dce7f8">老项目逐项开，按错误数排队列</text><text x="320" y="286" font-size="14" text-anchor="middle" fill="#8a4308">strict 是集合；单项设置可以覆盖它，别以为开了 strict 就全都开了</text></svg>`, caption: `每个开关堵一类漏洞；strict 是全家桶，也能被单项设置盖掉。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `只开 strict 不开单项，或单项覆盖成 false，以为全开了。`,
          `用非空断言 ! 到处消错，运行时该空还是空，等于把检查关掉。`,
          `把可选属性与 T 或 undefined 混着写，exactOptional 下两者语义不同。`,
          `老项目一次全开，几千条错误没人修，最后整组开关被关回去。`,
          `接口返回类型不写 null，运行时却返回 null，判空逻辑永远不触发。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `在一个小项目里打开 strict，按错误类型分组，统计每类多少条。`,
          `把一处非空断言改成真正的判空分支，比较两种写法的行为。`,
          `用 exactOptionalPropertyTypes 复现没传与传 undefined 的差别。`,
          `给一个可能返回空的函数补上 null 联合，修完所有调用点。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：严格模式是把本来就存在的漏洞提前到编译期；开关要一项项开，非空断言不是修，是遮。` }
      ]
    },
    {
      id: `tsm10`,
      title: `第 10 课 · 类：类修饰符`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清 public、private、protected 各放行给谁，会用 readonly 锁写权限，也会用抽象类抽出骨架。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `类修饰符控制成员能被谁访问。public 是默认，谁都能读；private 只在本类内部；protected 在本类与子类。像公司权限：public 是大厅，private 是上锁的抽屉只有本人能开，protected 是留给继承者的内部通道。要紧的一点是 private 只在类型层拦，编译之后照样能访问，它不是运行时保险柜。` },
        { t: `p`, text: `readonly 管的是能不能写：只能在声明处或构造函数里赋值，之后不许改。它与 private 是两回事，一个管谁能看，一个管能不能写；同一个成员可以既 private 又 readonly。它也是浅的，只锁第一层，嵌套对象里的字段仍可改。` },
        { t: `p`, text: `abstract 类不能直接 new，只能被继承；抽象方法只写签名，子类必须实现。它适合固定共同流程、把局部步骤留空的骨架。还有一个容易忽略的点：private 与 protected 会让两个结构相同的类互不兼容，这是 TypeScript 里少见的按名字判断的地方。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `用 private 藏住内部缓存，只暴露方法给外部调用。`,
          `用 protected 给子类留扩展点，外部仍然看不见。`,
          `用 readonly 锁住构造之后不应再变的 id。`,
          `用抽象类固定一套流程，子类只填两个钩子。`,
          `用参数属性简写构造函数里的赋值，少写重复代码。`
        ]},
        { t: `h2`, text: `演示：三种可见性与只读` },
        { t: `p`, text: `下面定义一个账户类，三档权限各用一个成员展示，再从外部试着越界。` },
        { t: `code`, lang: `ts`, code: `class Account {\n  private balance = 0;\n  constructor(readonly id: number, protected owner: string) {}\n  deposit(n: number): void { this.balance += n; }\n}\nconst acc = new Account(1, "小北");\n// acc.balance = 100;\n// acc.id = 2;\nconsole.log(acc.id, acc.deposit(5));` },
        { t: `p`, text: `acc.id 可读不可写，去掉 acc.id 那行注释会报 Cannot assign to id；acc.balance 从外部根本读不到，报属性为私有；owner 是 protected，外部同样不可见，只有子类能碰。deposit 返回 void，所以打印的第二个值是 undefined，这是正常的。参数属性把构造参数直接声明成成员，省掉三行赋值。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一个类，三档可见性，外加一把只读锁</text><rect x="238" y="68" width="164" height="74" rx="12" fill="#2456b8"/><text x="320" y="94" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">Account 类</text><text x="320" y="116" font-size="14" text-anchor="middle" fill="#dce7f8">id 标了 readonly</text><text x="320" y="136" font-size="14" text-anchor="middle" fill="#dce7f8">balance 标了 private</text><path d="M270 144L118 166M320 144V166M370 144L522 166" stroke="#2456b8" stroke-width="2.5"/><polygon points="116,168 108,158 122,161" fill="#2456b8"/><polygon points="320,168 314,158 326,158" fill="#2456b8"/><polygon points="524,168 516,159 530,161" fill="#2456b8"/><rect x="28" y="168" width="164" height="62" rx="10" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="110" y="192" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">public</text><text x="110" y="214" font-size="14" text-anchor="middle" fill="#5c6a80">默认，谁都能看</text><rect x="238" y="168" width="164" height="62" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="320" y="192" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">private</text><text x="320" y="214" font-size="14" text-anchor="middle" fill="#8a4308">只在本类内部</text><rect x="448" y="168" width="164" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="530" y="192" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">protected</text><text x="530" y="214" font-size="14" text-anchor="middle" fill="#5c6a80">本类与子类</text><text x="320" y="258" font-size="14" text-anchor="middle" fill="#5c6a80">private 只在类型层拦，编译之后照样能访问</text><text x="320" y="282" font-size="14" text-anchor="middle" fill="#8a4308">readonly 管能不能写，与谁能看是两回事，也只锁第一层</text></svg>`, caption: `三档可见性决定谁能看；readonly 是另一根轴，决定能不能写。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把 private 当运行时安全：编译后照样能访问，真正保密要靠闭包或后端。`,
          `子类想用父类成员却写成 private，子类报属性不存在，应改 protected。`,
          `readonly 只锁第一层，嵌套对象里的字段仍可改。`,
          `抽象类里忘了实现抽象方法，报非抽象类未实现抽象成员。`,
          `用 public 暴露所有字段，外部随手改，内部不变量被破坏。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个带 private 计数器与 public 自增方法的类，外部无法直接改计数。`,
          `用 protected 给子类留一个可覆写的钩子。`,
          `给一个类加 readonly id，要求只能在构造函数里赋值。`,
          `写一个抽象类定义流程，两个子类各实现一个步骤。`,
          `把一个手写构造赋值的类改成参数属性写法，比较行数。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：private 管谁能看，protected 留给子类，readonly 管能不能写；三者都只在类型层生效。` }
      ]
    },
    {
      id: `tsm11`,
      title: `第 11 课 · 构建：tsc`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看懂 tsconfig 的四个关键字段，知道 target 与 module 各影响什么，也清楚路径别名的生效边界。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `tsc 是官方编译器，把 TS 翻成能跑的 JS，同时做类型检查。顺序要记牢：先读 tsconfig 决定怎么翻，再按选项检查。tsconfig.json 就是给编译器的一份说明书：target 决定翻成哪个版本的 JS，module 决定模块语法怎么输出，outDir 决定产物落在哪。` },
        { t: `p`, text: `target 影响语法降级。目标写 ES2020，可选链多半原样保留；目标写 ES5，很多新语法会被展开成更啰嗦的代码。module 要和运行环境匹配：浏览器原生模块用 esnext，Node 常见 commonjs 或 nodenext。lib 决定你能用哪些内置类型，忘了加 DOM，document 就不认识。` },
        { t: `p`, text: `路径别名靠 baseUrl 加 paths，让 import 不必写一长串回退。像给长走廊装门牌，门口再挂一张总索引。要留意别名只影响类型检查与打包器的解析，Node 直接跑产物并不认它；想让运行时也通，得在打包器或运行时配一份同名映射。noEmit 表示只查不产出，CI 里很常用。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `新项目用 strict 加 noEmit 做类型检查，构建交给打包器。`,
          `target 调到 ES2020，减少无谓降级，产物更短。`,
          `用 paths 给深层目录起短名，import 不再层层回退。`,
          `用 include 与 exclude 精确圈定参与编译的文件。`,
          `用 declaration 让 tsc 顺便产出 .d.ts，给库使用者。`
        ]},
        { t: `h2`, text: `演示：一份最小的说明书` },
        { t: `p`, text: `下面是一份能直接用的配置，几个字段各管一件事。json 里不能写注释，字段含义放在下一段文字里说。` },
        { t: `code`, lang: `json`, code: `{\n  "compilerOptions": {\n    "target": "ES2020",\n    "module": "ESNext",\n    "strict": true,\n    "noEmit": true,\n    "baseUrl": ".",\n    "paths": { "@/*": ["src/*"] }\n  },\n  "include": ["src"]\n}` },
        { t: `p`, text: `target 决定语法翻成哪一版，module 决定 import 与 export 怎么输出，strict 打开检查，noEmit 表示只查不产出。paths 里的 @ 把 src 变成短前缀，import 以 @ 开头就能指到 src 下。排查选项为什么没生效时，先让它打印合并后的完整配置。` },
        { t: `code`, lang: `bash`, code: `tsc --noEmit\ntsc --showConfig` },
        { t: `p`, text: `第一条只做类型检查，一个文件都不产出，CI 里最常用；第二条打印合并后的最终配置，能看到继承与默认值叠出来的结果。别名在 tsc 这边能解析，但 Node 直接跑产物不认识 @，要么让打包器配同样的映射，要么换成真实相对路径。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">源码进去，两条出口：报错与产物</text><rect x="26" y="104" width="150" height="82" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="101" y="130" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">TS 源码</text><text x="101" y="154" font-size="14" text-anchor="middle" fill="#5c6a80">带着类型</text><text x="101" y="174" font-size="14" text-anchor="middle" fill="#5c6a80">src 目录</text><path d="M180 145H236" stroke="#2456b8" stroke-width="3"/><polygon points="240,145 230,139 230,151" fill="#2456b8"/><rect x="242" y="90" width="160" height="110" rx="11" fill="#2456b8"/><text x="322" y="116" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">tsc</text><text x="322" y="140" font-size="14" text-anchor="middle" fill="#dce7f8">读 tsconfig</text><text x="322" y="162" font-size="14" text-anchor="middle" fill="#dce7f8">target module</text><text x="322" y="184" font-size="14" text-anchor="middle" fill="#dce7f8">paths 别名</text><path d="M406 122L456 104M406 168L456 196" stroke="#2456b8" stroke-width="2.5"/><polygon points="458,102 447,100 451,111" fill="#2456b8"/><polygon points="458,198 447,200 451,189" fill="#2456b8"/><rect x="460" y="72" width="150" height="62" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="535" y="96" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">类型检查</text><text x="535" y="118" font-size="14" text-anchor="middle" fill="#8a4308">报错或通过</text><rect x="460" y="170" width="150" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="535" y="194" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">JS 产物</text><text x="535" y="216" font-size="14" text-anchor="middle" fill="#5c6a80">落在 outDir</text><text x="320" y="252" font-size="14" text-anchor="middle" fill="#5c6a80">noEmit 时只走上面那条，一个产物都不落</text><text x="320" y="278" font-size="14" text-anchor="middle" fill="#8a4308">别名只帮 tsc 与打包器，Node 直接跑不认 @</text></svg>`, caption: `同一份源码，检查走一条出口，产物走另一条；noEmit 把产物那条关掉。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `改 tsconfig 不重启构建，旧配置还在缓存里生效。`,
          `target 写得太低，async 被展开成状态机，产物又长又难调。`,
          `忘给 lib 加 DOM，document 与 window 全报未定义。`,
          `paths 只在 tsc 里配，Node 运行时报找不到 @ 前缀的模块。`,
          `include 写得太宽，node_modules 被卷进来，编译慢得离谱。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给一个空项目写 tsconfig，要求 strict、ES2020、只查不产出。`,
          `配一条 @ 别名，把三处深层相对路径改掉。`,
          `把 target 从 ES5 调到 ES2020，比较同一段 async 代码的产物行数。`,
          `用 --showConfig 找出一个实际生效的选项值，说明它来自哪一层。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：tsconfig 是编译器的说明书，target 管语法、module 管模块、paths 管短名；别名要运行时也认，才算真的通。` }
      ]
    },
    {
      id: `tsm12`,
      title: `第 12 课 · 项目：类型安全的 API 客户端`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把前面十一课拼成一个客户端：请求与响应类型、错误联合、超时重试、运行时校验，再用替身跑通三条路径。` },
        { t: `h2`, text: `需求：要做成什么样` },
        { t: `p`, text: `客户端只收两样东西：路径，以及一个把 unknown 变成具体类型的解析函数；它只回一个可判别的联合。成功带 data，失败带 kind、message、retriable。调用方 switch 一次就能走完四条路，不用写 try catch。类型管编译期形状，parse 管运行时那份真数据，两道关缺一不可。` },
        { t: `ul`, items: [
          `请求与响应都有类型：get<T> 的返回类型由 parse 决定，调用处不写 as。`,
          `错误是联合不是异常：http、timeout、parse 三类，retriable 标明能否重试。`,
          `超时 800ms，最多重试 2 次，只在可重试的错误上重试。`,
          `用 zod 或手写守卫做运行时校验，schema 与类型同源。`,
          `测试用注入的 fetch 替身，成功、超时、脏数据三条路径都能离线复现。`
        ]},
        { t: `h2`, text: `架构：数据怎么流` },
        { t: `p`, text: `客户端分三层：最里面是 fetch 适配，中间是超时与重试，最外面是 parse。像一条流水线，原料先过时间闸，再过重试闸，最后过质检。任何一层不合格，都汇入同一个出口联合，调用方只看出口。图里那条汇合线就是这件事：不管错在哪层，拿到的都是同一种形状。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><rect x="16" y="16" width="608" height="288" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">三层流水线，一个出口联合</text><rect x="240" y="60" width="160" height="48" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="82" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">调用方</text><text x="320" y="101" font-size="14" text-anchor="middle" fill="#5c6a80">只认 Result</text><path d="M300 110L150 128" stroke="#2456b8" stroke-width="2.5"/><polygon points="148,130 153,119 161,129" fill="#2456b8"/><rect x="60" y="132" width="150" height="64" rx="10" fill="#2456b8"/><text x="135" y="156" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">get&lt;T&gt; 客户端</text><text x="135" y="178" font-size="14" text-anchor="middle" fill="#dce7f8">超时与重试</text><rect x="245" y="132" width="150" height="64" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="156" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">fetch 适配</text><text x="320" y="178" font-size="14" text-anchor="middle" fill="#5c6a80">真实或替身</text><rect x="430" y="132" width="150" height="64" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="505" y="156" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">parse 层</text><text x="505" y="178" font-size="14" text-anchor="middle" fill="#5c6a80">zod 或守卫</text><path d="M212 164H241M397 164H426" stroke="#2456b8" stroke-width="2.5"/><polygon points="243,164 233,158 233,170" fill="#2456b8"/><polygon points="428,164 418,158 418,170" fill="#2456b8"/><path d="M135 198V212H300V224" stroke="#8a4308" stroke-width="2.5"/><polygon points="300,226 294,216 306,216" fill="#8a4308"/><path d="M505 198V212H350V224" stroke="#8a4308" stroke-width="2.5"/><polygon points="350,226 344,216 356,216" fill="#8a4308"/><rect x="150" y="228" width="340" height="56" rx="11" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="320" y="252" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">统一出口 Result&lt;T&gt;</text><text x="320" y="273" font-size="14" text-anchor="middle" fill="#8a4308">成功带 data，失败带 kind 与 retriable</text><text x="320" y="300" font-size="14" text-anchor="middle" fill="#5c6a80">超时重试在客户端层，校验在 parse 层，两层都能单独测</text></svg>`, caption: `响应先过时间闸与重试闸，再过质检；每层出错都汇入同一个 Result。` },
        { t: `h2`, text: `关键代码：错误联合与请求循环` },
        { t: `p`, text: `先定出口形状。成功支带上面的 T，失败支用交叉把 ok:false 和三个错误字段钉在一起；再写一个守卫，它就是 parse 层的最小版本，换成 zod 时把 schema.parse 塞进同一个位置即可。` },
        { t: `code`, lang: `ts`, code: `type Err = { kind: "http" | "timeout" | "parse"; message: string; retriable: boolean };\ntype Result<T> = { ok: true; data: T } | ({ ok: false } & Err);\nfunction isUser(v: unknown): v is { id: number; name: string } {\n  return typeof v === "object" && v !== null\n    && typeof (v as { id: unknown }).id === "number"\n    && typeof (v as { name: unknown }).name === "string";\n}` },
        { t: `p`, text: `请求循环把超时、重试、错误分类装进一个函数。定时器到点就 abort，catch 里判断是否还有重试次数；http 错误按状态码决定 retriable。最后一次仍失败就在 catch 内返回，循环结束那条兜底 return 只是让类型层安心。` },
        { t: `code`, lang: `ts`, code: `async function get<T>(path: string, parse: (raw: unknown) => T, tries = 2): Promise<Result<T>> {\n  for (let i = 0; i <= tries; i++) {\n    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 800);\n    try {\n      const res = await fetch(path, { signal: ctrl.signal });\n      if (!res.ok) return { ok: false, kind: "http", message: String(res.status), retriable: res.status >= 500 };\n      return { ok: true, data: parse(await res.json()) };\n    } catch {\n      if (i === tries) return { ok: false, kind: "timeout", message: "重试耗尽", retriable: false };\n    } finally { clearTimeout(timer); }\n  }\n}` },
        { t: `h2`, text: `运行方式` },
        { t: `p`, text: `项目里先装依赖，再用 tsc 做类型检查，用 Node 的类型剥离能力直接跑测试文件。测试不碰真实网络：把 fetch 换成一个按路径返回假数据的函数，再让某条路径抛错，就能复现超时。` },
        { t: `code`, lang: `bash`, code: `tsc --noEmit\nnode --experimental-strip-types src/client.test.ts` },
        { t: `h2`, text: `验收清单` },
        { t: `ul`, items: [
          `成功路径：合法 JSON 返回 ok:true，data 的类型由 parse 决定。`,
          `错误路径：超时、500、字段缺失各有一条测试，kind 与 retriable 正确。`,
          `类型覆盖：对外只暴露 Result<T>，调用处不出现 any 与 as。`,
          `超时重试：单次 800ms，最多重试 2 次，只在可重试错误上发生。`,
          `运行时校验：脏数据被 parse 拦下，变成 parse 错误而不是静默通过。`
        ]},
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `只给成功形状写类型，失败分支用 any，调用处照样裸奔。`,
          `把 res.ok 当业务成功，4xx 与 5xx 不区分，重试策略全错。`,
          `超时定时器忘记 clear，测试进程挂着不退。`,
          `重试没有上限也没有退避，故障时把服务打得更惨。`,
          `校验失败直接抛异常，调用方拿不到可判别的错误联合。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给客户端加一个 post 方法，请求体类型与响应类型都走泛型。`,
          `用 zod 替换手写 parse，保持 Result 形状不变。`,
          `写三条替身测试：成功、超时后重试成功、字段缺失进入 parse 错误。`,
          `给错误联合加一个 canceled 分支，并补一条对应测试。`,
          `统计一次集成测试里每种错误出现的次数，写进 README。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：类型管形状，parse 管真数据，错误收成一个联合；两条出口都在测试里走一遍，这个客户端才算能交付。` }
      ]
    }
  ],
};
