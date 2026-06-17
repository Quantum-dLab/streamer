import { Suspense } from 'react';
import type { ChannelDto } from '@streaming/types';
import { Sidebar } from './sidebar';
import { TopNav } from './top-nav';

export function AppShell({
  channels,
  children,
}: {
  channels: ChannelDto[];
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-14 border-b border-border" />}>
        <TopNav />
      </Suspense>
      <div className="flex flex-1">
        <Sidebar channels={channels} />
        <main className="flex-1 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
