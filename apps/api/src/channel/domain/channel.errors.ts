import { DomainError } from '../../common/domain/domain-error';

export class ChannelNotFoundError extends DomainError {
  readonly code = 'CHANNEL_NOT_FOUND';

  constructor(slug: string) {
    super(`Channel "${slug}" was not found`);
  }
}

export class ChannelSlugTakenError extends DomainError {
  readonly code = 'CHANNEL_SLUG_TAKEN';

  constructor(slug: string) {
    super(`Channel slug "${slug}" is already taken`);
  }
}

export class InvalidChannelSlugError extends DomainError {
  readonly code = 'INVALID_CHANNEL_SLUG';

  constructor(slug: string) {
    super(
      `"${slug}" is not a valid channel slug (lowercase letters, numbers, hyphens, 3-32 chars)`,
    );
  }
}

/** Thrown when a viewer requests a token for a channel that isn't currently live. */
export class ChannelNotLiveError extends DomainError {
  readonly code = 'CHANNEL_NOT_LIVE';

  constructor(slug: string) {
    super(`Channel "${slug}" is not live`);
  }
}

/** Thrown when someone other than the channel owner tries to control its broadcast. */
export class ChannelOwnershipError extends DomainError {
  readonly code = 'CHANNEL_OWNERSHIP_ERROR';

  constructor(slug: string) {
    super(`You do not own channel "${slug}"`);
  }
}
