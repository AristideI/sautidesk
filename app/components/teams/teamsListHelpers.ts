import type { User } from "~/types/models/backendUser";
import type { Department } from "~/types/models/department";

export function matchesQuery(text: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return text.toLowerCase().includes(q);
}

export function filterUsersByToolbarQuery(
  users: User[],
  query: string,
): User[] {
  if (!query.trim()) return users;
  return users.filter(
    (u) =>
      matchesQuery(u.username, query) ||
      matchesQuery(u.email, query) ||
      matchesQuery(u.department ?? "", query) ||
      matchesQuery(u.phone ?? "", query),
  );
}

export type UserSortField = "username" | "email" | "department" | "phone";

export function sortUsers(
  users: User[],
  field: UserSortField,
  ascending: boolean,
): User[] {
  const dir = ascending ? 1 : -1;
  return [...users].sort((a, b) => {
    const av = String(a[field] ?? "").toLowerCase();
    const bv = String(b[field] ?? "").toLowerCase();
    if (av < bv) return -1 * dir;
    if (av > bv) return 1 * dir;
    return 0;
  });
}

export function filterDepartmentsByToolbarQuery(
  departments: Department[],
  query: string,
): Department[] {
  if (!query.trim()) return departments;
  return departments.filter(
    (d) =>
      matchesQuery(d.name, query) || matchesQuery(d.description ?? "", query),
  );
}

export type DepartmentSortField = "name" | "description";

export function sortDepartments(
  departments: Department[],
  field: DepartmentSortField,
  ascending: boolean,
): Department[] {
  const dir = ascending ? 1 : -1;
  return [...departments].sort((a, b) => {
    const av = String(
      field === "name" ? a.name : (a.description ?? ""),
    ).toLowerCase();
    const bv = String(
      field === "name" ? b.name : (b.description ?? ""),
    ).toLowerCase();
    if (av < bv) return -1 * dir;
    if (av > bv) return 1 * dir;
    return 0;
  });
}
