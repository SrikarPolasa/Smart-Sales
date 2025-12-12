import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, History, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useAuth } from '../context/AuthContext';

export default function LuxPrediction() {
    const { user } = useAuth();
    const token = localStorage.getItem('token');

    const [productLine, setProductLine] = useState('');
    const [branch, setBranch] = useState('');
    const [city, setCity] = useState('');
    const [unitPrice, setUnitPrice] = useState('');
    const [date, setDate] = useState(new Date());
    const [isLoading, setIsLoading] = useState(false);
    const [latestPrediction, setLatestPrediction] = useState(null);
    const [predictionHistory, setPredictionHistory] = useState([]);

    // Load prediction history from localStorage on component mount
    useEffect(() => {
        const savedHistory = localStorage.getItem('predictionHistory');
        if (savedHistory) {
            try {
                setPredictionHistory(JSON.parse(savedHistory));
            } catch (error) {
                console.error('Error loading prediction history:', error);
            }
        }
    }, []);

    // Save prediction history to localStorage whenever it changes
    useEffect(() => {
        if (predictionHistory.length > 0) {
            localStorage.setItem('predictionHistory', JSON.stringify(predictionHistory));
        }
    }, [predictionHistory]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!productLine || !branch || !city || !unitPrice || !date) return;

        if (!token) {
            alert("Authentication token missing. Please login again.");
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch('/api/auth/ml/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    product_line: productLine.toLowerCase(),
                    branch: branch.toLowerCase(),
                    city: city.toLowerCase(),
                    unit_price: parseFloat(unitPrice),
                    date: date.toISOString().split('T')[0]
                })
            });

            const data = await response.json();

            if (data.success) {
                const predictedSales = data.prediction.predicted_sales_amount;
                const price = parseFloat(unitPrice);
                const quantity = Math.round(predictedSales / price);

                const prediction = {
                    id: Date.now().toString(),
                    productLine,
                    branch,
                    city,
                    unitPrice: price,
                    date: date.toISOString().split('T')[0],
                    predictedSales: predictedSales,
                    quantity: quantity,
                    estimatedRange: [
                        predictedSales * 0.95,
                        predictedSales * 1.05
                    ],
                    timestamp: new Date(),
                };

                setLatestPrediction(prediction);

                // Add to prediction history
                setPredictionHistory(prev => [prediction, ...prev].slice(0, 10)); // Keep last 10 predictions
            } else {
                alert('Prediction failed: ' + data.error);
            }
        } catch (error) {
            console.error('Prediction error:', error);
            alert('Prediction failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const deletePrediction = (predictionId) => {
        setPredictionHistory(prev => {
            const updated = prev.filter(pred => pred.id !== predictionId);
            if (updated.length === 0) {
                localStorage.removeItem('predictionHistory');
            }
            return updated;
        });
    };

    return (
        <div className="p-8 w-full mx-auto space-y-6">
            {/* Prediction Form */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="bg-white rounded-2xl p-6 border border-[#E5E5E5] shadow-sm max-w-2xl mx-auto"
            >
                <div className="mb-6">
                    <h3 className="text-[18px] mb-1 font-semibold">ML Prediction Form</h3>
                    <p className="text-[13px] text-[#C6C6C6]">Input parameters for sales forecast</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <motion.div
                        className="space-y-2"
                        whileHover={{ scale: 1.01 }}
                        transition={{ duration: 0.2 }}
                    >
                        <Label htmlFor="productLine" className="text-[13px]">Product Line</Label>
                        <Select value={productLine} onValueChange={setProductLine}>
                            <SelectTrigger className="bg-[#F9F9F9] border-[#E5E5E5] rounded-xl h-11 hover:border-[#C6C6C6] hover:shadow-sm transition-all duration-200 focus:ring-2 focus:ring-black/5">
                                <SelectValue placeholder="Select product line" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Electronic accessories">Electronic accessories</SelectItem>
                                <SelectItem value="Fashion accessories">Fashion accessories</SelectItem>
                                <SelectItem value="Food and beverages">Food and beverages</SelectItem>
                                <SelectItem value="Health and beauty">Health and beauty</SelectItem>
                                <SelectItem value="Home and lifestyle">Home and lifestyle</SelectItem>
                                <SelectItem value="Sports and travel">Sports and travel</SelectItem>
                            </SelectContent>
                        </Select>
                    </motion.div>

                    <div className="grid grid-cols-2 gap-4">
                        <motion.div
                            className="space-y-2"
                            whileHover={{ scale: 1.01 }}
                            transition={{ duration: 0.2 }}
                        >
                            <Label htmlFor="branch" className="text-[13px]">Branch</Label>
                            <Select value={branch} onValueChange={setBranch}>
                                <SelectTrigger className="bg-[#F9F9F9] border-[#E5E5E5] rounded-xl h-11 hover:border-[#C6C6C6] hover:shadow-sm transition-all duration-200 focus:ring-2 focus:ring-black/5">
                                    <SelectValue placeholder="Select branch" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Alex">Alex</SelectItem>
                                    <SelectItem value="Cairo">Cairo</SelectItem>
                                    <SelectItem value="Giza">Giza</SelectItem>
                                </SelectContent>
                            </Select>
                        </motion.div>

                        <motion.div
                            className="space-y-2"
                            whileHover={{ scale: 1.01 }}
                            transition={{ duration: 0.2 }}
                        >
                            <Label htmlFor="city" className="text-[13px]">City</Label>
                            <Select value={city} onValueChange={setCity}>
                                <SelectTrigger className="bg-[#F9F9F9] border-[#E5E5E5] rounded-xl h-11 hover:border-[#C6C6C6] hover:shadow-sm transition-all duration-200 focus:ring-2 focus:ring-black/5">
                                    <SelectValue placeholder="Select city" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Yangon">Yangon</SelectItem>
                                    <SelectItem value="Mandalay">Mandalay</SelectItem>
                                    <SelectItem value="Naypyitaw">Naypyitaw</SelectItem>
                                </SelectContent>
                            </Select>
                        </motion.div>
                    </div>

                    <motion.div
                        className="space-y-2"
                        whileHover={{ scale: 1.01 }}
                        transition={{ duration: 0.2 }}
                    >
                        <Label htmlFor="unitPrice" className="text-[13px]">Unit Price (₹)</Label>
                        <Input
                            id="unitPrice"
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={unitPrice}
                            onChange={(e) => setUnitPrice(e.target.value)}
                            className="bg-[#F9F9F9] border-[#E5E5E5] rounded-xl h-11 hover:border-[#C6C6C6] hover:shadow-sm transition-all duration-200 focus:ring-2 focus:ring-black/5 focus:border-black"
                        />
                    </motion.div>

                    <div className="space-y-2">
                        <Label className="text-[13px]">Date</Label>
                        <div className="grid grid-cols-3 gap-3">
                            <Select value={date?.getFullYear()?.toString() || ''} onValueChange={(year) => {
                                const newDate = new Date(date);
                                newDate.setFullYear(parseInt(year));
                                setDate(newDate);
                            }}>
                                <SelectTrigger className="bg-[#F9F9F9] border-[#E5E5E5] rounded-xl h-11 hover:border-[#C6C6C6] hover:shadow-sm transition-all duration-200">
                                    <SelectValue placeholder="Year" />
                                </SelectTrigger>
                                <SelectContent>
                                    {[2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028].map(year => (
                                        <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select value={date ? (date.getMonth() + 1).toString() : ''} onValueChange={(month) => {
                                const newDate = new Date(date);
                                newDate.setMonth(parseInt(month) - 1);
                                setDate(newDate);
                            }}>
                                <SelectTrigger className="bg-[#F9F9F9] border-[#E5E5E5] rounded-xl h-11 hover:border-[#C6C6C6] hover:shadow-sm transition-all duration-200">
                                    <SelectValue placeholder="Month" />
                                </SelectTrigger>
                                <SelectContent>
                                    {[
                                        { value: '1', label: 'Jan' }, { value: '2', label: 'Feb' },
                                        { value: '3', label: 'Mar' }, { value: '4', label: 'Apr' },
                                        { value: '5', label: 'May' }, { value: '6', label: 'Jun' },
                                        { value: '7', label: 'Jul' }, { value: '8', label: 'Aug' },
                                        { value: '9', label: 'Sep' }, { value: '10', label: 'Oct' },
                                        { value: '11', label: 'Nov' }, { value: '12', label: 'Dec' }
                                    ].map(month => (
                                        <SelectItem key={month.value} value={month.value}>{month.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select value={date?.getDate()?.toString() || ''} onValueChange={(day) => {
                                const newDate = new Date(date);
                                newDate.setDate(parseInt(day));
                                setDate(newDate);
                            }}>
                                <SelectTrigger className="bg-[#F9F9F9] border-[#E5E5E5] rounded-xl h-11 hover:border-[#C6C6C6] hover:shadow-sm transition-all duration-200">
                                    <SelectValue placeholder="Day" />
                                </SelectTrigger>
                                <SelectContent>
                                    {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                                        <SelectItem key={day} value={day.toString()}>{day}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <motion.div
                        whileHover={{ scale: 1.02, boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-black text-white rounded-xl h-12 hover:bg-black/90 transition-all duration-300 shadow-lg hover:shadow-xl"
                        >
                            {isLoading ? (
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                    className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                                />
                            ) : (
                                <>
                                    <TrendingUp className="w-4 h-4 mr-2" />
                                    Predict Sales
                                </>
                            )}
                        </Button>
                    </motion.div>
                </form>

                {/* Result Card */}
                <AnimatePresence>
                    {latestPrediction && (
                        <motion.div
                            initial={{ opacity: 0, height: 0, marginTop: 0 }}
                            animate={{ opacity: 1, height: 'auto', marginTop: 24 }}
                            exit={{ opacity: 0, height: 0, marginTop: 0 }}
                            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                        >
                            <div className="bg-gradient-to-br from-black to-[#2D2D2D] rounded-2xl p-6 text-white">
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <p className="text-[13px] text-white/60 mb-1">Predicted Sales</p>
                                        <h4 className="text-[32px] tracking-tight">
                                            ₹{latestPrediction.predictedSales.toFixed(2)}
                                        </h4>
                                    </div>
                                    <div className="p-2 bg-white/10 rounded-lg">
                                        <TrendingUp className="w-5 h-5" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2 text-[13px] text-white/60">
                                        <span>Estimated Quantity:</span>
                                        <span className="text-white font-semibold">
                                            {latestPrediction.quantity} units
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[13px] text-white/60">
                                        <span>Unit Price:</span>
                                        <span className="text-white">
                                            ₹{latestPrediction.unitPrice.toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[13px] text-white/60">
                                        <span>Sales Range:</span>
                                        <span className="text-white">
                                            ₹{latestPrediction.estimatedRange[0].toFixed(0)} – ₹{latestPrediction.estimatedRange[1].toFixed(0)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>

            {/* Prediction History */}
            {predictionHistory.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm"
                >
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-indigo-50 rounded-xl">
                                <History className="w-5 h-5 text-indigo-600" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">Prediction History</h3>
                                <p className="text-sm text-gray-500 mt-0.5">Your recent predictions ({predictionHistory.length}/10)</p>
                            </div>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                if (window.confirm('Are you sure you want to clear all prediction history?')) {
                                    setPredictionHistory([]);
                                    localStorage.removeItem('predictionHistory');
                                }
                            }}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 rounded-xl font-medium"
                        >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Clear History
                        </Button>
                    </div>

                    <div className="space-y-4">
                        {predictionHistory.map((pred, index) => (
                            <motion.div
                                key={pred.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3, delay: index * 0.05 }}
                                className="border border-gray-200 rounded-2xl p-6 hover:border-gray-300 hover:shadow-md transition-all duration-200 bg-gradient-to-br from-white to-gray-50/50 relative group"
                            >
                                {/* Delete Button */}
                                <button
                                    onClick={() => {
                                        if (window.confirm('Are you sure you want to delete this prediction?')) {
                                            deletePrediction(pred.id);
                                        }
                                    }}
                                    className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                    title="Delete this prediction"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {/* Input Parameters */}
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className="h-1 w-1 rounded-full bg-gray-400"></div>
                                            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Input Parameters</h4>
                                        </div>
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between py-2 border-b border-gray-100">
                                                <span className="text-sm text-gray-600 font-medium">Product Line</span>
                                                <span className="text-sm font-semibold text-gray-900 capitalize bg-gray-100 px-3 py-1 rounded-lg">{pred.productLine}</span>
                                            </div>
                                            <div className="flex items-center justify-between py-2 border-b border-gray-100">
                                                <span className="text-sm text-gray-600 font-medium">Branch</span>
                                                <span className="text-sm font-semibold text-gray-900 capitalize bg-gray-100 px-3 py-1 rounded-lg">{pred.branch}</span>
                                            </div>
                                            <div className="flex items-center justify-between py-2 border-b border-gray-100">
                                                <span className="text-sm text-gray-600 font-medium">City</span>
                                                <span className="text-sm font-semibold text-gray-900 capitalize bg-gray-100 px-3 py-1 rounded-lg">{pred.city}</span>
                                            </div>
                                            <div className="flex items-center justify-between py-2 border-b border-gray-100">
                                                <span className="text-sm text-gray-600 font-medium">Unit Price</span>
                                                <span className="text-sm font-semibold text-gray-900 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-lg">₹{pred.unitPrice.toFixed(2)}</span>
                                            </div>
                                            <div className="flex items-center justify-between py-2">
                                                <span className="text-sm text-gray-600 font-medium">Date</span>
                                                <span className="text-sm font-semibold text-gray-900 bg-blue-50 text-blue-700 px-3 py-1 rounded-lg">{pred.date}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Prediction Results */}
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className="h-1 w-1 rounded-full bg-indigo-500"></div>
                                            <h4 className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Prediction Results</h4>
                                        </div>
                                        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-4 mb-3">
                                            <div className="flex items-baseline justify-between mb-1">
                                                <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">Predicted Sales</span>
                                            </div>
                                            <div className="text-3xl font-bold text-indigo-900">₹{pred.predictedSales.toFixed(2)}</div>
                                        </div>
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between py-2 border-b border-gray-100">
                                                <span className="text-sm text-gray-600 font-medium">Estimated Quantity</span>
                                                <span className="text-sm font-bold text-gray-900">{pred.quantity} units</span>
                                            </div>
                                            <div className="flex items-center justify-between py-2 border-b border-gray-100">
                                                <span className="text-sm text-gray-600 font-medium">Sales Range</span>
                                                <span className="text-xs font-semibold text-gray-700 bg-amber-50 px-2.5 py-1 rounded-lg">
                                                    ₹{pred.estimatedRange[0].toFixed(0)} – ₹{pred.estimatedRange[1].toFixed(0)}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between py-2">
                                                <span className="text-sm text-gray-600 font-medium">Timestamp</span>
                                                <span className="text-xs font-medium text-gray-500">
                                                    {new Date(pred.timestamp).toLocaleString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            )}
        </div>
    );
}
