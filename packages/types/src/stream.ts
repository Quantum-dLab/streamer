import type { ChannelDto } from './channel';

export type StreamSourceType = 'browser' | 'whip';

/** A LiveKit connection handed to the browser: enough to join a room, never the API secret. */
export interface StreamConnectionDto {
  token: string;
  serverUrl: string;
  room: string;
  expiresInSeconds: number;
}

export interface WhipIngressDto {
  ingressId: string;
  url: string;
  streamKey: string;
  room: string;
  participantIdentity: string;
}

export interface StartBroadcastRequestDto {
  sourceType?: StreamSourceType;
}

export interface StartBroadcastResponseDto {
  channel: ChannelDto;
  connection: StreamConnectionDto;
  sourceType: StreamSourceType;
  ingress?: WhipIngressDto;
}
