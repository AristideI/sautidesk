import { authService } from "./services/auth.service";
import { departmentService } from "./services/department.service";
import { organisationService } from "./services/organisation.service";
import { roleService } from "./services/role.service";
import { usersService } from "./services/users.service";

export const API = {
  authService,
  roleService,
  usersService,
  departmentService,
  organisationService,
};
