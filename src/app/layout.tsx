import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'National Parks Crowd Predictor',
  description: 'A trip planning prototype that combines park alerts, weather, traffic, parking, camping, and visitation history.',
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
