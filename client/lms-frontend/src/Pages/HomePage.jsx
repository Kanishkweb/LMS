import { Link } from "react-router-dom";

import HomePageMainImage from "../assets/Images/homePageMainImage.png";
import HomeLayout from "../Layouts/HomeLayout";

function HomePage() {
  return (
    <HomeLayout>
      <div className="pt-10 text-white flex items-center justify-center gap-10 mx-16 h-[90vh]">
        <div className="w-1/2 space-y-6">
          <h1 className="text-5xl font-semibold">
            Find Out Best
            <span className="text-yellow-500 font-bold">Online Courses</span>
          </h1>
          <p className="text-xl text-gray-200">
            We have a large library of courses taught by highly skilled and
            qualified faculties at
          </p>

          <div className="space-x-6 absolute">
            <Link to="/courses">
              <button className="btn btn-warning m-3 sm:m-0 relative left-0">
                Explore Courses
              </button>
              {/* <button className="bg-yellow-500 px-5 py-3 rounded-md font-semibold text-lg cursor-pointer"></button> */}
            </Link>
            <Link to="/contact">
              <button className="btn btn-warning btn-outline m-3 relative left-0 sm:m-0">
                Contact Us
              </button>
              {/* <button className="bg-yellow-500 px-5 py-3 rounded-md font-semibold text-lg cursor-pointer"></button> */}
            </Link>
          </div>
        </div>

        <div className="w-1/2 flex items-center justify-center">
          {/* Todo Bring Images from assests folder  */}
          <img src={HomePageMainImage} alt="HomePageImagge" />
        </div>
      </div>
    </HomeLayout>
  );
}

export default HomePage;
