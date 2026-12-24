"use client";
import { usePathname } from "next/navigation";
import { Footer } from '@/components/Layout';
import { uiStringsFor } from '@/lib/ui-strings';
import type { SiteConfig } from '@/lib/site-config';

export function SiteHeader({ config, currentPath: fallback }: { config: SiteConfig; currentPath?: string }) {
  const currentPath = (usePathname() || fallback || '/').replace(/\/?$/, '/');
  const ui = uiStringsFor(config.language);
  const links = config.nav ?? [];
  return <header className="ss-header ss-lines mic-header" data-chrome="site">
    <a className="mic-skip" href="#main">{ui.skip}</a>
    <div className="ss-header-row ss-repel">
      <a className="ss-brand ss-cluster" href="/" aria-current={currentPath === "/" ? "page" : undefined} aria-label={ui.homeLink}>
        {config.brandLogo && <img src={config.brandLogo} alt="" width={32} height={32} />}
        {config.brandName}
      </a>
      <nav aria-label={ui.mainNav} className="mic-nav">
        {links.filter(link => link.href !== "/").map(({ href, label }) => <a key={href} href={href} aria-current={currentPath === href ? 'page' : undefined}>{label}</a>)}
        <a href="/contact/" aria-current={currentPath === '/contact/' ? 'page' : undefined}>{ui.contactNav}</a>
      </nav>
      <details className="mic-menu"><summary>{ui.menu}</summary><nav aria-label={ui.mainNav}>
        {links.map(({ href, label }) => <a key={href} href={href} aria-current={currentPath === href ? 'page' : undefined}>{label}</a>)}
        <a href="/contact/" aria-current={currentPath === '/contact/' ? 'page' : undefined}>{ui.contactNav}</a>
      </nav></details>
    </div>
  </header>;
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  const ui = uiStringsFor(config.language);
  return <Footer className="mic-footer" smallprint={<><p>{config.footerNote}</p>{process.env.SHIPSITE_PLAN === 'free' && <a href="https://shipsite.ai">{ui.credit}</a>}</>}>
    {(config.footerGroups ?? []).map(group => <nav key={group.title} aria-label={group.title}>
      <p>{group.title}</p>
      <ul>{group.links.map(link => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul>
    </nav>)}
  </Footer>;
}
