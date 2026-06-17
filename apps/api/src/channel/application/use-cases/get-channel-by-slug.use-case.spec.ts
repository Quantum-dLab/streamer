import { ChannelNotFoundError } from '../../domain/channel.errors';
import { InMemoryChannelRepository } from '../test-utils/in-memory-channel.repository';
import { makeChannel } from '../test-utils/make-channel';
import { GetChannelBySlugUseCase } from './get-channel-by-slug.use-case';

describe('GetChannelBySlugUseCase', () => {
  it('returns the channel when it exists', async () => {
    const repo = new InMemoryChannelRepository();
    const channel = makeChannel({ slug: 'demo' });
    await repo.create(channel);

    const useCase = new GetChannelBySlugUseCase(repo);
    const result = await useCase.execute('demo');

    expect(result.slug).toBe('demo');
  });

  it('is case-insensitive and trims whitespace', async () => {
    const repo = new InMemoryChannelRepository();
    await repo.create(makeChannel({ slug: 'demo' }));

    const useCase = new GetChannelBySlugUseCase(repo);
    const result = await useCase.execute('  DEMO  ');

    expect(result.slug).toBe('demo');
  });

  it('throws ChannelNotFoundError when the channel does not exist', async () => {
    const repo = new InMemoryChannelRepository();
    const useCase = new GetChannelBySlugUseCase(repo);

    await expect(useCase.execute('missing')).rejects.toThrow(ChannelNotFoundError);
  });
});
