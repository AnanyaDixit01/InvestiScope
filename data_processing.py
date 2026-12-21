"""Load and clean price data."""
import pandas as pd

ALIASES = {"closing price": "close", "closing_price": "close", "close price": "close"}


def load_and_clean(source):
    """Return (clean long-format DataFrame, list of cleaning notes)."""
    df = pd.read_csv(source, dtype=str)
    df.columns = [ALIASES.get(c.strip().lower(), c.strip().lower()) for c in df.columns]
    missing = {"date", "ticker", "close"} - set(df.columns)
    if missing:
        raise ValueError(f"Missing columns: {', '.join(sorted(missing))}")

    total = len(df)
    text = df["date"].str.strip()
    iso = text.str.match(r"\d{4}-", na=False)
    # YYYY-MM-DD is read as is; anything else is treated as day-first
    dates = pd.to_datetime(text.where(iso), format="%Y-%m-%d", errors="coerce")
    other = pd.to_datetime(text.where(~iso), dayfirst=True, errors="coerce", format="mixed")
    df["date"] = dates.fillna(other)
    df["ticker"] = df["ticker"].str.strip().str.upper()
    df["close"] = pd.to_numeric(df["close"].str.replace(",", ""), errors="coerce")

    df = df.dropna(subset=["date", "ticker", "close"])
    df = df[(df["close"] > 0) & (df["close"] < float("inf")) & (df["ticker"] != "")]
    invalid = total - len(df)
    before = len(df)
    df = df.drop_duplicates(["date", "ticker"], keep="last")

    notes = [f"{invalid} invalid or missing rows removed",
             f"{before - len(df)} duplicate rows removed"]
    return df[["date", "ticker", "close"]].sort_values(["ticker", "date"]), notes


def price_table(df):
    """Dates x tickers, keeping only dates where every asset has a price."""
    wide = df.pivot(index="date", columns="ticker", values="close").sort_index()
    common = wide.dropna()
    if len(common) < 3:
        raise ValueError("Need at least 3 dates shared by all selected assets.")
    return common, len(wide) - len(common)
