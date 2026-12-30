import {QuizResult} from './Result'
import {cue} from './GameSound'
import {useQuizTimer} from './useQuizTimer'
import {useState} from 'react'
import type {Card as Batter} from './GameSeasons'

type Quiz = 'mystery'|'outsider'|'line'
type Question = {prompt:string; choices:string[]; answer:string; explanation:string}
function randomOrder<T>(items:T[]) {
  const pool=items.slice()
  for(let i=pool.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[pool[i],pool[j]]=[pool[j],pool[i]]
  }
  return pool
}

function questions(mode:Quiz,players:Batter[]):Question[]{
  const eligible=players.filter(p=>p.runs>=50)
  const seasons=randomOrder([...new Set(eligible.map(p=>p.year))])
  const pools=seasons.map(y=>randomOrder(eligible.filter(p=>p.year===y)))
  const pool=Array.from({length:5},(_,i)=>pools[i%pools.length][Math.floor(i/pools.length)])
  if(mode==='outsider'){
    return pool.map(p=>{
      const options=eligible.filter(x=>x.year===p.year)
      const trio=randomOrder(options.filter(x=>x.team===p.team)).slice(0,3)
      const odd=randomOrder(options.filter(x=>x.team!==p.team))[0]
      return {prompt:'IPL '+p.year+' · Who played for a different franchise?',choices:randomOrder([...trio,odd]).map(x=>x.name),
        answer:odd.name,explanation:odd.name+' played for '+odd.team+'. The other three represented '+p.team+'.'}
    })
  }
  if(mode==='line'){
    return pool.slice(0,5).map((p,i)=>{
      const key=i%2?'fours':'runs'
      const step=key==='runs'?50:5
      const line=Math.floor(p[key]/step)*step+Math.floor(step/2)+0.5
      return {prompt:p.name+' · '+line+' '+key,choices:['Over','Under'],answer:p[key]>line?'Over':'Under',
        explanation:p.name+' recorded '+p[key]+' '+key+' for '+p.team+'.'}
    })
  }
  return pool
    .slice(0,5).map(p=>{
      const others=randomOrder(players.filter(x=>x.year===p.year&&x.team===p.team&&(x.runs!==p.runs||x.balls!==p.balls))).slice(0,3)
      return {prompt:p.year+' · '+p.team+' · '+p.runs+' runs off '+p.balls+' balls. Who am I?',
        choices:randomOrder([p,...others]).map(x=>x.name),answer:p.name,
        explanation:p.name+' hit '+p.fours+' fours and '+p.sixes+' sixes.'}
    })
}

export default function QuizRound({mode,players,bestKey}:{mode:Quiz;players:Batter[];bestKey:string}){
  const [deck]=useState(()=>questions(mode,players))
  const [turn,next]=useState(0)
  const [answer,pick]=useState('')
  const [score,update]=useState(0)
  const [best,record]=useState(()=>Number(localStorage.getItem(bestKey))||0)
  const q=deck[turn]
  const finished=turn===deck.length-1&&!!answer
  const {timer,expired}=useQuizTimer(turn,!answer,()=>submit('timeout'))
  function submit(choice:string){
    if(expired()) choice='timeout'
    if(answer)return
    cue(choice==='timeout'?'timeout':choice===q.answer?'select':'miss')
    const total=score+Number(choice===q.answer)
    update(total)
    pick(choice)
    if(turn===deck.length-1&&total>best){
      record(total)
      localStorage.setItem(bestKey,String(total))
    }
  }
  if(finished)return <QuizResult score={score} total={deck.length} best={best}
    feedback={(answer==='timeout'?'Time’s up! ':answer===q.answer?'Correct! ':'Miss. ')+'Answer: '+q.answer+'. '+q.explanation}/>
  return <div className="quiz">
    <div className="flex justify-between gap-2 flex-wrap">
      <b>Round {turn+1} / {deck.length}</b><b>Score {score}</b><b>Best {best}</b>
    </div>
    <progress value={turn+Number(!!answer)} max={deck.length} aria-label="Quiz progress"/>
    {timer}<h3>{q.prompt}</h3>
    <div className="choices">{q.choices.map(c=><button disabled={!!answer} key={c}
      data-result={answer?(c===q.answer?'yes':c===answer?'no':'skip'):undefined}
      onClick={()=>submit(c)}>{c}</button>)}</div>
    <div role="status">{answer&&<>
      <p>{answer==='timeout'&&'Time’s up! '}<b>{answer===q.answer?'Correct!':'Answer: '+q.answer+'.'}</b> {q.explanation}</p>
      
        <button onClick={()=>{pick('');next(turn+1)}}>Next question →</button>
    </>}</div>
  </div>
}



