import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { WhipIngressDto } from '@streaming/types';
import {
  IngressAudioOptions,
  IngressClient,
  IngressInfo,
  IngressInput,
  IngressVideoOptions,
  TrackSource,
} from 'livekit-server-sdk';
import {
  CreateWhipIngressParams,
  StreamIngressService,
} from '../application/ports/stream-ingress.port';

/** Provisions reusable WHIP ingress endpoints for OBS/game encoders. */
@Injectable()
export class LiveKitStreamIngressService implements StreamIngressService {
  private readonly client: IngressClient;

  constructor(configService: ConfigService) {
    const serverUrl = configService.getOrThrow<string>('LIVEKIT_URL');
    this.client = new IngressClient(
      toLiveKitHttpUrl(serverUrl),
      configService.getOrThrow<string>('LIVEKIT_API_KEY'),
      configService.getOrThrow<string>('LIVEKIT_API_SECRET'),
    );
  }

  async createWhipIngress(params: CreateWhipIngressParams): Promise<WhipIngressDto> {
    const participantIdentity = `game-${params.channelSlug}`;
    const existing = await this.findExistingWhipIngress(params.room, participantIdentity);

    if (existing) {
      return toWhipIngressDto(existing);
    }

    const ingress = await this.client.createIngress(IngressInput.WHIP_INPUT, {
      name: `${params.channelSlug}-game-whip`,
      roomName: params.room,
      participantIdentity,
      participantName: `${params.channelTitle} game`,
      enableTranscoding: false,
      video: new IngressVideoOptions({
        name: 'game',
        source: TrackSource.SCREEN_SHARE,
      }),
      audio: new IngressAudioOptions({
        name: 'game-audio',
        source: TrackSource.SCREEN_SHARE_AUDIO,
      }),
    });

    return toWhipIngressDto(ingress);
  }

  private async findExistingWhipIngress(
    room: string,
    participantIdentity: string,
  ): Promise<IngressInfo | undefined> {
    const ingresses = await this.client.listIngress({ roomName: room });
    return ingresses.find(
      (ingress) =>
        ingress.inputType === IngressInput.WHIP_INPUT &&
        ingress.participantIdentity === participantIdentity,
    );
  }
}

function toWhipIngressDto(ingress: IngressInfo): WhipIngressDto {
  return {
    ingressId: ingress.ingressId,
    url: ingress.url,
    streamKey: ingress.streamKey,
    room: ingress.roomName,
    participantIdentity: ingress.participantIdentity,
  };
}

function toLiveKitHttpUrl(serverUrl: string): string {
  const url = new URL(serverUrl);
  if (url.protocol === 'ws:') url.protocol = 'http:';
  if (url.protocol === 'wss:') url.protocol = 'https:';
  return url.toString().replace(/\/$/, '');
}
