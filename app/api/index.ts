import { authService } from "./services/auth.service";
import { contactService } from "./services/contact.service";
import { dashboardService } from "./services/dashboard.service";
import { departmentService } from "./services/department.service";
import { knowledgeBaseService } from "./services/knowledgeBase.service";
import { organisationService } from "./services/organisation.service";
import { roleService } from "./services/role.service";
import { ticketService } from "./services/ticket.service";
import { usersService } from "./services/users.service";

export const API = {
  authService,
  contactService,
  dashboardService,
  roleService,
  usersService,
  departmentService,
  organisationService,
  ticketService,
  knowledgeBaseService,
};
