import { Injectable, Inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap, catchError, exhaustMap, tap, first } from 'rxjs/operators';
import { from, Observable, of } from 'rxjs';
import { AuthenticationService } from '../../core/services/auth.service';
import { login, loginSuccess, loginFailure, logout, logoutSuccess, Register, RegisterSuccess, RegisterFailure } from './authentication.actions';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import { AuthfakeauthenticationService } from 'src/app/core/services/authfake.service';
import { UserService } from 'src/app/core/services/user.service';
import { User } from './auth.models';
import { NotificationService } from 'src/app/core/services/notification.service';

@Injectable()
export class AuthenticationEffects {

  Register$ = createEffect(() =>
    this.actions$.pipe(
      ofType(Register),
      exhaustMap(({ email, username, password }) => {
        // Seul le fake backend
        return this.userService.register({ email, username, password }).pipe(
          tap(() => this.router.navigate(['/auth/login'])), // effet secondaire
          map((user: User) => RegisterSuccess({ user })),   // Action NgRx
          catchError((error: any) => {
            const message = error?.error?.message || 'Erreur lors de l’inscription.';
            return of(RegisterFailure({ error: message })); // Action NgRx
          })
        );
      })
    )
  );

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(login),
      exhaustMap(({ email, password }) => {
        if (environment.defaultauth === "backend") {
          return this.AuthenticationService.login(email, password).pipe(
            map((user) => {
              if (user) {
                localStorage.setItem('currentUser', JSON.stringify(user));
                localStorage.setItem('token', user.token);
              }
              return loginSuccess({ user });
            }),
            tap(() => {
              this.notificationService.success('Connexion réussie !');
              this.router.navigate(['/dashboard']);
            }),
            catchError((error) => {
              this.notificationService.error('Échec de la connexion');
              return of(loginFailure({ error: error.message }));
            })
          );
        } else if (environment.defaultauth === "firebase") {
          return this.AuthfakeService.login(email, password).pipe(
            map((user) => loginSuccess({ user })),
            tap(() => {
              this.notificationService.success('Connexion réussie !');
              this.router.navigate(['/dashboard']);
            }),
            catchError((error) => {
              this.notificationService.error('Échec de la connexion');
              return of(loginFailure({ error: error.message }));
            })
          );
        }

        // Cas par défaut
        this.notificationService.error('Méthode d\'authentification non configurée');
        return of(loginFailure({ error: 'Authentication method not configured' }));
      })
    )
  );




  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(logout),
      tap(() => {
        // Perform any necessary cleanup or side effects before logging out
      }),
      exhaustMap(() => of(logoutSuccess()))
    )
  );

  constructor(
    @Inject(Actions) private actions$: Actions,
    private AuthenticationService: AuthenticationService,
    private AuthfakeService: AuthfakeauthenticationService,
    private userService: UserService,
    private notificationService: NotificationService,
    private router: Router) { }
}
