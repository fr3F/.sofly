# convert_jazz.py
from music21 import converter, harmony, note, stream, chord
import os

# Solfège jazz standard
NOTE_MAPPING = {
    "C": "Do", "D": "Ré", "E": "Mi", "F": "Fa",
    "G": "Sol", "A": "La", "B": "Si",
    "C#": "Do♯", "D#": "Ré♯", "F#": "Fa♯", "G#": "Sol♯", "A#": "La♯",
    "Db": "Ré♭", "Eb": "Mi♭", "Gb": "Sol♭", "Ab": "La♭", "Bb": "Si♭"
}

def is_valid_note(n):
    try:
        return isinstance(n, note.Note) and n.name and n.octave is not None and 20 <= n.pitch.frequency <= 20000
    except:
        return False

def convert_musicxml_to_jazz(input_path, output_path):
    try:
        score = converter.parse(input_path)

        for part in score.parts:
            for measure in part.getElementsByClass(stream.Measure):
                notes_in_measure = [n for n in measure.notes if is_valid_note(n)]
                pitches = [n.nameWithOctave for n in notes_in_measure]

                # Ajouter le nom en solfège à chaque note
                for n in notes_in_measure:
                    solfege = NOTE_MAPPING.get(n.name, n.name)
                    n.lyric = solfege

                # Ajouter un accord jazz
                if pitches:
                    try:
                        chord_obj = chord.Chord(pitches)
                        root = chord_obj.root().name
                        jazz_chord_symbol = harmony.ChordSymbol(root + 'maj7')
                        measure.insert(0, jazz_chord_symbol)
                    except Exception as chord_err:
                        print(f"Erreur accord mesure {measure.measureNumber}: {chord_err}")

        # Créer le dossier de sortie s’il n’existe pas
        output_dir = os.path.dirname(output_path)
        os.makedirs(output_dir, exist_ok=True)

        # Sauvegarder le fichier
        score.write("musicxml", fp=output_path)
        return output_path

    except Exception as e:
        raise RuntimeError(f"Erreur conversion jazz : {e}")


def convert_musicxml_to_solfa(input_path, output_path):
    """
    Convertit un fichier MusicXML :
    ➡ Ajoute le solfège (Do, Ré, Mi) à chaque note
    ➡ Sans modifier accords ni rythme
    """
    try:
        print(f"[INFO] Chargement de {input_path}")
        score = converter.parse(input_path)

        for part in score.parts:
            for measure in part.getElementsByClass(stream.Measure):
                notes_in_measure = [n for n in measure.notes if is_valid_note(n)]

                # Ajouter le nom en solfège à chaque note
                for n in notes_in_measure:
                    solfege = NOTE_MAPPING.get(n.name, n.name)
                    n.lyric = solfege
                    print(f"[DEBUG] Note {n.nameWithOctave} → Solfège '{solfege}'")

        # Créer le dossier de sortie s’il n’existe pas
        output_dir = os.path.dirname(output_path)
        os.makedirs(output_dir, exist_ok=True)

        # Sauvegarder le fichier
        score.write("musicxml", fp=output_path)
        print(f"[INFO] Fichier MusicXML généré : {output_path}")
        return output_path

    except Exception as e:
        raise RuntimeError(f"[ERREUR] Conversion solfa : {e}")