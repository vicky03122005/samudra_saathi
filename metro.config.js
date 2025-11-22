const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Disable updates and remote loading
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

module.exports = config;
