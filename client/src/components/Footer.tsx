import firefliLogo from "@assets/Firefli_Logo_1773326116884.png";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-gray-200 py-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <img src={firefliLogo} alt="Firefli Company" className="h-8 w-auto object-contain" />
            <div className="flex flex-col leading-tight">
              <span
                className="text-xs font-bold tracking-widest uppercase"
                style={{ color: "#1D2F53", letterSpacing: "0.14em" }}
              >
                FIREFLI COMPANY
              </span>
              <span className="text-xs text-gray-400">
                Independent · Vendor-Neutral · Outcome-Focused
              </span>
            </div>
          </div>
          <p className="text-xs text-gray-400 text-center">
            © {currentYear} Firefli Company. Building Profile Manager. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
