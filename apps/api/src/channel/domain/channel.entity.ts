import { InvalidChannelSlugError } from './channel.errors';

export type DeliveryMode = 'webrtc' | 'hls';

export interface ChannelProps {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  deliveryMode: DeliveryMode;
  liveKitRoom: string | null;
  hlsUrl: string | null;
  vodUrl: string | null;
  isLive: boolean;
  viewerCount: number;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$/;

/**
 * The Channel aggregate. Pure domain entity: no Nest/Prisma/LiveKit imports.
 * Adapters (Prisma repository, presenters) translate to/from `ChannelProps`.
 */
export class Channel {
  private constructor(private props: ChannelProps) {}

  static create(props: ChannelProps): Channel {
    if (!SLUG_PATTERN.test(props.slug)) {
      throw new InvalidChannelSlugError(props.slug);
    }
    return new Channel({ ...props });
  }

  static fromPersistence(props: ChannelProps): Channel {
    return new Channel({ ...props });
  }

  get id(): string {
    return this.props.id;
  }

  get slug(): string {
    return this.props.slug;
  }

  get title(): string {
    return this.props.title;
  }

  get description(): string | null {
    return this.props.description;
  }

  get deliveryMode(): DeliveryMode {
    return this.props.deliveryMode;
  }

  get liveKitRoom(): string | null {
    return this.props.liveKitRoom;
  }

  get hlsUrl(): string | null {
    return this.props.hlsUrl;
  }

  get vodUrl(): string | null {
    return this.props.vodUrl;
  }

  get isLive(): boolean {
    return this.props.isLive;
  }

  get viewerCount(): number {
    return this.props.viewerCount;
  }

  get ownerId(): string {
    return this.props.ownerId;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  isOwnedBy(userId: string): boolean {
    return this.ownerId === userId;
  }

  /** "Go Live": flips the channel live and records the LiveKit room it's published to. */
  goLive(room: string): void {
    this.props.isLive = true;
    this.props.liveKitRoom = room;
    this.props.updatedAt = new Date();
  }

  /** "End stream": flips the channel offline, resets the live viewer count. */
  endStream(vodUrl: string | null): void {
    this.props.isLive = false;
    this.props.viewerCount = 0;
    if (vodUrl) {
      this.props.vodUrl = vodUrl;
    }
    this.props.updatedAt = new Date();
  }

  toProps(): Readonly<ChannelProps> {
    return { ...this.props };
  }
}
