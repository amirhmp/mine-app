import { useEffect, useState } from 'react';
import Scene from './components/Scene';
import { S } from './data/stations';
import { STORY } from './data/story';
import { fa } from './data/format';

export default function App(){
const [step,setStep]=useState(0),[sel,setSel]=useState(3),[focus,setFocus]=useState(null),[pass,setPass]=useState(''),[auto,setAuto]=useState(false),[v,setV]=useState([100,3,3,50]);
const last=STORY.length-1,[kind,title,text,units,src,to,mis]=STORY[step];
const go=n=>{setStep(Math.max(0,Math.min(last,n)));setFocus(null)},pick=i=>{setSel(i);setFocus(i)};
useEffect(()=>{if(!auto)return;if(step===last){setAuto(false);return}const id=setTimeout(()=>go(step+1),9000);return()=>clearTimeout(id)},[auto,step]);
useEffect(()=>{const k=e=>{if(/INPUT|SELECT/.test(e.target.tagName))return;if(e.key==='ArrowLeft'||e.key==='PageDown')go(step+1);if(e.key==='ArrowRight'||e.key==='PageUp')go(step-1)};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[step]);
const s=S[sel],lost=S.reduce((a,x,i)=>a+(pass[i]==='1'?x[3]/4:0),0),benefit=v[0]*v[1]*v[2]*v[3]/10000;
return (<main><h1>{title}</h1><p>{text||'داده‌ها می‌رسند، مغایرت پیدا می‌شود و بازخورد برمی‌گردد. (مثال فرضی)'}</p>
<Scene step={step} focus={focus} setSel={pick} onPass={setPass}/>
<small><i style={{color:'var(--neon)'}}>━ داده</i> · <i style={{color:'#ff9d2e'}}>━ بازخورد</i> · <i style={{color:'var(--red)'}}>◯ مغایرت</i></small>
{kind==='case'&&(<div className="grid" key={step}><div className="card on"><b>۱. داده‌ها</b>{src.map(([u,t])=>(<p key={u}>{S[u][0]}: {t}</p>))}</div>
<div className="card late" style={{borderColor:'var(--red)'}}><b>۲. مغایرت</b><p>{mis}</p></div>
<div className="card later" style={{borderColor:'#ff9d2e'}}><b>۳. بازخورد</b>{to.map(([u,t])=>(<p key={u}>به {S[u][0]}: {t}</p>))}</div></div>)}
{kind==='leak'&&(<div className="card"><span className="big" style={{color:'var(--red)'}}>{fa(lost,1)} کیلو</span> از هر تن <b>(مثال فرضی)</b></div>)}
{kind==='end'&&(<div className="card"><b>برآورد منفعت (مثال فرضی)</b><div className="grid">{[['تولید ماهانه (هزار تن)',10,1000,10],['ارزش هر تن (میلیون تومان)',1,20,.5],['نشتی (٪)',.5,10,.5],['بازیابی (٪)',10,80,5]].map((c,i)=>(<label key={i}>{c[0]}: <b>{fa(v[i],1)}</b><input type="range" min={c[1]} max={c[2]} step={c[3]} value={v[i]} onChange={e=>setV(v.map((o,j)=>j===i?+e.target.value:o))}/></label>))}</div><span className="big" style={{color:'var(--neon)'}}>{fa(benefit,1)} میلیارد تومان</span> در ماه، پیش از هزینهٔ سامانه<p>فاز ۱: قبض یکتا، تطبیق خودکار، داشبورد مغایرت. فاز ۲: GPS، RFID، حسگرها. شروع با پایلوت باسکول.</p></div>)}
<p><button onClick={()=>setFocus(null)} disabled={focus===null}>نمای صحنه</button> <small>بکشید تا بچرخد؛ با چرخ ماوس بزرگ کنید.</small></p>
<div className="chips">{S.map((x,i)=>(<button key={i} className={focus===i?'on':''} onClick={()=>pick(i)}>{x[0]}</button>))}</div>
{focus!==null&&(<div className="grid"><div className="card"><b>{s[0]}: ریسک</b><p>{s[4]}</p></div><div className="card"><b>سرنخ</b><p>{s[5]}</p></div><div className="card"><b>راهکار (فاز {s[8]})</b><p>{s[6]} ({s[7]})</p></div></div>)}
<p>سناریوها برای طراحی کنترل‌اند، نه اتهام به هیچ نقش یا شخص.</p>
<nav><button disabled={step===0} onClick={()=>go(step-1)}>قبلی</button><select value={step} onChange={e=>go(+e.target.value)}>{STORY.map((x,i)=>(<option key={i} value={i}>{fa(i+1)}. {x[1]}</option>))}</select><button onClick={()=>setAuto(!auto)}>{auto?'توقف':'پخش خودکار'}</button><button className="on" disabled={step===last} onClick={()=>go(step+1)}>بعدی</button></nav></main>)}
