export abstract class Produit {
    protected libelle: string;
    protected poids: number;

    constructor(libelle: string, poids: number) {
        this.libelle = libelle;
        this.poids = poids;
    }

    getLibelle(): string {
        return this.libelle;
    }

    setLibelle(libelle: string): void {
        this.libelle = libelle;
    }

    getPoids(): number {
        return this.poids;
    }

    setPoids(poids: number): void {
        this.poids = poids;
    }

    abstract info(): void;
}
