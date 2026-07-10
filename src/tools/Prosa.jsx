import ToolShell from './ToolShell.jsx'
import Placeholder from './Placeholder.jsx'
import { toolById } from './registry.js'

const tool = toolById('prosa')

export default function Prosa() {
  return (
    <ToolShell tool={tool}>
      <Placeholder tool={tool} />
    </ToolShell>
  )
}
