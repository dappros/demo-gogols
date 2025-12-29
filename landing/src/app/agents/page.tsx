'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { httpGetApps, httpGetOneUser, deleteApp } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { AgentStatus, ModelApp } from '@/lib/types';
import { toast } from 'react-toastify';

function getAgentStatus(app: ModelApp): AgentStatus {
  // Determine status based on app and aiBot state
  if (!app.aiBot) {
    return 'pending';
  }
  
  if (app.aiBot.status === 'off') {
    return 'error';
  }
  
  // Check if indexing is in progress (simplified - would need actual indexing status from API)
  if (app.aiBot.isRAG && (!app.aiBot.siteUrlsV2 || app.aiBot.siteUrlsV2.length === 0)) {
    return 'indexing';
  }
  
  return 'ready';
}

export default function AgentsPage() {
  const router = useRouter();
  const { currentUser, apps, doSetUser, doSetApps } = useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Check auth
        const { data: userData } = await httpGetOneUser();
        doSetUser({
          _id: userData.user._id,
          appId: userData.user.appId,
          firstName: userData.user.firstName,
          lastName: userData.user.lastName,
          homeScreen: userData.user.homeScreen || '',
          isAgreeWithTerms: userData.user.isAgreeWithTerms || false,
          isAssetsOpen: userData.user.isAssetsOpen || false,
          isProfileOpen: userData.user.isProfileOpen || false,
          token: '',
          refreshToken: '',
          wsToken: '',
          walletAddress: userData.user.defaultWallet?.walletAddress || '',
          xmppPassword: userData.user.xmppPassword || '',
          xmppUsername: userData.user.xmppUsername || '',
          profileImage: userData.user.profileImage || '',
          description: userData.user.description || '',
          defaultWallet: {
            walletAddress: userData.user.defaultWallet?.walletAddress || '',
          },
          email: userData.user.email,
          orgId: userData.user.orgId,
          theme: userData.user.theme as 'light' | 'dark' | 'system' | undefined,
        });

        // Load apps/agents
        const { data: appsData } = await httpGetApps({});
        doSetApps(appsData.apps || []);
      } catch (error: any) {
        console.error('Failed to load data:', error);
        
        // Only redirect to login on authentication errors (401)
        // Don't logout on validation errors (400) or other API errors
        if (error?.response?.status === 401) {
          router.push('/login');
        } else {
          // Other errors - show error but don't logout
          console.error('Non-auth error during data load:', error?.response?.data || error?.message);
          // Set empty apps array to prevent infinite loops
          doSetApps([]);
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [router, doSetUser, doSetApps]);

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (appId: string, appName: string) => {
    if (!confirm(`Are you sure you want to delete "${appName}"? This action cannot be undone.`)) {
      return;
    }

    setDeletingId(appId);
    try {
      await deleteApp(appId);
      toast.success('Agent deleted successfully');
      // Reload apps
      const { data: appsData } = await httpGetApps({});
      doSetApps(appsData.apps || []);
    } catch (error: any) {
      console.error('Delete error:', error);
      toast.error(error.response?.data?.message || 'Failed to delete agent');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gogol-bg text-foreground">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gogol-cyan"></div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  const statusColors: Record<AgentStatus, string> = {
    indexing: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
    ready: 'bg-green-500/20 text-green-400 border border-green-500/30',
    error: 'bg-red-500/20 text-red-400 border border-red-500/30',
    pending: 'bg-muted text-muted-foreground border border-border',
  };

  const statusLabels: Record<AgentStatus, string> = {
    indexing: 'Indexing',
    ready: 'Ready',
    error: 'Error',
    pending: 'Pending',
  };

  return (
    <div className="min-h-screen bg-gogol-bg text-foreground relative">
      {/* Background effects */}
      <div className="pointer-events-none absolute inset-0 bg-gogol-grid opacity-10" />
      <div className="pointer-events-none absolute inset-0 bg-gogol-radial opacity-30" />
      <div className="pointer-events-none absolute inset-0 bg-gogol-radial-purple opacity-20" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-semibold text-foreground">
              Your AI <span className="text-gogol-cyan">Agents</span>
            </h1>
            <p className="mt-2 text-muted-foreground">
              Manage and interact with your AI agents
            </p>
          </div>
          <Link
            href="/onboard"
            className="inline-flex items-center px-4 py-2 border border-gogol-cyan text-base font-medium rounded-md text-gogol-cyan hover:bg-gogol-cyan/10 transition-all duration-200 hover:scale-105 active:scale-95"
          >
            + Create New Agent
          </Link>
        </div>

        {apps.length === 0 ? (
          <div className="text-center py-12 bg-gogol-surface/80 border border-border rounded-lg">
            <p className="text-muted-foreground mb-6">
              You don't have any agents yet.
            </p>
            <Link
              href="/onboard"
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md bg-gogol-cyan hover:bg-gogol-accent text-gogol-bg transition-all duration-200 hover:scale-105 active:scale-95"
            >
              Create Your First Agent
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {apps.map((app, index) => {
              const status = getAgentStatus(app);
              return (
                <div
                  key={app._id}
                  className="bg-gogol-surface/80 border border-border rounded-lg hover:shadow-gogol-neon-cyan transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 p-6 cyber-swap"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-foreground mb-2">
                        {app.displayName}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {app.appTagline || 'No description'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-all duration-200 ${statusColors[status]}`}
                    >
                      {statusLabels[status]}
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-all duration-200 ${
                        app.aiBot?.status === 'on'
                          ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                          : 'bg-muted text-muted-foreground border border-border'
                      }`}
                    >
                      {app.aiBot?.status === 'on' ? 'Online' : 'Offline'}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      href={`/agents/${app._id}`}
                      className="flex-1 text-center px-4 py-2 text-sm font-medium text-gogol-cyan hover:text-gogol-accent border border-gogol-cyan rounded-md hover:bg-gogol-cyan/10 transition-all duration-200 hover:scale-105 active:scale-95"
                    >
                      View Details
                    </Link>
                    <button
                      onClick={() => handleDelete(app._id, app.displayName)}
                      disabled={deletingId === app._id}
                      className="px-4 py-2 text-sm font-medium text-red-400 hover:text-red-300 border border-red-500/30 rounded-md hover:bg-red-500/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all duration-200 hover:scale-105 active:scale-95"
                    >
                      {deletingId === app._id ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-400"></div>
                          Deleting...
                        </>
                      ) : (
                        'Delete'
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

