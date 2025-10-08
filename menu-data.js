/**
 * Menu Data Configuration
 * Contains all menu items with prices and categories
 */

const MENU_DATA = {
    // Food Items (1-34)
    1: { name: "Muttur Rice", price: 60, category: "food", code: 1 },
    2: { name: "Veg Rice", price: 55, category: "food", code: 2 },
    3: { name: "Lemon Rice", price: 50, category: "food", code: 3 },
    4: { name: "Corn Rice", price: 65, category: "food", code: 4 },
    5: { name: "Veg Fried Rice", price: 70, category: "food", code: 5 },
    6: { name: "Schezwan Rice", price: 75, category: "food", code: 6 },
    7: { name: "Paneer Rice", price: 80, category: "food", code: 7 },
    8: { name: "Paratha With Dal", price: 45, category: "food", code: 8 },
    9: { name: "Aloo Paratha", price: 40, category: "food", code: 9 },
    10: { name: "Masala Paratha", price: 45, category: "food", code: 10 },
    11: { name: "Paneer Paratha", price: 55, category: "food", code: 11 },
    12: { name: "Chai", price: 10, category: "food", code: 12 },
    13: { name: "Lemon Tea", price: 12, category: "food", code: 13 },
    14: { name: "Hot Coffee", price: 20, category: "food", code: 14 },
    15: { name: "Gud Coffee", price: 20, category: "food", code: 15 },
    16: { name: "Cold Coffee", price: 80, category: "food", code: 16 },
    17: { name: "Rajma Chawal", price: 65, category: "food", code: 17 },
    18: { name: "Chole Chawal", price: 60, category: "food", code: 18 },
    19: { name: "Dal Lapeta", price: 50, category: "food", code: 19 },
    20: { name: "Poha", price: 30, category: "food", code: 20 },
    21: { name: "Half Poha", price: 20, category: "food", code: 21 },
    22: { name: "Rosted Bhel", price: 25, category: "food", code: 22 },
    23: { name: "Sim Sim Ball", price: 20, category: "food", code: 23 },
    24: { name: "Pav Bhaji", price: 50, category: "food", code: 24 },
    25: { name: "Veg Manchurian", price: 70, category: "food", code: 25 },
    26: { name: "Veg Soya Chilli", price: 65, category: "food", code: 26 },
    27: { name: "Gobhi Chilli", price: 60, category: "food", code: 27 },
    28: { name: "Chana Roast", price: 40, category: "food", code: 28 },
    29: { name: "Paneer Pav Bhaji", price: 75, category: "food", code: 29 },
    30: { name: "Veg Paneer Chilli", price: 80, category: "food", code: 30 },
    31: { name: "Mashroom Chilli", price: 70, category: "food", code: 31 },
    32: { name: "Plain Maggie", price: 25, category: "food", code: 32 },
    33: { name: "Veg Maggie", price: 35, category: "food", code: 33 },
    34: { name: "Cheeze Maggie", price: 45, category: "food", code: 34 },
    35: { name: "Masala Maggie", price: 40, category: "food", code: 35 },
    
    // Cigarettes (50+)
    50: { name: "Black Filter", price: 20, category: "cigarettes", code: 50 },
    51: { name: "Advance Compact", price: 20, category: "cigarettes", code: 51 },
    52: { name: "Advance", price: 20, category: "cigarettes", code: 52 },
    53: { name: "Mild", price: 20, category: "cigarettes", code: 53 },
    54: { name: "M. RED", price: 20, category: "cigarettes", code: 54 },
    55: { name: "Regular", price: 20, category: "cigarettes", code: 55 },
    56: { name: "Classic Connect", price: 20, category: "cigarettes", code: 56 },
    57: { name: "Classic Ice Burst", price: 20, category: "cigarettes", code: 57 },
    58: { name: "Shift", price: 20, category: "cigarettes", code: 58 },
    59: { name: "Gold Chotie", price: 25, category: "cigarettes", code: 59 },
    60: { name: "Gold Badi", price: 30, category: "cigarettes", code: 60 },
    61: { name: "Flake", price: 25, category: "cigarettes", code: 61 },
    62: { name: "CloveMix", price: 25, category: "cigarettes", code: 62 },
    63: { name: "Indie Mint", price: 25, category: "cigarettes", code: 63 },
    64: { name: "Gold Light", price: 25, category: "cigarettes", code: 64 },
    65: { name: "Liberty", price: 25, category: "cigarettes", code: 65 }
};

// Voice Recognition Constants - "HI POS" activation as per user requirements
const ACTIVATION_KEYWORDS = [
    "hi pos", "hey pos", "hello pos", "pos system", 
    "start ordering", "voice order", "begin order", "order karo"
];

const WORD_TO_NUMBER = {
    // English numbers
    "zero": 0, "one": 1, "two": 2, "three": 3, "four": 4, "five": 5,
    "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10,
    "eleven": 11, "twelve": 12, "thirteen": 13, "fourteen": 14, "fifteen": 15,
    "twenty": 20, "half": 0.5, "quarter": 0.25,
    
    // Hindi numbers (multiple pronunciations)
    "ek": 1, "aik": 1, "एक": 1,
    "do": 2, "दो": 2,
    "teen": 3, "tin": 3, "तीन": 3,
    "char": 4, "chaar": 4, "चार": 4,
    "paanch": 5, "panch": 5, "पांच": 5,
    "cheh": 6, "che": 6, "छह": 6,
    "saat": 7, "saath": 7, "सात": 7,
    "aath": 8, "aat": 8, "आठ": 8,
    "nau": 9, "नौ": 9,
    "das": 10, "दस": 10,
    "gyarah": 11, "ग्यारह": 11,
    "barah": 12, "बारह": 12,
    "terah": 13, "तेरह": 13,
    "chaudah": 14, "चौदह": 14,
    "pandrah": 15, "पंद्रह": 15,
    "solah": 16, "सोलह": 16,
    "satrah": 17, "सत्रह": 17,
    "atharah": 18, "अठारह": 18,
    "unnis": 19, "उन्नीस": 19,
    "bees": 20, "बीस": 20,
    "aadha": 0.5, "adha": 0.5, "आधा": 0.5,
    
    // Common variations and mispronunciations
    "ak": 1, "ik": 1,
    "doo": 2, "du": 2,
    "tiin": 3, "teen": 3,
    "chaar": 4, "char": 4,
    "panch": 5, "punch": 5,
    
    // English words
    "first": 1, "second": 2, "third": 3, "fourth": 4, "fifth": 5,
    "single": 1, "double": 2, "triple": 3
};

// Product aliases for voice recognition (Hinglish support)
const PRODUCT_ALIASES = {
    // Rice items (English + Hindi + Regional)
    "muttur rice": 1, "mutter rice": 1, "motor rice": 1, "muttar rice": 1,
    "मटर राइस": 1, "मटर चावल": 1,
    "veg rice": 2, "vegetable rice": 2, "sabji rice": 2, "सब्जी राइस": 2,
    "lemon rice": 3, "nimbu rice": 3, "lemon chawal": 3, "नींबू राइस": 3,
    "corn rice": 4, "makkai rice": 4, "corn chawal": 4, "मक्का राइस": 4,
    "veg fried rice": 5, "vegetable fried rice": 5, "fried rice": 5, "फ्राइड राइस": 5,
    "schezwan rice": 6, "schezwan": 6, "sichuan rice": 6, "शेजवान राइस": 6,
    "paneer rice": 7, "paneer chawal": 7, "पनीर राइस": 7,
    
    // Parathas
    "paratha with dal": 8, "paratha dal": 8, "dal paratha": 8, "पराठा दाल": 8,
    "aloo paratha": 9, "potato paratha": 9, "alu paratha": 9, "आलू पराठा": 9,
    "masala paratha": 10, "spicy paratha": 10, "मसाला पराठा": 10,
    "paneer paratha": 11, "cottage cheese paratha": 11, "पनीर पराठा": 11,
    
    // Beverages
    "chai": 12, "tea": 12, "chay": 12, "masala chai": 12, "चाय": 12,
    "lemon tea": 13, "nimbu tea": 13, "lemon chai": 13, "नींबू चाय": 13,
    "hot coffee": 14, "coffee": 14, "garam coffee": 14, "हॉट कॉफी": 14,
    "gud coffee": 15, "jaggery coffee": 15, "gur coffee": 15, "गुड़ कॉफी": 15,
    "cold coffee": 16, "iced coffee": 16, "thanda coffee": 16, "ठंडी कॉफी": 16,
    
    // Main dishes
    "rajma chawal": 17, "rajma rice": 17, "kidney beans rice": 17, "राजमा चावल": 17,
    "chole chawal": 18, "chana chawal": 18, "chickpea rice": 18, "छोले चावल": 18,
    "dal lapeta": 19, "dal wrap": 19, "दाल लपेटा": 19,
    "poha": 20, "beaten rice": 20, "powa": 20, "पोहा": 20,
    "half poha": 21, "adha poha": 21, "small poha": 21, "आधा पोहा": 21,
    "roasted bhel": 22, "rosted bhel": 22, "bhel": 22, "भेल": 22,
    "sim sim ball": 23, "sesame ball": 23, "til ball": 23, "तिल के लड्डू": 23,
    "pav bhaji": 24, "pav bhaaji": 24, "bread curry": 24, "पाव भाजी": 24,
    "veg manchurian": 25, "vegetable manchurian": 25, "manchurian": 25, "मंचूरियन": 25,
    "veg soya chilli": 26, "soya chilli": 26, "soy chilli": 26, "सोया चिली": 26,
    "gobhi chilli": 27, "cauliflower chilli": 27, "gobi chilli": 27, "गोभी चिली": 27,
    "chana roast": 28, "chickpea roast": 28, "chane roast": 28, "चना रोस्ट": 28,
    "paneer pav bhaji": 29, "paneer pav bhaaji": 29, "पनीर पाव भाजी": 29,
    "veg paneer chilli": 30, "paneer chilli": 30, "पनीर चिली": 30,
    "mushroom chilli": 31, "mashroom chilli": 31, "मशरूम चिली": 31,
    
    // Maggie varieties
    "plain maggie": 32, "simple maggie": 32, "maggie": 32, "noodles": 32, "प्लेन मैगी": 32,
    "veg maggie": 33, "vegetable maggie": 33, "sabji maggie": 33, "वेज मैगी": 33,
    "cheese maggie": 34, "cheeze maggie": 34, "चीज़ मैगी": 34,
    "masala maggie": 35, "spicy maggie": 35, "masala noodles": 35, "मसाला मैगी": 35,
    
    // Cigarettes (Common Hinglish pronunciations)
    "black filter": 50, "black": 50, "ब्लैक फ़िल्टर": 50,
    "advance compact": 51, "advance small": 51, "एडवांस कॉम्पैक्ट": 51,
    "advance": 52, "advanced": 52, "एडवांस": 52,
    "mild": 53, "mild cigarette": 53, "माइल्ड": 53,
    "m red": 54, "marlboro red": 54, "red": 54, "एम रेड": 54,
    "regular": 55, "normal": 55, "रेगुलर": 55,
    "classic connect": 56, "classic": 56, "क्लासिक कनेक्ट": 56,
    "classic ice burst": 57, "ice burst": 57, "क्लासिक आइस बर्स्ट": 57,
    "shift": 58, "shift cigarette": 58, "शिफ्ट": 58,
    "gold choti": 59, "gold chotie": 59, "gold small": 59, "small gold": 59, "गोल्ड छोटी": 59,
    "gold badi": 60, "gold big": 60, "big gold": 60, "गोल्ड बड़ी": 60,
    "flake": 61, "flake cigarette": 61, "फ्लेक": 61,
    "clovemix": 62, "clove mix": 62, "clove": 62, "क्लोव मिक्स": 62,
    "indie mint": 63, "indie": 63, "mint": 63, "इंडी मिंट": 63,
    "gold light": 64, "light gold": 64, "गोल्ड लाइट": 64,
    "liberty": 65, "liberty cigarette": 65, "लिबर्टी": 65
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        MENU_DATA,
        ACTIVATION_KEYWORDS,
        WORD_TO_NUMBER,
        PRODUCT_ALIASES
    };
}
