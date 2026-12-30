import {useState} from 'react'

let context: AudioContext | undefined
let enabled=localStorage.getItem('sportify-sounds')!=='off'
function unlock(){
  if(!enabled || !window.AudioContext)return
  try {
    context ??= new AudioContext()
    if(context.state==='suspended')void context.resume().catch(()=>{})
  } catch { /* Game play remains available without audio. */ }
}

export function cue(kind:'tick'|'timeout'|'miss'|'select'){
  if(!enabled||document.hidden||!context||context.state!=='running')return
  const ctx=context
  const [start,end,duration,volume]={
    tick:[1120,820,.06,.035],timeout:[420,105,.45,.07],
    miss:[195,125,.18,.05],select:[550,360,.08,.045]
  }[kind]
  const wave=ctx.createOscillator()
  const gain=ctx.createGain()
  const now=ctx.currentTime
  wave.type=kind==='miss'||kind==='timeout'?'triangle':'sine'
  wave.frequency.setValueAtTime(start,now)
  wave.frequency.exponentialRampToValueAtTime(end,now+duration)
  gain.gain.setValueAtTime(0,now)
  gain.gain.linearRampToValueAtTime(volume,now+.005)
  gain.gain.exponentialRampToValueAtTime(.0001,now+duration)
  wave.connect(gain).connect(ctx.destination)
  wave.start(now)
  wave.stop(now+duration)
}

export function SoundButton(){
  const [on,setOn]=useState(enabled)
  return <button type="button" className="sound-toggle" aria-pressed={on} onClick={()=>{
    enabled=!enabled
    setOn(enabled)
    localStorage.setItem('sportify-sounds',enabled?'on':'off')
    if(enabled){unlock();cue('select')}
  }}>Sound {on?'on':'off'}</button>
}
export {unlock}
