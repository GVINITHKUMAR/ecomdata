# EcomData — Ecommerce Data Engineering Platform

A full-stack ecommerce data engineering project built with **Next.js 15**, **TypeScript**, **Tailwind CSS**, **Recharts**, **Firebase Firestore**, and a **Python ETL pipeline**. Deploy the frontend to **Vercel**.

## Features

| Module | Capabilities |
|--------|-------------|
| **Products** | Add, view, delete products stored in Firestore |
| **Orders** | Create orders, calculate total revenue, store in Firestore |
| **Analytics** | Revenue cards, monthly sales chart, category pie chart |
| **ETL** | Extract from Firestore → clean → transform → CSV export |

## Project Structure

```
Warehouse/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── page.tsx            # Dashboard home
│   │   ├── products/           # Product listing & form
│   │   ├── orders/             # Order listing & form
│   │   └── analytics/          # Analytics dashboard
│   ├── components/
│   │   ├── analytics/          # Charts & stat cards
│   │   ├── layout/             # Sidebar, Navbar, PageHeader
│   │   ├── orders/             # OrderForm, OrderTable
│   │   ├── products/           # ProductForm, ProductTable
│   │   └── ui/                 # Button, Card, Input, Select
│   ├── lib/
│   │   ├── firebase.ts         # Firebase modular SDK init
│   │   ├── firestore/          # products.ts, orders.ts
│   │   └── analytics.ts        # Analytics helpers
│   └── types/                  # TypeScript interfaces
├── etl/
│   ├── etl_pipeline.py         # Python ETL pipeline
│   ├── requirements.txt
│   └── output/                 # Generated CSV files
├── firebase/
│   └── serviceAccountKey.json  # (you add this — not committed)
├── firestore.rules
├── .env.example
└── vercel.json
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) 18+ and npm
- [Python](https://www.python.org/) 3.10+
- A [Firebase](https://console.firebase.google.com/) project
- A [Vercel](https://vercel.com/) account (for deployment)

---

## 1. Connect Firebase

### Create a Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com/) → **Create a project**.
2. Enable **Cloud Firestore** → Create database → Start in **test mode** (or use the rules in `firestore.rules`).
3. Register a **Web app** (</> icon) and copy the config values.

### Configure the Next.js frontend

1. Copy the environment template:

   ```bash
   cp .env.example .env.local
   ```

2. Fill in `.env.local` with your Firebase web app config:

   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=...
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
   NEXT_PUBLIC_FIREBASE_APP_ID=...
   ```

### Configure the Python ETL pipeline

1. In Firebase Console → **Project Settings** → **Service accounts** → **Generate new private key**.
2. Save the JSON file as:

   ```
   firebase/serviceAccountKey.json
   ```

   > Never commit this file. It is listed in `.gitignore`.

### Deploy Firestore rules (optional)

```bash
# If you use Firebase CLI
firebase deploy --only firestore:rules
```

Or paste the contents of `firestore.rules` into the Firebase Console → Firestore → Rules tab.

---

## 2. Run Locally

### Frontend (Next.js)

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Route | Description |
|-------|-------------|
| `/` | Dashboard overview |
| `/products` | Product listing |
| `/products/new` | Add product form |
| `/orders` | Orders & revenue |
| `/orders/new` | Create order form |
| `/analytics` | Charts & statistics |

### ETL Pipeline (Python)

```bash
cd etl

# Create virtual environment (recommended)
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the pipeline
python etl_pipeline.py
```

**ETL steps:**

1. Extract — reads `products` and `orders` from Firestore
2. Clean — fills missing values, removes duplicate IDs
3. Transform — adds `discount_price` (10% off) and `tax_price` (8% tax)
4. Analytics — prints summary JSON to console
5. Load — saves CSV files to `etl/output/`:
   - `products_transformed.csv`
   - `orders_transformed.csv`
   - `analytics_summary.json`

---

## 3. Deploy on Vercel

### Option A: Vercel Dashboard (recommended for beginners)

1. Push your project to **GitHub** (exclude `.env.local` and `serviceAccountKey.json`).
2. Go to [vercel.com](https://vercel.com/) → **Add New Project** → Import your repo.
3. Framework preset: **Next.js** (auto-detected).
4. Add **Environment Variables** (same keys as `.env.local`):

   | Name | Value |
   |------|-------|
   | `NEXT_PUBLIC_FIREBASE_API_KEY` | from Firebase |
   | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | from Firebase |
   | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | from Firebase |
   | `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | from Firebase |
   | `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | from Firebase |
   | `NEXT_PUBLIC_FIREBASE_APP_ID` | from Firebase |

5. Click **Deploy**.

### Option B: Vercel CLI

```bash
npm i -g vercel
vercel login
vercel
```

Follow prompts and add environment variables when asked.

### Post-deployment checklist

- [ ] Firestore rules allow read/write (or use Firebase Auth in production)
- [ ] All `NEXT_PUBLIC_*` env vars are set in Vercel project settings
- [ ] Test adding a product and creating an order on the live URL
- [ ] ETL runs locally or on a scheduler (ETL is not deployed to Vercel by default)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, React 19, TypeScript |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Database | Firebase Firestore (modular SDK v11) |
| ETL | Python, pandas, firebase-admin |
| Deployment | Vercel |

---

## Environment Variables

| Variable | Used by | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Next.js | Firebase web API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Next.js | Auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Next.js | Project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Next.js | Storage bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Next.js | Sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Next.js | App ID |

The ETL pipeline uses `firebase/serviceAccountKey.json` instead of env vars.

---

## Firestore Collections

### `products`

```json
{
  "name": "Wireless Headphones",
  "description": "Noise-cancelling over-ear headphones",
  "price": 99.99,
  "category": "Electronics",
  "stock": 50,
  "createdAt": "<Timestamp>"
}
```

### `orders`

```json
{
  "customerName": "Jane Doe",
  "customerEmail": "jane@example.com",
  "items": [
    {
      "productId": "abc123",
      "productName": "Wireless Headphones",
      "quantity": 2,
      "unitPrice": 99.99
    }
  ],
  "totalAmount": 199.98,
  "status": "completed",
  "createdAt": "<Timestamp>"
}
```

---

## License

MIT — free to use for learning and portfolio projects.
