export interface ChatMessageDto {
  id: string;
  channelSlug: string;
  userId: string;
  username: string;
  body: string;
  createdAt: string;
}

export interface ChatErrorDto {
  message: string;
}

export interface ViewerCountDto {
  channelSlug: string;
  count: number;
}

/** Events emitted by the server (ChatGateway) to connected clients. */
export interface ServerToClientEvents {
  'chat:message': (message: ChatMessageDto) => void;
  'chat:history': (messages: ChatMessageDto[]) => void;
  'chat:viewerCount': (payload: ViewerCountDto) => void;
  'chat:error': (payload: ChatErrorDto) => void;
}

/** Events emitted by clients to the server. */
export interface ClientToServerEvents {
  'chat:join': (payload: { channelSlug: string }) => void;
  'chat:leave': (payload: { channelSlug: string }) => void;
  'chat:send': (payload: { channelSlug: string; body: string }) => void;
}

export const CHAT_MESSAGE_MAX_LENGTH = 500;
export const CHAT_HISTORY_LIMIT = 200;
