export type Index = {columns:Record<number,string[]>;counts:Record<string,number>;rows:number[][]}
export const fields={runs:'Runs',dotsFaced:'Dot balls faced',dots:'Dot balls bowled',fifties:'Fifties',hundreds:'Hundreds',high:'Highest score',innings:'Innings batted',balls:'Balls faced',fours:'Fours',sixes:'Sixes',boundaries:'Boundaries',rate:'Strike rate',wickets:'Wickets'}
export type Metric=keyof typeof fields
export const metrics=Object.keys(fields) as Metric[]
export const isBowling=(k:string)=>k==='wickets'||k==='dots'
const terms:Record<Metric,string>={
  runs:'run tally|runs?',
  dotsFaced:'dot ?balls? faced|dots? faced|faced (?:the )?(?:most )?dot ?balls?',
  dots:'dot ?balls?(?: bowled)?|dots?',
  fifties:'fift(?:y|ies)|50s?|half centur(?:y|ies)',
  hundreds:'hundreds?|100s?|centur(?:y|ies)|tons?',
  high:'highest (?:individual )?score|high score|best score',
  innings:'innings batted|batting innings|innings played',
  balls:'balls?(?: faced)?|deliveries faced',
  fours:'fours?|4s',
  sixes:'six(?:es)?|6s',
  boundaries:'boundar(?:y|ies)',
  rate:'(?:batting )?(?:strike ?rates?|sr)',
  wickets:'wickets?|wkts?|dismissed|dismissals?|got out'
}
export const filters:Record<number,string>={0:'Batter',1:'Batting team',2:'Bowling team',3:'Innings',5:'Venue',7:'Bowler'}
export function defaults(data:Index){
  const years=Object.keys(data.counts).map(Number)
  return {start:Math.min(...years),end:Math.max(...years),from:1,to:20,minimums:{} as Partial<Record<Metric,number>>,top:0,opening:false,byOpponent:false,metric:'runs' as Metric,conditions:{} as Record<number,string>}
}
export type Query=ReturnType<typeof defaults>
export const aliases:Record<string,string[]>={
  rcb:['Royal Challengers Bangalore','Royal Challengers Bengaluru'],
  rps:['Rising Pune Supergiants','Rising Pune Supergiant'],
  csk:['Chennai Super Kings'],mi:['Mumbai Indians'],srh:['Sunrisers Hyderabad'],kkr:['Kolkata Knight Riders'],
  rr:['Rajasthan Royals'],dc:['Delhi Capitals'],dd:['Delhi Daredevils'],kxip:['Kings XI Punjab'],
  pbks:['Punjab Kings'],lsg:['Lucknow Super Giants'],gt:['Gujarat Titans'],gl:['Gujarat Lions']
}
const playerAliases:Record<string,string>={
  'jasprit bumrah':'JJ Bumrah','yuzvendra chahal':'YS Chahal','lasith malinga':'SL Malinga',
  'ravichandran ashwin':'R Ashwin','dwayne bravo':'DJ Bravo','ms dhoni':'MS Dhoni',
  'mahendra singh dhoni':'MS Dhoni','kohli':'Virat Kohli','dhoni':'MS Dhoni','bumrah':'JJ Bumrah',
  'chris gayle':'Chris Gayle','rohit sharma':'Rohit Sharma'
}
const numbers:Record<string,string>={one:'1',two:'2',three:'3',four:'4',five:'5',six:'6',seven:'7',eight:'8',nine:'9',ten:'10'}
const normalize=(s:string)=>s.toLowerCase().replace(/[’']s\b/g,'').replace(/[^a-z0-9]+/g,' ').trim()
export function parse(text:string,data:Index){
  const q=defaults(data)
  const fail=(reason:string):never=>{throw Error(reason)}
  let s=' '+text.toLowerCase().replace(/half-centur/g,'half centur').replace(/dot-ball/g,'dot ball').replace(/\bsixex\b/g,'sixes').replace(/\bhot\b/g,'hit').replace(/\b(?:no|number)\.?\s+of\b/g,' ').replace(/strike-rate/g,'strike rate').replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/[():]/g,' ').replace(/[–—-]/g,' to ').replace(/(\d+)\+/g,'minimum $1').replace(/[?.,!]/g,' ').replace(/(\d+)(st|nd|rd|th)\b/g,'$1').replace(/\s+/g,' ').trim()+' '
  function take(re:RegExp){
    const match=s.match(re)
    if(match)s=s.replace(re,' ').replace(/\s+/g,' ')
    return match
  }
  if(/\b(?:a single|a|one|single) season\b/.test(s))fail('Choose a specific year. This search combines the selected seasons.')
  s=s.replace(/\b(?:vs\.?|versus)\s+/g,'against ')
  q.opening=!!take(/\b(?:(?:on|off|from|in) )?(?:the )?(?:first|1|opening) (?:ball|delivery)(?: (?:of|in) (?:the |an |each )?innings?)?\b/)
  q.byOpponent=!!take(/\bagainst (?:a |any |one |a single |the same )?team\b/)
  if(/\b(?:batter|batsman|batters|batsmen)\b/.test(s))s=s.replace(/\bdot balls?\b(?! faced)/,'dot balls faced')
  // Read thresholds before seasons so four-digit run totals aren't treated as years.
  s=s.replace(/\b(?:atleast|min of|minimum of|no fewer than)\b/g,'minimum')
    .replace(/\b(?:ovrs?|ovs)\b/g,'overs').replace(/\b(?:lasts|finals|firsts) (?=(?:\w+ )?overs?\b)/g,x=>x.slice(0,-2)+' ')
    .replace(/\b(?:min|minimum|at least) minimum /g,'minimum ')
  const top=take(/\btop (\d+)\b/)
  if(top){
    q.top=Number(top[1])
    if(!q.top)fail('Choose a positive number of results.')
  }
  for(const metric of metrics){
    const unit='(?:'+terms[metric]+')'
    const minimum=take(new RegExp('\\b(?:minimum|min|at least) (?:(\\d+) '+unit+'|'+unit+' (?:of )?(\\d+))\\b'))
    if(minimum)q.minimums[metric]=Number(minimum[1]??minimum[2])
  }
  const range=take(/\b(\d{4}) (?:to|and|through) (\d{4})\b/)
  if(range){q.start=+range[1];q.end=+range[2]}
  else{
    const y=take(/\b(?:(since|from|until|through|before|after) )?(\d{4})\b/)
    if(y){
      const year=+y[2]
      if(!data.counts[year])fail('Available IPL seasons: '+q.start+'–'+q.end+'.')
      if(!['until','through','before'].includes(y[1]))q.start=year+Number(y[1]==='after')
      if(!['since','from','after'].includes(y[1]))q.end=year-Number(y[1]==='before')
    }
  }
  if(!data.counts[q.start]||!data.counts[q.end]||q.start>q.end)fail('Choose a valid season range within the archive.')
  s=s.replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten) (?=overs?\b)/g,(_,n)=>numbers[n]+' ')
  const span=take(/\b(?:overs? )?(\d+) (?:to|and) (\d+) overs?\b|\bovers? (\d+) (?:to|and) (\d+)\b/)
  if(span){q.from=+(span[1]||span[3]);q.to=+(span[2]||span[4])}
  else if(take(/\bpower ?play\b/))q.to=6
  else if(take(/\bdeath overs?\b/))q.from=16
  else if(take(/\bmiddle overs?\b/)){q.from=7;q.to=15}
  else{
    const tail=take(/\b(last|final|first) (?:(\d+) )?overs?\b/)
    const single=tail?null:take(/\b(?:over (\d+)|(\d+) over)\b/)
    if(tail){
      const n=Number(tail[2]??1)
      if(tail[1]==='first')q.to=n
      else q.from=21-n
    }else if(single)q.from=q.to=+(single[1]||single[2])
  }
  if(q.from<1||q.to>20||q.from>q.to)fail('Use overs 1 through 20 in ascending order.')
  if(take(/\b(chasing|chases?|batting second|2 innings?)\b/))q.conditions[3]='2'
  else if(take(/\b(batting first|1 innings?)\b/))q.conditions[3]='1'
  const requested=metrics.find(metric=>take(new RegExp('\\b(?:'+terms[metric]+')\\b')))
  q.metric=requested??fail('Choose a statistic from Rank by in the filters.')
  const bowling=isBowling(q.metric)
  if(metrics.some(k=>q.minimums[k]!==undefined && isBowling(k)!==bowling))
    fail(bowling?'Minimum runs and other batting filters apply to batting only.':'Minimum wickets applies to bowling only.')
  if(q.opening&&q.from>1)fail('The opening delivery is in over 1.')
  function condition(k:number,value:string){
    if(q.conditions[k])fail('Use one '+filters[k].toLowerCase()+' per question.')
    q.conditions[k]=value
  }
  s=' '+normalize(s)+' '
  for(const [alias,name] of Object.entries(playerAliases)){
    if(!s.includes(' '+normalize(name)+' ')&&!s.includes(' t kohli '))s=s.replace(' '+alias+' ',' '+normalize(name)+' ')
  }
  const teams=[...data.columns[1],...Object.keys(aliases)].sort((a,b)=>b.length-a.length)
  for(const team of teams){
    const name=normalize(team)
    const match=take(new RegExp('\\b(?:(against|vs|versus) )?'+name+'\\b'))
    if(match)condition(Boolean(match[1])!==bowling?2:1,team)
  }
  for(const name of [...data.columns[0],...data.columns[7]].sort((a,b)=>b.length-a.length)){
    const key=normalize(name)
    if(key.length<3||!s.includes(' '+key+' '))continue
    const match=take(new RegExp('\\b(?:(against|vs|versus|off|by) )?'+key+'\\b'))
    if(!match)continue
    const bowler=bowling?match[1]==='by'||q.metric==='dots'&&!match[1]||/\b(?:wickets?|wkts?)\b/i.test(text)&&!match[1]:!!match[1]&&match[1]!=='by'
    const k=bowler?7:0
    if(!data.columns[k].includes(name))fail('Select the player from the batter or bowler filter.')
    condition(k,name)
  }
  if(validationError(q))fail(validationError(q))
  const venue=take(/\bat ([a-z0-9 ]+?) *(?=$)/)
  if(venue){
    const matches=data.columns[5].filter(v=>normalize(v).includes(venue[1].trim()))
    if(matches.length===1)condition(5,matches[0])
    else s+=' '+venue[1]
  }
  const unknown=s.split(' ').filter(w=>w&&!('bowled best top batters batsmen bowlers facing faced which who what how many did does has have had is was are scored scores score made hit hits took taken the most highest leading total ipl indian premier league batsman batter player players bowler in of for by all seasons season across from between to and during while with show me give get list times matches throughout history records record tell please find').split(' ').includes(w))
  if(unknown.length)fail('Could not match “'+unknown.join(' ')+'”. Try the listed names or use the filters below.')
  return q
}

export function validationError(q:Query){
  const partial=q.opening||q.from!==1||q.to!==20||q.conditions[7]
  if(partial&&(['fifties','hundreds','high'] as Metric[]).some(k=>q.metric===k||q.minimums[k]!==undefined))
    return 'Innings scores and milestones require all overs and all bowlers. You can filter by opposing team.'
  return ''
}

export function search(data:Index,q:Query){
  const bowling=isBowling(q.metric)
  const index=bowling?7:0
  const team=bowling?2:1
  const tests=Object.entries(q.conditions).filter(([,v])=>v).map(([key,value])=>{
    const k=+key
    const allowed=k===3?[+value]:(aliases[value]??[value]).map(v=>data.columns[k].indexOf(v))
    return (row:number[])=>allowed.includes(row[k])
  })
  const totals=new Map<string,{name:string;scores:Map<number,number>;fifties:number;hundreds:number;high:number;innings:number;dots:number;dotsFaced:number;teams:Set<string>;matches:Set<number>;runs:number;balls:number;fours:number;sixes:number;boundaries:number;wickets:number;rate:number|null}>()
  const matches=new Set<number>()
  for(const r of data.rows){
    if(r[6]<q.start||r[6]>q.end||r[4]<q.from||r[4]>q.to||!tests.every(t=>t(r)))continue
    if(q.opening&&!r[15])continue
    const opponent=data.columns[bowling?1:2][r[bowling?1:2]]
    const against=q.byOpponent?' vs '+(opponent==='Royal Challengers Bangalore'?'Royal Challengers Bengaluru':opponent):''
    const id=r[index]+against
    if(!totals.has(id))totals.set(id,{name:data.columns[index][r[index]]+against,scores:new Map(),fifties:0,hundreds:0,high:0,innings:0,dots:0,dotsFaced:0,teams:new Set(),matches:new Set(),runs:0,balls:0,fours:0,sixes:0,boundaries:0,wickets:0,rate:null})
    const p=totals.get(id)!
    p.teams.add(data.columns[team][r[team]])
    p.matches.add(r[8]);matches.add(r[8])
    p.dots+=r[14];p.dotsFaced+=r[14]
    if(!bowling){
      const innings=r[8]*10+r[3]
      p.scores.set(innings,(p.scores.get(innings)??0)+r[9])
    }
    p.runs+=r[9];p.balls+=r[10];p.fours+=r[11];p.sixes+=r[12];p.wickets+=r[13];p.boundaries+=r[11]+r[12]
  }
  const requirements=metrics.filter(k=>q.minimums[k]!==undefined)
  const list=[...totals.values()].filter(p=>{
    p.innings=p.scores.size
    for(const score of p.scores.values()){
      p.high=Math.max(p.high,score)
      if(score>=100)p.hundreds++
      else if(score>=50)p.fifties++
    }
    p.rate=p.balls?100*p.runs/p.balls:null
    return requirements.every(k=>(p[k]??-1)>=q.minimums[k]!)
  })
  list.sort((a,b)=>(b[q.metric]??-1)-(a[q.metric]??-1)||a.name.localeCompare(b.name))
  return {list:q.top?list.slice(0,q.top):list,count:matches.size}
}


