import ToolShell from './ToolShell.jsx'
import Placeholder from './Placeholder.jsx'
import { toolById } from './registry.js'

const tool = toolById('folio')

export default function Folio() {
  return (
    <ToolShell tool={tool}>
      <Placeholder tool={tool} />
    </ToolShell>
  )
}
