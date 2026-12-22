export async function apiRequest(url, options = {}) {
  const config = {
    credentials: 'include',
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers || {}),
    },
    ...options,
  };

  if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
    config.body = JSON.stringify(config.body);
  }

  const res = await fetch(url, config);
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.details = data?.details || null;
    throw err;
  }
  return data;
}

export const publicApi = {
  getBootstrap: () => apiRequest('/api/public/bootstrap'),
  submitInquiry: (payload) =>
    apiRequest('/api/public/inquiries', { method: 'POST', body: payload }),
};

export const authApi = {
  me: () => apiRequest('/api/auth/me'),
  login: (email, password) =>
    apiRequest('/api/auth/login', { method: 'POST', body: { email, password } }),
  logout: () => apiRequest('/api/auth/logout', { method: 'POST' }),
  changePassword: (current_password, new_password) =>
    apiRequest('/api/auth/change-password', {
      method: 'POST',
      body: { current_password, new_password },
    }),
};

export const adminApi = {
  overview: () => apiRequest('/api/admin/overview'),
  getContent: () => apiRequest('/api/admin/content'),
  saveContent: (items) =>
    apiRequest('/api/admin/content', { method: 'PUT', body: { items } }),

  listServiceCategories: () => apiRequest('/api/admin/service-categories'),
  createServiceCategory: (body) =>
    apiRequest('/api/admin/service-categories', { method: 'POST', body }),
  updateServiceCategory: (id, body) =>
    apiRequest(`/api/admin/service-categories/${id}`, { method: 'PUT', body }),
  deleteServiceCategory: (id) =>
    apiRequest(`/api/admin/service-categories/${id}`, { method: 'DELETE' }),

  listServices: () => apiRequest('/api/admin/services'),
  createService: (body) => apiRequest('/api/admin/services', { method: 'POST', body }),
  updateService: (id, body) =>
    apiRequest(`/api/admin/services/${id}`, { method: 'PUT', body }),
  deleteService: (id) =>
    apiRequest(`/api/admin/services/${id}`, { method: 'DELETE' }),

  listProductCategories: () => apiRequest('/api/admin/product-categories'),
  createProductCategory: (body) =>
    apiRequest('/api/admin/product-categories', { method: 'POST', body }),
  updateProductCategory: (id, body) =>
    apiRequest(`/api/admin/product-categories/${id}`, { method: 'PUT', body }),
  deleteProductCategory: (id) =>
    apiRequest(`/api/admin/product-categories/${id}`, { method: 'DELETE' }),

  listProducts: () => apiRequest('/api/admin/products'),
  createProduct: (body) => apiRequest('/api/admin/products', { method: 'POST', body }),
  updateProduct: (id, body) =>
    apiRequest(`/api/admin/products/${id}`, { method: 'PUT', body }),
  deleteProduct: (id) =>
    apiRequest(`/api/admin/products/${id}`, { method: 'DELETE' }),

  listBanners: () => apiRequest('/api/admin/banners'),
  createBanner: (body) => apiRequest('/api/admin/banners', { method: 'POST', body }),
  updateBanner: (id, body) =>
    apiRequest(`/api/admin/banners/${id}`, { method: 'PUT', body }),
  deleteBanner: (id) => apiRequest(`/api/admin/banners/${id}`, { method: 'DELETE' }),

  listInquiries: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.status) qs.set('status', params.status);
    if (params.type) qs.set('type', params.type);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest(`/api/admin/inquiries${suffix}`);
  },
  updateInquiry: (id, body) =>
    apiRequest(`/api/admin/inquiries/${id}`, { method: 'PUT', body }),
  deleteInquiry: (id) =>
    apiRequest(`/api/admin/inquiries/${id}`, { method: 'DELETE' }),

  listMedia: () => apiRequest('/api/admin/media'),
  uploadMedia: (formData) =>
    apiRequest('/api/admin/media', { method: 'POST', body: formData }),
  updateMediaAlt: (id, body) =>
    apiRequest(`/api/admin/media/${id}`, { method: 'PUT', body }),
  deleteMedia: (id) => apiRequest(`/api/admin/media/${id}`, { method: 'DELETE' }),
};
