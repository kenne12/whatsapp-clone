import {Injectable} from '@angular/core';
import Keycloak from "keycloak-js";
import {environment} from "../../../environments/environment";

@Injectable({
    providedIn: 'root'
})
export class KeycloakService {

    private _keycloak: Keycloak | undefined;

    constructor() {
    }

    public get keycloak(): Keycloak {
        if (!this._keycloak) {
            this._keycloak = new Keycloak({
                url: environment.keycloak.url,
                realm: environment.keycloak.realm,
                clientId: environment.keycloak.clientId,
            });
        }
        return this._keycloak;
    }

    async init(): Promise<void> {
        const authenticated = await this.keycloak.init({
            onLoad: 'login-required',
        });
    }

    async login(): Promise<void> {
        await this.keycloak.login();
    }

    get userId(): string {
        return this.keycloak?.idTokenParsed?.sub as string;
    }

    get isTokenValid(): boolean {
        return this.keycloak?.isTokenExpired();
    }

    get fullName(): string {
        return this.keycloak?.idTokenParsed?.['name'] as string;
    }

    logout() {
        return this.keycloak?.logout({
            redirectUri: environment.keycloak.redirectUri
        });
    }

    accountManagement() {
        return this.keycloak?.accountManagement();
    }
}
