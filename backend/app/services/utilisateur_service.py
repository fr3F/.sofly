import os
from deepface import DeepFace
from app.models.models import db, Utilisateur  # modèle principal Utilisateur

def register_user(login, email, password, model_image_path):
    # Vérifier unicité email et login
    if Utilisateur.query.filter_by(email=email).first():
        return {"error": "Email déjà utilisé"}, 400

    if Utilisateur.query.filter_by(login=login).first():
        return {"error": "Login déjà utilisé"}, 400

    # Vérifier que le fichier image existe bien
    if not os.path.exists(model_image_path):
        return {"error": "L'image modèle n'existe pas."}, 400

    # Créer l'utilisateur avec image modèle et mot de passe
    user = Utilisateur(login=login, email=email, model_image_path=model_image_path)
    user.set_password(password)

    db.session.add(user)
    db.session.commit()

    return {"message": "Utilisateur enregistré avec succès"}, 201


def authenticate_user(email, password, image_path):
    # Récupérer l'utilisateur par email
    user = Utilisateur.query.filter_by(email=email).first()
    if not user:
        return {"error": "Utilisateur non trouvé."}, 404

    # Vérifier le mot de passe
    if not user.check_password(password):
        return {"error": "Mot de passe incorrect"}, 401

    # Vérifier que l'image pour l'authentification existe
    if not os.path.exists(image_path):
        return {"error": "L'image d'authentification n'existe pas."}, 400

    # Utiliser DeepFace pour la vérification faciale
    try:
        result = DeepFace.verify(user.model_image_path, image_path, enforce_detection=False)
        if result['verified']:
            return {"message": "Accès autorisé."}, 200
        else:
            return {"message": "Accès refusé : visage non reconnu."}, 403
    except Exception as e:
        return {"error": f"Erreur lors de la comparaison faciale : {str(e)}"}, 500


def importer_fichier(utilisateur_id, nom, format_fichier, duration):
    utilisateur = Utilisateur.query.get(utilisateur_id)
    if not utilisateur:
        return None

    fichier = FichierAudio(
        nom=nom,
        format=format_fichier,
        duration=duration,
        utilisateur=utilisateur
    )
    db.session.add(fichier)
    db.session.commit()

    historique = Historique(
        action=f"Importé le fichier {nom}",
        utilisateur_id=utilisateur.id,
        fichier_audio_id=fichier.id
    )
    db.session.add(historique)
    db.session.commit()

    return fichier

def voir_historique(utilisateur_id):
    utilisateur = Utilisateur.query.get(utilisateur_id)
    if not utilisateur:
        return []
    return [
        {"action": h.action, "fichier": h.fichier_audio.nom, "timestamp": h.timestamp}
        for h in utilisateur.voir_historique()
    ]