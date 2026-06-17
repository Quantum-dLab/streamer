import { InMemoryChannelRepository } from '../../../channel/application/test-utils/in-memory-channel.repository';
import { makeChannel } from '../../../channel/application/test-utils/make-channel';
import { ChannelNotFoundError, ChannelNotLiveError } from '../../../channel/domain/channel.errors';
import { EndBroadcastUseCase } from './end-broadcast.use-case';

describe('EndBroadcastUseCase', () => {
  function setup() {
    const channels = new InMemoryChannelRepository();
    const useCase = new EndBroadcastUseCase(channels);
    return { channels, useCase };
  }

  it('flips a live channel back to offline and resets the viewer count', async () => {
    const { channels, useCase } = setup();
    const channel = makeChannel({
      slug: 'demo',
      isLive: true,
      liveKitRoom: 'channel-demo',
      viewerCount: 42,
    });
    await channels.create(channel);

    const updated = await useCase.execute({ slug: 'demo' });

    expect(updated.isLive).toBe(false);
    expect(updated.viewerCount).toBe(0);

    const persisted = await channels.findBySlug('demo');
    expect(persisted?.isLive).toBe(false);
  });

  it('throws ChannelNotFoundError when the channel does not exist', async () => {
    const { useCase } = setup();
    await expect(useCase.execute({ slug: 'missing' })).rejects.toThrow(ChannelNotFoundError);
  });

  it('throws ChannelNotLiveError when the channel is already offline', async () => {
    const { channels, useCase } = setup();
    await channels.create(makeChannel({ slug: 'demo', isLive: false }));

    await expect(useCase.execute({ slug: 'demo' })).rejects.toThrow(ChannelNotLiveError);
  });
});
