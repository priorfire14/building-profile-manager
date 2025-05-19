const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-white border-t border-neutral-200 py-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center text-sm text-neutral-500">
          © {currentYear} Building Profile Energy Savings App. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
