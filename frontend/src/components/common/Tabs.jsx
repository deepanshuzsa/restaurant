export default function Tabs({ tabs = [], active, onChange, className = '' }) {
  return (
    <div className={`erp-segmented-tabs ${className}`} role="tablist">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = active === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`erp-segmented-tab ${isActive ? 'active' : ''}`}
            onClick={() => onChange(tab.key)}
          >
            {Icon && <Icon size={15} />}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className="px-1.5 py-0 rounded-pill font-mono"
                style={{
                  fontSize: '0.68rem',
                  background: isActive ? 'rgba(255,255,255,0.22)' : 'var(--border-subtle)',
                  color: isActive ? 'inherit' : 'var(--text-muted)',
                }}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
