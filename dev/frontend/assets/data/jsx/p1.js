/* 喵站 · JavaScript 精通 正文分部 p1：第 1–6 课
 *
 * 导出 window.MIAO_JSX_P1 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。 */
window.MIAO_JSX_P1 = {
  chapters: [
    {
      id: `jsx01`,
      title: `第 1 课 · 执行上下文：代码怎么跑起来`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看清一段代码从源码到运行要过哪几道手续，说清执行上下文里装了什么、变量为什么能在声明前被读到、调用栈什么时候会撑爆。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `引擎拿到源码先解析：切词、建语法树，再编译成字节码交给解释器跑；跑得特别热的函数会被优化编译器拿去生成机器码。函数体不是启动时全部编译，而是第一次被调用才编译，写下函数不代表它已经跑过。` },
        { t: `p`, text: `每调用一次函数，引擎就开一份执行上下文：变量环境放 var 和函数声明，词法环境放 let 与 const，还要记 this 是谁、外层往哪儿找、干完回哪一行。这份东西像一张工位卡，桌上摆着这次调用能用的全部名字，交班时把结果递回上一站。` },
        { t: `p`, text: `上下文分两步建：先扫一遍函数体登记名字，再从上往下执行。函数声明整块可用；var 只登记名字，值是 undefined；let 与 const 登记了但不许碰，从块开头到声明那一行叫暂时性死区，读它直接报错。调用层叠成调用栈，返回弹一张，弹不完就溢出。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `看到 is not defined 与 Cannot access before initialization，能分出是没声明还是死区。`,
          `读一段老代码，能在脑中还原每个名字在声明之前到底是什么值。`,
          `排查栈溢出时，知道是递归没收敛还是两个函数互相调用没有出口。`,
          `写闭包时清楚外层上下文里哪几个变量被留了下来。`
        ]},
        { t: `h2`, text: `演示：把提升与死区各跑一遍` },
        { t: `p`, text: `下面这段先读后声明。函数声明与 var 都被提前登记，所以前两行不报错；注释那一行是故意留的错误，去掉注释就会停在那里。` },
        { t: `code`, lang: `javascript`, code: `console.log(typeof greet);
console.log(typeof n);
// console.log(k);
var n = 1;
let k = 2;
function greet() { return "hi"; }
console.log(greet(), n, k);` },
        { t: `p`, text: `输出是 function 与 undefined。去掉第三行的注释，报 ReferenceError: Cannot access 'k' before initialization；它和 k is not defined 不同，前者说明名字登记了但还没初始化。` },
        { t: `code`, lang: `javascript`, code: `function outer(x) {
  function inner(y) { return x + y; }
  return inner;
}
const add5 = outer(5);
console.log(add5(3));
function boom(n) { return boom(n + 1); }
// boom(0);` },
        { t: `p`, text: `outer 返回后本该收掉工位，但 inner 的外层引用还指着 x 那一格，于是 x 被留下：闭包不是把值复印走，是不让那张卡销毁。最后两行是递归演示，每次调用压一个新帧，压到上限报 RangeError: Maximum call stack size exceeded。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一次调用＝一张工位卡，调用栈就是叠起来的卡</text><rect x="40" y="64" width="130" height="64" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="105" y="90" font-size="14" text-anchor="middle" fill="#1a2233">变量环境</text><text x="105" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">var 与函数声明</text><rect x="182" y="64" width="130" height="64" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="247" y="90" font-size="14" text-anchor="middle" fill="#1a2233">词法环境</text><text x="247" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">let 与 const</text><rect x="324" y="64" width="130" height="64" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="389" y="90" font-size="14" text-anchor="middle" fill="#1a2233">this 绑定</text><text x="389" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">这次调用是谁</text><rect x="466" y="64" width="130" height="64" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="531" y="90" font-size="14" text-anchor="middle" fill="#1a2233">返回地址</text><text x="531" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">干完回哪一行</text><text x="320" y="160" font-size="14" text-anchor="middle" fill="#5c6a80">调用栈：压一张进一层，返回就弹一张</text><rect x="240" y="176" width="160" height="30" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="196" font-size="14" text-anchor="middle" fill="#1a2233">global()</text><rect x="240" y="210" width="160" height="30" rx="8" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="230" font-size="14" text-anchor="middle" fill="#1a2233">outer(5)</text><rect x="240" y="244" width="160" height="30" rx="8" fill="#2456b8"/><text x="320" y="264" font-size="14" text-anchor="middle" fill="#ffffff">inner(3)</text><text x="424" y="196" font-size="14" fill="#5c6a80">压栈＝进入函数</text><text x="424" y="226" font-size="14" fill="#5c6a80">出栈＝返回并恢复</text></svg>`, caption: `工位卡按调用叠成栈，闭包是把外层那张卡留下来。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `在 let 声明之前读变量，报 ReferenceError: Cannot access 'x' before initialization。根因是死区，不是没声明；换个名字就变成 is not defined。`,
          `把函数表达式当函数声明用。const f = function () {} 在声明前调用报 TypeError: f is not a function，提升的只是名字，不是函数体。`,
          `在块里写函数声明又跑到块外调用，严格模式报 ReferenceError，块级函数只在块内可见。`,
          `递归忘了收敛，报 RangeError: Maximum call stack size exceeded；根因是每层都留着一张没弹出的卡。`,
          `以为普通函数的 this 指向定义它的对象；直接调用时严格模式是 undefined，跟写法无关。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `用 var、let、const 各声明一个变量并提前读取，抄下结果或报错，说明差在哪一步。`,
          `写一个递归函数，用 try/catch 接住栈溢出，报告本机大概能压多少层。`,
          `给一段含提升的代码画工位卡：四个格子各填什么。`,
          `写 makeCounter，连续调用两次并解释：闭包留下的是变量本身还是当时的值。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：执行上下文是这次调用的工位卡，提升先登记名字，死区只登记不初始化，栈弹不完就溢出。` }
      ]
    },
    {
      id: `jsx02`,
      title: `第 2 课 · 事件循环：一轮里发生了什么`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把一轮事件循环的三件事排清楚——取一个宏任务、清空微任务、看要不要渲染，并知道微任务为什么会把页面卡死。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `浏览器给 JS 只有一个主线程和一个调用栈，同一时刻只能跑一段同步代码。定时器、网络回调、用户点击都不由 JS 自己排队，而是宿主先记下，等调用栈空了再递回来。死循环之所以能卡住整页，就是因为栈一直不空，宿主没有机会递下一件事。` },
        { t: `p`, text: `一轮的顺序是固定的：先取一个宏任务执行，跑完把微任务队列清到空，清的过程中新产生的微任务也当场做完；然后浏览器看一眼要不要渲染，不是每轮都画；最后取下一个宏任务。宏任务是定时器、网络与输入事件，微任务是 then 回调、queueMicrotask 和 await 后面的代码。` },
        { t: `p`, text: `打个比方：宏任务是传送带上的大箱子，一次只搬一个；微任务是箱子打开后掉出来的小零件，必须原地全部捡完，传送带才被允许走下一格。渲染是质检工位，只在两次搬箱之间有空档时才过来看一眼。你在微任务里再排微任务，就是不断掉出新零件，质检永远等不到空档，页面不响应，控制台一声不响。` },
        { t: `p`, text: `await 也归这条线。它不是原地停下来等，而是把后面的代码挂成 then 的回调，让出当前同步执行。所以 await 之后的那一段是微任务，会排在所有同步代码之后，读到的 DOM 尺寸也还是上一次布局的结果。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `看到混着定时器、then 与 await 的代码，能在跑之前写出正确输出顺序。`,
          `排查点击后界面要等一下才更新时，知道是被前面的微任务链挡住了。`,
          `写循环调度时知道该选哪一档，不拿定时器硬凑节奏。`,
          `读服务端日志时能分清哪些事情发生在同一轮里。`
        ]},
        { t: `h2`, text: `演示：把一轮的顺序打出来` },
        { t: `p`, text: `下面这段没有嵌套回调，四行输出的顺序完全由一轮的规则决定：先同步，再清微任务，最后才轮到定时器。` },
        { t: `code`, lang: `javascript`, code: `console.log("1 同步");
setTimeout(function () { console.log("4 宏任务"); }, 0);
Promise.resolve().then(function () { console.log("3 微任务"); });
console.log("2 同步");` },
        { t: `p`, text: `输出 1 2 3 4。定时器写 0 也不等于立刻执行，它只是「至少 0 毫秒之后可以排队」，而排队要等当前宏任务和全部微任务清完。` },
        { t: `code`, lang: `javascript`, code: `async function run() {
  console.log("a");
  await null;
  console.log("c");
}
run();
console.log("b");` },
        { t: `p`, text: `输出 a b c。await null 让出的是当前同步段，后面的 c 变成微任务，于是排在同步的 b 之后。把 await 换成直接执行，顺序才是 a c b。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一轮：搬一个箱子，捡完零件，再看要不要画</text><rect x="34" y="84" width="130" height="66" rx="10" fill="#2456b8"/><text x="99" y="110" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">宏任务</text><text x="99" y="134" font-size="14" text-anchor="middle" fill="#dce7f8">取一个跑完</text><rect x="180" y="84" width="130" height="66" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="245" y="110" font-size="15" text-anchor="middle" fill="#1a2233">微任务</text><text x="245" y="134" font-size="14" text-anchor="middle" fill="#5c6a80">清到空为止</text><rect x="326" y="84" width="130" height="66" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="391" y="110" font-size="15" text-anchor="middle" fill="#1a2233">渲染</text><text x="391" y="134" font-size="14" text-anchor="middle" fill="#8a4308">有空档才做</text><rect x="472" y="84" width="130" height="66" rx="10" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="537" y="110" font-size="15" text-anchor="middle" fill="#1a2233">下一轮</text><text x="537" y="134" font-size="14" text-anchor="middle" fill="#5c6a80">回到开头</text><path d="M166 117H176M312 117H322M458 117H468" stroke="#2456b8" stroke-width="3"/><polygon points="178,117 168,111 168,123" fill="#2456b8"/><polygon points="324,117 314,111 314,123" fill="#2456b8"/><polygon points="470,117 460,111 460,123" fill="#2456b8"/><path d="M537 152V190H99V154" fill="none" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="7 5"/><polygon points="99,152 93,164 105,164" fill="#8a4308"/><text x="320" y="216" font-size="14" text-anchor="middle" fill="#8a4308">微任务里再排微任务，队列一直非空，渲染永远轮不到</text><text x="320" y="248" font-size="14" text-anchor="middle" fill="#5c6a80">定时器写 0 只是最早能排队，不是立刻执行</text><text x="320" y="276" font-size="14" text-anchor="middle" fill="#5c6a80">await 后面的代码也是一条微任务</text></svg>`, caption: `搬箱子—捡零件—质检，这个循环一轮一轮转；微任务不清空，质检就轮不到。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为 setTimeout(fn, 0) 等于立刻执行。实际要等当前宏任务与全部微任务清空，嵌套超过五层还会被钳到最少 4 毫秒。`,
          `在微任务里递归排微任务，页面完全不刷新，连报错都没有；根因是队列一直非空，渲染永远排不上。`,
          `以为 await 是同步等待，await 之后立刻读 DOM 尺寸读到的是旧值，因为布局还没发生。`,
          `在 Node 里混用 process.nextTick 与 Promise，两者不在同一个队列，nextTick 先清，顺序和浏览器不一样。`,
          `用定时器每 16 毫秒调一次做动画，和屏幕刷新不同步，画面抖；应该交给 requestAnimationFrame，后面单独一课讲。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一段含两个定时器、一个 then、一个 await 的代码，先写预测顺序再跑，对不上就逐步打点。`,
          `做一个顺序记录器：所有回调都往数组里 push 标签，最后打印数组，验证你的一轮模型。`,
          `构造一个能卡住页面的微任务链，用另一个定时器测出它被推迟了多久，再改成宏任务让出主线程。`,
          `把一段 then 链改写成 async/await，保证输出顺序一模一样。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：一轮只搬一个宏任务，微任务必须清到空，渲染只在空档发生；await 之后那一段也是微任务。` }
      ]
    },
    {
      id: `jsx03`,
      title: `第 3 课 · 模块：ESM`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：弄清 ESM 为什么能静态分析、模块为什么只求值一次、导入拿到的是不是值，以及循环依赖为什么会在某一刻报死区错误。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `一个 .js 文件在 ESM 里就是一个模块，有自己顶层的名字空间，不会把变量甩到全局。模块之间的引用是静态的：引擎在解析阶段就读出所有 import 语句，先建依赖图再求值，打包器不运行代码就能判断依赖关系与无用导出。` },
        { t: `p`, text: `每个模块只求值一次。第一次被导入时跑顶层代码，结果存进一份模块记录；之后再 import 同一路径直接拿记录，不会重跑。所以模块天然是单例，两个文件导入同一个计数器，看到的是同一个计数器。` },
        { t: `p`, text: `导入的不是值，是绑定：import 拿到的是一条指向变量槽的引用，像表格里的单元格链接，改源格，链接处跟着变。源模块改了，导入方读到就是新值；想要快照得自己解构到局部，赋值那一刻就固定。这条规则是 ESM 与 CommonJS 最容易踩混的地方。` },
        { t: `p`, text: `循环依赖时引擎按深度优先求值，碰到正在求值、还没完成的模块，先把手上那半份记录递过去。此时用 let 与 const 声明的导出还在死区，读它报 ReferenceError；函数声明因为提升通常可用。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `看到六个文件的目录，能在纸上画出依赖图。`,
          `遇到 Cannot access before initialization 时，先怀疑循环依赖而不是变量名拼错。`,
          `给路由做懒加载，首屏只下载真正用到的代码。`,
          `写库时控制副作用，让导入方不会因为一句 import 就发出请求。`
        ]},
        { t: `h2`, text: `演示：看见活绑定与快照的差别` },
        { t: `p`, text: `准备两个文件：counter.mjs 导出变量与加法函数，main.mjs 用命名空间导入，先读再改再读，最后存快照。` },
        { t: `code`, lang: `javascript`, code: `export let count = 0;
export function add() {
  count += 1;
}` },
        { t: `p`, text: `这段是 counter.mjs，下面的 main.mjs 同目录，用 node main.mjs 跑。` },
        { t: `code`, lang: `javascript`, code: `import * as mod from "./counter.mjs";
console.log(mod.count);
mod.add();
console.log(mod.count);
const snap = mod.count;
mod.add();
console.log(snap, mod.count);` },
        { t: `p`, text: `输出 0、1、1 2。add 改的就是 counter.mjs 里那个槽，所以两次读都跟着变；snap 是赋值那一刻抄下来的数字，之后 add 再跑它也不动。想看快照就解构，想看实时值就留在命名空间对象上。` },
        { t: `p`, text: `需要按需加载时用动态 import，它返回 Promise，加载并求值完才拿到模块。路由分包就是这一手。` },
        { t: `code`, lang: `javascript`, code: `async function openChart() {
  const mod = await import("./chart.mjs");
  return mod.draw;
}
openChart().then(function (draw) { draw("#box"); });` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">模块只求值一次，导入拿到的是活的绑定</text><rect x="40" y="70" width="150" height="64" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="115" y="96" font-size="15" text-anchor="middle" fill="#1a2233">counter.js</text><text x="115" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">count = 0</text><rect x="245" y="70" width="150" height="64" rx="10" fill="#2456b8"/><text x="320" y="96" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">count 变量槽</text><text x="320" y="118" font-size="14" text-anchor="middle" fill="#dce7f8">只有一份</text><rect x="450" y="70" width="150" height="64" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="525" y="96" font-size="15" text-anchor="middle" fill="#1a2233">main.js</text><text x="525" y="118" font-size="14" text-anchor="middle" fill="#5c6a80">import 命名空间</text><path d="M192 102H241" stroke="#2456b8" stroke-width="3"/><polygon points="243,102 233,96 233,108" fill="#2456b8"/><path d="M397 102H446" stroke="#2456b8" stroke-width="3"/><polygon points="448,102 438,96 438,108" fill="#2456b8"/><text x="216" y="90" font-size="14" text-anchor="middle" fill="#2456b8">导出</text><text x="422" y="90" font-size="14" text-anchor="middle" fill="#2456b8">引用</text><text x="320" y="182" font-size="14" text-anchor="middle" fill="#5c6a80">循环依赖：A 等 B 求值完，B 又等 A，引擎只能先递半成品</text><text x="320" y="214" font-size="14" text-anchor="middle" fill="#8a4308">此时 let 与 const 还在暂时性死区，读它报 ReferenceError</text><text x="320" y="246" font-size="14" text-anchor="middle" fill="#5c6a80">函数声明因为提升，通常已经能用</text><text x="320" y="274" font-size="14" text-anchor="middle" fill="#5c6a80">第二次 import 不会重跑顶层代码</text></svg>`, caption: `导入是指向变量槽的引用，不是值拷贝；循环依赖递过来的是半成品。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `在 .mjs 或 type 为 module 的文件里用 require 与 __dirname，报 ReferenceError: require is not defined in ES module scope。`,
          `以为 import 是拷贝值，解构后就不再更新，数字停在旧值。`,
          `循环依赖里在顶层读对方的 let 导出，报 ReferenceError: Cannot access 'x' before initialization，看着像拼写错误。`,
          `忘了给浏览器加 type=module，控制台报 SyntaxError: Unexpected token 'export'。`,
          `在模块顶层写 await，依赖它的模块会整串等待，首屏被拉长。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写三个文件：counter.js 导出活变量、reader.js 只读、main.js 调用，验证读到的数字会变。`,
          `造一个 A 与 B 互相 import 的例子，先用函数声明跑通，再改成 const 触发死区报错。`,
          `把静态 import 改成按钮点击后的动态 import，用网络面板确认脚本是点击后才下载。`,
          `写一个 index.js 只做汇总导出，判断它是否引入副作用。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：模块只求值一次，导出是活的绑定；循环依赖递给你的半成品里，let 与 const 还在死区。` }
      ]
    },
    {
      id: `jsx04`,
      title: `第 4 课 · 渲染：浏览器的一帧`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把一帧 16.7 毫秒里浏览器做的每一步排出来，知道改哪种样式会触发哪几步，并能亲手量出强制同步布局的代价。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `屏幕上看到的每一帧，都是浏览器把当前 DOM 与样式算成像素的结果。按 60 赫兹算，一帧的预算是 16.7 毫秒；掉一帧不一定察觉得到，连着掉就开始发涩。这段时间里 JS 与渲染共用主线程，你的长循环和浏览器的布局排在同一条队上。` },
        { t: `p`, text: `一帧内的顺序大致是：处理输入事件、跑动画帧回调、样式计算、布局、绘制、合成。样式计算把选择器匹配成每个元素最终的计算值；布局算出每个盒子的位置和大小；绘制生成先画哪块、用什么颜色的指令；合成把分好的图层拼成一张图。前三步都可能被跳过，没改样式就不用重算。` },
        { t: `p`, text: `关键在于改动会触发哪几步。改宽高、字体、内外边距、display，几何变了必须重新布局；只改颜色、背景、阴影，跳过布局重新绘制；只改 transform、opacity、filter，可以只在合成线程完成。滚动和这类动画之所以顺，就是因为经常完全不碰主线程。` },
        { t: `p`, text: `打个比方：一帧像电影院的一张胶片，16.7 毫秒内必须画完送进放映机。你在主线程跑一个大循环，等于导演喊停，放映机只能继续放上一张，观众看到的就是卡。合成线程像放映机自带的叠化装置，能自己把几层画面叠起来，不必叫导演重拍。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `用性能面板录一段交互，能指出时间花在脚本、样式、布局还是绘制。`,
          `知道一个动画该改哪个属性，不靠反复试。`,
          `排查滚动发涩时，先找强制同步布局而不是先换框架。`,
          `给首屏做优化时，知道哪些测量必须等布局完成才能做。`
        ]},
        { t: `h2`, text: `演示：把强制布局量出来` },
        { t: `p`, text: `这段在浏览器控制台跑，页面上先放一个 id 为 box 的元素。循环里交替改宽度和读 offsetWidth：读几何会逼浏览器提前把布局算完，一百次就是一百次布局。` },
        { t: `code`, lang: `javascript`, code: `const box = document.querySelector("#box");
const t0 = performance.now();
for (let i = 0; i < 100; i++) {
  box.style.width = 100 + i + "px";
  box.offsetWidth;
}
console.log("耗时", performance.now() - t0);` },
        { t: `p`, text: `把读 offsetWidth 的那一行删掉再跑一次，数字通常小一个数量级。差值就是布局被重复触发的成本，业内叫布局抖动。修法是读写分离：先把要读的尺寸一次读完，再统一写样式。` },
        { t: `code`, lang: `javascript`, code: `const cards = document.querySelectorAll(".card");
const widths = [];
for (const el of cards) widths.push(el.offsetWidth);
for (const el of cards) el.style.height = widths[0] + "px";` },
        { t: `p`, text: `两轮循环各干一件事，浏览器只在一帧末尾布局一次。把读写混回一个循环，读一次写一次，布局次数就跟着循环次数走。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一帧 16.7ms：这些步骤排在同一条主线程上</text><rect x="40" y="68" width="170" height="54" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="125" y="92" font-size="15" text-anchor="middle" fill="#1a2233">输入事件</text><text x="125" y="112" font-size="14" text-anchor="middle" fill="#5c6a80">点击与滚动</text><rect x="240" y="68" width="170" height="54" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="325" y="92" font-size="15" text-anchor="middle" fill="#1a2233">动画帧回调</text><text x="325" y="112" font-size="14" text-anchor="middle" fill="#5c6a80">一帧一次</text><rect x="440" y="68" width="170" height="54" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="525" y="92" font-size="15" text-anchor="middle" fill="#1a2233">样式计算</text><text x="525" y="112" font-size="14" text-anchor="middle" fill="#5c6a80">算出计算值</text><path d="M212 95H236M412 95H436" stroke="#2456b8" stroke-width="3"/><polygon points="238,95 228,89 228,101" fill="#2456b8"/><polygon points="438,95 428,89 428,101" fill="#2456b8"/><text x="320" y="150" font-size="14" text-anchor="middle" fill="#5c6a80">样式变 → 布局 → 绘制 → 合成；只改颜色就跳过布局</text><rect x="40" y="168" width="170" height="54" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="125" y="192" font-size="15" text-anchor="middle" fill="#1a2233">布局</text><text x="125" y="212" font-size="14" text-anchor="middle" fill="#5c6a80">算位置与大小</text><rect x="240" y="168" width="170" height="54" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="325" y="192" font-size="15" text-anchor="middle" fill="#1a2233">绘制</text><text x="325" y="212" font-size="14" text-anchor="middle" fill="#5c6a80">生成绘制指令</text><rect x="440" y="168" width="170" height="54" rx="10" fill="#2456b8"/><text x="525" y="192" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">合成</text><text x="525" y="212" font-size="14" text-anchor="middle" fill="#dce7f8">图层拼成一张图</text><text x="320" y="252" font-size="14" text-anchor="middle" fill="#8a4308">改 transform 与 opacity 只走合成，主线程不参与</text><text x="320" y="280" font-size="14" text-anchor="middle" fill="#5c6a80">预算 16.7 毫秒，脚本占得越多，能留给渲染的越少</text></svg>`, caption: `一帧六个步骤共用主线程；改哪一个属性，决定从哪一步重来。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `在循环里先读 offsetWidth 再改样式，帧时间翻几倍，性能面板上一片紫色；根因是每次读都触发同步布局。`,
          `用 top 与 left 做位移动画，每帧都重排，元素一多就掉到 30 帧以下。`,
          `在滚动回调里同步读尺寸又写样式，越滚越卡，因为一帧被逼着布局两次。`,
          `以为 display: none 只是看不见，它把元素移出渲染树，切回来要重新布局，滚动位置也可能丢。`,
          `频繁改 innerHTML 追加大段内容，解析与布局反复重来。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `录一段滚动，找出最长的一帧，说明时间落在脚本、布局还是绘制。`,
          `写两版方块移动，一版改 top 与 left，一版改 transform，用帧率工具对比。`,
          `把一段读写交替的循环改成读写分离，量出耗时差。`,
          `打开绘制闪烁，找一个会整屏重绘的交互，指出是哪条样式引起的。`,
          `给一个列表页画一帧流水线：哪些步骤真的发生了，哪些被跳过。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：一帧里的六步共用主线程，改几何就从头重来，改 transform 只让合成线程加班。` }
      ]
    },
    {
      id: `jsx05`,
      title: `第 5 课 · 性能：重绘`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：分清重排、重绘、合成三档代价，会用动画帧回调把改动压到一帧一次，并能写出一个只渲染可见区域的虚拟列表。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `重排是重新算几何：元素的宽高位置变了，浏览器要把受影响的盒子重排一遍，代价跟波及范围有关，可能连累祖先和兄弟。重绘是几何没变、外观变了，跳过布局直接生成新的绘制指令。合成更省，连绘制都不重来，只把已有图层挪位置或改透明度。` },
        { t: `p`, text: `三档代价差一个数量级，选错属性就是白烧 CPU。经验只一条：动画只碰 transform 与 opacity。改 width、height、top、left、margin 每帧都回到布局；改颜色、背景只重绘；transform 与 opacity 走合成，主线程忙的时候动画还能继续动。` },
        { t: `p`, text: `动画帧回调把执行时机对齐到每帧绘制之前，一帧只调一次。你在回调里改样式，浏览器在本帧末尾统一布局与绘制，不会改一次算一次。它比定时器好在两点：节奏跟屏幕一致，页面切到后台会自动暂停。` },
        { t: `p`, text: `虚拟列表换的是另一个思路：不优化一帧，而是减少一帧要处理的东西。只渲染视口内的行，外面用一块撑高的占位保证滚动条长度对得上。打个比方，剧院只摆当前这几排椅子，观众往前走就把椅子搬过去，而不是把一万把椅子全摆好。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `让一个万行列表滚动跟手，DOM 节点数稳定在几十个。`,
          `判断一段动画该不该上合成层，能说出理由。`,
          `把滚动回调压到一帧一次，不再越优化越卡。`,
          `量出一次改动的真实代价，而不是凭感觉说有点卡。`
        ]},
        { t: `h2`, text: `演示：把动画交给一帧，把列表算成区间` },
        { t: `p`, text: `第一段在浏览器里跑：每帧只改 transform，下一帧由动画帧回调自己排好。页面切到后台时回调自动停，回来不会补跑积压的帧。` },
        { t: `code`, lang: `javascript`, code: `const box = document.querySelector("#box");
let x = 0;
function frame() {
  x += 2;
  box.style.transform = "translateX(" + x + "px)";
  if (x < 400) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);` },
        { t: `p`, text: `第二段是虚拟列表的核心计算，纯函数，能直接跑。给定滚动位置、视口高度、行高与总行数，算出该渲染哪几行、内容要平移多少。` },
        { t: `code`, lang: `javascript`, code: `function visibleRange(scrollTop, viewH, rowH, total) {
  const start = Math.max(0, Math.floor(scrollTop / rowH) - 2);
  const end = Math.min(total, Math.ceil((scrollTop + viewH) / rowH) + 2);
  return { start: start, end: end, offset: start * rowH };
}
console.log(visibleRange(1200, 600, 40, 10000));` },
        { t: `p`, text: `滚到 1200、视口 600、行高 40、共一万行时，输出 start 28、end 47、offset 1120。上下各多两行做缓冲，快速滚动不会露白；容器总高度写成行高乘总行数，内容整体平移负的 offset。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一次改动落到哪一层，代价差一个数量级</text><rect x="40" y="66" width="170" height="96" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="125" y="92" font-size="15" text-anchor="middle" fill="#1a2233">重排</text><text x="125" y="116" font-size="14" text-anchor="middle" fill="#8a4308">布局重新算</text><text x="125" y="138" font-size="14" text-anchor="middle" fill="#5c6a80">改宽高、字体、位置</text><text x="125" y="160" font-size="14" text-anchor="middle" fill="#5c6a80">代价最大</text><rect x="240" y="66" width="170" height="96" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="325" y="92" font-size="15" text-anchor="middle" fill="#1a2233">重绘</text><text x="325" y="116" font-size="14" text-anchor="middle" fill="#2456b8">跳过布局</text><text x="325" y="138" font-size="14" text-anchor="middle" fill="#5c6a80">改颜色、背景、阴影</text><text x="325" y="160" font-size="14" text-anchor="middle" fill="#5c6a80">代价中等</text><rect x="440" y="66" width="170" height="96" rx="10" fill="#2456b8"/><text x="525" y="92" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">合成</text><text x="525" y="116" font-size="14" text-anchor="middle" fill="#dce7f8">主线程不参与</text><text x="525" y="138" font-size="14" text-anchor="middle" fill="#dce7f8">改 transform、opacity</text><text x="525" y="160" font-size="14" text-anchor="middle" fill="#dce7f8">代价最小</text><text x="320" y="200" font-size="14" text-anchor="middle" fill="#8a4308">动画只碰 transform 与 opacity，这条经验能省掉大半掉帧</text><text x="320" y="232" font-size="14" text-anchor="middle" fill="#5c6a80">动画帧回调对齐到每帧绘制之前，一帧只执行一次</text><text x="320" y="264" font-size="14" text-anchor="middle" fill="#5c6a80">虚拟列表只渲染可见的行，其余用占位撑住滚动条</text></svg>`, caption: `三档代价从布局到合成逐级下降，选对属性等于免费提速。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `在动画帧回调里做排序、深拷贝这类重活，帧预算照样爆掉；重活要切片或交给 Worker。`,
          `监听滚动后不合并计算，一帧触发多次，越优化越卡。`,
          `虚拟列表忘了给容器设总高度，滚动条只有一屏长，根本滚不到底。`,
          `给元素乱加 will-change，图层数量暴涨，显存和合成开销一起上来。`,
          `用 offsetTop 在滚动里逐个读位置，每次都是一次同步布局。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `给一千行数据做固定行高虚拟滚动，滚动时 DOM 节点不超过 30 个。`,
          `用两版动画在同一条时间轴上对比帧率，记录平均帧时间。`,
          `写一个合并到一帧的滚动处理器，验证一帧最多执行一次。`,
          `打开绘制闪烁，找三处不必要的重绘并修掉。`,
          `把一段读写交替的代码改成读写分离，量出差值。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：动画只碰 transform 与 opacity，调度交给动画帧回调，长列表只渲染看得见的那一段。` }
      ]
    },
    {
      id: `jsx06`,
      title: `第 6 课 · Node：进程`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：看清一个 Node 进程里装了什么，会用参数与环境变量配置它，用退出码跟外界对话，并能安全地开子进程收子进程。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `一个 Node 进程里装着一个 V8 实例、一个 libuv 事件循环和一堆底层绑定，有自己的内存空间、打开的文件描述符和一份环境变量表。启动时操作系统分配进程号，并把父进程的环境变量拷贝一份进来；之后两边各改各的，互不影响。` },
        { t: `p`, text: `process 是随时可用的全局对象：参数数组、环境变量表、当前工作目录、进程号，还有决定怎么退出的退出码。退出码是进程留给外面的唯一一句话：0 成功，1 一般错误，2 用法错误，被信号打断通常是 128 加信号编号，Ctrl+C 对应 130。CI 不看日志，只看这个数字。` },
        { t: `p`, text: `要开新进程有三种常用姿势。spawn 直接起一个程序，用管道收发输出，不经过 shell；exec 把整条命令交给 shell，把输出缓冲成一个字符串回来，缓冲有上限；fork 专门起另一个 Node 进程，父子之间多一条消息通道。` },
        { t: `p`, text: `打个比方：每个进程是一间独立车间，有自己的原料仓和工牌。spawn 是新开一间车间，用管道把成品运出来；exec 是把活交给门口的调度员，让他跑完整包送回来，包太大就装不下；fork 是开一间同款车间，还拉了一条内部电话线。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `写一个命令行工具，参数从命令行来、配置从环境变量来，缺了就报错退出。`,
          `用退出码让 CI 正确判断成败，而不是永远绿。`,
          `把一次长任务拆成子进程，主进程被打断时带着子进程一起收尾。`,
          `排查端口占用时，知道是上一个进程没退干净而不是代码写错。`
        ]},
        { t: `h2`, text: `演示：参数、环境变量与退出码` },
        { t: `p`, text: `这段脚本读环境变量和命令行参数，端口不是数字就以 2 退出。运行方式是 PORT=8080 node cli.mjs 小明。` },
        { t: `code`, lang: `javascript`, code: `const port = Number(process.env.PORT || 3000);
const name = process.argv[2] || "world";
if (Number.isNaN(port)) {
  console.error("PORT 必须是数字");
  process.exit(2);
}
console.log("hello " + name + ", port " + port);` },
        { t: `p`, text: `输出 hello 小明, port 8080。把 PORT 换成 abc，那句话不打印，进程以 2 退出，在 shell 里用 echo $? 能看到 2。下一段用 spawn 起一个自己，把输出接到当前终端，退出时打印退出码与信号。` },
        { t: `code`, lang: `javascript`, code: `import { spawn } from "node:child_process";
const child = spawn(process.execPath, ["-e", "console.log(process.pid)"], { stdio: "inherit" });
child.on("exit", function (code, signal) {
  console.log("子进程结束 code=" + code + " signal=" + signal);
});` },
        { t: `p`, text: `正常退出时 code 是 0、signal 是 null；被 kill 掉时 code 是 null、signal 是 SIGTERM。两者要分开判，否则会把被杀误判成成功。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="42" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">父进程开子进程：内存与环境变量各一份副本</text><rect x="40" y="86" width="180" height="96" rx="10" fill="#2456b8"/><text x="130" y="112" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">父进程 pid 1234</text><text x="130" y="136" font-size="14" text-anchor="middle" fill="#dce7f8">PORT=3000</text><text x="130" y="158" font-size="14" text-anchor="middle" fill="#dce7f8">自己的内存</text><rect x="380" y="66" width="210" height="64" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="485" y="92" font-size="15" text-anchor="middle" fill="#1a2233">子进程 A pid 1235</text><text x="485" y="114" font-size="14" text-anchor="middle" fill="#5c6a80">env 是拷贝来的副本</text><rect x="380" y="146" width="210" height="64" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="485" y="172" font-size="15" text-anchor="middle" fill="#1a2233">子进程 B pid 1236</text><text x="485" y="194" font-size="14" text-anchor="middle" fill="#5c6a80">各有自己的退出码</text><path d="M222 120L376 100" stroke="#2456b8" stroke-width="2.5"/><polygon points="378,100 367,95 369,107" fill="#2456b8"/><path d="M222 150L376 176" stroke="#2456b8" stroke-width="2.5"/><polygon points="378,177 367,182 369,170" fill="#2456b8"/><text x="300" y="86" font-size="14" text-anchor="middle" fill="#2456b8">spawn</text><text x="320" y="232" font-size="14" text-anchor="middle" fill="#5c6a80">子进程改了环境变量，不影响父进程；父进程之后再改，也传不过去</text><text x="320" y="264" font-size="14" text-anchor="middle" fill="#8a4308">退出码 0 成功，1 出错，2 用法错，130 是被 Ctrl+C 打断</text></svg>`, caption: `父进程复制一份环境变量再开车间，之后各改各的，只靠退出码报平安。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `在父进程里改环境变量，以为能影响已经跑起来的子进程；子进程拿到的是启动那一刻的副本。`,
          `用 exec 跑输出很大的命令，报 Error: maxBuffer length exceeded 且子进程被强杀；该换 spawn 流式读。`,
          `不处理中断信号，Ctrl+C 之后端口还占着，下次启动报 EADDRINUSE。`,
          `靠强制退出码 0 收场，管道里还没写完的输出丢掉，日志缺最后几行。`,
          `把数据库密码写进环境变量又整份打进日志，等于把钥匙贴在门上。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个命令行工具：缺参数以 2 退出、参数非法以 1 退出、成功以 0 退出，用 echo $? 逐条验证。`,
          `用 spawn 起一个长任务子进程，主进程收到终止信号时先给子进程发信号再退出。`,
          `测出 exec 的缓冲上限，改写成 spawn 流式读取同一份输出。`,
          `写一个包装脚本，原样透传子进程的退出码。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：进程是一间独立车间，环境变量只复制一次，退出码是它对外说的最后一句话。` }
      ]
    },
  ],
};
