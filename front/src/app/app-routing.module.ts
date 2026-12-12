import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AccueilComponent } from './accueil/accueil.component';
import { CoachComponent } from './coach/coach.component';
import { SportifComponent } from './sportif/sportif.component';
import { CreerComponent } from './creer/creer.component';
import { UtilisateursComponent } from './utilisateurs/utilisateurs.component';
import { CoachDetailComponent } from './coach-detail/coach-detail.component';
import { CoachDemandesComponent } from './coach/coach-demandes.component';
import { SportifDetailComponent } from './sportif-detail/sportif-detail.component';
import { LoginComponent } from './login/login.component';
import { MessagesComponent } from './messages/messages.component';
import { AuthGuard } from './auth.guard';
import { CoachGuard, SportifGuard } from './role.guard';

const routes: Routes = [
	{ path: 'accueil', component: AccueilComponent },
	{ path: 'coachs', component: CoachComponent, canActivate: [CoachGuard] },
	{ path: 'sportifs', component: SportifComponent, canActivate: [SportifGuard] },
	{ path: 'creer-profil', component: CreerComponent, canActivate: [SportifGuard] },
	{ path: 'utilisateurs', component: UtilisateursComponent, canActivate: [CoachGuard] },
	{ path: 'coach-demandes', component: CoachDemandesComponent, canActivate: [CoachGuard] },
	{ path: 'coach-detail/:id', component: CoachDetailComponent, canActivate: [CoachGuard] },
	{ path: 'sportif-detail/:id', component: SportifDetailComponent, canActivate: [AuthGuard] },
	{ path: 'login', component: LoginComponent },
	{ path: 'messages', component: MessagesComponent, canActivate: [AuthGuard] },
	{ path: '', redirectTo: '/accueil', pathMatch: 'full' },
	{ path: '**', redirectTo: '/accueil' }
];

@NgModule({
	imports: [RouterModule.forRoot(routes)],
	exports: [RouterModule]
})
export class AppRoutingModule { }

