import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Heart,
  ImagePlus,
  Link2,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  ShieldAlert,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  checkIsAdmin,
  createLinkHubItem,
  createPublication,
  deleteLinkHubItem,
  deletePublication,
  deleteStorageImage,
  fetchAllLinkHubAdmin,
  fetchAllPublicationsAdmin,
  updateLinkHubItem,
  updatePublication,
  uploadPublicationImage,
} from '../lib/dataService';
import { formatCount, formatDateIndonesian } from '../lib/format';
import { buildPublicationPath, navigateTo } from '../lib/routing';
import { formatSupabaseError, supabase } from '../lib/supabase';
import {
  slugify,
  validateImageFile,
  validateLinkHubInput,
  validatePublicationInput,
} from '../lib/validation';
import {
  LINK_HUB_CATEGORIES,
  PUBLICATION_CATEGORIES,
  type LinkHubCategory,
  type LinkHubItem,
  type Publication,
  type PublicationCategory,
} from '../types/database';
import { renderLinkIcon } from './LinkHubView';
import { MarkdownEditor } from './MarkdownEditor';

interface AdminPanelProps {
  onPublicDataChanged: () => void;
}

const LINK_ICON_OPTIONS = [
  { value: 'MessageSquare', label: 'Grup / Chat' },
  { value: 'Send', label: 'Saluran / Telegram' },
  { value: 'Video', label: 'Video / YouTube' },
  { value: 'Globe', label: 'Situs Web' },
  { value: 'Radio', label: 'Siaran / Komunitas' },
  { value: 'Users', label: 'Forum Anggota' },
  { value: 'FileText', label: 'Dokumen / Arsip' },
  { value: 'BookOpen', label: 'Materi Edukasi' },
  { value: 'Shield', label: 'Resmi / Keamanan' },
  { value: 'Compass', label: 'Panduan' },
  { value: 'Link2', label: 'Tautan Umum' },
];

export const AdminPanel: React.FC<AdminPanelProps> = ({ onPublicDataChanged }) => {
  const [authChecking, setAuthChecking] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Login Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownUntil, setCooldownUntil] = useState<number>(0);

  // Admin Workspace State
  const [activeTab, setActiveTab] = useState<'publications' | 'link-hub'>('publications');
  const [publications, setPublications] = useState<Publication[]>([]);
  const [linkHubItems, setLinkHubItems] = useState<LinkHubItem[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Publication Form State
  const [editingPubId, setEditingPubId] = useState<string | null>(null);
  const [pubFormOpen, setPubFormOpen] = useState(false);
  const [pubTitle, setPubTitle] = useState('');
  const [pubSlug, setPubSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [pubCategory, setPubCategory] = useState<PublicationCategory>('Artikel');
  const [pubAuthor, setPubAuthor] = useState('');
  const [pubSummary, setPubSummary] = useState('');
  const [pubContent, setPubContent] = useState('');
  const [pubImageUrl, setPubImageUrl] = useState<string | null>(null);
  const [pubImagePath, setPubImagePath] = useState<string | null>(null);
  const [pubOriginalImagePath, setPubOriginalImagePath] = useState<string | null>(null);
  const [pubImageCaption, setPubImageCaption] = useState('');
  const [pubPublished, setPubPublished] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingPub, setSavingPub] = useState(false);

  // Link Hub Form State
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [linkFormOpen, setLinkFormOpen] = useState(false);
  const [linkTitle, setLinkTitle] = useState('');
  const [linkDesc, setLinkDesc] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkCategory, setLinkCategory] = useState<LinkHubCategory>('Komunitas');
  const [linkIcon, setLinkIcon] = useState('MessageSquare');
  const [linkSortOrder, setLinkSortOrder] = useState(0);
  const [linkActive, setLinkActive] = useState(true);
  const [savingLink, setSavingLink] = useState(false);

  // Delete Confirmation State (no window.confirm)
  const [deleteTarget, setDeleteTarget] = useState<
    | { type: 'publication'; id: string; title: string; imagePath: string | null }
    | { type: 'link'; id: string; title: string }
    | null
  >(null);
  const [deleting, setDeleting] = useState(false);

  const loadAdminData = async () => {
    setDataLoading(true);
    setDataError(null);
    try {
      const [pubs, links] = await Promise.all([
        fetchAllPublicationsAdmin(),
        fetchAllLinkHubAdmin(),
      ]);
      setPublications(pubs);
      setLinkHubItems(links);
    } catch (err) {
      setDataError(formatSupabaseError(err));
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;

    const verifySession = async () => {
      setAuthChecking(true);
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) {
          if (mounted) {
            setUserEmail(null);
            setIsAdmin(false);
          }
          return;
        }
        const session = data.session;
        if (session?.user) {
          const adminVerified = await checkIsAdmin(session.user.id);
          if (mounted) {
            setUserEmail(session.user.email ?? 'Admin');
            setIsAdmin(adminVerified);
            if (adminVerified) {
              loadAdminData();
            }
          }
        } else if (mounted) {
          setUserEmail(null);
          setIsAdmin(false);
        }
      } finally {
        if (mounted) setAuthChecking(false);
      }
    };

    verifySession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!mounted) return;
        if (session?.user) {
          const adminVerified = await checkIsAdmin(session.user.id);
          setUserEmail(session.user.email ?? 'Admin');
          setIsAdmin(adminVerified);
          if (adminVerified) {
            loadAdminData();
          }
        } else {
          setUserEmail(null);
          setIsAdmin(false);
          setPublications([]);
          setLinkHubItems([]);
        }
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = Date.now();
    if (now < cooldownUntil) {
      const secs = Math.ceil((cooldownUntil - now) / 1000);
      setLoginError(`Terlalu banyak percobaan. Tunggu ${secs} detik sebelum mencoba lagi.`);
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setLoginError('Masukkan email dan kata sandi administrator.');
      return;
    }

    setLoginLoading(true);
    setLoginError(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        if (nextAttempts >= 5) {
          setCooldownUntil(Date.now() + 30_000);
          setFailedAttempts(0);
        }

        if (error.status && error.status >= 500) {
          setLoginError(formatSupabaseError(error));
        } else if (error.message?.toLowerCase().includes('fetch')) {
          setLoginError(formatSupabaseError(error));
        } else {
          setLoginError('Email atau kata sandi tidak valid.');
        }
        return;
      }

      if (data.user) {
        const adminVerified = await checkIsAdmin(data.user.id);
        setUserEmail(data.user.email ?? cleanEmail);
        setIsAdmin(adminVerified);
        setPassword('');
        setFailedAttempts(0);
        if (adminVerified) {
          loadAdminData();
        }
      }
    } catch (err) {
      setLoginError(formatSupabaseError(err));
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUserEmail(null);
    setIsAdmin(false);
    setPubFormOpen(false);
    setLinkFormOpen(false);
  };

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  };

  // Publication Form Helpers
  const resetPubForm = () => {
    setEditingPubId(null);
    setPubTitle('');
    setPubSlug('');
    setSlugTouched(false);
    setPubCategory('Artikel');
    setPubAuthor('');
    setPubSummary('');
    setPubContent('');
    setPubImageUrl(null);
    setPubImagePath(null);
    setPubOriginalImagePath(null);
    setPubImageCaption('');
    setPubPublished(true);
    setPubFormOpen(false);
  };

  const openCreatePub = () => {
    resetPubForm();
    setPubFormOpen(true);
  };

  const openEditPub = (pub: Publication) => {
    setEditingPubId(pub.id);
    setPubTitle(pub.title);
    setPubSlug(pub.slug);
    setSlugTouched(true);
    setPubCategory(pub.category);
    setPubAuthor(pub.author);
    setPubSummary(pub.summary);
    setPubContent(pub.content);
    setPubImageUrl(pub.image_url);
    setPubImagePath(pub.image_path);
    setPubOriginalImagePath(pub.image_path);
    setPubImageCaption(pub.image_caption ?? '');
    setPubPublished(pub.is_published);
    setPubFormOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setPubTitle(val);
    if (!slugTouched) {
      setPubSlug(slugify(val));
    }
  };

  const handleImageFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const check = validateImageFile(file);
    if (!check.valid) {
      showNotice('error', check.error || 'Berkas gambar tidak valid.');
      return;
    }

    setUploadingImage(true);
    try {
      const previousTempPath =
        pubImagePath && pubImagePath !== pubOriginalImagePath ? pubImagePath : null;

      const uploaded = await uploadPublicationImage(file);
      setPubImageUrl(uploaded.publicUrl);
      setPubImagePath(uploaded.path);

      if (previousTempPath) {
        await deleteStorageImage(previousTempPath);
      }
      showNotice('success', 'Gambar berhasil diunggah ke penyimpanan.');
    } catch (err) {
      showNotice('error', formatSupabaseError(err));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = async () => {
    if (pubImagePath && pubImagePath !== pubOriginalImagePath) {
      await deleteStorageImage(pubImagePath);
    }
    setPubImageUrl(null);
    setPubImagePath(null);
    setPubImageCaption('');
  };

  const handleSavePublication = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalSlug = slugify(pubSlug || pubTitle);

    const validation = validatePublicationInput({
      title: pubTitle,
      slug: finalSlug,
      summary: pubSummary,
      content: pubContent,
      category: pubCategory,
      author: pubAuthor,
      imageCaption: pubImageCaption,
    });

    if (!validation.valid) {
      showNotice('error', validation.error || 'Periksa kembali isian formulir.');
      return;
    }

    setSavingPub(true);
    try {
      const payload = {
        title: pubTitle.trim(),
        slug: finalSlug,
        summary: pubSummary.trim(),
        content: pubContent.trim(),
        category: pubCategory,
        author: pubAuthor.trim(),
        image_url: pubImageUrl,
        image_path: pubImagePath,
        image_caption: pubImageCaption.trim() || null,
        is_published: pubPublished,
      };

      if (editingPubId) {
        await updatePublication(editingPubId, payload);
        if (pubOriginalImagePath && pubOriginalImagePath !== pubImagePath) {
          await deleteStorageImage(pubOriginalImagePath);
        }
        showNotice('success', 'Publikasi berhasil diperbarui.');
      } else {
        await createPublication(payload);
        showNotice('success', 'Publikasi baru berhasil ditambahkan.');
      }

      resetPubForm();
      await loadAdminData();
      onPublicDataChanged();
    } catch (err) {
      const errObj = err as { code?: string };
      if (errObj?.code === '23505') {
        showNotice('error', 'Slug URL sudah digunakan oleh publikasi lain. Ubah slug agar unik.');
      } else {
        showNotice('error', formatSupabaseError(err));
      }
    } finally {
      setSavingPub(false);
    }
  };

  // Link Hub Form Helpers
  const resetLinkForm = () => {
    setEditingLinkId(null);
    setLinkTitle('');
    setLinkDesc('');
    setLinkUrl('');
    setLinkCategory('Komunitas');
    setLinkIcon('MessageSquare');
    setLinkSortOrder(linkHubItems.length);
    setLinkActive(true);
    setLinkFormOpen(false);
  };

  const openCreateLink = () => {
    resetLinkForm();
    setLinkFormOpen(true);
  };

  const openEditLink = (item: LinkHubItem) => {
    setEditingLinkId(item.id);
    setLinkTitle(item.title);
    setLinkDesc(item.description ?? '');
    setLinkUrl(item.url);
    setLinkCategory(item.category);
    setLinkIcon(item.icon);
    setLinkSortOrder(item.sort_order);
    setLinkActive(item.is_active);
    setLinkFormOpen(true);
  };

  const handleSaveLink = async (e: React.FormEvent) => {
    e.preventDefault();

    const validation = validateLinkHubInput({
      title: linkTitle,
      description: linkDesc,
      url: linkUrl,
      category: linkCategory,
      sortOrder: Number(linkSortOrder),
    });

    if (!validation.valid) {
      showNotice('error', validation.error || 'Periksa kembali isian tautan.');
      return;
    }

    setSavingLink(true);
    try {
      const payload = {
        title: linkTitle.trim(),
        description: linkDesc.trim() || null,
        url: linkUrl.trim(),
        category: linkCategory,
        icon: linkIcon,
        sort_order: Number(linkSortOrder) || 0,
        is_active: linkActive,
      };

      if (editingLinkId) {
        await updateLinkHubItem(editingLinkId, payload);
        showNotice('success', 'Tautan Link Hub berhasil diperbarui.');
      } else {
        await createLinkHubItem(payload);
        showNotice('success', 'Tautan Link Hub berhasil ditambahkan.');
      }

      resetLinkForm();
      await loadAdminData();
      onPublicDataChanged();
    } catch (err) {
      showNotice('error', formatSupabaseError(err));
    } finally {
      setSavingLink(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'publication') {
        await deletePublication(deleteTarget.id, deleteTarget.imagePath);
        showNotice('success', 'Publikasi berhasil dihapus.');
      } else {
        await deleteLinkHubItem(deleteTarget.id);
        showNotice('success', 'Tautan Link Hub berhasil dihapus.');
      }
      setDeleteTarget(null);
      await loadAdminData();
      onPublicDataChanged();
    } catch (err) {
      showNotice('error', formatSupabaseError(err));
    } finally {
      setDeleting(false);
    }
  };

  const totalViews = publications.reduce((sum, p) => sum + p.views, 0);
  const totalLikes = publications.reduce((sum, p) => sum + p.likes, 0);

  if (authChecking) {
    return (
      <main className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-lg border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-8">
          <p className="text-sm text-[#5A6068] dark:text-[#9CA3AF]">
            Memeriksa sesi administrator...
          </p>
        </div>
      </main>
    );
  }

  // Unauthenticated View -> Login Form
  if (!userEmail) {
    return (
      <main className="mx-auto max-w-md px-4 py-12 sm:py-16">
        <section className="rounded-lg border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F] text-[#3F5234] dark:text-[#D4B46A]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif-editorial text-xl sm:text-2xl font-bold text-[#121417] dark:text-[#F8FAFC]">
                Masuk Panel Admin
              </h1>
              <p className="text-xs text-[#5A6068] dark:text-[#9CA3AF]">
                Akses terbatas bagi pengelola resmi Military Creator
              </p>
            </div>
          </div>

          {loginError && (
            <div
              role="alert"
              className="mt-5 rounded-md border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-800 dark:text-red-200 flex items-start gap-2"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-medium text-[#272B30] dark:text-[#D5DBE3] mb-1.5"
              >
                Email Administrator
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@militarycreator.id"
                className="w-full h-11 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F] px-3.5 text-sm text-[#121417] dark:text-[#F1F3F5] focus:outline-none focus:ring-2 focus:ring-[#3F5234] dark:focus:ring-[#D4B46A]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium text-[#272B30] dark:text-[#D5DBE3] mb-1.5"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full h-11 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F] pl-3.5 pr-10 text-sm text-[#121417] dark:text-[#F1F3F5] focus:outline-none focus:ring-2 focus:ring-[#3F5234] dark:focus:ring-[#D4B46A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#5A6068] hover:text-[#121417] dark:text-[#9CA3AF] dark:hover:text-[#F1F3F5] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full h-11 rounded-md bg-[#3F5234] text-white dark:bg-[#D4B46A] dark:text-[#0B0D0F] text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer"
            >
              {loginLoading ? 'Memverifikasi...' : 'Masuk'}
            </button>
          </form>
        </section>
      </main>
    );
  }

  // Signed in but NOT in admin_users table
  if (!isAdmin) {
    return (
      <main className="mx-auto max-w-md px-4 py-14">
        <section className="rounded-lg border border-red-300 dark:border-red-900/60 bg-white dark:bg-[#13171A] p-6 sm:p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-red-600 dark:text-red-400" />
          <h1 className="mt-3 text-lg font-bold text-[#121417] dark:text-[#F8FAFC]">
            Akses Ditolak
          </h1>
          <p className="mt-2 text-sm text-[#5A6068] dark:text-[#9CA3AF]">
            Akun <span className="font-medium text-[#121417] dark:text-[#F1F3F5]">{userEmail}</span> tidak terdaftar sebagai administrator pada sistem ini.
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium border border-[#E2E4E0] dark:border-[#23282E] text-[#121417] dark:text-[#F1F3F5] hover:bg-[#EFEFEA] dark:hover:bg-[#1C2127] transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar</span>
          </button>
        </section>
      </main>
    );
  }

  // Authenticated Admin Dashboard
  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Admin Top Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E2E4E0] dark:border-[#23282E] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#3F5234] dark:text-[#D4B46A]">
            Panel Pengelola
          </p>
          <h1 className="mt-1 font-serif-editorial text-2xl sm:text-3xl font-bold text-[#121417] dark:text-[#F8FAFC]">
            Manajemen Arsip &amp; Link Hub
          </h1>
          <p className="mt-1 text-xs text-[#5A6068] dark:text-[#9CA3AF]">
            Masuk sebagai {userEmail}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadAdminData}
            disabled={dataLoading}
            className="inline-flex h-10 items-center gap-2 px-3.5 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] text-xs font-medium text-[#121417] dark:text-[#F1F3F5] hover:bg-[#EFEFEA] dark:hover:bg-[#1C2127] transition-colors cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
            <span>Muat Ulang</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-10 items-center gap-2 px-3.5 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] text-xs font-medium text-[#121417] dark:text-[#F1F3F5] hover:bg-[#EFEFEA] dark:hover:bg-[#1C2127] transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </section>

      {/* Notice Banner */}
      {notice && (
        <div
          role="status"
          className={`mt-5 rounded-md border px-4 py-3 text-xs sm:text-sm flex items-center justify-between gap-3 ${
            notice.type === 'success'
              ? 'border-[#3F5234]/40 bg-[#3F5234]/10 text-[#2E3D26] dark:border-[#D4B46A]/40 dark:bg-[#D4B46A]/10 dark:text-[#D4B46A]'
              : 'border-red-300 bg-red-50 text-red-900 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <span>{notice.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Tutup notifikasi"
            className="p-1 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Database Error State */}
      {dataError && (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-5 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0" />
            <p className="text-sm font-semibold text-red-900 dark:text-red-200">
              {dataError}
            </p>
          </div>
          <button
            type="button"
            onClick={loadAdminData}
            className="px-3.5 py-2 rounded-md bg-red-700 text-white text-xs font-medium hover:bg-red-800 cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Summary Metrics Strip */}
      <section className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-lg border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-4">
          <p className="text-xs text-[#5A6068] dark:text-[#9CA3AF]">Total Publikasi</p>
          <p className="mt-1.5 text-2xl font-bold text-[#121417] dark:text-[#F8FAFC] tabular-nums">
            {formatCount(publications.length)}
          </p>
        </div>
        <div className="rounded-lg border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-4">
          <p className="text-xs text-[#5A6068] dark:text-[#9CA3AF]">Total Dilihat</p>
          <p className="mt-1.5 text-2xl font-bold text-[#121417] dark:text-[#F8FAFC] tabular-nums">
            {formatCount(totalViews)}
          </p>
        </div>
        <div className="rounded-lg border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-4">
          <p className="text-xs text-[#5A6068] dark:text-[#9CA3AF]">Total Suka</p>
          <p className="mt-1.5 text-2xl font-bold text-[#121417] dark:text-[#F8FAFC] tabular-nums">
            {formatCount(totalLikes)}
          </p>
        </div>
        <div className="rounded-lg border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-4">
          <p className="text-xs text-[#5A6068] dark:text-[#9CA3AF]">Tautan Link Hub</p>
          <p className="mt-1.5 text-2xl font-bold text-[#121417] dark:text-[#F8FAFC] tabular-nums">
            {formatCount(linkHubItems.length)}
          </p>
        </div>
      </section>

      {/* Management Tabs */}
      <div className="mt-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E2E4E0] dark:border-[#23282E] pb-3 sm:pb-0">
        <div className="flex items-center gap-6 overflow-x-auto" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'publications'}
            onClick={() => setActiveTab('publications')}
            className={`pb-2.5 sm:pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
              activeTab === 'publications'
                ? 'border-[#3F5234] text-[#121417] dark:border-[#D4B46A] dark:text-[#F8FAFC]'
                : 'border-transparent text-[#5A6068] dark:text-[#9CA3AF] hover:text-[#121417] dark:hover:text-[#F1F3F5]'
            }`}
          >
            <FileText className="h-4 w-4 shrink-0" />
            <span>Publikasi</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'link-hub'}
            onClick={() => setActiveTab('link-hub')}
            className={`pb-2.5 sm:pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${
              activeTab === 'link-hub'
                ? 'border-[#3F5234] text-[#121417] dark:border-[#D4B46A] dark:text-[#F8FAFC]'
                : 'border-transparent text-[#5A6068] dark:text-[#9CA3AF] hover:text-[#121417] dark:hover:text-[#F1F3F5]'
            }`}
          >
            <Link2 className="h-4 w-4 shrink-0" />
            <span>Link Hub</span>
          </button>
        </div>

        <div className="sm:pb-2 shrink-0">
          {activeTab === 'publications' ? (
            <button
              type="button"
              onClick={openCreatePub}
              className="w-full sm:w-auto inline-flex h-10 sm:h-9 items-center justify-center gap-1.5 px-4 rounded-md bg-[#3F5234] text-white dark:bg-[#D4B46A] dark:text-[#0B0D0F] text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span>Tambah Publikasi</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={openCreateLink}
              className="w-full sm:w-auto inline-flex h-10 sm:h-9 items-center justify-center gap-1.5 px-4 rounded-md bg-[#3F5234] text-white dark:bg-[#D4B46A] dark:text-[#0B0D0F] text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span>Tambah Tautan</span>
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: PUBLICATIONS */}
      {activeTab === 'publications' && (
        <section className="mt-6">
          {pubFormOpen && (
            <form
              onSubmit={handleSavePublication}
              className="mb-8 rounded-lg border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-5 sm:p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[#E2E4E0] dark:border-[#23282E] pb-4">
                <h2 className="font-serif-editorial text-xl font-bold text-[#121417] dark:text-[#F8FAFC]">
                  {editingPubId ? 'Edit Publikasi' : 'Publikasi Baru'}
                </h2>
                <button
                  type="button"
                  onClick={resetPubForm}
                  aria-label="Tutup formulir"
                  className="p-1.5 rounded text-[#5A6068] hover:text-[#121417] dark:text-[#9CA3AF] dark:hover:text-[#F1F3F5] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label
                    htmlFor="pub-title"
                    className="block text-xs font-medium text-[#272B30] dark:text-[#D5DBE3] mb-1.5"
                  >
                    Judul Publikasi
                  </label>
                  <input
                    id="pub-title"
                    type="text"
                    required
                    minLength={3}
                    maxLength={200}
                    value={pubTitle}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Contoh: Sejarah Perkembangan Doktrin Pertahanan Laut Nusantara"
                    className="w-full h-11 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F] px-3.5 text-sm text-[#121417] dark:text-[#F1F3F5] focus:outline-none focus:ring-2 focus:ring-[#3F5234] dark:focus:ring-[#D4B46A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pub-slug"
                    className="block text-xs font-medium text-[#272B30] dark:text-[#D5DBE3] mb-1.5"
                  >
                    Slug URL
                  </label>
                  <input
                    id="pub-slug"
                    type="text"
                    required
                    value={pubSlug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setPubSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'));
                    }}
                    placeholder="perang-dunia-2"
                    className="w-full h-11 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F] px-3.5 text-sm font-mono-tabular text-[#121417] dark:text-[#F1F3F5] focus:outline-none focus:ring-2 focus:ring-[#3F5234] dark:focus:ring-[#D4B46A]"
                  />
                  <p className="mt-1 text-[11px] text-[#5A6068] dark:text-[#9CA3AF] truncate">
                    Pratinjau tautan: {buildPublicationPath(slugify(pubSlug || pubTitle) || 'judul')}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="pub-category"
                      className="block text-xs font-medium text-[#272B30] dark:text-[#D5DBE3] mb-1.5"
                    >
                      Kategori
                    </label>
                    <select
                      id="pub-category"
                      value={pubCategory}
                      onChange={(e) => setPubCategory(e.target.value as PublicationCategory)}
                      className="w-full h-11 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F] px-3 text-sm text-[#121417] dark:text-[#F1F3F5] focus:outline-none focus:ring-2 focus:ring-[#3F5234] dark:focus:ring-[#D4B46A]"
                    >
                      {PUBLICATION_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="pub-author"
                      className="block text-xs font-medium text-[#272B30] dark:text-[#D5DBE3] mb-1.5"
                    >
                      Penulis
                    </label>
                    <input
                      id="pub-author"
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={pubAuthor}
                      onChange={(e) => setPubAuthor(e.target.value)}
                      placeholder="Tim Redaksi MC"
                      className="w-full h-11 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F] px-3 text-sm text-[#121417] dark:text-[#F1F3F5] focus:outline-none focus:ring-2 focus:ring-[#3F5234] dark:focus:ring-[#D4B46A]"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="pub-summary"
                      className="block text-xs font-medium text-[#272B30] dark:text-[#D5DBE3]"
                    >
                      Ringkasan Singkat
                    </label>
                    <span className="text-[11px] text-[#5A6068] dark:text-[#9CA3AF] tabular-nums">
                      {pubSummary.length}/500
                    </span>
                  </div>
                  <textarea
                    id="pub-summary"
                    required
                    minLength={10}
                    maxLength={500}
                    rows={2}
                    value={pubSummary}
                    onChange={(e) => setPubSummary(e.target.value)}
                    placeholder="Ringkasan singkat isi dokumen untuk tampilan daftar dan tajuk artikel..."
                    className="w-full rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F] p-3 text-sm text-[#121417] dark:text-[#F1F3F5] focus:outline-none focus:ring-2 focus:ring-[#3F5234] dark:focus:ring-[#D4B46A]"
                  />
                </div>

                {/* Image Upload to Supabase Storage Bucket */}
                <div className="md:col-span-2 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F] p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#121417] dark:text-[#F8FAFC]">
                        Gambar Pendukung (Penyimpanan Bucket Supabase)
                      </p>
                      <p className="text-[11px] text-[#5A6068] dark:text-[#9CA3AF]">
                        Format JPG, PNG, atau WebP. Maksimal 5 MB.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="inline-flex h-9 items-center gap-2 px-3.5 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] text-xs font-medium text-[#121417] dark:text-[#F1F3F5] hover:bg-[#EFEFEA] dark:hover:bg-[#1C2127] transition-colors cursor-pointer">
                        {uploadingImage ? (
                          <>
                            <Upload className="h-3.5 w-3.5 animate-pulse" />
                            <span>Mengunggah...</span>
                          </>
                        ) : (
                          <>
                            <ImagePlus className="h-3.5 w-3.5" />
                            <span>{pubImageUrl ? 'Ganti Gambar' : 'Unggah Gambar'}</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleImageFileSelect}
                          disabled={uploadingImage}
                          className="sr-only"
                        />
                      </label>

                      {pubImageUrl && (
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="inline-flex h-9 items-center gap-1.5 px-3 rounded-md border border-red-300 dark:border-red-900/60 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Hapus</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {pubImageUrl && (
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                      <img
                        src={pubImageUrl}
                        alt="Pratinjau gambar publikasi"
                        referrerPolicy="no-referrer"
                        className="sm:col-span-5 h-36 w-full object-cover rounded border border-[#E2E4E0] dark:border-[#23282E]"
                      />
                      <div className="sm:col-span-7">
                        <label
                          htmlFor="pub-caption"
                          className="block text-xs font-medium text-[#272B30] dark:text-[#D5DBE3] mb-1.5"
                        >
                          Keterangan / Kredit Gambar (Opsional)
                        </label>
                        <input
                          id="pub-caption"
                          type="text"
                          maxLength={250}
                          value={pubImageCaption}
                          onChange={(e) => setPubImageCaption(e.target.value)}
                          placeholder="Contoh: Arsip Dokumentasi Latihan Gabungan 2025"
                          className="w-full h-10 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] px-3 text-sm text-[#121417] dark:text-[#F1F3F5] focus:outline-none focus:ring-2 focus:ring-[#3F5234] dark:focus:ring-[#D4B46A]"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Content WhatsApp Markdown Editor */}
                <div className="md:col-span-2">
                  <label
                    htmlFor="pub-content"
                    className="block text-xs font-medium text-[#272B30] dark:text-[#D5DBE3] mb-1.5"
                  >
                    Isi Konten Lengkap
                  </label>
                  <MarkdownEditor
                    id="pub-content"
                    value={pubContent}
                    onChange={setPubContent}
                  />
                </div>

                <div className="md:col-span-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                  <label className="inline-flex items-center gap-2.5 text-sm text-[#121417] dark:text-[#F1F3F5] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pubPublished}
                      onChange={(e) => setPubPublished(e.target.checked)}
                      className="h-4 w-4 accent-[#3F5234] dark:accent-[#D4B46A]"
                    />
                    <span>Terbitkan publikasi agar dapat diakses pengunjung</span>
                  </label>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={resetPubForm}
                      className="h-10 px-4 rounded-md border border-[#E2E4E0] dark:border-[#23282E] text-xs font-medium text-[#121417] dark:text-[#F1F3F5] hover:bg-[#EFEFEA] dark:hover:bg-[#1C2127] transition-colors cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={savingPub || uploadingImage}
                      className="inline-flex h-10 items-center gap-2 px-5 rounded-md bg-[#3F5234] text-white dark:bg-[#D4B46A] dark:text-[#0B0D0F] text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer"
                    >
                      <Save className="h-4 w-4" />
                      <span>{savingPub ? 'Menyimpan...' : 'Simpan Publikasi'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* Publications Table / Mobile Cards */}
          {publications.length === 0 && !dataLoading ? (
            <div className="rounded-lg border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-10 text-center">
              <p className="text-sm text-[#5A6068] dark:text-[#9CA3AF]">
                Belum ada publikasi yang tersimpan. Klik &ldquo;Tambah Publikasi&rdquo; untuk memulai.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile / Tablet Card List */}
              <div className="lg:hidden divide-y divide-[#E2E4E0] dark:divide-[#23282E] rounded-lg border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A]">
                {publications.map((pub) => (
                  <div key={pub.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-[#3F5234] dark:text-[#D4B46A]">
                            {pub.category}
                          </span>
                          <span aria-hidden="true" className="text-[#6B7280]">·</span>
                          {pub.is_published ? (
                            <span className="text-[#3F5234] dark:text-[#84A96C] font-medium">
                              Terbit
                            </span>
                          ) : (
                            <span className="text-[#6B7280] font-medium">Draf</span>
                          )}
                        </div>
                        <h3 className="mt-1 text-sm font-semibold text-[#121417] dark:text-[#F8FAFC] leading-snug">
                          {pub.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#5A6068] dark:text-[#9CA3AF]">
                          {pub.author} · {formatDateIndonesian(pub.created_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#E2E4E0] dark:border-[#23282E]">
                      <div className="flex items-center gap-4 text-xs text-[#5A6068] dark:text-[#9CA3AF] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5" />
                          <span>{formatCount(pub.views)}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Heart className="h-3.5 w-3.5" />
                          <span>{formatCount(pub.likes)}</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {pub.is_published && (
                          <button
                            type="button"
                            onClick={() => navigateTo(buildPublicationPath(pub.slug))}
                            aria-label={`Lihat ${pub.title}`}
                            className="inline-flex h-9 items-center gap-1.5 px-2.5 rounded border border-[#E2E4E0] dark:border-[#23282E] text-xs font-medium text-[#121417] dark:text-[#F1F3F5] hover:bg-[#EFEFEA] dark:hover:bg-[#1C2127] cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Lihat</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditPub(pub)}
                          aria-label={`Edit ${pub.title}`}
                          className="inline-flex h-9 items-center gap-1.5 px-2.5 rounded border border-[#E2E4E0] dark:border-[#23282E] text-xs font-medium text-[#121417] dark:text-[#F1F3F5] hover:bg-[#EFEFEA] dark:hover:bg-[#1C2127] cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              type: 'publication',
                              id: pub.id,
                              title: pub.title,
                              imagePath: pub.image_path,
                            })
                          }
                          aria-label={`Hapus ${pub.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded border border-red-300/70 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden lg:block overflow-x-auto rounded-lg border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0F1215] text-[11px] font-semibold uppercase tracking-wider text-[#5A6068] dark:text-[#9CA3AF]">
                      <th className="py-3 px-4">Publikasi</th>
                      <th className="py-3 px-4 whitespace-nowrap">Kategori</th>
                      <th className="py-3 px-4 whitespace-nowrap">Status</th>
                      <th className="py-3 px-4 text-right whitespace-nowrap">Dilihat</th>
                      <th className="py-3 px-4 text-right whitespace-nowrap">Suka</th>
                      <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E4E0] dark:divide-[#23282E] text-sm">
                    {publications.map((pub) => (
                      <tr
                        key={pub.id}
                        className="hover:bg-[#FAFBF9] dark:hover:bg-[#161B20] transition-colors"
                      >
                        <td className="py-3.5 px-4 min-w-[260px] max-w-md">
                          <p className="font-semibold text-[#121417] dark:text-[#F8FAFC] line-clamp-1">
                            {pub.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[#5A6068] dark:text-[#9CA3AF] whitespace-nowrap">
                            {pub.author} · {formatDateIndonesian(pub.created_at)}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs font-medium text-[#3F5234] dark:text-[#D4B46A]">
                          {pub.category}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs">
                          {pub.is_published ? (
                            <span className="text-[#3F5234] dark:text-[#84A96C] font-medium">
                              Terbit
                            </span>
                          ) : (
                            <span className="text-[#6B7280] font-medium">Draf</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap tabular-nums text-xs text-[#272B30] dark:text-[#D5DBE3]">
                          <span className="inline-flex items-center gap-1">
                            <Eye className="h-3.5 w-3.5 text-[#6B7280]" />
                            {formatCount(pub.views)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap tabular-nums text-xs text-[#272B30] dark:text-[#D5DBE3]">
                          <span className="inline-flex items-center gap-1">
                            <Heart className="h-3.5 w-3.5 text-[#6B7280]" />
                            {formatCount(pub.likes)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            {pub.is_published && (
                              <button
                                type="button"
                                onClick={() => navigateTo(buildPublicationPath(pub.slug))}
                                title="Buka halaman publikasi"
                                aria-label={`Lihat ${pub.title}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded text-[#5A6068] hover:bg-[#E7E9E5] dark:text-[#9CA3AF] dark:hover:bg-[#1C2127] hover:text-[#121417] dark:hover:text-[#F1F3F5] cursor-pointer"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openEditPub(pub)}
                              title="Edit publikasi"
                              aria-label={`Edit ${pub.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded text-[#5A6068] hover:bg-[#E7E9E5] dark:text-[#9CA3AF] dark:hover:bg-[#1C2127] hover:text-[#121417] dark:hover:text-[#F1F3F5] cursor-pointer"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({
                                  type: 'publication',
                                  id: pub.id,
                                  title: pub.title,
                                  imagePath: pub.image_path,
                                })
                              }
                              title="Hapus publikasi"
                              aria-label={`Hapus ${pub.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      )}

      {/* TAB 2: LINK HUB */}
      {activeTab === 'link-hub' && (
        <section className="mt-6">
          {linkFormOpen && (
            <form
              onSubmit={handleSaveLink}
              className="mb-8 rounded-lg border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#E2E4E0] dark:border-[#23282E] pb-4">
                <h2 className="font-serif-editorial text-xl font-bold text-[#121417] dark:text-[#F8FAFC]">
                  {editingLinkId ? 'Edit Tautan Link Hub' : 'Tambah Tautan Baru'}
                </h2>
                <button
                  type="button"
                  onClick={resetLinkForm}
                  aria-label="Tutup formulir"
                  className="p-1.5 rounded text-[#5A6068] hover:text-[#121417] dark:text-[#9CA3AF] dark:hover:text-[#F1F3F5] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="link-title"
                    className="block text-xs font-medium text-[#272B30] dark:text-[#D5DBE3] mb-1.5"
                  >
                    Judul Tautan
                  </label>
                  <input
                    id="link-title"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={linkTitle}
                    onChange={(e) => setLinkTitle(e.target.value)}
                    placeholder="Contoh: Saluran WhatsApp Resmi MC"
                    className="w-full h-11 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F] px-3.5 text-sm text-[#121417] dark:text-[#F1F3F5] focus:outline-none focus:ring-2 focus:ring-[#3F5234] dark:focus:ring-[#D4B46A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="link-url"
                    className="block text-xs font-medium text-[#272B30] dark:text-[#D5DBE3] mb-1.5"
                  >
                    URL Tujuan
                  </label>
                  <input
                    id="link-url"
                    type="url"
                    required
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full h-11 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F] px-3.5 text-sm text-[#121417] dark:text-[#F1F3F5] focus:outline-none focus:ring-2 focus:ring-[#3F5234] dark:focus:ring-[#D4B46A]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="link-desc"
                    className="block text-xs font-medium text-[#272B30] dark:text-[#D5DBE3] mb-1.5"
                  >
                    Deskripsi Singkat (Opsional)
                  </label>
                  <input
                    id="link-desc"
                    type="text"
                    maxLength={300}
                    value={linkDesc}
                    onChange={(e) => setLinkDesc(e.target.value)}
                    placeholder="Penjelasan singkat tentang grup, saluran, atau tautan..."
                    className="w-full h-11 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F] px-3.5 text-sm text-[#121417] dark:text-[#F1F3F5] focus:outline-none focus:ring-2 focus:ring-[#3F5234] dark:focus:ring-[#D4B46A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="link-category"
                    className="block text-xs font-medium text-[#272B30] dark:text-[#D5DBE3] mb-1.5"
                  >
                    Kategori
                  </label>
                  <select
                    id="link-category"
                    value={linkCategory}
                    onChange={(e) => setLinkCategory(e.target.value as LinkHubCategory)}
                    className="w-full h-11 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F] px-3 text-sm text-[#121417] dark:text-[#F1F3F5] focus:outline-none focus:ring-2 focus:ring-[#3F5234] dark:focus:ring-[#D4B46A]"
                  >
                    {LINK_HUB_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="link-icon"
                      className="block text-xs font-medium text-[#272B30] dark:text-[#D5DBE3] mb-1.5"
                    >
                      Ikon
                    </label>
                    <select
                      id="link-icon"
                      value={linkIcon}
                      onChange={(e) => setLinkIcon(e.target.value)}
                      className="w-full h-11 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F] px-3 text-sm text-[#121417] dark:text-[#F1F3F5] focus:outline-none focus:ring-2 focus:ring-[#3F5234] dark:focus:ring-[#D4B46A]"
                    >
                      {LINK_ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="link-order"
                      className="block text-xs font-medium text-[#272B30] dark:text-[#D5DBE3] mb-1.5"
                    >
                      Urutan
                    </label>
                    <input
                      id="link-order"
                      type="number"
                      min={0}
                      max={9999}
                      value={linkSortOrder}
                      onChange={(e) => setLinkSortOrder(Number(e.target.value))}
                      className="w-full h-11 rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F] px-3 text-sm tabular-nums text-[#121417] dark:text-[#F1F3F5] focus:outline-none focus:ring-2 focus:ring-[#3F5234] dark:focus:ring-[#D4B46A]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                <label className="inline-flex items-center gap-2.5 text-sm text-[#121417] dark:text-[#F1F3F5] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={linkActive}
                    onChange={(e) => setLinkActive(e.target.checked)}
                    className="h-4 w-4 accent-[#3F5234] dark:accent-[#D4B46A]"
                  />
                  <span>Tampilkan tautan di halaman Link Hub</span>
                </label>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={resetLinkForm}
                    className="h-10 px-4 rounded-md border border-[#E2E4E0] dark:border-[#23282E] text-xs font-medium text-[#121417] dark:text-[#F1F3F5] hover:bg-[#EFEFEA] dark:hover:bg-[#1C2127] transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={savingLink}
                    className="inline-flex h-10 items-center gap-2 px-5 rounded-md bg-[#3F5234] text-white dark:bg-[#D4B46A] dark:text-[#0B0D0F] text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer"
                  >
                    <Save className="h-4 w-4" />
                    <span>{savingLink ? 'Menyimpan...' : 'Simpan Tautan'}</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {linkHubItems.length === 0 && !dataLoading ? (
            <div className="rounded-lg border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-10 text-center">
              <p className="text-sm text-[#5A6068] dark:text-[#9CA3AF]">
                Belum ada tautan Link Hub. Klik &ldquo;Tambah Tautan&rdquo; untuk menambahkan.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E2E4E0] dark:divide-[#23282E] rounded-lg border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A]">
              {linkHubItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E2E4E0] dark:border-[#23282E] bg-[#F7F7F5] dark:bg-[#0B0D0F] text-[#3F5234] dark:text-[#D4B46A]">
                      {renderLinkIcon(item.icon, 'h-4 w-4')}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-[#121417] dark:text-[#F8FAFC] truncate">
                          {item.title}
                        </p>
                        <span className="text-xs text-[#3F5234] dark:text-[#D4B46A]">
                          · {item.category}
                        </span>
                        {!item.is_active && (
                          <span className="text-xs text-[#6B7280]">· Nonaktif</span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#5A6068] dark:text-[#9CA3AF] truncate">
                        {item.url}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <span className="text-xs text-[#6B7280] tabular-nums mr-2">
                      Urutan: {item.sort_order}
                    </span>
                    <button
                      type="button"
                      onClick={() => openEditLink(item)}
                      aria-label={`Edit ${item.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded text-[#5A6068] hover:bg-[#E7E9E5] dark:text-[#9CA3AF] dark:hover:bg-[#1C2127] hover:text-[#121417] dark:hover:text-[#F1F3F5] cursor-pointer"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          type: 'link',
                          id: item.id,
                          title: item.title,
                        })
                      }
                      aria-label={`Hapus ${item.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-md rounded-lg border border-[#E2E4E0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-6">
            <h3
              id="delete-modal-title"
              className="text-base font-bold text-[#121417] dark:text-[#F8FAFC]"
            >
              Konfirmasi Penghapusan
            </h3>
            <p className="mt-2 text-sm text-[#5A6068] dark:text-[#9CA3AF] leading-relaxed">
              Apakah Anda yakin ingin menghapus{' '}
              <span className="font-semibold text-[#121417] dark:text-[#F1F3F5]">
                {deleteTarget.title}
              </span>
              ? Tindakan ini bersifat permanen.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="h-9 px-4 rounded-md border border-[#E2E4E0] dark:border-[#23282E] text-xs font-medium text-[#121417] dark:text-[#F1F3F5] hover:bg-[#EFEFEA] dark:hover:bg-[#1C2127] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="h-9 px-4 rounded-md bg-red-700 text-white text-xs font-semibold hover:bg-red-800 disabled:opacity-60 cursor-pointer"
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
