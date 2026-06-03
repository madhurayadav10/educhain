const API_BASE =
"http://localhost:5000/api";

const getToken = () =>
  localStorage.getItem("educhain_token");

const request = async (endpoint, options = {}) => {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text);
  }

  return response.json();
};

const api = {
  getDocuments: () => request("/documents"),

  getSharedDocuments: () =>
    request("/documents/institute/shared"),

  getStudents: () => request("/students"),

  get: (endpoint) => request(endpoint),
};

export default api;

