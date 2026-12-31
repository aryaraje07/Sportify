import {useState} from 'react'
import matches from './worldcup.json'
import {cue, SoundButton, unlock} from './GameSound'
import {QuizResult, Replay} from './Result'
import {useQuizTimer} from './useQuizTimer'
import './football.css'

type Match = typeof matches[number]
const years = ['2022','2018','2014']
const scoreline = (m:Match) => m.goals.join('–') + (m.extra?' AET':'') + (m.pens.length?' · pens '+m.pens.join('–'):'')
const modes = ['Match call','Goal count'] as const
type Mode = typeof modes[number]

function question(m:Match, mode:Mode) {
  const [a,b] = m.pens.length ? m.pens : m.goals
  if(mode==='Match call') return {
    prompt:'Who won, including shootouts?', options:[m.a,m.b,'Draw'],
    correct:a===b?'Draw':a>b?m.a:m.b
  }
  const total = m.goals[0]+m.goals[1]
  const start = Math.max(0,total-Math.floor(Math.random()*4))
  return {prompt:'How many goals, excluding shootouts?',options:[0,1,2,3].map(i=>String(start+i)),correct:String(total)}
}

function deal(pool:Match[],mode:Mode) {
  const bag = [...pool]
  const round = []
  while(round.length<5){
    const [match] = bag.splice(Math.floor(Math.random()*bag.length),1)
    round.push({match,...question(match,mode)})
  }
  return round
}

function Round({pool,mode,exit}:{pool:Match[],mode:Mode,exit:()=>void}){
  const [cards,setCards] = useState(()=>deal(pool,mode))
  const [index,setIndex] = useState(0)
  const [answer,setAnswer] = useState('')
  const [score,setScore] = useState(0)
  const card = cards[index]
  const m = card.match
  function submit(value:string){
    if(answer) return
    const pick = expired()?'Time up':value
    setAnswer(pick)
    if(pick===card.correct) setScore(s=>s+1)
    cue(pick==='Time up'?'timeout':pick===card.correct?'select':'miss')
  }
  const {timer,expired} = useQuizTimer(card,!answer,()=>submit('Time up'))
  const feedback = (answer===card.correct?'Correct':answer==='Time up'?answer:'Missed')+' · '+m.a+' '+scoreline(m)+' '+m.b
  return <section className="sheet court sky">
    <button onClick={exit}>← Games</button>
    {answer && index===cards.length-1 ?
      <Replay.Provider value={()=>{setCards(deal(pool,mode));setIndex(0);setScore(0);setAnswer('')}}>
        <QuizResult score={score} total={cards.length} feedback={feedback}/>
      </Replay.Provider> : <>
        <p>{mode} · {index+1} / {cards.length} · {score} correct</p>
        {timer}
        <p>{m.date} · {m.stage}</p>
        <h2>{m.a} vs {m.b}</h2>
        <p>{card.prompt}</p>
        {answer ? <><p role="status">{feedback} · Answer − {card.correct}</p>
          <button onClick={()=>{setIndex(index+1);setAnswer('')}}>Next match →</button></> :
          <div className="choices">{card.options.map(option=><button key={option} onClick={()=>submit(option)}>{option}</button>)}</div>}
      </>}
  </section>
}

function Games({pool}:{pool:Match[]}){
  const [mode,setMode] = useState<Mode>()
  return <div className="lab arena">
    <SoundButton/>
    {mode ? <Round pool={pool} mode={mode} exit={()=>setMode(undefined)}/> :
      <div className="tiles" data-filter="Trivia">{modes.map((name,i)=>
        <button className={'tile '+(i?'gold':'sky')} key={name} onClick={()=>{unlock();setMode(name)}}>
          <img className="badge" alt="" src="/football-ball.svg"/>
          <small>5 matches · World Cup</small><b>{name}</b>
          <span>{i?'Recall the combined goal total.':'Pick the winner or call a draw.'}</span>
          <strong>Play ▶</strong>
        </button>)}</div>}
  </div>
}

function Records({pool}:{pool:Match[]}){
  const [team,setTeam] = useState('')
  const teams = [...new Set(pool.flatMap(m=>[m.a,m.b]))].sort()
  const rows = teams.filter(t=>!team||team===t).map(name=>{
    let wins=0,draws=0,losses=0,goals=0,against=0
    for(const m of pool){
      if(m.a!==name && m.b!==name) continue
      const side = m.a===name?0:1
      const gf=m.goals[side], ga=m.goals[1-side]
      goals+=gf
      against+=ga
      if(gf>ga) wins++
      else if(gf===ga) draws++
      else losses++
    }
    return {name,wins,draws,losses,goals,against}
  }).sort((a,b)=>b.goals-a.goals)
  const games = pool.filter(m=>!team||m.a===team||m.b===team).sort((x,y)=>y.date.localeCompare(x.date))
  return <section className="sheet records">
    <label>Team <select value={team} onChange={e=>setTeam(e.target.value)}><option value="">All teams</option>
      {teams.map(t=><option key={t}>{t}</option>)}</select></label>
    <h2>Team records</h2>
    <p>Includes extra time (AET). Shootouts count as draws and add no goals.</p>
    <div className="scores"><table><thead><tr>{['Team','Played','Won','Drawn','Lost','Goals','Against'].map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map(r=><tr key={r.name}><th>{r.name}</th><td>{r.wins+r.draws+r.losses}</td>
        <td>{r.wins}</td><td>{r.draws}</td><td>{r.losses}</td><td>{r.goals}</td><td>{r.against}</td></tr>)}</tbody></table></div>
    <h2>Results · {games.length} matches</h2>
    <div className="scores">{games.map(m=><article key={m.date+m.a}>
      <small>{m.date} · {m.stage}</small><span>{m.a}</span><b>{scoreline(m)}</b><span>{m.b}</span>
    </article>)}</div>
  </section>
}

export default function Football({route}:{route:string}){
  const stats = new URLSearchParams(route.split('?')[1]).get('section')==='stats'
  const [year,setYear] = useState('')
  const pool = matches.filter(m=>m.date.startsWith(year))
  return <div className="cricket football">
    <nav aria-label="Football sections">
      <a href="#/football" aria-current={!stats?'page':undefined}>Games</a>
      <a href="#/football?section=stats" aria-current={stats?'page':undefined}>Stats</a>
    </nav>
    <div className="cup-banner">
      <div><small>MEN’S WORLD CUP</small><h2>{pool.length} matches · {pool.reduce((n,m)=>n+m.goals[0]+m.goals[1],0)} goals</h2></div>
      <select aria-label="Tournament" value={year} onChange={e=>setYear(e.target.value)}>
        <option value="">2014 + 2018 + 2022</option>{years.map(y=><option key={y}>{y}</option>)}
      </select>
    </div>
    {stats?<Records key={year} pool={pool}/>:<Games key={year} pool={pool}/>}
  </div>
}
