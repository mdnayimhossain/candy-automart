/**
 * Candy AutoMart — Frontend API Client
 * Connects the frontend storefront and Owner Admin Panel to the Python + SQLite backend.
 */
window.CANDY_API = (function () {
  const isHttp = window.location.protocol.startsWith("http");

  async function request(url, options = {}) {
    if (!isHttp) throw new Error("Offline file:// mode");
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  return {
    isHttp,
    health: () => request("/api/health"),
    getConfig: () => request("/api/config"),
    updateConfig: (payload) =>
      request("/api/config", { method: "PUT", body: JSON.stringify(payload) }),
    getCatalog: () => request("/api/catalog"),
    createProduct: (payload) =>
      request("/api/products", { method: "POST", body: JSON.stringify(payload) }),
    deleteProduct: (id) =>
      request(`/api/products/${encodeURIComponent(id)}`, { method: "DELETE" }),
    createOrder: (payload) =>
      request("/api/orders", { method: "POST", body: JSON.stringify(payload) }),
    getOrders: (query = "") =>
      request(`/api/orders${query ? `?query=${encodeURIComponent(query)}` : ""}`),
    updateOrderStatus: (id, status) =>
      request(`/api/orders/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    createInquiry: (payload) =>
      request("/api/inquiries", { method: "POST", body: JSON.stringify(payload) }),
    getInquiries: () => request("/api/inquiries"),
    getStats: () => request("/api/stats"),
    registerUser: (payload) =>
      request("/api/auth/register", { method: "POST", body: JSON.stringify(payload) }),
    loginUser: (payload) =>
      request("/api/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  };
})();
