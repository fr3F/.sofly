from flask import Blueprint

from app.controller import utilisateur_controller

utilisateur_bp = Blueprint('utilisateur', __name__)

utilisateur_bp.route('/auth/register', methods=['POST'])(utilisateur_controller.register)
utilisateur_bp.route('/auth/login', methods=['POST'])(utilisateur_controller.login)
utilisateur_bp.route('/utilisateur/importer', methods=['POST'])(utilisateur_controller.importer)
utilisateur_bp.route('/utilisateur/historique/<int:utilisateur_id>', methods=['GET'])(utilisateur_controller.historique)

# ✅ Route Hello World
@utilisateur_bp.route('/hello', methods=['GET'])
def hello():
    return "Hello World", 200