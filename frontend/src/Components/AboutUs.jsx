import React from 'react';

const AboutUs = () => {
  return (
    <div className="container">
      <div className="form-box" style={{maxWidth: '800px', textAlign: 'center'}}>
        <h1 style={{fontSize: '3rem', marginBottom: '1rem'}}>About Us</h1>
        <div style={{fontSize: '4rem', marginBottom: '2rem'}}>🚀</div>
        
        <h2 style={{marginBottom: '2rem', color: '#333'}}>
          "We are here to predict your sales and improve your profit"
        </h2>
        
        <div style={{textAlign: 'left', lineHeight: '1.8', color: '#555'}}>
          <p style={{marginBottom: '1.5rem'}}>
            At Smart Sales, we believe that data is the key to unlocking business potential. 
            Our mission is to empower businesses of all sizes with advanced AI-driven insights 
            that take the guesswork out of sales forecasting.
          </p>
          <p style={{marginBottom: '1.5rem'}}>
            By leveraging cutting-edge machine learning algorithms, we analyze your historical 
            data to provide accurate predictions, helping you optimize inventory, manage resources 
            efficiently, and maximize revenue.
          </p>
          <p>
            Join thousands of satisfied users who have transformed their sales strategy with 
            Smart Sales. Let's build a more profitable future together.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
