import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message || 'خطای غیرمنتظره رخ داد.' };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div dir="rtl" className="min-h-screen bg-[#F5EBDD] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white rounded-2xl p-8 border border-[#58745F]/20 text-center space-y-4">
            <h2 className="text-2xl font-bold text-[#514B40]">خطا در بارگذاری بخش</h2>
            <p className="text-sm text-[#514B40]/80 leading-relaxed">
              در پردازش درخواست مشکلی پیش آمد. لطفاً صفحه را مجدداً بارگذاری کنید یا به صفحه اصلی بازگردید.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded-lg bg-[#58745F] text-white text-sm font-medium hover:bg-[#496350] transition-colors cursor-pointer"
              >
                بارگذاری مجدد
              </button>
              <button
                type="button"
                onClick={() => {
                  window.history.pushState({}, '', '/');
                  window.location.reload();
                }}
                className="px-5 py-2.5 rounded-lg bg-[#C9DFF0] text-[#514B40] text-sm font-medium hover:bg-[#b8d4ea] transition-colors cursor-pointer"
              >
                بازگشت به خانه
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
