'use client';

import { useEffect, useRef, useState } from 'react';
import {
  LiveKitRoom,
  RoomAudioRenderer,
  VideoTrack,
  useLocalParticipant,
  useTracks,
  type TrackReference,
} from '@livekit/components-react';
import '@livekit/components-styles';
import { Copy, Mic, MicOff, MonitorUp, PhoneOff, Radio, Video, VideoOff } from 'lucide-react';
import { Track } from 'livekit-client';
import type {
  StartBroadcastResponseDto,
  StreamSourceType,
  WhipIngressDto,
} from '@streaming/types';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { endBroadcast, startBroadcast } from '@/lib/api';

const SOURCE_OPTIONS: Array<{
  value: StreamSourceType;
  label: string;
  description: string;
}> = [
  {
    value: 'browser',
    label: 'Browser screen share',
    description: 'Demo mode: publish your game window from this browser.',
  },
  {
    value: 'whip',
    label: 'OBS via WHIP',
    description: 'Create a LiveKit Ingress endpoint for OBS or another encoder.',
  },
];

export function BroadcasterStudio({ slug }: { slug: string }) {
  const [session, setSession] = useState<StartBroadcastResponseDto | null>(null);
  const [sourceType, setSourceType] = useState<StreamSourceType>('browser');
  const [isStarting, setIsStarting] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGoLive(): Promise<void> {
    setError(null);
    setIsStarting(true);
    try {
      const newSession = await startBroadcast(slug, sourceType);
      setSession(newSession);
    } catch {
      setError(
        sourceType === 'whip'
          ? 'Could not create the WHIP ingress. Check that LiveKit and Ingress are running.'
          : 'Could not start the broadcast. Check that LiveKit is running and try again.',
      );
    } finally {
      setIsStarting(false);
    }
  }

  async function handleEndStream(): Promise<void> {
    if (isEnding) return;
    setIsEnding(true);
    try {
      await endBroadcast(slug);
    } catch {
      setError('Could not update the broadcast state on the server.');
    } finally {
      setSession(null);
      setIsEnding(false);
    }
  }

  if (!session) {
    return (
      <div className="flex w-full max-w-5xl flex-col gap-4 rounded-lg border border-border bg-card p-4">
        <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-sm text-zinc-400">
            <MonitorUp className="h-8 w-8" />
            <p>The game feed is the primary stream. Facecam starts off and stays optional.</p>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {SOURCE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setSourceType(option.value)}
              className={cn(
                'rounded-lg border p-3 text-left transition-colors',
                sourceType === option.value
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:bg-accent',
              )}
            >
              <span className="text-sm font-semibold">{option.label}</span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {option.description}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Camera and mic are controlled after the room is live.
          </p>
          <Button onClick={handleGoLive} disabled={isStarting}>
            {isStarting ? 'Starting...' : 'Go Live'}
          </Button>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
    );
  }

  return (
    <LiveKitRoom
      serverUrl={session.connection.serverUrl}
      token={session.connection.token}
      connect
      video={false}
      audio={false}
      screen={session.sourceType === 'browser'}
      onError={() => {
        if (session.sourceType === 'browser') {
          setError('Could not start the game screen share. The stream was ended.');
          void handleEndStream();
        }
      }}
      onDisconnected={() => setSession(null)}
      className="w-full max-w-5xl"
    >
      <RoomAudioRenderer />
      <BrowserScreenShareGuard
        enabled={session.sourceType === 'browser'}
        disabled={isEnding}
        onStopped={handleEndStream}
      />

      <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
        <StudioPreview sourceType={session.sourceType} />
        <div className="absolute left-3 top-3 rounded-md bg-black/70 px-2 py-1 text-xs font-semibold text-white">
          Live
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-3 rounded-lg border border-border bg-card p-3">
        {session.ingress && <WhipIngressPanel ingress={session.ingress} />}
        <StreamControls
          sourceType={session.sourceType}
          isEnding={isEnding}
          onEndStream={handleEndStream}
        />
      </div>
    </LiveKitRoom>
  );
}

function StudioPreview({ sourceType }: { sourceType: StreamSourceType }) {
  const screenTracks = useTracks([Track.Source.ScreenShare]);
  const cameraTracks = useTracks([Track.Source.Camera]);
  const gameTrack =
    screenTracks.find(
      (track) => isPlayableVideoTrack(track) && track.participant.identity.startsWith('game-'),
    ) ?? screenTracks.find((track) => isPlayableVideoTrack(track));
  const facecamTrack = cameraTracks.find(
    (track) => track.participant.isLocal && isPlayableVideoTrack(track),
  );

  return (
    <>
      {gameTrack ? (
        <VideoTrack trackRef={gameTrack} className="h-full w-full object-contain" />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-sm text-zinc-400">
          <MonitorUp className="h-8 w-8" />
          <p>
            {sourceType === 'browser'
              ? 'Choose a screen or app window to start the game feed.'
              : 'Waiting for OBS to publish the WHIP game feed.'}
          </p>
        </div>
      )}

      {facecamTrack && (
        <div className="absolute bottom-3 right-3 aspect-video w-40 overflow-hidden rounded-md border border-white/20 bg-zinc-950 shadow-lg sm:w-56">
          <VideoTrack trackRef={facecamTrack} className="h-full w-full object-cover" />
        </div>
      )}
    </>
  );
}

function StreamControls({
  sourceType,
  isEnding,
  onEndStream,
}: {
  sourceType: StreamSourceType;
  isEnding: boolean;
  onEndStream: () => Promise<void>;
}) {
  const { isCameraEnabled, isMicrophoneEnabled, isScreenShareEnabled, localParticipant } =
    useLocalParticipant();
  const [pendingControl, setPendingControl] = useState<'camera' | 'mic' | null>(null);
  const [deviceError, setDeviceError] = useState<string | null>(null);

  async function toggleCamera(): Promise<void> {
    setDeviceError(null);
    setPendingControl('camera');
    try {
      await localParticipant.setCameraEnabled(!isCameraEnabled);
    } catch {
      setDeviceError('Could not toggle the facecam. Check browser camera permissions.');
    } finally {
      setPendingControl(null);
    }
  }

  async function toggleMicrophone(): Promise<void> {
    setDeviceError(null);
    setPendingControl('mic');
    try {
      await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
    } catch {
      setDeviceError('Could not toggle the mic. Check browser microphone permissions.');
    } finally {
      setPendingControl(null);
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={isCameraEnabled ? 'secondary' : 'outline'}
            onClick={toggleCamera}
            disabled={pendingControl !== null || isEnding}
          >
            {isCameraEnabled ? <VideoOff className="h-4 w-4" /> : <Video className="h-4 w-4" />}
            {isCameraEnabled ? 'Facecam Off' : 'Facecam On'}
          </Button>
          <Button
            type="button"
            variant={isMicrophoneEnabled ? 'secondary' : 'outline'}
            onClick={toggleMicrophone}
            disabled={pendingControl !== null || isEnding}
          >
            {isMicrophoneEnabled ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {isMicrophoneEnabled ? 'Mic Off' : 'Mic On'}
          </Button>
        </div>
        {sourceType === 'browser' && !isScreenShareEnabled && (
          <p className="mt-2 text-xs text-amber-500">
            Game screen share is not active. The stream ends automatically if an active game share
            is stopped.
          </p>
        )}
        {deviceError && <p className="mt-2 text-xs text-destructive">{deviceError}</p>}
      </div>

      <Button type="button" variant="destructive" onClick={onEndStream} disabled={isEnding}>
        <PhoneOff className="h-4 w-4" />
        {isEnding ? 'Ending...' : 'End Stream'}
      </Button>
    </div>
  );
}

function WhipIngressPanel({ ingress }: { ingress: WhipIngressDto }) {
  return (
    <div className="grid gap-2 border-b border-border pb-3 text-sm md:grid-cols-[1fr_auto] md:items-center">
      <div>
        <div className="flex items-center gap-2 font-semibold">
          <Radio className="h-4 w-4 text-primary" />
          OBS WHIP endpoint ready
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          Use the URL as the server and the stream key as the bearer token/stream key in OBS.
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 md:min-w-96">
        <IngressValue label="URL" value={ingress.url} />
        <IngressValue label="Key" value={ingress.streamKey} secret />
      </div>
    </div>
  );
}

function IngressValue({
  label,
  value,
  secret = false,
}: {
  label: string;
  value: string;
  secret?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function copyValue(): Promise<void> {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="min-w-0 rounded-md border border-border bg-background px-2 py-1.5">
      <div className="mb-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>{label}</span>
        <Button type="button" size="sm" variant="ghost" onClick={copyValue} className="h-6 px-2">
          <Copy className="h-3 w-3" />
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
      <p className="truncate font-mono text-xs">{secret ? maskSecret(value) : value}</p>
    </div>
  );
}

function BrowserScreenShareGuard({
  enabled,
  disabled,
  onStopped,
}: {
  enabled: boolean;
  disabled: boolean;
  onStopped: () => Promise<void>;
}) {
  const { isScreenShareEnabled } = useLocalParticipant();
  const hasShared = useRef(false);
  const hasHandledStop = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    if (isScreenShareEnabled) {
      hasShared.current = true;
      hasHandledStop.current = false;
      return;
    }

    if (hasShared.current && !disabled && !hasHandledStop.current) {
      hasHandledStop.current = true;
      void onStopped();
    }
  }, [disabled, enabled, isScreenShareEnabled, onStopped]);

  return null;
}

function isPlayableVideoTrack(trackRef: TrackReference): boolean {
  return Boolean(trackRef.publication.track) && !trackRef.publication.isMuted;
}

function maskSecret(value: string): string {
  if (value.length <= 8) return value;
  return `${value.slice(0, 4)}...${value.slice(-4)}`;
}
