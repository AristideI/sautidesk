export interface BackendContact {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  organisation: { id: number; documentID: string; name: string } | null;
}

export class Contact {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  organisation: { id: number; documentID: string; name: string } | null;

  constructor(backendContact: BackendContact) {
    this.id = backendContact.id;
    this.firstName = backendContact.first_name;
    this.lastName = backendContact.last_name;
    this.email = backendContact.email;
    this.phone = backendContact.phone;
    this.organisation = backendContact.organisation;
  }
}
