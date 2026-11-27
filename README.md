# EchoSight App 開發規格書（v0.1）

## 可操作的競賽介面原型（2026-11-27）

目前已新增 Vue 3、Pinia、Vue Router 的互動原型，對應階段 1。原始產品規格保留於下方。

```powershell
npm.cmd install
npm.cmd run dev
# 開啟終端顯示的本機網址
npm.cmd run build
npm.cmd test
npx.cmd playwright test
```

瀏覽器測試預設使用 Windows 的 Microsoft Edge。介面截圖輸出於 `artifacts/`。

### 展示流程

1. 選擇「I'm using EchoSight」，配對示範耳掛。
2. 進入 Family circle，輸入示範邀請碼 `482913`，切換 Eleanor 審核並同意。
3. 回首頁按 Start walk，選市場，開始散步。
4. Ask EchoSight 可展示環境描述；散步八秒後自動出現一次機車警告，即使 Pause 仍會觸發。Preferences → Presentation mode 可關閉自動情境，或手動觸發目前外出的警告。
5. 按 I'm here、I'm home，回 Family circle 查看外出時間軸。
6. 另走一次 Pause sharing 流程，展示暫停期間不新增外出動態。
7. Preferences 可切換繁中、文字大小、語速與瀏覽器語音播報。About EchoSight 保留完整原型說明，Presentation mode 內提供排練邀請碼與重設功能。
8. 日常畫面不顯示示範標籤與控制台，連線以短暫進度狀態呈現；這些視覺變化不代表已串接硬體。初次歡迎畫面仍說明是原型。
9. 同一瀏覽器可另開 `/#/family` 頁籤，透過本機儲存同步看到新動態。不同裝置或瀏覽器之間不會同步，沒有實際推播。暫停分享期間仍不新增外出動態。
10. 每趟散步結束後會保存目的地、開始／結束時間與扣除暫停的時長，按「Start a new walk」可直接開始新的一趟，從零計時。首頁「View my records」可查看私人外出與問答歷史，重新整理後仍保留。完成頁也可重新載入。
11. Ask 的預設問答會經過處理狀態，完成後保存問題與回答，並自動恢復可提問狀態；不必關閉再重開。關閉或遭緊急提醒中斷、尚未完成的問答不記入歷史。此版仍未實作麥克風收音或真實 AI 回答。
12. 家人可收到已分享的到家及問答紀錄；問答內容需在同意邀請時另外勾選，或在設定開啟「Share completed questions with Amy」（預設關閉）。暫停分享期間的私人問答與外出不會事後補傳；包含暫停分享的散步，恢復分享後回家只傳到家事件，不揭露完整行程摘要。
13. 私人散步／問答歷史及家人事件各保留最新 80 筆本機資料，重設展示會一併清除。沒有上傳原始音訊。

### 競賽展示細修

- 手機首頁優先顯示開始散步，完整支援 360px 窄螢幕與繁中特大字。桌面保留生活插畫，長者端以一個主要操作為視覺中心。
- 外出提供「外出／抵達／回家」階段；緊急提醒可確認，重新整理保留最後提醒。手動中斷耳掛會先確認、暫停計時並保留外出，重新配對後繼續。
- 家人端最新近況只依已分享事件顯示，暫停分享時不顯示目前狀態。新事件可在同瀏覽器家人頁籤顯示提示；私人紀錄不會推送。
- 我的紀錄支援散步／問答篩選，完成頁顯示有效散步時長與問答數。已增加模態視窗鍵盤焦點限制、Escape 關閉、明確表單標籤與減少動態效果設定支援；尚未完成 VoiceOver／TalkBack 實機認證。
- 設定提供語音試聽、邀請碼複製，以及「四個片刻」英文／中文排練流程；「Open family display」可開啟第二個頁籤。無麥克風、AI 或實際推播串接。

執行 `npx.cmd playwright test` 後，可執行 `node scripts/export-panels.mjs` 產生 `artifacts/EchoSight_UI_Storyboard.pdf`（兩頁英文 UI 面板，使用 Edge）。PDF 與畫面均明確區分互動原型與真實感測能力，沒有使用模擬結果宣稱產品安全或效能。

### 設計定位與實作界線

以 Stanford 2026–2027「Human-Centered Robotics for Longevity」的自主與人際連結為設計方向。產品故事是「自主出門、留意周遭、自願分享近況」；採暖白、森林綠、生活感插畫、低資訊密度與明確主要操作。官方主題：https://longevity.stanford.edu/design-challenge/ 。這是設計對應，並非主辦方認可或資格判定。

本版是**可操作 UI 原型，不是已完成的輔助行走系統**。配對、電量、場景辨識、招牌、家人邀請及外出事件均為示範；沒有攝影、定位、實際 QR 掃描、登入、推播、雲端 AI、語音辨識或背景監測。設定中的提醒多寡僅保存偏好，尚未接上偵測門檻。瀏覽器朗讀為選用功能，其聲音可用性與離線能力取決於裝置；不宣稱原生離線 TTS 已完成。

示範資料只儲存於本機 localStorage，分享同意是操作展示，尚未建立真實身分驗證或語音同意紀錄。原型會限制最多 80 筆本機事件，但尚未實作正式版的 30 天資料刪除政策。沒有對未分享的事件補傳，也沒有將畫面或位置傳到伺服器。

下一階段依下方規格完成：原生耳掛配對與雙網路、模型與預錄警告、後端身份及同意驗證、地理圍欄與推播。需用真機驗證螢幕閱讀器、放大字體、背景執行與延遲；目前不宣稱已通過 WCAG 或實機安全測試。建議與低視能長者及家人共同測試配對成功率、無視覺操作、提醒理解率與分享控制理解程度，競賽報告使用實測數據，不以模擬數據當成產品效能。

---

> 給軟工組員與 Claude Code 使用的實作規格。內容以 2026-11-27 的競賽草稿為準；草稿若再修改，請同步更新本文件。 介面文字以英文為主（可切換繁體中文），程式碼註解用英文。

---

## 0\. 一句話說明

EchoSight 是戴在耳朵上的 AI 走路夥伴：**鏡頭耳掛**看路，**長輩自己的手機**跑 AI 偵測危險，用語音即時提醒；長輩可以開口發問；家人透過 App 收到「出門了／到了／到家了」的通知。

---

## 1\. 範圍與原則

### 1.1 這一版要做（MVP，對應草稿 Q7 階段 1–5）

| 功能 | 長者端 | 家人端 | 方案 |
| :---- | :---- | :---- | :---- |
| 危險偵測＋預錄語音警告（模式 A） | ✅ |  | 買耳掛即含 |
| 耳掛配對與連線狀態 | ✅ |  | 買耳掛即含 |
| 語音發問、AI 回答（模式 B） | ✅ |  | Pro |
| 招牌文字朗讀（手機端 OCR） | ✅ |  | 買耳掛即含 |
| Family Connect：綁定、同意、通知、外出紀錄 | ✅ | ✅ | Pro |
| 設定（提醒次數、字體、語言、家裡地址） | ✅ | ✅ | — |

### 1.2 這一版不做

- 路線導航（EchoSight **沒有**導航功能，介面與文案不可出現 "navigation"）。  
- 逾時未歸警報（已決定不做）。  
- 金流／訂閱付款（先用 `plan` 欄位手動切換 Free / Pro）。  
- 機構後台（Phase II 再做）。

### 1.3 設計原則（實作時一定要遵守）

1. **安全優先**：危險警告永遠可以打斷 AI 對話，且不依賴網路。  
2. **長者零學習**：每個畫面只有一個主要按鈕；走路時完全不用看螢幕。  
3. **長者自主**：家人必須經長者語音同意才能追蹤；長者隨時可暫停分享。  
4. **所有人都能用**：符合下方第 8 節 UI 規範（VoiceOver / TalkBack、WCAG AA）。

---

## 2\. 技術選型

| 層 | 技術 | 備註 |
| :---- | :---- | :---- |
| App 框架 | Vue 3 \+ Vite \+ Pinia \+ Vue Router | 團隊慣用 |
| 打包成手機 App | Capacitor 6（iOS / Android） |  |
| 物件偵測 | YOLOv8-nano | 原型：`onnxruntime-web`（WASM/WebGPU）在 WebView 跑；效能不足時改寫成原生 plugin（Android TFLite、iOS Core ML） |
| 招牌 OCR | Google ML Kit Text Recognition（中文＋英文） | 需原生 plugin |
| 簡單語音指令 | `@capacitor-community/speech-recognition` | 手機內建辨識，免費、可離線 |
| 離線語音播報 | `@capacitor-community/text-to-speech` | 沒網路時唸招牌與簡單回答 |
| 定位／地理圍欄 | `@capacitor/geolocation` ＋ `@capacitor-community/background-geolocation` | 出門、到達、到家判斷 |
| 推播 | Firebase Cloud Messaging（`@capacitor/push-notifications`） |  |
| 後端 | FastAPI（Python 3.11+）＋ SQLite（`aiosqlite`） |  |
| AI 對話 | Gemini 3 Flash（`google-genai`，付費 API） | 模型名稱放在環境變數 `GEMINI_MODEL` |
| 雲端 TTS | OpenAI TTS，聲音 `nova` | 模型名稱放在 `OPENAI_TTS_MODEL` |
| 耳掛韌體 | ESP32-S3（Arduino / ESP-IDF） | 第 5 節 |

---

## 3\. 系統架構

```
[EchoSight 鏡頭耳掛 ESP32-S3]
   │  自己開 Wi-Fi 熱點（SoftAP）
   │  ↑ 長者語音（麥克風）   ↓ 語音播報（喇叭）
   │  → 影像（JPEG，站立 2 fps／行走 5 fps）
   ▼
[長者手機 App]（沒網路也能跑危險警告）
   1. YOLOv8-nano 偵測 → 物件清單
   2. 招牌框 → ML Kit OCR
   3. Priority Filter
        ├─ 緊急危險 → 模式 A：播預錄 MP3（< 100 ms）
        └─ 一般場景／長者發問 → 模式 B（需要網路，Pro）
   4. 簡單指令 → 手機內建語音辨識，直接處理
   │  只傳偵測結果文字（JSON）＋長者語音，不傳影像
   ▼
[FastAPI 後端]
   /ask → Gemini 3 Flash → 短句
   /tts → OpenAI TTS → MP3（常用句快取）
   /trip/event → 寫入紀錄 → FCM 推播給家人
   ▼
[家人手機 App] 收到「媽媽出門了 10:32」等通知
```

**網路分工**：手機連耳掛熱點（沒有網路的區域 Wi-Fi），同時用 4G 上網。App 必須把耳掛的連線綁在 Wi-Fi 介面、把 API 請求綁在行動網路（見 5.3）。

---

## 4\. App 功能規格

### 4.1 首次開啟與模式選擇

1. 開啟 App → 選語言（English／繁體中文）。  
2. 選身分：**"I'm using EchoSight"**（長者）或 **"I'm family"**（家人）。  
3. 長者端由家人代為設定也可以：設定完成後自動切回長者畫面。

### 4.2 長者端

#### A. 耳掛配對（第一次，由家人照說明書操作）

1. 畫面只有一個按鈕：**"Connect earpiece"**。  
2. 掃描耳掛盒上的 QR Code，內容格式： `ECHOSIGHT:SSID=EchoSight-7F3A;PSK=xxxxxxxx;ID=7F3A`  
3. App 自動加入耳掛熱點：  
   - Android：`WifiNetworkSpecifier` ＋ `ConnectivityManager.requestNetwork`  
   - iOS：`NEHotspotConfiguration`（系統會跳一次「要加入嗎」，按「加入」）  
4. 連上後打 `GET http://192.168.4.1/status` 確認，耳掛播「Connected」／「已連線」，手機震動一次。  
5. 把耳掛 ID 存在本機，之後開機自動重連。

#### B. 連線狀態

- 首頁顯示大字：**Connected ✓**／**Reconnecting…**／**Not connected**（同時有文字與圖示，不只靠顏色）。  
- 斷線時：每 3 秒自動重連；超過 10 秒用手機喇叭與震動提醒 "Earpiece disconnected"。  
- 顯示耳掛電量；低於 20% 語音提醒一次。

#### C. 出門（主畫面）

- 一顆超大按鈕：**"Start walk"**（也可以按耳掛按鈕或說 "Let's go"）。  
- 開始後：問一次 "Where are you going?"，長者口說目的地（例："the market"），存成本次外出的 `destination_label`，用於「到達」判斷（見 4.4）。  
- 走路中畫面：大字顯示最後一則提醒、一個 **"Pause"** 按鈕；螢幕可以鎖起來，App 在背景繼續跑。

#### D. 危險偵測（模式 A）

- 偵測類別（第一版）：person、bicycle、motorcycle（scooter）、car、bus、truck、traffic light、stop sign、step/curb、pole、sign。  
- 微調資料集上線前，step/curb、低垂招牌先用預訓練類別＋規則替代，並標記 `TODO: fine-tune`。  
- **Priority Filter 規則**（之後實測調整）：  
  - 緊急＝類別屬於車輛，且（框面積 \> 畫面 12% 或連續 3 幀面積增加 \> 15%）→ 判定「靠近中」。  
  - 方向：框中心 x \< 0.35 → left；\> 0.65 → right；其他 → ahead。  
  - 同一物件 4 秒內不重複播報；方向改變或出現新危險才再提醒。  
  - 一次最多播 1 則；新的緊急警告可以打斷正在播放的 AI 回答。  
- **預錄音檔**（`/public/alerts/{lang}/`）：  
  - `scooter_left.mp3`「小心，左邊有機車！」／"Watch out, scooter on your left\!"  
  - `scooter_right`、`scooter_ahead`、`car_left/right/ahead`、`step_down_ahead`、`obstacle_ahead`、`person_ahead`、`red_light`、`green_light`  
- 使用者說 "Fewer alerts" → 門檻提高一級（只播車輛靠近）；說 "More alerts" → 恢復。

#### E. 語音發問（模式 B，Pro）

- 觸發：按一下耳掛按鈕，或按手機上的 **"Ask"**。  
- 收音：VAD 判斷說完，靜音 1.5–2 秒自動結束。  
- **簡單指令**（手機內建辨識，關鍵字比對，不上雲端）：

| 說法（中／英） | 動作 |
| :---- | :---- |
| 暫停／Pause | 暫停播報（危險警告除外） |
| 繼續／Resume | 恢復 |
| 少一點提醒／Fewer alerts | 提高門檻 |
| 我到家了／I'm home | 送出 `home_safe` 事件 |
| 停止分享／Stop sharing | 暫停 Family Connect |

- 其他問題 → `POST /ask`（語音檔＋最近 3 秒偵測 JSON），拿到文字 → `POST /tts` 播放。  
- 非 Pro 使用者 → 播 "This answer is part of Pro. Ask your family to turn it on."  
- 沒網路 → 用離線 TTS 回答可在本機處理的問題（招牌文字、最近偵測到的物件），其他播 "I need the internet to answer that."

#### F. 招牌朗讀

- 偵測到 sign 且框夠大時，裁切送 ML Kit OCR；長者問 "What does the sign say?" 時唸出最近一次結果。

#### G. Family Connect（長者這一側）

- 家人送出綁定請求後，耳掛／手機播："Your daughter Amy wants to see when you go out and get home. Is that OK?" → 長者說 "Yes" 才成立。  
- 首頁顯示 "Sharing with 2 family members"，旁邊 **"Pause sharing"**。

#### H. 設定

- 家裡地址（地圖選點，半徑預設 80 m）  
- 提醒多寡：Fewer / Normal / More  
- 文字大小：Large / Extra large  
- 語言：English / 繁體中文  
- 語速：Slow / Normal

### 4.3 家人端

1. **註冊／登入**：Email＋密碼（原型可先用 Firebase Auth）。  
2. **加長者為好友**：掃長者 App 上的 QR Code，或輸入 6 位邀請碼。  
3. **標記關係**：Son / Daughter / Spouse / Grandchild / Caregiver / Other。  
4. **等待同意**：顯示 "Waiting for Mom to agree"。  
5. **通知設定**：可個別開關「出門」「到達」「到家」「即時位置」。  
6. **外出紀錄**：時間軸列出最近 7 天的出門、到達、到家時間；開啟即時位置時，可看地圖（每 5 分鐘更新）。  
7. 收到「已暫停分享」通知時，時間軸顯示暫停區段，不顯示位置。

### 4.4 出門／到達／到家判斷

| 事件 | 判斷方式 | 推播文字（範例） |
| :---- | :---- | :---- |
| `leave_home` | 按 Start walk 後，離家裡地址 \> 100 m | "Mom left home at 10:32 AM" |
| `arrived` | 長者說的目的地：在家人或長者事先設定的常去地點清單中比對（如 market、clinic、park）；到該點 80 m 內停留 \> 2 分鐘。清單沒有的目的地 → 長者可說 "I'm here" | "Mom arrived at the market" |
| `home_safe` | 進入家裡地址範圍，或長者說 "I'm home"，或按耳掛按鈕兩下 | "Mom got home safely at 11:45 AM" |
| `sharing_paused` | 長者說 "Stop sharing" 或按 Pause sharing | "Mom paused sharing" |

- 沒有逾時未歸警報。  
- 定位權限：Android 需要 `ACCESS_BACKGROUND_LOCATION`；iOS 需要 "Always" 權限與說明文字。

---

## 5\. 耳掛（ESP32-S3）規格

### 5.1 硬體（原型）

- ESP32-S3 開發板＋OV2640/OV5640 相機模組  
- I2S 麥克風（INMP441）＋ I2S 擴大器（MAX98357A）＋開放式小喇叭  
- 一顆大按鈕（GPIO，有凸點）、震動馬達、鋰電池＋充電模組  
- 外殼 3D 列印（工設組員負責）

### 5.2 韌體介面（耳掛 IP 固定 `192.168.4.1`）

| 介面 | 說明 |
| :---- | :---- |
| `GET /status` | `{"id":"7F3A","battery":82,"fw":"0.1.0"}` |
| `GET /frame` | 回傳單張 JPEG（320×240 起跳，可調 640×480） |
| `POST /fps?value=2` | 手機通知耳掛切換 2 或 5 fps |
| `WS /audio/in` | 耳掛 → 手機：麥克風 PCM 16 kHz mono（按下按鈕後才傳） |
| `WS /audio/out` | 手機 → 耳掛：要播放的 PCM／MP3 |
| `WS /events` | 按鈕事件：`press`、`long_press`、`double_press` |

- 手機用輪詢 `/frame`（依 fps）取影像，原型最簡單；之後可改 MJPEG 串流。  
- 按鈕：單按＝發問、長按＝暫停／繼續、雙按＝我到家了。

### 5.3 手機同時連耳掛＋4G 上網

- Android：用 `WifiNetworkSpecifier` 取得的 `Network` 物件，只把耳掛的 HTTP/WebSocket 綁在這個 network（`network.openConnection` 或 `bindProcessToNetwork` 只在耳掛請求時使用）；其他請求走預設行動網路。  
- iOS：加入沒有網路的熱點後，系統會自動讓網路請求走行動網路；需實測確認。  
- 這一段需要寫 Capacitor 原生 plugin（`plugins/earpiece-connect`），請在階段 4 前先做技術驗證。

---

## 6\. 後端 API（FastAPI）

Base URL：`https://api.echosight.app/v1`（開發期 `http://localhost:8000/v1`） 驗證：`Authorization: Bearer <firebase_id_token>`

| Method | Path | 說明 |
| :---- | :---- | :---- |
| POST | `/ask` | multipart：`audio`（m4a/wav）＋ `detections`（JSON）＋ `lang`。回傳 `{ "text": "..." }`。非 Pro 回 402 |
| POST | `/tts` | `{ "text": "...", "lang": "zh-TW" }` → `audio/mpeg`；以 `sha1(text+lang)` 快取在 `cache/tts/` |
| POST | `/family/invite` | 長者產生邀請碼 `{ "code": "482913", "expires_at": ... }` |
| POST | `/family/accept` | 家人送出 `{ code, relationship }` → 建立 `pending` 連結並推播給長者 |
| POST | `/family/consent` | 長者回覆 `{ link_id, approved: true }` |
| POST | `/family/pause` | 長者暫停／恢復分享 |
| POST | `/trip/event` | `{ type, lat, lng, destination_label?, ts }` → 寫入 `trips` → 推播給所有 `approved` 且開啟該通知的家人 |
| GET | `/trip/timeline?elder_id=&days=7` | 家人查外出紀錄 |
| POST | `/device/register` | 存 FCM token |

### 6.1 `/ask` 的 Gemini 提示詞（初版）

```
You are EchoSight, a calm, warm walking companion for an older adult with low vision.
Reply in {lang}. Use at most 2 short sentences (under 25 words total).
Never give route directions. Never say it is definitely safe; say what you see.
If any vehicle is approaching, mention it first.
Current detections (last 3 seconds): {detections_json}
The user's question is in the attached audio.
```

### 6.2 資料表（SQLite）

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,            -- firebase uid
  role TEXT CHECK(role IN ('elder','family')) NOT NULL,
  display_name TEXT,
  lang TEXT DEFAULT 'en',
  plan TEXT DEFAULT 'free' CHECK(plan IN ('free','pro')),
  home_lat REAL, home_lng REAL, home_radius_m INTEGER DEFAULT 80,
  fcm_token TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE family_links (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  elder_id TEXT REFERENCES users(id),
  family_id TEXT REFERENCES users(id),
  relationship TEXT,
  status TEXT CHECK(status IN ('pending','approved','declined')) DEFAULT 'pending',
  notify_leave INTEGER DEFAULT 1,
  notify_arrive INTEGER DEFAULT 1,
  notify_home INTEGER DEFAULT 1,
  share_live_location INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(elder_id, family_id)
);

CREATE TABLE places (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  elder_id TEXT REFERENCES users(id),
  label TEXT,                      -- 'market', 'clinic'
  lat REAL, lng REAL, radius_m INTEGER DEFAULT 80
);

CREATE TABLE trips (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  elder_id TEXT REFERENCES users(id),
  type TEXT CHECK(type IN ('leave_home','arrived','home_safe','sharing_paused','sharing_resumed','location')),
  destination_label TEXT,
  lat REAL, lng REAL,
  ts TEXT NOT NULL
);

CREATE TABLE invites (
  code TEXT PRIMARY KEY,
  elder_id TEXT REFERENCES users(id),
  expires_at TEXT
);
```

- 位置資料只保留 30 天；`sharing_paused` 期間不寫入 `location`。  
- 後端**不接收、不儲存任何影像**。

---

## 7\. 專案結構

```
echosight/
├─ app/                         # Vue 3 + Capacitor
│  ├─ src/
│  │  ├─ views/
│  │  │  ├─ Welcome.vue           # 語言、身分選擇
│  │  │  ├─ elder/
│  │  │  │  ├─ ElderHome.vue      # 連線狀態 + Start walk
│  │  │  │  ├─ Walking.vue        # 走路中
│  │  │  │  ├─ PairEarpiece.vue
│  │  │  │  ├─ FamilyConsent.vue
│  │  │  │  └─ ElderSettings.vue
│  │  │  └─ family/
│  │  │     ├─ FamilyHome.vue     # 長輩列表 + 最新狀態
│  │  │     ├─ AddElder.vue       # 掃 QR / 輸入邀請碼
│  │  │     ├─ Timeline.vue
│  │  │     └─ FamilySettings.vue
│  │  ├─ services/
│  │  │  ├─ earpiece.ts           # /status /frame /fps, WebSocket
│  │  │  ├─ detector.ts           # YOLOv8n (onnxruntime-web)
│  │  │  ├─ priorityFilter.ts
│  │  │  ├─ alertPlayer.ts        # 預錄 MP3 + 打斷機制
│  │  │  ├─ voice.ts              # VAD、簡單指令、/ask、/tts
│  │  │  ├─ ocr.ts
│  │  │  ├─ trip.ts               # 地理圍欄、事件上報
│  │  │  └─ api.ts
│  │  ├─ stores/                  # Pinia：session, earpiece, walk, family
│  │  ├─ i18n/en.json, zh-TW.json
│  │  └─ assets/
│  ├─ public/
│  │  ├─ models/yolov8n.onnx
│  │  └─ alerts/en/*.mp3, zh-TW/*.mp3
│  └─ plugins/earpiece-connect/   # 原生：加入熱點、綁定網路
├─ server/                      # FastAPI
│  ├─ main.py
│  ├─ routers/ask.py, tts.py, family.py, trip.py, device.py
│  ├─ db.py, schema.sql
│  ├─ push.py                   # firebase-admin
│  └─ .env.example
├─ firmware/                    # ESP32-S3
│  └─ echosight_earpiece/
└─ docs/
   └─ EchoSight_App_Spec.md     # 本文件
```

### 7.1 環境變數（`server/.env.example`）

```
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3-flash
OPENAI_API_KEY=
OPENAI_TTS_MODEL=
OPENAI_TTS_VOICE=nova
FIREBASE_CREDENTIALS=./firebase-service-account.json
DATABASE_PATH=./echosight.db
```

> API key 不可 commit；`.env` 與 `firebase-service-account.json` 加進 `.gitignore`。

---

## 8\. UI 介面規範

- **英文為主**，可切換繁體中文；所有字串放在 i18n 檔，不寫死在元件裡。  
- **所有人都能用**：  
  - 每個按鈕都要有 `aria-label`，支援 iOS VoiceOver／Android TalkBack。  
  - 文字對比 ≥ 4.5:1（WCAG AA）。  
  - 不只靠顏色傳達資訊：紅色警告也要有文字與圖示。  
  - 跟隨系統字體放大。  
- **簡單易懂**：  
  - 每個畫面只有一個主要按鈕。  
  - 內文 ≥ 18 pt；按鈕 ≥ 60×60 px，彼此間距 ≥ 12 px。  
  - 用日常字彙，不用技術名詞（寫 "Connected"，不寫 "Wi-Fi AP linked"）。  
- **語音優先**：每個動作都能用說的完成，螢幕只是輔助。  
- 完成後截圖交給組長，整理成附加資料 PDF 的 UI 面板。

---

## 9\. 開發順序與驗收標準

| 階段 | 內容 | 驗收標準 |
| :---- | :---- | :---- |
| 1\. App 原型 | 所有畫面、i18n、假資料、路由 | 長者端與家人端可以走完全部畫面；TalkBack 能唸出每個按鈕 |
| 2\. 偵測＋模式 A | 先用**手機鏡頭**（胸前掛架）跑 YOLOv8n、Priority Filter、預錄音檔 | 中階 Android 每幀 \< 200 ms；偵測到發聲 \< 100 ms；同一物件 4 秒內不重複 |
| 3\. 模式 B | `/ask`、`/tts`、簡單指令、離線 TTS | 4G 下發問到開始播放 \< 1 秒（目標）；警告能打斷回答 |
| 4\. 耳掛 | 韌體、配對 plugin、影像與聲音改走耳掛 | 掃 QR 後 15 秒內連線；斷線 10 秒內提醒；同時能用 4G 打 API |
| 5\. Family Connect | 綁定、同意、地理圍欄、推播、時間軸 | 實機走完「出門 → 路上 → 到達 → 回家」，家人收到 3 則通知；暫停分享後不再推播位置 |

**Demo 必備（影片與 storyboard 用）**：20 秒實拍，偵測到機車就播警告、長者問一句話得到回答、家人手機跳出「到家了」。

---

## 10\. 隱私與安全

- 影像只在手機上處理，不上傳、不儲存。  
- 上傳到 Gemini 的只有偵測結果文字與長者的語音問題；使用付費 API（資料不會被拿去訓練模型）。  
- 家人追蹤必須經長者語音同意；長者可隨時暫停；暫停期間不記錄位置。  
- 位置紀錄保留 30 天後自動刪除。  
- App 首次開啟顯示簡短隱私說明（英文為主，可切中文）。

---

## 11\. 待確認事項

- [ ] Gemini 3 Flash 正式 API 模型名稱與音訊輸入格式（開發時以官方文件為準）。  
- [ ] OpenAI TTS 模型名稱與中文發音品質（必要時改用其他中文 TTS）。  
- [ ] `onnxruntime-web` 在 WebView 的實際速度；不夠快就提前做原生偵測 plugin。  
- [ ] iOS 連上無網路熱點時，是否穩定走行動網路（階段 4 前驗證）。  
- [ ] 常去地點清單由誰設定（家人端或長者端）。
