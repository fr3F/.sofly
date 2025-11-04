import logging
import os
import traceback
import xml.etree.ElementTree as ET
from charset_normalizer import from_bytes

# Configuration du logging (si non défini globalement)
logger = logging.getLogger(__name__)

def convert_musicxml_to_augmented(file_storage=None, output_path=None, input_path=None):
    """Convert MusicXML to augmented notation by adding sharps to specified notes."""
    notes_to_augment = {'C', 'D', 'F', 'G', 'A'}

    try:
        logger.info(f"🎶 Début conversion augmentée : output={output_path}, input_path={input_path}")

        # Lire le contenu MusicXML
        if file_storage is not None:
            logger.debug("📄 Lecture depuis FileStorage")
            raw_bytes = file_storage.read()
        elif input_path is not None:
            logger.debug(f"📄 Lecture depuis fichier : {input_path}")
            if not os.path.exists(input_path):
                logger.error(f"❌ Fichier d'entrée non trouvé : {input_path}")
                raise ValueError(f"Fichier d'entrée non trouvé : {input_path}")
            with open(input_path, 'rb') as f:
                raw_bytes = f.read()
        else:
            logger.error("❌ Ni file_storage ni input_path fourni")
            raise ValueError("Un file_storage ou un input_path doit être fourni")

        # Détecter l'encodage
        detected = from_bytes(raw_bytes).best()
        if detected is None:
            logger.error("❌ Impossible de détecter l'encodage")
            raise ValueError("Impossible de détecter l'encodage")

        xml_content = detected.decoded
        logger.debug("✅ Contenu XML décodé")

        # Parser le contenu XML
        root = ET.fromstring(xml_content)
        tree = ET.ElementTree(root)
        logger.debug("✅ Arbre XML créé")

        # Gérer les namespaces
        namespace = ''
        if root.tag.startswith('{'):
            namespace = root.tag.split('}')[0].strip('{')
        ns = {'ns': namespace} if namespace else {}
        if namespace:
            ET.register_namespace('', namespace)
        logger.debug(f"🔍 Namespace détecté : {namespace}")

        # Augmenter les notes spécifiées
        for note in root.findall('.//ns:note', ns):
            pitch = note.find('ns:pitch', ns)
            if pitch is not None:
                step = pitch.find('ns:step', ns)
                if step is not None and step.text in notes_to_augment:
                    alter = pitch.find('ns:alter', ns)
                    if alter is None:
                        alter = ET.SubElement(pitch, f'{{{namespace}}}alter' if namespace else 'alter')
                    alter.text = '1'
                    logger.debug(f"🎵 Note {step.text} augmentée avec alter=1")

        # Écrire le fichier modifié
        os.makedirs(os.path.dirname(output_path), exist_ok=True)  # Créer le répertoire de sortie si nécessaire
        tree.write(output_path, encoding='utf-8', xml_declaration=True)
        logger.info(f"✅ MusicXML augmenté écrit : {output_path}, existe : {os.path.exists(output_path)}")
        return output_path

    except ET.ParseError as e:
        logger.error(f"❌ Erreur XML : fichier mal formé — {str(e)}")
        raise ValueError(f"Erreur XML : fichier mal formé — {str(e)}")
    except Exception as e:
        logger.error(f"❌ Erreur lors du traitement MusicXML : {str(e)}")
        logger.debug(traceback.format_exc())
        raise ValueError(f"Erreur lors du traitement MusicXML : {str(e)}")

# Autres fonctions (par ex., convert_musicxml_to_jazz, convert_musicxml_to_solfa) devraient également importer os si nécessaire