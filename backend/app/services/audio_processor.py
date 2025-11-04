import glob
import subprocess
import numpy as np
from typing import Optional, Dict, List
import os
import librosa
from music21 import stream, note, tempo, clef, meter, dynamics, articulations, expressions, metadata, tie

# Configuration des constantes
NOTE_MAPPING = {
    'C': 'do', 'D': 'ré', 'E': 'mi', 'F': 'fa',
    'G': 'sol', 'A': 'la', 'B': 'si'
}
OCTAVE_RANGE = (3, 5)  # Plage d'octaves à accepter
DEFAULT_OUTPUT_DIR = "output"
DEFAULT_INPUT_DIR = "input"


NOTE_TO_INT = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5,
               'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}

CHORD_TEMPLATES = {
    'majeur': [0, 4, 7],
    'mineur': [0, 3, 7],
    'diminué': [0, 3, 6],
    'augmenté': [0, 4, 8],
    'sus2': [0, 2, 7],
    'sus4': [0, 5, 7],
    '7e': [0, 4, 7, 10],
    'majeur7': [0, 4, 7, 11],
    'mineur7': [0, 3, 7, 10]
}
def detect_chord_from_notes(notes):
    unique_notes = list(set(notes))  # enlever les doublons
    for root in unique_notes:
        root_val = NOTE_TO_INT.get(root)
        if root_val is None:
            continue
        relative_intervals = sorted([(NOTE_TO_INT[n] - root_val) % 12 for n in unique_notes])
        for chord_name, template in CHORD_TEMPLATES.items():
            if all(interval in relative_intervals for interval in template):
                return f"{root} {chord_name}"
    return "Accord non reconnu"


class AudioProcessor:

    def __init__(self, output_dir: str):
        self.output_dir = output_dir

    def separate_audio(self, input_file_path: str, valid_stems: int) -> bool:
        """Sépare un fichier audio en différentes pistes."""
        try:
            os.makedirs(self.output_dir, exist_ok=True)
            subprocess.run(
                [
                    'spleeter', 'separate',
                    '-i', input_file_path,
                    '-p', f'spleeter:{valid_stems}stems',
                    '-o', self.output_dir
                ],
                check=True
            )
            return True
        except subprocess.CalledProcessError as e:
            print(f"Erreur lors de la séparation audio : {e}")
            return False

    def get_music(self) -> Dict[str, List[str]]:
        """Retourne les pistes séparées depuis le répertoire de sortie."""
        separated_tracks = {}
        for subdir in os.listdir(self.output_dir):
            subdir_path = os.path.join(self.output_dir, subdir)
            if os.path.isdir(subdir_path):
                wav_files = glob.glob(os.path.join(subdir_path, '*.wav'))
                separated_tracks[subdir] = wav_files
        return separated_tracks

    @staticmethod
    def ensure_directory_exists(path):
        """Crée un répertoire s'il n'existe pas"""
        os.makedirs(path, exist_ok=True)

    @staticmethod
    def analyze_audio(audio_file):
        """Analyse le fichier audio et extrait les informations musicales"""
        print("Analyse de l'audio en cours...")
        try:
            y, sr = librosa.load(audio_file, sr=44100, mono=True)

            if np.max(np.abs(y)) < 0.01:
                raise ValueError("Signal audio trop faible")

            tempo_value = librosa.beat.tempo(y=y, sr=sr)[0]
            pitches, magnitudes = librosa.piptrack(
                y=y, sr=sr,
                fmin=librosa.note_to_hz('C2'),
                fmax=librosa.note_to_hz('C7'),
                threshold=0.2,
                n_fft=2048,
                win_length=1024
            )

            detected_notes = []
            note_frames = []

            for t in range(pitches.shape[1]):
                index = magnitudes[:, t].argmax()
                if magnitudes[index, t] > np.percentile(magnitudes, 75):
                    pitch = pitches[index, t]
                    if pitch > 0:
                        full_note = librosa.hz_to_note(pitch)
                        note_name, octave = full_note[:-1], int(full_note[-1])
                        if (OCTAVE_RANGE[0] <= octave <= OCTAVE_RANGE[1] and
                                note_name in NOTE_MAPPING):
                            detected_notes.append(note_name)
                            note_frames.append(t)

            if not detected_notes:
                raise ValueError("Aucune note détectée - vérifiez la qualité audio")

            note_times = librosa.frames_to_time(note_frames, sr=sr)
            beats = librosa.beat.beat_track(y=y, sr=sr, units='time')[1]
            time_signature = "4/4" if len(beats) >= 4 else "3/4"

            note_durations = []
            for i in range(len(note_times)):
                if i < len(note_times) - 1:
                    dur = note_times[i + 1] - note_times[i]
                    quarter_dur = dur * tempo_value / 60
                    note_durations.append(max(0.25, min(2.0, round(quarter_dur * 4) / 4)))
                else:
                    note_durations.append(1.0)

            print(f"Détecté {len(detected_notes)} notes: {detected_notes}")

            # 🆕 Ajouter cette ligne :
            chord_name = detect_chord_from_notes(detected_notes)
            print(f"Accord détecté : {chord_name}")

            return detected_notes, note_durations, float(tempo_value), time_signature, beats, chord_name

        except Exception as e:
            print(f"Erreur d'analyse: {str(e)}")
            raise

    @staticmethod
    def create_musicxml(notes, note_durations, tempo_value, time_signature, beats, output_file="output.musicxml"):
        """Crée un fichier MusicXML avec des outils pédagogiques"""
        print("Création du fichier MusicXML...")

        try:

            output_dir = DEFAULT_OUTPUT_DIR
            os.makedirs(output_dir, exist_ok=True)

            output_path = os.path.join(output_dir, output_file)
            os.makedirs(os.path.dirname(output_path), exist_ok=True)

            score = stream.Score()
            score.metadata = metadata.Metadata(
                title="Partition de Solfège",
                composer="Généré automatiquement"
            )

            part = stream.Part()
            part.id = 'P1'
            part.append(clef.TrebleClef())
            part.append(meter.TimeSignature(time_signature))
            part.append(tempo.MetronomeMark(number=tempo_value))

            current_measure = stream.Measure(number=1)
            measure_duration = 0
            beat_duration = float(time_signature.split('/')[0])

            merged_notes = []
            merged_durations = []

            if notes:
                current_pitch = notes[0]
                current_duration = note_durations[0]
                for pitch, duration in zip(notes[1:], note_durations[1:]):
                    if pitch == current_pitch:
                        current_duration += duration
                    else:
                        merged_notes.append(current_pitch)
                        merged_durations.append(current_duration)
                        current_pitch = pitch
                        current_duration = duration
                merged_notes.append(current_pitch)
                merged_durations.append(current_duration)

            for i, (pitch, duration) in enumerate(zip(merged_notes, merged_durations)):
                try:
                    n = note.Note(pitch, quarterLength=duration)
                    n.addLyric(NOTE_MAPPING.get(pitch, ""))

                    if i == 0:
                        n.articulations.append(articulations.Accent())
                        n.expressions.append(expressions.TextExpression("Début"))
                    elif i == len(merged_notes) - 1:
                        n.articulations.append(articulations.Staccato())
                        n.expressions.append(dynamics.Dynamic('p'))  # ✅ Correction ici

                    current_measure.append(n)
                    measure_duration += duration

                    if measure_duration >= beat_duration:
                        part.append(current_measure)
                        current_measure = stream.Measure(number=len(part.getElementsByClass('Measure')) + 1)
                        measure_duration = 0

                except Exception as e:
                    print(f"Erreur avec la note {pitch}: {str(e)}")
                    continue

            if current_measure.notes:
                part.append(current_measure)

            direction = expressions.TextExpression("Exercice de lecture")
            direction.style.absoluteY = 20
            part.insert(0, direction)

            score.append(part)
            score.write('musicxml', fp=output_path)
            print(f"Fichier MusicXML généré: {output_path}")
            return output_path

        except Exception as e:
            print(f"Erreur lors de la création MusicXML: {str(e)}")
            raise
