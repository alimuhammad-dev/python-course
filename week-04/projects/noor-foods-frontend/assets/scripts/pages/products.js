const form = document.querySelector("#search-form");
const categoriesById = new Map();

const loadProducts = createPager(
  "/products",
  (p) => {
    const stock = p.is_discontinued
      ? "Discontinued"
      : p.stock_quantity
        ? p.stock_quantity + " in stock"
        : "Out of stock";
    addCard({
      title: p.name,
      image: categoryImage(categoriesById.get(p.category_id)),
      imageUrl: categoriesById.get(p.category_id)?.image_url,
      key: p.sku,
      detail: "Rs " + Number(p.unit_price).toLocaleString("en-PK"),
      facts: [
        [
          "Category",
          categoriesById.get(p.category_id)?.name || "#" + p.category_id,
        ],
        ["Added", p.added_on],
      ],
      id: p.product_id,
      status: stock,
      tone: p.is_discontinued
        ? "inactive"
        : p.stock_quantity
          ? "available"
          : "unavailable",
    });
  },
  "No products found.",
);

const resource = {
  name: "product",
  path: "/products",
  async prepare(editing) {
    const [categories, suppliers] = await Promise.all([
      fetchData("/categories"),
      fetchData("/products/suppliers"),
    ]);
    return () => {
      setOptions(
        fields.elements.category_id,
        categories.map((c) => [c.category_id, c.name]),
      );
      setOptions(
        fields.elements.supplier_id,
        suppliers.map((s) => [s.id, s.name]),
      );
      fields.elements.sku.disabled = editing;
    };
  },
  details(p) {
    return [
      p.name,
      "SKU: " + p.sku,
      "Unit price: Rs " + p.unit_price,
      "Stock: " + p.stock_quantity,
      "Added: " + p.added_on,
      ...Object.entries(p.attributes).map(
        ([k, v]) => k + ": " + JSON.stringify(v),
      ),
    ].join("\n");
  },
  reload: loadProducts,
};

async function initializeProducts() {
  const select = form.elements.category_id;
  try {
    const categories = await fetchData("/categories");
    for (const c of categories) {
      select.add(new Option(c.name, c.category_id));
      categoriesById.set(c.category_id, c);
    }
  } catch {
    select.disabled = true;
    select.options[0].textContent = "Categories unavailable";
  }
  await loadProducts();
}
initializeProducts();
