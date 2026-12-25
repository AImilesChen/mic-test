"use client";

import { useEffect } from "react";
import siteConfig from "@/lib/site-config.json";

type AnalyticsConfig = {
  ga4?: string;
  clarity?: string;
  gtm?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string };
};

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  clarity?: ((...args: unknown[]) => void) & { q?: IArguments[] };
};

export function AnalyticsTags() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = (siteConfig as { analyticsTags?: AnalyticsConfig }).analyticsTags;
    if (!tags) return;

    const analytics = window as AnalyticsWindow;
    function addScript(src: string, options: { attributes?: Record<string, string>; bootstrap?: () => void } = {}) {
      if (Array.from(document.scripts).some((script) => script.src === src)) return;
      options.bootstrap?.();
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      for (const [name, value] of Object.entries(options.attributes ?? {})) {
        script.setAttribute(name, value);
      }
      document.head.appendChild(script);
    }

    const { ga4, clarity, gtm, cloudflare, plausible } = tags;
    if (ga4) {
      addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`, {
        bootstrap() {
          analytics.dataLayer ||= [];
          analytics.gtag ||= function () { analytics.dataLayer!.push(arguments); };
          analytics.gtag("js", new Date());
          analytics.gtag("config", ga4);
        },
      });
    }
    if (clarity) {
      addScript(`https://www.clarity.ms/tag/${encodeURIComponent(clarity)}`, {
        bootstrap() {
          analytics.clarity ||= function () { (analytics.clarity!.q ||= []).push(arguments); };
        },
      });
    }
    if (gtm) {
      addScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtm)}`, {
        bootstrap() {
          (analytics.dataLayer ||= []).push({ "gtm.start": Date.now(), event: "gtm.js" });
        },
      });
    }
    if (cloudflare) {
      addScript("https://static.cloudflareinsights.com/beacon.min.js", {
        attributes: { "data-cf-beacon": JSON.stringify({ token: cloudflare }) },
      });
    }
    if (plausible?.src && plausible.domain) {
      let url: URL;
      try {
        url = new URL(plausible.src);
      } catch {
        return;
      }
      if (url.protocol === "https:") {
        addScript(url.href, { attributes: { "data-domain": plausible.domain } });
      }
    }
  }, []);

  return null;
}
