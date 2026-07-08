
import {
  LandingSectionsPanel as DSLandingSectionsPanel,
  type LandingSectionsPanelProps as DSLandingSectionsPanelProps,
} from "@smartleader/ui"
import { LANDING_SECTIONS } from "@/lib/studio/landing-sections"

type LandingSectionsPanelProps = Omit<
  DSLandingSectionsPanelProps,
  "sections"
>

export function LandingSectionsPanel(props: LandingSectionsPanelProps) {
  return <DSLandingSectionsPanel sections={LANDING_SECTIONS} {...props} />
}
