import {useEffect,useMemo,useState} from 'react'
import SportRange from './SportRange'
import {aliases,defaults,fields,isBowling,validationError,metrics,filters,parse,search,type Index,type Metric,type Query} from './iplQuery'

export default function Season(){
  const [data,load]=useState<Index>()
  const [failed,fail]=useState(false)
  useEffect(()=>{
    if(failed)return
    const c=new AbortController()
    fetch('/ipl-query.json',{signal:c.signal}).then(r=>r.json()).then(d=>{
      if(!d.rows?.length||!d.columns||!d.counts)throw Error()
      load(d)
    }).catch(()=>{if(!c.signal.aborted)fail(true)})
    return ()=>c.abort()
  },[failed])
  if(failed)return <p role="alert">IPL data unavailable. <button onClick={()=>fail(false)}>Retry</button></p>
  return data?<Builder data={data}/>:<p role="status">Loading IPL records…</p>
}

function Builder({data}:{data:Index}){
  const [question,type]=useState('')
  const [error,warn]=useState('')
  const [q,set]=useState(()=>defaults(data))
  const [active,show]=useState(false)
  const [manual,expand]=useState(false)
  const [limit,more]=useState(50)
  const years=Object.keys(data.counts)
  const result=useMemo(()=>active&&!validationError(q)?search(data,q):null,[data,q,active])
  const bowling=isBowling(q.metric)
  const columns=[q.metric,...metrics.filter(k=>k!==q.metric&&isBowling(k)===bowling&&
    (!['fifties','hundreds','high'].includes(k)||!validationError({...q,metric:k})))]
  function apply(next:Query,asked=false){
    if(!asked)type('')
    set(next);warn('');show(true);more(50)
  }
  function submit(){
    try{apply(parse(question,data),true)}
    catch(e){show(false);warn(e instanceof Error?e.message:'Please rephrase your question.')}
  }
  const label=(k:number,v:string)=>k===3?(v==='1'?'Batting first':'Chasing'):aliases[v]?v.toUpperCase():v
  const value=(n:number|null,k:Metric)=>n===null?'—':k==='rate'?n.toFixed(2):n.toLocaleString('en-US')
  const leader=result?.list[0]
  const ties=leader?result!.list.filter(p=>p[q.metric]===leader[q.metric]).length:0
  let rank=0
  return <section className="sheet lab ask">
    <small>IPL · {years[0]}–{years.at(-1)} · {Object.values(data.counts).reduce((a,b)=>a+b,0).toLocaleString('en-US')} MATCHES WITH DELIVERIES</small>
    <h2>Ask a cricket question</h2>
    <form onSubmit={e=>{e.preventDefault();submit()}}>
      <input aria-label="IPL question" type="search" placeholder="What would you like to know about the IPL?" maxLength={220}
        value={question} onChange={e=>{type(e.target.value);warn('');show(false)}}/>
      <button disabled={!question.trim()}>Search →</button>
    </form>
    <p>Ask about runs, highest scores, fifties, hundreds, innings batted, boundaries, strike rate, dot balls or wickets. Add a season range, player, team, opposition, innings or overs. Combine minimums for batting stats or set minimum wickets for bowling.</p>
    {active&&validationError(q)&&<p role="alert">{validationError(q)}</p>}
    {error&&<p role="alert">{error}</p>}
    <div className="flex gap-3 flex-wrap">
      <button aria-expanded={manual} onClick={()=>expand(!manual)}>{manual?'Hide filters':'Build with filters'}</button>
      <button onClick={()=>{set(defaults(data));type('');warn('');show(false);expand(false)}}>Reset</button>
    </div>
    {manual&&<div className="conditions">
      <label>Rank by<select value={q.metric} onChange={e=>apply({...q,metric:e.target.value as Metric,minimums:isBowling(e.target.value)===bowling?q.minimums:{}})}>{metrics.map(k=><option key={k} value={k}>{fields[k]}</option>)}</select></label>
      {(['start','end'] as const).map(k=><label key={k}>{k==='start'?'First season':'Last season'}
        <select value={q[k]} onChange={e=>{
          const y=+e.target.value
          apply(k==='start'?{...q,start:y,end:Math.max(y,q.end)}:{...q,end:y,start:Math.min(y,q.start)})
        }}>{years.map(y=><option key={y}>{y}</option>)}</select></label>)}
      {Object.entries(filters).map(([k,name])=><label key={k}>{name}
        <select value={q.conditions[+k]??''} onChange={e=>apply({...q,conditions:{...q.conditions,[k]:e.target.value}})}>
          <option value="">Any</option>
          {(k==='3'?['1','2']:data.columns[+k]).map(v=><option key={v} value={v}>{label(+k,v)}</option>)}
          {(k==='1'||k==='2')&&Object.keys(aliases).map(v=><option key={v} value={v}>{v.toUpperCase()}</option>)}
        </select></label>)}
      <label>Delivery<select value={q.opening?'first':'all'} onChange={e=>apply({...q,opening:e.target.value==='first',from:1,to:20})}>
        <option value="all">Selected overs</option><option value="first">First ball of innings</option></select></label>
      <label>Group by<select value={q.byOpponent?'pair':'player'} onChange={e=>apply({...q,byOpponent:e.target.value==='pair'})}>
        <option value="player">Player</option><option value="pair">Player and opponent</option></select></label>
      {!q.opening&&<><SportRange sport="cricket" label="First over" min={1} max={20} value={q.from}
        change={from=>apply({...q,from,to:Math.max(q.to,from)})}/>
      <SportRange sport="cricket" label="Last over" min={1} max={20} value={q.to}
        change={to=>apply({...q,to,from:Math.min(q.from,to)})}/></>}
      {metrics.filter(k=>isBowling(k)===bowling).map(k=><label key={k}>Minimum {fields[k].toLowerCase()}
        <input type="number" min="0" value={q.minimums[k]??''} placeholder="0" onChange={e=>apply({...q,minimums:{...q.minimums,[k]:e.target.value?Math.max(0,Math.floor(+e.target.value)):undefined}})}/>
      </label>)}
      <label>Top results<input type="number" min="1" value={q.top||''} placeholder="All" onChange={e=>apply({...q,top:Math.max(0,Math.floor(+e.target.value))})}/></label>
      {!active&&<button onClick={()=>apply(q)}>Show results</button>}
    </div>}
    {result&&<>
      <div className="summary-line">{[fields[q.metric],q.start===q.end?q.start:q.start+'–'+q.end,...(q.byOpponent?['By opponent']:[]),q.opening?'Opening delivery':'Overs '+q.from+'–'+q.to,
        ...Object.entries(q.conditions).filter(([,v])=>v).map(([k,v])=>filters[+k]+': '+label(+k,v)),...metrics.filter(k=>q.minimums[k]!==undefined).map(k=>q.minimums[k]+'+ '+fields[k].toLowerCase()),...(q.top?['Top '+q.top]:[])].map(x=><span key={x}>{x}</span>)}</div>
      <div role="status">{leader&&leader[q.metric]!==null?<><h3>{leader.name}{ties>1?' + '+(ties-1)+' tied':''} · {value(leader[q.metric],q.metric)} {fields[q.metric].toLowerCase()}</h3>
        {result.list.length} {q.byOpponent?'matchups':bowling?'bowlers':'batters'} · {result.count} matches with matching deliveries before qualification</>:'No qualifying records. Try adjusting the filters.'}</div>
      {!!leader&&<div className="overflow-x-auto max-h-96"><table><thead><tr><th>{bowling?'Bowler':'Batter'}</th>{columns.map(k=><th key={k}>{fields[k]}</th>)}<th>Matches</th></tr></thead>
      <tbody>{result.list.slice(0,limit).map((p,i)=>{
        if(!i||result.list[i-1][q.metric]!==p[q.metric])rank=i+1
        return <tr key={p.name}><th><span>{p[q.metric]===null?'—':rank}</span>{p.name}<em title={[...p.teams].join(', ')}>{[...p.teams].join(', ')}</em></th>
          {columns.map(k=><td key={k} className={q.metric===k?'highlight':''}>{value(p[k],k)}</td>)}<td>{p.matches.size}</td></tr>
      })}</tbody></table></div>}
      {limit<result.list.length&&<button onClick={()=>more(limit+50)}>Show more</button>}
    </>}
    <details><summary>How search works & data coverage</summary>
      <p>Search matches supported English phrases and archive names. Use filters for initials and venues. Season totals are combined. Powerplay means overs 1–6, middle 7–15 and death 16–20. Last over means over 20, even in shortened games. Chasing means the second innings.</p>
      <p>Fifties are scores of 50 to 99. Hundreds include every score of 100 or more. Innings batted counts appearances on strike. First ball means the first recorded delivery, including a wide or no-ball. Dot balls score zero team runs and default to bowlers. Ask for dot balls faced to rank batters. Use "against a team" to compare player and opponent pairs.</p>
      <p>Boundaries combine fours and sixes. Super overs excluded. Balls exclude wides. Strike rate is 100 × runs / balls before rounding. Wickets exclude run-outs and other non-bowler dismissals. Fours and sixes use batter runs per delivery through 2024. From 2025, flagged non-boundaries are excluded. Names may vary or coincide. A dash means unavailable.</p>
    </details>
  </section>
}

