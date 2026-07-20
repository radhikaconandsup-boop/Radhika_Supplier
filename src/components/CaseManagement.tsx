/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { WomenCase, CaseFollowUp, Language } from "../types";
import { translations } from "../data/mockData";
import { 
  FileText, 
  Search, 
  Plus, 
  Calendar, 
  User, 
  CheckSquare, 
  PlusCircle, 
  MapPin, 
  Phone, 
  AlertCircle, 
  Scale, 
  FileEdit,
  X,
  MessageSquareCode,
  CornerDownRight
} from "lucide-react";

interface CaseManagementProps {
  language: Language;
  cases: WomenCase[];
  onAddCase: (newCase: Omit<WomenCase, "id" | "caseNo">) => void;
  onUpdateCaseStatus: (id: string, status: WomenCase["status"]) => void;
  onAddFollowUp: (caseId: string, followUp: Omit<CaseFollowUp, "id">) => void;
  onUpdateHearingDate: (caseId: string, hearingDate: string) => void;
  onAskAI: (context: string, initialMessage: string) => void;
}

export default function CaseManagement({
  language,
  cases,
  onAddCase,
  onUpdateCaseStatus,
  onAddFollowUp,
  onUpdateHearingDate,
  onAskAI
}: CaseManagementProps) {
  const t = translations[language];
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(cases[0]?.id || null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);
  
  // New Case Form State
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [incidentType, setIncidentType] = useState("Domestic Violence");
  const [incidentDate, setIncidentDate] = useState("2026-07-10");
  const [registeredDate, setRegisteredDate] = useState("2026-07-20");
  const [description, setDescription] = useState("");
  const [hearingDate, setHearingDate] = useState("");
  const [evidences, setEvidences] = useState<string[]>([]);
  const [formError, setFormError] = useState("");

  // New Follow Up State
  const [followUpNotes, setFollowUpNotes] = useState("");
  const [followUpDate, setFollowUpDate] = useState("2026-07-20");
  const [conductedBy, setConductedBy] = useState("");

  const activeCase = cases.find(c => c.id === selectedCaseId);

  // Search filter
  const filteredCases = cases.filter(c => {
    const term = searchTerm.toLowerCase();
    return (
      c.clientName.toLowerCase().includes(term) ||
      c.caseNo.toLowerCase().includes(term) ||
      c.incidentType.toLowerCase().includes(term) ||
      c.clientAddress.toLowerCase().includes(term)
    );
  });

  const handleSaveCase = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!clientName || !clientPhone || !clientAddress || !description) {
      setFormError(language === "ne" ? "कृपया सबै अनिवार्य क्षेत्रहरू भर्नुहोस्।" : "Please fill in all mandatory fields.");
      return;
    }

    onAddCase({
      clientName,
      clientPhone,
      clientAddress,
      incidentType,
      incidentDate,
      registeredDate,
      status: "New",
      description,
      hearingDate: hearingDate || undefined,
      evidenceChecked: evidences,
      followUps: []
    });

    setIsAddModalOpen(false);
  };

  const handleSaveFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpNotes || !conductedBy || !selectedCaseId) return;

    onAddFollowUp(selectedCaseId, {
      date: followUpDate,
      notes: followUpNotes,
      conductedBy
    });

    setFollowUpNotes("");
    setConductedBy("");
    setIsFollowUpModalOpen(false);
  };

  const handleEvidenceToggle = (doc: string) => {
    if (evidences.includes(doc)) {
      setEvidences(evidences.filter(e => e !== doc));
    } else {
      setEvidences([...evidences, doc]);
    }
  };

  const availableEvidenceTypes = [
    "Citizenship Copy",
    "Local Police Report",
    "Medical Report",
    "Land Ownership Paper Copy",
    "Hospital Discharge Summary",
    "Audio/Video Recording",
    "Witness Statements",
    "Child Birth Certificate"
  ];

  return (
    <div className="space-y-6 fade-in">
      {/* Header operations */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
            <Scale className="w-6 h-6 text-teal-600" />
            {t.cases}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans mt-0.5">
            {language === "ne" ? "लैंगिक हिंसा र सामाजिक सुरक्षा मामिला व्यवस्थापन डेस्क" : "Gender-based violence (GBV), domestic harassment and legal advocacy register"}
          </p>
        </div>

        <button
          onClick={() => {
            setClientName("");
            setClientPhone("");
            setClientAddress("");
            setIncidentType("Domestic Violence");
            setDescription("");
            setHearingDate("");
            setEvidences([]);
            setFormError("");
            setIsAddModalOpen(true);
          }}
          className="inline-flex items-center gap-2 text-xs font-semibold font-sans px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white shadow-sm hover:shadow-md transition-all self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {t.addCase}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Case List Sidebar Panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white dark:bg-zinc-900 p-3 rounded-xl border border-zinc-150 dark:border-zinc-800 shadow-xs flex items-center gap-2">
            <Search className="w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder={language === "ne" ? "मुद्दा वा पीडितको नाम..." : "Search cases..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent border-0 ring-0 focus:ring-0 focus:outline-hidden text-xs text-zinc-800 dark:text-zinc-200 font-sans"
            />
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-150 dark:border-zinc-800 shadow-xs divide-y divide-zinc-100 dark:divide-zinc-800 max-h-[500px] overflow-y-auto">
            {filteredCases.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCaseId(c.id)}
                className={`w-full p-4 text-left transition-all hover:bg-zinc-50/50 dark:hover:bg-zinc-800/40 flex flex-col gap-2 ${
                  selectedCaseId === c.id ? "bg-teal-50/40 dark:bg-teal-950/20 border-l-4 border-l-teal-600" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase">{c.caseNo}</span>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-semibold tracking-wider ${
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
                <div>
                  <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 font-sans">{c.clientName}</p>
                  <p className="text-[11px] text-zinc-500 font-sans mt-0.5 truncate">{c.incidentType}</p>
                </div>
                <div className="flex items-center gap-3 text-[10px] text-zinc-400 font-sans">
                  <span>Reg: {c.registeredDate}</span>
                  {c.hearingDate && <span className="text-red-500 font-semibold font-mono">Hearing: {c.hearingDate}</span>}
                </div>
              </button>
            ))}

            {filteredCases.length === 0 && (
              <div className="text-center py-12 text-zinc-400 text-xs font-sans">
                {language === "ne" ? "मुद्दा फेला परेन।" : "No cases registered."}
              </div>
            )}
          </div>
        </div>

        {/* Selected Case Detail Workboard */}
        <div className="lg:col-span-2 space-y-6">
          {activeCase ? (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs p-6 space-y-6">
              {/* Profile Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-5">
                <div className="space-y-1">
                  <span className="text-xs font-mono font-bold text-teal-600 bg-teal-50 dark:bg-teal-950/40 px-2.5 py-1 rounded-md">
                    {activeCase.caseNo}
                  </span>
                  <h3 className="text-lg font-display font-bold text-zinc-900 dark:text-zinc-100 mt-2">
                    {activeCase.clientName}
                  </h3>
                  <div className="flex flex-wrap gap-4 text-xs text-zinc-500 dark:text-zinc-400 pt-1 font-sans">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {activeCase.clientAddress}
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      <Phone className="w-3.5 h-3.5" />
                      {activeCase.clientPhone}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <label className="text-[10px] font-bold uppercase text-zinc-400 font-sans">Status:</label>
                    <select
                      value={activeCase.status}
                      onChange={(e) => onUpdateCaseStatus(activeCase.id, e.target.value as WomenCase["status"])}
                      className="text-xs font-sans p-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-250 dark:border-zinc-700 rounded-lg text-zinc-700 dark:text-zinc-300 focus:outline-hidden"
                    >
                      <option value="New">New</option>
                      <option value="Under Mediation">Under Mediation</option>
                      <option value="Referred to Court">Referred to Court</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <label className="text-[10px] font-bold uppercase text-zinc-400 font-sans">Hearing Date:</label>
                    <input
                      type="date"
                      value={activeCase.hearingDate || ""}
                      onChange={(e) => onUpdateHearingDate(activeCase.id, e.target.value)}
                      className="text-xs font-mono p-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-250 dark:border-zinc-700 rounded-lg text-zinc-700 dark:text-zinc-300"
                    />
                  </div>
                </div>
              </div>

              {/* Case Details */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1 text-xs">
                    <p className="font-semibold text-zinc-500 dark:text-zinc-400 font-sans">Incident Category</p>
                    <p className="text-zinc-800 dark:text-zinc-200 font-sans">{activeCase.incidentType}</p>
                  </div>
                  <div className="space-y-1 text-xs">
                    <p className="font-semibold text-zinc-500 dark:text-zinc-400 font-sans">Registered On</p>
                    <p className="text-zinc-800 dark:text-zinc-200 font-mono">{activeCase.registeredDate} (Incident: {activeCase.incidentDate})</p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 font-sans">Comprehensive Incident Report</p>
                  <p className="text-xs text-zinc-700 dark:text-zinc-300 font-sans bg-zinc-50 dark:bg-zinc-800/40 p-4 rounded-xl border border-zinc-150 dark:border-zinc-850 leading-relaxed">
                    {activeCase.description}
                  </p>
                </div>
              </div>

              {/* Verified Evidence Checkbox List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Verified Legal Document Checkmarks
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeCase.evidenceChecked.map((doc, index) => (
                    <div key={index} className="flex items-center gap-2 text-xs font-sans text-emerald-700 dark:text-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/10 px-3 py-2 rounded-lg border border-emerald-100/50 dark:border-emerald-900/15">
                      <CheckSquare className="w-4 h-4 text-emerald-500" />
                      {doc}
                    </div>
                  ))}
                  {activeCase.evidenceChecked.length === 0 && (
                    <p className="text-xs text-zinc-400 font-sans">No evidence items checked yet.</p>
                  )}
                </div>
              </div>

              {/* Legal Support Counselor Quick AI trigger */}
              <div className="p-4 bg-teal-50/50 dark:bg-teal-950/20 border border-teal-100 dark:border-teal-900/50 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-teal-300">
                    <MessageSquareCode className="w-4 h-4 text-teal-600" />
                    AI Counseling Assistant Integration
                  </div>
                  <span className="text-[10px] text-teal-600 font-bold uppercase">Ready</span>
                </div>
                <p className="text-xs text-teal-700/90 dark:text-teal-400/90 font-sans leading-relaxed">
                  {language === "ne" 
                    ? "यस मुद्दाको कानुनी सुरक्षा रणनीति र उचित सल्लाह खाका प्राप्त गर्न कानुनी सहायक प्रयोग गर्नुहोस्।"
                    : "Draft a personalized counsel response plan or legal notice draft based on Nepalese law."}
                </p>
                <button
                  onClick={() => onAskAI(
                    `Case: ${activeCase.caseNo}, Client: ${activeCase.clientName}, Incident: ${activeCase.incidentType}`,
                    `Please help me outline a supportive counseling and legal mediation checklist for client ${activeCase.clientName} who registers a case about "${activeCase.incidentType}". Refer to Nepalese law context.`
                  )}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold font-sans px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white shadow-xs transition-all cursor-pointer"
                >
                  <MessageSquareCode className="w-3.5 h-3.5" />
                  {language === "ne" ? "कानुनी सल्लाह मस्यौदा गर्नुहोस्" : "Draft Counseling Plan"}
                </button>
              </div>

              {/* Follow-up Chronological Timeline */}
              <div className="space-y-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Chronological Follow-up Audit Trail
                  </h4>
                  <button
                    onClick={() => setIsFollowUpModalOpen(true)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-600 hover:text-teal-700 font-sans cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    {language === "ne" ? "थप फलो-अप" : "Log New Follow-up"}
                  </button>
                </div>

                <div className="space-y-3.5">
                  {activeCase.followUps.map((f) => (
                    <div key={f.id} className="text-xs font-sans relative pl-5 border-l border-zinc-200 dark:border-zinc-700 pb-2">
                      <div className="absolute left-0 top-1.5 w-2.5 h-2.5 rounded-full bg-teal-600 -translate-x-1.3"></div>
                      <div className="space-y-1 bg-zinc-50/50 dark:bg-zinc-800/40 p-3 rounded-xl border border-zinc-100 dark:border-zinc-850">
                        <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                          <span className="font-mono font-bold text-zinc-600 dark:text-zinc-300 flex items-center gap-1">
                            <User className="w-3 h-3 text-teal-600" />
                            {f.conductedBy}
                          </span>
                          <span className="font-mono">{f.date}</span>
                        </div>
                        <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed mt-1">{f.notes}</p>
                      </div>
                    </div>
                  ))}

                  {activeCase.followUps.length === 0 && (
                    <p className="text-xs text-zinc-400 font-sans italic">No follow-ups recorded yet. Log your first case follow-up above.</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs p-12 text-center text-zinc-400 text-xs">
              Select or register a women case to view operational timeline.
            </div>
          )}
        </div>
      </div>

      {/* MODAL: Register New Case */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-2xl rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-zinc-800 dark:text-zinc-100">
                {language === "ne" ? "नयाँ मुद्दा दर्ता फारम" : "Advocacy & Case Registration Desk"}
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCase} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              {formError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <p className="font-sans">{formError}</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g. Sita Devi"
                    className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Client Mobile *
                  </label>
                  <input
                    type="text"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="e.g. 9812345678"
                    maxLength={10}
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Address *
                  </label>
                  <input
                    type="text"
                    value={clientAddress}
                    onChange={(e) => setClientAddress(e.target.value)}
                    placeholder="e.g. Janakpurdham-12, Dhanusha"
                    className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Incident Type / Category
                  </label>
                  <select
                    value={incidentType}
                    onChange={(e) => setIncidentType(e.target.value)}
                    className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                  >
                    <option value="Domestic Violence">Domestic Violence</option>
                    <option value="Property / Marital Rights Dispute">Property / Marital Rights Dispute</option>
                    <option value="Dowry Harassment">Dowry Harassment</option>
                    <option value="Child Custody / Maintenance">Child Custody / Maintenance</option>
                    <option value="Verbal Abuse / Harassment">Verbal Abuse / Harassment</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Incident Date
                  </label>
                  <input
                    type="date"
                    value={incidentDate}
                    onChange={(e) => setIncidentDate(e.target.value)}
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Registered Date
                  </label>
                  <input
                    type="date"
                    value={registeredDate}
                    onChange={(e) => setRegisteredDate(e.target.value)}
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Initial Hearing (Optional)
                  </label>
                  <input
                    type="date"
                    value={hearingDate}
                    onChange={(e) => setHearingDate(e.target.value)}
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Statement of Facts & Case Details *
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detail the case facts, perpetrators, safety situation, and specific help required..."
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                ></textarea>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans block">
                  Verify Initial Documents Submitted
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {availableEvidenceTypes.map((doc) => (
                    <button
                      key={doc}
                      type="button"
                      onClick={() => handleEvidenceToggle(doc)}
                      className={`px-3 py-2 text-left rounded-xl text-xs font-sans border transition-all flex items-center justify-between cursor-pointer ${
                        evidences.includes(doc)
                          ? "bg-teal-50 border-teal-300 text-teal-800 dark:bg-teal-950/40 dark:border-teal-800 dark:text-teal-300"
                          : "bg-zinc-50 border-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-400"
                      }`}
                    >
                      {doc}
                      {evidences.includes(doc) && <span className="text-teal-600 dark:text-teal-400 font-bold font-sans">✓</span>}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-sans cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-semibold font-sans inline-flex items-center gap-1 cursor-pointer"
                >
                  Register Case
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Log Follow Up */}
      {isFollowUpModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-zinc-800 dark:text-zinc-100">
                Log New Follow-up SITUATION REPORT
              </h3>
              <button onClick={() => setIsFollowUpModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFollowUp} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Follow-up Conducted By *
                </label>
                <input
                  type="text"
                  value={conductedBy}
                  onChange={(e) => setConductedBy(e.target.value)}
                  placeholder="e.g. Radhika Yadav"
                  required
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Follow-up Date
                </label>
                <input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Case updates & Counseling progress *
                </label>
                <textarea
                  rows={4}
                  value={followUpNotes}
                  onChange={(e) => setFollowUpNotes(e.target.value)}
                  placeholder="Describe status, reaction of parties, agreement drafts or legal advice provided..."
                  required
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                ></textarea>
              </div>

              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsFollowUpModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-sans cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-semibold font-sans cursor-pointer"
                >
                  Log Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
