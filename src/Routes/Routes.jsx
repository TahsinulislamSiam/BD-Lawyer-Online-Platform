import { createBrowserRouter } from 'react-router';
import Root from '../Root/Root';
import Home from '../components/pages/Home/Home';
import AllLawyers from '../components/pages/AllLawyers/AllLawyers';
import ErrorPage from '../components/pages/ErrorPage';
import Details from '../components/details/Details';
import BookConsultation from '../components/pages/BookConsultation/BookConsultation';
import MyBookings from '../components/pages/MyBookings/MyBookings';
import AdminLogin from '../components/pages/Admin/AdminLogin';
import AdminDashboard from '../components/pages/Admin/AdminDashboard';

const lawyersLoader = async () => {
  const res = await fetch('/lawyerData.json');
  if (!res.ok) throw new Response('Could not load lawyers', { status: res.status });
  return res.json();
};

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Root,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        loader: lawyersLoader,
        Component: Home,
      },
      {
        path: 'lawyers',
        loader: lawyersLoader,
        Component: AllLawyers,
      },
      {
        path: 'appointment',
        loader: lawyersLoader,
        Component: BookConsultation,
      },
      {
        path: 'bookings',
        loader: lawyersLoader,
        Component: MyBookings,
      },
      {
        path: 'lawyerDetails/:id',
        loader: lawyersLoader,
        Component: Details,
      },
      {
        path: 'admin/login',
        Component: AdminLogin,
      },
      {
        path: 'admin',
        loader: lawyersLoader,
        Component: AdminDashboard,
      },
      {
        path: '*',
        Component: ErrorPage,
      },
    ],
  },
]);
