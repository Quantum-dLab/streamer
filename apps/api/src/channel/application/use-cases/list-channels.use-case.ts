import { Inject, Injectable } from '@nestjs/common';
import { Channel } from '../../domain/channel.entity';
import {
  CHANNEL_REPOSITORY,
  ChannelRepository,
  ListChannelsOptions,
} from '../ports/channel-repository.port';

@Injectable()
export class ListChannelsUseCase {
  constructor(@Inject(CHANNEL_REPOSITORY) private readonly channels: ChannelRepository) {}

  async execute(options: ListChannelsOptions = {}): Promise<Channel[]> {
    const search = options.search?.trim();
    return this.channels.list({ ...options, search: search || undefined });
  }
}
