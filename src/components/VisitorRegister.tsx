/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { VisitorLog, Language } from "../types";
import { translations } from "../data/mockData";
import { 
  ClipboardCheck, 
  Plus, 
  Search, 
  Phone, 
  User, 
  Clock, 
  MessageSquare, 
  X, 
  AlertCircle 
} from "lucide-react";

interface VisitorRegisterProps {
  language: Language;
  visitors: VisitorLog[];
  onAddVisitor: (newVisitor: Omit<VisitorLog, "id" | "checkOutTime">) => void;
  onCheckOutVisitor: (id: string, time: string) => void;
}

export default function VisitorRegister({
  language,
  visitors,
  onAddVisitor,
  onCheckOutVisitor
}: VisitorRegisterProps) {
  const t = translations[language];
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [fullName, setFullName] = useState("");
  const [organization, setOrganization] = useState("");
  const [phone, setPhone] = useState("");
  const [purpose, setPurpose] = useState("Legal Advice consultation");
  const [checkInTime, setCheckInTime] = useState("10:30 AM");
  const [comments, setComments] = useState("");
  const [error, setError] = useState("");

  const filteredVisitors = visitors.filter(v => {
    const term = searchTerm.toLowerCase();
    return (
      v.fullName.toLowerCase().includes(term) ||
      v.organization.toLowerCase().includes(term) ||
      v.phone.includes(term) ||
      v.purpose.toLowerCase().includes(term)
    );
  });

  const handleCreateVisitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone) {
      setError(language === "ne" ? "कृपया आगन्तुकको नाम र मोबाइल नम्बर प्रविष्टि गर्नुहोस्।" : "Please provide visitor name and contact phone.");
      return;
    }

    const todayDate = new Date().toLocaleDateString([], { month: "short", day: "numeric" });

    onAddVisitor({
      fullName,
      organization: organization || "General Citizen",
      phone,
      purpose,
      checkInTime: `${todayDate}, ${checkInTime}`,
      comments: comments || "Visited WRDC desk"
    });

    setIsModalOpen(false);
    setFullName("");
    setOrganization("");
    setPhone("");
    setComments("");
    setError("");
  };

  const handleCheckOut = (id: string) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    onCheckOutVisitor(id, timeNow);
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Header and trigger operations */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-teal-600" />
            {t.visitors}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans mt-0.5">
            {language === "ne" ? "कार्यालय प्रवेश गर्ने आगन्तुक तथा सरोकारवाला डिजिटल ढड्डा" : "Daily office visitor register, safety sign-ins and legal consultation purposes log"}
          </p>
        </div>

        <button
          onClick={() => {
            setError("");
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 text-xs font-semibold font-sans px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white shadow-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {language === "ne" ? "नयाँ आगन्तुक दर्ता" : "Register Visitor Check-In"}
        </button>
      </div>

      {/* Filter panel */}
      <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-150 dark:border-zinc-850 shadow-xs flex items-center gap-2 text-xs font-sans">
        <Search className="w-4 h-4 text-zinc-400" />
        <input
          type="text"
          placeholder={language === "ne" ? "आगन्तुकको नाम वा संस्था..." : "Search visitor registry logs..."}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-transparent border-0 ring-0 focus:ring-0 focus:outline-hidden text-zinc-800 dark:text-zinc-200"
        />
      </div>

      {/* Visitor logs list table */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-150 dark:border-zinc-800 text-xs font-semibold text-zinc-500 uppercase tracking-wider font-sans">
                <th className="p-4">Visitor Details</th>
                <th className="p-4">Mobile No</th>
                <th className="p-4">Purpose of Visit</th>
                <th className="p-4">Check-In Time</th>
                <th className="p-4">Check-Out Status</th>
                <th className="p-4">Admin Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-sm font-sans text-zinc-700 dark:text-zinc-300">
              {filteredVisitors.map((v) => (
                <tr key={v.id} className="hover:bg-zinc-50/40 dark:hover:bg-zinc-800/20 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 bg-teal-50 dark:bg-teal-950/20 rounded-lg text-teal-600 dark:text-teal-400 shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-zinc-900 dark:text-zinc-100">{v.fullName}</p>
                        <p className="text-[10px] text-zinc-400 font-medium">{v.organization}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-mono text-xs">{v.phone}</td>
                  <td className="p-4 font-medium text-xs text-zinc-650 dark:text-zinc-350">{v.purpose}</td>
                  <td className="p-4 font-mono text-xs text-zinc-500">{v.checkInTime}</td>
                  <td className="p-4">
                    {v.checkOutTime ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-zinc-50 text-zinc-600 dark:bg-zinc-850 dark:text-zinc-400 text-xs rounded-lg font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        Checked out: {v.checkOutTime}
                      </span>
                    ) : (
                      <button
                        onClick={() => handleCheckOut(v.id)}
                        className="px-2.5 py-1 bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 dark:bg-teal-950/20 dark:text-teal-300 dark:border-teal-900 rounded-lg text-xs font-semibold cursor-pointer"
                      >
                        Checkout Visitor
                      </button>
                    )}
                  </td>
                  <td className="p-4 text-xs text-zinc-500 italic max-w-xs truncate" title={v.comments}>
                    {v.comments}
                  </td>
                </tr>
              ))}

              {filteredVisitors.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-zinc-400 text-xs italic font-sans">
                    No visitors registered today.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE VISITOR MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-zinc-800 dark:text-zinc-100">
                Log Institutional Visitor
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateVisitor} className="p-5 space-y-4">
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <p className="font-sans">{error}</p>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Visitor Full Name *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Shyam Bihari Prasad"
                  required
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Affiliation / Organization
                  </label>
                  <input
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="e.g. Janakpur Municipality / SWC"
                    className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Mobile Phone *
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9812345678"
                    maxLength={10}
                    required
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Purpose of Visit
                  </label>
                  <select
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-800 dark:text-zinc-200"
                  >
                    <option value="Legal Advice consultation">Legal Advice consultation</option>
                    <option value="Vocational Program Query">Vocational Program Query</option>
                    <option value="Official Delegation / Government Audit">Official Delegation / Government Audit</option>
                    <option value="Member Registration Inquiry">Member Registration Inquiry</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Check-in Time
                  </label>
                  <input
                    type="text"
                    value={checkInTime}
                    onChange={(e) => setCheckInTime(e.target.value)}
                    placeholder="e.g. 10:30 AM"
                    className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Comments / Administrative Remarks
                </label>
                <textarea
                  rows={2}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Additional remarks..."
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                ></textarea>
              </div>

              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-sans cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-semibold font-sans cursor-pointer"
                >
                  Save Register
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
