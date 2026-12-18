import "./App.css";

import { Toaster } from "react-hot-toast";
import { Route, Routes } from "react-router-dom";

import NotRequireAuth from "./components/Auth/NotRequireAuth";
import RequireAuth from "./components/Auth/RequireAuth";
import AboutUs from "./Pages/AboutUs";
import VerifyCertificate from "./Pages/Certificate/VerifyCertificate";
import Contact from "./Pages/Contact";
import CourseDescription from "./Pages/Course/CourseDescription";
import CourseList from "./Pages/Course/CourseList";
import CreateCourse from "./Pages/Course/CreateCourse";
import UpdateCourse from "./Pages/Course/UpdateCourse.jsx";
import AddLecture from "./Pages/Dashboard/AddLecture.jsx";
import AdminDashboard from "./Pages/Dashboard/AdminDashboard.jsx";
import DisplayLecture from "./Pages/Dashboard/DisplayLecture.jsx";
import MakeUserRoleAdmin from "./Pages/Dashboard/MakeUserRoleAdmin.jsx";
import Denied from "./Pages/Denied";
import ForgotPassword from "./Pages/ForgotPassword";
import HomePage from "./Pages/HomePage";
import Login from "./Pages/Login";
import NotFound from "./Pages/NotFound";
import Checkout from "./Pages/Payment/Checkout";
import CheckoutFail from "./Pages/Payment/CheckoutFail";
import CheckoutSuccess from "./Pages/Payment/CheckoutSuccess";
import ResetPassword from "./Pages/ResetPassword";
import SignUp from "./Pages/SignUp";
import ChangePassword from "./Pages/User/ChangePassword.jsx";
import EditProfile from "./Pages/User/EditProfile";
import Profile from "./Pages/User/Profile";

function App() {
  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/courses" element={<CourseList />} />
        <Route path="/course/description" element={<CourseDescription />} />
        <Route path="/course/displaylectures" element={<DisplayLecture />} />
        <Route path="/verify/:certificateId" element={<VerifyCertificate />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/denied" element={<Denied />} />

        {/* Guest-only Auth Routes */}
        <Route element={<NotRequireAuth />}>
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route
            path="/password/reset/:resetToken"
            element={<ResetPassword />}
          />
        </Route>

        {/* Authenticated User + Admin Routes */}
        <Route element={<RequireAuth allowedRoles={["ADMIN", "USER"]} />}>
          <Route path="/user/profile" element={<Profile />} />
          <Route path="/user/editprofile" element={<EditProfile />} />
          <Route path="/changepassword" element={<ChangePassword />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/checkout/success" element={<CheckoutSuccess />} />
          <Route path="/checkout/fail" element={<CheckoutFail />} />
        </Route>

        {/* Admin-only Routes */}
        <Route element={<RequireAuth allowedRoles={["ADMIN"]} />}>
          <Route path="/course/create" element={<CreateCourse />} />
          <Route path="/course/addlecture" element={<AddLecture />} />
          <Route path="/course/updateCourse" element={<UpdateCourse />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/role" element={<MakeUserRoleAdmin />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: "12px",
            background: "#101622",
            color: "#f8fafc",
            border: "1px solid rgba(148, 163, 184, 0.2)",
          },
        }}
      />
    </>
  );
}

export default App;
