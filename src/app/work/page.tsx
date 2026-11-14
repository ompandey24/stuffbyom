import type { Metadata } from 'next';
import WorkPage from '@/components/WorkPage';

export const metadata: Metadata = { title: 'All work — Video Editing Studio' };

export default function Page() {
  return <WorkPage />;
}
