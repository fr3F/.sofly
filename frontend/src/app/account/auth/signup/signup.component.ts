import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Register } from 'src/app/store/Authentication/authentication.actions';
import { CommonModule } from '@angular/common';
import { NgbAlertModule } from '@ng-bootstrap/ng-bootstrap';
import { CameraComponent } from '../camera/camera.component';
import { NotificationService } from 'src/app/core/services/notification.service';

interface Compte {
  email: string;
  username: string;
  password: string;
  model_image_path?: string;
}

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    NgbAlertModule,
    CameraComponent
  ]
})
export class SignupComponent implements OnInit {
  data: Compte = { email: '', username: '', password: '' };
  signupForm!: FormGroup;
  submitted = false;
  error = '';
  successmsg = false;
  previewPhoto: string | ArrayBuffer | null = null;
  selectedImage?: File;
  year = new Date().getFullYear();

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private store: Store,
    private notificationService: NotificationService
  ) { }

  ngOnInit(): void {
    this.signupForm = this.formBuilder.group({
      username: [this.data.username, Validators.required],
      email: [this.data.email, [Validators.required, Validators.email]],
      password: [this.data.password, Validators.required]
    });

    this.loadInitialImage();
  }

  get f() { return this.signupForm.controls; }

  loadInitialImage(): void {
    if (this.data.model_image_path) {
      this.previewPhoto = `file://${this.data.model_image_path}`;
    }
  }

  onSubmit(): void {
    this.submitted = true;
    this.error = '';

    if (this.signupForm.invalid) {
      this.notificationService.warning('Veuillez remplir tous les champs correctement');
      return;
    }

    const email = this.f['email'].value;
    const username = this.f['username'].value;
    const password = this.f['password'].value;

    console.log("email", email);
    console.log("username", username);
    console.log("password", password);

    this.notificationService.info('Inscription en cours...');
    this.store.dispatch(Register({ email, username, password }));

    if (this.selectedImage) {
      console.log('Photo prête à être uploadée', this.selectedImage);
    }
  }

  onImageCaptured(imageFile: File): void {
    this.selectedImage = imageFile;
    console.log('Image capturée :', imageFile);
    this.notificationService.success('Image capturée avec succès');
  }
}