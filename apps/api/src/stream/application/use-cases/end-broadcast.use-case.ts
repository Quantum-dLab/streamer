import { Inject, Injectable } from '@nestjs/common';
import {
  CHANNEL_REPOSITORY,
  ChannelRepository,
} from '../../../channel/application/ports/channel-repository.port';
import { Channel } from '../../../channel/domain/channel.entity';
import { ChannelNotFoundError, ChannelNotLiveError } from '../../../channel/domain/channel.errors';

export interface EndBroadcastInput {
  slug: string;
}

/** Flips a live channel back to offline and resets its live viewer count. */
@Injectable()
export class EndBroadcastUseCase {
  constructor(@Inject(CHANNEL_REPOSITORY) private readonly channels: ChannelRepository) {}

  async execute({ slug }: EndBroadcastInput): Promise<Channel> {
    const normalizedSlug = slug.trim().toLowerCase();
    const channel = await this.channels.findBySlug(normalizedSlug);
    if (!channel) throw new ChannelNotFoundError(normalizedSlug);
    if (!channel.isLive) throw new ChannelNotLiveError(normalizedSlug);

    channel.endStream(null);
    await this.channels.save(channel);

    return channel;
  }
}
