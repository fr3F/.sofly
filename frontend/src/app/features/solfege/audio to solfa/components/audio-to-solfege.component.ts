import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { OpenSheetMusicDisplay } from 'opensheetmusicdisplay';
import * as ConversionActions from 'src/app/store/base/base.action';
import * as ConversionSelectors from 'src/app/store/base/base.selector';
import { PdfService } from '../service/pdf.service';
import { SeparatedFilesComponent } from '../../separated-files/separated-files.component';

@Component({
  selector: 'app-audio-to-solfege',
  standalone: true,
  imports: [CommonModule, FormsModule, SeparatedFilesComponent],
  templateUrl: './audio-to-solfege.component.html',
  styleUrls: ['./audio-to-solfege.component.css']
})
export class AudioToSolfegeComponent implements AfterViewInit, OnDestroy {

  @ViewChild('osmdContainer', { static: true }) osmdContainer!: ElementRef<HTMLDivElement>;
  @ViewChild('audioFileInput') audioFileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('audioPlayer') audioPlayer!: ElementRef<HTMLAudioElement>;

  private osmd!: OpenSheetMusicDisplay;
  private sub = new Subscription();

  selectedFileName = '';
  hasScore = false;
  isMusicXMLFile = false;
  availableConversions: string[] = [];
  musicxml = ['solfa', 'jazz'];
  selectedStems = 2;
  selectedType: string | null = null;

  // Sélecteurs NgRx
  isLoading$ = this.store.select(ConversionSelectors.selectLoading);
  errorMessage$ = this.store.select(ConversionSelectors.selectError);
  selectedFile$ = this.store.select(ConversionSelectors.selectFile);
  conversionType$ = this.store.select(ConversionSelectors.selectType);
  result$ = this.store.select(ConversionSelectors.selectResult);

  constructor(private store: Store, private pdfService: PdfService) { }

  ngAfterViewInit(): void {
    this.osmd = new OpenSheetMusicDisplay(this.osmdContainer?.nativeElement, {
      backend: 'svg',
      drawTitle: true,
      drawingParameters: 'compacttight',
      autoBeam: true
    });

    const s = this.result$.subscribe(async (blob) => {
      if (!blob) return;

      // Vérifie que blob est un Blob valide
      const isBlob = blob instanceof Blob;
      const mimeType = isBlob ? blob.type : '';

      if (this.isMusicXMLFile || mimeType.includes('xml')) {
        // --- MusicXML ---
        const reader = new FileReader();
        reader.onload = async () => {
          const xmlText = reader.result as string;
          await this.osmd.load(xmlText);
          this.osmd.EngravingRules.RenderLyrics = true;
          this.osmd.zoom = 0.9;
          this.osmd.render();
          setTimeout(() => {
            this.osmd.updateGraphic();
            this.hasScore = true;
          }, 50);
        };
        reader.readAsText(blob);

      } else if (isBlob) {
        // --- Audio ---
        const url = URL.createObjectURL(blob);
        this.audioPlayer.nativeElement.src = url;
        this.audioPlayer.nativeElement.play().catch(err => console.warn('Impossible de lancer la lecture audio:', err));
        this.hasScore = false;

      } else {
        console.warn('Le fichier reçu n’est pas un Blob valide', blob);
      }
    });


    this.sub.add(s);
  }



  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  // Réinitialiser le champ fichier
  private clearFileInput(): void {
    if (this.audioFileInput) this.audioFileInput.nativeElement.value = '';
    this.selectedFileName = '';
    this.isMusicXMLFile = false;
    this.store.dispatch(ConversionActions.setFile({ file: null }));
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    this.availableConversions = [];
    if (!file) {
      this.clearFileInput();
      return;
    }

    this.selectedFileName = file.name;
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    this.isMusicXMLFile = ext === 'musicxml' || ext === 'xml';

    if (ext === 'wav') {
      this.availableConversions = this.musicxml;
    } else if (ext === 'mp3') {
      this.availableConversions = ['separate', ...this.musicxml];
    } else {
      this.availableConversions = this.musicxml;
    }

    this.store.dispatch(ConversionActions.setFile({ file }));
    this.selectedStems = 2; // reset à 2 stems par défaut
    this.store.dispatch(ConversionActions.setStems({ stems: this.selectedStems }));
  }

  onTypeChange(type: 'solfa' | 'jazz' | 'augmented' | 'midi' | 'musicxml' | 'separate'): void {
    this.selectedType = type;
    this.store.dispatch(ConversionActions.setType({ conversionType: type }));
  }


  onStemsChange(value: string) {
    const stems = Number(value);
    this.store.dispatch(ConversionActions.setStems({ stems }));
  }

  uploadFile(): void {
    console.log("uploadFile déclenché !");
    let selectedFile: File | null = null;
    let conversionType: string | null = null;
    let stems = 2;

    // Récupération synchronisée des sélecteurs
    this.selectedFile$.subscribe(f => selectedFile = f).unsubscribe();
    this.conversionType$.subscribe(t => conversionType = t as any).unsubscribe();
    this.store.select(ConversionSelectors.selectStems)
      .subscribe(s => stems = s ?? 2)
      .unsubscribe();

    console.log("=== Upload Start ===");
    console.log("Fichier sélectionné :", selectedFile);
    console.log("Type de conversion :", conversionType);
    console.log("Nombre de stems :", stems);

    if (!selectedFile || !conversionType) {
      console.warn("Aucun fichier ou type de conversion sélectionné !");
      return;
    }

    const ext = selectedFile.name.split('.').pop()?.toLowerCase() ?? '';
    console.log("Extension du fichier :", ext);

    switch (true) {
      case ext === 'mp3' && conversionType === 'separate':
        console.log("Cas MP3 → Séparation stems");
        this.store.dispatch(ConversionActions.startConversion());
        break;

      case ext === 'wav' && conversionType === 'midi':
        console.log("Cas WAV → MIDI");
        this.store.dispatch(ConversionActions.startConversion());
        break;

      case ext === 'wav' && conversionType === 'musicxml':
        console.log("Cas WAV → MusicXML");
        this.store.dispatch(ConversionActions.startConversion());
        break;

      // case ext === 'mid' && conversionType === 'musicxml':
      //   console.log("Cas MIDI → MusicXML");
      //   this.store.dispatch(ConversionActions.startConversion());
      //   break;


      case ['solfa', 'jazz', 'augmented'].includes(conversionType):
        console.log(`Cas Audio/MusicXML → ${conversionType.toUpperCase()}`);
        this.store.dispatch(ConversionActions.startConversion());
        break;

      default:
        console.warn("Conversion non supportée :", conversionType);
        return;
    }

    // Afficher le token JWT
    const token = localStorage.getItem('token');
    console.log("Token JWT :", token);

    this.clearFileInput();
    console.log("=== Upload End ===");
  }


  downloadPDF(): void {
    this.pdfService.exportElementToPdf(this.osmdContainer.nativeElement, 'partition.pdf');
  }
}
