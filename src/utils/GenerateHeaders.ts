const buildStandardHeaders = function buildStandardHeaders(): any {
    return {
          'Content-Type': 'application/json',
          'X-RqUID': crypto.randomUUID(),
          'X-User': 'jcruz40',
          'X-IPAddr': '127.0.0.1',
        };
}

export const Utils = {
    buildStandardHeaders,
};