import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { contentApi } from '../../services/api';
import {
  HelpCircle,
  Plus,
  Trash2,
  Edit2,
  Save,
  CheckCircle,
  RefreshCw,
  Search,
  X,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff
} from 'lucide-react';

interface FaqItem {
  id: string;
  category: string;
  categoryLabel: string;
  question: string;
  answer: string;
  points?: string[];
  enabled?: boolean;
}

const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'contracts',
    categoryLabel: 'Contracts & FIDIC',
    question: 'Which standard forms of building contracts does TC Consultancy administer?',
    answer: 'TC Consultancy specializes in the administration of the complete FIDIC Suite of Contracts as well as local government standard conditions across the UAE, Saudi Arabia, and Qatar. Our chartered MRICS surveyors routinely act as The Engineer or Employer Representative.',
    points: [
      'FIDIC Red Book (Conditions of Contract for Construction)',
      'FIDIC Yellow Book (Plant & Design-Build Contracts)',
      'FIDIC White Book (Client / Consultant Model Services Agreement)',
      'UAE Ministry of Infrastructure & Sharjah Public Works bespoke contracts'
    ]
  },
  {
    id: 'faq-2',
    category: 'cost',
    categoryLabel: 'Cost & Estimating',
    question: 'How are professional fee proposals structured for engineering & QS services?',
    answer: 'Fee arrangements are transparent and determined through our standardized engineering rate matrix. Proposals depend on built-up area (sq. ft.), complexity, and engagement duration.',
    points: [
      'Percentage of Estimated Construction Cost (standard for multi-year capital developments)',
      'Lump-Sum Fixed Deliverables (ideal for Concept BoQ, Tender Documentation, and Feasibility)',
      'Monthly Retainer / Interim Valuations (suited for on-site Resident Supervision and QA/QC inspection)',
      'Clients can calculate preliminary fee projections instantly using our online RFQ calculator'
    ]
  },
  {
    id: 'faq-3',
    category: 'compliance',
    categoryLabel: 'Authority Approvals',
    question: 'Is TC Consultancy accredited with UAE government authorities and Civil Defence?',
    answer: 'Yes. TC Consultancy FZC maintains operational licenses and approvals from the Sharjah Airport International Free Zone (SAIF Zone), Sharjah Municipality, Dubai Development Authority (DDA), and UAE Civil Defence departments. All operating procedures are accredited under ISO 9001:2015 Quality Management standards.'
  },
  {
    id: 'faq-4',
    category: 'supervision',
    categoryLabel: 'Site Supervision',
    question: 'What site governance and QA/QC protocols are implemented during construction?',
    answer: 'Our resident engineers maintain structured site daily logs, verify material inspection requests (MIR) prior to casting, enforce ISO 9001 quality audits, and witness laboratory testing for concrete cubes, compaction, and weld non-destructive testing (NDT).'
  }
];

export const AdminFaqSection: React.FC = () => {
  const { showToast, faqsContent, saveFaqsContent } = useApp();
  const [faqs, setFaqs] = useState<FaqItem[]>(
    faqsContent && faqsContent.length > 0 ? faqsContent : DEFAULT_FAQS
  );
  const [isSaving, setIsSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);

  useEffect(() => {
    if (faqsContent && faqsContent.length > 0) {
      setFaqs(faqsContent);
    }
  }, [faqsContent]);

  const handleSaveToDatabase = async () => {
    setIsSaving(true);
    try {
      const ok = await saveFaqsContent(faqs);
      if (ok) {
        showToast('FAQs saved to MySQL & published', 'success');
      } else {
        showToast('Saved to local session', 'info');
      }
    } catch {
      showToast('Error saving FAQs', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddNew = () => {
    const newF: FaqItem = {
      id: 'faq-' + Date.now(),
      category: 'contracts',
      categoryLabel: 'Contracts & Governance',
      question: 'New Technical Inquiries Question',
      answer: 'Detailed response prepared by certified engineering directors.'
    };
    setFaqs([newF, ...faqs]);
    setEditingFaq(newF);
  };

  const handleDelete = (id: string) => {
    setFaqs(faqs.filter((f) => f.id !== id));
    showToast('FAQ removed', 'info');
  };

  const handleToggleEnabled = async (id: string) => {
    const target = faqs.find((f) => f.id === id);
    if (!target) return;
    const nextEnabled = target.enabled === false;
    const updated = faqs.map((f) => (f.id === id ? { ...f, enabled: nextEnabled } : f));
    setFaqs(updated);
    await saveFaqsContent(updated);
    showToast(`FAQ item is now ${nextEnabled ? 'visible' : 'hidden'} on the website.`, 'info');
  };

  const handleApplyEdit = () => {
    if (!editingFaq) return;
    setFaqs(faqs.map((f) => (f.id === editingFaq.id ? editingFaq : f)));
    setEditingFaq(null);
    showToast('FAQ item updated', 'info');
  };

  const filtered = faqs.filter(
    (f) =>
      f.question.toLowerCase().includes(search.toLowerCase()) ||
      f.answer.toLowerCase().includes(search.toLowerCase()) ||
      f.categoryLabel.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5A623] uppercase tracking-wider font-mono mb-1">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>KNOWLEDGE REPOSITORY</span>
          </div>
          <h1 className="text-xl font-black text-[#0B1F3A] uppercase tracking-tight font-heading">
            Frequently Asked Questions ({faqs.length})
          </h1>
          <p className="text-xs text-[#5A6678]">
            Manage categorized technical questions, FIDIC contract terms, fee structures, and authority compliance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleAddNew}
            className="px-3.5 py-2 rounded-lg bg-[#0B1F3A] hover:bg-[#122B4E] text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#F5A623]" />
            <span>Add FAQ</span>
          </button>

          <button
            onClick={handleSaveToDatabase}
            disabled={isSaving}
            className="bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase px-4 py-2 rounded-lg shadow-xs tracking-wider flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          >
            {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save to MySQL</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-3.5 rounded-xl border border-[#E3E6EB] shadow-xs flex items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search FAQs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#E3E6EB] focus:outline-none focus:border-[#F5A623]"
          />
        </div>
        <span className="text-[11px] font-mono text-slate-500 whitespace-nowrap">
          {filtered.length} of {faqs.length} questions
        </span>
      </div>

      {/* FAQ List */}
      <div className="space-y-3">
        {filtered.map((item, idx) => {
          const isEnabled = item.enabled !== false;
          return (
            <div
              key={item.id}
              className={`p-5 rounded-xl border border-[#E3E6EB] bg-white shadow-xs hover:border-[#F5A623] transition space-y-2 ${
                isEnabled ? '' : 'opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded bg-slate-100 font-mono text-xs font-bold text-slate-700 flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200/80 font-bold uppercase">
                      {item.categoryLabel}
                    </span>
                    {!isEnabled && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-500 font-bold uppercase">
                        Hidden
                      </span>
                    )}
                  </div>
                  <h3 className="text-xs font-extrabold text-[#0B1F3A] pt-1">{item.question}</h3>
                  <p className="text-xs text-[#5A6678] leading-relaxed pt-1">{item.answer}</p>
                  {item.points && item.points.length > 0 && (
                    <ul className="list-disc list-inside text-[11px] text-[#5A6678] space-y-0.5 pt-1 pl-2 font-mono">
                      {item.points.map((pt, pIdx) => (
                        <li key={pIdx}>{pt}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleEnabled(item.id)}
                    className={`p-1.5 rounded-lg transition cursor-pointer ${
                      isEnabled ? 'text-emerald-700 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-100'
                    }`}
                    title={isEnabled ? 'Hide from website' : 'Show on website'}
                  >
                    {isEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingFaq(item)}
                    className="p-1.5 text-slate-500 hover:text-[#0B1F3A] hover:bg-slate-100 rounded-lg transition cursor-pointer"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Modal */}
      {editingFaq && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-extrabold text-[#0B1F3A] uppercase font-mono">
                Edit FAQ Question
              </h3>
              <button onClick={() => setEditingFaq(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Category Label</label>
              <input
                type="text"
                value={editingFaq.categoryLabel}
                onChange={(e) => setEditingFaq({ ...editingFaq, categoryLabel: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Question</label>
              <input
                type="text"
                value={editingFaq.question}
                onChange={(e) => setEditingFaq({ ...editingFaq, question: e.target.value })}
                className="w-full px-3 py-2 text-xs font-bold rounded-lg border border-[#E3E6EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Answer</label>
              <textarea
                rows={3}
                value={editingFaq.answer}
                onChange={(e) => setEditingFaq({ ...editingFaq, answer: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Bullet Points (Optional, one per line)</label>
              <textarea
                rows={3}
                value={(editingFaq.points || []).join('\n')}
                onChange={(e) => {
                  const pts = e.target.value.split('\n').filter((p) => p.trim());
                  setEditingFaq({ ...editingFaq, points: pts });
                }}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E3E6EB]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingFaq(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyEdit}
                className="px-4 py-2 bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase rounded-lg"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
