import type { Metadata } from "next";
import Link from "next/link";
import Brand from "../components/Brand";
import CoffeeSequence from "./coffee/CoffeeSequence";
import ConnectedMachine from "./coffee/ConnectedMachine";
import ConnectedOrders from "./intelligence/ConnectedOrders";
import IntelligencePreview from "./intelligence/IntelligencePreview";
import ProductFinale from "./intelligence/ProductFinale";
import OrderDemo from "./ordering/OrderDemo";
import "./coffee/coffee.css";
import "./intelligence/finale.css";

const title = "BrewOS | Café Operating System Preview";
const description = "Explore BrewOS, a café operating system preview with a table menu, barista queue, cashier workflow, and sample sales and stock insights.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, siteName: "BrewOS", type: "website", locale: "en_US" },
};

export default function LandingPage() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="mast" id="top">
        <a className="brand-link" href="#top" aria-label="BrewOS home"><Brand /></a>
        <nav aria-label="Main navigation"><a className="overview-link" href="#platform">Platform</a><a className="nav-cta" href="#preview">Product preview <span aria-hidden="true">↗</span></a></nav>
      </header>
      <main id="main" tabIndex={-1}>
        <CoffeeSequence />
        <section id="platform" className="platform" aria-labelledby="platform-title" tabIndex={-1}>
          <p className="eyebrow"><span className="rule" />The platform</p>
          <div className="platform-lead"><h2 id="platform-title">Behind every <em>pour.</em></h2>
          <p>Follow a single espresso from a guest’s table to the bar and back again.</p></div>
          <OrderDemo />
        </section>
        <div id="preview" tabIndex={-1}>
          <ConnectedOrders machine={<ConnectedMachine />} />
        </div>
        <IntelligencePreview />
        <ProductFinale />
      </main>
      <footer><a href="#top" aria-label="BrewOS home"><Brand /></a><Link href="/playground" prefetch={false}>Machine playground <span aria-hidden="true">↗</span></Link><a href="#top">Back to top <span aria-hidden="true">↑</span></a></footer>
    </>
  );
}
