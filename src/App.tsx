import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AboutView } from './components/AboutView';
import { AdminPanel } from './components/AdminPanel';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { LinkHubView } from './components/LinkHubView';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PublicationDetail } from './components/PublicationDetail';
import { PublicationFeed } from './components/PublicationFeed';
import {
  fetchActiveLinkHub,
  fetchPublishedPublications,
} from './lib/dataService';
import { parseCurrentRoute, type AppRoute } from './lib/routing';
import { applyDefaultSeo } from './lib/seoClient';
import { getStoredTheme, setStoredTheme, type ThemeMode } from './lib/storage';
import { formatSupabaseError } from './lib/supabase';
import type {
  FilterCategory,
  LinkHubItem,
  Publication,
} from './types/database';

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseCurrentRoute());
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme());
  const [showLoadingScreen, setShowLoadingScreen] = useState(true);

  const [publications, setPublications] = useState<Publication[]>([]);
  const [pubsLoading, setPubsLoading] = useState(true);
  const [pubsError, setPubsError] = useState<string | null>(null);

  const [linkHubItems, setLinkHubItems] = useState<LinkHubItem[]>([]);
  const [linksLoading, setLinksLoading] = useState(true);
  const [linksError, setLinksError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  // Initial 3-second minimalist loading screen
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowLoadingScreen(false);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, []);

  // Sync theme class on <html> and browser theme-color meta tag
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#0B0D0F' : '#F8FAFC');
    }
    setStoredTheme(theme);
  }, [theme]);

  // Listen to browser navigation (popstate)
  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseCurrentRoute());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (route.view !== 'detail') {
      applyDefaultSeo(route.view);
    }
  }, [route.view]);

  const loadPublications = useCallback(async () => {
    setPubsLoading(true);
    setPubsError(null);
    try {
      const data = await fetchPublishedPublications();
      setPublications(data);
    } catch (err) {
      setPubsError(formatSupabaseError(err));
    } finally {
      setPubsLoading(false);
    }
  }, []);

  const loadLinks = useCallback(async () => {
    setLinksLoading(true);
    setLinksError(null);
    try {
      const data = await fetchActiveLinkHub();
      setLinkHubItems(data);
    } catch (err) {
      setLinksError(formatSupabaseError(err));
    } finally {
      setLinksLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublications();
    loadLinks();
  }, [loadPublications, loadLinks]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleResetHome = () => {
    setSelectedCategory('Semua');
    setSearchQuery('');
  };

  const handleUpdateLocalCounts = (
    id: string,
    fields: Partial<Pick<Publication, 'views' | 'likes'>>
  ) => {
    setPublications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...fields } : item))
    );
  };

  const handlePublicDataChanged = () => {
    loadPublications();
    loadLinks();
  };

  const loadingLabel =
    route.view === 'link-hub'
      ? 'Memuat LinkHub'
      : route.view === 'detail'
        ? 'Memuat Konten'
        : route.view === 'about'
          ? 'Memuat Tentang'
          : route.view === 'publications'
            ? 'Memuat Arsip'
            : 'Memuat Beranda';

  const pageKey =
    route.view === 'detail' ? `detail-${route.slug}` : route.view;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {showLoadingScreen && <LoadingScreen label={loadingLabel} />}
      </AnimatePresence>

      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#111418] dark:bg-[#0B0D0F] dark:text-[#F1F3F5] transition-colors duration-200">
        <Navbar
          currentView={route.view}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onResetHome={handleResetHome}
        />

        <div className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={pageKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              {route.view === 'home' && (
                <HomeView
                  publications={publications}
                  loading={pubsLoading}
                  errorMsg={pubsError}
                  onRetry={loadPublications}
                  onResetFilters={handleResetHome}
                />
              )}

              {route.view === 'publications' && (
                <PublicationFeed
                  publications={publications}
                  loading={pubsLoading}
                  errorMsg={pubsError}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onRetry={loadPublications}
                />
              )}

              {route.view === 'about' && <AboutView />}

              {route.view === 'detail' && (
                <PublicationDetail
                  slug={route.slug}
                  publications={publications}
                  loading={pubsLoading}
                  errorMsg={pubsError}
                  onRetry={loadPublications}
                  onUpdateLocalCounts={handleUpdateLocalCounts}
                  onResetHome={handleResetHome}
                  onSelectCategory={setSelectedCategory}
                />
              )}

              {route.view === 'link-hub' && (
                <LinkHubView
                  links={linkHubItems}
                  loading={linksLoading}
                  errorMsg={linksError}
                  onRetry={loadLinks}
                />
              )}

              {route.view === 'admin' && (
                <AdminPanel onPublicDataChanged={handlePublicDataChanged} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <Footer onResetHome={handleResetHome} />
      </div>

      <OfflineIndicator />
    </MotionConfig>
  );
}
