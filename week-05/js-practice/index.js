
// Product data

const products = [
    {
        name: "Sunehri sella basmati rice 5 kg",
        price: 2450,
        stock: 340
    },
    {
        name: "Zaiqa biryani masala 50 g",
        price: 120,
        stock: 650
    },
    {
        name: "Noor Select olive oil 500 ml",
        price: 1650,
        stock: 40
    },

    // Exercise 2: Add an out-of-stock product

    {
        name: "Kisan Gold steam basmati rice 1 kg",
        price: 520,
        stock: 0
    }
];


// Determine stock status

function stockLabel(stock) {

    if (stock === 0) {
        return "Out of stock";

    } else if (stock < 50) {
        return `Only ${stock} left`;

    } else {
        return "In stock";
    }
}


// Create an individual product card

function productCard(product) {

    const card = document.createElement("li");

    card.className = "product-card";


    // Create product name

    const name = document.createElement("h3");

    name.textContent = product.name;


    // Create product price

    const price = document.createElement("p");

    price.className = "price";

    price.textContent = `Rs ${product.price.toLocaleString("en-PK")}`;


    // Create product stock

    const stock = document.createElement("p");

    stock.className = product.stock < 50 ? "stock low" : "stock";

    stock.textContent = stockLabel(product.stock);


    // Add elements to the card

    card.append(name, price, stock);


    // Return the completed card

    return card;
}


// Display all products

function showProducts(products) {

    const list = document.querySelector("#product-list");

    list.replaceChildren();

    for (const product of products) {

        list.append(productCard(product));

    }
}


// Render products on the webpage

showProducts(products);


// Exercise 1: Calculate the total order amount

function total(items) {

    let sum = 0;

    for (const item of items) {

        sum = sum + item.price * item.quantity;

    }

    return sum;
}


const items = [
    {
        price: 120,
        quantity: 3
    },
    {
        price: 2450,
        quantity: 2
    }
];

console.log("Total order amount:", total(items));


// Exercise 3: Products costing less than Rs 1000

const cheapProducts = products.filter(
    (product) => product.price < 1000
);

console.log("Products under Rs 1000:", cheapProducts);
