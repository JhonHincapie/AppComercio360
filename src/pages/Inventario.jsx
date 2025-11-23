import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Plus, Search, AlertTriangle, Package, Calendar, DollarSign, TrendingDown, FileText, Edit, Trash2 } from 'lucide-react';

const Inventario = () => {
    const { products, addProduct, updateProduct, deleteProduct, purchases } = useStore();
    const [showAddForm, setShowAddForm] = useState(false);
    const [showEditForm, setShowEditForm] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [purchaseSearchTerm, setPurchaseSearchTerm] = useState('');

    // Form State
    const [newProduct, setNewProduct] = useState({
        code: '',
        name: '',
        price: '',
        stock: '',
        category: '',
        cost: '',
        minStock: '',
        expiryDate: '',
        provider: '',
        invoiceNumber: '' // Added Invoice Number
    });

    const [editingProduct, setEditingProduct] = useState(null);

    const handleSubmit = (e) => {
        e.preventDefault();
        addProduct({
            code: newProduct.code,
            name: newProduct.name,
            price: Number(newProduct.price),
            stock: Number(newProduct.stock),
            category: newProduct.category,
            cost: Number(newProduct.cost),
            minStock: Number(newProduct.minStock),
            expiryDate: newProduct.expiryDate,
            provider: newProduct.provider,
            invoiceNumber: newProduct.invoiceNumber
        });
        setShowAddForm(false);
        setNewProduct({
            code: '', name: '', price: '', stock: '', category: '',
            cost: '', minStock: '', expiryDate: '', provider: '', invoiceNumber: ''
        });
    };

    const handleEditClick = (product) => {
        setEditingProduct({ ...product });
        setShowEditForm(true);
    };

    const handleUpdate = (e) => {
        e.preventDefault();
        updateProduct(editingProduct.id, {
            ...editingProduct,
            price: Number(editingProduct.price),
            stock: Number(editingProduct.stock),
            cost: Number(editingProduct.cost),
            minStock: Number(editingProduct.minStock)
        });
        setShowEditForm(false);
        setEditingProduct(null);
    };

    const handleDeleteClick = (id) => {
        if (window.confirm('¿Estás seguro de que deseas eliminar este producto?')) {
            deleteProduct(id);
        }
    };

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.code && p.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (p.provider && p.provider.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const filteredPurchases = purchases.filter(p =>
        p.provider.toLowerCase().includes(purchaseSearchTerm.toLowerCase()) ||
        p.invoice.toLowerCase().includes(purchaseSearchTerm.toLowerCase()) ||
        p.product.toLowerCase().includes(purchaseSearchTerm.toLowerCase())
    );

    // Summary Metrics
    const totalInventoryValue = products.reduce((acc, p) => acc + (p.cost * p.stock), 0);
    const lowStockCount = products.filter(p => p.stock < p.minStock).length;
    const expiringCount = products.filter(p => {
        if (!p.expiryDate) return false;
        const today = new Date();
        const expiry = new Date(p.expiryDate);
        const diffTime = expiry - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 15 && diffDays >= 0;
    }).length;

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Gestión de Inventario</h2>
                    <p className="text-gray-500">Administra tus productos y stock</p>
                </div>
                <button
                    onClick={() => setShowAddForm(true)}
                    className="flex items-center bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors font-medium shadow-sm shadow-blue-200"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Agregar Producto
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-sm font-medium mb-2">Valor Total Inventario</p>
                    <h3 className="text-2xl font-bold text-gray-900">$ {totalInventoryValue.toLocaleString()}</h3>
                    <div className="mt-2 flex items-center text-sm text-gray-500">
                        <Package className="w-4 h-4 mr-1" />
                        {products.length} productos
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-sm font-medium mb-2">Stock Bajo</p>
                    <h3 className="text-2xl font-bold text-gray-900">{lowStockCount}</h3>
                    <div className="mt-2 flex items-center text-sm text-red-600 font-medium">
                        <AlertTriangle className="w-4 h-4 mr-1" />
                        productos bajo mínimo
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-sm font-medium mb-2">Próximos a Caducar</p>
                    <h3 className="text-2xl font-bold text-gray-900">{expiringCount}</h3>
                    <div className="mt-2 flex items-center text-sm text-yellow-600 font-medium">
                        <Calendar className="w-4 h-4 mr-1" />
                        en 15 días o menos
                    </div>
                </div>
            </div>

            {/* Product List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-5 border-b border-gray-100 bg-white">
                    <h3 className="font-semibold text-gray-900 mb-4">Productos en Inventario</h3>
                    <div className="relative bg-gray-50 rounded-xl">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Buscar por nombre, categoría o proveedor..."
                            className="w-full pl-10 pr-4 py-3 bg-transparent border-none focus:ring-0 text-gray-900 placeholder-gray-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-white border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider">Producto</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider">Categoría</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider">Cantidad</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider">Precio</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider">Costo</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider">Caducidad</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider">Estado</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredProducts.map((product) => {
                                const isLowStock = product.stock < product.minStock;
                                const isExpiring = product.expiryDate && new Date(product.expiryDate) <= new Date(new Date().setDate(new Date().getDate() + 15));

                                return (
                                    <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-medium text-gray-900">{product.name}</span>
                                                <span className="text-xs text-gray-500">{product.provider}</span>
                                                {product.code && <span className="text-xs text-gray-400">Ref: {product.code}</span>}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.category}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.stock}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">$ {product.price.toLocaleString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">$ {product.cost ? product.cost.toLocaleString() : '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            {product.expiryDate ? (
                                                <div className="flex flex-col">
                                                    <span className={isExpiring ? 'text-yellow-600 font-medium' : 'text-gray-900'}>
                                                        {new Date(product.expiryDate).toLocaleDateString()}
                                                    </span>
                                                    <span className="text-xs text-gray-500">
                                                        {Math.ceil((new Date(product.expiryDate) - new Date()) / (1000 * 60 * 60 * 24))} días
                                                    </span>
                                                </div>
                                            ) : '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {isExpiring ? (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-50 text-yellow-700 border border-yellow-200">
                                                    Caduca Pronto
                                                </span>
                                            ) : isLowStock ? (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200">
                                                    Bajo Stock
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                                                    Normal
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={() => handleEditClick(product)}
                                                    className="p-1 hover:bg-blue-50 rounded text-gray-500 hover:text-blue-600 transition-colors"
                                                    title="Editar"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteClick(product.id)}
                                                    className="p-1 hover:bg-red-50 rounded text-gray-500 hover:text-red-600 transition-colors"
                                                    title="Eliminar"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Purchase History */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-5 border-b border-gray-100 bg-white">
                    <h3 className="font-semibold text-gray-900 mb-4">Historial de Compras</h3>
                    <div className="relative bg-gray-50 rounded-xl">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Buscar por proveedor, factura o producto..."
                            className="w-full pl-10 pr-4 py-3 bg-transparent border-none focus:ring-0 text-gray-900 placeholder-gray-500"
                            value={purchaseSearchTerm}
                            onChange={(e) => setPurchaseSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-white border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider">Fecha</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider">Proveedor</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider">Factura</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider">Productos</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider">Unidades</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-900 uppercase tracking-wider">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredPurchases.map((purchase) => (
                                <tr key={purchase.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(purchase.date).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                                            {purchase.provider}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium bg-gray-100 text-gray-700">
                                            {purchase.invoice}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{purchase.product}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{purchase.units} unidades</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">$ {purchase.total.toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Product Modal */}
            {showAddForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-8 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="text-xl font-bold text-gray-900">Agregar Nuevo Producto</h3>
                            <button onClick={() => setShowAddForm(false)} className="text-gray-400 hover:text-gray-600">
                                <span className="text-2xl">&times;</span>
                            </button>
                        </div>
                        <p className="text-gray-500 mb-6 text-sm">Completa la información del producto para agregarlo al inventario</p>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Código *</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="Ej: P001"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        value={newProduct.code}
                                        onChange={e => setNewProduct({ ...newProduct, code: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Número de Factura Proveedor</label>
                                    <input
                                        type="text"
                                        placeholder="Ej: FAC-12345"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        value={newProduct.invoiceNumber}
                                        onChange={e => setNewProduct({ ...newProduct, invoiceNumber: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Nombre del Producto *</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        value={newProduct.name}
                                        onChange={e => setNewProduct({ ...newProduct, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Categoría *</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        value={newProduct.category}
                                        onChange={e => setNewProduct({ ...newProduct, category: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Cantidad *</label>
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        value={newProduct.stock}
                                        onChange={e => setNewProduct({ ...newProduct, stock: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Precio Venta *</label>
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        value={newProduct.price}
                                        onChange={e => setNewProduct({ ...newProduct, price: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Costo *</label>
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        value={newProduct.cost}
                                        onChange={e => setNewProduct({ ...newProduct, cost: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Stock Mínimo *</label>
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        value={newProduct.minStock}
                                        onChange={e => setNewProduct({ ...newProduct, minStock: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Fecha de Caducidad</label>
                                    <input
                                        type="date"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-500"
                                        value={newProduct.expiryDate}
                                        onChange={e => setNewProduct({ ...newProduct, expiryDate: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-900 mb-1">Proveedor</label>
                                <input
                                    type="text"
                                    className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                    value={newProduct.provider}
                                    onChange={e => setNewProduct({ ...newProduct, provider: e.target.value })}
                                />
                            </div>

                            <div className="flex justify-end space-x-3 mt-8 pt-4 border-t border-gray-50">
                                <button
                                    type="button"
                                    onClick={() => setShowAddForm(false)}
                                    className="px-6 py-3 text-sm font-bold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-3 text-sm font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
                                >
                                    Agregar Producto
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Product Modal */}
            {showEditForm && editingProduct && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-8 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="text-xl font-bold text-gray-900">Editar Producto</h3>
                            <button onClick={() => setShowEditForm(false)} className="text-gray-400 hover:text-gray-600">
                                <span className="text-2xl">&times;</span>
                            </button>
                        </div>

                        <form onSubmit={handleUpdate} className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Código *</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        value={editingProduct.code}
                                        onChange={e => setEditingProduct({ ...editingProduct, code: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Nombre del Producto *</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        value={editingProduct.name}
                                        onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Categoría *</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        value={editingProduct.category}
                                        onChange={e => setEditingProduct({ ...editingProduct, category: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Proveedor</label>
                                    <input
                                        type="text"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        value={editingProduct.provider}
                                        onChange={e => setEditingProduct({ ...editingProduct, provider: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Cantidad *</label>
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        value={editingProduct.stock}
                                        onChange={e => setEditingProduct({ ...editingProduct, stock: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Precio Venta *</label>
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        value={editingProduct.price}
                                        onChange={e => setEditingProduct({ ...editingProduct, price: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Costo *</label>
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        value={editingProduct.cost}
                                        onChange={e => setEditingProduct({ ...editingProduct, cost: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Stock Mínimo *</label>
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                        value={editingProduct.minStock}
                                        onChange={e => setEditingProduct({ ...editingProduct, minStock: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 mb-1">Fecha de Caducidad</label>
                                    <input
                                        type="date"
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-500"
                                        value={editingProduct.expiryDate}
                                        onChange={e => setEditingProduct({ ...editingProduct, expiryDate: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end space-x-3 mt-8 pt-4 border-t border-gray-50">
                                <button
                                    type="button"
                                    onClick={() => setShowEditForm(false)}
                                    className="px-6 py-3 text-sm font-bold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-3 text-sm font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
                                >
                                    Guardar Cambios
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Inventario;
