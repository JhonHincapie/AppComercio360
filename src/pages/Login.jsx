import React, { useState } from 'react';
import { Home } from 'lucide-react';

const Login = ({ onLogin }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        // Mock login - accept any input for demo
        if (username && password) {
            onLogin(username);
        }
    };

    return (
        <div className="min-h-screen bg-blue-600 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 text-center">
                <div className="flex justify-center mb-6">
                    <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
                        <Home className="w-8 h-8 text-white" />
                    </div>
                </div>

                <h1 className="text-2xl font-bold text-gray-900 mb-2">Comercio 360</h1>
                <p className="text-gray-500 mb-8">Sistema de gestión para pequeños comercios</p>

                <form onSubmit={handleSubmit} className="space-y-4 text-left">
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">Usuario</label>
                        <input
                            type="text"
                            placeholder="Ingresa tu usuario"
                            className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">Contraseña</label>
                        <input
                            type="password"
                            placeholder="Ingresa tu contraseña"
                            className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30 mt-4"
                    >
                        Iniciar Sesión
                    </button>
                </form>

                <p className="text-xs text-gray-400 mt-6">
                    Demo: usa cualquier usuario y contraseña
                </p>
            </div>
        </div>
    );
};

export default Login;
