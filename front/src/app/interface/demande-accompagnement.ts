export interface DemandeAccompagnement {
  id?: number;
  nom: string;
  prenom: string;
  email: string;
  objectifSportif: string;
  niveau: string;
  coachId: number;
  sportifId?: number;
  commentaire: string;
  dateDemande?: Date;
  statut?: string;
}
