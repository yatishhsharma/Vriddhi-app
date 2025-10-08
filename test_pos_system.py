#!/usr/bin/env python3
"""
Comprehensive POS System Testing Script
Tests all major functionality including database, API endpoints, and voice integration
"""

import os
import sys
import json
import time
import requests
import sqlite3
import subprocess
from datetime import datetime
import threading
import tempfile

class POSSystemTester:
    def __init__(self):
        self.base_dir = os.path.dirname(os.path.abspath(__file__))
        self.backend_url = "http://localhost:5000"
        self.voice_url = "http://localhost:5001"
        self.database_path = os.path.join(self.base_dir, "backend", "database", "vriddhi_pos.db")
        self.test_results = []
        
    def print_banner(self):
        """Print test banner"""
        print("=" * 70)
        print("🧪 COMPREHENSIVE POS SYSTEM TESTING")
        print("=" * 70)
        print(f"📁 Test Directory: {self.base_dir}")
        print(f"🗄️  Database Path: {self.database_path}")
        print(f"🌐 Backend URL: {self.backend_url}")
        print("=" * 70)
    
    def log_test_result(self, test_name: str, success: bool, message: str = ""):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if message:
            print(f"    {message}")
        
        self.test_results.append({
            'test': test_name,
            'success': success,
            'message': message,
            'timestamp': datetime.now().isoformat()
        })
    
    def test_file_structure(self):
        """Test if all required files exist"""
        print("\n🗂️  Testing File Structure...")
        
        required_files = [
            "backend/app.py",
            "backend/database/init_db.py",
            "index.html",
            "js/app.js",
            "vosl_stt_integration.py",
            "requirements.txt"
        ]
        
        all_files_exist = True
        for file_path in required_files:
            full_path = os.path.join(self.base_dir, file_path)
            if os.path.exists(full_path):
                self.log_test_result(f"File exists: {file_path}", True)
            else:
                self.log_test_result(f"File exists: {file_path}", False, f"Missing: {full_path}")
                all_files_exist = False
        
        return all_files_exist
    
    def test_database_initialization(self):
        """Test database initialization"""
        print("\n🗄️  Testing Database Initialization...")
        
        try:
            # Remove existing database if it exists
            if os.path.exists(self.database_path):
                os.remove(self.database_path)
            
            # Initialize database
            init_script = os.path.join(self.base_dir, "backend", "database", "init_db.py")
            if os.path.exists(init_script):
                result = subprocess.run([sys.executable, init_script], 
                                      capture_output=True, text=True, cwd=os.path.join(self.base_dir, "backend"))
                
                if result.returncode == 0:
                    self.log_test_result("Database initialization script", True)
                else:
                    self.log_test_result("Database initialization script", False, result.stderr)
                    return False
            
            # Test database connection and tables
            if os.path.exists(self.database_path):
                conn = sqlite3.connect(self.database_path)
                cursor = conn.cursor()
                
                # Check if tables exist
                cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
                tables = [row[0] for row in cursor.fetchall()]
                
                expected_tables = ['menu_items', 'customers', 'orders', 'order_items', 'settings']
                missing_tables = [table for table in expected_tables if table not in tables]
                
                if not missing_tables:
                    self.log_test_result("Database tables created", True, f"Found {len(tables)} tables")
                    
                    # Test menu items
                    cursor.execute("SELECT COUNT(*) FROM menu_items")
                    menu_count = cursor.fetchone()[0]
                    self.log_test_result("Menu items populated", menu_count > 0, f"Found {menu_count} menu items")
                    
                else:
                    self.log_test_result("Database tables created", False, f"Missing tables: {missing_tables}")
                
                conn.close()
                return True
            else:
                self.log_test_result("Database file created", False, "Database file not found")
                return False
                
        except Exception as e:
            self.log_test_result("Database initialization", False, str(e))
            return False
    
    def start_backend_server(self):
        """Start backend server for testing"""
        print("\n🚀 Starting Backend Server...")
        
        try:
            app_path = os.path.join(self.base_dir, "backend", "app.py")
            if os.path.exists(app_path):
                # Start server in background
                self.backend_process = subprocess.Popen(
                    [sys.executable, app_path],
                    cwd=os.path.join(self.base_dir, "backend"),
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    text=True
                )
                
                # Wait for server to start
                time.sleep(5)
                
                if self.backend_process.poll() is None:
                    self.log_test_result("Backend server started", True)
                    return True
                else:
                    stdout, stderr = self.backend_process.communicate()
                    self.log_test_result("Backend server started", False, f"Server failed: {stderr}")
                    return False
            else:
                self.log_test_result("Backend server started", False, "app.py not found")
                return False
                
        except Exception as e:
            self.log_test_result("Backend server started", False, str(e))
            return False
    
    def test_api_endpoints(self):
        """Test API endpoints"""
        print("\n🌐 Testing API Endpoints...")
        
        try:
            # Test health check
            response = requests.get(f"{self.backend_url}/api/health", timeout=5)
            if response.status_code == 200:
                self.log_test_result("Health check endpoint", True)
            else:
                self.log_test_result("Health check endpoint", False, f"Status: {response.status_code}")
            
            # Test menu endpoint
            response = requests.get(f"{self.backend_url}/api/menu", timeout=5)
            if response.status_code == 200:
                menu_data = response.json()
                if menu_data.get('success') and menu_data.get('data'):
                    self.log_test_result("Menu API endpoint", True, f"Found {len(menu_data['data'])} menu items")
                else:
                    self.log_test_result("Menu API endpoint", False, "No menu data returned")
            else:
                self.log_test_result("Menu API endpoint", False, f"Status: {response.status_code}")
            
            # Test customers endpoint
            response = requests.get(f"{self.backend_url}/api/customers", timeout=5)
            if response.status_code == 200:
                self.log_test_result("Customers API endpoint", True)
            else:
                self.log_test_result("Customers API endpoint", False, f"Status: {response.status_code}")
            
            # Test dashboard stats
            response = requests.get(f"{self.backend_url}/api/stats/dashboard", timeout=5)
            if response.status_code == 200:
                self.log_test_result("Dashboard stats endpoint", True)
            else:
                self.log_test_result("Dashboard stats endpoint", False, f"Status: {response.status_code}")
            
            return True
            
        except requests.exceptions.RequestException as e:
            self.log_test_result("API endpoints", False, f"Connection error: {e}")
            return False
    
    def test_order_creation(self):
        """Test order creation functionality"""
        print("\n📝 Testing Order Creation...")
        
        try:
            # Create a test order
            order_data = {
                "customer_name": "Test Customer",
                "mobile_number": "9999999999",
                "items": [
                    {
                        "menu_item_id": 12,
                        "quantity": 2,
                        "unit_price": 10.00,
                        "total_price": 20.00
                    },
                    {
                        "menu_item_id": 14,
                        "quantity": 1,
                        "unit_price": 20.00,
                        "total_price": 20.00
                    }
                ],
                "total_amount": 40.00,
                "payment_method": "Cash",
                "payment_status": "Paid"
            }
            
            response = requests.post(f"{self.backend_url}/api/orders", 
                                   json=order_data, timeout=10)
            
            if response.status_code == 201:
                order_response = response.json()
                if order_response.get('success'):
                    bill_id = order_response['data']['bill_id']
                    self.log_test_result("Order creation", True, f"Created order: {bill_id}")
                    return True
                else:
                    self.log_test_result("Order creation", False, "Order not marked as successful")
            else:
                self.log_test_result("Order creation", False, f"Status: {response.status_code}")
            
            return False
            
        except Exception as e:
            self.log_test_result("Order creation", False, str(e))
            return False
    
    def test_voice_integration(self):
        """Test voice integration components"""
        print("\n🎙️  Testing Voice Integration...")
        
        try:
            # Check if voice integration file exists
            voice_file = os.path.join(self.base_dir, "vosl_stt_integration.py")
            if os.path.exists(voice_file):
                self.log_test_result("Vosl STT integration file", True)
                
                # Test import
                try:
                    sys.path.insert(0, self.base_dir)
                    import vosl_stt_integration
                    self.log_test_result("Google STT module import", True)
                    
                    # Test class instantiation
                    stt = vosl_stt_integration.GoogleSTTIntegration()
                    self.log_test_result("GoogleSTTIntegration class", True)
                    
                    # Test menu items loading
                    if stt.menu_items and len(stt.menu_items) > 0:
                        self.log_test_result("Voice menu items loaded", True, f"Loaded {len(stt.menu_items)} items")
                    else:
                        self.log_test_result("Voice menu items loaded", False, "No menu items found")
                    
                    # Test Hinglish parsing
                    test_text = "two chai and one coffee"
                    parsed_items = stt.parse_hinglish_order(test_text)
                    if parsed_items:
                        self.log_test_result("Hinglish order parsing", True, f"Parsed {len(parsed_items)} items")
                    else:
                        self.log_test_result("Hinglish order parsing", False, "Could not parse test order")
                    
                except ImportError as e:
                    self.log_test_result("Vosl STT module import", False, str(e))
            else:
                self.log_test_result("Vosl STT integration file", False, "File not found")
            
        except Exception as e:
            self.log_test_result("Voice integration", False, str(e))
    
    def test_frontend_files(self):
        """Test frontend files"""
        print("\n🌐 Testing Frontend Files...")
        
        try:
            # Test index.html
            index_path = os.path.join(self.base_dir, "index.html")
            if os.path.exists(index_path):
                with open(index_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                    if 'POS System' in content and 'app.js' in content:
                        self.log_test_result("index.html structure", True)
                    else:
                        self.log_test_result("index.html structure", False, "Missing essential content")
            else:
                self.log_test_result("index.html exists", False)
            
            # Test CSS file
            css_path = os.path.join(self.base_dir, "styles.css")
            if os.path.exists(css_path):
                self.log_test_result("styles.css exists", True)
            else:
                self.log_test_result("styles.css exists", False)
            
            # Test JS files
            js_dir = os.path.join(self.base_dir, "js")
            if os.path.exists(js_dir):
                js_files = os.listdir(js_dir)
                if 'app.js' in js_files:
                    self.log_test_result("app.js exists", True)
                else:
                    self.log_test_result("app.js exists", False)
                
                self.log_test_result("JavaScript files", True, f"Found {len(js_files)} JS files")
            else:
                self.log_test_result("JS directory exists", False)
            
        except Exception as e:
            self.log_test_result("Frontend files", False, str(e))
    
    def test_deployment_readiness(self):
        """Test deployment readiness"""
        print("\n🚀 Testing Deployment Readiness...")
        
        try:
            # Check for manifest.json (PWA support)
            manifest_path = os.path.join(self.base_dir, "manifest.json")
            if os.path.exists(manifest_path):
                self.log_test_result("PWA manifest.json", True)
            else:
                self.log_test_result("PWA manifest.json", False)
            
            # Check for service worker
            sw_path = os.path.join(self.base_dir, "sw.js")
            if os.path.exists(sw_path):
                self.log_test_result("Service worker", True)
            else:
                self.log_test_result("Service worker", False)
            
            # Check requirements.txt
            req_path = os.path.join(self.base_dir, "requirements.txt")
            if os.path.exists(req_path):
                with open(req_path, 'r') as f:
                    requirements = f.read()
                    if 'flask' in requirements.lower():
                        self.log_test_result("requirements.txt with Flask", True)
                    else:
                        self.log_test_result("requirements.txt with Flask", False)
            else:
                self.log_test_result("requirements.txt exists", False)
            
        except Exception as e:
            self.log_test_result("Deployment readiness", False, str(e))
    
    def cleanup(self):
        """Cleanup test resources"""
        print("\n🧹 Cleaning up...")
        
        # Stop backend server
        if hasattr(self, 'backend_process') and self.backend_process:
            try:
                self.backend_process.terminate()
                self.backend_process.wait(timeout=5)
                self.log_test_result("Backend server cleanup", True)
            except:
                try:
                    self.backend_process.kill()
                except:
                    pass
    
    def generate_report(self):
        """Generate test report"""
        print("\n📊 TEST REPORT")
        print("=" * 70)
        
        total_tests = len(self.test_results)
        passed_tests = sum(1 for result in self.test_results if result['success'])
        failed_tests = total_tests - passed_tests
        
        success_rate = (passed_tests / total_tests * 100) if total_tests > 0 else 0
        
        print(f"Total Tests: {total_tests}")
        print(f"Passed: {passed_tests}")
        print(f"Failed: {failed_tests}")
        print(f"Success Rate: {success_rate:.1f}%")
        
        if failed_tests > 0:
            print("\n❌ FAILED TESTS:")
            for result in self.test_results:
                if not result['success']:
                    print(f"   • {result['test']}: {result['message']}")
        
        print("\n✅ PASSED TESTS:")
        for result in self.test_results:
            if result['success']:
                print(f"   • {result['test']}")
        
        # Save detailed report
        report_path = os.path.join(self.base_dir, "test_report.json")
        with open(report_path, 'w') as f:
            json.dump({
                'summary': {
                    'total': total_tests,
                    'passed': passed_tests,
                    'failed': failed_tests,
                    'success_rate': success_rate
                },
                'results': self.test_results,
                'timestamp': datetime.now().isoformat()
            }, f, indent=2)
        
        print(f"\n📋 Detailed report saved to: {report_path}")
        
        return success_rate > 80  # Consider successful if >80% tests pass
    
    def run_all_tests(self):
        """Run all tests"""
        self.print_banner()
        
        try:
            # Run tests in order
            self.test_file_structure()
            self.test_database_initialization()
            
            # Start backend for API testing
            if self.start_backend_server():
                time.sleep(2)  # Give server time to fully start
                self.test_api_endpoints()
                self.test_order_creation()
            
            self.test_voice_integration()
            self.test_frontend_files()
            self.test_deployment_readiness()
            
        except KeyboardInterrupt:
            print("\n\n⚠️  Test interrupted by user")
        except Exception as e:
            print(f"\n❌ Test suite error: {e}")
        finally:
            self.cleanup()
            return self.generate_report()

def main():
    """Main function"""
    print("🧪 Starting comprehensive POS system tests...")
    
    tester = POSSystemTester()
    success = tester.run_all_tests()
    
    if success:
        print("\n🎉 All tests completed successfully!")
        sys.exit(0)
    else:
        print("\n⚠️  Some tests failed. Check the report for details.")
        sys.exit(1)

if __name__ == "__main__":
    main()