import { api } from "./api.js";
function install(server) {
  server.middlewares.use(api);
}
export default {
  plugins: [
    {
      name: "skeins-api",
      configureServer: install,
      configurePreviewServer: install,
    },
  ],
};
