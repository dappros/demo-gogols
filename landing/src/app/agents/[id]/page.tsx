'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useAppStore } from '@/lib/store';
import { OverviewTab } from './components/OverviewTab';
import { DocumentsTab } from './components/DocumentsTab';
import { IndexingTab } from './components/IndexingTab';
import { SettingsTab } from './components/SettingsTab';
import { ChatTab } from './components/ChatTab';
import { TabNavigation } from './components/TabNavigation';
import { useAgentData } from './hooks/useAgentData';
import { useAgentHandlers } from './hooks/useAgentHandlers';
import { copyToClipboard } from './utils/clipboard';

type Tab = 'overview' | 'documents' | 'indexing' | 'settings' | 'chat';

export default function AgentDetailPage() {
  const params = useParams();
  const { currentUser } = useAppStore();
  const agentId = params.id as string;
  const { app, loading, loadAgent, setApp } = useAgentData(agentId);
  const handlers = useAgentHandlers({ app, loadAgent, setApp });

  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [copiedEmbed, setCopiedEmbed] = useState<'script' | 'npm' | null>(null);
  const [newUrl, setNewUrl] = useState('');
  const [followLink, setFollowLink] = useState(true);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#overview' || hash === '') {
        setActiveTab('overview');
      }
    };
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleCopyEmbed = async (text: string, type: 'script' | 'npm') => {
    await copyToClipboard(text);
    setCopiedEmbed(type);
    setTimeout(() => setCopiedEmbed(null), 2000);
  };

  const handleAddWebsite = async () => {
    await handlers.handleAddWebsite(newUrl, followLink);
    setNewUrl('');
  };

  const handleUploadDocuments = async () => {
    try {
      await handlers.handleUploadDocuments(uploadedFiles, setUploadProgress);
      setUploadedFiles([]);
      setUploadProgress({});
    } catch (error) {
      console.error('Upload documents error in page:', error);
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

  if (!app || !currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gogol-bg text-foreground relative">
      {/* Background effects */}
      <div className="pointer-events-none absolute inset-0 bg-gogol-grid opacity-10" />
      <div className="pointer-events-none absolute inset-0 bg-gogol-radial opacity-30" />
      <div className="pointer-events-none absolute inset-0 bg-gogol-radial-purple opacity-20" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link
            href="/agents"
            className="text-sm text-gogol-cyan hover:text-gogol-accent mb-4 inline-block transition-colors duration-200"
          >
            ← Back to Agents
          </Link>
          <h1 className="text-3xl md:text-4xl font-semibold text-foreground">
            {app.displayName}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {app.appTagline || 'No description'}
          </p>
        </div>

        <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

        <div className="bg-gogol-surface/80 border border-border rounded-lg p-6 hover:shadow-gogol-soft transition-all duration-300">
          {activeTab === 'overview' && (
            <OverviewTab
              app={app}
              agentId={agentId}
              copiedEmbed={copiedEmbed}
              onCopyEmbed={handleCopyEmbed}
            />
          )}
          {activeTab === 'documents' && (
            <DocumentsTab
              app={app}
              uploadedFiles={uploadedFiles}
              uploadProgress={uploadProgress}
              uploadingDocuments={handlers.uploadingDocuments}
              onFilesChange={setUploadedFiles}
              onUpload={handleUploadDocuments}
              onDeleteFile={handlers.handleDeleteDocument}
            />
          )}
          {activeTab === 'indexing' && (
            <IndexingTab
              app={app}
              newUrl={newUrl}
              followLink={followLink}
              indexingLoading={handlers.indexingLoading}
              onUrlChange={setNewUrl}
              onFollowLinkChange={setFollowLink}
              onAddWebsite={handleAddWebsite}
              onDeleteUrl={handlers.handleDeleteUrl}
            />
          )}
          {activeTab === 'settings' && (
            <SettingsTab
              app={app}
              saving={handlers.saving}
              deleting={handlers.deleting}
              onUpdate={handlers.handleUpdateSettings}
              onDelete={handlers.handleDelete}
            />
          )}
          {activeTab === 'chat' && <ChatTab agentId={agentId} app={app} />}
        </div>
      </div>
    </div>
  );
}
