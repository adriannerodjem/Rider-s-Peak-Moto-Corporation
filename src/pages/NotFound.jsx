import { Link } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Workspace' }, { label: 'Not found' }]}
        title="Page not found"
        subtitle="The screen you are looking for is not part of this demo workspace."
      />
      <Card className="mt-7 flex max-w-[560px] flex-col items-start gap-4 p-6">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-paper text-[#8a94a0]">
          <Compass size={20} />
        </span>
        <div>
          <h2 className="text-[16px] font-semibold text-ink">This route does not exist</h2>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            Use the workspace navigation to return to an available screen.
          </p>
        </div>
        <Link to="/">
          <Button arrow>Back to overview</Button>
        </Link>
      </Card>
    </div>
  )
}
