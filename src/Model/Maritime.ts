import { Cargaison } from "./Cargaison.js";
import { Produit } from "./Produit.js";
import { Alimentaire } from "./Alimentaire.js";
import { Chimique } from "./Chimique.js";
import { Fragile } from "./Fragile.js";
import { Materiel } from "./Materiel.js";

export class Maritime extends Cargaison {
    getType(): string {
        return "Maritime";
    }

    ajouterProduit(produit: Produit): boolean {
        if (produit instanceof Fragile) {
            console.log("Produit fragile interdit en cargaison maritime !");
            return false;
        }
        if (produit instanceof Chimique) {
            return super.ajouterProduit(produit);
        }
        return super.ajouterProduit(produit);
    }

    calculerFrais(): number {
        let total = 0;
        for (const p of this.produits) {
            if (p instanceof Alimentaire) {
                total += p.getPoids() * this.distance * 100;
            }
            if (p instanceof Chimique) {
                total += p.getPoids() * this.distance * 500;
            }
            if (p instanceof Materiel) {
                total += p.getPoids() * this.distance * 800;
            }
        }
        return total;
    }

    sommeTotale(): number {
        return this.calculerFrais();
    }
}
