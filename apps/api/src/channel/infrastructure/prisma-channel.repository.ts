import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Channel } from '../domain/channel.entity';
import {
  ChannelRepository,
  ListChannelsOptions,
} from '../application/ports/channel-repository.port';
import { ChannelMapper } from './channel.mapper';

@Injectable()
export class PrismaChannelRepository implements ChannelRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findBySlug(slug: string): Promise<Channel | null> {
    const record = await this.prisma.channel.findUnique({ where: { slug } });
    return record ? ChannelMapper.toDomain(record) : null;
  }

  async findById(id: string): Promise<Channel | null> {
    const record = await this.prisma.channel.findUnique({ where: { id } });
    return record ? ChannelMapper.toDomain(record) : null;
  }

  async list(options: ListChannelsOptions = {}): Promise<Channel[]> {
    const { search, liveOnly, limit = 50, offset = 0 } = options;

    const records = await this.prisma.channel.findMany({
      where: {
        ...(liveOnly ? { isLive: true } : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: 'insensitive' } },
                { slug: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: [{ isLive: 'desc' }, { viewerCount: 'desc' }, { createdAt: 'desc' }],
      take: limit,
      skip: offset,
    });

    return records.map(ChannelMapper.toDomain);
  }

  async save(channel: Channel): Promise<void> {
    const props = channel.toProps();
    await this.prisma.channel.update({
      where: { id: props.id },
      data: {
        title: props.title,
        description: props.description,
        deliveryMode: props.deliveryMode,
        liveKitRoom: props.liveKitRoom,
        hlsUrl: props.hlsUrl,
        vodUrl: props.vodUrl,
        isLive: props.isLive,
        viewerCount: props.viewerCount,
      },
    });
  }

  async create(channel: Channel): Promise<void> {
    const props = channel.toProps();
    await this.prisma.channel.create({
      data: {
        id: props.id,
        slug: props.slug,
        title: props.title,
        description: props.description,
        deliveryMode: props.deliveryMode,
        liveKitRoom: props.liveKitRoom,
        hlsUrl: props.hlsUrl,
        vodUrl: props.vodUrl,
        isLive: props.isLive,
        viewerCount: props.viewerCount,
        ownerId: props.ownerId,
        createdAt: props.createdAt,
        updatedAt: props.updatedAt,
      },
    });
  }

  async existsBySlug(slug: string): Promise<boolean> {
    const count = await this.prisma.channel.count({ where: { slug } });
    return count > 0;
  }
}
