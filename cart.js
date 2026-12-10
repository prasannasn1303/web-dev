// ==========================================
// 1. INITIALIZATION & STORAGE HELPERS
// ==========================================
function getCart() {
  return JSON.parse(localStorage.getItem('shopeasy_cart')) || [];
}

function saveCart(cart) {
  localStorage.setItem('shopeasy_cart', JSON.stringify(cart));
  updateNavBadge();
}

// Seed sample products for testing (Remove this block before final team integration)
if (!localStorage.getItem('shopeasy_cart')) {
  const sampleItems = [
    { id: 'P101', name: 'Wireless Noise-Canceling Headphones', price: 2999, image: 'https://via.placeholder.com/80', quantity: 1 },
    { id: 'P102', name: 'Mechanical Gaming Keyboard', price: 1850, image: 'https://via.placeholder.com/80', quantity: 2 }
  ];
  saveCart(sampleItems);
}

// ==========================================
// 2. EXPORTABLE FUNCTION FOR MEMBER 1
// Member 1 calls: addToCart({ id, name, price, image })
// ==========================================
function addToCart(product) {
  const cart = getCart();
  const existingItem = cart.find(item => item.id === product.id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: product.image || 'https://via.placeholder.com/80',
      quantity: 1
    });
  }

  saveCart(cart);
  alert(`${product.name} added to your ShopEasy cart!`);
}

// ==========================================
// 3. CART OPERATIONS (UPDATE, REMOVE, CLEAR)
// ==========================================
function updateQuantity(productId, change) {
  let cart = getCart();
  const item = cart.find(i => i.id === productId);

  if (!item) return;

  item.quantity += change;

  if (item.quantity <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }

  saveCart(cart);
  renderCart();
}

function removeFromCart(productId) {
  let cart = getCart();
  cart = cart.filter(item => item.id !== productId);
  saveCart(cart);
  renderCart();
}

function clearCart() {
  localStorage.removeItem('shopeasy_cart');
  updateNavBadge();
  renderCart();
}

// ==========================================
// 4. PRICE CALCULATIONS & UI RENDERING
// ==========================================
function calculateTotals(cart) {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.05; // 5% GST
  const shipping = subtotal > 0 && subtotal < 1000 ? 99 : 0; // Free shipping above ₹1000
  const total = subtotal + tax + shipping;

  return { subtotal, tax, shipping, total };
}

function updateNavBadge() {
  const badge = document.getElementById('nav-cart-count');
  if (badge) {
    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = totalItems;
  }
}

function renderCart() {
  const cart = getCart();
  const container = document.getElementById('cart-items-container');
  const emptyMsg = document.getElementById('empty-cart-msg');
  const cartLayout = document.getElementById('cart-layout');
  const headerCount = document.getElementById('header-item-count');

  // If loaded on Member 1's page, only update the navbar badge
  if (!container) {
    updateNavBadge();
    return;
  }

  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  if (headerCount) {
    headerCount.textContent = totalQty > 0 ? `(${totalQty} ${totalQty === 1 ? 'item' : 'items'})` : '';
  }

  if (cart.length === 0) {
    emptyMsg.classList.remove('hidden');
    cartLayout.classList.add('hidden');
    return;
  }

  emptyMsg.classList.add('hidden');
  cartLayout.classList.remove('hidden');

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="item-info">
        <img src="${item.image}" alt="${item.name}" />
        <div>
          <div class="item-title">${item.name}</div>
          <div class="item-price">₹${item.price.toFixed(2)} each</div>
        </div>
      </div>

      <div class="qty-stepper">
        <button class="qty-btn" onclick="updateQuantity('${item.id}', -1)" aria-label="Decrease quantity">−</button>
        <span class="qty-value">${item.quantity}</span>
        <button class="qty-btn" onclick="updateQuantity('${item.id}', 1)" aria-label="Increase quantity">+</button>
      </div>

      <div class="item-subtotal">₹${(item.price * item.quantity).toFixed(2)}</div>

      <button class="remove-btn" onclick="removeFromCart('${item.id}')" title="Remove item">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
          <path d="M10 11v6"></path><path d="M14 11v6"></path>
        </svg>
      </button>
    </div>
  `).join('');

  const totals = calculateTotals(cart);

  // Dynamic Free Shipping Banner
  const banner = document.getElementById('shipping-banner');
  if (banner) {
    if (totals.subtotal >= 1000) {
      banner.innerHTML = `🎉 <strong>You unlocked FREE shipping!</strong>`;
    } else {
      const remaining = (1000 - totals.subtotal).toFixed(2);
      banner.innerHTML = `🚚 Add <strong>₹${remaining}</strong> more to unlock <strong>FREE shipping</strong>.`;
    }
  }

  document.getElementById('subtotal-val').textContent = `₹${totals.subtotal.toFixed(2)}`;
  document.getElementById('tax-val').textContent = `₹${totals.tax.toFixed(2)}`;
  document.getElementById('shipping-val').innerHTML = totals.shipping === 0
    ? '<span class="free-tag">FREE</span>'
    : `₹${totals.shipping.toFixed(2)}`;
  document.getElementById('total-val').textContent = `₹${totals.total.toFixed(2)}`;
}

// ==========================================
// 5. CHECKOUT RENDERING & ORDER PLACEMENT
// ==========================================
function renderCheckout() {
  const checkoutList = document.getElementById('checkout-items-list');
  if (!checkoutList) return; // Only runs on checkout.html

  const cart = getCart();
  if (cart.length === 0) {
    window.location.href = 'cart.html';
    return;
  }

  checkoutList.innerHTML = cart.map(item => `
    <div class="summary-row">
      <span>${item.name} (×${item.quantity})</span>
      <span>₹${(item.price * item.quantity).toFixed(2)}</span>
    </div>
  `).join('');

  const totals = calculateTotals(cart);
  document.getElementById('subtotal-val').textContent = `₹${totals.subtotal.toFixed(2)}`;
  document.getElementById('tax-val').textContent = `₹${totals.tax.toFixed(2)}`;
  document.getElementById('shipping-val').innerHTML = totals.shipping === 0
    ? '<span class="free-tag">FREE</span>'
    : `₹${totals.shipping.toFixed(2)}`;
  document.getElementById('total-val').textContent = `₹${totals.total.toFixed(2)}`;
}

function placeOrder(event) {
  event.preventDefault();

  const cart = getCart();
  if (cart.length === 0) return;

  const customerName = document.getElementById('customer-name').value.trim();
  const customerPhone = document.getElementById('customer-phone').value.trim();
  const address = document.getElementById('shipping-address').value.trim();
  const totals = calculateTotals(cart);

  // Create Order Object for Member 3 (Payment) & Member 4 (Tracking)
  const newOrder = {
    orderId: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
    customerName: customerName,
    customerPhone: customerPhone,
    shippingAddress: address,
    items: cart,
    subtotal: totals.subtotal,
    tax: totals.tax,
    shipping: totals.shipping,
    totalAmount: totals.total,
    paymentStatus: 'Pending', // Member 3 updates this to 'Paid'
    orderStatus: 'Placed',
    orderDate: new Date().toLocaleDateString()
  };

  // Save pending order so Member 3's payment.html can read it
  localStorage.setItem('shopeasy_pending_order', JSON.stringify(newOrder));

  // Save to all orders list for Member 4's tracking page
  const allOrders = JSON.parse(localStorage.getItem('shopeasy_orders')) || [];
  allOrders.push(newOrder);
  localStorage.setItem('shopeasy_orders', JSON.stringify(allOrders));

  // Empty the active cart
  clearCart();

  alert(`Order ${newOrder.orderId} placed! Redirecting to Payment...`);
  window.location.href = 'payment.html';
}

// ==========================================
// 6. INITIALIZE ON PAGE LOAD
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  updateNavBadge();
  renderCart();
  renderCheckout();
});