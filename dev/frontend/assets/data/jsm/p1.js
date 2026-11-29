/* 喵站 · JavaScript 掌握 正文分部 p1：第 1–6 课
 *
 * 导出 window.MIAO_JSM_P1 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 本机没有 node，只做了结构与逻辑自查。 */
window.MIAO_JSM_P1 = {
  chapters: [
    {
      id: `jsm01`,
      title: `第 1 课 · 作用域：变量住在哪`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把全局、函数、块级这三层作用域说清，知道 var、let、const 分别把变量放在哪一页，什么时候还能翻到它。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `JS 的变量不是散放的，每个名字都写在一个叫环境记录的本子上。代码进入一个新函数，或者进入一对花括号，引擎就翻开新的一页，把这一层声明的名字记上去。查一个名字时，先从当前这页找，找不到翻上一页，一直翻到全局那一页。` },
        { t: `p`, text: `可以想成一摞贴着标签的抽屉：手上这层没有钥匙，就往下层翻，翻到最底下还没有，才报 ReferenceError。抽屉层数是写代码时定好的，跟谁调用无关，这就是词法作用域。` },
        { t: `p`, text: `var 和 let、const 的差别不在能不能改，而在写进哪一页。var 无视花括号，只认函数边界：在 if 里写的 var，名字会被记到整个函数那一页。let 与 const 认块，花括号一结束，那一页就作废，名字再也翻不到。` },
        { t: `p`, text: `还有一个提升的细节。var 的名字在执行前就被写上，值是 undefined，所以在声明之前读它不报错，只拿到 undefined；let 与 const 的名字也会被提前登记，但执行到声明那一行之前处于暂时性死区，读它会报 Cannot access before initialization。一个安静地给 undefined，一个当场响。const 锁的是绑定不是内容，对象的属性照样能改。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `在循环里用 let 声明计数变量，每轮一份，回调捕获的就是那一轮的值。`,
          `把中间变量藏在模块作用域里，只导出想给外面的几个函数。`,
          `用 const 声明配置对象，杜绝被整体替换，同时允许逐项改字段。`,
          `在块里临时声明一个变量，块一结束名字自动消失，不会和后面的变量打架。`
        ]},
        { t: `h2`, text: `演示 1 · var 漏出花括号` },
        { t: `p`, text: `这段在验证 var 会漏出块。a 用 var 写在 if 里，出了 if 还在，能打印 1；b 用 let 写在同一个 if 里，出了那一块名字就不存在，typeof 一个不存在的名字返回字符串 undefined，而不是报错。` },
        { t: `code`, lang: `javascript`, code: `function demo() {\n  if (true) {\n    var a = 1;\n    let b = 2;\n  }\n  console.log(a);\n  console.log(typeof b);\n}\ndemo();` },
        { t: `p`, text: `把第二行改成 console.log(b)，就会看到 ReferenceError: b is not defined：同一个花括号里，var 记在函数那页，let 记在块那页，一出门就分家。` },
        { t: `h2`, text: `演示 2 · 循环里每轮一份` },
        { t: `p`, text: `这段在验证 let 在循环里每轮开新的一页。三个箭头函数各记自己那轮的 i，输出 0 1 2。` },
        { t: `code`, lang: `javascript`, code: `const fns = [];\nfor (let i = 0; i < 3; i++) {\n  fns.push(() => i);\n}\nconsole.log(fns.map((f) => f()));` },
        { t: `p`, text: `把 let 换成 var，三个函数记的是同一个名字，循环结束它是 3，输出就成了 3 3 3。这条差别正好是后面单独一课讲闭包的入口。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">查名字：从当前这一页往外翻</text><rect x="40" y="80" width="160" height="76" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="120" y="104" font-size="15" text-anchor="middle" fill="#1a2233">块级这一页</text><text x="120" y="126" font-size="14" text-anchor="middle" fill="#5c6a80">let b 写在这</text><text x="120" y="146" font-size="14" text-anchor="middle" fill="#5c6a80">块一结束就撕掉</text><path d="M204 118H268" stroke="#2456b8" stroke-width="3"/><polygon points="272,118 262,112 262,124" fill="#2456b8"/><text x="238" y="104" font-size="14" text-anchor="middle" fill="#2456b8">没有</text><rect x="276" y="80" width="160" height="76" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="356" y="104" font-size="15" text-anchor="middle" fill="#1a2233">函数这一页</text><text x="356" y="126" font-size="14" text-anchor="middle" fill="#5c6a80">var a 记在这</text><text x="356" y="146" font-size="14" text-anchor="middle" fill="#5c6a80">无视花括号</text><path d="M440 118H504" stroke="#2456b8" stroke-width="3"/><polygon points="508,118 498,112 498,124" fill="#2456b8"/><text x="474" y="104" font-size="14" text-anchor="middle" fill="#2456b8">还没有</text><rect x="512" y="80" width="96" height="76" rx="11" fill="#2456b8"/><text x="560" y="106" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">全局</text><text x="560" y="130" font-size="14" text-anchor="middle" fill="#dce7f8">最后一页</text><text x="320" y="200" font-size="14" text-anchor="middle" fill="#5c6a80">翻到全局这一页仍然没有，才报 ReferenceError</text><text x="320" y="230" font-size="14" text-anchor="middle" fill="#8a4308">var 只认函数边界；let 与 const 认花括号</text></svg>`, caption: `读名字永远从里往外翻；var 与 let 的差别就是写进了哪一页。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `在 if 里写 var，出了块还能读到，排查时容易怀疑别的库。`,
          `在 let 声明之前读变量，报 ReferenceError: Cannot access before initialization，根因是暂时性死区，不是没定义。`,
          `用 const 声明对象后整体重新赋值，报 Assignment to constant variable；改字段却是允许的。`,
          `以为函数内的变量外面看不到，忘了它还能被闭包带出去。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `用 var 和 let 各写一遍计数循环，注册三个回调，打印结果并解释差异。`,
          `在 let 声明之前读一次变量，抄下报错原文，再改成声明之后读。`,
          `写一个模块，内部放三个变量，只暴露其中一个函数，验证外面访问另外两个的结果。`,
          `用 const 声明一个配置对象，先改一个字段，再整体替换，分别记录发生了什么。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：变量住在它被写下的那一页；var 只认函数边界，let 与 const 认花括号，查名字从里往外翻。` }
      ]
    },
    {
      id: `jsm02`,
      title: `第 2 课 · 闭包：函数记住的环境`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看清闭包是函数带着它出生时的那一页环境走，会用它做计数器和私有状态，也知道循环里为什么会一起变成最后一个值。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `函数不是一段孤立的代码，它在被创建的那一刻会记下自己当时所在的那一页环境。之后不管被带到哪里调用，它查变量都回那一页翻，而不是看调用它的地方在哪。函数加上它记住的那一页，合起来就叫闭包。` },
        { t: `p`, text: `打个比方：函数像一个随身带着旧家钥匙的人。你把它寄到另一个模块、塞进数组、交给定时器，它一要找东西还是回老屋那间房翻，不会用你现在住处的柜子。所以词法作用域四个字的重心在词法：代码写在哪，它就认哪。` },
        { t: `p`, text: `为什么那一页不会消失？因为还有人引用。外层函数早就 return 了，可内层函数还活着，引擎就不敢把那一页回收，这叫被闭包保住。反过来，没有任何函数引用它，执行完就释放。内存里哪些东西留着，看的就是这条引用关系。` },
        { t: `p`, text: `循环里的老问题也归这条规则管：var 只有一页，三个回调共用同一个 i；let 每一轮开新的一页，三个回调各记各的。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个计数器，外面只能调加一，读不到也改不了内部那个数字。`,
          `第一次读配置后把结果留在闭包里，之后直接返回缓存，不再读盘。`,
          `给列表每一行绑事件时，把那一行的 id 封进去，不用回头看 DOM 上是谁。`,
          `实现 once：包装一个函数，保证它只真正执行一次，重复调用直接返回第一次的结果。`
        ]},
        { t: `h2`, text: `演示 1 · 计数器与私有状态` },
        { t: `p`, text: `这段在验证私有状态。n 不在任何可以直接访问的位置，只有 inc 和 get 认识它；想改只能走 inc。外面拿到的是一个对象，但对象里没有 n 这个键。` },
        { t: `code`, lang: `javascript`, code: `function makeCounter() {\n  let n = 0;\n  return {\n    inc: () => ++n,\n    get: () => n\n  };\n}\nconst c = makeCounter();\nc.inc();\nc.inc();\nconsole.log(c.get(), c.inc());` },
        { t: `p`, text: `输出 2 3。后面单独一课讲 class 时会看到井号私有字段，那是语言后来给的正式写法，作用与这个手搓版本一样，只是它把数据放在实例的内部槽里，而不是放在一页闭包环境里。` },
        { t: `h2`, text: `演示 2 · 循环里的共享` },
        { t: `p`, text: `这段在验证 var 在循环里的共享。三个函数记的是同一个 i，等它们被调用时循环早跑完了，所以全是 3。` },
        { t: `code`, lang: `javascript`, code: `function make() {\n  const out = [];\n  for (var i = 0; i < 3; i++) {\n    out.push(function () { return i; });\n  }\n  return out;\n}\nconsole.log(make().map(function (f) { return f(); }));` },
        { t: `p`, text: `把 var 换成 let 就得到 0 1 2。另一种老写法是立刻套一层函数，把当前 i 当参数传进去，等于手动给每一轮开一页，效果相同。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">闭包 = 函数 + 它出生时的那一页</text><rect x="40" y="76" width="220" height="130" rx="12" fill="#ffffff" stroke="#2456b8" stroke-width="2.5"/><text x="150" y="102" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">makeCounter 的那一页</text><text x="150" y="128" font-size="14" text-anchor="middle" fill="#5c6a80">n = 0 写在里面</text><text x="150" y="152" font-size="14" text-anchor="middle" fill="#5c6a80">外层函数已经 return</text><text x="150" y="176" font-size="14" text-anchor="middle" fill="#8a4308">还有人引用，所以不回收</text><rect x="340" y="84" width="140" height="46" rx="10" fill="#2456b8"/><text x="410" y="112" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">inc 函数</text><rect x="340" y="152" width="140" height="46" rx="10" fill="#2456b8"/><text x="410" y="180" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">get 函数</text><path d="M336 107H264" stroke="#2456b8" stroke-width="3"/><polygon points="260,107 270,101 270,113" fill="#2456b8"/><path d="M336 175H264" stroke="#2456b8" stroke-width="3"/><polygon points="260,175 270,169 270,181" fill="#2456b8"/><text x="300" y="96" font-size="14" text-anchor="middle" fill="#2456b8">读写 n</text><text x="300" y="164" font-size="14" text-anchor="middle" fill="#2456b8">读 n</text><text x="320" y="240" font-size="14" text-anchor="middle" fill="#5c6a80">没有任何函数再引用那一页时，它才会被释放</text></svg>`, caption: `函数被带走，环境跟着走；那一页留不留，只看还有没有人引用。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为函数一结束环境就没了。只要内层函数还被外部引用，那一页就一直占着内存，往里塞大对象就是泄漏。`,
          `循环里用 var 注册回调，全部拿到最后一个值，还以为是异步执行顺序的锅。`,
          `多个实例共用外层变量：写在工厂函数外面的变量所有实例共用一份，写在里面才是每个实例一份。`,
          `用闭包做缓存却不设上限，跑一天内存一直涨，最后页面变卡。`,
          `在控制台打印函数只看到源码，看不到它记的那一页；要查值就在函数里打点。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 once 包装，验证第二次调用直接返回第一次的结果，原函数不再执行。`,
          `写 makeAdder(x)，返回一个把入参加上 x 的函数，造两个实例验证互不影响。`,
          `把演示 2 改成 let 版和立即执行函数版，三种写法各跑一遍，对比输出。`,
          `写一个带容量上限的缓存函数，满了先丢最早的一条，并说明上限为什么必须写死。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：闭包就是函数带着出生时那一页走；那一页留不留，看还有没有人引用它。` }
      ]
    },
    {
      id: `jsm03`,
      title: `第 3 课 · 原型：原型委托`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：弄明白读一个属性时为什么会沿一条链往上找，prototype 与 __proto__ 各指什么，以及改原型为什么会同时影响所有实例。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `JS 的每个对象都是一张键值表，表外还藏着一个内部指针，指向另一个对象，那个对象就是它的原型。读 obj.x 时先在自己的表里找，找不到就顺着指针去原型那张表找，还找不到继续往上，直到 null。这条路径就是原型链。` },
        { t: `p`, text: `比方：对象是公司里的员工，原型是它的直属上级。员工手上没有这份文件，就去问上级，上级没有就问上级的上级，问到顶层没人可问，才回一句没有这个属性。注意是问，不是复印：上级后来改了文件，员工下次再问拿到的就是新的。` },
        { t: `p`, text: `两个名字要分清。构造函数的 prototype 是给 new 用的：将来造出来的实例，原型就是它。实例身上的 __proto__ 才是指针本身。函数.prototype 自己也是个普通对象，它的原型是 Object.prototype，所以 new 出来的对象能调 toString。` },
        { t: `p`, text: `查找只对读生效，读到就停。赋值 obj.x = 1 不会往上找，它直接在 obj 自己的表里新建一条。明白这一条，就明白为什么方法放原型、数据放实例：方法大家共用一份，数据各存各的。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `一百个实例共用一个方法，不必每个对象复制一份函数，省内存也省创建时间。`,
          `用 instanceof 判断一个对象是不是某构造函数造出来的，它做的就是沿链往上找。`,
          `用 Object.create(null) 造一个没有原型的纯字典，避开 toString 这类名字打架。`,
          `给已有对象临时挂一个原型，试出链上属性的可枚举性差异。`
        ]},
        { t: `h2`, text: `演示 1 · 沿链读属性` },
        { t: `p`, text: `这段在验证沿链查找。user 自己只有 name，greet 是从 base 那张表找到的；调用时 this 仍然指向 user，所以能拼出名字。` },
        { t: `code`, lang: `javascript`, code: `const base = { greet() { return "hi " + this.name; } };\nconst user = Object.create(base);\nuser.name = "小北";\nconsole.log(user.greet());\nconsole.log(Object.getPrototypeOf(user) === base);` },
        { t: `p`, text: `输出 hi 小北 和 true。最后一行确认 user 的原型就是 base 本身，不是它的副本；改 base.greet，user 下次调用立刻拿到新版本。` },
        { t: `h2`, text: `演示 2 · 构造函数的 prototype` },
        { t: `p`, text: `这段在验证构造函数那一套。speak 挂在 Dog.prototype 上，d 自己没有这个属性。` },
        { t: `code`, lang: `javascript`, code: `function Dog(name) { this.name = name; }\nDog.prototype.speak = function () { return this.name + " 汪"; };\nconst d = new Dog("豆豆");\nconsole.log(d.speak());\nconsole.log(d.hasOwnProperty("speak"));` },
        { t: `p`, text: `输出 豆豆 汪 和 false。用 for...in 遍历 d，会把原型上可枚举的 speak 也列出来，所以遍历对象时要配 hasOwnProperty 过滤，否则方法名也会进你的数据。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">读属性时沿箭头往上问，问到就停</text><rect x="30" y="86" width="150" height="76" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="105" y="110" font-size="15" text-anchor="middle" fill="#1a2233">实例 d</text><text x="105" y="132" font-size="14" text-anchor="middle" fill="#5c6a80">自己：name</text><text x="105" y="152" font-size="14" text-anchor="middle" fill="#5c6a80">没有 speak</text><rect x="218" y="86" width="160" height="76" rx="11" fill="#2456b8"/><text x="298" y="110" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">Dog.prototype</text><text x="298" y="132" font-size="14" text-anchor="middle" fill="#dce7f8">speak()</text><text x="298" y="152" font-size="14" text-anchor="middle" fill="#dce7f8">constructor</text><rect x="416" y="86" width="150" height="76" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="491" y="110" font-size="15" text-anchor="middle" fill="#1a2233">Object.prototype</text><text x="491" y="132" font-size="14" text-anchor="middle" fill="#5c6a80">toString()</text><text x="491" y="152" font-size="14" text-anchor="middle" fill="#5c6a80">hasOwnProperty()</text><text x="597" y="130" font-size="15" text-anchor="middle" fill="#5c6a80">null</text><path d="M184 124H214" stroke="#2456b8" stroke-width="3"/><polygon points="216,124 206,118 206,130" fill="#2456b8"/><path d="M382 124H412" stroke="#2456b8" stroke-width="3"/><polygon points="414,124 404,118 404,130" fill="#2456b8"/><path d="M570 124H584" stroke="#8a4308" stroke-width="3"/><polygon points="586,124 576,118 576,130" fill="#8a4308"/><text x="199" y="104" font-size="14" text-anchor="middle" fill="#2456b8">向上</text><text x="397" y="104" font-size="14" text-anchor="middle" fill="#2456b8">向上</text><text x="320" y="206" font-size="14" text-anchor="middle" fill="#5c6a80">读到就停，不再往下问；赋值只落在自己那一层</text><text x="320" y="236" font-size="14" text-anchor="middle" fill="#8a4308">fn.prototype 是给 new 用的，实例的 __proto__ 才是指针</text></svg>`, caption: `原型链是一条只读的查找路径，赋值不会沿着它往上写。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把 prototype 和 __proto__ 混为一谈，改了实例的 __proto__ 以为改了构造函数。`,
          `在原型上放数组或对象当默认值，所有实例共用同一份，一个 push 全部看见。`,
          `用 for...in 遍历普通对象，把原型上的方法也数进去，导出的数据多出几个键。`,
          `直接改内置原型，比如给 Array.prototype 加方法，和别的库撞名后极难排查。`,
          `用对象字面量整体覆盖 fn.prototype，忘了补回 constructor，后续判断全乱。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `手写 myInstanceof，沿原型链往上走，用数组、函数、普通对象各验一次。`,
          `用 Object.create 做两级继承，验证子对象能读到祖父那层的字段。`,
          `在原型上放一个数组，两个实例各 push 一次，把结果和原因写下来。`,
          `写一个 hasOwn 函数，只判断属性在不在对象自己身上，用它过滤一次 for...in。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：读属性沿原型链往上问，问到就停；方法放原型共用，数据放实例各存各的。` }
      ]
    },
    {
      id: `jsm04`,
      title: `第 4 课 · class：原型上的语法糖`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看清 class 就是原型那一套的写法升级，会写 constructor、extends、super，也知道井号私有字段和 static 各自落在哪。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `class 写出来的东西，和手写构造函数加原型是同一份运行时结构。类里的普通方法全部挂在 prototype 上，实例自己只拥有 constructor 里赋的那些字段。区别在几条硬规矩：class 不能当普通函数调用，不带 new 会报 TypeError；方法默认不可枚举；类体默认跑在严格模式里。` },
        { t: `p`, text: `比方：class 像一张印刷模板，new 是照模板压一份实物；prototype 上的方法是模板背面那份说明书，所有实物共用同一份。` },
        { t: `p`, text: `extends 干两件事：把子类 prototype 的原型接到父类 prototype 上，方法就继承下来了；同时让子类构造函数里的 super() 去调父类构造函数，把父类那份字段初始化跑一遍。规则很硬：子类构造函数想碰 this，必须先调 super()。` },
        { t: `p`, text: `井号私有字段是真私有，不是命名约定。它存在实例的一个语言内部槽里，外面写 obj.#count 直接是语法错误，只能通过类里定义的方法读写。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `用 class 写一个有状态的服务，字段私有，只暴露必要方法。`,
          `用 extends 抽一个基类放公共逻辑，子类只写不一样的几行。`,
          `用 static 放工厂方法或常量表，挂在类上而不是某个实例上。`
        ]},
        { t: `h2`, text: `演示 1 · 类体怎么分到原型` },        { t: `p`, text: `这段在验证类体和原型的对应关系。井号字段不出现在可枚举键里，Object.keys 拿到空数组；方法 inc 和取值器 value 都定义在 Counter.prototype 上。` },
        { t: `code`, lang: `javascript`, code: `class Counter {\n  #n = 0;\n  inc() { this.#n += 1; return this; }\n  get value() { return this.#n; }\n}\nconst c = new Counter();\nc.inc().inc();\nconsole.log(c.value, Object.keys(c));` },
        { t: `p`, text: `输出 2 和空数组。打印 Object.getOwnPropertyNames(Counter.prototype) 会看到 constructor、inc、value 三个名字，它们都不在实例自己身上。` },
        { t: `h2`, text: `演示 2 · extends 与 super` },
        { t: `p`, text: `这段在验证继承。super.speak() 调的是父类原型上那个方法，不是复制一份过来；构造函数里的 super(name) 必须排在给 this 赋值之前。` },
        { t: `code`, lang: `javascript`, code: `class Animal {\n  constructor(name) { this.name = name; }\n  speak() { return this.name + " 叫"; }\n}\nclass Cat extends Animal {\n  constructor(name) { super(name); this.kind = "猫"; }\n  speak() { return super.speak() + "：呼噜"; }\n}\nconsole.log(new Cat("团子").speak());` },
        { t: `p`, text: `输出 团子 叫：呼噜。子类只补自己那点差异，name 的初始化仍然由父类负责；把 super(name) 挪到 this.kind 后面，就会看到调用顺序报错。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">类体里的东西分三个去处</text><rect x="40" y="96" width="150" height="96" rx="11" fill="#2456b8"/><text x="115" y="124" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">class 类体</text><text x="115" y="148" font-size="14" text-anchor="middle" fill="#dce7f8">constructor</text><text x="115" y="170" font-size="14" text-anchor="middle" fill="#dce7f8">普通方法  static</text><rect x="300" y="60" width="280" height="46" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="440" y="88" font-size="14" text-anchor="middle" fill="#1a2233">constructor 里赋的字段 → 实例自己</text><rect x="300" y="122" width="280" height="46" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="440" y="150" font-size="14" text-anchor="middle" fill="#1a2233">普通方法 → prototype，所有实例共用</text><rect x="300" y="184" width="280" height="46" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="440" y="212" font-size="14" text-anchor="middle" fill="#8a4308">static 成员 → 类本身，实例上没有</text><path d="M194 118L294 84" stroke="#2456b8" stroke-width="2.5"/><polygon points="296,83 285,81 289,92" fill="#2456b8"/><path d="M194 144H294" stroke="#2456b8" stroke-width="2.5"/><polygon points="296,144 286,138 286,150" fill="#2456b8"/><path d="M194 170L294 206" stroke="#8a4308" stroke-width="2.5"/><polygon points="296,207 289,197 285,208" fill="#8a4308"/><text x="320" y="262" font-size="14" text-anchor="middle" fill="#5c6a80">extends 只是把两条链接起来，没有多出第四种东西</text></svg>`, caption: `字段进实例、方法进原型、static 进类本身；extends 接的是链，不是复制。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `子类构造函数里先用 this 再调 super，报 Must call super constructor in derived class before accessing this。`,
          `把 class 当普通函数调用，报 Class constructor cannot be invoked without new。`,
          `以为井号字段会被 JSON.stringify 带出去，其实它不在可枚举键里。`,
          `在原型方法里写箭头函数，this 绑到了定义处，拿不到实例。`,
          `覆盖父类方法忘了 super，父类那部分逻辑静默丢失。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `用 class 重写第 3 课的 Dog 例子，打印两种写法的 prototype，对比结构。`,
          `写一个 Account 类，余额用井号私有字段，存款取款都校验，取超额时抛错。`,
          `写一个 Shape 基类，area 方法抛未实现，两个子类各自实现，验证调用结果。`,
          `给类加一个 static create，从普通对象造实例，校验缺字段并提示。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：class 是原型那套写法的正经外壳；字段进实例，方法进原型，static 进类本身。` }
      ]
    },
    {
      id: `jsm05`,
      title: `第 5 课 · 回调：异步的第一步`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把回调是什么、为什么要用它、错误优先的约定怎么来的、回调地狱长什么样这四件事说清。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `JS 主线程一次只做一件事。读文件、发请求、等定时器这类要等外部世界的事，如果原地等，页面就卡住。于是把这些活交出去，先登记一句做完了叫我，然后继续往下跑。这句做完了叫我，就是一个作为参数传进去、稍后才被调用的函数，也就是回调。` },
        { t: `p`, text: `比方：去餐馆点菜，你把菜名交给服务员就回座位了，后面的代码接着跑；厨房做好了，服务员把菜端过来，这就是调用回调。你要是站在厨房门口等，那叫阻塞，整间店都被你堵住。` },
        { t: `p`, text: `回调的参数顺序有个行业约定：错误优先。第一个参数留给错误，第二个才是结果。成功时第一个传 null，失败时第一个传 Error 对象、第二个是 undefined。调用方只要写 if (err) 就能分清两条路，不用靠猜。` },
        { t: `p`, text: `回调真正的问题不是慢，是嵌套。一步依赖一步，下一步只能写在上一步的回调里，三层之后代码往右缩成金字塔，错误处理还要在每一层重复一遍。这就是回调地狱，也是后面单独一课要讲 Promise 的原因。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `读配置，读完再解析，解析完再启动服务，每一步都依赖上一步。`,
          `给按钮绑点击，点一次执行一段逻辑。`,
          `写一个定时任务，到点做一件事，不占着主线程。`,
          `封装一个接口给别人用，内部处理网络细节，对外只暴露一个回调参数。`
        ]},
        { t: `h2`, text: `演示 1 · 错误优先的形状` },
        { t: `p`, text: `这段在验证错误优先的调用形状。setTimeout 把活推到十毫秒后，主线程先跑完注册那几行；回调真被调用时两个参数一起给，第一个是 null 表示没出错。` },
        { t: `code`, lang: `javascript`, code: `function readUser(id, cb) {\n  setTimeout(() => {\n    if (!id) return cb(new Error("缺 id"));\n    cb(null, { id, name: "小北" });\n  }, 10);\n}\nreadUser(7, (err, user) => {\n  if (err) return console.log("失败：" + err.message);\n  console.log("拿到 " + user.name);\n});` },
        { t: `p`, text: `输出 拿到 小北。把第一行的 7 换成 0，就走失败分支，打印 失败：缺 id。调用方没有 try/catch，全靠第一个参数判断，这就是那个约定省下来的事。` },
        { t: `h2`, text: `演示 2 · 三层嵌套` },
        { t: `p`, text: `这段在验证嵌套的代价。三层已经要横着读，每加一步就再往右缩一层，错误判断还得每层写一遍。` },
        { t: `code`, lang: `javascript`, code: `function step(name, cb) {\n  setTimeout(() => cb(null, name + " 完成"), 10);\n}\nstep("登录", (e1, r1) => {\n  step("拉列表", (e2, r2) => {\n    step("渲染", (e3, r3) => {\n      console.log(r1, r2, r3);\n    });\n  });\n});` },
        { t: `p`, text: `输出 登录 完成 拉列表 完成 渲染 完成。某一层忘了 return，失败之后还会继续往下跑，而且第二层的回调根本没法把错误交给第一层，只能每层各写一套。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">登记回调，主线程接着走</text><rect x="40" y="70" width="160" height="56" rx="10" fill="#2456b8"/><text x="120" y="94" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">调 readUser</text><text x="120" y="114" font-size="14" text-anchor="middle" fill="#dce7f8">把回调交出去</text><rect x="250" y="70" width="160" height="56" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="330" y="94" font-size="15" text-anchor="middle" fill="#1a2233">继续跑后面的代码</text><text x="330" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">没有原地等</text><rect x="460" y="70" width="140" height="56" rx="10" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="530" y="94" font-size="15" text-anchor="middle" fill="#1a2233">主线程空闲</text><text x="530" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">可以接别的事</text><path d="M204 98H246" stroke="#2456b8" stroke-width="3"/><polygon points="248,98 238,92 238,104" fill="#2456b8"/><path d="M414 98H456" stroke="#2456b8" stroke-width="3"/><polygon points="458,98 448,92 448,104" fill="#2456b8"/><rect x="150" y="188" width="140" height="56" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="220" y="212" font-size="14" text-anchor="middle" fill="#1a2233">定时器到点</text><text x="220" y="232" font-size="14" text-anchor="middle" fill="#8a4308">宿主环境通知</text><rect x="360" y="188" width="170" height="56" rx="10" fill="#8a4308"/><text x="445" y="212" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">回调 (err, user)</text><text x="445" y="232" font-size="14" text-anchor="middle" fill="#f6e2cf">第一参数留错误</text><path d="M294 216H356" stroke="#8a4308" stroke-width="3"/><polygon points="358,216 348,210 348,222" fill="#8a4308"/><path d="M445 184V130" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="6 5"/><polygon points="445,128 439,140 451,140" fill="#8a4308"/></svg>`, caption: `回调是交给宿主的一句嘱托；成功传 null 当错误位，失败才填 Error。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `回调里抛出的异常没人接，直接冒到全局，主流程看着像什么都没发生。`,
          `失败分支忘了 return，处理完又接着跑成功分支。`,
          `回调被调用两次，比如超时和成功都触发，业务执行两遍。`,
          `同步回调和异步回调混着用，调用方以为已经完成，其实还没跑。`,
          `在循环里注册回调，没把当前值封进去，全部拿到最后一个。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 delay(ms, cb)，到点调用，连续排三次，记录打印顺序。`,
          `把演示 1 改成成功、失败两个回调参数的风格，比较两种写法的调用处。`,
          `用嵌套回调串行读三个数，数一数缩进有几层，再写出你打算怎么摊平。`,
          `给一个回调加上只允许调用一次的保护，用一个布尔量实现并测试重复调用。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：回调是把后续步骤交给未来的自己；错误放第一个参数是约定，嵌套是它天生的债。` }
      ]
    },
    {
      id: `jsm06`,
      title: `第 6 课 · Promise：状态与链式调用`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把 Promise 的三个状态、then 为什么能串成链、catch 与 finally 各自的分工讲透，并知道错误在链上会往哪走。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `Promise 是一个代表将来会有结果的盒子，只有三种状态：pending 等结果、fulfilled 成功、rejected 失败。状态一旦从 pending 变成后两者之一就锁死，不会再变。这个一次性是它比回调可靠的根本原因：不会成功一次又失败一次。` },
        { t: `p`, text: `比方：Promise 像餐厅给你的取餐号小票。拿到号那一刻菜还没好，你可以先去干别的；菜好了叫号，或者厨房说食材没了。小票本身不会变，变的是它代表的那件事。` },
        { t: `p`, text: `then 的关键是返回一个新 Promise，而不是改原来那个。所以 then 能一段段串下去，前一段 return 的值成为后一段的入参；如果返回的是另一个 Promise，链会等它完成再往下走。这条规则让摊平嵌套成立。` },
        { t: `p`, text: `错误沿链往下找最近的 catch。then 的回调里 throw，或者返回一个 rejected 的 Promise，都会让链跳到下一个 catch，中间的成功回调被跳过。finally 不接结果也不改结果，只用来收尾，比如关掉加载状态。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `封装一次网络请求，成功走 then，失败走 catch。`,
          `把依赖步骤写成链：读配置、连服务、拉数据，一步接一步。`,
          `用 finally 统一关掉加载状态，不管成功还是失败。`,
          `把回调风格的老接口包成 Promise，让它能接进链里。`
        ]},
        { t: `h2`, text: `演示 1 · then 返回的是新 Promise` },
        { t: `p`, text: `这段在验证链的传递。第一个 then 拿到 2 返回 6，第二个 then 拿到 6 返回字符串，第三个 then 负责打印。` },
        { t: `code`, lang: `javascript`, code: `const p = new Promise((resolve) => {\n  setTimeout(() => resolve(2), 10);\n});\np.then((v) => v * 3)\n .then((v) => "结果 " + v)\n .then((s) => console.log(s));` },
        { t: `p`, text: `输出 结果 6。每一步都是一个新 Promise，最初那个 p 从头到尾没变过；把中间某个 then 换成不 return，后一段拿到的就是 undefined。` },
        { t: `h2`, text: `演示 2 · 错误沿链往下跳` },
        { t: `p`, text: `这段在验证错误怎么走。第二步抛错，后面的成功回调被跳过，catch 接住之后链恢复成成功状态，finally 无论成败都跑。` },
        { t: `code`, lang: `javascript`, code: `Promise.resolve(1)\n  .then((v) => { throw new Error("第二步坏了"); })\n  .then((v) => console.log("不会到这里"))\n  .catch((e) => console.log("接住：" + e.message))\n  .finally(() => console.log("收尾"));` },
        { t: `p`, text: `输出 接住：第二步坏了 和 收尾。注意 catch 之后再接 then，拿到的是 catch 的返回值，不是原来那个错误；错误一旦被接住，链就回到成功轨道。另外记住执行器本身是同步跑的，then 的回调永远排在当前这段同步代码之后，这条规则后面单独一课讲事件循环时会推到所有任务上。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">三个状态，两条出口，改一次就锁死</text><rect x="40" y="120" width="150" height="60" rx="11" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="115" y="146" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">pending</text><text x="115" y="168" font-size="14" text-anchor="middle" fill="#5c6a80">等结果</text><rect x="390" y="70" width="190" height="60" rx="11" fill="#2456b8"/><text x="485" y="96" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">fulfilled</text><text x="485" y="118" font-size="14" text-anchor="middle" fill="#dce7f8">then 接住这个值</text><rect x="390" y="180" width="190" height="60" rx="11" fill="#8a4308"/><text x="485" y="206" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">rejected</text><text x="485" y="228" font-size="14" text-anchor="middle" fill="#f6e2cf">catch 接住这个错</text><path d="M194 138L384 106" stroke="#2456b8" stroke-width="3"/><polygon points="386,104 375,103 378,114" fill="#2456b8"/><path d="M194 164L384 208" stroke="#8a4308" stroke-width="3"/><polygon points="386,210 378,200 375,211" fill="#8a4308"/><text x="280" y="112" font-size="14" text-anchor="middle" fill="#2456b8">resolve(值)</text><text x="280" y="200" font-size="14" text-anchor="middle" fill="#8a4308">reject(错)</text><text x="115" y="212" font-size="14" text-anchor="middle" fill="#5c6a80">两条出口只走一条</text><text x="320" y="272" font-size="14" text-anchor="middle" fill="#5c6a80">finally 不接结果，只负责收尾，成功失败都会跑</text></svg>`, caption: `状态只能变一次；成功去找 catch 之外最近的 then，失败去找最近的 catch。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `then 里忘了 return，下一段拿到 undefined，还以为是接口没返回。`,
          `用 new Promise 再包一层已经返回 Promise 的函数，多套一层反而更容易漏错误。`,
          `catch 写在链中间，后面的 then 又继续跑，误以为错误已经彻底处理。`,
          `全程没有 catch，出现 UnhandledPromiseRejection 警告，线上表现为静默失败。`,
          `在 then 里调用回调风格的异步函数却不包成 Promise，链根本不等它。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 delay(ms) 返回 Promise，串三次，打印每次之间的时间差。`,
          `把第 5 课的嵌套读三个数改写成 then 链，比较行数和缩进。`,
          `写一个函数把回调风格接口包成 Promise，错误通过 reject 传出去。`,
          `构造一条四步的链，让第三步抛错，验证第四步被跳过而 finally 仍然执行。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：Promise 是一个只改一次状态的小票；then 返回新 Promise 才串得起来，错误只会往最近的 catch 跳。` }
      ]
    }
  ]
};
