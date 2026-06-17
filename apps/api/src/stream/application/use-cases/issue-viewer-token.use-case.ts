import { randomUUID } from 'crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { StreamConnectionDto } from '@streaming/types';
import {
  CHANNEL_REPOSITORY,
  ChannelRepository,
} from '../../../channel/application/ports/channel-repository.port';
import { ChannelNotFoundError, ChannelNotLiveError } from '../../../channel/domain/channel.errors';
import { STREAM_TOKEN_SERVICE, StreamTokenService } from '../ports/stream-token.port';

export interface IssueViewerTokenInput {
  slug: string;
}

/** Issues a subscribe-only LiveKit token for a viewer, rejecting offline channels. */
@Injectable()
export class IssueViewerTokenUseCase {
  constructor(
    @Inject(CHANNEL_REPOSITORY) private readonly channels: ChannelRepository,
    @Inject(STREAM_TOKEN_SERVICE) private readonly tokens: StreamTokenService,
  ) {}

  async execute({ slug }: IssueViewerTokenInput): Promise<StreamConnectionDto> {
    const normalizedSlug = slug.trim().toLowerCase();
    const channel = await this.channels.findBySlug(normalizedSlug);
    if (!channel) throw new ChannelNotFoundError(normalizedSlug);
    if (!channel.isLive || !channel.liveKitRoom) throw new ChannelNotLiveError(normalizedSlug);

    return this.tokens.issueToken({
      room: channel.liveKitRoom,
      identity: `viewer-${randomUUID()}`,
      canPublish: false,
      canSubscribe: true,
    });
  }
}
