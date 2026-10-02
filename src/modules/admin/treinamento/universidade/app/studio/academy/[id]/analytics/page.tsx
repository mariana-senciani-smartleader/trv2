import { useParams } from 'next/navigation'
import { UniversityAdmin } from '../../../../../components/studio/admin/UniversityAdmin'

export default function AcademyAnalyticsPage() {
  const { id } = useParams()
  return <UniversityAdmin detailId={String(id ?? '')} />
}
