import {Section,inline} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import {uiStringsFor} from '@/lib/ui-strings';
import type {NativeRouteProps} from './registry';
export default function TermsPage({content,config}:NativeRouteProps){
 const ui=uiStringsFor(config.language);
 return <><SiteHeader config={config} currentPath="/terms/"/>
 <main id="main">
 <Section level={1} title={content.h1} lead={content.heroText}><a className="mic-back" href="/">{ui.returnMic}</a><nav className="mic-index ss-cluster">{content.sections.map(s=><a key={s.id} href={"#"+s.id}>{s.title}</a>)}</nav></Section>
 {content.sections.map(s=><Section key={s.id} id={s.id} title={s.title}>
 <div className="ss-prose">
 <p>{inline(s.body)}</p>
 {s.id === 'warranty-boundary' && <figure className="ss-flow">
   <figcaption><strong>Before relying on a result</strong></figcaption>
   <ol className="mic-notes">
     <li><strong>Use it as a starting point</strong><p>Accuracy isn’t guaranteed.</p></li>
     <li><strong>Check the result</strong><p>Verify it before relying on it for anything important.</p></li>
   </ol>
 </figure>}
 </div>
 </Section>)}
 </main><SiteFooter config={config}/></>
}
