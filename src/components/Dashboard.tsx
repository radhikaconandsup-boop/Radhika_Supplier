/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Member, WomenCase, Training, FinancialVoucher, Donation, Language, UserRole } from "../types";
import { translations } from "../data/mockData";
import { 
  Users, 
  FileText, 
  GraduationCap, 
  Coins, 
  Activity, 
  AlertCircle, 
  Calendar, 
  CheckCircle, 
  ArrowUpRight, 
  Clock,
  ShieldCheck,
  TrendingUp,
  MapPin
} from "lucide-react";

interface DashboardProps {
  language: Language;
  userRole: UserRole;
  members: Member[];
  cases: WomenCase[];
  trainings: Training[];
  vouchers: FinancialVoucher[];
  donations: Donation[];
  onNavigate: (tab: string) => void;
}

export default function Dashboard({
  language,
  userRole,
  members,
  cases,
  trainings,
  vouchers,
  donations,
  onNavigate
}: DashboardProps) {
  const t = translations[language];
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  // Statistics calculations
  const totalMembersCount = members.length;
  const activeCasesCount = cases.filter(c => c.status !== "Resolved").length;
  const totalDonationsAmount = donations.reduce((sum, d) => sum + d.amount, 0);
  
  // Calculate total graduates
  let totalGraduates = 0;
  trainings.forEach(training => {
    if (training.status === "Completed") {
      totalGraduates += training.participants.filter(p => p.certificateIssued).length;
    }
  });

  // Incident types aggregation
  const incidentCounts: Record<string, number> = {};
  cases.forEach(c => {
    const type = c.incidentType.split(" / ")[0] || c.incidentType;
    incidentCounts[type] = (incidentCounts[type] || 0) + 1;
  });

  const incidentTypesData = Object.entries(incidentCounts).map(([name, count]) => ({
    name,
    count
  }));

  // Budget summaries (Voucher based)
  const totalExpenses = vouchers
    .filter(v => v.type === "Payment")
    .reduce((sum, v) => sum + v.amount, 0);

  // Simulated Nepalese Calendar date (Bikram Sambat - BS)
  // 2026 AD is roughly 2083 BS
  const nepaliDateStr = language === "ne" 
    ? "साउन ५, २०८३ (सोमबार)" 
    : "Shrawan 5, 2083 BS (Monday)";

  return (
    <div id="wrdc-dashboard-view" className="space-y-6 fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-teal-800 to-teal-950 text-white rounded-2xl p-6 md:p-8 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-teal-700/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl -ml-20 -mb-20"></div>
        
        <div className="relative z-10 md:flex md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-700/30 border border-teal-500/20 text-xs text-teal-300 font-mono">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              {t.synced}
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-bold tracking-tight">
              {language === "ne" ? "नमस्ते, " : "Namaste, "}
              <span className="text-teal-300 font-medium">
                {userRole === "Admin" ? t.admin : userRole === "Staff" ? t.staff : t.member}
              </span>
            </h1>
            <p className="text-teal-100/80 text-sm max-w-xl font-sans">
              {language === "ne" 
                ? "जनकपुरधाम-७, धनुषामा अवस्थित नारी हकहित विकास केन्द्रको आधिकारिक व्यवस्थापन प्रणाली। महिला हकहित र न्यायका लागि समर्पित।"
                : "Welcome to the WRDC centralized platform in Janakpurdham-7, Dhanusha. Advocating women empowerment, vocational security, and gender justice."}
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex items-center gap-3 bg-teal-900/40 backdrop-blur-xs border border-teal-700/50 rounded-xl px-4 py-3">
            <Calendar className="w-5 h-5 text-teal-400" />
            <div>
              <p className="text-xs text-teal-300/80 font-mono">{nepaliDateStr}</p>
              <p className="text-xs text-teal-100/60 font-mono">2026-07-20 UTC</p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Members */}
        <button 
          onClick={() => onNavigate("members")}
          className="group text-left bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs hover:border-teal-500 hover:shadow-md transition-all duration-200"
        >
          <div className="flex items-center justify-between">
            <span className="p-3 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 rounded-xl group-hover:bg-teal-600 group-hover:text-white transition-all duration-300">
              <Users className="w-5 h-5" />
            </span>
            <span className="text-xs font-mono font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" />
              Active
            </span>
          </div>
          <p className="mt-4 text-xs font-medium text-zinc-500 dark:text-zinc-400 font-sans uppercase tracking-wider">{t.totalMembers}</p>
          <p className="text-2xl font-bold font-display text-zinc-800 dark:text-zinc-100 mt-1">{totalMembersCount}</p>
        </button>

        {/* Active Cases */}
        <button 
          onClick={() => onNavigate("cases")}
          className="group text-left bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs hover:border-teal-500 hover:shadow-md transition-all duration-200"
        >
          <div className="flex items-center justify-between">
            <span className="p-3 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-300 rounded-xl group-hover:bg-red-600 group-hover:text-white transition-all duration-300">
              <FileText className="w-5 h-5" />
            </span>
            <span className="text-xs font-mono font-medium text-amber-600 bg-amber-50 dark:bg-amber-950/30 px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <Activity className="w-3 h-3 animate-pulse" />
              {language === "ne" ? "कार्यरत" : "Pending"}
            </span>
          </div>
          <p className="mt-4 text-xs font-medium text-zinc-500 dark:text-zinc-400 font-sans uppercase tracking-wider">{t.activeCases}</p>
          <p className="text-2xl font-bold font-display text-zinc-800 dark:text-zinc-100 mt-1">{activeCasesCount}</p>
        </button>

        {/* Training Graduates */}
        <button 
          onClick={() => onNavigate("trainings")}
          className="group text-left bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs hover:border-teal-500 hover:shadow-md transition-all duration-200"
        >
          <div className="flex items-center justify-between">
            <span className="p-3 bg-purple-50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-300 rounded-xl group-hover:bg-purple-600 group-hover:text-white transition-all duration-300">
              <GraduationCap className="w-5 h-5" />
            </span>
            <span className="text-xs font-mono font-medium text-teal-600 bg-teal-50 dark:bg-teal-950/30 px-2 py-0.5 rounded-full">
              {language === "ne" ? "सक्षम" : "Certified"}
            </span>
          </div>
          <p className="mt-4 text-xs font-medium text-zinc-500 dark:text-zinc-400 font-sans uppercase tracking-wider">{t.trainingGraduates}</p>
          <p className="text-2xl font-bold font-display text-zinc-800 dark:text-zinc-100 mt-1">{totalGraduates}</p>
        </button>

        {/* Total Donations */}
        <button 
          onClick={() => onNavigate("finance")}
          className="group text-left bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs hover:border-teal-500 hover:shadow-md transition-all duration-200"
        >
          <div className="flex items-center justify-between">
            <span className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 rounded-xl group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300">
              <Coins className="w-5 h-5" />
            </span>
            <span className="text-xs font-mono font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-full">
              NPR
            </span>
          </div>
          <p className="mt-4 text-xs font-medium text-zinc-500 dark:text-zinc-400 font-sans uppercase tracking-wider">{t.totalDonations}</p>
          <p className="text-2xl font-bold font-display text-zinc-800 dark:text-zinc-100 mt-1">
            रू {totalDonationsAmount.toLocaleString()}
          </p>
        </button>
      </div>

      {/* Graphs and Visual Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Case Categories Breakdown */}
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-display font-semibold text-zinc-800 dark:text-zinc-100">
                {language === "ne" ? "मुद्दाको प्रकृति विश्लेषण" : "Case Types & Categories Breakdown"}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans mt-0.5">
                {language === "ne" ? "WRDC मा दर्ता भएका मुद्दाहरूको वितरण" : "Distribution of women advocacy records by case nature"}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono bg-zinc-50 dark:bg-zinc-800/50 px-2.5 py-1 rounded-lg border border-zinc-100 dark:border-zinc-800 text-zinc-500">
              <Activity className="w-3.5 h-3.5 text-teal-600" />
              Live Ledger
            </div>
          </div>

          {/* SVG Bar Chart with Hover Effects */}
          <div className="relative pt-4">
            <div className="space-y-4">
              {incidentTypesData.map((item, index) => {
                const maxVal = Math.max(...incidentTypesData.map(d => d.count), 1);
                const pct = (item.count / maxVal) * 100;
                return (
                  <div 
                    key={item.name} 
                    className="space-y-1.5"
                    onMouseEnter={() => setHoveredBar(index)}
                    onMouseLeave={() => setHoveredBar(null)}
                  >
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-zinc-700 dark:text-zinc-300 font-sans flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-teal-600 inline-block"></span>
                        {item.name}
                      </span>
                      <span className="text-zinc-900 dark:text-zinc-100 font-mono">{item.count} {language === "ne" ? "मुद्दा" : "Cases"}</span>
                    </div>
                    <div className="h-3 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden relative">
                      <div 
                        className="h-full bg-gradient-to-r from-teal-500 to-teal-700 rounded-full transition-all duration-1000 ease-out relative"
                        style={{ width: `${pct}%` }}
                      >
                        {hoveredBar === index && (
                          <div className="absolute right-0 top-0 h-full w-2 bg-white/30 animate-pulse"></div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {incidentTypesData.length === 0 && (
              <div className="text-center py-8 text-zinc-400 text-xs font-sans">
                No active case category data to display.
              </div>
            )}
          </div>
        </div>

        {/* Quick Contacts & Organization Reference Card */}
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs space-y-5">
          <div>
            <h3 className="text-base font-display font-semibold text-zinc-800 dark:text-zinc-100">
              {language === "ne" ? "संस्थाको विवरण" : "WRDC HQ Information"}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans mt-0.5">
              {language === "ne" ? "सम्पर्क तथा ठेगाना" : "Contact details & physical outreach center"}
            </p>
          </div>

          <div className="space-y-4 text-xs font-sans">
            <div className="flex items-start gap-3">
              <MapPin className="w-4.5 h-4.5 text-teal-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-zinc-700 dark:text-zinc-300">
                  {language === "ne" ? "ठेगाना" : "Central Office"}
                </p>
                <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">Janakpurdham-7, Dhanusha, Nepal</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4.5 h-4.5 text-teal-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-zinc-700 dark:text-zinc-300">
                  {language === "ne" ? "कार्यालय समय" : "Service Hours"}
                </p>
                <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">10:00 AM to 5:00 PM (Sunday - Friday)</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <PhoneContact language={language} />
            </div>
          </div>

          <div className="bg-teal-50 dark:bg-teal-950/20 border border-teal-100 dark:border-teal-900/50 p-4 rounded-xl text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-teal-800 dark:text-teal-300">
              <AlertCircle className="w-4 h-4 text-teal-600" />
              {language === "ne" ? "आपतकालीन सम्पर्क डेस्क" : "Emergency Helpdesk"}
            </div>
            <p className="text-teal-700/90 dark:text-teal-400/90 font-sans leading-relaxed">
              {language === "ne" 
                ? "घरेलु हिंसा वा हिंसाको तत्काल जोखिममा रहेका महिलाहरूले २४ घण्टा नै संस्थाको कार्यकारी निर्देशकलाई सम्पर्क गर्न सक्नुहुनेछ।"
                : "For immediate protection or rescue from gender-based violence (GBV), contact executive counsellor directly: 9804801815."}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Activity & Notice Board */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Cases Timeline */}
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-display font-semibold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-600" />
              {language === "ne" ? "हालै दर्ता भएका मुद्दाहरू" : "Recently Registered Cases"}
            </h3>
            <button 
              onClick={() => onNavigate("cases")}
              className="text-xs text-teal-600 hover:text-teal-700 font-medium font-sans flex items-center gap-0.5"
            >
              {language === "ne" ? "सबै हेर्नुहोस्" : "View All"}
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {cases.slice(0, 3).map((c, index) => (
              <div key={c.id} className="py-3 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 font-sans">{c.clientName}</p>
                  <p className="text-[11px] text-zinc-400 font-mono">{c.caseNo} | {c.incidentType}</p>
                  <p className="text-[11px] text-zinc-500 font-sans">
                    {language === "ne" ? "दर्ता मिति:" : "Registered Date:"} {c.registeredDate}
                  </p>
                </div>
                <div>
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold font-sans uppercase tracking-wider ${
                    c.status === "New" 
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-300"
                      : c.status === "Under Mediation"
                      ? "bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-300"
                      : c.status === "Referred to Court"
                      ? "bg-purple-50 text-purple-700 dark:bg-purple-950/20 dark:text-purple-300"
                      : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-300"
                  }`}>
                    {c.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming hearing schedule & Notice board */}
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-display font-semibold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-teal-600" />
              {language === "ne" ? "आगामी सुनुवाई र बैठक सूची" : "Upcoming Hearings & Events"}
            </h3>
            <button 
              onClick={() => onNavigate("meetings")}
              className="text-xs text-teal-600 hover:text-teal-700 font-medium font-sans flex items-center gap-0.5"
            >
              {language === "ne" ? "सूचना पाटी" : "Notice Board"}
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-3.5">
            {cases.filter(c => c.hearingDate).slice(0, 2).map((c) => (
              <div key={c.id} className="p-3 bg-red-50/40 dark:bg-red-950/10 border border-red-100/50 dark:border-red-900/20 rounded-xl flex items-center gap-3">
                <div className="p-2.5 bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-300 rounded-lg shrink-0 text-center font-mono w-12">
                  <p className="text-[10px] uppercase font-bold text-red-500">Hearing</p>
                  <p className="text-xs font-semibold">{c.hearingDate?.split("-")[2]}</p>
                </div>
                <div className="space-y-0.5 text-xs font-sans">
                  <p className="font-semibold text-zinc-800 dark:text-zinc-100">{c.clientName}</p>
                  <p className="text-zinc-500 dark:text-zinc-400">{c.incidentType}</p>
                  <p className="text-[10px] text-zinc-400 font-mono">Date: {c.hearingDate}</p>
                </div>
              </div>
            ))}

            {/* General notice highlight */}
            <div className="p-3 bg-teal-50/40 dark:bg-teal-950/10 border border-teal-100/50 dark:border-teal-900/20 rounded-xl flex items-center gap-3">
              <div className="p-2.5 bg-teal-100 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 rounded-lg shrink-0 text-center font-mono w-12">
                <p className="text-[10px] uppercase font-bold text-teal-500">Train</p>
                <p className="text-xs font-semibold">Active</p>
              </div>
              <div className="space-y-0.5 text-xs font-sans">
                <p className="font-semibold text-zinc-800 dark:text-zinc-100">Legal Rights & Advocacy Session</p>
                <p className="text-zinc-500 dark:text-zinc-400">At WRDC Hall, Janakpurdham</p>
                <p className="text-[10px] text-zinc-400 font-mono">Ends: 2026-07-25</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PhoneContact({ language }: { language: Language }) {
  return (
    <>
      <div className="shrink-0 text-teal-600 mt-0.5 font-sans font-semibold">☏</div>
      <div>
        <p className="font-semibold text-zinc-700 dark:text-zinc-300">
          {language === "ne" ? "सम्पर्क नम्बर" : "Helpline"}
        </p>
        <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">9804801815 / wrdcjanakpur2346@gmail.com</p>
      </div>
    </>
  );
}
