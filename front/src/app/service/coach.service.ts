import { Injectable } from '@angular/core';
import { Coach } from '../interface/coach';
import { DemandeAccompagnement } from '../interface/demande-accompagnement';
import { createAvatarDataUrl } from '../utils/avatar.util';

@Injectable({
  providedIn: 'root'
})
export class CoachService {

  private coachs: Coach[] = [
    {
      id: 1,
      nom: 'Martin Dupont',
      specialite: 'Musculation',
      experience: 8,
      disponibilite: 'Lun-Ven 6h-20h',
      description: 'Coach spécialisé en renforcement musculaire et hypertrophie. 8 ans d\'expérience dans le domaine.',
      avatarUrl: createAvatarDataUrl('Martin Dupont')
    },
    {
      id: 2,
      nom: 'Sophie Laurent',
      specialite: 'Cardio & Endurance',
      experience: 10,
      disponibilite: 'Lun-Sam 7h-19h',
      description: 'Expert en préparation physique et amélioration de l\'endurance cardio-vasculaire.',
      avatarUrl: createAvatarDataUrl('Sophie Laurent')
    },
    {
      id: 3,
      nom: 'Pierre Moreau',
      specialite: 'Nutrition & Wellness',
      experience: 6,
      disponibilite: 'Mar-Jeu 8h-18h',
      description: 'Coach en nutrition et bien-être global. Programmes personnalisés adaptés à chaque client.',
      avatarUrl: createAvatarDataUrl('Pierre Moreau')
    },
    {
      id: 4,
      nom: 'Lisa Chen',
      specialite: 'Yoga & Flexibilité',
      experience: 12,
      disponibilite: 'Lun-Ven 6h-20h',
      description: 'Spécialiste en yoga, flexibilité et gestion du stress. Certifiée internationalement.',
      avatarUrl: createAvatarDataUrl('Lisa Chen')
    },
    {
      id: 5,
      nom: 'Julien Rousseau',
      specialite: 'Sport de Combat',
      experience: 9,
      disponibilite: 'Mar-Samedi 17h-21h',
      description: 'Coach en boxe, MMA et arts martiaux. Préparation physique complète et intensité progressive.',
      avatarUrl: createAvatarDataUrl('Julien Rousseau')
    }
  ];

  private demandesAccompagnement: DemandeAccompagnement[] = [
    {
      id: 1,
      nom: 'Bernard',
      prenom: 'Olivier',
      email: 'olivier.bernard@email.com',
      objectifSportif: 'Perte de poids',
      niveau: 'Débutant',
      coachId: 2,
      sportifId: 1,
      commentaire: 'Je souhaite un accompagnement progressif.',
      statut: 'En attente'
    },
    {
      id: 2,
      nom: 'Claude',
      prenom: 'Marie',
      email: 'marie.claude@email.com',
      objectifSportif: 'Gain musculaire',
      niveau: 'Intermédiaire',
      coachId: 1,
      sportifId: 2,
      commentaire: 'Je veux renforcer ma masse musculaire.',
      statut: 'En attente'
    }
  ];

  constructor() { }

  getCoachs(): Coach[] {
    return this.coachs;
  }

  getCoachByName(name: string): Coach | undefined {
    return this.coachs.find(coach => coach.nom === name);
  }

  getCoachById(id: number): Coach | undefined {
    return this.coachs.find(coach => coach.id === id);
  }

  searchCoachs(term: string): Coach[] {
    if (!term) {
      return this.coachs;
    }
    return this.coachs.filter(coach =>
      coach.nom.toLowerCase().includes(term.toLowerCase()) ||
      coach.specialite.toLowerCase().includes(term.toLowerCase())
    );
  }

  getDemandesAccompagnement(): DemandeAccompagnement[] {
    return this.demandesAccompagnement;
  }

  accepterDemande(id: number): void {
    const demande = this.demandesAccompagnement.find(item => item.id === id);
    if (demande) {
      demande.statut = 'Acceptée';
    }
  }

  refuserDemande(id: number): void {
    const demande = this.demandesAccompagnement.find(item => item.id === id);
    if (demande) {
      demande.statut = 'Refusée';
    }
  }
}
