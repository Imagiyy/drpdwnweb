# 🔍 Jinna MPCS Audit Para & Slip Explorer

Zero-dependency static web tool providing a **5-step cascading lookup and instant keyword search** across **69 bilingual (English & Tamil) Audit Paras (`தணிக்கைப் பத்தி`) and Audit Slips (`தணிக்கைக் குறிப்பு`)** spanning 8 cooperative departments.

[![Live Demo](https://img.shields.io/badge/Demo-Vercel%20Live-15803d?style=for-the-badge&logo=vercel)](https://drpdwnweb.vercel.app)
[![Dataset](https://img.shields.io/badge/Audit%20Records-69%20Paras%20%7C%208%20Depts-2563eb?style=for-the-badge)](#data-schema--dictionary)
[![Stack](https://img.shields.io/badge/Stack-HTML%20%7C%20CSS%20%7C%20Vanilla%20JS-0f766e?style=for-the-badge)](#quickstart)
[![License](https://img.shields.io/badge/License-All%20Rights%20Reserved-475569?style=for-the-badge)](#license--contact)

```mermaid
flowchart LR
    S1["1. Department<br/>(8 Categories)"] --> S2["2. English Heading<br/>(Dependent Dropdown)"]
    S2 --> S3["3. Tamil Heading<br/>(தணிக்கைப் பொருள்)"]
    S3 --> S4["4. Specific Item<br/>(S.No Selection)"]
    S4 --> S5["5. Result Viewer<br/>(Audit Para / Audit Slip + Copy)"]
```

---

## ⚡ Quickstart

Open the live deployment at [**drpdwnweb.vercel.app**](https://drpdwnweb.vercel.app) or run locally with any static HTTP server:

```bash
git clone https://github.com/Imagiyy/mpcs-cooperative-audit-viewer.git
cd mpcs-cooperative-audit-viewer
python3 -m http.server 8000
# Open http://localhost:8000 in your browser
```

---

## ✨ Key Features

- **5-Step Dependent Cascading Filter:** Progressively filters Department → English Heading → Tamil Heading → Audit Item (`S.No`) without manual scrolling.
- **Instant Bilingual Global Search:** Real-time matching across `S.No`, English headings, and Tamil Unicode keywords (e.g., `EPF`, `Form 34`).
- **Para / Slip View Switcher & One-Click Copy:** Toggle seamlessly between statutory **Audit Para** (`பத்தி`) and **Audit Slip** (`குறிப்பு`) text formatted for official reporting.

---

## 📊 Data Schema & Dictionary

Powered by bundled structured datasets (`data.json`, `data.js`, `hierarchy.json`) exported from `Jinna MPCS_Slips_Paras.xlsx`:

| Field | Type | Description |
| :--- | :--- | :--- |
| `sno` | `number` | Unique statutory audit item serial number (`1–69`) |
| `department` | `string` | Cooperative audit department name (8 total) |
| `heading_en` | `string` | English inspection heading description |
| `heading_ta` | `string` | Tamil inspection heading (`தமிழ் தலைப்பு`) |
| `slip` | `string` | Detailed Tamil **Audit Slip** (`தணிக்கைக் குறிப்பு`) text |
| `para` | `string` | Formal Tamil **Audit Para** (`தணிக்கைப் பத்தி`) text |

<details>
<summary>📂 Repository files</summary>

```text
mpcs-cooperative-audit-viewer/
├── index.html                  # Semantic UI shell, stats bar, search overlay & 5-step grid
├── app.js                      # Cascading dropdown controller, global search & clipboard helper
├── styles.css                  # Responsive dashboard layout & Tamil typography styling
├── data.js / data.json         # 69 structured bilingual para/slip records
├── hierarchy.json              # Pre-grouped Department -> Heading lookup hierarchy
└── Jinna MPCS_Slips_Paras.xlsx # Source reference spreadsheet
```

</details>

---

## 📄 License & Contact

**All Rights Reserved © 2026 [Imagiyy](https://github.com/Imagiyy).**

- **Live App:** [drpdwnweb.vercel.app](https://drpdwnweb.vercel.app)
- **Issues & Updates:** [GitHub Issues](https://github.com/Imagiyy/mpcs-cooperative-audit-viewer/issues)
- **Direct Contact:** [zuwiabrar@gmail.com](mailto:zuwiabrar@gmail.com)
