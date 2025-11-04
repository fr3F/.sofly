import { createReducer, on } from '@ngrx/store';
import * as AudioActions from './audio-to-solfege.actions';
import { initialAudioToSolfegeState } from './audio-to-solfege.model';

export const audioFeatureKey = 'audio';

export const audioReducer = createReducer(
    initialAudioToSolfegeState,

    on(AudioActions.setSelectedFile, (state, { file }) => ({
        ...state,
        selectedFile: file
    })),

    on(AudioActions.setConversionType, (state, { conversionType }) => ({
        ...state,
        conversionType
    })),

    on(AudioActions.loadMusicXML, (state) => ({
        ...state,
        isLoading: true,
        errorMessage: null,
        musicXML: null
    })),

    on(AudioActions.loadMusicXMLSuccess, (state, { xml }) => ({
        ...state,
        isLoading: false,
        musicXML: xml
    })),

    on(AudioActions.loadMusicXMLError, (state, { error }) => ({
        ...state,
        isLoading: false,
        errorMessage: error
    })),

    on(AudioActions.uploadFile, (state) => ({
        ...state,
        isLoading: true,
        errorMessage: null
    })),

    on(AudioActions.uploadFileSuccess, (state, { xml }) => ({
        ...state,
        isLoading: false,
        musicXML: xml
    })),

    on(AudioActions.uploadFileError, (state, { error }) => ({
        ...state,
        isLoading: false,
        errorMessage: error
    })),

    //Upload Audio

    on(AudioActions.uploadAudio, (state) => ({
        ...state,
        isLoading: true,
        errorMessage: null
    })),

    on(AudioActions.uploadAudioSuccess, (state, { xml }) => ({
        ...state,
        isLoading: false,
        musicXML: xml
    })),

    on(AudioActions.uploadAudioError, (state, { error }) => ({
        ...state,
        isLoading: false,
        errorMessage: error
    })),

);
