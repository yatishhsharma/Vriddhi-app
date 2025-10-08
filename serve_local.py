#!/usr/bin/env python3
"""
Simple HTTP Server for POS System
Serves files on localhost to avoid file:// protocol issues with microphone
"""

import http.server
import socketserver
import webbrowser
import os
import sys
from threading import Timer

def main():
    # Change to the directory containing this script
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    PORT = 8080
    
    print("=" * 60)
    print("🌐 VRIDDHI POS - LOCAL SERVER")
    print("=" * 60)
    print(f"📁 Serving directory: {os.getcwd()}")
    print(f"🌍 Server URL: http://localhost:{PORT}")
    print("=" * 60)
    
    # Try different ports if 8080 is busy
    for port in range(PORT, PORT + 10):
        try:
            Handler = http.server.SimpleHTTPRequestHandler
            
            # Add MIME type for .js files to avoid issues
            Handler.extensions_map.update({
                '.js': 'application/javascript',
                '.mjs': 'application/javascript',
            })
            
            with socketserver.TCPServer(("", port), Handler) as httpd:
                print(f"✅ Server started successfully on port {port}")
                print()
                print("🔗 Available pages:")
                print(f"   • Main POS: http://localhost:{port}/index.html")
                print(f"   • Simple Mic Test: http://localhost:{port}/simple_mic_test.html")
                print(f"   • Settings Test: http://localhost:{port}/test_settings.html")
                print()
                print("🎤 MICROPHONE TESTING:")
                print("   1. Click the Simple Mic Test link above")
                print("   2. Test microphone access step by step")
                print("   3. Once working, try the main POS system")
                print()
                print("⚠️  Press Ctrl+C to stop the server")
                print("=" * 60)
                
                # Auto-open the microphone test page
                def open_browser():
                    url = f"http://localhost:{port}/simple_mic_test.html"
                    webbrowser.open(url)
                    print(f"🌐 Opened: {url}")
                
                Timer(2.0, open_browser).start()
                
                # Serve files
                httpd.serve_forever()
                
        except OSError as e:
            if port == PORT + 9:  # Last attempt
                print(f"❌ Cannot start server on any port from {PORT} to {port}")
                print(f"Error: {e}")
                sys.exit(1)
            continue
        break

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n🛑 Server stopped by user")
        print("✅ Goodbye!")
    except Exception as e:
        print(f"\n❌ Server error: {e}")
        print("💡 Try running as administrator or use a different port")