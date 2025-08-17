export class Coordonnee {
  private latitude: number;
  private longitude: number;
  private nom: string;

  constructor(latitude: number, longitude: number, nom: string = "") {
    this.latitude = latitude;
    this.longitude = longitude;
    this.nom = nom;
  }

  getLatitude(): number {
    return this.latitude;
  }
  getLongitude(): number {
    return this.longitude;
  }
  getNom(): string {
    return this.nom;
  }

  setLatitude(latitude: number): void {
    this.latitude = latitude;
  }
  setLongitude(longitude: number): void {
    this.longitude = longitude;
  }
  setNom(nom: string): void {
    this.nom = nom;
  }


  calculerDistance(autre: Coordonnee): number {
    const R = 6371; 

    const lat1Rad = this.degreesEnRadians(this.latitude);
    const lat2Rad = this.degreesEnRadians(autre.latitude);
    const deltaLatRad = this.degreesEnRadians(autre.latitude - this.latitude);
    const deltaLonRad = this.degreesEnRadians(autre.longitude - this.longitude);

    const a =
      Math.sin(deltaLatRad / 2) * Math.sin(deltaLatRad / 2) +
      Math.cos(lat1Rad) *
        Math.cos(lat2Rad) *
        Math.sin(deltaLonRad / 2) *
        Math.sin(deltaLonRad / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; 
  }

  private degreesEnRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }


  toString(): string {
    return `(${this.latitude.toFixed(6)}, ${this.longitude.toFixed(6)})`;
  }


  equals(autre: Coordonnee, tolerance: number = 0.0001): boolean {
    return (
      Math.abs(this.latitude - autre.latitude) < tolerance &&
      Math.abs(this.longitude - autre.longitude) < tolerance
    );
  }
}
