export type VideoProvider = 'youtube' | 'gdrive' | 'vimeo' | 'loom' | 'direct' | 'invalid';

export interface ParsedVideoSource {
  provider: VideoProvider;
  embedUrl: string | null;
  directUrl: string | null;
  providerLabel: string;
}

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const DRIVE_ID_RE = /^[a-zA-Z0-9_-]{10,60}$/;
const VIMEO_ID_RE = /^\d{5,15}$/;
const LOOM_ID_RE = /^[a-zA-Z0-9]{16,40}$/;

export function parseVideoSource(rawUrl?: string | null): ParsedVideoSource {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { provider: 'invalid', embedUrl: null, directUrl: null, providerLabel: 'No Video' };
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { provider: 'invalid', embedUrl: null, directUrl: null, providerLabel: 'No Video' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { provider: 'invalid', embedUrl: null, directUrl: null, providerLabel: 'Invalid URL' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { provider: 'invalid', embedUrl: null, directUrl: null, providerLabel: 'Blocked Protocol' };
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');

  // 1. YouTube (youtube.com/watch?v=, youtu.be/, shorts/, embed/)
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com' || host === 'youtu.be') {
    let videoId: string | null = null;
    if (host === 'youtu.be') {
      videoId = parsed.pathname.split('/').filter(Boolean)[0] || null;
    } else if (parsed.pathname.startsWith('/embed/') || parsed.pathname.startsWith('/shorts/') || parsed.pathname.startsWith('/live/')) {
      videoId = parsed.pathname.split('/').filter(Boolean)[1] || null;
    } else {
      videoId = parsed.searchParams.get('v');
    }

    if (videoId && YOUTUBE_ID_RE.test(videoId)) {
      return {
        provider: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`,
        directUrl: null,
        providerLabel: 'YouTube Player',
      };
    }
  }

  // 2. Google Drive (/file/d/<id>/view or ?id=<id>)
  if (host === 'drive.google.com') {
    const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    const idParam = parsed.searchParams.get('id');
    const driveId = fileMatch?.[1] || idParam;
    if (driveId && DRIVE_ID_RE.test(driveId)) {
      return {
        provider: 'gdrive',
        embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
        directUrl: null,
        providerLabel: 'Google Drive Stream',
      };
    }
  }

  // 3. Vimeo (vimeo.com/<id> or player.vimeo.com/video/<id>)
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const segments = parsed.pathname.split('/').filter(Boolean);
    const candidate = segments[segments[0] === 'video' ? 1 : 0];
    if (candidate && VIMEO_ID_RE.test(candidate)) {
      return {
        provider: 'vimeo',
        embedUrl: `https://player.vimeo.com/video/${candidate}`,
        directUrl: null,
        providerLabel: 'Vimeo HD Player',
      };
    }
  }

  // 4. Loom (loom.com/share/<id> or loom.com/embed/<id>)
  if (host === 'loom.com') {
    const segments = parsed.pathname.split('/').filter(Boolean);
    const candidate = segments[1];
    if ((segments[0] === 'share' || segments[0] === 'embed') && candidate && LOOM_ID_RE.test(candidate)) {
      return {
        provider: 'loom',
        embedUrl: `https://www.loom.com/embed/${candidate}`,
        directUrl: null,
        providerLabel: 'Loom Player',
      };
    }
  }

  // 5. Direct video URL (.mp4, .webm, .ogg, CDN stream)
  return {
    provider: 'direct',
    embedUrl: null,
    directUrl: trimmed,
    providerLabel: 'Direct Cloud Video',
  };
}
