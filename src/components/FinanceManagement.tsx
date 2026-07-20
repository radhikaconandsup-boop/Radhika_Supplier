/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { FinancialVoucher, Donation, Language } from "../types";
import { translations } from "../data/mockData";
import { 
  Coins, 
  Plus, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  Receipt, 
  Check, 
  X, 
  Printer, 
  AlertCircle,
  PiggyBank
} from "lucide-react";

interface FinanceManagementProps {
  language: Language;
  vouchers: FinancialVoucher[];
  donations: Donation[];
  onAddVoucher: (newVoucher: Omit<FinancialVoucher, "id">) => void;
  onAddDonation: (newDonation: Omit<Donation, "id" | "receiptNo">) => void;
}

export default function FinanceManagement({
  language,
  vouchers,
  donations,
  onAddVoucher,
  onAddDonation
}: FinanceManagementProps) {
  const t = translations[language];
  const [activeSubTab, setActiveSubTab] = useState<"vouchers" | "donations">("vouchers");
  const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const [printableVoucher, setPrintableVoucher] = useState<FinancialVoucher | null>(null);

  // Voucher Form State
  const [voucherNo, setVoucherNo] = useState("");
  const [date, setDate] = useState("2026-07-20");
  const [type, setType] = useState<FinancialVoucher["type"]>("Payment");
  const [debitAccount, setDebitAccount] = useState("Office Supplies");
  const [creditAccount, setCreditAccount] = useState("Cash in Hand");
  const [amount, setAmount] = useState<number>(0);
  const [particulars, setParticulars] = useState("");
  const [enteredBy, setEnteredBy] = useState("");
  const [voucherError, setVoucherError] = useState("");

  // Donation Form State
  const [donorName, setDonorName] = useState("");
  const [donationAmount, setDonationAmount] = useState<number>(0);
  const [donationDate, setDonationDate] = useState("2026-07-20");
  const [donationPurpose, setDonationPurpose] = useState("");
  const [donationError, setDonationError] = useState("");

  // Statistics Calculations
  const totalDonationsSum = donations.reduce((sum, d) => sum + d.amount, 0);
  const totalExpensesSum = vouchers
    .filter(v => v.type === "Payment")
    .reduce((sum, v) => sum + v.amount, 0);
  
  const cashBalance = totalDonationsSum - totalExpensesSum;

  const handleSaveVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    setVoucherError("");

    if (!voucherNo || !particulars || !enteredBy || amount <= 0) {
      setVoucherError(language === "ne" ? "कृपया सबै अनिवार्य क्षेत्रहरू भर्नुहोस्।" : "Please fill in all mandatory fields with positive amount.");
      return;
    }

    onAddVoucher({
      voucherNo,
      date,
      type,
      debitAccount,
      creditAccount,
      amount,
      particulars,
      enteredBy
    });

    setIsVoucherModalOpen(false);
    setVoucherNo("");
    setParticulars("");
    setEnteredBy("");
    setAmount(0);
  };

  const handleSaveDonation = (e: React.FormEvent) => {
    e.preventDefault();
    setDonationError("");

    if (!donorName || !donationPurpose || donationAmount <= 0) {
      setDonationError(language === "ne" ? "कृपया दाताको नाम, उद्देश्य र रकम पूरा गर्नुहोस्।" : "Please specify donor name, purpose and valid positive amount.");
      return;
    }

    onAddDonation({
      donorName,
      amount: donationAmount,
      date: donationDate,
      purpose: donationPurpose
    });

    setIsDonationModalOpen(false);
    setDonorName("");
    setDonationPurpose("");
    setDonationAmount(0);
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Financial Status Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total revenue / donations */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-5 rounded-2xl shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-zinc-500 font-sans">{t.income}</p>
            <p className="text-2xl font-display font-bold text-emerald-600 dark:text-emerald-400">
              रू {totalDonationsSum.toLocaleString()}
            </p>
          </div>
          <span className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </span>
        </div>

        {/* Total expenses */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-5 rounded-2xl shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-zinc-500 font-sans">{t.expense}</p>
            <p className="text-2xl font-display font-bold text-rose-600 dark:text-rose-400">
              रू {totalExpensesSum.toLocaleString()}
            </p>
          </div>
          <span className="p-3 bg-rose-50 dark:bg-rose-950/10 text-rose-600 dark:text-rose-400 rounded-xl">
            <TrendingDown className="w-5 h-5" />
          </span>
        </div>

        {/* Cash balance surplus */}
        <div className="bg-teal-900 text-white p-5 rounded-2xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-teal-300 font-sans">Surplus Ledger Balance</p>
            <p className="text-2xl font-display font-bold text-teal-100">
              रू {cashBalance.toLocaleString()}
            </p>
          </div>
          <span className="p-3 bg-teal-800 text-teal-300 rounded-xl">
            <PiggyBank className="w-5 h-5" />
          </span>
        </div>
      </div>

      {/* Switch Subtabs */}
      <div className="flex border-b border-zinc-150 dark:border-zinc-800 gap-1.5 text-xs font-sans font-semibold">
        <button
          onClick={() => setActiveSubTab("vouchers")}
          className={`px-4 py-2.5 border-b-2 transition-all cursor-pointer ${
            activeSubTab === "vouchers" 
              ? "border-b-teal-600 text-teal-700 dark:text-teal-400 font-bold" 
              : "border-b-transparent text-zinc-400 hover:text-zinc-600"
          }`}
        >
          {language === "ne" ? "खाता भौचर प्रविष्टिहरू" : "Journal & Expense Vouchers"}
        </button>
        <button
          onClick={() => setActiveSubTab("donations")}
          className={`px-4 py-2.5 border-b-2 transition-all cursor-pointer ${
            activeSubTab === "donations" 
              ? "border-b-teal-600 text-teal-700 dark:text-teal-400 font-bold" 
              : "border-b-transparent text-zinc-400 hover:text-zinc-600"
          }`}
        >
          {language === "ne" ? "अनुदान तथा चन्दा लग" : "Grants & Donation Logs"}
        </button>
      </div>

      {/* Main content conditional panel */}
      {activeSubTab === "vouchers" ? (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-base font-display font-bold text-zinc-800 dark:text-zinc-100">
                {t.vouchers}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans mt-0.5">
                {language === "ne" ? "दोहोरो स्रेस्ता प्रणाली अनुसार आम्दानी-खर्च भौचर व्यवस्थापन" : "Double-entry book-keeping vouchers for institutional cost reconciliation"}
              </p>
            </div>

            <button
              onClick={() => {
                setVoucherNo(`WRDC-V-0${vouchers.length + 1}`);
                setIsVoucherModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl transition-all cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              {language === "ne" ? "भौचर प्रविष्ट गर्नुहोस्" : "Enter New Voucher"}
            </button>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-150 dark:border-zinc-800 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-150 dark:border-zinc-800 text-xs font-semibold text-zinc-500 uppercase font-sans tracking-wider">
                    <th className="p-4">Voucher No</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Debit Account</th>
                    <th className="p-4">Credit Account</th>
                    <th className="p-4 text-right">Amount (NPR)</th>
                    <th className="p-4 text-center">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-sm font-sans text-zinc-700 dark:text-zinc-300">
                  {vouchers.map((v) => (
                    <tr key={v.id} className="hover:bg-zinc-50/40 dark:hover:bg-zinc-800/20 transition-colors">
                      <td className="p-4 font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">{v.voucherNo}</td>
                      <td className="p-4 font-mono text-xs text-zinc-500">{v.date}</td>
                      <td className="p-4">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                          v.type === "Payment"
                            ? "bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-300"
                            : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-300"
                        }`}>
                          {v.type}
                        </span>
                      </td>
                      <td className="p-4 font-medium">{v.debitAccount}</td>
                      <td className="p-4 text-zinc-500">{v.creditAccount}</td>
                      <td className="p-4 text-right font-mono font-semibold text-zinc-850 dark:text-zinc-100">
                        रू {v.amount.toLocaleString()}
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => setPrintableVoucher(v)}
                          className="p-1.5 text-teal-600 hover:text-teal-700 hover:bg-teal-50 dark:hover:bg-teal-950/30 rounded-lg transition-colors cursor-pointer"
                          title="Print Voucher Receipt"
                        >
                          <Printer className="w-4 h-4 mx-auto" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-base font-display font-bold text-zinc-800 dark:text-zinc-100">
                Institutional Grants & Donation Registry
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans mt-0.5">
                Outreach donor support campaigns and funding allocations logs
              </p>
            </div>

            <button
              onClick={() => setIsDonationModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl transition-all cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              Register Grant Receipt
            </button>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-150 dark:border-zinc-800 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-150 dark:border-zinc-800 text-xs font-semibold text-zinc-500 uppercase font-sans tracking-wider">
                    <th className="p-4">Receipt No</th>
                    <th className="p-4">Donor Agency Name</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Purpose / Targeted Initiative</th>
                    <th className="p-4 text-right">Amount Received</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-sm font-sans text-zinc-700 dark:text-zinc-300">
                  {donations.map((d) => (
                    <tr key={d.id} className="hover:bg-zinc-50/40 dark:hover:bg-zinc-800/20 transition-colors">
                      <td className="p-4 font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">{d.receiptNo}</td>
                      <td className="p-4 font-semibold text-zinc-800 dark:text-zinc-200">{d.donorName}</td>
                      <td className="p-4 font-mono text-xs text-zinc-500">{d.date}</td>
                      <td className="p-4 text-xs text-zinc-500">{d.purpose}</td>
                      <td className="p-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        रू {d.amount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VOUCHER CREATOR MODAL */}
      {isVoucherModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-zinc-800 dark:text-zinc-100">
                Log New Financial Voucher
              </h3>
              <button onClick={() => setIsVoucherModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVoucher} className="p-5 space-y-4">
              {voucherError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <p className="font-sans">{voucherError}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Voucher Number *
                  </label>
                  <input
                    type="text"
                    value={voucherNo}
                    onChange={(e) => setVoucherNo(e.target.value)}
                    required
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Voucher Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Voucher Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as FinancialVoucher["type"])}
                    className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-800 dark:text-zinc-200"
                  >
                    <option value="Payment">Payment (खर्च)</option>
                    <option value="Receipt">Receipt (आम्दानी)</option>
                    <option value="Journal">Journal (समायोजन)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Voucher Amount (रू) *
                  </label>
                  <input
                    type="number"
                    value={amount || ""}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    placeholder="e.g. 15000"
                    required
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Debit Ledger Head
                  </label>
                  <input
                    type="text"
                    value={debitAccount}
                    onChange={(e) => setDebitAccount(e.target.value)}
                    className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Credit Ledger Head
                  </label>
                  <input
                    type="text"
                    value={creditAccount}
                    onChange={(e) => setCreditAccount(e.target.value)}
                    className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Transaction Particulars *
                </label>
                <textarea
                  rows={2}
                  value={particulars}
                  onChange={(e) => setParticulars(e.target.value)}
                  placeholder="Explain transaction details..."
                  required
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                ></textarea>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Entered By (Accountant / Executive) *
                </label>
                <input
                  type="text"
                  value={enteredBy}
                  onChange={(e) => setEnteredBy(e.target.value)}
                  placeholder="e.g. Anupa Karki"
                  required
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                />
              </div>

              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsVoucherModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-sans cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-semibold font-sans cursor-pointer"
                >
                  Save Voucher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* GRANTS & DONATION CREATOR MODAL */}
      {isDonationModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl border border-zinc-150 dark:border-zinc-800 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-zinc-800 dark:text-zinc-100">
                Log New Funding / Grant Receipt
              </h3>
              <button onClick={() => setIsDonationModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDonation} className="p-5 space-y-4">
              {donationError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <p className="font-sans">{donationError}</p>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Donor Agency Name *
                </label>
                <input
                  type="text"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder="e.g. Social Welfare Council / UN Women"
                  required
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Grant Amount (रू) *
                  </label>
                  <input
                    type="number"
                    value={donationAmount || ""}
                    onChange={(e) => setDonationAmount(Number(e.target.value))}
                    placeholder="e.g. 100000"
                    required
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                    Received Date
                  </label>
                  <input
                    type="date"
                    value={donationDate}
                    onChange={(e) => setDonationDate(e.target.value)}
                    className="w-full text-xs font-mono p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
                  Targeted Initiative / General Purpose *
                </label>
                <textarea
                  rows={3}
                  value={donationPurpose}
                  onChange={(e) => setDonationPurpose(e.target.value)}
                  placeholder="Detail specify allocations (e.g. Vocational sewing kits, Legal litigation fund...)"
                  required
                  className="w-full text-xs font-sans p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden text-zinc-850 dark:text-zinc-200"
                ></textarea>
              </div>

              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsDonationModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-sans cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-semibold font-sans cursor-pointer"
                >
                  Register Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE VOUCHER RECEIPT POPUP */}
      {printableVoucher && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-lg rounded-xl border border-zinc-250 dark:border-zinc-800 p-6 shadow-2xl relative space-y-5 select-none animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setPrintableVoucher(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header Voucher Sheet */}
            <div className="text-center border-b border-zinc-200 dark:border-zinc-800 pb-4 space-y-1">
              <h4 className="text-sm font-display font-bold text-teal-800 dark:text-teal-400 uppercase tracking-wide">
                Nari Hakhit Bikash Kendra (WRDC)
              </h4>
              <p className="text-[10px] text-zinc-500 font-sans">Janakpurdham-7, Dhanusha, Nepal</p>
              <h3 className="text-xs font-display font-bold text-zinc-700 dark:text-zinc-300 tracking-widest pt-2">
                OFFICIAL DOUBLE-ENTRY VOUCHER
              </h3>
            </div>

            {/* Metadata Rows */}
            <div className="grid grid-cols-2 gap-4 text-xs font-sans">
              <div>
                <p className="text-zinc-400">Voucher No:</p>
                <p className="font-semibold font-mono text-zinc-800 dark:text-zinc-100">{printableVoucher.voucherNo}</p>
              </div>
              <div className="text-right">
                <p className="text-zinc-400">Voucher Date:</p>
                <p className="font-semibold font-mono text-zinc-800 dark:text-zinc-100">{printableVoucher.date}</p>
              </div>
            </div>

            {/* Account Ledger Box */}
            <div className="bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-xl border border-zinc-150 dark:border-zinc-850 divide-y divide-zinc-200/50 dark:divide-zinc-700 text-xs font-sans space-y-2">
              <div className="flex items-center justify-between pb-2">
                <span className="text-zinc-400">Debit (खर्च हुने खाता):</span>
                <span className="font-bold text-zinc-800 dark:text-zinc-200">{printableVoucher.debitAccount}</span>
              </div>
              <div className="flex items-center justify-between pt-2 pb-2">
                <span className="text-zinc-400">Credit (भुक्तानी दिने खाता):</span>
                <span className="font-bold text-zinc-800 dark:text-zinc-200">{printableVoucher.creditAccount}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-zinc-400 font-semibold">Total Amount (NPR):</span>
                <span className="font-mono font-bold text-sm text-teal-700 dark:text-teal-400">
                  रू {printableVoucher.amount.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Particulars text */}
            <div className="space-y-1 text-xs">
              <p className="text-zinc-400 font-sans">Particulars (विवरण):</p>
              <p className="text-zinc-700 dark:text-zinc-300 font-sans leading-relaxed italic bg-zinc-50/50 dark:bg-zinc-800/20 p-2.5 rounded-lg border border-zinc-100 dark:border-zinc-800/40">
                "{printableVoucher.particulars}"
              </p>
            </div>

            {/* Signature Stamps */}
            <div className="grid grid-cols-2 gap-8 text-[10px] font-sans pt-6">
              <div className="space-y-1.5 text-center">
                <div className="w-24 h-px bg-zinc-300 dark:bg-zinc-700 mx-auto"></div>
                <p className="text-zinc-400 uppercase font-semibold">Prepared By: {printableVoucher.enteredBy}</p>
              </div>
              <div className="space-y-1.5 text-center">
                <div className="w-24 h-px bg-zinc-300 dark:bg-zinc-700 mx-auto"></div>
                <p className="text-zinc-400 uppercase font-semibold">Approved (Executive Director)</p>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-center gap-2">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-xs"
              >
                <Printer className="w-4 h-4" />
                Print Voucher Slip
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
