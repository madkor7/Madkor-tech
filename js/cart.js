class Cart {
    constructor() {
        this.items = this.loadCart();
    }

    // Load cart from localStorage
    loadCart() {
        const cartStr = localStorage.getItem('technova_cart');
        return cartStr ? JSON.parse(cartStr) : [];
    }

    // Save cart to localStorage
    saveCart() {
        localStorage.setItem('technova_cart', JSON.stringify(this.items));
        // Dispatch custom event so UI can update
        document.dispatchEvent(new Event('cartUpdated'));
    }

    // Add item to cart
    addItem(product) {
        const existingItem = this.items.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.items.push({
                ...product,
                quantity: 1
            });
        }
        this.saveCart();
    }

    // Remove item completely
    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveCart();
    }

    // Update item quantity
    updateQuantity(productId, newQuantity) {
        if (newQuantity <= 0) {
            this.removeItem(productId);
            return;
        }
        
        const item = this.items.find(i => i.id === productId);
        if (item) {
            item.quantity = newQuantity;
            this.saveCart();
        }
    }

    // Get total items count
    getTotalCount() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    // Get total price
    getTotalPrice() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    // Clear cart (e.g. after checkout)
    clearCart() {
        this.items = [];
        this.saveCart();
    }
}

// Global cart instance
const cart = new Cart();
