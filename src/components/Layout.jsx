import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Package, CreditCard, LogOut, Store } from 'lucide-react';

const Layout = ({ children, onLogout }) => {
    const location = useLocation();

    const isActive = (path) => location.pathname === path;

    const navItems = [
        { path: '/', label: 'Panel Principal', icon: LayoutDashboard },
        { path: '/inventario', label: 'Inventario', icon: Package },
        { path: '/ventas', label: 'Ventas', icon: ShoppingCart },
        { path: '/gastos', label: 'Gastos', icon: CreditCard },
    ];

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
            {/* Top Navigation Bar */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 flex items-center text-blue-600 mr-8">
                                <div className="bg-blue-600 p-1.5 rounded-lg mr-2">
                                    <Store className="w-6 h-6 text-white" />
                                </div>
                                <span className="font-bold text-xl text-gray-900">Comercio 360</span>
                            </div>

                            {/* Desktop Navigation */}
                            <nav className="hidden md:flex space-x-1">
                                {navItems.map((item) => {
                                    const active = isActive(item.path);
                                    return (
                                        <Link
                                            key={item.path}
                                            to={item.path}
                                            className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${active
                                                ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                                }`}
                                        >
                                            <item.icon className={`w-4 h-4 mr-2 ${active ? 'text-white' : 'text-gray-500 group-hover:text-gray-900'}`} />
                                            {item.label}
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>

                        <div className="flex items-center">
                            <button
                                onClick={onLogout}
                                className="flex items-center text-sm font-medium text-gray-500 hover:text-red-600 transition-colors px-3 py-2 rounded-lg hover:bg-red-50"
                            >
                                <LogOut className="w-4 h-4 mr-2" />
                                Salir
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>
        </div>
    );
};

export default Layout;
