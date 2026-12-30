import { useEffect, useRef, useState } from 'react'
import './highlights.css'

const clips: Record<string, [string,string,string,string]> = {
  cricket: ['Cricket','Bohemians_CC_v_Pimlico_Strollers_CC_at_Crouch_End,_London,_England_16.webm','Acabashi','by-sa/4.0'],
  football: ['Football','Derby_County_Ladies_vs_Blackburn_Rovers_30_March_2014_–_Walsh_goal.webm','alemcgfcb.bsky.social','by-sa/4.0'],
  basketball: ['Basketball','Esmaixada.ogv','Coentor','by-sa/3.0'],
  'formula-1': ['Formula 1','2011_Australian_GP_-_Video.ogv','Takashi (Takot)','by/2.0'],
  tennis: ['Tennis','2018_Davis_Cup_Americas_Zone_-_Uruguay_vs_Mexico_-_03.webm','NaBUru38','by-sa/4.0'],
  kabaddi: ['Kabaddi','Kabaddi-japan-2015-10-4.webm','Nesnad','by-sa/4.0']
}

export function ClipCredits(){
  return <details className="clip-credits">
    <summary>Video credits</summary>
    <p>Silent excerpts from Wikimedia Commons, cropped, resized and re-encoded. Each excerpt retains the license linked below.</p>
    {Object.values(clips).map(([name,file,author,license])=>
      <div key={name}><a href={'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file)}>{name}</a> · {author} · <a href={'https://creativecommons.org/licenses/'+license+'/'}>CC {license.toUpperCase().replace('/',' ')}</a></div>)}
  </details>
}

export default function Highlight({sport,active}:{sport:string;active:boolean}){
  const video=useRef<HTMLVideoElement>(null)
  const [playing,setPlaying]=useState(false)
  useEffect(()=>{
    const el=video.current
    if(!el||!active)return
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    function update(){
      if(!el)return
      if(motion.matches||document.hidden){
        el.pause()
        setPlaying(false)
      }else{
        el.muted=true
        void el.play().catch(()=>{})
      }
    }
    update()
    motion.addEventListener('change',update)
    document.addEventListener('visibilitychange',update)
    return ()=>{
      motion.removeEventListener('change',update)
      document.removeEventListener('visibilitychange',update)
      el.pause()
      if(el.readyState)el.currentTime=0
      setPlaying(false)
    }
  },[active])
  if(!Object.hasOwn(clips,sport))return null
  return <video ref={video} className="match-clip" muted loop playsInline preload="none"
    src={'/clips/'+sport+'.mp4'} data-playing={active&&playing}
    onPlaying={e=>setPlaying(!e.currentTarget.paused)}
    onError={()=>setPlaying(false)}/>
}
