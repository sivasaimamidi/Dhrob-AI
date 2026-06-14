import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useConversationStore } from '../stores/conversationStore';
import AppShell from '../components/Layout/AppShell';

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const loadConversation = useConversationStore((s) => s.loadConversation);
  const loadConversations = useConversationStore((s) => s.loadConversations);
  const setActiveConversation = useConversationStore((s) => s.setActiveConversation);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (id) {
      loadConversation(id);
    } else {
      setActiveConversation(null);
    }
  }, [id, loadConversation, setActiveConversation]);

  return <AppShell />;
}
