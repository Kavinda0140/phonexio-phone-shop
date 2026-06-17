import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import NewArrivals from "../components/NewArrivals";
import Categories from "../components/Categories";
import Features from "../components/Features";
import Footer from "../components/Footer";

const Home = () => {
  return (
    <>
      <Navbar />
      <Hero />
      <NewArrivals />
      <Categories />
      <Features />
      <Footer />
    </>
  );
};

export default Home;