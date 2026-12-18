# LuckyDraw

這是一個方便的免費線上抽獎程式，無論您是行銷抽獎活動、公司年度尾牙抽獎或是節慶活動抽獎，都能符合您的需求。

在未經同意時，請勿複製改寫用於公司商業用途。

[Lucky Draw](https://apan1121.github.io/luckydraw/)

[Demo Video](https://www.youtube.com/watch?v=Vp7fli021d8)

## 本機安裝與建置

專案的 `.nvmrc` 指定 Node.js 22。使用 nvm 時，在專案目錄執行：

```sh
nvm install
nvm use
npm ci
npm run dev
```

`npm ci` 會依照 `package-lock.json` 安裝。新增或更新依賴時使用 `npm install`，並一併保留鎖定檔的變更。

使用 `bash ./deploy/build_prod.sh` 產生正式版。打包結果放在 `dist/`，可用 `npm run preview` 本機預覽。

## 發布到 GitHub Pages

確認本機版本後，重新打包並發布：

```sh
bash ./deploy/build_prod.sh --publish
```

指令會用 `dist/` 的內容更新 `origin` 的 `gh-pages` 分支。GitHub Pages 從該分支的根目錄發佈，
網站位於 [Lucky Draw](https://apan1121.github.io/luckydraw/)。
