import { CopilotKitProvider, CopilotChat } from '@copilotkit/react-core/v2'
import '@copilotkit/react-core/v2/styles.css'

export function BrandAgentChat() {
  return <CopilotKitProvider runtimeUrl="/api/copilotkit" agentId="brand">
    <CopilotChat agentId="brand" className="brand-copilot-chat" labels={{
      chatInputPlaceholder: 'Racontez ce que vous voulez créer ou changer…',
      chatInputToolbarSendButtonLabel: 'Envoyer',
      chatInputToolbarStopButtonLabel: 'Arrêter',
      welcomeMessageText: 'Bonjour ! Qu’est-ce qui vous donne envie de travailler sur votre marque aujourd’hui ?',
      chatDisclaimerText: 'Vous gardez la main sur les faits, les décisions et les pistes proposées.',
    }} />
  </CopilotKitProvider>
}
