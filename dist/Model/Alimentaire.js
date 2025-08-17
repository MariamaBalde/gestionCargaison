import { Produit } from "./Produit.js";
export class Alimentaire extends Produit {
    constructor(libelle, poids) {
        super(libelle, poids);
    }
    info() {
        console.log(`Alimentaire: ${this.libelle}, Poids: ${this.poids} kg`);
    }
}
