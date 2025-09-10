import { useEffect, useState } from "react";
import { AiOutlineArrowLeft } from "react-icons/ai";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

import HomeLayout from "../../Layouts/HomeLayout";
import { changePassword } from "../../Redux/Slices/authSlice";

const ChangePassword = () => {
  const navigate = useNavigate();
  const { _id } = useSelector((state) => state.auth.data);
  console.log(`The id is : ${_id}`);
  const dispatch = useDispatch();

  const [data, setData] = useState({
    oldPassword: "",
    newPassword: "",
    _id,
  });

  // For Input Fileds changing the value

  function handleInputChange(event) {
    const { name, value } = event.target;
    setData({ ...data, [name]: value });
  }

  // Function for the Submission of the form
  const handleChangePassword = async (event) => {
    event.preventDefault();
    await dispatch(changePassword(data));
    navigate("/");
  };
  useEffect(() => {
    console.log("Investigation start");
  }, []);

  return (
    <HomeLayout>
      <div className="flex items-center justify-center h-[100vh]">
        <form
          onSubmit={handleChangePassword}
          className="flex flex-col justify-center gap-5 rounded-lg p-4 text-white w-80 h-[26rem] shadow-[0_0_10px_black]"
        >
          <h1 className="text-center text-2xl font-bold">Change Password</h1>

          <div className="flex flex-col gap-1">
            <label className="text-lg font-semibold" htmlFor="oldPassword">
              Old Password
            </label>
            <input
              required
              type="password"
              name="oldPassword"
              id="oldPassword"
              placeholder="Enter your old password"
              className="bg-transparent px-2 py-1 border"
              value={data.oldPassword}
              onChange={handleInputChange}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-lg font-semibold" htmlFor="newPassword">
              New Password
            </label>
            <input
              required
              type="password"
              name="newPassword"
              id="newPassword"
              placeholder="Enter your new password"
              className="bg-transparent px-2 py-1 border"
              value={data.newPassword}
              onChange={handleInputChange}
            />
          </div>

          <Link to={"/user/profile"}>
            <p className="link text-accent cursor-pointer flex items-center justify-center w-full gap-2">
              <AiOutlineArrowLeft /> Back to Profile
            </p>
          </Link>

          <button
            className="w-full bg-yellow-600 hover:bg-yellow-500 transition-all ease-in-out duration-300 rounded-sm py-2 font-semibold text-lg cursor-pointer"
            type="submit"
          >
            Change Password
          </button>
        </form>
      </div>
    </HomeLayout>
  );
};

export default ChangePassword;
