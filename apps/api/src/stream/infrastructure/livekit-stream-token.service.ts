import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { StreamConnectionDto } from '@streaming/types';
import { AccessToken } from 'livekit-server-sdk';
import { IssueTokenParams, StreamTokenService } from '../application/ports/stream-token.port';

const TOKEN_TTL_SECONDS = 60 * 60;

/** Issues LiveKit access tokens (JWTs) scoped to a single room. */
@Injectable()
export class LiveKitStreamTokenService implements StreamTokenService {
  private readonly apiKey: string;
  private readonly apiSecret: string;
  private readonly serverUrl: string;

  constructor(configService: ConfigService) {
    this.apiKey = configService.getOrThrow<string>('LIVEKIT_API_KEY');
    this.apiSecret = configService.getOrThrow<string>('LIVEKIT_API_SECRET');
    this.serverUrl = configService.getOrThrow<string>('LIVEKIT_URL');
  }

  async issueToken(params: IssueTokenParams): Promise<StreamConnectionDto> {
    const accessToken = new AccessToken(this.apiKey, this.apiSecret, {
      identity: params.identity,
      name: params.name,
      ttl: TOKEN_TTL_SECONDS,
    });
    accessToken.addGrant({
      room: params.room,
      roomJoin: true,
      canPublish: params.canPublish,
      canSubscribe: params.canSubscribe,
    });

    return {
      token: await accessToken.toJwt(),
      serverUrl: this.serverUrl,
      room: params.room,
      expiresInSeconds: TOKEN_TTL_SECONDS,
    };
  }
}
