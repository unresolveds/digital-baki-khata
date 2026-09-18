import type { Metadata, Viewport } from 'next';
import { Hind_Siliguri, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const hindSiliguri = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-hind-siliguri',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Digital Baki Khata',
  description:
    'ডিজিটাল বাকি ও ক্যাশ খাতা - কাস্টমার হিসাব, বাকি ট্র্যাকিং এবং হোয়াটসঅ্যাপ নোটিফিকেশন সিস্টেম।',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'বাকি খাতা',
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    title: 'Digital Baki Khata',
    description:
      'ডিজিটাল বাকি ও ক্যাশ খাতা - কাস্টমার হিসাব, বাকি ট্র্যাকিং এবং হোয়াটসঅ্যাপ নোটিফিকেশন সিস্টেম।',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#f8fafc',
  colorScheme: 'light',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${hindSiliguri.variable} ${plusJakartaSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
