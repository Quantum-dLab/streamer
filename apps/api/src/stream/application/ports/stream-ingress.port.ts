import type { WhipIngressDto } from '@streaming/types';

export const STREAM_INGRESS_SERVICE = Symbol('STREAM_INGRESS_SERVICE');

export interface CreateWhipIngressParams {
  room: string;
  channelSlug: string;
  channelTitle: string;
}

/** Port for provisioning external encoder ingress into a LiveKit room. */
export interface StreamIngressService {
  createWhipIngress(params: CreateWhipIngressParams): Promise<WhipIngressDto>;
}
