import { Navigate, useParams } from "react-router";

const VALID = new Set(["all", "suspended", "deleted"]);

export default function TeamsManagers() {
  const { status } = useParams();

  if (!status || !VALID.has(status)) {
    return <Navigate to="/teams/managers/all" replace />;
  }

  return <div />;
}
