import { createAction, props } from '@ngrx/store';

export const setSelectedFile = createAction(
    '[Audio] Set Selected File',
    props<{ file: File | null }>()
);

export const setConversionType = createAction(
    '[Audio] Set Conversion Type',
    props<{ conversionType: 'solfa' | 'jazz' | 'augmented' }>()
);

export const loadMusicXML = createAction(
    '[Audio] Load MusicXML',
    props<{ filename: string }>()
);

export const loadMusicXMLSuccess = createAction(
    '[Audio] Load MusicXML Success',
    props<{ xml: string }>()
);

export const loadMusicXMLError = createAction(
    '[Audio] Load MusicXML Error',
    props<{ error: string }>()
);

export const uploadFile = createAction('[Audio] Upload File');

export const uploadFileSuccess = createAction(
    '[Audio] Upload File Success',
    props<{ xml: string }>()
);

export const uploadFileError = createAction(
    '[Audio] Upload File Error',
    props<{ error: string }>()
);

// upload Audio
export const uploadAudio = createAction('[Audio] Upload Audio');

export const uploadAudioSuccess = createAction(
    '[Audio] Upload Audio Success',
    props<{ xml: string }>()
);

export const uploadAudioError = createAction(
    '[Audio] Upload Audio Error',
    props<{ error: string }>()
);
