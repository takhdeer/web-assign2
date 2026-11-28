import { getCart, getItemQuantity } from "../cart.js";
import { createProductLink, createAddButton, createRemoveButton } from "../components.js";

// shipping cost constants
const SHIPPING_COSTS = {
    STAN: { CAN: 10, US: 15, INT: 20 },
    EXP:  { CAN: 25, US: 25, INT: 30 },
    PRI:  { CAN: 35, US: 50, INT: 50 }
};
const FREE_SHIPPING_THRESHOLD = 500;
const CANADA_TAX_RATE = 0.05;

function getProduct(products) {
    const cart = getCart();
    const cartProducts = [];
    for (const c of cart) {
        const product = products.find(p => p.id === Number(c.id));
        cartProducts.push(product)
    };
    return cartProducts;
}

function createProductRow(product) {
    const quantity = getItemQuantity(String(product.id));

    const imgLink = createProductLink(product, "block h-24 w-24 shrink-0 overflow-hidden rounded-lg border-2 border-brand-200 bg-white p-1 transition hover:border-brand-500");
    const img = document.createElement('img');
    img.src = product.thumbnail;
    img.alt = product.title;
    img.className = "pointer-events-none h-full w-full rounded-md object-cover";
    imgLink.appendChild(img);

    // info: title, category, unit price
    const info = document.createElement("div");
    info.className = "min-w-0 flex-1";

    const titleLink = createProductLink(product, "block truncate font-semibold text-gray-900 hover:text-brand-600");
    titleLink.textContent = product.title;
    info.appendChild(titleLink);

    const category = document.createElement('p');
    category.className = "text-sm capitalize text-stone-500";
    category.textContent = product.category;
    info.appendChild(category);

    const price = document.createElement('p');
    price.className = "mt-1 text-sm text-stone-600";
    price.textContent = formatMoney(product.price) + " each";
    info.appendChild(price);

    // quanity control
    const actions = document.createElement("div");
    actions.className = "flex shrink-0 items-center gap-3 rounded-full border border-gray-200 bg-stone-50 p-1";
    const qty = document.createElement('span');
    qty.className = "w-6 text-center font-semibold text-gray-900";
    qty.textContent = quantity;
    actions.appendChild(createRemoveButton(product));
    actions.appendChild(qty);
    actions.appendChild(createAddButton(product));

    // line subtotal
    const subtotal = document.createElement('p');
    subtotal.className = "w-24 shrink-0 text-right text-lg font-bold text-brand-700";
    subtotal.textContent = formatMoney(product.price * quantity);

    // controls div
    const controls = document.createElement("div");
    controls.className = "flex items-center justify-between gap-4 sm:justify-end";
    controls.appendChild(actions);
    controls.appendChild(subtotal);

    const row = document.createElement("div");
    row.className = "flex flex-col gap-4 p-4 transition hover:bg-brand-50/50 sm:flex-row sm:items-center";
    const main = document.createElement("div");
    main.className = "flex min-w-0 flex-1 items-center gap-4";
    main.appendChild(imgLink);
    main.appendChild(info);
    row.appendChild(main);
    row.appendChild(controls);

    return row;
}

function createEmptyCart() {
    const wrapper = document.createElement("div");
    wrapper.className = "flex flex-col items-center gap-3 px-6 py-14 text-center";

    const icon = document.createElement("div");
    icon.className = "flex h-20 w-20 items-center justify-center rounded-full bg-brand-500 ring-8 ring-brand-100";
    const cartImg = document.createElement("img");
    cartImg.src = "images/shopping-cart.svg";
    cartImg.alt = "";
    cartImg.className = "w-10 -translate-x-0.5";
    icon.appendChild(cartImg);
    wrapper.appendChild(icon);

    const heading = document.createElement("h3");
    heading.className = "mt-2 text-xl font-bold text-gray-900";
    heading.textContent = "Your cart is feeling a little light";
    wrapper.appendChild(heading);

    const message = document.createElement("p");
    message.className = "max-w-sm text-stone-500";
    message.textContent = "Nothing in here yet. Have a look around and add something you love!";
    wrapper.appendChild(message);

    const browseBtn = document.createElement("a");
    browseBtn.dataset.view = "browse";
    browseBtn.className = "mt-3 cursor-pointer rounded-full bg-brand-600 px-6 py-2 font-semibold text-white shadow-sm transition hover:bg-brand-700 hover:shadow-md";
    browseBtn.textContent = "Start shopping";
    wrapper.appendChild(browseBtn);

    return wrapper;
}

function calculateMerchandiseTotal(products) {
    let total = 0;
    for (const item of getCart()) {
        const product = products.find(p => p.id === Number(item.id));
        total += product.price * item.quantity;
    }
    return total;
}

function calculateShipping(merchandiseTotal, type, destination) {
    if (merchandiseTotal === 0 || merchandiseTotal > FREE_SHIPPING_THRESHOLD) {
        return 0;
    }
    return SHIPPING_COSTS[type][destination];
}

function calculateTax(merchandiseTotal, destination) {
    if (destination === "CAN") {
        return merchandiseTotal * CANADA_TAX_RATE;
    }
    return 0;
}

function formatMoney(amount) {
    return "$" + amount.toFixed(2);
}

function renderCartSummary(products) {
    const type = document.querySelector('#shipping-type').value;
    const destination = document.querySelector('#shipping-destination').value;

    const merchandise = calculateMerchandiseTotal(products);
    const shipping = calculateShipping(merchandise, type, destination);
    const tax = calculateTax(merchandise, destination);

    document.querySelector('#summary-merchandise').textContent = formatMoney(merchandise);
    // free shipping: strike through the normal cost and show the note
    const shippingCell = document.querySelector('#summary-shipping');
    const isFreeShipping = merchandise > FREE_SHIPPING_THRESHOLD;
    shippingCell.textContent = "";
    if (isFreeShipping) {
        const original = document.createElement('s');
        original.className = "mr-2 text-stone-500";
        original.textContent = formatMoney(SHIPPING_COSTS[type][destination]);
        shippingCell.appendChild(original);
    }
    shippingCell.append(formatMoney(shipping));
    document.querySelector('#free-shipping-note').classList.toggle('hidden', !isFreeShipping);

    document.querySelector('#summary-tax').textContent = formatMoney(tax);
    document.querySelector('#summary-total').textContent = formatMoney(merchandise + shipping + tax);
}

export function initShippingListeners(products) {
    document.querySelector('#shipping-type').addEventListener('change', () => renderCartSummary(products));
    document.querySelector('#shipping-destination').addEventListener('change', () => renderCartSummary(products));
}

export function renderCartView(products) {
    const cartContainer = document.querySelector('#cart-items');
    cartContainer.textContent = "";
    
    if (getCart().length === 0) {
        cartContainer.appendChild(createEmptyCart());

        renderCartSummary(products);
        return;
    }

    const cartProducts = getProduct(products);
    for (const product of cartProducts) {
        const productRow = createProductRow(product);
        cartContainer.appendChild(productRow);
    }

    renderCartSummary(products);
}
