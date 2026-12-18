# 分析追蹤與廣告

[返回產品文件](README.md)

## Mixpanel 與 Google Analytics

正式入口載入 Mixpanel 和 Google Analytics。應用程式透過共用的 `trackJS` 包裝器發送開頁、活動管理、名單與獎項編輯、設定、抽獎、結果和下載等事件。Mixpanel 包裝器以瀏覽器指紋產生識別碼，取得識別碼前的事件會先排隊，事件資料另帶分頁 ID。

| 事件 | 對應行為 | 目前傳入的資料範例 |
| --- | --- | --- |
| `LuckyDraw_view` | 開啟首頁 | 此事件呼叫傳入空物件，Mixpanel 包裝器仍附帶識別資訊 |
| `LuckyDrawStorageActionChoose_click` | 選擇舊活動 | 事件名稱 |
| `CandidateListSave_click` | 儲存候選名單 | 有效候選人數 `candidate_count` |
| `PrizeListSort_trigger` | 拖曳獎項 | 獎項種類數 `prize_count` |
| `LuckyConfirm_click` | 確認中獎 | 事件名稱 |
| `ResultDownload_click` | 下載 CSV | 匯出列數 `row_count` 與中獎人數 `winner_count` |
| `donate_click` | 開啟贊助連結 | 贊助連結操作事件 |

活動主存檔存在瀏覽器。Mixpanel 和 GA4 的應用事件參數在送出前會經過允許清單，只保留統計整數、固定教學類型和抽獎錯誤分類。姓名、職位、活動標題、獎名、名單物件和 CSV 內容已從現行程式的事件參數移除。SDK 自帶的分頁與識別資訊仍由各整合處理，歷史分析資料的實際保留情況則須在後台核對。

維護時曾在正式站看到 `LuckyDraw_view` 等事件送到 Mixpanel，送出的該批請求回傳 HTTP `200` 和 `status: 1`。這證實該次瀏覽器請求完成，未涵蓋 GA4 報表及所有事件的後台收錄情況。 [首頁事件](../src/js/components/MainPage/main.vue) · [追蹤包裝器](../src/js/lib/common/util/trackJS.js) · [Mixpanel 識別與佇列](../src/js/lib/common/util/mixpanel.js) · [CSV 事件](../src/js/components/ResultBox/main.vue)

## Google AdSense

| 放置位置 | 何時出現 |
| --- | --- |
| 抽獎活動列表 | 有舊存檔且活動列表打開時 |
| 設定 | 設定視窗內，版位進入可見範圍時 |
| 中獎名單 | 有候選資料的中獎名單中，版位進入可見範圍時 |

三個位置共用 `GoogleSupport` 與同一個廣告版位。元件透過 `IntersectionObserver` 等待可見，送出一次請求後停止觀察。重開仍在頁面的同一個元件時，沿用既有版位。教學時隱藏廣告區，偵測到 AdBlock 時顯示提示。

歷史版本會定時重建版位，下載 CSV 前也會顯示廣告等待畫面。`f6f7d83` 移除定時刷新與下載等待，把廣告保留在既有內容畫面。這次回歸用模擬 SDK 驗證，不用真實廣告請求測試重複曝光。 [廣告元件](../src/js/components/GoogleSupport/main.vue) · [中獎名單](../src/js/components/ResultBox/main.vue)

維護過程中，舊版公開站曾實際回傳 `data-ad-status="filled"`，並確認網站根目錄的 `ads.txt` 有相符的發佈商紀錄。後續使用者提供的 AdSense 截圖表示，Google 自 2026 年 12 月 8 日起，因無效流量疑慮限制放送量。前台曾顯示廣告和帳戶受限可以同時發生。截圖未指出觸發限制的流量來源，程式修正後的帳戶處置與廣告收益仍需以 AdSense 後台為準。

## 贊助與產品衡量

設定頁提供 Buy Me a Coffee 連結，屬於外部自願贊助。現有程式適合先用匿名操作計數觀察三個問題：

- 開啟頁面的人，有多少會建立或選擇一個活動。
- 儲存名單與獎項後，有多少活動確認第一位得獎者。
- 有多少完成抽獎的活動下載 CSV，以及常在哪個步驟中斷。

如要新增衡量欄位，活動來源、數量區間和成功狀態已足以回答這些問題。實際產品漏斗與收益尚未從後台資料計算。 [贊助入口](../src/js/components/SettingBox/main.vue)
