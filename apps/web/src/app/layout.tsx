import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { listChannels } from '@/lib/api';
import './globals.css';

export const metadata: Metadata = {
  title: 'StreamHub',
  description: 'A Twitch-style live streaming demo built with LiveKit and Socket.IO.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const channels = await listChannels().catch(() => []);

  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <AppShell channels={channels}>{children}</AppShell>
      </body>
    </html>
  );
}
