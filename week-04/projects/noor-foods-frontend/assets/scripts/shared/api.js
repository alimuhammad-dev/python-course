let apiUrl = "http://127.0.0.1:8000";
if (location.pathname.startsWith("/store/")) {
  apiUrl = location.origin;
}

async function fetchData(path, method = "GET", payload) {
  const response = await fetch(apiUrl + path, {
    method,
    headers: payload ? { "Content-Type": "application/json" } : {},
    body: payload ? JSON.stringify(payload) : undefined,
  });
  if (response.status === 204) return;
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
