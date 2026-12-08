export const profile = {
  github: "https://github.com/alimuhammad-dev",
  linkedin: "https://www.linkedin.com/in/ali-muhammad-saeed",
  email: "hnz.syed001@gmail.com",
};

export const navigationSections = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
];

export const projectCategories = ["Frontend", "Backend", "Full-Stack", "AI & Automation"];

export const projects = [
  {
    title: "Cafe Management System",
    category: "Full-Stack",
    status: "Repository",
    type: "cafe",
    description: "RestaurantOS connects table-side QR ordering to kitchen tickets, waiter requests and checkout across multiple restaurants.",
    stack: ["Next.js", "TypeScript", "Prisma"],
    features: ["Independent guest sessions per table", "Kitchen display with item-level status", "Separate staff and restaurant-owner workflows"],
    lesson: "Coordinating guest orders and kitchen updates across restaurant roles.",
    url: "https://github.com/alimuhammad-dev/Cafe-Management-System",
  },
  {
    title: "Inventory Management System",
    category: "Full-Stack",
    status: "Repository",
    type: "inventory",
    description: "InventoryOS gives retail and wholesale vendors a catalog and stock workspace backed by tenant-isolated PostgreSQL data.",
    stack: ["Python", "FastAPI", "React", "TypeScript", "PostgreSQL"],
    features: ["Organization-specific catalogs", "Stock management", "PostgreSQL row-level security"],
    lesson: "Keeping each vendor's catalog isolated across the API and database.",
    url: "https://github.com/alimuhammad-dev/Inventory-Management-System",
  },
  {
    title: "Noor Foods API",
    url: `${profile.github}/python-course/tree/main/week-04/projects/noor-foods-api`,
    category: "Backend",
    status: "In progress",
    type: "api",
    previewRoutes: [
      ["GET", "/products", "200 OK"],
      ["GET", "/categories", "200 OK"],
      ["GET", "/products?page=2", "200 OK"],
    ],
    description:
      "A database-backed REST API for a food distribution business, built around relational data and reliable application logic.",
    stack: ["Python", "FastAPI", "PostgreSQL", "SQLModel"],
    features: [
      "Product and category queries",
      "Filtering and pagination",
      "Database session management",
      "Relational models and validation",
    ],
    lesson:
      "Building a layered API with database models, service functions and routers.",
  },
  {
    title: "Product List & Cart",
    url: `${profile.github}/food-menu-items`,
    category: "Frontend",
    status: "Practice project",
    type: "shop",
    description:
      "A responsive React storefront with product browsing, category filters and shopping cart interactions.",
    stack: ["React", "JavaScript", "React Router"],
    features: [
      "Product listing and category filters",
      "Shopping cart",
      "Dynamic product routes",
    ],
    lesson: "Managing shared state and reusable UI components.",
  },
  {
    title: "Orders Management API",
    url: `${profile.github}/python-course/tree/main/week-03/orders-api`,
    category: "Backend",
    status: "Training project",
    type: "orders",
    previewRoutes: [
      ["GET", "/orders", "200 OK"],
      ["POST", "/orders", "201 CREATED"],
      ["PATCH", "/orders/{id}", "200 OK"],
    ],
    description:
      "An order management service with CRUD endpoints, filtering, request validation and business rules.",
    stack: ["Python", "FastAPI", "Pydantic"],
    features: [
      "GET, POST, PATCH and DELETE endpoints",
      "Order filtering",
      "Validation and HTTP errors",
      "Delivered-order deletion protection",
    ],
    lesson: "Designing predictable HTTP interfaces and business constraints.",
  },
  {
    title: "Weather App",
    url: `${profile.github}/weatherapp-reactjs`,
    category: "Frontend",
    status: "CV project",
    type: "weather",
    description:
      "A responsive weather interface consuming a public weather API with loading and error states.",
    stack: ["React", "REST API", "CSS"],
    features: [
      "City-based weather lookup",
      "Loading and error handling",
      "Responsive interface",
    ],
    lesson: "Handling asynchronous data fetching and UI feedback.",
  },
  {
    title: "Products Management API",
    url: `${profile.github}/python-course/tree/main/week-03/products-api`,
    category: "Backend",
    status: "Training project",
    type: "api",
    previewRoutes: [
      ["GET", "/products", "200 OK"],
      ["POST", "/products", "201 CREATED"],
      ["PATCH", "/products/{id}", "200 OK"],
    ],
    description:
      "A product inventory API assignment focused on CRUD, validation and filtering.",
    stack: ["Python", "FastAPI", "Pydantic"],
    features: [
      "Product CRUD",
      "Category and price filtering",
      "Inventory validation",
    ],
    lesson: "Structuring a consistent REST API and planning test coverage.",
  },
  {
    title: "Personal Portfolio (React)",
    category: "Frontend",
    status: "CV project",
    type: "portfolio",
    description:
      "Earlier portfolio showcasing projects, skills and contact details.",
    stack: ["React", "CSS", "Vercel"],
    features: ["Project showcase", "Responsive layout", "Deployment"],
    url: profile.github,
    linkLabel: "View GitHub profile",
    lesson: "Presenting engineering work on a deployed website.",
  },
];
export const skills = [
  {
    title: "Frontend",
    status: "Practical experience",
    icon: "code",
    items: [
      "HTML",
      "CSS",
      "JavaScript",
      "React",
      "Tailwind CSS",
      "Bootstrap",
      "Material UI",
    ],
  },
  {
    title: "Backend & data",
    status: "Hands-on training",
    icon: "server",
    items: ["Python", "FastAPI", "Pydantic", "SQLModel", "PostgreSQL", "SQL"],
  },
  {
    title: "Developer tools",
    status: "Working knowledge",
    icon: "tools",
    items: [
      "Git",
      "GitHub",
      "Docker",
      "Bruno",
      "Postman",
      "DBeaver",
      "Vite",
      "Strapi",
    ],
  },
  {
    title: "Next steps",
    status: "Currently learning",
    icon: "spark",
    items: ["Node.js", "Express", "MongoDB", "AI API integration"],
  },
];
export const modules = [
  {
    number: "01",
    title: "Python fundamentals",
    status: "Completed",
    description: "Functions, loops, JSON and file operations.",
  },
  {
    number: "02",
    title: "Python & HTTP",
    status: "Completed",
    description: "Object-oriented programming, enums and HTTP requests.",
  },
  {
    number: "03",
    title: "REST APIs",
    status: "Completed",
    description: "FastAPI, validation, CRUD and API clients.",
  },
  {
    number: "04",
    title: "Database-backed APIs",
    status: "In progress",
    description: "PostgreSQL, Docker, SQLModel and application architecture.",
  },
];
export const certificates = [
  { title: "AI for App Building", date: "2026-08-13", url: "https://coursera.org/verify/KO47QER1UY13" },
  { title: "AI Fundamentals", date: "2026-08-06", url: "https://coursera.org/verify/DSUNJSNDE30B" },
  { title: "Maximize Productivity With AI Tools", date: "2026-07-27", url: "https://coursera.org/verify/E5YIW7M6NNT9" },
];

export const experience = [
  {
    date: "Apr – Jul 2026",
    title: "Software Engineering Intern",
    company: "United Sol · Islamabad",
    description: "Reusable React components, REST API integration, hooks/context and responsive interfaces in an Agile workflow.",
  },
  {
    date: "Jan 2026",
    title: "BS Software Engineering",
    company: "SZABIST · Islamabad",
    description: "Completed undergraduate Software Engineering degree.",
  },
  {
    date: "May – Dec 2025",
    title: "Frontend Development Intern",
    company: "Webloop · Rawalpindi",
    description: "Figma-to-code implementation, reusable component development and Agile collaboration.",
  },
];
