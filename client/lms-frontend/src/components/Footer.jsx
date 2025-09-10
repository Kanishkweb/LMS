import { BsFacebook, BsInstagram, BsLinkedin, BsTwitter } from "react-icons/bs";

function Footer() {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  function handleClick() {}
  return (
    <>
      <footer className="py-5 relative left-0 bottom-0 h-[10vh] flex flex-col sm:flex-row items-center justify-between text-white bg-gray-800 sm:px-20 ">
        <section className="text-lg">
          Copyright {year} | All rights reserved
        </section>
        <section className="flex items-center justify-center gap-5 text-2xl text-white">
          <a
            href="https://www.facebook.com/virat.kohli/"
            className="hover:text-yellow-500 transition-all ease-in-out duration-300 cursor-pointer"
          >
            <BsFacebook onClick={handleClick} />
          </a>
          <a
            href="https://www.instagram.com/virat.kohli/"
            className="hover:text-yellow-500 transition-all ease-in-out duration-300 cursor-pointer"
          >
            <BsInstagram />
          </a>
          <a
            href="https://www.linkedin.com/in/virat-kohli-693844166/?originalSubdomain=in"
            className="hover:text-yellow-500 transition-all ease-in-out duration-300 cursor-pointer"
          >
            <BsLinkedin />
          </a>
          <a
            href="https://twitter.com/imVkohli?ref_src=twsrc%5Egoogle%7Ctwcamp%5Eserp%7Ctwgr%5Eauthor"
            className="hover:text-yellow-500 transition-all ease-in-out duration-300 cursor-pointer"
          >
            <BsTwitter />
          </a>
        </section>
      </footer>
    </>
  );
}

export default Footer;
