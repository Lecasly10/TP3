import type { Categorie } from "./categories";
import { query } from "./db";
import type { ExcuseValide } from "./validation";

/** Une excuse telle qu'elle est lue en base. */
export interface Excuse {
  id: number;
  texte: string;
  categorie: Categorie;
  auteur: string | null;
  votes: number;
  created_at: Date;
}

const COLUMNS = "id, texte, categorie, auteur, votes, created_at";

/** F1 et F6 : liste des excuses, les plus récentes d'abord. */
export async function listExcuses(categorie?: Categorie): Promise<Excuse[]> {
  if (categorie) {
    return query<Excuse>(
      `SELECT ${COLUMNS}
       FROM excuse
       WHERE categorie = $1
       ORDER BY created_at DESC, id DESC`,
      [categorie],
    );
  }

  return query<Excuse>(
    `SELECT ${COLUMNS}
     FROM excuse
     ORDER BY created_at DESC, id DESC`,
  );
}

/** F2 : enregistre une excuse déjà validée. */
export async function createExcuse(excuse: ExcuseValide): Promise<Excuse> {
  const rows = await query<Excuse>(
    `INSERT INTO excuse (texte, categorie, auteur)
     VALUES ($1, $2, $3)
     RETURNING ${COLUMNS}`,
    [excuse.texte, excuse.categorie, excuse.auteur],
  );

  if (!rows[0]) {
    throw new Error("L'excuse n'a pas pu être enregistrée.");
  }

  return rows[0];
}

/** F3 : ajoute un vote à une excuse. */
export async function voteForExcuse(id: number): Promise<number | null> {
  const rows = await query<{ votes: number }>(
    "UPDATE excuse SET votes = votes + 1 WHERE id = $1 RETURNING votes",
    [id],
  );

  return rows.length > 0 ? rows[0].votes : null;
}

/** F4 : retourne les 10 excuses les mieux notées. */
export async function listTopExcuses(): Promise<Excuse[]> {
  return query<Excuse>(
    `SELECT ${COLUMNS}
     FROM excuse
     ORDER BY votes DESC, created_at ASC, id ASC
     LIMIT 10`,
  );
}

/** F5 : retourne une excuse au hasard, ou null si la table est vide. */
export async function getRandomExcuse(): Promise<Excuse | null> {
  const rows = await query<Excuse>(
    `SELECT ${COLUMNS}
     FROM excuse
     ORDER BY random()
     LIMIT 1`,
  );

  return rows[0] ?? null;
}

/** F7 : vérifie que la base de données répond. */
export async function pingDatabase(): Promise<void> {
  await query("SELECT 1");
}
