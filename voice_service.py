#!/usr/bin/env python3
"""
Google Speech-to-Text Service for POS System
Enhanced voice recognition using Google's Speech-to-Text API
"""

import os
import io
import json
import time
import threading
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
import speech_recognition as sr
import pyaudio
import wave
import tempfile
import logging
from fuzzywuzzy import fuzz, process
try:
    import Levenshtein
    print("✅ Using fast Levenshtein distance calculation")
except ImportError:
    print("⚠️ python-Levenshtein not found, using slower fallback")

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

class GoogleSpeechService:
    def __init__(self):
        self.recognizer = sr.Recognizer()
        self.microphone = None
        self.is_listening = False
        self.audio_format = pyaudio.paInt16
        self.channels = 1
        self.rate = 16000
        self.chunk = 1024
        self.record_seconds = 5  # Maximum recording duration
        
        # Voice recognition settings
        self.activation_keywords = ['hi pos', 'hello pos', 'hey pos', 'hi boss']
        self.confidence_threshold = 0.8  # Increased for stricter validation
        self.min_speech_length = 2  # Minimum characters for valid speech
        self.fuzzy_match_threshold = 80  # FuzzyWuzzy match threshold (0-100)
        
        # Comprehensive product alias mapping with multiple variations (from shop_management_complete.py)
        self.product_alias_to_code = {
            # Rice items
            "muttur rice": 1, "mutter rice": 1, "motor rice": 1, "muttar rice": 1,
            "veg rice": 2, "vegetable rice": 2, "sabji rice": 2,
            "lemon rice": 3, "nimbu rice": 3, "lemon chawal": 3,
            "corn rice": 4, "makkai rice": 4, "corn chawal": 4,
            "veg fried rice": 5, "vegetable fried rice": 5, "fried rice": 5,
            "schezwan rice": 6, "schezwan": 6, "sichuan rice": 6,
            "paneer rice": 7, "paneer chawal": 7,
            
            # Parathas
            "paratha with dal": 8, "dal paratha": 8, "paratha dal": 8,
            "aloo paratha": 9, "potato paratha": 9, "alu paratha": 9,
            "masala paratha": 10, "spice paratha": 10,
            "paneer paratha": 11, "cottage cheese paratha": 11,
            
            # Beverages
            "chai": 12, "tea": 12, "chay": 12,
            "lemon tea": 13, "nimbu tea": 13, "lemon chai": 13,
            "hot coffee": 14, "coffee": 14, "garam coffee": 14,
            "gud coffee": 15, "jaggery coffee": 15, "gur coffee": 15,
            "cold coffee": 16, "iced coffee": 16, "thanda coffee": 16,
            
            # Main dishes
            "rajma chawal": 17, "rajma rice": 17, "kidney beans rice": 17,
            "chole chawal": 18, "chana chawal": 18, "chickpea rice": 18,
            "dal lapeta": 19, "dal wrap": 19,
            "poha": 20, "beaten rice": 20, "powa": 20,
            "half poha": 21, "adha poha": 21, "small poha": 21,
            "roasted bhel": 22, "rosted bhel": 22, "bhel": 22,
            "sim sim ball": 23, "sesame ball": 23, "til ball": 23,
            "pav bhaji": 24, "pav bhaaji": 24, "bread curry": 24,
            "veg manchurian": 25, "vegetable manchurian": 25, "manchurian": 25,
            "veg soya chilli": 26, "soya chilli": 26, "soy chilli": 26,
            "gobhi chilli": 27, "cauliflower chilli": 27, "gobi chilli": 27,
            "chana roast": 28, "chickpea roast": 28, "chane roast": 28,
            "paneer pav bhaji": 29, "paneer pav bhaaji": 29,
            "veg paneer chilli": 30, "paneer chilli": 30,
            "mushroom chilli": 31, "mashroom chilli": 31, "button mushroom": 31,
            
            # Maggie variants
            "plain maggie": 32, "simple maggie": 32, "maggie": 32, "noodles": 32,
            "veg maggie": 33, "vegetable maggie": 33, "sabji maggie": 33,
            "cheese maggie": 34, "cheeze maggie": 34, "paneer maggie": 34,
            "masala maggie": 35, "spicy maggie": 35, "masala noodles": 35,
            
            # Cigarettes
            "black filter": 50, "black": 50,
            "advance compact": 51, "advance small": 51,
            "advance": 52, "advanced": 52,
            "mild": 53, "mild cigarette": 53,
            "m red": 54, "marlboro red": 54, "red": 54,
            "regular": 55, "normal": 55,
            "classic connect": 56, "classic": 56,
            "classic ice burst": 57, "ice burst": 57,
            "shift": 58, "shift cigarette": 58,
            "gold choti": 59, "gold small": 59, "small gold": 59,
            "gold badi": 60, "gold big": 60, "big gold": 60,
            "flake": 61, "flake cigarette": 61,
            "clovemix": 62, "clove mix": 62, "clove": 62,
            "indie mint": 63, "indie": 63, "mint": 63,
            "gold light": 64, "light gold": 64,
            "liberty": 65, "liberty cigarette": 65,
        }
        
        # Enhanced word to number mapping (including Hinglish) - from shop_management_complete.py
        self.number_words = {
            'a': 1, 'an': 1, 'one': 1, 'ek': 1, 'single': 1,
            'two': 2, 'do': 2, 'double': 2, 'couple': 2,
            'three': 3, 'teen': 3, 'triple': 3,
            'four': 4, 'char': 4,
            'five': 5, 'paanch': 5, 'panch': 5,
            'six': 6, 'chhe': 6, 'che': 6,
            'seven': 7, 'saat': 7, 'sat': 7,
            'eight': 8, 'aath': 8, 'aat': 8,
            'nine': 9, 'nau': 9, 'no': 9,
            'ten': 10, 'das': 10, 'dose': 10,
            'eleven': 11, 'gyarah': 11,
            'twelve': 12, 'barah': 12,
            'thirteen': 13, 'terah': 13,
            'fourteen': 14, 'chaudah': 14,
            'fifteen': 15, 'pandrah': 15,
            'twenty': 20, 'bees': 20,
        }
        
        self.init_microphone()
        logger.info("🎙️ Google Speech Service initialized")
    
    def init_microphone(self):
        """Initialize microphone for audio input"""
        try:
            # Try to initialize microphone
            with sr.Microphone() as source:
                logger.info("🔧 Calibrating microphone for ambient noise...")
                self.recognizer.adjust_for_ambient_noise(source, duration=1)
                logger.info("✅ Microphone initialized successfully")
                
            # Set recognition parameters for better accuracy and noise filtering
            self.recognizer.energy_threshold = 400  # Higher threshold to reduce false positives
            self.recognizer.dynamic_energy_threshold = True
            self.recognizer.pause_threshold = 1.0  # Longer pause to ensure complete phrases
            self.recognizer.phrase_threshold = 0.5  # Longer minimum speech duration
            self.recognizer.non_speaking_duration = 0.5  # Shorter non-speaking buffer
            
            return True
        except Exception as e:
            logger.error(f"❌ Failed to initialize microphone: {e}")
            return False
    
    def listen_for_activation(self, timeout=None):
        """Listen for activation keywords like 'HI POS'"""
        try:
            with sr.Microphone() as source:
                logger.info("🎧 Listening for activation keyword...")
                
                # Listen with timeout
                audio = self.recognizer.listen(source, timeout=timeout, phrase_time_limit=3)
                
                try:
                    # Use Google Speech Recognition
                    text = self.recognizer.recognize_google(
                        audio, 
                        language='en-IN',  # English India for better Hinglish support
                        show_all=False
                    ).lower().strip()
                    
                    # Validate speech input
                    if not self.is_valid_speech(text):
                        logger.info(f"⚠️ Invalid/too short speech: '{text}'")
                        return False, ""
                    
                    logger.info(f"🗣️ Valid speech heard: '{text}'")
                    
                    # Check for activation keywords with fuzzy matching
                    for keyword in self.activation_keywords:
                        if self.fuzzy_match_activation(text, keyword):
                            logger.info(f"🎯 Activation detected: '{keyword}' from '{text}'")
                            return True, text
                    
                    return False, text
                    
                except sr.UnknownValueError:
                    return False, ""
                except sr.RequestError as e:
                    logger.error(f"❌ Google Speech Recognition error: {e}")
                    return False, ""
                    
        except Exception as e:
            logger.error(f"❌ Error in activation listening: {e}")
            return False, ""
    
    def listen_for_order(self, duration=10):
        """Listen for order speech with improved recognition"""
        try:
            with sr.Microphone() as source:
                logger.info(f"🎙️ Listening for order (max {duration}s)...")
                
                # Adjust for ambient noise quickly
                self.recognizer.adjust_for_ambient_noise(source, duration=0.5)
                
                # Listen for the order
                audio = self.recognizer.listen(
                    source, 
                    timeout=1,  # Wait 1 second for speech to start
                    phrase_time_limit=duration
                )
                
                logger.info("🔄 Processing speech with Google Speech-to-Text...")
                
                try:
                    # Use Google Speech Recognition with language options
                    text = self.recognizer.recognize_google(
                        audio,
                        language='en-IN',  # Primary language
                        show_all=False     # Get only the best result
                    ).strip()
                    
                    # Validate speech input
                    if not self.is_valid_speech(text):
                        logger.warning(f"⚠️ Invalid/too short speech for order: '{text}'")
                        return {
                            'success': False,
                            'error': 'Speech too short or unclear',
                            'text': text,
                            'items': [],
                            'timestamp': datetime.now().isoformat()
                        }
                    
                    logger.info(f"✅ Valid order speech: '{text}'")
                    
                    # Parse the recognized text into order items
                    parsed_order = self.parse_order_text(text)
                    
                    return {
                        'success': True,
                        'text': text,
                        'items': parsed_order,
                        'confidence': 0.9,  # Google API doesn't return confidence by default
                        'timestamp': datetime.now().isoformat()
                    }
                    
                except sr.UnknownValueError:
                    logger.warning("⚠️ Could not understand the audio")
                    return {
                        'success': False,
                        'error': 'Could not understand the audio',
                        'text': '',
                        'items': [],
                        'timestamp': datetime.now().isoformat()
                    }
                except sr.RequestError as e:
                    logger.error(f"❌ Google Speech Recognition service error: {e}")
                    return {
                        'success': False,
                        'error': f'Speech service error: {str(e)}',
                        'text': '',
                        'items': [],
                        'timestamp': datetime.now().isoformat()
                    }
                    
        except Exception as e:
            logger.error(f"❌ Error in order listening: {e}")
            return {
                'success': False,
                'error': str(e),
                'text': '',
                'items': [],
                'timestamp': datetime.now().isoformat()
            }
    
    def parse_order_text(self, text):
        """Parse recognized text into order items with enhanced validation"""
        if not text or not self.is_valid_speech(text):
            logger.warning(f"⚠️ Invalid text for parsing: '{text}'")
            return []
        
        text = text.lower().strip()
        logger.info(f"🧠 Parsing order: '{text}'")
        
        # Filter out common filler words and noise
        filler_words = ['um', 'uh', 'er', 'ah', 'like', 'you know', 'actually', 'basically']
        words = text.split()
        filtered_words = [word for word in words if word not in filler_words]
        
        if not filtered_words:
            logger.warning(f"⚠️ No meaningful words after filtering: '{text}'")
            return []
        
        text = ' '.join(filtered_words)
        logger.info(f"🗨️ Cleaned text: '{text}'")
        
        # Split text into segments
        segments = []
        
        # Split by common separators
        separators = ['and', 'aur', 'plus', 'also', 'then', 'phir', ',']
        current_segment = text
        
        for sep in separators:
            if sep in current_segment:
                parts = current_segment.split(sep)
                segments.extend([part.strip() for part in parts if part.strip()])
                break
        
        if not segments:
            segments = [text.strip()]
        
        parsed_items = []
        
        for segment in segments:
            item = self.parse_single_item(segment)
            if item:
                parsed_items.append(item)
        
        logger.info(f"📝 Parsed {len(parsed_items)} items: {parsed_items}")
        return parsed_items
    
    def parse_single_item(self, segment):
        """Parse a single item from text segment"""
        segment = segment.strip()
        if not segment:
            return None
        
        # Extract quantity
        quantity = 1
        words = segment.split()
        
        # Check first few words for quantity
        for i, word in enumerate(words[:3]):
            if word.isdigit():
                quantity = int(word)
                words = words[i+1:]
                break
            elif word in self.number_words:
                quantity = self.number_words[word]
                words = words[i+1:]
                break
        
        # Reconstruct item text without quantity
        item_text = ' '.join(words).strip()
        
        # Find matching menu item
        matched_item = self.find_menu_item(item_text)
        
        if matched_item:
            return {
                'name': matched_item['name'],
                'code': matched_item['code'],
                'quantity': quantity,
                'price': matched_item['price'],
                'total': quantity * matched_item['price']
            }
        
        return None
    
    def is_valid_speech(self, text):
        """Validate if the speech input is meaningful"""
        if not text or not isinstance(text, str):
            return False
        
        # Remove extra whitespace and check length
        cleaned_text = text.strip()
        if len(cleaned_text) < self.min_speech_length:
            return False
        
        # Check if it's just noise or gibberish
        # Filter out common noise patterns
        noise_patterns = ['uh', 'um', 'ah', 'er', 'hmm', 'huh', 'oh']
        words = cleaned_text.split()
        
        # If all words are noise, consider invalid
        if all(word.lower() in noise_patterns for word in words):
            return False
        
        # Check for minimum meaningful content
        if len(words) == 1 and len(cleaned_text) < 3:
            return False
        
        return True
    
    def fuzzy_match_activation(self, text, keyword):
        """Use fuzzy matching to detect activation keywords"""
        # Direct substring match (highest priority)
        if keyword in text:
            return True
        
        # FuzzyWuzzy partial ratio for phrase matching
        partial_score = fuzz.partial_ratio(text, keyword)
        if partial_score >= 85:  # High threshold for activation
            logger.info(f"🔍 Fuzzy activation match: '{text}' -> '{keyword}' (score: {partial_score})")
            return True
        
        # Token set ratio for word order independence
        token_score = fuzz.token_set_ratio(text, keyword)
        if token_score >= 90:  # Very high threshold for token matching
            logger.info(f"🔍 Token activation match: '{text}' -> '{keyword}' (score: {token_score})")
            return True
        
        return False
    
    def get_menu_item_by_code(self, code, menu_items):
        """Get menu item by code"""
        if code in menu_items:
            return {
                'name': menu_items[code]['name'],
                'code': code,
                'price': menu_items[code]['price']
            }
        return None
    
    def find_menu_item(self, text):
        """Find menu item from text using enhanced fuzzy matching"""
        text = text.lower().strip()
        if not text:
            return None
        
        # Authentic menu items from shop_management_complete.py
        menu_items = {
            1: {"name": "Muttur Rice", "price": 60},
            2: {"name": "Veg Rice", "price": 55},
            3: {"name": "Lemon Rice", "price": 50},
            4: {"name": "Corn Rice", "price": 65},
            5: {"name": "Veg Fried Rice", "price": 70},
            6: {"name": "Schezwan Rice", "price": 75},
            7: {"name": "Paneer Rice", "price": 80},
            8: {"name": "Paratha With Dal", "price": 45},
            9: {"name": "Aloo Paratha", "price": 40},
            10: {"name": "Masala Paratha", "price": 45},
            11: {"name": "Paneer Paratha", "price": 55},
            12: {"name": "Chai", "price": 10},
            13: {"name": "Lemon Tea", "price": 12},
            14: {"name": "Hot Coffee", "price": 20},
            15: {"name": "Gud Coffee", "price": 20},
            16: {"name": "Cold Coffee", "price": 80},
            17: {"name": "Rajma Chawal", "price": 65},
            18: {"name": "Chole Chawal", "price": 60},
            19: {"name": "Dal Lapeta", "price": 50},
            20: {"name": "Poha", "price": 30},
            21: {"name": "Half Poha", "price": 20},
            22: {"name": "Rosted Bhel", "price": 25},
            23: {"name": "Sim Sim Ball", "price": 20},
            24: {"name": "Pav Bhaji", "price": 50},
            25: {"name": "Veg Manchurian", "price": 70},
            26: {"name": "Veg Soya Chilli", "price": 65},
            27: {"name": "Gobhi Chilli", "price": 60},
            28: {"name": "Chana Roast", "price": 40},
            29: {"name": "Paneer Pav Bhaji", "price": 75},
            30: {"name": "Veg Paneer Chilli", "price": 80},
            31: {"name": "Mashroom Chilli", "price": 70},
            32: {"name": "Plain Maggie", "price": 25},
            33: {"name": "Veg Maggie", "price": 35},
            34: {"name": "Cheeze Maggie", "price": 45},
            35: {"name": "Masala Maggie", "price": 40},
            50: {"name": "Black Filter", "price": 20},
            51: {"name": "Advance Compact", "price": 20},
            52: {"name": "Advance", "price": 20},
            53: {"name": "Mild", "price": 20},
            54: {"name": "M. RED", "price": 20},
            55: {"name": "Regular", "price": 20},
            56: {"name": "Classic Connect", "price": 20},
            57: {"name": "Classic Ice Burst", "price": 20},
            58: {"name": "Shift", "price": 20},
            59: {"name": "Gold Chotie", "price": 25},
            60: {"name": "Gold Badi", "price": 30},
            61: {"name": "Flake", "price": 25},
            62: {"name": "CloveMix", "price": 25},
            63: {"name": "Indie Mint", "price": 25},
            64: {"name": "Gold Light", "price": 25},
            65: {"name": "Liberty", "price": 25},
        }
        
        logger.info(f"🔍 Finding menu item for: '{text}'")
        
        # Step 1: Direct alias matching using comprehensive product aliases (highest priority)
        for alias, code in self.product_alias_to_code.items():
            # Exact match
            if alias == text:
                if code in menu_items:
                    match = {
                        'name': menu_items[code]['name'],
                        'code': code,
                        'price': menu_items[code]['price']
                    }
                    logger.info(f"✅ Exact alias match: '{text}' -> {match['name']} (code: {code})")
                    return match
            
            # Fuzzy match with high threshold for aliases
            fuzzy_score = fuzz.ratio(text, alias)
            if fuzzy_score >= 85:
                if code in menu_items:
                    match = {
                        'name': menu_items[code]['name'],
                        'code': code,
                        'price': menu_items[code]['price']
                    }
                    logger.info(f"🎯 Fuzzy alias match: '{text}' -> '{alias}' -> {match['name']} (score: {fuzzy_score})")
                    return match
        
        # Step 2: FuzzyWuzzy matching against menu item names
        menu_names = []
        menu_lookup = {}
        
        for code, item in menu_items.items():
            item_name = item['name'].lower()
            menu_names.append(item_name)
            menu_lookup[item_name] = {
                'name': item['name'],
                'code': code,
                'price': item['price']
            }
        
        # Find best match using process.extractOne
        best_match = process.extractOne(
            text, 
            menu_names, 
            scorer=fuzz.token_sort_ratio,
            score_cutoff=self.fuzzy_match_threshold
        )
        
        if best_match:
            matched_name, score = best_match
            logger.info(f"🎯 Menu fuzzy match: '{text}' -> '{matched_name}' (score: {score})")
            return menu_lookup[matched_name]
        
        # Step 3: Partial matching for compound words
        for code, item in menu_items.items():
            item_name = item['name'].lower()
            
            # Check if text contains item name or vice versa
            if text in item_name or item_name in text:
                partial_score = fuzz.partial_ratio(text, item_name)
                if partial_score >= 75:
                    logger.info(f"🔍 Partial match: '{text}' -> '{item_name}' (score: {partial_score})")
                    return {
                        'name': item['name'],
                        'code': code,
                        'price': item['price']
                    }
        
        logger.warning(f"❌ No menu match found for: '{text}'")
        return None
    
    def test_microphone(self):
        """Test microphone functionality with enhanced validation"""
        try:
            with sr.Microphone() as source:
                logger.info("🧪 Testing microphone... Say something clearly!")
                # Adjust for ambient noise first
                self.recognizer.adjust_for_ambient_noise(source, duration=1)
                
                audio = self.recognizer.listen(source, timeout=5, phrase_time_limit=4)
                
                text = self.recognizer.recognize_google(audio, language='en-IN').strip()
                
                # Validate the test speech
                if self.is_valid_speech(text):
                    logger.info(f"✅ Microphone test successful: '{text}'")
                    return True, text
                else:
                    logger.warning(f"⚠️ Test speech too short or unclear: '{text}'")
                    return False, f"Speech unclear: '{text}'"
                    
        except sr.UnknownValueError:
            logger.warning("⚠️ No clear speech detected during test")
            return False, "No clear speech detected"
        except Exception as e:
            logger.error(f"❌ Microphone test failed: {e}")
            return False, str(e)

# Initialize the speech service
speech_service = GoogleSpeechService()

# Flask API endpoints
@app.route('/api/voice/test', methods=['POST'])
def test_voice():
    """Test voice recognition system"""
    try:
        success, result = speech_service.test_microphone()
        return jsonify({
            'success': success,
            'message': result if success else 'Test failed',
            'error': None if success else result
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'message': 'Test failed',
            'error': str(e)
        }), 500

@app.route('/api/voice/listen-activation', methods=['POST'])
def listen_activation():
    """Listen for activation keywords"""
    try:
        data = request.get_json()
        timeout = data.get('timeout', 10) if data else 10
        
        activated, text = speech_service.listen_for_activation(timeout=timeout)
        
        return jsonify({
            'success': True,
            'activated': activated,
            'text': text,
            'timestamp': datetime.now().isoformat()
        })
    except Exception as e:
        logger.error(f"❌ Error in activation listening: {e}")
        return jsonify({
            'success': False,
            'activated': False,
            'text': '',
            'error': str(e)
        }), 500

@app.route('/api/voice/listen-order', methods=['POST'])
def listen_order():
    """Listen for order speech"""
    try:
        data = request.get_json()
        duration = data.get('duration', 10) if data else 10
        
        result = speech_service.listen_for_order(duration=duration)
        
        return jsonify(result)
    except Exception as e:
        logger.error(f"❌ Error in order listening: {e}")
        return jsonify({
            'success': False,
            'error': str(e),
            'text': '',
            'items': [],
            'timestamp': datetime.now().isoformat()
        }), 500

@app.route('/api/voice/status', methods=['GET'])
def voice_status():
    """Get voice service status"""
    try:
        # Test if microphone is working
        has_mic = speech_service.init_microphone()
        
        return jsonify({
            'success': True,
            'microphone_available': has_mic,
            'service_status': 'running',
            'supported_languages': ['en-IN', 'en-US'],
            'activation_keywords': speech_service.activation_keywords
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'microphone_available': False,
            'service_status': 'error',
            'error': str(e)
        }), 500

@app.route('/api/voice/settings', methods=['GET', 'POST'])
def voice_settings():
    """Get or update voice recognition settings"""
    if request.method == 'GET':
        return jsonify({
            'confidence_threshold': speech_service.confidence_threshold,
            'activation_keywords': speech_service.activation_keywords,
            'record_seconds': speech_service.record_seconds,
            'energy_threshold': speech_service.recognizer.energy_threshold
        })
    
    elif request.method == 'POST':
        try:
            data = request.get_json()
            
            if 'confidence_threshold' in data:
                speech_service.confidence_threshold = float(data['confidence_threshold'])
            
            if 'record_seconds' in data:
                speech_service.record_seconds = int(data['record_seconds'])
            
            if 'energy_threshold' in data:
                speech_service.recognizer.energy_threshold = int(data['energy_threshold'])
            
            return jsonify({
                'success': True,
                'message': 'Settings updated successfully'
            })
        except Exception as e:
            return jsonify({
                'success': False,
                'error': str(e)
            }), 500

if __name__ == '__main__':
    print("🚀 Starting Google Speech-to-Text Service...")
    print("📋 Available endpoints:")
    print("   • POST /api/voice/test - Test microphone")
    print("   • POST /api/voice/listen-activation - Listen for 'HI POS'")
    print("   • POST /api/voice/listen-order - Listen for order")
    print("   • GET /api/voice/status - Service status")
    print("   • GET/POST /api/voice/settings - Voice settings")
    print("🎙️ Make sure you have a working microphone!")
    print("=" * 60)
    
    app.run(host='0.0.0.0', port=5001, debug=False)