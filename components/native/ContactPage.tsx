import Message from './Message';
import {Section,inline} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import {uiStringsFor} from '@/lib/ui-strings';
import type {NativeRouteProps} from './registry';
export default function ContactPage({content,config}:NativeRouteProps){
 const ui=uiStringsFor(config.language);
 return <><SiteHeader config={config} currentPath="/contact/"/>
 <main id="main">
 <Section level={1} title={content.h1} lead={content.heroText} band  aside={<Message ui={ui}/>}><a className="mic-back" href="/">{ui.returnMic}</a></Section>
 {content.sections.map(s=><Section key={s.id} id={s.id} title={s.title} >
 <p>{inline(s.body)}</p>
 {s.items?.map(item=><div key={item.title}><h3>{item.title}</h3><p>{inline(item.body)}</p></div>)}
 </Section>)}
 </main><SiteFooter config={config}/></>
}
