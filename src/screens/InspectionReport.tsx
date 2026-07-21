import { useParams, useNavigate, Link } from "react-router";
import { ArrowLeft, Download, Printer, CheckCircle, XCircle } from "lucide-react";
import { INSPECTIONS, pointStatusColor, statusColor, formatDateTime } from "../data/inspectionData";
import type { DimensionPoint, VisualPoint, TestReportPoint } from "../data/inspectionData";

export function InspectionReport() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const inspection = INSPECTIONS.find(i => i.id === id);

  if (!inspection) {
    return (
      <div className="min-h-full bg-[#13161e] flex items-center justify-center">
        <p className="text-[#9ca3af] text-[14px]">Inspection not found.</p>
      </div>
    );
  }

  const sc = statusColor(inspection.status);

  return (
    <div className="min-h-full bg-[#13161e] p-6">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(`/inspections/${inspection.id}`)}
            className="p-2 rounded-xl bg-[#1a1d26] border border-[#2a2d35] text-[#6b7280] hover:text-white transition-colors">
            <ArrowLeft size={16} />
          </button>
          <div>
            <div className="flex items-center gap-2 text-[12px] text-[#6b7280] mb-0.5">
              <Link to="/inspections" className="hover:text-white transition-colors">All Inspections</Link>
              <span>/</span>
              <Link to={`/inspections/${inspection.id}`} className="hover:text-white transition-colors">{inspection.id}</Link>
              <span>/</span>
              <span className="text-[#9ca3af]">Report</span>
            </div>
            <h1 className="text-white text-[18px] font-semibold">Inspection Report</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-[#1a1d26] border border-[#2a2d35] text-[#9ca3af] hover:text-white rounded-xl text-[13px] transition-colors">
            <Printer size={14} /> Print
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-[#D99E02] hover:bg-[#E8B422] text-[#0f1117] rounded-xl text-[13px] transition-colors">
            <Download size={14} /> Download PDF
          </button>
        </div>
      </div>

      {/* Report document */}
      <div className="max-w-4xl mx-auto">
        <div className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl overflow-hidden shadow-2xl">
          {/* Report header */}
          <div className="bg-[#D99E02]/10 border-b border-[#D99E02]/20 px-8 py-7">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-xl bg-[#C9A84C] flex items-center justify-center">
                    <span className="text-[#0f1117] text-[11px] font-bold">QM</span>
                  </div>
                  <div>
                    <p className="text-white text-[15px] font-semibold">QualityMgr</p>
                    <p className="text-[#6b7280] text-[11px]">Inspection Report</p>
                  </div>
                </div>
                <h2 className="text-white text-[20px] font-semibold mt-3">{inspection.title}</h2>
                <p className="text-[#9ca3af] text-[13px] mt-0.5">{inspection.id}</p>
              </div>
              <div className="text-right">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium border ${sc.bg} ${sc.text} ${sc.border}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${sc.text.replace("text-","bg-")}`} />
                  {sc.label}
                </span>
                <p className="text-[#6b7280] text-[11px] mt-2">Generated {formatDateTime(new Date().toISOString())}</p>
              </div>
            </div>
          </div>

          {/* Meta grid */}
          <div className="px-8 py-6 border-b border-[#2a2d35]">
            <h3 className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-4">Inspection Details</h3>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Assembly Name", value: inspection.assemblyName },
                { label: "Part Number", value: inspection.partNumber || "—" },
                { label: "Inspection Type", value: inspection.type },
                { label: "Vendor", value: inspection.vendorName },
                { label: "Customer", value: inspection.customerName || "—" },
                { label: "Quantity", value: `${inspection.qty} pcs` },
                { label: "Samples Checked", value: inspection.totalSamples || "—" },
                { label: "Item Code", value: inspection.itemCode },
                { label: "RM Grade", value: inspection.rmGrade },
                { label: "Heat No.", value: inspection.heatNo },
                { label: "Created By", value: inspection.createdBy },
                { label: "Created At", value: formatDateTime(inspection.createdAt) },
              ].map(({ label, value }) => (
                <div key={label} className="px-3 py-2 bg-[#13161e] border border-[#2a2d35] rounded-lg">
                  <p className="text-[#6b7280] text-[10px] mb-0.5">{label}</p>
                  <p className="text-[#d1d5db] text-[12px]">{value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Dimension table */}
          {inspection.points.filter(p => p.type === "Dimension").length > 0 && (
            <div className="px-8 py-6 border-b border-[#2a2d35]">
              <h3 className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-4">Dimensional Inspection</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-[#13161e]">
                      {["Parameter", "Min", "Max", "Instrument", "S1","S2","S3","S4","S5", "Status", "Comment"].map(h => (
                        <th key={h} className="px-3 py-2 text-[#6b7280] text-[10px] font-semibold uppercase tracking-wider border-b border-[#2a2d35] whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(inspection.points.filter(p => p.type === "Dimension") as DimensionPoint[]).map((p, i) => {
                      const pc = pointStatusColor(p.status);
                      return (
                        <tr key={p.id} className={`border-b border-[#2a2d35] ${i % 2 === 0 ? "" : "bg-[#13161e]/40"}`}>
                          <td className="px-3 py-2.5 text-[#d1d5db] text-[12px] font-medium">{p.parameterName}</td>
                          <td className="px-3 py-2.5 text-[#9ca3af] text-[12px]">{p.minRequired}</td>
                          <td className="px-3 py-2.5 text-[#9ca3af] text-[12px]">{p.maxRequired}</td>
                          <td className="px-3 py-2.5 text-[#9ca3af] text-[12px] whitespace-nowrap">{p.instrument || "—"}</td>
                          {p.observations.slice(0,5).map((o, j) => (
                            <td key={j} className={`px-3 py-2.5 text-[12px] text-center ${o === null ? "text-[#3a3d45]" : o >= p.minRequired && o <= p.maxRequired ? "text-green-400" : "text-red-400"}`}>
                              {o === null ? "—" : o}
                            </td>
                          ))}
                          <td className="px-3 py-2.5">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] ${pc.bg} ${pc.text}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${pc.dot}`} />{p.status}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-[#9ca3af] text-[12px] max-w-[120px] truncate">{p.comment || "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Visual table */}
          {inspection.points.filter(p => p.type === "Visual").length > 0 && (
            <div className="px-8 py-6 border-b border-[#2a2d35]">
              <h3 className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-4">Visual Inspection</h3>
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-[#13161e]">
                    {["Parameter", "Instrument", "Photo", "Status", "Comment"].map(h => (
                      <th key={h} className="px-3 py-2 text-[#6b7280] text-[10px] font-semibold uppercase tracking-wider border-b border-[#2a2d35]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(inspection.points.filter(p => p.type === "Visual") as VisualPoint[]).map((p, i) => {
                    const pc = pointStatusColor(p.status);
                    return (
                      <tr key={p.id} className={`border-b border-[#2a2d35] ${i % 2 === 0 ? "" : "bg-[#13161e]/40"}`}>
                        <td className="px-3 py-2.5 text-[#d1d5db] text-[12px] font-medium">{p.parameterName}</td>
                        <td className="px-3 py-2.5 text-[#9ca3af] text-[12px]">{p.instrument || "—"}</td>
                        <td className="px-3 py-2.5 text-[#6b7280] text-[12px]">{p.photo ? "Attached" : "None"}</td>
                        <td className="px-3 py-2.5">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] ${pc.bg} ${pc.text}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${pc.dot}`} />{p.status}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-[#9ca3af] text-[12px]">{p.comment || "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Test reports table */}
          {inspection.points.filter(p => p.type === "Test/Reports").length > 0 && (
            <div className="px-8 py-6 border-b border-[#2a2d35]">
              <h3 className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-4">Test Reports</h3>
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-[#13161e]">
                    {["Parameter", "Status", "N/R Reason"].map(h => (
                      <th key={h} className="px-3 py-2 text-[#6b7280] text-[10px] font-semibold uppercase tracking-wider border-b border-[#2a2d35]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(inspection.points.filter(p => p.type === "Test/Reports") as TestReportPoint[]).map((p, i) => {
                    const pc = pointStatusColor(p.status);
                    return (
                      <tr key={p.id} className={`border-b border-[#2a2d35] ${i % 2 === 0 ? "" : "bg-[#13161e]/40"}`}>
                        <td className="px-3 py-2.5 text-[#d1d5db] text-[12px] font-medium">{p.parameterName}</td>
                        <td className="px-3 py-2.5">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] ${pc.bg} ${pc.text}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${pc.dot}`} />{p.status}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-[#9ca3af] text-[12px]">{p.nrReason || "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Summary footer */}
          <div className="px-8 py-6 bg-[#13161e]">
            <div className="flex items-start justify-between gap-6">
              {/* Point summary */}
              <div>
                <h3 className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-3">Inspection Summary</h3>
                <div className="flex items-center gap-4">
                  {([
                    { status: "Pass", color: "text-green-400", dot: "bg-green-400" },
                    { status: "Doubt", color: "text-amber-400", dot: "bg-amber-400" },
                    { status: "Fail", color: "text-red-400", dot: "bg-red-400" },
                    { status: "N/R", color: "text-[#9ca3af]", dot: "bg-[#6b7280]" },
                  ] as const).map(({ status, color, dot }) => (
                    <div key={status} className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${dot}`} />
                      <span className={`${color} text-[13px] font-semibold`}>{inspection.points.filter(p => p.status === status).length}</span>
                      <span className="text-[#6b7280] text-[12px]">{status}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Review outcome */}
              {inspection.reviewOutcome && (
                <div className={`flex items-start gap-3 px-4 py-3 rounded-xl border ${inspection.reviewOutcome === "verified" ? "bg-green-500/5 border-green-500/20" : "bg-red-500/5 border-red-500/20"}`}>
                  {inspection.reviewOutcome === "verified"
                    ? <CheckCircle size={16} className="text-green-400 mt-0.5 shrink-0" />
                    : <XCircle size={16} className="text-red-400 mt-0.5 shrink-0" />}
                  <div>
                    <p className={`text-[12px] font-semibold mb-0.5 ${inspection.reviewOutcome === "verified" ? "text-green-400" : "text-red-400"}`}>
                      {inspection.reviewOutcome === "verified" ? "Verified" : "Rework Required"} · {inspection.reviewerName}
                    </p>
                    {inspection.reviewerComment && (
                      <p className="text-[#9ca3af] text-[12px] max-w-xs">{inspection.reviewerComment}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
