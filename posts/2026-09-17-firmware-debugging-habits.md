---
title: 幾個救過我好幾次的除錯小習慣
title_en: Small debugging habits that saved me more than once
tags: [除錯, 工具, UEFI]
description: 搜不到字的 log、讀錯的舊檔案、被悄悄刪掉的程式碼，這些坑我都踩過不只一次
description_en: Logs you cannot grep, stale copies, and code that quietly disappeared, all traps I fell into more than once
---

這篇不是什麼大道理，是開發韌體這段時間真的踩過、也真的有用的幾個小習慣

## 搜不到字，先懷疑編碼

UEFI Shell 把輸出導到檔案時，常常是 UTF-16LE 編碼

直接用 grep 搜會什麼都找不到，不是沒印出東西，是編碼不對

先轉成 UTF-8 再搜：

```bash
iconv -f UTF-16LE -t UTF-8 log.txt > log_utf8.txt
```

## 看鏡像或暫存的檔案前，先看時間

跨環境同步檔案時，有些同步工具預設不會刪掉目的地多出來的檔案，過期的複本會一直留著

讀到舊檔案、下錯結論，這件事我犯過不只一次

現在只要路徑看起來是鏡像、暫存或複本，一定先比對修改時間：

```bash
ls -la --time-style=full-iso path/to/file
```

## 用 git diff 檢查別人說他改了什麼

不管是同事還是 AI 工具，輪流改同一份還沒 commit 的檔案時，光看最後結果很難發現上一輪的修正被刪掉了

不要只相信改動摘要，直接看 diff，特別注意減號開頭的那些行：

```bash
git diff --stat -- path/to/file.c

git diff -- path/to/file.c
```

我就遇過摘要寫著「已修好」，diff 裡卻是整段修正被刪掉

## PDF 讀不出來就抽純文字

有時候工具讀 PDF 會因為排版失敗，可以用命令列直接抽文字，-layout 會盡量保留版面：

```bash
pdftotext -layout "文件.pdf" -
```

字型沒內嵌對照表時中文可能亂碼，但標題、清單、表格的結構通常還看得出來，夠用來判斷要不要整份細讀

## 編譯期的除錯開關記得關

有些舊的 build 系統沒辦法在指令列傳編譯旗標，只能直接改原始碼裡的 #define 打開除錯

這種開關是靠改一行程式碼打開的，特別容易忘記關，用完要主動去找回來

## 測 Setup 狀態時，用 Discard and Exit 而不是 Reset

想觀察 Setup Browser 在記憶體裡留下的狀態，就要：進 BIOS Setup、瀏覽想看的頁面、選 Discard Changes and Exit、直接進 UEFI Shell 測

選 Reset 會重開機，那次瀏覽累積的狀態就全沒了

<!-- en -->

Nothing grand here, just a handful of habits from firmware work that I learned the hard way and keep using.

## Can't find a string? Suspect the encoding first

When the UEFI Shell redirects output to a file it is often UTF-16LE. grep finds nothing, not because nothing was printed but because the encoding is wrong. Convert first:

```bash
iconv -f UTF-16LE -t UTF-8 log.txt > log_utf8.txt
```

## Check the timestamp before reading a mirrored copy

Some sync tools do not delete extra files at the destination by default, so stale copies stay around. I have read an old copy and drawn the wrong conclusion more than once. Now, whenever a path looks like a mirror, a staging folder or a copy, I compare modification times first:

```bash
ls -la --time-style=full-iso path/to/file
```

## Use git diff to check what someone says they changed

When people or AI tools take turns editing the same uncommitted file, it is hard to notice that the last round quietly deleted an earlier fix. Don't trust the summary; read the diff, especially the lines starting with a minus:

```bash
git diff --stat -- path/to/file.c
git diff -- path/to/file.c
```

I once saw a summary claim a bug was fixed while the diff showed the fix being removed.

## If a PDF won't open, pull out the text

When a tool fails to render a PDF, extract the text from the command line; -layout keeps the page layout as much as possible:

```bash
pdftotext -layout "document.pdf" -
```

Without embedded font mappings, Chinese text may come out garbled, but headings, lists and table rows usually survive, which is enough to decide whether the document is worth reading in full.

## Turn compile-time debug switches back off

Some older build systems cannot pass a compile flag on the command line, so the only way to enable a debug switch is to edit a #define in the source. Because it is turned on by editing code, it is easy to forget. Go back and turn it off when you are done.

## Testing Setup state: use Discard and Exit, not Reset

To inspect what the Setup Browser left in memory, enter BIOS Setup, visit the pages you care about, choose Discard Changes and Exit, then go straight to the UEFI Shell. Reset reboots the machine and wipes out everything that session built up.
