import Message from './Message';
import {Section,inline} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import {uiStringsFor} from '@/lib/ui-strings';
import type {NativeRouteProps} from './registry';
export default function ContactPage({content,config}:NativeRouteProps){
 const ui=uiStringsFor(config.language);
 return <><SiteHeader config={config} currentPath="/contact/"/>
 <main id="main" className="mic-contact">
 <Section level={1} title={content.h1} lead={content.heroText} band className="mic-inner-hero"><Message ui={ui}/></Section>
 {content.sections.map(s=><Section key={s.id} id={s.id} title={s.title} className="mic-contact-notes">
 <p>{inline(s.body)}</p>
 {s.items && <ul className="mic-contact-topics">{s.items.map(item=><li key={item.title}><h3>{item.title}</h3><p>{inline(item.body)}</p></li>)}</ul>}
 </Section>)}
 </main><SiteFooter config={config}/></>
}
