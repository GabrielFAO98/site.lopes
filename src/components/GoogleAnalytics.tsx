'use client';

import { useEffect } from 'react';
import Script from 'next/script';

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-EH2Y85YL95';

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function inferWhatsAppOrigin(anchor: HTMLAnchorElement): string {
  if (anchor.dataset.waOrigin) return anchor.dataset.waOrigin;
  if (anchor.closest('header')) return 'header';
  if (anchor.closest('footer')) return 'footer';
  if (anchor.closest('aside[aria-label="Atendimento via WhatsApp"]')) return 'floating_button';
  if (anchor.closest('[role="dialog"]')) return 'quote_drawer';
  if (window.location.pathname.startsWith('/produto/')) return 'product_detail';
  return 'catalog_or_banner';
}

export function GoogleAnalytics() {
  useEffect(() => {
    function handleDocumentClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href*="wa.me/"], a[href*="api.whatsapp.com"]') as HTMLAnchorElement | null;
      if (!anchor || typeof window.gtag !== 'function') return;

      const origin = inferWhatsAppOrigin(anchor);
      window.gtag('event', 'whatsapp_click', {
        event_category: 'lead',
        event_label: origin,
        whatsapp_origin: origin,
        page_path: window.location.pathname,
        page_location: window.location.href,
      });
    }

    document.addEventListener('click', handleDocumentClick, { capture: true });
    return () => document.removeEventListener('click', handleDocumentClick, { capture: true });
  }, []);

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}', {
            page_path: window.location.pathname,
          });
        `}
      </Script>
    </>
  );
}
