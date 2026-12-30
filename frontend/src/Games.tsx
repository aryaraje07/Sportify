import Result,{QuizResult,Replay} from './Result'
import {cue,SoundButton,unlock} from './GameSound'
import {useQuizTimer} from './useQuizTimer'
import SportRange from './SportRange'
import {useState} from 'react'
import type {Card as Batter} from './GameSeasons'
import QuizRound from './QuizRound'
import {Badge} from './GameArt'
import '@fontsource/anton/latin-400.css'
import './arena.css'

const modes = {
  season:['League run','Draft your XI and simulate a 14-match season.','Season simulator','sky'],
  power:['Power XI','Pick 11 batters and chase a sixes target.','Sixes draft','gold'],
  mystery:['Mystery batter','Read the scoreline and identify the batter from four teammates.','5 rounds · Player quiz','lime'],
  daily:['Daily pursuit','Beat today’s five-pick sixes target.','Daily draft','mint'],
  bid:['Paddle up','Outbid a simulated rival with 100 credits.','Auction','rose'],
  blind:['Hidden order','Rank five batters by runs. No reshuffling.','Blind ranking','sky'],
  outsider:['Odd one out','Which player represented a different team?','5 rounds · Teams','gold'],
  line:['Over or under','Call the line on season runs and fours.','5 rounds · Prediction','mint'],
  duel:['Big hitter','Pick the bigger six hitter in ten duels.','Head to head','violet'],
  clue:['Who fits?','Solve five franchise and scoring clues.','Stat detective','sky'],
  grid:['Boundary board','Match nine scoring tiles to different batters.','Bingo','rose'],
  squad:['Club selection','Build a franchise batting five for a simulated contest.','Team builder','lime']
}
type Mode=keyof typeof modes
function shuffle<T>(list:T[],seed=Math.floor(Math.random()*2147483646)+1){
  const a=list.slice()
  for(let i=a.length-1;i>0;i--){
    seed=seed*16807%2147483647
    const j=seed%(i+1)
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
export default function Games({players,season,label,count,selector}:{players:Batter[];season:string;label:string;count:number;selector:React.ReactNode}){
  const [mode,pick]=useState<Mode>()
  const [round,restart]=useState(0)

  const groups = {
    All:Object.keys(modes) as Mode[],
    Draft:['season','power','daily','bid','squad'],
    Trivia:['mystery','outsider','line','clue'],
    Challenges:['blind','duel','grid']
  } satisfies Record<string,Mode[]>
  type Group=keyof typeof groups
  const [filter,setFilter]=useState<Group>('All')
  const bestKey=(m:Mode)=>'best-'+m+(season==='2024'?'':'-'+season)
  function open(m?:Mode){
    if(m)unlock()
    pick(m)
    restart(0)
    window.scrollTo(0,0)
  }
  return <section className="lab arena">
    {!mode?<div className="library">
      <div className="game-bar"><h2>Cricket <span>arcade</span></h2>{selector}</div>
      {season==='all'&&<p className="scope-note">Each player uses the stats from the year shown. Different seasons of the same player are separate picks.</p>}
      <button className="today" onClick={()=>open('daily')}><Badge mode="daily"/><b>Daily pursuit</b><span>Five picks · One shared target · Resets at midnight UTC</span><i>→</i></button>
      <div className="filters"><SoundButton/>{(Object.keys(groups) as Group[]).map(g=>
        <button key={g} aria-pressed={filter===g} onClick={()=>setFilter(g)}>{g}</button>)}</div>
      <div className="tiles" data-filter={filter}>{groups[filter].map(m=>{
        const [name,description,category,accent]=modes[m]
        const best=localStorage.getItem(bestKey(m))
        return <button className={'tile '+accent} data-mode={m} key={m} onClick={()=>open(m)}>
          <Badge mode={m}/>
          <small>{category}</small>
          <b>{name}</b>
          <span>{description}</span>
          {best&&<span className="best">★ Best {best}/5</span>}
          <strong>Play ▶</strong>
        </button>
      })}</div>
    </div>:<div className={'sheet court '+modes[mode][3]} data-mode={mode}>
      <div className="game-bar"><button onClick={()=>open()}>← Games</button><SoundButton/><button onClick={()=>restart(round+1)}>↻ Restart</button></div>
      <div className="court-top"><Badge mode={mode}/>{modes[mode][2]}<span>IPL {label}</span></div>
      <h2>{modes[mode][0]}</h2><p>{modes[mode][1]}</p>
      <Replay.Provider value={()=>restart(round+1)}>
      {mode==='mystery'||mode==='outsider'||mode==='line'
          ?<QuizRound bestKey={bestKey(mode)} key={round} mode={mode} players={players}/>
           :<Round key={round} mode={mode} players={players}/>}
      </Replay.Provider>
      </div>}
    <p className="source-note">IPL {label} · {count} matches with deliveries. Fours and sixes use batter runs per delivery. Bids and contests are simulated. Quiz bests stay on this device. <a className="underline" href="https://github.com/avinashyadav16/ipl-analytics">Data source</a></p>
  </section>
}
function Round({mode:m,players}:{mode:Mode;players:Batter[]}){
  const [day]=useState(()=>Math.floor(Date.now()/86400000))
  const [deck]=useState(()=>{
    const years=[...new Set(players.map(x=>x.year))]
    const seed=m==='daily'?day:undefined
    if(years.length===1)return shuffle(players.slice(0,60),seed)
    // Allocate the 60 slots evenly across seasons before shuffling.
    const pool=shuffle(years,seed).flatMap((y,i)=>{
      const n=Math.floor(60/years.length)+Number(i<60%years.length)
      return shuffle(players.filter(x=>x.year===y).slice(0,30),seed?seed+Number(y):undefined).slice(0,n)
    })
    return shuffle(pool,seed)
  })
  const [team,choose]=useState('')
  const [picked,put]=useState<Batter[]>([])
  const [turn,next]=useState(0)
  const [score,points]=useState(0)
  const [answer,type]=useState('')
  const [message,say]=useState('')
  const [slots,lock]=useState<Record<number,Batter>>({})
  const [cash,pay]=useState(100)
  const [bid,raise]=useState(1)
  const [rivals]=useState(()=>shuffle(Array.from({length:60},(_,i)=>2+i%12)))
  const p=deck[turn]
  const total=picked.reduce((s,x)=>s+x.sixes,0)
  const runs=picked.reduce((s,x)=>s+x.runs,0)
  function add(x:Batter){put([...picked,x]);next(turn+1)}
  const summary=picked.length>0&&<div className="squad-list">{picked.map(x=><div key={x.name}>{x.name}<b>{x.runs} runs · {x.sixes} sixes</b></div>)}</div>
  const other=m==='duel'?deck.slice(turn+1).find(x=>x.sixes!==p.sixes):undefined
  const limit=m==='clue'?5:10
  const [ended,end]=useState(false)
  const size=m==='daily'||m==='squad'?5:11
  const quiz=m==='duel'||m==='clue'
  const running=!ended && (
    quiz ? !message&&turn<limit :
    m==='blind' ? turn<5 :
    m==='grid' ? !!p&&picked.length<9 :
    picked.length<size && (m!=='bid'||(!!p&&cash>0))
  )
  function pass(reason:string){
    next(turn+1)
    raise(1)
    say(reason)
  }
  function timeout(){
    cue('timeout')
    if(quiz)resolve('')
    else if(m==='bid')pass('Time is up! Passed on '+p.name+'.')
    else end(true)
  }
  const {timer,expired}=useQuizTimer(team+'-'+turn,running,timeout)
  function resolve(choice:string){
    if(!running)return
    if(choice&&expired())return timeout()
    const valid=other?[p.sixes>other.sixes?p:other]:
      players.filter(x=>x.year===p.year&&x.team===p.team&&Math.floor(x.runs/100)===Math.floor(p.runs/100))
    const ok=valid.some(x=>x.name===choice)
    if(choice)cue(ok?'select':'miss')
    const detail=other?p.name+' '+p.sixes+' · '+other.name+' '+other.sixes+' sixes':
      'Valid answers: '+valid.map(x=>x.name+' ('+x.runs+')').join(', ')
    say((!choice?'Time’s up! ':ok?'Correct! ':'Miss. ')+detail)
    points(score+Number(ok))
  }
  if(m==='duel'||m==='clue'){
    if(message&&turn+1===limit)return <QuizResult score={score} total={limit} feedback={message}/>
    const low=Math.floor(p.runs/100)*100
    return <>
      <p>Round {turn+1} / {limit} · Score {score}</p>
      {timer}
      {message?<><div role="status">{message}</div>
        
          <button onClick={()=>{say('');type('');next(turn+1)}}>Next question →</button></>:
        other?<><h3>Who hit more sixes?</h3>
          {[p,other].map(x=><button className="rival" key={x.name} onClick={()=>resolve(x.name)}>{x.name}</button>)}</>:
        <><h3>{p.year} · {p.team} · {low}–{low+99} runs</h3>
          <select aria-label="Your answer" value={answer} onChange={e=>type(e.target.value)}>
            <option value="">Choose a batter</option>{players.filter(x=>x.year===p.year).map(x=>x.name).sort().map(n=><option key={n}>{n}</option>)}
          </select>
          <button disabled={!answer} onClick={()=>resolve(answer)}>Submit</button></>}
    </>
  }
  if(m==='blind'){
    if(ended||turn===5){
      const correct=[0,1,2,3].filter(i=>slots[i]&&slots[i+1]&&slots[i].runs>=slots[i+1].runs).length
      return <Result title={ended?'Time is up':correct===4?'Perfect order!':'Ranking complete'} won={correct===4}
        score={correct+' / 4'} unit="pairs in order" stats={{Placed:turn,'Open slots':5-turn}}>
        <b>Your order · runs</b>
        {[0,1,2,3,4].map(i=><div key={i}>{i+1}. {slots[i]?slots[i].name+' · '+slots[i].runs:'—'}</div>)}
      </Result>
    }
    return <>{timer}<h3>{p.name} · Place by runs</h3>
      {Array.from({length:5},(_,i)=><button className="block my-2" key={i} disabled={ended||!!slots[i]} onClick={()=>{if(expired())return timeout();cue('select');lock({...slots,[i]:p});next(turn+1)}}>{i+1}. {slots[i]?.name??'Place here'} </button>)}</>
  }
  if(m==='grid'){
    const tiles=['100 runs','200 runs','300 runs','5 sixes','10 sixes','15 sixes','10 fours','20 fours','30 fours']
    if(ended||!p||picked.length===9)return <Result title={ended?'Time is up':picked.length===9?'Board cleared!':'Deck finished'}
      won={picked.length===9} score={picked.length+' / 9'} unit="tiles filled" stats={{Draws:turn,Remaining:9-picked.length}}>
      {tiles.map((t,i)=><div key={t}><b>{t}+</b> · {slots[i]?.name??'Unfilled'}</div>)}
    </Result>
    return <>{timer}<p>{picked.length}/9 filled · {p.name}</p>
      <div className="grid grid-cols-3 gap-2">{tiles.map((label,i)=><button key={i} disabled={ended||!p||!!slots[i]} onClick={()=>{
        if(expired())return timeout()
        if([p.runs,p.sixes,p.fours][Math.floor(i/3)]>=parseInt(label)){
          cue('select');lock({...slots,[i]:p});add(p);say(label+' filled')
        }else{cue('miss');say(p.name+' missed '+label);next(turn+1)}
      }}>{slots[i]?.name??label+' +'}</button>)}</div>
      <p role="status">{message}</p>{picked.length===9?'Board complete':!ended&&p&&<button onClick={()=>expired()?timeout():next(turn+1)}>Skip</button>}</>
  }
  // A reachable target for this deal, even if the best hitters share a hand.
  const ceiling=Array.from({length:size},(_,i)=>Math.max(...deck.slice(i*5,i*5+5).map(x=>x.sixes))).reduce((a,b)=>a+b,0)
  const auctionMax=deck.map(x=>x.sixes).sort((a,b)=>b-a).slice(0,11).reduce((a,b)=>a+b,0)
  const target=m==='bid'?Math.floor(auctionMax*.6):Math.floor(ceiling*.85)
  if(ended)return <>
    <Result title="Time is up" score={picked.length+' / '+size} unit="players picked"
      stats={{Runs:runs,Sixes:total,Remaining:size-picked.length}}>Draft closed before the squad was complete.</Result>
    {summary}</>
  if(m==='squad'&&!team)return <>
    {timer}<p>Choose your franchise. Each pick gets a fresh countdown.</p>
    <div className="choices">{[...new Set(players.map(x=>x.team))].map(t=>
      <button key={t} onClick={()=>expired()?timeout():choose(t)}>{t}</button>)}</div></>
  if(m==='bid'&&picked.length<size&&(!cash||!p))return <>
    <Result title="Auction closed" score={picked.length+' / 11'} unit="players signed"
      stats={{Credits:cash,Sixes:total,Runs:runs}}>Squad incomplete. {message}</Result>{summary}</>
  if(picked.length===size){
    const wins=rivals.slice(0,14).filter(v=>runs>=3000+v*160).length
    const opponent=deck.filter(x=>x.team!==team).slice(0,5).reduce((s,x)=>s+x.runs,0)
    const star=picked.reduce((a,b)=>m==='season'||m==='squad'?(a.runs>=b.runs?a:b):(a.sixes>=b.sixes?a:b))
    return <>
      {m==='season'?<Result title={wins===14?'Unbeaten!':'Season complete'} score={wins+' / 14'} unit="matches won"
        won={wins>7} stats={{Losses:14-wins,Runs:runs,Sixes:total}}>
        Simulated wins require 3,320–5,080 runs depending on the opponent.
      </Result>:m==='squad'?<Result title={runs>opponent?'Match won!':runs===opponent?'Match drawn':'Match lost'}
        score={String(runs)} unit="team runs" won={runs>opponent} stats={{Opponent:opponent,Margin:Math.abs(runs-opponent),Sixes:total}}>
        {team} against five randomly drawn opposition batters. Scores use season runs.
      </Result>:<Result title={total>=target?'Target reached!':'Chase complete'} score={String(total)} unit="sixes"
        won={total>=target} stats={{Target:target,[total>=target?'Above target':'Short by']:Math.abs(total-target),Runs:runs}}>
        <b>Top six hitter</b> · {star.name} hit {star.sixes} sixes.
      </Result>}
      <h3>Your squad</h3>{summary}</>
  }
  const pool=m==='squad'?players.filter(x=>x.team===team&&!picked.includes(x)):deck.slice(turn*5,turn*5+5)
  return <>{timer}<div className="tally"><div>Picks<b>{picked.length}/{size}</b></div><div>Sixes<b>{total}</b></div><div>Runs<b>{runs}</b></div></div><progress aria-label="Squad size" max={size} value={picked.length}/>
    <p>{m==='daily'?'UTC day '+new Date(day*86400000).toISOString().slice(0,10)+' · Target '+target+' sixes':m==='season'||m==='squad'?'Maximize combined season runs.':'Target '+target+' sixes'}</p>
    {m==='bid'?<><div role="status">{message}</div>{p&&cash?<><h3>{p.name} · {p.team}</h3>
      <p>{cash} credits left · Match or beat the rival bid to win. Timeout passes without spending credits.</p>
      <SportRange sport="cricket" label="Bid credits" min={1} max={cash} value={bid} change={raise}/>
      <button onClick={()=>{
        if(expired())return timeout()
        const won=bid>=rivals[turn]
        if(won){add(p);pay(cash-bid)}else next(turn+1)
        say((won?'Signed ':'Lost ')+p.name+' · Rival bid '+rivals[turn]);raise(1)
      }}>Bid {bid}</button><button onClick={()=>expired()?timeout():pass('Passed')}>Pass</button></>:'Auction ended · Squad incomplete'}</>:
      <div className="choices">{pool.map(x=><button key={x.name} onClick={()=>expired()?timeout():add(x)}><span className="initials">{x.name.split(' ').map(n=>n[0]).slice(0,2).join('')}</span>{x.name}<div>{x.team}</div></button>)}</div>}
    {summary}</>
}









