/**
 * Base class for all domain errors. Framework-free (no Nest/HTTP imports) so the
 * domain and application layers stay independent of the transport. Presentation-layer
 * exception filters map `code` to HTTP status codes / WS error payloads.
 */
export abstract class DomainError extends Error {
  abstract readonly code: string;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
