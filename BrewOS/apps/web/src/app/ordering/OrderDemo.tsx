"use client";

import { useId, useRef, useState, useSyncExternalStore } from "react";
import styles from "./orderDemo.module.css";

const menu = [
  { id: "espresso", name: "Espresso", description: "One shot, short and balanced", cents: 250 },
  { id: "double", name: "Double espresso", description: "Two shots with a rich crema", cents: 350 },
  { id: "cappuccino", name: "Cappuccino", description: "Espresso, steamed milk and foam", cents: 420 },
] as const;

type Drink = typeof menu[number];
type DrinkId = Drink["id"];
type Cart = Partial<Record<DrinkId, number>>;

const euros = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });
const price = (cents: number) => euros.format(cents / 100);
const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export default function OrderDemo() {
  const interactive = useSyncExternalStore(subscribe, clientReady, serverReady);
  const menuGroup = useId();
  const [chosen, setChosen] = useState<Drink>(menu[1]);
  const [cart, setCart] = useState<Cart>({});
  const cartTitle = useRef<HTMLHeadingElement>(null);
  const lines = menu.flatMap(drink => {
    const quantity = cart[drink.id] ?? 0;
    return quantity > 0 ? [{ ...drink, quantity }] : [];
  });
  const itemCount = lines.reduce((total, line) => total + line.quantity, 0);
  const total = lines.reduce((cents, line) => cents + line.quantity * line.cents, 0);

  function changeQuantity(id: DrinkId, change: number | "remove") {
    if (change === "remove" || (cart[id] ?? 0) + change <= 0) cartTitle.current?.focus();
    setCart(previous => ({
      ...previous,
      [id]: change === "remove" ? 0 : Math.max(0, (previous[id] ?? 0) + change),
    }));
  }

  return (
    <section className={styles.chapter} id="first-sip" aria-labelledby="order-demo-title" tabIndex={-1}>
      <div className={styles.copy}>
        <h3 id="order-demo-title">Order from <em>your table.</em></h3>
        <p>{interactive ? "Choose a drink from the guest menu and build a sample cart. Changes stay in this demo." : "Browse the sample drinks and their prices."}</p>
      </div>
      <div className={styles.phone}>
        <div className={styles.screen}>
          <div className={styles.menuHeader}>
            <p className={styles.table}>Table 04 <span aria-hidden="true">/</span> QR menu preview</p>
            <h4>Sample guest menu</h4>
          </div>
          <fieldset className={styles.menu}>
            <legend className={styles.menuLegend}>Espresso bar</legend>
            <ul className={styles.menuList}>
              {menu.map(drink => (
                <li key={drink.id}>
                  <label className={styles.drink}>
                    <input type="radio" name={menuGroup} value={drink.id} checked={chosen.id === drink.id}
                      aria-label={`${drink.name}, ${price(drink.cents)}`} disabled={!interactive} hidden={!interactive}
                      aria-describedby={`${menuGroup}-${drink.id}`}
                      onChange={() => setChosen(drink)} />
                    <span className={styles.details}>
                      <strong>{drink.name}</strong>
                      <small id={`${menuGroup}-${drink.id}`}>{drink.description}</small>
                    </span>
                    <strong className={styles.price}>{price(drink.cents)}</strong>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
          {interactive && (
            <>
              <button type="button" className={styles.add} onClick={() => changeQuantity(chosen.id, 1)}>
                <span>Add {chosen.name.toLowerCase()}</span><span aria-hidden="true">{price(chosen.cents)} +</span>
              </button>
              <section className={styles.cart} aria-labelledby="sample-cart-title">
                <div className={styles.cartHeading}>
                  <h5 id="sample-cart-title" ref={cartTitle} tabIndex={-1}>Sample cart</h5>
                  <strong className={styles.price}><span className={styles.announcement}>Total </span>{price(total)}</strong>
                </div>
                <p className={styles.announcement} role="status">
                  {itemCount} {itemCount === 1 ? "item" : "items"} in sample cart. Total {price(total)}.
                </p>
                {lines.length === 0 ? <p className={styles.empty}>Your cart is empty.</p> : (
                  <ul className={styles.cartList}>
                    {lines.map(line => (
                      <li key={line.id}>
                        <div className={styles.lineHeading}>
                          <strong>{line.name}</strong>
                          <span className={styles.price}>{price(line.quantity * line.cents)}</span>
                        </div>
                        <div className={styles.lineControls}>
                          <div className={styles.stepper}>
                            <button type="button" aria-label={`Decrease ${line.name} quantity`} onClick={() => changeQuantity(line.id, -1)}>−</button>
                            <span><span className={styles.announcement}>Quantity </span>{line.quantity}</span>
                            <button type="button" aria-label={`Increase ${line.name} quantity`} onClick={() => changeQuantity(line.id, 1)}>+</button>
                          </div>
                          <button type="button" className={styles.remove} aria-label={`Remove ${line.name}`} onClick={() => changeQuantity(line.id, "remove")}>Remove</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
