import Link from 'next/link';
import type { ChannelDto } from '@streaming/types';
import { ChannelAvatar } from './channel-avatar';
import { LiveBadge } from './live-badge';

export function ChannelCard({ channel }: { channel: ChannelDto }) {
  return (
    <Link
      href={`/channel/${channel.slug}`}
      className="group overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary"
    >
      <div className="relative flex aspect-video items-center justify-center bg-secondary text-muted-foreground">
        {channel.isLive && <LiveBadge className="absolute left-2 top-2" />}
        {channel.isLive && (
          <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-xs text-white">
            {channel.viewerCount.toLocaleString()} watching
          </span>
        )}
        <span className="text-sm">{channel.isLive ? 'Live preview' : 'Offline'}</span>
      </div>
      <div className="flex items-center gap-3 p-3">
        <ChannelAvatar name={channel.title} live={channel.isLive} />
        <div className="min-w-0">
          <p className="truncate font-semibold group-hover:text-primary">{channel.title}</p>
          <p className="truncate text-sm text-muted-foreground">/{channel.slug}</p>
        </div>
      </div>
    </Link>
  );
}
