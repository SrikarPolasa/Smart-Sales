import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bot, BarChart2, Users, TrendingUp, Lock, User, Smartphone, Target, Activity } from 'lucide-react';

const Dashboard = () => {
    const { user } = useAuth();

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            {/* Header Section */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Sales Intelligence Dashboard</h1>
                <p className="text-gray-500 mt-2">Advanced analytics and predictive insights for your sales performance</p>
            </div>

            {/* User Welcome Card */}
            <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center text-white text-2xl font-bold">
                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h2 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name}!</h2>
                            <span className="text-2xl">👋</span>
                        </div>
                        <p className="text-gray-500 mb-2">Ready to unlock your sales potential with AI-powered insights</p>
                        <div className="flex items-center gap-6 text-sm">
                            <span className="text-gray-500">
                                Email: <span className="text-gray-900">{user?.email}</span>
                            </span>
                            <span className="flex items-center gap-2 text-gray-500">
                                Status: <span className="flex items-center gap-1 text-blue-600 font-medium"><span className="w-2 h-2 bg-blue-600 rounded-full"></span>Active</span>
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Features Grid */}
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* AI Sales Prediction */}
                    <Link to="/prediction" className="block group">
                        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all h-full">
                            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <Bot className="w-6 h-6 text-purple-600" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">AI Sales Prediction</h3>
                            <p className="text-gray-500 text-sm mb-4">Access advanced machine learning models for accurate sales forecasting</p>
                            <span className="inline-block bg-black text-white text-xs font-bold px-2 py-1 rounded">NEW</span>
                        </div>
                    </Link>

                    {/* Sales Analytics */}
                    <Link to="/analytics" className="block group">
                        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all h-full">
                            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <BarChart2 className="w-6 h-6 text-emerald-600" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Sales Analytics</h3>
                            <p className="text-gray-500 text-sm">Comprehensive sales data visualization and performance metrics</p>
                        </div>
                    </Link>

                    {/* Customer Insights */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all h-full cursor-pointer group">
                        <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <Users className="w-6 h-6 text-indigo-600" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Customer Insights</h3>
                        <p className="text-gray-500 text-sm">Deep dive into customer behavior and segmentation analysis</p>
                    </div>

                    {/* Performance Reports */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all h-full cursor-pointer group">
                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <TrendingUp className="w-6 h-6 text-blue-600" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Performance Reports</h3>
                        <p className="text-gray-500 text-sm">Generate detailed sales performance and trend analysis reports</p>
                    </div>
                </div>

                {/* Recent Activity Sidebar */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm h-full">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Recent Activity</h3>
                    <div className="flex flex-col items-center justify-center h-[300px] text-gray-400">
                        <Activity className="w-12 h-12 mb-3 opacity-20" />
                        <p>No recent activity</p>
                    </div>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm text-center">
                    <h3 className="text-3xl font-bold text-gray-900 mb-1">24/7</h3>
                    <p className="text-gray-500 text-sm font-medium tracking-wider uppercase">UPTIME</p>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm text-center">
                    <h3 className="text-3xl font-bold text-gray-900 mb-1">99.9%</h3>
                    <p className="text-gray-500 text-sm font-medium tracking-wider uppercase">ACCURACY</p>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm text-center">
                    <h3 className="text-3xl font-bold text-gray-900 mb-1">500+</h3>
                    <p className="text-gray-500 text-sm font-medium tracking-wider uppercase">ACTIVE USERS</p>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm text-center">
                    <h3 className="text-3xl font-bold text-gray-900 mb-1">1M+</h3>
                    <p className="text-gray-500 text-sm font-medium tracking-wider uppercase">PREDICTIONS</p>
                </div>
            </div>

            {/* Platform Capabilities */}
            <div>
                <h3 className="text-xl font-bold text-gray-900 mb-6">Platform Capabilities</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all">
                        <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                            <Lock className="w-5 h-5 text-orange-600" />
                        </div>
                        <h4 className="font-bold text-gray-900 mb-2">Secure Authentication</h4>
                        <p className="text-gray-500 text-sm">Enterprise-grade security with encrypted data protection</p>
                    </div>
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all">
                        <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                            <User className="w-5 h-5 text-indigo-600" />
                        </div>
                        <h4 className="font-bold text-gray-900 mb-2">Profile Management</h4>
                        <p className="text-gray-500 text-sm">Complete control over user profiles and preferences</p>
                    </div>
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                            <Smartphone className="w-5 h-5 text-blue-600" />
                        </div>
                        <h4 className="font-bold text-gray-900 mb-2">Responsive Models</h4>
                        <p className="text-gray-500 text-sm">Adaptive graph models that work across all devices</p>
                    </div>
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all">
                        <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center mb-4">
                            <Target className="w-5 h-5 text-pink-600" />
                        </div>
                        <h4 className="font-bold text-gray-900 mb-2">Accurate Predictions</h4>
                        <p className="text-gray-500 text-sm">ML-powered forecasting with 95%+ accuracy rate</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
