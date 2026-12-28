import {Section,inline} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import type {NativeRouteProps} from './registry';
export default function CookiesPage({content,config}:NativeRouteProps){
 return <><SiteHeader config={config} currentPath="/cookies/"/>
 <main id="main" className="mic-policy mic-cookies">
 <Section level={1} title={content.h1} lead={content.heroText} band className="mic-inner-hero" />
 {content.sections.map(s=><Section key={s.id} id={s.id} title={s.title} className="mic-policy-entry">
 <p>{inline(s.body)}</p>
 
 </Section>)}
 </main><SiteFooter config={config}/></>
}
