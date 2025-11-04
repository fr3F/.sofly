import { Component, OnInit, OnDestroy } from "@angular/core";
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from "@angular/forms";

import { ActivatedRoute, Router, RouterLink, RouterModule } from "@angular/router";
import { Subscription } from "rxjs";

import { CommonModule } from "@angular/common";
import { Store } from "@ngrx/store";
import { login } from "src/app/store/Authentication/authentication.actions";
import { getError, getUser } from "src/app/store/Authentication/authentication-selector";
import { getLayoutState } from "src/app/store/layouts/layout.selector";

@Component({
  selector: "app-login",
  templateUrl: "./login.component.html",
  styleUrls: ["./login.component.scss"],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule
  ],
})
export class LoginComponent implements OnInit, OnDestroy {
  loginForm!: FormGroup;
  loading = false;
  submitted = false;
  error = "";
  returnUrl = "";
  year = new Date().getFullYear();

  private subscriptions = new Subscription();

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private store: Store
  ) { }

  ngOnInit(): void {
    this.loginForm = this.formBuilder.group({
      email: ["", [Validators.required, Validators.email]],
      password: ["", [Validators.required]],
    });

    this.returnUrl = this.route.snapshot.queryParams["returnUrl"] || "/";

    // Écoute erreurs de login dans le store
    this.subscriptions.add(
      this.store.select(getError).subscribe((error) => {
        this.error = error || "";
        this.loading = false;
      })
    );

    // Écoute succès login (user non null)
    this.subscriptions.add(
      this.store.select(getUser).subscribe((user) => {
        if (user) {
          this.router.navigate([this.returnUrl]);
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  // Getter pratique
  get f() {
    return this.loginForm.controls;
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;

    const { email, password } = this.loginForm.value;
    this.store.dispatch(login({ email, password }));
  }

  icon = "fas fa-eye";
  typeInput = "password";
  show = false;

  showPassword(): void {
    this.show = !this.show;
    this.icon = this.show ? "fas fa-eye-slash" : "fas fa-eye";
    this.typeInput = this.show ? "text" : "password";
  }
}
