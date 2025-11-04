from flask_sqlalchemy import SQLAlchemy
import bcrypt
from datetime import datetime

db = SQLAlchemy()

class Utilisateur(db.Model):
    __tablename__ = 'utilisateurs'
    id = db.Column(db.Integer, primary_key=True)
    login = db.Column(db.String(100), nullable=False, unique=True)
    email = db.Column(db.String(100), nullable=False, unique=True)
    model_image_path = db.Column(db.String(255), nullable=False)
    mot_de_passe_hash = db.Column(db.String(128), nullable=False)

    fichiers_audio = db.relationship('FichierAudio', backref='utilisateur', lazy=True)
    historiques = db.relationship('Historique', backref='utilisateur', lazy=True)
    notes_statistiques = db.relationship('NotesStatistiques', backref='utilisateur', lazy=True)

    def set_password(self, password):
        hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        self.mot_de_passe_hash = hashed.decode('utf-8')

    def check_password(self, password):
        return bcrypt.checkpw(password.encode('utf-8'), self.mot_de_passe_hash.encode('utf-8'))

    def import_fichier(self, fichier_audio):
        self.fichiers_audio.append(fichier_audio)

    def consulter_partition(self):
        partitions = []
        for fichier in self.fichiers_audio:
            for piste in fichier.pistes:
                if piste.partition_solfege:
                    partitions.append(piste.partition_solfege)
        return partitions

    def voir_historique(self):
        return self.historiques


class FichierAudio(db.Model):
    __tablename__ = 'fichiers_audio'
    id = db.Column(db.Integer, primary_key=True)
    nom = db.Column(db.String(255), nullable=False)
    format = db.Column(db.String(50))
    duration = db.Column(db.String(50))

    utilisateur_id = db.Column(db.Integer, db.ForeignKey('utilisateurs.id'), nullable=False)
    pistes = db.relationship('PisteAudio', backref='fichier_audio', lazy=True)
    historiques = db.relationship('Historique', backref='fichier_audio', lazy=True)

    def verifier_format(self):
        formats_acceptes = ['mp3', 'wav', 'flac']
        return self.format and self.format.lower() in formats_acceptes


class PisteAudio(db.Model):
    __tablename__ = 'pistes_audio'
    id = db.Column(db.Integer, primary_key=True)
    type_piste = db.Column(db.String(100))
    file_path = db.Column(db.String(255))

    fichier_audio_id = db.Column(db.Integer, db.ForeignKey('fichiers_audio.id'), nullable=False)
    partition_solfege = db.relationship('PartitionSolfege', backref='piste_audio', uselist=False)

    def convertir_en_partition(self):
        return PartitionSolfege(format='pdf', file_url='chemin/fichier.pdf', piste_audio_id=self.id)


class PartitionSolfege(db.Model):
    __tablename__ = 'partitions_solfege'
    id = db.Column(db.Integer, primary_key=True)
    format = db.Column(db.String(50))
    file_url = db.Column(db.String(255))

    piste_audio_id = db.Column(db.Integer, db.ForeignKey('pistes_audio.id'), unique=True)
    notes_statistiques = db.relationship('NotesStatistiques', backref='partition_solfege', lazy=True)

    def generer_fichier(self, format):
        self.format = format
        self.file_url = f'partition.{format}'


class Historique(db.Model):
    __tablename__ = 'historiques'
    id = db.Column(db.Integer, primary_key=True)
    action = db.Column(db.String(255))
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

    utilisateur_id = db.Column(db.Integer, db.ForeignKey('utilisateurs.id'), nullable=False)
    fichier_audio_id = db.Column(db.Integer, db.ForeignKey('fichiers_audio.id'), nullable=False)


class NotesStatistiques(db.Model):
    __tablename__ = 'notes_statistiques'
    id = db.Column(db.Integer, primary_key=True)
    cle_note = db.Column(db.String(10))  # Exemple: Do, Ré, Mi
    frequence = db.Column(db.Integer)    # Nombre de fois détectée
    date_analyse = db.Column(db.DateTime, default=datetime.utcnow)

    partition_solfege_id = db.Column(db.Integer, db.ForeignKey('partitions_solfege.id'), nullable=False)
    utilisateur_id = db.Column(db.Integer, db.ForeignKey('utilisateurs.id'), nullable=False)
