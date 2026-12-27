import { useEffect, useRef, useState } from 'react';
import { build } from '../three/build';
import { S } from '../data/stations';
import { STORY } from '../data/story';
import { fa } from '../data/format';

export default function Scene({step,focus,setSel,onPass}){const el=useRef(),labels=useRef([]),st=useRef({});st.current={step,focus};const [err,setErr]=useState(false);
useEffect(()=>{try{return build(el.current,labels,st,onPass)}catch(e){console.error(e);setErr(true)}},[]);
const [kind,,,,src]=STORY[step];return (<div className="scene" ref={el}>{err&&(<p>نمایش سه‌بعدی در این مرورگر اجرا نشد.</p>)}{S.map((s,i)=>{const d=src.find(a=>a[0]===i);return (<button key={i} className={'tag'+(focus===i?' on':'')} ref={n=>labels.current[i]=n} onClick={()=>setSel(i)}>{s[0]}{d?(<><br/><em>{d[1]}</em></>):''}{kind==='leak'&&s[3]?(<b>−{fa(s[3]/4,1)}</b>):''}</button>)})}</div>)}
