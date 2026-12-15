import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('App render error:', error, info);
  }

  private handleReload = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch {
      // Ignore cleanup failures
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B0D0F] text-[#111418] dark:text-[#F1F3F5] px-4">
          <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] dark:border-[#23282E] bg-white dark:bg-[#13171A] p-6 text-center shadow-sm">
            <h1 className="font-serif-editorial text-xl font-bold text-[#111418] dark:text-[#F8FAFC]">
              Halaman gagal dimuat
            </h1>
            <p className="mt-2 text-sm text-[#475569] dark:text-[#9CA3AF] leading-relaxed">
              Terjadi kendala saat menampilkan halaman. Silakan muat ulang untuk
              memperbarui cache aplikasi.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-5 inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#275D38] text-white hover:bg-[#1E472B] dark:bg-[#D4B46A] dark:text-[#0B0D0F] dark:hover:opacity-90 transition-all cursor-pointer"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
