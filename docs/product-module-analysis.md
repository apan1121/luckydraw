# LuckyDraw 功能模組盤點與改善建議

[返回產品文件](README.md)

## 模組數量與盤點範圍

依正式入口 `src/js/app/index.js` 和 `src/js/components/` 的載入關係，LuckyDraw 正式使用 **12 個 Vue 元件**。若按使用者要完成的工作合併計算，則是 **8 個主要功能模組**；導覽列、候選人卡片、舊資料轉換和廣告版位是支援元件，不另外算成獨立工作流程。

專案內一共找到 **21 個 Vue 單檔元件**：12 個正式入口元件、8 個留存於 `src/js/app/components/common/` 的舊版元件，以及 1 個 demo 元件。後 9 個不在目前正式入口的互動路徑中，因此不列入產品功能數。

本次以 Vite 正式建置的本機預覽站搭配 ego-browser 操作，使用隔離的示範活動與假名單截圖。廣告是第三方服務，截圖能看到版位，但本機測試沒有保證會收到或顯示實際廣告。

## 8 個主要功能模組

| # | 功能模組 | 對應元件 | 主要功能 | 截圖 | 可優化處 |
| --- | --- | --- | --- | --- | --- |
| 1 | 活動看板與候選人卡片 | `MainPage`、`CandidateBox` | 顯示活動名稱、候選人姓名和職位；抽選時呈現焦點及得獎狀態；空白活動提供建立名單、教學和範例入口。 | [看板截圖](product-module-screenshots/01-main-board.png) | 首頁卡片集中在畫面中央，名單較少時留白很大。可新增活動步驟提示、目前候選人/獎項統計和下一個操作入口；讓主持人模式能隱藏編輯導覽並放大抽獎畫面。 |
| 2 | 活動管理 | `LuckyDrawStorageBox` | 從瀏覽器存檔載入、建立或刪除活動。 | [活動列表截圖](product-module-screenshots/10-activity-manager.png) | 活動目前只存在單一瀏覽器的 `localStorage`。優先補活動 JSON 備份/匯入、複製活動、最近修改時間和刪除前顯示活動名稱；明確提示更換裝置不會自動同步。 |
| 3 | 候選名單 | `CandidateListBox` | 逐行編輯或用 CSV 批次匯入/匯出姓名、職位和順序；檢查格式後預覽並套用。 | [名單編輯截圖](product-module-screenshots/04-candidate-list.png) · [CSV 模式](product-module-screenshots/12-candidate-csv.png) | CSV 匯入已支援同名/ID/排序檢查和目前名單預覽。後續可加欄位對應，方便接受不同系統匯出的欄位名稱；現有文字模式仍是簡單逗號分隔，含逗號欄位要改用 CSV 模式。 |
| 4 | 獎項管理 | `PrizeListBox` | 新增、修改、刪除獎項與名額，拖曳排列抽獎順序，也能用 CSV 批次更新。 | [獎項管理截圖](product-module-screenshots/05-prize-list.png) · [CSV 模式](product-module-screenshots/13-prize-csv.png) | CSV 匯入已檢查重複獎名、名額正整數、排序和 `prize_sn`，並保留匹配獎項的得獎關聯。編輯與刪除仍使用圖示按鈕；可增加文字提示、觸控/鍵盤排序替代方式。 |
| 5 | 抽獎選獎 | `GetLuckyBox` | 顯示每個獎項的已抽名額/總名額，額滿獎項停用；點選獎項後開始抽選動畫。 | [選擇獎項截圖](product-module-screenshots/06-draw-prize-selection.png) | 畫面顯示獎項名額，但沒有清楚顯示目前符合資格的人數。建議抽選前加上可抽人數及規則提示，避免名單已空卻要等錯誤訊息；長名單可增加搜尋/分批呈現。抽選索引目前以 `Math.random()` 搭配固定尺度取餘數，超過 100,000 人時尾端候選人無法抽中，應改用依人數取索引且避免取餘偏差的方法。 |
| 6 | 得獎確認 | `LuckyBox` | 展示抽中的候選人與獎項，主持人可確認登記或取消。 | [中獎確認截圖](product-module-screenshots/07-winner-confirmation.png) | 確認與取消分處兩側，按確認後才登記的邏輯清楚。可增加鍵盤焦點管理、明確的 Enter/Esc 行為和更醒目的獎項名額資訊；避免現場操作時把取消誤當成確認。 |
| 7 | 結果編輯與 CSV | `ResultBox` | 依候選人/獎項順序查看結果，人工設定得獎狀態與獎名，直接下載 CSV。 | [結果與下載截圖](product-module-screenshots/08-results-export.png) | 結果視窗是長表格，缺少搜尋、得獎/未得獎篩選和大量名單分頁。CSV 匯出需補公式字元防護，避免姓名或職位以 `=`, `+`, `-`, `@` 開頭時被試算表當成公式執行；也可在按鈕旁標示匯出欄位。 |
| 8 | 活動畫面設定 | `SettingBox` | 調整活動標題、背景、透明度、候選卡片尺寸/間距/字體/顏色與抽獎動畫節奏；可復原、清除資料，以及匯出/匯入完整活動 JSON。 | [設定上半部](product-module-screenshots/09-activity-settings.png) · [設定下半部](product-module-screenshots/09b-activity-settings-controls.png) · [整場 JSON 備份](product-module-screenshots/14-full-activity-json-backup.png) | 設定集中在一個很長的彈窗，畫面預覽與控制項分離，清除資料也與一般設定按鈕共處。建議分成「活動」、「看板外觀」、「抽獎節奏」和「備份」區，加即時預覽、預設主題、範圍說明，並把清除資料放在獨立危險操作區。 |

## 4 個支援元件

| 元件 | 支援哪個功能 | 截圖 | 可優化處 |
| --- | --- | --- | --- |
| `HeaderBar` | 進入名單、獎項、抽獎、結果和設定。 | [看板導覽列](product-module-screenshots/01-main-board.png) | 導覽目前以圖示加文字呈現，桌面端辨識度尚可；窄螢幕應確認按鈕不擠壓，並提供目前彈窗/頁面的焦點狀態與鍵盤導覽。 |
| `UpgradeDataBox` | 偵測舊版 `luckyDrawSetting`，轉換成新活動存檔。 | [舊資料轉換截圖](product-module-screenshots/11-legacy-data-upgrade.png) | 轉換時只顯示「資料轉換中」，沒有進度、轉換摘要或失敗復原。建議轉換前保留舊資料副本，完成後顯示候選人/獎項筆數並提供錯誤匯出。 |
| `GoogleSupport` | 在活動列表、設定和結果畫面提供 AdSense 版位。 | [活動列表中的廣告版位](product-module-screenshots/10-activity-manager.png) | 本地截圖的版位是空白，實際呈現由 AdSense 和帳戶狀態決定。固定預留版位尺寸可減少跳動；載入失敗時使用中性佔位，不要讓空白區破壞流程。廣告成效與抽獎/下載操作應維持分離。 |
| `CandidateBox` | 將單一候選人呈現在主看板，並表達焦點和得獎狀態。 | [候選人卡片](product-module-screenshots/01-main-board.png) | 卡片主要用顏色區分狀態，建議同時加文字、圖示或邊框標記，避免只靠顏色辨識；對長姓名與窄螢幕加版面測試。 |

## 建議優化順序

1. **先保護活動資料**：新增 JSON 匯出/匯入、重複候選人預覽與刪除確認。活動目前只靠瀏覽器儲存，丟失或換裝置時無法復原。
2. **修正抽選與名額邊界**：使用依合格人數取值的無偏抽選，統一驗證名額為正整數，並在抽選前顯示合格人數。
3. **保護 CSV 使用者**：處理試算表公式字元，並用特殊字元姓名/職位測試匯出結果。
4. **改善現場操作**：提供主持人全螢幕模式、清楚的抽獎進度與焦點/得獎狀態文字，同時支援觸控和鍵盤操作。
5. **拆分設定與名單流程**：加入匯入預覽、搜尋/篩選、設定分組與即時預覽，降低長彈窗與大量名單的操作成本。

## 截圖清單與測試資料說明

本次截圖都來自本機 Vite 正式建置預覽，使用「模組盤點示範活動」與虛構姓名，不會改動正式網站資料。主看板截圖同時呈現 `MainPage`、`HeaderBar` 和 `CandidateBox`；活動列表截圖同時呈現 `LuckyDrawStorageBox` 及其廣告支援版位。廣告本身未在截圖中顯示，因為廣告填充受第三方服務和帳戶狀態控制。

相關程式入口見 [正式元件](../src/js/components/)、[Vuex 狀態與抽獎規則](../src/js/lib/store/)、[HTML 入口](../index.html) 和 [前端架構說明](architecture-and-release.md)。
