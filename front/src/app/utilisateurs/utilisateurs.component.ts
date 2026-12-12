import { Component, OnInit } from '@angular/core';
import { UserService } from '../service/user.service';
import { UtilisateurApi } from '../interface/utilisateur-api';

@Component({
  selector: 'app-utilisateurs',
  templateUrl: './utilisateurs.component.html',
  styleUrls: ['./utilisateurs.component.css']
})
export class UtilisateursComponent implements OnInit {

  utilisateurs: UtilisateurApi[] = [];
  filteredUtilisateurs: UtilisateurApi[] = [];
  searchTerm: string = '';
  isLoading = true;
  hasError = false;
  errorMessage = '';

  constructor(private userService: UserService) { }

  ngOnInit(): void {
    this.loadUtilisateurs();
  }

  loadUtilisateurs(): void {
    this.isLoading = true;
    this.hasError = false;

    this.userService.getUsers().subscribe(
      (data: any) => {
        this.utilisateurs = data;
        this.filteredUtilisateurs = data;
        this.isLoading = false;
      },
      (error) => {
        console.error('Erreur lors du chargement des utilisateurs:', error);
        this.hasError = true;
        this.errorMessage = 'Une erreur est survenue lors du chargement des utilisateurs. Veuillez réessayer plus tard.';
        this.isLoading = false;
      }
    );
  }

  onSearchChange(): void {
    if (this.searchTerm.trim() === '') {
      this.filteredUtilisateurs = this.utilisateurs;
    } else {
      const term = this.searchTerm.toLowerCase();
      this.filteredUtilisateurs = this.utilisateurs.filter(user =>
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.username.toLowerCase().includes(term)
      );
    }
  }

}
