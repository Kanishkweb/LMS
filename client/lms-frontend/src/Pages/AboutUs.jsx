import AboutMainImage from "../assets/Images/aboutMainImage.png";
import CarouselSlide from "../components/CarouselSlide";
import { celebrities } from "../Constants/CelebrityData";
import HomeLayout from "../Layouts/HomeLayout";
function AboutUs() {

  return (
    <HomeLayout>
      <div className="pl-20 pt-20 flexflex-col text-white">
        <div className="flex items-center gap-5 mx-10">
          <section className="w-1/2 space-y-10">
            <h1 className="text-5xl text-yellow-500 font-semibold">
              Affordable and Quality Education
            </h1>
            <p className="text-xl text-gray-200">
              Our Goal is to provide affordable and quality education to the
              world. We are providing the platfrom for the aspiring teacher and
              students to share their skills and creativity and Knowledge to
              each other 🇹🇬 empover the contribute and wellness.
            </p>
          </section>
          <div className="w-1/2">
            <img
              id="test1"
              className="drop-shadow-2xl"
              style={{ filter: "drop-shadow(0px 10px 10px rgb(0,0,0))" }}
              src={AboutMainImage}
              alt="aboutMainImage"
            />
          </div>
        </div>

        {/* Carousel Component From Daisi Ui  */}

        <div className="carousel m-auto w-1/2 my-16">
          {celebrities &&
            celebrities.map((celebrity) => (
              <CarouselSlide
                {...celebrity}
                key={celebrity.slideNumber}
                totalSlides={celebrities.length}
              />
            ))}
        </div>
      </div>
    </HomeLayout>
  );
}

export default AboutUs;
