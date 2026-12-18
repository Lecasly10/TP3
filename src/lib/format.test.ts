import { describe, expect, it } from "vitest";
import { formatAuteur, formatPseudo } from "./format";

describe("formatAuteur", () => {
    it("retourne le pseudo lorsqu'il existe", () => {
        expect(formatAuteur("Pierre")).toBe("Pierre");
    });

    it("retourne Anonyme si l'auteur est null", () => {
        expect(formatAuteur(null)).toBe("Anonyme");
    });

    it("conserve un pseudo contenant des espaces", () => {
        expect(formatAuteur("Jean Pierre")).toBe("Jean Pierre");
    });

    it("conserve une chaîne vide", () => {
        expect(formatAuteur("")).toBe("");
    });
});

describe("formatPseudo", () => {
    it("retourne le pseudo lorsqu'il existe", () => {
        expect(formatPseudo("Marie")).toBe("Marie");
    });

    it("retourne Anonyme si l'auteur est null", () => {
        expect(formatPseudo(null)).toBe("Anonyme");
    });

    it("conserve un pseudo contenant des espaces", () => {
        expect(formatPseudo("Jean Pierre")).toBe("Jean Pierre");
    });

    it("conserve une chaîne vide", () => {
        expect(formatPseudo("")).toBe("");
    });
});
