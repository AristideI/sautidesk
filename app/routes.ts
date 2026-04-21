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
    route("/tickets", "./routes/authPages/tickets.tsx"),
    route("/departments", "./routes/authPages/departments.tsx"),
    route("/managers", "./routes/authPages/managers.tsx"),
    route("/agents", "./routes/authPages/agents.tsx"),
    route("/contacts", "./routes/authPages/contacts.tsx"),
    route("/knowledge-base", "./routes/authPages/knowledgeBase.tsx"),
    route("/conversations", "./routes/authPages/conversations.tsx"),
    route("/ai", "./routes/authPages/ai.tsx"),
    route("/reports", "./routes/authPages/reports.tsx"),
    route("/settings", "./routes/authPages/settings.tsx"),
    route("/support", "./routes/authPages/support.tsx"),
  ]),
] satisfies RouteConfig;
