import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'
import './sports.css'
import Football from './Football'
import Cricket from './Cricket'
import Carousel from './Carousel'

type Sport = {
  slug: string
  displayName: string
  status: 'ACTIVE' | 'COMING_SOON'
}

function App() {
  const [dark, setDark] = useState(() =>
    (localStorage.getItem('theme') ?? 'dark') === 'dark')
  const [sports, setSports] = useState<Sport[]>([])
  const [phase, setPhase] = useState<'loading' | 'ready' | 'error'>('loading')
  const [route, setRoute] = useState(location.hash)

  useEffect(() => {
    const navigate = () => setRoute(location.hash)
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  useEffect(() => {
    if (phase !== 'loading') return
    const request = new AbortController()
    async function load() {
      try {
        const response = await fetch('/api/v1/sports', { signal: request.signal })
        if (!response.ok) throw new Error()
        const data: Sport[] = await response.json()
        if (!Array.isArray(data)) throw new Error()
        setSports(data)
        setPhase('ready')
      } catch {
        if (!request.signal.aborted) setPhase('error')
      }
    }
    load()
    return () => request.abort()
  }, [phase])

  const active = sports.filter(s => s.status === 'ACTIVE')

  const selected = active.find(s => route.split('?')[0] === '#/' + s.slug)


  return <div className={selected ? "page min-h-screen" : "page landing min-h-screen"} data-theme={dark ? 'dark' : 'light'}>
    <header>
      <div className="wrap flex items-center justify-between">
        <a href="#/" className="brand" aria-label="Sportify home">
          <img src="/sportify.svg" width="36" height="36" alt=""/>
          <svg viewBox="0 0 217 32" aria-hidden="true" fill="currentColor" fillRule="evenodd">
            <g transform="translate(6 1) skewX(-11)">
              <path d="M25 0H7Q0 0 0 7V12Q0 18 7 18H16V23H0V30H18Q25 30 25 23V18Q25 12 18 12H9V7H25Z"/>
              <path d="M28 30V0H46Q54 0 54 8V14Q54 22 46 22H37V30ZM37 7V15H45V7Z"/>
              <path d="M66 0H74Q84 0 84 10V20Q84 30 74 30H66Q56 30 56 20V10Q56 0 66 0ZM68 7Q65 7 65 10V20Q65 23 68 23H72Q75 23 75 20V10Q75 7 72 7Z"/>
              <path d="M87 30V0H105Q113 0 113 8V13Q113 18 108 20L115 30H104L98 21H96V30ZM96 7V14H104V7Z"/>
              <path d="M115 0H141V8H132V30H123V8H115ZM144 0H153V30H144ZM157 0H179V7H166V13H177V20H166V30H157ZM180 0H190L195 11L200 0H210L199 20V30H190V20Z"/>
            </g>
          </svg>
        </a>
        <button onClick={() => {
          localStorage.setItem('theme', dark ? 'light' : 'dark')
          setDark(!dark)
        }}>{dark ? '☀ Light mode' : '☾ Dark mode'}</button>
      </div>
    </header>
    <main className={selected ? "wrap" : "stage"}>
      {selected ? <>
        <a href="#/" className="back">← All sports</a>
        <h1>{selected.displayName}</h1>
        {selected.slug === 'football' && <Football route={route} />}
        {selected.slug === 'cricket' && <Cricket route={route} />}
      </> : <>
        <div className="headline">
          <h1>Pick a sport.<br/>Know the stats.<br/>Play the game.</h1>
          <i aria-hidden="true">Explore</i><i aria-hidden="true">Compare</i><i aria-hidden="true">Compete</i>
        </div>
        {phase === 'loading' && <div className="panel motion-safe:animate-pulse" role="status">Loading sports…</div>}
        {phase === 'error' && <div className="panel" role="alert">
          Couldn’t load the sports catalogue. <button onClick={() => setPhase('loading')}>Retry</button>
        </div>}
        {phase === 'ready' && !sports.length && <p>No sports are listed yet.</p>}
        {!!sports.length && <Carousel sports={sports}/>}
      </>}
    </main>
  </div>
}

createRoot(document.getElementById('root')!).render(<App />)



