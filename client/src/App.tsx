import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <main className="mx-auto flex min-h-screen max-w-5xl items-center px-6 py-12">
        <h1 className="text-2xl font-semibold text-primary">
          Clinic Management
        </h1>
      </main>
    ),
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
