import { createReducer, on } from '@ngrx/store';
import { fetchlistUser, fetchListUserSuccess, fetchlistUserFail } from './user.action';
import { User } from './user.model';

export interface UserState {
  userList: User[];
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  userList: [],
  loading: false,
  error: null,
};

export const userReducer = createReducer(
  initialState,
  on(fetchlistUser, (state) => ({ ...state, loading: true, error: null })),
  on(fetchListUserSuccess, (state, { userList }) => ({
    ...state,
    loading: false,
    userList: userList,
  })),
  on(fetchlistUserFail, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  }))
);
