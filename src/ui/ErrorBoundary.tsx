import { format } from 'date-fns';
import { Component, type ErrorInfo, type ReactNode, useState } from 'react';

import { parseBackup } from '../storage/backup';
import { type AppDataRepo, recoverableText } from '../storage/repo';
import { downloadText } from './download';
import { AppleTree } from './scenes/AppleTree';
import { BackupImportButton } from './settings/BackupImportButton';

type ErrorBoundaryProps = {
  repo: AppDataRepo;
  children: ReactNode;
};

type ErrorBoundaryState = {
  error: Error | null;
};

function ErrorScreen({ repo, error }: { repo: AppDataRepo; error: Error }) {
  const [importError, setImportError] = useState<string>();

  const rawText = recoverableText(repo.load());

  const handleImport = (text: string) => {
    const result = parseBackup(text);

    if (result.ok) {
      repo.save(result.data);
      window.location.reload();
    }

    return result;
  };

  return (
    <div className="app-shell">
      <div className="status-screen">
        <svg viewBox="-60 -110 120 120" className="error-plant" aria-hidden="true">
          <AppleTree stage="seedling" health="wilting" size="pot" />
        </svg>
        <h1 className="status-title">哎呀，畫面出了點問題</h1>
        <p className="status-text">你的樹還好好地存在這台裝置裡。先重新整理看看；如果還是不行，可以把原始資料下載下來留著。</p>

        <button type="button" className="check-button check-button--primary" onClick={() => window.location.reload()}>
          重新整理
        </button>
        <div className="status-actions">
          {rawText !== null && (
            <button
              type="button"
              className="secondary-button"
              onClick={() => downloadText(rawText, `plant-checkin-raw-${format(new Date(), 'yyyy-MM-dd')}.json`)}
            >
              下載原始資料
            </button>
          )}
          <BackupImportButton onImport={handleImport} onError={setImportError} />
        </div>
        {importError && <p className="form-error">{importError}</p>}

        <details className="error-details">
          <summary>技術細節</summary>
          <code>{error.message}</code>
        </details>
      </div>
    </div>
  );
}

/** Catches render errors anywhere below, so a bug shows a way out instead of a blank page. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  render() {
    const { error } = this.state;

    return error ? <ErrorScreen repo={this.props.repo} error={error} /> : this.props.children;
  }
}
