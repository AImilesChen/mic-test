import { chromium, webkit } from 'playwright';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const url=new URL(process.env.SHIPSITE_URL), chrome=process.env.SHIPSITE_BROWSER==='chromium';
const b=await (chrome?chromium:webkit).launch(chrome?{args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']}:{});
const r={controls:[],downloads:[],overflow:[],consoleErrors:[],failedRequests:[]};
function check(name,ok,detail=''){r.controls.push({name,ok,detail});assert.ok(ok,name+' '+detail)}
try{for(const phone of [false,true]){
 const p=await b.newPage({permissions:["microphone"],viewport:phone?{width:390,height:844}:{width:1440,height:900},isMobile:phone,hasTouch:phone});
 p.setDefaultTimeout(15000);
 if(phone) await p.addInitScript(()=>{delete Navigator.prototype.gpu});
 p.on('console',m=>{if(m.type()==='error'&&!/report.only/i.test(m.text()))r.consoleErrors.push(m.text())});p.on('pageerror',e=>r.consoleErrors.push(e.message));
 p.on('requestfailed',q=>{if(new URL(q.url()).origin===url.origin)r.failedRequests.push(q.url()+q.failure()?.errorText)});
 p.on('response',q=>{if(new URL(q.url()).origin===url.origin&&q.status()>=400)r.failedRequests.push(q.url()+q.status())});
 async function width(){if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))r.overflow.push(p.url())}
 const el=s=>p.locator(s), act=el('[data-tool-primary]');
 await p.goto(url.href,{waitUntil:'networkidle'});await p.waitForTimeout(600);await width();
 await act.click();await el('[data-active-mic]').waitFor();
 const choices=await el('#microphone option').count();if(choices>1){await el('#microphone').selectOption({index:1});await el('[data-active-mic]').waitFor()}
 check('input',!!await el('[data-active-mic]').textContent());
 await act.press('Enter');await el('progress').waitFor();if(phone){await p.waitForTimeout(3300);await act.click()}
 await el('[data-tool-output]').waitFor();await width();check('record',await el('[data-tool-output]').isVisible());
 if(!phone)for(const s of ['#microphone','[data-tool-primary]','[data-tool-output]','input[type=range]','a[download]'])check(s,await el(s).evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight&&e.getBoundingClientRect().top>=0));
 const play=el('[data-playback]'),audio=el('audio'),seek=el('input[type=range]');await play.click();await p.waitForFunction(()=>document.querySelector('audio').currentTime>0.15);check('play',/pause/i.test(await play.innerText())&&await audio.evaluate(e=>!e.paused));await play.press('Space');await p.waitForTimeout(200);check('pause',/play/i.test(await play.innerText())&&await audio.evaluate(e=>e.paused));
 await seek.click();const pos=await audio.evaluate(e=>e.currentTime);await seek.press('ArrowRight');check('seek',pos>1&&await audio.evaluate(e=>e.currentTime)>pos);
 const [d]=await Promise.all([p.waitForEvent('download'),el('a[download]').click()]);const buf=await readFile(await d.path());const seconds=(buf.length-44)/buf.readUInt32LE(28);const ok=buf.toString('ascii',0,4)==='RIFF'&&buf.toString('ascii',8,12)==='WAVE'&&seconds>(phone?2:9)&&seconds<=10.1&&buf.subarray(44).some(x=>x!==0);r.downloads.push({name:d.suggestedFilename(),type:'RIFF/WAVE',bytes:buf.length,ok});check('WAV',ok,String(seconds));
 await el('.mic-playback .mic-link').click();check('clear',!await audio.count());
 for(const route of ['privacy','terms','cookies','contact']){await p.goto(new URL('/'+route+'/',url).href,{waitUntil:'networkidle'});await width()}
 if(!phone){await p.fill('[name=email]','qa@example.com');await p.fill('[name=message]','Mic Test verification: testing the contact form. No reply needed.');const [response]=await Promise.all([p.waitForResponse(q=>q.url().endsWith('/api/contact')),el('[data-shipsite-contact] button').click()]);await p.waitForTimeout(400);check('contact',response.ok()&&(await response.json()).ok&&!!await el('[data-shipsite-status]').textContent())}
 await p.waitForLoadState('networkidle');await p.close();
}}catch(e){console.error(e);process.exitCode=1}finally{await b.close();if(r.consoleErrors.length||r.failedRequests.length||r.overflow.length)process.exitCode=1;console.log('VERIFY_LIVE '+JSON.stringify(r))}
