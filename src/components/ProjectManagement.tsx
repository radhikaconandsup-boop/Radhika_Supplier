/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Project, Language } from "../types";
import { translations } from "../data/mockData";
import { 
  Briefcase, 
  Plus, 
  Calendar, 
  DollarSign, 
  CheckCircle2, 
  Circle, 
  X, 
  Users, 
  Target,
  AlertCircle 
} from "lucide-react";

interface ProjectManagementProps {
  language: Language;
  projects: Project[];
  onAddProject: (newProject: Omit<Project, "id">) => void;
  onToggleMilestone: (projectId: string, milestoneIdx: number) => void;
}

export default function ProjectManagement({
  language,
  projects,
  onAddProject,
  onToggleMilestone
}: ProjectManagementProps) {
  const t = translations[language];
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(projects[0]?.id || null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [title, setTitle] = useState("");
  const [funder, setFunder] = useState("");
  const [budget, setBudget] = useState<number>(0);
  const [duration, setDuration] = useState("");
  const [status, setStatus] = useState<Project["status"]>("Ongoing");
  const [teamSize, setTeamSize] = useState<number>(1);
  const [milestonesInput, setMilestonesInput] = useState("");
  const [error, setError] = useState("");

  const activeProject = projects.find(p => p.id === selectedProjectId);

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !funder || budget <= 0) {
      setError(language === "ne" ? "कृपया सबै अनिवार्य विवरणहरू भर्नुहोस्।" : "Please specify title, funder name and valid budget amount.");
      return;
    }

    const parsedMilestones = milestonesInput
      .split("\n")
      .filter(m => m.trim() !== "")
      .map(title => ({ title, completed: false }));

    onAddProject({
      title,
      funder,
      donor: funder,
      budget,
      duration,
      startDate: "2026-07-20",
      endDate: "2026-12-31",
      status,
      teamSize,
      outreachCount: 0,
      milestones: parsedMilestones
    });

    setIsModalOpen(false);
    setTitle("");
    setFunder("");
    setBudget(0);
    setMilestonesInput("");
    setError("");
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Header operations */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-teal-600" />
            {t.projects}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans mt-0.5">
            {language === "ne" ? "सक्रिय सामाजिक विकास, पैरवी तथा सामुदायिक सशक्तीकरण आयोजना" : "Funder-sponsored programs, milestone dashboards and social audit benchmarks"}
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
          {language === "ne" ? "नयाँ अभियान आयोजना" : "New Campaign Project"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Project List Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider font-sans">
            Ongoing Social Initiatives
          </h3>

          <div className="space-y-3">
            {projects.map((p) => {
              const completedMilestones = p.milestones.filter(m => m.completed).length;
              const totalMilestones = p.milestones.length;
              const percent = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedProjectId(p.id)}
                  className={`w-full p-4 text-left rounded-xl border transition-all text-xs flex flex-col gap-2 ${
                    selectedProjectId === p.id
                      ? "bg-teal-50/40 dark:bg-teal-950/20 border-teal-500 shadow-xs"
                      : "bg-white dark:bg-zinc-900 border-zinc-150 dark:border-zinc-800 hover:border-zinc-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-zinc-400 uppercase font-mono">{p.funder}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold tracking-wider ${
                      p.status === "Completed"
                        ? "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                        : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-300"
                    }`}>
                      {p.status}
                    </span>
                  </div>
                  <p className="font-semibold text-sm text-zinc-800 dark:text-zinc-100 font-sans leading-tight">{p.title}</p>
                  
                  {/* Progress bar */}
                  <div className="space-y-1.5 mt-1.5 w-full">
                    <div className="flex items-center justify-between text-[10px] text-zinc-500">
                      <span>Milestones Progress</span>
                      <span className="font-mono">{percent}% ({completedMilestones}/{totalMilestones})</span>
                    </div>
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-teal-600 h-full rounded-full transition-all duration-350" style={{ width: `${percent}%` }}></div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Project Milestone Board */}
        <div className="lg:col-span-2">
          {activeProject ? (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs p-6 space-y-6">
              {/* Profile Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-5">
                <div className="space-y-1">
                  <span className="text-xs font-mono font-bold text-teal-600 bg-teal-50 dark:bg-teal-950/40 px-2.5 py-1 rounded-md">
                    Sponsored by {activeProject.funder}
                  </span>
                  <h3 className="text-lg font-display font-bold text-zinc-900 dark:text-zinc-100 mt-2">
                    {activeProject.title}
                  </h3>
                  <div className="flex flex-wrap gap-4 text-xs text-zinc-500 dark:text-zinc-400 pt-1 font-sans">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Duration: {activeProject.duration}
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      <Users className="w-3.5 h-3.5" />
                      Team Size: {activeProject.teamSize} Officers
                    </span>
                  </div>
                </div>

                <div className="bg-zinc-50 dark:bg-zinc-850 p-4 rounded-xl border border-zinc-150 dark:border-zinc-800 text-xs font-sans">
                  <p className="text-zinc-400">Approved Budget:</p>
                  <p className="text-lg font-mono font-bold text-teal-700 dark:text-teal-400 mt-0.5">
                    रू {activeProject.budget.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Milestones checklists */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-teal-600" />
                  Target Milestones & Social Audit Deliverables
                </h4>

                <div className="grid grid-cols-1 gap-2">
                  {activeProject.milestones.map((milestone, idx) => (
                    <button
                      key={idx}
                      onClick={() => onToggleMilestone(activeProject.id, idx)}
                      className={`w-full p-4 rounded-xl border text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                        milestone.completed
                          ? "bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-200/50 text-emerald-800 dark:text-emerald-300"
                          : "bg-zinc-50/50 dark:bg-zinc-800/40 border-zinc-150 dark:border-zinc-850 text-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      {milestone.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-zinc-300 dark:text-zinc-600 shrink-0" />
                      )}
                      <div className="text-xs font-sans">
                        <p className={`font-semibold ${milestone.completed ? "line-through opacity-80" : ""}`}>
                          {milestone.title}
                        </p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">
                          {milestone.completed ? "Completed & Audited" : "Pending action item"}
                        </p>
                      </div>
                    </button>
                  ))}

                  {activeProject.milestones.length === 0 && (
                    <p className="text-xs text-zinc-400 italic">No milestones defined for this program.</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xs p-12 text-center text-zinc-400 text-xs">
              Select or register a community project to review milestone tracking.
            </div>
          )}
        </div>
      </div>

      {/* PROJECT CREATION MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-zinc-800 dark:text-zinc-100">
                Setup New Community Initiative
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <p className="font-sans">{error}</p>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Project Title / Initiative Name *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Legal Literacy Clinic for Dalit Women"
                  required
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Sponsoring Donor / Funder Agency *
                </label>
                <input
                  type="text"
                  value={funder}
                  onChange={(e) => setFunder(e.target.value)}
                  placeholder="e.g. Social Welfare Council / SWC"
                  required
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Approved Budget Amount (रू) *
                  </label>
                  <input
                    type="number"
                    value={budget || ""}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    placeholder="e.g. 500000"
                    required
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Duration Cycle
                  </label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="e.g. 6 Months"
                    className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Team Size (Officers Count)
                  </label>
                  <input
                    type="number"
                    value={teamSize}
                    onChange={(e) => setTeamSize(Number(e.target.value))}
                    min={1}
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Project Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Project["status"])}
                    className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-800 dark:text-zinc-200"
                  >
                    <option value="Ongoing">Ongoing</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Define Milestones (one line per milestone)
                </label>
                <textarea
                  rows={4}
                  value={milestonesInput}
                  onChange={(e) => setMilestonesInput(e.target.value)}
                  placeholder="Milestone 1: Village awareness rally&#10;Milestone 2: Distribute legal pamphlets&#10;Milestone 3: Conduct social audit..."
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
                  Launch Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
