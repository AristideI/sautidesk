import { Navigate, useParams } from "react-router";

const VALID = new Set(["all", "suspended", "deleted"]);

export default function TeamsDepartments() {
  const { status } = useParams();

  if (!status || !VALID.has(status)) {
    return <Navigate to="/teams/departments/all" replace />;
  }

  return <div />;
}
