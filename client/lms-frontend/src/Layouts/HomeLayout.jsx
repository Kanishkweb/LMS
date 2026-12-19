import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { getUserData } from "../Redux/Slices/authSlice";

let sessionSynced = false;

const HomeLayout = ({ children }) => {
  const dispatch = useDispatch();
  const isLoggedIn = useSelector((state) => state?.auth?.isLoggedIn);

  useEffect(() => {
    if (isLoggedIn && !sessionSynced) {
      sessionSynced = true;
      dispatch(getUserData());
    }
    if (!isLoggedIn) {
      sessionSynced = false;
    }
  }, [dispatch, isLoggedIn]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F4EF] dark:bg-[#060608] text-zinc-950 dark:text-zinc-100">
      <Navbar />
      <main className="flex-1 flex flex-col">{children}</main>
      <Footer />
    </div>
  );
};

export default HomeLayout;
