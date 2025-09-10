import { useState } from "react";
import { toast } from "react-hot-toast";
import { AiOutlineArrowLeft } from "react-icons/ai";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import HomeLayout from "../../Layouts/HomeLayout";
import { changeUserRole } from "../../Redux/Slices/authSlice";
const MakeUserRoleAdmin = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [data, setData] = useState({
    email: "",
  });

  async function handleRoleChange(e) {
    e.preventDefault();

    if (!data) {
      toast.error("Please Enter an Email");
      return;
    }
    console.log(data);
    const response = await dispatch(changeUserRole(data));
    if (response?.payload?.success) {
      setData({ email: "" });
      navigate("/admin/dashboard");
    }
  }
  return (
    <HomeLayout>
      <div className="flex items-center justify-center h-[100vh]">
        <form
          onSubmit={handleRoleChange}
          className="flex flex-col justify-center gap-5 rounded-lg p-4 text-white w-[700px] my-10 shadow-[0_0_10px_black] relative"
        >
          <Link
            className="absolute top-8 text-2xl link text-accent cursor-pointer"
            to="/admin/dashboard"
          >
            <AiOutlineArrowLeft />
          </Link>

          <h1 className="text-center text-2xl font-bold">Change User Role</h1>

          <div className="flex flex-col gap-1">
            <label className="text-lg font-semibold" htmlFor="email">
              Enter User Email
            </label>
            <input
              required
              type="email"
              name="email"
              id="email"
              placeholder="Enter user email"
              className="bg-transparent px-2 py-1 border"
              value={data.email}
              onChange={(e) => setData({ ...data, email: e.target.value })}
            />
          </div>

          <button
            type="submit"
            className="w-full py-2 rounded-sm font-semibold text-lg cursor-pointer bg-yellow-600 hover:bg-yellow-500 transition-all ease-in-out duration-300"
          >
            Change Role
          </button>
        </form>
      </div>
    </HomeLayout>
  );
};

export default MakeUserRoleAdmin;
