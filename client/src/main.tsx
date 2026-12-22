import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'sonner';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import { QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';

import { QueryPersister } from './lib/queryPersister.ts';
import { AuthProvider } from './context/AuthContext';

import './index.css';

import App from './App.tsx';
import Homepage from './pages/Homepage.tsx';
import SelectedItem from './pages/SelectedItem.tsx';
import Login from './pages/Login.tsx';

import MyAccount from './pages/myaccount/MyAccount.tsx';
import Profile from './pages/myaccount/panel/Profile.tsx';
import Address from './pages/myaccount/panel/Address.tsx';
import Changepassword from './pages/myaccount/panel/Changepassword.tsx';
import Mypurchase from './pages/myaccount/panel/Mypurchase.tsx';

import Mycart from './pages/Mycart.tsx';

import Store from './pages/store/Store.tsx';
import StoreProducts from './pages/store/panels/StoreProducts.tsx';
import StoreDashboard from './pages/store/panels/StoreDashboard.tsx';
import StoreOrders from './pages/store/panels/StoreOrders.tsx';
import StoreShipping from './pages/store/panels/StoreShipping.tsx';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is considered fresh for 5 minutes
      staleTime: 10 * 60 * 1000,

      // Keep inactive queries in cache for 24 hours
      gcTime: 24 * 60 * 60 * 1000,
    },
  },
});

const router = createBrowserRouter([
  {
    element: <App />,
    children: [
      {
        path: '/',
        element: <Homepage />,
      },

      {
        path: '/product',
        element: <SelectedItem />,
      },

      {
        path: 'my-cart',
        element: <Mycart />,
      },

      {
        path: '/store/:storename',
        element: <Store />,
        children: [
          {
            index: true,
            element: <StoreDashboard />,
          },
          {
            path: 'products',
            element: <StoreProducts />,
          },
          {
            path: 'orders',
            element: <StoreOrders />,
          },
          {
            path: 'ship',
            element: <StoreShipping />,
          },
        ],
      },

      {
        path: '/account',
        element: <MyAccount />,
        children: [
          {
            index: true,
            element: <Profile />,
          },
          {
            path: 'address',
            element: <Address />,
          },
          {
            path: 'change-password',
            element: <Changepassword />,
          },
          {
            path: 'purchase',
            element: <Mypurchase />,
          },
        ],
      },

      {
        path: '/login',
        element: <Login />,
      },
    ],
  },
]);

// --------------------------------------
// React Application
// --------------------------------------

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister: QueryPersister,
      }}
    >
      <Toaster />

      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </PersistQueryClientProvider>
  </StrictMode>
);
