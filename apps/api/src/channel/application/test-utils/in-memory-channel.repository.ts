import { Channel } from '../../domain/channel.entity';
import { ChannelRepository, ListChannelsOptions } from '../ports/channel-repository.port';

/** Hand-written in-memory fake used by use-case unit tests. No Prisma involved. */
export class InMemoryChannelRepository implements ChannelRepository {
  readonly channels = new Map<string, Channel>();

  async findBySlug(slug: string): Promise<Channel | null> {
    for (const channel of this.channels.values()) {
      if (channel.slug === slug) return channel;
    }
    return null;
  }

  async findById(id: string): Promise<Channel | null> {
    return this.channels.get(id) ?? null;
  }

  async list(options: ListChannelsOptions = {}): Promise<Channel[]> {
    let results = [...this.channels.values()];

    if (options.liveOnly) {
      results = results.filter((c) => c.isLive);
    }

    if (options.search) {
      const needle = options.search.toLowerCase();
      results = results.filter(
        (c) => c.title.toLowerCase().includes(needle) || c.slug.toLowerCase().includes(needle),
      );
    }

    results.sort((a, b) => {
      if (a.isLive !== b.isLive) return a.isLive ? -1 : 1;
      return b.viewerCount - a.viewerCount;
    });

    const offset = options.offset ?? 0;
    const limit = options.limit ?? results.length;
    return results.slice(offset, offset + limit);
  }

  async save(channel: Channel): Promise<void> {
    this.channels.set(channel.id, channel);
  }

  async create(channel: Channel): Promise<void> {
    this.channels.set(channel.id, channel);
  }

  async existsBySlug(slug: string): Promise<boolean> {
    return (await this.findBySlug(slug)) !== null;
  }
}
