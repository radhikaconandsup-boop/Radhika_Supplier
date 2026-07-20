/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Training, Member, Language } from "../types";
import { translations } from "../data/mockData";
import { 
  GraduationCap, 
  Search, 
  Calendar, 
  Award, 
  CheckCircle, 
  User, 
  X, 
  Briefcase, 
  Plus, 
  AlertCircle 
} from "lucide-react";

interface TrainingManagementProps {
  language: Language;
  trainings: Training[];
  members: Member[];
  onAddTraining: (newTraining: Omit<Training, "id" | "participants">) => void;
  onEnrollMember: (trainingId: string, memberId: string, name: string) => void;
  onToggleAttendance: (trainingId: string, memberId: string) => void;
  onIssueCertificate: (trainingId: string, memberId: string) => void;
}

export default function TrainingManagement({
  language,
  trainings,
  members,
  onAddTraining,
  onEnrollMember,
  onToggleAttendance,
  onIssueCertificate
}: TrainingManagementProps) {
  const t = translations[language];
  const [selectedTrainingId, setSelectedTrainingId] = useState<string | null>(trainings[0]?.id || null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedEnrollMemberId, setSelectedEnrollMemberId] = useState("");
  const [showCertificateFor, setShowCertificateFor] = useState<{ name: string; course: string; date: string } | null>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [trainer, setTrainer] = useState("");
  const [startDate, setStartDate] = useState("2026-07-20");
  const [endDate, setEndDate] = useState("2026-08-20");
  const [category, setCategory] = useState<Training["category"]>("Vocational");
  const [status, setStatus] = useState<Training["status"]>("Upcoming");
  const [error, setError] = useState("");

  const activeTraining = trainings.find(trn => trn.id === selectedTrainingId);

  const handleCreateTraining = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !trainer) {
      setError(language === "ne" ? "कृपया सबै अनिवार्य विवरणहरू भर्नुहोस्।" : "Please provide both Course Title and Trainer name.");
      return;
    }

    onAddTraining({
      title,
      trainer,
      startDate,
      endDate,
      status,
      category
    });

    setIsAddModalOpen(false);
    setTitle("");
    setTrainer("");
    setError("");
  };

  const handleEnroll = () => {
    if (!selectedEnrollMemberId || !selectedTrainingId) return;
    const memberObj = members.find(m => m.id === selectedEnrollMemberId);
    if (!memberObj) return;

    onEnrollMember(selectedTrainingId, memberObj.id, memberObj.fullName);
    setSelectedEnrollMemberId("");
  };

  // Get members who are not yet enrolled in the selected training
  const availableMembers = members.filter(m => {
    if (!activeTraining) return false;
    return !activeTraining.participants.some(p => p.memberId === m.id);
  });

  return (
    <div className="space-y-6 fade-in">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-teal-600" />
            {t.trainings}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans mt-0.5">
            {language === "ne" ? "सीपमूलक तालिम, व्यावसायिक सशक्तिकरण तथा नेतृत्व विकास" : "Vocational sewing programs, legal awareness councils and business incubator cells"}
          </p>
        </div>

        <button
          onClick={() => {
            setError("");
            setIsAddModalOpen(true);
          }}
          className="inline-flex items-center gap-2 text-xs font-semibold font-sans px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white shadow-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {t.addTraining}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trainings Sidebar Select */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider font-sans">
            Active Empowerment Courses
          </h3>

          <div className="space-y-3">
            {trainings.map((trn) => (
              <button
                key={trn.id}
                onClick={() => setSelectedTrainingId(trn.id)}
                className={`w-full p-4 text-left rounded-xl border transition-all text-xs flex flex-col gap-2 ${
                  selectedTrainingId === trn.id
                    ? "bg-teal-50/40 dark:bg-teal-950/20 border-teal-500 shadow-xs"
                    : "bg-white dark:bg-zinc-900 border-zinc-150 dark:border-zinc-800 hover:border-zinc-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-zinc-400">{trn.category}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider ${
                    trn.status === "Completed"
                      ? "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                      : trn.status === "Active"
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-300"
                      : "bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-300"
                  }`}>
                    {trn.status}
                  </span>
                </div>
                <p className="font-semibold text-sm text-zinc-800 dark:text-zinc-100 font-sans leading-tight">{trn.title}</p>
                <p className="text-zinc-500 font-sans mt-0.5">Trainer: {trn.trainer}</p>
                <div className="flex items-center gap-1.5 text-zinc-400 mt-1 font-mono text-[10px]">
                  <Calendar className="w-3.5 h-3.5" />
                  {trn.startDate} to {trn.endDate}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Selected Training Management Sheet */}
        <div className="lg:col-span-2">
          {activeTraining ? (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs p-6 space-y-6">
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-5">
                <div className="space-y-1.5">
                  <span className="text-xs font-mono font-bold text-teal-600 bg-teal-50 dark:bg-teal-950/40 px-2 py-0.5 rounded-md">
                    {activeTraining.category}
                  </span>
                  <h3 className="text-lg font-display font-bold text-zinc-900 dark:text-zinc-100 mt-1">
                    {activeTraining.title}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans">
                    Led by principal trainer: <strong className="text-zinc-700 dark:text-zinc-300">{activeTraining.trainer}</strong>
                  </p>
                </div>

                <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-800 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800">
                  <p>Start: {activeTraining.startDate}</p>
                  <p className="mt-1">End: {activeTraining.endDate}</p>
                </div>
              </div>

              {/* Enrollment Trigger */}
              {activeTraining.status !== "Completed" && (
                <div className="p-4 bg-zinc-50 dark:bg-zinc-800/40 rounded-xl border border-zinc-150 dark:border-zinc-850 flex flex-col sm:flex-row items-end gap-3">
                  <div className="space-y-1 w-full text-xs">
                    <label className="font-semibold text-zinc-500 dark:text-zinc-400 font-sans">Enroll WRDC Member to this Class</label>
                    <select
                      value={selectedEnrollMemberId}
                      onChange={(e) => setSelectedEnrollMemberId(e.target.value)}
                      className="w-full text-xs p-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-700 dark:text-zinc-300"
                    >
                      <option value="">-- Choose Member --</option>
                      {availableMembers.map(m => (
                        <option key={m.id} value={m.id}>{m.fullName} ({m.phone})</option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={handleEnroll}
                    disabled={!selectedEnrollMemberId}
                    className="px-4 py-2.5 bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    Enroll Beneficiary
                  </button>
                </div>
              )}

              {/* Participants list */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Enrolled Participants Attendance & Certification Board
                </h4>

                <div className="border border-zinc-150 dark:border-zinc-800 rounded-xl overflow-hidden divide-y divide-zinc-100 dark:divide-zinc-850">
                  {activeTraining.participants.map((p) => (
                    <div key={p.memberId} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white dark:bg-zinc-900/40 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 text-xs font-sans">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-teal-50 dark:bg-teal-950/40 rounded-lg text-teal-600 dark:text-teal-400 shrink-0">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-zinc-800 dark:text-zinc-100">{p.name}</p>
                          <p className="text-[10px] text-zinc-400 font-mono mt-0.5">ID: {p.memberId}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3.5 self-end sm:self-auto">
                        {/* Attendance Toggle */}
                        <button
                          onClick={() => onToggleAttendance(activeTraining.id, p.memberId)}
                          disabled={activeTraining.status === "Completed"}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                            p.attended
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-300"
                              : "bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-300"
                          }`}
                        >
                          <CheckCircle className={`w-3.5 h-3.5 ${p.attended ? "text-emerald-500" : "text-red-400"}`} />
                          {p.attended ? (language === "ne" ? "उपस्थित" : "Attended") : (language === "ne" ? "अनुपस्थित" : "Absent")}
                        </button>

                        {/* Certificate Trigger */}
                        {p.attended && (
                          <div className="flex items-center gap-1.5">
                            {p.certificateIssued ? (
                              <button
                                onClick={() => setShowCertificateFor({
                                  name: p.name,
                                  course: activeTraining.title,
                                  date: p.issuedDate || activeTraining.endDate
                                })}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 hover:text-amber-700 cursor-pointer"
                              >
                                <Award className="w-4 h-4" />
                                View Cert
                              </button>
                            ) : (
                              <button
                                onClick={() => onIssueCertificate(activeTraining.id, p.memberId)}
                                className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 dark:bg-amber-950/20 dark:text-amber-300 dark:border-amber-900 rounded-lg font-semibold cursor-pointer"
                              >
                                Issue Certificate
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {activeTraining.participants.length === 0 && (
                    <div className="text-center py-8 text-zinc-400 text-xs italic font-sans">
                      No members are currently enrolled in this training course.
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs p-12 text-center text-zinc-400 text-xs">
              Select or register a course program to manage class participants.
            </div>
          )}
        </div>
      </div>

      {/* MODAL: Create New Training Course */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-zinc-800 dark:text-zinc-100">
                Setup New Vocational / Legal Course
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTraining} className="p-5 space-y-4">
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <p className="font-sans">{error}</p>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Course Title / Program Name *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Tailoring & Enterprise Training"
                  required
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Assigned Expert Trainer *
                </label>
                <input
                  type="text"
                  value={trainer}
                  onChange={(e) => setTrainer(e.target.value)}
                  placeholder="e.g. Rambha Jha"
                  required
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Training["category"])}
                    className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-800 dark:text-zinc-200"
                  >
                    <option value="Vocational">Vocational</option>
                    <option value="Legal Awareness">Legal Awareness</option>
                    <option value="Empowerment">Empowerment</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Initial Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Training["status"])}
                    className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-800 dark:text-zinc-200"
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-800 dark:text-zinc-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-800 dark:text-zinc-200"
                  />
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
                  className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-semibold font-sans cursor-pointer"
                >
                  Launch Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BEAUTIFUL CERTIFICATE PREVIEW POPUP */}
      {showCertificateFor && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-2xl rounded-2xl border-4 border-amber-500/60 p-8 shadow-2xl relative overflow-hidden text-center select-none animate-in zoom-in-95 duration-300">
            {/* Elegant Background Borders */}
            <div className="absolute inset-2 border border-amber-600/30 rounded-xl pointer-events-none"></div>
            
            <button
              onClick={() => setShowCertificateFor(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 cursor-pointer z-10 p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Certificate content */}
            <div className="space-y-6 pt-4">
              <div className="space-y-1">
                <h4 className="text-amber-600 font-display font-semibold tracking-widest text-xs uppercase">
                  Nari Hakhit Bikash Kendra (WRDC)
                </h4>
                <p className="text-[10px] text-zinc-400 font-sans">Janakpurdham-7, Dhanusha, Nepal | Reg: wrdcjanakpur2346</p>
              </div>

              <div className="py-2">
                <h2 className="text-3xl font-display font-bold text-zinc-800 dark:text-zinc-100 tracking-wider">
                  CERTIFICATE OF COMPLETION
                </h2>
                <div className="w-24 h-0.5 bg-amber-500 mx-auto mt-2.5"></div>
              </div>

              <p className="text-xs text-zinc-500 italic font-sans max-w-md mx-auto leading-relaxed">
                This is proudly presented to state that the executive committee and vocational trainers successfully certify the completion of active curriculum by:
              </p>

              <p className="text-2xl font-display font-bold text-teal-800 dark:text-teal-300 underline underline-offset-8">
                {showCertificateFor.name}
              </p>

              <p className="text-xs text-zinc-600 dark:text-zinc-400 font-sans max-w-md mx-auto">
                for active participation, consistent attendance and passing modular practical tests of:
                <br />
                <strong className="text-zinc-800 dark:text-zinc-200 mt-2 block text-sm">{showCertificateFor.course}</strong>
              </p>

              <p className="text-[10px] font-mono text-zinc-400">
                Issued on: {showCertificateFor.date} | Janakpurdham, Dhanusha
              </p>

              {/* Signatures Row */}
              <div className="pt-8 grid grid-cols-2 gap-12 max-w-md mx-auto text-[10px] font-sans">
                <div className="space-y-1 text-center">
                  <p className="font-mono text-teal-600 text-xs italic font-semibold">Rambha Jha</p>
                  <div className="w-24 h-px bg-zinc-300 dark:bg-zinc-700 mx-auto"></div>
                  <p className="text-zinc-400 uppercase font-semibold">Principal Trainer</p>
                </div>
                <div className="space-y-1 text-center">
                  <p className="font-mono text-teal-600 text-xs italic font-semibold">Radhika Kumari Yadav</p>
                  <div className="w-24 h-px bg-zinc-300 dark:bg-zinc-700 mx-auto"></div>
                  <p className="text-zinc-400 uppercase font-semibold">Executive Director</p>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-center gap-2">
                <button
                  onClick={() => {
                    window.print();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-xs"
                >
                  <Award className="w-4 h-4" />
                  Print Official Certificate
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
