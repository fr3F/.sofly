import { Component, OnInit } from '@angular/core';
import { NomAudioService, SeparatedAudio } from './nom-audio.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-separated-files',
  templateUrl: './separated-files.component.html',
  styleUrls: ['./separated-files.component.css'],
  standalone: true,
  imports: [CommonModule]
})
export class SeparatedFilesComponent implements OnInit {

  separatedFiles: SeparatedAudio[] = [];
  utilisateurId!: number;

  constructor(private nomAudioService: NomAudioService) { }

  ngOnInit(): void {
    this.loadUtilisateur();
  }

  // Récupérer l'utilisateur depuis le localStorage
  loadUtilisateur() {
    const userString = localStorage.getItem('currentUser');
    if (!userString) {
      console.warn('Utilisateur non trouvé dans le localStorage');
      return;
    }

    try {
      const user = JSON.parse(userString);
      this.utilisateurId = user.user_id;
      console.log("Utilisateur ID:", this.utilisateurId);

      // Charger les fichiers séparés après avoir récupéré l'utilisateur
      this.loadSeparatedFiles();

    } catch (err) {
      console.error('Erreur lors du parsing du JSON', err);
    }
  }

  loadSeparatedFiles() {
    const userString = localStorage.getItem('currentUser');
    if (!userString) return;

    const user = JSON.parse(userString);
    const utilisateurId = user.user_id;

    this.nomAudioService.getSeparatedFiles(utilisateurId).subscribe({
      next: (data) => this.separatedFiles = data,
      error: (err) => console.error('Erreur récupération fichiers séparés', err)
    });
  }

  deleteFile(id: number): void {
    if (confirm('Voulez-vous vraiment supprimer ce fichier ?')) {
      this.nomAudioService.deleteFile(id).subscribe(() => {
        this.separatedFiles = this.separatedFiles.filter(f => f.id !== id);
      });
    }
  }
}
