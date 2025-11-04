import { createAction, props } from '@ngrx/store';

export const setFile = createAction(
    '[Conversion] Set File',
    props<{ file: File | null }>()
);

export const setType = createAction(
    '[Conversion] Set Type',
    props<{ conversionType: string | null }>()
);

export const startConversion = createAction('[Conversion] Start');

export const conversionSuccess = createAction(
    '[Conversion] Success',
    props<{ result: any }>()
);

export const conversionFailure = createAction(
    '[Conversion] Failure',
    props<{ error: any }>()
);

export const setStems = createAction(
    '[Conversion] Set Stems',
    props<{ stems: number }>()
);
