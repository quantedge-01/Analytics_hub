import { useState, type FC } from 'react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import ChatArea from './components/ChatArea'
import RightPanel from './components/RightPanel'
import { useChat } from './hooks/useChat'

const App: FC = () => {
  const [activeDept, setActiveDept] = useState<string | null>(null)
  const { messages, isLoading, error, sendMessage, stopStreaming, clearMessages } = useChat()

  return (
    <div style={styles.app}>
      <Navbar
        activeDept={activeDept}
        onDeptChange={setActiveDept}
        onClear={clearMessages}
      />
      <div style={styles.body}>
        <Sidebar onQuery={sendMessage} />
        <ChatArea
          messages={messages}
          isLoading={isLoading}
          error={error}
          onSend={sendMessage}
          onStop={stopStreaming}
        />
        <RightPanel />
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  app: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    background: 'var(--bg-primary)',
  },
  body: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
  },
}

export default App
