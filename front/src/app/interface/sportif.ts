export interface Sportif {
  id: number;
  nom: string;
  objectif: string;
  niveau: string;
  coachId: number;
  email?: string;
  commentaire?: string;
  avatarUrl?: string;
}
