import { useState } from "react";
import { toast } from "react-hot-toast";
import { BsPersonCircle } from "react-icons/bs";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import HomeLayout from "../Layouts/HomeLayout";
import { login } from "../Redux/Slices/authSlice";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  // const [previewImage, setPreviewImage] = useState("");/
  const [LoginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const handleUserInput = (e) => {
    const { name, value } = e.target;
    setLoginData({
      ...LoginData,
      [name]: value,
    });
  };

  async function onLogin(event) {
    event.preventDefault();
    if (!LoginData.email || !LoginData.password) {
      toast.error("Please fill all the details");
      return;
    }

    // Cheaking Valid Email
    if (!LoginData.email.match("^[a-zA-Z0-9+_.-]+@[a-zA-Z0-9.-]+$")) {
      toast.error("Invalid Email Id");
    }

    // dispatch create account action
    const response = await dispatch(login(LoginData));
    if (response?.payload?.success) navigate("/");

    setLoginData({
      email: "",
      password: "",
    });
  }
  return (
    <HomeLayout>
      <div className="flex items-center justify-center h-[90vh]">
        <form
          noValidate
          onSubmit={onLogin}
          className="flex flex-col justify-center gap-3 rounded-lg p-4 text-white w-96 shadow-md bg-blue-900"
        >
          <h1 className="text-center text-2xl font-bold">Login Page</h1>
          <label htmlFor="image_uploads" className="">
            <BsPersonCircle className="w-24 h-24 rounded-full m-auto" />
          </label>
          <input
            type="none"
            className="hidden"
            id="image_uploads"
            name="image_uploads"
          />

          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="font-semibold">
              Email
            </label>
            <input
              type="text"
              required
              name="email"
              id="email"
              placeholder="Enter your Email"
              className="bg-transparent px-2 py-1 border"
              value={LoginData.email}
              onChange={handleUserInput}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="password" className="font-semibold">
              Password
            </label>
            <input
              type="password"
              required
              name="password"
              id="password"
              placeholder="Enter Password"
              className="bg-transparent px-2 py-1 border"
              value={LoginData.password}
              onChange={handleUserInput}
            />

            <button
              type="submit"
              className="mt-2 bg-yellow-600 hover:bg-yellow-500 transition-all ease-in-out duration-200 font-semibold text-large cursor-pointer my-2 py-2"
            >
              Login Account
            </button>
            <p className="text-center ">
              Do not have an account ?<Link className=" link text-accent cursor-pointer" to="/signup">SignUp</Link>
            </p>
          </div>
        </form>
      </div>
    </HomeLayout>
  );
};

export default Login;
