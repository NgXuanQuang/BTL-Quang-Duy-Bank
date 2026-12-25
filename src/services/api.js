const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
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
  return res.json();
}

export const api = {
  bootstrap: () => request('/bootstrap'),
  getEmployees: () => request('/employees'),
  getEmployeeHistory: (id) => request(`/employees/${id}/history`),
  updateEmployee: (id, payload) =>
    request(`/employees/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  getTasks: () => request('/tasks'),
  createTask: (payload) =>
    request('/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  updateTask: (id, payload) =>
    request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  getMeetings: () => request('/meetings'),
  saveMeeting: (payload) =>
    request('/meetings', { method: 'POST', body: JSON.stringify(payload) }),
  getLiveReport: (type) => request(`/reports/live/${type}`),
  generateReport: (payload) =>
    request('/reports/generate', { method: 'POST', body: JSON.stringify(payload) }),
  getPayroll: () => request('/payroll'),
  runPayroll: (payload) =>
    request('/payroll/run', { method: 'POST', body: JSON.stringify(payload) }),
  createCustomerSim: (payload) =>
    request('/customers/simulate', { method: 'POST', body: JSON.stringify(payload) }),
  createVipBooking: (payload) =>
    request('/vip-bookings', { method: 'POST', body: JSON.stringify(payload) }),
  updateVipBooking: (id, payload) =>
    request(`/vip-bookings/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  resetSystem: () => request('/system/reset', { method: 'POST' }),

  // Additive HR, CRM, Maintenance, Enterprise & Auto Mode endpoints
  checkinAll: () => request('/hr/attendance/checkin-all', { method: 'POST' }),
  checkinEmployee: (payload) =>
    request('/hr/attendance', { method: 'POST', body: JSON.stringify(payload) }),
  createLeave: (payload) =>
    request('/hr/leaves', { method: 'POST', body: JSON.stringify(payload) }),
  updateLeave: (id, payload) =>
    request(`/hr/leaves/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  createRecruitment: (payload) =>
    request('/hr/recruitment', { method: 'POST', body: JSON.stringify(payload) }),
  updateRecruitment: (id, payload) =>
    request(`/hr/recruitment/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  createTraining: (payload) =>
    request('/hr/training', { method: 'POST', body: JSON.stringify(payload) }),
  updateTraining: (id, payload) =>
    request(`/hr/training/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  updateShift: (employeeId, payload) =>
    request(`/hr/shifts/${employeeId}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  createHonor: (payload) =>
    request('/hr/honors', { method: 'POST', body: JSON.stringify(payload) }),

  createCrmCustomer: (payload) =>
    request('/crm/customers', { method: 'POST', body: JSON.stringify(payload) }),
  createAppointment: (payload) =>
    request('/crm/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  createComplaint: (payload) =>
    request('/crm/complaints', { method: 'POST', body: JSON.stringify(payload) }),
  updateComplaint: (id, payload) =>
    request(`/crm/complaints/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  createSurvey: (payload) =>
    request('/crm/surveys', { method: 'POST', body: JSON.stringify(payload) }),

  createMaintenance: (payload) =>
    request('/fleet/maintenance', { method: 'POST', body: JSON.stringify(payload) }),
  updateMaintenance: (id, payload) =>
    request(`/fleet/maintenance/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  createEnterpriseRecord: (payload) =>
    request('/enterprise', { method: 'POST', body: JSON.stringify(payload) }),
  updateEnterpriseRecord: (id, payload) =>
    request(`/enterprise/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  logAutoMode: (payload) =>
    request('/auto-mode/log', { method: 'POST', body: JSON.stringify(payload) }),
};
