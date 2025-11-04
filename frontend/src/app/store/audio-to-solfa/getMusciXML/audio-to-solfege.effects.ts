import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as AudioActions from './audio-to-solfege.actions';
import { catchError, from, map, mergeMap, of, switchMap, tap, withLatestFrom } from 'rxjs';
import { Store } from '@ngrx/store';
import { selectAudioState } from './audio-to-solfege.selectors';
import { AudioService } from 'src/app/features/solfege/audio to solfa/service/audio.service';
import { NotificationService } from 'src/app/core/services/notification.service';

@Injectable()
export class AudioEffects {
    constructor(
        private actions$: Actions,
        private audioService: AudioService,
        private store: Store,
        private notificationService: NotificationService
    ) { }

    // Charger un MusicXML existant (depuis filename)
    loadMusicXML$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AudioActions.loadMusicXML),
            mergeMap(({ filename }) =>
                this.audioService.getMusicXML(filename).pipe(
                    map((xml) => {
                        this.notificationService.success('MusicXML chargé avec succès');
                        return AudioActions.loadMusicXMLSuccess({ xml });
                    }),
                    catchError((err: any) => {
                        this.notificationService.error('Erreur lors du chargement du MusicXML');
                        return of(AudioActions.loadMusicXMLError({ error: err?.message || String(err) }));
                    })
                )
            )
        )
    );

    // Upload du fichier + conversion via backend -> renvoie xml (blob -> string)
    uploadFile$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AudioActions.uploadFile),
            tap(() => this.notificationService.info('Conversion en cours...')),
            withLatestFrom(this.store.select(selectAudioState)),
            switchMap(([, state]) => {
                if (!state.selectedFile) {
                    this.notificationService.error('Aucun fichier sélectionné');
                    return of(AudioActions.uploadFileError({ error: 'Aucun fichier sélectionné' }));
                }

                const fd = new FormData();
                fd.append('file', state.selectedFile);
                fd.append('conversionType', state.conversionType);

                // Choix de l'endpoint selon conversionType
                const api$ =
                    state.conversionType === 'jazz'
                        ? this.audioService.convertToJazz(fd)
                        : state.conversionType === 'augmented'
                            ? this.audioService.convertToAugmented(fd)
                            : this.audioService.convertToSolfa(fd);

                // api$ doit retourner Observable<Blob>
                return api$.pipe(
                    // transformer Blob -> string (MusicXML)
                    mergeMap((blob: Blob) =>
                        // using from to convert Promise to Observable
                        from(blob.arrayBuffer()).pipe(
                            map((buffer) => {
                                const xml = new TextDecoder('utf-8').decode(buffer);
                                this.notificationService.success('Fichier converti avec succès');
                                return AudioActions.uploadFileSuccess({ xml });
                            })
                        )
                    ),
                    catchError((err: any) => {
                        this.notificationService.error('Erreur lors de la conversion du fichier');
                        return of(AudioActions.uploadFileError({ error: err?.message || String(err) }));
                    })
                );
            })
        )
    );

    // upload Audio
    uploadAudio$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AudioActions.uploadAudio),
            tap(() => this.notificationService.info('Conversion audio en cours...')),
            withLatestFrom(this.store.select(selectAudioState)),
            switchMap(([, state]) => {
                if (!state.selectedFile) {
                    this.notificationService.error('Aucun fichier audio sélectionné');
                    return of(AudioActions.uploadAudioError({ error: 'Aucun fichier audio sélectionné' }));
                }

                const fd = new FormData();
                fd.append('file', state.selectedFile);
                fd.append('conversionType', state.conversionType);

                return this.audioService.convertAudioToSolfa(fd).pipe(
                    mergeMap((blob: Blob) =>
                        from(blob.arrayBuffer()).pipe(
                            map((buffer) => {
                                const xml = new TextDecoder('utf-8').decode(buffer);
                                this.notificationService.success('Audio converti en solfège avec succès');
                                return AudioActions.uploadAudioSuccess({ xml });
                            })
                        )
                    ),
                    catchError((err: any) => {
                        this.notificationService.error('Erreur lors de la conversion audio');
                        return of(AudioActions.uploadAudioError({ error: err?.message || String(err) }));
                    })
                );
            })
        )
    );
}