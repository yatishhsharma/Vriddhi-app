#!/usr/bin/env python3
"""
Google Speech-to-Text Integration for POS System
Supports Hinglish language input with 'HI POS' keyword activation
Uses Google's advanced speech recognition API
"""

import os
import sys
import json
import time
import logging
from datetime import datetime
from typing import Dict, List, Optional, Tuple
import speech_recognition as sr
import threading
from queue import Queue
import re

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class GoogleSTTIntegration:
    """
    Google Speech-to-Text integration for Hinglish language support
    Enhanced accuracy with Google's advanced AI models
    """
    
    def __init__(self):
        self.recognizer = sr.Recognizer()
        self.microphone = None
        self.is_listening = False
        self.activation_phrase = "HI POS"
        self.order_queue = Queue()
        self.menu_items = self.load_menu_items()
        self.mic_initialized = False
        
        # Configure recognizer for better accuracy
        self.recognizer.energy_threshold = 300
        self.recognizer.dynamic_energy_threshold = True
        self.recognizer.pause_threshold = 0.8
        self.recognizer.phrase_threshold = 0.3
        
        logger.info("Google STT Integration initialized")
    
    def initialize_microphone(self):
        """Initialize microphone with proper error handling"""
        if self.mic_initialized:
            return True
            
        try:
            # Get available microphones
            mic_list = sr.Microphone.list_microphone_names()
            logger.info(f"Available microphones: {len(mic_list)}")
            
            # Use default microphone
            self.microphone = sr.Microphone()
            
            # Adjust for ambient noise once
            print("Calibrating microphone... Please wait.")
            with self.microphone as source:
                self.recognizer.adjust_for_ambient_noise(source, duration=2)
            
            self.mic_initialized = True
            print("Microphone calibrated successfully!")
            return True
            
        except Exception as e:
            logger.error(f"Microphone initialization failed: {e}")
            return False
    
    def load_menu_items(self) -> Dict[str, Dict]:
        """Load menu items for voice recognition matching"""
        menu_data = {
            # Food items with extensive Hinglish variations
            'chai': {'id': 12, 'name': 'Chai', 'price': 10.00, 'variations': ['chai', 'tea', 'चाय', 'cha', 'cutting chai', 'garam chai', 'hot tea']},
            'lemon tea': {'id': 13, 'name': 'Lemon Tea', 'price': 12.00, 'variations': ['lemon tea', 'nimbu tea', 'नींबू टी', 'lemon chai']},
            'coffee': {'id': 14, 'name': 'Hot Coffee', 'price': 20.00, 'variations': ['coffee', 'koffee', 'कॉफी', 'hot coffee', 'garam coffee']},
            'gud coffee': {'id': 15, 'name': 'Gud Coffee', 'price': 20.00, 'variations': ['gud coffee', 'jaggery coffee', 'गुड़ कॉफी']},
            'cold coffee': {'id': 16, 'name': 'Cold Coffee', 'price': 80.00, 'variations': ['cold coffee', 'thanda coffee', 'ठंडा कॉफी', 'iced coffee']},
            
            # Rice items
            'mutton rice': {'id': 1, 'name': 'Muttur Rice', 'price': 60.00, 'variations': ['mutton rice', 'muttur rice', 'मटन राइस', 'meat rice']},
            'veg rice': {'id': 2, 'name': 'Veg Rice', 'price': 55.00, 'variations': ['veg rice', 'vegetable rice', 'वेज राइस', 'sabji rice']},
            'lemon rice': {'id': 3, 'name': 'Lemon Rice', 'price': 50.00, 'variations': ['lemon rice', 'nimbu rice', 'नींबू राइस', 'lime rice']},
            'corn rice': {'id': 4, 'name': 'Corn Rice', 'price': 65.00, 'variations': ['corn rice', 'makkai rice', 'मक्का राइस', 'makai rice']},
            'veg fried rice': {'id': 5, 'name': 'Veg Fried Rice', 'price': 70.00, 'variations': ['veg fried rice', 'fried rice', 'फ्राइड राइस']},
            'schezwan rice': {'id': 6, 'name': 'Schezwan Rice', 'price': 75.00, 'variations': ['schezwan rice', 'schezwan', 'spicy rice']},
            'paneer rice': {'id': 7, 'name': 'Paneer Rice', 'price': 80.00, 'variations': ['paneer rice', 'paneer chawal', 'पनीर राइस']},
            'rajma chawal': {'id': 17, 'name': 'Rajma Chawal', 'price': 65.00, 'variations': ['rajma chawal', 'rajma rice', 'राजमा चावल', 'kidney beans rice']},
            'chole chawal': {'id': 18, 'name': 'Chole Chawal', 'price': 60.00, 'variations': ['chole chawal', 'chana chawal', 'छोले चावल', 'chickpea rice']},
            
            # Paratha items
            'paratha': {'id': 8, 'name': 'Paratha With Dal', 'price': 45.00, 'variations': ['paratha', 'parantha', 'पराठा', 'plain paratha']},
            'aloo paratha': {'id': 9, 'name': 'Aloo Paratha', 'price': 40.00, 'variations': ['aloo paratha', 'आलू पराठा', 'potato paratha']},
            'masala paratha': {'id': 10, 'name': 'Masala Paratha', 'price': 45.00, 'variations': ['masala paratha', 'मसाला पराठा', 'spiced paratha']},
            'paneer paratha': {'id': 11, 'name': 'Paneer Paratha', 'price': 55.00, 'variations': ['paneer paratha', 'पनीर पराठा', 'cottage cheese paratha']},
            
            # Snacks
            'poha': {'id': 20, 'name': 'Poha', 'price': 30.00, 'variations': ['poha', 'पोहा', 'beaten rice', 'full poha']},
            'half poha': {'id': 21, 'name': 'Half Poha', 'price': 20.00, 'variations': ['half poha', 'आधा पोहा', 'small poha']},
            'bhel': {'id': 22, 'name': 'Rosted Bhel', 'price': 25.00, 'variations': ['bhel', 'roasted bhel', 'भेल', 'bhel puri']},
            'pav bhaji': {'id': 24, 'name': 'Pav Bhaji', 'price': 50.00, 'variations': ['pav bhaji', 'पाव भाजी', 'pav bhaji plate']},
            'paneer pav bhaji': {'id': 29, 'name': 'Paneer Pav Bhaji', 'price': 75.00, 'variations': ['paneer pav bhaji', 'पनीर पाव भाजी']},
            
            # Chinese items
            'veg manchurian': {'id': 25, 'name': 'Veg Manchurian', 'price': 70.00, 'variations': ['veg manchurian', 'manchurian', 'वेज मंचूरियन']},
            'chilli paneer': {'id': 30, 'name': 'Veg Paneer Chilli', 'price': 80.00, 'variations': ['chilli paneer', 'paneer chilli', 'चिली पनीर']},
            'mushroom chilli': {'id': 31, 'name': 'Mashroom Chilli', 'price': 70.00, 'variations': ['mushroom chilli', 'mashroom chilli', 'मशरूम चिली']},
            
            # Noodles
            'maggie': {'id': 32, 'name': 'Plain Maggie', 'price': 25.00, 'variations': ['maggie', 'maggi', 'noodles', 'मैगी', 'plain maggi']},
            'veg maggie': {'id': 33, 'name': 'Veg Maggie', 'price': 35.00, 'variations': ['veg maggie', 'vegetable maggi', 'वेज मैगी', 'sabji maggi']},
            'cheese maggie': {'id': 34, 'name': 'Cheeze Maggie', 'price': 45.00, 'variations': ['cheese maggie', 'cheeze maggi', 'चीज़ मैगी']},
            'masala maggie': {'id': 35, 'name': 'Masala Maggie', 'price': 40.00, 'variations': ['masala maggie', 'masala maggi', 'मसाला मैगी']}
        }
        return menu_data
    
    def listen_for_activation(self):
        """Continuously listen for activation phrase 'HI POS'"""
        if not self.initialize_microphone():
            print("Cannot start voice recognition - microphone not available")
            return
            
        logger.info("Listening for activation phrase 'HI POS'...")
        consecutive_errors = 0
        
        while True:
            try:
                with self.microphone as source:
                    # Listen for activation phrase with shorter timeout
                    audio = self.recognizer.listen(source, timeout=2, phrase_time_limit=4)
                
                try:
                    # Use Google Speech Recognition for activation detection
                    text = self.recognizer.recognize_google(audio, language='en-IN').upper()
                    print(f"Heard: {text}")
                    
                    if self.activation_phrase in text:
                        print("\n🎤 POS System Activated!")
                        self.process_voice_order()
                        consecutive_errors = 0  # Reset error count on success
                        
                except sr.UnknownValueError:
                    # Ignore unrecognized speech during activation listening
                    consecutive_errors = 0  # This is normal, reset counter
                    pass
                except sr.RequestError as e:
                    consecutive_errors += 1
                    logger.error(f"Speech service error: {e}")
                    if consecutive_errors > 5:
                        print("Multiple speech service errors. Please check internet connection.")
                        time.sleep(5)
                        consecutive_errors = 0
                    else:
                        time.sleep(1)
                    
            except sr.WaitTimeoutError:
                # Normal timeout, continue listening
                consecutive_errors = 0
                pass
            except Exception as e:
                consecutive_errors += 1
                logger.error(f"Error in activation listening: {e}")
                if consecutive_errors > 3:
                    print("Multiple microphone errors. Reinitializing...")
                    self.mic_initialized = False
                    if not self.initialize_microphone():
                        print("Failed to reinitialize microphone. Stopping voice recognition.")
                        break
                    consecutive_errors = 0
                else:
                    time.sleep(2)
    
    def process_voice_order(self):
        """Process voice order after activation"""
        try:
            print("\n" + "="*50)
            print("🎤 Voice Order System Active")
            print("Say your order now...")
            print("="*50)
            
            with self.microphone as source:
                # Listen for order with longer timeout
                audio = self.recognizer.listen(source, timeout=5, phrase_time_limit=10)
            
            # Process the order using Google Speech Recognition with Indian English
            order_text = self.recognizer.recognize_google(audio, language='en-IN')
            logger.info(f"Order heard: {order_text}")
            
            # Parse the order
            order_items = self.parse_hinglish_order(order_text)
            
            if order_items:
                self.display_order_confirmation(order_items, order_text)
            else:
                print("\n❌ Sorry, I couldn't understand your order. Please try again.")
                
        except sr.WaitTimeoutError:
            print("\n⏰ Voice order timeout. Please try again.")
        except sr.UnknownValueError:
            print("\n❌ Could not understand your order. Please speak clearly and try again.")
        except sr.RequestError as e:
            print(f"\n❌ Speech recognition service error: {e}")
        except Exception as e:
            logger.error(f"Error processing voice order: {e}")
            print("\n❌ Error processing your order. Please try again.")
    
    def parse_hinglish_order(self, order_text: str) -> List[Dict]:
        """Parse Hinglish order text and extract items with quantities"""
        order_text = order_text.lower()
        recognized_items = []
        
        # Enhanced number mapping for Hinglish
        number_mapping = {
            # English numbers
            'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
            'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
            'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
            'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20,
            
            # Hindi numbers (common pronunciations)
            'ek': 1, 'एक': 1, 'aik': 1,
            'do': 2, 'दो': 2, 'doh': 2,
            'teen': 3, 'तीन': 3, 'tin': 3,
            'char': 4, 'चार': 4, 'chaar': 4,
            'paanch': 5, 'पांच': 5, 'panch': 5, 'punch': 5,
            'chhe': 6, 'छह': 6, 'chhay': 6, 'che': 6,
            'saat': 7, 'सात': 7, 'sat': 7,
            'aath': 8, 'आठ': 8, 'aat': 8, 'eight': 8,
            'nau': 9, 'नौ': 9, 'no': 9,
            'das': 10, 'दस': 10, 'dus': 10,
            'gyarah': 11, 'barah': 12, 'terah': 13, 'chaudah': 14, 'pandrah': 15,
            'solah': 16, 'satrah': 17, 'atharah': 18, 'unnis': 19, 'bees': 20
        }
        
        # Find quantities and items
        words = order_text.split()
        
        # Look for menu items and their quantities with improved matching
        words = order_text.split()
        matched_items = set()  # To avoid duplicate items
        
        for item_key, item_data in self.menu_items.items():
            if item_key in matched_items:
                continue
                
            for variation in item_data['variations']:
                if variation.lower() in order_text:
                    # Find the best quantity match
                    quantity = 1  # default quantity
                    
                    # Look for numbers before the item (more comprehensive search)
                    item_index = order_text.find(variation.lower())
                    
                    # Check words before the item
                    words_before_item = order_text[:item_index].strip().split()
                    for i, word in enumerate(reversed(words_before_item)):
                        if word.isdigit():
                            quantity = int(word)
                            break
                        elif word.lower() in number_mapping:
                            quantity = number_mapping[word.lower()]
                            break
                        # Stop searching if we've gone too far back
                        if i > 3:  # Only check last 3 words
                            break
                    
                    # Also check for quantity words right after the item
                    remaining_text = order_text[item_index + len(variation):].strip()
                    first_word_after = remaining_text.split()[0] if remaining_text.split() else ''
                    if first_word_after.isdigit():
                        quantity = int(first_word_after)
                    elif first_word_after.lower() in number_mapping:
                        quantity = number_mapping[first_word_after.lower()]
                    
                    recognized_items.append({
                        'menu_item_id': item_data['id'],
                        'name': item_data['name'],
                        'quantity': quantity,
                        'unit_price': item_data['price'],
                        'total_price': quantity * item_data['price']
                    })
                    
                    matched_items.add(item_key)
                    break  # Found this item, move to next
        
        return recognized_items
    
    def display_order_confirmation(self, order_items: List[Dict], original_text: str):
        """Display order confirmation in table format"""
        print("\n" + "="*60)
        print("🎯 ORDER CONFIRMATION")
        print("="*60)
        print(f"🎤 Voice Input: \"{original_text}\"")
        print("\n📋 Recognized Items:")
        print("-" * 60)
        print(f"{'Item':<25} {'Qty':<5} {'Price':<8} {'Total':<8}")
        print("-" * 60)
        
        total_amount = 0
        for item in order_items:
            print(f"{item['name']:<25} {item['quantity']:<5} ₹{item['unit_price']:<7.2f} ₹{item['total_price']:<7.2f}")
            total_amount += item['total_price']
        
        print("-" * 60)
        print(f"{'TOTAL':<38} ₹{total_amount:<7.2f}")
        print("-" * 60)
        
        # Confirmation prompt
        print("\n✅ Order confirmed! Add to cart? (y/n): ", end="")
        
        # In a real implementation, this would integrate with the POS system
        # For now, we'll just save to a JSON file for the frontend to pick up
        self.save_voice_order({
            'items': order_items,
            'total_amount': total_amount,
            'original_text': original_text,
            'timestamp': datetime.now().isoformat()
        })
        
        print("Order saved to voice_order.json for POS integration.")
        print("="*60)
    
    def save_voice_order(self, order_data: Dict):
        """Save voice order to file for frontend integration"""
        try:
            with open('voice_order.json', 'w', encoding='utf-8') as f:
                json.dump(order_data, f, indent=2, ensure_ascii=False)
            logger.info("Voice order saved to voice_order.json")
        except Exception as e:
            logger.error(f"Error saving voice order: {e}")
    
    def start_listening(self):
        """Start the voice recognition system"""
        print("\nGoogle Speech-to-Text Integration Started")
        print("Say 'HI POS' to activate voice ordering")
        print("Supports Hinglish language input (Hindi + English)")
        print("Keep this window open while using voice features")
        print("\nPress Ctrl+C to stop...")
        
        try:
            self.listen_for_activation()
        except KeyboardInterrupt:
            print("\n\n🛑 Voice recognition stopped.")
            logger.info("Voice recognition system stopped")

def main():
    """Main function to start Google STT integration"""
    try:
        stt_integration = GoogleSTTIntegration()
        stt_integration.start_listening()
    except Exception as e:
        logger.error(f"Failed to start Google STT integration: {e}")
        print(f"Error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()