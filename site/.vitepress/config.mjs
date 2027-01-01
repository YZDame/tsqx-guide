import { defineConfig } from "vitepress";
import english from "./en-nav.json";
import sidebar from "./nav.json";
const base = "/tsqx-guide/";
const icon = base + "icon.png";
const shareImage = "https://yzdame.github.io" + icon;

export default defineConfig({
  lang: "zh-CN",
  title: "TSQX 作图手册",
  base,
  head: [["link", { rel: "icon", type: "image/png", href: icon }]],
  transformHead({ pageData }) {
    const zh = pageData.relativePath.startsWith("zh/");
    const siteName = zh ? "TSQX 作图手册" : "TSQX Guide";
    const description =
      pageData.frontmatter.description ||
      (zh
        ? "中文几何作图教程与竞赛例题"
        : "Geometry tutorials and interactive constructions");
    const title = pageData.relativePath.endsWith("index.md")
      ? siteName
      : pageData.title + " · " + siteName;
    return [
      ["meta", { property: "og:site_name", content: siteName }],
      ["meta", { property: "og:title", content: title }],
      ["meta", { property: "og:description", content: description }],
      ["meta", { property: "og:locale", content: zh ? "zh_CN" : "en_US" }],
      ["meta", { property: "og:image", content: shareImage }],
      ["meta", { property: "og:image:type", content: "image/png" }],
      ["meta", { property: "og:image:width", content: "512" }],
      ["meta", { property: "og:image:height", content: "512" }],
      [
        "meta",
        { property: "og:image:alt", content: zh ? "TSQX 图标" : "TSQX icon" },
      ],
      ["meta", { name: "twitter:card", content: "summary" }],
      ["meta", { name: "twitter:image", content: shareImage }],
    ];
  },
  srcDir: "content",
  outDir: "../dist",
  description: "中文几何作图教程与竞赛例题",
  markdown: {
    math: true,
    languages: [
      {
        name: "tsqx",
        scopeName: "source.tsqx",
        patterns: [
          { match: "#.*$", name: "comment.line" },
          { match: "^!\\w+", name: "keyword.control" },
          {
            match:
              "~\\w+|\\b(dir|foot|midpoint|incenter|circumcircle|circumcenter|orthocenter|second|refl|reflpoint|extension|otherPt|incircle|IP|CP|rightanglemark|cycle)\\b",
            name: "entity.name.function",
          },
          {
            match:
              "\\b(key|aux2?|mark|circ2?|given|fill[12]|accent|dashed|blue|red)\\b",
            name: "constant.language",
          },
          { match: "-?\\b[0-9]+(\\.[0-9]+)?\\b", name: "constant.numeric" },
        ],
      },
    ],
  },
  locales: {
    zh: {
      label: "简体中文",
      lang: "zh-CN",
      title: "TSQX 作图手册",
      description: "中文几何作图教程与竞赛例题",
    },
    root: {
      label: "English",
      lang: "en",
      title: "TSQX Guide",
      description: "Geometry tutorials and interactive constructions",
      themeConfig: {
        sidebar: english,
        outline: { level: [2, 3], label: "On this page" },
        docFooter: { prev: "Previous", next: "Next" },
        sidebarMenuLabel: "Menu",
        returnToTopLabel: "Back to top",
        darkModeSwitchLabel: "Appearance",
        lightModeSwitchTitle: "Light mode",
        darkModeSwitchTitle: "Dark mode",
        nav: [
          { text: "Chapters", items: english },
          { text: "Playground", link: "/playground" },
          {
            text: "Book PDF",
            link: "/tsqx-guide/manual-en.pdf",
            target: "_blank",
          },
        ],
      },
    },
  },
  themeConfig: {
    socialLinks: [
      {
        icon: "github",
        link: "https://github.com/YZDame/tsqx-guide",
        ariaLabel: "TSQX Guide · GitHub",
      },
    ],
    sidebar,
    outline: { level: [2, 3], label: "本页目录" },
    docFooter: { prev: "上一章", next: "下一章" },
    sidebarMenuLabel: "章节目录",
    returnToTopLabel: "回到顶部",
    darkModeSwitchLabel: "外观",
    lightModeSwitchTitle: "浅色模式",
    darkModeSwitchTitle: "深色模式",
    nav: [
      { text: "章节", items: sidebar },
      { text: "在线作图", link: "/zh/playground" },
      { text: "手册 PDF", link: "/tsqx-guide/manual.pdf", target: "_blank" },
      {
        text: "配套工具",
        items: [
          { text: "上游 TSQX", link: "https://github.com/vEnhance/tsqx" },
          {
            text: "VS Code 扩展",
            link: "https://github.com/YZDame/tsqx-compiler",
          },
          {
            text: "AI 作图技能",
            link: "https://github.com/YZDame/tsqx-gen-skill",
          },
        ],
      },
    ],
    search: {
      provider: "local",
      options: {
        locales: {
          zh: {
            translations: {
              button: { buttonText: "搜索全书", buttonAriaLabel: "搜索全书" },
              modal: {
                displayDetails: "显示详情",
                resetButtonTitle: "清空",
                noResultsText: "没有匹配的内容",
                footer: {
                  selectText: "选择",
                  navigateText: "切换",
                  closeText: "关闭",
                },
              },
            },
          },
        },
        miniSearch: {
          options: {
            // MiniSearch uses prefix matching. Index Chinese word starts even without spaces.
            tokenize(text) {
              const terms =
                text.match(/[\p{Script=Han}]+|[\p{L}\p{N}_]+/gu) || [];
              return terms.flatMap((term) =>
                /^\p{Script=Han}/u.test(term)
                  ? Array.from(term, (_, i) => term.slice(i, i + 12))
                  : [term, ...term.split("_")],
              );
            },
          },
        },
        translations: {
          button: { buttonText: "Search", buttonAriaLabel: "Search" },
          modal: {
            displayDetails: "Display details",
            resetButtonTitle: "Reset",
            noResultsText: "No results",
            footer: {
              selectText: "select",
              navigateText: "navigate",
              closeText: "close",
            },
          },
        },
      },
    },
  },
});
