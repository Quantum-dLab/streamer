import type { WhipIngressDto } from '@streaming/types';
import {
  CreateWhipIngressParams,
  StreamIngressService,
} from '../ports/stream-ingress.port';

/** Hand-written fake used by use-case unit tests. No LiveKit SDK involved. */
export class FakeStreamIngressService implements StreamIngressService {
  readonly requests: CreateWhipIngressParams[] = [];

  async createWhipIngress(params: CreateWhipIngressParams): Promise<WhipIngressDto> {
    this.requests.push(params);
    return {
      ingressId: `fake-ingress-for-${params.room}`,
      url: 'http://localhost:8080/whip',
      streamKey: `fake-stream-key-for-${params.channelSlug}`,
      room: params.room,
      participantIdentity: `game-${params.channelSlug}`,
    };
  }
}
