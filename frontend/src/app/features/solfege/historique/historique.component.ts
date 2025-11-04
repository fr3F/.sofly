import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { PagetitleComponent } from 'src/app/shared/ui/pagetitle/pagetitle.component';

interface FichierAudio {
  id: number;
  nom: string;
  chemin: string;
  format: string;
  duration: string;
  date_upload: string;
}

interface ActionItem {
  id: number;
  action: string;
  type: 'create' | 'modify' | 'delete' | 'access';
  timestamp: string;
  user: string;
  details: string;
  filename: string;
  fichier_audio?: FichierAudio;
}

@Component({
  selector: 'app-historique',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, PagetitleComponent],
  templateUrl: './historique.component.html',
})
export class HistoriqueComponent implements OnInit {
  historiques: ActionItem[] = [];
  filteredData: ActionItem[] = [];

  searchTerm = '';
  filterType: 'all' | 'create' | 'modify' | 'delete' | 'access' = 'all';
  filterDate: 'all' | 'today' | 'week' | 'month' = 'all';
  filterExtension: string = 'all';
  extensionsList: string[] = [];

  currentPage = 1;
  itemsPerPage = 5;
  loading = false;

  private apiUrl = 'http://127.0.0.1:5000/api';
  private userId: number | null = null;

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.getUserIdFromLocalStorage();
    if (this.userId) {
      this.fetchHistoriques();
    } else {
      console.error('Aucun utilisateur connecté (user_id non trouvé dans localStorage)');
      this.loading = false;
    }
  }

  private getUserIdFromLocalStorage(): void {
    console.log("---");

    const currentUserStr = localStorage.getItem('currentUser');
    console.log("---", currentUserStr);

    if (currentUserStr) {
      try {
        const userData = JSON.parse(currentUserStr);
        this.userId = userData.user_id;
        console.log(`Utilisateur connecté: ${this.userId}`);
      } catch (error) {
        console.error('Erreur parsing localStorage:', error);
      }
    }
  }

  fetchHistoriques(): void {
    if (!this.userId) {
      console.error('Impossible de récupérer les historiques: user_id manquant');
      return;
    }

    this.loading = true;
    const url = `${this.apiUrl}/historiques/user/${this.userId}`;

    this.http.get<ActionItem[]>(url).subscribe({
      next: (data) => {
        this.historiques = data;
        this.filteredData = [...data];
        this.extractExtensions();
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur API historiques', err);
        this.loading = false;
      }
    });
  }

  private extractExtensions(): void {
    const extsSet = new Set<string>();
    this.historiques.forEach(item => {
      if (item.fichier_audio?.nom) {
        const parts = item.fichier_audio.nom.split('.');
        if (parts.length > 1) {
          const ext = parts.pop()?.toLowerCase();
          if (ext) extsSet.add(ext);
        }
      }
    });
    this.extensionsList = Array.from(extsSet).sort();
  }

  formatDate(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  get paginatedData(): ActionItem[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredData.slice(start, start + this.itemsPerPage);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredData.length / this.itemsPerPage);
  }

  getActionIcon(type: string): string {
    const icons: Record<string, string> = {
      create: 'fa-file-circle-plus',
      modify: 'fa-file-pen',
      delete: 'fa-file-circle-xmark',
      access: 'fa-file-export'
    };
    return icons[type] || 'fa-file';
  }

  filterData(): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    this.filteredData = this.historiques.filter(item => {
      // Recherche
      const matchesSearch =
        (item.action?.toLowerCase().includes(this.searchTerm.toLowerCase()) ?? false) ||
        (item.details?.toLowerCase().includes(this.searchTerm.toLowerCase()) ?? false) ||
        (item.user?.toLowerCase().includes(this.searchTerm.toLowerCase()) ?? false);

      // Filtre type
      const matchesType = this.filterType === 'all' || item.type === this.filterType;

      // Filtre date
      const itemDate = new Date(item.timestamp);
      let matchesDate = true;

      if (this.filterDate === 'today') {
        matchesDate = itemDate.toDateString() === today.toDateString();
      } else if (this.filterDate === 'week') {
        const weekAgo = new Date(today);
        weekAgo.setDate(today.getDate() - 6);
        matchesDate = itemDate >= weekAgo && itemDate <= new Date(today.getTime() + 86400000 - 1);
      } else if (this.filterDate === 'month') {
        const monthAgo = new Date(today);
        monthAgo.setMonth(today.getMonth() - 1);
        matchesDate = itemDate >= monthAgo && itemDate <= new Date(today.getTime() + 86400000 - 1);
      }

      // Filtre extension
      let matchesExtension = true;
      if (this.filterExtension !== 'all' && item.fichier_audio?.nom) {
        const ext = item.fichier_audio.nom.split('.').pop()?.toLowerCase();
        matchesExtension = ext === this.filterExtension.toLowerCase();
      }

      return matchesSearch && matchesType && matchesDate && matchesExtension;
    });

    this.currentPage = 1;
  }

  deleteAction(item: ActionItem): void {
    if (!confirm(`Voulez-vous vraiment supprimer l'action "${item.action}" ?`)) {
      return;
    }

    this.http.delete(`${this.apiUrl}/historiques/${item.id}`).subscribe({
      next: () => {
        this.historiques = this.historiques.filter(h => h.id !== item.id);
        this.filterData();
      },
      error: (err) => console.error('Erreur suppression', err)
    });
  }

  prevPage(): void {
    if (this.currentPage > 1) this.currentPage--;
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) this.currentPage++;
  }

  downloadFile(filename: string): void {
    alert(`Téléchargement de ${filename}`);
  }
}