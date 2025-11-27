### 2\. Frontend README

**File Location:** `frontend/README.md`

-----

#  School Payments Dashboard - Frontend

The admin interface for the School Payments Reporting Engine. Built with Next.js 14, this dashboard provides real-time visualization of financial data, transaction management, and developer tools.

## Architecture

  * **Framework:** Next.js 14 (App Router) for server-side rendering and routing.
  * **UI Library:** Shadcn UI + Tailwind CSS for a modern, accessible design.
  * **State Management:** React Hooks (`useState`, `useEffect`) for managing data fetching and UI state.

##  Key Features

### 1\. High-Performance Dashboard

  * **Visual Metrics:** Displays "Total Revenue" vs "Pending Dues" with clear visual cues.
  * **Data Grid:** Interactive table with badges for payment status.
  * **Server-Side Pagination:** The UI handles large datasets by requesting specific "pages" from the API, keeping the browser memory footprint low.

### 2\. Role-Based Developer Portal

  * **Developer Toggle:** A dedicated switch to enable "Developer Mode".
  * **Data Masking:** Hides sensitive `errorLog` JSON (Gateway debug info) by default.
  * **Conditional Rendering:** Only reveals raw technical logs when the mode is active, simulating Role-Based Access Control (RBAC).

### 3\. Interactive UX

  * **Drill-Down:** Clicking a row navigates to a dynamic details page (`/transactions/[id]`) showing the full receipt.
  * **Export Trigger:** Integrated button to trigger the backend asynchronous export job.

##  Tech Stack

| Component | Technology | Reason for Choice |
| :--- | :--- | :--- |
| **Framework** | Next.js 14 | Best-in-class SSR/CSR capabilities and routing. |
| **Styling** | Tailwind CSS | Rapid UI development with utility classes. |
| **Components** | Shadcn UI | Accessible, copy-paste components based on Radix UI. |
| **HTTP Client** | Fetch API | Native browser API for communicating with the NestJS backend. |

##  Setup & Installation

### Prerequisites

  * Node.js (v18+)
  * **The Backend must be running** on port 3000.

### Installation & Run

```bash
# Install dependencies
npm install

# Start Development Server
npm run dev
```

  * The frontend runs on `http://localhost:3001` (Next.js automatically switches ports if 3000 is occupied by the backend).

##  Design Strategies

### Handling Large Data Influx

Instead of downloading all 5,000+ records at once, we implemented **Pagination logic**. The component requests `?page=1&limit=10`. This ensures the application remains fast and responsive regardless of how large the database grows.

### Simulated RBAC (Role-Based Access Control)

We implemented a client-side state toggle (`devMode`) to demonstrate how sensitive data should be handled. In a production scenario, this state would be derived from a User's JWT token role (e.g., `user.role === 'ADMIN'`).

##  Project Structure

```text
frontend/
├── public/                         # Static Assets
├── src/
│   ├── app/
│   │   ├── transactions/           # Feature Routes
│   │   │   └── [id]          # (Transaction Details Page)
│   │   ├── favicon.ico
│   │   ├── globals.css             # Global Styles
│   │   ├── layout.tsx              # Root Layout
│   │   └── page.tsx                # Main Dashboard Page
│   ├── components/
│   │   └── ui/                     # Shadcn UI Components
│   │       ├── badge.tsx
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── label.tsx
│   │       ├── select.tsx
│   │       ├── switch.tsx
│   │       └── table.tsx
│   └── lib/                        # Utilities
│       └── utils.ts
├── components.json                 # Shadcn UI Configuration
├── next.config.ts                  # Next.js Configuration
├── package.json
├── postcss.config.mjs
└── tailwind.config.ts
```

## 🔮 Future Improvements

  * **Visualizations:** Integrate `Chart.js` or `Recharts` to visualize Revenue Trends over time.
  * **Authentication UI:** Add a Login screen to replace the simulated Developer Toggle.