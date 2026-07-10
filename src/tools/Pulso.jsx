import ToolShell from './ToolShell.jsx'
import Placeholder from './Placeholder.jsx'
import { toolById } from './registry.js'

const tool = toolById('pulso')

export default function Pulso() {
  return (
    <ToolShell tool={tool}>
      <Placeholder tool={tool} />
    </ToolShell>
  )
}
