import heroPhone from "../assets/hero.png";

const Hero = () => {
  return (
    <section className="min-h-[85vh] flex items-center">

      <div className="container mx-auto grid lg:grid-cols-2 gap-12 px-6">

        <div>

          <span className="bg-slate-800 px-3 py-1 rounded-full text-green-400 text-sm">
            NEW RELEASE
          </span>

          <h1 className="text-6xl font-extrabold mt-6">
            Nexus Pro
            <span className="text-purple-400"> Ultra</span>
          </h1>

          <p className="text-gray-400 mt-5 leading-8">
            The definitive power-user companion with
            X1 Titanium Chip and Lumina OLED Display.
          </p>

          <div className="flex gap-4 mt-8">

            <button className="bg-purple-400 text-black px-8 py-3 rounded-lg font-bold">
              Shop Now
            </button>

            <button className="border border-cyan-400 text-cyan-400 px-8 py-3 rounded-lg">
              Learn More
            </button>

          </div>

        </div>

        <div className="flex justify-center">

          <img
            src={heroPhone}
            alt=""
            className="w-[450px]"
          />

        </div>

      </div>

    </section>
  );
};

export default Hero;