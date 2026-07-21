import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import {
  Plus, Search, ClipboardList,
  User, Calendar, ChevronRight, X, Upload, AlertCircle,
  ClipboardCheck, ShieldCheck, Bell, Check,
  Edit3, Trash2, Link2, SlidersHorizontal, CircleCheck, CircleHelp,
} from "lucide-react";
import {
  INSPECTIONS, QUALITY_REQUIREMENTS, TO_VERIFY_INSPECTIONS,
  CURRENT_USER, cardStatusColor, stageTag, inspectionThumbnail, lastUpdatedAt, sortByLastUpdated, formatDateTime,
  type InspectionStatus, type InspectionType, type Inspection,
  type QualityRequirement, type InspectionPointType,
} from "../data/inspectionData";

// ─── Shared constants ─────────────────────────────────────────────────────────

const ASSEMBLIES = [
  "Cylinder Head A-209", "Crankshaft A-208",
  "Gearbox Assembly A-207", "Valve Train A-211", "Connecting Rod A-205",
];
const VENDORS = [
  "Precision Parts Ltd.", "MetalForge Industries",
  "CastTech Foundries", "SpringWorks Co.", "ForgeMax Ltd.",
];

// ─── Create Inspection Modal ──────────────────────────────────────────────────

interface CreateModalProps { onClose: () => void; onCreated: (ins: Inspection) => void; initialAssemblyName?: string; }

export function CreateInspectionModal({ onClose, onCreated, initialAssemblyName }: CreateModalProps) {
  const [form, setForm] = useState({
    title: initialAssemblyName ? `${initialAssemblyName} — Inspection` : "",
    type: "Production Sample" as InspectionType,
    partNumber: "", assemblyName: initialAssemblyName ?? "", vendorName: "",
    customerName: "", qty: "", totalSamples: "", itemCode: "",
    rmGrade: "", heatNo: "", pdfName: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);

  const required = ["title", "assemblyName", "vendorName", "qty", "itemCode", "rmGrade", "heatNo"];

  function validate() {
    const e: Record<string, string> = {};
    required.forEach(k => { if (!form[k as keyof typeof form]) e[k] = "Required"; });
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    const newIns: Inspection = {
      id: `INS-00${INSPECTIONS.length + 1}`,
      title: form.title, type: form.type,
      partNumber: form.partNumber, assemblyName: form.assemblyName,
      vendorName: form.vendorName, customerName: form.customerName,
      qty: Number(form.qty), totalSamples: Number(form.totalSamples) || 0,
      itemCode: form.itemCode, rmGrade: form.rmGrade, heatNo: form.heatNo,
      createdBy: CURRENT_USER.name, createdByAvatar: CURRENT_USER.avatar,
      createdAt: new Date().toISOString(), status: "in-progress", points: [],
    };
    onCreated(newIns);
  }

  function fakeUpload() {
    setUploading(true);
    setTimeout(() => { setUploading(false); setForm(f => ({ ...f, pdfName: "part-drawing.pdf" })); }, 1500);
  }

  const inp = "w-full bg-[#0f1117] border border-[#2a2d35] rounded-lg px-3 py-2 text-[13px] text-white placeholder-[#4b5563] focus:outline-none focus:border-[#D99E02] transition-colors";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-[#1a1d26] border border-[#2a2d35] rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#2a2d35]">
          <div>
            <h2 className="text-white text-[15px] font-semibold">Create New Inspection</h2>
            <p className="text-[#6b7280] text-[12px] mt-0.5">Fill in the details to start a new inspection</p>
          </div>
          <button onClick={onClose} className="text-[#6b7280] hover:text-white p-1 rounded-lg hover:bg-[#2a2d35] transition-colors"><X size={17} /></button>
        </div>

        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
          <div>
            <label className="block text-[#9ca3af] text-[12px] mb-1.5">Title</label>
            <input className={inp} placeholder="Inspection title" value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            {errors.title && <p className="text-red-400 text-[11px] mt-1 flex items-center gap-1"><AlertCircle size={10} />{errors.title}</p>}
          </div>

          <div>
            <label className="block text-[#9ca3af] text-[12px] mb-1.5">Type <span className="text-red-400">*</span></label>
            <div className="flex gap-2">
              {(["Client Sample", "Production Sample", "Supplier Sample"] as InspectionType[]).map(t => (
                <button key={t} onClick={() => setForm(f => ({ ...f, type: t }))}
                  className={`flex-1 py-2 rounded-lg text-[12px] border transition-colors ${form.type === t ? "bg-[#D99E02]/15 border-[#D99E02]/40 text-[#D99E02]" : "bg-[#13161e] border-[#2a2d35] text-[#6b7280] hover:border-[#3a3d45]"}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { key: "partNumber", label: "Part Number", placeholder: "e.g. CHA-2024-12" },
              { key: "customerName", label: "Customer Name", placeholder: "Customer" },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="block text-[#9ca3af] text-[12px] mb-1.5">{label}</label>
                <input className={inp} placeholder={placeholder} value={form[key as keyof typeof form]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
              </div>
            ))}
          </div>

          <div>
            <label className="block text-[#9ca3af] text-[12px] mb-1.5">Part / Assembly <span className="text-red-400">*</span></label>
            <select className={`${inp} ${errors.assemblyName ? "border-red-500/60" : ""}`} value={form.assemblyName}
              onChange={e => setForm(f => ({ ...f, assemblyName: e.target.value }))}>
              <option value="">Select assembly…</option>
              {ASSEMBLIES.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
            {errors.assemblyName && <p className="text-red-400 text-[11px] mt-1 flex items-center gap-1"><AlertCircle size={10} />{errors.assemblyName}</p>}
          </div>

          <div>
            <label className="block text-[#9ca3af] text-[12px] mb-1.5">Vendor Name <span className="text-red-400">*</span></label>
            <select className={`${inp} ${errors.vendorName ? "border-red-500/60" : ""}`} value={form.vendorName}
              onChange={e => setForm(f => ({ ...f, vendorName: e.target.value }))}>
              <option value="">Select vendor…</option>
              {VENDORS.map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            {errors.vendorName && <p className="text-red-400 text-[11px] mt-1 flex items-center gap-1"><AlertCircle size={10} />{errors.vendorName}</p>}
          </div>

          <div>
            <label className="block text-[#9ca3af] text-[12px] mb-1.5">Part Drawing (PDF)</label>
            {form.pdfName ? (
              <div className="flex items-center gap-3 px-3 py-2 bg-[#0f1117] border border-green-500/30 rounded-lg">
                <div className="w-6 h-6 bg-red-500/20 rounded flex items-center justify-center"><span className="text-red-400 text-[9px] font-bold">PDF</span></div>
                <span className="text-[#9ca3af] text-[13px] flex-1">{form.pdfName}</span>
                <button onClick={() => setForm(f => ({ ...f, pdfName: "" }))} className="text-[#6b7280] hover:text-red-400"><X size={13} /></button>
              </div>
            ) : (
              <button onClick={fakeUpload} disabled={uploading}
                className="w-full flex items-center justify-center gap-2 px-3 py-4 bg-[#0f1117] border border-dashed border-[#2a2d35] rounded-lg text-[#6b7280] hover:border-[#D99E02]/40 hover:text-[#D99E02] transition-colors text-[13px]">
                <Upload size={14} />{uploading ? "Uploading…" : "Click to upload PDF"}
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { key: "qty", label: "Qty", req: true },
              { key: "totalSamples", label: "Total Samples to Check", req: false },
            ].map(({ key, label, req }) => (
              <div key={key}>
                <label className="block text-[#9ca3af] text-[12px] mb-1.5">{label} {req && <span className="text-red-400">*</span>}</label>
                <input type="number" className={`${inp} ${errors[key] ? "border-red-500/60" : ""}`} placeholder="0"
                  value={form[key as keyof typeof form]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
                {errors[key] && <p className="text-red-400 text-[11px] mt-1">{errors[key]}</p>}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              { key: "itemCode", label: "Item Code" },
              { key: "rmGrade", label: "RM Grade" },
              { key: "heatNo", label: "Heat No." },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className="block text-[#9ca3af] text-[12px] mb-1.5">{label} <span className="text-red-400">*</span></label>
                <input className={`${inp} ${errors[key] ? "border-red-500/60" : ""}`} placeholder={label}
                  value={form[key as keyof typeof form]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
                {errors[key] && <p className="text-red-400 text-[11px] mt-1">{errors[key]}</p>}
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#2a2d35] flex items-center justify-between gap-3">
          <p className="text-[#6b7280] text-[11px]"><span className="text-red-400">*</span> Required fields</p>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-4 py-2 rounded-lg border border-[#2a2d35] text-[#9ca3af] hover:text-white text-[13px] transition-colors">Cancel</button>
            <button onClick={handleSubmit} className="px-5 py-2 rounded-lg bg-[#D99E02] hover:bg-[#E8B422] text-[#0f1117] text-[13px] transition-colors">Create Inspection</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Shared Inspection Row ────────────────────────────────────────────────────

function InspectionRow({ inspection, onClick, showReviewBadge }: { inspection: Inspection; onClick: () => void; showReviewBadge?: boolean }) {
  const sc = cardStatusColor(inspection.status);
  const tag = stageTag(inspection.status);
  const StatusIcon = inspection.status === "verified" ? CircleCheck : CircleHelp;
  return (
    <button onClick={onClick}
      className="w-full flex items-center gap-4 px-5 py-4 bg-[#1a1d26] border border-[#2a2d35] rounded-xl hover:border-[#3a3d45] hover:bg-[#1e2130] transition-all text-left group">
      {/* Part drawing / assembly thumbnail — icon behind acts as the fallback */}
      <div className={`relative w-9 h-9 rounded-xl overflow-hidden shrink-0 flex items-center justify-center border ${showReviewBadge ? "bg-amber-500/10 border-amber-500/20" : "bg-[#D99E02]/10 border-[#D99E02]/20"}`}>
        <ClipboardList size={16} className={showReviewBadge ? "text-amber-400" : "text-[#D99E02]"} />
        <img src={inspectionThumbnail(inspection)} alt="" loading="lazy"
          onError={e => { e.currentTarget.style.display = "none"; }}
          className="absolute inset-0 w-full h-full object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-white text-[13px] font-medium truncate mb-0.5">{inspection.title}</p>
        <div className="flex items-center gap-2 text-[11px] text-[#6b7280]">
          <span>{inspection.assemblyName}</span>
          <span className="text-[#2a2d35]">·</span>
          <span className="text-[#9ca3af]">{inspection.type}</span>
          <span className="text-[#2a2d35]">·</span>
          <span className="flex items-center gap-1"><Calendar size={9} />{formatDateTime(lastUpdatedAt(inspection)).split(",")[0]}</span>
          {tag && (
            <span className={`inline-flex items-center gap-1 px-2 py-px rounded-full text-[10px] font-medium border ${tag.bg} ${tag.text} ${tag.border}`}>
              <span className={`w-1 h-1 rounded-full ${tag.dot}`} />
              {showReviewBadge ? "Pending Review" : tag.label}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${sc.bg} ${sc.text} ${sc.border}`}>
          <StatusIcon size={13} className={sc.icon} />{sc.label}
        </span>
        <ChevronRight size={14} className="text-[#3a3d45] group-hover:text-[#6b7280] transition-colors" />
      </div>
    </button>
  );
}

// ─── Tab: All Inspections ─────────────────────────────────────────────────────

// "unverified" is a roll-up rather than a stored status — it covers everything
// that is not yet verified (in progress, awaiting review, rework).
type StatusFilterValue = InspectionStatus | "all" | "unverified";

const STATUS_FILTERS: { value: StatusFilterValue; label: string }[] = [
  { value: "all", label: "All" },
  { value: "rework", label: "Rework" },
  { value: "awaiting-review", label: "Awaiting Review" },
  { value: "unverified", label: "Unverified" },
  { value: "verified", label: "Verified" },
];

function matchesStatusFilter(ins: Inspection, f: StatusFilterValue) {
  if (f === "all") return true;
  if (f === "unverified") return ins.status !== "verified";
  return ins.status === f;
}

const ALL_TYPES: InspectionType[] = ["Client Sample", "Production Sample", "Supplier Sample"];

// Multi-select type filter — icon-only trigger, checklist popover.
function TypeFilterDropdown({ selected, onChange }: { selected: InspectionType[]; onChange: (types: InspectionType[]) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  function toggle(t: InspectionType) {
    onChange(selected.includes(t) ? selected.filter(x => x !== t) : [...selected, t]);
  }

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(v => !v)} title="Filter by type"
        className={`flex items-center justify-center p-2.5 rounded-xl border transition-colors ${selected.length > 0 ? "bg-[#D99E02]/10 border-[#D99E02]/30 text-[#D99E02]" : "bg-[#1a1d26] border-[#2a2d35] text-[#9ca3af] hover:text-white"}`}>
        <SlidersHorizontal size={15} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-56 bg-[#1a1d26] border border-[#2a2d35] rounded-xl shadow-2xl overflow-hidden z-10 py-1.5">
          <button onClick={() => onChange([])}
            className={`w-full flex items-center justify-between px-3.5 py-2 text-[13px] transition-colors ${selected.length === 0 ? "text-[#D99E02] bg-[#D99E02]/5" : "text-[#d1d5db] hover:bg-[#1e2130] hover:text-white"}`}>
            All Types
            {selected.length === 0 && <Check size={13} />}
          </button>
          <div className="my-1 border-t border-[#2a2d35]" />
          {ALL_TYPES.map(t => (
            <button key={t} onClick={() => toggle(t)}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[13px] text-[#d1d5db] hover:bg-[#1e2130] hover:text-white transition-colors">
              <span className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${selected.includes(t) ? "bg-[#D99E02] border-[#D99E02]" : "border-[#3a3d45]"}`}>
                {selected.includes(t) && <Check size={11} className="text-[#0f1117]" />}
              </span>
              {t}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function AllInspectionsTab({ inspections, setInspections, onCreateClick, navigate }: {
  inspections: Inspection[];
  setInspections: React.Dispatch<React.SetStateAction<Inspection[]>>;
  onCreateClick: () => void;
  navigate: ReturnType<typeof useNavigate>;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("all");
  const [typeFilters, setTypeFilters] = useState<InspectionType[]>([]);

  const filtered = sortByLastUpdated(inspections.filter(ins => {
    const matchSearch = !search || ins.title.toLowerCase().includes(search.toLowerCase()) ||
      ins.assemblyName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = matchesStatusFilter(ins, statusFilter);
    const matchType = typeFilters.length === 0 || typeFilters.includes(ins.type);
    return matchSearch && matchStatus && matchType;
  }));

  return (
    <div>
      {/* Status filter (left) + Type filter icon + Search (right) — single row, no divider */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-4 overflow-x-auto">
          {STATUS_FILTERS.map(f => {
            const count = inspections.filter(i => matchesStatusFilter(i, f.value)).length;
            return (
              <button key={f.value} onClick={() => setStatusFilter(f.value)}
                className={`inline-flex items-center gap-1.5 h-9 border-b-2 px-0.5 text-[13px] font-semibold transition-colors whitespace-nowrap ${statusFilter === f.value ? "border-[#D99E02] text-[#D99E02]" : "border-transparent text-[#6b7280] hover:text-white"}`}>
                {f.label}
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${statusFilter === f.value ? "bg-[#D99E02]/10 text-[#D99E02]" : "bg-[#2a2d35] text-[#6b7280]"}`}>{count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <TypeFilterDropdown selected={typeFilters} onChange={setTypeFilters} />

          <div className="relative w-64">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7280]" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search inspections…"
              className="w-full bg-[#1a1d26] border border-[#2a2d35] rounded-xl pl-9 pr-3 py-2 text-[13px] text-white placeholder-[#4b5563] focus:outline-none focus:border-[#D99E02]/50 transition-colors" />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#1a1d26] border border-[#2a2d35] flex items-center justify-center mb-4"><ClipboardList size={24} className="text-[#3a3d45]" /></div>
          <p className="text-[#9ca3af] text-[14px] font-medium mb-1">No inspections found</p>
          <p className="text-[#6b7280] text-[12px] mb-5">Try adjusting your filters, or create a new inspection.</p>
          <button onClick={onCreateClick} className="flex items-center gap-2 px-4 py-2.5 bg-[#D99E02] hover:bg-[#E8B422] text-[#0f1117] rounded-xl text-[13px] transition-colors"><Plus size={13} /> Create New Inspection</button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(ins => (
            <InspectionRow key={ins.id} inspection={ins} onClick={() => navigate(`/inspections/${ins.id}`)} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Tab: My Inspections ──────────────────────────────────────────────────────

const MY_REPORTS = INSPECTIONS.filter(i => i.createdBy === CURRENT_USER.name);

type MyInspectionsFilter = StatusFilterValue | "to-review";

function MyInspectionsTab({ navigate }: { navigate: ReturnType<typeof useNavigate> }) {
  const [search, setSearch] = useState("");
  const [reportStatusFilter, setReportStatusFilter] = useState<MyInspectionsFilter>("all");
  const [typeFilters, setTypeFilters] = useState<InspectionType[]>([]);

  const toVerifyIds = new Set(TO_VERIFY_INSPECTIONS.map(i => i.id));
  const combined = [...TO_VERIFY_INSPECTIONS, ...MY_REPORTS.filter(i => !toVerifyIds.has(i.id))];

  const filtered = sortByLastUpdated(combined.filter(ins => {
    const matchSearch = !search || ins.title.toLowerCase().includes(search.toLowerCase()) ||
      ins.assemblyName.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilters.length === 0 || typeFilters.includes(ins.type);
    const matchStatus = reportStatusFilter === "to-review"
      ? toVerifyIds.has(ins.id)
      : matchesStatusFilter(ins, reportStatusFilter);
    return matchSearch && matchType && matchStatus;
  }));

  // Anything sitting in review is pinned above the list regardless of recency.
  const needsAttention = (ins: Inspection) => toVerifyIds.has(ins.id) || ins.status === "awaiting-review";
  const pinned = filtered.filter(needsAttention);
  const rest = filtered.filter(ins => !needsAttention(ins));

  return (
    <div>
      {/* Status filter + To Review (left) + Type filter icon + Search (right) — single row, no divider */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-4 overflow-x-auto">
          {STATUS_FILTERS.filter(f => f.value === "all").map(f => (
            <button key={f.value} onClick={() => setReportStatusFilter(f.value)}
              className={`inline-flex items-center gap-1.5 h-9 border-b-2 px-0.5 text-[13px] font-semibold transition-colors whitespace-nowrap ${reportStatusFilter === f.value ? "border-[#D99E02] text-[#D99E02]" : "border-transparent text-[#6b7280] hover:text-white"}`}>
              {f.label}
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${reportStatusFilter === f.value ? "bg-[#D99E02]/10 text-[#D99E02]" : "bg-[#2a2d35] text-[#6b7280]"}`}>{combined.length}</span>
            </button>
          ))}
          {TO_VERIFY_INSPECTIONS.length > 0 && (
            <button onClick={() => setReportStatusFilter("to-review")}
              className={`inline-flex items-center gap-1.5 h-9 border-b-2 px-0.5 text-[13px] font-semibold transition-colors whitespace-nowrap ${reportStatusFilter === "to-review" ? "border-[#D99E02] text-[#D99E02]" : "border-transparent text-[#6b7280] hover:text-white"}`}>
              Pending Review
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${reportStatusFilter === "to-review" ? "bg-[#D99E02]/10 text-[#D99E02]" : "bg-[#2a2d35] text-[#6b7280]"}`}>{TO_VERIFY_INSPECTIONS.length}</span>
            </button>
          )}
          {STATUS_FILTERS.filter(f => f.value !== "all").map(f => {
            const count = combined.filter(i => matchesStatusFilter(i, f.value)).length;
            if (count === 0) return null;
            return (
              <button key={f.value} onClick={() => setReportStatusFilter(f.value)}
                className={`inline-flex items-center gap-1.5 h-9 border-b-2 px-0.5 text-[13px] font-semibold transition-colors whitespace-nowrap ${reportStatusFilter === f.value ? "border-[#D99E02] text-[#D99E02]" : "border-transparent text-[#6b7280] hover:text-white"}`}>
                {f.label}
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${reportStatusFilter === f.value ? "bg-[#D99E02]/10 text-[#D99E02]" : "bg-[#2a2d35] text-[#6b7280]"}`}>{count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <TypeFilterDropdown selected={typeFilters} onChange={setTypeFilters} />

          <div className="relative w-64">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7280]" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search inspections…"
              className="w-full bg-[#1a1d26] border border-[#2a2d35] rounded-xl pl-9 pr-3 py-2 text-[13px] text-white placeholder-[#4b5563] focus:outline-none focus:border-[#D99E02]/50 transition-colors" />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-center">
          <ClipboardList size={24} className="text-[#3a3d45] mb-3" />
          <p className="text-[#9ca3af] text-[14px]">{combined.length === 0 ? "No inspections yet" : "No inspections match your search or filter"}</p>
        </div>
      ) : (
        <>
          {pinned.length > 0 && (
            <div className="mb-5">
              <p className="text-[#6b7280] text-[11px] font-semibold uppercase tracking-wider mb-2">
                In Review <span className="text-[#4b5563] normal-case font-normal">({pinned.length})</span>
              </p>
              <div className="space-y-3">
                {pinned.map(ins => {
                  const needsReview = toVerifyIds.has(ins.id);
                  return (
                    <InspectionRow key={ins.id} inspection={ins}
                      onClick={() => navigate(needsReview ? `/inspections/${ins.id}/review` : `/inspections/${ins.id}`)}
                      showReviewBadge={needsReview} />
                  );
                })}
              </div>
              {rest.length > 0 && <div className="border-t border-[#2a2d35] mt-5" />}
            </div>
          )}

          <div className="space-y-3">
            {rest.map(ins => (
              <InspectionRow key={ins.id} inspection={ins}
                onClick={() => navigate(`/inspections/${ins.id}`)} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Tab: Quality Requirements ────────────────────────────────────────────────

interface ParamModalProps {
  existing?: QualityRequirement["parameters"][0];
  onClose: () => void;
  onSave: (p: QualityRequirement["parameters"][0]) => void;
}

function ParamModal({ existing, onClose, onSave }: ParamModalProps) {
  const [name, setName] = useState(existing?.name ?? "");
  const [type, setType] = useState<InspectionPointType>(existing?.type ?? "Dimension");
  const [min, setMin] = useState(String(existing?.min ?? ""));
  const [max, setMax] = useState(String(existing?.max ?? ""));
  const [instrument, setInstrument] = useState(existing?.instrument ?? "");
  const [err, setErr] = useState("");

  function handleSave() {
    if (!name.trim()) { setErr("Name is required"); return; }
    onSave({
      id: existing?.id ?? `qp${Date.now()}`,
      name, type,
      ...(type === "Dimension" ? { min: Number(min), max: Number(max) } : {}),
      ...(type !== "Test/Reports" ? { instrument } : {}),
    });
  }

  const inp = "w-full bg-[#0f1117] border border-[#2a2d35] rounded-lg px-3 py-2 text-[13px] text-white placeholder-[#4b5563] focus:outline-none focus:border-[#D99E02] transition-colors";

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[#1a1d26] border border-[#2a2d35] rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#2a2d35]">
          <h2 className="text-white text-[14px] font-semibold">{existing ? "Edit" : "Add"} Parameter</h2>
          <button onClick={onClose} className="text-[#6b7280] hover:text-white p-1 rounded-lg hover:bg-[#2a2d35] transition-colors"><X size={15} /></button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-[#9ca3af] text-[12px] mb-1.5">Name <span className="text-red-400">*</span></label>
            <input className={inp} placeholder="e.g. Bore Diameter" value={name} onChange={e => { setName(e.target.value); setErr(""); }} />
            {err && <p className="text-red-400 text-[11px] mt-1 flex items-center gap-1"><AlertCircle size={10} />{err}</p>}
          </div>
          <div>
            <label className="block text-[#9ca3af] text-[12px] mb-1.5">Type</label>
            <div className="flex gap-2">
              {(["Dimension", "Visual", "Test/Reports"] as InspectionPointType[]).map(t => (
                <button key={t} onClick={() => setType(t)}
                  className={`flex-1 py-2 rounded-lg text-[11px] border transition-colors ${type === t ? "bg-[#D99E02]/15 border-[#D99E02]/40 text-[#D99E02]" : "bg-[#13161e] border-[#2a2d35] text-[#6b7280] hover:border-[#3a3d45]"}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          {type !== "Test/Reports" && (
            <div>
              <label className="block text-[#9ca3af] text-[12px] mb-1.5">Instrument</label>
              <input className={inp} placeholder="e.g. Vernier Caliper" value={instrument} onChange={e => setInstrument(e.target.value)} />
            </div>
          )}
          {type === "Dimension" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#9ca3af] text-[12px] mb-1.5">Min</label>
                <input type="number" className={inp} placeholder="0.00" value={min} onChange={e => setMin(e.target.value)} />
              </div>
              <div>
                <label className="block text-[#9ca3af] text-[12px] mb-1.5">Max</label>
                <input type="number" className={inp} placeholder="0.00" value={max} onChange={e => setMax(e.target.value)} />
              </div>
            </div>
          )}
        </div>
        <div className="px-6 py-4 border-t border-[#2a2d35] flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-[#2a2d35] text-[#9ca3af] hover:text-white text-[13px] transition-colors">Cancel</button>
          <button onClick={handleSave} className="px-5 py-2 rounded-lg bg-[#D99E02] hover:bg-[#E8B422] text-[#0f1117] text-[13px] transition-colors">Save</button>
        </div>
      </div>
    </div>
  );
}

function RequirementCard({ req, onUpdate, onStartInspection }: { req: QualityRequirement; onUpdate: (u: QualityRequirement) => void; onStartInspection: (assemblyName: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [templateCreated, setTemplateCreated] = useState(req.templateCreated);
  const [showParamModal, setShowParamModal] = useState(false);
  const [editParam, setEditParam] = useState<QualityRequirement["parameters"][0] | null>(null);

  function handleSaveParam(p: QualityRequirement["parameters"][0]) {
    const existing = req.parameters.find(x => x.id === p.id);
    const updated = existing ? req.parameters.map(x => x.id === p.id ? p : x) : [...req.parameters, p];
    onUpdate({ ...req, parameters: updated });
    setShowParamModal(false); setEditParam(null);
  }

  const typeBadge = (t: InspectionPointType) =>
    t === "Dimension" ? "bg-[#D99E02]/10 border-[#D99E02]/20 text-[#D99E02]" :
    t === "Visual" ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-400" :
    "bg-amber-500/10 border-amber-500/20 text-amber-400";

  return (
    <>
      <div className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl overflow-hidden">
        <div className="flex items-center gap-4 px-5 py-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <h3 className="text-white text-[14px] font-medium">{req.assemblyName}</h3>
              <span className={`px-2 py-0.5 rounded-full text-[10px] border ${templateCreated ? "bg-green-500/10 border-green-500/20 text-green-400" : "bg-[#2a2d35] border-[#3a3d45] text-[#6b7280]"}`}>
                {templateCreated ? "Template Created" : "No Template"}
              </span>
            </div>
            <p className="text-[#6b7280] text-[11px]">{req.parameters.length} parameters · Last synced {formatDateTime(req.lastSynced)}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => onStartInspection(req.assemblyName)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#D99E02]/10 border border-[#D99E02]/20 text-[#D99E02] hover:bg-[#D99E02]/20 rounded-lg text-[12px] transition-colors">
              <Plus size={12} /> Start Inspection
            </button>
            <button onClick={() => setExpanded(e => !e)}
              className="p-2 rounded-lg bg-[#13161e] border border-[#2a2d35] text-[#6b7280] hover:text-white transition-colors">
              <ChevronRight size={14} className={`transition-transform ${expanded ? "rotate-90" : ""}`} />
            </button>
          </div>
        </div>

        {expanded && (
          <div className="border-t border-[#2a2d35]">
            <div className="px-5 py-4 space-y-2">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider">Parameters</p>
                <button onClick={() => { setEditParam(null); setShowParamModal(true); }}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-[#D99E02]/10 border border-[#D99E02]/20 text-[#D99E02] hover:bg-[#D99E02]/20 rounded-lg text-[12px] transition-colors">
                  <Plus size={11} /> Add
                </button>
              </div>
              {req.parameters.length === 0 ? (
                <p className="text-[#6b7280] text-[13px] py-4 text-center">No parameters defined yet.</p>
              ) : req.parameters.map(p => (
                <div key={p.id} className="flex items-center gap-3 px-3 py-2.5 bg-[#13161e] border border-[#2a2d35] rounded-xl">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-[#d1d5db] text-[13px]">{p.name}</p>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] border ${typeBadge(p.type)}`}>{p.type}</span>
                    </div>
                    <p className="text-[#6b7280] text-[11px]">
                      {p.type === "Dimension" && p.min !== undefined && `Min: ${p.min} · Max: ${p.max} · `}
                      {p.instrument && `Instrument: ${p.instrument}`}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => { setEditParam(p); setShowParamModal(true); }}
                      className="p-1.5 rounded-lg text-[#6b7280] hover:text-white hover:bg-[#2a2d35] transition-colors"><Edit3 size={12} /></button>
                    <button onClick={() => onUpdate({ ...req, parameters: req.parameters.filter(x => x.id !== p.id) })}
                      className="p-1.5 rounded-lg text-[#6b7280] hover:text-red-400 hover:bg-red-500/10 transition-colors"><Trash2 size={12} /></button>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-[#2a2d35] px-5 py-4">
              <div className="flex items-center gap-4 p-3 bg-[#13161e] border border-[#2a2d35] rounded-xl">
                <div className="w-8 h-8 rounded-xl bg-[#D99E02]/10 border border-[#D99E02]/20 flex items-center justify-center shrink-0"><Link2 size={14} className="text-[#D99E02]" /></div>
                <div className="flex-1">
                  <p className="text-white text-[13px] font-medium">Checkin Integration</p>
                  <p className="text-[#6b7280] text-[11px]">Pulls data from upstream system and notifies on sync.</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 text-[11px] text-green-400"><span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> Connected</span>
                  <button className="flex items-center gap-1 px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg text-[11px] hover:bg-amber-500/20 transition-colors"><Bell size={10} /> Notify</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {showParamModal && (
        <ParamModal existing={editParam ?? undefined}
          onClose={() => { setShowParamModal(false); setEditParam(null); }}
          onSave={handleSaveParam} />
      )}
    </>
  );
}

function QualityRequirementsTab({ onStartInspection }: { onStartInspection: (assemblyName: string) => void }) {
  const [requirements, setRequirements] = useState(QUALITY_REQUIREMENTS);

  return (
    <div>
      <div className="space-y-4">
        {requirements.map(req => (
          <RequirementCard key={req.id} req={req} onUpdate={u => setRequirements(prev => prev.map(r => r.id === u.id ? u : r))}
            onStartInspection={onStartInspection} />
        ))}
      </div>
    </div>
  );
}

// ─── Main Combined Page ───────────────────────────────────────────────────────

type MainTab = "all" | "mine" | "quality";

const TABS: { key: MainTab; label: string; icon: typeof ClipboardList }[] = [
  { key: "mine",    label: "My Inspections",       icon: User },
  { key: "all",     label: "All Inspections",     icon: ClipboardList },
  { key: "quality", label: "Quality Requirements", icon: ShieldCheck },
];

export function Inspections() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawTab = searchParams.get("tab") as MainTab | null;
  const activeTab: MainTab = rawTab && ["all", "mine", "quality"].includes(rawTab) ? rawTab : "all";

  function setTab(tab: MainTab) {
    setSearchParams({ tab });
  }

  const [inspections, setInspections] = useState(INSPECTIONS);
  const [showCreate, setShowCreate] = useState(false);
  const [createPrefillAssembly, setCreatePrefillAssembly] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  function showToastMsg(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  function handleCreated(ins: Inspection) {
    setInspections(prev => [ins, ...prev]);
    const startedFromRequirement = createPrefillAssembly !== null;
    setShowCreate(false);
    setCreatePrefillAssembly(null);
    showToastMsg("Inspection created.");
    if (startedFromRequirement) {
      setTab("mine");
    } else {
      navigate(`/inspections/${ins.id}`);
    }
  }

  function handleStartInspectionFromRequirement(assemblyName: string) {
    setCreatePrefillAssembly(assemblyName);
    setShowCreate(true);
  }

  const toVerifyCount = TO_VERIFY_INSPECTIONS.length;

  return (
    <div className="min-h-full bg-[#13161e] p-6">
      {/* Toast */}
      {toast && (
        <div className="fixed top-5 right-5 z-[300] flex items-center gap-2 px-4 py-3 bg-green-500/15 border border-green-500/30 rounded-xl text-green-400 text-[13px] shadow-xl">
          <Check size={13} /> {toast}
        </div>
      )}

      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-white text-[22px] font-semibold">Inspections</h1>
          <p className="text-[#6b7280] text-[13px] mt-0.5">
            {inspections.length} total · {inspections.filter(i => i.status === "verified").length} verified
          </p>
        </div>
        {(activeTab === "all" || activeTab === "mine") && (
          <button onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#D99E02] hover:bg-[#E8B422] text-[#0f1117] rounded-xl text-[13px] transition-colors">
            <Plus size={14} /> Create New
          </button>
        )}
      </div>

      {/* Tab toggle */}
      <div className="flex items-center gap-4 border-b border-[#2a2d35] mb-6">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`inline-flex items-center gap-2 h-9 border-b-2 px-0.5 text-[13px] font-semibold transition-colors whitespace-nowrap ${activeTab === key ? "border-[#D99E02] text-[#D99E02]" : "border-transparent text-[#6b7280] hover:text-white"}`}>
            <Icon size={14} />
            {label}
            {key === "mine" && toVerifyCount > 0 && (
              <span className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${activeTab === key ? "bg-[#D99E02]/10 text-[#D99E02]" : "bg-[#2a2d35] text-[#6b7280]"}`}>
                {toVerifyCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "all" && (
        <AllInspectionsTab
          inspections={inspections}
          setInspections={setInspections}
          onCreateClick={() => setShowCreate(true)}
          navigate={navigate}
        />
      )}
      {activeTab === "mine" && <MyInspectionsTab navigate={navigate} />}
      {activeTab === "quality" && <QualityRequirementsTab onStartInspection={handleStartInspectionFromRequirement} />}

      {showCreate && (
        <CreateInspectionModal
          onClose={() => { setShowCreate(false); setCreatePrefillAssembly(null); }}
          onCreated={handleCreated}
          initialAssemblyName={createPrefillAssembly ?? undefined}
        />
      )}
    </div>
  );
}
