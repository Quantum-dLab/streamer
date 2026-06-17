import { InMemoryChannelRepository } from '../../../channel/application/test-utils/in-memory-channel.repository';
import { makeChannel } from '../../../channel/application/test-utils/make-channel';
import { ChannelNotFoundError, ChannelNotLiveError } from '../../../channel/domain/channel.errors';
import { FakeStreamTokenService } from '../test-utils/fake-stream-token.service';
import { IssueViewerTokenUseCase } from './issue-viewer-token.use-case';

describe('IssueViewerTokenUseCase', () => {
  function setup() {
    const channels = new InMemoryChannelRepository();
    const tokens = new FakeStreamTokenService();
    const useCase = new IssueViewerTokenUseCase(channels, tokens);
    return { channels, tokens, useCase };
  }

  it('issues a subscribe-only token for the channel room when live', async () => {
    const { channels, tokens, useCase } = setup();
    await channels.create(
      makeChannel({ slug: 'demo', isLive: true, liveKitRoom: 'channel-demo' }),
    );

    const connection = await useCase.execute({ slug: 'demo' });

    expect(connection.room).toBe('channel-demo');
    expect(tokens.requests).toHaveLength(1);
    expect(tokens.requests[0]).toMatchObject({
      room: 'channel-demo',
      canPublish: false,
      canSubscribe: true,
    });
    expect(tokens.requests[0].identity).toMatch(/^viewer-/);
  });

  it('throws ChannelNotFoundError when the channel does not exist', async () => {
    const { useCase } = setup();
    await expect(useCase.execute({ slug: 'missing' })).rejects.toThrow(ChannelNotFoundError);
  });

  it('throws ChannelNotLiveError when the channel is offline', async () => {
    const { channels, useCase } = setup();
    await channels.create(makeChannel({ slug: 'demo', isLive: false }));

    await expect(useCase.execute({ slug: 'demo' })).rejects.toThrow(ChannelNotLiveError);
  });
});
