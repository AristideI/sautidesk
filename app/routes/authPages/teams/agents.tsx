import { Navigate, useParams } from "react-router";

const VALID = new Set(["all", "suspended", "deleted"]);

export default function TeamsAgents() {
  const { status } = useParams();

  if (!status || !VALID.has(status)) {
    return <Navigate to="/teams/agents/all" replace />;
  }

  return <div />;
}
