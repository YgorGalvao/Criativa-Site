import { API_BASE } from "./config.js";

async function j(url, opts){
  const res = await fetch(url, opts);
  const data = await res.json().catch(()=> ({}));
  if(!res.ok){
    const msg = data?.error ? String(data.error) : `http_${res.status}`;
    throw new Error(msg);
  }
  return data;
}

export const api = {
  health: () => j(`${API_BASE}/health`),

  listProducts: (params={}) => {
    const usp = new URLSearchParams();
    if(params.q) usp.set("q", params.q);
    if(params.category) usp.set("category", params.category);
    return j(`${API_BASE}/products?${usp.toString()}`);
  },
  getProduct: (id) => j(`${API_BASE}/products/${id}`),

  listReviews: () => j(`${API_BASE}/reviews`),
  sendReview: (payload) => j(`${API_BASE}/reviews`, { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify(payload)}),

  sendContact: (payload) => j(`${API_BASE}/contact`, { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify(payload)}),

  login: (payload) => j(`${API_BASE}/auth/login`, { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify(payload)}),

  adminListProducts: (token) => j(`${API_BASE}/products/admin/all`, { headers:{ Authorization:`Bearer ${token}` }}),
  adminCreateProduct: (token, payload) => j(`${API_BASE}/products`, { method:"POST", headers:{ "Content-Type":"application/json", Authorization:`Bearer ${token}` }, body: JSON.stringify(payload)}),
  adminUpdateProduct: (token, id, payload) => j(`${API_BASE}/products/${id}`, { method:"PUT", headers:{ "Content-Type":"application/json", Authorization:`Bearer ${token}` }, body: JSON.stringify(payload)}),
  adminDeleteProduct: (token, id) => j(`${API_BASE}/products/${id}`, { method:"DELETE", headers:{ Authorization:`Bearer ${token}` }}),

  adminListReviews: (token) => j(`${API_BASE}/reviews/admin/all`, { headers:{ Authorization:`Bearer ${token}` }}),
  adminApproveReview: (token, id) => j(`${API_BASE}/reviews/${id}/approve`, { method:"PUT", headers:{ Authorization:`Bearer ${token}` }}),
  adminDeleteReview: (token, id) => j(`${API_BASE}/reviews/${id}`, { method:"DELETE", headers:{ Authorization:`Bearer ${token}` }})
};
