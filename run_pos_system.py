#!/usr/bin/env python3
"""
POS System Startup Script
Initializes database and starts the Flask backend server
"""

import os
import sys
import subprocess
import time
import webbrowser
from threading import Timer
import sqlite3

# Get the directory where this script is located
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
os.chdir(SCRIPT_DIR)

def print_banner():
    """Print startup banner"""
    print("=" * 60)
    print("🏪 MODERN POS SYSTEM WITH VOICE RECOGNITION")
    print("   Enhanced for Windows PC and Mobile")
    print("=" * 60)
    print(f"📁 Working Directory: {SCRIPT_DIR}")
    print("🎯 Features:")
    print("   • Voice Recognition (Hinglish Support)")
    print("   • Tap-and-Add Interface")
    print("   • Real-time Sync")
    print("   • Offline Support")
    print("   • Mobile Responsive")
    print("=" * 60)

def check_requirements():
    """Check if all required files exist"""
    required_files = [
        'app.py',
        'init_db.py',
        'index.html',
        'js/enhanced-voice-recognition.js',
        'js/tap-and-add.js',
        'js/sync-manager.js'
    ]
    
    missing_files = []
    for file in required_files:
        if not os.path.exists(file):
            missing_files.append(file)
    
    if missing_files:
        print("❌ Missing required files:")
        for file in missing_files:
            print(f"   • {file}")
        return False
    
    print("✅ All required files found")
    return True

def setup_database():
    """Initialize or update the database"""
    print("\n🗄️  Setting up database...")
    
    try:
        # Run database initialization script
        result = subprocess.run([sys.executable, 'init_db.py'], 
                              capture_output=True, text=True)
        
        if result.returncode == 0:
            print("✅ Database setup completed")
            if result.stdout:
                print(result.stdout)
        else:
            print("⚠️  Database setup warnings:")
            if result.stderr:
                print(result.stderr)
                
        # Verify database exists and has tables
        db_path = 'pos_system.db'
        if os.path.exists(db_path):
            conn = sqlite3.connect(db_path)
            cursor = conn.cursor()
            
            # Check if tables exist
            cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
            tables = cursor.fetchall()
            
            print(f"📊 Database contains {len(tables)} tables:")
            for table in tables:
                cursor.execute(f"SELECT COUNT(*) FROM {table[0]}")
                count = cursor.fetchone()[0]
                print(f"   • {table[0]}: {count} records")
            
            conn.close()
            return True
        else:
            print("❌ Database file not created")
            return False
            
    except Exception as e:
        print(f"❌ Database setup failed: {e}")
        return False

def start_flask_server():
    """Start the Flask backend server"""
    print("\n🚀 Starting Flask backend server...")
    
    try:
        # Set environment variables
        os.environ['FLASK_APP'] = 'app.py'
        os.environ['FLASK_ENV'] = 'development'
        
        # Start Flask server
        process = subprocess.Popen([
            sys.executable, 'app.py'
        ], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        
        print("⏳ Waiting for server to start...")
        time.sleep(3)
        
        # Check if process is still running
        if process.poll() is None:
            print("✅ Flask server started successfully")
            print("🌐 Backend API: http://localhost:5000")
            return process
        else:
            stdout, stderr = process.communicate()
            print("❌ Flask server failed to start")
            print(f"stdout: {stdout}")
            print(f"stderr: {stderr}")
            return None
            
    except Exception as e:
        print(f"❌ Failed to start Flask server: {e}")
        return None

def start_voice_service():
    """Start the Google Speech-to-Text service"""
    print("\n🎙️ Starting Google Speech-to-Text service...")
    
    try:
        # Check if voice service file exists
        if not os.path.exists('voice_service.py'):
            print("⚠️ voice_service.py not found, skipping voice service")
            return None
        
        # Start voice service
        process = subprocess.Popen([
            sys.executable, 'voice_service.py'
        ], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        
        print("⏳ Waiting for voice service to start...")
        time.sleep(4)
        
        # Check if process is still running
        if process.poll() is None:
            print("✅ Google Speech service started successfully")
            print("🎤 Voice API: http://localhost:5001")
            return process
        else:
            stdout, stderr = process.communicate()
            print("⚠️ Voice service failed to start (this is optional)")
            print(f"Info: {stderr if stderr else 'No error details'}")
            return None
            
    except Exception as e:
        print(f"⚠️ Failed to start voice service: {e}")
        print("💡 Voice service is optional - system will work without it")
        return None

def install_voice_dependencies():
    """Install Python dependencies for voice service"""
    print("\n📦 Checking voice service dependencies...")
    
    try:
        # Try to import required modules
        import speech_recognition
        import pyaudio
        print("✅ Voice dependencies already installed")
        return True
    except ImportError as e:
        print(f"⚠️ Missing voice dependencies: {e}")
        print("🔧 Attempting to install required packages...")
        
        try:
            # Install requirements
            result = subprocess.run([
                sys.executable, '-m', 'pip', 'install', '-r', 'requirements.txt'
            ], capture_output=True, text=True, timeout=120)
            
            if result.returncode == 0:
                print("✅ Voice dependencies installed successfully")
                return True
            else:
                print(f"⚠️ Failed to install some dependencies: {result.stderr}")
                print("💡 You can install manually: pip install speechrecognition pyaudio")
                return False
        except Exception as install_error:
            print(f"❌ Installation failed: {install_error}")
            print("💡 You can install manually: pip install speechrecognition pyaudio")
            return False

def open_browser():
    """Open the POS system in the default browser"""
    print("\n🌐 Opening POS system in browser...")
    
    # Try to open in browser
    try:
        url = f"file://{os.path.join(SCRIPT_DIR, 'index.html')}"
        webbrowser.open(url)
        print(f"✅ Opened: {url}")
        
        # Also print instructions for manual opening
        print("\n📋 Manual Access Instructions:")
        print(f"   • Local File: {os.path.join(SCRIPT_DIR, 'index.html')}")
        print("   • Backend API: http://localhost:5000")
        print("   • Voice Recognition: Say 'HI POS' to activate")
        
    except Exception as e:
        print(f"⚠️  Could not open browser automatically: {e}")
        print("\n📋 Manual Access Instructions:")
        print(f"   • Open file: {os.path.join(SCRIPT_DIR, 'index.html')}")
        print("   • Backend API: http://localhost:5000")

def print_usage_instructions():
    """Print usage instructions"""
    print("\n📖 USAGE INSTRUCTIONS:")
    print("=" * 60)
    print("🎙️  GOOGLE SPEECH-TO-TEXT:")
    print("   • Say 'HI POS' to activate voice ordering")
    print("   • Superior Hinglish recognition with Google's AI")
    print("   • Example: 'Two chai and one coffee'")
    print("   • Example: 'Do chai aur ek coffee'")
    print("   • Example: 'Teen veg rice aur paneer'")
    
    print("\n🎯 TAP-AND-ADD INTERFACE:")
    print("   • Single tap: Add 1 item quickly")
    print("   • Long press: Open quantity selector")
    print("   • Use +/- buttons to adjust quantities")
    print("   • Click 'Add to Cart' to add to order")
    
    print("\n💻 KEYBOARD SHORTCUTS:")
    print("   • Ctrl + 1-9: Quick add menu items")
    print("   • Alt + 1-9: Quick add with quantity")
    print("   • Click sync icon: Manual sync with backend")
    
    print("\n🔄 OFFLINE SUPPORT:")
    print("   • Works offline - data syncs when online")
    print("   • Green sync icon: Online and synced")
    print("   • Yellow sync icon: Offline mode")
    print("   • Red sync icon: Sync failed")
    
    print("=" * 60)

def main():
    """Main startup function"""
    print_banner()
    
    # Check requirements
    if not check_requirements():
        print("\n❌ Cannot start system due to missing files")
        input("\nPress Enter to exit...")
        return False
    
    # Setup database
    if not setup_database():
        print("\n⚠️  Database setup had issues, but continuing...")
    
    # Install and check voice dependencies
    voice_deps_ok = install_voice_dependencies()
    
    # Start Flask server
    flask_process = start_flask_server()
    if not flask_process:
        print("\n⚠️  Backend server failed to start, but frontend will still work")
    
    # Start voice service (optional)
    voice_process = None
    if voice_deps_ok:
        voice_process = start_voice_service()
    
    # Open browser
    Timer(2.0, open_browser).start()
    
    # Print usage instructions
    print_usage_instructions()
    
    # Wait for user input to keep server running
    try:
        services_running = []
        if flask_process:
            services_running.append("Backend: http://localhost:5000")
        if voice_process:
            services_running.append("Google Speech: http://localhost:5001")
        
        if services_running:
            print("\n🎯 POS System is running!")
            print("   • Frontend: File opened in browser")
            for service in services_running:
                print(f"   • {service}")
            print("   • Status: Fully operational")
            
            if voice_process:
                print("\n🎙️ Google Speech-to-Text Features:")
                print("   • Say 'HI POS' to activate voice ordering")
                print("   • Superior Hinglish recognition accuracy")
                print("   • Real-time speech processing")
            
            print("\n⚠️  Keep this window open while using the POS system")
            print("   Press Ctrl+C to stop all services")
            
            # Keep the servers running
            try:
                flask_process.wait()
            except:
                pass
        else:
            print("\n🎯 POS Frontend is running!")
            print("   • Frontend: File opened in browser")
            print("   • Backend: Not available (offline mode)")
            print("   • Voice: Not available")
            print("   • Status: Frontend only")
            print("\n💡 To enable full functionality, fix backend startup issues")
            input("   Press Enter to exit...")
            
    except KeyboardInterrupt:
        print("\n\n⏹️  Shutting down POS system...")
        
        if voice_process:
            print("🎙️ Stopping Google Speech service...")
            voice_process.terminate()
            try:
                voice_process.wait(timeout=5)
            except:
                voice_process.kill()
        
        if flask_process:
            print("🔧 Stopping backend server...")
            flask_process.terminate()
            try:
                flask_process.wait(timeout=5)
            except:
                flask_process.kill()
        
        print("✅ All services stopped")
        return True

if __name__ == "__main__":
    try:
        success = main()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"\n❌ Fatal error: {e}")
        input("\nPress Enter to exit...")
        sys.exit(1)