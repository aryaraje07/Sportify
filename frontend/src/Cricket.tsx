import Result from './Result'
import GameSeasons from './GameSeasons'
import {cue,SoundButton,unlock} from './GameSound'
import {useQuizTimer} from './useQuizTimer'
import Season from './Season'
import { useEffect, useState } from 'react'

type Format = { group: string; start: string; end: string; leader: string; runs: number }
type Line = {
  id: string; name: string; team: string; year: number
  runs: number; innings: number; balls: number | null; high: number
  hundreds: number; fifties: number; wickets: number
}
type Player = Line & { rate: number | null; history: Line[] }
const metrics = { runs: 'Runs', wickets: 'Wickets', innings: 'Batting inns', high: 'Highest', hundreds: '100s', fifties: '50s', balls: 'Balls faced', rate: 'Strike rate' }
type Metric = keyof typeof metrics
const keys = Object.keys(metrics) as Metric[]
const tabs = ['Stats Explorer', 'Compare', 'Higher or Lower']
const labels: Record<string,string> = {
  'Men-Test': 'Men’s Tests', 'Men-ODI': 'Men’s ODIs', 'Men-T20I': 'Men’s T20Is',
  'Women-Test': 'Women’s Tests', 'Women-ODI': 'Women’s ODIs', 'Women-T20I': 'Women’s T20Is', IPL: 'IPL'
}
const url = (values: Record<string,string>) => '#/cricket?' + new URLSearchParams(values)
const number = (n: number) => n.toLocaleString('en-US')
const source = 'https://github.com/walsri24/Cricket-Dataset/tree/main/cclayford-cricinfo-statsguru-data'

function useArchive<T>(group: string) {
  const [data, setData] = useState<T[]>([])
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (failed) return
    const request = new AbortController()
    async function load() {
      try {
        const response = await fetch('/api/v1/cricket/history/' + group, { signal: request.signal })
        if (!response.ok) throw new Error()
        const rows = await response.json()
        if (!Array.isArray(rows) || !rows.length) throw new Error()
        setData(rows)
      } catch {
        if (!request.signal.aborted) setFailed(true)
      }
    }
    load()
    return () => request.abort()
  }, [group, failed])
  const status = failed ? <p role="alert">Statistics unavailable. <button onClick={() => setFailed(false)}>Retry</button></p>
    : <p role="status">Loading cricket history…</p>
  return { data, status }
}

export default function Cricket({ route }: { route: string }) {
  const params = new URLSearchParams(route.split('?')[1])
  const games = params.get('section') === 'games' || params.get('view') === tabs[2]
  return <section className="cricket">
    <nav className="flex gap-2 my-5" aria-label="Cricket sections">
      <a href="#/cricket?section=games" aria-current={games?'page':undefined}>Games</a>
      <a href="#/cricket" aria-current={!games?'page':undefined}>Stats</a>
    </nav>
    {params.get('section')==='games'?<GameSeasons/>:<History route={route}/>}
    {params.get('section')!=='games'&&!params.has('query')&&<details className="credits"><summary>Photo credits</summary>
      <a href="https://commons.wikimedia.org/wiki/File:Phil_Hughes_batting_2.jpg">Phil Hughes batting</a> and <a href="https://commons.wikimedia.org/wiki/File:Ellyse_Perry_bowling_4.jpg">Ellyse Perry bowling</a> by YellowMonkey, Wikimedia Commons · <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>. Display cropped to fit.
    </details>}
  </section>
}

function History({route}:{route:string}){
  const {data, status} = useArchive<Format>('formats')
  const params = new URLSearchParams(route.split('?')[1])
  // Preserve earlier IPL 2024 comparison links.
  const group = params.get('format') ?? (params.has('view') ? 'IPL' : '')
  if (!params.has('format') && params.has('view')) params.set('year','2024')
  if (!data.length) return status
  const format = data.find(f => f.group === group)
  if (format) return <Archive key={group} format={format} params={params} />
  const ipl = data.find(f => f.group === 'IPL')
  return <section className="cricket pavilion">
        <div className="query-links">
      <a aria-current={!params.has('query')?'page':undefined} href="#/cricket">Format archives</a>
      <a aria-current={params.has('query')?'page':undefined} href="#/cricket?query=ipl">IPL query builder ↗</a>
    </div>
    {params.has('query')?<Season/>:<>
    <div className="international">
      {['Men','Women'].map(category => <section className="league" key={category}>
        <div className={'pitch ' + category}>
          <small>INTERNATIONAL</small>
          <h2>{category}’s<br/>cricket</h2>
        </div>
        <div className="record-row legend"><div>Format</div><div>Archive leader</div><div>Runs</div></div>
        {Object.keys(labels).filter(g => g.startsWith(category)).map(g => {
          const f = data.find(item => item.group === g)
          if (!f) return null
          return <a className="record-row" key={g} href={url({format:g})}>
            <div><b>{labels[g].split(' ')[1]}</b><time>{f.start.slice(0,4)}–{f.end.slice(0,4)}</time></div>
            <div>{f.leader}</div><span>{number(f.runs)}</span><i aria-hidden="true">›</i>
          </a>
        })}
      </section>)}
    </div>
    {ipl && <section className="franchise">
      <div><small>FRANCHISE · {ipl.start.slice(0,4)}–{ipl.end.slice(0,4)}</small>
        <h2>Indian Premier League</h2>
        <div>Archive leader · {ipl.leader} · {number(ipl.runs)} runs</div>
      </div>
      <div className="shortcuts" onClick={unlock}>{tabs.map(view =>
        <a key={view} href={url({format:'IPL',view})}>{view} ↗</a>)}</div>
    </section>}
    <p>Figures cover available matches only. International records end in 2019 or early 2020. IPL history tables end in 2024. The IPL query builder covers 2008 through 2026.</p></>}
  </section>
}
function summarize(lines: Line[]): Player[] {
  const byId = new Map<string,Line[]>()
  for (const line of lines) {
    const history = byId.get(line.id) ?? []
    history.push(line)
    byId.set(line.id,history)
  }
  return Array.from(byId.values(), history => {
    const total = {...history[0]}
    for (const row of history.slice(1)) {
      for (const k of ['runs','innings','hundreds','fifties','wickets'] as const) total[k] += row[k]
      total.high = Math.max(total.high,row.high)
      total.balls = total.balls === null || row.balls === null ? null : total.balls + row.balls
    }
    total.team = [...new Set(history.map(h => h.team))].join(', ')
    return {...total, history, rate: total.balls ? 100 * total.runs / total.balls : null}
  }).sort((a,b) => b.runs - a.runs || a.id.localeCompare(b.id))
}

function show(p: Player, k: Metric) {
  if (p[k] === null || (!p.innings && k === 'high')) return '—'
  return k === 'rate' ? p.rate!.toFixed(2) : number(p[k])
}

function Archive({ format, params }: { format: Format; params: URLSearchParams }) {
  const {data, status} = useArchive<Line>(format.group)
  const [query,setQuery] = useState('')
  const [metric,setMetric] = useState<Metric>('runs')
  const [limit,setLimit] = useState(50)
  const [minBalls,setMinBalls] = useState(0)
  if (!data.length) return status
  const years = [...new Set(data.map(p => String(p.year)))].reverse()
  const year = years.find(y => y === params.get('year')) ?? 'all'
  const scope = {format:format.group, year}
  const players = summarize(year === 'all' ? data : data.filter(p => String(p.year) === year))
  const tab = tabs.find(t => t === params.get('view')) ?? tabs[0]
  const ranked = players
    .filter(p => !minBalls || (p.balls !== null && p.balls >= minBalls))
    .sort((a,b) => (b[metric] ?? -1) - (a[metric] ?? -1) || a.id.localeCompare(b.id))
  const ranks = new Map<number,number>()
  ranked.forEach((p,i) => {
    const n = p[metric]
    if (n !== null && !ranks.has(n)) ranks.set(n,i+1)
  })
  const rows = ranked.filter(p => {
    const codes = p.team.split(', ').map(t => t === 'Sunrisers Hyderabad' ? 'SRH' : t === 'Punjab Kings' ? 'PBKS' : t.split(' ').map(w => w[0]).join(''))
    return [p.name,p.id,p.team,...codes].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  })
  const profile = players.find(p => p.id === params.get('player'))
  const batters = players.filter(p => p.innings)
  return <section className="cricket">
    <div className={'pitch archive-cover ' + (format.group.startsWith('Women') ? 'Women' : 'Men')}>
      <a href="#/cricket">← All formats</a>
      <h2>{labels[format.group]}</h2>
      <small>{format.start.slice(0,4)}–{format.end.slice(0,4)} ARCHIVE</small>
    </div>
    <div className="flex flex-wrap gap-3 items-center">
      <select aria-label="Format" value={format.group} onChange={e => {location.hash=url({format:e.target.value,view:tab})}}>
        {Object.keys(labels).map(g => <option key={g} value={g}>{labels[g]}</option>)}
      </select>
      <select aria-label="Year" value={year} onChange={e => {
        setQuery('')
        location.hash=url({...scope,year:e.target.value,view:tab})
      }}>
        <option value="all">All available years</option>
        {years.map(y => <option key={y}>{y}</option>)}
      </select>
    </div>
    <p>{number(players.length)} players · Archive {format.start} to {format.end} · <a className="underline" href={format.group === 'IPL' ? 'https://github.com/avinashyadav16/ipl-analytics' : source}>Data source</a></p>
    <nav onClick={unlock} className="flex flex-wrap gap-2" aria-label="Cricket">
      {tabs.map(t => <a key={t} aria-current={tab === t ? 'page' : undefined} href={url({...scope,view:t})}>{t}</a>)}
    </nav>
    <div className="sheet">
      {profile ? <>
        <a className="back" href={url(scope)}>← Rankings</a>
        <h2>{profile.name}</h2>
        <p>{profile.team} · {number(profile.runs)} runs · {profile.wickets} wickets in selection</p>
        <a className="back" href={url({...scope,view:'Compare',left:profile.id})}>Compare player →</a>
        <h3>Year by year · {labels[format.group]}</h3>
        <div className="overflow-x-auto"><table>
          <thead><tr>{['Year','Team','Runs','Batting inns','Highest','100s','50s','Wickets'].map(k => <th key={k}>{k}</th>)}</tr></thead>
          <tbody>{data.filter(p => p.id === profile.id).reverse().map(p => <tr key={p.year}>
            <th>{p.year}</th><td>{p.team}</td><td>{p.runs}</td><td>{p.innings}</td><td>{p.innings ? p.high : '—'}</td><td>{p.hundreds}</td><td>{p.fifties}</td><td>{p.wickets}</td>
          </tr>)}</tbody>
        </table></div>
      </> : tab === tabs[0] ? <>
        <div className="flex gap-3 flex-wrap justify-between">
          <input type="search" aria-label="Find player or team" placeholder="Find player or team" value={query} onChange={e => setQuery(e.target.value)} />
          <select aria-label="Minimum balls faced" value={minBalls} onChange={e => {
            setMinBalls(Number(e.target.value))
            setLimit(50)
          }}>
            <option value={0}>Any balls faced</option>
            {[50,100,250,500,1000].map(n => <option key={n} value={n}>{n}+ balls faced</option>)}
          </select>
          <select aria-label="Rank by" value={metric} onChange={e => setMetric(e.target.value as Metric)}>
            {keys.map(k => <option key={k} value={k}>Rank by {metrics[k].toLowerCase()}</option>)}
          </select>
        </div>
        <p role="status">{number(rows.length)} results{minBalls > 0 && ' · Unknown ball counts excluded'}</p>
        <div className="overflow-x-auto">
          <table aria-label="Rankings">
            <thead><tr><th>Player</th>{keys.map(k => <th key={k}>{metrics[k]}</th>)}</tr></thead>
            <tbody>{rows.slice(0,limit).map(p => <tr key={p.id}>
              <th scope="row"><span>{p[metric] === null ? '—' : ranks.get(p[metric])}</span>
                <a href={url({...scope,player:p.id})}>{p.name}</a><em title={p.team}>{p.team}</em></th>
              {keys.map(k => <td className={k === metric ? 'highlight' : ''} key={k}>{show(p,k)}</td>)}
            </tr>)}</tbody>
          </table>
        </div>
        {!rows.length && <p>No matches. <button onClick={() => {setQuery(''); setMinBalls(0)}}>Clear search and minimum</button></p>}
        {rows.length > limit && <button className="mt-4" onClick={() => setLimit(limit+50)}>Show more · {rows.length-limit} remaining</button>}
      </> : tab === tabs[1] ? <Compare params={params} players={players} scope={scope} />
        : <Game key={year} players={batters} />}
    </div>
    <p>Historical records may be incomplete. A dash means unavailable. Players are grouped by source name and, for internationals, country.</p>
  </section>
}

function Compare({ params, players, scope }: { params: URLSearchParams; players: Player[]; scope: Record<string,string> }) {
  const find = (key: string) => players.find(p => p.id === params.get(key) || p.name === params.get(key))
  const left = find('left') ?? players[0]
  const candidate = find('right')
  const right = candidate && candidate !== left ? candidate : players.find(p => p !== left)!
  const options = [...players].sort((a,b) => a.name.localeCompare(b.name))
  return <>
    <h2>Compare players</h2>
    <div className="grid sm:grid-cols-2 gap-4">
      {[left,right].map((p,i) => <div className="batter" key={i}>
        <select aria-label={'Player ' + (i+1)} value={p.id} onChange={e => {
          location.hash = url({...scope,view:'Compare',left:i ? left.id : e.target.value,right:i ? e.target.value : right.id})
        }}>
          {options.map(x => <option key={x.id} disabled={x === (i ? left : right)} value={x.id}>{x.name} · {x.team}</option>)}
        </select>
        {keys.map(k => <div key={k} className="flex justify-between mt-4">{metrics[k]} <b>{show(p,k)}</b></div>)}
      </div>)}
    </div>
    <p>Copy the page URL to share this comparison.</p>
  </>
}
function draw(players: Player[]) {
  const first = players[Math.floor(Math.random() * players.length)]
  const pool = players.filter(p => p.runs !== first.runs)
  return [first, pool[Math.floor(Math.random() * pool.length)]]
}

function Game({ players }: { players: Player[] }) {
  const [[first, second], setPair] = useState(() => draw(players))
  const [result, setResult] = useState('')
  const [streak, setStreak] = useState(0)
  const {timer,expired}=useQuizTimer(first.name+second.name,!result,timeout)
  function timeout(){
    cue('timeout')
    setStreak(0)
    setResult('Time’s up! '+second.name+' scored '+second.runs+' runs.')
  }
  function guess(higher: boolean) {
    if(expired())return timeout()
    const correct = higher === (second.runs > first.runs)
    cue(correct?'select':'miss')
    setStreak(correct ? streak + 1 : 0)
    setResult((correct ? 'Correct! ' : 'Incorrect. ') + second.name + ' scored ' + second.runs + ' runs.')
  }
  return <>
    <SoundButton/>{timer}<p>Practice · Streak {streak}</p>
    <h2>{first.name} scored <span>{first.runs} runs</span>.</h2>
    <p>Did {second.name} score higher or lower?</p>
    {result ? <Result title={streak?'Correct!':result.startsWith('Time')?'Time’s up!':'Not quite'}
      score={String(second.runs)} unit="runs" won={streak>0} stats={{Difference:Math.abs(second.runs-first.runs),Streak:streak}}
      next={()=>{setPair(draw(players));setResult('')}}>{result}</Result>
      : <div className="flex gap-3">
        <button onClick={() => guess(true)}>↑ Higher</button>
        <button onClick={() => guess(false)}>↓ Lower</button>
      </div>}
  </>
}










