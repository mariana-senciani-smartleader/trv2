
import { useAdmin } from "@/contexts/admin-context"
import { cn } from "@/lib/utils"

interface AdminCanvasProps {
  children: React.ReactNode
  className?: string
}

export function AdminCanvas({ children, className }: AdminCanvasProps) {
  const { isAdminMode } = useAdmin()

  if (!isAdminMode) return <>{children}</>

  return (
    <div className={cn("relative min-h-[calc(100vh-3rem)]", className)}>
      <div className="admin-canvas-content">
        {children}
      </div>
    </div>
  )
}
