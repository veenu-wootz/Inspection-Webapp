import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router";
import {
  ArrowLeft, Trash2, Copy, FileText, Plus, Send, MoreVertical,
  ChevronRight, X, Upload, AlertCircle, Check,
  Camera, Ruler, Eye, FlaskConical, MessageSquare,
} from "lucide-react";
import {
  INSPECTIONS, REVIEWERS, statusColor, pointStatusColor, formatDateTime, SAMPLE_DRAWING_URL,
  type Inspection, type InspectionPoint, type DimensionPoint,
  type VisualPoint, type TestReportPoint, type PointStatus,
  type InspectionPointType,
} from "../data/inspectionData";

// ─── Add Inspection Points Modal (Screen 5) ───────────────────────────────────

interface AddPointModalProps {
  /** When present the modal opens pre-filled and saves back onto this point. */
  existing?: InspectionPoint;
  onClose: () => void;
  onAdd: (point: InspectionPoint) => void;
}

export function AddInspectionPointModal({ existing, onClose, onAdd }: AddPointModalProps) {
  const isEdit = !!existing;
  const dim = existing?.type === "Dimension" ? existing : undefined;

  const [pointType, setPointType] = useState<InspectionPointType>(existing?.type ?? "Dimension");
  const [paramName, setParamName] = useState(existing?.parameterName ?? "");
  const [instrument, setInstrument] = useState(
    existing && "instrument" in existing ? existing.instrument : ""
  );
  const [minReq, setMinReq] = useState(dim ? String(dim.minRequired) : "");
  const [maxReq, setMaxReq] = useState(dim ? String(dim.maxRequired) : "");
  const [observations, setObservations] = useState<string[]>(
    Array.from({ length: 10 }, (_, i) => {
      const o = dim?.observations[i];
      return o === undefined || o === null ? "" : String(o);
    })
  );
  // Open expanded when the point already carries readings beyond sample 5.
  const [showAllSamples, setShowAllSamples] = useState(
    !!dim?.observations.slice(5).some(o => o !== null && o !== undefined)
  );
  const [status, setStatus] = useState<PointStatus>(existing?.status ?? "Doubt");
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [nrReason, setNrReason] = useState(
    existing?.type === "Test/Reports" ? existing.nrReason ?? "" : ""
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const e: Record<string, string> = {};
    if (!paramName.trim()) e.paramName = "Required";
    if (pointType === "Dimension") {
      if (!minReq) e.minReq = "Required";
      if (!maxReq) e.maxReq = "Required";
    }
    if (status === "N/R" && !nrReason.trim()) e.nrReason = "Required when status is N/R";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleAdd() {
    if (!validate()) return;
    const id = existing?.id ?? `p${Date.now()}`;
    if (pointType === "Dimension") {
      onAdd({
        id, type: "Dimension",
        parameterName: paramName, instrument,
        minRequired: Number(minReq), maxRequired: Number(maxReq),
        observations: observations.map(o => o === "" ? null : Number(o)),
        photos: dim?.photos ?? [], status, comment,
      } as DimensionPoint);
    } else if (pointType === "Visual") {
      onAdd({ id, type: "Visual", parameterName: paramName, instrument, photo: "", status, comment } as VisualPoint);
    } else {
      onAdd({ id, type: "Test/Reports", parameterName: paramName, status, nrReason: status === "N/R" ? nrReason : undefined } as TestReportPoint);
    }
  }

  const inp = "w-full bg-[#0f1117] border border-[#2a2d35] rounded-lg px-3 py-2 text-[13px] text-white placeholder-[#4b5563] focus:outline-none focus:border-[#D99E02] transition-colors";
  const STATUSES: PointStatus[] = pointType === "Test/Reports" ? ["Pass", "Doubt", "Fail", "N/R"] : ["Pass", "Doubt", "Fail"];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-xl bg-[#1a1d26] border border-[#2a2d35] rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#2a2d35]">
          <div>
            <h2 className="text-white text-[15px] font-semibold">
              {isEdit ? "Edit Inspection Parameter" : "Add Inspection Parameter"}
            </h2>
            <p className="text-[#6b7280] text-[12px] mt-0.5">
              {isEdit ? "Update this measurement or check point" : "Define a new measurement or check point"}
            </p>
          </div>
          <button onClick={onClose} className="text-[#6b7280] hover:text-white p-1 rounded-lg hover:bg-[#2a2d35] transition-colors"><X size={17} /></button>
        </div>

        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-4">
          {/* Type selector */}
          <div>
            <label className="block text-[#9ca3af] text-[12px] mb-2">Point Type</label>
            <div className="flex gap-2">
              {(["Dimension", "Visual", "Test/Reports"] as InspectionPointType[]).map(t => {
                const Icon = t === "Dimension" ? Ruler : t === "Visual" ? Eye : FlaskConical;
                return (
                  <button key={t} onClick={() => setPointType(t)}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-[12px] border transition-colors ${pointType === t ? "bg-[#D99E02]/15 border-[#D99E02]/40 text-[#D99E02]" : "bg-[#13161e] border-[#2a2d35] text-[#6b7280] hover:border-[#3a3d45]"}`}>
                    <Icon size={13} />{t}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Parameter name */}
          <div>
            <label className="block text-[#9ca3af] text-[12px] mb-1.5">Parameter Name <span className="text-red-400">*</span></label>
            <input className={inp} placeholder="e.g. Bore Diameter" value={paramName} onChange={e => setParamName(e.target.value)} />
            {errors.paramName && <p className="text-red-400 text-[11px] mt-1 flex items-center gap-1"><AlertCircle size={10} />{errors.paramName}</p>}
          </div>

          {/* Instrument (Dimension + Visual) */}
          {pointType !== "Test/Reports" && (
            <div>
              <label className="block text-[#9ca3af] text-[12px] mb-1.5">Instrument</label>
              <input className={inp} placeholder="e.g. Vernier Caliper" value={instrument} onChange={e => setInstrument(e.target.value)} />
            </div>
          )}

          {/* Dimension-specific */}
          {pointType === "Dimension" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#9ca3af] text-[12px] mb-1.5">Min Required <span className="text-red-400">*</span></label>
                  <input type="number" className={inp} placeholder="0.00" value={minReq} onChange={e => setMinReq(e.target.value)} />
                  {errors.minReq && <p className="text-red-400 text-[11px] mt-1">{errors.minReq}</p>}
                </div>
                <div>
                  <label className="block text-[#9ca3af] text-[12px] mb-1.5">Max Required <span className="text-red-400">*</span></label>
                  <input type="number" className={inp} placeholder="0.00" value={maxReq} onChange={e => setMaxReq(e.target.value)} />
                  {errors.maxReq && <p className="text-red-400 text-[11px] mt-1">{errors.maxReq}</p>}
                </div>
              </div>
              <div>
                <label className="block text-[#9ca3af] text-[12px] mb-1.5">
                  Observations (Samples 1–{showAllSamples ? 10 : 5})
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {observations.slice(0, showAllSamples ? 10 : 5).map((obs, i) => (
                    <div key={i}>
                      <p className="text-[#6b7280] text-[10px] mb-1 text-center">S{i + 1}</p>
                      <input type="number" className={`${inp} text-center px-1`} placeholder="—"
                        value={obs} onChange={e => { const n = [...observations]; n[i] = e.target.value; setObservations(n); }} />
                      <button type="button"
                        className="mt-1 w-full flex items-center justify-center gap-1 py-1 bg-[#0f1117] border border-dashed border-[#2a2d35] rounded-md text-[#6b7280] hover:border-[#D99E02]/40 hover:text-[#D99E02] transition-colors text-[10px]">
                        <Camera size={10} /> Attach
                      </button>
                    </div>
                  ))}
                </div>
                {!showAllSamples && (
                  <div className="flex justify-end mt-2">
                    <button type="button" onClick={() => setShowAllSamples(true)}
                      className="flex items-center gap-1 text-[#6b7280] hover:text-[#D99E02] text-[11px] transition-colors">
                      <Plus size={11} /> Add samples 6–10
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Photo upload for Visual */}
          {pointType === "Visual" && (
            <div>
              <label className="block text-[#9ca3af] text-[12px] mb-1.5">Photo</label>
              <button className="w-full flex items-center justify-center gap-2 px-3 py-4 bg-[#0f1117] border border-dashed border-[#2a2d35] rounded-lg text-[#6b7280] hover:border-[#D99E02]/40 hover:text-[#D99E02] transition-colors text-[13px]">
                <Camera size={15} /> Upload photo
              </button>
            </div>
          )}

          {/* Status */}
          <div>
            <label className="block text-[#9ca3af] text-[12px] mb-1.5">Status</label>
            <div className="flex gap-2">
              {STATUSES.map(s => {
                const c = pointStatusColor(s);
                return (
                  <button key={s} onClick={() => setStatus(s)}
                    className={`flex-1 py-2 rounded-lg text-[12px] border transition-colors ${status === s ? `${c.bg} ${c.text} border-current` : "bg-[#13161e] border-[#2a2d35] text-[#6b7280] hover:border-[#3a3d45]"}`}>
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* N/R reason */}
          {status === "N/R" && (
            <div>
              <label className="block text-[#9ca3af] text-[12px] mb-1.5">Reason for N/R <span className="text-red-400">*</span></label>
              <textarea className={`${inp} resize-none`} rows={2} placeholder="Explain why this is not recorded…" value={nrReason} onChange={e => setNrReason(e.target.value)} />
              {errors.nrReason && <p className="text-red-400 text-[11px] mt-1 flex items-center gap-1"><AlertCircle size={10} />{errors.nrReason}</p>}
            </div>
          )}

          {/* Comment */}
          <div>
            <label className="block text-[#9ca3af] text-[12px] mb-1.5">Comment</label>
            <textarea className={`${inp} resize-none`} rows={2} placeholder="Optional notes…" value={comment} onChange={e => setComment(e.target.value)} />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#2a2d35] flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-[#2a2d35] text-[#9ca3af] hover:text-white text-[13px] transition-colors">Cancel</button>
          <button onClick={handleAdd} className="px-5 py-2 rounded-lg bg-[#D99E02] hover:bg-[#E8B422] text-[#0f1117] text-[13px] transition-colors">
            {isEdit ? "Save Changes" : "Add Point"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Send for Review Modal (Screen 6) ─────────────────────────────────────────

interface SendForReviewProps { onClose: () => void; onSend: (reviewerId: string, comment: string) => void; }

function SendForReviewModal({ onClose, onSend }: SendForReviewProps) {
  const [reviewerId, setReviewerId] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  function handleSend() {
    if (!reviewerId) { setError("Please select a reviewer"); return; }
    onSend(reviewerId, comment);
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[#1a1d26] border border-[#2a2d35] rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#2a2d35]">
          <div>
            <h2 className="text-white text-[15px] font-semibold">Send for Review</h2>
            <p className="text-[#6b7280] text-[12px] mt-0.5">Assign this inspection to a reviewer</p>
          </div>
          <button onClick={onClose} className="text-[#6b7280] hover:text-white p-1 rounded-lg hover:bg-[#2a2d35] transition-colors"><X size={17} /></button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-[#9ca3af] text-[12px] mb-1.5">Select Reviewer <span className="text-red-400">*</span></label>
            <select
              className="w-full bg-[#0f1117] border border-[#2a2d35] rounded-lg px-3 py-2 text-[13px] text-white focus:outline-none focus:border-[#D99E02] transition-colors"
              value={reviewerId} onChange={e => { setReviewerId(e.target.value); setError(""); }}>
              <option value="">Choose a reviewer…</option>
              {REVIEWERS.map(r => <option key={r.id} value={r.id}>{r.name} — {r.role}</option>)}
            </select>
            {error && <p className="text-red-400 text-[11px] mt-1 flex items-center gap-1"><AlertCircle size={10} />{error}</p>}
          </div>
          <div>
            <label className="block text-[#9ca3af] text-[12px] mb-1.5">Comment (optional)</label>
            <textarea
              className="w-full bg-[#0f1117] border border-[#2a2d35] rounded-lg px-3 py-2 text-[13px] text-white placeholder-[#4b5563] focus:outline-none focus:border-[#D99E02] transition-colors resize-none"
              rows={3} placeholder="Add a note for the reviewer…" value={comment} onChange={e => setComment(e.target.value)} />
          </div>
        </div>
        <div className="px-6 py-4 border-t border-[#2a2d35] flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-[#2a2d35] text-[#9ca3af] hover:text-white text-[13px] transition-colors">Cancel</button>
          <button onClick={handleSend} className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[#D99E02] hover:bg-[#E8B422] text-[#0f1117] text-[13px] transition-colors">
            <Send size={13} /> Send for Review
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Inspection Point Row ─────────────────────────────────────────────────────

function PointRow({ point, onClick }: { point: InspectionPoint; onClick: () => void }) {
  const pc = pointStatusColor(point.status);

  return (
    <button onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-3 border border-[#2a2d35] rounded-xl hover:border-[#3a3d45] hover:bg-[#1e2130] transition-colors text-left">
      <div className="flex-1 min-w-0">
        <p className="text-white text-[13px] font-medium">{point.parameterName}</p>
        <p className="text-[#6b7280] text-[11px]">{point.type}</p>
      </div>
      <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] border ${pc.bg} ${pc.text}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${pc.dot}`} />{point.status}
      </span>
      <ChevronRight size={14} className="text-[#6b7280]" />
    </button>
  );
}

// ─── Main InspectionDetail Page ───────────────────────────────────────────────

export function InspectionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [inspections, setInspections] = useState(INSPECTIONS);
  const [showAddPoint, setShowAddPoint] = useState(false);
  const [showSendReview, setShowSendReview] = useState(false);
  const [showActionsMenu, setShowActionsMenu] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [pointStatusFilter, setPointStatusFilter] = useState<PointStatus | "all">("all");
  const actionsMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showActionsMenu) return;
    function handleClickOutside(e: MouseEvent) {
      if (actionsMenuRef.current && !actionsMenuRef.current.contains(e.target as Node)) {
        setShowActionsMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showActionsMenu]);

  const inspection = inspections.find(i => i.id === id);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  if (!inspection) {
    return (
      <div className="min-h-full bg-[#13161e] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#9ca3af] text-[15px] mb-4">Inspection not found</p>
          <button onClick={() => navigate("/inspections")} className="px-4 py-2 bg-[#D99E02] text-[#0f1117] rounded-xl text-[13px]">Back to All Inspections</button>
        </div>
      </div>
    );
  }

  const sc = statusColor(inspection.status);
  const isReadOnly = inspection.status === "awaiting-review" || inspection.status === "verified";

  function handleAddPoint(point: InspectionPoint) {
    setInspections(prev => prev.map(ins =>
      ins.id === id ? { ...ins, points: [...ins.points, point] } : ins
    ));
    setShowAddPoint(false);
    showToast("Inspection point added.");
  }

  function handleSendReview(reviewerId: string, comment: string) {
    const reviewer = REVIEWERS.find(r => r.id === reviewerId);
    setInspections(prev => prev.map(ins =>
      ins.id === id ? { ...ins, status: "awaiting-review", reviewerId, reviewerName: reviewer?.name } : ins
    ));
    setShowSendReview(false);
    showToast(`Sent for review to ${reviewer?.name}.`);
  }

  const filteredPoints = inspection.points.filter(
    p => pointStatusFilter === "all" || p.status === pointStatusFilter
  );
  const byType = {
    Dimension: filteredPoints.filter(p => p.type === "Dimension") as DimensionPoint[],
    Visual: filteredPoints.filter(p => p.type === "Visual") as VisualPoint[],
    "Test/Reports": filteredPoints.filter(p => p.type === "Test/Reports") as TestReportPoint[],
  };

  return (
    <div className="min-h-full bg-[#13161e] p-6">
      {/* Toast */}
      {toast && (
        <div className="fixed top-5 right-5 z-[300] flex items-center gap-2 px-4 py-3 bg-green-500/15 border border-green-500/30 rounded-xl text-green-400 text-[13px] shadow-xl">
          <Check size={14} /> {toast}
        </div>
      )}

      {/* Breadcrumb + back */}
      <div className="flex items-center gap-2 text-[13px] text-[#6b7280] mb-5">
        <Link to="/inspections" className="hover:text-white transition-colors">All Inspections</Link>
        <span>/</span>
        <span className="text-[#9ca3af]">{inspection.id}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex items-start gap-4">
          <button onClick={() => navigate("/inspections")} className="mt-1 p-2 rounded-xl bg-[#1a1d26] border border-[#2a2d35] text-[#6b7280] hover:text-white transition-colors">
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-white text-[20px] font-semibold">{inspection.title}</h1>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-[#6b7280] text-[13px]">{inspection.id} · {inspection.assemblyName}</p>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-medium border ${sc.bg} ${sc.text} ${sc.border}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${sc.text.replace("text-","bg-")}`} />
                {sc.label}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isReadOnly && (
            <>
              <button onClick={() => setShowSendReview(true)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#1a1d26] border border-[#2a2d35] text-[#9ca3af] hover:text-white hover:border-[#3a3d45] text-[13px] transition-colors">
                <Send size={14} /> Send for Review
              </button>
              <button
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#1a1d26] border border-[#2a2d35] text-[#9ca3af] hover:text-white hover:border-[#3a3d45] text-[13px] transition-colors">
                <Copy size={14} /> Duplicate Inspection
              </button>
            </>
          )}
          <div className="relative" ref={actionsMenuRef}>
            <button onClick={() => setShowActionsMenu(v => !v)}
              className="p-2 rounded-xl bg-[#1a1d26] border border-[#2a2d35] text-[#6b7280] hover:text-white transition-colors">
              <MoreVertical size={16} />
            </button>
            {showActionsMenu && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-[#1a1d26] border border-[#2a2d35] rounded-xl shadow-2xl overflow-hidden z-10 py-1.5">
                {!isReadOnly && (
                  <button onClick={() => { setShowAddPoint(true); setShowActionsMenu(false); }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 text-[13px] text-[#d1d5db] hover:bg-[#1e2130] hover:text-white transition-colors">
                    <Plus size={15} className="text-[#D99E02]" /> Add Inspection Points
                  </button>
                )}
                <button onClick={() => { navigate(`/inspections/${inspection.id}/report`); setShowActionsMenu(false); }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 text-[13px] text-[#d1d5db] hover:bg-[#1e2130] hover:text-white transition-colors">
                  <FileText size={15} className="text-[#9ca3af]" /> Export Report
                </button>
                {!isReadOnly && (
                  <>
                    <div className="my-1.5 border-t border-[#2a2d35]" />
                    <button onClick={() => setShowActionsMenu(false)}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 text-[13px] text-red-400 hover:bg-red-500/10 transition-colors">
                      <Trash2 size={15} /> Delete Inspection
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviewer comment banner */}
      {inspection.reviewerComment && (
        <div className={`flex items-start gap-3 px-4 py-3 rounded-xl border mb-5 ${inspection.reviewOutcome === "rework" ? "bg-red-500/5 border-red-500/20" : "bg-green-500/5 border-green-500/20"}`}>
          <MessageSquare size={15} className={inspection.reviewOutcome === "rework" ? "text-red-400 mt-0.5" : "text-green-400 mt-0.5"} />
          <div>
            <p className={`text-[12px] font-semibold mb-0.5 ${inspection.reviewOutcome === "rework" ? "text-red-400" : "text-green-400"}`}>
              Reviewer's Comment · {inspection.reviewerName}
            </p>
            <p className="text-[#d1d5db] text-[13px]">{inspection.reviewerComment}</p>
          </div>
        </div>
      )}

      {/* Left: compact meta data + Drawing / Right: Summary + Inspected Points */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Left */}
        <div className="xl:col-span-2 space-y-6">
          {/* Compact meta data card */}
          <div className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl p-4">
            <h3 className="text-[#9ca3af] text-[10px] font-semibold uppercase tracking-wider mb-3">Inspection Details</h3>
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-2.5">
              {[
                { label: "Assembly", value: inspection.assemblyName },
                { label: "Part Number", value: inspection.partNumber || "—" },
                { label: "Type", value: inspection.type },
                { label: "Vendor", value: inspection.vendorName },
                { label: "Customer", value: inspection.customerName || "—" },
                { label: "Qty / Samples", value: `${inspection.qty} / ${inspection.totalSamples}` },
                { label: "Item Code", value: inspection.itemCode },
                { label: "RM Grade", value: inspection.rmGrade },
                { label: "Heat No.", value: inspection.heatNo },
                { label: "Created By", value: inspection.createdBy },
                { label: "Created At", value: formatDateTime(inspection.createdAt) },
                { label: "Reviewer", value: inspection.reviewerName || "—" },
              ].map(({ label, value }) => (
                <div key={label} className="min-w-0">
                  <p className="text-[#6b7280] text-[10px] mb-0.5">{label}</p>
                  <p className="text-[#d1d5db] text-[12px] truncate">{value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Drawing viewer */}
          <div>
            <div className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl overflow-hidden">
              <div className="h-[560px] overflow-y-auto bg-[#0f1117]">
                <iframe src={SAMPLE_DRAWING_URL} title="Part drawing" className="w-full h-full border-0" />
              </div>
              <div className="flex items-center justify-between px-4 py-2.5 border-t border-[#2a2d35]">
                <span className="text-[#6b7280] text-[12px] truncate">part-drawing-{inspection.partNumber || inspection.id}.pdf</span>
                <a href={SAMPLE_DRAWING_URL} target="_blank" rel="noreferrer"
                  className="shrink-0 text-[#D99E02] text-[12px] hover:text-[#E8B422] transition-colors">Open in new tab</a>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Summary + Inspected Points */}
        <div className="space-y-6">
          {/* Summary */}
          <div className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl p-4">
            <h3 className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-3">
              Summary <span className="normal-case text-[#6b7280]">({inspection.points.length})</span>
            </h3>
            <div className="grid grid-cols-4 gap-2">
              {(["Pass", "Doubt", "Fail", "N/R"] as PointStatus[]).map(s => {
                const count = inspection.points.filter(p => p.status === s).length;
                const pc = pointStatusColor(s);
                // Label over count, centred. The count carries the status colour
                // that the dot used to.
                return (
                  <div key={s} className="text-center">
                    <p className="text-[#9ca3af] text-[12px]">{s}</p>
                    <p className={`text-[13px] font-semibold mt-0.5 ${pc.text}`}>{count}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Inspected Points */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white text-[15px] font-semibold">Inspection Parameters <span className="text-[#6b7280] text-[13px] font-normal">({inspection.points.length})</span></h3>
              {!isReadOnly && (
                <button onClick={() => setShowAddPoint(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#D99E02] hover:bg-[#E8B422] text-[#0f1117] rounded-lg text-[12px] transition-colors">
                  <Plus size={13} /> Add
                </button>
              )}
            </div>

            {inspection.points.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 bg-[#1a1d26] border border-[#2a2d35] rounded-2xl text-center">
                <div className="w-12 h-12 rounded-xl bg-[#2a2d35] flex items-center justify-center mb-3"><Plus size={20} className="text-[#3a3d45]" /></div>
                <p className="text-[#9ca3af] text-[14px] mb-1">No inspection points yet</p>
                <p className="text-[#6b7280] text-[12px] mb-4">Add dimension, visual, or test points to this inspection.</p>
                {!isReadOnly && (
                  <button onClick={() => setShowAddPoint(true)} className="flex items-center gap-2 px-4 py-2 bg-[#D99E02] hover:bg-[#E8B422] text-[#0f1117] rounded-xl text-[13px] transition-colors">
                    <Plus size={14} /> Add Inspection Point
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Status filter — underline tabs (replaces the summary card) */}
                <div className="flex items-center gap-4 border-b border-[#2a2d35] mb-4 overflow-x-auto">
                  {(["all", "Pass", "Doubt", "Fail", "N/R"] as const).map(s => {
                    const count = s === "all" ? inspection.points.length : inspection.points.filter(p => p.status === s).length;
                    const active = pointStatusFilter === s;
                    return (
                      <button key={s} onClick={() => setPointStatusFilter(s)}
                        className={`inline-flex items-center gap-1.5 h-9 border-b-2 px-0.5 text-[13px] font-semibold transition-colors whitespace-nowrap ${active ? "border-[#D99E02] text-[#D99E02]" : "border-transparent text-[#6b7280] hover:text-white"}`}>
                        {s === "all" ? "All" : s}
                        <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${active ? "bg-[#D99E02]/10 text-[#D99E02]" : "bg-[#2a2d35] text-[#6b7280]"}`}>{count}</span>
                      </button>
                    );
                  })}
                </div>

                {filteredPoints.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 bg-[#1a1d26] border border-[#2a2d35] rounded-2xl text-center">
                    <p className="text-[#9ca3af] text-[13px]">No points match this filter</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {Object.entries(byType).filter(([, points]) => points.length > 0).map(([type, points]) => (
                      <div key={type}>
                        <p className="text-[#6b7280] text-[11px] font-semibold uppercase tracking-wider mb-2">{type} ({points.length})</p>
                        <div className="space-y-2">
                          {points.map(p => (
                            <PointRow key={p.id} point={p} onClick={() => navigate(`/inspections/${inspection.id}/points/${p.id}`)} />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {showAddPoint && <AddInspectionPointModal onClose={() => setShowAddPoint(false)} onAdd={handleAddPoint} />}
      {showSendReview && <SendForReviewModal onClose={() => setShowSendReview(false)} onSend={handleSendReview} />}
    </div>
  );
}
