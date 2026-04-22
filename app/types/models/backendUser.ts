import type { Role } from "../role.type";
import type { Organisation } from "./backendOrganisation";

interface BackendUser {
  id: number;
  email: string;
  /** Display name; often derived from first + last name. */
  username: string;
  firstName?: string;
  lastName?: string;
  /** Plain name or populated relation from the API. */
  department: string | { name?: string; id?: number; documentId?: string };
  organisation: Organisation;
  phone: string;
  profile: { url: string; alt: string };
  state: "active" | "inactive" | "suspended";
  role: Role;
  createdAt: Date;
}

export class User implements BackendUser {
  id: number;
  email: string;
  username: string;
  firstName?: string;
  lastName?: string;
  department: string | { name?: string; id?: number; documentId?: string };
  organisation: Organisation;
  phone: string;
  profile: { url: string; alt: string };
  state: "active" | "inactive" | "suspended";
  role: Role;
  createdAt: Date;
  constructor(user: BackendUser) {
    this.id = user.id;
    this.email = user.email;
    this.username = user.username;
    this.firstName = user.firstName;
    this.lastName = user.lastName;
    this.department = user.department;
    this.organisation = user.organisation;
    this.phone = user.phone;
    this.profile = user.profile;
    this.state = user.state;
    this.role = user.role;
    this.createdAt = user.createdAt;
  }
}
