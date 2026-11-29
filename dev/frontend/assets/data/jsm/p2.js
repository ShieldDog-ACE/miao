/* 喵站 · JavaScript 掌握 正文分部 p2：第 7–12 课
 *
 * 导出 window.MIAO_JSM_P2 = { chapters: [...] }，由装配层按章 id 合并。
 * 六栏固定：目标 tip → 原理讲解 → 假设它能干什么 → 演示 → 常见坑 → 任务 → 一句话 tip。
 * 正文与代码里不出现反引号与模板插值符号；交叉引用只往回指。
 * 本机没有 node，只做了结构与逻辑自查。 */
window.MIAO_JSM_P2 = {
  chapters: [
    {
      id: `jsm07`,
      title: `第 7 课 · async/await：把异步写成同步`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把 async 函数看成一抬会自动帮你串 then 的机器，会用 await 与 try/catch，并知道 Promise.all 什么时候非用不可。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `async 函数调用后一定返回一个 Promise，这一点先记住。函数体里遇到 await 就暂停，把后面还没跑的代码登记成等这个 Promise 完成之后再接着跑，然后把控制权交回调用方；等到了，从暂停那一行继续往下。写起来像同步，跑起来仍然是异步。可以想成在窗口前排队叫号：你人站在那儿不动，柜台却可以继续给别人办事，你的等不占着主线程。` },
        { t: `p`, text: `try/catch 能接住 await 的失败，因为 await 一个 rejected 的 Promise 等价于在那一行 throw。这比 then 链上的 catch 更贴近同步写法，错误范围和变量范围能对上。如果异常在函数里没被接住，它就变成 async 函数返回的那个 Promise 的 rejection。` },
        { t: `p`, text: `串行与并行是最常见的性能坑。三个 await 写成一排是串行，一个等完再等下一个，总时长是三者之和；彼此不依赖的请求要用 Promise.all 一起发，总时长取最慢的那一个。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `把有先后依赖的接口调用写成从上到下的顺序代码。`,
          `用 try/catch/finally 统一处理失败与收尾，不必每层各写一遍。`,
          `用 Promise.all 并发拉取互不依赖的数据，等待取最慢的那个。`,
          `用 Promise.allSettled 允许部分失败，一次拿到每一项的结果。`
        ]},
        { t: `h2`, text: `演示 1 · 三个 await 排成一排` },
        { t: `p`, text: `这段在验证串行。两个 wait 各两百毫秒，第二个要等第一个回来才开始，所以总耗时大约四百毫秒。` },
        { t: `code`, lang: `javascript`, code: `function wait(ms, v) {\n  return new Promise((r) => setTimeout(() => r(v), ms));\n}\nasync function serial() {\n  const a = await wait(200, "a");\n  const b = await wait(200, "b");\n  return a + b;\n}\nserial().then((s) => console.log(s));` },
        { t: `p`, text: `输出 ab。自己掐一次时间会看到四百毫秒左右。这两个请求其实互不依赖，排队纯属写法造成的，改起来也只是换一个调用方式。` },
        { t: `h2`, text: `演示 2 · 同时发出去` },
        { t: `p`, text: `这段在验证并行。Promise.all 把两个 Promise 同时发出去，再用解构一次拿到两份结果。` },
        { t: `code`, lang: `javascript`, code: `function wait(ms, v) {\n  return new Promise((r) => setTimeout(() => r(v), ms));\n}\nasync function parallel() {\n  const [a, b] = await Promise.all([wait(200, "a"), wait(200, "b")]);\n  return a + b;\n}\nparallel().then((s) => console.log(s));` },
        { t: `p`, text: `大约两百毫秒输出 ab。代价是只要有一个 reject，整个 all 就立刻 reject；要允许部分失败就换 allSettled，它返回每一项的 status 以及 value 或 reason，你得自己按 status 分支。` },
        { t: `h2`, text: `演示 3 · 失败能被接住` },
        { t: `p`, text: `这段在验证 await 的失败能被 try/catch 接住，finally 也会执行。` },
        { t: `code`, lang: `javascript`, code: `async function load() {\n  try {\n    await Promise.reject(new Error("网络断了"));\n    return "不会到这";\n  } catch (e) {\n    return "降级：" + e.message;\n  } finally {\n    console.log("收尾");\n  }\n}\nload().then((s) => console.log(s));` },
        { t: `p`, text: `输出 收尾 然后 降级：网络断了。finally 在 return 落地之前跑，所以先打印；函数最后返回的是 catch 里那个字符串。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">同样的两个请求，两种排法</text><text x="52" y="106" font-size="15" font-weight="700" fill="#8a4308">串行</text><rect x="110" y="84" width="196" height="36" rx="8" fill="#8a4308"/><text x="208" y="108" font-size="14" text-anchor="middle" fill="#ffffff">a 200ms</text><rect x="310" y="84" width="196" height="36" rx="8" fill="#8a4308"/><text x="408" y="108" font-size="14" text-anchor="middle" fill="#ffffff">b 200ms</text><text x="552" y="108" font-size="14" fill="#8a4308">合计 400ms</text><text x="52" y="196" font-size="15" font-weight="700" fill="#2456b8">并行</text><rect x="110" y="166" width="396" height="26" rx="7" fill="#2456b8"/><text x="308" y="185" font-size="14" text-anchor="middle" fill="#ffffff">a 与 b 同时发出 200ms</text><text x="552" y="185" font-size="14" fill="#2456b8">合计 200ms</text><text x="320" y="238" font-size="14" text-anchor="middle" fill="#5c6a80">await 一字排开就是串行；互不依赖的活交给 Promise.all</text></svg>`, caption: `串行是排队，并行是同时发出；省下的是等待，不是计算。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `在 forEach 里写 async 回调，以为会等全部完成，其实 forEach 不返回 Promise。`,
          `三个 await 写一排，本可以并行，接口慢了三倍，还找不到原因。`,
          `async 函数里 return 一个 Promise，外面又 await 一次，白白多包一层。`,
          `只给单个 await 加 try/catch，忘了 Promise.all 里一个失败会带走全部。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `把演示 1 改成三件事并行，用时间戳打印总耗时。`,
          `用 for...of 加 await 串行处理一个数组，再换成 Promise.all 比较。`,
          `写一个函数同时请求两个接口，允许其中一个失败，但结果里要标出哪个失败。`,
          `把一个回调风格的接口用 async 包一层，失败时返回默认值。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：async 只是让 then 链看起来像顺序代码；await 一个排一个就是串行，要用 Promise.all 才并行。` }
      ]
    },
    {
      id: `jsm08`,
      title: `第 8 课 · 事件循环：微任务`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把调用栈、任务队列、微任务队列三者的关系和执行顺序说清，能准确排出常见混合代码的输出。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `JS 只有一个调用栈，同步代码在栈上一条条执行。碰到定时器、网络回调这类要等外部世界的事，就交给宿主环境，完成后把回调放进任务队列，这一类叫宏任务。微任务队列放的是 Promise 的 then、queueMicrotask、MutationObserver 这一类。` },
        { t: `p`, text: `规则只有一句：每执行完一个宏任务，就把微任务队列清空，清空之后才去取下一个宏任务。页面渲染也插在这个空档里，所以重活要拆开做，不然一帧都刷不出来。把顺序写下来就是：同步代码、微任务全部、一个宏任务、微任务全部、下一个宏任务。setTimeout(fn, 0) 不是立刻执行，它只是排到宏任务队尾。` },
        { t: `p`, text: `比方：宏任务是排号办业务的人，微任务是刚办完立刻要补的材料。柜员每办完一个人，先把桌上所有补材料处理干净，才叫下一个号。你交一叠补材料，他就一张张处理完，后面的号一直等着。推论是：微任务里再排微任务，仍然在当前这一轮清空里处理，队列要彻底空了才往前走，一直往里排就永远轮不到渲染。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `判断一段混合代码的输出顺序，写测试时不被时序骗。`,
          `明白为什么加载状态要先渲染出来，再跑重活。`,
          `排查明明先发请求、日志却反过来的顺序问题。`,
          `理解 await 之后的代码为什么总排在当前同步代码后面。`
        ]},
        { t: `h2`, text: `演示 1 · 四步顺序` },
        { t: `p`, text: `这段在验证四步顺序。同步的 1 和 4 先跑完，微任务 3 在栈空后立刻清，宏任务 2 排在最后。` },
        { t: `code`, lang: `javascript`, code: `console.log("1");\nsetTimeout(() => console.log("2"), 0);\nPromise.resolve().then(() => console.log("3"));\nconsole.log("4");` },
        { t: `p`, text: `输出 1 4 3 2。把 0 改成 100 结果也一样，只是等得更久；宏任务的先后只和排队顺序有关，和写的数字关系不大。` },
        { t: `h2`, text: `演示 2 · await 也是微任务` },
        { t: `p`, text: `这段在验证 await 让出的位置。函数先打印 a，遇到 await 就把后面的 b 交出去，主线程接着打印 c。` },
        { t: `code`, lang: `javascript`, code: `async function f() {\n  console.log("a");\n  await null;\n  console.log("b");\n}\nf();\nconsole.log("c");` },
        { t: `p`, text: `输出 a c b。await 后面跟 null 也一样，await 什么都等，哪怕等的是一个已经完成的值，也要让出当前这一段。` },
        { t: `h2`, text: `演示 3 · 每个宏任务后清微任务` },
        { t: `p`, text: `这段在验证清空的时机。两个定时器排队，但第一个跑完时插进来的 p1 会抢在 t2 前面。` },
        { t: `code`, lang: `javascript`, code: `setTimeout(() => {\n  console.log("t1");\n  Promise.resolve().then(() => console.log("p1"));\n}, 0);\nsetTimeout(() => console.log("t2"), 0);` },
        { t: `p`, text: `输出 t1 p1 t2。真实项目里这条规则的样子是：点击回调里发起的 Promise，会在本次回调结束、下一次绘制之前跑完，所以它不会拖慢这一帧。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">每一轮：清空微任务，才取下一个宏任务</text><rect x="30" y="70" width="150" height="104" rx="11" fill="#2456b8"/><text x="105" y="98" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">调用栈</text><text x="105" y="122" font-size="14" text-anchor="middle" fill="#dce7f8">同步代码一条条跑</text><text x="105" y="146" font-size="14" text-anchor="middle" fill="#dce7f8">跑空为止</text><rect x="240" y="70" width="160" height="104" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="98" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">微任务队列</text><text x="320" y="122" font-size="14" text-anchor="middle" fill="#5c6a80">then  await 之后</text><text x="320" y="146" font-size="14" text-anchor="middle" fill="#8a4308">必须清到空</text><rect x="460" y="70" width="150" height="104" rx="11" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="535" y="98" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">宏任务队列</text><text x="535" y="122" font-size="14" text-anchor="middle" fill="#5c6a80">定时器 事件 网络</text><text x="535" y="146" font-size="14" text-anchor="middle" fill="#5c6a80">一次取一个</text><path d="M184 122H236" stroke="#2456b8" stroke-width="3"/><polygon points="238,122 228,116 228,128" fill="#2456b8"/><text x="210" y="108" font-size="14" text-anchor="middle" fill="#2456b8">栈空</text><path d="M404 122H456" stroke="#5c6a80" stroke-width="3"/><polygon points="458,122 448,116 448,128" fill="#5c6a80"/><text x="430" y="108" font-size="14" text-anchor="middle" fill="#5c6a80">清完</text><path d="M535 178V212H105V178" stroke="#2456b8" stroke-width="2.5" fill="none" stroke-dasharray="7 5"/><polygon points="105,176 99,186 111,186" fill="#2456b8"/><text x="320" y="232" font-size="14" text-anchor="middle" fill="#2456b8">回到调用栈，跑这个宏任务，再清一次微任务</text><text x="320" y="264" font-size="14" text-anchor="middle" fill="#8a4308">setTimeout(fn, 0) 只是排到宏任务队尾，不是立刻跑</text></svg>`, caption: `微任务永远插在当前宏任务之后、下一个宏任务之前。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `以为 setTimeout(fn, 0) 立刻执行，其实要等当前宏任务和微任务都清完。`,
          `在微任务里再排微任务，队列一直清不空，页面卡死。`,
          `把 Promise 的 then 当宏任务排，顺序全错。`,
          `用 await 以为会阻塞主线程，其实只是让出。`,
          `在旧版本运行时里假设定时器与 IO 的固定先后，换版本结果就变了。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一段含两个定时器与三个 then 的代码，先写出预期顺序再跑。`,
          `用 queueMicrotask 和 then 交替排三次，验证它们都在同一个微任务队列。`,
          `写一个函数，先渲染加载状态再跑五十毫秒的计算，观察页面有没有卡住。`,
          `用一个小实验说明 await 前后两行的打印顺序，并解释为什么。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：一个宏任务配一整轮微任务；微任务不清空，下一个宏任务不开始。` }
      ]
    },
    {
      id: `jsm09`,
      title: `第 9 课 · DOM：事件`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：会选节点、绑事件，理解冒泡与委托，能给输入框这类高频事件加上防抖。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `页面是一棵树，document 在最上面，元素一层层往下。querySelector 按 CSS 选择器找第一个匹配，querySelectorAll 返回一个静态列表，不是会自己更新的集合，DOM 变了它不变。` },
        { t: `p`, text: `事件从最外层往下走到目标，这一段叫捕获；再从目标往上回到最外层，叫冒泡。addEventListener 默认在冒泡阶段触发，第三个参数写 true 才是捕获。stopPropagation 阻止继续传播，preventDefault 阻止默认行为，这两件事经常被混成一件。` },
        { t: `p`, text: `委托就是把监听器绑在父节点上，靠 event.target 判断真正点的是谁。好处很实在：新增的子节点自动生效，一百行不用绑一百个监听器，清理也只要一处。` },
        { t: `p`, text: `比方：冒泡像小区里的通知，从具体那户一层层往上传到物业；委托像物业在门口装一个总前台，谁进来都登记一次，不用每户门口站一个人。防抖是另一件事：事件停下来一段时间才执行，适合输入框搜索。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `一个长列表用委托处理点击，动态加行不用重新绑。`,
          `输入框搜索加防抖，用户停手后才发一次请求。`,
          `在父级统一收集表单变化，子元素随便增删。`,
          `用事件对象区分左右键，区分按的是哪个键。`
        ]},
        { t: `h2`, text: `演示 1 · 一个监听管一整列` },
        { t: `p`, text: `这段在验证委托。监听只绑一次，e.target 是真正被点的元素，可能是个 span，用 closest 往上找到 li，再读 data-id。新加的 li 自动享有这个监听。` },
        { t: `code`, lang: `javascript`, code: `const list = document.querySelector("#list");\nlist.addEventListener("click", (e) => {\n  const li = e.target.closest("li");\n  if (!li) return;\n  console.log("点了 " + li.dataset.id);\n});` },
        { t: `p`, text: `在浏览器里跑，点任意一行都会打印它的 id。如果换成给每个 li 单独绑，列表一长，绑定和清理的成本都跟着涨，动态加行还得记得补绑。` },
        { t: `h2`, text: `演示 2 · 停手之后才执行` },
        { t: `p`, text: `这段在验证防抖。连续调用三次，前两次的定时器被清掉，只有最后一次在三百毫秒后执行。` },
        { t: `code`, lang: `javascript`, code: `function debounce(fn, ms) {\n  let t = null;\n  return (...args) => {\n    clearTimeout(t);\n    t = setTimeout(() => fn(...args), ms);\n  };\n}\nconst onSearch = debounce((q) => console.log("查 " + q), 300);\nonSearch("a"); onSearch("ab"); onSearch("abc");` },
        { t: `p`, text: `输出 查 abc，只打印一次。真绑到 DOM 上时要注意 this：这里用箭头函数，this 不指向元素；需要元素时用普通函数，或者从事件参数里取 currentTarget。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><rect x="16" y="16" width="608" height="288" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">事件往上冒泡，委托在一层收口</text><rect x="60" y="66" width="180" height="42" rx="9" fill="#ffffff" stroke="#5c6a80" stroke-width="2"/><text x="150" y="93" font-size="14" text-anchor="middle" fill="#1a2233">document</text><rect x="60" y="128" width="180" height="42" rx="9" fill="#2456b8"/><text x="150" y="155" font-size="14" font-weight="700" text-anchor="middle" fill="#ffffff">ul  ← 监听绑在这</text><rect x="60" y="190" width="180" height="42" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="150" y="217" font-size="14" text-anchor="middle" fill="#1a2233">li</text><rect x="60" y="252" width="180" height="42" rx="9" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="150" y="279" font-size="14" text-anchor="middle" fill="#1a2233">span  ← 真正被点</text><path d="M30 273V149" stroke="#2456b8" stroke-width="3" fill="none"/><polygon points="30,147 24,157 36,157" fill="#2456b8"/><text x="98" y="300" font-size="14" text-anchor="middle" fill="#2456b8">冒泡方向向上</text><path d="M260 90V268" stroke="#8a4308" stroke-width="2.5" stroke-dasharray="7 5" fill="none"/><polygon points="260,270 254,260 266,260" fill="#8a4308"/><text x="330" y="118" font-size="14" text-anchor="middle" fill="#8a4308">捕获方向向下</text><text x="450" y="170" font-size="14" text-anchor="middle" fill="#5c6a80">一个监听器收下所有行</text><text x="450" y="196" font-size="14" text-anchor="middle" fill="#5c6a80">靠 closest 找回具体那一条</text></svg>`, caption: `点击从下往上冒；绑在父级就只收一次口，新增的行自动算数。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `用 innerHTML 拼用户输入，等于留了一个注入口子。`,
          `在循环里给每个元素绑监听，列表一长就卡。`,
          `用 stopPropagation 挡住冒泡，父级的委托收不到事件。`,
          `防抖函数每次调用都新建定时器却没清掉，等于没防。`,
          `DOM 还没加载就去选节点，拿到 null，后续调用直接报错。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个待办列表，用委托同时处理完成和删除两个按钮。`,
          `给搜索框加三百毫秒防抖，用控制台计数验证只发一次。`,
          `写一个函数，阻止表单提交并读出所有输入的 name 与 value。`,
          `用捕获阶段在 document 上打印事件路径，观察它和冒泡的顺序差别。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：事件从目标往上冒，委托就在父级收口；防抖是把一串触发压成最后一次。` }
      ]
    },
    {
      id: `jsm10`,
      title: `第 10 课 · 网络：fetch 缓存`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：会用 fetch 发请求、读 JSON，能分清网络错误与 HTTP 错误，并看懂几个常见的缓存响应头。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `fetch 返回一个 Promise，它 resolve 的时机是收到响应头，不是收完全部内容。所以服务器回 404 或 500 时它照样 resolve，只有断网、域名解析失败这类才 reject。这是最常见的一处误解。要判 HTTP 错误，自己看 response.ok。` },
        { t: `p`, text: `比方：fetch 像快递员先把包裹单递给你。单子上写着已送达还是地址错误，但他不负责拆包；你要读里面的东西，还得再调 response.json()，那又是一个 Promise。` },
        { t: `p`, text: `缓存由响应头决定。Cache-Control: max-age=60 表示六十秒内直接用本地副本，不发请求；no-store 表示一律不缓存；ETag 是内容指纹，下次请求带上 If-None-Match，服务器比对没变就回 304，正文为空，浏览器用本地那份。` },
        { t: `p`, text: `请求方法、头、体都在第二个参数里配。POST 要设 Content-Type: application/json，body 传 JSON.stringify 的结果。跨域请求要服务器给 CORS 头，前端改不了这一层。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `拉一个列表，做加载中、空、错误三种状态。`,
          `提交表单到后端，处理 400 返回的字段级错误。`,
          `给静态资源设长缓存，给接口设短缓存。`,
          `用 AbortController 取消一个已经过时的搜索请求。`
        ]},
        { t: `h2`, text: `演示 1 · 先把 HTTP 错误变成异常` },
        { t: `p`, text: `这段在验证两种错误的区别。res.ok 是状态码在 200 到 299 之间；服务器回 500 时 fetch 不会自己 reject，是这一行把它转成异常。` },
        { t: `code`, lang: `javascript`, code: `async function getJson(url) {\n  const res = await fetch(url);\n  if (!res.ok) throw new Error("HTTP " + res.status);\n  return res.json();\n}\ngetJson("/api/todos")\n  .then((list) => console.log(list.length))\n  .catch((e) => console.log("失败：" + e.message));` },
        { t: `p`, text: `少了这一行，后面 res.json() 拿到的可能是错误页的 HTML，解析时再炸一次，报错位置离真正的原因很远。只有断网那类才会跳过这一行直接进 catch。` },
        { t: `h2`, text: `演示 2 · 三个缓存头` },
        { t: `p`, text: `这是服务器回的三个头，不是前端写的代码。三百秒内浏览器直接用本地副本；过了三百秒带 If-None-Match 去问，内容没变就回 304。` },
        { t: `code`, lang: `text`, code: `Cache-Control: max-age=300\nETag: "abc123"\nContent-Type: application/json` },
        { t: `p`, text: `304 的响应没有正文，浏览器把本地那份拿出来用。fetch 默认就遵守这些规则，不需要你手写缓存逻辑；要强制绕过，可以在请求参数里加 cache: no-store。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">fetch 只把响应头交给你，正文要再拆一次</text><rect x="30" y="82" width="140" height="56" rx="10" fill="#2456b8"/><text x="100" y="106" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">fetch(url)</text><text x="100" y="126" font-size="14" text-anchor="middle" fill="#dce7f8">返回 Promise</text><rect x="215" y="82" width="170" height="56" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="300" y="106" font-size="14" text-anchor="middle" fill="#1a2233">收到响应头就 resolve</text><text x="300" y="126" font-size="14" text-anchor="middle" fill="#8a4308">404 也是 resolve</text><rect x="430" y="82" width="180" height="56" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="520" y="106" font-size="14" text-anchor="middle" fill="#1a2233">res.ok 判状态码</text><text x="520" y="126" font-size="14" text-anchor="middle" fill="#5c6a80">不过就自己 throw</text><path d="M174 110H211" stroke="#2456b8" stroke-width="3"/><polygon points="213,110 203,104 203,116" fill="#2456b8"/><path d="M389 110H426" stroke="#2456b8" stroke-width="3"/><polygon points="428,110 418,104 418,116" fill="#2456b8"/><rect x="245" y="182" width="150" height="56" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="320" y="206" font-size="14" text-anchor="middle" fill="#1a2233">res.json()</text><text x="320" y="226" font-size="14" text-anchor="middle" fill="#5c6a80">又一个 Promise</text><path d="M300 142V178" stroke="#2456b8" stroke-width="2.5"/><polygon points="300,180 294,170 306,170" fill="#2456b8"/><text x="320" y="270" font-size="14" text-anchor="middle" fill="#8a4308">命中缓存回 304 时没有正文，浏览器直接用本地那份</text></svg>`, caption: `fetch 的成功只代表拿到了响应头；正文与状态码都要自己再处理一步。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `把 404 当 catch 处理，结果 catch 永远不进，页面显示空白。`,
          `忘了 await res.json()，拿到的是 Promise 对象，打印出来是 [object Promise]。`,
          `POST 不设 Content-Type，后端读不到 JSON。`,
          `给带用户信息的接口设了 public 长缓存，换个人登录还看到上一个的数据。`,
          `循环里对同一个 URL 连发请求，不做去重也不取消，后端被打穿。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `写一个函数，请求列表并区分加载中、空数组、HTTP 错误三种状态。`,
          `给搜索请求加 AbortController，连续输入时取消上一个。`,
          `用浏览器面板看一次 304，把请求头和响应头各抄三个下来。`,
          `写一个 POST 提交函数，把 400 返回的字段错误渲染到对应输入框。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：fetch 只对断网 reject，状态码要自己看 ok；缓存怎么走由响应头说了算。` }
      ]
    },
    {
      id: `jsm11`,
      title: `第 11 课 · 工程化：打包`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：弄清 npm 装进来的到底是什么、package.json 里哪些字段真正影响运行，以及 Vite 的开发与生产两条路差在哪。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `npm 干两件事：从注册表把包下载到 node_modules，按 package.json 记录版本与脚本。dependencies 是运行时要用的，devDependencies 只在开发和构建时用。版本号前面的尖号允许次版本升级，波浪号只允许补丁升级，真正锁住这次装的是 package-lock.json。可以记成：node_modules 是仓库，package.json 是采购清单，lock 文件是这次实际到货的签收单；别人复现你的环境靠签收单，不是靠清单。` },
        { t: `p`, text: `打包器做的事：从入口出发顺着 import 找到所有依赖，把浏览器不认识的东西转成能跑的形式，最后合并、压缩、按内容哈希命名。开发模式不打包，用原生模块按需加载，所以启动快；生产模式才真正打包压缩。` },
        { t: `p`, text: `生产构建关心三件事：体积、缓存、正确性。体积看产物报告；缓存靠文件名里的哈希，内容不变文件名不变，浏览器就能一直用旧的；正确性靠环境变量在构建时被替换成字面量。Vite 只把 VITE_ 前缀的变量暴露给前端，别把密钥写进去，它们会明文进产物。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `用 npm run dev 起本地服务，改一行立刻看到。`,
          `用 npm run build 出产物，丢到任意静态服务器就能跑。`,
          `运行时与开发依赖分开，生产安装不必装测试工具。`,
          `用 lock 文件保证 CI 与本地装出同一套版本。`
        ]},
        { t: `h2`, text: `演示 1 · 一份能跑的 package.json` },
        { t: `p`, text: `这段在验证几个真正要紧的字段。type 决定 .js 按哪种模块解析，三个脚本对应开发、构建、本地预览，两个依赖栏分得很清楚。` },
        { t: `code`, lang: `json`, code: `{\n  "name": "todo",\n  "type": "module",\n  "scripts": {\n    "dev": "vite",\n    "build": "vite build",\n    "preview": "vite preview"\n  },\n  "dependencies": { "nanoid": "^5.0.0" },\n  "devDependencies": { "vite": "^5.0.0" }\n}` },
        { t: `p`, text: `nanoid 是运行时要用，进 dependencies；vite 只在开发和构建时用，进 devDependencies。放错栏位的后果很直接：生产环境按 dependencies 装，缺了运行时的包就起不来。` },
        { t: `h2`, text: `演示 2 · 从装到出` },
        { t: `p`, text: `这段在验证最短路径。第一条按 lock 文件装依赖，第二条出 dist 目录，里面是 index.html 加带哈希的 js 与 css。` },
        { t: `code`, lang: `bash`, code: `npm install\nnpm run build\nnpm run preview` },
        { t: `p`, text: `用 preview 起一个静态服务验证产物，别直接双击 dist/index.html：模块脚本和绝对路径在 file 协议下都会失败，这也是很多人以为构建坏了的原因。` },
        { t: `h2`, text: `演示 3 · 环境变量是构建时替换` },
        { t: `p`, text: `这段在验证变量怎么进代码。构建时 VITE_API_BASE 被替换成 .env 里的字面量，产物里没有读取环境的能力。` },
        { t: `code`, lang: `javascript`, code: `const base = import.meta.env.VITE_API_BASE;\nexport function api(path) {\n  return fetch(base + path).then((r) => {\n    if (!r.ok) throw new Error("HTTP " + r.status);\n    return r.json();\n  });\n}` },
        { t: `p`, text: `正因为是替换，密钥放进来就等于公开。检查方法很简单：在 dist 里搜一下变量名，能搜到值就说明它已经进了产物。` },
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280"><rect x="16" y="16" width="608" height="248" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">入口出发，顺着 import 收拢，再出成静态文件</text><rect x="30" y="82" width="150" height="96" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="105" y="106" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">源码</text><text x="105" y="130" font-size="14" text-anchor="middle" fill="#5c6a80">main.js</text><text x="105" y="152" font-size="14" text-anchor="middle" fill="#5c6a80">App.js  style.css</text><rect x="240" y="96" width="150" height="68" rx="11" fill="#2456b8"/><text x="315" y="122" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">打包器</text><text x="315" y="146" font-size="14" text-anchor="middle" fill="#dce7f8">转译 合并 压缩</text><rect x="450" y="82" width="160" height="96" rx="11" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="530" y="106" font-size="15" font-weight="700" text-anchor="middle" fill="#1a2233">dist</text><text x="530" y="130" font-size="14" text-anchor="middle" fill="#5c6a80">index.html</text><text x="530" y="152" font-size="14" text-anchor="middle" fill="#5c6a80">app-8f3a.js</text><text x="530" y="172" font-size="14" text-anchor="middle" fill="#5c6a80">style-2b91.css</text><path d="M184 130H236" stroke="#2456b8" stroke-width="3"/><polygon points="238,130 228,124 228,136" fill="#2456b8"/><path d="M394 130H446" stroke="#2456b8" stroke-width="3"/><polygon points="448,130 438,124 438,136" fill="#2456b8"/><text x="320" y="212" font-size="14" text-anchor="middle" fill="#8a4308">文件名带内容哈希：内容不变名字不变，缓存才敢设长</text><text x="320" y="240" font-size="14" text-anchor="middle" fill="#5c6a80">开发模式按需加载不打包；生产模式才真正合并压缩</text></svg>`, caption: `打包把一张依赖网收成几个静态文件；哈希让缓存与更新可以共存。` },
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `装包时不写进 package.json，别人一装就报模块找不到。`,
          `把 devDependencies 里的东西 import 到运行时代码，生产构建直接失败。`,
          `删了 lock 文件重装，版本悄悄变了，线上行为跟着变。`,
          `把密钥写进 VITE_ 变量，产物里明文可见。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `建一个项目，装一个运行时依赖和一个开发依赖，分别看两个栏位。`,
          `跑一次 build，打开 dist 看文件名里的哈希，改一行再 build 比较。`,
          `建一个 .env，放一个 VITE_ 前缀变量，在代码里读出来打印。`,
          `故意把只在 devDependencies 的包 import 进入口，跑 build 记录报错。`
        ]},
        { t: `tip`, color: `green`, text: `本课一句话：清单写你要什么，签收单决定你拿到什么；构建产物带哈希，缓存和更新才能同时成立。` }
      ]
    },
    {
      id: `jsm12`,
      title: `第 12 课 · 项目：一个待办应用`,
      blocks: [
        { t: `tip`, color: `blue`, text: `本课目标：把前面学的拼成一个能上线的待办应用，走完需求、架构、关键代码、运行方式、验收清单这五步。` },
        { t: `h2`, text: `原理讲解` },
        { t: `p`, text: `需求先写死，别边写边加。输入框回车新增一条，点条目切换完成，每条右侧一个删除按钮，顶部三个筛选（全部、未完成、已完成），刷新后列表和筛选都还在，列表为空时给一句提示，本地存储写失败时顶部出现一条可关闭的错误提示。` },
        { t: `p`, text: `架构分三层。数据层只管读写本地存储和增删改，渲染层只根据状态生成列表，事件层只负责把用户动作翻译成对状态的修改。三层之间只通过一个状态对象通信：items 数组加 filter 字符串，状态一变就重渲染并落盘。像一家小店：收银台只管记单，后厨只管照单做菜，仓库只管存取，谁都不替别人干活。这样分的好处是每层都能单独验证：数据层在控制台就能调，渲染层可以塞假数据，事件层只测状态有没有变。` },
        { t: `h2`, text: `假设它能干什么` },
        { t: `ul`, items: [
          `回车新增一条，输入框清空并保持焦点，可以连着录。`,
          `点一下条目切换完成，已完成的文字划线。`,
          `筛选切到未完成，列表和计数同时变。`,
          `刷新页面，条目和当前筛选都还在。`,
          `本地存储不可用时，顶部出现一条能关掉的提示，应用照常能用。`
        ]},
        { t: `h2`, text: `演示 1 · 数据层要能容忍坏数据` },
        { t: `p`, text: `读的时候 JSON.parse 可能炸，写的时候配额可能满，两头都用 try 包住，写失败返回布尔值让上层决定要不要提示。` },
        { t: `code`, lang: `javascript`, code: `const KEY = "todos.v1";\nfunction load() {\n  try { return JSON.parse(localStorage.getItem(KEY)) || []; }\n  catch (e) { return []; }\n}\nfunction save(items) {\n  try { localStorage.setItem(KEY, JSON.stringify(items)); return true; }\n  catch (e) { return false; }\n}` },
        { t: `p`, text: `读失败返回空数组，应用从空白开始而不是白屏；写失败返回 false，事件层据此显示提示。存储这一层永远不要把异常抛给界面，它是最容易出意外的地方。` },
        { t: `h2`, text: `演示 2 · 渲染与事件` },
        { t: `p`, text: `渲染层每次全量重建。几十条的量级足够快，也免去局部更新的同步问题；用 textContent 而不是 innerHTML，用户输入里的标签不会被当成代码执行。` },
        { t: `code`, lang: `javascript`, code: `function render(state) {\n  const list = state.items.filter((t) => state.filter === "all" ? true : state.filter === "done" ? t.done : !t.done);\n  ul.innerHTML = "";\n  for (const t of list) {\n    const li = document.createElement("li");\n    li.dataset.id = t.id;\n    li.className = t.done ? "done" : "";\n    li.textContent = t.title;\n    ul.appendChild(li);\n  }\n  empty.hidden = list.length > 0;\n}` },
        { t: `p`, text: `筛选就在渲染时做，状态里只存一个字符串。空状态不另外写分支，靠 empty.hidden 跟着列表长度走。事件层只做翻译，键盘负责新增，点击负责切换完成，两者最后都调用同一个 commit，由它统一落盘、重渲染、更新计数。` },
        { t: `code`, lang: `javascript`, code: `input.addEventListener("keydown", (e) => {\n  const title = input.value.trim();\n  if (e.key !== "Enter" || !title) return;\n  state.items.push({ id: Date.now(), title, done: false });\n  input.value = "";\n  commit();\n});\nul.addEventListener("click", (e) => {\n  const t = state.items.find((x) => String(x.id) === e.target.closest("li")?.dataset.id);\n  if (t) { t.done = !t.done; commit(); }\n});` },
        { t: `p`, text: `所有修改入口都走 commit，就不会出现某条路径忘了存。删除按钮也绑在同一个 ul 上，用 closest 找到具体的 li，再按 data-id 找数据。运行方式：用 Vite 起一个空模板，把上面几段拼进 main.js，index.html 里放一个输入框、一个列表容器和一个空状态容器；dev 调试，build 出 dist，preview 验证产物，最后把 dist 丢到任意静态服务器。` },
        { t: `h2`, text: `验收清单` },
        { t: `ul`, items: [
          `输入全是空格时回车，不新增任何条目。`,
          `新增成功后输入框清空且仍然聚焦，可以连续录入三条。`,
          `点条目切换完成，刷新后状态保持。`,
          `删除后条目消失，刷新后不再出现。`,
          `三个筛选切换时列表与计数一致，筛到空时显示空状态。`,
          `手动把本地存储里的值改坏，刷新后应用不白屏。`
        ]},
        { t: `h2`, text: `常见坑` },
        { t: `ul`, items: [
          `每次修改都重建整页，输入框焦点丢失，打字打到一半跳走。`,
          `用数组下标当 id，删掉中间一条后剩下的 id 全部错位。`,
          `把用户输入拼进 innerHTML，等于给自己开一个注入口子。`,
          `只在点击上处理，键盘用户无法完成任何操作。`,
          `忘了处理 JSON.parse 的异常，一条坏数据让整页白屏。`
        ]},
        { t: `h2`, text: `任务` },
        { t: `ul`, items: [
          `加一个清除全部已完成的按钮，并写清空列表时它该怎么表现。`,
          `给每条加编辑：双击进入输入态，回车保存，Esc 取消。`,
          `把筛选状态也存进本地存储，刷新后停在原来的筛选。`,
          `把渲染改成只更新变化的那一条，用一百条数据比较耗时。`
        ]},
        { t: `svg`, code: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300"><rect x="16" y="16" width="608" height="268" rx="16" fill="#eef3fb"/><text x="320" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#1a2233">一个状态对象，三条单向的路</text><rect x="236" y="106" width="170" height="70" rx="12" fill="#2456b8"/><text x="321" y="132" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff">state</text><text x="321" y="154" font-size="14" text-anchor="middle" fill="#dce7f8">items 与 filter</text><text x="321" y="172" font-size="14" text-anchor="middle" fill="#dce7f8">唯一的数据来源</text><rect x="30" y="110" width="140" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="100" y="136" font-size="15" text-anchor="middle" fill="#1a2233">事件层</text><text x="100" y="158" font-size="14" text-anchor="middle" fill="#5c6a80">键盘 点击</text><rect x="470" y="110" width="140" height="62" rx="10" fill="#ffffff" stroke="#2456b8" stroke-width="2"/><text x="540" y="136" font-size="15" text-anchor="middle" fill="#1a2233">渲染层</text><text x="540" y="158" font-size="14" text-anchor="middle" fill="#5c6a80">重建列表</text><rect x="236" y="216" width="170" height="52" rx="10" fill="#ffffff" stroke="#8a4308" stroke-width="2"/><text x="321" y="238" font-size="14" text-anchor="middle" fill="#1a2233">存储层</text><text x="321" y="258" font-size="14" text-anchor="middle" fill="#8a4308">读失败给空数组</text><path d="M174 130H232" stroke="#2456b8" stroke-width="3"/><polygon points="234,130 224,124 224,136" fill="#2456b8"/><text x="200" y="118" font-size="14" text-anchor="middle" fill="#2456b8">改</text><path d="M410 130H466" stroke="#2456b8" stroke-width="3"/><polygon points="468,130 458,124 458,136" fill="#2456b8"/><text x="438" y="118" font-size="14" text-anchor="middle" fill="#2456b8">读</text><path d="M321 180V212" stroke="#8a4308" stroke-width="3"/><polygon points="321,214 315,204 327,204" fill="#8a4308"/><path d="M410 176C470 200 470 220 410 236" stroke="#8a4308" stroke-width="2.5" fill="none" stroke-dasharray="6 5"/><polygon points="408,237 419,233 414,224" fill="#8a4308"/><text x="466" y="206" font-size="14" text-anchor="middle" fill="#8a4308">落盘</text></svg>`, caption: `事件只改状态，渲染只读状态，存储只被 commit 调用；三条路单向，不会互相打结。` },
        { t: `tip`, color: `green`, text: `本课一句话：需求写死、三层分开、所有修改走同一个 commit，这个小应用才经得起验收。` }
      ]
    }
  ]
};
