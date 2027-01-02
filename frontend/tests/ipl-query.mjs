import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parse,search,fields} from '../src/iplQuery.ts'
const data=JSON.parse(readFileSync(new URL('../public/ipl-query.json',import.meta.url)))
const query=text=>parse(text,data)
const result=text=>search(data,query(text))
const all=result('Who scored the most runs in the IPL?')
assert.equal(all.count,1243)
assert.equal(all.list[0].name,'Virat Kohli')
assert.equal(all.list[0].runs,9336)
assert.equal(result('runs through 2024').list[0].runs,8004)
assert.equal(result('runs in 2025').count,74)
assert.equal(result('runs in 2026').count,74)
assert.equal(result('runs in 2025').list[0].runs,759)
assert.equal(result('runs in 2026').list[0].runs,776)
const six=result('Six in lasts 3 overs min 150 balls')
assert.deepEqual(six,result('sixes in overs 18 to 20 minimum 150 balls'))
assert.equal(six.list[0].sixes,159)
assert.equal(result('Runs in 2024').list[0].runs,741)
assert.equal(result('who took the most wickets in 2023').list[0].wickets,28)
assert.equal(result('who dismissed Virat Kohli the most times?').list[0].wickets,7)
assert.equal(query('Kohli runs against Jasprit Bumrah').conditions[7],'JJ Bumrah')
assert.equal(query('Most sixes in the last over').from,20)
assert.equal(query('Most runs in the 18th over').to,18)
const q=query('Who hit the most sixes in the final five overs of IPL matches since 2020?')
assert.deepEqual([q.start,q.end,q.from,q.to],[2020,2026,16,20])
const chase=query('Highest strike rate while chasing with at least 50 balls between 2010 and 2019')
assert.deepEqual([chase.start,chase.end,chase.minimums.balls,chase.conditions[3]],[2010,2019,50,'2'])
assert.equal(result('most runs in 2008').count,58)
assert.throws(()=>query('runs in 2027'))
assert.equal(result('highest average in finals').count,19)
assert.throws(()=>query('most runs in over 25'))
assert.throws(()=>query('most runs against unknown team'))
const lastThree=result('Runs in lasts 3 overs min 100 balls')
assert.deepEqual(lastThree,result('Runs in overs 18 to 20 minimum 100 balls'))
assert.deepEqual(lastThree,result('Runs in last 3 overs min 100 balls'))
assert.ok(lastThree.list.length && lastThree.list.every(p=>p.balls>=100))
assert.equal(query('Runs in lasts three overs').from,18)
assert.throws(()=>query('Runs in lasts 21 overs'))
const late=result('strike rate in last 3 over min 100 runs').list
assert.equal(late.length,157)
const historical=result('strike rate in last 3 overs min 100 runs through 2024').list
assert.equal(historical.length,144)
assert.ok(late.every(p=>p.runs>=100))
assert.equal(historical[0].name,'Tristan Stubbs')
assert.equal(historical[0].rate.toFixed(2),'296.72')
assert.deepEqual(result('SR in final three overs with 100+ runs').list,late)
assert.deepEqual(result('strike rate in overs 18 to 20 minimum of 100 runs and at least 50 balls').list,late.filter(p=>p.balls>=50))
assert.equal(query('strike rate minimum 1000 runs since 2020').minimums.runs,1000)
assert.throws(()=>query('wickets min 100 runs'),/batting only/)
for(const [word,metric] of Object.entries({run:'runs',four:'fours',six:'sixes',boundary:'boundaries','balls faced':'balls','strike-rate':'rate',wkts:'wickets'})){
  const phrase=word+' in lasts 3 overs in 2026'
  assert.equal(query(phrase).metric,metric)
  const rows=result(phrase).list
  assert.ok(rows.length && rows[0][metric]>0)
  assert.deepEqual(rows,result(word+' in overs 18 to 20 in 2026').list)
  assert.deepEqual(result('top 5 '+phrase+' min 1 '+word).list,rows.slice(0,5))
}
const qualified=result('top 10 batters by strike rate in 2026 with 100+ runs and min 5 sixes and minimum balls faced 50').list
assert.equal(qualified.length,10)
assert.ok(qualified.every(p=>p.runs>=100 && p.sixes>=5 && p.balls>=50 && p.boundaries===p.fours+p.sixes))
assert.throws(()=>query('runs min 3 wickets'))
assert.equal(query('Bumrah wkts in 2026').conditions[7],'JJ Bumrah')
const leaders=[
  ['most fifties','Virat Kohli','fifties',68],
  ['most half-centuries in 2026','B Sai Sudharsan','fifties',8],
  ['most centuries','Virat Kohli','hundreds',9],
  ['highest score','Chris Gayle','high',175],
  ['player to hot most sixex on the 1st ball of the innings','Yashasvi Jaiswal','sixes',4],
  ['player with the most no of dot balls','B Kumar','dots',1897],
  ['most dot balls faced','Virat Kohli','dotsFaced',2180],
  ['Player with highest runs against a team','Rohit Sharma vs Kolkata Knight Riders','runs',1176],
  ['most fifties against a team','David Warner vs Kings XI Punjab','fifties',11],
  ['most 50s against CSK','Virat Kohli','fifties',10]
]
for(const [phrase,name,metric,total] of leaders){
  const parsed=query(phrase)
  assert.equal(parsed.metric,metric,phrase)
  const first=search(data,parsed).list[0]
  assert.equal(first.name,name,phrase)
  assert.equal(first[metric],total,phrase)
}
assert.throws(()=>query('most fifties in powerplay'),/all overs/)
assert.throws(()=>query('highest score against Bumrah'),/all bowlers/)
assert.equal(query('most sixes off the opening delivery').opening,true)
for(const [metric,label] of Object.entries(fields)){
  assert.equal(query(label).metric,metric,label)
  const rows=result(label).list
  assert.ok(rows.length && Number.isFinite(rows[0][metric]) && rows.some(p=>p[metric]>0),label)
}
assert.equal(result('most catches').list[0].catches,158)
assert.equal(result('highest team total').list[0].teamHigh,287)
assert.equal(result('fastest century').list[0].fast100,30)
assert.equal(result('highest partnership').list[0].partnership,229)
assert.equal(result('most player of the match awards').list[0].awards,25)
assert.equal(result('most runs in playoffs').count,74)
assert.equal(result('most wickets in finals').count,19)
const eco=result('best economy min 500 balls bowled').list
assert.ok(eco.every((p,i)=>p.legal>=500 && p.economy===6*p.conceded/p.legal && (!i||eco[i-1].economy<=p.economy)))
const kohli=result('Kohli batting average').list[0]
assert.equal(kohli.average,kohli.runs/kohli.outs)
assert.equal(kohli.runs,9336)
assert.throws(()=>query('most catches in last 3 overs'),/complete innings/)
const yearly=result('most wickets every year').list
assert.equal(yearly.length,19)
assert.deepEqual(yearly.map(p=>p.year),Array.from({length:19},(_,i)=>2026-i))
for(const p of yearly){
  const first=result('most wickets in '+p.year).list[0]
  assert.deepEqual([p.name,p.wickets],[first.name,first.wickets])
}
for(const [key,label] of Object.entries(fields)){
  const q=query(label+' each season')
  assert.equal(q.metric,key)
  assert.ok(q.yearly)
}
for(const phrase of ['top 5 runs per year','most catches season-wise','highest strike rate by season min 100 balls']){
  const q=query(phrase+' since 2025')
  assert.ok(q.yearly)
  for(const year of [2025,2026]){
    const actual=search(data,q).list.filter(p=>p.year===year)
    const single=search(data,{...q,start:year,end:year,yearly:false,top:0}).list
    const cutoff=single[(q.top||1)-1][q.metric]
    assert.deepEqual(actual.map(p=>p.name),single.filter(p=>p[q.metric]>=cutoff).map(p=>p.name))
  }
}
const tied=result('most wickets every year in finals').list
assert.ok(tied.length>19)
const personal=result('most sixes on the 1st ball of his innings').list
assert.equal(personal[0].name,'Sunil Narine')
assert.equal(personal[0].sixes,8)
assert.equal(personal.reduce((sum,p)=>sum+p.sixes,0),244)
for(const phrase of ['his first ball','the first ball faced by each batter', "the first ball of the batsman's innings"]){
  assert.equal(query('sixes on '+phrase).firstFaced,true)
}
const teamOpeners=result('sixes on the first ball of the complete innings').list
assert.equal(teamOpeners.reduce((sum,p)=>sum+p.sixes,0),14)
assert.equal(query('runs on the first ball of the team innings').opening,true)
assert.throws(()=>query('most fifties on his first ball'),/all overs/)
assert.ok(result('runs on his first ball in death overs').list.length)
const conceded=result('Most six  conceded in 19th over').list
assert.equal(conceded[0].name,'Mohammed Siraj')
assert.equal(conceded[0].sixesConceded,28)
assert.equal(conceded.reduce((sum,p)=>sum+p.sixesConceded,0),1154)
assert.equal(query('Who conceded the most sixes in the 19th over?').metric,'sixesConceded')
assert.equal(query('most sixes in 19th over').metric,'sixes')
assert.equal(query('most fours given away in powerplay').metric,'foursConceded')
assert.ok(conceded.every(p=>p.boundariesConceded===p.sixesConceded+p.foursConceded))
assert.equal(result('most sixes conceded in 2026').list[0].sixesConceded,
  result('most sixes conceded in 2026 minimum 1 balls bowled').list[0].sixesConceded)
console.log('IPL query checks passed')
