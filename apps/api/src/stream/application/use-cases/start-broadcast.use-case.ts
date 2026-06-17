import { Inject, Injectable } from '@nestjs/common';
import type { StreamConnectionDto, StreamSourceType, WhipIngressDto } from '@streaming/types';
import {
  CHANNEL_REPOSITORY,
  ChannelRepository,
} from '../../../channel/application/ports/channel-repository.port';
import { Channel } from '../../../channel/domain/channel.entity';
import { ChannelNotFoundError } from '../../../channel/domain/channel.errors';
import { STREAM_INGRESS_SERVICE, StreamIngressService } from '../ports/stream-ingress.port';
import { STREAM_TOKEN_SERVICE, StreamTokenService } from '../ports/stream-token.port';

export interface StartBroadcastInput {
  slug: string;
  sourceType?: StreamSourceType;
}

export interface StartBroadcastResult {
  channel: Channel;
  connection: StreamConnectionDto;
  sourceType: StreamSourceType;
  ingress?: WhipIngressDto;
}

/** Flips a channel live and issues the broadcaster a publish-capable LiveKit token. */
@Injectable()
export class StartBroadcastUseCase {
  constructor(
    @Inject(CHANNEL_REPOSITORY) private readonly channels: ChannelRepository,
    @Inject(STREAM_TOKEN_SERVICE) private readonly tokens: StreamTokenService,
    @Inject(STREAM_INGRESS_SERVICE) private readonly ingress: StreamIngressService,
  ) {}

  async execute({
    slug,
    sourceType = 'browser',
  }: StartBroadcastInput): Promise<StartBroadcastResult> {
    const normalizedSlug = slug.trim().toLowerCase();
    const channel = await this.channels.findBySlug(normalizedSlug);
    if (!channel) throw new ChannelNotFoundError(normalizedSlug);

    const room = `channel-${channel.slug}`;
    const ingress =
      sourceType === 'whip'
        ? await this.ingress.createWhipIngress({
            room,
            channelSlug: channel.slug,
            channelTitle: channel.title,
          })
        : undefined;

    channel.goLive(room);
    await this.channels.save(channel);

    const connection = await this.tokens.issueToken({
      room,
      identity: 'host',
      name: channel.title,
      canPublish: true,
      canSubscribe: true,
    });

    return { channel, connection, sourceType, ingress };
  }
}
