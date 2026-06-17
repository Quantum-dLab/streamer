import type { StreamConnectionDto } from '@streaming/types';
import { IssueTokenParams, StreamTokenService } from '../ports/stream-token.port';

/** Hand-written fake used by use-case unit tests. No LiveKit SDK involved. */
export class FakeStreamTokenService implements StreamTokenService {
  readonly requests: IssueTokenParams[] = [];

  async issueToken(params: IssueTokenParams): Promise<StreamConnectionDto> {
    this.requests.push(params);
    return {
      token: `fake-token-for-${params.identity}-in-${params.room}`,
      serverUrl: 'ws://localhost:7880',
      room: params.room,
      expiresInSeconds: 3600,
    };
  }
}
