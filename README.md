# Expense Tracker

A personal expense tracking web application developed as an Information Technology portfolio project.

## Project Overview

Expense Tracker is a web application that helps users manage daily expenses, organize spending by category, and understand their spending habits through summary cards and interactive charts.

The application provides two ways to access the system:

## Live Application

**Main Website:**  
https://simple-expense-tracker-rust.vercel.app/

The main application provides personal expense management features.

**Important:** Users must log in with an account before accessing the main dashboard and managing their personal expense records.

## Public Demo

**Demo Website:**  
https://simple-expense-tracker-rust.vercel.app/demo

**Recommended for recruiters and reviewers.**

The Public Demo allows visitors to explore the application's features without creating an account or logging in.

### How to Use the Demo

1. Open the Public Demo link.
2. No registration or login is required.
3. Try adding, editing, and deleting expense records.
4. Search, filter, and sort expense records.
5. Explore expense summaries and charts.

**Demo Notes:**
- Demo data is stored in the current browser using `localStorage`.
- Demo changes are separate from registered users' real expense records.
- Demo data is not saved to the Supabase database.
- Data is not shared between different browsers or devices.
- Use the **Reset Demo Data** button to restore the original sample records.

**Recommendation:** Recruiters and reviewers are encouraged to use the Public Demo to explore the application quickly without needing to register or log in.

## Features

### Public Demo
- No login required.
- Sample expense records.
- Add, edit, and delete expenses.
- Search expenses by description.
- Filter by category and date range.
- Sort by date or amount.
- Expense summary dashboard.
- Category spending chart.
- Daily expense chart.
- Browser-based data persistence.

### Registered User Mode
- User registration and authentication.
- Personal expense management.
- Create, read, update, and delete expense records.
- Expense categories.
- Dashboard summaries and charts.
- Search, filter, and sort records.

## Expense Categories

- Accommodation (ที่พัก)
- Entertainment (บันเทิง)
- Food (อาหาร)
- Education (การศึกษา)
- Shopping (ช้อปปิ้ง)
- Health (สุขภาพ)
- Travel (เดินทาง)
- Other (อื่นๆ)

## Tech Stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS
- **Backend and Database:** Supabase
- **Authentication:** Supabase Auth
- **Data Visualization:** Recharts
- **Deployment:** Vercel
- **Version Control:** Git and GitHub

## Getting Started

### Prerequisites

- Node.js
- npm
- A Supabase project for registered-user features

### Installation

Clone the repository:

```bash
git clone https://github.com/Phanuphong09/simple-expense-tracker.git
```

Navigate to the project directory:

```bash
cd simple-expense-tracker
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Use your own Supabase project credentials. Never commit `.env.local` or expose private credentials.

### Run the Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### Production Build

```bash
npm run build
```

## Project Structure

```text
src/
└── app/
    ├── api/
    ├── dashboard/
    ├── demo/
    ├── login/
    ├── layout.tsx
    └── page.tsx
```

- `dashboard/` — Authenticated user dashboard.
- `demo/` — Public demo mode using browser-local data.
- `login/` — User authentication page.
- `api/` — Application API routes.

## Developer

**PHANUPHONG RUPHINIT**  
Information Technology Student

- GitHub: https://github.com/Phanuphong09
- Main Website: https://simple-expense-tracker-rust.vercel.app/
- Public Demo: https://simple-expense-tracker-rust.vercel.app/demo

---

Developed as an IT portfolio project to demonstrate web application development, database integration, authentication, and data visualization.
