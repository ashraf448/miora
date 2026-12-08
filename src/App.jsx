import { Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { MotionConfig } from "framer-motion";

import Layout from "./layout/Layout";
import AuthLayout from "./pages/Auth/AuthLayout";
import ErrorPage from "./common/ErrorPage/ErrorPage";
import RequireAuth from "./common/RequireAuth/RequireAuth";
import PageSkeleton from "./common/Skeleton/PageSkeleton";
import {
  Home,
  Addiction,
  Awareness,
  ArticleDetails,
  MediaPage,
  Relax,
  Assessments,
  Ai,
  Journal,
  Account,
  About,
  Help,
  Contact,
  Legal,
  Login,
  Register,
  ForgotPassword,
  VerifyOtp,
  ResetPassword,
  AdminLayout,
  AdminDashboard,
  AdminList,
  AdminForm,
} from "./routes/lazyPages";

// الـ router لازم يتعمل مرة واحدة برّه الـ component،
// وإلا بيتعاد إنشاؤه مع كل render وبيضيّع حالة الصفحات.
const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        // errorElement هنا عشان الـ Navbar والـ Footer يفضلوا ظاهرين وقت الخطأ
        errorElement: <ErrorPage />,
        children: [
          { index: true, element: <Home /> },
          { path: "addiction", element: <RequireAuth><Addiction /></RequireAuth> },
          { path: "awareness", element: <RequireAuth><Awareness /></RequireAuth> },
          { path: "awareness/video/:id", element: <RequireAuth><MediaPage /></RequireAuth> },
          { path: "awareness/:id", element: <RequireAuth><ArticleDetails /></RequireAuth> },
          { path: "relax", element: <RequireAuth><Relax /></RequireAuth> },
          { path: "assessments", element: <RequireAuth><Assessments /></RequireAuth> },
          { path: "ai", element: <RequireAuth><Ai /></RequireAuth> },
          { path: "journal", element: <RequireAuth><Journal /></RequireAuth> },
          { path: "about", element: <RequireAuth><About /></RequireAuth> },
          { path: "help", element: <RequireAuth><Help /></RequireAuth> },
          { path: "contact", element: <RequireAuth><Contact /></RequireAuth> },
          { path: "privacy", element: <Legal type="privacy" /> },
          { path: "terms", element: <Legal type="terms" /> },
          { path: "account", element: <Account /> },
          {
            path: "admin",
            element: <AdminLayout />,
            children: [
              { index: true, element: <AdminDashboard /> },
              { path: ":resource", element: <AdminList /> },
              { path: ":resource/new", element: <AdminForm /> },
              { path: ":resource/:id", element: <AdminForm /> },
            ],
          },
          {
            // صفحات الدخول جوّه الـ Layout عشان الـ Navbar والـ Footer يظهروا
            element: <AuthLayout />,
            children: [
              { path: "login", element: <Login /> },
              { path: "register", element: <Register /> },
              { path: "forgot-password", element: <ForgotPassword /> },
              { path: "verify-otp", element: <VerifyOtp /> },
              { path: "reset-password", element: <ResetPassword /> },
            ],
          },
          { path: "*", element: <ErrorPage notFound /> },
        ],
      },
    ],
  },
]);

export default function App() {
  return (
    // reducedMotion="user" => لو المستخدم مفعّل "تقليل الحركة" في جهازه، الحركات بتتعطّل تلقائيًا
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<PageSkeleton />}>
        <RouterProvider router={router} />
      </Suspense>
    </MotionConfig>
  );
}
