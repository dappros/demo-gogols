import Link from 'next/link';
import { ModelApp } from '@/lib/types';

interface AgentDetailsProps {
  app: ModelApp;
  togglingId: string | null;
  deletingId: string | null;
  onToggleStatus: () => void;
  onDelete: () => void;
}

export function AgentDetails({
  app,
  togglingId,
  deletingId,
  onToggleStatus,
  onDelete,
}: AgentDetailsProps) {
  return (
    <div className="lg:col-span-2">
      <div className="bg-gogol-surface/80 border border-border rounded-lg p-6 hover:shadow-gogol-neon-purple transition-all duration-300">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">
              {app.displayName}
            </h2>
            <p className="text-muted-foreground mt-1">
              {app.appTagline || 'No description'}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onToggleStatus}
              disabled={togglingId === app._id}
              className={`px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105 active:scale-95 ${
                app.aiBot?.status === 'on'
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30'
                  : 'bg-muted text-muted-foreground border border-border hover:bg-gogol-surface'
              }`}
            >
              {togglingId === app._id ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                  Updating...
                </>
              ) : (
                app.aiBot?.status === 'on' ? 'Stop' : 'Start'
              )}
            </button>
            <Link
              href={`/agents/${app._id}`}
              className="px-4 py-2 bg-gogol-cyan hover:bg-gogol-accent text-gogol-bg rounded-md text-sm font-medium transition-all duration-200 hover:scale-105 active:scale-95"
            >
              View Details
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <dt className="text-sm font-medium text-muted-foreground">
              Status
            </dt>
            <dd className="mt-1">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  app.aiBot?.status === 'on'
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-muted text-muted-foreground border border-border'
                }`}
              >
                {app.aiBot?.status === 'on' ? 'Online' : 'Offline'}
              </span>
            </dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-muted-foreground">
              RAG Enabled
            </dt>
            <dd className="mt-1 text-sm text-foreground">
              {app.aiBot?.isRAG ? 'Yes' : 'No'}
            </dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-muted-foreground">
              Indexed Sources
            </dt>
            <dd className="mt-1 text-sm text-foreground">
              {app.aiBot?.siteUrlsV2?.length || 0} URL(s)
            </dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-muted-foreground">
              Created
            </dt>
            <dd className="mt-1 text-sm text-foreground">
              {new Date(app.createdAt).toLocaleDateString()}
            </dd>
          </div>

          <div className="pt-4 border-t border-border">
            <button
              onClick={onDelete}
              disabled={deletingId === app._id}
              className="px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-md hover:bg-red-500/30 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all duration-200 hover:scale-105 active:scale-95"
            >
              {deletingId === app._id ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Deleting...
                </>
              ) : (
                'Delete Agent'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

