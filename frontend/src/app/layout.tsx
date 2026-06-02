import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Health Activity Tracker',
  description: 'Track your daily health activities and visualize your progress',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
