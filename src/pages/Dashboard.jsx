import React from 'react';
import { useStore } from '../context/StoreContext';
import { TrendingUp, AlertTriangle, DollarSign, Package, Calendar, ShoppingBag, CreditCard } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const StatCard = ({ title, value, subtext, icon: Icon, trend }) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between h-full">
        <div>
            <p className="text-gray-500 text-sm font-medium mb-2">{title}</p>
            <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
        </div>
        <div className="mt-4 flex items-center justify-between">
            {trend && (
                <span className={`text-sm font-medium ${trend > 0 ? 'text-green-600' : 'text-red-600'} flex items-center`}>
                    <TrendingUp className={`w-4 h-4 mr-1 ${trend < 0 ? 'transform rotate-180' : ''}`} />
                    {Math.abs(trend)}% vs mes anterior
                </span>
            )}
            {subtext && <span className="text-sm text-gray-400">{subtext}</span>}
        </div>
    </div>
);

const AlertCard = ({ title, count, message, type, items }) => {
    const isWarning = type === 'warning';
    const bgColor = isWarning ? 'bg-yellow-50' : 'bg-red-50';
    const borderColor = isWarning ? 'border-yellow-200' : 'border-red-200';
    const textColor = isWarning ? 'text-yellow-800' : 'text-red-800';
    const iconColor = isWarning ? 'text-yellow-600' : 'text-red-600';

    return (
        <div className={`${bgColor} border ${borderColor} rounded-xl p-4 mb-4`}>
            <div className="flex items-start">
                <div className="flex-shrink-0">
                    {isWarning ? <Calendar className={`w-5 h-5 ${iconColor}`} /> : <AlertTriangle className={`w-5 h-5 ${iconColor}`} />}
                </div>
                <div className="ml-3 w-full">
                    <h3 className={`text-sm font-bold ${textColor}`}>{title}</h3>
                    <div className={`mt-1 text-sm ${textColor}`}>
                        <p>{count} producto(s) {message}</p>
                    </div>
                    {items.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                            {items.map(item => (
                                <span key={item.id} className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white ${textColor} border ${borderColor} shadow-sm`}>
                                    {item.name} <span className="ml-1 font-bold">({item.stock || item.daysLeft + ' días'})</span>
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const Dashboard = () => {
    const { products, sales, expenses } = useStore();

    // Calculate metrics
    const totalSales = sales.reduce((acc, sale) => acc + sale.total, 0);
    const totalExpenses = expenses.reduce((acc, exp) => acc + exp.amount, 0);
    const netProfit = totalSales - totalExpenses;
    const inventoryValue = products.reduce((acc, p) => acc + (p.price * p.stock), 0);

    // Alerts Logic
    const lowStockProducts = products.filter(p => p.stock < 5);

    // Mock Expiry Logic
    const today = new Date();
    const expiringProducts = products.filter(p => {
        if (!p.expiryDate) return false;
        const expiry = new Date(p.expiryDate);
        const diffTime = expiry - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 15 && diffDays >= 0;
    }).map(p => {
        const expiry = new Date(p.expiryDate);
        const diffTime = expiry - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return { ...p, daysLeft: diffDays };
    });

    // Chart Data Preparation
    // 1. Sales by Day (Last 7 Days)
    const getLast7Days = () => {
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            days.push(d.toISOString().split('T')[0]);
        }
        return days;
    };

    const last7Days = getLast7Days();
    const salesData = last7Days.map(date => {
        // Match date string prefix (YYYY-MM-DD)
        const daySales = sales.filter(s => s.date && s.date.startsWith(date));
        const total = daySales.reduce((acc, s) => acc + s.total, 0);
        // Create a localized day name, e.g., "Mon", "Tue"
        // Note: 'date' is YYYY-MM-DD. We need to parse it correctly to avoid timezone issues if possible,
        // but for simplicity new Date(date) usually works in local time or UTC depending on browser.
        // To be safe for display, we can just use the weekday index or similar.
        // Let's use a simple approach:
        const d = new Date(date + 'T00:00:00'); // Force local time or specific time to avoid day shift
        const dayName = d.toLocaleDateString('es-ES', { weekday: 'short' });

        return {
            name: dayName.charAt(0).toUpperCase() + dayName.slice(1), // Capitalize
            ventas: total
        };
    });

    // 2. Inventory by Category
    const categoryData = products.reduce((acc, product) => {
        const existing = acc.find(item => item.name === product.category);
        if (existing) {
            existing.value += Number(product.stock);
        } else {
            acc.push({ name: product.category, value: Number(product.stock) });
        }
        return acc;
    }, []);

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Panel Principal</h2>
                <p className="text-gray-500">Resumen general de tu negocio</p>
            </div>

            {/* Alerts Section */}
            <div className="space-y-4">
                {expiringProducts.length > 0 && (
                    <AlertCard
                        title="Productos Próximos a Caducar"
                        count={expiringProducts.length}
                        message="caducarán en los próximos 15 días:"
                        type="warning"
                        items={expiringProducts}
                    />
                )}

                {lowStockProducts.length > 0 && (
                    <AlertCard
                        title="Stock Bajo"
                        count={lowStockProducts.length}
                        message="con inventario bajo:"
                        type="error"
                        items={lowStockProducts}
                    />
                )}
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Ventas Totales"
                    value={`$${totalSales.toLocaleString()}`}
                    trend={12.5}
                    icon={ShoppingBag}
                />
                <StatCard
                    title="Gastos Totales"
                    value={`$${totalExpenses.toLocaleString()}`}
                    trend={5.2}
                    icon={CreditCard}
                />
                <StatCard
                    title="Ganancia Neta"
                    value={`$${netProfit.toLocaleString()}`}
                    trend={18.3}
                    icon={DollarSign}
                />
                <StatCard
                    title="Valor Inventario"
                    value={`$${inventoryValue.toLocaleString()}`}
                    subtext={`${products.length} productos`}
                    icon={Package}
                />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Sales Chart */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Ventas de la Semana</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={salesData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `$${value}`} />
                                <Tooltip
                                    formatter={(value) => [`$${value.toLocaleString()}`, 'Ventas']}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar dataKey="ventas" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Inventory Chart */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Inventario por Categoría</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={categoryData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" axisLine={false} tickLine={false} />
                                <YAxis dataKey="name" type="category" width={100} axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]} name="Stock" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
