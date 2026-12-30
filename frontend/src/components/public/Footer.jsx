
function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 py-8">
      <div className="max-w-7xl mx-auto px-6 text-center">
        <h3 className="text-lg font-bold text-white mb-2">
          Sandhya Health Care Private Limited
        </h3>

        <p className="text-sm text-slate-400 mb-4">
          Compassionate Healthcare Services at Your Doorstep
        </p>

        <p className="text-sm">
          Providing Healthcare Services Across India
        </p>

        <div className="border-t border-slate-700 mt-6 pt-6">
          <p className="text-sm">
            © {new Date().getFullYear()} Sandhya Health Care Private Limited.
            All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
