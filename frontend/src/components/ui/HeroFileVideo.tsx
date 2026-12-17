import React, { useEffect, useRef } from 'react';

interface HeroFileVideoProps {
  src: string;
  playing: boolean;
  muted: boolean;
  loop?: boolean;
  onTime?: (current: number, duration: number) => void;
  onEnded?: () => void;
  onUnavailable?: () => void;
}

/** Fichier vidéo (MP4, WebM…) en fond du carrousel, piloté comme HeroVideo. */
const HeroFileVideo: React.FC<HeroFileVideoProps> = ({
  src,
  playing,
  muted,
  loop,
  onTime,
  onEnded,
  onUnavailable,
}) => {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = muted;
    // Un navigateur peut refuser la lecture automatique : la photo reste
    // alors visible derrière, rien à faire de plus.
    if (playing) video.play().catch(() => undefined);
    else video.pause();
  }, [playing, muted, src]);

  return (
    <video
      ref={ref}
      src={src}
      autoPlay
      muted
      playsInline
      loop={loop}
      preload="auto"
      onTimeUpdate={(event) => onTime?.(event.currentTarget.currentTime, event.currentTarget.duration)}
      onEnded={onEnded}
      onError={onUnavailable}
      className="pointer-events-none absolute inset-0 h-full w-full object-cover"
    />
  );
};

export default HeroFileVideo;
