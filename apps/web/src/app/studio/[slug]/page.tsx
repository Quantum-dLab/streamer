import { notFound } from 'next/navigation';
import { BroadcasterStudio } from '@/components/stream/broadcaster-studio';
import { getChannelBySlug } from '@/lib/api';

export default async function StudioPage({ params }: { params: { slug: string } }) {
  const channel = await getChannelBySlug(params.slug);
  if (!channel) notFound();

  return (
    <div className="container py-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-primary">Studio</p>
      <h1 className="text-2xl font-bold">{channel.title}</h1>

      <div className="mt-4">
        <BroadcasterStudio slug={channel.slug} />
      </div>

      <p className="mt-4 max-w-4xl text-sm text-muted-foreground">
        Choose browser screen share for the demo path, or OBS via WHIP for an encoder path. The
        viewer always watches the same game feed at{' '}
        <span className="text-foreground">/channel/{channel.slug}</span>; facecam and mic are
        optional stream controls.
      </p>
    </div>
  );
}
