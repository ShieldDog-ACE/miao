/* 喵站 · Rust 掌握 正文分部 p2：第 7–12 课
 *
 * 导出 window.MIAO_RUSTM_P2 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 本机没有跑 rustc，代码按语言规则保守书写，正文只描述预期行为。 */
window.MIAO_RUSTM_P2 = {
  chapters: [
    {
      id: `rum07`,
      title: `第 7 课 · 泛型：一套代码多种类型`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用泛型把「同一套逻辑适用于多种类型」只写一次，理解编译期单态化到底生成了什么，以及 trait bound 怎么给泛型划出能用的范围。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `泛型就是把类型本身当参数。fn largest<T>(list: &[T]) -> &T 里的 T 先不指定，调用时才由实参类型定下来。同一份函数源码，可以接收整数数组、字符串数组，甚至自定义类型数组。` },
        { t: `p`, text: `但泛型函数体里不能对 T 做任意操作。编译器只知道 T 是个类型，不知道它能比较大小还是能打印。想用就得先加 bound：T: PartialOrd 才允许比较，T: Display 才允许打印。bound 写多少，函数里就能做多少，这是第 6 课 trait 的直接延续。` },
        { t: `p`, text: `单态化是 Rust 泛型的实现方式：编译器在编译期为每一组实际类型各生成一份具体代码。你写了一个 largest，调用时传了 i32 和 &str，二进制里就有两个 largest，各自针对自己的类型优化。好处是没有运行时查表、没有装箱，性能跟手写两份一样；代价是类型组合越多，二进制越大，编译越慢。` },
        { t: `p`, text: `比方：泛型像一张做饼的模具，T 是面团种类；单态化就是真到做的时候，为每种面团各浇一个模具——出来是两个实实在在的饼，不是一份「万能面团说明书」。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个只依赖比较的查找函数，整数、字符串、浮点都能用。`,
          `用泛型结构体装任意类型的值，字段类型跟着实例化走。`,
          `给泛型加 bound，让函数只接受能做某件事的类型。`,
          `用泛型减少重复代码，改一处逻辑所有类型同时受益。`,
          `通过单态化获得和手写专版一样的运行性能。`
        ]},
        { t: `h2`, text: `演示：泛型函数与 bound` },
        { t: `p`, text: `largest 只要求元素能比较大小。没有这个 bound，函数体里的那行大于号就编不过。这段预期输出 9。` },
        { t: `code`, lang: `rust`, code: `fn largest<T: PartialOrd>(list: &[T]) -> &T {\n    let mut max = &list[0];\n    for item in list {\n        if item > max { max = item; }\n    }\n    max\n}\nfn main() {\n    let nums = vec![3, 9, 2];\n    println!("{}", largest(&nums));\n}` },
        { t: `h2`, text: `演示 2 · 泛型结构体` },
        { t: `p`, text: `Pair 的两个字段是同一个 T，实例化时 T 由传入的值决定。impl 上加了 Display 的 bound，show 里才能用花括号打印。这段预期输出 甲 与 乙。` },
        { t: `code`, lang: `rust`, code: `struct Pair<T> { first: T, second: T }\nimpl<T: std::fmt::Display> Pair<T> {\n    fn show(&self) { println!("{} 与 {}", self.first, self.second); }\n}\nfn main() {\n    let p = Pair { first: "甲", second: "乙" };\n    p.show();\n}` },
        { t: `p`, text: `把 impl 上的 bound 删掉再编，show 里那行打印会报 T 没有实现 Display。bound 不是给调用方看的装饰，它决定方法体里哪些操作合法。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一份泛型，编译成几份具体代码</text><rect x="34" y="98" width="158" height="76" rx="11" fill="#2456b8"/><text x="113" y="126" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">fn largest</text><text x="113" y="150" font-size="14" text-anchor="middle" fill="#dce7f8">源码只有一份</text><path d="M194 124L282 100M194 148L282 172" stroke="#2456b8" stroke-width="2.5"/><polygon points="284,100 274,96 275,107" fill="#2456b8"/><polygon points="284,172 274,168 275,179" fill="#2456b8"/><rect x="288" y="74" width="316" height="50" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="446" y="105" font-size="15" text-anchor="middle" fill="#1a2233">largest 针对 i32 的版本</text><rect x="288" y="150" width="316" height="50" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="446" y="181" font-size="15" text-anchor="middle" fill="#1a2233">largest 针对 &amp;str 的版本</text><text x="320" y="228" font-size="14" text-anchor="middle" fill="#8a4308">运行时不查表、不装箱，速度和手写两份一样</text><text x="320" y="252" font-size="14" text-anchor="middle" fill="#5c6a80">代价是类型组合越多，二进制越大、编译越慢</text></svg>`, caption: `泛型是源码层面的模板，单态化在编译期把它展开成每种类型一份。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `泛型函数里直接比较 T，报 trait bound not satisfied，忘了加 PartialOrd。`,
          `在泛型结构体方法里打印 T，报 T doesn't implement Display。`,
          `以为泛型有运行时开销，其实单态化后是零成本，膨胀的是二进制不是速度。`,
          `类型组合过多导致编译时间暴涨，一个函数被实例化成几十份。`,
          `想让 Vec 同时放不同类型，泛型做不到，那是 trait 对象的活。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个泛型函数返回切片里最小的元素，要求元素能比较。`,
          `把演示 1 改成也支持自定义结构体，给结构体实现所需的能力。`,
          `写一个泛型结构体 Stack，带 push 与 pop 两个方法。`,
          `用两个不同类型调用同一个泛型函数，说明编译器生成了几份代码。`,
          `找一个用具体类型写死、其实可以泛化的函数，改完比较调用处。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：泛型是写给编译器看的模板；bound 决定函数体里能做什么，单态化决定最后生成几份真代码。` }
      ]
    },
    {
      id: `rum08`,
      title: `第 8 课 · 错误：Result 错误`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用 Result 把失败变成返回值，用问号把错误往上递，再定义自己的错误类型并让不同来源的错误自动转换。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `Rust 没有异常。会失败的操作返回 Result<T, E>：成功是 Ok(值)，失败是 Err(错误)。调用方必须显式处理，不能装作没看见。这跟第 5 课的 Option 是同一套思路，只是 Err 带了失败原因。` },
        { t: `p`, text: `问号运算符是错误传播的语法糖：expr? 在成功时取出 Ok 里的值继续走，失败时立刻 return Err，把错误交给调用者。用了问号，函数返回类型必须是 Result 或 Option。一堆嵌套 match 就此变成一条直线，错误在哪一层发生、往哪一层走，看得清清楚楚。` },
        { t: `p`, text: `自定义错误通常是一个枚举，每个变体对应一类失败，实现 Display 说明给人看的文字，实现 Error 标记它是错误类型。不同来源的错误要汇到同一个返回类型里，靠的是 From 转换：给自定义错误实现 From 之后，问号遇到那种错误会自动调用它转成你的类型。` },
        { t: `p`, text: `比方：Result 像快递签收单，Ok 是签收成功，Err 是拒收理由；问号像中转站——这一站出了问题，不在这里吵，直接把单子退给上一站；From 像统一单据格式，各家快递的单子到了你这儿都换成你的一张表。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `读文件、解析数字这类会失败的操作，用 Result 串成一条流水线。`,
          `用问号把底层错误原样往上递，中间层不用逐层 match。`,
          `用自定义错误枚举区分「没找到」「格式错」「没权限」。`,
          `用 From 让 io 错误、解析错误自动汇入同一个错误类型。`,
          `让 main 返回 Result，出错时进程以非零码退出并打印原因。`
        ]},
        { t: `h2`, text: `演示：问号串起两步` },
        { t: `p`, text: `read_to_string 后面的问号会在读取失败时直接返回 Err，不会继续往下走。这段的预期行为：文件存在就打印首行，文件不存在就走 Err 分支，打印 读取失败 加系统给的原因。` },
        { t: `code`, lang: `rust`, code: `use std::fs;\nfn first_line(path: &str) -> Result<String, std::io::Error> {\n    let text = fs::read_to_string(path)?;\n    Ok(text.lines().next().unwrap_or("").to_string())\n}\nfn main() {\n    match first_line("note.txt") {\n        Ok(line) => println!("首行 {}", line),\n        Err(e) => println!("读取失败 {}", e),\n    }\n}` },
        { t: `h2`, text: `演示 2 · 自定义错误与 From` },
        { t: `p`, text: `parse 失败时产生 ParseIntError，问号会找 From 转换，把它变成 AppError::Parse。真实项目里还要给 AppError 实现 Display 与 Error，这里为了篇幅只留骨架。` },
        { t: `code`, lang: `rust`, code: `use std::num::ParseIntError;\nenum AppError { Bad(String), Parse(ParseIntError) }\nimpl From<ParseIntError> for AppError {\n    fn from(e: ParseIntError) -> AppError { AppError::Parse(e) }\n}\nfn parse_id(s: &str) -> Result<u32, AppError> {\n    let n: u32 = s.parse()?;\n    Ok(n)\n}` },
        { t: `p`, text: `parse_id 的返回类型只有一种错误，但函数体里出现的错误来自标准库。转换链在问号处自动接上，调用方只需要认识 AppError 这一种类型。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">成功直着走，失败从问号处退出</text><rect x="34" y="76" width="150" height="54" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="109" y="100" font-size="14" text-anchor="middle" fill="#1a2233">读文件</text><text x="109" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">可能 io 错误</text><rect x="244" y="76" width="150" height="54" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="319" y="100" font-size="14" text-anchor="middle" fill="#1a2233">解析数字</text><text x="319" y="120" font-size="14" text-anchor="middle" fill="#5c6a80">可能格式错误</text><rect x="454" y="76" width="150" height="54" rx="9" fill="#2456b8"/><text x="529" y="100" font-size="14" text-anchor="middle" fill="#ffffff">Ok 值继续</text><text x="529" y="120" font-size="14" text-anchor="middle" fill="#dce7f8">交给调用方</text><path d="M186 103H240M396 103H450" stroke="#2456b8" stroke-width="3"/><polygon points="242,103 232,97 232,109" fill="#2456b8"/><polygon points="452,103 442,97 442,109" fill="#2456b8"/><rect x="140" y="180" width="360" height="48" rx="9" fill="#8a4308"/><text x="320" y="210" font-size="14" text-anchor="middle" fill="#ffffff">任一步失败：问号立即 return Err</text><path d="M109 132V178" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="6 5"/><polygon points="109,180 103,170 115,170" fill="#8a4308"/><path d="M319 132V178" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="6 5"/><polygon points="319,180 313,170 325,170" fill="#8a4308"/><text x="320" y="252" font-size="14" text-anchor="middle" fill="#5c6a80">不同来源的错误经 From 汇成同一种返回类型</text></svg>`, caption: `问号把失败路径折叠成一条退出边，成功路径继续往下走。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `用了问号但函数返回类型不是 Result，报问号只能用在返回 Result 的函数里。`,
          `用 unwrap 处理本来会失败的路径，线上遇到坏数据直接 panic。`,
          `自定义错误不实现 Display，打印时报 doesn't implement Display。`,
          `不同错误硬塞进同一个返回类型却不写 From，问号处报类型不匹配。`,
          `把 Result 丢掉不处理，编译器给 unused must use 警告，忽视了就埋雷。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个函数读文件并解析第一行的数字，两步都用问号。`,
          `给自定义错误实现 Display，让错误信息能直接打印。`,
          `让函数同时可能遇到 io 错误与解析错误，用 From 把它们汇成一个枚举。`,
          `把一处 unwrap 改成 match，说明失败时现在的行为差在哪。`,
          `让 main 返回 Result，用一个不存在的文件跑一次，观察退出码。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：失败是返回值不是意外；问号负责往上递，From 负责把各家错误换成你的一张单子。` }
      ]
    },
    {
      id: `rum09`,
      title: `第 9 课 · 集合：HashMap`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：会用 Vec 存序列、HashMap 存键值对，并用迭代器把「遍历加变换」写成一条链，而不是手写下标循环。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `Vec 是连续存放、可增长的序列，按下标访问是常数时间，尾部追加均摊常数时间。HashMap 存键值对，按键查找平均常数时间，代价是键必须能哈希、能比较相等，而且遍历顺序不保证。两者分工清楚：有顺序、会重复用 Vec；要按名字查用 HashMap。` },
        { t: `p`, text: `HashMap 的 entry 接口解决「有就改、没有就插」这个高频模式：map.entry(key).or_insert(0) 返回一个可变引用，键不存在就先插默认值，然后你直接对它加。比先 contains_key 再 insert 少一次查找，也少一段分支。` },
        { t: `p`, text: `迭代器是惰性的：map、filter 只是把动作排好队，collect 或 for 循环才真正开始跑。好处是每一步职责单一，链起来读着像一句话；而且编译器会把整条链优化成一次遍历，不会为每个 map 生成中间数组。` },
        { t: `p`, text: `比方：Vec 像一排编号的储物柜，按编号取；HashMap 像前台的名字登记簿，报名字取包裹，但簿子上的顺序不代表什么；迭代器像一条流水线，工位一个个接上去，最后才开机。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `统计一段文本里每个词出现的次数。`,
          `按 id 存用户，查询不用遍历整个列表。`,
          `用迭代器把一组字符串过滤、转换、收集成新集合。`,
          `用 entry 做计数，避免先查再插的重复查找。`,
          `用 Vec 保持插入顺序，需要时再建一张索引表。`
        ]},
        { t: `h2`, text: `演示：用 entry 统计词频` },
        { t: `p`, text: `entry 找到词就返回它的计数，没有就先插 0，前面的星号把可变引用解开再自增。这段预期输出 2 1：rust 出现两次，move 一次。` },
        { t: `code`, lang: `rust`, code: `use std::collections::HashMap;\nfn main() {\n    let text = "rust move rust borrow";\n    let mut count: HashMap<&str, u32> = HashMap::new();\n    for word in text.split_whitespace() {\n        *count.entry(word).or_insert(0) += 1;\n    }\n    println!("{} {}", count["rust"], count["move"]);\n}` },
        { t: `h2`, text: `演示 2 · 迭代器链` },
        { t: `p`, text: `filter 留下偶数，map 翻倍，collect 才真正驱动整条链。filter 的闭包收到的是引用，所以比较时先解引用。这段预期输出 [4, 8, 12]。` },
        { t: `code`, lang: `rust`, code: `fn main() {\n    let nums = vec![1, 2, 3, 4, 5, 6];\n    let doubled: Vec<i32> = nums\n        .iter()\n        .filter(|n| *n % 2 == 0)\n        .map(|n| n * 2)\n        .collect();\n    println!("{:?}", doubled);\n}` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">序列按位置取，映射按名字取</text><text x="56" y="78" font-size="16" font-weight="700" fill="#2456b8">Vec</text><rect x="56" y="90" width="52" height="40" rx="6" fill="#2456b8"/><text x="82" y="116" font-size="15" text-anchor="middle" fill="#ffffff">10</text><rect x="116" y="90" width="52" height="40" rx="6" fill="#2456b8"/><text x="142" y="116" font-size="15" text-anchor="middle" fill="#ffffff">20</text><rect x="176" y="90" width="52" height="40" rx="6" fill="#2456b8"/><text x="202" y="116" font-size="15" text-anchor="middle" fill="#ffffff">30</text><text x="82" y="150" font-size="14" text-anchor="middle" fill="#5c6a80">0</text><text x="142" y="150" font-size="14" text-anchor="middle" fill="#5c6a80">1</text><text x="202" y="150" font-size="14" text-anchor="middle" fill="#5c6a80">2</text><text x="340" y="78" font-size="16" font-weight="700" fill="#8a4308">HashMap</text><rect x="340" y="90" width="80" height="32" rx="6" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="380" y="112" font-size="14" text-anchor="middle" fill="#1a2233">键 id 7</text><rect x="452" y="90" width="90" height="32" rx="6" fill="#8a4308"/><text x="497" y="112" font-size="14" text-anchor="middle" fill="#ffffff">小北</text><path d="M420 106H448" stroke="#8a4308" stroke-width="2.5"/><polygon points="450,106 440,100 440,112" fill="#8a4308"/><rect x="340" y="132" width="80" height="32" rx="6" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="380" y="154" font-size="14" text-anchor="middle" fill="#1a2233">键 id 9</text><rect x="452" y="132" width="90" height="32" rx="6" fill="#8a4308"/><text x="497" y="154" font-size="14" text-anchor="middle" fill="#ffffff">阿岚</text><path d="M420 148H448" stroke="#8a4308" stroke-width="2.5"/><polygon points="450,148 440,142 440,154" fill="#8a4308"/><rect x="40" y="192" width="110" height="46" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="95" y="221" font-size="14" text-anchor="middle" fill="#1a2233">iter</text><rect x="180" y="192" width="110" height="46" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="235" y="221" font-size="14" text-anchor="middle" fill="#1a2233">filter</text><rect x="320" y="192" width="110" height="46" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="375" y="221" font-size="14" text-anchor="middle" fill="#1a2233">map</text><rect x="460" y="192" width="120" height="46" rx="8" fill="#2456b8"/><text x="520" y="221" font-size="14" text-anchor="middle" fill="#ffffff">collect</text><path d="M154 215H176M294 215H316M434 215H456" stroke="#2456b8" stroke-width="2.5"/><polygon points="178,215 168,209 168,221" fill="#2456b8"/><polygon points="318,215 308,209 308,221" fill="#2456b8"/><polygon points="458,215 448,209 448,221" fill="#2456b8"/><text x="320" y="268" font-size="14" text-anchor="middle" fill="#8a4308">collect 之前全是排队，真正开跑只有一次遍历</text></svg>`, caption: `Vec 按位置、HashMap 按名字、迭代器把多步合成一次遍历。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把 HashMap 当下标序列用，编译不过：它没有连续下标，只能用 get 或方括号键。`,
          `键类型没实现哈希与相等，报 trait bound not satisfied。`,
          `以为 HashMap 遍历有序，输出顺序每次可能不同。`,
          `在迭代器链里用 map 做副作用，因为惰性而根本没执行，直到 collect。`,
          `边遍历 Vec 边 push，借用冲突，和第 2 课那条规则是同一件事。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `统计一段文本里每个词出现的次数，输出出现最多的三个。`,
          `用 HashMap 存学生成绩，写一个函数返回平均分。`,
          `用迭代器把一组数字过滤出正数并平方，收集成 Vec。`,
          `把一段手写下标循环改写成迭代器链，比较两者的可读性。`,
          `用 entry 实现「第一次见到记 1，之后累加」，说明它省掉了哪次查找。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：Vec 管顺序，HashMap 管查找，迭代器管流水线；三者拼起来，遍历加变换就不用一堆临时变量。` }
      ]
    },
    {
      id: `rum10`,
      title: `第 10 课 · 智能指针：Box`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：知道 Box 把值放到堆上、Rc 让多个主人共享、RefCell 把借用检查挪到运行时，并清楚各自付出的代价。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `Box 是最简单的智能指针：它在堆上分配一块空间放值，栈上只留一个固定大小的指针。用途有三类：递归类型（链表节点里套自己，不装箱就无限大）、很大的值转移时只搬指针、以及需要 trait 对象时把具体类型擦掉。` },
        { t: `p`, text: `Rc 是引用计数指针，clone 一次计数加一，最后一个主人离开时值才释放。它解决「一份数据多个主人」的问题，但只给只读共享——计数本身要在多个地方改，所以不能同时给你可变访问。要多线程共享得用原子计数版本，后面并发再讲。` },
        { t: `p`, text: `RefCell 把借用规则从编译期挪到运行时：borrow 与 borrow_mut 在运行时检查，违反规则就 panic，而不是编译报错。它常和 Rc 搭配成共享单元，得到「多个主人、谁都能改」的效果。代价是检查发生在运行时，错了是崩溃不是提示。` },
        { t: `p`, text: `比方：Box 像把大件行李托运，手里只留一张行李票；Rc 像同一间仓库配了好几把钥匙，最后一个人还钥匙时才清仓；RefCell 像仓库门口的值班员，谁要进去他现场登记，撞车了他才喊停。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `用 Box 定义链表、树这类递归结构。`,
          `用 Box 加 trait 在集合里放不同具体类型。`,
          `用 Rc 让多个结构共享一份只读配置。`,
          `用 Rc 加 RefCell 在多个持有者之间共享可变数据。`,
          `清楚哪一步该用运行时检查，换取更灵活的共享。`
        ]},
        { t: `h2`, text: `演示：Box 让递归类型有大小` },
        { t: `p`, text: `Cons 里套的是 Box，指针大小固定，编译器才敢算这个枚举的大小。不装箱会报 recursive type has infinite size。这段预期输出 1。` },
        { t: `code`, lang: `rust`, code: `enum List {\n    Cons(i32, Box<List>),\n    Nil,\n}\nfn main() {\n    let list = List::Cons(1, Box::new(List::Cons(2, Box::new(List::Nil))));\n    if let List::Cons(v, _) = &list {\n        println!("{}", v);\n    }\n}` },
        { t: `h2`, text: `演示 2 · 多个主人，一起改` },
        { t: `p`, text: `Rc::clone 只加计数，不复制堆上的 Vec。a 和 b 轮流 borrow_mut，运行时检查通过，因为每次借用都在语句结束时释放。这段预期输出 [1, 2] 3。` },
        { t: `code`, lang: `rust`, code: `use std::cell::RefCell;\nuse std::rc::Rc;\nfn main() {\n    let shared = Rc::new(RefCell::new(Vec::new()));\n    let a = Rc::clone(&shared);\n    let b = Rc::clone(&shared);\n    a.borrow_mut().push(1);\n    b.borrow_mut().push(2);\n    println!("{:?} {}", *shared.borrow(), Rc::strong_count(&shared));\n}` },
        { t: `p`, text: `计数是 3，因为 shared、a、b 三份都指着同一块数据。把其中一个 clone 去掉，计数立刻变成 2，堆上的 Vec 内容不变。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">三种指针，三种代价</text><text x="125" y="76" font-size="16" font-weight="700" text-anchor="middle" fill="#2456b8">Box</text><rect x="40" y="90" width="170" height="54" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="125" y="122" font-size="14" text-anchor="middle" fill="#1a2233">栈上只有一个指针</text><path d="M125 146V178" stroke="#2456b8" stroke-width="2.5"/><polygon points="125,180 119,170 131,170" fill="#2456b8"/><rect x="40" y="182" width="170" height="54" rx="8" fill="#2456b8"/><text x="125" y="208" font-size="14" text-anchor="middle" fill="#ffffff">堆上放真正的值</text><text x="125" y="228" font-size="14" text-anchor="middle" fill="#dce7f8">递归类型靠它定大小</text><text x="325" y="76" font-size="16" font-weight="700" text-anchor="middle" fill="#8a4308">Rc</text><rect x="240" y="90" width="70" height="36" rx="7" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="275" y="113" font-size="14" text-anchor="middle" fill="#1a2233">a</text><rect x="340" y="90" width="70" height="36" rx="7" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="375" y="113" font-size="14" text-anchor="middle" fill="#1a2233">b</text><path d="M275 128L302 176M375 128L348 176" stroke="#8a4308" stroke-width="2.5"/><polygon points="303,178 294,169 305,168" fill="#8a4308"/><polygon points="347,178 345,167 356,168" fill="#8a4308"/><rect x="250" y="182" width="150" height="54" rx="8" fill="#8a4308"/><text x="325" y="208" font-size="14" text-anchor="middle" fill="#ffffff">同一块堆数据</text><text x="325" y="228" font-size="14" text-anchor="middle" fill="#f6e2cf">计数 2，最后一人释放</text><text x="525" y="76" font-size="16" font-weight="700" text-anchor="middle" fill="#2456b8">RefCell</text><rect x="440" y="90" width="170" height="54" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="525" y="116" font-size="14" text-anchor="middle" fill="#1a2233">借用改成运行时登记</text><text x="525" y="138" font-size="14" text-anchor="middle" fill="#5c6a80">borrow 与 borrow_mut</text><rect x="440" y="182" width="170" height="54" rx="8" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="525" y="208" font-size="14" text-anchor="middle" fill="#8a4308">撞车时 panic</text><text x="525" y="228" font-size="14" text-anchor="middle" fill="#5c6a80">不是编译错误</text><text x="320" y="268" font-size="14" text-anchor="middle" fill="#5c6a80">每多一层灵活，就多付一份代价：堆分配、计数、运行时检查</text></svg>`, caption: `Box 换堆上空间，Rc 换共享计数，RefCell 用运行时 panic 换灵活性。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `递归类型不装箱，报 recursive type has infinite size。`,
          `多个 Rc 里想直接改内容，编译不过：Rc 只给只读共享。`,
          `RefCell 已经 borrow 了还 borrow_mut，运行时 panic，不是编译错误。`,
          `用 Rc 跨线程共享，报它不满足 Send，编译器直接拒绝。`,
          `两个 Rc 循环引用，计数永远不归零，内存泄漏。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `用 Box 定义一个二叉树节点，写一个统计节点数的函数。`,
          `逐步 clone 与丢弃，打印 strong_count，观察计数变化。`,
          `写一个 Rc 加 RefCell 的整数，两个持有者轮流加一，验证共享。`,
          `故意在 RefCell 上同时 borrow 与 borrow_mut，抄下 panic 信息。`,
          `说明什么场景该用 Box 而不是 Rc，各举一个例子。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：Box 买一张行李票，Rc 配几把钥匙，RefCell 请一个值班员；每多一层灵活，就多付一份账单。` }
      ]
    },
    {
      id: `rum11`,
      title: `第 11 课 · Cargo：Cargo 测试`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：会用 cargo test 写单元测试与集成测试，知道依赖怎么写、feature 怎么开关、工作区怎么把多个 crate 放在一起。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `cargo test 会把带 #[test] 的函数跑一遍，每个测试在独立线程里执行，互不干扰。单元测试写在源码文件里的 tests 模块，能测私有函数；集成测试放在项目根目录的 tests 文件夹，每个文件单独编成一个 crate，只能调公开接口，模拟外部使用者。` },
        { t: `p`, text: `断言用 assert!、assert_eq!、assert_ne!，失败时打印左右两边的值。想验证「这里应该 panic」，加 should_panic 属性；想临时跳过，用 ignore 属性。测试默认并行跑，共享状态要用锁，或者干脆让每个测试自己造数据。` },
        { t: `p`, text: `依赖写在 Cargo.toml 的 dependencies 段，版本号遵循语义化版本。feature 是可选的编译开关：依赖可以声明自己的 feature，你的 crate 也能声明，使用者按需打开，避免把所有功能都编进二进制。工作区用一个根清单把多个 crate 串起来，共享一份锁文件与构建目录。` },
        { t: `p`, text: `比方：单元测试像自己在家试钥匙，集成测试像把钥匙交给邻居让他开门；feature 像电器上的档位开关，不用的功能干脆不通电；工作区像一栋楼共用一个总电表。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `给一个解析函数写单元测试，覆盖正常值与边界值。`,
          `用集成测试从外部调用 crate，验证公开接口没被改坏。`,
          `用 should_panic 测「非法输入必须拒绝」。`,
          `用 feature 把重依赖做成可选，默认构建保持轻量。`,
          `用工作区把库与命令行两个 crate 放在一个仓库里。`
        ]},
        { t: `h2`, text: `演示：源码里的单元测试` },
        { t: `p`, text: `mod tests 上的 cfg(test) 表示只有测试构建才编译它，正式产物里没有这段。预期行为：cargo test 输出一行 running 1 test，随后 test result: ok，1 passed。` },
        { t: `code`, lang: `rust`, code: `fn add(a: i32, b: i32) -> i32 {\n    a + b\n}\n#[cfg(test)]\nmod tests {\n    use super::*;\n    #[test]\n    fn adds_two() {\n        assert_eq!(add(2, 3), 5);\n    }\n}\nfn main() { println!("{}", add(1, 2)); }` },
        { t: `h2`, text: `演示 2 · 集成测试与清单` },
        { t: `p`, text: `tests 目录下的文件看不到私有函数，它是以外部使用者的身份链接你的 crate，所以导入写的是 crate 名。` },
        { t: `code`, lang: `rust`, code: `use note::add;\n#[test]\nfn public_api_works() {\n    assert_eq!(add(2, 2), 4);\n}` },
        { t: `p`, text: `清单里声明依赖与 feature。serde 标了 optional，只有打开 full 才会被真正编进来；default 留空，保证默认构建最轻。` },
        { t: `code`, lang: `toml`, code: `[package]\nname = "note"\nversion = "0.1.0"\nedition = "2021"\n\n[dependencies]\nserde = { version = "1", features = ["derive"], optional = true }\n\n[features]\ndefault = []\nfull = ["serde"]` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">测试分两层，依赖分开关</text><rect x="34" y="66" width="272" height="184" rx="12" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="170" y="92" font-size="16" font-weight="700" text-anchor="middle" fill="#2456b8">测试放两层</text><rect x="52" y="106" width="236" height="46" rx="8" fill="#eef3fb" stroke="#2456b8" stroke-width="1.5"/><text x="170" y="134" font-size="14" text-anchor="middle" fill="#1a2233">src 里的 mod tests（可测私有）</text><rect x="52" y="176" width="236" height="46" rx="8" fill="#eef3fb" stroke="#8a4308" stroke-width="1.5"/><text x="170" y="204" font-size="14" text-anchor="middle" fill="#1a2233">tests 目录（只调 pub）</text><path d="M170 152V172" stroke="#8a4308" stroke-width="2.5"/><polygon points="170,174 164,164 176,164" fill="#8a4308"/><rect x="330" y="66" width="276" height="184" rx="12" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="468" y="92" font-size="16" font-weight="700" text-anchor="middle" fill="#8a4308">依赖与开关</text><rect x="348" y="106" width="112" height="40" rx="8" fill="#8a4308"/><text x="404" y="132" font-size="14" text-anchor="middle" fill="#ffffff">dependencies</text><rect x="474" y="106" width="114" height="40" rx="8" fill="#2456b8"/><text x="531" y="132" font-size="14" text-anchor="middle" fill="#ffffff">features</text><text x="468" y="172" font-size="14" text-anchor="middle" fill="#1a2233">default 留空：默认最轻</text><text x="468" y="198" font-size="14" text-anchor="middle" fill="#1a2233">full 打开可选依赖</text><text x="468" y="224" font-size="14" text-anchor="middle" fill="#5c6a80">不用到的功能不进二进制</text><text x="320" y="270" font-size="14" text-anchor="middle" fill="#5c6a80">测试默认并行跑，每个用例自己造数据才不会互相踩</text></svg>`, caption: `单元测试看内部，集成测试看门面；feature 决定哪部分被编进来。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `测试函数忘写 #[test]，cargo test 显示 0 tests，还以为都通过了。`,
          `在集成测试里调私有函数，编译不过：那是外部使用者的视角。`,
          `断言只用 if 加 panic，失败时没有左右值对照，排查全靠猜。`,
          `依赖版本写星号，某天构建突然拉到不兼容的大版本。`,
          `测试之间共享同一份文件，并行跑时互相覆盖，偶发失败。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给一个字符串截断函数写三个单元测试，覆盖空串、正好长度、超长。`,
          `在 tests 目录写一个集成测试，只调用公开接口。`,
          `给一个会 panic 的函数加 should_panic 测试。`,
          `在清单里加一个可选 feature，验证开关前后的构建差异。`,
          `把两个 crate 放进一个工作区，共用一份锁文件。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：单元测试测内部，集成测试测门面；feature 决定编不编，工作区决定放不放一起。` }
      ]
    },
    {
      id: `rum12`,
      title: `第 12 课 · 项目：命令行工具`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把前 11 课拼成一个能交付的命令行工具——读参数、读文件、算统计、输出结果、把错误交回终端，并用 cargo test 锁住行为。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `需求先定死：wc-lite 接收一个文件路径，默认输出行数、词数、字符数；路径缺失或文件读不到时，往 stderr 打一行原因，并以非零码退出。先有这份能验收的边界，再谈实现。` },
        { t: `p`, text: `架构分三层：main 把命令行参数变成路径，并决定退出码；lib 里的 stats 只接收文本、返回计数结构体，不知道文件与终端的存在；格式化把计数变成一行输出。这样测试只喂字符串，不用碰真实文件。参数解析不引第三方库，用循环加 match 逐个认；错误沿用第 8 课的 Result 与问号。` },
        { t: `p`, text: `比方：main 像前台，负责听客户要什么、出了问题怎么答复；lib 像后厨，只管把菜做出来，不管谁点；tests 像试菜员，拿一份标准菜单逐项对，不用跑到大堂里去尝。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `统计文本文件的行数、词数、字符数，和系统自带工具对得上。`,
          `用固定格式输出给脚本消费，字段顺序不随便变。`,
          `文件不存在时给出明确原因，退出码非零，管道里的下一步能感知失败。`,
          `同一份统计逻辑被单元测试和命令行两条路复用。`,
          `换平台构建不需要改代码，只换编译目标。`
        ]},
        { t: `h2`, text: `演示：关键代码` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一条数据流，三层各管一段</text><rect x="36" y="74" width="120" height="50" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="96" y="105" font-size="14" text-anchor="middle" fill="#1a2233">命令行参数</text><rect x="186" y="74" width="120" height="50" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="246" y="105" font-size="14" text-anchor="middle" fill="#1a2233">config 取路径</text><rect x="336" y="74" width="120" height="50" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="396" y="105" font-size="14" text-anchor="middle" fill="#1a2233">读文件</text><rect x="486" y="74" width="118" height="50" rx="9" fill="#2456b8"/><text x="545" y="105" font-size="14" text-anchor="middle" fill="#ffffff">stats 统计</text><path d="M160 99H182M310 99H332M460 99H482" stroke="#2456b8" stroke-width="2.5"/><polygon points="184,99 174,93 174,105" fill="#2456b8"/><polygon points="334,99 324,93 324,105" fill="#2456b8"/><polygon points="484,99 474,93 474,105" fill="#2456b8"/><rect x="486" y="160" width="118" height="50" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="545" y="191" font-size="14" text-anchor="middle" fill="#1a2233">Stats 结构</text><rect x="336" y="160" width="120" height="50" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="396" y="191" font-size="14" text-anchor="middle" fill="#1a2233">拼成一行</text><rect x="186" y="160" width="120" height="50" rx="9" fill="#2456b8"/><text x="246" y="191" font-size="14" text-anchor="middle" fill="#ffffff">打印到终端</text><path d="M545 128V156" stroke="#2456b8" stroke-width="2.5"/><polygon points="545,158 539,148 551,148" fill="#2456b8"/><path d="M482 185H460" stroke="#2456b8" stroke-width="2.5"/><polygon points="458,185 468,179 468,191" fill="#2456b8"/><path d="M332 185H310" stroke="#2456b8" stroke-width="2.5"/><polygon points="308,185 318,179 318,191" fill="#2456b8"/><text x="320" y="238" font-size="14" text-anchor="middle" fill="#8a4308">任一 Err 都走 stderr，按原因给出 1 或 2 的退出码</text><text x="320" y="266" font-size="14" text-anchor="middle" fill="#5c6a80">纯函数在中间，两端只负责搬运与答复</text></svg>`, caption: `参数进、文件进、计数出；中间那层不知道文件和终端的存在。` },
        { t: `p`, text: `先写最里层：stats 是纯函数，输入一段文本，输出三个计数。行数按换行切，词数按空白切，字符数按字符而不是字节算。` },
        { t: `code`, lang: `rust`, code: `#[derive(Debug, Default, PartialEq)]\npub struct Stats { pub lines: usize, pub words: usize, pub chars: usize }\npub fn stats(text: &str) -> Stats {\n    Stats {\n        lines: text.lines().count(),\n        words: text.split_whitespace().count(),\n        chars: text.chars().count(),\n    }\n}` },
        { t: `p`, text: `再写中间两层：config 只接受一个不以横杠开头的路径，其余返回用法说明；run 把文件读成文本并算出结果，读失败用问号把 io 错误往上交。失败原因留到 main 统一打印。` },
        { t: `code`, lang: `rust`, code: `fn config(args: &[String]) -> Result<String, String> {\n    match args.get(1) {\n        Some(p) if !p.starts_with('-') => Ok(p.clone()),\n        _ => Err(String::from("用法: wc-lite <文件>")),\n    }\n}` },
        { t: `code`, lang: `rust`, code: `use std::fs;\nfn run(path: &str) -> Result<String, Box<dyn std::error::Error>> {\n    let text = fs::read_to_string(path)?;\n    let s = wc_lite::stats(&text);\n    Ok(format!("{} {} {}", s.lines, s.words, s.chars))\n}` },
        { t: `p`, text: `main 只做三件事：收集参数、调 config 拿路径、调 run 拿结果。两类失败给不同退出码，脚本据此区分「用错了」还是「文件有问题」。` },
        { t: `code`, lang: `rust`, code: `fn main() {\n    let args: Vec<String> = std::env::args().collect();\n    let path = match config(&args) {\n        Ok(p) => p,\n        Err(m) => { eprintln!("{}", m); std::process::exit(2); }\n    };\n    match run(&path) {\n        Ok(out) => println!("{}", out),\n        Err(e) => { eprintln!("出错: {}", e); std::process::exit(1); }\n    }\n}` },
        { t: `h2`, text: `运行方式与验收清单` },
        { t: `p`, text: `在项目根目录用 cargo run 带两个横杠再传路径；cargo test 跑全部测试；cargo build --release 产出可分发的二进制。预期是终端打印三个数字，顺序为行数、词数、字符数。` },
        { t: `code`, lang: `bash`, code: `cargo run -- note.txt\ncargo test\ncargo build --release` },
        { t: `ul`, items: [
          `文件存在时，三个数字与系统 wc 对同一份文本的结果一致。`,
          `文件不存在时 stderr 有一行原因，退出码非零，用 echo $? 能验证。`,
          `参数缺失时打印用法并以 2 退出，不 panic、不打印栈。`,
          `空文件输出 0 0 0，只有换行的文件行数正确、词数为 0。`,
          `cargo test 全绿，覆盖空文件、单行、多行三种输入。`,
          `当前平台 release 构建通过；跨平台另记目标名与遇到的差异。`
        ]},
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `用 unwrap 读文件，路径错时 panic，用户只看到一堆栈信息。`,
          `把统计写进 main，测试只能启动整个进程，边界值根本覆盖不到。`,
          `字符数用 bytes 计数，中文文本算出来的数字比预期大。`,
          `路径里带空格没加引号，被 shell 拆成两个参数。`,
          `错误打到 stdout，脚本把错误当成正常输出继续处理。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `加一个 --json 开关，输出固定字段，并写一条测试验证字段名。`,
          `加一个 --top N，输出出现最多的 N 个词，用 HashMap 加排序。`,
          `把读文件失败与参数错误分成两个退出码，写测试分别验证。`,
          `在另一个目标平台上构建一次，记录遇到的平台差异。`,
          `给空文件与只有换行的文件各写一条测试，确认计数符合预期。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：命令行工具的门面是参数与退出码，后厨是纯函数；把统计从 main 里拆出来，测试和复用才有着落。` }
      ]
    }
  ]
};
