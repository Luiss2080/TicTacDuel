module.exports = function (api) {
  api.cache(true);
  return {
    // NativeWind: className en los componentes de React Native (Tailwind).
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
  };
};
