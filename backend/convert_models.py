"""
XGBoost Model Conversion Script

This script converts pickle-serialized XGBoost models to the native JSON format,
which is version-agnostic and doesn't have the gpu_id compatibility issue.

Run this script once with the SAME XGBoost version used to train the models,
then deploy the JSON models which will work with any XGBoost version.
"""

import os
import joblib
import warnings

# Suppress warnings during conversion
warnings.filterwarnings("ignore")

def convert_models():
    """Convert all XGBoost models from pickle to JSON format"""
    
    ml_models_path = os.path.join(os.path.dirname(__file__), 'ml_models')
    product_models_path = os.path.join(ml_models_path, 'product_models')
    output_path = os.path.join(ml_models_path, 'product_models_json')
    
    # Create output directory
    os.makedirs(output_path, exist_ok=True)
    
    product_categories = [
        'electronic_accessories', 'fashion_accessories', 'food_and_beverages',
        'health_and_beauty', 'home_and_lifestyle', 'sports_and_travel'
    ]
    
    print("🔄 Converting XGBoost models from pickle to JSON format...")
    print("=" * 60)
    
    for category in product_categories:
        for model_type in ['qty', 'sales']:
            pkl_file = os.path.join(product_models_path, f'{category}_{model_type}.pkl')
            json_file = os.path.join(output_path, f'{category}_{model_type}.json')
            
            try:
                # Load the pickle model
                model = joblib.load(pkl_file)
                
                # Get the underlying booster and save as JSON
                booster = model.get_booster()
                booster.save_model(json_file)
                
                print(f"✅ Converted: {category}_{model_type}.pkl -> .json")
                
            except Exception as e:
                print(f"❌ Error converting {category}_{model_type}: {e}")
    
    print("=" * 60)
    print("✅ Conversion complete!")
    print(f"📁 JSON models saved to: {output_path}")
    print("\n⚠️  Next steps:")
    print("1. Update __init__.py to load JSON models instead of pickle")
    print("2. Update requirements.txt to use latest XGBoost version")

if __name__ == "__main__":
    convert_models()
