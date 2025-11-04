import { createFeatureSelector, createSelector } from '@ngrx/store';
import { FileConversionState } from './FileConversionState';

export const selectFileConversion = createFeatureSelector<FileConversionState>('baseconversion');

export const selectFile = createSelector(selectFileConversion, state => state.file);
export const selectType = createSelector(selectFileConversion, state => state.conversionType);
export const selectResult = createSelector(selectFileConversion, state => state.result);
export const selectLoading = createSelector(selectFileConversion, state => state.isLoading);
export const selectError = createSelector(selectFileConversion, state => state.error);

// ✅ Correction ici :
export const selectStems = createSelector(selectFileConversion, state => state.stems);
