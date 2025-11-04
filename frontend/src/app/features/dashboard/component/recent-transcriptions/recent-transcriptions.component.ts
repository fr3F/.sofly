import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Transcription, TranscriptionService } from './transcription.service';

@Component({
  selector: 'app-recent-transcriptions',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './recent-transcriptions.component.html',
  styleUrls: ['./recent-transcriptions.component.scss']
})
export class RecentTranscriptionsComponent implements OnInit {
  @Input() userId!: number;
  @Input() limit: number = 10;

  transcriptions: Transcription[] = [];
  showAll = false;

  constructor(private transcriptionService: TranscriptionService) { }

  ngOnInit() {
    if (!this.userId) {
      console.error('userId est requis pour RecentTranscriptionsComponent');
      return;
    }
    this.loadTranscriptions();
  }

  loadTranscriptions() {
    this.transcriptionService.getRecent(this.userId, this.limit).subscribe({
      next: (data) => {
        if (Array.isArray(data)) {
          this.transcriptions = data;
          console.log('Transcriptions chargées:', this.transcriptions);
        } else {
          this.transcriptions = [];
          console.error('Données reçues invalides', data);
        }
      },
      error: (err) => {
        console.error('Erreur API Transcriptions:', err);
        this.transcriptions = [];
      }
    });
  }
}