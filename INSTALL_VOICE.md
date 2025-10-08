# Google Speech-to-Text Setup Guide

This guide helps you set up the enhanced Google Speech-to-Text service for superior voice recognition.

## 🚀 Quick Setup

The system will automatically attempt to install dependencies when you run:

```bash
python run_pos_system.py
```

## 📦 Manual Installation (if needed)

If automatic installation fails, install dependencies manually:

### Windows

```bash
# Install Python packages
pip install speechrecognition pyaudio flask flask-cors

# If pyaudio fails, try:
pip install pipwin
pipwin install pyaudio

# Alternative: Download pyaudio wheel from https://www.lfd.uci.edu/~gohlke/pythonlibs/#pyaudio
```

### Alternative Method

1. **Download and install Microsoft Visual C++ 14.0**:
   - Download from: https://visualstudio.microsoft.com/downloads/
   - Or install "Microsoft C++ Build Tools"

2. **Install pyaudio with conda (if you have Anaconda/Miniconda)**:
   ```bash
   conda install pyaudio
   pip install speechrecognition flask flask-cors
   ```

## 🎙️ Microphone Setup

1. **Check microphone permissions**:
   - Ensure Windows has microphone access enabled
   - Go to Settings > Privacy > Microphone
   - Allow apps to access microphone

2. **Test microphone**:
   - Open Windows Sound settings
   - Test your microphone to ensure it's working
   - Adjust microphone levels if needed

## 🔧 Troubleshooting

### Common Issues

1. **"No module named 'speech_recognition'"**:
   ```bash
   pip install speechrecognition
   ```

2. **"No module named 'pyaudio'"**:
   ```bash
   # Try these in order:
   pip install pyaudio
   # or
   conda install pyaudio
   # or
   pip install pipwin && pipwin install pyaudio
   ```

3. **"Microsoft Visual C++ 14.0 is required"**:
   - Install Microsoft Visual C++ Build Tools
   - Or use pre-compiled wheel from https://www.lfd.uci.edu/~gohlke/pythonlibs/

4. **Microphone not detected**:
   - Check Windows microphone permissions
   - Test microphone in Windows Sound settings
   - Try running as administrator

5. **"Google Speech Recognition service error"**:
   - Check internet connection (Google Speech requires internet)
   - Wait a moment and try again
   - System will fall back to basic recognition if needed

## ✅ Verification

After installation, test the system:

1. Run the POS system:
   ```bash
   python run_pos_system.py
   ```

2. Look for these messages:
   ```
   ✅ Voice dependencies already installed
   ✅ Google Speech service started successfully
   🎤 Voice API: http://localhost:5001
   ```

3. In the web interface:
   - Look for the Google Speech status indicator (bottom-right corner)
   - Click it to test microphone
   - Say "HI POS" to test activation

## 🌟 Features You'll Get

With Google Speech-to-Text service running:

- **Superior accuracy** compared to browser-based recognition
- **Better Hinglish support** with Google's advanced AI
- **Faster processing** with dedicated Python service
- **Offline fallback** if internet is unavailable
- **Real-time feedback** with confidence scores
- **Error recovery** with smart suggestions

## 🔄 Fallback Options

If Google Speech service fails to start:

1. **System continues working** with browser-based voice recognition
2. **All other features remain available** (tap-and-add, manual orders, etc.)
3. **Visual indicator** shows voice service status
4. **Automatic retry** attempts to reconnect to service

## 💡 Performance Tips

- **Speak clearly** and avoid background noise
- **Use consistent pronunciation** for best results
- **Internet connection** required for Google Speech API
- **Close other microphone-using apps** for better performance

---

**Need help?** Check the console output when running `python run_pos_system.py` for specific error messages and solutions.