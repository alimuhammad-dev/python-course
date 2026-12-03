const refresh = document.querySelector("#refresh");
const states = [
  "pending",
  "confirmed",
  "out_for_delivery",
  "delivered",
  "cancelled",
];
const format = new Intl.NumberFormat();

async function updateOrders() {
  const recent = document.querySelector("#recent");
  const scope = document.querySelector("#scope");
  const note = document.querySelector("#order-note");
  try {
    const orders = await fetchData("/orders?limit=100");
    scope.textContent =
      "Based on the latest " + format.format(orders.length) + " orders";
    for (const state of states) {
      const count = orders.filter((order) => order.status === state).length;
      const value = document.getElementById(state);
      value.textContent = format.format(count);
      value.parentElement.style.setProperty(
        "--share",
        (orders.length ? (100 * count) / orders.length : 0) + "%",
      );
    }
    recent.replaceChildren();
    for (const order of orders.slice(0, 8)) {
      const row = recent.insertRow();
      row.insertCell().textContent = "#" + order.order_id;
      row.insertCell().textContent = order.customer_name;
      const badge = document.createElement("span");
      badge.className = "badge " + order.status;
      badge.textContent = order.status.replaceAll("_", " ");
      row.insertCell().append(badge);
    }
    note.textContent = orders.length ? "" : "No orders yet.";
  } catch (error) {
    recent.replaceChildren();
    for (const state of states) {
      const value = document.getElementById(state);
      value.textContent = "\u2014";
      value.parentElement.style.removeProperty("--share");
    }
    scope.textContent = "Order counts unavailable";
    note.textContent = "Could not load orders. " + error.message;
  }
}

async function updateStock() {
  const list = document.querySelector("#stock-watch");
  const note = document.querySelector("#stock-note");
  try {
    const products = await fetchData("/products?in_stock=false&limit=7");
    list.replaceChildren();
    for (const product of products.slice(0, 6)) {
      const item = document.createElement("li");
      const name = document.createElement("strong");
      const sku = document.createElement("small");
      name.textContent = product.name;
      sku.textContent =
        product.sku + (product.is_discontinued ? " / Discontinued" : "");
      item.append(name, sku);
      list.append(item);
    }
    note.textContent =
      products.length > 6
        ? "Showing the first 6 matches."
        : products.length
          ? ""
          : "All products have stock.";
  } catch (error) {
    list.replaceChildren();
    note.textContent = "Could not load stock. " + error.message;
  }
}

async function updateDashboard() {
  refresh.disabled = true;
  await Promise.all([updateOrders(), updateStock()]);
  refresh.disabled = false;
}
refresh.onclick = updateDashboard;
updateDashboard();
