/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Meeting, Language } from "../types";
import { translations } from "../data/mockData";
import { 
  Megaphone, 
  Plus, 
  Calendar, 
  Clock, 
  Check, 
  ChevronRight, 
  UserCheck, 
  X, 
  BookOpen, 
  NotebookPen 
} from "lucide-react";

interface MeetingManagementProps {
  language: Language;
  meetings: Meeting[];
  onAddMeeting: (newMeeting: Omit<Meeting, "id" | "status">) => void;
  onConcludeMeeting: (id: string, minutes: string) => void;
}

export default function MeetingManagement({
  language,
  meetings,
  onAddMeeting,
  onConcludeMeeting
}: MeetingManagementProps) {
  const t = translations[language];
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(meetings[0]?.id || null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMinutesModalOpen, setIsMinutesModalOpen] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("2026-07-20");
  const [time, setTime] = useState("11:00 AM");
  const [noticeIssuedDate, setNoticeIssuedDate] = useState("2026-07-15");
  const [agendasInput, setAgendasInput] = useState("");
  const [attendeesInput, setAttendeesInput] = useState("");

  // Minutes state
  const [minutesText, setMinutesText] = useState("");

  const activeMeeting = meetings.find(m => m.id === selectedMeetingId);

  const handleCreateMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    const parsedAgendas = agendasInput.split("\n").filter(a => a.trim() !== "");
    const parsedAttendees = attendeesInput.split(",").map(at => at.trim()).filter(at => at !== "");

    onAddMeeting({
      title,
      date,
      time,
      noticeIssuedDate,
      agendas: parsedAgendas,
      minutes: "",
      attendees: parsedAttendees
    });

    setIsModalOpen(false);
    setTitle("");
    setAgendasInput("");
    setAttendeesInput("");
  };

  const handleConclude = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMeetingId || !minutesText) return;

    onConcludeMeeting(selectedMeetingId, minutesText);
    setIsMinutesModalOpen(false);
    setMinutesText("");
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Header operations */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-teal-600" />
            {t.meetings}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans mt-0.5">
            {language === "ne" ? "कार्यकारिणी र साधारण सभा बैठक निर्णय व्यवस्थापन" : "Institutional notice-board records, agenda listings and legal minutes registers"}
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 text-xs font-semibold font-sans px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white shadow-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {t.addMeeting}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scheduled Notices Board */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider font-sans">
            Notice & Minute Indexes
          </h3>

          <div className="space-y-3">
            {meetings.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setSelectedMeetingId(m.id);
                  setMinutesText(m.minutes);
                }}
                className={`w-full p-4 text-left rounded-xl border transition-all text-xs flex flex-col gap-2 ${
                  selectedMeetingId === m.id
                    ? "bg-teal-50/40 dark:bg-teal-950/20 border-teal-500 shadow-xs"
                    : "bg-white dark:bg-zinc-900 border-zinc-150 dark:border-zinc-800 hover:border-zinc-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-zinc-400">Notice ID: {m.id}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider ${
                    m.status === "Concluded"
                      ? "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                      : "bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-300"
                  }`}>
                    {m.status}
                  </span>
                </div>
                <p className="font-semibold text-sm text-zinc-800 dark:text-zinc-100 font-sans leading-tight">{m.title}</p>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-zinc-500 mt-1 font-mono text-[10px]">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {m.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {m.time}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Selected Meeting Document Viewer */}
        <div className="lg:col-span-2">
          {activeMeeting ? (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs p-6 space-y-6">
              {/* Meeting notice heading */}
              <div className="border-b border-zinc-100 dark:border-zinc-800 pb-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                  <span className="text-[10px] font-mono font-bold text-teal-600 bg-teal-50 dark:bg-teal-950/40 px-2.5 py-1 rounded-md">
                    Notice Issued Date: {activeMeeting.noticeIssuedDate}
                  </span>
                  {activeMeeting.status === "Scheduled" && (
                    <button
                      onClick={() => {
                        setMinutesText("");
                        setIsMinutesModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg cursor-pointer"
                    >
                      <NotebookPen className="w-3.5 h-3.5" />
                      Write Minutes
                    </button>
                  )}
                </div>

                <h3 className="text-lg font-display font-bold text-zinc-900 dark:text-zinc-100 leading-tight">
                  {activeMeeting.title}
                </h3>

                <div className="flex flex-wrap gap-4 text-xs text-zinc-500 dark:text-zinc-400 font-sans">
                  <span className="flex items-center gap-1 font-mono">
                    <Calendar className="w-4 h-4" />
                    Scheduled Date: {activeMeeting.date}
                  </span>
                  <span className="flex items-center gap-1 font-mono">
                    <Clock className="w-4 h-4" />
                    Time: {activeMeeting.time}
                  </span>
                </div>
              </div>

              {/* Agendas list */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-teal-600" />
                  Meeting Agendas (कार्यसूची)
                </h4>
                <div className="bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-150 dark:border-zinc-850 p-4 rounded-xl space-y-2.5">
                  {activeMeeting.agendas.map((agenda, index) => (
                    <div key={index} className="flex items-start gap-2.5 text-xs font-sans text-zinc-700 dark:text-zinc-300">
                      <ChevronRight className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                      <p>{agenda}</p>
                    </div>
                  ))}
                  {activeMeeting.agendas.length === 0 && (
                    <p className="text-xs text-zinc-400 italic">No agendas drafted for this notice.</p>
                  )}
                </div>
              </div>

              {/* Invited Attendees */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-teal-600" />
                  Invited Committee Attendees
                </h4>
                <div className="flex flex-wrap gap-2">
                  {activeMeeting.attendees.map((at, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 bg-teal-50/50 dark:bg-teal-950/20 text-teal-800 dark:text-teal-300 border border-teal-100/40 dark:border-teal-900/40 text-[11px] font-sans rounded-lg font-semibold">
                      <Check className="w-3 h-3 text-emerald-500" />
                      {at}
                    </span>
                  ))}
                  {activeMeeting.attendees.length === 0 && (
                    <span className="text-xs text-zinc-400 italic">No attendees assigned.</span>
                  )}
                </div>
              </div>

              {/* Minutes of meeting display */}
              <div className="space-y-3 pt-4 border-t border-zinc-100 dark:border-zinc-850">
                <h4 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans flex items-center gap-1.5">
                  <NotebookPen className="w-4 h-4 text-teal-600" />
                  Minutes of Decisions (बैठकको निर्णय)
                </h4>
                {activeMeeting.minutes ? (
                  <div className="bg-amber-50/20 dark:bg-amber-950/10 border border-amber-500/20 p-4 rounded-xl text-xs font-sans text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    <p className="whitespace-pre-line">{activeMeeting.minutes}</p>
                    
                    {/* Signed authorization stamp simulation */}
                    <div className="mt-6 pt-4 border-t border-dashed border-zinc-200 dark:border-zinc-700 flex items-center justify-between text-[10px] font-sans">
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                        ✓ Committee Signed & Authorized
                      </span>
                      <span className="text-zinc-400 font-mono">Date: {activeMeeting.date}</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-400 italic">
                    Meeting has not concluded yet. Minutes will be drafted upon session adjournment by the administrative team.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs p-12 text-center text-zinc-400 text-xs">
              Select or schedule a committee meeting notice to review agendas.
            </div>
          )}
        </div>
      </div>

      {/* MODAL: Create notice */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-zinc-800 dark:text-zinc-100">
                Schedule New Committee Notice
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMeeting} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Meeting Notice Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Planning Session for Entrepreneurship Fair"
                  required
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Notice Issued Date
                  </label>
                  <input
                    type="date"
                    value={noticeIssuedDate}
                    onChange={(e) => setNoticeIssuedDate(e.target.value)}
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-800 dark:text-zinc-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Scheduled Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-800 dark:text-zinc-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Scheduled Time
                </label>
                <input
                  type="text"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="e.g. 02:00 PM"
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Invited Committee Attendees (comma separated)
                </label>
                <input
                  type="text"
                  value={attendeesInput}
                  onChange={(e) => setAttendeesInput(e.target.value)}
                  placeholder="Radhika Yadav, Kiran Chaudhary, Rambha Jha"
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Agendas (one line per agenda)
                </label>
                <textarea
                  rows={3}
                  value={agendasInput}
                  onChange={(e) => setAgendasInput(e.target.value)}
                  placeholder="Agenda 1&#10;Agenda 2&#10;Agenda 3..."
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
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
                  Publish Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Write Minutes */}
      {isMinutesModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-zinc-800 dark:text-zinc-100">
                Draft Official Minutes of Decision
              </h3>
              <button onClick={() => setIsMinutesModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConclude} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Decisions taken & Signature Authorizations *
                </label>
                <textarea
                  rows={6}
                  value={minutesText}
                  onChange={(e) => setMinutesText(e.target.value)}
                  placeholder="The executive committee passed following proposals:&#10;1. Approval of vocational budgets...&#10;2. Allocation of sewing spots..."
                  required
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                ></textarea>
              </div>

              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsMinutesModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-sans cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-semibold font-sans cursor-pointer"
                >
                  Conclude & Sign Minutes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
