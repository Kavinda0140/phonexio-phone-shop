import { Link } from "react-router-dom";
import { FaShoppingCart, FaUserCircle } from "react-icons/fa";

const Navbar = () => {
  return (
    <header className="sticky top-0 z-50 bg-[#081120] border-b border-gray-800">
      <div className="container mx-auto flex items-center justify-between px-6 py-4">

        <Link
          to="/"
          className="text-3xl font-extrabold text-purple-300"
        >
          PhoneXio
        </Link>

        <nav className="hidden md:flex gap-8 text-sm">
          <Link to="/">iOS</Link>
          <Link to="/">Android</Link>
          <Link to="/">Accessories</Link>
          <Link to="/">Refurbished</Link>
        </nav>

        <div className="flex items-center gap-4">

          <input
            type="text"
            placeholder="Search Devices..."
            className="hidden md:block bg-slate-800 px-4 py-2 rounded-full outline-none"
          />

          <FaShoppingCart size={20} />

          <FaUserCircle size={22} />

        </div>

      </div>
    </header>
  );
};

export default Navbar;