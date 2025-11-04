from flask import request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from app.models.models import Utilisateur, db
from deepface import DeepFace
import traceback
import os
from flask import Blueprint, request, jsonify
from app.services.utilisateur_service import importer_fichier, voir_historique

def validate_registration_data(data):
    required_fields = ['login', 'email', 'password', 'model_image_path']
    missing = [f for f in required_fields if not data.get(f)]
    if missing:
        return False, f"Champs manquants: {', '.join(missing)}"
    if not os.path.exists(data['model_image_path']):
        return False, "L'image modèle n'existe pas."
    if Utilisateur.query.filter_by(email=data['email']).first():
        return False, "Email déjà utilisé"
    if Utilisateur.query.filter_by(login=data['login']).first():
        return False, "Login déjà utilisé"
    return True, None


def register():
    try:
        data = request.get_json() or {}

        is_valid, error = validate_registration_data(data)
        if not is_valid:
            return jsonify({"error": error}), 400

        user = Utilisateur(
            login=data['login'],
            email=data['email'],
            model_image_path=data['model_image_path']
        )
        user.set_password(data['password'])

        db.session.add(user)
        db.session.commit()

        return jsonify({"message": "Utilisateur enregistré avec succès"}), 201

    except Exception as e:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": f"Erreur interne : {str(e)}"}), 500


def validate_login_data(data):
    required_fields = ['email', 'password', 'image_path']
    missing = [f for f in required_fields if not data.get(f)]
    if missing:
        return False, f"Champs manquants: {', '.join(missing)}"
    if not os.path.exists(data['image_path']):
        return False, "Image pour vérification faciale introuvable."
    return True, None


def login():
    try:
        data = request.get_json() or {}

        email = data.get('email')
        password = data.get('password')  # facultatif
        image_path = data.get('image_path')  # facultatif

        if not email:
            return jsonify({"error": "L'email est obligatoire."}), 400

        utilisateur = Utilisateur.query.filter_by(email=email).first()
        if not utilisateur:
            return jsonify({"error": "Utilisateur non trouvé."}), 401

        # Vérifier le mot de passe si fourni
            password = password.strip()
            print(f"[DEBUG] Mot de passe reçu: '{password}'")
            print(f"[DEBUG] Hash stocké: '{utilisateur.mot_de_passe_hash[:30]}...'")

            if not utilisateur.check_password(password):
                return jsonify({"error": "Mot de passe incorrect."}), 401

        # Vérifier la présence de l'image si besoin (facultatif)
        if image_path:
            if not os.path.exists(image_path):
                return jsonify({"error": "Image pour vérification faciale introuvable."}), 400

            try:
                result = DeepFace.verify(
                    img1_path=utilisateur.model_image_path,
                    img2_path=image_path,
                    enforce_detection=False
                )
                if result.get('verified'):
                    return jsonify({"message": f"Bienvenue {utilisateur.login}, accès autorisé."}), 200
                else:
                    return jsonify({"message": "Accès refusé : visage non reconnu."}), 403

            except Exception as face_error:
                traceback.print_exc()
                return jsonify({"error": f"Erreur comparaison faciale : {str(face_error)}"}), 500
        else:
            # Si pas d'image, tu peux décider quoi faire, ici on autorise quand même :
            return jsonify({"message": f"Bienvenue {utilisateur.login}, accès autorisé sans vérification faciale."}), 200

    except Exception as e:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Erreur interne"}), 500


def importer():
    data = request.get_json()
    fichier = importer_fichier(
        data['utilisateur_id'], data['nom'], data['format'], data['duration']
    )
    if not fichier:
        return jsonify({"error": "Utilisateur non trouvé"}), 404
    return jsonify({"message": "Fichier importé", "fichier_id": fichier.id})

def historique(utilisateur_id):
    historiques = voir_historique(utilisateur_id)
    return jsonify({"historique": historiques})
