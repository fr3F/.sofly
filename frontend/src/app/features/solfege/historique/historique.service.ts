import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ActionItem {
    id: number;
    action: string;
    type: string;
    timestamp: string;
    user: string;
    details: string;
    filename: string;
}

@Injectable({
    providedIn: 'root'
})
export class HistoriqueService {
    private apiUrl = 'http://127.0.0.1:5000/api/historiques'; // URL de ton API Flask

    constructor(private http: HttpClient) { }

    getHistoriques(): Observable<ActionItem[]> {
        return this.http.get<ActionItem[]>(this.apiUrl);
    }

    addHistorique(data: Partial<ActionItem>): Observable<ActionItem> {
        return this.http.post<ActionItem>(this.apiUrl, data);
    }

    deleteHistorique(id: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`);
    }
}
