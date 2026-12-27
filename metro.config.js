// expo-sqlite web necesita wasm y cabeceras COOP/COEP; NativeWind compila global.css (Tailwind).
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);
if (!config.resolver.assetExts.includes('wasm')) config.resolver.assetExts.push('wasm');

// SQLite en el navegador usa SharedArrayBuffer, que solo se habilita con aislamiento de origen.
// Se envuelve el middleware que ya hubiera para no perderlo.
const enhanceMiddleware = config.server.enhanceMiddleware;
config.server.enhanceMiddleware = (middleware, metroServer) => {
  const conCabeceras = enhanceMiddleware ? enhanceMiddleware(middleware, metroServer) : middleware;
  return (req, res, next) => {
    res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    return conCabeceras(req, res, next);
  };
};

module.exports = withNativeWind(config, { input: './global.css' });
