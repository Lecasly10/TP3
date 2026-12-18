/** Affiche le pseudo de l'auteur ou Anonyme. */
export function formatAuteur(auteur: string | null): string {
  return auteur ?? "Anonyme";
}

/** Libellé de l'auteur dans le résultat d'un tirage. */
export function formatPseudo(auteur: string | null): string {
  return formatAuteur(auteur);
}
