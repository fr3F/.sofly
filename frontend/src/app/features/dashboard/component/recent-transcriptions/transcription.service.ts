import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Transcription {
    title: string;
    date: string;
    duration: string;
    precision?: string;
    precisionColor?: string;
    iconBg: string;
    iconColor: string;
}

@Injectable({
    providedIn: 'root'
})
export class TranscriptionService {
    private apiUrl = 'http://127.0.0.1:5000/api/transcriptions/recent';

    constructor(private http: HttpClient) { }

    getRecent(userId: number, limit = 10): Observable<Transcription[]> {
        return this.http.get<{ transcriptions: Transcription[] }>(
            `${this.apiUrl}/user/${userId}?limit=${limit}`
        ).pipe(
            map(response => Array.isArray(response.transcriptions) ? response.transcriptions : [])
        );
    }
}