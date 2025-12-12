import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, BarChart3, PieChart, Activity, Users, CreditCard } from 'lucide-react';
import {
    BarChart,
    Bar,
    PieChart as RechartsPie,
    Pie,
    Cell,
    ResponsiveContainer,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from 'recharts';

// Sample data for charts
const monthlyRevenue = [
    { month: 'Jan', revenue: 116291 },
    { month: 'Feb', revenue: 110570 },
    { month: 'Mar', revenue: 104398 },
];

const branchData = [
    { name: 'Giza', value: 114489, percentage: 34 },
    { name: 'Alex', value: 110569, percentage: 33 },
    { name: 'Cairo', value: 106200, percentage: 32 },
];

const productLineRevenue = [
    { name: 'Food and beverages', revenue: 56144.84 },
    { name: 'Sports and travel', revenue: 55632.76 },
    { name: 'Electronic accessories', revenue: 54337.52 },
    { name: 'Fashion accessories', revenue: 54305.51 },
    { name: 'Health and beauty', revenue: 53919.42 },
    { name: 'Home and lifestyle', revenue: 53656.06 },
];

const productLineQuantity = [
    { name: 'Fashion accessories', quantity: 971 },
    { name: 'Food and beverages', quantity: 952 },
    { name: 'Electronic accessories', quantity: 945 },
    { name: 'Sports and travel', quantity: 920 },
    { name: 'Home and lifestyle', quantity: 911 },
    { name: 'Health and beauty', quantity: 896 },
];

// Distinct, vibrant palette for better differentiation
const COLORS = [
    '#4F46E5', // Indigo (Primary)
    '#10B981', // Emerald (Success)
    '#F59E0B', // Amber (Warning)
    '#EF4444', // Red (Danger)
    '#8B5CF6', // Violet
    '#EC4899', // Pink
    '#06B6D4', // Cyan
];

// Color mapping for product lines (consistent across both charts)
const PRODUCT_LINE_COLORS = {
    'Food and beverages': '#4F46E5',      // Indigo
    'Sports and travel': '#10B981',       // Emerald
    'Electronic accessories': '#F59E0B',  // Amber
    'Fashion accessories': '#EF4444',     // Red
    'Health and beauty': '#8B5CF6',       // Violet
    'Home and lifestyle': '#EC4899',      // Pink
};

// Helper function to get color for a product line
const getProductLineColor = (productLineName) => {
    return PRODUCT_LINE_COLORS[productLineName] || '#6B7280'; // Default gray if not found
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white border border-[#E5E5E5] rounded-xl p-3 shadow-lg">
                {label && <div className="text-[13px] mb-1 font-semibold">{label}</div>}
                {payload.map((entry, index) => {
                    let labelText = 'Value: ';
                    let prefix = '';

                    if (entry.name === 'revenue') {
                        labelText = 'Revenue: ';
                        prefix = '₹';
                    } else if (entry.name === 'quantity') {
                        labelText = 'Quantity: ';
                        prefix = '';
                    } else if (entry.name === 'value') {
                        labelText = 'Share: ';
                    }

                    return (
                        <div key={index} className="text-[13px]">
                            <span className="text-[#666]">{labelText}</span>
                            <span className="font-medium" style={{ color: entry.fill }}>
                                {prefix}{entry.value.toLocaleString()}
                            </span>
                        </div>
                    );
                })}
            </div>
        );
    }
    return null;
};

export default function SalesAnalytics() {
    return (
        <div className="p-8 w-full mx-auto space-y-6">
            <div className="mb-2">
                <h1 className="text-2xl font-bold">Sales Analytics</h1>
                <p className="text-gray-500 text-sm">Overview of your business performance</p>
            </div>

            {/* Stats Cards Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="bg-white rounded-2xl p-6 border border-[#E5E5E5] shadow-sm hover:shadow-md transition-shadow"
                >
                    <div className="flex items-start justify-between mb-4">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                            <TrendingUp className="w-5 h-5" />
                        </div>
                    </div>
                    <h3 className="text-[28px] font-bold mb-1 text-gray-900">₹331.3K</h3>
                    <p className="text-[13px] text-gray-500">Total Revenue</p>
                    <div className="h-1 w-full bg-gray-100 mt-4 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 w-[75%] rounded-full" />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="bg-white rounded-2xl p-6 border border-[#E5E5E5] shadow-sm hover:shadow-md transition-shadow"
                >
                    <div className="flex items-start justify-between mb-4">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                            <CreditCard className="w-5 h-5" />
                        </div>
                        <span className="text-[12px] text-gray-500 font-medium">Complete</span>
                    </div>
                    <h3 className="text-[28px] font-bold mb-1 text-gray-900">1,000</h3>
                    <p className="text-[13px] text-gray-500">Total Transactions</p>
                    <div className="h-1 w-full bg-gray-100 mt-4 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 w-full rounded-full" />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="bg-white rounded-2xl p-6 border border-[#E5E5E5] shadow-sm hover:shadow-md transition-shadow"
                >
                    <div className="flex items-start justify-between mb-4">
                        <div className="p-2 bg-yellow-50 text-yellow-600 rounded-lg">
                            <Users className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-[28px] font-bold text-gray-900">7.05</h3>
                        <span className="text-yellow-500 text-lg">★</span>
                    </div>
                    <p className="text-[13px] text-gray-500">Average Rating</p>
                    <div className="h-1 w-full bg-gray-100 mt-4 rounded-full overflow-hidden">
                        <div className="h-full bg-yellow-500 w-[70%] rounded-full" />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="bg-white rounded-2xl p-6 border border-[#E5E5E5] shadow-sm hover:shadow-md transition-shadow"
                >
                    <div className="flex items-start justify-between mb-4">
                        <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                            <Activity className="w-5 h-5" />
                        </div>
                        <span className="text-[12px] text-purple-600 font-medium bg-purple-50 px-2 py-1 rounded-full">Leader</span>
                    </div>
                    <h3 className="text-[28px] font-bold mb-1 text-gray-900">F&B</h3>
                    <p className="text-[13px] text-gray-500">Top Selling Category</p>
                    <div className="h-1 w-full bg-gray-100 mt-4 rounded-full overflow-hidden">
                        <div className="h-full bg-purple-500 w-[85%] rounded-full" />
                    </div>
                </motion.div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Bar Chart - Monthly Revenue */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="lg:col-span-2 bg-white rounded-2xl p-6 border border-[#E5E5E5] shadow-sm"
                >
                    <div className="mb-6 flex items-center gap-2">
                        <div className="p-2 bg-gray-50 rounded-lg">
                            <BarChart3 className="w-5 h-5 text-gray-700" />
                        </div>
                        <div>
                            <h3 className="text-[18px] font-semibold text-gray-900">Monthly Revenue</h3>
                            <p className="text-[13px] text-gray-500">Revenue trend across 3 months</p>
                        </div>
                    </div>

                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={monthlyRevenue} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                            <XAxis
                                dataKey="month"
                                stroke="#9CA3AF"
                                tick={{ fontSize: 12, fill: '#6B7280', fontWeight: 600 }}
                                axisLine={{ stroke: '#E5E7EB' }}
                                tickLine={false}
                                dy={10}
                            />
                            <YAxis
                                stroke="#9CA3AF"
                                tick={{ fontSize: 12, fill: '#6B7280', fontWeight: 600 }}
                                axisLine={false}
                                tickLine={false}
                                tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`}
                                domain={['dataMin - 5000', 'auto']}
                            />
                            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F9FAFB' }} />
                            <Bar
                                dataKey="revenue"
                                radius={[6, 6, 0, 0]}
                                animationDuration={1500}
                                animationEasing="ease-out"
                                barSize={60}
                            >
                                {monthlyRevenue.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Pie Chart - Branch Revenue Share */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.15 }}
                    className="bg-white rounded-2xl p-6 border border-[#E5E5E5] shadow-sm"
                >
                    <div className="mb-6 flex items-center gap-2">
                        <div className="p-2 bg-gray-50 rounded-lg">
                            <PieChart className="w-5 h-5 text-gray-700" />
                        </div>
                        <div>
                            <h3 className="text-[18px] font-semibold text-gray-900">Branch Share</h3>
                            <p className="text-[13px] text-gray-500">Revenue by location</p>
                        </div>
                    </div>

                    <div className="flex justify-center">
                        <ResponsiveContainer width="100%" height={220}>
                            <RechartsPie>
                                <Pie
                                    data={branchData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                    animationDuration={1500}
                                    animationEasing="ease-out"
                                    stroke="none"
                                >
                                    {branchData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                            </RechartsPie>
                        </ResponsiveContainer>
                    </div>

                    <div className="mt-6 space-y-3">
                        {branchData.map((item, index) => (
                            <div key={item.name} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg transition-colors">
                                <div className="flex items-center gap-3">
                                    <div
                                        className="w-3 h-3 rounded-full shadow-sm"
                                        style={{ backgroundColor: COLORS[index] }}
                                    />
                                    <span className="text-[14px] font-bold text-gray-800">{item.name}</span>
                                </div>
                                <span className="text-[14px] font-bold text-gray-600">({item.percentage}%)</span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Product Line Analysis Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Revenue by Product Line */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="bg-white rounded-2xl p-6 border border-[#E5E5E5] shadow-sm"
                >
                    <div className="mb-6 flex items-center gap-2">
                        <div className="p-2 bg-gray-50 rounded-lg">
                            <BarChart3 className="w-5 h-5 text-gray-700" />
                        </div>
                        <div>
                            <h3 className="text-[18px] font-semibold text-gray-900">Revenue by Product Line</h3>
                            <p className="text-[13px] text-gray-500">Total sales per category</p>
                        </div>
                    </div>

                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={productLineRevenue} margin={{ top: 5, right: 30, left: 40, bottom: 70 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                            <XAxis
                                dataKey="name"
                                tick={{ fontSize: 11, fill: '#374151', fontWeight: 600 }}
                                axisLine={{ stroke: '#9CA3AF' }}
                                tickLine={false}
                                interval={0}
                                angle={-45}
                                textAnchor="end"
                                height={60}
                            />
                            <YAxis
                                domain={['dataMin - 1000', 'auto']}
                                tick={{ fontSize: 12, fill: '#374151', fontWeight: 600 }}
                                axisLine={false}
                                tickLine={false}
                                tickFormatter={(value) => `₹${(value / 1000).toFixed(1)}K`}
                            />
                            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F9FAFB' }} />
                            <Bar dataKey="revenue" radius={[4, 4, 0, 0]} barSize={40} animationDuration={1500}>
                                {productLineRevenue.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={getProductLineColor(entry.name)} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Quantity Sold by Product Line */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.25 }}
                    className="bg-white rounded-2xl p-6 border border-[#E5E5E5] shadow-sm"
                >
                    <div className="mb-6 flex items-center gap-2">
                        <div className="p-2 bg-gray-50 rounded-lg">
                            <BarChart3 className="w-5 h-5 text-gray-700" />
                        </div>
                        <div>
                            <h3 className="text-[18px] font-semibold text-gray-900">Quantity Sold</h3>
                            <p className="text-[13px] text-gray-500">Items sold per category</p>
                        </div>
                    </div>

                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={productLineQuantity} margin={{ top: 5, right: 30, left: 40, bottom: 70 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                            <XAxis
                                dataKey="name"
                                tick={{ fontSize: 11, fill: '#374151', fontWeight: 600 }}
                                axisLine={{ stroke: '#9CA3AF' }}
                                tickLine={false}
                                interval={0}
                                angle={-45}
                                textAnchor="end"
                                height={60}
                            />
                            <YAxis
                                domain={['dataMin - 50', 'auto']}
                                tick={{ fontSize: 12, fill: '#374151', fontWeight: 600 }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F9FAFB' }} />
                            <Bar dataKey="quantity" radius={[4, 4, 0, 0]} barSize={40} animationDuration={1500}>
                                {productLineQuantity.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={getProductLineColor(entry.name)} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>
            </div>
        </div>
    );
}
