export class Coordonnee {
    constructor(latitude, longitude, nom = "") {
        this.latitude = latitude;
        this.longitude = longitude;
        this.nom = nom;
    }
    getLatitude() {
        return this.latitude;
    }
    getLongitude() {
        return this.longitude;
    }
    getNom() {
        return this.nom;
    }
    setLatitude(latitude) {
        this.latitude = latitude;
    }
    setLongitude(longitude) {
        this.longitude = longitude;
    }
    setNom(nom) {
        this.nom = nom;
    }
    calculerDistance(autre) {
        const R = 6371;
        const lat1Rad = this.degreesEnRadians(this.latitude);
        const lat2Rad = this.degreesEnRadians(autre.latitude);
        const deltaLatRad = this.degreesEnRadians(autre.latitude - this.latitude);
        const deltaLonRad = this.degreesEnRadians(autre.longitude - this.longitude);
        const a = Math.sin(deltaLatRad / 2) * Math.sin(deltaLatRad / 2) +
            Math.cos(lat1Rad) *
                Math.cos(lat2Rad) *
                Math.sin(deltaLonRad / 2) *
                Math.sin(deltaLonRad / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
    degreesEnRadians(degrees) {
        return degrees * (Math.PI / 180);
    }
    toString() {
        return `(${this.latitude.toFixed(6)}, ${this.longitude.toFixed(6)})`;
    }
    equals(autre, tolerance = 0.0001) {
        return (Math.abs(this.latitude - autre.latitude) < tolerance &&
            Math.abs(this.longitude - autre.longitude) < tolerance);
    }
}
