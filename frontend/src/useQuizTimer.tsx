import {cue} from './GameSound'
import {useLayoutEffect, useRef, useState} from 'react'

const seconds=7

export function useQuizTimer(question: unknown, running: boolean, onExpire: () => void) {
  const [timed,setTimed]=useState(()=>localStorage.getItem('quizTimer')!=='off')
  const [left,setLeft]=useState(seconds)
  const deadline=useRef(Infinity)
  const expire=useRef(onExpire)
  useLayoutEffect(()=>{expire.current=onExpire})

  useLayoutEffect(()=>{
    if(!timed || !running) return
    deadline.current=Date.now()+seconds*1000
    setLeft(seconds)
    let previous=seconds
    const id=window.setInterval(()=>{
      const remaining=Math.max(0,Math.ceil((deadline.current-Date.now())/1000))
      if(remaining!==previous && remaining>0 && remaining<=5)cue('tick')
      previous=remaining
      setLeft(remaining)
      if(!remaining){
        clearInterval(id)
        expire.current()
      }
    },100)
    return ()=>clearInterval(id)
  },[question,running,timed])

  const expired=()=>timed && Date.now()>=deadline.current
  const timer=running && <div className="quiz-clock" data-low={timed&&left<=5}>
    {timed?<><b role="timer" aria-label={left+' seconds left'}>0:{String(left).padStart(2,'0')}</b>
      <div aria-hidden="true"><i style={{width:left/seconds*100+'%'}}/></div>
      <span className="sr-only" role="status">{left<=5?'Five seconds left':''}</span></>:<b>Untimed practice</b>}
    <button type="button" onClick={()=>{
      if(expired())return
      localStorage.setItem('quizTimer',timed?'off':'on')
      setTimed(!timed)
    }}>{timed?'Turn timer off':'Start timer'}</button>
  </div>
  return {timer,expired}
}
