# InvestiScope
Web application that analyses the historical performance and risk of an investment portfolio.

## Screenshots

![Dashboard overview](screenshots/dashboard.png)

![Asset comparison](screenshots/comparisons.png)

## Stack
Python, Pandas, NumPy, FastAPI (REST API), SQLite (SQL), React, Recharts, Vite, Git.

## Features
CSV upload and cleaning, adjustable weights, return, volatility, drawdown and Sharpe ratio,
charts, CSV downloads and saved analysis history.

## API
- `POST /api/analyze` analyses a CSV (or the sample data)
- `POST /api/reports` saves an analysis
- `GET /api/reports` lists the latest ten

## Run (two terminals)
Backend:

    python -m venv .venv
    source .venv/Scripts/activate    # Mac/Linux: .venv/bin/activate
    python -m pip install -r requirements.txt
    python -m uvicorn api:app --reload

Frontend:

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173.

## Input
CSV with Date, Ticker, Close. A weight of 0 leaves an asset out.

## Assumptions and limitations
252 trading days, daily rebalancing, shared dates only. No fees, taxes or currency
conversion. Past performance does not predict returns. Sample data is fictional.
Educational project, not investment advice.
