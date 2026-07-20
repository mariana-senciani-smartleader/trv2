
import { useState } from "react"
import { X, Send } from "lucide-react"

interface Approver {
  id: string
  name: string
  department: string
  initials: string
  color: string
}

interface ApprovalModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (approverIds: string[], message: string, deadline?: string) => void
}

const MOCK_APPROVERS: Approver[] = [
  { id: "a1", name: "Ana Carolina", department: "RH", initials: "AC", color: "bg-pink-600" },
  { id: "a2", name: "Bruno Oliveira", department: "Vendas", initials: "BO", color: "bg-blue-600" },
  { id: "a3", name: "Camila Ferreira", department: "Projetos", initials: "CF", color: "bg-emerald-600" },
  { id: "a4", name: "Daniel Santos", department: "Tech", initials: "DS", color: "bg-amber-600" },
  { id: "a5", name: "Elena Rodrigues", department: "Qualidade", initials: "ER", color: "bg-violet-600" },
]

export function ApprovalModal({ open, onClose, onSubmit }: ApprovalModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [message, setMessage] = useState("")
  const [deadline, setDeadline] = useState("")

  function toggleApprover(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    )
  }

  function handleSubmit() {
    if (selectedIds.length === 0) return
    onSubmit(selectedIds, message, deadline || undefined)
    onClose()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md mx-4 bg-[#12121a] border border-white/10 rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="px-6 pt-8 pb-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-700 flex items-center justify-center">
              <Send className="h-5 w-5 text-white" />
            </div>
            <h3 className="text-lg font-bold text-white">Enviar para Aprovacao</h3>
          </div>

          {/* Approvers */}
          <div className="space-y-2 mb-5">
            <label className="text-xs font-medium text-gray-400">Aprovadores</label>
            <div className="space-y-1.5">
              {MOCK_APPROVERS.map((approver) => {
                const isSelected = selectedIds.includes(approver.id)
                return (
                  <button
                    key={approver.id}
                    onClick={() => toggleApprover(approver.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all ${
                      isSelected
                        ? "bg-violet-500/10 border-violet-500/30"
                        : "bg-white/[0.02] border-white/5 hover:bg-white/[0.04]"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full ${approver.color} flex items-center justify-center text-[11px] font-bold text-white shrink-0`}
                    >
                      {approver.initials}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm text-white">{approver.name}</p>
                      <p className="text-[11px] text-gray-500">{approver.department}</p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${
                        isSelected
                          ? "bg-violet-600 border-violet-600"
                          : "border-white/20"
                      }`}
                    >
                      {isSelected && (
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Message */}
          <div className="space-y-1.5 mb-5">
            <label className="text-xs font-medium text-gray-400">Mensagem (opcional)</label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Adicione uma nota para os aprovadores..."
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-violet-500/50 transition-colors resize-none"
            />
          </div>

          {/* Deadline */}
          <div className="space-y-1.5 mb-6">
            <label className="text-xs font-medium text-gray-400">Prazo (opcional)</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500/50 transition-colors [color-scheme:dark]"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={selectedIds.length === 0}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              Enviar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
