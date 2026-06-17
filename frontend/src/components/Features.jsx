import {
  FaTruck,
  FaShieldAlt,
  FaCheckCircle,
  FaHeadset
} from "react-icons/fa";

const Features = () => {
  return (
    <section className="border-y border-slate-800 py-16">

      <div className="container mx-auto px-6 grid md:grid-cols-4 gap-10">

        <div className="text-center">
          <FaTruck className="mx-auto text-cyan-400 text-3xl" />
          <h3 className="mt-4 font-bold">
            Global Shipping
          </h3>
        </div>

        <div className="text-center">
          <FaShieldAlt className="mx-auto text-purple-400 text-3xl" />
          <h3 className="mt-4 font-bold">
            Secure Checkout
          </h3>
        </div>

        <div className="text-center">
          <FaCheckCircle className="mx-auto text-green-400 text-3xl" />
          <h3 className="mt-4 font-bold">
            2 Year Warranty
          </h3>
        </div>

        <div className="text-center">
          <FaHeadset className="mx-auto text-yellow-400 text-3xl" />
          <h3 className="mt-4 font-bold">
            24/7 Support
          </h3>
        </div>

      </div>

    </section>
  );
};

export default Features;