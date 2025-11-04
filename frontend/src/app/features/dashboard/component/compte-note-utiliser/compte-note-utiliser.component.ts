import { CommonModule } from '@angular/common';
import { Component, AfterViewInit, Input } from '@angular/core';
import { Chart } from 'chart.js/auto';
import feather from 'feather-icons';
export interface Note {
  label: string;       // C, D, E, ...
  name: string;        // Do, Ré, Mi, ...
  occurrences: number; // 20, 15, 12, ...
  color: string;       // Couleur Tailwind, ex: 'indigo-600'
}
@Component({
  selector: 'app-compte-note-utiliser',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './compte-note-utiliser.component.html',
  styleUrl: './compte-note-utiliser.component.css'
})
export class CompteNoteUtiliserComponent {

  @Input() notes: Note[] = [];


}
