# 種蘋果樹的每日簽到網站 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 做出一個手機優先、資料只存在瀏覽器的每日簽到網站：每天準時澆水，蘋果樹從窗台盆栽長到院子採果；錯過會枯萎、死亡。

**Architecture:** 所有規則（日期、最晚時間、成長、枯萎死亡、簽到、統計）都寫成 `src/domain/` 底下不依賴 React 的純函式，`now: Date` 一律由呼叫端傳入，用 Vitest 測試。資料透過 `src/storage/` 的 repo 介面讀寫 localStorage；`src/ui/` 只負責畫面和串接，不寫 render 測試。用 GitHub Actions 部署到 GitHub Pages。

**Tech Stack:** Vite（`react-ts` 範本）、React、TypeScript、Vitest、date-fns、zod、@resvg/resvg-js（只用來產生圖示）、npm。

**Spec:** `docs/superpowers/specs/2026-12-02-plant-checkin-design.md`（mockup 在同層 `mockups/`）。執行前兩份都要讀。

## Global Constraints

- 專案根目錄：`plant-checkin`，獨立 git repo，主分支 `main`。用 npm，不用 yarn。
- 畫面上的文字一律繁體中文，照 spec 的字句寫（例如「💧 澆水簽到」「今天錯過了，明天 10:00 前再來」「小蘋果 #N 枯萎了…」「重新種一顆種子」「已經 3 天沒澆水了」）。
- 配色：背景漸層 `#fff4e3` → `#fde8cf`、主色 `#e07a4f`、按鈕陰影 `#b85a33`、文字 `#5b3a29`、木頭色 `#c99a74`，定義成 `src/ui/theme.css` 的 CSS 變數。
- 手機優先，內容寬度上限 480px、置中。
- 時間一律用裝置當地時間，日期運算用 date-fns；簽到時間戳用 `formatISO(now)`（含時區偏移）。測試指令固定 `TZ=Asia/Taipei`。
- localStorage key 一律以 `plant-checkin:` 開頭。
- 不送出任何網路請求帶使用者資料，不加分析工具。
- Vite `base` 是 `/plant-checkin/`，網址 `<帳號>.github.io/plant-checkin` 上線後不改。
- 寫 TS/React 時套用 `personal-coding-style` skill。
- 測試政策照 `frontend-rendering-tdd-exception` skill：純邏輯照 TDD；元件、頁面、回傳 JSX 的函式**不寫** render 測試，有條件判斷就抽成純函式另外測。
- 每個 commit 訊息結尾加一行 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`。
- 會影響外部的動作（建立 GitHub repo、push、開 Pages）一律先停下來問使用者。

## Review Focus

1. **好幾天沒打開網站**：打開時樹要被判定死亡，死亡時間記在第 5 天錯過的那個時間點，不是打開的那一刻；月曆在那天標「死掉」，之後到重種之前的日子不標「錯過」。→ Task 5、Task 7 的測試。
2. **今天改了最晚時間，隔天才打開**：昨天要用舊的時間判斷，今天才用新的。→ Task 3 的測試。
3. **localStorage 內容壞掉，或匯入的檔案不對**：不能覆蓋或清掉現有資料，要顯示原因。→ Task 8 的測試。
4. **兩個分頁同時開著（例如 Safari 和主畫面版、或兩個 tab）**：用舊資料再簽一次到，不能多出第二筆簽到。→ Task 6 測試 domain 拒絕重複簽到；Task 10 的 hook 每次寫入前先重新讀取。
5. **頁面開著跨過最晚時間或午夜**：按鈕要自己變成「錯過」或新的一天，不用重新整理。→ Task 10 的 hook 定時更新 `now`；Task 11 的手動驗證步驟。

---

## File Structure

```
src/
  domain/
    types.ts          資料型別
    dates.ts          DayKey 與日期工具
    deadline.ts       最晚時間：查詢、判斷準時、排程修改
    growth.ts         成長階段表
    treeHealth.ts     目前的樹、累積天數、連續錯過、健康狀態、結算死亡
    checkIn.ts        按鈕狀態、簽到、重種、建立初始資料
    stats.ts          連續天數、月曆每日狀態、統計
    decorations.ts    裝飾解鎖
  storage/
    repo.ts           AppDataRepo 介面與 localStorage 實作
    backup.ts         zod schema、匯出、匯入驗證
    persist.ts        申請持久儲存
  platform/
    installGuide.ts   是否要顯示 iOS 加到主畫面引導
    screen.ts         決定要顯示哪個畫面
    labels.ts         問候語、日期文字
  state/
    useAppData.ts     React hook：載入、定時更新 now、各種動作
  ui/
    theme.css, App.tsx, TabBar.tsx
    onboarding/InstallGuide.tsx, onboarding/FirstSetup.tsx
    home/HomeLayout.tsx, home/DeadPanel.tsx          （Task 2 設計稿）
    home/HomePage.tsx, home/buttonView.ts, home/Celebration.tsx
    scenes/WindowsillScene.tsx, scenes/YardScene.tsx, scenes/AppleTree.tsx   （Task 2 設計稿）
    yard/YardPage.tsx, calendar/CalendarPage.tsx, settings/SettingsPage.tsx
  dev/
    Gallery.tsx       設計稿圖鑑頁（只在開發模式）
  test/
    time.ts           測試用的當地時間 helper
    fixtures.ts       測試資料建構
public/
  icon.svg, icon-192.png, icon-512.png, apple-touch-icon.png, manifest.webmanifest
scripts/make-icons.mjs
.github/workflows/deploy.yml
```

---

### Task 1: 建立專案、型別、日期工具

**Files:**
- Create: 專案骨架（`npm create vite@latest . -- --template react-ts`）、`.gitignore`
- Create: `src/domain/types.ts`, `src/domain/dates.ts`, `src/test/time.ts`, `src/test/fixtures.ts`
- Test: `src/domain/dates.test.ts`

**Interfaces:**
- Produces:

```ts
// src/domain/types.ts
export type DayKey = string; // 當地日期 'yyyy-MM-dd'
export type DeadlineChange = { time: string /* 'HH:mm' */; effectiveFrom: DayKey };
export type CheckIn = { id: string; at: string /* formatISO，含偏移 */; treeId: string };
export type TreeStatus = 'growing' | 'harvested' | 'dead';
export type Tree = {
  id: string; number: number; species: 'apple'; plantedAt: string;
  status: TreeStatus; harvestedAt?: string; diedAt?: string;
};
export type AppData = {
  schemaVersion: 1;
  deadlineChanges: DeadlineChange[]; // 依 effectiveFrom 由舊到新
  checkIns: CheckIn[];               // 依時間由舊到新
  trees: Tree[];                     // 依 number 由小到大；最後一棵是「目前的樹」（growing 或等待重種的 dead）
};
```

- `toDayKey(date: Date): DayKey`、`addDays(day: DayKey, n: number): DayKey`、`dayStart(day: DayKey): Date`（當地 00:00）
- 測試 helper：`local(s: string): Date`（解析 `'yyyy-MM-dd HH:mm:ss'` 為當地時間）
- 測試 fixture：`makeData(opts?: { deadline?: string; deadlineFrom?: DayKey; plantedAt?: string; checkIns?: string[] }): AppData`。預設 `deadline '10:00'`、`deadlineFrom '2026-12-01'`、`plantedAt '2026-12-01 08:00:00'`；產生一棵 `id 't1'`、`number 1`、`growing` 的樹；`checkIns` 是 `'yyyy-MM-dd HH:mm:ss'` 字串，轉成 `treeId 't1'` 的簽到。
- 測試 fixture：`dailyCheckIns(from: DayKey, count: number, time = '09:00:00'): string[]`，從 `from` 起連續 `count` 天、每天同一時間的簽到字串。

- [ ] **Step 1: 建立專案**

在 `plant-checkin` 執行 `git init -b main`，再用 `react-ts` 範本建立 Vite 專案（保留已有的 `docs/`）。安裝 `date-fns zod`，devDependencies 加 `vitest`。`package.json` scripts 加 `"test": "TZ=Asia/Taipei vitest run"`。刪掉範本的示範內容（`App.css`、logo、計數器）。

- [ ] **Step 2: 寫失敗的測試** `src/domain/dates.test.ts`

```ts
expect(toDayKey(local('2026-12-02 00:00:00'))).toBe('2026-12-02');
expect(toDayKey(local('2026-12-02 23:59:59'))).toBe('2026-12-02');
expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
expect(dayStart('2026-12-02').getTime()).toBe(local('2026-12-02 00:00:00').getTime());
```

- [ ] **Step 3: 跑測試確認失敗**

Run: `npm test -- src/domain/dates.test.ts`
Expected: FAIL，找不到 `toDayKey`

- [ ] **Step 4: 實作 `types.ts`、`dates.ts`、`test/time.ts`、`test/fixtures.ts`**

日期用 date-fns 的 `format` / `parse` / `addDays`。

- [ ] **Step 5: 跑測試和 build**

Run: `npm test && npm run build`
Expected: 測試 PASS，build 成功

- [ ] **Step 6: Commit**（包含 `docs/` 裡的 spec、mockup 和這份計畫）

```bash
git add -A
git commit -m "chore: scaffold vite react app with domain types and date helpers"
```

---

### Task 2: 插畫與畫面設計稿

先把畫面畫出來給使用者看，規則之後再接。這個 task 的元件只吃 props，不碰 domain 邏輯；Task 11 再用真實資料把它們串起來。

**Files:**
- Modify: `src/domain/types.ts`（加三個型別）、`src/main.tsx`（開發模式下網址帶 `?gallery` 就顯示圖鑑）
- Create: `src/ui/theme.css`、`src/ui/scenes/AppleTree.tsx`、`src/ui/scenes/WindowsillScene.tsx`、`src/ui/scenes/YardScene.tsx`、`src/ui/home/HomeLayout.tsx`、`src/ui/home/DeadPanel.tsx`、`src/ui/TabBar.tsx`、`src/dev/Gallery.tsx`

**Interfaces:**
- Produces（`src/domain/types.ts`；之後 Task 4、5、7 從這裡 import，不再自己定義）:

```ts
export type StageId = 'seed' | 'sprout' | 'seedling' | 'sapling' | 'young' | 'grown' | 'blossom' | 'fruit' | 'harvest';
export type Health = 'healthy' | 'wilting' | 'severe' | 'dead';
export type DecorationId = 'stringLights' | 'books' | 'vase' | 'swing' | 'birdhouse' | 'picnicMat' | 'yardLights';
```

- Produces（元件，props 全部必填，除非標了 `?`）:
  - `AppleTree({ stage: StageId; health: Health; size: 'pot' | 'yard' | 'small' })`：`pot` 是窗台上的盆栽（含陶盆），`yard` 是院子正中間的大樹，`small` 是院子後排已採果的樹
  - `WindowsillScene({ stage: StageId; health: Health; decorations: DecorationId[] })`
  - `YardScene({ current: { stage: StageId; health: Health } | null; harvestedCount: number; decorations: DecorationId[] })`
  - `export type ButtonView = { label: string; disabled: boolean; variant: 'primary' | 'done' | 'muted'; note?: string }`
  - `HomeLayout({ greeting: string; dateLabel: string; title: string; warning?: string; scene: ReactNode; statusLine: string; button: ButtonView; onButton(): void })`
  - `DeadPanel({ treeName: string })`：只畫枯萎的盆栽和文字，「重新種一顆種子」由 `HomeLayout` 的主按鈕負責，避免兩顆按鈕
  - `export type Tab = 'home' | 'yard' | 'calendar' | 'settings'`；`TabBar({ active: Tab; onChange(tab: Tab): void })`

規格：
- 風格照 `mockups/visual-style.html` A 和 `mockups/yard-layout.html` 第 1 張：扁平 SVG、圓潤、細描邊或無描邊，配色用 `theme.css` 的變數。
- **樹的 9 個階段**要一眼分得出來：種子（土裡一點小芽尖）→ 發芽（兩片子葉）→ 小苗 → 樹苗（細樹幹、幾片葉）→ 小樹 → 長大（茂密樹冠）→ 開花（粉白小花）→ 結果（紅蘋果）→ 採果（蘋果最多、旁邊一個裝滿蘋果的籃子）。前 4 個階段在陶盆裡，後 5 個種在地上。
- **枯萎**：wilting 葉子偏黃、微微下垂；severe 更黃、更垂、掉幾片葉子。dead 不畫樹，由 `DeadPanel` 取代場景。
- **窗台場景**：窗戶、陽光、木頭窗台、陶盆；裝飾 `stringLights`（窗上的串燈）、`books`（窗台上一疊書）、`vase`（小花瓶）有解鎖才畫。
- **院子場景**：天空、遠方小山丘、草地（不畫圍籬）；樹幹底部有根、插進一小堆土裡，不能像放在草地上；目前這棵在正中間最大；`harvestedCount` 棵已採果的樹在後排縮小排開（超過 5 棵時往兩側延伸，Task 12 的院子分頁再做捲動）；裝飾 `swing`、`birdhouse`、`picnicMat`、`yardLights` 有解鎖才畫。
- **HomeLayout**：版面照 spec 5.2；`button.variant` 是 `primary` 用主色和實色陰影，`done` 用淡主色、打勾，`muted` 用灰色；`note` 顯示在按鈕下方；`warning` 顯示在最上方的一條淡黃提醒。
- **DeadPanel**：灰褐色調的空盆、枯枝、落葉，文字「{treeName} 枯萎了…」。
- **TabBar**：🏠 首頁、🌳 院子、📅 月曆、⚙️ 設定，作用中的分頁用主色。
- **圖鑑頁**（`src/dev/Gallery.tsx`，只在 `npm run dev` 時能開）分區列出：
  1. 9 個階段的樹（healthy），各標上階段名稱
  2. 小苗（盆栽）和開花（院子）各自的 healthy / wilting / severe
  3. 窗台場景：沒有裝飾、三種裝飾全解鎖
  4. 院子場景：0 棵、1 棵、6 棵已採果；裝飾全解鎖
  5. 首頁完整畫面（手機寬 375px 的框），五種情況：可以簽到、已簽到、錯過、枯萎中（帶 warning）、死掉（場景換成 `DeadPanel`）；外加一張院子階段的首頁

這些元件不寫單元測試（Global Constraints 的測試政策）；靠 build 和使用者看圖鑑驗收。

- [ ] **Step 1: 加型別、theme.css、元件和圖鑑頁**
- [ ] **Step 2: 型別檢查和 build**

Run: `npm test && npm run build`
Expected: 測試 PASS，build 成功

- [ ] **Step 3: 在瀏覽器看圖鑑**

`npm run dev`，用內建瀏覽器開 `http://localhost:5173/plant-checkin/?gallery`，每一區截圖。自己先檢查：各階段分得出來、枯萎看得出差別、文字沒有被截斷、手機寬度下沒有橫向捲動。

- [ ] **Step 4: Commit**

```bash
git add src/domain/types.ts src/main.tsx src/ui src/dev
git commit -m "feat: add apple tree illustrations, scenes and design gallery"
```

- [ ] **Step 5: 截圖交給使用者看，依回饋調整**

這一步要等使用者看過、說可以了，才繼續 Task 3。調整的內容另外 commit。

---

### Task 3: 最晚澆水時間

**Files:**
- Create: `src/domain/deadline.ts`
- Test: `src/domain/deadline.test.ts`

**Interfaces:**
- Consumes: Task 1 的型別、`toDayKey`、`addDays`、`dayStart`
- Produces:
  - `isValidTime(time: string): boolean`：`'HH:mm'`，00:00–23:59
  - `deadlineTimeFor(changes: DeadlineChange[], day: DayKey): string`：取 `effectiveFrom <= day` 的最後一筆；沒有任何一筆就丟錯
  - `deadlineEnd(changes: DeadlineChange[], day: DayKey): Date`：當天 `HH:mm` 再加 1 分鐘（不含這個時間點）
  - `isOnTime(at: Date, changes: DeadlineChange[]): boolean`：`at < deadlineEnd(changes, toDayKey(at))`
  - `scheduleDeadlineChange(changes: DeadlineChange[], time: string, now: Date): DeadlineChange[]`：生效日是明天；刪掉所有 `effectiveFrom >= 明天` 的舊排程再加上新的

- [ ] **Step 1: 寫失敗的測試**

```ts
const changes = [{ time: '10:00', effectiveFrom: '2026-12-01' }];
expect(isOnTime(local('2026-12-02 00:00:00'), changes)).toBe(true);
expect(isOnTime(local('2026-12-02 10:00:59'), changes)).toBe(true);
expect(isOnTime(local('2026-12-02 10:01:00'), changes)).toBe(false);
expect(deadlineEnd(changes, '2026-12-02').getTime()).toBe(local('2026-12-02 10:01:00').getTime());
expect(() => deadlineTimeFor(changes, '2026-11-30')).toThrow();

// 今天改時間，隔天才生效（Review Focus 2）
const next = scheduleDeadlineChange(changes, '12:00', local('2026-12-02 09:59:00'));
expect(next).toEqual([...changes, { time: '12:00', effectiveFrom: '2026-12-03' }]);
expect(deadlineTimeFor(next, '2026-12-02')).toBe('10:00');
expect(deadlineTimeFor(next, '2026-12-03')).toBe('12:00');
expect(isOnTime(local('2026-12-02 11:00:00'), next)).toBe(false);

// 同一天再改一次，取代前一個排程
const again = scheduleDeadlineChange(next, '08:00', local('2026-12-02 20:00:00'));
expect(again).toEqual([...changes, { time: '08:00', effectiveFrom: '2026-12-03' }]);

expect(isValidTime('23:59')).toBe(true);
expect(isValidTime('24:00')).toBe(false);
expect(isValidTime('9:00')).toBe(false);
```

- [ ] **Step 2: 跑測試確認失敗**

Run: `npm test -- src/domain/deadline.test.ts`
Expected: FAIL

- [ ] **Step 3: 實作 `deadline.ts`**

- [ ] **Step 4: 跑測試確認通過**

Run: `npm test -- src/domain/deadline.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/domain/deadline.ts src/domain/deadline.test.ts
git commit -m "feat: add watering deadline rules"
```

---

### Task 4: 成長階段

**Files:**
- Create: `src/domain/growth.ts`
- Test: `src/domain/growth.test.ts`

**Interfaces:**
- Produces:

```ts
// StageId 從 types.ts（Task 2）匯入
export type Stage = { id: StageId; minDays: number; label: string; location: 'pot' | 'yard' };
export const STAGES: Stage[];   // 依 minDays 由小到大
export const TRANSPLANT_DAYS = 21;
export const HARVEST_DAYS = 60;
export function stageForDays(days: number): Stage;
```

STAGES 的值（spec 5.4）：seed 0 種子 pot、sprout 3 發芽 pot、seedling 7 小苗 pot、sapling 14 樹苗 pot、young 21 小樹 yard、grown 30 長大 yard、blossom 40 開花 yard、fruit 50 結果 yard、harvest 60 採果 yard。

- [ ] **Step 1: 寫失敗的測試**

```ts
expect(stageForDays(0).id).toBe('seed');
expect(stageForDays(2).id).toBe('seed');
expect(stageForDays(3).id).toBe('sprout');
expect(stageForDays(20)).toMatchObject({ id: 'sapling', location: 'pot' });
expect(stageForDays(21)).toMatchObject({ id: 'young', location: 'yard', label: '小樹' });
expect(stageForDays(59).id).toBe('fruit');
expect(stageForDays(60).id).toBe('harvest');
```

- [ ] **Step 2: 跑測試確認失敗** — Run: `npm test -- src/domain/growth.test.ts`，Expected: FAIL
- [ ] **Step 3: 實作 `growth.ts`**
- [ ] **Step 4: 跑測試確認通過** — Expected: PASS
- [ ] **Step 5: Commit** — `git commit -m "feat: add apple tree growth stages"`

---

### Task 5: 樹的健康、枯萎與死亡

**Files:**
- Create: `src/domain/treeHealth.ts`
- Test: `src/domain/treeHealth.test.ts`

**Interfaces:**
- Consumes: Task 1–4
- Produces:
  - `currentTree(data: AppData): Tree`：`trees` 的最後一棵
  - `cumulativeDays(data: AppData, treeId: string): number`：這棵樹的簽到筆數
  - `hasCheckInOn(data: AppData, day: DayKey): boolean`
  - `firstCountedDay(data: AppData, tree: Tree): DayKey`：種下那天如果「種下時已經超時」或「那天已經有簽到（例如採果當天）」，就是隔天；否則是種下那天
  - `missedStreak(data: AppData, now: Date): number`：目前這棵樹的連續錯過天數。今天有簽到就是 0；否則從「最後一個已經截止的日子」（今天已超時就是今天，不然是昨天）往回數沒簽到的日子，遇到有簽到的日子或早於 `firstCountedDay` 就停
  - `healthFor(streak: number): Health`（`Health` 從 types.ts 匯入）：0–2 healthy、3 wilting、4 severe、≥5 dead
  - `export const WILT_DAYS = 3, DEATH_DAYS = 5`
  - `settleTrees(data: AppData, now: Date): AppData`：目前的樹是 growing 而且連續錯過 ≥5 天，就改成 dead，`diedAt = formatISO(deadlineEnd(第 5 個錯過的日子))`；沒有變化時回傳同一個物件（`===`）

- [ ] **Step 1: 寫失敗的測試**

```ts
// 12/01 08:00 種下，最晚 10:00，都沒簽到
const d = makeData();
expect(missedStreak(d, local('2026-12-03 10:01:00'))).toBe(3);
expect(healthFor(3)).toBe('wilting');
expect(missedStreak(d, local('2026-12-04 09:00:00'))).toBe(3);   // 今天還沒截止
expect(healthFor(4)).toBe('severe');

// 枯萎中簽到一次就歸零
const revived = makeData({ checkIns: ['2026-12-04 09:00:00'] });
expect(missedStreak(revived, local('2026-12-04 09:00:01'))).toBe(0);
expect(missedStreak(revived, local('2026-12-05 12:00:00'))).toBe(1);

// 第 5 天截止那一刻死亡
const dead = settleTrees(d, local('2026-12-05 10:01:00'));
expect(currentTree(dead)).toMatchObject({ status: 'dead', diedAt: '2026-12-05T10:01:00+08:00' });
expect(settleTrees(d, local('2026-12-05 10:00:59'))).toBe(d);

// 十天沒開：死亡時間仍是第 5 天（Review Focus 1）
expect(currentTree(settleTrees(d, local('2026-12-11 12:00:00'))).diedAt).toBe('2026-12-05T10:01:00+08:00');
// 已經結算過的資料再結算一次不變
const settled = settleTrees(d, local('2026-12-11 12:00:00'));
expect(settleTrees(settled, local('2026-12-12 12:00:00'))).toBe(settled);

// 超時後才種下：從隔天開始算
const late = makeData({ plantedAt: '2026-12-01 11:00:00' });
expect(firstCountedDay(late, currentTree(late))).toBe('2026-12-02');
expect(missedStreak(late, local('2026-12-02 10:01:00'))).toBe(1);

// 種下當天已經有簽到（採果當天種下的新樹）：從隔天開始算
const harvestDay = makeData({ plantedAt: '2026-12-01 09:00:00', checkIns: ['2026-12-01 09:00:00'] });
// 讓這筆簽到屬於另一棵樹，fixture 之外手動改 treeId
harvestDay.checkIns[0].treeId = 'old';
expect(firstCountedDay(harvestDay, currentTree(harvestDay))).toBe('2026-12-02');
expect(cumulativeDays(harvestDay, 't1')).toBe(0);
```

- [ ] **Step 2: 跑測試確認失敗** — Run: `npm test -- src/domain/treeHealth.test.ts`，Expected: FAIL
- [ ] **Step 3: 實作 `treeHealth.ts`**

往回數日子時，每一天都用 `deadlineEnd(data.deadlineChanges, day)` 判斷，不能用今天的設定套舊日子。

- [ ] **Step 4: 跑測試確認通過** — Expected: PASS
- [ ] **Step 5: Commit** — `git commit -m "feat: compute tree health, wilting and death"`

---

### Task 6: 簽到、按鈕狀態、重種

**Files:**
- Create: `src/domain/checkIn.ts`
- Test: `src/domain/checkIn.test.ts`

**Interfaces:**
- Consumes: Task 1–5
- Produces:

```ts
export type ButtonState =
  | { kind: 'ready'; deadline: string }       // 今天的最晚時間 'HH:mm'
  | { kind: 'done'; at: Date }
  | { kind: 'missed'; nextDeadline: string }  // 明天的最晚時間
  | { kind: 'dead' };
export type CheckInEvent =
  | { type: 'stageUp'; stage: StageId }
  | { type: 'transplant' }
  | { type: 'harvest'; treeNumber: number };

export function createInitialData(deadline: string, now: Date, newId?: () => string): AppData;
// deadlineChanges = [{ time: deadline, effectiveFrom: 今天 }]，第 1 棵樹 plantedAt = now
export function buttonState(data: AppData, now: Date): ButtonState;   // 傳入前已經 settleTrees
export function performCheckIn(data: AppData, now: Date, newId?: () => string): { data: AppData; events: CheckInEvent[] };
// buttonState 不是 ready 就丟錯
export function replant(data: AppData, now: Date, newId?: () => string): AppData;
// 目前的樹不是 dead 就丟錯；新樹 number = 前一棵 + 1
```

`newId` 預設 `crypto.randomUUID`。`performCheckIn` 先用它產生簽到的 id；採果時再呼叫一次，產生新樹的 id。

- [ ] **Step 1: 寫失敗的測試**

```ts
const d = makeData();
expect(buttonState(d, local('2026-12-01 09:00:00'))).toEqual({ kind: 'ready', deadline: '10:00' });
expect(buttonState(d, local('2026-12-01 10:01:00'))).toEqual({ kind: 'missed', nextDeadline: '10:00' });

const { data: d1, events } = performCheckIn(d, local('2026-12-01 08:42:00'), () => 'c1');
expect(d1.checkIns.at(-1)).toEqual({ id: 'c1', at: '2026-12-01T08:42:00+08:00', treeId: 't1' });
expect(events).toEqual([]);
expect(buttonState(d1, local('2026-12-01 09:00:00'))).toEqual({ kind: 'done', at: local('2026-12-01 08:42:00') });

// 同一天不能簽第二次，包括拿舊資料的另一個分頁（Review Focus 4）
expect(() => performCheckIn(d1, local('2026-12-01 09:30:00'))).toThrow();
expect(() => performCheckIn(d, local('2026-12-01 10:01:00'))).toThrow();

// 第 3 天升級成發芽
const two = makeData({ checkIns: ['2026-12-01 09:00:00', '2026-12-02 09:00:00'] });
expect(performCheckIn(two, local('2026-12-03 09:00:00')).events).toEqual([{ type: 'stageUp', stage: 'sprout' }]);

// 第 21 天：升級 + 移植
const twenty = makeData({ checkIns: dailyCheckIns('2026-12-01', 20) });
expect(performCheckIn(twenty, local('2026-12-21 09:00:00')).events)
  .toEqual([{ type: 'stageUp', stage: 'young' }, { type: 'transplant' }]);

// 第 60 天：採果，這棵存進院子，同時種下第 2 棵
const fiftyNine = makeData({ checkIns: dailyCheckIns('2026-12-01', 59) });
const ids = ['c60', 't2'];
const h = performCheckIn(fiftyNine, local('2027-01-29 09:00:00'), () => ids.shift()!);
expect(h.events).toEqual([{ type: 'harvest', treeNumber: 1 }]);
expect(h.data.trees[0]).toMatchObject({ status: 'harvested', harvestedAt: '2027-01-29T09:00:00+08:00' });
expect(h.data.trees[1]).toMatchObject({ id: 't2', number: 2, status: 'growing', plantedAt: '2027-01-29T09:00:00+08:00' });
expect(buttonState(h.data, local('2027-01-29 09:00:01')).kind).toBe('done');

// 死掉之後才能重種
const dead = settleTrees(makeData(), local('2026-12-05 10:01:00'));
expect(buttonState(dead, local('2026-12-05 11:00:00'))).toEqual({ kind: 'dead' });
const re = replant(dead, local('2026-12-05 11:00:00'), () => 't2');
expect(currentTree(re)).toMatchObject({ id: 't2', number: 2, status: 'growing' });
expect(() => replant(makeData(), local('2026-12-01 09:00:00'))).toThrow();
```

- [ ] **Step 2: 跑測試確認失敗** — Run: `npm test -- src/domain/checkIn.test.ts`，Expected: FAIL
- [ ] **Step 3: 實作 `checkIn.ts`**
- [ ] **Step 4: 跑測試確認通過** — Expected: PASS
- [ ] **Step 5: Commit** — `git commit -m "feat: add check-in, harvest and replant rules"`

---

### Task 7: 連續天數、月曆、統計、裝飾解鎖

**Files:**
- Create: `src/domain/stats.ts`, `src/domain/decorations.ts`
- Test: `src/domain/stats.test.ts`, `src/domain/decorations.test.ts`

**Interfaces:**
- Consumes: Task 1–6
- Produces:
  - `currentStreak(data: AppData, now: Date): number`：跨樹計算。今天有簽到就從今天往回數，否則從昨天往回數連續有簽到的日子
  - `longestStreak(data: AppData): number`
  - `export type DayStatus = 'onTime' | 'missed' | 'died' | 'none'`
  - `dayStatus(data: AppData, day: DayKey, now: Date): DayStatus`：有樹在那天死亡 → `died`；那天有簽到 → `onTime`；那天已截止、落在某棵樹「從 `firstCountedDay` 到結束（採果或死亡）」的範圍內、而且沒簽到 → `missed`；其他（未來、還沒截止的今天、死亡後到重種前、第一棵樹之前）→ `none`
  - `summary(data: AppData): { totalCheckIns: number; longestStreak: number; harvestedCount: number }`
  - `DecorationId` 從 types.ts 匯入
  - `unlockedDecorations(data: AppData): DecorationId[]`：用「所有樹裡最高的累積天數」`best` 和採果棵數 `n` 判斷：`stringLights` best≥3、`books` best≥7、`vase` best≥14、`swing` best≥30、`birdhouse` best≥40、`picnicMat` n≥1、`yardLights` n≥3。解鎖後不會因為樹死掉或換新樹而消失

- [ ] **Step 1: 寫失敗的測試**

```ts
const d = makeData({ checkIns: ['2026-12-01 09:00:00', '2026-12-02 09:00:00', '2026-12-04 09:00:00'] });
expect(currentStreak(d, local('2026-12-04 12:00:00'))).toBe(1);
expect(currentStreak(d, local('2026-12-05 08:00:00'))).toBe(1);   // 今天還沒簽，從昨天數
expect(currentStreak(d, local('2026-12-06 08:00:00'))).toBe(0);
expect(longestStreak(d)).toBe(2);

expect(dayStatus(d, '2026-12-01', local('2026-12-05 12:00:00'))).toBe('onTime');
expect(dayStatus(d, '2026-12-03', local('2026-12-05 12:00:00'))).toBe('missed');
expect(dayStatus(d, '2026-12-05', local('2026-12-05 09:00:00'))).toBe('none');
expect(dayStatus(d, '2026-11-30', local('2026-12-05 12:00:00'))).toBe('none');

// 十天沒開（Review Focus 1）
const dead = settleTrees(makeData(), local('2026-12-11 12:00:00'));
expect(dayStatus(dead, '2026-12-04', local('2026-12-11 12:00:00'))).toBe('missed');
expect(dayStatus(dead, '2026-12-05', local('2026-12-11 12:00:00'))).toBe('died');
expect(dayStatus(dead, '2026-12-08', local('2026-12-11 12:00:00'))).toBe('none');

// 採果換樹不打斷連續天數
const afterHarvest = performCheckIn(makeData({ checkIns: dailyCheckIns('2026-12-01', 59) }), local('2027-01-29 09:00:00')).data;
expect(currentStreak(afterHarvest, local('2027-01-29 12:00:00'))).toBe(60);
expect(summary(afterHarvest)).toEqual({ totalCheckIns: 60, longestStreak: 60, harvestedCount: 1 });

// 裝飾
const twentyOneDays = makeData({ checkIns: dailyCheckIns('2026-12-01', 21) });
expect(unlockedDecorations(makeData())).toEqual([]);
expect(unlockedDecorations(twentyOneDays)).toEqual(['stringLights', 'books', 'vase']);
// 第 1 棵採果後、第 2 棵還是種子：窗台和院子的裝飾都還在
expect(unlockedDecorations(afterHarvest)).toEqual(['stringLights', 'books', 'vase', 'swing', 'birdhouse', 'picnicMat']);
```

- [ ] **Step 2: 跑測試確認失敗** — Expected: FAIL
- [ ] **Step 3: 實作 `stats.ts`、`decorations.ts`**
- [ ] **Step 4: 跑測試確認通過** — Expected: PASS
- [ ] **Step 5: Commit** — `git commit -m "feat: add streaks, calendar status, stats and decorations"`

---

### Task 8: 儲存、備份、持久儲存

**Files:**
- Create: `src/storage/backup.ts`, `src/storage/repo.ts`, `src/storage/persist.ts`
- Test: `src/storage/backup.test.ts`, `src/storage/repo.test.ts`, `src/storage/persist.test.ts`

**Interfaces:**
- Consumes: Task 1 型別
- Produces:

```ts
// backup.ts
export const AppDataSchema: z.ZodType<AppData>;
export function exportBackup(data: AppData): string;               // JSON.stringify(data, null, 2)
export function backupFileName(now: Date): string;                  // 'plant-checkin-backup-2026-12-02.json'
export type ParseResult = { ok: true; data: AppData } | { ok: false; reason: string };
export function parseBackup(text: string): ParseResult;
// reason：不是 JSON → '這不是有效的備份檔'；schemaVersion 不是 1 → '這個備份檔來自不相容的版本'；欄位不對 → '備份檔內容不完整或已損壞'

// repo.ts
export const STORAGE_KEY = 'plant-checkin:data';
export type LoadResult = { status: 'empty' } | { status: 'ok'; data: AppData } | { status: 'corrupt'; raw: string };
export interface AppDataRepo { load(): LoadResult; save(data: AppData): void }
export function createLocalStorageRepo(storage: Storage): AppDataRepo;

// persist.ts
export function requestPersistentStorage(nav: Pick<Navigator, 'storage'> | undefined): Promise<boolean>;
// 沒有 API 或丟錯都回傳 false，不往外丟
```

- [ ] **Step 1: 寫失敗的測試**

```ts
// backup
const d = makeData({ checkIns: ['2026-12-01 09:00:00'] });
expect(parseBackup(exportBackup(d))).toEqual({ ok: true, data: d });
expect(parseBackup('hello')).toEqual({ ok: false, reason: '這不是有效的備份檔' });
expect(parseBackup(JSON.stringify({ ...d, schemaVersion: 2 }))).toEqual({ ok: false, reason: '這個備份檔來自不相容的版本' });
expect(parseBackup(JSON.stringify({ ...d, trees: 'x' }))).toEqual({ ok: false, reason: '備份檔內容不完整或已損壞' });
expect(backupFileName(local('2026-12-02 08:00:00'))).toBe('plant-checkin-backup-2026-12-02.json');

// repo：用一個 Map 做的假 Storage
const repo = createLocalStorageRepo(fakeStorage);
expect(repo.load()).toEqual({ status: 'empty' });
repo.save(d);
expect(fakeStorage.getItem('plant-checkin:data')).not.toBeNull();
expect(repo.load()).toEqual({ status: 'ok', data: d });

// 壞掉的內容不會被清掉（Review Focus 3）
fakeStorage.setItem('plant-checkin:data', '{oops');
expect(repo.load()).toEqual({ status: 'corrupt', raw: '{oops' });
expect(fakeStorage.getItem('plant-checkin:data')).toBe('{oops');

// persist
await expect(requestPersistentStorage(undefined)).resolves.toBe(false);
await expect(requestPersistentStorage({ storage: { persist: async () => true } } as never)).resolves.toBe(true);
await expect(requestPersistentStorage({ storage: { persist: async () => { throw new Error('x'); } } } as never)).resolves.toBe(false);
```

- [ ] **Step 2: 跑測試確認失敗** — Expected: FAIL
- [ ] **Step 3: 實作三個檔案**（`load` 用 `parseBackup` 驗證內容）
- [ ] **Step 4: 跑測試確認通過** — Expected: PASS
- [ ] **Step 5: Commit** — `git commit -m "feat: add local storage repo, backup and persistent storage request"`

---

### Task 9: 平台判斷與文字

**Files:**
- Create: `src/platform/installGuide.ts`, `src/platform/screen.ts`, `src/platform/labels.ts`
- Test: 各自的 `.test.ts`

**Interfaces:**
- Consumes: Task 8 的 `LoadResult`
- Produces:

```ts
export type DeviceEnv = { userAgent: string; platform: string; maxTouchPoints: number;
                          navigatorStandalone: boolean | undefined; displayModeStandalone: boolean };
export function needsInstallGuide(env: DeviceEnv): boolean;
// iOS（UA 含 iPhone/iPad/iPod，或 platform 'MacIntel' 且 maxTouchPoints > 1）而且不是 standalone

export type Screen = 'installGuide' | 'corrupt' | 'setup' | 'main';
export function screenFor(load: LoadResult, installGuide: boolean): Screen;
// corrupt 優先（不管是不是 iOS，都要讓使用者看到資料壞了）；empty → iOS 需要引導就 installGuide，否則 setup；ok → main

export function greeting(now: Date): string;      // 05:00–10:59 '早安 ☀️'、11:00–16:59 '午安 🌤️'、其他 '晚安 🌙'
export function dateLabel(now: Date): string;     // '12 月 2 日 週三'
export function treeName(tree: Tree): string;     // '小蘋果 #1'
```

- [ ] **Step 1: 寫失敗的測試**

```ts
const iphoneSafari = { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', platform: 'iPhone',
  maxTouchPoints: 5, navigatorStandalone: false, displayModeStandalone: false };
expect(needsInstallGuide(iphoneSafari)).toBe(true);
expect(needsInstallGuide({ ...iphoneSafari, navigatorStandalone: true })).toBe(false);
expect(needsInstallGuide({ ...iphoneSafari, userAgent: 'Mozilla/5.0 (Macintosh)', platform: 'MacIntel' })).toBe(true); // iPad
expect(needsInstallGuide({ ...iphoneSafari, userAgent: 'Mozilla/5.0 (Macintosh)', platform: 'MacIntel', maxTouchPoints: 0 })).toBe(false);
expect(needsInstallGuide({ ...iphoneSafari, userAgent: 'Mozilla/5.0 (Linux; Android 15)', platform: 'Linux armv8l' })).toBe(false);

expect(screenFor({ status: 'empty' }, true)).toBe('installGuide');
expect(screenFor({ status: 'empty' }, false)).toBe('setup');
expect(screenFor({ status: 'corrupt', raw: 'x' }, true)).toBe('corrupt');
expect(screenFor({ status: 'ok', data: makeData() }, true)).toBe('main');

expect(greeting(local('2026-12-02 05:00:00'))).toBe('早安 ☀️');
expect(greeting(local('2026-12-02 11:00:00'))).toBe('午安 🌤️');
expect(greeting(local('2026-12-02 04:59:00'))).toBe('晚安 🌙');
expect(dateLabel(local('2026-12-02 08:00:00'))).toBe('12 月 2 日 週三');
expect(treeName(currentTree(makeData()))).toBe('小蘋果 #1');
```

注意：iOS 上已經有資料（`ok`）時直接進 `main`，不再擋。

- [ ] **Step 2: 跑測試確認失敗** — Expected: FAIL
- [ ] **Step 3: 實作三個檔案**
- [ ] **Step 4: 跑測試確認通過** — Expected: PASS
- [ ] **Step 5: Commit** — `git commit -m "feat: add platform detection, screen routing and labels"`

---

### Task 10: App 外殼、狀態 hook、引導與第一次設定

**Files:**
- Create: `src/state/useAppData.ts`, `src/ui/App.tsx`, `src/ui/onboarding/InstallGuide.tsx`, `src/ui/onboarding/FirstSetup.tsx`（`theme.css`、`TabBar` 在 Task 2 已經做好）
- Modify: `src/main.tsx`, `index.html`（`lang="zh-Hant-TW"`、`<title>種蘋果</title>`、`viewport-fit=cover`）

**Interfaces:**
- Consumes: Task 3、5、6、8、9
- Produces:

```ts
// Tab 從 Task 2 的 TabBar 匯入
export function useAppData(repo: AppDataRepo, env: DeviceEnv): {
  screen: Screen;
  data: AppData | null;          // 已經 settleTrees
  now: Date;
  lastEvents: CheckInEvent[];    // 最近一次簽到產生的事件，UI 顯示完呼叫 clearEvents
  actions: {
    setup(deadline: string): void;
    checkIn(): void;
    replant(): void;
    changeDeadline(time: string): void;
    importBackup(text: string): ParseResult;
    clearEvents(): void;
  };
};
```

- `now` 每 30 秒更新一次，`visibilitychange` 回到前景時也立刻更新（Review Focus 5）。
- 每個寫入動作都先 `repo.load()` 拿最新資料、`settleTrees`，再套用 domain 函式、`repo.save()`（Review Focus 4）。也監聽 `storage` 事件，其他分頁改了資料就重新載入。
- 載入後如果 `settleTrees` 改了資料（樹剛死），立刻存回去。
- 啟動時呼叫一次 `requestPersistentStorage(navigator)`。
- `App` 依 `screen` 顯示：`installGuide` → `InstallGuide`；`corrupt` → 一段說明「資料讀不到，可能已經損壞」加上匯入備份的按鈕，不提供清除；`setup` → `FirstSetup`；`main` → 四個分頁＋`TabBar`。
- `InstallGuide`：三步驟圖解，點分享按鈕 → 選「加入主畫面」→ 從主畫面的圖示打開。
- `FirstSetup`：時間選擇（`<input type="time">`，預設 `10:00`），按「開始種第一顆種子」呼叫 `setup`。

hook 和元件不寫單元測試（見 Global Constraints 的測試政策）。

- [ ] **Step 1: 實作上面的檔案**；Task 11、12 的頁面先放空白的 placeholder
- [ ] **Step 2: 型別檢查、測試和 build**

Run: `npm test && npm run build`
Expected: 全部 PASS，build 成功

- [ ] **Step 3: 在瀏覽器驗證**

`npm run dev`，用內建瀏覽器開 `http://localhost:5173/plant-checkin/`，視窗設成 mobile（375×812）。確認：
1. 第一次打開出現設定頁；設 10:00 後進入首頁。
2. localStorage 出現 `plant-checkin:data`。
3. 手動把 localStorage 的值改成 `{oops`，重新整理後出現「資料讀不到」畫面，值沒有被改掉。
4. 把瀏覽器的 User-Agent 設成 iPhone Safari（內建瀏覽器的 mobile preset 是 Android，要另外用 DevTools 覆寫 UA），清空 localStorage 後重新整理，出現加到主畫面的引導。

- [ ] **Step 4: Commit** — `git commit -m "feat: add app shell, state hook and onboarding"`

---

### Task 11: 首頁接上真實資料、簽到與慶祝

**Files:**
- Create: `src/ui/home/buttonView.ts`, `src/ui/home/HomePage.tsx`, `src/ui/home/Celebration.tsx`
- Test: `src/ui/home/buttonView.test.ts`

**Interfaces:**
- Consumes: Task 2 的 `HomeLayout`、`WindowsillScene`、`YardScene`、`DeadPanel`、`ButtonView`（使用者在 Task 2 驗收過的樣子，這裡不重畫，只接資料）；Task 4–7、9、10
- Produces:
  - `buttonView(state: ButtonState): ButtonView`：`ready` → `{ label: '💧 澆水簽到', disabled: false, variant: 'primary', note: '今天 10:00 前要澆水' }`；`done` → `{ label: '今天 08:42 已簽到 ✓', disabled: true, variant: 'done' }`；`missed` → `{ label: '💧 澆水簽到', disabled: true, variant: 'muted', note: '今天錯過了，明天 10:00 前再來' }`；`dead` → `{ label: '重新種一顆種子', disabled: false, variant: 'primary' }`
  - `Celebration({ events: CheckInEvent[]; onExportBackup(): void; onClose(): void })`

規格：
- 樹的階段 `location` 是 `pot` 用 `WindowsillScene`，是 `yard` 用 `YardScene`；死亡時 `scene` 換成 `DeadPanel`。
- 狀態列：`第 X 天．{label}．連續 Y 天`。
- `health` 是 wilting 或 severe 時，`warning` 是「已經 N 天沒澆水了」。
- 簽到時播澆水動畫（水滴從上方落到植物，約 1 秒）。`stageUp` 顯示「長成{label}了！」；`transplant` 和 `harvest` 是全畫面慶祝；`harvest` 慶祝完接著顯示備份提醒，按鈕是「匯出備份」和「下次再說」。

- [ ] **Step 1: 寫 `buttonView` 的失敗測試**

```ts
expect(buttonView({ kind: 'ready', deadline: '10:00' }))
  .toEqual({ label: '💧 澆水簽到', disabled: false, variant: 'primary', note: '今天 10:00 前要澆水' });
expect(buttonView({ kind: 'done', at: local('2026-12-02 08:42:00') }))
  .toEqual({ label: '今天 08:42 已簽到 ✓', disabled: true, variant: 'done' });
expect(buttonView({ kind: 'missed', nextDeadline: '09:30' }))
  .toEqual({ label: '💧 澆水簽到', disabled: true, variant: 'muted', note: '今天錯過了，明天 09:30 前再來' });
expect(buttonView({ kind: 'dead' })).toEqual({ label: '重新種一顆種子', disabled: false, variant: 'primary' });
```

Run: `npm test -- src/ui/home/buttonView.test.ts`，Expected: FAIL

- [ ] **Step 2: 實作 `buttonView`，跑測試確認通過** — Expected: PASS
- [ ] **Step 3: 實作 `HomePage`、`Celebration`，換掉 Task 10 的 placeholder**
- [ ] **Step 4: 測試和 build** — Run: `npm test && npm run build`，Expected: PASS
- [ ] **Step 5: 在瀏覽器驗證**（mobile 尺寸）
1. 簽到後按鈕變成「今天 HH:mm 已簽到 ✓」，有澆水動畫。
2. 在 localStorage 塞入 20 天的簽到資料，簽第 21 天出現移植慶祝，首頁換成院子。
3. 塞入 59 天，簽第 60 天出現採果慶祝和備份提醒；按「匯出備份」會下載 JSON；首頁回到窗台的種子。
4. 塞入 3 天、4 天沒簽的資料，看到枯萎和提醒；5 天沒簽看到 `DeadPanel`，按「重新種一顆種子」回到種子。
5. 把最晚時間設成下一分鐘（直接改資料裡今天生效的那筆），頁面開著不重新整理，等過了時間，按鈕自己變灰並顯示「今天錯過了」（Review Focus 5）。
6. 截圖首頁的窗台、院子、枯萎三種畫面給使用者看。

- [ ] **Step 6: Commit** — `git commit -m "feat: wire home page to real data with check-in and celebrations"`

---

### Task 12: 院子、月曆、設定頁

**Files:**
- Create: `src/ui/yard/YardPage.tsx`, `src/ui/calendar/CalendarPage.tsx`, `src/ui/settings/SettingsPage.tsx`

**Interfaces:**
- Consumes: Task 5–10

規格：
- **院子**：已採果的樹由舊到新排開，可以橫向捲動；已經移植、還沒採果的樹也畫出來，看得出還在長；窗台階段和死掉的樹不出現。點一棵已採果的樹，顯示 `treeName`、種下日期、採果日期、總簽到天數（`cumulativeDays`）。
- **月曆**：上方統計（總簽到天數、最長連續天數、採果棵數，來自 `summary`）；月份可以前後切換；每格依 `dayStatus` 上色（onTime 主色、missed 淡灰、died 一個小枯葉圖示、none 空白）；點 onTime 的日子顯示「HH:mm 簽到」。
- **設定**：
  - 最晚澆水時間：顯示目前時間；有排程中的變更時，顯示「明天起改為 HH:mm」。改完呼叫 `changeDeadline`。
  - 匯出：下載 `backupFileName(now)`。
  - 匯入：選檔 → `confirm('這會覆蓋目前的資料，確定要匯入嗎？')` → `importBackup`；失敗時顯示 `reason`。
  - Android（非 iOS 且非 standalone）顯示一行「可以把這個網站加到主畫面，打開更方便」。

- [ ] **Step 1: 實作三個頁面**
- [ ] **Step 2: 測試和 build** — Run: `npm test && npm run build`，Expected: PASS
- [ ] **Step 3: 在瀏覽器驗證**（mobile 尺寸）
1. 用含兩棵已採果、一棵死亡、一棵成長中的資料，確認院子只出現已採果和已移植的樹。
2. 月曆的死亡那天有標記，點簽到日顯示時間。
3. 改最晚時間後顯示「明天起改為 …」，今天的按鈕判斷不變。
4. 匯出後再匯入同一個檔案，資料不變；匯入一個隨便的 `.json`，顯示錯誤原因且資料沒被改。
5. 截圖院子、月曆、設定三頁給使用者看。

- [ ] **Step 4: Commit** — `git commit -m "feat: add yard, calendar and settings pages"`

---

### Task 13: 加到主畫面的設定與部署

**Files:**
- Create: `public/icon.svg`, `scripts/make-icons.mjs`, `public/icon-192.png`, `public/icon-512.png`, `public/apple-touch-icon.png`, `public/manifest.webmanifest`, `.github/workflows/deploy.yml`
- Modify: `vite.config.ts`（`base: '/plant-checkin/'`）、`index.html`（manifest、`apple-touch-icon`、`apple-mobile-web-app-capable`、`theme-color #fde8cf`）

**Interfaces:**
- Consumes: 整個 app

規格：
- 圖示：陶盆裡的一株小蘋果樹，背景 `#fff4e3`。`scripts/make-icons.mjs` 用 `@resvg/resvg-js`（devDependency）從 `icon.svg` 產生 192、512、180 三種 PNG，產出的 PNG 也進版控。
- manifest：`name` 種蘋果、`short_name` 種蘋果、`display` standalone、`start_url` 和 `scope` 都是 `/plant-checkin/`、`background_color` `#fff4e3`、`theme_color` `#fde8cf`。
- 不做 service worker。
- `deploy.yml`：push 到 `main` 時，用 `actions/setup-node`（node 24）、`npm ci`、`npm test`、`npm run build`，再用 `actions/upload-pages-artifact` + `actions/deploy-pages` 部署 `dist/`。

- [ ] **Step 1: 實作上面的檔案**，跑 `node scripts/make-icons.mjs` 產生 PNG
- [ ] **Step 2: 測試和 build** — Run: `npm test && npm run build`，Expected: PASS，`dist/manifest.webmanifest` 存在
- [ ] **Step 3: 本機預覽**

`npm run preview`，用內建瀏覽器開 `http://localhost:4173/plant-checkin/`，確認頁面、圖示和 manifest 都載入成功（Network 沒有 404）。

- [ ] **Step 4: Commit** — `git commit -m "chore: add home screen icons, manifest and pages deploy workflow"`

- [ ] **Step 5: 停下來問使用者，確認之後才部署**

要確認：用哪個 GitHub 帳號；repo 名稱 `plant-checkin`；免費帳號的 GitHub Pages 需要 **public** repo，等於原始碼公開。確認後：`gh repo create <帳號>/plant-checkin --public --source . --push`，在 repo 設定把 Pages 的來源設成 GitHub Actions（`gh api -X POST repos/<帳號>/plant-checkin/pages -f build_type=workflow`），等 workflow 跑完。

- [ ] **Step 6: 驗證線上版本**

開 `https://<帳號>.github.io/plant-checkin/`，確認頁面正常、可以簽到。把網址交給使用者。
