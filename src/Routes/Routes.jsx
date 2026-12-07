import { createBrowserRouter } from 'react-router';
import Root from '../Root/Root';
import Home from '../components/pages/Home/Home';
import AllLawyers from '../components/pages/AllLawyers/AllLawyers';
import ErrorPage from '../components/pages/ErrorPage';
import Details from '../components/details/Details';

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
        path: 'lawyerDetails/:id',
        loader: lawyersLoader,
        Component: Details,
      },
      {
        path: '*',
        Component: ErrorPage,
      },
    ],
  },
]);
