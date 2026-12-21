"""REST API. Run with: python -m uvicorn api:app --reload"""
import json
from pathlib import Path

import pandas as pd
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from pydantic import BaseModel

import database
import portfolio_metrics as pm
from data_processing import load_and_clean, price_table

app = FastAPI(title="InvestiScope API")
SAMPLE = Path(__file__).parent / "data" / "sample_prices.csv"


def rows(frame):
    out = frame.copy()
    out.insert(0, "date", out.index.strftime("%Y-%m-%d"))
    return out.to_dict("records")


@app.post("/api/analyze")
def analyze(file: UploadFile | None = File(None), weights: str = Form("{}"),
            risk_free: float = Form(6.0)):
    try:
        data, notes = load_and_clean(file.file if file else SAMPLE)
        tickers = sorted(data["ticker"].unique())
        raw = {t: float(v or 0) for t, v in json.loads(weights).items() if t in tickers}
        if not raw:
            raw = {t: 100 / len(tickers) for t in tickers}
        if any(v < 0 for v in raw.values()) or abs(sum(raw.values()) - 100) > 0.05:
            raise ValueError(f"Weights total {sum(raw.values()):.2f}%. "
                             "They must be non-negative and total 100%.")
        chosen = [t for t in tickers if raw.get(t, 0) > 0]
        w = {t: raw[t] / sum(raw.values()) for t in chosen}
        data = data[data["ticker"].isin(chosen)]
        prices, skipped = price_table(data)
        returns = pm.daily_returns(prices)
        port = pm.portfolio_returns(returns, w)
        start, rf = prices.index[0], risk_free / 100

        series = {t: returns[t] for t in chosen} | {"PORTFOLIO": port}
        wealth = pd.DataFrame({n: pm.growth(r, start) for n, r in series.items()})
        metrics = []
        for name, r in series.items():
            m = {k: (None if pd.isna(v) else float(v))
                 for k, v in pm.metrics(r, start, rf).items()}
            metrics.append({"Asset": name, **m})
    except (ValueError, TypeError, AttributeError, pd.errors.ParserError) as err:
        raise HTTPException(400, str(err))

    if skipped:
        notes.append(f"{skipped} dates skipped because an asset had no price")
    return {
        "tickers": tickers,
        "weights": {t: round(raw.get(t, 0), 2) for t in tickers},
        "notes": notes,
        "metrics": metrics,
        "prices": rows(prices),
        "growth": rows(wealth),
        "drawdown": rows(pm.drawdown(wealth)),
        "contributions": [{"asset": t, "value": float(v)}
                          for t, v in pm.contributions(returns, w).items()],
        "cleaned_csv": data.to_csv(index=False),
    }


class Report(BaseModel):
    start: str
    end: str
    metrics: list[dict]


@app.post("/api/reports", status_code=201)
def save_report(report: Report):
    try:
        return {"id": database.save(report.start, report.end, report.metrics)}
    except KeyError as err:
        raise HTTPException(400, f"Missing field: {err}")


@app.get("/api/reports")
def list_reports():
    return database.history()
