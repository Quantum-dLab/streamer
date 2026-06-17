import { Module } from '@nestjs/common';
import { CHANNEL_REPOSITORY } from './application/ports/channel-repository.port';
import { CreateChannelUseCase } from './application/use-cases/create-channel.use-case';
import { GetChannelBySlugUseCase } from './application/use-cases/get-channel-by-slug.use-case';
import { ListChannelsUseCase } from './application/use-cases/list-channels.use-case';
import { PrismaChannelRepository } from './infrastructure/prisma-channel.repository';
import { ChannelController } from './presentation/channel.controller';

/**
 * Composition root for the channel feature: binds the ChannelRepository port
 * to its Prisma adapter via a DI token.
 */
@Module({
  controllers: [ChannelController],
  providers: [
    { provide: CHANNEL_REPOSITORY, useClass: PrismaChannelRepository },
    GetChannelBySlugUseCase,
    ListChannelsUseCase,
    CreateChannelUseCase,
  ],
  exports: [CHANNEL_REPOSITORY],
})
export class ChannelModule {}
