#!/usr/bin/env python3
"""
Automatic Balance Reset Script for Vriddhi POS
Runs as a scheduled task to reset customer balances after 24 hours
"""

import os
import sys
import requests
import time
import logging
from datetime import datetime, timedelta
import json
import schedule

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('auto_balance_reset.log'),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)

class AutoBalanceReset:
    def __init__(self, api_base_url='http://localhost:5000'):
        self.api_base_url = api_base_url
        self.reset_endpoint = f"{api_base_url}/api/system/auto-balance-reset"
        self.health_endpoint = f"{api_base_url}/api/health"
        
    def check_server_health(self):
        """Check if the POS server is running"""
        try:
            response = requests.get(self.health_endpoint, timeout=10)
            if response.status_code == 200:
                data = response.json()
                return data.get('success', False)
            return False
        except Exception as e:
            logger.error(f"Server health check failed: {e}")
            return False
    
    def perform_auto_reset(self):
        """Perform automatic balance reset"""
        logger.info("Starting automatic balance reset check...")
        
        # Check server health first
        if not self.check_server_health():
            logger.error("POS server is not available. Skipping auto reset.")
            return False
        
        try:
            response = requests.post(
                self.reset_endpoint,
                headers={'Content-Type': 'application/json'},
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                
                if data.get('success'):
                    reset_count = data.get('reset_count', 0)
                    total_amount = data.get('total_amount_reset', 0)
                    
                    if reset_count > 0:
                        logger.info(f"Auto balance reset completed: {reset_count} customers, ₹{total_amount} total")
                        
                        # Log details for each customer
                        for detail in data.get('reset_details', []):
                            logger.info(f"  - {detail['customer_name']}: ₹{detail['reset_amount']}")
                        
                        return True
                    else:
                        logger.info("No balances older than 24 hours found to reset")
                        return True
                else:
                    logger.error(f"Auto reset failed: {data.get('error', 'Unknown error')}")
                    return False
            else:
                logger.error(f"HTTP error {response.status_code}: {response.text}")
                return False
                
        except requests.exceptions.Timeout:
            logger.error("Auto reset request timed out")
            return False
        except requests.exceptions.ConnectionError:
            logger.error("Could not connect to POS server for auto reset")
            return False
        except Exception as e:
            logger.error(f"Auto reset failed with exception: {e}")
            return False
    
    def run_scheduled_reset(self):
        """Run the scheduled reset job"""
        logger.info("=" * 50)
        logger.info("VRIDDHI POS AUTO BALANCE RESET - SCHEDULED RUN")
        logger.info("=" * 50)
        
        success = self.perform_auto_reset()
        
        if success:
            logger.info("Auto balance reset completed successfully")
        else:
            logger.error("Auto balance reset failed - check logs for details")
        
        logger.info("=" * 50)
        return success

def main():
    """Main function to set up scheduled auto reset"""
    print("🔄 Vriddhi POS Auto Balance Reset Scheduler")
    print("=" * 50)
    
    # Initialize auto reset handler
    auto_reset = AutoBalanceReset()
    
    # Test server connection
    print("Testing server connection...")
    if auto_reset.check_server_health():
        print("✅ POS server is running")
    else:
        print("⚠️  POS server not available - will retry when scheduled")
    
    # Schedule the reset to run every hour
    # (It will only reset balances older than 24 hours)
    schedule.every().hour.do(auto_reset.run_scheduled_reset)
    
    # Also schedule a daily summary at midnight
    schedule.every().day.at("00:00").do(auto_reset.run_scheduled_reset)
    
    print("\n📅 Scheduled Tasks:")
    print("• Every hour: Check for balances older than 24 hours")
    print("• Daily at midnight: Full balance reset check")
    print("\n🔄 Auto balance reset scheduler is now running...")
    print("Press Ctrl+C to stop")
    
    # Keep the scheduler running
    try:
        while True:
            schedule.run_pending()
            time.sleep(60)  # Check every minute
            
    except KeyboardInterrupt:
        print("\n\n🛑 Auto balance reset scheduler stopped")
        logger.info("Auto balance reset scheduler stopped by user")

def run_once():
    """Run auto reset once (for testing)"""
    print("🔄 Running auto balance reset once...")
    auto_reset = AutoBalanceReset()
    return auto_reset.run_scheduled_reset()

if __name__ == "__main__":
    # Check command line arguments
    if len(sys.argv) > 1 and sys.argv[1] == "--once":
        # Run once for testing
        success = run_once()
        sys.exit(0 if success else 1)
    else:
        # Run the scheduler
        main()