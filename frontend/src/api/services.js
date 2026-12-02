
import api from "./client";

export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  me: () => api.get("/auth/me")
};

export const propertyAPI = {
  getAll: (params = {}) =>
    api.get("/properties", { params }),

  getById: (id) =>
    api.get(`/properties/${id}`),

  getMine: () =>
    api.get("/properties/mine"),

  create: (data) =>
    api.post("/properties", data),

  update: (id, data) =>
    api.patch(`/properties/${id}`, data),

  remove: (id) =>
    api.delete(`/properties/${id}`)
};

export const bookingAPI = {
  create: (data) =>
    api.post("/bookings", data),

  getMine: () =>
    api.get("/bookings/mine"),

  getHostBookings: () =>
    api.get("/bookings/host"),

  cancel: (id) =>
    api.patch(`/bookings/${id}/cancel`),

  availability: (propertyId) =>
    api.get(`/bookings/availability/${propertyId}`)
};

export const wishlistAPI = {
  getAll: () =>
    api.get("/wishlist"),

  add: (propertyId) =>
    api.post(`/wishlist/${propertyId}`),

  remove: (propertyId) =>
    api.delete(`/wishlist/${propertyId}`)
};

export const reviewAPI = {
  getAll: (propertyId) =>
    api.get(`/reviews/${propertyId}`),

  create: (propertyId, data) =>
    api.post(`/reviews/${propertyId}`, data)
};

export const analyticsAPI = {
  getHost: () =>
    api.get("/analytics/host")
};
