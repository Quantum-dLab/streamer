import { ChannelCard } from '@/components/channel/channel-card';
import { listChannels } from '@/lib/api';

export default async function HomePage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const query = searchParams.q?.trim();
  const channels = await listChannels({ search: query }).catch(() => []);

  return (
    <div className="container py-6">
      <h1 className="text-2xl font-bold tracking-tight">
        {query ? `Results for "${query}"` : 'Browse channels'}
      </h1>

      {channels.length === 0 ? (
        <p className="mt-6 text-muted-foreground">
          {query ? 'No channels matched your search.' : 'No channels yet.'}
        </p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {channels.map((channel) => (
            <ChannelCard key={channel.id} channel={channel} />
          ))}
        </div>
      )}
    </div>
  );
}
