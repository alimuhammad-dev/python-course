let apiUrl = "http://127.0.0.1:8001";
if (location.pathname.startsWith("/store/")) {
  apiUrl = location.origin;
}

async function fetchData(path, method = "GET", payload) {
  const token = sessionStorage.getItem("noor-token");
  const headers = payload ? { "Content-Type": "application/json" } : {};
  if (token) headers.Authorization = "Bearer " + token;
  const response = await fetch(apiUrl + path, {
    method,
    headers,
    body: payload ? JSON.stringify(payload) : undefined,
  });
  if (response.status === 204) return;
  if (response.status === 401 && document.body.dataset.role) {
    sessionStorage.removeItem("noor-token");
    location.replace(document.body.dataset.role + "-login.html");
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const detail = Array.isArray(body.detail)
      ? body.detail
          .map((issue) => issue.loc.slice(1).join(".") + ": " + issue.msg)
          .join("; ")
      : body.detail;
    throw new Error(detail || "Request failed (" + response.status + ")");
  }
  return response.json();
}

async function fetchPages(path, params = new URLSearchParams()) {
  const query = new URLSearchParams(params);
  const records = [];
  query.set("limit", 100);
  while (true) {
    query.set("offset", records.length);
    const page = await fetchData(path + "?" + query);
    records.push(...page);
    if (page.length < 100) return records;
  }
}
