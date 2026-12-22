import { Navigate, Outlet } from 'react-router-dom';
import { getToken } from '@/services/session';

export const RequireAuth = () => (getToken() ? <Outlet /> : <Navigate to="/login" replace />);
