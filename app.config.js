// app.config.js - Expo Configuration with Environment Variables
// This file replaces app.json to support .env variables

export default {
  expo: {
    name: "Samudra Saathi",
    slug: "samudra-saathi",
    version: "1.0.0",
    orientation: "portrait",
    userInterfaceStyle: "light",
    main: "index.js",
    platforms: ["ios", "android", "web"],
    splash: {
      backgroundColor: "#2196F3"
    },
    ios: {
      supportsTablet: true
    },
    android: {
      adaptiveIcon: {
        backgroundColor: "#2196F3"
      },
      permissions: [
        "CAMERA",
        "RECORD_AUDIO",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE",
        "ACCESS_MEDIA_LOCATION",
        "INTERNET"
      ]
    },
    web: {
      bundler: "metro"
    },
    // Extra configuration for accessing environment variables
    extra: {
      huggingfaceApiKey: process.env.HUGGINGFACE_API_KEY || "",
      // Add more env variables here as needed
    }
  }
};
