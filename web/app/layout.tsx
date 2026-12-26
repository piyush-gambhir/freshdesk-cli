import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/jetbrains-mono';
import type { CSSProperties } from 'react';
import { Provider } from '@/components/provider';
import { homeSocialImage, siteMetadataDescription } from '@/lib/metadata';
import { site } from '@/lib/site';
import { siteUrl } from '@/lib/shared';
import './global.css';

const socialDescription =
  'Independent, unofficial Freshdesk CLI for tickets, customer records, knowledge bases, and administration, with JSON output, read-only mode, and request previews.';
const homeTitle = site.tagline === site.name ? site.name : `${site.name}: ${site.tagline}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: site.name,
  title: {
    default: homeTitle,
    template: `%s · ${site.name}`,
  },
  description: siteMetadataDescription,
  authors: [{ name: 'Piyush Gambhir', url: 'https://github.com/piyush-gambhir' }],
  creator: 'Piyush Gambhir',
  publisher: 'Piyush Gambhir',
  alternates: {
    canonical: siteUrl,
  },
  icons: {
    icon: [{ url: '/freshdesk-cli/favicon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/freshdesk-cli/apple-icon.png', sizes: '180x180' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: site.name,
    title: homeTitle,
    description: socialDescription,
    images: [homeSocialImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: homeTitle,
    description: socialDescription,
    images: [homeSocialImage],
  },
};

export const viewport: Viewport = { colorScheme: 'dark', themeColor: '#0b0b0c' };

export default function Layout({ children }: LayoutProps<'/'>) {
  const rootStyle = { '--site-accent': site.accent } as CSSProperties;

  return (
    <html
      lang="en"
      className="dark"
      style={rootStyle}
      suppressHydrationWarning
    >
      <body className="flex flex-col min-h-screen">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
