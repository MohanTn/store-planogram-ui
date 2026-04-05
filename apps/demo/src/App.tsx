import React, { useState } from 'react';
import { PlanogramViewer } from '@store/planogram-ui';
import styles from './App.module.css';

interface Settings {
  apiBaseUrl: string;
  apiKey: string;
  storeId: string;
  startDate: string;
  endDate: string;
}

interface LoadedConfig extends Settings {
  key: number;
}

const today = new Date().toISOString().split('T')[0];
const nextMonth = new Date(Date.now() + 30 * 86_400_000).toISOString().split('T')[0];

const DEFAULT_SETTINGS: Settings = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000',
  apiKey: import.meta.env.VITE_API_KEY ?? '',
  storeId: '',
  startDate: today,
  endDate: nextMonth,
};

export default function App() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState<LoadedConfig | null>(null);

  const canLoad =
    settings.apiBaseUrl.trim() !== '' &&
    settings.apiKey.trim() !== '' &&
    settings.storeId.trim() !== '' &&
    settings.startDate !== '' &&
    settings.endDate !== '';

  function handleChange(field: keyof Settings, value: string) {
    setSettings((prev) => ({ ...prev, [field]: value }));
  }

  function handleLoad() {
    setLoaded({ ...settings, key: Date.now() });
  }

  function handlePrefill() {
    setSettings((prev) => ({
      ...prev,
      storeId: '550e8400-e29b-41d4-a716-446655440000',
    }));
  }

  return (
    <div className={styles.layout}>
      {/* Settings sidebar */}
      <aside className={styles.sidebar} aria-label="Planogram settings">
        <div className={styles.sidebarHeader}>
          <h1 className={styles.sidebarTitle}>Planogram UI</h1>
          <p className={styles.sidebarSubtitle}>Demo — connect to a local API</p>
        </div>

        <div className={styles.sidebarBody}>
          {/* API Base URL */}
          <div className={styles.fieldGroup}>
            <label htmlFor="apiBaseUrl" className={styles.label}>
              API Base URL
            </label>
            <input
              id="apiBaseUrl"
              type="url"
              className={styles.input}
              value={settings.apiBaseUrl}
              onChange={(e) => handleChange('apiBaseUrl', e.target.value)}
              placeholder="http://localhost:5000"
            />
          </div>

          {/* API Key */}
          <div className={styles.fieldGroup}>
            <label htmlFor="apiKey" className={styles.label}>
              API Key
            </label>
            <input
              id="apiKey"
              type="password"
              className={[styles.input, styles.passwordInput].join(' ')}
              value={settings.apiKey}
              onChange={(e) => handleChange('apiKey', e.target.value)}
              placeholder="your-api-key-here"
              autoComplete="off"
            />
          </div>

          {/* Store ID */}
          <div className={styles.fieldGroup}>
            <label htmlFor="storeId" className={styles.label}>
              Store ID
            </label>
            <input
              id="storeId"
              type="text"
              className={styles.input}
              value={settings.storeId}
              onChange={(e) => handleChange('storeId', e.target.value)}
              placeholder="e.g. 550e8400-e29b-41d4-a716-446655440000"
            />
            <p className={styles.helperText}>
              UUID from GET /api/v1/stores
            </p>
            <button
              type="button"
              className={styles.prefillButton}
              onClick={handlePrefill}
              aria-label="Pre-fill with example store ID"
            >
              Use example Store ID
            </button>
          </div>

          {/* Date range */}
          <div className={styles.fieldGroup}>
            <span className={styles.label}>Date range</span>
            <div className={styles.dateRow}>
              <div>
                <label htmlFor="startDate" className={styles.label} style={{ fontSize: 11 }}>
                  From
                </label>
                <input
                  id="startDate"
                  type="date"
                  className={styles.input}
                  value={settings.startDate}
                  onChange={(e) => handleChange('startDate', e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="endDate" className={styles.label} style={{ fontSize: 11 }}>
                  To
                </label>
                <input
                  id="endDate"
                  type="date"
                  className={styles.input}
                  value={settings.endDate}
                  onChange={(e) => handleChange('endDate', e.target.value)}
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            className={styles.loadButton}
            onClick={handleLoad}
            disabled={!canLoad}
            aria-disabled={!canLoad}
          >
            Load Planogram
          </button>

          <p className={styles.securityNote}>
            ⚠️ API keys in this demo are for local development only.
            Do not use production credentials here.
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main className={styles.main} aria-label="Planogram viewer">
        {loaded ? (
          <>
            <div className={styles.mainHeader}>
              <h2 className={styles.mainTitle}>Store Planogram</h2>
              <p className={styles.mainSubtitle}>
                {loaded.storeId} · {loaded.startDate} – {loaded.endDate}
              </p>
            </div>
            <PlanogramViewer
              key={loaded.key}
              apiBaseUrl={loaded.apiBaseUrl}
              apiKey={loaded.apiKey}
              storeId={loaded.storeId}
              startDate={loaded.startDate}
              endDate={loaded.endDate}
            />
          </>
        ) : (
          <div className={styles.emptyState} role="status">
            <span className={styles.emptyIcon} aria-hidden="true">🗂️</span>
            <span className={styles.emptyText}>No planogram loaded</span>
            <span className={styles.emptyHint}>
              Fill in the settings panel and click Load Planogram
            </span>
          </div>
        )}
      </main>
    </div>
  );
}
