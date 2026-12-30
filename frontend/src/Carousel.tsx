import Highlight, {ClipCredits} from './Highlight'
import {useEffect, useRef, useState} from 'react'
import './landing.css'

type Sport = {slug:string; displayName:string; status:string}

function Emblem({slug}:{slug:string}) {
  if(slug==='cricket'||slug==='football') return <img src={'/'+slug+'-ball.svg'} alt=""/>
  if(slug==='basketball'||slug==='tennis') return <svg viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="48" fill={slug==='tennis'?'#dcfd4b':'#ff762f'}/>
    {slug==='tennis'?<path d="M13 19C60 25 16 78 76 90M24 10C84 22 40 75 87 81" stroke="white" strokeWidth="5" fill="none"/>:
      <g fill="none" stroke="#3e180d" strokeWidth="3" transform="rotate(-30 50 50)">
        <circle cx="50" cy="50" r="48"/><path d="M2 50H98M50 2V98M18 14Q53 50 18 86M82 14Q47 50 82 86"/>
      </g>}
  </svg>
  return <div className="glyph">{slug==='formula-1'?'🏎️':slug==='kabaddi'?'🤼':'★'}</div>
}

export default function Carousel({sports}:{sports:Sport[]}) {
  const track=useRef<HTMLDivElement>(null)
  const position=useRef(0)
  const held=useRef(false)
  const touch=useRef<number|null>(null)
  const [paused,pause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [current,setCurrent]=useState(0)
  const [hover,point]=useState<number|null>(null)
  const [focus,select]=useState<number|null>(null)
  const [preview,show]=useState<number|null>(null)
  useEffect(()=>{
    if(preview===null)return
    const timer=setTimeout(()=>show(null),4800)
    return ()=>clearTimeout(timer)
  },[preview])
  const visibleIndex=useRef(0)
  useEffect(()=>{
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    const stop=()=>{if(motion.matches)pause(true)}
    motion.addEventListener('change',stop)
    return ()=>motion.removeEventListener('change',stop)
  },[])
  const n=sports.length
  const wrap=(x:number)=>((x%n)+n)%n
  function layout(){
    const el=track.current
    if(!el)return
    const step=el.clientWidth/Math.min(n,el.clientWidth<620?1.45:el.clientWidth<950?3.3:4.85)
    const bend=Math.min(1,el.clientWidth/980)
    Array.from(el.children).forEach((child,i)=>{
      const d=wrap(i-position.current+n/2)-n/2
      const card=child as HTMLElement
      card.style.width=step*.92+'px'
      card.style.transform='translate(-50%,-50%) translate('+d*step+'px,'+(-d*d*6*bend)+'px) perspective(900px) rotateY('+(-d*8*bend)+'deg) rotate('+(-d*1.8*bend)+'deg)'
    })
    const center=wrap(Math.round(position.current))
    if(visibleIndex.current!==center){
      visibleIndex.current=center
      setCurrent(center)
    }
  }
  useEffect(()=>{
    let frame=0,last=performance.now()
    const tick=(now:number)=>{
      if(preview===null && !held.current && !track.current?.matches(':focus-within') && !paused){
        position.current=wrap(position.current+Math.min(64,now-last)/4900)
        layout()
      }
      last=now
      if(!paused)frame=requestAnimationFrame(tick)
    }
    layout()
    if(!paused)frame=requestAnimationFrame(tick)
    window.addEventListener('resize',layout)
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',layout)}
  },[paused,n,preview])
  function go(index:number){
    show(null)
    position.current=wrap(index)
    layout()
  }
  return <section className="reel" aria-label="Choose a sport" aria-roledescription="carousel">
    <div className="track" ref={track}
      onPointerEnter={e=>{if(e.pointerType!=='touch')held.current=true}}
      onPointerLeave={()=>{held.current=false}}
      onTouchStart={e=>{touch.current=e.touches[0].clientX;pause(true)}}
      onTouchEnd={e=>{
        if(touch.current===null)return
        const delta=touch.current-e.changedTouches[0].clientX
        if(Math.abs(delta)>35)go(current+Math.sign(delta))
        touch.current=null
      }}>
      {sports.map((s,i)=>{
        const ready=s.status==='ACTIVE'
        return <a className="ticket" onPointerEnter={e=>{if(e.pointerType!=='touch'){show(null);point(i)}}} onPointerLeave={()=>point(null)} data-sport={s.slug} key={s.slug}
          tabIndex={0} href={ready?'#/'+s.slug:undefined} aria-disabled={!ready}
          onFocus={e=>{if(e.target.matches(':focus-visible')){go(i);select(i)}}} onBlur={()=>select(null)}>
          <div className="poster" aria-hidden="true"><Emblem slug={s.slug}/><Highlight sport={s.slug} active={(hover??focus??preview)===i}/></div>
          <div className="caption"><b>{s.displayName}</b><small>{ready?'Explore ↗':'Coming soon'}</small></div>
        </a>
      })}
    </div>
    <div className="controls">
      <button onClick={()=>go(current-1)} aria-label="Previous sport">Prev</button>
      {sports.map((s,i)=><button className="mark" aria-label={'Show '+s.displayName} aria-current={current===i?'true':undefined} key={s.slug} onClick={()=>{go(i);show(i)}}/>)}
      <button onClick={()=>go(current+1)} aria-label="Next sport">Next</button>
      <button aria-label={paused?'Play rotation':'Pause rotation'} onClick={()=>pause(!paused)}>{paused?'▶':'Ⅱ'}</button>
    </div>
    <ClipCredits/>
  </section>
}





