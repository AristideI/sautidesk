import type {
  OrganisationStatus,
  SubscriptionPlan,
  SubscriptionStatus,
  TrialStatus,
} from "../enums";

export interface BackendOrganisation {
  id: number;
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

export class Organisation {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  description: string;
  organisation_status: OrganisationStatus;
  subscription_plan: SubscriptionPlan;
  trialEndsAt: Date;
  trialStatus: TrialStatus;
  subscriptionEndsAt: Date;
  subscriptionStatus: SubscriptionStatus;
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
    this.trialEndsAt = organisation.trial_ends_at;
    this.trialStatus = organisation.trial_status;
    this.subscriptionEndsAt = organisation.subscription_ends_at;
    this.subscriptionStatus = organisation.subscription_status;
    this.createdAt = organisation.createdAt;
    this.updatedAt = organisation.updatedAt;
  }
}
