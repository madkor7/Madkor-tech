document.addEventListener('DOMContentLoaded', () => {
    
    // --- UI Elements ---
    const appContainer = document.getElementById('app-container');
    const views = document.querySelectorAll('.view');
    const navLinksList = document.querySelectorAll('[data-link]');
    const cartCountEl = document.querySelector('.cart-count');
    const toast = document.getElementById('toast');
    
    // Containers
    const featuredContainer = document.getElementById('featured-products-container');
    const allProductsContainer = document.getElementById('all-products-container');
    const productDetailsContainer = document.getElementById('product-details-container');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartSubtotalEl = document.getElementById('cart-subtotal');
    const cartTotalEl = document.getElementById('cart-total');

    const mobileToggle = document.querySelector('.mobile-toggle');
    const navLinksMenu = document.querySelector('.nav-links');

    // --- Mobile Menu Toggle ---
    mobileToggle.addEventListener('click', () => {
        navLinksMenu.style.display = navLinksMenu.style.display === 'flex' ? 'none' : 'flex';
        navLinksMenu.style.flexDirection = 'column';
        navLinksMenu.style.position = 'absolute';
        navLinksMenu.style.top = '100%';
        navLinksMenu.style.left = '0';
        navLinksMenu.style.width = '100%';
        navLinksMenu.style.background = 'var(--surface-color)';
        navLinksMenu.style.padding = '1rem';
    });
    
    // --- Routing (SPA) ---
    function navigateTo(viewId, payload = null) {
        // Hide all views
        views.forEach(v => v.classList.remove('section-active'));
        
        // Show target view
        const target = document.getElementById(`view-${viewId}`);
        if(target) {
            target.classList.add('section-active');
            window.scrollTo(0,0);
        }
        
        // Specific view logic
        if(viewId === 'details' && payload) {
            renderProductDetails(payload);
        } else if (viewId === 'cart') {
            renderCart();
        }
    }
    
    // Bind navigation links
    navLinksList.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetView = link.getAttribute('data-link');
            navigateTo(targetView);
            if(window.innerWidth <= 768 && link.closest('.nav-links')) {
                navLinksMenu.style.display = 'none';
            }
        });
    });

    // --- Render Product Cards ---
    function createProductCard(product) {
        return `
            <div class="product-card">
                <img src="${product.image}" alt="${product.title}" class="product-img" onclick="viewProductDetails(${product.id})">
                <div class="product-info">
                    <span class="product-category">${product.category}</span>
                    <h3 class="product-title" onclick="viewProductDetails(${product.id})">${product.title}</h3>
                    <div class="product-bottom">
                        <span class="product-price">$${product.price.toFixed(2)}</span>
                        <button class="btn btn-primary add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
                    </div>
                </div>
            </div>
        `;
    }

    function renderProducts() {
        if(featuredContainer) {
            // Render first 3 as featured
            const featuredList = products.slice(0, 3);
            featuredContainer.innerHTML = featuredList.map(p => createProductCard(p)).join('');
        }
        if(allProductsContainer) {
            allProductsContainer.innerHTML = products.map(p => createProductCard(p)).join('');
        }
    }

    // View Product details
    window.viewProductDetails = (id) => {
        const product = products.find(p => p.id === id);
        if(product) navigateTo('details', product);
    }

    function renderProductDetails(product) {
        productDetailsContainer.innerHTML = `
            <img src="${product.image}" alt="${product.title}" class="details-img">
            <div class="details-info">
                <h2>${product.title}</h2>
                <div class="details-price">$${product.price.toFixed(2)}</div>
                <p class="details-desc">${product.description}</p>
                <div class="category">Category: ${product.category}</div>
                <button class="btn btn-primary mt-4 w-100 add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
            </div>
        `;
    }

    // --- Cart Integration ---
    function updateCartCount() {
        cartCountEl.textContent = cart.getTotalCount();
    }

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    // Global event delegation for 'Add to Cart'
    document.addEventListener('click', (e) => {
        if(e.target.classList.contains('add-to-cart-btn')) {
            const productId = parseInt(e.target.getAttribute('data-id'));
            const product = products.find(p => p.id === productId);
            if(product) {
                cart.addItem(product);
                showToast(`${product.title} added to cart!`);
            }
        }
    });

    document.addEventListener('cartUpdated', () => {
        updateCartCount();
        if(document.getElementById('view-cart').classList.contains('section-active')) {
            renderCart();
        }
    });

    // --- Render Cart Pages ---
    function renderCart() {
        if(cart.items.length === 0) {
            cartItemsContainer.innerHTML = `<div class="cart-empty">Your cart is empty.</div>`;
            cartTotalEl.textContent = '$0.00';
            cartSubtotalEl.textContent = '$0.00';
            document.getElementById('checkout-btn').disabled = true;
            return;
        }

        document.getElementById('checkout-btn').disabled = false;
        
        cartItemsContainer.innerHTML = cart.items.map(item => `
            <div class="cart-item">
                <img src="${item.image}" class="cart-item-img" alt="${item.title}">
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.title}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                </div>
                <div class="cart-controls">
                    <button class="qty-btn" onclick="cart.updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" onclick="cart.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                    <button class="btn btn-danger" onclick="cart.removeItem(${item.id})"><ion-icon name="trash-outline"></ion-icon></button>
                </div>
            </div>
        `).join('');

        const total = cart.getTotalPrice().toFixed(2);
        cartSubtotalEl.textContent = `$${total}`;
        cartTotalEl.textContent = `$${total}`;
    }

    // --- Expose Cart Methods to Global window for Inline onclick handles ---
    window.cart = cart;

    // --- Forms Handling ---
    const checkoutForm = document.getElementById('checkout-form');
    if(checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            cart.clearCart();
            alert('Order Placed Successfully! (This is a theoretical demo)');
            navigateTo('home');
        });
    }

    const contactForm = document.getElementById('contact-form');
    if(contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Message Sent successfully!');
            contactForm.reset();
        });
    }

    // Initialize View
    renderProducts();
    updateCartCount();
    navigateTo('home'); // Default view
});
