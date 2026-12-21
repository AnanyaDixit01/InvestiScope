import { useEffect, useState } from 'react'
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, Legend, CartesianGrid,
} from 'recharts'
import History from './History.jsx'

const COLORS = ['#2f80ed', '#e2863b', '#8b6bd1', '#2a9d8f', '#d1495b']
const color = (i) => COLORS[i % COLORS.length]
const pct = (v) => `${(v * 100).toFixed(2)}%`
const num = (v) => v.toFixed(2)
const show = (key, v) => (v === null ? 'n/a' : key === 'Sharpe ratio' ? num(v) : pct(v))
const VIEWS = {
  growth: ['Growth of 1 unit', num],
  prices: ['Prices', num],
  drawdown: ['Drawdown', pct],
}

function download(name, text) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }))
  link.download = name
  link.click()
  URL.revokeObjectURL(link.href)
}

export default function App() {
  const [file, setFile] = useState(null)
  const [weights, setWeights] = useState({})
  const [riskFree, setRiskFree] = useState(6)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [view, setView] = useState('growth')

  async function analyze(nextFile = file, nextWeights = weights) {
    setBusy(true)
    setError('')
    const form = new FormData()
    if (nextFile) form.append('file', nextFile)
    form.append('weights', JSON.stringify(nextWeights))
    form.append('risk_free', riskFree)
    try {
      const response = await fetch('/api/analyze', { method: 'POST', body: form })
      const body = await response.json().catch(() => {
        throw new Error('Could not reach the Python server. Check that it is running.')
      })
      if (!response.ok) throw new Error(body.detail?.[0]?.msg ?? body.detail)
      setResult(body)
      setWeights(body.weights)
    } catch (err) {
      setResult(null)
      setError(err.message)
    }
    setBusy(false)
  }

  useEffect(() => { analyze() }, [])

  function upload(event) {
    const next = event.target.files[0] ?? null
    setFile(next)
    setWeights({})
    analyze(next, {})
  }

  const total = Object.values(weights).reduce((sum, v) => sum + Number(v || 0), 0)
  const portfolio = result?.metrics.find((m) => m.Asset === 'PORTFOLIO')
  const keys = portfolio ? Object.keys(portfolio).filter((k) => k !== 'Asset') : []
  const series = result ? Object.keys(result[view][0]).filter((k) => k !== 'date') : []
  const slices = result
    ? result.tickers.map((t, i) => ({ name: t, value: result.weights[t], fill: color(i) }))
    : []
  const colorOf = (name) =>
    name === 'PORTFOLIO' ? '#102a43' : color(result.tickers.indexOf(name))

  function summary() {
    const lines = result.metrics.map((m) =>
      [m.Asset, m.Asset === 'PORTFOLIO' ? 100 : result.weights[m.Asset],
        ...keys.map((k) => m[k] ?? '')].join(','))
    return [['Asset', 'Weight %', ...keys].join(','), ...lines].join('\n')
  }

  return (
    <div className="layout">
      <aside>
        <h1>InvestiScope</h1>
        <label>Price data (CSV)
          <input type="file" accept=".csv" onChange={upload} />
        </label>
        {!file && <small>Showing fictional sample data.</small>}
        <h2>Weights (%)</h2>
        {Object.entries(weights).map(([ticker, value]) => (
          <label className="row" key={ticker}>{ticker}
            <input type="number" min="0" max="100" value={value}
              onChange={(e) => setWeights({ ...weights, [ticker]: e.target.value })} />
          </label>
        ))}
        {total > 0 && <small>Total: {num(total)}%</small>}
        <label className="row">Risk-free rate (%)
          <input type="number" value={riskFree} onChange={(e) => setRiskFree(e.target.value)} />
        </label>
        <button onClick={() => analyze()} disabled={busy}>
          {busy ? 'Analysing' : 'Analyse portfolio'}
        </button>
      </aside>

      <main>
        <header>
          <h2>Portfolio overview</h2>
          {result && <p>{result.prices[0].date} to {result.prices.at(-1).date}</p>}
        </header>
        {error && <p className="error" role="alert">{error}</p>}

        {result && (
          <>
            <div className="stats">
              {keys.map((k) => (
                <div className="card" key={k}>
                  <span>{k}</span>
                  <strong className={portfolio[k] < 0 ? 'down' : ''}>{show(k, portfolio[k])}</strong>
                </div>
              ))}
            </div>

            <section className="card">
              <nav>
                {Object.entries(VIEWS).map(([id, [title]]) => (
                  <button key={id} className={view === id ? 'tab active' : 'tab'}
                    onClick={() => setView(id)}>{title}</button>
                ))}
              </nav>
              <ResponsiveContainer width="100%" height={340}>
                <LineChart data={result[view]}>
                  <CartesianGrid stroke="#e6ebf1" vertical={false} />
                  <XAxis dataKey="date" minTickGap={60} />
                  <YAxis tickFormatter={VIEWS[view][1]} domain={['auto', 'auto']} width={70} />
                  <Tooltip formatter={VIEWS[view][1]} />
                  <Legend />
                  {series.map((n) => (
                    <Line key={n} dataKey={n} dot={false} isAnimationActive={false}
                      stroke={colorOf(n)} strokeWidth={n === 'PORTFOLIO' ? 3 : 1.5} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </section>

            <div className="pair">
              <section className="card">
                <h3>Allocation</h3>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={slices.filter((s) => s.value > 0)} dataKey="value"
                      innerRadius={60} outerRadius={90} />
                    <Tooltip formatter={(v) => `${v}%`} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </section>
              <section className="card">
                <h3>Contribution to total return</h3>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={result.contributions}>
                    <XAxis dataKey="asset" />
                    <YAxis tickFormatter={pct} width={70} />
                    <Tooltip formatter={pct} />
                    <Bar dataKey="value">
                      {result.contributions.map((c) => (
                        <Cell key={c.asset} fill={colorOf(c.asset)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </section>
            </div>

            <section className="card scroll">
              <h3>Asset comparison</h3>
              <table>
                <thead>
                  <tr><th>Asset</th>{keys.map((k) => <th key={k}>{k}</th>)}</tr>
                </thead>
                <tbody>
                  {result.metrics.map((m) => (
                    <tr key={m.Asset}>
                      <td>{m.Asset}</td>
                      {keys.map((k) => (
                        <td key={k} className={m[k] < 0 ? 'down' : ''}>{show(k, m[k])}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <History result={result} />

            <footer>
              <button onClick={() => download('portfolio_summary.csv', summary())}>Download summary</button>
              <button onClick={() => download('cleaned_prices.csv', result.cleaned_csv)}>Download cleaned data</button>
              <p>{result.notes.join('; ')}. Educational analysis, not investment advice.</p>
            </footer>
          </>
        )}
      </main>
    </div>
  )
}
