# InvestiScope – Portfolio Performance & Risk Analyzer

**A full-stack financial analytics application to evaluate investment portfolio performance, understand risk, and compare asset-level contributions.**

InvestiScope helps users analyze historical investment data through an interactive dashboard. By uploading historical asset prices and configuring portfolio weights, users can explore returns, volatility, maximum drawdown, and Sharpe ratio through visualizations and detailed performance metrics.

---

## Dashboard Preview

![InvestiScope Dashboard](screenshots/dashboard.png)

![Asset Comparison](screenshots/comparisons.png)

---

## Key Features

- **Portfolio Analysis:** Analyze the historical performance of a multi-asset investment portfolio.
- **CSV Upload & Data Cleaning:** Upload historical price data with validation and preprocessing.
- **Custom Portfolio Allocation:** Adjust asset weights to evaluate different portfolio compositions.
- **Performance Metrics:** Calculate total returns and annualized returns.
- **Risk Assessment:** Evaluate annualized volatility, maximum drawdown, and Sharpe ratio.
- **Interactive Visualizations:** Explore portfolio performance and asset comparisons using charts.
- **CSV Export:** Download analysis results for further examination.
- **Analysis History:** Save and retrieve previous portfolio analysis reports using SQLite.

---

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite |
| Data Visualization | Recharts |
| Backend | Python, FastAPI |
| Data Analysis | Pandas, NumPy |
| Database | SQLite |
| API Communication | REST API |
| Version Control | Git, GitHub |

---

## System Architecture

```text
             User
              |
              v
      React Dashboard
         (Vite)
              |
          REST API
              |
              v
       FastAPI Backend
              |
       Data Processing
         Pandas / NumPy
              |
              v
      Portfolio Metrics
              |
       +------+------+
       |             |
       v             v
   Analysis       SQLite
   Results        Database
       |
       v
  Interactive Charts
   & CSV Downloads
```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/analyze` | Analyzes uploaded CSV data or sample data. |
| POST | `/api/reports` | Saves a portfolio analysis report. |
| GET | `/api/reports` | Retrieves the latest 10 saved reports. |

FastAPI interactive documentation is available at:

`http://localhost:8000/docs`

---

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 20.19+ (or 22.12+) and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/AnanyaDixit01/InvestiScope.git
cd InvestiScope
```

### 2. Set Up the Backend

Create and activate a virtual environment.

**Windows (PowerShell):**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

**Windows (Git Bash):**

```bash
python -m venv .venv
source .venv/Scripts/activate
```

**macOS / Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies and start the backend:

```bash
python -m pip install -r requirements.txt
python -m uvicorn api:app --reload
```

Backend URL: `http://localhost:8000`

### 3. Set Up the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

Keep both servers running while using the application.

---

## Input Data Format

InvestiScope accepts CSV files containing historical asset price information.

Required columns:

| Column | Description | Example |
|---|---|---|
| Date | Historical price date | 2025-01-02 |
| Ticker | Asset identifier | AAPL |
| Close | Closing price | 243.85 |

Example:

```csv
Date,Ticker,Close
2025-01-02,AAPL,243.85
2025-01-03,AAPL,243.36
2025-01-02,MSFT,418.58
2025-01-03,MSFT,423.35
```

A portfolio weight of `0%` excludes that asset from the selected portfolio.

---

## Financial Metrics

| Metric | Description |
|---|---|
| Total Return | Measures the overall percentage change in portfolio value. |
| Annualized Return | Represents the compounded return scaled to an annual period. |
| Volatility | Measures the variability of investment returns. |
| Maximum Drawdown | Measures the largest peak-to-trough decline. |
| Sharpe Ratio | Evaluates risk-adjusted returns relative to the configured risk-free rate. |

---

## Assumptions & Limitations

- Uses 252 trading days for annualization.
- Assumes daily portfolio rebalancing.
- Uses only dates shared across all selected assets.
- Does not account for transaction fees, taxes, or currency conversion.
- Uses historical price data rather than live market prices.
- Bundled sample data is fictional.

**Disclaimer:** InvestiScope is an educational software project and does not provide financial advice or investment recommendations. Past performance does not guarantee future results.

---

## Future Scope

Potential enhancements include:

- Integration with live financial market data.
- Additional portfolio risk indicators.
- Configurable portfolio rebalancing strategies.
- Transaction cost and tax modelling.

---

## License

This project is licensed under the [MIT License](LICENSE).

---

## Author

**Ananya Dixit**

https://github.com/AnanyaDixit01

---

*Built to explore the intersection of software engineering, financial analytics, and data-driven decision-making.*
