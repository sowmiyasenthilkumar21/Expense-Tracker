# SpendWise - Personal Expense Tracker

SpendWise is a modern, production-ready, glassmorphic personal wealth management web application. It allows users to log income and expenses, monitor monthly savings rates, establish warning threshold budget alert parameters, review visual analytics, and export statements to CSV sheets or styled PDFs.

---

## Key Features

1. **Vibrant & Modern UI/UX**
   - Sleek responsive glassmorphic cards with soft gradients.
   - Micro-interactions, slide animations, and full mobile dashboard adaptability.
   - Dark Mode toggle with persistent browser storage sync.
2. **Flexible Dual-API Architecture**
   - **Mock database mode (Default)**: Runs completely in the browser utilizing `localStorage` to emulate latencies and store records securely without server configurations.
   - **Full Express + SQLite Server mode**: Stores records in a local SQLite file database through a REST API server.
3. **Budget Limit Warnings**
   - Real-time warnings (custom toast prompts and glowing panels) once monthly spending crosses defined threshold limits (e.g. 80% or budget overflow).
4. **Statement Export Centre**
   - Generates structured PDF audit reports incorporating profiles, balance aggregates, category share tables, and complete item ledgers.
   - Supports direct CSV spreadsheet sheet downloads.
5. **Interactive Recharts Visuals**
   - Expense share breakdown pie charts.
   - 6-month income versus expenditure bar charts.
   - Cumulative month-to-date spending curves plotted against the budget limit.

---

## Project Structure

```text
d:/Expense tracker/
├── README.md                       # Setup and features manual
├── package.json                    # Frontend package dependencies & scripts
├── vite.config.ts                  # Vite configs (dev proxies)
├── tailwind.config.js              # Tailwind custom theme mapping
├── index.html                      # DOM mounting page
├── src/
│   ├── main.tsx                    # React context bootstrapper
│   ├── App.tsx                     # Main layout & router tab panels
│   ├── index.css                   # Custom stylesheets & colors variables
│   ├── types.ts                    # TypeScript types
│   ├── context/
│   │   ├── ThemeContext.tsx        # Persistent theme toggler
│   │   ├── AuthContext.tsx         # Register/login session states
│   │   └── ExpenseContext.tsx      # CRUD, filters, and real-time warnings
│   ├── services/
│   │   ├── api.ts                  # Unified API router
│   │   └── mockApi.ts              # LocalStorage mock DB simulator
│   ├── components/
│   │   ├── ui/                     # Card, Button, Input, Select, ToastContainer
│   │   ├── layout/                 # Navbar, ProtectedRoute
│   │   ├── dashboard/              # StatsCards, BudgetProgress, QuickAddForm, RecentExpenses
│   │   ├── expenses/               # ExpenseForm, ExpenseFilters, ExpenseTable
│   │   ├── analytics/              # AnalyticsCharts
│   │   └── profile/                # ProfileSettings
│   └── utils/
│       ├── pdfGenerator.ts         # Styled jsPDF statement builder
│       └── csvExporter.ts          # Spreadsheet formatter
└── server/
    ├── package.json                # Express & SQLite package dependencies
    ├── db.js                       # SQLite driver and auto-seeder
    └── server.js                   # REST API routes & JWT authenticator
```

---

## Getting Started

### Option A: Local Mock Mode (Zero Configuration Setup)

This mode runs 100% in your browser client. There is no database or server to spin up. It comes pre-seeded with 6 months of historical transactions for immediate evaluation!

1. Install frontend packages from the workspace root:
   ```bash
   npm install
   ```
2. Launch Vite development server:
   ```bash
   npm run dev
   ```
3. Open the browser to [http://localhost:3000](http://localhost:3000).
4. Register a new user, or log in with the pre-seeded account:
   - **Email**: `demo@example.com`
   - **Password**: `password123`

---

### Option B: Node.js Express + SQLite Server Mode

This mode routes all actions to an Express server backing into a local SQLite `expenses.db` database.

#### Step 1: Start the Backend Server
1. Move to the server directory:
   ```bash
   cd server
   ```
2. Install database and Express packages:
   ```bash
   npm install
   ```
3. Boot the server (will automatically create and seed `expenses.db` if it doesn't exist):
   ```bash
   npm start
   ```
   The backend will launch on `http://localhost:5000`.

#### Step 2: Configure and Run the Frontend
1. Create a `.env` file in the workspace root folder:
   ```env
   VITE_USE_MOCK=false
   ```
   *(Alternatively, modify the `USE_MOCK` constant directly at the top of [api.ts](file:///d:/Expense%20tracker/src/services/api.ts) to read `false`).*
2. Install packages in the root:
   ```bash
   npm install
   ```
3. Run the development server (Vite will proxy API queries to port 5000):
   ```bash
   npm run dev
   ```
4. Access [http://localhost:3000](http://localhost:3000). Log in with the pre-seeded credentials `demo@example.com` / `password123` (loaded directly from SQLite!).
