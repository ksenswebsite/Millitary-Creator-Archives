import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AdminPanel } from './components/AdminPanel';
import { Footer } from './components/Footer';
import { LinkHubView } from './components/LinkHubView';
import { Navbar } from './components/Navbar';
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

  const [publications, setPublications] = useState<Publication[]>([]);
  const [pubsLoading, setPubsLoading] = useState(true);
  const [pubsError, setPubsError] = useState<string | null>(null);

  const [linkHubItems, setLinkHubItems] = useState<LinkHubItem[]>([]);
  const [linksLoading, setLinksLoading] = useState(true);
  const [linksError, setLinksError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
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

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#121417] dark:bg-[#0B0D0F] dark:text-[#F1F3F5] transition-colors duration-200">
        <Navbar
          currentView={route.view}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onResetHome={handleResetHome}
        />

        <div className="flex-1">
          {route.view === 'home' && (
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

          {route.view === 'detail' && (
            <PublicationDetail
              slug={route.slug}
              publications={publications}
              loading={pubsLoading}
              errorMsg={pubsError}
              onRetry={loadPublications}
              onUpdateLocalCounts={handleUpdateLocalCounts}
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
        </div>

        <Footer
          onResetHome={handleResetHome}
          onSelectCategory={setSelectedCategory}
        />
      </div>
    </MotionConfig>
  );
}
