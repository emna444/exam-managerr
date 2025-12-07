export default function Unauthorized() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      <div className="text-center bg-gray-800 p-8 rounded-lg shadow-lg max-w-md">
        {/* Platform Logo */}
        <div className="mb-6">
          <img
            src="/logo.png" // Replace with the actual path to your logo
            alt="ExamCraft Logo"
            className="mx-auto w-24 h-24"
          />
        </div>

        {/* Title */}
        <h1 className="text-4xl font-bold text-red-500 mb-4">Accès Refusé</h1>

        {/* Description */}
        <p className="text-gray-300 mb-6">
          Vous n'avez pas la permission d'accéder à cette page.
        </p>

        {/* Button */}
        <button
          onClick={() => (window.location.href = "/home")}
          className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-6 rounded-lg transition duration-300"
        >
          Retour à l'accueil
        </button>

        {/* Tagline */}
        <p className="text-gray-500 text-sm mt-6">
          Propulsé par <span className="text-blue-400 font-semibold">ExamCraft</span>
        </p>
      </div>
    </div>
  );
}