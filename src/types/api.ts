export type Role = 'ADMIN' | 'MANAGER' | 'REP';
export type ContactStatus = 'LEAD' | 'PROSPECT' | 'CUSTOMER' | 'CHURNED';
export type DealStage = 'LEAD' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST';
export type ActivityType = 'CALL' | 'EMAIL' | 'MEETING' | 'TASK' | 'NOTE';

export interface User {
  id: number;
  email: string;
  fullName: string;
  role: Role;
  avatarUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Company {
  id: number;
  name: string;
  domain?: string | null;
  industry?: string | null;
  size?: string | null;
  phone?: string | null;
  website?: string | null;
  notes?: string | null;
  ownerId?: number | null;
  ownerName?: string | null;
  contactCount?: number;
  openDealValue?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Contact {
  id: number;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  title?: string | null;
  companyId?: number | null;
  companyName?: string | null;
  ownerId?: number | null;
  ownerName?: string | null;
  status: ContactStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Deal {
  id: number;
  title: string;
  amount: number;
  currency: string;
  stage: DealStage;
  probability?: number | null;
  expectedCloseDate?: string | null;
  companyId?: number | null;
  companyName?: string | null;
  primaryContactId?: number | null;
  primaryContactName?: string | null;
  ownerId?: number | null;
  ownerName?: string | null;
  notes?: string | null;
  closedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Activity {
  id: number;
  type: ActivityType;
  subject: string;
  description?: string | null;
  dueAt?: string | null;
  completedAt?: string | null;
  contactId?: number | null;
  contactName?: string | null;
  dealId?: number | null;
  dealTitle?: string | null;
  companyId?: number | null;
  companyName?: string | null;
  ownerId?: number | null;
  ownerName?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface PipelineStage {
  stage: DealStage;
  count: number;
  value: number;
}

export interface DashboardSummary {
  pipelineValue: number;
  wonThisMonth: number;
  openDeals: number;
  activitiesDueToday: number;
  totalContacts: number;
  totalCompanies: number;
  pipeline: PipelineStage[];
  recentActivities: Activity[];
}

export interface InsightsPoint {
  month: string;
  label: string;
  committed: number;
  weighted: number;
}

export interface DashboardInsights {
  startMonth: string;
  endMonth: string;
  openPipeline: number;
  weightedPipeline: number;
  wonThisMonth: number;
  openDeals: number;
  activitiesDueToday: number;
  forecastDeals: number;
  series: InsightsPoint[];
}

export interface CompanyInput {
  name: string;
  domain?: string;
  industry?: string;
  size?: string;
  phone?: string;
  website?: string;
  notes?: string;
}

export interface ContactInput {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  title?: string;
  companyId?: number | null;
  status?: ContactStatus;
  notes?: string;
}

export interface DealInput {
  title: string;
  amount: number;
  currency?: string;
  stage?: DealStage;
  probability?: number | null;
  expectedCloseDate?: string | null;
  companyId?: number | null;
  primaryContactId?: number | null;
  notes?: string;
}

export interface ActivityInput {
  type: ActivityType;
  subject: string;
  description?: string;
  dueAt?: string | null;
  contactId?: number | null;
  dealId?: number | null;
  companyId?: number | null;
}
