import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw, RefreshCw, LayoutDashboard } from 'lucide-react';

interface Props {
  children: ReactNode;
  sectionName?: string;
  onResetData?: () => void;
  onNavigateHome?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class AdminSectionErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    error: null,
  };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`[AdminSectionErrorBoundary - ${this.props.sectionName || 'Section'}]`, error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  handleSectionReset = () => {
    if (this.props.onResetData) {
      this.props.onResetData();
    }
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      const section = this.props.sectionName || 'Module';
      return (
        <div className="p-6 bg-white rounded-2xl border border-amber-200/80 shadow-sm max-w-3xl mx-auto my-6 animate-in fade-in duration-200">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-mono font-bold uppercase">
                  Recoverable Module Warning
                </span>
                <span className="text-xs text-slate-400 font-mono">Isolated to {section}</span>
              </div>

              <h2 className="text-base font-extrabold text-[#0B1F3A] uppercase font-heading tracking-tight">
                {section} Notice
              </h2>

              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                The {section} interface encountered unexpected data during rendering. The rest of your Command Center, website settings, and public storefront remain fully operational.
              </p>

              {this.state.error && (
                <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-mono text-rose-700 overflow-x-auto">
                  {this.state.error.message || String(this.state.error)}
                </div>
              )}

              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={this.handleRetry}
                  className="px-3.5 py-2 rounded-lg bg-[#0B1F3A] hover:bg-[#071528] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#F5A623]" />
                  <span>Retry {section}</span>
                </button>

                {this.props.onResetData && (
                  <button
                    type="button"
                    onClick={this.handleSectionReset}
                    className="px-3.5 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset {section} Data to Defaults</span>
                  </button>
                )}

                {this.props.onNavigateHome && (
                  <button
                    type="button"
                    onClick={this.props.onNavigateHome}
                    className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>Switch to Overview</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
