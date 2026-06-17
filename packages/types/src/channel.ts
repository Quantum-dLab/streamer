export type DeliveryMode = 'webrtc' | 'hls';

export interface ChannelDto {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  deliveryMode: DeliveryMode;
  isLive: boolean;
  viewerCount: number;
  liveKitRoom: string | null;
  hlsUrl: string | null;
  vodUrl: string | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChannelListResponseDto {
  channels: ChannelDto[];
}

export interface CreateChannelDto {
  slug: string;
  title: string;
  description?: string;
  deliveryMode?: DeliveryMode;
}
