import React from "react";
import Slider from "react-slick";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const Hero = () => {
  const slides = [
    {
      img: "/src/assets/image1.jpg",
      title: "Celebrate with Colorful Crackers",
      text: "Bring joy to your festival with vibrant and safe crackers!",
    },
    {
      img: "/src/assets/image2.jpg",
      title: "Light Up Your Night",
      text: "Experience the magic of fireworks that sparkle in the sky.",
    },
    {
      img: "/src/assets/image3.jpg",
      title: "Eco-Friendly Celebration",
      text: "Enjoy pollution-free crackers for a safer environment.",
    },
  ];

  // Custom arrow components
  const NextArrow = ({ onClick }) => (
    <button
      onClick={onClick}
      className="absolute right-6 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full"
    >
      <ChevronRight size={28} />
    </button>
  );

  const PrevArrow = ({ onClick }) => (
    <button
      onClick={onClick}
      className="absolute left-6 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full"
    >
      <ChevronLeft size={28} />
    </button>
  );

  const settings = {
    dots: true,
    infinite: true,
    speed: 800,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 4000,
    pauseOnHover: true,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    appendDots: (dots) => (
      <div
        style={{
          position: "absolute",
          bottom: "20px",
          width: "100%",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <ul className="flex gap-2">{dots}</ul>
      </div>
    ),
    customPaging: (i) => (
      <div className="w-3 h-3 bg-white/70 rounded-full hover:bg-green-600 transition" />
    ),
  };

  return (
    <section className="relative w-full h-[80vh] md:h-[90vh] overflow-hidden">
      <Slider {...settings}>
        {slides.map((slide, index) => (
          <div key={index}>
            <div
              className="relative w-full h-[80vh] md:h-[90vh] bg-cover bg-center"
              style={{ backgroundImage: `url(${slide.img})` }}
            >
              <div className="absolute inset-0 bg-black/40"></div>

              <div className="relative z-10 flex flex-col items-center justify-center text-center text-white h-full px-4">
                <h1 className="text-3xl md:text-5xl font-bold mb-4 leading-snug">
                  {slide.title}
                </h1>
                <p className="max-w-2xl text-lg md:text-xl mb-6">
                  {slide.text}
                </p>
                <a
                  href="#price-list"
                  className="hover:bg-[#eca60d] bg-amber-500 text-white px-10 py-3 
                  rounded-full font-medium flex items-center mx-auto gap-2 hover:shadow-md transition"
                >
                  Shop Now
                </a>
              </div>
            </div>
          </div>
        ))}
      </Slider>
    </section>
  );
};

export default Hero;
