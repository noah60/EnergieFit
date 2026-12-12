import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AccueilComponent } from './accueil/accueil.component';
import { CoachComponent } from './coach/coach.component';
import { SportifComponent } from './sportif/sportif.component';
import { CreerComponent } from './creer/creer.component';
import { UtilisateursComponent } from './utilisateurs/utilisateurs.component';
import { CoachDetailComponent } from './coach-detail/coach-detail.component';
import { CoachDemandesComponent } from './coach/coach-demandes.component';
import { SportifDetailComponent } from './sportif-detail/sportif-detail.component';
import { LoginComponent } from './login/login.component';
import { AuthGuard } from './auth.guard';
import { AvatarPipe } from './pipes/avatar.pipe';
import { MessagesComponent } from './messages/messages.component';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from './service/auth-interceptor.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@NgModule({
  declarations: [
    AppComponent,
    AccueilComponent,
    CoachComponent,
    SportifComponent,
    CreerComponent,
    UtilisateursComponent,
    CoachDetailComponent,
    CoachDemandesComponent,
    SportifDetailComponent
    ,LoginComponent,
    MessagesComponent,
    AvatarPipe
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
