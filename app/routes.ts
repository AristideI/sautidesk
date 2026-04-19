import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/general/home.tsx"),
  route("/login", "./routes/general/login.tsx"),
] satisfies RouteConfig;
