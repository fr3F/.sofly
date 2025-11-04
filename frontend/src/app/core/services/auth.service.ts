import { Injectable, signal } from '@angular/core';
import { getFirebaseBackend } from '../../authUtils';
import { User } from 'src/app/store/Authentication/auth.models';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthenticationService {

  // signal pour stocker l'utilisateur courant (initialisé depuis localStorage si dispo)
  private userJson = localStorage.getItem('currentUser');
  private user = this.userJson ? JSON.parse(this.userJson) : null;
  currentUser = signal<User | null>(this.user);

  constructor(private http: HttpClient) { }

  // getter simple pour accéder à la valeur
  get currentUserValue(): User | null {
    return this.currentUser();
  }

  login(email: string, password: string) {
    return this.http.post<User>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(
        map(user => {
          // sauvegarde en localStorage et mise à jour du signal
          localStorage.setItem('currentUser', JSON.stringify(user));
          this.currentUser.set(user);
          return user;
        })
      );
  }

  register(email: string, password: string) {
    return getFirebaseBackend().registerUser(email, password).then((user: User) => {
      // ici tu peux aussi mettre à jour le signal si tu veux connecter automatiquement après inscription
      this.currentUser.set(user);
      localStorage.setItem('currentUser', JSON.stringify(user));
      return user;
    });
  }

  resetPassword(email: string) {
    return getFirebaseBackend().forgetPassword(email).then((response: any) => {
      return response.data;
    });
  }

  logout() {
    // nettoyage localStorage + reset du signal
    localStorage.removeItem('currentUser');
    this.currentUser.set(null);
  }
}
