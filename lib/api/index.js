const API_BASE = '/api';

export const api = {
  news: {
    getAll: () => fetch(`${API_BASE}/news`).then(r => r.json()),
    getById: (id) => fetch(`${API_BASE}/news/${id}`).then(r => r.json()),
    create: (data) => fetch(`${API_BASE}/news`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    update: (id, data) => fetch(`${API_BASE}/news/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    delete: (id) => fetch(`${API_BASE}/news/${id}`, { method: 'DELETE' })
  },
  activities: {
    getAll: () => fetch(`${API_BASE}/activities`).then(r => r.json()),
    getById: (id) => fetch(`${API_BASE}/activities/${id}`).then(r => r.json()),
    create: (data) => fetch(`${API_BASE}/activities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    update: (id, data) => fetch(`${API_BASE}/activities/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    delete: (id) => fetch(`${API_BASE}/activities/${id}`, { method: 'DELETE' })
  },
  gallery: {
    getAll: () => fetch(`${API_BASE}/gallery`).then(r => r.json()),
    getById: (id) => fetch(`${API_BASE}/gallery/${id}`).then(r => r.json()),
    upload: (data) => fetch(`${API_BASE}/gallery/upload`, {
      method: 'POST',
      body: data
    }).then(r => r.json()),
    delete: (id) => fetch(`${API_BASE}/gallery/${id}`, { method: 'DELETE' })
  }
}; 