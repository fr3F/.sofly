import os
import librosa
import numpy as np


class FileManager:
    """Gère la gestion des fichiers (enregistrement, récupération des chemins)."""

    def __init__(self, output_dir: str):
        self.output_dir = output_dir
        self._create_output_dir()  # Assure que le dossier existe à l'initialisation

    def _create_output_dir(self):
        """Crée le dossier de sortie s'il n'existe pas."""
        if not os.path.exists(self.output_dir):
            os.makedirs(self.output_dir)

    def save_file(self, file):
        """Enregistre un fichier et retourne son chemin."""
        self._create_output_dir()  # ✅ Vérifie à chaque sauvegarde
        input_file_path = os.path.join(self.output_dir, file.filename)
        file.save(input_file_path)
        return input_file_path

    def check_for_vocals(vocals_file):
        """Vérifie si le fichier de voix contient des données audio"""
        try:
            # Chargement du fichier audio
            audio, sr = librosa.load(vocals_file, sr=None)

            # Calcul de l'énergie de l'audio (somme des carrés des échantillons)
            energy = np.sum(np.square(audio))

            # Si l'énergie est faible, considérer qu'il n'y a pas de voix
            if energy < 1e-5:  # Seuil d'énergie faible (à ajuster selon les tests)
                return False  # Pas de voix détectée
            return True  # Voix détectée

        except Exception as e:
            print(f"Erreur lors de la vérification de la voix : {e}")
            return False  # En cas d'erreur, considérer qu'il n'y a pas de voix

    def get_separated_files(self, base_filename, valid_stems):
        """Retourne dynamiquement les chemins des fichiers séparés en fonction de valid_stems."""
        stem_names = {
            2: ["vocals", "accompaniment"],
            4: ["vocals", "drums", "bass", "other"],
            5: ["vocals", "drums", "bass", "piano", "other"]
        }

        if valid_stems not in stem_names:
            raise ValueError(f"valid_stems doit être 2, 4 ou 5, reçu: {valid_stems}")

        return {
            stem: os.path.join(self.output_dir, base_filename, f"{stem}.wav")
            for stem in stem_names[valid_stems]
        }
