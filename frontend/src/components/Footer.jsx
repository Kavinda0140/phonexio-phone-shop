const Footer = () => {
  return (
    <footer className="bg-slate-900 py-16">

      <div className="container mx-auto px-6 grid md:grid-cols-4 gap-10">

        <div>
          <h2 className="text-3xl font-bold text-purple-400">
            PhoneXio
          </h2>

          <p className="text-gray-400 mt-4">
            Premium mobile shopping experience.
          </p>
        </div>

        <div>
          <h3 className="font-bold mb-4">
            Company
          </h3>

          <ul className="space-y-2">
            <li>About</li>
            <li>Careers</li>
            <li>Press</li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold mb-4">
            Support
          </h3>

          <ul className="space-y-2">
            <li>Privacy</li>
            <li>Shipping</li>
            <li>Contact</li>
          </ul>
        </div>

        <div>

          <h3 className="font-bold mb-4">
            Newsletter
          </h3>

          <input
            type="email"
            placeholder="Your Email"
            className="w-full p-3 rounded bg-slate-800"
          />

        </div>

      </div>

    </footer>
  );
};

export default Footer;