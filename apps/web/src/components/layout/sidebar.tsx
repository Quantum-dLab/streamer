import Link from 'next/link';
import type { ChannelDto } from '@streaming/types';
import { ChannelAvatar } from '@/components/channel/channel-avatar';

export function Sidebar({ channels }: { channels: ChannelDto[] }) {
  const live = channels.filter((c) => c.isLive);
  const offline = channels.filter((c) => !c.isLive);

  return (
    <aside className="hidden w-60 shrink-0 overflow-y-auto border-r border-border md:block">
      <div className="flex flex-col gap-1 p-3">
        <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Live channels
        </p>
        {live.length === 0 && (
          <p className="px-2 text-sm text-muted-foreground">Nobody is live right now.</p>
        )}
        {live.map((channel) => (
          <SidebarItem key={channel.id} channel={channel} />
        ))}

        {offline.length > 0 && (
          <>
            <p className="mt-4 px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Offline
            </p>
            {offline.map((channel) => (
              <SidebarItem key={channel.id} channel={channel} />
            ))}
          </>
        )}
      </div>
    </aside>
  );
}

function SidebarItem({ channel }: { channel: ChannelDto }) {
  return (
    <Link
      href={`/channel/${channel.slug}`}
      className="flex items-center gap-3 rounded-md px-2 py-2 text-sm transition-colors hover:bg-accent"
    >
      <ChannelAvatar name={channel.title} live={channel.isLive} />
      <span className="flex-1 truncate">{channel.title}</span>
      {channel.isLive && (
        <span className="text-xs text-muted-foreground">{channel.viewerCount}</span>
      )}
    </Link>
  );
}
