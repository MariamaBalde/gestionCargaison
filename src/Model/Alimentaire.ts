import { Produit } from "./Produit.js";

export class Alimentaire extends Produit {
    constructor(libelle: string, poids: number) {
        super(libelle, poids);
    }

    info(): void {
        console.log(`Alimentaire: ${this.libelle}, Poids: ${this.poids} kg`);
    }
}
