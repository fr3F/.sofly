import { CommonModule } from '@angular/common';
import { Component, Output, Input, EventEmitter, ViewChild, ElementRef, AfterViewInit, OnDestroy, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-camera',
  standalone: true,
  templateUrl: './camera.component.html',
  styleUrls: ['./camera.component.css'],
  imports: [CommonModule, ReactiveFormsModule, FormsModule]
})
export class CameraComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('videoElement') videoElement: ElementRef<HTMLVideoElement> | null = null;
  @ViewChild('canvasElement') canvasElement: ElementRef<HTMLCanvasElement> | null = null;

  capturedImage: string | null = null;
  isCapture: boolean = false;

  @Input() username: string = '';
  @Output() imageCaptured = new EventEmitter<File>();

  private mediaStream: MediaStream | null = null;

  ngOnInit(): void { }

  get hideCamera(): boolean {
    return this.username.trim() === '';
  }

  ngAfterViewInit(): void {
    this.startCamera();
  }

  ngOnDestroy(): void {
    this.stopCamera();
  }

  /** Initialise la caméra avec gestion d’erreurs */
  startCamera(): void {
    // Vérifier si la caméra est déjà utilisée
    navigator.mediaDevices.enumerateDevices()
      .then(devices => {
        const videoDevices = devices.filter(device => device.kind === 'videoinput');
        if (videoDevices.length === 0) {
          console.error('Aucune caméra disponible');
          alert('Aucune caméra disponible');
          return;
        }

        // Demander l'accès à la caméra
        navigator.mediaDevices.getUserMedia({ video: true })
          .then(stream => {
            this.mediaStream = stream;
            if (this.videoElement) {
              this.videoElement.nativeElement.srcObject = stream;
            }
            this.isCapture = true;
          })
          .catch(err => {
            console.error('Erreur caméra: ', err);
            if (err.name === 'NotReadableError') {
              alert('La caméra est peut-être déjà utilisée par une autre application.');
            } else if (err.name === 'NotAllowedError') {
              alert('Vous devez autoriser l\'accès à la caméra.');
            } else {
              alert('Erreur lors de l\'accès à la caméra.');
            }
          });
      })
      .catch(err => {
        console.error('Erreur lors de l\'énumération des appareils: ', err);
        alert('Impossible de lister les appareils de caméra.');
      });
  }


  /** Stop le flux de la caméra */
  stopCamera(): void {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
    }
  }

  /** Capture une image depuis le flux vidéo */
  captureCamera(): void {
    if (!this.videoElement || !this.canvasElement) return;

    const video = this.videoElement.nativeElement;
    const canvas = this.canvasElement.nativeElement;
    const context = canvas.getContext('2d');

    if (!context) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    this.capturedImage = canvas.toDataURL('image/png');
    const fileName = `${this.username || 'anonymous'}-captured.png`;
    this.imageCaptured.emit(this.dataURLtoFile(this.capturedImage, fileName));
  }

  /** Convertit un dataURL en File */
  dataURLtoFile(dataURL: string, filename: string): File {
    const arr = dataURL.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1];
    if (!mime) throw new Error('Format de dataURL invalide');

    const bstr = atob(arr[1]);
    const u8arr = new Uint8Array(bstr.length);
    for (let i = 0; i < bstr.length; i++) {
      u8arr[i] = bstr.charCodeAt(i);
    }

    return new File([u8arr], filename, { type: mime });
  }

  /** Supprime l’image capturée */
  deleteCapture(): void {
    this.capturedImage = null;
  }
}
