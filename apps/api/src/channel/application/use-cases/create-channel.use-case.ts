import { randomUUID } from 'crypto';
import { Inject, Injectable } from '@nestjs/common';
import { Channel, DeliveryMode } from '../../domain/channel.entity';
import { ChannelSlugTakenError } from '../../domain/channel.errors';
import { CHANNEL_REPOSITORY, ChannelRepository } from '../ports/channel-repository.port';

export interface CreateChannelInput {
  slug: string;
  title: string;
  description?: string | null;
  deliveryMode?: DeliveryMode;
  ownerId: string;
}

@Injectable()
export class CreateChannelUseCase {
  constructor(@Inject(CHANNEL_REPOSITORY) private readonly channels: ChannelRepository) {}

  async execute(input: CreateChannelInput): Promise<Channel> {
    const slug = input.slug.trim().toLowerCase();
    if (await this.channels.existsBySlug(slug)) {
      throw new ChannelSlugTakenError(slug);
    }

    const now = new Date();
    const channel = Channel.create({
      id: randomUUID(),
      slug,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      deliveryMode: input.deliveryMode ?? 'webrtc',
      liveKitRoom: null,
      hlsUrl: null,
      vodUrl: null,
      isLive: false,
      viewerCount: 0,
      ownerId: input.ownerId,
      createdAt: now,
      updatedAt: now,
    });

    await this.channels.create(channel);
    return channel;
  }
}
