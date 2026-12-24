import {Section,inline} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import {uiStringsFor} from '@/lib/ui-strings';
import type {NativeRouteProps} from './registry';
export default function PrivacyPage({content,config}:NativeRouteProps){
 const ui=uiStringsFor(config.language);
 return <><SiteHeader config={config} currentPath="/privacy/"/>
 <main id="main">
 <Section level={1} title={content.h1} lead={content.heroText} band ><a className="mic-back" href="/">{ui.returnMic}</a></Section>
 {content.sections.map(s=><Section key={s.id} id={s.id} title={s.title} band={s.id==='audio'}>
 <p>{inline(s.body)}</p>
 
 </Section>)}
 </main><SiteFooter config={config}/></>
}
