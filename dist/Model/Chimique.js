import { Produit } from "./Produit.js";
export class Chimique extends Produit {
    constructor(libelle, poids, degreToxicite) {
        super(libelle, poids);
        this.degreToxicite = degreToxicite;
    }
    getDegreToxicite() {
        return this.degreToxicite;
    }
    setDegreToxicite(degre) {
        this.degreToxicite = degre;
    }
    info() {
        console.log(`Chimique: ${this.libelle}, Poids: ${this.poids} kg, Toxicité: ${this.degreToxicite}`);
    }
}
