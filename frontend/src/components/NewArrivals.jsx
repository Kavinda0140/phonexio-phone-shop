import { useEffect, useState } from "react";
import { getProducts } from "../services/productService";

const NewArrivals = () => {

  const [products, setProducts] = useState([]);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <section className="container mx-auto px-6 py-20">

      <h2 className="text-4xl font-bold mb-10">
        New Arrivals
      </h2>

      <div className="grid md:grid-cols-4 gap-6">

        {products.map((product) => (

          <div
            key={product.id}
            className="bg-slate-900 rounded-xl p-4"
          >

            <img
              src={product.image}
              alt=""
              className="h-52 mx-auto"
            />

            <h3 className="mt-4 font-bold">
              {product.name}
            </h3>

            <p className="text-purple-400 mt-2">
              Rs.{product.price}
            </p>

          </div>

        ))}

      </div>

    </section>
  );
};

export default NewArrivals;