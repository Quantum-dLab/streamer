import { InMemoryChannelRepository } from '../test-utils/in-memory-channel.repository';
import { makeChannel } from '../test-utils/make-channel';
import { ListChannelsUseCase } from './list-channels.use-case';

describe('ListChannelsUseCase', () => {
  it('lists live channels before offline ones', async () => {
    const repo = new InMemoryChannelRepository();
    await repo.create(makeChannel({ slug: 'offline-one', isLive: false }));
    await repo.create(makeChannel({ slug: 'live-one', isLive: true }));

    const useCase = new ListChannelsUseCase(repo);
    const result = await useCase.execute();

    expect(result.map((c) => c.slug)).toEqual(['live-one', 'offline-one']);
  });

  it('filters by search term across title and slug', async () => {
    const repo = new InMemoryChannelRepository();
    await repo.create(makeChannel({ slug: 'starcraft', title: 'StarCraft Ladder' }));
    await repo.create(makeChannel({ slug: 'chess', title: 'Chess Openings' }));

    const useCase = new ListChannelsUseCase(repo);
    const result = await useCase.execute({ search: 'star' });

    expect(result.map((c) => c.slug)).toEqual(['starcraft']);
  });

  it('filters to only live channels when liveOnly is set', async () => {
    const repo = new InMemoryChannelRepository();
    await repo.create(makeChannel({ slug: 'offline-one', isLive: false }));
    await repo.create(makeChannel({ slug: 'live-one', isLive: true }));

    const useCase = new ListChannelsUseCase(repo);
    const result = await useCase.execute({ liveOnly: true });

    expect(result.map((c) => c.slug)).toEqual(['live-one']);
  });

  it('treats a blank search string as no filter', async () => {
    const repo = new InMemoryChannelRepository();
    await repo.create(makeChannel({ slug: 'channel-a' }));
    await repo.create(makeChannel({ slug: 'channel-b' }));

    const useCase = new ListChannelsUseCase(repo);
    const result = await useCase.execute({ search: '   ' });

    expect(result).toHaveLength(2);
  });
});
