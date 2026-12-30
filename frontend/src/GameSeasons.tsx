import {useEffect,useState} from 'react'
import Games from './Games'

export type Card={name:string;team:string;year:string;runs:number;balls:number;fours:number;sixes:number}
type Archive=Record<string,{matches:number;players:Omit<Card,'year'>[]}>
export default function GameSeasons(){
  const [archive,load]=useState<Archive>()
  const [failed,fail]=useState(false)
  const [selected,select]=useState(()=>localStorage.getItem('ipl-season')??'all')
  useEffect(()=>{
    if(failed)return
    const c=new AbortController()
    fetch('/ipl-games.json',{signal:c.signal}).then(r=>r.json()).then((data:Archive)=>{
      if(!Object.keys(data).length||Object.values(data).some(v=>v.players.length<60))throw Error()
      load(data)
    }).catch(()=>{if(!c.signal.aborted)fail(true)})
    return ()=>c.abort()
  },[failed])
  if(failed)return <p role="alert">Season archive unavailable. <button onClick={()=>fail(false)}>Retry</button></p>
  if(!archive)return <p role="status">Loading IPL seasons…</p>
  const years=Object.keys(archive).sort().reverse()
  const season=years.includes(selected)?selected:'all'
  const scope=season==='all'?years:[season]
  const players=scope.flatMap(year=>archive[year].players.map(p=>({
    ...p,year,name:season==='all'?p.name+' ('+year+')':p.name
  })))
  const count=scope.reduce((n,y)=>n+archive[y].matches,0)
  const label=season==='all'?years.at(-1)+'–'+years[0]:season
  const selector=<label className="season-select">IPL season
    <select value={season} onChange={e=>{
      select(e.target.value)
      localStorage.setItem('ipl-season',e.target.value)
    }}>
      <option value="all">All seasons · {label}</option>
      {years.map(y=><option key={y}>{y}</option>)}
    </select>
  </label>
  return <Games players={players} season={season} label={label} count={count} selector={selector}/>
}
