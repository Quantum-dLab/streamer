import { ChannelSlugTakenError, InvalidChannelSlugError } from '../../domain/channel.errors';
import { InMemoryChannelRepository } from '../test-utils/in-memory-channel.repository';
import { makeChannel } from '../test-utils/make-channel';
import { CreateChannelUseCase } from './create-channel.use-case';

describe('CreateChannelUseCase', () => {
  it('creates a channel with sensible defaults', async () => {
    const repo = new InMemoryChannelRepository();
    const useCase = new CreateChannelUseCase(repo);

    const channel = await useCase.execute({
      slug: 'NewChannel',
      title: '  New Channel  ',
      ownerId: 'owner-1',
    });

    expect(channel.slug).toBe('newchannel');
    expect(channel.title).toBe('New Channel');
    expect(channel.deliveryMode).toBe('webrtc');
    expect(channel.isLive).toBe(false);
    expect(await repo.existsBySlug('newchannel')).toBe(true);
  });

  it('throws ChannelSlugTakenError when the slug already exists', async () => {
    const repo = new InMemoryChannelRepository();
    await repo.create(makeChannel({ slug: 'taken' }));

    const useCase = new CreateChannelUseCase(repo);

    await expect(
      useCase.execute({ slug: 'taken', title: 'Whatever', ownerId: 'owner-1' }),
    ).rejects.toThrow(ChannelSlugTakenError);
  });

  it('throws InvalidChannelSlugError for malformed slugs', async () => {
    const repo = new InMemoryChannelRepository();
    const useCase = new CreateChannelUseCase(repo);

    await expect(
      useCase.execute({ slug: 'a', title: 'Too short slug', ownerId: 'owner-1' }),
    ).rejects.toThrow(InvalidChannelSlugError);
  });
});
