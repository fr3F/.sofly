import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, firstValueFrom, throwError, tap } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AudioService {
  private apiUrl = 'http://127.0.0.1:5000/api';  // URL de votre backend Flask

  constructor(private http: HttpClient) { }

  /**
   * Envoie un fichier audio au backend pour le convertir en MusicXML.
   */
  async sendAudioFile(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    try {
      // Utilisation de firstValueFrom pour convertir l'Observable en Promise
      const response = await firstValueFrom(
        this.http.post(`${this.apiUrl}/convert`, formData, {
          responseType: 'blob'
        })
      );
      return response;
    } catch (error) {
      console.error("Erreur lors de l'envoi du fichier pour la conversion:", error);

      // On peut lancer une erreur personnalisée ou afficher un message d'erreur
      throw new Error("Erreur de conversion audio. Veuillez réessayer.");
    }
  }



  /**
   * Récupère un fichier MusicXML (format texte).
   */
  getMusicXML(filename: string): Observable<string> {
    return this.http.get(`${this.apiUrl}/get_musicxml/${filename}`, {
      responseType: 'text'
    });
  }

  /**
   * Récupère la liste des musiques séparées.
   */
  getMusics(): Observable<{ [key: string]: string[] }> {
    return this.http.get<{ [key: string]: string[] }>(`${this.apiUrl}/musics`);
  }

  /**
   * Envoie un fichier audio pour le séparer en stems.
   */
  separateAudio(file: File, stems: number): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('stems', stems.toString());

    return this.http.post<any>(`${this.apiUrl}/separate`, formData);
  }

  getAudioUrl(filePath: string): string {
    return `${this.apiUrl}/${filePath.replace(/\\/g, '/')}`;
  }

  convertToJazz(formData: FormData): Observable<Blob> {
    return this.http
      .post(`${this.apiUrl}/convert-jazz`, formData, {
        responseType: 'blob',
      })
      .pipe(catchError(this.handleError));
  }
  convertToSolfa(formData: FormData) {
    return this.http.post(`${this.apiUrl}/convert-solfa`, formData, { responseType: 'blob' });
  }

  private handleError(error: HttpErrorResponse) {
    return throwError(() =>
      error.error?.error || 'Erreur lors de la conversion de la partition.'
    );
  }

  convertAudioToSolfa(formData: FormData): Observable<Blob> {
    return this.http.post(`${this.apiUrl}/convert-audio-to-solfa`, formData, {
      responseType: 'blob'
    });
  }


  convertToAugmented(formData: FormData): Observable<Blob> {
    return this.http.post(`${this.apiUrl}/augment`, formData, { responseType: 'blob' });
  }

  /*--------- STORE-----------*/

  // WAV -> MIDI
  wavToMidi(file: File): Observable<Blob> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post(`${this.apiUrl}/audio-to-midi`, formData, { responseType: 'blob' }).pipe(
      tap((blob: Blob) => {
        // Création d’un lien temporaire pour télécharger
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name.replace(/\.[^/.]+$/, "") + ".mid"; // ex: song.wav -> song.mid
        a.click();
        window.URL.revokeObjectURL(url); // libère la mémoire
      }),
      catchError(this.handleError)
    );
  }

  // MIDI -> MusicXML
  midiToMusicXML(file: File): Observable<Blob> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.apiUrl}/midi-to-musicxml`, formData, { responseType: 'blob' })
      .pipe(catchError(this.handleError));
  }

  // Audio -> Solfa / Jazz / Augmented
  convertAudio(file: File, type: 'solfa' | 'jazz' | 'augmented'): Observable<Blob> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('conversionType', type);

    const endpoint = 'convert-audio-to-solfa';

    // Récupérer le token du localStorage
    const token = localStorage.getItem('token');

    return this.http.post(`${this.apiUrl}/${endpoint}`, formData, {
      responseType: 'blob',
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    }).pipe(
      catchError(this.handleError)
    );
  }



}
