import { notFound } from 'next/navigation';
import { LiveBadge } from '@/components/channel/live-badge';
import { LiveStreamPlayer } from '@/components/stream/live-stream-player';
import { getChannelBySlug } from '@/lib/api';

export default async function ChannelPage({ params }: { params: { slug: string } }) {
  const channel = await getChannelBySlug(params.slug);
  if (!channel) notFound();

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col lg:flex-row">
      <div className="flex flex-1 flex-col overflow-y-auto">
        <div className="relative w-full">
          <LiveStreamPlayer slug={channel.slug} initialIsLive={channel.isLive} />
          {channel.isLive && <LiveBadge className="absolute left-3 top-3" />}
        </div>

        <div className="flex flex-wrap items-start justify-between gap-2 p-4">
          <div>
            <h1 className="text-xl font-bold">{channel.title}</h1>
            <p className="text-sm text-muted-foreground">/{channel.slug}</p>
          </div>
          {channel.isLive && (
            <p className="text-sm text-muted-foreground">
              {channel.viewerCount.toLocaleString()} watching
            </p>
          )}
        </div>

        {channel.description && (
          <p className="px-4 pb-4 text-sm text-muted-foreground">{channel.description}</p>
        )}
      </div>

      <aside className="flex h-80 w-full flex-col border-t border-border lg:h-auto lg:w-80 lg:border-l lg:border-t-0">
        <div className="flex h-10 items-center border-b border-border px-3 text-sm font-semibold">
          Chat
        </div>
        <div className="flex-1 overflow-y-auto p-3 text-sm text-muted-foreground">
          {/* Chat is wired in M4 */}
          Chat is coming soon.
        </div>
      </aside>
    </div>
  );
}
