import { ModelApp, AgentStatus } from '@/lib/types';

interface AgentListProps {
  apps: ModelApp[];
  selectedApp: ModelApp | null;
  onSelectApp: (app: ModelApp) => void;
  statusColors: Record<AgentStatus, string>;
  statusLabels: Record<AgentStatus, string>;
}

function getAgentStatus(app: ModelApp): AgentStatus {
  if (!app.aiBot) {
    return 'pending';
  }
  if (app.aiBot.status === 'off') {
    return 'error';
  }
  if (app.aiBot.isRAG && (!app.aiBot.siteUrlsV2 || app.aiBot.siteUrlsV2.length === 0)) {
    return 'indexing';
  }
  return 'ready';
}

export function AgentList({
  apps,
  selectedApp,
  onSelectApp,
  statusColors,
  statusLabels,
}: AgentListProps) {
  return (
    <div className="lg:col-span-1">
      <div className="bg-gogol-surface/80 border border-border rounded-lg hover:shadow-gogol-neon-cyan transition-all duration-300">
        <div className="p-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">
            Agents ({apps.length})
          </h2>
        </div>
        <div className="divide-y divide-border">
          {apps.map((app) => {
            const status = getAgentStatus(app);
            return (
              <button
                key={app._id}
                onClick={() => onSelectApp(app)}
                className={`w-full p-4 text-left hover:bg-gogol-surface/50 transition-all duration-200 ${
                  selectedApp?._id === app._id
                    ? 'bg-gogol-cyan/10 border-l-2 border-l-gogol-cyan'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-foreground">
                    {app.displayName}
                  </h3>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[status]}`}
                  >
                    {statusLabels[status]}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground truncate">
                  {app.appTagline || 'No description'}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

