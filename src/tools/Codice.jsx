import ToolShell from './ToolShell.jsx'
import Placeholder from './Placeholder.jsx'
import { toolById } from './registry.js'

const tool = toolById('codice')

export default function Codice() {
  return (
    <ToolShell tool={tool}>
      <Placeholder tool={tool} />
    </ToolShell>
  )
}
