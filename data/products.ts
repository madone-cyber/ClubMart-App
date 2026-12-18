export type Product = {
  id: string;
  name: string;
  club: string;
  category: string;
  description: string;
  price: number;
  stock: number;
  sizes: string[];
  image: number;
};

export const products: Product[] = [
  {
    id: "P001",
    name: "JPK Official T-Shirt",
    club: "JPK Raub",
    category: "Shirt",
    description:
      "Official cotton T-shirt for JPK members and supporters.",
    price: 25,
    stock: 20,
    sizes: ["S", "M", "L", "XL", "XXL"],
    image: require("../assets/images/tshirt.png"),
  },
  {
    id: "P002",
    name: "Computer Science Lanyard",
    club: "Computer Science Club",
    category: "Lanyard",
    description:
      "Official lanyard designed for Computer Science students.",
    price: 8,
    stock: 35,
    sizes: ["Standard"],
    image: require("../assets/images/lanyard.png"),
  },
  {
    id: "P003",
    name: "Campus Club Tote Bag",
    club: "Student Representative Club",
    category: "Bag",
    description:
      "Reusable canvas tote bag with the campus club logo.",
    price: 15,
    stock: 15,
    sizes: ["Standard"],
    image: require("../assets/images/bag.png"),
  },
  {
    id: "P004",
    name: "Campus Sticker Pack",
    club: "Student Activities Club",
    category: "Sticker",
    description:
      "A set of five campus-themed stickers.",
    price: 5,
    stock: 50,
    sizes: ["Standard"],
    image: require("../assets/images/sticker.png"),
  },
];