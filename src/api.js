import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const api = axios.create({ baseURL: API_BASE_URL, timeout: 60000, headers: { "Content-Type": "application/json" } });

export const getLogs = (params = {}) => api.get("/api/logs", { params }).then(r => r.data);
export const getStats = () => api.get("/api/stats").then(r => r.data);
export const getTimeline = (hours = 24) => api.get("/api/stats/timeline", { params: { hours } }).then(r => r.data);
export const getAlerts = (unread = false) => api.get("/api/alerts", { params: { unread } }).then(r => r.data);
export const markAlertRead = id => api.post(`/api/alerts/${id}/read`).then(r => r.data);

// Endpoints de escrita preparados para um CRUD completo de logs.
// Eles podem ser conectados ao backend do TCC sem alterar a interface.
export const createLog = payload => api.post("/api/logs", payload).then(r => r.data);
export const updateLog = (id, payload) => api.put(`/api/logs/${id}`, payload).then(r => r.data);
export const patchLog = (id, payload) => api.patch(`/api/logs/${id}`, payload).then(r => r.data);
export const deleteLog = id => api.delete(`/api/logs/${id}`).then(r => r.data);
export const healthCheck = () => api.get("/api/health").then(r => r.data);

export const getCollectors = () => api.get("/api/collectors").then(r => r.data);
export const exportLogsTxt = (params = {}) => { const qs = new URLSearchParams(Object.entries(params).filter(([,v]) => v !== undefined && v !== "")).toString(); return `${API_BASE_URL}/api/logs/export.txt${qs ? `?${qs}` : ""}`; };

export const generateDemoEvent = () => api.post("/api/demo/tick").then(r => r.data);
