# API URLs — Personal Finance Tracker

**Base URL:** `http://localhost:8080`
**Header for all POST/PUT:** `Content-Type: application/json`

---

## 1. Get All Transactions

**Method:** `GET`
**URL:** `http://localhost:8080/api/transactions`
**Body:** None

---

## 2. Get Transaction by ID

**Method:** `GET`
**URL:** `http://localhost:8080/api/transactions/1`
**Body:** None

---

## 3. Create Transaction (POST)

**Method:** `POST`
**URL:** `http://localhost:8080/api/transactions`

**Body (Income Example):**
```json
{
  "title": "Monthly Salary",
  "description": "October salary",
  "amount": 5000.00,
  "type": "INCOME",
  "category": "Salary",
  "date": "2026-05-14"
}
```

**Body (Expense Example):**
```json
{
  "title": "Grocery Shopping",
  "description": "Weekly groceries",
  "amount": 150.00,
  "type": "EXPENSE",
  "category": "Food & Dining",
  "date": "2026-05-14"
}
```

**Allowed INCOME Categories:**
`Salary` | `Freelance` | `Investment` | `Business` | `Rental` | `Other`

**Allowed EXPENSE Categories:**
`Food & Dining` | `Housing` | `Transport` | `Entertainment` | `Healthcare` | `Shopping` | `Education` | `Utilities` | `Travel` | `Other`

---

## 4. Update Transaction (PUT)

**Method:** `PUT`
**URL:** `http://localhost:8080/api/transactions/1`

**Body:**
```json
{
  "title": "Updated Salary",
  "description": "Updated description",
  "amount": 6000.00,
  "type": "INCOME",
  "category": "Salary",
  "date": "2026-05-14"
}
```

---

## 5. Delete Transaction

**Method:** `DELETE`
**URL:** `http://localhost:8080/api/transactions/1`
**Body:** None

---

## 6. Get Financial Summary

**Method:** `GET`
**URL:** `http://localhost:8080/api/transactions/summary`
**Body:** None

**Response Example:**
```json
{
  "totalIncome": 5000.00,
  "totalExpenses": 1500.00,
  "netBalance": 3500.00,
  "savingsRate": 70.00,
  "expensesByCategory": {
    "Food & Dining": 500.00,
    "Transport": 300.00
  },
  "incomeByCategory": {
    "Salary": 5000.00
  },
  "monthlyIncome": [],
  "monthlyExpenses": []
}
```

---

## 7. Get Recent Transactions (Last 10)

**Method:** `GET`
**URL:** `http://localhost:8080/api/transactions/recent`
**Body:** None

---

## 8. AI Chat

**Method:** `POST`
**URL:** `http://localhost:8080/api/ai/chat`

**Body:**
```json
{
  "message": "How can I reduce my monthly expenses?"
}
```

**Response:**
```json
{
  "reply": "Based on your spending data, here are some tips..."
}
```

---

## 9. AI Insights (Auto-Analysis)

**Method:** `GET`
**URL:** `http://localhost:8080/api/ai/insights`
**Body:** None

**Response:**
```json
{
  "insights": "1. Financial Health Assessment... 2. Top Spending Insights..."
}
```

---

## Frontend

| Page | URL |
|------|-----|
| Dashboard | `http://localhost:8080` |
| Transactions | `http://localhost:8080` → Click Transactions |
| AI Advisor | `http://localhost:8080` → Click AI Advisor |
