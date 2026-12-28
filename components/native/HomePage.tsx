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
      <div className="ss-lines"><p className="mic-answer">{inline(content.heroText)}</p></div>
      {content.sections.map(section => section.id === 'try-it' ? <Fragment key={section.id}>
        {!!content.faq?.length && <Section title={ui.faq} id="faq"><Faq items={content.faq} /></Section>}
        <Closing className="pt-0" id={section.id} title={section.title} line={section.body} action={<a className="ss-primary" href="#tool">{content.ctas[0]?.label || ui.startMic}</a>} />
      </Fragment> : <Section id={section.id} title={section.title} lead={section.body} key={section.id}>
        {section.visualLabels && <figure className="ss-figure mic-guide">
          <ol className="mic-guide-labels" role="list">
            {section.visualLabels.map((label, index) => <li key={label}>
              {index > 0 && <span aria-hidden="true">{['how-to-test', 'capture-and-privacy'].includes(section.id) ? '→' : '•'} </span>}{label}
            </li>)}
          </ol>
        </figure>}
        {section.steps && <ol className="mic-notes ss-switcher" role="list">{section.steps.map((step, index) => <li key={step.title} className="ss-point">
          <h3>{index + 1}. {step.title}</h3><p>{inline(step.body)}</p>
        </li>)}</ol>}
        {section.items && <ul className="mic-notes ss-switcher ss-grid">{section.items.map(item => <li key={item.title}><h3>{item.title}</h3><p>{inline(item.body)}</p></li>)}</ul>}
        {section.id === 'site-owner' && <a href="/contact/">{ui.contactNav}</a>}
      </Section>)}
    </main>
    <SiteFooter config={config} />
  </>;
}
