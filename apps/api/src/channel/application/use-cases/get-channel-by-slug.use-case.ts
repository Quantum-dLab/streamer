import { Inject, Injectable } from '@nestjs/common';
import { Channel } from '../../domain/channel.entity';
import { ChannelNotFoundError } from '../../domain/channel.errors';
import { CHANNEL_REPOSITORY, ChannelRepository } from '../ports/channel-repository.port';

@Injectable()
export class GetChannelBySlugUseCase {
  constructor(@Inject(CHANNEL_REPOSITORY) private readonly channels: ChannelRepository) {}

  async execute(slug: string): Promise<Channel> {
    const channel = await this.channels.findBySlug(slug.trim().toLowerCase());
    if (!channel) throw new ChannelNotFoundError(slug);
    return channel;
  }
}
