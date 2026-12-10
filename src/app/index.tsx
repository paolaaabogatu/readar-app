import { Redirect } from 'expo-router';

import { useAuth } from '@/context/auth-context';
import { HelloPage } from '@/pages/auth';

/**
 * Prima pagină („/”). E mereu disponibilă, ca aplicația să aibă întotdeauna de unde porni:
 * logată → Acasă; nelogată → „Salut! Hai să citim.”.
 * (Când „/” era ascunsă pentru cine e logat, pornirea cu o sesiune salvată dădea „Unmatched Route”.)
 */
export default function Index() {
  const { session } = useAuth();
  if (session) return <Redirect href="/home" />;
  return <HelloPage />;
}
