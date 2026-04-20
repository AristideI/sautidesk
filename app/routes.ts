import {
  type RouteConfig,
  index,
  layout,
  route,
} from "@react-router/dev/routes";

export default [
  index("routes/general/home.tsx"),
  route("/login", "./routes/general/login.tsx"),
  layout("./components/layouts/authLayout.tsx", [
    route("/dashboard", "./routes/authPages/dashboard.tsx"),
  ]),
] satisfies RouteConfig;
