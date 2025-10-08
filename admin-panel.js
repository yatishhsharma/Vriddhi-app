/**
 * Admin Panel JavaScript
 * Handles product management, categories, and inventory functionality
 */

class AdminPanel {
    constructor() {
        this.products = [];
        this.categories = [];
        this.selectedProducts = new Set();
        this.currentProduct = null;
        this.isEditMode = false;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadProducts();
        this.loadCategories();
        this.loadInventoryStats();
    }

    setupEventListeners() {
        // Product management buttons
        document.getElementById('addProductBtn')?.addEventListener('click', () => this.openProductModal());
        document.getElementById('bulkEditBtn')?.addEventListener('click', () => this.openBulkEditModal());
        document.getElementById('exportProductsBtn')?.addEventListener('click', () => this.exportProducts());
        document.getElementById('refreshProducts')?.addEventListener('click', () => this.loadProducts());

        // Product form
        document.getElementById('productForm')?.addEventListener('submit', (e) => this.handleProductSubmit(e));
        document.getElementById('cancelProduct')?.addEventListener('click', () => this.closeProductModal());

        // Bulk edit form
        document.getElementById('applyBulkEdit')?.addEventListener('click', () => this.applyBulkEdit());
        document.getElementById('cancelBulkEdit')?.addEventListener('click', () => this.closeBulkEditModal());

        // Search and filters
        document.getElementById('productSearch')?.addEventListener('input', (e) => this.filterProducts());
        document.getElementById('categoryFilter')?.addEventListener('change', () => this.filterProducts());
        document.getElementById('statusFilter')?.addEventListener('change', () => this.filterProducts());

        // Select all checkbox
        document.getElementById('selectAll')?.addEventListener('change', (e) => this.toggleSelectAll(e.target.checked));

        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                modal.classList.remove('active');
            });
        });

        // Close modals on overlay click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });
    }

    async loadProducts() {
        try {
            // Try to fetch from API first, fallback to mock data
            try {
                const response = await fetch('/api/admin/products');
                const data = await response.json();
                
                if (data.success) {
                    this.products = data.data;
                    this.renderProductsTable();
                    this.updateProductCount();
                    return;
                }
            } catch (apiError) {
                console.log('API not available, using mock data');
            }
            
            // Fallback to mock data using MENU_DATA
            this.loadMockProducts();
            
        } catch (error) {
            console.error('Error loading products:', error);
            this.loadMockProducts();
        }
    }
    
    loadMockProducts() {
        // Convert MENU_DATA to products format
        this.products = Object.values(MENU_DATA).map(item => ({
            id: item.code,
            code: item.code,
            name: item.name,
            category: item.category,
            price: item.price,
            stock: Math.floor(Math.random() * 100) + 10, // Random stock
            min_stock: 5,
            is_available: true,
            created_at: new Date().toISOString(),
            description: `${item.name} - ${item.category}`,
            unit: 'piece'
        }));
        
        this.renderProductsTable();
        this.updateProductCount();
        this.showSuccess('Loaded products in offline mode');
    }

    async loadCategories() {
        try {
            // Try API first, fallback to mock data
            try {
                const response = await fetch('/api/admin/categories');
                const data = await response.json();
                
                if (data.success) {
                    this.categories = data.data;
                    this.renderCategoriesGrid();
                    return;
                }
            } catch (apiError) {
                console.log('Categories API not available, using mock data');
            }
            
            // Mock categories data
            this.categories = [
                { name: 'food', display_name: 'Food Items', count: 35 },
                { name: 'cigarettes', display_name: 'Cigarettes', count: 16 }
            ];
            this.renderCategoriesGrid();
            
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    }

    async loadInventoryStats() {
        try {
            // Try API first, fallback to mock data
            try {
                const response = await fetch('/api/admin/inventory/stats');
                const data = await response.json();
                
                if (data.success) {
                    this.updateInventoryStats(data.data);
                    return;
                }
            } catch (apiError) {
                console.log('Inventory API not available, using mock data');
            }
            
            // Mock inventory stats
            const mockStats = {
                total_products: Object.keys(MENU_DATA).length,
                low_stock: Math.floor(Math.random() * 5) + 2,
                out_of_stock: Math.floor(Math.random() * 3)
            };
            this.updateInventoryStats(mockStats);
            
        } catch (error) {
            console.error('Error loading inventory stats:', error);
        }
    }

    renderProductsTable() {
        const tbody = document.getElementById('productsTableBody');
        if (!tbody) return;

        if (this.products.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="text-center">
                        <div class="empty-state">
                            <i class="fas fa-box-open"></i>
                            <p>No products found</p>
                            <button class="btn btn-primary" onclick="adminPanel.openProductModal()">
                                <i class="fas fa-plus"></i> Add First Product
                            </button>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.products.map(product => `
            <tr data-product-id="${product.id}">
                <td>
                    <input type="checkbox" class="product-checkbox" value="${product.id}">
                </td>
                <td>${product.code}</td>
                <td>
                    <div class="product-info">
                        <strong>${product.name}</strong>
                        ${product.description ? `<small class="text-muted">${product.description}</small>` : ''}
                    </div>
                </td>
                <td>
                    <span class="category-badge category-${product.category}">
                        ${this.getCategoryDisplayName(product.category)}
                    </span>
                </td>
                <td>₹${parseFloat(product.price).toFixed(2)}</td>
                <td>
                    <span class="stock-level ${this.getStockLevelClass(product.stock, product.min_stock)}">
                        ${product.stock || 0}
                    </span>
                </td>
                <td>
                    <span class="status-badge ${product.is_available ? 'available' : 'unavailable'}">
                        ${product.is_available ? 'Available' : 'Unavailable'}
                    </span>
                </td>
                <td>${this.formatDate(product.created_at)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="adminPanel.editProduct(${product.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="adminPanel.deleteProduct(${product.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        // Add event listeners to checkboxes
        tbody.querySelectorAll('.product-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => this.toggleProductSelection(e.target));
        });
    }

    renderCategoriesGrid() {
        const grid = document.getElementById('categoriesGrid');
        if (!grid) return;

        const categoryStats = this.getCategoryStats();
        
        grid.innerHTML = Object.entries(categoryStats).map(([category, stats]) => `
            <div class="category-card">
                <div class="category-header">
                    <h3>${this.getCategoryDisplayName(category)}</h3>
                    <span class="product-count">${stats.count} products</span>
                </div>
                <div class="category-stats">
                    <div class="stat">
                        <span class="label">Available:</span>
                        <span class="value">${stats.available}</span>
                    </div>
                    <div class="stat">
                        <span class="label">Total Value:</span>
                        <span class="value">₹${stats.totalValue.toFixed(2)}</span>
                    </div>
                </div>
                <div class="category-actions">
                    <button class="btn btn-sm btn-primary" onclick="adminPanel.filterByCategory('${category}')">
                        View Products
                    </button>
                </div>
            </div>
        `).join('');
    }

    updateInventoryStats(stats) {
        document.getElementById('totalProducts').textContent = stats.total_products || 0;
        document.getElementById('lowStockProducts').textContent = stats.low_stock || 0;
        document.getElementById('outOfStockProducts').textContent = stats.out_of_stock || 0;
    }

    getCategoryStats() {
        const stats = {};
        
        this.products.forEach(product => {
            if (!stats[product.category]) {
                stats[product.category] = {
                    count: 0,
                    available: 0,
                    totalValue: 0
                };
            }
            
            stats[product.category].count++;
            if (product.is_available) {
                stats[product.category].available++;
            }
            stats[product.category].totalValue += (product.stock || 0) * parseFloat(product.price);
        });
        
        return stats;
    }

    getCategoryDisplayName(category) {
        const names = {
            'food': 'Food Items',
            'cigarettes': 'Cigarettes',
            'beverages': 'Beverages',
            'snacks': 'Snacks',
            'other': 'Other'
        };
        return names[category] || category;
    }

    getStockLevelClass(stock, minStock) {
        if (stock === 0) return 'out-of-stock';
        if (stock <= minStock) return 'low-stock';
        return 'normal-stock';
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    openProductModal(product = null) {
        const modal = document.getElementById('productModal');
        const title = document.getElementById('productModalTitle');
        const form = document.getElementById('productForm');
        
        this.currentProduct = product;
        this.isEditMode = !!product;
        
        if (product) {
            title.textContent = 'Edit Product';
            this.populateProductForm(product);
        } else {
            title.textContent = 'Add New Product';
            form.reset();
            // Set next available code
            this.setNextProductCode();
        }
        
        modal.classList.add('active');
    }

    populateProductForm(product) {
        document.getElementById('productName').value = product.name || '';
        document.getElementById('productCode').value = product.code || '';
        document.getElementById('productCategory').value = product.category || '';
        document.getElementById('productPrice').value = product.price || '';
        document.getElementById('productStock').value = product.stock || 0;
        document.getElementById('productMinStock').value = product.min_stock || 0;
        document.getElementById('productUnit').value = product.unit || 'piece';
        document.getElementById('productStatus').value = product.is_available ? '1' : '0';
        document.getElementById('productDescription').value = product.description || '';
        document.getElementById('productCostPrice').value = product.cost_price || '';
        document.getElementById('productMargin').value = product.margin || '';
        document.getElementById('productTags').value = product.tags || '';
    }

    async setNextProductCode() {
        try {
            const response = await fetch('/api/admin/products/next-code');
            const data = await response.json();
            
            if (data.success) {
                document.getElementById('productCode').value = data.next_code;
            }
        } catch (error) {
            console.error('Error getting next product code:', error);
        }
    }

    async handleProductSubmit(e) {
        e.preventDefault();
        
        try {
            const formData = new FormData(e.target);
            
            // Validate required fields
            const name = formData.get('name')?.trim();
            const code = parseInt(formData.get('code'));
            const category = formData.get('category');
            const price = parseFloat(formData.get('price'));
            
            if (!name) {
                throw new Error('Product name is required');
            }
            if (!code || code <= 0) {
                throw new Error('Valid product code is required');
            }
            if (!category) {
                throw new Error('Category is required');
            }
            if (!price || price <= 0) {
                throw new Error('Valid price is required');
            }
            
            // Check if product code already exists (for new products)
            if (!this.isEditMode) {
                const existingProduct = this.products.find(p => p.code === code);
                if (existingProduct) {
                    throw new Error(`Product code ${code} already exists`);
                }
            }
            
            const productData = {
                id: this.currentProduct?.id || Date.now(),
                code: code,
                name: name,
                category: category,
                price: price,
                stock: parseInt(formData.get('stock')) || 0,
                min_stock: parseInt(formData.get('min_stock')) || 0,
                unit: formData.get('unit') || 'piece',
                is_available: formData.get('is_available') === '1',
                description: formData.get('description')?.trim() || '',
                cost_price: parseFloat(formData.get('cost_price')) || 0,
                margin: parseFloat(formData.get('margin')) || 0,
                tags: formData.get('tags')?.trim() || '',
                created_at: this.currentProduct?.created_at || new Date().toISOString(),
                updated_at: new Date().toISOString()
            };
            
            // Try API first, fallback to local storage
            let success = false;
            try {
                const url = this.isEditMode ? `/api/admin/products/${this.currentProduct.id}` : '/api/admin/products';
                const method = this.isEditMode ? 'PUT' : 'POST';
                
                const response = await fetch(url, {
                    method: method,
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(productData)
                });
                
                const data = await response.json();
                
                if (data.success) {
                    success = true;
                    this.showSuccess(data.message || 'Product saved successfully');
                } else {
                    throw new Error(data.error || 'API save failed');
                }
            } catch (apiError) {
                console.log('API not available, saving locally:', apiError.message);
                
                // Fallback to local storage
                if (this.isEditMode) {
                    const index = this.products.findIndex(p => p.id === this.currentProduct.id);
                    if (index !== -1) {
                        this.products[index] = productData;
                    }
                } else {
                    this.products.push(productData);
                    
                    // Also update MENU_DATA for compatibility
                    if (window.MENU_DATA) {
                        window.MENU_DATA[code] = {
                            code: code,
                            name: name,
                            price: price,
                            category: category
                        };
                    }
                }
                
                // Save to localStorage
                this.saveProductsLocally();
                success = true;
                this.showSuccess('Product saved successfully (offline mode)');
            }
            
            if (success) {
                this.closeProductModal();
                this.loadProducts();
                this.loadInventoryStats();
            }
            
        } catch (error) {
            console.error('Error saving product:', error);
            this.showError(error.message || 'Failed to save product');
        }
    }

    closeProductModal() {
        document.getElementById('productModal').classList.remove('active');
        this.currentProduct = null;
        this.isEditMode = false;
    }

    async editProduct(productId) {
        try {
            // Try API first
            try {
                const response = await fetch(`/api/admin/products/${productId}`);
                const data = await response.json();
                
                if (data.success) {
                    this.openProductModal(data.data);
                    return;
                }
            } catch (apiError) {
                console.log('API not available, using local data');
            }
            
            // Fallback to local data
            const product = this.products.find(p => p.id == productId);
            if (product) {
                this.openProductModal(product);
            } else {
                this.showError('Product not found');
            }
            
        } catch (error) {
            console.error('Error loading product:', error);
            this.showError('Failed to load product. Please try again.');
        }
    }

    async deleteProduct(productId) {
        if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
            return;
        }
        
        try {
            // Try API first
            try {
                const response = await fetch(`/api/admin/products/${productId}`, {
                    method: 'DELETE'
                });
                
                const data = await response.json();
                
                if (data.success) {
                    this.showSuccess('Product deleted successfully');
                    this.loadProducts();
                    this.loadInventoryStats();
                    return;
                } else {
                    throw new Error(data.error || 'API delete failed');
                }
            } catch (apiError) {
                console.log('API not available, deleting locally:', apiError.message);
                
                // Fallback to local storage
                const productIndex = this.products.findIndex(p => p.id == productId);
                if (productIndex === -1) {
                    throw new Error('Product not found');
                }
                
                const product = this.products[productIndex];
                
                // Remove from products array
                this.products.splice(productIndex, 1);
                
                // Remove from MENU_DATA if exists
                if (window.MENU_DATA && window.MENU_DATA[product.code]) {
                    delete window.MENU_DATA[product.code];
                }
                
                // Save to localStorage
                this.saveProductsLocally();
                
                this.showSuccess('Product deleted successfully (offline mode)');
                this.renderProductsTable();
                this.updateProductCount();
                this.loadInventoryStats();
            }
            
        } catch (error) {
            console.error('Error deleting product:', error);
            this.showError(error.message || 'Failed to delete product. Please try again.');
        }
    }

    openBulkEditModal() {
        const selectedCount = this.selectedProducts.size;
        
        if (selectedCount === 0) {
            this.showError('Please select products to edit');
            return;
        }
        
        document.getElementById('selectedCount').textContent = selectedCount;
        document.getElementById('bulkEditModal').classList.add('active');
    }

    closeBulkEditModal() {
        document.getElementById('bulkEditModal').classList.remove('active');
    }

    async applyBulkEdit() {
        const category = document.getElementById('bulkCategory').value;
        const status = document.getElementById('bulkStatus').value;
        const priceAdjustment = parseFloat(document.getElementById('bulkPriceAdjustment').value) || 0;
        
        if (!category && !status && priceAdjustment === 0) {
            this.showError('Please select at least one field to update');
            return;
        }
        
        const updates = {};
        if (category) updates.category = category;
        if (status) updates.is_available = parseInt(status);
        if (priceAdjustment !== 0) updates.price_adjustment = priceAdjustment;
        
        try {
            const response = await fetch('/api/admin/products/bulk-update', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    product_ids: Array.from(this.selectedProducts),
                    updates: updates
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.showSuccess(`Updated ${data.updated_count} products successfully`);
                this.closeBulkEditModal();
                this.selectedProducts.clear();
                this.updateSelectAllCheckbox();
                this.loadProducts();
            } else {
                this.showError(data.error || 'Failed to update products');
            }
        } catch (error) {
            console.error('Error updating products:', error);
            this.showError('Failed to update products. Please try again.');
        }
    }

    toggleProductSelection(checkbox) {
        const productId = parseInt(checkbox.value);
        
        if (checkbox.checked) {
            this.selectedProducts.add(productId);
        } else {
            this.selectedProducts.delete(productId);
        }
        
        this.updateSelectAllCheckbox();
    }

    toggleSelectAll(checked) {
        const checkboxes = document.querySelectorAll('.product-checkbox');
        
        checkboxes.forEach(checkbox => {
            checkbox.checked = checked;
            const productId = parseInt(checkbox.value);
            
            if (checked) {
                this.selectedProducts.add(productId);
            } else {
                this.selectedProducts.delete(productId);
            }
        });
    }

    updateSelectAllCheckbox() {
        const selectAllCheckbox = document.getElementById('selectAll');
        const checkboxes = document.querySelectorAll('.product-checkbox');
        
        if (checkboxes.length === 0) {
            selectAllCheckbox.checked = false;
            selectAllCheckbox.indeterminate = false;
            return;
        }
        
        const checkedCount = this.selectedProducts.size;
        
        if (checkedCount === 0) {
            selectAllCheckbox.checked = false;
            selectAllCheckbox.indeterminate = false;
        } else if (checkedCount === checkboxes.length) {
            selectAllCheckbox.checked = true;
            selectAllCheckbox.indeterminate = false;
        } else {
            selectAllCheckbox.checked = false;
            selectAllCheckbox.indeterminate = true;
        }
    }

    filterProducts() {
        const searchTerm = document.getElementById('productSearch').value.toLowerCase();
        const categoryFilter = document.getElementById('categoryFilter').value;
        const statusFilter = document.getElementById('statusFilter').value;
        
        const filteredProducts = this.products.filter(product => {
            const matchesSearch = product.name.toLowerCase().includes(searchTerm) ||
                                product.description?.toLowerCase().includes(searchTerm) ||
                                product.code.toString().includes(searchTerm);
            
            const matchesCategory = !categoryFilter || product.category === categoryFilter;
            const matchesStatus = !statusFilter || 
                                (statusFilter === 'available' && product.is_available) ||
                                (statusFilter === 'unavailable' && !product.is_available);
            
            return matchesSearch && matchesCategory && matchesStatus;
        });
        
        this.renderFilteredProducts(filteredProducts);
    }

    renderFilteredProducts(products) {
        const tbody = document.getElementById('productsTableBody');
        if (!tbody) return;

        if (products.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="text-center">
                        <div class="empty-state">
                            <i class="fas fa-search"></i>
                            <p>No products match your filters</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = products.map(product => `
            <tr data-product-id="${product.id}">
                <td>
                    <input type="checkbox" class="product-checkbox" value="${product.id}">
                </td>
                <td>${product.code}</td>
                <td>
                    <div class="product-info">
                        <strong>${product.name}</strong>
                        ${product.description ? `<small class="text-muted">${product.description}</small>` : ''}
                    </div>
                </td>
                <td>
                    <span class="category-badge category-${product.category}">
                        ${this.getCategoryDisplayName(product.category)}
                    </span>
                </td>
                <td>₹${parseFloat(product.price).toFixed(2)}</td>
                <td>
                    <span class="stock-level ${this.getStockLevelClass(product.stock, product.min_stock)}">
                        ${product.stock || 0}
                    </span>
                </td>
                <td>
                    <span class="status-badge ${product.is_available ? 'available' : 'unavailable'}">
                        ${product.is_available ? 'Available' : 'Unavailable'}
                    </span>
                </td>
                <td>${this.formatDate(product.created_at)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="adminPanel.editProduct(${product.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="adminPanel.deleteProduct(${product.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        // Add event listeners to checkboxes
        tbody.querySelectorAll('.product-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => this.toggleProductSelection(e.target));
        });
    }

    filterByCategory(category) {
        document.getElementById('categoryFilter').value = category;
        this.filterProducts();
        
        // Switch to products page
        const navItem = document.querySelector('[data-page="admin-products"]');
        if (navItem) {
            navItem.click();
        }
    }

    updateProductCount() {
        const countElement = document.getElementById('productCount');
        if (countElement) {
            countElement.textContent = this.products.length;
        }
    }

    async exportProducts() {
        try {
            const response = await fetch('/api/admin/products/export');
            const blob = await response.blob();
            
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `products-${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            
            this.showSuccess('Products exported successfully');
        } catch (error) {
            console.error('Error exporting products:', error);
            this.showError('Failed to export products');
        }
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Show notification
        setTimeout(() => notification.classList.add('show'), 100);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
    
    // Local storage methods for offline functionality
    saveProductsLocally() {
        try {
            const productsData = {
                products: this.products,
                timestamp: new Date().toISOString()
            };
            localStorage.setItem('admin_products', JSON.stringify(productsData));
            console.log('Products saved to localStorage');
        } catch (error) {
            console.error('Failed to save products locally:', error);
        }
    }
    
    loadProductsLocally() {
        try {
            const storedData = localStorage.getItem('admin_products');
            if (storedData) {
                const data = JSON.parse(storedData);
                this.products = data.products || [];
                console.log('Products loaded from localStorage:', this.products.length);
                return true;
            }
        } catch (error) {
            console.error('Failed to load products from localStorage:', error);
        }
        return false;
    }
}

// Initialize admin panel when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.adminPanel = new AdminPanel();
});
