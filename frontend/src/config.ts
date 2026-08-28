// Centralized runtime config for the frontend
// Uses the CRA env var REACT_APP_API_URL when available, otherwise falls back to localhost:8001
export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8001';
