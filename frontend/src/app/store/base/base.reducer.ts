import { createReducer, on } from '@ngrx/store';
import { initialFileConversionState } from './FileConversionState';
import * as ConversionActions from './base.action';

export const conversionReducer = createReducer(
    initialFileConversionState,
    on(ConversionActions.setFile, (state, { file }) => ({ ...state, file })),
    on(ConversionActions.setType, (state, { conversionType }) => ({ ...state, conversionType })),
    on(ConversionActions.startConversion, (state) => ({ ...state, isLoading: true, error: null })),
    on(ConversionActions.conversionSuccess, (state, { result }) => ({
        ...state,
        isLoading: false,
        result
    })),
    on(ConversionActions.conversionFailure, (state, { error }) => ({
        ...state,
        isLoading: false,
        error
    })),
    on(ConversionActions.setStems, (state, { stems }) => ({
        ...state,
        stems
    }))
);
