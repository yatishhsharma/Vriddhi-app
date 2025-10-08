#!/usr/bin/env python3
"""
Enhanced POS Server
Serves the Vriddhi POS system on localhost with proper microphone support
"""

import http.server
import socketserver
import webbrowser
import os
import sys
import time
from threading import Timer

class POSHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        # Add custom headers for better compatibility
        super().__init__(*args, **kwargs)
    
    def end_headers(self):
        # Add CORS headers for local development
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()
    
    def log_message(self, format, *args):
        # Custom log format
        timestamp = time.strftime('[%H:%M:%S]')
        print(f"{timestamp} {format % args}")

def main():
    # Change to the directory containing this script
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    PORT = 8080
    
    print("🏪" * 30)
    print("   VRIDDHI POS SYSTEM - LOCAL SERVER")
    print("🏪" * 30)
    print(f"📁 Directory: {os.getcwd()}")
    print(f"🌐 Running on: http://localhost:{PORT}")
    print()
    
    # Try different ports if 8080 is busy
    for port in range(PORT, PORT + 10):
        try:
            # Set up handler with proper MIME types
            Handler = POSHTTPRequestHandler
            Handler.extensions_map.update({
                '.js': 'application/javascript',
                '.mjs': 'application/javascript',
                '.css': 'text/css',
                '.html': 'text/html',
                '.json': 'application/json'
            })
            
            with socketserver.TCPServer(("", port), Handler) as httpd:
                print(f"✅ Server started on port {port}")
                print()
                print("🔗 AVAILABLE APPLICATIONS:")
                print(f"   🏪 Main POS System: http://localhost:{port}/index.html")
                print(f"   🎤 Microphone Test: http://localhost:{port}/simple_mic_test.html")
                print(f"   ⚙️  Settings Test:   http://localhost:{port}/test_settings.html")
                print()
                print("🎯 RECOMMENDED WORKFLOW:")
                print("   1. ✅ Microphone test is working (confirmed)")
                print("   2. 🏪 Now try the Main POS System above")
                print("   3. 🎤 Click the voice button to test voice recognition")
                print("   4. 🗣️ Say 'HI POS' to activate voice ordering")
                print()
                print("💡 MICROPHONE TIPS:")
                print("   • Running on localhost fixes permission issues")
                print("   • Your browser should now allow microphone access")
                print("   • Voice recognition needs internet connection")
                print()
                print("⚠️  Keep this window open - Press Ctrl+C to stop")
                print("=" * 60)
                
                # Auto-open the main POS system
                def open_pos_system():
                    url = f"http://localhost:{port}/index.html"
                    webbrowser.open(url)
                    print(f"🌐 Opened POS System: {url}")
                    print("🎤 The microphone should now work properly!")
                
                Timer(3.0, open_pos_system).start()
                
                # Start serving
                try:
                    httpd.serve_forever()
                except KeyboardInterrupt:
                    print("\n\n🛑 Shutting down server...")
                    httpd.shutdown()
                    break
                
        except OSError as e:
            if port == PORT + 9:  # Last attempt
                print(f"❌ Cannot start server on any port from {PORT} to {port}")
                print(f"💡 Error: {e}")
                print("Try closing other applications using these ports")
                sys.exit(1)
            continue
        break

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n✅ Server stopped successfully!")
        print("🎉 Thank you for using Vriddhi POS!")
    except Exception as e:
        print(f"\n❌ Server error: {e}")
        print("💡 Try running as administrator or check your firewall settings")
        input("Press Enter to exit...")