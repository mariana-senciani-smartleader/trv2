/* eslint-disable react-refresh/only-export-components -- além dos blocos de preview, exporta a constante ACADEMY_CATEGORY_OPTIONS (derivada de academyCategories) consumida pelo properties-panel; mover pra irmão só criaria um arquivo pra uma const */

import { useMemo, useState } from "react"
import { Search } from "lucide-react"
import {
  AcademyDestaquesRow,
  AcademyShowcaseSection,
  CategoryRow,
  DestaquesRow,
  FeaturedTrailCard,
  UCPromoSection,
} from "@/components/university-landing"
import { UniversityHeroSection } from "@/components/university-hero-section"
import { RecommendationsRow } from "@/components/recommendations-row"
import {
  academies,
  academyCategories,
  getAcademiesByCategory,
} from "@/lib/academy-data"
import { learningTrails } from "@/lib/content-data"
import type { Academy } from "@/lib/academy-data"

/**
 * Wrappers leves para usar os componentes reais da landing dentro do canvas
 * do studio. Cada wrapper aceita as props que o sistema de blocos suporta e
 * passa o resto como no-op (drag/select de academia, etc.) — o canvas é uma
 * superficie de edição, não de navegação.
 */

const NOOP_DRAG = () => {}
const NOOP_DRAG_OVER = () => {}

function buildOrderedMapForCategory(categoryId: string): Record<string, Academy[]> {
  if (categoryId === "todas") {
    return { [categoryId]: academies }
  }
  if (categoryId === "recomendada") {
    return { [categoryId]: academies.slice(0, 6) }
  }
  return {
    [categoryId]: getAcademiesByCategory(categoryId),
  }
}

interface CategoryRowBlockProps {
  categoryId: string
  title?: string
  description?: string
  isFirstRow?: boolean
}

export function CategoryRowBlock({
  categoryId,
  title,
  description,
  isFirstRow,
}: CategoryRowBlockProps) {
  const orderedMap = useMemo(() => buildOrderedMapForCategory(categoryId), [categoryId])
  const [localMap, setLocalMap] = useState(orderedMap)
  // Resync quando o categoryId muda. orderedMap é memoizado em [categoryId], então
  // só muda de identidade nessa troca (não a cada render) · sem risco de loop.
  const [prevOrderedMap, setPrevOrderedMap] = useState(orderedMap)
  if (orderedMap !== prevOrderedMap) {
    setPrevOrderedMap(orderedMap)
    setLocalMap(orderedMap)
  }

  const cat = academyCategories.find((c) => c.id === categoryId)
  const resolvedTitle = title || cat?.name || "Linha de academias"
  const resolvedDescription = description || cat?.description || ""

  if ((localMap[categoryId] ?? []).length === 0) {
    return (
      <section className="mb-8 px-4 md:px-8 py-6 rounded-xl border border-dashed border-border bg-muted/20 text-center">
        <p className="text-sm text-muted-foreground">
          Nenhuma academia encontrada para a categoria <code className="px-1 py-0.5 rounded bg-background/60 text-foreground">{categoryId}</code>.
        </p>
        <p className="text-xs text-muted-foreground/70 mt-1">
          Selecione outra categoria nas propriedades do bloco.
        </p>
      </section>
    )
  }

  return (
    <div className="px-4 md:px-8">
      <CategoryRow
        categoryId={categoryId}
        title={resolvedTitle}
        description={resolvedDescription}
        onSelect={NOOP_DRAG}
        isEditMode={false}
        dragState={null}
        onDragStart={NOOP_DRAG}
        onDragOver={NOOP_DRAG_OVER}
        onDragEnd={NOOP_DRAG}
        orderedMap={localMap}
        setOrderedMap={setLocalMap}
        onTitleChange={NOOP_DRAG}
        onDescriptionChange={NOOP_DRAG}
        isFirstRow={isFirstRow}
      />
    </div>
  )
}

interface UniversityHeroBlockProps {
  title?: string
  subtitle?: string
  stats?: { label: string; value: string; icon?: string }[]
  logoUrl?: string
  backgroundImage?: string
  backgroundPosition?: string
  showRecommendations?: boolean
  isEditing?: boolean
  onTitleChange?: (v: string) => void
  onSubtitleChange?: (v: string) => void
  onLogoChange?: (v: string) => void
}

export function UniversityHeroBlock({
  title,
  subtitle,
  stats,
  logoUrl,
  backgroundImage,
  backgroundPosition,
  showRecommendations,
  isEditing,
  onTitleChange,
  onSubtitleChange,
  onLogoChange,
}: UniversityHeroBlockProps) {
  return (
    <UniversityHeroSection
      title={title || "Universidade\nCorporativa"}
      subtitle={
        subtitle ||
        "Acesse todas as academias de desenvolvimento e capacitação da organização. Escolha a sua trilha e comece a transformar sua carreira."
      }
      stats={stats}
      backgroundImage={backgroundImage}
      backgroundPosition={backgroundPosition}
      customLogoUrl={logoUrl}
      onUploadLogo={onLogoChange}
      showRecommendations={showRecommendations !== false}
      recommendationsContent={
        showRecommendations !== false ? (
          <RecommendationsRow onOpenContent={NOOP_DRAG} />
        ) : null
      }
      recommendationsCount={3}
      isEditing={isEditing}
      onTitleChange={onTitleChange}
      onSubtitleChange={onSubtitleChange}
    />
  )
}

export function UCPromoBlock() {
  return (
    <div className="px-4 md:px-8">
      <UCPromoSection />
    </div>
  )
}

export function AcademyShowcaseBlock() {
  return (
    <div className="px-4 md:px-8">
      <AcademyShowcaseSection onSelectAcademy={NOOP_DRAG} />
    </div>
  )
}

interface FeaturedTrailBlockProps {
  trailId?: string
}

export function FeaturedTrailBlock({ trailId }: FeaturedTrailBlockProps) {
  const trail = trailId
    ? learningTrails.find((t) => t.id === trailId)
    : learningTrails[0]
  if (!trail) {
    return (
      <section className="my-8 px-4 md:px-8 py-6 rounded-xl border border-dashed border-border bg-muted/20 text-center">
        <p className="text-sm text-muted-foreground">
          Trilha não encontrada. Selecione uma nas propriedades do bloco.
        </p>
      </section>
    )
  }
  return (
    <div className="px-4 md:px-8">
      <FeaturedTrailCard trail={trail} onSelect={NOOP_DRAG} />
    </div>
  )
}

export function DestaquesRowBlock() {
  return (
    <div className="px-4 md:px-8">
      <AcademyDestaquesRow onSelectContent={NOOP_DRAG} />
    </div>
  )
}

export function DestaquesAcademiesBlock() {
  return (
    <div className="px-4 md:px-8">
      <DestaquesRow onSelectAcademy={NOOP_DRAG} />
    </div>
  )
}

interface RecommendationsBlockProps {
  title?: string
  subtitle?: string
}

export function RecommendationsBlock({ title, subtitle }: RecommendationsBlockProps) {
  return (
    <section className="my-6 px-4 md:px-8">
      {(title || subtitle) && (
        <div className="mb-3">
          {title && <h2 className="text-foreground text-lg font-bold">{title}</h2>}
          {subtitle && <p className="text-muted-foreground text-xs">{subtitle}</p>}
        </div>
      )}
      <RecommendationsRow onOpenContent={NOOP_DRAG} />
    </section>
  )
}

export function AlertCenterBlockPreview({
  title,
  subtitle,
}: {
  title?: string
  subtitle?: string
}) {
  return (
    <section className="my-6 mx-4 md:mx-8 p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30">
      <div className="flex items-start gap-3">
        <div className="h-9 w-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10.268 21a2 2 0 0 0 3.464 0" />
            <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-foreground">
            {title || "Você tem pendências"}
          </h3>
          <p className="text-xs text-muted-foreground mb-3">
            {subtitle || "Resolva agora para manter seu compliance"}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-2">
              <p className="text-[11px] text-red-300 font-medium mb-0.5">Atrasados</p>
              <p className="text-base font-bold text-foreground">2 cursos</p>
            </div>
            <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-2">
              <p className="text-[11px] text-amber-300 font-medium mb-0.5">Vencendo</p>
              <p className="text-base font-bold text-foreground">2 cursos</p>
            </div>
            <div className="rounded-lg bg-violet-500/10 border border-violet-500/20 px-3 py-2">
              <p className="text-[11px] text-violet-300 font-medium mb-0.5">Pendentes</p>
              <p className="text-base font-bold text-foreground">2 obrigatórios</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function SearchBarBlock({
  placeholder,
  showShortcut,
}: {
  placeholder?: string
  showShortcut?: boolean
}) {
  return (
    <section className="my-6 px-4 md:px-8">
      <div className="rounded-full bg-muted/60 border border-border px-4 py-3 flex items-center gap-2 max-w-2xl mx-auto">
        <Search className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground flex-1">
          {placeholder || "O que você quer aprender hoje?"}
        </span>
        {showShortcut !== false && (
          <kbd className="text-[10px] text-muted-foreground px-1.5 py-0.5 rounded bg-background/60 border border-border">
            ⌘K
          </kbd>
        )}
      </div>
    </section>
  )
}

/** Lista helper: categorias disponíveis para o picker. */
export const ACADEMY_CATEGORY_OPTIONS = academyCategories
