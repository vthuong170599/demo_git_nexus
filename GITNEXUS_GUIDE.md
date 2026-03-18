# Hướng Dẫn Sử Dụng GitNexus

> Tài liệu này hướng dẫn cách sử dụng GitNexus trong dự án **gitnexus-demo** (Node.js E-Commerce API).
> Index hiện tại: **145 nodes · 352 edges · 22 clusters · 17 flows**

---

## Mục Lục

1. [GitNexus là gì?](#1-gitnexus-là-gì)
2. [Cài đặt & Khởi động](#2-cài-đặt--khởi-động)
3. [CLI Commands](#3-cli-commands)
4. [4 Use Case Thực Tế](#4-4-use-case-thực-tế)
   - [4.1 Khám phá code mới](#41-khám-phá-code-mới)
   - [4.2 Phân tích impact trước khi sửa](#42-phân-tích-impact-trước-khi-sửa)
   - [4.3 Debug lỗi bằng call graph](#43-debug-lỗi-bằng-call-graph)
   - [4.4 Refactor & đổi tên an toàn](#44-refactor--đổi-tên-an-toàn)
5. [Tích hợp với Claude Code / Cursor / Windsurf](#5-tích-hợp-với-claude-code--cursor--windsurf)
6. [Workflow Hàng Ngày](#6-workflow-hàng-ngày)
7. [Câu hỏi thường gặp](#7-câu-hỏi-thường-gặp)

---

## 1. GitNexus là gì?

GitNexus là công cụ **tạo knowledge graph từ source code**, giúp AI agent hiểu kiến trúc codebase thay vì chỉ đọc code thô từng file.

### Vấn đề GitNexus giải quyết

Khi AI agent (Claude, Copilot, Cursor...) sửa một hàm, nó thường **không biết** hàm đó được gọi từ đâu, ảnh hưởng đến bao nhiêu chỗ. GitNexus giải quyết bằng cách **tính toán trước** toàn bộ quan hệ tại thời điểm index.

```
Không có GitNexus:
  AI sửa reserveStock() → không biết OrderService.createOrder() phụ thuộc vào nó
  → 5 execution flows bị ảnh hưởng nhưng không được test → bug production

Có GitNexus:
  npx gitnexus impact "reserveStock"
  → risk: CRITICAL | depth 1: OrderService.createOrder | depth 2: OrderController.create
  → AI biết phải test POST /api/orders và stock rollback trước khi commit
```

### Kiến trúc kỹ thuật

| Thành phần | Công dụng |
|---|---|
| **Tree-sitter** | Parse AST cho 13 ngôn ngữ (JS, TS, Python, Go, Java, Rust, C#...) |
| **LadybugDB** | Graph database lưu nodes (symbols) và edges (quan hệ) |
| **Leiden Algorithm** | Phát hiện clusters — nhóm các symbols có liên quan cao |
| **BM25 + Semantic** | Hybrid search: full-text kết hợp semantic similarity |
| **MCP Server** | Giao tiếp với AI editor (Claude Code, Cursor, Windsurf) |

### Pipeline 6 pha

```
[1] Structure   →  Map toàn bộ file/folder trong repo
[2] Parsing     →  Tree-sitter trích xuất symbols (class, function, method)
[3] Resolution  →  Phân tích import/call → tạo edges trong graph
[4] Clustering  →  Leiden algorithm nhóm symbols thành clusters chức năng
[5] Processes   →  Trace execution flows từ các entry points
[6] Search      →  Build BM25 index + (tùy chọn) semantic embeddings
```

---

## 2. Cài đặt & Khởi động

### Yêu cầu

- Node.js >= 18
- Git repository (phải có `.git/`)

### Cài đặt

**Cách 1 — Global (khuyến nghị, dùng được ở mọi dự án):**

```bash
npm install -g gitnexus
```

**Cách 2 — Không cài global, dùng npx:**

```bash
# Thêm vào package.json scripts (đã có sẵn trong dự án này)
npm run gn:analyze   # = npx gitnexus analyze
npm run gn:serve     # = npx gitnexus serve
npm run gn:setup     # = npx gitnexus setup
```

### Lần đầu sử dụng

```bash
# Bước 1: Index repository
npx gitnexus analyze

# Output mong đợi:
#   Repository indexed successfully (11.0s)
#   145 nodes | 352 edges | 22 clusters | 17 flows
#   Context: AGENTS.md (created), CLAUDE.md (created)

# Bước 2: Kiểm tra trạng thái
npx gitnexus status

# Bước 3: Kết nối với AI editor (xem phần 5)
npx gitnexus setup
```

### Cấu trúc file được tạo

```
gitnexus-demo/
├── .gitnexus/              ← Database index (không commit)
│   └── meta.json           ← Thống kê index
├── CLAUDE.md               ← Rules cho Claude Code (nên commit)
├── AGENTS.md               ← Rules cho các AI agent khác (nên commit)
└── .claude/
    └── skills/gitnexus/    ← 6 skill files cho Claude Code
        ├── gitnexus-exploring/
        ├── gitnexus-impact-analysis/
        ├── gitnexus-debugging/
        ├── gitnexus-refactoring/
        ├── gitnexus-guide/
        └── gitnexus-cli/
```

> **Lưu ý `.gitignore`:** Thêm `.gitnexus/` vào `.gitignore`.
> Commit `CLAUDE.md`, `AGENTS.md` và `.claude/` để team dùng chung.

---

## 3. CLI Commands

### `analyze` — Index hoặc cập nhật graph

```bash
npx gitnexus analyze              # index bình thường
npx gitnexus analyze --force      # force re-index toàn bộ
npx gitnexus analyze --embeddings # bật semantic search (cần API key)
```

Chạy từ thư mục gốc của project. Tạo/cập nhật `.gitnexus/`, `CLAUDE.md`, `AGENTS.md`.

**Khi nào cần chạy:**
- Lần đầu dùng GitNexus trong project
- Sau khi thêm file/function mới
- Sau khi merge branch có thay đổi lớn

---

### `status` — Kiểm tra trạng thái index

```bash
npx gitnexus status
```

Hiển thị thời gian index lần cuối, số symbols, và cảnh báo nếu index đã stale.

---

### `query` — Tìm kiếm theo concept

```bash
npx gitnexus query "order creation"
npx gitnexus query "stock management"
npx gitnexus query "authentication"
npx gitnexus query "validateEmail"
```

Trả về danh sách **execution flows** và **symbol definitions** liên quan, được xếp hạng theo mức độ liên quan.

**Ví dụ thực tế:**

```bash
$ npx gitnexus query "stock management"

# Output:
{
  "processes": [
    { "id": "proc_6_create", "summary": "Create → IsInStock",    "step_count": 4 },
    { "id": "proc_7_create", "summary": "Create → AdjustStock",  "step_count": 4 },
    { "id": "proc_5_create", "summary": "Create → GetProductById","step_count": 4 }
  ],
  "definitions": [
    { "name": "ProductService",  "filePath": "src/services/ProductService.js" },
    { "name": "ProductRepository","filePath": "src/repositories/ProductRepository.js" }
  ]
}
```

---

### `context` — Xem 360° một symbol

```bash
npx gitnexus context createOrder
npx gitnexus context reserveStock
npx gitnexus context validateEmail
```

Trả về:
- `incoming.calls` — ai gọi function này
- `outgoing.calls` — function này gọi đến đâu
- `processes` — thuộc execution flows nào

**Ví dụ thực tế:**

```bash
$ npx gitnexus context createOrder

{
  "symbol": { "name": "createOrder", "filePath": "src/services/OrderService.js", "startLine": 7 },
  "incoming": {
    "calls": [ { "name": "create", "filePath": "src/controllers/OrderController.js" } ]
  },
  "outgoing": {
    "calls": [
      { "name": "validateOrderItems", "filePath": "src/utils/validator.js" },
      { "name": "getUserById",        "filePath": "src/services/UserService.js" },
      { "name": "getProductById",     "filePath": "src/services/ProductService.js" },
      { "name": "reserveStock",       "filePath": "src/services/ProductService.js" },
      { "name": "releaseStock",       "filePath": "src/services/ProductService.js" }
    ]
  },
  "processes": ["proc_5_create", "proc_6_create", "proc_7_create", "proc_0_create", "proc_14_create"]
}
```

---

### `impact` — Phân tích blast radius

```bash
npx gitnexus impact "tên-function"
npx gitnexus impact "reserveStock"
npx gitnexus impact "validateEmail"
```

Trả về risk level và toàn bộ chain ảnh hưởng theo depth.

| Risk Level | Ý nghĩa | Hành động |
|---|---|---|
| **CRITICAL** | >3 flows hoặc cross-module | Phải kiểm tra toàn bộ affected chain |
| **HIGH** | 2–3 flows, nhiều callers | Nên review và test kỹ |
| **MEDIUM** | 1 flow, intra-module | Test flow liên quan |
| **LOW** | Leaf function, không caller | An toàn để sửa |

**Ý nghĩa depth:**

| Depth | Ý nghĩa | Hành động |
|---|---|---|
| `d=1` | Caller trực tiếp — **SẼ BỊ VỠ** nếu signature đổi | Bắt buộc phải update |
| `d=2` | Caller gián tiếp — **CÓ THỂ BỊ ẢNH HƯỞNG** | Nên test |
| `d=3` | Transitive — có thể cần test | Test nếu là critical path |

---

### `rename` — Đổi tên an toàn

```bash
# Preview trước (dry run)
npx gitnexus rename "tênCũ" "tênMới" --dry-run

# Thực hiện
npx gitnexus rename "tênCũ" "tênMới"
```

GitNexus dùng call graph (không phải find-and-replace text thông thường) → chỉ đổi đúng các reference, không đổi nhầm string trùng tên.

---

### `detect_changes` — Kiểm tra scope thay đổi

```bash
npx gitnexus detect_changes
```

So sánh git diff với graph để xác định symbols nào thay đổi và execution flows nào bị ảnh hưởng. Dùng trước khi commit.

---

### `serve` — Khởi động MCP server

```bash
# Nếu đã cài global:
gitnexus serve

# Nếu chưa cài global:
npx gitnexus serve
# hoặc:
npm run gn:serve
```

---

### `setup` — Kết nối với AI editor

```bash
npx gitnexus setup   # đăng ký MCP vào ~/.claude/settings.json
```

Sau lệnh này, Claude Code tự động nhận 7 MCP tools mỗi khi mở project.

---

### `wiki` — Sinh tài liệu tự động

```bash
npx gitnexus wiki --api-key YOUR_OPENAI_KEY
npx gitnexus wiki --api-key YOUR_KEY --gist   # publish lên GitHub Gist
```

Dùng LLM để sinh documentation từ knowledge graph.

---

### `clean` — Xoá index

```bash
npx gitnexus clean          # xoá .gitnexus/ của project hiện tại
npx gitnexus clean --force  # không hỏi xác nhận
npx gitnexus clean --all    # xoá tất cả repos đã index
```

---

## 4. 4 Use Case Thực Tế

### 4.1 Khám phá code mới

**Tình huống:** Bạn vừa join dự án, muốn hiểu flow đặt hàng hoạt động như thế nào.

**Không dùng GitNexus:** Phải tự tìm route → controller → service → repository → model, đọc từng file.

**Dùng GitNexus:**

```bash
# Bước 1: Tìm execution flows liên quan
npx gitnexus query "order creation"
# → Trả về: proc_5 (Create→GetProductById), proc_6 (Create→IsInStock), proc_14 (Create→GetUserById)

# Bước 2: Xem chi tiết symbol trung tâm
npx gitnexus context createOrder
# → Biết ngay: được gọi từ OrderController.create
#              gọi đến: validateOrderItems, getUserById, getProductById, reserveStock, releaseStock

# Bước 3: Xem flow xác thực
npx gitnexus query "authentication"
# → Tìm thấy: authenticate (src/middleware/auth.js), requireAdmin
```

**Kết quả:** Hiểu toàn bộ kiến trúc trong 3 lệnh thay vì đọc 13 files.

---

### 4.2 Phân tích impact trước khi sửa

**Tình huống:** Muốn đổi logic `reserveStock` để thêm điều kiện kiểm tra hàng tồn kho tối thiểu.

**Quy trình bắt buộc:**

```bash
# Bước 1: Chạy impact analysis TRƯỚC KHI sửa bất kỳ dòng code nào
npx gitnexus impact "reserveStock"
```

```json
{
  "risk": "CRITICAL",
  "impactedCount": 2,
  "summary": { "direct": 1, "processes_affected": 5, "modules_affected": 1 },
  "byDepth": {
    "1": [{ "name": "createOrder",  "filePath": "src/services/OrderService.js",    "relationType": "CALLS" }],
    "2": [{ "name": "create",       "filePath": "src/controllers/OrderController.js","relationType": "CALLS" }]
  }
}
```

```bash
# Bước 2: Đọc kỹ output — risk CRITICAL, phải:
#   - Cập nhật OrderService.createOrder nếu interface thay đổi (d=1)
#   - Test OrderController.create (d=2)
#   - Test cả 5 execution flows: proc_0, proc_5, proc_6, proc_7, proc_14

# Bước 3: Sửa code trong src/services/ProductService.js

# Bước 4: Kiểm tra scope trước khi commit
npx gitnexus detect_changes
```

**Quy tắc vàng:** Không bao giờ sửa function trước khi chạy `impact`. Nếu risk là HIGH hoặc CRITICAL, phải thông báo với team trước.

---

### 4.3 Debug lỗi bằng call graph

**Tình huống:** `POST /api/orders` trả về lỗi 422 "Insufficient stock" nhưng stock trong DB còn đủ.

```bash
# Bước 1: Tìm flow liên quan đến lỗi
npx gitnexus query "stock insufficient"
# → Trả về: proc_6 (Create → IsInStock), proc_7 (Create → AdjustStock)

# Bước 2: Xem callers của reserveStock
npx gitnexus context reserveStock
# → incoming: createOrder
# → outgoing: Product.isInStock(), ProductRepository.adjustStock()

# Bước 3: Xem context của isInStock
npx gitnexus context isInStock
# → Tìm thấy vấn đề: kiểm tra stock xảy ra tại thời điểm getProductById
#   nhưng một request đồng thời có thể đã reserve stock trước đó
```

```bash
# Bước 4: Trace toàn bộ execution flow (với MCP server đang chạy)
# gitnexus://repo/gitnexus-demo/process/proc_6_create
```

**Pattern debug chuẩn:**

| Triệu chứng | GitNexus approach |
|---|---|
| Error message cụ thể | `query "nội dung lỗi"` → tìm throw site |
| Function trả về sai | `context "function"` → trace callees |
| Lỗi sau deploy | `detect_changes` → xem symbols nào đã thay đổi |
| Lỗi không nhất quán | `context` → tìm external calls, async deps |

---

### 4.4 Refactor & đổi tên an toàn

**Tình huống:** Muốn đổi tên `reserveStock` thành `allocateInventory` cho rõ nghĩa hơn.

**Sai lầm thường gặp — dùng find-and-replace:**
```
Tìm "reserveStock" → đổi tất cả → vô tình đổi cả comment, string, và test fixture
→ Runtime error vì một số chỗ không phải function call
```

**Đúng cách — dùng GitNexus rename:**

```bash
# Bước 1: Xem tất cả nơi symbol được dùng
npx gitnexus impact "reserveStock"
# → d=1: OrderService.createOrder (gọi trực tiếp)

# Bước 2: Preview đổi tên (dry run)
npx gitnexus rename "reserveStock" "allocateInventory" --dry-run
# → graph edits: 1 definition + 1 call site (high confidence)
# → text_search edits: 0 (không có string references)

# Bước 3: Thực hiện
npx gitnexus rename "reserveStock" "allocateInventory"
# → Cập nhật src/services/ProductService.js (definition)
# → Cập nhật src/services/OrderService.js (call site)

# Bước 4: Xác nhận scope
npx gitnexus detect_changes
# → 2 files modified, 5 flows potentially affected

# Bước 5: Re-index
npx gitnexus analyze
```

**Quy trình Extract Module (tách service):**

```bash
# Ví dụ: tách StockService ra khỏi ProductService
npx gitnexus context ProductService          # xem toàn bộ outgoing refs
npx gitnexus impact "ProductService"         # xem ai phụ thuộc vào ProductService

# Lên kế hoạch: interface mới → implementation → update callers
# Sau khi tách xong:
npx gitnexus detect_changes                 # xác nhận chỉ đúng files dự kiến thay đổi
npx gitnexus analyze                        # cập nhật graph
```

---

## 5. Tích hợp với Claude Code / Cursor / Windsurf

### Setup một lần

```bash
cd gitnexus-demo
npx gitnexus analyze    # index project
npx gitnexus setup      # đăng ký MCP server
```

### Claude Code

Sau `setup`, Claude Code tự nhận:
- **7 MCP tools**: `gitnexus_query`, `gitnexus_context`, `gitnexus_impact`, `gitnexus_detect_changes`, `gitnexus_rename`, `gitnexus_cypher`, `gitnexus_list_repos`
- **CLAUDE.md** tự động nạp: rules bắt buộc chạy impact trước khi edit
- **6 skill files**: AI đọc skill phù hợp tùy task

**Ví dụ dùng với Claude Code:**

```
Bạn hỏi: "Hãy refactor reserveStock để thêm minimum stock threshold"

Claude tự động:
  1. gitnexus_impact("reserveStock") → báo risk CRITICAL
  2. Cảnh báo bạn về 5 flows bị ảnh hưởng
  3. Hỏi xác nhận trước khi sửa
  4. Sửa code + update OrderService.createOrder
  5. gitnexus_detect_changes() để verify scope
```

### MCP Resources (đọc trực tiếp từ AI)

```
gitnexus://repo/gitnexus-demo/context          → tổng quan + freshness check
gitnexus://repo/gitnexus-demo/clusters         → 22 clusters chức năng
gitnexus://repo/gitnexus-demo/processes        → 17 execution flows
gitnexus://repo/gitnexus-demo/process/proc_5_create  → trace từng bước
```

### Cursor / Windsurf

Thêm vào MCP config của editor:

```json
{
  "mcpServers": {
    "gitnexus": {
      "command": "gitnexus",
      "args": ["serve"]
    }
  }
}
```

---

## 6. Workflow Hàng Ngày

```
Đầu ngày làm việc:
┌─────────────────────────────────────────┐
│  npx gitnexus status                    │  ← kiểm tra index còn fresh không
│  npx gitnexus analyze  (nếu stale)      │  ← cập nhật nếu cần
└─────────────────────────────────────────┘

Khi nhận task mới (chưa biết code):
┌─────────────────────────────────────────┐
│  npx gitnexus query "tên feature"       │  ← tìm execution flows liên quan
│  npx gitnexus context "symbol chính"   │  ← hiểu callers và callees
└─────────────────────────────────────────┘

Trước khi sửa code:
┌─────────────────────────────────────────┐
│  npx gitnexus impact "tên function"     │  ← LUÔN LUÔN chạy bước này
│  ← Nếu CRITICAL/HIGH: thông báo team   │
└─────────────────────────────────────────┘

Khi debug:
┌─────────────────────────────────────────┐
│  npx gitnexus query "nội dung lỗi"     │  ← tìm flow liên quan
│  npx gitnexus context "suspect fn"     │  ← xem callers/callees
└─────────────────────────────────────────┘

Khi đổi tên symbol:
┌─────────────────────────────────────────┐
│  npx gitnexus rename "old" "new" --dry-run  ← preview
│  npx gitnexus rename "old" "new"            ← thực hiện
└─────────────────────────────────────────┘

Trước khi git commit:
┌─────────────────────────────────────────┐
│  npx gitnexus detect_changes            │  ← xác nhận scope thay đổi đúng dự kiến
│  git add . && git commit -m "..."       │
│  npx gitnexus analyze                  │  ← cập nhật graph sau commit
└─────────────────────────────────────────┘
```

---

## 7. Câu hỏi thường gặp

**Q: Lỗi "Not inside a git repository"?**

```bash
cd gitnexus-demo
git init
git add . && git commit -m "init"
npx gitnexus analyze
```

GitNexus yêu cầu thư mục phải là git repository.

---

**Q: Lỗi "gitnexus: command not found" khi chạy `gitnexus serve`?**

```bash
# Cài global:
npm install -g gitnexus

# Hoặc dùng npm scripts có sẵn trong project:
npm run gn:serve
```

---

**Q: Index bị stale sau khi sửa code?**

```bash
npx gitnexus analyze
# Nếu dùng embeddings, thêm flag để không mất:
npx gitnexus analyze --embeddings
```

---

**Q: Làm sao biết index có embeddings hay không?**

```bash
cat .gitnexus/meta.json | node -e "process.stdin.resume();let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log('Embeddings:',JSON.parse(d).stats?.embeddings ?? 0))"
```

Nếu `embeddings: 0` thì chưa có. Chạy `npx gitnexus analyze --embeddings` để tạo (cần `OPENAI_API_KEY`).

---

**Q: Có thể dùng GitNexus cho nhiều dự án cùng lúc không?**

Có. GitNexus lưu registry tại `~/.gitnexus/registry.json`. Mỗi project được index độc lập. MCP server hỗ trợ lazy-load tối đa 5 repo đồng thời.

```bash
npx gitnexus list    # xem tất cả repos đã index
```

---

**Q: Nên commit những file nào của GitNexus?**

| File/Folder | Commit? | Lý do |
|---|---|---|
| `.gitnexus/` | Không | Database lớn, mỗi người tự build |
| `CLAUDE.md` | Có | Rules cho AI agent, cả team dùng chung |
| `AGENTS.md` | Có | Rules cho AI agent, cả team dùng chung |
| `.claude/skills/gitnexus/` | Có | Skill files, cả team dùng chung |

Thêm vào `.gitignore`:

```
.gitnexus/
```

---

**Q: `gitnexus wiki` báo lỗi "No LLM API key"?**

```bash
export OPENAI_API_KEY=your-key
npx gitnexus wiki

# Hoặc truyền trực tiếp:
npx gitnexus wiki --api-key your-key
```

---

*Tài liệu này được tạo dựa trên dự án gitnexus-demo với dữ liệu index thực tế.*
*Cập nhật lần cuối: 2026-03-19*
