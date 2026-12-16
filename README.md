# 2026 天賦大師狂歡節抽獎查詢系統（birthday-party-lottery）

「2026 天賦大師狂歡節」活動用的中獎查詢網站。參加者輸入姓名就能查自己中了什麼獎、在哪個區域領獎；工作人員用儀表板看完整中獎名單，資料有變動時即時刷新。

- 線上網址：https://birthday-party-lottery.vercel.app

## 主要功能

**參加者**
- `/query` 中獎查詢：輸入姓名（上限 20 字），前綴比對（輸入「王小明」會同時查到「王小明1」「王小明2」），依姓名分組列出每人的所有獎品與領獎區域
- 首頁 `/` 直接導向 `/query`

**工作人員**
- `/dashboard` 抽獎儀表板：全部中獎紀錄表格，可搜尋、依獎品／區域篩選、欄位排序、分頁（每頁 10 筆）
- 透過 Supabase Realtime 監聽資料表變動即時更新，另每 30 秒自動重抓一次
- 注意：儀表板**沒有登入保護**，知道網址就能看到全部名單（待確認是否需要加密碼）

## 技術棧

- Next.js 16.0.7（App Router）、React 19.2.0、TypeScript 5、Tailwind CSS 4
- Supabase（`@supabase/supabase-js` ^2.86.2），只用 anon key

## 本機開發

```bash
npm install
# 建立 .env.local（本 repo 沒有 .env.example）
npm run dev
npm run build
npm run lint
```

環境變數（只列名稱）：

| 變數 | 用途 |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 專案網址 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key（前端與 API route 共用） |

## 資料庫／部署

- 只用一張表 `birthdayparty_prize_tickets`：`ticket_no`、`prize_name`、`prize_area`（另有 `id`）。
  - **`ticket_no` 欄位實際存的是「中獎者姓名」**，沿用舊欄位名是為了不必同時改試算表同步腳本與資料表結構。
- 資料由試算表同步進資料表；同步腳本不在本 repo（位置待確認）。
- anon key 需要對這張表有 SELECT 權限，儀表板的即時更新需要在 Supabase 對此表開啟 Realtime；RLS 設定 repo 內沒有記錄（待確認）。
- 查詢 API：`POST /api/query`，body `{ "name": "..." }`，伺服器端以 `ilike` 前綴比對並跳脫 `%`、`_`。
- 部署在 Vercel（上方網址）。`.github/workflows/nextjs.yml` 是 GitHub Pages 範本 workflow，本專案有 API route 與動態頁面，靜態輸出應不適用（是否仍在跑、可否移除待確認）。

## 相關文件

- 本 repo 沒有其他文件；程式重點在 `app/api/query/route.ts`（查詢邏輯）與 `app/dashboard/DashboardClient.tsx`（儀表板）。
