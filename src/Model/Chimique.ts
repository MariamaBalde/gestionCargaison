import { Produit } from "./Produit.js";

export class Chimique extends Produit {
    private degreToxicite: number;

    constructor(libelle: string, poids: number, degreToxicite: number) {
        super(libelle, poids);
        this.degreToxicite = degreToxicite;
    }

    getDegreToxicite(): number {
        return this.degreToxicite;
    }

    setDegreToxicite(degre: number): void {
        this.degreToxicite = degre;
    }

    info(): void {
        console.log(`Chimique: ${this.libelle}, Poids: ${this.poids} kg, Toxicité: ${this.degreToxicite}`);
    }
}
