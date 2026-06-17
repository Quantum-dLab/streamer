import type {
  ChannelDto,
  ChannelListResponseDto,
  StartBroadcastResponseDto,
  StreamConnectionDto,
  StreamSourceType,
} from '@streaming/types';

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export async function getChannelBySlug(slug: string): Promise<ChannelDto | null> {
  const res = await fetch(`${API_URL}/channels/${slug}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to load channel "${slug}"`);
  return res.json() as Promise<ChannelDto>;
}

export async function listChannels(params?: {
  search?: string;
  live?: boolean;
}): Promise<ChannelDto[]> {
  const query = new URLSearchParams();
  if (params?.search) query.set('search', params.search);
  if (params?.live) query.set('live', 'true');

  const res = await fetch(`${API_URL}/channels?${query.toString()}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to load channels');
  const data = (await res.json()) as ChannelListResponseDto;
  return data.channels;
}

export async function startBroadcast(
  slug: string,
  sourceType: StreamSourceType,
): Promise<StartBroadcastResponseDto> {
  const res = await fetch(`${API_URL}/channels/${slug}/broadcast/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sourceType }),
  });
  if (!res.ok) throw new Error('Failed to start broadcast');
  return res.json() as Promise<StartBroadcastResponseDto>;
}

export async function endBroadcast(slug: string): Promise<{ channel: ChannelDto }> {
  const res = await fetch(`${API_URL}/channels/${slug}/broadcast/end`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to end broadcast');
  return res.json() as Promise<{ channel: ChannelDto }>;
}

/** Returns `null` if the channel is currently offline (HTTP 409). */
export async function getViewerToken(slug: string): Promise<StreamConnectionDto | null> {
  const res = await fetch(`${API_URL}/channels/${slug}/viewer-token`, { method: 'POST' });
  if (res.status === 409) return null;
  if (!res.ok) throw new Error('Failed to get viewer token');
  return res.json() as Promise<StreamConnectionDto>;
}
