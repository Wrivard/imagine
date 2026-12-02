import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import QuotePage from './quote';

const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });

export default function QuoteRoute() {
  return <QueryClientProvider client={queryClient}><QuotePage /></QueryClientProvider>;
}
