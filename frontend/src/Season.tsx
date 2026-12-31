import {useEffect,useMemo,useState} from 'react'
import SportRange from './SportRange'
import {aliases,defaults,fields,lowFirst,roleOf,fullCard,validationError,metrics,filters,parse,search,type Index,type Metric,type Query} from './iplQuery'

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
  const role=roleOf(q.metric)
  const categories=['Batter','Bowler','Fielder','Player','Team','Pair']
  const available=metrics.filter(k=>roleOf(k)===role)
  const columns=[q.metric,...available.filter(k=>k!==q.metric&&
    (fullCard(q)||!fullCard({...q,metric:k}))&&!validationError({...q,metric:k}))]
  function rankBy(metric:Metric){
    const same=roleOf(metric)===role
    apply({...q,metric,...(fullCard({...q,metric})?{opening:false,firstFaced:false,from:1,to:20}:{}),ascending:lowFirst.includes(metric),
      conditions:same?q.conditions:{},minimums:same?q.minimums:{}})
  }
  function apply(next:Query,asked=false){
    if(!asked)type('')
    set(next);warn('');show(true);more(50)
  }
  function submit(){
    try{apply(parse(question,data),true)}
    catch(e){show(false);warn(e instanceof Error?e.message:'Please rephrase your question.')}
  }
  const label=(k:number,v:string)=>k===3?(v==='1'?'Batting first':'Chasing'):aliases[v]?v.toUpperCase():v
  const value=(n:number|null,k:Metric)=>n===null?'—':['rate','economy','average','bowlAverage','bowlRate','winRate'].includes(k)?n.toFixed(2):n.toLocaleString('en-US')
  const leader=result?.list[0]
  const ties=leader?result!.list.filter(p=>p[q.metric]===leader[q.metric]).length:0
  let rank=0,seasonStart=0
  return <section className="sheet lab ask">
    <small>IPL · {years[0]}–{years.at(-1)} · {Object.values(data.counts).reduce((a,b)=>a+b,0).toLocaleString('en-US')} MATCHES WITH DELIVERIES</small>
    <h2>Ask a cricket question</h2>
    <form onSubmit={e=>{e.preventDefault();submit()}}>
      <input aria-label="IPL question" type="search" placeholder="What would you like to know about the IPL?" maxLength={220}
        value={question} onChange={e=>{type(e.target.value);warn('');show(false)}}/>
      <button disabled={!question.trim()}>Search →</button>
    </form>
    <p>Search batting, bowling, fielding, player awards and team records. Add seasons, an opponent or a minimum to narrow the results.</p>
    <details><summary>Explore {metrics.length} statistics</summary>
      {categories.map(category=><div key={category}><h3>{category}</h3>
        <div className="flex flex-wrap gap-2">{metrics.filter(k=>roleOf(k)===category).map(k=>
          <button key={k} onClick={e=>{e.currentTarget.closest("details")?.removeAttribute("open");rankBy(k)}}>{fields[k]}</button>)}</div></div>)}
    </details>
    {active&&validationError(q)&&<p role="alert">{validationError(q)}</p>}
    {error&&<p role="alert">{error}</p>}
    <div className="flex gap-3 flex-wrap">
      <button aria-expanded={manual} onClick={()=>expand(!manual)}>{manual?'Hide filters':'Build with filters'}</button>
      <button onClick={()=>{set(defaults(data));type('');warn('');show(false);expand(false)}}>Reset</button>
    </div>
    {manual&&<div className="conditions">
      <label>Rank by<select value={q.metric} onChange={e=>rankBy(e.target.value as Metric)}>
        {categories.map(c=><optgroup key={c} label={c}>{metrics.filter(k=>roleOf(k)===c).map(k=><option key={k} value={k}>{fields[k]}</option>)}</optgroup>)}
      </select></label>
      <label>Seasons<select value={q.yearly?'each':'all'} onChange={e=>apply({...q,yearly:e.target.value==='each'})}>
        <option value="all">Combined</option><option value="each">Rank each season</option></select></label>
      <label>Order<select value={q.ascending?'asc':'desc'} onChange={e=>apply({...q,ascending:e.target.value==='asc'})}>
        <option value="desc">Highest first</option><option value="asc">Lowest first</option></select></label>
      {(['start','end'] as const).map(k=><label key={k}>{k==='start'?'First season':'Last season'}
        <select value={q[k]} onChange={e=>{
          const y=+e.target.value
          apply(k==='start'?{...q,start:y,end:Math.max(y,q.end)}:{...q,end:y,start:Math.min(y,q.start)})
        }}>{years.map(y=><option key={y}>{y}</option>)}</select></label>)}
      <label>Stage<select value={q.stage} onChange={e=>apply({...q,stage:e.target.value})}>
        <option value="">All matches</option><option>Playoffs</option><option>Final</option></select></label>
      {Object.entries(filters).filter(([k])=>!fullCard(q)||k==='5'||k==='1'||k==='2'||(k==='3'&&!['Player','Team'].includes(role))||(k==='0'&&role==='Batter')||(k==='7'&&role==='Bowler')).map(([k,name])=><label key={k}>{['Team','Player'].includes(role)&&k==='1'?'Team':['Team','Player'].includes(role)&&k==='2'?'Opponent':name}
        <select value={q.conditions[+k]??''} onChange={e=>apply({...q,conditions:{...q.conditions,[k]:e.target.value}})}>
          <option value="">Any</option>
          {(k==='3'?['1','2']:data.columns[+k]).map(v=><option key={v} value={v}>{label(+k,v)}</option>)}
          {(k==='1'||k==='2')&&Object.keys(aliases).map(v=><option key={v} value={v}>{v.toUpperCase()}</option>)}
        </select></label>)}
      {!fullCard(q)&&<label>Delivery<select value={q.opening?'first':q.firstFaced?'batter':'all'} onChange={e=>apply({...q,opening:e.target.value==='first',firstFaced:e.target.value==='batter',from:1,to:20})}>
        <option value="all">Selected overs</option><option value="first">Team opening delivery</option><option value="batter">First ball each batter faced</option></select></label>}
      <label>Group by<select value={q.byOpponent?'pair':'player'} onChange={e=>apply({...q,byOpponent:e.target.value==='pair'})}>
        <option value="player">Player</option><option value="pair">Player and opponent</option></select></label>
      {!fullCard(q)&&!q.opening&&<><SportRange sport="cricket" label="First over" min={1} max={20} value={q.from}
        change={from=>apply({...q,from,to:Math.max(q.to,from)})}/>
      <SportRange sport="cricket" label="Last over" min={1} max={20} value={q.to}
        change={to=>apply({...q,to,from:Math.min(q.from,to)})}/></>}
      {available.map(k=><label key={k}>Minimum {fields[k].toLowerCase()}
        <input type="number" min="0" value={q.minimums[k]??''} placeholder="0" onChange={e=>apply({...q,minimums:{...q.minimums,[k]:e.target.value?Math.max(0,Math.floor(+e.target.value)):undefined}})}/>
      </label>)}
      <label>{q.yearly?'Top ranks per season':'Top results'}<input type="number" min="1" value={q.top||''} placeholder={q.yearly?"1":"All"} onChange={e=>apply({...q,top:Math.max(0,Math.floor(+e.target.value))})}/></label>
      {!active&&<button onClick={()=>apply(q)}>Show results</button>}
    </div>}
    {result&&<>
      {(q.opening||q.firstFaced)&&<fieldset className="my-4">
        <legend>Which first ball?</legend>
        <div className="flex flex-wrap gap-2 my-2">
          <button aria-pressed={q.opening} onClick={()=>apply({...q,opening:true,firstFaced:false,from:1,to:20})}>{q.opening?'\u2713 ':''}Team opening delivery</button>
          <button aria-pressed={q.firstFaced} onClick={()=>apply({...q,opening:false,firstFaced:true})}>{q.firstFaced?'\u2713 ':''}First ball each batter faced</button>
        </div>
        <p>{q.opening?'One opening delivery per team innings, including a wide or no-ball.':'The first delivery each batter faced in the innings, even if they came in later. Wides are skipped. No-balls count.'}</p>
      </fieldset>}
      <div className="summary-line">{[fields[q.metric],...(q.stage?[q.stage]:[]),q.start===q.end?q.start:q.start+'–'+q.end,...(q.byOpponent?['By opponent']:[]),fullCard(q)?'Scorecards':q.opening?'Team opening delivery':'Overs '+q.from+'–'+q.to,
        ...Object.entries(q.conditions).filter(([,v])=>v).map(([k,v])=>(filters[+k]??role)+': '+label(+k,v)),...metrics.filter(k=>q.minimums[k]!==undefined).map(k=>q.minimums[k]+'+ '+fields[k].toLowerCase()),...(q.yearly?['Top '+(q.top||1)+' per season']:q.top?['Top '+q.top]:[])].map(x=><span key={x}>{x}</span>)}</div>
      <div role="status">{leader&&leader[q.metric]!==null?<>{q.yearly?<h3>{fields[q.metric]} by season - {new Set(result.list.map(p=>p.year)).size} seasons with qualifying results</h3>:<h3>{leader.name}{ties>1?' + '+(ties-1)+' tied':''} · {value(leader[q.metric],q.metric)} {fields[q.metric].toLowerCase()}</h3>}
        {result.list.length} {q.yearly?'ranked entries':q.byOpponent?'matchups':role.toLowerCase()+'s'} · {result.count} matches with matching deliveries before qualification</>:'No qualifying records. Try adjusting the filters.'}</div>
      {!!leader&&<div className="overflow-x-auto max-h-96"><table><thead><tr>{q.yearly&&<th>Season</th>}<th>{role}</th>{columns.map(k=><th key={k}>{fields[k]}</th>)}<th>Matches</th></tr></thead>
      <tbody>{result.list.slice(0,limit).map((p,i)=>{
        if(!i||result.list[i-1].year!==p.year)seasonStart=i
        if(i===seasonStart||result.list[i-1][q.metric]!==p[q.metric])rank=i-seasonStart+1
        return <tr key={p.year+':'+p.name}>{q.yearly&&<td>{p.year}</td>}<th><span>{p[q.metric]===null?'—':rank}</span>{p.name}<em title={[...p.teams].join(', ')}>{[...p.teams].join(', ')}</em></th>
          {columns.map(k=><td key={k} className={q.metric===k?'highlight':''}>{value(p[k],k)}</td>)}<td>{p.matches.size}</td></tr>
      })}</tbody></table></div>}
      {limit<result.list.length&&<button onClick={()=>more(limit+50)}>Show more</button>}
    </>}
    <details><summary>How search works & data coverage</summary>
      <p>Search matches supported English phrases and archive names. Use filters for initials and venues. Seasons are combined by default. Add "every year" to rank each season separately. Each season shows first place including ties unless you ask for more ranks. Powerplay means overs 1–6, middle 7–15 and death 16–20. Last over means over 20, even in shortened games. Chasing means the second innings.</p>
      <p>Scorecard stats use whole innings or matches. Economy uses six legal balls per over. Bowling average and bowling strike rate use credited wickets. Batting average divides runs by dismissals. Undefined rates appear last. Win percentage includes all matches with deliveries. Team names follow the scorecards, combining Bangalore and Bengaluru for RCB. Playoffs include all postseason stages. Partnerships use runs while a pair is at the crease. Fielding records count named involvements, including shared run-outs. Squad appearances use the listed players. Regulation ties also count when a super over decided the winner.</p>
      <p>Fifties are scores of 50 to 99. Hundreds include every score of 100 or more. Innings batted counts appearances on strike. First ball defaults to the team opening delivery. Ask for the first ball of his innings to count each batter separately. Dot balls score zero team runs and default to bowlers. Ask for dot balls faced to rank batters. Use "against a team" to compare player and opponent pairs.</p>
      <p>Boundaries combine fours and sixes. Super overs excluded. Balls exclude wides. Strike rate is 100 × runs / balls before rounding. Wickets exclude run-outs and other non-bowler dismissals. Fours and sixes use batter runs per delivery through 2024. From 2025, flagged non-boundaries are excluded. Names may vary or coincide. A dash means unavailable.</p>
    </details>
  </section>
}

