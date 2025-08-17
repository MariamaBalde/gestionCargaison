import { Materiel } from "./Materiel.js";
export class Incassable extends Materiel {
    constructor(libelle, poids) {
        super(libelle, poids);
    }
    info() {
        console.log(`Materiel Incassable: ${this.libelle}, Poids: ${this.poids} kg`);
    }
}
