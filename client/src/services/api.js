/**
 * QRShield AI — REST API Client Service
 * Connects Frontend components to Node.js/Express Backend with automatic graceful fallbacks
 */

import { securityOperations } from '../data/sampleOperations.js';
import { dashboardMetrics, recentScansData, threatDistribution } from '../data/sampleData.js';

/**
 * Fetch dynamic operations from backend
 */
export const fetchOperations = async () => {
  try {
    const res = await fetch('/api/operations');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.operations || securityOperations;
  } catch (err) {
    console.warn('[QRShield API] Operations fallback:', err.message);
    return securityOperations;
  }
};

/**
 * Fetch live or standby dashboard statistics
 */
export const fetchDashboardStats = async () => {
  try {
    const res = await fetch('/api/stats');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return {
      metrics: data.metrics || dashboardMetrics,
      threatDistribution: data.threatDistribution || threatDistribution,
      isDemoData: Boolean(data.isDemoData),
      source: data.source || 'Local Database'
    };
  } catch (err) {
    console.warn('[QRShield API] Stats fallback:', err.message);
    return {
      metrics: dashboardMetrics,
      threatDistribution: threatDistribution,
      isDemoData: true,
      source: 'Standby Telemetry Store'
    };
  }
};

/**
 * Fetch scan history with search and risk filters
 */
export const fetchScanHistory = async ({ search = '', riskLevel = 'All' } = {}) => {
  try {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (riskLevel && riskLevel !== 'All') params.append('riskLevel', riskLevel);

    const res = await fetch(`/api/history?${params.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return {
      scans: data.scans || recentScansData,
      source: data.source || 'Local Database'
    };
  } catch (err) {
    console.warn('[QRShield API] History fallback:', err.message);
    let fallback = recentScansData;
    if (riskLevel && riskLevel !== 'All') {
      fallback = fallback.filter(s => s.riskLevel === riskLevel);
    }
    if (search) {
      const q = search.toLowerCase();
      fallback = fallback.filter(s =>
        s.rawContent.toLowerCase().includes(q) ||
        s.domain.toLowerCase().includes(q) ||
        s.scanId.toLowerCase().includes(q)
      );
    }
    return {
      scans: fallback,
      source: 'Offline Demonstration Cache'
    };
  }
};

/**
 * Persist a scan record to backend database
 */
export const saveScanRecord = async (rawContent, filename = 'Uploaded_QR.png') => {
  try {
    const res = await fetch('/api/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rawContent, filename })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[QRShield API] Save scan notice:', err.message);
    return { success: false, error: err.message };
  }
};

/**
 * Delete a scan record
 */
export const deleteScanRecord = async (scanId) => {
  try {
    const res = await fetch(`/api/history/${scanId}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[QRShield API] Delete scan notice:', err.message);
    return { success: false, error: err.message };
  }
};
