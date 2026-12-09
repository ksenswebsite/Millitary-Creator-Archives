const THEME_KEY = 'mc_theme';
const LIKED_KEY = 'mc_liked_posts';
const VIEWED_KEY = 'mc_viewed_posts';

export type ThemeMode = 'dark' | 'light';

export function getStoredTheme(): ThemeMode {
  try {
    const val = localStorage.getItem(THEME_KEY);
    return val === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function setStoredTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage quota errors
  }
}

export function getLikedPostIds(): Set<string> {
  try {
    const raw = localStorage.getItem(LIKED_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((item): item is string => typeof item === 'string'));
    }
    return new Set();
  } catch {
    return new Set();
  }
}

export function setPostLikedState(postId: string, liked: boolean): void {
  try {
    const current = getLikedPostIds();
    if (liked) {
      current.add(postId);
    } else {
      current.delete(postId);
    }
    localStorage.setItem(LIKED_KEY, JSON.stringify(Array.from(current)));
  } catch {
    // Ignore storage errors
  }
}

export function hasViewedPostInSession(postId: string): boolean {
  try {
    const raw = sessionStorage.getItem(VIEWED_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.includes(postId);
  } catch {
    return false;
  }
}

export function markPostViewedInSession(postId: string): void {
  try {
    const raw = sessionStorage.getItem(VIEWED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(parsed) ? parsed : [];
    if (!list.includes(postId)) {
      list.push(postId);
      sessionStorage.setItem(VIEWED_KEY, JSON.stringify(list));
    }
  } catch {
    // Ignore storage errors
  }
}
