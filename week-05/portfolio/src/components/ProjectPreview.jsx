import { useState } from "react";
import {
  ChevronDown,
  Cloud,
  CloudRain,
  Code2,
  Layers3,
  ListChecks,
  Plus,
  ShoppingBag,
  Sun,
  Terminal,
} from "lucide-react";

const responses = {
  "GET /products": { items: ["Olive oil", "Basmati rice"], total: 2 },
  "GET /categories": { items: ["Pantry", "Grains"], total: 2 },
  "GET /products?page=2": { page: 2, items: ["Green tea"] },
  "POST /products": { id: 18, name: "Green tea", stock: 20 },
  "PATCH /products/{id}": { id: 18, stock: 24, updated: true },
  "GET /orders": { orders: [104, 105], total: 2 },
  "POST /orders": { id: 106, status: "pending" },
  "PATCH /orders/{id}": { id: 106, status: "delivered" },
};

const products = [
  { id: "notebook", title: "Notebook", price: 12, mark: "N" },
  { id: "desk-cup", title: "Desk cup", price: 16, mark: "C" },
];

const samples = [
  { city: "Islamabad", temperature: 24, condition: "Clear skies", icon: Sun },
  { city: "Karachi", temperature: 28, condition: "Partly cloudy", icon: Cloud },
  { city: "Lahore", temperature: 21, condition: "Light rain", icon: CloudRain },
];

const portfolioSections = {
  About: ["Ali M. Saeed", "Software engineer"],
  Work: ["Project showcase", "Responsive interfaces and reusable UI"],
};

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function DemoFrame({ icon: Mark, title, children }) {
  return (
    <>
      <div className="demo-header">
        <span><Mark size={15} aria-hidden="true" /> {title}</span>
        <small>Local demo</small>
      </div>
      <div className="demo-content">{children}</div>
    </>
  );
}

function DemoSelect({ label, value, onChange, children }) {
  return (
    <div className="demo-select">
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </select>
      <ChevronDown size={16} aria-hidden="true" />
    </div>
  );
}

function EndpointPreview({ project }) {
  const [selected, setSelected] = useState("0");
  const [method, path, status] = project.previewRoutes[selected];
  const endpoint = `${method} ${path}`;

  return (
    <DemoFrame icon={Terminal} title="API console">
      <DemoSelect label="Sample API endpoint" value={selected} onChange={setSelected}>
        {project.previewRoutes.map(([verb, route], index) => (
          <option key={`${verb} ${route}`} value={index}>{verb} {route}</option>
        ))}
      </DemoSelect>
      <div className="demo-response" aria-live="polite" aria-atomic="true">
        <div><span>Sample JSON</span><strong>{status}</strong></div>
        <code>{JSON.stringify(responses[endpoint], null, 2)}</code>
      </div>
    </DemoFrame>
  );
}

function StorePreview() {
  const [cart, setCart] = useState({});
  const count = products.reduce((sum, product) => sum + (cart[product.id] ?? 0), 0);
  const total = products.reduce((sum, product) => sum + product.price * (cart[product.id] ?? 0), 0);

  function addProduct(id) {
    setCart((previous) => ({ ...previous, [id]: (previous[id] ?? 0) + 1 }));
  }

  return (
    <DemoFrame icon={ShoppingBag} title="Cart">
      <div className="demo-products">
        {products.map((product) => (
          <button
            className="demo-product"
            key={product.id}
            type="button"
            aria-label={`Add ${product.title} to demo cart`}
            onClick={() => addProduct(product.id)}
          >
            <span className="demo-product-mark" aria-hidden="true">{product.mark}</span>
            <span><strong>{product.title}</strong><small>{money.format(product.price)}</small></span>
            <Plus size={15} aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="demo-cart">
        <p aria-live="polite" aria-atomic="true"><strong>{count} {count === 1 ? "item" : "items"}</strong> · {money.format(total)}</p>
        <button type="button" onClick={() => setCart({})} aria-label="Reset demo cart">Reset cart</button>
      </div>
    </DemoFrame>
  );
}

function WeatherPreview() {
  const [selected, setSelected] = useState("0");
  const [fahrenheit, setFahrenheit] = useState(false);
  const { city, temperature, condition, icon: WeatherIcon } = samples[selected];
  const degrees = fahrenheit ? Math.round(temperature * 9 / 5 + 32) : temperature;

  return (
    <DemoFrame icon={Cloud} title="Weather">
      <div className="demo-weather-controls">
        <DemoSelect label="Forecast city" value={selected} onChange={setSelected}>
          {samples.map((sample, index) => <option key={sample.city} value={index}>{sample.city}</option>)}
        </DemoSelect>
        <button type="button" aria-label="Display temperature in Fahrenheit" aria-pressed={fahrenheit}
          onClick={() => setFahrenheit(!fahrenheit)}>
          °F
        </button>
      </div>
      <output className="demo-weather" aria-label={`Sample conditions in ${city}`}>
        <WeatherIcon size={34} aria-hidden="true" />
        <strong>{degrees}°{fahrenheit ? "F" : "C"}</strong>
        <span>{condition}</span>
      </output>
    </DemoFrame>
  );
}

function CafePreview() {
  const stages = ["Queued", "Preparing", "Ready to serve"];
  const [stage, setStage] = useState(0);
  return (
    <DemoFrame icon={ListChecks} title="Kitchen ticket">
      <div className="demo-portfolio" aria-live="polite">
        <strong>Table 04 / Cappuccino</strong>
        <p key={stage} className="demo-update">{stages[stage]}</p>
      </div>
      <button type="button" onClick={() => setStage((stage + 1) % stages.length)}>
        {["Start preparing", "Mark ready", "New sample ticket"][stage]}
      </button>
    </DemoFrame>
  );
}

function InventoryPreview() {
  const [stock, setStock] = useState(12);
  return (
    <DemoFrame icon={Layers3} title="Stock ledger">
      <div className="demo-portfolio" aria-live="polite">
        <strong>House blend / 250 g</strong>
        <p key={stock} className="demo-update">{stock} bags in stock</p>
      </div>
      <div className="demo-portfolio-nav">
        <button type="button" onClick={() => setStock(count => count + 1)}>Receive one</button>
        <button type="button" disabled={stock === 0} onClick={() => setStock(count => Math.max(0, count - 1))}>Issue one</button>
      </div>
    </DemoFrame>
  );
}

function PortfolioPreview() {
  const [section, setSection] = useState("About");
  const [heading, description] = portfolioSections[section];

  return (
    <DemoFrame icon={Code2} title="Portfolio">
      <div className="demo-portfolio-nav" role="group" aria-label="Sample portfolio sections">
        {Object.keys(portfolioSections).map((item) => (
          <button type="button" key={item} aria-pressed={item === section} onClick={() => setSection(item)}>
            {item}
          </button>
        ))}
      </div>
      <div className="demo-portfolio" aria-live="polite" aria-atomic="true">
        <strong>{heading}</strong>
        <p>{description}</p>
      </div>
    </DemoFrame>
  );
}

const previews = {
  api: EndpointPreview,
  orders: EndpointPreview,
  shop: StorePreview,
  inventory: InventoryPreview,
  weather: WeatherPreview,
  cafe: CafePreview,
  portfolio: PortfolioPreview,
};

export default function ProjectPreview({ project }) {
  const Preview = previews[project.type];
  if (!Preview) return null;

  return (
    <div className="project-demo" data-demo={project.type} role="group" aria-label={`Interactive preview for ${project.title}`}>
      <Preview project={project} />
    </div>
  );
}
