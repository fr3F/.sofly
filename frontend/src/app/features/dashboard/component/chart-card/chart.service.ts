import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ChartData {
    labels: string[];
    data: number[];
}

@Injectable({
    providedIn: 'root'
})
export class ChartService {
    private apiUrl = 'http://127.0.0.1:5000/api/chart/files-count';

    constructor(private http: HttpClient) { }

    getFilesCount(period: 'day' | 'month' | 'year', userId: number): Observable<ChartData> {
        return this.http.get<ChartData>(`${this.apiUrl}/${period}/user/${userId}`);
    }
}
