import { siteMediaUrl } from '../services/site/media';
import { youtubeId } from './youtube';

/**
 * Lien vidéo d'une diapositive du carrousel, quelle que soit sa provenance.
 *
 * - youtube    : lecteur YouTube piloté (pause, son, durée), plein cadre ;
 * - file       : fichier vidéo (téléversé ou lien direct .mp4/.webm), plein cadre ;
 * - background : Vimeo ou Dailymotion, lus en fond plein cadre, sans commandes ;
 * - post       : publication Facebook, Instagram ou TikTok, affichée dans un
 *                cadre par-dessus la photo : ces réseaux n'autorisent pas une
 *                lecture en fond d'écran, sans leur habillage.
 */
export type VideoSource =
  | { kind: 'youtube'; provider: 'YouTube'; id: string; url: string }
  | { kind: 'file'; provider: 'Vidéo'; src: string; url: string }
  | { kind: 'background'; provider: 'Vimeo' | 'Dailymotion'; src: string; url: string }
  | { kind: 'post'; provider: 'Facebook' | 'Instagram' | 'TikTok'; src: string; url: string };

const VIDEO_FILE = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;

const toUrl = (value: string): URL | null => {
  try {
    return new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return null;
  }
};

export const parseVideo = (input: string | undefined | null): VideoSource | null => {
  const value = input?.trim();
  if (!value) return null;

  const id = youtubeId(value);
  if (id) return { kind: 'youtube', provider: 'YouTube', id, url: `https://www.youtube.com/watch?v=${id}` };

  // Fichier téléversé sur l'API (/media/videos/…, /uploads/….mp4) ou lien direct.
  if (value.startsWith('/media/videos/') || VIDEO_FILE.test(value.split('#')[0])) {
    const src = siteMediaUrl(value);
    return { kind: 'file', provider: 'Vidéo', src, url: src };
  }

  const url = toUrl(value);
  if (!url) return null;
  const host = url.hostname.replace(/^(www|m|web|mobile)\./, '');
  const segments = url.pathname.split('/').filter(Boolean);

  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const index = segments.findIndex((segment) => /^\d+$/.test(segment));
    if (index === -1) return null;
    const hash = segments[index + 1] && /^[0-9a-f]+$/i.test(segments[index + 1]) ? `&h=${segments[index + 1]}` : '';
    return {
      kind: 'background',
      provider: 'Vimeo',
      src: `https://player.vimeo.com/video/${segments[index]}?background=1&autoplay=1&muted=1&loop=1${hash}`,
      url: value,
    };
  }

  if (host === 'dailymotion.com' || host === 'dai.ly') {
    const index = segments.indexOf('video');
    const raw = host === 'dai.ly' ? segments[0] : index === -1 ? undefined : segments[index + 1];
    const videoId = raw?.split('_')[0];
    if (!videoId) return null;
    return {
      kind: 'background',
      provider: 'Dailymotion',
      src: `https://www.dailymotion.com/embed/video/${videoId}?autoplay=1&mute=1&controls=0&queue-enable=false&ui-start-screen-info=0`,
      url: value,
    };
  }

  if (host === 'instagram.com' || host === 'instagr.am') {
    const index = segments.findIndex((segment) => ['p', 'reel', 'reels', 'tv'].includes(segment));
    const code = index === -1 ? undefined : segments[index + 1];
    if (!code) return null;
    return {
      kind: 'post',
      provider: 'Instagram',
      src: `https://www.instagram.com/p/${code}/embed/`,
      url: `https://www.instagram.com/p/${code}/`,
    };
  }

  if (host === 'facebook.com' || host === 'fb.watch' || host === 'fb.com') {
    const href = encodeURIComponent(value.startsWith('http') ? value : `https://${value}`);
    const isVideo =
      host === 'fb.watch' || /\/(videos|reel|watch)\b/.test(url.pathname) || url.searchParams.has('v');
    return {
      kind: 'post',
      provider: 'Facebook',
      src: isVideo
        ? `https://www.facebook.com/plugins/video.php?href=${href}&show_text=false&autoplay=true&mute=true&width=500`
        : `https://www.facebook.com/plugins/post.php?href=${href}&show_text=true&width=500`,
      url: value,
    };
  }

  if (host === 'tiktok.com') {
    const index = segments.indexOf('video');
    const videoId = index === -1 ? undefined : segments[index + 1];
    if (!videoId || !/^\d+$/.test(videoId)) return null;
    return {
      kind: 'post',
      provider: 'TikTok',
      src: `https://www.tiktok.com/player/v1/${videoId}?autoplay=1&muted=1&loop=1&rel=0&description=0&music_info=0`,
      url: value,
    };
  }

  return null;
};

/** Les vidéos dont on maîtrise la lecture : pause, son, durée, fin. */
export const isControllable = (source: VideoSource | null): boolean =>
  source?.kind === 'youtube' || source?.kind === 'file';
