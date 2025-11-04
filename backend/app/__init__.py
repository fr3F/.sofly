from flask import Flask
from flask_cors import CORS
from sqlalchemy import inspect

from app.models.models import db
from app.routes.audio_routes import audio_bp
from app.routes.payment_routes import payment_bp
from app.routes.utilisateur_routes import utilisateur_bp
from config import Config
from flask_migrate import Migrate

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(app, resources={r"/api/*": {"origins": "*"}})

    db.init_app(app)
    migrate = Migrate(app, db)
    
    app.register_blueprint(audio_bp, url_prefix='/api')
    app.register_blueprint(payment_bp, url_prefix='/api')
    app.register_blueprint(utilisateur_bp, url_prefix='/api')

    with app.app_context():
        inspector = inspect(db.engine)

        # Liste des tables que tu veux créer
        tables = ['utilisateurs', 'fichiers_audio', 'pistes_audio', 'partitions_solfege', 'historiques',"NotesStatistiques"]
        created = []

        for table in tables:
            if not inspector.has_table(table):
                created.append(table)

        db.create_all()

        if created:
            print(f"✅ Tables créées : {', '.join(created)}")
        else:
            print("✅ Toutes les tables existent déjà. Aucune table créée.")

    return app
