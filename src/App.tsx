import React from 'react';
import IDVFlow from './features/idv/IDVFlow';
import SupportChatWidget from './components/support/SupportChatWidget';

const App: React.FC = () => {
  return (
    <>
      <IDVFlow />
      <SupportChatWidget />
    </>
  );
};

export default App;
