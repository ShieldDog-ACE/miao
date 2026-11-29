/* 喵站 · C# 掌握 正文分部 p1：第 1–6 课
 *
 * 导出 window.MIAO_CSHARPM_P1 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 本机没有 .NET 运行时，代码只做语法与逻辑自查，运行结果按语义写出预期。 */
window.MIAO_CSHARPM_P1 = {
  chapters: [
    {
      id: `csm01`,
      title: `第 1 课 · 类：字段、属性、构造函数`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清字段与属性在内存和调用上的差别，写出带校验的属性与构造函数，并知道对象初始化器和 init 各自在什么时候生效。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `字段是对象里的存储槽，像敞开的抽屉，谁都能伸手；属性不是存储，它像带门禁的储物柜，取放都要经过 get 与 set 两个前台，前台可以检查、拒绝。编译之后它们变成 get_Title 与 set_Title 两个方法，访问属性就是找前台办事。写成 public string Title { get; set; } 时，编译器额外生成一块隐藏字段存值，只能穿过这道门。` },
        { t: `p`, text: `因为属性是方法，你能在 set 里校验、在 get 里算、在 set 里记日志，字段做不到。构造函数负责把对象从不完整状态带到可用状态：new 先在堆上分配内存，所有字段先填默认值（0、false、null），再按顺序跑字段初始化器与构造函数体。对象初始化器不是另一种构造，它先调无参构造，再逐个给属性赋值，所以没有无参构造函数的类型不能这么写。` },
        { t: `p`, text: `init 访问器把可写限制在构造与对象初始化这两个时刻，之后赋值编译不过。顺序是：字段默认值、字段初始化器、父类构造、子类构造；后面的坑都从这里长出来。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `给 Age 属性加范围检查，负数在赋值当场抛异常，而不是等到算工资时才发现。`,
          `把密码字段设为 private，只暴露一个只读的 Hash 属性，外部拿不到明文。`,
          `用构造函数强制必填项，创建出来的对象不可能缺名字。`,
          `用 init 属性做不可变配置，创建之后谁都改不了。`
        ]},
        { t: `h2`, text: `演示：给属性加一道门` },
        { t: `p`, text: `下面这个类把余额放进 private 字段，只通过只读属性与方法暴露；构造函数先给合法初值，存款方法检查金额。注意属性这里只有 get；加 set 时若在 set 里写 Balance = value，就会自己调自己，递归到栈溢出，常见坑里再提。` },
        { t: `code`, lang: `csharp`, code: `public class Account\n{\n    private decimal _balance;\n    public decimal Balance => _balance;\n    public Account(decimal initial) => _balance = initial;\n    public void Deposit(decimal amount)\n    {\n        if (amount <= 0) throw new ArgumentOutOfRangeException(nameof(amount));\n        _balance += amount;\n    }\n}` },
        { t: `p`, text: `这段只定义形状。类放进 Account.cs，Program.cs 里按下面三行调用；预期输出 150。` },
        { t: `code`, lang: `csharp`, code: `var a = new Account(100m);\na.Deposit(50m);\nConsole.WriteLine(a.Balance);\n// 预期输出 150` },
        { t: `p`, text: `本机没有 .NET 运行时，这段未实际执行，输出按语义推得。把 Deposit 的参数换成 -1，就会在那一行抛 ArgumentOutOfRangeException，异常消息里带参数名 amount；校验放在入口，错误就不会拖到五层调用之后才以奇怪的方式暴露。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="46" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">字段是存储槽，属性是两道方法门</text><rect x="36" y="78" width="164" height="100" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="118" y="104" font-size="15" text-anchor="middle" fill="#1a2233">变量 a</text><text x="118" y="130" font-size="14" text-anchor="middle" fill="#5c6a80">存的是地址</text><text x="118" y="156" font-size="14" text-anchor="middle" fill="#5c6a80">不是对象本身</text><path d="M204 128H252" stroke="#2456b8" stroke-width="3"/><polygon points="256,128 246,122 246,134" fill="#2456b8"/><rect x="260" y="66" width="196" height="128" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="358" y="92" font-size="15" text-anchor="middle" fill="#1a2233">堆上的 Account</text><text x="358" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">_balance = 150</text><text x="358" y="144" font-size="14" text-anchor="middle" fill="#5c6a80">get_Balance()</text><text x="358" y="170" font-size="14" text-anchor="middle" fill="#5c6a80">set_Balance()</text><path d="M460 128H486" stroke="#2456b8" stroke-width="3"/><polygon points="490,128 480,122 480,134" fill="#2456b8"/><rect x="490" y="78" width="114" height="100" rx="11" fill="#2456b8"/><text x="547" y="104" font-size="14" text-anchor="middle" fill="#ffffff">属性访问</text><text x="547" y="130" font-size="14" text-anchor="middle" fill="#dce7f8">a.Balance</text><text x="547" y="156" font-size="14" text-anchor="middle" fill="#dce7f8">调 get</text><text x="320" y="220" font-size="14" text-anchor="middle" fill="#5c6a80">new 先把字段清零，再跑构造函数</text><text x="320" y="246" font-size="14" text-anchor="middle" fill="#8a4308">对象初始化器 = 先调无参构造，再逐个走 set</text></svg>`, caption: `引用指向堆上的对象，属性只是包着字段的一对方法。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `set 里写 this.Balance = value：属性调用自己，递归到 StackOverflowException，进程直接退出，catch 也接不住。`,
          `只在构造函数里校验，对象初始化器却能绕开：换个写法就造出非法对象，校验要放进 set 或方法。`,
          `引用类型的自动属性不初始化：构造函数没赋值时是 null，跑到 .Length 才炸 NullReferenceException，编译器给 CS8618。`,
          `以为属性不占内存：自动属性背后仍有一块字段，属性只多出两个方法。`,
          `在构造函数里调用虚方法：子类字段还没初始化，方法读到的是默认值，后面讲继承时再见。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 Book 类：私有字段存价格，公开只读属性暴露价格，构造函数拒绝负数。`,
          `给 Name 属性加长度检查（1 到 20 个字符），越界抛 ArgumentException，写三行调用。`,
          `用对象初始化器建两个对象，再把一个属性改成 init，编译一次并抄下报错编号。`,
          `把一个属性改成只有 get 的计算属性（由两个字段算出），说出它与自动属性在存储上的差别。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：字段是存储，属性是带门的方法，构造函数负责把对象从默认值带到可用状态。` }
      ]
    },
    {
      id: `csm02`,
      title: `第 2 课 · 记录类型：值语义`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：说清 record 的相等性是按内容比、with 是浅拷贝，以及 record 与 class 在什么场景该选哪个。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `record 默认是引用类型，但编译器替你生成四样东西：按所有属性逐项比较的 Equals、配套的 GetHashCode、可读的 ToString，以及一个 with 方法。class 比相等像查身份证：证件不同就不是同一个人；record 比相等像核对清单：逐项比对内容，内容一样就相等。两个 record 变量指向不同对象，只要类型相同、属性相等，== 就为真；class 的 == 默认比引用。` },
        { t: `p`, text: `with 不是修改原对象，它先做一次浅拷贝，把原对象的字段复制到新对象，再给列出的属性赋新值。浅拷贝是：值类型字段各拿一份，引用类型字段只复制地址，两个对象仍指向同一个列表、同一个数组。改新对象的列表内容，原对象看到的是同一份改动。` },
        { t: `p`, text: `位置记录 record Person(string Name, int Age) 会生成主构造函数、两个 init 属性、Deconstruct 和一个两参数构造函数。属性是 init-only，构造完就锁住，想改只能 with 出一份新的。所以 record 适合数据传输对象、查询结果、配置快照；需要身份和可变状态的实体仍用 class。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `比较两次查询结果是否一致，不用手写逐字段比对。`,
          `用 with 从一份配置派生出改了端口的新配置，原配置不动。`,
          `把 record 当字典键，内容相同就视为同一个键。`,
          `打印日志时直接输出对象，ToString 已带好全部字段。`
        ]},
        { t: `h2`, text: `演示：相等与 with 的边界` },
        { t: `p`, text: `先看相等：两个分开创建、字段一样的 Person，== 为真；把它们放进 HashSet，第二个会被判为重复。` },
        { t: `code`, lang: `csharp`, code: `var a = new Person("小北", 18);\nvar b = new Person("小北", 18);\nConsole.WriteLine(a == b);\nvar set = new HashSet<Person> { a, b };\nConsole.WriteLine(set.Count);\n\npublic record Person(string Name, int Age);` },
        { t: `p`, text: `预期输出 True 与 1。相等性与哈希都由编译器生成，两个对象地址不同、内容一样，就被当成同一个键。` },
        { t: `p`, text: `再看 with 的浅拷贝。Order 里有一个 List 字段，with 只复制列表地址，所以两边看到同一个列表。` },
        { t: `code`, lang: `csharp`, code: `var first = new Order("A1", new List<string> { "笔" });\nvar second = first with { Id = "A2" };\nsecond.Items.Add("本子");\nConsole.WriteLine(first.Items.Count);\n\npublic record Order(string Id, List<string> Items);` },
        { t: `p`, text: `预期输出 2，不是 1。单号是值类型字段，两份各一份；Items 是引用类型字段，只复制了地址，两个记录指向同一个 List。本机无 .NET 运行时，输出按复制规则推得。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 290"><rect x="16" y="16" width="608" height="258" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">with 复制字段，引用字段仍指向同一块</text><rect x="32" y="70" width="150" height="88" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="107" y="96" font-size="15" text-anchor="middle" fill="#1a2233">first 原对象</text><text x="107" y="122" font-size="14" text-anchor="middle" fill="#5c6a80">Id = A1</text><text x="107" y="148" font-size="14" text-anchor="middle" fill="#5c6a80">Items →</text><path d="M186 114H236" stroke="#2456b8" stroke-width="3"/><polygon points="240,114 230,108 230,120" fill="#2456b8"/><text x="211" y="100" font-size="14" text-anchor="middle" fill="#2456b8">with</text><rect x="240" y="70" width="150" height="88" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="315" y="96" font-size="15" text-anchor="middle" fill="#1a2233">浅拷贝</text><text x="315" y="122" font-size="14" text-anchor="middle" fill="#5c6a80">逐字段复制</text><text x="315" y="148" font-size="14" text-anchor="middle" fill="#5c6a80">Id 改成 A2</text><path d="M394 114H444" stroke="#2456b8" stroke-width="3"/><polygon points="448,114 438,108 438,120" fill="#2456b8"/><rect x="448" y="70" width="160" height="88" rx="11" fill="#2456b8"/><text x="528" y="96" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">second 新对象</text><text x="528" y="122" font-size="14" text-anchor="middle" fill="#dce7f8">Id = A2</text><text x="528" y="148" font-size="14" text-anchor="middle" fill="#dce7f8">Items →</text><rect x="250" y="192" width="300" height="64" rx="11" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="400" y="218" font-size="15" text-anchor="middle" fill="#1a2233">同一个 List 对象</text><text x="400" y="242" font-size="14" text-anchor="middle" fill="#8a4308">Add 之后两边都看得见</text><path d="M107 160L300 188" stroke="#8a4308" stroke-width="2.5"/><polygon points="304,189 293,186 296,197" fill="#8a4308"/><path d="M528 160L500 188" stroke="#8a4308" stroke-width="2.5"/><polygon points="497,191 508,188 504,199" fill="#8a4308"/><text x="320" y="278" font-size="14" text-anchor="middle" fill="#5c6a80">值类型字段各拿一份，引用类型字段只复制地址</text></svg>`, caption: `with 复制完再改一条属性；两个记录共用同一个列表。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把 with 当深拷贝：改新对象的列表，原对象跟着变，因为两边的字段指向同一块。`,
          `把可变对象放进 HashSet 或 Dictionary 后又改属性：哈希值变了，按原内容找就找不到，Count 还对但 Contains 为 false。`,
          `以为 record class 是值类型：赋值仍复制引用，两个变量指向同一个对象；要值类型得写 record struct。`,
          `只重载 == 不管 Equals 与 GetHashCode：字典与集合会给出和 == 不一致的答案。`,
          `拿 record 做 EF Core 实体：需要可变属性与无参构造，位置记录的 init 属性让改值走不通，后面讲 EF Core 那课会讲实体怎么建。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `定义 Money 记录（金额、币种），验证两个不同实例相等，并放进 HashSet 去重。`,
          `给记录加 List 明细字段，用 with 改单号后加一项，打印两边数量并解释。`,
          `把同一个记录改成 record struct，重跑相等与赋值两段，说出差别。`,
          `写一个带校验的 record：构造函数里金额为负就抛 ArgumentOutOfRangeException。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：record 的 == 比内容，with 是浅拷贝；引用字段共享一块，改它两边一起变。` }
      ]
    },
    {
      id: `csm03`,
      title: `第 3 课 · 继承：父类与子类`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看清子类对象的内存布局与虚方法怎么派发，会用 virtual 与 override、抽象类与 sealed，并知道 new 隐藏和 override 的差别。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `子类对象是一整块内存：先放父类的字段，再放子类的字段，最后是类型指针与方法表指针。所以子类对象可以安全地当父类用，父类那部分一定在前面；反过来把父类引用当子类用，要先检查实际类型，这就是 is 与 as 存在的意义。` },
        { t: `p`, text: `调用虚方法时，编译器不写死地址，而是生成一条查对象方法表的指令：看对象的实际类型，找到 override 的那一份。这叫运行时派发，像盖楼加层：父类是底下几层，子类往上接；电梯按你实际住哪层停，不按门牌上的名字停。变量声明成 Animal、实际对象是 Dog，调用 Speak 走的是 Dog 的版本；方法没标 virtual，地址在编译期定死，看声明类型。` },
        { t: `p`, text: `抽象类是不能实例化的半成品：它可以把方法声明成 abstract 逼子类实现，也可以自己带实现让子类复用。sealed 把继承链封口：sealed class 不能再被继承，sealed override 封住某一个方法。构造顺序是父类字段初始化、父类构造、子类字段初始化、子类构造，所以父类构造里调用虚方法时，子类字段还是默认值。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `一个 Animal 数组装猫狗鸟，循环调用同一个方法，各自出声。`,
          `父类写好公共流程，子类只填其中一步，重复代码收进基类。`,
          `抽象类定义必须实现的成员，编译器逼着每个子类补齐。`,
          `用 sealed 封住核心类，防止别人继承后改掉关键行为。`
        ]},
        { t: `h2`, text: `演示：同一声调用，两种派发` },
        { t: `p`, text: `下面三个类型：Animal 的 Speak 是 virtual，Dog 用 override，Cat 用 new 隐藏。把它们放进同一个 Animal 数组，逐个调用。` },
        { t: `code`, lang: `csharp`, code: `var list = new Animal[] { new Dog(), new Cat() };\nforeach (var a in list) Console.WriteLine(a.Speak());\n\npublic class Animal { public virtual string Speak() => "叫声"; }\npublic class Dog : Animal { public override string Speak() => "汪"; }\npublic class Cat : Animal { public new string Speak() => "呼噜"; }` },
        { t: `p`, text: `预期输出两行：汪、叫声。这不是编译器挑错，而是 new 的含义：Cat 另起了一个同名方法，父类那份还在，通过父类引用调用仍然走父类。把 new 换成 override，第二行才会变成 呼噜。本机无 .NET 运行时，输出按派发规则推得。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 290"><rect x="16" y="16" width="608" height="258" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">父类引用只认父类那个方法槽</text><rect x="26" y="76" width="132" height="80" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="92" y="102" font-size="15" text-anchor="middle" fill="#1a2233">a : Animal</text><text x="92" y="128" font-size="14" text-anchor="middle" fill="#5c6a80">声明类型</text><path d="M162 116H206" stroke="#2456b8" stroke-width="3"/><polygon points="210,116 200,110 200,122" fill="#2456b8"/><rect x="210" y="64" width="196" height="118" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="308" y="90" font-size="15" text-anchor="middle" fill="#1a2233">Cat 对象</text><text x="308" y="116" font-size="14" text-anchor="middle" fill="#5c6a80">Animal 的字段</text><text x="308" y="142" font-size="14" text-anchor="middle" fill="#5c6a80">Cat 自己的字段</text><text x="308" y="168" font-size="14" text-anchor="middle" fill="#5c6a80">→ 方法表</text><path d="M410 116H446" stroke="#2456b8" stroke-width="3"/><polygon points="450,116 440,110 440,122" fill="#2456b8"/><rect x="450" y="64" width="166" height="118" rx="11" fill="#2456b8"/><text x="533" y="90" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">Cat 方法表</text><text x="533" y="116" font-size="14" text-anchor="middle" fill="#dce7f8">Speak 槽</text><text x="533" y="142" font-size="14" text-anchor="middle" fill="#dce7f8">Animal.Speak</text><text x="533" y="168" font-size="14" text-anchor="middle" fill="#dce7f8">new 另开一个</text><text x="320" y="220" font-size="14" text-anchor="middle" fill="#5c6a80">override 占同一个槽，new 在旁边另开一个槽</text><text x="320" y="246" font-size="14" text-anchor="middle" fill="#8a4308">父类引用走不到 new 出来的方法</text><text x="320" y="272" font-size="14" text-anchor="middle" fill="#5c6a80">把 new 改成 override，第二行才会变</text></svg>`, caption: `对象里的方法表决定调哪一份实现，声明类型只决定从哪个槽进去。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `父类构造里调用虚方法：子类字段还没初始化，读到 0 或 null，表现为明明赋过值却还是默认值。`,
          `用 new 隐藏却以为实现了多态：父类引用调用仍走父类，输出和预期不符，编译器只给 CS0108 警告。`,
          `override 了父类没标 virtual 的方法：报 CS0506，说不能重写非虚成员。`,
          `抽象成员放在非抽象类里：报 CS0513；类要一起标 abstract。`,
          `以为 C# 能多重继承：一个类只能有一个基类，多出来的能力要用接口补，后面单独一课讲。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写 Shape 抽象类，带 Area 抽象方法与 Name 虚属性，派生 Circle 与 Rectangle 各自重写。`,
          `把子类装进 Shape 数组循环打印面积，验证调用派发到子类。`,
          `把某个 override 改成 new，重跑同一段，记录输出差在哪一行。`,
          `写一个 sealed 类，再试着继承它，把编译错误原文抄下来。`,
          `在父类与子类构造函数各打一行日志，验证构造顺序。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：对象先父后子排布，虚方法按实际类型派发，new 只是另挂一块招牌。` }
      ]
    },
    {
      id: `csm04`,
      title: `第 4 课 · 接口：行为的契约`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把接口当契约用，分清隐式实现、显式实现与默认实现，知道接口变量调用时到底走哪份代码。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `接口只写有什么方法、什么属性、什么事件，不写实例字段，也不规定怎么实现。一个类可以实现多个接口，于是「是什么」只能有一个（基类），「能做什么」可以有很多（接口）。调用方把变量声明成接口类型，只依赖签名，换实现不用改调用处。接口像插座标准：吹风机只认两孔 220V 这个形状，不关心墙后接的是火电还是太阳能；显式实现像把专用插头藏进柜子，只有拿标准插头（接口引用）才够得着。` },
        { t: `p`, text: `实现分两种。隐式实现就是写一个签名相同的 public 方法，通过类引用和接口引用都能调。显式实现写成 void ILogger.Log()，方法没有 public，只能通过接口引用调；好处是两个接口有同名方法时不打架，也能把实现藏起来。C# 8 起接口可以带默认实现：方法在接口里写好方法体，类不实现也能用，但只能通过接口引用调到它。` },
        { t: `p`, text: `接口变量调用时，运行时会做接口映射：在对象的方法表里找到这个接口对应的那组入口，再转到实现方法。一个对象实现多个接口，就有多组入口，各指各的实现。接口不是基类，不能拿来共享字段；要共享状态还是得靠抽象类或组合。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个 IRepository 接口，内存实现与数据库实现随时替换。`,
          `一个类同时实现 IComparable 与 IFormattable，排序和格式化各走各的。`,
          `两个接口都有 Close 方法，用显式实现分开，调用方按接口选。`,
          `给接口加默认方法，老实现类不用改也能编译。`
        ]},
        { t: `h2`, text: `演示：同名方法用显式实现分开` },
        { t: `p`, text: `两个接口都有 Reset，类里显式实现两份，各做各的事；再用两个接口引用分别调用。` },
        { t: `code`, lang: `csharp`, code: `var b = new Both();\n((IClock)b).Reset();\n((ICounter)b).Reset();\n\npublic interface IClock { void Reset(); }\npublic interface ICounter { void Reset(); }\npublic class Both : IClock, ICounter\n{\n    void IClock.Reset() => Console.WriteLine("时钟归零");\n    void ICounter.Reset() => Console.WriteLine("计数归零");\n}` },
        { t: `p`, text: `预期输出两行：时钟归零、计数归零。直接写 b.Reset() 编译不过，因为显式实现没有作为 public 成员暴露在类上，必须转成接口引用；报错是 CS1061，说 Both 里没有 Reset。` },
        { t: `p`, text: `默认实现是另一条路：接口里直接写好方法体，类只补数据成员。` },
        { t: `code`, lang: `csharp`, code: `public interface IGreeter\n{\n    string Name { get; }\n    string Hello() => "你好，" + Name;\n}\npublic class Person : IGreeter\n{\n    public string Name { get; init; } = "";\n}` },
        { t: `p`, text: `Person 没有实现 Hello，但把 Person 转成 IGreeter 之后能调到接口里那份默认实现；直接用 Person 类型的变量调 Hello，同样报 CS1061。默认实现属于接口，不属于实现类，这条边界很多人第一次会踩。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一个对象，两组接口入口</text><rect x="100" y="64" width="170" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="185" y="90" font-size="15" text-anchor="middle" fill="#1a2233">IClock</text><text x="185" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">Reset()</text><rect x="370" y="64" width="170" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="455" y="90" font-size="15" text-anchor="middle" fill="#1a2233">ICounter</text><text x="455" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">Reset()</text><rect x="190" y="172" width="260" height="86" rx="11" fill="#2456b8"/><text x="320" y="200" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">Both 对象</text><text x="320" y="226" font-size="14" text-anchor="middle" fill="#dce7f8">IClock.Reset</text><text x="320" y="250" font-size="14" text-anchor="middle" fill="#dce7f8">ICounter.Reset</text><path d="M240 168L190 132" stroke="#8a4308" stroke-width="2.5"/><polygon points="186,129 196,132 190,142" fill="#8a4308"/><path d="M400 168L450 132" stroke="#8a4308" stroke-width="2.5"/><polygon points="454,129 444,132 450,142" fill="#8a4308"/><text x="320" y="284" font-size="14" text-anchor="middle" fill="#8a4308">类引用看不到 Reset，必须先转成接口引用</text></svg>`, caption: `显式实现给每个接口一套入口，调用走哪套由接口引用决定。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `显式实现后直接用类引用调用：报 CS1061，说类里没有这个成员；转成接口引用才行。`,
          `接口默认方法用类引用调：同样 CS1061，默认实现只挂在接口上。`,
          `以为接口能放实例字段共享状态：接口不能有实例字段，要状态就用抽象类或组合。`,
          `接口里加成员，所有实现类一起红：老代码要么补实现，要么给一个默认实现。`,
          `两个接口方法同名却写成隐式实现：一个方法同时满足两边，语义容易混，编译器不一定报错。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `定义 IShape 接口（Area、Name），写两个实现，用 List<IShape> 循环打印。`,
          `写两个接口都有 Save 方法，用显式实现区分，再用接口引用各调一次。`,
          `给接口加一个带默认实现的方法，分别用接口引用和类引用调用，记录哪次编译不过。`,
          `把某个实现类换成另一个实现，调用处一行不改，验证替换成本。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：接口是能做什么的契约，显式实现把同一名字拆成两副面孔，调用走接口引用。` }
      ]
    },
    {
      id: `csm05`,
      title: `第 5 课 · 泛型：容器与约束`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：会写泛型类与泛型方法，用 where 约束拿到能用的操作，并分清协变、逆变与不变各允许什么赋值。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `泛型是把类型当参数。写 class Box<T> 时，T 在编译期只是占位；运行时 CLR 对引用类型只生成一份代码，值类型各生成一份专用代码，所以 List<int> 里的 int 不会被装箱。泛型像模具：换面团压出不同饼干；引用类型共用一套，值类型各开一套，省掉装盒再拆盒的装箱与拆箱。` },
        { t: `p`, text: `约束 where T : ... 决定你在泛型体里能对 T 做什么。不加约束时 T 当 object 用，只能调 ToString、Equals；加了 IComparable<T> 才能比大小；加了 new() 才能 new T()。约束不是限制调用方，而是给函数体争取操作权限。多个约束按顺序写：class 或 struct 在最前，new() 在最后。` },
        { t: `p`, text: `变体讲的是泛型接口之间能不能换。IEnumerable<out T> 是协变：狗的可枚举可以当动物的可枚举用，因为只往外读。IComparer<in T> 是逆变：能比较动物的比较器，当然能比较狗。List<T> 既读又写，两个方向都危险，所以不变；变体只对引用类型成立。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写 Repository<T>，增删查共用一套代码，换实体不用重写。`,
          `用泛型方法把任意两个值打包成 Pair 返回。`,
          `给方法加 IComparable 约束，写一个通用的 Max。`,
          `用协变把 List<Dog> 当 IEnumerable<Animal> 传给打印函数。`
        ]},
        { t: `h2`, text: `演示：约束决定能做什么` },
        { t: `p`, text: `没有约束时，对 T 调 CompareTo 编译不过；加上 where T : IComparable<T> 才放行。下面这个局部函数对任何可比较类型都成立。` },
        { t: `code`, lang: `csharp`, code: `T Max<T>(T a, T b) where T : IComparable<T> => a.CompareTo(b) >= 0 ? a : b;\nConsole.WriteLine(Max(3, 8));\nConsole.WriteLine(Max("apple", "pear"));\n// 预期输出 8 与 pear` },
        { t: `p`, text: `把约束去掉，CompareTo 那一行就报 CS1061，因为 T 被当成 object。本机无运行时，输出按比较规则推得。` },
        { t: `p`, text: `第二个例子看协变：狗的序列赋给动物的序列能通过，换成 List 就不行。` },
        { t: `code`, lang: `csharp`, code: `IEnumerable<Dog> dogs = new List<Dog> { new Dog() };\nIEnumerable<Animal> animals = dogs;\nforeach (var a in animals) a.Speak();\n\npublic class Animal { public virtual void Speak() => Console.WriteLine("动物"); }\npublic class Dog : Animal { public override void Speak() => Console.WriteLine("狗"); }` },
        { t: `p`, text: `这段能通过编译，因为 IEnumerable<out T> 是协变；如果把第二行写成 List<Animal> animals = dogs; 就报 CS0266，因为 List<T> 不变。这条差别解释了为什么方法参数宁可写 IEnumerable<T>：它能接更多实参。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">协变往外读，逆变往里写，不变两头都占</text><rect x="28" y="64" width="276" height="112" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="166" y="88" font-size="15" text-anchor="middle" fill="#1a2233">协变 out：只出不进</text><text x="166" y="116" font-size="14" text-anchor="middle" fill="#5c6a80">Dog 的序列</text><text x="166" y="142" font-size="14" text-anchor="middle" fill="#5c6a80">可当动物序列用</text><rect x="336" y="64" width="276" height="112" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="474" y="88" font-size="15" text-anchor="middle" fill="#1a2233">逆变 in：只进不出</text><text x="474" y="116" font-size="14" text-anchor="middle" fill="#5c6a80">能比较动物</text><text x="474" y="142" font-size="14" text-anchor="middle" fill="#5c6a80">也能比较狗</text><rect x="96" y="200" width="448" height="64" rx="11" fill="#8a4308"/><text x="320" y="226" font-size="14" text-anchor="middle" fill="#ffffff">List 既读又写，两个方向都不允许</text><text x="320" y="250" font-size="14" text-anchor="middle" fill="#f6e2cf">List 赋给 List 的另一形态报 CS0266</text><text x="320" y="284" font-size="14" text-anchor="middle" fill="#5c6a80">协变与逆变只对引用类型成立</text></svg>`, caption: `只读的容器能协变，只写的比较器能逆变，读写都占的 List 不变。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `new T() 没加 new() 约束：报 CS0304，说 T 必须有公共无参构造。`,
          `协变接口里把 T 放进参数位置：报 CS1961，变体无效。`,
          `把 List<Dog> 赋给 List<Animal>：报 CS0266，List 不变，要换成 IEnumerable。`,
          `以为泛型对值类型也会装箱：专用代码不会装箱，混进 object 或非泛型接口才会。`,
          `约束顺序写反，把 new() 放最前：报 CS0401，编译器直接拒绝。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写泛型 Pair<TFirst, TSecond>，带 Deconstruct 与 ToString。`,
          `写 Repository<T> where T : IEntity，实现 Add、GetById、All 三个方法。`,
          `写泛型方法 CountIf<T>(IEnumerable<T>, Func<T, bool>)，统计偶数个数。`,
          `把 List<Dog> 通过协变传给接受 IEnumerable<Animal> 的方法，再用 List 直接赋值，记录报错。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：约束决定函数体里能对 T 做什么，变体决定泛型接口之间能不能换。` }
      ]
    },
    {
      id: `csm06`,
      title: `第 6 课 · LINQ：把查询写成链`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用 Where、Select、GroupBy 把查询写成链，弄清延迟执行什么时候真正跑，以及为什么同一条查询会跑两遍。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `LINQ 的方法都是扩展方法，定义在 Enumerable 上，作用于 IEnumerable<T>。Where 接收一个条件函数，Select 接收一个投影函数；它们不立刻遍历，只是返回一个包装好的迭代器对象，记住源是谁、条件是什么。真正开始跑，是 foreach、ToList、Count、First 这些要结果的操作去调 MoveNext 的时候。` },
        { t: `p`, text: `这叫延迟执行。好处是链可以任意接，只有最后一个消费者付一次遍历的钱；坏处是同一条查询枚举两次就跑两遍，源数据变了结果也跟着变。查询里如果带副作用（打日志、调接口），副作用的次数等于枚举次数，不是写查询的次数。像接水管：Where 与 Select 是一节节管子和滤网，接的时候一滴水不出；拧开龙头（foreach、ToList）水才流，每拧一次就重新流一遍。` },
        { t: `p`, text: `GroupBy 返回一组分组，每个分组自己带 Key；它要先把源跑完才能分，不是流式的。查询语法 from x in xs where ... select ... 和链式写法编译后是同一串方法调用，选哪个只看可读性。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `从订单列表里筛出本月、金额过百的，投影成只带单号的形状。`,
          `按城市分组统计每组的订单数与总额。`,
          `写一个通用过滤方法，把条件做成参数传进去。`,
          `把内存里的查询换成数据库查询，同一套写法不用改，后面讲 EF Core 那课展开。`
        ]},
        { t: `h2`, text: `演示：同一条查询，跑了几次` },
        { t: `p`, text: `先看延迟执行：声明查询之后、枚举之前，往源列表里加一项，结果会包含新加的那项。` },
        { t: `code`, lang: `csharp`, code: `var nums = new List<int> { 1, 2, 3, 4 };\nvar query = nums.Where(n => n % 2 == 0).Select(n => n * 10);\nnums.Add(6);\nforeach (var n in query) Console.WriteLine(n);\n// 预期输出 20 40 60` },
        { t: `p`, text: `预期输出 20、40、60，而不是 20、40。query 只是接好的管道，Add 发生在枚举之前，所以新元素也被滤到。把 foreach 换成先 query.Count() 再 foreach，整条链会跑两遍；条件里如果带打印，你会看到两轮输出。` },
        { t: `p`, text: `第二个例子按城市分组求和：` },
        { t: `code`, lang: `csharp`, code: `var orders = new[]\n{\n    new { Id = "A1", City = "成都", Amount = 120m },\n    new { Id = "A2", City = "成都", Amount = 80m },\n    new { Id = "A3", City = "西安", Amount = 200m },\n};\nforeach (var g in orders.GroupBy(o => o.City))\n    Console.WriteLine(g.Key + " " + g.Count() + " " + g.Sum(o => o.Amount));` },
        { t: `p`, text: `预期输出两行：成都 2 200、西安 1 200。Key 是分组键，分组本身还能继续 Count 与 Sum。注意它把源整个跑完才出结果，源换成数据库时，这一次会变成一条带 GROUP BY 的 SQL。本机无 .NET 运行时，输出按聚合规则推得。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 260"><rect x="16" y="16" width="608" height="228" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">接管道时不执行，枚举才放水</text><rect x="24" y="86" width="112" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="80" y="112" font-size="15" text-anchor="middle" fill="#1a2233">源 nums</text><text x="80" y="136" font-size="14" text-anchor="middle" fill="#5c6a80">随时会变</text><rect x="164" y="86" width="132" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="230" y="112" font-size="15" text-anchor="middle" fill="#1a2233">Where</text><text x="230" y="136" font-size="14" text-anchor="middle" fill="#5c6a80">只是接上</text><rect x="324" y="86" width="124" height="64" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="386" y="112" font-size="15" text-anchor="middle" fill="#1a2233">Select</text><text x="386" y="136" font-size="14" text-anchor="middle" fill="#5c6a80">只是接上</text><rect x="476" y="86" width="140" height="64" rx="11" fill="#2456b8"/><text x="546" y="112" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">foreach</text><text x="546" y="136" font-size="14" text-anchor="middle" fill="#dce7f8">拧开龙头</text><path d="M136 118H160" stroke="#2456b8" stroke-width="3"/><polygon points="164,118 154,112 154,124" fill="#2456b8"/><path d="M296 118H320" stroke="#2456b8" stroke-width="3"/><polygon points="324,118 314,112 314,124" fill="#2456b8"/><path d="M448 118H472" stroke="#2456b8" stroke-width="3"/><polygon points="476,118 466,112 466,124" fill="#2456b8"/><text x="230" y="176" font-size="14" text-anchor="middle" fill="#5c6a80">n % 2 == 0</text><text x="386" y="176" font-size="14" text-anchor="middle" fill="#5c6a80">n * 10</text><text x="320" y="212" font-size="14" text-anchor="middle" fill="#8a4308">每枚举一次，整条链从头再跑一遍</text></svg>`, caption: `查询对象只记规则，结果在枚举那一刻才算出来。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为查询已经执行：在循环里反复枚举同一条查询，数据库被打了 N 次，就是常说的 N 加 1 问题。`,
          `在 for 循环里创建 lambda 捕获循环变量：所有委托读同一个 i，结果全一样；要在循环体内复制一份局部变量。`,
          `查询里带副作用，枚举两次副作用也跑两次，日志出现两遍。`,
          `先 ToList 再 Where：过滤跑到内存里，数据库那边把整表拉回来了。`,
          `自定义方法放进 Where：EF Core 翻译不了，抛 InvalidOperationException，说表达式无法翻译。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `用 Where 与 Select 从十笔订单里筛出金额大于 100 的，投影成带单号与金额的匿名对象。`,
          `声明一条查询但不立刻枚举，修改源列表后再枚举，记录结果并解释。`,
          `用 GroupBy 按城市统计每组的订单数与总额。`,
          `写一个 for 循环生成三个 lambda，打印捕获的 i，说明为什么都是同一个值，再改成局部变量修好。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：查询只是接管子，枚举才放水；每枚举一次，整条链重跑一遍。` }
      ]
    }
  ]
};
