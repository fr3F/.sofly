import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import feather from 'feather-icons';
import { PagetitleComponent } from 'src/app/shared/ui/pagetitle/pagetitle.component';
import { ChartCardComponent } from '../../component/chart-card/chart-card.component';
import { NoteChartComponent } from '../../component/note-chart/note-chart/note-chart.component';
import { RecentTranscriptionsComponent } from 'src/app/features/dashboard/component/recent-transcriptions/recent-transcriptions.component';
import { CommonModule } from '@angular/common';

interface Note {
  cle_note: string;
  nombre_occurence: number;
}

@Component({
  selector: 'app-dashboard-page',
  templateUrl: './dashboard-page.component.html',
  styleUrls: ['./dashboard-page.component.css'],
  standalone: true,
  imports: [
    CommonModule,
    PagetitleComponent,
    ChartCardComponent,
    NoteChartComponent,
    RecentTranscriptionsComponent
  ]
})
export class DashboardPageComponent implements OnInit {
  chartData: number[] = [];
  chartLabels: string[] = [];
  notes: Note[] = [];
  isLoading: boolean = true;
  error: string | null = null;
  currentUserId!: number;

  constructor(private http: HttpClient) {
    feather.replace();
  }

  ngOnInit(): void {
    try {
      this.currentUserId = this.getCurrentUserId();
      console.log('User ID récupéré:', this.currentUserId);
    } catch (error) {
      this.error = 'Utilisateur non connecté';
      this.isLoading = false;
      return;
    }

    this.isLoading = true;

    this.http.get<{ status: string; data: Note[] }>(
      `http://127.0.0.1:5000/api/chart/notes/user/${this.currentUserId}`
    ).subscribe(
      (response) => {
        console.log("data", response);
        this.isLoading = false;
        if (response.status === 'success' && response.data) {
          this.notes = response.data;
          this.chartLabels = this.notes.map((note) => note.cle_note);
          this.chartData = this.notes.map((note) => note.nombre_occurence);
        } else {
          this.error = 'Données invalides reçues de l\'API';
        }
      },
      (error) => {
        this.isLoading = false;
        this.error = 'Erreur lors du chargement des notes: ' + error.message;
        console.error('Erreur:', error);
      }
    );
  }

  private getCurrentUserId(): number {
    const currentUserStr = localStorage.getItem('currentUser');
    if (currentUserStr) {
      const currentUser = JSON.parse(currentUserStr);
      if (currentUser && currentUser.user_id) {
        return currentUser.user_id;
      }
    }
    throw new Error('userId non trouvé dans localStorage');
  }
}