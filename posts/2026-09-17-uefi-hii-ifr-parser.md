---
title: 讀懂 UEFI HII：IFR 是怎麼變成一棵樹的
title_en: 'Reading UEFI HII: how IFR turns into a tree'
tags: [UEFI, BIOS, C]
description: BIOS Setup 畫面背後的資料格式，以及寫一個離線解析器時學到的幾個設計模式
description_en: The data format behind the BIOS Setup screen, and the design patterns I picked up writing an offline parser for it
---

BIOS Setup 畫面上的每一個選項，都不是寫死在畫面裡的

它們來自 HII（Human Interface Infrastructure）資料庫裡的 IFR，由 Setup Browser 讀進來再畫成畫面

最近為了寫一個在 UEFI Shell 下把 Setup 項目匯出成報表的小工具，把 IFR 從頭讀了一遍，整理成這篇

## IFR 是一串變長的 opcode

每個 opcode 前兩個 byte 格式固定：

```c
typedef struct {
  UINT8  OpCode;
  UINT8  Length : 7;   // 這個 opcode 的總長度
  UINT8  Scope  : 1;   // 1 表示開啟一個 scope，要用 EFI_IFR_END 收尾
} EFI_IFR_OP_HEADER;
```

關鍵就是 **Scope** 這一個 bit

FORM_SET 開一層，FORM 再開一層，ONE_OF 底下掛選項，每一層都用一個 END 關起來

一串線性的 byte 就靠它變成一棵樹，不需要任何額外的指標

## 找表達式的邊界：深度計數

suppressif、grayoutif 後面先接一段條件表達式，再接被它控制的內容

規則跟 EDK2 的 `IfrParse.c` 一樣：
- 表達式只有一個 opcode 時，它的 Scope 是 0，邊界就是它自己
- 表達式有多個 opcode 時，第一個的 Scope 是 1，一路數到配對的 END 為止

只要遇到 Scope=1 就加一、遇到 END 就減一，減回 0 就是邊界

這招適用於任何「用巢狀開關標記範圍」的線性格式，不用遞迴

## 隱藏與反灰是累積的

suppressif、grayoutif、disableif 都是「條件成立就生效」

容易搞錯的是：它們不是只看最內層

Setup Browser 會走過所有祖先條件，任何一個成立就生效，內層的不成立取消不了外層的成立

優先序是 Disable > Suppress > GrayOut，取最大的那個

## 為什麼一定要兩趟

IFR 允許前向參照：條件可以引用後面才宣告的選項，甚至引用別的 form set

所以解析要分兩趟
1. 第一趟只掃結構，收集 form、varstore 和每個 QuestionId 的位置，不求值
2. 第二趟索引都齊了，才開始求每個條件的值、決定每個選項的狀態

另一個小細節：scope stack 有深度上限時，溢位的部分不能直接丟掉，要記下「略過了幾層」，之後讀到 END 才能正確配對

不然一次溢位會讓後面所有祖先關係錯位，表現出來就是某一頁以下的選項莫名其妙全部消失

## 三值邏輯：讀不到就說不知道

離線工具一定有讀不到的值，如果把讀不到當成 0，就會把「不知道」誤報成「條件不成立」

所以每個值多帶一個 Known 旗標，任何運算元不知道，結果就是不知道

遇到不認識的運算子也一樣，直接把整條表達式判定為不知道，不要跳過

跳過會讓堆疊留下錯的運算元，算出一個錯誤但看起來很有自信的結果，比老實說不知道危險得多

## 讀值的順序：先指名問，再全部拿

同一個設定值可能從三個地方讀到，依序嘗試：
1. 直接用 GetVariable 讀 UEFI 變數
2. 用 ExtractConfig 指名要這一個 varstore
3. 最後才用 ExportConfig 一次匯出全部，而且只做一次並快取

「一次拿全部」的 API 常常為了效能省略冷門但關鍵的資料，所以精確指名的放前面，批次的當備援

## 寫 C 時幾個防禦性習慣

- 用長度移動指標之前先檢查長度，長度是 0 的話指標會原地打轉變成無窮迴圈
- 處理很多不受自己控制的輸入時，單筆失敗只記錄、跳過，除非資源耗盡才整個中止
- 大量輸出用邊算邊寫的 writer，裡面放一個「一旦失敗就保持失敗」的狀態，呼叫端不用每行檢查回傳值
- 覆寫檔案前先刪除，有些檔案 API 開舊檔不會截斷，新內容比較短時尾巴會殘留舊資料

<!-- en -->

Every option on a BIOS Setup screen comes from data, not from the screen itself. It lives as IFR inside the HII (Human Interface Infrastructure) database, and the Setup Browser reads it and draws the page. I recently read IFR end to end while writing a small UEFI Shell tool that exports Setup items into a report. These are my notes.

## IFR is a stream of variable-length opcodes

Every opcode starts with the same two bytes:

```c
typedef struct {
  UINT8  OpCode;
  UINT8  Length : 7;   // total length of this opcode
  UINT8  Scope  : 1;   // 1 opens a scope that an EFI_IFR_END closes
} EFI_IFR_OP_HEADER;
```

The **Scope** bit does all the work. A FORM_SET opens a level, a FORM opens another, a ONE_OF holds its options, and each level closes with an END. That one bit turns a flat byte stream into a tree without any pointers.

## Finding where an expression ends: count depth

suppressif and grayoutif are followed by a condition, then by the content they control. The rule matches EDK2's `IfrParse.c`:
- A one-opcode expression has Scope 0, so it ends right after itself.
- A longer expression starts with an opcode whose Scope is 1, and ends at its matching END.

Add one on every Scope=1, subtract one on every END, and stop when you are back at zero. The same trick works for any flat format that marks ranges with nested open and close markers, with no recursion needed.

## Hiding and graying out stack up

suppressif, grayoutif and disableif all take effect when their condition is true. The easy mistake is to look only at the innermost one. The Setup Browser checks every enclosing condition, and any true one wins; an inner false never cancels an outer true. The priority is Disable over Suppress over GrayOut, merged by taking the maximum.

## Why it takes two passes

IFR allows forward references: a condition can point at a question declared later, or even in another form set. So parsing happens twice:
1. The first pass only walks the structure and indexes forms, varstores and every QuestionId, without evaluating anything.
2. The second pass, with the index complete, evaluates the conditions and decides each item's state.

One more detail: if the scope stack has a depth limit, overflowing levels cannot just be dropped. Count how many were skipped so the later ENDs still pair up. Otherwise a single overflow shifts every ancestor below it, and whole pages of items appear or vanish for no visible reason.

## Three-valued logic: say "unknown" when you don't know

An offline tool will always meet values it cannot read. Treating them as 0 turns "unknown" into "the condition is false". So every value carries a Known flag, and any unknown operand makes the result unknown. An unrecognized operator should make the whole expression unknown too, rather than being skipped. Skipping leaves the wrong operands on the stack and produces an answer that is wrong but looks confident, which is far worse than an honest "don't know".

## Read order: ask by name first, bulk export last

A setting can be read from three places, tried in order:
1. GetVariable on the UEFI variable directly
2. ExtractConfig, asking for that one varstore by name
3. ExportConfig, exporting everything, done once and cached

Bulk APIs often leave out small but important data for speed, so the precise request goes first and the bulk one is the fallback.

## Defensive habits in C

- Check a length before advancing a pointer by it; a length of 0 makes the loop spin forever.
- When handling lots of input you do not control, log and skip a failing item; only stop everything when resources run out.
- For large output, use a streaming writer with a sticky error status, so callers do not have to check every call.
- Delete a file before rewriting it. Some file APIs do not truncate an existing file, and a shorter new version leaves old bytes at the end.
