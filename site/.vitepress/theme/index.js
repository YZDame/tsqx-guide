import Playground from "../../play/Playground.vue";
import DefaultTheme from "vitepress/theme";
import Example from "./Example.vue";
import "./custom.css";
export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("Example", Example);
    app.component("Playground", Playground);
  },
};
