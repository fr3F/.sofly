import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

export interface SeparatedAudio {
    id: number;
    original_filename: string;
    stem_name: string;
    file_path: string;
    fichier_audio_id: number;
}

@Injectable({
    providedIn: 'root'
})
export class NomAudioService {

    private apiUrl = 'http://127.0.0.1:5000/api';

    constructor(private http: HttpClient) { }

    // On passe l'utilisateurId en paramètre
    getSeparatedFiles(utilisateurId: number): Observable<SeparatedAudio[]> {
        return this.http.get<SeparatedAudio[]>(`${this.apiUrl}/separated_files/${utilisateurId}`).pipe(
            map(files =>
                files.map(file => ({
                    ...file,
                    // remplacer chemin disque par URL API Flask pour lecture audio
                    file_path: `${this.apiUrl}/audio/${file.id}`
                }))
            )
        );
    }

    deleteFile(id: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/delete/${id}`);
    }
}
