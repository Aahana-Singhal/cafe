const MAX_CART_ITEMS = 5;
const quantities = new Map();

const cartPanel = document.querySelector(".cart-section");
const cartBackdrop = document.querySelector(".cart-backdrop");
const summaryBar = document.querySelector(".cart-summary-bar");
const viewCartButton = document.querySelector(".view-cart-button");
const closeCartButton = document.querySelector(".cart-close");

function openCart() {
    cartPanel.hidden = false;
    cartBackdrop.hidden = false;
    cartPanel.setAttribute("aria-hidden", "false");
    document.body.classList.add("cart-open");
    closeCartButton.focus();
}

function closeCart() {
    cartPanel.hidden = true;
    cartBackdrop.hidden = true;
    cartPanel.setAttribute("aria-hidden", "true");
    document.body.classList.remove("cart-open");
    viewCartButton.focus();
}

viewCartButton.addEventListener("click", openCart);
closeCartButton.addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !cartPanel.hidden) closeCart();
});

const formatRupees = (amount) => `\u20B9${amount.toLocaleString("en-IN")}`;

const products = [...document.querySelectorAll(".menu-item")].map((card, index) => {
    const name = card.querySelector("h3").textContent.trim();
    const price = Number(card.querySelector(".price").textContent.match(/\d+/g)?.join("") || 0);
    const button = card.querySelector(".cart-button");
    button.dataset.productIndex = index;
    button.addEventListener("click", () => {
        const current = quantities.get(index);
        if (current >= MAX_CART_ITEMS) return;
        quantities.set(index, current + 1);
        renderCart();
    });

    const controls = document.createElement("div");
    controls.className = "quantity-controls";
    controls.innerHTML = `
        <button type="button" class="quantity-button" data-change="-1" aria-label="Decrease ${name} quantity">\u2212</button>
        <span class="quantity-value" aria-live="polite">1</span>
        <button type="button" class="quantity-button" data-change="1" aria-label="Increase ${name} quantity">+</button>
    `;
    const productControl = document.createElement("div");
    productControl.className = "product-cart-control";
    button.remove();
    productControl.append(button, controls);
    card.querySelector(".item-actions").append(productControl);
    controls.hidden = true;
    quantities.set(index, 0);

    controls.addEventListener("click", (event) => {
        const change = Number(event.target.dataset.change);
        if (!change) return;

        const current = quantities.get(index);
        if (change > 0 && current >= MAX_CART_ITEMS) return;

        quantities.set(index, Math.max(0, current + change));
        controls.querySelector(".quantity-value").textContent = quantities.get(index);
        renderCart();
    });

    return { name, price };
});

function renderCart() {
    const cartItems = document.querySelector(".cart-items");
    const count = [...quantities.values()].reduce((sum, quantity) => sum + quantity, 0);
    const subtotal = products.reduce((sum, product, index) => sum + product.price * quantities.get(index), 0);
    const gst = Math.round(subtotal * 0.18);

    document.querySelector(".cart-count").textContent = `${count} ${count === 1 ? "item" : "items"}`;
    summaryBar.hidden = count === 0;
    document.querySelector(".sticky-cart-count").textContent = `${count} ${count === 1 ? "item" : "items"}`;
    document.querySelector(".sticky-cart-subtotal").textContent = formatRupees(subtotal);
    document.querySelectorAll(".quantity-controls").forEach((controls, index) => {
        controls.querySelector(".quantity-value").textContent = quantities.get(index);
        controls.hidden = quantities.get(index) === 0;
        controls.parentElement.querySelector(".cart-button").hidden = quantities.get(index) > 0;
        controls.querySelector('[data-change="-1"]').disabled = quantities.get(index) === 0;
        controls.querySelector('[data-change="1"]').disabled = quantities.get(index) >= MAX_CART_ITEMS;
    });
    cartItems.replaceChildren();

    if (count === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-cart";
        emptyMessage.textContent = "Your cart is empty. Add something delicious from the menu!";
        cartItems.append(emptyMessage);
    } else {
        products.forEach((product, index) => {
            const quantity = quantities.get(index);
            if (!quantity) return;
            const row = document.createElement("div");
            row.className = "cart-item-row";
            row.innerHTML = `<span>${product.name} <span class="cart-item-quantity">× ${quantity}</span></span><span class="cart-row-actions"><button type="button" class="cart-quantity-button" data-product-index="${index}" data-change="-1" aria-label="Remove one ${product.name}">\u2212</button><span>${formatRupees(product.price * quantity)}</span><button type="button" class="cart-quantity-button" data-product-index="${index}" data-change="1" aria-label="Add one ${product.name}" ${quantity >= MAX_CART_ITEMS ? "disabled" : ""}>+</button></span>`;
            cartItems.append(row);
        });
        cartItems.querySelectorAll(".cart-quantity-button").forEach((button) => {
            button.addEventListener("click", () => {
                const index = Number(button.dataset.productIndex);
                const change = Number(button.dataset.change);
                if (change > 0 && quantities.get(index) >= MAX_CART_ITEMS) return;
                quantities.set(index, Math.max(0, quantities.get(index) + change));
                const menuControls = document.querySelectorAll(".quantity-controls")[index];
                menuControls.querySelector(".quantity-value").textContent = quantities.get(index);
                renderCart();
            });
        });
    }

    const billRows = document.querySelectorAll(".bill-row span:last-child");
    billRows[0].textContent = formatRupees(subtotal);
    billRows[1].textContent = formatRupees(gst);
    const serviceCharge = count === 0 ? 0 : 50;
    billRows[2].textContent = formatRupees(serviceCharge);
    billRows[3].textContent = formatRupees(subtotal + gst + serviceCharge);
}

renderCart();
