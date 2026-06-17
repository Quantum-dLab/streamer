import { Controller, Get, Param, Query } from '@nestjs/common';
import type { ChannelDto, ChannelListResponseDto } from '@streaming/types';
import { GetChannelBySlugUseCase } from '../application/use-cases/get-channel-by-slug.use-case';
import { ListChannelsUseCase } from '../application/use-cases/list-channels.use-case';
import { ChannelPresenter } from './channel.presenter';
import { ListChannelsQueryDto } from './dto/list-channels.query.dto';

@Controller('channels')
export class ChannelController {
  constructor(
    private readonly getChannelBySlug: GetChannelBySlugUseCase,
    private readonly listChannels: ListChannelsUseCase,
  ) {}

  @Get()
  async list(@Query() query: ListChannelsQueryDto): Promise<ChannelListResponseDto> {
    const channels = await this.listChannels.execute({
      search: query.search,
      liveOnly: query.live,
    });
    return { channels: channels.map(ChannelPresenter.toDto) };
  }

  @Get(':slug')
  async getBySlug(@Param('slug') slug: string): Promise<ChannelDto> {
    const channel = await this.getChannelBySlug.execute(slug);
    return ChannelPresenter.toDto(channel);
  }
}
