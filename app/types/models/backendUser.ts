import type { Role } from "../role.type";
import type { Organisation } from "./backendOrganisation";

interface BackendUser {
  id: number;
  email: string;
  username: string;
  department: string;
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
  department: string;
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
    this.department = user.department;
    this.organisation = user.organisation;
    this.phone = user.phone;
    this.profile = user.profile;
    this.state = user.state;
    this.role = user.role;
    this.createdAt = user.createdAt;
  }
}
