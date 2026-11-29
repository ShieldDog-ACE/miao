/* 喵站 · Java 掌握 正文分部 p2：第 7–12 课
 *
 * 导出 window.MIAO_JAVAM_P2 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 本机没有 Java 运行时，代码只做语法与逻辑自查，预期输出写在正文里。 */
window.MIAO_JAVAM_P2 = {
  chapters: [
    {
      id: `jm07`,
      title: `第 7 课 · 泛型：类型参数`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把类型当参数用，看懂通配符的读写边界，并知道类型擦除之后运行期还剩什么、不剩什么。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `泛型把类型当参数传。List<String> 在编译期就被检查：add 只收 String，get 直接返回 String，不用强转。好处是把 ClassCastException 从运行期提前到编译期——写错的那一刻红，而不是上线之后某个深夜红。容器类、工具方法、返回值包装，全靠这一层把类型约定写死。` },
        { t: `p`, text: `类型擦除：编译之后，泛型参数被抹成 Object 或它的上界，所以运行期拿不到 T 的真实类型。new T[10]、instanceof List<String> 都不允许；两个实参不同的 List 在运行期是同一个类，这也是泛型不能按实参重载的原因。想保留类型信息，只能显式传一个 Class<T> 对象进去。` },
        { t: `p`, text: `通配符解决「容器里装的是某种子类型」：List<? extends Number> 只能读，读出来至少是 Number；List<? super Integer> 只能写，写进去 Integer 一定安全。口诀是生产者用 extends、消费者用 super。反过来用会编译失败，不是编译器刁难，是它真的无法保证类型安全。` },
        { t: `p`, text: `泛型类里的静态成员不能引用类型参数，因为静态成员属于类本身，而 T 是每个实例各自定的；静态方法要泛型就自己声明一个 <T>。另外基本类型不能当实参，List<int> 不成立，只能写 List<Integer>，装箱拆箱的成本要心里有数。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个 Box<T> 容器，存取都带编译期检查，取出来不用强转。`,
          `写 sum(List<? extends Number>)，同时接受整数列表与小数列表。`,
          `用 Pair<A, B> 让方法一次返回两个不同类型的值，省一个临时类。`,
          `给工具方法加 <T extends Comparable<T>> 约束，让 max 能比较。`
        ]},
        { t: `h2`, text: `演示 1 · 一个类型安全的盒子` },
        { t: `p`, text: `Box 里存的是 T，编译器记住这个 T 是什么；set 和 get 因此都不需要强转，也不会拿到别的类型。` },
        { t: `code`, lang: `java`, code: `class Box<T> {\n    private T value;\n    void set(T v) { this.value = v; }\n    T get() { return value; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Box<String> b = new Box<>();\n        b.set("你好");\n        System.out.println(b.get().length());\n    }\n}` },
        { t: `p`, text: `预期输出 2。把 b 改成 Box<Integer> 之后，b.set("你好") 立刻编译失败，消息是「不兼容的类型：String 无法转换为 Integer」；而在没有泛型的年代，这行要到运行时强转时才炸。同一个类，实参不同就是两种类型，编译器各查各的。` },
        { t: `h2`, text: `演示 2 · 通配符让方法更通用` },
        { t: `p`, text: `如果参数写成 List<Number>，传 List<Integer> 是不行的——泛型不协变。用 ? extends Number 才能接住所有数字列表。` },
        { t: `code`, lang: `java`, code: `import java.util.*;\npublic class Sum {\n    static double sum(List<? extends Number> xs) {\n        double t = 0;\n        for (Number n : xs) t += n.doubleValue();\n        return t;\n    }\n    public static void main(String[] args) {\n        System.out.println(sum(List.of(1, 2, 3)));\n        System.out.println(sum(List.of(1.5, 2.5)));\n    }\n}` },
        { t: `p`, text: `预期输出 6.0 与 4.0。方法体里只能读，因为编译器只知道元素「至少是 Number」，不知道具体是哪个子类，往里 add 任何值都可能破坏原列表的类型。这条限制就是 PECS 里「生产者用 extends」的实际来源。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">编译期各查各的，运行期只剩一个 List</text><rect x="40" y="72" width="180" height="58" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="130" y="96" font-size="15" text-anchor="middle" fill="#1a2233">List&lt;String&gt;</text><text x="130" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">add 只收 String</text><rect x="40" y="150" width="180" height="58" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="130" y="174" font-size="15" text-anchor="middle" fill="#1a2233">List&lt;Integer&gt;</text><text x="130" y="196" font-size="14" text-anchor="middle" fill="#5c6a80">add 只收 Integer</text><path d="M224 101C270 101 286 126 330 126" fill="none" stroke="#2456b8" stroke-width="2.5"/><path d="M224 179C270 179 286 154 330 154" fill="none" stroke="#2456b8" stroke-width="2.5"/><polygon points="334,130 324,123 324,133" fill="#2456b8"/><polygon points="334,158 324,151 324,161" fill="#2456b8"/><text x="276" y="84" font-size="14" fill="#2456b8">编译</text><rect x="340" y="88" width="260" height="104" rx="11" fill="#2456b8"/><text x="470" y="114" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">运行期：同一个 List</text><text x="470" y="140" font-size="14" text-anchor="middle" fill="#dce7f8">元素位置只存 Object 引用</text><text x="470" y="164" font-size="14" text-anchor="middle" fill="#dce7f8">泛型参数已被擦除</text><text x="320" y="228" font-size="14" text-anchor="middle" fill="#8a4308">new T[] 与 instanceof List&lt;String&gt; 都不成立</text><text x="320" y="252" font-size="14" text-anchor="middle" fill="#5c6a80">要在运行期保留类型，就显式传一个 Class&lt;T&gt; 进去</text></svg>`, caption: `泛型是编译期的记账方式，擦除之后运行期只看见 List 和 Object 引用。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为 List<Object> 能接 List<String>。泛型不协变，要通用就写 List<?>。`,
          `在 ? extends 的列表里 add。编译报错，因为你不知道它实际装的是哪个子类。`,
          `认为擦除之后还能拿到 T。new T()、T.class 都不合法，只能传 Class<T>。`,
          `把基本类型塞进泛型。List<int> 不成立，写成 List<Integer>，注意装箱开销。`,
          `静态方法里直接用类的 T。静态上下文没有实例的 T，必须自己声明 <T>。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 Pair<A, B>，提供 first 与 second 两个取值方法，再用两种不同类型实例化。`,
          `写一个方法把任意 List<? extends Number> 转成 double 数组，说明为什么参数不能写成 List<Number>。`,
          `给 Box 加一个 map 方法，接收一个函数把 T 变成 R，返回 Box<R>。`,
          `写一个泛型方法 max，约束 T 必须可比较，传字符串列表验证能取到最大值。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：泛型只在编译期记账，擦除之后只剩 Object；读用 extends、写用 super，别在静态上下文里找 T。` }
      ]
    },
    {
      id: `jm08`,
      title: `第 8 课 · 异常：错误怎么传`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：弄清异常沿调用栈怎么走、受检与运行时的分界，学会用 try-with-resources 把资源关干净。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `异常沿调用栈往上抛，直到有人 catch；没人接就由线程的默认处理器打印栈并结束这一条执行路径。抛出的异常对象带着类型、消息和栈轨迹，catch 按类型匹配，先具体后宽泛。把父类 catch 写在前面，编译会报「异常已被捕获」，因为后面的子类分支永远走不到。` },
        { t: `p`, text: `受检异常由编译器强制处理：要么当场 catch，要么在方法签名上 throws 往上交，交给调用方决定。运行时异常不强制，通常代表编程错误，比如空指针、数组越界、参数非法。Error 表示虚拟机层面的问题，业务代码不该 catch 它，接住了也做不了什么。` },
        { t: `p`, text: `try-with-resources 把「一定要关」的资源写在 try 后面的括号里，作用域结束自动 close，关闭顺序与声明顺序相反。close 本身也抛异常时，它不会盖掉主异常，而是作为被抑制异常挂在主异常上，用 getSuppressed 能看到。finally 仍然会执行，但在里面写 return 会把正在抛的异常吞掉。` },
        { t: `p`, text: `异常不该当流程控制。能预判的失败，比如查不到记录，用返回值或 Optional 表达；真正意外的情况才抛异常。自定义异常携带错误码和上下文，上层按码翻译成用户提示，比在上层用字符串匹配消息稳得多。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `读文件的方法声明 throws IOException，让调用方决定怎么提示用户。`,
          `参数校验失败抛 IllegalArgumentException，附上非法值，日志一眼看出。`,
          `用 try-with-resources 持有 BufferedReader，异常路径也不漏关。`,
          `自定义异常携带错误码，上层按码翻译成提示，不靠消息文本。`
        ]},
        { t: `h2`, text: `演示 1 · 资源一定要关` },
        { t: `p`, text: `括号里的 BufferedReader 会在 try 结束时自动关闭，不管正常走完还是抛了异常。下面假设 a.txt 不存在。` },
        { t: `code`, lang: `java`, code: `import java.io.*;\npublic class Read {\n    public static void main(String[] args) {\n        try (BufferedReader r = new BufferedReader(new FileReader("a.txt"))) {\n            System.out.println(r.readLine());\n        } catch (IOException e) {\n            System.out.println("读失败：" + e.getMessage());\n        }\n    }\n}` },
        { t: `p`, text: `预期输出 读失败：a.txt (No such file or directory)。异常从 new FileReader 抛出，try 体一个字都没执行，但资源声明失败时不会留下半开的东西。把文件建好再跑，它打印第一行；无论哪条路径，流都被关掉了。` },
        { t: `h2`, text: `演示 2 · 受检与运行时的差别` },
        { t: `p`, text: `parse 对 null 主动抛参数异常，对格式错误则交给 Integer.parseInt，它抛的是运行时异常。` },
        { t: `code`, lang: `java`, code: `public class Check {\n    static int parse(String s) {\n        if (s == null) throw new IllegalArgumentException("s 不能为 null");\n        return Integer.parseInt(s);\n    }\n    public static void main(String[] args) {\n        System.out.println(parse("42"));\n        System.out.println(parse("四十二"));\n    }\n}` },
        { t: `p`, text: `第一行输出 42；第二行抛 java.lang.NumberFormatException，消息是 For input string: "四十二"，栈从 parseInt 一路打上来，进程以非零码退出。这两个异常都不需要 throws 声明，因为它们是运行时异常；若换成读文件，编译器会盯着你写 catch 或 throws。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">try-with-resources：主异常带着被抑制的关闭异常</text><rect x="30" y="72" width="150" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="105" y="96" font-size="14" text-anchor="middle" fill="#1a2233">try 块</text><text x="105" y="118" font-size="14" text-anchor="middle" fill="#8a4308">抛 IOException</text><path d="M184 103H236" stroke="#2456b8" stroke-width="3"/><polygon points="240,103 230,97 230,109" fill="#2456b8"/><rect x="244" y="72" width="150" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="319" y="96" font-size="14" text-anchor="middle" fill="#1a2233">自动 close()</text><text x="319" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">顺序与声明相反</text><path d="M398 103H450" stroke="#8a4308" stroke-width="3"/><polygon points="454,103 444,97 444,109" fill="#8a4308"/><rect x="458" y="72" width="152" height="62" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="534" y="96" font-size="14" text-anchor="middle" fill="#1a2233">close 也抛了</text><text x="534" y="118" font-size="14" text-anchor="middle" fill="#8a4308">不覆盖主异常</text><rect x="120" y="168" width="400" height="58" rx="11" fill="#2456b8"/><text x="320" y="192" font-size="14" text-anchor="middle" fill="#ffffff">主异常照常抛给调用方</text><text x="320" y="213" font-size="14" text-anchor="middle" fill="#dce7f8">关闭时的异常挂在 suppressed 上</text><path d="M320 138V164" stroke="#2456b8" stroke-width="2.5" stroke-dasharray="6 5"/><polygon points="320,166 314,156 326,156" fill="#2456b8"/><text x="320" y="252" font-size="14" text-anchor="middle" fill="#5c6a80">finally 里 return 会吞掉正在抛的异常，这一点比关资源更隐蔽</text></svg>`, caption: `资源声明在括号里，关闭由编译器保证；关闭时出的错只做附注，不抢主异常的位置。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `先 catch Exception 再 catch IOException。编译报「异常已被捕获」，子类分支成了死代码。`,
          `catch 之后只打印一句「出错了」。栈、类型、上下文全丢，线上无法定位。`,
          `在 finally 里 return。正在抛的异常被静默吞掉，调用方以为一切正常。`,
          `资源不关，靠垃圾回收兜底。文件句柄和连接池会被耗光，表现为「Too many open files」。`,
          `把受检异常包成 RuntimeException 随手往上扔。上层没准备，整个请求直接 500。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个方法读文件第一行，分别用 throws 和 catch 两种方式处理 IOException，比较调用方代码。`,
          `自定义一个带错误码的异常，在参数校验处抛出，上层按码输出不同提示。`,
          `写一段在 finally 里 return 的代码，观察异常是否还能被外层捕获。`,
          `把一段手动 close 的代码改成 try-with-resources，列出改完后删掉的行。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：受检异常逼你表态，运行时异常多半是你写错了；资源交给括号，异常别拿来当 if 用。` }
      ]
    },
    {
      id: `jm09`,
      title: `第 9 课 · IO：字符编码`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清字节流与字符流各自处理什么，弄清乱码是怎么产生的，并会用缓冲与 UTF-8 稳定地读写文本。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `文件在磁盘上是字节，InputStream 与 OutputStream 处理的就是这些原始字节，一一对应，不解释内容。字符流 Reader 与 Writer 在字节和 char 之间加了一层解码器：读的时候按指定编码把字节翻成字符，写的时候再翻回字节。内存里一个 char 是 16 位，常用汉字一个 char 就够，超出基本平面的字符要占两个。` },
        { t: `p`, text: `乱码只有一个来源：写和读用的编码不一致。用 UTF-8 写、用 GBK 读，同一串字节被按错误的表解释，就成了问号或方块。所以要显式指定编码，不要依赖平台默认：FileReader 用的是系统默认编码，换台机器结果就变；Files.newBufferedReader 默认 UTF-8，行为确定。` },
        { t: `p`, text: `缓冲解决的是调用次数。每 read 一个字节就是一次系统调用，用户态和内核态来回切，时间都花在切换上；Buffered 系列先在内存攒一块，默认 8KB 左右，再批量交给下层。关闭最外层会连带关掉内层，所以只需要关一个，包装顺序是缓冲流包在文件流外面。` },
        { t: `p`, text: `处理图片、压缩包这类二进制必须用字节流，字符流会经过解码器，字节被改动，文件直接损坏。文本才用字符流。大文件要逐行读，不要 readAllLines 整个吃进内存，几百万行足以把堆撑爆。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `按行读日志文件，显式用 UTF-8 解码，中文不乱码。`,
          `复制图片用字节流，保证每个字节原样过去。`,
          `大文件逐行处理，内存占用与文件大小无关。`,
          `写 CSV 时用 BufferedWriter 加 newLine，跨平台换行一致。`
        ]},
        { t: `h2`, text: `演示 1 · 显式编码读写文本` },
        { t: `p`, text: `Files 这组工具方法把打开、读写、关闭都包好了，只要把编码写清楚，就不会随机器漂移。` },
        { t: `code`, lang: `java`, code: `import java.nio.charset.StandardCharsets;\nimport java.nio.file.*;\nimport java.util.List;\npublic class Lines {\n    public static void main(String[] args) throws Exception {\n        Path p = Path.of("note.txt");\n        Files.writeString(p, "第一行\\n第二行\\n", StandardCharsets.UTF_8);\n        List<String> lines = Files.readAllLines(p, StandardCharsets.UTF_8);\n        System.out.println(lines.size() + " " + lines.get(0));\n    }\n}` },
        { t: `p`, text: `预期输出 2 第一行。写入时那个换行符让文件有两行，读回来是两条记录。把两处 UTF_8 都换成 GBK 再跑，中文照样正确，因为写和读一致；只改一处，第二行就会变成乱码——乱码从来不是文件坏了，是两边的表不一样。` },
        { t: `h2`, text: `演示 2 · 字节流复制，一个字节都不改` },
        { t: `p`, text: `复制二进制不要经过 Reader。下面用 8KB 的数组当搬运工，读多少写多少。` },
        { t: `code`, lang: `java`, code: `import java.io.*;\npublic class Copy {\n    public static void main(String[] args) throws IOException {\n        try (InputStream in = new FileInputStream("in.bin");\n             OutputStream out = new FileOutputStream("out.bin")) {\n            byte[] buf = new byte[8192];\n            int n;\n            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);\n        }\n    }\n}` },
        { t: `p`, text: `跑完 in.bin 与 out.bin 大小应完全一致。read 返回实际读到的字节数，最后一批往往不满，所以 write 必须带长度参数，不能把整个数组都写出去，否则文件尾部会多出上一次的残留数据。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">字节与字符之间，隔着一次解码和一次编码</text><rect x="30" y="86" width="130" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="95" y="110" font-size="15" text-anchor="middle" fill="#1a2233">磁盘字节</text><text x="95" y="132" font-size="14" text-anchor="middle" fill="#5c6a80">E4 B8 AD</text><path d="M164 117H212" stroke="#2456b8" stroke-width="3"/><polygon points="216,117 206,111 206,123" fill="#2456b8"/><rect x="220" y="86" width="140" height="62" rx="10" fill="#2456b8"/><text x="290" y="110" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">解码 UTF-8</text><text x="290" y="132" font-size="14" text-anchor="middle" fill="#dce7f8">按表翻成字符</text><path d="M364 117H412" stroke="#2456b8" stroke-width="3"/><polygon points="416,117 406,111 406,123" fill="#2456b8"/><rect x="420" y="86" width="130" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="485" y="110" font-size="15" text-anchor="middle" fill="#1a2233">内存字符</text><text x="485" y="132" font-size="14" text-anchor="middle" fill="#5c6a80">一个 char 16 位</text><rect x="90" y="180" width="460" height="50" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="320" y="211" font-size="14" text-anchor="middle" fill="#8a4308">写出去时再按同一张表编码，两张表不一致就出乱码</text><text x="320" y="258" font-size="14" text-anchor="middle" fill="#5c6a80">二进制文件必须走字节流，字符流会改掉原始字节</text></svg>`, caption: `字节是事实，字符是解释；解释用的表两边必须一致。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `用 FileReader 读 UTF-8 文件。它用系统默认编码，换台机器就乱码。`,
          `用字符流复制图片。解码器把非法字节替换成问号，文件打不开。`,
          `write(buf) 不带长度。最后一批不满 8KB 时，文件尾部多出脏数据。`,
          `读完不关流。句柄越积越多，最后报 Too many open files。`,
          `用 readAllLines 读几百 MB 的日志。堆直接 OutOfMemoryError。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个方法统计文件里有几个字，要求显式用 UTF-8 读，并说明为什么不能用字节数除以二。`,
          `用字节流复制一个文件，再故意用字符流复制一次，比较两个结果的大小。`,
          `用 BufferedWriter 写十行 CSV，字段里含逗号，设计一个简单的转义规则。`,
          `写一个逐行读取并过滤关键词的程序，要求内存里任何时刻只有一行。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：字节是原始事实，字符是解码结果；两张表对齐，乱码就没有了。` }
      ]
    },
    {
      id: `jm10`,
      title: `第 10 课 · 线程：并发起步`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清 start 与 run、看清 count++ 为什么会被切坏，并能用 synchronized 把一个共享计数器改对。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `线程是操作系统调度的最小单位，同一进程里的线程共享堆和方法区，各自有独立的栈和程序计数器。new Thread 只是建了一个对象，start() 才向系统申请真正的线程、进入就绪队列；直接调 run() 就是普通方法调用，还在当前线程里跑，等于没开线程。` },
        { t: `p`, text: `竞态来自非原子操作。count++ 实际是读、加、写三步，两步之间随时可能被切走。两个线程都读到 100，各自算出 101 再写回，最终就是 101，少加了一次。synchronized 给对象加监视器锁，同一时刻只有一个线程能进临界区；退出时还会把改动刷回主内存，顺带解决可见性。` },
        { t: `p`, text: `锁的粒度要小，锁共享状态本身，别锁整个方法；锁对象要固定，别锁 String 常量、包装类缓存对象或每次 new 出来的东西，否则两把锁根本不在同一扇门上。volatile 只保证可见性和禁止重排，不保证原子；AtomicInteger 用 CAS 做无锁自增，单个计数器够用。` },
        { t: `p`, text: `线程不是越多越好：每个线程占一段栈空间，切换也要成本。任务多时用线程池复用线程、用队列削峰，提交任务走 ExecutorService，别手动 new 一大把。守护线程在主线程结束时不会阻止进程退出，适合做后台清理。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `用线程池并发下载多个文件，主线程等结果汇总。`,
          `给共享计数器加锁，跑一万次乘二线程得到准确值。`,
          `把任务写成 Runnable，交给线程池复用，而不是每个任务新建线程。`,
          `后台线程设成守护线程，主线程退出时它不阻塞进程结束。`
        ]},
        { t: `h2`, text: `演示 1 · 没加锁的计数器` },
        { t: `p`, text: `两个线程各加一万次，理论上应该是两万。下面这段故意不加任何同步。` },
        { t: `code`, lang: `java`, code: `public class Count {\n    static int n = 0;\n    public static void main(String[] args) throws Exception {\n        Runnable task = () -> { for (int i = 0; i < 10000; i++) n++; };\n        Thread t1 = new Thread(task);\n        Thread t2 = new Thread(task);\n        t1.start(); t2.start();\n        t1.join(); t2.join();\n        System.out.println(n);\n    }\n}` },
        { t: `p`, text: `预期输出通常小于 20000，而且每次跑都不一样——具体少多少取决于调度，可能只差几十，也可能差几千。这不是环境问题，是读改写被交错了。join 只是让主线程等两个线程跑完，它不提供任何互斥。` },
        { t: `h2`, text: `演示 2 · 一把锁把结果钉住` },
        { t: `p`, text: `把自增抽成一个 static synchronized 方法，锁的是 Count 这个类对象，两个线程就必须排队进去。` },
        { t: `code`, lang: `java`, code: `public class Safe {\n    static int n = 0;\n    static synchronized void inc() { n++; }\n    public static void main(String[] args) throws Exception {\n        Runnable task = () -> { for (int i = 0; i < 10000; i++) inc(); };\n        Thread t1 = new Thread(task);\n        Thread t2 = new Thread(task);\n        t1.start(); t2.start();\n        t1.join(); t2.join();\n        System.out.println(n);\n    }\n}` },
        { t: `p`, text: `预期输出稳定是 20000，跑多少次都一样。锁把读、加、写三步圈进同一个临界区，中途不会被切走；退出临界区时还会把 n 的新值刷回主内存，所以另一个线程下次进来读到的是最新值，而不是自己栈里的旧副本。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">两个线程各加一次，内存里只多加了一次</text><rect x="40" y="70" width="250" height="46" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="165" y="99" font-size="14" text-anchor="middle" fill="#1a2233">T1 读到 n = 100</text><rect x="350" y="70" width="250" height="46" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="475" y="99" font-size="14" text-anchor="middle" fill="#1a2233">T2 读到 n = 100</text><path d="M165 120V142M475 120V142" stroke="#2456b8" stroke-width="3"/><polygon points="165,146 159,136 171,136" fill="#2456b8"/><polygon points="475,146 469,136 481,136" fill="#2456b8"/><rect x="40" y="148" width="250" height="46" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="165" y="177" font-size="14" text-anchor="middle" fill="#1a2233">各自算得 101</text><rect x="350" y="148" width="250" height="46" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="475" y="177" font-size="14" text-anchor="middle" fill="#1a2233">各自算得 101</text><path d="M165 198V222M475 198V222" stroke="#8a4308" stroke-width="3"/><polygon points="165,226 159,216 171,216" fill="#8a4308"/><polygon points="475,226 469,216 481,216" fill="#8a4308"/><rect x="180" y="228" width="280" height="46" rx="9" fill="#8a4308"/><text x="320" y="257" font-size="14" text-anchor="middle" fill="#ffffff">先后写回，n 最终是 101</text><text x="320" y="288" font-size="14" text-anchor="middle" fill="#5c6a80">读改写不是原子操作，中间被切走就丢一次更新</text></svg>`, caption: `两个线程都把 100 算成 101，谁后写谁赢；锁的作用是把这三步圈成一步。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `调 run() 而不是 start()。任务在当前线程里顺序跑完，完全没有并发。`,
          `加锁对象不一致。一个锁 this、一个锁 Class，两个临界区互不排斥。`,
          `锁 String 常量或 Integer 缓存对象。别的代码也在锁同一个对象，死锁风险凭空出现。`,
          `以为 volatile 能保证自增正确。它只解决可见性，count++ 照样丢更新。`,
          `每个请求 new 一个线程。并发一上来线程数爆炸，内存与切换成本把服务拖死。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把演示 1 跑几遍，记录每次输出，解释为什么不是固定值。`,
          `用 AtomicInteger 改写演示 2，验证结果同样是 20000。`,
          `写一个两个线程互相等待对方锁的小例子，观察它卡住，再说明怎么避免。`,
          `用 ExecutorService 提交十个任务，主线程收集结果后关闭线程池。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：start 才是开线程，run 只是普通调用；共享的可变状态要么加锁，要么换成原子类型。` }
      ]
    },
    {
      id: `jm11`,
      title: `第 11 课 · Maven：依赖与构建`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：读懂 pom 里的坐标、依赖范围与插件，知道 mvn package 背后按什么顺序干活，以及依赖冲突为什么会悄悄选错版本。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `Maven 用 pom.xml 描述一个项目：坐标（groupId、artifactId、version）、依赖、构建插件。执行 mvn 时它先看本地仓库 .m2，没有就按坐标去远程仓库下载，存下来复用。依赖会传递：你依赖 A，A 依赖 B，B 也会进 classpath。版本冲突时按两条规则选一个——路径最短优先，同深度先声明优先。` },
        { t: `p`, text: `依赖范围决定这个 jar 在哪些阶段出现：compile 是默认，编译、测试、运行、打包全在；test 只在测试编译与测试运行；provided 编译时有、打包不带，典型是 servlet-api，运行时容器会提供；runtime 编译不需要、运行需要，比如 JDBC 驱动。范围写错，症状是「本地能跑，打出来的包一启动就 ClassNotFound」。` },
        { t: `p`, text: `生命周期是一串阶段：validate、compile、test、package、verify、install、deploy。执行靠后的阶段会自动先跑前面的，所以 package 会先编译再跑测试，测试不过就打不出包。插件绑定在阶段上干活：compiler 插件决定 Java 版本，surefire 跑测试，shade 打可执行 fat jar。` },
        { t: `p`, text: `目录结构是约定：源码放 src/main/java，资源放 src/main/resources，测试放 src/test/java，产物进 target。别自己改，改了插件就找不到文件。多模块项目用父 pom 统一版本，子模块只写差异，升级依赖时一处改完全部生效。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `用 archetype 生成项目骨架，省得手抄目录结构。`,
          `把 JUnit 标成 test 范围，测试库不会被打进产物。`,
          `用 dependency:tree 找出同一个库的两个版本，排除旧的那个。`,
          `用 shade 插件打一个带 Main-Class 的 jar，java -jar 直接跑。`
        ]},
        { t: `h2`, text: `演示 1 · 一份最小可用的 pom` },
        { t: `p`, text: `这份 pom 只做三件事：声明坐标、定 Java 版本、引入测试库。JUnit 的 scope 写成 test，打包时不会进 lib。` },
        { t: `code`, lang: `text`, code: `<project>\n  <modelVersion>4.0.0</modelVersion>\n  <groupId>cn.miao</groupId>\n  <artifactId>bookcase</artifactId>\n  <version>1.0.0</version>\n  <properties>\n    <maven.compiler.release>17</maven.compiler.release>\n  </properties>\n  <dependencies>\n    <dependency><groupId>org.junit.jupiter</groupId><artifactId>junit-jupiter</artifactId><version>5.10.2</version><scope>test</scope></dependency>\n  </dependencies>\n</project>` },
        { t: `p`, text: `artifactId 与 version 一起决定产物的文件名：target/bookcase-1.0.0.jar。maven.compiler.release 写成 17 之后，源码里用 18 才有的语法，编译阶段直接报错，不会等到运行期才暴露。` },
        { t: `h2`, text: `演示 2 · 四条命令看构建` },
        { t: `p`, text: `下面四条命令覆盖了日常最常用的动作：清、打包、看依赖树、跑产物。` },
        { t: `code`, lang: `bash`, code: `mvn -q clean package\nmvn dependency:tree\nmvn -q test\njava -jar target/bookcase-1.0.0.jar` },
        { t: `p`, text: `package 会依次跑编译与测试，测试红了就不会生成 jar；dependency:tree 打出一棵树，同一个库出现两个版本时，被选中的那个后面标着 omitted for conflict，据此决定排除谁；最后一条能跑起来，说明 MANIFEST 里的 Main-Class 写对了。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">mvn package 走一条阶段链，产物落进 target</text><rect x="24" y="76" width="86" height="54" rx="9" fill="#ffffff" stroke="#5c6a80" stroke-width="1.5"/><text x="67" y="99" font-size="14" text-anchor="middle" fill="#1a2233">validate</text><text x="67" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">检查</text><rect x="126" y="76" width="86" height="54" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="169" y="99" font-size="14" text-anchor="middle" fill="#1a2233">compile</text><text x="169" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">编译</text><rect x="228" y="76" width="86" height="54" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="271" y="99" font-size="14" text-anchor="middle" fill="#1a2233">test</text><text x="271" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">跑测试</text><rect x="330" y="76" width="96" height="54" rx="9" fill="#2456b8"/><text x="378" y="99" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">package</text><text x="378" y="118" font-size="14" text-anchor="middle" fill="#dce7f8">打成 jar</text><rect x="442" y="76" width="86" height="54" rx="9" fill="#ffffff" stroke="#5c6a80" stroke-width="1.5"/><text x="485" y="99" font-size="14" text-anchor="middle" fill="#1a2233">install</text><text x="485" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">进本地库</text><rect x="544" y="76" width="80" height="54" rx="9" fill="#ffffff" stroke="#5c6a80" stroke-width="1.5"/><text x="584" y="99" font-size="14" text-anchor="middle" fill="#1a2233">deploy</text><text x="584" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">推远程</text><path d="M112 103H122M214 103H224M316 103H326M428 103H438M530 103H540" stroke="#2456b8" stroke-width="2.5"/><polygon points="124,103 118,99 118,107" fill="#2456b8"/><polygon points="226,103 220,99 220,107" fill="#2456b8"/><polygon points="328,103 322,99 322,107" fill="#2456b8"/><polygon points="440,103 434,99 434,107" fill="#2456b8"/><polygon points="542,103 536,99 536,107" fill="#2456b8"/><rect x="120" y="164" width="180" height="54" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="210" y="187" font-size="14" text-anchor="middle" fill="#1a2233">本地仓库 .m2</text><text x="210" y="207" font-size="14" text-anchor="middle" fill="#8a4308">没有就去远程下载</text><rect x="340" y="164" width="180" height="54" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="430" y="187" font-size="14" text-anchor="middle" fill="#1a2233">依赖范围</text><text x="430" y="207" font-size="14" text-anchor="middle" fill="#8a4308">compile test provided</text><path d="M300 191H336" stroke="#8a4308" stroke-width="2.5"/><polygon points="338,191 328,185 328,197" fill="#8a4308"/><text x="320" y="252" font-size="14" text-anchor="middle" fill="#5c6a80">测试不过，package 直接失败，不会生成半成品</text><text x="320" y="276" font-size="14" text-anchor="middle" fill="#5c6a80">范围写错，常见症状是打完包启动就 ClassNotFound</text></svg>`, caption: `阶段链决定谁先跑，仓库决定 jar 从哪来，范围决定哪些依赖进包。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `依赖不加 scope，测试库被打进产物。包体变大，还可能带入冲突的类。`,
          `pom 里写死旧版本，覆盖了传递依赖的新版本，运行期方法找不到。`,
          `自己改目录结构。surefire 找不到测试，mvn test 显示零个用例。`,
          `本地手动拷 jar 进 lib。换台机器就构建失败，依赖必须写进 pom。`,
          `不看依赖树就加排除。排除多了，运行期缺类，报错位置离原因很远。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给一份 pom 加 JUnit 依赖并把范围设成 test，说明打包产物里为什么看不到它。`,
          `用 dependency:tree 找一个出现两次的库，写下你排除哪一个、依据是什么。`,
          `配置 maven-shade-plugin，打一个能 java -jar 直接运行的包。`,
          `把 compiler 的 release 从 17 改成 11，找一处新语法看它怎么报错。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：pom 定坐标与依赖，阶段链定执行顺序，范围决定谁进包；构建能重复，才算工程。` }
      ]
    },
    {
      id: `jm12`,
      title: `第 12 课 · 项目：命令行图书柜`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把前 11 课拼成一个能跑的命令行图书柜，从需求、分层、关键代码到验收清单走一遍，最后能在终端里演示增删改查与借还。` },
        { t: `h2`, text: `需求：先把命令写死` },
        { t: `p`, text: `命令行程序只有一个入口：读一行命令，按空格切开，第一个词是动作，后面是参数。先把命令表定死，代码只围绕这张表长，别一边写一边改语法。下面六条命令就够撑起一个可演示的项目。` },
        { t: `ul`, items: [
          `add 书名 作者：新增一本书，自动分配编号，同名同作者拒绝。`,
          `list [关键字]：列出全部，或只列书名、作者含关键字的那些。`,
          `borrow 编号 与 return 编号：借出与归还，已借出的不能再借。`,
          `remove 编号：删除一本书，借出状态的书不许删。`,
          `save：把当前数据写回 books.txt，启动时自动读回。`
        ]},
        { t: `h2`, text: `架构：三层各管一件事` },
        { t: `p`, text: `Book 是不可变值对象，字段编号、书名、作者、借出状态；BookRepository 只负责增删改查与按条件筛选；BookStore 负责把仓库读写到文件；Main 只做命令解析与输出。依赖方向从上到下，谁都不认识终端以外的世界。` },
        { t: `p`, text: `分层的好处是测试只测仓库和解析，不需要真的敲命令。第 8 课的异常在这里落地：编号不存在就抛自定义的 BookNotFoundException，Main 接住后打印一句人话，而不是把栈轨迹甩给用户。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一条命令从终端走到文件，再走回来</text><rect x="40" y="70" width="150" height="54" rx="10" fill="#2456b8"/><text x="115" y="94" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">Main</text><text x="115" y="114" font-size="14" text-anchor="middle" fill="#dce7f8">解析与输出</text><rect x="245" y="70" width="150" height="54" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="94" font-size="15" text-anchor="middle" fill="#1a2233">BookRepository</text><text x="320" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">增删改查与筛选</text><rect x="450" y="70" width="150" height="54" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="525" y="94" font-size="15" text-anchor="middle" fill="#1a2233">BookStore</text><text x="525" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">读写文件</text><path d="M194 97H240M399 97H446" stroke="#2456b8" stroke-width="3"/><polygon points="242,97 232,91 232,103" fill="#2456b8"/><polygon points="448,97 438,91 438,103" fill="#2456b8"/><rect x="180" y="176" width="280" height="54" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="320" y="199" font-size="14" text-anchor="middle" fill="#1a2233">Book：编号 书名 作者 借出状态</text><text x="320" y="220" font-size="14" text-anchor="middle" fill="#8a4308">不可变值对象，改状态就换一个新对象</text><path d="M320 172V144" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="6 5"/><polygon points="320,142 314,152 326,152" fill="#8a4308"/><text x="320" y="262" font-size="14" text-anchor="middle" fill="#5c6a80">Main 不碰文件，仓库不认识终端；换存储只动 BookStore</text><text x="320" y="284" font-size="14" text-anchor="middle" fill="#5c6a80">测试绕开 Main，直接对仓库与解析写断言</text></svg>`, caption: `命令解析、业务仓库、文件存储各占一层，依赖单向往下。` },
        { t: `h2`, text: `关键代码 1 · 命令解析` },
        { t: `p`, text: `解析只做一件事：把一行文本变成动作与参数。切分用空白正则并限制成两段，这样书名里的空格能保留下来；未知命令立刻报错，不要猜。` },
        { t: `code`, lang: `java`, code: `import java.util.List;\npublic class Command {\n    final String action;\n    final String arg;\n    Command(String line) {\n        String[] parts = line.trim().split("\\\\s+", 2);\n        this.action = parts[0];\n        this.arg = parts.length > 1 ? parts[1] : "";\n    }\n    static boolean known(String a) { return List.of("add", "list", "borrow", "return", "remove", "save").contains(a); }\n}` },
        { t: `p`, text: `split 的第二个参数 2 是关键：不加它，带空格的书名会被切成多段，只能取到第一个词。动作白名单放在 known 里，Main 先查再分发，拼错的命令当场得到提示，而不是走进某个分支什么都不做。` },
        { t: `h2`, text: `关键代码 2 · 仓库与持久化` },
        { t: `p`, text: `仓库用 LinkedHashMap 保住插入顺序，编号自增；筛选交给 stream，条件只有一个关键字。` },
        { t: `code`, lang: `java`, code: `class BookRepository {\n    private final Map<Integer, Book> books = new LinkedHashMap<>();\n    private int nextId = 1;\n    Book add(String title, String author) {\n        Book b = new Book(nextId++, title, author);\n        books.put(b.id(), b);\n        return b;\n    }\n    List<Book> search(String key) {\n        return books.values().stream().filter(b -> b.title().contains(key) || b.author().contains(key)).toList();\n    }\n}` },
        { t: `p`, text: `这段是仓库的核心方法，省略了 import 与 Book 的定义。注意 add 里先自增编号再建对象，避免两本书拿到同一个号。BookStore 的职责是把 books 的每一行写成「编号|书名|作者|是否借出」，读回时按竖线切开；用第 9 课的 UTF-8 显式读写，中文才不会随机器变。` },
        { t: `h2`, text: `运行方式与验收清单` },
        { t: `p`, text: `用 Maven 构建：mvn -q package 之后执行 java -jar target/bookcase-1.0.0.jar；也可以在 IDE 里直接跑 Main。启动读 books.txt，输入 save 或退出时写回。` },
        { t: `ul`, items: [
          `连续 add 三本，list 输出三行，编号从 1 开始递增。`,
          `borrow 1 之后 list 显示已借出；再次 borrow 1 提示已借出，而不是覆盖状态。`,
          `remove 一本借出中的书，程序拒绝并保持数据不变。`,
          `重启程序，之前的修改仍在，说明保存与加载都对。`,
          `输入不存在的编号，输出「编号 9 不存在」，而不是一整段栈轨迹。`
        ]},
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `用书名当键。同名书互相覆盖，改成自增编号当键。`,
          `每次操作都读写整个文件。数据一大就卡，改成启动读一次、退出写一次。`,
          `命令切分用单空格。多个空格会切出空串，用空白正则并限制两段。`,
          `借出状态存成两个字段。标记与借阅人不同步，只留一个状态源。`,
          `Main 里塞满业务逻辑。命令一多就改不动，分层就是为了让测试绕开终端。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给 list 加按借出状态筛选，命令写成 list out。`,
          `给 borrow 增加借阅人与日期，保存后重启仍能读回这两项。`,
          `写三个 JUnit 测试：重复添加、借已借出的书、删除不存在的编号。`,
          `把文件存储改成每行一条 JSON，并保证旧格式的文件仍能读入。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：先把命令表定死，再让每一层只做一件事；能靠命令示例与异常路径验完，这个项目才算能拿出手。` }
      ]
    },
  ],
};
