import { useState } from "react";
import { useNavigate } from "react-router";
import { Plus, Search, ClipboardList, ChevronRight, Calendar, CircleCheck, CircleHelp } from "lucide-react";
import {
  INSPECTIONS, TO_VERIFY_INSPECTIONS, CURRENT_USER, cardStatusColor, stageTag,
  inspectionThumbnail, lastUpdatedAt, sortByLastUpdated, formatDateTime, type Inspection,
} from "../data/inspectionData";
import { CreateInspectionModal } from "./Inspections";

// My own inspections (created by current user)
const INITIAL_MY_REPORTS = INSPECTIONS.filter(i => i.createdBy === CURRENT_USER.name);

function InspectionRow({ inspection, onClick, showReviewBadge }: { inspection: Inspection; onClick: () => void; showReviewBadge?: boolean }) {
  const sc = cardStatusColor(inspection.status);
  const tag = stageTag(inspection.status);
  const StatusIcon = inspection.status === "verified" ? CircleCheck : CircleHelp;
  return (
    <button onClick={onClick}
      className="w-full flex items-center gap-4 px-5 py-4 bg-[#1a1d26] border border-[#2a2d35] rounded-xl hover:border-[#3a3d45] hover:bg-[#1e2130] transition-all text-left group">
      {/* Part drawing / assembly thumbnail — icon behind acts as the fallback */}
      <div className={`relative w-10 h-10 rounded-xl overflow-hidden shrink-0 flex items-center justify-center border ${showReviewBadge ? "bg-amber-500/10 border-amber-500/20" : "bg-[#D99E02]/10 border-[#D99E02]/20"}`}>
        <ClipboardList size={18} className={showReviewBadge ? "text-amber-400" : "text-[#D99E02]"} />
        <img src={inspectionThumbnail(inspection)} alt="" loading="lazy"
          onError={e => { e.currentTarget.style.display = "none"; }}
          className="absolute inset-0 w-full h-full object-cover" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-white text-[14px] font-medium truncate mb-1">{inspection.title}</p>
        <div className="flex items-center gap-2 text-[12px] text-[#6b7280]">
          <span>{inspection.assemblyName}</span>
          <span className="text-[#2a2d35]">·</span>
          <span className="text-[#9ca3af]">{inspection.type}</span>
          <span className="text-[#2a2d35]">·</span>
          <span className="flex items-center gap-1"><Calendar size={10} />{formatDateTime(lastUpdatedAt(inspection)).split(",")[0]}</span>
          {tag && (
            <span className={`inline-flex items-center gap-1 px-2 py-px rounded-full text-[11px] font-medium border ${tag.bg} ${tag.text} ${tag.border}`}>
              <span className={`w-1 h-1 rounded-full ${tag.dot}`} />
              {showReviewBadge ? "Pending Review" : tag.label}
            </span>
          )}
        </div>
      </div>

      {/* Status + chevron */}
      <div className="flex items-center gap-3 shrink-0">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${sc.bg} ${sc.text} ${sc.border}`}>
          <StatusIcon size={13} className={sc.icon} />
          {sc.label}
        </span>
        <ChevronRight size={16} className="text-[#3a3d45] group-hover:text-[#6b7280] transition-colors" />
      </div>
    </button>
  );
}

function EmptyTab({ message, sub }: { message: string; sub: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-14 h-14 rounded-2xl bg-[#1a1d26] border border-[#2a2d35] flex items-center justify-center mb-4">
        <ClipboardList size={24} className="text-[#3a3d45]" />
      </div>
      <p className="text-[#9ca3af] text-[14px] font-medium mb-1">{message}</p>
      <p className="text-[#6b7280] text-[12px]">{sub}</p>
    </div>
  );
}

export function MyInspections() {
  const navigate = useNavigate();
  const [myReports, setMyReports] = useState(INITIAL_MY_REPORTS);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const toVerifyIds = new Set(TO_VERIFY_INSPECTIONS.map(i => i.id));
  const combined = [...TO_VERIFY_INSPECTIONS, ...myReports.filter(i => !toVerifyIds.has(i.id))];
  const filtered = combined.filter(ins =>
    !search || ins.title.toLowerCase().includes(search.toLowerCase()) || ins.assemblyName.toLowerCase().includes(search.toLowerCase())
  );

  // Anything sitting in review is pinned above the list regardless of how long
  // ago it was touched; everything else is newest-updated first.
  const needsAttention = (ins: Inspection) => toVerifyIds.has(ins.id) || ins.status === "awaiting-review";
  const pinned = sortByLastUpdated(filtered.filter(needsAttention));
  const rest = sortByLastUpdated(filtered.filter(ins => !needsAttention(ins)));

  function handleCreated(ins: Inspection) {
    setMyReports(prev => [ins, ...prev]);
    setShowCreate(false);
    navigate(`/inspections/${ins.id}`);
  }

  return (
    <div className="min-h-full bg-[#13161e] p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-white text-[22px] font-semibold">My Inspections</h1>
          <p className="text-[#6b7280] text-[13px] mt-0.5">Your reports and assigned reviews</p>
        </div>
        <button onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#D99E02] hover:bg-[#E8B422] text-[#0f1117] rounded-xl text-[13px] transition-colors">
          <Plus size={14} /> Create New
        </button>
      </div>

      {/* Search — right-aligned */}
      <div className="flex justify-end mb-5">
        <div className="relative w-64">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7280]" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search inspections…"
            className="w-full bg-[#1a1d26] border border-[#2a2d35] rounded-xl pl-9 pr-3 py-2 text-[13px] text-white placeholder-[#4b5563] focus:outline-none focus:border-[#D99E02]/50 transition-colors" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyTab message={combined.length === 0 ? "No inspections yet" : "No inspections match your search"} sub="Inspections you create or are assigned to review will appear here." />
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

      {showCreate && <CreateInspectionModal onClose={() => setShowCreate(false)} onCreated={handleCreated} />}
    </div>
  );
}
