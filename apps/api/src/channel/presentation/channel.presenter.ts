import type { ChannelDto } from '@streaming/types';
import { Channel } from '../domain/channel.entity';

/** Maps the domain entity to the wire-format DTO shared with the frontend. */
export class ChannelPresenter {
  static toDto(channel: Channel): ChannelDto {
    const props = channel.toProps();
    return {
      id: props.id,
      slug: props.slug,
      title: props.title,
      description: props.description,
      deliveryMode: props.deliveryMode,
      isLive: props.isLive,
      viewerCount: props.viewerCount,
      liveKitRoom: props.liveKitRoom,
      hlsUrl: props.hlsUrl,
      vodUrl: props.vodUrl,
      ownerId: props.ownerId,
      createdAt: props.createdAt.toISOString(),
      updatedAt: props.updatedAt.toISOString(),
    };
  }
}
