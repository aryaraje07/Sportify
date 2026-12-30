import type { CSSProperties } from 'react'

type Props = {
  label: string
  sport: 'cricket' | 'football'
  value: number
  min: number
  max: number
  change: (value: number) => void
}

export default function SportRange({label,sport,value,min,max,change}: Props) {
  const progress = (value-min)/Math.max(1,max-min)
  const style = {
    '--fill': progress*100+'%',
    '--spin': progress*720+'deg',
    '--ball': 'url(/'+sport+'-ball.svg)'
  } as CSSProperties
  return <label className="sport-range" style={style}>
    <span>{label} <b>{value}</b></span>
    <input type="range" aria-label={label} min={min} max={max} value={value}
      onChange={e=>change(e.currentTarget.valueAsNumber)}/>
  </label>
}
