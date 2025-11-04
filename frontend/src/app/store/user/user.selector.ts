import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UserState } from './user.reducer';

export const selectUserFeature = createFeatureSelector<UserState>('users');

export const selectUserList = createSelector(
  selectUserFeature,
  (state) => state.userList
);

export const selectUserLoading = createSelector(
  selectUserFeature,
  (state) => state.loading
);

export const selectUserError = createSelector(
  selectUserFeature,
  (state) => state.error
);
