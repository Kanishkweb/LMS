import { useState } from "react";
import { toast } from "react-hot-toast";
import { BsPersonCircle } from "react-icons/bs";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import HomeLayout from "../Layouts/HomeLayout";
import { createAccount } from "../Redux/Slices/authSlice";

const SignUp = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [previewImage, setPreviewImage] = useState("");
  const [signUpData, setSignUpData] = useState({
    fullName: "",
    email: "",
    password: "",
    avatar: "",
  });

  const handleUserInput = (e) => {
    const { name, value } = e.target;
    setSignUpData({
      ...signUpData,
      [name]: value,
    });
  };

  function getImage(event) {
    event.preventDefault();
    // Getting the image
    const uploadedImage = event.target.files[0];

    if (uploadedImage) {
      setSignUpData({
        ...signUpData,
        avatar: uploadedImage,
      });
      const fileReader = new FileReader();
      fileReader.readAsDataURL(uploadedImage);
      fileReader.addEventListener("load", function () {
        console.log(this.result);
        setPreviewImage(this.result);
      });
    }
  }

  async function createNewAccount(event) {
    event.preventDefault();
    if (
      !signUpData.email ||
      !signUpData.password ||
      !signUpData.fullName ||
      !signUpData.avatar
    ) {
      toast.error("Please fill all the details");
      return;
    }
    //  Cheaking name field length
    if (signUpData.fullName.length > 50) {
      toast.error("Name cannot be more than 50 characters");
      return;
    }
    // Cheaking Valid Email
    if (!signUpData.email.match("^[a-zA-Z0-9+_.-]+@[a-zA-Z0-9.-]+$")) {
      toast.error("Invalid Email Id");
    }
    if (
      !/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/.test(
        signUpData.password
      )
    ) {
      toast.error("Use a Strong Password");
    }

    const formData = new FormData();
    formData.append("fullName", signUpData.fullName);
    formData.append("email", signUpData.email);
    formData.append("password", signUpData.password);
    formData.append("avatar", signUpData.avatar);

    // dispatch create account action
    const response = await dispatch(createAccount(formData));
    if (response?.payload?.success) navigate("/");

    setSignUpData({
      fullName: "",
      email: "",
      password: "",
      avatar: "",
    });
    setPreviewImage("");
  }
  return (
    <HomeLayout>
      <div className="flex items-center justify-center h-[90vh]">
        <form
          noValidate
          onSubmit={createNewAccount}
          className="flex flex-col justify-center gap-3 rounded-lg p-4 text-white w-96 shadow-md bg-blue-900"
        >
          <h1 className="text-center text-2xl font-bold">Registration Page</h1>
          <label htmlFor="image_uploads" className="cursor-pointer">
            {previewImage ? (
              <img
                src={previewImage}
                alt=""
                className="w-24 h-24 rounded-full m-auto"
              />
            ) : (
              <BsPersonCircle className="w-24 h-24 rounded-full m-auto" />
            )}
          </label>
          <input
            type="file"
            className="hidden"
            id="image_uploads"
            name="image_uploads"
            onChange={getImage}
          />

          <div className="flex flex-col gap-1">
            <label htmlFor="fullName" className="font-semibold">
              Full Name
            </label>
            <input
              type="text"
              required
              name="fullName"
              id="fullName"
              placeholder="Enter your FullName"
              className="bg-transparent px-2 py-1 border"
              value={signUpData.fullName}
              onChange={handleUserInput}
            />
          </div>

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
              value={signUpData.email}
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
              value={signUpData.password}
              onChange={handleUserInput}
            />

            <button
              type="submit"
              className="mt-2 bg-yellow-600 hover:bg-yellow-500 transition-all ease-in-out duration-200 font-semibold text-large cursor-pointer my-2 py-2"
            >
              Create Account
            </button>
            <p className="text-center">
              Already have an account ? {" "}
              <Link className=" link text-accent cursor-pointer" to="/login">
                Login
              </Link>
            </p>
          </div>
        </form>
      </div>
    </HomeLayout>
  );
};

export default SignUp;
