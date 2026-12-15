import Image from "next/image";

export default function ProductFinale() {
  return (
    <section className="product-finale" aria-labelledby="finale-title">
      <div className="finale-copy">
        <h2 id="finale-title">Brew better. <em>Operate smarter.</em></h2>
        <p>Connect the table menu, barista queue and daily sales in one café workspace.</p>
        <a className="button" href="#first-sip">Explore the guest menu <span aria-hidden="true">↗</span></a>
      </div>
      <figure className="finale-showcase">
        <div className="finale-devices" aria-hidden="true">
          <div className="finale-station">
            <div className="finale-screen-heading"><span>BrewOS</span><span>Barista queue</span></div>
            <div className="finale-screen-row"><span>Table 04</span><strong>Double espresso</strong><small>Preparing</small></div>
            <div className="finale-screen-row"><span>Table 07</span><strong>Cappuccino</strong><small>Ready</small></div>
          </div>
          <div className="finale-phone">
            <div className="finale-screen-heading"><span>Guest menu</span><span>Table 04</span></div>
            <strong>Double espresso</strong>
            <span>Two shots with a rich crema</span>
            <div className="finale-phone-cart"><span>Cart / 1 item</span><strong>€3.50</strong></div>
          </div>
          <Image className="finale-cup" src="/images/espresso-finale-cup.webp" alt="" width={480} height={368}
            sizes="(max-width: 760px) 25vw, 14vw" />
        </div>
        <figcaption>Sample guest menu and barista queue</figcaption>
      </figure>
    </section>
  );
}
