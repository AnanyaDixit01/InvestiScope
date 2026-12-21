"""Return and risk calculations."""
import numpy as np
import pandas as pd

TRADING_DAYS = 252


def daily_returns(prices):
    return prices.pct_change().iloc[1:]


def portfolio_returns(returns, weights):
    """Weighted daily return. Assumes weights are rebalanced every day."""
    w = pd.Series(weights, dtype=float).reindex(returns.columns)
    if w.isna().any() or (w < 0).any() or not np.isclose(w.sum(), 1):
        raise ValueError("Weights must be non-negative and total 100%.")
    return returns @ w


def growth(returns, start_date):
    """Value of 1 unit invested on start_date."""
    start = pd.Series([1.0], index=[start_date])
    return pd.concat([start, (1 + returns).cumprod()])


def drawdown(wealth):
    return wealth / wealth.cummax() - 1


def metrics(returns, start_date, risk_free=0.0):
    wealth = growth(returns, start_date)
    std = returns.std()
    excess = returns.mean() - risk_free / TRADING_DAYS
    return {
        "Total return": wealth.iloc[-1] - 1,
        "Annualised return": wealth.iloc[-1] ** (TRADING_DAYS / len(returns)) - 1,
        "Annualised volatility": std * np.sqrt(TRADING_DAYS),
        "Maximum drawdown": drawdown(wealth).min(),
        "Sharpe ratio": excess / std * np.sqrt(TRADING_DAYS) if std > 1e-12 else np.nan,
    }


def contributions(returns, weights):
    """Each asset's share of total return; the values add up to it."""
    w = pd.Series(weights).reindex(returns.columns)
    previous = (1 + returns @ w).cumprod().shift(1, fill_value=1.0)
    return (returns * w).mul(previous, axis=0).sum()
