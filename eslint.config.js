// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*"],
    // Enable TypeScript and Node resolver settings for import/no-unresolved
    settings: {
      "import/resolver": {
        // Fallback to Node resolver for standard module resolution
        node: {
          extensions: [".js", ".jsx", ".ts", ".tsx"],
          moduleDirectory: ["node_modules", "."],
        },
        // Use TypeScript resolver to handle `paths` from tsconfig
        typescript: {
          // Point to this project's tsconfig
          project: ["./tsconfig.json"],
          alwaysTryTypes: true,
        },
      },
    },
  },
]);
