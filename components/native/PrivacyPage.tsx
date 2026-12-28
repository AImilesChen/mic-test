import {Section,inline} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import {uiStringsFor} from '@/lib/ui-strings';
import type {NativeRouteProps} from './registry';
export default function PrivacyPage({content,config}:NativeRouteProps){
 const ui=uiStringsFor(config.language);
 return <><SiteHeader config={config} currentPath="/privacy/"/>
 <main id="main" className="mic-policy mic-privacy">
 <Section level={1} title={content.h1} lead={content.heroText} band className="mic-inner-hero">
   <nav className="mic-policy-index" aria-label={ui.policyContents}>
     <ul>{content.sections.map(s => <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>)}</ul>
   </nav>
 </Section>
 {content.sections.map(s => <Section key={s.id} id={s.id} title={s.title} className="mic-policy-entry" band={s.id === 'your-files'}>
   <p>{inline(s.body)}</p>
 </Section>)}
 </main><SiteFooter config={config}/></>
}
