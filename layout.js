import './globals.css';

export const metadata = { title: 'قرارداد اتاق' };

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
