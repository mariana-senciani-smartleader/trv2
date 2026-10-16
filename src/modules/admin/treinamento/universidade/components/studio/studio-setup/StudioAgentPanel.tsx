import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  ArrowUp,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  History,
  MessageSquareText,
  MousePointer2,
  Paperclip,
  Plus,
} from 'lucide-react'
import {
  createStudioAgentSimulation,
  isStudioAgentBlocked,
  STUDIO_AGENT_USAGE_LIMIT,
  type StudioAgentQuestion,
  type StudioAgentScope,
} from '@/lib/studio/studio-agent-simulation'
import styles from './StudioAgentPanel.module.css'
import { StudioSiaMark } from './StudioSiaMark'

interface Message {
  id: number
  role: 'user' | 'agent'
  text: string
  activity?: string
  asksQuestion?: boolean
}

interface ConversationSnapshot {
  id: string | number
  title: string
  contextLabel: string
  messages: Message[]
  question: StudioAgentQuestion | null
}

interface StudioAgentPanelProps {
  scope: StudioAgentScope
  contextLabel: string
  onInvoke: () => void
}

const HISTORY_STORAGE_KEY = 'smartleader-studio-agent-history-v1'
const USAGE_STORAGE_KEY = 'smartleader-studio-agent-usage-v1'

function readConversationHistory(): ConversationSnapshot[] {
  if (typeof window === 'undefined') return []
  try {
    const value = JSON.parse(sessionStorage.getItem(HISTORY_STORAGE_KEY) ?? '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

function readAgentUsage() {
  if (typeof window === 'undefined') return { usageCount: 0, proDemoActive: false }
  try {
    const value = JSON.parse(sessionStorage.getItem(USAGE_STORAGE_KEY) ?? '{}')
    return {
      usageCount: Number.isFinite(value.usageCount) ? value.usageCount : 0,
      proDemoActive: Boolean(value.proDemoActive),
    }
  } catch {
    return { usageCount: 0, proDemoActive: false }
  }
}

function conversationPreview(messages: Message[]) {
  const lastMessage = messages.at(-1)?.text ?? 'Conversa sem mensagens'
  return lastMessage.length > 54 ? `${lastMessage.slice(0, 54)}…` : lastMessage
}

export function StudioAgentPanel({ scope, contextLabel, onInvoke }: StudioAgentPanelProps) {
  const [initialUsage] = useState(() => readAgentUsage())
  const conversationInstanceId = useId()
  const conversationSequence = useRef(0)
  const [conversationId, setConversationId] = useState<string | number>(`${conversationInstanceId}-0`)
  const [conversationTitle, setConversationTitle] = useState('Nova conversa')
  const [conversationMenuOpen, setConversationMenuOpen] = useState(false)
  const [conversationHistory, setConversationHistory] = useState<ConversationSnapshot[]>(readConversationHistory)
  const [prompt, setPrompt] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [question, setQuestion] = useState<StudioAgentQuestion | null>(null)
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const [thinking, setThinking] = useState(false)
  const [usageCount, setUsageCount] = useState(initialUsage.usageCount)
  const [proDemoActive, setProDemoActive] = useState(initialUsage.proDemoActive)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const messageId = useRef(0)
  const blocked = !proDemoActive && isStudioAgentBlocked(usageCount)

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current)
  }, [])

  useEffect(() => {
    const next = messages.length === 0
      ? conversationHistory
      : [{
          id: conversationId,
          title: conversationTitle,
          contextLabel,
          messages,
          question,
        }, ...conversationHistory.filter((conversation) => conversation.id !== conversationId)]
        .slice(0, 12)
    sessionStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next))
  }, [contextLabel, conversationHistory, conversationId, conversationTitle, messages, question])

  useEffect(() => {
    sessionStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify({ usageCount, proDemoActive }))
  }, [proDemoActive, usageCount])

  const suggestions = useMemo(() => scope === 'university'
    ? [
        'Reorganize a página para destacar as academias',
        'Melhore a hierarquia do banner principal',
        'Reduza a densidade dos cards e títulos',
      ]
    : [
        `Melhore o bloco ${contextLabel}`,
        'Organize melhor os conteúdos desta academia',
        'Dê mais destaque à trilha principal',
      ], [contextLabel, scope])

  const conversations = useMemo(() => messages.length === 0
    ? conversationHistory
    : [{
        id: conversationId,
        title: conversationTitle,
        contextLabel,
        messages,
        question,
      }, ...conversationHistory.filter((conversation) => conversation.id !== conversationId)],
  [contextLabel, conversationHistory, conversationId, conversationTitle, messages, question])

  function archiveCurrentConversation() {
    if (messages.length === 0) return
    const snapshot: ConversationSnapshot = {
      id: conversationId,
      title: conversationTitle,
      contextLabel,
      messages,
      question,
    }
    setConversationHistory((current) => [snapshot, ...current.filter((conversation) => conversation.id !== conversationId)]
      .slice(0, 12))
  }

  function startNewConversation() {
    archiveCurrentConversation()
    conversationSequence.current += 1
    setConversationId(`${conversationInstanceId}-${conversationSequence.current}`)
    setConversationTitle('Nova conversa')
    setConversationMenuOpen(false)
    setMessages([])
    setQuestion(null)
    setSelectedAnswer('')
    setPrompt('')
  }

  function openConversation(conversation: ConversationSnapshot) {
    if (thinking) return
    archiveCurrentConversation()
    setConversationId(conversation.id)
    setConversationTitle(conversation.title)
    setMessages(conversation.messages)
    setQuestion(conversation.question)
    setSelectedAnswer('')
    setPrompt('')
    setConversationMenuOpen(false)
  }

  function submit(nextPrompt?: string, followUp = false) {
    const value = (nextPrompt ?? prompt).trim()
    if (!value || thinking || blocked) return
    const nextUsage = usageCount + 1
    const userMessage: Message = { id: ++messageId.current, role: 'user', text: value }
    setMessages((current) => [...current, userMessage])
    setPrompt('')
    setQuestion(null)
    setSelectedAnswer('')
    setThinking(true)
    setUsageCount(nextUsage)
    setConversationTitle(value.length > 32 ? `${value.slice(0, 32)}…` : value)
    onInvoke()

    timerRef.current = setTimeout(() => {
      const simulation = createStudioAgentSimulation(value, contextLabel, scope, followUp)
      setMessages((current) => [...current, {
        id: ++messageId.current,
        role: 'agent',
        text: simulation.response,
        activity: simulation.activity,
        asksQuestion: Boolean(simulation.question) && (proDemoActive || nextUsage < STUDIO_AGENT_USAGE_LIMIT),
      }])
      setQuestion(!proDemoActive && nextUsage >= STUDIO_AGENT_USAGE_LIMIT ? null : simulation.question ?? null)
      setThinking(false)
      timerRef.current = null
    }, 850)
  }

  function answerQuestion() {
    if (!selectedAnswer) return
    submit(`Priorize: ${selectedAnswer}`, true)
  }

  function activateProDemo() {
    setProDemoActive(true)
    setConversationTitle('SIA Pro ativa')
    setMessages((current) => [...current, {
      id: ++messageId.current,
      role: 'agent',
      text: 'SIA Pro ativada nesta demonstração. O composer está liberado novamente e você pode continuar refinando o layout sem limite de usos.',
      activity: 'Plano atualizado',
    }])
    setQuestion(null)
    setSelectedAnswer('')
    setPrompt('')
    onInvoke()
  }

  return (
    <div className={styles.root} onKeyDown={(event) => {
      if (event.key === 'Escape' && conversationMenuOpen) {
        event.stopPropagation()
        setConversationMenuOpen(false)
      }
    }}>
      <div className={styles.conversationBar}>
        <div className={styles.conversationControl}>
          <button type="button" className={styles.conversationSelect} aria-expanded={conversationMenuOpen} onClick={() => setConversationMenuOpen((open) => !open)}>
            <span>{conversationTitle}</span><ChevronDown size={16} aria-hidden />
          </button>
          {conversationMenuOpen && <div className={styles.conversationMenu} role="menu">
            <div className={styles.historyHeader}><span><History size={14} /> Histórico</span><small>{conversations.length} conversa{conversations.length === 1 ? '' : 's'}</small></div>
            {conversations.length > 0 ? <div className={styles.historyList}>
              {conversations.map((conversation) => <button
                key={conversation.id}
                type="button"
                role="menuitem"
                className={conversation.id === conversationId ? styles.historyItemActive : styles.historyItem}
                onClick={() => openConversation(conversation)}
              >
                <MessageSquareText size={15} aria-hidden />
                <span><strong>{conversation.title}</strong><small>{conversationPreview(conversation.messages)}</small><em>{conversation.contextLabel}</em></span>
                {conversation.id === conversationId && <i>Atual</i>}
              </button>)}
            </div> : <div className={styles.historyEmpty}><MessageSquareText size={17} /><span>Suas conversas aparecerão aqui.</span></div>}
            <div className={styles.historyUsage}>{proDemoActive ? 'SIA Pro ativa · usos ilimitados' : `${usageCount} de ${STUDIO_AGENT_USAGE_LIMIT} usos nesta demonstração`}</div>
          </div>}
        </div>
        <button type="button" className={styles.iconButton} aria-label="Nova conversa" onClick={startNewConversation}><Plus size={19} /></button>
      </div>

      <div className={styles.contextBar}><MousePointer2 size={14} aria-hidden /><span>Contexto: <strong>{contextLabel}</strong></span>{proDemoActive && <span className={styles.proActive}>SIA Pro ativa</span>}</div>

      <div className={styles.timeline} aria-live="polite">
        {messages.length === 0 && !thinking ? <div className={styles.welcome}>
          <span className={styles.siaMark}><StudioSiaMark size={30} breathing glow ariaLabel="SIA" /></span>
          <h3>O que você quer mudar?</h3>
          <p>A SIA usa a página e o componente selecionado como contexto. Esta é uma simulação visual.</p>
          <div className={styles.suggestions}>
            {suggestions.map((suggestion) => <button key={suggestion} type="button" onClick={() => setPrompt(suggestion)}>{suggestion}</button>)}
          </div>
        </div> : null}

        {messages.map((message) => <article key={message.id} className={message.role === 'user' ? styles.userMessage : styles.agentMessage}>
          {message.role === 'agent' && <span className={styles.activity}>{message.activity} · 3s</span>}
          <p>{message.text}</p>
          {message.role === 'agent' && message.asksQuestion && <span className={styles.asking}>Fazendo perguntas</span>}
        </article>)}

        {thinking && <div className={styles.thinking} role="status">
          <span className={styles.siaMark}><StudioSiaMark size={25} breathing glow /></span>
          <div><strong>Analisando {contextLabel}</strong><span><i /><i /><i /></span></div>
        </div>}

        {question && !thinking && !blocked ? <section className={styles.questionCard} aria-label="Pergunta contextual">
          <header><span>Perguntas</span><span><ChevronLeft size={15} /> 1 de 1 <ChevronRight size={15} /></span></header>
          <h3>{question.title}</h3>
          <div className={styles.options}>
            {question.options.map((option, index) => <button key={option} type="button" aria-pressed={selectedAnswer === option} onClick={() => setSelectedAnswer(option)}>
              <span>{String.fromCharCode(65 + index)}</span>{option}{selectedAnswer === option && <Check size={15} />}
            </button>)}
          </div>
          <button type="button" className={styles.nextButton} disabled={!selectedAnswer} onClick={answerQuestion}>Continuar</button>
        </section> : null}

        {blocked && !thinking ? <section className={styles.upgradeCard} aria-label="Limite da demonstração atingido">
          <span className={styles.crown}><Crown size={20} /></span>
          <div><span className={styles.proLabel}>SIA PRO</span><h3>Continue criando sem limites</h3></div>
          <p>Você usou as 2 alterações disponíveis nesta demonstração. Adquira a SIA Pro para continuar trabalhando no layout com a Agent.</p>
          <button type="button" onClick={activateProDemo}>Conhecer a SIA Pro</button>
        </section> : null}
      </div>

      <div className={styles.composer} data-disabled={blocked || thinking}>
        <textarea aria-label="Peça uma alteração para a SIA" placeholder={blocked ? 'Limite da demonstração atingido' : `Peça uma alteração em ${contextLabel.toLowerCase()}…`} value={prompt} disabled={blocked || thinking} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault()
            submit()
          }
        }} />
        <div className={styles.composerFooter}>
          <div className={styles.siaIdentity}><StudioSiaMark size={17} breathing /><strong>SIA</strong><span>Assistente da Universidade</span></div>
          <div className={styles.composerActions}>
            <button type="button" aria-label="Selecionar elemento da página" disabled={blocked || thinking}><MousePointer2 size={17} /></button>
            <button type="button" aria-label="Anexar referência" disabled={blocked || thinking}><Paperclip size={17} /></button>
            <button type="button" className={styles.sendButton} aria-label="Enviar pedido" disabled={!prompt.trim() || blocked || thinking} onClick={() => submit()}><ArrowUp size={18} /></button>
          </div>
        </div>
      </div>
    </div>
  )
}
