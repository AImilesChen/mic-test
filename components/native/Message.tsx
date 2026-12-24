'use client';
import {useState} from 'react';
import type {UiStrings} from '@/lib/ui-strings';
export default function Message({ui}:{ui:UiStrings}) {
 const [status,set]=useState('');
 const busy=status===ui.sendingNote;
 return <form className="mic-message" data-shipsite-contact="" onSubmit={async e=>{
 e.preventDefault(); if(busy)return;
 const f=e.currentTarget, data=new FormData(f);
 if(!String(data.get('message')).trim()){set(ui.noteRequired);return}
 set(ui.sendingNote);
 try{const res=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(data))});
 if(!res.ok||!(await res.json()).ok)throw Error(); f.reset();set(ui.sentNote)}catch{set(ui.failedNote)}
 }}>
 <label>{ui.noteLabel}<textarea name="message" required rows={5} maxLength={5000} readOnly={busy}/></label>
 <label>{ui.replyAddress}<input name="email" type="email" autoComplete="email" maxLength={254} readOnly={busy}/></label>
 <button type="submit" className="ss-primary" disabled={busy}>{busy?ui.sendingNote:ui.sendNote}</button>
 <p data-shipsite-status="" role="status" aria-live="polite">{status}</p>
 </form>
}
