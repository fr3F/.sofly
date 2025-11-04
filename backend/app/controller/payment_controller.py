from flask import request, jsonify
from app.services.stripe_service import create_payment_intent
import stripe

def handle_create_payment_intent():
    """
    Endpoint pour créer un PaymentIntent Stripe
    """
    try:
        data = request.get_json()
        amount = data.get('amount')
        currency = data.get('currency', 'eur')

        if not amount:
            return jsonify({'error': 'Amount is required'}), 400

        # Appel du service Stripe
        intent = create_payment_intent(amount, currency)

        return jsonify({"clientSecret": intent.client_secret}), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500

def create_payment():
    data = request.get_json()
    amount = data.get('amount')
    currency = data.get('currency', 'eur')

    if not amount:
        return jsonify({'error': 'Amount is required'}), 400

    try:
        intent = stripe.PaymentIntent.create(
            amount=amount,
            currency=currency,
            automatic_payment_methods={"enabled": True},
        )
        return jsonify({"clientSecret": intent.client_secret})
    except Exception as e:
        return jsonify({"error": str(e)}), 500