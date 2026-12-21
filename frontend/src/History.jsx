import { useEffect, useState } from 'react'

const pct = (v) => (v === null ? 'n/a' : `${(v * 100).toFixed(2)}%`)

export default function History({ result }) {
  const [items, setItems] = useState([])
  const [message, setMessage] = useState('')

  async function load() {
    const response = await fetch('/api/reports')
    if (!response.ok) throw new Error()
    setItems(await response.json())
  }

  useEffect(() => { load().catch(() => setMessage('Could not load history.')) }, [])

  async function save() {
    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          start: result.prices[0].date,
          end: result.prices.at(-1).date,
          metrics: result.metrics,
        }),
      })
      if (!response.ok) throw new Error()
      await load()
      setMessage('Analysis saved.')
    } catch {
      setMessage('Could not save the analysis.')
    }
  }

  return (
    <section className="card scroll">
      <h3>Saved analyses</h3>
      <button onClick={save}>Save this analysis</button> <span role="status">{message}</span>
      <table>
        <thead>
          <tr><th>Saved (UTC)</th><th>Return</th><th>Volatility</th><th>Drawdown</th><th>Sharpe</th></tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id}>
              <td>{i.created_at}</td>
              <td>{pct(i.total_return)}</td>
              <td>{pct(i.volatility)}</td>
              <td>{pct(i.max_drawdown)}</td>
              <td>{i.sharpe === null ? 'n/a' : i.sharpe.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
