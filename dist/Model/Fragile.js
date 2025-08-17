import { Materiel } from "./Materiel.js";
export class Fragile extends Materiel {
    constructor(libelle, poids) {
        super(libelle, poids);
    }
    info() {
        console.log(`Materiel Fragile: ${this.libelle}, Poids: ${this.poids} kg`);
    }
}
