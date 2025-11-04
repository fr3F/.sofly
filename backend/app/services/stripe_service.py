import stripe
from flask import current_app

def create_payment_intent(amount, currency):
    stripe.api_key = current_app.config['STRIPE_SECRET_KEY']
    intent = stripe.PaymentIntent.create(
        amount=amount,
        currency=currency,
        payment_method_types=["card"]
    )
    return intent.client_secret
