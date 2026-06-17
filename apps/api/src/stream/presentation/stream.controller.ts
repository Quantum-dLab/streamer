import { Body, Controller, Param, Post } from '@nestjs/common';
import type {
  ChannelDto,
  StartBroadcastResponseDto,
  StreamConnectionDto,
} from '@streaming/types';
import { ChannelPresenter } from '../../channel/presentation/channel.presenter';
import { EndBroadcastUseCase } from '../application/use-cases/end-broadcast.use-case';
import { IssueViewerTokenUseCase } from '../application/use-cases/issue-viewer-token.use-case';
import { StartBroadcastUseCase } from '../application/use-cases/start-broadcast.use-case';
import { StartBroadcastDto } from './dto/start-broadcast.dto';

@Controller('channels/:slug')
export class StreamController {
  constructor(
    private readonly startBroadcast: StartBroadcastUseCase,
    private readonly endBroadcast: EndBroadcastUseCase,
    private readonly issueViewerToken: IssueViewerTokenUseCase,
  ) {}

  @Post('broadcast/start')
  async start(
    @Param('slug') slug: string,
    @Body() body?: StartBroadcastDto,
  ): Promise<StartBroadcastResponseDto> {
    const { channel, connection, sourceType, ingress } = await this.startBroadcast.execute({
      slug,
      sourceType: body?.sourceType,
    });
    return { channel: ChannelPresenter.toDto(channel), connection, sourceType, ingress };
  }

  @Post('broadcast/end')
  async end(@Param('slug') slug: string): Promise<{ channel: ChannelDto }> {
    const channel = await this.endBroadcast.execute({ slug });
    return { channel: ChannelPresenter.toDto(channel) };
  }

  @Post('viewer-token')
  async viewerToken(@Param('slug') slug: string): Promise<StreamConnectionDto> {
    return this.issueViewerToken.execute({ slug });
  }
}
