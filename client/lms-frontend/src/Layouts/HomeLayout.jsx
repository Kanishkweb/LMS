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
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#080c14] text-slate-900 dark:text-slate-100">
      <Navbar />
      <main className="flex-1 flex flex-col">{children}</main>
      <Footer />
    </div>
  );
};

export default HomeLayout;
