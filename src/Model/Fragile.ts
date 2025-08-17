import { Materiel } from "./Materiel.js";

export class Fragile extends Materiel {
    constructor(libelle: string, poids: number) {
        super(libelle, poids);
    }

    info(): void {
        console.log(`Materiel Fragile: ${this.libelle}, Poids: ${this.poids} kg`);
    }
}
