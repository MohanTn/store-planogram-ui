import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { PlanogramViewer } from '@store/planogram-ui';
import styles from './App.module.css';
const today = new Date().toISOString().split('T')[0];
const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0];
const DEFAULT_SETTINGS = {
    apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000',
    apiKey: import.meta.env.VITE_API_KEY ?? '',
    storeId: '',
    startDate: today,
    endDate: nextMonth,
};
export default function App() {
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [loaded, setLoaded] = useState(null);
    const canLoad = settings.apiBaseUrl.trim() !== '' &&
        settings.apiKey.trim() !== '' &&
        settings.storeId.trim() !== '' &&
        settings.startDate !== '' &&
        settings.endDate !== '';
    function handleChange(field, value) {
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
    return (_jsxs("div", { className: styles.layout, children: [_jsxs("aside", { className: styles.sidebar, "aria-label": "Planogram settings", children: [_jsxs("div", { className: styles.sidebarHeader, children: [_jsx("h1", { className: styles.sidebarTitle, children: "Planogram UI" }), _jsx("p", { className: styles.sidebarSubtitle, children: "Demo \u2014 connect to a local API" })] }), _jsxs("div", { className: styles.sidebarBody, children: [_jsxs("div", { className: styles.fieldGroup, children: [_jsx("label", { htmlFor: "apiBaseUrl", className: styles.label, children: "API Base URL" }), _jsx("input", { id: "apiBaseUrl", type: "url", className: styles.input, value: settings.apiBaseUrl, onChange: (e) => handleChange('apiBaseUrl', e.target.value), placeholder: "http://localhost:5000" })] }), _jsxs("div", { className: styles.fieldGroup, children: [_jsx("label", { htmlFor: "apiKey", className: styles.label, children: "API Key" }), _jsx("input", { id: "apiKey", type: "password", className: [styles.input, styles.passwordInput].join(' '), value: settings.apiKey, onChange: (e) => handleChange('apiKey', e.target.value), placeholder: "your-api-key-here", autoComplete: "off" })] }), _jsxs("div", { className: styles.fieldGroup, children: [_jsx("label", { htmlFor: "storeId", className: styles.label, children: "Store ID" }), _jsx("input", { id: "storeId", type: "text", className: styles.input, value: settings.storeId, onChange: (e) => handleChange('storeId', e.target.value), placeholder: "e.g. 550e8400-e29b-41d4-a716-446655440000" }), _jsx("p", { className: styles.helperText, children: "UUID from GET /api/v1/stores" }), _jsx("button", { type: "button", className: styles.prefillButton, onClick: handlePrefill, "aria-label": "Pre-fill with example store ID", children: "Use example Store ID" })] }), _jsxs("div", { className: styles.fieldGroup, children: [_jsx("span", { className: styles.label, children: "Date range" }), _jsxs("div", { className: styles.dateRow, children: [_jsxs("div", { children: [_jsx("label", { htmlFor: "startDate", className: styles.label, style: { fontSize: 11 }, children: "From" }), _jsx("input", { id: "startDate", type: "date", className: styles.input, value: settings.startDate, onChange: (e) => handleChange('startDate', e.target.value) })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "endDate", className: styles.label, style: { fontSize: 11 }, children: "To" }), _jsx("input", { id: "endDate", type: "date", className: styles.input, value: settings.endDate, onChange: (e) => handleChange('endDate', e.target.value) })] })] })] }), _jsx("button", { type: "button", className: styles.loadButton, onClick: handleLoad, disabled: !canLoad, "aria-disabled": !canLoad, children: "Load Planogram" }), _jsx("p", { className: styles.securityNote, children: "\u26A0\uFE0F API keys in this demo are for local development only. Do not use production credentials here." })] })] }), _jsx("main", { className: styles.main, "aria-label": "Planogram viewer", children: loaded ? (_jsxs(_Fragment, { children: [_jsxs("div", { className: styles.mainHeader, children: [_jsx("h2", { className: styles.mainTitle, children: "Store Planogram" }), _jsxs("p", { className: styles.mainSubtitle, children: [loaded.storeId, " \u00B7 ", loaded.startDate, " \u2013 ", loaded.endDate] })] }), _jsx(PlanogramViewer, { apiBaseUrl: loaded.apiBaseUrl, apiKey: loaded.apiKey, storeId: loaded.storeId, startDate: loaded.startDate, endDate: loaded.endDate }, loaded.key)] })) : (_jsxs("div", { className: styles.emptyState, role: "status", children: [_jsx("span", { className: styles.emptyIcon, "aria-hidden": "true", children: "\uD83D\uDDC2\uFE0F" }), _jsx("span", { className: styles.emptyText, children: "No planogram loaded" }), _jsx("span", { className: styles.emptyHint, children: "Fill in the settings panel and click Load Planogram" })] })) })] }));
}
//# sourceMappingURL=App.js.map