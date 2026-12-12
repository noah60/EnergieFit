import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../service/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  username = '';
  password = '';
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  submit() {
    this.error = '';
    this.auth.login(this.username, this.password).subscribe(ok => {
      if (ok) {
        const role = this.auth.getRole();
        this.router.navigate(role === 'coach' ? ['/coachs'] : ['/sportifs']);
      } else {
        this.error = 'Identifiants invalides';
      }
    }, () => this.error = 'Erreur de connexion');
  }
}
