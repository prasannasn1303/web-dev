
// =====================================
// 1. CUSTOMER DATA
// =====================================

let customers = JSON.parse(localStorage.getItem("customers")) || [];

let loggedInCustomer = JSON.parse(
    localStorage.getItem("loggedInCustomer")
);

// =====================================
// 2. REGISTRATION
// =====================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("registerEmail").value.trim().toLowerCase();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const message = document.getElementById("registerMessage");

        message.textContent = "";
        message.style.color = "#d93025";

        if (!fullName) {
            message.textContent = "Please enter your full name.";
            return;
        }

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            return;
        }

        if (password.length < 6) {
            message.textContent = "Password must contain at least 6 characters.";
            return;
        }

        customers = JSON.parse(localStorage.getItem("customers")) || [];

        const existingCustomer = customers.find(function(customer) {
            return customer.email.toLowerCase() === email;
        });

        if (existingCustomer) {
            message.textContent = "This email is already registered.";
            return;
        }

        const newCustomer = {
            id: Date.now(),
            fullName: fullName,
            email: email,
            password: password
        };

        customers.push(newCustomer);

        localStorage.setItem("customers", JSON.stringify(customers));

        message.style.color = "#16834a";
        message.textContent = "Account created successfully! Redirecting to login...";

        registerForm.reset();

        setTimeout(function() {
            window.location.href = "login.html";
        }, 1200);
    });
}

// =====================================
// 3. LOGIN
// =====================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;
        const message = document.getElementById("loginMessage");

        message.textContent = "";
        message.style.color = "#d93025";

        customers = JSON.parse(localStorage.getItem("customers")) || [];

        const customer = customers.find(function(item) {
            return item.email.toLowerCase() === email &&
                   item.password === password;
        });

        if (!customer) {
            message.textContent = "Invalid email or password.";
            return;
        }

        loggedInCustomer = {
            id: customer.id,
            fullName: customer.fullName || customer.name || "",
            email: customer.email
        };

        localStorage.setItem(
            "loggedInCustomer",
            JSON.stringify(loggedInCustomer)
        );

        window.location.href = "profile.html";
    });
}

// =====================================
// 4. PROFILE PAGE
// =====================================

const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");

if (profileName && profileEmail) {

    loggedInCustomer = JSON.parse(
        localStorage.getItem("loggedInCustomer")
    );

    if (!loggedInCustomer) {
        window.location.href = "login.html";
    } else {

        const customerName =
            loggedInCustomer.fullName ||
            loggedInCustomer.name ||
            "";

        profileName.textContent = customerName || "Name not available";

        profileEmail.textContent =
            loggedInCustomer.email || "Email not available";
    }
}

// =====================================
// 5. LOGOUT
// =====================================

function logoutCustomer() {
    localStorage.removeItem("loggedInCustomer");
    window.location.href = "login.html";
}

const logoutButton = document.getElementById("logoutButton");
const logoutButton2 = document.getElementById("logoutButton2");

if (logoutButton) {
    logoutButton.addEventListener("click", logoutCustomer);
}

if (logoutButton2) {
    logoutButton2.addEventListener("click", logoutCustomer);
}

// =====================================
// 6. PAYMENT PAGE
// =====================================

const paymentForm = document.getElementById("paymentForm");

if (paymentForm) {

    const emptyOrder = document.getElementById("emptyOrder");
    const checkoutLayout = document.getElementById("checkoutLayout");
    const productList = document.getElementById("productList");

    const paymentMethod = document.getElementById("paymentMethod");
    const amountInput = document.getElementById("amount");

    const paymentResult = document.getElementById("paymentResult");
    const confirmButton = document.getElementById("confirmButton");

    let pendingOrder = null;

    function formatCurrency(value) {
        return Number(value || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2
        });
    }

    function loadPendingOrder() {

        pendingOrder = JSON.parse(
            localStorage.getItem("wolmart_pending_order")
        );

        if (
            !pendingOrder ||
            !Array.isArray(pendingOrder.items) ||
            pendingOrder.items.length === 0
        ) {
            emptyOrder.hidden = false;
            checkoutLayout.hidden = true;
            return;
        }

        const total = Number(pendingOrder.totalAmount);

        if (!Number.isFinite(total) || total <= 0) {
            emptyOrder.hidden = false;
            checkoutLayout.hidden = true;
            return;
        }

        emptyOrder.hidden = true;
        checkoutLayout.hidden = false;

        document.getElementById("orderId").textContent =
            pendingOrder.orderId || "Order";

        document.getElementById("subtotalAmount").textContent =
            formatCurrency(pendingOrder.subtotal);

        document.getElementById("taxAmount").textContent =
            formatCurrency(pendingOrder.tax);

        document.getElementById("shippingAmount").textContent =
            formatCurrency(pendingOrder.shipping);

        document.getElementById("displayTotal").textContent =
            formatCurrency(total);

        amountInput.value = total;

        renderProducts(pendingOrder.items);
    }

    function renderProducts(items) {

        productList.innerHTML = "";

        items.forEach(function(item) {

            const row = document.createElement("div");
            row.className = "product-row";

            const image = document.createElement("img");
            image.className = "product-image";
            image.alt = item.name || "Product";

            image.src = item.image ||
                "https://placehold.co/100x100?text=Product";

            const info = document.createElement("div");
            info.className = "product-info";

            const name = document.createElement("h3");
            name.textContent = item.name || "Product";

            const quantity = document.createElement("p");
            quantity.textContent =
                "Quantity: " + Number(item.quantity || 1);

            const price = document.createElement("div");
            price.className = "product-price";

            price.textContent = formatCurrency(
                Number(item.price || 0) *
                Number(item.quantity || 1)
            );

            info.appendChild(name);
            info.appendChild(quantity);

            row.appendChild(image);
            row.appendChild(info);
            row.appendChild(price);

            productList.appendChild(row);
        });
    }

    // =====================================
    // 7. CONFIRM DEMO PAYMENT
    // =====================================

    paymentForm.addEventListener("submit", function(event) {

        event.preventDefault();

        if (!pendingOrder) {
            paymentResult.textContent = "No pending order found.";
            paymentResult.style.color = "#d93025";
            return;
        }

        const method = paymentMethod.value;
        const total = Number(pendingOrder.totalAmount);

        if (!method) {
            paymentResult.textContent =
                "Please select a payment method.";
            paymentResult.style.color = "#d93025";
            return;
        }

        if (!Number.isFinite(total) || total <= 0) {
            paymentResult.textContent = "Invalid order amount.";
            paymentResult.style.color = "#d93025";
            return;
        }

        const isCOD = method === "Cash on Delivery";

        const paymentStatus = isCOD ? "Pending" : "Paid (Demo)";

        const currentCustomer = JSON.parse(
            localStorage.getItem("loggedInCustomer")
        );

        const paymentRecord = {
            paymentId: "PAY-" + Date.now(),
            orderId: pendingOrder.orderId,
            customerEmail: currentCustomer
                ? currentCustomer.email
                : "",
            amount: total,
            paymentMethod: method,
            paymentStatus: paymentStatus,
            paymentDate: new Date().toLocaleString()
        };

        let payments = JSON.parse(
            localStorage.getItem("payments")
        ) || [];

        payments.push(paymentRecord);

        localStorage.setItem(
            "payments",
            JSON.stringify(payments)
        );

        // Update pending order
        pendingOrder.paymentMethod = method;
        pendingOrder.paymentStatus = paymentStatus;
        pendingOrder.orderStatus = "Placed";

        // Update saved orders
        let orders = JSON.parse(
            localStorage.getItem("wolmart_orders")
        ) || [];

        const orderIndex = orders.findIndex(function(order) {
            return order.orderId === pendingOrder.orderId;
        });

        if (orderIndex !== -1) {

            orders[orderIndex] = {
                ...orders[orderIndex],
                paymentMethod: method,
                paymentStatus: paymentStatus,
                orderStatus: "Placed"
            };

            localStorage.setItem(
                "wolmart_orders",
                JSON.stringify(orders)
            );
        }

        localStorage.removeItem("wolmart_pending_order");

        paymentResult.style.color = "#16834a";

        if (isCOD) {
            paymentResult.textContent =
                "Order placed successfully! Pay cash when your order is delivered.";
        } else {
            paymentResult.textContent =
                "Demo payment successful! Your order has been placed.";
        }

        confirmButton.disabled = true;
        confirmButton.textContent = "Order Confirmed";
        confirmButton.style.opacity = "0.7";
        confirmButton.style.cursor = "not-allowed";
    });

    loadPendingOrder();
}
