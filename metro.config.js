const path = require("path");

const { getDefaultConfig, mergeConfig } = require("@react-native/metro-config");
 
module.exports = (async () => {

  const defaultConfig = await getDefaultConfig(__dirname);

  const { resolver: { sourceExts, assetExts } } = defaultConfig;
 
  const config = {

    transformer: {

      babelTransformerPath: require.resolve("react-native-svg-transformer"),

    },

    resolver: {

      assetExts: assetExts.filter(ext => ext !== "svg"),

      sourceExts: [...sourceExts, "svg"],

      resolverMainFields: ["react-native", "browser", "main"],

    },

    watchFolders: [path.resolve(__dirname, "../")],

  };
 
  return mergeConfig(defaultConfig, config);

})();

 