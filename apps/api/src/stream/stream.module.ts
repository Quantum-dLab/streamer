import { Module } from '@nestjs/common';
import { ChannelModule } from '../channel/channel.module';
import { STREAM_INGRESS_SERVICE } from './application/ports/stream-ingress.port';
import { STREAM_TOKEN_SERVICE } from './application/ports/stream-token.port';
import { EndBroadcastUseCase } from './application/use-cases/end-broadcast.use-case';
import { IssueViewerTokenUseCase } from './application/use-cases/issue-viewer-token.use-case';
import { StartBroadcastUseCase } from './application/use-cases/start-broadcast.use-case';
import { LiveKitStreamIngressService } from './infrastructure/livekit-stream-ingress.service';
import { LiveKitStreamTokenService } from './infrastructure/livekit-stream-token.service';
import { StreamController } from './presentation/stream.controller';

/**
 * Composition root for the stream feature: binds the StreamTokenService port
 * to its LiveKit adapter via a DI token. Reuses ChannelModule's repository.
 */
@Module({
  imports: [ChannelModule],
  controllers: [StreamController],
  providers: [
    { provide: STREAM_TOKEN_SERVICE, useClass: LiveKitStreamTokenService },
    { provide: STREAM_INGRESS_SERVICE, useClass: LiveKitStreamIngressService },
    StartBroadcastUseCase,
    EndBroadcastUseCase,
    IssueViewerTokenUseCase,
  ],
})
export class StreamModule {}
