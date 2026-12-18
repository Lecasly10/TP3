import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./db", () => ({
    query: vi.fn(),
}));

import { query } from "./db";
import {
    createExcuse,
    getRandomExcuse,
    listExcuses,
    listTopExcuses,
    pingDatabase,
    voteForExcuse,
} from "./excuses";

const mockedQuery = vi.mocked(query);

const excuseTest = {
    id: 1,
    texte: "Ça marchait sur ma machine",
    categorie: "PROD" as const,
    auteur: "Pierre",
    votes: 5,
    created_at: new Date("2026-01-01"),
};

describe("excuses.ts", () => {
    beforeEach(() => {
        mockedQuery.mockReset();
    });

    // F1 et F6 : listExcuses
    describe("listExcuses", () => {
        it("récupère toutes les excuses", async () => {
            mockedQuery.mockResolvedValue([excuseTest]);

            const result = await listExcuses();

            expect(result).toEqual([excuseTest]);
            expect(mockedQuery).toHaveBeenCalledOnce();
            expect(String(mockedQuery.mock.calls[0][0])).toContain(
                "ORDER BY created_at DESC, id DESC",
            );
        });

        it("filtre les excuses par catégorie", async () => {
            mockedQuery.mockResolvedValue([excuseTest]);

            const result = await listExcuses("PROD");

            expect(result).toEqual([excuseTest]);
            expect(mockedQuery).toHaveBeenCalledWith(
                expect.stringContaining("WHERE categorie = $1"),
                ["PROD"],
            );
        });

        it("retourne un tableau vide si aucune excuse n'existe", async () => {
            mockedQuery.mockResolvedValue([]);

            const result = await listExcuses();

            expect(result).toEqual([]);
        });
    });

    // F2 : createExcuse
    describe("createExcuse", () => {
        it("enregistre une nouvelle excuse", async () => {
            mockedQuery.mockResolvedValue([excuseTest]);

            const result = await createExcuse({
                texte: "Ça marchait sur ma machine",
                categorie: "PROD",
                auteur: "Pierre",
            });

            expect(result).toEqual(excuseTest);
            expect(mockedQuery).toHaveBeenCalledWith(
                expect.stringContaining("INSERT INTO excuse"),
                ["Ça marchait sur ma machine", "PROD", "Pierre"],
            );
        });

        it("enregistre une excuse anonyme", async () => {
            mockedQuery.mockResolvedValue([
                { ...excuseTest, auteur: null },
            ]);

            const result = await createExcuse({
                texte: "Ça marchait sur ma machine",
                categorie: "PROD",
                auteur: null,
            });

            expect(result.auteur).toBeNull();
        });

        it("propage une erreur si l'enregistrement échoue", async () => {
            mockedQuery.mockRejectedValue(new Error("Erreur SQL"));

            await expect(
                createExcuse({
                    texte: "Ça marchait sur ma machine",
                    categorie: "PROD",
                    auteur: null,
                }),
            ).rejects.toThrow("Erreur SQL");
        });
    });

    // F3 : voteForExcuse
    describe("voteForExcuse", () => {
        it("ajoute un vote et retourne le nouveau score", async () => {
            mockedQuery.mockResolvedValue([{ votes: 6 }]);

            const result = await voteForExcuse(1);

            expect(result).toBe(6);
            expect(mockedQuery).toHaveBeenCalledWith(
                expect.stringContaining("UPDATE excuse SET votes = votes + 1"),
                [1],
            );
        });

        it("retourne null si l'excuse n'existe pas", async () => {
            mockedQuery.mockResolvedValue([]);

            const result = await voteForExcuse(999);

            expect(result).toBeNull();
        });

        it("propage une erreur SQL", async () => {
            mockedQuery.mockRejectedValue(new Error("Erreur SQL"));

            await expect(voteForExcuse(1)).rejects.toThrow("Erreur SQL");
        });
    });

    // F4 : listTopExcuses
    describe("listTopExcuses", () => {
        it("retourne les 10 excuses les mieux notées", async () => {
            mockedQuery.mockResolvedValue([excuseTest]);

            const result = await listTopExcuses();

            expect(result).toEqual([excuseTest]);
            expect(String(mockedQuery.mock.calls[0][0])).toContain(
                "ORDER BY votes DESC, created_at ASC, id ASC",
            );
            expect(String(mockedQuery.mock.calls[0][0])).toMatch(/LIMIT 10/i);
        });

        it("retourne un tableau vide si aucune excuse n'existe", async () => {
            mockedQuery.mockResolvedValue([]);

            expect(await listTopExcuses()).toEqual([]);
        });
    });

    // F5 : getRandomExcuse
    describe("getRandomExcuse", () => {
        it("retourne une excuse aléatoire", async () => {
            mockedQuery.mockResolvedValue([excuseTest]);

            const result = await getRandomExcuse();

            expect(result).toEqual(excuseTest);
            expect(String(mockedQuery.mock.calls[0][0])).toContain(
                "ORDER BY random()",
            );
        });

        it("retourne null si aucune excuse n'existe", async () => {
            mockedQuery.mockResolvedValue([]);

            const result = await getRandomExcuse();

            expect(result).toBeNull();
        });

        it("propage une erreur SQL", async () => {
            mockedQuery.mockRejectedValue(new Error("Erreur SQL"));

            await expect(getRandomExcuse()).rejects.toThrow("Erreur SQL");
        });
    });

    // F7 : pingDatabase
    describe("pingDatabase", () => {
        it("vérifie que la base de données répond", async () => {
            mockedQuery.mockResolvedValue([]);

            await expect(pingDatabase()).resolves.toBeUndefined();

            expect(mockedQuery).toHaveBeenCalledWith("SELECT 1");
        });

        it("propage une erreur si la base ne répond pas", async () => {
            mockedQuery.mockRejectedValue(new Error("Connexion impossible"));

            await expect(pingDatabase()).rejects.toThrow(
                "Connexion impossible",
            );
        });
    });
});
