import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';  // Changed from AuthContext to useAuth
import './Prediction.css';

const Prediction = () => {
    const [formData, setFormData] = useState({
        product_line: 'electronic accessories',
        branch: '',
        city: '',
        unit_price: '',
        date: new Date().toISOString().split('T')[0]
    });
    
    const [prediction, setPrediction] = useState(null);
    const [loading, setLoading] = useState(false);
    const [predictionHistory, setPredictionHistory] = useState([]);
    const { token } = useAuth();  // Using useAuth instead of useContext(AuthContext)

    const productLines = [
        'electronic accessories',
        'fashion accessories', 
        'food and beverages',
        'health and beauty',
        'home and lifestyle',
        'sports and travel'
    ];

    const branches = ['A', 'B', 'C'];
    const cities = ['Yangon', 'Mandalay', 'Naypyitaw'];

    useEffect(() => {
        fetchPredictionHistory();
    }, []);

    const fetchPredictionHistory = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/auth/ml/predictions/history', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (data.success) {
                setPredictionHistory(data.predictions);
            }
        } catch (error) {
            console.error('Error fetching prediction history:', error);
        }
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handlePredict = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            const response = await fetch('http://localhost:5000/api/auth/ml/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();
            
            if (data.success) {
                setPrediction(data.prediction);
                fetchPredictionHistory(); // Refresh history
            } else {
                alert('Prediction failed: ' + data.error);
            }
        } catch (error) {
            console.error('Prediction error:', error);
            alert('Prediction failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="prediction-container">
            <div className="prediction-header">
                <h2>AI Sales Prediction</h2>
                <p>Predict sales and quantities for different product lines</p>
            </div>

            <div className="prediction-content">
                <form onSubmit={handlePredict} className="prediction-form">
                    <div className="form-row">
                        <div className="form-group">
                            <label>Product Line:</label>
                            <select
                                name="product_line"
                                value={formData.product_line}
                                onChange={handleInputChange}
                                required
                            >
                                {productLines.map(pl => (
                                    <option key={pl} value={pl}>
                                        {pl.charAt(0).toUpperCase() + pl.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Branch:</label>
                            <select
                                name="branch"
                                value={formData.branch}
                                onChange={handleInputChange}
                                required
                            >
                                <option value="">Select Branch</option>
                                {branches.map(branch => (
                                    <option key={branch} value={branch.toLowerCase()}>
                                        Branch {branch}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>City:</label>
                            <select
                                name="city"
                                value={formData.city}
                                onChange={handleInputChange}
                                required
                            >
                                <option value="">Select City</option>
                                {cities.map(city => (
                                    <option key={city} value={city.toLowerCase()}>
                                        {city}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Unit Price ($):</label>
                            <input
                                type="number"
                                step="0.01"
                                name="unit_price"
                                value={formData.unit_price}
                                onChange={handleInputChange}
                                placeholder="Enter unit price"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Date:</label>
                        <input
                            type="date"
                            name="date"
                            value={formData.date}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <button type="submit" disabled={loading} className="predict-btn">
                        {loading ? (
                            <>
                                <span className="spinner"></span>
                                Predicting...
                            </>
                        ) : (
                            'Predict Sales'
                        )}
                    </button>
                </form>

                {prediction && (
                    <div className="prediction-result">
                        <h3>🎯 Prediction Results</h3>
                        <div className="result-card">
                            <div className="result-item">
                                <span className="label">Predicted Units Sold:</span>
                                <span className="value highlight">{prediction.predicted_units_sold}</span>
                            </div>
                            <div className="result-item">
                                <span className="label">Predicted Sales Amount:</span>
                                <span className="value highlight">${prediction.predicted_sales_amount?.toLocaleString()}</span>
                            </div>
                            <div className="result-item">
                                <span className="label">Confidence:</span>
                                <span className="value">{(prediction.confidence * 100).toFixed(1)}%</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {predictionHistory.length > 0 && (
                <div className="prediction-history">
                    <h3>📊 Prediction History</h3>
                    <div className="history-list">
                        {predictionHistory.map((pred, index) => (
                            <div key={index} className="history-card">
                                <div className="history-header">
                                    <span className="product">{pred.input_features.product_line}</span>
                                    <span className="date">{new Date(pred.timestamp).toLocaleDateString()}</span>
                                </div>
                                <div className="history-details">
                                    <span>Units: {pred.prediction_result.predicted_units_sold}</span>
                                    <span>Sales: ${pred.prediction_result.predicted_sales_amount}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Prediction;