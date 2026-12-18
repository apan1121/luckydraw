# 前端架構與發布

[返回產品文件](README.md)

## 正式執行路徑

```text
index.html
  └─ src/js/app/index.js  Vue 3 啟動與 Vuex 4 註冊
       ├─ MainPage  首頁、活動初始化、教學與自動存檔
       │    ├─ HeaderBar  按需求載入各操作視窗
       │    ├─ CandidateBox  主畫面名單與開獎焦點
       │    └─ LuckyDrawStorageBox  選擇、建立及刪除活動
       ├─ store  預設配置、存檔、名單與抽獎規則
       └─ util  本機儲存、活動追蹤、教學與彈窗
```

| 層級 | 主要內容 |
| --- | --- |
| 前端 | Vue 3 Options API 搭配 Vuex 4，元件和視窗多使用 `defineAsyncComponent` 載入 |
| 介面 | Bootstrap 4 與 jQuery 處理彈窗，Sass 處理共用樣式與教學遮罩，vuedraggable 處理獎項排序 |
| 匯出與媒體 | Papa Parse 產生 CSV，`public/` 保存 favicon、圖片和抽獎音效 |
| 第三方服務 | 靜態 HTML 載入 Google Analytics、Mixpanel、AdSense 和外部樣式。設定的背景圖可能來自外部網址 |
| 部署 | Vite 將入口與資源編譯為靜態檔，GitHub Pages 從 `gh-pages` 的根目錄提供網站 |

`src/js/app/index2.js`、`src/js/app/components/common/` 與 `src/js/components/demo/` 仍留有舊版或示範程式。現行入口從 `src/js/components/` 載入正式的互動元件。舊版存檔相容由當前 Vuex 程式處理。 [HTML 入口](../index.html) · [應用啟動](../src/js/app/index.js) · [Vite 設定](../vite.config.mjs) · [依賴定義](../package.json)

## 資料如何流動

```mermaid
flowchart LR
    UI["活動操作介面"] --> State["Vuex 活動狀態"]
    State -->|儲存| Storage["瀏覽器 localStorage"]
    Storage -->|載入與同站分頁同步| State
    State -->|結果資料| Export["瀏覽器下載 CSV"]
    UI -->|操作事件與部分活動資料| Tracking["Mixpanel 與 Google Analytics"]
    UI -->|版位進入可見區域| Ads["Google AdSense"]
```

## 開發、預覽與發布

先使用 `.nvmrc` 指定的 Node.js 22，再依照鎖定檔安裝。

```sh
nvm use
npm ci
bash ./deploy/build_dev.sh
```

打包與本機預覽使用下列指令。

```sh
bash ./deploy/build_prod.sh
npm run preview
```

Vite 將入口輸出到 `dist/index.html`，資源放在同一個 `dist/` 目錄。若本機 Nginx 把整個專案掛在 `/luckydraw/`，可從 `http://localhost/luckydraw/dist/` 查看打包結果。本機 Nginx 與 Vite 預覽若採用不同連接埠，會各自使用自己的瀏覽器存檔。

```sh
bash ./deploy/build_prod.sh --publish
```

加上 `--publish` 時會重新打包，成功後透過 `gh-pages` 套件把 `dist/` 的內容推到 `origin/gh-pages`。GitHub Pages 直接以該分支的根目錄提供網站，所以公開路徑維持 `/luckydraw/`。`master` 保存原始碼，`gh-pages` 保存正式版產物。要讓其他人可以從遠端重建版本，原始碼也要另行提交與推送。 [開發指令](../deploy/build_dev.sh) · [發布指令](../deploy/build_prod.sh) · [公開網站](https://apan1121.github.io/luckydraw/)

## 維護時的重要介面

- **瀏覽器儲存**。修改資料欄位時同時檢查舊存檔轉換、重新整理與同網址跨分頁同步。
- **抽獎與人工編輯**。調整獎項或得獎狀態時，應同時核對抽獎資格、獎項名額、首頁顏色和結果排序。
- **引導流程**。教學會用具體的元素 ID、類別和按鈕選取器操作頁面。調整 HTML 層級與名稱會影響部分教學步驟。
- **靜態路徑**。若調整 `base`、`public/` 或部署方式，要在公開站子路徑下確認非同步元件、圖片、音效和 CSS 都能載入。
- **廣告與結果**。可在隔離的靜態站替換 AdSense SDK，記錄請求次數與下載時機，再以建置檔對照公開版本。 [教學實作](../src/js/components/MainPage/main.vue) · [廣告實作](../src/js/components/GoogleSupport/main.vue)
