import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { switchMap, withLatestFrom, map, catchError, tap } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { of, Observable } from 'rxjs';
import { Action } from '@ngrx/store';
import * as ConversionActions from './base.action';
import { selectFileConversion, selectStems } from './base.selector';
import { AudioService } from 'src/app/features/solfege/audio to solfa/service/audio.service';
import { NotificationService } from 'src/app/core/services/notification.service';

@Injectable()
export class BaseEffects {
    constructor(
        private actions$: Actions,
        private store: Store,
        private audioService: AudioService,
        private notificationService: NotificationService
    ) { }

    convert$ = createEffect((): Observable<Action> =>
        this.actions$.pipe(
            ofType(ConversionActions.startConversion),
            tap(() => this.notificationService.info('Démarrage de la conversion...')),
            withLatestFrom(
                this.store.select(selectFileConversion),
                this.store.select(selectStems)
            ),
            switchMap(([_, fileState, stems]) => {
                if (!fileState?.file || !fileState?.conversionType) {
                    this.notificationService.error('Aucun fichier ou type de conversion sélectionné');
                    return of(
                        ConversionActions.conversionFailure({
                            error: 'No file or conversion type selected',
                        })
                    );
                }

                const ext = fileState.file.name.split('.').pop()?.toLowerCase() ?? '';
                const conversionType = fileState.conversionType;
                const key = `${ext}:${conversionType}`;

                // Map des handlers
                const handlers: Record<string, () => Observable<any>> = {
                    'wav:midi': () => this.audioService.wavToMidi(fileState.file),
                    // 'midi:musicxml': () => this.audioService.midiToMusicXML(fileState.file),
                    'mid:musicxml': () => this.audioService.midiToMusicXML(fileState.file),
                    'wav:musicxml': () => this.audioService.convertAudio(fileState.file, 'musicxml' as any),
                    'mp3:separate': () => this.audioService.separateAudio(fileState.file, stems ?? 2),
                };

                let apiCall: Observable<any> | null = null;

                if (handlers[key]) {
                    apiCall = handlers[key]();
                } else if (['solfa', 'jazz', 'augmented'].includes(conversionType)) {
                    apiCall = this.audioService.convertAudio(
                        fileState.file,
                        conversionType as 'solfa' | 'jazz' | 'augmented'
                    );
                }

                if (!apiCall) {
                    const errorMsg = `Conversion non supportée: ${ext} → ${conversionType}`;
                    this.notificationService.error(errorMsg);
                    return of(
                        ConversionActions.conversionFailure({
                            error: `Unsupported conversion: ${ext} → ${conversionType}`,
                        })
                    );
                }

                return apiCall.pipe(
                    map((result: Blob) => {
                        this.notificationService.success('Conversion réussie !');
                        return ConversionActions.conversionSuccess({ result });
                    }),
                    catchError((err: any) => {
                        this.notificationService.error('Erreur lors de la conversion');
                        return of(
                            ConversionActions.conversionFailure({
                                error: err?.message || 'Erreur de conversion',
                            })
                        );
                    })
                );
            })
        )
    );
}