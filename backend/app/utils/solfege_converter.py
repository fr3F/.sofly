# utils/solfege_converter.py

note_to_solfege = {
    'C': 'Do', 'C#': 'Do#', 'Db': 'Réb',
    'D': 'Ré', 'D#': 'Ré#', 'Eb': 'Mib',
    'E': 'Mi', 'F': 'Fa', 'F#': 'Fa#', 'Gb': 'Solb',
    'G': 'Sol', 'G#': 'Sol#', 'Ab': 'Lab',
    'A': 'La', 'A#': 'La#', 'Bb': 'Sib',
    'B': 'Si'
}

def convertir_accords_en_solfege(accords):
    solfege = []
    for accord in accords:
        i = 1
        if len(accord) > 1 and accord[1] in ['#', 'b']:
            i = 2
        fondamentale = accord[:i]
        reste = accord[i:]
        solfa = note_to_solfege.get(fondamentale, fondamentale)
        solfege.append(f"{solfa}{reste}")
    return solfege
