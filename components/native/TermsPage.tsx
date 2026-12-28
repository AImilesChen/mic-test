import {Section,inline} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import {uiStringsFor} from '@/lib/ui-strings';
import type {NativeRouteProps} from './registry';
export default function TermsPage({content,config}:NativeRouteProps){
 const ui=uiStringsFor(config.language);
 return <><SiteHeader config={config} currentPath="/terms/"/>
 <main id="main" className="mic-policy mic-terms">
 <Section level={1} title={content.h1} lead={content.heroText} band className="mic-inner-hero" />
 <div className="ss-lines mic-terms-grid">
   <nav aria-label={ui.policyContents} className="mic-policy-index">
     <ul>{content.sections.map(s => <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>)}</ul>
   </nav>
   <div className="mic-terms-text">
     {content.sections.map(s => <Section key={s.id} id={s.id} title={s.title} className="mic-policy-entry">
       <p>{inline(s.body)}</p>
     </Section>)}
   </div>
 </div>
 </main><SiteFooter config={config}/></>
}
