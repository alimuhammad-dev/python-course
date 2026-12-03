const searchInput = fields.elements.customer_search;
let searchVersion = 0;
let searchTimer;
function customerChoices(customers) {
  setOptions(
    fields.elements.customer_id,
    customers.map((c) => [c.id, c.name + " (#" + c.id + ")"]),
  );
}
searchInput.oninput = () => {
  const version = ++searchVersion;
  const modal = dialogVersion;
  const select = fields.elements.customer_id;
  select.replaceChildren(new Option("Searching...", ""));
  clearTimeout(searchTimer);
  searchTimer = setTimeout(async () => {
    try {
      const customers = await fetchData(
        "/orders/customers?search=" + encodeURIComponent(searchInput.value),
      );
      if (modal !== dialogVersion || version !== searchVersion) return;
      customerChoices(customers);
      dialogError.textContent = customers.length
        ? ""
        : "No customers match that name.";
    } catch (error) {
      if (modal === dialogVersion && version === searchVersion)
        dialogError.textContent = error.message;
    }
  }, 200);
};

const statusFilter = document.querySelector("#search-form [name=status]");
const initialStatus = new URLSearchParams(location.search).get("status");
if (
  Array.from(statusFilter.options).some(
    (option) => option.value === initialStatus,
  )
) {
  statusFilter.value = initialStatus;
}

const loadOrders = createPager(
  "/orders",
  (order) => {
    addCard({
      title: "Order #" + order.order_id,
      image: "order",
      key: new Date(order.ordered_at).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      detail: order.customer_name,
      facts: [
        ["Customer ID", "#" + order.customer_id],
        [
          "Delivery fee",
          "Rs " + Number(order.delivery_fee).toLocaleString("en-PK"),
        ],
        [
          "Placed at",
          new Date(order.ordered_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        ],
        ...(order.delivered_at
          ? [["Delivered", new Date(order.delivered_at).toLocaleDateString()]]
          : []),
      ],
      status: order.status.replaceAll("_", " "),
      tone: order.status,
      id: order.order_id,
      editable: !["delivered", "cancelled"].includes(order.status),
    });
  },
  "No orders found.",
);

const resource = {
  name: "order",
  path: "/orders",
  deleteNote:
    " This also removes its items and any associated payments and reviews.",
  async prepare(editing) {
    let customers, products;
    if (!editing) {
      [customers, products] = await Promise.all([
        fetchData("/orders/customers"),
        fetchPages("/products", { in_stock: "true" }),
      ]);
    }
    return () => {
      for (const input of fields.elements) {
        const visible = (input.name === "status") === editing;
        input.closest("label").hidden = !visible;
        input.disabled = !visible;
      }
      if (!editing) {
        customerChoices(customers);
        setOptions(
          fields.elements.product_id,
          products
            .filter((p) => !p.is_discontinued)
            .map((p) => [
              p.product_id,
              p.name + " (" + p.sku + ", " + p.stock_quantity + " available)",
            ]),
        );
      }
    };
  },
  details(order) {
    return [
      "Order #" + order.order_id + " for " + order.customer_name,
      "Status: " + order.status.replaceAll("_", " "),
      "Placed: " + new Date(order.ordered_at).toLocaleString(),
      ...order.items.map(
        (i) => i.quantity + " x " + i.product_name + " - Rs " + i.line_total,
      ),
      "Items total: Rs " + order.items_total,
      "Delivery fee: Rs " + order.delivery_fee,
    ].join("\n");
  },
  reload: loadOrders,
};

loadOrders();
