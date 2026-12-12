import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import BlogDetails from './pages/BlogDetails';
import CreateBlog from './pages/CreateBlog';
import EditBlog from './pages/EditBlog';
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import AdminBlogs from './pages/AdminBlogs';

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
      <header>
        <Navbar />
      </header>
      <main className="flex-grow container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/blog/:id" element={<BlogDetails />} />
          
          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/create" element={<CreateBlog />} />
            <Route path="/edit/:id" element={<EditBlog />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/profile/edit" element={<EditProfile />} />
          </Route>

          {/* Admin Routes */}
          <Route element={<AdminRoute />}>
            <Route path="/admin/blogs" element={<AdminBlogs />} />
          </Route>
        </Routes>
      </main>
      <footer className="bg-white border-t border-gray-200 py-8 mt-auto">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} TechTales. All rights reserved.
          </p>
          <p className="text-xs text-gray-400 mt-2">
            A community-driven platform for tech stories, tutorials, and insights.
          </p>
          <p className="text-xs text-gray-500 mt-2">
            Built by{' '}
            <a
              href="https://premnanda.vercel.app/"
              target="_blank"
              rel="author noopener noreferrer"
              className="font-medium text-indigo-600 hover:text-indigo-700 hover:underline transition-colors"
            >
              Prem Nanda
            </a>
          </p>
        </div>
      </footer>
      <Toaster position="bottom-right" reverseOrder={false} />
    </div>
  );
}

export default App;

