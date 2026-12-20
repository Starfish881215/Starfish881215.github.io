---
title: Python 入門：安裝、變數、型態與運算子
title_en: 'Getting started with Python: setup, variables, types and operators'
tags: [Python, 程式語言]
description: 從版本選擇、安裝到第一支程式，再把變數、型態、運算子這些最容易誤會的地方講清楚
description_en: From picking a version and installing it to the first script, plus the parts of variables, types and operators people most often misread
---

## Python 是什麼

Python 是 Guido van Rossum 在 1989 年聖誕節假期寫出來的語言

現在只要記得兩件事：
- 版本分成 2.x 和 3.x，2.x 已經停止維護，沒有特殊需求就直接用最新的 3.x
- Python 的演進靠 PEP（Python Enhancement Proposals），社群提案、討論後才納入標準

## 安裝

1. 到 [python.org](https://www.python.org/downloads/) 下載對應作業系統的安裝檔
2. Windows 安裝時記得勾選 Add Python to PATH
3. 打開命令提示字元輸入 `python -V`，看到版本號就代表裝好了

直接輸入 `python` 會進入直譯器，打一行馬上執行一行，適合試東西，但離開後什麼都不會留下

平常會把程式寫在 .py 檔，用 `python 檔名.py` 執行

寫程式建議裝 VS Code 或 PyCharm，有提示和除錯功能會輕鬆很多

## 運算子

加減乘除大致跟數學一樣，但除法要特別注意：
- `/` 的結果一定是小數（float），10 / 2 會得到 5.0
- `//` 才是取整數的除法
- `%` 取餘數，`**` 次方

跟 C、Java 不同，Python 的單斜線不會自動取整數

## 型態

每個資料都有型態，用 `type()` 可以看

常見的有 int 整數、float 小數、str 字串、bool 布林、list 串列、dict 字典

## 變數不是數學的等號

變數可以想成一個貼了名字標籤的箱子

`bottom = 100` 的意思是把 100 放進箱子，貼上 bottom 這個標籤，不是「bottom 等於 100」
- 重新指定 `bottom = 200` 時，其實是把標籤撕下來貼到另一個新的箱子
- 所以同一個變數可以從整數改成字串，Python 很自由
- `a = b` 只是把兩個標籤貼在同一個箱子上，不是複製一份

## 指定運算子

`a += b` 等於 `a = a + b`，-=、*=、/=、//= 也一樣

例如收錢記帳時寫 `total += 300` 就好，不用寫兩次 total

再次強調，`a = a + b` 是把 a + b 算完後放回 a 的箱子，不是數學上的相等

<!-- en -->

## What Python is

Guido van Rossum wrote Python over the 1989 Christmas holiday. Two things matter today:
- There are 2.x and 3.x versions. 2.x is no longer maintained, so use the latest 3.x unless you have a specific reason not to.
- Python evolves through PEPs (Python Enhancement Proposals), discussed by the community before they become standard.

## Installing

1. Download the installer for your OS from [python.org](https://www.python.org/downloads/).
2. On Windows, tick Add Python to PATH.
3. Run `python -V` in a terminal; a version number means it worked.

Typing `python` opens the interpreter, which runs each line immediately. It is great for trying things, but nothing is kept when you exit. Normally you write code in a .py file and run `python file.py`. An editor like VS Code or PyCharm makes life much easier with hints and debugging.

## Operators

Arithmetic mostly works like math, except division:
- `/` always gives a float, so 10 / 2 is 5.0
- `//` is integer division
- `%` is the remainder, `**` is a power

Unlike C or Java, a single slash in Python never truncates to an integer.

## Types

Every value has a type, which `type()` shows. Common ones are int, float, str, bool, list and dict.

## A variable is not a mathematical equals sign

Think of a variable as a box with a name label. `bottom = 100` puts 100 in a box and labels it bottom; it does not mean "bottom equals 100".
- `bottom = 200` moves the label to a new box.
- That is why the same name can go from an integer to a string; Python is flexible here.
- `a = b` puts two labels on the same box rather than making a copy.

## Assignment operators

`a += b` means `a = a + b`, and -=, *=, /= and //= work the same way. When tallying money, `total += 300` saves writing total twice. Again, `a = a + b` computes a + b and puts the result back in a's box; it is not an equation.
