import type { Metadata } from 'next';
import { AgentLayoutClient } from './AgentLayoutClient';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AgentLayout({ children }: { children: React.ReactNode }) {
  return <AgentLayoutClient>{children}</AgentLayoutClient>;
}
