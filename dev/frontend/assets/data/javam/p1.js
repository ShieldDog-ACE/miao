/* 喵站 · Java 掌握 正文分部 p1：第 1–6 课
 *
 * 导出 window.MIAO_JAVAM_P1 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 本机没有 Java 运行时，代码只做语法与逻辑自查，预期输出写在正文里。 */
window.MIAO_JAVAM_P1 = {
  chapters: [
    {
      id: `jm01`,
      title: `第 1 课 · 对象：构造与初始化`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：跟着 new 走完分配、填零、初始化、构造四步，分清 this 与 static，最后亲手写一个构造完就不再变的 Money 值对象。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `new 一个对象时，虚拟机先按这个类的大小在堆上划出一块内存，把所有字段一律填成零值：数字是 0，布尔是 false，引用是 null；然后按源码顺序执行字段初始化和实例初始化块；接着进构造器体；最后把这块内存的地址交给左边的变量。所以构造器并不负责「造出对象」，它是对象已经存在之后的第一道装修。` },
        { t: `p`, text: `this 是一个隐式参数，指向正在被构造或正在被调用的那个对象。参数名和字段同名时，写 title = title 只改参数自己，写 this.title 才落到对象上。构造器的第一行只能二选一：this(...) 转去调本类的另一个构造器，super(...) 去调父类的构造器。两个都不写，编译器替你补一句 super()，父类没有无参构造器时编译当场失败。` },
        { t: `p`, text: `static 字段属于类，只有一份，所有实例共享同一格内存。它在类第一次被用到时初始化，早于任何一次 new。顺序上，静态字段和静态块按书写顺序走一次；实例字段和实例块则在父类构造完成之后、本类构造器体之前，每 new 一次走一遍。` },
        { t: `p`, text: `想把一个类写成不可变值对象，做法固定：字段全部 private final，构造器里先校验再一次性赋完，不提供任何 setter，需要「修改」时返回一个新对象。这样对象一旦出生，状态就冻住了，传给别人不怕被顺手改，多线程同时读也不需要加锁。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `金额、坐标、日期区间这类「值」写成不可变类，传到哪一层都不会被悄悄改掉。`,
          `用静态计数器记录一共创建了多少个实例，排查对象泄漏时能和预期对账。`,
          `几个重载构造器用 this(...) 收束到一条主链上，默认值只写一遍。`,
          `构造器里先校验再赋值，非法参数在对象出生那一刻就抛 IllegalArgumentException，不会流到三层业务之后才炸。`
        ]},
        { t: `h2`, text: `演示 1 · 看四步与两块初始化区` },
        { t: `p`, text: `下面这段把静态块、实例块、构造器三处打印串在一起，运行时按输出顺序就能看出谁先谁后。` },
        { t: `code`, lang: `java`, code: `public class Steps {\n    static int n;\n    static { System.out.println("A 静态块"); }\n    { System.out.println("B 实例块"); }\n    Steps() { System.out.println("C 构造器"); }\n    public static void main(String[] args) {\n        System.out.println("D main 开始");\n        new Steps();\n        new Steps();\n        System.out.println("E n = " + n);\n    }\n}` },
        { t: `p`, text: `预期输出六行：A 静态块、D main 开始、B 实例块、C 构造器、B 实例块、C 构造器，最后 E n = 0。A 排在最前，说明它发生在类加载阶段、main 还没开始；第二次 new 不再出现 A，静态区一辈子只跑一次。n 是静态字段却从没被赋值，所以是 0。` },
        { t: `h2`, text: `演示 2 · 把「改」换成「造一个新的」` },
        { t: `p`, text: `不可变不是不写 setter 就够了，字段本身也得锁死，而且构造之后不能有第二条路径改动它。` },
        { t: `code`, lang: `java`, code: `public final class Money {\n    private final int cents;\n    public Money(int cents) {\n        if (cents < 0) throw new IllegalArgumentException("金额不能为负");\n        this.cents = cents;\n    }\n    public int cents() { return cents; }\n    public Money plus(Money other) {\n        return new Money(this.cents + other.cents);\n    }\n}` },
        { t: `p`, text: `cents 是 private final，只能在构造器里赋一次，外部读得到改不了；plus 不动自己，而是返回一个新的 Money。因为状态不会变，这种对象可以放心地被多个线程同时读，不用加锁，也不用在外面复制一份再传。拿 new Money(100).plus(new Money(-1)) 去试，第二行校验会抛异常。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 270"><rect x="16" y="16" width="608" height="238" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">new 的四步，与两块各跑几次的初始化区</text><rect x="26" y="64" width="132" height="56" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="92" y="86" font-size="15" text-anchor="middle" fill="#1a2233">① 分配内存</text><text x="92" y="107" font-size="14" text-anchor="middle" fill="#5c6a80">字段先填零值</text><rect x="178" y="64" width="132" height="56" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="244" y="86" font-size="15" text-anchor="middle" fill="#1a2233">② 实例初始化</text><text x="244" y="107" font-size="14" text-anchor="middle" fill="#5c6a80">字段与实例块</text><rect x="330" y="64" width="132" height="56" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="396" y="86" font-size="15" text-anchor="middle" fill="#1a2233">③ 构造器体</text><text x="396" y="107" font-size="14" text-anchor="middle" fill="#5c6a80">校验后赋值</text><rect x="482" y="64" width="132" height="56" rx="10" fill="#2456b8"/><text x="548" y="86" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">④ 交出引用</text><text x="548" y="107" font-size="14" text-anchor="middle" fill="#dce7f8">变量指向它</text><path d="M160 92H174M310 92H326M462 92H478" stroke="#2456b8" stroke-width="3"/><polygon points="176,92 166,86 166,98" fill="#2456b8"/><polygon points="328,92 318,86 318,98" fill="#2456b8"/><polygon points="480,92 470,86 470,98" fill="#2456b8"/><rect x="40" y="144" width="250" height="44" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="165" y="172" font-size="14" text-anchor="middle" fill="#8a4308">静态区：类加载时只跑一次</text><rect x="350" y="144" width="250" height="44" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="475" y="172" font-size="14" text-anchor="middle" fill="#2456b8">实例区：每 new 一次跑一遍</text><text x="320" y="218" font-size="14" text-anchor="middle" fill="#5c6a80">this 指向当前对象；static 只有一份，所有实例共享</text><text x="320" y="242" font-size="14" text-anchor="middle" fill="#1a2233">构造器第一行只能写 this(...) 或 super(...) 之一</text></svg>`, caption: `分配和填零在构造器之前，静态区一次、实例区每次；这条时间线解释了你看到的所有输出顺序。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为构造器负责创建对象。它没有返回类型，写成 void 就成了普通方法，new 转头去找无参构造器，报「无法将类中的构造器应用到给定类型」。`,
          `在构造器里调用可被子类重写的方法。父类构造时子类字段还是零值，重写方法读到 null，运行时才炸。`,
          `用 == 比较两个值对象的内容。== 比的是引用地址，两个字段相同的 Money 也不相等，要在后面单独一课讲的 equals 上做文章。`,
          `把静态字段当实例字段用。所有对象共享一份，一个实例改了，其他实例立刻看到新值。`,
          `先 new 再逐个 set。对象会有一段「半成品」时间，别人拿到它时字段可能还没填完。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个不可变的 DateRange，构造时校验开始不晚于结束，提供 overlaps 判断两个区间是否相交。`,
          `给一个类加两个重载构造器，用 this(...) 让它们都走同一条主构造器，写出参数缺省时的处理。`,
          `造一个类，静态块、实例块、构造器各打印一行，先预测输出顺序，再和上面演示对照。`,
          `把一段用 setter 逐个赋值的代码改成全参构造，说明改完之后哪里不可能再出现空字段。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：构造器只是装修，对象在它之前就已经分配好并填过零值；要不变，就把字段锁进 final，把「改」换成「造新的」。` }
      ]
    },
    {
      id: `jm02`,
      title: `第 2 课 · 继承：父类与子类`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：弄清 extends 之后对象里到底有什么、super 为什么必须在第一句、重写和重载差在哪，以及 toString 这类 Object 契约该怎么守。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `继承表达的是 is-a：狗是一种动物。内存里，一个 Dog 对象的前半段是 Animal 那部分字段，后半段才是 Dog 自己新增的。所以构造 Dog 时必须先把 Animal 那一段造好，super(...) 干的就是这件事。它必须是构造器第一句；不写，编译器替你补 super()，父类只有带参构造器时，编译直接报「无法将类中的构造器应用到给定类型」。` },
        { t: `p`, text: `方法重写看签名：名字相同、参数列表相同，返回类型可以是子类型，这叫协变返回。@Override 不是语法要求，但它让编译器替你核对「你到底有没有真的重写」；签名写错一个参数，不加注解就悄悄变成重载，调用处仍然走父类版本，能查很久。字段没有多态：用父类变量读字段，读到的永远是父类那一份。` },
        { t: `p`, text: `Object 的三个方法要当契约看。toString 决定打印长相；equals 决定两个对象算不算相等；hashCode 必须与 equals 一致——equals 为 true 的两个对象，hashCode 必须相同。后面单独一课讲 HashMap 时会看到，这条不遵守，键放进去就查不出来。现在先记住：重写一个，另一个要一起想。` },
        { t: `p`, text: `继承不是复用的唯一手段，也不是默认手段。子类会把父类的所有约束一起背过来，父类一改，所有子类跟着受影响。如果两个类只是「有点像」，用组合：把对方当成一个字段持有，调用它的方法，比硬拉一条继承线稳得多。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把共用的字段和行为提到父类，子类只写差异，改一处所有子类跟着生效。`,
          `在重写方法里先调 super.speak() 拿父类结果，再补自己的部分，比如加日志或兜底。`,
          `给实体类重写 toString，日志里直接打印就是可读字段，不用每次手拼字符串。`,
          `用抽象父类固定流程骨架，把变化的那一步留给子类实现。`
        ]},
        { t: `h2`, text: `演示 1 · 父类先出生` },
        { t: `p`, text: `Animal 与 Dog 写在同一个文件里，加上 Main 一共三个类，只有 Main 是 public，文件名就叫 Main.java。` },
        { t: `code`, lang: `java`, code: `class Animal {\n    protected final String name;\n    Animal(String name) { this.name = name; }\n    String speak() { return name + " 叫"; }\n}\nclass Dog extends Animal {\n    Dog(String name) { super(name); }\n    @Override String speak() { return name + " 汪汪"; }\n}` },
        { t: `code`, lang: `java`, code: `public class Main {\n    public static void main(String[] args) {\n        Animal a = new Dog("小黑");\n        System.out.println(a.speak());\n    }\n}` },
        { t: `p`, text: `预期输出 小黑 汪汪。变量 a 的类型是 Animal，对象却是 Dog，方法按对象真实类型找实现，这就是后面单独一课要展开的动态分派。name 这个字段只有一份，声明在父类，Dog 直接读；如果 Dog 也写一个 String name，就会出现两份同名字段，父类方法读父类那份，子类方法读子类那份，输出对不上。` },
        { t: `h2`, text: `演示 2 · 打印长相由 toString 决定` },
        { t: `p`, text: `System.out.println 打印对象时，内部调的就是它的 toString。不重写，得到的是 类名@十六进制哈希，对排查没有帮助。` },
        { t: `code`, lang: `java`, code: `class Point {\n    final int x;\n    final int y;\n    Point(int x, int y) { this.x = x; this.y = y; }\n    @Override public String toString() { return "(" + x + ", " + y + ")"; }\n}\npublic class Show {\n    public static void main(String[] args) {\n        System.out.println(new Point(2, 3));\n    }\n}` },
        { t: `p`, text: `预期输出 (2, 3)。字符串拼接里放对象，调的也是 toString，所以重写一次，日志、报错、调试三处同时变好读。注意 @Override 写在 public 之前或之后都能编译，但写成 String toString() 少个 public 就会报「正在尝试分配更低的访问权限」，因为父类那个方法是 public 的。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一个 Dog 对象的内存长相：父类一段，子类一段</text><rect x="36" y="66" width="300" height="170" rx="12" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="186" y="90" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">Dog 对象（堆上）</text><rect x="54" y="100" width="264" height="50" rx="8" fill="#dce7f8"/><text x="186" y="121" font-size="14" text-anchor="middle" fill="#1a2233">Animal 那一段：name</text><text x="186" y="141" font-size="14" text-anchor="middle" fill="#2456b8">由 super(name) 先填好</text><rect x="54" y="160" width="264" height="50" rx="8" fill="#eef3fb" stroke="#5c6a80" stroke-width="1.5"/><text x="186" y="181" font-size="14" text-anchor="middle" fill="#1a2233">Dog 新增的字段</text><text x="186" y="201" font-size="14" text-anchor="middle" fill="#5c6a80">在子类构造器体里填</text><rect x="374" y="66" width="230" height="170" rx="12" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="489" y="90" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">方法表（按真实类型）</text><rect x="392" y="104" width="194" height="44" rx="8" fill="#2456b8"/><text x="489" y="132" font-size="14" text-anchor="middle" fill="#ffffff">speak → Dog.speak</text><rect x="392" y="164" width="194" height="44" rx="8" fill="#ffffff" stroke="#5c6a80" stroke-width="1.5"/><text x="489" y="192" font-size="14" text-anchor="middle" fill="#1a2233">toString → 继承来的</text><text x="320" y="258" font-size="14" text-anchor="middle" fill="#5c6a80">super(...) 必须第一句：先把父类那一段造好，再填自己的</text></svg>`, caption: `父类字段和子类字段在同一块内存里首尾相接，所以构造顺序只能从父到子。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `重写漏了 public。父类方法是 public，子类写成包级可见，编译报「正在尝试分配更低的访问权限」。`,
          `参数列表差一个类型就以为在重写。其实那是重载，父类引用调不到，走的还是父类版本。`,
          `子类重复声明父类已有的字段。同名字段两份，方法读哪份取决于编译时类型，输出极难解释。`,
          `在父类构造器里调可重写方法。此时子类字段尚未初始化，读到 0 或 null。`,
          `为了省几行代码强行继承。父类换个实现，子类行为跟着变，这种耦合比重复代码更难拆。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个父类 Employee 与子类 Manager，子类在重写的方法里先调 super 再加自己的逻辑。`,
          `给演示 1 的 Dog 加一个同名字段 name，运行后解释输出为什么和你预期不同。`,
          `给一个类重写 toString，让它在集合里直接打印时是字段内容而不是地址。`,
          `把一段用继承实现的复用改成组合，比较两种写法下父类改动会影响哪些文件。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：子类对象里父类那一段先存在，super 是第一句的理由；重写看签名，字段不参与多态。` }
      ]
    },
    {
      id: `jm03`,
      title: `第 3 课 · 多态：同一个调用不同实现`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看清「变量类型决定能调什么、对象类型决定跑哪份」，会写向上转型与接口回调，也知道什么时候必须向下转型。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `向上转型是把子类对象交给父类或接口类型的变量，这一步永远安全，因为子类一定满足父类的约定。从此你只能调用父类或接口里声明过的方法——变量类型决定编译期能看到什么；而真正执行哪一份实现，由堆上那个对象的真实类型决定，这一步叫动态分派。` },
        { t: `p`, text: `机制不神秘：每个类加载之后有一张方法表，重写的方法在子类表里指向子类实现。animal.speak() 编译成「在对象的方法表里取 speak 那一格再调用」，于是同一行代码，装狗就汪汪、装鸟就啾啾。方法表在类加载时定好，运行期只查一次表，不沿着继承链一层层找。` },
        { t: `p`, text: `接口回调是同一机制的另一种用法：方法参数写接口类型，调用方传实现类，被调方在合适的时机回调。好处是调用方完全不认识具体类，只认识那几个方法；代价是只能调接口声明过的东西。想用子类特有方法，必须先 instanceof 判断再向下转型，转错抛 ClassCastException，而且是在运行期才炸。` },
        { t: `p`, text: `多态也有成本：一次调用多一次查表，对绝大多数业务可以忽略；真正的成本在读代码——调用处只看到 speak()，要跳几层才知道跑的是谁。所以父类或接口的方法名要能说清意图，别把十几个不相关的行为塞进同一个名字里。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个 totalArea(Shape[]) 只依赖 area()，以后加三角形不用改这个函数。`,
          `按钮只认监听接口，谁注册谁被回调，按钮不关心对方是窗口还是日志器。`,
          `把按类型分支的长 if-else 链换成一次方法调用，新增一种只加一个类。`,
          `测试时传一个假实现进业务函数，把文件、网络这些外部依赖替换掉。`
        ]},
        { t: `h2`, text: `演示 1 · 同一行代码，两份实现` },
        { t: `p`, text: `Shape 是抽象父类，Circle 与 Rect 各给一份 area。两个类定义放在一个文件里，Main 另起一段，最后合成一个文件运行。` },
        { t: `code`, lang: `java`, code: `abstract class Shape { abstract double area(); }\nclass Circle extends Shape {\n    final double r;\n    Circle(double r) { this.r = r; }\n    double area() { return 3.14 * r * r; }\n}\nclass Rect extends Shape {\n    final double w, h;\n    Rect(double w, double h) { this.w = w; this.h = h; }\n    double area() { return w * h; }\n}` },
        { t: `code`, lang: `java`, code: `public class Main {\n    public static void main(String[] args) {\n        Shape[] all = { new Circle(1), new Rect(2, 3) };\n        for (Shape s : all) System.out.println(s.area());\n    }\n}` },
        { t: `p`, text: `预期输出 3.14 与 6.0。数组声明成 Shape[]，循环里只管调 area，不关心下一个是圆还是矩形；以后加一个 Triangle，这个循环一个字都不用改。反过来，如果写成按类型判断的 if 链，每加一种图形都要回来改这同一个方法，漏一处就是线上算错价。` },
        { t: `h2`, text: `演示 2 · 回调：把行为传进去` },
        { t: `p`, text: `Job 不实现任何具体逻辑，它只认 Listener 这个接口，在完成时回调；谁调 run 谁决定收到消息后做什么。` },
        { t: `code`, lang: `java`, code: `interface Listener { void onDone(String msg); }\nclass Job {\n    void run(Listener l) {\n        l.onDone("完成");\n    }\n}\npublic class CallbackDemo {\n    public static void main(String[] args) {\n        Job job = new Job();\n        job.run(m -> System.out.println("收到：" + m));\n    }\n}` },
        { t: `p`, text: `预期输出 收到：完成。lambda 在这里就是 Listener 的一个实现，编译器替你补了匿名类那层壳。回调的价值在于 Job 完全不知道调用方是谁：测试时传一个只把消息记进列表的 Listener，就能断言它到底回调了几次、带了什么。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">左边管能调什么，右边管实际跑哪份</text><rect x="40" y="72" width="180" height="62" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="130" y="96" font-size="15" text-anchor="middle" fill="#1a2233">变量类型 Animal</text><text x="130" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">可见方法只有 speak</text><path d="M224 103H424" stroke="#2456b8" stroke-width="3"/><polygon points="428,103 418,97 418,109" fill="#2456b8"/><text x="324" y="92" font-size="14" text-anchor="middle" fill="#2456b8">指向</text><rect x="430" y="72" width="170" height="62" rx="11" fill="#2456b8"/><text x="515" y="96" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">对象 new Dog()</text><text x="515" y="118" font-size="14" text-anchor="middle" fill="#dce7f8">真实实现：汪汪</text><rect x="60" y="168" width="240" height="58" rx="10" fill="#ffffff" stroke="#5c6a80" stroke-width="1.5"/><text x="180" y="192" font-size="14" text-anchor="middle" fill="#1a2233">编译期：只检查 Animal 有没有</text><text x="180" y="213" font-size="14" text-anchor="middle" fill="#5c6a80">签名对不上，这里就报错</text><rect x="340" y="168" width="240" height="58" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="1.5"/><text x="460" y="192" font-size="14" text-anchor="middle" fill="#1a2233">运行期：查 Dog 的方法表</text><text x="460" y="213" font-size="14" text-anchor="middle" fill="#8a4308">取到 Dog 那份实现</text><text x="320" y="252" font-size="14" text-anchor="middle" fill="#5c6a80">想调子类特有方法，先 instanceof 判断再向下转型</text></svg>`, caption: `变量类型决定编译期能看见的方法，对象类型决定运行期进哪段代码。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把重载当重写。参数列表不同就是新方法，父类变量根本调不到它。`,
          `在构造器里调可重写方法。子类字段还没初始化，重写方法读到零值。`,
          `向下转型前不判断。父类变量装的不是那个子类时，ClassCastException 在运行期才出现。`,
          `以为字段也能多态。通过父类变量读字段，拿到的永远是父类那份。`,
          `为了复用强行继承。只是「有点像」时用组合，继承会把父类的所有约束一起背过来。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `定义 Shape 与三个实现，写一个 maxByArea 返回面积最大的那个，调用方只依赖父类。`,
          `用接口回调改写一段「先判断类型再分别处理」的代码，比较两边行数。`,
          `写一个父类变量装子类对象，去调一个只在子类里有的方法，先预测报什么错再验证。`,
          `给一个类加两个重载方法，用父类引用调用，观察实际进的是哪一个。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：编译期看变量类型，运行期看对象类型；向上转型免费，向下转型要先用 instanceof 问一句。` }
      ]
    },
    {
      id: `jm04`,
      title: `第 4 课 · 接口：行为的契约`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：用接口把「能做什么」和「怎么做」拆开，会写 default 方法应对演进，也能说清抽象类与接口各自该在什么时候出场。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `接口是一份契约：一串方法签名，调用方只依赖这份签名。接口里的字段默认是 public static final 常量，所以接口本身不保存状态。一个类可以 implements 多个接口，这正好补上 Java 单继承留下的空位：父类只能有一个，能力却可以叠加几层。` },
        { t: `p`, text: `default 方法让接口在不破坏实现类的前提下长出新方法：老实现类不用改，直接用默认实现；行为需要不同的类自己覆盖。两个接口都给了同名 default 时，实现类必须自己重写，并用 接口名.super.方法() 指定要哪一份，否则编译报错。这条规则逼你把冲突想清楚，而不是随便挑一个。` },
        { t: `p`, text: `抽象类与接口的分工很清楚：抽象类能存字段、能写构造器、能定义受保护的方法，表达「是什么」的一条单继承骨架；接口表达「能做什么」，可以多实现、可以组合。要共享状态或固定流程用抽象类，只要行为约定就用接口。把一堆常量塞进 Constants 接口是典型误用，静态导入一个类更直白。` },
        { t: `p`, text: `设计接口时方法要少。一个接口五六个方法已经偏大，实现类每次都要全部兑现，测试桩也要写全。宁可拆成两个小接口，让某个类只实现它真需要的那一个，调用方也只依赖那一份，这就是常说的接口隔离。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `定义 Repository 接口，内存实现与文件实现互换，业务代码一行不改。`,
          `用 default 给接口加一个便捷方法，已经上线的实现类不必全部改一遍。`,
          `一个类同时实现 Comparable 与 AutoCloseable，两种能力互不冲突。`,
          `测试里写一个只抛异常的假实现，专门验证失败分支。`
        ]},
        { t: `h2`, text: `演示 1 · 默认实现省掉重复代码` },
        { t: `p`, text: `Greeter 只要求实现 name，hello 给了默认实现；Loud 觉得默认的太客气，自己覆盖。两个实现类和 Main 放在同一个文件里。` },
        { t: `code`, lang: `java`, code: `interface Greeter {\n    String name();\n    default String hello() { return "你好，" + name(); }\n}\nclass Cn implements Greeter {\n    public String name() { return "小北"; }\n}\nclass Loud implements Greeter {\n    public String name() { return "阿岚"; }\n    @Override public String hello() { return "嗨！" + name(); }\n}` },
        { t: `code`, lang: `java`, code: `public class Main {\n    public static void main(String[] args) {\n        System.out.println(new Cn().hello());\n        System.out.println(new Loud().hello());\n    }\n}` },
        { t: `p`, text: `预期输出 你好，小北 与 嗨！阿岚。Cn 没写 hello，用的是接口里的默认实现；默认实现里能调 name()，因为运行期它会分派到具体实现类——接口方法一样走动态分派。把 Loud 的 hello 删掉，输出会变回 你好，阿岚，说明覆盖只是可选的一层。` },
        { t: `h2`, text: `演示 2 · 抽象类负责骨架` },
        { t: `p`, text: `当子类需要共享字段和一段固定流程时，抽象类比接口合适。下面这个模板方法把「读、算、写」的顺序钉死，子类只填三个空位。` },
        { t: `code`, lang: `java`, code: `abstract class Pipeline {\n    final void run() { write(step(read())); }\n    abstract int read();\n    abstract int step(int v);\n    abstract void write(int v);\n}\nclass Double2 extends Pipeline {\n    int read() { return 21; }\n    int step(int v) { return v * 2; }\n    void write(int v) { System.out.println("结果 " + v); }\n}\npublic class Main { public static void main(String[] args) { new Double2().run(); } }` },
        { t: `p`, text: `预期输出 结果 42。run 是 final 的，子类改不了流程，只能填 read、step、write 三个空位；这就是模板方法，把不变量锁在父类，把变化点留给子类。接口做不到这一点，因为它不能规定调用顺序，也无法持有共享状态。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 270"><rect x="16" y="16" width="608" height="238" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">接口只规定插头形状，谁来实现都行</text><rect x="40" y="78" width="190" height="110" rx="11" fill="#2456b8"/><text x="135" y="104" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">Repository</text><text x="135" y="130" font-size="14" text-anchor="middle" fill="#dce7f8">save(book)</text><text x="135" y="152" font-size="14" text-anchor="middle" fill="#dce7f8">findById(id)</text><text x="135" y="174" font-size="14" text-anchor="middle" fill="#dce7f8">remove(id)</text><rect x="360" y="56" width="180" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="450" y="84" font-size="14" text-anchor="middle" fill="#1a2233">内存实现</text><rect x="360" y="112" width="180" height="44" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="450" y="140" font-size="14" text-anchor="middle" fill="#1a2233">文件实现</text><rect x="360" y="168" width="180" height="44" rx="9" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="450" y="196" font-size="14" text-anchor="middle" fill="#8a4308">测试用假实现</text><path d="M356 78L234 100M356 134L234 134M356 190L234 166" stroke="#2456b8" stroke-width="2.5"/><polygon points="232,100 242,95 241,106" fill="#2456b8"/><polygon points="232,134 242,129 242,139" fill="#2456b8"/><polygon points="232,166 242,161 241,172" fill="#2456b8"/><text x="320" y="240" font-size="14" text-anchor="middle" fill="#5c6a80">业务只写 Repository 类型，换实现不改一行；default 方法让接口能加新动作</text></svg>`, caption: `三种实现插同一个接口，调用方只依赖签名，替换发生在创建对象那一处。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `忘了接口方法默认是 public。实现时写成包级可见，编译报「正在尝试分配更低的访问权限」。`,
          `接口里塞常量当全局配置。字段都是 public static final，改一次要重新编译所有使用方。`,
          `两个接口有同名 default 却不重写。编译直接报错，还得指定 接口名.super。`,
          `接口方法一路加，实现类被迫写一堆空方法。拆成小接口，谁需要谁实现。`,
          `用接口代替抽象类共享状态。接口没有实例字段，只能在实现类里各存一份，重复且易漂移。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个 Shape 接口与两个实现，再加一个 default 方法 describe 输出面积。`,
          `造两个都带同名 default 方法的接口，让一个类同时实现，把冲突和处理写出来。`,
          `把一段用 if-else 判断类型再处理的代码改成接口实现，数一数少了几个分支。`,
          `给一个已有接口加一个新方法，用 default 实现保证老实现类不改也能编译。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：接口定契约不定状态，default 让契约能长大；要共享字段和固定流程时才请抽象类出场。` }
      ]
    },
    {
      id: `jm05`,
      title: `第 5 课 · 集合：List`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：知道 ArrayList 与 LinkedList 在内存里长什么样，据此选容器，并学会用迭代器安全地边遍历边删。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `List 是有序、可重复的序列，靠下标访问。ArrayList 底层就是一个 Object[]，元素一个挨一个排着，所以按下标取是 O(1)，地址一算就到；数组装满时按大约 1.5 倍申请一块更大的，把老元素整体复制过去，这一步是 O(n)。在中间插入或删除，要把它后面的元素整体挪动，也是 O(n)。` },
        { t: `p`, text: `LinkedList 是双向链表，每个节点除了值还存前后两个指针，节点散落在堆上。头尾插入删除只改几根指针，O(1)；但按下标访问要从头一个个走，O(n)。它每个元素额外背两个引用，内存开销更大，CPU 缓存也不友好——所以「链表插入快」只在已经拿到节点位置时才成立，按位置插照样要先走一遍。` },
        { t: `p`, text: `迭代器是一个游标对象，记着当前位置和「期望的修改次数」。用 for-each 遍历时直接 list.remove，修改次数变了，下一次 next() 就抛 ConcurrentModificationException。要删就用 iterator.remove()，或者干脆 removeIf 把条件交给集合自己处理。` },
        { t: `p`, text: `选择依据是访问模式，不是哪个更高级：以读和尾部追加为主用 ArrayList；频繁在头部插删、当队列用时考虑 ArrayDeque，它比 LinkedList 更省内存也更快。规模能预估时给 ArrayList 传初始容量，少几次扩容复制，长列表上这点差别很实在。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `读一份 CSV 装进 ArrayList，按下标翻页，随机访问不吃亏。`,
          `用 removeIf 一次删掉所有不满足条件的行，避免边遍历边删。`,
          `需要栈或队列时优先 ArrayDeque，别拿 List 硬凑语义。`,
          `已知规模时给 ArrayList 传初始容量，少几次扩容复制。`
        ]},
        { t: `h2`, text: `演示 1 · 边遍历边删会炸` },
        { t: `p`, text: `下面这段看起来天经地义：遍历名字，见到「乙」就从列表里删掉。跑起来在删完之后的下一次循环抛异常。` },
        { t: `code`, lang: `java`, code: `import java.util.*;\npublic class Demo {\n    public static void main(String[] args) {\n        List<String> names = new ArrayList<>(List.of("甲", "乙", "丙"));\n        for (String n : names) {\n            if (n.equals("乙")) names.remove(n);\n        }\n    }\n}` },
        { t: `p`, text: `预期抛 java.util.ConcurrentModificationException。根因不是线程，而是 for-each 背后的迭代器发现集合的修改次数和它记的对不上。异常信息里不会告诉你哪一行删的，所以这类问题常常要顺着栈往回找，先怀疑所有在循环里改集合的地方。` },
        { t: `h2`, text: `演示 2 · 交给迭代器删` },
        { t: `p`, text: `同一个需求，换成迭代器自己的 remove，游标和修改次数一起更新，就不会报错。` },
        { t: `code`, lang: `java`, code: `import java.util.*;\npublic class Fix {\n    public static void main(String[] args) {\n        List<String> names = new ArrayList<>(List.of("甲", "乙", "丙"));\n        Iterator<String> it = names.iterator();\n        while (it.hasNext()) {\n            if (it.next().equals("乙")) it.remove();\n        }\n        System.out.println(names);\n    }\n}` },
        { t: `p`, text: `预期输出 [甲, 丙]。现实里写得更短：names.removeIf(n -> n.equals("乙"))，一行搞定，内部同样走迭代器。只要「要删什么」能用条件写出来，优先 removeIf，别自己维护游标。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">连续数组与散落节点，代价正好相反</text><text x="30" y="86" font-size="15" font-weight="700" fill="#1a2233">ArrayList：连续数组，下标直接算地址</text><rect x="30" y="98" width="66" height="44" rx="7" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="63" y="126" font-size="14" text-anchor="middle" fill="#1a2233">甲</text><rect x="102" y="98" width="66" height="44" rx="7" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="135" y="126" font-size="14" text-anchor="middle" fill="#1a2233">乙</text><rect x="174" y="98" width="66" height="44" rx="7" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="207" y="126" font-size="14" text-anchor="middle" fill="#1a2233">丙</text><rect x="246" y="98" width="66" height="44" rx="7" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="279" y="126" font-size="14" text-anchor="middle" fill="#1a2233">丁</text><text x="330" y="126" font-size="14" fill="#5c6a80">取 O(1)，中间插入 O(n)</text><text x="30" y="182" font-size="15" font-weight="700" fill="#1a2233">LinkedList：节点散落，靠指针串起来</text><rect x="30" y="196" width="66" height="44" rx="7" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="63" y="224" font-size="14" text-anchor="middle" fill="#1a2233">甲</text><rect x="132" y="196" width="66" height="44" rx="7" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="165" y="224" font-size="14" text-anchor="middle" fill="#1a2233">乙</text><rect x="234" y="196" width="66" height="44" rx="7" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="267" y="224" font-size="14" text-anchor="middle" fill="#1a2233">丙</text><path d="M98 218H128M200 218H230" stroke="#8a4308" stroke-width="3"/><polygon points="130,218 120,212 120,224" fill="#8a4308"/><polygon points="232,218 222,212 222,224" fill="#8a4308"/><text x="330" y="224" font-size="14" fill="#5c6a80">头尾 O(1)，按下标 O(n)</text><text x="320" y="266" font-size="14" text-anchor="middle" fill="#5c6a80">扩容等于申请更大数组再整体复制；循环里删元素交给 removeIf 或迭代器</text></svg>`, caption: `连续存放换来随机访问，链式存放换来头尾增删；两边的代价正好相反。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `在 for-each 里 add 或 remove。下一次 next 抛 ConcurrentModificationException，和线程无关。`,
          `拿 List.of 的结果当可变列表。它返回不可变列表，add 抛 UnsupportedOperationException。`,
          `用 LinkedList 做随机访问。每次 get(i) 都从头走，循环里几十万次就是灾难。`,
          `ArrayList 不估容量，百万元素一路扩容复制十几次。`,
          `以为 List 能去重。重复元素是它的正常语义，要去重换 Set。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个方法，从 List 中删除所有长度小于 2 的字符串，分别用迭代器和 removeIf 各实现一次。`,
          `用 ArrayList 与 LinkedList 各存十万个整数，写下你预期的随机访问与头部插入开销，再解释依据。`,
          `实现一个按页取子列表的方法，注意返回的是视图还是拷贝，并用代码验证。`,
          `把一段边遍历边删的代码改成安全写法，记录改前改后的异常信息。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：ArrayList 赢在随机访问，LinkedList 赢在头尾增删；遍历时改集合一律交给迭代器或 removeIf。` }
      ]
    },
    {
      id: `jm06`,
      title: `第 6 课 · Map：键值映射`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：跟一遍 HashMap 从 key 到桶的定位过程，理解 equals 与 hashCode 为什么必须成对重写，并知道 TreeMap 什么时候更合适。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `Map 存键值对，键唯一。HashMap 内部是一个数组，每个格子叫桶。put 时先取 key.hashCode()，做一次扰动把高位异或进低位，再对数组长度取模，落到某个桶；桶里可能已经挂了几个键值对，先成链表，太长会转成红黑树。落桶之后再逐个用 equals 比，相等就覆盖值，都不等就挂到后面。` },
        { t: `p`, text: `由此得到两条规则。第一，equals 相等的两个对象，hashCode 必须相等，否则它们会落进不同的桶，「相等」却互相找不到。第二，hashCode 相等不代表 equals 相等，那只是哈希冲突，桶里再用 equals 分辨。只重写 equals 不重写 hashCode 是最常见的错：put 进去一个键，get 一个内容相同的新键，返回 null。` },
        { t: `p`, text: `TreeMap 按 key 排序，底层是红黑树，要求 key 实现 Comparable 或者在构造时传 Comparator，增删查都是 O(log n)，还能用 firstKey、headMap 做范围查询。HashMap 平均 O(1) 但无序；LinkedHashMap 在哈希表上再串一条双向链表，保留插入顺序。遍历时改 map 同样会抛 ConcurrentModificationException，用 entrySet 的迭代器或 merge、compute 系列方法。` },
        { t: `p`, text: `容量也有讲究：桶数组默认 16，负载因子 0.75，超过乘积就扩容一倍并重新分布；键多时可预估规模就给初始容量，少几轮重新哈希。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `统计词频，用 merge(word, 1, Integer::sum) 一行累加。`,
          `用学号当键查学生，自定义键类必须成对重写 equals 与 hashCode。`,
          `报表要按日期顺序输出时换 TreeMap，省掉一次额外排序。`,
          `用 computeIfAbsent 建「一个键对一组值」的结构，避免手写判空。`
        ]},
        { t: `h2`, text: `演示 1 · 只重写 equals 的键` },
        { t: `p`, text: `Id 只按编号判相等，却没有重写 hashCode。put 用的是第一个对象的哈希，get 用的是第二个对象的哈希，两次算出来的桶大概率不同。` },
        { t: `code`, lang: `java`, code: `import java.util.*;\npublic class Id {\n    final String no;\n    Id(String no) { this.no = no; }\n    public boolean equals(Object o) { return o instanceof Id && ((Id) o).no.equals(no); }\n    public static void main(String[] args) {\n        Map<Id, String> m = new HashMap<>();\n        m.put(new Id("A1"), "小北");\n        System.out.println(m.get(new Id("A1")));\n    }\n}` },
        { t: `p`, text: `预期输出 null，而不是 小北。两个对象内容一样，equals 也返回 true，可它们落在不同的桶里，HashMap 根本没机会用 equals 去比。这不是 bug，是契约只兑现了一半：你说了怎么算相等，却没说到哪个桶找。` },
        { t: `h2`, text: `演示 2 · 补上 hashCode` },
        { t: `p`, text: `把编号的哈希交出去，两个「相等」的键就落到同一个桶，get 才能找到对应的值。` },
        { t: `code`, lang: `java`, code: `import java.util.*;\npublic class Id {\n    final String no;\n    Id(String no) { this.no = no; }\n    public boolean equals(Object o) { return o instanceof Id && ((Id) o).no.equals(no); }\n    @Override public int hashCode() { return no.hashCode(); }\n    public static void main(String[] args) {\n        Map<Id, String> m = new HashMap<>();\n        m.put(new Id("A1"), "小北");\n        System.out.println(m.get(new Id("A1")));\n    }\n}` },
        { t: `p`, text: `预期输出 小北。hashCode 用到的字段必须和 equals 用到的是同一组；只把 no 放进 equals 却把另一个字段放进去算哈希，照样对不上。字段可变的时候更麻烦：对象当键之后被改了，桶下标跟着变，等于把东西丢了，所以键最好用不可变对象。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">从 key 到桶：先算哈希，再用 equals 认人</text><rect x="26" y="72" width="130" height="54" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="91" y="95" font-size="15" text-anchor="middle" fill="#1a2233">key 对象</text><text x="91" y="116" font-size="14" text-anchor="middle" fill="#5c6a80">Id("A1")</text><rect x="186" y="72" width="130" height="54" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="251" y="95" font-size="15" text-anchor="middle" fill="#1a2233">hashCode()</text><text x="251" y="116" font-size="14" text-anchor="middle" fill="#5c6a80">得到一个 int</text><rect x="346" y="72" width="130" height="54" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="411" y="95" font-size="15" text-anchor="middle" fill="#1a2233">扰动 + 取模</text><text x="411" y="116" font-size="14" text-anchor="middle" fill="#5c6a80">算出桶下标</text><rect x="506" y="72" width="108" height="54" rx="10" fill="#2456b8"/><text x="560" y="95" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">桶</text><text x="560" y="116" font-size="14" text-anchor="middle" fill="#dce7f8">下标 3</text><path d="M158 99H182M318 99H342M478 99H502" stroke="#2456b8" stroke-width="3"/><polygon points="184,99 174,93 174,105" fill="#2456b8"/><polygon points="344,99 334,93 334,105" fill="#2456b8"/><polygon points="504,99 494,93 494,105" fill="#2456b8"/><rect x="80" y="160" width="480" height="76" rx="11" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="320" y="184" font-size="14" text-anchor="middle" fill="#8a4308">桶里挂着一串键值对，逐个用 equals 比较</text><rect x="104" y="196" width="140" height="30" rx="6" fill="#dce7f8"/><text x="174" y="217" font-size="14" text-anchor="middle" fill="#1a2233">A1 → 小北</text><rect x="266" y="196" width="140" height="30" rx="6" fill="#eef3fb" stroke="#5c6a80" stroke-width="1.5"/><text x="336" y="217" font-size="14" text-anchor="middle" fill="#1a2233">B2 → 阿岚</text><text x="452" y="217" font-size="14" fill="#5c6a80">比不过就往后挂</text><text x="320" y="266" font-size="14" text-anchor="middle" fill="#5c6a80">equals 为 true 的两个对象，hashCode 必须相同，否则落不进同一个桶</text></svg>`, caption: `哈希负责把键送到桶，equals 负责在桶里认出它；少哪个都查不到。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `只重写 equals 不重写 hashCode。get 返回 null，明明刚 put 进去。`,
          `用可变对象当键，放进去之后又改字段。桶下标变了，这个键再也找不回来。`,
          `遍历时 map.remove。同样抛 ConcurrentModificationException，改用迭代器的 remove 或 removeIf。`,
          `把 TreeMap 的 key 写成没实现 Comparable 的类型。put 时抛 ClassCastException。`,
          `用 HashMap 存需要顺序的输出。遍历无序，报表换 LinkedHashMap 或 TreeMap。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `统计一段文本里每个单词出现的次数，用 merge 写，再按次数从高到低输出前三个。`,
          `写一个自定义键类，先只重写 equals，验证 get 拿到 null，再补 hashCode 验证结果。`,
          `用 TreeMap 按日期归档订单，输出某个月的区间，比较它和 HashMap 加排序的代码量。`,
          `用 computeIfAbsent 把一组「班级、姓名」整理成班级到名单的映射。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：哈希决定去哪个桶，equals 决定桶里认谁；两个方法只用同一组字段，键就别再改。` }
      ]
    },
  ],
};
