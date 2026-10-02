
import { useState, useRef, useEffect, useCallback } from "react"
import {
  X,
  UserPlus,
  Link2,
  FileSpreadsheet,
  Check,
  AlertCircle,
  Copy,
  ChevronDown,
  Mail,
  Send,
  Trash2,
} from "lucide-react"
import {
  inviteByEmail,
  createShareLink,
  parseCsvInvites,
  buildShareLinkUrl,
  isValidEmail,
  ROLE_LABELS,
  ROLE_DESCRIPTIONS,
} from "@/lib/studio/studio-access"
import type { Invitation, MemberRole, ShareLink } from "@/lib/studio/studio-types"
import { useFocusTrap } from "@/lib/use-focus-trap"
import styles from './invite-modal.module.css'

interface InviteModalProps {
  open: boolean
  onClose: () => void
  /** Chamado após convites serem criados/aceitos/etc, para o pai re-fetchar. */
  onChange?: () => void
  /** Qual aba abrir inicialmente. */
  initialTab?: InviteTab
}

type InviteTab = "email" | "link" | "csv"

const ROLES: MemberRole[] = ["learner", "instructor", "editor", "admin"]

export function InviteModal({ open, onClose, onChange, initialTab = "email" }: InviteModalProps) {
  const [tab, setTab] = useState<InviteTab>(initialTab)
  const dialogRef = useRef<HTMLDivElement>(null)

  useFocusTrap(open, dialogRef)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reseta a aba para initialTab a cada abertura do modal (efeito colateral de open); não é derivável em render
    if (open) setTab(initialTab)
  }, [open, initialTab])

  useEffect(() => {
    if (!open) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="invite-modal-title"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />

      <div
        ref={dialogRef}
        className="relative w-full max-w-xl mx-4 bg-card border border-border rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col"
      >
        <header className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-violet-500/15 text-violet-400 flex items-center justify-center">
              <UserPlus className="h-4 w-4" />
            </div>
            <div>
              <h2 id="invite-modal-title" className="text-base font-semibold text-foreground">
                Convidar pessoas
              </h2>
              <p className="text-xs text-muted-foreground">
                Adicione usuários à sua universidade.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <nav className="px-6 pt-4 border-b border-border shrink-0" aria-label="Métodos de convite">
          <div className="flex gap-1">
            <TabButton
              active={tab === "email"}
              onClick={() => setTab("email")}
              icon={<Mail className="h-3.5 w-3.5" />}
              label="Por email"
            />
            <TabButton
              active={tab === "link"}
              onClick={() => setTab("link")}
              icon={<Link2 className="h-3.5 w-3.5" />}
              label="Link compartilhável"
            />
            <TabButton
              active={tab === "csv"}
              onClick={() => setTab("csv")}
              icon={<FileSpreadsheet className="h-3.5 w-3.5" />}
              label="Importar CSV"
            />
          </div>
        </nav>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {tab === "email" && <EmailInvitePanel onChange={onChange} />}
          {tab === "link" && <ShareLinkPanel onChange={onChange} />}
          {tab === "csv" && <CsvInvitePanel onChange={onChange} />}
        </div>
      </div>
    </div>
  )
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-2 -mb-px text-xs font-medium border-b-2 transition-colors ${
        active
          ? "text-foreground border-violet-500"
          : "text-muted-foreground border-transparent hover:text-foreground"
      }`}
      aria-current={active ? "page" : undefined}
    >
      {icon}
      {label}
    </button>
  )
}

function RolePicker({ value, onChange }: { value: MemberRole; onChange: (r: MemberRole) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-foreground bg-muted border border-border hover:bg-muted/80 transition-colors"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span>{ROLE_LABELS[value]}</span>
        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute right-0 top-[calc(100%+4px)] w-64 rounded-xl bg-card border border-border shadow-2xl z-10 py-1.5 max-h-64 overflow-y-auto"
        >
          {ROLES.map((r) => (
            <li key={r}>
              <button
                type="button"
                role="option"
                aria-selected={value === r}
                onClick={() => {
                  onChange(r)
                  setOpen(false)
                }}
                className={`w-full text-left px-3 py-2 text-xs transition-colors flex items-start gap-2 ${
                  value === r ? "bg-violet-500/10" : "hover:bg-muted"
                }`}
              >
                <span
                  className={`mt-0.5 h-3 w-3 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    value === r ? "border-violet-500" : "border-border"
                  }`}
                >
                  {value === r && <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-medium text-foreground">{ROLE_LABELS[r]}</span>
                  <span className="block text-muted-foreground/80 mt-0.5">
                    {ROLE_DESCRIPTIONS[r]}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

interface EmailToken {
  raw: string
  valid: boolean
}

function EmailInvitePanel({ onChange }: { onChange?: () => void }) {
  const [input, setInput] = useState("")
  const [tokens, setTokens] = useState<EmailToken[]>([])
  const [role, setRole] = useState<MemberRole>("learner")
  const [result, setResult] = useState<{
    invited: number
    duplicates: number
    invalid: number
    invitedItems: Invitation[]
  } | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)

  function flushInput(splitOnSeparators = false) {
    const value = input.trim()
    if (!value) return
    const parts = splitOnSeparators ? value.split(/[,\s;]+/).filter(Boolean) : [value]
    const newTokens: EmailToken[] = parts.map((p) => ({ raw: p, valid: isValidEmail(p) }))
    setTokens((prev) => [...prev, ...newTokens])
    setInput("")
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === "," || e.key === " " || e.key === ";") {
      if (input.trim()) {
        e.preventDefault()
        flushInput(true)
      }
    }
    if (e.key === "Backspace" && !input && tokens.length > 0) {
      setTokens((prev) => prev.slice(0, -1))
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData("text")
    if (/[,\s;]/.test(pasted)) {
      e.preventDefault()
      const parts = pasted.split(/[,\s;]+/).filter(Boolean)
      setTokens((prev) => [...prev, ...parts.map((p) => ({ raw: p, valid: isValidEmail(p) }))])
    }
  }

  function removeToken(idx: number) {
    setTokens((prev) => prev.filter((_, i) => i !== idx))
  }

  function handleSubmit() {
    if (input.trim()) flushInput(true)
    const all = [...tokens]
    if (input.trim()) {
      const parts = input.trim().split(/[,\s;]+/).filter(Boolean)
      all.push(...parts.map((p) => ({ raw: p, valid: isValidEmail(p) })))
    }
    const valid = all.filter((t) => t.valid).map((t) => t.raw)
    if (valid.length === 0) return
    setSubmitting(true)
    setTimeout(() => {
      const r = inviteByEmail(valid, role)
      setResult({
        invited: r.invited.length,
        duplicates: r.duplicates.length,
        invalid: r.invalid.length + all.filter((t) => !t.valid).length,
        invitedItems: r.invited,
      })
      setTokens([])
      setInput("")
      setSubmitting(false)
      onChange?.()
    }, 350)
  }

  const validCount = tokens.filter((t) => t.valid).length + (input.trim() && isValidEmail(input.trim()) ? 1 : 0)
  const invalidCount = tokens.filter((t) => !t.valid).length

  if (result) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 flex items-start gap-3">
          <div className="h-8 w-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Check className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">
              {result.invited} {result.invited === 1 ? "convite enviado" : "convites enviados"}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Seus colegas receberão um email para entrar na universidade.
            </p>
            {(result.duplicates > 0 || result.invalid > 0) && (
              <p className="text-xs text-amber-400 mt-2">
                {result.duplicates > 0 && `${result.duplicates} já estavam na lista. `}
                {result.invalid > 0 && `${result.invalid} email(s) inválido(s) ignorado(s).`}
              </p>
            )}
          </div>
        </div>

        {result.invitedItems.length > 0 && (
          <div className="rounded-xl bg-muted/40 border border-border overflow-hidden">
            <ul className="divide-y divide-border">
              {result.invitedItems.slice(0, 5).map((inv) => (
                <li
                  key={inv.id}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                >
                  <span className="text-foreground truncate">{inv.email}</span>
                  <span className="text-muted-foreground shrink-0">{ROLE_LABELS[inv.role]}</span>
                </li>
              ))}
            </ul>
            {result.invitedItems.length > 5 && (
              <p className="px-4 py-2 text-[11px] text-muted-foreground bg-muted/20">
                +{result.invitedItems.length - 5} convite(s) adicional(is)
              </p>
            )}
          </div>
        )}

        <button
          onClick={() => setResult(null)}
          className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold text-foreground bg-muted hover:bg-muted/80 transition-colors"
        >
          Convidar mais pessoas
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
          Emails para convidar
        </label>
        <div
          className="min-h-[90px] flex flex-wrap gap-1.5 px-3 py-2 rounded-xl bg-muted border border-border focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all cursor-text"
          onClick={() => inputRef.current?.focus()}
        >
          {tokens.map((t, idx) => (
            <span
              key={`${t.raw}-${idx}`}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs ${
                t.valid
                  ? "bg-violet-500/15 text-violet-300 border border-violet-500/20"
                  : "bg-red-500/15 text-red-300 border border-red-500/20"
              }`}
            >
              {!t.valid && <AlertCircle className="h-3 w-3" />}
              {t.raw}
              <button
                type="button"
                onClick={() => removeToken(idx)}
                className="opacity-60 hover:opacity-100"
                aria-label={`Remover ${t.raw}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          <input
            ref={inputRef}
            type="email"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onBlur={() => input.trim() && flushInput(true)}
            placeholder={
              tokens.length === 0
                ? "Digite ou cole emails (separados por vírgula, espaço ou Enter)"
                : "Adicionar mais..."
            }
            className="flex-1 min-w-[180px] bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
          />
        </div>
        {(invalidCount > 0 || tokens.length > 0) && (
          <p className="text-[11px] text-muted-foreground mt-1.5">
            {validCount} válido(s){invalidCount > 0 ? ` · ${invalidCount} inválido(s)` : ""}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-foreground">Papel</p>
          <p className="text-[11px] text-muted-foreground">{ROLE_DESCRIPTIONS[role]}</p>
        </div>
        <RolePicker value={role} onChange={setRole} />
      </div>

      <button
        onClick={handleSubmit}
        disabled={validCount === 0 || submitting}
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md shadow-violet-600/20"
      >
        {submitting ? (
          <>
            <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            Enviando...
          </>
        ) : (
          <>
            <Send className="h-3.5 w-3.5" />
            Enviar {validCount > 0 ? `${validCount} ` : ""}convite{validCount === 1 ? "" : "s"}
          </>
        )}
      </button>
    </div>
  )
}

function ShareLinkPanel({ onChange }: { onChange?: () => void }) {
  const [role, setRole] = useState<MemberRole>("learner")
  const [link, setLink] = useState<ShareLink | null>(null)
  const [copied, setCopied] = useState(false)
  const [creating, setCreating] = useState(false)
  const [maxUses, setMaxUses] = useState<string>("")
  const [expiresInDays, setExpiresInDays] = useState<string>("")

  const handleCreate = useCallback(() => {
    setCreating(true)
    setTimeout(() => {
      const max = parseInt(maxUses)
      const days = parseInt(expiresInDays)
      const created = createShareLink(role, {
        expiresInDays: !isNaN(days) && days > 0 ? days : undefined,
        maxUses: !isNaN(max) && max > 0 ? max : undefined,
      })
      setLink(created)
      setCreating(false)
      onChange?.()
    }, 300)
  }, [role, maxUses, expiresInDays, onChange])

  function handleCopy() {
    if (!link) return
    const url = buildShareLinkUrl(link.token)
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (link) {
    const url = buildShareLinkUrl(link.token)
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">
            Link compartilhável criado
          </label>
          <div className="flex gap-2">
            <input
              readOnly
              value={url}
              onFocus={(e) => e.target.select()}
              className="flex-1 px-3 py-2.5 rounded-xl bg-muted border border-border text-xs text-foreground font-mono focus:outline-none focus:border-primary"
            />
            <button
              onClick={handleCopy}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                copied
                  ? "bg-emerald-500 text-white"
                  : "bg-violet-600 text-white hover:bg-violet-500"
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copiar
                </>
              )}
            </button>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5">
            Qualquer pessoa com este link entrará como{" "}
            <span className="font-medium text-foreground">{ROLE_LABELS[link.role]}</span>.
            {link.maxUses && ` Limite de ${link.maxUses} uso(s).`}
            {link.expiresAt &&
              ` Expira em ${new Date(link.expiresAt).toLocaleDateString("pt-BR")}.`}
          </p>
        </div>

        <button
          onClick={() => setLink(null)}
          className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold text-foreground bg-muted hover:bg-muted/80 transition-colors"
        >
          Criar outro link
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        Crie um link único que qualquer pessoa pode usar para entrar na sua universidade.
        Ideal para compartilhar em times grandes ou em comunicados internos.
      </p>

      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-foreground">Papel concedido</p>
          <p className="text-[11px] text-muted-foreground">{ROLE_DESCRIPTIONS[role]}</p>
        </div>
        <RolePicker value={role} onChange={setRole} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="link-max-uses"
            className="block text-[11px] font-medium text-muted-foreground mb-1"
          >
            Limite de usos <span className="text-muted-foreground/60">(opcional)</span>
          </label>
          <input
            id="link-max-uses"
            type="number"
            min={1}
            placeholder="ilimitado"
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary"
          />
        </div>
        <div>
          <label
            htmlFor="link-expires"
            className="block text-[11px] font-medium text-muted-foreground mb-1"
          >
            Expira em (dias) <span className="text-muted-foreground/60">(opcional)</span>
          </label>
          <input
            id="link-expires"
            type="number"
            min={1}
            placeholder="nunca"
            value={expiresInDays}
            onChange={(e) => setExpiresInDays(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      <button
        onClick={handleCreate}
        disabled={creating}
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60 transition-all shadow-md shadow-violet-600/20"
      >
        {creating ? (
          <>
            <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            Criando...
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5" />
            Gerar link
          </>
        )}
      </button>
    </div>
  )
}

function CsvInvitePanel({ onChange }: { onChange?: () => void }) {
  const [csv, setCsv] = useState("")
  const [defaultRole, setDefaultRole] = useState<MemberRole>("learner")
  const [parsed, setParsed] = useState<{ email: string; role?: MemberRole }[]>([])
  const [result, setResult] = useState<{ invited: number; duplicates: number; invalid: number } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const text = String(ev.target?.result ?? "")
      setCsv(text)
      setParsed(parseCsvInvites(text))
    }
    reader.readAsText(file)
  }

  function handleManualParse() {
    setParsed(parseCsvInvites(csv))
  }

  function handleSubmit() {
    if (parsed.length === 0) return
    setSubmitting(true)
    setTimeout(() => {
      const byRole = new Map<MemberRole, string[]>()
      for (const item of parsed) {
        const r = item.role ?? defaultRole
        if (!byRole.has(r)) byRole.set(r, [])
        byRole.get(r)!.push(item.email)
      }
      let invited = 0,
        duplicates = 0,
        invalid = 0
      for (const [r, emails] of byRole) {
        const res = inviteByEmail(emails, r)
        invited += res.invited.length
        duplicates += res.duplicates.length
        invalid += res.invalid.length
      }
      setResult({ invited, duplicates, invalid })
      setSubmitting(false)
      onChange?.()
    }, 400)
  }

  if (result) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4 flex items-start gap-3">
          <div className="h-8 w-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Check className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground">Importação concluída</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {result.invited} convite(s) enviado(s) com sucesso.
            </p>
            {(result.duplicates > 0 || result.invalid > 0) && (
              <p className="text-xs text-amber-400 mt-2">
                {result.duplicates > 0 && `${result.duplicates} duplicado(s) ignorado(s). `}
                {result.invalid > 0 && `${result.invalid} email(s) inválido(s) ignorado(s).`}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={() => {
            setResult(null)
            setCsv("")
            setParsed([])
          }}
          className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold text-foreground bg-muted hover:bg-muted/80 transition-colors"
        >
          Importar outro arquivo
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-muted/40 border border-border p-3">
        <p className="text-xs text-muted-foreground leading-relaxed">
          <span className="font-semibold text-foreground">Formato:</span> uma linha por pessoa, com{" "}
          <code className="px-1 py-0.5 rounded bg-background/60 text-foreground">email,papel</code>.
          O <code className="px-1 py-0.5 rounded bg-background/60 text-foreground">papel</code> é opcional;
          quando omitido, usamos o papel padrão escolhido abaixo.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv,text/plain"
            onChange={handleFile}
            className="hidden"
          />
          <button
            onClick={() => fileRef.current?.click()}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-foreground bg-muted hover:bg-muted/80 border border-border transition-colors"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Selecionar arquivo CSV
          </button>
        </div>
        <div className="flex items-center justify-end gap-2">
          <span className="text-xs text-muted-foreground">Papel padrão:</span>
          <RolePicker value={defaultRole} onChange={setDefaultRole} />
        </div>
      </div>

      <div>
        <label
          htmlFor="csv-input"
          className="block text-xs font-medium text-muted-foreground mb-1.5"
        >
          Ou cole abaixo
        </label>
        <textarea
          id="csv-input"
          value={csv}
          onChange={(e) => {
            setCsv(e.target.value)
            setParsed(parseCsvInvites(e.target.value))
          }}
          rows={5}
          placeholder={"maria@empresa.com,learner\njoao@empresa.com,instructor\nana@empresa.com"}
          className="w-full px-3 py-2.5 rounded-xl bg-muted border border-border text-xs font-mono text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary resize-none"
        />
        <button
          onClick={handleManualParse}
          className="mt-1.5 text-xs text-violet-400 hover:text-violet-300 transition-colors"
        >
          Reanalisar
        </button>
      </div>

      {parsed.length > 0 && (
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="px-3 py-2 bg-muted/30 border-b border-border flex items-center justify-between">
            <p className="text-[11px] font-medium text-foreground">
              {parsed.length} linha(s) detectada(s)
            </p>
            <button
              onClick={() => {
                setCsv("")
                setParsed([])
              }}
              className="text-[11px] text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
            >
              <Trash2 className="h-3 w-3" />
              Limpar
            </button>
          </div>
          <ul className="max-h-40 overflow-y-auto divide-y divide-border">
            {parsed.slice(0, 10).map((item, idx) => {
              const valid = isValidEmail(item.email)
              return (
                <li
                  key={`${item.email}-${idx}`}
                  className="px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
                >
                  <span
                    className={`truncate ${valid ? "text-foreground" : "text-red-400 line-through"}`}
                  >
                    {item.email}
                  </span>
                  <span className="text-muted-foreground shrink-0">
                    {ROLE_LABELS[item.role ?? defaultRole]}
                  </span>
                </li>
              )
            })}
            {parsed.length > 10 && (
              <li className="px-3 py-2 text-[11px] text-muted-foreground bg-muted/20">
                +{parsed.length - 10} linha(s) adicional(is)
              </li>
            )}
          </ul>
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={parsed.length === 0 || submitting}
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md shadow-violet-600/20"
      >
        {submitting ? (
          <>
            <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            Importando...
          </>
        ) : (
          <>
            <Send className="h-3.5 w-3.5" />
            Importar {parsed.length > 0 ? `${parsed.length} ` : ""}convite(s)
          </>
        )}
      </button>
    </div>
  )
}
