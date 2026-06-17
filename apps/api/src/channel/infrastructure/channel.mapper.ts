import { Channel as PrismaChannel } from '@prisma/client';
import { Channel } from '../domain/channel.entity';

export class ChannelMapper {
  static toDomain(record: PrismaChannel): Channel {
    return Channel.fromPersistence({
      id: record.id,
      slug: record.slug,
      title: record.title,
      description: record.description,
      deliveryMode: record.deliveryMode,
      liveKitRoom: record.liveKitRoom,
      hlsUrl: record.hlsUrl,
      vodUrl: record.vodUrl,
      isLive: record.isLive,
      viewerCount: record.viewerCount,
      ownerId: record.ownerId,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }
}
