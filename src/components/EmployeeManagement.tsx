/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Employee, Language } from "../types";
import { translations } from "../data/mockData";
import { 
  Users, 
  Plus, 
  Search, 
  Phone, 
  Briefcase, 
  DollarSign, 
  Calendar, 
  X, 
  AlertCircle,
  Database,
  CloudLightning,
  Sparkles
} from "lucide-react";

interface EmployeeManagementProps {
  language: Language;
  employees: Employee[];
  onAddEmployee: (newEmp: Omit<Employee, "id">) => void;
}

export default function EmployeeManagement({
  language,
  employees,
  onAddEmployee
}: EmployeeManagementProps) {
  const t = translations[language];
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [fullName, setFullName] = useState("");
  const [designation, setDesignation] = useState("Social Mobilizer");
  const [salary, setSalary] = useState<number>(0);
  const [phone, setPhone] = useState("");
  const [joinedDate, setJoinedDate] = useState("2026-07-20");
  const [photoUrl, setPhotoUrl] = useState("");
  const [error, setError] = useState("");

  const filteredEmployees = employees.filter(emp => {
    const term = searchTerm.toLowerCase();
    return (
      emp.fullName.toLowerCase().includes(term) ||
      emp.designation.toLowerCase().includes(term) ||
      emp.phone.includes(term)
    );
  });

  const handleCreateEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || salary <= 0) {
      setError(language === "ne" ? "कृपया कर्मचारीको नाम, फोन र तलब विवरण भर्नुहोस्।" : "Please specify name, phone and valid monthly salary.");
      return;
    }

    onAddEmployee({
      fullName,
      name: fullName,
      designation,
      position: designation,
      salary,
      phone,
      email: "staff@wrdcjanakpur.org",
      status: "Active",
      joinedDate,
      photoUrl: photoUrl || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200",
      syncStatus: "Synced"
    });

    setIsModalOpen(false);
    setFullName("");
    setPhone("");
    setSalary(0);
    setPhotoUrl("");
    setError("");
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
            <Users className="w-6 h-6 text-teal-600" />
            {t.employees}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans mt-0.5">
            {language === "ne" ? "सक्रिय कर्मचारी, सहजकर्ता र समाजिक परिचालक विवरण" : "Caseworkers, administrative staff and legal legal aids registry"}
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
          {language === "ne" ? "कर्मचारी थप्नुहोस्" : "Add Staff Profile"}
        </button>
      </div>

      {/* Operation Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-150 dark:border-zinc-850 shadow-xs">
        <div className="flex-1 flex items-center gap-2 text-xs font-sans">
          <Search className="w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder={language === "ne" ? "कर्मचारीको नाम वा पद..." : "Search staff roster..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-transparent border-0 ring-0 focus:ring-0 focus:outline-hidden text-zinc-800 dark:text-zinc-200"
          />
        </div>

        <div className="flex items-center gap-2.5 text-[10px] text-zinc-500 dark:text-zinc-400 font-mono font-bold bg-zinc-50 dark:bg-zinc-800 px-3 py-1.5 rounded-lg border border-zinc-100 dark:border-zinc-700">
          <Database className="w-3.5 h-3.5 text-teal-600" />
          DATABASE CODES: SQLite Active
        </div>
      </div>

      {/* Roster Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEmployees.map((emp) => (
          <div key={emp.id} className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-all relative overflow-hidden group">
            {/* Sync flag */}
            <span className="absolute top-4 right-4 text-[9px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 border border-emerald-100/50 px-2 py-0.5 rounded-md flex items-center gap-1">
              <CloudLightning className="w-3 h-3 text-emerald-500" />
              {emp.syncStatus}
            </span>

            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={emp.photoUrl}
                  alt={emp.fullName}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
                />
                <div>
                  <h3 className="font-display font-bold text-sm text-zinc-900 dark:text-zinc-100 leading-tight">
                    {emp.fullName}
                  </h3>
                  <p className="text-xs text-zinc-500 font-sans flex items-center gap-1 mt-1">
                    <Briefcase className="w-3.5 h-3.5 text-teal-600" />
                    {emp.designation}
                  </p>
                </div>
              </div>

              <div className="space-y-2 border-t border-zinc-100 dark:border-zinc-800 pt-3 text-xs font-sans text-zinc-600 dark:text-zinc-400">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Mobile No:</span>
                  <span className="font-mono text-zinc-800 dark:text-zinc-200 font-semibold">{emp.phone}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Monthly Salary:</span>
                  <span className="font-mono text-teal-700 dark:text-teal-400 font-bold">रू {emp.salary.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Joining Date:</span>
                  <span className="font-mono text-zinc-500">{emp.joinedDate}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CREATE EMPLOYEE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-zinc-800 dark:text-zinc-100">
                Register Institutional Staff
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEmployee} className="p-5 space-y-4">
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <p className="font-sans">{error}</p>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Employee Full Name *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Radhika Kumari Yadav"
                  required
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Designation / Role
                  </label>
                  <select
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-800 dark:text-zinc-200"
                  >
                    <option value="Social Mobilizer">Social Mobilizer</option>
                    <option value="Executive Director">Executive Director</option>
                    <option value="Legal Counselor">Legal Counselor</option>
                    <option value="Finance Officer">Finance Officer</option>
                    <option value="Vocational Trainer">Vocational Trainer</option>
                  </select>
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
                    Monthly Salary (NPR) *
                  </label>
                  <input
                    type="number"
                    value={salary || ""}
                    onChange={(e) => setSalary(Number(e.target.value))}
                    placeholder="e.g. 35000"
                    required
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Joined Date
                  </label>
                  <input
                    type="date"
                    value={joinedDate}
                    onChange={(e) => setJoinedDate(e.target.value)}
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Profile Photo URL (Optional)
                </label>
                <input
                  type="text"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                />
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
                  Register Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
