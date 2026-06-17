'use client';

import { useEffect, useState } from 'react';
import {
  LiveKitRoom,
  RoomAudioRenderer,
  VideoTrack,
  useTracks,
  type TrackReference,
} from '@livekit/components-react';
import '@livekit/components-styles';
import { MonitorUp } from 'lucide-react';
import { Track } from 'livekit-client';
import type { StreamConnectionDto } from '@streaming/types';
import { getViewerToken } from '@/lib/api';

const POLL_INTERVAL_MS = 5000;

export function LiveStreamPlayer({
  slug,
  initialIsLive,
}: {
  slug: string;
  initialIsLive: boolean;
}) {
  const [connection, setConnection] = useState<StreamConnectionDto | null>(null);
  const [offline, setOffline] = useState(!initialIsLive);
  const [reconnectKey, setReconnectKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function poll(): Promise<void> {
      const token = await getViewerToken(slug);
      if (cancelled) return;

      if (token) {
        setConnection(token);
        setOffline(false);
      } else {
        setConnection(null);
        setOffline(true);
        timer = setTimeout(poll, POLL_INTERVAL_MS);
      }
    }

    void poll();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [slug, reconnectKey]);

  if (offline || !connection) {
    return (
      <div className="flex aspect-video w-full items-center justify-center bg-black text-sm text-zinc-400">
        This channel is offline.
      </div>
    );
  }

  return (
    <LiveKitRoom
      serverUrl={connection.serverUrl}
      token={connection.token}
      connect
      video={false}
      audio={false}
      onDisconnected={() => {
        setConnection(null);
        setOffline(true);
        setReconnectKey((key) => key + 1);
      }}
      className="relative flex aspect-video w-full items-center justify-center bg-black"
    >
      <RoomAudioRenderer />
      <BroadcastVideo />
    </LiveKitRoom>
  );
}

function BroadcastVideo() {
  const screenTracks = useTracks([Track.Source.ScreenShare]);
  const cameraTracks = useTracks([Track.Source.Camera]);
  const gameTrack =
    screenTracks.find(
      (track) => isPlayableVideoTrack(track) && track.participant.identity.startsWith('game-'),
    ) ?? screenTracks.find((track) => isPlayableVideoTrack(track));
  const facecamTrack = cameraTracks.find(
    (track) => track.participant.identity === 'host' && isPlayableVideoTrack(track),
  );

  if (!gameTrack) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-sm text-zinc-400">
        <MonitorUp className="h-8 w-8" />
        <p>Waiting for the game feed...</p>
      </div>
    );
  }

  return (
    <>
      <VideoTrack trackRef={gameTrack} className="h-full w-full object-contain" />
      {facecamTrack && (
        <div className="absolute bottom-3 right-3 aspect-video w-40 overflow-hidden rounded-md border border-white/20 bg-zinc-950 shadow-lg sm:w-56">
          <VideoTrack trackRef={facecamTrack} className="h-full w-full object-cover" />
        </div>
      )}
    </>
  );
}

function isPlayableVideoTrack(trackRef: TrackReference): boolean {
  return Boolean(trackRef.publication.track) && !trackRef.publication.isMuted;
}
