import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, mergeMap, map } from 'rxjs/operators';
import { of } from 'rxjs';
import { CrudService } from 'src/app/core/services/crud.service';
import { fetchlistUser, fetchlistUserFail, fetchListUserSuccess } from './user.action';
import { User } from './user.model';
import { UserService } from 'src/app/core/services/user.service';

@Injectable()
export class UserEffects {
  fetchUserList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(fetchlistUser),
      mergeMap(({ search, page, size }) =>
        this.userService.getAll({ search, page, size }).pipe(
          map((response: any) => fetchListUserSuccess({ userList: response.users })),
          catchError((error) =>
            of(fetchlistUserFail({ error: error.message || 'Erreur inconnue' }))
          )
        )
      )
    )
  );

  constructor(private actions$: Actions, private userService: UserService) {}
}

