import type { Metadata } from "next";
import Link from "next/link";
import Brand from "../../components/Brand";
import Workbench from "./Workbench";
import "./playground.css";

export const metadata: Metadata = {
  title: "Espresso anatomy · BrewOS",
  description: "Explore the seven-part BrewOS espresso machine, from its enamel shell to the grounds in its portafilter.",
};

export default function PlaygroundPage() {
  return (
    <>
      <a className="skip" href="#study">Skip to machine study</a>
      <header className="mast lab-mast">
        <Link href="/" aria-label="BrewOS home"><Brand /></Link>
        <Link className="lab-back" href="/"><span aria-hidden="true">←</span> Back to BrewOS</Link>
      </header>
      <main id="study" className="lab-main" tabIndex={-1}>
        <div className="lab-intro">
          <p className="eyebrow"><span className="rule" />Machine playground</p>
          <h1>Espresso <em>anatomy.</em></h1>
          <p>An inside look at the parts behind a single shot.</p>
        </div>
        <Workbench />
      </main>
      <footer><Link href="/" aria-label="BrewOS home"><Brand /></Link><Link href="/#preview">Explore the product preview <span aria-hidden="true">↗</span></Link></footer>
    </>
  );
}
