/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Member, Language } from "../types";
import { translations } from "../data/mockData";
import { 
  UserPlus, 
  Search, 
  Edit, 
  Trash2, 
  Phone, 
  MapPin, 
  FileCheck, 
  Download, 
  User, 
  X, 
  Check,
  Calendar,
  AlertCircle
} from "lucide-react";

interface MemberManagementProps {
  language: Language;
  members: Member[];
  onAddMember: (newMember: Omit<Member, "id">) => void;
  onEditMember: (editedMember: Member) => void;
  onDeleteMember: (id: string) => void;
}

export default function MemberManagement({
  language,
  members,
  onAddMember,
  onEditMember,
  onDeleteMember
}: MemberManagementProps) {
  const t = translations[language];
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  
  // Form State
  const [fullName, setFullName] = useState("");
  const [fullNameNepali, setFullNameNepali] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [citizenshipNo, setCitizenshipNo] = useState("");
  const [registrationDate, setRegistrationDate] = useState("2026-07-20");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");
  const [membershipNo, setMembershipNo] = useState("");
  const [membershipFee, setMembershipFee] = useState(100);
  const [feeStatus, setFeeStatus] = useState<"Paid" | "Pending" | "Demanded">("Demanded");
  const [error, setError] = useState("");

  // Search filter
  const filteredMembers = members.filter(m => {
    const term = searchTerm.toLowerCase();
    return (
      m.fullName.toLowerCase().includes(term) ||
      (m.fullNameNepali && m.fullNameNepali.toLowerCase().includes(term)) ||
      m.phone.includes(term) ||
      m.address.toLowerCase().includes(term) ||
      m.citizenshipNo.toLowerCase().includes(term) ||
      (m.membershipNo && m.membershipNo.toLowerCase().includes(term))
    );
  });

  const openAddModal = () => {
    setEditingMember(null);
    setFullName("");
    setFullNameNepali("");
    setPhone("");
    setAddress("");
    setCitizenshipNo("");
    setRegistrationDate("2026-07-20");
    setStatus("Active");
    
    // Automatically generate sequential membership number based on current maximum number
    const maxNum = members.length > 0
      ? Math.max(...members.map(m => {
          const part = m.membershipNo || m.id;
          const match = part.match(/\d+/);
          return match ? parseInt(match[0]) : 0;
        }))
      : 104;
    const nextNum = maxNum + 1;
    setMembershipNo(`WRDC-MEM-${nextNum}`);
    setMembershipFee(100);
    setFeeStatus("Demanded");
    setError("");
    setIsModalOpen(true);
  };

  const openEditModal = (member: Member) => {
    setEditingMember(member);
    setFullName(member.fullName);
    setFullNameNepali(member.fullNameNepali || "");
    setPhone(member.phone);
    setAddress(member.address);
    setCitizenshipNo(member.citizenshipNo);
    setRegistrationDate(member.registrationDate);
    setStatus(member.status);
    setMembershipNo(member.membershipNo || `WRDC-MEM-${member.id.split("-")[1] || member.id}`);
    setMembershipFee(member.membershipFee || 100);
    setFeeStatus(member.feeStatus || "Demanded");
    setError("");
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Form validation
    if (!fullName || !phone || !address || !citizenshipNo) {
      setError(language === "ne" ? "कृपया सबै अनिवार्य क्षेत्रहरू भर्नुहोस्।" : "Please fill in all mandatory fields.");
      return;
    }

    // Nepali Phone number simple format validation
    const phonePattern = /^[9][678][0-9]{8}$/;
    if (!phonePattern.test(phone.trim())) {
      setError(language === "ne" ? "अमान्य फोन नम्बर! (१० अंकको मोबाइल नम्बर हुनुपर्दछ र ९८ वा ९७ बाट सुरु हुनुपर्दछ)" : "Invalid mobile number! (Must be 10 digits starting with 98 or 97)");
      return;
    }

    if (editingMember) {
      onEditMember({
        id: editingMember.id,
        fullName,
        fullNameNepali: fullNameNepali || undefined,
        phone,
        address,
        citizenshipNo,
        registrationDate,
        photoUrl: editingMember.photoUrl,
        status,
        membershipNo,
        membershipFee,
        feeStatus
      });
    } else {
      onAddMember({
        fullName,
        fullNameNepali: fullNameNepali || undefined,
        phone,
        address,
        citizenshipNo,
        registrationDate,
        status,
        membershipNo,
        membershipFee,
        feeStatus
      });
    }

    setIsModalOpen(false);
  };

  const handleExportCSV = () => {
    // Generate simple csv file download client side
    const headers = ["Member ID", "Full Name", "Nepali Name", "Phone", "Address", "Citizenship No", "Reg Date", "Status"];
    const rows = filteredMembers.map(m => [
      m.id,
      m.fullName,
      m.fullNameNepali || "",
      m.phone,
      m.address,
      m.citizenshipNo,
      m.registrationDate,
      m.status
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.map(val => `"${val.replace(/"/g, '""')}"`).join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `WRDC_Members_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Header operations */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
            <User className="w-6 h-6 text-teal-600" />
            {t.members}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans mt-0.5">
            {language === "ne" ? "दर्ता गरिएका सदस्य तथा लाभग्राहीहरूको सूची व्यवस्थापन" : "Directory of beneficiaries and active operational members"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 text-xs font-semibold font-sans px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 hover:border-zinc-300 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {language === "ne" ? "डाटा निर्यात (CSV)" : "Export CSV Ledger"}
          </button>
          
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 text-xs font-semibold font-sans px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white shadow-sm hover:shadow-md transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            {t.addMember}
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-150 dark:border-zinc-800 shadow-xs flex items-center gap-3">
        <Search className="w-4.5 h-4.5 text-zinc-400" />
        <input
          type="text"
          placeholder={t.search}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-transparent border-0 ring-0 focus:ring-0 focus:outline-hidden text-sm text-zinc-800 dark:text-zinc-200 font-sans placeholder-zinc-400"
        />
        {searchTerm && (
          <button onClick={() => setSearchTerm("")} className="text-zinc-400 hover:text-zinc-600">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Members directory table */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-150 dark:border-zinc-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-150 dark:border-zinc-800 text-xs font-semibold text-zinc-500 uppercase font-sans tracking-wider">
                <th className="p-4">{language === "ne" ? "नाम / ठेगाना" : "Member & Address"}</th>
                <th className="p-4">{language === "ne" ? "सम्पर्क नम्बर" : "Phone & Contact"}</th>
                <th className="p-4">{language === "ne" ? "नागरिकता नं" : "Citizenship ID"}</th>
                <th className="p-4">{language === "ne" ? "दर्ता मिति" : "Reg. Date"}</th>
                <th className="p-4 text-center">{language === "ne" ? "अवस्था" : "Status"}</th>
                <th className="p-4 text-right">{language === "ne" ? "कार्यहरू" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-sm font-sans text-zinc-700 dark:text-zinc-300">
              {filteredMembers.map((member) => (
                <tr key={member.id} className="hover:bg-zinc-50/40 dark:hover:bg-zinc-800/20 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      {member.photoUrl ? (
                        <img 
                          src={member.photoUrl} 
                          alt={member.fullName} 
                          className="w-10 h-10 rounded-full object-cover border border-teal-100 dark:border-teal-900" 
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-teal-50 dark:bg-teal-950/40 border border-teal-100 dark:border-teal-900 flex items-center justify-center text-teal-700 dark:text-teal-300 font-bold font-display">
                          {member.fullName.charAt(0)}
                        </div>
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-zinc-900 dark:text-zinc-100">{member.fullName}</p>
                          <span className="inline-flex items-center text-[10px] bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 px-1.5 py-0.5 rounded-md font-mono font-bold border border-blue-100 dark:border-blue-900/50">
                            {member.membershipNo || `WRDC-MEM-${member.id.split('-')[1] || member.id}`}
                          </span>
                        </div>
                        {member.fullNameNepali && (
                          <p className="text-xs text-teal-600 dark:text-teal-400 mt-0.5">{member.fullNameNepali}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                          <p className="text-xs text-zinc-400 font-sans flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-zinc-400" />
                            {member.address}
                          </p>
                          <span className={`inline-flex items-center text-[10px] px-1.5 py-0.5 rounded-md font-sans font-bold border ${
                            member.feeStatus === "Paid"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-100 dark:border-emerald-900/50"
                              : "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-100 dark:border-amber-900/50"
                          }`}>
                            {language === "ne" ? `शुल्क: रू. ${member.membershipFee || 100} (${member.feeStatus === "Paid" ? "भुक्तान गरिएको" : "माग गरिएको"})` : `Fee: Rs. ${member.membershipFee || 100} (${member.feeStatus || "Demanded"})`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-mono text-xs">
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-zinc-400" />
                      {member.phone}
                    </div>
                  </td>
                  <td className="p-4 font-mono text-xs text-zinc-500">
                    <div className="flex items-center gap-1.5">
                      <FileCheck className="w-3.5 h-3.5 text-zinc-400" />
                      {member.citizenshipNo}
                    </div>
                  </td>
                  <td className="p-4 text-xs font-mono text-zinc-500">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                      {member.registrationDate}
                    </div>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                      member.status === "Active"
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-300"
                        : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800/50 dark:text-zinc-400"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${member.status === "Active" ? "bg-emerald-500" : "bg-zinc-400"}`}></span>
                      {member.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => openEditModal(member)}
                        className="p-2 text-zinc-400 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                        title={language === "ne" ? "सम्पादन गर्नुहोस्" : "Edit Member"}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteMember(member.id)}
                        className="p-2 text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                        title={language === "ne" ? "हटाउनुहोस्" : "Delete Member"}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredMembers.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-zinc-400 font-sans text-xs">
                    {language === "ne" ? "खोजिएको सदस्य भेटिएन।" : "No members found matching search query."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CRUD Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-lg rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-zinc-800 dark:text-zinc-100">
                {editingMember 
                  ? (language === "ne" ? "सदस्य विवरण सम्पादन गर्नुहोस्" : "Edit Member Profile") 
                  : (language === "ne" ? "नयाँ सदस्य दर्ता" : "Register New Beneficiary")}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <p className="font-sans">{error}</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Full Name (English) *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Radhika Kumari Yadav"
                    className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    पूरा नाम (नेपाली)
                  </label>
                  <input
                    type="text"
                    value={fullNameNepali}
                    onChange={(e) => setFullNameNepali(e.target.value)}
                    placeholder="उदा. राधिका कुमारी यादव"
                    className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Mobile Number *
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9804801815"
                    maxLength={10}
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Citizenship No *
                  </label>
                  <input
                    type="text"
                    value={citizenshipNo}
                    onChange={(e) => setCitizenshipNo(e.target.value)}
                    placeholder="e.g. 17-01-72-03412"
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Address (District, Ward, Village) *
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Janakpurdham-7, Dhanusha"
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                />
              </div>

              {/* AUTOMATIC MEMBERSHIP NUMBER & FEE DEMAND */}
              <div className="p-4 bg-blue-50/50 dark:bg-blue-950/20 rounded-xl border border-blue-100 dark:border-blue-900/50 space-y-3">
                <p className="text-xs font-bold text-blue-800 dark:text-blue-300 flex items-center gap-1.5 font-sans">
                  <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                  {language === "ne" ? "स्वचालित सदस्यता विवरण र शुल्क" : "Automatic Membership Details & Fee"}
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                      {language === "ne" ? "सदस्यता नम्बर" : "Membership No"}
                    </label>
                    <input
                      type="text"
                      value={membershipNo}
                      readOnly
                      className="w-full text-xs font-mono p-2.5 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-500 dark:text-zinc-400 font-bold focus:outline-hidden"
                      title="Automatically Generated"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                      {language === "ne" ? "सदस्यता शुल्क" : "Membership Fee"}
                    </label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-2 text-xs text-zinc-500 font-bold font-sans">Rs.</span>
                      <input
                        type="number"
                        value={membershipFee}
                        onChange={(e) => setMembershipFee(Number(e.target.value))}
                        className="w-full text-xs font-mono pl-9 pr-2.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-800 dark:text-zinc-200 font-bold focus:outline-hidden focus:border-teal-500"
                        placeholder="100"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                      {language === "ne" ? "शुल्क अवस्था" : "Fee Status"}
                    </label>
                    <select
                      value={feeStatus}
                      onChange={(e) => setFeeStatus(e.target.value as "Paid" | "Pending" | "Demanded")}
                      className="w-full text-xs font-sans p-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-800 dark:text-zinc-200 font-bold focus:outline-hidden focus:border-teal-500"
                    >
                      <option value="Demanded">Demanded (Rs. 100)</option>
                      <option value="Paid">Paid</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Registration Date
                  </label>
                  <input
                    type="date"
                    value={registrationDate}
                    onChange={(e) => setRegistrationDate(e.target.value)}
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Membership Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as "Active" | "Inactive")}
                    className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:border-teal-500 text-zinc-800 dark:text-zinc-200"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-sans cursor-pointer"
                >
                  {language === "ne" ? "रद्द गर्नुहोस्" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-semibold font-sans inline-flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  {language === "ne" ? "दर्ता सुरक्षित गर्नुहोस्" : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
