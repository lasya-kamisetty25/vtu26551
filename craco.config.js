const path = require('path');

module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      // Fix MUI + CRA ESM module resolution issue for react-transition-group
      webpackConfig.module.rules.push({
        test: /\.m?js$/,
        resolve: {
          fullySpecified: false,
        },
      });
      return webpackConfig;
    },
  },
};
