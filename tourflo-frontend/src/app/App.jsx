
import { AuthProvider } from '../context/AuthContext';
import AppShell from './AppShell';

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
