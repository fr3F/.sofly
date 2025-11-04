import { createAction, props } from "@ngrx/store";
import { User } from "./user.model";

// Fetch user list
// export const fetchlistUser = createAction('[User] fetch user list');
export const fetchListUserSuccess = createAction('[Data fetch user success] fetch user list success', props<{ userList : User[] }>() )

// user.action.ts
export const fetchlistUser = createAction('[User] fetch user list',
  props<{ search: string; page: number; size: number }>());

export const fetchlistUserFail = createAction('[Data fetch user failed]', props<{ error: string }>())


