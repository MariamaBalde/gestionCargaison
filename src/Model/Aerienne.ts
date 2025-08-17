import { Cargaison } from "./Cargaison.js";
import { Produit } from "./Produit.js";
import { Alimentaire } from "./Alimentaire.js";
import { Chimique } from "./Chimique.js";
import { Materiel } from "./Materiel.js";

export class Aerienne extends Cargaison {
    getType(): string {
        return "Aérienne";
    }

    ajouterProduit(produit: Produit): boolean {
        if (produit instanceof Chimique) {
            console.log("Produit chimique interdit en cargaison aérienne !");
            return false;
        }
        return super.ajouterProduit(produit);
    }

    calculerFrais(): number {
        let total = 0;
        for (const p of this.produits) {
            if (p instanceof Alimentaire || p instanceof Materiel) {
                total += p.getPoids() * this.distance * 1000;
            }
        }
        return total;
    }

    sommeTotale(): number {
        return this.calculerFrais();
    }
}
