import { Fragment } from 'react';
import { Closing, Faq, HeroTool, Section, inline } from '@/components/Layout';
import { SiteHeader, SiteFooter } from '@/components/site/SiteChrome';
import { uiStringsFor } from '@/lib/ui-strings';
import type { NativeRouteProps } from './registry';
import MicTool from './MicTool';

export default function HomePage({ content, config }: NativeRouteProps) {
  const ui = uiStringsFor(config.language);
  return <>
    <SiteHeader config={config} currentPath="/" />
    <main id="main">
      <HeroTool title={content.h1} className="mic-hero"><MicTool ui={ui} /></HeroTool>
      <div className="ss-lines mic-answer-row"><p className="mic-answer">{inline(content.heroText)}</p></div>
      {content.sections.map(section => section.id === 'try-again' ? <Fragment key={section.id}>
        {!!content.faq?.length && <Section title={ui.faq} id="faq"><Faq items={content.faq} /></Section>}
        <Closing className="pt-0" id={section.id} title={section.title} action={<a className="ss-primary" href="#tool">{ui.startMic}</a>} />
      </Fragment> : <Section id={section.id} title={section.title} lead={section.body} key={section.id} band={section.id === 'after-test'}>
        {section.steps && <ol className="mic-notes ss-switcher" role="list">{section.steps.map((step, index) => <li key={step.title} className="ss-point">
          <h3>{index + 1}. {step.title}</h3><p>{inline(step.body)}</p>
        </li>)}</ol>}
        {section.items && <ul className="mic-notes ss-switcher ss-grid">{section.items.map(item => <li key={item.title}><h3>{item.title}</h3><p>{inline(item.body)}</p></li>)}</ul>}
        {section.id === 'operator' && <p><a href="/contact/">{ui.contactNav}</a></p>}
      </Section>)}
    </main>
    <SiteFooter config={config} />
  </>;
}
