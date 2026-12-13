/* 喵站 · 题库 spec · 模拟基础（25 题）
 *
 * 出题口径见 dev/tools/bank/README.md。这份文件围绕「按规则一步步照着做」：
 * 日期与天数、字符串展开、机器人按指令移动、小规模生命游戏、进制转换过程、
 * 计分板、电梯 / 排队、扫雷统计。每题的任务与输入输出形状都不同。
 */
const TOPIC = "模拟";

function isLeapYear(y) {
  return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
}

function daysInMonth(y, m) {
  if (m === 2) return isLeapYear(y) ? 29 : 28;
  if (m === 4 || m === 6 || m === 9 || m === 11) return 30;
  return 31;
}

module.exports = {
  topic: TOPIC,
  problems: [
    /* ---------------- 1. 日期是当年的第几天 ---------------- */
    {
      id: "smi-day-of-year",
      title: "日期是当年的第几天",
      difficulty: "简单",
      fn: "day_of_year",
      params: [["year", "int"], ["month", "int"], ["day", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定一个合法日期 `year` 年 `month` 月 `day` 日，返回它是**当年的第几天**（1 月 1 日是第 1 天）。闰年的 2 月有 29 天。",
      constraints: ["1900 <= year <= 2100", "1 <= month <= 12", "day 不超过该月实际天数"],
      notes: ["2024 是闰年，1 月 31 天、2 月 29 天，31 + 29 + 1 = 61。", "1 月 1 日就是当年的第 1 天。", "2024 是闰年，全年 366 天，12 月 31 日是第 366 天。"],
      gen: function (r, i) {
        const y = r.int(1900, 2100);
        const m = r.int(1, 12);
        const d = r.int(1, daysInMonth(y, m));
        return [y, m, d];
      },
      edges: [
        [2024, 3, 1],
        [2023, 1, 1],
        [2024, 12, 31],
        [2023, 2, 28],
        [2000, 2, 29]
      ],
      cpp: `int day_of_year(int year, int month, int day) {
    // 先把每个月的天数查表，2 月按平年 28 天，闰年再改成 29
    int dim[13] = {0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    bool leap = (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0);
    if (leap) dim[2] = 29;
    // 把前面整月的天数都加起来，最后再加上当月已经过的天数 day
    int ans = 0;
    for (int m = 1; m < month; m++) ans += dim[m];
    return ans + day;
}`,
      py: `def day_of_year(year, month, day):
    # 每个月的天数查表，2 月先按平年处理
    dim = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    leap = (year % 4 == 0 and year % 100 != 0) or (year % 400 == 0)
    if leap:
        dim[2] = 29
    # 前面整月的天数累加，再加上当月的 day
    ans = 0
    for m in range(1, month):
        ans += dim[m]
    return ans + day`,
      idea: ["先准备一张「平年每月天数」表，遇到闰年把 2 月改成 29。", "把 `month` 之前所有整月的天数加起来，再加上本月已经过的 `day`，就是当年的第几天。"],
      time: "O(1)",
      space: "O(1)",
      methodName: "查表累加"
    },

    /* ---------------- 2. 日期往后推 k 天 ---------------- */
    {
      id: "smi-date-add-days",
      title: "日期往后推k天",
      difficulty: "中等",
      fn: "date_add_days",
      params: [["date", "int[]"], ["k", "int"]],
      ret: "string",
      cases: 32,
      intro: "给定一个日期 `date = [year, month, day]` 和一个非负整数 `k`，返回这个日期**往后推 `k` 天**得到的新日期，格式为 `YYYY-MM-DD`（月和日都补足两位）。",
      constraints: ["2000 <= year <= 2099", "1 <= month <= 12", "day 不超过该月实际天数", "0 <= k <= 500"],
      notes: ["k = 0 时日期不变，仍是 2024-01-01。", "2023-12-31 再过一天正好跨年，得到 2024-01-01。", "2024 年 2 月有 29 天，2 月 28 日往后推 2 天是 3 月 1 日。"],
      gen: function (r, i) {
        const y = r.int(2000, 2099);
        const m = r.int(1, 12);
        const d = r.int(1, daysInMonth(y, m));
        const k = r.int(0, 500);
        return [[y, m, d], k];
      },
      edges: [
        [[2024, 1, 1], 0],
        [[2023, 12, 31], 1],
        [[2024, 2, 28], 2],
        [[2023, 2, 28], 1],
        [[2000, 2, 29], 365]
      ],
      cpp: `int month_len(int y, int m) {
    if (m == 2) {
        bool leap = (y % 4 == 0 && y % 100 != 0) || (y % 400 == 0);
        return leap ? 29 : 28;
    }
    if (m == 4 || m == 6 || m == 9 || m == 11) return 30;
    return 31;
}

string pad_left(int v, int width) {
    // 把数字转成字符串，不足 width 位就在左边补 0
    string s = to_string(v);
    while ((int)s.size() < width) s = "0" + s;
    return s;
}

string date_add_days(vector<int>& date, int k) {
    int y = date[0], m = date[1], d = date[2];
    // 一天一天往前推：日超过当月天数就进位到下一月，月超过 12 就进位到明年
    for (int step = 0; step < k; step++) {
        d++;
        if (d > month_len(y, m)) {
            d = 1;
            m++;
            if (m > 12) {
                m = 1;
                y++;
            }
        }
    }
    return pad_left(y, 4) + "-" + pad_left(m, 2) + "-" + pad_left(d, 2);
}`,
      py: `def month_len(y, m):
    if m == 2:
        leap = (y % 4 == 0 and y % 100 != 0) or (y % 400 == 0)
        return 29 if leap else 28
    if m in (4, 6, 9, 11):
        return 30
    return 31


def pad_left(v, width):
    # 转成字符串后不足 width 位就在左边补 0
    s = str(v)
    while len(s) < width:
        s = "0" + s
    return s


def date_add_days(date, k):
    y, m, d = date[0], date[1], date[2]
    # 一天一天往前推：日满了进月，月满了进年
    for step in range(k):
        d += 1
        if d > month_len(y, m):
            d = 1
            m += 1
            if m > 12:
                m = 1
                y += 1
    return pad_left(y, 4) + "-" + pad_left(m, 2) + "-" + pad_left(d, 2)`,
      idea: ["模拟翻日历：每推一天就让 `day` 加一。", "当天数超过当月天数时，把日归 1、月份加一；月份超过 12 再归 1、年份加一。", "最后把年月日补足位数拼成 `YYYY-MM-DD`。"],
      time: "O(k)",
      space: "O(1)",
      methodName: "逐日翻日历"
    },

    /* ---------------- 3. 两个日期相差的天数 ---------------- */
    {
      id: "smi-days-between-dates",
      title: "两个日期相差的天数",
      difficulty: "中等",
      fn: "days_between_dates",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "给定两个日期 `a = [year, month, day]` 和 `b = [year, month, day]`，返回它们**相差多少天**（取绝对值，同一天相差 0 天）。",
      constraints: ["2000 <= year <= 2099", "1 <= month <= 12", "day 不超过该月实际天数"],
      notes: ["2024-01-01 到 2024-01-02 只差 1 天。", "2023-12-31 到 2024-01-01 跨年，但仍只差 1 天。", "2024 是闰年，2 月 28 日到 3 月 1 日相差 2 天。"],
      gen: function (r, i) {
        const y1 = r.int(2000, 2099), m1 = r.int(1, 12), d1 = r.int(1, daysInMonth(y1, m1));
        const y2 = r.int(2000, 2099), m2 = r.int(1, 12), d2 = r.int(1, daysInMonth(y2, m2));
        return [[y1, m1, d1], [y2, m2, d2]];
      },
      edges: [
        [[2024, 1, 1], [2024, 1, 2]],
        [[2023, 12, 31], [2024, 1, 1]],
        [[2024, 2, 28], [2024, 3, 1]],
        [[2000, 1, 1], [2000, 1, 1]],
        [[2020, 1, 1], [2021, 1, 1]]
      ],
      cpp: `int month_len(int y, int m) {
    if (m == 2) {
        bool leap = (y % 4 == 0 && y % 100 != 0) || (y % 400 == 0);
        return leap ? 29 : 28;
    }
    if (m == 4 || m == 6 || m == 9 || m == 11) return 30;
    return 31;
}

int day_index(int y, int m, int d) {
    // 把日期换成一个从 2000-01-01 数起的「第几天」编号
    int total = 0;
    for (int yy = 2000; yy < y; yy++) {
        bool leap = (yy % 4 == 0 && yy % 100 != 0) || (yy % 400 == 0);
        total += leap ? 366 : 365;
    }
    for (int mm = 1; mm < m; mm++) total += month_len(y, mm);
    return total + (d - 1);
}

int days_between_dates(vector<int>& a, vector<int>& b) {
    // 两个编号相减再取绝对值
    int x = day_index(a[0], a[1], a[2]);
    int y = day_index(b[0], b[1], b[2]);
    return x > y ? x - y : y - x;
}`,
      py: `def month_len(y, m):
    if m == 2:
        leap = (y % 4 == 0 and y % 100 != 0) or (y % 400 == 0)
        return 29 if leap else 28
    if m in (4, 6, 9, 11):
        return 30
    return 31


def day_index(y, m, d):
    # 换成从 2000-01-01 数起的第几天
    total = 0
    for yy in range(2000, y):
        leap = (yy % 4 == 0 and yy % 100 != 0) or (yy % 400 == 0)
        total += 366 if leap else 365
    for mm in range(1, m):
        total += month_len(y, mm)
    return total + (d - 1)


def days_between_dates(a, b):
    # 两个编号相减再取绝对值
    x = day_index(a[0], a[1], a[2])
    y = day_index(b[0], b[1], b[2])
    return x - y if x > y else y - x`,
      idea: ["把每个日期换算成「从 2000-01-01 起过了多少天」的编号。", "换算时先累加整年的天数，再累加当年整月的天数，最后加上日。", "两个编号相减取绝对值就是相差天数。"],
      time: "O(年份跨度)",
      space: "O(1)",
      methodName: "换算成天数编号"
    },

    /* ---------------- 4. 某年某月的天数 ---------------- */
    {
      id: "smi-days-in-month",
      title: "某年某月的天数",
      difficulty: "简单",
      fn: "days_in_month",
      params: [["year", "int"], ["month", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定年份 `year` 和月份 `month`，返回这个月一共有多少天。注意闰年的 2 月是 29 天：能被 4 整除但不能被 100 整除，或者能被 400 整除。",
      constraints: ["1900 <= year <= 2100", "1 <= month <= 12"],
      notes: ["2024 能被 4 整除，是闰年，2 月有 29 天。", "2023 不是闰年，2 月只有 28 天。", "4 月是小月，只有 30 天。"],
      gen: function (r, i) {
        const y = r.int(1900, 2100);
        const m = r.int(1, 12);
        return [y, m];
      },
      edges: [
        [2024, 2],
        [2023, 2],
        [2024, 4],
        [1900, 2],
        [2000, 2]
      ],
      cpp: `int days_in_month(int year, int month) {
    // 大月直接 31 天，4/6/9/11 是小月 30 天，2 月单独判闰年
    if (month == 2) {
        bool leap = (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0);
        return leap ? 29 : 28;
    }
    if (month == 4 || month == 6 || month == 9 || month == 11) return 30;
    return 31;
}`,
      py: `def days_in_month(year, month):
    # 2 月按闰年规则单独判断，其余月份查大小月
    if month == 2:
        leap = (year % 4 == 0 and year % 100 != 0) or (year % 400 == 0)
        return 29 if leap else 28
    if month in (4, 6, 9, 11):
        return 30
    return 31`,
      idea: ["1、3、5、7、8、10、12 月是大月，固定 31 天。", "4、6、9、11 月是小月，固定 30 天。", "2 月要看闰年规则：能被 4 整除且不能被 100 整除，或者能被 400 整除时是 29 天，否则 28 天。"],
      time: "O(1)",
      space: "O(1)",
      methodName: "分支判断"
    },

    /* ---------------- 5. 日期对应的星期 ---------------- */
    {
      id: "smi-weekday-of-date",
      title: "日期对应的星期",
      difficulty: "中等",
      fn: "weekday_of_date",
      params: [["date", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "已知 **2024-01-01 是星期一**。给定一个日期 `date = [year, month, day]`，返回它是星期几，用 `1` 到 `7` 表示（`1` = 星期一，`7` = 星期日）。日期可能早于 2024 年。",
      constraints: ["2000 <= year <= 2099", "1 <= month <= 12", "day 不超过该月实际天数"],
      notes: ["2024-01-01 就是星期一，返回 1。", "2024-01-07 是星期一往后 6 天，即星期日，返回 7。", "2024-01-08 又是下一周的星期一，返回 1。"],
      gen: function (r, i) {
        const y = r.int(2000, 2099), m = r.int(1, 12), d = r.int(1, daysInMonth(y, m));
        return [[y, m, d]];
      },
      edges: [
        [[2024, 1, 1]],
        [[2024, 1, 7]],
        [[2024, 1, 8]],
        [[2023, 12, 31]],
        [[2024, 3, 1]]
      ],
      cpp: `int month_len(int y, int m) {
    if (m == 2) {
        bool leap = (y % 4 == 0 && y % 100 != 0) || (y % 400 == 0);
        return leap ? 29 : 28;
    }
    if (m == 4 || m == 6 || m == 9 || m == 11) return 30;
    return 31;
}

int day_index(int y, int m, int d) {
    // 把日期换成从 2000-01-01 数起的第几天
    int total = 0;
    for (int yy = 2000; yy < y; yy++) {
        bool leap = (yy % 4 == 0 && yy % 100 != 0) || (yy % 400 == 0);
        total += leap ? 366 : 365;
    }
    for (int mm = 1; mm < m; mm++) total += month_len(y, mm);
    return total + (d - 1);
}

int weekday_of_date(vector<int>& date) {
    int diff = day_index(date[0], date[1], date[2]) - day_index(2024, 1, 1);
    // 相距的天数对 7 取余（负数要先掰正），星期一对应偏移 0
    int r = diff % 7;
    if (r < 0) r += 7;
    return r + 1;
}`,
      py: `def month_len(y, m):
    if m == 2:
        leap = (y % 4 == 0 and y % 100 != 0) or (y % 400 == 0)
        return 29 if leap else 28
    if m in (4, 6, 9, 11):
        return 30
    return 31


def day_index(y, m, d):
    # 换成从 2000-01-01 数起的第几天
    total = 0
    for yy in range(2000, y):
        leap = (yy % 4 == 0 and yy % 100 != 0) or (yy % 400 == 0)
        total += 366 if leap else 365
    for mm in range(1, m):
        total += month_len(y, mm)
    return total + (d - 1)


def weekday_of_date(date):
    diff = day_index(date[0], date[1], date[2]) - day_index(2024, 1, 1)
    # Python 的 % 7 结果天然落在 0~6，星期一对应偏移 0
    return diff % 7 + 1`,
      idea: ["先求出目标日期与基准日 2024-01-01 相差多少天。", "每过 7 天星期就循环一次，所以把相差天数对 7 取余，得到相对星期一的偏移。", "偏移 0 是星期一，加一就变成 1 到 7 的编号；日期在基准日之前时注意负数取余。"],
      time: "O(年份跨度)",
      space: "O(1)",
      methodName: "对 7 取余"
    },

    /* ---------------- 6. 字符重复次数展开 ---------------- */
    {
      id: "smi-expand-char-repeat",
      title: "字符重复次数展开",
      difficulty: "简单",
      fn: "expand_char_repeat",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "字符串 `s` 由若干「字母 + 一位数字」的小段拼成，例如 `a3b2` 表示 `a` 重复 3 次、`b` 重复 2 次。请返回展开后的字符串。保证 `s` 长度是偶数，每段的数字在 `1` 到 `9` 之间。",
      constraints: ["2 <= s.length <= 40", "s.length 是偶数", "s 只含小写字母和数字 1~9", "展开后的长度不超过 100"],
      notes: ["a3 展开成 aaa，b2 展开成 bb，拼起来是 aaabb。", "c1 只重复一次，展开后还是 c。", "z2 表示 z 重复两次，得到 zz。"],
      gen: function (r, i) {
        const groups = r.int(1, 6);
        let s = "";
        for (let k = 0; k < groups; k++) {
          s += String.fromCharCode(97 + r.int(0, 25));
          s += String(r.int(1, 3));
        }
        return [s];
      },
      edges: [
        ["a3b2"],
        ["c1"],
        ["z2"],
        ["a1b2c3"],
        ["m4"]
      ],
      cpp: `string expand_char_repeat(string& s) {
    // 每两个字符是一组：前面是字母，后面是重复次数
    string out = "";
    for (int i = 0; i + 1 < (int)s.size(); i += 2) {
        char c = s[i];
        int cnt = s[i + 1] - '0';
        for (int k = 0; k < cnt; k++) out.push_back(c);
    }
    return out;
}`,
      py: `def expand_char_repeat(s):
    # 每两个字符一组：字母 + 重复次数
    out = []
    i = 0
    while i + 1 < len(s):
        c = s[i]
        cnt = int(s[i + 1])
        out.append(c * cnt)
        i += 2
    return "".join(out)`,
      idea: ["从左往右按两个字符一组读取：第一个是字母，第二个是它要重复的次数。", "把字母重复对应次数后拼到答案里，指针一次前进两位，直到字符串结束。"],
      time: "O(展开后长度)",
      space: "O(展开后长度)",
      methodName: "成对读取"
    },

    /* ---------------- 7. 字母区间展开 ---------------- */
    {
      id: "smi-expand-letter-range",
      title: "字母区间的展开",
      difficulty: "简单",
      fn: "expand_letter_range",
      params: [["a", "string"], ["b", "string"]],
      ret: "string",
      cases: 32,
      intro: "给定两个小写字母 `a` 和 `b`（各是一个字符），返回从 `a` 到 `b` 之间（含两端）的**所有字母**。如果 `a` 在字母表中排在 `b` 前面就按升序展开，否则按降序展开。",
      constraints: ["a 和 b 都恰好是一个小写字母"],
      notes: ["从 a 到 e 依次展开成 abcde。", "c 排在 a 后面，所以按降序展开成 cba。", "起止字母相同时，只剩这一个字母。"],
      gen: function (r, i) {
        const x = r.int(0, 25), y = r.int(0, 25);
        return [String.fromCharCode(97 + x), String.fromCharCode(97 + y)];
      },
      edges: [
        ["a", "e"],
        ["c", "a"],
        ["b", "b"],
        ["x", "z"],
        ["z", "w"]
      ],
      cpp: `string expand_letter_range(string& a, string& b) {
    // 先在字母表里找到起止字母的下标，再按下标方向逐字母取出来
    string alphabet = "abcdefghijklmnopqrstuvwxyz";
    int i = 0, j = 0;
    for (int k = 0; k < 26; k++) {
        if (alphabet[k] == a[0]) i = k;
        if (alphabet[k] == b[0]) j = k;
    }
    string out = "";
    if (i <= j) {
        for (int k = i; k <= j; k++) out.push_back(alphabet[k]);
    } else {
        for (int k = i; k >= j; k--) out.push_back(alphabet[k]);
    }
    return out;
}`,
      py: `def expand_letter_range(a, b):
    # 用 ord 拿到字母编号，按起点和终点的方向逐字母拼接
    c1 = ord(a[0])
    c2 = ord(b[0])
    out = []
    if c1 <= c2:
        for c in range(c1, c2 + 1):
            out.append(chr(c))
    else:
        for c in range(c1, c2 - 1, -1):
            out.append(chr(c))
    return "".join(out)`,
      idea: ["先比较两个字母的先后顺序，确定展开方向。", "如果起点不大于终点，就从起点逐个往后走到终点；否则逐个往前走。", "把路过的每个字母按顺序拼起来即可。"],
      time: "O(区间长度)",
      space: "O(区间长度)",
      methodName: "按方向逐字母"
    },

    /* ---------------- 8. 括号重复展开 ---------------- */
    {
      id: "smi-expand-bracket-repeat",
      title: "括号重复展开",
      difficulty: "中等",
      fn: "expand_bracket_repeat",
      params: [["s", "string"]],
      ret: "string",
      cases: 32,
      intro: "字符串 `s` 由若干「一位数字 + 圆括号包住的若干字母」组成，例如 `3(ab)2(c)` 表示 `ab` 重复 3 次、`c` 重复 2 次。请返回展开后的字符串。保证格式合法，数字在 `1` 到 `9` 之间。",
      constraints: ["3 <= s.length <= 40", "数字是 1~9 的一位数字", "括号里只含小写字母，长度 1~2", "展开后的长度不超过 100"],
      notes: ["3(ab) 把 ab 重复 3 次，得到 ababab。", "2(c) 得到 cc，1(d) 得到 d，拼起来是 ccd。", "1(z) 只重复一次，展开后就是 z。"],
      gen: function (r, i) {
        const groups = r.int(1, 4);
        let s = "";
        for (let k = 0; k < groups; k++) {
          const len = r.int(1, 2);
          let inner = "";
          for (let t = 0; t < len; t++) inner += String.fromCharCode(97 + r.int(0, 25));
          s += String(r.int(1, 4)) + "(" + inner + ")";
        }
        return [s];
      },
      edges: [
        ["3(ab)"],
        ["2(c)1(d)"],
        ["1(z)"],
        ["2(a)3(bc)"],
        ["4(xy)"]
      ],
      cpp: `string expand_bracket_repeat(string& s) {
    // 顺序扫描：先读一位数字，再跳过左括号，读括号里的内容，重复后接上
    string out = "";
    int i = 0;
    while (i < (int)s.size()) {
        int cnt = s[i] - '0';
        i += 2;                       // 跳过数字和左括号
        string inner = "";
        while (i < (int)s.size() && s[i] != ')') {
            inner.push_back(s[i]);
            i++;
        }
        i++;                          // 跳过右括号
        for (int k = 0; k < cnt; k++) out = out + inner;
    }
    return out;
}`,
      py: `def expand_bracket_repeat(s):
    # 顺序扫描：数字 -> 左括号 -> 括号内容 -> 右括号
    out = []
    i = 0
    while i < len(s):
        cnt = int(s[i])
        i += 2                       # 跳过数字和左括号
        start = i
        while s[i] != ')':
            i += 1
        inner = s[start:i]
        i += 1                       # 跳过右括号
        out.append(inner * cnt)
    return "".join(out)`,
      idea: ["从左往右扫描，遇到一段就解析一段：先读一位数字作为次数，再跳过左括号。", "一直读到右括号为止，中间的内容就是要重复的子串。", "把子串重复对应次数拼进答案，指针越过右括号继续处理下一段。"],
      time: "O(展开后长度)",
      space: "O(展开后长度)",
      methodName: "顺序解析"
    },

    /* ---------------- 9. 循环填充到指定长度 ---------------- */
    {
      id: "smi-repeat-pattern-fill",
      title: "循环填充到指定长度",
      difficulty: "简单",
      fn: "repeat_pattern_fill",
      params: [["s", "string"], ["n", "int"]],
      ret: "string",
      cases: 32,
      intro: "给定一个非空字符串 `s` 和一个非负整数 `n`，把 `s` 反复首尾相接拼成一个无限长的串，返回它的**前 `n` 个字符**。`n = 0` 时返回空字符串。",
      constraints: ["1 <= s.length <= 8", "s 只含小写字母", "0 <= n <= 100"],
      notes: ["abc 循环拼接是 abcabcabc……，取前 7 个就是 abcabca。", "只有一个字母 a 时，前 5 个字符是 aaaaa。", "n = 0 时不需要任何字符，返回空串。"],
      gen: function (r, i) {
        const len = r.int(1, 8);
        const s = r.str(len, "abcde");
        const n = r.int(0, 100);
        return [s, n];
      },
      edges: [
        ["abc", 7],
        ["a", 5],
        ["xyz", 0],
        ["ab", 4],
        ["q", 1]
      ],
      cpp: `string repeat_pattern_fill(string& s, int n) {
    // 第 i 个字符来自模式串的 i % len 位置
    string out = "";
    int len = (int)s.size();
    for (int i = 0; i < n; i++) out.push_back(s[i % len]);
    return out;
}`,
      py: `def repeat_pattern_fill(s, n):
    # 第 i 个字符来自模式串的 i % len(s) 位置
    out = []
    for i in range(n):
        out.append(s[i % len(s)])
    return "".join(out)`,
      idea: ["无限拼接的字符串里，第 `i` 个字符就是模式串 `s` 的第 `i % len` 个字符。", "从 0 到 n-1 依次取这个位置的字符拼起来即可。"],
      time: "O(n)",
      space: "O(n)",
      methodName: "按下标取模"
    },

    /* ---------------- 10. 机器人移动后的坐标 ---------------- */
    {
      id: "smi-robot-final-position",
      title: "机器人移动后的坐标",
      difficulty: "简单",
      fn: "robot_final_position",
      params: [["moves", "string"]],
      ret: "int[]",
      cases: 32,
      intro: "机器人一开始在坐标原点 `(0, 0)`。给定一个只含 `U`、`D`、`L`、`R` 的指令串 `moves`，`U` 让纵坐标加一、`D` 减一、`R` 让横坐标加一、`L` 减一。请返回执行完全部指令后机器人的坐标 `[x, y]`。",
      constraints: ["0 <= moves.length <= 100", "moves 只含 U、D、L、R 四个字母"],
      notes: ["U 上一步、再 U 一步，D 下来两步，最后回到原点 [0, 0]。", "先向右两步再向上两步，坐标是 [2, 2]。", "只往左走一步，横坐标变成 -1。"],
      gen: function (r, i) {
        const len = r.int(0, 100);
        return [r.str(len, "UDLR")];
      },
      edges: [
        ["UUDD"],
        ["RRUU"],
        ["L"],
        [""],
        ["UDLR"]
      ],
      cpp: `vector<int> robot_final_position(string& moves) {
    // x 是横坐标、y 是纵坐标，按指令逐个累加
    int x = 0, y = 0;
    for (char c : moves) {
        if (c == 'U') y++;
        else if (c == 'D') y--;
        else if (c == 'L') x--;
        else if (c == 'R') x++;
    }
    vector<int> ans;
    ans.push_back(x);
    ans.push_back(y);
    return ans;
}`,
      py: `def robot_final_position(moves):
    # x 是横坐标、y 是纵坐标，按指令逐个累加
    x = 0
    y = 0
    for c in moves:
        if c == 'U':
            y += 1
        elif c == 'D':
            y -= 1
        elif c == 'L':
            x -= 1
        elif c == 'R':
            x += 1
    return [x, y]`,
      idea: ["维护横坐标 `x` 和纵坐标 `y`，初始都在原点。", "把每个字母翻译成一次坐标变化：上下改 `y`、左右改 `x`。", "扫描完所有指令，`[x, y]` 就是最终位置。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "逐个指令累加"
    },

    /* ---------------- 11. 机器人走过的不同格子数 ---------------- */
    {
      id: "smi-robot-unique-cells",
      title: "机器人走过的不同格子数",
      difficulty: "简单",
      fn: "robot_unique_cells",
      params: [["moves", "string"]],
      ret: "int",
      cases: 32,
      intro: "机器人从 `(0, 0)` 出发，按指令 `moves`（只含 `U`、`D`、`L`、`R`）一步步走。请返回它**一共踩过多少个不同的格子**（起点也算一个，重复踩同一格只算一次）。",
      constraints: ["0 <= moves.length <= 100", "moves 只含 U、D、L、R 四个字母"],
      notes: ["只向右走一步，踩过起点和右边一格，共 2 个格子。", "没有指令时只踩了起点一个格子。", "先上后下会回到起点，一共只踩过 2 个不同格子。"],
      gen: function (r, i) {
        const len = r.int(0, 100);
        return [r.str(len, "UDLR")];
      },
      edges: [
        ["R"],
        [""],
        ["UD"],
        ["RR"],
        ["URDL"]
      ],
      cpp: `int robot_unique_cells(string& moves) {
    // 把坐标编码成一个整数存进数组，重复踩同一格就不再计入
    vector<int> seen;
    int x = 0, y = 0;
    seen.push_back((x + 200) * 1000 + (y + 200));
    for (char c : moves) {
        if (c == 'U') y++;
        else if (c == 'D') y--;
        else if (c == 'L') x--;
        else if (c == 'R') x++;
        int key = (x + 200) * 1000 + (y + 200);
        bool found = false;
        for (int k = 0; k < (int)seen.size(); k++) {
            if (seen[k] == key) { found = true; break; }
        }
        if (!found) seen.push_back(key);
    }
    return (int)seen.size();
}`,
      py: `def robot_unique_cells(moves):
    # 用 (x, y) 组成的列表记录踩过的格子，重复的不再计入
    seen = [(0, 0)]
    x = 0
    y = 0
    for c in moves:
        if c == 'U':
            y += 1
        elif c == 'D':
            y -= 1
        elif c == 'L':
            x -= 1
        elif c == 'R':
            x += 1
        if (x, y) not in seen:
            seen.append((x, y))
    return len(seen)`,
      idea: ["一边走一边记录经过的每个坐标，起点先记进去。", "每走一步就检查新坐标是否已经出现过，没出现过才计数加一。", "指令最多 100 条，用列表顺序查找就足够快。"],
      time: "O(n^2)",
      space: "O(n)",
      methodName: "记录去重",
      challenge: "O(n log n)"
    },

    /* ---------------- 12. 机器人离原点的最远距离 ---------------- */
    {
      id: "smi-robot-farthest-distance",
      title: "机器人离原点的最远距离",
      difficulty: "简单",
      fn: "robot_farthest_distance",
      params: [["moves", "string"]],
      ret: "int",
      cases: 32,
      intro: "机器人从 `(0, 0)` 出发按指令 `moves` 移动（`U`、`D`、`L`、`R`），距离按曼哈顿距离 `|x| + |y|` 计算。请返回整个移动过程中它**离原点的最远距离**。",
      constraints: ["0 <= moves.length <= 100", "moves 只含 U、D、L、R 四个字母"],
      notes: ["向右两步，离原点最远是 2。", "先上一格再下一格，最远距离只有 1。", "没有指令时一直待在原点，最远距离是 0。"],
      gen: function (r, i) {
        const len = r.int(0, 100);
        return [r.str(len, "UDLR")];
      },
      edges: [
        ["RR"],
        ["UD"],
        [""],
        ["UUUD"],
        ["LRLR"]
      ],
      cpp: `int robot_farthest_distance(string& moves) {
    // 一步一步走，每走一步就算一次曼哈顿距离并更新最大值
    int x = 0, y = 0, best = 0;
    for (char c : moves) {
        if (c == 'U') y++;
        else if (c == 'D') y--;
        else if (c == 'L') x--;
        else if (c == 'R') x++;
        int ax = x < 0 ? -x : x;
        int ay = y < 0 ? -y : y;
        if (ax + ay > best) best = ax + ay;
    }
    return best;
}`,
      py: `def robot_farthest_distance(moves):
    # 每走一步算一次曼哈顿距离，保留过程中的最大值
    x = 0
    y = 0
    best = 0
    for c in moves:
        if c == 'U':
            y += 1
        elif c == 'D':
            y -= 1
        elif c == 'L':
            x -= 1
        elif c == 'R':
            x += 1
        d = abs(x) + abs(y)
        if d > best:
            best = d
    return best`,
      idea: ["维护当前坐标，起点距离为 0。", "每执行一条指令就计算一次 `|x| + |y|`，和历史最大值比较。", "全部走完后最大值就是过程中离原点最远的那次。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "逐步取最大"
    },

    /* ---------------- 13. 机器人是否走出网格 ---------------- */
    {
      id: "smi-robot-leave-grid",
      title: "机器人是否走出网格",
      difficulty: "简单",
      fn: "robot_leave_grid",
      params: [["moves", "string"], ["n", "int"]],
      ret: "bool",
      cases: 32,
      intro: "有一个 `n x n` 的网格，行、列下标都是 `0` 到 `n-1`。机器人从左上角 `(0, 0)` 出发，`D` 让行下标加一、`U` 减一、`R` 让列下标加一、`L` 减一。只要过程中**任何一步**走出了网格，就返回 `true`，否则返回 `false`。",
      constraints: ["1 <= n <= 8", "0 <= moves.length <= 20", "moves 只含 U、D、L、R 四个字母"],
      notes: ["n = 2 时列下标只能是 0、1；连续向右两步，第二步就越界了。", "向右再向下各一步，一直落在 2x2 网格里，没有走出。", "没有指令时机器人不动，不会走出网格。"],
      gen: function (r, i) {
        const n = r.int(1, 8);
        const len = r.int(0, 20);
        return [r.str(len, "UDLR"), n];
      },
      edges: [
        ["RR", 2],
        ["RD", 2],
        ["", 3],
        ["DD", 2],
        ["LL", 1]
      ],
      cpp: `bool robot_leave_grid(string& moves, int n) {
    // r 是行、c 是列，每走一步就检查是否还在 [0, n-1] 内
    int r = 0, c = 0;
    for (char ch : moves) {
        if (ch == 'U') r--;
        else if (ch == 'D') r++;
        else if (ch == 'L') c--;
        else if (ch == 'R') c++;
        if (r < 0 || r >= n || c < 0 || c >= n) return true;
    }
    return false;
}`,
      py: `def robot_leave_grid(moves, n):
    # r 是行、c 是列，每走一步检查是否越界
    r = 0
    c = 0
    for ch in moves:
        if ch == 'U':
            r -= 1
        elif ch == 'D':
            r += 1
        elif ch == 'L':
            c -= 1
        elif ch == 'R':
            c += 1
        if r < 0 or r >= n or c < 0 or c >= n:
            return True
    return False`,
      idea: ["维护当前的行下标和列下标，起点在 `(0, 0)`。", "每执行一条指令就更新坐标，并立刻检查是否满足 `0 <= 行 < n` 且 `0 <= 列 < n`。", "一旦越界就直接返回 `true`；所有指令都走完都没越界则返回 `false`。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "逐指令判界"
    },

    /* ---------------- 14. 生命游戏演化一代 ---------------- */
    {
      id: "smi-life-next-gen",
      title: "生命游戏演化一代",
      difficulty: "中等",
      fn: "life_next_gen",
      params: [["grid", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个只含 `0`（死）和 `1`（活）的网格 `grid`，按生命游戏规则演化**一代**：每个格子看它周围 8 个邻居，活细胞邻居数是 2 或 3 时继续存活，死细胞邻居数正好是 3 时变成活细胞，其余情况都变成死细胞。返回新一代网格。",
      constraints: ["1 <= 行数, 列数 <= 6", "grid[i][j] 只会是 0 或 1"],
      notes: ["竖着的三个活细胞是一条「闪光灯」，下一代变成横着的三个。", "2x2 缺了一角，下一代右下角那个空格邻居正好是 3，会被复活成四格全活。", "全死网格没有细胞能复活，下一代还是全 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 6), cols = r.int(1, 6);
        return [r.matrix(rows, cols, 0, 1)];
      },
      edges: [
        [[[0, 1, 0], [0, 1, 0], [0, 1, 0]]],
        [[[1, 1], [1, 0]]],
        [[[0, 0], [0, 0]]],
        [[[1, 0], [0, 0]]],
        [[[1, 1, 0], [1, 0, 0], [0, 0, 0]]]
      ],
      cpp: `vector<vector<int>> life_next_gen(vector<vector<int>>& grid) {
    int rows = (int)grid.size();
    int cols = (int)grid[0].size();
    vector<vector<int>> ans;
    for (int i = 0; i < rows; i++) {
        vector<int> row;
        for (int j = 0; j < cols; j++) {
            // 数一圈 8 个邻居里的活细胞
            int cnt = 0;
            for (int di = -1; di <= 1; di++) {
                for (int dj = -1; dj <= 1; dj++) {
                    if (di == 0 && dj == 0) continue;
                    int ni = i + di, nj = j + dj;
                    if (ni >= 0 && ni < rows && nj >= 0 && nj < cols) cnt += grid[ni][nj];
                }
            }
            int v;
            if (grid[i][j] == 1) v = (cnt == 2 || cnt == 3) ? 1 : 0;
            else v = (cnt == 3) ? 1 : 0;
            row.push_back(v);
        }
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def life_next_gen(grid):
    rows = len(grid)
    cols = len(grid[0])
    ans = []
    for i in range(rows):
        row = []
        for j in range(cols):
            # 数一圈 8 个邻居里的活细胞
            cnt = 0
            for di in range(-1, 2):
                for dj in range(-1, 2):
                    if di == 0 and dj == 0:
                        continue
                    ni = i + di
                    nj = j + dj
                    if 0 <= ni < rows and 0 <= nj < cols:
                        cnt += grid[ni][nj]
            if grid[i][j] == 1:
                v = 1 if (cnt == 2 or cnt == 3) else 0
            else:
                v = 1 if cnt == 3 else 0
            row.append(v)
        ans.append(row)
    return ans`,
      idea: ["对网格里的每个位置，遍历它周围 8 个方向统计活邻居数量（越界的邻居不算）。", "按规则决定新状态：活细胞邻居为 2 或 3 时继续活，死细胞邻居正好为 3 时复活，其他都死。", "把新状态写进同样大小的新网格并返回。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "逐格统计邻居"
    },

    /* ---------------- 15. 生命游戏演化 k 代后的存活数 ---------------- */
    {
      id: "smi-life-alive-after",
      title: "生命游戏演化k代后的存活数",
      difficulty: "中等",
      fn: "life_alive_after",
      params: [["grid", "int[][]"], ["k", "int"]],
      ret: "int",
      cases: 32,
      intro: "给定只含 `0` 和 `1` 的网格 `grid` 以及非负整数 `k`，按生命游戏规则连续演化 `k` 代，返回**最后一代里活细胞（1）的个数**。规则：活细胞邻居数为 2 或 3 时存活，死细胞邻居数正好为 3 时复活，其余都死。",
      constraints: ["2 <= 行数, 列数 <= 6", "grid[i][j] 只会是 0 或 1", "0 <= k <= 8"],
      notes: ["竖着三个活细胞演化一代后变成横着三个，存活数还是 3。", "2x2 方块演化 5 代还是 4 个活细胞。", "全死网格无论演化多少代都是 0 个活细胞。"],
      gen: function (r, i) {
        const rows = r.int(2, 6), cols = r.int(2, 6);
        const k = r.int(0, 8);
        return [r.matrix(rows, cols, 0, 1), k];
      },
      edges: [
        [[[0, 1, 0], [0, 1, 0], [0, 1, 0]], 1],
        [[[1, 1], [1, 0]], 5],
        [[[0, 0], [0, 0]], 3],
        [[[1]], 1],
        [[[0, 1, 0], [0, 1, 0], [0, 1, 0]], 2]
      ],
      cpp: `int life_alive_after(vector<vector<int>>& grid, int k) {
    int rows = (int)grid.size();
    int cols = (int)grid[0].size();
    // 一代一代地演化，每代都生成一个新网格
    for (int step = 0; step < k; step++) {
        vector<vector<int>> next;
        for (int i = 0; i < rows; i++) {
            vector<int> row;
            for (int j = 0; j < cols; j++) {
                int cnt = 0;
                for (int di = -1; di <= 1; di++) {
                    for (int dj = -1; dj <= 1; dj++) {
                        if (di == 0 && dj == 0) continue;
                        int ni = i + di, nj = j + dj;
                        if (ni >= 0 && ni < rows && nj >= 0 && nj < cols) cnt += grid[ni][nj];
                    }
                }
                int v;
                if (grid[i][j] == 1) v = (cnt == 2 || cnt == 3) ? 1 : 0;
                else v = (cnt == 3) ? 1 : 0;
                row.push_back(v);
            }
            next.push_back(row);
        }
        grid = next;
    }
    int total = 0;
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) total += grid[i][j];
    }
    return total;
}`,
      py: `def life_alive_after(grid, k):
    rows = len(grid)
    cols = len(grid[0])
    # 一代一代演化，每代都生成新网格
    for step in range(k):
        nxt = []
        for i in range(rows):
            row = []
            for j in range(cols):
                cnt = 0
                for di in range(-1, 2):
                    for dj in range(-1, 2):
                        if di == 0 and dj == 0:
                            continue
                        ni = i + di
                        nj = j + dj
                        if 0 <= ni < rows and 0 <= nj < cols:
                            cnt += grid[ni][nj]
                if grid[i][j] == 1:
                    v = 1 if (cnt == 2 or cnt == 3) else 0
                else:
                    v = 1 if cnt == 3 else 0
                row.append(v)
            nxt.append(row)
        grid = nxt
    total = 0
    for i in range(rows):
        for j in range(cols):
            total += grid[i][j]
    return total`,
      idea: ["用一个 `k` 次的循环，每次完整演化一代。", "演化一代时对每个格子数它 8 个邻居里的活细胞，按生命游戏规则算出新状态，写进新网格。", "所有代数跑完后，把最后一代网格里所有格子加起来就是存活数。"],
      time: "O(k * rows * cols)",
      space: "O(rows * cols)",
      methodName: "逐代演化"
    },

    /* ---------------- 16. 十进制转二进制的数字序列 ---------------- */
    {
      id: "smi-dec-to-bin-digits",
      title: "十进制转二进制的数字序列",
      difficulty: "简单",
      fn: "dec_to_bin_digits",
      params: [["n", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "给定非负整数 `n`，返回它二进制表示中的**每一位数字**，按从高位到低位的顺序放进数组。约定 `n = 0` 时返回 `[0]`。",
      constraints: ["0 <= n <= 100000"],
      notes: ["0 的二进制就是 0，返回 [0]。", "1 的二进制是 1，返回 [1]。", "6 的二进制是 110，按高位到低位返回 [1, 1, 0]。"],
      gen: function (r, i) {
        return [r.int(0, 100000)];
      },
      edges: [
        [0],
        [1],
        [6],
        [255],
        [13]
      ],
      cpp: `vector<int> dec_to_bin_digits(int n) {
    vector<int> ans;
    // 0 是特例，它的二进制表示就是一位 0
    if (n == 0) {
        ans.push_back(0);
        return ans;
    }
    // 反复除以 2，每次的余数是低位，先存进临时数组（低位在前）
    vector<int> rev;
    while (n > 0) {
        rev.push_back(n % 2);
        n /= 2;
    }
    // 倒着取出来就是高位在前
    for (int i = (int)rev.size() - 1; i >= 0; i--) ans.push_back(rev[i]);
    return ans;
}`,
      py: `def dec_to_bin_digits(n):
    # 0 是特例，二进制表示只有一位 0
    if n == 0:
        return [0]
    # 反复除以 2，先拿到低位，最后再反转
    rev = []
    while n > 0:
        rev.append(n % 2)
        n //= 2
    ans = []
    for i in range(len(rev) - 1, -1, -1):
        ans.append(rev[i])
    return ans`,
      idea: ["模拟短除法：不断把 `n` 除以 2，记录每次的余数。", "先得到的余数是最低位，所以先存到一个临时数组里。", "最后把临时数组倒序取出来，就得到从高位到低位的二进制数字。"],
      time: "O(log n)",
      space: "O(log n)",
      methodName: "短除法"
    },

    /* ---------------- 17. 进制转换的余数序列 ---------------- */
    {
      id: "smi-base-remainders",
      title: "进制转换的余数序列",
      difficulty: "简单",
      fn: "base_remainders",
      params: [["n", "int"], ["base", "int"]],
      ret: "int[]",
      cases: 32,
      intro: "把非负整数 `n` 转换成 `base` 进制时，用短除法会得到一串余数。请按**产生顺序**（先得到的是最低位）返回这串余数。约定 `n = 0` 时返回 `[0]`。",
      constraints: ["0 <= n <= 100000", "2 <= base <= 16"],
      notes: ["13 转二进制：13÷2 余 1、6÷2 余 0、3÷2 余 1、1÷2 余 1，按顺序得到 [1, 0, 1, 1]。", "0 的约定表示是 [0]。", "100 转十进制：100÷10 余 0、10÷10 余 0、1÷10 余 1，得到 [0, 0, 1]。"],
      gen: function (r, i) {
        return [r.int(0, 100000), r.int(2, 16)];
      },
      edges: [
        [13, 2],
        [0, 7],
        [100, 10],
        [255, 16],
        [5, 2]
      ],
      cpp: `vector<int> base_remainders(int n, int base) {
    vector<int> ans;
    // 0 是特例，直接给一位 0
    if (n == 0) {
        ans.push_back(0);
        return ans;
    }
    // 每除一次 base 就记下一次余数，直到商变成 0
    while (n > 0) {
        ans.push_back(n % base);
        n /= base;
    }
    return ans;
}`,
      py: `def base_remainders(n, base):
    # 0 是特例，直接返回 [0]
    if n == 0:
        return [0]
    # 每除一次 base 记一次余数，商变成 0 就停
    ans = []
    while n > 0:
        ans.append(n % base)
        n //= base
    return ans`,
      idea: ["这就是进制转换里的短除法过程：`n` 对 `base` 取余得到当前最低位。", "把余数按产生的顺序收集起来，然后让 `n` 整除 `base` 继续下一轮。", "商变成 0 时结束；`n = 0` 单独返回 `[0]`。"],
      time: "O(log n)",
      space: "O(log n)",
      methodName: "短除法"
    },

    /* ---------------- 18. 指定进制下各位数字之和 ---------------- */
    {
      id: "smi-digit-sum-in-base",
      title: "指定进制下各位数字之和",
      difficulty: "简单",
      fn: "digit_sum_in_base",
      params: [["n", "int"], ["base", "int"]],
      ret: "int",
      cases: 32,
      intro: "把非负整数 `n` 写成 `base` 进制（`2 <= base <= 16`），返回它的**各位数字之和**。例如 `255` 的十六进制是 `FF`，数字和是 `15 + 15 = 30`。",
      constraints: ["0 <= n <= 1000000", "2 <= base <= 16"],
      notes: ["13 的二进制是 1101，数字和 1+1+0+1 = 3。", "0 在任何进制下都是 0，数字和也是 0。", "255 的十六进制是 FF，两位都是 15，和是 30。"],
      gen: function (r, i) {
        return [r.int(0, 1000000), r.int(2, 16)];
      },
      edges: [
        [13, 2],
        [0, 10],
        [255, 16],
        [100, 10],
        [7, 8]
      ],
      cpp: `int digit_sum_in_base(int n, int base) {
    // 短除法一位一位取出来，把余数累加
    int sum = 0;
    while (n > 0) {
        sum += n % base;
        n /= base;
    }
    return sum;
}`,
      py: `def digit_sum_in_base(n, base):
    # 短除法一位一位取出来，把余数累加
    total = 0
    while n > 0:
        total += n % base
        n //= base
    return total`,
      idea: ["短除法的每一步余数就是 `base` 进制下的一位数字。", "把这些余数累加起来，就是要求的各位数字之和。", "`n` 减到 0 时结束，0 的数字和自然是 0。"],
      time: "O(log n)",
      space: "O(1)",
      methodName: "短除法"
    },

    /* ---------------- 19. 按得分记录统计比分 ---------------- */
    {
      id: "smi-scoreboard-tally",
      title: "按得分记录统计比分",
      difficulty: "简单",
      fn: "scoreboard_tally",
      params: [["log", "string"]],
      ret: "int[]",
      cases: 32,
      intro: "两队比赛，`log` 按时间顺序记录了每一次得分：字母 `A` 表示 A 队得 1 分，`B` 表示 B 队得 1 分。请返回最终比分 `[A队得分, B队得分]`。",
      constraints: ["0 <= log.length <= 100", "log 只含 A、B 两个字母"],
      notes: ["A、A、B 各得一次分，最终比分是 A 队 2 分、B 队 1 分。", "没有任何得分记录时，两边都是 0 分。", "连续三个 B，比分是 [0, 3]。"],
      gen: function (r, i) {
        const len = r.int(0, 100);
        return [r.str(len, "AB")];
      },
      edges: [
        ["AAB"],
        [""],
        ["BBB"],
        ["ABAB"],
        ["A"]
      ],
      cpp: `vector<int> scoreboard_tally(string& log) {
    // 逐个字符看是谁得分，分别给两队的分数加一
    int a = 0, b = 0;
    for (char c : log) {
        if (c == 'A') a++;
        else if (c == 'B') b++;
    }
    vector<int> ans;
    ans.push_back(a);
    ans.push_back(b);
    return ans;
}`,
      py: `def scoreboard_tally(log):
    # 逐个字符看是谁得分，分别累加
    a = 0
    b = 0
    for c in log:
        if c == 'A':
            a += 1
        elif c == 'B':
            b += 1
    return [a, b]`,
      idea: ["准备两个计数器表示两队比分。", "按顺序读得分记录，读到 `A` 就让 A 队加一，读到 `B` 就让 B 队加一。", "记录读完，两个计数器就是最终比分。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "逐条计分"
    },

    /* ---------------- 20. 计分过程中的最高总分 ---------------- */
    {
      id: "smi-scoreboard-peak-total",
      title: "计分过程中的最高总分",
      difficulty: "简单",
      fn: "scoreboard_peak_total",
      params: [["points", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "每一轮结束后，某队的总分会加上本轮得分 `points[i]`（可能为负）。请返回**每轮结束时的累计总分**中出现过的最大值（开局的 0 分不参与比较）。",
      constraints: ["1 <= points.length <= 60", "-10 <= points[i] <= 20"],
      notes: ["累计总分依次是 3、1、6，最大是 6。", "累计总分依次是 -5、-3，最大是 -3（开局 0 分不算）。", "累计总分依次是 2、4、3，最大是 4。"],
      gen: function (r, i) {
        const len = r.int(1, 60);
        return [r.arr(len, -10, 20)];
      },
      edges: [
        [[3, -2, 5]],
        [[-5, 2]],
        [[2, 2, -1]],
        [[0]],
        [[-3, -4]]
      ],
      cpp: `int scoreboard_peak_total(vector<int>& points) {
    // cur 是当前累计总分；best 初始取第一轮结束的分数（因为开局 0 分不算）
    int cur = 0;
    int best = points[0];
    for (int i = 0; i < (int)points.size(); i++) {
        cur += points[i];
        if (cur > best) best = cur;
    }
    return best;
}`,
      py: `def scoreboard_peak_total(points):
    # 初始把 best 设成第一轮结束后的分数，避免把开局的 0 算进去
    cur = 0
    best = points[0]
    for x in points:
        cur += x
        if cur > best:
            best = cur
    return best`,
      idea: ["维护一个累计总分 `cur`，每轮把本轮得分加进去。", "把 `best` 初始设成第一轮结束后的分数，因为开局的 0 分不参与比较。", "每加完一轮就和 `best` 比一次，留下整个过程里的最高总分。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "累计取最大"
    },

    /* ---------------- 21. 计分中A队反超的次数 ---------------- */
    {
      id: "smi-score-lead-flips",
      title: "计分中A队反超的次数",
      difficulty: "中等",
      fn: "score_lead_flips",
      params: [["a", "int[]"], ["b", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "`a[i]` 和 `b[i]` 分别是第 `i` 轮 A 队和 B 队的得分（`i` 从 0 开始）。每轮结束后比较两队累计总分，统计 **A 队从「不领先」变成「严格领先」** 的次数。开局两边都是 0 分，算 A 队不领先；平局也算不领先。",
      constraints: ["1 <= a.length = b.length <= 40", "0 <= a[i], b[i] <= 5"],
      notes: ["第一轮后 A 队 1:0 领先（反超 1 次），第二轮后打成 1:1 平局，第三轮仍是 1:1，总共 1 次。", "只有一轮，A 队 2:1 领先，反超 1 次。", "两轮后累计是 2:4，A 队一直没领先过，答案是 0。"],
      gen: function (r, i) {
        const len = r.int(1, 40);
        return [r.arr(len, 0, 5), r.arr(len, 0, 5)];
      },
      edges: [
        [[1, 0, 0], [0, 1, 0]],
        [[2], [1]],
        [[1, 1], [2, 2]],
        [[0, 5], [1, 0]],
        [[1, 0], [0, 2]]
      ],
      cpp: `int score_lead_flips(vector<int>& a, vector<int>& b) {
    int ca = 0, cb = 0;
    int flips = 0;
    bool prev_ahead = false;      // 上一轮结束时 A 队是否严格领先
    for (int i = 0; i < (int)a.size(); i++) {
        ca += a[i];
        cb += b[i];
        bool ahead = ca > cb;
        if (ahead && !prev_ahead) flips++;
        prev_ahead = ahead;
    }
    return flips;
}`,
      py: `def score_lead_flips(a, b):
    ca = 0
    cb = 0
    flips = 0
    prev_ahead = False            # 上一轮结束时 A 队是否严格领先
    for i in range(len(a)):
        ca += a[i]
        cb += b[i]
        ahead = ca > cb
        if ahead and not prev_ahead:
            flips += 1
        prev_ahead = ahead
    return flips`,
      idea: ["逐轮累加两队的分数，并记录本轮结束时 A 队是否严格领先。", "如果本轮 A 队领先、而上一轮结束时它还不领先，就说明发生了一次反超。", "平局或落后都算「不领先」，因此比分从平局拉开也算一次反超。"],
      time: "O(n)",
      space: "O(1)",
      methodName: "逐轮比较"
    },

    /* ---------------- 22. 电梯按请求运行的总时间 ---------------- */
    {
      id: "smi-elevator-travel-time",
      title: "电梯按请求运行的总时间",
      difficulty: "中等",
      fn: "elevator_travel_time",
      params: [["start", "int"], ["floors", "int[]"]],
      ret: "int",
      cases: 32,
      intro: "电梯一开始停在第 `start` 层，之后按 `floors` 里的顺序依次前往每一层。电梯每移动一层花 1 秒，每到达一个请求楼层停靠一次花 5 秒。请返回跑完全部请求花的总秒数。",
      constraints: ["1 <= start <= 10", "0 <= floors.length <= 40", "1 <= floors[i] <= 10"],
      notes: ["从 1 层到 3 层要移动 2 层花 2 秒，再停靠 5 秒，共 7 秒。", "两次都请求 5 层，电梯不用移动，但要停靠两次，共 10 秒。", "1 层 → 2 层 → 3 层，移动 1+1=2 秒，停靠 2 次共 10 秒，合计 12 秒。"],
      gen: function (r, i) {
        const start = r.int(1, 10);
        const len = r.int(0, 40);
        const floors = [];
        for (let k = 0; k < len; k++) floors.push(r.int(1, 10));
        return [start, floors];
      },
      edges: [
        [1, [3]],
        [5, [5, 5]],
        [1, [2, 3]],
        [3, [1, 2]],
        [1, []]
      ],
      cpp: `int elevator_travel_time(int start, vector<int>& floors) {
    int cur = start;
    int total = 0;
    for (int f : floors) {
        // 移动时间是两层之间的楼层差，到站后再加 5 秒停靠
        int d = f - cur;
        if (d < 0) d = -d;
        total += d + 5;
        cur = f;
    }
    return total;
}`,
      py: `def elevator_travel_time(start, floors):
    cur = start
    total = 0
    for f in floors:
        # 移动时间是楼层差的绝对值，到站再加 5 秒停靠
        total += abs(f - cur) + 5
        cur = f
    return total`,
      idea: ["记录电梯当前所在楼层，初始为 `start`。", "按顺序处理每个请求：先算它和当前楼层的距离（移动秒数），再加上固定 5 秒停靠时间。", "到达后把当前位置更新成该楼层，继续处理下一个请求；没有请求时总时间是 0。"],
      time: "O(请求数)",
      space: "O(1)",
      methodName: "顺序模拟"
    },

    /* ---------------- 23. 排队过程中的人数查询 ---------------- */
    {
      id: "smi-queue-count-queries",
      title: "排队过程中的人数查询",
      difficulty: "简单",
      fn: "queue_count_queries",
      params: [["ops", "int[]"]],
      ret: "int[]",
      cases: 32,
      intro: "一个队列按时间顺序收到若干操作：`1` 表示有一人排到队尾，`2` 表示队首有一人离开（队列为空时这次操作什么也不做），`3` 表示查询当前队列里有几个人。请按先后顺序返回**每次查询得到的数字**。",
      constraints: ["1 <= ops.length <= 60", "ops[i] 只会是 1、2、3", "保证至少有一次查询操作"],
      notes: ["先来一人再查询，队列里有 1 个人，返回 [1]。", "只有一次查询，队列还没人，返回 [0]。", "来两人、查询得 2，走一人、再查询得 1，返回 [2, 1]。"],
      gen: function (r, i) {
        const len = r.int(1, 60);
        const ops = [];
        for (let k = 0; k < len; k++) ops.push(r.int(1, 3));
        let hasQuery = false;
        for (let k = 0; k < ops.length; k++) if (ops[k] === 3) hasQuery = true;
        if (!hasQuery) ops[ops.length - 1] = 3;
        return [ops];
      },
      edges: [
        [[1, 3]],
        [[3]],
        [[1, 1, 3, 2, 3]],
        [[2, 2, 3]],
        [[1, 3, 3]]
      ],
      cpp: `vector<int> queue_count_queries(vector<int>& ops) {
    // size 维护队列人数：1 进队加一，2 出队减一（空了就不减），3 记录答案
    int size = 0;
    vector<int> ans;
    for (int op : ops) {
        if (op == 1) size++;
        else if (op == 2) {
            if (size > 0) size--;
        } else {
            ans.push_back(size);
        }
    }
    return ans;
}`,
      py: `def queue_count_queries(ops):
    # size 维护队列人数：1 进队加一，2 出队减一（空了不减），3 记录答案
    size = 0
    ans = []
    for op in ops:
        if op == 1:
            size += 1
        elif op == 2:
            if size > 0:
                size -= 1
        else:
            ans.append(size)
    return ans`,
      idea: ["不用真的建队列，只要一个整数记录当前人数。", "操作 `1` 让人数加一，操作 `2` 在人数大于 0 时减一，操作 `3` 把当前人数放进答案数组。", "题目保证至少有一次查询，所以答案数组不会为空。"],
      time: "O(n)",
      space: "O(查询次数)",
      methodName: "一个计数器"
    },

    /* ---------------- 24. 扫雷统计邻格地雷数 ---------------- */
    {
      id: "smi-mine-adjacent-counts",
      title: "扫雷统计邻格地雷数",
      difficulty: "中等",
      fn: "mine_adjacent_counts",
      params: [["mine", "int[][]"]],
      ret: "int[][]",
      cases: 32,
      intro: "给定一个 `rows x cols` 的雷区 `mine`，`1` 表示这一格有地雷，`0` 表示没有。请返回一个同样大小的矩阵，每个位置的值是它**周围 8 个邻居格子里的地雷数**（自己不参与统计）。",
      constraints: ["1 <= 行数, 列数 <= 6", "mine[i][j] 只会是 0 或 1"],
      notes: ["只有左上角有雷，其余三格各挨着 1 颗雷；雷格自己周围没有雷，记 0。", "中间一格是雷，周围 8 个格子都挨着它，数字都是 1，中心格自己记 0。", "没有地雷时，每个格子的数字都是 0。"],
      gen: function (r, i) {
        const rows = r.int(1, 6), cols = r.int(1, 6);
        return [r.matrix(rows, cols, 0, 1)];
      },
      edges: [
        [[[1, 0], [0, 0]]],
        [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]],
        [[[0, 0], [0, 0]]],
        [[[1, 1], [1, 1]]],
        [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]]
      ],
      cpp: `vector<vector<int>> mine_adjacent_counts(vector<vector<int>>& mine) {
    int rows = (int)mine.size();
    int cols = (int)mine[0].size();
    vector<vector<int>> ans;
    for (int i = 0; i < rows; i++) {
        vector<int> row;
        for (int j = 0; j < cols; j++) {
            // 遍历周围 8 个方向，越界的忽略，跳过自己
            int cnt = 0;
            for (int di = -1; di <= 1; di++) {
                for (int dj = -1; dj <= 1; dj++) {
                    if (di == 0 && dj == 0) continue;
                    int ni = i + di, nj = j + dj;
                    if (ni >= 0 && ni < rows && nj >= 0 && nj < cols) cnt += mine[ni][nj];
                }
            }
            row.push_back(cnt);
        }
        ans.push_back(row);
    }
    return ans;
}`,
      py: `def mine_adjacent_counts(mine):
    rows = len(mine)
    cols = len(mine[0])
    ans = []
    for i in range(rows):
        row = []
        for j in range(cols):
            # 遍历周围 8 个方向，越界忽略，跳过自己
            cnt = 0
            for di in range(-1, 2):
                for dj in range(-1, 2):
                    if di == 0 and dj == 0:
                        continue
                    ni = i + di
                    nj = j + dj
                    if 0 <= ni < rows and 0 <= nj < cols:
                        cnt += mine[ni][nj]
            row.append(cnt)
        ans.append(row)
    return ans`,
      idea: ["对每个格子扫描它周围 8 个方向，跳过自己，越界的邻居不算。", "把落在网格内且是地雷的邻居个数加起来，写进答案矩阵的对应位置。", "雷格本身也要统计周围地雷数，所以不需要特殊判断。"],
      time: "O(rows * cols)",
      space: "O(rows * cols)",
      methodName: "八方向统计"
    },

    /* ---------------- 25. 扫雷中周围没有雷的格子数 ---------------- */
    {
      id: "smi-mine-zero-safe",
      title: "扫雷中周围没有雷的格子数",
      difficulty: "简单",
      fn: "mine_zero_safe",
      params: [["mine", "int[][]"]],
      ret: "int",
      cases: 32,
      intro: "给定一个只含 `0`（安全）和 `1`（地雷）的雷区 `mine`，统计有多少个**安全格子**它周围 8 个邻居里**一颗地雷都没有**。地雷格本身不算在内。",
      constraints: ["1 <= 行数, 列数 <= 6", "mine[i][j] 只会是 0 或 1"],
      notes: ["整个 2x2 都没有地雷，4 个格子周围也都没有雷，答案是 4。", "唯一的雷在左上角，剩下 3 个安全格都紧挨着它，答案是 0。", "2x3 的雷区一颗雷都没有，6 个格子全部符合，答案是 6。"],
      gen: function (r, i) {
        const rows = r.int(1, 6), cols = r.int(1, 6);
        return [r.matrix(rows, cols, 0, 1)];
      },
      edges: [
        [[[0, 0], [0, 0]]],
        [[[1, 0], [0, 0]]],
        [[[0, 0, 0], [0, 0, 0]]],
        [[[1, 1], [1, 1]]],
        [[[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]]
      ],
      cpp: `int mine_zero_safe(vector<vector<int>>& mine) {
    int rows = (int)mine.size();
    int cols = (int)mine[0].size();
    int total = 0;
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            // 地雷格本身不参与统计
            if (mine[i][j] == 1) continue;
            int cnt = 0;
            for (int di = -1; di <= 1; di++) {
                for (int dj = -1; dj <= 1; dj++) {
                    if (di == 0 && dj == 0) continue;
                    int ni = i + di, nj = j + dj;
                    if (ni >= 0 && ni < rows && nj >= 0 && nj < cols) cnt += mine[ni][nj];
                }
            }
            if (cnt == 0) total++;
        }
    }
    return total;
}`,
      py: `def mine_zero_safe(mine):
    rows = len(mine)
    cols = len(mine[0])
    total = 0
    for i in range(rows):
        for j in range(cols):
            # 地雷格本身不参与统计
            if mine[i][j] == 1:
                continue
            cnt = 0
            for di in range(-1, 2):
                for dj in range(-1, 2):
                    if di == 0 and dj == 0:
                        continue
                    ni = i + di
                    nj = j + dj
                    if 0 <= ni < rows and 0 <= nj < cols:
                        cnt += mine[ni][nj]
            if cnt == 0:
                total += 1
    return total`,
      idea: ["逐个检查每个格子，先跳过地雷格。", "对安全格统计周围 8 个邻居里的地雷数，越界邻居忽略。", "邻居地雷数为 0 就说明这一格「周围没有雷」，计数加一。"],
      time: "O(rows * cols)",
      space: "O(1)",
      methodName: "逐格统计"
    }
  ]
};
