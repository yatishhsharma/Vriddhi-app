#!/usr/bin/env python3
"""
Vriddhi POS Flask Backend API
Provides REST API endpoints for the POS system with SQLite database
"""

import os
import sys
import sqlite3
import json
import uuid
import logging
from datetime import datetime, timedelta
from decimal import Decimal
import traceback

# Flask and extensions
from flask import Flask, request, jsonify, g
from flask_cors import CORS
from werkzeug.exceptions import BadRequest, NotFound, InternalServerError

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('pos_api.log'),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
app.config['SECRET_KEY'] = 'vriddhi-pos-2025-secret-key'
app.config['DATABASE'] = os.path.join(os.path.dirname(__file__), 'database', 'vriddhi_pos.db')

# Enable CORS for frontend integration
CORS(app, origins=['http://localhost:*', 'http://127.0.0.1:*'])

class DatabaseManager:
    """Database connection and query management"""
    
    def __init__(self, db_path):
        self.db_path = db_path
    
    def get_connection(self):
        """Get database connection with row factory"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON")
        return conn
    
    def execute_query(self, query, params=None, fetch_one=False, fetch_all=False):
        """Execute query with proper error handling"""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                if params:
                    cursor.execute(query, params)
                else:
                    cursor.execute(query)
                
                if fetch_one:
                    result = cursor.fetchone()
                    return dict(result) if result else None
                elif fetch_all:
                    return [dict(row) for row in cursor.fetchall()]
                else:
                    conn.commit()
                    return cursor.lastrowid
        except Exception as e:
            logger.error(f"Database query failed: {query} - Error: {e}")
            raise

# Initialize database manager
db_manager = DatabaseManager(app.config['DATABASE'])

def generate_bill_id():
    """Generate unique bill ID"""
    now = datetime.now()
    date_str = now.strftime('%Y%m%d')
    time_str = str(int(now.timestamp() * 1000))[-6:]
    return f"SH{date_str}{time_str}"

@app.before_request
def before_request():
    """Pre-request setup"""
    g.request_id = str(uuid.uuid4())[:8]
    logger.info(f"[{g.request_id}] {request.method} {request.path}")

@app.after_request
def after_request(response):
    """Post-request logging"""
    logger.info(f"[{g.request_id}] Response: {response.status_code}")
    return response

@app.errorhandler(Exception)
def handle_error(error):
    """Global error handler"""
    logger.error(f"[{g.request_id}] Error: {error}")
    logger.error(f"[{g.request_id}] Traceback: {traceback.format_exc()}")
    
    if isinstance(error, BadRequest):
        return jsonify({'error': 'Bad request', 'message': str(error)}), 400
    elif isinstance(error, NotFound):
        return jsonify({'error': 'Not found', 'message': str(error)}), 404
    else:
        return jsonify({'error': 'Internal server error', 'message': 'An unexpected error occurred'}), 500

# ===== MENU ENDPOINTS =====

@app.route('/api/menu', methods=['GET'])
def get_menu():
    """Get all menu items"""
    try:
        category = request.args.get('category')
        
        query = "SELECT * FROM menu_items WHERE is_available = 1"
        params = []
        
        if category:
            query += " AND category = ?"
            params.append(category)
        
        query += " ORDER BY category, id"
        
        menu_items = db_manager.execute_query(query, params, fetch_all=True)
        
        return jsonify({
            'success': True,
            'data': menu_items,
            'count': len(menu_items)
        })
        
    except Exception as e:
        logger.error(f"Failed to fetch menu: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/menu/<int:item_id>', methods=['GET'])
def get_menu_item(item_id):
    """Get specific menu item"""
    try:
        query = "SELECT * FROM menu_items WHERE id = ? AND is_available = 1"
        item = db_manager.execute_query(query, [item_id], fetch_one=True)
        
        if not item:
            return jsonify({'success': False, 'error': 'Menu item not found'}), 404
        
        return jsonify({
            'success': True,
            'data': item
        })
        
    except Exception as e:
        logger.error(f"Failed to fetch menu item {item_id}: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

# ===== CUSTOMER ENDPOINTS =====

@app.route('/api/customers', methods=['GET'])
def get_customers():
    """Get all customers with optional search"""
    try:
        search = request.args.get('search', '').strip()
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 50))
        offset = (page - 1) * limit
        
        query = """
        SELECT c.*, cb.pending_amount 
        FROM customers c
        LEFT JOIN customer_balances cb ON c.id = cb.customer_id
        """
        params = []
        
        if search:
            query += " WHERE c.name LIKE ? OR c.mobile_number LIKE ?"
            params.extend([f"%{search}%", f"%{search}%"])
        
        query += " ORDER BY c.created_at DESC LIMIT ? OFFSET ?"
        params.extend([limit, offset])
        
        customers = db_manager.execute_query(query, params, fetch_all=True)
        
        # Get total count
        count_query = "SELECT COUNT(*) as count FROM customers"
        if search:
            count_query += " WHERE name LIKE ? OR mobile_number LIKE ?"
            count_params = [f"%{search}%", f"%{search}%"]
        else:
            count_params = []
        
        count_result = db_manager.execute_query(count_query, count_params, fetch_one=True)
        total_count = count_result.get('count', 0) if count_result else 0
        
        return jsonify({
            'success': True,
            'data': customers,
            'pagination': {
                'page': page,
                'limit': limit,
                'total': total_count,
                'pages': (total_count + limit - 1) // limit
            }
        })
        
    except Exception as e:
        logger.error(f"Failed to fetch customers: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/customers', methods=['POST'])
def create_customer():
    """Create new customer"""
    try:
        data = request.get_json()
        
        if not data or not data.get('name'):
            return jsonify({'success': False, 'error': 'Customer name is required'}), 400
        
        query = """
        INSERT INTO customers (name, mobile_number, email, address, balance_limit)
        VALUES (?, ?, ?, ?, ?)
        """
        params = [
            data['name'],
            data.get('mobile_number'),
            data.get('email'),
            data.get('address'),
            data.get('balance_limit', 5000.00)
        ]
        
        customer_id = db_manager.execute_query(query, params)
        
        # Ensure customer balance entry exists (trigger should handle this but let's be safe)
        balance_check = db_manager.execute_query(
            "SELECT id FROM customer_balances WHERE customer_id = ?",
            [customer_id], fetch_one=True
        )
        if not balance_check:
            db_manager.execute_query(
                "INSERT INTO customer_balances (customer_id, pending_amount, total_credit_limit) VALUES (?, 0.00, ?)",
                [customer_id, data.get('balance_limit', 5000.00)]
            )
        
        # Get the created customer
        customer = db_manager.execute_query(
            "SELECT * FROM customers WHERE id = ?", 
            [customer_id], 
            fetch_one=True
        )
        
        logger.info(f"Created customer: {customer['name']} (ID: {customer_id})")
        
        return jsonify({
            'success': True,
            'data': customer,
            'message': 'Customer created successfully'
        }), 201
        
    except sqlite3.IntegrityError as e:
        if 'mobile_number' in str(e):
            return jsonify({'success': False, 'error': 'Mobile number already exists'}), 400
        return jsonify({'success': False, 'error': 'Data integrity error'}), 400
    except Exception as e:
        logger.error(f"Failed to create customer: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/customers/<int:customer_id>/balance', methods=['GET'])
def get_customer_balance(customer_id):
    """Get customer balance information"""
    try:
        query = """
        SELECT c.name, c.mobile_number, 
               COALESCE(cb.pending_amount, 0) as pending_amount,
               cb.total_credit_limit,
               cb.last_payment_date,
               COUNT(o.id) as total_orders,
               SUM(CASE WHEN o.payment_status = 'Pending' THEN o.total_amount ELSE 0 END) as pending_orders_amount
        FROM customers c
        LEFT JOIN customer_balances cb ON c.id = cb.customer_id
        LEFT JOIN orders o ON c.id = o.customer_id
        WHERE c.id = ?
        GROUP BY c.id
        """
        
        balance_info = db_manager.execute_query(query, [customer_id], fetch_one=True)
        
        if not balance_info:
            return jsonify({'success': False, 'error': 'Customer not found'}), 404
        
        return jsonify({
            'success': True,
            'data': balance_info
        })
        
    except Exception as e:
        logger.error(f"Failed to get customer balance for {customer_id}: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

# ===== ORDER ENDPOINTS =====

@app.route('/api/orders', methods=['POST'])
def create_order():
    """Create new order"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['customer_name', 'items', 'total_amount', 'payment_method', 'payment_status']
        for field in required_fields:
            if field not in data:
                return jsonify({'success': False, 'error': f'{field} is required'}), 400
        
        if not data['items']:
            return jsonify({'success': False, 'error': 'Order must have at least one item'}), 400
        
        # Get or create customer
        customer_query = "SELECT id FROM customers WHERE name = ?"
        customer = db_manager.execute_query(customer_query, [data['customer_name']], fetch_one=True)
        
        if not customer:
            # Create new customer with mobile number
            mobile = data.get('mobile_number')
            if mobile:
                # Check if customer exists by mobile number
                existing_customer = db_manager.execute_query(
                    "SELECT id FROM customers WHERE mobile_number = ?", 
                    [mobile], fetch_one=True
                )
                if existing_customer:
                    customer_id = existing_customer['id']
                else:
                    customer_id = db_manager.execute_query(
                        "INSERT INTO customers (name, mobile_number, balance_limit) VALUES (?, ?, ?)",
                        [data['customer_name'], mobile, 5000.00]
                    )
            else:
                customer_id = db_manager.execute_query(
                    "INSERT INTO customers (name, balance_limit) VALUES (?, ?)",
                    [data['customer_name'], 5000.00]
                )
        else:
            customer_id = customer['id']
        
        # Generate bill ID
        bill_id = generate_bill_id()
        
        # Create order
        order_query = """
        INSERT INTO orders (bill_id, customer_id, customer_name, total_amount, 
                           payment_method, payment_status, notes, order_type)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """
        order_params = [
            bill_id,
            customer_id,
            data['customer_name'],
            data['total_amount'],
            data['payment_method'],
            data['payment_status'],
            data.get('notes'),
            data.get('order_type', 'manual')
        ]
        
        order_id = db_manager.execute_query(order_query, order_params)
        
        # Add order items
        item_query = """
        INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, total_price)
        VALUES (?, ?, ?, ?, ?)
        """
        
        for item in data['items']:
            item_params = [
                order_id,
                item['menu_item_id'],
                item['quantity'],
                item['unit_price'],
                item['total_price']
            ]
            db_manager.execute_query(item_query, item_params)
        
        # Get complete order details
        order = get_order_details(order_id)
        
        logger.info(f"Created order: {bill_id} for {data['customer_name']} - ₹{data['total_amount']}")
        
        return jsonify({
            'success': True,
            'data': order,
            'message': f'Order created successfully. Bill ID: {bill_id}'
        }), 201
        
    except Exception as e:
        logger.error(f"Failed to create order: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

def get_order_details(order_id):
    """Get complete order details with items"""
    order_query = """
    SELECT o.*, c.mobile_number
    FROM orders o
    LEFT JOIN customers c ON o.customer_id = c.id
    WHERE o.id = ?
    """
    
    order = db_manager.execute_query(order_query, [order_id], fetch_one=True)
    
    if order:
        # Get order items
        items_query = """
        SELECT oi.*, mi.name as item_name
        FROM order_items oi
        JOIN menu_items mi ON oi.menu_item_id = mi.id
        WHERE oi.order_id = ?
        """
        items = db_manager.execute_query(items_query, [order_id], fetch_all=True)
        order['items'] = items
    
    return order

@app.route('/api/orders', methods=['GET'])
def get_orders():
    """Get orders with filtering and pagination"""
    try:
        # Query parameters
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 20))
        offset = (page - 1) * limit
        
        customer_name = request.args.get('customer_name')
        payment_status = request.args.get('payment_status')
        date_from = request.args.get('date_from')
        date_to = request.args.get('date_to')
        
        # Build query
        query = """
        SELECT o.*, c.mobile_number
        FROM orders o
        LEFT JOIN customers c ON o.customer_id = c.id
        WHERE 1=1
        """
        params = []
        
        if customer_name:
            query += " AND o.customer_name LIKE ?"
            params.append(f"%{customer_name}%")
        
        if payment_status:
            query += " AND o.payment_status = ?"
            params.append(payment_status)
        
        if date_from:
            query += " AND DATE(o.created_at) >= ?"
            params.append(date_from)
        
        if date_to:
            query += " AND DATE(o.created_at) <= ?"
            params.append(date_to)
        
        query += " ORDER BY o.created_at DESC LIMIT ? OFFSET ?"
        params.extend([limit, offset])
        
        orders = db_manager.execute_query(query, params, fetch_all=True)
        
        # Get total count
        count_query = query.replace("SELECT o.*, c.mobile_number", "SELECT COUNT(*) as count")
        count_query = count_query.split(" ORDER BY")[0]
        count_result = db_manager.execute_query(count_query, params[:-2], fetch_one=True)
        total_count = count_result.get('count', 0) if count_result else 0
        
        return jsonify({
            'success': True,
            'data': orders,
            'pagination': {
                'page': page,
                'limit': limit,
                'total': total_count,
                'pages': (total_count + limit - 1) // limit
            }
        })
        
    except Exception as e:
        logger.error(f"Failed to fetch orders: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/orders/<bill_id>', methods=['GET'])
def get_order_by_bill_id(bill_id):
    """Get specific order by bill ID"""
    try:
        query = "SELECT id FROM orders WHERE bill_id = ?"
        order = db_manager.execute_query(query, [bill_id], fetch_one=True)
        
        if not order:
            return jsonify({'success': False, 'error': 'Order not found'}), 404
        
        order_details = get_order_details(order['id'])
        
        return jsonify({
            'success': True,
            'data': order_details
        })
        
    except Exception as e:
        logger.error(f"Failed to fetch order {bill_id}: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

# ===== STATISTICS ENDPOINTS =====

@app.route('/api/stats/dashboard', methods=['GET'])
def get_dashboard_stats():
    """Get dashboard statistics"""
    try:
        today = datetime.now().date()
        
        # Today's sales
        today_sales_query = """
        SELECT COALESCE(SUM(total_amount), 0) as today_sales,
               COUNT(*) as today_orders
        FROM orders 
        WHERE DATE(created_at) = ?
        """
        today_stats = db_manager.execute_query(today_sales_query, [today], fetch_one=True)
        
        # Pending amounts
        pending_query = """
        SELECT COALESCE(SUM(pending_amount), 0) as total_pending
        FROM customer_balances
        WHERE pending_amount > 0
        """
        pending_stats = db_manager.execute_query(pending_query, fetch_one=True)
        
        # Total customers
        customers_query = "SELECT COUNT(*) as total_customers FROM customers"
        customer_stats = db_manager.execute_query(customers_query, fetch_one=True)
        
        # Recent activity (last 5 orders)
        recent_orders_query = """
        SELECT bill_id, customer_name, total_amount, payment_status, created_at
        FROM orders
        ORDER BY created_at DESC
        LIMIT 5
        """
        recent_orders = db_manager.execute_query(recent_orders_query, fetch_all=True)
        
        return jsonify({
            'success': True,
            'data': {
                'today_sales': float(today_stats['today_sales']),
                'today_orders': today_stats['today_orders'],
                'pending_amount': float(pending_stats['total_pending']),
                'total_customers': customer_stats['total_customers'],
                'recent_orders': recent_orders
            }
        })
        
    except Exception as e:
        logger.error(f"Failed to fetch dashboard stats: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

# ===== VOICE RECOGNITION ENDPOINTS =====

@app.route('/api/voice/log', methods=['POST'])
def log_voice_recognition():
    """Log voice recognition attempt"""
    try:
        data = request.get_json()
        
        query = """
        INSERT INTO voice_logs (session_id, spoken_text, recognized_items, 
                               confidence_score, processing_time, success, error_message)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """
        params = [
            data.get('session_id'),
            data.get('spoken_text'),
            json.dumps(data.get('recognized_items', [])),
            data.get('confidence_score', 0.0),
            data.get('processing_time', 0.0),
            data.get('success', False),
            data.get('error_message')
        ]
        
        log_id = db_manager.execute_query(query, params)
        
        return jsonify({
            'success': True,
            'data': {'log_id': log_id}
        })
        
    except Exception as e:
        logger.error(f"Failed to log voice recognition: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

# ===== SETTINGS ENDPOINTS =====

@app.route('/api/settings', methods=['GET'])
def get_settings():
    """Get all settings"""
    try:
        settings = db_manager.execute_query(
            "SELECT setting_key, setting_value, description FROM settings ORDER BY setting_key",
            fetch_all=True
        )
        
        # Convert to dictionary format
        settings_dict = {s['setting_key']: {'value': s['setting_value'], 'description': s['description']} for s in settings}
        
        return jsonify({
            'success': True,
            'data': settings_dict
        })
        
    except Exception as e:
        logger.error(f"Failed to fetch settings: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/settings/<setting_key>', methods=['PUT'])
def update_setting(setting_key):
    """Update specific setting"""
    try:
        data = request.get_json()
        
        if 'value' not in data:
            return jsonify({'success': False, 'error': 'Setting value is required'}), 400
        
        query = """
        UPDATE settings 
        SET setting_value = ?, updated_at = CURRENT_TIMESTAMP 
        WHERE setting_key = ?
        """
        
        db_manager.execute_query(query, [data['value'], setting_key])
        
        return jsonify({
            'success': True,
            'message': f'Setting {setting_key} updated successfully'
        })
        
    except Exception as e:
        logger.error(f"Failed to update setting {setting_key}: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

# ===== ADMIN PANEL ENDPOINTS =====

@app.route('/api/admin/products', methods=['GET'])
def get_admin_products():
    """Get all products for admin panel with pagination and filtering"""
    try:
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 50))
        offset = (page - 1) * limit
        
        search = request.args.get('search', '').strip()
        category = request.args.get('category', '').strip()
        status = request.args.get('status', '').strip()
        
        # Build query
        query = "SELECT * FROM menu_items WHERE 1=1"
        params = []
        
        if search:
            query += " AND (name LIKE ? OR description LIKE ? OR code LIKE ?)"
            search_term = f"%{search}%"
            params.extend([search_term, search_term, search_term])
        
        if category:
            query += " AND category = ?"
            params.append(category)
        
        if status:
            if status == 'available':
                query += " AND is_available = 1"
            elif status == 'unavailable':
                query += " AND is_available = 0"
        
        query += " ORDER BY created_at DESC LIMIT ? OFFSET ?"
        params.extend([limit, offset])
        
        products = db_manager.execute_query(query, params, fetch_all=True)
        
        # Get total count
        count_query = query.replace("SELECT *", "SELECT COUNT(*) as count")
        count_query = count_query.split(" ORDER BY")[0]
        count_result = db_manager.execute_query(count_query, params[:-2], fetch_one=True)
        total_count = count_result.get('count', 0) if count_result else 0
        
        return jsonify({
            'success': True,
            'data': products,
            'pagination': {
                'page': page,
                'limit': limit,
                'total': total_count,
                'pages': (total_count + limit - 1) // limit
            }
        })
        
    except Exception as e:
        logger.error(f"Failed to fetch admin products: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/admin/products', methods=['POST'])
def create_admin_product():
    """Create new product"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['name', 'code', 'price', 'category']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'success': False, 'error': f'{field} is required'}), 400
        
        # Check if code already exists
        existing = db_manager.execute_query(
            "SELECT id FROM menu_items WHERE code = ?", 
            [data['code']], 
            fetch_one=True
        )
        if existing:
            return jsonify({'success': False, 'error': 'Product code already exists'}), 400
        
        # Insert product
        query = """
        INSERT INTO menu_items (code, name, price, cost_price, margin, category, unit, 
                              stock, min_stock, description, tags, is_available)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """
        params = [
            data['code'],
            data['name'],
            data['price'],
            data.get('cost_price', 0),
            data.get('margin', 0),
            data['category'],
            data.get('unit', 'piece'),
            data.get('stock', 0),
            data.get('min_stock', 0),
            data.get('description', ''),
            data.get('tags', ''),
            data.get('is_available', 1)
        ]
        
        product_id = db_manager.execute_query(query, params)
        
        # Get created product
        product = db_manager.execute_query(
            "SELECT * FROM menu_items WHERE id = ?", 
            [product_id], 
            fetch_one=True
        )
        
        logger.info(f"Created product: {product['name']} (ID: {product_id})")
        
        return jsonify({
            'success': True,
            'data': product,
            'message': 'Product created successfully'
        }), 201
        
    except Exception as e:
        logger.error(f"Failed to create product: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/admin/products/<int:product_id>', methods=['GET'])
def get_admin_product(product_id):
    """Get specific product for admin panel"""
    try:
        product = db_manager.execute_query(
            "SELECT * FROM menu_items WHERE id = ?", 
            [product_id], 
            fetch_one=True
        )
        
        if not product:
            return jsonify({'success': False, 'error': 'Product not found'}), 404
        
        return jsonify({
            'success': True,
            'data': product
        })
        
    except Exception as e:
        logger.error(f"Failed to fetch product {product_id}: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/admin/products/<int:product_id>', methods=['PUT'])
def update_admin_product(product_id):
    """Update product"""
    try:
        data = request.get_json()
        
        # Check if product exists
        existing = db_manager.execute_query(
            "SELECT id FROM menu_items WHERE id = ?", 
            [product_id], 
            fetch_one=True
        )
        if not existing:
            return jsonify({'success': False, 'error': 'Product not found'}), 404
        
        # Check if code is being changed and if new code exists
        if 'code' in data:
            code_exists = db_manager.execute_query(
                "SELECT id FROM menu_items WHERE code = ? AND id != ?", 
                [data['code'], product_id], 
                fetch_one=True
            )
            if code_exists:
                return jsonify({'success': False, 'error': 'Product code already exists'}), 400
        
        # Update product
        update_fields = []
        params = []
        
        for field in ['name', 'code', 'price', 'cost_price', 'margin', 'category', 'unit', 
                     'stock', 'min_stock', 'description', 'tags', 'is_available']:
            if field in data:
                update_fields.append(f"{field} = ?")
                params.append(data[field])
        
        if not update_fields:
            return jsonify({'success': False, 'error': 'No fields to update'}), 400
        
        params.append(product_id)
        query = f"UPDATE menu_items SET {', '.join(update_fields)}, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
        
        db_manager.execute_query(query, params)
        
        # Get updated product
        product = db_manager.execute_query(
            "SELECT * FROM menu_items WHERE id = ?", 
            [product_id], 
            fetch_one=True
        )
        
        logger.info(f"Updated product: {product['name']} (ID: {product_id})")
        
        return jsonify({
            'success': True,
            'data': product,
            'message': 'Product updated successfully'
        })
        
    except Exception as e:
        logger.error(f"Failed to update product {product_id}: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/admin/products/<int:product_id>', methods=['DELETE'])
def delete_admin_product(product_id):
    """Delete product"""
    try:
        # Check if product exists
        product = db_manager.execute_query(
            "SELECT name FROM menu_items WHERE id = ?", 
            [product_id], 
            fetch_one=True
        )
        if not product:
            return jsonify({'success': False, 'error': 'Product not found'}), 404
        
        # Check if product is used in any orders
        order_items = db_manager.execute_query(
            "SELECT COUNT(*) as count FROM order_items WHERE menu_item_id = ?", 
            [product_id], 
            fetch_one=True
        )
        
        if order_items and order_items.get('count', 0) > 0:
            return jsonify({
                'success': False, 
                'error': 'Cannot delete product. It has been used in orders.'
            }), 400
        
        # Delete product
        db_manager.execute_query("DELETE FROM menu_items WHERE id = ?", [product_id])
        
        logger.info(f"Deleted product: {product['name']} (ID: {product_id})")
        
        return jsonify({
            'success': True,
            'message': 'Product deleted successfully'
        })
        
    except Exception as e:
        logger.error(f"Failed to delete product {product_id}: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/admin/products/next-code', methods=['GET'])
def get_next_product_code():
    """Get next available product code"""
    try:
        result = db_manager.execute_query(
            "SELECT MAX(code) as max_code FROM menu_items", 
            fetch_one=True
        )
        
        max_code = result.get('max_code', 0) if result else 0
        next_code = (max_code or 0) + 1
        
        return jsonify({
            'success': True,
            'next_code': next_code
        })
        
    except Exception as e:
        logger.error(f"Failed to get next product code: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/admin/products/bulk-update', methods=['POST'])
def bulk_update_products():
    """Bulk update products"""
    try:
        data = request.get_json()
        
        product_ids = data.get('product_ids', [])
        updates = data.get('updates', {})
        
        if not product_ids:
            return jsonify({'success': False, 'error': 'No products selected'}), 400
        
        if not updates:
            return jsonify({'success': False, 'error': 'No updates provided'}), 400
        
        # Build update query
        update_fields = []
        params = []
        
        for field, value in updates.items():
            if field == 'price_adjustment':
                # Handle price adjustment
                if value != 0:
                    update_fields.append(f"price = price * (1 + ?/100)")
                    params.append(value)
            else:
                update_fields.append(f"{field} = ?")
                params.append(value)
        
        if not update_fields:
            return jsonify({'success': False, 'error': 'No valid updates provided'}), 400
        
        # Add updated_at
        update_fields.append("updated_at = CURRENT_TIMESTAMP")
        
        # Create placeholders for product IDs
        placeholders = ','.join(['?' for _ in product_ids])
        params.extend(product_ids)
        
        query = f"UPDATE menu_items SET {', '.join(update_fields)} WHERE id IN ({placeholders})"
        
        db_manager.execute_query(query, params)
        
        logger.info(f"Bulk updated {len(product_ids)} products")
        
        return jsonify({
            'success': True,
            'updated_count': len(product_ids),
            'message': f'Updated {len(product_ids)} products successfully'
        })
        
    except Exception as e:
        logger.error(f"Failed to bulk update products: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/admin/products/export', methods=['GET'])
def export_products():
    """Export products to CSV"""
    try:
        products = db_manager.execute_query(
            "SELECT * FROM menu_items ORDER BY category, name", 
            fetch_all=True
        )
        
        # Create CSV content
        csv_lines = ['ID,Code,Name,Category,Price,Cost Price,Margin,Unit,Stock,Min Stock,Description,Tags,Available,Created At']
        
        for product in products:
            csv_lines.append(f"{product['id']},{product['code']},\"{product['name']}\",{product['category']},{product['price']},{product['cost_price']},{product['margin']},{product['unit']},{product['stock']},{product['min_stock']},\"{product['description'] or ''}\",\"{product['tags'] or ''}\",{product['is_available']},{product['created_at']}")
        
        csv_content = '\n'.join(csv_lines)
        
        from flask import Response
        return Response(
            csv_content,
            mimetype='text/csv',
            headers={'Content-Disposition': 'attachment; filename=products.csv'}
        )
        
    except Exception as e:
        logger.error(f"Failed to export products: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/admin/categories', methods=['GET'])
def get_admin_categories():
    """Get all categories with product counts"""
    try:
        query = """
        SELECT category, 
               COUNT(*) as product_count,
               SUM(CASE WHEN is_available = 1 THEN 1 ELSE 0 END) as available_count,
               AVG(price) as avg_price,
               SUM(stock * price) as total_value
        FROM menu_items 
        GROUP BY category
        ORDER BY category
        """
        
        categories = db_manager.execute_query(query, fetch_all=True)
        
        return jsonify({
            'success': True,
            'data': categories
        })
        
    except Exception as e:
        logger.error(f"Failed to fetch categories: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/admin/inventory/stats', methods=['GET'])
def get_inventory_stats():
    """Get inventory statistics"""
    try:
        stats_query = """
        SELECT 
            COUNT(*) as total_products,
            SUM(CASE WHEN stock <= min_stock THEN 1 ELSE 0 END) as low_stock,
            SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END) as out_of_stock,
            SUM(stock * price) as total_inventory_value,
            AVG(price) as avg_product_price
        FROM menu_items
        """
        
        stats = db_manager.execute_query(stats_query, fetch_one=True)
        
        return jsonify({
            'success': True,
            'data': stats
        })
        
    except Exception as e:
        logger.error(f"Failed to fetch inventory stats: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

# ===== SYSTEM RESET ENDPOINTS =====

@app.route('/api/system/reset', methods=['POST'])
def reset_system_data():
    """Reset all system data except menu items and settings"""
    try:
        data = request.get_json()
        confirm_text = data.get('confirm', '').upper()
        
        if confirm_text != 'RESET':
            return jsonify({'success': False, 'error': 'Invalid confirmation text'}), 400
        
        # Start transaction
        conn = db_manager.get_connection()
        cursor = conn.cursor()
        
        try:
            # Reset data tables (keep menu_items and settings)
            reset_queries = [
                "DELETE FROM order_items",
                "DELETE FROM orders", 
                "DELETE FROM payments",
                "DELETE FROM customer_balances",
                "DELETE FROM customers",
                "DELETE FROM voice_logs",
                "DELETE FROM activity_logs"
            ]
            
            for query in reset_queries:
                cursor.execute(query)
            
            # Reset SQLite sequence counters
            cursor.execute("UPDATE sqlite_sequence SET seq = 0 WHERE name IN ('customers', 'orders', 'order_items', 'payments', 'customer_balances', 'voice_logs', 'activity_logs')")
            
            # Add a test customer
            cursor.execute(
                "INSERT INTO customers (name, mobile_number) VALUES ('Test Customer', '9999999999')"
            )
            
            # Log the reset activity
            cursor.execute(
                "INSERT INTO activity_logs (activity_type, description, details) VALUES (?, ?, ?)",
                ['system_reset', 'System data reset performed', json.dumps({'timestamp': datetime.now().isoformat()})]
            )
            
            conn.commit()
            
            logger.info("System data reset completed successfully")
            
            return jsonify({
                'success': True,
                'message': 'System data reset completed successfully',
                'reset_tables': ['customers', 'orders', 'order_items', 'payments', 'customer_balances', 'voice_logs', 'activity_logs']
            })
            
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            conn.close()
            
    except Exception as e:
        logger.error(f"System reset failed: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/system/auto-balance-reset', methods=['POST'])
def auto_balance_reset():
    """Automatically reset customer balances after 24 hours"""
    try:
        # Find customers with pending balances older than 24 hours
        query = """
        SELECT cb.customer_id, cb.pending_amount, c.name
        FROM customer_balances cb
        JOIN customers c ON cb.customer_id = c.id
        WHERE cb.pending_amount > 0 
        AND cb.updated_at < datetime('now', '-1 day')
        """
        
        customers_to_reset = db_manager.execute_query(query, fetch_all=True)
        
        if not customers_to_reset:
            return jsonify({
                'success': True,
                'message': 'No balances to reset',
                'reset_count': 0
            })
        
        reset_count = 0
        total_amount_reset = 0
        reset_details = []
        
        for customer in customers_to_reset:
            # Reset the balance to zero
            db_manager.execute_query(
                "UPDATE customer_balances SET pending_amount = 0, updated_at = CURRENT_TIMESTAMP WHERE customer_id = ?",
                [customer['customer_id']]
            )
            
            # Log the activity
            activity_details = {
                'customer_id': customer['customer_id'],
                'customer_name': customer['name'],
                'reset_amount': float(customer['pending_amount']),
                'timestamp': datetime.now().isoformat()
            }
            
            db_manager.execute_query(
                "INSERT INTO activity_logs (activity_type, description, details) VALUES (?, ?, ?)",
                ['auto_balance_reset', f"Auto reset balance for {customer['name']}", json.dumps(activity_details)]
            )
            
            reset_count += 1
            total_amount_reset += float(customer['pending_amount'])
            reset_details.append({
                'customer_name': customer['name'],
                'reset_amount': float(customer['pending_amount'])
            })
        
        logger.info(f"Auto balance reset completed: {reset_count} customers, ₹{total_amount_reset} total")
        
        return jsonify({
            'success': True,
            'message': f'Successfully reset balances for {reset_count} customers',
            'reset_count': reset_count,
            'total_amount_reset': total_amount_reset,
            'reset_details': reset_details
        })
        
    except Exception as e:
        logger.error(f"Auto balance reset failed: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/system/schedule-auto-reset', methods=['POST'])
def schedule_auto_reset():
    """Schedule automatic balance reset (24-hour timer)"""
    try:
        # This would typically be handled by a cron job or task scheduler
        # For now, we'll return info about when the next reset would occur
        
        # Get the oldest pending balance
        query = """
        SELECT MIN(updated_at) as oldest_pending
        FROM customer_balances 
        WHERE pending_amount > 0
        """
        
        result = db_manager.execute_query(query, fetch_one=True)
        oldest_pending = result.get('oldest_pending') if result else None
        
        if oldest_pending:
            from datetime import datetime, timedelta
            oldest_time = datetime.fromisoformat(oldest_pending.replace('T', ' '))
            next_reset_time = oldest_time + timedelta(hours=24)
            time_until_reset = next_reset_time - datetime.now()
            
            return jsonify({
                'success': True,
                'next_reset_time': next_reset_time.isoformat(),
                'time_until_reset_hours': max(0, time_until_reset.total_seconds() / 3600),
                'auto_reset_enabled': True
            })
        else:
            return jsonify({
                'success': True,
                'message': 'No pending balances to reset',
                'auto_reset_enabled': True
            })
            
    except Exception as e:
        logger.error(f"Schedule auto reset failed: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

# ===== HEALTH CHECK =====

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    try:
        # Test database connection
        db_manager.execute_query("SELECT 1", fetch_one=True)
        
        return jsonify({
            'success': True,
            'status': 'healthy',
            'timestamp': datetime.now().isoformat(),
            'version': '1.0.0'
        })
        
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        return jsonify({
            'success': False,
            'status': 'unhealthy',
            'error': str(e)
        }), 500

# ===== MAIN ENTRY POINT =====

def init_app():
    """Initialize the application"""
    # Ensure database directory exists
    db_dir = os.path.dirname(app.config['DATABASE'])
    os.makedirs(db_dir, exist_ok=True)
    
    # Initialize database if it doesn't exist
    if not os.path.exists(app.config['DATABASE']):
        logger.info("Database not found, initializing...")
        from database.init_db import DatabaseInitializer
        db_init = DatabaseInitializer(app.config['DATABASE'])
        if not db_init.initialize_database():
            logger.error("Failed to initialize database")
            sys.exit(1)
    
    logger.info("Vriddhi POS API Server ready!")

if __name__ == '__main__':
    init_app()
    
    # Run the Flask app
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=True,
        threaded=True
    )