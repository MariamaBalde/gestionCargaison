import { Cargaison } from "./Cargaison.js";
import { Produit } from "./Produit.js";
import { Alimentaire } from "./Alimentaire.js";
import { Chimique } from "./Chimique.js";
import { Materiel } from "./Materiel.js";

export class Routiere extends Cargaison {
    getType(): string {
        return "Routière";
    }

    calculerFrais(): number {
        let total = 0;
        for (const p of this.produits) {
            if (p instanceof Alimentaire || p instanceof Chimique || p instanceof Materiel) {
                total += p.getPoids() * this.distance * 300;
            }
        }
        return total;
    }

    sommeTotale(): number {
        return this.calculerFrais();
    }
}
