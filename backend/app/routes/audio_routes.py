import os
import traceback
import time
from flask import Blueprint, request, jsonify, send_from_directory, abort, send_file
from werkzeug.utils import secure_filename
from app.services.converter import convert_musicxml_to_jazz, convert_musicxml_to_solfa
from app.services.augment import convert_musicxml_to_augmented
from app.services.file_manager import FileManager
from app.services.audio_processor import AudioProcessor

# Initialisation des services
DEFAULT_INPUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), 'input'))
DEFAULT_OUTPUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), 'output'))
file_manager = FileManager(DEFAULT_OUTPUT_DIR)
audio_processor = AudioProcessor(DEFAULT_OUTPUT_DIR)
UPLOAD_FOLDER = os.path.abspath(os.path.join(os.path.dirname(__file__), 'Uploads'))
OUTPUT_FOLDER = os.path.abspath(os.path.join(os.path.dirname(__file__), 'outputs'))

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)
os.makedirs(DEFAULT_INPUT_DIR, exist_ok=True)
os.makedirs(DEFAULT_OUTPUT_DIR, exist_ok=True)

# Création du Blueprint
audio_bp = Blueprint('audio', __name__)

@audio_bp.route('/separate', methods=['POST'])
def separate_audio():
    """API pour séparer un fichier audio en plusieurs stems."""
    if 'file' not in request.files:
        return jsonify({"error": "Aucun fichier n'a été envoyé"}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "Aucun fichier sélectionné"}), 400

    if not file.content_type.startswith('audio/'):
        return jsonify({"error": "Le fichier doit être un fichier audio"}), 400

    input_file_path = file_manager.save_file(file)
    if not FileManager.check_for_vocals(input_file_path):
        return jsonify({"error": "Aucune voix détectée dans l'audio. Séparation annulée."}), 400

    stems = request.form.get('stems', default=2, type=int)
    if stems not in [2, 4, 5]:
        return jsonify({"error": "Le nombre de stems doit être 2, 4 ou 5"}), 400

    result = audio_processor.separate_audio(input_file_path, stems)
    if not result:
        return jsonify({"error": "Erreur lors de l'exécution de Spleeter"}), 500

    base_filename = os.path.splitext(file.filename)[0]
    separated_files = file_manager.get_separated_files(base_filename, stems)

    if all(os.path.exists(path) for path in separated_files.values()):
        return jsonify({"message": "Séparation réussie", "files": separated_files})
    else:
        return jsonify({"error": "Échec de la séparation"}), 500

@audio_bp.route('/musics', methods=['GET'])
def list_separated_musics():
    """Lister les musiques séparées"""
    musics = audio_processor.get_music()
    return jsonify(musics)

@audio_bp.route('/output/<path:filename>', methods=['GET'])
def serve_audio(filename):
    """Servir un fichier audio depuis le dossier output"""
    output_dir = os.path.abspath(os.path.join(os.getcwd(), 'output'))
    file_path = os.path.join(output_dir, filename)

    if not os.path.exists(file_path):
        abort(404, description="Fichier non trouvé")

    return send_from_directory(output_dir, filename)

@audio_bp.route('/convert', methods=['POST'])
def convert():
    """Endpoint pour la conversion audio vers MusicXML"""
    try:
        if 'file' not in request.files:
            return jsonify({"error": "Aucun fichier fourni"}), 400

        AudioProcessor.ensure_directory_exists(DEFAULT_INPUT_DIR)

        uploaded_file = request.files['file']
        original_filename = uploaded_file.filename
        if not original_filename:
            return jsonify({"error": "Nom de fichier invalide"}), 400

        audio_path = os.path.normpath(os.path.join(DEFAULT_INPUT_DIR, "input_audio.wav"))
        uploaded_file.save(audio_path)
        print(f"✅ Audio sauvegardé : {audio_path}")

        base_name = os.path.splitext(original_filename)[0]
        output_filename = f"{base_name}.musicxml"
        musicxml_path = os.path.normpath(os.path.join(DEFAULT_OUTPUT_DIR, output_filename))
        print(f"🎼 MusicXML path: {musicxml_path}, absolute: {os.path.abspath(musicxml_path)}")

        print("Analyse en cours...")
        notes, durations, tempo_val, time_sig, beats, chord = AudioProcessor.analyze_audio(audio_path)
        print(f"Détecté {len(notes)} notes: {notes}")
        print(f"Accord détecté : {chord}")

        print("Création du fichier MusicXML...")
        AudioProcessor.create_musicxml(
            notes=notes,
            note_durations=durations,
            tempo_value=tempo_val,
            time_signature=time_sig,
            beats=beats,
            output_file=musicxml_path
        )
        print(f"✅ MusicXML généré : {musicxml_path}, exists: {os.path.exists(musicxml_path)}")
        print(f"📂 Contenu après MusicXML : {os.listdir(DEFAULT_OUTPUT_DIR)}")

        if not os.path.exists(musicxml_path):
            print(f"❌ MusicXML non généré : {musicxml_path}")
            print(f"📂 Contenu {DEFAULT_OUTPUT_DIR} : {os.listdir(DEFAULT_OUTPUT_DIR)}")
            return jsonify({"error": f"MusicXML non généré : {musicxml_path}"}), 500

        return send_file(
            musicxml_path,
            mimetype='application/vnd.recordare.musicxml+xml',
            as_attachment=True,
            download_name=output_filename
        )

    except Exception as e:
        print(f"❌ Erreur lors de la conversion : {e}")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@audio_bp.route('/get_musicxml/<path:filename>', methods=['GET'])
def get_musicxml(filename):
    """Endpoint pour récupérer dynamiquement un fichier MusicXML"""
    try:
        safe_path = os.path.normpath(filename)
        full_path = os.path.join(DEFAULT_OUTPUT_DIR, safe_path)

        if not os.path.exists(full_path):
            return jsonify({"error": f"Le fichier '{filename}' n'existe pas"}), 404

        return send_from_directory(
            directory=DEFAULT_OUTPUT_DIR,
            path=safe_path,
            mimetype='application/vnd.recordare.musicxml+xml',
            as_attachment=True,
            download_name=filename
        )

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@audio_bp.route('/convert-jazz', methods=['POST'])
def convert_jazz():
    """Endpoint pour convertir un fichier MusicXML en jazz"""
    if 'file' not in request.files:
        return jsonify({'error': 'Aucun fichier envoyé'}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'Nom de fichier vide'}), 400

    filename = secure_filename(file.filename)
    input_path = os.path.join(UPLOAD_FOLDER, filename)
    output_path = os.path.join(OUTPUT_FOLDER, f"jazz_{filename}")

    try:
        file.save(input_path)
        result_path = convert_musicxml_to_jazz(input_path, output_path)
        return send_file(result_path, as_attachment=True, download_name=f"jazz_{filename}")
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@audio_bp.route('/augment', methods=['POST'])
def augment_musicxml():
    """Endpoint pour augmenter un fichier MusicXML"""
    if 'file' not in request.files:
        return jsonify({'error': 'Aucun fichier envoyé'}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'Nom de fichier vide'}), 400

    output_path = os.path.join(OUTPUT_FOLDER, f"augmented_{file.filename}")
    try:
        result_path = convert_musicxml_to_augmented(file, output_path)
        return send_file(result_path, as_attachment=True, download_name=f"augmented_{file.filename}")
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@audio_bp.route('/convert-solfa', methods=['POST'])
def convert_solfa():
    """Endpoint pour convertir un fichier MusicXML en solfège"""
    if 'file' not in request.files:
        return jsonify({'error': 'Aucun fichier envoyé'}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'Nom de fichier vide'}), 400

    filename = secure_filename(file.filename)
    input_path = os.path.join(UPLOAD_FOLDER, filename)
    output_path = os.path.join(OUTPUT_FOLDER, f"solfa_{filename}")

    try:
        file.save(input_path)
        result_path = convert_musicxml_to_solfa(input_path, output_path)
        return send_file(
            result_path,
            mimetype='application/vnd.recordare.musicxml+xml',
            as_attachment=True,
            download_name=f"solfa_{filename}"
        )
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@audio_bp.route('/convert-audio-to-solfa', methods=['POST'])
def convert_audio_to_solfa():
    """Endpoint pour convertir un fichier audio en solfège, jazz ou augmenté"""
    try:
        if 'file' not in request.files:
            return jsonify({"error": "Aucun fichier audio fourni"}), 400

        uploaded_file = request.files['file']
        original_filename = uploaded_file.filename
        if not original_filename or not original_filename.lower().endswith(('.wav', '.mp3')):
            return jsonify({"error": "Fichier invalide, WAV ou MP3 requis"}), 400

        # Get conversion type
        conversion_type = request.form.get('conversionType', 'solfa')
        if conversion_type not in ['solfa', 'jazz', 'augmented']:
            return jsonify({"error": "Type de conversion invalide. Choisir 'solfa', 'jazz' ou 'augmented'"}), 400

        # Verify directories
        print(f"DEFAULT_INPUT_DIR: {DEFAULT_INPUT_DIR}")
        print(f"DEFAULT_OUTPUT_DIR: {DEFAULT_OUTPUT_DIR}")
        os.makedirs(DEFAULT_INPUT_DIR, exist_ok=True)
        os.makedirs(DEFAULT_OUTPUT_DIR, exist_ok=True)

        # Check for nested output directory
        if 'output' in os.listdir(DEFAULT_OUTPUT_DIR):
            print(f"❌ Nested 'output' directory found in {DEFAULT_OUTPUT_DIR}")
            return jsonify({"error": "Nested output directory detected"}), 500

        # Verify write permissions
        try:
            test_file = os.path.join(DEFAULT_OUTPUT_DIR, "test.txt")
            with open(test_file, 'w') as f:
                f.write("test")
            os.remove(test_file)
            print(f"✅ Permissions d'écriture confirmées pour {DEFAULT_OUTPUT_DIR}")
        except Exception as e:
            print(f"❌ Erreur de permission : {e}")
            return jsonify({"error": f"Erreur de permission dans {DEFAULT_OUTPUT_DIR}"}), 500

        # Save audio file
        audio_path = os.path.normpath(os.path.join(DEFAULT_INPUT_DIR, "input_audio.wav"))
        uploaded_file.save(audio_path)
        print(f"✅ Audio sauvegardé : {audio_path}")

        # Define MusicXML paths
        base_name = os.path.splitext(original_filename)[0]
        musicxml_filename = f"{base_name}.musicxml"
        musicxml_path = os.path.normpath(os.path.join(DEFAULT_OUTPUT_DIR, musicxml_filename))
        print(f"🎼 MusicXML path: {musicxml_path}, absolute: {os.path.abspath(musicxml_path)}")

        # Analyze audio and create MusicXML
        try:

            print("Analyse de l'audio en cours...")
            notes, durations, tempo_val, time_sig, beats, chord = AudioProcessor.analyze_audio(audio_path)
            print(f"Détecté {len(notes)} notes: {notes}")
            print(f"Accord détecté : {chord}")
            print("Création du fichier MusicXML...")
            # Correct note format
            corrected_notes = [note + '4' if len(note) == 1 else note for note in notes]
            AudioProcessor.create_musicxml(
                notes=corrected_notes,
                note_durations=durations,
                tempo_value=tempo_val,
                time_signature=time_sig,
                beats=beats,
                output_file=musicxml_path
            )
            print(f"✅ MusicXML généré : {musicxml_path}, exists: {os.path.exists(musicxml_path)}")
            print(f"📂 Contenu après MusicXML : {os.listdir(DEFAULT_OUTPUT_DIR)}")
        except Exception as e:
            print(f"❌ Erreur analyse audio ou création MusicXML : {e}")
            traceback.print_exc()
            return jsonify({"error": f"Erreur analyse audio ou MusicXML : {e}"}), 500

        # Verify MusicXML file exists
        if not os.path.exists(musicxml_path):
            print(f"❌ MusicXML non généré : {musicxml_path}")
            print(f"📂 Contenu {DEFAULT_OUTPUT_DIR} : {os.listdir(DEFAULT_OUTPUT_DIR)}")
            return jsonify({"error": f"MusicXML non généré : {musicxml_path}"}), 500

        # Define output path based on conversion type
        output_filename = f"{conversion_type}_{base_name}.musicxml"
        output_path = os.path.normpath(os.path.join(DEFAULT_OUTPUT_DIR, output_filename))
        print(f"🎶 Output path ({conversion_type}): {output_path}, absolute: {os.path.abspath(output_path)}")

        # Clean up existing output file
        if os.path.exists(output_path):
            os.remove(output_path)
            print(f"🗑️ Removed existing {conversion_type} file: {output_path}")

        # Convert based on conversion type
        try:
            if conversion_type == 'solfa':
                result_path = convert_musicxml_to_solfa(musicxml_path, output_path)
            elif conversion_type == 'jazz':
                result_path = convert_musicxml_to_jazz(musicxml_path, output_path)
            else:  # augmented
                # Save musicxml_path as a temporary file for convert_musicxml_to_augmented
                temp_input_path = os.path.join(UPLOAD_FOLDER, f"temp_{base_name}.musicxml")
                with open(musicxml_path, 'rb') as f:
                    with open(temp_input_path, 'wb') as temp_f:
                        temp_f.write(f.read())
                result_path = convert_musicxml_to_augmented(None, output_path, input_path=temp_input_path)
                if os.path.exists(temp_input_path):
                    os.remove(temp_input_path)
                    print(f"🗑️ Removed temporary file: {temp_input_path}")
            time.sleep(0.1)  # Ensure file is written
            print(f"✅ {conversion_type.capitalize()} généré : {result_path}, expected: {output_path}, exists: {os.path.exists(result_path)}")
            print(f"📂 Contenu après {conversion_type} : {os.listdir(DEFAULT_OUTPUT_DIR)}")
            if result_path != output_path:
                print(f"❌ Path mismatch: result_path ({result_path}) != output_path ({output_path})")
                return jsonify({"error": f"Path mismatch: {result_path} != {output_path}"}), 500
        except Exception as e:
            print(f"❌ Erreur convert_musicxml_to_{conversion_type} : {e}")
            traceback.print_exc()
            return jsonify({"error": f"Erreur conversion en {conversion_type} : {e}"}), 500

        # Verify output file exists
        if not os.path.isfile(result_path):
            print(f"❌ File not found or not a file: {result_path}")
            print(f"📂 Contenu {DEFAULT_OUTPUT_DIR} : {os.listdir(DEFAULT_OUTPUT_DIR)}")
            return jsonify({"error": f"Fichier final introuvable ou invalide : {result_path}"}), 500

        # Send file
        print(f"📦 Envoi fichier : {result_path}")
        return send_file(
            result_path,
            mimetype='application/vnd.recordare.musicxml+xml',
            as_attachment=True,
            download_name=output_filename
        )

    except Exception as e:
        print(f"❌ Erreur globale convert_audio_to_solfa : {e}")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        for path in [audio_path, musicxml_path]:
            if os.path.exists(path):
                os.remove(path)
                print(f"🗑️ Fichier temporaire supprimé : {path}")

