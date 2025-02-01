export const environment = {
    production: false,
    serverUrl: "http://localhost:8080",
    keycloak: {
        url: "http://localhost:9090",
        realm: "whatsapp-clone",
        clientId: 'whatsapp-clone-app',
        redirectUri: "http://localhost:4200"
    }
};
