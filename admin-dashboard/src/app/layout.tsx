import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Instant Wash - Admin Dashboard',
  description: 'Premium on-demand vehicle cleaning administration console',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
