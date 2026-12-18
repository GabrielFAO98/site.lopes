import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { STORE_CONFIG, SITE_URL, SERVICE_AREA_CITIES, SERVICE_AREA_TEXT } from '@/lib/store-config';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { QuoteProvider } from '@/components/QuoteContext';
import { QuoteDrawer } from '@/components/QuoteDrawer';
import { WhatsAppFloatingButton } from '@/components/WhatsAppFloatingButton';
import { Analytics } from '@vercel/analytics/next';
import { GoogleAnalytics } from '@/components/GoogleAnalytics';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: '/',
  },
  title: {
    default: `${STORE_CONFIG.name} | Materiais para Construção em Franca - SP`,
    template: `%s | ${STORE_CONFIG.shortName} Franca - SP`,
  },
  description:
    `Catálogo online de materiais para construção da Lopes e Lopes. Retirada na loja ou entrega apenas em ${SERVICE_AREA_TEXT}, com orçamento rápido no WhatsApp.`,
  keywords: [
    'materiais de construção franca',
    'materiais de construção cristais paulista',
    'materiais de construção patrocínio paulista',
    'materiais de construção restinga',
    'materiais de construção claraval',
    'hidraulica franca',
    'eletrica franca',
    'cimento pronta entrega franca',
    'tubos amanco franca',
    'tintas franca',
    'lopes e lopes franca',
    'ferramentas obra franca',
  ],
  authors: [{ name: STORE_CONFIG.name }],
  creator: STORE_CONFIG.name,
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: SITE_URL,
    siteName: STORE_CONFIG.name,
    title: `${STORE_CONFIG.name} | Materiais para Construção em Franca - SP`,
    description:
      `Catálogo online de materiais de construção. Retirada na loja ou entrega apenas em ${SERVICE_AREA_TEXT}. Orçamentos rápidos pelo WhatsApp.`,
    images: [
      {
        url: '/images/logo.png',
        width: 800,
        height: 600,
        alt: STORE_CONFIG.name,
      },
    ],
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'HardwareStore',
    name: STORE_CONFIG.name,
    url: SITE_URL,
    image: `${SITE_URL}/images/logo.png`,
    sameAs: STORE_CONFIG.instagram ? [STORE_CONFIG.instagram] : [],
    telephone: STORE_CONFIG.phone,
    email: STORE_CONFIG.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: STORE_CONFIG.address,
      addressLocality: STORE_CONFIG.city,
      addressRegion: STORE_CONFIG.state,
      postalCode: STORE_CONFIG.cep,
      addressCountry: 'BR',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: -20.5386,
      longitude: -47.4009,
    },
    areaServed: SERVICE_AREA_CITIES.map((city) => ({
      '@type': 'City',
      name: city,
    })),
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '07:00',
        closes: '17:30',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: 'Saturday',
        opens: '07:00',
        closes: '12:00',
      },
    ],
    priceRange: '$$',
  };

  return (
    <html lang="pt-BR" className={jakarta.variable}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-slate-50 antialiased">
        <QuoteProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <QuoteDrawer />
          <WhatsAppFloatingButton />
        </QuoteProvider>
        <GoogleAnalytics />
        <Analytics />
      </body>
    </html>
  );
}
