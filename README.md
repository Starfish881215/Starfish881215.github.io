# Josh Tung 個人網站

網站本體是 `index.html`，部落格文章放在 `posts/` 資料夾，每篇一個 Markdown 檔
每次有新的 commit，GitHub 會自動把文章轉成 `posts.js` 並更新網站，不用自己動任何程式

```
index.html        網站本體
posts/            部落格文章（.md），檔名開頭是 _ 的不會出現在網站上
posts/_範本.md     新文章範本
posts.js          自動產生，不要手動改
face/             互動頭像的圖片
images/           網站用的圖片
files/            碩士論文 PDF、畢業專題影片
tools/            把文章轉成 posts.js 的程式
.github/          自動更新網站的設定
```

---

## 一、第一次設定（只要做一次）

1. 到 GitHub 建一個新的 **Public** repository
   - 取名 `Starfish881215.github.io`，網址就是 `https://starfish881215.github.io/`
   - 取其他名字，例如 `website`，網址會是 `https://starfish881215.github.io/website/`
2. 把這個資料夾裡的所有檔案上傳到 repo（**包含 `.github` 這個資料夾**）
   - Mac 的 Finder 預設會隱藏 `.github`，按 `Cmd + Shift + .` 就看得到
3. repo 的 **Settings → Pages → Build and deployment → Source** 選 **GitHub Actions**
4. 到 **Actions** 分頁，看到「更新網站」跑完打勾，網站就上線了

---

## 二、用 HackMD 發文章

1. 開一篇新筆記，最上面貼這段設定：

   ```
   ---
   title: 文章標題
   tags: [標籤一, 標籤二]
   description: 卡片上顯示的摘要
   ---
   ```

2. 下面照平常寫，標題、清單、表格、程式碼、圖片、`:::info` 提示框都可以用
3. 寫好後按右上角 **⋯ → 版本與 GitHub 同步 → 推送到 GitHub**
   - 第一次會要你授權 HackMD 存取 GitHub，選這個網站的 repo 就好
4. Branch 選 `main`，檔案路徑填 `posts/日期-英文代號.md`，例如：
   `posts/2027-01-05-my-first-post.md`
   - 日期決定文章排序，英文代號會變成文章網址 `#post-my-first-post`
5. 推送後大約一到兩分鐘，網站就會出現新文章

之後要修改，同一篇筆記改完再推送一次就會蓋過去
HackMD 免費方案每個月可以推送 20 次

---

## 三、Notion 的文章怎麼放上來

**方法一：貼到 HackMD（推薦）**
Notion 頁面全選複製（Cmd + A 兩次，再 Cmd + C），貼到 HackMD 會變成 Markdown，大部分格式都會保留
檢查一下表格和圖片，再照上面的步驟推送

**方法二：直接上傳**
1. Notion 頁面右上 **⋯ → Export → Markdown & CSV**，下載後解壓縮
2. 到 GitHub repo 的 `posts` 資料夾，按 **Add file → Upload files**
3. 把 `.md` 檔和同名的圖片資料夾一起拖進去，按 **Commit changes**

沒有設定區塊也沒關係：標題會抓第一行大標題，摘要抓第一段，日期用上傳那天
想指定日期，就把檔名改成 `日期-英文代號.md`

---

## 四、怎麼確保只有我能改

- 網站內容只會來自這個 repo，**只有你有寫入權限**，別人看得到但改不了
- 別人最多只能 fork 或送 Pull Request，你沒有按合併就不會上線
- HackMD 推送要用你的帳號授權，別人的 HackMD 推不進你的 repo
- 只要不在 **Settings → Collaborators** 加人，就只有你能發文章
- 建議把 GitHub 帳號開啟兩步驟驗證

---

## 五、其他設定（寫在最上面兩條 `---` 之間）

| 設定 | 用途 |
|---|---|
| `title_en: English title` | 英文標題 |
| `description_en: ...` | 英文摘要 |
| `cover: https://...` | 封面圖 |
| `draft: true` | 先存著當草稿，不會出現在網站上 |
| `date: 2027-01-05` | 指定日期（檔名已經有日期就不用寫） |

**英文版內文**：在中文內容下面加一行 `<!-- en -->`，之後寫英文
沒有英文版的話，切到英文模式會直接顯示中文

**刪除文章**：在 GitHub 打開那個 `.md` 檔，按右上角 **⋯ → Delete file**

---

## 聯絡表單

網站的「寫信給我」透過 FormSubmit 寄到 joshtung881215@gmail.com
網站上線後第一次有人送出時，會收到一封 FormSubmit 的啟用確認信，點信裡的按鈕啟用一次就好
要換收件信箱：在 `index.html` 搜尋 `formsubmit.co/ajax/`，改成新的 email

---

## 在自己電腦預覽（選用）

裝好 Node.js 後，在這個資料夾執行：

```
npm install
npm run build
python3 -m http.server
```

再打開 http://localhost:8000
