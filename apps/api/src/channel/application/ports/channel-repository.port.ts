import { Channel } from '../../domain/channel.entity';

export const CHANNEL_REPOSITORY = Symbol('CHANNEL_REPOSITORY');

export interface ListChannelsOptions {
  search?: string;
  liveOnly?: boolean;
  limit?: number;
  offset?: number;
}

export interface ChannelRepository {
  findBySlug(slug: string): Promise<Channel | null>;
  findById(id: string): Promise<Channel | null>;
  list(options?: ListChannelsOptions): Promise<Channel[]>;
  save(channel: Channel): Promise<void>;
  create(channel: Channel): Promise<void>;
  existsBySlug(slug: string): Promise<boolean>;
}
