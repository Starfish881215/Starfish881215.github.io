---
title: Dockerfile 指令整理
title_en: A guide to Dockerfile instructions
tags: [Docker, 開發環境]
description: 在實驗室架模型訓練環境時整理的筆記，每個指令做什麼、什麼時候用、容易踩的坑
description_en: 'Notes from setting up model-training environments in the lab: what each instruction does, when to use it, and the common traps'
---

在實驗室跑模型時，最常遇到的問題是「我這邊可以跑，換一台就不行」

Docker 把整個環境包成 image，Dockerfile 就是建立這個 image 的步驟

裡面寫的其實就是平常在自己電腦上裝環境會打的指令，例如 apt install、pip install

## FROM：從哪個 image 開始

一定要是第一行，例如 `FROM ubuntu:20.04`

完全不想要基底時可以用 `FROM scratch`

## LABEL：寫上說明資訊

作者、版本、描述之類的 metadata

舊的 MAINTAINER 已經不建議用，改用 LABEL

## RUN：一步一步把環境疊上去

每一個 RUN 都會多一層 layer
- shell 形式：`RUN apt update && apt -y upgrade`，預設用 /bin/sh -c 執行
- exec 形式：`RUN ["/bin/bash", "-c", "echo hi"]`，要用雙引號，因為會被當成 JSON 陣列解析
- exec 形式不會經過 shell，所以 $HOME 這類變數不會被替換
- 用 && 把多個指令串在同一個 RUN，可以減少不必要的 layer

## CMD 和 ENTRYPOINT：容器啟動時做什麼

- CMD 是預設的指令或參數，執行 docker run 時如果有帶參數，CMD 就會被蓋掉
- ENTRYPOINT 是固定要執行的指令，不容易被蓋掉，真的要換得用 --entrypoint
- 兩個一起用時，CMD 會變成 ENTRYPOINT 的預設參數
- 兩者在一個 Dockerfile 裡都只有最後一個會生效

## COPY 和 ADD：把檔案放進去

- 來源必須在 build context 裡面，不能用 ../ 往外拿
- 目的地是資料夾時結尾要加 /，不存在會自動建立
- ADD 多了兩個功能：來源可以是網址、會自動解壓縮 tar
- 官方建議沒用到這些功能時就用 COPY

## EXPOSE：宣告要用的 port

只是宣告，不會真的對外開放

實際要連線，執行時要加 -p 指定對應，或 -P 隨機對應全部

## ENV 和 ARG：環境變數

- ENV 設定的變數在建置和容器執行時都看得到
- ARG 只在建置時有效，不會留在最後的 image 裡
- 只有某個指令需要時，也可以直接寫 `RUN KEY=value 指令`
- ARG 可以在 build 時用 --build-arg 改值

## VOLUME：掛載資料

VOLUME 沒辦法指定掛到主機哪個資料夾

實務上比較建議執行時用 `-v 主機路徑:容器路徑`，或是用 docker-compose 管理

## WORKDIR、USER、SHELL、ONBUILD

- WORKDIR 設定之後指令的工作目錄，不存在會自動建立，可以搭配 ENV 使用
- USER 指定之後的指令用哪個使用者執行
- SHELL 改變 shell 形式預設用的 shell，可以出現很多次
- ONBUILD 平常不執行，等別的 image 用它當基底時才會觸發

<!-- en -->

The most common problem when running models in a lab is "it works on my machine but not on that one". Docker packages the whole environment into an image, and a Dockerfile is the recipe for building it. Most of it is the same commands you would type to set up your own machine, like apt install or pip install.

## FROM: the starting image

It must be the first line, for example `FROM ubuntu:20.04`. Use `FROM scratch` to start from nothing.

## LABEL: metadata

Author, version, description and so on. The old MAINTAINER is deprecated in favor of LABEL.

## RUN: build the environment layer by layer

Each RUN adds a layer.
- Shell form: `RUN apt update && apt -y upgrade`, run with /bin/sh -c by default.
- Exec form: `RUN ["/bin/bash", "-c", "echo hi"]`, which needs double quotes because it is parsed as a JSON array.
- Exec form skips the shell, so variables like $HOME are not expanded.
- Chain commands with && in one RUN to avoid needless layers.

## CMD and ENTRYPOINT: what runs at start

- CMD is the default command or arguments; arguments passed to docker run replace it.
- ENTRYPOINT is the fixed command and is hard to override; use --entrypoint if you must.
- Used together, CMD becomes ENTRYPOINT's default arguments.
- For both, only the last one in a Dockerfile takes effect.

## COPY and ADD: putting files in

- The source must be inside the build context; ../ does not work.
- End a destination folder with /; missing folders are created.
- ADD can also take a URL and auto-extracts tar archives.
- The official advice is to use COPY unless you need those extras.

## EXPOSE: declaring ports

It only declares a port. To actually connect, publish it at run time with -p, or -P to map all of them randomly.

## ENV and ARG: variables

- ENV variables exist both at build time and when the container runs.
- ARG exists only during the build and is not kept in the final image.
- For a single command, `RUN KEY=value command` works too.
- Change an ARG at build time with --build-arg.

## VOLUME: mounting data

VOLUME cannot choose where on the host it mounts. In practice, `-v host_path:container_path` at run time, or docker-compose, works better.

## WORKDIR, USER, SHELL, ONBUILD

- WORKDIR sets the working directory for later instructions and creates it if needed; it pairs well with ENV.
- USER sets which user runs later instructions.
- SHELL changes the default shell for shell-form commands and can appear many times.
- ONBUILD does nothing until another image uses this one as its base.
