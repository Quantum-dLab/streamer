import { randomUUID } from 'crypto';
import { Channel, ChannelProps } from '../../domain/channel.entity';

export function makeChannel(overrides: Partial<ChannelProps> = {}): Channel {
  const now = new Date();
  return Channel.create({
    id: randomUUID(),
    slug: 'demo',
    title: 'Demo Channel',
    description: null,
    deliveryMode: 'webrtc',
    liveKitRoom: null,
    hlsUrl: null,
    vodUrl: null,
    isLive: false,
    viewerCount: 0,
    ownerId: 'owner-1',
    createdAt: now,
    updatedAt: now,
    ...overrides,
  });
}
