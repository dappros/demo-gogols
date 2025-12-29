type Tab = 'overview' | 'documents' | 'indexing' | 'settings' | 'chat';

interface TabNavigationProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export function TabNavigation({ activeTab, onTabChange }: TabNavigationProps) {
  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'documents', label: 'Documents' },
    { id: 'indexing', label: 'Indexing' },
    { id: 'settings', label: 'Settings' },
    { id: 'chat', label: 'Chat Preview' },
  ];

  return (
    <div className="border-b border-border mb-6">
      <nav className="-mb-px flex space-x-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200 ${
              activeTab === tab.id
                ? 'border-gogol-cyan text-gogol-cyan'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:border-gogol-cyan/50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

