'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { toast } from 'react-toastify';

export default function EmbedPage() {
  const { apps, currentUser } = useAppStore();
  const [selectedAgentId, setSelectedAgentId] = useState(
    apps.length > 0 ? apps[0]._id : ''
  );

  // Simple copy to clipboard function
  const copyToClipboard = (text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        toast.success('Copied to clipboard!');
      });
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      toast.success('Copied to clipboard!');
    }
  };

  const apiBase =
    process.env.NEXT_PUBLIC_API_BASE || 'https://api.ethoradev.com/v1';
  const embedKey = process.env.NEXT_PUBLIC_EMBED_KEY || '';

  const scriptSnippet = `<script src="${typeof window !== 'undefined' ? window.location.origin : ''}/embed.js" data-agent-id="${selectedAgentId}" data-api-base="${apiBase}" data-embed-key="${embedKey}" data-position="bottom-right"></script>`;

  const npmSnippet = `npm install @ethora/ai-widget

import { initEthoraWidget } from '@ethora/ai-widget';

initEthoraWidget({
  agentId: '${selectedAgentId}',
  apiBase: '${apiBase}',
  embedKey: '${embedKey}',
  position: 'bottom-right',
  theme: 'light'
});`;

  return (
    <div className="min-h-screen bg-gogol-bg text-foreground relative">
      {/* Background effects */}
      <div className="pointer-events-none absolute inset-0 bg-gogol-grid opacity-10" />
      <div className="pointer-events-none absolute inset-0 bg-gogol-radial opacity-30" />
      <div className="pointer-events-none absolute inset-0 bg-gogol-radial-purple opacity-20" />
      
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl md:text-4xl font-semibold text-foreground mb-8">
          Embed Your <span className="text-gogol-cyan">AI Agent</span>
        </h1>

        {apps.length === 0 ? (
          <div className="bg-gogol-surface/80 border border-border rounded-lg p-6 text-center">
            <p className="text-muted-foreground mb-4">
              You need to create an agent first.
            </p>
            <a
              href="/onboard"
              className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md bg-gogol-cyan hover:bg-gogol-accent text-gogol-bg transition-all duration-200 hover:scale-105 active:scale-95"
            >
              Create Agent
            </a>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Agent Selection */}
            <div className="bg-gogol-surface/80 border border-border rounded-lg p-6 hover:shadow-gogol-neon-cyan transition-all duration-300">
              <label className="block text-sm font-medium text-foreground mb-2">
                Select Agent
              </label>
              <select
                value={selectedAgentId}
                onChange={(e) => setSelectedAgentId(e.target.value)}
                className="w-full px-4 py-2 border border-border rounded-md bg-gogol-bg text-foreground focus:outline-none focus:ring-2 focus:ring-gogol-cyan"
              >
                {apps.map((app) => (
                  <option key={app._id} value={app._id}>
                    {app.displayName}
                  </option>
                ))}
              </select>
            </div>

            {/* Script Embed */}
            <div className="bg-gogol-surface/80 border border-border rounded-lg p-6 hover:shadow-gogol-neon-cyan transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">
                  Script Embed
                </h2>
                <button
                  onClick={() => copyToClipboard(scriptSnippet)}
                  className="px-4 py-2 bg-gogol-cyan hover:bg-gogol-accent text-gogol-bg rounded-md text-sm transition-all duration-200 hover:scale-105 active:scale-95"
                >
                  Copy
                </button>
              </div>
              <pre className="bg-gogol-bg border border-border rounded-md p-4 overflow-x-auto text-sm">
                <code className="text-foreground">
                  {scriptSnippet}
                </code>
              </pre>
              <p className="mt-4 text-sm text-muted-foreground">
                Add this script tag to your HTML page to embed the chat widget.
              </p>
            </div>

            {/* NPM Package */}
            <div className="bg-gogol-surface/80 border border-border rounded-lg p-6 hover:shadow-gogol-neon-purple transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">
                  NPM Package
                </h2>
                <button
                  onClick={() => copyToClipboard(npmSnippet)}
                  className="px-4 py-2 bg-gogol-cyan hover:bg-gogol-accent text-gogol-bg rounded-md text-sm transition-all duration-200 hover:scale-105 active:scale-95"
                >
                  Copy
                </button>
              </div>
              <pre className="bg-gogol-bg border border-border rounded-md p-4 overflow-x-auto text-sm">
                <code className="text-foreground">
                  {npmSnippet}
                </code>
              </pre>
              <p className="mt-4 text-sm text-muted-foreground">
                Install the npm package and initialize the widget in your
                React/Next.js app.
              </p>
            </div>

            {/* Configuration Options */}
            <div className="bg-gogol-surface/80 border border-border rounded-lg p-6 hover:shadow-gogol-soft transition-all duration-300">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                Configuration Options
              </h2>
              <dl className="space-y-2 text-sm">
                <div>
                  <dt className="font-medium text-foreground">
                    data-agent-id
                  </dt>
                  <dd className="text-muted-foreground">
                    Required. The ID of your agent.
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-foreground">
                    data-api-base
                  </dt>
                  <dd className="text-muted-foreground">
                    Optional. API base URL (defaults to production API).
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-foreground">
                    data-embed-key
                  </dt>
                  <dd className="text-muted-foreground">
                    Optional. Embed key for authentication.
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-foreground">
                    data-position
                  </dt>
                  <dd className="text-muted-foreground">
                    Optional. Widget position: bottom-right, bottom-left,
                    top-right, top-left (default: bottom-right).
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-foreground">
                    data-theme
                  </dt>
                  <dd className="text-muted-foreground">
                    Optional. Theme: light, dark (default: light).
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
