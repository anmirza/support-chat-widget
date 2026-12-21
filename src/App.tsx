import SupportChatWidget from './components/support/SupportChatWidget'

// Local demo only: a consumer of the package passes its own user.
const App = () => (
  <SupportChatWidget
    user={{ userId: '00000000-0000-4000-8000-000000000002', name: 'Ahmed Raza', email: 'demo@example.com' }}
  />
)

export default App
