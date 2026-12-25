import {Section,inline} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import {uiStringsFor} from '@/lib/ui-strings';
import type {NativeRouteProps} from './registry';
export default function TermsPage({content,config}:NativeRouteProps){
 const ui=uiStringsFor(config.language);
 return <><SiteHeader config={config} currentPath="/terms/"/>
 <main id="main">
 <Section level={1} title={content.h1} lead={content.heroText} band  aside={<nav className="mic-index">{content.sections.map(s=><a key={s.id} href={"#"+s.id}>{s.title}</a>)}</nav>}><a className="mic-back" href="/">{ui.returnMic}</a></Section>
 {content.sections.map(s=><Section key={s.id} id={s.id} title={s.title} >
 <p className="max-w-lg">{inline(s.body)}</p>
 
 </Section>)}
 </main><SiteFooter config={config}/></>
}
