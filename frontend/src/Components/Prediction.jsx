import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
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
    const { token, user } = useAuth();

    const productLines = [
        'electronic accessories',
        'fashion accessories', 
        'food and beverages',
        'health and beauty',
        'home and lifestyle',
        'sports and travel'
    ];

    const branches = [
        { value: 'a', label: 'Cairo' },
        { value: 'b', label: 'Alexandria' }, 
        { value: 'c', label: 'Giza' }
    ];

    const cities = [
        { value: 'yangon', label: 'Yangon' },
        { value: 'mandalay', label: 'Mandalay' },
        { value: 'naypyitaw', label: 'Naypyitaw' }
    ];

    useEffect(() => {
        if (token) {
            fetchPredictionHistory();
        }
    }, [token]);

    const fetchPredictionHistory = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/auth/ml/predictions/history', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            const data = await response.json();
            if (data.success) {
                setPredictionHistory(data.predictions || []);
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
                fetchPredictionHistory();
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
                <p>Welcome, {user?.name}! Predict sales for your business</p>
            </div>

            <div className="prediction-content">
                <form onSubmit={handlePredict} className="prediction-form">
                    <div className="form-group">
                        <label>Product Line:</label>
                        <select name="product_line" value={formData.product_line} onChange={handleInputChange} required>
                            {productLines.map(pl => (
                                <option key={pl} value={pl}>{pl.charAt(0).toUpperCase() + pl.slice(1)}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Branch:</label>
                        <select name="branch" value={formData.branch} onChange={handleInputChange} required>
                            <option value="">Select Branch</option>
                            {branches.map(branch => (
                                <option key={branch.value} value={branch.value}>{branch.label}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>City:</label>
                        <select name="city" value={formData.city} onChange={handleInputChange} required>
                            <option value="">Select City</option>
                            {cities.map(city => (
                                <option key={city.value} value={city.value}>{city.label}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Unit Price ($):</label>
                        <input type="number" step="0.01" name="unit_price" value={formData.unit_price} onChange={handleInputChange} placeholder="Enter unit price" required />
                    </div>

                    <div className="form-group">
                        <label>Date:</label>
                        <input type="date" name="date" value={formData.date} onChange={handleInputChange} required />
                    </div>

                    <button type="submit" disabled={loading} className="predict-btn">
                        {loading ? 'Predicting...' : 'Predict Sales'}
                    </button>
                </form>

                {prediction && (
                    <div className="prediction-result">
                        <h3>🎯 Prediction Results</h3>
                        <div className="result-card">
                            <div className="result-item">
                                <span>Predicted Units Sold:</span>
                                <strong>{prediction.predicted_units_sold}</strong>
                            </div>
                            <div className="result-item">
                                <span>Predicted Sales Amount:</span>
                                <strong>${prediction.predicted_sales_amount}</strong>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Prediction;