# Personal Finance Tracker

A full-stack web application to track personal finances with a live dashboard, interactive charts, and an AI-powered financial advisor.

## Features

- **Dashboard** — Net balance, total income/expenses, savings rate at a glance
- **Transactions** — Create, view, edit, and delete income and expense records with category tagging
- **Charts** — Monthly income vs. expenses bar chart and expense breakdown doughnut chart (Chart.js)
- **AI Advisor** — Chat with Claude (Anthropic) for personalized budgeting insights and recommendations

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML, CSS, Vanilla JavaScript, Chart.js |
| Backend | Java 17, Spring Boot 3 |
| Database | MySQL 8 |
| AI | Anthropic Claude API (claude-sonnet-4-6) |

## Prerequisites

- Java 17+
- Maven 3.6+
- MySQL 8+
- (Optional) Anthropic API key for AI features — [console.anthropic.com](https://console.anthropic.com)

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/personal-finance-tracker.git
cd personal-finance-tracker
```

### 2. Configure local credentials

Copy the example file and fill in your values:

```bash
cp src/main/resources/application-local.properties.example \
   src/main/resources/application-local.properties
```

Edit `application-local.properties`:

```properties
spring.datasource.username=root
spring.datasource.password=your_mysql_password

# Optional — required only for AI features
anthropic.api.key=sk-ant-...
```

> `application-local.properties` is listed in `.gitignore` and will never be committed.

### 3. Run the application

```bash
./mvnw spring-boot:run
```

The app starts on [http://localhost:8080](http://localhost:8080).

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/transactions` | List all transactions |
| POST | `/api/transactions` | Create a transaction |
| PUT | `/api/transactions/{id}` | Update a transaction |
| DELETE | `/api/transactions/{id}` | Delete a transaction |
| GET | `/api/transactions/summary` | Financial summary |
| GET | `/api/transactions/recent` | 10 most recent transactions |
| POST | `/api/ai/chat` | Chat with AI advisor |
| GET | `/api/ai/insights` | Generate AI insights |

## Environment Variables

You can also supply configuration via environment variables instead of the local properties file:

| Variable | Description |
|----------|-------------|
| `DB_URL` | JDBC URL for MySQL |
| `DB_USERNAME` | MySQL username |
| `DB_PASSWORD` | MySQL password |
| `ANTHROPIC_API_KEY` | Anthropic API key |
