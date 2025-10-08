#!/usr/bin/env python3
"""
Quick Start Script for POS System
Handles all initialization and launches the system properly
"""

import os
import sys
import subprocess
import time
import webbrowser
from threading import Timer

def print_banner():
    """Print startup banner"""
    print("=" * 60)
    print("VRIDDHI POS SYSTEM - QUICK START")
    print("=" * 60)
    print("Features:")
    print("• Fixed data handling and database issues")
    print("• Vosl Speech-to-Text with Hinglish support")
    print("• Voice activation with 'HI POS' keyword")  
    print("• Complete order management system")
    print("• Ready for deployment")
    print("=" * 60)

def initialize_database():
    """Initialize the database"""
    print("\nInitializing database...")
    try:
        result = subprocess.run([
            sys.executable, "backend/database/init_db.py"
        ], capture_output=True, text=True, encoding='utf-8', errors='replace')
        
        if result.returncode == 0:
            print("✓ Database initialized successfully")
            return True
        else:
            print("✗ Database initialization failed:")
            print(result.stderr)
            return False
    except Exception as e:
        print(f"✗ Database initialization error: {e}")
        return False

def start_backend():
    """Start the backend server"""
    print("\nStarting backend server...")
    try:
        # Set environment to avoid encoding issues
        env = os.environ.copy()
        env['PYTHONIOENCODING'] = 'utf-8'
        
        process = subprocess.Popen([
            sys.executable, "backend/app.py"
        ], env=env, cwd=os.getcwd(), 
        stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        
        # Wait a bit to see if it starts successfully
        time.sleep(3)
        
        if process.poll() is None:
            print("✓ Backend server started successfully")
            print("  API available at: http://localhost:5000")
            return process
        else:
            stdout, stderr = process.communicate()
            print("✗ Backend server failed to start")
            if stderr:
                print(f"Error: {stderr}")
            return None
            
    except Exception as e:
        print(f"✗ Backend startup error: {e}")
        return None

def start_voice_service():
    """Start the voice recognition service"""
    print("\nStarting voice recognition service...")
    try:
        # Check dependencies first
        import speech_recognition
        print("✓ Speech recognition dependencies available")
        
        # Start the voice service
        process = subprocess.Popen([
            sys.executable, "vosl_stt_integration.py"
        ], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        
        time.sleep(2)
        
        if process.poll() is None:
            print("✓ Voice recognition service started")
            print("  Say 'HI POS' to activate voice ordering")
            return process
        else:
            print("✗ Voice service failed to start (optional feature)")
            return None
            
    except ImportError:
        print("! Voice recognition dependencies not installed")
        print("  Run: pip install speechrecognition pyaudio")
        return None
    except Exception as e:
        print(f"! Voice service error: {e} (continuing without voice)")
        return None

def open_frontend():
    """Open the frontend in browser"""
    print("\nOpening frontend...")
    try:
        index_path = os.path.join(os.getcwd(), "index.html")
        url = f"file:///{index_path.replace(os.sep, '/')}"
        webbrowser.open(url)
        print(f"✓ Frontend opened: {url}")
    except Exception as e:
        print(f"! Could not auto-open browser: {e}")
        print(f"  Manual open: {os.path.join(os.getcwd(), 'index.html')}")

def main():
    """Main startup function"""
    print_banner()
    
    # Initialize database
    if not initialize_database():
        print("\n⚠ Database issues detected, but continuing...")
    
    # Start backend server
    backend_process = start_backend()
    if not backend_process:
        print("\n❌ Cannot start without backend server")
        return False
    
    # Start voice service (optional)
    voice_process = start_voice_service()
    
    # Open frontend
    Timer(2.0, open_frontend).start()
    
    # Show final status
    print("\n" + "=" * 60)
    print("🎯 POS SYSTEM STATUS")
    print("=" * 60)
    print("✓ Backend API: http://localhost:5000")
    if voice_process:
        print("✓ Voice Recognition: Active (say 'HI POS')")
    else:
        print("⚠ Voice Recognition: Not available")
    print("✓ Frontend: Opening in browser")
    print("\n📝 QUICK USAGE:")
    print("• Open http://localhost:5000/api/health to test API")
    print("• Use the web interface for orders and management")  
    print("• Say 'HI POS' followed by your order in Hindi/English")
    print("• Example: 'HI POS... do chai aur ek coffee'")
    print("\n⚠  Keep this window open while using the system")
    print("   Press Ctrl+C to stop all services")
    print("=" * 60)
    
    # Keep running
    try:
        backend_process.wait()
    except KeyboardInterrupt:
        print("\n\n🛑 Stopping POS system...")
        
        if voice_process:
            try:
                voice_process.terminate()
                voice_process.wait(timeout=3)
            except:
                voice_process.kill()
        
        if backend_process:
            try:
                backend_process.terminate()
                backend_process.wait(timeout=3)
            except:
                backend_process.kill()
        
        print("✓ All services stopped")
    
    return True

if __name__ == "__main__":
    try:
        success = main()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"\n❌ Fatal error: {e}")
        sys.exit(1)