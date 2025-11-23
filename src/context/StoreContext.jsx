import React, { createContext, useContext, useState, useEffect } from 'react';

const StoreContext = createContext();

export const useStore = () => useContext(StoreContext);

const INITIAL_PRODUCTS = [
    { id: 1, code: 'P001', name: 'Arroz Diana 500g', price: 2500, stock: 20, category: 'Granos', expiryDate: '2024-12-30', cost: 1800, minStock: 5, provider: 'Diana' },
    { id: 2, code: 'P002', name: 'Aceite Gourmet 1L', price: 12000, stock: 5, category: 'Despensa', expiryDate: '2025-06-15', cost: 9500, minStock: 3, provider: 'Gourmet' },
    { id: 3, code: 'P003', name: 'Leche Alquería 1L', price: 4500, stock: 12, category: 'Lácteos', expiryDate: '2023-11-25', cost: 3200, minStock: 10, provider: 'Alquería' },
    { id: 4, code: 'P004', name: 'Pan Bimbo Blanco', price: 5000, stock: 8, category: 'Panadería', expiryDate: '2023-11-20', cost: 3800, minStock: 5, provider: 'Bimbo' },
    { id: 5, code: 'P005', name: 'Huevos AA x30', price: 18000, stock: 3, category: 'Huevos', expiryDate: '2023-12-05', cost: 14000, minStock: 5, provider: 'Avícola A' },
];

const INITIAL_EXPENSES = [
    { id: 1, description: 'Pago de Luz', amount: 150000, date: '2023-10-01', category: 'Servicios' },
    { id: 2, description: 'Compra de Bolsas', amount: 20000, date: '2023-10-05', category: 'Insumos' },
];

const INITIAL_PURCHASES = [
    { id: 1, date: '2025-11-21', provider: 'Distribuidora Lácteos SA', invoice: 'CP-001', product: 'Leche Entera 1L', units: 24, total: 67200 },
    { id: 2, date: '2025-10-15', provider: 'Panificadora del Norte', invoice: 'F-2023', product: 'Pan Tajado', units: 15, total: 48000 },
];

export const StoreProvider = ({ children }) => {
    // Initialize state from localStorage or defaults
    const [products, setProducts] = useState(() => {
        const saved = localStorage.getItem('products');
        return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    });

    const [sales, setSales] = useState(() => {
        const saved = localStorage.getItem('sales');
        return saved ? JSON.parse(saved) : [];
    });

    const [expenses, setExpenses] = useState(() => {
        const saved = localStorage.getItem('expenses');
        return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
    });

    const [purchases, setPurchases] = useState(() => {
        const saved = localStorage.getItem('purchases');
        return saved ? JSON.parse(saved) : INITIAL_PURCHASES;
    });

    // Persist to localStorage
    useEffect(() => {
        localStorage.setItem('products', JSON.stringify(products));
    }, [products]);

    useEffect(() => {
        localStorage.setItem('sales', JSON.stringify(sales));
    }, [sales]);

    useEffect(() => {
        localStorage.setItem('expenses', JSON.stringify(expenses));
    }, [expenses]);

    useEffect(() => {
        localStorage.setItem('purchases', JSON.stringify(purchases));
    }, [purchases]);

    // Actions
    const addProduct = (product) => {
        const newProduct = { ...product, id: Date.now() };
        setProducts([...products, newProduct]);

        // If invoice number is present, add to purchase history
        if (product.invoiceNumber) {
            const newPurchase = {
                id: Date.now(),
                date: new Date().toISOString().split('T')[0],
                provider: product.provider || 'N/A',
                invoice: product.invoiceNumber,
                product: product.name,
                units: Number(product.stock),
                total: Number(product.cost) * Number(product.stock)
            };
            setPurchases(prev => [newPurchase, ...prev]);
        }
    };

    const updateProduct = (id, updatedProduct) => {
        setProducts(products.map(p => p.id === id ? { ...updatedProduct, id } : p));
    };

    const deleteProduct = (id) => {
        setProducts(products.filter(p => p.id !== id));
    };

    const updateProductStock = (id, quantity) => {
        setProducts(products.map(p =>
            p.id === id ? { ...p, stock: p.stock - quantity } : p
        ));
    };

    const addSale = (sale) => {
        setSales([...sales, { ...sale, id: Date.now(), date: new Date().toISOString() }]);
        // Update stock for each item in the sale
        sale.items.forEach(item => {
            updateProductStock(item.id, item.quantity);
        });
    };

    const addExpense = (expense) => {
        setExpenses([...expenses, { ...expense, id: Date.now(), date: new Date().toISOString() }]);
    };

    const value = {
        products,
        sales,
        expenses,
        purchases,
        addProduct,
        updateProduct,
        deleteProduct,
        addSale,
        addExpense
    };

    return (
        <StoreContext.Provider value={value}>
            {children}
        </StoreContext.Provider>
    );
};
