import { onRequestGet as __robots_txt_js_onRequestGet } from "C:\\Users\\sebug\\OneDrive\\Desktop\\convrank-site\\functions\\robots.txt.js"

export const routes = [
    {
      routePath: "/robots.txt",
      mountPath: "/",
      method: "GET",
      middlewares: [],
      modules: [__robots_txt_js_onRequestGet],
    },
  ]