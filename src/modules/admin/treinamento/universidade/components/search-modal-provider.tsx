
import { SearchModalProvider, useSearchModal } from "@/contexts/search-modal-context"
import { SearchModal } from "@/components/search-modal"

function SearchModalMount() {
  const { isOpen, openSearchModal, closeSearchModal } = useSearchModal()
  return (
    <SearchModal
      open={isOpen}
      onOpenChange={(next) => (next ? openSearchModal() : closeSearchModal())}
    />
  )
}

export function SearchModalProviderWrapper({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SearchModalProvider>
      {children}
      <SearchModalMount />
    </SearchModalProvider>
  )
}
