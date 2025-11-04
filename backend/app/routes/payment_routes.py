from flask import Blueprint, jsonify
from app.controller.payment_controller import handle_create_payment_intent

payment_bp = Blueprint('payment', __name__)

# Route de paiement
payment_bp.route('/create-payment-intent', methods=['POST'])(handle_create_payment_intent)

# Route Hello World
payment_bp.route('/hello', methods=['GET'])
def hello_world():
    return jsonify({"message": "Hello World"})
