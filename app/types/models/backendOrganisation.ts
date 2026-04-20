import type { OrganisationStatus, SubscriptionPlan, SubscriptionStatus, TrialStatus } from "../enums";

export interface BackendOrganisation {
  id: string;
  documentId: string;
  name: string;
  slug: string;
  description: string;
  organisation_status: OrganisationStatus;
  subscription_plan: SubscriptionPlan;
  trial_ends_at: Date;
  trial_status: TrialStatus;
  subscription_ends_at: Date;
  subscription_status: SubscriptionStatus;
  createdAt: Date;
  updatedAt: Date;
}



export class Organisation implements BackendOrganisation {
    id: string;
    documentId: string;
    name: string;
    slug: string;
    description: string;
    organisation_status: OrganisationStatus;
    subscription_plan: SubscriptionPlan;
    trial_ends_at: Date;
    trial_status: TrialStatus;
    subscription_ends_at: Date;
    subscription_status: SubscriptionStatus;
    createdAt: Date;
    updatedAt: Date;

    constructor(organisation: BackendOrganisation) {
        this.id = organisation.id;
        this.documentId = organisation.documentId;
        this.name = organisation.name;
        this.slug = organisation.slug;
        this.description = organisation.description;
        this.organisation_status = organisation.organisation_status;
        this.subscription_plan = organisation.subscription_plan;
        this.trial_ends_at = organisation.trial_ends_at;
        this.trial_status = organisation.trial_status;
        this.subscription_ends_at = organisation.subscription_ends_at;
        this.subscription_status = organisation.subscription_status;
        this.createdAt = organisation.createdAt;
        this.updatedAt = organisation.updatedAt;
    }
}