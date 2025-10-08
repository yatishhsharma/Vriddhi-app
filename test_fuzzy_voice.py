#!/usr/bin/env python3
"""
Test script for FuzzyWuzzy integration in voice recognition
Run this to verify the enhanced voice matching is working correctly
"""

try:
    from fuzzywuzzy import fuzz, process
    print("✅ FuzzyWuzzy imported successfully")
except ImportError:
    print("❌ FuzzyWuzzy not installed. Run: pip install fuzzywuzzy python-Levenshtein")
    exit(1)

# Test data similar to what's in voice_service.py
MENU_ITEMS = {
    101: {'name': 'Chai', 'price': 10},
    102: {'name': 'Coffee', 'price': 15},
    103: {'name': 'Cold Coffee', 'price': 25},
    104: {'name': 'Veg Rice', 'price': 80},
    105: {'name': 'Chicken Rice', 'price': 120},
    106: {'name': 'Paneer', 'price': 100},
    107: {'name': 'Maggie', 'price': 40},
    201: {'name': 'Regular Cigarette', 'price': 5},
    202: {'name': 'Gold Flake', 'price': 6},
    203: {'name': 'Classic', 'price': 7}
}

MENU_ALIASES = {
    'chai': ['chai', 'tea', 'cha'],
    'coffee': ['coffee', 'kafi', 'kopi'],
    'cold coffee': ['cold coffee', 'iced coffee'],
    'rice': ['rice', 'chawal', 'bhat'],
    'veg rice': ['veg rice', 'vegetable rice', 'sabji rice'],
    'chicken rice': ['chicken rice', 'murgh rice'],
    'paneer': ['paneer', 'cottage cheese'],
    'maggie': ['maggie', 'noodles', 'instant noodles'],
    'regular': ['regular', 'normal'],
    'gold flake': ['gold flake', 'goldflake'],
    'classic': ['classic', 'classic regular']
}

ACTIVATION_KEYWORDS = ['hi pos', 'hello pos', 'hey pos', 'hi boss']

def test_speech_validation():
    """Test speech validation logic"""
    print("\n🧪 Testing Speech Validation:")
    
    test_cases = [
        ("hello there", True, "Normal speech"),
        ("hi pos", True, "Activation keyword"),
        ("two chai", True, "Order command"),
        ("um", False, "Too short"),
        ("", False, "Empty string"),
        ("uh um er", False, "Only noise words"),
        ("a", False, "Single character"),
        ("hello world this is a test", True, "Long sentence")
    ]
    
    for text, expected, description in test_cases:
        # Simulate validation logic
        is_valid = bool(text and len(text.strip()) >= 2 and 
                       not all(word in ['uh', 'um', 'ah', 'er', 'hmm'] for word in text.split()))
        
        status = "✅" if is_valid == expected else "❌"
        print(f"  {status} '{text}' -> {is_valid} ({description})")

def test_activation_matching():
    """Test activation keyword fuzzy matching"""
    print("\n🎯 Testing Activation Keyword Matching:")
    
    test_phrases = [
        "hi pos",           # Exact match
        "hello pos",        # Exact match  
        "hi boss",          # Alternative
        "hi paws",          # Similar sounding
        "hello pause",      # Similar sounding
        "high pos",         # Similar sounding
        "random words",     # No match
        "hi position",      # Partial match
    ]
    
    for phrase in test_phrases:
        best_match = None
        best_score = 0
        
        for keyword in ACTIVATION_KEYWORDS:
            # Test different fuzzy matching methods
            partial_score = fuzz.partial_ratio(phrase, keyword)
            ratio_score = fuzz.ratio(phrase, keyword)
            token_score = fuzz.token_set_ratio(phrase, keyword)
            
            max_score = max(partial_score, ratio_score, token_score)
            
            if max_score > best_score and max_score >= 85:
                best_score = max_score
                best_match = keyword
        
        if best_match:
            print(f"  ✅ '{phrase}' -> '{best_match}' (score: {best_score})")
        else:
            print(f"  ❌ '{phrase}' -> No match")

def test_menu_item_matching():
    """Test menu item fuzzy matching"""
    print("\n🍽️ Testing Menu Item Matching:")
    
    # Create menu names list for process.extractOne
    menu_names = [item['name'].lower() for item in MENU_ITEMS.values()]
    
    test_orders = [
        "chai",              # Exact match
        "tea",               # Alias match  
        "coffee",            # Exact match
        "kafi",              # Alias match
        "cha",               # Close alias
        "veg rice",          # Exact match
        "vegetable rice",    # Alias match
        "chicken rice",      # Exact match
        "panir",             # Misspelled paneer
        "maggi",             # Common misspelling
        "regular cigarette", # Full name
        "gold",              # Partial name
        "xyz unknown",       # No match
    ]
    
    for order_text in test_orders:
        # Method 1: Direct alias matching
        alias_match = None
        for alias, variations in MENU_ALIASES.items():
            for variation in variations:
                if fuzz.ratio(order_text, variation) >= 85:
                    alias_match = alias
                    break
            if alias_match:
                break
        
        # Method 2: FuzzyWuzzy process matching
        fuzzy_match = process.extractOne(
            order_text, 
            menu_names, 
            scorer=fuzz.token_sort_ratio,
            score_cutoff=80
        )
        
        print(f"  🔍 '{order_text}':")
        if alias_match:
            print(f"    ✅ Alias match: '{alias_match}'")
        if fuzzy_match:
            matched_name, score = fuzzy_match
            print(f"    ✅ Fuzzy match: '{matched_name}' (score: {score})")
        if not alias_match and not fuzzy_match:
            print(f"    ❌ No match found")

def test_compound_orders():
    """Test parsing compound orders"""
    print("\n🗣️ Testing Compound Order Parsing:")
    
    compound_orders = [
        "two chai and one coffee",
        "do chai aur ek coffee", 
        "three veg rice and paneer",
        "teen maggie aur paneer",
        "five chai, two coffee and one rice"
    ]
    
    for order in compound_orders:
        print(f"  🎯 '{order}':")
        
        # Split by common separators
        separators = ['and', 'aur', 'plus', 'also', ',']
        segments = [order]
        
        for sep in separators:
            new_segments = []
            for segment in segments:
                if sep in segment:
                    new_segments.extend([s.strip() for s in segment.split(sep) if s.strip()])
                else:
                    new_segments.append(segment)
            segments = new_segments
        
        for i, segment in enumerate(segments, 1):
            # Extract potential quantity words
            words = segment.split()
            quantity_words = ['one', 'two', 'three', 'four', 'five', 'ek', 'do', 'teen', 'char', 'panch']
            
            found_qty = None
            item_words = []
            
            for word in words:
                if word in quantity_words:
                    found_qty = word
                elif word.isdigit():
                    found_qty = word
                else:
                    item_words.append(word)
            
            item_text = ' '.join(item_words)
            
            print(f"    {i}. Quantity: {found_qty or '1'}, Item: '{item_text}'")

if __name__ == "__main__":
    print("🚀 Testing Enhanced Voice Recognition with FuzzyWuzzy")
    print("=" * 60)
    
    test_speech_validation()
    test_activation_matching() 
    test_menu_item_matching()
    test_compound_orders()
    
    print("\n" + "=" * 60)
    print("✅ FuzzyWuzzy integration test complete!")
    print("💡 If all tests show expected results, the voice service should work better.")
    print("🎙️ Try running: python voice_service.py")