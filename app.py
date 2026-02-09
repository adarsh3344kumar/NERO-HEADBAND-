import pkgutil
import importlib

# Compatibility shim: Python 3.14 removed pkgutil.get_loader
if not hasattr(pkgutil, 'get_loader'):
    def _get_loader(name):
        try:
            spec = importlib.util.find_spec(name)
            return spec.loader if spec else None
        except Exception:
            return None
    pkgutil.get_loader = _get_loader

from flask import Flask, request, jsonify, g
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
import os
import secrets
from datetime import datetime

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, 'app.db')

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{DB_PATH}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = os.environ.get('FLASK_SECRET', 'dev-secret')

CORS(app, resources={r"/api/*": {"origins": "*"}})

db = SQLAlchemy(app)

# Models
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    token = db.Column(db.String(64), unique=True, index=True)
    is_admin = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Waitlist(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    name = db.Column(db.String(120))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Order(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    customer_email = db.Column(db.String(120))
    amount = db.Column(db.Integer)
    status = db.Column(db.String(32), default='PENDING')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

# Helpers
def create_token():
    return secrets.token_hex(32)

def require_auth(func):
    def wrapper(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            parts = request.headers['Authorization'].split()
            if len(parts) == 2 and parts[0].lower() == 'bearer':
                token = parts[1]
        if not token:
            return jsonify({'error': 'Missing auth token'}), 401
        user = User.query.filter_by(token=token).first()
        if not user:
            return jsonify({'error': 'Invalid token'}), 401
        g.current_user = user
        return func(*args, **kwargs)
    wrapper.__name__ = func.__name__
    return wrapper

# Routes
@app.route('/api/health')
def health():
    return jsonify({'status': 'ok'})

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json or {}
    email = data.get('email')
    password = data.get('password')
    if not email or not password:
        return jsonify({'error': 'email and password required'}), 400
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'User already exists'}), 400
    user = User(email=email, password_hash=generate_password_hash(password))
    # first user becomes admin (convenience)
    if User.query.count() == 0:
        user.is_admin = True
    user.token = create_token()
    db.session.add(user)
    db.session.commit()
    return jsonify({'message': 'registered', 'token': user.token})

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json or {}
    email = data.get('email')
    password = data.get('password')
    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({'error': 'Invalid credentials'}), 401
    # create new token
    user.token = create_token()
    db.session.commit()
    return jsonify({'message': 'ok', 'token': user.token, 'is_admin': user.is_admin})

@app.route('/api/waitlist', methods=['GET','POST'])
def waitlist():
    if request.method == 'POST':
        data = request.json or {}
        email = data.get('email')
        name = data.get('name')
        if not email:
            return jsonify({'error': 'email required'}), 400
        if Waitlist.query.filter_by(email=email).first():
            return jsonify({'message': 'already joined'}), 200
        w = Waitlist(email=email, name=name)
        db.session.add(w)
        db.session.commit()
        return jsonify({'message': 'joined'}), 201

    # GET
    items = Waitlist.query.order_by(Waitlist.created_at.desc()).all()
    return jsonify({'waitlist': [{'email': i.email, 'name': i.name, 'created_at': i.created_at.isoformat()} for i in items]})

@app.route('/api/orders', methods=['GET','POST'])
def orders():
    if request.method == 'POST':
        data = request.json or {}
        email = data.get('email')
        amount = data.get('amount')
        if not email or not amount:
            return jsonify({'error': 'email and amount required'}), 400
        order = Order(customer_email=email, amount=amount, status='PAID')
        db.session.add(order)
        db.session.commit()
        return jsonify({'message': 'order created', 'order_id': order.id}), 201
    items = Order.query.order_by(Order.created_at.desc()).all()
    return jsonify({'orders': [{'id': o.id, 'email': o.customer_email, 'amount': o.amount, 'status': o.status, 'created_at': o.created_at.isoformat()} for o in items]})

@app.route('/api/admin/waitlist', methods=['GET'])
@require_auth
def admin_waitlist():
    # only admin
    if not g.current_user.is_admin:
        return jsonify({'error': 'admin only'}), 403
    items = Waitlist.query.order_by(Waitlist.created_at.desc()).all()
    return jsonify({'waitlist': [{'email': i.email, 'name': i.name, 'created_at': i.created_at.isoformat()} for i in items]})

@app.route('/api/admin/orders', methods=['GET'])
@require_auth
def admin_orders():
    if not g.current_user.is_admin:
        return jsonify({'error': 'admin only'}), 403
    items = Order.query.order_by(Order.created_at.desc()).all()
    total = sum([o.amount for o in items])
    return jsonify({'orders': [{'id': o.id, 'email': o.customer_email, 'amount': o.amount, 'status': o.status, 'created_at': o.created_at.isoformat()} for o in items], 'total_revenue': total})

if __name__ == '__main__':
    # create DB if not exists
    if not os.path.exists(DB_PATH):
        db.create_all()
        print('Database created at', DB_PATH)
    app.run(host='0.0.0.0', port=5000, debug=True)
