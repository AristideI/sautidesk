import {
  type RouteConfig,
  index,
  layout,
  prefix,
  route,
} from "@react-router/dev/routes";

export default [
  // Public customer portal — intentionally outside guestLayout, which redirects
  // authenticated users to /dashboard. The portal must be reachable by anyone.
  route("/support", "./routes/general/support.tsx"),
  layout("./components/layouts/guestLayout.tsx", [
    index("routes/general/home.tsx"),
    route("/login", "./routes/general/login.tsx"),
    route("/terms-of-service", "./routes/general/termsOfService.tsx"),
    route("/privacy-policy", "./routes/general/privacyPolicy.tsx"),
  ]),
  layout("./components/layouts/authLayout.tsx", [
    route("/dashboard", "./routes/authPages/dashboard.tsx"),
    route("/tickets", "./routes/authPages/tickets.tsx"),
    route("/tickets/new", "./routes/authPages/createTicket.tsx"),
    route("/tickets/:docId", "./routes/authPages/viewTicket.tsx"),
    layout(
      "./components/layouts/teamsLayout.tsx",
      prefix("teams", [
        index("./routes/authPages/teams/index.tsx"),
        route("managers/:status", "./routes/authPages/teams/managers.tsx"),
        route("agents/:status", "./routes/authPages/teams/agents.tsx"),
        route(
          "departments/:status",
          "./routes/authPages/teams/departments.tsx",
        ),
      ]),
    ),
    layout(
      "./components/layouts/contactsLayout.tsx",
      prefix("contacts", [
        index("./routes/authPages/contacts/index.tsx"),
        route("all", "./routes/authPages/contacts/all.tsx"),
        route("suspended", "./routes/authPages/contacts/suspended.tsx"),
        route("deleted", "./routes/authPages/contacts/deleted.tsx"),
      ]),
    ),
    route("/knowledge-base", "./routes/authPages/knowledgeBase.tsx"),
    route("/knowledge-base/new", "./routes/authPages/createKnowledgeBase.tsx"),
    route("/knowledge-base/:docId", "./routes/authPages/viewKnowledgeBase.tsx"),
    route("/conversations", "./routes/authPages/conversations.tsx"),
    route("/ai", "./routes/authPages/ai.tsx"),
    route("/reports", "./routes/authPages/reports.tsx"),
    route("/settings", "./routes/authPages/settings.tsx"),
  ]),
] satisfies RouteConfig;
