const categories = [
  {
    name: "Computing",
    products: 24
  },
  {
    name: "Mobile",
    products: 12
  },
  {
    name: "Audio",
    products: 18
  },
  {
    name: "Home Tech",
    products: 31
  }
];

const Categories = () => {
  return (
    <section className="container mx-auto px-6 py-20">

      <h2 className="text-4xl font-bold mb-10">
        Shop By Ecosystem
      </h2>

      <div className="grid md:grid-cols-4 gap-6">

        {categories.map((item, index) => (

          <div
            key={index}
            className="bg-slate-900 rounded-xl p-8 hover:scale-105 transition"
          >

            <h3 className="text-2xl font-bold">
              {item.name}
            </h3>

            <p className="text-gray-400">
              {item.products} Products
            </p>

          </div>

        ))}

      </div>

    </section>
  );
};

export default Categories;