import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Plus, Minus, Trash2, ShoppingCart, Search, User, CreditCard } from 'lucide-react';

const Ventas = () => {
    const { products, addSale } = useStore();
    const [cart, setCart] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Todos');

    // Customer & Payment State
    const [customerInfo, setCustomerInfo] = useState({
        code: '',
        name: '',
        email: ''
    });
    const [paymentMethod, setPaymentMethod] = useState('Efectivo');

    const filteredProducts = products.filter(product =>
        (product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (product.code && product.code.toLowerCase().includes(searchTerm.toLowerCase()))) &&
        (selectedCategory === 'Todos' || product.category === selectedCategory)
    );

    const addToCart = (product) => {
        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            if (existing.quantity < product.stock) {
                setCart(cart.map(item =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                ));
            }
        } else {
            setCart([...cart, { ...product, quantity: 1 }]);
        }
    };

    const updateQuantity = (id, delta) => {
        setCart(cart.map(item => {
            if (item.id === id) {
                const newQuantity = Math.max(1, item.quantity + delta);
                const product = products.find(p => p.id === id);
                if (newQuantity <= product.stock) {
                    return { ...item, quantity: newQuantity };
                }
            }
            return item;
        }));
    };

    const removeFromCart = (id) => {
        setCart(cart.filter(item => item.id !== id));
    };

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const handleCheckout = () => {
        if (cart.length === 0) return;
        if (!customerInfo.name) {
            alert('Por favor ingrese el nombre del cliente');
            return;
        }

        const sale = {
            items: cart,
            total,
            paymentMethod,
            customer: customerInfo,
            date: new Date().toISOString()
        };

        addSale(sale);
        setCart([]);
        setCustomerInfo({ code: '', name: '', email: '' });
        setPaymentMethod('Efectivo');
        alert('¡Venta registrada con éxito!');
    };

    return (
        <div className="flex flex-col lg:flex-row h-[calc(100vh-120px)] gap-6">
            {/* Product Grid */}
            <div className="flex-1 flex flex-col min-h-0">
                <div className="mb-6 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Buscar productos por nombre o código..."
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 overflow-y-auto pr-2 pb-4">
                    {filteredProducts.map(product => (
                        <button
                            key={product.id}
                            onClick={() => addToCart(product)}
                            className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:border-blue-300 hover:shadow-md transition-all text-left flex flex-col justify-between h-36 group"
                        >
                            <div>
                                <h3 className="font-bold text-gray-900 truncate group-hover:text-blue-600 transition-colors">{product.name}</h3>
                                <p className="text-sm text-gray-500">{product.category}</p>
                                {product.code && <p className="text-xs text-gray-400 mt-1">Ref: {product.code}</p>}
                            </div>
                            <div className="flex justify-between items-end mt-2">
                                <span className="font-bold text-lg text-gray-900">${product.price.toLocaleString()}</span>
                                <span className="text-xs bg-gray-100 px-2 py-1 rounded-full text-gray-600 font-medium">
                                    Stock: {product.stock}
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Cart / Invoice */}
            <div className="w-full lg:w-96 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-full overflow-hidden">
                <div className="p-5 border-b border-gray-100 bg-gray-50">
                    <h2 className="font-bold text-lg flex items-center text-gray-900">
                        <ShoppingCart className="w-5 h-5 mr-2 text-blue-600" />
                        Nueva Venta
                    </h2>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-6">
                    {/* Customer Info Section */}
                    <div className="space-y-3">
                        <h3 className="text-sm font-bold text-gray-900 flex items-center">
                            <User className="w-4 h-4 mr-2" />
                            Datos del Cliente
                        </h3>
                        <div className="grid grid-cols-2 gap-2">
                            <input
                                type="text"
                                placeholder="Cód. Cliente (Opcional)"
                                className="w-full p-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                value={customerInfo.code}
                                onChange={(e) => setCustomerInfo({ ...customerInfo, code: e.target.value })}
                            />
                            <input
                                type="text"
                                placeholder="Nombre Cliente *"
                                className="w-full p-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                value={customerInfo.name}
                                onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                            />
                        </div>
                        <input
                            type="email"
                            placeholder="Correo Electrónico (Opcional)"
                            className="w-full p-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            value={customerInfo.email}
                            onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                        />
                    </div>

                    <hr className="border-gray-100" />

                    {/* Cart Items */}
                    <div className="space-y-4">
                        {cart.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-8 text-gray-400">
                                <ShoppingCart className="w-12 h-12 mb-3 opacity-20" />
                                <p className="font-medium">El carrito está vacío</p>
                                <p className="text-sm">Selecciona productos para agregar</p>
                            </div>
                        ) : (
                            cart.map(item => (
                                <div key={item.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                                    <div className="flex-1">
                                        <p className="font-semibold text-gray-900 text-sm">{item.name}</p>
                                        <p className="text-xs text-gray-500">${item.price.toLocaleString()} x {item.quantity}</p>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <button
                                            onClick={() => updateQuantity(item.id, -1)}
                                            className="p-1 hover:bg-white rounded shadow-sm transition-colors"
                                        >
                                            <Minus className="w-4 h-4 text-gray-600" />
                                        </button>
                                        <span className="text-sm font-bold w-6 text-center text-gray-900">{item.quantity}</span>
                                        <button
                                            onClick={() => updateQuantity(item.id, 1)}
                                            className="p-1 hover:bg-white rounded shadow-sm transition-colors"
                                        >
                                            <Plus className="w-4 h-4 text-gray-600" />
                                        </button>
                                        <button
                                            onClick={() => removeFromCart(item.id)}
                                            className="p-1 hover:bg-red-100 rounded ml-1 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4 text-red-500" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="p-5 border-t border-gray-100 bg-gray-50">
                    {/* Payment Method */}
                    <div className="mb-4">
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Método de Pago</label>
                        <div className="relative">
                            <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <select
                                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm appearance-none"
                                value={paymentMethod}
                                onChange={(e) => setPaymentMethod(e.target.value)}
                            >
                                <option value="Efectivo">Efectivo</option>
                                <option value="Tarjeta de Crédito">Tarjeta de Crédito</option>
                                <option value="Tarjeta de Débito">Tarjeta de Débito</option>
                                <option value="Transferencia">Transferencia</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex justify-between items-center mb-6">
                        <span className="text-gray-500 font-medium">Total a Pagar</span>
                        <span className="text-3xl font-bold text-gray-900">${total.toLocaleString()}</span>
                    </div>
                    <button
                        onClick={handleCheckout}
                        disabled={cart.length === 0}
                        className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-200"
                    >
                        Confirmar Venta
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Ventas;
