import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import App from './App';
import ConnectPage from './ConnectPage';
import OverviewPage from './OverviewPage';
import AdminLayout from './admin/AdminLayout';
import DashboardPage from './admin/DashboardPage';
import ComposePage from './admin/ComposePage';
import PostsPage from './admin/PostsPage';
import ContactsPage from './admin/ContactsPage';
import ImagesPage from './admin/ImagesPage';
import CommentsPage from './admin/CommentsPage';
import StoryEditorApp from './admin/editor/StoryEditorApp';
import BlogIndexPage from './blog/BlogIndexPage';
import BlogPostPage from './blog/BlogPostPage';
import NewsletterPage from './newsletter/NewsletterPage';
const KeystaticApp = lazy(() => import('./keystatic/KeystaticApp'));

function Editor() {
  return (
    <Suspense fallback={<p>Loading editor…</p>}>
      <KeystaticApp />
    </Suspense>
  );
}

const router = createBrowserRouter([
  { path: '/', element: <App /> },
  { path: '/connect', element: <ConnectPage /> },
  { path: '/overview', element: <OverviewPage /> },
  { path: '/blog', element: <BlogIndexPage /> },
  { path: '/blog/:slug', element: <BlogPostPage /> },
  { path: '/admin/editor', element: <StoryEditorApp /> },
  { path: '/admin/editor/:id', element: <StoryEditorApp /> },
  { path: '/newsletter', element: <NewsletterPage /> },
  { path: '/keystatic/*', element: <Editor /> },
  { path: '/keystatic', element: <Editor /> },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'compose', element: <ComposePage /> },
      { path: 'compose/:id', element: <ComposePage /> },
      { path: 'posts', element: <PostsPage /> },
      { path: 'contacts', element: <ContactsPage /> },
      { path: 'images', element: <ImagesPage /> },
      { path: 'comments', element: <CommentsPage /> },
    ],
  },
]);

export default router;
