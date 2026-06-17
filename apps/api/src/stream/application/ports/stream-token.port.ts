import type { StreamConnectionDto } from '@streaming/types';

export const STREAM_TOKEN_SERVICE = Symbol('STREAM_TOKEN_SERVICE');

export interface IssueTokenParams {
  room: string;
  identity: string;
  name?: string;
  canPublish: boolean;
  canSubscribe: boolean;
}

/** Port for issuing room-scoped connection credentials (LiveKit access tokens). */
export interface StreamTokenService {
  issueToken(params: IssueTokenParams): Promise<StreamConnectionDto>;
}
