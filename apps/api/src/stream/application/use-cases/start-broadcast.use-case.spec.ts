import { InMemoryChannelRepository } from '../../../channel/application/test-utils/in-memory-channel.repository';
import { makeChannel } from '../../../channel/application/test-utils/make-channel';
import { ChannelNotFoundError } from '../../../channel/domain/channel.errors';
import { FakeStreamIngressService } from '../test-utils/fake-stream-ingress.service';
import { FakeStreamTokenService } from '../test-utils/fake-stream-token.service';
import { StartBroadcastUseCase } from './start-broadcast.use-case';

describe('StartBroadcastUseCase', () => {
  function setup() {
    const channels = new InMemoryChannelRepository();
    const tokens = new FakeStreamTokenService();
    const ingress = new FakeStreamIngressService();
    const useCase = new StartBroadcastUseCase(channels, tokens, ingress);
    return { channels, tokens, ingress, useCase };
  }

  it('flips the channel live, records the LiveKit room, and issues a publish token', async () => {
    const { channels, tokens, ingress, useCase } = setup();
    const channel = makeChannel({ slug: 'demo', isLive: false });
    await channels.create(channel);

    const { channel: updated, connection, sourceType } = await useCase.execute({ slug: 'demo' });

    expect(updated.isLive).toBe(true);
    expect(updated.liveKitRoom).toBe('channel-demo');
    expect(connection.room).toBe('channel-demo');
    expect(connection.serverUrl).toBe('ws://localhost:7880');
    expect(sourceType).toBe('browser');

    const persisted = await channels.findBySlug('demo');
    expect(persisted?.isLive).toBe(true);
    expect(persisted?.liveKitRoom).toBe('channel-demo');

    expect(tokens.requests).toEqual([
      {
        room: 'channel-demo',
        identity: 'host',
        name: channel.title,
        canPublish: true,
        canSubscribe: true,
      },
    ]);
    expect(ingress.requests).toEqual([]);
  });

  it('provisions a WHIP ingress for OBS when requested', async () => {
    const { channels, ingress, useCase } = setup();
    const channel = makeChannel({ slug: 'demo', title: 'Demo Channel', isLive: false });
    await channels.create(channel);

    const result = await useCase.execute({ slug: 'demo', sourceType: 'whip' });

    expect(result.sourceType).toBe('whip');
    expect(result.ingress).toEqual({
      ingressId: 'fake-ingress-for-channel-demo',
      url: 'http://localhost:8080/whip',
      streamKey: 'fake-stream-key-for-demo',
      room: 'channel-demo',
      participantIdentity: 'game-demo',
    });
    expect(ingress.requests).toEqual([
      {
        room: 'channel-demo',
        channelSlug: 'demo',
        channelTitle: 'Demo Channel',
      },
    ]);
  });

  it('throws ChannelNotFoundError when the channel does not exist', async () => {
    const { useCase } = setup();
    await expect(useCase.execute({ slug: 'missing' })).rejects.toThrow(ChannelNotFoundError);
  });
});
