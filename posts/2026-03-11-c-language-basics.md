---
title: C 語言基礎整理
title_en: C language basics
tags: [C, 程式語言]
description: 變數、輸入輸出、運算子、流程控制、陣列、指標、字串、結構與檔案，寫韌體前重新複習的一份重點
description_en: 'Variables, I/O, operators, control flow, arrays, pointers, strings, structs and files: the essentials I reviewed before writing firmware'
---

寫韌體幾乎都是 C，所以重新把基礎整理一遍，只留下真正常用、也最容易搞錯的部分

## 變數與型態

變數用來存資料，宣告時要先說它是什麼型態

常見型態和大小：
- short 2 bytes、int 4 bytes、long long 8 bytes
- float 4 bytes、double 8 bytes
- char 1 byte，加上 unsigned 範圍就從 -128～127 變成 0～255

想知道某個型態或變數佔多少空間，用 `sizeof`

## 格式化輸入輸出

輸入輸出靠 `<stdio.h>` 的 `scanf` 和 `printf`，用格式符號指定型態
- %d 整數、%lld 長整數、%f 浮點數、%lf 雙精度、%c 字元、%s 字串
- %x 十六進位、%o 八進位、%u 無號數，加 # 會帶上 0x 或 0 前綴
- %.2f 控制小數位數、%10d 控制寬度、%-10d 靠左對齊

scanf 要傳變數的位址，所以變數前面要加 &

## 運算子

- 算術：+ - * / %，兩個整數相除結果還是整數，要小數得先轉型成 double
- 位元：& | ^ ~ << >>，寫韌體時天天在用，例如用 & 遮罩取出某幾個 bit
- 遞增遞減：前置 ++a 先加再用，後置 a++ 先用再加
- 複合指定：+=、<<= 這類寫法是 a = a + b 的簡寫

## 流程控制

- if / else if / else：依序判斷，第一個成立的才會執行
- switch / case：每個 case 結尾記得 break，不然會一路往下執行
- for、while、do while：do while 至少會執行一次

## 函式與變數範圍

函式內宣告的是區域變數，離開函式就消失

傳進函式的參數是複製一份，改它不會影響原本的變數，想改原本的值就要傳指標

宣告在所有函式外面的是全域變數，整個程式都看得到

## 陣列與指標

陣列是一段連續的記憶體，`int arr[100]` 就是 100 個連在一起的 int

指標存的不是值，而是記憶體位址：
- & 取得變數的位址
- * 透過指標拿到那個位址裡的值
- 陣列名稱本身就可以當成指向第一個元素的指標

## 字串

C 的字串就是字元陣列，最後一定要有一個結束字元 \0

少了 \0，printf 不知道在哪裡停，就會一路印出後面記憶體裡的垃圾

## struct 和 union

- struct：每個成員有自己的空間，大小大約是成員加總（還要考慮對齊），適合把相關的資料包在一起
- union：所有成員共用同一塊空間，大小等於最大的成員，改一個會蓋掉另一個
- union 在底層很好用，例如把一個 32-bit 整數拆成 4 個 byte 來讀
- 搭配 typedef 可以少打很多字

## 檔案

- fopen 開檔，模式有 r 讀、w 寫（會清空）、a 附加，加 b 是二進位
- fprintf、fputs 寫入，fscanf、fgets 讀取
- 用完一定要 fclose，緩衝區的資料才會真的寫進檔案

<!-- en -->

Firmware is almost all C, so I rewrote my notes on the basics, keeping only what I actually use and what is easiest to get wrong.

## Variables and types

A variable stores data, and its type has to be declared. Common types and sizes:
- short 2 bytes, int 4 bytes, long long 8 bytes
- float 4 bytes, double 8 bytes
- char 1 byte; unsigned changes its range from -128 to 127 into 0 to 255

Use `sizeof` to see how much space a type or variable takes.

## Formatted input and output

`scanf` and `printf` from `<stdio.h>` use format specifiers:
- %d int, %lld long long, %f float, %lf double, %c char, %s string
- %x hex, %o octal, %u unsigned; adding # prints the 0x or 0 prefix
- %.2f sets decimal places, %10d sets width, %-10d left-aligns

scanf needs the variable's address, hence the & in front.

## Operators

- Arithmetic: + - * / %. Integer division stays an integer; cast to double for a fraction.
- Bitwise: & | ^ ~ << >>, used constantly in firmware, for example masking bits with &.
- Increment: ++a adds first then returns, a++ returns first then adds.
- Compound assignment: += or <<= is shorthand for a = a + b.

## Control flow

- if / else if / else: checked in order, only the first true branch runs.
- switch / case: end each case with break, or execution falls through.
- for, while, do while: do while always runs at least once.

## Functions and scope

Variables declared inside a function are local and disappear when it returns. Arguments are copies, so changing one does not change the caller's variable; pass a pointer to do that. Variables declared outside every function are global.

## Arrays and pointers

An array is one contiguous block of memory: `int arr[100]` is 100 ints in a row. A pointer holds an address, not a value:
- & takes a variable's address
- * reads the value at that address
- An array's name works as a pointer to its first element

## Strings

A C string is a char array that must end with \0. Without it, printf does not know where to stop and keeps printing whatever is in memory.

## struct and union

- struct: each member has its own space; the size is roughly the sum (plus alignment). Good for grouping related data.
- union: all members share one space the size of the largest member; writing one overwrites the others.
- unions are handy in low-level code, for example reading a 32-bit integer as four bytes.
- typedef saves a lot of typing.

## Files

- fopen opens a file: r read, w write (truncates), a append, add b for binary.
- fprintf and fputs write; fscanf and fgets read.
- Always fclose, so buffered data actually reaches the file.
