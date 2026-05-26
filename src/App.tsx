import { useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import ReactMarkdown from 'react-markdown'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

export default function App() {
  const [repoUrl, setRepoUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [report, setReport] = useState('')
  const [error, setError] = useState('')
  const [elapsed, setElapsed] = useState(0)

  const analyze = async () => {
    if (!repoUrl.match(/github\.com\/[\w-]+\/[\w.-]+/)) {
      setError('Please enter a valid GitHub URL (https://github.com/owner/repo)')
      return
    }
    setLoading(true)
    setError('')
    setReport('')
    const start = Date.now()
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000)

    try {
      const { data, error } = await supabase.functions.invoke('analyze-repo', {
        body: { repo_url: repoUrl }
      })
      if (error) throw error
      if (data?.error) throw new Error(data.error)
      setReport(data.report_md)
    } catch (e: any) {
      setError(String(e?.message || e))
    } finally {
      clearInterval(timer)
      setLoading(false)
      setElapsed(0)
    }
  }

  return (
    <div style={s.page}>
      <header style={s.header}>
        <h1 style={s.title}>REPOMIND v2</h1>
        <p style={s.subtitle}>Repo-scale code intelligence on AMD MI300X · Qwen3-Coder-Next-FP8 · 256K context</p>
      </header>

      <section style={s.hero}>
        <input
          type="text"
          placeholder="https://github.com/owner/repo"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !loading && analyze()}
          style={s.input}
          disabled={loading}
        />
        <button onClick={analyze} disabled={loading || !repoUrl} style={s.btn}>
          {loading ? `Analyzing… ${elapsed}s` : 'Analyze Repository'}
        </button>
      </section>

      {error && <div style={s.err}>⚠ {error}</div>}

      {loading && (
        <div style={s.loading}>
          <div style={s.spinner} />
          <span>Querying MI300X via Supabase edge function… {elapsed}s elapsed</span>
        </div>
      )}

      {report && (
        <article style={s.report}>
          <ReactMarkdown>{report}</ReactMarkdown>
        </article>
      )}

      <footer style={s.footer}>
        Built on AMD MI300X · Tashkent → ATL1 · MIT
      </footer>
    </div>
  )
}

const s: Record<string, React.CSSProperties> = {
  page: { minHeight: '100vh', background: 'radial-gradient(ellipse at top, #0d1230 0%, #050810 60%)', color: '#e8eaf0', fontFamily: '"IBM Plex Mono", "SF Mono", Menlo, monospace', padding: '2rem 1.5rem', maxWidth: '960px', margin: '0 auto' },
  header: { textAlign: 'center', marginBottom: '2.5rem' },
  title: { fontSize: '3rem', margin: 0, background: 'linear-gradient(90deg, #14b8a6 0%, #8b5cf6 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: 700, letterSpacing: '-0.02em' },
  subtitle: { color: '#7a86a3', fontSize: '0.85rem', marginTop: '0.5rem' },
  hero: { display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' },
  input: { flex: 1, padding: '0.95rem 1.1rem', background: 'rgba(20, 25, 50, 0.6)', border: '1px solid rgba(139, 92, 246, 0.2)', borderRadius: '0.6rem', color: '#e8eaf0', fontSize: '0.95rem', fontFamily: 'inherit', outline: 'none', backdropFilter: 'blur(10px)' },
  btn: { padding: '0.95rem 1.75rem', background: 'linear-gradient(90deg, #14b8a6 0%, #8b5cf6 100%)', border: 'none', borderRadius: '0.6rem', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: '0.95rem', fontFamily: 'inherit', whiteSpace: 'nowrap' },
  err: { padding: '1rem 1.25rem', background: 'rgba(160, 30, 30, 0.15)', border: '1px solid rgba(255, 100, 100, 0.3)', borderRadius: '0.5rem', color: '#ff9a9a', marginBottom: '1rem' },
  loading: { display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 1.25rem', background: 'rgba(20, 184, 166, 0.08)', border: '1px solid rgba(20, 184, 166, 0.2)', borderRadius: '0.5rem', color: '#7dd3c8', marginBottom: '1rem' },
  spinner: { width: '16px', height: '16px', border: '2px solid rgba(20, 184, 166, 0.2)', borderTopColor: '#14b8a6', borderRadius: '50%', animation: 'spin 1s linear infinite' },
  report: { padding: '1.75rem 2rem', background: 'rgba(15, 20, 40, 0.55)', border: '1px solid rgba(139, 92, 246, 0.15)', borderRadius: '0.75rem', backdropFilter: 'blur(20px)', lineHeight: 1.7, fontSize: '0.92rem' },
  footer: { textAlign: 'center', color: '#4a5478', fontSize: '0.75rem', marginTop: '3rem', padding: '1rem' },
}
