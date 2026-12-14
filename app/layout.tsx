import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Flatmate street',
  description: 'A women-only flatmate finder for Indian cities.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;700&family=Anek+Latin:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
