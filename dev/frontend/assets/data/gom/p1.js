/* 喵站 · Go 掌握 正文分部 p1：第 1–6 课
 *
 * 导出 window.MIAO_GOM_P1 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 本机未安装 Go 运行时，代码按 Go 1.22 的语法与语义自查，正文所写输出为按语义推得。 */
window.MIAO_GOM_P1 = {
  chapters: [
    {
      id: `gom01`,
      title: `第 1 课 · 结构体：把字段装起来`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：说清结构体在内存里怎么排、零值是什么、字面量有哪几种写法，以及嵌入为什么是「字段的电梯」而不是继承。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `结构体是一块连续的内存，编译器按字段顺序把空格切好，每个字段占自己那份。声明 var u User 的那一刻整块内存就被清零：int 是 0，string 是空串，bool 是 false，指针是 nil。Go 没有构造函数，也没有未初始化这回事，你拿到的永远是一块填好的内存。` },
        { t: `p`, text: `把它想成一个背包：字段是格子，格子大小由类型决定，背包一做好格子就已经清空。字符串的格子里放的不是字，是一个指向字符数据的指针加一个长度，所以拷背包只是复印这两样，真正的字还在原处。切片也是三样：指针、长度、容量——后面有一课专门拆这一格。` },
        { t: `p`, text: `嵌入是字段的电梯。写 type Admin struct { User; Level int }，User 的字段并没有真的搬到 Admin 里，它们在内存里仍是独立的一块，只是 Admin 的字段名多了一条直达路径：admin.Name 会被编译器翻译成 admin.User.Name。方法也一样抬高一层。它省的是写法，不是内存。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把一份配置从 JSON 读进来，字段对不上时零值兜底，程序不会因为缺项崩掉。`,
          `给接口返回的每一行数据定一个形状，序列化、比较、传参都靠它。`,
          `用嵌入把公共字段（编号、创建时间）抬到外层，外层直接点得到。`,
          `按字段顺序写内存布局，把常一起读的字段排在一起，缓存命中更好。`
        ]},
        { t: `h2`, text: `演示 1 · 零值与字面量` },
        { t: `p`, text: `同一份声明，两条赋值路径：一条让它保持零值，一条用字面量填满。看打印出来的东西，能确认「没有构造函数」到底意味着什么。` },
        { t: `code`, lang: `go`, code: `package main
import "fmt"
type User struct{ Name string; Age int; VIP bool }
func main() {
	var a User
	b := User{Name: "小北", Age: 18}
	fmt.Printf("%+v | %+v | %v\n", a, b, a == (User{}))
}` },
        { t: `p`, text: `预期输出一行：{Name: Age:0 VIP:false} | {Name:小北 Age:18 VIP:false} | true。最后的 true 说明零值结构体可以用 == 直接比较，字段全是可比较类型时整块内存逐字节比。` },
        { t: `h2`, text: `演示 2 · 嵌入是电梯不是复制` },
        { t: `code`, lang: `go`, code: `package main
import "fmt"
type User struct{ Name string }
type Admin struct {
	User
	Level int
}
func main() {
	ad := Admin{User: User{Name: "小北"}, Level: 3}
	ad.Name = "阿吉"
	fmt.Println(ad.Name, ad.User.Name, ad.Level)
}` },
        { t: `p`, text: `预期输出 阿吉 阿吉 3。ad.Name 和 ad.User.Name 是同一个人，写哪一个都改到那一块内存。如果 Admin 自己也声明了 Name 字段，外层就把它挡住，想改里层必须写全路径。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">结构体是一块连续内存，嵌入只是加了条路径</text><rect x="46" y="80" width="230" height="120" rx="12" fill="#ffffff" stroke="#2456b8" stroke-width="2.5"/><text x="161" y="104" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">Admin 的内存</text><rect x="62" y="118" width="198" height="30" rx="6" fill="#dce7f8"/><text x="161" y="138" font-size="14" text-anchor="middle" fill="#1a2233">User.Name 字符串头</text><rect x="62" y="152" width="198" height="30" rx="6" fill="#dce7f8"/><text x="161" y="172" font-size="14" text-anchor="middle" fill="#1a2233">Level int</text><path d="M290 126H392" stroke="#2456b8" stroke-width="3"/><polygon points="396,126 386,120 386,132" fill="#2456b8"/><text x="342" y="112" font-size="14" text-anchor="middle" fill="#2456b8">ad.Name</text><rect x="404" y="88" width="200" height="76" rx="12" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="504" y="112" font-size="15" font-weight="700" text-anchor="middle" fill="#8a4308">编译期改写</text><text x="504" y="136" font-size="14" text-anchor="middle" fill="#1a2233">ad.User.Name</text><text x="504" y="156" font-size="14" text-anchor="middle" fill="#5c6a80">同一条路径</text><rect x="46" y="216" width="558" height="34" rx="8" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="325" y="238" font-size="14" text-anchor="middle" fill="#5c6a80">背包做好时格子已清零：int 是 0、string 是空串、bool 是 false</text></svg>`, caption: `嵌入不搬字段，只多一条点得到的路径；两种写法落到同一块内存。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为嵌入是继承。外层同名方法一写就把里层挡住，想调里层得写 ad.User.Say()，没有 super。`,
          `字面量里混用两种写法：User{Name: "x", 18} 这种半带名字的写法编译报 mixture of field:value and value。`,
          `写二维坐标却声明成 var p struct{ X, Y int } 再整体比较，字段如果换成切片，== 直接编译不过。`,
          `把大结构体到处按值传参。拷一份就是整块内存复制，热路径上会看得见开销。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `定义 Book 结构体，字段为标题、作者、价格、出版年，造三本放进切片，按价格从低到高打印。`,
          `用嵌入搭出「员工」与「经理」：经理在员工之上多一个下属人数，验证两种路径读到同一个名字。`,
          `打印一个完全没有赋值的结构体，逐个字段说出它的零值，再解释为什么这样设计省掉构造函数。`,
          `给结构体加一个同名字段挡住嵌入字段，写出用完整路径访问里层的代码，并说明点号优先级。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：结构体是一块按字段切好的清空内存，嵌入只是多了一条点得到的路径。` }
      ]
    },
    {
      id: `gom02`,
      title: `第 2 课 · 方法：给类型加行为`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清值接收者与指针接收者各自改没改原件，理解 Go 自动取地址的边界，并知道方法集怎么决定接口能不能接上。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `方法就是带一个隐藏第一个参数的普通函数。func (c Counter) Inc() 编译后约等于 func Inc(c Counter)，调用时把变量复印一份塞进去；func (c *Counter) Inc() 则传地址，函数里每一笔写都落在原件上。落地感像复印件与共享文档：值接收者拿到复印件，怎么涂都不影响原件；指针接收者拿到同一份链接，谁改谁变。` },
        { t: `p`, text: `可寻址的变量调用指针方法时，Go 悄悄替你取地址：c.Inc() 会变成 (&c).Inc()。所以写起来两种接收者长得一样，差别藏在背后。切片里的元素、map 里取出来的值、接口里装着的东西，这几种情况取不到地址，自动取地址失效，编译器当场报 cannot call pointer method。` },
        { t: `p`, text: `方法集是「这个类型允许挂哪些方法」的清单：T 的方法集只有值接收者方法，*T 的方法集包含值接收者与指针接收者两份。接口赋值只看方法集：一个 Counter 值赋给要求 Inc 的接口会失败，而 &Counter 可以。后面的接口课全靠这条规则决定谁能插上插座。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `给金额类型加一个 Add 方法，乘法、四舍五入都收进类型里，散落的工具函数消失。`,
          `给计数器加指针方法，多个协程各加各的，最后读到的数不会丢。`,
          `让自定义类型实现 String()，打印日志时直接输出人能读的格式。`,
          `给链表节点写插入方法，指针接收者顺着 next 改链接，不用返回新头。`
        ]},
        { t: `h2`, text: `演示 1 · 两种接收者` },
        { t: `code`, lang: `go`, code: `package main
import "fmt"
type Counter struct{ N int }
func (c Counter) BumpValue() { c.N++ }
func (c *Counter) BumpPtr()  { c.N++ }
func main() {
	c := Counter{}
	c.BumpValue()
	c.BumpPtr()
	fmt.Println(c.N)
}` },
        { t: `p`, text: `预期输出 1。第一行复印一份再加，原件不动；第二行编译器自动写成 (&c).BumpPtr()，改到原件。注释掉第二行再跑，输出就是 0。` },
        { t: `h2`, text: `演示 2 · 方法集与接口` },
        { t: `code`, lang: `go`, code: `package main
import "fmt"
type Counter struct{ N int }
func (c *Counter) Inc() { c.N++ }
type Incer interface{ Inc() }
func main() {
	c := Counter{}
	var i Incer = &c
	i.Inc()
	fmt.Println(c.N)
}` },
        { t: `p`, text: `预期输出 1。真正被赋给接口的是取地址后的 *Counter，它的方法集里有 Inc；如果把 &c 改成 c，报 cannot use c as Incer value。值接收者的方法进两份方法集，是指针方法的反向不成立。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">复印件与共享文档，方法集是插座清单</text><rect x="40" y="76" width="250" height="86" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="165" y="100" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">值接收者 c Counter</text><text x="165" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">拿到复印件</text><text x="165" y="146" font-size="14" text-anchor="middle" fill="#2456b8">改完原件不变</text><rect x="350" y="76" width="250" height="86" rx="11" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="475" y="100" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">指针接收者 c *Counter</text><text x="475" y="124" font-size="14" text-anchor="middle" fill="#5c6a80">拿到同一个地址</text><text x="475" y="146" font-size="14" text-anchor="middle" fill="#8a4308">改完原件跟着变</text><rect x="40" y="188" width="250" height="62" rx="11" fill="#dce7f8"/><text x="165" y="212" font-size="14" font-weight="700" text-anchor="middle" fill="#1a2233">T 的方法集</text><text x="165" y="234" font-size="14" text-anchor="middle" fill="#1a2233">只有值接收者方法</text><rect x="350" y="188" width="250" height="62" rx="11" fill="#8a4308"/><text x="475" y="212" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">*T 的方法集</text><text x="475" y="234" font-size="14" text-anchor="middle" fill="#f6e2cf">值方法与指针方法都有</text><text x="320" y="178" font-size="14" text-anchor="middle" fill="#5c6a80">接口只认方法集里列出的名字，所以插座谁插得上要看清</text></svg>`, caption: `值接收者动复印件，指针接收者动原件；方法集是接口唯一认的插座清单。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `在 map 里直接调指针方法：m["a"].Inc() 报 cannot call pointer method，因为 map 元素不可寻址，先把值取到变量再取地址。`,
          `同一个类型一半方法用值一半用指针，方法集分裂，接口赋值在某个值上突然失败。`,
          `指针接收者方法里判 nil 接收者。写了也要真测，没写就空指针 panic。`,
          `把方法写成返回新值却仍用指针接收者，调用方以为改了原件，结果两边都不对。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个矩形类型与面积、周长两个方法，分别用值接收者和指针接收者，验证改字段时谁影响原件。`,
          `做一个栈类型，放进切片里连续 push，观察值接收者的 pop 为什么拿不出东西。`,
          `给温度类型写 String() 方法，让 fmt.Println 直接打印「23.5 摄氏度」。`,
          `把一个只有指针方法的类型赋给接口，故意用值去赋，抄下报错原文并解释方法集。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：值接收者改复印件，指针接收者改原件；接口只看方法集，不看你怎么写调用。` }
      ]
    },
    {
      id: `gom03`,
      title: `第 3 课 · 接口：隐式实现的契约`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看懂接口值里装的两样东西，弄明白不写 implements 也能接上的原因，并会用类型断言与 type switch 把值取回来。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `接口像插座契约：插头不问插座是什么牌子，只数孔位对不对。Go 里没有 implements 关键字，编译器自动核对：一个类型的方法集里如果有接口要求的全部方法，它就能装进去。谁实现谁不用报备，接口的定义方也不知道谁在用——这是隐式的全部含义。` },
        { t: `p`, text: `接口变量本身占两个机器字：第一格放具体类型的描述（方法表、大小等信息），第二格放数据的指针或直接值。赋值的一刻这两格一起填，所以你永远不能说「接口是空的但里面有个值」——要么两格都空，要么都满。这个结构决定了后面很多行为。` },
        { t: `p`, text: `空接口 any 要求零个方法，于是任何东西都能装。代价是装进去之后类型信息就只剩第一格那一行描述，想取回具体的值必须做类型断言 v.(T)：成功拿值，失败 panic，带逗号的写法 v, ok := x.(T) 则把失败变成 ok 为 false。多个分支用 type switch，它按具体类型逐个比。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `日志库只要求一个 Write 方法，文件、网络、内存缓冲都能当输出端，换目的地不改调用处。`,
          `测试时用假对象替换真实存储，只要方法对得上，被测代码完全不知情。`,
          `一个函数收 any，按实际类型分派：字符串转大写、数字加一、别的原样返回。`,
          `把排序规则抽成接口，同一批数据能按价格、按时间换着排。`
        ]},
        { t: `h2`, text: `演示 1 · 不写 implements 也能接上` },
        { t: `p`, text: `两个毫不相干的类型，各自写一个 Area，谁也没提到 Shape。把它们放进同一个切片，编译器按方法集逐个核对，全部通过。` },
        { t: `code`, lang: `go`, code: `package main
import "fmt"
type Shape interface{ Area() float64 }
type Rect struct{ W, H float64 }
type Circle struct{ R float64 }
func (r Rect) Area() float64   { return r.W * r.H }
func (c Circle) Area() float64 { return 3.14 * c.R * c.R }
func main() {
	for _, s := range []Shape{Rect{2, 3}, Circle{2}} {
		fmt.Println(s.Area())
	}
}` },
        { t: `p`, text: `预期输出 6 与 12.56。把 Circle 的 Area 改名为 area，编译立刻报 Circle does not implement Shape，缺的是方法，不是声明。` },
        { t: `h2`, text: `演示 2 · 断言与带类型的 nil` },
        { t: `code`, lang: `go`, code: `package main
import "fmt"
type MyErr struct{ Msg string }
func (e *MyErr) Error() string { return e.Msg }
func main() {
	var p *MyErr
	var e error = p
	fmt.Println(e == nil)
	var v any = 42
	n, ok := v.(int)
	fmt.Println(n, ok)
}` },
        { t: `p`, text: `预期输出 false 与 42 true。e 的 nil 判断为什么是 false？因为接口两格中第一格填了 *MyErr，第二格才是空指针，只要类型格不空，整个接口就不等于 nil。这一个细节是线上最常见的空指针来源，后面讲错误的那一课还会再遇到。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">接口变量是两格：类型格 + 数据格</text><rect x="60" y="80" width="230" height="64" rx="10" fill="#2456b8"/><text x="175" y="106" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">类型格</text><text x="175" y="130" font-size="14" text-anchor="middle" fill="#dce7f8">*MyErr 的方法表</text><rect x="300" y="80" width="230" height="64" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="415" y="106" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">数据格</text><text x="415" y="130" font-size="14" text-anchor="middle" fill="#5c6a80">指针为空也要占位</text><rect x="60" y="176" width="230" height="62" rx="10" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="175" y="200" font-size="14" text-anchor="middle" fill="#1a2233">两格都空</text><text x="175" y="222" font-size="14" text-anchor="middle" fill="#5c6a80">才等于 nil</text><rect x="300" y="176" width="230" height="62" rx="10" fill="#8a4308"/><text x="415" y="200" font-size="14" text-anchor="middle" fill="#ffffff">类型格有名字</text><text x="415" y="222" font-size="14" text-anchor="middle" fill="#f6e2cf">整体就不等于 nil</text><text x="320" y="262" font-size="14" text-anchor="middle" fill="#5c6a80">断言 v.(T) 就是在核对类型格，取出数据格</text></svg>`, caption: `接口不是「一个指针」，是类型与数据两格；空指针装进去，接口本身仍不空。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `返回 error 的函数里 return 一个值为 nil 的 *MyErr，调用方判 err != nil 为真，后续取字段直接 panic。`,
          `断言不带 ok：v.(int) 遇到 float64 当场 panic，报 interface conversion 加两串类型名。`,
          `接口定义得又大又全，十个方法里调用方只用两个，任何改动都牵动所有实现。`,
          `拿接口和具体类型直接比大小或做算术，编译器报 mismatched types，必须先断言回具体类型。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写两个类型各自实现同一个「计算周长」的方法，放进一个接口切片，遍历打印。`,
          `写一个函数收 any，用 type switch 分别处理字符串、整数、切片，其余返回「不支持」。`,
          `故意制造「带类型的 nil」错误，把判断结果打印出来，再改成直接返回 nil 修复它。`,
          `设计一个只有一个方法的接口，让文件和内存缓冲都能满足它，写一个函数只依赖这个接口。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：接口是隐式契约，两格一起填；判断空不空看类型格，取回值靠断言。` }
      ]
    },
    {
      id: `gom04`,
      title: `第 4 课 · 错误：error 包装`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把 error 当成值来传，分清包装与拼接，会用 errors.Is 认一个错误、用 errors.As 认一类错误。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `error 只是一个接口：实现 Error() string 就能当错误。Go 不用异常，函数把错误当最后一个返回值交出来，调用方自己决定往上交还是就地处理。这条约定让每条失败路径都写在签名里，读代码时不必猜哪里有 throw。` },
        { t: `p`, text: `包装像给包裹贴面单：内层是原始错误，外层加一句「在哪一步出的问题」。fmt.Errorf 的 %w 是把内层包裹真的贴在面单背面，沿着 Unwrap 一层层摸得到；%v 只是把内层的内容拍照印在面单上，字看得见，包裹已经丢了。所以只有 %w 造出来的链，errors.Is 和 errors.As 才走得下去。` },
        { t: `p`, text: `errors.Is 沿着链逐层比较，问「这条链上有没有这个哨兵错误」；errors.As 沿着链找「第一个能装进目标类型的错误」，找到就赋值。判断具体错误用 Is，取错误里的字段用 As。两者都不该用字符串比较代替，因为一句文案随时会改。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `数据库层返回「没这行」，接口层翻译成 404，中间不加字符串判断。`,
          `校验失败带字段名，上层用 As 取出字段，直接拼成表单提示。`,
          `同一句错误在每层补上下文：读配置、解析、取值，出错时一眼看到路径。`,
          `重试逻辑只对「临时失败」那一类错误生效，永久错误立刻上抛。`
        ]},
        { t: `h2`, text: `演示 1 · 用 %w 造链再用 Is 认领` },
        { t: `code`, lang: `go`, code: `package main
import ("errors"; "fmt")
var ErrNotFound = errors.New("找不到")
func find(k string) error {
	return fmt.Errorf("查询 %s: %w", k, ErrNotFound)
}
func main() {
	err := find("a")
	fmt.Println(err)
	fmt.Println(errors.Is(err, ErrNotFound))
	fmt.Println(errors.Unwrap(err) == ErrNotFound)
}` },
        { t: `p`, text: `预期输出三行：查询 a: 找不到、true、true。面单上多了一句上下文，内层包裹还在；把 %w 改成 %v，前两行照旧，第三行的比较变成 false，Is 也跟着 false——链断了。` },
        { t: `h2`, text: `演示 2 · 用 As 取错误里的字段` },
        { t: `code`, lang: `go`, code: `package main
import ("errors"; "fmt")
type ValidError struct{ Field string }
func (e *ValidError) Error() string { return e.Field + " 不合法" }
func check(n int) error {
	if n < 0 { return fmt.Errorf("检查数量: %w", &ValidError{Field: "数量"}) }
	return nil
}
func main() {
	var ve *ValidError
	fmt.Println(errors.As(check(-1), &ve), ve.Field)
}` },
        { t: `p`, text: `预期输出 true 数量。As 的第二个参数是「指向目标类型的指针」，它沿链找到 *ValidError 就写进去；目标类型写错（比如写成 ValidError）会 panic，提示 target must be a non-nil pointer。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">%w 贴包裹，%v 只拍照；Is 与 As 沿链找</text><rect x="50" y="76" width="200" height="64" rx="10" fill="#2456b8"/><text x="150" y="102" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">外层：查询 a</text><text x="150" y="126" font-size="14" text-anchor="middle" fill="#dce7f8">加了一句上下文</text><path d="M256 108H330" stroke="#2456b8" stroke-width="3"/><polygon points="334,108 324,102 324,114" fill="#2456b8"/><text x="294" y="96" font-size="14" text-anchor="middle" fill="#2456b8">Unwrap</text><rect x="340" y="76" width="200" height="64" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="440" y="102" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">内层：ErrNotFound</text><text x="440" y="126" font-size="14" text-anchor="middle" fill="#5c6a80">原始错误还在</text><rect x="50" y="172" width="250" height="70" rx="10" fill="#dce7f8"/><text x="175" y="196" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">errors.Is</text><text x="175" y="220" font-size="14" text-anchor="middle" fill="#1a2233">沿链逐个比是不是它</text><rect x="330" y="172" width="250" height="70" rx="10" fill="#8a4308"/><text x="455" y="196" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">errors.As</text><text x="455" y="220" font-size="14" text-anchor="middle" fill="#f6e2cf">沿链找能装进目标的类型</text><text x="320" y="264" font-size="14" text-anchor="middle" fill="#5c6a80">判断具体的错用 Is，取字段用 As，都别拿字符串比</text></svg>`, caption: `包装是链，Is 问「有没有它」，As 问「是不是这一类」并取出内容。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `用 %v 包装后仍用 errors.Is 判断，永远 false，排查半天才发现面单上没有包裹。`,
          `每层都 fmt.Errorf 却不带 %w，链断在中间，原始错误类型丢失。`,
          `用 err.Error() == "找不到" 判错误，改一个字全线失效，而且跨语言文案必然变。`,
          `错误既打日志又原样返回，同一条错在日志里出现四五次，真正原因被埋住。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `定义两个哨兵错误，造一条两层包装链，用 Is 分别判断两个错误各是什么结果。`,
          `自定义一个带字段的错误类型，用 As 取出字段，拼成「第几项不合法」的提示。`,
          `把一段用字符串比较判断错误的代码改成 Is，列出改动前后各自的失效条件。`,
          `写一个函数：临时错误返回可重试标记，永久错误直接上抛，用 Is 实现分流。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：错误是值，包装是链；%w 留下包裹，Is 认领名字，As 取出内容。` }
      ]
    },
    {
      id: `gom05`,
      title: `第 5 课 · 切片：切片容量`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把切片拆成指针、长度、容量三个数，说清 append 什么时候原地写、什么时候搬家，以及两个切片为什么会互相看见。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `数组长度写死在类型里，切片不是数组，它是走廊上的一扇窗。底层数组是整条走廊，切片变量里存三样：窗从哪一格开始（指针）、窗内现在有几格（len）、窗最多能推到第几格（cap）。len 以内是你的地盘，cap 之外的格子属于别人，推窗也不能往左。` },
        { t: `p`, text: `append 先看窗还能不能往右推：len 小于 cap 时，直接写在下一格，返回一个 len 加一的新窗头。注意「新窗头」——切片变量本身是按值传的，原来的变量长度不变，所以必须写 a = append(a, x)。写不写这个赋值，是初学者最常见的丢数据原因。` },
        { t: `p`, text: `cap 用完时 append 只能搬家：申请一块更大的底层数组，把旧数据复制过去，再写新元素。此后新旧两个切片指向不同的走廊，改一个另一个看不见。扩容倍数属于实现细节（小切片通常翻倍，大了约 1.25 倍），代码里不要依赖具体数字，需要确定容量就用 make 一次给足。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `预先知道要装一万条时用 make 给定容量，append 一次都不搬家。`,
          `从大缓冲区里切一小段返回，用三下标写法把容量卡死，防止调用方 append 写坏邻居。`,
          `批量读文件按块追加，靠 len 判断读满没有，靠 cap 观察有没有频繁扩容。`,
          `两个切片做窗口滑动，共享底层数组省复制，但改数据前先想清楚谁会看见。`
        ]},
        { t: `h2`, text: `演示 1 · 容量够时，两个切片共享底层数组` },
        { t: `code`, lang: `go`, code: `package main
import "fmt"
func main() {
	a := make([]int, 2, 4)
	a[0], a[1] = 1, 2
	b := append(a, 3)
	b[0] = 99
	fmt.Println(a, len(a), cap(a))
	fmt.Println(b, len(b), cap(b))
}` },
        { t: `p`, text: `预期输出 [99 2] 2 4 与 [99 2 3] 3 4。b 没有搬家，第三格就写在 a 的容量范围里；b[0] 改的那一格正是 a[0]。a 自己看不见 3，只因为它的 len 还停在 2。` },
        { t: `h2`, text: `演示 2 · 容量不够时，append 搬家` },
        { t: `code`, lang: `go`, code: `package main
import "fmt"
func main() {
	a := []int{1, 2, 3}
	b := append(a, 4)
	b[0] = 99
	fmt.Println(a)
	fmt.Println(b, len(b), cap(b))
}` },
        { t: `p`, text: `预期输出 [1 2 3] 与 [99 2 3 4] 4 6。a 的长度已等于容量，append 只能新建一块（当前实现给到 6 格），复制三个再写第四个；b[0] 改的是新走廊，a 一点没变。同样是 append，行为由「len 是否小于 cap」这一条决定。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">切片是走廊上的一扇窗：三个数字决定看得到哪</text><rect x="40" y="66" width="90" height="46" rx="9" fill="#2456b8"/><text x="85" y="94" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">指针</text><rect x="136" y="66" width="90" height="46" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="181" y="94" font-size="14" text-anchor="middle" fill="#1a2233">len 2</text><rect x="232" y="66" width="90" height="46" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="277" y="94" font-size="14" text-anchor="middle" fill="#8a4308">cap 4</text><rect x="60" y="140" width="70" height="44" rx="7" fill="#dce7f8"/><text x="95" y="168" font-size="14" text-anchor="middle" fill="#1a2233">1</text><rect x="138" y="140" width="70" height="44" rx="7" fill="#dce7f8"/><text x="173" y="168" font-size="14" text-anchor="middle" fill="#1a2233">2</text><rect x="216" y="140" width="70" height="44" rx="7" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="251" y="168" font-size="14" text-anchor="middle" fill="#5c6a80">空</text><rect x="294" y="140" width="70" height="44" rx="7" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="329" y="168" font-size="14" text-anchor="middle" fill="#5c6a80">空</text><path d="M142 196V184M290 196V184" stroke="#8a4308" stroke-width="2.5"/><text x="216" y="216" font-size="14" text-anchor="middle" fill="#8a4308">cap 到此为止</text><text x="320" y="242" font-size="14" text-anchor="middle" fill="#5c6a80">len 未满时 append 原地写；满了就新建一块更大的数组再复制</text><text x="320" y="266" font-size="14" text-anchor="middle" fill="#1a2233">切片变量按值传，新窗头必须赋回去：a = append(a, x)</text></svg>`, caption: `窗内是 len，窗最远能推到 cap；append 是推窗，推不动就换一条走廊。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `忘了 a = append(a, x)：返回值丢掉，a 的长度没变，最后一格永远写不进去。`,
          `两个切片共享底层数组还各自改，调试时数据「凭空」变了；要独立就 copy 一份。`,
          `以为 cap 会按你猜的倍数长，写死判断；扩容策略是运行时实现细节，别依赖。`,
          `用 s[2:4] 切出来交给别人 append，把后面还在用的元素覆盖掉；三下标 s[2:4:4] 能锁容量。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `从同一个数组切出两个重叠的切片，各自改一个下标，打印验证谁看见了谁。`,
          `写一个函数往切片尾部追加若干元素，分别用值和指针接收者，观察调用方长度变没变。`,
          `用循环连续 append 记录 len 与 cap，找出扩容发生在第几次，并算出增长比。`,
          `写一个「只读窗口」函数，用三下标语法把返回切片的容量卡到长度，验证调用方 append 不会污染原数组。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：切片是带长度和容量的窗；容量够就原地写，不够就搬家，搬完各走各的。` }
      ]
    },
    {
      id: `gom06`,
      title: `第 6 课 · map：map 代价`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看清 map 的哈希结构、扩容代价和遍历无序这三件事，知道为什么它不能并发写、值也不能直接改。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `map 是哈希表。存一个键值对时，先对键算哈希，用低位选桶，桶里再按高位找槽；查找同样是这条路，所以平均一步到位，代价是哈希计算与桶内比较。冲突多了，一个桶挂上溢出桶，查询退化成顺着链找。` },
        { t: `p`, text: `它像按书名首字母分书架的图书馆：知道书名就能直接走到那一格。书多了要换大馆，Go 不一次性搬完，而是一边服务一边分批把旧桶的书挪到新馆，这就是渐进式扩容——扩容期间内存里新旧两份并存，写入会变慢，但不会卡住一次几秒。` },
        { t: `p`, text: `map 的值不可寻址。m["a"].Count++ 编译不过，因为哈希桶随时可能搬家，编译器不给你一个会失效的地址；同理也不能对 map 里的值直接调指针方法。要改就整条取出来改完放回去，或者一开始就存指针。遍历顺序每次都不一样，这是运行时故意打的乱，防止代码依赖顺序。` },
        { t: `p`, text: `最后一条最硬：多个协程同时写同一个 map，运行时会直接报 fatal error: concurrent map writes，整个进程退出，recover 接不住。读多写少用读写锁，写频繁就分片加锁；这是后面并发课要解决的正题。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `按用户名查会话，一次哈希定位，不用遍历整个列表。`,
          `统计词频：见到一个词就加一，缺失的键读出来是零值，天然省掉判空。`,
          `做集合用 map[string]struct{}，只关心键在不在，值不占空间。`,
          `缓存计算结果，命中直接返回，未命中再算一次并写回。`
        ]},
        { t: `h2`, text: `演示 1 · 读取、判断、删除` },
        { t: `code`, lang: `go`, code: `package main
import "fmt"
func main() {
	m := map[string]int{"a": 1, "b": 2}
	m["c"]++
	v, ok := m["b"]
	delete(m, "a")
	fmt.Println(v, ok, len(m))
	fmt.Println(m)
}` },
        { t: `p`, text: `预期前一行输出 2 true 2；后一行打印 map[b:2 c:1]，实际顺序可能每次不同，这是遍历随机化，不是 bug。m["c"]++ 能工作，因为自增是先读后写，编译成两步，不需要取地址。` },
        { t: `h2`, text: `演示 2 · nil map 可读不可写` },
        { t: `code`, lang: `go`, code: `package main
import "fmt"
func main() {
	var m map[string]int
	fmt.Println(m["a"], len(m))
	m["a"] = 1
}` },
        { t: `p`, text: `预期先输出 0 0，然后进程崩溃：panic: assignment to entry in nil map。读 nil map 和读空 map 一样安全，写不行——底层还没有桶可以落。声明时用 make 或字面量初始化，这一条就不会踩。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">键算哈希进桶；扩容时新旧两馆同时开着</text><rect x="34" y="70" width="96" height="40" rx="8" fill="#2456b8"/><text x="82" y="96" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">键 k</text><path d="M134 90H184" stroke="#2456b8" stroke-width="3"/><polygon points="188,90 178,84 178,96" fill="#2456b8"/><rect x="192" y="70" width="96" height="40" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="240" y="96" font-size="14" text-anchor="middle" fill="#1a2233">哈希值</text><path d="M292 90H342" stroke="#2456b8" stroke-width="3"/><polygon points="346,90 336,84 336,96" fill="#2456b8"/><rect x="350" y="62" width="110" height="56" rx="8" fill="#dce7f8"/><text x="405" y="86" font-size="14" text-anchor="middle" fill="#1a2233">旧桶</text><text x="405" y="106" font-size="14" text-anchor="middle" fill="#5c6a80">逐个挪走</text><rect x="490" y="62" width="110" height="56" rx="8" fill="#8a4308"/><text x="545" y="86" font-size="14" text-anchor="middle" fill="#ffffff">新桶</text><text x="545" y="106" font-size="14" text-anchor="middle" fill="#f6e2cf">容量翻倍</text><path d="M464 90H486" stroke="#8a4308" stroke-width="3" stroke-dasharray="5 4"/><polygon points="488,90 478,84 478,96" fill="#8a4308"/><rect x="34" y="150" width="270" height="52" rx="8" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="169" y="172" font-size="14" text-anchor="middle" fill="#1a2233">m["a"].N++ 编译不过</text><text x="169" y="192" font-size="14" text-anchor="middle" fill="#5c6a80">值不可寻址，搬家会失效</text><rect x="330" y="150" width="270" height="52" rx="8" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="465" y="172" font-size="14" text-anchor="middle" fill="#1a2233">同时写同一个 map</text><text x="465" y="192" font-size="14" text-anchor="middle" fill="#8a4308">fatal error: concurrent map writes</text><text x="320" y="236" font-size="14" text-anchor="middle" fill="#5c6a80">遍历顺序每次随机，别用顺序写逻辑；要并发就加锁或分片</text><text x="320" y="266" font-size="14" text-anchor="middle" fill="#1a2233">缺失键读出零值，省掉判空；判断存在要用 v, ok := m[k]</text></svg>`, caption: `哈希让查找变快，代价是扩容搬家、顺序随机、并发写不可恢复。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `声明了 var m map[string]int 就直接写，运行时 panic: assignment to entry in nil map。`,
          `从 map 取一个结构体想改字段，报 cannot assign to struct field，先取出来改再放回。`,
          `多个协程各写各的键还觉得不冲突：并发检测按整个 map 算，照样 fatal，且不可 recover。`,
          `靠遍历顺序做输出或测试断言，跑十次偶发失败，因为顺序是运行时有意打乱的。`,
          `用浮点数当键做精确查找，0.1 加 0.2 与 0.3 的哈希不同，查不到还以为丢了数据。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `统计一段文本里每个词出现次数，再按次数从高到低打印前三名（顺序自己排，不靠遍历）。`,
          `用 map 实现两个切片的交集与并集，说明为什么这比双重循环快。`,
          `写一个函数返回 map 里的某条记录并修改其字段，分别用「取出来改再放回」和「存指针」两种写法。`,
          `给一个计数器 map 包一层读写锁，写两个协程各加一万次，最后核对总数。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：map 用哈希换速度，代价是搬家、乱序和不可并发写；值不可寻址，要改就整条换。` }
      ]
    }
  ]
};
