import ToolShell from './ToolShell.jsx'
import Placeholder from './Placeholder.jsx'
import { toolById } from './registry.js'

const tool = toolById('trazo')

export default function Trazo() {
  return (
    <ToolShell tool={tool}>
      <Placeholder tool={tool} />
    </ToolShell>
  )
}
