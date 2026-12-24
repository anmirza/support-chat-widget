import SupportChatWidget from './components/support/SupportChatWidget'
import type { SupportChatUser } from './services/supportChatApi'

const params = new URLSearchParams(window.location.search)
const demoUser: SupportChatUser = {
  userId: params.get('userId') ?? 'b3f1c2d4-5e6f-4a7b-8c9d-0e1f2a3b4c5d',
  name: params.get('name') ?? 'Jane Doe',
  email: params.get('email') ?? 'jane@example.com',
}

const App = () => <SupportChatWidget user={demoUser} apiUrl={params.get('apiUrl') ?? undefined} />

export default App
