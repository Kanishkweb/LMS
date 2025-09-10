import "./App.css";

import { Toaster } from "react-hot-toast";
import { Route, Routes } from "react-router-dom";

import RequireAuth from "./components/Auth/RequireAuth";
import AboutUs from "./Pages/AboutUs";
import Contact from "./Pages/Contact";
import CourseDescription from "./Pages/Course/CourseDescription";
import CourseList from "./Pages/Course/CourseList";
import CreateCourse from "./Pages/Course/CreateCourse";
import UpdateCourse from "./Pages/Course/UpdateCourse.jsx";
import AddLecture from "./Pages/Dashboard/AddLecture.jsx";
import AdminDashboard from "./Pages/Dashboard/AdminDashboard.jsx";
import DisplayLecuture from "./Pages/Dashboard/DisplayLecuture.jsx";
import MakeUserRoleAdmin from "./Pages/Dashboard/MakeUserRoleAdmin.jsx";
import HomePage from "./Pages/HomePage";
import Login from "./Pages/Login";
import NotFound from "./Pages/NotFound";
import Cheakout from "./Pages/Payment/Cheakout";
import CheckoutSuccess from "./Pages/Payment/CheckoutSuccess";
import SignUp from "./Pages/SignUp";
import ChangePassword from "./Pages/User/ChangePassword.jsx";
import EditProfile from "./Pages/User/EditProfile";
import Profile from "./Pages/User/Profile";
function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />}></Route>
        <Route path="/about" element={<AboutUs />}></Route>
        <Route path="/signup" element={<SignUp />}></Route>
        <Route path="/login" element={<Login />}></Route>
        <Route path="/courses" element={<CourseList />}></Route>
        <Route path="/contact" element={<Contact />}></Route>
        <Route path="/user/profile" element={<Profile />} />
        <Route path="/user/editprofile" element={<EditProfile />} />
        <Route path="/checkout" element={<Cheakout />} />
        <Route path="/checkout/success" element={<CheckoutSuccess />} />

        <Route element={<RequireAuth allowedRoles={["ADMIN", "USER"]} />}>
          <Route path="/course/displaylectures" element={<DisplayLecuture />} />
          <Route
            path="/course/description"
            element={<CourseDescription />}
          ></Route>
          <Route path="/changepassword" element={<ChangePassword />}></Route>
        </Route>

        <Route element={<RequireAuth allowedRoles={["ADMIN"]} />}>
          <Route path="/course/create" element={<CreateCourse />} />
          <Route path="/course/addlecture" element={<AddLecture />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/course/updateCourse" element={<UpdateCourse />} />
          <Route path="/admin/role" element={<MakeUserRoleAdmin />} />
        </Route>

        <Route path="*" element={<NotFound />}></Route>
      </Routes>
      <Toaster />
    </>
  );
}

export default App;
