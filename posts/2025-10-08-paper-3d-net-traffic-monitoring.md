---
title: 論文筆記：3D-Net，用一顆監視器做 3D 交通監測
title_en: 'Paper notes: 3D-Net, 3D traffic monitoring from a single camera'
tags: [論文筆記, 電腦視覺, 3D 偵測]
description: 不用校正相機、只靠 GPS 位置和衛星圖，就從路口監視器估出車輛的 3D 框、速度與軌跡
description_en: No camera calibration, just a GPS position and a satellite image, and a roadside camera yields 3D boxes, speeds and trajectories
---

這篇是讀研究所時跟我的研究方向很接近的一篇論文：3D-Net: Monocular 3D object recognition for traffic monitoring

它想解決的問題很實際：城市裡有成千上萬支監視器，規格、高度、角度都不一樣，一支一支校正相機根本做不到

作者的展示影片：[YouTube](https://www.youtube.com/watch?v=FdiQ_EGbZe0)

## 系統由三個部分組成

### 1. 偵測：RUYOLO

以 YOLO 系列為基礎改出來的道路使用者偵測器
- 頸部用 CSP 連接和路徑聚合，讓特徵傳得更好
- 損失函數用 Focal Loss 加 Distance-IoU，改善車和人的分類
- 用 MIO-TCD 資料集訓練，分成行人、汽車、公車、各種卡車、機車、自行車等 11 類

每個物體取 2D 框底邊的中點當參考點，因為那是車輪或腳跟地面接觸的位置

### 2. 追蹤：MCOT

原本的 SORT 追蹤器只能單一類別追蹤，偵測器某一格把同一台車判成別的類別時，就會被當成新物體、換一個新 ID

作者把 one-hot 的類別向量加進 SORT，再做匈牙利演算法配對，讓不同類別之間也能比 IoU

結果是 ID 不會亂跳，偶爾被遮住時軌跡也能接起來

### 3. 自動校正：SG-IPM

這是我覺得最有意思的部分

傳統的逆透視轉換（IPM）要在現場手動標好幾個點

SG-IPM 只需要監視器的 GPS 位置：
1. 從同一個位置抓一張俯視的衛星圖
2. 先對監視器畫面做畸變校正等前處理，讓兩張圖看起來更像
3. 自動找出至少四組對應點，算出把監視器畫面轉成俯視圖的轉換矩陣

有了俯視圖，就能算出真實的位置、距離和速度，畫出 3D 框

## 交通分析

把長時間的軌跡累積起來，可以畫出各種熱度圖：哪裡常塞車、哪裡常超速、行人習慣走哪裡、人車容易衝突的區域

論文在 MIO-TCD、UA-DETRAC、GRAM-RTM 和 Leeds 四個資料集上做實驗，壅塞偵測準確率最高到 84.6%

## 重點整理

- 核心想法是用現成的資訊取代昂貴的校正，GPS 加衛星圖補上單目相機缺少的深度資訊
- 接地點取 2D 框底邊中點，做法簡單，代價是車輛很大或角度很斜時誤差會變大
- 偵測、追蹤、校正三件事環環相扣，任何一個不準，最後的交通統計就會失真

<!-- en -->

A paper close to my own research area during grad school: 3D-Net: Monocular 3D object recognition for traffic monitoring. The problem is practical. Cities have thousands of cameras with different specs, heights and angles, and calibrating them one by one is not realistic.

Demo video from the authors: [YouTube](https://www.youtube.com/watch?v=FdiQ_EGbZe0)

## Three parts

### 1. Detection: RUYOLO

A road-user detector built on the YOLO family:
- CSP connections and path aggregation in the neck for better feature flow
- Focal Loss plus Distance-IoU loss for cleaner vehicle and pedestrian classes
- Trained on MIO-TCD with 11 classes, from pedestrians and cars to buses, trucks, motorbikes and bicycles

Each object's reference point is the bottom-center of its 2D box, where the wheels or feet touch the road.

### 2. Tracking: MCOT

Plain SORT tracks one class at a time. When the detector briefly labels the same car as another class, SORT treats it as a new object with a new ID. The authors add a one-hot class vector to SORT before Hungarian matching, so boxes can be matched across classes. IDs stay stable and tracks survive short occlusions.

### 3. Auto-calibration: SG-IPM

The part I found most interesting. Classic inverse perspective mapping needs several points marked by hand on site. SG-IPM only needs the camera's GPS position:
1. Fetch a top-down satellite image of the same spot.
2. Pre-process the camera image, such as undistorting it, so the two images look more alike.
3. Automatically match at least four point pairs and solve for the transform from the camera view to a top-down view.

With the top-down view, real positions, distances and speeds follow, and so do 3D boxes.

## Traffic analysis

Accumulating trajectories over time produces heat maps of congestion, speeding, the paths pedestrians prefer and areas where people and vehicles conflict. Experiments cover MIO-TCD, UA-DETRAC, GRAM-RTM and the Leeds dataset, with congestion detection accuracy of up to 84.6%.

## Key points

- The core idea is replacing expensive calibration with information that already exists; GPS and satellite imagery stand in for the depth a single camera lacks.
- Using the bottom-center of a 2D box as the ground point is simple, at the cost of larger errors for big or sharply angled vehicles.
- Detection, tracking and calibration depend on each other; if any one is off, the traffic statistics drift.
