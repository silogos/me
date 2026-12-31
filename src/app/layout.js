import localFont from 'next/font/local';
import { profile } from '../data';
import './globals.css';

const jost = localFont({
  src: [
    { path: '../fonts/Jost-400-Book.woff2', weight: '400' },
    { path: '../fonts/Jost-500-Medium.woff2', weight: '500' },
    { path: '../fonts/Jost-700-Bold.woff2', weight: '700' },
  ],
});

const title = `${profile.name}, ${profile.role}`;
const description =
  'Senior Frontend Engineer in Jakarta with 10 years of experience in React, Next.js, Vue and React Native.';

export const metadata = {
  metadataBase: new URL('https://silogos.github.io'),
  title,
  description,
  alternates: { canonical: '/me/' },
  icons: { icon: '/me/favicon.ico' },
  openGraph: { type: 'profile', title, description, url: '/me/' },
};

export const viewport = { themeColor: '#9ccbf7' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={jost.className} suppressHydrationWarning>
      <head>
        {/* Lets the CSS hide the hero until GSAP animates it in; without JS nothing is hidden */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
