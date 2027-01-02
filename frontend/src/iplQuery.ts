type Role='Pair'|'Batter'|'Bowler'|'Fielder'|'Team'|'Player'
type Card=[number,number,string,[Role,string,string,string,number,Partial<Record<Metric,number>>][],string]
export type Index = {cards:Card[];columns:Record<number,string[]>;counts:Record<string,number>;rows:number[][]}
const additional={
  fast50:'Fastest fifty (balls)',
  fast100:'Fastest century (balls)',
  partnership:'Highest partnership',
  average:'Batting average',
  golden:'Golden ducks',
  ducks:'Ducks',
  notOuts:'Not outs',
  outs:'Times out',
  singles:'Singles',
  doubles:'Twos',
  triples:'Threes',
  nineties:'Nineties',
  bowlAverage:'Bowling average',
  bowlRate:'Bowling strike rate',
  economy:'Economy',
  legal:'Balls bowled',
  conceded:'Runs conceded',
  maidens:'Maidens',
  noBalls:'No balls',
  wides:'Wides',
  bowled:'Bowled wickets',
  lbw:'LBWs',
  fiveFors:'Five-wicket hauls',
  fourFors:'Four-wicket hauls',
  bestWickets:'Most wickets in an innings',
  spells:'Innings bowled',
  catches:'Catches',
  stumpings:'Stumpings',
  runOuts:'Run-out involvements',
  awards:'Player of the match awards',
  appearances:'Squad appearances',
  teamHigh:'Highest team total',
  teamRuns:'Team runs',
  teamSixes:'Team sixes',
  teamFours:'Team fours',
  chases:'Successful chases',
  extras:'Extras received',
  tosses:'Toss wins',
  winRate:'Win percentage',
  wins:'Wins',
  losses:'Losses',
  noResult:'No results',
  ties:'Regulation ties',
  played:'Team matches',
}
export const fields={...additional,
  sixesConceded:'Sixes conceded',foursConceded:'Fours conceded',boundariesConceded:'Boundaries conceded',
  runs:'Runs',dotsFaced:'Dot balls faced',dots:'Dot balls bowled',fifties:'Fifties',hundreds:'Hundreds',high:'Highest score',innings:'Innings batted',balls:'Balls faced',fours:'Fours',sixes:'Sixes',boundaries:'Boundaries',rate:'Strike rate',wickets:'Wickets'}
export type Metric=keyof typeof fields
export const metrics=Object.keys(fields) as Metric[]
const roles:Partial<Record<Metric,Role>>={
  partnership:'Pair',
  average:'Batter',
  golden:'Batter',
  ducks:'Batter',
  notOuts:'Batter',
  outs:'Batter',
  singles:'Batter',
  doubles:'Batter',
  triples:'Batter',
  nineties:'Batter',
  bowlAverage:'Bowler',
  bowlRate:'Bowler',
  economy:'Bowler',
  legal:'Bowler',
  conceded:'Bowler',
  maidens:'Bowler',
  noBalls:'Bowler',
  wides:'Bowler',
  bowled:'Bowler',
  lbw:'Bowler',
  fiveFors:'Bowler',
  fourFors:'Bowler',
  bestWickets:'Bowler',
  spells:'Bowler',
  catches:'Fielder',
  stumpings:'Fielder',
  runOuts:'Fielder',
  awards:'Player',
  appearances:'Player',
  teamHigh:'Team',
  teamRuns:'Team',
  teamSixes:'Team',
  teamFours:'Team',
  chases:'Team',
  extras:'Team',
  tosses:'Team',
  winRate:'Team',
  wins:'Team',
  losses:'Team',
  noResult:'Team',
  ties:'Team',
  played:'Team',
  sixesConceded:'Bowler',foursConceded:'Bowler',boundariesConceded:'Bowler',
  wickets:'Bowler',dots:'Bowler'
}
export const roleOf=(k:Metric):Role=>roles[k]??'Batter'
export const isBowling=(k:Metric)=>roleOf(k)==='Bowler'||roleOf(k)==='Fielder'
export const fullCard=(q:Query)=>[q.metric,...Object.keys(q.minimums).filter(k=>q.minimums[k as Metric]!==undefined)].some(k=>k in additional)
export const lowFirst=['fast50','fast100','economy','bowlAverage','bowlRate']

const terms:Record<Metric,string>={
  fast50:'fastest (?:50|half century|fifty)(?: balls)?',
  fast100:'fastest (?:100|hundred|century)(?: balls)?',
  partnership:'(?:highest |biggest )?partnerships?',
  average:'(?:batting )?(?:average|avg)',
  golden:'golden ducks?',
  ducks:'ducks?',
  notOuts:'not outs?|unbeaten innings',
  outs:'times out',
  singles:'singles?',
  doubles:'twos|doubles',
  triples:'threes|triples',
  nineties:'nineties|90s',
  bowlAverage:'bowling (?:average|avg)',
  bowlRate:'bowling (?:strike rate|sr)',
  economy:'economy(?: rate)?|econ',
  legal:'(?:legal )?balls bowled|legal balls|deliveries bowled',
  conceded:'runs (?:conceded|given away)',
  maidens:'maidens?(?: overs?)?',
  noBalls:'no ?balls?',
  wides:'wides?',
  bowled:'bowled wickets?|wickets? bowled',
  lbw:'lbws?(?: wickets?)?',
  fiveFors:'(?:five|5) wickets? hauls?|fifers|five fors?',
  fourFors:'(?:four|4) wickets? hauls?|four fors?',
  bestWickets:'(?:most )?wickets in (?:an?|one|a single) innings',
  spells:'innings bowled',
  catches:'catch(?:es)?',
  stumpings:'stumpings?',
  runOuts:'run ?outs?(?: involvements?)?',
  awards:'(?:player|man) of the match(?: awards?)?|potm|motm',
  appearances:'(?:squad )?appearances|matches played',
  teamHigh:'highest team (?:score|total)s?|highest totals?',
  teamRuns:'team runs',
  teamSixes:'team sixes',
  teamFours:'team fours',
  chases:'successfulchases',
  extras:'extras(?: received)?',
  tosses:'toss(?:es)? (?:wins|won)|tosses',
  winRate:'win (?:rate|percentage|percent)',
  wins:'wins?|matches won',
  losses:'losses|matches lost',
  noResult:'no results?',
  ties:'tied matches|(?:regulation )?ties',
  played:'team matches',
  sixesConceded:'(?:six(?:es)?|6s) (?:conceded|given away|allowed)',
  foursConceded:'(?:fours?|4s) (?:conceded|given away|allowed)',
  boundariesConceded:'boundar(?:y|ies) (?:conceded|given away|allowed)',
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
  return {start:Math.min(...years),end:Math.max(...years),from:1,to:20,minimums:{} as Partial<Record<Metric,number>>,yearly:false,stage:'',ascending:false,top:0,opening:false,firstFaced:false,byOpponent:false,metric:'runs' as Metric,conditions:{} as Record<number,string>}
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
  let s=' '+text.toLowerCase().replace(/(five|four|4|5)-wicket/g,'$1 wicket').replace(/run-out/g,'run out').replace(/no-ball/g,'no ball').replace(/not-out/g,'not out').replace(/win %/g,'win percentage').replace(/half-centur/g,'half centur').replace(/dot-ball/g,'dot ball').replace(/\bsixex\b/g,'sixes').replace(/\bhot\b/g,'hit').replace(/\b(?:no|number)\.?\s+of\b/g,' ').replace(/strike-rate/g,'strike rate').replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/[():]/g,' ').replace(/[–—-]/g,' to ').replace(/(\d+)\+/g,'minimum $1').replace(/[?.,!]/g,' ').replace(/(\d+)(st|nd|rd|th)\b/g,'$1').replace(/\s+/g,' ').trim()+' '
  function take(re:RegExp){
    const match=s.match(re)
    if(match)s=s.replace(re,' ').replace(/\s+/g,' ')
    return match
  }
  q.yearly=!!take(/\b(?:(?:every|each|per|by) (?:ipl )?(?:year|season)|(?:year|season) (?:by (?:year|season)|(?:to )?wise)|yearwise|seasonwise|yearly|annually)\b/)
  if(/\b(?:a single|a|one|single) season\b/.test(s))fail('Choose a specific year. This search combines the selected seasons.')
  s=s.replace(/\b(?:vs\.?|versus)\s+/g,'against ')
  if(take(/\b(?:playoffs?|knockouts?)\b/))q.stage='Playoffs'
  else if(take(/\bfinals?\b(?! (?:\w+ )?overs?\b)/))q.stage='Final'
  s=s.replace(/\bsuccessful (?:run )?chases?\b/g,'successfulchases')
  // Resolve possessives before normalizing player names. Bare first ball defaults to the team.
  s=s.replace(/\b(?:batter|batsman|player|team)[\u2019']s\b/g,w=>w.slice(0,-2))
    .replace(/\b(?:each|every|a|the) (batter|batsman|player|team) (?=(?:first|1) )/g,'$1 ')
  const delivery=take(/\b(?:(?:on|off|from|in) )?(?:the )?(?:(his|her|their|own|batter|batsman|player|team) )?(?:first|1|opening) (?:ball|delivery)(?: (?:of|in) (?:(?:the|an|each|every|a) )?(?:(his|her|their|own|batter|batsman|player|team|complete|entire|whole) )?(?:own )?innings?| ((?:(?:he|she|they) )?faced)(?: by (?:the |each |a )?(?:batter|batsman|player))?)?\b/)
  if(delivery){
    q.firstFaced=!!delivery[3]||/^(his|her|their|own|batter|batsman|player)$/.test(delivery[2]||delivery[1]||'')
    q.opening=!q.firstFaced
  }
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
  if(/\b(?:economy|bowling (?:average|strike rate|sr))\b/.test(s)&&q.minimums.balls){
    q.minimums.legal=q.minimums.balls
    delete q.minimums.balls
  }
  s=s.replace(/\bdot balls? bowled\b/g,'dots')
  s=s.replace(/\b(?:conceded|allowed|gave away) (?:the )?(?:most )?(sixes|six|fours?|boundaries|6s|4s)\b/g,'$1 conceded')
  const priority=[...metrics].sort((a,b)=>Number(['average','balls'].includes(a))-Number(['average','balls'].includes(b)))
  const requested=priority.find(metric=>take(new RegExp('\\b(?:'+terms[metric]+')\\b')))
  q.metric=requested??fail('Choose a statistic from Rank by in the filters.')
  const role=roleOf(q.metric)
  q.ascending=!!take(/\b(?:lowest|fewest|least)\b/) || (lowFirst.includes(q.metric)&&!/\bhighest\b/.test(s))
  const bowling=isBowling(q.metric)
  if(metrics.some(k=>q.minimums[k]!==undefined && roleOf(k)!==role))
    fail(bowling?'Minimum runs and other batting filters apply to batting only.':'Choose minimums for the same category as the ranking.')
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
  const people=(role==='Fielder'||role==='Player')?new Set(data.cards.flatMap(c=>c[3].filter(r=>r[0]===role).map(r=>r[1]))):new Set<string>()
  for(const name of [...people,...data.columns[0],...data.columns[7]].sort((a,b)=>b.length-a.length)){
    const key=normalize(name)
    if(key.length<3||!s.includes(' '+key+' '))continue
    const match=take(new RegExp('\\b(?:(against|vs|versus|off|by) )?'+key+'\\b'))
    if(!match)continue
    if(role==='Fielder'||role==='Player'){
      if(!people.has(name)||match[1]==='against')fail('Choose a recorded player in this category.')
      condition(9,name)
      continue
    }
    if(role==='Pair'){
      condition(9,name)
      continue
    }
    const bowler=bowling?fullCard(q)&&!match[1]||match[1]==='by'||(q.metric==='dots'||q.metric.endsWith('Conceded'))&&!match[1]||/\b(?:wickets?|wkts?)\b/i.test(text)&&!match[1]:!!match[1]&&match[1]!=='by'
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
  const unknown=s.split(' ').filter(w=>w&&!('team teams fielder fielders wicketkeeper wicketkeepers bowling batting bowled best top batters batsmen bowlers facing faced which who what how many did does has have had is was are scored scores score made hit hits took taken the most highest leading total ipl indian premier league batsman batter player players bowler in of for by all seasons season across from between to and during while with show me give get list times matches throughout history records record tell please find').split(' ').includes(w))
  if(unknown.length)fail('Could not match “'+unknown.join(' ')+'”. Try the listed names or use the filters below.')
  return q
}

export function validationError(q:Query){
  if(fullCard(q)){
    const role=roleOf(q.metric)
    if(q.opening||q.firstFaced||q.from!==1||q.to!==20)return 'This statistic requires complete innings. Choose all overs.'
    if((q.conditions[7]&&role!=='Bowler')||(q.conditions[0]&&role!=='Batter'))return 'This statistic cannot be split by individual opponent. Choose a team.'
    if(q.conditions[3]&&(role==='Player'||role==='Team'))return 'Match records require both innings.'
  }
  const partial=q.opening||q.firstFaced||q.from!==1||q.to!==20||q.conditions[7]
  if(partial&&(['fifties','hundreds','high'] as Metric[]).some(k=>q.metric===k||q.minimums[k]!==undefined))
    return 'Innings scores and milestones require all overs and all bowlers. You can filter by opposing team.'
  return ''
}

function blank(name:string,year=0){
  return Object.assign(Object.fromEntries(metrics.map(k=>[k,0])) as Record<Metric,number|null>,
    {name,year,teams:new Set<string>(),matches:new Set<number>()})
}
type RecordRow=ReturnType<typeof blank>
function finish(rows:RecordRow[],q:Query,count:number){
  const requirements=metrics.filter(k=>q.minimums[k]!==undefined)
  const list=rows.filter(p=>p[q.metric]!==null&&requirements.every(k=>(p[k]??-1)>=q.minimums[k]!))
  list.sort((a,b)=>{
    if(a.year!==b.year)return b.year-a.year
    const x=a[q.metric],y=b[q.metric]
    if(x===null||y===null)return Number(x===null)-Number(y===null)
    return (q.ascending?x-y:y-x)||a.name.localeCompare(b.name)
  })
  if(q.yearly){
    let rank=0,position=0
    const leaders=list.filter((p,i)=>{
      const prev=list[i-1]
      if(!prev||prev.year!==p.year)position=0
      position++
      if(position===1||prev[q.metric]!==p[q.metric])rank=position
      return rank<=(q.top||1)
    })
    return {list:leaders,count}
  }
  return {list:q.top?list.slice(0,q.top):list,count}
}

function addConceded(p:RecordRow,r:number[]){
  p.foursConceded!+=r[11]
  p.sixesConceded!+=r[12]
  p.boundariesConceded!+=r[11]+r[12]
}

function scoreSearch(data:Index,q:Query){
  const role=roleOf(q.metric)
  const rows=new Map<string,RecordRow>()
  const matches=new Set<number>()
  const spells=new Map<string,RecordRow>()
  const own=isBowling(q.metric)?2:1
  function accepts(k:number,v:string){
    const target=q.conditions[k]
    return !target||(aliases[target]??[target]).includes(v)
  }
  for(const [mid,year,venue,entries,stage] of data.cards){
    if(!inStage(stage,q.stage))continue
    if(year<q.start||year>q.end||!accepts(5,venue))continue
    for(const [kind,player,team,opponent,inning,stats] of entries){
      if(kind!==role||!accepts(own,team)||!accepts(3-own,opponent)||!accepts(3,String(inning)))continue
      if(role==='Pair'&&q.conditions[9]&&!player.split(' & ').includes(q.conditions[9]))continue
      if((role!=='Pair'&&!accepts(9,player))||!accepts(0,player)||!accepts(7,player))continue
      const name=(role==='Team'?club(player):player)+(q.byOpponent?' vs '+club(opponent):'')
      const key=q.yearly?year+':'+name:name
      if(!rows.has(key))rows.set(key,blank(name,q.yearly?year:0))
      const p=rows.get(key)!
      if(role==='Bowler')spells.set(mid+':'+inning+':'+player,p)
      p.teams.add(team);p.matches.add(mid);matches.add(mid)
      for(const [field,n] of Object.entries(stats)){
        if(!(field in fields))continue
        const k=field as Metric
        if(k==='fast50'||k==='fast100'){
          p[k]=Math.min(p[k]||Infinity,n)
          continue
        }
        p[k]=['partnership','teamHigh','high','bestWickets'].includes(k)?Math.max(p[k]!,n):p[k]!+n
      }
    }
  }
  // Join only qualifying spells when combining boundaries with scorecard metrics.
  if(spells.size)for(const r of data.rows){
    const p=spells.get(r[8]+':'+r[3]+':'+data.columns[7][r[7]])
    if(p)addConceded(p,r)
  }
  for(const p of rows.values()){
    p.fast50=p.fast50||null
    p.fast100=p.fast100||null
    p.average=p.outs?p.runs!/p.outs:null
    p.rate=p.balls?100*p.runs!/p.balls:null
    p.bowlRate=p.wickets?p.legal!/p.wickets:null
    p.bowlAverage=p.wickets?p.conceded!/p.wickets:null
    p.economy=p.legal?6*p.conceded!/p.legal:null
    p.winRate=p.played?100*p.wins!/p.played:null
  }
  return finish([...rows.values()],q,matches.size)
}

function club(team:string){
  return team==='Royal Challengers Bangalore'?'Royal Challengers Bengaluru':team
}
function inStage(stage:string,requested:string){
  return !requested||(requested==='Playoffs'?!!stage:stage===requested)
}
export function search(data:Index,q:Query){
  if(fullCard(q))return scoreSearch(data,q)
  const bowling=isBowling(q.metric)
  const index=bowling?7:0
  const team=bowling?2:1
  const tests=Object.entries(q.conditions).filter(([,v])=>v).map(([key,value])=>{
    const k=+key
    const allowed=k===3?[+value]:(aliases[value]??[value]).map(v=>data.columns[k].indexOf(v))
    return (row:number[])=>allowed.includes(row[k])
  })
  const totals=new Map<string,RecordRow & {name:string;scores:Map<number,number>;fifties:number;hundreds:number;high:number;innings:number;dots:number;dotsFaced:number;teams:Set<string>;matches:Set<number>;runs:number;balls:number;fours:number;sixes:number;boundaries:number;wickets:number;rate:number|null}>()
  const matches=new Set<number>()
  const stages=q.stage?new Set(data.cards.filter(c=>inStage(c[4],q.stage)).map(c=>c[0])):null
  for(const r of data.rows){
    if(stages&&!stages.has(r[8]))continue
    if(r[6]<q.start||r[6]>q.end||r[4]<q.from||r[4]>q.to||!tests.every(t=>t(r)))continue
    if((q.opening&&!r[15])||(q.firstFaced&&!r[16]))continue
    const opponent=data.columns[bowling?1:2][r[bowling?1:2]]
    const against=q.byOpponent?' vs '+club(opponent):''
    const id=(q.yearly?r[6]+":":"")+r[index]+against
    if(!totals.has(id))totals.set(id,{...blank('',q.yearly?r[6]:0),name:data.columns[index][r[index]]+against,scores:new Map(),fifties:0,hundreds:0,high:0,innings:0,dots:0,dotsFaced:0,teams:new Set(),matches:new Set(),runs:0,balls:0,fours:0,sixes:0,boundaries:0,wickets:0,rate:null})
    const p=totals.get(id)!
    p.teams.add(data.columns[team][r[team]])
    p.matches.add(r[8]);matches.add(r[8])
    if(bowling)addConceded(p,r)
    p.dots+=r[14];p.dotsFaced+=r[14]
    if(!bowling){
      const innings=r[8]*10+r[3]
      p.scores.set(innings,(p.scores.get(innings)??0)+r[9])
    }
    p.runs+=r[9];p.balls+=r[10];p.fours+=r[11];p.sixes+=r[12];p.wickets+=r[13];p.boundaries+=r[11]+r[12]
  }
  for(const p of totals.values()){
    p.innings=p.scores.size
    for(const score of p.scores.values()){
      p.high=Math.max(p.high,score)
      if(score>=100)p.hundreds++
      else if(score>=50)p.fifties++
    }
    p.rate=p.balls?100*p.runs/p.balls:null
  }
  return finish([...totals.values()],q,matches.size)
}
