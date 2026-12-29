import { localBackend } from './localBackend.js';

// Online Backend URL from Vite env (e.g. https://duy-quang-bank-api.onrender.com)
// When omitted, requests use same-origin '/api' (Express full-stack or Vite dev proxy).
const RAW_API_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE = RAW_API_URL ? `${RAW_API_URL}/api` : '/api';
const HAS_EXPLICIT_BACKEND = Boolean(RAW_API_URL);

// Known static-only hosting domains (no Express server behind same-origin /api)
const IS_STATIC_HOST =
  !HAS_EXPLICIT_BACKEND &&
  typeof window !== 'undefined' &&
  (/\.github\.io$/i.test(window.location.hostname) || window.location.protocol === 'file:');

let useLocalMode = IS_STATIC_HOST;

export function getApiMode() {
  return {
    apiBase: API_BASE,
    mode: useLocalMode ? 'browser-local' : 'cloud-server',
  };
}

async function fetchWithColdStartRetry(url, fetchOpts, maxRetries = 2) {
  let lastErr;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetch(url, fetchOpts);
      if ([502, 503, 504].includes(res.status) && attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 3500 * (attempt + 1)));
        continue;
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (HAS_EXPLICIT_BACKEND && attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 3500 * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

async function request(path, options = {}, fallbackFn = null) {
  if (useLocalMode && fallbackFn && !HAS_EXPLICIT_BACKEND) {
    return fallbackFn();
  }

  try {
    const res = await fetchWithColdStartRetry(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
    const contentType = res.headers.get('content-type') || '';

    // Static web hosts without explicit VITE_API_URL often return 404 or HTML for /api/*
    if (
      !HAS_EXPLICIT_BACKEND &&
      (!contentType.includes('application/json') || (path === '/bootstrap' && res.status === 404))
    ) {
      if (fallbackFn) {
        useLocalMode = true;
        return fallbackFn();
      }
      throw new Error(`Lỗi hệ thống (${res.status})`);
    }

    if (!res.ok) {
      let errMsg = `Lỗi hệ thống (${res.status})`;
      try {
        const data = await res.json();
        if (data && data.error) errMsg = data.error;
      } catch {
        // ignore json parse failure
      }
      throw new Error(errMsg);
    }

    return await res.json();
  } catch (err) {
    // Only fall back to browser storage when no explicit remote backend URL was configured
    if (
      !HAS_EXPLICIT_BACKEND &&
      fallbackFn &&
      (err instanceof TypeError || /Failed to fetch|NetworkError/i.test(err.message))
    ) {
      useLocalMode = true;
      return fallbackFn();
    }
    throw err;
  }
}

export const api = {
  bootstrap: () => request('/bootstrap', {}, () => localBackend.bootstrap()),
  getEmployees: () => request('/employees', {}, () => localBackend.getEmployees()),
  getEmployeeHistory: (id) =>
    request(`/employees/${id}/history`, {}, () => localBackend.getEmployeeHistory(id)),
  updateEmployee: (id, payload) =>
    request(
      `/employees/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      () => localBackend.updateEmployee(id, payload)
    ),
  getTasks: () => request('/tasks', {}, () => localBackend.getTasks()),
  createTask: (payload) =>
    request(
      '/tasks',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.createTask(payload)
    ),
  updateTask: (id, payload) =>
    request(
      `/tasks/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      () => localBackend.updateTask(id, payload)
    ),
  getMeetings: () => request('/meetings', {}, () => localBackend.getMeetings()),
  saveMeeting: (payload) =>
    request(
      '/meetings',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.saveMeeting(payload)
    ),
  getLiveReport: (type) =>
    request(`/reports/live/${type}`, {}, () => localBackend.getLiveReport(type)),
  generateReport: (payload) =>
    request(
      '/reports/generate',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.generateReport(payload)
    ),
  getPayroll: () => request('/payroll', {}, () => localBackend.getPayroll()),
  runPayroll: (payload) =>
    request(
      '/payroll/run',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.runPayroll(payload)
    ),
  createCustomerSim: (payload) =>
    request(
      '/customers/simulate',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.createCustomerSim(payload)
    ),
  createVipBooking: (payload) =>
    request(
      '/vip-bookings',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.createVipBooking(payload)
    ),
  updateVipBooking: (id, payload) =>
    request(
      `/vip-bookings/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      () => localBackend.updateVipBooking(id, payload)
    ),
  resetSystem: () =>
    request('/system/reset', { method: 'POST' }, () => localBackend.resetSystem()),

  // Additive HR, CRM, Maintenance, Enterprise & Auto Mode endpoints
  checkinAll: () =>
    request('/hr/attendance/checkin-all', { method: 'POST' }, () => localBackend.checkinAll()),
  checkinEmployee: (payload) =>
    request(
      '/hr/attendance',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.checkinEmployee(payload)
    ),
  createLeave: (payload) =>
    request(
      '/hr/leaves',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.createLeave(payload)
    ),
  updateLeave: (id, payload) =>
    request(
      `/hr/leaves/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      () => localBackend.updateLeave(id, payload)
    ),
  createRecruitment: (payload) =>
    request(
      '/hr/recruitment',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.createRecruitment(payload)
    ),
  updateRecruitment: (id, payload) =>
    request(
      `/hr/recruitment/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      () => localBackend.updateRecruitment(id, payload)
    ),
  createTraining: (payload) =>
    request(
      '/hr/training',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.createTraining(payload)
    ),
  updateTraining: (id, payload) =>
    request(
      `/hr/training/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      () => localBackend.updateTraining(id, payload)
    ),
  updateShift: (employeeId, payload) =>
    request(
      `/hr/shifts/${employeeId}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      () => localBackend.updateShift(employeeId, payload)
    ),
  createHonor: (payload) =>
    request(
      '/hr/honors',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.createHonor(payload)
    ),

  createCrmCustomer: (payload) =>
    request(
      '/crm/customers',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.createCrmCustomer(payload)
    ),
  createAppointment: (payload) =>
    request(
      '/crm/appointments',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.createAppointment(payload)
    ),
  createComplaint: (payload) =>
    request(
      '/crm/complaints',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.createComplaint(payload)
    ),
  updateComplaint: (id, payload) =>
    request(
      `/crm/complaints/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      () => localBackend.updateComplaint(id, payload)
    ),
  createSurvey: (payload) =>
    request(
      '/crm/surveys',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.createSurvey(payload)
    ),

  createMaintenance: (payload) =>
    request(
      '/fleet/maintenance',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.createMaintenance(payload)
    ),
  updateMaintenance: (id, payload) =>
    request(
      `/fleet/maintenance/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      () => localBackend.updateMaintenance(id, payload)
    ),

  createEnterpriseRecord: (payload) =>
    request(
      '/enterprise',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.createEnterpriseRecord(payload)
    ),
  updateEnterpriseRecord: (id, payload) =>
    request(
      `/enterprise/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      () => localBackend.updateEnterpriseRecord(id, payload)
    ),

  logAutoMode: (payload) =>
    request(
      '/auto-mode/log',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.logAutoMode(payload)
    ),

  getBirthdayEvents: () =>
    request('/birthday-events', {}, () => localBackend.getBirthdayEvents()),
  saveBirthdayEvent: (payload) =>
    request(
      '/birthday-events',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localBackend.saveBirthdayEvent(payload)
    ),
};
