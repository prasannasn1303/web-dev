
function searchProducts() {
    let input = document.getElementById("searchInput")
        .value.toLowerCase();

    let products = document.querySelectorAll(".product-card");

    products.forEach(function(product) {
        let name = product.querySelector("h3")
            .innerText.toLowerCase();

        if (name.includes(input)) {
            product.style.display = "block";
        } else {
            product.style.display = "none";
        }
    });
}

function filterCategory(category) {

    let products = document.querySelectorAll(".product-card");

    products.forEach(function(product) {

        let productCategory = product.dataset.category;

        if (productCategory === category) {
            product.style.display = "block";
        } else {
            product.style.display = "none";
        }

    });

}

// Shopping Cart
let cart = [];

function addToCart(name, price) {

    let existingProduct = cart.find(function(item) {
        return item.name === name;
    });

    if (existingProduct) {
        existingProduct.quantity++;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1
        });
    }

    updateCartCount();

    alert(name + " added to cart!");
}

// Update Cart Count
function updateCartCount() {

    let totalItems = 0;

    cart.forEach(function(item) {
        totalItems += item.quantity;
    });

    document.getElementById("cart-count").innerText = totalItems;
}


// View Cart
function viewCart() {

    let cartSection = document.getElementById("cart-section");
    let cartItems = document.getElementById("cart-items");

    cartSection.style.display = "block";

    cartItems.innerHTML = "";

    let total = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is empty!</p>";
    }

   
cart.forEach(function(item) {

    let itemTotal = item.price * item.quantity;

    total += itemTotal;

    cartItems.innerHTML += `
        <div>
            <h3>${item.name}</h3>
            <p>Price: ₹${item.price}</p>
            <p>Quantity: ${item.quantity}</p>

            <button onclick="changeQuantity('${item.name}', 1)">+</button>

            <button onclick="changeQuantity('${item.name}', -1)">-</button>

            <p>Subtotal: ₹${itemTotal}</p>

            <button onclick="removeFromCart('${item.name}')">
                Remove
            </button>
        </div>
        <hr>
    `;

});


    document.getElementById("cart-total").innerText = total;
    
    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is empty!</p>";
    }
}

// Close Cart
function closeCart() {

    document.getElementById("cart-section").style.display = "none";
}

function removeFromCart(name) {

    cart = cart.filter(function(item) {
        return item.name !== name;
    });

    updateCartCount();

    viewCart();
}

function changeQuantity(name, change) {

    let product = cart.find(function(item) {
        return item.name === name;
    });

    if (product) {

        product.quantity += change;

        if (product.quantity <= 0) {
            removeFromCart(name);
            return;
        }
    }

    updateCartCount();

    viewCart();
}
