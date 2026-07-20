/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Member, 
  WomenCase, 
  Training, 
  Meeting, 
  Project, 
  Employee, 
  VisitorLog, 
  Donation, 
  FinancialVoucher, 
  Language, 
  Theme, 
  UserRole,
  CaseFollowUp
} from "./types";

import { 
  initialMembers, 
  initialCases, 
  initialTrainings, 
  initialMeetings, 
  initialProjects, 
  initialEmployees, 
  initialVisitors, 
  initialDonations, 
  initialVouchers, 
  translations 
} from "./data/mockData";

import { flutterCodebase } from "./data/flutterCode";

// UI Module Imports
import Dashboard from "./components/Dashboard";
import MemberManagement from "./components/MemberManagement";
import CaseManagement from "./components/CaseManagement";
import TrainingManagement from "./components/TrainingManagement";
import MeetingManagement from "./components/MeetingManagement";
import FinanceManagement from "./components/FinanceManagement";
import ProjectManagement from "./components/ProjectManagement";
import EmployeeManagement from "./components/EmployeeManagement";
import VisitorRegister from "./components/VisitorRegister";
import AICounselor from "./components/AICounselor";

// Icons
import { 
  Building, 
  Moon, 
  Sun, 
  LogOut, 
  Database, 
  Smartphone,
  CheckCircle,
  FileText,
  Users,
  GraduationCap,
  Megaphone,
  Coins,
  Briefcase,
  ClipboardCheck,
  MessageSquareCode,
  Globe,
  Lock,
  ChevronRight,
  Menu,
  X,
  AlertCircle
} from "lucide-react";

export default function App() {
  // Global App States
  const [language, setLanguage] = useState<Language>("en");
  const [theme, setTheme] = useState<Theme>("light");
  const [isAuthenticated, setIsAuthenticated] = useState(true); // Default to logged in for direct workspace interaction
  const [userRole, setUserRole] = useState<UserRole>("Admin");
  const [currentTab, setCurrentTab] = useState<string>("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Core Database States
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [cases, setCases] = useState<WomenCase[]>(initialCases);
  const [trainings, setTrainings] = useState<Training[]>(initialTrainings);
  const [meetings, setMeetings] = useState<Meeting[]>(initialMeetings);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [donations, setDonations] = useState<Donation[]>(initialDonations);
  const [vouchers, setVouchers] = useState<FinancialVoucher[]>(initialVouchers);

  // Map and initialize initialVisitors to VisitorLog[] structures
  const [visitors, setVisitors] = useState<VisitorLog[]>(() => {
    return initialVisitors.map((v) => ({
      id: v.id,
      fullName: v.name,
      organization: "General Citizen",
      phone: v.phone,
      purpose: v.purpose,
      checkInTime: `${v.date}, ${v.time}`,
      comments: v.remarks || "Visited WRDC desk"
    }));
  });

  // Shortcut transition context for the AI Counselor
  const [aiPresetMessage, setAiPresetMessage] = useState("");
  const [aiPresetContext, setAiPresetContext] = useState("");

  // Login credentials simulation states
  const [username, setUsername] = useState("admin@wrdc.org");
  const [password, setPassword] = useState("wrdc123");
  const [loginRole, setLoginRole] = useState<UserRole>("Admin");
  const [loginError, setLoginError] = useState("");

  const t = translations[language];

  // TAB ACTION ROUTERS
  const handleNavigateToAI = (context: string, initialMessage: string) => {
    setAiPresetContext(context);
    setAiPresetMessage(initialMessage);
    setCurrentTab("aiCounselor");
  };

  // MEMBER HANDLERS
  const handleAddMember = (newMember: Omit<Member, "id">) => {
    const nextId = `MEM-${100 + members.length + 1}`;
    const member: Member = {
      ...newMember,
      id: nextId
    };
    setMembers([member, ...members]);
  };

  const handleEditMember = (editedMember: Member) => {
    setMembers(members.map(m => m.id === editedMember.id ? editedMember : m));
  };

  const handleDeleteMember = (id: string) => {
    setMembers(members.filter(m => m.id !== id));
  };

  // CASES HANDLERS
  const handleAddCase = (newCase: Omit<WomenCase, "id" | "caseNo">) => {
    const nextId = `CASE-${200 + cases.length + 1}`;
    const nextCaseNo = `WRDC-2026-${String(cases.length + 1).padStart(3, '0')}`;
    const record: WomenCase = {
      ...newCase,
      id: nextId,
      caseNo: nextCaseNo,
      followUps: []
    };
    setCases([record, ...cases]);
  };

  const handleUpdateCaseStatus = (id: string, status: WomenCase["status"]) => {
    setCases(cases.map(c => c.id === id ? { ...c, status } : c));
  };

  const handleAddFollowUp = (caseId: string, followUp: Omit<CaseFollowUp, "id">) => {
    const followRecord: CaseFollowUp = {
      ...followUp,
      id: `F-${Date.now()}`
    };
    setCases(cases.map(c => {
      if (c.id === caseId) {
        return {
          ...c,
          followUps: [followRecord, ...c.followUps]
        };
      }
      return c;
    }));
  };

  const handleUpdateHearingDate = (caseId: string, hearingDate: string) => {
    setCases(cases.map(c => c.id === caseId ? { ...c, hearingDate } : c));
  };

  // TRAINING HANDLERS
  const handleAddTraining = (newTraining: Omit<Training, "id" | "participants">) => {
    const nextId = `TRN-${300 + trainings.length + 1}`;
    const trainingRecord: Training = {
      ...newTraining,
      id: nextId,
      participants: []
    };
    setTrainings([trainingRecord, ...trainings]);
  };

  const handleEnrollMember = (trainingId: string, memberId: string, name: string) => {
    setTrainings(trainings.map(t => {
      if (t.id === trainingId) {
        return {
          ...t,
          participants: [
            ...t.participants,
            { memberId, name, attended: true, certificateIssued: false }
          ]
        };
      }
      return t;
    }));
  };

  const handleToggleAttendance = (trainingId: string, memberId: string) => {
    setTrainings(trainings.map(t => {
      if (t.id === trainingId) {
        return {
          ...t,
          participants: t.participants.map(p => {
            if (p.memberId === memberId) {
              return { ...p, attended: !p.attended };
            }
            return p;
          })
        };
      }
      return t;
    }));
  };

  const handleIssueCertificate = (trainingId: string, memberId: string) => {
    const today = new Date().toISOString().split("T")[0];
    setTrainings(trainings.map(t => {
      if (t.id === trainingId) {
        return {
          ...t,
          participants: t.participants.map(p => {
            if (p.memberId === memberId) {
              return { ...p, certificateIssued: true, issuedDate: today };
            }
            return p;
          })
        };
      }
      return t;
    }));
  };

  // MEETING HANDLERS
  const handleAddMeeting = (newMeeting: Omit<Meeting, "id" | "status">) => {
    const nextId = `MEET-${400 + meetings.length + 1}`;
    const meetingRecord: Meeting = {
      ...newMeeting,
      id: nextId,
      status: "Scheduled"
    };
    setMeetings([meetingRecord, ...meetings]);
  };

  const handleConcludeMeeting = (id: string, minutes: string) => {
    setMeetings(meetings.map(m => m.id === id ? { ...m, status: "Concluded", minutes } : m));
  };

  // PROJECT HANDLERS
  const handleAddProject = (newProject: Omit<Project, "id">) => {
    const nextId = `PRJ-${500 + projects.length + 1}`;
    const projectRecord: Project = {
      ...newProject,
      id: nextId,
      donor: newProject.funder || "General Sponsor",
      outreachCount: 0,
      startDate: "2026-07-20",
      endDate: "2026-12-31"
    };
    setProjects([projectRecord, ...projects]);
  };

  const handleToggleMilestone = (projectId: string, milestoneIdx: number) => {
    setProjects(projects.map(p => {
      if (p.id === projectId) {
        return {
          ...p,
          milestones: p.milestones.map((m, idx) => idx === milestoneIdx ? { ...m, completed: !m.completed } : m)
        };
      }
      return p;
    }));
  };

  // EMPLOYEE HANDLERS
  const handleAddEmployee = (newEmp: Omit<Employee, "id">) => {
    const nextId = `EMP-${600 + employees.length + 1}`;
    const employeeRecord: Employee = {
      ...newEmp,
      id: nextId,
      name: newEmp.fullName,
      position: newEmp.designation,
      email: "staff@wrdcjanakpur.org",
      status: "Active"
    };
    setEmployees([employeeRecord, ...employees]);
  };

  // VISITOR HANDLERS
  const handleAddVisitor = (newVisitor: Omit<VisitorLog, "id" | "checkOutTime">) => {
    const nextId = `VIS-${700 + visitors.length + 1}`;
    const visitorRecord: VisitorLog = {
      ...newVisitor,
      id: nextId
    };
    setVisitors([visitorRecord, ...visitors]);
  };

  const handleCheckOutVisitor = (id: string, time: string) => {
    setVisitors(visitors.map(v => v.id === id ? { ...v, checkOutTime: time } : v));
  };

  // FINANCE HANDLERS
  const handleAddVoucher = (newVoucher: Omit<FinancialVoucher, "id">) => {
    const nextId = `VOU-${900 + vouchers.length + 1}`;
    const voucherRecord: FinancialVoucher = {
      ...newVoucher,
      id: nextId
    };
    setVouchers([voucherRecord, ...vouchers]);
  };

  const handleAddDonation = (newDonation: Omit<Donation, "id" | "receiptNo">) => {
    const nextId = `DON-${800 + donations.length + 1}`;
    const receiptNo = `REC-2026-${800 + donations.length + 1}`;
    const donationRecord: Donation = {
      ...newDonation,
      id: nextId,
      receiptNo
    };
    setDonations([donationRecord, ...donations]);
  };

  // LOGIN PROCESS SIMULATION
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    if (!username || !password) {
      setLoginError("Please enter your registered credentials.");
      return;
    }

    // Accept generic passwords for local prototyping and review ease
    setUserRole(loginRole);
    setIsAuthenticated(true);
    setCurrentTab("dashboard");
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  // Sidebar list of operational modules
  const navigationItems = [
    { id: "dashboard", label: t.dashboard, icon: Building },
    { id: "members", label: t.members, icon: Users },
    { id: "cases", label: t.cases, icon: FileText },
    { id: "trainings", label: t.trainings, icon: GraduationCap },
    { id: "meetings", label: t.meetings, icon: Megaphone },
    { id: "finance", label: t.finance, icon: Coins },
    { id: "projects", label: t.projects, icon: Briefcase },
    { id: "employees", label: t.employees, icon: Users },
    { id: "visitors", label: t.visitors, icon: ClipboardCheck },
    { id: "aiCounselor", label: t.aiCounselor, icon: MessageSquareCode },
    { id: "flutterStudio", label: t.flutterStudio, icon: Smartphone }
  ];

  return (
    <div className={`${theme === "dark" ? "dark bg-zinc-950 text-zinc-100" : "bg-red-50 text-zinc-800"} min-h-screen transition-colors duration-200`}>
      {/* Outer shell containing either login or workspace */}
      {!isAuthenticated ? (
        // ELEGANT MATERIAL 3 LOGIN PORTAL
        <div className="min-h-screen flex items-center justify-center p-4 bg-red-50 dark:bg-zinc-950 relative overflow-hidden font-sans">
          {/* Blur Background circles */}
          <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-teal-600/10 dark:bg-teal-900/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-emerald-600/10 dark:bg-emerald-900/10 rounded-full blur-3xl"></div>

          <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800/80 shadow-2xl p-8 space-y-6 relative z-10">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-teal-700 text-white rounded-2xl mx-auto flex items-center justify-center shadow-md">
                <Building className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-display font-bold text-zinc-800 dark:text-zinc-100 whitespace-nowrap">
                Nari Hakhit Bikash Kendra
              </h2>
              <p className="text-xs text-zinc-400">
                Women Rights & Development Center (WRDC), Janakpurdham
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs font-sans">
              {loginError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 text-red-600 rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <p>{loginError}</p>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">Username / Email</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-250 dark:border-zinc-700 rounded-xl text-zinc-800 dark:text-zinc-100 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">Access Key / Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-250 dark:border-zinc-700 rounded-xl text-zinc-800 dark:text-zinc-100 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">Access Duty Role</label>
                <select
                  value={loginRole}
                  onChange={(e) => setLoginRole(e.target.value as UserRole)}
                  className="w-full p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-250 dark:border-zinc-700 rounded-xl text-zinc-800 dark:text-zinc-100 focus:outline-hidden"
                >
                  <option value="Admin">Admin (Executive Director)</option>
                  <option value="Staff">Staff (Field Advocacy Officer)</option>
                  <option value="Member">Member (Registered Beneficiary)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full p-3.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer mt-4"
              >
                <Lock className="w-4 h-4" />
                Authenticate Workspace
              </button>
            </form>
          </div>
        </div>
      ) : (
        // ADMINISTRATIVE MULTI-TAB WORKSPACE
        <div className="min-h-screen flex flex-col font-sans">
          {/* Top Header details */}
          <header className="bg-blue-900 dark:bg-blue-950 border-b border-blue-850 dark:border-blue-900 px-6 py-4 sticky top-0 z-40 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
                className="lg:hidden p-2 text-blue-100 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-800 text-white rounded-xl border border-blue-700">
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="font-display font-bold text-sm tracking-wide text-white whitespace-nowrap">
                    {t.title}
                  </h1>
                  <p className="text-[10px] text-blue-200 font-mono hidden sm:block">
                    Janakpurdham-7, Dhanusha, Nepal | Support: 9804801815 | wrdcjanakpur2346@gmail.com
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Actions Header Toolbar */}
            <div className="flex items-center gap-3">
              {/* Active Role tag switcher */}
              <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-blue-200 bg-blue-800/60 dark:bg-blue-900 border border-blue-700/50 px-2.5 py-1.5 rounded-lg">
                <Database className="w-3.5 h-3.5 text-blue-300" />
                {t.activeRole}: {userRole}
              </div>

              {/* Language Switch */}
              <button
                onClick={() => setLanguage(language === "en" ? "ne" : "en")}
                className="p-2 border border-blue-700 bg-blue-800/80 hover:bg-blue-800 text-white rounded-xl transition-all cursor-pointer flex items-center gap-1 text-[10px] font-bold tracking-wider"
                title={t.language}
              >
                <Globe className="w-4 h-4 text-blue-300" />
                <span>{language === "en" ? "नेपाली" : "English"}</span>
              </button>

              {/* Theme toggle */}
              <button
                onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                className="p-2 border border-blue-700 bg-blue-800/80 hover:bg-blue-800 rounded-xl transition-all cursor-pointer text-blue-200"
                title={t.theme}
              >
                {theme === "light" ? <Moon className="w-4 h-4 text-blue-300" /> : <Sun className="w-4 h-4 text-amber-300" />}
              </button>

              {/* Logout button */}
              <button
                onClick={handleLogout}
                className="p-2 border border-blue-700 bg-blue-800/80 hover:bg-red-900/50 hover:border-red-500 hover:text-red-300 rounded-xl transition-all cursor-pointer text-blue-200"
                title={t.logout}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Main workspace panels */}
          <div className="flex-1 flex overflow-hidden">
            {/* Sidebar navigation panel */}
            <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800/80 p-5 flex flex-col justify-between transform transition-transform duration-350 lg:static lg:translate-x-0 ${
              isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
            }`}>
              <div className="space-y-6">
                <div className="flex items-center justify-between lg:hidden">
                  <span className="font-bold text-xs uppercase text-zinc-400">Navigation</span>
                  <button onClick={() => setIsMobileMenuOpen(false)} className="text-zinc-400">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest pl-3 mb-2 font-sans">
                    Core Operations
                  </p>

                  <nav className="space-y-1">
                    {navigationItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            setCurrentTab(item.id);
                            setIsMobileMenuOpen(false);
                          }}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-sans font-semibold tracking-wide flex items-center justify-between transition-all cursor-pointer ${
                            currentTab === item.id 
                              ? "bg-teal-700 hover:bg-teal-700 text-white shadow-xs" 
                              : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 hover:text-zinc-900 dark:hover:text-zinc-200"
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <Icon className={`w-4 h-4 shrink-0 ${currentTab === item.id ? "text-white" : "text-teal-600 dark:text-teal-400"}`} />
                            {item.label}
                          </span>
                          {currentTab === item.id && <ChevronRight className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </nav>
                </div>
              </div>

              {/* Offline SQLite Sync Status Block */}
              <div className="mt-8 border-t border-zinc-150 dark:border-zinc-800/80 pt-4 space-y-2">
                <div className="flex items-center justify-between text-[10px] font-mono font-bold text-zinc-400">
                  <span>SQLite Offline Mode</span>
                  <span className="text-emerald-500">Active</span>
                </div>
                <div className="bg-zinc-50 dark:bg-zinc-850 p-3 rounded-xl border border-zinc-200/50 dark:border-zinc-800 text-[11px] font-sans text-zinc-500 dark:text-zinc-400 space-y-1">
                  <p className="font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    {t.synced}
                  </p>
                  <p className="text-[10px] text-zinc-400 leading-normal">
                    Mobile logs are synchronized instantly to Firebase Cloud once internet resumes.
                  </p>
                </div>
              </div>
            </aside>

            {/* Mobile menu backdrop */}
            {isMobileMenuOpen && (
              <div 
                onClick={() => setIsMobileMenuOpen(false)} 
                className="fixed inset-0 bg-black/50 backdrop-blur-xs z-30 lg:hidden"
              ></div>
            )}

            {/* Content viewboard */}
            <main className="flex-1 overflow-y-auto p-6 md:p-8">
              {currentTab === "dashboard" && (
                <Dashboard
                  language={language}
                  userRole={userRole}
                  members={members}
                  cases={cases}
                  trainings={trainings}
                  vouchers={vouchers}
                  donations={donations}
                  onNavigate={(tab) => setCurrentTab(tab)}
                />
              )}

              {currentTab === "members" && (
                <MemberManagement
                  language={language}
                  members={members}
                  onAddMember={handleAddMember}
                  onEditMember={handleEditMember}
                  onDeleteMember={handleDeleteMember}
                />
              )}

              {currentTab === "cases" && (
                <CaseManagement
                  language={language}
                  cases={cases}
                  onAddCase={handleAddCase}
                  onUpdateCaseStatus={handleUpdateCaseStatus}
                  onAddFollowUp={handleAddFollowUp}
                  onUpdateHearingDate={handleUpdateHearingDate}
                  onAskAI={handleNavigateToAI}
                />
              )}

              {currentTab === "trainings" && (
                <TrainingManagement
                  language={language}
                  trainings={trainings}
                  members={members}
                  onAddTraining={handleAddTraining}
                  onEnrollMember={handleEnrollMember}
                  onToggleAttendance={handleToggleAttendance}
                  onIssueCertificate={handleIssueCertificate}
                />
              )}

              {currentTab === "meetings" && (
                <MeetingManagement
                  language={language}
                  meetings={meetings}
                  onAddMeeting={handleAddMeeting}
                  onConcludeMeeting={handleConcludeMeeting}
                />
              )}

              {currentTab === "finance" && (
                <FinanceManagement
                  language={language}
                  vouchers={vouchers}
                  donations={donations}
                  onAddVoucher={handleAddVoucher}
                  onAddDonation={handleAddDonation}
                />
              )}

              {currentTab === "projects" && (
                <ProjectManagement
                  language={language}
                  projects={projects}
                  onAddProject={handleAddProject}
                  onToggleMilestone={handleToggleMilestone}
                />
              )}

              {currentTab === "employees" && (
                <EmployeeManagement
                  language={language}
                  employees={employees}
                  onAddEmployee={handleAddEmployee}
                />
              )}

              {currentTab === "visitors" && (
                <VisitorRegister
                  language={language}
                  visitors={visitors}
                  onAddVisitor={handleAddVisitor}
                  onCheckOutVisitor={handleCheckOutVisitor}
                />
              )}

              {currentTab === "aiCounselor" && (
                <AICounselor
                  language={language}
                  initialMessage={aiPresetMessage}
                  initialContext={aiPresetContext}
                  onClearInitial={() => {
                    setAiPresetMessage("");
                    setAiPresetContext("");
                  }}
                />
              )}

              {currentTab === "flutterStudio" && (
                <div className="space-y-6 fade-in">
                  <div>
                    <h2 className="text-xl font-display font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
                      <Smartphone className="w-6 h-6 text-teal-600" />
                      Flutter Mobile App Studio
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans mt-0.5">
                      Technical directory, offline SQLite schema codes, and Riverpod State architecture
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Repository Folder structure preview */}
                    <div className="lg:col-span-1 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl p-5 space-y-4 max-h-[500px] overflow-y-auto">
                      <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider font-sans">
                        Directory Blueprint
                      </h3>
                      <div className="font-mono text-[10px] space-y-2 text-zinc-600 dark:text-zinc-400">
                        <p className="font-bold text-teal-600">📁 wrdc_app/</p>
                        <p className="pl-3">📁 android/</p>
                        <p className="pl-3">📁 ios/</p>
                        <p className="pl-3 font-bold text-teal-600">📁 lib/</p>
                        <p className="pl-6">📁 models/ <span className="text-zinc-400 font-sans">(sqlite schema)</span></p>
                        <p className="pl-6">📁 providers/ <span className="text-zinc-400 font-sans">(riverpod sync)</span></p>
                        <p className="pl-6">📁 views/ <span className="text-zinc-400 font-sans">(material ui)</span></p>
                        <p className="pl-9">📄 splash_screen.dart</p>
                        <p className="pl-9">📄 login_screen.dart</p>
                        <p className="pl-9">📄 dashboard_screen.dart</p>
                        <p className="pl-9">📄 member_management.dart</p>
                        <p className="pl-9">📄 case_registration.dart</p>
                        <p className="pl-9">📄 voucher_entry.dart</p>
                        <p className="pl-6">📄 main.dart</p>
                        <p className="pl-3 text-amber-600">📄 pubspec.yaml</p>
                      </div>
                    </div>

                    {/* Source file viewer container */}
                    <div className="lg:col-span-3 bg-zinc-900 text-zinc-100 rounded-2xl p-6 border border-zinc-850 shadow-xs flex flex-col justify-between overflow-hidden relative min-h-[450px]">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                          <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-red-500"></span>
                            <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
                            <span className="w-3 h-3 rounded-full bg-green-500"></span>
                            <span className="text-xs font-mono text-zinc-400 ml-2">lib/models/database_helper.dart</span>
                          </div>
                          <span className="text-[10px] font-mono bg-zinc-800 text-teal-400 px-2 py-0.5 rounded-md uppercase font-semibold">
                            SQLite Active
                          </span>
                        </div>

                        <pre className="text-[11px] font-mono text-zinc-300 leading-relaxed overflow-x-auto select-all max-h-[350px] p-2">
{`import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';

class DatabaseHelper {
  static final DatabaseHelper instance = DatabaseHelper._init();
  static Database? _database;
  DatabaseHelper._init();

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDB('wrdc_offline.db');
    return _database!;
  }

  Future<Database> _initDB(String filePath) async {
    final dbPath = await getDatabasesPath();
    final path = join(dbPath, filePath);
    return await openDatabase(path, version: 1, onCreate: _createDB);
  }

  Future _createDB(Database db, int version) async {
    // SQLite Tables matching WRDC requirements
    await db.execute('''
      CREATE TABLE members (
        id TEXT PRIMARY KEY,
        fullName TEXT NOT NULL,
        phone TEXT NOT NULL,
        address TEXT NOT NULL,
        citizenshipNo TEXT NOT NULL,
        registrationDate TEXT NOT NULL,
        status TEXT NOT NULL
      )
    ''');

    await db.execute('''
      CREATE TABLE cases (
        id TEXT PRIMARY KEY,
        caseNo TEXT NOT NULL,
        clientName TEXT NOT NULL,
        clientPhone TEXT NOT NULL,
        clientAddress TEXT NOT NULL,
        incidentType TEXT NOT NULL,
        registeredDate TEXT NOT NULL,
        status TEXT NOT NULL,
        description TEXT NOT NULL
      )
    ''');
  }
}`}
                        </pre>
                      </div>

                      <div className="pt-4 border-t border-zinc-800 text-zinc-500 text-[10px] font-mono text-right">
                        Ready for production android compilation targets.
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </main>
          </div>
        </div>
      )}
    </div>
  );
}
