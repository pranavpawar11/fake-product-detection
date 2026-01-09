from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
from tensorflow.keras.applications import EfficientNetB0
from tensorflow.keras.applications.efficientnet import preprocess_input
from tensorflow.keras.preprocessing import image
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from PIL import Image
import io
import os

app = Flask(__name__)
CORS(app)

# ========================================
# LOAD EFFICIENTNET-B0 MODEL
# ========================================
print("🔄 Loading EfficientNet-B0 model...")
base_model = EfficientNetB0(weights='imagenet', include_top=False, pooling='avg')
print("✅ EfficientNet-B0 model loaded successfully!")

# ========================================
# IMAGE PREPROCESSING
# ========================================
def preprocess_image(img_path_or_bytes, target_size=(224, 224)):
    """
    Preprocess image for EfficientNet-B0
    Args:
        img_path_or_bytes: File path or bytes object
        target_size: Target image size (width, height)
    Returns:
        Preprocessed image array
    """
    try:
        # Load image
        if isinstance(img_path_or_bytes, bytes):
            img = Image.open(io.BytesIO(img_path_or_bytes))
        else:
            img = Image.open(img_path_or_bytes)
        
        # Convert to RGB if necessary
        if img.mode != 'RGB':
            img = img.convert('RGB')
        
        # Resize image
        img = img.resize(target_size)
        
        # Convert to array
        img_array = image.img_to_array(img)
        img_array = np.expand_dims(img_array, axis=0)
        
        # Preprocess for EfficientNet
        img_array = preprocess_input(img_array)
        
        return img_array
    
    except Exception as e:
        raise ValueError(f"Error preprocessing image: {str(e)}")

# ========================================
# FEATURE EXTRACTION
# ========================================
def extract_features(img_array):
    """
    Extract features from preprocessed image using EfficientNet-B0
    Args:
        img_array: Preprocessed image array
    Returns:
        Feature vector
    """
    features = base_model.predict(img_array, verbose=0)
    return features.flatten()

# ========================================
# COSINE SIMILARITY CALCULATION (IMPROVED)
# ========================================
def calculate_similarity(features1, features2):
    """
    Calculate cosine similarity between two feature vectors
    Args:
        features1: First feature vector
        features2: Second feature vector
    Returns:
        Similarity score (0-100)
    """
    # Reshape for sklearn cosine_similarity
    features1 = features1.reshape(1, -1)
    features2 = features2.reshape(1, -1)
    
    # Calculate cosine similarity
    similarity = cosine_similarity(features1, features2)[0][0]
    
    # Cosine similarity ranges from -1 to 1
    # Convert to percentage (0-100) with better scaling
    # Instead of linear mapping, use adjusted scaling
    if similarity < 0:
        similarity_percentage = 0
    else:
        # Scale from [0, 1] to [0, 100] with emphasis on high similarity
        similarity_percentage = similarity * 100
    
    return round(similarity_percentage, 2)

# ========================================
# AUTHENTICITY CLASSIFICATION (IMPROVED)
# ========================================
def classify_authenticity(similarity_score):
    """
    Classify product authenticity based on similarity score
    Args:
        similarity_score: Similarity percentage (0-100)
    Returns:
        Classification: Genuine, Suspicious, or Fake
    
    IMPROVED THRESHOLDS:
    - Genuine: >= 85% (very high similarity)
    - Suspicious: 70-84% (moderate similarity, needs manual check)
    - Fake: < 70% (low similarity)
    """
    if similarity_score >= 85:
        return "Genuine"
    elif similarity_score >= 70:
        return "Suspicious"
    else:
        return "Fake"

# ========================================
# API ENDPOINTS
# ========================================

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'success': True,
        'message': 'AI Service is running',
        'model': 'EfficientNet-B0'
    }), 200

@app.route('/compare', methods=['POST'])
def compare_images():
    """
    Compare two images and return similarity score
    Expected form data:
        - originalImage: Original product image (file)
        - scannedImage: Scanned product image (file)
    """
    try:
        # Check if files are present
        if 'originalImage' not in request.files or 'scannedImage' not in request.files:
            return jsonify({
                'success': False,
                'message': 'Both originalImage and scannedImage are required'
            }), 400
        
        original_file = request.files['originalImage']
        scanned_file = request.files['scannedImage']
        
        # Read file bytes
        original_bytes = original_file.read()
        scanned_bytes = scanned_file.read()
        
        # Preprocess images
        original_array = preprocess_image(original_bytes)
        scanned_array = preprocess_image(scanned_bytes)
        
        # Extract features
        original_features = extract_features(original_array)
        scanned_features = extract_features(scanned_array)
        
        # Calculate similarity
        similarity_score = calculate_similarity(original_features, scanned_features)
        
        # Classify authenticity
        authenticity = classify_authenticity(similarity_score)
        
        return jsonify({
            'success': True,
            'data': {
                'similarityScore': similarity_score,
                'authenticity': authenticity,
                'message': f'Match score: {similarity_score}% - Product is {authenticity}'
            }
        }), 200
    
    except ValueError as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 400
    
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error processing images: {str(e)}'
        }), 500

@app.route('/compare-paths', methods=['POST'])
def compare_image_paths():
    """
    Compare scanned image with multiple reference images
    Expected JSON:
        - originalImagePaths: List of paths to original images (or single path)
        - scannedImagePath: Path to scanned image
    """
    try:
        data = request.get_json()
        
        if not data or 'scannedImagePath' not in data:
            return jsonify({
                'success': False,
                'message': 'scannedImagePath is required'
            }), 400
        
        scanned_path = data['scannedImagePath']
        
        # Handle both single path and multiple paths
        original_paths = data.get('originalImagePaths', [])
        if isinstance(original_paths, str):
            original_paths = [original_paths]
        
        # Support legacy single path
        if 'originalImagePath' in data:
            original_paths = [data['originalImagePath']]
        
        if not original_paths:
            return jsonify({
                'success': False,
                'message': 'At least one original image path is required'
            }), 400
        
        # Check if scanned file exists
        if not os.path.exists(scanned_path):
            return jsonify({
                'success': False,
                'message': f'Scanned image not found: {scanned_path}'
            }), 404
        
        # Preprocess scanned image once
        scanned_array = preprocess_image(scanned_path)
        scanned_features = extract_features(scanned_array)
        
        # Compare with all reference images and get best match
        similarity_scores = []
        
        for original_path in original_paths:
            if not os.path.exists(original_path):
                print(f'Warning: Original image not found: {original_path}')
                continue
            
            try:
                # Preprocess original image
                original_array = preprocess_image(original_path)
                original_features = extract_features(original_array)
                
                # Calculate similarity
                score = calculate_similarity(original_features, scanned_features)
                similarity_scores.append(score)
                
            except Exception as e:
                print(f'Error processing {original_path}: {str(e)}')
                continue
        
        if not similarity_scores:
            return jsonify({
                'success': False,
                'message': 'Could not process any reference images'
            }), 500
        
        # Use the BEST match (highest similarity)
        best_similarity = max(similarity_scores)
        avg_similarity = sum(similarity_scores) / len(similarity_scores)
        
        # Use best score for classification (gives benefit of doubt)
        authenticity = classify_authenticity(best_similarity)
        
        return jsonify({
            'success': True,
            'data': {
                'similarityScore': best_similarity,
                'averageScore': round(avg_similarity, 2),
                'scoresCount': len(similarity_scores),
                'authenticity': authenticity,
                'message': f'Match score: {best_similarity}% - Product is {authenticity}'
            }
        }), 200
    
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Error processing images: {str(e)}'
        }), 500

# ========================================
# RUN SERVER
# ========================================
if __name__ == '__main__':
    print("\n" + "="*50)
    print("🤖 AI Service Starting...")
    print("📊 Model: EfficientNet-B0")
    print("🔗 Endpoint: http://localhost:5001")
    print("="*50 + "\n")
    
    app.run(host='0.0.0.0', port=5001, debug=False)