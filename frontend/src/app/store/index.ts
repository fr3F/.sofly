import { FileConversionState, initialFileConversionState } from './base/FileConversionState';
import { ActionReducerMap } from "@ngrx/store";

import { AuthenticationState, authenticationReducer } from "./Authentication/authentication.reducer";
import { MenuReducer, Menustate } from './menu/menu.reducer';
import { layoutReducer, LayoutState } from "./layouts/layouts.reducer";
import { userReducer, UserState } from "./user/user.reducer";
import { AudioToSolfegeState } from "./audio-to-solfa/getMusciXML/audio-to-solfege.model";
import { audioReducer } from "./audio-to-solfa/getMusciXML/audio-to-solfege.reducer";
import { conversionReducer } from "./base/base.reducer";


export interface RootReducerState {
    layout: LayoutState;
    auth: AuthenticationState;
    menuList: Menustate,
    userList: UserState,
    audio: AudioToSolfegeState,
    baseconversion: FileConversionState
}

export const rootReducer: ActionReducerMap<RootReducerState> = {
    layout: layoutReducer,
    auth: authenticationReducer,
    menuList: MenuReducer,
    userList: userReducer,
    audio: audioReducer,
    baseconversion: conversionReducer
}
