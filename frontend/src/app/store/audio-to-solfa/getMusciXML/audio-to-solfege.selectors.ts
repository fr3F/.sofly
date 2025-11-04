import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AudioToSolfegeState } from './audio-to-solfege.model';
import { audioFeatureKey } from './audio-to-solfege.reducer';

export const selectAudioState =
    createFeatureSelector<AudioToSolfegeState>(audioFeatureKey);

export const selectIsLoading = createSelector(
    selectAudioState,
    (s) => s.isLoading
);

export const selectErrorMessage = createSelector(
    selectAudioState,
    (s) => s.errorMessage
);

export const selectSelectedFile = createSelector(
    selectAudioState,
    (s) => s.selectedFile
);

export const selectConversionType = createSelector(
    selectAudioState,
    (s) => s.conversionType
);

export const selectMusicXML = createSelector(
    selectAudioState,
    (s) => s.musicXML
);
