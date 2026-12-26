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
 <p className="max-w-lg">{inline(s.body)}</p>
 {s.id === 'warranty-boundary' && <div className="ss-scroll">
   <table className="data-table">
     <caption><strong>Before relying on a result</strong></caption>
     <tbody>
       <tr><th scope="row">Use it as a starting point</th><td>Accuracy isn’t guaranteed.</td></tr>
       <tr><th scope="row">Check the result</th><td>Verify it before relying on it for anything important.</td></tr>
     </tbody>
   </table>
 </div>}
 </div>
 </Section>)}
 </main><SiteFooter config={config}/></>
}
