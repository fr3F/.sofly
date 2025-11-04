import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AudioToSolfegeComponent } from './audio to solfa/components/audio-to-solfege.component';
import { HistoriqueComponent } from './historique/historique.component';
import { SeparatedFilesComponent } from './separated-files/separated-files.component';

const routes: Routes = [
  { path: 'audio-to-solfege', component: AudioToSolfegeComponent },
  { path: 'historique', component: HistoriqueComponent },
  { path: 'listes-audio-separer', component: SeparatedFilesComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SolfegeRoutingModule { }
