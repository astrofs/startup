import '@/styles/globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: 'ClassOS',
  description: 'AI-powered class collaboration platform'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
