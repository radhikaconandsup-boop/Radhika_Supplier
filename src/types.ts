/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TranslationSet {
  title: string;
  subtitle: string;
  search: string;
  addMember: string;
  addCase: string;
  addTraining: string;
  addMeeting: string;
  settings: string;
  dashboard: string;
  members: string;
  cases: string;
  trainings: string;
  meetings: string;
  finance: string;
  projects: string;
  employees: string;
  visitors: string;
  donations: string;
  reports: string;
  aiCounselor: string;
  flutterStudio: string;
  language: string;
  theme: string;
  logout: string;
  nepali: string;
  english: string;
  admin: string;
  staff: string;
  member: string;
  offlineMode: string;
  synced: string;
  offline: string;
  syncing: string;
  notices: string;
  agendas: string;
  minutes: string;
  income: string;
  expense: string;
  vouchers: string;
  receipts: string;
  totalMembers: string;
  activeCases: string;
  trainingGraduates: string;
  totalDonations: string;
  activeRole: string;
}

export type Language = "en" | "ne";
export type Theme = "light" | "dark";
export type UserRole = "Admin" | "Staff" | "Member";

export interface Member {
  id: string;
  fullName: string;
  fullNameNepali?: string;
  phone: string;
  address: string;
  citizenshipNo: string;
  registrationDate: string;
  photoUrl?: string;
  status: "Active" | "Inactive";
  membershipNo?: string;
  membershipFee?: number;
  feeStatus?: "Paid" | "Pending" | "Demanded";
}

export interface CaseFollowUp {
  id: string;
  date: string;
  notes: string;
  conductedBy: string;
}

export interface WomenCase {
  id: string;
  caseNo: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  incidentType: string;
  incidentDate: string;
  registeredDate: string;
  status: "New" | "Under Mediation" | "Referred to Court" | "Resolved";
  hearingDate?: string;
  evidenceChecked: string[];
  description: string;
  followUps: CaseFollowUp[];
}

export interface Participant {
  memberId: string;
  name: string;
  attended: boolean;
  certificateIssued: boolean;
  issuedDate?: string;
}

export interface Training {
  id: string;
  title: string;
  trainer: string;
  startDate: string;
  endDate: string;
  status: "Upcoming" | "Active" | "Completed";
  category: "Vocational" | "Legal Awareness" | "Empowerment";
  participants: Participant[];
}

export interface Meeting {
  id: string;
  title: string;
  date: string;
  time: string;
  noticeIssuedDate: string;
  status: "Scheduled" | "Concluded";
  agendas: string[];
  minutes: string;
  attendees: string[];
}

export interface Project {
  id: string;
  title: string;
  donor: string;
  budget: number;
  startDate: string;
  endDate: string;
  status: "Planned" | "In Progress" | "Completed" | "Ongoing";
  outreachCount: number;
  funder?: string;
  duration?: string;
  teamSize?: number;
  milestones: { title: string; completed: boolean }[];
}

export interface Employee {
  id: string;
  name: string;
  position: string;
  salary: number;
  phone: string;
  email: string;
  status: "Active" | "Resigned";
  fullName: string;
  designation: string;
  joinedDate: string;
  photoUrl: string;
  syncStatus: "Synced" | "Offline Queue";
}

export interface VisitorLog {
  id: string;
  fullName: string;
  organization: string;
  phone: string;
  purpose: string;
  checkInTime: string;
  checkOutTime?: string;
  comments?: string;
}

export interface Visitor {
  id: string;
  name: string;
  phone: string;
  purpose: string;
  date: string;
  time: string;
  remarks?: string;
}

export interface Donation {
  id: string;
  donorName: string;
  amount: number;
  date: string;
  purpose: string;
  receiptNo: string;
}

export interface FinancialVoucher {
  id: string;
  voucherNo: string;
  date: string;
  type: "Payment" | "Receipt" | "Journal";
  debitAccount: string;
  creditAccount: string;
  amount: number;
  particulars: string;
  enteredBy: string;
}
