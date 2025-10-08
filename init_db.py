#!/usr/bin/env python3
"""
SQLite Database Initialization for Vriddhi POS System
Creates all necessary tables and initial data
"""

import sqlite3
import os
import json
from datetime import datetime
import logging

# Set up logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class DatabaseInitializer:
    def __init__(self, db_path='vriddhi_pos.db'):
        """Initialize database connection"""
        self.db_path = db_path
        self.connection = None
    
    def connect(self):
        """Create database connection"""
        try:
            self.connection = sqlite3.connect(self.db_path)
            self.connection.row_factory = sqlite3.Row  # Enable dict-like access
            logger.info(f"Connected to SQLite database: {self.db_path}")
            return self.connection
        except Exception as e:
            logger.error(f"Failed to connect to database: {e}")
            raise
    
    def create_tables(self):
        """Create all necessary tables"""
        cursor = self.connection.cursor()
        
        # Enable foreign keys
        cursor.execute("PRAGMA foreign_keys = ON")
        
        # Menu Items Table (Enhanced for Admin Panel)
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS menu_items (
            id INTEGER PRIMARY KEY,
            code INTEGER UNIQUE NOT NULL,
            name TEXT NOT NULL,
            price DECIMAL(10,2) NOT NULL,
            cost_price DECIMAL(10,2) DEFAULT 0,
            margin DECIMAL(5,2) DEFAULT 0,
            category TEXT NOT NULL DEFAULT 'food',
            unit TEXT DEFAULT 'piece',
            stock INTEGER DEFAULT 0,
            min_stock INTEGER DEFAULT 0,
            description TEXT,
            tags TEXT,
            is_available BOOLEAN DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """)
        
        # Customers Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS customers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            mobile_number TEXT UNIQUE,
            email TEXT,
            address TEXT,
            balance_limit DECIMAL(10,2) DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """)
        
        # Customer Balance Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS customer_balances (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_id INTEGER NOT NULL,
            pending_amount DECIMAL(10,2) DEFAULT 0,
            total_credit_limit DECIMAL(10,2) DEFAULT 5000,
            last_payment_date TIMESTAMP,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE
        )
        """)
        
        # Orders Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            bill_id TEXT UNIQUE NOT NULL,
            customer_id INTEGER NOT NULL,
            customer_name TEXT NOT NULL,
            total_amount DECIMAL(10,2) NOT NULL,
            payment_method TEXT NOT NULL CHECK (payment_method IN ('Cash', 'UPI', 'Balance')),
            payment_status TEXT NOT NULL CHECK (payment_status IN ('Paid', 'Pending')),
            notes TEXT,
            order_type TEXT DEFAULT 'manual' CHECK (order_type IN ('manual', 'voice')),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (customer_id) REFERENCES customers (id)
        )
        """)
        
        # Order Items Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            menu_item_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            unit_price DECIMAL(10,2) NOT NULL,
            total_price DECIMAL(10,2) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
            FOREIGN KEY (menu_item_id) REFERENCES menu_items (id)
        )
        """)
        
        # Payments Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            customer_id INTEGER NOT NULL,
            amount DECIMAL(10,2) NOT NULL,
            payment_method TEXT NOT NULL,
            transaction_id TEXT,
            payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            notes TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (order_id) REFERENCES orders (id),
            FOREIGN KEY (customer_id) REFERENCES customers (id)
        )
        """)
        
        # Voice Recognition Logs Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS voice_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT,
            spoken_text TEXT,
            recognized_items JSON,
            confidence_score DECIMAL(3,2),
            processing_time DECIMAL(5,3),
            success BOOLEAN DEFAULT 0,
            error_message TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """)
        
        # System Settings Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS settings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            setting_key TEXT UNIQUE NOT NULL,
            setting_value TEXT NOT NULL,
            description TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """)
        
        # Activity Logs Table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS activity_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_session TEXT,
            activity_type TEXT NOT NULL,
            description TEXT NOT NULL,
            details JSON,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """)
        
        # Create indexes for better performance
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_customers_mobile ON customers(mobile_number)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_orders_bill_id ON orders(bill_id)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_orders_date ON orders(created_at)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_payments_customer ON payments(customer_id)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_voice_logs_session ON voice_logs(session_id)")
        
        self.connection.commit()
        logger.info("All tables created successfully")
    
    def insert_menu_items(self):
        """Insert all menu items from the original system"""
        menu_items = [
            # Food Items
            (1, "Muttur Rice", 60.00, "food"),
            (2, "Veg Rice", 55.00, "food"),
            (3, "Lemon Rice", 50.00, "food"),
            (4, "Corn Rice", 65.00, "food"),
            (5, "Veg Fried Rice", 70.00, "food"),
            (6, "Schezwan Rice", 75.00, "food"),
            (7, "Paneer Rice", 80.00, "food"),
            (8, "Paratha With Dal", 45.00, "food"),
            (9, "Aloo Paratha", 40.00, "food"),
            (10, "Masala Paratha", 45.00, "food"),
            (11, "Paneer Paratha", 55.00, "food"),
            (12, "Chai", 10.00, "food"),
            (13, "Lemon Tea", 12.00, "food"),
            (14, "Hot Coffee", 20.00, "food"),
            (15, "Gud Coffee", 20.00, "food"),
            (16, "Cold Coffee", 80.00, "food"),
            (17, "Rajma Chawal", 65.00, "food"),
            (18, "Chole Chawal", 60.00, "food"),
            (19, "Dal Lapeta", 50.00, "food"),
            (20, "Poha", 30.00, "food"),
            (21, "Half Poha", 20.00, "food"),
            (22, "Rosted Bhel", 25.00, "food"),
            (23, "Sim Sim Ball", 20.00, "food"),
            (24, "Pav Bhaji", 50.00, "food"),
            (25, "Veg Manchurian", 70.00, "food"),
            (26, "Veg Soya Chilli", 65.00, "food"),
            (27, "Gobhi Chilli", 60.00, "food"),
            (28, "Chana Roast", 40.00, "food"),
            (29, "Paneer Pav Bhaji", 75.00, "food"),
            (30, "Veg Paneer Chilli", 80.00, "food"),
            (31, "Mashroom Chilli", 70.00, "food"),
            (32, "Plain Maggie", 25.00, "food"),
            (33, "Veg Maggie", 35.00, "food"),
            (34, "Cheeze Maggie", 45.00, "food"),
            (35, "Masala Maggie", 40.00, "food"),
            
            # Cigarettes
            (50, "Black Filter", 20.00, "cigarettes"),
            (51, "Advance Compact", 20.00, "cigarettes"),
            (52, "Advance", 20.00, "cigarettes"),
            (53, "Mild", 20.00, "cigarettes"),
            (54, "M. RED", 20.00, "cigarettes"),
            (55, "Regular", 20.00, "cigarettes"),
            (56, "Classic Connect", 20.00, "cigarettes"),
            (57, "Classic Ice Burst", 20.00, "cigarettes"),
            (58, "Shift", 20.00, "cigarettes"),
            (59, "Gold Chotie", 25.00, "cigarettes"),
            (60, "Gold Badi", 30.00, "cigarettes"),
            (61, "Flake", 25.00, "cigarettes"),
            (62, "CloveMix", 25.00, "cigarettes"),
            (63, "Indie Mint", 25.00, "cigarettes"),
            (64, "Gold Light", 25.00, "cigarettes"),
            (65, "Liberty", 25.00, "cigarettes"),
        ]
        
        cursor = self.connection.cursor()
        
        # Clear existing menu items
        cursor.execute("DELETE FROM menu_items")
        
        # Insert menu items
        cursor.executemany("""
            INSERT INTO menu_items (id, code, name, price, category, unit, stock, min_stock, is_available) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, [(item[0], item[0], item[1], item[2], item[3], 'piece', 100, 10, 1) for item in menu_items])
        
        self.connection.commit()
        logger.info(f"Inserted {len(menu_items)} menu items")
    
    def insert_default_settings(self):
        """Insert default system settings"""
        settings = [
            ('shop_name', 'Vriddhi POS', 'Name of the shop'),
            ('shop_address', 'Vriddhi Business Solutions 2025', 'Shop address'),
            ('currency_symbol', '₹', 'Currency symbol'),
            ('tax_rate', '0.00', 'Tax rate percentage'),
            ('voice_recognition_enabled', 'true', 'Enable voice recognition'),
            ('voice_language', 'en-IN', 'Voice recognition language'),
            ('voice_confidence_threshold', '0.7', 'Voice recognition confidence threshold'),
            ('auto_save_interval', '30', 'Auto save interval in seconds'),
            ('receipt_footer', 'Thank you for your business!', 'Receipt footer message'),
            ('max_balance_limit', '5000.00', 'Maximum customer balance limit'),
        ]
        
        cursor = self.connection.cursor()
        
        # Clear existing settings
        cursor.execute("DELETE FROM settings")
        
        # Insert settings
        cursor.executemany("""
            INSERT INTO settings (setting_key, setting_value, description) 
            VALUES (?, ?, ?)
        """, settings)
        
        self.connection.commit()
        logger.info(f"Inserted {len(settings)} default settings")
    
    def create_triggers(self):
        """Create database triggers for automatic updates"""
        cursor = self.connection.cursor()
        
        # Trigger to update customer balance on order creation
        cursor.execute("""
        CREATE TRIGGER IF NOT EXISTS update_customer_balance_on_order
        AFTER INSERT ON orders
        WHEN NEW.payment_status = 'Pending'
        BEGIN
            INSERT OR IGNORE INTO customer_balances (customer_id, pending_amount)
            VALUES (NEW.customer_id, 0);
            
            UPDATE customer_balances 
            SET pending_amount = pending_amount + NEW.total_amount,
                updated_at = CURRENT_TIMESTAMP
            WHERE customer_id = NEW.customer_id;
        END;
        """)
        
        # Trigger to update customer balance on payment status change
        cursor.execute("""
        CREATE TRIGGER IF NOT EXISTS update_balance_on_payment_status_change
        AFTER UPDATE OF payment_status ON orders
        FOR EACH ROW
        WHEN OLD.payment_status != NEW.payment_status
        BEGIN
            UPDATE customer_balances 
            SET pending_amount = CASE 
                WHEN NEW.payment_status = 'Paid' AND OLD.payment_status = 'Pending' THEN 
                    pending_amount - NEW.total_amount
                WHEN NEW.payment_status = 'Pending' AND OLD.payment_status = 'Paid' THEN 
                    pending_amount + NEW.total_amount
                ELSE pending_amount
            END,
            updated_at = CURRENT_TIMESTAMP
            WHERE customer_id = NEW.customer_id;
        END;
        """)
        
        # Trigger to create balance entry for new customers
        cursor.execute("""
        CREATE TRIGGER IF NOT EXISTS create_customer_balance_on_insert
        AFTER INSERT ON customers
        FOR EACH ROW
        BEGIN
            INSERT INTO customer_balances (customer_id, pending_amount, total_credit_limit)
            VALUES (NEW.id, 0.00, COALESCE(NEW.balance_limit, 5000.00));
        END;
        """)
        
        # Trigger to update timestamps
        cursor.execute("""
        CREATE TRIGGER IF NOT EXISTS update_timestamp_customers
        AFTER UPDATE ON customers
        FOR EACH ROW
        BEGIN
            UPDATE customers SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
        END;
        """)
        
        cursor.execute("""
        CREATE TRIGGER IF NOT EXISTS update_timestamp_orders
        AFTER UPDATE ON orders
        FOR EACH ROW
        BEGIN
            UPDATE orders SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
        END;
        """)
        
        self.connection.commit()
        logger.info("Database triggers created successfully")
    
    def initialize_database(self):
        """Initialize the complete database"""
        try:
            self.connect()
            logger.info("Starting database initialization...")
            
            self.create_tables()
            self.create_triggers()
            self.insert_menu_items()
            self.insert_default_settings()
            
            # Create a test customer
            cursor = self.connection.cursor()
            cursor.execute("""
                INSERT OR IGNORE INTO customers (name, mobile_number) 
                VALUES ('Test Customer', '9999999999')
            """)
            self.connection.commit()
            
            logger.info("Database initialization completed successfully!")
            return True
            
        except Exception as e:
            logger.error(f"Database initialization failed: {e}")
            if self.connection:
                self.connection.rollback()
            return False
        finally:
            if self.connection:
                self.connection.close()
    
    def get_database_stats(self):
        """Get database statistics"""
        try:
            self.connect()
            cursor = self.connection.cursor()
            
            stats = {}
            
            # Count records in each table
            tables = ['menu_items', 'customers', 'orders', 'order_items', 'payments', 'voice_logs']
            for table in tables:
                cursor.execute(f"SELECT COUNT(*) FROM {table}")
                stats[table] = cursor.fetchone()[0]
            
            return stats
            
        except Exception as e:
            logger.error(f"Failed to get database stats: {e}")
            return {}
        finally:
            if self.connection:
                self.connection.close()

def main():
    """Main function to initialize database"""
    print("Initializing Vriddhi POS Database...")
    
    # Create backend directory if it doesn't exist
    os.makedirs('../../backend/database', exist_ok=True)
    
    # Initialize database
    db_init = DatabaseInitializer('vriddhi_pos.db')
    
    if db_init.initialize_database():
        print("Database initialized successfully!")
        
        # Show stats
        stats = db_init.get_database_stats()
        print("\nDatabase Statistics:")
        for table, count in stats.items():
            print(f"   {table}: {count} records")
        
        print(f"\nDatabase location: {os.path.abspath('vriddhi_pos.db')}")
    else:
        print("Database initialization failed!")

if __name__ == "__main__":
    main()