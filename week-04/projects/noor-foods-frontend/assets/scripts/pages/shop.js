const byId = (id) => document.getElementById(id);
const money = (value) => "Rs " + Number(value).toLocaleString("en-PK");
let cartKey;
let products = [];
let categories = new Map();
let cart = new Map();
let busy = false;


function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(label, action, disabled, description) {
  const node = element("button", label);
  node.type = "button";
  node.disabled = disabled || busy;
  if (description) node.setAttribute("aria-label", description);
  node.onclick = action;
  return node;
}

function changeQuantity(id, amount) {
  if (busy) return;
  const quantity = (cart.get(id) || 0) + amount;
  if (quantity > 0) cart.set(id, quantity);
  else cart.delete(id);
  persistCart();
  byId("notice").textContent = "";
  render();
}

function persistCart() {
  try { localStorage.setItem(cartKey, JSON.stringify([...cart])); } catch { /* Keep the in-memory cart. */ }
}

function renderCatalog() {
  const query = byId("search").value.trim().toLowerCase();
  const categoryId = byId("category").value;
  const rows = products.filter(p => !p.is_discontinued &&
    (!categoryId || String(p.category_id) === categoryId) &&
    (!byId("available").checked || p.stock_quantity > 0) &&
    (p.name + " " + p.sku).toLowerCase().includes(query));
  const sort = byId("sort").value;
  if (sort === "name") rows.sort((a,b) => a.name.localeCompare(b.name));
  if (sort === "low") rows.sort((a,b) => a.unit_price - b.unit_price);
  if (sort === "high") rows.sort((a,b) => b.unit_price - a.unit_price);
  byId("count").textContent = rows.length ? rows.length + " products" : "No matching products.";
  const cards = rows.map(p => {
    const category = categories.get(p.category_id);
    const card = element("article", undefined, "card");
    const photo = element("img");
    photo.alt = "";
    photo.loading = "lazy";
    const fallback = "assets/images/" + categoryImage(category) + ".jpg";
    photo.addEventListener("error", () => { photo.src = fallback; }, {once:true});
    photo.src = categoryImageUrl(category) || fallback;
    const info = element("div", undefined, "info");
    const buy = element("div", undefined, "buy");
    buy.append(element("strong", money(p.unit_price)), button(p.stock_quantity ? "+ Add" : "Sold out",
      () => changeQuantity(p.product_id, 1), (cart.get(p.product_id) || 0) >= p.stock_quantity, "Add " + p.name));
    info.append(element("small", category?.name || "Grocery"), element("h3", p.name), buy);
    card.append(photo, info);
    return card;
  });
  byId("grid").replaceChildren(...cards);
}

function renderCart() {
  let subtotal = 0;
  let units = 0;
  let valid = cart.size > 0;
  const lines = [];
  for (const [id, qty] of cart) {
    const product = products.find(p => p.product_id === id);
    const name = product?.name || "Unavailable product #" + id;
    const stock = product && !product.is_discontinued ? product.stock_quantity : 0;
    units += qty;
    subtotal += Number(product?.unit_price || 0) * qty;
    const line = element("div", undefined, "line");
    line.append(element("strong", name));
    if (qty > stock) {
      valid = false;
      line.append(element("div", stock + " available. Please update your cart."));
    }
    const controls = element("div", undefined, "line-actions");
    const remove = button("Remove", () => changeQuantity(id, -qty), false, "Remove " + name);
    remove.className = "remove";
    controls.append(button("−", () => changeQuantity(id, -1), false, "Decrease " + name),
      element("span", qty), button("+", () => changeQuantity(id, 1), qty >= stock, "Increase " + name), remove);
    line.append(controls);
    lines.push(line);
  }
  byId("lines").replaceChildren(...(lines.length ? lines : [element("p", "Your cart is empty.")]));
  byId("subtotal").textContent = money(subtotal);
  byId("bag").textContent = "Cart (" + units + ")";
  byId("place").disabled = busy || !valid;
  byId("place").textContent = busy ? "Placing order…" : "Place order";
}

function render() {
  renderCatalog();
  renderCart();
}

async function loadCatalog() {
  const [rows, groups] = await Promise.all([fetchPages("/products"), fetchData("/categories")]);
  products = rows;
  categories = new Map(groups.map(c => [c.category_id, c]));
  const selected = byId("category").value;
  byId("category").replaceChildren(new Option("All categories", ""), ...groups.map(c => new Option(c.name, c.category_id)));
  byId("category").value = selected;
  render();
}

byId("checkout").onsubmit = async event => {
  event.preventDefault();
  if (busy || byId("place").disabled) return;
  busy = true;
  const payload = {
    items: [...cart].map(([product_id, quantity]) => ({product_id, quantity})) };
  render();
  try {
    const order = await fetchData("/orders/checkout", "POST", payload);
    cart.clear();
    persistCart();
    byId("notice").textContent = "Order #" + order.order_id + " placed.";
  } catch (error) {
    byId("notice").textContent = error.message;
  } finally {
    try { await loadCatalog(); }
    catch { byId("notice").textContent += " Refresh the page for current stock."; }
    busy = false;
    render();
  }
};
for (const id of ["search", "category", "sort", "available"]) byId(id).oninput = renderCatalog;
async function startShop() {
  const account = await pageAccount;
  if (!account) return;
  cartKey = "noor-foods-cart-" + account.customer_id;
  byId("buyer").textContent = "Ordering as " + account.email;
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey) || "[]");
    cart = new Map(saved.filter(([id, qty]) => Number.isInteger(id) && Number.isInteger(qty) && qty > 0));
  } catch { /* Storage may be unavailable in private browsing. */ }
  await loadCatalog();
}
startShop().catch(error => { byId("count").textContent = "Could not load products. " + error.message; });
