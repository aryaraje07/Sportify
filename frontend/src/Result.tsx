import {createContext,useContext,useEffect,useRef} from 'react'
import './results.css'

export const Replay=createContext<()=>void>(()=>{})
type Props={
  title:string
  score:string
  unit:string
  stats:Record<string,string|number>
  won?:boolean
  children?:React.ReactNode
  next?:()=>void
}

export default function Result({title,score,unit,stats,won,children,next}:Props){
  const replay=useContext(Replay)
  const panel=useRef<HTMLElement>(null)
  useEffect(()=>{
    panel.current?.focus({preventScroll:true})
    panel.current?.scrollIntoView({block:'nearest'})
  },[])
  return <section ref={panel} className="finish" tabIndex={-1} aria-label={title+' · '+score+' '+unit}>
    <div className="finish-banner" data-win={won}>
      {won&&<div className="sparks" aria-hidden="true">{Array.from({length:18},(_,i)=>
        <i key={i} style={{left:(i*37%100)+'%',animationDelay:(i%5)*.09+'s'}}/>)}</div>}
      <div className="finish-copy">
        <small>{next?'Round result':'Final score'}</small>
        <h3>{title}</h3>
      </div>
      <div className="finish-score">{score}<small>{unit}</small></div>
    </div>
    <dl>{Object.entries(stats).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    {children&&<div className="finish-detail">{children}</div>}
    <button className="replay" onClick={()=>{panel.current?.closest('.sheet')?.scrollIntoView({block:'start'}); (next??replay)()}}>{next?'Next round →':'↻ Play again'}</button>
  </section>
}

export function QuizResult({score,total,best,feedback}:{score:number;total:number;best?:number;feedback:string}){
  return <Result title={score===total?'Perfect game!':score>total/2?'Well played!':'Round complete'}
    score={score+' / '+total} unit="correct answers" won={score>total/2}
    stats={{Accuracy:Math.round(score/total*100)+'%',Missed:total-score,...(best===undefined?{}:{'Personal best':best+'/'+total})}}>
    <b>Last question</b> · {feedback}
  </Result>
}

